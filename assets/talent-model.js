/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - luật Final review của trainee (DS §20.1: luật viết một lần, màn chỉ render)
   Dùng ở TX-05 (danh sách) và TX-06 (chi tiết). Dữ liệu ở assets/talent-data.js.
   Spec: docs/modules/talent/TALENT-SPEC.md
   1. Overall Potential (Potential tổng) theo ma trận Learning Agility x Aspiration (TALENT-SPEC §4)
   2. Kết quả Graduate theo ma trận Performance x Potential (§5), Grade 2 bắt buộc justification (§6)
   3. Lịch, trạng thái, quyền sửa theo timeline từng vai, không có nộp trễ (§3, §7)
   4. Lưu bài đánh giá của demo trên trình duyệt (vùng riêng `pms.talent.v1`)
═══════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  var D = root.PMS_TALENT || { managers: {}, trainees: [], steps: [], reviews: {}, myr: {}, personas: [], scenarios: [], subgroups: [], defaults: {} };

  /* ── 1. Potential ─────────────────────────────────────── */
  var LEVELS = ['high', 'mid', 'low'];
  var LEVEL_LABEL = { high: 'High', mid: 'Mid', low: 'Low' };
  // Hàng: Learning Agility, cột: Aspiration (slide Determine Overall Potential)
  var POT_MATRIX = {
    high: { low: 'mid', mid: 'high', high: 'high' },
    mid: { low: 'low', mid: 'mid', high: 'high' },
    low: { low: 'low', mid: 'low', high: 'mid' }
  };
  function potential(la, asp) {
    if (!POT_MATRIX[la] || !POT_MATRIX[la][asp]) return null;
    return POT_MATRIX[la][asp];
  }

  var CRITERIA = {
    la: {
      name: 'Learning Agility', dim: 'Head',
      measures: 'Ability to learn quickly, adapt, and transfer learning into new situations.',
      behaviours: ['Learns quickly and transfers learning to new/ increasingly complex work', 'Applies feedback effectively', 'Adapts to ambiguity and change'],
      levels: {
        high: 'Quickly learns from new experiences and applies learning to new or increasingly complex work, responds effectively to feedback to improve performance, and adapts effectively to ambiguity and change.',
        mid: 'Learns from new experiences and applies learning to similar or new work with some guidance, applies feedback with occasional coaching, and adapts to ambiguity and change after an adjustment period.',
        low: 'Struggles to learn from new experiences or apply learning to new or increasingly complex work, shows limited improvement from feedback, and has difficulty adapting to ambiguity and change.'
      }
    },
    asp: {
      name: 'Aspiration', dim: 'Heart',
      measures: 'Motivation to grow, take on greater responsibility, and create broader impact.',
      behaviours: ['Seeks feedback, development opportunities and stretch assignments', 'Demonstrates ownership beyond assigned work', 'Shows resilience and persistence through challenges'],
      levels: {
        high: 'Consistently seeks stretch assignments, demonstrates ownership beyond assigned responsibilities, and remains resilient and persistent in overcoming challenges.',
        mid: 'Willingly takes on stretch assignments when encouraged, demonstrates ownership of assigned responsibilities, and remains resilient through most challenges with occasional support.',
        low: 'Rarely seeks stretch assignments, limits ownership to assigned responsibilities, and struggles to remain resilient and persistent when facing challenges.'
      }
    }
  };

  /* ── 2. Graduate ──────────────────────────────────────── */
  // Ba dải Performance của ma trận: 1.0 - 2.5, 3.0 - 4.0, 4.5 - 5.0 (điểm toàn diện đi theo bước 0.5)
  var PERF_BANDS = [
    { key: 'low', label: '1.0 - 2.5', min: 1, max: 2.5 },
    { key: 'mid', label: '3.0 - 4.0', min: 3, max: 4 },
    { key: 'high', label: '4.5 - 5.0', min: 4.5, max: 5 }
  ];
  function perfBand(perf) {
    if (perf == null || perf === '' || isNaN(Number(perf))) return null;
    var v = Number(perf);
    if (v < 3) return 'low';
    if (v < 4.5) return 'mid';
    return 'high';
  }
  // Tên kết quả: Fail, Graduate - Grade 1, Graduate - Grade 2 (chị đổi 13/12/2026, thay cách viết của HR `Recommended for Grade 2`)
  var GRAD = {
    fail: { key: 'fail', label: 'Fail', short: 'Fail' },
    g1: { key: 'g1', label: 'Graduate - Grade 1', short: 'Grade 1' },
    g2: { key: 'g2', label: 'Graduate - Grade 2', short: 'Grade 2' }
  };
  function graduation(perf, pot) {
    var band = perfBand(perf);
    if (!band || !pot) return null;
    if (band === 'low' || pot === 'low') return 'fail';
    if (band === 'high' && pot === 'high') return 'g2';
    return 'g1';
  }
  function needsJustification(gradKey) { return gradKey === 'g2'; }

  /* Kết quả của một bài đánh giá cấp quản lý: Perf, hai tiêu chí, Overall Potential, Graduate */
  /* QLTT chấm hai tiêu chí, Overall Potential tự tính theo ma trận; QL2 và HOD chấm thẳng Overall Potential (chị chốt 13/12/2026) */
  function resultOf(entry) {
    if (!entry) return null;
    var pot = POT_MATRIX[entry.pot] ? entry.pot : potential(entry.la, entry.asp);
    var perf = entry.perf == null || entry.perf === '' ? null : Number(entry.perf);
    return { perf: perf, la: entry.la || null, asp: entry.asp || null, pot: pot, grad: graduation(perf, pot) };
  }

  /* ── 3. Lịch, vai, trạng thái ─────────────────────────── */
  var ROLES = ['lm', 'lm2', 'hod'];
  var ROLE_NAME = { lm: 'Quản lý trực tiếp', lm2: 'Quản lý cấp 2', hod: 'HOD' };
  var ROLE_SHORT = { lm: 'QLTT', lm2: 'QL2', hod: 'HOD' };

  function step(key) { return D.steps.filter(function (s) { return s.key === key; })[0] || null; }
  function fmt(iso) {
    if (!iso) return '';
    var p = String(iso).split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function stepState(key, now) {
    var s = step(key);
    if (!s) return 'future';
    if (now < s.from) return 'future';
    if (now > s.to) return 'closed';
    return 'open';
  }
  function stepDueText(key) {
    var s = step(key);
    if (!s) return '';
    return key === 'publish' ? fmt(s.from) : 'Hạn chót 18:00, ' + fmt(s.to);
  }
  // Bước gần nhất đã mở tính tới ngày đang xem
  function phase(now) {
    var cur = 'not-open';
    D.steps.forEach(function (s) { if (now >= s.from) cur = s.key; });
    return cur;
  }
  function published(now) { return phase(now) === 'publish'; }

  function trainee(id) { return D.trainees.filter(function (t) { return t.id === id; })[0] || null; }
  function manager(id) { return D.managers[id] || null; }
  // Họ tên kèm domain nếu có; LM trong bảng nguồn chỉ có domain
  function personText(id) {
    var m = manager(id);
    if (!m) return '';
    if (m.name && m.login) return m.name + ' (' + m.login + ')';
    return m.name || m.login || '';
  }
  function initials(id) {
    var m = manager(id);
    if (!m) return '';
    var text = m.name || m.login || '';
    if (m.name) {
      var parts = text.split(' ');
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }
    return text.slice(0, 2).toUpperCase();
  }

  /* ── 4. Lưu trên trình duyệt ──────────────────────────── */
  var KEY = 'pms.talent.v1';
  function load() {
    try { return JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* demo: bỏ qua khi trình duyệt chặn */ }
  }
  function session() {
    var s = load().session || {};
    return {
      persona: s.persona && D.personas.indexOf(s.persona) >= 0 ? s.persona : D.defaults.persona,
      date: s.date || D.defaults.date,
      // Tình huống thanh demo TX-06 đang mở (null khi tự chọn người đăng nhập, ngày ở TX-05)
      scenario: s.scenario || null
    };
  }
  function setSession(patch) {
    var data = load();
    data.session = Object.assign(session(), patch || {});
    save(data);
    return data.session;
  }
  function acts(tid) { return (load().acts || {})[tid] || {}; }
  function writeAct(tid, key, value) {
    var data = load();
    data.acts = data.acts || {};
    data.acts[tid] = data.acts[tid] || {};
    if (value == null) delete data.acts[tid][key];
    else data.acts[tid][key] = value;
    save(data);
  }
  function saveEntry(tid, role, entry) {
    writeAct(tid, role, entry);
    writeAct(tid, role + 'Draft', null);
  }
  function saveDraft(tid, role, draft) { writeAct(tid, role + 'Draft', draft); }
  function draftOf(tid, role) { return acts(tid)[role + 'Draft'] || null; }
  // Làm lại tình huống: xóa thao tác demo trên một trainee, bài có sẵn vẫn giữ
  function resetTrainee(tid) {
    var data = load();
    if (data.acts) delete data.acts[tid];
    save(data);
  }
  function resetAll() {
    var data = load();
    delete data.acts;
    save(data);
  }

  /* ── Hồ sơ của một trainee tại một ngày ───────────────── */
  function profile(tid, now) {
    var t = trainee(tid);
    if (!t) return null;
    var seed = D.reviews[tid] || {};
    var mine = acts(tid);
    // Bài thao tác trên demo đè bài có sẵn; chỉ thấy bài gửi không sau ngày đang xem
    function pick(level) {
      var a = mine[level];
      if (a && a.at <= now) return a;
      var s = seed[level];
      return s && s.at <= now ? s : null;
    }
    var p = { id: tid, t: t, now: now, self: pick('self'), lm: pick('lm'), lm2: pick('lm2'), hod: pick('hod') };
    p.phase = phase(now);
    p.published = published(now);
    // Không có nộp trễ: hết bước Tự đánh giá mà chưa gửi thì là Không tự đánh giá, QLTT vẫn đánh giá (§3)
    p.noSelf = !p.self && stepState('self', now) === 'closed';
    var top = p.hod || p.lm2 || p.lm;
    p.finalLevel = p.hod ? 'hod' : p.lm2 ? 'lm2' : p.lm ? 'lm' : null;
    p.final = p.published ? resultOf(top) : null;
    return p;
  }

  /* Vai của người đăng nhập với một trainee */
  function relation(personaId, t) {
    if (t.lm === personaId) return 'lm';
    if (t.lm2 === personaId) return 'lm2';
    if (t.hod === personaId) return 'hod';
    return null;
  }
  function rolesOf(personaId) {
    var out = {};
    D.trainees.forEach(function (t) {
      ROLES.forEach(function (r) { if (t[r] === personaId) out[r] = (out[r] || 0) + 1; });
    });
    return out;
  }
  function roster(personaId, role, now) {
    return D.trainees.filter(function (t) { return t[role] === personaId; })
      .map(function (t) { return profile(t.id, now); });
  }

  function status(p) {
    function out(key, label) { return { key: key, label: label }; }
    var ph = p.phase;
    if (ph === 'not-open') return out('not-open', 'Chưa mở');
    if (ph === 'publish') return out('published', 'Đã công bố kết quả');
    if (ph === 'self') return p.self ? out('self-done', 'NV đã tự đánh giá') : out('need-self', 'Chưa tự đánh giá');
    var s = step(ph);
    var after = p.now > s.to;
    if (ph === 'lm') {
      if (p.lm) return out('lm-done', 'QLTT đã đánh giá');
      return out('wait-lm', 'Chờ QLTT đánh giá');
    }
    if (ph === 'lm2') {
      if (p.lm2) return out('lm2-done', 'QL2 đã đánh giá');
      return out('wait-lm2', 'Chờ QL2 đánh giá');
    }
    if (ph === 'hod') {
      if (after) return out('wait-publish', 'Chờ công bố kết quả');
      if (p.hod) return out('hod-done', 'HOD đã đánh giá');
      return out('wait-hod', 'Chờ HOD đánh giá');
    }
    return out('none', '');
  }

  /* Bước tiếp theo của hồ sơ, cho dòng `Tiếp theo:` ở banner TX-06 (cùng cách Y.nextStep của E-05, chị góp ý 13/12/2026):
     cấp đầu tiên chưa gửi mà bước của cấp đó chưa kết thúc; hết các cấp thì chờ công bố. Câu chữ cùng nhãn cột Trạng thái. */
  function nextStep(p) {
    if (!p || p.published) return null;
    for (var i = 0; i < ROLES.length; i++) {
      var r = ROLES[i];
      if (!p[r] && stepState(r, p.now) !== 'closed') {
        var m = manager(p.t[r]) || {};
        return { key: r, label: 'Chờ ' + ROLE_SHORT[r] + ' đánh giá', login: m.login || null };
      }
    }
    return { key: 'publish', label: 'Chờ công bố kết quả', login: null };
  }

  /* Quyền sửa: chỉ trong timeline của chính vai, sửa nhiều lần tới hết hạn (giữ rule timeline của YER).
     QL2 và HOD chỉ mở khi đã có bài của QLTT. */
  function canEdit(role, p) {
    if (stepState(role, p.now) !== 'open') return false;
    if ((role === 'lm2' || role === 'hod') && !p.lm) return false;
    return true;
  }
  function lockReason(role, p) {
    var s = step(role);
    var st = stepState(role, p.now);
    if (st === 'future') return 'Bước đánh giá của ' + ROLE_NAME[role] + ' mở từ ' + fmt(s.from) + '.';
    if (st === 'closed') return 'Bước đánh giá của ' + ROLE_NAME[role] + ' đã kết thúc lúc 18:00 ngày ' + fmt(s.to) + '.';
    if (!p.lm) return 'Chỉ mở sau khi Quản lý trực tiếp gửi đánh giá.';
    return '';
  }
  // Màu trạng thái: hồng khi đang chờ đúng vai đang xem và vai đó làm được ngay; xanh khi đã công bố; còn lại xám
  function statusTone(role, p) {
    var st = status(p).key;
    if (st === 'published') return 'completed';
    if (st === 'need-self') return 'incomplete';
    if (st === 'wait-' + role && canEdit(role, p)) return 'incomplete';
    return 'pending';
  }
  // Danh sách: việc của vai đang xem lên trước, rồi theo tên
  function rosterRank(role, p) {
    return statusTone(role, p) === 'incomplete' ? 0 : 1;
  }

  function hasText(v) { return String(v || '').replace(/<[^>]*>/g, '').trim().length > 0; }
  /* Các ô còn thiếu trước khi gửi. QLTT chấm từng mục tiêu và nhận xét từng nhóm như YER, chấm hai tiêu chí Potential
     kèm nhận xét. QL2, HOD chấm Điểm toàn diện và Overall Potential, hai ô nhận xét tùy chọn. Grade 2 bắt buộc justification. */
  function missing(role, p, d) {
    var out = [];
    d = d || {};
    if (role === 'lm') {
      var goals = p.t.goals.filter(function (g) { return g.status === 'approved'; });
      var gs = d.goalScores || {}, hs = d.howScores || [];
      if (goals.some(function (g) { return gs[g.id] == null; })) out.push({ key: 'goals', label: 'Điểm từng mục tiêu công việc và phát triển' });
      if ([0, 1, 2, 3, 4].some(function (i) { return hs[i] == null; })) out.push({ key: 'how', label: 'Điểm từng giá trị cốt lõi' });
      var cm = d.comments || {};
      if (['what', 'dev', 'how'].some(function (k) { return !hasText(cm[k]); })) out.push({ key: 'comments', label: 'Nhận xét của từng nhóm mục tiêu' });
    }
    if (d.perf == null) out.push({ key: 'perf', label: 'Điểm toàn diện (Performance)' });
    // Nhận xét toàn diện bắt buộc với QLTT; QL2, HOD không bắt buộc (chị chốt 13/12/2026)
    if (role === 'lm' && !hasText(d.perfComment)) out.push({ key: 'perfComment', label: 'Nhận xét toàn diện (Performance)' });
    if (role === 'lm') {
      if (!d.la) out.push({ key: 'la', label: 'Đánh giá Learning Agility' });
      if (!hasText(d.laComment)) out.push({ key: 'laComment', label: 'Nhận xét Learning Agility' });
      if (!d.asp) out.push({ key: 'asp', label: 'Đánh giá Aspiration' });
      if (!hasText(d.aspComment)) out.push({ key: 'aspComment', label: 'Nhận xét Aspiration' });
    } else {
      if (!d.pot) out.push({ key: 'pot', label: 'Overall Potential' });
      // Nhận xét Overall Potential của QL2, HOD không bắt buộc (chị chốt 13/12/2026)
    }
    var r = resultOf(d);
    if (r && needsJustification(r.grad) && !hasText(d.justification)) out.push({ key: 'justification', label: 'Justification cho kết quả Graduate - Grade 2' });
    return out;
  }

  /* Dữ liệu cho tab Mục tiêu và tab Giữa kỳ (khuôn PMS_EMPLOYEES, PMS_MYR của M-05, M-06):
     chỉ gồm trainee của người đăng nhập, `lvl` là vai của người đó với từng trainee. */
  function asEmployees(personaId) {
    return D.trainees.map(function (t) {
      var lvl = relation(personaId, t);
      if (!lvl) return null;
      var lm = manager(t.lm) || {}, lm2 = manager(t.lm2) || {};
      return {
        id: t.id, name: t.name, login: t.login, ini: t.ini, div: t.div, dept: t.dept, pos: t.pos,
        lvl: lvl === 'lm' ? 'lm1' : lvl,
        mgr: { name: lm.name || lm.login, login: lm.login || '', ini: initials(t.lm) },
        mgr2: { name: lm2.name || lm2.login, login: lm2.login || '', ini: initials(t.lm2) },
        goals: t.goals
      };
    }).filter(Boolean);
  }

  root.PMSTalent = {
    data: D,
    LEVELS: LEVELS, LEVEL_LABEL: LEVEL_LABEL, POT_MATRIX: POT_MATRIX, CRITERIA: CRITERIA,
    PERF_BANDS: PERF_BANDS, GRAD: GRAD, ROLES: ROLES, ROLE_NAME: ROLE_NAME, ROLE_SHORT: ROLE_SHORT,
    potential: potential, perfBand: perfBand, graduation: graduation, needsJustification: needsJustification, resultOf: resultOf,
    step: step, stepState: stepState, stepDueText: stepDueText, phase: phase, published: published, fmt: fmt,
    trainee: trainee, manager: manager, personText: personText, initials: initials,
    session: session, setSession: setSession, acts: acts, saveEntry: saveEntry, saveDraft: saveDraft, draftOf: draftOf, resetTrainee: resetTrainee, resetAll: resetAll,
    profile: profile, relation: relation, rolesOf: rolesOf, roster: roster,
    status: status, nextStep: nextStep, statusTone: statusTone, rosterRank: rosterRank, canEdit: canEdit, lockReason: lockReason,
    missing: missing, asEmployees: asEmployees
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PMSTalent;
})(typeof window !== 'undefined' ? window : globalThis);
