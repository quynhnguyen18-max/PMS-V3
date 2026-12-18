/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - TX-08: TR upload kết quả của HOD (vai HR, chị chốt 18/12/2026)
   HOD đánh giá ngoài hệ thống. Sau hạn chót bước HOD, TR member tải file kết quả lên (chờ duyệt), TR manager duyệt; duyệt xong
   kết quả mới hiện ở cột Kết quả của HOD trên TX-05, TX-06 và là kết quả cuối cùng. TR manager chỉ có thao tác Duyệt.
   Khung màn chép từ H-08 (YER): thanh phạm vi, bảng, popup tải file ba bước, popup xác nhận, popup chi tiết, thanh demo.
   Luật ở assets/talent-model.js (canUpload, trState, trUpload, trApprove). Spec: TALENT-SPEC §10.
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var T = window.PMSTalent, D = T.data;
  var KEY = 'pms.talent.tr';
  var state = { role: 'member', q: '', status: '', picked: {} };
  try { state.role = (JSON.parse(localStorage.getItem(KEY)) || {}).role || 'member'; } catch (e) { /* demo */ }
  var PREVIEW = [], FILE = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }
  function el(id) { return document.getElementById(id); }
  function now() { return T.session().date; }
  function me() { return D.tr[state.role]; }
  function at18(iso) { return '<strong>18:00 ngày ' + T.fmt(iso) + '</strong>'; }
  function person(id) {
    var m = T.manager(id) || {};
    return m.name ? '<div class="myr-manager">' + esc(m.name) + '<span class="er-login">(' + esc(m.login || '') + ')</span></div>' : '<span class="score-empty">—</span>';
  }
  function gradText(key) { return key ? '<span class="tx-grad tx-grad-' + key + '">' + esc(T.GRAD[key].label) + '</span>' : '<span class="score-empty">—</span>'; }
  // Ô kết quả: tên kết quả, dưới là Perf. và Pot. (cùng kiểu cột kết quả ở TX-05)
  function resultHtml(entry) {
    var r = T.resultOf(entry);
    if (!r || !r.grad) return '<span class="score-empty">—</span>';
    return '<div class="tx-res">' + gradText(r.grad) + '<span class="tx-tags"><span class="tx-mini">Perf. <b>' + esc(r.perf) + '</b></span>' +
      '<span class="tx-mini">Pot. <b>' + esc(T.LEVEL_LABEL[r.pot]) + '</b></span></span></div>';
  }
  function uploadEntry(up) { return up ? { perf: up.perf, pot: up.pot, gradPick: up.grad } : null; }

  /* Trạng thái của dòng theo vai đang xem: hồng là việc vai đó làm được ngay (DS §0) */
  function rowStatus(p) {
    var hs = T.stepState('hod', p.now);
    if (hs !== 'closed') return { key: 'hod', label: hs === 'open' ? 'HOD đang đánh giá' : 'Chưa tới bước HOD', tone: 'pending' };
    var s = T.trState(p);
    if (s === 'approved') return { key: 'approved', label: 'Đã duyệt', tone: 'completed' };
    var open = T.canUpload(p.now);
    if (s === 'pending') return { key: 'pending', label: 'Chờ TR duyệt', tone: state.role === 'manager' && open ? 'incomplete' : 'pending' };
    return { key: 'none', label: 'Chưa upload', tone: state.role === 'member' && open ? 'incomplete' : 'pending' };
  }
  function rows() {
    var q = state.q.trim().toLowerCase();
    return D.trainees.map(function (t) { return T.profile(t.id, now()); }).filter(function (p) {
      if (q && (p.t.name + ' ' + p.t.login).toLowerCase().indexOf(q) < 0) return false;
      return !state.status || rowStatus(p).key === state.status;
    });
  }

  function windowText() {
    var hod = T.step('hod'), pub = T.step('publish');
    return 'TR upload kết quả của HOD từ sau ' + at18(hod.to) + ' tới trước ngày công bố <strong>' + T.fmt(pub.from) + '</strong>.';
  }
  function pageNote() {
    var n = now(), hs = T.stepState('hod', n);
    var text = hs !== 'closed' ? 'HOD đánh giá ngoài hệ thống tới hết ' + at18(T.step('hod').to) + '. ' + windowText()
      : T.canUpload(n) ? (state.role === 'member' ? 'TR member tải lên kết quả HOD gửi về, kết quả ở trạng thái Chờ TR duyệt. ' : 'TR manager duyệt kết quả TR member đã tải lên; duyệt xong, kết quả hiện ở cột Kết quả của HOD và là kết quả cuối cùng. ') + windowText()
      : 'Đã qua thời gian upload, kết quả chỉ còn để xem.';
    return '<div class="tr-note"><i class="bx bx-info-circle"></i><span>' + text + '</span></div>';
  }

  function render() {
    var list = rows(), mgr = state.role === 'manager', open = T.canUpload(now());
    el('trProfileName').textContent = me().name;
    el('trProfileRole').textContent = me().role;
    el('trProfileAv').textContent = me().name.split(' ').map(function (w) { return w.charAt(0); }).slice(-2).join('').toUpperCase();
    var picked = Object.keys(state.picked).filter(function (id) { return state.picked[id]; });
    el('pageActions').innerHTML = mgr
      ? '<button class="btn btn-default" type="button" id="approveButton"><i class="bx bx-check-double"></i>Duyệt kết quả' + (picked.length ? ' (' + picked.length + ')' : '') + '</button>'
      : '<button class="btn btn-default" type="button" id="uploadButton"><i class="bx bx-upload"></i>Tải lên kết quả HOD</button>';
    el('trNote').innerHTML = pageNote();
    var pendingRows = list.filter(function (p) { return rowStatus(p).key === 'pending'; });
    var all = mgr && open && pendingRows.length && pendingRows.every(function (p) { return state.picked[p.id]; });
    // Bề rộng cột cố định: tên trainee và quản lý một dòng ở 1440, ba cột kết quả bằng nhau
    var w = (mgr ? [3] : []).concat([4, 15.5, 11.5, 11.5, 11.5, 10, 10, 10, 9.5, 6]);
    if (mgr) w[2] -= 3;
    el('tableCols').innerHTML = w.map(function (x) { return '<col style="width:' + x + '%">'; }).join('');
    el('tableHead').innerHTML = '<tr>' + (mgr ? '<th class="col-pick"><input type="checkbox" id="pickAll" aria-label="Chọn mọi dòng chờ duyệt"' +
        (all ? ' checked' : '') + (mgr && open && pendingRows.length ? '' : ' disabled') + '></th>' : '') +
      '<th class="col-no">STT</th><th>Trainee</th><th>QLTT</th><th>QL2</th><th>HOD</th>' +
      '<th class="col-score">Kết quả<br>của QLTT</th><th class="col-score">Kết quả<br>của QL2</th><th class="col-score">Kết quả HOD<br>(TR upload)</th>' +
      '<th>Trạng thái</th><th class="col-action">Chức<br>năng</th></tr>';
    el('tableBody').innerHTML = list.length ? list.map(function (p, i) {
      var st = rowStatus(p), canPick = mgr && open && st.key === 'pending';
      return '<tr>' + (mgr ? '<td class="col-pick">' + (canPick ? '<input type="checkbox" data-pick="' + p.id + '"' + (state.picked[p.id] ? ' checked' : '') +
          ' aria-label="Chọn ' + esc(p.t.name) + '">' : '') + '</td>' : '') +
        '<td class="col-no">' + (i + 1) + '</td>' +
        '<td><div class="person-line"><span class="person-name">' + esc(p.t.name) + '</span><span class="er-login">(' + esc(p.t.login) + ')</span>' +
          '<span class="tr-meta">' + esc(p.t.dept + ' - ' + p.t.pos) + '</span></div></td>' +
        '<td>' + person(p.t.lm) + '</td><td>' + person(p.t.lm2) + '</td><td>' + person(p.t.hod) + '</td>' +
        '<td class="col-score">' + resultHtml(p.lm) + '</td><td class="col-score">' + resultHtml(p.lm2) + '</td>' +
        '<td class="col-score">' + resultHtml(uploadEntry(p.hodUpload)) + '</td>' +
        '<td><span class="myr-status ' + st.tone + '">' + esc(st.label) + '</span></td>' +
        '<td class="col-action"><button class="icon-btn" type="button" data-detail="' + p.id + '" aria-label="Xem chi tiết"><i class="bx bx-show"></i>' +
          '<span class="pms-tooltip-content" role="tooltip">Xem chi tiết</span></button>' +
          (canPick ? '<button class="icon-btn accent" type="button" data-approve="' + p.id + '" aria-label="Duyệt"><i class="bx bx-check-circle"></i>' +
            '<span class="pms-tooltip-content" role="tooltip">Duyệt</span></button>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="' + (mgr ? 11 : 10) + '"><div class="empty"><i class="bx bx-search-alt"></i>Không có trainee phù hợp.</div></td></tr>';
    el('listCopy').textContent = list.length + ' trainee chương trình MoMo Talent 2026.';
    bind();
  }

  function bind() {
    var up = el('uploadButton');
    if (up) up.onclick = openUpload;
    var ap = el('approveButton');
    if (ap) ap.onclick = function () { approve(Object.keys(state.picked).filter(function (id) { return state.picked[id]; })); };
    var all = el('pickAll');
    if (all) all.onchange = function () {
      rows().forEach(function (p) { if (rowStatus(p).key === 'pending') state.picked[p.id] = all.checked; });
      render();
    };
    document.querySelectorAll('[data-pick]').forEach(function (c) { c.onchange = function () { state.picked[c.dataset.pick] = c.checked; render(); }; });
    document.querySelectorAll('[data-approve]').forEach(function (b) { b.onclick = function () { approve([b.dataset.approve]); }; });
    document.querySelectorAll('[data-detail]').forEach(function (b) { b.onclick = function () { openDetail(b.dataset.detail); }; });
  }

  /* ── Tải lên (TR member) ── */
  function openOverlay(id) { el(id).classList.add('open'); }
  function closeOverlay(id) { el(id).classList.remove('open'); }
  function outOfWindow() {
    var n = now();
    info('Chưa tải lên được', n <= T.step('hod').to
      ? 'HOD đang đánh giá ngoài hệ thống tới hết ' + at18(T.step('hod').to) + '. ' + windowText()
      : 'Đã qua thời gian upload. ' + windowText());
  }
  function openUpload() {
    if (!T.canUpload(now())) { outOfWindow(); return; }
    FILE = null;
    el('scoreFile').value = '';
    el('fileSelected').classList.remove('show');
    el('fileError').classList.remove('show');
    openOverlay('uploadOverlay');
  }
  function selectFile(input) {
    var f = input.files && input.files[0];
    if (f && !/\.(xlsx|xls)$/i.test(f.name)) { FILE = null; el('fileError').textContent = 'Chỉ chấp nhận file Excel có định dạng .xlsx hoặc .xls.'; el('fileError').classList.add('show'); return; }
    FILE = f || null;
    el('fileName').textContent = f ? f.name : '';
    el('fileSelected').classList.toggle('show', !!f);
    el('fileError').classList.remove('show');
  }
  function downloadTemplate() {
    var heads = ['Domain trainee', 'Họ tên', 'HOD', 'Overall Performance (1-5)', 'Overall Potential (High/Mid/Low)', 'Kết quả tốt nghiệp (Pass - Grade 1/Pass - Grade 2/Not pass)', 'Nhận xét chung của HOD (không bắt buộc)'];
    var body = D.trainees.map(function (t) {
      var h = T.manager(t.hod) || {};
      return '<tr><td>' + esc(t.login) + '</td><td>' + esc(t.name) + '</td><td>' + esc(h.login || '') + '</td><td></td><td></td><td></td><td></td></tr>';
    }).join('');
    var html = '<html><meta charset="utf-8"><table><tr>' + heads.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' + body + '</table></html>';
    var url = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }));
    var a = document.createElement('a'); a.href = url; a.download = 'MoMoTalent2026_KetQuaHOD_Mau.xls'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  // Demo: nội dung file là bộ kết quả mẫu PMS_TALENT.trFile, chỉ lấy trainee chưa được duyệt
  function showPreview() {
    if (!FILE) { el('fileError').textContent = 'Vui lòng chọn tệp kết quả HOD.'; el('fileError').classList.add('show'); return; }
    PREVIEW = Object.keys(D.trFile).map(function (tid) {
      var p = T.profile(tid, now()), r = D.trFile[tid];
      if (!p || p.hod) return null;
      return Object.assign({ tid: tid, p: p, replaced: !!p.hodUpload, result: T.resultOf({ perf: r.perf, pot: r.pot, gradPick: r.grad }) }, r);
    }).filter(Boolean);
    var replaced = PREVIEW.filter(function (x) { return x.replaced; }).length;
    var diff = PREVIEW.filter(function (x) { return x.result.manual; }).length;
    el('confirmBody').innerHTML = '<div class="confirm-info"><i class="bx bx-info-circle"></i><ul class="confirm-info-list">' +
        '<li><strong>' + PREVIEW.length + ' trainee</strong> sẽ có kết quả HOD ở trạng thái <strong>Chờ TR duyệt</strong>.</li>' +
        (replaced ? '<li><strong>' + replaced + ' trainee</strong> đã có kết quả chờ duyệt, kết quả cũ sẽ được <strong>ghi đè</strong>.</li>' : '') +
        (diff ? '<li><strong>' + diff + ' trainee</strong> có kết quả khác ma trận, kết quả theo ma trận ghi ở dòng đó.</li>' : '') + '</ul></div>' +
      '<div class="preview-table-wrap"><table class="preview-table"><colgroup><col style="width:24%"><col style="width:9%"><col style="width:9%"><col style="width:22%"><col style="width:36%"></colgroup>' +
        '<thead><tr><th>Trainee</th><th>Perf.</th><th>Pot.</th><th>Kết quả tốt nghiệp</th><th>Nhận xét chung của HOD</th></tr></thead><tbody>' +
        PREVIEW.map(function (x) {
          return '<tr><td><strong>' + esc(x.p.t.name) + '</strong><div class="er-login">(' + esc(x.p.t.login) + ')</div></td><td><strong>' + esc(x.perf) + '</strong></td>' +
            '<td><strong>' + esc(T.LEVEL_LABEL[x.pot]) + '</strong></td><td>' + gradText(x.grad) +
            (x.result.manual ? '<div class="tr-diff">Theo ma trận: ' + esc(T.GRAD[x.result.auto].label) + '</div>' : '') + '</td>' +
            '<td>' + (x.comment ? esc(x.comment) : '<span class="score-empty">—</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    closeOverlay('uploadOverlay');
    openOverlay('confirmOverlay');
  }
  function applyUpload() {
    var done = T.trUpload(PREVIEW.map(function (x) { return { tid: x.tid, perf: x.perf, pot: x.pot, grad: x.grad, comment: x.comment }; }), now(), me().login);
    closeOverlay('confirmOverlay');
    render();
    toast('Đã tải lên kết quả HOD của ' + done.length + ' trainee, chờ TR duyệt.');
  }

  /* ── Duyệt (TR manager), chỉ có thao tác Duyệt ── */
  function approve(ids) {
    if (!T.canUpload(now())) { outOfWindow(); return; }
    if (!ids.length) { toast('Chọn trainee có trạng thái Chờ TR duyệt để duyệt.'); return; }
    var names = ids.map(function (id) { return T.trainee(id).name; });
    el('approveBody').innerHTML = '<ul class="confirm-info-list tr-list">' +
      '<li>Duyệt kết quả HOD của <strong>' + (ids.length === 1 ? esc(names[0]) : ids.length + ' trainee') + '</strong>.</li>' +
      '<li>Sau khi duyệt, kết quả hiện ở cột Kết quả của HOD trên màn của Quản lý và là kết quả cuối cùng.</li></ul>';
    el('approveApply').onclick = function () {
      var done = T.trApprove(ids, now(), me().login);
      done.forEach(function (id) { delete state.picked[id]; });
      closeOverlay('approveOverlay');
      render();
      toast('Đã duyệt kết quả HOD của ' + done.length + ' trainee.');
    };
    openOverlay('approveOverlay');
  }

  /* ── Chi tiết một trainee ── */
  function card(label, who, entry, extra) {
    return '<div class="detail-score-card"><div class="detail-score-label">' + esc(label) + (who ? ' <span class="detail-score-domain">(' + esc(who) + ')</span>' : '') + '</div>' +
      resultHtml(entry) + (extra || '') + '</div>';
  }
  function openDetail(id) {
    var p = T.profile(id, now()), up = p.hodUpload;
    var hodWho = (T.manager(p.t.hod) || {}).login;
    var src = up ? '<div class="detail-score-source">Tải lên ' + T.fmt(up.at) + ' (' + esc(up.by) + ')' +
      (up.approvedAt && up.approvedAt <= p.now ? '<br>Duyệt ' + T.fmt(up.approvedAt) + ' (' + esc(up.approvedBy) + ')' : '<br>Chờ TR duyệt') + '</div>' : '';
    el('detailTitle').textContent = 'Kết quả đánh giá cuối kỳ của ' + p.t.name + ' (' + p.t.login + ')';
    el('detailBody').innerHTML = '<div class="detail-score-grid">' +
        card('Kết quả của QLTT', (T.manager(p.t.lm) || {}).login, p.lm) + card('Kết quả của QL2', (T.manager(p.t.lm2) || {}).login, p.lm2) +
        card('Kết quả HOD (TR upload)', hodWho, uploadEntry(up), src) + '</div>' +
      '<div class="tr-cmt"><div class="flbl">Nhận xét chung của HOD</div><p>' + (up && up.comment ? esc(up.comment) : '<span class="score-empty">—</span>') + '</p></div>';
    openOverlay('detailOverlay');
  }

  function info(title, html) {
    el('infoTitle').textContent = title;
    el('infoBody').innerHTML = '<p class="tr-info">' + html + '</p>';
    openOverlay('infoOverlay');
  }
  function toast(msg) {
    var t = el('toast');
    el('toastText').textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }

  /* ── Thanh demo: vai TR và ngày hệ thống (dùng chung ngày với TX-05, TX-06) ── */
  var DATES = [
    { d: '2027-03-09', vi: '09/03 - HOD đang đánh giá ngoài hệ thống' },
    { d: '2027-03-13', vi: '13/03 - Trong thời gian TR upload' },
    { d: '2027-03-16', vi: '16/03 - Đã công bố kết quả' }
  ];
  function initDemo() {
    var role = el('trDemoRole'), date = el('trDemoDate');
    role.innerHTML = ['member', 'manager'].map(function (k) {
      return '<option value="' + k + '"' + (state.role === k ? ' selected' : '') + '>' + esc(D.tr[k].name + ' (' + D.tr[k].login + ') - ' + D.tr[k].role) + '</option>';
    }).join('');
    var cur = now();
    if (!DATES.some(function (x) { return x.d === cur; })) DATES.unshift({ d: cur, vi: T.fmt(cur) + ' - ngày đang chọn ở TX-05' });
    date.innerHTML = DATES.map(function (x) { return '<option value="' + x.d + '"' + (x.d === cur ? ' selected' : '') + '>' + esc(x.vi) + '</option>'; }).join('');
    role.onchange = function () { state.role = role.value; state.picked = {}; localStorage.setItem(KEY, JSON.stringify({ role: state.role })); render(); };
    date.onchange = function () { T.setSession({ date: date.value, scenario: null }); state.picked = {}; render(); };
    el('trDemoReset').onclick = function () { T.resetAll(); state.picked = {}; render(); toast('Đã đặt lại dữ liệu demo.'); };
    var bar = el('pms-demo'), pill = el('pms-demo-pill');
    function show(on) {
      bar.classList.toggle('hidden', !on); pill.classList.toggle('show', !on);
      document.body.style.paddingBottom = on ? (bar.offsetHeight + 16) + 'px' : '';
    }
    el('trDemoHide').onclick = function () { show(false); };
    pill.onclick = function () { show(true); };
    document.addEventListener('keydown', function (e) { if ((e.key === 'd' || e.key === 'D') && !/input|select|textarea/i.test(e.target.tagName)) show(bar.classList.contains('hidden')); });
    show(true);
  }

  function boot() {
    el('listSearch').oninput = function () { state.q = this.value; render(); };
    el('statusFilter').onchange = function () { state.status = this.value; render(); };
    el('scoreFile').onchange = function () { selectFile(this); };
    el('fileRemove').onclick = function () { FILE = null; el('scoreFile').value = ''; el('fileSelected').classList.remove('show'); };
    el('templateButton').onclick = downloadTemplate;
    el('previewButton').onclick = showPreview;
    el('applyButton').onclick = applyUpload;
    el('backButton').onclick = function () { closeOverlay('confirmOverlay'); openOverlay('uploadOverlay'); };
    document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { closeOverlay(b.dataset.close); }; });
    document.querySelectorAll('.overlay').forEach(function (o) { o.addEventListener('click', function (e) { if (e.target === o) closeOverlay(o.id); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('.overlay.open').forEach(function (o) { closeOverlay(o.id); }); });
    initDemo();
    render();
  }
  window.PMSTalentTr = { render: render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
