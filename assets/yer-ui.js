/* ═══════════════════════════════════════════════════════════
   YER UI — component dùng chung cho mọi màn Đánh giá cuối năm
   1. PMSUi.rating   — Enh 10 / ENH-E13: ô chọn điểm kiểu MYR + tên mức + định nghĩa mức
   2. PMSUi.tabs     — Enh 11 / ENH-E14: tab chu kỳ có trạng thái, hover, disabled
   3. PMSUi.dirty    — Enh 12 / ENH-E15: cảnh báo dữ liệu chưa lưu khi rời màn
   4. PMSUi.procMenu — nút Tiến trình đánh giá mở popover các bước (thay dải quy trình từ 08/10/2026)
   5. PMSUi.tour     — ENH-E14: tourguide có spotlight, nhớ đã xem theo vai
   6. PMSUi.dialog / PMSUi.toast — primitive dùng chung
   Spec: YER-SPEC.md muc 4, 18, 34, 35, 36
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function t(key) { return window.PMSI18n ? window.PMSI18n.t(key) : key; }
  function lang() { return window.PMSI18n ? window.PMSI18n.lang() : 'vi'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function scale() { return window.PMS_RATING_SCALE || []; }
  function levelName(v) {
    var s = scale().filter(function (x) { return x.v === Math.floor(v); })[0];
    if (!s) return '';
    return lang() === 'en' ? s.en : s.vi;
  }
  function fullLabel(v) {
    if (v == null) return '';
    var isHalf = Math.abs(v % 1) > 0;
    if (!isHalf) return v + ' - ' + levelName(v);
    return v + ' - ' + (window.PMSYer ? window.PMSYer.scoreLabel(v, lang()) : '');
  }
  function definition(v) {
    return window.PMSYer ? window.PMSYer.scoreDefinition(v, lang()) : '';
  }
  // Định nghĩa dạng HTML: phần tham chiếu tới mức điểm được in đậm
  function definitionHtml(v) {
    return window.PMSYer && window.PMSYer.scoreDefinitionHtml
      ? window.PMSYer.scoreDefinitionHtml(v, lang())
      : esc(definition(v));
  }

  /* ═══ CSS ═══════════════════════════════════════════════ */
  var CSS = [
    /* ── rating selector (ENH-E13) ──
       Giữ nguyên ô <select> của Mid-Year Review trong E-01 (.sc-select cho điểm
       từng mục tiêu, .op-select cho điểm toàn diện) để hai kỳ nhìn như nhau.
       Phần thêm của kỳ cuối năm chỉ gồm TÊN MỨC và ĐỊNH NGHĨA MỨC. */
    '.rt-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    /* Ô định nghĩa mức điểm (Ý nghĩa thang điểm): màu xám ở mọi màn (chị chốt lại 07/10/2026), viền đơn, không vạch màu
       bên trái. Đây là thông tin giải thích chứ không phải trạng thái, nên không đổi màu theo điểm. */
    '.rt-def{margin-top:10px;padding:11px 14px 12px;border:1px solid var(--z200);border-radius:var(--rsm);',
    'background:var(--z50);font-size:12.5px;color:var(--z700);line-height:1.6}',
    '.rt-def-hd{display:flex;align-items:center;gap:5px;margin-bottom:6px;',
    'font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--z600)}',
    '.rt-def-hd i{font-size:14px}',
    '.rt-def p + p{margin-top:7px}',
    '.rt-def strong,.pms-tip-body strong{font-weight:600}',
    '.rt-def strong{color:var(--z900)}',
    '.pms-tip-body strong{color:var(--z0)}',
    '.rt-empty{font-size:12.5px;color:var(--z500)}',
    /* Ô chưa chọn điểm: nới rộng cho vừa chữ gợi ý, chữ thường và nhạt hơn điểm đã chọn */
    '.sc-select.rt-unset,.op-select.rt-unset{width:auto;min-width:112px;font-weight:500;font-size:12px;color:var(--z600);text-align:left}',
    '.rt-unset option{color:var(--z900);font-weight:600}',
    /* Chị chốt 04/10/2026: chữ trong ô chọn điểm căn trái ở mọi trạng thái (chưa chọn, đã chọn, mở lại danh sách) */
    '[data-rt] .sc-select,[data-rt] .op-select{text-align:left;text-align-last:left}',
    /* Tên mức luôn một dòng; không đủ chỗ thì cả nhãn xuống dòng (rt-line flex-wrap). Tên mức in đậm, phần nối giữ chữ thường */
    /* Tên mức CHỈ một dòng (chị chốt 04/10/2026): chip không co, không vỡ chữ; không đủ chỗ thì cả chip xuống dòng */
    '[data-rt] .sc-lbl.show{flex-shrink:0;white-space:nowrap}',
    /* Dòng `Điểm toàn diện:` (E-05, M-06): điểm, ô chọn, tên mức là các phần tử ngang hàng của dòng, nên khi xuống dòng
       tên mức bắt đầu từ mép trái ô và có đủ bề rộng của ô, không bị ép sau chữ `Điểm toàn diện:` */
    '.op-score-row [data-rt],.op-score-row [data-rt]>.rt-line{display:contents}',
    '[data-rt] .sc-lbl strong{font-weight:700}',
    '.rt-tagline{display:inline-flex;align-items:center;gap:6px;max-width:100%;min-width:0;flex-shrink:0}',
    '.rt-i{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;',
    'border:1px solid var(--z300);color:var(--z500);font-size:11px;cursor:help;background:var(--z0);flex:none}',
    '.rt-i:hover,.rt-i:focus-visible{border-color:var(--brand);color:var(--brand);outline:none}',
    /* ô chỉ xem: dùng lại .ql-val / .ql-dash của E-01 nên không khai báo thêm */
    /* tooltip dùng chung */
    '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;',
    'clip:rect(0,0,0,0);white-space:nowrap;border:0}',
    /* Tooltip nằm position:fixed, vị trí do placeTip() tính theo nút: khung chứa có overflow:hidden (thẻ Đánh giá
       toàn diện, bảng) cũng không cắt mất tooltip; thiếu chỗ phía trên thì lật xuống dưới (sửa 02/10/2026). */
    '.pms-tip{position:relative;display:inline-flex}',
    '.pms-tip-body{position:fixed;left:0;top:0;z-index:1600;',
    'background:var(--z900);color:var(--z0);font-size:12px;font-weight:500;line-height:1.5;padding:8px 11px;border-radius:var(--rsm);',
    'width:max-content;max-width:320px;text-align:left;white-space:normal;text-transform:none;letter-spacing:0;',
    'box-shadow:var(--sh-md);opacity:0;visibility:hidden;transition:opacity .12s ease;pointer-events:none}',
    // .clamp: chữ bị cắt bớt (`…`) thì rê chuột mới hiện đủ; placeTip() gắn .cut khi thật sự bị cắt
    '.pms-tip.clamp:not(.cut) .pms-tip-body{display:none}',
    '.pms-tip-body p{margin:0}',
    '.pms-tip-body p + p{margin-top:6px}',
    '.pms-tip:hover .pms-tip-body,.pms-tip:focus-within .pms-tip-body{opacity:1;visibility:visible}',
    '.pms-tip-body::after{content:"";position:absolute;top:100%;left:var(--tip-x,50%);transform:translateX(-50%);',
    'border:5px solid transparent;border-top-color:var(--z900)}',
    '.pms-tip-body.below::after{top:auto;bottom:100%;border-top-color:transparent;border-bottom-color:var(--z900)}',

    /* ── tabs chu kỳ ── */
    '.yt{display:flex;gap:6px;border-bottom:2px solid var(--z200);margin-bottom:16px;overflow-x:auto}',
    '.yt-btn{display:flex;flex-direction:column;gap:2px;align-items:flex-start;padding:8px 15px;margin-bottom:-2px;',
    'background:var(--z0);border:1px solid var(--z300);border-radius:var(--rsm) var(--rsm) 0 0;cursor:pointer;',
    'transition:all .12s ease;font-family:inherit;white-space:nowrap;position:relative}',
    '.yt-name{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:500;color:var(--z600)}',
    '.yt-name i{font-size:15px}',
    '.yt-state{font-size:11px;font-weight:600;letter-spacing:.2px;color:var(--z500)}',
    '.yt-btn:not(.on):not(.off):hover{background:var(--z100);border-color:var(--z400)}',
    /* ENH-E14: tab bấm được phải nhận ra bằng nhiều tín hiệu, không chỉ bằng màu */
    '.yt-btn:not(.on):not(.off):hover .yt-name{color:var(--z900);text-decoration:underline;text-underline-offset:3px}',
    '.yt-btn:focus-visible{outline:2px solid var(--brand-ring);outline-offset:2px}',
    '.yt-btn.on{background:var(--brand-muted);border-color:var(--brand-ring);border-bottom-color:var(--brand-muted);',
    'box-shadow:inset 0 3px 0 var(--brand)}',
    '.yt-btn.on .yt-name{color:var(--brand);font-weight:700}',
    '.yt-btn.on .yt-state{color:var(--brand)}',
    '.yt-btn.off{background:var(--z50);border-style:dashed;cursor:not-allowed}',
    '.yt-btn.off .yt-name,.yt-btn.off .yt-state{color:var(--z400)}',
    '.yt-dot{width:6px;height:6px;border-radius:50%;background:var(--brand);flex:none}',

    /* ── tourguide (ENH-E14) ─────────────────────────────
       Spotlight làm bằng box-shadow tràn màn hình trên một ô rỗng đặt đúng
       vị trí phần tử, nên không cần cắt DOM và không ảnh hưởng layout. */
    '.tg-hole{position:fixed;z-index:1600;border-radius:var(--r);pointer-events:none;',
    // KHÔNG cho toạ độ chạy transition: vùng sáng phải trùng đúng phần tử ngay lập tức.
    // Để transition thì lúc đang chạy nó nằm giữa hai vị trí, và nếu trình duyệt tạm dừng
    // hoạt ảnh thì nó kẹt hẳn ở bước trước.
    'box-shadow:0 0 0 9999px rgba(9,9,11,.55),0 0 0 2px var(--brand)}',
    '.tg-catch{position:fixed;inset:0;z-index:1595}',
    '.tg-card{position:fixed;z-index:1610;width:330px;max-width:calc(100vw - 24px);background:var(--z0);',
    'border:1px solid var(--z200);border-radius:var(--r);box-shadow:0 8px 30px rgba(0,0,0,.18);padding:14px 15px 12px}',
    '.tg-head{display:grid;grid-template-columns:48px minmax(0,1fr);gap:10px;align-items:start;padding-right:20px}',
    '.tg-mascot{width:46px;height:46px;object-fit:contain;display:block;align-self:center}',
    '.tg-step{font-size:11px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;color:var(--brand)}',
    '.tg-ti{font-size:14.5px;font-weight:600;color:var(--z900);margin:3px 0 5px}',
    '.tg-tx{font-size:13px;color:var(--z600);line-height:1.55}',
    '.tg-ft{display:flex;align-items:center;gap:7px;margin-top:13px}',
    '.tg-dots{display:flex;gap:4px;margin-right:auto}',
    '.tg-dot{width:6px;height:6px;border-radius:50%;background:var(--z300)}',
    '.tg-dot.on{background:var(--brand);width:16px;border-radius:999px}',
    '.tg-skip{position:absolute;top:10px;right:10px;width:24px;height:24px;display:inline-flex;align-items:center;',
    'justify-content:center;border:0;background:transparent;color:var(--z500);border-radius:var(--rsm);cursor:pointer}',
    '.tg-skip:hover{background:var(--z100);color:var(--z900)}',
    '.tg-skip i{font-size:17px}',

    /* ── dialog ── */
    '.pms-ov{position:fixed;inset:0;background:rgba(0,0,0,.5);backdrop-filter:blur(2px);display:none;',
    'align-items:center;justify-content:center;padding:16px;z-index:1400}',
    '.pms-ov.open{display:flex}',
    '.pms-dlg{background:var(--z0);border:1px solid var(--z200);border-radius:var(--r);max-width:440px;width:100%;',
    'box-shadow:0 8px 30px rgba(0,0,0,.12),0 4px 8px rgba(0,0,0,.04);overflow:hidden}',
    // Popup xác nhận có danh sách hoặc đoạn riêng (gửi, gửi lại, nộp bổ sung, chỉnh sửa) rộng 520px cho dễ đọc (chị chốt 21/12/2026)
    '.pms-dlg.yer-confirm-dlg{width:min(520px,calc(100vw - 32px));max-width:none}',
    '.yer-nw{white-space:nowrap}',
    // Đã hết phiên thì nội dung phía sau mờ hẳn, không đọc được
    '.pms-ov.pms-ses-out{backdrop-filter:blur(9px)}',
    '.pms-ses .pms-dlg-tx strong{color:var(--z900);font-weight:700}',
    '.pms-ses .pms-dlg-tx .pms-ses-left{color:var(--brand);font-variant-numeric:tabular-nums}',
    // Header nền hồng nhạt là khung CHUNG của mọi popup (E-05, M-05, M-06; chị nhắc lại 16/12/2026): đặt ở đây để popup mới tự có, không khai lại ở từng màn
    '.pms-dlg-bd{position:relative}',
    '.pms-dlg-x{position:absolute;top:11px;right:14px;width:26px;height:26px;display:inline-flex;align-items:center;',
    'justify-content:center;border:0;background:transparent;color:var(--z500);border-radius:var(--rsm);cursor:pointer}',
    '.pms-dlg-x:hover{background:var(--z100);color:var(--z900)}',
    '.pms-dlg-x i{font-size:19px}',
    '.pms-dlg-ti{padding:15px 52px 13px 18px;background:var(--brand-muted);border-bottom:1px solid var(--brand-ring);font-size:16px;font-weight:700;color:var(--z900)}',
    '.pms-dlg-tx{padding:16px 18px 18px;font-size:13px;color:var(--z600);line-height:1.55;text-wrap:pretty}',
    '.pms-dlg-ft{display:flex;gap:8px;justify-content:flex-end;align-items:center;padding:12px 18px 16px;border-top:1px solid var(--z200);flex-wrap:wrap}',
    '.pms-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:var(--rsm);font-size:13px;',
    'font-weight:500;border:1px solid transparent;cursor:pointer;font-family:inherit;transition:all .12s ease}',
    // Bỏ viền đen mặc định của trình duyệt khi nút được chọn sẵn; dùng bàn phím thì có quầng hồng nhạt (chị góp ý 16/12/2026)
    '.pms-dlg:focus,.pms-btn:focus{outline:none}',
    '.pms-btn:focus-visible{box-shadow:0 0 0 3px var(--brand-ring)}',
    '.pms-btn-default{background:var(--brand);border-color:var(--brand);color:#fff}',
    '.pms-btn-default:hover{background:var(--brand-h);border-color:var(--brand-h)}',
    '.pms-btn-outline{background:var(--z0);border-color:var(--z200);color:var(--z700)}',
    '.pms-btn-outline:hover{background:var(--z100);border-color:var(--z300)}',
    '.pms-btn-quiet{background:var(--z0);border-color:var(--z200);color:var(--z600)}',
    '.pms-btn-quiet:hover{background:var(--z100);border-color:var(--z300);color:var(--z900)}',

    /* ── mascot hướng dẫn (YER-SPEC §43): E-05 và M-06 dùng chung U.mascotGuide ── */
    '.tabs:has(.yer-mascot-guide){position:relative;padding-right:48px}',
    '.yer-mascot-guide{position:absolute;right:5px;top:50%;z-index:12;transform:translateY(-50%);display:none}.tabs:has(#tab-yer.on) .yer-mascot-guide{display:block}.yer-mascot-trigger{position:relative;width:34px;height:34px;padding:2px;border:1px solid var(--brand-ring);border-radius:11px;background:linear-gradient(145deg,#fff 15%,var(--brand-muted));box-shadow:0 3px 11px rgba(65,18,47,.13);cursor:pointer;display:grid;place-items:center;transition:transform .16s ease,box-shadow .16s ease,background .16s ease}.yer-mascot-trigger:hover,.yer-mascot-trigger:focus-visible{transform:translateY(-1px);background:#fff;box-shadow:0 5px 16px rgba(165,0,100,.19);outline:none}.yer-mascot-trigger:focus-visible{box-shadow:0 0 0 3px rgba(249,83,150,.22),0 6px 18px rgba(165,0,100,.20)}.yer-mascot-trigger img{width:28px;height:28px;object-fit:contain;display:block}.yer-mascot-trigger:hover img,.yer-mascot-trigger:focus-visible img{animation:yer-hello .72s ease-in-out 1}.yer-mascot-dot{position:absolute;left:-2px;top:-3px;width:8px;height:8px;border:2px solid #fff;border-radius:50%;background:var(--brand)}.yer-mascot-bubble{position:absolute;right:42px;top:50%;width:300px;padding:12px 14px;border:1px solid var(--brand-ring);border-radius:12px;background:#fff;color:var(--z600);font-size:12px;line-height:1.5;box-shadow:0 12px 32px rgba(24,24,27,.16);opacity:0;visibility:hidden;pointer-events:none;transform:translate(7px,-50%) scale(.985);transform-origin:right center;transition:opacity .16s ease,transform .16s ease,visibility 0s linear .16s}.yer-mascot-guide:hover .yer-mascot-bubble,.yer-mascot-guide:focus-within .yer-mascot-bubble{opacity:1;visibility:visible;transform:translate(0,-50%);transition-delay:0s}.yer-mascot-bubble:after{content:"";position:absolute;left:100%;top:50%;transform:translateY(-50%);border:7px solid transparent;border-left-color:#fff}.yer-mascot-step{display:inline-block;padding:1px 8px;border-radius:99px;background:var(--brand-muted);color:var(--brand);font-weight:700;white-space:nowrap}.yer-mascot-guide.stuck{position:fixed;right:10px;top:50%;transform:translateY(-50%)}.yer-mascot-title{font-size:13px;font-weight:700;color:var(--z900);margin-bottom:3px}.yer-mascot-state{display:inline-flex;margin-top:8px;padding:3px 8px;border-radius:99px;background:var(--brand-muted);color:var(--brand);font-size:10.5px;font-weight:700}body.pms-tour-open .yer-mascot-guide{display:none!important}@keyframes yer-hello{0%,100%{transform:rotate(0) translateY(0)}30%{transform:rotate(-4deg) translateY(-1px)}65%{transform:rotate(3deg)}}@media(prefers-reduced-motion:reduce){.yer-mascot-trigger,.yer-mascot-bubble{transition:none}.yer-mascot-trigger img{animation:none!important}}@media(max-width:700px){.yer-mascot-bubble{width:min(284px,calc(100vw - 64px))}}',

    /* ── Banner xanh hai tầng dùng chung E-05 và M-06 (YER-SPEC §42, §48, chị chốt 05/10/2026):
       tầng trên là icon, tiêu đề, MỘT dòng ngày, bên phải là điểm và nút (Chỉnh sửa, icon Lịch sử chỉnh sửa, icon tải);
       tầng dưới trải hết chiều ngang, thẳng lề với tiêu đề, chứa các dòng dài. ── */
    '.submit-banner.yer-sb2{flex-wrap:wrap;row-gap:8px}',
    /* Tông của box trạng thái (chị chốt 16/12/2026, thay bản hồng / vàng / xanh 15/12): luật ở PMSYer.boxTone. XANH = người đang xem đã xong việc
       của mình (dù còn chờ người khác), bước đang mở đã xong, hoặc đã công bố; VÀNG = còn việc chưa xong, tới lượt (act) hay chưa tới lượt (wait). Không dùng hồng: bảng mục tiêu ngay dưới
       đã hồng nên box hồng bị chìm. Nền nhạt, viền cùng tông đậm hơn, bo đủ bốn góc. */
    '.submit-banner.yer-sb2.sb-tone{border-radius:var(--r)}',
    '.submit-banner.yer-sb2.sb-tone .sb-icon{background:var(--z0)}',
    '.submit-banner.yer-sb2:is(.sb-act,.sb-wait){background:var(--warn-bg);border-color:var(--warn-bd)}',
    '.submit-banner.yer-sb2:is(.sb-act,.sb-wait) .sb-title{color:color-mix(in srgb,var(--warn) 80%,var(--z950))}',
    '.submit-banner.yer-sb2:is(.sb-act,.sb-wait) .sb-icon{border-color:var(--warn-bd)}',
    '.submit-banner.yer-sb2:is(.sb-act,.sb-wait) .sb-icon i{color:var(--warn)}',
    '.submit-banner.yer-sb2:is(.sb-act,.sb-wait) .sb-score-group{border-left-color:var(--warn-bd)}',
    '.submit-banner.yer-sb2.sb-done{background:var(--ok-bg);border-color:var(--ok-bd)}',
    '.submit-banner.yer-sb2.sb-done .sb-title{color:color-mix(in srgb,var(--ok) 80%,var(--z950))}',
    '.submit-banner.yer-sb2 .yer-sb-more .yer-note-list{margin:0}','.yer-note-one{margin:0}',
    // Tầng dưới chia theo vùng (.yer-sb-grp): nhãn trễ đi cùng hình thức xử lý; chủ đề khác thì là vùng khác. Không còn đường kẻ ngăn vùng (chị bỏ 21/12/2026)
    '.yer-sb-grp{display:grid;gap:4px}.yer-mat-panel+.yer-sb-grp{margin-top:8px}','.yer-sb-grp+.yer-sb-grp{margin-top:6px}',
    '.yer-late-zone{display:grid;justify-items:start;gap:4px;margin-top:6px}',
    /* Mọi box đầu tab của E-05, M-06 cùng một khung với box trạng thái (H9, màu chị chốt 16/12/2026): nền vàng nhạt, viền đậm hơn, bo bốn góc, icon
       tròn nền trắng. Gồm hướng dẫn C1, đang chỉnh sửa, hướng dẫn thai sản, quá hạn, chờ nộp bổ sung, dừng quy trình, Lưu ý. */
    /* Cùng thông số với box trạng thái (chị góp ý 16/12/2026: cỡ chữ, màu tiêu đề, icon chưa đồng bộ): tiêu đề `.yer-box-title` 13px đậm theo
       tông, nội dung 12.5px --z600, từ khóa đậm --z900, icon tròn 38px nền trắng viền tông, lề 14px 18px. Sửa ở đây thì mọi box cùng đổi. */
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block){gap:14px;padding:14px 18px;margin-bottom:16px;border-width:1px;border-style:solid;border-radius:var(--r);align-items:flex-start;font-size:12.5px;line-height:1.55;color:var(--z600)}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block)>i{width:38px;height:38px;border-radius:50%;border:1px solid;background:var(--z0);display:inline-flex;align-items:center;justify-content:center;flex:none;font-size:20px;margin:0}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block)>div{flex:1;min-width:0;padding-top:2px;color:inherit}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block) :is(li,p){font-size:inherit;line-height:inherit;color:inherit}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block) strong:not(.yer-hl,.yer-missing-goal){color:var(--z900);font-weight:600}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block) .yer-box-title,body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block) .yer-box-title strong{margin:0 0 3px;font-size:13px;font-weight:700;line-height:1.4}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block){background:var(--warn-bg);border-color:var(--warn-bd)}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block)>i{border-color:var(--warn-bd);color:var(--warn)}',
    'body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block) .yer-box-title,body :is(#yer-root,#yer-mgr-detail-root) :is(.yer-note,.info-note.yer-note-block) .yer-box-title strong{color:color-mix(in srgb,var(--warn) 80%,var(--z950))}',
    '.submit-banner.yer-sb2{margin-bottom:16px}',
    '.submit-banner.yer-sb2 :is(.sb-sub,.yer-sb-more) strong{color:var(--z900);font-weight:600}',
    '.yer-sb2 .sb-info{flex:1 1 240px;min-width:0}',
    '.yer-sb2 .yer-sb-more{flex:0 0 calc(100% - 50px);min-width:0;margin:2px 0 0 50px;padding-top:4px;',
    'display:flex;flex-direction:column;gap:4px}',
    '.yer-sb2 .yer-sb-more .sb-sub,.yer-sb2 .yer-sb-more .yer-next-step{margin:0}',
    // Box chỉ có tiêu đề và các dòng (không điểm, không dòng phụ): nội dung nằm ngay dưới tiêu đề như `.yer-note` của E-05 (chị góp ý 30/12/2026)
    '.submit-banner.yer-sb2.yer-sb-plain{align-items:flex-start}.yer-sb2 .sb-info>.yer-sb-more{margin:0;padding-top:3px}',
    ':is(#yer-root,#yer-mgr-detail-root) .submit-banner.yer-sb2{row-gap:4px}',
    // Danh sách trong vùng tầng dưới cùng cỡ chữ, màu với dòng phụ (chị chốt quy tắc gạch đầu dòng 21/12/2026)
    '.yer-sb2 .yer-sb-more .yer-note-list{margin:0;font-size:12.5px;line-height:1.4;color:var(--z600)}',

    /* ── Các bước tải file (popup nộp bổ sung E-05, popup Upload điểm M-05; chị chốt 05/10/2026):
       một khung viền, mỗi bước một hàng: nhãn BƯỚC n kèm icon, câu việc cần làm và nút ngay trên cùng hàng,
       ghi chú phụ chữ nhỏ xám. Không tô màu thẻ bước hay tên cột để khỏi nhầm với nút. ── */
    '.yer-flow{margin:0;padding:0;list-style:none;border:1px solid var(--z200);border-radius:10px;overflow:hidden;background:#fff}',
    '.yer-flow-step{display:grid;grid-template-columns:104px minmax(0,1fr);align-items:center;gap:18px;min-width:0;min-height:68px;padding:12px 16px;background:#fff}',
    '.yer-flow-step+.yer-flow-step{border-top:1px solid var(--z200)}',
    '.yer-flow-head{display:flex;align-items:center;gap:7px}',
    '.yer-flow-no{font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--brand)}',
    '.yer-flow-icon{flex:none;display:inline-grid;place-items:center;color:var(--z500);font-size:15px}',
    '.yer-flow-copy{min-width:0}',
    '.yer-flow-line{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
    '.yer-flow-title{font-size:12px;line-height:1.45;color:var(--z900)}',
    '.yer-flow-line .btn{flex:none}',
    '.yer-flow-note{display:flex;align-items:flex-start;gap:5px;margin-top:6px;font-size:10.5px;line-height:1.45;color:var(--z500)}',
    '.yer-flow-note i{flex:none;margin-top:1px;color:var(--brand);font-size:13px}',
    '@media(max-width:620px){.yer-flow-step{grid-template-columns:1fr;gap:8px;padding:14px}.yer-flow-line{align-items:flex-start;flex-direction:column}}',

    /* ── Lịch sử chỉnh sửa (E-05, M-05, M-06): các lần ngăn bằng đường kẻ, không đóng khung từng lần ── */
    '.yer-log-dialog{width:min(620px,calc(100vw - 32px));max-width:none}',
    '.yer-log-dialog .yer-hists{max-height:62vh;overflow:auto}',
    '.yer-hist+.yer-hist{border-top:1px solid var(--z200)}',
    '.yer-hist>summary,.yer-hist-hd{display:flex;align-items:center;gap:4px 8px;flex-wrap:wrap;padding:10px 0;list-style:none;cursor:pointer;font-size:13px;color:var(--z600)}',
    '.yer-hist>summary::-webkit-details-marker{display:none}',
    '.yer-hist>summary>i,.yer-hist-hd>i{font-size:18px;color:var(--z500);transition:transform .15s}',
    '.yer-hist[open]>summary>i{transform:rotate(90deg)}',
    '.yer-hist>summary:hover strong{color:var(--brand)}',
    '.yer-hist>summary strong,.yer-hist-hd strong{font-weight:700;color:var(--z900);font-variant-numeric:tabular-nums}',
    '.yer-hist-n{font-size:12px;color:var(--z500)}',
    // Hai nhóm Điểm đã sửa, Nhận xét đã sửa: tiêu đề nền hồng, không đóng khung từng ô; tên mục tiêu dài tối đa 2 dòng (chị chốt 16/12/2026)
    '.yer-hist-bd{padding:0 0 12px}',
    '.yer-hist-g+.yer-hist-g{margin-top:10px}',
    '.yer-hist-gt{padding:7px 12px;border-radius:4px;background:#fbe4f0;font-size:12.5px;font-weight:700;color:var(--z900)}',
    '.yer-hist-r{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:9px 12px;font-size:13px;color:var(--z800)}',
    '.yer-hist-r+.yer-hist-r,.yer-hist-c+.yer-hist-c{border-top:1px solid var(--z200)}',
    '.yer-hist-r>.pms-tip{min-width:0}','.yer-hist-nm{min-width:0;line-height:1.45;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}',
    '.yer-hist-sc{flex:none;white-space:nowrap;font-size:14px;color:var(--z600);font-variant-numeric:tabular-nums}',
    '.yer-hist-sc strong{font-size:15px;font-weight:700;color:var(--brand)}',
    '.yer-hist-c{padding:10px 12px;font-size:13px;line-height:1.5}',
    '.yer-hist-ct{margin-bottom:5px;font-weight:600;color:var(--z900)}',
    '.yer-hist-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px}',
    '.yer-hist-2>div{white-space:pre-wrap;overflow-wrap:anywhere}',
    '.yer-hist-2 small{display:block;margin-bottom:1px;font-size:11.5px;font-weight:600;color:var(--z500)}',
    '.yer-hist-2 .old{color:var(--z600)}','.yer-hist-2 .new{color:var(--z900)}','.yer-hist-2 .new small{color:var(--brand)}',
    '.yer-hist-ln{padding:0 12px 0 26px;font-size:13px;line-height:1.6;color:var(--z800)}',
    '.yer-hist-ln>span{color:var(--z600)}',
    '.yer-hist .yer-log-cur{margin-left:auto}','.yer-hist.flat .yer-hist-hd{cursor:default}','.yer-hist.flat .yer-hist-hd>i{visibility:hidden}',
    '.yer-log-cur{display:inline-flex;align-items:center;gap:3px;height:20px;padding:0 8px;border:1px solid var(--ok-bd);border-radius:50px;',
    'background:var(--ok-bg);color:var(--ok);font-size:11px;font-weight:600}',
    '.yer-log-cur i{font-size:13px}',

    /* ── Nhãn Mục tiêu nộp trễ (YER-SPEC §27.1, chốt 07/10/2026): mục tiêu gửi duyệt sau hạn Tự đánh giá. Nhãn trạng thái
       trễ hạn nên dùng tông đỏ --err như nhãn `Trễ hạn` (DS §19 rule 24). Dùng chung cho E-05 (tab Danh sách mục tiêu,
       tab Đánh giá cuối năm), M-06 và M-01b. ── */
    '.yer-late-goal{display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border:1px solid var(--err-bd);border-radius:99px;',
    'background:var(--err-bg);color:var(--err);font-size:10.5px;font-weight:700;line-height:1.5;white-space:nowrap}',
    '.yer-late-goal i{font-size:12px}',
    '.yer-late-goal-row{display:flex;align-items:center;gap:4px;margin-top:5px}',

    /* ── Nút Tiến trình đánh giá + popover (07/10/2026), dùng chung E-05, M-05 và M-06 ── */
    '.yer-proc{position:relative;display:inline-flex}',
    /* Nút xám như Bộ lọc, Split View (chị chốt lại 08/10/2026): nút chỉ để xem thông tin, không phải việc cần làm nên không tô hồng.
       Giữ nguyên kiểu .btn-outline của màn, lúc đang mở thì giữ nền hover. */
    '.yer-proc-btn[aria-expanded="true"]{background:var(--z50);border-color:var(--z400)}',
    '.yer-proc-btn .yer-proc-chev{font-size:15px;margin-left:2px;transition:transform .15s ease}',
    /* Kiểu chữ của YER (chị chọn kiểu C, 15/12/2026): không viền vì không phải nút; icon hành trình hồng có chấm nhấp nháy, chữ
       `Tiến trình`, nhãn số bước `k/n`. Nhấp nháy tới khi người dùng mở popover ở bước đó; sang bước mới thì nhấp nháy lại. */
    '.yer-proc-link{display:inline-flex;align-items:center;gap:5px;padding:4px 6px;border:0;border-radius:var(--rsm);background:none;',
      'font:inherit;font-size:13px;font-weight:500;color:var(--z700);cursor:pointer;white-space:nowrap}',
    /* Ô cần điền (điểm, nhận xét) viền hồng đậm để nổi hẳn so với phần chỉ xem (góp ý UT D2, 16/12/2026), E-05 và M-06. :where để viền đỏ ô thiếu
       (.yer-miss) vẫn thắng. */
    ':where(#yer-root,#yer-mgr-detail-root) [data-rt] select:is(.sc-select,.op-select){border:1.5px solid var(--brand)}',
    ':where(#yer-root,#yer-mgr-detail-root) .editable-panel .ev-editor-wrap{border:1.5px solid var(--brand)}',
    /* Thu gọn từng phần (D1) */
    '.yer-fold-hd{cursor:pointer;user-select:none}.yer-fold{margin-left:auto}',
    '.yer-fold-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin:-3px 0;padding:0;border:0;border-radius:var(--rxs);background:none;cursor:pointer}',
    '.yer-fold-hd:hover .yer-fold-btn{background:var(--brand-ring)}.yer-fold-btn:focus-visible{outline:2px solid var(--brand-ring);outline-offset:1px}',
    '.yer-fold-hd .yer-fold-btn i{font-size:18px;color:var(--brand);transition:transform .15s ease}.yer-folded .yer-fold-btn i{transform:rotate(180deg)}',
    '.yer-folded>.yer-fold-hd{border-bottom-color:transparent}',
    '.yer-folded>:not(.yer-fold-hd){height:0!important;min-height:0!important;margin-top:0!important;margin-bottom:0!important;padding-top:0!important;padding-bottom:0!important;border-top-width:0!important;border-bottom-width:0!important;overflow:hidden!important}',
    /* Mục để xem trong hàng nút (Phản hồi đã nhận, AI Summary; phương án A, chị chốt 16/12/2026): chữ không khung, cùng kiểu Tiến trình */
    '.yer-txt-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 6px;border:0;border-radius:var(--rsm);background:none;',
      'font:inherit;font-size:13px;font-weight:500;color:var(--z700);cursor:pointer;white-space:nowrap}',
    '.yer-txt-btn:hover{color:var(--brand);background:var(--brand-muted)}',
    '.yer-txt-btn:focus-visible{outline:2px solid var(--brand-ring);outline-offset:1px}',
    '.yer-txt-btn>i{font-size:16px;color:var(--brand)}',
    '.yer-ai-ico{width:1.2em;height:1.2em;flex:none;fill:currentColor}.yer-txt-btn .yer-ai-ico{color:var(--brand)}',
    '.yer-nav-sep{width:1px;height:20px;margin:0 3px;background:var(--z200);flex:none}',
    '.yer-proc-link:hover,.yer-proc-link[aria-expanded="true"]{color:var(--brand);background:var(--brand-muted)}',
    '.yer-proc-ico{position:relative;display:inline-flex;font-size:17px;color:var(--brand)}',
    '.yer-proc-ping{position:absolute;top:-2px;right:-3px;width:7px;height:7px;border-radius:50%;background:var(--brand)}',
    '.yer-proc-ping::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:2px solid var(--brand);animation:yer-proc-ping 1.4s ease-out infinite}',
    '.yer-proc-link.seen .yer-proc-ping{display:none}',
    '@keyframes yer-proc-ping{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.7);opacity:0}}',
    '@media (prefers-reduced-motion:reduce){.yer-proc-ping::after{animation:none}}',
    '.yer-proc-step{font-size:11px;font-weight:600;line-height:1.5;padding:0 6px;border-radius:var(--rxs);background:var(--brand-muted);color:var(--brand)}',
    '.yer-proc-btn[aria-expanded="true"] .yer-proc-chev{transform:rotate(180deg)}',
    /* Popover rộng vừa nội dung (chị chốt 08/10/2026: bỏ khoảng trống giữa tên bước và hạn) */
    '.yer-proc-pop{position:absolute;right:0;top:calc(100% + 6px);z-index:70;width:max-content;max-width:calc(100vw - 32px);',
    'padding:12px 14px;background:var(--z0);border:1px solid var(--z200);border-radius:var(--r);box-shadow:var(--sh-lg);text-align:left}',
    '.yer-proc-pop[hidden]{display:none}',
    '.yer-proc-hd{font-size:12px;color:var(--z600);margin-bottom:8px}',
    /* Một lưới chung cho mọi bước để cột hạn thẳng hàng; mỗi dòng (li) chỉ là display:contents */
    '.yer-proc-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:20px auto auto;column-gap:8px;row-gap:8px;',
    'align-items:center;font-size:12.5px;color:var(--z900)}',
    '.yer-proc-row{display:contents}',
    '.yer-proc-dot{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;font-size:11px;font-weight:600;',
    'border:1px solid var(--z300);color:var(--z600);background:var(--z0)}',
    '.yer-proc-dot i{font-size:13px}',
    '.yer-proc-row.done .yer-proc-dot{background:var(--ok-bg);border-color:var(--ok-bd);color:var(--ok)}',
    '.yer-proc-row.open .yer-proc-dot{background:var(--brand);border-color:var(--brand);color:var(--z0)}',
    '.yer-proc-row.open .yer-proc-name{font-weight:600}',
    '.yer-proc-dom{color:var(--z500);font-weight:400}',
    '.yer-proc-name{white-space:nowrap}',
    '.yer-proc-date{font-size:12px;color:var(--z500);white-space:nowrap;justify-self:end;padding-left:16px}',
    '.yer-proc-row.open .yer-proc-date{color:var(--brand);font-weight:500}',

    /* ── toast ── */
    '.pms-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:110px;z-index:1500;background:var(--z900);',
    'color:#fff;font-size:13px;font-weight:500;padding:9px 15px;border-radius:var(--rsm);display:flex;align-items:center;',
    'gap:7px;box-shadow:0 8px 30px rgba(0,0,0,.2);opacity:0;transition:opacity .18s ease;pointer-events:none;max-width:88vw}',
    '.pms-toast.show{opacity:1}',
    '.pms-toast i{font-size:16px;color:var(--ok)}'
  ].join('');

  function injectCss() {
    if (document.getElementById('pms-ui-css')) return;
    var s = document.createElement('style');
    s.id = 'pms-ui-css';
    s.textContent = CSS;
    document.head.appendChild(s);
    document.addEventListener('mouseover', placeTip, true);
    document.addEventListener('focusin', placeTip, true);
  }
  /* Banner xanh hai tầng (E-05, M-06). o: { cls, icon, title, sub, right, more: [] }. title, sub, right, more là HTML đã escape. */
  /* Nhãn Mục tiêu nộp trễ: g là mục tiêu từ PMSYer (cờ late, sentAt). Không phải mục tiêu nộp trễ thì trả về chuỗi rỗng. */
  function lateGoalChip(g, lang) {
    if (!g || !g.late) return '';
    var d = String(g.sentAt || '').slice(0, 10).split('-');
    var day = d.length === 3 ? d[2] + '/' + d[1] + '/' + d[0] : '';
    var tip = lang === 'en' ? 'Sent for approval on ' + day + ', after the self-assessment deadline'
                            : 'Gửi duyệt ngày ' + day + ', sau hạn Tự đánh giá';
    return '<span class="yer-late-goal" title="' + esc(tip) + '"><i class="bx bx-time-five"></i>' +
      (lang === 'en' ? 'Late goal' : 'Mục tiêu nộp trễ') + '</span>';
  }

  /* Lưu ý cho nhân viên nộp trễ ở tab Danh sách mục tiêu (§27.1): mục tiêu gửi từ sau hạn có nhãn gì, sửa mục tiêu bằng cách nào. Việc đã quá hạn do tiêu đề
     của dải vàng nói nên không nhắc lại (gọn lại 16/12/2026). */
  /* Ba tình trạng (§29, chị chốt lại 30/12/2026): đã hoàn thành và qua hạn thì khóa mọi thay đổi mục tiêu; nộp trễ, chưa nộp thì còn thu hồi
     được, nộp một lần là khóa; hết bốn lần nhắc thì chỉ bổ sung được mục tiêu còn thiếu. */
  function lateGoalNote(p) {
    var Y = window.PMSYer, en = lang() === 'en', from = Y.fmt(Y.addDays(Y.step('self').to, 1), lang());
    if (Y.goalsLocked(p)) return p.lateSubmission
      ? (en ? 'Your goals are <strong>locked</strong>: you have submitted your late self assessment, so you can no longer create, edit or withdraw goals.'
            : 'Mục tiêu đã <strong>khóa</strong>: bạn đã nộp bổ sung Tự đánh giá nên không thể tạo mới, chỉnh sửa hoặc thu hồi mục tiêu.')
      : (en ? 'Your goals are <strong>locked</strong>: you have completed your self assessment and the deadline has passed, so you can no longer create, edit or withdraw goals.'
            : 'Mục tiêu đã <strong>khóa</strong>: bạn đã hoàn thành Tự đánh giá và đã qua hạn chót, nên không thể tạo mới, chỉnh sửa hoặc thu hồi mục tiêu.');
    var tag = en ? 'Goals sent for approval from ' + from + ' carry the <strong>Late goal</strong> label. '
                 : 'Mục tiêu gửi duyệt từ ngày ' + from + ' có nhãn <strong>Mục tiêu nộp trễ</strong>. ';
    // Hết bốn lần nhắc: giữ câu cũ (chị chốt trả về 30/12/2026)
    if (Y.goalRecallLocked(p)) return en
      ? 'Goals sent for approval from ' + from + ' carry the <strong>Late goal</strong> label and cannot be withdrawn. To change an approved goal, ask your line manager to choose <strong>Request update</strong>.'
      : 'Mục tiêu gửi duyệt từ ngày ' + from + ' có nhãn <strong>Mục tiêu nộp trễ</strong> và không thu hồi được. Cần sửa mục tiêu đã duyệt, bạn nhờ Quản lý trực tiếp bấm <strong>Yêu cầu cập nhật</strong>.';
    return tag + (en ? 'You can still withdraw approved goals <strong>before you submit</strong>. You can submit <strong>only once</strong>; after submitting, goals cannot be withdrawn.'
      : 'Bạn vẫn thu hồi được mục tiêu đã duyệt <strong>khi chưa nộp</strong>. Bạn chỉ được nộp <strong>1 lần</strong>, sau khi nộp thì không thể thu hồi mục tiêu.');
  }
  /* ── Tab Danh sách mục tiêu của hồ sơ trễ hạn Tự đánh giá (YER-SPEC §27.1, chốt 07/10/2026) ──
     Tab Mục tiêu của E-05 và M-06 là bản tĩnh của module Goal setting (cùng khung: #list-what, #list-dev, #view-table).
     Với hồ sơ trễ hạn (opts.active), tab dựng lại từ mục tiêu của hồ sơ tại ngày đang xem (p.goals) để thấy được mục tiêu
     đang chờ duyệt, nhãn Mục tiêu nộp trễ và việc khóa `Thu hồi`. Hồ sơ khác thì trả lại bản tĩnh.
       opts.role 'nv': Nháp, Cần cập nhật thì `Sửa & Gửi`; còn lại chỉ xem. `Thu hồi` nằm trong hộp chi tiết, ẩn khi
                       PMSYer.goalRecallLocked (data-recall-locked); PMSYer.goalsLocked thì mọi mục tiêu chỉ xem (data-goal-locked).
       opts.role 'lm': `Chờ duyệt` thì `Duyệt`, `Yêu cầu cập nhật`; `Đã duyệt` thì `Yêu cầu cập nhật`. Hai nút mở màn
                       duyệt mục tiêu M-01b của nhân viên, nơi có hộp xác nhận (bản demo, nút chỉ minh họa).
       opts.role 'view': Quản lý cấp 2, Trưởng đơn vị chỉ xem.
     opts.fromData (chị chốt 23/10/2026, E-05, `PMSYer.goalTabFromData`): hồ sơ
     còn hạn cũng dựng từ p.goals, nhưng giữ khối Lưu ý gốc của tab. M-06 không truyền tùy chọn này. */
  var GOAL_BADGE = {
    approved: ['b-ok', 'Đã duyệt', 'Approved'], pending: ['b-action', 'Chờ duyệt', 'Pending approval'],
    update: ['b-action', 'Cần cập nhật', 'Update requested'], draft: ['b-muted', 'Nháp', 'Draft'], rejected: ['b-err', 'Từ chối', 'Rejected']
  };
  var GOAL_PRIO = { h: ['prio-h', 'Cao', 'High'], m: ['prio-m', 'Trung bình', 'Medium'], l: ['prio-l', 'Thấp', 'Low'] };
  var goalTabOrig = null;
  function goalTab(p, opts) {
    opts = opts || {};
    var Y = window.PMSYer;
    var lg = lang();
    function L(vi, en) { return lg === 'en' ? en : vi; }
    var tbody = document.querySelector('#view-table .gtable tbody');
    var parts = { what: document.getElementById('list-what'), dev: document.getElementById('list-dev'),
      cntWhat: document.getElementById('cnt-what'), cntDev: document.getElementById('cnt-dev'),
      guide: document.querySelector('#mpanel-goals .guide-info') };
    if (!Y || !p || !parts.what || !parts.dev || !tbody) return;
    // Dòng mục tiêu công việc và phát triển nằm trước nhóm Mục tiêu hành vi (.gt-extra)
    function goalRows() {
      return Array.prototype.filter.call(tbody.children, function (tr) { return !tr.classList.contains('gt-extra'); });
    }
    if (!goalTabOrig) {
      goalTabOrig = { what: parts.what.innerHTML, dev: parts.dev.innerHTML,
        cntWhat: parts.cntWhat && parts.cntWhat.textContent, cntDev: parts.cntDev && parts.cntDev.textContent,
        guide: parts.guide && parts.guide.innerHTML,
        rows: goalRows().map(function (tr) { return tr.outerHTML; }).join('') };
    }
    var out = goalTabOrig;
    var late = !!opts.active;
    var locked = Y.goalsLocked(p), recallLocked = Y.goalRecallLocked(p);
    if (late || opts.fromData) {
      var lm = opts.role === 'lm';
      var deleted = p.deletedGoalIds || [];
      var cards = { what: [], dev: [] }, rows = [];
      var approveUrl = '../M-01b/index.html?emp=' + encodeURIComponent(p.id);
      (p.goals || []).filter(function (g) {
        // Quản lý không thấy mục tiêu Nháp (GOAL-SPEC GS-49)
        return deleted.indexOf(g.id) < 0 && (g.type === 'what' || g.type === 'dev') && !(lm && g.status === 'draft');
      }).forEach(function (g) {
        var bd = GOAL_BADGE[g.status] || GOAL_BADGE.draft;
        var badge = '<span class="badge ' + bd[0] + '">' + esc(lg === 'en' ? bd[2] : bd[1]) + '</span>';
        var pr = g.type === 'what' && g.prio && GOAL_PRIO[g.prio];
        var prio = pr ? '<span class="prio ' + pr[0] + '">' + esc(lg === 'en' ? pr[2] : pr[1]) + '</span>' : '';
        var chip = lateGoalChip(g, lg);
        var id = 'lg-' + g.id;
        function act(cls, icon, tip, onclick) {
          return '<button class="' + cls + '" data-tip="' + esc(tip) + '" onmouseenter="showTip(this)" onmouseleave="hideTip()" onclick="' + onclick + '"><i class="bx ' + icon + '"></i></button>';
        }
        function acts(cls) {
          var stop = cls === 'gi-act' ? 'event.stopPropagation();' : '';
          var view = act(cls, 'bx-show', L('Xem chi tiết', 'View details'), stop + "openDetail(document.getElementById('" + id + "'))");
          var go = function (icon, tip) { return act(cls + ' accent', icon, tip, stop + "location.href='" + approveUrl + "'"); };
          if (lm) {
            if (g.status === 'pending') return go('bx-check-circle', L('Duyệt', 'Approve')) + go('bx-rotate-left', L('Yêu cầu cập nhật', 'Request update')) + view;
            if (g.status === 'approved') return go('bx-rotate-left', L('Yêu cầu cập nhật', 'Request update')) + view;
            return view;
          }
          if (opts.role === 'nv' && !locked && (g.status === 'draft' || g.status === 'update'))
            return act(cls + ' accent', 'bx-edit', L('Sửa & Gửi', 'Edit & send'), stop + "openEdit(document.getElementById('" + id + "'))");
          return view;
        }
        cards[g.type].push('<div class="goal-item" id="' + id + '" data-status="' + esc(g.status) + '" data-eval="none"' +
          ((opts.role === 'nv' ? recallLocked : late) ? ' data-recall-locked="1"' : '') + (opts.role === 'nv' && locked ? ' data-goal-locked="1"' : '') + ' data-result="' + esc(g.result) + '" onclick="openDetail(this)">' +
          '<div class="gi-cb-wrap"><input type="checkbox" class="gi-cb cb-item" onchange="syncBulk()" onclick="event.stopPropagation()"></div>' +
          '<div class="gi-body"><div class="gi-title">' + esc(g.title) + '</div>' +
            '<div class="gi-meta">' + badge + prio + '<span class="gi-date">' + esc(g.s + ' – ' + g.e) + '</span>' + chip + '</div>' +
            '<div class="gi-actions">' + acts('gi-act') + '</div></div></div>');
        rows.push('<tr class="gt-row" data-status="' + esc(g.status) + '">' +
          '<td class="gt-cb-td"><div class="gt-cb-wrap"><input type="checkbox" class="gt-cb cb-item" onchange="syncBulk()" onclick="event.stopPropagation()"></div></td>' +
          '<td><span class="gt-type"><i class="bx ' + (g.type === 'what' ? 'bx-target-lock' : 'bx-trending-up') + '"></i> ' + (g.type === 'what' ? L('Công việc', 'Work') : L('Phát triển', 'Development')) + '</span></td>' +
          '<td class="gt-name">' + esc(g.title) + (chip ? '<div class="yer-late-goal-row">' + chip + '</div>' : '') + '</td>' +
          '<td><div class="gt-result">' + esc(g.result) + '</div></td>' +
          '<td>' + (prio || '—') + '</td>' +
          '<td class="gt-date">' + esc(g.s + ' – ' + g.e) + '</td>' +
          '<td>' + badge + '</td>' +
          '<td><div class="gt-act-cell">' + acts('gt-pri') + '</div></td></tr>');
      });
      var deadline = Y.fmt(Y.step('self').to, lg);
      var lmEnd = Y.fmt(Y.step('lm').to, lg);
      var lateFrom = Y.fmt(Y.addDays(Y.step('self').to, 1), lg);
      out = {
        // Cột trống dùng trạng thái trống sẵn có của tab (renderColEmpty, GS-23)
        what: cards.what.join(''), dev: cards.dev.join(''),
        cntWhat: String(cards.what.length), cntDev: String(cards.dev.length),
        rows: rows.join(''),
        guide: !late ? goalTabOrig.guide : '<span class="proc-lbl">' + L('Lưu ý', 'Note') + '</span><p>' + (opts.role !== 'nv'
          ? L('Nhân viên đã quá hạn Tự đánh giá cuối năm (hạn ' + deadline + '). Mục tiêu nhân viên gửi duyệt từ sau hạn này, kể cả mục tiêu sửa và gửi lại, có nhãn <strong>Mục tiêu nộp trễ</strong>. ' +
                'Quản lý trực tiếp duyệt tới hết 18:00 ngày ' + lmEnd + '. Nhân viên không thu hồi được mục tiêu: để nhân viên sửa mục tiêu đã duyệt, Quản lý trực tiếp bấm <strong>Yêu cầu cập nhật</strong>.',
              'The employee missed the Year-End self-assessment deadline (' + deadline + '). Goals sent for approval after it, including edited goals sent again, carry the <strong>Late goal</strong> label. ' +
                'The line manager approves them until 18:00 on ' + lmEnd + '. The employee cannot withdraw goals: to let them change an approved goal, choose <strong>Request update</strong>.')
          // Nhân viên (gọn lại 07/10/2026): hai ý, mục tiêu nộp trễ tính từ ngày nào, và cách sửa mục tiêu đã duyệt
          : lateGoalNote(p)) + '</p>'
      };
    }
    parts.what.innerHTML = out.what;
    parts.dev.innerHTML = out.dev;
    if (parts.cntWhat && out.cntWhat != null) parts.cntWhat.textContent = out.cntWhat;
    if (parts.cntDev && out.cntDev != null) parts.cntDev.textContent = out.cntDev;
    if (parts.guide && out.guide != null) parts.guide.innerHTML = out.guide;
    goalRows().forEach(function (tr) { tr.remove(); });
    tbody.insertAdjacentHTML('afterbegin', out.rows);
    if (typeof window.renderColEmpty === 'function') window.renderColEmpty();
    if (typeof window.renderSummary === 'function') window.renderSummary();
  }

  /* Tiêu đề box đã ghi đủ `Quản lý trực tiếp` thì nội dung bên dưới trong cùng box viết tắt `QLTT` cho gọn (chị chốt 21/12/2026).
     Dùng cho mọi box có tiêu đề: khung chung (banner) và các khối riêng như box đang chỉnh sửa. */
  function abbrLm(title, html) {
    return /Quản lý trực tiếp/.test(String(title)) ? String(html).replace(/Quản lý trực tiếp/g, 'QLTT') : html;
  }
  /* Cụm giờ và ngày (`18:00 ngày dd/mm/yyyy`, `lúc 14:40 ngày …`, `18:00 on …`) không bao giờ bị ngắt giữa chừng (chị chốt 21/12/2026): bọc từng cụm trong span nowrap,
     đi theo nút chữ nên không đụng thuộc tính (tooltip). Gọi sau khi dựng màn E-05, M-06 và trong popup của YER. */
  function keepDates(el) {
    if (!el || !document.createTreeWalker) return;
    var re = /(?:lúc |at )?\d{1,2}:\d{2} (?:ngày|on) \d{1,2}\/\d{1,2}\/\d{4}/g, tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = tw.nextNode())) if (re.test(n.nodeValue) && !(n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('yer-nw'))) list.push(n);
    list.forEach(function (t) {
      var frag = document.createDocumentFragment(), s = t.nodeValue, last = 0; re.lastIndex = 0; var m;
      while ((m = re.exec(s))) {
        if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var sp = document.createElement('span'); sp.className = 'yer-nw'; sp.textContent = m[0]; frag.appendChild(sp); last = m.index + m[0].length;
      }
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
  }
  /* Cùng quy tắc cho khối không có tên vai ở tiêu đề (vd popup): lần nhắc đầu giữ `Quản lý trực tiếp`, các lần sau viết `QLTT` (chị chốt 21/12/2026) */
  function abbrLmAfterFirst(html) {
    var seen = false;
    return String(html).replace(/Quản lý trực tiếp/g, function (m) { if (seen) return 'QLTT'; seen = true; return m; });
  }
  function banner(o) {
    var tone = o.tone ? ' sb-tone sb-' + o.tone : '';
    // Chỉ áp trên màn YER (E-05, M-06): Talent dùng chung khung nhưng góp ý YER không lan sang Talent
    var yer = !!document.querySelector('#yer-root, #yer-mgr-detail-root');
    if (yer)
      o = Object.assign({}, o, { sub: o.sub ? abbrLm(o.title, o.sub) : o.sub, more: (o.more || []).map(function (x) { return abbrLm(o.title, x); }) });
    var more = (o.more || []).length ? '<div class="yer-sb-more">' + o.more.map(function (x) {
      return x.indexOf('<div') === 0 ? x : '<div class="sb-sub">' + x + '</div>'; }).join('') + '</div>' : '';
    var plain = yer && more && !o.sub && !o.right;
    return '<div class="submit-banner yer-sb2' + (o.cls ? ' ' + o.cls : '') + tone + (plain ? ' yer-sb-plain' : '') + '">' +
      '<div class="sb-icon"><i class="bx ' + (o.icon || 'bx-check-circle') + '"></i></div>' +
      // Dấu ` - ` đi liền với chữ phía trước: tiêu đề phải xuống dòng thì dòng sau không mở đầu bằng dấu gạch
      '<div class="sb-info"><div class="sb-title">' + String(o.title).replace(/ - /g, '&nbsp;- ') + '</div>' +
        (o.sub ? '<div class="sb-sub">' + o.sub + '</div>' : '') + (plain ? more : '') + '</div>' +
      (o.right || '') + (plain ? '' : more) +
    '</div>';
  }
  /* ── Thu gọn từng phần (góp ý UT D1, 16/12/2026), E-05 và M-06 ──
     Mỗi nhóm mục tiêu và thẻ đánh giá có mũi tên ở cuối tiêu đề, bấm cả dải tiêu đề cũng được; mặc định mở hết. Trạng thái giữ trong trang
     đang mở, dựng lại màn không mất. Phần thu gọn chỉ co chiều cao về 0 và khóa bằng `inert`, không dùng display:none: ô nhận xét vẫn được
     đọc đủ nội dung, xuống dòng khi lưu. */
  var foldMem = {};
  function foldKey(sec) {
    var m = sec.className.match(/yer-sec-\w+|yer-upper-card/);
    return m ? m[0] : 'overall';
  }
  function setFold(sec, folded) {
    foldMem[foldKey(sec)] = folded;
    sec.classList.toggle('yer-folded', folded);
    var hd = sec.firstElementChild, btn = hd.querySelector('.yer-fold-btn');
    [].slice.call(sec.children).forEach(function (n) { if (n !== hd) n.inert = folded; });
    if (!btn) return;
    var en = window.PMSI18n && window.PMSI18n.lang() === 'en';
    var label = folded ? (en ? 'Expand' : 'Mở rộng') : (en ? 'Collapse' : 'Thu gọn');
    btn.setAttribute('aria-expanded', String(!folded));
    btn.setAttribute('aria-label', label + ': ' + hd.textContent.replace(btn.parentNode.textContent, '').trim());
    btn.nextElementSibling.textContent = label;
  }
  function collapsible(root) {
    if (!root) return;
    root.querySelectorAll('.rv-section,.overall-card').forEach(function (sec) {
      var hd = sec.firstElementChild;
      if (!hd || hd.querySelector('.yer-fold-btn')) return;
      hd.classList.add('yer-fold-hd');
      hd.insertAdjacentHTML('beforeend', '<span class="pms-tip yer-fold"><button type="button" class="yer-fold-btn"><i class="bx bx-chevron-up"></i></button>' +
        '<span class="pms-tip-body" role="tooltip"></span></span>');
      hd.addEventListener('click', function (e) {
        if (e.target.closest('a,input,select') || (e.target.closest('button') && !e.target.closest('.yer-fold-btn'))) return;
        setFold(sec, !sec.classList.contains('yer-folded'));
      });
      setFold(sec, !!foldMem[foldKey(sec)]);
    });
  }
  // Mở phần chứa node nếu đang thu gọn (popup thiếu thông tin, mascot)
  function unfold(node) {
    var sec = node && node.closest ? node.closest('.yer-folded') : null;
    if (sec) setFold(sec, false);
  }
  /* Cuộn tới ô còn thiếu. Khung ô Điểm toàn diện là display:contents (không có kích thước) nên phải cuộn tới phần tử con đầu tiên có kích thước. */
  function scrollToField(node) {
    while (node && !node.getClientRects().length) node = node.firstElementChild;
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  /* Nội dung popup thiếu thông tin khi bấm Gửi (E-05, M-06, chị chốt 17/12/2026): mỗi khối một dòng, chỉ nói thiếu
     điểm hay nhận xét, không liệt kê tên mục tiêu hay giá trị cốt lõi vì tên dài làm rối. Ô cụ thể đã có viền đỏ. */
  /* Danh sách thông tin trong box (chị chốt 21/12/2026): từ hai dòng trở lên mới dùng gạch đầu dòng; chỉ một dòng thì để chữ thường. */
  function noteList(items, cls) {
    items = (items || []).filter(Boolean);
    if (!items.length) return '';
    if (items.length === 1) return '<p class="yer-note-one' + (cls ? ' ' + cls : '') + '">' + items[0] + '</p>';
    return '<ul class="yer-note-list' + (cls ? ' ' + cls : '') + '"><li>' + items.join('</li><li>') + '</li></ul>';
  }
  function missingHtml(groups, lead, lg) {
    function L(vi, en) { return lg === 'en' ? en : vi; }
    return '<p>' + lead + '</p><ul class="yer-dlg-list">' + groups.map(function (g) {
      var parts = [];
      if (g.score) parts.push(L('điểm đánh giá', 'rating'));
      if (g.comment) parts.push(L('nhận xét', 'comment'));
      return '<li><strong>' + esc(g.title) + ':</strong> ' + parts.join(L(' và ', ' and ')) + '</li>';
    }).join('') + '</ul><p class="yer-dlg-p">' +
      L('Các ô còn thiếu sẽ được đánh dấu viền đỏ trên màn hình.', 'Missing fields will be outlined in red on the page.') + '</p>';
  }
  /* Icon AI Summary: hai ngôi sao lấp lánh (chị chốt 16/12/2026, thay bxs-magic-wand vì trông như cây bút chỉnh sửa). Boxicons không có hình này. */
  function aiIcon() {
    return '<svg class="yer-ai-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 4.5l2.1 5.4 5.4 2.1-5.4 2.1L10 19.5l-2.1-5.4L2.500 12l5.400-2.100z"/>' +
      '<path d="M18.500 2.500l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z"/></svg>';
  }
  /* Nút icon Lịch sử chỉnh sửa trong cụm nút của box, cạnh nút tải (E-05, M-06, chị chốt 16/12/2026). Tên hiện ngay trên nút khi rê chuột. */
  function historyBtn(id, label) {
    return '<span class="pms-tip"><button class="btn btn-outline sb-icon-action" type="button" id="' + id + '" aria-label="' + label + '">' +
      '<i class="bx bx-history"></i></button><span class="pms-tip-body" role="tooltip">' + label + '</span></span>';
  }
  /* Đặt tooltip .pms-tip-body ngay trên nút (thiếu chỗ thì dưới), giữ trong màn hình, mũi tên chỉ đúng nút. */
  function placeTip(e) {
    var host = e.target && e.target.closest ? e.target.closest('.pms-tip') : null;
    var body = host && host.querySelector('.pms-tip-body');
    if (!body) return;
    var trigger = host.firstElementChild === body ? host : host.firstElementChild;
    if (host.classList.contains('clamp')) host.classList.toggle('cut', trigger.scrollHeight > trigger.clientHeight + 2);
    var r = trigger.getBoundingClientRect();
    var w = body.offsetWidth, h = body.offsetHeight, gap = 8, pad = 8;
    var cx = r.left + r.width / 2;
    var left = Math.min(Math.max(cx - w / 2, pad), window.innerWidth - w - pad);
    var below = r.top - h - gap < pad;
    body.classList.toggle('below', below);
    body.style.left = left + 'px';
    body.style.top = (below ? r.bottom + gap : r.top - h - gap) + 'px';
    body.style.setProperty('--tip-x', Math.min(Math.max(cx - left, 10), w - 10) + 'px');
  }

  /* ═══ 1. Rating selector ════════════════════════
     Dùng đúng ô <select> của Mid-Year Review trong E-01, không dựng control riêng:
     điểm từng mục tiêu là .sc-select (1-5), điểm toàn diện là .op-select (1-5 bước 0.5).
     ENH-E13 chỉ thêm hai thứ mà MYR còn thiếu:
       - TÊN MỨC hiện cạnh ô chọn, kể cả mức lẻ (MYR đang để trống mức .5).
       - ĐỊNH NGHĨA MỨC hiện ngay sau khi chọn, và tra lại được ở ⓘ sau khi gửi.
     opts: { value, step:'int'|'half', readonly, disabled, compact,
             label, required, onChange }                                     */
  /* Tên mức điểm dùng MỘT màu cho mọi mức 1-5 (chị chốt 07/10/2026): xanh dương của mức 4 (`lbl-good`), không đổi màu theo điểm */
  var TONE = { 5: 'lbl-good', 4: 'lbl-good', 3: 'lbl-good', 2: 'lbl-good', 1: 'lbl-good' };

  function rating(el, opts) {
    injectCss();
    opts = opts || {};
    var state = { value: opts.value == null ? null : Number(opts.value) };
    var half = opts.step === 'half';
    var stepv = half ? 0.5 : 1;

    function values() {
      var out = [], v;
      for (v = 1; v <= 5.0001; v += stepv) out.push(Math.round(v * 10) / 10);
      return out;
    }
    function isHalf(v) { return Math.abs(v % 1) > 0; }
    function fmtNum(v) { return isHalf(v) ? v.toFixed(1) : String(v); }
    function nameOf(v) {
      return isHalf(v) ? (window.PMSYer ? window.PMSYer.scoreLabel(v, lang()) : '') : levelName(v);
    }
    function toneOf(v) { return TONE[Math.floor(v)] || ''; }

    // Tên mức in đậm, nhất quán ở mọi mức: mức nguyên đậm cả tên, mức nửa bậc đậm hai tên mức, chữ nối thường (04/10/2026)
    function nameHtml(v) {
      var n = nameOf(v);
      if (!isHalf(v)) return '<strong>' + esc(n) + '</strong>';
      var m = String(n).match(/^(Giữa mức |Between )(.+?)( và | and )(.+)$/);
      return m ? esc(m[1]) + '<strong>' + esc(m[2]) + '</strong>' + esc(m[3]) + '<strong>' + esc(m[4]) + '</strong>' : esc(n);
    }
    function nameTag(v) {
      var n = nameOf(v);
      if (!n) return '';
      // Bọc chữ trong một span: chip là inline-flex, để chữ và thẻ đậm làm con trực tiếp thì mất khoảng trắng giữa chúng
      return '<span class="sc-lbl show ' + toneOf(v) + '"><span class="sc-lbl-tx">' + nameHtml(v) + '</span></span>';
    }
    /* Ô định nghĩa có tiêu đề riêng: không có nó thì đoạn chữ nằm trơ dưới ô nhận xét,
       người đọc không biết đây là giải thích mức điểm hay là gợi ý viết nhận xét.
       Tiêu đề chỉ dùng cho ô trên màn; tooltip đã có aria-label nên không lặp lại. */
    function defPanel(v) {
      return '<div class="rt-def">' +
        '<div class="rt-def-hd"><i class="bx bx-info-circle"></i>' +
        esc(lang() === 'en' ? 'What this rating means' : 'Ý nghĩa thang điểm') + '</div>' +
        definitionHtml(v) + '</div>';
    }

    function tipHtml(v) {
      return '<span class="pms-tip"><span class="rt-i" tabindex="0" role="button" aria-label="' +
        esc(lang() === 'en' ? 'Rating definition' : 'Định nghĩa mức điểm') + '">i</span>' +
        '<span class="pms-tip-body" role="tooltip">' + definitionHtml(v) + '</span></span>';
    }

    function renderReadonly() {
      if (state.value == null) {
        el.innerHTML = opts.compact ? '<div class="ql-dash">—</div>' : '<span class="rt-empty">—</span>';
        return;
      }
      if (opts.compact) { el.innerHTML = '<div class="ql-val">' + fmtNum(state.value) + '</div>'; return; }
      // Tên mức và ⓘ đi cùng nhau: xuống dòng thì xuống cả cụm, ⓘ không đứng lẻ một dòng (04/10/2026)
      el.innerHTML = '<div class="rt-line"><span class="ql-val">' + fmtNum(state.value) + '</span>' +
        '<span class="rt-tagline">' + nameTag(state.value) + (half ? tipHtml(state.value) : '') + '</span></div>';
    }

    function renderEditable() {
      var val = state.value;
      var head = opts.label
        ? '<span class="op-score-lbl">' + esc(opts.label) +
          (opts.required ? '<span style="color:#dc2626;margin-left:2px">*</span>' : '') + '</span>'
        : '';
      // Chưa chọn thì ô tự nói cách dùng, thay cho dấu gạch ngang (§41.1)
      var sel = '<select class="' + (half ? 'op-select' : 'sc-select') + (val == null ? ' rt-unset' : '') + '"' +
        (opts.disabled ? ' disabled' : '') +
        ' aria-label="' + esc(opts.label || (lang() === 'en' ? 'Rating' : 'Điểm đánh giá')) + '">' +
        '<option value="">' + (lang() === 'en' ? 'Select 1-5' : 'Chọn điểm 1-5') + '</option>' +
        values().map(function (v) {
          return '<option value="' + v + '"' + (val === v ? ' selected' : '') + '>' + fmtNum(v) + '</option>';
        }).join('') + '</select>';

      // Ô điểm trong lưới chỉ rộng 64px nên chỉ có chỗ cho ô chọn
      if (opts.compact) { el.innerHTML = sel; bind(); return; }

      // ⓘ chỉ xuất hiện sau khi đã gửi (nhánh renderReadonly). Đang nhập thì định nghĩa
      // đã nằm sẵn ở ô ngay bên dưới nên thêm ⓘ là thừa.
      // Định nghĩa chỉ hiện với điểm toàn diện và chỉ sau khi đã chọn điểm.
      // opts.defInto cho phép màn hình đặt ô định nghĩa ở chỗ khác, ví dụ dưới ô nhận xét.
      var defHtml = (half && val != null) ? defPanel(val) : '';
      var defBox = opts.defInto ? document.querySelector(opts.defInto) : null;
      el.innerHTML = '<div class="rt-line">' + head + sel +
          (val == null ? '' : nameTag(val)) + '</div>' + (defBox ? '' : defHtml);
      if (defBox) defBox.innerHTML = defHtml;
      bind();
    }

    function bind() {
      var sel = el.querySelector('select');
      if (!sel || opts.disabled) return;
      sel.addEventListener('change', function () {
        state.value = sel.value === '' ? null : Number(sel.value);
        renderEditable();
        if (opts.onChange) opts.onChange(state.value);
        if (window.PMSUi && window.PMSUi.dirty) window.PMSUi.dirty.mark();
      });
    }

    function draw() { (opts.readonly ? renderReadonly : renderEditable)(); }
    draw();

    return {
      el: el,
      get value() { return state.value; },
      set: function (v) { state.value = v == null ? null : Number(v); draw(); },
      setReadonly: function (ro) { opts.readonly = !!ro; draw(); },
      redraw: draw
    };
  }

  /* ═══ 2. Tab chu kỳ ═════════════════════════════════════
     opts: { active:'goals'|'myr'|'yer', items:[{key,label,state,openFrom,disabled,dot}], onSelect }
     state = nhãn theo việc người dùng cần làm, không dùng "đang diễn ra".  */
  var TAB_ICON = { goals: 'bx-target-lock', myr: 'bx-calendar-star', yer: 'bx-calendar-check' };

  function tabs(el, opts) {
    injectCss();
    opts = opts || {};
    var items = opts.items || [];

    function draw() {
      el.className = 'yt';
      el.setAttribute('role', 'tablist');
      el.innerHTML = items.map(function (it) {
        var on = it.key === opts.active;
        var off = !!it.disabled;
        var tipText = off && it.openFrom
          ? (lang() === 'en' ? 'Opens on ' : 'Bắt đầu từ ') + it.openFrom
          : '';
        var inner =
          '<span class="yt-name">' + (it.dot && !on ? '<span class="yt-dot"></span>' : '') +
            '<i class="bx ' + (TAB_ICON[it.key] || 'bx-file') + '"></i>' + esc(it.label) + '</span>' +
          (it.state ? '<span class="yt-state">' + esc(it.state) + '</span>' : '');
        var btn = '<button type="button" class="yt-btn' + (on ? ' on' : '') + (off ? ' off' : '') +
          '" role="tab" aria-selected="' + on + '"' + (off ? ' aria-disabled="true"' : '') +
          ' data-key="' + it.key + '">' + inner + '</button>';
        return tipText
          ? '<span class="pms-tip">' + btn + '<span class="pms-tip-body" role="tooltip">' + esc(tipText) + '</span></span>'
          : btn;
      }).join('');

      el.querySelectorAll('.yt-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var it = items.filter(function (x) { return x.key === b.dataset.key; })[0];
          if (!it || it.disabled || it.key === opts.active) return;
          // Enh 12: chặn khi còn dữ liệu chưa lưu
          window.PMSUi.dirty.guard(function () {
            opts.active = it.key;
            draw();
            if (opts.onSelect) opts.onSelect(it.key);
          });
        });
      });
    }
    draw();
    return {
      el: el,
      setActive: function (k) { opts.active = k; draw(); },
      setItems: function (list) { items = list; draw(); },
      redraw: draw
    };
  }

  /* ── Nút Tiến trình đánh giá + popover (chị chọn phương án 1, 07/10/2026; dải quy trình đã bỏ ở mọi màn YER, 08/10/2026) ──
     opts.link (YER, chị chốt 15/12/2026, góp ý UT C2 + H6): dạng chữ `Tiến trình k/n`, không viền, icon hành trình có chấm nhấp nháy,
     đứng đầu cụm bên phải của hàng nút sát nội dung. Không có opts.link (màn Talent) thì giữ nút cũ.
     Nút nằm cạnh các nút thao tác của tab (M-06: trước AI Summary; E-05: trước Lưu nháp, Gửi; M-05: cuối hàng chọn vai).
     Nhãn nút cố định `Tiến trình đánh giá`, không ghi bước đang ở (chị chốt 08/10/2026). Bấm thì mở popover đủ các bước:
     người phụ trách, hạn, bước đang mở tô hồng.
     items: danh sách bước ({ name, domain, date, state: 'done' | 'open' | 'todo' }); date lấy từ Y.stepDueText. */
  function procMenu(items, opts) {
    injectCss();
    opts = opts || {};
    var en = lang() === 'en';
    var rows = items.map(function (it, i) {
      var st = it.state || 'todo';
      return '<li class="yer-proc-row ' + esc(st) + '">' +
        '<span class="yer-proc-dot">' + (st === 'done' ? '<i class="bx bx-check"></i>' : (i + 1)) + '</span>' +
        '<span class="yer-proc-name">' + esc(it.name) + (it.domain ? ' <span class="yer-proc-dom">(' + esc(it.domain) + ')</span>' : '') + '</span>' +
        '<span class="yer-proc-date">' + esc(it.date || '') + '</span></li>';
    }).join('');
    var trigger;
    if (opts.link) {
      /* Kiểu chữ của YER: số bước là bước đang mở, hoặc bước kế tiếp khi đang ở giữa hai bước; xong hết thì n/n */
      var openIdx = -1, done = 0;
      items.forEach(function (it, i) { if (it.state === 'open' && openIdx < 0) openIdx = i; if (it.state === 'done') done++; });
      var k = openIdx >= 0 ? openIdx + 1 : Math.min(done + 1, items.length);
      if (done === items.length) k = items.length;
      var key = (opts.title || '') + '|' + k;
      trigger = '<button type="button" class="yer-proc-btn yer-proc-link' + (procSeen(key) ? ' seen' : '') + '" data-proc-key="' + esc(key) + '"' +
        ' aria-haspopup="true" aria-expanded="false" aria-label="' + esc((en ? 'Progress: step ' : 'Tiến trình: bước ') + k + '/' + items.length) + '">' +
        '<span class="yer-proc-ico"><i class="bx bx-trip"></i><span class="yer-proc-ping"></span></span>' +
        esc(en ? 'Progress' : 'Tiến trình') + '<span class="yer-proc-step">' + k + '/' + items.length + '</span>' +
        '<i class="bx bx-chevron-down yer-proc-chev"></i></button>';
    } else {
      trigger = '<button type="button" class="btn btn-outline btn-sm yer-proc-btn" aria-haspopup="true" aria-expanded="false">' +
        '<i class="bx bx-directions"></i>' + esc(en ? 'Review progress' : 'Tiến trình đánh giá') +
        '<i class="bx bx-chevron-down yer-proc-chev"></i></button>';
    }
    return '<div class="yer-proc">' + trigger +
      '<div class="yer-proc-pop" role="dialog" aria-label="' + esc(opts.title || '') + '" hidden>' +
        '<div class="yer-proc-hd">' + esc(opts.title || '') + '</div>' +
        '<ol class="yer-proc-list">' + rows + '</ol></div></div>';
  }
  /* Đã mở popover ở bước nào thì thôi nhấp nháy ở bước đó (lưu trên trình duyệt); sang bước mới thì khóa mới, nhấp nháy lại */
  function procSeen(key) {
    try { return !!JSON.parse(localStorage.getItem('pms-proc-seen') || '{}')[key]; } catch (e) { return false; }
  }
  function markProcSeen(key) {
    try {
      var m = JSON.parse(localStorage.getItem('pms-proc-seen') || '{}');
      m[key] = true;
      localStorage.setItem('pms-proc-seen', JSON.stringify(m));
    } catch (e) { /* trình duyệt chặn lưu thì chỉ tắt trong lần xem này */ }
    document.querySelectorAll('.yer-proc-link[data-proc-key]').forEach(function (b) { if (b.dataset.procKey === key) b.classList.add('seen'); });
  }
  function closeProc(except) {
    document.querySelectorAll('.yer-proc-pop').forEach(function (pop) {
      if (pop === except) return;
      pop.hidden = true;
      var b = pop.parentElement && pop.parentElement.querySelector('.yer-proc-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  // Một bộ lắng nghe cho mọi nút Tiến trình đánh giá: màn dựng lại nhiều lần nên không gắn theo từng nút
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.yer-proc-btn');
    if (btn) {
      var pop = btn.parentElement.querySelector('.yer-proc-pop');
      var open = pop.hidden;
      closeProc(pop);
      pop.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && btn.dataset.procKey) markProcSeen(btn.dataset.procKey);
      return;
    }
    if (!(e.target.closest && e.target.closest('.yer-proc-pop'))) closeProc(null);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeProc(null); });

  /* ═══ 4. Tourguide (ENH-E14) ════════════════════════════
     items: [{ sel, title, text, place:'auto'|'top'|'bottom' }]
     Bước nào không tìm thấy phần tử thì bỏ qua, để tour không chết khi màn
     hình đổi theo vai hoặc theo ngày hệ thống.                              */
  // Màn hình render lại nhiều lần (đổi ngôn ngữ, đổi nhân sự), nên phải chặn
  // trường hợp hai tour cùng mở chồng lên nhau.
  var tourSeenMem = {}, tourBusy = false;

  function tourSeen(key) {
    if (!key) return false;
    if (window.PMSStore) {
      var a = window.PMSStore.admin('tourSeen');
      return !!(a && a[key]);
    }
    return !!tourSeenMem[key];
  }
  function markTourSeen(key) {
    if (!key) return;
    tourSeenMem[key] = true;
    if (window.PMSStore) window.PMSStore.setAdmin('tourSeen', (function () { var o = {}; o[key] = true; return o; })());
  }

  function startTour(items, opts) {
    injectCss();
    opts = opts || {};
    if (tourBusy) return;
    var list = (items || []).filter(function (it) { return document.querySelector(it.sel); });
    if (!list.length) return;
    tourBusy = true;
    list.forEach(function (it) { unfold(document.querySelector(it.sel)); });

    var i = 0, hole, card, catcher;

    function cleanup() {
      tourBusy = false;
      document.body.classList.remove('pms-tour-open');
      [hole, card, catcher].forEach(function (n) { if (n) n.remove(); });
      hole = card = catcher = null;
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      document.removeEventListener('keydown', onKey, true);
    }
    function finish() { markTourSeen(opts.key); cleanup(); if (opts.onEnd) opts.onEnd(); }

    function place() {
      var it = list[i];
      var node = document.querySelector(it.sel);
      if (!node) { return; }
      var r = node.getBoundingClientRect(), pad = 6;
      hole.style.top = Math.max(4, r.top - pad) + 'px';
      hole.style.left = Math.max(4, r.left - pad) + 'px';
      hole.style.width = (r.width + pad * 2) + 'px';
      hole.style.height = (r.height + pad * 2) + 'px';

      var ch = card.offsetHeight, cw = card.offsetWidth;
      var below = window.innerHeight - r.bottom;
      var top = (it.place === 'top' || (it.place !== 'bottom' && below < ch + 24))
        ? Math.max(8, r.top - ch - 12)
        : Math.min(window.innerHeight - ch - 8, r.bottom + 12);
      var left = Math.min(Math.max(12, r.left), window.innerWidth - cw - 12);
      card.style.top = Math.round(top) + 'px';
      card.style.left = Math.round(left) + 'px';
    }

    function draw() {
      var en = lang() === 'en';
      var it = list[i];
      var node = document.querySelector(it.sel);
      // Cuộn tức thì, không dùng behavior:'smooth'. Cuộn mượt chạy bất đồng bộ nên
      // place() đo toạ độ giữa chừng và vùng sáng nằm sai chỗ.
      if (node && node.scrollIntoView) node.scrollIntoView({ block: 'center' });
      card.innerHTML =
        '<button type="button" class="tg-skip" data-go="end" aria-label="' +
          esc(en ? 'Skip guide' : 'Bỏ qua hướng dẫn') + '"><i class="bx bx-x"></i></button>' +
        '<div class="tg-head"><img class="tg-mascot" src="../assets/mascot/' + esc(it.pose || 'think.png') + '" alt="">' +
        '<div><div class="tg-step">' + esc((en ? 'Step ' : 'Bước ') + (i + 1) + '/' + list.length) + '</div>' +
        '<div class="tg-ti">' + esc(it.title) + '</div>' +
        '<div class="tg-tx">' + esc(it.text) + '</div></div></div>' +
        '<div class="tg-ft"><span class="tg-dots">' + list.map(function (_, k) {
          return '<span class="tg-dot' + (k === i ? ' on' : '') + '"></span>';
        }).join('') + '</span>' +
        (i > 0 ? '<button type="button" class="pms-btn pms-btn-quiet" data-go="prev">' +
          esc(en ? 'Back' : 'Quay lại') + '</button>' : '') +
        '<button type="button" class="pms-btn pms-btn-default" data-go="next">' +
          esc(i === list.length - 1 ? (en ? 'Done' : 'Xong') : (en ? 'Next' : 'Tiếp theo')) + '</button></div>';

      card.querySelectorAll('[data-go]').forEach(function (b) {
        b.addEventListener('click', function () {
          var go = b.dataset.go;
          if (go === 'end') { finish(); return; }
          if (go === 'prev') { i--; draw(); place(); return; }
          if (i === list.length - 1) { finish(); return; }
          i++; draw(); place();
        });
      });
      // Đo ngay sau khi cuộn, rồi đo lại ở khung hình kế tiếp cho chắc
      place();
      requestAnimationFrame(place);
    }

    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); if (i < list.length - 1) { i++; draw(); } else finish(); }
      if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); i--; draw(); }
    }

    catcher = document.createElement('div');
    catcher.className = 'tg-catch';
    catcher.addEventListener('click', function () { finish(); });
    hole = document.createElement('div');
    hole.className = 'tg-hole';
    card = document.createElement('div');
    card.className = 'tg-card';
    card.setAttribute('role', 'dialog');
    card.addEventListener('click', function (e) { e.stopPropagation(); });
    document.body.classList.add('pms-tour-open');
    document.body.appendChild(catcher);
    document.body.appendChild(hole);
    document.body.appendChild(card);

    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    document.addEventListener('keydown', onKey, true);
    draw();
  }

  /* ═══ 5. Cảnh báo dữ liệu chưa lưu ══════════════════════ */
  var dirtyState = { on: false, onSaveDraft: null };

  function watchDirty(scope) {
    scope = scope || document;
    ['input', 'change'].forEach(function (evt) {
      scope.addEventListener(evt, function (e) {
        var el = e.target;
        if (!el || !el.matches) return;
        if (el.matches('input,textarea,select,[contenteditable="true"]')) dirtyState.on = true;
      }, true);
    });
    window.addEventListener('beforeunload', function (e) {
      if (!dirtyState.on) return;
      e.preventDefault();
      e.returnValue = '';
    });
  }

  function guard(proceed) {
    if (!dirtyState.on) { proceed(); return; }
    var en = lang() === 'en';
    dialog({
      title: en ? 'Your changes have not been saved' : 'Nội dung chưa được lưu',
      text: en
        ? 'You have entered or edited content that is not saved yet. If you leave now, those changes will be lost.'
        : 'Bạn đã nhập hoặc chỉnh sửa một số nội dung nhưng chưa lưu. Nếu rời khỏi lúc này, các thay đổi sẽ bị mất.',
      buttons: [
        { label: en ? 'Leave without saving' : 'Rời đi, không lưu', variant: 'quiet', act: function () {
            dirtyState.on = false;
            proceed();
          } },
        { label: en ? 'Keep editing' : 'Tiếp tục chỉnh sửa', variant: 'quiet', act: function () {} },
        { label: en ? 'Save draft' : 'Lưu nháp', variant: 'default', icon: 'bx-save', act: function () {
            if (dirtyState.onSaveDraft) dirtyState.onSaveDraft();
            dirtyState.on = false;
            toast(en ? 'Draft saved' : 'Đã lưu nháp');
            proceed();
          } }
      ]
    });
  }

  /* ═══ 6. Dialog + toast ═════════════════════════════════ */
  function dialog(opts) {
    injectCss();
    /* Popup của màn YER (chị chốt 21/12/2026): `Quản lý trực tiếp` ghi đủ ở lần nhắc đầu (tiêu đề hoặc dòng đầu), các lần sau `QLTT`;
       không áp cho màn khác dùng chung khung popup */
    var isYer = !!document.querySelector('#yer-root, #yer-mgr-detail-root, #yer-mgr-root');
    if (isYer && opts.html != null) {
      opts = Object.assign({}, opts, { html: /Quản lý trực tiếp/.test(String(opts.title || '')) ? abbrLm(opts.title, opts.html) : abbrLmAfterFirst(opts.html) });
    }
    var ov = document.createElement('div');
    ov.className = 'pms-ov open';
    ov.innerHTML =
      '<div class="pms-dlg" role="dialog" aria-modal="true">' +
        '<div class="pms-dlg-bd">' +
          // locked (popup hết phiên, F1): không có dấu x, bấm ra ngoài hay Esc không đóng, con trỏ không ra khỏi popup
          (opts.locked ? '' : '<button type="button" class="pms-dlg-x" aria-label="' +
            esc(lang() === 'en' ? 'Close' : 'Đóng') + '"><i class="bx bx-x"></i></button>') +
          '<div class="pms-dlg-ti">' + esc(opts.title || '') + '</div>' +
          // opts.html chỉ dùng cho nội dung do chính prototype dựng, không nhận dữ liệu người nhập
          '<div class="pms-dlg-tx">' + (opts.html != null ? opts.html : esc(opts.text || '')) + '</div>' +
        '</div>' +
        '<div class="pms-dlg-ft"></div>' +
      '</div>';
    if (opts.className) ov.querySelector('.pms-dlg').classList.add(opts.className);
    var foot = ov.querySelector('.pms-dlg-ft'), box = ov.querySelector('.pms-dlg');
    box.tabIndex = -1;
    (opts.buttons || []).forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pms-btn pms-btn-' + (b.variant || 'outline');
      btn.innerHTML = (b.icon ? '<i class="bx ' + b.icon + '"></i>' : '') + esc(b.label);
      btn.addEventListener('click', function () { close(); if (b.act) b.act(); });
      foot.appendChild(btn);
    });
    function keepIn(e) { if (!ov.contains(e.target)) box.focus(); }
    function close() { ov.remove(); document.removeEventListener('keydown', onKey); document.removeEventListener('focusin', keepIn); }
    if (opts.locked) document.addEventListener('focusin', keepIn);
    function onKey(e) { if (e.key === 'Escape' && !opts.locked) { close(); if (opts.onDismiss) opts.onDismiss(); } }
    document.addEventListener('keydown', onKey);
    if (!opts.locked) ov.querySelector('.pms-dlg-x').addEventListener('click', function () {
      close(); if (opts.onDismiss) opts.onDismiss();
    });
    ov.addEventListener('click', function (e) {
      if (e.target === ov && !opts.locked) { close(); if (opts.onDismiss) opts.onDismiss(); }
    });
    // Popup của màn YER: cụm ngày giờ không bị ngắt dòng (chị chốt 21/12/2026); không áp cho màn khác dùng chung khung popup
    if (isYer) keepDates(box);
    document.body.appendChild(ov);
    var primary = foot.querySelector('.pms-btn-default') || foot.querySelector('button');
    // Popup khóa màn: đặt con trỏ vào khung popup, không chọn sẵn nút
    if (opts.locked) box.focus(); else if (primary) primary.focus();
    return { close: close, node: ov };
  }

  /* ═══ Lịch sử chỉnh sửa, chung cho E-05, M-05, M-06 (§8.2, chị chốt 16/12/2026) ═══════════
     Mỗi lần gửi / lưu là một khối thu gọn được (<details>), mới nhất ở trên và mở sẵn, không có nút mở rộng tất cả (chị bỏ 16/12/2026). Trong khối là bảng Nội dung - Trước - Sau, chỉ gồm phần có thay đổi;
     lần đầu không có gì để so nên chỉ ghi điểm (QL cấp 2, HOD thêm nhận xét). who: 'nv' | 'lm' | 'lm2' | 'hod'. */
  function historyHtml(who, p) {
    var Y = window.PMSYer, lg = lang(), en = lg === 'en';
    function T(vi, e) { return en ? e : vi; }
    var list = Y.historyVersions(who, p, lg);
    if (!list.length) return '';
    var sent = who === 'nv' || who === 'lm', cur = who === 'nv' ? {} : Y.actors(p)[who] || {};
    var named = list.some(function (v) { return v.prev; }); // đã đổi người đánh giá thì mới cần ghi ai gửi (§13.3)
    var ROLE = { lm: ['QLTT', 'line manager'], lm2: ['QL cấp 2', 'second-level manager'], hod: ['HOD', 'head of department'] };
    function up(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function cell(v) { return v === '' ? '—' : esc(v); }
    // Điểm: một dòng `tên - cũ → mới`; nhận xét: hai cột Trước, Sau. Không có thay đổi loại nào thì không hiện nhóm đó
    function group(rows, kind) {
      var list = rows.filter(function (r) { return r.kind === kind; });
      if (!list.length) return '';
      return '<div class="yer-hist-g"><div class="yer-hist-gt">' + (kind === 'score' ? T('Điểm đã sửa', 'Ratings changed') : T('Nhận xét đã sửa', 'Comments changed')) + '</div>' +
        list.map(function (r) {
          return kind === 'score'
            ? '<div class="yer-hist-r"><span class="pms-tip clamp"><span class="yer-hist-nm">' + esc(r.name) + '</span><span class="pms-tip-body" aria-hidden="true">' + esc(r.name) +
                '</span></span><span class="yer-hist-sc">' + cell(r.before) + ' → <strong>' + cell(r.after) + '</strong></span></div>'
            : '<div class="yer-hist-c">' + (r.name ? '<div class="yer-hist-ct">' + esc(r.name) + '</div>' : '') + '<div class="yer-hist-2"><div class="old"><small>' + T('Trước', 'Before') + '</small>' +
                cell(r.before) + '</div><div class="new"><small>' + T('Sau', 'After') + '</small>' + cell(r.after) + '</div></div></div>';
        }).join('') + '</div>';
    }
    var items = list.slice().reverse().map(function (v, i) {
      var day = Y.fmt(v.at, lg), by = v.by || cur;
      var title = T(sent ? 'Gửi lần ' : 'Lưu lần ', sent ? 'Submission ' : 'Save ') + v.no + ' - ' + (v.time ? v.time + T(' ngày ', ' on ') + day : day);
      var count = !v.rows && v.no > 1 ? '' : !v.rows ? (sent ? T('Lần gửi đầu tiên', 'First submission') : T('Lần lưu đầu tiên', 'First save'))
        : v.rows.length ? v.rows.length + T(' thay đổi', v.rows.length === 1 ? ' change' : ' changes') : T('Không thay đổi nội dung', 'No content changes');
      var body = v.rows && v.rows.length
        ? group(v.rows, 'score') + group(v.rows, 'comment')
        : !v.rows ? '<div class="yer-hist-ln"><span>' + T('Điểm toàn diện:', 'Overall rating:') + '</span> <strong>' + (v.score == null ? '—' : esc(v.score)) + '</strong></div>' +
            (sent ? '' : '<div class="yer-hist-ln"><span>' + T('Nhận xét:', 'Comment:') + '</span> ' + cell(v.comment) + '</div>') : '';
      // Bản hết hiệu lực vì mục tiêu thay đổi trong hạn (§8.4)
      if (v.voided) body += '<div class="yer-hist-ln">' + (v.voided.kind === 'approve'
        ? T('Có mục tiêu mới được duyệt sau lần gửi này nên bạn cần đánh giá mục tiêu đó và gửi lại.', 'A new goal was approved after this submission, so you need to rate it and resubmit.')
        : v.voided.kind === 'update' ? T('Quản lý trực tiếp yêu cầu cập nhật mục tiêu sau lần gửi này nên bạn cần gửi lại.', 'Your line manager requested a goal update after this submission, so you need to resubmit.')
        : T('Bạn đã thu hồi mục tiêu sau lần gửi này nên cần gửi lại.', 'You withdrew a goal after this submission, so you need to resubmit.')) + '</div>';
      if (v.expired) body += '<div class="yer-hist-ln">' + T('Hết hạn chỉnh sửa mà bạn chưa gửi lại, hệ thống giữ bản này.', 'Editing closed before you resubmitted; the system kept this version.') + '</div>';
      // Không có gì để xem thì không có mũi tên, không bấm mở được
      var tag = body ? ['<details class="yer-hist"' + (i === 0 ? ' open' : '') + '><summary>', '</summary>', '</details>'] : ['<div class="yer-hist flat"><div class="yer-hist-hd">', '</div>', '</div>'];
      return tag[0] + '<i class="bx bx-chevron-right" aria-hidden="true"></i><strong>' + esc(title) + '</strong>' +
        (named ? '<span class="yer-hist-by">' + esc(up(v.prev ? Y.prevPicName(who, lg) : T(ROLE[who][0], ROLE[who][1])) + (by.login ? ' (' + by.login + ')' : '')) + '</span>' : '') +
        '<span class="yer-hist-n">' + esc(count) + '</span>' +
        (v.current ? '<span class="yer-log-cur"><i class="bx bx-check"></i>' + T('Đang được ghi nhận', 'Current') + '</span>' : '') + tag[1] +
        (body ? '<div class="yer-hist-bd">' + body + '</div>' : '') + tag[2];
    }).join('');
    return '<div class="yer-hists">' + items + '</div>';
  }

  /* ═══ Hết phiên làm việc (góp ý UT F1, chị chốt 16/12/2026, YER-SPEC §36.1) ═══════════
     Không thao tác, còn 5 phút: popup đếm ngược; đang nhập dở thì báo sẽ tự động lưu nháp, nút `Lưu nháp và đăng nhập lại` (không nhập gì thì `Đăng nhập lại`). Hết giờ: tự lưu nội dung đang nhập (ngoại lệ duy nhất của rule không tự lưu),
     popup khóa màn chỉ có `Đăng nhập lại`. Đăng nhập lại: về đúng màn, dựng lại từ bản đã lưu.
     Prototype không đếm giờ thật: cảnh báo chỉ mở từ tình huống có `session` hoặc nút `Sắp hết phiên` trên thanh demo, đếm ngược rút còn 20 giây.
     init({ again, restore }): again() = đang sửa bản đã gửi; restore() = dựng lại màn từ bản nháp. Lưu nháp dùng hàm đã đăng ký ở dirty.onSaveDraft. */
  var ses = { opts: null, timer: null, tick: null, dlg: null };
  function sesClear() {
    clearTimeout(ses.timer); clearInterval(ses.tick);
    if (ses.dlg) ses.dlg.close();
    ses.dlg = null;
  }
  function sesWarn(seconds) {
    if (!ses.opts) return;
    sesClear();
    var en = lang() === 'en', end = Date.now() + seconds * 1000, typed = dirtyState.on;
    function left() { var s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }
    ses.dlg = dialog({
      locked: true, className: 'pms-ses',
      title: en ? 'Your session is about to expire' : 'Phiên làm việc sắp hết',
      html: (en ? 'You will be signed out in ' : 'Bạn sẽ bị đăng xuất sau ') + '<strong class="pms-ses-left" role="timer">' + left() + '</strong>.' +
        (typed ? (en ? ' What you are entering will be <strong>saved as a draft automatically</strong>.' : ' Nội dung bạn đang nhập sẽ được <strong>tự động lưu nháp</strong>.') : ''),
      buttons: [{ label: typed ? (en ? 'Save draft and sign in again' : 'Lưu nháp và đăng nhập lại') : (en ? 'Sign in again' : 'Đăng nhập lại'),
        variant: 'default', icon: typed ? 'bx-save' : '', act: function () {
          if (typed && dirtyState.onSaveDraft) dirtyState.onSaveDraft();
          dirtyState.on = false;
          sesSignIn(typed);
        } }]
    });
    var node = ses.dlg.node.querySelector('.pms-ses-left');
    ses.tick = setInterval(function () { node.textContent = left(); if (Date.now() >= end) sesExpire(); }, 250);
  }
  // Prototype không có màn đăng nhập: bấm là coi như đã đăng nhập lại, về đúng màn và dựng từ bản nháp vừa lưu
  function sesSignIn(typed) {
    sesClear();
    if (ses.opts.restore) ses.opts.restore();
    if (typed) toast(lang() === 'en' ? 'Your content has been restored' : 'Đã khôi phục nội dung bạn đang nhập');
  }
  function sesExpire() {
    var typed = dirtyState.on, again = !!(ses.opts.again && ses.opts.again()), en = lang() === 'en';
    if (typed && dirtyState.onSaveDraft) dirtyState.onSaveDraft();
    dirtyState.on = false;
    sesClear();
    var kept = !typed ? '' : again
      ? (en ? 'The changes you were making are saved as a draft and <strong>not resubmitted</strong>. ' : 'Nội dung bạn đang sửa đã được lưu nháp, <strong>chưa gửi lại</strong>. ')
      : (en ? 'What you were entering is saved as a draft and <strong>not submitted</strong>. ' : 'Nội dung bạn đang nhập đã được lưu nháp, <strong>chưa gửi</strong>. ');
    ses.dlg = dialog({
      locked: true, className: 'pms-ses',
      title: en ? 'Your session has expired' : 'Phiên làm việc đã hết',
      html: kept + (en ? 'Sign in again to continue.' : 'Bạn đăng nhập lại để tiếp tục.'),
      buttons: [{ label: en ? 'Sign in again' : 'Đăng nhập lại', variant: 'default', act: function () { sesSignIn(typed); } }]
    });
    ses.dlg.node.classList.add('pms-ses-out');
  }
  /* Tình huống demo có `session`: gõ sẵn một câu vào ô nhận xét đầu tiên (chưa lưu) rồi 4 giây sau mở cảnh báo, để thấy nội dung được giữ lại. */
  function sesDemo() {
    sesClear();
    var id = window.PMSStore && window.PMSStore.session().scenario;
    var sc = (window.PMS_YER_SCENARIOS || []).filter(function (x) { return x.id === id; })[0];
    if (!ses.opts || !sc || !sc.session) return;
    ses.timer = setTimeout(function () {
      var box = document.querySelector('.yer-root .ev-content[contenteditable="true"],#yer-root .ev-content[contenteditable="true"],#yer-mgr-detail-root .ev-content[contenteditable="true"]');
      var text = lang() === 'en' ? sc.session.en : sc.session.vi;
      if (box && box.textContent.indexOf(text) < 0) {
        box.textContent = (box.textContent.trim() ? box.textContent.trim() + ' ' : '') + text;
        box.dispatchEvent(new Event('input', { bubbles: true }));
      }
      ses.timer = setTimeout(function () { sesWarn(20); }, 3000);
    }, 1000);
  }
  function sesInit(opts) {
    ses.opts = opts;
    document.addEventListener('pms:demo-change', function (e) { if (e.detail && e.detail.reason !== 'lang') sesDemo(); });
    sesDemo();
  }

  /* ═══ Mascot hướng dẫn (YER-SPEC §43) ═══════════
     Đứng ở góc phải thanh tab, rê chuột thì vẫy tay và hiện bóng thoại, bấm thì chạy tourguide; cuộn xuống thì bám mép
     phải màn hình. E-05 và M-06 cùng dùng, mỗi màn tự đưa câu chữ và các bước.
     opts: { tabs: phần tử .tabs, title, stepLabel, intro, outro, ariaLabel, onStart } */
  function mascotGuide(opts) {
    injectCss();
    var tabs = opts && opts.tabs;
    if (!tabs) return null;
    var old = document.getElementById('yer-mascot-guide');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.id = 'yer-mascot-guide';
    wrap.className = 'yer-mascot-guide';
    wrap.innerHTML = '<div class="yer-mascot-bubble" id="yer-mascot-bubble" role="tooltip">' +
      '<div class="yer-mascot-title">' + esc(opts.title || '') + '</div>' +
      '<div>' + esc(opts.intro || '') + '<span class="yer-mascot-step">' + esc(opts.stepLabel || '') + '</span>' + esc(opts.outro || '') + '</div></div>' +
      '<button type="button" class="yer-mascot-trigger" aria-label="' + esc(opts.ariaLabel || '') + '" aria-describedby="yer-mascot-bubble">' +
      '<img src="../assets/mascot/idle.png" alt=""><span class="yer-mascot-dot" aria-hidden="true"></span></button>';
    tabs.appendChild(wrap);
    var btn = wrap.querySelector('.yer-mascot-trigger');
    var img = wrap.querySelector('img');
    function pose(name) { img.src = '../assets/mascot/' + name; }
    btn.addEventListener('mouseenter', function () { pose('wave.png'); });
    btn.addEventListener('mouseleave', function () { pose('idle.png'); });
    btn.addEventListener('focus', function () { pose('wave.png'); });
    btn.addEventListener('blur', function () { pose('idle.png'); });
    btn.addEventListener('click', function () { btn.blur(); pose('cheer.png'); if (opts.onStart) opts.onStart(); });
    // Cuộn xuống thì mascot rời thanh tab và bám sát mép phải màn hình
    function syncStick() { wrap.classList.toggle('stuck', tabs.getBoundingClientRect().bottom < 8); }
    window.removeEventListener('scroll', mascotGuide._stick, true);
    window.removeEventListener('resize', mascotGuide._stick);
    mascotGuide._stick = syncStick;
    window.addEventListener('scroll', syncStick, true);
    window.addEventListener('resize', syncStick);
    syncStick();
    return wrap;
  }

  var toastEl = null, toastTimer = null;
  function toast(msg) {
    injectCss();
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pms-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<i class="bx bx-check-circle"></i><span>' + esc(msg) + '</span>';
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  window.PMSUi = {
    rating: rating,
    historyBtn: historyBtn,
    aiIcon: aiIcon,
    collapsible: collapsible,
    unfold: unfold,
    missingHtml: missingHtml,
    noteList: noteList,
    abbrLm: abbrLm,
    abbrLmAfterFirst: abbrLmAfterFirst,
    keepDates: keepDates,
    scrollToField: scrollToField,
    banner: banner,
    lateGoalChip: lateGoalChip,
    procMenu: procMenu,
    goalTab: goalTab,
    mascotGuide: mascotGuide,
    tabs: tabs,
    tour: {
      start: function (items, opts) { startTour(items, opts); },
      // chỉ chạy lần đầu của mỗi vai; sau đó người dùng tự bấm "Xem hướng dẫn"
      auto: function (items, opts) {
        opts = opts || {};
        if (tourSeen(opts.key) || tourBusy) return;
        // đánh dấu ngay để lần render kế tiếp trong lúc chờ không mở tour thứ hai
        tourBusy = true;
        setTimeout(function () { tourBusy = false; startTour(items, opts); }, opts.delay == null ? 400 : opts.delay);
      },
      seen: tourSeen,
      markSeen: markTourSeen
    },
    dialog: dialog,
    historyHtml: historyHtml,
    lateGoalNote: lateGoalNote,
    session: { init: sesInit, warn: sesWarn },
    toast: toast,
    fullLabel: fullLabel,
    definition: definition,
    dirty: {
      mark: function () { dirtyState.on = true; },
      clear: function () { dirtyState.on = false; },
      get isDirty() { return dirtyState.on; },
      watch: watchDirty,
      guard: guard,
      onSaveDraft: function (fn) { dirtyState.onSaveDraft = fn; }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectCss);
  } else { injectCss(); }
})();
