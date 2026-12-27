(function () {
  const STORAGE_KEY = 'vectorspace_audio_v2';
  const CHANNEL_NAME = 'vectorspace-audio-v1';
  const DEFAULT_TRACKS = [
    { id: 'TW9d8vYrVFQ', title: 'Elektronomia - Sky High', sub: 'NoCopyrightSounds' },
    { id: '3nQNiWdeH2Q', title: 'Janji - Heroes Tonight (feat. Johnning)', sub: 'NoCopyrightSounds' },
    { id: 'K4DyBUG242c', title: 'Cartoon, Jéja - On & On (feat. Daniel Levi)', sub: 'NoCopyrightSounds' },
    { id: 'q1ULJ92aldE', title: 'Syn Cole - Feel Good', sub: 'NoCopyrightSounds' },
    { id: '60ItHLz5WEA', title: 'Alan Walker - Faded', sub: 'Alan Walker' },
    { id: 'fzQ6gRAEoy0', title: 'Porter Robinson & Madeon - Shelter', sub: 'Official' },
    { id: 'B4EkwueekvI', title: 'Top 50 Most Popular Songs by NCS', sub: 'NCS Mix' },
    { id: 'KgO96U9HWl8', title: 'NCS13 - 13 Years of NCS Mix', sub: 'NCS Mix' }
  ];
  const LOOP_MODES = ['all', 'one', 'off'];
  const LOOP_LABELS = { all: 'Lặp: Tất cả', one: 'Lặp: Một bài', off: 'Lặp: Tắt' };
  const $ = id => document.getElementById(id);
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel(CHANNEL_NAME) : null;

  function defaultState() {
    return { tracks: DEFAULT_TRACKS.map(t => Object.assign({}, t)), current: 0, playing: false, loopMode: 'all', shuffle: false, volume: 60, muted: false };
  }

  function normalize(raw) {
    const base = defaultState();
    if (!raw || !Array.isArray(raw.tracks)) return base;
    const tracks = raw.tracks.filter(t => t && typeof t.id === 'string').map(t => ({ id: t.id, title: String(t.title || t.id), sub: String(t.sub || 'YouTube') }));
    const current = Number.isInteger(raw.current) && raw.current >= 0 && raw.current < tracks.length ? raw.current : 0;
    return {
      tracks,
      current,
      playing: raw.playing === true,
      loopMode: LOOP_MODES.includes(raw.loopMode) ? raw.loopMode : 'all',
      shuffle: raw.shuffle === true,
      volume: Number.isFinite(raw.volume) ? Math.min(100, Math.max(0, raw.volume)) : base.volume,
      muted: raw.muted === true
    };
  }

  function loadState() {
    try { return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
    catch { return defaultState(); }
  }

  const state = loadState();
  let yt = null;
  let ytReady = false;
  let pendingCmds = [];
  let errorStreak = 0;
  let seekDragging = false;
  let tickTimer = 0;
  let gateOpen = false;
  let gateTimer = 0;
  let stopped = false;

  const els = {
    gate: $('player-gate'),
    status: $('player-status'), time: $('player-time'), seek: $('player-seek'),
    prev: $('player-prev'), play: $('player-play'), next: $('player-next'),
    replay: $('player-replay'), stop: $('player-stop'), loop: $('player-loop'), shuffle: $('player-shuffle'),
    mute: $('player-mute'), volume: $('player-volume'), volumeValue: $('player-volume-value'),
    list: $('player-list'), empty: $('player-empty'), count: $('player-count'),
    clear: $('player-clear'), reset: $('player-reset'), addForm: $('player-add-form'), addInput: $('player-add-input')
  };

  function fmt(sec) {
    const total = Math.max(0, Math.floor(Number(sec) || 0));
    return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
  }

  function snapshot() {
    return { tracks: state.tracks.map(t => ({ id: t.id, title: t.title, sub: t.sub })), current: state.current, playing: state.playing, loopMode: state.loopMode, shuffle: state.shuffle, volume: state.volume, muted: state.muted };
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot())); } catch {}
  }

  function currentTime() { return ytReady && yt && yt.getCurrentTime ? Number(yt.getCurrentTime()) || 0 : 0; }
  function currentDuration() { return ytReady && yt && yt.getDuration ? Number(yt.getDuration()) || 0 : 0; }

  function broadcast(extra) {
    if (!channel) return;
    channel.postMessage(Object.assign({ type: 'state', state: snapshot(), time: currentTime(), duration: currentDuration(), gate: gateOpen }, extra || {}));
  }

  function hasActivation() {
    return !navigator.userActivation || navigator.userActivation.hasBeenActive;
  }

  function hideGate() {
    clearTimeout(gateTimer);
    if (!gateOpen) return;
    gateOpen = false;
    els.gate.hidden = true;
    broadcast();
  }

  function showGate() {
    if (gateOpen || state.playing) return;
    gateOpen = true;
    els.gate.hidden = false;
    try { els.gate.focus(); } catch {}
    status('Trình duyệt chặn tự phát âm thanh. Bấm nút “Bấm để bắt đầu phát nhạc” để nghe.');
    broadcast();
  }

  function armGate() {
    clearTimeout(gateTimer);
    if (hasActivation() || gateOpen) return;
    gateTimer = setTimeout(() => { if (!state.playing) showGate(); }, 2200);
  }

  function save() { saveState(); broadcast(); render(); }

  function status(text) { els.status.textContent = text; }

  function track() { return state.tracks[state.current] || null; }

  function parseId(input) {
    const text = String(input || '').trim();
    if (/^[\w-]{11}$/.test(text)) return text;
    const m = text.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
    return m ? m[1] : null;
  }

  function stepIndex(delta) {
    const n = state.tracks.length;
    if (!n) return -1;
    if (state.shuffle && n > 1 && delta > 0) {
      let index = state.current;
      while (index === state.current) index = Math.floor(Math.random() * n);
      return index;
    }
    return (state.current + delta + n) % n;
  }

  function renderTime() {
    const duration = ytReady ? currentDuration() : 0;
    const time = ytReady ? currentTime() : 0;
    els.seek.disabled = duration <= 0;
    els.seek.max = String(duration);
    if (!seekDragging) els.seek.value = String(time);
    els.time.textContent = fmt(time) + ' / ' + fmt(duration);
  }

  function renderList() {
    els.list.replaceChildren();
    els.count.textContent = state.tracks.length + ' bài';
    els.empty.hidden = state.tracks.length > 0;
    state.tracks.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'local-player-item' + (index === state.current ? ' is-current' : '');
      const pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'local-player-track';
      pick.title = item.title;
      const marker = document.createElement('span');
      marker.className = 'local-player-marker';
      marker.setAttribute('aria-hidden', 'true');
      marker.textContent = index === state.current ? (state.playing ? '▶' : '♪') : String(index + 1);
      const text = document.createElement('span');
      text.className = 'local-player-track-name';
      text.textContent = item.title;
      pick.append(marker, text);
      pick.addEventListener('click', () => {
        if (index === state.current) { state.playing ? pause() : play(); }
        else playIndex(index);
      });
      const sub = document.createElement('span');
      sub.className = 'local-player-track-time';
      sub.textContent = item.sub;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'local-player-remove';
      remove.title = 'Xóa khỏi danh sách';
      remove.setAttribute('aria-label', 'Xóa ' + item.title + ' khỏi danh sách');
      remove.textContent = '×';
      remove.addEventListener('click', () => removeTrack(index));
      li.append(pick, sub, remove);
      els.list.append(li);
    });
  }

  function render() {
    const has = !!track();
    els.play.textContent = state.playing ? '⏸ Tạm dừng' : '▶ Phát nhạc';
    els.play.classList.toggle('is-playing', state.playing);
    els.prev.disabled = !has;
    els.play.disabled = !has;
    els.next.disabled = !has;
    els.replay.disabled = !has;
    els.stop.disabled = !has;
    els.shuffle.disabled = state.tracks.length < 2;
    els.clear.disabled = state.tracks.length === 0;
    els.loop.textContent = LOOP_LABELS[state.loopMode];
    els.loop.dataset.mode = state.loopMode;
    els.shuffle.textContent = state.shuffle ? 'Trộn: Bật' : 'Trộn: Tắt';
    els.shuffle.setAttribute('aria-pressed', String(state.shuffle));
    els.mute.textContent = state.muted ? 'Bật tiếng' : 'Tắt tiếng';
    els.mute.setAttribute('aria-pressed', String(state.muted));
    els.volume.value = String(state.volume);
    els.volumeValue.textContent = (state.muted ? 0 : state.volume) + '%';
    renderList();
    renderTime();
  }

  function playIndex(index, autoplay) {
    if (!state.tracks[index]) return;
    state.current = index;
    errorStreak = 0;
    const item = track();
    if (ytReady) {
      if (autoplay === false) yt.cueVideoById(item.id);
      else yt.loadVideoById(item.id);
    }
    status((autoplay === false ? 'Đã chọn: ' : 'Đang phát: ') + item.title);
    if (autoplay !== false) armGate();
    save();
  }

  function play() {
    if (!track()) { status('Danh sách trống. Hãy thêm liên kết YouTube hoặc bấm “Mặc định”.'); return; }
    if (!ytReady) { pendingCmds.push({ type: 'cmd', cmd: 'play' }); status('Đang tải trình phát YouTube...'); return; }
    const ytState = yt.getPlayerState();
    if (ytState === YT.PlayerState.PLAYING) return;
    stopped = false;
    if (ytState === YT.PlayerState.PAUSED) yt.playVideo();
    else yt.loadVideoById(track().id);
    errorStreak = 0;
    armGate();
  }

  function pause() {
    if (!ytReady) return;
    yt.pauseVideo();
  }

  function stop() {
    state.playing = false;
    stopped = true;
    hideGate();
    if (ytReady) {
      yt.pauseVideo();
      yt.seekTo(0, true);
    }
    status('Đã dừng nhạc. Bấm “Phát nhạc” để nghe tiếp.');
    save();
  }

  function replay() {
    if (!track() || !ytReady) return;
    yt.seekTo(0, true);
    yt.playVideo();
  }

  function advance(auto) {
    if (!state.tracks.length) return;
    if (state.loopMode === 'one' && auto) { replay(); return; }
    const atEnd = state.current + 1 >= state.tracks.length && !state.shuffle;
    if (!atEnd || state.loopMode === 'all' || !auto) { playIndex(stepIndex(1)); return; }
    state.playing = false;
    if (ytReady) { yt.pauseVideo(); yt.seekTo(0, true); }
    status('Đã hết danh sách phát. Bật “Lặp: Tất cả” hoặc bấm “Phát lại”.');
    save();
  }

  function retreat() {
    if (!track() || !ytReady) return;
    if (currentTime() > 3 || state.tracks.length === 1) { yt.seekTo(0, true); yt.playVideo(); return; }
    playIndex(stepIndex(-1));
  }

  function addTrack(url) {
    const id = parseId(url);
    if (!id) { status('Liên kết YouTube không hợp lệ. Hãy dán link dạng youtube.com/watch?v=... hoặc youtu.be/...'); return false; }
    if (state.tracks.some(t => t.id === id)) { status('Bài này đã có trong danh sách phát.'); return false; }
    state.tracks.push({ id, title: 'YouTube • ' + id, sub: 'YouTube' });
    const index = state.tracks.length - 1;
    status('Đã thêm bài mới vào danh sách phát.');
    save();
    fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))
      .then(r => r.ok ? r.json() : null)
      .then(info => {
        if (!info || !state.tracks[index] || state.tracks[index].id !== id) return;
        state.tracks[index].title = String(info.title || state.tracks[index].title);
        state.tracks[index].sub = String(info.author_name || 'YouTube');
        save();
      })
      .catch(() => {});
    return true;
  }

  function removeTrack(index) {
    if (!state.tracks[index]) return;
    const wasCurrent = index === state.current;
    const wasPlaying = state.playing;
    state.tracks.splice(index, 1);
    if (!state.tracks.length) {
      state.current = 0;
      state.playing = false;
      if (ytReady) yt.stopVideo();
      status('Danh sách trống. Bấm “Mặc định” để khôi phục hoặc thêm liên kết YouTube.');
      save();
      return;
    }
    if (index < state.current) state.current -= 1;
    if (wasCurrent) {
      state.current = Math.min(index, state.tracks.length - 1);
      errorStreak = 0;
      if (ytReady) { if (wasPlaying) yt.loadVideoById(track().id); else yt.cueVideoById(track().id); }
    }
    save();
  }

  function resetPlaylist() {
    state.tracks = DEFAULT_TRACKS.map(t => Object.assign({}, t));
    state.current = 0;
    errorStreak = 0;
    if (ytReady) { if (state.playing) yt.loadVideoById(track().id); else yt.cueVideoById(track().id); }
    status('Đã khôi phục danh sách phát mặc định.');
    save();
  }

  function clearPlaylist() {
    state.tracks = [];
    state.current = 0;
    state.playing = false;
    if (ytReady) yt.stopVideo();
    status('Đã xóa hết danh sách phát. Bấm “Mặc định” để khôi phục.');
    save();
  }

  function cycleLoop() {
    state.loopMode = LOOP_MODES[(LOOP_MODES.indexOf(state.loopMode) + 1) % LOOP_MODES.length];
    status('Chế độ lặp: ' + LOOP_LABELS[state.loopMode].replace('Lặp: ', '') + '.');
    save();
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    save();
  }

  function setVolume(value) {
    state.volume = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
    if (state.volume > 0) state.muted = false;
    applyVolume();
    save();
  }

  function toggleMute() {
    state.muted = !state.muted;
    applyVolume();
    save();
  }

  function applyVolume() {
    if (!ytReady) return;
    yt.setVolume(state.volume);
    if (state.muted) yt.mute(); else yt.unMute();
  }

  function seek(value) {
    if (!ytReady) return;
    const target = Math.max(0, Number(value) || 0);
    yt.seekTo(target, true);
    renderTime();
  }

  function handleCmd(msg) {
    if (!ytReady && msg.cmd !== 'add' && msg.cmd !== 'reset' && msg.cmd !== 'clear' && msg.cmd !== 'remove' && msg.cmd !== 'loop' && msg.cmd !== 'shuffle' && msg.cmd !== 'volume' && msg.cmd !== 'mute') {
      pendingCmds.push(msg);
      return;
    }
    switch (msg.cmd) {
      case 'play': play(); break;
      case 'pause': pause(); break;
      case 'toggle': state.playing ? pause() : play(); break;
      case 'stop': stop(); break;
      case 'next': playIndex(stepIndex(1)); break;
      case 'prev': retreat(); break;
      case 'replay': replay(); break;
      case 'select': if (Number.isInteger(msg.index)) playIndex(msg.index); break;
      case 'add': addTrack(msg.url); break;
      case 'remove': if (Number.isInteger(msg.index)) removeTrack(msg.index); break;
      case 'reset': resetPlaylist(); break;
      case 'clear': clearPlaylist(); break;
      case 'loop': cycleLoop(); break;
      case 'shuffle': toggleShuffle(); break;
      case 'volume': setVolume(msg.value); break;
      case 'mute': toggleMute(); break;
      case 'seek': seek(msg.value); break;
    }
  }

  function startTicker() {
    if (tickTimer) return;
    tickTimer = setInterval(() => {
      if (!state.playing) return;
      renderTime();
      if (channel) channel.postMessage({ type: 'tick', time: currentTime(), duration: currentDuration() });
    }, 500);
  }

  function stopTicker() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = 0; }
  }

  window.onYouTubeIframeAPIReady = function () {
    yt = new YT.Player('yt-player', {
      width: '100%',
      height: '100%',
      videoId: track() ? track().id : undefined,
      playerVars: { autoplay: 0, controls: 0, disablekb: 1, modestbranding: 1, rel: 0, playsinline: 1, iv_load_policy: 3, fs: 0, origin: window.location.origin === 'null' ? undefined : window.location.origin },
      events: {
        onReady: function () {
          ytReady = true;
          applyVolume();
          status('Trình phát YouTube đã sẵn sàng.');
          if (track()) {
            if (state.playing) { yt.loadVideoById(track().id); armGate(); }
            else yt.cueVideoById(track().id);
          }
          const queued = pendingCmds.splice(0);
          queued.forEach(handleCmd);
          save();
        },
        onStateChange: function (event) {
          const YTS = YT.PlayerState;
          if (event.data === YTS.PLAYING) {
            errorStreak = 0;
            stopped = false;
            state.playing = true;
            hideGate();
            startTicker();
            status('Đang phát: ' + (track() ? track().title : ''));
            save();
          } else if (event.data === YTS.PAUSED) {
            state.playing = false;
            stopTicker();
            if (!stopped) status('Đã tạm dừng. Bấm “Phát nhạc” để nghe tiếp.');
            save();
          } else if (event.data === YTS.ENDED) {
            advance(true);
          }
        },
        onError: function () {
          errorStreak += 1;
          const item = track();
          if (state.tracks.length > 1 && errorStreak <= state.tracks.length) {
            status('Không phát được “' + (item ? item.title : 'bài này') + '”. Đang chuyển sang bài khác...');
            setTimeout(() => { if (state.tracks.length > 1) playIndex(stepIndex(1)); }, 900);
          } else {
            state.playing = false;
            status('Không phát được bài này trên YouTube. Hãy thử bài khác hoặc thêm liên kết khác.');
            save();
          }
        }
      }
    });
  };

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) { window.onYouTubeIframeAPIReady(); return; }
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => status('Không tải được YouTube (kiểm tra mạng). Danh sách phát vẫn được giữ nguyên.');
    document.head.append(script);
  }

  els.gate.addEventListener('click', () => { hideGate(); play(); });
  els.play.addEventListener('click', () => { state.playing ? pause() : play(); });
  els.prev.addEventListener('click', retreat);
  els.next.addEventListener('click', () => playIndex(stepIndex(1)));
  els.replay.addEventListener('click', replay);
  els.stop.addEventListener('click', stop);
  els.loop.addEventListener('click', cycleLoop);
  els.shuffle.addEventListener('click', toggleShuffle);
  els.mute.addEventListener('click', toggleMute);
  els.volume.addEventListener('input', () => setVolume(els.volume.valueAsNumber));
  els.clear.addEventListener('click', clearPlaylist);
  els.reset.addEventListener('click', resetPlaylist);
  els.seek.addEventListener('input', () => { seekDragging = true; els.time.textContent = fmt(els.seek.valueAsNumber) + ' / ' + fmt(currentDuration()); });
  els.seek.addEventListener('change', () => { seekDragging = false; seek(els.seek.valueAsNumber); });
  els.addForm.addEventListener('submit', event => {
    event.preventDefault();
    if (addTrack(els.addInput.value)) els.addInput.value = '';
  });

  if (channel) {
    channel.addEventListener('message', event => {
      const msg = event.data || {};
      if (msg.type === 'ping') broadcast();
      else if (msg.type === 'cmd') handleCmd(msg);
    });
  }

  window.addEventListener('pagehide', () => {
    stopTicker();
    state.playing = false;
    saveState();
    if (channel) channel.postMessage({ type: 'bye' });
  });

  document.title = 'Trình phát nhạc VectorSpace';
  render();
  status('Đang tải trình phát YouTube...');
  loadYouTubeApi();
})();
