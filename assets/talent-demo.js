/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - thanh demo của TX-05, TX-06 (KHÔNG thuộc UI thật, ngoài phạm vi DS như yer-demo.js)
   Chép cách của yer-demo.js (chị duyệt 13/12/2026), thanh demo đi theo màn:
   1. TX-05 (như M-05): Người đăng nhập (chia nhóm theo vai, mỗi dòng ghi trainee của người đó), Ngày hệ thống (thanh kéo),
      Giai đoạn (bấm để nhảy tới giữa bước), dòng đếm trạng thái ở ngày đang xem. Không có tình huống.
   2. TX-06 (như M-06): Tình huống của màn chi tiết, nhóm Trước / Trong / Sau bước của vai, ◀ ▶, bộ đếm, dấu ✓ đã xem,
      dòng Cần xem và Đăng nhập. Chọn tình huống vẫn ở TX-06. Chuyển tình huống giữ dữ liệu đã nhập;
      `Làm lại tình huống` xóa thao tác trên trainee đang xem, `Đặt lại tất cả` xóa mọi thao tác.
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var T = window.PMSTalent;
  if (!T) return;
  if (new URLSearchParams(location.search).get('embed') === '1') return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  var D = T.data;
  var SC = D.scenarios || [];
  var SUB = D.subgroups || [];
  var OPEN_KEY = 'pms.talent.demo.open';
  var SEEN_KEY = 'pms.talent.demo.seen';
  var GROUP = { lm: 'Quản lý trực tiếp (QLTT)', lm2: 'Quản lý cấp 2 (QL2)', hod: 'HOD' };
  var STEP = { self: 'Trainee tự đánh giá', lm: 'QLTT đánh giá', lm2: 'QL2 đánh giá', hod: 'HOD đánh giá', publish: 'Công bố kết quả' };
  var detail = location.pathname.indexOf('/TX-06/') >= 0;

  // Cùng bộ CSS với #pms-demo của yer-demo.js
  var CSS = [
    '#tx-demo{position:fixed;left:0;right:0;bottom:0;z-index:900;background:var(--z900);color:#fff;',
    'font-family:"Public Sans",sans-serif;font-size:12px;box-shadow:0 -4px 16px rgba(0,0,0,.18)}',
    '#tx-demo[hidden]{display:none}',
    '#tx-demo .dm-row{display:flex;align-items:center;gap:14px;padding:8px 16px;flex-wrap:wrap}',
    '#tx-demo .dm-row + .dm-row{border-top:1px solid rgba(255,255,255,.08)}',
    '#tx-demo .dm-tag{display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.12);',
    'padding:3px 9px;border-radius:50px;font-size:10.5px;font-weight:700;letter-spacing:.4px;text-transform:uppercase}',
    '#tx-demo label{display:inline-flex;align-items:center;gap:6px;color:rgba(255,255,255,.62);font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.4px}',
    '#tx-demo select{background:rgba(255,255,255,.10);color:#fff;border:1px solid rgba(255,255,255,.18);',
    'border-radius:6px;padding:4px 8px;font-size:12px;font-family:inherit;max-width:520px;text-transform:none;letter-spacing:0;font-weight:400}',
    '#tx-demo select option,#tx-demo select optgroup{color:#18181b}',
    '#tx-demo #tx-dm-persona{max-width:640px}#tx-demo #tx-dm-sc{max-width:380px}',
    '#tx-demo .dm-date{font-variant-numeric:tabular-nums;font-weight:700;font-size:13px;min-width:86px;text-align:center}',
    '#tx-demo input[type=range]{width:210px;accent-color:#ff2e93}',
    '#tx-demo button{background:rgba(255,255,255,.10);color:#fff;border:1px solid rgba(255,255,255,.18);',
    'border-radius:6px;padding:4px 10px;font-size:11.5px;font-weight:600;font-family:inherit;cursor:pointer;transition:all .12s ease}',
    '#tx-demo button:hover{background:rgba(255,255,255,.2)}',
    '#tx-demo button:disabled{opacity:.35;cursor:not-allowed}',
    '#tx-demo .dm-steps{display:flex;gap:4px;flex-wrap:wrap}',
    '#tx-demo .dm-step{padding:3px 9px;border-radius:50px;font-size:11px;font-weight:600;',
    'background:rgba(255,255,255,.07);border:1px solid transparent;color:rgba(255,255,255,.6);cursor:pointer}',
    '#tx-demo .dm-step:hover{background:rgba(255,255,255,.16);color:#fff}',
    '#tx-demo .dm-step.on{background:#ff2e93;border-color:#ff2e93;color:#fff}',
    '#tx-demo .dm-step.past{color:rgba(255,255,255,.82)}',
    '#tx-demo .dm-spacer{flex:1}',
    '#tx-demo .dm-count{font-variant-numeric:tabular-nums;font-weight:700;color:rgba(255,255,255,.78)}',
    '#tx-demo .dm-seen{font-variant-numeric:tabular-nums;color:rgba(255,255,255,.62)}',
    '#tx-demo .dm-hint{padding:6px 16px 8px;color:rgba(255,255,255,.78);font-size:12px;line-height:1.45}',
    '#tx-demo .dm-hint strong{color:#fff;font-weight:700;margin-right:4px}',
    '#tx-demo .dm-quiet{background:transparent;border-color:transparent;color:rgba(255,255,255,.6)}',
    '#tx-demo-pill{position:fixed;right:16px;bottom:16px;z-index:900;background:var(--z900);color:#fff;',
    'border:0;border-radius:50px;padding:7px 14px;font-family:"Public Sans",sans-serif;font-size:11.5px;font-weight:700;',
    'cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.22);display:inline-flex;align-items:center;gap:6px}',
    '#tx-demo-pill[hidden]{display:none}'
  ].join('');

  /* ── dùng chung ───────────────────────────────────────── */
  function seenList() {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || []; } catch (e) { return []; }
  }
  function markSeen(id) {
    var l = seenList();
    if (l.indexOf(id) < 0) { l.push(id); try { localStorage.setItem(SEEN_KEY, JSON.stringify(l)); } catch (e) { /* bỏ qua */ } }
  }
  function clearSeen() { try { localStorage.removeItem(SEEN_KEY); } catch (e) { /* bỏ qua */ } }
  function byId(id) { return SC.filter(function (s) { return s.id === id; })[0] || null; }
  function roleOf(sc) { return sc.sub.split('-')[0]; }
  // `QL2 của Nguyễn Trần Ngân Hà, Nguyễn Hoàng Sơn` cho từng vai của người đăng nhập
  function relationText(id) {
    return T.ROLES.map(function (r) {
      var names = D.trainees.filter(function (t) { return t[r] === id; }).map(function (t) { return t.name; });
      return names.length ? T.ROLE_SHORT[r] + ' của ' + names.join(', ') : '';
    }).filter(Boolean).join('; ');
  }
  function day(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5; }
  function iso(d) { return new Date(d * 864e5).toISOString().slice(0, 10); }

  /* ── 1. TX-05: người đăng nhập, ngày, giai đoạn ───────── */
  function listBar(ses) {
    var personas = T.ROLES.map(function (r) {
      var ids = D.personas.filter(function (id) { return T.rolesOf(id)[r]; });
      if (!ids.length) return '';
      return '<optgroup label="' + esc(GROUP[r]) + '">' + ids.map(function (id) {
        return '<option value="' + esc(id) + '"' + (id === ses.persona ? ' selected' : '') + '>' +
          esc(T.personText(id) + ' - ' + relationText(id)) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    var lo = day(D.demoRange.from), hi = day(D.demoRange.to);
    var steps = D.steps.map(function (st) {
      var state = T.stepState(st.key, ses.date);
      return '<span class="dm-step' + (state === 'open' ? ' on' : state === 'closed' ? ' past' : '') + '" data-step="' + st.key +
        '" title="' + T.fmt(st.from) + ' - ' + T.fmt(st.to) + '">' + esc(STEP[st.key]) + '</span>';
    }).join('');
    // Đếm trạng thái của danh sách ở ngày đang xem, cùng nhãn với cột Trạng thái (như M-05)
    var count = {}, order = [];
    T.ROLES.forEach(function (r) {
      T.roster(ses.persona, r, ses.date).forEach(function (p) {
        var l = T.status(p).label;
        if (!l) return;
        if (!count[l]) { count[l] = 0; order.push(l); }
        count[l]++;
      });
    });
    return '<div class="dm-row"><span class="dm-tag"><i class="bx bx-slider-alt"></i> Chế độ demo</span>' +
        '<label>Người đăng nhập <select id="tx-dm-persona">' + personas + '</select></label>' +
        '<div class="dm-spacer"></div>' +
        '<button type="button" id="tx-dm-reset" class="dm-quiet">Đặt lại tất cả</button>' +
        '<button type="button" id="tx-dm-hide"><i class="bx bx-chevron-down"></i> Ẩn (D)</button></div>' +
      '<div class="dm-row"><label>Ngày hệ thống</label>' +
        '<input type="range" id="tx-dm-date" min="0" max="' + (hi - lo) + '" value="' + Math.max(0, Math.min(hi - lo, day(ses.date) - lo)) + '">' +
        '<span class="dm-date" id="tx-dm-date-lbl">' + T.fmt(ses.date) + '</span>' +
        '<label>Giai đoạn</label><div class="dm-steps">' + steps + '</div></div>' +
      (order.length ? '<div class="dm-hint"><strong>Trạng thái ở ngày này:</strong>' +
        esc(order.map(function (l) { return l + ' (' + count[l] + ')'; }).join(' - ')) + '</div>' : '');
  }
  function bindList(bar) {
    var lo = day(D.demoRange.from);
    bar.querySelector('#tx-dm-persona').addEventListener('change', function () {
      T.setSession({ persona: this.value, scenario: null });
      location.reload();
    });
    var range = bar.querySelector('#tx-dm-date');
    range.addEventListener('input', function () { bar.querySelector('#tx-dm-date-lbl').textContent = T.fmt(iso(lo + +range.value)); });
    range.addEventListener('change', function () { T.setSession({ date: iso(lo + +range.value), scenario: null }); location.reload(); });
    bar.querySelectorAll('.dm-step').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var st = T.step(chip.dataset.step);
        T.setSession({ date: iso(Math.round((day(st.from) + day(st.to)) / 2)), scenario: null });
        location.reload();
      });
    });
    bar.querySelector('#tx-dm-reset').addEventListener('click', function () { T.resetAll(); location.reload(); });
  }

  /* ── 2. TX-06: tình huống của màn chi tiết ────────────── */
  // Tình huống đang hiện đúng trên màn: cùng trainee, người đăng nhập và ngày
  function currentScenario(ses) {
    var sc = byId(ses.scenario);
    var emp = new URLSearchParams(location.search).get('emp');
    return sc && sc.emp === emp && sc.persona === ses.persona && sc.date === ses.date ? sc : null;
  }
  function ordered() {
    var subs = SUB.map(function (x) { return x.id; });
    return SC.slice().sort(function (a, b) { return subs.indexOf(a.sub) - subs.indexOf(b.sub) || SC.indexOf(a) - SC.indexOf(b); });
  }
  function detailBar(ses) {
    var list = ordered();
    var cur = currentScenario(ses);
    if (cur) markSeen(cur.id);
    var seen = seenList();
    var pos = cur ? list.indexOf(cur) : -1;
    var opts = cur ? '' : '<option value="" selected disabled>Chọn tình huống</option>';
    list.forEach(function (sc, i) {
      var prev = list[i - 1];
      if (!prev || prev.sub !== sc.sub) {
        var sb = SUB.filter(function (x) { return x.id === sc.sub; })[0];
        opts += (prev ? '</optgroup>' : '') + '<optgroup label="' + esc(sb ? sb.vi : '') + '">';
      }
      var t = T.trainee(sc.emp);
      opts += '<option value="' + esc(sc.id) + '"' + (cur === sc ? ' selected' : '') + '>' + (seen.indexOf(sc.id) >= 0 ? '✓ ' : '') +
        esc(sc.id + ' - ' + sc.vi + ' (' + (t ? t.name : sc.emp) + ')') + '</option>';
    });
    if (list.length) opts += '</optgroup>';
    var emp = T.trainee(new URLSearchParams(location.search).get('emp'));
    var rel = emp ? T.relation(ses.persona, emp) : null;
    var who = T.personText(ses.persona) + (rel && emp ? ' - ' + T.ROLE_NAME[rel] + ' của ' + emp.name : '');
    return '<div class="dm-row"><span class="dm-tag"><i class="bx bx-slider-alt"></i> Chế độ demo</span>' +
        '<button type="button" id="tx-dm-prev" aria-label="Tình huống trước"' + (pos <= 0 ? ' disabled' : '') + '><i class="bx bx-chevron-left"></i></button>' +
        '<label>Tình huống <select id="tx-dm-sc">' + opts + '</select></label>' +
        '<button type="button" id="tx-dm-next" aria-label="Tình huống tiếp theo"' + (pos >= list.length - 1 ? ' disabled' : '') + '><i class="bx bx-chevron-right"></i></button>' +
        '<span class="dm-count">' + (pos >= 0 ? (pos + 1) + '/' + list.length : '') + '</span>' +
        '<span class="dm-seen">Đã xem ' + list.filter(function (x) { return seen.indexOf(x.id) >= 0; }).length + '</span>' +
        '<button type="button" id="tx-dm-seen-clear" class="dm-quiet" title="Xóa dấu đã xem để review lại từ đầu">Xóa dấu đã xem</button>' +
        '<span class="dm-date">' + T.fmt(ses.date) + '</span>' +
        '<div class="dm-spacer"></div>' +
        (emp ? '<button type="button" id="tx-dm-reset-one" title="Xóa các thao tác đã làm trên trainee này"><i class="bx bx-revision"></i> Làm lại tình huống</button>' : '') +
        '<button type="button" id="tx-dm-reset" class="dm-quiet">Đặt lại tất cả</button>' +
        '<button type="button" id="tx-dm-hide"><i class="bx bx-chevron-down"></i> Ẩn (D)</button></div>' +
      '<div class="dm-hint">' + (cur ? '<div><strong>Cần xem:</strong>' + esc(cur.check) + '</div>' : '') +
        '<div><strong>Đăng nhập:</strong>' + esc(who) + '</div></div>';
  }
  function goScenario(sc) {
    if (!sc) return;
    T.setSession({ persona: sc.persona, date: sc.date, scenario: sc.id });
    location.href = '../TX-06/index.html?emp=' + encodeURIComponent(sc.emp) + '&role=' + roleOf(sc);
  }
  function bindDetail(bar, ses) {
    var list = ordered();
    var cur = currentScenario(ses);
    var pos = cur ? list.indexOf(cur) : -1;
    bar.querySelector('#tx-dm-prev').addEventListener('click', function () { goScenario(list[pos - 1]); });
    bar.querySelector('#tx-dm-next').addEventListener('click', function () { goScenario(list[pos + 1]); });
    bar.querySelector('#tx-dm-sc').addEventListener('change', function () { goScenario(byId(this.value)); });
    bar.querySelector('#tx-dm-seen-clear').addEventListener('click', function () { clearSeen(); location.reload(); });
    var one = bar.querySelector('#tx-dm-reset-one');
    if (one) one.addEventListener('click', function () {
      T.resetTrainee(new URLSearchParams(location.search).get('emp'));
      location.reload();
    });
    bar.querySelector('#tx-dm-reset').addEventListener('click', function () { T.resetAll(); location.reload(); });
  }

  function mount() {
    var ses = T.session();
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    var bar = document.createElement('div');
    bar.id = 'tx-demo';
    bar.innerHTML = detail ? detailBar(ses) : listBar(ses);
    var pill = document.createElement('button');
    pill.id = 'tx-demo-pill';
    pill.type = 'button';
    pill.innerHTML = '<i class="bx bx-slider-alt"></i> Demo';
    document.body.appendChild(bar);
    document.body.appendChild(pill);

    function pad() { document.body.style.paddingBottom = bar.hidden ? '' : bar.offsetHeight + 'px'; }
    function show(open) {
      bar.hidden = !open;
      pill.hidden = open;
      try { sessionStorage.setItem(OPEN_KEY, open ? '1' : '0'); } catch (e) { /* bỏ qua */ }
      pad();
      window.dispatchEvent(new Event('resize'));
    }
    var open = true;
    try { open = sessionStorage.getItem(OPEN_KEY) !== '0'; } catch (e) { /* bỏ qua */ }
    show(open);
    window.addEventListener('resize', pad);
    pill.addEventListener('click', function () { show(true); });
    bar.querySelector('#tx-dm-hide').addEventListener('click', function () { show(false); });
    // Phím D bật tắt thanh demo như YER (bỏ qua khi đang gõ)
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(tag) && !(e.target && e.target.isContentEditable)) {
        show(bar.hidden);
      }
    });
    if (detail) bindDetail(bar, ses); else bindList(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
