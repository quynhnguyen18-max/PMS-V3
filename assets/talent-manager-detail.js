/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - TX-06: tab Đánh giá cuối kỳ/ Final review (chỉ vai Quản lý: QLTT, QL2, HOD)
   Bố cục (chị góp ý 13/12/2026, sửa 17/12/2026): một box trạng thái (PMSTalent.statusBox) kèm hướng dẫn theo vai, rồi
     1. Đánh giá Performance: 3 nhóm mục tiêu + thẻ Đánh giá toàn diện bốn ô (như M-06)
     2. Đánh giá Potential: bảng hai tiêu chí (QLTT chọn mức, định nghĩa hiện ngay cạnh), thẻ Overall Potential ba ô theo vai
        (QLTT tự tính theo ma trận, QL2 và HOD chọn thẳng), mỗi vai một nhận xét chung
     3. Kết quả tốt nghiệp ba ô theo vai: tự tính theo ma trận, chọn lại được, lý do lựa chọn kết quả
   Tab Danh sách mục tiêu dựng từ mục tiêu của trainee. Luật ở assets/talent-model.js. Spec: TALENT-SPEC §9
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var T, U, X;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function el(id) { return document.getElementById(id); }
  function plain(html) { var d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent.trim(); }

  var params = new URLSearchParams(location.search);
  var ses, tid, role, editing = false, draft = null, lastGrad;

  var ROLE_FULL = { lm: 'Quản lý trực tiếp', lm2: 'Quản lý cấp 2', hod: 'HOD' };
  var LEVEL_ICON = { lm: 'bx-user-check', lm2: 'bx-sitemap', hod: 'bx-buildings' };
  var TYPE = {
    what: { icon: 'bx-target-lock', name: 'Mục tiêu công việc' },
    dev: { icon: 'bx-trending-up', name: 'Mục tiêu phát triển' },
    how: { icon: 'bx-heart', name: 'Mục tiêu hành vi (Giá trị cốt lõi)' }
  };
  var PRIO = { h: 'Cao', m: 'Trung bình', l: 'Thấp' };

  function prof() { return T.profile(tid, ses.date); }
  function who(level, p) { return T.manager(p.t[level]) || {}; }
  // Đầu ô của từng cấp chỉ ghi domain, mọi cấp cùng một kiểu (chị chốt 13/12/2026)
  function whoText(level, p) { var m = who(level, p); return m.login || m.name || ''; }
  function submitted(p) { return !!p[role]; }
  function formOpen(p) { return T.canEdit(role, p) && (!submitted(p) || editing); }
  function at18(iso) { return '18:00 ngày ' + T.fmt(iso); }

  /* Bản nháp của vai đang xem: bản lưu nháp, hoặc bản đã gửi khi bấm Chỉnh sửa */
  function loadDraft(p) {
    var saved = T.draftOf(tid, role);
    if (saved) return JSON.parse(JSON.stringify(saved));
    if (p[role]) return JSON.parse(JSON.stringify(p[role]));
    return { goalScores: {}, howScores: [], comments: {} };
  }
  function current(p) { return formOpen(p) ? draft : (p[role] || {}); }

  /* ── ô nhập dùng chung ─────────────────────────────────── */
  function req() { return '<span class="yer-req" aria-hidden="true">*</span>'; }
  function editor(key, placeholder, value, readonly, max) {
    max = max || 1000;
    if (readonly) {
      return '<div class="ev-editor-wrap yer-ed-ro"><div class="ev-content">' +
        (plain(value) ? esc(plain(value)) : '<span class="yer-ed-empty">—</span>') + '</div></div>';
    }
    return '<div class="ev-editor-wrap" data-miss="' + esc(key) + '"><div class="ev-toolbar" onmousedown="event.preventDefault()">' +
        '<button class="ev-tb-btn" type="button" onclick="edCmd(\'bold\')" title="Bold"><span style="font-weight:700;font-size:12px">B</span></button>' +
        '<button class="ev-tb-btn" type="button" onclick="edCmd(\'italic\')" title="Italic"><span style="font-style:italic;font-size:12px">I</span></button>' +
        '<button class="ev-tb-btn" type="button" onclick="edCmd(\'underline\')" title="Underline"><span style="text-decoration:underline;font-size:12px">U</span></button>' +
        '<span class="ev-tb-sep"></span>' +
        '<button class="ev-tb-btn" type="button" onclick="edCmd(\'insertUnorderedList\')" title="List"><i class="bx bx-list-ul" style="font-size:14px"></i></button></div>' +
      '<div class="ev-content" contenteditable="true" data-ed="' + esc(key) + '" data-placeholder="' + esc(placeholder) + '">' + (value || '') + '</div></div>' +
      '<div class="char-ct" data-ct="' + esc(key) + '">' + plain(value).length + ' / ' + max + '</div>';
  }
  function ratingSlot(key, value, opts) {
    opts = opts || {};
    return '<div data-rt="' + esc(key) + '" data-val="' + (value == null ? '' : value) + '"' +
      (opts.half ? ' data-half="1"' : '') + (opts.readonly ? ' data-ro="1"' : '') + (opts.def ? ' data-def="' + esc(opts.def) + '"' : '') +
      (opts.miss ? ' data-miss="' + esc(opts.miss) + '"' : '') + '></div>';
  }

  /* ── banner xanh hai tầng (box xanh đầu tab) ──────────── */
  // Kết quả tốt nghiệp dạng chữ đậm như cột kết quả ở danh sách TX-05: xanh khi Pass, xám khi Not pass
  function gradText(key) {
    if (!key) return '<span class="rt-empty">—</span>';
    return X.gradText(key);
  }
  // Trong banner xanh, kết quả là chữ đậm màu chữ chính, không thêm chip xanh (chị góp ý 13/12/2026)
  function resultLine(r) {
    if (!r || !r.grad) return '<span class="sb-score-val">—</span>';
    return '<span class="tx-sb-res"><span class="tx-sb-grad"><strong>' + esc(T.GRAD[r.grad].label) + '</strong>' + X.gradMark(r) + '</span>' +
      '<span class="tx-sb-meta">Perf. ' + esc(r.perf) + ' - Pot. ' + esc(T.LEVEL_LABEL[r.pot]) + '</span></span>';
  }
  /* Tầng kết quả của box trạng thái: điểm NV tự đánh giá và kết quả của ba cấp. Không có cụm Kết quả cuối cùng riêng (chị bỏ 17/12/2026):
     ghi `(kết quả cuối cùng)` ở HOD; đã công bố mà HOD không đánh giá thì ghi ở cấp cao nhất đã đánh giá (p.finalLevel). */
  function bannerRight(p) {
    var selfScore = p.self && p.self.overall ? p.self.overall.score : null;
    var mine = T.resultOf(p[role]);
    var finalLv = p.published && p.finalLevel ? p.finalLevel : 'hod';
    var canReopen = submitted(p) && T.canEdit(role, p) && !editing;
    return '<div class="sb-score-wrap tx-sb-wrap">' +
        '<div class="sb-score-group"><span class="sb-score-lbl">Điểm NV tự đánh giá</span>' +
          '<span class="sb-score-val">' + (selfScore == null ? '—' : esc(selfScore)) + '</span></div>' +
        // Mọi vai thấy đủ kết quả của cả ba cấp QLTT, QL2, HOD theo cùng một thứ tự (chị góp ý 13/12/2026), như thẻ Đánh giá toàn diện
        T.ROLES.map(function (lv) {
          return '<div class="sb-score-group"><span class="sb-score-lbl">Kết quả của ' + esc(T.ROLE_SHORT[lv]) + (lv === finalLv ? ' (kết quả cuối cùng)' : '') + '</span>' +
            resultLine(lv === role ? mine : T.resultOf(p[lv])) + '</div>';
        }).join('') +
      '</div>' +
      // Nút Chỉnh sửa và icon Lịch sử chỉnh sửa như M-06 YER (chị góp ý 18/12/2026): vai nào xem lịch sử của vai đó
      ((canReopen || hasLog(p)) ? '<div class="sb-actions">' + (canReopen ? '<button class="btn btn-default btn-sm" type="button" id="tx-edit">' +
        '<i class="bx bx-edit-alt"></i>Chỉnh sửa</button>' : '') + (hasLog(p) ? U.historyBtn('tx-history', 'Lịch sử chỉnh sửa') : '') + '</div>' : '');
  }
  // Mốc giờ trong câu in đậm cả cụm, như M-06 YER
  function boldDue(text) { return esc(text).replace(/18:00 ngày \d{2}\/\d{2}\/\d{4}/g, '<strong>$&</strong>'); }
  function jump(id, text) { return '<a href="#' + id + '" class="yer-note-link" data-jump="' + id + '">' + text + '</a>'; }
  /* Hướng dẫn đánh giá theo vai, chỉ khi tới lượt vai đó (chị chốt 17/12/2026): mọi vai cùng một khuôn câu ngắn, (1) và (2) là phần cần đánh giá,
     rồi kết quả hệ thống tự tính; không liệt kê chi tiết từng phần. QLTT đánh giá cả mục nên liên kết tới tiêu đề mục; QL2, HOD chỉ đánh giá
     Điểm toàn diện và Overall Potential nên liên kết tới đúng thẻ đó. */
  function guideItems() {
    var lm = role === 'lm';
    return [
      // Mọi vai cùng chữ Đánh giá Performance, Đánh giá Potential (chị góp ý 18/12/2026); QL2 cuộn thẳng tới thẻ mình đánh giá
      'Đánh giá tốt nghiệp cho trainee gồm (1) ' + jump(lm ? 'tx-sec-perf' : 'tx-perf-card', 'Đánh giá Performance') +
        ' và (2) ' + jump(lm ? 'tx-sec-pot' : 'tx-pot-card', 'Đánh giá Potential') + '.',
      'Hệ thống tự tính ' + jump('tx-sec-grad', 'Kết quả tốt nghiệp') + ' theo ma trận từ hai phần trên. ' +
        esc(T.ROLE_SAY[role]) + ' có thể chọn kết quả tốt nghiệp khác và ghi lý do.'
    ];
  }
  /* Trainee không Tự đánh giá và còn thiếu mục tiêu (chị duyệt 25/12/2026): việc cần làm theo thứ tự thời gian, Performance và Potential là liên kết
     nổi bật như hướng dẫn đánh giá; hướng dẫn đầy đủ hiện khi QLTT duyệt đủ mục tiêu */
  function goalSteps() {
    return ['QLTT nhắc nhân viên bổ sung mục tiêu và duyệt tại tab <a href="#" class="yer-note-link" data-go-goals="1">Danh sách mục tiêu</a>.',
      'Sau khi duyệt mục tiêu, QLTT ' + jump('tx-sec-perf', 'đánh giá Performance') + ', ' + jump('tx-sec-pot', 'Potential') + ' và gửi kết quả.'];
  }
  function noteList(items) {
    return '<div class="yer-sb-grp"><ul class="yer-note-list"><li>' + items.join('</li><li>') + '</li></ul></div>';
  }
  /* Một box trạng thái duy nhất, như M-06 YER (YER-SPEC §42, chị chốt 17/12/2026): tiêu đề, màu và dòng dưới theo PMSTalent.statusBox.
     Đang chỉnh sửa bản đã gửi thì box vàng nói hạn và các cấp khác đang thấy bản nào, cùng câu với M-06. */
  function hasLog(p) { return role !== 'hod' && T.logOf(p, role).length > 0; }
  /* Popup Lịch sử chỉnh sửa, khung và kiểu của M-06 YER (.yer-log-dialog, .yer-hist): mỗi lần gửi một dòng, lần mới nhất ở trên và mở sẵn,
     ghi các ô đã đổi so với lần trước dạng `cũ → mới` */
  function historyDialog(p) {
    var log = T.logOf(p, role);
    function vals(e) {
      var r = T.resultOf(e) || {};
      var out = [['Điểm toàn diện', r.perf == null ? '' : String(r.perf)]];
      if (role === 'lm') out.push([T.critName('la'), e.la ? T.LEVEL_LABEL[e.la] : ''], [T.critName('asp'), e.asp ? T.LEVEL_LABEL[e.asp] : '']);
      out.push(['Overall Potential', r.pot ? T.LEVEL_LABEL[r.pot] : ''], ['Kết quả tốt nghiệp', r.grad ? T.GRAD[r.grad].label : '']);
      return out;
    }
    function cell(v) { return v === '' ? '—' : esc(v); }
    var items = log.map(function (e, i) {
      var cur = vals(e), prev = i ? vals(log[i - 1]) : null;
      var rows = prev ? cur.filter(function (x, k) { return x[1] !== prev[k][1]; }).map(function (x) {
        var k = cur.indexOf(x);
        return '<div class="yer-hist-r"><span class="yer-hist-nm">' + esc(x[0]) + '</span><span class="yer-hist-sc">' + cell(prev[k][1]) + ' → <strong>' + cell(x[1]) + '</strong></span></div>';
      }) : cur.map(function (x) { return '<div class="yer-hist-ln"><span>' + esc(x[0]) + ':</span> <strong>' + cell(x[1]) + '</strong></div>'; });
      var count = !prev ? 'Lần gửi đầu tiên' : rows.length ? rows.length + ' thay đổi' : 'Không thay đổi điểm';
      var body = rows.length ? (prev ? '<div class="yer-hist-g"><div class="yer-hist-gt">Điểm đã sửa</div>' + rows.join('') + '</div>' : rows.join('')) : '';
      var last = i === log.length - 1;
      return '<details class="yer-hist"' + (last ? ' open' : '') + '><summary><i class="bx bx-chevron-right" aria-hidden="true"></i><strong>Gửi lần ' + (i + 1) +
        ' - ' + T.atText(e).replace(/^lúc /, '') + '</strong><span class="yer-hist-n">' + count + '</span>' +
        (last ? '<span class="yer-log-cur"><i class="bx bx-check"></i>Đang được ghi nhận</span>' : '') + '</summary>' +
        (body ? '<div class="yer-hist-bd">' + body + '</div>' : '') + '</details>';
    }).reverse().join('');
    U.dialog({ className: 'yer-log-dialog', title: 'Lịch sử chỉnh sửa đánh giá của ' + T.ROLE_SAY[role],
      html: '<div class="yer-hists">' + items + '</div>', buttons: [{ label: 'Đóng', variant: 'quiet' }] });
  }
  function banner(p) {
    var R = T.ROLE_SAY[role];
    if (submitted(p) && editing) {
      return U.banner({ cls: 'tx-banner', tone: 'act', icon: 'bx-edit-alt',
        title: esc(R) + ' đang chỉnh sửa đánh giá - lưu thay đổi trước ' + at18(T.step(role).to), right: bannerRight(p),
        more: [noteList(['Các cấp quản lý khác đang thấy bản gửi <strong>' + T.atText(p[role]) + '</strong> cho tới khi ' + esc(R) + ' lưu thay đổi.'])] });
    }
    var b = T.statusBox(role, p);
    var list = b.needGoals ? goalSteps() : b.guide && formOpen(p) ? guideItems() : [];
    if (b.warn) list = list.concat(esc(b.warn));
    function subHtml(x) { return b.needGoals ? esc(x).replace(/Mục tiêu (công việc|phát triển)/g, '<strong>$&</strong>') : boldDue(x); }
    return U.banner({ cls: 'tx-banner', tone: b.tone, icon: b.tone === 'done' ? 'bx-check-circle' : 'bx-time-five', title: esc(b.title),
      sub: b.sub.map(function (x) { return '<div>' + subHtml(x) + '</div>'; }).join(''),
      right: b.scores ? bannerRight(p) : '', more: list.length ? [noteList(list)] : [] });
  }

  function zoneHd(no, title, id, tip) {
    return '<div class="tx-zone-hd" id="' + id + '"><span class="tx-zone-no">' + no + '</span><span class="tx-zone-title">' + esc(title) + '</span>' + (tip || '') + '</div>';
  }

  /* ── Khu 1: Performance ───────────────────────────────── */
  function goalSection(p, type) {
    var cur = current(p);
    var isLm = role === 'lm', open = formOpen(p);
    var selfS = p.self || {}, lmE = isLm ? cur : (p.lm || {});
    var rows;
    if (type === 'how') {
      rows = (window.PMS_CORE_VALUES || []).map(function (cv, i) {
        return { key: 'how:' + i, name: cv.vi, result: cv.lines.join('<br>'), self: (selfS.howScores || [])[i], mgr: (lmE.howScores || [])[i] };
      });
    } else {
      rows = p.t.goals.filter(function (g) { return g.type === type && g.status === 'approved'; }).map(function (g) {
        return { key: 'goal:' + g.id, name: g.title, result: esc(g.result), prio: g.prio, time: g.s + ' – ' + g.e,
          self: (selfS.goalScores || {})[g.id], mgr: (lmE.goalScores || {})[g.id] };
      });
    }
    var head = type === 'how'
      ? '<th style="width:20%">Giá trị cốt lõi</th><th style="width:56%">Mô tả</th><th class="th-c" style="width:12%">Điểm NV</th><th class="th-c th-ql" style="width:12%">Điểm QLTT</th>'
      : '<th style="width:26%">Tên mục tiêu</th><th style="width:36%">Kết quả cần đạt</th>' + (type === 'what' ? '<th style="width:9%">Ưu tiên</th>' : '') +
        '<th style="width:11%">Thời gian</th><th class="th-c" style="width:9%">Điểm NV</th><th class="th-c th-ql" style="width:9%">Điểm QLTT</th>';
    var body = rows.map(function (r) {
      return '<tr><td><div class="g-name">' + esc(r.name) + '</div></td><td><div class="g-result">' + r.result + '</div></td>' +
        (type === 'what' ? '<td><div class="g-meta">' + (r.prio ? '<span class="prio prio-' + r.prio + '">' + PRIO[r.prio] + '</span>' : '') + '</div></td>' : '') +
        (type === 'how' ? '' : '<td><div class="g-meta">' + esc(r.time) + '</div></td>') +
        '<td class="sc-cell">' + ratingSlot('self:' + r.key, r.self == null ? null : r.self, { readonly: true }) + '</td>' +
        '<td class="ql-cell"' + (isLm && open ? ' data-miss="' + (type === 'how' ? 'how' : 'goals') + '"' : '') + '>' +
          ratingSlot('lm:' + r.key, r.mgr == null ? null : r.mgr, { readonly: !(isLm && open) }) + '</td></tr>';
    }).join('');
    // Nhóm chưa có mục tiêu được duyệt: giữ khối, thân bảng một dòng xám mờ như M-06 YER
    if (!rows.length) body = '<tr class="g-none-row"><td colspan="' + (type === 'what' ? 6 : 5) + '"><div class="g-none">Chưa có ' +
      TYPE[type].name.toLowerCase() + ' nào được Quản lý trực tiếp duyệt.</div></td></tr>';
    var selfCm = (selfS.comments || {})[type] || '';
    var lmCm = (lmE.comments || {})[type] || '';
    return '<div class="rv-section"><div class="rv-section-hd"><i class="bx ' + TYPE[type].icon + '"></i><span class="rv-type">' + TYPE[type].name + '</span></div>' +
      '<div class="rv-table-wrap"><table class="rv-grid"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      '<div class="section-cmt"><div class="scmt-panel scmt-locked"><div class="scmt-hd"><i class="bx bx-user"></i>Đánh giá của Nhân viên</div>' +
        editor('self-' + type, '', selfCm, true) + '</div>' +
      '<div class="scmt-panel' + (isLm && open ? ' editable-panel' : ' scmt-locked') + '"><div class="scmt-hd"><i class="bx bx-user-check"></i>Đánh giá của Quản lý trực tiếp' + (isLm && open ? req() : '') + '</div>' +
        editor('cm:' + type, 'Nhận xét chung về nhóm mục tiêu này…', lmCm, !(isLm && open), 500) + '</div></div></div>';
  }

  function perfPanel(p, level) {
    var open = formOpen(p) && level === role;
    var e = level === 'self' ? (p.self ? { perf: p.self.overall.score, perfComment: p.self.overall.comment } : null)
      : level === role ? current(p) : p[level];
    var title = level === 'self' ? 'Nhân viên tự đánh giá' : ROLE_FULL[level] + ' đánh giá';
    var dom = level === 'self' ? '' : whoText(level, p);
    var owner = level === 'self' ? 'Nhân viên' : ROLE_FULL[level];
    return '<div class="overall-panel' + (open ? ' editable-panel' : '') + '">' +
      '<div class="op-slot"><div class="op-hd"><i class="bx ' + (level === role ? 'bx-edit-alt' : level === 'self' ? 'bx-user' : LEVEL_ICON[level]) + '"></i>' + esc(title) +
        (dom ? '<span class="op-hd-dom">(' + esc(dom) + ')</span>' : '') + '</div></div>' +
      '<div class="op-slot"><div class="op-score-row"><span class="op-score-lbl">Điểm toàn diện:' + (open ? req() : '') + '</span>' +
        ratingSlot(level + ':perf', e && e.perf != null ? e.perf : null, { half: true, readonly: !open, def: open ? '#tx-perf-def' : '', miss: open ? 'perf' : '' }) + '</div></div>' +
      // Nhận xét toàn diện bắt buộc với QLTT, QL2 và HOD không bắt buộc (PMSTalent.missing)
      // HOD đánh giá ngoài hệ thống: bản TR upload không có nhận xét riêng cho Performance, nhận xét chung của HOD ở mục Kết quả tốt nghiệp
      (level === 'hod' ? '<div class="op-slot"></div><div class="op-slot"></div>' :
      '<div class="op-slot"><label class="op-flbl">Đánh giá toàn diện của ' + esc(owner) + (open && level === 'lm' ? req() : '') + '</label></div>' +
      '<div class="op-slot">' + editor(open ? 'perfComment' : 'ro-perf-' + level, 'Nhìn chung, nhân viên đã…', e ? e.perfComment : '', !open) + '</div>') +
      '<div class="op-slot">' + (open ? '<div id="tx-perf-def" class="yer-op-def"></div>' : '') + '</div></div>';
  }
  function perfCard(p) {
    return '<div class="overall-card" id="tx-perf-card"><div class="overall-hd"><i class="bx bx-award"></i><span class="overall-title">Đánh giá toàn diện (Performance)</span></div>' +
      '<div class="overall-grid yer-overall-grid tx-perf-grid">' + ['self', 'lm', 'lm2', 'hod'].map(function (lv) { return perfPanel(p, lv); }).join('') + '</div></div>';
  }

  /* ── Khu 2: Potential ─────────────────────────────────── */
  /* Ô mức High / Mid / Low: cùng khuôn ô chọn điểm (`.rt-line` + `.op-select`, chỉ xem là `.ql-val`), ⓘ là ý nghĩa mức */
  function levelField(key, v, editable, miss, centered) {
    if (editable) {
      var sel = '<select class="op-select' + (v ? '' : ' rt-unset') + '" data-lvsel="' + esc(key) + '" aria-label="Chọn High, Mid hoặc Low">' +
        '<option value="">Chọn High/Mid/Low</option>' + T.LEVELS.map(function (lv) {
          return '<option value="' + lv + '"' + (v === lv ? ' selected' : '') + '>' + T.LEVEL_LABEL[lv] + '</option>';
        }).join('') + '</select>';
      /* Ô trong bảng tiêu chí: chữ đang hiện nằm giữa ô, danh sách thả xuống căn trái (chị góp ý 13/12/2026). Chữ của ô chọn để
         trong suốt, một lớp chữ căn giữa bằng CSS đè lên; không đo chữ bằng JavaScript nên không lệch dù font tải chậm. */
      if (centered) sel = '<span class="tx-lv-box">' + sel + '<span class="tx-lv-face' + (v ? '' : ' is-unset') + '" aria-hidden="true">' +
        (v ? T.LEVEL_LABEL[v] : 'Chọn High/Mid/Low') + '</span></span>';
      // Đang chọn thì không có ⓘ (chị góp ý 13/12/2026): ⓘ làm ô lệch và đổi tỉ lệ cột
      return '<div class="rt-line"' + (miss ? ' data-miss="' + esc(miss) + '"' : '') + '>' + sel + '</div>';
    }
    return v ? '<div class="rt-line"><span class="ql-val">' + T.LEVEL_LABEL[v] + '</span>' + X.levelTip(key, v) + '</div>' : '<span class="rt-empty">—</span>';
  }
  /* Bảng hai tiêu chí (chị chốt 17/12/2026): Tiêu chí | Mô tả | Đánh giá của QLTT, một tỉ lệ cột cho cả lúc đánh giá và lúc chỉ xem để không
     có khoảng trống khi chưa chọn. Đang đánh giá mà đã chọn mức thì định nghĩa là dải riêng ngay dưới hàng của tiêu chí; gửi xong còn ⓘ.
     Không có cột nhận xét: QLTT viết một nhận xét chung ở thẻ Overall Potential. */
  function potCriteria(p) {
    var isLm = role === 'lm', open = formOpen(p) && isLm;
    var e = isLm ? current(p) : (p.lm || {});
    var rows = ['la', 'asp'].map(function (key) {
      var c = T.CRITERIA[key], v = e[key] || null, def = open ? X.levelDef(key, v) : '';
      // Nút Thang đánh giá dưới tên tiêu chí, luôn hiện (chị chọn 13/12/2026, đổi tên 17/12/2026): mở popup ý nghĩa ba mức High, Mid, Low
      return '<tr' + (def ? ' class="tx-has-def"' : '') + '><td' + (def ? ' rowspan="2"' : '') + '><div class="g-name">' + esc(c.name) + ' <span class="tx-crit-en">(' + esc(c.en) + ')</span></div>' +
          '<button type="button" class="tx-guide" data-guide="' + key + '" aria-label="Thang đánh giá ' + esc(T.critName(key)) + '"><i class="bx bx-book-open"></i>Thang đánh giá</button></td>' +
        '<td><div class="tx-crit-tx">' + esc(c.measures) + '</div><ul class="tx-crit-beh">' +
          c.behaviours.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></td>' +
        '<td class="ql-cell">' + levelField(key, v, open, open ? key : '', true) + '</td></tr>' +
        (def ? '<tr class="tx-def-row"><td colspan="2">' + def + '</td></tr>' : '');
    }).join('');
    return '<div class="rv-section tx-pot-crit"><div class="rv-table-wrap"><table class="rv-grid"><thead><tr>' +
        '<th style="width:22%">Tiêu chí</th><th style="width:60%">Mô tả</th>' +
        // Bề rộng tối thiểu để ô chọn đủ chỗ cho `Chọn High/Mid/Low` ở mọi cỡ màn
        '<th class="th-c th-ql" style="width:18%;min-width:180px">Đánh giá của QLTT' + (open ? req() : '') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  /* Thẻ theo vai, cùng khung với thẻ Đánh giá toàn diện: ba ô QLTT, Quản lý cấp 2, HOD; ô của vai đang xem có icon bút */
  function rolePanel(p, level, slots, open) {
    var title = ROLE_FULL[level] + ' đánh giá';
    return '<div class="overall-panel' + (open ? ' editable-panel' : '') + '">' +
      '<div class="op-slot"><div class="op-hd"><i class="bx ' + (level === role ? 'bx-edit-alt' : LEVEL_ICON[level]) + '"></i>' + esc(title) +
        '<span class="op-hd-dom">(' + esc(whoText(level, p)) + ')</span></div></div>' +
      slots.map(function (x) { return '<div class="op-slot">' + x + '</div>'; }).join('') + '</div>';
  }
  function entryOf(p, level) { return level === role ? current(p) : (p[level] || null); }
  function potCard(p) {
    var panels = ['lm', 'lm2', 'hod'].map(function (lv) {
      var e = entryOf(p, lv), lm = lv === 'lm';
      var open = formOpen(p) && lv === role;
      // QLTT không chấm Overall Potential: hệ thống tính từ hai tiêu chí theo ma trận; QL2, HOD chọn thẳng
      var r = T.resultOf(e), v = r ? r.pot : null;
      return rolePanel(p, lv, [
        '<div class="op-score-row"><span class="op-score-lbl">Overall Potential:' + (open && !lm ? req() : '') + '</span>' +
          levelField('pot', v, open && !lm, open && !lm ? 'pot' : '') + '</div>',
        // Ghi chú dạng icon ⓘ, chữ phụ, không phải nội dung đánh giá (chị góp ý 13/12/2026); chỉ cần lúc QLTT đang đánh giá
        '',
        // Một nhận xét chung cho Potential của mỗi vai (chị chốt 17/12/2026): QLTT bắt buộc, QL2 và HOD không bắt buộc
        lv === 'hod' ? '' : '<label class="op-flbl">Nhận xét chung của ' + esc(ROLE_FULL[lv]) + (open && lm ? req() : '') + '</label>',
        lv === 'hod' ? '' : editor(open ? 'potComment' : 'ro-pot-' + lv, 'Nêu ví dụ hành vi cụ thể…', e ? e.potComment : '', !open, 1000),
        open && !lm ? '<div class="yer-op-def">' + X.levelDef('pot', v) + '</div>' : ''], open);
    }).join('');
    return '<div class="overall-card tx-pot-card" id="tx-pot-card"><div class="overall-hd"><i class="bx bx-line-chart"></i><span class="overall-title">' + esc(T.critName('pot')) + '</span>' +
      '</div><div class="tx-card-guide">Overall Potential được tính theo ' + X.matrixTip('pot', T.resultOf(entryOf(p, 'lm')), 'ma trận') +
        // Overall Potential không chỉnh tay được, chỉ tính theo ma trận (chị chốt 18/12/2026)
        ' từ kết quả 2 tiêu chí trên.</div>' +
      '<div class="overall-grid yer-overall-grid tx-grid3 tx-pot-grid">' + panels + '</div></div>';
  }

  /* ── Kết quả tốt nghiệp ─────────────────────────────────── */
  function gradCard(p) {
    var panels = ['lm', 'lm2', 'hod'].map(function (lv) {
      var e = entryOf(p, lv);
      var r = T.resultOf(e);
      var mine = lv === role, open = formOpen(p) && mine;
      // Lý do lựa chọn kết quả: chỉ hiện và bắt buộc khi chọn kết quả khác ma trận (chị chốt 18/12/2026)
      var just = T.needsReason(r) && (open || plain(e.justification))
        ? '<label class="op-flbl">Lý do lựa chọn kết quả' + (open ? req() : '') + '</label>' +
          editor(open ? 'justification' : 'ro-just-' + lv, X.reasonHint(), e.justification, !open, 1000) : '';
      // HOD: kết quả do TR upload thay, nhận xét chung của HOD có thể có hoặc không (chị chốt 18/12/2026)
      if (lv === 'hod' && p.hod) {
        just = '<label class="op-flbl">Nhận xét chung của HOD</label>' + editor('ro-hod', '', e.hodComment, true);
      }
      return rolePanel(p, lv, [
        '<div class="op-score-row"><span class="op-score-lbl">Overall Performance:</span>' + (r && r.perf != null ? '<span class="ql-val">' + esc(r.perf) + '</span>' : '<span class="rt-empty">—</span>') + '</div>',
        '<div class="op-score-row"><span class="op-score-lbl">Overall Potential:</span>' + (r && r.pot ? '<span class="ql-val">' + T.LEVEL_LABEL[r.pot] + '</span>' : '<span class="rt-empty">—</span>') + '</div>',
        // Dòng kết quả là thông tin chính của mục nên có nền nhấn (chị góp ý 18/12/2026)
        '<div class="op-score-row tx-grad-row"><span class="op-score-lbl">Kết quả tốt nghiệp:</span><span' + (mine ? ' id="tx-grad-val"' : '') + '>' +
          (open && r && r.grad ? X.gradSelect(r) : gradText(r ? r.grad : null)) + '</span></div>',
        X.gradNote(r), just], open);
    }).join('');
    // Mục 3 riêng (chị chốt 13/12/2026): tiêu đề mục là Kết quả tốt nghiệp nên thẻ không có hàng tiêu đề lặp lại
    return '<div class="overall-card tx-grad-card">' +
      '<div class="overall-grid yer-overall-grid tx-grid3 tx-grad-grid">' + panels + '</div></div>';
  }

  /* ── thanh nút ────────────────────────────────────────── */
  function procItems(p) {
    var names = { self: 'Nhân viên tự đánh giá', lm: 'Quản lý trực tiếp đánh giá', lm2: 'Quản lý cấp 2 đánh giá', hod: 'HOD đánh giá', publish: 'Công bố kết quả' };
    return T.data.steps.map(function (s) {
      var st = T.stepState(s.key, ses.date);
      var dom = s.key === 'self' ? p.t.login : s.key === 'publish' ? '' : (who(s.key, p).login || who(s.key, p).name || '');
      return { name: names[s.key], domain: dom, date: T.stepDueText(s.key), state: st === 'closed' ? 'done' : st === 'open' ? 'open' : 'todo' };
    });
  }
  function navRow(p) {
    var open = formOpen(p);
    // Không có nút quay lại (chị bỏ 18/12/2026, như M-06 YER); Tiến trình dạng chữ kèm bước n/5, vạch ngăn rồi nhóm nút gửi
    return '<div class="tx-nav"><span></span>' +
      '<div class="tx-nav-right">' + U.procMenu(procItems(p), { title: 'Tiến trình Đánh giá cuối kỳ MoMo Talent 2026', link: true }) +
      (open ? '<span class="tx-nav-sep" aria-hidden="true"></span>' : '') +
      // .tx-md-actbar giữ chỗ cũ khi nhóm nút nổi lên lúc cuộn (bindFloatingToolbar), như M-06 YER
      (open ? '<div class="tx-md-actbar"><div class="cycle-actions tx-actions">' + actions(p) + '</div></div>' : '') + '</div></div>';
  }
  function actions(p) {
    return (editing ? '<button class="btn btn-outline btn-sm" type="button" data-act="cancel"><i class="bx bx-x"></i>Hủy chỉnh sửa</button>' +
        '<button class="btn btn-default btn-sm" type="button" data-act="submit"><i class="bx bx-send"></i>Lưu thay đổi</button>'
      : '<button class="btn btn-outline btn-sm" type="button" data-act="draft"><i class="bx bx-save"></i>Lưu nháp</button>' +
        '<button class="btn btn-default btn-sm" type="button" data-act="submit"><i class="bx bx-send"></i>Gửi đánh giá</button>');
  }

  /* ── render ───────────────────────────────────────────── */
  function render() {
    var root = el('tx-detail-root');
    if (!root) return;
    var p = prof();
    if (!p || !role) {
      root.innerHTML = '<div class="yer-mgr-empty"><i class="bx bx-user-x"></i>Trainee này không thuộc danh sách của người đăng nhập. Đổi người đăng nhập ở thanh demo.</div>';
      return;
    }
    if (!draft) draft = loadDraft(p);
    syncChrome(p);
    var open = formOpen(p);
    root.innerHTML = navRow(p) + banner(p) +
      zoneHd(1, 'Đánh giá Performance', 'tx-sec-perf') +
      goalSection(p, 'what') + goalSection(p, 'dev') + goalSection(p, 'how') + perfCard(p) +
      '<div class="tx-pot-zone">' + zoneHd(2, 'Đánh giá Potential', 'tx-sec-pot') + potCriteria(p) + potCard(p) + '</div>' +
      zoneHd(3, 'Kết quả tốt nghiệp', 'tx-sec-grad') + '<div class="tx-zone-guide">' + X.gradGuide(T.resultOf(entryOf(p, role))) + '</div>' + gradCard(p);
    afterRender(p);
    bindFloatingToolbar();
    bindTopButton();
  }

  /* Nhóm nút Lưu nháp / Gửi đánh giá nổi ở giữa mép dưới vùng nội dung khi chỗ cũ đã cuộn khuất, cùng cách của M-06 YER
     (bindFloatingToolbar trong yer-manager-detail.js). Chỗ cũ giữ kích thước để hàng nút không giật. */
  function bindFloatingToolbar() {
    window.removeEventListener('scroll', bindFloatingToolbar._sync, true);
    window.removeEventListener('resize', bindFloatingToolbar._sync);
    var bar = document.querySelector('#tx-detail-root .tx-md-actbar');
    if (!bar) return;
    var acts = bar.querySelector('.tx-actions');
    var embedded = document.body.classList.contains('embedded-detail');
    function sync() {
      if (!document.body.contains(bar)) return;
      var r = bar.getBoundingClientRect();
      var float = !!bar.offsetParent && r.bottom < (embedded ? 4 : 60);
      if (float && !acts.classList.contains('floating')) {
        bar.style.width = bar.offsetWidth + 'px';
        bar.style.height = bar.offsetHeight + 'px';
      }
      if (!float) { bar.style.width = ''; bar.style.height = ''; }
      acts.classList.toggle('floating', float);
      var demo = document.getElementById('tx-demo');
      var lift = demo && !demo.hidden ? demo.offsetHeight : 0;
      acts.style.bottom = float ? (lift + 20) + 'px' : '';
    }
    bindFloatingToolbar._sync = sync;
    window.addEventListener('scroll', sync, true);
    window.addEventListener('resize', sync);
    sync();
  }

  /* Nút Lên đầu trang (chị yêu cầu 17/12/2026): hiện khi đã cuộn xa đầu trang, nằm góc phải dưới, trên thanh demo; nhóm Lưu nháp / Gửi đánh giá
     nổi ở giữa nên hai bên không đè nhau. */
  function bindTopButton() {
    var btn = el('tx-top-btn');
    if (!btn) {
      document.body.insertAdjacentHTML('beforeend', '<span class="pms-tip tx-top" id="tx-top-btn"><button type="button" aria-label="Lên đầu trang"><i class="bx bx-up-arrow-alt"></i></button>' +
        '<span class="pms-tip-body" role="tooltip">Lên đầu trang</span></span>');
      btn = el('tx-top-btn');
      btn.firstElementChild.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); this.blur(); });
      window.addEventListener('scroll', bindTopButton);
      window.addEventListener('resize', bindTopButton);
    }
    var root = el('tx-detail-root'), demo = el('tx-demo');
    btn.classList.toggle('show', window.scrollY > 500 && !!root.offsetParent);
    btn.style.bottom = (demo && !demo.hidden ? demo.offsetHeight : 0) + 20 + 'px';
  }

  function syncChrome(p) {
    var t = p.t;
    var chip = document.querySelector('.emp-chip');
    if (chip) {
      chip.innerHTML = '<div class="av av-brand av-xs">' + esc(t.ini) + '</div><div class="ec-info">' +
        '<div class="ec-line"><span class="ec-lbl">Nhân viên:</span> ' + esc(t.name) + ' <span class="ec-dom">(' + esc(t.login) + ')</span></div>' +
        '<div class="ec-line"><span class="ec-lbl">Team:</span> ' + esc(t.dept) + '</div>' +
        '<div class="ec-line"><span class="ec-lbl">Vị trí:</span> ' + esc(t.pos) + '</div>' +
        '<div class="ec-line"><span class="ec-lbl">Quản lý trực tiếp:</span> ' + esc(T.personText(t.lm)) + '</div></div>';
    }
    var lbl = el('tablbl-yer');
    if (lbl) {
      var ph = T.phase(ses.date);
      lbl.textContent = ph === 'not-open' ? 'Chưa mở' : ph === 'publish' ? 'Đã hoàn tất' : 'Cần hoàn tất';
      lbl.classList.toggle('yer-past-cycle-label', ph === 'publish');
    }
  }

  /* Popup Thang đánh giá của một tiêu chí Potential: ý nghĩa ba mức High, Mid, Low (PMSTalent.CRITERIA).
     Không lặp lại mô tả và biểu hiện vì đã có ngay ở cột Mô tả của bảng. */
  function openGuide(key) {
    var c = T.CRITERIA[key];
    if (!c) return;
    U.dialog({
      title: 'Thang đánh giá ' + T.critName(key),
      className: 'tx-guide-dlg',
      html: '<div class="tx-guide-list">' + T.LEVELS.map(function (lv) {
          return '<div class="tx-guide-lv"><span class="tx-guide-name">' + T.LEVEL_LABEL[lv] + '</span>' +
            '<div class="tx-guide-tx">' + X.levelList(key, lv) + '</div></div>';
        }).join('') + '</div>',
      buttons: []  // Không có nút Đóng: đóng bằng dấu x hoặc Esc (chị góp ý 13/12/2026)
    });
  }

  function afterRender(p) {
    var root = el('tx-detail-root');
    root.querySelectorAll('[data-rt]').forEach(function (node) {
      var key = node.dataset.rt;
      U.rating(node, {
        value: node.dataset.val === '' ? null : Number(node.dataset.val),
        readonly: node.dataset.ro === '1',
        step: node.dataset.half === '1' ? 'half' : 'int',
        compact: node.dataset.half !== '1',
        defInto: node.dataset.def || null,
        onChange: function (v) { onRating(key, v); }
      });
    });
    root.querySelectorAll('[data-ed]').forEach(function (ed) {
      ed.addEventListener('input', function () {
        var k = ed.dataset.ed;
        setField(k, ed.innerHTML);
        var ct = root.querySelector('[data-ct="' + k + '"]');
        if (ct) ct.textContent = plain(ed.innerHTML).length + ' / ' + (ct.textContent.split('/')[1] || '').trim();
        unmark(k);
      });
    });
    root.querySelectorAll('[data-guide]').forEach(function (b) {
      b.addEventListener('click', function () { openGuide(b.dataset.guide); });
    });
    root.querySelectorAll('[data-lvsel]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        collect();
        T.setInput(draft, sel.dataset.lvsel, sel.value || null);
        rerender();
      });
    });
    // Kết quả tốt nghiệp chọn lại: trùng ma trận thì bỏ lựa chọn tay
    root.querySelectorAll('[data-gradsel]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        collect();
        draft.gradPick = sel.value === T.resultOf(draft).auto ? null : sel.value;
        rerender();
      });
    });
    root.querySelectorAll('[data-go-goals]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); window.switchMainTab(0); window.scrollTo({ top: 0 }); });
    });
    root.querySelectorAll('[data-jump]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        el(a.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    var hist = el('tx-history');
    if (hist) hist.addEventListener('click', function () { historyDialog(p); });
    var edit = el('tx-edit');
    if (edit) edit.addEventListener('click', function () {
      editing = true;
      draft = JSON.parse(JSON.stringify(p[role]));
      render();
    });
    // Nút trong nhóm Lưu nháp / Gửi đánh giá: bắt sự kiện một lần trên root
    if (!root.dataset.actBound) {
      root.dataset.actBound = '1';
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]');
        if (!b || !root.contains(b)) return;
        collect();
        if (b.dataset.act === 'draft') { T.saveDraft(tid, role, draft); U.toast('Đã lưu nháp Đánh giá cuối kỳ.'); }
        if (b.dataset.act === 'cancel') { editing = false; draft = null; render(); }
        if (b.dataset.act === 'submit') submit(prof());
      });
    }
    var r = T.resultOf(current(p));
    var g = r ? r.grad : null;
    if (lastGrad !== undefined && g !== lastGrad) {
      var card = el('tx-grad-val');
      if (card) { card.classList.add('tx-flash'); setTimeout(function () { card.classList.remove('tx-flash'); }, 1300); }
    }
    lastGrad = g;
  }

  function setField(k, v) {
    if (k.indexOf('cm:') === 0) { draft.comments = draft.comments || {}; draft.comments[k.slice(3)] = v; return; }
    draft[k] = v;
  }
  // Giữ chữ đang gõ trước khi dựng lại màn
  function collect() {
    if (!draft) return;
    document.querySelectorAll('#tx-detail-root [data-ed]').forEach(function (ed) { setField(ed.dataset.ed, ed.innerHTML); });
  }
  function onRating(key, v) {
    var k = key.split(':');
    if (k[0] === 'lm' && k[1] === 'goal') { draft.goalScores = draft.goalScores || {}; draft.goalScores[k[2]] = v; unmark('goals'); return; }
    if (k[0] === 'lm' && k[1] === 'how') { draft.howScores = draft.howScores || []; draft.howScores[Number(k[2])] = v; unmark('how'); return; }
    if (k[1] === 'perf') { collect(); T.setInput(draft, 'perf', v); rerender(); }
  }
  // Dựng lại mà không nhảy vị trí cuộn, để thấy ngay kết quả tốt nghiệp đổi theo
  function rerender() {
    var y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  /* ── gửi ─────────────────────────────────────────────── */
  function unmark(k) {
    document.querySelectorAll('#tx-detail-root [data-miss="' + k + '"]').forEach(function (n) { n.classList.remove('tx-miss'); });
  }
  function submit(p) {
    var miss = T.missing(role, p, draft);
    if (miss.length) {
      document.querySelectorAll('#tx-detail-root [data-miss]').forEach(function (n) {
        var k = n.dataset.miss;
        n.classList.toggle('tx-miss', miss.some(function (m) {
          return m.key === k || (m.key === 'comments' && k.indexOf('cm:') === 0 && !plain((draft.comments || {})[k.slice(3)]));
        }));
      });
      U.dialog({ title: 'Còn thiếu thông tin', className: 'yer-miss-dialog',
        html: '<p>Vui lòng bổ sung trước khi gửi:</p><ul class="yer-dlg-list">' + miss.map(function (m) { return '<li>' + esc(m.label) + '</li>'; }).join('') + '</ul>',
        buttons: [{ label: 'Đã hiểu, bổ sung ngay', variant: 'default', icon: 'bx-check', act: function () {
          var first = document.querySelector('#tx-detail-root .tx-miss');
          if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } }] });
      return;
    }
    var r = T.resultOf(draft);
    U.dialog({ title: editing ? 'Xác nhận lưu thay đổi' : 'Xác nhận gửi Đánh giá cuối kỳ', className: 'tx-confirm-dlg',
      html: '<ul class="yer-dlg-list"><li>Kết quả của ' + esc(ROLE_FULL[role]) + ': <strong>' + esc(T.GRAD[r.grad].label) + '</strong> (Performance ' + esc(r.perf) +
        ', Potential ' + T.LEVEL_LABEL[r.pot] + ').</li>' +
        (r.manual ? '<li>Kết quả theo ma trận: <strong>' + esc(T.GRAD[r.auto].label) + '</strong>.</li>' : '') + '<li>' + esc(T.ROLE_SAY[role]) + ' có thể chỉnh sửa tới ' + at18(T.step(role).to) + '.</li></ul>',
      buttons: [{ label: 'Hủy', variant: 'outline' },
        { label: editing ? 'Lưu thay đổi' : 'Gửi đánh giá', variant: 'default', icon: 'bx-send', act: function () {
          T.saveEntry(tid, role, Object.assign({}, draft, { at: ses.date, time: T.clock() }));
          editing = false;
          draft = null;
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          U.toast(ROLE_FULL[role] + ' đã gửi Đánh giá cuối kỳ.');
        } }] });
  }

  /* ── tab Danh sách mục tiêu: dựng từ mục tiêu của trainee ── */
  function renderGoalsTab(p) {
    var goals = p.t.goals;
    ['what', 'dev'].forEach(function (type) {
      var list = el('list-' + type);
      var items = goals.filter(function (g) { return g.type === type; });
      if (el('cnt-' + type)) el('cnt-' + type).textContent = items.length;
      if (!list) return;
      list.innerHTML = items.map(function (g) {
        // Mục tiêu chờ duyệt: QLTT duyệt ngay tại tab này tới hết hạn chót của QLTT (chị chốt 25/12/2026); data-recall-locked bỏ nút Thu hồi của nhân viên
        var pend = g.status === 'pending', can = pend && role === 'lm' && T.stepState('lm', ses.date) !== 'closed';
        return '<div class="goal-item" id="' + esc(g.id) + '" data-status="' + g.status + '"' + (pend ? ' data-recall-locked="1"' : '') + ' data-eval="none" data-result="' + esc(g.result) + '" onclick="openDetail(this)">' +
          '<div class="gi-body"><div class="gi-title">' + esc(g.title) + '</div><div class="gi-meta">' + goalBadge(g) +
          (g.prio ? '<span class="prio prio-' + g.prio + '">' + PRIO[g.prio] + '</span>' : '') + '<span class="gi-date">' + esc(g.s + ' – ' + g.e) + '</span></div>' +
          '<div class="gi-actions"' + (can ? ' style="display:flex"' : '') + '>' +
          (can ? '<button class="gi-act accent" aria-label="Duyệt" data-tip="Duyệt" onmouseenter="showTip(this)" onmouseleave="hideTip()" onclick="event.stopPropagation();hideTip();PMSTalentDetail.approve(\'' + esc(g.id) + '\')"><i class="bx bx-check-circle"></i></button>' : '') +
          '<button class="gi-act" data-tip="Xem chi tiết" onmouseenter="showTip(this)" onmouseleave="hideTip()" onclick="event.stopPropagation();openDetail(this.closest(\'.goal-item\'))"><i class="bx bx-show"></i></button></div></div></div>';
      }).join('');
    });
    var tbody = document.querySelector('#view-table tbody');
    if (tbody) {
      tbody.innerHTML = goals.map(function (g) {
        return '<tr class="gt-row" data-status="' + g.status + '"><td class="gt-cb-td"></td><td><span class="gt-type"><i class="bx ' + TYPE[g.type].icon + '"></i> ' +
          (g.type === 'what' ? 'Công việc' : 'Phát triển') + '</span></td><td class="gt-name">' + esc(g.title) + '</td><td><div class="gt-result">' + esc(g.result) + '</div></td>' +
          '<td>' + (g.prio ? '<span class="prio prio-' + g.prio + '">' + PRIO[g.prio] + '</span>' : '') + '</td><td>' + esc(g.s + ' – ' + g.e) + '</td>' +
          '<td>' + goalBadge(g) + '</td><td></td></tr>';
      }).join('');
    }
    var cnt = document.querySelector('.tabs .tab-btn .tab-cnt');
    if (cnt) cnt.textContent = goals.length;
    if (typeof window.renderSummary === 'function') window.renderSummary();
    if (typeof window.renderColEmpty === 'function') window.renderColEmpty();
  }
  // Cùng nhãn trạng thái mục tiêu với tab Mục tiêu của TX-05 (badgeSt)
  function goalBadge(g) {
    return g.status === 'pending' ? '<span class="badge b-action">Chờ duyệt</span>' : '<span class="badge b-ok">Đã duyệt</span>';
  }
  // QLTT duyệt mục tiêu: đủ mục tiêu tối thiểu thì tab Đánh giá cuối kỳ mở phần chấm điểm và box đổi sang hướng dẫn đánh giá
  function approveGoal(gid) {
    T.approveGoal(tid, gid, ses.date);
    draft = null;
    renderGoalsTab(T.profile(tid, ses.date));
    render();
    U.toast('Đã duyệt mục tiêu');
  }

  function injectCss() {
    if (el('tx-md-css')) return;
    var st = document.createElement('style');
    st.id = 'tx-md-css';
    st.textContent =
      '#tx-detail-root .tx-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap}' +
      '#tx-detail-root .tx-nav-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#tx-detail-root .tx-banner{margin-bottom:14px}' +
      '#tx-detail-root .rv-grid .g-none-row td{padding:16px 12px}' +
      '#tx-detail-root .g-none{text-align:center;font-size:12.5px;color:var(--z400);font-style:italic}' +
      // Banner hai tầng: tầng trên tiêu đề, ngày gửi, nút Chỉnh sửa; tầng dưới Perf NV, kết quả của vai, kết quả cuối (13/12/2026)
      '.tx-banner .sb-actions{order:2}' +
      '.tx-banner .tx-sb-wrap{order:4;flex:0 0 calc(100% - 50px);margin:10px 0 0 50px;padding-top:9px;border-top:1px dashed var(--ok-bd);' +
        'flex-wrap:wrap;row-gap:8px;justify-content:flex-start}' +
      '.tx-banner .tx-sb-wrap .sb-score-group:first-child{padding-left:0}' +
      /* Tầng điểm của banner (chị góp ý 13/12/2026): có nhiều cụm nên mỗi cụm xếp dọc, nhãn trên, kết quả dưới,
         Perf. và Pot. ở dòng nhỏ dưới cùng, để mọi cụm nằm trên một hàng ở 1440 */
      '.tx-banner .tx-sb-wrap{align-items:flex-start}' +
      '.tx-banner .tx-sb-wrap .sb-score-group{flex-direction:column;align-items:flex-start;gap:4px;padding:0 18px}' +
      '.tx-banner .tx-sb-wrap .sb-score-lbl{font-size:12px}' +
      '.tx-banner .tx-sb-wrap .sb-score-val{font-size:18px;line-height:1.2}' +
      '.tx-sb-res{display:inline-flex;flex-direction:column;align-items:flex-start;gap:2px;font-size:13px;color:var(--z900)}' +
      '.tx-sb-res strong{font-weight:700}' +
      '.tx-sb-meta{font-size:12px;color:var(--z600)}' +
      '.tx-sb-grad{display:inline-flex;align-items:center;gap:5px}' +
      // Box trạng thái: tầng hướng dẫn đứng trước tầng kết quả các cấp; đường kẻ theo tông của box
      '.tx-banner.yer-sb2 .yer-sb-more{order:3;margin-top:4px}' +
      '.tx-banner.yer-sb2:is(.sb-act,.sb-wait) .tx-sb-wrap{border-top-color:var(--warn-bd)}' +
      '.tx-banner .yer-note-list{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:4px}' +
      '.tx-banner .yer-note-list li{font-size:12.5px;line-height:1.55;color:var(--z600)}' +
      '.yer-note-link{color:var(--brand);font-weight:600;text-decoration:underline;text-underline-offset:2px;cursor:pointer}.yer-note-link:hover{color:var(--brand-h)}' +
      // Liên kết trong box: chừa thanh trên cùng khi cuộn tới
      '#tx-detail-root :is(.tx-zone-hd,.overall-card){scroll-margin-top:72px}' +
      '.tx-top{position:fixed!important;z-index:870;right:20px;opacity:0;visibility:hidden;transition:opacity .15s ease}.tx-top.show{opacity:1;visibility:visible}' +
      '.tx-top button{display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--z300);border-radius:50%;background:var(--z0);color:var(--z700);box-shadow:var(--sh-md);cursor:pointer;transition:var(--t)}' +
      '.tx-top button:hover,.tx-top button:focus-visible{border-color:var(--brand);color:var(--brand);outline:none}.tx-top i{font-size:20px}' +
      '.tx-zone-hd{display:flex;align-items:center;gap:10px;margin:22px 0 12px}' +
      // Câu hướng dẫn dưới tiêu đề mục và dưới tiêu đề thẻ: chữ thường xám, không icon, không khung
      '.tx-zone-guide{margin:-4px 0 12px 34px;font-size:12.5px;line-height:1.55;color:var(--z600)}' +
      '.tx-card-guide{margin:0;padding:9px 16px;border-bottom:1px solid var(--z200);font-size:12.5px;line-height:1.55;color:var(--z600)}' +
      '#tx-detail-root .tx-pot-zone .tx-mx-link{color:#5B2CB6}' +
      // Dòng Kết quả tốt nghiệp nổi bật: nền hồng nhạt, viền hồng nhạt, bo vừa
      '#tx-detail-root .tx-grad-row{margin-bottom:10px;padding:7px 10px;border:1px solid var(--brand-ring);border-radius:var(--rsm);background:var(--brand-muted)}' +
      '#tx-detail-root .tx-grad-row .op-score-lbl{font-weight:600;color:var(--z900)}' +
      '.tx-nav-sep{width:1px;height:20px;background:var(--z200)}' +
      '.tx-zone-no{flex:none;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--brand);color:var(--brand-fg);font-size:12px;font-weight:700}' +
      // Tiêu đề mục viết hoa, lớn hơn tiêu đề thẻ (13px) một bậc (chị góp ý 13/12/2026)
      '.tx-zone-title{font-size:15px;font-weight:700;color:var(--z900);text-transform:uppercase;letter-spacing:.3px}' +
      /* Phần Potential dùng tông Tím của bảng màu MoMo (gần hồng MoMo trên vòng màu, cùng độ nhạt với header hồng):
         nền #EDE8FF (giữa Tím -2 và Tím -1), viền #DCCFFF, icon Tím +1 #5B2CB6 */
      '.tx-pot-zone .rv-grid th{background:#EDE8FF;border-bottom-color:#DCCFFF}' +
      // Hàng header một màu, cột của QLTT không tô xám; thân bảng nền trắng đều (chị góp ý 13/12/2026)
      '#tx-detail-root .rv-grid th.th-ql{background:var(--brand-muted);color:var(--z500)}' +
      '#tx-detail-root .rv-grid td.ql-cell{background:var(--z0)}' +
      '#tx-detail-root .tx-pot-zone .rv-grid th,#tx-detail-root .tx-pot-zone .rv-grid th.th-ql{background:#EDE8FF;border-bottom-color:#DCCFFF}' +
      // Ô cần điền viền hồng đậm cho dễ thấy (chị góp ý 13/12/2026): ô chọn điểm, ô chọn High/Mid/Low, ô nhận xét đang mở
      '#tx-detail-root select.op-select,#tx-detail-root select.sc-select,#tx-detail-root .ev-editor-wrap[data-miss]{border-color:var(--brand)}' +
      '.tx-pot-zone .overall-hd{background:#EDE8FF;border-bottom-color:#DCCFFF}' +
      '.tx-pot-zone .overall-hd i{color:#5B2CB6}' +
      // Dải định nghĩa của mức đang chọn: cùng một khối với hàng tiêu chí nên không có đường kẻ ở giữa, không đổi nền khi rê chuột
      '#tx-detail-root .tx-pot-crit tr.tx-has-def td:not([rowspan]),#tx-detail-root .tx-pot-crit tr.tx-has-def:nth-last-child(2) td{border-bottom:0}' +
      '#tx-detail-root .tx-pot-crit .tx-def-row td{padding-top:0}.tx-def-row .rt-def{margin:0}' +
      '#tx-detail-root .tx-pot-crit tbody tr:hover{background:none}' +
      '.tx-crit-en{font-weight:400;color:var(--z600);white-space:nowrap}' +
      // Tên tiêu chí luôn đủ chữ
      '.tx-pot-crit .g-name{display:block;overflow:visible;-webkit-line-clamp:none}' +
      '#tx-detail-root .tx-pot-note,#tx-detail-root .tx-grad-card .tx-op-note{margin:-2px 0 12px}' +
      // Nút Thang đánh giá: liên kết phụ màu xám, chữ nhỏ (chị góp ý 13/12/2026)
      '.tx-guide{display:inline-flex;align-items:center;gap:4px;margin-top:6px;padding:0;border:0;background:none;font-family:inherit;' +
        'font-size:11.5px;font-weight:500;color:var(--z500);cursor:pointer;white-space:nowrap}' +
      '.tx-guide i{font-size:13px}.tx-guide:hover{color:var(--z800);text-decoration:underline}' +
      '.tx-guide:focus-visible{outline:2px solid var(--z300);outline-offset:2px;border-radius:var(--rxs)}' +
      // Mọi popup của TX-06 cùng kiểu popup chấm trên lưới của TX-05: tiêu đề nền hồng nhạt tách khỏi nội dung (chị góp ý 13/12/2026)
      '.tx-guide-dlg .pms-dlg-bd,.yer-miss-dialog .pms-dlg-bd,.tx-confirm-dlg .pms-dlg-bd{padding:0}' +
      '.tx-guide-dlg .pms-dlg-ti,.yer-miss-dialog .pms-dlg-ti,.tx-confirm-dlg .pms-dlg-ti{margin:0;padding:15px 52px 13px 18px;background:#fbe4f0;' +
        'border-bottom:1px solid #f3cfe1;border-radius:var(--r) var(--r) 0 0}' +
      '.tx-guide-dlg .pms-dlg-x,.yer-miss-dialog .pms-dlg-x,.tx-confirm-dlg .pms-dlg-x{top:11px;right:14px}' +
      '.tx-guide-dlg .pms-dlg-tx,.yer-miss-dialog .pms-dlg-tx,.tx-confirm-dlg .pms-dlg-tx{padding:16px 18px 18px;color:var(--z700)}' +
      '.tx-guide-dlg .pms-dlg-ft:empty{display:none}' +
      '.tx-confirm-dlg{max-width:500px}' +
      '.tx-guide-dlg{max-width:560px}' +
      '.tx-guide-list{display:flex;flex-direction:column}' +
      '.tx-guide-lv{display:grid;grid-template-columns:56px 1fr;gap:12px;padding:12px 0;border-top:1px solid var(--z200)}' +
      '.tx-guide-lv:first-child{border-top:0;padding-top:0}' +
      '.tx-guide-name{font-size:13px;font-weight:700;color:var(--z900)}' +
      '.tx-guide-tx{margin:0;font-size:13px;line-height:1.55;color:var(--z900)}' +
      // Ô chọn High/Mid/Low trong bảng tiêu chí: rộng cố định trước và sau khi chọn, chữ căn giữa, nằm giữa ô (chị góp ý 13/12/2026)
      '#tx-detail-root .tx-pot-crit td.ql-cell select.op-select{width:150px;min-width:0;text-align:left;text-align-last:left;padding-left:8px;padding-right:18px}' +
      '.tx-lv-box{position:relative;display:inline-block;width:150px;vertical-align:middle}' +
      '#tx-detail-root .tx-lv-box select.op-select{color:transparent;-webkit-text-fill-color:transparent}' +
      '#tx-detail-root .tx-lv-box select.op-select option{color:var(--z900);-webkit-text-fill-color:var(--z900)}' +
      '.tx-lv-face{position:absolute;left:8px;right:18px;top:50%;transform:translateY(-50%);text-align:center;pointer-events:none;' +
        'white-space:nowrap;overflow:hidden;font-size:13px;font-weight:700;color:var(--z900);line-height:1.2}' +
      '.tx-lv-face.is-unset{font-size:12px;font-weight:500;color:var(--z600)}' +
      // Mục 3 Kết quả tốt nghiệp: kết quả của từng cấp to hơn để nổi bật
      '.tx-grad-card .tx-grad-txt{font-size:15px}' +
      '#tx-detail-root .yer-overall-grid{gap:12px;padding:14px 16px;grid-template-columns:repeat(2,minmax(0,1fr))}' +
      '#tx-detail-root .yer-overall-grid.tx-grid3{grid-template-columns:repeat(3,minmax(0,1fr))}' +
      '#tx-detail-root .yer-overall-grid .overall-panel{border:1px solid var(--z200);border-radius:var(--r);display:grid;grid-template-rows:subgrid;grid-row:span 5;row-gap:0}' +
      '#tx-detail-root .op-slot{min-width:0}' +
      '#tx-detail-root .op-hd-dom{text-transform:none;letter-spacing:0;font-size:12px;font-weight:500;color:var(--z600)}' +
      '#tx-detail-root .yer-op-def:empty{display:none}#tx-detail-root .yer-op-def .rt-def{margin-top:12px;text-wrap:pretty}' +
      '#tx-detail-root .sc-cell,#tx-detail-root .ql-cell{text-align:center}' +
      '#tx-detail-root .sc-cell .rt-line,#tx-detail-root .ql-cell .rt-line{justify-content:center}' +
      '#tx-detail-root .ql-cell{vertical-align:middle}' +
      '#tx-detail-root .ev-toolbar{display:flex}' +
      '.yer-ed-ro .ev-content{min-height:0;padding:9px 11px;color:var(--z900)}.yer-ed-ro{border-color:var(--z200);box-shadow:none;background:var(--z50)}' +
      '.yer-ed-empty{color:var(--z500)}' +
      '.yer-req{color:var(--err);font-weight:700;margin-left:3px}' +
      '.yer-mgr-empty{padding:48px 20px;text-align:center;color:var(--z500);font-size:13px}.yer-mgr-empty i{display:block;font-size:30px;color:var(--z300);margin-bottom:8px}' +
      /* Rà UI 13/12/2026, gỡ ô lồng ô (chị góp ý): trong một thẻ, các ô theo vai không có khung riêng mà chia bằng đường kẻ mảnh;
         phần chỉ xem là chữ thường, không bọc trong ô xám có viền; ô nhận xét của Nhân viên không tô nền xám. */
      '#tx-detail-root .yer-ed-ro{border:0;background:none;box-shadow:none;border-radius:0}' +
      '#tx-detail-root .yer-ed-ro .ev-content{padding:0;min-height:0;font-size:13px;line-height:1.55;color:var(--z900)}' +
      '#tx-detail-root .scmt-panel.scmt-locked{background:var(--z0)}' +
      '#tx-detail-root .yer-overall-grid{gap:0;padding:0}' +
      '#tx-detail-root .yer-overall-grid .overall-panel{border:0;border-radius:0;padding:14px 16px}' +
      '#tx-detail-root .tx-perf-grid .overall-panel:nth-child(2n){border-left:1px solid var(--z200)}' +
      '#tx-detail-root .tx-perf-grid .overall-panel:nth-child(n+3){border-top:1px solid var(--z200)}' +
      '#tx-detail-root .tx-grid3 .overall-panel+.overall-panel{border-left:1px solid var(--z200)}' +
      // Đầu ô theo vai rõ hơn: chữ đậm màu chữ chính, domain chữ thường màu phụ (chị góp ý 13/12/2026)
      '#tx-detail-root .op-hd,#tx-detail-root .scmt-hd{font-size:11.5px;font-weight:700;color:var(--z800)}' +
      '#tx-detail-root .op-hd-dom{font-weight:400;color:var(--z600)}' +
      // Mô tả tiêu chí: một màu chữ, không để rớt một chữ xuống dòng cuối
      '#tx-detail-root .tx-crit-tx,#tx-detail-root .tx-crit-beh{color:var(--z900);text-wrap:pretty}' +
      '#tx-detail-root .tx-crit-tx{font-weight:500}' +
      // Khu Potential: ô cần điền viền tím theo màu khu (Tím #7759D2), khu Performance và Kết quả tốt nghiệp giữ viền hồng
      '#tx-detail-root .tx-pot-zone select.op-select,#tx-detail-root .tx-pot-zone .ev-editor-wrap[data-miss]{border-color:#7759D2}' +
      // Icon đầu ô theo vai trong khu Potential theo tông tím của khu
      '#tx-detail-root .tx-pot-zone .op-hd i{color:#7759D2}' +
      // Kết quả Overall Potential nổi bật (chị góp ý 13/12/2026): nhãn tím đậm theo tông khu Potential, bo góc vừa --rsm như ô chọn, không bo tròn hẳn
      '#tx-detail-root .tx-pot-card .ql-val{display:inline-flex;align-items:center;padding:2px 12px;border:1px solid #DCCFFF;border-radius:var(--rsm);' +
        'background:#EDE8FF;color:#5B2CB6;font-size:13px;font-weight:700;line-height:1.5}' +
      '#tx-detail-root .tx-pot-zone .editable-panel .ev-editor-wrap{box-shadow:inset 3px 0 0 #7759D2,var(--sh-sm)}' +
      '#tx-detail-root .tx-pot-zone .editable-panel .ev-toolbar{box-shadow:inset 3px 0 0 #7759D2,inset 0 -1px 0 var(--z200)}' +
      '#tx-detail-root .tx-pot-zone select.op-select:focus,#tx-detail-root .tx-pot-zone .ev-editor-wrap:focus-within{border-color:#5B2CB6;outline-color:rgba(119,89,210,.25)}' +
      '.yer-dlg-list{margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px}.yer-dlg-list strong{color:var(--z900);font-weight:600}' +
      '.yer-miss-dialog{max-width:500px}' +
      '.tx-miss .ev-editor-wrap,.ev-editor-wrap.tx-miss{border-color:var(--err)!important;box-shadow:inset 3px 0 0 var(--err),0 0 0 3px var(--err-bg)!important}' +
      '.tx-miss select{border-color:var(--err)!important;box-shadow:0 0 0 3px var(--err-bg)}' +
      'td.tx-miss{box-shadow:inset 0 0 0 2px var(--err-bd)}' +
      // Mô tả tiêu chí trong bảng: cùng cỡ chữ với Kết quả cần đạt của nhóm mục tiêu
      '.tx-crit-tx{font-size:13px;font-weight:400;color:var(--z900);line-height:1.45}' +
      '.tx-crit-beh{margin:4px 0 0;padding-left:16px;font-size:13px;font-weight:400;color:var(--z600);line-height:1.45}' +
      '#tx-detail-root :is(.tx-pot-grid,.tx-grad-grid) .overall-panel{grid-row:span 6}' +
      '.tx-flash{display:inline-block;animation:txFlash 1.2s ease}' +
      '@keyframes txFlash{0%{transform:scale(1)}30%{transform:scale(1.08)}100%{transform:scale(1)}}' +
      '.tx-md-actbar{display:flex}.tx-actions{display:flex;gap:8px}' +
      // Đang đánh giá: chừa chỗ dưới cùng để nhóm nút nổi không che ô cuối trang (Lý do lựa chọn kết quả của vai đang xem)
      '#tx-detail-root:has(.tx-md-actbar){padding-bottom:84px}' +
      '#tx-detail-root .tx-actions.floating{position:fixed;z-index:880;left:calc(var(--sw) + (100vw - var(--sw)) / 2);transform:translateX(-50%);' +
        'padding:8px;background:var(--z0);border:1px solid var(--z200);border-radius:var(--r);box-shadow:var(--sh-lg)}' +
      'body.embedded-detail #tx-detail-root .tx-actions.floating{left:50%}' +
      '@media(max-width:900px){#tx-detail-root .tx-actions.floating{left:50%}}' +
      '@media(max-width:1100px){#tx-detail-root .yer-overall-grid,#tx-detail-root .yer-overall-grid.tx-grid3{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }

  function boot() {
    T = window.PMSTalent; U = window.PMSUi; X = window.PMSTalentUi;
    if (!T || !U || !X) return;
    ses = T.session();
    tid = params.get('emp');
    var t = T.trainee(tid);
    var rel = t ? T.relation(ses.persona, t) : null;
    role = ['lm', 'lm2', 'hod'].indexOf(params.get('role')) >= 0 && t && t[params.get('role')] === ses.persona ? params.get('role') : rel;
    // Người đăng nhập ở sidebar, như TX-05
    var name = T.personText(ses.persona), ini = T.initials(ses.persona);
    if (el('tx-user-name')) el('tx-user-name').textContent = name;
    if (el('tx-user-av')) el('tx-user-av').textContent = ini;
    if (el('tx-top-av')) el('tx-top-av').textContent = ini;
    if (el('tx-user-role')) el('tx-user-role').textContent = (role ? ROLE_FULL[role] : 'Quản lý') + ' - MoMo Talent 2026';
    injectCss();
    if (t) renderGoalsTab(T.profile(tid, ses.date));
    // Tab Danh sách mục tiêu mở trong màn này (M-06 dẫn về danh sách MYR); tab mặc định theo tham số `tab`
    var tabs = document.querySelectorAll('.tabs .tab-btn');
    if (tabs[0]) tabs[0].onclick = function () { window.switchMainTab(0); };
    var tab = params.get('tab');
    window.switchMainTab(tab === 'goals' ? 0 : tab === 'myr' ? 1 : 2, true);
    render();
  }
  window.PMSTalentDetail = { render: render, approve: approveGoal };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
