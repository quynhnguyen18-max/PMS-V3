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
    draft = d ? JSON.parse(JSON.stringify(d)) : { goalScores:{}, howScores:{}, comments:{}, overall:{} };
    draft.goalScores = draft.goalScores || {}; draft.howScores = draft.howScores || {};
    draft.comments = draft.comments || {}; draft.overall = draft.overall || {};
  }
  function saveDraft(silent){
    S.setAct(S.session().emp, 'selfDraft', draft);
    U.dirty.clear();
    if(!silent) U.toast(L('Đã lưu nháp','Draft saved'));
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

    if(!p.self && p.lateWindowOpen){
      items.push({ sel: '#yer-root .yer-late-note', pose: 'think.png',
        title: L('Nộp bổ sung sau hạn','Submit after the deadline'),
        text: L('Có 4 lần nhắc nhở, mỗi lần gắn với một hình thức xử lý. Bổ sung mục tiêu còn thiếu ở tab Danh sách mục tiêu, rồi hoàn thành Tự đánh giá ngay bên dưới và gửi một lần.',
                'There are 4 reminders, each with its own measure. Add any missing goal in the Goal list tab, then complete the self assessment below and submit it once.') });
      return items;
    }

    var st = Y.selfAssessmentState(p);
    if(p.eligibility.reason === 'missing-goal' && !st.canEdit){
      items.push({ sel: '#yer-root .yer-note.action', pose: 'think.png',
        title: L('Chưa đủ điều kiện đánh giá','Not eligible for review'),
        text: L('Hạn tự đánh giá đã kết thúc và hồ sơ không đủ tối thiểu một Mục tiêu công việc cùng một Mục tiêu phát triển được duyệt.',
                'The self-assessment deadline has passed and the profile does not have at least one approved work goal and one approved development goal.') });
      return items;
    }

    if(st.mode === 'submitted' || st.mode === 'locked'){
      items.push({ sel: '#yer-root .submit-banner', pose: 'cheer.png',
        title: L('Tự đánh giá đã hoàn tất','Self assessment completed'),
        text: st.canReopen
          ? L('Bạn vẫn chỉnh sửa được tới hết 18:00 ngày ' + Y.fmt(st.deadline, lg()) + ': bấm Chỉnh sửa để sửa điểm, nhận xét hoặc bổ sung mục tiêu, rồi gửi lại. Lịch sử chỉnh sửa ghi lại mỗi lần gửi.',
              'You can still edit until 18:00 on ' + Y.fmt(st.deadline, lg()) + ': choose Edit to change ratings, comments or add goals, then submit again. The edit history records every submission.')
          : L('Đã hết hạn chỉnh sửa nên nội dung chỉ còn ở chế độ xem. Bạn có thể xem lại các phần đánh giá và lịch sử chỉnh sửa.',
              'Editing has closed, so the content is read-only. You can review the assessment sections and the edit history.') });
    } else if(st.mode === 'closed'){
      items.push({ sel: '#yer-root .yer-note.info', pose: 'think.png',
        title: L('Đã quá hạn tự đánh giá','Self assessment is overdue'),
        text: L('Bạn không còn nhập hoặc gửi tự đánh giá. Quy trình tiếp tục sang bước QLTT theo dữ liệu hiện có.',
                'You can no longer enter or submit a self assessment. The process continues to the line-manager stage with the available data.') });
    } else {
      if(st.mode === 'editing'){
        items.push({ sel: '#yer-root .yer-note.action', pose: 'think.png',
          title: L('Bạn đang chỉnh sửa bản đã gửi','You are editing a submitted assessment'),
          text: L('Bản đã gửi vẫn được giữ cho tới khi bạn gửi lại. Không gửi lại trước hạn thì hệ thống dùng bản đã gửi.',
                  'The submitted version is kept until you submit again. If you do not resubmit before the deadline, the submitted version stands.') });
      } else if(st.submitBlock){
        items.push({ sel: '#yer-root .yer-note.action', pose: 'think.png',
          title: L('Còn thiếu mục tiêu','Goals missing'),
          text: L('Bạn vẫn tự đánh giá và lưu nháp được. Nút Gửi tự đánh giá chỉ mở khi đã có tối thiểu một Mục tiêu công việc và một Mục tiêu phát triển được duyệt.',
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
          text: L('Chấm từng giá trị cốt lõi và viết nhận xét về cách bạn đã thực hiện công việc trong năm.',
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
          title: st.mode === 'editing' ? L('Gửi lại tự đánh giá','Resubmit self assessment') : L('Gửi tự đánh giá','Submit self assessment'),
          text: L('Kiểm tra đủ Mục tiêu công việc, Mục tiêu hành vi, Mục tiêu phát triển và điểm toàn diện. Sau khi gửi, bạn vẫn chỉnh sửa được tới hết ' + Y.dueText(st.deadline, 'vi') + '.',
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
    if(!p.self && p.lateWindowOpen && !p.maternity) return L('Nộp trễ hạn','Late submission');
    if(p.eligibility.reason === 'missing-goal' && !st.canEdit) return L('Chưa đủ điều kiện','Not eligible');
    if(p.published) return L('Đã công bố kết quả','Results published');
    if(st.mode === 'editing') return L('Chỉnh sửa tự đánh giá','Editing self assessment');
    if(p.self) return L('Chờ Quản lý đánh giá','Awaiting manager review');
    if(p.maternity) return L('Không yêu cầu tự đánh giá','Self assessment not required');
    if(Y.stepState('self', S.session().date) === 'closed') return L('Quá hạn tự đánh giá','Self assessment overdue');
    return L('Tự đánh giá','Self assessment');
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
        L('Chưa có ' + (lg()==='en'?TYPE[type].en:TYPE[type].vi).toLowerCase() + ' nào được QLTT phê duyệt.',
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
        // QLTT quá hạn mà không đánh giá: không còn tự đồng bộ điểm, ô để trống (§6, chị chốt 15/12/2026)
        (lmMissed(p)
          ? L('Quản lý không gửi nhận xét trong kỳ này','Your manager did not leave a comment this cycle')
            // Hồ sơ Không đánh giá (p.stopped): không nói Quản lý tiếp tục, tránh ngược với khối Dừng quy trình ở trên (08/10/2026)
            : p.stopped ? L('Quy trình đã dừng nên Quản lý không đánh giá','The review has stopped, so there is no manager review')
            : p.self ? L('Quản lý sẽ nhận xét trong bước đánh giá của Quản lý','Your manager comments during the manager review step')
                     : Y.stepState('self', S.session().date) === 'closed'
                       ? L('Không có Tự đánh giá. Quản lý tiếp tục đánh giá theo quy trình','No self assessment. Your manager continues the review process')
                       : L('Quản lý sẽ nhận xét sau khi bạn gửi','Your manager will comment after you submit')) + '</div></div>';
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
          '<label class="op-flbl">' + L('Đánh giá toàn diện của Quản lý','Manager overall assessment') + '</label>' +
          editorHtml('yer-lm-op-cmt', '', 1000, lmCmt, 'yer-cc-lmop', true)
        : '<div class="locked-placeholder"><i class="bx bx-lock-alt"></i><p>' +
          (lmMissed(p)
            ? L('Quản lý không gửi đánh giá trong kỳ này','Your manager did not submit a review this cycle')
            : (!p.self && Y.stepState('self', S.session().date) === 'closed')
              ? L('Không có Tự đánh giá<br>QLTT tiếp tục đánh giá theo quy trình',
                  'No self assessment<br>Your manager continues the review process')
              : L('Nhân viên hoàn thành tự đánh giá trước<br>QLTT sẽ đánh giá sau khi bạn gửi',
                  'Complete your self assessment first<br>Your manager reviews after you submit')) + '</p>' +
          '<small>' + L('Mở từ ','Opens on ') + Y.fmt(Y.step('lm').from, lg()) + '</small></div>') +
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
    var sub = (p.published
      ? esc(L('Ngày công bố: ','Published on: ') + Y.fmt(p.final.publishedAt, lg()))
      // Mốc gửi có giờ (chị góp ý 16/12/2026)
      : Y.doneStage(p) === 'nv' ? esc(L('Gửi ','Submitted ') + sentAtText(p))
      : esc(isLateFile ? L('Bạn đã nộp bổ sung Tự đánh giá ','You submitted the late self assessment ') + Y.atText(p.lateSubmission.at ? p.lateSubmission : p.self, lg())
                       : L('Bạn đã gửi Tự đánh giá ','You submitted the self assessment ') + sentAtText(p)) +
        (isLateFile ? ' <span class="yer-late-status">' +
          esc(L('Trễ hạn ' + daysLate + ' ngày làm việc','Late by ' + daysLate + ' working day' + (daysLate === 1 ? '' : 's'))) + '</span>' : ''));
    var more = [];
    // Hình thức xử lý ở tầng dưới (§27.3). Chỉ hiện khi đã có hình thức áp dụng (lần 3, 4). Nhãn in đậm, chỉ nhấn từ khóa.
    if(isLateFile && p.lateRound && p.lateRound.consequence.length){
      more.push('<div class="sb-sub yer-late-csq">' +
        '<strong>' + L('Hình thức xử lý theo quy định','Consequence under Company policy') + '</strong>' +
        L(' (nộp ở lần nhắc thứ ' + p.lateRound.round + '): ',' (submitted at reminder ' + p.lateRound.round + '): ') +
        lateNowHtml(p.lateRound) + '</div>');
    }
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
        // Hồ sơ nộp bổ sung chỉ gửi một lần nên không có
        (!p.lateSubmission && p.selfLog && p.selfLog.length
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
      icon: waiting && !done ? 'bx-time-five' : 'bx-check-circle',
      // Bước đang mở đã xong, hoặc đã công bố: xanh; đang chờ người khác: vàng (chị chốt 16/12/2026)
      tone: p.published || done ? 'done' : 'wait',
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
    if(!editable) return '<div class="yer-toolbar">' + proc + '</div>';
    var st = Y.selfAssessmentState(p);
    var locked = !st.canSubmit;
    var label = st.mode === 'editing' ? L('Gửi lại tự đánh giá','Resubmit self assessment') : L('Gửi tự đánh giá','Submit self assessment');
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
    /* Thai sản, chưa tự đánh giá, đã qua hạn Tự đánh giá (chị chốt 18/10/2026): không còn việc gì cho nhân viên, nên chỉ là
       khối Lưu ý. Nói hạn đã kết thúc, rồi `Tiếp theo:` ai đánh giá tới bao giờ (Y.nextStep). Còn thiếu mục tiêu thì QLTT bổ sung
       trước khi đánh giá (§33). Không dùng chữ `Không đánh giá`, vì đó là trạng thái dừng quy trình. */
    if(p.maternity && !p.self && Y.stepState('self', p.now) === 'closed'){
      var nx = Y.nextStep(p, lg());
      var mat = [L('Bạn đang trong thời gian <strong class="yer-hl">nghỉ thai sản</strong> nên <strong>không bắt buộc</strong> Tự đánh giá cuối năm. Hạn Tự đánh giá đã kết thúc lúc <strong>18:00 ngày ' + Y.fmt(Y.step('self').to, lg()) + '</strong>.',
                   'You are on <strong class="yer-hl">maternity leave</strong>, so the year-end Self assessment is <strong>not required</strong>. The self-assessment deadline closed at <strong>18:00 on ' + Y.fmt(Y.step('self').to, lg()) + '</strong>.')];
      if(nx){
        var next;
        if(nx.key === 'lm'){
          var lmBy = nx.login ? ' (' + esc(nx.login) + ')' : '';
          next = L('QLTT' + lmBy + ' đánh giá cho bạn tới hết <strong>18:00 ngày ' + Y.fmt(p.lmDeadline, lg()) + '</strong>.',
                   'Your line manager' + lmBy + ' reviews you until <strong>18:00 on ' + Y.fmt(p.lmDeadline, lg()) + '</strong>.') +
            (p.eligibility.reason === 'missing-goal'
              ? L(' QLTT sẽ bổ sung <strong>' + esc(missingGoalNames(p)) + '</strong> trước khi đánh giá.',
                  ' Your line manager will add the missing <strong>' + esc(missingGoalNames(p)) + '</strong> before the review.')
              : '');
        } else {
          // Domain là thông tin bổ sung cho danh từ đứng trước nên để trong ngoặc đơn (chị chốt 15/12/2026)
          next = esc(nx.label) + (nx.login ? ' (' + esc(nx.login) + ')' : '');
        }
        mat.push('<strong>' + L('Tiếp theo:', 'Next:') + '</strong> ' + next);
      }
      return mat.concat(lwd ? [lwd] : []);
    }
    if(p.maternity){
      return [L('Bạn đang trong thời gian <strong class="yer-hl">nghỉ thai sản</strong> nên <strong>không bắt buộc</strong> phải thực hiện <strong>Tự đánh giá</strong> cuối năm. Hệ thống vẫn mở để bạn có thể chủ động hoàn thành. Sau thời hạn Tự đánh giá, QLTT sẽ tiến hành đánh giá theo đúng quy trình của Công ty.',
               'You are on <strong class="yer-hl">maternity leave</strong>, so the year-end <strong>Self assessment</strong> is <strong>not required</strong>. The system stays open so you can still complete it if you wish. After the self-assessment deadline, your line manager will complete the review following the Company process.')].concat(lwd ? [lwd] : []);
    }
    var items = [];
    if(!opts.skipGoalRule){
      items.push(L('Chỉ những mục tiêu đã được QLTT phê duyệt mới đủ điều kiện đánh giá cuối năm. Vui lòng kiểm tra <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a> trước khi Tự đánh giá.',
                   'Only goals approved by your line manager qualify for the year-end review. Please check your <a href="#" class="yer-note-link" data-go-tab="0">goal list</a> before self-assessing.'));
    }
    /* Chỉ nhắc kỳ giữa năm khi có kết quả để xem lại. Không có kết quả, vì bất cứ lý do gì,
       thì không nói gì cả (§40.5c, chốt 27/09/2026). */
    if(p.myr && p.myr.submitted){
      items.push(L('Bạn có thể xem lại kết quả <a href="#" class="yer-note-link" data-go-tab="1">Đánh giá giữa năm 2026</a> của mình trước khi tự đánh giá cuối năm.',
                   'You can look back at your <a href="#" class="yer-note-link" data-go-tab="1">Mid-Year Review 2026</a> result before self-assessing.'));
    }
    if(lwd) items.push(lwd);
    return items;
  }

  // Không còn dòng nào thì không dựng thẻ rỗng
  function noteList(p, opts){
    var items = noteItems(p, opts);
    if(!items.length) return '';
    return '<ul class="yer-note-list"><li>' + items.join('</li><li>') + '</li></ul>';
  }

  /* Khối hướng dẫn đầu tab khi còn trong hạn Tự đánh giá, chưa gửi (chị chốt 15/12/2026, góp ý UT C1, §40.5a dòng 2).
     MECE, mỗi dòng một loại thông tin: tiêu đề là hạn chót (khi nào); dòng mục tiêu (việc gì, ở đâu): thiếu so với tối thiểu thì
     chỉ nói thiếu loại nào, đủ thì rà soát và cập nhật nếu cần; dòng hệ quả chỉ khi thiếu; cuối là các dòng tham khảo của khối Lưu ý
     (kết quả giữa năm, Ngày làm cuối). Không nhắc lại việc Tự đánh giá vì tiêu đề đã nói. Thiếu mục tiêu tông vàng cảnh báo. */
  function guideBlock(p){
    var missing = p.eligibility.reason === 'missing-goal';
    var goalsLink = '<a href="#" class="yer-note-link" data-go-tab="0">' + L('Danh sách mục tiêu','Goal list') + '</a>';
    var items = missing
      ? [L('Còn thiếu <strong class="yer-missing-goal">' + esc(missingGoalNames(p)) + '</strong> được duyệt: bổ sung và gửi QLTT duyệt tại tab ' + goalsLink + '.',
           'Missing <strong class="yer-missing-goal">' + esc(missingGoalNames(p)) + '</strong> approved by your line manager: add and send it for approval in the ' + goalsLink + ' tab.'),
         L('Bạn vẫn lưu nháp được, chỉ gửi được khi đủ mục tiêu.',
           'You can save a draft now; you can submit once your goals are complete.')]
      : [L('Rà soát và cập nhật mục tiêu (nếu cần) tại tab ' + goalsLink + '. Chỉ mục tiêu đã được QLTT duyệt mới được đánh giá.',
           'Review and update your goals (if needed) in the ' + goalsLink + ' tab. Only goals approved by your line manager are assessed.')];
    items = items.concat(noteItems(p, { skipGoalRule: true }));
    return '<div class="yer-note action yer-guide' + (missing ? ' warn' : '') + '"><i class="bx ' + (missing ? 'bx-error-circle' : 'bx-time-five') + '"></i>' +
      '<div class="yer-guide-body"><div class="yer-box-title">' +
        // Tiêu đề ghi rõ chủ thể và hành động (chị chốt 15/12/2026): `Bạn cần hoàn thành Tự đánh giá - hạn chót …`
        L('Bạn cần hoàn thành Tự đánh giá - hạn chót <strong>18:00 ngày ' + esc(Y.fmt(Y.step('self').to, lg())) + '</strong>',
          'Complete your self assessment - due <strong>18:00 on ' + esc(Y.fmt(Y.step('self').to, lg())) + '</strong>') + '</div>' +
      '<ul class="yer-note-list"><li>' + items.join('</li><li>') + '</li></ul></div></div>';
  }

  function noteBlock(p){
    var list = noteList(p);
    if(!list) return '';
    return '<div class="info-note yer-note-block"><i class="bx bx-info-circle"></i><div>' +
      '<div class="yer-box-title">' + L('Lưu ý:','Please note:') + '</div>' + list + '</div></div>';
  }

  /* ── ENH-E02: nhân viên nộp bổ sung Tự đánh giá sau hạn (§27.1, chốt lại 07/10/2026) ──
     Không còn file, không có bước xác nhận đã đọc. Nhân viên bổ sung mục tiêu còn thiếu ở tab Danh sách mục tiêu (gửi
     Quản lý trực tiếp duyệt như bình thường), rồi làm Tự đánh giá ngay trên màn và gửi một lần, không chỉnh sửa. */
  /* ── Bốn lần nhắc nộp bổ sung (§27.3). Luật và câu chữ hình thức xử lý ở model. ── */
  /* Chỉ in đậm từ khóa của hình thức xử lý, phần còn lại để chữ thường cho dễ đọc */
  // Từ khóa in đậm nằm ở model (Y.lateTextHtml), dùng chung với màn Quản lý (04/10/2026)
  function lateNowHtml(r){ return r.consequence.map(function(k){ return Y.lateTextHtml(k, lg()); }).join(' '); }
  // Điều xảy ra nếu hết lần nhắc này mà vẫn chưa nộp
  /* Câu cảnh báo nếu hết lần nhắc này mà vẫn chưa nộp. Bám đúng nội dung quy định (§27.3),
     chỉ nối thành câu hoàn chỉnh cho từng lần, không rút gọn thành cụm từ. */
  /* Câu chuẩn theo email nhắc nộp bổ sung của file noti Nộp trễ (YER), chị chốt 15/12/2026: nói lần nhắc tiếp theo
     (từ ngày nào đến hạn nào) và hình thức xử lý nếu nộp ở lần đó. Hết lần 4: không nhận bản nộp bổ sung, có thể kỷ luật. */
  function lateNextText(r){
    if(r.next === 'discipline')
      return L('Hệ thống sẽ không nhận bản nộp bổ sung và Công ty có thể đánh giá, áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động.',
               'Late submissions will no longer be accepted and the Company may evaluate and apply appropriate disciplinary measures according to the labor regulations.');
    var nx = Y.lateRounds()[r.round];
    var head = L('Thời hạn nộp bổ sung tiếp theo là lần nhắc thứ ' + nx.round + ', từ ngày ' + Y.fmt(nx.remindAt, lg()) +
                   ' đến 18:00 ngày ' + Y.fmt(nx.deadline, lg()) + '. Tự đánh giá nộp trong lần nhắc này ',
                 'The next late submission period is reminder ' + nx.round + ', from ' + Y.fmt(nx.remindAt, lg()) +
                   ' to 18:00 on ' + Y.fmt(nx.deadline, lg()) + '. A Self-Assessment submitted in this period ');
    if(r.next === 'cap3')
      return head + L('có điểm đánh giá toàn diện tối đa là 3.', 'has a maximum overall performance rating of 3.');
    if(r.next === 'bonus')
      return head + L('có thể áp dụng hình thức cắt giảm một phần tiền thưởng và tạm hoãn thăng chức, tăng lương trong 6 tháng tiếp theo, tính từ thời điểm nhắc nhở thứ tư. Việc áp dụng cụ thể do HOD phối hợp với HOHR đề xuất, Giám đốc điều hành (CEO) hoặc người được ủy quyền phê duyệt.',
                      'may result in a partial reduction of bonus and deferment of promotion and salary increase for the next 6 months, calculated from the fourth reminder. The specific application is proposed by the HOD in coordination with HOHR and must be approved by the CEO or authorized person.');
    return head + L('chưa áp dụng hình thức xử lý.', 'is not subject to any consequence yet.');
  }

  // Câu hệ quả viết hoa chữ đầu khi đứng sau nhãn
  function capFirst(t){ return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }

  /* Khối thông báo quá hạn, đứng trên cùng tab (§27.1, §27.3; chị chốt lại cấu trúc 07/10/2026):
     tiêu đề nói lần nhắc; rồi ba dòng thông tin MECE: hạn nộp bổ sung (kèm số ngày đã trễ), hình thức xử lý của lần này
     (chỉ khi đã có), điều xảy ra nếu không nộp trước hạn; sau đó 2 bước cần làm viết theo dòng, không đóng khung.
     Không có ô xác nhận đã đọc. */
  function lateNoteBlock(p){
    var r = p.lateRound;
    var days = Y.lateDays(p.now);
    var goalsLink = '<a href="#" class="yer-note-link" data-go-tab="0">' + L('Danh sách mục tiêu','Goal list') + '</a>';
    var info = [
      L('<strong>Hạn nộp bổ sung:</strong> trước <strong>18:00 ngày ' + Y.fmt(r.deadline, lg()) + '</strong>. Bạn đã trễ <strong>' + days +
          ' ngày làm việc</strong> so với hạn Tự đánh giá (' + Y.dueText(Y.step('self').to, lg()) + ').',
        '<strong>Late submission deadline:</strong> before <strong>18:00 on ' + Y.fmt(r.deadline, lg()) + '</strong>. You are <strong>' + days +
          ' working day' + (days === 1 ? '' : 's') + '</strong> past the self-assessment deadline (' + Y.fmt(Y.step('self').to, lg()) + ').')
    ];
    if(r.consequence.length) info.push(L('<strong>Hình thức xử lý:</strong> ','<strong>Consequence:</strong> ') + lateNowHtml(r));
    info.push(L('<strong>Nếu không nộp trước hạn trên:</strong> ','<strong>If not submitted by then:</strong> ') + esc(capFirst(lateNextText(r))));
    return '<div class="yer-note yer-late-note"><i class="bx bx-time-five"></i><div class="yer-late-note-body">' +
      '<div class="yer-box-title">' + L('Bạn đã quá hạn Tự đánh giá cuối năm - Lần nhắc thứ ' + r.round,
                     'Your Year-End self assessment is overdue - Reminder ' + r.round) + '</div>' +
      '<ul class="yer-note-list">' + info.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div class="yer-late-steps-lead">' + L('Bạn cần làm 2 bước:','Two steps to complete:') + '</div>' +
      '<ol class="yer-late-steps">' +
        // Câu chữ chị chốt 07/10/2026, không nói thiếu bao nhiêu mục tiêu. Đã đủ mục tiêu thì `nếu còn thiếu` (chị chốt 18/10/2026)
        '<li>' + (p.eligibility.reason === 'missing-goal'
          ? L('Bổ sung mục tiêu còn thiếu tại tab ' + goalsLink + ' và chờ QLTT duyệt.',
              'Add the missing goals in the ' + goalsLink + ' tab and wait for line manager approval.')
          : L('Bổ sung mục tiêu nếu còn thiếu tại tab ' + goalsLink + ' và chờ QLTT duyệt.',
              'Add goals if any are missing in the ' + goalsLink + ' tab and wait for line manager approval.')) + '</li>' +
        '<li>' + L('Hoàn thành Tự đánh giá và gửi. Sau khi gửi, bạn không thể chỉnh sửa.',
                   'Complete the self assessment and submit it. After submitting, you cannot edit it.') + '</li>' +
      '</ol></div></div>';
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
    if(!guideOn && p.eligibility.reason === 'missing-goal' && !lateOpen && !lateClosed && !matAfter && !p.published){
      var overdueMissing = !editable;
      var missName = '<strong class="yer-missing-goal">' + esc(missingGoalNames(p)) + '</strong>';
      html += '<div class="yer-note action"><i class="bx bx-error-circle"></i><div>' +
        (overdueMissing
          ? '<div class="yer-box-title">' + L('Bạn không thể thực hiện Tự đánh giá cuối năm','You cannot complete the Year-End self assessment') + '</div>' +
            L('Hồ sơ còn thiếu ' + missName + ' được duyệt. Hạn Tự đánh giá đã kết thúc lúc ' + Y.dueText(Y.step('self').to, 'vi') + '; hồ sơ được ghi nhận là Không đánh giá.',
              'The profile is missing an approved ' + missName + '. Self assessment closed at ' + Y.dueText(Y.step('self').to, 'en') + '; this profile is recorded as Not evaluated.')
          : '<div class="yer-box-title">' + L('Bạn chưa đủ điều kiện gửi Tự đánh giá cuối năm do thiếu ','You cannot submit your Year-End self assessment yet: missing an approved ') +
              missName + L(' được duyệt.','.') + '</div>' +
            L('Vui lòng tạo và gửi QLTT phê duyệt tại tab <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a>.',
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
        L('QLTT đang thấy bản đã gửi ' + sentAtText(p) + ' cho tới khi bạn gửi lại.',
          'Your line manager sees the version submitted ' + sentAtText(p) + ' until you resubmit.') + '</li><li>' +
        L('Muốn thêm mục tiêu: tạo và gửi QLTT duyệt tại tab <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu</a>.',
          'To add a goal: create it and send it for approval in the <a href="#" class="yer-note-link" data-go-tab="0">Goal list</a> tab.') +
        '</li></ul></div></div>';
    }

    // Thiếu mục tiêu hoặc đang chỉnh sửa thì khối phía trên đã là box thông tin duy nhất (§40.5a)
    var hasWarnNote = guideOn || (p.eligibility.reason === 'missing-goal' && !lateClosed && !matAfter) || st.mode === 'editing' || lateOpen;
    // Đã công bố: banner Đã công bố thay chỗ mọi Box (§40.5a dòng 1)
    if(p.published){ lateClosed = false; hasWarnNote = false; }
    html += toolbar(p, editable) + submitBanner(p) +
      ((p.self || p.published || hasWarnNote || lateClosed) ? '' : noteBlock(p));

    // Thông báo thai sản nằm trong khối Lưu ý ở trên (xem noteBlock), không dựng riêng.
    // Ngày nghỉ việc hiển thị bằng badge LWD trên thẻ thông tin nhân viên (xem syncChrome).
    // Chỉ một box thông tin (§40.5a): các khối phía trên đã hiện thì không dựng thêm
    if(lateClosed && !hasWarnNote){
      var lateEnd = Y.fmt(Y.lateSubmissionDeadline(), lg());
      var missingClosed = p.eligibility.reason === 'missing-goal';
      // Một câu hình thức xử lý cho mọi hồ sơ hết 4 lần nhắc, cùng câu của lần nhắc 4 (chị chốt 18/10/2026)
      var measure = '<strong>' + L('Hình thức xử lý:', 'Consequence:') + '</strong> ' + esc(Y.lateText('discipline', lg()));
      var title, lead = '', closedItems;
      if(p.stopped){
        /* Hồ sơ Không đánh giá (p.stopped, chị chốt 08/10/2026, theo khối `Dừng quy trình đánh giá cuối năm` của M-06): tiêu đề và câu đầu nói
           quy trình đã dừng, không có điểm; lý do và hình thức xử lý đứng sau. Thiếu mục tiêu (nv21) hoặc QLTT cũng không chấm. */
        title = L('Dừng quy trình đánh giá cuối năm', 'Year-end review stopped');
        lead = L('Quy trình Đánh giá cuối năm của bạn dừng tại đây và <strong>không có điểm trên hệ thống</strong>.',
          'Your Year-End Review stops here and has <strong>no rating in the system</strong>.');
        var why = L('Bạn đã không nộp bổ sung Tự đánh giá sau 4 lần nhắc nhở (hạn cuối <strong>18:00 ngày ' + lateEnd + '</strong>)',
          'You did not submit the self assessment after 4 reminders (final deadline <strong>18:00 on ' + lateEnd + '</strong>)');
        /* Thai sản (chị chốt 18/10/2026): không bắt buộc tự đánh giá nên lý do chỉ nói QLTT không đánh giá, không có hình thức xử lý */
        closedItems = p.maternity ? [
          '<strong>' + L('Lý do:', 'Reason:') + '</strong> ' +
          L('Bạn đang trong thời gian nghỉ thai sản nên không bắt buộc Tự đánh giá, và QLTT không đánh giá cho bạn tới hết <strong>18:00 ngày ' + Y.fmt(p.lmDeadline, lg()) + '</strong>.',
            'You are on maternity leave, so the self assessment is not required, and your line manager did not review you by <strong>18:00 on ' + Y.fmt(p.lmDeadline, lg()) + '</strong>.')
        ] : [
          '<strong>' + L('Lý do:', 'Reason:') + '</strong> ' + why + (missingClosed
            ? L(' và còn thiếu <strong>' + esc(missingGoalNames(p)) + '</strong> được duyệt, nên các bước đánh giá của cấp quản lý không thể tiếp tục.',
                ' and an approved <strong>' + esc(missingGoalNames(p)) + '</strong> is missing, so your managers cannot continue the review.')
            : L(' và QLTT không đánh giá cho bạn tới hết <strong>18:00 ngày ' + Y.fmt(p.lmDeadline, lg()) + '</strong>.',
                ' and your line manager did not review you by <strong>18:00 on ' + Y.fmt(p.lmDeadline, lg()) + '</strong>.')),
          measure
        ];
      } else {
        /* Đủ mục tiêu, chưa dừng (nv20): khối nói đã hết hạn nộp, QLTT vẫn tiếp tục đánh giá dựa trên mục tiêu đã duyệt (chị thêm
           08/10/2026), rồi hình thức xử lý */
        title = L('Bạn đã không nộp bổ sung Tự đánh giá sau 4 lần nhắc nhở','You did not submit the self assessment after 4 reminders');
        var lmDue = Y.fmt(p.lmDeadline, lg());
        closedItems = [L('<strong>Hạn nộp bổ sung:</strong> đã kết thúc lúc <strong>18:00 ngày ' + lateEnd + '</strong>.',
                         '<strong>Late submission deadline:</strong> closed at <strong>18:00 on ' + lateEnd + '</strong>.'),
          '<strong>' + L('Tiếp theo:', 'Next:') + '</strong> ' + (p.lm
            ? L('QLTT đã đánh giá cho bạn dựa trên các mục tiêu đã duyệt.', 'Your line manager has reviewed you based on your approved goals.')
            : L('QLTT sẽ tiếp tục đánh giá cho bạn dựa trên các mục tiêu đã duyệt, tới hết <strong>18:00 ngày ' + lmDue + '</strong>.',
                'Your line manager will continue the review based on your approved goals, until <strong>18:00 on ' + lmDue + '</strong>.')),
          measure];
      }
      html += '<div class="yer-note yer-late-closed"><i class="bx bx-time-five"></i><div class="yer-late-note-body">' +
        '<div class="yer-box-title">' + title + '</div>' +
        (lead ? '<p class="yer-late-closed-lead">' + lead + '</p>' : '') +
        '<ul class="yer-note-list">' + closedItems.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        '</div></div>';
    }

    html += goalSection(p, 'what', editable) + goalSection(p, 'dev', editable) + howSection(p, editable);
    html += overallCard(p, editable) + upperCommentsCard(p);

    root.innerHTML = html;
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
      var names = [], keys = [];
      list.forEach(function(g){
        // Mục tiêu đã chốt hoàn thành thì không có ô để nhập, nên không được đòi
        if((p.completedGoals||{})[g.id]) return;
        if(draft.goalScores[g.id] == null){ names.push('“' + g.title + '”'); keys.push('goal:' + g.id); }
      });
      var parts = [];
      if(names.length) parts.push(L('điểm mục tiêu ','rating for goal ') + names.join(', '));
      if(list.length && !(draft.comments[type]||'').trim()){
        parts.push(L('ô Đánh giá của Nhân viên','the Employee assessment box')); keys.push('cmt:' + type);
      }
      if(parts.length) groups.push({ title:typeName(type), parts:parts, keys:keys });
    });
    var cvNames = [], howKeys = [], howParts = [];
    CORE_VALUES.forEach(function(cv, i){
      if(draft.howScores[i] == null){ cvNames.push(lg()==='en'?cv.en:cv.vi); howKeys.push('how:' + i); }
    });
    if(cvNames.length) howParts.push(L('điểm ','rating for ') + cvNames.join(', '));
    if(!(draft.comments.how||'').trim()){
      howParts.push(L('ô Đánh giá của Nhân viên','the Employee assessment box')); howKeys.push('cmt:how');
    }
    if(howParts.length) groups.push({ title:typeName('how'), parts:howParts, keys:howKeys });
    var opParts = [], opKeys = [];
    if(!draft.overall || draft.overall.score == null){ opParts.push(L('điểm toàn diện','overall rating')); opKeys.push('overall'); }
    if(!draft.overall || !(draft.overall.comment||'').trim()){
      opParts.push(L('ô Đánh giá toàn diện của nhân viên','the Employee overall assessment box')); opKeys.push('op-cmt');
    }
    if(opParts.length) groups.push({ title:L('Đánh giá toàn diện','Overall assessment'), parts:opParts, keys:opKeys });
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
    var first = missKeys.length ? missNode(missKeys[0]) : null;
    if(first) first.scrollIntoView({ behavior:'smooth', block:'center' });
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
      html: '<p>' + L('Bạn còn thiếu <strong>' + esc(missingGoalNames(p)) + '</strong>, hãy thiết lập và gửi cho QLTT phê duyệt để tiếp tục hoàn thành Tự đánh giá.',
                      'You are still missing <strong>' + esc(missingGoalNames(p)) + '</strong>. Set it up and send it to your line manager for approval to complete your self assessment.') + '</p>',
      buttons: [
        { label:L('Để sau','Later'), variant:'quiet' },
        { label:L('Tới Danh sách mục tiêu','Go to Goals'), variant:'default', icon:'bx-target-lock', act:function(){ window.switchMainTab(0); } }
      ]
    });
  }

  /* Lịch sử chỉnh sửa (§8): mỗi lần gửi, mở lại, hủy và gửi lại đều ghi một dòng */
  function appendLog(entry){
    var s = S.session();
    var p = prof();
    var items = ((actsOf().selfLog || {}).items || []).slice();
    var now = new Date();
    var time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    items.push(Object.assign({ at: s.date, time: time, by: p ? p.emp.login : '' }, entry));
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
        html: '<p>' + L('Bạn vui lòng bổ sung:','Please complete:') + '</p>' +
          '<ul class="yer-dlg-list">' + groups.map(function(g){
            return '<li><strong>' + esc(g.title) + ':</strong> ' + esc(g.parts.join('; ')) + '</li>';
          }).join('') + '</ul>' +
          '<p class="yer-dlg-p">' + L('Các ô còn thiếu sẽ được đánh dấu viền đỏ trên màn hình.','Missing fields will be outlined in red on the page.') + '</p>',
        buttons: [{ label:L('Đã hiểu','Got it'), variant:'default', act:mark }],
        onDismiss: mark
      });
      return;
    }
    missKeys = [];
    var st = Y.selfAssessmentState(p);
    if(st.mode === 'late'){ confirmLateSubmit(p); return; }
    var again = st.mode === 'editing';
    var deadline = Y.fmt(st.deadline, lg());
    /* Mỗi ý một gạch đầu dòng, hạn chỉnh sửa in đậm (chốt 28/09/2026) */
    U.dialog({
      title: again ? L('Xác nhận gửi lại Tự đánh giá cuối năm','Confirm resubmitting your year-end self assessment')
                   : L('Xác nhận gửi Tự đánh giá cuối năm','Confirm submitting your year-end self assessment'),
      html: '<ul class="yer-dlg-list">' + (again
        // Mốc gửi có giờ, hạn có 18:00, như popup Chỉnh sửa (chị góp ý 16/12/2026)
        ? '<li>' + L('Bản Tự đánh giá này sẽ thay bản đã gửi ' + sentAtText(p) + '.',
                     'This self assessment replaces the one submitted ' + sentAtText(p) + '.') + '</li>'
        : '<li>' + L('Bản Tự đánh giá sẽ được chuyển tới QLTT.','Your self assessment will be sent to your line manager.') + '</li>') +
        '<li>' + L('Bạn vẫn chỉnh sửa được tới hết <strong>18:00 ngày ' + deadline + '</strong>.',
                   'You can still edit until <strong>18:00 on ' + deadline + '</strong>.') + '</li></ul>',
      buttons: [
        { label:L('Kiểm tra lại','Review again'), variant:'quiet' },
        { label: again ? L('Gửi lại','Resubmit') : L('Gửi tự đánh giá','Submit'), variant:'default', icon:'bx-send', act:function(){
            var s = S.session();
            var next = Object.assign({ at: s.date }, snapshotDraft());
            if(again){
              var goalTypes = {};
              (p.emp.goals || []).forEach(function(g){ goalTypes[g.id] = g.type; });
              appendLog({ type:'resubmit', changes: Y.selfChanges(p.self, next, goalTypes) });
              S.clearAct(s.emp, 'selfEditing');
            } else {
              appendLog({ type:'submit', overall: next.overall ? next.overall.score : null });
            }
            S.setAct(s.emp, 'self', next);
            S.clearAct(s.emp, 'selfDraft');
            U.dirty.clear();
            U.toast(again ? L('Đã gửi lại tự đánh giá','Self assessment resubmitted') : L('Đã gửi tự đánh giá','Self assessment submitted'));
            render();
            // Gửi xong thì đưa nhân viên lên banner xanh đầu tab để thấy ngay kết quả (chốt 28/09/2026)
            var banner = document.querySelector('#yer-root .submit-banner');
            if(banner) banner.scrollIntoView({ behavior:'smooth', block:'center' });
          } }
      ]
    });
  }

  /* Gửi bản nộp bổ sung (§27.1, chốt 07/10/2026): ba ý của popup cũ, bỏ ý về file. Chỉ gửi một lần, không thu hồi,
     không chỉnh sửa; hồ sơ ghi nhận số ngày trễ, lần nhắc và hình thức xử lý tại lúc gửi. Còn mục tiêu chờ duyệt thì
     nói rõ các mục tiêu đó không được đánh giá. */
  function confirmLateSubmit(p){
    var r = p.lateRound;
    var days = Y.lateDays(p.now);
    var pend = Y.pendingGoals(p).length;
    U.dialog({
      className:'yer-late-confirm-dialog',
      title:L('Gửi nội dung Tự Đánh giá cuối năm','Submit Year-End Self Assessment'),
      html:L('<div class="yer-late-confirm-copy"><p><strong>Bạn chỉ có 1 lần gửi duy nhất.</strong></p>' +
               '<p>Sau khi gửi Tự đánh giá, bạn <strong>không thể thu hồi hoặc chỉnh sửa</strong> bất cứ nội dung nào.</p>' +
               '<p>Hồ sơ được ghi nhận <strong>trễ ' + days + ' ngày làm việc</strong>, nộp ở <strong>lần nhắc thứ ' + r.round + '</strong>.' + (r.consequence.length ? ' ' + lateNowHtml(r) : '') + '</p>' +
               (pend ? '<p>Còn <strong>' + pend + ' mục tiêu đang chờ QLTT duyệt</strong>. ' + (pend === 1 ? 'Mục tiêu này' : 'Các mục tiêu này') + ' không có trong bản Tự đánh giá bạn gửi và sẽ không được đánh giá.</p>' : '') +
             '</div>',
             '<div class="yer-late-confirm-copy"><p><strong>You can submit only once.</strong></p>' +
               '<p>After submitting your self assessment, you <strong>cannot withdraw or edit</strong> any content.</p>' +
               '<p>This is recorded as <strong>' + days + ' working days late</strong>, at <strong>reminder ' + r.round + '</strong>.' + (r.consequence.length ? ' ' + lateNowHtml(r) : '') + '</p>' +
               (pend ? '<p><strong>' + pend + ' goal' + (pend === 1 ? ' is' : 's are') + ' awaiting line manager approval</strong>. They are not part of this self assessment and will not be rated.</p>' : '') +
             '</div>'),
      buttons:[
        { label:L('Kiểm tra lại','Review again'), variant:'quiet' },
        { label:L('Xác nhận và Gửi','Confirm and submit'), variant:'default', icon:'bx-send', act:function(){
            var s = S.session();
            var next = Object.assign({ at: s.date }, snapshotDraft());
            appendLog({ type:'submit', overall: next.overall ? next.overall.score : null });
            S.setAct(s.emp, 'self', next);
            S.clearAct(s.emp, 'selfDraft');
            U.dirty.clear();
            U.toast(L('Đã gửi Tự đánh giá cho QLTT','Self assessment sent to your line manager'));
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
      /* C5 (chị chốt 15/12/2026): tiêu đề là thông tin, không phải câu hỏi; ba ý: hạn sửa, QLTT thấy bản nào, có noti không.
         Trong timeline Tự đánh giá QLTT không nhận noti mỗi lần gửi, chỉ noti tiến độ tính theo lần gửi đầu (memory rule nghiệp vụ). */
      title: L('Chỉnh sửa Tự đánh giá đã gửi','Edit your submitted self assessment'),
      html: '<ul class="yer-note-list">' +
        // Mỗi ý một việc, `gửi lại` chỉ xuất hiện một lần (chị duyệt 16/12/2026)
        '<li>' + L('Bạn chỉnh sửa được tới hết <strong>18:00 ngày ' + deadline + '</strong>.',
                   'You can edit until <strong>18:00 on ' + deadline + '</strong>.') + '</li>' +
        '<li>' + L('Trong lúc sửa, QLTT vẫn thấy bản đã gửi ' + sentAtText(p) + '.',
                   'While you edit, your line manager still sees the version submitted ' + sentAtText(p) + '.') + '</li>' +
        '<li>' + L('Khi bạn gửi lại, QLTT không nhận thông báo, chỉ thấy bản mới khi mở hồ sơ của bạn.',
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

  /* Lịch sử chỉnh sửa (§8.2), dựng lại ngày 28/09/2026 thành từng thẻ theo lần gửi:
     - Mỗi lần gửi là một thẻ `Lần gửi N`, mới nhất ở trên. Thẻ đang có hiệu lực mang nhãn xanh.
     - Trong thẻ: giờ gửi, nội dung gửi (lần đầu) hoặc thay đổi so với lần trước (lần gửi lại),
       rồi các thao tác sau khi gửi trên chính bản đó (mở chỉnh sửa, hủy, hết hạn).
     - Không ghi domain của nhân viên: người xem là chính họ. Chỉ ghi `Hệ thống` khi hệ thống tự làm.
     Model chỉ trả mã và số liệu, câu chữ dựng ở đây. */
  function logEntries(p){
    var versions = [];
    (p.selfLog || []).forEach(function(it){
      if(it.type === 'submit' || it.type === 'resubmit' || it.type === 'late-file'){
        versions.push({ no: versions.length + 1, it: it, events: [] });
      } else if(versions.length){
        versions[versions.length - 1].events.push(it);
      }
    });
    return { versions: versions, current: versions.length };
  }

  function changeLines(c){
    var out = [];
    if(!c) return out;
    var none = L('trống','empty');
    if(c.overall) out.push(L('Điểm toàn diện: ','Overall rating: ') + (c.overall[0] == null ? none : c.overall[0]) + ' → ' + (c.overall[1] == null ? none : c.overall[1]));
    /* Điểm mục tiêu ghi rõ nhóm công việc hay phát triển (chốt 28/09/2026). Bản ghi cũ chỉ có
       tổng số (không có goalScoresByType) thì giữ câu chung. */
    var byType = c.goalScoresByType;
    if(byType && (byType.what || byType.dev)){
      ['what','dev'].forEach(function(t){
        if(byType[t]) out.push(L('Điểm ' + TYPE[t].vi + ': sửa ' + byType[t] + ' mục tiêu',
                                 TYPE[t].en + ' ratings: ' + byType[t] + ' changed'));
      });
    } else if(c.goalScores){
      out.push(L('Điểm mục tiêu: sửa ' + c.goalScores + ' mục tiêu','Goal ratings: ' + c.goalScores + ' changed'));
    }
    if(c.howScores) out.push(L('Điểm giá trị cốt lõi: sửa ' + c.howScores + ' giá trị','Core value ratings: ' + c.howScores + ' changed'));
    var cm = (c.comments || []).map(function(t){ return lg()==='en' ? TYPE[t].en : TYPE[t].vi; });
    if(c.overallComment) cm.push(L('Đánh giá toàn diện','Overall assessment'));
    if(cm.length) out.push(L('Nhận xét đã sửa: ','Comments edited: ') + cm.join(', '));
    if(!out.length) out.push(L('Không thay đổi nội dung','No content changes'));
    return out;
  }

  // `lúc hh:mm ngày dd/mm/yyyy`; bản ghi không có giờ thì chỉ nói ngày
  function logWhen(it){
    return it.time ? L('lúc ' + it.time + ' ngày ' + Y.fmt(it.at, lg()), 'at ' + it.time + ' on ' + Y.fmt(it.at, lg()))
                   : L('ngày ' + Y.fmt(it.at, lg()), 'on ' + Y.fmt(it.at, lg()));
  }

  /* Thao tác trên một bản sau khi gửi, viết thành câu đầy đủ (chốt 28/09/2026): bảng ngày giờ và
     nhãn `Sau khi gửi` cũ khó hiểu nên bỏ. */
  function logEvent(it){
    var when = logWhen(it);
    var ev = it.type === 'reopen'
        ? { icon:'bx-edit-alt', text:L('Bạn mở bản này để chỉnh sửa ' + when + '.','You opened this version for editing ' + when + '.') }
      : it.type === 'cancel'
        ? { icon:'bx-undo', text:L('Bạn hủy chỉnh sửa ' + when + ', bản này được giữ nguyên.','You discarded your changes ' + when + '; this version was kept.') }
      : it.type === 'expired'
        ? { icon:'bx-time-five', text:L('Hết hạn chỉnh sửa ' + when + ' mà bạn chưa gửi lại, hệ thống giữ bản này.','Editing closed ' + when + ' before you resubmitted; the system kept this version.') }
      : { icon:'bx-info-circle', text:it.type };
    return '<li><i class="bx ' + ev.icon + '" aria-hidden="true"></i><span>' + esc(ev.text) + '</span></li>';
  }

  /* Thẻ một lần gửi: tiêu đề, giờ gửi, thay đổi so với lần trước (chỉ lần gửi lại), các thao tác sau đó.
     Lần gửi đầu không có phần nội dung; thẻ cũ không ghi `Đã thay bằng…` vì thứ tự và nhãn xanh
     của thẻ mới nhất đã nói đủ (chốt 28/09/2026). */
  function logCard(v, total){
    var it = v.it;
    var isCur = v.no === total;
    var lines = it.type === 'resubmit' ? changeLines(it.changes) : [];
    return '<li class="yer-ver' + (isCur ? ' current' : '') + '">' +
      '<div class="yer-ver-hd"><strong>' + esc(L('Lần gửi ' + v.no,'Submission ' + v.no)) + '</strong>' +
        (isCur ? '<span class="yer-log-cur"><i class="bx bx-check"></i>' + L('Đang được ghi nhận','Current') + '</span>' : '') +
      '</div>' +
      '<div class="yer-ver-when"><i class="bx bx-time-five"></i>' + esc(L('Gửi ','Sent ') + logWhen(it)) + '</div>' +
      (lines.length ? '<div class="yer-ver-sec"><div class="yer-ver-lbl">' + esc(L('Thay đổi so với lần gửi ' + (v.no - 1),'Changes from submission ' + (v.no - 1))) + '</div>' +
        '<ul class="yer-log-tx">' + lines.map(function(l){ return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>' : '') +
      (v.events.length ? '<div class="yer-ver-sec"><ul class="yer-ver-ev">' + v.events.map(logEvent).join('') + '</ul></div>' : '') +
      '</li>';
  }

  function historyDialog(p){
    var data = logEntries(p);
    var cur = p.self;
    var last = data.versions[data.versions.length - 1];
    var summary = cur && last
      ? '<div class="yer-log-sum"><i class="bx bx-check-shield"></i><div>' +
          L('Bản đang được ghi nhận: <strong>Lần gửi ' + data.current + '</strong>, gửi ' + esc(logWhen(last.it)),
            'Current version: <strong>submission ' + data.current + '</strong>, sent ' + esc(logWhen(last.it))) +
          (p.selfEditing ? '<br>' + L('Bạn đang chỉnh sửa. Bản này vẫn được giữ cho tới khi bạn gửi lại.','You are editing. This version is kept until you resubmit.') : '') +
        '</div></div>'
      : '';
    U.dialog({
      className: 'yer-log-dialog',
      title: L('Lịch sử chỉnh sửa Tự đánh giá','Self assessment edit history'),
      html: summary + '<ol class="yer-vers">' + data.versions.slice().reverse().map(function(v){
        return logCard(v, data.current);
      }).join('') + '</ol>',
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

    /* Dòng nhắc đầu tab Danh sách mục tiêu khi kỳ Tự đánh giá đang mở, nhân viên chưa gửi (chị chốt 15/12/2026, C1): nói hạn
       chót và chỗ làm (tab Đánh giá cuối năm); còn thiếu mục tiêu thì nói thiếu loại nào, tông vàng; đủ thì tông xám.
       Thai sản không bắt buộc Tự đánh giá nên không có dòng này. */
    var goalsPanel = el('mpanel-goals');
    var oldHint = el('yer-goal-hint');
    if(oldHint) oldHint.remove();
    var hintOn = goalsPanel && Y.stepState('self', s.date) === 'open' && !p.self && !p.maternity && Y.status(p, lg()).key !== 'out';
    if(hintOn){
      var miss = p.eligibility.reason === 'missing-goal';
      var hint = document.createElement('div');
      hint.id = 'yer-goal-hint';
      hint.className = 'yer-goal-hint' + (miss ? ' warn' : '');
      hint.innerHTML = '<i class="bx ' + (miss ? 'bx-error-circle' : 'bx-time-five') + '"></i><span>' +
        L('Kỳ Đánh giá cuối năm đang mở, hạn chót Tự đánh giá <strong>18:00 ngày ' + esc(Y.fmt(Y.step('self').to, lg())) + '</strong> tại tab ' +
            '<a href="#" class="yer-hint-link">Đánh giá cuối năm</a>.',
          'The Year-End Review is open: self-assessment deadline <strong>18:00 on ' + esc(Y.fmt(Y.step('self').to, lg())) + '</strong> in the ' +
            '<a href="#" class="yer-hint-link">Year-End Review</a> tab.') +
        (miss ? ' ' + L('Bạn còn thiếu <strong>' + esc(missingGoalNames(p)) + '</strong> được duyệt.',
                        'You are missing <strong>' + esc(missingGoalNames(p)) + '</strong> approved by your line manager.') : '') + '</span>';
      var guide = goalsPanel.querySelector('.guide-box');
      if(guide) guide.parentNode.insertBefore(hint, guide); else goalsPanel.insertBefore(hint, goalsPanel.firstChild);
      hint.querySelector('.yer-hint-link').addEventListener('click', function(ev){ ev.preventDefault(); window.switchMainTab(2); });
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
    // Tab Danh sách mục tiêu của nhân viên trễ hạn dựng từ dữ liệu, khóa Thu hồi (§27.1); tình huống có goalsFromData
    // cũng dựng từ dữ liệu nhưng không khóa; hồ sơ khác giữ bản tĩnh
    U.goalTab(p, { role: 'nv', active: Y.goalRecallLocked(p), fromData: Y.goalTabFromData(p) });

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
      // Dòng nhắc ở tab Danh sách mục tiêu (C1): xám khi đủ mục tiêu, vàng cảnh báo khi còn thiếu
      '.yer-goal-hint{display:flex;gap:8px;align-items:flex-start;margin-bottom:12px;padding:10px 14px;border:1px solid var(--z200);' +
        'border-radius:var(--r);background:var(--z50);font-size:13px;line-height:1.55;color:var(--z700)}' +
      '.yer-goal-hint>i{flex-shrink:0;font-size:17px;margin-top:1px;color:var(--z500)}' +
      '.yer-goal-hint strong{font-weight:700;color:var(--z900)}' +
      '.yer-goal-hint a{color:var(--brand);font-weight:600;text-decoration:underline}' +
      '.yer-goal-hint.warn{background:var(--warn-bg);border-color:var(--warn-bd);color:var(--z800)}' +
      '.yer-goal-hint.warn>i{color:var(--warn)}' +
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
      '.yer-late-confirm-copy{display:flex;flex-direction:column;gap:10px}' +
      '.yer-late-confirm-copy p{margin:0}' +
      '.yer-late-confirm-copy strong{font-weight:700;color:var(--z900)}' +
      '.yer-late-confirm-dialog .pms-dlg-bd{padding:0}' +
      '.yer-late-confirm-dialog .pms-dlg-ti{margin:0;padding:16px 52px 14px 18px;' +
        'border-bottom:1px solid var(--brand-ring);background:var(--brand-muted);color:var(--z900);font-size:16px;font-weight:700;letter-spacing:-.1px}' +
      '.yer-late-confirm-dialog .pms-dlg-tx{padding:16px 18px 18px}' +
      '.yer-late-confirm-dialog .pms-dlg-x{top:11px;right:14px}' +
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
      // Lịch sử chỉnh sửa: mỗi lần gửi một thẻ, mới nhất ở trên, thẻ đang ghi nhận viền xanh
      // Thẻ Lịch sử chỉnh sửa (.yer-log-dialog, .yer-ver…) nằm ở assets/yer-ui.js, dùng chung với M-06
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
      '.yer-late-closed-lead{margin:0}' +
      // Hai bước viết theo dòng, đánh số, không đóng khung (chốt 07/10/2026)
      '.yer-late-steps-lead{margin-top:8px;font-weight:600;color:var(--z900)}' +
      '.yer-late-steps{margin:4px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:3px}' +
      '.yer-late-steps li{line-height:1.55}' +
      '.yer-late-note .yer-note-list,.yer-late-closed .yer-note-list{margin-top:4px}' +
      '.yer-late-note .yer-late-note-body{flex:1;min-width:0}' +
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
  }

  window.PMSYerEmployee = { render: function(){ render(); } };

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
