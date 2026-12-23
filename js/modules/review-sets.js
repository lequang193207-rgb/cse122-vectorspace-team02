(function () {
  'use strict';
  const KEY = 'vectorspace_public_demo_workflows_v1';
  const host = document.getElementById('teacher-review-host');
  if (!host) return;

  function readPublished() {
    try {
      const state = JSON.parse(localStorage.getItem(KEY) || 'null');
      const sets = state && Array.isArray(state.reviewSets) ? state.reviewSets : [];
      return sets.filter(r => r && r.published === true && Array.isArray(r.questions) && r.questions.length);
    } catch { return []; }
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function safeUrl(raw) {
    try {
      const url = new URL(raw, window.location.href);
      return ['http:', 'https:', 'file:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  }

  function render() {
    host.replaceChildren();
    const sets = readPublished();
    const title = el('h2', 'teacher-review-title', 'Bài tập giảng viên đăng (' + sets.length + ' bài)');
    host.append(title);
    if (!sets.length) {
      host.append(el('p', 'text-soft mb-12', 'Giảng viên chưa đăng bài tập ôn tập mới. Bạn vẫn có thể ôn tập theo từng bài trong Giáo trình.'));
      return;
    }
    const index = el('nav', 'review-links review-index');
    index.setAttribute('aria-label', 'Chọn bài tập giảng viên đăng');
    sets.forEach((r, i) => {
      const slug = 'de-gv-' + String(r.id || i).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
      const jump = el('a', null, r.title || ('Bài ' + (i + 1)));
      jump.href = '#' + slug;
      index.append(jump);
    });
    host.append(index);
    sets.forEach((r, i) => {
      const slug = 'de-gv-' + String(r.id || i).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
      const sec = el('section', 'review-set');
      sec.id = slug;
      sec.append(el('h2', null, r.title || ('Bài ' + (i + 1))));
      if (r.note) sec.append(el('p', 'text-soft mb-12', r.note));
      const href = r.sourceUrl ? safeUrl(r.sourceUrl) : '';
      if (href) {
        const src = el('a', 'review-source', 'Xem đề gốc');
        src.href = href; src.target = '_blank'; src.rel = 'noopener';
        sec.append(src);
      }
      r.questions.forEach((q, qi) => {
        const det = el('details');
        det.append(el('summary', null, q.title || ('Câu ' + (qi + 1))));
        det.append(el('p', null, q.hint || ''));
        sec.append(det);
      });
      host.append(sec);
    });
  }

  render();
  window.addEventListener('storage', render);
})();
