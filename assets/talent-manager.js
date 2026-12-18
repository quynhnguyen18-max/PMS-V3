/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - TX-05: danh sách trainee của Quản lý
   1. Khung chung của màn: người đăng nhập, nút NV báo cáo trực tiếp / NV báo cáo gián tiếp theo đúng vai của người đó (cả ba tab)
   2. Tab Đánh giá cuối kỳ/ Final review: bảng trainee, Bộ lọc, Tiến trình đánh giá, Split View
   Luật ở assets/talent-model.js (PMSTalent). Spec: docs/modules/talent/TALENT-SPEC.md §8
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var T = window.PMSTalent, U = window.PMSUi, X = window.PMSTalentUi;
  if (!T || !U) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function el(id) { return document.getElementById(id); }
  var ses = T.session();
  var persona = ses.persona;
  var ROLE_FULL = T.ROLE_NAME, SHORT = T.ROLE_SHORT;
  var roles = T.rolesOf(persona);
  var state = { role: roles.lm ? 'lm' : roles.lm2 ? 'lm2' : 'hod', q: '', lm: '', filterOpen: false, split: false, spId: null };

  /* ── 1. Khung màn theo người đăng nhập ───────────────── */
  function roleLine() {
    var names = T.ROLES.filter(function (r) { return roles[r]; }).map(function (r) { return ROLE_FULL[r]; });
    return names.join(', ') + ' - MoMo Talent 2026';
  }
  function applyShell() {
    var name = T.personText(persona), ini = T.initials(persona);
    if (el('tx-user-name')) el('tx-user-name').textContent = name;
    if (el('tx-user-av')) el('tx-user-av').textContent = ini;
    if (el('tx-top-av')) el('tx-top-av').textContent = ini;
    if (el('tx-user-role')) el('tx-user-role').textContent = roleLine();
    // Tab Mục tiêu và Giữa kỳ dùng mã vai lm1 của M-05; chỉ hiện nút vai mà người đăng nhập có trainee
    var firstIndirect = roles.lm2 ? 'lm2' : roles.hod ? 'hod' : null;
    [['tab-lm1', 'tab-indirect', 'tab-lm2', 'tab-hod', 'role-sub-group', window.setRole, 'role'],
     ['myr-tab-lm1', 'myr-tab-indirect', 'myr-tab-lm2', 'myr-tab-hod', 'myr-role-sub-group', window.setMyrRole, 'myrRole']].forEach(function (ids) {
      var direct = el(ids[0]), indirect = el(ids[1]), sub2 = el(ids[2]), subH = el(ids[3]);
      if (direct) direct.hidden = !roles.lm;
      if (indirect) {
        indirect.hidden = !firstIndirect;
        indirect.onclick = function () { if (firstIndirect && ids[5]) ids[5](firstIndirect); };
      }
      if (sub2) sub2.hidden = !roles.lm2;
      if (subH) subH.hidden = !roles.hod;
      if (!roles.lm && firstIndirect && ids[5]) ids[5](firstIndirect);
    });
    var lbl = el('cy-2-lbl');
    if (lbl) {
      var ph = T.phase(ses.date);
      lbl.textContent = ph === 'not-open' ? 'Chưa mở' : ph === 'publish' ? 'Đã hoàn tất' : 'Cần hoàn tất';
      lbl.classList.toggle('yer-past-cycle-label', ph !== 'not-open' && ph === 'publish');
    }
  }

  /* ── 2. Bảng Final review ─────────────────────────────── */
  function base() {
    return T.roster(persona, state.role, ses.date)
      .sort(function (a, b) { return T.rosterRank(state.role, a) - T.rosterRank(state.role, b) || a.t.name.localeCompare(b.t.name, 'vi'); });
  }
  function list() {
    var q = state.q.trim().toLowerCase();
    return base().filter(function (p) {
      if (q && (p.t.name + ' ' + p.t.login).toLowerCase().indexOf(q) < 0) return false;
      if (state.lm && p.t.lm !== state.lm) return false;
      return true;
    });
  }

  function gradChip(key, cls) {
    if (!key) return '';
    var g = T.GRAD[key];
    return '<span class="tx-grad-txt tx-grad-' + key + (cls ? ' ' + cls : '') + '">' + esc(g.label) + '</span>';
  }
  // Kết quả quản lý chọn khác ma trận có ⓘ cạnh tên kết quả (chị chốt 17/12/2026)
  function gradCell(r) { return r.manual ? '<span class="tx-res-top">' + gradChip(r.grad) + X.gradMark(r) + '</span>' : gradChip(r.grad); }
  /* Ô kết quả của một cấp: dòng chính là kết quả tốt nghiệp, dưới là hai nhãn nhỏ Perf. và Pot. (góp ý của chị 13/12/2026) */
  function resultCell(entry) {
    var r = T.resultOf(entry);
    if (!r || !r.grad) return '<span class="myr-score empty">—</span>';
    return '<div class="tx-res">' + gradCell(r) +
      '<div class="tx-res-tags"><span class="tx-mini">Perf. <b>' + esc(r.perf) + '</b></span>' +
      '<span class="tx-mini">Pot. <b>' + esc(T.LEVEL_LABEL[r.pot]) + '</b></span></div></div>';
  }
  // Kết quả trao đổi với NV: kết quả tốt nghiệp và Performance, chỉ có khi công bố
  function finalCell(p) {
    if (!p.final || !p.final.grad) return '<span class="myr-score empty">—</span>';
    var r = p.final;
    return '<div class="tx-res">' + gradCell(r) + '<div class="tx-res-tags"><span class="tx-mini">Perf. <b>' + esc(r.perf) + '</b></span></div></div>';
  }
  function selfCell(p) {
    if (p.self && p.self.overall && p.self.overall.score != null) return '<span class="myr-score">' + esc(p.self.overall.score) + '</span>';
    // Không tự đánh giá: chỉ ghi `—` như ô trống khác, rê chuột thấy lý do (chị góp ý 13/12/2026)
    if (p.noSelf) return '<span class="myr-score empty" tabindex="0"' + tipAttr('Nhân viên không tự đánh giá') + '>—</span>';
    return '<span class="myr-score empty">—</span>';
  }
  function mgrCell(id) {
    var m = T.manager(id) || {};
    return '<td><div class="myr-manager">' + esc(m.name || m.login || '') +
      (m.name && m.login ? '<span class="er-login">(' + esc(m.login) + ')</span>' : '') + '</div></td>';
  }
  function tipAttr(text) {
    return ' data-tip="' + esc(text) + '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()"';
  }
  // ⓘ ở cột kết quả của chính vai: hạn đánh giá và chỉnh sửa (giữ rule timeline của YER)
  function rateInfo() {
    var s = T.step(state.role), st = T.stepState(state.role, ses.date);
    var R = ROLE_FULL[state.role];
    var grid = state.role !== 'lm';
    var text = st === 'open'
      ? (grid ? 'Bấm vào ô kết quả để đánh giá ngay trên danh sách, hoặc mở màn chi tiết ở cột Chức năng. ' : '') +
        R + ' đánh giá và chỉnh sửa được nhiều lần tới hết 18:00 ngày ' + T.fmt(s.to) + '. Sau đó kết quả chỉ còn để xem.'
      : st === 'future' ? 'Bước đánh giá của ' + R + ' mở từ ' + T.fmt(s.from) + ' tới hết 18:00 ngày ' + T.fmt(s.to) + '.'
        : 'Bước đánh giá của ' + R + ' đã kết thúc lúc 18:00 ngày ' + T.fmt(s.to) + ', kết quả chỉ còn để xem.';
    return ' <i class="bx bx-info-circle tx-th-info" tabindex="0" aria-label="' + esc(text) + '"' + tipAttr(text) + '></i>';
  }
  // ⓘ ở cột kết quả của HOD, mọi vai đều thấy (chị chốt 18/12/2026): HOD đánh giá ngoài hệ thống, TR upload thay
  function hodInfo() {
    var text = 'Kết quả do TR upload thay HOD (HOD đánh giá ngoài hệ thống) và là kết quả cuối cùng.';
    return ' <i class="bx bx-info-circle tx-th-info" tabindex="0" aria-label="' + esc(text) + '"' + tipAttr(text) + '></i>';
  }
  function colgroup() {
    var c = function (w) { return '<col style="width:' + w + '">'; };
    // Bốn cột kết quả rộng bằng nhau, đủ cho `Pass - Grade 2` và hai nhãn Perf., Pot. nằm một dòng (chị góp ý 13/12/2026)
    if (state.role === 'lm') return c('22%') + c('13%') + c('8%') + c('13%') + c('13%') + c('13%') + c('13%') + c('5%');
    if (state.role === 'lm2') return c('17%') + c('12%') + c('12%') + c('7%') + c('11.5%') + c('11.5%') + c('11.5%') + c('11.5%') + c('6%');
    return c('13.3%') + c('11.8%') + c('11%') + c('11.5%') + c('6.2%') + c('10.3%') + c('10.3%') + c('10.3%') + c('10.3%') + c('5%');
  }
  function head() {
    /* Tên cột (chị góp ý 13/12/2026): viết tắt QLTT, QL2; tên dài ngắt dòng cố định thành hai dòng, mọi tên cột không tự xuống dòng
       nên hàng tiêu đề đều nhau, căn giữa theo chiều dọc */
    var r = state.role, cols = ['<th>Nhân viên</th>'];
    function two(a, b) { return '<span class="tx-th2">' + a + '<br>' + b + '</span>'; }
    if (r !== 'lm') cols.push('<th>QLTT</th>');
    if (r === 'hod') cols.push('<th>QL2</th>');
    cols.push('<th>Trạng thái</th>');
    cols.push('<th class="score">' + two('Điểm Perf.', 'của NV') + '</th>');
    ['lm', 'lm2', 'hod'].forEach(function (lv) {
      cols.push('<th class="score">' + two('Kết quả', 'của ' + SHORT[lv] + (lv === 'hod' ? hodInfo() : lv === r ? rateInfo() : '')) + '</th>');
    });
    // Kết quả trao đổi với NV (chị đổi tên 18/12/2026, trước là Kết quả cuối cùng): kết quả tốt nghiệp và Performance, không có Potential
    cols.push('<th class="score">' + two('Kết quả trao', 'đổi với NV') + '</th><th class="score">' + two('Chức', 'năng') + '</th>');
    return '<tr>' + cols.join('') + '</tr>';
  }
  function detailUrl(p, embed) {
    return '../TX-06/index.html?emp=' + encodeURIComponent(p.id) + '&role=' + state.role + (embed ? '&embed=1' : '');
  }
  function actionBtn(p) {
    var can = T.canEdit(state.role, p);
    var label = can ? (p[state.role] ? 'Chỉnh sửa đánh giá' : 'Đánh giá') : 'Xem chi tiết';
    return '<button type="button" class="myr-action-btn' + (can ? ' accent' : '') + '" aria-label="' + esc(label) + '"' + tipAttr(label) +
      ' data-open="' + esc(p.id) + '"><i class="bx ' + (can ? 'bx-edit-alt' : 'bx-show') + '"></i></button>';
  }
  function row(p) {
    var st = T.status(p), r = state.role;
    var tone = T.statusTone(r, p);
    var cells = ['<td><div class="myr-emp"><div class="myr-emp-info">' +
      // Ba dòng riêng: họ tên, domain, Dept - vị trí (chị góp ý 13/12/2026); dòng cuối một dòng, dài thì `...` và rê chuột xem đủ
      '<div class="myr-emp-name">' + esc(p.t.name) + '</div><div class="er-login tx-emp-dom">(' + esc(p.t.login) + ')</div>' +
      // Chỉ ghi Dept - vị trí, không ghi Division, không gắn tag (góp ý của chị 13/12/2026)
      '<div class="myr-emp-meta tx-emp-meta" data-tip="' + esc(p.t.dept + ' - ' + p.t.pos) + '" onmouseenter="if(this.scrollWidth>this.clientWidth)tip(this,this.dataset.tip)" onmouseleave="hideTip()">' +
        esc(p.t.dept + ' - ' + p.t.pos) + '</div></div></div></td>'];
    if (r !== 'lm') cells.push(mgrCell(p.t.lm));
    if (r === 'hod') cells.push(mgrCell(p.t.lm2));
    cells.push('<td><span class="myr-status ' + tone + '">' + esc(st.label) + '</span></td>');
    cells.push('<td class="score">' + selfCell(p) + '</td>');
    cells.push('<td class="score">' + resultCell(p.lm) + '</td>');
    cells.push('<td class="score">' + (r === 'lm2' ? rateCell(p) : resultCell(p.lm2)) + '</td>');
    cells.push('<td class="score">' + (r === 'hod' ? rateCell(p) : resultCell(p.hod)) + '</td>');
    cells.push('<td class="score">' + finalCell(p) + '</td>');
    cells.push('<td class="myr-action-cell">' + actionBtn(p) + '</td>');
    return '<tr data-open="' + esc(p.id) + '">' + cells.join('') + '</tr>';
  }

  function roleRow() {
    var r = state.role, indirect = r !== 'lm';
    var firstIndirect = roles.lm2 ? 'lm2' : roles.hod ? 'hod' : null;
    return '<div class="role-sw-row"><div class="role-main-group">' +
      (roles.lm ? '<button class="role-main-btn' + (indirect ? '' : ' on') + '" data-role="lm"><i class="bx bx-user-check"></i><span>NV báo cáo trực tiếp</span></button>' : '') +
      (firstIndirect ? '<button class="role-main-btn' + (indirect ? ' on' : '') + '" data-role="' + (indirect ? r : firstIndirect) + '"><i class="bx bx-sitemap"></i><span>NV báo cáo gián tiếp</span></button>' : '') +
      '</div>' +
      (indirect ? '<div class="role-sub-group"><span class="role-sub-lbl">Vai trò:</span>' +
        (roles.lm2 ? '<button class="role-sub-btn' + (r === 'lm2' ? ' on' : '') + '" data-role="lm2">LM2</button>' : '') +
        (roles.hod ? '<button class="role-sub-btn' + (r === 'hod' ? ' on' : '') + '" data-role="hod">HOD</button>' : '') + '</div>' : '') +
      '</div>';
  }
  function procItems() {
    var names = { self: 'Trainee tự đánh giá', lm: 'Quản lý trực tiếp đánh giá', lm2: 'Quản lý cấp 2 đánh giá', hod: 'HOD đánh giá', publish: 'Công bố kết quả' };
    return T.data.steps.map(function (s) {
      var st = T.stepState(s.key, ses.date);
      return { name: names[s.key], date: T.stepDueText(s.key), state: st === 'closed' ? 'done' : st === 'open' ? 'open' : 'todo' };
    });
  }
  /* Ô tìm kiếm ngoài, bên trái nút Bộ lọc, như M-05 YER (DS COMPONENTS §18 `.search-box`); Bộ lọc chỉ còn ô QLTT nên chỉ QL2, HOD có */
  function searchBox() {
    return '<div class="search-box list-search"><i class="bx bx-search"></i><input type="search" data-f="q" placeholder="Tìm kiếm" aria-label="Tìm trainee theo tên hoặc domain" value="' +
      esc(state.q) + '"></div>';
  }
  function filterMenu() {
    if (state.role === 'lm') return '';
    var lms = {};
    base().forEach(function (p) { lms[p.t.lm] = true; });
    var count = state.lm ? 1 : 0;
    var lmField = '<select class="f-combo" data-f="lm"><option value="">Quản lý trực tiếp</option>' + Object.keys(lms).map(function (id) {
        return '<option value="' + esc(id) + '"' + (state.lm === id ? ' selected' : '') + '>' + esc(T.personText(id)) + '</option>';
      }).join('') + '</select>';
    return '<div class="filter-menu">' +
      '<button class="btn btn-outline btn-sm filter-toggle" type="button" aria-expanded="' + state.filterOpen + '" data-f-toggle="1">' +
        '<i class="bx bx-filter-alt"></i> Bộ lọc' + (count ? '<span class="filter-count">' + count + '</span>' : '') +
        '<i class="bx bx-chevron-down"></i></button>' +
      (state.filterOpen ? '<div class="filter-popover is-single"><div class="filter-popover-grid">' + lmField + '</div>' +
        '<div class="filter-popover-foot"><span class="filter-hint">Có thể chọn nhiều điều kiện</span>' +
        '<button class="filter-clear" type="button" data-f-clear="1"' + (count ? '' : ' disabled') + '>Xóa bộ lọc</button></div></div>' : '') +
      '</div>';
  }
  /* ── Chấm trên lưới (QL2, HOD) - phương án song song với màn chi tiết (chị yêu cầu 13/12/2026) ──
     Ô kết quả của chính vai là nút: bấm mở popup đánh giá Performance, Potential và kết quả tốt nghiệp (chọn lại được, kèm lý do),
     cùng luật và cùng nơi lưu với TX-06 (PMSTalent.saveEntry), nên chấm ở đâu cũng thấy ở chỗ kia.
     Hết quyền sửa: có kết quả thì vẫn bấm để xem, chưa có thì ô khóa kèm lý do. Khuôn như popup chấm trên lưới của YER M-05. */
  function rateCell(p) {
    var role = state.role, mine = p[role], can = T.canEdit(role, p);
    if (!can && !mine) {
      return '<span class="myr-score empty" tabindex="0"' + tipAttr(T.lockReason(role, p)) + '>—</span>';
    }
    var r = T.resultOf(mine);
    var tipText = can ? (mine ? 'Bấm để sửa kết quả đánh giá' : 'Bấm để đánh giá Performance và Potential')
      : T.lockReason(role, p) + ' Bấm để xem.';
    var inner = mine && r && r.grad
      ? gradCell(r) + '<span class="tx-res-tags"><span class="tx-mini">Perf. <b>' + esc(r.perf) + '</b></span><span class="tx-mini">Pot. <b>' + esc(T.LEVEL_LABEL[r.pot]) + '</b></span></span>'
      : '<span class="tx-rate-empty">Đánh giá<i class="bx bx-chevron-down"></i></span>';
    return '<button type="button" class="tx-rate-btn' + (mine ? '' : ' empty') + (can ? '' : ' ro') + '" data-rate="' + esc(p.id) + '"' +
      ' aria-label="' + esc(tipText) + '"' + tipAttr(tipText) + '>' + inner + '</button>';
  }

  function toText(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n');
    return d.textContent.replace(/\n{3,}/g, '\n\n').trim();
  }
  function toHtml(text) { return esc(String(text || '').trim()).replace(/\n/g, '<br>'); }

  /* QL2, HOD chấm Điểm toàn diện kèm nhận xét và Overall Potential (nhận xét tùy chọn); hai tiêu chí Potential là việc của QLTT
     (chị chốt 13/12/2026). Ô chọn High/Mid/Low cùng khuôn ô chọn điểm (`.op-select`), kết quả là chữ như cột kết quả. */
  function openRate(p, keep, miss) {
    var role = state.role, can = T.canEdit(role, p), own = p[role];
    var src = own || T.draftOf(p.id, role) || {};
    var cur = keep || {
      perf: src.perf == null ? null : src.perf, perfComment: toText(src.perfComment),
      pot: src.pot || null, potComment: toText(src.potComment), gradPick: src.gradPick || null, justification: toText(src.justification),
      hodComment: src.hodComment || ''
    };
    var missKeys = (miss || []).map(function (m) { return m.key; });
    function bad(k) { return missKeys.indexOf(k) >= 0 ? ' tx-pp-miss' : ''; }
    function star() { return can ? '<span class="yer-req">*</span>' : ''; }
    function sec(no, title, first, extra) {
      return '<div class="tx-pp-sec' + (first ? ' is-first' : '') + '"><span class="tx-pp-no">' + no + '</span><span class="tx-pp-sec-t">' + esc(title) + '</span>' + (extra || '') + '</div>';
    }
    // Chỉ xem thì là chữ kèm ⓘ định nghĩa, như ô điểm của Performance; còn hạn thì là ô chọn
    var potSel = !can ? (cur.pot ? '<div class="rt-line"><span class="ql-val">' + T.LEVEL_LABEL[cur.pot] + '</span>' + X.levelTip('pot', cur.pot) + '</div>' : '<span class="rt-empty">—</span>') :
      '<div class="rt-line"><select class="op-select' + (cur.pot ? '' : ' rt-unset') + '" id="tx-pp-pot" aria-label="Overall Potential"' + (can ? '' : ' disabled') + '>' +
      '<option value="">Chọn High/Mid/Low</option>' + T.LEVELS.map(function (lv) {
        return '<option value="' + lv + '"' + (cur.pot === lv ? ' selected' : '') + '>' + T.LEVEL_LABEL[lv] + '</option>';
      }).join('') + '</select></div>';
    // Kết quả của HOD do TR upload chỉ có điểm, kết quả và một nhận xét chung, không có nhận xét riêng cho Performance, Potential
    var hod = role === 'hod';
    function text(key, rows, ph) {
      return '<textarea class="tx-pp-text' + bad(key) + '" rows="' + rows + '" maxlength="1000" data-pp-t="' + key + '"' + (can ? '' : ' readonly') +
        ' placeholder="' + (can ? ph : '') + '">' + esc(cur[key]) + '</textarea>';
    }
    /* Bố cục vừa một màn (chị chốt 18/12/2026): Performance và Potential đặt cạnh nhau, mỗi bên ô chọn, định nghĩa của mức đang chọn, nhận xét
       hai dòng; mục 3 bên dưới trải hết bề ngang. Ô lý do chỉ hiện khi chọn kết quả khác ma trận. */
    var html =
      (missKeys.length ? '<div class="tx-pp-misslist"><i class="bx bx-error-circle"></i><div>Vui lòng bổ sung trước khi xác nhận:<ul>' +
        miss.map(function (m) { return '<li>' + esc(m.label) + '</li>'; }).join('') + '</ul></div></div>' : '') +
      /* Lưới chia hàng chung cho hai cột (chị góp ý 18/12/2026, hai cột lệch khi định nghĩa dài ngắn khác nhau): tiêu đề, nhãn, ô chọn, định nghĩa,
         nhãn nhận xét, ô nhận xét của Performance và Potential luôn cùng một hàng; hai khung định nghĩa cao bằng nhau */
      '<div class="tx-pp-cols">' +
        '<div class="tx-pp-c">' + sec(1, 'Đánh giá Performance', true) + '</div><div class="tx-pp-c">' + sec(2, 'Đánh giá Potential', true) + '</div>' +
        '<div class="tx-pp-c"><div class="tx-pp-flbl">Điểm toàn diện' + star() + '</div></div><div class="tx-pp-c"><div class="tx-pp-flbl">Overall Potential' + star() + '</div></div>' +
        '<div class="tx-pp-c"><div class="tx-pp-field' + bad('perf') + '"><div id="tx-pp-rating"></div></div></div>' +
        '<div class="tx-pp-c"><div class="tx-pp-field' + bad('pot') + '">' + potSel + '</div></div>' +
        '<div class="tx-pp-c tx-pp-def" id="tx-pp-def"' + (cur.perf == null || keep ? '' : ' hidden') + '></div>' +
        // Định nghĩa của mức đang chọn, như Ý nghĩa thang điểm ở mục 1 (chị chốt 17/12/2026)
        '<div class="tx-pp-c tx-pp-def" id="tx-pp-pot-def">' + (can && keep ? X.levelDef('pot', cur.pot) : '') + '</div>' +
        (hod ? '' : '<div class="tx-pp-c"><div class="tx-pp-flbl">Nhận xét toàn diện</div></div><div class="tx-pp-c"><div class="tx-pp-flbl">Nhận xét chung</div></div>' +
          '<div class="tx-pp-c">' + text('perfComment', 2, 'Nhìn chung, nhân viên đã…') + '</div><div class="tx-pp-c">' + text('potComment', 2, 'Nêu ví dụ hành vi cụ thể…') + '</div>') +
      '</div>' +
      /* Mục 3 (chị góp ý 18/12/2026): ô kết quả là thông tin chính nên nằm trong dải nền nhấn; một câu nói rõ hệ thống đề xuất theo ma trận và quản lý
         được chọn lại, ma trận là chữ liên kết trong câu, không phải nút */
      sec(3, 'Kết quả tốt nghiệp') +
      '<div class="tx-pp-gradbox"><span class="tx-pp-gradlbl">Kết quả tốt nghiệp:</span><span id="tx-pp-grad"></span><span id="tx-pp-auto"></span></div>' +
      '<div id="tx-pp-res"></div>' +
      (hod ? '<div class="tx-pp-flbl">Nhận xét chung của HOD</div><div class="tx-pp-ro">' + (cur.hodComment ? esc(cur.hodComment) : '<span class="rt-empty">—</span>') + '</div>'
        : '<div id="tx-pp-just" hidden><div class="tx-pp-flbl">Lý do lựa chọn kết quả' + star() + '</div>' + text('justification', 2, 'Nêu lý do chọn kết quả khác ma trận…') + '</div>') +
      (can ? '<div class="tx-pp-until"><i class="bx bx-time-five"></i>' + esc(T.ROLE_SAY[role]) + ' có thể chỉnh sửa tới <strong>18:00 ngày ' +
        esc(T.fmt(T.step(role).to)) + '</strong></div>' : '');

    var lastGrad;
    function drawResult() {
      var r = T.resultOf(cur);
      var grad = r ? r.grad : null;
      var node = document.getElementById('tx-pp-res');
      if (node) {
        // Còn hạn và đã có kết quả ma trận thì là ô chọn (chọn khác ma trận phải ghi lý do), không thì chữ; ghi chú cùng câu với TX-06
        var gslot = document.getElementById('tx-pp-grad');
        if (gslot) gslot.innerHTML = !grad ? '<span class="rt-empty">—</span>' : can ? X.gradSelect(r) : gradChip(grad);
        // Câu hướng dẫn có liên kết mở ma trận, cùng câu với mục 3 của TX-06 (chị góp ý 18/12/2026: ma trận là hướng dẫn, không phải nút)
        // HOD chỉ xem kết quả, không có câu hướng dẫn chọn lại; không ghi dòng TR upload (chị bỏ 18/12/2026)
        node.innerHTML = role === 'hod' ? '' : '<div class="tx-op-note">' + X.gradGuide(r, T.ROLE_SAY[role]) + '</div>';
        // Chọn khác ma trận: kết quả theo ma trận ghi ngay trong dải, cạnh ô kết quả
        document.getElementById('tx-pp-auto').innerHTML = r && r.manual ? 'Theo ma trận: <strong>' + esc(T.GRAD[r.auto].label) + '</strong>' : '';
        var pick = gslot && gslot.querySelector('select');
        if (pick) pick.addEventListener('change', function () { cur.gradPick = pick.value === r.auto ? null : pick.value; drawResult(); });
        if (lastGrad !== undefined && lastGrad !== grad) {
          var g = document.getElementById('tx-pp-grad');
          if (g) g.classList.add('tx-flash');
        }
      }
      lastGrad = grad;
      var just = document.getElementById('tx-pp-just');
      if (just) just.hidden = !T.needsReason(r);
    }

    U.dialog({
      // Ghi rõ đánh giá cho nhân viên nào, tránh đọc nhầm tên trainee là tên người chấm (chị góp ý 13/12/2026)
      title: (role === 'hod' ? 'Kết quả đánh giá cuối kỳ của HOD cho nhân viên ' : ROLE_FULL[role] + ' đánh giá cuối kỳ cho nhân viên ') + p.t.name + ' (' + p.t.login + ')',
      className: 'tx-pp-dlg',
      html: html,
      buttons: can ? [
        { label: 'Hủy', variant: 'quiet' },
        { label: 'Xác nhận', variant: 'default', icon: 'bx-check', act: function () {
          var entry = {
            perf: cur.perf, pot: cur.pot,
            perfComment: toHtml(cur.perfComment), potComment: toHtml(cur.potComment),
            gradPick: T.resultOf(cur).manual ? cur.gradPick : null,
            justification: T.needsReason(T.resultOf(cur)) ? toHtml(cur.justification) : ''
          };
          var m = T.missing(role, p, entry);
          if (m.length) { openRate(p, cur, m); return; }
          T.saveEntry(p.id, role, Object.assign({}, own || {}, entry, { at: ses.date, time: T.clock() }));
          U.toast('Đã lưu đánh giá của ' + T.ROLE_SAY[role] + ' cho ' + p.t.name + '.');
          render();
        } }
      ] : [{ label: 'Đóng', variant: 'default' }]
    });
    U.rating(document.getElementById('tx-pp-rating'), {
      step: 'half', value: cur.perf == null ? null : Number(cur.perf), readonly: !can, defInto: '#tx-pp-def',
      onChange: function (v) {
        T.setInput(cur, 'perf', v);
        var def = document.getElementById('tx-pp-def');
        if (def) def.hidden = false;
        drawResult();
      }
    });
    var dlg = document.querySelector('.tx-pp-dlg');
    var pot = document.getElementById('tx-pp-pot');
    if (pot) pot.addEventListener('change', function () {
      T.setInput(cur, 'pot', pot.value || null);
      document.getElementById('tx-pp-pot-def').innerHTML = X.levelDef('pot', cur.pot);
      pot.classList.toggle('rt-unset', !pot.value);
      pot.closest('.tx-pp-field').classList.remove('tx-pp-miss');
      drawResult();
    });
    dlg.querySelectorAll('[data-pp-t]').forEach(function (t) {
      t.addEventListener('input', function () { cur[t.dataset.ppT] = t.value; t.classList.remove('tx-pp-miss'); });
    });
    drawResult();
  }

  function emptyRow(cols) {
    return '<tr class="tx-empty-row"><td colspan="' + cols + '"><div class="tx-empty">Không có trainee phù hợp với bộ lọc.</div></td></tr>';
  }

  function render() {
    var root = el('tx-mgr-root');
    if (!root) return;
    var rows = list();
    var cols = state.role === 'lm' ? 8 : state.role === 'lm2' ? 9 : 10;
    root.innerHTML = roleRow() +
      // Hàng công cụ như M-05 YER (chị góp ý 18/12/2026): Tiến trình dạng chữ, Tìm kiếm, Bộ lọc
      '<div class="list-toolbar tx-toolbar">' + window.PMSUi.procMenu(procItems(), { title: 'Tiến trình Đánh giá cuối kỳ MoMo Talent 2026', link: true }) +
        (state.split ? '' : searchBox() + filterMenu()) +
        // Nút riêng của tab ẩn đi, nút Đổi chế độ xem trên thanh Chu kỳ bấm thay (như M-05 YER, chị chốt 18/12/2026)
        '<button class="btn btn-outline btn-sm split-view-btn" id="tx-mgr-split" type="button" aria-pressed="' + state.split + '" data-split="1"><i class="bx bx-columns"></i>Đổi chế độ xem</button>' +
      '</div>' +
      (state.split ? splitHtml(rows) :
        '<div class="myr-table-wrap tx-table-wrap"><table class="myr-table tx-table tx-role-' + state.role + '"><colgroup>' + colgroup() + '</colgroup>' +
          '<thead>' + head() + '</thead><tbody>' + (rows.length ? rows.map(row).join('') : emptyRow(cols)) + '</tbody></table></div>');
    bind(root);
  }

  /* Split View: danh sách trainee bên trái, chi tiết TX-06 nhúng bên phải (như tab Giữa năm của M-05) */
  function splitHtml(rows) {
    if (!state.spId || !rows.some(function (p) { return p.id === state.spId; })) state.spId = rows[0] ? rows[0].id : null;
    var cur = rows.filter(function (p) { return p.id === state.spId; })[0];
    return '<div class="sp-shell"><aside class="sp-left"><div class="sp-emp-list">' + rows.map(function (p) {
        var st = T.status(p);
        return '<div class="sp-ei' + (p.id === state.spId ? ' on' : '') + '" data-sp="' + esc(p.id) + '">' +
          '<div class="sp-av">' + esc(p.t.ini) + '</div><div class="sp-ec"><div class="sp-en">' + esc(p.t.name) + '</div>' +
          '<div class="sp-em">' + esc(p.t.login) + '</div><div class="sp-ect">' + esc(st.label) + '</div></div></div>';
      }).join('') + '</div><div class="sp-foot">' + rows.length + ' trainee</div></aside>' +
      '<section class="sp-right myr-sp-right"><div class="sp-toolbar myr-sp-toolbar">' +
        (cur ? '<button class="btn btn-outline btn-sm" type="button" data-open="' + esc(cur.id) + '"><i class="bx bx-link-external"></i>Mở toàn trang</button>' : '') +
      '</div>' + (cur ? '<iframe class="myr-sp-frame" title="Chi tiết đánh giá của trainee" src="' + esc(detailUrl(cur, true)) + '"></iframe>' : '') +
      '</section></div>';
  }

  function bind(root) {
    root.querySelectorAll('[data-role]').forEach(function (b) {
      b.addEventListener('click', function () { state.role = b.dataset.role; state.lm = ''; state.filterOpen = false; render(); });
    });
    root.querySelectorAll('[data-open]').forEach(function (n) {
      n.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = T.profile(n.dataset.open, ses.date);
        if (p) location.href = detailUrl(p, false);
      });
    });
    root.querySelectorAll('[data-rate]').forEach(function (n) {
      n.addEventListener('click', function (e) {
        e.stopPropagation();
        if (typeof window.hideTip === 'function') window.hideTip();
        openRate(T.profile(n.dataset.rate, ses.date));
      });
    });
    root.querySelectorAll('[data-sp]').forEach(function (n) {
      n.addEventListener('click', function () { state.spId = n.dataset.sp; render(); });
    });
    var split = root.querySelector('[data-split]');
    if (split) split.addEventListener('click', function () { state.split = !state.split; render(); });
    var tog = root.querySelector('[data-f-toggle]');
    if (tog) tog.addEventListener('click', function (e) { e.stopPropagation(); state.filterOpen = !state.filterOpen; render(); });
    var pop = root.querySelector('.filter-popover');
    if (pop) pop.addEventListener('click', function (e) { e.stopPropagation(); });
    var q = root.querySelector('[data-f="q"]');
    if (q) {
      q.addEventListener('input', function () {
        state.q = q.value;
        var pos = q.selectionStart;
        render();
        var again = el('tx-mgr-root').querySelector('[data-f="q"]');
        if (again) { again.focus(); again.setSelectionRange(pos, pos); }
      });
    }
    var lm = root.querySelector('[data-f="lm"]');
    if (lm) lm.addEventListener('change', function () { state.lm = lm.value; render(); });
    var clr = root.querySelector('[data-f-clear]');
    if (clr) clr.addEventListener('click', function () { state.lm = ''; render(); });
  }
  document.addEventListener('click', function (e) {
    if (state.filterOpen && !(e.target.closest && e.target.closest('#tx-mgr-root .filter-menu'))) { state.filterOpen = false; render(); }
  });

  function injectCss() {
    if (el('tx-mgr-css')) return;
    var st = document.createElement('style');
    st.id = 'tx-mgr-css';
    st.textContent =
      '.role-main-btn[hidden],.role-sub-btn[hidden]{display:none}' +
      '.tx-table-wrap{overflow-x:auto}' +
      // Bề rộng tối thiểu vừa đúng vùng nội dung ở 1440; cửa sổ hẹp hơn thì cuộn ngang, không ép chữ tràn ô
      '.tx-table{min-width:980px}.tx-table.tx-role-lm2{min-width:1100px}.tx-table.tx-role-hod{min-width:1140px}' +
      '.tx-table th:first-child,.tx-table td:first-child{padding-left:12px}' +
      // Cột điểm và kết quả căn giữa nên lề hẹp hơn, đủ chỗ cho hai nhãn Perf., Pot. in đậm ở vai HOD
      '.tx-table th.score,.tx-table td.score{padding-left:3px;padding-right:3px}' +
      '.tx-table .myr-emp-name{white-space:normal}' +
      '.tx-table .myr-manager{overflow-wrap:normal;word-break:normal}' +
      '.tx-table .myr-status{white-space:nowrap;font-size:11px;padding:3px 8px}' +
      // Khối kết quả nằm giữa ô, bên trong căn trái: tên kết quả thẳng lề với hai nhãn Perf., Pot. bên dưới (chị góp ý 13/12/2026)
      '.tx-res{display:inline-flex;flex-direction:column;align-items:flex-start;gap:4px;max-width:100%}' +
      // Kết quả tốt nghiệp: xanh là đạt (DS §0), Not pass màu xám trung tính
      // Kết quả trong bảng là chữ đậm, không là chip, để tên kết quả dài được xuống dòng mà không vỡ chip (skill §4b)
      '.tx-grad-txt{font-size:12px;font-weight:700;line-height:1.35;text-align:left;white-space:nowrap}' +
      '.tx-res-top{display:inline-flex;align-items:center;gap:4px}' +
      '.tx-res-tags{display:inline-flex;gap:3px;flex-wrap:nowrap;justify-content:flex-start}' +
      '.tx-mini{font-size:10.5px;font-weight:500;color:var(--z600);padding:0 4px;border:1px solid var(--z200);border-radius:var(--rxs);background:var(--z0);white-space:nowrap}' +
      // Điểm và mức in đậm, chữ Perf., Pot. giữ thường (chị góp ý 17/12/2026)
      '.tx-mini b{font-weight:700;color:var(--z900)}' +
      // Ô chấm trên lưới và popup (QL2, HOD), khuôn popup chấm điểm của YER M-05
      '.tx-rate-btn{display:inline-flex;flex-direction:column;align-items:flex-start;gap:4px;max-width:100%;padding:5px 6px;border:1px solid var(--z300);' +
        'border-radius:var(--rsm);background:var(--z0);font-family:inherit;cursor:pointer;transition:var(--t)}' +
      '.tx-rate-btn:hover{border-color:var(--brand);background:var(--brand-muted)}' +
      '.tx-rate-btn:focus-visible{outline:2px solid var(--brand-ring);outline-offset:1px}' +
      '.tx-rate-btn.ro{border-color:var(--z200);background:var(--z50)}.tx-rate-btn.ro:hover{border-color:var(--z300);background:var(--z100)}' +
      // Đã có kết quả: hiện như ô kết quả của các cột khác (không khung, cùng lề), rê chuột mới có khung để biết bấm được (chị góp ý 13/12/2026)
      '.tx-rate-btn:not(.empty){padding:0;border:0;max-width:none;background:none;border-radius:var(--rxs);font-size:inherit;line-height:inherit;vertical-align:middle}' +
      '.tx-rate-btn:not(.empty):hover,.tx-rate-btn:not(.empty):focus-visible{background:var(--brand-muted);box-shadow:0 0 0 4px var(--brand-muted);outline:none}' +
      '.tx-rate-btn.ro:not(.empty):hover{background:var(--z100);box-shadow:0 0 0 4px var(--z100)}' +
      '.tx-rate-btn.empty{padding:3px 6px 3px 10px}' +
      '.tx-rate-empty{display:inline-flex;align-items:center;gap:2px;font-size:12px;font-weight:500;color:var(--z700);white-space:nowrap}' +
      '.tx-rate-empty i{font-size:14px;color:var(--z500)}' +
      // Ô cần điền viền hồng đậm, cùng kiểu TX-06 (chị góp ý 13/12/2026)
      '.tx-pp-dlg select.op-select:not(:disabled),.tx-pp-dlg select.sc-select:not(:disabled),.tx-pp-dlg .tx-pp-text:not([readonly]){border-color:var(--brand)}' +
      // Khối Đánh giá Potential viền tím theo màu khu Potential của TX-06
      '.tx-pp-dlg #tx-pp-pot:not(:disabled),.tx-pp-dlg [data-pp-t="potComment"]:not([readonly]){border-color:#7759D2}' +
      '.tx-pp-dlg{width:min(960px,calc(100vw - 32px));max-width:none;max-height:calc(100vh - 32px);display:flex;flex-direction:column}' +
      '.tx-pp-dlg .pms-dlg-bd{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding:0}' +
      '.tx-pp-dlg .pms-dlg-ti{flex:none;margin:0;padding:15px 52px 13px 18px;background:#fbe4f0;border-bottom:1px solid #f3cfe1;border-radius:var(--r) var(--r) 0 0}' +
      '.tx-pp-dlg .pms-dlg-x{top:11px;right:14px}' +
      '.tx-pp-dlg .pms-dlg-tx{flex:1 1 auto;min-height:0;overflow-y:auto;padding:16px 18px 18px;color:var(--z700)}' +
      // Tiêu đề mục đánh số, cùng kiểu số mục và tên mục viết hoa của TX-06 (nhỏ hơn một bậc trong popup)
      '.tx-pp-sec{display:flex;align-items:center;gap:8px;margin:18px 0 6px;padding-top:14px;border-top:1px solid var(--z200)}' +
      '.tx-pp-sec.is-first{margin-top:0;padding-top:0;border-top:0}' +
      // Hai cột Performance | Potential, ngăn bằng đường kẻ mảnh; màn hẹp thì xếp dọc
      '.tx-pp-cols{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:36px;align-items:start}' +
      '.tx-pp-cols::before{content:"";position:absolute;top:0;bottom:0;left:50%;border-left:1px solid var(--z200)}.tx-pp-c{min-width:0}' +
      '.tx-pp-c .tx-pp-sec{margin-bottom:0}.tx-pp-c .tx-pp-flbl{margin-top:12px}' +
      '.tx-pp-dlg .tx-pp-def{display:flex;align-self:stretch}.tx-pp-dlg .tx-pp-def[hidden]{display:none}.tx-pp-dlg .tx-pp-def:empty{display:none}' +
      '.tx-pp-dlg .tx-pp-def .rt-def{flex:1;margin-top:8px;padding:9px 12px;line-height:1.5}' +
      '@media(max-width:760px){.tx-pp-cols{grid-template-columns:1fr}.tx-pp-cols::before{display:none}}' +
      // Dải kết quả: nền hồng nhạt, viền hồng nhạt, chữ đậm
      '.tx-pp-gradbox{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;padding:9px 12px;border:1px solid var(--brand-ring);border-radius:var(--rsm);background:var(--brand-muted)}' +
      '.tx-pp-gradlbl{font-size:13px;font-weight:600;color:var(--z900)}#tx-pp-auto{font-size:12px;color:var(--z600)}#tx-pp-auto strong{color:var(--z900);font-weight:600}' +
      '.tx-pp-ro{font-size:13px;line-height:1.55;color:var(--z900);white-space:pre-line}' +
      '.tx-pp-no{flex:none;display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--brand);color:var(--brand-fg);font-size:11px;font-weight:700}' +
      '.tx-pp-sec-t{font-size:13px;font-weight:700;color:var(--z900);text-transform:uppercase;letter-spacing:.3px}' +
      '#tx-pp-res{margin-top:8px}#tx-pp-res .tx-op-note+.tx-op-note{margin-top:4px}' +
      // Ô tìm kiếm như M-05 YER (DS COMPONENTS §18), hàng công cụ một hàng về bên phải
      '.tx-toolbar .search-box{position:relative}.tx-toolbar .search-box>i{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--z400);font-size:16px;pointer-events:none}' +
      '.tx-toolbar .search-box input{width:160px;height:30px;padding:0 10px 0 32px;border:1px solid var(--z200);border-radius:var(--rsm);font-size:13px;font-family:inherit;color:var(--z900);background:var(--z0);outline:none}' +
      '.tx-toolbar .search-box input:focus{border-color:var(--brand);outline:2px solid var(--brand-ring);outline-offset:1px}.tx-toolbar .search-box input::placeholder{color:var(--z400)}' +
      '.tx-pp-flbl{display:block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--z500);margin:10px 0 6px}' +
      // Ô chọn điểm và tên mức: chép kiểu popup chấm điểm trên lưới của YER M-05 (yer-manager.js không nạp ở TX-05)
      '.tx-pp-dlg .op-select{padding:5px 26px 5px 10px;border:1px solid var(--z300);border-radius:var(--rsm);font-family:inherit;font-size:13px;' +
        'font-weight:700;color:var(--z900);background:var(--z0);cursor:pointer;outline:none;appearance:none;-webkit-appearance:none;' +
        'background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'10\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'%23a1a1aa\' d=\'M7 10l5 5 5-5z\'/%3E%3C/svg%3E");' +
        'background-repeat:no-repeat;background-position:right 7px center}' +
      '.tx-pp-dlg .op-select:focus{border-color:var(--brand);outline:2px solid var(--brand-ring);outline-offset:1px}' +
      '.tx-pp-dlg .sc-lbl{height:20px;margin:0;padding:1px 7px;border-radius:var(--rxs);font-size:11px;font-weight:500;display:none;' +
        'align-items:center;white-space:nowrap;letter-spacing:.1px}' +
      '.tx-pp-dlg .sc-lbl.show{display:inline-flex;border:1px solid}' +
      '.tx-pp-dlg .lbl-xs,.tx-pp-dlg .lbl-ok{background:var(--ok-bg);color:var(--ok);border-color:var(--ok-bd)}' +
      '.tx-pp-dlg .lbl-good{background:var(--info-bg);color:var(--info);border-color:var(--info-bd)}' +
      '.tx-pp-dlg .lbl-need{background:var(--warn-bg);color:var(--warn);border-color:var(--warn-bd)}' +
      '.tx-pp-dlg .lbl-fail{background:var(--err-bg);color:var(--err);border-color:var(--err-bd)}' +
      '.tx-pp-dlg .ql-val{font-size:15px;font-weight:700;color:var(--z900)}' +
      '.tx-pp-def[hidden],#tx-pp-just[hidden]{display:none}' +
      '.tx-pp-def .rt-def{margin-top:8px}' +
      '.tx-pp-text{width:100%;border:1px solid var(--z200);border-radius:var(--rsm);padding:8px 10px;font-family:inherit;font-size:13px;color:var(--z900);' +
        'line-height:1.5;resize:vertical;background:var(--z0)}' +
      '.tx-pp-text::placeholder{color:var(--z400)}' +
      '.tx-pp-text:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 2px var(--brand-ring)}' +
      '.tx-pp-text[readonly]{background:var(--z50)}' +
      // Kết quả và dòng thay đổi: cùng kiểu với ô của vai ở thẻ Kết quả tốt nghiệp của TX-06
      '.tx-pp-dlg .tx-grad-txt{font-size:13px}' +
      '.tx-pp-until{display:flex;align-items:center;gap:5px;margin-top:14px;font-size:12px;font-weight:500;color:var(--z700)}' +
      '.tx-pp-until strong{font-weight:700;color:var(--z900)}' +
      '.tx-pp-text.tx-pp-miss,.tx-pp-field.tx-pp-miss .op-select{border-color:var(--err)!important;box-shadow:0 0 0 3px var(--err-bg)}' +
      '.tx-pp-misslist{display:flex;gap:8px;margin-bottom:12px;padding:9px 12px;border:1px solid var(--err-bd);border-radius:var(--rsm);background:var(--err-bg);font-size:12.5px;color:var(--z800)}' +
      '.tx-pp-misslist>i{font-size:16px;color:var(--err);flex:none;margin-top:1px}' +
      '.tx-pp-misslist ul{margin:3px 0 0;padding-left:16px}' +
      '.yer-req{color:var(--err);font-weight:700;margin-left:3px}' +
      '.tx-flash{display:inline-block;animation:txFlash 1.2s ease}' +
      '@keyframes txFlash{0%{transform:scale(1)}30%{transform:scale(1.08);box-shadow:0 0 0 6px var(--brand-ring);border-radius:50px}100%{transform:scale(1)}}' +
      '#tx-mgr-root .tx-table thead th{white-space:nowrap;vertical-align:middle}' +
      '.tx-th2{display:inline-block;line-height:1.35}' +
      '#tx-mgr-root .tx-emp-dom{display:block;margin-top:2px}' +
      '#tx-mgr-root .tx-emp-meta{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      // Họ tên một dòng (không vỡ thành hai dòng), dài quá thì `...`
      '#tx-mgr-root .myr-emp-name,#tx-mgr-root .myr-manager{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#tx-mgr-root .myr-emp,#tx-mgr-root .myr-emp-info{min-width:0}' +
      // Ô Vai trò đứng ngay cạnh nút NV báo cáo trực tiếp / gián tiếp như M-05 YER
      '#tx-mgr-root .role-sw-row{gap:8px}#tx-mgr-root .role-sub-group{margin-left:0}' +
      '.tx-th-info{font-size:13px;color:var(--z500);vertical-align:-2px;cursor:help;margin-left:2px}' +
      '.tx-th-info:hover,.tx-th-info:focus-visible{color:var(--brand);outline:none}' +
      '.tx-empty{padding:28px 12px;text-align:center;font-size:12.5px;color:var(--z500)}' +
      '.tx-empty-row td{cursor:default}' +
      '#tx-mgr-root .filter-menu{position:relative}' +
      '#tx-mgr-root .sp-shell{height:calc(100vh - 84px);min-height:520px}' +
      '#tx-mgr-root .sp-emp-list{min-height:0}' +
      '#tx-mgr-root .myr-sp-right{min-height:0;overflow:hidden}' +
      '#tx-mgr-root .myr-sp-frame{min-height:0;height:100%}';
    document.head.appendChild(st);
  }

  function boot() {
    injectCss();
    applyShell();
    render();
  }
  window.PMSTalentManager = { render: render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
