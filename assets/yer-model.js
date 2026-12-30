/* ═══════════════════════════════════════════════════════════
   YER Model — suy ra trạng thái hồ sơ theo "ngày hệ thống"
   Nguồn: PMS_EMPLOYEES + PMS_YER (seed) + PMSStore (thao tác người dùng)
   Mọi rule trong YER-SPEC.md được tính ở đây, màn hình chỉ render.
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var TL = window.PMS_YER_TIMELINE;
  var DEFAULT_DATE = '2027-01-12';

  /* ── Ngày tháng ─────────────────────────────────────────── */
  function d(v) { return v ? new Date(v + 'T00:00:00') : null; }
  function today() {
    var s = window.PMSStore && window.PMSStore.session();
    return (s && s.date) || DEFAULT_DATE;
  }
  function cmp(a, b) { return d(a) - d(b); }
  function fmt(v, lang) {
    if (!v) return '';
    var p = String(v).slice(0, 10).split('-');
    return lang === 'en' ? p[2] + '/' + p[1] + '/' + p[0] : p[2] + '/' + p[1] + '/' + p[0];
  }
  /* Mốc một lần gửi / lưu luôn kèm giờ (chị góp ý 16/12/2026): `lúc hh:mm ngày dd/mm/yyyy`; dữ liệu không có giờ thì chỉ ngày.
     Hạn chót luôn là `18:00 ngày dd/mm/yyyy` (dueText). */
  function atText(ev, lang) {
    if (!ev || !ev.at) return '';
    var dd = fmt(ev.at, lang);
    if (ev.time) return lang === 'en' ? 'at ' + ev.time + ' on ' + dd : 'lúc ' + ev.time + ' ngày ' + dd;
    return lang === 'en' ? 'on ' + dd : 'ngày ' + dd;
  }
  /* Mốc của bản Tự đánh giá đang được ghi nhận: lần gửi gần nhất trong lịch sử, không có lịch sử thì lấy p.self.
     E-05 và M-06 cùng đọc, để một lần gửi không hiện hai giờ khác nhau (16/12/2026). */
  function selfSentText(p, lang) {
    if (!p || !p.self) return '';
    var last = null;
    (p.selfLog || []).forEach(function (it) { if (it.type === 'submit' || it.type === 'resubmit') last = it; });
    return atText(last && last.at ? last : p.self, lang);
  }
  function dueText(v, lang) {
    if (!v) return '';
    return lang === 'en' ? '18:00 on ' + fmt(v, lang) : '18:00 ngày ' + fmt(v, lang);
  }
  function addDays(v, n) {
    var t = d(v); t.setDate(t.getDate() + n);
    function pad(value) { return String(value).padStart(2, '0'); }
    return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
  }

  function step(key) {
    return TL.steps.filter(function (s) { return s.key === key; })[0];
  }
  function stepState(key, now) {
    var s = step(key); now = now || today();
    if (cmp(now, s.from) < 0) return 'future';
    if (cmp(now, s.to) > 0) return 'closed';
    return 'open';
  }
  /* Hạn chót của từng bước trong nút Tiến trình đánh giá (chị chốt 08/10/2026): bước của một vai, từ Nhân viên tới HOD,
     đóng lúc 18:00 nên ghi `Hạn chót 18:00, dd/mm/yyyy`; bước Công bố kết quả không thuộc vai nào, chỉ ghi ngày. */
  var STEP_DUE_18 = ['self', 'lm', 'lm2', 'hod'];
  function stepDueText(key, lang) {
    var s = step(key), en = lang === 'en';
    if (STEP_DUE_18.indexOf(key) < 0) return fmt(s.to, lang);
    // Mọi hạn ghi `18:00 ngày dd/mm/yyyy` (chị chốt 15/12/2026, góp ý UT C3; thay dấu phẩy của 08/10/2026)
    return (en ? 'Due 18:00 on ' : 'Hạn chót 18:00 ngày ') + fmt(s.to, lang);
  }
  /* ── Ngày làm việc (§27.3): thứ 2 đến thứ 6, trừ ngày lễ ── */
  function isWorkingDay(v) {
    var wd = d(v).getDay();
    return wd !== 0 && wd !== 6 && (window.PMS_YER_HOLIDAYS || []).indexOf(v) < 0;
  }
  function addWorkingDays(v, n) {
    var cur = v;
    while (n > 0) { cur = addDays(cur, 1); if (isWorkingDay(cur)) n--; }
    return cur;
  }
  // Số ngày làm việc sau `from`, tính tới hết ngày `to`
  function workingDaysBetween(from, to) {
    var n = 0, cur = from;
    while (cmp(cur, to) < 0) { cur = addDays(cur, 1); if (isWorkingDay(cur)) n++; }
    return n;
  }

  /* ── Nộp bổ sung sau hạn tự đánh giá: bốn lần nhắc (§27.3) ──
     Lần 1 nhắc ngay ngày làm việc đầu tiên sau hạn chót. Các lần sau cách nhau 3 ngày làm việc.
     Mỗi lần là một cơ hội nộp bổ sung, hạn là 18:00 ngày làm việc thứ ba của lần đó.
     consequence: hình thức xử lý áp cho hồ sơ nộp trong lần đó.
     next: điều xảy ra nếu hết lần đó mà vẫn chưa nộp.
     Chốt 28/09/2026: lần 4 chỉ còn cắt giảm thưởng và tạm hoãn, không cộng thêm giới hạn điểm 3. */
  var LATE_ROUND_RULE = [
    { consequence: [],         next: 'remind' },
    { consequence: [],         next: 'cap3' },
    { consequence: ['cap3'],   next: 'bonus' },
    { consequence: ['bonus'],  next: 'discipline' }
  ];
  /* Câu chữ của các hình thức xử lý: dùng chung cho màn Nhân viên và màn Quản lý (DS §20.1) */
  var LATE_TEXT = {
    /* cap3, bonus, discipline: câu chuẩn của file noti Nộp trễ Tự đánh giá (YER), chị chốt 15/12/2026. Sửa thì sửa cả file noti. */
    cap3:   { vi: 'Giới hạn điểm đánh giá toàn diện tối đa là 3.',
              en: 'Maximum overall performance rating is 3.' },
    bonus:  { vi: 'Có thể áp dụng hình thức cắt giảm một phần tiền thưởng và tạm hoãn thăng chức, tăng lương trong 6 tháng tiếp theo, tính từ thời điểm nhắc nhở thứ tư. Việc áp dụng cụ thể do HOD phối hợp với Head of HR đề xuất, CEO hoặc người được ủy quyền phê duyệt.',
              en: 'Partial reduction of bonus and deferment of promotion and salary increase for the next 6 months. The deferment period is calculated from the fourth reminder. The specific application is proposed by the HOD in coordination with the Head of HR and must be approved by the CEO or authorized person.' },
    discipline: { vi: 'Công ty có thể đánh giá và áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động.',
                  en: 'The Company may evaluate and apply appropriate disciplinary measures according to the labor regulations.' }
  };
  function lateRounds() {
    var out = [], r = addWorkingDays(step('self').to, 1);
    for (var k = 0; k < LATE_ROUND_RULE.length; k++) {
      out.push({ round: k + 1, remindAt: r, deadline: addWorkingDays(r, 2),
        consequence: LATE_ROUND_RULE[k].consequence, next: LATE_ROUND_RULE[k].next });
      r = addWorkingDays(r, 3);
    }
    return out;
  }
  // Lần nhắc đang áp cho một ngày sau hạn tự đánh giá; null nếu chưa quá hạn hoặc đã hết cả bốn lần
  function lateRound(v) {
    if (!v || cmp(v, step('self').to) <= 0) return null;
    return lateRounds().filter(function (r) { return cmp(v, r.deadline) <= 0; })[0] || null;
  }
  function lateText(key, lang) {
    var t = LATE_TEXT[key];
    return t ? (lang === 'en' ? t.en : t.vi) : '';
  }
  /* Từ khóa của hình thức xử lý được in đậm ở mọi màn (E-05, M-05, M-06), chuyển từ E-05 vào model ngày 04/10/2026
     để mọi nơi in đậm giống nhau. */
  var LATE_KEYWORDS = {
    vi: ['tối đa là 3', 'cắt giảm một phần tiền thưởng',
         'tạm hoãn thăng chức, tăng lương trong 6 tháng tiếp theo'],
    en: ['rating is 3', 'Partial reduction of bonus', 'partial reduction of bonus',
         'deferment of promotion and salary increase for the next 6 months']
  };
  function escHtml(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function emphasizeLate(text, lang) {
    var out = escHtml(text);
    (LATE_KEYWORDS[lang === 'en' ? 'en' : 'vi'] || []).forEach(function (k) {
      out = out.split(escHtml(k)).join('<strong>' + escHtml(k) + '</strong>');
    });
    return out;
  }
  function lateTextHtml(key, lang) { return emphasizeLate(lateText(key, lang), lang); }
  /* Câu chữ của luồng nộp trễ, dùng chung E-05 và M-06 (C6, chị chốt 16/12/2026). Nguyên tắc: hình thức xử lý ghi đủ nguyên văn; lần nhắc
     chưa áp dụng hình thức nào thì không có dòng; không ghi ngày giờ của lần nhắc sau. */
  // Nhãn đỏ: `NV trễ hạn n ngày làm việc - lần nhắc thứ k`; luôn nói rõ ai trễ (chị chốt 16/12/2026), viewer 'nv' thì là `Bạn trễ hạn …`
  function lateChip(days, round, lang, viewer) {
    return lang === 'en' ? (viewer === 'nv' ? 'You are late by ' : 'Employee late by ') + days + ' working day' + (days === 1 ? '' : 's') + (round ? ' - reminder ' + round : '')
      : (viewer === 'nv' ? 'Bạn' : 'NV') + ' trễ hạn ' + days + ' ngày làm việc' + (round ? ' - lần nhắc thứ ' + round : '');
  }
  // Ngày QLTT đánh giá được hồ sơ không nộp bổ sung: ngày ngay sau hạn lần nhắc thứ tư (chị chốt ghi rõ từ ngày nào, 16/12/2026)
  function lateReviewFrom() {
    var d = new Date(lateSubmissionDeadline() + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }
  // `Nếu nộp ở lần nhắc này: …` (lần 3, 4), HTML đã escape
  function lateIfNowHtml(r, lang) {
    if (!r || !r.consequence.length) return '';
    return '<strong>' + (lang === 'en' ? 'If submitted at this reminder:' : 'Nếu nộp ở lần nhắc này:') + '</strong> ' +
      r.consequence.map(function (k) { return lateTextHtml(k, lang); }).join(' ');
  }
  // `Nếu không nộp, chuyển sang lần nhắc thứ k+1: …` (từ lần 2); lần 4: không nhận bản nộp và hình thức kỷ luật
  function lateIfNotHtml(r, lang) {
    if (!r || r.next === 'remind') return '';
    var en = lang === 'en';
    if (r.next === 'discipline') {
      return '<strong>' + (en ? 'If not submitted:' : 'Nếu không nộp:') + '</strong> ' +
        (en ? 'Late submissions will no longer be accepted and the Company may evaluate and apply appropriate disciplinary measures according to the labor regulations.'
            : 'Hệ thống sẽ không nhận bản nộp bổ sung và Công ty có thể đánh giá, áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động.');
    }
    return '<strong>' + (en ? 'If not submitted, reminder ' + (r.round + 1) + ' applies:' : 'Nếu không nộp, chuyển sang lần nhắc thứ ' + (r.round + 1) + ':') + '</strong> ' +
      lateTextHtml(r.next, lang);
  }
  function lateSubmissionDeadline() {
    var all = lateRounds();
    return all[all.length - 1].deadline;
  }
  // Số ngày trễ tính theo ngày làm việc, không tính thứ 7, chủ nhật và ngày lễ
  function lateDays(submittedAt) {
    if (!submittedAt) return 0;
    return workingDaysBetween(step('self').to, submittedAt);
  }
  /* Hạn chấm của QLTT (§27.3, chốt lại 02/10/2026): mọi hồ sơ, kể cả hồ sơ nộp bổ sung, dùng chung hạn của bước QLTT.
     Bỏ hạn chấm riêng 3 ngày làm việc của 28/09/2026: cửa sổ nộp bổ sung phải nằm trọn trong timeline QLTT (ENH-E02
     "Thời gian submit cho NV trễ là trong timeline của LM"), nên hạn lần nhắc cuối không bao giờ muộn hơn hạn QLTT.
     Kiểm tra lịch ở lateWindowFitsLm(). Giữ tham số để chỗ gọi cũ không phải đổi. */
  function lmDeadline() {
    return step('lm').to;
  }
  // Lịch hợp lệ khi hạn của lần nhắc cuối không muộn hơn hạn QLTT (test chặn lịch sai)
  function lateWindowFitsLm() {
    return cmp(lateSubmissionDeadline(), step('lm').to) <= 0;
  }
  function lateWindowOpen(now) {
    now = now || today();
    return cmp(now, step('self').to) > 0 && cmp(now, lateSubmissionDeadline()) <= 0;
  }
  function currentStep(now) {
    now = now || today();
    for (var i = 0; i < TL.steps.length; i++) {
      if (cmp(now, TL.steps[i].to) <= 0) return TL.steps[i].key;
    }
    return 'done';
  }

  /* ── Gộp seed + thao tác người dùng ─────────────────────── */
  function merge(seedBlock, actBlock) {
    if (!seedBlock && !actBlock) return null;
    return Object.assign({}, seedBlock || {}, actBlock || {});
  }

  function findEmp(id) {
    return (window.PMS_EMPLOYEES || []).filter(function (e) { return e.id === id; })[0] || null;
  }

  /* ── Điều kiện tham gia kỳ ──────────────────────────────── */
  /* lmGoals: mục tiêu QLTT thêm cho nhân viên thai sản (§33), tự `Đã duyệt` nên tính như mục tiêu đã duyệt.
     goals: danh sách mục tiêu tại thời điểm xem (goalsAt), đã tính mục tiêu gửi duyệt trong kỳ (§27.1). */
  function eligibility(emp, hr, seed, acts, lmGoals, goalsNow) {
    if (!emp) return { eligible: false, reason: 'not-found' };
    var hired = hr && hr.hired;
    if (hired && cmp(hired, TL.onboardCutoff) >= 0) {
      return { eligible: false, reason: 'late-onboard', hidden: true };
    }
    var goals = (goalsNow || emp.goals || []).filter(function (g) { return g.status === 'approved'; }).concat(lmGoals || []);
    // Dữ liệu cũ dùng boolean cho luồng thai sản (§33)
    var importCoversAll = ((acts && acts.importedGoals) || (seed && seed.importedGoals)) === true;
    var hasWhat = goals.some(function (g) { return g.type === 'what'; }) || importCoversAll;
    var hasDev = goals.some(function (g) { return g.type === 'dev'; }) || importCoversAll;
    if (!hasWhat || !hasDev) {
      return { eligible: false, reason: 'missing-goal', missingWhat: !hasWhat, missingDev: !hasDev };
    }
    return { eligible: true };
  }

  /* ── Mục tiêu gửi duyệt trong kỳ cuối năm (§27.1, chốt 07/10/2026) ──
     Seed `goalEvents` của từng hồ sơ: { id, type, title, result, prio, s, e, sentAt, approvedAt, updateAt }.
       sentAt     ngày nhân viên gửi Quản lý trực tiếp duyệt (tạo mới, hoặc sửa xong và gửi lại)
       approvedAt ngày Quản lý trực tiếp duyệt (trong timeline QLTT); chưa tới ngày này thì `pending`
       updateAt   ngày Quản lý trực tiếp bấm `Yêu cầu cập nhật` một mục tiêu đã duyệt; từ ngày đó tới sentAt là `update`
       recallAt   ngày nhân viên thu hồi một mục tiêu đã duyệt (§8.4, 30/12/2026); trạng thái như updateAt
     Cùng id với mục tiêu sẵn có thì thay mục tiêu đó (sửa sau khi QLTT yêu cầu cập nhật), khác id là mục tiêu mới.
     Mọi lần gửi duyệt sau hạn Tự đánh giá là **Mục tiêu nộp trễ** (`late`), kể cả mục tiêu cũ sửa và gửi lại.
     acts.goalEvents.items: thao tác thật trên prototype, xếp theo thứ tự bấm:
       { id, op: 'draft' | 'send' | 'recall' | 'approve' | 'update' | 'reject', at, time, seq, goal: { type, title, result, prio, s, e }, wasApproved } */
  function goalsAt(emp, seed, now, acts) {
    var deadline = step('self').to;
    var list = (emp.goals || []).map(function (g) { return Object.assign({}, g); });
    (seed.goalEvents || []).forEach(function (ev) {
      var pulled = ev.recallAt || ev.updateAt;
      var started = (pulled && cmp(now, pulled) >= 0) || (ev.sentAt && cmp(now, ev.sentAt) >= 0);
      if (!started) return;
      var status = ev.sentAt && cmp(now, ev.sentAt) >= 0
        ? (ev.approvedAt && cmp(now, ev.approvedAt) >= 0 ? 'approved' : 'pending')
        : 'update';
      var sent = status !== 'update';
      var goal = Object.assign({}, ev, {
        status: status,
        late: sent && cmp(ev.sentAt, deadline) > 0,
        sentAt: sent ? ev.sentAt : null,
        approvedAt: status === 'approved' ? ev.approvedAt : null
      });
      delete goal.updateAt; delete goal.recallAt;
      var at = -1;
      list.forEach(function (g, i) { if (g.id === ev.id) at = i; });
      if (at >= 0) list[at] = Object.assign({}, list[at], goal); else list.push(goal);
    });
    goalOps(acts, now).forEach(function (op) {
      var g = list.filter(function (x) { return x.id === op.id; })[0];
      if (!g) {
        if (op.op !== 'draft' && op.op !== 'send') return;
        g = { id: op.id, comments: [] };
        list.push(g);
      }
      if (op.goal) Object.assign(g, op.goal);
      if (op.op === 'send') { g.status = 'pending'; g.sentAt = op.at; g.approvedAt = null; g.late = cmp(op.at, deadline) > 0; return; }
      if (op.op === 'approve') { g.status = 'approved'; g.approvedAt = op.at; return; }
      // Thu hồi mục tiêu chờ duyệt thì về Nháp, mục tiêu đã duyệt thì về Cần cập nhật (GOAL-SPEC GS-26)
      g.status = op.op === 'recall' ? (op.wasApproved ? 'update' : 'draft') : op.op === 'update' ? 'update' : op.op === 'reject' ? 'rejected' : 'draft';
      g.sentAt = null; g.approvedAt = null; g.late = false;
    });
    return list;
  }
  function goalOps(acts, now) {
    return ((acts && acts.goalEvents && acts.goalEvents.items) || []).filter(function (o) { return o && o.at && cmp(now, o.at) >= 0; });
  }

  /* ── Bản Tự đánh giá đã gửi hết hiệu lực vì mục tiêu thay đổi (§8.4, chị chốt 30/12/2026) ──
     Trong hạn Tự đánh giá, sau lần gửi: một mục tiêu đã duyệt bị thu hồi (hoặc QLTT yêu cầu cập nhật), hay một mục tiêu mới được
     QLTT duyệt, thì bản đã gửi không còn được ghi nhận; hồ sơ về `Chưa tự đánh giá` cho tới khi nhân viên gửi lại. Mục tiêu mới chỉ mới
     gửi duyệt thì chưa đổi gì. Thay đổi sau hạn không làm mất hiệu lực (khi đó mục tiêu đã khóa, §27.1).
     Thứ tự trong cùng một ngày: seq (thao tác trên prototype) rồi tới giờ (dữ liệu mẫu). */
  function isAfter(a, b) {
    var c = cmp(a.at, b.at);
    if (c) return c > 0;
    if ((a.seq || 0) !== (b.seq || 0)) return (a.seq || 0) > (b.seq || 0);
    return String(a.time || '') >= String(b.time || '');
  }
  function goalChanges(emp, seed, acts, now) {
    var out = [], deadline = step('self').to;
    function add(kind, ev, at, time, seq) {
      if (at && cmp(now, at) >= 0 && cmp(at, deadline) <= 0) out.push({ kind: kind, id: ev.id, at: at, time: time || null, seq: seq || 0 });
    }
    (seed.goalEvents || []).forEach(function (ev) {
      add('recall', ev, ev.recallAt, ev.recallTime);
      add('update', ev, ev.updateAt, ev.updateTime);
      add('approve', ev, ev.approvedAt, ev.approvedTime);
    });
    goalOps(acts, now).forEach(function (o) {
      if (o.op === 'approve') add('approve', o, o.at, o.time, o.seq);
      else if ((o.op === 'recall' || o.op === 'update') && o.wasApproved) add(o.op, o, o.at, o.time, o.seq);
    });
    return out.sort(function (a, b) { return isAfter(a, b) ? 1 : -1; });
  }
  // sub: { at, time, seq } của một lần gửi. Trả các thay đổi làm bản đó hết hiệu lực, không có thì null
  function voidOf(sub, changes) {
    if (!sub || !sub.at || cmp(sub.at, step('self').to) > 0) return null;
    var list = changes.filter(function (c) { return isAfter(c, sub); });
    return list.length ? list : null;
  }

  /* ── Hồ sơ đầy đủ tại một thời điểm ─────────────────────── */
  function profile(empId, now) {
    now = now || today();
    var emp = findEmp(empId);
    if (!emp) return null;

    var hr = (window.PMS_YER_HR || {})[empId] || {};
    var seed = (window.PMS_YER || {})[empId] || {};
    var acts = (window.PMSStore && window.PMSStore.acts(empId)) || {};

    /* Hồ sơ gửi nhiều lần mà bản trước đã hết hiệu lực (§8.4): seed.selfVersions là các bản theo thứ tự gửi, lấy bản gần nhất tính tới ngày xem */
    var seedSelf = (seed.selfVersions || []).filter(function (v) { return cmp(now, v.at) >= 0; }).pop() || seed.self;
    var self = merge(seedSelf, acts.self);
    var lm = merge(seed.lm, acts.lm);
    var lm2 = merge(seed.lm2, acts.lm2);
    var hod = merge(seed.hod, acts.hod);
    var hrbpUpload = merge(seed.hrbpUpload, acts.hrbpUpload);
    var final = merge(seed.final, acts.final);

    // Sự kiện chỉ được coi là đã xảy ra nếu ngày hệ thống đã qua thời điểm đó
    function happened(block) { return block && block.at && cmp(now, block.at) >= 0; }

    // Mục tiêu QLTT thêm cho nhân viên thai sản (§33): { id, type, title, result, prio, s, e, at, time, via, by }
    var lmGoals = ((acts.lmGoals || {}).items || []).filter(function (g) { return g && g.at && cmp(now, g.at) >= 0; });
    var goals = goalsAt(emp, seed, now, acts);
    var elig = eligibility(emp, hr, seed, acts, lmGoals, goals);
    var cycleOpen = step('self').from;
    var maternity = !!(hr.maternityFrom && cmp(cycleOpen, hr.maternityFrom) >= 0 &&
      (!hr.maternityTo || cmp(cycleOpen, hr.maternityTo) < 0)) || !!emp.maternity;

    var resignFrom = hr.resignFrom || emp.resignFrom || null;
    var resigned = !!(emp.resigned || (resignFrom && cmp(now, resignFrom) >= 0));

    // Bản đã gửi hết hiệu lực vì mục tiêu đổi trong hạn (§8.4): từ đây hồ sơ tính như chưa gửi, bản cũ chỉ còn ở voidedSelf và Lịch sử chỉnh sửa
    var changes = goalChanges(emp, seed, acts, now);
    var selfSent = happened(self);
    var selfTime = self && self.time;
    if (selfSent && !selfTime) ((acts.selfLog && acts.selfLog.items) || []).concat(seed.selfLog || []).forEach(function (it) {
      if ((it.type === 'submit' || it.type === 'resubmit') && it.at === self.at && !selfTime) selfTime = it.time;
    });
    var voidList = selfSent ? voidOf({ at: self.at, time: selfTime, seq: self.seq }, changes) : null;
    var selfDone = selfSent && !voidList;
    var voided = voidList ? { at: self.at, time: selfTime || null, content: self, changes: voidList,
      recalled: voidList.filter(function (c) { return c.kind === 'recall'; }).length > 0,
      updated: voidList.filter(function (c) { return c.kind === 'update'; }).length > 0,
      // Mục tiêu đang được duyệt mà bản cũ chưa có điểm, hoặc đã thu hồi rồi được duyệt lại (kể cả duyệt trong lúc nộp trễ): cần đánh giá
      added: goals.filter(function (g) {
        return g.status === 'approved' && ((self.goalScores || {})[g.id] == null || voidList.some(function (c) { return c.id === g.id; }));
      }) } : null;
    var lmDone = happened(lm);
    var lm2Done = happened(lm2);
    var hodDone = happened(hod);

    // Hạn QLTT chung cho mọi hồ sơ (§27.3, chốt lại 02/10/2026)
    var lmDue = lmDeadline();
    var lmClosed = cmp(now, lmDue) > 0;

    /* Không tự đồng bộ điểm khi quá hạn (§6, chị chốt 15/12/2026): cấp nào không đánh giá thì cột của cấp đó để trống.
       Ngoại lệ duy nhất: QLTT và QL cấp 2 là một người (sameLm2). Khi bắt đầu timeline QL cấp 2, điểm toàn diện QLTT đã gửi
       được điền sẵn vào cột QL cấp 2 (không kèm nhận xét, không có nhãn), người đó sửa được ở vai QL cấp 2 trong timeline đó. QL cấp 2 trùng HOD
       thì không chép. */
    var lmView = lmDone ? Object.assign({}, lm, { source: lm.source || 'manual' }) : null;
    var lm2View = lm2Done ? Object.assign({}, lm2, { source: lm2.source || 'manual' }) : null;
    var sameLm2 = sameLmLm2(emp);
    if (!lm2View && sameLm2 && cmp(now, step('lm2').from) >= 0 && lmView && lmView.overall && lmView.overall.score != null) {
      lm2View = { score: lmView.overall.score, comment: '', source: 'copy', at: step('lm2').from, copied: true };
    }
    var hodView = hodDone ? Object.assign({}, hod, { source: hod.source || 'manual' }) : null;

    /* Lịch sử chấm điểm và nhận xét của QLTT, LM2, HOD (chốt 30/09/2026, thêm QLTT 04/10/2026): mỗi lần lưu là một dòng
       { at, time, score, comment, source }. Dữ liệu mẫu chưa có lịch sử thì suy ra một dòng từ bản đang có;
       điểm tự chép từ QLTT sang QL cấp 2 (cùng một người) không phải lần chấm của vai nên không vào lịch sử. */
    function managerLog(key, view) {
      var items = ((acts[key + 'Log'] || {}).items || []).filter(function (it) { return it && it.at && cmp(now, it.at) >= 0; });
      if (!items.length && view && !view.copied && view.at) {
        // QLTT lưu điểm toàn diện trong view.overall; LM2, HOD lưu thẳng view.score
        var ov = view.overall || {};
        items = [{ at: view.at, time: view.time || null, score: view.score != null ? view.score : ov.score,
                   comment: (view.overall ? ov.comment : view.comment) || '', source: view.source || 'manual', by: view.by || null }];
      }
      return items;
    }

    /* Nộp trễ (§27.1, chốt 07/10/2026): bản Tự đánh giá gửi sau hạn là bản nộp bổ sung. Nhân viên làm ngay trên màn,
       không còn file; hồ sơ nộp bổ sung suy từ ngày gửi, không lưu riêng. */
    // Thai sản không áp dụng rule nộp trễ (chị nhắc lại 16/12/2026): không lần nhắc, không nhãn trễ, không hình thức xử lý; hết hạn Tự đánh giá là QLTT đánh giá luôn
    var lateView = !maternity && selfDone && cmp(self.at, step('self').to) > 0 ? { at: self.at, time: self.time || null } : null;
    var lateOpen = !maternity && lateWindowOpen(now);
    /* Dừng quy trình (theo noti Nộp trễ, chị chốt 16/12/2026): chỉ khi hết hạn QLTT mà cả nhân viên và QLTT đều không có đánh giá. Hết bốn lần nhắc mà còn thiếu mục
       tiêu thì CHƯA dừng: nhân viên vẫn bổ sung mục tiêu, QLTT duyệt rồi đánh giá tới hết hạn QLTT (needGoalsForLm). Đủ mục tiêu thì QLTT đánh giá như thường (§6). */
    var noScoreAtAll = !selfDone && !lmView;
    var stopped = lmClosed && noScoreAtAll;

    var finalView = happened({ at: final && final.uploadedAt }) ? final : null;
    var published = !!(final && final.publishedAt && cmp(now, final.publishedAt) >= 0);

    /* Chỉnh sửa sau khi gửi (§8). Chỉ còn hiệu lực trong hạn tự đánh giá; hết hạn thì
       bản đã gửi gần nhất là bản chính thức, bản đang sửa dở bị bỏ. */
    var editAct = happened(acts.selfEditing) ? acts.selfEditing : null;
    var selfOpenNow = stepState('self', now) === 'open';
    var selfEditing = (selfDone && editAct && selfOpenNow) ? editAct : null;
    var log = (seed.selfLog || []).concat((acts.selfLog && acts.selfLog.items) || [])
      .filter(function (it) { return it && it.at && cmp(now, it.at) >= 0; });
    // Dòng suy ra lấy luôn giờ gửi của bản đã gửi: lịch sử lần gửi nào cũng có giờ (§8.2)
    if (!log.length && selfSent) {
      log = [{ type: 'submit', at: self.at, time: self.time || null,
        overall: self.overall ? self.overall.score : null }];
    }
    // Lần gửi nào hết hiệu lực vì mục tiêu đổi thì gắn cờ voided cho Lịch sử chỉnh sửa (§8.2, §8.4)
    log = log.map(function (it, i) {
      if (it.type !== 'submit' && it.type !== 'resubmit') return it;
      var nextSub = log.slice(i + 1).filter(function (x) { return x.type === 'submit' || x.type === 'resubmit'; })[0];
      var vs = voidOf(it, changes);
      return vs && (!nextSub || isAfter(nextSub, vs[0])) ? Object.assign({}, it, { voided: vs[0] }) : it;
    });
    if (selfDone && editAct && !selfOpenNow) {
      log.push({ type: 'expired', at: step('self').to, time: '18:00', keptAt: self.at });
    }

    return {
      id: empId,
      emp: emp,
      hr: hr,
      now: now,
      scenario: seed.scenario || null,
      eligibility: elig,
      hidden: elig.reason === 'late-onboard' || (resigned && !emp.resignedVisible),
      resigned: resigned,
      resignFrom: resignFrom,
      /* Đủ điều kiện tham gia kỳ GIỮA NĂM hay không — khác với điều kiện kỳ cuối năm ở trên
         vì hai kỳ có hạn onboard khác nhau. Màn hình dùng cái này để khóa tab Đánh giá giữa năm. */
      myrEligible: !hr.hired || cmp(hr.hired, TL.myrOnboardCutoff || '2026-04-01') < 0,
      maternity: maternity,
      // Ngày kết thúc nghỉ chế độ, để màn hình hiện badge nhận diện. Có thể null khi
      // dữ liệu chỉ đánh dấu đang nghỉ mà không ghi hạn.
      maternityTo: maternity ? (hr.maternityTo || null) : null,
      lmGoals: lmGoals,
      // Mục tiêu tại thời điểm xem, gồm mục tiêu gửi duyệt trong kỳ (goalsAt): status, late
      goals: goals,
      deletedGoalIds: ((acts.deletedGoals || {}).ids) || [],
      importedGoals: !!((acts && acts.importedGoals) || seed.importedGoals),
      importedGoalData: (acts && acts.importedGoals) || seed.importedGoals || null,
      lateSubmission: lateView,
      // Lần nhắc gắn với hồ sơ: lần đã nộp bổ sung, hoặc lần đang mở nếu chưa nộp (§27.3)
      lateRound: lateView ? lateRound(lateView.at) : (lateOpen && !selfDone ? lateRound(now) : null),
      lateWindowOpen: lateOpen,
      lmDeadline: lmDue,
      lateSubmissionDeadline: lateSubmissionDeadline(),
      goalChangedAfterMyr: seed.goalChangedAfterMyr || [],
      mgrChange: seed.mgrChange || null,
      /* HRBP đổi người đánh giá (PIC) trong kỳ (§13.3, chị chốt 15/12/2026): map vai -> { at, from, to }, chỉ tính khi đã tới ngày đổi */
      picChanges: (seed.picChanges || []).filter(function (c) { return c && c.at && cmp(now, c.at) >= 0; })
        .reduce(function (m, c) { m[c.role] = c; return m; }, {}),
      stopped: stopped,
      self: selfDone ? self : null,
      // Bản đã gửi trong hạn nhưng không còn được ghi nhận vì mục tiêu thay đổi (§8.4): { at, time, content, changes, recalled, updated, added }
      voidedSelf: voided,
      goalsTouched: goalOps(acts, now).length > 0 || (seed.goalEvents || []).some(function (ev) {
        return [ev.recallAt, ev.updateAt, ev.sentAt].some(function (d) { return d && cmp(now, d) >= 0; });
      }),
      selfEditing: selfEditing,
      selfLog: log,
      selfRequired: !maternity,
      lm: lmView,
      lm2: lm2View,
      // QLTT và QL cấp 2 là một người: điểm QLTT tự chép sang cột QL cấp 2 sau hạn QLTT (§6)
      sameLm2: sameLm2,
      hod: hodView,
      lmLog: managerLog('lm', lmView),
      lm2Log: managerLog('lm2', lm2View),
      hodLog: managerLog('hod', hodView),
      hrbpUpload: happened(hrbpUpload) ? hrbpUpload : null,
      final: finalView,
      published: published,
      /* Mục tiêu đã được đánh giá hoàn thành: map goalId -> { by, score, comment, at }.
         Đây là điểm chốt của Quản lý đang phụ trách tại thời điểm đó. Khi nhân viên đổi
         Quản lý giữa kỳ, điểm này do Quản lý cũ chấm và **Quản lý mới không chấm lại**. */
      completedGoals: seed.completedGoals || {},
      myr: (window.PMS_MYR || {})[empId] || null,
      myrSelf: (window.PMS_SELFEVAL || {})[empId] || null,
      myrLm: (window.PMS_LM1EVAL || {})[empId] || null
    };
  }

  /* ── Giai đoạn của kỳ theo ngày: 'not-open', 'self', 'lm', 'lm2', 'hod', 'hr' (Total Reward, HR Director), 'publish' ── */
  function cyclePhase(now) {
    now = now || today();
    if (cmp(now, step('self').from) < 0) return 'not-open';
    if (cmp(now, step('publish').from) >= 0) return 'publish';
    var open = ['self', 'lm', 'lm2', 'hod'].filter(function (k) { return stepState(k, now) === 'open'; })[0];
    return open || 'hr';
  }

  /* ── Trạng thái của hồ sơ (§47, chị chốt lại 08/10/2026) ──────────────────
     Trạng thái đổi THEO TIMELINE, không đổi ngay khi gửi: một vai gửi xong trong timeline của mình thì là `[Vai] đã đánh giá`
     (vai đó còn sửa được, editUntil cho tooltip `Có thể chỉnh sửa tới 18:00 ngày …`); timeline của vai sau mở thì mới thành
     `Chờ [vai sau] đánh giá`. Mỗi hồ sơ một trạng thái; đặc điểm của hồ sơ (nộp trễ, thai sản, LWD, điểm hệ thống tự lấy,
     không tự đánh giá, không có điểm HOD) là tag. Mọi vai, mọi màn đọc cùng một nhãn; màu theo vai do managerStatusTone quyết.
     Ngoài kỳ đánh giá và đã nghỉ việc không nằm trong danh sách nên chỉ còn là mã nội bộ, không có nhãn hiển thị. */
  function status(p, lang) {
    lang = lang || 'vi';
    function t(vi, en) { return lang === 'en' ? en : vi; }
    function out(key, vi, en, tone, extra) { return Object.assign({ key: key, label: t(vi, en), tone: tone || 'muted' }, extra || {}); }
    if (!p) return out('none', '', '');
    if (p.eligibility.reason === 'late-onboard') return out('out', '', '');
    if (p.resigned) return out('resigned', '', '');
    // Nhãn `Dừng quy trình` (chị chốt 21/12/2026, khớp dòng đếm `NV dừng quy trình` và khối `Dừng quy trình đánh giá cuối năm`)
    if (p.stopped) return out('stopped', 'Dừng quy trình', 'Stopped');
    if (p.published) return out('published', 'Đã công bố kết quả', 'Results published', 'done');
    var phase = cyclePhase(p.now);
    if (phase === 'not-open') return out('not-open', 'Chưa mở', 'Not open yet');
    if (phase === 'self') {
      if (p.self) return out('self-done', 'NV đã tự đánh giá', 'Self assessment done', 'muted', { editUntil: step('self').to });
      // Thai sản không bắt buộc tự đánh giá (§12); bản nháp là việc riêng của nhân viên nên vẫn là Chưa tự đánh giá
      if (p.maternity) return out('self-optional', 'Không bắt buộc Tự đánh giá', 'Self assessment not required');
      return out('need-self', 'Chưa tự đánh giá', 'Self assessment missing', 'action');
    }
    if (phase === 'lm') {
      // Nhân viên chưa làm: nhãn `Chưa tự đánh giá`, màu xám (chị chốt 21/12/2026)
      if (lateWaiting(p)) return out('late-self', 'Chưa tự đánh giá', 'Self assessment missing', 'action', { round: p.lateRound.round });
      if (p.lm) return out('lm-done', 'QLTT đã đánh giá', 'Line manager reviewed', 'muted', { editUntil: step('lm').to });
      // Gồm cả hồ sơ thai sản, nộp bổ sung, và hết các lần nhắc mà đủ mục tiêu (tag Không tự đánh giá)
      return out('wait-lm', 'Chờ QLTT đánh giá', 'Awaiting line manager', 'action', { noSelf: !p.self && !p.maternity });
    }
    if (phase === 'lm2') {
      if (p.lm2) return out('lm2-done', 'QL cấp 2 đã đánh giá', 'Second-level manager reviewed', 'muted', { editUntil: step('lm2').to });
      return out('wait-lm2', 'Chờ QL cấp 2 đánh giá', 'Awaiting second-level manager', 'action', { noSelf: !p.self && !p.maternity });
    }
    if (phase === 'hod') {
      if (p.hod) return out('hod-done', 'HOD đã đánh giá', 'HOD reviewed', 'muted', { editUntil: step('hod').to });
      return out('wait-hod', 'Chờ HOD đánh giá', 'Awaiting HOD', 'action', { noSelf: !p.self && !p.maternity });
    }
    /* Hết timeline HOD: cấp nào không chấm thì vẫn đi tiếp, ô điểm của cấp đó chỉ để `—`, không kèm tag (chị chốt 15/12/2026, §6;
       bỏ tag Không có điểm HOD của 08/10/2026). */
    return out('wait-publish', 'Chờ công bố kết quả', 'Awaiting publication', 'muted', { noSelf: !p.self && !p.maternity });
  }

  /* ── Bước tiếp theo nói với Nhân viên (YER-SPEC §42, chị chốt 18/10/2026) ──
     Dòng `Tiếp theo:` trên banner của Nhân viên, chung cho hồ sơ đúng hạn và nộp bổ sung, đi theo trạng thái của hồ sơ (status)
     tới khi công bố: Chờ QLTT, Chờ Quản lý cấp 2, Chờ Trưởng đơn vị (kèm domain), Chờ công bố kết quả. Vai đã gửi trong
     timeline của mình thì bước tiếp theo là vai sau. Hồ sơ có bài Tự đánh giá không bị dừng giữa chừng: cấp nào quá hạn mà
     không đánh giá thì đi tiếp với cột của cấp đó để trống (§6), nên dòng này luôn có bước kế. Hồ sơ dừng
     (`p.stopped`), đã công bố hay chưa mở kỳ trả về null; tình trạng dừng do khối vàng Dừng quy trình nói. */
  function nextStep(p, lang) {
    if (!p || p.stopped || p.published) return null;
    var key = status(p, lang).key;
    var who = actors(p);
    function t(vi, en) { return lang === 'en' ? en : vi; }
    function out(k, vi, en, person) { return { key: k, label: t(vi, en), login: person && person.login ? person.login : null }; }
    if (['self-done', 'need-self', 'self-optional', 'late-self', 'wait-lm'].indexOf(key) >= 0)
      return out('lm', 'Chờ QLTT đánh giá', 'Awaiting line manager review', who.lm);
    if (key === 'lm-done' || key === 'wait-lm2')
      return out('lm2', 'Chờ QL cấp 2 đánh giá', 'Awaiting second-level manager review', who.lm2);
    if (key === 'lm2-done' || key === 'wait-hod')
      return out('hod', 'Chờ HOD đánh giá', 'Awaiting head of department review', who.hod);
    if (key === 'hod-done' || key === 'wait-publish')
      return out('publish', 'Chờ công bố kết quả', 'Awaiting publication', null);
    return null;
  }

  /* Tiêu đề box xanh của màn chi tiết E-05, M-06 (chị chốt 15/12/2026, góp ý UT C3): trạng thái ưu tiên là đang chờ ai đánh giá
     và hạn chót, `Đang chờ QLTT (domain) đánh giá - hạn chót 18:00 ngày dd/mm/yyyy`; các cấp xong hết thì `Đang chờ công bố kết quả -
     ngày dd/mm/yyyy` (công bố không thuộc vai nào nên không có giờ). Đã công bố hoặc dừng thì null. Trả chữ thô, màn tự escape. */
  // Tên vai trong câu của box, popup viết đủ `Quản lý trực tiếp` (chị chốt 21/12/2026); nhãn, cột điểm vẫn viết tắt QLTT
  var WAIT_ROLE = { lm: ['Quản lý trực tiếp', 'line manager'], lm2: ['QL cấp 2', 'second-level manager'], hod: ['HOD', 'Head of Division'] };
  /* viewer (tùy chọn): vai đang xem. Tới lượt chính vai đó thì câu là việc phải làm, `QLTT cần hoàn thành đánh giá - hạn chót …`, không phải
     `Đang chờ …` (chị chốt 16/12/2026), cùng kiểu `Bạn cần hoàn thành Tự đánh giá cuối năm` của E-05. */
  function waitingTitle(p, lang, viewer) {
    var nx = nextStep(p, lang);
    if (!nx) return null;
    var en = lang === 'en';
    if (nx.key === 'publish') {
      return en ? 'Awaiting publication - ' + fmt(step('publish').to, lang) : 'Đang chờ công bố kết quả - ngày ' + fmt(step('publish').to, lang);
    }
    // Bước kế chưa mở thì chưa ai phải chờ ai (chị chốt 16/12/2026)
    if (stepState(nx.key, p.now) === 'future') return null;
    var r = WAIT_ROLE[nx.key], who = nx.login ? ' (' + nx.login + ')' : '', due = fmt(step(nx.key).to, lang);
    // Chỉ ghi hạn chót, không ghi ngày bắt đầu (chị chốt 15/12/2026)
    if (viewer === nx.key) {
      return en ? 'The ' + r[1] + ' needs to complete the review - due 18:00 on ' + due
        : r[0] + ' cần hoàn thành đánh giá - hạn chót 18:00 ngày ' + due;
    }
    return en ? 'Awaiting ' + r[1] + who + ' review - due 18:00 on ' + due
      : 'Đang chờ ' + r[0] + who + ' đánh giá - hạn chót 18:00 ngày ' + due;
  }

  /* Tới timeline của ai thì người đó mới làm được và mới thấy việc cần mình làm (chị chốt 16/12/2026). Vai của bước đang mở đã gửi thì
     tới hết bước đó MỌI người xem đều thấy vai ấy đã hoàn thành và còn chỉnh sửa được tới khi nào; qua hạn mới là `Đang chờ [cấp kế tiếp]`.
     doneStage: vai của bước đang mở đã gửi ('nv' | 'lm' | 'lm2' | 'hod'), không có thì null. Đọc từ status() nên danh sách, H-08 và box
     của màn chi tiết luôn nói cùng một trạng thái. */
  var DONE_STAGE = { 'self-done': 'nv', 'lm-done': 'lm', 'lm2-done': 'lm2', 'hod-done': 'hod' };
  function doneStage(p) { return p ? DONE_STAGE[status(p, 'vi').key] || null : null; }
  /* Tiêu đề chỉ là trạng thái `[Vai] đã hoàn thành …`; `có thể chỉnh sửa tới …` không phải trạng thái nên nằm ở dòng dưới, chữ thường (doneUntil, chị chốt 16/12/2026).
     Trả chữ thô, màn tự escape. */
  function doneTitle(viewer, p, lang) {
    var k = doneStage(p);
    if (!k) return null;
    var en = lang === 'en';
    if (k === 'nv') {
      return en ? (viewer === 'nv' ? 'You have' : 'The employee has') + ' completed the self assessment'
        : (viewer === 'nv' ? 'Bạn' : 'Nhân viên') + ' đã hoàn thành Tự đánh giá';
    }
    return en ? 'The ' + WAIT_ROLE[k][1] + ' has completed the review' : WAIT_ROLE[k][0] + ' đã hoàn thành đánh giá';
  }
  // `Có thể chỉnh sửa tới 18:00 ngày …` của vai vừa xong, còn trong hạn; không có thì null. Box không ghi mốc giờ gửi (chị bỏ 16/12/2026)
  function doneUntil(p, lang) {
    var k = doneStage(p);
    return k ? (lang === 'en' ? 'Can be edited until ' : 'Có thể chỉnh sửa tới ') + dueText(step(k === 'nv' ? 'self' : k).to, lang) : null;
  }

  /* Tông box đầu tab, trả lời câu hỏi `tôi còn phải làm gì không?` (chị chốt 16/12/2026):
     'done' (xanh): vai đang xem đã xong việc của mình, dù còn chờ người khác; hoặc bước đang mở đã xong; hoặc đã công bố.
     'act' / 'wait' (cùng màu vàng): vai đang xem chưa xong, đang tới lượt hoặc chưa tới lượt. */
  function boxTone(viewer, p) {
    if (!p) return '';
    var own = viewer === 'nv' ? p.self && !p.selfEditing : viewer === 'lm' ? p.lm : viewer === 'lm2' ? p.lm2 : p.hod;
    if (p.published || own || doneStage(p)) return 'done';
    var nx = nextStep(p, 'vi');
    return nx && nx.key === viewer && stepState(viewer, p.now) === 'open' ? 'act' : 'wait';
  }

  /* ── Quyền của từng cấp Quản lý tại một thời điểm ─────────
     Danh sách và màn chi tiết phải cùng đọc helper này để icon hành động không
     nói khác với quyền chỉnh sửa thực tế. Một bản đã gửi vẫn sửa được nhiều lần
     trong timeline của chính vai; trước/sau timeline chỉ được xem. */
  function managerReviewState(role, p) {
    if (!p || ['lm', 'lm2', 'hod'].indexOf(role) < 0) {
      return { stepOpen: false, submitted: false, pending: false, canEdit: false };
    }

    var own = role === 'lm' ? p.lm : role === 'lm2' ? p.lm2 : p.hod;
    // Điểm tự chép từ QLTT (cùng người) vẫn tính là QL cấp 2 đã có điểm; người đó sửa được trong timeline của mình (§6)
    var submitted = !!own;
    var stepOpen = managerEditWindow(role, p).state === 'open';
    var blocked = p.resigned || p.stopped || p.eligibility.reason === 'late-onboard';
    var prerequisite = false;

    if (role === 'lm') {
      /* Nộp trễ (chốt 02/10/2026): nhân viên quá hạn chỉ nộp bổ sung một lần; nộp xong là QLTT chấm được ngay.
         Chưa nộp mà còn trong thời gian nộp bổ sung thì QLTT chờ (lateWaiting). Hết mọi lần nhắc mà không nộp:
         đủ mục tiêu thì QLTT vẫn chấm tới hết hạn QLTT (§6, chốt 27/09/2026), thiếu mục tiêu thì chờ nhân viên bổ sung, QLTT duyệt rồi chấm
         (needGoalsForLm). Thai sản dùng luồng thêm mục tiêu riêng (§33). */
      prerequisite = submitted || !!p.maternity || !!p.self ||
        (!lateWaiting(p) && p.eligibility.reason !== 'missing-goal');
    } else {
      /* Không còn tự đồng bộ (§6, 15/12/2026): cấp trước không đánh giá thì QL cấp 2, HOD vẫn tự chấm được, miễn hồ sơ
         đã có ít nhất một điểm (NV hoặc QLTT); không có điểm nào thì hồ sơ đã dừng (p.stopped). */
      prerequisite = submitted || !!p.self || !!p.lm || (role === 'hod' && !!p.lm2);
    }

    var key = status(p, 'vi').key;
    var pendingKey = role === 'lm' ? 'wait-lm' : role === 'lm2' ? 'wait-lm2' : 'wait-hod';
    // Trạng thái chờ đúng vai chỉ có trong timeline của vai đó (thai sản, hết các lần nhắc mà đủ mục tiêu đều là wait-lm)
    var pending = key === pendingKey;

    return {
      stepOpen: stepOpen,
      submitted: submitted,
      pending: pending,
      canEdit: !!(stepOpen && !blocked && prerequisite),
      /* Màn chi tiết M-06 (chị chốt 04/10/2026): chỉ QLTT đánh giá và chỉnh sửa trực tiếp ở đây. Quản lý cấp 2 và Trưởng đơn vị
         chỉ vào xem; họ chấm và sửa điểm ở danh sách M-05, nên M-06 không có nút lưu, Chỉnh sửa hay Lịch sử chỉnh sửa cho hai vai này. */
      canEditDetail: !!(stepOpen && !blocked && prerequisite) && role === 'lm'
    };
  }

  /* ── Đang chờ nhân viên nộp bổ sung (chốt 02/10/2026) ──
     Nhân viên quá hạn Tự đánh giá, chưa nộp và còn trong thời gian nộp bổ sung: QLTT chưa chấm được. Trả về lần nhắc
     đang mở để màn Quản lý báo bằng khối vàng; null khi không phải tình huống này. Thai sản không đi luồng nộp trễ (§12). */
  function lateWaiting(p) {
    if (!p || p.self || p.maternity || p.resigned || !p.lateWindowOpen || !p.lateRound) return null;
    return p.lateRound;
  }

  /* ── Mục tiêu dùng để đánh giá cuối năm (E-05 và M-06 cùng đọc, DS §20.1) ──
     Mục tiêu đã duyệt tại thời điểm xem (p.goals, gồm mục tiêu nộp trễ đã duyệt, cờ `late`), trừ mục tiêu đã xóa,
     + mục tiêu QLTT thêm cho nhân viên thai sản (§33, gắn byLm để màn hình phân biệt).
     Đã gửi Tự đánh giá thì chỉ còn mục tiêu duyệt trước ngày gửi: mục tiêu duyệt sau đó không được chấm (§27.1). */
  function reviewGoals(p, type) {
    var deleted = p.deletedGoalIds || [];
    var sentAt = p.self && p.self.at;
    var out = (p.goals || p.emp.goals || []).filter(function (g) {
      if (g.type !== type || g.status !== 'approved' || deleted.indexOf(g.id) >= 0) return false;
      return !(sentAt && g.approvedAt && cmp(g.approvedAt, sentAt) > 0);
    });
    (p.lmGoals || []).map(function (g) { return Object.assign({ byLm: true, status: 'approved' }, g); })
      .filter(function (g) { return g.type === type; })
      .forEach(function (g) { if (!out.some(function (x) { return x.id === g.id; })) out.push(g); });
    return out;
  }

  /* Hết bốn lần nhắc, không nộp, còn thiếu mục tiêu được duyệt, chưa hết hạn QLTT: nhân viên bổ sung mục tiêu, QLTT nhắc, duyệt mục tiêu rồi đánh giá (§27.4) */
  function needGoalsForLm(p) {
    return !!(p && !p.self && !p.maternity && !p.resigned && !p.stopped && !p.published && p.eligibility.reason === 'missing-goal' &&
      stepState('self', p.now) === 'closed' && !p.lateWindowOpen);
  }
  // Không nộp Tự đánh giá sau bốn lần nhắc, ở mọi bước về sau (thai sản không tính)
  function neverSubmitted(p) {
    return !!(p && !p.self && !p.maternity && !p.resigned && stepState('self', p.now) === 'closed' && !p.lateWindowOpen);
  }
  /* ── Nhân viên trễ hạn Tự đánh giá (§27.1, chốt 07/10/2026) ──
     Quá hạn Tự đánh giá mà chưa gửi trước hạn: còn trong bốn lần nhắc, đã nộp bổ sung, hay đã hết các lần nhắc đều tính.
     Thai sản không đi luồng này (§12). Dùng cho nhãn Mục tiêu nộp trễ và khối Lưu ý ở tab Danh sách mục tiêu. */
  function lateCase(p) {
    if (!p || p.maternity || p.resigned || p.eligibility.reason === 'late-onboard') return false;
    if (stepState('self', p.now) !== 'closed') return false;
    return !p.self || !!p.lateSubmission;
  }
  /* ── Khóa mục tiêu (§29, chị chốt lại 30/12/2026, thay rule khóa Thu hồi của 07/10/2026) ──
     goalsLocked: khóa Tạo mới, Sửa, Gửi duyệt, Thu hồi, CHỈ khi đã qua hạn Tự đánh giá và nhân viên đã hoàn thành (đúng hạn, hoặc đã nộp bổ sung).
     goalRecallLocked: thêm trường hợp đã hết bốn lần nhắc mà không nộp: không còn gửi được Tự đánh giá nên không thu hồi được mục tiêu đã duyệt,
     vẫn bổ sung được mục tiêu còn thiếu (needGoalsForLm).
     Nhân viên nộp trễ CHƯA nộp thì thu hồi được; chỉ được nộp MỘT lần, nộp xong là khóa (§27.1). Thai sản không Tự đánh giá thì không khóa. */
  function goalsLocked(p) {
    return !!(p && p.self && stepState('self', p.now) === 'closed');
  }
  function goalRecallLocked(p) {
    if (!p || p.resigned || p.eligibility.reason === 'late-onboard' || stepState('self', p.now) !== 'closed') return false;
    if (goalsLocked(p)) return true;
    return !p.maternity && selfAssessmentState(p).mode !== 'late';
  }
  /* Tab Danh sách mục tiêu dựng từ mục tiêu của hồ sơ (không dùng bản tĩnh của module Goal setting) khi hồ sơ trễ hạn, đã gửi Tự đánh giá
     hoặc có thay đổi mục tiêu trong kỳ (§8.4), hoặc khi tình huống demo đang mở có `goalsFromData` (chị chốt 23/10/2026, áp cho nv02, nv03, nv04). */
  function goalTabFromData(p) {
    if (!p) return false;
    if (lateCase(p) || goalRecallLocked(p) || p.self || p.voidedSelf || p.goalsTouched) return true;
    var sc = demoScenario();
    return !!(sc && sc.goalsFromData && p.emp && sc.emp === p.emp.id);
  }
  /* Thu hồi một mục tiêu thì nhân viên thấy popup nào (§8.4):
       'last'   bản đã gửi hết hiệu lực, sau khi thu hồi còn thiếu mục tiêu tối thiểu: phải chờ duyệt mới gửi lại được
       'enough' bản đã gửi hết hiệu lực, vẫn đủ mục tiêu tối thiểu: gửi lại được ngay
       'late'   nộp trễ, chưa nộp: thu hồi được, nhắc chỉ nộp một lần
       null     không cần cảnh báo (mục tiêu chờ duyệt, hoặc trong hạn mà chưa gửi Tự đánh giá) */
  function recallImpact(p, goalId) {
    var g = (p && p.goals || []).filter(function (x) { return x.id === goalId; })[0];
    if (!g || g.status !== 'approved' || goalRecallLocked(p)) return null;
    var left = reviewGoals(p, g.type).filter(function (x) { return x.id !== goalId; }).length;
    var out = { type: g.type, missing: !left };
    if (p.self && stepState('self', p.now) === 'open') out.kind = left ? 'enough' : 'last';
    else if (selfAssessmentState(p).mode === 'late') out.kind = 'late';
    else return null;
    return out;
  }
  // Mục tiêu nhân viên gửi duyệt trong hạn nhưng tới hết hạn QLTT chưa duyệt: không vào Đánh giá cuối năm, hồ sơ vẫn là đã Tự đánh giá (§8.4)
  function goalsNotRated(p) {
    if (!goalsLocked(p)) return [];
    return (p.goals || []).filter(function (g) {
      return g.sentAt && (g.status === 'pending' || (g.status === 'approved' && g.approvedAt && cmp(g.approvedAt, p.self.at) > 0));
    });
  }
  // Mục tiêu đang chờ Quản lý trực tiếp duyệt tại thời điểm xem
  function pendingGoals(p) {
    return (p && p.goals || []).filter(function (g) { return g.status === 'pending'; });
  }

  /* QLTT thêm mục tiêu (tải file hoặc nhập tay) cho nhân viên thai sản, dù nhân viên đã có, còn thiếu hay chưa có
     mục tiêu (chốt 30/09/2026). Chỉ trong timeline của QLTT. Mục tiêu nhân viên tự tạo thì QLTT không sửa, không xóa;
     mục tiêu QLTT thêm thì QLTT xóa được trong timeline. */
  function canAddGoals(role, p) {
    return role === 'lm' && !!p && p.maternity && !p.resigned && managerEditWindow('lm', p).state === 'open';
  }

  /* ── Hình thức xử lý của hồ sơ nộp bổ sung với cấp quản lý (§27.3, chốt 30/09/2026) ──
     Hồ sơ nộp ở lần nhắc có hình thức xử lý thì mọi cấp quản lý đều thấy. cap: điểm toàn diện tối đa (lần 3).
     Giới hạn điểm chỉ là thông báo: hệ thống KHÔNG chặn điểm, nhưng cho cao hơn thì người chấm phải xác nhận.
     Câu chữ dùng chung cho M-05 và M-06 (DS §20.2). */
  function lateMeasure(p) {
    if (!p || !p.lateSubmission || !p.lateRound || !p.lateRound.consequence.length) return null;
    var keys = p.lateRound.consequence.slice();
    return { round: p.lateRound.round, keys: keys, cap: keys.indexOf('cap3') >= 0 ? 3 : null };
  }
  function overRatingCap(p, score) {
    var m = lateMeasure(p);
    return !!(m && m.cap != null && score != null && score !== '' && Number(score) > m.cap);
  }
  /* Thông tin nộp trễ cho cấp quản lý (G1, chị chốt 16/12/2026): hai ý như box đầu tab, `NV trễ hạn n ngày làm việc - lần nhắc thứ k` và
     `Hình thức xử lý: …` nguyên văn LATE_TEXT. Bản đủ dùng ở nơi không có box đầu tab (popup và dấu ⚠ của M-05, AI Summary); ô điểm và popup gửi của M-06 chỉ ghi
     hình thức xử lý (lateMeasureOnlyHtml) vì box đã nói số ngày trễ. */
  function lateMeasureText(p, lang) {
    var m = lateMeasure(p);
    if (!m) return '';
    return lateChip(lateDays(p.lateSubmission.at), m.round, lang) + '. ' + (lang === 'en' ? 'Consequence: ' : 'Hình thức xử lý: ') +
      m.keys.map(function (k) { return lateText(k, lang); }).join(' ');
  }
  /* Tag nộp trễ ở cột Nhân viên của danh sách (chị chốt 15/12/2026, góp ý UT H5): `Nộp trễ n ngày`, n là ngày làm việc; rê chuột
     thấy `Nhân viên hoàn thành Tự đánh giá trễ hạn n ngày làm việc (nộp bổ sung ở lần nhắc thứ k)`. Thay tag `Nộp trễ hạn`. */
  function lateTagText(p, lang) {
    if (!p || !p.lateSubmission) return '';
    var days = lateDays(p.lateSubmission.at);
    return lang === 'en' ? 'Late ' + days + ' day' + (days === 1 ? '' : 's') : 'Nộp trễ ' + days + ' ngày';
  }
  function lateTagTip(p, lang) {
    if (!p || !p.lateSubmission) return '';
    var days = lateDays(p.lateSubmission.at);
    var round = p.lateRound ? p.lateRound.round : null;
    return lang === 'en'
      ? 'The employee completed the self assessment ' + days + ' working day' + (days === 1 ? '' : 's') + ' late' + (round ? ' (at reminder ' + round + ')' : '') + '.'
      : 'Nhân viên hoàn thành Tự đánh giá trễ hạn ' + days + ' ngày làm việc' + (round ? ' (nộp bổ sung ở lần nhắc thứ ' + round + ')' : '') + '.';
  }
  // Chỉ hình thức xử lý, từ khóa in đậm
  function lateMeasureOnlyHtml(p, lang) {
    var m = lateMeasure(p);
    return m ? '<strong>' + (lang === 'en' ? 'Consequence:' : 'Hình thức xử lý:') + '</strong> ' + m.keys.map(function (k) { return lateTextHtml(k, lang); }).join(' ') : '';
  }
  // Bản đủ hai ý, mỗi ý một dòng
  function lateMeasureHtml(p, lang) {
    var m = lateMeasure(p);
    return m ? '<strong>' + escHtml(lateChip(lateDays(p.lateSubmission.at), m.round, lang)) + '</strong><br>' + lateMeasureOnlyHtml(p, lang) : '';
  }
  /* Khối vàng trong ô Đánh giá toàn diện (M-06) và popup chấm trên lưới (M-05) chỉ dành cho hồ sơ bị giới hạn điểm
     (nộp ở lần nhắc thứ 3), chốt 02/10/2026. Nộp ở lần 1, 2 (không có hình thức) hay lần 4 (không giới hạn điểm) thì
     không có khối này; hình thức xử lý của lần 4 vẫn nằm ở khối Lưu ý và banner của M-06. */
  function lateCapNotice(p, lang) {
    var m = lateMeasure(p);
    return m && m.cap != null ? lateMeasureText(p, lang) : '';
  }
  function lateCapNoticeHtml(p, lang) {
    var m = lateMeasure(p);
    return m && m.cap != null ? lateMeasureHtml(p, lang) : '';
  }
  /* Box duy nhất ở đầu danh sách điểm trên bảng M-05 (E5, chị chốt 16/12/2026): nói rõ nhân viên nộp trễ nên bị giới hạn điểm; không đánh dấu
     từng mức điểm. Rỗng khi hồ sơ không bị giới hạn. */
  function lateCapShortHtml(p, lang) {
    var m = lateMeasure(p);
    if (!m || m.cap == null) return '';
    return lang === 'en' ? 'Employee submitted late: maximum rating is <strong>' + m.cap + '</strong>'
      : 'NV nộp trễ: điểm tối đa là <strong>' + m.cap + '</strong>';
  }
  function ratingCapText(p, score, lang) {
    var m = lateMeasure(p);
    if (!m || m.cap == null) return { over: '' };
    var v = score == null || score === '' ? '' : String(score);
    // Không còn câu tick xác nhận giữ điểm (chị chốt 15/12/2026, bỏ mọi ô tick vượt mức)
    return lang === 'en' ? { over: 'Rating ' + v + ' is above the maximum of ' + m.cap + ' because of the late submission' }
      : { over: 'Điểm ' + v + ' cao hơn mức tối đa là ' + m.cap + ' do NV nộp trễ' };
  }

  /* ── Lịch sử chấm điểm của QLTT, LM2, HOD ───────────────────
     Màn hình ghi thêm một dòng mỗi lần lưu: S.setAct(id, role + 'Log', { items: nextManagerLog(role, p, entry) }).
     source (grid, detail, approve-prev, upload, hrbp-upload) chỉ để truy vết dữ liệu, không hiện trên màn. */
  function nextManagerLog(role, p, entry) {
    return ((role === 'lm' ? p.lmLog : role === 'lm2' ? p.lm2Log : p.hodLog) || []).concat([entry]);
  }
  /* ── Điểm hiệu chuẩn HRBP tải lên hộ HOD (§9) ──────────────
     Điểm tải lên chưa duyệt không phải điểm HOD và không hiện ở lưới chính; HOD duyệt ở màn
     `Phê duyệt điểm hiệu chuẩn`, không sửa điểm trước khi duyệt. Duyệt được trong timeline HOD và khi
     HOD chấm được hồ sơ (managerReviewState). conflict: HOD đã chấm tay một điểm khác điểm tải lên. */
  function calibrationState(p) {
    var up = p && p.hrbpUpload;
    if (!up) return { has: false, approved: false, canApprove: false, conflict: false };
    var approved = !!up.approved;
    var manual = p.hod && p.hod.source !== 'hrbp-upload' ? p.hod.score : null;
    return {
      has: true, score: up.score, comment: up.comment || '', by: up.by || '', at: up.at,
      approved: approved, approvedAt: up.approvedAt || null,
      canApprove: !approved && managerReviewState('hod', p).canEdit,
      manual: manual,
      conflict: !approved && manual != null && Number(manual) !== Number(up.score)
    };
  }

  /* ── Cửa sổ đánh giá và chỉnh sửa của từng vai quản lý (§8.3) ──
     Một nguồn cho cả quyền sửa (managerReviewState) lẫn câu chữ "sửa được tới khi nào" ở M-05, M-06.
     state:  'future' chưa tới bước của vai, 'open' đang sửa được, 'closed' đã hết hạn. */
  function managerEditWindow(role, p) {
    var s = step(role);
    var now = (p && p.now) || today();
    var state = cmp(now, s.from) < 0 ? 'future'
      : cmp(now, s.to) > 0 ? 'closed' : 'open';
    return { from: s.from, to: s.to, state: state };
  }

  /* ── Thứ tự danh sách và màu trạng thái của Quản lý (§47, chốt lại 02/10/2026) ──
     Giai đoạn của kỳ tính theo ngày, giống nhau cho mọi người: 'self' trước ngày mở bước QLTT, rồi 'lm', 'lm2', 'hod'
     (bước quản lý mở gần nhất; qua hết bước HOD vẫn là 'hod'). */
  function managerStage(now) {
    if (stepState('lm', now) === 'future') return 'self';
    return ['hod', 'lm2', 'lm'].filter(function (k) { return stepState(k, now) !== 'future'; })[0];
  }
  function roleDone(role, p) {
    return !!(role === 'lm' ? p.lm : role === 'lm2' ? p.lm2 : p.hod);
  }
  /* Vai đang xem có việc phải làm ngay với hồ sơ này: hồ sơ đang chờ đúng vai, vai còn trong timeline, chưa gửi.
     Danh sách dùng cho cả thứ tự (nhóm đầu) lẫn màu hồng của trạng thái, để hai thứ không nói khác nhau. */
  function managerActionable(role, p) {
    var r = managerReviewState(role, p);
    // Nhân viên còn thiếu mục tiêu sau bốn lần nhắc: QLTT chưa chấm được nhưng đã là việc của QLTT (nhắc, duyệt mục tiêu)
    return !!(r.pending && !r.submitted && (r.canEdit || (role === 'lm' && needGoalsForLm(p))));
  }
  /* Thứ tự trong nhóm đang chờ một vai:
       QLTT:          thai sản, nộp bổ sung, bình thường, có LWD
       LM2, HOD:      nộp bổ sung, bình thường, thai sản, có LWD */
  function pendingOrder(role, p) {
    if (role === 'lm') {
      if (p.maternity) return 0;
      if (p.lateSubmission) return 1;
      return p.resignFrom ? 3 : 2;
    }
    if (p.lateSubmission) return 0;
    if (p.maternity) return 2;
    return p.resignFrom ? 3 : 1;
  }
  /* Giai đoạn Tự đánh giá (trước ngày mở bước QLTT), mọi vai, giữ như chốt 30/09/2026:
       0 chưa tự đánh giá, 1 đã tự đánh giá, 2 thai sản, 5 có LWD, 6 `Không đánh giá`.
     Từ bước QLTT trở đi (chốt 02/10/2026), số = nhóm * 10 + thứ tự trong nhóm (pendingOrder):
       0x  việc của vai đang xem, làm được ngay (gồm hồ sơ nộp bổ sung QLTT còn hạn riêng khi kỳ đã sang bước sau)
       1x  hồ sơ đang chờ vai của giai đoạn hiện tại mà vai đang xem không làm được (vd LM2 xem lúc kỳ đang ở bước
           QLTT, hay QLTT xem lúc kỳ đã sang bước LM2): vẫn xếp theo thứ tự của giai đoạn đó
       20  chưa tới lượt ai làm: `Chưa tự đánh giá` trong cửa sổ nộp bổ sung, chờ cấp trước
       30  vai của giai đoạn hoặc vai đang xem đã đánh giá xong, hoặc đã công bố kết quả
       40  `Không đánh giá`: thiếu mục tiêu, không nộp bổ sung, hệ thống chặn mọi bước sau
     Trong từng nhóm, màn hình giữ thứ tự dữ liệu ban đầu. */
  function managerRosterRank(role, p) {
    var stage = managerStage(p.now);
    if (stage === 'self') {
      if (p.stopped) return 6;
      if (p.resignFrom) return 5;
      if (p.maternity) return 2;
      return p.self ? 1 : 0;
    }
    if (p.stopped) return 40;
    if (managerActionable(role, p)) return pendingOrder(role, p);
    if (p.published || roleDone(stage, p)) return 30;
    if (managerReviewState(stage, p).pending) return 10 + pendingOrder(stage, p);
    return roleDone(role, p) ? 30 : 20;
  }
  /* Dòng đếm trên danh sách M-05 (góp ý UT E8, chị chốt 16/12/2026): vai đang xem còn bao nhiêu người cần đánh giá. Đếm trên cả danh sách của vai, không
     theo bộ lọc. Riêng QLTT thấy thêm số đang chờ nhân viên (QLTT là người nhắc trực tiếp) và số không đánh giá; QL cấp 2, HOD chỉ thấy việc của mình,
     chưa tới lượt thì không có dòng nào. Người đã đánh giá xong không hiện. Nhóm bằng 0 thì bỏ. */
  function managerCounts(role, list, lang) {
    var en = lang === 'en', out = [];
    function add(key, vi, enText, test, tip) {
      var n = list.filter(test).length;
      if (n) out.push({ key: key, n: n, label: en ? enText : vi, tip: tip ? (en ? tip[1] : tip[0]) : '' });
    }
    function is(key) { return function (p) { return status(p, 'vi').key === key; }; }
    // Ghi rõ vai cần đánh giá (chị chốt 21/12/2026): `cần QLTT đánh giá`, `cần QL cấp 2 đánh giá`, `cần HOD đánh giá`
    var who = { lm: ['QLTT', 'line manager'], lm2: ['QL cấp 2', 'second-level manager'], hod: ['HOD', 'HOD'] }[role] || ['', ''];
    add('todo', 'cần ' + who[0] + ' đánh giá', 'for the ' + who[1] + ' to review', function (p) { return managerActionable(role, p); });
    if (role === 'lm') {
      add('need-self', 'NV chưa tự đánh giá', 'not self-assessed yet', is('need-self'));
      add('late-self', 'NV chưa tự đánh giá', 'not self-assessed yet', is('late-self'));
      // `NV dừng quy trình`, rê chuột xem vì sao dừng và dừng trên hệ thống (chị chốt 21/12/2026)
      add('stopped', 'NV dừng quy trình', 'stopped', is('stopped'),
        ['Nhân viên không có Tự đánh giá và Quản lý trực tiếp không đánh giá trước hạn chót, nên quy trình Đánh giá cuối năm của các nhân viên này đã dừng trên hệ thống.',
         'No self assessment and no line manager review by the deadline, so the year-end review of these employees has stopped in the system.']);
    }
    return out;
  }
  /* Màu trạng thái trên danh sách M-05 (góp ý UT E4, chị chốt 16/12/2026). Một nhãn chỉ có một màu trong cùng một danh sách, đọc theo chữ:
       incomplete (hồng): `Chờ [đúng vai đang xem]`, vai đó làm được ngay (managerActionable). Người vừa là QLTT vừa là LM2 xem từng vai ở
                          Direct reports / Indirect reports nên mỗi vai thấy hồng đúng việc của vai đó
       completed (xanh):  NV hoặc cấp quản lý `đã` đánh giá, đã công bố kết quả
       waiting (vàng):    `Chưa tự đánh giá`, `Chờ` người khác, chờ công bố
       pending (xám):     không ai phải làm gì: Chưa mở, Không bắt buộc Tự đánh giá, Không đánh giá */
  // Nhân viên chưa tự đánh giá (trong hạn hoặc đang được nhắc nộp bổ sung) cũng xám (chị chốt 21/12/2026)
  var TONE_IDLE = ['none', 'out', 'resigned', 'stopped', 'not-open', 'self-optional', 'need-self', 'late-self'];
  function managerStatusTone(role, p) {
    var key = status(p, 'vi').key;
    if (TONE_IDLE.indexOf(key) >= 0) return 'pending';
    if (key === 'published' || DONE_STAGE[key]) return 'completed';
    return managerActionable(role, p) ? 'incomplete' : 'waiting';
  }

  /* ── Nhãn trên hai tab đánh giá, dùng chung cho E-05, M-05, M-06 (§18.4, chốt 30/09/2026) ──
     Nhãn nói GIAI ĐOẠN của kỳ, giống nhau cho mọi người và mọi vai tại cùng một ngày; việc riêng của
     từng hồ sơ nằm trong nội dung tab. past = true thì nhãn xám (`.yer-past-cycle-label`), false thì xanh.
     cycle: 'yer' | 'myr'. empId: hồ sơ đang mở, để biết tab Giữa năm có phải dữ liệu lịch sử của use case
     demo hay không (MYR-SPEC §2a); danh sách không truyền empId. */
  var PHASE_LABEL = {
    'not-open': ['Chưa mở', 'Not open yet'],
    'active':   ['Cần hoàn tất', 'To complete'],
    'done':     ['Đã hoàn tất', 'Completed']
  };
  function cycleTabLabel(cycle, now, lang, empId) {
    now = now || today();
    function t(pair) { return lang === 'en' ? pair[1] : pair[0]; }
    if (cycle === 'yer') {
      var phase = yerPhase(now);
      return { text: t(PHASE_LABEL[phase]), past: phase !== 'active' };
    }
    /* Chốt lại 04/10/2026: nhãn tab Giữa năm chỉ theo ngày. Kỳ cuối năm đã mở thì kỳ giữa năm luôn `Đã hoàn tất` màu xám,
       mọi người, mọi vai, có hay không có use case trên thanh demo; trước đó là `Đang hoạt động`. */
    if (cmp(now, step('self').from) < 0) return { text: t(['Đang hoạt động', 'Active']), past: false };
    return { text: t(PHASE_LABEL.done), past: true };
  }

  /* ── Quyền của Nhân viên với bản tự đánh giá (§5, §8) ────
     mode: 'draft'     chưa gửi, còn hạn: nhập và lưu nháp được
           'submitted' đã gửi, còn hạn: mở lại để chỉnh sửa được
           'editing'   đã gửi rồi mở lại, còn hạn: bản đã gửi vẫn giữ tới khi gửi lại
           'locked'    đã gửi, hết hạn (gồm bản nộp bổ sung, chỉ gửi một lần): chỉ xem
           'late'      chưa gửi, quá hạn và còn trong bốn lần nhắc: nhập, lưu nháp, gửi một lần ngay trên màn (§27.1)
           'closed'    chưa gửi, hết hạn và hết các lần nhắc
           'none'      không thuộc kỳ hoặc đã nghỉ việc
     Thiếu mục tiêu vẫn nhập và lưu nháp được, chỉ không gửi được (submitBlock). */
  function selfAssessmentState(p) {
    var deadline = step('self').to;
    function out(mode, canEdit, canSubmit, canReopen, block) {
      return { mode: mode, canEdit: canEdit, canSubmit: canSubmit, canReopen: canReopen,
        submitBlock: block || null, deadline: deadline };
    }
    if (!p || p.resigned || p.eligibility.reason === 'late-onboard') return out('none', false, false, false);
    var open = stepState('self', p.now) === 'open';
    var block = p.eligibility.reason === 'missing-goal' ? 'missing-goal' : null;
    if (p.self) {
      if (p.selfEditing) return out('editing', true, !block, false, block);
      // Bản nộp bổ sung gửi sau hạn nên không bao giờ mở lại được: chỉ gửi một lần (§27.1)
      return out(open ? 'submitted' : 'locked', false, false, open);
    }
    /* Quá hạn, còn trong bốn lần nhắc (§27.1, chốt 07/10/2026): nhân viên làm Tự đánh giá ngay trên màn, không có bước xác nhận
       đã đọc. Thiếu mục tiêu đã duyệt thì vẫn lưu nháp, không gửi được. Thai sản không vào. */
    if (!open && p.lateWindowOpen && !p.maternity && p.lateRound) {
      return out('late', true, !block, false, block);
    }
    if (!open) return out('closed', false, false, false);
    return out('draft', true, !block, false, block);
  }

  /* Khác nhau giữa hai bản tự đánh giá, để ghi lịch sử chỉnh sửa. Màn hình tự dựng câu chữ. */
  /* ── Lịch sử chỉnh sửa, chung cho bốn vai (§8.2, góp ý UT H1, chị chốt 16/12/2026) ──
     historyRows: so hai bản { goalScores, howScores, comments, overall }, trả các dòng có thay đổi { kind: 'score' | 'comment', name, before, after }, đủ nội dung cũ và mới.
     Nhận xét duy nhất của QL cấp 2, HOD thì name rỗng.
     historyVersions(who, p, lang): các lần gửi / lưu, cũ → mới: { no, at, time, by, prev (người đánh giá cũ), current, score, comment, rows, expired }.
     rows = null ở lần đầu (không có gì để so). Nhân viên, QLTT: mỗi lần gửi lại ghi cả bản trước và bản sau (`before`, `after`); QL cấp 2, HOD chỉ có
     điểm toàn diện và một nhận xét nên so thẳng với lần lưu trước. */
  function historyRows(before, after, p, lang) {
    var en = lang === 'en', b = before || {}, a = after || {}, rows = [];
    function txt(v) { return v == null ? '' : String(v).trim(); }
    function add(kind, vi, enName, x, y) { if (txt(x) !== txt(y)) rows.push({ kind: kind, name: en ? enName : vi, before: txt(x), after: txt(y) }); }
    var bo = b.overall || {}, ao = a.overall || {};
    add('score', 'Điểm toàn diện', 'Overall rating', bo.score, ao.score);
    var goals = (p.goals || []).concat((p.emp && p.emp.goals) || []), seen = {};
    goals.forEach(function (g) {
      if (seen[g.id]) return; seen[g.id] = true;
      add('score', g.title, g.title, (b.goalScores || {})[g.id], (a.goalScores || {})[g.id]);
    });
    (window.PMS_CORE_VALUES || []).forEach(function (v, i) { add('score', v.vi, v.en, (b.howScores || {})[i], (a.howScores || {})[i]); });
    [['what', 'Mục tiêu công việc', 'Work goals'], ['dev', 'Mục tiêu phát triển', 'Development goals'], ['how', 'Mục tiêu hành vi', 'Behavioral goals']].forEach(function (t) {
      add('comment', t[1], t[2], (b.comments || {})[t[0]], (a.comments || {})[t[0]]);
    });
    var single = !b.comments && !a.comments;
    add('comment', single ? '' : 'Đánh giá toàn diện', single ? '' : 'Overall assessment', bo.comment, ao.comment);
    return rows;
  }
  function historyVersions(who, p, lang) {
    var log = (who === 'nv' ? p.selfLog : who === 'lm' ? p.lmLog : who === 'lm2' ? p.lm2Log : p.hodLog) || [];
    var out = [], cur = who === 'nv' ? null : actors(p)[who] || {};
    log.forEach(function (it) {
      if (who === 'nv' && it.type !== 'submit' && it.type !== 'resubmit') {
        if (it.type === 'expired' && out.length) out[out.length - 1].expired = it;
        return;
      }
      var last = out[out.length - 1];
      var v = { no: out.length + 1, at: it.at, time: it.time || null, by: it.by || null, score: who === 'nv' ? it.overall : it.score, comment: it.comment || '', rows: null };
      if (it.after) { v.score = (it.after.overall || {}).score; }
      if (last && (who === 'nv' || who === 'lm') && !it.after) v.rows = null; // không có bản trước và bản sau để so
      else if (last) v.rows = who === 'nv' || who === 'lm' ? historyRows(it.before, it.after, p, lang)
        : historyRows({ overall: last }, { overall: v }, p, lang);
      v.voided = it.voided || null;
      v.prev = !!(cur && it.by && it.by.login && it.by.login !== cur.login);
      out.push(v);
    });
    if (out.length && !out[out.length - 1].voided) out[out.length - 1].current = true;
    return out;
  }

  /* ── Giai đoạn của kỳ cuối năm, dùng cho nhãn tab của Nhân viên (§18.4) ──
     Nhãn tab nói kỳ đang ở giai đoạn nào, không đổi theo trạng thái của từng người. */
  function yerPhase(now) {
    now = now || today();
    if (cmp(now, step('self').from) < 0) return 'not-open';
    if (cmp(now, step('publish').from) >= 0) return 'done';
    return 'active';
  }

  /* Mục tiêu nhân viên còn phải thiết lập, cho nhãn tab Mục tiêu. Quá hạn Tự đánh giá thì nhân viên vẫn bổ sung mục tiêu ở
     tab Danh sách mục tiêu tới hết bốn lần nhắc, rồi tới hết hạn QLTT (§27.1, §27.4, theo noti 16/12/2026). */
  function goalAction(p) {
    if (!p || p.eligibility.reason !== 'missing-goal' || p.self) return null;
    if (stepState('self', p.now) === 'closed' && !(p.lateWindowOpen && !p.maternity) && !needGoalsForLm(p)) return null;
    // Mục tiêu đang chờ duyệt tính như chưa có (chị chốt 16/12/2026), cùng cách hiểu với dải nhắc đầu tab Mục tiêu
    var need = { what: !!p.eligibility.missingWhat, dev: !!p.eligibility.missingDev };
    return need.what || need.dev ? need : null;
  }

  /* Loại mục tiêu tối thiểu còn thiếu (chị chốt 21/12/2026): mục tiêu đang chờ duyệt cũng tính là chưa hợp lệ, nên box không tách
     `chưa gửi` với `đang chờ duyệt`, chỉ nói một câu `đang thiếu …` cho mọi trường hợp (thiếu, chờ duyệt, vừa thiếu vừa chờ duyệt). */
  function missingGoalTypes(p) {
    if (!p || p.eligibility.reason !== 'missing-goal') return [];
    return [['what', p.eligibility.missingWhat], ['dev', p.eligibility.missingDev]].filter(function (t) { return t[1]; }).map(function (t) { return t[0]; });
  }

  /* ── Quyền xem điểm theo vai trò ────────────────────────── */
  // level: 'self' | 'lmGoals' | 'lmOverall' | 'lm2' | 'hod' | 'final'
  function canSee(role, level, p) {
    if (role === 'nv') {
      if (level === 'lmOverall' || level === 'lm2' || level === 'hod') return false;
      if (level === 'final') return !!(p && p.published);
      return true;
    }
    if (role === 'tr' || role === 'hrd') {
      return level === 'lmOverall' || level === 'lm2' || level === 'hod' || level === 'final';
    }
    return true; // lm, lm2, hod, hrbp, lod
  }

  function scaleItem(v) {
    var base = Math.floor(v);
    return (window.PMS_RATING_SCALE || []).filter(function (s) { return s.v === base; })[0] || null;
  }
  function scoreLabel(v, lang) {
    if (v == null) return '';
    var isHalf = Math.abs(v % 1) > 0;
    var lo = scaleItem(Math.floor(v)), hi = scaleItem(Math.floor(v) + 1);
    if (!isHalf) return lo ? (lang === 'en' ? lo.en : lo.vi) : '';
    if (!lo || !hi) return '';
    // File đề xuất ghi rõ: 1.5 = giữa mức 1 - Không đạt yêu cầu và 2 - Hoàn thành một phần.
    // Gọi đủ tên hai mức chính chứ không rút gọn còn con số.
    return lang === 'en'
      ? 'Between ' + lo.v + ' - ' + lo.en + ' and ' + hi.v + ' - ' + hi.en
      : 'Giữa mức ' + lo.v + ' - ' + lo.vi + ' và ' + hi.v + ' - ' + hi.vi;
  }
  function scoreDefinition(v, lang) {
    if (v == null) return '';
    var isHalf = Math.abs(v % 1) > 0;
    var lo = scaleItem(Math.floor(v)), hi = scaleItem(Math.floor(v) + 1);
    if (!isHalf) return lo ? (lang === 'en' ? lo.den : lo.dvi) : '';
    if (!lo || !hi) return '';
    // Nguyên văn ví dụ trong file đề xuất cho mức 3.5, áp cho mọi mức lẻ.
    return lang === 'en'
      ? 'The employee performance exceeds the criteria of level ' + lo.v + ' - ' + lo.en +
        ' and does not yet fully meet the criteria required for level ' + hi.v + ' - ' + hi.en + '.'
      : 'Hiệu quả công việc của nhân viên đã vượt trên các tiêu chí của mức ' + lo.v + ' - ' + lo.vi +
        ' và chưa đạt trọn vẹn các tiêu chí cần thiết của mức ' + hi.v + ' - ' + hi.vi + '.';
  }

  /* Tách định nghĩa mức điểm thành hai đoạn cho dễ đọc: đoạn đầu nói về kỳ vọng
     hiệu quả công việc, đoạn sau nói về Giá trị cốt lõi. Mức 1 không nhắc tới giá trị
     cốt lõi nên chỉ có một đoạn. */
  function splitDefinition(text, lang) {
    var marker = lang === 'en' ? /core values?/i : /gi\u00e1 tr\u1ecb c\u1ed1t l\u00f5i/i;
    var parts = String(text || '').split(/(?<=\.)\s+/);
    var at = -1;
    parts.forEach(function (sentence, k) { if (at < 0 && marker.test(sentence)) at = k; });
    if (at < 0) return [String(text || '')];
    var head = parts.slice(0, at).join(' ').trim();
    var tail = parts.slice(at).join(' ').trim();
    return head ? [head, tail] : [tail];
  }

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  // Bản HTML của định nghĩa: in đậm phần tham chiếu tới mức điểm
  function scoreDefinitionHtml(v, lang) {
    if (v == null) return '';
    var isHalf = Math.abs(v % 1) > 0;
    if (!isHalf) {
      return splitDefinition(scoreDefinition(v, lang), lang)
        .map(function (para) { return '<p>' + escHtml(para) + '</p>'; }).join('');
    }
    var lo = scaleItem(Math.floor(v)), hi = scaleItem(Math.floor(v) + 1);
    if (!lo || !hi) return '';
    function ref(item) {
      // chữ "mức" / "level" để thường, chỉ in đậm số điểm và tên mức
      return (lang === 'en' ? 'level ' : 'mức ') + '<strong>' + item.v + ' - ' +
        escHtml(lang === 'en' ? item.en : item.vi) + '</strong>';
    }
    return lang === 'en'
      ? 'The employee performance exceeds the criteria of ' + ref(lo) +
        ' and does not yet fully meet the criteria required for ' + ref(hi) + '.'
      : 'Hiệu quả công việc của nhân viên đã vượt trên các tiêu chí của ' + ref(lo) +
        ' và chưa đạt trọn vẹn các tiêu chí cần thiết của ' + ref(hi) + '.';
  }

  /* ── Danh sách theo vai trò ─────────────────────────────── */
  function roster(role, opts) {
    opts = opts || {};
    var now = opts.now || today();
    // Nhân viên demo của rule thay đổi mục tiêu (§8.4) chỉ có trong danh sách khi đang mở nhóm tình huống đó, để danh sách cũ không đổi
    var sc = demoScenario(), change = !!(sc && /-change$/.test(sc.sub || ''));
    var out = (window.PMS_EMPLOYEES || []).filter(function (e) { return change || !e.goalChangeDemo; })
      .map(function (e) { return profile(e.id, now); }).filter(Boolean);
    out = out.filter(function (p) { return p.eligibility.reason !== 'late-onboard'; });
    if (!opts.showResigned) out = out.filter(function (p) { return !p.resigned; });
    // Cùng phạm vi đã dùng ở danh sách Mid-Year: mỗi vai chỉ nhận roster thuộc
    // reporting scope của chính họ; màn hình không tải toàn công ty rồi mới giả lập lọc.
    var scopeLevel = role === 'lm' ? 'lm1' : role === 'lm2' ? 'lm2' : role === 'hod' ? 'hod' : null;
    if (scopeLevel) out = out.filter(function (p) { return p.emp.lvl === scopeLevel; });
    return out;
  }

  function completion(list) {
    // ENH-E01 (YER-SPEC §30): NV đã có ngày nghỉ việc KHÔNG tính vào mẫu số, kể cả
    // khi chưa tới ngày hiệu lực — vì hệ thống cũng không nhắc Quản lý về nhóm này.
    // "Không đánh giá" thì vẫn nằm ở mẫu số (§5).
    var pool = list.filter(function (p) { return !p.resigned && !p.resignFrom; });
    var done = pool.filter(function (p) { return !!p.lm; }).length;
    return { done: done, total: pool.length, pct: pool.length ? Math.round(done * 100 / pool.length) : 0 };
  }

  /* ── Người thực hiện từng bước của một hồ sơ ──
     Màn hình không tự ghép tên người, để ba màn không nói hai chuyện khác nhau.
     Bước `publish` không có người thực hiện hiển thị (trả về null). */
  /* ── Đổi người đánh giá (PIC) trong kỳ (§13.3, chị chốt 15/12/2026) ──
     HRBP đổi PIC của QLTT, QL cấp 2 hoặc HOD. Kết quả người cũ đã gửi giữ nguyên, tính là vai đã đánh giá; người mới xem và sửa
     được (ghi đè) trong timeline của vai. Mỗi bản lưu ghi `by` (người lưu). scorer: người đã chấm điểm đang có của vai.
     prevPicScorer: người cũ nếu điểm đang có là của người cũ (người mới chưa lưu lại), để màn ghi `(domain)` và `bởi ... trước`. */
  /* Dòng bộ phận dưới tên nhân viên (E7, chị chốt 16/12/2026): `Div - Dept - Team` viết tắt theo PMS_ORG_SHORT, không ghi vị trí;
     bản đầy đủ kèm vị trí để ở tooltip. */
  function orgShort(emp) {
    var m = window.PMS_ORG_SHORT || {};
    return [emp.div, emp.dept, emp.team].filter(Boolean).map(function (n) { return m[n] || n; }).join(' - ');
  }
  function orgFull(emp) { return [emp.div, emp.dept, emp.team, emp.pos].filter(Boolean).join(' - '); }
  function levelView(p, role) { return role === 'lm' ? p.lm : role === 'lm2' ? p.lm2 : p.hod; }
  function scorer(p, role) {
    var v = p && levelView(p, role);
    if (!v) return null;
    return v.by || actors(p)[role] || null;
  }
  function prevPicScorer(p, role) {
    var c = p && p.picChanges && p.picChanges[role];
    var v = p && levelView(p, role);
    if (!c || !v || !v.by || !c.from) return null;
    return v.by.login === c.from.login ? c.from : null;
  }
  /* Nhận xét đang có là của người cũ: người mới chưa lưu gì, hoặc mới chỉ đổi điểm trên bảng (bản lưu giữ `commentBy`). */
  function prevPicCommenter(p, role) {
    var v = p && levelView(p, role);
    if (!v) return null;
    if (v.commentBy) return v.comment ? v.commentBy : null;
    return role === 'lm' || v.comment ? prevPicScorer(p, role) : null;
  }
  // Tên gọi người đánh giá cũ, một cách gọi cho mọi màn (chị chốt 16/12/2026: `QLTT cũ`, thay `Quản lý trước`)
  var PREV_PIC = { lm: ['Quản lý trực tiếp cũ', 'the previous line manager'], lm2: ['QL cấp 2 cũ', 'the previous second-level manager'], hod: ['HOD cũ', 'the previous HOD'] };
  function prevPicName(role, lang) { return PREV_PIC[role][lang === 'en' ? 1 : 0]; }
  // Rê chuột vào domain người cũ trên bảng: domain đã hiện ngay đó nên không nhắc lại tên (chị chốt 16/12/2026). Chữ thô, màn tự escape
  function prevPicTip(p, role, lang) {
    var who = prevPicScorer(p, role);
    if (!who) return '';
    return lang === 'en' ? 'This rating is from ' + prevPicName(role, lang) + ' of this employee' : 'Đây là điểm của ' + prevPicName(role, lang) + ' của nhân viên';
  }
  /* Câu cho người mới khi mở bản có nội dung của người cũ (popup M-05, box chỉnh sửa M-06): nói đúng phần nào là của người cũ, và sửa được. */
  function prevPicNote(p, role, lang, canEdit) {
    var s = prevPicScorer(p, role), c = prevPicCommenter(p, role), who = s || c;
    if (!who) return '';
    var name = prevPicName(role, lang) + ' (' + who.login + ')';
    if (lang === 'en') return (s && c ? 'The rating and comment below are' : s ? 'The rating below is' : 'The comment below is') + ' from ' + name + '.' +
      (canEdit ? ' You can keep or edit ' + (s && c ? 'them.' : 'it.') : '');
    return (s && c ? 'Điểm và nhận xét dưới đây' : s ? 'Điểm dưới đây' : 'Nhận xét dưới đây') + ' là của ' + name + '.' + (canEdit ? ' Bạn có thể giữ nguyên hoặc sửa lại.' : '');
  }

  /* QLTT và QL cấp 2 là một người (§6, chị chốt 15/12/2026): so domain của hai vai trên hồ sơ nhân viên. */
  function sameLmLm2(emp) {
    return !!(emp && emp.mgr && emp.mgr2 && emp.mgr.login && emp.mgr.login === emp.mgr2.login);
  }

  function actors(p) {
    var D = window.PMS_YER_ACTORS || {};
    if (!p) return {};
    var pc = p.picChanges || {};
    // Đã đổi PIC thì người phụ trách vai là người mới (§13.3)
    return {
      self: { name: p.emp.name, login: p.emp.login, ini: p.emp.ini },
      lm: (pc.lm && pc.lm.to) || p.emp.mgr || D.lm || null,
      lm2: (pc.lm2 && pc.lm2.to) || p.emp.mgr2 || D.lm2 || null,
      hod: (pc.hod && pc.hod.to) || D.hod || null,
      tr: D.tr || null,
      hrd: D.hrd || null,
      publish: null
    };
  }

  /* MYR-SPEC §2a: màn MYR và màn YER dựng ở hai thời điểm khác nhau.
     Tab Giữa năm chỉ hiển thị như dữ liệu lịch sử của kỳ cuối năm khi người xem
     đang ở đúng một use case chọn từ thanh Chế độ demo, và use case đó là của
     chính nhân viên đang mở. Còn lại tab Giữa năm hiển thị bình thường, độc lập.
     Use case lấy từ ?scenario= trên URL (deep link) hoặc từ phiên (thanh demo ghi). */
  function demoScenario() {
    var id = null;
    try { id = new URLSearchParams(window.location.search).get('scenario'); } catch (e) {}
    var s = window.PMSStore && window.PMSStore.session();
    if (!id && s) id = s.scenario || null;
    if (!id) return null;
    return (window.PMS_YER_SCENARIOS || []).filter(function (x) { return x.id === id; })[0] || null;
  }
  function myrAsHistory(empId) {
    var sc = demoScenario();
    if (!sc) return false;
    return !empId || sc.emp === empId;
  }

  window.PMSYer = {
    TL: TL,
    demoScenario: demoScenario,
    myrAsHistory: myrAsHistory,
    actors: actors,
    today: today,
    fmt: fmt,
    atText: atText,
    dueText: dueText,
    selfSentText: selfSentText,
    addDays: addDays,
    cmp: cmp,
    step: step,
    stepState: stepState,
    stepDueText: stepDueText,
    lateSubmissionDeadline: lateSubmissionDeadline,
    lateDays: lateDays,
    lateTagText: lateTagText,
    lateTagTip: lateTagTip,
    lateRounds: lateRounds,
    lmDeadline: lmDeadline,
    lateWindowFitsLm: lateWindowFitsLm,
    lateRound: lateRound,
    lateText: lateText,
    lateTextHtml: lateTextHtml,
    isWorkingDay: isWorkingDay,
    addWorkingDays: addWorkingDays,
    workingDaysBetween: workingDaysBetween,
    lateWindowOpen: lateWindowOpen,
    currentStep: currentStep,
    profile: profile,
    status: status,
    nextStep: nextStep,
    waitingTitle: waitingTitle,
    doneStage: doneStage,
    doneTitle: doneTitle,
    doneUntil: doneUntil,
    boxTone: boxTone,
    sameLmLm2: sameLmLm2,
    scorer: scorer,
    orgShort: orgShort,
    orgFull: orgFull,
    prevPicScorer: prevPicScorer,
    prevPicName: prevPicName,
    prevPicTip: prevPicTip,
    prevPicNote: prevPicNote,
    cyclePhase: cyclePhase,
    managerReviewState: managerReviewState,
    cycleTabLabel: cycleTabLabel,
    managerEditWindow: managerEditWindow,
    calibrationState: calibrationState,
    nextManagerLog: nextManagerLog,
    lateMeasure: lateMeasure,
    reviewGoals: reviewGoals,
    goalsAt: goalsAt,
    lateCase: lateCase,
    goalRecallLocked: goalRecallLocked,
    goalTabFromData: goalTabFromData,
    goalsLocked: goalsLocked,
    goalsNotRated: goalsNotRated,
    recallImpact: recallImpact,
    pendingGoals: pendingGoals,
    missingGoalTypes: missingGoalTypes,
    canAddGoals: canAddGoals,
    overRatingCap: overRatingCap,
    lateMeasureText: lateMeasureText,
    lateMeasureHtml: lateMeasureHtml,
    lateMeasureOnlyHtml: lateMeasureOnlyHtml,
    lateChip: lateChip,
    needGoalsForLm: needGoalsForLm,
    neverSubmitted: neverSubmitted,
    lateReviewFrom: lateReviewFrom,
    lateIfNowHtml: lateIfNowHtml,
    lateIfNotHtml: lateIfNotHtml,
    lateCapNotice: lateCapNotice,
    lateCapNoticeHtml: lateCapNoticeHtml,
    lateCapShortHtml: lateCapShortHtml,
    lateWaiting: lateWaiting,
    ratingCapText: ratingCapText,
    managerRosterRank: managerRosterRank,
    managerStage: managerStage,
    managerActionable: managerActionable,
    managerStatusTone: managerStatusTone,
    managerCounts: managerCounts,
    selfAssessmentState: selfAssessmentState,
    historyRows: historyRows,
    historyVersions: historyVersions,
    yerPhase: yerPhase,
    goalAction: goalAction,
    canSee: canSee,
    roster: roster,
    completion: completion,
    scoreLabel: scoreLabel,
    scoreDefinition: scoreDefinition,
    scoreDefinitionHtml: scoreDefinitionHtml,
    splitDefinition: splitDefinition,
    scaleItem: scaleItem,
    DEFAULT_DATE: DEFAULT_DATE
  };
})();
