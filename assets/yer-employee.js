/* ═══════════════════════════════════════════════════════════
   YER Employee — nội dung tab End-Year Review của màn Nhân viên
   Bám đúng ngôn ngữ thiết kế của tab Mid-Year Review trong E-01:
   stepper-card, info-note, rv-section + rv-grid, section-cmt,
   overall-card, submit-banner. Chỉ khác ở các khối riêng của YER.
   Spec: YER-SPEC.md
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var Y, S, I, U;
  function lg(){ return I.lang(); }
  function L(vi, en){ return lg() === 'en' ? en : vi; }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
      return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' })[c];
    });
  }
  function el(id){ return document.getElementById(id); }

  var TYPE = {
    what:{ vi:'Mục tiêu công việc', en:'Work goals', icon:'bx-target-lock' },
    dev:{ vi:'Mục tiêu phát triển', en:'Development goals', icon:'bx-line-chart' },
    how:{ vi:'Mục tiêu hành vi', en:'Behavioral goals', icon:'bx-heart' }
  };
  // Năm giá trị cốt lõi: một nguồn ở yer-data.js, cùng câu chữ với tab Giữa năm (M-06 đọc chung)
  var CORE_VALUES = window.PMS_CORE_VALUES;

  var PRIO = { h:{vi:'Cao',en:'High',cls:'prio-h'}, m:{vi:'Trung bình',en:'Medium',cls:'prio-m'}, l:{vi:'Thấp',en:'Low',cls:'prio-l'} };

  var draft = null;

  /* ── dữ liệu ─────────────────────────────────────────── */
  function prof(){ var s = S.session(); return Y.profile(s.emp, s.date); }
  function actsOf(){ return S.acts(S.session().emp) || {}; }
  function deletedIds(){ return ((actsOf().deletedGoals || {}).ids) || []; }
  // Luật danh sách mục tiêu ở model (Y.reviewGoals), M-06 đọc cùng hàm; gồm cả mục tiêu QLTT thêm cho nhân viên thai sản (§33)
  function approvedGoals(p, type){
    return Y.reviewGoals(p, type);
  }
  /* Bản đang hiển thị ở chế độ chỉ xem: bản đã gửi. Đang chỉnh sửa lại bản đã gửi (§8)
     thì màn đọc bản nháp như lúc chưa gửi, nên trả về null. */
  function shown(p){ return (p.self && !p.selfEditing) ? p.self : null; }
  function loadDraft(){
    // Bản nháp mẫu của hồ sơ demo (lưu từ trước hạn, §27.1) chỉ dùng khi chưa có bản nháp đã lưu
    var seed = ((window.PMS_YER || {})[S.session().emp] || {}).selfDraft;
    if(seed && seed.at && Y.cmp(S.session().date, seed.at) < 0) seed = null;
    var d = actsOf().selfDraft || seed;
    /* Bản đã gửi hết hiệu lực vì mục tiêu thay đổi (§8.4): nội dung cũ thành bản nháp, trừ điểm của mục tiêu bị thu hồi hoặc được duyệt lại */
    var vp = prof();
    if(!actsOf().selfDraft && vp && vp.voidedSelf){
      var c = vp.voidedSelf.content;
      d = JSON.parse(JSON.stringify({ goalScores: c.goalScores || {}, howScores: c.howScores || {}, comments: c.comments || {}, overall: c.overall || {} }));
      vp.voidedSelf.changes.forEach(function(x){ delete d.goalScores[x.id]; });
    }
    draft = d ? JSON.parse(JSON.stringify(d)) : { goalScores:{}, howScores:{}, comments:{}, overall:{} };
    draft.goalScores = draft.goalScores || {}; draft.howScores = draft.howScores || {};
    draft.comments = draft.comments || {}; draft.overall = draft.overall || {};
  }
  function saveDraft(silent){
    S.setAct(S.session().emp, 'selfDraft', draft);
    U.dirty.clear();
    // Đang sửa bản đã gửi: lưu nháp chưa phải là gửi (chị góp ý 30/12/2026)
    var editing = (prof() || {}).selfEditing;
    if(!silent) U.toast(editing ? L('Đã lưu nháp. Bấm Gửi lại Tự đánh giá để QLTT thấy bản mới.','Draft saved. Choose Resubmit self assessment so your line manager sees the new version.')
      : L('Đã lưu nháp','Draft saved'));
  }

  /* ── mảnh dùng lại ───────────────────────────────────── */
  /* Ô bắt buộc điền đánh dấu bằng sao đỏ ngay trên nhãn của ô đó,
     không dùng nhãn "Bắt buộc" ở góc panel nữa. */
  function req(){
    return '<span class="yer-req" aria-hidden="true">*</span>' +
      '<span class="sr-only">' + L(' bắt buộc',' required') + '</span>';
  }

  function editorHtml(id, placeholder, max, value, counterId, readonly){
    if(readonly){
      return '<div class="ev-editor-wrap yer-ed-ro"><div class="ev-content" id="' + id + '">' +
        (value ? esc(value) : '<span class="yer-ed-empty">—</span>') + '</div></div>';
    }
    return '<div class="ev-editor-wrap"><div class="ev-toolbar" onmousedown="event.preventDefault()">' +
      '<button class="ev-tb-btn" onclick="edCmd(\'bold\')" title="Bold"><span style="font-weight:700;font-size:12px">B</span></button>' +
      '<button class="ev-tb-btn" onclick="edCmd(\'italic\')" title="Italic"><span style="font-style:italic;font-size:12px">I</span></button>' +
      '<button class="ev-tb-btn" onclick="edCmd(\'underline\')" title="Underline"><span style="text-decoration:underline;font-size:12px">U</span></button>' +
      '<span class="ev-tb-sep"></span>' +
      '<button class="ev-tb-btn" onclick="edCmd(\'insertUnorderedList\')" title="List"><i class="bx bx-list-ul" style="font-size:14px"></i></button>' +
      '</div><div class="ev-content" contenteditable="true" data-placeholder="' + esc(placeholder) + '" id="' + id +
        '" oninput="edCount(this,\'' + counterId + '\',' + max + ')">' + esc(value||'') + '</div></div>' +
      '<div class="char-ct" id="' + counterId + '">' + String(value||'').length + ' / ' + max + '</div>';
  }
  /* ── quy trình và thời gian (ENH-E14) ────────────────────
     Chỉ còn nút Tiến trình đánh giá trên hàng thao tác (PMSUi.procMenu); dải quy trình đã bỏ (chị chốt 08/10/2026).
     Mọi bước chỉ hiện hạn chót, bước của từng vai ghi đủ 18:00 (Y.stepDueText). */
  var EMP_STEPS = ['self', 'lm', 'lm2', 'hod', 'publish'];   // nhân viên không cần thấy bước nội bộ của HR

  function stepItems(){
    var s = S.session();
    var p = prof();
    var who = p ? Y.actors(p) : {};
    return window.PMS_YER_TIMELINE.steps
      .filter(function(st){ return EMP_STEPS.indexOf(st.key) >= 0; })
      .map(function(st){
        var state = Y.stepState(st.key, s.date);
        var person = who[st.key];
        return {
          key: st.key,
          name: lg()==='en' ? st.en : st.vi,
          // Bước Công bố kết quả không gắn với một người cụ thể nên không có domain
          domain: person ? person.login : '',
          date: Y.stepDueText(st.key, lg()),
          state: state === 'open' ? 'open' : state === 'closed' ? 'done' : 'todo'
        };
      });
  }

  /* ── mascot tour guide (ENH-E14) ─────────────────────────
     Tour chỉ bắt đầu khi người dùng bấm mascot. Mỗi trạng thái chỉ giữ lại
     những bước đang có và đang thực hiện được trên màn hình.                 */
  function tourItems(p){
    var items = [
      // Chỉ tô đúng tab Đánh giá cuối năm, không tô cả ba tab
      { sel: '#tab-yer', pose: 'wave.png',
        title: L('Bạn đang ở Đánh giá cuối năm','You are in Year-End Review'),
        text:  L('Ba tab Danh sách mục tiêu, Đánh giá giữa năm và Đánh giá cuối năm thuộc cùng một chu kỳ. Nhãn trên hai tab đánh giá cho biết kỳ đó đang diễn ra hay đã hoàn tất.',
                 'Goals, Mid-Year Review and Year-End Review belong to the same cycle. The label on each review tab shows whether that cycle is active or completed.') },
      { sel: '#yer-root .yer-proc-btn', pose: 'run.png',
        title: L('Hồ sơ của bạn đang ở đây','Where your profile stands'),
        text:  L('Bấm Tiến trình để xem hồ sơ đang ở bước nào, ai phụ trách từng bước và hạn chót phải hoàn thành.',
                 'Open Progress to see the current step, who owns each step and its deadline.') }
    ];

    var st = Y.selfAssessmentState(p);
    /* Hồ sơ đặc biệt: chỉ đúng việc của nhân viên ở thời điểm đó (G1, chị chốt 16/12/2026: vai nào, timeline nào thấy thông tin ấy). Không kể lại rule, chỉ dẫn tới box đầu tab. */
    var box = '#yer-root .yer-note, #yer-root .submit-banner, #yer-root .info-note';
    var special = null;
    if(p.stopped) special = [L('Dừng quy trình đánh giá cuối năm','Year-end review stopped'),
      L('Trên hệ thống, quy trình của bạn đã dừng và không có điểm. Xem lý do tại đây.','In the system, your process has stopped with no rating. See the reason here.')];
    else if(!p.self && p.lateWindowOpen && !p.maternity) special = [L('Nộp bổ sung Tự đánh giá','Late self assessment'),
      (p.eligibility.reason === 'missing-goal' ? L('Bổ sung mục tiêu còn thiếu, chờ Quản lý trực tiếp duyệt rồi mới nộp. ','Add the missing goals and wait for approval before submitting. ') : '') +
      L('Xem hạn nộp và hình thức xử lý (nếu có) tại đây. Bạn chỉ nộp được một lần.','See the deadline and the consequence (if any) here. You can submit only once.')];
    else if(!p.self && !p.published && !st.canEdit) special = p.maternity
      ? [L('Bạn đang nghỉ thai sản','You are on maternity leave'), L('Xem ai đánh giá cho bạn và hạn chót tại đây.','See who reviews you and the deadline here.')]
      : Y.needGoalsForLm(p)
        ? [L('Bổ sung mục tiêu','Add the missing goals'), L('Xem mục tiêu cần bổ sung và hạn chót tại đây.','See the goals to add and the deadline here.')]
        : [L('Tình trạng hồ sơ của bạn','Your profile status'), L('Xem hồ sơ đang ở bước nào và hạn chót tại đây.','See the current step and its deadline here.')];
    if(special){
      items.push({ sel: box, pose: 'think.png', title: special[0], text: special[1] });
      return items;
    }

    if(st.mode === 'submitted' || st.mode === 'locked'){
      items.push({ sel: '#yer-root .submit-banner', pose: 'cheer.png',
        title: st.canReopen ? L('Bạn đã hoàn thành Tự đánh giá','Self assessment completed') : L('Tình trạng hồ sơ của bạn','Your profile status'),
        text: st.canReopen
          ? L('Bạn có thể chỉnh sửa tới 18:00 ngày ' + Y.fmt(st.deadline, lg()) + ': bấm Chỉnh sửa, sửa xong thì gửi lại. Mỗi lần gửi đều có trong Lịch sử chỉnh sửa.',
              'You can still edit until 18:00 on ' + Y.fmt(st.deadline, lg()) + ': choose Edit, then submit again. Every submission is kept in the edit history.')
          // Bản nộp bổ sung chỉ nộp một lần, chưa từng được sửa nên không nói `hết hạn chỉnh sửa`
          : p.lateSubmission ? L('Bản nộp bổ sung không thể chỉnh sửa. Xem hồ sơ đang ở bước nào tại đây.','A late submission cannot be edited. See the current step here.')
          : L('Đã hết hạn chỉnh sửa. Xem hồ sơ đang ở bước nào tại đây.',
              'Editing has closed. See the current step here.') });
    } else {
      if(st.mode === 'editing'){
        items.push({ sel: '#yer-root .yer-note.action', pose: 'think.png',
          title: L('Bạn đang chỉnh sửa bản đã gửi','You are editing a submitted assessment'),
          text: L('Bản đã gửi vẫn được giữ cho tới khi bạn gửi lại. Không gửi lại trước hạn thì hệ thống dùng bản đã gửi.',
                  'The submitted version is kept until you submit again. If you do not resubmit before the deadline, the submitted version stands.') });
      } else if(st.submitBlock){
        items.push({ sel: '#yer-root .yer-note.action', pose: 'think.png',
          title: L('Còn thiếu mục tiêu','Goals missing'),
          text: L('Bạn vẫn nhập và lưu nháp được. Nút Gửi Tự đánh giá chỉ mở khi có tối thiểu một Mục tiêu công việc và một Mục tiêu phát triển được duyệt.',
                  'You can still self-assess and save a draft. Submit only unlocks once at least one work goal and one development goal are approved.') });
      }
      items = items.concat([
        { sel: '#yer-root .yer-sec-what', pose: 'think.png',
          title: L('1. Đánh giá Mục tiêu công việc','1. Assess work goals'),
          text: L('Đọc lại kết quả cần đạt, chọn điểm cho từng mục tiêu và viết nhận xét tổng hợp cho phần Mục tiêu công việc.',
                  'Review the expected results, rate each goal and add your overall WHAT comment.') },
        { sel: '#yer-root .yer-sec-dev', pose: 'think.png',
          title: L('2. Đánh giá Mục tiêu phát triển','2. Assess development goals'),
          text: L('Đánh giá tiến độ phát triển năng lực, chọn điểm và nêu kết quả hoặc minh chứng nổi bật.',
                  'Assess your capability-development progress, select ratings and note key results or evidence.') },
        { sel: '#yer-root .yer-sec-how', pose: 'think.png',
          title: L('3. Đánh giá Mục tiêu hành vi','3. Assess behavioral goals'),
          text: L('Chọn điểm cho từng giá trị cốt lõi và viết nhận xét về cách bạn đã thực hiện công việc trong năm.',
                  'Rate each core value and comment on how you worked throughout the year.') },
        // Chỉ tô ô của Nhân viên, không tô luôn ô của Quản lý
        { sel: '#yer-root .yer-op-self', pose: 'wink.png',
          title: L('4. Hoàn tất đánh giá toàn diện','4. Complete the overall assessment'),
          text: L('Chọn điểm toàn diện và tóm tắt kết quả cả năm trước khi lưu hoặc gửi.',
                  'Choose an overall rating and summarize your year before saving or submitting.') },
        { sel: '#yer-btn-draft', pose: 'idle.png', place: 'top',
          title: L('Lưu nháp để kiểm tra lại','Save a draft to review later'),
          text: L('Màn hình không tự lưu. Dùng Lưu nháp nếu bạn muốn quay lại rà soát trước khi gửi.',
                  'This screen does not auto-save. Save a draft if you want to return and review before submitting.') },
        { sel: '#yer-btn-submit', pose: 'cheer.png', place: 'top',
          title: st.mode === 'editing' ? L('Gửi lại Tự đánh giá','Resubmit self assessment') : L('Gửi Tự đánh giá','Submit self assessment'),
          text: L('Kiểm tra đủ Mục tiêu công việc, Mục tiêu hành vi, Mục tiêu phát triển và điểm toàn diện. Sau khi gửi, bạn có thể chỉnh sửa tới ' + Y.dueText(st.deadline, 'vi') + '.',
                  'Check WHAT, HOW, Development and the overall rating. After submitting you can still edit until ' + Y.dueText(st.deadline, 'en') + '.') }
      ]);
    }
    return items;
  }

  function runTour(p){
    U.tour.start(tourItems(p || prof()), { key: 'yer-emp' });
  }

  /* Tên bước hiện tại của chính người đang xem, dùng cho câu chữ của mascot. */
  function mascotStep(p){
    var st = Y.selfAssessmentState(p);
    if(p.stopped) return L('Dừng quy trình đánh giá cuối năm','Year-end review stopped');
    if(p.published) return L('Đã công bố kết quả','Results published');
    if(!p.self && p.lateWindowOpen && !p.maternity) return L('Nộp bổ sung Tự đánh giá','Late self assessment');
    if(st.mode === 'editing') return L('Chỉnh sửa Tự đánh giá','Editing self assessment');
    if(!p.self && Y.needGoalsForLm(p)) return L('Bổ sung mục tiêu','Add the missing goals');
    if(st.canEdit && !p.self && !p.maternity) return L('Tự đánh giá','Self assessment');
    // Còn trong hạn Tự đánh giá thì nói đã xong, qua hạn mới nói đang chờ ai: lấy thẳng trạng thái ở model (§47)
    if(Y.doneStage(p) === 'nv') return L('Đã hoàn thành Tự đánh giá','Self assessment completed');
    return Y.status(p, lg()).label;
  }

  // Mascot dùng chung U.mascotGuide (yer-ui.js), màn này chỉ đưa câu chữ và các bước (§43)
  function mountMascotGuide(p){
    U.mascotGuide({
      tabs: document.querySelector('.tabs'),
      title: L('Xin chào, mình là tour guide của bạn!','Hi, I am your tour guide!'),
      intro: L('Bạn đang ở bước ','You are at '),
      stepLabel: mascotStep(p),
      outro: L('. Mình sẽ dẫn bạn qua các việc cần hoàn thành nhé!','. I will walk you through what needs to be done.'),
      ariaLabel: L('Bắt đầu hướng dẫn Đánh giá cuối năm','Start the Year-End Review guide'),
      onStart: function(){ runTour(p); }
    });
  }

  /* ── mục tiêu Quản lý đã đánh giá hoàn thành (§13) ──
     Khi nhân viên đổi Quản lý giữa kỳ, Quản lý cũ không để lại bản bàn giao nào cả.
     Thứ họ để lại là điểm của những mục tiêu họ đã chốt hoàn thành, và Quản lý mới
     không chấm lại những mục tiêu đó. */
  function doneChip(){
    return '<span class="g-done-chip"><i class="bx bx-check-circle"></i>' +
      L('Đã đánh giá hoàn thành','Assessed as complete') + '</span>';
  }

  /* Chi tiết hai lượt chấm để popup đọc lại. Popup nằm ở E-05 và chỉ đọc data-* của
     dòng, nên không phải truyền gì thêm giữa hai file. */
  function doneData(p, done){
    var by = done.mgr && done.mgr.by;
    return ' data-done-self-score="' + esc(done.self.score) + '"' +
      ' data-done-self-by="' + esc(p.emp.login || '') + '"' +
      ' data-done-self-at="' + esc(Y.fmt(done.self.at, lg())) + '"' +
      ' data-done-self-cmt="' + esc(done.self.comment || '') + '"' +
      ' data-done-mgr-score="' + esc(done.mgr.score) + '"' +
      ' data-done-mgr-by="' + esc(by ? by.login : '') + '"' +
      ' data-done-mgr-at="' + esc(Y.fmt(done.mgr.at, lg())) + '"' +
      ' data-done-mgr-cmt="' + esc(done.mgr.comment || '') + '"';
  }

  /* Ai chấm điểm này. Chỉ hiện domain cho gọn cột, trong ngoặc đơn (chị chốt 15/12/2026); tên đầy đủ để ở tooltip. */
  function byLine(done){
    if(!done || !done.by) return '';
    return '<div class="ql-by" title="' +
      esc(L('Đánh giá bởi ','Assessed by ') + done.by.name + ' (' + done.by.login + ')') + '">(' +
      esc(done.by.login) + ')</div>';
  }

  /* ── bảng mục tiêu ───────────────────────────────────── */
  /* QLTT quá hạn mà không đánh giá, hồ sơ vẫn đi tiếp vì nhân viên đã tự đánh giá (§6, chị chốt 15/12/2026) */
  function lmMissed(p) { return !p.lm && !p.stopped && Y.cmp(p.now, p.lmDeadline) > 0; }

  function goalSection(p, type, editable){
    /* Chưa có mục tiêu thì **vẫn giữ khối**, chỉ là bảng trống kèm một dòng xám mờ.
       Giấu luôn cả khối thì nhân viên không biết mình đang thiếu loại mục tiêu nào,
       và màn hình của hai người cùng trạng thái lại có số khối khác nhau. */
    var list = approvedGoals(p, type);
    var lmOk = !!p.lm;
    var rows = list.map(function(g){
      var sub = shown(p);
      var selfScore = sub ? (sub.goalScores||{})[g.id] : draft.goalScores[g.id];
      var lmScore = lmOk ? (p.lm.goalScores||{})[g.id] : null;
      var prio = g.prio ? PRIO[g.prio] : null;
      /* Mục tiêu đã đánh giá hoàn thành: điểm đã chốt xong ở tab Mục tiêu nên
         **khóa cả hai cột** ở kỳ đánh giá — nhân viên lẫn Quản lý đều không chọn lại được.
         Màn này chỉ hiển thị lại điểm đó. */
      var done = (p.completedGoals||{})[g.id];
      if(done) selfScore = done.self.score;
      var qlScore = done ? done.mgr.score : lmScore;
      // Không gắn nhãn mục tiêu đã thay đổi sau kỳ giữa năm: kỳ cuối năm chấm trên
      // mục tiêu hiện tại, lịch sử thay đổi không đổi cách chấm.
      /* data-name / data-result cho tooltip và popup chi tiết mục tiêu. Dùng chung
         đúng cơ chế của tab Đánh giá giữa năm (xem window.bindReviewGoalRows ở E-05). */
      return '<tr' + (done ? ' class="g-row-done"' : '') +
        ' data-name="' + esc(g.title) + '" data-result="' + esc(g.result) + '"' +
        (done ? doneData(p, done) : '') +
        '><td><div class="g-name">' + esc(g.title) + '</div>' +
        (done ? doneChip() : '') +
        // Mục tiêu Quản lý trực tiếp thêm khi nhân viên nghỉ thai sản: nhãn riêng, đã duyệt (§33)
        (g.byLm ? '<div class="g-lm-row"><span class="g-lm-chip"><i class="bx bx-user-check"></i>' +
          L('QLTT thêm','Added by your manager') + '</span></div>' : '') +
        // Mục tiêu đã thu hồi, vừa được duyệt lại, chưa có điểm (§8.4). Mục tiêu mới thì không gắn nhãn (chị chốt 30/12/2026)
        (editable && selfScore == null && p.voidedSelf && goalWasSent(p, g.id) && p.voidedSelf.added.some(function(x){ return x.id === g.id; })
          ? '<div class="g-lm-row"><span class="yer-new-goal">' + L('Duyệt lại, chưa đánh giá','Approved again, not rated') + '</span></div>' : '') +
        // Mục tiêu gửi duyệt sau hạn Tự đánh giá (§27.1, chốt 07/10/2026)
        (g.late ? '<div class="yer-late-goal-row">' + U.lateGoalChip(g, lg()) + '</div>' : '') + '</td>' +
        '<td><div class="g-result">' + esc(g.result) + '</div></td>' +
        (type === 'what' ? '<td><div class="g-meta">' + (prio ? '<span class="prio ' + prio.cls + '">' +
            esc(lg()==='en'?prio.en:prio.vi) + '</span>' : '—') + '</div></td>' : '') +
        '<td><div class="g-meta">' + esc(g.s + ' – ' + g.e) + '</div></td>' +
        '<td class="sc-cell"><div data-rt="goal:' + g.id + '" data-val="' + (selfScore==null?'':selfScore) +
          '" data-ro="' + ((editable && !done)?'0':'1') + '"></div></td>' +
        '<td class="ql-cell">' + (qlScore != null
          ? '<div data-rt="lmgoal:' + g.id + '" data-val="' + qlScore + '" data-ro="1"></div>' +
            byLine(done && done.mgr)
          : '<div class="ql-dash">—</div>') + '</td></tr>';
    }).join('');

    if(!list.length){
      // colspan đếm đúng số cột: nhóm công việc có thêm cột Ưu tiên
      rows = '<tr class="g-none-row"><td colspan="' + (type === 'what' ? 6 : 5) + '">' +
        '<div class="g-none">' +
        L('Chưa có ' + (lg()==='en'?TYPE[type].en:TYPE[type].vi).toLowerCase() + ' nào được Quản lý trực tiếp duyệt.',
          'No ' + ({what:'work goal', dev:'development goal'}[type] || 'goal') + ' has been approved by your line manager yet.') +
        '</div></td></tr>';
    }

    return '<div class="rv-section yer-sec-' + type + '"><div class="rv-section-hd"><i class="bx ' + TYPE[type].icon + '"></i>' +
      '<span class="rv-type">' + esc(lg()==='en'?TYPE[type].en:TYPE[type].vi) + '</span></div>' +
      '<div class="rv-table-wrap"><table class="rv-grid"><thead><tr>' +
        '<th style="width:26%">' + L('Tên mục tiêu','Goal') + '</th>' +
        '<th style="width:' + (type==='what'?'34%':'43%') + '">' + L('Kết quả cần đạt','Expected result') + '</th>' +
        (type === 'what' ? '<th style="width:9%">' + L('Ưu tiên','Priority') + '</th>' : '') +
        '<th style="width:11%">' + L('Thời gian','Timeline') + '</th>' +
        '<th class="th-c" style="width:10%">' + L('Điểm NV','Employee') + '</th>' +
        '<th class="th-c th-ql" style="width:10%">' + L('Điểm QLTT','Manager') + '</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      // Nhóm chưa có mục tiêu thì không có gì để nhận xét: ô nhận xét luôn chỉ xem (§40.5d)
      commentPair(p, type, editable && list.length > 0) + '</div>';
  }

  function howSection(p, editable){
    var lmOk = !!p.lm;
    var rows = CORE_VALUES.map(function(cv, i){
      var sub = shown(p);
      var selfScore = sub ? (sub.howScores||[])[i] : draft.howScores[i];
      var lmScore = lmOk ? (p.lm.howScores||[])[i] : null;
      /* Giá trị cốt lõi cũng là một nhóm mục tiêu, nên cũng phải có tooltip và popup
         chi tiết như hai nhóm kia. Mô tả nối bằng xuống dòng vì ba ý là ba câu riêng;
         tooltip dùng white-space:pre-line nên giữ đúng ngắt dòng. */
      var cvName = lg()==='en'?cv.en:cv.vi;
      // data-kind="how": popup dựa vào đây để bỏ tab, vì nhóm này không có bình luận
      return '<tr data-kind="how" data-name="' + esc(cvName) + '" data-result="' + esc(cv.lines.join('\n')) + '">' +
        '<td><div class="g-name">' + esc(cvName) + '</div></td>' +
        '<td><div class="g-result yer-cv-desc">' + cv.lines.map(function(t){ return esc(t); }).join('<br>') + '</div></td>' +
        '<td class="sc-cell"><div data-rt="how:' + i + '" data-val="' + (selfScore==null?'':selfScore) +
          '" data-ro="' + (editable?'0':'1') + '"></div></td>' +
        '<td class="ql-cell">' + (lmScore != null
          ? '<div data-rt="lmhow:' + i + '" data-val="' + lmScore + '" data-ro="1"></div>'
          : '<div class="ql-dash">—</div>') + '</td></tr>';
    }).join('');
    return '<div class="rv-section yer-sec-how"><div class="rv-section-hd"><i class="bx bx-heart"></i>' +
      '<span class="rv-type">' + esc(lg()==='en'?TYPE.how.en:TYPE.how.vi) + '</span></div>' +
      '<div class="rv-table-wrap"><table class="rv-grid" style="min-width:600px"><thead><tr>' +
        '<th style="width:26%">' + L('Giá trị cốt lõi','Core value') + '</th>' +
        '<th>' + L('Mô tả','Description') + '</th>' +
        '<th class="th-c" style="width:12%">' + L('Điểm NV','Employee') + '</th>' +
        '<th class="th-c th-ql" style="width:12%">' + L('Điểm QLTT','Manager') + '</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      commentPair(p, 'how', editable) + '</div>';
  }

  /* Ô của QLTT khi chưa có nội dung (G1, sửa 17/12/2026), dùng chung cho ba ô nhận xét nhóm và ô Đánh giá toàn diện, đúng theo thời điểm:
     giai đoạn Tự đánh giá (bước QLTT chưa mở), đã gửi hay chưa: QLTT bắt đầu đánh giá từ ngày mở bước;
     bước QLTT đã mở mà nhân viên còn nộp bổ sung được: QLTT đánh giá sau khi bạn gửi; đã gửi, hết các lần nhắc hoặc thai sản: QLTT chưa đánh giá;
     hết hạn QLTT hoặc quy trình đã dừng: QLTT không đánh giá. */
  function lmEmptyText(p){
    if(p.lm) return L('QLTT không nhận xét','No comment from the line manager');
    if(p.stopped || lmMissed(p)) return L('QLTT không đánh giá','The line manager did not review');
    if(Y.stepState('lm', p.now) === 'future'){
      var from = '<strong>' + esc(Y.fmt(Y.step('lm').from, lg())) + '</strong>';
      return L('QLTT bắt đầu đánh giá từ ngày ' + from,'The line manager starts reviewing on ' + from);
    }
    var canSubmit = !p.self && !p.maternity && p.lateWindowOpen;
    return canSubmit ? L('QLTT sẽ đánh giá sau khi bạn gửi','The line manager reviews after you submit')
      : L('QLTT chưa đánh giá','The line manager has not reviewed yet');
  }
  function commentPair(p, type, editable){
    var sub = shown(p);
    var mine = sub ? (sub.comments||{})[type] : draft.comments[type];
    var lmTxt = p.lm ? (p.lm.comments||{})[type] : null;
    var typeName = (lg()==='en'?TYPE[type].en:TYPE[type].vi).toLowerCase();

    var left = '<div class="scmt-panel' + (editable ? ' editable-panel' : ' yer-ro') + '">' +
      '<div class="scmt-hd"><i class="bx bx-user"></i>' + L('Đánh giá của Nhân viên','Employee assessment') +
      (editable ? req() : '') + '</div>' +
      editorHtml('yer-cmt-' + type,
        L('Nhận xét chung về ' + typeName + '…', 'Overall comment on ' + typeName + '…'),
        500, mine, 'yer-cc-' + type, !editable) + '</div>';

    var right;
    if(lmTxt){
      right = '<div class="scmt-panel yer-ro"><div class="scmt-hd"><i class="bx bx-user-check"></i>' +
        L('Đánh giá của QLTT','Line manager assessment') + '</div>' +
        editorHtml('yer-lmcmt-' + type, '', 500, lmTxt, 'yer-lmcc-' + type, true) + '</div>';
    } else {
      right = '<div class="scmt-panel scmt-locked"><div class="scmt-hd"><i class="bx bx-user-check"></i>' +
        L('Đánh giá của QLTT','Line manager assessment') + '</div>' +
        '<div class="scmt-locked-ph"><i class="bx bx-lock-alt"></i>' +
        '<span>' + lmEmptyText(p) + '</span></div></div>';
    }
    return '<div class="section-cmt">' + left + right + '</div>';
  }

  /* Domain của cấp quản lý cạnh tiêu đề ô: nhân viên biết ai đánh giá, ai nhận xét.
     Người thực hiện lấy từ Y.actors(p), cùng nguồn với nút Tiến trình đánh giá. */
  function actorDomain(a){
    // Domain trong ngoặc đơn, đồng bộ với M-06 (chị chốt 15/12/2026)
    return a && a.login ? '<span class="op-hd-dom">(' + esc(a.login) + ')</span>' : '';
  }

  /* ── đánh giá toàn diện ──────────────────────────────── */
  function overallCard(p, editable){
    var sub = shown(p);
    var mineScore = sub && sub.overall ? sub.overall.score : (draft.overall||{}).score;
    var mineCmt = sub && sub.overall ? sub.overall.comment : (draft.overall||{}).comment;
    var left = '<div class="overall-panel yer-op-self' + (editable ? ' editable-panel' : '') + '">' +
      '<div class="op-hd"><i class="bx bx-user"></i>' + L('Nhân viên tự đánh giá','Employee self assessment') + '</div>' +
      '<div class="op-score-row"><span class="op-score-lbl">' + L('Điểm toàn diện:','Overall rating:') +
        (editable ? req() : '') + '</span>' +
        '<span data-rt="overall" data-def="#yer-op-def" data-val="' + (mineScore==null?'':mineScore) + '" data-ro="' + (editable?'0':'1') +
        '" data-half="1"></span></div>' +
      (editable
        ? '<label class="op-flbl">' + L('Đánh giá toàn diện của nhân viên','Employee overall assessment') + req() + '</label>' +
          editorHtml('yer-op-cmt', L('Nhìn chung, tôi đã hoàn thành…','Overall, I have completed…'), 1000, mineCmt, 'yer-cc-op')
        : '<label class="op-flbl">' + L('Đánh giá toàn diện của nhân viên','Employee overall assessment') + '</label>' +
          editorHtml('yer-op-cmt-ro', '', 1000, mineCmt, 'yer-cc-op-ro', true)) +
      // Ô định nghĩa mức điểm đặt dưới ô nhận xét, không chèn giữa ô chọn điểm và ô nhận xét
      '<div id="yer-op-def" class="yer-op-def"></div>' +
      '</div>';

    var lmCmt = (p.lm && p.lm.overall) ? p.lm.overall.comment : null;
    var right = '<div class="overall-panel yer-op-manager' + (lmCmt ? '' : ' locked') + '">' +
      '<div class="op-hd"><i class="bx bx-user-check"></i>' + L('QLTT đánh giá','Line manager assessment') +
        actorDomain(Y.actors(p).lm) + '</div>' +
      (lmCmt
        /* Nhân viên không thấy điểm toàn diện của QLTT (§7), nên ô này không có dòng điểm,
           kể cả dòng báo chưa công bố (bỏ 28/09/2026). Khoảng trống giữ cho hai ô nhận xét thẳng hàng. */
        ? '<div class="yer-manager-score-gap" aria-hidden="true"></div>' +
          '<label class="op-flbl">' + L('Đánh giá toàn diện của QLTT','Line manager overall assessment') + '</label>' +
          editorHtml('yer-lm-op-cmt', '', 1000, lmCmt, 'yer-cc-lmop', true)
        : '<div class="locked-placeholder"><i class="bx bx-lock-alt"></i><p>' +
          lmEmptyText(p) + '</p></div>') +
      '</div>';

    return '<div class="overall-card"><div class="overall-hd"><i class="bx bx-award"></i>' +
      '<span class="overall-title">' + L('Đánh giá toàn diện','Overall assessment') + '</span></div>' +
      '<div class="overall-grid">' + left + right + '</div></div>';
  }

  /* ── banner trạng thái đã gửi ────────────────────────── */
  /* Cùng khung hai tầng với M-06 (PMSUi.banner, chị chốt 05/10/2026):
     - tầng trên: tiêu đề, MỘT dòng ngày (nhãn trễ hạn), bên phải `Điểm tự đánh giá`,
       `Điểm cuối cùng` (luôn hiện, `—` tới khi công bố) và nút;
     - tầng dưới: hình thức xử lý, hạn chỉnh sửa, bước tiếp theo. */
  function submitBanner(p){
    // Đang chỉnh sửa lại thì khối "Đang chỉnh sửa" thay cho banner (§8)
    // Đã công bố thì mọi hồ sơ có kết quả đều có banner, kể cả không tự đánh giá (thai sản, hết 4 lần nhắc; chị chốt 18/10/2026)
    if((!p.self && !p.published) || p.selfEditing) return '';
    var st = Y.selfAssessmentState(p);
    var sc = p.self && p.self.overall ? p.self.overall.score : null;
    // Hồ sơ nộp bổ sung luôn mang nhãn trễ hạn, kể cả sau khi công bố (§27.3)
    var isLateFile = !!p.lateSubmission;
    var daysLate = isLateFile ? Y.lateDays(p.lateSubmission.at || p.self.at) : 0;
    // Vai của bước đang mở đã gửi: tiêu đề là đã hoàn thành, còn sửa tới khi nào; qua hạn mới là đang chờ ai, hạn chót (chị chốt 16/12/2026)
    var done = Y.doneTitle('nv', p, lg());
    /* Dưới tiêu đề, mỗi ý một dòng (chị chốt 16/12/2026): ngày công bố, hoặc vai vừa xong có thể chỉnh sửa tới khi nào. Không ghi mốc giờ gửi.
       Nhãn trễ hạn và hình thức xử lý luôn có, kể cả sau khi công bố (§27.3). */
    var sub = [
      esc(p.published ? L('Ngày công bố: ','Published on: ') + Y.fmt(p.final.publishedAt, lg()) : Y.doneUntil(p, lg()) || '')
    ].filter(Boolean).map(function(x){ return '<div>' + x + '</div>'; }).join('');
    var more = [];
    // Mục tiêu gửi duyệt sau khi đã gửi Tự đánh giá (§8.4): đang chờ duyệt, hoặc không kịp duyệt nên không được đánh giá
    var goalLine = p.published ? '' : goalChangeLine(p);
    if(goalLine) sub += '<div>' + goalLine + '</div>';
    // Hình thức xử lý ở tầng dưới (§27.3), khi đã có hình thức áp dụng (lần 3, 4)
    var csq = isLateFile && p.lateRound && p.lateRound.consequence.length
      ? '<strong>' + L('Hình thức xử lý:','Consequence:') + '</strong> ' + lateNowHtml(p.lateRound) : '';
    // Nhãn trễ và hình thức xử lý cùng một vùng, đường kẻ nằm trên nhãn (chị chốt 16/12/2026)
    if(isLateFile) more.push('<div class="yer-sb-grp"><div class="sb-sub"><span class="yer-late-status">' + esc(Y.lateChip(daysLate, p.lateRound && p.lateRound.round, lg(), 'nv')) + '</span></div>' +
      (csq ? '<div class="sb-sub yer-late-csq">' + csq + '</div>' : '') + '</div>');
    // Dòng `Tiếp theo:` bỏ (C3, 15/12/2026): tiêu đề đã nói đang chờ ai và hạn chót

    var finalScore = p.published && p.final ? p.final.score : null;
    var finalTip = L('Có điểm khi quy trình đánh giá hoàn tất và hệ thống công bố kết quả.',
      'Shown once the review process is complete and the system publishes the result.');
    var right = '<div class="sb-score-wrap">' +
        '<div class="sb-score-group"><span class="sb-score-lbl">' + L('Điểm NV:','Employee rating:') + '</span>' +
          '<span class="sb-score-val">' + (sc == null ? '—' : esc(String(sc))) + '</span></div>' +
        '<div class="sb-score-group"><span class="sb-score-lbl">' + L('Điểm cuối cùng:','Final rating:') + '</span>' +
          '<span class="sb-score-val"' + (finalScore == null ? ' tabindex="0" aria-label="' + esc(finalTip) + '" data-tip="' + esc(finalTip) +
            '" onmouseenter="showTip(this)" onmouseleave="hideTip()"' : '') + '>' +
            (finalScore == null ? '—' : esc(String(finalScore))) + '</span></div>' +
      '</div>' +
      '<div class="sb-actions">' +
        // Nút chỉ có khi còn trong timeline Tự đánh giá (st.canReopen); hạn sửa đã ở tiêu đề (chị chốt 16/12/2026)
        (st.canReopen ? '<button class="btn btn-default btn-sm" type="button" id="yer-btn-edit"><i class="bx bx-edit-alt"></i>' +
          L('Chỉnh sửa','Edit') + '</button>' : '') +
        // Lịch sử chỉnh sửa của chính nhân viên: icon cố định cạnh nút tải ở mọi trạng thái (chị chốt 16/12/2026).
        // Hồ sơ nộp bổ sung chỉ gửi một lần nên không có, trừ khi từng gửi trong hạn rồi bản đó hết hiệu lực (§8.4)
        ((p.lateSubmission ? Y.historyVersions('nv', p, lg()).length > 1 : p.selfLog && p.selfLog.length)
          ? U.historyBtn('yer-btn-history', esc(L('Lịch sử chỉnh sửa','Edit history'))) : '') +
        /* Nút tải xuống dùng chung kiểu với tab Mục tiêu (.download-menu của E-05): bấm vào thì
           chọn định dạng PDF hoặc Excel (chốt 28/09/2026). */
        '<div class="download-menu yer-dl-menu">' +
          '<button class="btn btn-outline sb-icon-action download-toggle" type="button" id="yer-dl" aria-haspopup="menu" aria-expanded="false" ' +
          'aria-label="' + esc(L('Tải kết quả đánh giá','Download review result')) + '" title="' + esc(L('Tải kết quả đánh giá','Download review result')) + '">' +
          '<i class="bx bx-download"></i></button>' +
          '<div class="download-popover" role="menu">' +
            '<button class="download-option" type="button" role="menuitem" data-yer-dl="pdf"><i class="bx bxs-file-pdf"></i> PDF (.pdf)</button>' +
            '<button class="download-option" type="button" role="menuitem" data-yer-dl="xlsx"><i class="bx bx-spreadsheet"></i> Excel (.xlsx)</button>' +
          '</div></div></div>';
    var waiting = Y.waitingTitle(p, lg());
    return U.banner({
      icon: Y.boxTone('nv', p) === 'done' ? 'bx-check-circle' : 'bx-time-five',
      // Nhân viên đã gửi là xong việc của mình: xanh, kể cả khi còn chờ các cấp quản lý (Y.boxTone, chị chốt 16/12/2026)
      tone: Y.boxTone('nv', p),
      title: p.published ? L('Đã công bố kết quả đánh giá cuối năm 2026','Year-End Review 2026 result published')
        : done ? esc(done)
        : waiting ? esc(waiting)
        : isLateFile ? L('Đã hoàn thành bổ sung Tự đánh giá cuối năm','Supplemental year-end self assessment completed')
        : L('Đã hoàn thành Tự đánh giá cuối năm','Year-end self assessment completed'),
      sub: sub, right: right, more: more });
  }

  /* ── toolbar ─────────────────────────────────────────── */
  /* Hai nút Lưu nháp và Gửi. Cuộn qua khỏi chỗ cũ thì nhóm nút nổi ở giữa mép dưới
     màn hình (bindFloatingToolbar), để lúc nào cũng thấy mà không phải cuộn ngược lên.
     Thiếu mục tiêu thì nút Gửi ở trạng thái khóa nhưng vẫn bấm được để đọc lý do. */
  function toolbar(p, editable){
    // Tiến trình (dạng chữ, chị chốt 15/12/2026) đứng đầu cụm bên phải của hàng thao tác, có cả khi chỉ xem và trước khi kỳ mở
    var proc = U.procMenu(stepItems(), { title: L('Tiến trình đánh giá cuối năm 2026', 'Year-End Review 2026 progress'), link: true });
    // Bản đã gửi hết hiệu lực (§8.4): không còn box xanh nên icon Lịch sử chỉnh sửa nằm cạnh nút Tiến trình
    if(!p.self && !p.published && p.voidedSelf) proc += U.historyBtn('yer-btn-history', esc(L('Lịch sử chỉnh sửa','Edit history')));
    if(!editable) return '<div class="yer-toolbar">' + proc + '</div>';
    var st = Y.selfAssessmentState(p);
    var locked = !st.canSubmit;
    var label = st.mode === 'editing' || (st.mode === 'draft' && p.voidedSelf) ? L('Gửi lại Tự đánh giá','Resubmit self assessment') : L('Gửi Tự đánh giá','Submit self assessment');
    return '<div class="yer-toolbar">' + proc + '<div class="yer-actions">' +
      // Đang sửa bản đã gửi: Hủy chỉnh sửa đứng trong hàng nút, trước Lưu nháp (C5, 15/12/2026)
      (st.mode === 'editing' ? '<button class="btn btn-outline btn-sm" id="yer-btn-cancel-edit"><i class="bx bx-undo"></i>' +
        L('Hủy chỉnh sửa','Discard changes') + '</button>' : '') +
      '<button class="btn btn-outline btn-sm" id="yer-btn-draft"><i class="bx bx-save"></i>' + L('Lưu nháp','Save draft') + '</button>' +
      '<button class="btn btn-default btn-sm' + (locked ? ' yer-btn-locked' : '') + '" id="yer-btn-submit"' +
        (locked ? ' aria-disabled="true" title="' + esc(L('Cần đủ mục tiêu đã duyệt mới gửi được','Approved goals are required before submitting')) + '"' : '') + '>' +
        '<i class="bx ' + (locked ? 'bx-lock-alt' : 'bx-send') + '"></i>' + label + '</button>' +
      '</div></div>';
  }

  function bindFloatingToolbar(){
    var bar = document.querySelector('#yer-root .yer-toolbar');
    window.removeEventListener('scroll', bindFloatingToolbar._sync, true);
    window.removeEventListener('resize', bindFloatingToolbar._sync);
    // Chỉ xem thì hàng thao tác chỉ có nút Tiến trình đánh giá, không có nhóm nút để nổi
    var actions = bar && bar.querySelector('.yer-actions');
    if(!actions) return;
    function sync(){
      if(!document.body.contains(bar)) return;
      // Chỉ nổi khi đang mở tab Đánh giá cuối năm và chỗ cũ của nhóm nút đã cuộn khuất
      var r = bar.getBoundingClientRect();
      var float = !!bar.offsetParent && r.bottom < 60;
      actions.classList.toggle('floating', float);
      bar.style.minHeight = float ? actions.offsetHeight + 'px' : '';
      var demo = document.getElementById('pms-demo');
      var lift = (demo && !demo.classList.contains('hidden')) ? demo.offsetHeight : 0;
      actions.style.bottom = float ? (lift + 20) + 'px' : '';
    }
    bindFloatingToolbar._sync = sync;
    window.addEventListener('scroll', sync, true);
    window.addEventListener('resize', sync);
    sync();
  }

  /* ── Khối Lưu ý (ENH-E03) ────────────────────
     Điều kiện tham gia và đường sang kỳ giữa năm. Hai cụm chữ nhấn là liên kết thật,
     dẫn sang tab Mục tiêu và tab Đánh giá giữa năm của chính màn này.                     */
  /* Các gạch đầu dòng Lưu ý. Tách ra vì khi nhân viên thiếu mục tiêu thì chúng được
     gộp vào chính khối cảnh báo, không dựng thành box thứ hai.
     opts.skipGoalRule: khối cảnh báo đã nói về điều kiện mục tiêu rồi, không lặp lại. */
  function noteItems(p, opts){
    opts = opts || {};
    // Ngày làm cuối không đưa vào khối (chị chốt 15/12/2026, H9): đã có badge riêng dưới thẻ thông tin nhân viên
    var lwd = '';
    /* Thai sản (C7, chị chốt 16/12/2026): tiêu đề box đã nói `Bạn đang nghỉ thai sản - không bắt buộc Tự đánh giá` (noteBlock); ở đây một dòng: còn hạn thì vẫn
       làm được tới khi nào; qua hạn thì ai đánh giá, hạn chót. Còn thiếu mục tiêu thì QLTT bổ sung (§33). */
    /* Qua bước Tự đánh giá mà không tự đánh giá (chị chốt 21/12/2026): tiêu đề box là tình trạng như nhân viên thường (maternityAfterTitle),
       bên dưới giữ một dòng nghỉ thai sản, không bắt buộc Tự đánh giá (giải thích vì sao không có điểm NV, không phải nộp trễ);
       còn thiếu mục tiêu thì thêm dòng Quản lý trực tiếp bổ sung (§33). */
    if(p.maternity && !p.self && Y.stepState('self', p.now) === 'closed'){
      var items0 = [L('Bạn nghỉ thai sản, không bắt buộc Tự đánh giá.', 'You are on maternity leave, so the self assessment is not required.')];
      var nx = Y.nextStep(p, lg());
      if(nx && nx.key === 'lm' && p.eligibility.reason === 'missing-goal')
        items0.push(L('Quản lý trực tiếp sẽ bổ sung <strong>' + esc(missingGoalNames(p)) + '</strong> trước khi đánh giá.',
                      'Your line manager will add the missing <strong>' + esc(missingGoalNames(p)) + '</strong> before the review.'));
      var until = Y.doneTitle('nv', p, lg()) ? Y.doneUntil(p, lg()) : '';
      if(until) items0.unshift(esc(until));
      return items0;
    }
    if(p.maternity){
      return [L('Bạn vẫn có thể Tự đánh giá tới <strong>18:00 ngày ' + Y.fmt(Y.step('self').to, lg()) + '</strong>',
                'You can still self-assess until <strong>18:00 on ' + Y.fmt(Y.step('self').to, lg()) + '</strong>') +
        (p.eligibility.reason === 'missing-goal'
          ? L(', sau khi có <strong>' + esc(missingGoalNames(p)) + '</strong> được duyệt tại tab <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a>.',
              ', once an approved <strong>' + esc(missingGoalNames(p)) + '</strong> is in the <a href="#" class="yer-note-link" data-go-tab="0">Goal list</a> tab.')
          : '.')];
    }
    var items = [];
    if(!opts.skipGoalRule){
      items.push(L('Chỉ mục tiêu đã được Quản lý trực tiếp duyệt mới được đánh giá. Vui lòng kiểm tra <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a> trước khi Tự đánh giá.',
                   'Only goals approved by your line manager qualify for the year-end review. Please check your <a href="#" class="yer-note-link" data-go-tab="0">goal list</a> before self-assessing.'));
    }
    // Bỏ dòng xem lại kết quả Đánh giá giữa năm ở mọi box (chị chốt 21/12/2026, cả màn Nhân viên và Quản lý)
    if(lwd) items.push(lwd);
    return items;
  }

  // Không còn dòng nào thì không dựng thẻ rỗng
  function noteList(p, opts){
    return U.noteList(noteItems(p, opts));
  }

  /* Khối hướng dẫn đầu tab khi còn trong hạn Tự đánh giá, chưa gửi (chị chốt 15/12/2026, góp ý UT C1, §40.5a dòng 2).
     MECE, mỗi dòng một loại thông tin: tiêu đề là hạn chót (khi nào); dòng mục tiêu (việc gì, ở đâu): thiếu so với tối thiểu thì
     chỉ nói thiếu loại nào, đủ thì rà soát và cập nhật nếu cần; dòng hệ quả chỉ khi thiếu; cuối là các dòng tham khảo của khối Lưu ý
     (kết quả giữa năm, Ngày làm cuối). Không nhắc lại việc Tự đánh giá vì tiêu đề đã nói. Thiếu mục tiêu tông vàng cảnh báo. */
  function guideBlock(p){
    var missing = p.eligibility.reason === 'missing-goal';
    var goalsLink = '<a href="#" class="yer-note-link" data-go-tab="0">' + L('Danh sách mục tiêu','Goal list') + '</a>';
    var items = missing
      ? missingGoalItems(p)
      : [L('Rà soát và cập nhật mục tiêu (nếu cần) tại tab ' + goalsLink + '. Chỉ mục tiêu đã được Quản lý trực tiếp duyệt mới được đánh giá.',
           'Review and update your goals (if needed) in the ' + goalsLink + ' tab. Only goals approved by your line manager are assessed.')];
    if(p.voidedSelf) items = voidedItems(p);
    items = items.concat(noteItems(p, { skipGoalRule: true }));
    // Người đang đánh giá phải biết gửi rồi có sửa được không: ngay dưới tiêu đề, chữ thường; hạn chót đã ở tiêu đề (chị chốt 16/12/2026)
    var editLine = '<p class="yer-guide-edit">' + L('Sau khi gửi, bạn có thể chỉnh sửa cho tới hạn chót.','After submitting, you can edit until the deadline.') + '</p>';
    return '<div class="yer-note action yer-guide' + (missing ? ' warn' : '') + '"><i class="bx ' + (missing ? 'bx-error-circle' : 'bx-time-five') + '"></i>' +
      '<div class="yer-guide-body"><div class="yer-box-title">' +
        // Tiêu đề ghi rõ chủ thể và hành động (chị chốt 15/12/2026): `Bạn cần hoàn thành Tự đánh giá cuối năm - hạn chót …`
        L('Bạn cần hoàn thành Tự đánh giá cuối năm - hạn chót <strong>18:00 ngày ' + esc(Y.fmt(Y.step('self').to, lg())) + '</strong>',
          'Complete your year-end self assessment - due <strong>18:00 on ' + esc(Y.fmt(Y.step('self').to, lg())) + '</strong>') + '</div>' + editLine +
      U.noteList(p.voidedSelf ? abbrList(items) : items) + '</div></div>';
  }

  /* ── Bản đã gửi hết hiệu lực vì mục tiêu thay đổi trong hạn (§8.4, câu chữ chị góp ý 30/12/2026) ──
     Dùng chung cho box còn hạn và box nộp trễ để hai box nói cùng một cách: dòng đầu là chuyện gì đã xảy ra và nội dung cũ ở đâu,
     dòng sau là việc cần làm. Không dùng tên trạng thái, không nói đủ hay thiếu mục tiêu tối thiểu. */
  function goalWasSent(p, id){
    var c = p.voidedSelf && p.voidedSelf.content;
    return !!(c && c.goalScores && c.goalScores[id] != null);
  }
  function voidedItems(p, late){
    var v = p.voidedSelf, types = Y.missingGoalTypes(p), n = v.added.length, pend = Y.pendingGoals(p).length;
    var goalsLink = '<a href="#" class="yer-note-link" data-go-tab="0">' + L('Danh sách mục tiêu','Goal list') + '</a>';
    var fresh = n && !v.recalled && !v.updated, again = n && v.added.every(function(g){ return goalWasSent(p, g.id); });
    var send = late ? L('gửi Tự đánh giá','submit') : L('gửi lại Tự đánh giá','resubmit');
    var newGoals = L('<strong>' + n + ' mục tiêu ' + (again ? 'vừa được duyệt lại' : 'mới được duyệt') + '</strong>',
      '<strong>' + n + (again ? ' re-approved' : ' newly approved') + ' goal' + (n > 1 ? 's' : '') + '</strong>');
    var keep = L('Điểm và nhận xét ' + (fresh ? 'đã nhập' : 'còn lại') + ' được giữ ở bản nháp.','Your ' + (fresh ? '' : 'other ') + 'ratings and comments are kept as a draft.');
    var then = L('Sau khi Quản lý trực tiếp duyệt, bạn đánh giá mục tiêu này và ' + send + '.','Once your line manager approves it, rate it and ' + send + '.');
    var what = v.recalled ? L('Bạn đã thu hồi mục tiêu','You withdrew a goal')
      : v.updated ? L('Quản lý trực tiếp đã yêu cầu cập nhật mục tiêu','Your line manager requested a goal update')
      : L('Bạn có ' + newGoals,'You have ' + newGoals);
    var out = [what + (late ? L(' và chưa gửi lại Tự đánh giá trước hạn. ',' and did not resubmit before the deadline. ')
      : v.updated && !v.recalled ? L(' sau khi bạn gửi Tự đánh giá nên bạn cần gửi lại. ',' after you submitted, so you need to resubmit. ')
      : L(' sau khi gửi Tự đánh giá nên cần gửi lại. ',' after submitting, so you need to resubmit. ')) + keep];
    // Mục tiêu mới được duyệt, còn hạn: chuyện xảy ra và việc cần làm nằm gọn trong một câu, như box của Quản lý
    if(!types.length && fresh && !late)
      return [L('Bạn có ' + newGoals + ' sau khi gửi Tự đánh giá, cần đánh giá mục tiêu này và <strong>gửi lại Tự đánh giá</strong>.','You have ' + newGoals + ' after submitting: rate it and <strong>resubmit</strong>.'), keep];
    if(types.length)
      out.push(L('Bạn đang thiếu <strong class="yer-missing-goal">' + esc(goalNamesOf(types)) + '</strong>, hãy bổ sung và gửi Quản lý trực tiếp duyệt tại tab ' + goalsLink + '. ',
                 'You are missing an approved <strong class="yer-missing-goal">' + esc(goalNamesOf(types)) + '</strong>: please add it and send it to your line manager for approval in the ' + goalsLink + ' tab. ') + then);
    else if(n)
      out.push(fresh ? L('Bạn cần đánh giá mục tiêu này và ' + send + '.','Rate it and ' + send + '.')
        : L('Bạn có ' + newGoals + ', cần đánh giá mục tiêu này và ' + send + '.','You have ' + newGoals + ': rate it and ' + send + '.'));
    else {
      out.push(L('Nếu không dùng mục tiêu này nữa: bạn rà soát điểm, nhận xét và <strong>' + send + ' ngay</strong>.',
                 'If you no longer need this goal: review your ratings and comments, then <strong>' + send + ' now</strong>.'));
      out.push(pend ? L('Có <strong>' + pend + ' mục tiêu đang chờ Quản lý trực tiếp duyệt</strong>. ','<strong>' + pend + ' goal' + (pend > 1 ? 's are' : ' is') + ' awaiting your line manager\'s approval</strong>. ') + then
        : L('Nếu vẫn muốn dùng mục tiêu này: bạn sửa và gửi Quản lý trực tiếp duyệt tại tab ' + goalsLink + '. ',
            'If you still want to use this goal: update it and send it to your line manager for approval in the ' + goalsLink + ' tab. ') + then);
    }
    return out;
  }
  // Lần đầu trong khối ghi đủ `Quản lý trực tiếp`, các dòng sau viết QLTT (chị chốt 21/12/2026)
  function abbrList(items){ return U.abbrLmAfterFirst(items.join('\u0001')).split('\u0001'); }
  /* Một dòng trong box xanh khi có mục tiêu gửi duyệt sau lần gửi Tự đánh giá: trong hạn thì đang chờ duyệt; qua hạn, ở bước QLTT, thì
     mục tiêu không kịp duyệt không được đánh giá cuối năm. */
  function goalChangeLine(p){
    if(!p.self) return '';
    var pend = Y.pendingGoals(p).length;
    if(Y.stepState('self', p.now) === 'open')
      return pend ? L('Có <strong>' + pend + ' mục tiêu đang chờ Quản lý trực tiếp duyệt</strong>. Khi QLTT duyệt, trạng thái Tự đánh giá chuyển sang <strong>Chưa tự đánh giá</strong>, bạn cần đánh giá mục tiêu này và gửi lại trước hạn chót.',
        '<strong>' + pend + ' goal' + (pend > 1 ? 's are' : ' is') + ' awaiting your line manager\'s approval</strong>. Once approved, your status changes to <strong>Self assessment missing</strong>: rate the goal and resubmit before the deadline.') : '';
    var n = Y.stepState('lm', p.now) === 'open' ? Y.goalsNotRated(p).length : 0;
    if(!n) return '';
    return p.lateSubmission
      ? L('Có <strong>' + n + ' mục tiêu</strong> chưa được duyệt lúc bạn nộp bổ sung nên không được đánh giá cuối năm.','<strong>' + n + ' goal' + (n > 1 ? 's were' : ' was') + '</strong> not approved when you submitted, so not included in the year-end review.')
      : L('Có <strong>' + n + ' mục tiêu</strong> chưa được duyệt trước hạn Tự đánh giá nên không được đánh giá cuối năm.','<strong>' + n + ' goal' + (n > 1 ? 's were' : ' was') + '</strong> not approved before the self-assessment deadline, so not included in the year-end review.');
  }

  /* Thiếu mục tiêu tối thiểu (chị chốt 21/12/2026), dùng chung cho box còn hạn và box nộp trễ: mục tiêu đang chờ duyệt cũng tính là
     thiếu (Y.missingGoalTypes) nên chỉ một câu `Bạn đang thiếu …, hãy bổ sung …`; rồi lưu nháp trong lúc chờ; rồi gửi khi đã duyệt.
     Box nộp trễ gộp lưu ý chỉ gửi 1 lần vào dòng cuối (opts.late). */
  function goalNamesOf(types){
    return types.map(function(t){ return t === 'what' ? L('Mục tiêu công việc','work goal') : L('Mục tiêu phát triển','development goal'); }).join(L(' và ',' and '));
  }
  function missingGoalItems(p, late){
    var types = Y.missingGoalTypes(p);
    if(!types.length) return [];
    var goalsLink = '<a href="#" class="yer-note-link" data-go-tab="0">' + L('Danh sách mục tiêu','Goal list') + '</a>';
    return [
      L('Bạn đang thiếu <strong class="yer-missing-goal">' + esc(goalNamesOf(types)) + '</strong>, hãy bổ sung và gửi Quản lý trực tiếp duyệt tại tab ' + goalsLink + '.',
        'You are missing an approved <strong class="yer-missing-goal">' + esc(goalNamesOf(types)) + '</strong>: please add it and send it to your line manager for approval in the ' + goalsLink + ' tab.'),
      L('Trong lúc chờ duyệt, bạn có thể làm trước một phần Tự đánh giá và lưu nháp.',
        'While waiting for approval, you can start part of your self assessment and save a draft.'),
      late ? L('Sau khi mục tiêu được duyệt, bạn hoàn thành và gửi. Lưu ý rằng, bạn chỉ được gửi <strong>1 lần</strong>. Sau khi gửi, bạn không thể chỉnh sửa Tự đánh giá hoặc thu hồi mục tiêu.',
               'Once your goals are approved, complete and submit it. Please note that you can submit <strong>only once</strong>. Afterwards you cannot edit the self assessment or withdraw goals.')
           : L('Sau khi mục tiêu được duyệt, bạn hoàn thành và gửi.',
               'Once your goals are approved, complete and submit it.')
    ];
  }

  function noteBlock(p){
    var list = noteList(p);
    if(!list) return '';
    /* Thai sản: bước Tự đánh giá thì tiêu đề nói nghỉ thai sản, không bắt buộc Tự đánh giá; qua bước đó thì tiêu đề là tình trạng như nhân viên
       thường (đang chờ ai đánh giá, hoặc vai đó đã hoàn thành), dòng thai sản xuống dưới (chị chốt 21/12/2026) */
    var after = p.maternity && !p.self && Y.stepState('self', p.now) === 'closed';
    var title = after ? esc(Y.doneTitle('nv', p, lg()) || Y.waitingTitle(p, lg()) || '')
      : p.maternity ? L('Bạn đang nghỉ thai sản - không bắt buộc Tự đánh giá','You are on maternity leave - self assessment not required')
      : L('Lưu ý:','Please note:');
    return '<div class="info-note yer-note-block"><i class="bx bx-info-circle"></i><div>' +
      '<div class="yer-box-title">' + title + '</div>' + U.abbrLm(title, list) + '</div></div>';
  }

  /* ── ENH-E02: nhân viên nộp bổ sung Tự đánh giá sau hạn (§27.1, chốt lại 07/10/2026) ──
     Không còn file, không có bước xác nhận đã đọc. Nhân viên bổ sung mục tiêu còn thiếu ở tab Danh sách mục tiêu (gửi
     Quản lý trực tiếp duyệt như bình thường), rồi làm Tự đánh giá ngay trên màn và gửi một lần, không chỉnh sửa. */
  /* ── Bốn lần nhắc nộp bổ sung (§27.3). Luật và câu chữ hình thức xử lý ở model. ── */
  /* Chỉ in đậm từ khóa của hình thức xử lý, phần còn lại để chữ thường cho dễ đọc */
  // Từ khóa in đậm nằm ở model (Y.lateTextHtml), dùng chung với màn Quản lý (04/10/2026)
  function lateNowHtml(r){ return r.consequence.map(function(k){ return Y.lateTextHtml(k, lg()); }).join(' '); }

  /* Khối quá hạn, đứng đầu tab (§27.1, §27.3; câu chữ C6 chị chốt 16/12/2026). MECE: tiêu đề là việc cần làm và hạn chót; nhãn đỏ là đã trễ bao nhiêu, lần
     nhắc thứ mấy; các dòng: mục tiêu còn thiếu (chỉ khi thiếu mục tiêu tối thiểu), `Lưu ý` chỉ nộp được 1 lần, không sửa được sau đó, hình thức xử lý nếu nộp và
     nếu không nộp ở lần nhắc này (Y.lateIfNowHtml, Y.lateIfNotHtml). */
  function lateNoteBlock(p){
    var r = p.lateRound;
    var missing = p.eligibility.reason === 'missing-goal';
    /* Chị chốt 21/12/2026: hình thức xử lý (nếu nộp, nếu không nộp ở lần nhắc này) đứng ngay dưới nhãn trễ, cùng nói về việc trễ;
       bên dưới là việc cần làm: mục tiêu còn thiếu (nếu có), lưu nháp, gửi, chỉ gửi 1 lần. Áp dụng mọi box nộp trễ của nhân viên. */
    var late = [Y.lateIfNowHtml(r, lg()), Y.lateIfNotHtml(r, lg())].filter(Boolean);
    var once = L('Bạn chỉ được gửi <strong>1 lần</strong>. Sau khi gửi, bạn không thể chỉnh sửa Tự đánh giá hoặc thu hồi mục tiêu.','You can submit <strong>only once</strong>. Afterwards you cannot edit the self assessment or withdraw goals.');
    /* Từng gửi trong hạn rồi mục tiêu thay đổi mà không gửi lại kịp (§8.4): cùng câu với box còn hạn, rồi lưu ý chỉ gửi 1 lần.
       Thiếu mục tiêu: lưu ý chỉ gửi 1 lần nằm ở dòng cuối của missingGoalItems (chị sửa mẫu 21/12/2026) */
    var todo = p.voidedSelf ? abbrList(voidedItems(p, true).concat(once)) : missing ? missingGoalItems(p, true) : [once];
    return '<div class="yer-note yer-late-note"><i class="bx ' + (missing ? 'bx-error-circle' : 'bx-time-five') + '"></i><div class="yer-late-note-body">' +
      '<div class="yer-box-title">' + L('Bạn cần nộp bổ sung Tự đánh giá cuối năm - hạn chót <strong>18:00 ngày ' + Y.fmt(r.deadline, lg()) + '</strong>',
                     'Submit your late year-end self assessment - due <strong>18:00 on ' + Y.fmt(r.deadline, lg()) + '</strong>') + '</div>' +
      '<span class="yer-late-status">' + esc(Y.lateChip(Y.lateDays(p.now), r.round, lg(), 'nv')) + '</span>' +
      late.map(function(x){ return '<p class="yer-late-ln">' + x + '</p>'; }).join('') +
      // Việc cần làm: hai dòng trở lên mới có gạch đầu dòng (U.noteList, chị chốt 21/12/2026)
      U.noteList(todo, 'yer-late-todo') + '</div></div>';
  }

  /* ═══ RENDER ═════════════════════════════════════════ */
  function render(){
    var root = el('yer-root');
    if(!root) return;
    var p = prof();
    if(!p){ root.innerHTML = ''; return; }
    loadDraft();
    syncChrome(p);

    var s = S.session();
    var yerOpen = Y.cmp(s.date, Y.step('self').from) >= 0;
    if(!yerOpen){
      root.innerHTML = toolbar(p, false) +
        '<div class="yer-empty"><i class="bx bx-calendar"></i>' +
        L('Kỳ đánh giá cuối năm bắt đầu từ <strong>' + Y.fmt(Y.step('self').from, lg()) + '</strong>.',
          'The year-end review opens on <strong>' + Y.fmt(Y.step('self').from, lg()) + '</strong>.') + '</div>';
      return;
    }

    var selfOpen = Y.stepState('self', s.date) === 'open';
    // Quyền nhập, gửi, mở lại lấy từ model (§5, §8). Thiếu mục tiêu vẫn nhập và lưu nháp được.
    var st = Y.selfAssessmentState(p);
    var editable = st.canEdit;
    var html = '';

    /* Quá hạn và còn trong bốn lần nhắc (§27.1, §27.3): màn vẫn như bình thường, khối thông báo quá hạn đứng trên cùng.
       Các ô mở để làm ngay (selfAssessmentState mode 'late'). Mục tiêu còn thiếu đã nằm ở bước 1 của khối
       này nên không dựng thêm khối cảnh báo thiếu mục tiêu. */
    // Thai sản không bắt buộc tự đánh giá (§12) nên không vào luồng nộp bổ sung.
    var lateOpen = !p.self && p.lateWindowOpen && !p.resigned && !p.maternity && !!p.lateRound;
    if(lateOpen) html += lateNoteBlock(p);

    /* Hết cả bốn lần nộp bổ sung mà chưa nộp (§27.3): chỉ còn một khối vàng báo đã hết hạn, làm nổi
       để nhân viên thấy ngay. Không dựng khối Lưu ý nữa vì không còn việc gì để chuẩn bị.
       Thiếu mục tiêu cũng dùng khối này, không dùng khối hồng thiếu mục tiêu (chốt 28/09/2026, nv21). */
    // Thai sản chỉ vào khối này khi hồ sơ dừng: không tự đánh giá và QLTT cũng không đánh giá tới hết hạn (chị chốt 18/10/2026)
    var lateClosed = !p.self && !editable && selfOpen === false && (!p.maternity || p.stopped) && !p.lateWindowOpen;

    /* Thiếu mục tiêu (§5): còn hạn thì vẫn tự đánh giá và lưu nháp, chỉ khóa nút Gửi.
       Hết hạn nộp bổ sung thì đi theo khối vàng lateClosed ở dưới. */
    // Thai sản đã qua hạn Tự đánh giá mà chưa làm: không còn việc cho nhân viên, khối Lưu ý nói thay (noteItems, 18/10/2026)
    var matAfter = p.maternity && !p.self && !selfOpen;
    // Còn hạn, chưa gửi: một khối hướng dẫn thay cho khối thiếu mục tiêu và khối Lưu ý (C1, 15/12/2026). Thai sản giữ khối riêng.
    var guideOn = selfOpen && editable && !p.self && !lateOpen && !p.maternity && !p.published && st.mode !== 'editing';
    if(guideOn) html += guideBlock(p);
    if(!guideOn && p.eligibility.reason === 'missing-goal' && !lateOpen && !lateClosed && !matAfter && !p.maternity && !p.published){
      var overdueMissing = !editable;
      var missName = '<strong class="yer-missing-goal">' + esc(missingGoalNames(p)) + '</strong>';
      html += '<div class="yer-note action"><i class="bx bx-error-circle"></i><div>' +
        (overdueMissing
          ? '<div class="yer-box-title">' + L('Bạn không thể thực hiện Tự đánh giá cuối năm','You cannot complete the Year-End self assessment') + '</div>' +
            L('Hồ sơ còn thiếu ' + missName + ' được duyệt. Hạn Tự đánh giá đã kết thúc lúc ' + Y.dueText(Y.step('self').to, 'vi') + '; hồ sơ được ghi nhận là Không đánh giá.',
              'The profile is missing an approved ' + missName + '. Self assessment closed at ' + Y.dueText(Y.step('self').to, 'en') + '; this profile is recorded as Not evaluated.')
          : '<div class="yer-box-title">' + L('Bạn chưa đủ điều kiện gửi Tự đánh giá cuối năm do thiếu ','You cannot submit your Year-End self assessment yet: missing an approved ') +
              missName + L(' được duyệt.','.') + '</div>' +
            L('Vui lòng tạo và gửi Quản lý trực tiếp duyệt tại tab <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a>.',
              'Please create it and send it to your line manager for approval in the <a href="#" class="yer-note-link" data-go-tab="0">Goal list</a> tab.') + '<br>' +
            L('Trong lúc này, bạn vẫn có thể nhập thông tin và lưu nháp bản tự đánh giá.',
              'Meanwhile, you can still enter your assessment and save it as a draft.')) +
        /* Gộp luôn các gạch đầu dòng Lưu ý vào đây. Tách thành hai box rồi để khối khác
           chen vào giữa thì rối mắt, mà hai box lại nói trùng chuyện mục tiêu đã duyệt. */
        noteList(p, { skipGoalRule: true }) +
        // Không có nút riêng: cụm Danh sách mục tiêu trong câu đã là liên kết sang tab đó (chốt 28/09/2026)
        '</div></div>';
      // KHÔNG dừng ở đây: phần mục tiêu đã có vẫn hiện ra để nhân viên biết mình đang ở đâu.
    }

    /* Đang chỉnh sửa lại bản đã gửi (§8): khối này thay cho banner Đã hoàn thành,
       đứng đầu tab vì đây là việc đang dở, phải gửi lại trước hạn. */
    if(st.mode === 'editing'){
      var dl = Y.fmt(st.deadline, lg());
      html += '<div class="yer-note action yer-edit-note"><i class="bx bx-edit-alt"></i><div>' +
        /* C5 (chị chốt 15/12/2026): tiêu đề nói việc và hạn; hai dòng: QLTT đang thấy bản nào, thêm mục tiêu ở đâu.
           Bỏ `Phạm vi chỉnh sửa` (form đã mở); nút Hủy chỉnh sửa chuyển ra hàng nút (toolbar). */
        '<div class="yer-box-title">' + L('Bạn đang chỉnh sửa Tự đánh giá - gửi lại trước <strong>18:00 ngày ' + dl + '</strong>',
                       'You are editing your self assessment - resubmit before <strong>18:00 on ' + dl + '</strong>') + '</div>' +
        '<ul class="yer-note-list"><li>' +
        // Thêm: không gửi lại trước hạn thì hệ thống ghi nhận bản đã gửi (chị góp ý 21/12/2026), gộp chung một dòng cho gọn
        L('Quản lý trực tiếp đang thấy bản đã gửi ' + sentAtText(p) + '. Nếu bạn không gửi lại trước hạn chót, hệ thống ghi nhận bản này.',
          'Your line manager sees the version submitted ' + sentAtText(p) + '. If you do not resubmit before the deadline, this version is kept.') + '</li><li>' +
        L('Muốn thêm mục tiêu: tạo và gửi Quản lý trực tiếp duyệt tại tab <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a>.',
          'To add a goal: create it and send it for approval in the <a href="#" class="yer-note-link" data-go-tab="0">Goal list</a> tab.') +
        '</li></ul></div></div>';
    }

    // Thiếu mục tiêu hoặc đang chỉnh sửa thì khối phía trên đã là box thông tin duy nhất (§40.5a)
    var hasWarnNote = guideOn || (p.eligibility.reason === 'missing-goal' && !lateClosed && !matAfter && !p.maternity) || st.mode === 'editing' || lateOpen;
    // Đã công bố: banner Đã công bố thay chỗ mọi Box (§40.5a dòng 1)
    if(p.published){ lateClosed = false; hasWarnNote = false; }
    html += toolbar(p, editable) + submitBanner(p) +
      ((p.self || p.published || hasWarnNote || lateClosed) ? '' : noteBlock(p));

    // Thông báo thai sản nằm trong khối Lưu ý ở trên (xem noteBlock), không dựng riêng.
    // Ngày nghỉ việc hiển thị bằng badge LWD trên thẻ thông tin nhân viên (xem syncChrome).
    // Chỉ một box thông tin (§40.5a): các khối phía trên đã hiện thì không dựng thêm
    if(lateClosed && !hasWarnNote){
      // Câu chữ C6 (chị chốt 16/12/2026): không nhắc hạn nộp đã qua; hình thức xử lý của lần nhắc 4 ghi đủ nguyên văn
      // Nhãn nói rõ hình thức xử lý là vì bạn không hoàn thành Tự đánh giá, cùng câu với box dừng quy trình (chị duyệt 21/12/2026)
      var measure = '<strong>' + L('Hình thức xử lý do bạn không hoàn thành Tự đánh giá:', 'Consequence for not completing your self assessment:') + '</strong> ' + esc(Y.lateText('discipline', lg()));
      var lmDue = '<strong>' + Y.dueText(p.lmDeadline, lg()) + '</strong>';
      var title, closedItems, chip = '';
      if(p.stopped){
        // Hồ sơ Không đánh giá (p.stopped): cùng tiêu đề và lý do với M-06 (closedBlock). Thai sản không có hình thức xử lý (chị chốt 18/10/2026)
        title = L('Dừng quy trình đánh giá cuối năm - không có điểm trên hệ thống', 'Year-end review stopped - no rating in the system');
        closedItems = ['<strong>' + L('Lý do:', 'Reason:') + '</strong> ' + (p.maternity
          ? L('Bạn nghỉ thai sản, không bắt buộc Tự đánh giá, và Quản lý trực tiếp không đánh giá trước hạn chót ' + lmDue + '.',
              'You are on maternity leave, so the self assessment is not required, and your line manager did not review you by ' + lmDue + '.')
          // Một lý do chung, không nói thiếu mục tiêu: dừng vì hết hạn QLTT mà không ai đánh giá (chị chốt 16/12/2026)
          : L('Bạn không nộp bổ sung Tự đánh giá sau 4 lần nhắc và Quản lý trực tiếp không đánh giá trước hạn chót ' + lmDue + '.',
              'You did not submit the late self assessment after 4 reminders and your line manager did not review you by ' + lmDue + '.'))];
        // Hình thức xử lý là của nhân viên vì không hoàn thành Tự đánh giá, không phải vì QLTT không đánh giá (chị góp ý 21/12/2026)
        if(!p.maternity) closedItems.push('<strong>' + L('Hình thức xử lý do bạn không hoàn thành Tự đánh giá:', 'Consequence for not completing your self assessment:') + '</strong> ' + esc(Y.lateText('discipline', lg())));
      } else {
        /* Chưa dừng: tiêu đề theo logic chung của box (§42). Còn thiếu mục tiêu (theo noti) thì vẫn là việc của nhân viên tới hết hạn QLTT; đủ rồi thì đang chờ ai, hạn chót.
           Nhãn đỏ và hình thức xử lý luôn có. */
        chip = '<span class="yer-late-status">' + L('Bạn không nộp bổ sung Tự đánh giá sau 4 lần nhắc','You did not submit the late self assessment after 4 reminders') + '</span>';
        if(Y.needGoalsForLm(p)){
          var missX = esc(missingGoalNames(p));
          /* Chị duyệt 21/12/2026: tiêu đề là tình trạng (không ghi hạn chót); bên dưới mỗi dòng một chủ thể, theo thứ tự thời gian:
             bạn bổ sung và gửi duyệt; Quản lý trực tiếp duyệt xong thì đánh giá trước hạn chót của mình; quá hạn chưa đánh giá thì dừng. */
          title = L('Bạn chưa đủ mục tiêu để được đánh giá cuối năm', 'Your goals are not complete for the year-end review');
          closedItems = [
            L('Bạn bổ sung <strong>' + missX + '</strong> và gửi Quản lý trực tiếp duyệt tại tab <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a>.',
              'Add the <strong>' + missX + '</strong> and send it to your line manager for approval in the <a href="#" class="yer-note-link" data-go-tab="0">Goal list</a> tab.'),
            L('Sau khi mục tiêu được duyệt, Quản lý trực tiếp sẽ đánh giá cuối năm cho bạn trước ' + lmDue + '.',
              'Once your goals are approved, your line manager will complete your year-end review before ' + lmDue + '.'),
            L('Nếu quá hạn chót trên mà Quản lý trực tiếp chưa đánh giá, quy trình Đánh giá cuối năm của bạn sẽ dừng trên hệ thống.',
              'If your line manager has not reviewed you by this deadline, your Year-end Review process will stop in the system.'),
            measure];
        } else {
          title = esc(Y.doneTitle('nv', p, lg()) || Y.waitingTitle(p, lg()) || '');
          closedItems = [esc(Y.doneUntil(p, lg()) || ''), measure].filter(Boolean);
        }
      }
      html += '<div class="yer-note yer-late-closed"><i class="bx bx-time-five"></i><div class="yer-late-note-body">' +
        '<div class="yer-box-title">' + title + '</div>' +
        // Nhãn đỏ và hình thức xử lý đứng ngay dưới tiêu đề như box nộp trễ (chị chốt 21/12/2026); bên dưới là các dòng còn lại, hai dòng trở lên mới có gạch đầu dòng
        (chip ? '<div class="yer-late-zone yer-late-top">' + chip + '<p>' + measure + '</p></div>' : '') +
        U.noteList(closedItems.filter(function(x){ return !chip || x !== measure; }), 'yer-late-todo') +
        '</div></div>';
    }

    html += goalSection(p, 'what', editable) + goalSection(p, 'dev', editable) + howSection(p, editable);
    html += overallCard(p, editable) + upperCommentsCard(p);

    root.innerHTML = html;
    // Cụm ngày giờ không bị ngắt dòng (U.keepDates, chị chốt 21/12/2026)
    U.keepDates(root);
    afterRender(p);
  }

  /* Nhận xét của Quản lý cấp 2 và Trưởng đơn vị (§7): nhân viên chỉ đọc nhận xét, không thấy
     điểm của hai cấp này. Không có nhận xét nào thì không dựng khối, màn giữ như bình thường. */
  function upperCommentsCard(p){
    var rows = [];
    var who = Y.actors(p);
    if(p.lm2 && String(p.lm2.comment || '').trim())
      rows.push({ id:'lm2', title:L('Nhận xét của QL cấp 2','Second-level manager comment'), text:p.lm2.comment, by:who.lm2 });
    if(p.hod && String(p.hod.comment || '').trim())
      rows.push({ id:'hod', title:L('Nhận xét của HOD','Head of department comment'), text:p.hod.comment, by:who.hod });
    if(!rows.length) return '';
    return '<div class="overall-card yer-upper-card"><div class="overall-hd"><i class="bx bx-message-square-detail"></i>' +
      '<span class="overall-title">' + L('Nhận xét của các cấp quản lý','Comments from upper management') + '</span></div>' +
      '<div class="overall-grid' + (rows.length === 1 ? ' yer-upper-one' : '') + '">' + rows.map(function(r){
        return '<div class="overall-panel"><div class="op-hd"><i class="bx bx-user-check"></i>' + esc(r.title) + actorDomain(r.by) + '</div>' +
          editorHtml('yer-' + r.id + '-cmt', '', 1000, r.text, 'yer-cc-' + r.id, true) + '</div>';
      }).join('') + '</div></div>';
  }

  function afterRender(p){
    U.collapsible(el('yer-root'));
    mountMascotGuide(p);
    /* mount rating control */
    document.querySelectorAll('#yer-root [data-rt]').forEach(function(node){
      var key = node.dataset.rt;
      var val = node.dataset.val === '' ? null : Number(node.dataset.val);
      U.rating(node, {
        defInto: node.dataset.def || null,
        step: node.dataset.half === '1' ? 'half' : 'int',
        value: val,
        readonly: node.dataset.ro === '1',
        compact: node.dataset.half !== '1',
        onChange: function(v){ onRating(key, v); }
      });
    });

    // Bảng mục tiêu dựng lại mỗi lần render nên phải gắn lại hover và click chi tiết
    if(window.bindReviewGoalRows) window.bindReviewGoalRows(el('yer-root'));

    document.querySelectorAll('#yer-root [data-toggle]').forEach(function(b){
      b.addEventListener('click', function(){ el(b.dataset.toggle).classList.toggle('open'); });
    });
    document.querySelectorAll('#yer-root .ev-content[contenteditable="true"]').forEach(function(ed){
      var missKey = ed.id === 'yer-op-cmt' ? 'op-cmt' : 'cmt:' + ed.id.replace('yer-cmt-', '');
      ed.addEventListener('input', function(){
        collectEditors(); U.dirty.mark();
        if(ed.textContent.trim()) unmarkMissing(missKey);
      });
    });
    paintMissing();

    // Liên kết trong khối Lưu ý: đổi tab ngay trong màn, không rời trang
    document.querySelectorAll('#yer-root .yer-note-link').forEach(function(a){
      a.addEventListener('click', function(ev){
        ev.preventDefault();
        window.switchMainTab(Number(a.dataset.goTab));
      });
    });
    var st = Y.selfAssessmentState(p);
    var d = el('yer-btn-draft');
    if(d) d.addEventListener('click', function(){
      collectEditors();
      // Thiếu mục tiêu: vẫn lưu, và nhắc ngay việc phải bổ sung (§5)
      if(st.submitBlock){ saveDraft(true); missingGoalDialog(p, true); }
      else saveDraft();
    });
    var sb = el('yer-btn-submit');
    if(sb) sb.addEventListener('click', function(){
      collectEditors();
      if(!st.canSubmit){ missingGoalDialog(p, false); return; }
      submitSelf(p);
    });
    var edit = el('yer-btn-edit');
    if(edit) edit.addEventListener('click', function(){ reopenSelf(p); });
    var cancelEdit = el('yer-btn-cancel-edit');
    if(cancelEdit) cancelEdit.addEventListener('click', function(){ cancelEditing(p); });
    var hist = el('yer-btn-history');
    if(hist) hist.addEventListener('click', function(){ historyDialog(p); });
    bindFloatingToolbar();
    // Menu tải kết quả: đóng mở bằng toggleDownloadMenu của E-05, bấm ra ngoài thì E-05 tự đóng
    var dl = el('yer-dl');
    if(dl) dl.addEventListener('click', function(ev){
      ev.stopPropagation();
      if(window.toggleDownloadMenu) window.toggleDownloadMenu(dl);
    });
    document.querySelectorAll('#yer-root [data-yer-dl]').forEach(function(b){
      b.addEventListener('click', function(){
        if(window.closeDownloadMenus) window.closeDownloadMenus();
        U.toast(b.dataset.yerDl === 'pdf'
          ? L('Đang chuẩn bị file PDF kết quả đánh giá','Preparing the result PDF')
          : L('Đang chuẩn bị file Excel kết quả đánh giá','Preparing the result Excel file'));
      });
    });
  }

  function onRating(key, v){
    var bits = key.split(':');
    if(bits[0] === 'goal') draft.goalScores[bits[1]] = v;
    else if(bits[0] === 'how') draft.howScores[bits[1]] = v;
    else if(key === 'overall'){ draft.overall = draft.overall || {}; draft.overall.score = v; }
    if(v != null) unmarkMissing(key);
    U.dirty.mark();
  }

  function collectEditors(){
    ['what','dev','how'].forEach(function(type){
      var ed = el('yer-cmt-' + type);
      if(ed) draft.comments[type] = ed.textContent.trim();
    });
    var op = el('yer-op-cmt');
    if(op){ draft.overall = draft.overall || {}; draft.overall.comment = op.textContent.trim(); }
  }

  /* Ô còn thiếu khi bấm Gửi, gom theo từng khối trên màn để popup liệt kê mỗi khối một dòng.
     key là mã ô để tô viền đỏ sau khi đóng popup (markMissing). */
  function missingGroups(p){
    var groups = [];
    function typeName(t){ return lg()==='en' ? TYPE[t].en : TYPE[t].vi; }
    ['what','dev'].forEach(function(type){
      var list = approvedGoals(p, type);
      var keys = [];
      list.forEach(function(g){
        // Mục tiêu đã chốt hoàn thành thì không có ô để nhập, nên không được đòi
        if((p.completedGoals||{})[g.id]) return;
        if(draft.goalScores[g.id] == null) keys.push('goal:' + g.id);
      });
      var noScore = keys.length > 0;
      var noCmt = !!list.length && !(draft.comments[type]||'').trim();
      if(noCmt) keys.push('cmt:' + type);
      if(keys.length) groups.push({ title:typeName(type), score:noScore, comment:noCmt, keys:keys });
    });
    var howKeys = [];
    CORE_VALUES.forEach(function(cv, i){ if(draft.howScores[i] == null) howKeys.push('how:' + i); });
    var howScore = howKeys.length > 0, howCmt = !(draft.comments.how||'').trim();
    if(howCmt) howKeys.push('cmt:how');
    if(howKeys.length) groups.push({ title:typeName('how'), score:howScore, comment:howCmt, keys:howKeys });
    var opKeys = [];
    var opScore = !draft.overall || draft.overall.score == null;
    var opCmt = !draft.overall || !(draft.overall.comment||'').trim();
    if(opScore) opKeys.push('overall');
    if(opCmt) opKeys.push('op-cmt');
    if(opKeys.length) groups.push({ title:L('Đánh giá toàn diện','Overall assessment'), score:opScore, comment:opCmt, keys:opKeys });
    return groups;
  }

  /* Viền đỏ cho ô còn thiếu (DS §14, lỗi form dùng --err). Giữ trong biến để render lại vẫn còn;
     nhân viên điền ô nào thì ô đó hết đỏ (unmarkMissing). */
  var missKeys = [];
  function missNode(key){
    if(key === 'cmt:what' || key === 'cmt:dev' || key === 'cmt:how' || key === 'op-cmt'){
      var ed = el(key === 'op-cmt' ? 'yer-op-cmt' : 'yer-cmt-' + key.slice(4));
      return ed ? ed.closest('.ev-editor-wrap') : null;
    }
    return document.querySelector('#yer-root [data-rt="' + key + '"]');
  }
  function paintMissing(){
    document.querySelectorAll('#yer-root .yer-miss').forEach(function(n){ n.classList.remove('yer-miss'); });
    missKeys.forEach(function(k){ var n = missNode(k); if(n) n.classList.add('yer-miss'); });
  }
  function unmarkMissing(key){
    var i = missKeys.indexOf(key);
    if(i < 0) return;
    missKeys.splice(i, 1);
    var n = missNode(key);
    if(n) n.classList.remove('yer-miss');
  }
  function markMissing(groups){
    missKeys = [];
    groups.forEach(function(g){ missKeys = missKeys.concat(g.keys); });
    paintMissing();
    missKeys.forEach(function(k){ U.unfold(missNode(k)); }); // ô còn thiếu nằm trong phần đang thu gọn thì mở ra
    if(missKeys.length) U.scrollToField(missNode(missKeys[0]));
  }

  function missingGoalNames(p){
    var miss = [];
    if(p.eligibility.missingWhat) miss.push(L('Mục tiêu công việc','a work goal'));
    if(p.eligibility.missingDev) miss.push(L('Mục tiêu phát triển','a development goal'));
    return miss.join(L(' và ',' and '));
  }

  /* Thiếu mục tiêu: dùng chung cho lúc lưu nháp (saved) và lúc bấm nút Gửi đang khóa.
     Lưu nháp thì tiêu đề là thông báo thành công, dòng dưới là hướng dẫn việc còn thiếu.
     Không nhắc hạn ở đây: hạn đã có ở nút Tiến trình đánh giá. */
  function missingGoalDialog(p, saved){
    U.dialog({
      title: saved ? L('Lưu nháp thành công','Draft saved') : L('Chưa gửi được Tự đánh giá','You cannot submit yet'),
      html: '<p>' + L('Bạn còn thiếu <strong>' + esc(missingGoalNames(p)) + '</strong>, hãy thiết lập và gửi Quản lý trực tiếp duyệt để tiếp tục hoàn thành Tự đánh giá.',
                      'You are still missing <strong>' + esc(missingGoalNames(p)) + '</strong>. Set it up and send it to your line manager for approval to complete your self assessment.') + '</p>',
      buttons: [
        { label:L('Để sau','Later'), variant:'quiet' },
        { label:L('Tới Danh sách mục tiêu','Go to Goals'), variant:'default', icon:'bx-target-lock', act:function(){ window.switchMainTab(0); } }
      ]
    });
  }

  function clock(){
    var now = new Date();
    return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  }

  /* ── Thao tác mục tiêu ở tab Danh sách mục tiêu trong kỳ cuối năm (§8.4, chị chốt 30/12/2026) ──
     E-05 gọi ba hàm này; tab đang là bản tĩnh (chưa liên quan Tự đánh giá) thì trả về false để màn tự xử lý như cũ. */
  function goalOfCard(p, node){
    var id = node && node.id && node.id.indexOf('lg-') === 0 ? node.id.slice(3) : null;
    return id ? (p.goals || []).filter(function(g){ return g.id === id; })[0] || null : null;
  }
  function dataTab(p){ return !!p && Y.goalTabFromData(p); }
  function goalDialog(title, intro, items, label, icon, act, tail){
    U.dialog({
      className: 'yer-confirm-dlg', title: title,
      html: '<p class="yer-goal-dlg-in">' + intro + '</p><ul class="yer-dlg-list"><li>' + abbrList(items).join('</li><li>') + '</li></ul>' + (tail ? '<p class="yer-goal-dlg-tail">' + tail + '</p>' : ''),
      buttons: [ { label:L('Hủy','Cancel'), variant:'quiet' }, { label:label, variant:'default', icon:icon, act:act } ]
    });
  }
  function doRecall(p, g){
    var s = S.session(), wasApproved = g.status === 'approved';
    // Đang sửa hoặc có bản nháp: giữ nội dung, bỏ điểm của mục tiêu vừa thu hồi; không còn bản đã gửi để hủy chỉnh sửa về
    var d = actsOf().selfDraft;
    if(wasApproved && d){
      d = JSON.parse(JSON.stringify(d));
      if(d.goalScores) delete d.goalScores[g.id];
      S.clearAct(s.emp, 'selfDraft'); S.setAct(s.emp, 'selfDraft', d);
    }
    if(wasApproved) S.clearAct(s.emp, 'selfEditing');
    S.goalOp(s.emp, { op:'recall', id:g.id, wasApproved: wasApproved });
    U.toast(wasApproved ? L('Đã thu hồi. Mục tiêu chuyển về Cần cập nhật.','Goal withdrawn and moved to Update requested.') : L('Đã thu hồi mục tiêu về Nháp.','Goal withdrawn to Draft.'));
    render();
  }
  window.yerGoalRecall = function(node){
    var p = prof();
    if(!dataTab(p)) return false;
    var g = goalOfCard(p, node);
    if(!g) return false;
    if(Y.goalRecallLocked(p)) return true;
    var im = Y.recallImpact(p, g.id);
    if(!im){ doRecall(p, g); return true; }
    var type = '<strong>' + esc(goalNamesOf([im.type])) + '</strong>';
    var act = function(){ doRecall(p, g); };
    var label = L('Thu hồi mục tiêu','Withdraw goal');
    var due = '<strong>18:00 ' + L('ngày ','on ') + esc(Y.fmt(im.kind === 'late' ? p.lateRound.deadline : Y.step('self').to, lg())) + '</strong>';
    /* Câu chữ chị góp ý 30/12/2026: mỗi dòng một ý, nói thẳng việc cần làm, dòng hạn chót ngắn gọn. Ba tình huống (còn hạn thiếu mục tiêu,
       còn hạn vẫn đủ, nộp trễ) dùng cùng khung, chỉ khác dòng trạng thái và dòng hạn chót. */
    var late = im.kind === 'late', short = late ? im.missing : im.kind === 'last';
    var send = late ? L('nộp Tự đánh giá','submit your self assessment') : L('gửi lại Tự đánh giá','resubmit your self assessment');
    var then = L('Sau khi Quản lý trực tiếp duyệt, bạn đánh giá mục tiêu này và <strong>' + send + '</strong>.','Once your line manager approves it, rate it and <strong>' + send + '</strong>.');
    goalDialog(L('Thu hồi mục tiêu đã duyệt','Withdraw an approved goal'), L('Nếu bạn thu hồi mục tiêu này:','If you withdraw this goal:'), [
      late ? '' : L('Trạng thái Tự đánh giá chuyển từ <strong>Đã tự đánh giá</strong> sang <strong>Chưa tự đánh giá</strong>.',
        'Your status changes from <strong>Self assessment done</strong> to <strong>Self assessment missing</strong>.'),
      L('Điểm của mục tiêu này bị xóa. Điểm và nhận xét còn lại được giữ ở bản nháp.','The rating of this goal is deleted. Your other ratings and comments are kept as a draft.'),
      short ? L('Bạn sẽ thiếu ' + type + ', cần sửa mục tiêu này và gửi Quản lý trực tiếp duyệt. ',
                'You will be missing an approved ' + type + ': update this goal and send it to your line manager for approval. ') + then : '',
      short ? '' : L('Nếu không dùng mục tiêu này nữa: bạn có thể <strong>' + send + ' ngay</strong>.','If you no longer need this goal: you can <strong>' + send + ' now</strong>.'),
      short ? '' : L('Nếu vẫn muốn dùng mục tiêu này: bạn sửa và gửi Quản lý trực tiếp duyệt. ','If you still want to use this goal: update it and send it to your line manager for approval. ') + then,
      late ? L('Hạn chót nộp bổ sung không đổi: ' + due + ' (lần nhắc thứ ' + p.lateRound.round + ').','The late submission deadline does not change: ' + due + ' (reminder ' + p.lateRound.round + ').') : resendDue(due),
      late ? L('Bạn chỉ được nộp <strong>1 lần</strong>. Sau khi nộp, bạn không thể thu hồi mục tiêu.','You can submit <strong>only once</strong>. Afterwards you cannot withdraw goals.') : ''
    ].filter(Boolean), label, 'bx-undo', act);
    return true;
  };
  // Dòng hạn chót chung của popup thu hồi và popup gửi duyệt
  function resendDue(due){
    return L('Hạn chót gửi lại: ' + due + '. Quá hạn được tính là <strong>nộp trễ</strong>.','Resubmit by ' + due + '. After that, it counts as a <strong>late submission</strong>.');
  }
  // Ngày của mục tiêu ở dạng ô chọn ngày; năm lấy theo năm đánh giá
  window.yerGoalForm = function(node){
    var p = prof(), g = dataTab(p) && goalOfCard(p, node);
    if(!g) return null;
    function iso(v){ var a = String(v || '').split('/'); return a.length >= 2 ? '2026-' + a[1] + '-' + a[0] : ''; }
    return { from: iso(g.s), to: iso(g.e) };
  };
  function sendGoal(p, id, goal, done){
    var act = function(){
      S.goalOp(S.session().emp, { op:'send', id:id, goal:goal });
      if(done) done();
      U.toast(L('Đã gửi mục tiêu cho Quản lý trực tiếp duyệt','Goal sent to your line manager for approval'));
      render();
    };
    // Chỉ cảnh báo khi đã gửi Tự đánh giá và còn trong hạn: duyệt xong thì phải đánh giá thêm và gửi lại
    if(!p.self || Y.stepState('self', p.now) !== 'open'){ act(); return; }
    var due = '<strong>18:00 ' + L('ngày ','on ') + esc(Y.fmt(Y.step('self').to, lg())) + '</strong>';
    goalDialog(L('Gửi duyệt mục tiêu','Send goal for approval'),
      L('Khi Quản lý trực tiếp duyệt mục tiêu này:','When your line manager approves this goal:'), [
      L('Trạng thái Tự đánh giá chuyển từ <strong>Đã tự đánh giá</strong> sang <strong>Chưa tự đánh giá</strong>.',
        'Your status changes from <strong>Self assessment done</strong> to <strong>Self assessment missing</strong>.'),
      L('Bạn cần đánh giá mục tiêu này và <strong>gửi lại Tự đánh giá</strong>.','Rate this goal and <strong>resubmit your self assessment</strong>.'),
      resendDue(due)
    ], L('Gửi duyệt','Send'), 'bx-send', act,
      L('Nếu tới hạn chót mà Quản lý trực tiếp chưa duyệt: bạn không cần gửi lại, Tự đánh giá đã gửi vẫn được giữ và mục tiêu này không được đánh giá cuối năm.',
        'If your line manager has not approved it by the deadline: you do not need to resubmit, your submitted self assessment is kept and this goal is not included in the year-end review.'));
  }
  // op: 'draft' | 'send'; node: thẻ đang sửa hoặc null; v: giá trị trong popup Tạo / Sửa mục tiêu
  window.yerGoalSave = function(op, node, v){
    var p = prof();
    if(!dataTab(p) || Y.goalsLocked(p)) return false;
    var g = goalOfCard(p, node), PR = { 'Cao':'h', 'Trung bình':'m', 'Thấp':'l' };
    function dm(x){ var a = String(x || '').split('-'); return a.length === 3 ? a[2] + '/' + a[1] : ''; }
    var goal = { type:v.type, title:v.title, result:v.result, prio: v.type === 'dev' ? null : PR[v.prio] || null, s:dm(v.from), e:dm(v.to), comments:[] };
    var id = g ? g.id : 'ng' + Date.now();
    if(op === 'draft'){
      // Mục tiêu Cần cập nhật lưu nháp thì vẫn là Cần cập nhật: chỉ đổi nội dung
      S.goalOp(S.session().emp, { op: g && g.status === 'update' ? 'update' : 'draft', id:id, goal:goal });
      window.doClose(); render(); return true;
    }
    sendGoal(p, id, goal, window.doClose);
    return true;
  };
  // Nút Gửi quản lý trong hộp chi tiết của mục tiêu Nháp
  window.yerGoalSend = function(node){
    var p = prof(), g = dataTab(p) && goalOfCard(p, node);
    if(g && !Y.goalsLocked(p)) sendGoal(p, g.id, null);
  };

  /* Lịch sử chỉnh sửa (§8): mỗi lần gửi, mở lại, hủy và gửi lại đều ghi một dòng */
  function appendLog(entry){
    var s = S.session();
    var p = prof();
    var items = ((actsOf().selfLog || {}).items || []).slice();
    items.push(Object.assign({ at: s.date, time: clock(), seq: Date.now(), by: p ? p.emp.login : '' }, entry));
    S.setAct(s.emp, 'selfLog', { items: items });
  }

  function snapshotDraft(){
    return {
      goalScores: draft.goalScores,
      howScores: CORE_VALUES.map(function(_, i){ return draft.howScores[i]; }),
      comments: draft.comments,
      overall: draft.overall
    };
  }

  function submitSelf(p){
    var groups = missingGroups(p);
    if(groups.length){
      /* Mỗi khối còn thiếu một gạch đầu dòng. Đóng popup (Đã hiểu hay dấu x) thì các ô thiếu
         có viền đỏ và màn cuộn tới ô đầu tiên (chốt 28/09/2026). */
      var mark = function(){ markMissing(groups); };
      U.dialog({
        className: 'yer-miss-dialog',
        title: L('Bạn chưa thể gửi Tự đánh giá vì thiếu thông tin','You cannot submit your self assessment yet: information is missing'),
        html: U.missingHtml(groups, L('Bạn vui lòng bổ sung:','Please complete:'), lg()),
        buttons: [{ label:L('Đã hiểu','Got it'), variant:'default', act:mark }],
        onDismiss: mark
      });
      return;
    }
    missKeys = [];
    var st = Y.selfAssessmentState(p);
    if(st.mode === 'late'){ confirmLateSubmit(p); return; }
    var again = st.mode === 'editing', voided = p.voidedSelf;
    var deadline = Y.fmt(st.deadline, lg());
    /* Mỗi ý một gạch đầu dòng, hạn chỉnh sửa in đậm (chốt 28/09/2026) */
    U.dialog({
      className: 'yer-confirm-dlg',
      title: again || voided ? L('Xác nhận gửi lại Tự đánh giá cuối năm','Confirm resubmitting your year-end self assessment')
                   : L('Xác nhận gửi Tự đánh giá cuối năm','Confirm submitting your year-end self assessment'),
      html: '<ul class="yer-dlg-list">' + (again
        // Mốc gửi có giờ, hạn có 18:00, như popup Chỉnh sửa (chị góp ý 16/12/2026)
        ? '<li>' + L('Bản Tự đánh giá này sẽ thay bản đã gửi ' + sentAtText(p) + '.',
                     'This self assessment replaces the one submitted ' + sentAtText(p) + '.') + '</li>'
        : '<li>' + L('Bản Tự đánh giá sẽ được chuyển tới Quản lý trực tiếp.','Your self assessment will be sent to your line manager.') + '</li>') +
        '<li>' + L('Bạn có thể chỉnh sửa tới <strong>18:00 ngày ' + deadline + '</strong>.',
                   'You can still edit until <strong>18:00 on ' + deadline + '</strong>.') + '</li></ul>',
      buttons: [
        { label:L('Kiểm tra lại','Review again'), variant:'quiet' },
        { label: again || voided ? L('Gửi lại','Resubmit') : L('Gửi Tự đánh giá','Submit'), variant:'default', icon:'bx-send', act:function(){
            var s = S.session();
            var next = Object.assign({ at: s.date, time: clock(), seq: Date.now() }, snapshotDraft());
            S.clearAct(s.emp, 'selfEditing');
            if(again || voided){
              // Ghi đủ nội dung bản trước và bản sau để lịch sử so được từng phần
              appendLog({ type:'resubmit', before: JSON.parse(JSON.stringify(again ? p.self : voided.content)), after: JSON.parse(JSON.stringify(next)) });
            } else {
              appendLog({ type:'submit', overall: next.overall ? next.overall.score : null });
            }
            S.setAct(s.emp, 'self', next);
            S.clearAct(s.emp, 'selfDraft');
            U.dirty.clear();
            U.toast(again || voided ? L('Đã gửi lại Tự đánh giá','Self assessment resubmitted') : L('Đã gửi Tự đánh giá','Self assessment submitted'));
            render();
            // Gửi xong thì đưa nhân viên lên banner xanh đầu tab để thấy ngay kết quả (chốt 28/09/2026)
            var banner = document.querySelector('#yer-root .submit-banner');
            if(banner) banner.scrollIntoView({ behavior:'smooth', block:'center' });
          } }
      ]
    });
  }

  /* Gửi bản nộp bổ sung (§27.1; câu chữ C6 chị chốt 16/12/2026): cùng kiểu popup xác nhận gửi thường, mỗi ý một gạch. Chi tiết `chỉ nộp một lần` nằm ở đây, box
     đầu tab chỉ nhắc ngắn. Còn mục tiêu chờ duyệt thì nói rõ các mục tiêu đó không được đánh giá. */
  function confirmLateSubmit(p){
    var r = p.lateRound;
    var pend = Y.pendingGoals(p).length;
    var items = [
      L('Bạn chỉ nộp được <strong>một lần</strong>. Sau khi nộp, bạn <strong>không thể chỉnh sửa Tự đánh giá hoặc thu hồi mục tiêu</strong>.',
        'You can submit <strong>only once</strong>. After submitting, you <strong>cannot edit the self assessment or withdraw goals</strong>.'),
      L('Hồ sơ được ghi nhận <strong>trễ ' + Y.lateDays(p.now) + ' ngày làm việc</strong>, nộp ở <strong>lần nhắc thứ ' + r.round + '</strong>.',
        'This is recorded as <strong>' + Y.lateDays(p.now) + ' working days late</strong>, at <strong>reminder ' + r.round + '</strong>.'),
      r.consequence.length ? '<strong>' + L('Hình thức xử lý:','Consequence:') + '</strong> ' + lateNowHtml(r) : '',
      pend ? L('Còn <strong>' + pend + ' mục tiêu đang chờ Quản lý trực tiếp duyệt</strong>, sẽ không được đánh giá trong bản này.',
               '<strong>' + pend + ' goal' + (pend === 1 ? ' is' : 's are') + ' awaiting approval</strong> and will not be rated in this submission.') : ''
    ].filter(Boolean);
    U.dialog({
      className: 'yer-confirm-dlg',
      title:L('Xác nhận nộp bổ sung Tự đánh giá cuối năm','Confirm your late year-end self assessment'),
      html:'<ul class="yer-dlg-list"><li>' + items.join('</li><li>') + '</li></ul>',
      buttons:[
        { label:L('Kiểm tra lại','Review again'), variant:'quiet' },
        { label:L('Nộp bổ sung','Submit'), variant:'default', icon:'bx-send', act:function(){
            var s = S.session();
            var next = Object.assign({ at: s.date, time: clock(), seq: Date.now() }, snapshotDraft());
            if(p.voidedSelf) appendLog({ type:'resubmit', before: JSON.parse(JSON.stringify(p.voidedSelf.content)), after: JSON.parse(JSON.stringify(next)) });
            else appendLog({ type:'submit', overall: next.overall ? next.overall.score : null });
            S.setAct(s.emp, 'self', next);
            S.clearAct(s.emp, 'selfDraft');
            U.dirty.clear();
            U.toast(L('Đã gửi Tự đánh giá cho Quản lý trực tiếp','Self assessment sent to your line manager'));
            render();
            var banner = document.querySelector('#yer-root .submit-banner');
            if(banner) banner.scrollIntoView({ behavior:'smooth', block:'center' });
          } }
      ]
    });
  }

  /* Mốc của bản đang được ghi nhận: `lúc hh:mm ngày dd/mm/yyyy` (luật ở model, M-06 cùng đọc) */
  function sentAtText(p){ return Y.selfSentText(p, lg()); }

  /* Mở lại bản đã gửi để chỉnh sửa (§8). Bản đã gửi không bị xóa: nó vẫn là bản chính thức
     cho tới khi nhân viên gửi lại. Bản nháp bắt đầu từ đúng nội dung đã gửi. */
  function reopenSelf(p){
    var st = Y.selfAssessmentState(p);
    if(!st.canReopen) return;
    var deadline = Y.fmt(st.deadline, lg());
    U.dialog({
      className: 'yer-confirm-dlg',
      /* C5 (chị chốt 15/12/2026): tiêu đề là thông tin, không phải câu hỏi; ba ý: hạn sửa, QLTT thấy bản nào, có noti không.
         Trong timeline Tự đánh giá QLTT không nhận noti mỗi lần gửi, chỉ noti tiến độ tính theo lần gửi đầu (memory rule nghiệp vụ). */
      title: L('Chỉnh sửa Tự đánh giá đã gửi','Edit your submitted self assessment'),
      html: '<ul class="yer-note-list">' +
        // Mỗi ý một việc, `gửi lại` chỉ xuất hiện một lần (chị duyệt 16/12/2026)
        '<li>' + L('Bạn có thể chỉnh sửa tới <strong>18:00 ngày ' + deadline + '</strong>.',
                   'You can edit until <strong>18:00 on ' + deadline + '</strong>.') + '</li>' +
        '<li>' + L('Trong lúc sửa, Quản lý trực tiếp vẫn thấy bản đã gửi ' + sentAtText(p) + '.',
                   'While you edit, your line manager still sees the version submitted ' + sentAtText(p) + '.') + '</li>' +
        '<li>' + L('Khi bạn gửi lại, Quản lý trực tiếp không nhận thông báo, chỉ thấy bản mới khi mở hồ sơ của bạn.',
                   'When you resubmit, your line manager is not notified and sees the new version when opening your profile.') + '</li></ul>',
      buttons: [
        { label:L('Hủy','Cancel'), variant:'quiet' },
        { label:L('Chỉnh sửa','Edit'), variant:'default', icon:'bx-edit-alt', act:function(){
            var s = S.session();
            S.clearAct(s.emp, 'selfDraft');
            S.setAct(s.emp, 'selfDraft', JSON.parse(JSON.stringify({
              goalScores: p.self.goalScores || {}, howScores: p.self.howScores || [],
              comments: p.self.comments || {}, overall: p.self.overall || {} })));
            S.setAct(s.emp, 'selfEditing', { at: s.date });
            appendLog({ type:'reopen' });
            render();
          } }
      ]
    });
  }

  function cancelEditing(p){
    U.dialog({
      title: L('Hủy chỉnh sửa?','Discard your changes?'),
      // Không dùng chữ `bỏ` (chị góp ý 16/12/2026)
      text: L('Các thay đổi vừa sửa sẽ không được lưu. Bản đã gửi ' + sentAtText(p) + ' vẫn được ghi nhận.',
              'Your edits will not be saved. The version submitted ' + sentAtText(p) + ' stays in effect.'),
      buttons: [
        { label:L('Tiếp tục chỉnh sửa','Keep editing'), variant:'quiet' },
        { label:L('Hủy chỉnh sửa','Discard changes'), variant:'default', act:function(){
            var s = S.session();
            S.clearAct(s.emp, 'selfEditing');
            S.clearAct(s.emp, 'selfDraft');
            appendLog({ type:'cancel' });
            U.dirty.clear();
            render();
          } }
      ]
    });
  }

  /* Lịch sử chỉnh sửa (§8.2): khối dùng chung PMSUi.historyHtml, mỗi lần gửi hai nhóm Điểm đã sửa, Nhận xét đã sửa (chị chốt 16/12/2026) */
  function historyDialog(p){
    U.dialog({
      className: 'yer-log-dialog',
      title: L('Lịch sử chỉnh sửa Tự đánh giá','Self assessment edit history'),
      html: U.historyHtml('nv', p),
      buttons: [{ label:L('Đóng','Close'), variant:'quiet' }]
    });
  }

  /* ── đồng bộ phần khung của E-01 với nhân sự đang chọn ── */
  function syncChrome(p){
    var s = S.session();
    var chip = document.querySelector('.emp-chip');
    var mgr = p.emp.mgr || { name:'Lê Thị Thanh', login:'thanh.le' };
    if(chip){
      chip.innerHTML = '<div class="av av-brand av-xs">' + esc(p.emp.ini||'') + '</div>' +
        '<div class="ec-info">' +
        '<div class="ec-line"><span class="ec-lbl">' + L('Nhân viên','Employee') + ':</span> ' + esc(p.emp.name) +
          ' <span class="ec-dom">(' + esc(p.emp.login) + ')</span></div>' +
        '<div class="ec-line"><span class="ec-lbl">Team:</span> ' + esc(p.emp.div + ' - ' + (p.emp.team || p.emp.dept)) + '</div>' +
        '<div class="ec-line"><span class="ec-lbl">' + L('QLTT','Line manager') + ':</span> ' + esc(mgr.name) +
          ' <span class="ec-dom">(' + esc(mgr.login) + ')</span></div>' +
        '</div>';
    }
    /* Badge nhân thân đặt ngay dưới box thông tin nhân viên: ngày làm việc cuối cùng
       và hạn nghỉ thai sản. Đây là thông tin nhân thân chứ không thuộc kỳ đánh giá, và
       chỉ để nhận diện, không đổi hạn tự đánh giá. Không mở ngoặc viết tắt vì tiếng Việt
       đã nói đủ nghĩa. */
    var col = chip && chip.parentElement && chip.parentElement.classList.contains('emp-col')
      ? chip.parentElement : null;
    if(col){
      var badges = [];
      if(p.resignFrom && !p.resigned){
        badges.push({ cls: 'yer-lwd', icon: 'bx-log-out',
          html: L('Ngày làm cuối: ','Last working day: ') +
                '<strong>' + esc(Y.fmt(p.resignFrom, lg())) + '</strong>' });
      }
      if(p.maternity){
        badges.push({ cls: 'yer-mtn', icon: 'bx-calendar',
          html: p.maternityTo
            ? L('Nghỉ thai sản tới ngày: ','On maternity leave until: ') +
              '<strong>' + esc(Y.fmt(p.maternityTo, lg())) + '</strong>'
            : L('Đang nghỉ thai sản','On maternity leave') });
      }
      col.querySelectorAll('.emp-badge').forEach(function(b){ b.remove(); });
      badges.forEach(function(b){
        var span = document.createElement('span');
        span.className = 'emp-badge ' + b.cls;
        span.innerHTML = '<i class="bx ' + b.icon + '"></i>' + b.html;
        col.appendChild(span);
      });
    }

    var uname = document.querySelector('.sb-uname');
    if(uname) uname.textContent = p.emp.name;
    var urole = document.querySelector('.sb-urole');
    if(urole) urole.textContent = L('Nhân viên','Employee') + ', ' + p.emp.dept;
    var uav = document.querySelector('.sb-user .av');
    if(uav) uav.textContent = p.emp.ini || '';

    /* Nhãn trên hai tab đánh giá nói GIAI ĐOẠN của kỳ, dùng chung cho mọi nhân viên,
       không đổi theo trạng thái của từng người (§18.4, chốt 27/09/2026). Việc cụ thể
       của từng người nằm trong nội dung tab, không nằm trên nhãn. */
    // Luật nhãn nằm ở model để E-05, M-05 và M-06 nói cùng một câu (Y.cycleTabLabel)
    var yerLbl = el('tablbl-yer');
    if(yerLbl){
      var yerTab = Y.cycleTabLabel('yer', s.date, lg());
      yerLbl.textContent = yerTab.text;
      yerLbl.classList.toggle('yer-past-cycle-label', yerTab.past);
    }
    /* MYR-SPEC §2a: chỉ khi đang ở use case của thanh demo thì tab Giữa năm mới là
       dữ liệu lịch sử của kỳ cuối năm. Không có use case thì tab là màn MYR bình thường. */
    var myrHistory = Y.myrAsHistory(p.emp.id);
    if(lastMyrHistory !== null && lastMyrHistory !== myrHistory){ location.reload(); return; }
    lastMyrHistory = myrHistory;
    var myrDone = !!(p.myr && p.myr.final !== null && p.myr.final !== undefined);
    var myrLbl = el('tablbl-myr');
    if(myrLbl){
      var myrTab = Y.cycleTabLabel('myr', s.date, lg(), p.emp.id);
      myrLbl.textContent = myrTab.text;
      myrLbl.classList.toggle('yer-past-cycle-label', myrTab.past);
    }
    /* Tab Mục tiêu có nhãn theo việc cần làm: thiếu loại nào cũng một nhãn chung (chị chốt 23/10/2026),
       loại còn thiếu nói ở khối Lưu ý của tab Đánh giá cuối năm */
    var goalLbl = el('tablbl-goals');
    if(goalLbl){
      var need = Y.goalAction(p);
      goalLbl.textContent = need ? L('Cần thiết lập mục tiêu','Goals needed') : '';
      goalLbl.hidden = !need;
      goalLbl.parentElement.classList.toggle('has-active-label', !!need);
    }

    /* Đầu tab Danh sách mục tiêu khi kỳ cuối năm đã mở (C1b, chị chốt lại 16/12/2026: bớt viền và bo tròn, giữ Quy trình), dựng trên khối `Lưu ý + Quy trình` có sẵn:
       - nhân viên chưa Tự đánh giá, kỳ đang mở: dải vàng không viền ghi việc cần làm, liên kết sang tab Đánh giá cuối năm và hạn chót; gửi Tự đánh giá xong thì mất dải.
         Dưới là dòng chữ `Quy trình duyệt mục tiêu` hai bước, thiếu mục tiêu thì in đậm bước 1 (chị chốt 17/12/2026, bỏ bước 3);
       - từ ngày mở Tự đánh giá thì bỏ câu Lưu ý chung của tab; hồ sơ nộp trễ có Lưu ý riêng về nhãn Mục tiêu nộp trễ, nằm trong dải (vàng khi còn phải nộp bổ sung, xám khi không còn việc).
       Không sửa nội dung `.guide-info` vì PMSUi.goalTab dùng lại bản gốc. */
    var guide = document.querySelector('#mpanel-goals .guide-box');
    if(el('yer-goal-hint')) el('yer-goal-hint').remove();
    if(guide){
      var inYer = Y.cmp(s.date, Y.step('self').from) >= 0 && Y.status(p, lg()).key !== 'out';
      // Khóa mục tiêu (§29, 30/12/2026): đã hoàn thành và qua hạn thì ẩn Tạo mục tiêu, Import, ô chọn nhiều; dải đầu tab nói vì sao
      var locked = inYer && Y.goalsLocked(p);
      el('mpanel-goals').classList.toggle('yer-goals-locked', !!locked);
      var late = inYer && (locked || Y.lateCase(p));
      // Còn việc phải làm: chưa Tự đánh giá và còn hạn, hoặc quá hạn nhưng còn trong các lần nhắc nộp bổ sung
      var lateOpen = late && !p.self && p.lateWindowOpen && !p.maternity && p.lateRound;
      // Hết bốn lần nhắc mà còn thiếu mục tiêu: vẫn bổ sung được tới hết hạn QLTT, QLTT đánh giá (không còn bước Tự đánh giá)
      var goalsOnly = late && Y.needGoalsForLm(p);
      var todo = lateOpen || goalsOnly || (inYer && Y.stepState('self', s.date) === 'open' && !p.self && !p.maternity);
      guide.classList.toggle('yer-no-note', inYer);
      guide.classList.toggle('yer-in', inYer);
      guide.querySelector('.guide-process .proc-lbl').textContent = L('Quy trình duyệt mục tiêu','Goal approval process');
      guide.querySelectorAll('.proc-step.yer-now').forEach(function(n){ n.classList.remove('yer-now'); });
      var note = late ? '<p><strong>' + L('Lưu ý:', 'Note:') + '</strong> ' + U.lateGoalNote(p) + '</p>' : '';
      // Nộp trễ mà không còn việc phải làm (đã nộp, hết các lần nhắc): Lưu ý vẫn nằm trong một dải, nền xám
      if(late && !todo) guide.insertAdjacentHTML('afterbegin', '<div id="yer-goal-hint" class="yer-goal-hint info"><i class="bx bx-info-circle"></i><div>' + note + '</div></div>');
      if(todo){
        var due = '<strong>18:00 ' + L('ngày ', 'on ') + esc(Y.fmt(goalsOnly ? p.lmDeadline : lateOpen ? p.lateRound.deadline : Y.step('self').to, lg())) + '</strong>';
        var miss = p.eligibility.reason === 'missing-goal' ? esc(missingGoalNames(p)) : '';
        // Tên tab là liên kết, nằm ngay trong câu việc cần làm (chị chốt 17/12/2026)
        var atTab = L(' tại tab ', ' in the ') + '<a href="#" class="yer-hint-link">' + L('Đánh giá cuối năm', 'Year-End Review') + '</a>' + L('', ' tab');
        guide.insertAdjacentHTML('afterbegin', '<div id="yer-goal-hint" class="yer-goal-hint"><i class="bx bx-time-five"></i><div><div class="yer-goal-ti">' +
          (goalsOnly ? L('Bạn cần bổ sung ' + miss + ' để Quản lý trực tiếp đánh giá - hạn chót ' + due, 'Add ' + miss + ' so that your line manager can review you - due ' + due)
            : (miss ? L('Bạn cần bổ sung ' + miss + ' để ' + (lateOpen ? 'nộp bổ sung ' : '') + 'Tự đánh giá', 'Add ' + miss + ' to ' + (lateOpen ? 'submit the late' : 'complete the') + ' self assessment')
              : lateOpen ? L('Bạn cần nộp bổ sung Tự đánh giá', 'Submit your late self assessment')
                : L('Bạn cần hoàn thành Tự đánh giá', 'Complete your self assessment')) + atTab + L(' - hạn chót ', ' - due ') + due) + '</div>' + note + '</div></div>');
        if(miss) guide.querySelector('.proc-step').classList.add('yer-now');
        var hintLink = guide.querySelector('.yer-hint-link');
        if(hintLink) hintLink.addEventListener('click', function(ev){ ev.preventDefault(); window.switchMainTab(2); });
      }
    }

    var MYR_CUTOFF = function(){ return (window.PMS_YER_TIMELINE||{}).myrOnboardCutoff || '2026-04-01'; };
    var tabMyr = el('tab-myr');
    if(tabMyr && myrHistory){
      tabMyr.classList.toggle('disabled', !p.myrEligible);
      tabMyr.title = p.myrEligible ? ''
        : L('Onboard sau ' + Y.fmt(MYR_CUTOFF(), lg()) + ' nên không thuộc kỳ Đánh giá giữa năm 2026',
            'Onboarded after ' + Y.fmt(MYR_CUTOFF(), lg()) + ', so not part of the 2026 Mid-Year Review');
      if(!p.myrEligible && tabMyr.classList.contains('on') && typeof window.switchMainTab === 'function'){
        window.switchMainTab(0);
      }
    }
    if(myrHistory) syncMyrResult(p, myrDone);
    var cnt = el('tabcnt-goals');
    if(cnt) cnt.textContent = (p.goals||p.emp.goals||[]).filter(function(g){ return deletedIds().indexOf(g.id) < 0; }).length;
    // Tab Danh sách mục tiêu dựng từ hồ sơ khi trễ hạn, đã gửi Tự đánh giá, có thay đổi mục tiêu trong kỳ, hoặc tình huống có goalsFromData;
    // hồ sơ khác giữ bản tĩnh. Khóa hay không do PMSYer.goalsLocked, goalRecallLocked quyết trong goalTab
    U.goalTab(p, { role: 'nv', active: Y.lateCase(p), fromData: Y.goalTabFromData(p) });

    var tabYer = el('tab-yer');
    if(tabYer){
      // Tab khóa trong hai trường hợp: kỳ chưa mở, hoặc nhân viên không thuộc kỳ
      // (onboard sau hạn). Luật "có thuộc kỳ hay không" lấy từ model chứ không chép lại.
      var cycleOpen = Y.cmp(s.date, Y.step('self').from) >= 0;
      var inCycle = Y.status(p, 'vi').key !== 'out';
      var locked = !cycleOpen || !inCycle;
      tabYer.classList.toggle('disabled', locked);
      tabYer.title = !inCycle
        ? L('Không thuộc kỳ Đánh giá cuối năm 2026','Not part of the 2026 Year-End Review')
        : (cycleOpen ? '' : L('Bắt đầu từ ','Opens on ') + Y.fmt(Y.step('self').from, lg()));
      // Đang đứng ở tab vừa bị khóa thì đưa về tab Mục tiêu, không để nội dung hở ra
      if(locked && tabYer.classList.contains('on') && typeof window.switchMainTab === 'function'){
        window.switchMainTab(0);
      }
    }
  }

  /* Tab MYR trong E-05 là ảnh chụp lịch sử để xem lại tại thời điểm cuối năm.
     Không dùng trạng thái "đã nộp self" của bản E-01; khi đã có điểm cuối cùng thì
     hiển thị kết quả đã hoàn thành cùng đúng người phụ trách tại kỳ MYR. */
  var lastMyrHistory = null;
  function syncMyrResult(p, completed){
    var panel = el('mpanel-myr');
    if(!panel) return;
    var draftActions = panel.querySelector('.myr-draft-actions');
    if(draftActions) draftActions.style.display = 'none';
    // Dữ liệu lịch sử: đã hết timeline nên không còn mở lại để chỉnh sửa
    var editBtn = el('myr-edit-btn');
    if(editBtn) editBtn.hidden = true;
    panel.classList.toggle('page-submitted', !!completed);

    var resultBanner = panel.querySelector('#submit-banner');
    if(resultBanner) resultBanner.hidden = !completed;
    if(!completed) return;

    var title = el('myr-result-title');
    if(title) title.textContent = L('Đã hoàn thành Đánh giá giữa năm 2026','Mid-Year Review 2026 completed');
    var manager = p.myr.lm1By || p.emp.mgr || { name:'—', login:'' };
    var managerName = manager.name + (manager.login ? ' (' + manager.login + ')' : '');
    var sub = el('myr-result-sub');
    if(sub) sub.innerHTML = L('QLTT tại kỳ giữa năm: ','Line manager at Mid-Year: ') +
      '<strong>' + esc(managerName) + '</strong>';

    var selfScore = el('sb-score-val');
    if(selfScore) selfScore.textContent = p.myr.nv == null ? '—' : String(p.myr.nv);
    var scoreTag = el('sb-score-tag');
    if(scoreTag) scoreTag.hidden = true;
    var finalGroup = el('myr-final-score-group');
    if(finalGroup) finalGroup.hidden = false;
    var finalScore = el('myr-final-score');
    if(finalScore) finalScore.textContent = String(p.myr.final);
  }

  /* ── CSS riêng của tab Đánh giá cuối năm ── */
  function injectCss(){
    if(document.getElementById('yer-emp-css')) return;
    var st = document.createElement('style');
    st.id = 'yer-emp-css';
    st.textContent =
      '.tabs{position:relative;padding-right:48px}' +
      '.tabs .tab-active-label.yer-past-cycle-label{color:var(--z600);background:var(--z100);border-color:var(--z300)}' +
      // .info-note chỉ được định nghĩa cho #mpanel-myr nên trong #yer-root phải khai lại,
      // nếu không khối Lưu ý sẽ dính vào bảng ngay bên dưới.
      '#yer-root .info-note{display:flex;gap:8px;align-items:flex-start;margin-bottom:18px;' +
        'padding:11px 14px;background:var(--z0);border:1px solid var(--z200);border-radius:var(--r);' +
        'font-size:12px;color:var(--z600);line-height:1.5}' +
      '#yer-root .info-note>i{flex-shrink:0;margin-top:1px;font-size:15px;color:var(--brand)}' +
      '#yer-root .info-note strong{color:var(--z700);font-weight:600}' +
      '#yer-root .yer-note.action .yer-missing-goal{color:var(--brand);font-weight:700}' +
      // Khối hướng dẫn C1: tiêu đề là hạn chót; thiếu mục tiêu thì tông vàng cảnh báo như khối quá hạn (15/12/2026)
      '#yer-root .yer-guide-body{flex:1;min-width:0}' +
      '#yer-root .yer-note.yer-guide.warn .yer-missing-goal{color:var(--z900)}' +
      // Đầu tab Danh sách mục tiêu (C1b): không viền, không viên bo tròn; chỉ việc cần làm có nền vàng, Quy trình là dòng chữ
      '.guide-box.yer-no-note :is(.guide-info,.guide-divider),.guide-box.yer-in .guide-divider{display:none}' +
      '.guide-box.yer-in{border:0;border-radius:0;background:none;overflow:visible}' +
      // Kỳ cuối năm đã mở: dải nhắc đã nói thiếu mục tiêu nào nên bỏ câu điều kiện lặp lại ở chân cột (chị góp ý 16/12/2026)
      '.guide-box.yer-in~#goal-grid .col-note{display:none}' +
      '.guide-box.yer-in .guide-info{padding:0 2px 6px}' +
      '.guide-box.yer-in .guide-process{gap:4px 10px;padding:2px}' +
      // Có dải nhắc thì Quy trình thẳng lề trái với chữ trong dải: 18 (lề) + 38 (icon) + 14 (khoảng cách) (chị góp ý 16/12/2026)
      '.guide-box.yer-in:has(>.yer-goal-hint) .guide-process{padding-left:70px}' +
      '.guide-box.yer-in .guide-process .proc-lbl{margin:0;font-size:12.5px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--z600)}' +
      '.guide-box.yer-in .guide-process .proc-lbl::after{content:":"}' +
      '.guide-box.yer-in .proc-step{gap:4px;padding:0;border:0;border-radius:0;background:none}' +
      '.guide-box.yer-in .proc-num{width:auto;height:auto;border-radius:0;background:none;color:inherit;font-size:12.5px;font-weight:inherit}' +
      '.guide-box.yer-in .proc-num::after{content:"."}' +
      '.guide-box.yer-in .proc-step,.guide-box.yer-in .proc-txt{color:var(--z600);font-weight:400}' +
      '.guide-box.yer-in .yer-now,.guide-box.yer-in .yer-now .proc-txt{color:var(--z900);font-weight:700}' +
      '.guide-box.yer-in .proc-arrow{font-size:15px;color:var(--z400)}' +
      // Icon, nền, chữ cùng thông số với box của tab Đánh giá cuối năm (yer-ui.js), chỉ không có viền (chị góp ý 16/12/2026)
      '.yer-goal-hint{display:flex;gap:14px;align-items:center;margin-bottom:10px;padding:8px 18px;border-radius:var(--r);background:var(--warn-bg);font-size:13px;font-weight:700;line-height:1.5}' +
      '.yer-goal-hint>i{flex:none;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border:1px solid var(--warn-bd);border-radius:50%;background:var(--z0);font-size:20px;color:var(--warn)}' +
      '.yer-goal-ti,.yer-goal-ti strong{font-weight:700;color:color-mix(in srgb,var(--warn) 80%,var(--z950))}' +
      '.yer-goal-hint p{margin:3px 0 0;font-size:12.5px;font-weight:400;line-height:1.55;color:var(--z600)}' +
      '.yer-goal-hint p strong{font-weight:600;color:var(--z900)}' +
      '.yer-goal-hint.info{background:var(--z100)}.yer-goal-hint.info p{margin:0}' +
      '.yer-goal-hint.info>i{border-color:var(--z200);color:var(--z500)}' +
      '.yer-goal-ti a{color:var(--brand);font-weight:700;text-decoration:underline}' +
      '.yer-req{color:#dc2626;font-weight:700;margin-left:3px}' +
      '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;' +
        'clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
      '.emp-badge{display:flex;align-items:center;gap:6px;padding:5px 11px;border-radius:var(--rxs);' +
        'border:1px solid;font-size:12px;font-weight:500;white-space:nowrap}' +
      '.emp-badge i{font-size:15px}' +
      '.emp-badge strong{font-weight:700}' +
      // Sắp nghỉ việc dùng đỏ, nghỉ chế độ dùng hồng: hai việc khác hẳn nhau
      '.yer-lwd{border-color:var(--err-bd);background:var(--err-bg);color:var(--err)}' +
      '.yer-mtn{border-color:var(--brand-ring);background:var(--brand-muted);color:var(--brand)}' +
      '.yer-op-def:empty{display:none}' +
      '.g-lm-row{display:flex;align-items:center;gap:4px;margin-top:5px}' +
      '.g-lm-chip{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border:1px solid var(--info-bd);border-radius:50px;' +
        'background:var(--info-bg);color:var(--info);font-size:11px;font-weight:500;white-space:nowrap}' +
      '.g-lm-chip i{font-size:12px}' +
      '.yer-new-goal{display:inline-flex;align-items:center;padding:1px 8px;border:1px solid var(--warn-bd);border-radius:50px;background:var(--warn-bg);color:var(--warn);font-size:11px;font-weight:600;line-height:1.6;white-space:nowrap}' +
      '.yer-goal-dlg-in{margin:0 0 6px}.yer-goal-dlg-tail{margin:10px 0 0}' +
      '.yer-goals-locked [onclick^="openCreate"],.yer-goals-locked [title="Import CSV"],.yer-goals-locked .gi-cb-wrap,.yer-goals-locked .gt-cb-wrap{display:none!important}.yer-goals-locked .goal-item:hover .gi-body{padding-left:0}' +
      '.yer-op-def .rt-def{margin-top:12px}' +
      '.rt-def p{margin:0}' +
      '.rt-def p + p{margin-top:7px}' +
      // .g-done-chip và .ql-by khai báo trong stylesheet của E-05 vì tab Mục tiêu
      // và tab Đánh giá giữa năm cũng dùng, không chỉ riêng tab này
      // Dòng báo chưa có mục tiêu trong bảng: xám mờ, không viền, không nền
      '.rv-grid .g-none-row td{padding:16px 12px}' +
      '.g-none{text-align:center;font-size:12.5px;color:var(--z400);font-style:italic}' +
      '.yer-note-block{align-items:flex-start}' +
      // #yer-root .info-note strong o tren la (1,1,1) nen phai dung (1,2,0) moi thang duoc
      '#yer-root .yer-note-list .yer-hl{color:var(--brand);font-weight:700}' +
      '.yer-note-list{margin:5px 0 0;padding-left:16px;display:flex;flex-direction:column;gap:3px}' +
      '.yer-note-list li{line-height:1.55}' +
      '.yer-note-link{color:var(--brand);font-weight:600;text-decoration:underline;text-underline-offset:2px;cursor:pointer}' +
      '.yer-note-link:hover{color:var(--brand-h)}' +
      // Nhãn trạng thái Trễ hạn dùng màu đỏ --err (DS §19 rule 24), cùng màu với badge ở M-06
      '.yer-late-status{display:inline-flex;align-items:center;padding:1px 6px;border:1px solid var(--err-bd);border-radius:99px;' +
        'background:var(--err-bg);color:var(--err);font-size:10.5px;font-weight:700;line-height:1.5}' +
      // Nhóm nút Lưu nháp và Gửi nổi ở giữa mép dưới vùng nội dung khi chỗ cũ đã cuộn khuất
      // Nút Tiến trình đánh giá nằm sát nhóm nút Lưu nháp, Gửi ở mép phải hàng
      '.yer-toolbar .yer-proc{margin-left:auto}' +
      '.yer-toolbar .yer-proc + .yer-actions{margin-left:0}' +
      '.yer-toolbar .yer-actions.floating{position:fixed;z-index:880;left:calc(var(--sw) + (100vw - var(--sw)) / 2);transform:translateX(-50%);' +
        'padding:8px;background:var(--z0);border:1px solid var(--z200);border-radius:var(--r);box-shadow:var(--sh-lg)}' +
      '@media(max-width:900px){.yer-toolbar .yer-actions.floating{left:50%}}' +
      // Nút Gửi khi thiếu mục tiêu: nhìn là biết đang khóa, nhưng vẫn bấm được để đọc lý do
      '.btn.yer-btn-locked,.btn.yer-btn-locked:hover{background:var(--z200);border-color:var(--z200);color:var(--z600);cursor:not-allowed}' +
      '.yer-edit-note .yer-note-list{margin-top:6px}' +
      '.yer-dlg-p{margin-top:8px}' +
      // Danh sách gạch đầu dòng trong popup xác nhận gửi và popup thiếu thông tin
      '.yer-dlg-list{margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:5px}' +
      '.yer-dlg-list:first-child{margin-top:0}' +
      '.yer-dlg-list strong{color:var(--z900);font-weight:600}' +
      '.yer-miss-dialog{max-width:500px}' +
      // Ô còn thiếu sau khi đóng popup thiếu thông tin: viền đỏ theo lỗi form (DS §14)
      '#yer-root [data-rt].yer-miss select{border-color:var(--err);box-shadow:0 0 0 3px var(--err-bg)}' +
      '#yer-root .ev-editor-wrap.yer-miss{border-color:var(--err);box-shadow:inset 3px 0 0 var(--err),0 0 0 3px var(--err-bg)}' +
      '.sb-actions .btn-sm{height:30px}' +
      // Khối Lịch sử chỉnh sửa (.yer-log-dialog, .yer-hist…) nằm ở assets/yer-ui.js, dùng chung với M-05, M-06
      // Nhận xét của Quản lý cấp 2 và Trưởng đơn vị: một ô thì chiếm cả hàng
      '.yer-upper-card{margin-top:16px}' +
      // Bớt viền trong hai khối cuối trang: bỏ khung của từng ô, chỉ giữ một vạch chia giữa hai cột,
      // ô chỉ xem dùng nền xám nhạt thay cho viền
      '#yer-root .overall-card .overall-grid{gap:0;padding:0}' +
      '#yer-root .overall-card .overall-panel{border:0;border-radius:0;padding:16px 18px;background:transparent}' +
      '#yer-root .overall-card .overall-panel + .overall-panel{border-left:1px solid var(--z200)}' +
      '#yer-root .overall-card .yer-ed-ro{border:0}' +
      '#yer-root .op-hd-dom{text-transform:none;letter-spacing:0;font-size:12px;font-weight:500;color:var(--z600)}' +
      '.overall-grid.yer-upper-one{grid-template-columns:1fr}' +
      // Khối thông báo quá hạn: dòng xác nhận và nút đi tiếp
      // Khối quá hạn dùng tông vàng cảnh báo (--warn), tách khỏi khối hồng của việc cần làm thường
      '#yer-root .yer-note.yer-late-note{background:var(--warn-bg);border-color:var(--warn-bd);color:var(--z800)}' +
      '#yer-root .yer-late-note>i{color:var(--warn);font-size:18px}' +
      '#yer-root .yer-late-note strong{color:var(--z900);font-weight:700}' +
      // Câu đầu của khối Dừng quy trình: nói quy trình đã dừng trước khi tới lý do (08/10/2026)
      // Hai bước viết theo dòng, đánh số, không đóng khung (chốt 07/10/2026)
      '.yer-late-note .yer-note-list,.yer-late-closed .yer-note-list{margin-top:4px}.yer-late-note .yer-note-one,.yer-late-closed .yer-note-one{margin:4px 0 0}.yer-late-zone.yer-late-top{margin-top:4px}.yer-late-top+:is(.yer-note-list,.yer-note-one){margin-top:6px}.yer-guide-body .yer-note-one{margin:5px 0 0}' +
      /* Khoảng cách giữa phần hình thức xử lý và danh sách việc cần làm trong box nộp trễ (chị chốt 21/12/2026) */
      '.yer-late-ln+.yer-late-todo{margin-top:12px}' +
      '.yer-late-note .yer-late-note-body{flex:1;min-width:0}' +
      '.yer-late-zone p{margin:0}:is(.yer-late-note,.yer-late-closed) .yer-late-ln{margin:4px 0 0}.yer-guide-edit{margin:2px 0 0}' +
      '.yer-late-csq{line-height:1.55}' +
      '.yer-late-csq strong{color:var(--z900);font-weight:700}' +
      // Hết cả bốn lần nhắc: cùng tông vàng cảnh báo với khối quá hạn
      '#yer-root .yer-note.yer-late-closed{background:var(--warn-bg);border-color:var(--warn-bd);color:var(--z800)}' +
      '#yer-root .yer-late-closed>i{color:var(--warn);font-size:18px}' +
      '.btn[disabled]{opacity:.5;cursor:not-allowed}' +
      '.yer-late-closed strong{font-weight:700}' +
      '.yer-cv-desc{line-height:1.55}' +
      '.yer-ed-ro .ev-content{min-height:0;padding:9px 11px;color:var(--z900)}' +
      '.yer-ed-ro{border-color:var(--z200);background:var(--z50)}' +
      '.yer-ed-empty{color:var(--z500)}' +
      '.scmt-panel.yer-ro .ev-editor-wrap{box-shadow:none}' +
      '.yer-manager-score-gap{height:20px;margin-bottom:12px}' +
      '#yer-root .sc-cell .rt-ro,#yer-root .ql-cell .rt-ro{justify-content:center}' +
      '#yer-root .ql-cell .rt-ro-score{font-size:13px}';
    document.head.appendChild(st);
  }

  function boot(){
    Y = window.PMSYer; S = window.PMSStore; I = window.PMSI18n; U = window.PMSUi;
    if(!Y || !S || !I || !U) return;
    injectCss();
    var slot = document.getElementById('lang-slot');
    if(slot && !slot.childElementCount) I.mountToggle(slot);
    I.onChange(render);
    document.addEventListener('pms:demo-change', function(e){
      if(e.detail && (e.detail.reason === 'emp' || e.detail.reason === 'reset')){
        U.dirty.clear();
        missKeys = [];
      }
      render();
    });
    U.dirty.watch(document);
    U.dirty.onSaveDraft(function(){ collectEditors(); saveDraft(true); });
    render();
    U.session.init({ again: function(){ var s = S.session(); return !!Y.profile(s.emp, s.date).selfEditing; }, restore: render });
  }

  window.PMSYerEmployee = { render: function(){ render(); } };

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
