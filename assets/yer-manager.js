/* ═══════════════════════════════════════════════════════════
   YER Manager — panel Đánh giá cuối năm của màn Quản lý (M-05)
   Bám đúng ngôn ngữ thiết kế của panel Đánh giá giữa năm trong M-01:
   myr-process, myr-info, role-sw-row, list-toolbar (Bộ lọc, Split View), myr-table,
   và LM2, HOD chấm điểm ngay trên lưới kèm duyệt điểm cấp trước, upload điểm.
   Chỉ khác ở phần riêng của kỳ cuối năm và các enhancement 2H2026.
   Spec: YER-SPEC.md (§7 quyền xem, §30 ENH-E01, §33 ENH-E10, §27 ENH-E02)
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var Y, S, I, U;
  function lg() { return I.lang(); }
  function L(vi, en) { return lg() === 'en' ? en : vi; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function el(id) { return document.getElementById(id); }

  // Vai trò quản lý mà panel này phục vụ. Vai khác thì panel không dựng.
  var MGR_ROLES = ['lm', 'lm2', 'hod'];
  /* filters: các ô của Bộ lọc; selected: hồ sơ đã tick để duyệt điểm cấp trước (LM2, HOD);
     split, spEmp, spSearch: Split View như tab Giữa năm */
  /* sort: { key, dir: 'asc'|'desc' } khi người dùng bấm tiêu đề cột, null là thứ tự ưu tiên của §47 */
  var state = { filters: null, filterOpen: false, selected: {}, split: false, spEmp: null, spSearch: '', sort: null };
  // Màn Quản lý dùng cùng 5 mốc nghiệp vụ mà Nhân viên nhìn thấy. Hai bước xử lý
  // nội bộ của HR không thuộc quy trình chấm điểm của ba vai quản lý này.
  var MGR_STEPS = ['self', 'lm', 'lm2', 'hod', 'publish'];

  function role() {
    var r = S.session().role;
    return MGR_ROLES.indexOf(r) >= 0 ? r : 'lm';
  }
  /* Câu hướng dẫn gọi tên vai, không dùng `Bạn` (DS §19, cùng ROLE_NAME với M-06); mốc giờ ghi đủ
     `18:00 ngày dd/mm/yyyy` và in đậm khi nằm trong HTML (chốt 04/10/2026) */
  // Câu trong popup, tooltip viết đủ `Quản lý trực tiếp` (chị chốt 21/12/2026); nhãn, cột điểm vẫn viết tắt QLTT
  var ROLE_NAME = {
    lm: ['Quản lý trực tiếp', 'The line manager'],
    lm2: ['QL cấp 2', 'The second-level manager'],
    hod: ['HOD', 'The head of department']
  };
  function roleName(r) { return L(ROLE_NAME[r || role()][0], ROLE_NAME[r || role()][1]); }
  // Tên vai đứng giữa câu tiếng Anh viết thường (`the line manager`); đầu câu dùng roleName()
  function roleLow(r) { var n = roleName(r); return lg() === 'en' ? n.charAt(0).toLowerCase() + n.slice(1) : n; }
  // Tên vai viết đủ trong popup xác nhận (Quản lý trực tiếp, Quản lý cấp 2, Trưởng đơn vị)
  function roleFull(r) {
    var k = r || role();
    return k === 'lm' ? L('Quản lý trực tiếp', 'line manager') : k === 'lm2' ? L('QL cấp 2', 'second-level manager') : L('HOD', 'head of department');
  }
  // Điểm sắp ghi cao hơn điểm trần của hồ sơ nộp bổ sung (§27.3). over: [{ p, score }]
  function capText(x) {
    // Một câu chung cho mọi nơi báo điểm vượt mức (Y.ratingCapText), số in đậm
    return esc(Y.ratingCapText(x.p, numText(x.score), lg()).over).replace(/\d+(\.\d+)?/g, '<strong>$&</strong>');
  }
  function at18(d) {
    var t = esc(Y.fmt(d, lg()));
    return L('<strong>18:00 ngày ' + t + '</strong>', '<strong>18:00 on ' + t + '</strong>');
  }

  /* ── quy trình và thời gian ───────────────────
     Dải quy trình đã bỏ (chị chốt 08/10/2026), thay bằng nút Tiến trình đánh giá (PMSUi.procMenu) như E-05, M-06.
     Dùng cùng 5 bước của màn Nhân viên, nhưng danh sách Quản lý không gắn domain cá nhân vào từng bước.
     Mọi bước chỉ hiện hạn chót, bước của từng vai ghi đủ 18:00 (Y.stepDueText). */
  function stepItems() {
    var s = S.session();
    return window.PMS_YER_TIMELINE.steps
      .filter(function (st) { return MGR_STEPS.indexOf(st.key) >= 0; })
      .map(function (st) {
        var st8 = Y.stepState(st.key, s.date);
        return {
          key: st.key,
          name: lg() === 'en' ? st.en : st.vi,
          domain: '',
          date: Y.stepDueText(st.key, lg()),
          state: st8 === 'open' ? 'open' : st8 === 'closed' ? 'done' : 'todo'
        };
      });
  }


  /* Nhãn hai tab đánh giá nói giai đoạn của kỳ, cùng câu chữ và màu với E-05 và M-06 (§18.4) */
  function syncCycleLabels() {
    var now = S.session().date;
    [['cy-1-lbl', 'myr'], ['cy-2-lbl', 'yer']].forEach(function (pair) {
      var node = el(pair[0]);
      if (!node) return;
      var tab = Y.cycleTabLabel(pair[1], now, lg());
      node.textContent = tab.text;
      node.classList.toggle('yer-past-cycle-label', tab.past);
    });
  }

  /* ── danh sách ───────────────────────────────────────── */
  /* Thứ tự ưu tiên nằm ở model (§47) để luật chỉ viết một lần (DS §20.1). */
  function rosterRank(p) {
    return Y.managerRosterRank(role(), p);
  }

  function blankFilters() {
    return { emp: '', div: '', dept: '', team: '', lm1: '', lm2: '' };
  }

  function has(text, q) { return String(text || '').toLowerCase().indexOf(q.trim().toLowerCase()) >= 0; }
  function personText(person) { return person ? person.name + ' (' + person.login + ')' : ''; }

  function baseRoster() {
    return Y.roster(role(), { now: S.session().date });
  }

  /* Bộ lọc dùng cùng các ô với tab Giữa năm (MYR-SPEC), lọc trên roster đã lọc sẵn theo vai (§47). */
  function roster() {
    var f = state.filters;
    var list = baseRoster().filter(function (p) {
      var a = Y.actors(p);
      if (f.emp.trim() && !has(p.emp.name + ' (' + p.emp.login + ') ' + (p.emp.dept || '') + ' ' + (p.emp.team || ''), f.emp)) return false;
      if (f.div.trim() && !has(p.emp.div, f.div)) return false;
      if (f.dept.trim() && !has(p.emp.dept, f.dept)) return false;
      if (f.team.trim() && !has(p.emp.team, f.team)) return false;
      if (f.lm1.trim() && !has(personText(a.lm), f.lm1)) return false;
      if (f.lm2.trim() && !has(personText(a.lm2), f.lm2)) return false;
      return true;
    });
    // Giữ thứ tự ban đầu bên trong từng nhóm ưu tiên để danh sách không nhảy khó theo dõi.
    list = list.map(function (p, index) { return { p: p, index: index }; })
      .sort(function (a, b) {
        return rosterRank(a.p) - rosterRank(b.p) || a.index - b.index;
      })
      .map(function (item) { return item.p; });
    return sortList(list);
  }

  /* ── Sắp xếp theo cột (chốt 02/10/2026) ──────────────────
     Bấm tiêu đề cột: lần 1 A → Z (điểm tăng dần), lần 2 Z → A (điểm giảm dần), lần 3 về thứ tự ưu tiên của §47.
     Ô trống (chưa có điểm, chưa có quản lý) luôn nằm cuối dù sắp xếp chiều nào. Cùng giá trị thì giữ thứ tự ưu tiên. */
  function scoreOf(entry) { return entry == null || entry === '' ? null : Number(entry); }
  var SORT_COLS = {
    emp: { text: true, get: function (p) { return p.emp.name; } },
    lm1: { text: true, get: function (p) { var a = Y.actors(p).lm; return a ? a.name : null; } },
    lm2name: { text: true, get: function (p) { var a = Y.actors(p).lm2; return a ? a.name : null; } },
    status: { text: true, get: function (p) { return listStatus(p).label; } },
    self: { get: function (p) { return scoreOf(p.self && p.self.overall ? p.self.overall.score : null); } },
    lm: { get: function (p) { return scoreOf(p.lm && p.lm.overall ? p.lm.overall.score : null); } },
    lm2: { get: function (p) { return scoreOf(p.lm2 ? p.lm2.score : null); } },
    hod: { get: function (p) { return scoreOf(p.hod ? p.hod.score : null); } },
    final: { get: function (p) { return scoreOf(p.final ? p.final.score : null); } }
  };
  function sortList(list) {
    var sort = state.sort, col = sort && SORT_COLS[sort.key];
    if (!col) return list;
    var dir = sort.dir === 'desc' ? -1 : 1;
    return list.map(function (p, index) { return { p: p, index: index, v: col.get(p) }; })
      .sort(function (a, b) {
        var ea = a.v == null || a.v === '', eb = b.v == null || b.v === '';
        if (ea || eb) return (ea - eb) || a.index - b.index;
        var c = col.text ? String(a.v).localeCompare(String(b.v), 'vi', { sensitivity: 'base' }) : a.v - b.v;
        return c * dir || a.index - b.index;
      })
      .map(function (item) { return item.p; });
  }
  function sortTh(key, label, extra, cls) {
    var on = state.sort && state.sort.key === key ? state.sort.dir : '';
    var text = SORT_COLS[key].text;
    var tipText = on === 'asc'
      ? (text ? L('Đang xếp A → Z. Bấm để xếp Z → A', 'Sorted A to Z. Click for Z to A')
              : L('Đang xếp tăng dần. Bấm để xếp giảm dần', 'Sorted ascending. Click for descending'))
      : on === 'desc'
        ? L('Bấm để về thứ tự ưu tiên', 'Click to return to the priority order')
        : (text ? L('Sắp xếp A → Z', 'Sort A to Z') : L('Sắp xếp tăng dần', 'Sort ascending'));
    var icon = on === 'asc' ? 'bx-sort-up' : on === 'desc' ? 'bx-sort-down' : 'bx-sort-alt-2';
    var aria = on === 'asc' ? 'ascending' : on === 'desc' ? 'descending' : 'none';
    return '<th' + (cls ? ' class="' + cls + '"' : '') + ' aria-sort="' + aria + '">' +
      '<button type="button" class="yer-th-sort' + (on ? ' on' : '') + '" data-sort="' + key + '" aria-label="' + esc(label + ': ' + tipText) +
      '" data-tip="' + esc(tipText) + '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()">' +
      '<span>' + label + '</span><i class="bx ' + icon + '"></i></button>' + (extra || '') + '</th>';
  }
  function toggleSort(key) {
    var cur = state.sort && state.sort.key === key ? state.sort.dir : '';
    state.sort = cur === '' ? { key: key, dir: 'asc' } : cur === 'asc' ? { key: key, dir: 'desc' } : null;
    var thead = el('yer-mgr-thead');
    if (thead) { thead.innerHTML = headerRow(); bindHead(); }
    refreshRows();
  }
  // Tiêu đề bảng: nút sắp xếp và ô chọn tất cả. Dựng lại tiêu đề khi đổi chiều sắp xếp thì gắn lại.
  function bindHead() {
    document.querySelectorAll('#yer-mgr-thead [data-sort]').forEach(function (b) {
      b.addEventListener('click', function () { hideTip(); toggleSort(b.dataset.sort); });
    });
    var all = el('yer-mgr-all');
    if (all) all.addEventListener('change', function () {
      document.querySelectorAll('#yer-mgr-tbody [data-check-emp]:not(:disabled)').forEach(function (box) {
        box.checked = all.checked;
        if (all.checked) state.selected[box.dataset.checkEmp] = true;
        else delete state.selected[box.dataset.checkEmp];
      });
      syncBulk();
    });
  }

  function numText(value) {
    return Math.abs(value % 1) > 0 ? Number(value).toFixed(1) : String(value);
  }

  /* Dấu cảnh báo vượt mức đặt cạnh tag `Nộp trễ n ngày` ở cột Nhân viên (chị chốt 15/12/2026): đây là cảnh báo về tình trạng
     của nhân viên, không đặt ở ô điểm. Rê chuột: chỉ câu hình thức xử lý, không liệt kê điểm vượt mức (chị chốt 15/12/2026, §27.3). */
  function capFlag(p) {
    var a = [['lm', L('QLTT', 'line manager'), p.lm && p.lm.overall ? p.lm.overall.score : null],
      ['lm2', L('QL cấp 2', 'second-level manager'), p.lm2 ? p.lm2.score : null],
      ['hod', 'HOD', p.hod ? p.hod.score : null],
      // Màn Duyệt điểm HRBP upload: điểm HRBP tải lên chưa duyệt cũng được cảnh báo ở cột Nhân viên
      ['up', L('HRBP upload', 'HRBP upload'), (function () { var c = Y.calibrationState(p); return c && c.has && !c.approved ? c.score : null; })()]]
      .filter(function (x) { return x[2] != null && Y.overRatingCap(p, x[2]); });
    if (!a.length) return '';
    return capMarkHtml(Y.lateMeasureText(p, lg()));
  }
  function capMarkHtml(text) {
    return '<i class="bx bx-error yer-cap-mark" role="img" aria-label="' + esc(text) + '" data-tip="' + esc(text) +
      '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()"></i>';
  }

  /* Số điểm luôn nằm đúng giữa hàng ở mọi cột (chốt 30/09/2026). Dấu cảnh báo vượt mức không đặt ở ô điểm nữa mà ở cột
     Nhân viên (capFlag, chị chốt 15/12/2026). Không còn nhãn điểm do hệ thống tự lấy: cấp không đánh giá thì ô trống (§6, chị chốt 15/12/2026). */
  function scoreCell(value, p, r) {
    if (value == null || value === '') return '<span class="myr-score empty">—</span>';
    var old = p && r ? Y.prevPicTip(p, r, lg()) : '';
    return '<span class="yer-sc"' + (old ? hoverTip(old) : '') + '><span class="myr-score">' + esc(numText(value)) + '</span>' + byTag(p, r) + '</span>';
  }
  function hoverTip(text) { return ' data-tip="' + esc(text) + '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()"'; }
  /* Điểm do người cũ đánh giá trước khi HRBP đổi PIC (§13.3, chị chốt 15/12/2026): dòng nhỏ `(domain)` treo dưới số, rê chuột nói rõ là điểm của
     QLTT / QL cấp 2 / HOD cũ của nhân viên (16/12/2026). Người mới lưu lại điểm thì dòng này mất. */
  function byTag(p, r, own) {
    var by = p && r ? Y.prevPicScorer(p, r) : null;
    return by && by.login ? '<span class="yer-sc-by"' + (own ? hoverTip(Y.prevPicTip(p, r, lg())) : '') + '>(' + esc(by.login) + ')</span>' : '';
  }

  function empTags(p) {
    var tags = [];
    // ENH-E01: hồ sơ đã nộp đơn nghỉ việc phải nhận ra ngay ở danh sách
    if (p.resignFrom && !p.resigned) {
      // LWD = Last Working Day, dùng chung một cách gọi với màn của Nhân viên
      tags.push('<span class="emp-tag emp-tag-resigned" title="' +
        esc(L('Ngày làm cuối', 'Last working day')) + '">' + L('Ngày làm cuối: ', 'LWD: ') +
        esc(Y.fmt(p.resignFrom, lg())) + '</span>');
    }
    if (p.resigned) tags.push('<span class="emp-tag emp-tag-resigned">' + L('Đã nghỉ việc', 'Resigned') + '</span>');
    // ENH-E10: thai sản không bắt buộc tự đánh giá
    if (p.maternity) tags.push('<span class="emp-tag emp-tag-maternity">' + L('Đang nghỉ thai sản', 'On maternity leave') + '</span>');
    // ENH-E02: hồ sơ nộp trễ đi theo luồng riêng
    // Tag `Nộp trễ n ngày` kèm tooltip số ngày làm việc và lần nhắc (chị chốt 15/12/2026, H5); câu chữ ở model
    if (p.lateSubmission) tags.push('<span class="emp-tag emp-tag-late" data-tip="' + esc(Y.lateTagTip(p, lg())) +
      '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()">' + esc(Y.lateTagText(p, lg())) + '</span>' + capFlag(p));
    // Hết mọi lần nhắc mà không nộp bổ sung, đủ mục tiêu: QLTT vẫn chấm, cột điểm NV trống (chốt 02/10/2026)
    var st = Y.status(p, 'vi');
    if (st.noSelf && p.lateWindowOpen === false && Y.cmp(p.now, Y.step('self').to) > 0)
      tags.push('<span class="emp-tag emp-tag-noself">' + L('Không tự đánh giá', 'No self assessment') + '</span>');
    // Cấp quản lý không chấm trước hạn: ô điểm chỉ để `—`, không tag (chị chốt 15/12/2026, §6)
    if (!tags.length) return '';
    return '<div class="myr-emp-tags">' + tags.join('') + '</div>';
  }

  /* Bộ phận và vị trí chỉ một dòng, dài quá cột thì `...`, rê chuột xem đủ (chị chốt 05/10/2026, như tab Giữa năm) */
  function empMeta(p) {
    // Viết tắt để luôn đọc được trọn dòng; rê chuột thấy tên đầy đủ và vị trí (E7, chị chốt 16/12/2026)
    return '<div class="myr-emp-meta"><span' + hoverTip(Y.orgFull(p.emp)) + '>' + esc(Y.orgShort(p.emp)) + '</span></div>';
  }

  function mgrCell(person) {
    if (!person) return '<td><span class="myr-score empty">—</span></td>';
    return '<td><div class="myr-manager">' + esc(person.name) +
      '<span class="er-login">(' + esc(person.login || '') + ')</span></div></td>';
  }

  /* LM2 và HOD chấm ngay trên lưới như tab Giữa năm: có cột chọn để duyệt hàng loạt. */
  function gridRole() { return role() === 'lm2' || role() === 'hod'; }

  /* Tên cột nằm trong tối đa hai dòng ở màn 1440 (chị chốt 05/10/2026): cột Nhân viên hẹp lại, cột Điểm của Trưởng đơn vị
     đủ rộng cho `Trưởng đơn vị` một dòng, ⓘ đứng ngay sau tên cột. Cột Trạng thái đủ rộng cho trạng thái dài nhất
     (`Không yêu cầu Tự đánh giá`) nằm một dòng. */
  function colgroupHtml() {
    var r = role();
    function col(width) { return '<col style="width:' + width + '">'; }
    if (r === 'lm') {
      return col('21%') + col('15%') + col('10%') + col('10%') +
        col('11%') + col('12%') + col('11%') + col('10%');
    }
    if (r === 'lm2') {
      return col('3%') + col('14%') + col('11%') + col('15%') + col('9%') +
        col('9%') + col('12%') + col('10%') + col('9%') + col('8%');
    }
    return col('3%') + col('12%') + col('9%') + col('10%') + col('15%') + col('7%') +
      col('8%') + col('8%') + col('13%') + col('8%') + col('7%');
  }

  /* ⓘ ở tiêu đề cột điểm của chính vai (LM2, HOD): chấm và sửa được tới khi nào (§8.3, chốt 30/09/2026) */
  function rateInfo() {
    var win = Y.managerEditWindow(role(), { now: S.session().date });
    var from = Y.fmt(win.from, lg()), to = Y.fmt(win.to, lg());
    var R = roleName();
    var text = win.state === 'open'
      ? L('Bấm ô điểm để chọn, điểm được lưu ngay. Có thể chỉnh sửa tới 18:00 ngày ' + to + '.',
          'Click the cell to rate; it is saved at once. Can be edited until 18:00 on ' + to + '.')
      : win.state === 'future'
        ? L('Bước đánh giá của ' + R + ' mở từ ' + from + ' tới hết 18:00 ngày ' + to + '.',
            R + ' can rate from ' + from + ' until 18:00 on ' + to + '.')
        : L('Bước đánh giá của ' + R + ' đã kết thúc lúc 18:00 ngày ' + to + ', điểm chỉ còn để xem.',
            'The review step of ' + roleLow() + ' ended at 18:00 on ' + to + '; ratings are read-only.');
    return ' <i class="bx bx-info-circle yer-th-info" tabindex="0" role="img" aria-label="' + esc(text) + '" data-tip="' + esc(text) +
      '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()" onfocus="tip(this,this.dataset.tip)" onblur="hideTip()"></i>';
  }

  function headerRow() {
    var r = role();
    var cols = [];
    if (gridRole()) {
      cols.push('<th class="myr-check-cell"><input id="yer-mgr-all" class="myr-row-check" type="checkbox" aria-label="' +
        esc(L('Chọn tất cả nhân viên đủ điều kiện', 'Select all eligible employees')) + '" title="' +
        esc(L('Chọn tất cả nhân viên đủ điều kiện', 'Select all eligible employees')) + '"></th>');
    }
    cols.push(sortTh('emp', L('Nhân viên', 'Employee')));
    if (r === 'lm2' || r === 'hod') cols.push(sortTh('lm1', L('QLTT', 'Line manager')));
    if (r === 'hod') cols.push(sortTh('lm2name', L('QL cấp 2', 'Second-level manager')));
    cols.push(sortTh('status', L('Trạng thái', 'Status')));
    cols.push(sortTh('self', L('Điểm của NV', 'Employee'), '', 'score'));
    cols.push(sortTh('lm', L('Điểm của QLTT', 'Line manager'), '', 'score'));
    cols.push(sortTh('lm2', L('Điểm của QL cấp 2', 'Second level'), r === 'lm2' ? rateInfo() : '', 'score'));
    cols.push(sortTh('hod', L('Điểm của HOD', 'Head of dept'), r === 'hod' ? rateInfo() : '', 'score'));
    cols.push(sortTh('final', L('Điểm cuối cùng', 'Final'), '', 'score'));
    cols.push('<th class="score">' + L('Chức năng', 'Action') + '</th>');
    return '<tr>' + cols.join('') + '</tr>';
  }

  function canAct(p) {
    return Y.managerReviewState(role(), p).canEdit;
  }

  /* Nút ở cột Chức năng màu xám, chỉ AI Summary mang màu nhấn (chốt 30/09/2026).
     QLTT chấm ở màn chi tiết nên nút là bút (đánh giá, sửa) hoặc mắt (xem). LM2, HOD chấm ngay ở ô điểm
     trên lưới, nên nút chỉ còn một nghĩa: xem chi tiết đánh giá. */
  function actionBtn(p) {
    var active = canAct(p);
    var label, icon;
    if (gridRole()) {
      label = L('Xem chi tiết đánh giá', 'View review details');
      icon = 'bx-show';
    } else {
      var review = Y.managerReviewState(role(), p);
      // Nút bút nói luôn hạn cuối được sửa, lấy từ cùng helper với màn chi tiết (§8.3)
      var until = active ? L(' (tới ', ' (until ') + Y.dueText(Y.managerEditWindow(role(), p).to, lg()) + ')' : '';
      label = active
        ? (review.submitted ? L('Xem và chỉnh sửa', 'View and edit') : L('Xem và đánh giá', 'View and review')) + until
        : L('Xem', 'View');
      icon = active ? 'bx-edit-alt' : 'bx-show';
    }
    return '<button type="button" class="myr-action-btn" aria-label="' + esc(label) + '" data-tip="' + esc(label) +
      '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()" data-open-emp="' + esc(p.id) + '">' +
      '<i class="bx ' + icon + '"></i></button>';
  }

  function actionCell(p) {
    // Mọi vai có AI Summary ở cột Chức năng khi hồ sơ đã có điểm (QLTT thêm 04/10/2026), rồi nút xem / đánh giá.
    // LM2, HOD không có nút nhận xét riêng: bấm ô điểm là chấm và nhận xét (chốt 30/09/2026)
    return '<td class="myr-action-cell"><div class="yer-mgr-acts">' + aiBtn(p) + actionBtn(p) + '</div></td>';
  }

  /* Trạng thái trên danh sách: cùng câu chữ với tab Đánh giá giữa năm (chốt 30/09/2026).
     Màu theo luật PMSYer.managerStatusTone (chị chốt 16/12/2026, E4): hồng = tới lượt vai đang xem, xanh = đã xong, vàng = đang chờ, xám = không ai phải làm gì. */
  function listStatus(p) {
    // Nhãn lấy thẳng từ model (bộ trạng thái chốt 08/10/2026, §47); trạng thái `[Vai] đã đánh giá` có tooltip hạn chỉnh sửa
    var st = Y.status(p, lg());
    return { key: st.key, label: st.label, tone: Y.managerStatusTone(role(), p),
      tip: st.editUntil ? L('Có thể chỉnh sửa tới 18:00 ngày ' + Y.fmt(st.editUntil, lg()), 'Still editable until 18:00 on ' + Y.fmt(st.editUntil, lg()))
        // Từng gửi trong hạn, mục tiêu thay đổi nên phải gửi lại (§8.4, 30/12/2026)
        : p.voidedSelf && (st.key === 'need-self' || st.key === 'late-self') ? L('Mục tiêu thay đổi sau khi nhân viên gửi, nhân viên cần gửi lại Tự đánh giá', 'Goals changed after the submission; the employee needs to resubmit') : '' };
  }

  /* ── chấm điểm trên lưới (LM2, HOD) ──────────────────── */
  function myEntry(p) {
    return role() === 'lm2' ? p.lm2 : role() === 'hod' ? p.hod : null;
  }
  function prevScore(p) {
    if (role() === 'lm2') return p.lm && p.lm.overall ? p.lm.overall.score : null;
    if (role() === 'hod') return p.lm2 ? p.lm2.score : null;
    return null;
  }
  // Tên cấp trước trên nút và popup Đồng thuận điểm: viết như tên cột điểm (chị chốt 05/10/2026, thay LM1/LM2)
  function prevLabel() { return role() === 'lm2' ? L('QLTT', 'line manager') : L('QL cấp 2', 'second-level manager'); }

  function lockReason(p) {
    var win = Y.managerEditWindow(role(), p);
    if (win.state === 'future') return L('Mở từ ', 'Opens on ') + Y.fmt(win.from, lg());
    if (win.state === 'closed') return L('Đã hết hạn lúc 18:00 ngày ', 'Closed at 18:00 on ') + Y.fmt(win.to, lg());
    return role() === 'lm2'
      ? L('Chỉ mở sau khi QLTT gửi đánh giá', 'Opens once the line manager submits')
      : L('Chỉ mở sau khi QL cấp 2 lưu điểm', 'Opens once the second-level manager saves a rating');
  }

  var SCORE_OPTIONS = ['1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5'];

  // AI Summary nằm ở cột Chức năng của từng dòng, bấm mới chạy (§14, chốt 30/09/2026)
  function aiBtn(p) {
    if (!p.self && !p.lm) return '';
    var label = L('AI Summary: tóm tắt nhanh đánh giá', 'AI Summary: quick review summary');
    return '<button type="button" class="yer-ai-btn" aria-label="' + esc(label) + '" data-tip="' + esc(label) +
      '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()" data-ai-emp="' + esc(p.id) + '">' +
      U.aiIcon() + '</button>';
  }

  /* Ô điểm của chính vai (góp ý UT E5, chị chốt 16/12/2026): bấm ô mở danh sách 9 mức ngay tại ô, chọn là lưu. Nhận xét có nút riêng cạnh ô
     (xám chưa có, hồng đã có), mở popup. Hết quyền sửa thì ô chỉ còn số, nút nhận xét mở popup chỉ xem; chưa có điểm thì ô khóa. */
  function ratingCell(p) {
    var mine = myEntry(p);
    var has = mine && mine.score != null;
    var active = !p.stopped && !p.resigned && canAct(p);
    var score;
    // Hết hạn mà chưa có điểm thì để `—` như mọi cấp không đánh giá (§6); chỉ lúc chưa tới lượt mới là ô khóa có lý do
    var locked = !active && !has && !p.stopped && !p.resigned && Y.managerEditWindow(role(), p).state !== 'closed';
    if (active || locked) {
      var tipText = active ? (has ? L('Bạn có thể sửa điểm', 'You can edit this rating') : L('Bấm để chọn điểm', 'Click to rate')) : lockReason(p);
      score = '<button type="button" class="yer-rt-btn' + (has ? '' : ' empty') + (active ? '' : ' ro') + '" data-rate-emp="' + esc(p.id) +
        '" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(L('Điểm toàn diện của bạn: ', 'Your overall rating: ') + (has ? numText(mine.score) : L('chưa chọn', 'not rated'))) +
        '" data-tip="' + esc(tipText) + '" onmouseenter="if(this.getAttribute(\'aria-expanded\')!==\'true\')tip(this,this.dataset.tip)" onmouseleave="hideTip()"' +
        (active ? '' : ' disabled') + '>' +
        '<span>' + (has ? esc(numText(mine.score)) : esc(L('Chọn điểm', 'Rate'))) + '</span>' +
        (active ? '<i class="bx bx-chevron-down"></i>' : '') + '</button>' +
        (has ? byTag(p, role(), true) : '');
    } else {
      score = scoreCell(has ? mine.score : null, p, role());
    }
    return '<div class="yer-rt-cell"><span class="yer-rt-box">' + score + '</span>' + noteBtn(p, mine, has, active) + '</div>';
  }
  function noteBtn(p, mine, has, active) {
    // Không có gì để ghi hay xem thì chừa đúng chỗ của nút, số điểm các dòng vẫn thẳng cột
    if (!active && (!has || p.stopped || p.resigned)) return '<span class="yer-rt-note ghost" aria-hidden="true"></span>';
    var noted = !!(mine && mine.comment);
    var oldNote = noted && Y.prevPicNote(p, role(), lg(), active);
    var label = oldNote && active ? L('Xem và sửa nhận xét của ', 'View and edit the comment from ') + Y.prevPicName(role(), lg())
      : !active ? lockReason(p) + (noted ? L('. Bấm để xem nhận xét.', '. Click to view the comment.') : L('. Bấm để xem lịch sử chỉnh sửa.', '. Click to view the edit history.'))
      : noted ? L('Xem và sửa nhận xét', 'View and edit the comment') : L('Thêm nhận xét', 'Add a comment');
    return '<button type="button" class="yer-rt-note' + (noted ? ' on' : '') + '" data-note-emp="' + esc(p.id) + '" aria-label="' + esc(label) + '" data-tip="' + esc(label) +
      '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()"><i class="bx ' + (noted ? 'bx-comment-detail' : active ? 'bx-comment-add' : 'bx-comment') + '"></i></button>';
  }

  /* Danh sách 9 mức mở tại ô điểm. Đặt ở body và định vị fixed để khung bảng không cắt; thiếu chỗ bên dưới thì mở lên trên. Bàn phím: mũi tên, Enter, Esc.
     Hồ sơ bị giới hạn điểm: chỉ một box ở đầu danh sách, không đánh dấu từng mức, không chặn chọn (§27.3). */
  var rateMenu = null;
  function closeRateMenu(refocus) {
    if (!rateMenu) return;
    var m = rateMenu;
    rateMenu = null;
    document.removeEventListener('mousedown', m.outside, true);
    window.removeEventListener('scroll', m.scroll, true);
    window.removeEventListener('resize', m.place);
    m.node.remove();
    m.btn.setAttribute('aria-expanded', 'false');
    defTip();
    if (refocus) m.btn.focus();
  }
  function defTip(node, text) {
    var flt = el('flt');
    if (!node) { if (flt) flt.style.maxWidth = ''; hideTip(); return; }
    if (flt) flt.style.maxWidth = '300px';
    tip(node, text);
  }
  function openRateMenu(p, btn) {
    var again = rateMenu && rateMenu.btn === btn;
    closeRateMenu();
    if (again) return;
    hideTip();
    var mine = myEntry(p), cur = mine && mine.score != null ? String(mine.score) : '';
    var cap = Y.lateCapShortHtml(p, lg());
    var node = document.createElement('div');
    node.className = 'yer-rt-menu';
    node.innerHTML = (cap ? '<div class="yer-rt-cap"><i class="bx bx-error"></i><span>' + cap + '</span></div>' : '') +
      '<div role="listbox" aria-label="' + esc(L('Điểm toàn diện của ', 'Overall rating for ') + p.emp.name) + '">' + SCORE_OPTIONS.map(function (v) {
        return '<button type="button" role="option" class="yer-rt-opt' + (v === cur ? ' on' : '') + '" aria-selected="' + (v === cur) + '" data-v="' + v + '"><b>' + v + '</b>' +
          '<span>' + (v.indexOf('.') < 0 ? esc(Y.scoreLabel(Number(v), lg())) : '') + '</span>' + (v === cur ? '<i class="bx bx-check"></i>' : '') + '</button>';
      }).join('') + '</div>';
    document.body.appendChild(node);
    function place() {
      var r = btn.getBoundingClientRect(), h = node.offsetHeight, w = node.offsetWidth;
      var below = r.bottom + 4 + h <= window.innerHeight - 8;
      node.style.top = Math.max(8, below ? r.bottom + 4 : r.top - h - 4) + 'px';
      node.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
    }
    place();
    btn.setAttribute('aria-expanded', 'true');
    var opts = [].slice.call(node.querySelectorAll('.yer-rt-opt'));
    rateMenu = { node: node, btn: btn,
      outside: function (e) { if (!node.contains(e.target) && !btn.contains(e.target)) closeRateMenu(); },
      scroll: function (e) { if (!node.contains(e.target)) closeRateMenu(); },
      place: place };
    document.addEventListener('mousedown', rateMenu.outside, true);
    window.addEventListener('scroll', rateMenu.scroll, true);
    window.addEventListener('resize', place);
    opts.forEach(function (o, i) {
      var def = Y.scoreDefinition(Number(o.dataset.v), lg());
      o.addEventListener('mouseenter', function () { defTip(o, def); });
      o.addEventListener('mouseleave', function () { defTip(); });
      o.addEventListener('click', function (e) { e.stopPropagation(); pickRate(p, o.dataset.v, cur); });
      o.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? opts.length - 1 : null;
        if (to != null) { e.preventDefault(); opts[(to + opts.length) % opts.length].focus({ preventScroll: true }); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeRateMenu(true); }
        else if (e.key === 'Tab') closeRateMenu(true);
      });
    });
    (opts.filter(function (o) { return o.dataset.v === cur; })[0] || opts[0]).focus({ preventScroll: true });
  }
  // Chọn là lưu ngay, giữ nhận xét đã có; chọn lại đúng mức cũ thì không ghi thêm lịch sử
  function pickRate(p, v, cur) {
    closeRateMenu();
    if (v !== cur) {
      saveMine(p, Number(v), null, 'grid');
      U.toast(L('Đã lưu điểm ' + v + ' của ' + p.emp.name, 'Rating ' + v + ' saved for ' + p.emp.name));
      refreshRows(true);
    }
    var again = document.querySelector('#yer-mgr-tbody [data-rate-emp="' + p.id + '"]');
    if (again) again.focus({ preventScroll: true });
  }

  /* Tick được mọi dòng còn quyền chấm, kể cả dòng cấp trước không đánh giá (chị chốt 15/12/2026): không còn tự đồng bộ nên
     cấp trước có thể trống; popup Đồng thuận điểm tách riêng nhóm này và nhắc người xem tự đánh giá (§6). */
  function canTick(p) {
    return gridRole() && canAct(p);
  }
  function canApprove(p) {
    return canTick(p) && prevScore(p) != null;
  }

  function rowHtml(p) {
    var r = role();
    var st = listStatus(p);
    // Dùng resolver chung của model để không làm trống cột Quản lý khi seed nhân viên
    // chưa lặp lại dữ liệu tổ chức. Đây cũng là nguồn dựng actor của timeline/detail.
    var actors = Y.actors(p);
    var cells = [];
    if (gridRole()) {
      var ok = canTick(p);
      cells.push('<td class="myr-check-cell"><input class="myr-row-check" type="checkbox" data-check-emp="' + esc(p.id) +
        '" aria-label="' + esc(L('Chọn ', 'Select ') + p.emp.name) + '" title="' +
        esc(ok ? L('Chọn để đồng thuận điểm', 'Select to agree') : L('Không còn trong thời gian đánh giá', 'Outside the review window')) + '"' +
        (state.selected[p.id] ? ' checked' : '') + (ok ? '' : ' disabled') + '></td>');
    }
    cells.push('<td><div class="myr-emp"><div class="myr-emp-info">' +
      '<div class="myr-emp-name">' + esc(p.emp.name) + ' <span class="er-login">(' + esc(p.emp.login) + ')</span></div>' +
      empMeta(p) +
      empTags(p) + '</div></div></td>');
    if (r === 'lm2' || r === 'hod') cells.push(mgrCell(actors.lm));
    if (r === 'hod') cells.push(mgrCell(actors.lm2));
    cells.push('<td><span class="myr-status ' + st.tone + '"' + (st.tip ? btnTip(st.tip) : '') + '>' + esc(st.label) + '</span></td>');
    cells.push('<td class="score">' + scoreCell(p.self && p.self.overall ? p.self.overall.score : null) + '</td>');
    cells.push('<td class="score">' + scoreCell(p.lm && p.lm.overall ? p.lm.overall.score : null, p, 'lm') + '</td>');
    cells.push('<td class="score">' + (r === 'lm2' ? ratingCell(p) : scoreCell(p.lm2 ? p.lm2.score : null, p, 'lm2')) + '</td>');
    cells.push('<td class="score">' + (r === 'hod' ? ratingCell(p) : scoreCell(p.hod ? p.hod.score : null, p, 'hod')) + '</td>');
    cells.push('<td class="score">' + scoreCell(p.final ? p.final.score : null) + '</td>');
    cells.push(actionCell(p));
    return '<tr data-emp="' + esc(p.id) + '">' + cells.join('') + '</tr>';
  }

  function clock() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  /* Ghi điểm của vai đang xem kèm một dòng lịch sử (§47). source: grid, approve-prev, upload (chỉ để truy vết) */
  function saveMine(p, score, comment, source) {
    var mine = myEntry(p);
    var text = comment != null ? comment : (mine ? mine.comment || '' : '');
    var at = S.session().date, time = clock();
    // Điểm cao hơn mức tối đa chỉ lưu được sau khi người chấm xác nhận (§27.3); ghi lại để truy vết
    var capConfirmed = Y.overRatingCap(p, score) ? { max: Y.lateMeasure(p).cap, score: score, at: at } : null;
    // Ghi người lưu (`by`): sau khi đổi PIC, bản lưu của người mới thay bản của người cũ (§13.3)
    var by = Y.actors(p)[role()] || null;
    // Đổi điểm mà không mở phần nhận xét (chọn trên bảng, ghi hàng loạt): nhận xét giữ lại vẫn là của người đã viết, không đổi sang tên người mới
    var prev = Y.scorer(p, role());
    var commentBy = comment == null && text ? (mine.commentBy || (by && prev && prev.login !== by.login ? prev : null)) : null;
    S.setAct(p.id, role(), { commentBy: commentBy, score: score, comment: text, at: at, time: time, source: 'manual', capConfirmed: capConfirmed, by: by });
    S.setAct(p.id, role() + 'Log', { items: Y.nextManagerLog(role(), p,
      { at: at, time: time, score: score, comment: text, commentBy: commentBy, source: source || 'grid', by: by }) });
    // Đang ở khung chia đôi: khung chi tiết đang mở nạp lại để thấy điểm vừa lưu
    var frame = state.split && el('yer-mgr-sp-frame');
    if (frame && frame.contentWindow) frame.contentWindow.location.reload();
  }

  /* Lịch sử chỉnh sửa trong popup, thu gọn mặc định; nội dung là khối dùng chung PMSUi.historyHtml (chị chốt 16/12/2026) */
  function historyHtml(p) {
    var n = Y.historyVersions(role(), p, lg()).length;
    return n ? '<details class="yer-cm-log"><summary><i class="bx bx-history"></i>' + L('Lịch sử chỉnh sửa', 'Edit history') + ' (' + n + ')</summary>' + U.historyHtml(role(), p) + '</details>' : '';
  }

  // Khung popup (header nền hồng nhạt) là khung chung ở PMSUi.dialog
  function dialog(o) { return U.dialog(o); }

  function findProfile(id) {
    return Y.profile(id, S.session().date);
  }

  /* Popup điểm và nhận xét toàn diện của LM2, HOD. Điểm bắt buộc, nhận xét tùy chọn (§3, §48).
     Mở ngay khi bấm ô điểm trên lưới. Chỉ khi bấm `Xác nhận` điểm mới được ghi (kèm một dòng lịch sử);
     `Hủy`, dấu x hay Esc thì không ghi gì. keep: nội dung đang nhập, giữ lại khi phải mở lại vì chưa chọn điểm. */
  function openComment(p, keep) {
    var mine = myEntry(p) || {};
    var active = canAct(p);
    var draftScore = keep ? keep.score : mine.score;
    var draftText = keep ? keep.comment : (mine.comment || '');
    var who = role() === 'lm2' ? L('QL cấp 2', 'Second-level manager') : L('HOD', 'Head of department');
    var until = Y.fmt(Y.managerEditWindow(role(), p).to, lg());
    var prevNote = Y.prevPicNote(p, role(), lg(), active);
    // Popup đủ chỗ nên ghi nguyên câu hình thức xử lý như M-06, không rút gọn (chị chốt 16/12/2026); không nhắc lại điểm đang chọn
    var capLine = Y.lateCapNoticeHtml(p, lg());
    var html =
      // Người mới thấy điểm, nhận xét của người cũ: nói rõ của ai và sửa được (chị chốt 16/12/2026)
      (prevNote ? '<p class="yer-cm-prev">' + esc(prevNote) + '</p>' : '') +
      // Hình thức xử lý đứng trên ô chấm điểm để người chấm đọc trước khi chọn (chốt 30/09/2026)
      (capLine ? '<div class="yer-cm-cap"><i class="bx bx-error"></i><span>' + capLine + '</span></div>' : '') +
      '<div class="yer-cm-score">' +
        '<span class="yer-cm-flbl">' + L('Điểm toàn diện', 'Overall rating') +
          (active ? '<span class="yer-req" aria-hidden="true">*</span>' : '') + '</span>' +
        // Cùng component chọn điểm với màn chi tiết: tên mức có màu (§41.2b). Ô Ý nghĩa thang điểm chỉ hiện
        // khi đang chọn điểm; mở lại popup của điểm đã xác nhận thì ẩn cho tới khi đổi điểm.
        '<div id="yer-cm-rating"></div>' +
        '<div id="yer-cm-def" class="yer-cm-def" data-shown="' + (keep || draftScore == null || draftScore === '' ? '1' : '0') + '"></div></div>' +
      '<label class="yer-cm-flbl" for="yer-cm-text">' + L('Nhận xét', 'Comment') + '</label>' +
      '<textarea id="yer-cm-text" class="yer-cm-text" rows="2" maxlength="1000"' + (active ? '' : ' readonly') +
        ' placeholder="' + esc(L('Kết quả và đóng góp nổi bật của nhân viên trong năm',
          'Key results and contribution of the employee this year')) + '">' + esc(draftText) + '</textarea>' +
      '<div class="yer-cm-foot">' +
        (active ? '<span class="yer-cm-until"><i class="bx bx-time-five"></i>' +
          L('Có thể chỉnh sửa tới <strong>18:00 ngày ' + esc(until) + '</strong>', 'Editable until <strong>18:00 on ' + esc(until) + '</strong>') + '</span>' +
          '<span id="yer-cm-count" class="yer-cm-count">' + String(draftText).length + ' / 1000</span>' : '') + '</div>' +
      historyHtml(p);
    var cur = { score: draftScore, comment: draftText };
    dialog({
      title: L('Đánh giá toàn diện của ', 'Overall review by ') + who,
      className: 'yer-cm-dlg',
      html: html,
      buttons: active ? [
        { label: L('Hủy', 'Cancel'), variant: 'quiet' },
        { label: L('Xác nhận', 'Confirm'), variant: 'default', icon: 'bx-check', act: function () {
            if (cur.score == null || cur.score === '') {
              U.toast(L('Cần chọn điểm toàn diện trước khi lưu', 'Select an overall rating before saving'));
              openComment(p, cur);
              return;
            }
            saveMine(p, Number(cur.score), cur.comment.trim(), 'grid');
            U.toast(L('Đã lưu đánh giá', 'Review saved'));
            refreshRows(true);
          } }
      ] : [{ label: L('Đóng', 'Close'), variant: 'default' }]
    });
    U.rating(el('yer-cm-rating'), {
      step: 'half',
      value: draftScore == null || draftScore === '' ? null : Number(draftScore),
      readonly: !active,
      defInto: '#yer-cm-def',
      onChange: function (v) {
        cur.score = v;
        var def = el('yer-cm-def');
        if (def) def.dataset.shown = '1';
      }
    });
    // Tên nhân viên nằm ở dải đầu popup, dưới tiêu đề (chị chốt 16/12/2026). Không còn thẻ điểm các cấp: điểm đã có trên bảng
    var head = document.querySelector('.yer-cm-dlg .pms-dlg-ti');
    if (head) head.insertAdjacentHTML('beforeend', '<div class="yer-dlg-who">' + L('Nhân viên:', 'Employee:') + ' <strong>' + esc(p.emp.name) +
      '</strong> (' + esc(p.emp.login) + ')</div>');
    var box = el('yer-cm-text');
    // Mở popup là để nhận xét: con trỏ vào ô nhận xét ngay, ô viền hồng có quầng sáng (chị chốt 16/12/2026)
    if (box && active) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
    if (box) box.addEventListener('input', function () {
      cur.comment = box.value;
      el('yer-cm-count').textContent = box.value.length + ' / 1000';
    });
  }

  /* AI Summary: nội dung và popup dùng chung với M-06, ở assets/yer-ai.js (§14) */
  function openAi(p) { window.PMSYerAi.openSummary(p); }

  /* ── duyệt điểm cấp trước và upload điểm ─────────────── */
  /* Bảng chọn trong popup (Duyệt điểm cấp trước, Xem trước điểm từ file): khung bảng .myr-table của danh sách,
     cuộn trong khung, tiêu đề bảng đứng yên. cols: [{ label, cls }], rows: chuỗi <tr> đã dựng. */
  function pickTable(cols, rows, check) {
    return '<div class="yer-pick-wrap"><table class="myr-table yer-pick-table"><thead><tr>' +
      (check ? '<th class="myr-check-cell"><input type="checkbox" class="myr-row-check" id="yer-pick-all" aria-label="' +
        esc(L('Chọn tất cả', 'Select all')) + '"></th>' : '') +
      cols.map(function (c) { return '<th' + (c.cls ? ' class="' + c.cls + '"' : '') + '>' + c.label + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function hasMine(p) { var m = myEntry(p); return !!(m && m.score != null); }

  /* Đồng thuận điểm cấp trước (tên cũ Duyệt điểm cấp trước, đổi 15/12/2026; chị chốt lại 07/10/2026, thay popup có sẵn danh sách của 05/10/2026): tick chọn nhân viên trên bảng,
     nút chỉ bấm được khi đã tick, số trên nút là số người đã tick. Bấm nút mở MỘT popup xác nhận: số nhân viên được duyệt,
     và các trường hợp điểm cao hơn mức tối đa của hồ sơ nộp trễ (nếu có) kèm ô tick xác nhận (§27.3). */
  function approveCandidates() { return baseRoster().filter(canTick); }
  function approveSelected() {
    return approveCandidates().filter(function (p) { return state.selected[p.id]; });
  }

  /* Popup ghi điểm hàng loạt chia 3 vùng (chị duyệt 21/12/2026), dùng cho Đồng thuận điểm cấp trước và Duyệt điểm HRBP upload:
     câu dẫn nói tổng số người được áp dụng; rồi theo thứ tự (1) Được áp dụng điểm: chỉ ghi số người, người đang có điểm sẽ bị thay thì gom
     một dòng, bấm icon mới mở danh sách; (2) Được áp dụng điểm, cần lưu ý: điểm cao hơn mức tối đa do nộp trễ, nói lý do một lần, mỗi người
     một dòng kèm điểm; (3) Chưa áp dụng được: cấp trước chưa có điểm, việc cần làm. Vùng trống thì ẩn. Danh sách dọc, không kẻ ngăn dòng,
     không khung vàng. src: nguồn điểm trong câu (`của Quản lý trực tiếp`, `HRBP upload`); PMSUi.dialog tự viết tắt QLTT sau tiêu đề. */
  function zonesHtml(o) {
    function who(p) { return '<span class="yer-zn-nm">' + esc(p.emp.name) + ' <span class="er-login">(' + esc(p.emp.login) + ')</span></span>'; }
    function staff(n) { return n + L(' nhân viên', n === 1 ? ' employee' : ' employees'); }
    function zone(icon, cls, head, sub, rows, extra) {
      return '<div class="yer-zn"><div class="yer-zn-hd"><i class="bx ' + icon + ' ' + cls + '"></i><span>' + head + '</span></div>' +
        (sub ? '<div class="yer-zn-sub">' + sub + '</div>' : '') + (extra || '') +
        (rows ? '<div class="yer-zn-rows">' + rows + '</div>' : '') + '</div>';
    }
    var total = o.normal.length + o.over.length, html = '';
    if (total) html += '<p class="yer-approve-lead">' + L('Hệ thống sẽ áp dụng điểm ' + o.src + ' làm điểm của ' + roleFull() + ' cho <strong>' + staff(total) + '</strong>.',
      'The system will apply the ' + o.srcEn + ' rating as the ' + roleFull() + ' rating for <strong>' + staff(total) + '</strong>.') + '</p>';
    if (o.normal.length) {
      var rep = o.normal.filter(o.replaced || function () { return false; });
      html += zone('bx-check-circle', 'yer-zn-ok', L('Được áp dụng điểm: ', 'Rating applied: ') + staff(o.normal.length),
        rep.length ? L('Có ' + rep.length + ' nhân viên đang có điểm ' + roleFull() + ' sẽ được thay bằng điểm mới.',
          rep.length + ' employee' + (rep.length === 1 ? ' has' : 's have') + ' a ' + roleFull() + ' rating that will be replaced.') +
          '<button type="button" class="yer-zn-tg" aria-expanded="false" aria-label="' + esc(L('Xem danh sách', 'Show list')) + '"><i class="bx bx-chevron-down"></i></button>' : '',
        '', rep.length ? '<div class="yer-zn-rows yer-zn-more" hidden>' + rep.map(function (p) { return '<div class="yer-zn-row">' + who(p) + '</div>'; }).join('') + '</div>' : '');
    }
    if (o.over.length) {
      html += zone('bx-error', 'yer-zn-warn', L('Được áp dụng điểm, cần lưu ý: ', 'Rating applied, please check: ') + staff(o.over.length),
        L((o.over.length === 1 ? 'Nhân viên' : 'Các nhân viên này') + ' nộp trễ Tự đánh giá nên điểm toàn diện tối đa là 3. Điểm ' + o.src + ' đang cao hơn mức này và sẽ vẫn được áp dụng.',
          (o.over.length === 1 ? 'The employee' : 'These employees') + ' submitted the self assessment late, so the maximum overall rating is 3. The ' + o.srcEn + ' rating is higher and will still be applied.'),
        o.over.map(function (r) { return '<div class="yer-zn-row">' + who(r.p) + '<strong class="yer-zn-ov">' + esc(numText(r.score)) + '</strong></div>'; }).join(''));
    }
    if (o.noPrev && o.noPrev.length) {
      html += zone('bx-minus-circle', 'yer-zn-off', L('Chưa áp dụng được: ', 'Not applied: ') + staff(o.noPrev.length),
        L(o.prevName + ' chưa có điểm cho ' + (o.noPrev.length === 1 ? 'nhân viên này' : 'các nhân viên này') + '. Bạn cần tự chọn điểm trên danh sách.',
          'The ' + o.prevName + ' has no rating for ' + (o.noPrev.length === 1 ? 'this employee' : 'these employees') + '. Choose a rating in the list.'),
        o.noPrev.map(function (p) { return '<div class="yer-zn-row">' + who(p) + '</div>'; }).join(''));
    }
    return html;
  }
  // Mở, thu gọn danh sách người sẽ bị thay điểm (icon mũi tên)
  function bindZones(dlg) {
    var tg = dlg && dlg.node && dlg.node.querySelector('.yer-zn-tg');
    if (!tg) return;
    tg.addEventListener('click', function () {
      var list = dlg.node.querySelector('.yer-zn-more'), open = list.hidden;
      list.hidden = !open;
      tg.setAttribute('aria-expanded', open ? 'true' : 'false');
      tg.setAttribute('aria-label', open ? L('Thu gọn', 'Collapse') : L('Xem danh sách', 'Show list'));
      tg.classList.toggle('open', open);
    });
  }

  function openApprove() {
    var picked = approveSelected();
    if (!picked.length) return;
    var prevName = roleFull(role() === 'lm2' ? 'lm' : 'lm2');
    var ok = picked.filter(function (p) { return prevScore(p) != null; });
    var noPrev = picked.filter(function (p) { return prevScore(p) == null; });
    var rows = ok.map(function (p) { return { p: p, score: Number(prevScore(p)) }; });
    var over = rows.filter(function (r) { return Y.overRatingCap(r.p, r.score); });
    // Người đã có điểm của vai đang xem: duyệt là ghi đè điểm đó, nói ở dòng dưới câu dẫn (chị chốt 08/10/2026)
    var replaced = ok.filter(hasMine).length;
    var zones = { src: 'của ' + prevName, srcEn: prevName, prevName: prevName, noPrev: noPrev, over: over, replaced: hasMine,
      normal: rows.filter(function (r) { return over.indexOf(r) < 0; }).map(function (r) { return r.p; }) };
    if (!rows.length) {
      // Mọi người đã tick đều thiếu điểm cấp trước: chỉ báo, không có nút Đồng thuận điểm
      dialog({
        title: L('Không thể đồng thuận điểm của ' + prevName, 'Cannot agree with the ' + prevName + ' ratings'),
        className: 'yer-pick-dlg',
        html: zonesHtml(zones),
        buttons: [{ label: L('Đóng', 'Close'), variant: 'default' }]
      });
      return;
    }
    bindZones(dialog({
      // `Xác nhận đồng thuận điểm của QLTT` / `... của QL cấp 2` (chị chốt 08/10/2026, đổi `duyệt` thành `đồng thuận` 15/12/2026)
      title: L('Xác nhận đồng thuận điểm của ' + prevName, 'Confirm agreeing with the ' + prevName + ' ratings'),
      className: 'yer-pick-dlg',
      html: zonesHtml(zones),
      buttons: [
        { label: L('Hủy', 'Cancel'), variant: 'quiet' },
        { label: L('Đồng thuận điểm', 'Agree'), variant: 'default', icon: 'bx-check-double', act: function () { saveApproved(rows); } }
      ]
    }));
  }

  function saveApproved(rows) {
    rows.forEach(function (r) { saveMine(r.p, r.score, null, 'approve-prev'); });
    state.selected = {};
    refreshRows();
    U.toast(L('Đã đồng thuận điểm ' + prevLabel() + ' cho ' + rows.length + ' nhân viên.',
      'Agreed with the ' + prevLabel() + ' ratings for ' + rows.length + ' employees.'));
  }

  var ROLE_COL = { lm2: 'Điểm QL cấp 2', hod: 'Điểm HOD' };
  function csvCell(v) {
    var t = String(v == null ? '' : v);
    return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }
  function downloadTemplate() {
    var rows = [['Mã nhân viên', 'Họ tên', 'Domain', 'Điểm QLTT', role() === 'hod' ? ROLE_COL.lm2 : null, ROLE_COL[role()], 'Nhận xét']
      .filter(function (v) { return v !== null; })];
    baseRoster().filter(canAct).forEach(function (p) {
      var mine = myEntry(p);
      var row = [p.id, p.emp.name, p.emp.login, p.lm && p.lm.overall ? p.lm.overall.score : ''];
      if (role() === 'hod') row.push(p.lm2 ? p.lm2.score : '');
      row.push(mine ? mine.score : '', mine ? mine.comment || '' : '');
      rows.push(row);
    });
    var blob = new Blob(['﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'YER-2026-' + ROLE_COL[role()].replace(/\s+/g, '-') + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function parseCsv(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (v) { return String(v).trim(); }); });
  }
  /* Chọn file xong mở popup xem lại rồi mới ghi (chị chốt 05/10/2026, dựng lại 16/12/2026, góp ý UT E6).
     Quy tắc theo từng ô: ô có giá trị thì ghi đè, ô để trống thì giữ nguyên điểm, nhận xét cũ. Mỗi dòng hợp lệ ra { p, score, comment }:
     score luôn có (file để trống thì lấy điểm cũ), comment = null là giữ nguyên. Nhận xét mới mà chưa có điểm nào thì báo lỗi. */
  function importFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var rows = parseCsv(String(reader.result || '').replace(/^﻿/, ''));
      var head = (rows.shift() || []).map(function (h) { return h.trim(); });
      var iId = head.indexOf('Mã nhân viên'), iScore = head.indexOf(ROLE_COL[role()]), iCmt = head.indexOf('Nhận xét');
      if (iId < 0 || iScore < 0) {
        U.toast(L('File không đúng mẫu: thiếu cột Mã nhân viên hoặc ' + ROLE_COL[role()], 'Wrong template: missing employee ID or rating column'));
        return;
      }
      var mine = {};
      baseRoster().forEach(function (p) { mine[p.id] = p; });
      var valid = [], errors = [], seen = {};
      rows.forEach(function (r, i) {
        var line = i + 2;
        var raw = String(r[iScore] || '').trim().replace(',', '.');
        var note = iCmt >= 0 ? String(r[iCmt] || '').trim() : '';
        if (!raw && !note) return;
        var id = String(r[iId] || '').trim();
        var p = mine[id];
        function fail(vi, en) { errors.push({ line: line, who: p ? p.emp.name : id, why: L(vi, en) }); }
        if (!p) { fail('mã nhân viên không có trong danh sách của bạn', 'this employee ID is not in your list'); return; }
        var old = myEntry(p) || {};
        if (note === (old.comment || '')) note = '';
        if (!raw && !note) return;
        if (seen[id]) { fail('trùng mã nhân viên với dòng ' + seen[id], 'same employee ID as row ' + seen[id]); return; }
        seen[id] = line;
        if (!canAct(p)) { errors.push({ line: line, who: p.emp.name, why: lockReason(p) }); return; }
        if (!raw && old.score == null) { fail('có nhận xét nhưng thiếu điểm', 'there is a comment but no rating'); return; }
        if (raw && SCORE_OPTIONS.indexOf(String(Number(raw))) < 0) {
          fail('điểm ' + raw + ' không hợp lệ, cần từ 1 đến 5 theo bước 0.5', 'rating ' + raw + ' is invalid, use 1 to 5 in steps of 0.5');
          return;
        }
        valid.push({ p: p, score: raw ? Number(raw) : Number(old.score), comment: note || null });
      });
      previewUpload(valid, errors);
    };
    reader.readAsText(file, 'utf-8');
  }

  /* Popup xác nhận đọc từ trên xuống: một câu tổng, bảng chỉ gồm người có thay đổi (bị ghi đè điểm đứng đầu), rồi dòng lỗi. Điểm cũ → điểm mới cho
     thấy ngay việc ghi đè nên không giải thích bằng chữ; vượt mức tối đa ghi ngay dưới tên. Không đóng khung cảnh báo (16/12/2026). */
  function previewUpload(valid, errors) {
    function oldScore(r) { var m = myEntry(r.p); return m && m.score != null ? Number(m.score) : null; }
    function over(r) { return oldScore(r) != null && oldScore(r) !== r.score; }
    var changed = valid.filter(function (r) { return oldScore(r) !== r.score || r.comment != null; });
    var replaced = changed.filter(over), n = changed.length;
    var rows = replaced.concat(changed.filter(function (r) { return !over(r); })).map(function (r) {
      var was = oldScore(r), had = !!((myEntry(r.p) || {}).comment);
      return '<tr><td><div class="myr-emp-name">' + esc(r.p.emp.name) + ' <span class="er-login">(' + esc(r.p.emp.login) + ')</span></div>' +
          (Y.overRatingCap(r.p, r.score) ? '<div class="yer-pick-cap"><i class="bx bx-error"></i><span>' + capText(r) + '</span></div>' : '') + '</td>' +
        '<td class="yer-pick-chg">' + (was === r.score ? '<span>' + esc(numText(was)) + '</span>'
          : '<span>' + (was == null ? '—' : esc(numText(was))) + '</span> → <strong>' + esc(numText(r.score)) + '</strong>') + '</td>' +
        '<td' + (r.comment == null ? ' class="yer-pick-keep"' : '') + '>' + (r.comment != null ? (had ? L('Thay mới', 'Replaced') : L('Thêm mới', 'Added'))
          : had ? L('Giữ nguyên', 'Kept') : '—') + '</td></tr>';
    }).join('');
    function staff(k) { return '<strong>' + k + L(' nhân viên', k === 1 ? ' employee' : ' employees') + '</strong>'; }
    dialog({
      title: L('Xác nhận cập nhật điểm từ file', 'Confirm updating ratings from file'),
      className: 'yer-pick-dlg',
      html: '<p class="yer-pick-lead">' + (n ? L('Cập nhật ', 'Update ') + staff(n) + (replaced.length ? L(', trong đó ', ', of whom ') + staff(replaced.length) +
            L(' bị ghi đè điểm cũ', ' will have the previous rating overwritten') : '') + '.'
          : L('File không có thay đổi nào so với điểm, nhận xét đang có.', 'The file has no changes to the current ratings or comments.')) + '</p>' +
        (n ? pickTable([
          { label: L('Nhân viên', 'Employee') },
          { label: esc(L(ROLE_COL[role()], 'Rating')), cls: 'yer-pick-chg' },
          { label: L('Nhận xét', 'Comment'), cls: 'yer-pick-cmt' }
        ], rows, false) : '') +
        (errors.length ? '<div class="yer-pick-err"><strong>' + L(errors.length + ' dòng lỗi, không cập nhật', errors.length + (errors.length === 1 ? ' row' : ' rows') + ' with errors, not updated') + '</strong>' +
          errors.map(function (e) { return '<div>' + L('Dòng ', 'Row ') + e.line + ' - ' + esc(e.who) + ': ' + esc(e.why) + '</div>'; }).join('') + '</div>' : ''),
      buttons: n ? [
        { label: L('Hủy', 'Cancel'), variant: 'quiet' },
        { label: L('Cập nhật điểm', 'Update ratings'), variant: 'default', icon: 'bx-upload', act: function () {
            changed.forEach(function (r) { saveMine(r.p, r.score, r.comment, 'upload'); });
            refreshRows();
            U.toast(L('Đã cập nhật ' + n + ' nhân viên', 'Updated ' + n + ' employees'));
          } }
      ] : [{ label: L('Đóng', 'Close'), variant: 'quiet' }]
    });
  }

  function openUpload() {
    var sample = baseRoster()[0];
    var win = Y.managerEditWindow(role(), sample || { now: S.session().date });
    var open = win.state === 'open';
    var col = ROLE_COL[role()];
    /* Bố cục theo popup nộp bổ sung của E-05 (chị chốt 05/10/2026): một câu dẫn nói hạn, ba bước trong một khung
       (.yer-flow dùng chung ở yer-ui.js), nút nằm ngay hàng của bước. Không tô hồng thẻ bước hay tên cột để khỏi nhầm
       với nút. Bị khóa thì khối vàng nói lý do đứng đầu popup thay cho câu dẫn. */
    var lead = open
      ? '<p class="yer-up-lead">' + L('Hoàn thành 3 bước dưới đây trước <strong>' + at18(win.to) + '</strong>.',
          'Complete the 3 steps below before <strong>' + at18(win.to) + '</strong>.') + '</p>'
      : '<div class="yer-up-alert locked"><i class="bx bx-lock-alt"></i><span>' + (win.state === 'future'
          ? L('Chưa tới bước đánh giá của ' + roleName() + ' (mở từ ', 'The review step of ' + roleLow() + ' has not opened yet (opens ') + '<strong>' + esc(Y.fmt(win.from, lg())) + '</strong>' +
            L(') nên chưa tải file lên được.', '), so uploading is locked.')
          : L('Bước đánh giá của ' + roleName() + ' đã kết thúc lúc ' + at18(win.to), 'The review step of ' + roleLow() + ' closed at ' + at18(win.to)) +
            L(' nên không tải file lên được nữa.', ', so uploading is locked.')) + '</span></div>';
    function step(no, icon, title, action, note) {
      return '<li class="yer-flow-step">' +
        '<div class="yer-flow-head"><span class="yer-flow-icon" aria-hidden="true"><i class="bx ' + icon + '"></i></span>' +
          '<span class="yer-flow-no">' + L('Bước ', 'Step ') + no + '</span></div>' +
        '<div class="yer-flow-copy"><div class="yer-flow-line"><strong class="yer-flow-title">' + title + '</strong>' + (action || '') + '</div>' +
          (note ? '<span class="yer-flow-note"><span>' + note + '</span></span>' : '') + '</div></li>';
    }
    dialog({
      title: L('Upload điểm đánh giá cuối năm', 'Upload year-end ratings'),
      className: 'yer-up-dlg',
      html: lead +
        '<ol class="yer-flow">' +
          // Một nút tải mẫu là đủ (không tách Excel, CSV như tab Giữa năm)
          step(1, 'bx-download', L('Tải file mẫu có sẵn danh sách nhân viên', 'Download the template with your employee list'),
            '<button type="button" class="btn btn-outline btn-sm" id="yer-up-tpl"><i class="bx bx-download"></i>' + L('Tải file mẫu', 'Download template') + '</button>') +
          step(2, 'bx-edit-alt', L('Điền điểm toàn diện từ 1 đến 5 vào cột ', 'Enter the overall rating from 1 to 5 in the column ') + esc(col),
            // Một câu ngắn ngay chỗ điền điểm (chị chốt 16/12/2026); việc ghi đè cho thấy ở popup xác nhận
            '', L('Ô để trống: <strong>giữ nguyên</strong> điểm và nhận xét cũ.', 'Blank cells: the current rating and comment are <strong>kept</strong>.')) +
          step(3, 'bx-cloud-upload', L('Tải lên file đã điền điểm', 'Upload the completed file'),
            '<button type="button" class="btn btn-outline btn-sm" id="yer-up-file"' + (open ? '' : ' disabled') + '><i class="bx bx-cloud-upload"></i>' +
              L('Chọn file', 'Choose file') + '</button><input type="file" id="yer-up-input" accept=".csv" hidden>') +
        '</ol>',
      buttons: [{ label: L('Đóng', 'Close'), variant: 'quiet' }]
    });
    var tpl = el('yer-up-tpl'), pick = el('yer-up-file'), input = el('yer-up-input');
    if (tpl) tpl.addEventListener('click', downloadTemplate);
    if (pick) pick.addEventListener('click', function () { input.click(); });
    if (input) input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var ov = input.closest('.pms-ov');
      if (ov) ov.remove();
      importFile(f);
    });
  }

  /* ── Duyệt điểm HRBP upload (HOD, §9; tên cũ: Phê duyệt điểm hiệu chuẩn) ───────────────
     Cùng bố cục với màn của tab Giữa năm (MYR-56): màn phủ toàn vùng nội dung, nút `Duyệt điểm` ở đầu,
     Bộ lọc và Tải xuống, cột `Điểm Upload`. Luật duyệt nằm ở PMSYer.calibrationState. */
  var calib = { selected: {}, filters: { emp: '', lm1: '', lm2: '' }, filterOpen: false, dlOpen: false };

  // Số hồ sơ HOD còn duyệt được: có điểm HRBP tải lên chưa duyệt và còn trong timeline HOD (§9)
  function calibPendingCount() {
    return baseRoster().filter(function (p) { return Y.calibrationState(p).canApprove; }).length;
  }

  function calibRoster() {
    var f = calib.filters;
    return baseRoster().filter(function (p) {
      var a = Y.actors(p);
      if (f.emp.trim() && !has(p.emp.name + ' (' + p.emp.login + ')', f.emp)) return false;
      if (f.lm1.trim() && !has(personText(a.lm), f.lm1)) return false;
      if (f.lm2.trim() && !has(personText(a.lm2), f.lm2)) return false;
      return true;
    }).map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) {
      // Dòng còn chờ duyệt lên đầu, rồi dòng đã duyệt, rồi dòng không có điểm tải lên
      function rank(p) { var c = Y.calibrationState(p); return c.has ? (c.approved ? 1 : 0) : 2; }
      return rank(a.p) - rank(b.p) || a.i - b.i;
    }).map(function (x) { return x.p; });
  }

  function calibReason(p, c) {
    if (!c.has) return L('Chưa có điểm HRBP tải lên', 'No HRBP upload');
    if (c.approved) return L('Đã duyệt', 'Approved');
    return lockReason(p);
  }

  function calibRowHtml(p) {
    var c = Y.calibrationState(p);
    var a = Y.actors(p);
    var tipText = c.has ? L('Tải lên bởi ', 'Uploaded by ') + c.by + ' - ' + Y.fmt(c.at, lg()) +
      (c.comment ? '. ' + L('Nhận xét: ', 'Comment: ') + c.comment : '') : '';
    var upload = c.has
      ? '<span class="yer-sc"><span class="calib-upload-score" data-tip="' + esc(tipText) + '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()">' +
          esc(numText(c.score)) + '</span>' +
        '<span class="yer-calib-meta' + (c.approved ? ' ok' : '') + '">' + (c.approved
          ? L('Đã duyệt', 'Approved')
          // Dưới điểm chỉ ghi người tải lên; thời gian tải xem ở tooltip của điểm (chị chốt 08/10/2026)
          : esc(String(c.by).replace(/^.*\((.*)\)$/, '$1'))) + '</span></span>'
      : '<span class="myr-score empty">—</span>';
    var hodCell = scoreCell(p.hod ? p.hod.score : null);
    // Nhãn `Khác điểm tải lên` nằm trong khung số, treo dưới số, để điểm không bị đẩy lên
    if (c.conflict) hodCell = '<span class="yer-sc">' + hodCell + '<span class="yer-calib-conflict">' + L('Khác điểm tải lên', 'Differs from upload') + '</span></span>';
    return '<tr data-calib-row="' + esc(p.id) + '">' +
      '<td class="myr-check-cell"><input class="myr-row-check" type="checkbox" data-calib-emp="' + esc(p.id) + '" aria-label="' +
        esc(L('Chọn ', 'Select ') + p.emp.name) + '" title="' + esc(c.canApprove ? L('Chọn để duyệt', 'Select to approve') : calibReason(p, c)) + '"' +
        (calib.selected[p.id] ? ' checked' : '') + (c.canApprove ? '' : ' disabled') + '></td>' +
      '<td><div class="myr-emp-info"><div class="myr-emp-name">' + esc(p.emp.name) + ' <span class="er-login">(' + esc(p.emp.login) + ')</span></div>' +
        // Cùng tag với danh sách chính (LWD, thai sản, nộp trễ) và cùng dấu cảnh báo vượt mức ở cột điểm (chị chốt 05/10/2026)
        empMeta(p) + empTags(p) + '</div></td>' +
      mgrCell(a.lm) + mgrCell(a.lm2) +
      '<td class="score">' + scoreCell(p.self && p.self.overall ? p.self.overall.score : null) + '</td>' +
      '<td class="score">' + scoreCell(p.lm && p.lm.overall ? p.lm.overall.score : null, p, 'lm') + '</td>' +
      '<td class="score">' + scoreCell(p.lm2 ? p.lm2.score : null, p, 'lm2') + '</td>' +
      '<td class="score calib-upload-col">' + upload + '</td>' +
      '<td class="score">' + hodCell + '</td>' +
      '<td class="myr-action-cell"><button type="button" class="myr-action-btn" aria-label="' + esc(L('Xem', 'View')) + '" data-tip="' +
        esc(L('Xem', 'View')) + '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()" data-calib-open="' + esc(p.id) + '">' +
        '<i class="bx bx-show"></i></button></td></tr>';
  }

  function calibToolbarHtml() {
    var list = baseRoster();
    var f = calib.filters;
    var n = Object.keys(f).filter(function (k) { return k !== 'emp' && String(f[k]).trim(); }).length;
    function field(key, placeholder, options) {
      return '<input class="f-combo" list="yer-cdl-' + key + '" data-calib-filter="' + key + '" placeholder="' + esc(placeholder) +
        '" value="' + esc(f[key]) + '"><datalist id="yer-cdl-' + key + '">' +
        options.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('') + '</datalist>';
    }
    return '<div class="filter-shell"><div class="filter-toolbar">' + searchHtml('yer-calib-search', f.emp) +
      '<div class="filter-menu" id="yer-calib-filter">' +
        '<button type="button" class="btn btn-outline btn-sm filter-toggle" id="yer-calib-filter-btn" aria-expanded="' + calib.filterOpen + '">' +
          '<i class="bx bx-filter-alt"></i> ' + L('Bộ lọc', 'Filters') +
          '<span class="filter-count" id="yer-calib-filter-count"' + (n ? '' : ' hidden') + '>' + n + '</span><i class="bx bx-chevron-down"></i></button>' +
        (calib.filterOpen ? '<div class="filter-popover"><div class="filter-popover-grid">' +
          field('lm1', L('QLTT', 'Line manager'), uniq(list.map(function (p) { return personText(Y.actors(p).lm); }))) +
          field('lm2', L('QL cấp 2', 'Second-level manager'), uniq(list.map(function (p) { return personText(Y.actors(p).lm2); }))) +
          '</div><div class="filter-popover-foot"><span class="filter-hint">' + L('Có thể chọn nhiều điều kiện', 'You can combine conditions') + '</span>' +
          '<button type="button" class="filter-clear" id="yer-calib-filter-clear"' + (n ? '' : ' disabled') + '>' + L('Xóa bộ lọc', 'Clear filters') + '</button></div></div>' : '') +
      '</div>' +
      '<div class="filter-menu" id="yer-calib-dl">' +
        // Chỉ icon, rê chuột mới thấy tên nút (chị chốt 08/10/2026)
        '<button type="button" class="btn btn-outline btn-sm filter-toggle yer-icon-btn" id="yer-calib-dl-btn" aria-expanded="' + calib.dlOpen + '"' +
          ' aria-label="' + esc(L('Tải xuống', 'Download')) + '"' + btnTip(L('Tải xuống', 'Download')) + '>' +
          '<i class="bx bx-download"></i></button>' +
        (calib.dlOpen ? '<div class="filter-popover is-single yer-calib-dl-pop">' +
          '<button type="button" class="download-option yer-calib-dl-opt" data-calib-dl="xls"><i class="bx bx-spreadsheet"></i> Excel (.xls)</button>' +
          '<button type="button" class="download-option yer-calib-dl-opt" data-calib-dl="csv"><i class="bx bx-file"></i> CSV (.csv)</button>' +
        '</div>' : '') +
      '</div></div></div>';
  }

  function calibNoteHtml() {
    var win = Y.managerEditWindow('hod', { now: S.session().date });
    var when = win.state === 'open'
      ? L('HOD duyệt được tới hết ' + at18(win.to) + '. Trong thời gian này HRBP có thể tải lại điểm và HOD duyệt lại.',
          'The head of department can approve until ' + at18(win.to) + '. HRBP may re-upload in this window and the head of department approves again.')
      : win.state === 'future'
        ? L('Bước HOD đánh giá mở từ ', 'The head of department step opens on ') + '<strong>' + esc(Y.fmt(win.from, lg())) + '</strong>' + L(' nên chưa duyệt được.', ', so approval is locked.')
        : L('Bước HOD đánh giá đã kết thúc lúc ' + at18(win.to) + ' nên không duyệt được nữa.', 'The head of department step closed at ' + at18(win.to) + ', so approval is closed.');
    // Nhiều ý thì gạch đầu dòng (DS §19, chốt 04/10/2026); hạn duyệt đứng cuối
    var items = [
      // Hai ý MECE (chị chốt 08/10/2026): cột này là gì, rồi làm gì với nó; hạn duyệt đứng cuối
      L('Cột <strong class="yer-upd">Điểm HRBP upload</strong> là điểm HRBP tải lên thay cho HOD. Điểm này chỉ trở thành điểm của HOD sau khi được duyệt.',
        'The <strong class="yer-upd">HRBP upload</strong> column holds the rating HRBP uploaded for the head of department. It becomes the head of department rating only once approved.'),
      L('Tick chọn nhân viên và bấm <strong>Duyệt điểm</strong> để ghi nhận điểm HRBP upload làm điểm của HOD.',
        'Tick employees and choose <strong>Approve</strong> to record the HRBP upload as the head of department rating.'),
      when
    ];
    return '<div class="calib-info-note yer-calib-info"><i class="bx bx-info-circle"></i>' +
      '<ul class="yer-calib-note-list"><li>' + items.join('</li><li>') + '</li></ul></div>';
  }

  function calibShellHtml() {
    return '<div class="calib-hd">' +
        '<button type="button" class="calib-back" id="yer-calib-back"><i class="bx bx-left-arrow-alt"></i> ' + L('Quay lại', 'Back') + '</button>' +
        '<div class="calib-hd-info"><div class="calib-hd-title">' + L('Duyệt điểm HRBP upload', 'Approve HRBP uploads') + '</div>' +
          '<div class="calib-hd-sub">' + L('Đánh giá cuối năm 2026 - HOD - NV báo cáo gián tiếp', 'Year-End Review 2026 - HOD - Indirect reports') + '</div></div>' +
      '</div>' +
      '<div class="calib-body">' + calibNoteHtml() +
        /* Nút Duyệt điểm cùng hàng với Bộ lọc (chị chốt 08/10/2026), cùng kiểu nút Duyệt điểm của danh sách chính: chưa tick thì xám,
           không có số, rê chuột thấy hướng dẫn. Nút nằm ngoài phần dựng lại của hàng công cụ nên giữ được sự kiện bấm. */
        '<div class="calib-toolbar yer-calib-row">' +
          '<button type="button" id="yer-calib-approve" class="btn btn-cta-outline btn-sm yer-btn-off" aria-disabled="true"' + btnTip('') + '>' +
            '<i class="bx bx-check-shield"></i> ' + L('Duyệt điểm', 'Approve') + ' <span id="yer-calib-count" class="myr-bulk-count" hidden></span></button>' +
          '<div id="yer-calib-toolbar" class="yer-calib-tools">' + calibToolbarHtml() + '</div>' +
        '</div>' +
        '<div class="myr-table-wrap"><table class="myr-table yer-calib-table" style="table-layout:fixed"><colgroup>' +
          '<col style="width:3%"><col style="width:18%"><col style="width:12%"><col style="width:12%"><col style="width:7%">' +
          '<col style="width:7%"><col style="width:8%"><col style="width:12%"><col style="width:12%"><col style="width:9%">' +
        '</colgroup><thead><tr>' +
          '<th class="myr-check-cell"><input id="yer-calib-all" class="myr-row-check" type="checkbox" aria-label="' + esc(L('Chọn tất cả', 'Select all')) + '"></th>' +
          '<th>' + L('Nhân viên', 'Employee') + '</th><th>' + L('QLTT', 'Line manager') + '</th><th>' + L('QL cấp 2', 'Second-level manager') + '</th>' +
          '<th class="score">' + L('Điểm của NV', 'Employee') + '</th><th class="score">' + L('Điểm của QLTT', 'Line manager') + '</th>' +
          '<th class="score">' + L('Điểm của QL cấp 2', 'Second level') + '</th><th class="score calib-upload-col">' + L('Điểm HRBP upload', 'HRBP upload') + '</th>' +
          '<th class="score yer-calib-hod-col">' + L('Điểm của HOD', 'Head of dept') + '</th><th class="score">' + L('Chức năng', 'Action') + '</th>' +
        '</tr></thead><tbody id="yer-calib-tbody"></tbody></table></div>' +
      '</div>';
  }

  function calibScreen() {
    var node = el('yer-calib-screen');
    if (!node) {
      node = document.createElement('div');
      node.id = 'yer-calib-screen';
      node.className = 'calib-screen';
      node.style.display = 'none';
      document.body.appendChild(node);
    }
    return node;
  }

  function openCalib() {
    calib.selected = {};
    calib.filterOpen = false;
    calib.dlOpen = false;
    var node = calibScreen();
    node.innerHTML = calibShellHtml();
    node.style.display = 'flex';
    bindCalib();
    renderCalibRows();
  }

  function closeCalib() {
    var node = el('yer-calib-screen');
    if (node) node.style.display = 'none';
    calib.filters = { emp: '', lm1: '', lm2: '' };
    renderBulkRow(); // dựng lại nút Duyệt điểm HRBP upload theo số hồ sơ còn chờ duyệt
    refreshRows();
  }

  function renderCalibRows() {
    var tbody = el('yer-calib-tbody');
    if (!tbody) return;
    var list = calibRoster();
    var ids = {};
    list.forEach(function (p) { ids[p.id] = true; });
    Object.keys(calib.selected).forEach(function (id) { if (!ids[id]) delete calib.selected[id]; });
    tbody.innerHTML = list.length ? list.map(calibRowHtml).join('')
      : '<tr><td colspan="10"><div class="myr-empty">' + L('Không có nhân viên nào khớp.', 'No employees match.') + '</div></td></tr>';
    tbody.querySelectorAll('[data-calib-emp]').forEach(function (box) {
      box.addEventListener('change', function () {
        if (box.checked) calib.selected[box.dataset.calibEmp] = true;
        else delete calib.selected[box.dataset.calibEmp];
        syncCalibBulk();
      });
    });
    tbody.querySelectorAll('[data-calib-open]').forEach(function (b) {
      b.addEventListener('click', function () { location.href = detailUrl(b.dataset.calibOpen, false); });
    });
    syncCalibBulk();
  }

  function syncCalibBulk() {
    var boxes = [].slice.call(document.querySelectorAll('#yer-calib-tbody [data-calib-emp]:not(:disabled)'));
    var n = Object.keys(calib.selected).length;
    var btn = el('yer-calib-approve'), cnt = el('yer-calib-count'), all = el('yer-calib-all');
    if (btn) {
      btn.classList.toggle('yer-btn-off', n === 0);
      btn.setAttribute('aria-disabled', n === 0 ? 'true' : 'false');
      btn.dataset.tip = n ? L('Duyệt điểm HRBP upload cho các nhân viên đã chọn', 'Approve the HRBP uploads for the selected employees')
        : L('Tick chọn nhân viên trong danh sách để duyệt điểm HRBP upload', 'Tick employees in the list to approve the HRBP uploads');
    }
    if (cnt) { cnt.hidden = n === 0; cnt.textContent = n || ''; }
    if (all) {
      var on = boxes.filter(function (b) { return b.checked; }).length;
      all.disabled = boxes.length === 0;
      all.checked = boxes.length > 0 && on === boxes.length;
      all.indeterminate = on > 0 && on < boxes.length;
    }
  }

  function renderCalibToolbar() {
    var bar = el('yer-calib-toolbar');
    if (!bar) return;
    bar.innerHTML = calibToolbarHtml();
    bindCalibToolbar();
  }

  /* Một popup xác nhận, cùng câu chữ với popup Duyệt điểm của danh sách chính (chị chốt 08/10/2026). Điểm Trưởng đơn vị đã chấm
     khác điểm tải lên là dòng ghi đè dưới câu dẫn, điểm vượt điểm trần nằm ở khối Lưu ý có ô tick. */
  function approveCalib() {
    var picked = Object.keys(calib.selected).map(findProfile).filter(function (p) {
      return p && Y.calibrationState(p).canApprove;
    });
    if (!picked.length) return;
    // Điểm chấm tay khác điểm tải lên: duyệt là ghi đè, nói ở dòng dưới câu dẫn
    var replaced = picked.filter(function (p) { return Y.calibrationState(p).conflict; }).length;
    var over = picked.map(function (p) { return { p: p, score: Y.calibrationState(p).score }; })
      .filter(function (r) { return Y.overRatingCap(r.p, r.score); });
    // Cùng khung 3 vùng với popup Đồng thuận điểm (chị duyệt 21/12/2026); người HOD đã chấm tay khác điểm tải lên là người sẽ bị thay điểm
    bindZones(dialog({
      title: L('Xác nhận duyệt điểm HRBP upload', 'Confirm approving the HRBP uploads'),
      className: 'yer-pick-dlg',
      html: zonesHtml({ src: 'HRBP upload', srcEn: 'HRBP upload', over: over,
        normal: picked.filter(function (p) { return !over.some(function (r) { return r.p === p; }); }),
        replaced: function (p) { return Y.calibrationState(p).conflict; } }),
      buttons: [
        { label: L('Hủy', 'Cancel'), variant: 'quiet' },
        { label: L('Duyệt điểm', 'Approve'), variant: 'default', icon: 'bx-check-shield', act: function () { applyCalib(picked); } }
      ]
    }));
  }

  function applyCalib(picked) {
    var now = S.session().date;
    picked.forEach(function (p) {
      var c = Y.calibrationState(p);
      var hodComment = c.comment || (p.hod && p.hod.comment) || '', time = clock();
      var hodBy = Y.actors(p).hod || null;
      S.setAct(p.id, 'hod', { score: c.score, comment: hodComment, at: now, time: time, source: 'hrbp-upload', by: hodBy,
        capConfirmed: Y.overRatingCap(p, c.score) ? { max: Y.lateMeasure(p).cap, score: c.score, at: now } : null });
      S.setAct(p.id, 'hodLog', { items: Y.nextManagerLog('hod', p, { at: now, time: time, score: c.score, comment: hodComment, source: 'hrbp-upload', by: hodBy }) });
      S.setAct(p.id, 'hrbpUpload', { approved: true, approvedAt: now });
    });
    calib.selected = {};
    renderCalibRows();
    if (picked.length) U.toast(L('Đã duyệt điểm HRBP upload cho ' + picked.length + ' nhân viên.', 'Approved HRBP uploads for ' + picked.length + ' employees.'));
  }

  function downloadCalib(fmt) {
    var head = ['Nhân viên', 'Domain', 'QLTT', 'QL cấp 2', 'Điểm NV', 'Điểm QLTT', 'Điểm QL cấp 2', 'Điểm HRBP upload', 'Người tải lên', 'Trạng thái duyệt', 'Điểm HOD'];
    var rows = calibRoster().map(function (p) {
      var a = Y.actors(p), c = Y.calibrationState(p);
      return [p.emp.name, p.emp.login, a.lm ? a.lm.name : '', a.lm2 ? a.lm2.name : '',
        p.self && p.self.overall ? p.self.overall.score : '', p.lm && p.lm.overall ? p.lm.overall.score : '',
        p.lm2 ? p.lm2.score : '', c.has ? c.score : '', c.has ? c.by : '',
        c.has ? (c.approved ? 'Đã duyệt' : 'Chờ duyệt') : '', p.hod ? p.hod.score : ''];
    });
    var content, type;
    if (fmt === 'csv') {
      content = '﻿' + [head].concat(rows).map(function (r) { return r.map(csvCell).join(','); }).join('\n');
      type = 'text/csv;charset=utf-8';
    } else {
      // SpreadsheetML 2003: Excel mở trực tiếp, không cần thư viện ngoài
      function xml(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
      content = '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>' +
        '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
        '<Worksheet ss:Name="Diem hieu chuan"><Table>' + [head].concat(rows).map(function (r) {
          return '<Row>' + r.map(function (v) {
            return '<Cell><Data ss:Type="' + (typeof v === 'number' ? 'Number' : 'String') + '">' + xml(v) + '</Data></Cell>';
          }).join('') + '</Row>';
        }).join('') + '</Table></Worksheet></Workbook>';
      type = 'application/vnd.ms-excel';
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: type }));
    a.download = 'diem-hieu-chuan-yer2026.' + fmt;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function bindCalibToolbar() {
    var fb = el('yer-calib-filter-btn');
    if (fb) fb.addEventListener('click', function (e) { e.stopPropagation(); calib.filterOpen = !calib.filterOpen; calib.dlOpen = false; renderCalibToolbar(); });
    var db = el('yer-calib-dl-btn');
    if (db) db.addEventListener('click', function (e) { e.stopPropagation(); calib.dlOpen = !calib.dlOpen; calib.filterOpen = false; renderCalibToolbar(); });
    document.querySelectorAll('#yer-calib-toolbar [data-calib-filter]').forEach(function (input) {
      input.addEventListener('input', function () {
        calib.filters[input.dataset.calibFilter] = input.value;
        renderCalibRows();
        var n = Object.keys(calib.filters).filter(function (k) { return k !== 'emp' && String(calib.filters[k]).trim(); }).length;
        var badge = el('yer-calib-filter-count'), clear = el('yer-calib-filter-clear');
        if (badge) { badge.textContent = n; badge.hidden = n === 0; }
        if (clear) clear.disabled = n === 0;
      });
    });
    var cs = el('yer-calib-search');
    if (cs) cs.addEventListener('input', function () { calib.filters.emp = cs.value; renderCalibRows(); });
    var clear = el('yer-calib-filter-clear');
    if (clear) clear.addEventListener('click', function () {
      calib.filters = { emp: calib.filters.emp, lm1: '', lm2: '' };
      renderCalibToolbar();
      renderCalibRows();
    });
    document.querySelectorAll('#yer-calib-toolbar [data-calib-dl]').forEach(function (b) {
      b.addEventListener('click', function () { calib.dlOpen = false; renderCalibToolbar(); downloadCalib(b.dataset.calibDl); });
    });
  }

  function bindCalib() {
    el('yer-calib-back').addEventListener('click', closeCalib);
    el('yer-calib-approve').addEventListener('click', function () { if (!this.classList.contains('yer-btn-off')) approveCalib(); });
    el('yer-calib-all').addEventListener('change', function () {
      var on = el('yer-calib-all').checked;
      document.querySelectorAll('#yer-calib-tbody [data-calib-emp]:not(:disabled)').forEach(function (box) {
        box.checked = on;
        if (on) calib.selected[box.dataset.calibEmp] = true;
        else delete calib.selected[box.dataset.calibEmp];
      });
      syncCalibBulk();
    });
    bindCalibToolbar();
  }

  // Bộ lọc, Tải xuống của màn phê duyệt đóng khi bấm ra ngoài
  document.addEventListener('click', function (e) {
    if (!calib.filterOpen && !calib.dlOpen) return;
    var f = el('yer-calib-filter'), d = el('yer-calib-dl');
    if ((calib.filterOpen && f && !f.contains(e.target)) || (calib.dlOpen && d && !d.contains(e.target))) {
      calib.filterOpen = false; calib.dlOpen = false; renderCalibToolbar();
    }
  });

  /* ── thanh công cụ: duyệt điểm, upload, Bộ lọc, Split View (như tab Giữa năm) ─ */
  // Số trên nút Bộ lọc chỉ đếm ô trong popup; từ khóa của ô tìm kiếm (emp) nằm ngoài nên không đếm (chị chốt 15/12/2026)
  function filterCount() {
    var f = state.filters;
    return Object.keys(f).filter(function (k) { return k !== 'emp' && String(f[k]).trim(); }).length;
  }

  /* Ô tìm kiếm theo tên hoặc domain, đặt ngoài, bên trái nút Bộ lọc (chị chốt 15/12/2026, thay ô `Nhân viên` trong popup,
     thay rule 30/09/2026 không có ô tìm riêng). Mẫu DS COMPONENTS §18 `.search-box`, CSS ở M-05. */
  function searchHtml(id, value) {
    return '<div class="search-box list-search"><i class="bx bx-search"></i><input type="search" id="' + id + '" placeholder="' +
      esc(L('Tìm kiếm', 'Search')) + '" aria-label="' +
      esc(L('Tìm nhân viên theo tên hoặc domain', 'Search employees by name or domain')) + '" value="' + esc(value || '') + '"></div>';
  }

  function uniq(list) {
    return list.filter(function (v, i) { return v && list.indexOf(v) === i; }).sort(function (a, b) { return a.localeCompare(b, 'vi'); });
  }

  function combo(key, id, placeholder, options) {
    return '<input class="f-combo" list="yer-dl-' + id + '" data-filter="' + key + '" placeholder="' + esc(placeholder) +
      '" value="' + esc(state.filters[key]) + '">' +
      '<datalist id="yer-dl-' + id + '">' + options.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('') + '</datalist>';
  }

  function filterFields() {
    var list = baseRoster();
    var r = role();
    var fields = '';
    if (r !== 'lm') {
      fields += combo('div', 'div', 'Division', uniq(list.map(function (p) { return p.emp.div; })));
      fields += combo('dept', 'dept', 'Department', uniq(list.map(function (p) { return p.emp.dept; })));
      // Cả QL cấp 2 và HOD đều lọc được Department, Team trong Bộ lọc, không đưa ra ngoài hàng nút (E7, chị chốt 16/12/2026)
      fields += combo('team', 'team', 'Team', uniq(list.map(function (p) { return p.emp.team; })));
      fields += combo('lm1', 'lm1', L('QLTT', 'Line manager'), uniq(list.map(function (p) { return personText(Y.actors(p).lm); })));
      if (r === 'hod') fields += combo('lm2', 'lm2', L('QL cấp 2', 'Second-level manager'), uniq(list.map(function (p) { return personText(Y.actors(p).lm2); })));
    }
    return fields;
  }

  /* Chỉ HOD có màn phê duyệt điểm HRBP tải lên (§9, MYR-55). Nút chỉ bấm được khi có điểm HRBP tải lên
     còn chờ duyệt, số trên nút là số dòng đó (chốt 30/09/2026). */
  function calibBtnHtml() {
    if (role() !== 'hod') return '';
    var n = calibPendingCount();
    var win = Y.managerEditWindow('hod', { now: S.session().date });
    var why = win.state === 'closed' ? L('Đã hết hạn duyệt lúc ', 'Approval closed at ') + Y.dueText(win.to, lg())
      : win.state === 'future' ? L('Mở từ ', 'Opens on ') + Y.fmt(win.from, lg())
      : L('Chưa có điểm HRBP upload cần duyệt', 'No HRBP upload awaiting approval');
    // Nút khóa cùng một kiểu xám với nút Duyệt điểm cấp trước (.yer-btn-off), rê chuột vẫn thấy lý do (chốt 07/10/2026)
    return '<button type="button" class="btn btn-cta-outline btn-sm' + (n ? '' : ' yer-btn-off') + '" id="yer-mgr-calib"' +
      (n ? '' : ' aria-disabled="true"') + btnTip(n ? L('Duyệt điểm do HRBP upload', 'Approve ratings uploaded by HRBP') : why) + '>' +
      '<i class="bx bx-check-shield"></i> ' + L('Duyệt điểm HRBP upload', 'Approve HRBP uploads') +
      (n ? ' <span class="myr-bulk-count">' + n + '</span>' : '') + '</button>';
  }

  /* Ba nút thao tác hàng loạt cùng một kiểu viền hồng (chị chốt 05/10/2026), rê chuột thấy một câu ngắn nói nút làm gì */
  function btnTip(text) {
    return ' data-tip="' + esc(text) + '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()"';
  }
  function bulkHtml() {
    if (!gridRole()) return '';
    // Mức quan trọng tăng dần từ trái sang phải (H8, 16/12/2026): Upload điểm, Duyệt điểm HRBP upload (HOD), Đồng thuận điểm sát mép phải
    return '<div class="myr-bulk-actions"><span class="yer-nav-sep" aria-hidden="true"></span>' +
      '<button type="button" class="btn btn-cta-outline btn-sm" id="yer-mgr-upload"' +
        btnTip(L('Cập nhật điểm nhiều nhân viên bằng file', 'Update ratings for many employees from a file')) + '><i class="bx bx-upload"></i> ' +
        L('Upload điểm', 'Upload ratings') + '</button>' + calibBtnHtml() +
      // Chưa tick nhân viên thì nút xám, không có số; rê chuột thấy hướng dẫn tick chọn (chốt 07/10/2026). Trạng thái do syncBulk đặt
      '<button type="button" id="yer-mgr-approve" class="btn btn-cta-outline btn-sm myr-bulk-approve yer-btn-off" aria-disabled="true"' +
        btnTip('') + '>' +
        '<i class="bx bx-check-double"></i> ' + L('Đồng thuận điểm ', 'Agree with ') + prevLabel() + L('', ' ratings') +
        ' <span id="yer-mgr-approve-count" class="myr-bulk-count" hidden></span></button></div>';
  }

  function filterRowHtml() {
    var n = filterCount();
    var single = role() === 'lm';
    var fields = filterFields();
    // Nhóm xem: Tìm kiếm, Bộ lọc, đứng trước nhóm ghi điểm (bulkHtml) trong cùng một cụm (H8, 16/12/2026)
    return '<div class="filter-shell"><div class="filter-toolbar">' + searchHtml('yer-mgr-search', state.filters.emp) +
      (fields ? '<div class="filter-menu" id="yer-mgr-filter">' +
        '<button type="button" class="btn btn-outline btn-sm filter-toggle" id="yer-mgr-filter-btn" aria-expanded="' + state.filterOpen + '">' +
          '<i class="bx bx-filter-alt"></i> ' + L('Bộ lọc', 'Filters') +
          '<span class="filter-count" id="yer-mgr-filter-count"' + (n ? '' : ' hidden') + '>' + n + '</span>' +
          '<i class="bx bx-chevron-down"></i></button>' +
        (state.filterOpen ? '<div class="filter-popover' + (single ? ' is-single' : '') + '">' +
          '<div class="filter-popover-grid">' + fields + '</div>' +
          '<div class="filter-popover-foot"><span class="filter-hint">' + L('Có thể chọn nhiều điều kiện', 'You can combine conditions') + '</span>' +
          '<button type="button" class="filter-clear" id="yer-mgr-filter-clear"' + (n ? '' : ' disabled') + '>' + L('Xóa bộ lọc', 'Clear filters') + '</button></div>' +
        '</div>' : '') +
      '</div>' : '') + '</div></div>';
  }

  /* ── dựng panel ──────────────────────────────────────── */
  function shell() {
    var r = role();
    return '' +
      '<div class="role-sw-row yer-mgr-controls" id="yer-mgr-roles">' +
        '<div class="role-main-group">' +
          '<button type="button" class="role-main-btn' + (r === 'lm' ? ' on' : '') + '" data-role="lm">' +
            '<i class="bx bx-user-check"></i><span>' + L('NV báo cáo trực tiếp', 'Direct reports') + '</span></button>' +
          '<button type="button" class="role-main-btn' + (r !== 'lm' ? ' on' : '') + '" data-scope="indirect">' +
            '<i class="bx bx-sitemap"></i><span>' + L('NV báo cáo gián tiếp', 'Indirect reports') + '</span></button>' +
        '</div>' +
        '<div class="role-sub-group"' + (r === 'lm' ? ' style="display:none"' : '') + ' role="group" aria-label="' + L('Chọn vai trò', 'Choose role') + '">' +
          '<span class="role-sub-lbl">' + L('Chọn vai trò:', 'Choose role:') + '</span>' +
          '<button type="button" class="role-sub-btn' + (r === 'lm2' ? ' on' : '') + '" aria-pressed="' + (r === 'lm2') + '" data-role="lm2">' + L('QL cấp 2', 'LM2') + '</button>' +
          '<button type="button" class="role-sub-btn' + (r === 'hod' ? ' on' : '') + '" aria-pressed="' + (r === 'hod') + '" data-role="hod">HOD</button>' +
        '</div>' +
        '<div class="yer-mgr-counts" id="yer-mgr-counts" aria-live="polite"></div>' +
      '</div>' +
      /* Một hàng, một cụm về bên phải (H8, 16/12/2026), cùng nguyên tắc với hàng nút M-06: mục để xem trước (Tiến trình, Tìm kiếm, Bộ lọc), vạch ngăn,
         rồi nút ghi điểm, quan trọng nhất sát mép phải. */
      '<div class="list-toolbar yer-mgr-actions">' +
        U.procMenu(stepItems(), { title: L('Tiến trình đánh giá cuối năm 2026', 'Year-End Review 2026 progress'), link: true }) +
        '<div id="yer-mgr-filter-row"' + (state.split ? ' style="display:none"' : '') + '>' + filterRowHtml() + '</div>' +
        '<div id="yer-mgr-bulk-row"' + (state.split ? ' style="display:none"' : '') + '>' + bulkHtml() + '</div>' +
        '<button type="button" class="btn btn-outline btn-sm split-view-btn" id="yer-mgr-split" aria-pressed="' + state.split + '">' +
          '<i class="bx bx-columns"></i>' + L('Đổi chế độ xem', 'Split View') + '</button>' +
      '</div>' +
      '<div class="myr-table-wrap yer-mgr-table-wrap" id="yer-mgr-list"' + (state.split ? ' style="display:none"' : '') + '>' +
        '<table class="myr-table yer-mgr-table yer-role-' + r + '">' +
        '<colgroup id="yer-mgr-colgroup">' + colgroupHtml() + '</colgroup>' +
        '<thead id="yer-mgr-thead">' + headerRow() + '</thead>' +
        '<tbody id="yer-mgr-tbody"></tbody>' +
      '</table></div>' +
      '<div id="yer-mgr-split-shell"' + (state.split ? '' : ' style="display:none"') + '>' +
        '<div class="sp-shell"><aside class="sp-left">' +
          '<div class="sp-search-bar"><div class="sp-sw"><i class="bx bx-search"></i>' +
            '<input class="sp-si" id="yer-mgr-sp-search" placeholder="' + esc(L('Tìm nhân viên...', 'Search employees...')) + '" value="' + esc(state.spSearch) + '"/></div></div>' +
          '<div class="sp-emp-list" id="yer-mgr-sp-list"></div>' +
          '<div class="sp-foot" id="yer-mgr-sp-foot"></div>' +
        '</aside><section class="sp-right myr-sp-right">' +
          '<iframe class="myr-sp-frame" id="yer-mgr-sp-frame" title="' + esc(L('Chi tiết đánh giá của nhân viên', 'Employee review detail')) + '"></iframe>' +
        '</section></div></div>';
  }

  function colspan() { return role() === 'lm' ? 8 : role() === 'lm2' ? 10 : 11; }

  /* keepOrder: chấm điểm ngay trên lưới thì dòng đứng yên tại chỗ, không nhảy xuống nhóm đã xong
     trong lúc quản lý đang chấm lần lượt; lần dựng lại kế tiếp mới xếp lại theo §47. */
  /* Dòng đếm cạnh cụm nút vai (góp ý UT E8, chị chốt 16/12/2026), chỉ để đọc; luật đếm ở PMSYer.managerCounts, trên cả danh sách của vai chứ không theo bộ lọc */
  function renderCounts() {
    var box = el('yer-mgr-counts');
    if (box) box.innerHTML = Y.managerCounts(role(), baseRoster(), lg()).map(function (c) {
      // Nhóm có giải thích (vd `NV dừng quy trình`): rê chuột vào cả cụm hoặc icon ⓘ để xem vì sao (chị chốt 21/12/2026)
      var tipAttr = c.tip ? ' class="has-tip" data-tip="' + esc(c.tip) + '" onmouseenter="tip(this,this.dataset.tip)" onmouseleave="hideTip()"' : ' class="' + (c.key === 'todo' ? 'todo' : '') + '"';
      return '<span' + tipAttr + '><strong>' + c.n + '</strong> ' + esc(c.label) + (c.tip ? ' <i class="bx bx-info-circle yer-cnt-i"></i>' : '') + '</span>';
    }).join('');
  }

  function refreshRows(keepOrder) {
    renderCounts();
    var tbody = el('yer-mgr-tbody');
    if (!tbody) return;
    var list = roster();
    if (keepOrder) {
      var pos = {};
      [].slice.call(tbody.querySelectorAll('tr[data-emp]')).forEach(function (tr, i) { pos[tr.dataset.emp] = i; });
      list.sort(function (a, b) {
        return (a.id in pos ? pos[a.id] : 1e6) - (b.id in pos ? pos[b.id] : 1e6);
      });
    }
    var visible = {};
    list.forEach(function (p) { visible[p.id] = true; });
    Object.keys(state.selected).forEach(function (id) { if (!visible[id]) delete state.selected[id]; });
    tbody.innerHTML = list.length
      ? list.map(rowHtml).join('')
      : '<tr><td colspan="' + colspan() + '"><div class="myr-empty">' +
        L('Không có nhân viên nào khớp.', 'No employees match.') + '</div></td></tr>';
    bindRows();
    syncBulk();
    if (state.split) renderSpList();
  }

  function syncBulk() {
    var boxes = [].slice.call(document.querySelectorAll('#yer-mgr-tbody [data-check-emp]:not(:disabled)'));
    var btn = el('yer-mgr-approve'), cnt = el('yer-mgr-approve-count'), all = el('yer-mgr-all');
    if (btn && gridRole()) {
      // Chỉ bấm được khi đã tick nhân viên trên bảng; số trên nút là số người đã tick, chưa tick thì không có số (07/10/2026)
      var n = approveSelected().length;
      btn.classList.toggle('yer-btn-off', n === 0);
      btn.setAttribute('aria-disabled', n === 0 ? 'true' : 'false');
      btn.dataset.tip = n
        ? L('Đồng thuận điểm ' + prevLabel() + ' cho các nhân viên đã chọn', 'Agree with the ' + prevLabel() + ' ratings for the selected employees')
        : approveCandidates().length
          ? L('Tick chọn nhân viên trong danh sách để đồng thuận điểm ' + prevLabel(), 'Tick employees in the list to agree with the ' + prevLabel() + ' ratings')
          : L('Chưa có nhân viên đủ điều kiện đồng thuận điểm', 'No employee is eligible yet');
      if (cnt) { cnt.hidden = n === 0; cnt.textContent = n || ''; }
    }
    if (all) {
      var on = boxes.filter(function (b) { return b.checked; }).length;
      all.disabled = boxes.length === 0;
      all.checked = boxes.length > 0 && on === boxes.length;
      all.indeterminate = on > 0 && on < boxes.length;
    }
  }

  function syncFilterBadge() {
    var n = filterCount();
    var badge = el('yer-mgr-filter-count'), clear = el('yer-mgr-filter-clear');
    if (badge) { badge.textContent = n; badge.hidden = n === 0; }
    if (clear) clear.disabled = n === 0;
  }

  function renderFilterRow() {
    var row = el('yer-mgr-filter-row');
    if (!row) return;
    row.innerHTML = filterRowHtml();
    bindFilterRow();
    syncBulk();
  }
  // Hàng nút ghi điểm dựng riêng (đổi số hồ sơ chờ duyệt HRBP upload thì dựng lại)
  function renderBulkRow() {
    var row = el('yer-mgr-bulk-row');
    if (!row) return;
    row.innerHTML = bulkHtml();
    bindBulk();
    syncBulk();
  }

  /* ── Split View: danh sách bên trái, M-06 nhúng bên phải (như tab Giữa năm) ─ */
  function detailUrl(id, embedded) {
    return '../M-06/index.html?emp=' + encodeURIComponent(id) + '&tab=yer' + (embedded ? '&embed=1' : '');
  }

  function openEmp(id) {
    S.setSession({ emp: id });
    if (state.split) { selectSp(id); return; }
    location.href = detailUrl(id, false);
  }

  function selectSp(id) {
    state.spEmp = id;
    S.setSession({ emp: id });
    renderSpList();
    var frame = el('yer-mgr-sp-frame');
    if (frame) frame.src = detailUrl(id, true);
  }

  function renderSpList() {
    var node = el('yer-mgr-sp-list');
    if (!node) return;
    var base = roster();
    var q = state.spSearch.trim().toLowerCase();
    var list = q ? base.filter(function (p) {
      return (p.emp.name + ' ' + p.emp.login + ' ' + (p.emp.dept || '') + ' ' + (p.emp.team || '')).toLowerCase().indexOf(q) >= 0;
    }) : base;
    node.innerHTML = list.map(function (p) {
      var st = listStatus(p);
      var mine = role() === 'lm' ? (p.lm && p.lm.overall ? p.lm.overall.score : null) : (myEntry(p) ? myEntry(p).score : null);
      return '<div class="sp-ei' + (p.id === state.spEmp ? ' on' : '') + '" data-sp-emp="' + esc(p.id) + '">' +
        '<div class="sp-ec"><div class="sp-en">' + esc(p.emp.name) + ' <span class="er-login">(' + esc(p.emp.login) + ')</span></div>' +
        '<div class="sp-em">' + esc(Y.orgShort(p.emp)) + '</div>' +
        '<div class="sp-ect"><span class="' + (st.tone === 'completed' ? 'ok' : st.tone === 'incomplete' ? 'upd' : st.tone === 'waiting' ? 'wt' : '') + '">' + esc(st.label) + '</span>' +
          (mine != null ? L(' - Điểm của bạn: ', ' - Your rating: ') + esc(numText(mine)) : '') + '</div></div></div>';
    }).join('');
    var foot = el('yer-mgr-sp-foot');
    if (foot) foot.textContent = L('Hiển thị ' + list.length + ' / ' + base.length + ' nhân viên', 'Showing ' + list.length + ' / ' + base.length + ' employees');
    node.querySelectorAll('[data-sp-emp]').forEach(function (item) {
      item.addEventListener('click', function () {
        if (item.dataset.spEmp !== state.spEmp) selectSp(item.dataset.spEmp);
      });
    });
  }

  // Mép dưới của dải tab dính khi cuộn (--list-hd, M-05/index.html), chừa 2px như tên cột bảng
  function stickyBottom() {
    return (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--list-hd')) || 62) + 2;
  }

  function setSplit(on) {
    if (on) {
      var first = roster()[0];
      if (!first) { U.toast(L('Không có nhân viên phù hợp để đổi chế độ xem.', 'No employees to show in Split View.')); return; }
      state.split = true;
      state.filterOpen = false;
      render();
      selectSp(state.spEmp && roster().some(function (p) { return p.id === state.spEmp; }) ? state.spEmp : first.id);
      // Khung Split View cao gần bằng màn hình: cuộn lên ngay dưới thanh trên cùng để thấy trọn khung nhúng,
      // popup mở trong khung (căn giữa khung) nhờ vậy nằm trong màn hình (sửa 04/10/2026)
      var shell = document.querySelector('#yer-mgr-split-shell .sp-shell');
      if (shell) window.scrollTo({ top: Math.max(0, shell.getBoundingClientRect().top + window.scrollY - stickyBottom()), behavior: 'smooth' });
    } else {
      state.split = false;
      state.spEmp = null;
      render();
    }
  }

  function render() {
    var root = el('yer-mgr-root');
    if (!root) return;
    if (MGR_ROLES.indexOf(S.session().role) < 0) {
      root.innerHTML = '<div class="yer-mgr-empty"><i class="bx bx-user-x"></i>' +
        L('Vai trò đang chọn không phải Quản lý. Đổi vai ở thanh Chế độ demo để xem màn này.',
          'The selected role is not a manager. Switch role on the demo bar to see this screen.') + '</div>';
      return;
    }
    syncCycleLabels();
    root.innerHTML = shell();
    bind();
    refreshRows();
    if (state.split && state.spEmp) {
      var frame = el('yer-mgr-sp-frame');
      if (frame) frame.src = detailUrl(state.spEmp, true);
    }
  }

  function switchRole(next) {
    state.filters = blankFilters();
    state.sort = null; // mỗi vai có bộ cột riêng
    state.filterOpen = false;
    state.selected = {};
    S.setSession({ role: next });
    if (state.split) {
      var first = roster()[0];
      if (first) { state.spEmp = first.id; } else { state.split = false; state.spEmp = null; }
    }
    render();
  }

  function bindFilterRow() {
    var btn = el('yer-mgr-filter-btn');
    if (btn) btn.addEventListener('click', function (e) {
      e.stopPropagation();
      state.filterOpen = !state.filterOpen;
      renderFilterRow();
    });
    document.querySelectorAll('#yer-mgr-filter-row [data-filter]').forEach(function (input) {
      input.addEventListener('input', function () {
        state.filters[input.dataset.filter] = input.value;
        refreshRows();
        syncFilterBadge();
      });
    });
    var search = el('yer-mgr-search');
    if (search) search.addEventListener('input', function () { state.filters.emp = search.value; refreshRows(); });
    var clear = el('yer-mgr-filter-clear');
    if (clear) clear.addEventListener('click', function () {
      var q = state.filters.emp; // Xóa bộ lọc chỉ xóa ô trong popup, giữ từ khóa tìm kiếm
      state.filters = blankFilters();
      state.filters.emp = q;
      renderFilterRow();
      refreshRows();
    });
  }

  function bindBulk() {
    var approve = el('yer-mgr-approve');
    if (approve) approve.addEventListener('click', function () { if (!approve.classList.contains('yer-btn-off')) openApprove(); });
    var upload = el('yer-mgr-upload');
    if (upload) upload.addEventListener('click', openUpload);
    var calibBtn = el('yer-mgr-calib');
    if (calibBtn) calibBtn.addEventListener('click', function () { if (!calibBtn.classList.contains('yer-btn-off')) openCalib(); });
  }

  function bindRows() {
    var tbody = el('yer-mgr-tbody');
    if (!tbody) return;
    /* Bấm dòng nhân viên (chị chốt lại 21/12/2026): QLTT bấm dòng là mở màn chi tiết đánh giá của nhân viên đó; QL cấp 2, HOD cho điểm ngay trên
       bảng nên bấm dòng KHÔNG mở chi tiết (dễ bấm nhầm), chỉ bấm đúng nút ở cột Chức năng. */
    if (role() === 'lm') {
      tbody.classList.add('yer-row-open');
      tbody.querySelectorAll('tr[data-emp]').forEach(function (tr) {
        tr.addEventListener('click', function (e) {
          if (e.target.closest('a,button,input,select,label,[data-ai-emp],[data-open-emp]')) return;
          openEmp(tr.dataset.emp);
        });
      });
    } else tbody.classList.remove('yer-row-open');
    tbody.querySelectorAll('[data-open-emp]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openEmp(b.dataset.openEmp); });
    });
    tbody.querySelectorAll('[data-ai-emp]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var p = findProfile(b.dataset.aiEmp);
        if (p) openAi(p);
      });
    });
    // Bấm ô điểm mở danh sách điểm tại ô, nút cạnh ô mở popup nhận xét (E5, chị chốt 16/12/2026)
    tbody.querySelectorAll('[data-rate-emp]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        hideTip();
        var p = findProfile(btn.dataset.rateEmp);
        if (p) openRateMenu(p, btn);
      });
    });
    tbody.querySelectorAll('[data-note-emp]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        hideTip();
        var p = findProfile(btn.dataset.noteEmp);
        if (p) openComment(p);
      });
    });
    tbody.querySelectorAll('[data-check-emp]').forEach(function (box) {
      box.addEventListener('click', function (e) { e.stopPropagation(); });
      box.addEventListener('change', function () {
        if (box.checked) state.selected[box.dataset.checkEmp] = true;
        else delete state.selected[box.dataset.checkEmp];
        syncBulk();
      });
    });
  }

  function bind() {
    var root = el('yer-mgr-root');
    root.querySelectorAll('[data-role]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.role !== role()) switchRole(b.dataset.role);
      });
    });
    var indirect = root.querySelector('[data-scope="indirect"]');
    if (indirect) indirect.addEventListener('click', function () {
      if (role() === 'lm') switchRole('lm2');
    });
    bindFilterRow();
    bindBulk();
    bindHead();
    var split = el('yer-mgr-split');
    if (split) split.addEventListener('click', function () { setSplit(!state.split); });
    var spSearch = el('yer-mgr-sp-search');
    if (spSearch) spSearch.addEventListener('input', function () { state.spSearch = spSearch.value; renderSpList(); });
  }

  // Bộ lọc đóng khi bấm ra ngoài, như tab Giữa năm
  document.addEventListener('click', function (e) {
    if (!state.filterOpen) return;
    var menu = el('yer-mgr-filter');
    if (menu && !menu.contains(e.target)) { state.filterOpen = false; renderFilterRow(); }
  });

  /* ── CSS riêng của panel ─────────────────────────────── */
  function injectCss() {
    if (el('yer-mgr-css')) return;
    var st = document.createElement('style');
    st.id = 'yer-mgr-css';
    st.textContent =
      '.yer-mgr-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
      // Chọn vai là lọc danh sách, không phải nút thao tác: chữ trơn, không khung, mục đang chọn màu hồng có gạch chân, mục còn lại gạch chân xám để biết bấm được (chị chốt 16/12/2026)
      '.yer-mgr-controls .role-sub-group{margin-left:6px;padding:0;gap:14px;border:0;border-radius:0;background:none;box-shadow:none}' +
      '.yer-mgr-controls .role-sub-lbl{margin:0;padding:0;font-size:13.5px;color:var(--z600)}' +
      '.yer-mgr-controls .role-sub-btn,.yer-mgr-controls .role-sub-btn.on{height:auto;min-width:0;padding:3px 0;border:0;border-bottom:2px solid var(--z300);border-radius:0;background:none;box-shadow:none;font-size:13.5px}' +
      '.yer-mgr-controls .role-sub-btn{font-weight:500;color:var(--z600)}.yer-mgr-controls .role-sub-btn:hover{color:var(--brand);border-bottom-color:var(--brand-ring)}' +
      '.yer-mgr-controls .role-sub-btn.on{font-weight:700;color:var(--brand);border-bottom-color:var(--brand)}' +
      '.yer-mgr-counts{display:flex;align-items:center;flex-wrap:wrap;gap:4px 0;margin-left:8px;font-size:13.5px;color:var(--z600)}' +
      // Vạch ngăn giữa chỗ chọn vai và dòng đếm; QLTT không có chỗ chọn vai nên không có vạch
      '.role-sub-group:not([style*="none"])+.yer-mgr-counts:not(:empty){margin-left:10px;padding-left:20px;border-left:1px solid var(--z300)}' +
      '.yer-mgr-counts>span{white-space:nowrap;line-height:16px}.yer-mgr-counts>span+span{margin-left:11px;padding-left:11px;border-left:1px solid var(--z300)}' +
      '.yer-mgr-counts strong{font-size:15px;font-weight:700;color:var(--z900);font-variant-numeric:tabular-nums}.yer-mgr-counts .todo strong{color:var(--brand)}' +
      '.yer-row-open tr[data-emp]{cursor:pointer}.yer-row-open tr[data-emp]:hover td{background:var(--z50)}' +
      '.yer-mgr-counts .has-tip{cursor:help}.yer-mgr-counts .yer-cnt-i{font-size:14px;color:var(--z400);vertical-align:-2px}' +
      '#yer-mgr-filter-row{display:flex;align-items:center}' +
      '.yer-mgr-actions{min-height:30px}' +
      '#yer-mgr-bulk-row{display:flex;align-items:center}' +
      '#yer-mgr-bulk-row:empty{display:none}' +
      '#yer-mgr-filter-row .filter-shell{margin-bottom:0}' +
      '.emp-tag-late{background:var(--warn-bg);color:var(--warn);border-color:var(--warn-bd)}' +
      '.emp-tag-noself{background:var(--z100);color:var(--z700);border-color:var(--z200)}' +
      /* Cố định dòng tiêu đề (góp ý UT E1, 16/12/2026): bảng vừa bề ngang thì tên cột dính ngay dưới dải tab khi cuộn trang. Màn hẹp hơn bề ngang tối thiểu
         của bảng thì bảng cuộn ngang như trước và tên cột không dính; không dùng khung cuộn dọc riêng vì hai thanh cuộn lồng nhau rất khó dùng. */
      '@media(max-width:1261px){.yer-mgr-table-wrap{overflow-x:auto}.yer-mgr-table-wrap.yer-mgr-table-wrap thead th{position:static}}' +
      '@media(max-width:1361px){.yer-mgr-table-wrap:has(.yer-role-lm2){overflow-x:auto}.yer-mgr-table-wrap:has(.yer-role-lm2) thead th{position:static}}' +
      '@media(max-width:1431px){.yer-mgr-table-wrap:has(.yer-role-hod){overflow-x:auto}.yer-mgr-table-wrap:has(.yer-role-hod) thead th{position:static}}' +
      '.yer-mgr-table{min-width:980px}' +
      '.yer-mgr-table.yer-role-lm2{min-width:1080px}' +
      '.yer-mgr-table.yer-role-hod{min-width:1150px}' +
      '.yer-mgr-table th:first-child,.yer-mgr-table td:first-child{padding-left:12px}' +
      '.yer-mgr-table .myr-check-cell{padding-left:8px!important}' +
      '.yer-mgr-table .myr-emp-name{white-space:normal;overflow:visible;text-overflow:clip}' +
      // Trạng thái luôn một dòng, chữ 11px (chị chốt 05/10/2026)
      '.yer-mgr-table .myr-status{border-radius:50px;white-space:nowrap;overflow-wrap:normal;word-break:normal;padding:3px 8px;font-size:11px}' +
      // Bảng chính và bảng duyệt điểm HRBP: số điểm đứng giữa, nhãn và dấu cảnh báo đặt tuyệt đối quanh số
      '.yer-mgr-table .yer-sc,.yer-calib-table .yer-sc{position:relative;display:inline-block}' +
      // Domain người chấm cũ (đổi PIC, §13.3) treo dưới số, không đẩy số lệch (như .ql-by của bảng mục tiêu)
      '.yer-sc-by{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:1px;width:max-content;font-size:10.5px;font-weight:500;color:var(--z500);white-space:nowrap}' +
      '.yer-rt-box>.yer-sc-by{margin-top:2px}' +
      '.yer-rt-cell{display:inline-flex;align-items:center;justify-content:center;gap:3px}' +
      '.yer-rt-box{position:relative;display:inline-flex;justify-content:center;min-width:88px}' +
      // Nút nhận xét cạnh ô điểm: xám khi chưa có, hồng khi đã có nhận xét (E5, 16/12/2026)
      '.yer-rt-note{flex:none;display:inline-grid;place-items:center;width:24px;height:26px;padding:0;border:0;border-radius:var(--rsm);background:none;color:var(--z500);font-size:16px;cursor:pointer;transition:var(--t)}' +
      '.yer-rt-note:hover{background:var(--z100);color:var(--z800)}' +
      '.yer-rt-note.on{color:var(--brand)}' +
      '.yer-rt-note.on:hover{background:var(--brand-muted)}' +
      '.yer-rt-note:focus-visible{outline:2px solid var(--brand-ring);outline-offset:1px}' +
      '.yer-rt-note.ghost{visibility:hidden}' +
      '.yer-rt-menu{position:fixed;z-index:400;width:276px;max-height:calc(100vh - 16px);overflow-y:auto;padding:4px;border:1px solid var(--z200);border-radius:var(--r);background:var(--z0);box-shadow:var(--sh-lg)}' +
      '.yer-rt-cap{display:flex;gap:6px;align-items:center;margin-bottom:4px;padding:6px 8px;border:1px solid var(--warn-bd);border-radius:var(--rsm);background:var(--warn-bg);font-size:12px;color:var(--z800)}' +
      '.yer-rt-cap i{font-size:14px;color:var(--warn)}' +
      '.yer-rt-opt{display:flex;align-items:center;gap:10px;width:100%;min-height:28px;padding:4px 8px;border:0;border-radius:var(--rsm);background:none;font-family:inherit;font-size:12.5px;text-align:left;color:var(--z700);cursor:pointer}' +
      '.yer-rt-opt b{flex:none;width:22px;font-weight:600;color:var(--z900)}' +
      '.yer-rt-opt span{flex:1;min-width:0}' +
      '.yer-rt-opt i{font-size:16px;color:var(--brand)}' +
      '.yer-rt-opt:hover,.yer-rt-opt:focus{background:var(--z100);outline:none}' +
      '.yer-rt-opt.on{background:var(--brand-muted)}' +
      // Ô điểm dạng nút: cùng dáng ô chọn điểm của tab Giữa năm, bấm mở danh sách điểm
      '.yer-rt-btn{display:inline-flex;align-items:center;justify-content:center;gap:2px;min-width:88px;height:26px;padding:0 6px 0 9px;' +
        'border:1px solid var(--brand-ring);border-radius:var(--rsm);background:var(--z0);font-family:inherit;font-size:12px;font-weight:600;' +
        'color:var(--z900);cursor:pointer;transition:var(--t)}' +
      // Đang trong timeline của vai: ô điểm viền hồng đậm như ô cần điền của M-06 (§41.1, chị chốt 16/12/2026); ngoài timeline (.ro) viền xám mảnh
      '.yer-rt-btn:not(.ro),.yer-cm-dlg #yer-cm-rating select{border:1.5px solid var(--brand)}' +
      '.yer-rt-btn i{font-size:14px;color:var(--brand)}' +
      '.yer-rt-btn:hover{border-color:var(--brand);background:var(--brand-muted)}' +
      '.yer-rt-btn:focus-visible{outline:2px solid var(--brand-ring);outline-offset:1px}' +
      '.yer-rt-btn.empty{font-size:11px;font-weight:500;color:var(--z600)}' +
      '.yer-rt-btn.ro{border-color:var(--z200);background:var(--z50);padding:0 9px}' +
      '.yer-rt-btn[aria-expanded="true"]{background:var(--brand-muted)}' +
      '.yer-rt-btn:disabled{color:var(--z500);cursor:not-allowed}' +
      '.yer-rt-btn:disabled:hover{border-color:var(--z200);background:var(--z50)}' +
      // Lịch sử chỉnh sửa trong popup
      '.yer-cm-log{margin-top:14px;border-top:1px solid var(--z200);padding-top:10px}' +
      '.yer-cm-log>summary{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--z700);cursor:pointer}' +
      '.yer-cm-log>summary>i{font-size:14px;color:var(--z500)}' +
      '.yer-cm-log>.yer-hists{max-height:260px;overflow-y:auto;margin-top:4px}' +
      // Nút thao tác hàng loạt đang khóa: cùng một kiểu xám với .btn:disabled của M-05, vẫn rê chuột được để đọc hướng dẫn
      // Câu dẫn viết gọn để nằm một dòng ở khổ popup 640px (chị chốt 08/10/2026)
      '.yer-approve-lead{margin:0;font-size:13px;line-height:1.55;color:var(--z900)}' +
      '.yer-approve-lead strong{font-weight:600}' +
      // Khối Lưu ý điểm trần: tiêu đề `Lưu ý` một dòng riêng, rồi câu quy định, danh sách, ô tick
      '.yer-note-tx{margin:0}' +
      // Màn Duyệt điểm HRBP upload: nút Duyệt điểm cùng hàng Bộ lọc; nút Tải xuống chỉ icon
      '.yer-calib-row{justify-content:flex-end}' +
      '.yer-calib-tools{display:flex;align-items:center}' +
      '.yer-icon-btn{width:30px;padding:0;justify-content:center}' +
      '.yer-icon-btn i{font-size:15px;margin:0}' +
      '.yer-pick-dlg .yer-cm-cap{margin:12px 0 0}' +
      // Số trên nút ẩn khi chưa tick ai (.myr-bulk-count của M-05 đặt display nên phải ẩn rõ ràng)
      '.myr-bulk-count[hidden]{display:none}' +
      // Bộ lọc chưa chọn điều kiện thì không hiện số 0 (chị chốt 08/10/2026); .filter-count của M-05 đặt display nên phải ẩn rõ
      '#yer-mgr-filter-count[hidden],#yer-calib-filter-count[hidden]{display:none}' +
      '.btn.yer-btn-off,.btn.yer-btn-off:hover{background:var(--z100);border-color:var(--z200);color:var(--z400);cursor:not-allowed;box-shadow:none}' +
      '.yer-th-info{font-size:13px;color:var(--z500);vertical-align:-2px;cursor:help;margin-left:2px}' +
      'th:has(.yer-th-info) .yer-th-sort{max-width:calc(100% - 24px)}' +
      // Tiêu đề cột bấm được để sắp xếp (chốt 02/10/2026): chữ giữ kiểu tiêu đề bảng, icon nhạt, cột đang xếp màu nhấn
      '.yer-th-sort{display:inline-flex;align-items:center;gap:3px;padding:0;border:0;background:transparent;font:inherit;color:inherit;' +
        'text-transform:inherit;letter-spacing:inherit;text-align:inherit;line-height:inherit;cursor:pointer;border-radius:var(--rxs)}' +
      '.yer-th-sort i{flex:none;font-size:13px;color:var(--z400);transition:var(--t)}' +
      '.yer-th-sort:hover,.yer-th-sort:hover i{color:var(--z800)}' +
      '.yer-th-sort.on,.yer-th-sort.on i{color:var(--brand)}' +
      '.yer-th-sort:focus-visible{outline:2px solid var(--brand-ring);outline-offset:2px}' +
      '.yer-th-info:hover,.yer-th-info:focus-visible{color:var(--brand);outline:none}' +
      '.sp-en .er-login{font-weight:400;color:var(--z600)}' +
      '.yer-ai-btn{width:24px;height:24px;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--brand-ring);' +
        'border-radius:var(--rxs);background:var(--brand-muted);color:var(--brand);font-size:13px;cursor:pointer;transition:var(--t)}' +
      '.yer-ai-btn:hover{background:var(--brand);color:var(--brand-fg)}' +
      '.yer-ai-btn:focus-visible{outline:2px solid var(--brand-ring);outline-offset:1px}' +
      '.yer-mgr-acts{display:inline-flex;align-items:center;gap:2px}' +
      '.yer-mgr-empty{padding:48px 20px;text-align:center;color:var(--z500);font-size:13px}' +
      '.yer-mgr-empty i{display:block;font-size:30px;color:var(--z300);margin-bottom:8px}' +
      // Popup đánh giá toàn diện của LM2, HOD
      '.yer-cm-dlg{width:min(720px,calc(100vw - 32px));max-width:none}' +
      '.yer-dlg-who{margin-top:3px;font-size:13.5px;font-weight:400;color:var(--z700)}' +
      '.yer-dlg-who strong{font-weight:700;color:var(--z900)}' +
      // Bảng trong khối Lưu ý của popup ghi điểm hàng loạt (chị chốt 15/12/2026)
      '.yer-cm-flbl{display:block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--z500);margin:0 0 6px}' +
      '.yer-cm-score{margin-bottom:16px}' +
      '.yer-cm-def[data-shown="0"]{display:none}' +
      '.yer-cm-def .rt-def{margin-top:10px}' +
      
      // Ô chọn điểm toàn diện và tên mức: cùng kiểu với M-06 (M-05 không có sẵn các class này)
      // Ô chọn điểm viền xám, đang bấm chọn thì viền hồng đậm (chị chốt 07/10/2026)
      '.yer-cm-dlg .op-select{padding:5px 26px 5px 10px;border:1px solid var(--z300);border-radius:var(--rsm);font-family:inherit;font-size:13px;' +
        'font-weight:700;color:var(--z900);background:var(--z0);cursor:pointer;outline:none;appearance:none;-webkit-appearance:none;' +
        'background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'10\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'%23a1a1aa\' d=\'M7 10l5 5 5-5z\'/%3E%3C/svg%3E");' +
        'background-repeat:no-repeat;background-position:right 7px center}' +
      '.yer-cm-dlg .op-select:focus{border-color:var(--brand);outline:2px solid var(--brand-ring);outline-offset:1px}' +
      '.yer-cm-dlg .sc-lbl{height:20px;margin:0;padding:1px 7px;border-radius:var(--rxs);font-size:11px;font-weight:500;display:none;' +
        'align-items:center;white-space:nowrap;letter-spacing:.1px}' +
      '.yer-cm-dlg .sc-lbl.show{display:inline-flex;border:1px solid}' +
      '.yer-cm-dlg .lbl-xs,.yer-cm-dlg .lbl-ok{background:var(--ok-bg);color:var(--ok);border-color:var(--ok-bd)}' +
      '.yer-cm-dlg .lbl-good{background:var(--info-bg);color:var(--info);border-color:var(--info-bd)}' +
      '.yer-cm-dlg .lbl-need{background:var(--warn-bg);color:var(--warn);border-color:var(--warn-bd)}' +
      '.yer-cm-dlg .lbl-fail{background:var(--err-bg);color:var(--err);border-color:var(--err-bd)}' +
      '.yer-cm-dlg .ql-val{font-size:15px;font-weight:700;color:var(--z900)}' +
      '.yer-cm-text{width:100%;border:1.5px solid var(--brand);border-radius:var(--rsm);padding:9px 11px;font-family:inherit;font-size:13px;' +
        'color:var(--z800);line-height:1.55;resize:vertical}' +
      '.yer-cm-text::placeholder{color:var(--z400)}' +
      '.yer-cm-text:focus{outline:none;box-shadow:0 0 0 3px var(--brand-ring)}' +
      '.yer-cm-text[readonly]{border:1px solid var(--z200);background:var(--z50);box-shadow:none}' +
      // Hạn sửa bên trái, nhấn màu thương hiệu; bộ đếm ký tự bên phải
      '.yer-cm-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:6px}' +
      // Dòng hạn chỉnh sửa trong popup: chữ xám đậm (chị chốt 07/10/2026)
      '.yer-cm-until{display:inline-flex;align-items:center;gap:5px;color:var(--z700);font-size:12px;font-weight:500}' +
      '.yer-cm-until i{font-size:13px}' +
      '.yer-cm-until strong{font-weight:700;color:var(--z900)}' +
      '.yer-cm-count{font-size:11.5px;color:var(--z600)}' +
      // Hình thức xử lý và giới hạn điểm: tông vàng cảnh báo (DS §19 rule 24)
      // Dòng chữ thường, không đóng khung: chị không muốn nhiều box (16/12/2026)
      '.yer-cm-prev{margin:0 0 14px;font-size:13px;line-height:1.5;color:var(--z800)}' +
      '.yer-cm-cap{display:flex;gap:7px;align-items:flex-start;margin:0 0 16px;padding:8px 11px;border:1px solid var(--warn-bd);' +
        'border-radius:var(--rsm);background:var(--warn-bg);font-size:12px;line-height:1.5;color:var(--z800)}' +
      '.yer-cm-cap:empty{display:none}' +
      '.yer-cm-cap>i{flex:none;margin-top:1px;font-size:15px;color:var(--warn)}' +
      '.pms-btn:disabled{opacity:.5;cursor:not-allowed}' +
      // Icon cảnh báo vượt mức: to hơn chút, canh giữa theo dòng số điểm (chị chốt 07/10/2026)
      '.yer-cap-mark{margin-left:3px;font-size:16px;line-height:1;color:var(--warn);vertical-align:middle;cursor:help}' +
      '.yer-req{color:var(--err);font-weight:700;margin-left:3px}' +
      // Popup Duyệt điểm cấp trước và Xem trước điểm từ file: bảng .myr-table trong khung cuộn (05/10/2026)
      '.yer-pick-dlg{width:min(640px,calc(100vw - 32px));max-width:none}' +
      '.yer-pick-lead{margin:0 0 10px;font-size:12.5px;line-height:1.5;color:var(--z700)}' +
      '.yer-pick-lead strong{color:var(--z900);font-weight:600}' +
      '.yer-pick-wrap{max-height:46vh;overflow:auto;border:1px solid var(--z200);border-radius:var(--rsm)}' +
      '.yer-pick-table th{position:sticky;top:0;z-index:1}' +
      '.yer-pick-table th:first-child,.yer-pick-table td:first-child{padding-left:12px}' +
      '.yer-pick-table .myr-check-cell{width:36px}' +
      '.yer-pick-table th.score,.yer-pick-table td.score{width:120px;text-align:center}' +
      '.yer-pick-table tbody tr:last-child td{border-bottom:0}' +
      '.yer-pick-table .yer-sc{position:relative;display:inline-block}' +
      '.yer-pick-table th.yer-pick-chg,.yer-pick-table td.yer-pick-chg{width:130px;white-space:nowrap}' +
      '.yer-pick-table th.yer-pick-cmt{width:130px}' +
      '.yer-pick-table td.yer-pick-chg span,.yer-pick-table td.yer-pick-keep{color:var(--z500)}' +
      '.yer-pick-table td strong{font-weight:700;color:var(--z900)}' +
      '.yer-pick-cap{display:flex;gap:5px;align-items:flex-start;margin-top:3px;font-size:12px;line-height:1.45;color:var(--z800)}' +
      '.yer-pick-cap i{flex:none;margin-top:2px;font-size:13px;color:var(--warn)}' +
      '.yer-pick-err{margin:12px 0 0;font-size:12.5px;line-height:1.6;color:var(--err)}' +
      // Quy tắc ghi đè là câu phải đọc nên chữ đủ lớn và đậm màu hơn ghi chú thường (16/12/2026)
      '.yer-up-dlg .yer-flow-note{font-size:12.5px;color:var(--z700)}' +
      '.yer-up-dlg .yer-flow-note strong{font-weight:700;color:var(--z900)}' +
      '.yer-up-dlg{width:min(620px,calc(100vw - 32px));max-width:none}' +
      '.yer-up-lead{margin:0 0 10px;font-size:12.5px;color:var(--z700)}' +
      '.yer-up-lead strong{color:var(--z900);font-weight:700}' +
      '.yer-up-alert{display:flex;gap:7px;align-items:flex-start;margin-bottom:12px;padding:9px 12px;border:1px solid var(--warn-bd);' +
        'border-radius:var(--rsm);background:var(--warn-bg);font-size:12.5px;line-height:1.5;color:var(--z800)}' +
      '.yer-up-alert i{flex:none;font-size:15px;margin-top:1px;color:var(--warn)}' +
      '.yer-up-alert strong{color:var(--z900);font-weight:700}' +
      '.yer-up-dlg .btn[disabled]{opacity:.5;cursor:not-allowed}' +
      // Màn Duyệt điểm HRBP upload: khung .calib-* dùng chung với tab Giữa năm (M-05)
      '.yer-upd{color:var(--upd)}' +
      '.yer-calib-table .myr-emp-name{white-space:normal}' +
      '.yer-calib-meta{display:block;margin-top:3px;font-size:10.5px;color:var(--z600);white-space:nowrap}' +
      // Nhãn dưới điểm đặt tuyệt đối dưới số để mọi điểm trong hàng cùng một đường ngang (chị chốt 08/10/2026)
      '.yer-calib-table .yer-calib-meta,.yer-calib-table .yer-calib-conflict{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:1px;width:max-content}' +
      // Điểm HRBP upload không đóng khung, chỉ giữ màu riêng (chị chốt 08/10/2026)
      // Nhãn dưới điểm không chiếm chỗ nên cột phải đủ rộng cho nhãn dài nhất (`Khác điểm tải lên`)
      '.yer-calib-table th.calib-upload-col,.yer-calib-table th.yer-calib-hod-col{width:118px;min-width:118px}' +
      '.yer-calib-table .calib-upload-score{display:inline;background:none;border:0;padding:0;border-radius:0;color:var(--upd)}' +
      '.yer-calib-info{color:var(--z900)}' +
      // Lưu ý trong popup xác nhận: dấu cảnh báo thay chấm đầu dòng
      '.yer-pick-dlg .yer-approve-lead + *{margin-top:12px}' +
      // Popup ghi điểm hàng loạt 3 vùng (chị duyệt 21/12/2026): danh sách dọc, không kẻ ngăn dòng, không khung vàng
      '.yer-zn{margin-top:14px;font-size:13px;line-height:1.55}.yer-zn:first-child{margin-top:0}' +
      '.yer-zn-hd{display:flex;align-items:center;gap:6px;font-weight:600;color:var(--z900)}.yer-zn-hd i{font-size:17px}' +
      '.yer-zn-ok{color:var(--ok)}.yer-zn-warn{color:var(--warn)}.yer-zn-off{color:var(--z500)}' +
      '.yer-zn-sub{margin:2px 0 0 23px;color:var(--z600)}' +
      '.yer-zn-rows{margin:4px 0 0 23px}.yer-zn-row{display:flex;justify-content:space-between;gap:12px;padding:2px 0;color:var(--z900)}' +
      '.yer-zn-ov{color:var(--warn);font-weight:600}' +
      '.yer-zn-tg{border:0;background:transparent;color:var(--brand);cursor:pointer;padding:0 2px;margin-left:4px;vertical-align:middle;line-height:1}' +
      '.yer-zn-tg i{font-size:18px;transition:transform .15s}.yer-zn-tg.open i{transform:rotate(180deg)}' +
      '.yer-calib-meta.ok{color:var(--ok);font-weight:600}' +
      '.yer-calib-conflict{display:block;margin-top:3px;font-size:10.5px;font-weight:600;color:var(--warn);white-space:nowrap}' +
      '.yer-calib-note-list{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:3px}' +
      '.yer-calib-dl-pop{width:auto;min-width:170px;padding:4px;right:0;left:auto}' +
      '.yer-calib-dl-opt{display:flex;align-items:center;gap:7px;width:100%;padding:7px 10px;border:0;border-radius:var(--rxs);' +
        'background:transparent;font-family:inherit;font-size:12.5px;color:var(--z800);cursor:pointer;text-align:left}' +
      '.yer-calib-dl-opt:hover{background:var(--z100)}' +
      '.yer-calib-dl-opt i{font-size:15px;color:var(--z500)}';
    document.head.appendChild(st);
  }

  function boot() {
    Y = window.PMSYer; S = window.PMSStore; I = window.PMSI18n; U = window.PMSUi;
    if (!Y || !S || !I || !U) return;
    injectCss();
    state.filters = blankFilters();
    var slot = el('lang-slot');
    if (slot && !slot.childElementCount) I.mountToggle(slot);
    I.onChange(render);
    document.addEventListener('pms:demo-change', function () {
      state.selected = {};
      var cs = el('yer-calib-screen');
      if (cs) cs.style.display = 'none';
      render();
    });
    // Khung Split View lưu đánh giá thì danh sách bên trái cập nhật theo, không nạp lại khung
    S.subscribe(function (reason) { if (reason === 'external') refreshRows(); });
    // Danh sách không có dữ liệu chờ lưu: chọn điểm, duyệt, upload, popup nhận xét đều lưu ngay khi thao tác,
    // nên không gắn cảnh báo dữ liệu chưa lưu (§36) ở màn này. Bộ lọc cũng không phải dữ liệu.
    render();
  }

  window.PMSYerManager = { render: render };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
