/* ═══════════════════════════════════════════════════════════
   YER AI — AI Performance Copilot của cấp quản lý (YER-SPEC §14, §37)
   - AI Summary: bấm mới chạy, cho QLTT, LM2, HOD. M-05 mở từ cột Chức năng của lưới,
     M-06 mở từ hàng nút của màn chi tiết. Một nguồn nội dung cho cả hai màn.
   - Trợ lý viết nhận xét (`Cải thiện với AI`) đã bỏ (góp ý UT D3, 16/12/2026).
   Nội dung là mock, dựng từ chính dữ liệu của hồ sơ để hợp cảnh từng nhân viên.
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function Y() { return window.PMSYer; }
  function U() { return window.PMSUi; }
  function lg() { return window.PMSI18n ? window.PMSI18n.lang() : 'vi'; }
  function L(vi, en) { return lg() === 'en' ? en : vi; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function numText(v) { return Math.abs(v % 1) > 0 ? Number(v).toFixed(1) : String(v); }
  function plain(text) { return String(text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  // Tách câu, bỏ nhãn do trợ lý thêm ở lần trước (Kết quả:, Điểm mạnh:…) để viết lại không bị lặp nhãn
  var LABEL_RE = /^(Kết quả|Điểm mạnh|Cần cải thiện|Gợi ý phát triển|Results|Strengths|To improve|Development tip):\s*/i;
  function sentences(text) {
    return plain(text).split(/(?<=[.!?])\s+/).filter(Boolean).map(function (x) {
      var t = x.replace(LABEL_RE, '').replace(LABEL_RE, '');
      return t.charAt(0).toUpperCase() + t.slice(1);
    });
  }
  function firstSentence(text) {
    var t = sentences(text)[0] || '';
    return t.length > 170 ? t.slice(0, 167) + '…' : t;
  }
  function mascot() { return '<img class="dialog-ai-summary-mascot" src="../assets/mascot/think.png" alt=""/>'; }

  /* ── AI Summary ──────────────────────────────────────── *
     Bố cục (chốt lại 02/10/2026):
       1. Dòng `Nhân viên: Tên (domain)` tách hẳn khỏi phần nội dung.
       2. `Điểm toàn diện các cấp`: dữ liệu, không phải AI. Bốn thẻ nhỏ theo thứ tự vai, mỗi thẻ là tên vai, domain người chấm
          và điểm (cỡ chữ vừa, không nổi hơn nội dung). Ngay dưới là lưu ý về hồ sơ (nộp bổ sung, Ngày làm cuối).
       3. Khối AI (mascot): `Nhân viên tự đánh giá` và `Các cấp quản lý đánh giá`, mỗi ý là một gạch đầu dòng, không chia mục con.
          Chỉ tổng hợp nhận xét về mục tiêu công việc, mục tiêu phát triển, hành vi (giá trị cốt lõi) và toàn diện;
          không nhắc tới điểm trong phần này.
       Popup cao tối đa bằng màn hình, phần nội dung cuộn, tiêu đề và nút Đóng đứng yên. */
  function scoreCard(label, login, value) {
    return '<div class="yer-ai-sc"><div class="yer-ai-sc-who"><div class="yer-ai-sc-lbl">' + esc(label) + '</div>' +
        (login ? '<div class="yer-ai-sc-dom">(' + esc(login) + ')</div>' : '') + '</div>' +
      '<div class="yer-ai-sc-num"><div class="yer-ai-sc-val">' + (value != null ? esc(numText(value)) : '—') + '</div></div></div>';
  }

  function bullets(items) {
    return '<ul class="yer-ai-list">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  }

  // Một ý cho mỗi ô nhận xét: câu đầu của nhận xét nhóm công việc, phát triển, hành vi, rồi nhận xét toàn diện
  function commentPoints(comments, overall) {
    var c = comments || {};
    return [c.what, c.dev, c.how, overall].filter(function (t) { return plain(t); }).map(firstSentence);
  }

  function summaryHtml(p) {
    var who = Y().actors(p);
    function dom(person) { return person && person.login ? person.login : ''; }
    var selfS = p.self && p.self.overall ? p.self.overall.score : null;
    var lmS = p.lm && p.lm.overall ? p.lm.overall.score : null;
    var scores = '<div class="yer-ai-scores">' +
      scoreCard(L('Nhân viên', 'Employee'), p.emp.login, selfS) +
      scoreCard(L('QLTT', 'Line manager'), dom(Y().scorer(p, 'lm') || who.lm), lmS) +
      scoreCard(L('QL cấp 2', 'Second level'), dom(Y().scorer(p, 'lm2') || who.lm2), p.lm2 ? p.lm2.score : null) +
      scoreCard(L('HOD', 'Head of dept'), dom(Y().scorer(p, 'hod') || who.hod), p.hod ? p.hod.score : null) + '</div>';

    // Lưu ý về hồ sơ: thông tin độc lập, không phải nội dung AI
    var flags = [];
    var measure = Y().lateMeasureText(p, lg());
    // Nộp ở lần chưa có hình thức xử lý: nói số ngày trễ và lần nhắc (chốt 04/10/2026)
    if (p.lateSubmission) {
      var lateN = Y().lateDays(p.lateSubmission.at);
      flags.push({ warn: true, t: measure || (L('Nhân viên nộp Tự đánh giá trễ hạn ' + lateN + ' ngày làm việc', 'The employee submitted the self assessment ' + lateN + ' working day' + (lateN === 1 ? '' : 's') + ' late') +
        (p.lateRound ? L(' - Lần nhắc thứ ' + p.lateRound.round, ' - Reminder ' + p.lateRound.round) : '') + '.') });
    }
    // Thai sản không có lưu ý ở đây: phần Nhân viên tự đánh giá đã có một dòng (chị bỏ vì lặp, 17/12/2026)
    if (p.resignFrom && !p.resigned) flags.push({ t: L('Nhân viên có Ngày làm cuối là ', 'Last working day: ') + Y().fmt(p.resignFrom, lg()) + '.' });
    var flagHtml = flags.length ? '<div class="yer-ai-flags">' + flags.map(function (f) {
      return '<div class="yer-ai-flag' + (f.warn ? ' warn' : '') + '"><i class="bx ' + (f.warn ? 'bx-error' : 'bx-info-circle') + '"></i><span>' + esc(f.t) + '</span></div>';
    }).join('') + '</div>' : '';

    // Nhân viên tự đánh giá: nhận xét công việc, phát triển, hành vi, toàn diện
    var selfItems = p.self ? commentPoints(p.self.comments, p.self.overall && p.self.overall.comment) : [];
    // Các cấp quản lý: nhận xét của QLTT (bốn ô), rồi nhận xét toàn diện của Quản lý cấp 2, Trưởng đơn vị.
    // Điểm hệ thống tự chép không kèm nhận xét nên không có ý nào.
    var mgrItems = p.lm ? commentPoints(p.lm.comments, p.lm.overall && p.lm.overall.comment) : [];
    if (p.lm2 && plain(p.lm2.comment)) mgrItems.push(firstSentence(p.lm2.comment));
    if (p.hod && plain(p.hod.comment)) mgrItems.push(firstSentence(p.hod.comment));

    var empty = function (text) { return '<div class="yer-ai-empty">' + esc(text) + '</div>'; };
    return '<section class="yer-ai-sec"><div class="yer-ai-sec-hd">' + L('Điểm toàn diện các cấp', 'Overall ratings by level') + '</div>' +
        scores + flagHtml + '</section>' +
      '<section class="yer-ai-box"><div class="yer-ai-box-hd">' + mascot() + L('AI tổng hợp', 'AI summary') + '</div>' +
        '<div class="yer-ai-part"><div class="yer-ai-part-hd"><i class="bx bx-user"></i>' + L('Nhân viên tự đánh giá', 'Employee self assessment') + '</div>' +
          (selfItems.length ? bullets(selfItems) : empty(p.maternity
            ? L('Nhân viên nghỉ thai sản, không bắt buộc Tự đánh giá.', 'The employee is on maternity leave; the self assessment is not required.')
            : L('Nhân viên chưa tự đánh giá.', 'No self assessment yet.'))) + '</div>' +
        '<div class="yer-ai-part"><div class="yer-ai-part-hd"><i class="bx bx-user-check"></i>' + L('Các cấp quản lý đánh giá', 'Manager reviews') + '</div>' +
          (mgrItems.length ? bullets(mgrItems) : empty(L('Chưa có nhận xét của cấp quản lý.', 'No manager comments yet.'))) + '</div>' +
        '<div class="yer-ai-note">' + L('Nội dung do AI tổng hợp từ đánh giá của Nhân viên và các cấp quản lý, chỉ để tham khảo.',
          'Generated by AI from the employee and manager reviews, for reference only.') + '</div>' +
      '</section>';
  }

  // Bấm mới chạy (§14): mở popup, chạy xong mới hiện nội dung
  function openSummary(p) {
    injectCss();
    U().dialog({
      title: 'AI Summary',
      className: 'yer-ai-dlg',
      html: '<div class="yer-ai-hd"><span class="yer-ai-hd-lbl">' + L('Nhân viên:', 'Employee:') + '</span> <strong>' + esc(p.emp.name) +
          '</strong> <span class="er-login">(' + esc(p.emp.login) + ')</span></div>' +
        '<div id="yer-ai-body" class="yer-ai-body"><div class="yer-ai-loading"><i class="bx bx-loader-alt bx-spin"></i>' +
        L('Đang tổng hợp đánh giá…', 'Summarising the review…') + '</div></div>',
      buttons: [{ label: L('Đóng', 'Close'), variant: 'default' }]
    });
    setTimeout(function () {
      var body = document.getElementById('yer-ai-body');
      if (body) body.innerHTML = summaryHtml(p);
    }, 700);
  }

  /* ── CSS ─────────────────────────────────────────────── */
  function injectCss() {
    if (document.getElementById('yer-ai-css')) return;
    var st = document.createElement('style');
    st.id = 'yer-ai-css';
    st.textContent =
      // Popup AI Summary
      // Cao tối đa bằng màn hình: tiêu đề và nút Đóng đứng yên, phần nội dung cuộn (chốt 02/10/2026)
      '.yer-ai-dlg{width:min(640px,calc(100vw - 32px));max-width:none;max-height:calc(100vh - 32px);display:flex;flex-direction:column}' +
      '.yer-ai-dlg .pms-dlg-bd{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding-bottom:0}' +
      '.yer-ai-dlg .pms-dlg-tx{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}' +
      '.yer-ai-dlg .pms-dlg-ft{flex:none}' +
      '.yer-ai-hd{padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid var(--z200);font-size:13.5px;color:var(--z900)}' +
      '.yer-ai-hd-lbl{color:var(--z600)}' +
      '.dialog-ai-summary-mascot{width:20px;height:20px;object-fit:contain;flex:none}' +
      '.yer-ai-body{min-height:80px;flex:1 1 auto;overflow-y:auto;margin-right:-10px;padding:0 10px 18px 0}' +
      '.yer-ai-loading{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--z600)}' +
      '.yer-ai-loading i{font-size:16px;color:var(--brand)}' +
      '.yer-ai-sec-hd{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--z500);margin-bottom:8px}' +
      '.yer-ai-scores{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}' +
      // Thẻ điểm gọn: tên vai và domain bên trái, điểm cỡ vừa bên phải (chốt 02/10/2026)
      '.yer-ai-sc{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 9px;border:1px solid var(--z200);' +
        'border-radius:var(--rsm);background:var(--z50);min-width:0}' +
      '.yer-ai-sc-who{min-width:0}' +
      '.yer-ai-sc-lbl{font-size:11.5px;font-weight:600;color:var(--z700);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.yer-ai-sc-dom{font-size:11px;color:var(--z600);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.yer-ai-sc-num{flex:none;text-align:right}' +
      '.yer-ai-sc-val{font-size:15px;font-weight:600;color:var(--z900);line-height:1.2}' +
      '.yer-ai-flags{display:flex;flex-direction:column;gap:6px;margin-top:10px}' +
      '.yer-ai-flag{display:flex;gap:7px;align-items:flex-start;padding:8px 11px;border:1px solid var(--z200);border-radius:var(--rsm);' +
        'background:var(--z0);font-size:12.5px;line-height:1.5;color:var(--z700)}' +
      '.yer-ai-flag i{flex:none;font-size:15px;margin-top:1px;color:var(--z500)}' +
      '.yer-ai-flag.warn{background:var(--warn-bg);border-color:var(--warn-bd);color:var(--z800)}' +
      '.yer-ai-flag.warn i{color:var(--warn)}' +
      '.yer-ai-box{margin-top:16px;padding:12px 14px;border:1px solid var(--brand-ring);border-radius:var(--r);background:var(--z0)}' +
      '.yer-ai-box-hd{display:flex;align-items:center;gap:7px;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid var(--z200);' +
        'font-size:13px;font-weight:700;color:var(--z900)}' +
      '.yer-ai-part + .yer-ai-part{margin-top:14px}' +
      '.yer-ai-part-hd{display:flex;align-items:center;gap:5px;margin-bottom:6px;font-size:12.5px;font-weight:600;color:var(--brand)}' +
      '.yer-ai-part-hd i{font-size:14px}' +
      '.yer-ai-list{list-style:disc;margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px}' +
      '.yer-ai-list li{font-size:13px;line-height:1.55;color:var(--z700)}' +
      '.yer-ai-list li::marker{color:var(--z400)}' +
      '.yer-ai-empty{font-size:12.5px;color:var(--z500);font-style:italic}' +
      '.yer-ai-note{margin-top:14px;padding-top:10px;border-top:1px solid var(--z200);font-size:11.5px;color:var(--z600)}' +
      '@media(max-width:560px){.yer-ai-scores{grid-template-columns:repeat(2,minmax(0,1fr))}}';
    document.head.appendChild(st);
  }

  window.PMSYerAi = { summaryHtml: summaryHtml, openSummary: openSummary };
})();
