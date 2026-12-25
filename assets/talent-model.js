/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - luật Final review của trainee (DS §20.1: luật viết một lần, màn chỉ render)
   Dùng ở TX-05 (danh sách) và TX-06 (chi tiết). Dữ liệu ở assets/talent-data.js.
   Spec: docs/modules/talent/TALENT-SPEC.md
   1. Overall Potential (Potential tổng) theo ma trận Learning Agility x Aspiration (TALENT-SPEC §4)
   2. Kết quả tốt nghiệp theo ma trận Performance x Potential (§5), quản lý chọn lại được, lý do lựa chọn (§6)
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

  /* Định nghĩa Potential: nguyên văn bản tiếng Việt của tài liệu `[Finalized] MMTL - Graduation Decision Matrix` (chị cập nhật 23/12/2026).
     `pot` là Overall Potential: QL2, HOD chọn thẳng mức tổng nên cần định nghĩa riêng. */
  var CRITERIA = {
    la: {
      name: 'Khả năng học hỏi và thích ứng', en: 'Learning Agility',
      measures: 'Khả năng tiếp thu nhanh, thích ứng với thay đổi và vận dụng những gì đã học vào các tình huống mới.',
      behaviours: ['Tiếp thu nhanh và áp dụng kiến thức, kinh nghiệm vào công việc mới hoặc có độ phức tạp cao hơn.',
        'Tiếp nhận và vận dụng phản hồi hiệu quả để cải thiện kết quả công việc.',
        'Thích ứng khi công việc có sự thay đổi hoặc khi thông tin, yêu cầu chưa rõ ràng.'],
      levels: {
        high: 'Nhanh chóng rút ra bài học từ những trải nghiệm mới và vận dụng hiệu quả vào công việc mới hoặc phức tạp hơn. Tiếp thu và áp dụng phản hồi hiệu quả để cải thiện kết quả công việc. Thích ứng tốt với những thay đổi và tình huống chưa rõ ràng.',
        mid: 'Rút ra được bài học từ những trải nghiệm mới và có thể áp dụng vào công việc tương tự hoặc công việc mới với một số hướng dẫn khi cần. Tiếp thu và điều chỉnh theo phản hồi, đôi khi cần thêm sự hỗ trợ từ quản lý. Có thể thích ứng với thay đổi sau một khoảng thời gian điều chỉnh.',
        low: 'Còn gặp khó khăn trong việc rút ra bài học hoặc vận dụng kinh nghiệm vào công việc mới, phức tạp hơn. Mức độ cải thiện sau khi nhận phản hồi còn hạn chế. Gặp khó khăn khi thích ứng với thay đổi hoặc tình huống chưa rõ ràng.'
      }
    },
    asp: {
      name: 'Khát vọng phát triển', en: 'Aspiration',
      measures: 'Động lực phát triển bản thân, đảm nhận trách nhiệm lớn hơn và tạo ra những đóng góp có phạm vi ảnh hưởng rộng hơn.',
      behaviours: ['Chủ động tìm kiếm phản hồi, cơ hội phát triển và những nhiệm vụ mang tính thử thách.',
        'Thể hiện tinh thần trách nhiệm ngoài phạm vi công việc được giao.',
        'Giữ vững tinh thần và duy trì nỗ lực tìm cách vượt qua khó khăn, thử thách.'],
      levels: {
        high: 'Thường xuyên chủ động tìm kiếm những nhiệm vụ mang tính thử thách. Sẵn sàng đảm nhận trách nhiệm ngoài phạm vi công việc được giao. Kiên trì, quyết tâm tìm cách vượt qua khó khăn và theo đuổi mục tiêu đến cùng.',
        mid: 'Sẵn sàng đảm nhận những nhiệm vụ mang tính thử thách khi được khuyến khích. Thể hiện tinh thần trách nhiệm đối với công việc được giao. Duy trì nỗ lực trước phần lớn khó khăn với sự hỗ trợ khi cần.',
        low: 'Ít chủ động tìm kiếm những nhiệm vụ mang tính thử thách. Chủ yếu tập trung vào phạm vi trách nhiệm được giao. Còn gặp khó khăn trong việc duy trì nỗ lực và sự kiên trì theo đuổi mục tiêu khi đối mặt với trở ngại.'
      }
    },
    pot: {
      name: 'Tiềm năng phát triển tổng thể', en: 'Overall Potential',
      levels: {
        high: 'Thể hiện rõ và nhất quán khả năng và mong muốn phát triển mạnh mẽ để đảm nhận những trách nhiệm rộng hơn hoặc phức tạp hơn. Học hỏi và thích ứng nhanh, chủ động tìm kiếm thử thách và kiên trì vượt qua khó khăn.',
        mid: 'Thể hiện tiềm năng tiếp tục phát triển, nhưng có thể cần được hướng dẫn khi tiếp cận những vấn đề chưa quen thuộc, cần được khuyến khích đảm nhận trách nhiệm lớn hơn, hoặc cần thêm thời gian để thích ứng với những thử thách mới.',
        low: 'Hiện chưa thể hiện rõ khả năng và/hoặc động lực để phát triển vượt ra ngoài phạm vi trách nhiệm hiện tại, dù đã có cơ hội, phản hồi và sự hỗ trợ phù hợp. Cần nhiều sự hướng dẫn để vận dụng những điều đã học, thích ứng với tình huống mới hoặc chủ động đảm nhận thử thách. Cần tiếp tục củng cố năng lực hoặc động lực phát triển trước khi mở rộng phạm vi trách nhiệm.'
      }
    }
  };
  function critName(key) { return CRITERIA[key].name + ' (' + CRITERIA[key].en + ')'; }

  /* ── 2. Kết quả tốt nghiệp ──────────────────────────────────────── */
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
  // Tên kết quả: Not pass, Pass - Grade 1, Pass - Grade 2 (chị đổi 17/12/2026, thay `Fail`, `Graduate - Grade …`)
  var GRAD = {
    fail: { key: 'fail', label: 'Not pass', short: 'Not pass' },
    g1: { key: 'g1', label: 'Pass - Grade 1', short: 'Grade 1' },
    g2: { key: 'g2', label: 'Pass - Grade 2', short: 'Grade 2' }
  };
  function graduation(perf, pot) {
    var band = perfBand(perf);
    if (!band || !pot) return null;
    if (band === 'low' || pot === 'low') return 'fail';
    if (band === 'high' && pot === 'high') return 'g2';
    return 'g1';
  }
  var GRAD_KEYS = ['fail', 'g1', 'g2'];
  /* Kết quả theo ma trận, quản lý tự chọn lại được (chị chốt 17/12/2026). Lý do lựa chọn kết quả chỉ hiện và bắt buộc khi kết quả chọn khác
     ma trận (chị chốt 18/12/2026, thay rule Grade 2 luôn bắt buộc lý do). Nhận kết quả của resultOf. */
  function needsReason(r) { return !!(r && r.manual); }

  /* Kết quả của một bài đánh giá cấp quản lý: Perf, hai tiêu chí, Overall Potential, kết quả tốt nghiệp */
  /* QLTT chấm hai tiêu chí, Overall Potential tự tính theo ma trận; QL2 và HOD chấm thẳng Overall Potential (chị chốt 13/12/2026) */
  function resultOf(entry) {
    if (!entry) return null;
    var pot = POT_MATRIX[entry.pot] ? entry.pot : potential(entry.la, entry.asp);
    var perf = entry.perf == null || entry.perf === '' ? null : Number(entry.perf);
    // auto: kết quả theo ma trận; gradPick: kết quả quản lý tự chọn, chỉ tính khi đã có kết quả ma trận và khác nó
    var auto = graduation(perf, pot);
    var manual = !!(auto && GRAD[entry.gradPick] && entry.gradPick !== auto);
    return { perf: perf, la: entry.la || null, asp: entry.asp || null, pot: pot, auto: auto, manual: manual, grad: manual ? entry.gradPick : auto };
  }
  /* Đổi một ô đầu vào (perf, la, asp, pot): kết quả ma trận đổi thì bỏ lựa chọn tay cũ để kết quả chạy lại theo ma trận; kết quả ma trận
     không đổi thì giữ lựa chọn tay. */
  function setInput(entry, key, value) {
    var before = resultOf(entry).auto;
    entry[key] = value;
    if (resultOf(entry).auto !== before) entry.gradPick = null;
    return entry;
  }

  /* ── 3. Lịch, vai, trạng thái ─────────────────────────── */
  var ROLES = ['lm', 'lm2', 'hod'];
  var ROLE_NAME = { lm: 'Quản lý trực tiếp', lm2: 'Quản lý cấp 2', hod: 'HOD' };
  var ROLE_SHORT = { lm: 'QLTT', lm2: 'QL2', hod: 'HOD' };
  // Tên vai trong câu chữ (chị góp ý 18/12/2026: không viết tắt QL2 trong câu); ROLE_SHORT chỉ dùng cho tên cột, nhãn ngắn, chip trạng thái
  var ROLE_SAY = { lm: 'QLTT', lm2: 'Quản lý cấp 2', hod: 'HOD' };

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
  /* Lịch sử chỉnh sửa (chị góp ý 18/12/2026, như M-06 YER): mỗi lần gửi lưu một bản; bài có sẵn của dữ liệu mẫu là lần gửi đầu */
  function snap(e) { return { at: e.at, time: e.time || null, perf: e.perf, la: e.la || null, asp: e.asp || null, pot: e.pot || null, gradPick: e.gradPick || null }; }
  function saveEntry(tid, role, entry) {
    var a = acts(tid), log = (a[role + 'Log'] || []).slice();
    var first = a[role] || (D.reviews[tid] || {})[role];
    if (!log.length && first) log.push(snap(first));
    log.push(snap(entry));
    writeAct(tid, role + 'Log', log);
    writeAct(tid, role, entry);
    writeAct(tid, role + 'Draft', null);
  }
  /* Mốc gửi có giờ như YER (PMSYer.atText): `lúc hh:mm ngày dd/mm/yyyy`, bài không có giờ thì `ngày dd/mm/yyyy` (chị góp ý 18/12/2026) */
  function atText(e) { return !e || !e.at ? '' : (e.time ? 'lúc ' + e.time + ' ' : '') + 'ngày ' + fmt(e.at); }
  // Giờ hiện tại hh:mm, ghi kèm mỗi lần gửi
  function clock() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function logOf(p, role) {
    var log = (acts(p.id)[role + 'Log'] || []).filter(function (x) { return x.at <= p.now; });
    return log.length ? log : p[role] && role !== 'hod' ? [snap(p[role])] : [];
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

  /* ── Mục tiêu tối thiểu (chị chốt 25/12/2026, §3): 1 Mục tiêu công việc và 1 Mục tiêu phát triển đã duyệt ──
     Mục tiêu đang chờ duyệt cũng tính là thiếu, cùng cách với YER. */
  var GOAL_NAME = { what: 'Mục tiêu công việc', dev: 'Mục tiêu phát triển' };
  function goalsOf(t, now) {
    var ok = acts(t.id).goalApproved || {};
    return t.goals.map(function (g) {
      return g.status === 'pending' && ok[g.id] && (!now || ok[g.id] <= now) ? Object.assign({}, g, { status: 'approved' }) : g;
    });
  }
  function approveGoal(tid, gid, now) {
    var ok = Object.assign({}, acts(tid).goalApproved);
    ok[gid] = now;
    writeAct(tid, 'goalApproved', ok);
  }
  function missingGoals(p) {
    return ['what', 'dev'].filter(function (type) {
      return !p.t.goals.some(function (g) { return g.type === type && g.status === 'approved'; });
    });
  }
  function missingGoalText(p) { return missingGoals(p).map(function (type) { return GOAL_NAME[type]; }).join(' và '); }
  // Trainee không Tự đánh giá và còn thiếu mục tiêu: QLTT duyệt đủ mục tiêu rồi mới đánh giá được
  function needGoals(p) { return p.noSelf && !p.lm && missingGoals(p).length > 0; }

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
    // Mục tiêu đã được QLTT duyệt trên demo (approveGoal) thì tính là đã duyệt từ ngày duyệt
    t = Object.assign({}, t, { goals: goalsOf(t, now) });
    var p = { id: tid, t: t, now: now, self: pick('self'), lm: pick('lm'), lm2: pick('lm2') };
    /* HOD đánh giá ngoài hệ thống (chị chốt 18/12/2026): kết quả của HOD là bản TR upload thay HOD, chỉ tính khi TR manager đã duyệt */
    var up = mine.hodUpload || (D.hodUploads || {})[tid] || null;
    p.hodUpload = up && up.at <= now ? up : null;
    p.hod = p.hodUpload && p.hodUpload.approvedAt && p.hodUpload.approvedAt <= now
      ? { at: up.approvedAt, perf: up.perf, pot: up.pot, gradPick: up.grad, hodComment: up.comment || '', source: 'tr' } : null;
    p.phase = phase(now);
    p.published = published(now);
    // Không có nộp trễ: hết bước Tự đánh giá mà chưa gửi thì là Không tự đánh giá, QLTT vẫn đánh giá (§3)
    p.noSelf = !p.self && stepState('self', now) === 'closed';
    /* Dừng quy trình (chị chốt 25/12/2026, §3): trainee không Tự đánh giá và QLTT cũng không đánh giá tới hết hạn chót.
       Trainee đã Tự đánh giá thì QLTT không đánh giá quy trình vẫn đi tiếp. */
    p.stopped = p.noSelf && !p.lm && stepState('lm', now) === 'closed';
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
    if (p.stopped) return out('stopped', 'Dừng quy trình');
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
    // Bước HOD diễn ra ngoài hệ thống; hết hạn thì chờ TR upload, chờ TR manager duyệt, rồi chờ công bố
    // Bước HOD: các bước TR upload, TR duyệt là việc vận hành, màn của Quản lý chỉ ghi chờ HOD đánh giá tới khi có kết quả (chị chốt 18/12/2026)
    if (ph === 'hod') {
      if (p.hod) return out('wait-publish', 'Chờ công bố kết quả');
      return out('wait-hod', 'Chờ HOD đánh giá');
    }
    return out('none', '');
  }

  /* Bước tiếp theo của hồ sơ, cho box trạng thái TX-06 (statusBox, cùng cách Y.nextStep của YER):
     cấp đầu tiên chưa gửi mà bước của cấp đó chưa kết thúc; hết các cấp thì chờ công bố. Câu chữ cùng nhãn cột Trạng thái. */
  function nextStep(p) {
    if (!p || p.published || p.stopped) return null;
    for (var i = 0; i < ROLES.length; i++) {
      var r = ROLES[i];
      if (!p[r] && stepState(r, p.now) !== 'closed') {
        var m = manager(p.t[r]) || {};
        return { key: r, label: 'Chờ ' + ROLE_SHORT[r] + ' đánh giá', login: m.login || null };
      }
    }
    return { key: 'publish', label: 'Chờ công bố kết quả', login: null };
  }

  /* ── Box trạng thái đầu tab TX-06 (chị chốt 17/12/2026: như box trạng thái của YER, YER-SPEC §42) ──
     Một box duy nhất, chỉ nói về bước đang diễn ra, theo vai đang xem:
     - vai đang tới lượt, chưa xong: việc cần làm và hạn chót (vàng, `guide` bật để màn dựng câu hướng dẫn đánh giá);
     - vai của bước đang mở đã gửi: `[Vai] đã hoàn thành đánh giá`, `Có thể chỉnh sửa tới …` (xanh, mọi người xem đều thấy);
     - còn lại: đang chờ ai, hạn chót; xanh nếu người xem đã xong việc của mình, chưa xong thì vàng.
     Không nhắc bước đã qua, không ghi ngày gửi. Trả chữ thô, màn tự escape.
     Trainee không Tự đánh giá, bước của QLTT (chị chốt 25/12/2026): còn thiếu mục tiêu thì `needGoals` bật, box chỉ ghi việc bổ sung và duyệt
     mục tiêu; đủ mục tiêu thì box có hướng dẫn đánh giá. Cả hai đều có dòng báo trước quy trình sẽ dừng (`warn`). */
  var STOP_WARN = 'Nếu QLTT không đánh giá trước hạn chót, quy trình Đánh giá cuối kỳ của nhân viên sẽ dừng trên hệ thống.';
  function due(key) { return '18:00 ngày ' + fmt(step(key).to); }
  function statusBox(viewer, p) {
    var out = { tone: p[viewer] ? 'done' : 'wait', title: '', sub: [], guide: false, scores: true, needGoals: false, warn: '' };
    if (p.stopped) {
      out.tone = 'wait';
      out.scores = false;
      out.title = 'Dừng quy trình Đánh giá cuối kỳ - không có kết quả trên hệ thống';
      out.sub.push('Lý do: Nhân viên không Tự đánh giá và QLTT không đánh giá trước hạn chót ' + due('lm') + '.');
      return out;
    }
    if (p.published) {
      out.tone = 'done';
      out.title = 'Đã công bố kết quả Đánh giá cuối kỳ ' + (D.program || '');
      out.sub.push('Ngày công bố: ' + fmt(step('publish').from));
      return out;
    }
    if (p.phase === 'not-open' || (p.phase === 'self' && !p.self)) {
      out.scores = false; // Chưa có điểm nào
      out.title = p.phase === 'not-open' ? 'Đánh giá cuối kỳ mở từ ngày ' + fmt(step('self').from)
        : p.noSelf ? 'Nhân viên không Tự đánh giá cuối kỳ' : 'Nhân viên chưa Tự đánh giá - hạn chót ' + due('self');
      return out;
    }
    // Vai của bước đang mở đã gửi: còn sửa được tới hết hạn, chưa báo chờ cấp kế tiếp
    var ph = p.phase;
    if (p[ph] && stepState(ph, p.now) === 'open') {
      out.tone = 'done';
      out.title = ph === 'self' ? 'Nhân viên đã hoàn thành Tự đánh giá' : ROLE_SAY[ph] + ' đã hoàn thành đánh giá';
      // Câu có chủ ngữ (chị góp ý 18/12/2026): ai có thể chỉnh sửa tới khi nào; nút Chỉnh sửa chỉ có ở chính vai đó
      out.sub.push((ph === 'self' ? 'Nhân viên' : ROLE_SAY[ph]) + ' có thể chỉnh sửa tới ' + due(ph));
      return out;
    }
    /* Bước HOD (chị chốt 18/12/2026): chỉ ghi chờ HOD đánh giá và hạn chót tới khi có kết quả; TR upload, TR duyệt là việc vận hành nên không
       hiện ở box. HOD đánh giá ngoài hệ thống nên không có hướng dẫn hay nút đánh giá. */
    if (ph === 'hod' && !p.hod) {
      var hm = manager(p.t.hod) || {};
      // HOD xem: vàng tới khi có kết quả (tiêu đề còn là chờ HOD đánh giá)
      out.tone = viewer === 'hod' ? (stepState('hod', p.now) === 'open' ? 'act' : 'wait') : out.tone;
      out.title = 'Đang chờ HOD' + (hm.login ? ' (' + hm.login + ')' : '') + ' đánh giá - hạn chót ' + due('hod');
      return out;
    }
    var nx = nextStep(p);
    if (nx.key === 'publish') {
      out.title = 'Đang chờ công bố kết quả - ngày ' + fmt(step('publish').from);
    } else if (stepState(nx.key, p.now) === 'future') {
      // Khoảng nghỉ giữa hai bước: chưa ai phải chờ ai, chỉ nói bước vừa xong và ngày mở bước kế
      var last = p.hod ? 'hod' : p.lm2 ? 'lm2' : p.lm ? 'lm' : 'self';
      out.title = last === 'self' ? (p.self ? 'Nhân viên đã hoàn thành Tự đánh giá' : 'Nhân viên không Tự đánh giá cuối kỳ')
        : ROLE_SAY[last] + ' đã hoàn thành đánh giá';
      out.sub.push(ROLE_SAY[nx.key] + ' đánh giá từ ngày ' + fmt(step(nx.key).from));
    } else if (nx.key === viewer) {
      out.tone = 'act';
      out.guide = !(viewer === 'lm' && needGoals(p));
      out.title = ROLE_SAY[viewer] + ' cần hoàn thành đánh giá - hạn chót ' + due(viewer);
      if (!out.guide) {
        out.needGoals = true;
        out.scores = false; // Chưa có điểm nào
        out.sub.push('Nhân viên không Tự đánh giá và đang thiếu ' + missingGoalText(p) + '.');
        out.warn = STOP_WARN;
      } else {
        out.sub.push('Sau khi gửi đánh giá, ' + ROLE_SAY[viewer] + ' có thể chỉnh sửa cho tới hạn chót.');
        // Chỉ bước QLTT: cấp sau thì QLTT đã đánh giá, hoặc quy trình đã dừng
        if (viewer === 'lm' && p.noSelf) out.warn = 'Nhân viên không Tự đánh giá trong thời hạn. ' + STOP_WARN;
      }
    } else {
      out.title = 'Đang chờ ' + ROLE_SAY[nx.key] + (nx.login ? ' (' + nx.login + ')' : '') + ' đánh giá - hạn chót ' + due(nx.key);
    }
    return out;
  }

  /* Quyền sửa: chỉ trong timeline của chính vai, sửa nhiều lần tới hết hạn (giữ rule timeline của YER).
     Cấp trước không đánh giá thì cấp sau vẫn đánh giá trong bước của mình (chị chốt 17/12/2026), trừ hồ sơ đã dừng quy trình.
     QLTT chưa đánh giá được khi trainee không Tự đánh giá và còn thiếu mục tiêu được duyệt (chị chốt 25/12/2026). */
  function canEdit(role, p) {
    // HOD đánh giá ngoài hệ thống: chức năng đánh giá của HOD luôn khóa (chị chốt 18/12/2026)
    return role !== 'hod' && stepState(role, p.now) === 'open' && !p.stopped && !(role === 'lm' && needGoals(p));
  }
  function lockReason(role, p) {
    var s = step(role);
    var st = stepState(role, p.now);
    if (p.stopped) return 'Quy trình Đánh giá cuối kỳ của nhân viên đã dừng trên hệ thống.';
    if (role === 'hod' && st !== 'future') {
      // Không nhắc các bước TR ở màn của Quản lý (chị chốt 18/12/2026)
      return p.hod ? 'Kết quả do TR upload thay HOD.' : p.published ? 'Không có kết quả của HOD.' : 'Chưa có kết quả của HOD.';
    }
    if (st === 'future') return 'Bước đánh giá của ' + ROLE_NAME[role] + ' mở từ ' + fmt(s.from) + '.';
    if (st === 'closed') return 'Bước đánh giá của ' + ROLE_NAME[role] + ' đã kết thúc lúc 18:00 ngày ' + fmt(s.to) + '.';
    if (role === 'lm' && needGoals(p)) return 'Nhân viên đang thiếu ' + missingGoalText(p) + ' được duyệt.';
    return '';
  }
  // Màu trạng thái: hồng khi đang chờ đúng vai đang xem và vai đó làm được ngay; xanh khi đã công bố; còn lại xám
  function statusTone(role, p) {
    var st = status(p).key;
    if (st === 'published') return 'completed';
    if (st === 'need-self') return 'incomplete';
    // Còn thiếu mục tiêu vẫn là việc của QLTT (nhắc, duyệt mục tiêu)
    if (st === 'wait-' + role && (canEdit(role, p) || (role === 'lm' && needGoals(p)))) return 'incomplete';
    return 'pending';
  }
  // Danh sách: việc của vai đang xem lên trước, rồi theo tên
  function rosterRank(role, p) {
    return statusTone(role, p) === 'incomplete' ? 0 : 1;
  }

  function hasText(v) { return String(v || '').replace(/<[^>]*>/g, '').trim().length > 0; }
  /* Các ô còn thiếu trước khi gửi. QLTT chấm từng mục tiêu và nhận xét từng nhóm như YER, chấm hai tiêu chí Potential
     kèm một nhận xét chung. QL2, HOD chấm Điểm toàn diện và Overall Potential, hai ô nhận xét tùy chọn. Lý do lựa chọn kết quả: needsReason. */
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
      if (!d.la) out.push({ key: 'la', label: 'Đánh giá ' + critName('la') });
      if (!d.asp) out.push({ key: 'asp', label: 'Đánh giá ' + critName('asp') });
      // Một nhận xét chung cho Potential, thay hai nhận xét riêng (chị chốt 17/12/2026)
      if (!hasText(d.potComment)) out.push({ key: 'potComment', label: 'Nhận xét chung về Potential' });
    } else {
      if (!d.pot) out.push({ key: 'pot', label: 'Overall Potential' });
      // Nhận xét Overall Potential của QL2, HOD không bắt buộc (chị chốt 13/12/2026)
    }
    var r = resultOf(d);
    if (needsReason(r) && !hasText(d.justification)) out.push({ key: 'justification', label: 'Lý do lựa chọn kết quả ' + GRAD[r.grad].label });
    return out;
  }

  /* ── TR upload kết quả của HOD (màn TX-08, chị chốt 18/12/2026) ──
     TR member tải file lên sau hạn chót bước HOD, kết quả ở trạng thái chờ duyệt; TR manager chỉ có thao tác Duyệt, duyệt xong mới hiện ở
     cột kết quả của HOD. Tải lên lại thì ghi đè bản chưa duyệt, bản đã duyệt giữ nguyên. Mỗi dòng: perf, pot, grad, comment (không bắt buộc). */
  function canUpload(now) { return now > step('hod').to && now < step('publish').from; }
  function trState(p) { return p.hod ? 'approved' : p.hodUpload ? 'pending' : 'none'; }
  function trUpload(rows, now, by) {
    var done = [];
    rows.forEach(function (r) {
      var p = profile(r.tid, now);
      if (!p || p.hod) return;
      writeAct(r.tid, 'hodUpload', { perf: r.perf, pot: r.pot, grad: r.grad, comment: r.comment || '', at: now, by: by });
      done.push(r.tid);
    });
    return done;
  }
  function trApprove(tids, now, by) {
    return tids.filter(function (tid) {
      var p = profile(tid, now);
      if (!p || trState(p) !== 'pending') return false;
      writeAct(tid, 'hodUpload', Object.assign({}, p.hodUpload, { approvedAt: now, approvedBy: by }));
      return true;
    });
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
        goals: goalsOf(t)
      };
    }).filter(Boolean);
  }

  root.PMSTalent = {
    data: D,
    LEVELS: LEVELS, LEVEL_LABEL: LEVEL_LABEL, POT_MATRIX: POT_MATRIX, CRITERIA: CRITERIA,
    PERF_BANDS: PERF_BANDS, GRAD: GRAD, ROLES: ROLES, ROLE_NAME: ROLE_NAME, ROLE_SHORT: ROLE_SHORT, ROLE_SAY: ROLE_SAY,
    potential: potential, perfBand: perfBand, graduation: graduation, GRAD_KEYS: GRAD_KEYS, needsReason: needsReason, resultOf: resultOf, setInput: setInput, critName: critName,
    step: step, stepState: stepState, stepDueText: stepDueText, phase: phase, published: published, fmt: fmt,
    trainee: trainee, manager: manager, personText: personText, initials: initials,
    session: session, setSession: setSession, acts: acts, saveEntry: saveEntry, logOf: logOf, atText: atText, clock: clock, saveDraft: saveDraft, draftOf: draftOf, resetTrainee: resetTrainee, resetAll: resetAll,
    profile: profile, missingGoals: missingGoals, missingGoalText: missingGoalText, needGoals: needGoals, approveGoal: approveGoal, relation: relation, rolesOf: rolesOf, roster: roster,
    status: status, nextStep: nextStep, statusBox: statusBox, statusTone: statusTone, rosterRank: rosterRank, canEdit: canEdit, lockReason: lockReason,
    missing: missing, asEmployees: asEmployees, canUpload: canUpload, trState: trState, trUpload: trUpload, trApprove: trApprove
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PMSTalent;
})(typeof window !== 'undefined' ? window : globalThis);
