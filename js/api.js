(function () {
  const STORAGE_KEY = "vectorspace_public_demo_db_v1";

  function resolveDbUrl() {
    const path = window.location.pathname.replace(/\\/g, "/");
    return path.includes("/pages/") ? "../db.json" : "db.json";
  }

  // Offline fallback used only when db.json cannot be fetched (e.g. opened via file://).
  // The full synthetic dataset lives in db.json as the single source of truth.
  function createFallbackSeed() {
    return {
      meta: { appName: "VectorSpace", version: "1.0.0", defaultLessonsPerWeek: 2, updatedAt: "2026-12-24T08:00:00Z" },
      users: [
      {"id": "demo-student", "email": "thanhdat@vectorspace.vn", "name": "Vũ Thành Đạt", "role": "student", "grade": "Lớp K26A", "avatar": "VĐ", "bio": "Sinh viên phụ trách khu vực Khách tham quan và Sinh viên: mô phỏng vector 3D, giáo trình, luyện ma trận và ôn tập.", "joinedAt": "2026-09-01"},
      {"id": "demo-teacher", "email": "duckhiem@vectorspace.vn", "name": "Nguyễn Đăng Đức Khiêm", "role": "teacher", "grade": "Bộ môn Toán Ứng dụng", "avatar": "NK", "bio": "Giảng viên phụ trách soạn bài giảng, ngân hàng câu hỏi, giao bài tập và chấm điểm thực hành.", "joinedAt": "2026-08-15"},
      {"id": "demo-admin", "email": "ducphong@vectorspace.vn", "name": "Dương Đức Phong", "role": "admin", "grade": "Quản trị Hệ thống", "avatar": "DP", "bio": "Quản trị viên phụ trách tài khoản, khóa học, cấu hình chuyên đề và xuất bản website.", "joinedAt": "2026-08-01"},
      {"id": "demo-student-2", "email": "minhquan@vectorspace.vn", "name": "Trần Minh Quân", "role": "student", "grade": "Lớp K26A", "avatar": "TQ", "bio": "Sinh viên luyện tập phép biến đổi ma trận và định thức.", "joinedAt": "2026-09-03"},
      {"id": "demo-student-3", "email": "thutrang@vectorspace.vn", "name": "Lê Thu Trang", "role": "student", "grade": "Lớp K26B", "avatar": "LT", "bio": "Sinh viên khám phá không gian con và trị riêng.", "joinedAt": "2026-09-05"}
      ],
      topics: [], simulations: [], lessonPlans: [], practiceSubmissions: [],
      tournaments: [], notifications: [], exams: [], forumPosts: [],
      systemFlags: { examsEnabled: true }
    };
  }

  function sanitizeUser(user) {
    if (!user || typeof user !== "object") return user;
    const copy = Object.assign({}, user);
    delete copy.password;
    return copy;
  }

  function ensureIds(list, prefix) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (item) { return item && typeof item === "object"; }).map(function (item, idx) {
      if (!item.id) {
        return Object.assign({ id: prefix + "-" + (idx + 1) + "-" + Date.now() }, item);
      }
      return item;
    });
  }

  function migrateDemoLabels(db, seed) {
    const labels = new Map(seed.users.map(user => [user.id, user]));
    const previous = new Map();
    db.users.forEach(user => {
      const seeded = labels.get(user.id);
      if (!seeded) return;
      if (user.name !== seeded.name) previous.set(user.name, seeded.name);
      user.name = seeded.name;
      user.avatar = seeded.avatar || seeded.name;
      user.email = seeded.email || user.email;
    });
    const currentLabels = new Map([
      ['Lớp Demo-K26A', 'Lớp K26A'], ['Lớp Demo-K26B', 'Lớp K26B'],
      ['Bộ môn Toán Ứng dụng (Demo)', 'Bộ môn Toán Ứng dụng'], ['Quản trị Hệ thống (Demo)', 'Quản trị Hệ thống']
    ]);
    for (const collection of [db.users, db.lessonPlans, db.practiceSubmissions, db.tournaments]) {
      collection.forEach(entry => {
        if (currentLabels.has(entry.grade)) entry.grade = currentLabels.get(entry.grade);
      });
    }
    db.users.forEach(user => {
      if (user.bio === 'Hồ sơ mẫu được tạo trong chế độ Demo VectorSpace.') user.bio = 'Hồ sơ mẫu được tạo trong VectorSpace.';
    });
    db.lessonPlans.forEach(plan => { plan.teacherName = previous.get(plan.teacherName) || plan.teacherName; });
    if (previous.size) db.notifications.forEach(notification => {
      for (const field of ["title", "message"]) {
        if (typeof notification[field] !== "string") continue;
        for (const [name, label] of previous) {
          if (name) notification[field] = notification[field].replaceAll(name, label);
        }
      }
    });
    db.practiceSubmissions.forEach(entry => { entry.studentName = labels.get(entry.studentId)?.name || entry.studentName; });
    db.forumPosts.forEach(post => {
      post.authorName = labels.get(post.authorId)?.name || post.authorName;
      if (Array.isArray(post.replies)) post.replies.forEach(reply => { reply.authorName = labels.get(reply.authorId)?.name || reply.authorName; });
    });
  }

  function migrateDb(raw) {
    const seed = createFallbackSeed();
    if (!raw || typeof raw !== "object") {
      return seed;
    }
    const merged = Object.assign({}, seed, raw);
    merged.meta = Object.assign({}, seed.meta, raw.meta || {});
    merged.users = ensureIds(Array.isArray(raw.users) && raw.users.length ? raw.users : seed.users, "u").map(sanitizeUser);
    const rawTopics = ensureIds(Array.isArray(raw.topics) && raw.topics.length ? raw.topics : seed.topics, "topic");
    merged.topics = rawTopics.map(function (t, idx) {
      const base = seed.topics.find(function (st) { return st.id === t.id; }) || seed.topics[idx % seed.topics.length] || {};
      return Object.assign({}, base, t, {
        theme: Object.assign({}, base.theme, t.theme || {}),
        labMap: Object.assign({}, base.labMap, t.labMap || {}),
        session1: Object.assign({}, base.session1, t.session1 || {}),
        session2: Object.assign({}, base.session2, t.session2 || {})
      });
    });
    merged.simulations = ensureIds(Array.isArray(raw.simulations) && raw.simulations.length ? raw.simulations : seed.simulations, "sim");
    merged.lessonPlans = ensureIds(Array.isArray(raw.lessonPlans) ? raw.lessonPlans : seed.lessonPlans, "lp");
    merged.practiceSubmissions = ensureIds(Array.isArray(raw.practiceSubmissions) ? raw.practiceSubmissions : seed.practiceSubmissions, "sub");
    merged.tournaments = ensureIds(Array.isArray(raw.tournaments) ? raw.tournaments : seed.tournaments, "tour");
    merged.notifications = ensureIds(Array.isArray(raw.notifications) ? raw.notifications : seed.notifications, "noti");
    merged.exams = ensureIds(Array.isArray(raw.exams) ? raw.exams : seed.exams, "exam");
    merged.forumPosts = ensureIds(Array.isArray(raw.forumPosts) ? raw.forumPosts : seed.forumPosts, "fp");
    merged.systemFlags = { examsEnabled: !(raw.systemFlags && raw.systemFlags.examsEnabled === false) };
    migrateDemoLabels(merged, seed);
    return merged;
  }

  let memoryDb = null;
  let initPromise = null;
  let offlineFallback = false;

  function loadSync() {
    if (memoryDb) return memoryDb;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        memoryDb = migrateDb(JSON.parse(raw));
        return memoryDb;
      } catch (err) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    memoryDb = migrateDb(createFallbackSeed());
    saveDb(memoryDb);
    return memoryDb;
  }

  function saveDb(db) {
    memoryDb = migrateDb(db);
    if (memoryDb.meta) {
      memoryDb.meta.updatedAt = new Date().toISOString();
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
    return memoryDb;
  }

  function init() {
    if (initPromise) return initPromise;
    initPromise = (async function () {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        try {
          memoryDb = migrateDb(JSON.parse(existing));
          saveDb(memoryDb);
          return memoryDb;
        } catch (err) {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
      try {
        const response = await fetch(resolveDbUrl(), { cache: "no-store" });
        if (response.ok) {
          const json = await response.json();
          return saveDb(migrateDb(json));
        }
      } catch (err) {
        offlineFallback = true;
      }
      return saveDb(migrateDb(createFallbackSeed()));
    })();
    return initPromise;
  }

  function importJsonText(text) {
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.users) || !Array.isArray(parsed.topics)) {
        return { ok: false, error: "Tệp JSON không đúng cấu trúc VectorSpace (thiếu users hoặc topics)." };
      }
      saveDb(migrateDb(parsed));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: "Tệp JSON bị lỗi cú pháp, không thể khôi phục." };
    }
  }

  function exportSubmissionsCsv(list, filename) {
    const rows = [["Ngày", "Sinh viên", "Lớp học phần", "Chuyên đề", "Hình thức", "Điểm hệ thống", "Điểm giảng viên", "Nhận xét"]];
    (list || []).forEach(function (s) {
      rows.push([
        s.date || "",
        s.studentName || "",
        s.grade || "",
        s.topicName || "",
        s.mode || "",
        s.score != null ? s.score : "",
        s.teacherScore != null ? s.teacherScore : "",
        s.teacherNote || ""
      ]);
    });
    const csv = "\uFEFF" + rows.map(function (r) {
      return r.map(function (cell) {
        return "\"" + String(cell).replace(/"/g, "\"\"") + "\"";
      }).join(",");
    }).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "bang-diem-vectorspace.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function resetToSeed() {
    if (initPromise) await initPromise;
    localStorage.removeItem(STORAGE_KEY);
    memoryDb = null;
    initPromise = null;
    return init();
  }

  function exportJson() {
    const data = JSON.stringify(loadSync(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "db.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function getDb() {
    return loadSync();
  }

  function getTopics() {
    return loadSync().topics || [];
  }

  function getLectures() {
    const db = loadSync();
    if (Array.isArray(db.lectures) && db.lectures.length) return db.lectures;
    return Array.isArray(window.DSTT_LECTURES) ? window.DSTT_LECTURES : [];
  }

  function getLectureById(id) {
    const list = getLectures();
    return list.find(function (l) { return l.id === id; }) || list[0] || null;
  }

  function getTopicById(id) {
    const topics = getTopics();
    return topics.find(function (t) { return t.id === id; }) || topics[0];
  }

  function saveTopic(topicData) {
    const db = loadSync();
    const idx = db.topics.findIndex(function (t) { return t.id === topicData.id; });
    if (idx >= 0) {
      db.topics[idx] = Object.assign({}, db.topics[idx], topicData);
    } else {
      db.topics.push(topicData);
    }
    saveDb(db);
    return topicData;
  }

  function deleteTopic(id) {
    const db = loadSync();
    db.topics = db.topics.filter(function (t) { return t.id !== id; });
    saveDb(db);
  }

  function getSimulations(topicId) {
    const list = loadSync().simulations || [];
    if (!topicId) return list;
    return list.filter(function (s) { return s.topicId === topicId; });
  }

  function getSimulationById(id) {
    const list = loadSync().simulations || [];
    return list.find(function (s) { return s.id === id; }) || list[0];
  }

  function saveSimulation(sim) {
    const db = loadSync();
    const idx = db.simulations.findIndex(function (s) { return s.id === sim.id; });
    if (idx >= 0) {
      db.simulations[idx] = Object.assign({}, db.simulations[idx], sim);
    } else {
      db.simulations.push(sim);
    }
    saveDb(db);
    return sim;
  }

  function deleteSimulation(id) {
    const db = loadSync();
    db.simulations = db.simulations.filter(function (s) { return s.id !== id; });
    saveDb(db);
  }

  function getUsers() {
    return loadSync().users || [];
  }

  function saveUser(user) {
    const db = loadSync();
    const validRoles = ["student", "teacher", "admin"];
    const safeRole = validRoles.indexOf(user && user.role) !== -1 ? user.role : "student";
    const safeUser = sanitizeUser(Object.assign({}, user, { role: safeRole }));
    const idx = db.users.findIndex(function (u) { return u.id === safeUser.id; });
    if (idx >= 0) {
      db.users[idx] = sanitizeUser(Object.assign({}, db.users[idx], safeUser));
    } else {
      db.users.push(safeUser);
    }
    saveDb(db);
    return safeUser;
  }

  function deleteUser(id) {
    const db = loadSync();
    db.users = db.users.filter(function (u) { return u.id !== id; });
    saveDb(db);
  }

  function getLessonPlans() {
    return loadSync().lessonPlans || [];
  }

  function saveLessonPlan(plan) {
    const db = loadSync();
    const idx = db.lessonPlans.findIndex(function (p) { return p.id === plan.id; });
    if (idx >= 0) {
      db.lessonPlans[idx] = Object.assign({}, db.lessonPlans[idx], plan);
    } else {
      db.lessonPlans.push(plan);
    }
    saveDb(db);
    return plan;
  }

  function deleteLessonPlan(id) {
    const db = loadSync();
    db.lessonPlans = db.lessonPlans.filter(function (p) { return p.id !== id; });
    saveDb(db);
  }

  function getSubmissions(studentId) {
    const list = loadSync().practiceSubmissions || [];
    if (!studentId) return list;
    return list.filter(function (item) { return item.studentId === studentId; });
  }

  function addSubmission(submission) {
    const db = loadSync();
    db.practiceSubmissions.unshift(submission);
    saveDb(db);
    return submission;
  }

  function gradeSubmission(id, teacherScore, teacherNote) {
    const db = loadSync();
    const item = db.practiceSubmissions.find(function (s) { return s.id === id; });
    if (item) {
      item.teacherScore = teacherScore;
      item.teacherNote = teacherNote;
      saveDb(db);
    }
    return item;
  }

  function getTournaments() {
    return loadSync().tournaments || [];
  }

  function saveTournament(item) {
    const db = loadSync();
    const idx = db.tournaments.findIndex(function (t) { return t.id === item.id; });
    if (idx >= 0) {
      db.tournaments[idx] = Object.assign({}, db.tournaments[idx], item);
    } else {
      db.tournaments.unshift(item);
    }
    saveDb(db);
    return item;
  }

  function deleteTournament(id) {
    const db = loadSync();
    db.tournaments = db.tournaments.filter(function (t) { return t.id !== id; });
    saveDb(db);
  }

  function getNotifications(role) {
    const list = loadSync().notifications || [];
    if (!role || role === "admin") return list;
    return list.filter(function (n) { return n.targetRole === "all" || n.targetRole === role; });
  }

  function addNotification(noti) {
    const db = loadSync();
    db.notifications.unshift(noti);
    saveDb(db);
    return noti;
  }

  function markNotificationRead(id) {
    const db = loadSync();
    const item = db.notifications.find(function (n) { return n.id === id; });
    if (item) {
      item.read = true;
      saveDb(db);
    }
  }

  function getExams() {
    const db = loadSync();
    return db.exams || [];
  }

  function saveExam(exam) {
    const db = loadSync();
    db.exams = db.exams || [];
    const idx = db.exams.findIndex(function (e) { return e.id === exam.id; });
    if (idx >= 0) {
      db.exams[idx] = Object.assign({}, db.exams[idx], exam);
    } else {
      db.exams.unshift(exam);
    }
    saveDb(db);
    return exam;
  }

  function deleteExam(id) {
    const db = loadSync();
    db.exams = (db.exams || []).filter(function (e) { return e.id !== id; });
    saveDb(db);
  }

  function getSystemFlags() {
    const db = loadSync();
    return Object.assign({ examsEnabled: true }, db.systemFlags || {});
  }

  function saveSystemFlags(flags) {
    const db = loadSync();
    db.systemFlags = Object.assign(getSystemFlags(), flags);
    saveDb(db);
    return db.systemFlags;
  }

  function getForumPosts() {
    return loadSync().forumPosts || [];
  }

  function saveForumPost(post) {
    const db = loadSync();
    db.forumPosts = db.forumPosts || [];
    const idx = db.forumPosts.findIndex(function (p) { return p.id === post.id; });
    if (idx >= 0) {
      db.forumPosts[idx] = Object.assign({}, db.forumPosts[idx], post);
    } else {
      db.forumPosts.unshift(post);
    }
    saveDb(db);
    return post;
  }

  function deleteForumPost(id) {
    const db = loadSync();
    db.forumPosts = (db.forumPosts || []).filter(function (p) { return p.id !== id; });
    saveDb(db);
  }

  function addForumReply(postId, reply) {
    const db = loadSync();
    const post = (db.forumPosts || []).find(function (p) { return p.id === postId; });
    if (!post) return null;
    post.replies = post.replies || [];
    post.replies.push(reply);
    saveDb(db);
    return reply;
  }

  function reportForumPost(postId) {
    const db = loadSync();
    const post = (db.forumPosts || []).find(function (p) { return p.id === postId; });
    if (!post) return null;
    post.reported = true;
    saveDb(db);
    return post;
  }

  window.LinearAPI = {
    init: init,
    isOffline: function () { return offlineFallback; },
    getDb: getDb,
    saveDb: saveDb,
    resetToSeed: resetToSeed,
    exportJson: exportJson,
    importJsonText: importJsonText,
    exportSubmissionsCsv: exportSubmissionsCsv,
    getTopics: getTopics,
    getTopicById: getTopicById,
    getLectures: getLectures,
    getLectureById: getLectureById,
    saveTopic: saveTopic,
    deleteTopic: deleteTopic,
    getSimulations: getSimulations,
    getSimulationById: getSimulationById,
    saveSimulation: saveSimulation,
    deleteSimulation: deleteSimulation,
    getUsers: getUsers,
    saveUser: saveUser,
    deleteUser: deleteUser,
    getLessonPlans: getLessonPlans,
    saveLessonPlan: saveLessonPlan,
    deleteLessonPlan: deleteLessonPlan,
    getSubmissions: getSubmissions,
    addSubmission: addSubmission,
    gradeSubmission: gradeSubmission,
    getTournaments: getTournaments,
    saveTournament: saveTournament,
    deleteTournament: deleteTournament,
    getExams: getExams,
    saveExam: saveExam,
    deleteExam: deleteExam,
    getSystemFlags: getSystemFlags,
    saveSystemFlags: saveSystemFlags,
    getForumPosts: getForumPosts,
    saveForumPost: saveForumPost,
    deleteForumPost: deleteForumPost,
    addForumReply: addForumReply,
    reportForumPost: reportForumPost,
    getNotifications: getNotifications,
    addNotification: addNotification,
    markNotificationRead: markNotificationRead
  };
})();
