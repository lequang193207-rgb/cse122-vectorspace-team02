(function () {
  'use strict';
  const root = document.getElementById('course-workflow');
  if (!root) return;
  const view = root.dataset.view;
  const student = view === 'lesson';
  const user = window.LinearAuth.requireRole(student ? ['student'] : ['teacher', 'admin']);
  if (!user) return;
  const key = 'vectorspace_public_demo_workflows_v1';
  const state = JSON.parse(localStorage.getItem(key) || 'null') || { lessons:[], questions:[], tasks:[], submissions:[], reviewSets:[] };
  if (!Array.isArray(state.reviewSets)) state.reviewSets = [];
  const id = () => crypto.randomUUID();
  const save = () => localStorage.setItem(key, JSON.stringify(state));
  const own = item => item.owner === 'shared' || user.role === 'admin' || item.owner === user.id || item.owner === 'demo-teacher';
  const normAnswer = text => String(text || '').toLowerCase().replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/[·×]/g, '.').replace(/[’']/g, '').replace(/[()]/g, '');
  const matchesAnswer = (value, accept) => {
    let v = normAnswer(value); if (v.includes('=')) v = v.split('=').pop();
    return accept.some(a => {
      const n = normAnswer(a);
      if (n === v) return true;
      const x = Number(v), y = Number(n);
      return v !== '' && Number.isFinite(x) && Number.isFinite(y) && x === y;
    });
  };
  const lectureExercises = window.DSTT_LECTURE_EXERCISES || {};
  const e = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function card(title, host = root) {
    const node = e('section', null, 'card mb-24');
    node.append(e('h2', title, 'mb-12')); host.append(node); return node;
  }
  function field(form, label, name, value, type = 'text') {
    const wrap = e('label', label, 'form-group');
    const input = e(type === 'textarea' ? 'textarea' : 'input', null, 'form-input');
    if (type !== 'textarea') input.type = type;
    input.name = name; input.value = value == null ? '' : value; input.required = true;
    if (type === 'textarea') input.rows = 4;
    input.maxLength = type === 'textarea' ? 12000 : 200;
    wrap.append(input); form.append(wrap); return input;
  }
  function actionHost(host) {
    const last = host.lastElementChild;
    if (last && last.classList.contains('workflow-actions')) return last;
    const bar = e('div', null, 'workflow-actions');
    host.append(bar);
    return bar;
  }
  function button(host, text, action) {
    const b = e('button', text, 'btn btn-primary btn-sm');
    b.type = action ? 'button' : 'submit';
    if (action) b.addEventListener('click', action);
    actionHost(host).append(b); return b;
  }
  function form(host, text, apply) {
    const node = e('form', null, 'mt-12'); host.append(node);
    node.addEventListener('submit', event => {
      event.preventDefault();
      const data = Object.fromEntries(Array.from(new FormData(node), ([k,v]) => [k,v.trim()]));
      if (Object.values(data).some(value => !value)) { window.LinearUI.toast('Điền đầy đủ thông tin.'); return; }
      apply(data); save(); render(); window.LinearUI.toast(text);
    });
    return node;
  }
  function link(host, text, href) { const a = e('a', text, 'btn btn-glass btn-sm'); a.href = href; actionHost(host).append(a); }
  function select(form, title, name, items) {
    const label = e('label', title, 'form-group'); const s = e('select', null, 'form-input'); s.name = name;
    items.forEach(([value,text]) => { const option = e('option',text); option.value = value; s.append(option); });
    label.append(s); form.append(label);
  }
  function paragraph(host, text) { const p = e('p', text, 'text-soft mb-12'); p.style.whiteSpace = 'pre-wrap'; host.append(p); }
  let editing = null;
  let editingQuestion = null;
  let editingReview = null;
  const completions = state.completedLectures || (state.completedLectures = {});
  function render() {
    root.replaceChildren();
    const titles = {editor:'Soạn bài giảng', assignment:'Quản lý bài tập', review:'Bài tập ôn tập', lesson:'Giáo trình số', grading:'Chấm bài đã nộp'};
    const heading = e('h1', titles[view], 'section-title mb-12');
    root.append(heading);
    if (student) paragraph(root,'Bài giảng và bài tập Đại số tuyến tính theo từng chương.');
    else {
      heading.classList.add('role-art', 'role-teacher');
      paragraph(root,'Dữ liệu được lưu trên trình duyệt này. Đổi vai trò trên cùng trình duyệt để thử luồng học và chấm bài.');
    }
    if (view === 'editor') {
      const item = state.lessons.find(l => l.id === editing && own(l));
      const box = card(item ? 'Sửa bài giảng' : 'Tạo bài giảng');
      const f = form(box,'Đã lưu bài giảng.', data => {
        if (item) Object.assign(item,data);
        else state.lessons.push(Object.assign(data,{id:id(),owner:user.id,published:false}));
        editing = null;
      });
      field(f,'Tiêu đề','title',item?.title); field(f,'Nội dung bài học','body',item?.body,'textarea');
      select(f,'Công cụ thực hành kèm bài giảng','activity', [['none','Không đính kèm'],['matrix','Luyện ma trận từng bước'],['vectors','Mô phỏng vector']]);
      f.elements.activity.value = item?.activity || 'none';
      button(f,'Lưu bài giảng');
      if (item) button(box,'Hủy chỉnh sửa',() => { editing=null; render(); });
      const list = card('Bài giảng đã tạo');
      const lessons = state.lessons.filter(own);
      if (!lessons.length) paragraph(list,'Chưa có bài giảng.');
      lessons.forEach(l => {
        const row=e('div',null,'mt-12'); list.append(row); paragraph(row,l.title + ' — ' + (l.published ? 'Đã xuất bản' : 'Bản nháp'));
        button(row,'Sửa',() => { editing=l.id; render(); root.querySelector('input').focus(); });
        button(row,l.published ? 'Ẩn bài giảng' : 'Xuất bản',() => { l.published=!l.published; save(); render(); });
      });
      const bank=card('Ngân hàng câu hỏi');
      const question = state.questions.find(q => q.id === editingQuestion && own(q) && !q.archived);
      const qForm=form(bank,'Đã lưu câu hỏi.', data => {
        if (question) Object.assign(question,data);
        else state.questions.push(Object.assign(data,{id:id(),owner:user.id}));
        editingQuestion = null;
      });
      field(qForm,'Câu hỏi tự luận','prompt',question?.prompt,'textarea'); field(qForm,'Đáp án gợi ý cho giảng viên','answer',question?.answer,'textarea'); button(qForm,'Lưu câu hỏi');
      if (question) button(bank,'Hủy sửa câu hỏi',() => { editingQuestion=null; render(); });
      const questions = state.questions.filter(own);
      if (!questions.length) paragraph(bank,'Chưa có câu hỏi.');
      questions.forEach(q => {
        const row=e('div',null,'mt-12'); bank.append(row);
        paragraph(row,q.prompt + (q.archived ? ' — Đã lưu trữ' : ''));
        if (!q.archived) button(row,'Sửa câu hỏi',() => { editingQuestion=q.id; render(); root.querySelector('[name="prompt"]').focus(); });
        button(row,q.archived ? 'Khôi phục câu hỏi' : 'Lưu trữ câu hỏi',() => { q.archived=!q.archived; if (editingQuestion===q.id) editingQuestion=null; save(); render(); });
      });
      link(bank,'Đến trang giao bài','assignment-manager.html');
    } else if (view === 'assignment') {
      const tocLectures = window.LinearAPI && typeof window.LinearAPI.getLectures === 'function' ? window.LinearAPI.getLectures() : [];
      const assignedTask = lectureId => state.tasks.find(t => t.lecture === lectureId && !t.closed && own(t));
      const solvedByClass = lectureId => Object.values(state.lectureExercises || {}).reduce((n, map) => {
        const v = map && map[lectureId];
        return n + (Array.isArray(v) ? v.filter(Boolean).length : (v ? 5 : 0));
      }, 0);
      const totalAssigned = tocLectures.filter(l => assignedTask(l.id)).length;
      const totalQuestions = tocLectures.reduce((n, l) => n + (lectureExercises[l.id] || []).length, 0);
      const totalSolved = tocLectures.reduce((n, l) => n + solvedByClass(l.id), 0);
      const box = card('Giao bài tập ôn tập theo bài trong mục lục');
      paragraph(box, 'Mỗi bài trong mục lục Giáo trình có 5 câu ôn tập. Bấm “Giao bài” để 5 câu đó hiện trong mục “Bài giảng và bài tập được giao” của sinh viên, gắn trực tiếp với bài tương ứng.');
      const stats = e('div', null, 'flex-row mb-12');
      stats.append(e('span', 'Đã giao ' + totalAssigned + '/' + tocLectures.length + ' bài', 'badge ' + (totalAssigned ? 'badge-success' : 'badge-warn')));
      stats.append(e('span', 'Sinh viên đã làm đúng ' + totalSolved + '/' + totalQuestions + ' câu', 'badge'));
      box.append(stats);
      if (!tocLectures.length) paragraph(box, 'Chưa tải được mục lục giáo trình.');
      tocLectures.forEach(l => {
        const exs = lectureExercises[l.id] || [];
        const task = assignedTask(l.id);
        const row = e('div', null, 'mt-12 assignment-row'); box.append(row);
        const head = e('p', l.title, 'mb-12 assignment-title');
        row.append(head);
        row.append(e('span', task ? 'Đã giao' : 'Chưa giao', 'badge mb-12 ' + (task ? 'badge-success' : 'badge-warn')));
        paragraph(row, exs.length + ' câu ôn tập · Sinh viên đã làm đúng ' + solvedByClass(l.id) + '/' + exs.length + ' câu');
        const details = e('details');
        details.append(e('summary', 'Xem ' + exs.length + ' câu hỏi và gợi ý giải'));
        exs.forEach((ex, i) => paragraph(details, 'Câu ' + (i + 1) + '. ' + ex.q + '\nGợi ý: ' + ex.hint));
        row.append(details);
        if (task) button(row, 'Ngừng giao', () => { task.closed = true; save(); render(); });
        else button(row, 'Giao ' + exs.length + ' câu cho sinh viên', () => {
          state.tasks.push({ id: id(), owner: user.id, lecture: l.id, title: 'Bài tập ôn tập · ' + l.title, instructions: 'Làm ' + exs.length + ' câu ôn tập của ' + l.title + ' trong mục Giáo trình.', closed: false });
          save(); render();
          window.LinearUI.toast('Đã giao ' + exs.length + ' câu ôn tập của ' + l.title + '.');
        });
      });
      link(box, 'Xem Giáo trình của sinh viên', 'lesson-view.html');
    } else if (view === 'review') {
      const item = state.reviewSets.find(r => r.id === editingReview && own(r));
      const box = card(item ? 'Sửa bài tập ôn tập' : 'Đăng bài tập ôn tập cho sinh viên');
      paragraph(box, 'Bài tập đã đăng sẽ hiện ở mục Ôn tập của sinh viên: mỗi câu hiện tiêu đề, bấm vào để xem gợi ý giải.');
      const f = e('form', null, 'mt-12'); box.append(f);
      field(f, 'Tên bài tập', 'title', item?.title);
      const note = field(f, 'Ghi chú / hướng dẫn (không bắt buộc)', 'note', item?.note || ''); note.required = false;
      const source = field(f, 'Liên kết đề gốc (PDF, không bắt buộc)', 'sourceUrl', item?.sourceUrl || ''); source.required = false;
      const qGroup = e('div', null, 'form-group');
      qGroup.append(e('span', 'Các câu hỏi và gợi ý giải', 'form-label'));
      const qRows = e('div', null, 'review-q-rows');
      qGroup.append(qRows);
      const qBar = e('div', null, 'workflow-actions');
      qGroup.append(qBar);
      f.append(qGroup);
      function addRow(q) {
        const row = e('div', null, 'review-q-row');
        const qTitle = e('input', null, 'form-input'); qTitle.placeholder = 'Tên câu, ví dụ: Câu 1 · Nghịch đảo bằng phần phụ đại số'; qTitle.value = q?.title || '';
        const qHint = e('textarea', null, 'form-input'); qHint.rows = 2; qHint.placeholder = 'Gợi ý giải'; qHint.value = q?.hint || '';
        const remove = e('button', 'Xóa câu', 'btn btn-glass btn-sm'); remove.type = 'button';
        remove.addEventListener('click', () => {
          if (qRows.children.length === 1) { window.LinearUI.toast('Bài tập cần ít nhất một câu hỏi.'); return; }
          row.remove();
        });
        row.append(qTitle, qHint, remove);
        qRows.append(row);
      }
      (item?.questions?.length ? item.questions : [null]).forEach(addRow);
      const addBtn = e('button', 'Thêm câu hỏi', 'btn btn-glass btn-sm'); addBtn.type = 'button';
      addBtn.addEventListener('click', () => addRow(null));
      qBar.append(addBtn);
      f.addEventListener('submit', event => {
        event.preventDefault();
        const data = Object.fromEntries(Array.from(new FormData(f), ([k, v]) => [k, v.trim()]));
        if (!data.title) { window.LinearUI.toast('Nhập tên bài tập.'); return; }
        const questions = Array.from(qRows.children).map(row => ({
          title: row.querySelector('input').value.trim(),
          hint: row.querySelector('textarea').value.trim()
        })).filter(q => q.title || q.hint);
        if (!questions.length) { window.LinearUI.toast('Thêm ít nhất một câu hỏi kèm gợi ý giải.'); return; }
        if (questions.some(q => !q.title || !q.hint)) { window.LinearUI.toast('Mỗi câu cần đủ tên câu và gợi ý giải.'); return; }
        const next = { title: data.title, note: data.note, sourceUrl: data.sourceUrl, questions };
        if (item) Object.assign(item, next);
        else state.reviewSets.push(Object.assign(next, { id: id(), owner: 'shared', published: false }));
        editingReview = null; save(); render();
        window.LinearUI.toast(item ? 'Đã cập nhật bài tập ôn tập.' : 'Đã lưu bài tập ôn tập. Bấm “Đăng bài” để sinh viên thấy.');
      });
      button(f, item ? 'Lưu thay đổi' : 'Lưu bài tập');
      if (item) button(box, 'Hủy chỉnh sửa', () => { editingReview = null; render(); });
      const list = card('Bài tập ôn tập đã tạo');
      const sets = state.reviewSets.filter(own);
      if (!sets.length) paragraph(list, 'Chưa có bài tập ôn tập nào. Bài đầu tiên bạn đăng sẽ hiện ở trang Ôn tập của sinh viên.');
      sets.forEach(r => {
        const row = e('div', null, 'mt-12'); list.append(row);
        paragraph(row, r.title + ' — ' + (r.published ? 'Đang đăng' : 'Bản nháp') + ' · ' + (r.questions || []).length + ' câu');
        button(row, 'Sửa', () => { editingReview = r.id; render(); root.querySelector('input').focus(); });
        button(row, r.published ? 'Ẩn bài' : 'Đăng bài', () => { r.published = !r.published; save(); render(); });
      });
      link(list, 'Xem trang Ôn tập của sinh viên', 'review.html');
    } else if (student) {
      const lectures = window.LinearAPI && typeof window.LinearAPI.getLectures === 'function' ? window.LinearAPI.getLectures() : [];
      const solvedMap = state.lectureExercises || (state.lectureExercises = {});
      const solvedByUser = solvedMap[user.id] || (solvedMap[user.id] = {});
      const solvedList = lectureId => {
        const v = solvedByUser[lectureId];
        if (Array.isArray(v)) return v;
        return v ? [true, true, true, true, true] : [];
      };
      const solvedCount = lectureId => solvedList(lectureId).filter(Boolean).length;
      const learned = new Set(completions[user.id] || []);
      let tocList = null;
      const entryStatus = l => (learned.has(l.id) ? 'Đã học · ' : '') + (solvedCount(l.id) ? 'Đã làm BT ' + solvedCount(l.id) + '/' + (lectureExercises[l.id] || []).length + ' · ' : '') + l.hours;
      const refreshEntry = l => {
        if (!tocList) return;
        const cur = tocList.querySelector('.textbook-entry[aria-current="true"] span:last-child');
        if (cur) cur.textContent = entryStatus(l);
      };
      let activeLecture = null;
      if (lectures.length) {
        const params = new URLSearchParams(window.location.search);
        const activeId = params.get('lecture') || lectures[0].id;
        activeLecture = lectures.find(l => l.id === activeId) || lectures[0];
        const lecCard = card('Đại số tuyến tính');
        lecCard.classList.add('textbook-card');
        const contents = e('details', null, 'textbook-contents');
        contents.open = !params.has('lecture');
        const summary = e('summary');
        const updateSummary = () => { summary.textContent = 'Mục lục · Đã học ' + lectures.filter(l => learned.has(l.id)).length + '/' + lectures.length + ' bài'; };
        updateSummary();
        contents.append(summary);
        const list = e('ol', null, 'textbook-list');
        tocList = list;
        lectures.forEach(l => {
          const row = e('li');
          const entry = e('a', null, 'textbook-entry');
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set('lecture', l.id);
          nextUrl.hash = '';
          entry.href = nextUrl.href;
          if (l.id === activeLecture.id) entry.setAttribute('aria-current', 'true');
          entry.append(e('span', l.title), e('span', entryStatus(l), 'text-soft'));
          row.append(entry); list.append(row);
        });
        contents.append(list);
        lecCard.append(contents);
        const lectureHeading = e('h3', activeLecture.title, 'mb-12 chapter-art');
        lectureHeading.dataset.topic = activeLecture.topicId || 'vectors';
        lecCard.append(lectureHeading);
        paragraph(lecCard, activeLecture.summary);
        (activeLecture.sections || []).forEach(sec => {
          const secBox = e('div', null, 'card mb-12');
          secBox.append(e('h4', sec.heading, 'mb-12'));
          (sec.points || []).forEach(pt => paragraph(secBox, '• ' + pt));
          if (sec.formulas && sec.formulas.length) {
            paragraph(secBox, 'Công thức trọng tâm:\n' + sec.formulas.join('\n'));
          }
          if (sec.examples && sec.examples.length) {
            paragraph(secBox, 'Ví dụ:\n' + sec.examples.join('\n'));
          }
          lecCard.append(secBox);
        });
        const controls = e('div', null, 'flex-row');
        lecCard.append(controls);
        link(controls, 'Mở mô phỏng 3D liên quan', 'vector-visual.html?topic=' + encodeURIComponent(activeLecture.topicId || 'vectors'));
        link(controls, 'Luyện ma trận', 'matrix-practice.html#lab-matrix-board');
        const mark = button(controls, 'Đã học bài này', () => {
          if (learned.has(activeLecture.id)) learned.delete(activeLecture.id);
          else learned.add(activeLecture.id);
          completions[user.id] = [...learned]; save(); updateSummary(); syncMark();
          refreshEntry(activeLecture);
        });
        const syncMark = () => mark.setAttribute('aria-pressed', String(learned.has(activeLecture.id)));
        syncMark();
      }
      const assigned = e('section', null, 'textbook-assignments');
      assigned.id = 'assigned-work';
      assigned.append(e('h2', 'Bài giảng và bài tập được giao', 'section-title mb-12'));
      root.append(assigned);
      if (activeLecture) {
        const exercises = lectureExercises[activeLecture.id] || [];
        const done = solvedList(activeLecture.id);
        const exBox = e('section', null, 'card mb-12 lecture-exercise');
        exBox.id = 'lecture-exercise';
        exBox.append(e('h4', 'Bài tập ôn tập · ' + activeLecture.title, 'mb-12'));
        if (state.tasks.some(t => t.lecture === activeLecture.id && !t.closed)) {
          exBox.append(e('span', 'Giảng viên đã giao', 'badge badge-success mb-12'));
        }
        paragraph(exBox, 'Làm ' + exercises.length + ' câu ôn tập sau khi đọc xong bài. Chọn bài khác trong mục lục để làm bộ câu hỏi của bài đó.');
        exercises.forEach((ex, idx) => {
          const qBox = e('div', null, 'lecture-exercise-item');
          qBox.append(e('p', 'Câu ' + (idx + 1) + '. ' + ex.q, 'mb-12 lecture-exercise-prompt'));
          const qForm = e('form', null, 'lecture-exercise-form');
          const qLabel = e('label', 'Trả lời', 'form-group');
          const qInput = e('input', null, 'form-input');
          qInput.type = 'text'; qInput.name = 'answer'; qInput.autocomplete = 'off'; qInput.placeholder = 'Nhập đáp án';
          qLabel.append(qInput); qForm.append(qLabel);
          const qBar = e('div', null, 'workflow-actions'); qForm.append(qBar);
          const qCheck = e('button', 'Kiểm tra', 'btn btn-primary btn-sm'); qCheck.type = 'submit'; qBar.append(qCheck);
          qBox.append(qForm);
          const qStatus = e('p', null, 'text-soft mb-12 lecture-exercise-status');
          qStatus.setAttribute('role', 'status'); qBox.append(qStatus);
          const qHint = e('details', null, 'lecture-exercise-hint');
          qHint.append(e('summary', 'Xem gợi ý giải'));
          paragraph(qHint, ex.hint);
          qBox.append(qHint);
          if (done[idx]) { qStatus.textContent = 'Đã làm đúng câu này.'; qStatus.classList.add('is-correct'); }
          qForm.addEventListener('submit', event => {
            event.preventDefault();
            if (!qInput.value.trim()) { qStatus.textContent = 'Nhập đáp án trước khi kiểm tra.'; qStatus.classList.remove('is-correct'); return; }
            if (matchesAnswer(qInput.value, ex.accept)) {
              const arr = solvedList(activeLecture.id).slice();
              arr[idx] = true; solvedByUser[activeLecture.id] = arr; save();
              qStatus.textContent = 'Chính xác!';
              qStatus.classList.add('is-correct');
              refreshEntry(activeLecture);
              window.LinearUI.toast('Chính xác! Đã ghi nhận câu ' + (idx + 1) + ' của ' + activeLecture.title + '.');
            } else {
              qStatus.textContent = 'Chưa đúng. Thử lại hoặc bấm “Xem gợi ý giải”.';
              qStatus.classList.remove('is-correct');
            }
          });
          exBox.append(qBox);
        });
        assigned.append(exBox);
      }
      const lectureTasks = state.tasks.filter(t => t.lecture && !t.closed);
      lectureTasks.filter(t => !activeLecture || t.lecture !== activeLecture.id).forEach(t => {
        const lec = lectures.find(l => l.id === t.lecture);
        const total = (lectureExercises[t.lecture] || []).length;
        const box = card(t.title, assigned);
        box.append(e('span', 'Giảng viên đã giao', 'badge badge-success mb-12'));
        paragraph(box, 'Đã làm đúng ' + solvedCount(t.lecture) + '/' + total + ' câu.');
        if (lec) link(box, 'Làm bài tập của bài này', 'lesson-view.html?lecture=' + encodeURIComponent(lec.id) + '#assigned-work');
      });
      if (!lectureTasks.length) paragraph(assigned, 'Giảng viên chưa giao thêm bài tập nào ngoài ' + (activeLecture ? (lectureExercises[activeLecture.id] || []).length + ' câu ôn tập ở trên.' : 'bài tập ôn tập.'));
      link(assigned, 'Phòng Lab 3D', 'student-lesson.html');
    } else {
      link(root,'Chấm bài thực hành Lab','teacher-skill-grading.html');
      const items=state.submissions.map(s=>[s,state.tasks.find(t=>t.id===s.task)]).filter(([,t])=>t && own(t));
      if (items.length) {
        const pendingCount = items.filter(([s]) => s.score == null).length;
        paragraph(root, items.length + ' bài đã nộp • ' + pendingCount + ' bài chờ chấm.');
      }
      if (!items.length) paragraph(card('Chưa có bài nộp'),'Các bài sinh viên nộp từ trang Bài học sẽ xuất hiện tại đây.');
      const users=window.LinearAPI.getUsers();
      items.forEach(([s,t])=>{
        const box=card(t.title+' · '+(users.find(u=>u.id===s.student)?.name || 'Sinh viên'));
        box.append(e('span', s.score == null ? 'Chờ chấm' : 'Đã chấm · ' + s.score + '/10', 'badge mb-12 ' + (s.score == null ? 'badge-warn' : 'badge-success')));
        paragraph(box,'Bài làm: '+s.response); if (t.answer) paragraph(box,'Đáp án gợi ý: '+t.answer);
        const f=form(box,'Đã lưu điểm và nhận xét.',data=>{ s.score=Number(data.score); s.feedback=data.feedback; });
        const score=field(f,'Điểm (0–10)','score',s.score,'number'); Object.assign(score,{min:'0',max:'10',step:'0.1'});
        field(f,'Nhận xét','feedback',s.feedback,'textarea'); button(f,'Lưu điểm');
      });
    }
  }
  render();
  if (student && window.location.hash === '#assigned-work') {
    requestAnimationFrame(() => document.getElementById('assigned-work').scrollIntoView());
  }
})();
