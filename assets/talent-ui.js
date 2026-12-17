/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - mảnh giao diện dùng chung của TX-05 (popup đánh giá) và TX-06 (màn chi tiết), chị chốt 17/12/2026:
     - định nghĩa mức High, Mid, Low khi đang chọn (levelDef) và ⓘ sau khi gửi (levelTip)
     - ⓘ xem nhanh hai ma trận: Overall Potential, xét tốt nghiệp (matrixTip)
     - ô chọn kết quả tốt nghiệp: chạy theo ma trận, quản lý chọn lại được (gradSelect, gradNote, gradMark)
   Luật ở assets/talent-model.js. Dùng tooltip `.pms-tip` và khung `.rt-def` của assets/yer-ui.js.
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var T = window.PMSTalent;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  // Định nghĩa một mức, mỗi ý một gạch đầu dòng (chị góp ý 17/12/2026): dùng ở popup Thang đánh giá, ô định nghĩa khi đang chọn và ⓘ
  function levelList(key, v) {
    return '<ul class="tx-lv-list">' + T.CRITERIA[key].levels[v].split(/\.\s+/).map(function (x) {
      return '<li>' + esc(x.replace(/\.$/, '')) + '.</li>';
    }).join('') + '</ul>';
  }
  // Cùng khung `Ý nghĩa thang điểm` của Điểm toàn diện (PMSUi.rating); chỉ hiện khi đang chọn, gửi xong thì còn ⓘ
  function levelDef(key, v) {
    if (!v || !T.CRITERIA[key]) return '';
    return '<div class="rt-def"><div class="rt-def-hd"><i class="bx bx-info-circle"></i>Ý nghĩa mức ' + T.LEVEL_LABEL[v] + '</div>' +
      levelList(key, v) + '</div>';
  }
  function levelTip(key, v) {
    if (!v || !T.CRITERIA[key]) return '';
    return '<span class="pms-tip"><span class="rt-i" tabindex="0" role="button" aria-label="Ý nghĩa mức ' + T.LEVEL_LABEL[v] + '">i</span>' +
      '<span class="pms-tip-body" role="tooltip">' + levelList(key, v) + '</span></span>';
  }

  function gradText(key) { return '<span class="tx-grad-txt tx-grad-' + key + '">' + esc(T.GRAD[key].label) + '</span>'; }

  /* Bảng ma trận trong tooltip nền trắng. kind: 'pot' (hàng Learning Agility, cột Aspiration) hoặc 'grad' (hàng Potential, cột Performance).
     r là kết quả của resultOf: ô ứng với kết quả đang có được tô đậm. */
  function matrixTip(kind, r) {
    var pot = kind === 'pot', band = r ? T.perfBand(r.perf) : null;
    var cols = pot ? ['low', 'mid', 'high'].map(function (k) { return { key: k, label: T.LEVEL_LABEL[k] }; }) : T.PERF_BANDS;
    var title = pot ? 'Ma trận ' + T.critName('pot') : 'Ma trận xét tốt nghiệp';
    var rowName = pot ? T.CRITERIA.la.name : 'Overall Potential', colName = pot ? T.CRITERIA.asp.name : 'Overall Performance';
    var on = false;
    var body = T.LEVELS.map(function (lv) {
      return '<tr><th scope="row">' + T.LEVEL_LABEL[lv] + '</th>' + cols.map(function (c) {
        var hit = r && (pot ? r.la === lv && r.asp === c.key : r.pot === lv && band === c.key);
        if (hit) on = true;
        var val = pot ? '<strong>' + T.LEVEL_LABEL[T.potential(lv, c.key)] + '</strong>' : gradText(T.graduation(c.min, lv));
        return '<td' + (hit ? ' class="on"' : '') + '>' + val + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<span class="pms-tip tx-mx"><span class="rt-i" tabindex="0" role="button" aria-label="Xem ' + esc(title) + '">i</span>' +
      '<span class="pms-tip-body tx-mx-body tx-mx-' + kind + '" role="tooltip"><span class="tx-mx-ti">' + esc(title) + '</span>' +
      '<table><thead><tr><th rowspan="2" class="tx-mx-row">' + esc(rowName) + '</th><th colspan="3">' + esc(colName) + '</th></tr><tr>' +
        cols.map(function (c) { return '<th>' + esc(c.label) + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table>' +
      (on ? '<span class="tx-mx-cap"><i></i>Kết quả hiện tại theo ma trận</span>' : '') + '</span></span>';
  }

  /* Kết quả tốt nghiệp của vai đang đánh giá: mặc định là kết quả ma trận, chọn lại được */
  function gradSelect(r) {
    return '<select class="op-select tx-grad-sel tx-grad-' + r.grad + '" data-gradsel="1" aria-label="Kết quả tốt nghiệp">' + T.GRAD_KEYS.map(function (k) {
      return '<option value="' + k + '"' + (r.grad === k ? ' selected' : '') + '>' + esc(T.GRAD[k].label) + '</option>';
    }).join('') + '</select>';
  }
  // Gợi ý viết lý do: Grade 2 cần nói phạm vi công việc, kết quả nổi bật; chọn khác ma trận ở mức khác thì nói vì sao chọn
  function reasonHint(r) {
    return r && r.grad !== 'g2' ? 'Nêu lý do chọn kết quả khác ma trận…' : 'Phạm vi công việc, kết quả nổi bật, mức độ tự chủ của trainee…';
  }
  // Dòng ghi chú dưới kết quả. role có khi vai đó đang đánh giá
  function gradNote(r, role) {
    var text = r && r.manual ? 'Kết quả theo ma trận: <strong>' + esc(T.GRAD[r.auto].label) + '</strong>.'
      : !role ? ''
      : !r || !r.grad ? 'Hệ thống tự tính theo ma trận khi có Overall Performance và Overall Potential.'
      : 'Hệ thống tự tính theo ma trận. ' + T.ROLE_SHORT[role] + ' có thể chọn kết quả khác và ghi lý do.';
    return text ? '<div class="tx-op-note"><i class="bx bx-info-circle"></i><span>' + text + '</span></div>' : '';
  }
  // ⓘ cạnh kết quả quản lý tự chọn, ở danh sách và box trạng thái; không dùng icon bút vì dễ nhầm là nút sửa
  function gradMark(r) {
    if (!r || !r.manual) return '';
    var t = 'Quản lý chọn khác ma trận. Kết quả theo ma trận: ' + T.GRAD[r.auto].label + '.';
    return '<span class="pms-tip tx-mark"><i class="bx bx-info-circle" tabindex="0" role="img" aria-label="' + esc(t) + '"></i>' +
      '<span class="pms-tip-body" role="tooltip">' + esc(t) + '</span></span>';
  }

  function injectCss() {
    if (document.getElementById('tx-ui-css')) return;
    var st = document.createElement('style');
    st.id = 'tx-ui-css';
    st.textContent =
      // Grade 1 xanh lá, Grade 2 Xanh dương +1 của bảng màu MoMo, Not pass xám (chị góp ý 13/12/2026)
      '.tx-grad-txt{font-size:13px;font-weight:700;white-space:nowrap}' +
      '.tx-grad-txt.tx-grad-g1{color:var(--ok)}.tx-grad-txt.tx-grad-g2{color:#1C66BB}.tx-grad-txt.tx-grad-fail{color:var(--z700)}' +
      'select.op-select.tx-grad-sel{width:auto;min-width:172px;text-align:left;text-align-last:left}' +
      'select.tx-grad-sel.tx-grad-g1{color:var(--ok)}select.tx-grad-sel.tx-grad-g2{color:#1C66BB}select.tx-grad-sel.tx-grad-fail{color:var(--z700)}' +
      'select.tx-grad-sel option{color:var(--z900);font-weight:500}' +
      // Ghi chú không quan trọng: icon xám, không có chữ `Ghi chú` (chị góp ý 13/12/2026)
      '.tx-op-note{display:flex;gap:6px;align-items:flex-start;font-size:12px;color:var(--z600);line-height:1.5}' +
      '.tx-op-note>i{flex-shrink:0;margin-top:1px;font-size:15px;color:var(--z400)}' +
      '.tx-op-note strong{font-weight:600;color:var(--z900)}' +
      '.tx-lv-list{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:3px;text-wrap:pretty}.tx-lv-list li{font-size:inherit;line-height:inherit;color:inherit}' +
      '.tx-mark i{font-size:13px;color:var(--z500);cursor:help}' +
      // Tooltip ma trận: nền trắng để đọc bảng, không dùng nền tối của tooltip chữ
      '.pms-tip-body.tx-mx-body{max-width:none;padding:12px 14px;background:var(--z0);color:var(--z900);border:1px solid var(--z300);border-radius:var(--r);box-shadow:var(--sh-lg)}' +
      '.pms-tip-body.tx-mx-body::after{border-top-color:var(--z300)}.pms-tip-body.tx-mx-body.below::after{border-top-color:transparent;border-bottom-color:var(--z300)}' +
      '.tx-mx-ti{display:block;margin-bottom:8px;font-size:13px;font-weight:700;color:var(--z900)}' +
      '.tx-mx-body table{border-collapse:collapse;font-size:12px}' +
      '.tx-mx-body th,.tx-mx-body td{border:1px solid var(--z200);padding:7px 12px;text-align:center;white-space:nowrap;background:var(--z0)}' +
      '.tx-mx-body th{font-size:12px;font-weight:600;color:var(--z700);background:var(--z50)}' +
      '.tx-mx-body td{min-width:74px}.tx-mx-body td strong{color:var(--z900);font-weight:600}.tx-mx-body .tx-grad-txt{font-size:12px}' +
      '.tx-mx-body .tx-mx-row{white-space:normal;max-width:124px}' +
      '.tx-mx-body td.on{background:#EDE8FF;box-shadow:inset 0 0 0 2px #7759D2}' +
      '.tx-mx-cap{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12px;font-weight:400;color:var(--z600)}' +
      '.tx-mx-cap i{width:12px;height:12px;border-radius:var(--rxs);background:#EDE8FF;box-shadow:inset 0 0 0 2px #7759D2}';
    document.head.appendChild(st);
  }
  injectCss();

  window.PMSTalentUi = { levelList: levelList, levelDef: levelDef, levelTip: levelTip, matrixTip: matrixTip, gradText: gradText, gradSelect: gradSelect, reasonHint: reasonHint, gradNote: gradNote, gradMark: gradMark };
})();
