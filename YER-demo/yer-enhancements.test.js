const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

function loadYer() {
  const window = {
    PMS_EMPLOYEES: [],
    PMS_MYR: {},
    PMS_SELFEVAL: {},
    PMS_LM1EVAL: {},
    PMSStore: {
      session: () => ({ emp: 'y9', date: '2027-01-20', role: 'nv' }),
      acts: () => ({})
    }
  };
  const context = vm.createContext({ window, console, Date, Object, Array, String, Number, Math, JSON });
  // Nap ca danh sach nhan su goc: yer-data.js chi them nguoi moi vao mang nay,
  // nen thieu no thi cac ho so e1..e16 khong ton tai va profile() tra ve null.
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/employees-data.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/yer-data.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8'), context);
  return window;
}

test('demo scenarios are grouped by role, not by process stage', () => {
  const w = loadYer();
  assert.deepEqual(Array.from(w.PMS_YER_GROUPS, g => g.role), ['nv', 'lm', 'lm2', 'hod']);

  const scenarioIds = Array.from(w.PMS_YER_SCENARIOS, s => s.id);
  assert.equal(new Set(scenarioIds).size, scenarioIds.length, 'ma tinh huong phai duy nhat');
  assert.equal(scenarioIds.filter(id => id.startsWith('nv')).length, 40);
  // Array.from de doi sang mang cua tien trinh test: mang tao trong vm co prototype khac.
  assert.deepEqual(Array.from(w.PMS_YER_SCENARIO_ORDER), scenarioIds);

  // Moi tinh huong phai nam dung nhom cua vai tro no dien ta, neu khong thi
  // bo loc theo vai o bang dieu huong se cho ra ket qua sai.
  const groupOf = new Map(Array.from(w.PMS_YER_GROUPS, g => [g.id, g]));
  for (const sc of w.PMS_YER_SCENARIOS) {
    const g = groupOf.get(sc.g);
    assert.ok(g, `${sc.id} tro toi nhom khong ton tai: ${sc.g}`);
    assert.equal(g.role, sc.role, `${sc.id} nam sai nhom vai tro`);
    assert.ok(w.PMS_YER_SCREENS[sc.screen], `${sc.id} tro toi man hinh khong ton tai`);
  }

  // Moi tinh huong phai co ho so that tai ngay he thong da chon, neu khong
  // nguoi review bam vao se roi vao man trong.
  for (const sc of w.PMS_YER_SCENARIOS) {
    assert.ok(w.PMSYer.profile(sc.emp, sc.date), `${sc.id} khong dung duoc ho so ${sc.emp}`);
  }
});

test('the employee scenarios follow the requested order and states', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const nv = w.PMS_YER_SCENARIOS.filter(s => s.g === 'r-nv');
  // Quá hạn chưa nộp (nv12 đến nv15, nv22 đến nv24) đứng trước nhóm đã nộp (nv16 đến nv19), chốt 07/10/2026
  // nv26 (thai sản, không tự đánh giá, bước QLTT) đứng ngay sau nv05 cùng hồ sơ (18/10/2026)
  // nv27, nv28 (hết phiên làm việc, F1) đứng sau nv10, cùng nhóm Trong bước Tự đánh giá (16/12/2026)
  const order = ['nv01', 'nv02', 'nv03', 'nv04', 'nv05', 'nv26', 'nv06', 'nv07', 'nv08', 'nv09', 'nv10', 'nv27', 'nv28', 'nv11', 'nv12', 'nv13', 'nv14', 'nv15']
    .concat(['nv22', 'nv23', 'nv24', 'nv16', 'nv17', 'nv18', 'nv19', 'nv20', 'nv21', 'nv29', 'nv25'])
    // Thay đổi mục tiêu sau khi đã gửi (§8.4, 30/12/2026)
    .concat(['nv30', 'nv31', 'nv32', 'nv33', 'nv34', 'nv35', 'nv36', 'nv37', 'nv38', 'nv39', 'nv40']);
  assert.deepEqual(Array.from(nv, s => s.id), order);
  const prof = id => { const sc = nv.find(s => s.id === id); return Y.profile(sc.emp, sc.date); };

  assert.equal(Y.selfAssessmentState(prof('nv01')).mode, 'draft');
  assert.equal(Y.selfAssessmentState(prof('nv01')).canSubmit, true);
  // Thieu muc tieu: van nhap va luu nhap duoc, chi khong gui duoc
  for (const [id, what, dev] of [['nv02', true, false], ['nv03', false, true], ['nv04', true, true]]) {
    const p = prof(id);
    assert.equal(p.eligibility.missingWhat, what, id);
    assert.equal(p.eligibility.missingDev, dev, id);
    const st = Y.selfAssessmentState(p);
    assert.equal(st.mode, 'draft', id);
    assert.equal(st.canEdit, true, id);
    assert.equal(st.canSubmit, false, id);
  }
  assert.equal(Y.status(prof('nv05'), 'vi').key, 'self-optional');
  assert.equal(Y.status(prof('nv06'), 'vi').key, 'late-self');
  assert.equal(prof('nv06').lateRound.round, 2);
  assert.equal(Y.selfAssessmentState(prof('nv07')).mode, 'submitted');
  assert.equal(Y.selfAssessmentState(prof('nv08')).mode, 'locked');
  assert.equal(prof('nv07').emp.id, prof('nv08').emp.id, 'nv07 va nv08 la cung mot nguoi o hai thoi diem');
  assert.ok(prof('nv08').selfLog.length >= 3, 'lich su chinh sua co san de xem');
  assert.ok(prof('nv09').resignFrom && !prof('nv09').resigned, 'nv09 co ngay lam viec cuoi cung');
  assert.ok(Object.keys(prof('nv10').completedGoals).length > 0, 'nv10 co muc tieu da chot voi Quan ly cu');
  const upper = prof('nv11');
  assert.ok(upper.self && upper.lm && upper.lm2.comment && upper.hod.comment, 'nv11 co nhan xet cua LM2 va HOD');

  // Chua nop, dang bi nhac o lan 1 den 4: di tron luong tu canh bao toi luc da nop, lam ngay tren man (§27.1, 07/10/2026)
  for (const [id, round] of [['nv12', 1], ['nv13', 2], ['nv14', 3], ['nv15', 4], ['nv22', 1], ['nv23', 2], ['nv24', 3]]) {
    const p = prof(id);
    assert.equal(p.self, null, id + ' phai chua nop');
    assert.equal(p.lateSubmission, null, id);
    assert.equal(p.lateRound.round, round, id);
    assert.equal(Y.status(p, 'vi').key, 'late-self', id);
    // Khong co buoc xac nhan da doc: cac o mo ngay (chot lai 07/10/2026)
    const st = Y.selfAssessmentState(p);
    assert.equal(st.mode, 'late', id);
    assert.equal(st.canEdit, true, id);
    assert.equal(st.canSubmit, p.eligibility.eligible, id);
  }
  // Muc tieu gui duyet sau han: nv13 cho duyet, nv22 hai muc tieu cho duyet, nv23 da duyet, nv24 du muc tieu + 1 cho duyet
  const lateGoals = id => Array.from(prof(id).goals.filter(g => g.late), g => g.id + ':' + g.status);
  assert.deepEqual(lateGoals('nv13'), ['yg36:pending']);
  assert.equal(prof('nv13').eligibility.reason, 'missing-goal');
  assert.deepEqual(lateGoals('nv22'), ['yg42:pending', 'yg43:pending']);
  assert.deepEqual(lateGoals('nv23'), ['yg42:approved', 'yg43:approved']);
  assert.equal(prof('nv23').eligibility.eligible, true);
  assert.equal(Y.reviewGoals(prof('nv23'), 'what').filter(g => g.late).length, 1);
  assert.deepEqual(lateGoals('nv24'), ['yg44:pending']);
  assert.equal(prof('nv24').eligibility.eligible, true);
  assert.equal(Y.pendingGoals(prof('nv24')).length, 1);
  // nv15: muc tieu sua theo Yeu cau cap nhat cua QLTT, gui lai sau han nen la muc tieu nop tre
  assert.deepEqual(lateGoals('nv15'), ['yg41:approved']);
  assert.equal(Y.profile('y16', '2027-01-27').goals.find(g => g.id === 'yg41').status, 'update');
  // nv14: ban nhap luu tu truoc han
  assert.equal(w.PMS_YER.e8.selfDraft.at, '2027-01-15');
  // Da nop o lan 1 den 4: cung nhan vien voi bo tren, o ngay cuoi cua lan nhac
  for (const [id, round, pending] of [['nv16', 1, 'nv12'], ['nv17', 2, 'nv13'], ['nv18', 3, 'nv14'], ['nv19', 4, 'nv15']]) {
    const p = prof(id);
    assert.ok(p.lateSubmission, id + ' phai co ho so nop bo sung');
    assert.equal(p.lateRound.round, round, id);
    assert.equal(Y.status(p, 'vi').key, 'wait-lm', id);
    assert.equal(p.emp.id, prof(pending).emp.id, id + ' va ' + pending + ' la cung mot nguoi');
  }
  // Tinh huong nop bo sung (nv06, nv12 den nv24) va nv21 lam lai tu dau sau moi lan tai trang
  assert.deepEqual(Array.from(nv.filter(x => x.fresh), x => x.id), ['nv06', 'nv12', 'nv13', 'nv14', 'nv15', 'nv22', 'nv23', 'nv24', 'nv16', 'nv17', 'nv18', 'nv19', 'nv21', 'nv29']);
  const demoSrc = fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8');
  assert.match(demoSrc, /if \(wantScreen && goScreen\(wantScreen\)\) return;\s*freshStart\(currentScenario\(\)\);/);
  const never = prof('nv20');
  assert.equal(never.self, null);
  assert.equal(never.lateWindowOpen, false);
  // Ba trường hợp không nộp sau 4 lần nhắc (08/10/2026): nv20 đủ mục tiêu, QLTT vẫn chấm; nv25 QLTT cũng không chấm thì dừng
  assert.equal(never.stopped, false);
  assert.equal(Y.status(never, 'vi').key, 'wait-lm');
  const noLm = prof('nv25');
  assert.equal(noLm.self, null);
  assert.notEqual(noLm.eligibility.reason, 'missing-goal');
  assert.equal(noLm.stopped, true);
  const lmSc = w.PMS_YER_SCENARIOS.filter(s => s.g === 'r-lm');
  assert.equal(lmSc.find(s => s.id === 'lm08').pair, 'nv20');
  assert.equal(lmSc.find(s => s.id === 'lm27').pair, 'nv25');
  assert.equal(Y.profile('e2', '2027-02-09').stopped, true);
  // Lan gui nao cung co gio, ke ca dong lich su model tu suy ra tu ban da gui (§8.2)
  for (const sc of nv) {
    for (const it of prof(sc.id).selfLog || []) assert.ok(it.time, sc.id + ' dong ' + it.type + ' thieu gio');
  }
  assert.ok(prof('nv11').selfLog.length === 1 && prof('nv11').selfLog[0].time, 'nv11 chi co mot lan gui nhung van co gio');
  // nv21: cung ho so nv06, thieu muc tieu va da qua han nop bo sung
  const missNever = prof('nv21');
  assert.equal(missNever.emp.id, prof('nv06').emp.id);
  assert.equal(missNever.eligibility.reason, 'missing-goal');
  assert.equal(missNever.self, null);
  assert.equal(missNever.lateWindowOpen, false);
  // Theo noti (chị chốt 16/12/2026): chưa dừng, nhân viên bổ sung mục tiêu và QLTT duyệt rồi đánh giá tới hết hạn QLTT; hết hạn đó mới dừng (nv29, lm32)
  assert.equal(missNever.stopped, false);
  assert.equal(Y.needGoalsForLm(missNever), true);
  assert.equal(Y.status(missNever, 'vi').key, 'wait-lm');
  const missStop = prof('nv29');
  assert.equal(missStop.emp.id, missNever.emp.id);
  assert.equal(missStop.stopped, true);
  assert.equal(Y.needGoalsForLm(missStop), false);
  assert.equal(lmSc.find(s => s.id === 'lm17').pair, 'nv21');
  assert.equal(lmSc.find(s => s.id === 'lm32').pair, 'nv29');
  // Man Nhan vien: thieu muc tieu ma het han nop bo sung thi dung khoi vang lateClosed, khong dung khoi hong
  const empSrc = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(empSrc, /if\(!guideOn && p\.eligibility\.reason === 'missing-goal' && !lateOpen && !lateClosed && !matAfter && !p\.maternity && !p\.published\)\{/);
  // C1 (chị chốt 15/12/2026): còn hạn, chưa gửi thì một khối hướng dẫn đầu tab, tiêu đề là hạn chót, không lặp việc Tự đánh giá
  assert.match(empSrc, /var guideOn = selfOpen && editable && !p\.self && !lateOpen && !p\.maternity && !p\.published && st\.mode !== 'editing';/);
  assert.match(empSrc, /L\('Bạn cần hoàn thành Tự đánh giá cuối năm - hạn chót <strong>18:00 ngày '/);
  assert.match(empSrc, /'Rà soát và cập nhật mục tiêu \(nếu cần\) tại tab '/);
  // Thiếu mục tiêu (chị chốt 21/12/2026): đang chờ duyệt cũng tính là thiếu, một câu cho mọi trường hợp; lưu nháp trong lúc chờ; duyệt xong thì gửi
  assert.match(empSrc, /'Bạn đang thiếu <strong class="yer-missing-goal">'/);
  assert.doesNotMatch(empSrc, /của bạn đang chờ Quản lý trực tiếp duyệt\.'/);
  assert.match(empSrc, /'Trong lúc chờ duyệt, bạn có thể làm trước một phần Tự đánh giá và lưu nháp\.'/);
  assert.match(empSrc, /'Sau khi mục tiêu được duyệt, bạn hoàn thành và gửi\. Lưu ý rằng, bạn chỉ được gửi <strong>1 lần<\/strong>\. Sau khi gửi, bạn không thể chỉnh sửa Tự đánh giá hoặc thu hồi mục tiêu\.'/);
  assert.match(empSrc, /'Sau khi mục tiêu được duyệt, bạn hoàn thành và gửi\.'/);
  assert.match(empSrc, /\.yer-late-ln\+\.yer-late-todo\{margin-top:12px\}/);
  assert.doesNotMatch(empSrc, /Bạn vẫn lưu nháp được, chỉ gửi được khi đủ mục tiêu/);
  // C1b (chị chốt 16/12/2026, sửa 17/12/2026): đầu tab Danh sách mục tiêu không viền; dải vàng là việc cần làm, có liên kết sang tab Đánh giá cuối năm; `Quy trình duyệt mục tiêu` hai bước, bỏ bước 3; từ ngày mở Tự đánh giá bỏ câu Lưu ý chung, nộp trễ giữ Lưu ý riêng
  assert.match(empSrc, /guide\.insertAdjacentHTML\('afterbegin', '<div id="yer-goal-hint" class="yer-goal-hint">/);
  assert.match(empSrc, /'Bạn cần bổ sung ' \+ miss \+ ' để ' \+ \(lateOpen \? 'nộp bổ sung ' : ''\) \+ 'Tự đánh giá', 'Add '/);
  assert.doesNotMatch(empSrc, /yer-goal-step3/);
  assert.match(empSrc, /var atTab = L\(' tại tab ', ' in the '\) \+ '<a href="#" class="yer-hint-link">'/);
  assert.match(empSrc, /\+ atTab \+ L\(' - hạn chót ', ' - due '\) \+ due\)/);
  assert.match(empSrc, /textContent = L\('Quy trình duyệt mục tiêu','Goal approval process'\)/);
  assert.match(empSrc, /if\(miss\) guide\.querySelector\('\.proc-step'\)\.classList\.add\('yer-now'\);/);
  // Gửi Tự đánh giá xong thì không còn dải vàng: mọi nhánh của todo đều cần chưa có bản gửi
  assert.match(empSrc, /var lateOpen = late && !p\.self && p\.lateWindowOpen/);
  assert.match(empSrc, /Y\.stepState\('self', s\.date\) === 'open' && !p\.self && !p\.maternity\)/);
  // Menu Mục tiêu và Đánh giá cá nhân vào thẳng tab Đánh giá cuối năm khi kỳ đang mở (chị chốt 17/12/2026)
  const e05Html = fs.readFileSync(path.join(root, 'E-05/index.html'), 'utf8');
  assert.match(e05Html, /class="sb-item on" onclick="openPersonalGoals\(\)"/);
  assert.match(e05Html, /switchMainTab\(yer && !yer\.classList\.contains\("disabled"\) \? 2 : 0\)/);
  assert.match(empSrc, /'\.yer-goal-hint>i\{[^}]*width:38px;height:38px;border:1px solid var\(--warn-bd\);border-radius:50%;background:var\(--z0\);font-size:20px;color:var\(--warn\)\}'/);
  assert.match(empSrc, /'\.guide-box\.yer-in\{border:0;border-radius:0;background:none/);
  // Nộp trễ: Lưu ý nằm trong dải (vàng khi còn phải nộp bổ sung, xám khi không còn việc), không đứng trơ (chị góp ý 16/12/2026)
  assert.match(empSrc, /L\('Bạn cần nộp bổ sung Tự đánh giá', 'Submit your late/);
  assert.match(empSrc, /class="yer-goal-hint info"/);
  assert.doesNotMatch(empSrc, /Kỳ Đánh giá cuối năm đang mở, hạn chót/);
  assert.match(empSrc, /var hasWarnNote = guideOn \|\| \(p\.eligibility\.reason === 'missing-goal' && !lateClosed && !matAfter && !p\.maternity\)/);
  // Hồ sơ dừng (08/10/2026): tiêu đề và câu đầu nói quy trình dừng, lý do đứng sau (theo khối Dừng quy trình của M-06)
  assert.match(empSrc, /title = L\('Dừng quy trình đánh giá cuối năm - không có điểm trên hệ thống'/);
  assert.match(empSrc, /Bạn không nộp bổ sung Tự đánh giá sau 4 lần nhắc và Quản lý trực tiếp không đánh giá trước hạn chót/);
  // Lý do dừng là một câu chung, không nói thiếu mục tiêu (chị chốt 16/12/2026)
  assert.doesNotMatch(empSrc, /vẫn thiếu <strong>|4 lần nhắc và còn thiếu/);
  // nv20: QLTT vẫn tiếp tục đánh giá
  // Tiêu đề không ghi hạn chót (chị góp ý 21/12/2026)
  // Chị duyệt 21/12/2026: tiêu đề là tình trạng, mỗi dòng một chủ thể theo thứ tự thời gian
  assert.match(empSrc, /title = L\('Bạn chưa đủ mục tiêu để được đánh giá cuối năm'/);
  assert.match(empSrc, /L\('Sau khi mục tiêu được duyệt, Quản lý trực tiếp sẽ đánh giá cuối năm cho bạn trước ' \+ lmDue \+ '\.'/);
  // Một câu hình thức xử lý cho mọi hồ sơ hết 4 lần nhắc, cùng câu của lần nhắc 4 (chị chốt 18/10/2026)
  assert.match(empSrc, /var measure = '<strong>' \+ L\('Hình thức xử lý do bạn không hoàn thành Tự đánh giá:', 'Consequence for not completing your self assessment:'\) \+ '<\/strong> ' \+ esc\(Y\.lateText\('discipline', lg\(\)\)\);/);

  // Khong con nhom Ho so khac tren man Nhan vien
  assert.equal(w.PMS_YER_PROFILE_NOTES, undefined);
  const demo = fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8');
  assert.doesNotMatch(demo, /Other profiles|otherOptions/);
});

test('the late window ends inside the line manager timeline, so late files share the common LM deadline', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  // ENH-E02: thời gian nộp trễ nằm trong timeline của QLTT (chốt lại 02/10/2026, bỏ hạn chấm riêng)
  assert.equal(Y.step('lm').to, '2027-02-08');
  assert.equal(Y.lateSubmissionDeadline(), '2027-02-03');
  assert.equal(Y.lateWindowFitsLm(), true);
  assert.equal(Y.lmDeadline(), '2027-02-08');
  // y12 nộp ngày 28/01 (lần 3): QLTT chấm tới hạn chung, hết hạn mà không chấm thì cột QLTT để trống (§6, 15/12/2026)
  const open = Y.profile('y12', '2027-02-08');
  assert.equal(open.lmDeadline, '2027-02-08');
  assert.equal(open.lm, null);
  assert.equal(Y.managerReviewState('lm', open).canEdit, true);
  assert.deepEqual({ ...Y.managerEditWindow('lm', open) }, { from: '2027-01-19', to: '2027-02-08', state: 'open' });
  const after = Y.profile('y12', '2027-02-09');
  assert.equal(after.lm, null);
  assert.equal(after.stopped, false);
  assert.equal(Y.managerReviewState('lm', after).canEdit, false);
  const model = fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8');
  assert.doesNotMatch(model, /reason = 'late'|addWorkingDays\(late\.at, 3\)/);
});

test('employee tab only reports results after publication and has no response flow', () => {
  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  const managerDetail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const model = fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8');

  // Nhan tab Danh gia cuoi nam theo giai doan cua ky, khong theo trang thai tung nguoi (§18.4)
  assert.match(model, /'active':\s+\['Cần hoàn tất', 'To complete'\]/);
  assert.match(model, /'done':\s+\['Đã hoàn tất', 'Completed'\]/);
  assert.doesNotMatch(employee, /var TAB_LABEL = /);
  assert.doesNotMatch(employee, /Cần xem kết quả|responseCard|submitResponse|yer-btn-resp|Phản hồi của Nhân viên/);
  assert.doesNotMatch(manager, /onlyResponse|yer-mgr-resp|yer-resp-dot|Nhân viên đã gửi phản hồi/);
  assert.doesNotMatch(managerDetail, /responseBlock|sendReply|yer-md-reply|Phản hồi của Nhân viên/);
  assert.doesNotMatch(model, /responseOpen|replyOpen|threadLocked/);
});

test('published employee result keeps prior-cycle status muted and hides manager overall score', () => {
  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');

  assert.match(employee, /myrLbl\.classList\.toggle\('yer-past-cycle-label', myrTab\.past\)/);
  assert.match(employee, /\.tabs \.tab-active-label\.yer-past-cycle-label\{color:var\(--z600\);background:var\(--z100\);border-color:var\(--z300\)\}/);
  assert.doesNotMatch(employee, /class="sb-score-tag yer-final-tag"/);
  // O cua QLTT khong co dong diem, ke ca dong Chua cong bo (bo 28/09/2026); chi giu khoang trong cho thang hang
  assert.doesNotMatch(employee, /Chưa công bố/);
  assert.match(employee, /\? '<div class="yer-manager-score-gap" aria-hidden="true"><\/div>' \+/);
  // Tieu de o co domain cua cap quan ly, lay tu Y.actors
  assert.match(employee, /actorDomain\(Y\.actors\(p\)\.lm\)/);
  assert.match(employee, /by:who\.lm2/);
  assert.match(employee, /by:who\.hod/);
  assert.match(employee, /class="yer-manager-score-gap" aria-hidden="true"/);
  assert.match(employee, /\.yer-manager-score-gap\{height:20px;margin-bottom:12px\}/);
});

test('manager year-end list follows the mid-year shell and uses employee timeline rules', () => {
  const uiProc0 = () => fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');

  // MYR-SPEC §2a: mặc định là màn MYR bình thường; nhãn tab theo luật chung Y.cycleTabLabel (§18.4)
  assert.match(page, /id="cy-1-lbl">Đang hoạt động<\/span>/);
  assert.doesNotMatch(manager, /managerTabState|managerTabLabel/);
  assert.match(manager, /var MGR_STEPS = \['self', 'lm', 'lm2', 'hod', 'publish'\]/);
  assert.match(manager, /\.filter\(function \(st\) \{ return MGR_STEPS\.indexOf\(st\.key\) >= 0; \}\)/);
  assert.match(manager, /domain: ''/);
  // Dải quy trình đã bỏ ở mọi màn YER (chị chốt 08/10/2026)
  assert.doesNotMatch(manager, /yer-mgr-stepper|yer-mgr-steps|U\.steps\(/);
  // Một hàng, một cụm bên phải (H8, 16/12/2026): Tiến trình, Tìm, Lọc, rồi nhóm ghi điểm với Đồng thuận điểm sát mép phải
  const iActions = manager.indexOf("'<div class=\"list-toolbar yer-mgr-actions\">'");
  const iProcBtn = manager.indexOf("U.procMenu(stepItems(), { title: L('Tiến trình đánh giá cuối năm 2026', 'Year-End Review 2026 progress'), link: true })", iActions);
  const iFilterRow = manager.indexOf("'<div id=\"yer-mgr-filter-row\"'", iProcBtn);
  const iBulk = manager.indexOf("'<div id=\"yer-mgr-bulk-row\"'", iFilterRow);
  assert.ok(iActions > 0 && iProcBtn > iActions && iFilterRow > iProcBtn && iBulk > iFilterRow, 'mot cum: Tien trinh, Tim/Loc, ghi diem');
  const bulk = manager.slice(manager.indexOf('function bulkHtml()'), manager.indexOf('function filterRowHtml()'));
  const bpos = ['yer-nav-sep', 'id="yer-mgr-upload"', 'calibBtnHtml()', 'id="yer-mgr-approve"'].map(x => bulk.indexOf(x));
  assert.ok(bpos.every((v, i) => v > 0 && (!i || v > bpos[i - 1])), bpos.join());
  assert.doesNotMatch(manager, /yer-mgr-view/);
  // Chu kỳ và Đổi chế độ xem lên thanh cấp trang trên thanh tab, dùng cho cả ba tab (chị chốt 15/12/2026, theo hệ thống thật)
  const m05page = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  assert.match(m05page, /<div class="page-ctl-bar">\s*<div class="cycle-row">/);
  assert.match(m05page, /id="page-split-btn"[^>]*onclick="togglePageSplit\(\)"/);
  assert.match(m05page, /#split-view-btn,#myr-split-view-btn,#yer-mgr-split\{display:none!important\}/);
  assert.match(m05page, /if\(p\.getAttribute\('aria-pressed'\)!==v\) p\.setAttribute\('aria-pressed',v\);/);
  assert.doesNotMatch(m05page, /class="page-sub"/);
  assert.doesNotMatch(manager, /'<div class="filter-shell"><div class="filter-toolbar">' \+ bulkHtml\(\)/);
  // Kiểu chữ của Tiến trình: không viền, số bước, nhấp nháy tới khi mở ở bước đó
  assert.match(uiProc0(), /if \(opts\.link\) \{/);
  assert.match(uiProc0(), /'\.yer-proc-link\.seen \.yer-proc-ping\{display:none\}'/);
  assert.match(uiProc0(), /if \(open && btn\.dataset\.procKey\) markProcSeen\(btn\.dataset\.procKey\);/);
  // Nút xám, popover rộng vừa nội dung
  const uiProc = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.doesNotMatch(uiProc, /\.yer-proc-btn\{color:var\(--brand\)/);
  assert.match(uiProc, /\.yer-proc-pop\{[^']*width:max-content/);
  assert.doesNotMatch(manager, /showResigned|yer-mgr-res|Hiển thị nhân viên đã nghỉ việc|Show resigned employees/);
  assert.doesNotMatch(manager, /yer-mgr-progress|function progressHtml/);
  assert.doesNotMatch(manager, /yer-role-guide|yer-mgr-guide|Xem hướng dẫn|View guide|<div class="myr-info"/);
  assert.match(manager, /role-sw-row/);
  assert.match(manager, /L\('NV báo cáo trực tiếp', 'Direct reports'\)/);
  assert.match(manager, /L\('NV báo cáo gián tiếp', 'Indirect reports'\)/);
  assert.match(manager, /class="role-sub-btn/);
  assert.match(manager, /role-sw-row yer-mgr-controls/);
  // Ô tìm kiếm ngoài, bên trái nút Lọc danh sách; popup lọc bỏ ô Nhân viên (chị chốt 15/12/2026, thay rule 30/09/2026)
  assert.match(manager, /searchHtml\('yer-mgr-search', state\.filters\.emp\)/);
  assert.match(manager, /searchHtml\('yer-calib-search', f\.emp\)/);
  assert.doesNotMatch(manager, /combo\('emp', 'emp'/);
  assert.match(manager, /return k !== 'emp' && String\(f\[k\]\)\.trim\(\)/);
  const m05src = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  assert.equal((m05src.match(/\$\{listSearchHtml\('(goal|myr|calib)'/g) || []).length, 3);
  assert.doesNotMatch(m05src, /placeholder="Nhân viên" value="\$\{/);
  assert.match(manager, /<div class="list-toolbar yer-mgr-actions">/);
  assert.match(manager, /class="filter-menu" id="yer-mgr-filter"/);
  // Tên nút giữ `Bộ lọc` (15/12/2026 thử `Lọc danh sách`, chị cho về lại cùng ngày)
  assert.match(manager, /L\('Bộ lọc', 'Filters'\)/);
  assert.doesNotMatch(manager, /Lọc danh sách/);
  assert.match(manager, /class="btn btn-outline btn-sm split-view-btn" id="yer-mgr-split"/);
  assert.match(manager, /class="myr-sp-frame" id="yer-mgr-sp-frame"/);
  assert.match(manager, /'&tab=yer' \+ \(embedded \? '&embed=1' : ''\)/);
  assert.match(manager, /\.yer-mgr-controls \.role-sub-group\{margin-left:6px;/);
  assert.doesNotMatch(manager, /list-toolbar yer-mgr-toolbar/);
  assert.match(manager, /myr-table-wrap yer-mgr-table-wrap/);
  assert.match(manager, /id="yer-mgr-colgroup"/);
  assert.match(manager, /var actors = Y\.actors\(p\)/);
  assert.match(manager, /cells\.push\(mgrCell\(actors\.lm\)\)/);
  assert.match(manager, /class="myr-manager"/);
  assert.match(manager, /<span class="er-login">\(/);
  assert.match(manager, /\.yer-mgr-table th:first-child,\.yer-mgr-table td:first-child\{padding-left:12px\}/);
  assert.doesNotMatch(manager, /yer-status-resizer|yer-col-resizer|function bindStatusResizer\(\)|statusWidth/);
  // Cột Nhân viên hẹp lại để tên cột điểm nằm trong hai dòng (05/10/2026)
  assert.match(manager, /return col\('21%'\) \+ col\('15%'\)/);
  assert.match(manager, /return col\('3%'\) \+ col\('14%'\) \+ col\('11%'\) \+ col\('15%'\)/);
  assert.match(manager, /return col\('3%'\) \+ col\('12%'\) \+ col\('9%'\) \+ col\('10%'\) \+ col\('15%'\)/);
  // Trạng thái luôn một dòng (05/10/2026)
  assert.match(manager, /\.yer-mgr-table \.myr-status\{[^}]*white-space:nowrap/);
  // Bộ phận một dòng, viết tắt Div - Dept - Team, rê chuột xem đủ kèm vị trí (E7, chị chốt 16/12/2026)
  assert.match(manager, /hoverTip\(Y\.orgFull\(p\.emp\)\) \+ '>' \+ esc\(Y\.orgShort\(p\.emp\)\)/);
  const orgY = loadYer().PMSYer;
  assert.equal(orgY.orgShort({ div: 'ITC', dept: 'Backend', team: 'Backend Core', pos: 'Senior Engineer' }), 'ITC - BE - BE Core');
  assert.equal(orgY.orgShort({ div: 'ITC', dept: 'QA', pos: 'QA Engineer' }), 'ITC - QA', 'khong co team, ten chua co viet tat thi giu nguyen');
  assert.equal(orgY.orgFull({ div: 'ITC', dept: 'Backend', team: 'Backend Core', pos: 'Senior Engineer' }), 'ITC - Backend - Backend Core - Senior Engineer');
  // Lọc Department, Team nằm trong Bộ lọc của cả QL cấp 2 và HOD
  assert.match(manager, /\n      fields \+= combo\('team', 'team', 'Team'/);
  assert.doesNotMatch(manager, /\.myr-emp-meta\{white-space:normal/);
  assert.match(manager, /L\('Chức năng', 'Action'\)/);
  assert.match(manager, /class="myr-action-cell"/);
});

test('manager columns resolve the shared reporting chain when an employee seed omits mgr', () => {
  const w = loadYer();
  for (const empId of ['e2', 'e13']) {
    const profile = w.PMSYer.profile(empId, '2027-02-10');
    assert.equal(profile.emp.mgr, undefined);
    const manager = w.PMSYer.actors(profile).lm;
    assert.equal(manager.name, 'Lê Thị Thanh');
    assert.equal(manager.login, 'thanh.le');
    assert.equal(manager.ini, 'LT');
  }
});

test('each manager role receives only the full roster inside its reporting scope', () => {
  const w = loadYer();
  const scope = { lm: 'lm1', lm2: 'lm2', hod: 'hod' };
  for (const [role, level] of Object.entries(scope)) {
    const roster = w.PMSYer.roster(role, { now: '2027-01-12' });
    assert.ok(roster.length > 0, `${role} scope must not be empty`);
    assert.ok(roster.every(profile => profile.emp.lvl === level));
  }
  assert.equal(w.PMSYer.roster('lm2', { now: '2027-01-12' }).some(profile => profile.emp.id === 'e1'), false);
  assert.equal(w.PMSYer.roster('hod', { now: '2027-01-12' }).some(profile => profile.emp.id === 'e5'), false);
});

test('LM2 and HOD only edit their own overall rating inside the filtered roster', () => {
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(detail, /LM2\/HOD không chấm điểm từng mục tiêu, chỉ đọc điểm của NV và của QLTT/);
  assert.match(detail, /readonly: r\.done \? true : !\(canEdit && isLm\(\)\)/);
  assert.match(detail, /lm2: \['QL cấp 2 đánh giá', 'Second-level manager review'\]/);
  assert.match(detail, /hod: \['HOD đánh giá', 'Head of department review'\]/);
  assert.match(detail, /key: 'my:overall'/);
});

test('the Goals tab label names the missing goal type while the self assessment is open', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const missingWork = Y.profile('y13', '2027-01-12');
  const missingDevelopment = Y.profile('y1', '2027-01-12');
  const missingAll = Y.profile('y11', '2027-01-12');
  assert.deepEqual({ ...Y.goalAction(missingWork) }, { what: true, dev: false });
  assert.deepEqual({ ...Y.goalAction(missingDevelopment) }, { what: false, dev: true });
  assert.deepEqual({ ...Y.goalAction(missingAll) }, { what: true, dev: true });
  // Du muc tieu thi khong co nhan. Qua han Tu danh gia van bo sung muc tieu o tab nay toi het bon lan nhac (07/10/2026)
  assert.equal(Y.goalAction(Y.profile('e2', '2027-01-12')), null);
  assert.deepEqual({ ...Y.goalAction(Y.profile('y1', '2027-01-22')) }, { what: false, dev: true });
  // Hết bốn lần nhắc vẫn bổ sung được tới hết hạn QLTT (theo noti, 16/12/2026), qua hạn đó thì không còn việc
  assert.deepEqual({ ...Y.goalAction(Y.profile('y1', '2027-02-04')) }, { what: false, dev: true });
  assert.equal(Y.goalAction(Y.profile('y1', '2027-02-09')), null);
  // Mục tiêu đang chờ duyệt tính như chưa có, nhãn vẫn hiện (chị chốt 16/12/2026)
  assert.deepEqual({ ...Y.goalAction(Y.profile('y14', '2027-01-22')) }, { what: true, dev: false });

  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'E-05/index.html'), 'utf8');
  // Một nhãn chung cho mọi loại thiếu mục tiêu (chị chốt 23/10/2026)
  assert.match(employee, /goalLbl\.textContent = need \? L\('Cần thiết lập mục tiêu','Goals needed'\) : ''/);
  assert.doesNotMatch(employee, /Cần thiết lập mục tiêu (công việc|phát triển)/);
  assert.match(page, /id="tablbl-goals" hidden/);
  assert.match(page, /\.tabs \.tab-active-label\.tab-action-label\{left:5px;right:auto;z-index:2\}/);
  assert.match(page, /onclick="switchMainTab\(0\)">Danh sách mục tiêu<span/);
  assert.match(employee, /<strong class="yer-missing-goal">/);
  assert.match(employee, /\.yer-note\.action \.yer-missing-goal\{color:var\(--brand\);font-weight:700\}/);
});

test('goal list tab is built from the profile only for late profiles and scenarios marked goalsFromData (23/10/2026)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  // Chi nv02 co dau, cac tinh huong khac giu ban tinh
  assert.deepEqual(Array.from(w.PMS_YER_SCENARIOS.filter(s => s.goalsFromData), s => s.id), ['nv02', 'nv03', 'nv04']);
  w.PMSStore.session = () => ({ emp: 'y13', date: '2027-01-12', role: 'nv', scenario: 'nv02' });
  const y13 = Y.profile('y13', '2027-01-12');
  assert.equal(Y.goalTabFromData(y13), true);
  assert.equal(Y.goalRecallLocked(y13), false, 'ho so con han van thu hoi duoc');
  // Dau cua nv02 khong lan sang ho so khac
  assert.equal(Y.goalTabFromData(Y.profile('e7', '2027-01-12')), false);
  w.PMSStore.session = () => ({ emp: 'y13', date: '2027-01-12', role: 'nv' });
  assert.equal(Y.goalTabFromData(y13), false);
  // Ho so tre han van dung tu du lieu nhu truoc
  assert.equal(Y.goalTabFromData(Y.profile('y10', '2027-01-22')), true);

  const ui = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(ui, /\(opts\.role === 'nv' \? recallLocked : late\) \? ' data-recall-locked="1"' : ''\) \+ \(opts\.role === 'nv' && locked \? ' data-goal-locked="1"' : ''\)/);
  assert.match(ui, /guide: !late \? goalTabOrig\.guide :/);
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  // Man muc tieu phia Quan ly (M-06, M-01b) giu nguyen nhu truoc 30/12/2026 (chi chot 30/12/2026)
  assert.doesNotMatch(manager, /fromData/, 'M-06 khong dung tuy chon nay');
});

test('review tab labels follow the cycle phase, not the person', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  assert.equal(Y.yerPhase('2027-01-04'), 'not-open');
  assert.equal(Y.yerPhase('2027-01-05'), 'active');
  assert.equal(Y.yerPhase('2027-04-05'), 'active');
  assert.equal(Y.yerPhase('2027-04-06'), 'done');

  // Mot luat nhan tab cho E-05, M-05, M-06 (chot 30/09/2026): nhan theo giai doan, khong theo vai, khong theo nguoi
  assert.deepEqual({ ...Y.cycleTabLabel('yer', '2027-01-04', 'vi') }, { text: 'Chưa mở', past: true });
  assert.deepEqual({ ...Y.cycleTabLabel('yer', '2027-01-20', 'vi') }, { text: 'Cần hoàn tất', past: false });
  assert.deepEqual({ ...Y.cycleTabLabel('yer', '2027-04-06', 'vi') }, { text: 'Đã hoàn tất', past: true });
  // Chốt 04/10/2026: nhãn tab Giữa năm chỉ theo ngày; kỳ cuối năm đã mở thì luôn Đã hoàn tất màu xám, có hay không có use case
  assert.deepEqual({ ...Y.cycleTabLabel('myr', '2027-01-20', 'vi') }, { text: 'Đã hoàn tất', past: true });
  assert.deepEqual({ ...Y.cycleTabLabel('myr', '2026-12-20', 'vi') }, { text: 'Đang hoạt động', past: false });
  w.PMSStore.session = () => ({ emp: 'y9', date: '2027-01-20', role: 'lm', scenario: w.PMS_YER_SCENARIOS[0].id });
  // Tab Giua nam o ky cuoi nam luon la Da hoan tat, mau xam, ke ca nguoi khong co ket qua
  assert.deepEqual({ ...Y.cycleTabLabel('myr', '2027-01-20', 'vi') }, { text: 'Đã hoàn tất', past: true });
  assert.equal(Y.managerTabLabel, undefined, 'khong con nhan tab theo vai');

  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const list = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'M-06/index.html'), 'utf8');
  assert.match(employee, /Y\.cycleTabLabel\('yer', s\.date, lg\(\)\)/);
  assert.match(employee, /Y\.cycleTabLabel\('myr', s\.date, lg\(\), p\.emp\.id\)/);
  assert.doesNotMatch(employee, /L\('Không có kết quả','No result'\)/);
  assert.match(manager, /Y\.cycleTabLabel\(pair\[1\], now, lg\(\)\)/);
  assert.match(detail, /Y\.cycleTabLabel\(pair\[1\], p\.now, lg\(\), p\.emp\.id\)/);
  assert.match(list, /window\.PMSYer\.cycleTabLabel\('myr',st\.date,st\.lang\)/);
  assert.doesNotMatch(list, /'Đã hoàn thành':'Đang hoạt động'/);
  // Nhan xam dung chung mot bo mau o ca ba man
  assert.match(list, /\.cy-active-label\.yer-past-cycle-label\{color:var\(--z600\);background:var\(--z100\);border-color:var\(--z300\)\}/);
  assert.match(page, /\.tabs \.tab-active-label\.yer-past-cycle-label\{color:var\(--z600\);background:var\(--z100\);border-color:var\(--z300\)\}/);
});

test('an employee outside the cycle has no year-end review to open', () => {
  const w = loadYer();
  // Tab Danh gia cuoi nam khoa lai khi model noi ho so nam ngoai ky. Man hinh
  // suy tu status() chu khong tu kiem tra lai ngay onboard.
  const p = w.PMSYer.profile('y7', '2027-01-12');
  assert.equal(p.eligibility.reason, 'late-onboard');
  assert.equal(w.PMSYer.status(p, 'vi').key, 'out');

  const src = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(src, /inCycle = Y\.status\(p, 'vi'\)\.key !== 'out'/);
  assert.match(src, /tabYer\.classList\.toggle\('disabled', locked\)/);
});

test('a goal assessed as complete is locked for both the employee and the manager', () => {
  const w = loadYer();
  const p = w.PMSYer.profile('y3', '2027-01-12');

  // Cham o tab Muc tieu theo hai buoc: nhan vien truoc, quan ly sau.
  const done = p.completedGoals.yg5;
  assert.ok(done, 'yg5 phai nam trong completedGoals');
  assert.equal(typeof done.self.score, 'number');
  assert.equal(typeof done.mgr.score, 'number');
  assert.ok(done.mgr.by.login, 'phai biet ai la nguoi chot hoan thanh');
  // yg6 co y de trong: mot ho so co ca muc tieu da khoa va muc tieu con phai cham.
  assert.equal(p.completedGoals.yg6, undefined);

  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  // Ky danh gia chi hien thi lai diem da chot, khong cho chon lai o ca hai cot.
  assert.match(emp, /if\(done\) selfScore = done\.self\.score;/);
  assert.match(emp, /data-ro="' \+ \(\(editable && !done\)\?'0':'1'\)/);
  // Khong co o de nhap thi khong duoc doi khi kiem tra truoc luc gui.
  assert.match(emp, /if\(\(p\.completedGoals\|\|\{\}\)\[g\.id\]\) return;/);

  const mgr = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(mgr, /selfVal = r\.done \? r\.done\.self\.score/);
  assert.match(mgr, /readonly: r\.done \? true :/);
});

test('year-end goal rows reuse the mid-year hover and detail popup', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const e05 = fs.readFileSync(path.join(root, 'E-05/index.html'), 'utf8');

  // Dong muc tieu phai mang data-name / data-result thi tooltip va popup moi doc duoc.
  assert.match(emp, /data-name="' \+ esc\(g\.title\) \+ '" data-result="' \+ esc\(g\.result\)/);
  // Bang dung lai moi lan render nen phai gan lai su kien, khong gan mot lan luc tai trang.
  assert.match(emp, /window\.bindReviewGoalRows\(el\('yer-root'\)\)/);
  assert.match(e05, /window\.bindReviewGoalRows = bindReviewGoalRows;/);
  assert.match(e05, /if \(tr\.dataset\.tipBound\) return;/);
  // Tooltip chi bat o hai cot dau, khong treo vao ca dong.
  assert.match(e05, /Array\.prototype\.slice\.call\(tr\.cells, 0, 2\)/);

  // Muc tieu da chot mang theo ca hai luot cham de popup dung lai khoi .ev-card.
  assert.match(emp, /data-done-self-score=/);
  assert.match(emp, /data-done-mgr-score=/);
  assert.match(emp, /data-done-self-by=/);
  assert.match(emp, /data-done-mgr-by=/);

  // Phai mo DUNG hop thoai #dlg-detail cua man Muc tieu, khong dung popup rut gon rieng.
  assert.match(e05, /function openDetailFromRow\(tr\)/);
  assert.match(e05, /openDetailFromRow\(tr\);/);
  assert.match(e05, /renderEvalTab\(proxy\)/);
  /* Mo tu bang danh gia thi hop thoai chi de xem lai: co .from-review boc moi
     thay doi, de man Muc tieu — noi con thao tac — giu nguyen. */
  assert.match(e05, /classList\.add\('from-review'\)/);
  assert.match(e05, /classList\.remove\('from-review'\)/);
  /* Muc tieu hanh vi co hop thoai rieng cua no (#dlg-how) — dung lai luon,
     khong cat got #dlg-detail thanh mot kieu khac. */
  assert.match(emp, /data-kind="how"/);
  assert.match(e05, /if \(d\.kind === 'how'\) \{ showHow\(d\.name, d\.result, true\); return; \}/);
  assert.match(e05, /function showHow\(name, desc, fromReview\)/);
  assert.ok(!e05.includes('no-tabs'), 'khong duoc dung lai hack no-tabs');
  // Gia tri cot loi chi de doc: khong chan hop thoai, khong tieu de o phan dau.
  const howBlock = e05.slice(e05.indexOf('id="dlg-how"'), e05.indexOf('id="dlg-import"'));
  assert.ok(howBlock.length > 0);
  assert.ok(!howBlock.includes('dlg-foot'), 'popup gia tri cot loi khong duoc co chan hop thoai');
  assert.ok(!howBlock.includes('dlg-title'), 'ten muc tieu nam trong o, khong lam tieu de');
  assert.ok(howBlock.includes('MoMoers'), 'phai giu dong ghi chu ve Gia tri cot loi');
  assert.match(howBlock, /class="dialog md"/);
  assert.match(howBlock, />Mục tiêu hành vi<\/span>/);
  assert.match(e05, /showHow\(el\.querySelector\('\.how-name'\)\.textContent\.trim\(\), el\.dataset\.desc, false\)/);
  assert.match(e05, /dlg\.classList\.toggle\('from-review', !!fromReview\)/);
  assert.match(e05, /#dlg-how\.from-review \.info-note\{display:none\}/);
  assert.match(e05, /\.g-row-done \.ql-cell>\.ql-by\{position:absolute;top:calc\(50% \+ 10px\)/);
  assert.match(e05, /#dlg-detail\.from-review \.ev-steps\{display:none\}/);
  assert.match(e05, /#dlg-detail\.from-review \.ev-cmt-lbl\{display:none\}/);
  assert.match(e05, /#dlg-detail\.from-review \.dlg-foot\{display:none\}/);
  assert.match(e05, /#dlg-detail\.from-review \.ev-card-hd\{color:var\(--brand\)\}/);
  // Domain in dam trong dong "Danh gia boi ... - thoi gian".
  assert.match(e05, /\u0110\u00e1nh gi\u00e1 b\u1edfi <strong>/);
  for (const dead of ['openGoalDetail', 'goal-detail-overlay', 'renderDoneDetail', 'gd-done-inner']) {
    assert.ok(!e05.includes(dead), 'con sot popup cu: ' + dead);
  }

  // Muc tieu hanh vi cung la mot nhom muc tieu nen cung phai co tooltip va popup.
  assert.match(emp, /data-name="' \+ esc\(cvName\) \+ '" data-result="' \+ esc\(cv\.lines\.join/);
  assert.match(e05, /white-space:pre-line/);
});

test('the year-end tab never mentions a missing mid-year result', () => {
  const w = loadYer();
  // Nguoi ngoai ky giua nam van bi khoa tab Giua nam, nhan tab thi van la Da hoan tat
  const outOfCycle = w.PMSYer.profile('y15', '2027-01-12');
  assert.equal(outOfCycle.myrEligible, false);
  assert.equal(outOfCycle.eligibility.reason !== 'late-onboard', true);

  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(emp, /tabMyr\.classList\.toggle\('disabled', !p\.myrEligible\)/);
  // Chi con cau co ket qua; khong co ket qua vi bat cu ly do gi thi khong noi gi (§40.5c)
  assert.doesNotMatch(emp, /vì chưa hoàn thành quy trình/);
  assert.doesNotMatch(emp, /\} else if\(p\.myrEligible\)\{/);
  // Dòng xem lại kết quả giữa năm đã bỏ hẳn (chị chốt 21/12/2026)
  assert.doesNotMatch(emp, /xem lại kết quả <a/);
  // Danh sách rỗng thì không dựng gì; một dòng thì không gạch đầu dòng (U.noteList, chị chốt 21/12/2026)
  assert.match(emp, /return U\.noteList\(noteItems\(p, opts\)\);/);
  assert.match(emp, /if\(!list\) return '';/);
});

test('missing goals still allow drafting but block submit with a reminder', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(emp, /var editable = st\.canEdit;/);
  assert.match(emp, /if\(st\.submitBlock\)\{ saveDraft\(true\); missingGoalDialog\(p, true\); \}/);
  assert.match(emp, /if\(!st\.canSubmit\)\{ missingGoalDialog\(p, false\); return; \}/);
  assert.match(emp, /L\('Lưu nháp thành công','Draft saved'\)/);
  assert.match(emp, /Bạn chưa đủ điều kiện gửi Tự đánh giá cuối năm do thiếu /);
  assert.match(emp, /Trong lúc này, bạn vẫn có thể nhập thông tin và lưu nháp bản tự đánh giá\./);
  assert.match(emp, /yer-btn-locked/);
  // Nhom chua co muc tieu thi o nhan xet van chi xem (§40.5d)
  assert.match(emp, /commentPair\(p, type, editable && list\.length > 0\)/);
});

test('a submitted self assessment can be reopened, resubmitted and logged until the deadline', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const acts = {};
  w.PMSStore = { session: () => ({ emp: 'e10', date: '2027-01-14', role: 'nv' }), acts: id => acts[id] || {} };

  const submitted = Y.profile('e10', '2027-01-14');
  assert.equal(Y.selfAssessmentState(submitted).mode, 'submitted');
  assert.equal(Y.selfAssessmentState(submitted).deadline, '2027-01-18');

  acts.e10 = { selfEditing: { at: '2027-01-14' }, selfLog: { items: [{ type: 'reopen', at: '2027-01-14' }] } };
  const editing = Y.profile('e10', '2027-01-14');
  const st = Y.selfAssessmentState(editing);
  assert.equal(st.mode, 'editing');
  assert.equal(st.canEdit, true);
  assert.equal(st.canSubmit, true);
  // Ban da gui van giu nguyen trong luc sua, nen Quan ly van thay ban do; con trong timeline Tu danh gia nen la NV da tu danh gia
  assert.ok(editing.self && editing.self.overall.score === 4.5);
  assert.equal(Y.status(editing, 'vi').key, 'self-done');

  // Het han khi dang sua: ban da gui la ban chinh thuc, lich su ghi lai
  const expired = Y.profile('e10', '2027-01-19');
  assert.equal(expired.selfEditing, null);
  assert.equal(Y.selfAssessmentState(expired).mode, 'locked');
  assert.equal(expired.selfLog[expired.selfLog.length - 1].type, 'expired');

  // File nop tre chi gui mot lan (§27.1)
  assert.equal(Y.selfAssessmentState(Y.profile('y12', '2027-01-22')).canReopen, false);

  // Lịch sử so đủ nội dung cũ và mới, chỉ gồm phần có thay đổi (H1, chị chốt 16/12/2026)
  const rows = Y.historyRows(
    { overall: { score: 4, comment: 'a' }, goalScores: { g1: 3, g2: 4 }, howScores: [3, 3], comments: { what: 'x' } },
    { overall: { score: 4.5, comment: 'a' }, goalScores: { g1: 3, g2: 5 }, howScores: [3, 4], comments: { what: 'y' } },
    { goals: [{ id: 'g1', title: 'Mot' }, { id: 'g2', title: 'Hai' }] }, 'vi');
  assert.deepEqual(Array.from(rows, r => [r.kind, r.name, r.before, r.after]), [['score', 'Điểm toàn diện', '4', '4.5'], ['score', 'Hai', '4', '5'],
    ['score', 'Đổi mới sáng tạo', '3', '4'], ['comment', 'Mục tiêu công việc', 'x', 'y']]);
  const vers = Y.historyVersions('nv', Y.profile('e10', '2027-01-14'), 'vi');
  assert.equal(vers.length, 2);
  assert.equal(vers[0].rows, null, 'lan gui dau khong co gi de so');
  assert.equal(vers[1].current, true);
  assert.deepEqual(Array.from(vers[1].rows, r => r.name), ['Điểm toàn diện', 'Build MLOps platform phục vụ 20+ ML models nội bộ',
    'Mục tiêu công việc', 'Đánh giá toàn diện']);

  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(emp, /id="yer-btn-edit"/);
  assert.match(emp, /U\.historyBtn\('yer-btn-history'/);
  assert.match(emp, /id="yer-btn-cancel-edit"/);
  assert.match(emp, /appendLog\(\{ type:'resubmit', before: JSON\.parse\(JSON\.stringify\(again \? p\.self : voided\.content\)\), after: /);
  assert.match(emp, /L\('Gửi lại Tự đánh giá','Resubmit self assessment'\)/);
  assert.doesNotMatch(emp, /Sau khi gửi, bạn không thể thu hồi hoặc chỉnh sửa/);
});

test('save and submit float at the bottom centre and rating selects explain themselves', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(emp, /function bindFloatingToolbar\(\)/);
  assert.match(emp, /actions\.classList\.toggle\('floating', float\)/);
  assert.match(emp, /\.yer-toolbar \.yer-actions\.floating\{position:fixed;[^}]*left:calc\(var\(--sw\) \+ \(100vw - var\(--sw\)\) \/ 2\)/);
  const ui = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(ui, /\(lang\(\) === 'en' \? 'Select 1-5' : 'Chọn điểm 1-5'\)/);
  assert.doesNotMatch(ui, /'<option value="">—<\/option>'/);
});

/* Thanh demo sắp lại 15/12/2026: MỘT ô chọn chung cho E-05, M-05, M-06, đủ mọi tình huống, nhóm theo vai rồi theo mốc */
test('one shared scenario picker on every screen, grouped by role then milestone', () => {
  const demo = fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8');
  assert.match(demo, /L?\(?lg === 'en' \? 'Scenario' : 'Tình huống'\)/);
  assert.match(demo, /var allList = sortedScenarios\.filter\(function \(sc\) \{ return sc\.sub && subOrder\.indexOf\(sc\.sub\) >= 0; \}\)/);
  assert.doesNotMatch(demo, /detailList|g\.role === 'nv'/);
  const w = loadYer();
  const subs = w.PMS_YER_SUBGROUPS.map((x) => x.id);
  // Mọi tình huống có nhóm, kể cả tình huống của M-05 (trước đây không chọn được trên thanh demo)
  for (const sc of w.PMS_YER_SCENARIOS) assert.ok(subs.includes(sc.sub), sc.id);
  // Thứ tự nhóm: theo vai, trong vai theo mốc, danh sách M-05 cuối vai
  const idx = (id) => subs.indexOf(id);
  assert.ok(idx('nv-self') < idx('nv-late') && idx('nv-nosubmit') < idx('lm-pre'));
  assert.ok(idx('lm-post') < idx('lm-list') && idx('lm-list') < idx('lm2-pre'));
  assert.ok(idx('lm2-list') < idx('hod-pre') && idx('hod-post') < idx('hod-list'));
  ['lm2-09', 'hod09', 'lm25'].forEach((id) => assert.ok(w.PMS_YER_SCENARIOS.find((x) => x.id === id).sub.endsWith('-list')));
});

test('a goal group with no goals still keeps its section', () => {
  const w = loadYer();
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');

  // Thieu mot loai muc tieu: y13 khong co WHAT, y1 khong co DEV, y11 khong co gi ca.
  const missWhat = w.PMSYer.profile('y13', '2027-01-12');
  const missDev = w.PMSYer.profile('y1', '2027-01-12');
  const missAll = w.PMSYer.profile('y11', '2027-01-12');
  assert.equal(missWhat.eligibility.missingWhat, true);
  assert.equal(missDev.eligibility.missingDev, true);
  assert.equal(missAll.eligibility.missingWhat, true);
  assert.equal(missAll.eligibility.missingDev, true);

  /* Khong duoc bo han khoi khi trong: giau di thi nhan vien khong biet minh thieu
     loai nao, va hai ho so cung trang thai lai co so khoi khac nhau. */
  assert.ok(!/var list = approvedGoals\(p, type\);\s*\r?\n\s*if\(!list\.length\) return '';/.test(emp),
    'goalSection khong duoc return rong khi chua co muc tieu');
  assert.match(emp, /if\(!list\.length\)\{/);
  assert.match(emp, /class="g-none-row"/);
  assert.match(emp, /'\.g-none\{text-align:center/);
});

test('the previous-manager wrap-up feature is gone for good', () => {
  // Quan ly cu khong de lai ban ban giao nao. Thu ho de lai la diem da chot.
  for (const f of ['assets/yer-model.js', 'assets/yer-employee.js',
                   'assets/yer-manager-detail.js', 'assets/yer-data.js']) {
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/wrapup/i.test(src), f + ' van con dau vet cua wrapup');
  }
});

test('overdue self assessment stays open on screen for all three goal states', () => {
  const w = loadYer();
  const enough = w.PMSYer.profile('e7', '2027-01-20');
  const missingOne = w.PMSYer.profile('y10', '2027-01-20');
  const missingAll = w.PMSYer.profile('y11', '2027-01-19');

  assert.equal(w.PMSYer.lateSubmissionDeadline(), '2027-02-03');

  assert.equal(enough.eligibility.eligible, true);
  assert.equal(enough.self, null);
  assert.equal(enough.lateWindowOpen, true);
  assert.equal(w.PMSYer.status(enough, 'vi').key, 'late-self');

  assert.equal(missingOne.eligibility.reason, 'missing-goal');
  assert.equal(missingOne.eligibility.missingWhat, false);
  assert.equal(missingOne.eligibility.missingDev, true);
  assert.equal(missingOne.stopped, false);
  assert.equal(w.PMSYer.status(missingOne, 'vi').key, 'late-self');

  assert.equal(missingAll.eligibility.reason, 'missing-goal');
  assert.equal(missingAll.eligibility.missingWhat, true);
  assert.equal(missingAll.eligibility.missingDev, true);
  assert.equal(missingAll.stopped, false);
  assert.equal(w.PMSYer.status(missingAll, 'vi').key, 'late-self');

  const deadlineDay = w.PMSYer.profile('y10', '2027-02-03');
  assert.equal(deadlineDay.lateWindowOpen, true);
  assert.equal(deadlineDay.lateSubmissionDeadline, '2027-02-03');

  // Hết bốn lần nhắc mà vẫn thiếu mục tiêu: chưa dừng, tới hết hạn QLTT mới Không đánh giá (theo noti, 16/12/2026)
  const afterLateWindow = w.PMSYer.profile('y10', '2027-02-04');
  assert.equal(afterLateWindow.lateWindowOpen, false);
  assert.equal(afterLateWindow.stopped, false);
  assert.equal(w.PMSYer.status(afterLateWindow, 'vi').key, 'wait-lm');
  // QLTT chưa chấm được vì thiếu mục tiêu, nhưng vẫn là việc của QLTT (nhắc, duyệt mục tiêu): nhãn hồng, nằm trong số cần đánh giá
  assert.equal(w.PMSYer.managerReviewState('lm', afterLateWindow).canEdit, false);
  assert.equal(w.PMSYer.managerStatusTone('lm', afterLateWindow), 'incomplete');
  assert.equal(w.PMSYer.profile('y10', '2027-02-08').stopped, false);
  assert.equal(w.PMSYer.profile('y10', '2027-02-09').stopped, true);
  assert.equal(w.PMSYer.status(w.PMSYer.profile('y10', '2027-02-09'), 'vi').key, 'stopped');
  // y11 da bo sung du muc tieu (duyet 25/01) nhung khong nop: QLTT van cham toi het han QLTT
  const filled = w.PMSYer.profile('y11', '2027-02-04');
  assert.equal(filled.eligibility.eligible, true);
  assert.equal(filled.stopped, false);
  assert.equal(w.PMSYer.status(filled, 'vi').key, 'wait-lm');
  assert.equal(w.PMSYer.status(filled, 'vi').noSelf, true);
});

test('late goals: approval events, the late label and the withdraw lock (§27.1, 07/10/2026)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  // Truoc khi gui thi muc tieu chua ton tai, gui roi thi Cho duyet, toi ngay duyet thi Da duyet
  assert.equal(Y.profile('y11', '2027-01-19').goals.length, 0);
  assert.deepEqual(Array.from(Y.profile('y11', '2027-01-20').goals, g => g.status), ['pending', 'pending']);
  assert.deepEqual(Array.from(Y.profile('y11', '2027-01-25').goals, g => g.status), ['approved', 'approved']);
  assert.ok(Y.profile('y11', '2027-01-25').goals.every(g => g.late && g.sentAt === '2027-01-20'));
  // Gui duyet sau han Tu danh gia moi la nop tre; muc tieu co san khong co co late
  assert.ok(!Y.profile('y9', '2027-01-20').goals.some(g => g.late));
  // Khoa Thu hoi (chi chot lai 30/12/2026): chi khi qua han va da hoan thanh, hoac het 4 lan nhac. Tre ma chua nop thi van thu hoi duoc
  assert.equal(Y.goalRecallLocked(Y.profile('y9', '2027-01-19')), false, 'tre, chua nop');
  assert.equal(Y.goalRecallLocked(Y.profile('y9', '2027-01-21')), true, 'da nop bo sung van khoa');
  assert.equal(Y.goalRecallLocked(Y.profile('y9', '2027-01-12')), false, 'con han');
  assert.equal(Y.goalRecallLocked(Y.profile('e10', '2027-01-22')), true, 'gui dung han, da qua han');
  assert.equal(Y.goalRecallLocked(Y.profile('e10', '2027-01-14')), false, 'da gui, con han');
  assert.equal(Y.goalRecallLocked(Y.profile('y10', '2027-02-05')), true, 'het 4 lan nhac');
  assert.equal(Y.goalsLocked(Y.profile('y10', '2027-02-05')), false, 'van bo sung duoc muc tieu con thieu');
  assert.equal(Y.goalRecallLocked(Y.profile('e4', '2027-01-22')), false, 'thai san');
  // Muc tieu duyet sau ngay gui Tu danh gia khong vao bang danh gia
  const y15 = Y.profile('y15', '2027-01-28');
  assert.equal(Y.reviewGoals(y15, 'what').length, 2);
  const sentFirst = Object.assign({}, y15, { self: { at: '2027-01-27' } });
  assert.equal(Y.reviewGoals(sentFirst, 'what').length, 1);

  // Nhan dung chung, tab Muc tieu dung lai tu du lieu, khong con Thu hoi
  const ui = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(ui, /function lateGoalChip\(g, lang\)/);
  assert.match(ui, /'Mục tiêu nộp trễ'/);
  assert.match(ui, /\.yer-late-goal\{[^']*border:1px solid var\(--err-bd\)/);
  assert.match(ui, /function goalTab\(p, opts\)/);
  assert.match(ui, /data-recall-locked="1"/);
  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(employee, /U\.goalTab\(p, \{ role: 'nv', active: Y\.lateCase\(p\), fromData: Y\.goalTabFromData\(p\) \}\);/);
  assert.match(employee, /\(g\.late \? '<div class="yer-late-goal-row">' \+ U\.lateGoalChip\(g, lg\(\)\)/);
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(detail, /window\.PMSUi\.goalTab\(p, \{ role: isLm\(\) \? 'lm' : 'view', active: Y\.lateCase\(p\) \}\);/);
  assert.match(detail, /window\.PMSUi\.lateGoalChip\(r\.late, lg\(\)\)/);
  for (const page of ['E-05/index.html', 'M-06/index.html']) {
    assert.match(fs.readFileSync(path.join(root, page), 'utf8'), /\} else if \(el\.dataset\.recallLocked === '1'\) \{/, page);
  }
  const m01b = fs.readFileSync(path.join(root, 'M-01b/index.html'), 'utf8');
  assert.match(m01b, /if\(yp&&Y\.lateCase\(yp\)\)\{/);
  assert.match(m01b, /\}else if\(g\.status==='approved'&&LATE_CASE\)\{/);
  assert.match(m01b, /window\.PMSUi\.lateGoalChip\(g,'vi'\)/);
});

test('y3 mid-year tab shows the completed result and the historical line manager', () => {
  const w = loadYer();
  const p = w.PMSYer.profile('y3', '2027-01-12');
  assert.equal(p.myr.submitted, true);
  assert.equal(p.myr.nv, 4);
  assert.equal(p.myr.final, 4);
  assert.equal(p.myr.lm1By.name, 'Nguyễn Hải Đăng');
  assert.equal(p.myr.lm1By.login, 'dang.nguyen');

  const managerDetail = fs.readFileSync(path.join(root, 'M-06/index.html'), 'utf8');
  const dataScript = managerDetail.indexOf('<script src="../assets/yer-data.js"></script>');
  const setupCall = managerDetail.indexOf('  setupManagerDetail();');
  assert.ok(dataScript > 0 && dataScript < setupCall, 'du lieu YER phai duoc nap truoc khi khoi tao tab MYR');
  assert.equal(managerDetail.match(/<script src="\.\.\/assets\/yer-data\.js"><\/script>/g).length, 1);
  assert.match(managerDetail, /Đã hoàn thành Đánh giá giữa năm 2026/);
  assert.match(managerDetail, /QLTT tại kỳ giữa năm:/);
  assert.match(managerDetail, /review\.lm1By\|\|null/);
  assert.match(managerDetail, /id="sb-self-score-label"/);
  assert.match(managerDetail, /Điểm tự đánh giá:/);
  assert.match(managerDetail, /id="sb-final-score-label"/);
  assert.match(managerDetail, /Điểm cuối cùng:/);
  assert.match(managerDetail, /finalScore\.textContent=String\(review\.final\)/);

  const employeeScreen = fs.readFileSync(path.join(root, 'E-05/index.html'), 'utf8');
  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(employeeScreen, /id="myr-result-title"/);
  assert.match(employeeScreen, /id="myr-result-sub"/);
  assert.match(employeeScreen, /id="myr-final-score-group" hidden/);
  assert.match(employeeScreen, /id="myr-final-score"/);
  assert.match(employee, /function syncMyrResult\(p, completed\)/);
  assert.match(employee, /var myrDone = !!\(p\.myr && p\.myr\.final !== null && p\.myr\.final !== undefined\)/);
  assert.match(employee, /syncMyrResult\(p, myrDone\)/);
  assert.match(employee, /Đã hoàn thành Đánh giá giữa năm 2026/);
  assert.match(employee, /QLTT tại kỳ giữa năm:/);
  assert.match(employee, /p\.myr\.lm1By \|\| p\.emp\.mgr/);
  assert.match(employee, /draftActions\.style\.display = 'none'/);
  assert.match(employee, /finalScore\.textContent = String\(p\.myr\.final\)/);

  const yerManager = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const notes = yerManager.slice(yerManager.indexOf('function noteItems(p, canEdit, opts)'), yerManager.indexOf('function noteBlock(p, canEdit)'));
  assert.doesNotMatch(notes, /Người đã chấm giữa năm|Rated at mid-year by|p\.emp\.myrMgr/);
  assert.doesNotMatch(notes, /Mở tab giữa năm|yer-md-myr/);
});

test('manager detail keeps one Lưu ý box like the employee screen (§40.5a)', () => {
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const items = detail.slice(detail.indexOf('function noteItems(p, canEdit, opts)'), detail.indexOf('function noteBlock(p, canEdit)'));
  const block = detail.slice(detail.indexOf('function noteBlock(p, canEdit)'), detail.indexOf('function closedBlock(p)'));
  // Một khối duy nhất, các thông tin là gạch đầu dòng: hạn, thai sản, nộp bổ sung, LWD, giữa năm
  // H9 (chị chốt 15/12/2026): một box; Lưu ý thường gộp vào tầng dưới của box trạng thái, khối đặc thù vẫn đứng riêng
  assert.match(detail, /var notes = top \? plainNoteItems\(p, canEdit\) : null;/);
  assert.match(detail, /top \+= noteBlock\(p, canEdit\);/);
  assert.match(detail, /function toneOf\(p\) \{ return Y\.boxTone\(role\(\), p\); \}/);
  const uiTone = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  // Nền nhạt, viền đậm hơn, bo bốn góc; không còn dải trái 4px (chị chốt 16/12/2026)
  assert.match(uiTone, /'\.submit-banner\.yer-sb2:is\(\.sb-act,\.sb-wait\)\{background:var\(--warn-bg\);border-color:var\(--warn-bd\)\}'/);
  // Không box nào nền hồng: bảng ngay dưới đã hồng (chị chốt 16/12/2026)
  assert.doesNotMatch(uiTone, /sb-act\{background:linear-gradient|yer-mat-guide\)\{background:linear-gradient/);
  assert.doesNotMatch(uiTone, /border-left-width:4px/);
  assert.doesNotMatch(detail, /function (windowNote|myrLine|maternityBlock|lateBlock|resignBlock|stoppedBlock)\(/);
  assert.match(block, /class="info-note yer-note-block"><i class="bx bx-info-circle"><\/i>/);
  assert.match(block, /L\('Lưu ý:', 'Please note:'\)/);
  assert.match(block, /U\.noteList\(items\)/);
  assert.match(block, /if \(p\.resigned \|\| mySubmitted\(p\)\) return '';/);
  assert.match(block, /if \(p\.stopped\) return closedBlock\(p\);/);
  assert.match(items, /var win = guide \? '' : windowText\(p, canEdit\);/);
  // Câu thai sản thống nhất mọi vai: không bắt buộc Tự đánh giá (chị chốt 17/12/2026)
  assert.match(items, /L\('Nhân viên nghỉ thai sản, không bắt buộc Tự đánh giá\.'/);
  assert.doesNotMatch(detail, /thai sản, không có Tự đánh giá/);
  // C7 (chị chốt 16/12/2026): QLTT đánh giá nhân viên thai sản trong box trạng thái thường, tầng dưới là hai bước
  const guide = detail.slice(detail.indexOf('function maternityBanner(p)'), detail.indexOf('function waitingBlock(p, canEdit)'));
  assert.match(guide, /title: waitTitle\(p, ''\), right: bannerRight\(p\)/);
  // Chị chốt lại 21/12/2026: box bước QLTT giữ câu thai sản, đứng đầu đoạn cảnh báo dừng quy trình
  assert.match(guide, /zone\(\[L\('Nhân viên nghỉ thai sản, không bắt buộc Tự đánh giá\. ', '[^']+'\) \+ stopWarn\(\)\]\)/);
  assert.match(guide, /sub: subLines\(p\),/);
  // Tiêu đề đã ghi đủ `Quản lý trực tiếp` thì nội dung trong box viết tắt QLTT (PMSUi.banner)
  const uiSrc = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(uiSrc, /function abbrLm\(title, html\)/);
  assert.match(uiSrc, /sub: o\.sub \? abbrLm\(o\.title, o\.sub\)/);
  assert.match(detail, /U\.abbrLm\(title, U\.noteList\(/);
  // Bước 1 nói rõ nhân viên thiếu hay đủ, QLTT hãy làm gì; bước 2 đánh giá và gửi. Mục tiêu QLTT nhập tự động duyệt
  assert.match(guide, /L\('Nhân viên đang thiếu <strong>' \+ esc\(missingGoalNames\(p\)\)/);
  // Viết gọn 21/12/2026: bước không nhắc lại tên vai; dòng tự động duyệt cùng màu chữ, không in đậm; câu dừng quy trình trên khối hai bước
  assert.match(guide, /\+ '<\/strong>: '/);
  assert.match(guide, /L\('Nhân viên đã đủ mục tiêu tối thiểu: <strong>rà soát<\/strong>, nếu cần thì '/);
  assert.match(guide, /L\('Mục tiêu do Quản lý trực tiếp nhập được tự động duyệt\.'/);
  assert.match(guide, /L\('<strong>Đánh giá<\/strong> và gửi\.'/);
  assert.doesNotMatch(guide, /step\(3,/);
  assert.match(guide, /addLink\('manual', 'nhập từng mục tiêu'/);
  assert.match(guide, /addLink\('upload', 'import theo template'/);
  assert.match(detail, /function at18\(d\)/);
  // Các bước nằm ngang, độ rộng tỉ lệ độ dài chữ, không viền trong (08/10/2026)
  assert.match(guide, /<ol class="yer-mat-steps">/);
  // Box chờ nộp bổ sung (chị chốt 21/12/2026): câu cho bước tiếp theo chỉ ở lần nhắc 4, không ghi từ ngày nào
  assert.equal(loadYer().PMSYer.lateReviewFrom(), '2027-02-04');
  assert.match(detail, /if \(r\.round < 4\) lines\.push\(Y\.lateIfNotHtml\(r, lg\(\)\)\);/);
  assert.match(detail, /L\('Quản lý trực tiếp vẫn cần đánh giá cho tới hạn chót ' \+ at18/);
  assert.doesNotMatch(detail, /đánh giá từ ngày <strong>/);
  // Hai bước sát nhau, không kéo giãn; câu được sửa không lặp ở dưới (chị góp ý 16/12/2026)
  assert.doesNotMatch(detail, /flex-grow:' \+ grow/);
  assert.match(detail, /if \(ownTurn\(p\)\) win = '';/);
  // Câu gửi rồi có sửa được không: ngay dưới tiêu đề, không chung với hình thức xử lý (chị chốt 16/12/2026)
  assert.match(detail, /ownTurn\(p\) \? windowText\(p, editable\(p\)\) : '',/);
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8'), /'<\/div>' \+ editLine \+/);
  // Chỉ có trong timeline QLTT; trước đó là box một dòng (chị chốt 16/12/2026)
  assert.match(guide, /if \(!isLm\(\) \|\| !p\.maternity \|\| p\.stopped \|\| p\.resigned \|\| !stepOpen\(p\)\) return '';/);
  assert.match(detail, /'\.yer-mat-steps\{list-style:none;margin:0;padding:0;display:flex;/);
  assert.match(guide, /<div class="yer-mat-panel">/);
  assert.match(detail, /'\.yer-mat-panel\{padding:12px 16px;border-radius:var\(--r\);background:var\(--z0\)\}'/);
  assert.doesNotMatch(detail, /is-off/);
  assert.match(detail, /Nhân viên đang nghỉ thai sản - không bắt buộc Tự đánh giá/);
  // Ngày làm cuối không vào box, đã có badge (chị chốt 15/12/2026)
  assert.doesNotMatch(items, /Ngày làm cuối là <strong>/);
  // Câu chữ gọi tên vai thay cho `Bạn` (chốt 02/10/2026); hạn của vai đứng cuối khối
  // Bỏ dòng xem lại kết quả Đánh giá giữa năm ở mọi box, cả hai màn (chị chốt 21/12/2026)
  assert.doesNotMatch(items, /xem lại kết quả <a/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8'), /xem lại kết quả <a/);
  // `to` là at18(win.to): `<strong>18:00 ngày dd/mm/yyyy</strong>` (chốt 04/10/2026)
  assert.match(detail, /L\('Sau khi gửi đánh giá, ' \+ R \+ ' có thể chỉnh sửa ' \+ till \+ '\.'/);
  assert.match(detail, /var to = at18\(win\.to\);/);
  // Câu của box, popup viết đủ tên vai QLTT (chị chốt 21/12/2026)
  assert.match(detail, /lm: \['Quản lý trực tiếp', 'The line manager'\]/);
  // Không có kết quả giữa năm thì không nói gì (§40.5c)
  assert.doesNotMatch(detail, /Không có kết quả Đánh giá giữa năm/);
  // Hồ sơ Không đánh giá: một khối vàng như màn Nhân viên
  assert.match(detail, /'<div class="yer-note yer-late-closed"><i class="bx bx-time-five"><\/i><div>'/);
  assert.match(detail, /#yer-mgr-detail-root \.yer-note\.yer-late-closed\{background:var\(--warn-bg\);border-color:var\(--warn-bd\);color:var\(--z800\)\}/);
  assert.match(detail, /querySelectorAll\('#yer-mgr-detail-root \.yer-note-link\[data-go-tab\]'\)/);
  assert.match(detail, /window\.switchMainTab\(Number\(link\.dataset\.goTab\)\)/);
  assert.match(detail, /\.yer-note-link\{color:var\(--brand\);font-weight:600;text-decoration:underline/);
});

test('manager YER list uses the mid-year colours and concise labels', () => {
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  const listStatus = manager.slice(manager.indexOf('function listStatus(p)'), manager.indexOf('function rowHtml(p)'));
  const roster = manager.slice(manager.indexOf('function roster()'), manager.indexOf('function scoreCell'));

  // Nhãn trạng thái lấy thẳng từ model (bộ trạng thái chốt 08/10/2026), có tooltip hạn chỉnh sửa
  assert.match(listStatus, /var st = Y\.status\(p, lg\(\)\);/);
  assert.match(listStatus, /tip: st\.editUntil \? L\('Có thể chỉnh sửa tới 18:00 ngày '/);
  assert.doesNotMatch(manager, /L\('Chờ QLTT', 'Awaiting line manager'\)/);
  const modelSrc = fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8');
  ['Chưa tự đánh giá', 'NV đã tự đánh giá', 'Không bắt buộc Tự đánh giá', 'Chờ QLTT đánh giá', 'QLTT đã đánh giá',
   'Chờ QL cấp 2 đánh giá', 'QL cấp 2 đã đánh giá', 'Chờ HOD đánh giá', 'HOD đã đánh giá', 'Chờ công bố kết quả', 'Đã công bố kết quả',
   'Dừng quy trình', 'Chưa mở'].forEach(l => assert.ok(modelSrc.indexOf("'" + l + "'") >= 0, l));
  assert.doesNotMatch(modelSrc, /'Dừng đánh giá'/);
  assert.doesNotMatch(listStatus, /Nộp trễ hạn - Chờ QLTT đánh giá/);
  // Màu theo luật ở model (E4, chị chốt 16/12/2026): hồng tới lượt vai đang xem, xanh đã xong, vàng đang chờ, xám không ai phải làm. Không tông đỏ.
  assert.match(listStatus, /tone: Y\.managerStatusTone\(role\(\), p\)/);
  assert.doesNotMatch(listStatus, /review\.pending && review\.stepOpen|tone = /);
  // Bỏ nhãn (HR system) cùng việc tự đồng bộ điểm (chị chốt 15/12/2026, §6)
  assert.doesNotMatch(manager, /yer-sync-tag|HR system/);
  assert.doesNotMatch(manager, /danger/);
  assert.match(manager, /\.yer-mgr-table \.myr-status\{border-radius:50px/);
  // Luật thứ tự nằm ở model, màn chỉ gọi (DS §20.1)
  assert.match(manager, /return Y\.managerRosterRank\(role\(\), p\)/);
  assert.match(roster, /rosterRank\(a\.p\) - rosterRank\(b\.p\) \|\| a\.index - b\.index/);
  // Sắp xếp theo cột: A → Z, Z → A, rồi về thứ tự ưu tiên; ô trống luôn ở cuối (chốt 02/10/2026)
  assert.match(roster, /return sortList\(list\);/);
  assert.match(manager, /state\.sort = cur === '' \? \{ key: key, dir: 'asc' \} : cur === 'asc' \? \{ key: key, dir: 'desc' \} : null;/);
  assert.match(manager, /if \(ea \|\| eb\) return \(ea - eb\) \|\| a\.index - b\.index;/);
  for (const key of ['emp', 'lm1', 'lm2name', 'status', 'self', 'lm', 'lm2', 'hod', 'final']) {
    assert.match(manager, new RegExp("sortTh\\('" + key + "'"), key);
  }
  assert.match(manager, /state\.sort = null; \/\/ mỗi vai có bộ cột riêng/);
});

test('HOD approves HRBP-uploaded ratings in the calibration screen, never in the main grid (§9)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const date = '2027-03-01';
  const pending = Y.calibrationState(Y.profile('e9', date));
  assert.equal(pending.has, true);
  assert.equal(pending.approved, false);
  assert.equal(pending.canApprove, true);
  assert.equal(pending.conflict, false);
  // Điểm tải lên chưa duyệt không phải điểm HOD
  assert.equal(Y.profile('e9', date).hod, null);
  // HOD đã chấm tay khác điểm tải lên thì báo khác biệt
  const clash = Y.calibrationState(Y.profile('e12', '2027-02-27'));
  assert.equal(clash.conflict, true);
  assert.equal(clash.manual, 4.5);
  assert.equal(clash.score, 4);
  // Hết timeline HOD thì không duyệt được nữa
  assert.equal(Y.calibrationState(Y.profile('e9', '2027-03-12')).canApprove, false);
  // Đã duyệt thì không còn chờ duyệt
  w.PMSStore.acts = id => id === 'e9' ? { hrbpUpload: { approved: true, approvedAt: date }, hod: { score: 4, at: date, source: 'hrbp-upload' } } : {};
  const done = Y.calibrationState(Y.profile('e9', date));
  assert.equal(done.approved, true);
  assert.equal(done.canApprove, false);
  assert.equal(done.conflict, false);
  assert.equal(Y.calibrationState(Y.profile('e1', date)).has, false);

  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  assert.match(manager, /if \(role\(\) !== 'hod'\) return '';/);
  // Đổi tên theo bản chất (chị chốt 05/10/2026): nút và màn đều là Duyệt điểm HRBP upload
  assert.equal((manager.match(/L\('Duyệt điểm HRBP upload', 'Approve HRBP uploads'\)/g) || []).length, 2);
  assert.doesNotMatch(manager, /hiệu chuẩn'/);
  // Nút cấp trước viết như tên cột điểm, ba nút thao tác hàng loạt cùng viền hồng và có tooltip một câu
  assert.match(manager, /L\('QLTT', 'line manager'\) : L\('QL cấp 2', 'second-level manager'\)/);
  assert.doesNotMatch(manager, /PREV_LABEL/);
  assert.equal((manager.match(/class="btn btn-cta-outline btn-sm[^"]*" (?:id="yer-mgr-(?:upload|calib)"|id=)/g) || []).length >= 2, true);
  assert.match(manager, /btnTip\(L\('Cập nhật điểm nhiều nhân viên bằng file'/);
  assert.match(manager, /btnTip\(n \? L\('Duyệt điểm do HRBP upload', 'Approve ratings uploaded by HRBP'\) : why\)/);
  // Tên cột viết rõ nguồn điểm (chị chốt 08/10/2026)
  assert.match(manager, /L\('Điểm HRBP upload', 'HRBP upload'\)/);
  assert.doesNotMatch(manager, /L\('Điểm Upload'/);
  // Màn Duyệt điểm HRBP upload: nút Duyệt điểm cùng hàng Bộ lọc, chưa tick thì xám không số; Tải xuống chỉ icon (08/10/2026)
  assert.match(manager, /'<div class="calib-toolbar yer-calib-row">' \+\s*'<button type="button" id="yer-calib-approve" class="btn btn-cta-outline btn-sm yer-btn-off"/);
  assert.match(manager, /<span id="yer-calib-count" class="myr-bulk-count" hidden><\/span>/);
  assert.match(manager, /' aria-label="' \+ esc\(L\('Tải xuống', 'Download'\)\) \+ '"' \+ btnTip\(L\('Tải xuống', 'Download'\)\) \+ '>' \+\s*'<i class="bx bx-download"><\/i><\/button>'/);
  // Popup Upload: bỏ câu mức lẻ và (.csv)
  assert.doesNotMatch(manager, /Được dùng mức lẻ 0\.5|đã điền điểm \(\.csv\)/);
  // Bộ lọc chưa chọn điều kiện thì không hiện số 0 (08/10/2026)
  assert.match(manager, /'#yer-mgr-filter-count\[hidden\],#yer-calib-filter-count\[hidden\]\{display:none\}'/);
  assert.match(manager, /source: 'hrbp-upload'/);
  // Một popup xác nhận duy nhất cho Duyệt điểm HRBP upload; điểm đã chấm khác điểm tải lên là dòng ghi đè dưới câu dẫn (08/10/2026)
  assert.doesNotMatch(manager, /Thay điểm bạn đã chấm|confirmOverCap|Có điểm cao hơn mức tối đa theo quy định/);
  const calibApprove = manager.slice(manager.indexOf('function approveCalib()'), manager.indexOf('function applyCalib(picked)'));
  assert.match(calibApprove, /title: L\('Xác nhận duyệt điểm HRBP upload'/);
  // Cùng khung 3 vùng với popup Đồng thuận điểm (chị duyệt 21/12/2026)
  assert.match(calibApprove, /html: zonesHtml\(\{ src: 'HRBP upload'/);
  assert.match(calibApprove, /\{ label: L\('Duyệt điểm', 'Approve'\)/);
  // Khối hướng dẫn: hai ý (cột là gì, làm gì), bỏ ý không sửa được, chữ đen (08/10/2026)
  assert.doesNotMatch(manager, /không sửa được điểm tải lên/);
  assert.match(manager, /'<div class="calib-info-note yer-calib-info">/);
  assert.match(manager, /'\.yer-calib-info\{color:var\(--z900\)\}'/);
  // Bảng: nhãn dưới điểm đặt tuyệt đối để các điểm cùng hàng ngang; điểm tải lên không đóng khung, giữ màu
  assert.match(manager, /'\.yer-calib-table \.yer-calib-meta,\.yer-calib-table \.yer-calib-conflict\{position:absolute;top:100%/);
  assert.match(manager, /'\.yer-calib-table \.calib-upload-score\{display:inline;background:none;border:0;padding:0;border-radius:0;color:var\(--upd\)\}'/);
  // Tên người tải điểm không trùng nhân viên trong danh sách
  const data = fs.readFileSync(path.join(root, 'assets/yer-data.js'), 'utf8');
  assert.doesNotMatch(data, /by: 'Nguyễn Thị Hoa \(hoa\.nguyen\)'/);
  // Nút chỉ bấm được khi còn điểm HRBP tải lên chờ duyệt; khóa thì cùng kiểu xám .yer-btn-off với nút Duyệt điểm cấp trước,
  // rê chuột vẫn thấy lý do (07/10/2026)
  assert.match(manager, /btn btn-cta-outline btn-sm' \+ \(n \? '' : ' yer-btn-off'\)/);
  assert.match(manager, /'\.btn\.yer-btn-off,\.btn\.yer-btn-off:hover\{background:var\(--z100\);border-color:var\(--z200\);color:var\(--z400\)/);
  assert.doesNotMatch(manager, /#yer-mgr-calib:disabled\{opacity/);
  assert.match(manager, /L\('Chưa có điểm HRBP upload cần duyệt', 'No HRBP upload awaiting approval'\)/);
  assert.match(manager, /return baseRoster\(\)\.filter\(function \(p\) \{ return Y\.calibrationState\(p\)\.canApprove; \}\)\.length;/);
  // AI Summary nằm ở cột Chức năng của mọi vai (QLTT thêm 04/10/2026), không nằm trong ô chấm điểm; Split View có domain nhân viên
  assert.match(manager, /<div class="yer-mgr-acts">' \+ aiBtn\(p\) \+ actionBtn\(p\)/);
  // Split View có khung nhúng cao bằng vùng nhìn, popup trong khung không rơi xuống dưới (04/10/2026)
  assert.match(fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8'), /\.sp-shell:has\(\.myr-sp-frame\)\{height:calc\(100vh - var\(--list-hd,64px\) - 20px\)/);
  assert.match(manager, /return '<div class="yer-rt-cell"><span class="yer-rt-box">' \+ score \+ '<\/span>' \+ noteBtn\(p, mine, has, active\) \+ '<\/div>';/);
  assert.match(manager, /'<div class="sp-ec"><div class="sp-en">' \+ esc\(p\.emp\.name\) \+ ' <span class="er-login">\(' \+ esc\(p\.emp\.login\) \+ '\)<\/span><\/div>'/);
});

test('LM2 and HOD pick the rating in the grid, comment from the button next to it, and keep a history', () => {
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  const bindRows = manager.slice(manager.indexOf('function bindRows()'), manager.indexOf('function bind()'));
  const popup = manager.slice(manager.indexOf('function openComment(p, keep)'), manager.indexOf('function openAi(p)'));
  const actions = manager.slice(manager.indexOf('function actionBtn(p)'), manager.indexOf('function listStatus(p)'));
  // E5 (chị chốt 16/12/2026): bấm ô điểm mở danh sách 9 mức tại ô, chọn là lưu; nhận xét ở nút cạnh ô
  assert.match(manager, /'<button type="button" class="yer-rt-btn'/);
  assert.match(bindRows, /findProfile\(btn\.dataset\.rateEmp\);\s*if \(p\) openRateMenu\(p, btn\);/);
  assert.match(bindRows, /findProfile\(btn\.dataset\.noteEmp\);\s*if \(p\) openComment\(p\);/);
  const menu = manager.slice(manager.indexOf('function openRateMenu(p, btn)'), manager.indexOf('function pickRate(p, v, cur)'));
  const pick = manager.slice(manager.indexOf('function pickRate(p, v, cur)'), manager.indexOf('function canTick(p)'));
  // Chọn lại đúng mức cũ thì không ghi lịch sử; chọn mức khác thì lưu ngay và giữ nhận xét đã có
  assert.match(pick, /if \(v !== cur\) \{\s*saveMine\(p, Number\(v\), null, 'grid'\);/);
  // Nộp trễ bị giới hạn điểm: một box ở đầu danh sách, không dấu cảnh báo ở từng mức (chị chốt 16/12/2026)
  assert.equal((menu.match(/bx-error/g) || []).length, 1);
  assert.match(menu, /var cap = Y\.lateCapShortHtml\(p, lg\(\)\);/);
  const capY = loadYer().PMSYer;
  assert.equal(capY.lateCapShortHtml(capY.profile('y12', '2027-01-29'), 'vi'), 'NV nộp trễ: điểm tối đa là <strong>3</strong>');
  assert.equal(capY.lateCapShortHtml(capY.profile('y16', '2027-02-04'), 'vi'), '', 'lan 4 khong gioi han diem');
  assert.equal(capY.lateCapShortHtml(capY.profile('y9', '2027-01-22'), 'vi'), '', 'lan 1 chua co hinh thuc');
  assert.match(popup, /L\('Xác nhận', 'Confirm'\)/);
  assert.match(popup, /historyHtml\(p\)/);
  // Popup (chị chốt 16/12/2026): tên nhân viên ở dải đầu, không còn thẻ điểm các cấp, con trỏ vào ô nhận xét ngay
  assert.match(popup, /head\.insertAdjacentHTML\('beforeend', '<div class="yer-dlg-who">'/);
  assert.match(popup, /if \(box && active\) \{ box\.focus\(\);/);
  assert.doesNotMatch(manager, /yer-cm-ref|Điểm của nhân viên', 'Employee rating/);
  // Ô điểm cùng component với màn chi tiết (tên mức có màu, Ý nghĩa thang điểm)
  assert.match(popup, /L\('Nhân viên:', 'Employee:'\)/);
  // Khối hình thức xử lý đứng trên ô chấm điểm; Ý nghĩa thang điểm chỉ hiện lúc đang chọn
  assert.ok(popup.indexOf('<div id="yer-cm-cap"') < popup.indexOf('<div class="yer-cm-score">'));
  assert.match(popup, /defInto: '#yer-cm-def'/);
  assert.match(popup, /data-shown="' \+ \(keep \|\| draftScore == null \|\| draftScore === '' \? '1' : '0'\)/);
  assert.match(manager, /'\.yer-cm-def\[data-shown="0"\]\{display:none\}'/);
  // Không còn câu giải thích (HR system) (chị chốt 15/12/2026, §6)
  assert.doesNotMatch(manager, /hệ thống tự lấy điểm của cấp trước/);
  assert.match(popup, /rows="2"/);
  // Câu chữ gọn, không lặp ý (E5b, chị chốt 16/12/2026); một tiêu đề cho cả lúc sửa và lúc chỉ xem
  assert.match(popup, /L\('Có thể chỉnh sửa tới <strong>18:00 ngày '/);
  assert.match(popup, /title: L\('Đánh giá toàn diện của ', 'Overall review by '\) \+ who,/);
  assert.doesNotMatch(popup, /của bạn|được điều chỉnh điểm/);
  // Khối vàng trong popup chỉ cho hồ sơ bị giới hạn điểm 3 (chốt 02/10/2026)
  // Câu hình thức xử lý ghi nguyên văn như M-06, không rút gọn (chị chốt 16/12/2026)
  assert.match(popup, /var capLine = Y\.lateCapNoticeHtml\(p, lg\(\)\);/);
  assert.match(popup, /U\.rating\(el\('yer-cm-rating'\), \{\s*step: 'half'/);
  assert.match(popup, /L\('Nhận xét', 'Comment'\)/);
  assert.doesNotMatch(popup, /Nhận xét toàn diện \(tùy chọn\)|Nhìn chung, nhân viên đã/);
  assert.match(popup, /'Kết quả và đóng góp nổi bật của nhân viên trong năm'/);
  assert.doesNotMatch(popup, /không bắt buộc\./);
  // Hạn sửa bên trái chữ xám đậm (07/10/2026), bộ đếm bên phải; ô chọn điểm viền xám, đang chọn thì viền hồng đậm
  assert.match(popup, /'<span class="yer-cm-until">[\s\S]*'<span id="yer-cm-count" class="yer-cm-count">'/);
  assert.match(manager, /'\.yer-cm-until\{display:inline-flex;align-items:center;gap:5px;color:var\(--z700\);font-size:12px;font-weight:500\}'/);
  assert.match(manager, /'\.yer-cm-dlg \.op-select\{padding:5px 26px 5px 10px;border:1px solid var\(--z300\)/);
  assert.match(manager, /'\.yer-cm-dlg \.op-select:focus\{border-color:var\(--brand\)/);
  // Điểm trên lưới thẳng hàng: icon cảnh báo đặt tuyệt đối cạnh số
  assert.match(manager, /'<span class="yer-sc"' \+ \(old \? hoverTip\(old\) : ''\) \+ '><span class="myr-score">'/);
  // Duyệt điểm cấp trước (chị chốt lại 07/10/2026): tick nhân viên trên bảng, nút chỉ bấm được khi đã tick, số trên nút là số đã
  // tick, bấm mở MỘT popup xác nhận. Upload vẫn có bước xem trước (05/10/2026).
  // Các hàm dùng chung của Upload phải còn đủ (từng bị xóa nhầm làm nút Upload không mở được)
  assert.match(manager, /if \(approve\) approve\.addEventListener\('click', function \(\) \{ if \(!approve\.classList\.contains\('yer-btn-off'\)\) openApprove\(\); \}\);/);
  assert.match(manager, /function openApprove\(\)/);
  assert.match(manager, /function approveSelected\(\)/);
  assert.doesNotMatch(manager, /function approvePreset|function bindPick/);
  assert.match(manager, /btn\.classList\.toggle\('yer-btn-off', n === 0\);/);
  assert.match(manager, /if \(cnt\) \{ cnt\.hidden = n === 0; cnt\.textContent = n \|\| ''; \}/);
  assert.match(manager, /L\('Tick chọn nhân viên trong danh sách để đồng thuận điểm ' \+ prevLabel\(\)/);
  const approve = manager.slice(manager.indexOf('function openApprove()'), manager.indexOf('function saveApproved(rows)'));
  assert.doesNotMatch(approve, /pickTable/);
  // Popup xác nhận cùng khung các popup M-05 (640px, câu dẫn, khối vàng vượt mức dùng chung), nói số người bị thay điểm (07/10/2026)
  assert.match(approve, /className: 'yer-pick-dlg'/);
  // Tên đủ vai, thông tin dài chia gạch đầu dòng (08/10/2026); mọi popup M-05 cùng khung đầu popup
  // Chị chốt wording 08/10/2026, đổi `duyệt` thành `đồng thuận` 15/12/2026: `Xác nhận đồng thuận điểm của ...`, nút `Đồng thuận điểm`, câu dẫn + dòng ghi đè, khối Lưu ý chỉ cho điểm trần
  assert.match(approve, /title: L\('Xác nhận đồng thuận điểm của ' \+ prevName/);
  assert.match(approve, /html: zonesHtml\(zones\)/);
  assert.match(approve, /\{ label: L\('Đồng thuận điểm', 'Agree'\), variant: 'default'/);
  // B2 (chị chốt 15/12/2026): nút trên danh sách là `Đồng thuận điểm QLTT` / `Đồng thuận điểm QL cấp 2`, cả tab Giữa năm
  assert.match(manager, /L\('Đồng thuận điểm ', 'Agree with '\) \+ prevLabel\(\)/);
  assert.doesNotMatch(manager, /L\('Duyệt điểm ', 'Approve '\) \+ prevLabel\(\)/);
  const m05 = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  assert.match(m05, /Đồng thuận điểm \$\{previousRole\} <span id="myr-bulk-count"/);
  assert.doesNotMatch(m05, /Duyệt điểm \$\{previousRole\}/);
  assert.match(manager, /L\('Hệ thống sẽ áp dụng điểm ' \+ o\.src \+ ' làm điểm của ' \+ roleFull\(\) \+ ' cho <strong>' \+ staff\(total\) \+ '<\/strong>\.'/);
  assert.doesNotMatch(manager, /Lưu ý ghi đè|Lưu ý vượt mức|function notesBlock|function overwriteNote/);
  // Header nền hồng là khung chung của PMSUi.dialog, mọi popup E-05, M-05, M-06 tự có (chị nhắc lại 16/12/2026); popup viết sẵn trong trang (.dlg-hd) cũng vậy
  const uiD = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(uiD, /'\.pms-dlg-ti\{padding:15px 52px 13px 18px;background:var\(--brand-muted\);border-bottom:1px solid var\(--brand-ring\)/);
  ['E-05', 'M-05', 'M-06'].forEach(f => assert.match(fs.readFileSync(path.join(root, f + '/index.html'), 'utf8'), /\.dlg-hd\{[^}]*background:var\(--brand-muted\);border-bottom:1px solid var\(--brand-ring\)/, f));
  ['E-05', 'M-06'].forEach(f => assert.match(fs.readFileSync(path.join(root, f + '/index.html'), 'utf8'), /\.conf-title\{[^}]*background:var\(--brand-muted\)/, f));
  assert.doesNotMatch(manager.replace('return U.dialog(o);', '').replace('var res = U.dialog(o);', ''), /U\.dialog\(/);
  // Popup ghi điểm hàng loạt 3 vùng (chị duyệt 21/12/2026): áp dụng (chỉ số người, người bị thay điểm mở bằng icon), cần lưu ý (vượt mức tối đa, lý do một lần), chưa áp dụng được
  const zonesSrc = manager.slice(manager.indexOf('function zonesHtml(o)'), manager.indexOf('function openApprove()'));
  assert.match(zonesSrc, /L\('Được áp dụng điểm: ', 'Rating applied: '\)/);
  assert.match(zonesSrc, /L\('Được áp dụng điểm, cần lưu ý: ', 'Rating applied, please check: '\)/);
  assert.match(zonesSrc, /L\('Chưa áp dụng được: ', 'Not applied: '\)/);
  assert.match(zonesSrc, /nộp trễ Tự đánh giá nên điểm toàn diện tối đa là 3\. Điểm ' \+ o\.src \+ ' đang cao hơn mức này và sẽ vẫn được áp dụng\./);
  assert.match(zonesSrc, /class="yer-zn-tg" aria-expanded="false"/);
  assert.doesNotMatch(zonesSrc, /nhưng|điểm cũ:|bạn có thể sửa lại|yer-note-box/);
  assert.doesNotMatch(manager, /function noteBox\(|function capBlock\(|function noPrevGroup\(|function applyLead\(/);
  // Bảng duyệt điểm HRBP cùng tag và dấu cảnh báo với danh sách chính; mọi cách ghi điểm hàng loạt qua popup xác nhận vượt mức (05/10/2026)
  const calibRow = manager.slice(manager.indexOf('function calibRowHtml(p)'), manager.indexOf('function calibToolbarHtml()'));
  assert.match(calibRow, /empMeta\(p\) \+ empTags\(p\)/);
  // Dấu cảnh báo vượt mức nằm ở cột Nhân viên (capFlag trong empTags), không ở ô điểm (chị chốt 15/12/2026)
  assert.doesNotMatch(calibRow, /capMark\(/);
  // Mọi cách ghi điểm hàng loạt có khối Lưu ý vượt mức ngay trong popup xác nhận của thao tác (08/10/2026); riêng Upload điểm ghi ngay dưới tên nhân viên (16/12/2026)
  assert.equal((manager.match(/html: zonesHtml\(/g) || []).length, 3);
  // Popup Upload điểm theo popup nộp bổ sung của E-05 (05/10/2026): câu dẫn hoặc khối khóa đứng đầu, 3 bước trong khung
  // .yer-flow dùng chung, 1 nút tải mẫu, không tô hồng thẻ bước hay tên cột
  const upload = manager.slice(manager.indexOf('function openUpload()'), manager.indexOf('/* ── Duyệt điểm HRBP upload'));
  assert.ok(upload.indexOf('html: lead +') > 0);
  assert.equal((upload.match(/step\(\d,/g) || []).length, 3);
  assert.equal((upload.match(/id="yer-up-tpl"/g) || []).length, 1);
  assert.match(upload, /'<ol class="yer-flow">'/);
  assert.doesNotMatch(upload, /upload-guide-step|upload-column-name|is-upload/);
  // AI Summary: điểm các cấp theo cột, lưu ý tách khỏi phần AI, phần AI chia nhân viên và quản lý
  const ai = fs.readFileSync(path.join(root, 'assets/yer-ai.js'), 'utf8');
  assert.match(ai, /class="yer-ai-scores">/);
  assert.match(ai, /L\('Nhân viên tự đánh giá', 'Employee self assessment'\)/);
  assert.match(ai, /L\('Các cấp quản lý đánh giá', 'Manager reviews'\)/);
  assert.ok(ai.indexOf("scores + flagHtml + '</section>'") > 0, 'luu y nam duoi diem cac cap, ngoai khoi AI');
  // Thai sản chỉ nói một lần, ở phần Nhân viên tự đánh giá (chị chốt 17/12/2026)
  assert.doesNotMatch(ai, /QLTT chịu trách nhiệm đánh giá chính/);
  assert.equal(ai.split('Nhân viên nghỉ thai sản').length - 1, 1);
  assert.match(manager, /'\.yer-cm-dlg\{width:min\(720px,calc\(100vw - 32px\)\);max-width:none\}'/);
  // Nút chức năng màu xám, chỉ AI Summary nhấn màu; LM2, HOD chỉ còn nút xem chi tiết
  assert.doesNotMatch(actions, /accent/);
  assert.match(actions, /L\('Xem chi tiết đánh giá', 'View review details'\)/);
  // ⓘ ở tiêu đề cột điểm của chính vai
  assert.match(manager, /sortTh\('lm2', L\('Điểm của QL cấp 2', 'Second level'\), r === 'lm2' \? rateInfo\(\) : '', 'score'\)/);
  assert.match(manager, /sortTh\('hod', L\('Điểm của HOD', 'Head of dept'\), r === 'hod' \? rateInfo\(\) : '', 'score'\)/);
  assert.match(manager, /Bấm ô điểm để chọn, điểm được lưu ngay\. Có thể chỉnh sửa tới 18:00 ngày /);

  // Lịch sử: dữ liệu mẫu suy ra một dòng, mỗi lần lưu thêm một dòng, điểm tự chép không vào lịch sử
  const w = loadYer();
  const Y = w.PMSYer;
  const seeded = Y.profile('e11', '2027-02-27');
  assert.equal(seeded.lm2Log.length, 1);
  assert.equal(seeded.lm2Log[0].score, 4.5);
  const next = Array.from(Y.nextManagerLog('lm2', seeded, { at: '2027-02-27', time: '10:00', score: 4, comment: 'x', source: 'grid' }));
  assert.equal(next.length, 2);
  w.PMSStore.acts = id => id === 'e11' ? { lm2: { score: 4, comment: 'x', at: '2027-02-27', source: 'manual' }, lm2Log: { items: next } } : {};
  const edited = Y.profile('e11', '2027-02-27');
  assert.equal(edited.lm2Log.length, 2);
  assert.equal(edited.lm2.score, 4);
  assert.equal(edited.lm2Log[1].source, 'grid');
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(detail, /S\.setAct\(S\.session\(\)\.emp, role\(\) \+ 'Log', \{ items: Y\.nextManagerLog\(role\(\), p,/);
});

test('late measures and the rating cap of 3 are shown to every manager level, with no confirmation tick (§27.3)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  // Lần 3: giới hạn điểm 3; lần 4: cắt thưởng, không giới hạn điểm; lần 1: chưa có hình thức
  const r3 = Y.profile('y12', '2027-02-10');
  assert.deepEqual({ ...Y.lateMeasure(r3), keys: Array.from(Y.lateMeasure(r3).keys) }, { round: 3, keys: ['cap3'], cap: 3 });
  assert.equal(Y.overRatingCap(r3, 3), false);
  assert.equal(Y.overRatingCap(r3, 3.5), true);
  // Câu cho cấp quản lý: trễ bao nhiêu ngày, lần nhắc nào, hình thức gì; không nhắc chuyện hệ thống chặn điểm
  // Câu chữ chị chốt 04/10/2026: `hoàn thành Tự đánh giá trễ hạn n ngày`, bỏ `vậy`; bản HTML in đậm số ngày và từ khóa
  assert.equal(Y.lateMeasureText(r3, 'vi'), 'NV trễ hạn 8 ngày làm việc - lần nhắc thứ 3. Hình thức xử lý: Giới hạn điểm đánh giá toàn diện tối đa là 3.');
  assert.match(Y.lateMeasureHtml(r3, 'vi'), /<strong>NV trễ hạn 8 ngày làm việc - lần nhắc thứ 3<\/strong><br><strong>Hình thức xử lý:<\/strong>/);
  assert.match(Y.lateMeasureHtml(r3, 'vi'), /<strong>tối đa là 3<\/strong>/);
  assert.equal(Y.ratingCapText(r3, 4, 'vi').rule, undefined);
  // Bỏ mọi ô tick xác nhận giữ điểm vượt mức (chị chốt 15/12/2026)
  assert.equal(Y.ratingCapText(r3, 4, 'vi').ack, undefined);
  assert.equal(Y.ratingCapText(r3, 4, 'vi').over, 'Điểm 4 cao hơn mức tối đa là 3 do NV nộp trễ');
  const r4 = Y.profile('y16', '2027-02-10');
  assert.equal(Y.lateMeasure(r4).cap, null);
  assert.equal(Y.overRatingCap(r4, 5), false);
  assert.match(Y.lateMeasureText(r4, 'vi'), /Hình thức xử lý: Có thể áp dụng hình thức cắt giảm một phần tiền thưởng/);
  assert.equal(Y.lateMeasure(Y.profile('y9', '2027-02-10')), null);

  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  // M-06: ô Ý nghĩa thang điểm dưới ô nhận xét như E-05; hình thức xử lý trong ô Đánh giá toàn diện; gửi không còn ô tick
  assert.match(detail, /def: o\.editable \? '#yer-md-op-def' : null/);
  assert.match(detail, /defInto: node\.dataset\.def \|\| null/);
  // Ô giới hạn điểm chỉ hiện khi đang chấm; đã gửi thì bỏ vì thừa (chị chốt 04/10/2026)
  assert.match(detail, /measure: canEdit \? measureHtml\(p, mine\.score == null \? null : mine\.score\) : null/);
  assert.doesNotMatch(detail, /yer-md-cap-ack|yer-cap-ack/);
  assert.match(detail, /payload\.capConfirmed = capConfirmed \?/);
  assert.match(detail, /overCap: v \? capOf\(p, v\.score\) : null/);
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  // M-05: không còn ô tick ở popup chấm từng người lẫn popup hàng loạt; chỉ báo vượt mức (chị chốt 15/12/2026); popup từng người chỉ còn câu giới hạn điểm (16/12/2026)
  assert.doesNotMatch(manager, /cur\.ack|yer-cm-cap-ack|yer-cap-ack/);
  assert.doesNotMatch(manager, /yer-cap-over/);
  assert.match(manager, /capConfirmed: capConfirmed/);
  assert.match(manager, /function capFlag\(p\)/);
});

test('line manager adds approved goals for an employee on maternity leave, by file or by hand (§33)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const date = '2027-01-22';
  const before = Y.profile('e4', date);
  assert.equal(before.maternity, true);
  assert.equal(before.eligibility.reason, 'missing-goal', 'e4 thieu muc tieu phat trien');
  assert.equal(Y.canAddGoals('lm', before), true);
  assert.equal(Y.canAddGoals('lm2', before), false);
  assert.equal(Y.canAddGoals('lm', Y.profile('e4', '2027-01-12')), false, 'chua toi timeline QLTT');
  assert.equal(Y.canAddGoals('lm', Y.profile('e1', date)), false, 'khong phai thai san');
  // Mục tiêu QLTT thêm tính như đã duyệt, gắn byLm để màn hình phân biệt
  w.PMSStore.acts = id => id === 'e4' ? { lmGoals: { items: [{ id: 'lmg-1', type: 'dev', title: 'T', result: 'R', s: '01/01', e: '31/12', at: date, via: 'manual', by: { login: 'thanh.le' } }] } } : {};
  const after = Y.profile('e4', date);
  assert.equal(after.eligibility.eligible, true);
  const dev = Array.from(Y.reviewGoals(after, 'dev'));
  assert.equal(dev.length, 1);
  assert.equal(dev[0].byLm, true);
  assert.equal(dev[0].status, 'approved');
  // Thai sản không bị dừng vì thiếu mục tiêu sau cửa sổ nộp bổ sung (§12)
  w.PMSStore.acts = () => ({});
  assert.equal(Y.profile('e4', Y.addDays(Y.lateSubmissionDeadline(), 1)).stopped, false);

  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(detail, /return Y\.reviewGoals\(p, type\);/);
  assert.match(employee, /return Y\.reviewGoals\(p, type\);/);
  // Lối vào duy nhất là bước 2 của khối hướng dẫn; nhóm mục tiêu không còn nút Thêm mục tiêu (08/10/2026)
  assert.doesNotMatch(detail, /class="yer-add-goal"/);
  assert.match(detail, /mode: b\.dataset\.goalMode \|\| 'manual'/);
  assert.match(detail, /L\('Nhập tay', 'Enter by hand'\)/);
  // Popup như Tạo mục tiêu mới và Import mục tiêu của E-05; hai thẻ ở góc phải tiêu đề (04/10/2026)
  assert.match(detail, /L\('Import mục tiêu', 'Import goals'\)/);
  assert.match(detail, /'\.yer-gd-tabs\{position:absolute;top:13px;right:46px;/);
  assert.match(detail, /<input type="date" class="fc" id="yer-gd-s"/);
  assert.match(detail, /rteHtml\('yer-gd-title'/);
  assert.match(detail, /<ol class="imp-steps">/);
  assert.match(detail, /L\('Đọc file', 'Read file'\)/);
  assert.match(detail, /Mục tiêu do Quản lý trực tiếp nhập được <strong>tự động duyệt<\/strong>\./);
  assert.match(detail, /<strong>Không thể sửa hoặc xóa<\/strong> sau khi thêm\./);
  assert.match(detail, /S\.setAct\(p\.id, 'lmGoals', \{ items: items \}\)/);
  assert.match(detail, /L\('QLTT thêm - Đã duyệt', 'Added by manager - Approved'\)/);
  // Mục tiêu QLTT thêm tạm thời không sửa, không xóa được (chốt 02/10/2026)
  assert.doesNotMatch(detail, /data-del-goal|function removeLmGoal|g-lm-del/);
  assert.match(detail, /Chỉ hiển thị ở tab <strong>Đánh giá cuối năm<\/strong>\./);
  assert.doesNotMatch(detail, /Mục tiêu bạn thêm/);
  assert.match(employee, /L\('QLTT thêm','Added by your manager'\)/);
  assert.doesNotMatch(detail, /function importGoals|Bản dựng demo chưa gắn file thật/);
});

test('AI Summary runs on click for every manager role (§14)', () => {
  const ai = fs.readFileSync(path.join(root, 'assets/yer-ai.js'), 'utf8');
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  for (const page of ['M-05/index.html', 'M-06/index.html']) {
    assert.match(fs.readFileSync(path.join(root, page), 'utf8'), /<script src="\.\.\/assets\/yer-ai\.js"><\/script>/);
  }
  // Một nguồn nội dung AI Summary cho hai màn
  assert.match(manager, /window\.PMSYerAi\.openSummary\(p\)/);
  assert.doesNotMatch(manager, /function aiSummaryHtml/);
  // Icon ngôi sao, không còn đũa thần trông như cây bút; M-05 và M-06 cùng icon (chị chốt 16/12/2026)
  assert.match(detail, /id="yer-md-ai"' \+ icoTip\('AI Summary'\) \+ '>' \+ U\.aiIcon\(\) \+ '<span class="lb">AI Summary/);
  const lst = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  assert.match(lst, /U\.aiIcon\(\) \+ '<\/button>'/);
  assert.doesNotMatch(lst, /magic-wand/);
  // Hàng nút M-06 phương án A: để xem trước, thao tác sau, nút gửi sát mép phải
  const nav = detail.slice(detail.indexOf('function detailNav('), detail.indexOf('var ROLE_NAME'));
  const pos = ['U.procMenu(', 'yer-md-feedback', 'yer-md-ai', 'yer-nav-sep', 'toolbar(p, canEdit)'].map(x => nav.indexOf(x));
  assert.ok(pos.every((v, i) => v > 0 && (!i || v > pos[i - 1])), pos.join());
  assert.match(detail, /window\.PMSYerAi\.openSummary\(p\)/);
  // Trợ lý viết nhận xét `Cải thiện với AI` đã bỏ (góp ý UT D3, 16/12/2026)
  assert.doesNotMatch(detail + ai, /aiWriteBtn|openWriter|data-ai-write|L\('Cải thiện với AI'/);
  assert.match(ai, /think\.png/);
  assert.doesNotMatch(ai, /bx-sparkles|bx-magic\b/);
});

test('manager roster puts work for the viewing role first, finished work and LWD last', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const rank = (role, id, date) => Y.managerRosterRank(role, Y.profile(id, date));

  // Giai đoạn Tự đánh giá: chưa làm lên trên, đã làm xuống dưới, thai sản sau nhân viên bình thường
  const selfPhase = Array.from(w.PMS_EMPLOYEES).map(e => Y.profile(e.id, '2027-01-12')).filter(p => p && !p.hidden && !p.resigned);
  const notYet = selfPhase.find(p => !p.self && !p.maternity && !p.resignFrom && !p.stopped);
  const done = selfPhase.find(p => p.self && !p.maternity && !p.resignFrom);
  const mat = selfPhase.find(p => p.maternity && !p.resignFrom);
  assert.ok(notYet && done && mat, 'du lieu mau co du ba nhom o giai doan Tu danh gia');
  assert.equal(Y.managerRosterRank('lm', notYet), 0);
  assert.equal(Y.managerRosterRank('lm', done), 1);
  assert.equal(Y.managerRosterRank('lm', mat), 2);
  // Thiếu mục tiêu lúc còn Tự đánh giá chưa phải `Không đánh giá` (§5, §27.1)
  const missing = selfPhase.find(p => p.eligibility.reason === 'missing-goal' && !p.maternity);
  assert.ok(missing);
  assert.equal(Y.status(missing, 'vi').key, 'need-self');
  // `Không đánh giá` (p.stopped) luôn ở cuối cùng
  const stopped = Y.profile('e2', Y.addDays(Y.step('lm').to, 1));
  assert.equal(Y.status(stopped, 'vi').key, 'stopped');
  assert.equal(Y.managerRosterRank('lm', stopped), 40);

  // Giai đoạn QLTT (chốt 02/10/2026): thai sản, nộp bổ sung, bình thường, có LWD, rồi đã xong, cuối là Không đánh giá
  assert.equal(Y.managerStage('2027-01-29'), 'lm');
  assert.equal(rank('lm', 'e4', '2027-01-22'), 0, 'thai san cho QLTT');
  assert.equal(rank('lm', 'y12', '2027-01-29'), 1, 'nop bo sung cho QLTT');
  assert.equal(rank('lm', 'e1', '2027-01-25'), 2, 'ho so cho QLTT thong thuong');
  assert.equal(rank('lm', 'y6', '2027-01-29'), 3, 'cho QLTT, co LWD');
  // Hồ sơ còn trong cửa sổ nộp bổ sung: chưa tới lượt QLTT nên đứng sau nhóm cần chấm, trước nhóm đã xong
  assert.equal(Y.status(Y.profile('e2', '2027-01-25'), 'vi').key, 'late-self');
  assert.equal(rank('lm', 'e2', '2027-01-25'), 20, 'chua tu danh gia khong dung dau');
  assert.equal(rank('lm', 'e10', '2027-01-27'), 30, 'QLTT da gui');
  // LM2 xem lúc kỳ đang ở bước QLTT: không làm được gì, vẫn xếp theo thứ tự của bước QLTT
  assert.equal(rank('lm2', 'e6', '2027-01-29'), 10, 'e6 thai san (05/10/2026): dung dau nhom cho QLTT');

  // Giai đoạn LM2, HOD: nộp bổ sung, bình thường, thai sản, có LWD, rồi đã xong
  assert.equal(Y.managerStage('2027-02-17'), 'lm2');
  assert.equal(rank('lm2', 'y8', '2027-02-17'), 1, 'LM2 dang can cham');
  assert.equal(rank('lm2', 'e11', '2027-02-20'), 30, 'LM2 da luu diem');
  assert.equal(rank('lm', 'y12', '2027-02-17'), 10, 'QLTT xem: cho LM2, nop bo sung');
  assert.equal(rank('lm', 'y8', '2027-02-17'), 11, 'QLTT xem: cho LM2, binh thuong');
  assert.equal(rank('lm', 'e4', '2027-02-17'), 12, 'QLTT xem: cho LM2, thai san');
  // Hồ sơ nộp ở lần nhắc thứ tư vẫn trong timeline QLTT: việc của QLTT
  assert.equal(rank('lm', 'y16', '2027-02-04'), 1);
  assert.equal(Y.managerStage('2027-03-01'), 'hod');
  assert.equal(rank('hod', 'e8', '2027-03-01'), 0, 'HOD: nop bo sung');
  assert.equal(rank('hod', 'e10', '2027-03-01'), 1, 'HOD: binh thuong');
  assert.equal(rank('hod', 'e9', '2027-03-01'), 3, 'HOD: co LWD');
  assert.equal(rank('lm', 'e1', '2027-03-27'), 30, 'da cong bo');

  // Màu trạng thái (E4, chị chốt 16/12/2026): hồng khi chờ đúng vai đang xem, xanh khi đã xong, vàng khi chờ người khác, xám khi không ai phải làm gì
  const tone = (role, id, date) => Y.managerStatusTone(role, Y.profile(id, date));
  assert.equal(tone('lm', 'y12', '2027-01-29'), 'incomplete');
  assert.equal(tone('lm2', 'e6', '2027-01-29'), 'waiting', 'LM2 xem luc dang buoc QLTT: vang');
  assert.equal(tone('lm2', 'y8', '2027-02-17'), 'incomplete', 'buoc LM2: Cho QL cap 2 danh gia la hong');
  assert.equal(tone('lm', 'y8', '2027-02-17'), 'waiting', 'QLTT xem luc buoc LM2: vang');
  // Nhân viên chưa làm (trong hạn hoặc đang được nhắc nộp bổ sung): xám (chị chốt 21/12/2026)
  assert.equal(tone('lm', 'e2', '2027-01-25'), 'pending', 'Chua tu danh gia (nop bo sung): xam');
  assert.equal(tone('lm', notYet.id, '2027-01-12'), 'pending', 'Chua tu danh gia: xam');
  assert.equal(tone('lm', 'e1', '2027-04-06'), 'completed', 'da cong bo');
  // Một nhãn chỉ một màu trong cùng một danh sách (cùng vai, cùng ngày); không nhãn `Chờ` nào xanh hay xám
  const ids = w.PMS_YER_SCENARIOS.map(s => s.emp).filter((x, i, a) => a.indexOf(x) === i);
  ['2027-01-12', '2027-01-25', '2027-02-12', '2027-03-01', '2027-03-12', '2027-04-06'].forEach(d => ['lm', 'lm2', 'hod'].forEach(r => {
    ids.forEach(id => {
      const p = Y.profile(id, d), label = p && Y.status(p, 'vi').label;
      if (!label) return;
      const tn = Y.managerStatusTone(r, p);
      // `Chưa tự đánh giá` là việc của nhân viên: xám (chị chốt 21/12/2026)
      const want = /^Không|^Chưa mở|^Chưa tự đánh giá|^Dừng quy trình/.test(label) ? ['pending'] : / đã |^Đã /.test(label) ? ['completed'] : ['waiting', 'incomplete'];
      assert.ok(want.includes(tn), [d, r, id, label, tn].join(' '));
    });
  }));
});

test('manager edit window matches the edit permission and names the right deadline', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const win = (role, id, date) => Y.managerEditWindow(role, Y.profile(id, date));

  assert.deepEqual({ ...win('lm', 'e13', '2027-01-15') }, { from: '2027-01-19', to: '2027-02-08', state: 'future' });
  assert.equal(win('lm', 'e10', '2027-01-27').state, 'open');
  assert.equal(win('lm', 'e10', '2027-02-12').state, 'closed');
  // Hồ sơ nộp bổ sung dùng chung hạn QLTT (chốt lại 02/10/2026)
  const late = win('lm', 'y12', '2027-02-08');
  assert.equal(late.to, '2027-02-08');
  assert.equal(late.state, 'open');
  assert.equal(win('lm2', 'y8', '2027-02-17').to, '2027-02-22');
  // Quyền sửa và cửa sổ đọc cùng một luật
  for (const [role, id, date] of [['lm', 'e10', '2027-01-27'], ['lm', 'y12', '2027-02-08'], ['lm', 'e10', '2027-02-12'], ['lm2', 'y8', '2027-02-17']]) {
    const p = Y.profile(id, date);
    assert.equal(Y.managerReviewState(role, p).stepOpen, Y.managerEditWindow(role, p).state === 'open', `${role} ${id} ${date}`);
  }
});

test('manager detail shows the edit deadline and reviews from upper management with domains', () => {
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  // Chuẩn bốn ô (chị chốt 04/10/2026): một thẻ Đánh giá toàn diện cho mọi vai, thứ tự NV, QLTT, Quản lý cấp 2, Trưởng đơn vị
  const card = detail.slice(detail.indexOf('function overallCard(p, canEdit)'), detail.indexOf('function visibilityNote()'));
  assert.match(card, /\['lm', 'lm2', 'hod'\]\.forEach/);
  assert.match(card, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.doesNotMatch(detail, /function upperCard\(p\)/);
  // Domain trong ngoặc đơn ở cả bốn ô, kể cả ô nhân viên và ô của vai đang xem (chị chốt 15/12/2026)
  assert.match(detail, /o\.by && o\.by\.login \? '<span class="op-hd-dom">\(' \+ esc\(o\.by\.login\) \+ '\)<\/span>'/);
  assert.match(detail, /owner: L\('nhân viên', 'the employee'\), by: p\.emp,/);
  // Câu nhân viên thấy gì nằm cuối thẻ Đánh giá toàn diện, không thành box riêng (H9, 15/12/2026)
  assert.match(detail, /cols\.join\(''\) \+ '<\/div>' \+ visibilityNote\(\) \+ '<\/div>';/);
  assert.doesNotMatch(detail, /yer-visibility-note/);
  assert.match(detail, /function windowText\(p, canEdit\)/);
  assert.match(detail, /Y\.managerEditWindow\(role\(\), p\)/);
  assert.doesNotMatch(detail, /Y\.fmt\(Y\.step\(role\(\)\)\.to/);
  assert.doesNotMatch(detail, /Ngoài thời gian đánh giá của bạn/);
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  assert.match(manager, /Y\.managerEditWindow\(role\(\), p\)\.to/);
});

test('overdue guidance: information first, then two steps as plain lines, no confirmation (§27.1, 07/10/2026)', () => {
  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const e05 = fs.readFileSync(path.join(root, 'E-05/index.html'), 'utf8');
  const note = employee.slice(employee.indexOf('function lateNoteBlock(p)'), employee.indexOf('/* ═══ RENDER'));
  assert.ok(note.length > 0);
  assert.match(note, /Y\.lateChip\(Y\.lateDays\(p\.now\), r\.round, lg\(\), 'nv'\)/);
  assert.doesNotMatch(note, /\/4/);
  // Mọi box đầu tab dùng chung một kiểu tiêu đề, cỡ chữ, icon ở yer-ui.js (chị góp ý 16/12/2026)
  assert.match(note, /class="yer-box-title"/);
  const boxSrc = ['yer-employee.js', 'yer-manager-detail.js'].map(f => fs.readFileSync(path.join(root, 'assets', f), 'utf8')).join('\n');
  assert.doesNotMatch(boxSrc, /yer-guide-title|yer-late-note-title/);
  assert.equal((boxSrc.match(/class="yer-box-title"/g) || []).length, 11);
  assert.match(employee, /\.yer-note\.yer-late-note\{background:var\(--warn-bg\);border-color:var\(--warn-bd\)/);
  // C6 (chị chốt 16/12/2026): tiêu đề là việc và hạn chót; thiếu mục tiêu tối thiểu mới nhắc bổ sung; box chỉ nhắc ngắn `một lần`; hình thức xử lý ở model
  assert.match(note, /L\('Bạn cần nộp bổ sung Tự đánh giá cuối năm - hạn chót <strong>18:00 ngày '/);
  // Chị chốt 21/12/2026: hình thức xử lý ngay dưới nhãn trễ; bên dưới là việc cần làm, hai dòng trở lên mới có gạch đầu dòng
  assert.match(note, /var late = \[Y\.lateIfNowHtml\(r, lg\(\)\), Y\.lateIfNotHtml\(r, lg\(\)\)\]\.filter\(Boolean\);/);
  // Thiếu mục tiêu: lưu ý chỉ gửi 1 lần gộp vào dòng cuối của missingGoalItems (chị sửa mẫu 21/12/2026)
  assert.match(note, /missing \? missingGoalItems\(p, true\) : \[once\]/);
  assert.match(note, /L\('Bạn chỉ được gửi <strong>1 lần<\/strong>\. Sau khi gửi, bạn không thể chỉnh sửa Tự đánh giá hoặc thu hồi mục tiêu\.'/);
  assert.match(note, /U\.noteList\(todo, 'yer-late-todo'\)/);
  assert.ok(note.indexOf("late.map") < note.indexOf('U.noteList(todo'));
  assert.doesNotMatch(note, /<strong>Lưu ý:<\/strong>/);
  assert.doesNotMatch(note, /Cần làm|hoàn thành và gửi|Cảnh báo/);
  // Không nói thiếu hay đủ bao nhiêu mục tiêu trong bước 1 (chị chốt 07/10/2026)
  assert.doesNotMatch(employee, /lateGoalStatus|có thể bỏ qua bước này/);
  assert.doesNotMatch(employee, /yer-late-ack|Tôi đã đọc, hiểu và xác nhận tiếp tục|yer-late-act-|lateAck/);
  // Khong con file, popup tai len hay mau
  assert.doesNotMatch(employee, /lateUploadBlock|openLateDialog|downloadLateTemplate|lateFileDraft|yer-late-open|yer-late-ack-btn|templates\//);
  assert.doesNotMatch(employee, /Xác nhận và tiếp tục/);
  assert.doesNotMatch(employee, /yer-late-rounds|yer-late-count|yer-late-terms|yer-late-notice/);
  assert.match(employee, /if\(lateOpen\) html \+= lateNoteBlock\(p\);/);
  // Popup gui: ba y cua popup cu, bo y ve file; con muc tieu cho duyet thi noi ro
  const confirm = employee.slice(employee.indexOf('function confirmLateSubmit(p)'), employee.indexOf('function reopenSelf(p)'));
  assert.match(employee, /if\(st\.mode === 'late'\)\{ confirmLateSubmit\(p\); return; \}/);
  // Cùng kiểu popup xác nhận gửi thường; chi tiết chỉ nộp một lần nằm ở đây (chị chốt 16/12/2026)
  assert.match(confirm, /title:L\('Xác nhận nộp bổ sung Tự đánh giá cuối năm'/);
  assert.match(confirm, /Bạn chỉ nộp được <strong>một lần<\/strong>\. Sau khi nộp, bạn <strong>không thể chỉnh sửa Tự đánh giá hoặc thu hồi mục tiêu<\/strong>\./);
  assert.match(confirm, /nộp ở <strong>lần nhắc thứ ' \+ r\.round/);
  assert.match(confirm, /mục tiêu đang chờ Quản lý trực tiếp duyệt/);
  assert.doesNotMatch(confirm, /trong file|đã được thống nhất/);
  assert.match(confirm, /label:L\('Nộp bổ sung','Submit'\), variant:'default'/);
  assert.doesNotMatch(employee, /yer-late-confirm/);
  assert.match(e05, /\.yer-note\.action\{background:var\(--brand-muted\);border-color:var\(--brand-ring\)/);
  assert.match(e05, /\.yer-note\.action>i\{color:var\(--brand\)\}/);
  // Khoi thieu muc tieu khong co nut rieng, lien ket nam trong cau (28/09/2026)
  assert.doesNotMatch(employee, /id="yer-go-goals"/);
  assert.match(employee, /Vui lòng tạo và gửi Quản lý trực tiếp duyệt tại tab <a href="#" class="yer-note-link" data-go-tab="0">Danh sách mục tiêu<\/a>\./);
  assert.match(e05, /\.btn-cta-outline\{background:var\(--z0\);border-color:var\(--brand\);color:var\(--brand\);font-weight:600\}/);
});

test('late completion banner identifies the supplemental file and overdue days', () => {
  const w = loadYer();
  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const banner = employee.slice(employee.indexOf('function submitBanner(p)'), employee.indexOf('function toolbar(p'));

  assert.equal(w.PMSYer.lateDays('2027-01-20'), 2);
  assert.equal(w.PMSYer.lateDays('2027-01-18'), 0);
  assert.match(banner, /Đã hoàn thành bổ sung Tự đánh giá cuối năm/);
  assert.match(banner, /class="yer-late-status"/);
  assert.match(banner, /Y\.lateChip\(daysLate, p\.lateRound && p\.lateRound\.round, lg\(\), 'nv'\)/);
  // Chi hien khi da co hinh thuc ap dung; chi ghi lan nhac thu may, khong ghi tong so lan; chi nhan tu khoa
  assert.match(banner, /var csq = isLateFile && p\.lateRound && p\.lateRound\.consequence\.length/);
  assert.match(banner, /L\('Hình thức xử lý:','Consequence:'\)/);
  assert.match(banner, /lateNowHtml\(p\.lateRound\)/);
  // Khối nhắc lần 3, 4 từng gọi hàm không tồn tại làm trắng cả tab (sửa 05/10/2026)
  assert.doesNotMatch(employee, /consequenceText/);
  assert.doesNotMatch(employee, /Thời gian tạm hoãn: từ|'\/4/);
  // Từ khóa in đậm của hình thức xử lý nằm ở model, dùng chung E-05 và màn Quản lý (04/10/2026)
  assert.match(employee, /return Y\.lateTextHtml\(k, lg\(\)\);/);
  assert.match(employee, /\.yer-note\.yer-late-closed\{background:var\(--warn-bg\);border-color:var\(--warn-bd\)/);
  assert.match(banner, /p\.lateSubmission \? Y\.historyVersions\('nv', p, lg\(\)\)\.length > 1 : p\.selfLog && p\.selfLog\.length/);
  assert.match(employee, /\.yer-late-status\{[^}]*background:var\(--err-bg\);[^}]*color:var\(--err\)/);
  // C3 (chị chốt 15/12/2026): tiêu đề box xanh là đang chờ ai, hạn chót (Y.waitingTitle); bỏ dòng Tiếp theo
  assert.match(banner, /var waiting = Y\.waitingTitle\(p, lg\(\)\);/);
  assert.doesNotMatch(banner, /class="yer-next-step"/);
  // Mốc gửi có giờ (chị góp ý 16/12/2026)
  assert.match(banner, /Y\.doneUntil\(p, lg\(\)\)/);
  // Domain bổ sung cho danh từ đứng trước luôn trong ngoặc đơn (chị chốt 15/12/2026)
  const empSrc = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.doesNotMatch(empSrc, /nx\.login \? '(<span>)? - '/);
  // Thai sản qua bước Tự đánh giá: tiêu đề là tình trạng (domain trong ngoặc ở Y.waitingTitle), dòng thai sản bên dưới (chị chốt 21/12/2026)
  assert.match(empSrc, /var title = after \? esc\(Y\.doneTitle\('nv', p, lg\(\)\) \|\| Y\.waitingTitle\(p, lg\(\)\) \|\| ''\)/);
  assert.match(empSrc, /L\('Bạn nghỉ thai sản, không bắt buộc Tự đánh giá\.'/);
  // Câu chờ ở model, dùng chung E-05 và M-06
});

test('maternity leave stays out of the late-file route', () => {
  const w = loadYer();
  // e4 nghi thai san, chua tu danh gia, dang trong timeline cua Quan ly truc tiep.
  // YER-SPEC 12 va 33: thai san khong bat buoc tu danh gia nen khong bi doi nop file tre.
  const maternity = w.PMSYer.profile('e4', '2027-01-25');
  assert.equal(maternity.maternity, true);
  assert.equal(maternity.self, null);
  assert.equal(maternity.lateWindowOpen, false);
  // Timeline QLTT: thai sản là việc của QLTT (bộ trạng thái 08/10/2026)
  assert.equal(w.PMSYer.status(maternity, 'vi').key, 'wait-lm');

  const source = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(source, /p\.lateWindowOpen && !p\.resigned && !p\.maternity/);
  // Thai sản chỉ vào khối hết hạn khi hồ sơ dừng (QLTT cũng không đánh giá, 18/10/2026)
  assert.match(source, /selfOpen === false && \(!p\.maternity \|\| p\.stopped\)/);
});

test('late submission moves directly to manager review with the goals approved through the normal flow', () => {
  const w = loadYer();
  const submitted = w.PMSYer.profile('y12', '2027-01-29');
  assert.equal(submitted.eligibility.eligible, true);
  // Ban nop bo sung suy tu ngay gui, khong con file (§27.1, 07/10/2026)
  assert.deepEqual({ ...submitted.lateSubmission }, { at: '2027-01-28', time: '16:30' });
  assert.equal(submitted.self.source, undefined);
  assert.equal(submitted.lateRound.round, 3);
  assert.equal(w.PMSYer.reviewGoals(submitted, 'what').length + w.PMSYer.reviewGoals(submitted, 'dev').length, 2);
  assert.ok(submitted.goals.every(g => g.late), 'hai muc tieu gui duyet sau han');
  assert.equal(w.PMSYer.status(submitted, 'vi').key, 'wait-lm');
  assert.equal(w.PMSYer.status(submitted, 'vi').label, 'Chờ QLTT đánh giá');
  // Ban gui sau han khong mo lai duoc
  assert.equal(w.PMSYer.selfAssessmentState(submitted).mode, 'locked');
});

test('employee screen uses the mascot guide and hides the note after submit', () => {
  const source = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(source, /mountMascotGuide\(p\)/);
  // Gui roi thi khong con khoi Luu y; thieu muc tieu thi cac gach dau dong
  // da nam trong chinh khoi canh bao nen cung khong dung box thu hai.
  assert.match(source, /\(p\.self \|\| p\.published \|\| hasWarnNote \|\| lateClosed\) \? '' : noteBlock\(p\)/);
  assert.match(source, /noteList\(p, \{ skipGoalRule: true \}\)/);
  /* Vi tri chot theo YER-SPEC.md §40.5a: khoi canh bao dung TREN hang thao tac,
     khoi Luu y dung DUOI. Vi tri noi len muc do uu tien nen khong duoc doi cho.
     Dai quy trinh da bo (08/10/2026). */
  const iCanhBao = source.indexOf("html += '<div class=\"yer-note action\"");
  const iToolbar = source.indexOf('html += toolbar(p, editable) + submitBanner(p) +');
  assert.ok(iCanhBao > 0 && iToolbar > iCanhBao, 'khoi canh bao phai dung truoc hang thao tac');
  assert.doesNotMatch(source, /stepper\(\)/);
  assert.doesNotMatch(source, /function guideBtn\(/);
  // Mascot là component dùng chung của yer-ui.js, E-05 và M-06 cùng gọi (04/10/2026)
  const ui = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(ui, /body\.pms-tour-open \.yer-mascot-guide/);
  assert.match(ui, /function mascotGuide\(opts\)/);
  assert.match(source, /U\.mascotGuide\(\{/);
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8'), /U\.mascotGuide\(\{/);
  assert.doesNotMatch(source, /Chọn nội dung file mẫu|Choose template content|Mẫu trống|Blank template/);
  // Ban nop bo sung la ban Tu danh gia gui sau han, khong ghi ho so nop file rieng (07/10/2026)
  assert.doesNotMatch(source, /S\.setAct\(s\.emp, 'lateSubmission'|'importedGoals'/);
});

test('the late self assessment has no file route any more (§27.1, 07/10/2026)', () => {
  const source = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.doesNotMatch(source, /lateApprovedGoals|YER-2026-Mau-tu-danh-gia\.xlsx|file-import/);
  const model = fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8');
  assert.doesNotMatch(model, /source !== 'file-import'|p\.lateSubmission\.goals/);
  const data = fs.readFileSync(path.join(root, 'assets/yer-data.js'), 'utf8');
  assert.doesNotMatch(data, /fileName|importedGoals: \{ at/);
});

test('demo controls stay hidden but the Demo pill is always reachable', () => {
  const source = fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8');
  assert.match(source, /get\('demo'\) === '1'/);
  assert.match(source, /toggle\(showDemoOnLoad\)/);
  assert.doesNotMatch(source, /document\.body\.classList\.add\('pms-demo-on'\)/);
  // Thanh an mac dinh, nhung vien Demo o goc phai luon hien de mo lai duoc
  // ma khong can nho phim tat D hay them ?demo=1.
  assert.match(source, /pill\.classList\.toggle\('show', !show\)/);
});

test('manager detail reads imported late goals and keeps review editable', () => {
  const source = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  // Nhãn trễ và hình thức xử lý cùng một vùng ở tầng dưới, đường kẻ nằm trên nhãn (chị chốt 16/12/2026)
  assert.match(source, /return chip \? \[zone\(\[chip, row\]\.filter\(Boolean\)\)\] : \[\];/);
  assert.match(source, /L\('Hình thức xử lý cho nhân viên do không hoàn thành Tự đánh giá:'/);
  assert.match(source, /goals\.push\(stopWarn\(\)\);/);
  assert.match(source, /more: \(p\.self \? \[\] : \[zone\(\[L\('Nhân viên nghỉ thai sản, không bắt buộc Tự đánh giá\. ', '[^']+'\) \+ stopWarn\(\)\]\)\]\)\.concat\(\[guide\]\)/);
  // Không nộp sau 4 lần nhắc, đủ hay thiếu mục tiêu, và thai sản không Tự đánh giá: báo trước là quá hạn mà QLTT không đánh giá thì dừng (theo noti)
  assert.match(source, /function stopWarn\(\) \{\s+\/\/[^\n]*\n\s+return L\('Nếu quá hạn chót mà Quản lý trực tiếp không đánh giá, quy trình Đánh giá cuối năm của nhân viên sẽ dừng và các cấp quản lý không thể tiếp tục đánh giá trên hệ thống\.'/);
  // Banner hai tầng: dòng dài xuống tầng dưới, Lịch sử chỉnh sửa là liên kết sau dòng ngày (chốt 04/10/2026)
  assert.match(source, /function bannerBox\(o\)/);
  // Khung hai tầng dùng chung E-05 và M-06 (05/10/2026)
  assert.match(source, /return window\.PMSUi\.banner\(/);
  const ui = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(ui, /'<div class="yer-sb-more">'/);
  const empSrc = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(empSrc, /return U\.banner\(\{/);
  assert.match(empSrc, /L\('Điểm cuối cùng:','Final rating:'\)/);
  // Icon Lịch sử chỉnh sửa cạnh nút tải, không còn liên kết chữ ở dòng phụ (chị chốt 16/12/2026)
  assert.match(ui, /function historyBtn\(id, label\)/);
  assert.match(empSrc, /U\.historyBtn\('yer-btn-history'/);
  assert.match(source, /U\.historyBtn\('yer-md-history'/);
  assert.doesNotMatch(empSrc + source + ui, /yer-sb-link|yer-edit-due/);
  // Mục tiêu đánh giá đọc qua luật chung của model (Y.reviewGoals), gồm mục tiêu nộp trễ đã duyệt (07/10/2026)
  assert.match(source, /return Y\.reviewGoals\(p, type\);/);
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8'), /return !\(sentAt && g\.approvedAt && cmp\(g\.approvedAt, sentAt\) > 0\);/);
  // Mục tiêu đã qua QLTT duyệt nên không còn câu nhân viên xác nhận mục tiêu trong file
  assert.doesNotMatch(source, /Nhân viên xác nhận các mục tiêu đã được thống nhất/);
  // Khối chờ nộp bổ sung không nói mục tiêu đang chờ QLTT duyệt (chị bỏ 07/10/2026)
  assert.doesNotMatch(source, /' mục tiêu<\/strong> đang chờ ' \+ roleName/);
  // Nguyên văn noti Nộp trễ: quy trình trên hệ thống (chị nhắc 16/12/2026); `trên hệ thống` đưa xuống cuối câu (21/12/2026)
  assert.match(source, /quy trình Đánh giá cuối năm của nhân viên sẽ dừng và các cấp quản lý không thể tiếp tục đánh giá trên hệ thống\./);
  assert.doesNotMatch(source, /L\('quy trình dừng/);
  assert.match(source, /L\('Dừng quy trình đánh giá cuối năm - không có điểm trên hệ thống'/);
  assert.doesNotMatch(source, /vẫn thiếu <strong>|4 lần nhắc và còn thiếu/);
  assert.doesNotMatch(source, /R \+ ' không đánh giá trước hạn chót/);
  // Điểm cao hơn mức tối đa: một dòng ghi chú, không viền, không nền (07/10/2026)
  assert.match(source, /esc\(Y\.ratingCapText\(prof\(\), o\.value, lg\(\)\)\.over\)/);
  assert.doesNotMatch(source, /\.yer-cap-chip\{[^']*border:1px/);
  // Tên mức điểm một màu xanh cho mọi mức; Ý nghĩa thang điểm màu xám (07/10/2026)
  const uiSrc = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(uiSrc, /var TONE = \{ 5: 'lbl-good', 4: 'lbl-good', 3: 'lbl-good', 2: 'lbl-good', 1: 'lbl-good' \};/);
  assert.match(uiSrc, /'\.rt-def\{margin-top:10px;padding:11px 14px 12px;border:1px solid var\(--z200\);border-radius:var\(--rsm\);',\s*'background:var\(--z50\)/);
  assert.doesNotMatch(source, /late file|no file arrives/);
  assert.doesNotMatch(source, /L\('File: '/);
  // Nộp bổ sung nổi bật bằng banner như E-05 (chốt 02/10/2026), không còn là gạch đầu dòng trong khối Lưu ý
  // Một cách dựng cho mọi vai, dòng phụ là bước liền trước (Y.boxStep), không có dòng `[Vai] không đánh giá trước hạn chót` (chị chốt 16/12/2026)
  assert.doesNotMatch(source, /priorBanner|lateBanner\(|selfBanner\(|sentLine/);
  assert.doesNotMatch(source, /Nhân viên <strong>nộp bổ sung<\/strong> Tự đánh giá ngày/);
  assert.match(source, /'<span class="yer-late-status">'/);
  assert.match(source, /Y\.lateDays\(p\.lateSubmission\.at\)/);
  assert.match(source, /'\.yer-late-status\{[^}]*' \+\s*'background:var\(--err-bg\);color:var\(--err\)/);
});

test('manager demo separates roster phases from role-filtered detail scenarios', () => {
  const demo = fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8');
  assert.match(demo, /var MANAGER_ROLES = \['lm', 'lm2', 'hod'\]/);
  assert.match(demo, /var MANAGER_STEPS = \['self', 'lm', 'lm2', 'hod', 'publish'\]/);
  assert.match(demo, /var managerList = onScreen\('M-05\/index\.html'\)/);
  assert.match(demo, /var managerDetail = onScreen\('M-06\/index\.html'\)/);
  // M-06 (chốt lại 04/10/2026): một dropdown cho ba vai, nhóm theo vai và đúng tên bước; mỗi tình huống một giao diện ở một ngày,
  // đánh số liên tục, nút ◀ ▶ và bộ đếm; dòng Cần xem; nút Xem phía Nhân viên; làm lại riêng tình huống đang xem

  assert.match(demo, /id="dm-prev"/);
  assert.match(demo, /id="dm-next"/);
  assert.match(demo, /'<span class="dm-count">'/);
  assert.match(demo, /var scenarioControl = '<label>'/);
  const detailBar = demo.slice(demo.indexOf('Thanh demo của màn chi tiết'), demo.indexOf("goScreen('E-05');"));
  assert.doesNotMatch(detailBar, /dm-role|type="range"/);
  assert.doesNotMatch(detailBar, /data-moment="/);
  assert.match(detailBar, /Cần xem:/);
  assert.match(detailBar, /Xem phía Nhân viên/);
  assert.match(demo, /function optionText\(sc\) \{ return sc\.id \+ ' - \[' \+ \(sc\.screen \|\| DEFAULT_SCREEN\[sc\.role\]\) \+ '\] ' \+ label\(sc\) \+ ' \(' \+ empName\(sc\) \+ '\)'; \}/);
  assert.doesNotMatch(demo, /' — '/);
  assert.match(demo, /Object\.keys\(acts\)\.forEach\(function \(k\) \{ S\.clearAct\(s\.emp, k\); \}\);/);
  // M-05 giữ thanh ngày và giai đoạn
  assert.match(demo, /return !managerScreen \|\| MANAGER_STEPS\.indexOf\(st\.key\) >= 0/);
  assert.match(demo, /Giai đoạn/);
  // Dữ liệu: mọi tình huống M-06 có cần xem; mốc thời gian nằm trong khoảng của thanh demo; pair trỏ đúng tình huống Nhân viên cùng hồ sơ
  const w = loadYer();
  const byId = Object.fromEntries(Array.from(w.PMS_YER_SCENARIOS, x => [x.id, x]));
  for (const sc of w.PMS_YER_SCENARIOS.filter(x => x.screen === 'M-06')) {
    assert.ok(sc.wvi, sc.id);
    assert.equal(sc.moments, undefined, sc.id + ': mỗi tình huống một ngày');
    assert.ok(w.PMS_YER_SUBGROUPS.some(g => g.id === sc.sub), sc.id + ': thuộc một nhóm bước');
    if (sc.pair) { assert.equal(byId[sc.pair].role, 'nv', sc.id); assert.equal(byId[sc.pair].emp, sc.emp, sc.id); }
    // Tên nhóm Trước / Trong / Sau bước luôn khớp với dải quy trình tại ngày của tình huống (sắp lại 04/10/2026)
    if (sc.sub === 'lm-change') continue; // §8.4: một câu chuyện đi qua hai bước
    const phase = /-pre$/.test(sc.sub) ? 'future' : /-post$/.test(sc.sub) ? 'closed' : 'open';
    assert.equal(w.PMSYer.stepState(sc.role, sc.date), phase, sc.id + ' nằm sai nhóm ' + sc.sub);
  }
  // Tình huống mới: QLTT đã gửi trên hồ sơ nộp bổ sung
  const lateDone = w.PMSYer.profile(byId.lm19.emp, byId.lm19.date);
  assert.ok(lateDone.lateSubmission && lateDone.lm && !lateDone.lm.synced);
  // Đủ các trường hợp chị liệt kê (04/10/2026): bốn lần nhắc khi QLTT chờ nộp bổ sung
  for (let r = 1; r <= 4; r++) {
    const sc = byId['lm' + String(8 + r).padStart(2, '0')];
    assert.equal(w.PMSYer.profile(sc.emp, sc.date).lateRound.round, r);
  }
});

test('all manager levels can edit a submitted review while their own timeline remains open', () => {
  const w = loadYer();
  const cases = [
    ['lm18', 'lm', 'e10', '2027-01-27'],
    ['lm2-05', 'lm2', 'e5', '2027-02-20'],
    ['hod03', 'hod', 'e12', '2027-02-27']
  ];
  for (const [scenarioId, role, emp, date] of cases) {
    const scenario = w.PMS_YER_SCENARIOS.find(item => item.id === scenarioId);
    assert.ok(scenario, `${scenarioId} must exist in the demo`);
    assert.equal(scenario.role, role);
    assert.equal(scenario.emp, emp);
    assert.equal(scenario.date, date);
    const profile = w.PMSYer.profile(emp, date);
    assert.equal(w.PMSYer.stepState(role, date), 'open');
    assert.ok(role === 'lm' ? profile.lm : role === 'lm2' ? profile.lm2 : profile.hod);
    const review = w.PMSYer.managerReviewState(role, profile);
    assert.equal(review.submitted, true);
    assert.equal(review.canEdit, true);
    // Màn chi tiết M-06: chỉ QLTT sửa trực tiếp; LM2, HOD chỉ xem và sửa ở danh sách M-05 (chốt 04/10/2026)
    assert.equal(review.canEditDetail, role === 'lm');

    const afterDeadline = w.PMSYer.profile(emp, w.PMSYer.addDays(w.PMSYer.step(role).to, 1));
    assert.equal(w.PMSYer.managerReviewState(role, afterDeadline).canEdit, false);
  }

  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const editable = detail.slice(detail.indexOf('function editable(p)'), detail.indexOf('function toolbar(p'));
  assert.match(editable, /Y\.managerReviewState\(role\(\), p\)\.canEditDetail && \(!mySubmitted\(p\) \|\| isEditing\(p\)\)/);
  assert.match(detail, /return isLm\(\) && myLog\(p\)\.length \?/);
  // Sau khi gửi là chế độ xem; bấm Chỉnh sửa ở banner mới mở lại các ô (chốt 02/10/2026)
  // Nút nền hồng, chỉ có khi đúng vai, đúng timeline; hạn sửa ở tiêu đề (chị chốt 16/12/2026)
  assert.match(detail, /\(canReopen\(p\) \? '<button class="btn btn-default btn-sm" type="button" id="yer-md-edit">/);
  assert.match(detail, /Y\.doneTitle\(role\(\), p, lg\(\)\) \|\| Y\.waitingTitle\(p, lg\(\), role\(\)\)/);
  assert.doesNotMatch(detail, /var editTip/);
  // Bấm Chỉnh sửa thì hỏi xác nhận; đang sửa thì khối màu nhẹ thay banner, có nút Hủy chỉnh sửa (như E-05, 04/10/2026)
  assert.match(detail, /if \(ed\) ed\.addEventListener\('click', function \(\) \{[\s\S]*?confirmReopen\(p\);/);
  assert.match(detail, /if \(mySubmitted\(p\) && isEditing\(p\)\) return editNote\(p\);/);
  assert.match(detail, /L\('Hủy chỉnh sửa', 'Discard changes'\)/);
  assert.match(detail, /delete editingMem\[editKey\(p\)\]; \/\/ lưu xong thì về chế độ xem/);
  // Nhóm nút nổi khi cuộn như E-05 (§49, chốt 02/10/2026)
  assert.match(detail, /'<div class="yer-md-actbar"><div class="cycle-actions yer-mgr-actions">'/);
  assert.match(detail, /actions\.classList\.toggle\('floating', float\);/);
  assert.match(detail, /#yer-mgr-detail-root \.yer-mgr-actions\.floating\{position:fixed;/);
  // Cạnh trái hồng chạy liền cả toolbar (COMPONENTS §15)
  assert.match(fs.readFileSync(path.join(root, 'M-06/index.html'), 'utf8'), /\.editable-panel \.ev-toolbar\{border-bottom:0;padding-bottom:4px;box-shadow:inset 3px 0 0 var\(--brand\),inset 0 -1px 0 var\(--z200\)\}/);
  assert.match(detail, /function submittedDraft\(p\)/);
  assert.match(detail, /loadDraft\(p\)/);
  // Dùng chung chữ `gửi lại` với E-05 (chị duyệt 16/12/2026)
  assert.match(detail, /L\('Gửi lại đánh giá', 'Resubmit review'\)/);
  assert.doesNotMatch(detail, /L\('[^']*[Ll]ưu thay đổi/);
  assert.doesNotMatch(detail, /Trả về cho nhân viên|Return to employee/);
});

test('manager year-end detail follows the mid-year detail structure', () => {
  const page = fs.readFileSync(path.join(root, 'M-06/index.html'), 'utf8');
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');

  assert.match(detail, /function detailNav\(p, canEdit\)/);
  assert.match(detail, /class="manager-detail-nav yer-md-nav"/);
  // Nút Quay lại danh sách nhân viên tạm bỏ ở cả hai tab của M-06 (chị chốt 15/12/2026)
  assert.doesNotMatch(detail, /class="manager-back" id="yer-md-back"/);
  assert.doesNotMatch(page, /<button class="manager-back"/);
  assert.doesNotMatch(page, /<header class="topbar">\s*<a[^>]+>[^<]*<i[^>]*><\/i>Danh sách<\/a>/);
  assert.match(detail, /L\('Thời gian', 'Timeline'\)/);
  assert.match(detail, /style="width:26%"/);
  assert.match(detail, /style="width:36%"/);
  assert.match(detail, /style="width:11%"/);
  assert.match(detail, /function editorToolbar\(\)/);
  assert.match(detail, /if \(readonly\) \{\s*return '<div class="ev-editor-wrap yer-ed-ro"><div class="ev-content"/);
  assert.doesNotMatch(detail, /\.yer-ed-ro \.ev-toolbar/);
  assert.match(detail, /\.yer-ed-ro\{border-color:var\(--z200\);box-shadow:none;background:var\(--z50\)\}/);
  assert.match(page, /class="emp-col"/);
  assert.match(page, /Đánh giá giữa năm<span class="badge tab-active-label" id="tablbl-myr">Đang hoạt động<\/span>/);
  assert.match(detail, /Ngày làm cuối:/);
  assert.match(detail, /class="info-note yer-note-block"/);
  assert.doesNotMatch(detail, /el\('yer-md-myr'\)/);
  assert.match(page, /\.rv-section-hd\{[^}]*border-bottom:1px solid #f3cfe1;background:#fbe4f0\}/);
  assert.match(detail, /lm: \['QLTT đánh giá', 'Line manager review'\]/);
});

test('tour detail keeps a mascot illustration in every step card', () => {
  const source = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(source, /class=\"tg-mascot\"/);
  assert.match(source, /it\.pose \|\| 'think\.png'/);
});

test('mid-year detail lives in M-06: M-05 opens its MYR tab with myrRole, M-02 is gone', () => {
  /* MYR-SPEC §10: vai MYR đi bằng myrRole vì role thuộc luồng YER (yer-demo.js ghi vào phiên). */
  const list = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'M-06/index.html'), 'utf8');
  assert.ok(!fs.existsSync(path.join(root, 'M-02/index.html')));
  assert.match(list, /return '\.\.\/M-06\/index\.html\?'\+params\.toString\(\)/);
  assert.match(list, /myrRole:S\.myrRole,\s*tab:'myr'/);
  assert.doesNotMatch(list, /M-02\/index\.html/);
  assert.match(page, /var role=params\.get\('myrRole'\)\|\|'lm1'/);
  assert.match(page, /var openMyr=params\.get\('tab'\)==='myr'\|\|\(params\.get\('embed'\)==='1'&&params\.get\('tab'\)!=='yer'\)/);
  // Split View cua tab Cuoi nam giu hang nut danh gia trong khung nhung
  assert.match(page, /body\.embedded-detail \.manager-detail-nav\.yer-md-nav\{display:flex!important\}/);
  assert.match(page, /body\.embedded-detail #pms-demo-pill\{display:none!important\}/);
});

test('MYR tab is shown as year-end history only inside a demo-bar use case of the same employee', () => {
  /* MYR-SPEC §2a: MYR và YER dựng ở hai thời điểm khác nhau. */
  const w = loadYer();
  const sc = w.PMS_YER_SCENARIOS[0];
  const session = { emp: sc.emp, role: sc.role, date: sc.date };
  w.PMSStore = { session: () => session, acts: () => ({}) };
  assert.equal(w.PMSYer.myrAsHistory(sc.emp), false);
  session.scenario = sc.id;
  assert.equal(w.PMSYer.myrAsHistory(sc.emp), true);
  assert.equal(w.PMSYer.myrAsHistory('khong-phai-nv-cua-use-case'), false);

  const demo = fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8');
  assert.match(demo, /patch\.scenario = sc\.id/);
  assert.match(demo, /S\.setSession\(\{ emp: sc\.emp, role: sc\.role, date: sc\.date, scenario: sc\.id, from: null \}\)/);
  assert.match(demo, /S\.setSession\(\{ role: e\.target\.value, scenario: null \}\)/);

  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(employee, /var myrHistory = Y\.myrAsHistory\(p\.emp\.id\)/);
  assert.match(employee, /if\(myrHistory\) syncMyrResult\(p, myrDone\)/);
  const page = fs.readFileSync(path.join(root, 'M-06/index.html'), 'utf8');
  assert.match(page, /var myrCompleted=myrHistory&&review\.final!==null/);
  assert.match(page, /if\(viewOnly\|\|myrHistory\)\{/);
});

test('employee may reopen a submitted mid-year self assessment within the timeline', () => {
  const page = fs.readFileSync(path.join(root, 'E-05/index.html'), 'utf8');
  assert.match(page, /id="myr-edit-btn" onclick="myrReopen\(\)"/);
  assert.match(page, /function myrReopen\(\)/);
  assert.doesNotMatch(page, /recall-overlay|không thể chỉnh sửa<\/strong> bản tự đánh giá/);
  // Nhân viên không bao giờ thấy điểm toàn diện của Quản lý trực tiếp
  assert.doesNotMatch(page, /Điểm của QLTT:/);
});

test('mid-year list puts people waiting on my role first and HOD timeline matches across screens', () => {
  const list = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  const e05 = fs.readFileSync(path.join(root, 'E-05/index.html'), 'utf8');
  assert.match(list, /const rank=s=>s\.text===waitingOnMe\?0:s\.tone==='completed'\?2:1;/);
  // MYR-04: HOD 22/07 – 25/07/2026, không trùng bước LM2
  assert.match(list, /22\/07 – 25\/07\/2026/);
  assert.match(e05, /HOD đánh giá<\/div>\s*<div class="step-timeline">22\/07 – 25\/07\/2026<\/div>/);
});

test('late submission: one file only, the manager rates right after it, waits while the window is open (02/10/2026)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  // e8 chưa nộp ở lần nhắc 3: QLTT chờ, có lần nhắc để màn Quản lý báo khối vàng
  const before = Y.profile('e8', '2027-01-27');
  assert.equal(Y.lateWaiting(before).round, 3);
  assert.equal(Y.managerReviewState('lm', before).canEdit, false);
  // Nộp ngày 28/01: QLTT chấm được ngay, không chờ hết thời gian nộp bổ sung
  const after = Y.profile('e8', '2027-01-28');
  assert.equal(Y.lateWaiting(after), null);
  assert.ok(after.lateSubmission);
  assert.equal(Y.managerReviewState('lm', after).canEdit, true);
  // Thiếu mục tiêu, không nộp sau mọi lần nhắc: hết hạn QLTT mới Không đánh giá
  assert.equal(Y.profile('y10', '2027-02-04').stopped, false);
  assert.equal(Y.profile('y10', '2027-02-09').stopped, true);
  // Thai sản không đi luồng nộp trễ
  assert.equal(Y.lateWaiting(Y.profile('e4', '2027-01-22')), null);
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(detail, /if \(Y\.lateWaiting\(p\)\) return waitingBlock\(p, canEdit\);/);
  assert.match(detail, /L\('Đang chờ nhân viên nộp bổ sung Tự đánh giá - hạn chót ' \+ at18\(r\.deadline\)/);
  assert.match(detail, /'<div class="yer-note yer-late-closed yer-late-wait">/);
});

test('an employee with enough goals but no self assessment is still rated by the line manager until the LM deadline', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  // e2 đủ mục tiêu, không tự đánh giá, QLTT chưa chấm (YER-SPEC §6)
  // Còn trong thời gian nộp bổ sung: QLTT chờ, chưa chấm được (chốt 02/10/2026)
  const waiting = Y.profile('e2', '2027-01-30');
  assert.equal(waiting.stopped, false);
  assert.ok(Y.lateWaiting(waiting));
  assert.equal(Y.managerReviewState('lm', waiting).canEdit, false);
  // Hết các lần nhắc mà không nộp: QLTT chấm tới hết hạn QLTT
  const lastDay = Y.profile('e2', Y.step('lm').to);
  assert.equal(lastDay.eligibility.eligible, true);
  assert.equal(lastDay.self, null);
  assert.equal(Y.lateWaiting(lastDay), null);
  assert.equal(Y.managerReviewState('lm', lastDay).canEdit, true);
  assert.equal(Y.managerReviewState('lm', lastDay).pending, true, 'viec cua QLTT');
  // Hết bốn lần nhắc mà vẫn trong timeline QLTT: QLTT vẫn chấm được, chưa phải Không đánh giá
  const afterLate = Y.profile('e2', Y.addDays(Y.lateSubmissionDeadline(), 1));
  assert.equal(afterLate.stopped, false);
  assert.equal(Y.managerReviewState('lm', afterLate).canEdit, true);
  const afterLm = Y.profile('e2', Y.addDays(Y.step('lm').to, 1));
  assert.equal(afterLm.stopped, true);
  assert.equal(Y.status(afterLm, 'vi').key, 'stopped');

  const employee = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.doesNotMatch(employee, /Bạn không có kết quả Đánh giá giữa năm/);
  assert.match(employee, /L\('Bạn không nộp bổ sung Tự đánh giá sau 4 lần nhắc'/);
  assert.match(employee, /title = esc\(Y\.doneTitle\('nv', p, lg\(\)\) \|\| Y\.waitingTitle\(p, lg\(\)\) \|\| ''\);/);
  assert.match(employee, /Nếu quá hạn chót trên mà Quản lý trực tiếp chưa đánh giá, quy trình Đánh giá cuối năm của bạn sẽ dừng trên hệ thống\./);
  assert.match(employee, /if\(lateClosed && !hasWarnNote\)\{/);
});

test('the return-for-edit flow is gone: each role only edits its own review inside its own timeline', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const date = '2027-02-12';
  const emp = w.PMS_EMPLOYEES.map(e => Y.profile(e.id, date)).find(p => p && p.lm && !p.lm.synced && !p.lm2);
  assert.ok(emp, 'need a profile waiting for LM2');
  // Du lieu cu con ban ghi tra ve cung khong mo lai quyen sua cua QLTT (chot 30/09/2026)
  w.PMSStore.acts = id => id === emp.id ? { returned: { at: date, reason: 'x' } } : {};
  const p = Y.profile(emp.id, date);
  assert.equal(p.returned, undefined);
  assert.equal(Y.status(p, 'vi').key, 'wait-lm2');
  assert.equal(Y.managerReviewState('lm', p).canEdit, false);

  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const model = fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8');
  assert.doesNotMatch(detail, /returnedBlock|returnForEdit|yer-md-return|Trả về cho QLTT/);
  assert.doesNotMatch(model, /returned/);
});

test('manager detail keeps the timeline, empty goal groups, goal popups and the shared tab label', () => {
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'M-06/index.html'), 'utf8');
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');

  // §40.2: dải quy trình đã bỏ (08/10/2026); nút Quy trình của màn chi tiết có domain ở bước Tự đánh giá
  assert.doesNotMatch(detail, /id="yer-md-steps"/);
  assert.match(detail, /domain: person \? person\.login : ''/);
  // §40.5d: nhóm trống vẫn giữ khối
  assert.doesNotMatch(detail, /if \(type !== 'how' && !list\.length\) return '';/);
  assert.match(detail, /function emptyRow\(type, p\)/);
  // §13.1, §13.2: dòng mang data-* và popup ghi ai đánh giá hoàn thành
  assert.match(detail, /data-name="' \+ esc\(r\.name\)/);
  // Dòng mang data-done-* như E-05, bảng Cuối năm mở #dlg-detail bằng openDetailFromRow (chốt 04/10/2026)
  assert.match(detail, /data-done-self-score="/);
  assert.match(detail, /data-done-mgr-by="/);
  assert.match(page, /function openDetailFromRow\(tr\)/);
  assert.match(page, /if \(tr\.closest\('#yer-mgr-detail-root'\)\) \{ openDetailFromRow\(tr\); return; \}/);
  assert.match(page, /#dlg-detail\.from-review \.ev-steps\{display:none\}/);
  assert.match(detail, /window\.bindReviewGoalRows\(el\('yer-mgr-detail-root'\)\)/);
  assert.match(page, /window\.bindReviewGoalRows = bindReviewGoalRows;/);
  assert.doesNotMatch(page, /gd-done-wrap/);
  // §39.1: QLTT không bị đòi điểm mục tiêu đã khóa, phải có nhận xét toàn diện
  // Popup thiếu thông tin gom theo khối như E-05, ô thiếu viền đỏ (chốt 04/10/2026)
  assert.match(detail, /if \(\(p\.completedGoals \|\| \{\}\)\[g\.id\]\) return;/);
  assert.match(detail, /var opCmt = isLm\(\) && !\(\(draft\.overall \|\| \{\}\)\.comment \|\| ''\)\.trim\(\);/);
  // Popup chỉ nói thiếu điểm hay nhận xét của khối nào, không liệt kê tên mục tiêu (chị chốt 17/12/2026)
  assert.match(detail, /html: U\.missingHtml\(groups, /);
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8'), /html: U\.missingHtml\(groups, /);
  assert.doesNotMatch(detail, /điểm mục tiêu '/);
  assert.match(detail, /className: 'yer-miss-dialog'/);
  assert.match(detail, /function markMissing\(groups\)/);
  // Lịch sử chỉnh sửa trong banner cho cả ba vai, QLTT có lmLog
  assert.match(detail, /U\.historyBtn\('yer-md-history'/);
  assert.match(detail, /S\.setAct\(S\.session\(\)\.emp, 'lmLog'/);
  // §41.5: tên kỳ tiếng Việt
  assert.doesNotMatch(detail, /Không có kết quả Mid-Year/);
  // §18.4: M-05 và M-06 cùng một luật nhãn tab với E-05
  assert.match(detail, /Y\.cycleTabLabel\(/);
  assert.match(manager, /Y\.cycleTabLabel\(/);
});

test('late submission has four reminders three working days apart, counted in working days', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const rounds = Array.from(Y.lateRounds(), r => [r.round, r.remindAt, r.deadline]);
  assert.deepEqual(rounds.map(r => Array.from(r)), [
    [1, '2027-01-19', '2027-01-21'],
    [2, '2027-01-22', '2027-01-26'],
    [3, '2027-01-27', '2027-01-29'],
    [4, '2027-02-01', '2027-02-03']
  ]);
  // Khong tinh thu 7, chu nhat va ngay le
  assert.equal(Y.isWorkingDay('2027-01-23'), false);
  assert.equal(Y.isWorkingDay('2027-02-08'), false, 'ngay le trong PMS_YER_HOLIDAYS');
  assert.equal(Y.lateDays('2027-01-22'), 4);
  assert.equal(Y.lateDays('2027-01-25'), 5);
  assert.equal(Y.lateRound('2027-01-24').round, 2, 'cuoi tuan thuoc lan nhac dang mo');
  assert.equal(Y.lateRound('2027-02-04'), null);
  // Hinh thuc xu ly theo lan nop; lan 4 khong con gioi han diem 3 (28/09/2026)
  assert.deepEqual(Array.from(Y.lateRounds()[0].consequence), []);
  assert.deepEqual(Array.from(Y.lateRounds()[2].consequence), ['cap3']);
  assert.deepEqual(Array.from(Y.lateRounds()[3].consequence), ['bonus']);
  assert.equal(Y.lateRounds()[3].next, 'discipline');
  assert.match(Y.lateText('cap3', 'vi'), /tối đa là 3/);
  // Câu chuẩn theo file noti Nộp trễ Tự đánh giá (YER), chị chốt 15/12/2026
  assert.equal(Y.lateText('cap3', 'vi'), 'Giới hạn điểm đánh giá toàn diện tối đa là 3.');
  assert.equal(Y.lateText('cap3', 'en'), 'Maximum overall performance rating is 3.');
  assert.equal(Y.lateText('bonus', 'vi'), 'Có thể áp dụng hình thức cắt giảm một phần tiền thưởng và tạm hoãn thăng chức, tăng lương trong 6 tháng tiếp theo, tính từ thời điểm nhắc nhở thứ tư. Việc áp dụng cụ thể do HOD phối hợp với Head of HR đề xuất, CEO hoặc người được ủy quyền phê duyệt.');
  assert.match(Y.lateText('bonus', 'en'), /^Partial reduction of bonus and deferment of promotion and salary increase for the next 6 months\. The deferment period is calculated from the fourth reminder\./);
  assert.equal(Y.lateText('discipline', 'vi'), 'Công ty có thể đánh giá và áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động.');
  assert.equal(Y.lateText('discipline', 'en'), 'The Company may evaluate and apply appropriate disciplinary measures according to the labor regulations.');
  assert.equal(Y.lateText('policy', 'vi'), '');
  // C6 (chị chốt 16/12/2026): hình thức xử lý ghi đủ nguyên văn; lần nhắc chưa áp dụng thì không có dòng; không ghi ngày giờ của lần nhắc sau
  const strip = h => h.replace(/<[^>]+>/g, '');
  const R = Y.lateRounds();
  assert.deepEqual(Array.from(R, r => strip(Y.lateIfNowHtml(r, 'vi'))), ['', '', 'Nếu nộp ở lần nhắc này: ' + Y.lateText('cap3', 'vi'), 'Nếu nộp ở lần nhắc này: ' + Y.lateText('bonus', 'vi')]);
  assert.deepEqual(Array.from(R, r => strip(Y.lateIfNotHtml(r, 'vi'))), ['',
    'Nếu không nộp, chuyển sang lần nhắc thứ 3: ' + Y.lateText('cap3', 'vi'), 'Nếu không nộp, chuyển sang lần nhắc thứ 4: ' + Y.lateText('bonus', 'vi'),
    'Nếu không nộp: Hệ thống sẽ không nhận bản nộp bổ sung và Công ty có thể đánh giá, áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động.']);
  // Nhãn luôn nói rõ ai trễ (chị chốt 16/12/2026)
  assert.equal(Y.lateChip(7, 3, 'vi'), 'NV trễ hạn 7 ngày làm việc - lần nhắc thứ 3');
  assert.equal(Y.lateChip(7, 3, 'vi', 'nv'), 'Bạn trễ hạn 7 ngày làm việc - lần nhắc thứ 3');
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8'), /Head of Department|có thể sẽ|biện pháp xử lý tiếp theo/);

  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.doesNotMatch(emp, /lateInfoBlock/);
  assert.match(emp, /var isLateFile = !!p\.lateSubmission;/);
  // Khong con buoc xac nhan da doc (chot lai 07/10/2026)
  assert.doesNotMatch(emp, /lateAck/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8'), /lateAck/);
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8'), /var FRESH_KEYS = \['self', 'selfDraft', 'selfEditing', 'selfLog', 'goalEvents'\];/);
  const detail = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(detail, /Y\.lateChip\(Y\.lateDays\(p\.lateSubmission\.at\), p\.lateRound && p\.lateRound\.round, lg\(\)\)/);
});

test('employee sees upper-management comments but never their ratings', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const block = emp.slice(emp.indexOf('function upperCommentsCard(p)'), emp.indexOf('function afterRender(p)'));
  assert.ok(block.length > 0);
  assert.match(block, /if\(!rows\.length\) return '';/);
  assert.match(block, /p\.lm2\.comment/);
  assert.match(block, /p\.hod\.comment/);
  assert.doesNotMatch(block, /\.score/);
  assert.match(emp, /overallCard\(p, editable\) \+ upperCommentsCard\(p\)/);
});

test('edit history groups entries by submission and names the version in force', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  // Nhãn bản đang có hiệu lực ở khối dùng chung; không còn ô xanh tóm tắt lặp lại lần mới nhất (H1, 16/12/2026)
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8'), /T\('Đang được ghi nhận', 'Current'\)/);
  assert.doesNotMatch(emp, /Bản đang được ghi nhận: <strong>/);
  // C5 (chị chốt 15/12/2026): tiêu đề popup là thông tin, nút Hủy; ba ý hạn sửa, QLTT thấy bản nào, không noti khi gửi lại
  assert.match(emp, /title: L\('Chỉnh sửa Tự đánh giá đã gửi','Edit your submitted self assessment'\)/);
  assert.match(emp, /L\('Khi bạn gửi lại, Quản lý trực tiếp không nhận thông báo, chỉ thấy bản mới khi mở hồ sơ của bạn\.'/);
  assert.doesNotMatch(emp, /sẽ bị bỏ\. Bản đã gửi/);
  assert.match(emp, /L\('Bạn đang chỉnh sửa Tự đánh giá - gửi lại trước <strong>18:00 ngày '/);
  assert.doesNotMatch(emp, /Phạm vi chỉnh sửa:/);
  assert.match(emp, /\(st\.mode === 'editing' \? '<button class="btn btn-outline btn-sm" id="yer-btn-cancel-edit">/);
  const mdC5 = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(mdC5, /\(submitted && isEditing\(p\) \? '<button class="btn btn-outline btn-sm" type="button" id="yer-md-cancel-edit">/);
  assert.doesNotMatch(mdC5, /label: L\('Để sau', 'Later'\)/);
  // C7 (chị chốt 16/12/2026)
  assert.match(emp, /L\('Bạn đang nghỉ thai sản - không bắt buộc Tự đánh giá'/);
  assert.match(emp, /L\('Bạn vẫn có thể Tự đánh giá tới <strong>18:00 ngày '/);
  // Lịch sử chỉnh sửa (H1, chị chốt 16/12/2026): một khối dùng chung cho bốn vai, mỗi lần gửi thu gọn được, hai nhóm Điểm đã sửa và Nhận xét đã sửa, tên dài tối đa 2 dòng
  const uiH = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  const hist = uiH.slice(uiH.indexOf('function historyHtml(who, p)'), uiH.indexOf('function histSync(box)'));
  assert.match(hist, /<details class="yer-hist"/);
  assert.match(hist, /T\('Điểm đã sửa', 'Ratings changed'\)[\s\S]*T\('Nhận xét đã sửa', 'Comments changed'\)[\s\S]*T\('Trước', 'Before'\)[\s\S]*T\('Sau', 'After'\)/);
  assert.match(uiH, /\.yer-hist-nm\{[^}]*-webkit-line-clamp:2/);
  assert.doesNotMatch(uiH, /yer-hist-tbl/);
  assert.doesNotMatch(uiH, /Mở rộng tất cả|data-hist-all/);
  assert.match(emp, /U\.historyHtml\('nv', p\)/);
  assert.match(mdC5, /U\.historyHtml\(role\(\), p\)/);
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8'), /U\.historyHtml\(role\(\), p\)/);
  assert.doesNotMatch(emp + mdC5, /Bạn mở bản này để chỉnh sửa|: sửa '|yer-log-sum/);
});

test('submit dialogs list items as bullets, outline missing fields and offer PDF or Excel download', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  // Thieu thong tin: tieu de moi, moi khoi mot gach dau dong, dong popup thi to vien do
  assert.match(emp, /L\('Bạn chưa thể gửi Tự đánh giá vì thiếu thông tin'/);
  assert.match(emp, /L\('Bạn vui lòng bổ sung:'/);
  assert.match(emp, /buttons: \[\{ label:L\('Đã hiểu','Got it'\), variant:'default', act:mark \}\],\s+onDismiss: mark/);
  assert.match(emp, /#yer-root \[data-rt\]\.yer-miss select\{border-color:var\(--err\)/);
  assert.match(emp, /#yer-root \.ev-editor-wrap\.yer-miss\{border-color:var\(--err\)/);
  assert.doesNotMatch(emp, /Vui lòng bổ sung thông tin/);
  // Xac nhan gui: tieu de moi, hai gach dau dong, han in dam; gui xong cuon toi banner xanh
  assert.match(emp, /L\('Xác nhận gửi Tự đánh giá cuối năm'/);
  assert.match(emp, /L\('Bản Tự đánh giá sẽ được chuyển tới Quản lý trực tiếp\.'/);
  assert.match(emp, /Bạn có thể chỉnh sửa tới <strong>18:00 ngày ' \+ deadline \+ '<\/strong>\./);
  assert.match(emp, /Bản Tự đánh giá này sẽ thay bản đã gửi ' \+ sentAtText\(p\)/);
  assert.match(emp, /querySelector\('#yer-root \.submit-banner'\);\s+if\(banner\) banner\.scrollIntoView/);
  // Nut tai xuong dung kieu .download-menu cua E-05, chon PDF hoac Excel
  assert.match(emp, /class="download-menu yer-dl-menu"/);
  assert.match(emp, /data-yer-dl="pdf"/);
  assert.match(emp, /data-yer-dl="xlsx"/);
  assert.doesNotMatch(emp, /id="yer-pdf"/);
});

test('status follows the timeline: done inside the own window, waiting for the next role once it opens (08/10/2026)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const st = (id, d) => Y.status(Y.profile(id, d), 'vi');
  assert.equal(Y.cyclePhase('2027-01-04'), 'not-open');
  assert.equal(Y.cyclePhase('2027-03-12'), 'hr');
  // e1: gửi Tự đánh giá 12/01 -> NV đã tự đánh giá tới hết 18/01, sang 19/01 mới Chờ QLTT
  assert.equal(st('e1', '2027-01-12').label, 'NV đã tự đánh giá');
  assert.equal(st('e1', '2027-01-12').editUntil, '2027-01-18');
  assert.equal(st('e1', '2027-01-20').label, 'Chờ QLTT đánh giá');
  assert.equal(st('e1', '2027-02-05').label, 'QLTT đã đánh giá');
  assert.equal(st('e1', '2027-02-12').label, 'Chờ QL cấp 2 đánh giá');
  assert.equal(st('e1', '2027-02-25').label, 'Chờ HOD đánh giá');
  assert.equal(st('e1', '2027-03-12').label, 'Chờ công bố kết quả');
  assert.equal(st('e1', '2027-04-07').label, 'Đã công bố kết quả');
  // Chưa gửi trong hạn, quá hạn trong 4 lần nhắc, hết hạn thiếu mục tiêu
  assert.equal(st('y9', '2027-01-12').label, 'Chưa tự đánh giá');
  assert.equal(st('y10', '2027-01-22').label, 'Chưa tự đánh giá');
  assert.equal(st('y10', '2027-02-05').label, 'Chờ QLTT đánh giá');
  assert.equal(st('y10', '2027-02-09').label, 'Dừng quy trình');
  // Thai sản trong timeline Tự đánh giá
  assert.equal(st('y2', '2027-01-12').label, 'Không bắt buộc Tự đánh giá');
  // Hết timeline HOD mà HOD không chấm: Chờ công bố kết quả, ô điểm HOD để `—`, không tag (chị chốt 15/12/2026)
  const noHod = st('e10', '2027-03-12');
  assert.equal(noHod.key, 'wait-publish');
  assert.equal(noHod.noHod, undefined);
  // Không còn nhãn hiển thị cho Ngoài kỳ đánh giá, Đã nghỉ việc. `Không đánh giá` nay là nhãn của hồ sơ dừng (p.stopped, 08/10/2026)
  const model = fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8');
  assert.doesNotMatch(model, /'Ngoài kỳ đánh giá'|'Chờ tải điểm cuối cùng'|'Nghỉ thai sản - không yêu cầu tự đánh giá'/);
  // Thanh demo M-05: dòng đếm trạng thái ở ngày đang chọn; không có nút mốc HR (chị bỏ 08/10/2026, kéo thanh ngày để xem)
  const demo = fs.readFileSync(path.join(root, 'assets/yer-demo.js'), 'utf8');
  assert.doesNotMatch(demo, /HR duyệt kết quả/);
  assert.match(demo, /'Trạng thái ở ngày này:'/);
});

/* Góp ý 18/10/2026: dòng Tiếp theo của Nhân viên đi theo từng bước tới khi công bố, chung cho hồ sơ đúng hạn và nộp bổ sung;
   ca thai sản không tự đánh giá có tình huống riêng; điểm hệ thống tự lấy vượt mức được gọi đúng là điểm hệ thống. */
test('employee next step follows the process until publication', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const next = (emp, date) => { const n = Y.nextStep(Y.profile(emp, date), 'vi'); return n ? n.key : null; };
  assert.equal(next('e10', '2027-01-14'), 'lm');      // đã gửi, còn trong timeline Tự đánh giá
  assert.equal(next('e1', '2027-01-22'), 'lm');       // bước QLTT, QLTT chưa gửi
  assert.equal(next('e10', '2027-01-27'), 'lm2');     // QLTT đã gửi trong timeline của mình
  assert.equal(next('e1', '2027-02-20'), 'hod');      // QL cấp 2 đã đánh giá
  assert.equal(next('e1', '2027-03-03'), 'publish');  // HOD đã đánh giá
  assert.equal(next('e1', '2027-04-06'), null);       // đã công bố
  assert.equal(next('y9', '2027-01-22'), 'lm');       // nộp bổ sung, chờ QLTT
  assert.equal(next('y10', '2027-02-05'), 'lm');      // thiếu mục tiêu: QLTT còn duyệt và đánh giá tới hết hạn
  assert.equal(next('y10', '2027-02-09'), null);      // dừng quy trình: khối vàng nói thay
  assert.equal(Y.nextStep(Y.profile('e1', '2027-01-22'), 'vi').label, 'Chờ QLTT đánh giá');
});

test('maternity leave without a self assessment has its own employee and manager scenarios', () => {
  const w = loadYer();
  const byId = Object.fromEntries(Array.from(w.PMS_YER_SCENARIOS, x => [x.id, x]));
  assert.equal(byId.lm28.pair, 'nv26');
  const p = w.PMSYer.profile(byId.nv26.emp, byId.nv26.date);
  assert.ok(p.maternity && !p.self && p.eligibility.reason !== 'missing-goal');
  assert.equal(w.PMSYer.stepState('self', byId.nv26.date), 'closed');
  assert.equal(w.PMSYer.nextStep(p, 'vi').key, 'lm');
});

test('employee screen copy agreed on 18/10/2026', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const md = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  // Hạn sửa nằm ở dòng dưới tiêu đề box (Y.doneUntil, chị chốt 16/12/2026)
  assert.doesNotMatch(emp, /Bạn có thể chỉnh sửa tới hết <strong>18:00 ngày /);
  assert.match(emp, /\(st\.canReopen \? '<button class="btn btn-default btn-sm" type="button" id="yer-btn-edit">/);
  assert.doesNotMatch(emp, /chỉnh sửa tới hết ngày <strong>/);
  assert.doesNotMatch(emp, /Việc không tuân thủ tiến độ này/);
  assert.match(emp, /!lateClosed && !matAfter/);
  // Câu `Điểm hệ thống tự lấy (HR system)…` bỏ cùng việc tự đồng bộ điểm (chị chốt 15/12/2026, §6)
  assert.doesNotMatch(md, /HR system/);
});

/* Chị chốt 15/12/2026 (§6): bỏ tự đồng bộ điểm khi quá hạn; cấp nào không đánh giá thì cột đó trống và hồ sơ vẫn đi tiếp nếu
   NV hoặc QLTT có điểm. Ngoại lệ: QLTT là QL cấp 2 thì hết hạn QLTT điểm tự chép sang cột QL cấp 2 (không nhãn), báo ở popup gửi. */
test('no score sync after deadlines, except a line manager who is also the second-level manager', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  // e14: NV tự đánh giá, QLTT không chấm -> cột QLTT trống (`—`, không tag), đi tiếp
  const e14 = Y.profile('e14', '2027-02-12');
  assert.equal(e14.lm, null);
  assert.equal(e14.stopped, false);
  // QL cấp 2 vẫn tự chấm được khi QLTT trống
  assert.equal(Y.managerReviewState('lm2', e14).canEdit, true);
  // e15: QL cấp 2 không chấm -> cột QL cấp 2 trống sau hạn
  const e15 = Y.profile('e15', '2027-02-27');
  assert.equal(e15.lm2, null);
  // y17: QLTT = QL cấp 2. Chỉ điền khi bắt đầu timeline QL cấp 2 (09/02); không nhận xét, sửa được trong timeline QL cấp 2
  const before = Y.profile('y17', '2027-02-05');
  assert.equal(before.sameLm2, true);
  assert.equal(before.lm2, null);
  assert.equal(Y.profile('y17', '2027-02-08').lm2, null);
  assert.equal(Y.profile('y17', '2027-02-09').lm2.score, 4);
  const after = Y.profile('y17', '2027-02-12');
  assert.equal(after.lm2.score, 4);
  assert.equal(after.lm2.copied, true);
  assert.equal(after.lm2.comment, '');
  assert.equal(after.lm2Log.length, 0);
  assert.equal(Y.managerReviewState('lm2', after).canEdit, true);
  // Không có hồ sơ nào còn cờ synced
  ['e14', 'e15', 'e16', 'y12', 'e6'].forEach((id) => {
    const p = Y.profile(id, '2027-03-12');
    assert.ok(!(p.lm && p.lm.synced) && !(p.lm2 && p.lm2.synced), id);
  });
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  const md = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const ai = fs.readFileSync(path.join(root, 'assets/yer-ai.js'), 'utf8');
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  [manager, md, ai, emp].forEach((src) => assert.doesNotMatch(src, /\.synced|HR system/));
  // Ô không có điểm chỉ để `—`, không tag nào (chị chốt 15/12/2026)
  assert.doesNotMatch(manager, /Không có điểm (QLTT|QL cấp 2|HOD)/);
  // Đồng thuận điểm cấp trước: tick được dòng cấp trước trống, popup tách nhóm không đồng thuận được
  assert.match(manager, /function canTick\(p\)/);
  assert.match(manager, /L\(o\.prevName \+ ' chưa có điểm cho ' \+ \(o\.noPrev\.length === 1 \? 'nhân viên này' : 'các nhân viên này'\) \+ '\. Bạn cần tự chọn điểm trên danh sách\.'/);
  // Báo ở popup gửi của QLTT, không ở khối Lưu ý
  assert.match(md, /isLm\(\) && p\.sameLm2/);
  // Câu viết lại 21/12/2026: nói với người bấm, không ghi ngày giờ (popup đã có hạn sửa của QLTT)
  assert.match(md, /L\('Bạn cũng là QL cấp 2 của nhân viên này'/);
  assert.match(md, /Sau hạn chót của Quản lý trực tiếp, điểm toàn diện bạn gửi ở bước này cũng được dùng làm điểm của bạn ở vai trò QL cấp 2\. Đến bước QL cấp 2, bạn có thể giữ nguyên hoặc sửa điểm này\./);
  assert.match(uiS0(), /abbrLmAfterFirst\(opts\.html\)/);
  // Popup xác nhận rộng 520px, cụm `18:00 ngày …` không bị ngắt dòng (chị chốt 21/12/2026)
  const uiS = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(uiS, /\.pms-dlg\.yer-confirm-dlg\{width:min\(520px,calc\(100vw - 32px\)\);max-width:none\}/);
  assert.match(uiS, /function keepDates\(el\)/);
  assert.match(md, /className: 'yer-confirm-dlg',\n      title: updating/);
  assert.match(md, /U\.keepDates\(root\);/);
  assert.doesNotMatch(md, /QLTT cũng là QL cấp 2: khi bắt đầu thời gian QL cấp 2 đánh giá/);
  // Nhãn chọn vai ở danh sách M-05 tab Cuối năm (góp ý 21/12/2026)
  assert.match(manager, /L\('Chọn vai trò:', 'Choose role:'\)/);
  // Popup ghi điểm hàng loạt: 3 vùng, không còn ô tick (chị duyệt 21/12/2026)
  assert.match(manager, /function zonesHtml\(o\)/);
  assert.doesNotMatch(manager, /lockUntilAck|yer-approve-cap-ack|yer-upload-cap-ack|yer-calib-cap-ack/);
  // Dấu cảnh báo vượt mức ở cột Nhân viên, không ở ô điểm
  assert.match(manager, /esc\(Y\.lateTagText\(p, lg\(\)\)\) \+ '<\/span>' \+ capFlag\(p\)/);
  // Tag `Nộp trễ n ngày` (ngày làm việc) và tooltip (chị chốt 15/12/2026, H5)
  const pv = Y.profile('e7', '2027-02-10');
  assert.equal(Y.lateTagText(pv, 'vi'), 'Nộp trễ 8 ngày');
  assert.equal(Y.lateTagTip(pv, 'vi'), 'Nhân viên hoàn thành Tự đánh giá trễ hạn 8 ngày làm việc (nộp bổ sung ở lần nhắc thứ 3).');
  assert.doesNotMatch(manager, /function scoreCell\(value, p\)/);
});

/* Chị chốt 18/10/2026: thai sản không tự đánh giá mà QLTT cũng không đánh giá tới hết hạn thì dừng như F3, không hình thức xử lý;
   hồ sơ không tự đánh giá đã công bố vẫn có banner Đã công bố. */
test('maternity profile without any rating stops, and published profiles always get the published banner', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const p = Y.profile('y2', '2027-02-09');
  assert.ok(p.maternity && !p.self && !p.lm && p.stopped);
  assert.equal(Y.nextStep(p, 'vi'), null);
  assert.equal(Y.status(p, 'vi').label, 'Dừng quy trình');
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(emp, /\(!p\.maternity \|\| p\.stopped\)/);
  // Thai sản không có hình thức xử lý
  assert.match(emp, /'Hình thức xử lý do bạn không hoàn thành Tự đánh giá:'/);
  assert.match(emp, /if\(\(!p\.self && !p\.published\) \|\| p\.selfEditing\) return '';/);
  assert.match(emp, /if\(p\.published\)\{ lateClosed = false; hasWarnNote = false; \}/);
});

// Chị chốt 19/10/2026: Box Lưu ý của QLTT báo Nhân viên còn thiếu loại mục tiêu nào trong thời gian Tự đánh giá
test('line manager note names the missing goal type during the self-assessment window', () => {
  const md = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(md, /isLm\(\) && !p\.maternity && !p\.self && p\.eligibility\.reason === 'missing-goal' && Y\.stepState\('self', p\.now\) !== 'closed'/);
  assert.match(md, /Nhân viên còn thiếu <strong>' \+ mgn \+ '<\/strong> được duyệt nên chưa gửi được Tự đánh giá\./);
});

/* Chị chốt 15/12/2026 (§13.3): HRBP đổi người đánh giá (PIC) giữa timeline ở vai QLTT, QL cấp 2, HOD. Kết quả người cũ đã gửi giữ
   nguyên; người mới thấy, sửa được (ghi đè). M-05 ghi `(domain cũ)` dưới điểm, M-06 banner ghi `bởi QLTT cũ (domain)`. */
test('HRBP changes the evaluator mid-timeline: the new evaluator sees and can override the previous result', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  [['y18', '2027-02-02', 'lm', 'huy.tran', 'thanh.le'], ['y19', '2027-02-16', 'lm2', 'long.pham', 'dang.nguyen'],
   ['y20', '2027-03-02', 'hod', 'minh.le', 'anh.pham']].forEach(([id, d, r, oldLogin, newLogin]) => {
    const p = Y.profile(id, d);
    assert.equal(Y.actors(p)[r].login, newLogin, id);
    assert.equal(Y.prevPicScorer(p, r).login, oldLogin, id);
    assert.equal(Y.scorer(p, r).login, oldLogin, id);
    assert.equal(Y.managerReviewState(r, p).canEdit, true, id);
    assert.equal(Y.managerReviewState(r, p).submitted, true, id);
  });
  // Trước ngày đổi: chưa có người mới, người phụ trách là người cũ
  const before = Y.profile('y18', '2027-01-28');
  assert.equal(Y.actors(before).lm.login, 'huy.tran');
  assert.equal(Y.prevPicScorer(before, 'lm'), null);
  const manager = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  const md = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(manager, /function byTag\(p, r, own\)/);
  assert.match(manager, /scoreCell\(p\.lm2 \? p\.lm2\.score : null, p, 'lm2'\)/);
  assert.match(manager, /var by = Y\.actors\(p\)\[role\(\)\] \|\| null;/);
  // Một cách gọi `QLTT cũ` cho mọi màn, câu ở model (chị chốt 16/12/2026)
  const old2 = Y.profile('y19', '2027-02-16');
  assert.equal(Y.prevPicTip(old2, 'lm2', 'vi'), 'Đây là điểm của QL cấp 2 cũ của nhân viên');
  assert.equal(Y.prevPicNote(old2, 'lm2', 'vi', true), 'Điểm và nhận xét dưới đây là của QL cấp 2 cũ (long.pham). Bạn có thể giữ nguyên hoặc sửa lại.');
  assert.equal(Y.prevPicNote(old2, 'lm2', 'vi', false), 'Điểm và nhận xét dưới đây là của QL cấp 2 cũ (long.pham).');
  // Người mới chỉ đổi điểm trên bảng: nhận xét vẫn ghi là của người cũ, không đổi sang tên người mới
  const mixed = Object.assign({}, old2, { lm2: Object.assign({}, old2.lm2, { score: 4, by: Y.actors(old2).lm2, commentBy: old2.lm2.by }) });
  assert.equal(Y.prevPicTip(mixed, 'lm2', 'vi'), '');
  assert.equal(Y.prevPicNote(mixed, 'lm2', 'vi', true), 'Nhận xét dưới đây là của QL cấp 2 cũ (long.pham). Bạn có thể giữ nguyên hoặc sửa lại.');
  assert.match(manager, /var commentBy = comment == null && text \?/);
  assert.match(md, /var prev = Y\.prevPicNote\(p, role\(\), lg\(\), true\);/);
  assert.match(md, /old \? L\('Đánh giá của ', 'Review by '\) \+ esc\(Y\.prevPicName\(role\(\), lg\(\)\)/);
  assert.match(md, /source: 'manual', by: by \}/);
  const ids = w.PMS_YER_SCENARIOS.map((x) => x.id);
  ['lm30', 'lm2-09', 'hod09'].forEach((id) => assert.ok(ids.includes(id), id));
});

/* B1 (chị chốt 15/12/2026, UI revise sau UT): thuật ngữ thống nhất trên mọi tab của E-05, M-05, M-06 (tiếng Việt):
   QLTT, QL cấp 2, HOD, Ngày làm cuối, Đổi chế độ xem, NV báo cáo trực tiếp / gián tiếp. Thanh demo giữ nguyên chữ cũ. */
test('screens use the agreed short role terms in Vietnamese', () => {
  const files = ['assets/yer-employee.js', 'assets/yer-manager.js', 'assets/yer-manager-detail.js', 'assets/yer-ui.js', 'assets/yer-ai.js',
    'E-05/index.html', 'M-05/index.html', 'M-06/index.html'];
  for (const f of files) {
    // Bỏ chú thích code rồi mới kiểm: chỉ chữ hiển thị phải đổi
    const noComments = fs.readFileSync(path.join(root, f), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '')
      .split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    // Câu trong box, popup viết đủ `Quản lý trực tiếp` (chị chốt 21/12/2026); vẫn không dùng tên dài cho QL cấp 2, HOD
    assert.doesNotMatch(noComments, /Quản lý cấp 2|Trưởng đơn vị|Ngày làm việc cuối cùng/, f);
    assert.doesNotMatch(noComments, />\s*Split View|<span>Direct reports|<span>Indirect reports/, f);
  }
  const mgr = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  assert.match(mgr, /L\('Đổi chế độ xem', 'Split View'\)/);
  assert.match(mgr, /L\('Ngày làm cuối: ', 'LWD: '\)/);
});

test('Mốc gửi có giờ, hạn chót có 18:00 (chị góp ý 16/12/2026)', () => {
  const vm = require('vm');
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/yer-model.js'), 'utf8'), ctx);
  const Y = ctx.window.PMSYer;
  assert.equal(Y.atText({ at: '2027-01-10', time: '14:40' }, 'vi'), 'lúc 14:40 ngày 10/01/2027');
  assert.equal(Y.atText({ at: '2027-01-10' }, 'vi'), 'ngày 10/01/2027');
  assert.equal(Y.dueText('2027-01-18', 'vi'), '18:00 ngày 18/01/2027');
  const md = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.doesNotMatch(md, /đã gửi ngày '|đã lưu điểm ngày '|bản đã gửi ngày </);
});

test('Tới timeline của ai mới báo chờ người đó; bước đang mở đã xong thì mọi người thấy đã hoàn thành (chị chốt 16/12/2026)', () => {
  const Y = loadYer().PMSYer;
  const title = (viewer, emp, date) => { const p = Y.profile(emp, date); return Y.doneTitle(viewer, p, 'vi') || Y.waitingTitle(p, 'vi', viewer); };
  // Timeline Tự đánh giá: nhân viên và QLTT cùng thấy đã hoàn thành tới hết 18/01, từ 19/01 mới chờ QLTT
  assert.equal(title('nv', 'e10', '2027-01-18'), 'Bạn đã hoàn thành Tự đánh giá');
  assert.equal(title('lm', 'e10', '2027-01-18'), 'Nhân viên đã hoàn thành Tự đánh giá');
  // Tới lượt chính người đang xem: nói việc phải làm; người khác: đang chờ
  assert.equal(title('lm', 'e10', '2027-01-19'), 'Quản lý trực tiếp cần hoàn thành đánh giá - hạn chót 18:00 ngày 08/02/2027');
  assert.equal(title('lm2', 'e10', '2027-02-09'), 'QL cấp 2 cần hoàn thành đánh giá - hạn chót 18:00 ngày 22/02/2027');
  ['nv', 'lm2', 'hod'].forEach(v =>
    assert.equal(title(v, 'e10', '2027-01-19'), 'Đang chờ Quản lý trực tiếp (nam.vu) đánh giá - hạn chót 18:00 ngày 08/02/2027'));
  // Timeline QLTT
  assert.equal(title('lm', 'e10', '2027-02-08'), 'Quản lý trực tiếp đã hoàn thành đánh giá');
  assert.equal(title('lm2', 'e10', '2027-02-08'), 'Quản lý trực tiếp đã hoàn thành đánh giá');
  assert.match(title('lm', 'e10', '2027-02-09'), /^Đang chờ QL cấp 2 \(quan\.nguyen\)/);
  // Timeline QL cấp 2, HOD, rồi công bố
  assert.equal(title('lm2', 'e1', '2027-02-20'), 'QL cấp 2 đã hoàn thành đánh giá');
  assert.equal(title('nv', 'e1', '2027-03-08'), 'HOD đã hoàn thành đánh giá');
  assert.equal(title('nv', 'e1', '2027-03-09'), 'Đang chờ công bố kết quả - ngày 06/04/2027');
  assert.equal(title('nv', 'e1', '2027-04-06'), null);
  // Chưa Tự đánh giá mà còn hạn: không ai phải chờ QLTT
  assert.equal(title('lm', 'y6', '2027-01-08'), null);
  // Nộp bổ sung trong timeline QLTT: vào thẳng chờ QLTT
  assert.match(title('nv', 'y9', '2027-01-22'), /^Đang chờ Quản lý trực tiếp/);
  // Một lần gửi chỉ có một giờ ở cả E-05 và M-06: lấy lần gửi gần nhất trong lịch sử
  assert.equal(Y.selfSentText(Y.profile('e10', '2027-01-14'), 'vi'), 'lúc 14:40 ngày 10/01/2027');
  // Không có thời điểm nào trong kỳ mà box báo chờ một vai chưa tới timeline
  const w = loadYer();
  const days = []; for (let d = new Date('2027-01-05T00:00:00Z'); d <= new Date('2027-03-31T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) days.push(d.toISOString().slice(0, 10));
  [...new Set(Array.from(w.PMS_YER_SCENARIOS, x => x.emp))].forEach(emp => days.forEach(date => {
    const p = Y.profile(emp, date); const t = p && Y.waitingTitle(p, 'vi');
    if (!t || /công bố/.test(t)) return;
    const role = /QLTT|Quản lý trực tiếp/.test(t) ? 'lm' : /QL cấp 2/.test(t) ? 'lm2' : 'hod';
    assert.equal(Y.stepState(role, date), 'open', emp + ' ' + date + ' ' + t);
  }));
  // Qua hạn mà chưa Tự đánh giá thì sang chờ nộp bổ sung ngay ngày hôm sau
  const late = Array.from(w.PMS_YER_SCENARIOS).find(x => x.id === 'lm09').emp;
  assert.equal(Y.lateWaiting(Y.profile(late, '2027-01-18')), null);
  assert.equal(Y.lateWaiting(Y.profile(late, '2027-01-19')).round, 1);
  // Việc của vai đang xem chỉ hiện khi bước của vai đó đã mở
  const md = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(md, /if \(stepNow === 'future'\) win = '';/);
});

test('Việc nhỏ sau UT: thu gọn từng phần, tiêu đề theo domain, bấm đúng nút, cố định tiêu đề bảng (D1, D4, E3, E1, 16/12/2026)', () => {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const ui = read('assets/yer-ui.js'), emp = read('assets/yer-employee.js'), md = read('assets/yer-manager-detail.js');
  const list = read('assets/yer-manager.js'), m05 = read('M-05/index.html'), m06 = read('M-06/index.html');
  // D1: cùng một hàm cho hai màn, mở lại phần có ô thiếu và phần mascot đi tới; không display:none để innerText còn đủ xuống dòng
  assert.match(emp, /U\.collapsible\(el\('yer-root'\)\)/);
  assert.match(md, /U\.collapsible\(el\('yer-mgr-detail-root'\)\)/);
  assert.match(emp + md, /U\.unfold\(missNode\(k\)\)/);
  assert.match(ui, /list\.forEach\(function \(it\) \{ unfold\(document\.querySelector\(it\.sel\)\); \}\)/);
  assert.doesNotMatch(ui, /yer-folded[^']*display:none/);
  // D4
  // D4: chị chốt giữ câu cũ, không ghi domain; một câu cho mọi vai
  assert.match(m06, /<h1 class="page-title">Chi tiết đánh giá của Nhân viên<\/h1>/);
  assert.doesNotMatch(m06 + md, /setDetailTitle|Nhân viên và LM1/);
  // D2: ô cần điền viền đậm; cột Điểm QLTT không tô xám
  assert.match(ui, /\[data-rt\] select:is\(\.sc-select,\.op-select\)\{border:1\.5px solid var\(--brand\)\}/);
  for (const html of [m06, read('E-05/index.html')]) assert.doesNotMatch(html, /th-ql\{background|\.ql-cell\{[^}]*background/);
  // Ô điểm QL cấp 2, HOD trong timeline viền đậm, ngoài timeline (.ro) thì không (chị chốt 16/12/2026)
  assert.match(list, /'\.yer-rt-btn:not\(\.ro\),\.yer-cm-dlg #yer-cm-rating select\{border:1\.5px solid var\(--brand\)\}'/);
  // E3 chốt lại 21/12/2026: QLTT bấm dòng mở chi tiết; QL cấp 2, HOD cho điểm trên bảng nên bấm dòng không mở
  assert.match(list, /if \(role\(\) === 'lm'\) \{\s*tbody\.classList\.add\('yer-row-open'\);/);
  assert.doesNotMatch(m05, /<tr onclick="openMyrDetail/);
  // E1
  // Vùng dính có 12px nền đặc dưới tab, tên cột gối 2px xuống dưới nên không hở khe khi trình duyệt phóng to (chị góp ý 16/12/2026)
  assert.match(m05, /margin:0 -24px 6px;padding:0 24px 12px\}/);
  assert.match(m05, /'--list-hd',\(nh\+keep-2\)\+'px'/);
  assert.match(m05, /\.myr-table-wrap thead th\{position:sticky;top:max\(var\(--list-hd,0px\),var\(--nh\)\)/);
});

test('Màu box: xong việc của mình thì xanh dù còn chờ người khác, chưa xong thì vàng (chị chốt 16/12/2026)', () => {
  const w = loadYer(), Y = w.PMSYer;
  const tone = (viewer, emp, date) => Y.boxTone(viewer, Y.profile(emp, date));
  // Nhân viên đã gửi: xanh suốt, kể cả khi chờ từng cấp; nộp bổ sung cũng vậy
  ['2027-01-14', '2027-01-22', '2027-02-20', '2027-03-20'].forEach(d => assert.equal(tone('nv', 'e1', d), 'done', d));
  assert.equal(tone('nv', 'y9', '2027-01-22'), 'done');
  // QLTT: nhân viên đã gửi còn hạn (xanh), tới lượt (vàng), đã gửi và chờ QL cấp 2 (xanh)
  assert.equal(tone('lm', 'e10', '2027-01-14'), 'done');
  assert.equal(tone('lm', 'e10', '2027-01-19'), 'act');
  assert.equal(tone('lm', 'e10', '2027-02-09'), 'done');
  // Chưa tới lượt mà bước đang mở chưa xong: vàng
  assert.equal(tone('lm', 'y6', '2027-01-08'), 'wait');
  assert.equal(tone('hod', 'e10', '2027-02-09'), 'wait');
});

/* F1 (chị chốt 16/12/2026): hết phiên thì tự lưu nội dung đang nhập, popup khóa màn chỉ có Đăng nhập lại, đăng nhập lại thì khôi phục. */
test('session expiry saves typed content, locks the screen and restores it', () => {
  const ui = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  const ses = ui.slice(ui.indexOf('function sesWarn(seconds)'), ui.indexOf('function sesInit(opts)'));
  assert.match(ses, /'Phiên làm việc sắp hết'/);
  // Đang nhập dở: báo sẽ tự động lưu nháp, nút `Lưu nháp và đăng nhập lại`; không nhập gì thì `Đăng nhập lại` (chị chốt 16/12/2026)
  assert.match(ses, /' Nội dung bạn đang nhập sẽ được <strong>tự động lưu nháp<\/strong>\.'/);
  assert.match(ses, /'Lưu nháp và đăng nhập lại'\) : \(en \? 'Sign in again' : 'Đăng nhập lại'\)/);
  assert.doesNotMatch(ses, /Tiếp tục làm việc|Lưu nháp và tiếp tục/);
  assert.match(ui, /'\.pms-dlg:focus,\.pms-btn:focus\{outline:none\}'/);
  assert.match(ses, /if \(typed && dirtyState\.onSaveDraft\) dirtyState\.onSaveDraft\(\);/);
  assert.match(ses, /'Nội dung bạn đang nhập đã được lưu nháp, <strong>chưa gửi<\/strong>\. '/);
  assert.match(ses, /'Nội dung bạn đang sửa đã được lưu nháp, <strong>chưa gửi lại<\/strong>\. '/);
  assert.match(ses, /'Bạn đăng nhập lại để tiếp tục\.'/);
  assert.equal((ses.match(/locked: true/g) || []).length, 2, 'ca hai popup khong dong duoc bang x, Esc hay bam ngoai');
  assert.match(ui, /e\.key === 'Escape' && !opts\.locked/);
  // Cả E-05 và M-06 đăng ký; prototype chỉ mở cảnh báo từ tình huống có session hoặc nút trên thanh demo
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8'), /U\.session\.init\(\{ again: [\s\S]*?selfEditing; \}, restore: render \}\);/);
  assert.match(fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8'), /U\.session\.init\(\{ again: function \(\) \{ return isEditing\(prof\(\)\); \}, restore: render \}\);/);
  const w = loadYer();
  assert.deepEqual(Array.from(w.PMS_YER_SCENARIOS.filter(s => s.session), s => s.id), ['nv27', 'nv28', 'lm31']);
  w.PMS_YER_SCENARIOS.filter(s => s.session).forEach(s => assert.ok(s.acts && s.acts[s.emp], s.id + ' tu don ban nhap khi roi tinh huong'));
});

test('the M-05 count line tells each role who still needs a review and who they wait for (E8, 16/12/2026)', () => {
  const Y = loadYer().PMSYer;
  const line = (role, now) => Array.from(Y.managerCounts(role, Y.roster(role, { now }), 'vi'), c => c.n + ' ' + c.label);
  assert.deepEqual(line('lm', '2027-01-25'), ['12 cần QLTT đánh giá', '9 NV chưa tự đánh giá']);
  // QL cấp 2, HOD chỉ thấy việc của mình, chưa tới lượt thì không có dòng nào; người đã đánh giá xong không hiện (chị chốt 16/12/2026)
  assert.deepEqual(line('lm2', '2027-01-25'), []);
  assert.deepEqual(line('lm2', '2027-02-12'), ['3 cần QL cấp 2 đánh giá']);
  assert.deepEqual(line('lm', '2027-02-12'), ['7 NV dừng quy trình']);
  assert.deepEqual(line('hod', '2027-02-12'), []);
  assert.deepEqual(line('hod', '2027-02-27'), ['4 cần HOD đánh giá']);
  assert.deepEqual(line('hod', '2027-03-12'), []);
  // Số cần đánh giá luôn bằng số nhãn hồng trong bảng
  ['lm', 'lm2', 'hod'].forEach(role => ['2027-01-25', '2027-02-12', '2027-02-27'].forEach(now => {
    const list = Y.roster(role, { now }), todo = Y.managerCounts(role, list, 'vi').filter(c => c.key === 'todo')[0];
    assert.equal(todo ? todo.n : 0, list.filter(p => Y.managerStatusTone(role, p) === 'incomplete').length);
  }));
  const src = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  assert.match(src, /Y\.managerCounts\(role\(\), baseRoster\(\), lg\(\)\)/);
  // Chọn vai là dạng lọc bằng chữ, không khung viền (chị chốt 16/12/2026)
  assert.match(src, /\.yer-mgr-controls \.role-sub-group\{[^}]*border:0;[^}]*background:none/);
  assert.match(src, /function refreshRows\(keepOrder\) \{\s+renderCounts\(\);/);
  // Màn hẹp, bảng cuộn ngang: tên cột không dính, nếu không sẽ rơi xuống đè lên dữ liệu (sửa 16/12/2026)
  assert.equal((src.match(/overflow-x:auto\}[^']*thead th\{position:static\}\}/g) || []).length, 3);
});

test('the split view detail has one sticky header row that never wraps by itself (H3, 16/12/2026)', () => {
  const det = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const mgr = fs.readFileSync(path.join(root, 'assets/yer-manager.js'), 'utf8');
  const page = fs.readFileSync(path.join(root, 'M-05/index.html'), 'utf8');
  assert.match(det, /\(isEmb\(\) \? embWho\(p\) : ''\)/);
  assert.match(det, /body\.embedded-detail:has\(#mpanel-yer\.on\) \.page-hd\{display:none\}/);
  assert.match(det, /\.yer-md-nav\{position:sticky;top:0;/);
  // Thiếu chỗ thì thu còn icon hoặc tách hai hàng có chủ đích, không để nút tự rơi xuống dòng
  assert.match(det, /nav\.classList\.add\('compact'\)/);
  assert.match(det, /nav\.classList\.add\('stack'\)/);
  assert.match(det, /\.manager-nav-right\{flex:none;white-space:nowrap\}/);
  assert.match(det, /if \(!bar \|\| isEmb\(\)\) return;/);
  // Dải tab dính không che đầu khung
  assert.match(mgr, /window\.scrollY - stickyBottom\(\)/);
  assert.doesNotMatch(mgr, /yer-mgr-sp-full/);
  assert.match(page, /\.sp-shell:has\(\.myr-sp-frame\)\{height:calc\(100vh - var\(--list-hd,64px\) - 20px\)/);
});

test('the status box talks about the current step only and always keeps the late information (16/12/2026)', () => {
  const Y = loadYer().PMSYer;
  // Tiêu đề chỉ là trạng thái, hạn sửa ở dòng dưới; không dùng chữ `Lưu điểm` (chị chốt 16/12/2026)
  assert.equal(Y.doneTitle('lm2', Y.profile('e1', '2027-02-20'), 'vi'), 'QL cấp 2 đã hoàn thành đánh giá');
  assert.equal(Y.doneUntil(Y.profile('e1', '2027-02-20'), 'vi'), 'Có thể chỉnh sửa tới 18:00 ngày 22/02/2027');
  assert.equal(Y.doneUntil(Y.profile('e1', '2027-02-23'), 'vi'), null);
  const det = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(det, /sub: subLines\(p\), right: bannerRight\(p\), more: lateMore\(p\) \}\);/);
  // Box không ghi mốc giờ gửi của bất kỳ vai nào (chị bỏ 16/12/2026)
  assert.doesNotMatch(det, /đã gửi Tự đánh giá '|stepLine/);
  assert.doesNotMatch(emp, /L\('Bạn đã gửi Tự đánh giá '|L\('Bạn đã nộp bổ sung Tự đánh giá '/);
  // QL cấp 2, HOD chỉ xem ở M-06: không có nút Đánh giá / Chỉnh sửa trong box (chị bỏ 17/12/2026), không có câu `Màn này chỉ để xem`
  assert.doesNotMatch(det, /yer-md-rate|goRate/);
  assert.doesNotMatch(det, /L\('Màn này chỉ để xem/);
  assert.match(det, /if \(win\.state === 'closed'\) return '';/);
  assert.doesNotMatch(det, /đã lưu điểm|L\('Lưu điểm '/);
  assert.match(emp, /L\('Sau khi gửi, bạn có thể chỉnh sửa cho tới hạn chót\.'/);
  // Nhãn trễ hạn và hình thức xử lý là hai dòng riêng
  assert.match(emp, /if\(isLateFile\) more\.push\('<div class=\"yer-sb-grp\"><div class=\"sb-sub\"><span class=\"yer-late-status\">'/);
});

test('goals added after the fourth reminder let the line manager review until the LM deadline (noti, 16/12/2026)', () => {
  const w = loadYer(), Y = w.PMSYer, seed = w.PMS_YER.y10;
  // Nhân viên gửi mục tiêu còn thiếu ngày 04/02, QLTT duyệt ngày 05/02
  seed.goalEvents = (seed.goalEvents || []).concat([{ id: 'zz1', type: 'dev', title: 'Bo sung', result: 'x', s: '01/01', e: '31/12', sentAt: '2027-02-04', approvedAt: '2027-02-05' }]);
  const sent = Y.profile('y10', '2027-02-04'), ok = Y.profile('y10', '2027-02-05');
  assert.equal(Y.needGoalsForLm(sent), true, 'cho duyet tinh nhu chua co');
  assert.equal(Y.managerReviewState('lm', sent).canEdit, false);
  assert.equal(Y.needGoalsForLm(ok), false);
  assert.equal(Y.managerReviewState('lm', ok).canEdit, true);
  assert.equal(Y.selfAssessmentState(ok).canEdit, false, 'het bon lan nhac thi khong Tu danh gia duoc nua');
  assert.equal(Y.neverSubmitted(ok), true, 'thong tin khong nop van giu');
  assert.equal(Y.profile('y10', '2027-02-09').stopped, true, 'QLTT khong danh gia thi van dung');
});

/* Xóa nhầm một hàm còn được dùng thì trang vẫn mở, chỉ khi bấm mới lỗi (16/12/2026: nút Đồng thuận điểm chết vì mất hasMine). Test này đọc code và bắt mọi tên
   hàm được gọi hoặc được truyền vào filter/map/some/every/forEach/sort mà không khai báo ở đâu trong file. */
test('every function used in the YER scripts is declared', () => {
  const GLOBALS = new Set(('if for while switch catch return typeof function new in of void delete throw else do Number String Boolean Array Object Date Math JSON RegExp Error Promise ' +
    'parseInt parseFloat isNaN setTimeout clearTimeout setInterval clearInterval encodeURIComponent decodeURIComponent requestAnimationFrame Set Map Blob URL URLSearchParams FileReader ' +
    'CustomEvent Event MutationObserver IntersectionObserver ResizeObserver getComputedStyle confirm alert fetch tip hideTip showTip edCmd').split(' '));
  ['model', 'ui', 'employee', 'manager', 'manager-detail', 'demo', 'ai'].forEach(f => {
    const code = fs.readFileSync(path.join(root, 'assets/yer-' + f + '.js'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
    const known = new Set(GLOBALS);
    for (const m of code.matchAll(/function\s+([A-Za-z_$][\w$]*)/g)) known.add(m[1]);
    for (const m of code.matchAll(/\b[gs]et ([A-Za-z_$][\w$]*)\s*\(/g)) known.add(m[1]);
    for (const m of code.matchAll(/(?:var|let|const|,)\s*([A-Za-z_$][\w$]*)\s*=/g)) known.add(m[1]);
    for (const m of code.matchAll(/function[^(]*\(([^)]*)\)/g)) m[1].split(',').forEach(x => known.add(x.trim()));
    const used = [...code.matchAll(/(?:^|[^.\w$])([A-Za-z_$][\w$]*)\s*\(/gm), ...code.matchAll(/\.(?:filter|map|some|every|forEach|sort)\(([A-Za-z_$][\w$]*)\)/g)].map(m => m[1]);
    const missing = [...new Set(used)].filter(n => !known.has(n));
    assert.deepEqual(missing, [], 'yer-' + f + '.js');
  });
});

// G1 (chị chốt 16/12/2026): câu chữ theo đúng vai và thời điểm
test('G1: ô của QLTT, tour và ghi chú quyền xem nói đúng theo thời điểm', () => {
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  const mgr = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const fn = emp.slice(emp.indexOf('function lmEmptyText'), emp.indexOf('function commentPair'));
  assert.match(fn, /p\.stopped \|\| lmMissed\(p\)\) return L\('QLTT không đánh giá'/);
  // Thai sản không bắt buộc Tự đánh giá nên không nói QLTT đánh giá sau khi bạn gửi
  assert.match(fn, /!p\.self && !p\.maternity && p\.lateWindowOpen;/);
  // Giai đoạn Tự đánh giá: ghi ngày QLTT bắt đầu đánh giá, đã gửi hay chưa (chị chốt 17/12/2026)
  assert.match(fn, /Y\.stepState\('lm', p\.now\) === 'future'/);
  assert.match(fn, /L\('QLTT bắt đầu đánh giá từ ngày ' \+ from/);
  assert.equal((emp.match(/lmEmptyText\(p\)/g) || []).length, 3);
  assert.doesNotMatch(emp, /Nhân viên hoàn thành tự đánh giá trước|QLTT tiếp tục đánh giá theo quy trình|mỗi lần gắn với một hình thức xử lý|L\('[^']*Quản lý (sẽ|không gửi|tiếp tục)/);
  assert.match(mgr, /Nhân viên xem được nhận xét của các cấp quản lý và điểm từng mục tiêu của Quản lý trực tiếp, không xem được điểm toàn diện của từng cấp\./);
  assert.doesNotMatch(mgr, /L\('[^']*(Khối vàng|Banner nói)/);
  for (const src of [emp, mgr]) assert.doesNotMatch(src, /L\('[^']*(chỉnh sửa được tới|phê duyệt)/);
});

test('thai sản không áp dụng rule nộp trễ: hết hạn Tự đánh giá là QLTT đánh giá luôn', () => {
  const Y = loadYer().PMSYer;
  for (const id of ['y2', 'e4']) {
    for (const d of ['2027-01-19', '2027-01-22', '2027-01-27', '2027-02-02', '2027-02-05']) {
      const p = Y.profile(id, d);
      assert.equal(p.maternity, true);
      assert.equal(p.lateWindowOpen, false);
      assert.equal(p.lateRound, null);
      assert.equal(p.lateSubmission, null);
      assert.equal(Y.lateWaiting(p), null);
      assert.equal(Y.neverSubmitted(p), false);
      // QLTT đã chấm rồi thì không còn việc chờ
      if (p.lm) continue;
      assert.equal(Y.status(p, 'vi').label, 'Chờ QLTT đánh giá');
      assert.equal(Y.managerReviewState('lm', p).canEdit, true);
      assert.match(Y.waitingTitle(p, 'vi', 'lm'), /^Quản lý trực tiếp cần hoàn thành đánh giá - hạn chót 18:00 ngày 08\/02\/2027$/);
    }
  }
});

const uiS0 = () => fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
test('missing goals: pending counts as missing, one line has no bullet, no divider lines (chị chốt 21/12/2026)', () => {
  const w = loadYer();
  const Y = w.PMSYer;
  const sc = id => Array.from(w.PMS_YER_SCENARIOS).find(x => x.id === id);
  const st = id => Array.from(Y.missingGoalTypes(Y.profile(sc(id).emp, sc(id).date)));
  assert.deepEqual(st('nv02'), ['what']);
  // nv13: mục tiêu đã gửi, đang chờ duyệt vẫn tính là thiếu
  assert.equal(st('nv13').length > 0, true);
  assert.deepEqual(st('nv01'), []);
  const mdSrc = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(mdSrc, /'Nhân viên đang thiếu <strong>' \+ esc\(goalNamesOf\(mg\)\) \+ '<\/strong>\. Khi nhân viên gửi mục tiêu, Quản lý trực tiếp duyệt tại tab Danh sách mục tiêu\.'/);
  assert.doesNotMatch(mdSrc, /của nhân viên đang chờ Quản lý trực tiếp duyệt/);
  const ui = fs.readFileSync(path.join(root, 'assets/yer-ui.js'), 'utf8');
  assert.match(ui, /function noteList\(items, cls\)/);
  assert.match(ui, /if \(items\.length === 1\) return '<p class="yer-note-one/);
  assert.doesNotMatch(ui, /border-top:1px dashed var\(--ok-bd\)/);
  // Vùng tầng dưới box M-06, box dừng quy trình, box không nộp sau 4 lần nhắc cũng theo quy tắc gạch đầu dòng
  const md = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  const emp = fs.readFileSync(path.join(root, 'assets/yer-employee.js'), 'utf8');
  assert.match(md, /info\.length > 1 \? U\.noteList\(info\)/);
  assert.match(md, /U\.noteList\(\['<strong>' \+ L\('Lý do:', 'Reason:'\)/);
  assert.match(emp, /U\.noteList\(closedItems\.filter/);
});

/* ── Thay đổi mục tiêu sau khi đã gửi Tự đánh giá (YER-SPEC §8.4, chị chốt 30/12/2026) ── */
test('§8.4 a recalled or newly approved goal voids the submission inside the window', () => {
  const Y = loadYer().PMSYer;
  const at = (id, d) => Y.profile(id, d);
  const key = (id, d) => Y.status(at(id, d), 'vi').key;
  // TH1: thu hồi mục tiêu phát triển duy nhất
  assert.equal(key('y21', '2027-01-11'), 'self-done');
  let p = at('y21', '2027-01-13');
  assert.equal(p.self, null);
  assert.ok(p.voidedSelf && p.voidedSelf.recalled);
  assert.equal(p.voidedSelf.added.length, 0);
  assert.deepEqual(Array.from(at('y21', '2027-01-21').voidedSelf.added, g => g.id), ['yg64'], 'duyet lai khi nop tre: can danh gia');
  assert.equal(p.voidedSelf.at, '2027-01-07');
  assert.equal(Y.status(p, 'vi').key, 'need-self');
  assert.equal(p.eligibility.missingDev, true);
  assert.equal(Y.selfAssessmentState(p).canSubmit, false);
  // TH2: còn đủ mục tiêu tối thiểu thì vẫn về Chưa tự đánh giá, nhưng gửi lại được ngay
  p = at('y22', '2027-01-13');
  assert.equal(p.self, null);
  assert.equal(p.eligibility.eligible, true);
  assert.equal(Y.selfAssessmentState(p).canSubmit, true);
  assert.equal(Y.reviewGoals(p, 'dev').length, 1);
  assert.equal(key('y22', '2027-01-15'), 'self-done', 'gui lai thi hoan thanh');
  // TH3: chờ duyệt vẫn đã tự đánh giá, QLTT duyệt mới về Chưa tự đánh giá
  assert.equal(key('y23', '2027-01-13'), 'self-done');
  p = at('y23', '2027-01-14');
  assert.equal(p.self, null);
  assert.deepEqual(Array.from(p.voidedSelf.added, g => g.id), ['yg76']);
  assert.equal(Y.reviewGoals(p, 'what').length, 3);
  // Duyệt sau hạn: bản đã gửi vẫn được ghi nhận, mục tiêu không được đánh giá
  p = at('y24', '2027-01-20');
  assert.ok(p.self);
  assert.equal(p.voidedSelf, null);
  assert.equal(Y.reviewGoals(p, 'what').length, 2);
  assert.deepEqual(Array.from(Y.goalsNotRated(p), g => g.id), ['yg77']);
  // Hồ sơ cũ không bị ảnh hưởng
  assert.equal(at('e10', '2027-01-14').voidedSelf, null);
});

test('§8.4 not resubmitting by the deadline is late from reminder 1, one submission only, then goals lock', () => {
  const Y = loadYer().PMSYer;
  let p = Y.profile('y21', '2027-01-19');
  assert.equal(Y.status(p, 'vi').key, 'late-self');
  assert.equal(p.lateRound.round, 1);
  assert.equal(Y.selfAssessmentState(p).mode, 'late');
  p = Y.profile('y21', '2027-01-21');
  assert.equal(Y.goalRecallLocked(p), false, 'nop tre, chua nop: con thu hoi duoc');
  assert.equal(Y.recallImpact(p, 'yg64').kind, 'late');
  p = Y.profile('y21', '2027-01-25');
  assert.ok(p.lateSubmission);
  assert.equal(p.lateRound.round, 2);
  assert.equal(Y.goalsLocked(p), true);
  assert.equal(Y.goalRecallLocked(p), true);
  assert.equal(Y.recallImpact(p, 'yg61'), null);
  assert.equal(Y.selfAssessmentState(p).canReopen, false);
  assert.equal(Y.recallImpact(Y.profile('y21', '2027-01-11'), 'yg64').kind, 'last');
  assert.equal(Y.recallImpact(Y.profile('y22', '2027-01-11'), 'yg68').kind, 'enough');
  assert.equal(Y.recallImpact(Y.profile('y23', '2027-01-13'), 'yg76'), null, 'muc tieu cho duyet khong can popup');
});

test('§8.4 edit history keeps the voided version and marks the current one', () => {
  const Y = loadYer().PMSYer;
  let v = Y.historyVersions('nv', Y.profile('y21', '2027-01-13'), 'vi');
  assert.equal(v.length, 1);
  assert.ok(v[0].voided && !v[0].current);
  v = Y.historyVersions('nv', Y.profile('y22', '2027-01-15'), 'vi');
  assert.equal(v.length, 2);
  assert.ok(v[0].voided);
  assert.ok(v[1].current && !v[1].voided);
  v = Y.historyVersions('nv', Y.profile('e10', '2027-01-14'), 'vi');
  assert.ok(v[v.length - 1].current && !v.some(x => x.voided));
});

test('§8.4 live goal actions on the prototype follow the same rules', () => {
  const w = loadYer(), Y = w.PMSYer;
  const items = [];
  w.PMSStore.acts = id => id === 'y21' ? { goalEvents: { items } } : null;
  items.push({ op: 'send', id: 'n1', at: '2027-01-11', seq: 1, goal: { type: 'what', title: 'x', result: 'y' } });
  assert.ok(Y.profile('y21', '2027-01-11').self, 'moi gui duyet');
  items.push({ op: 'recall', id: 'n1', at: '2027-01-11', seq: 2, wasApproved: false });
  let p = Y.profile('y21', '2027-01-11');
  assert.ok(p.self, 'thu hoi muc tieu cho duyet khong anh huong');
  assert.equal(p.goals.filter(g => g.id === 'n1')[0].status, 'draft');
  items.push({ op: 'recall', id: 'yg61', at: '2027-01-11', seq: 3, wasApproved: true });
  p = Y.profile('y21', '2027-01-11');
  assert.equal(p.self, null, 'ap dung ca muc tieu cong viec');
  assert.equal(p.goals.filter(g => g.id === 'yg61')[0].status, 'update');
});

test('§8.4 the pending goal line of M-06 has no goal screen link', () => {
  const src = fs.readFileSync(path.join(root, 'assets/yer-manager-detail.js'), 'utf8');
  assert.match(src, /mục tiêu đang chờ Quản lý trực tiếp duyệt<\/strong>\. Khi QLTT duyệt/);
  assert.doesNotMatch(src, /M-01b\/index\.html/);
});

test('§8.4 wording: real status names, direct actions, no jargon (chị góp ý trên Slides 30/12/2026)', () => {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const code = read('assets/yer-employee.js') + read('assets/yer-manager-detail.js') + read('assets/yer-ui.js') + read('assets/yer-manager.js');
  assert.doesNotMatch(code, /<strong>Chưa hoàn thành<\/strong>|không được dùng để đánh giá|vẫn đủ mục tiêu tối thiểu|chưa hoàn thành đúng hạn/);
  const emp = read('assets/yer-employee.js');
  assert.equal((emp.match(/chuyển từ <strong>Đã tự đánh giá<\/strong> sang <strong>Chưa tự đánh giá<\/strong>/g) || []).length, 2);
  // Popup thu hồi và popup gửi duyệt dùng chung một dòng hạn chót; box còn hạn và box nộp trễ dùng chung voidedItems
  assert.equal((emp.match(/resendDue\(due\)/g) || []).length, 3);
  assert.match(emp, /voidedItems\(p, true\)\.concat\(once\)/);
  assert.match(emp, /goalDialog\(L\('Gửi duyệt mục tiêu',/);
  // Mục tiêu mới không gắn nhãn, chỉ mục tiêu được duyệt lại có nhãn (chị chốt 30/12/2026)
  assert.doesNotMatch(emp, /Mới, chưa đánh giá/);
  assert.match(emp, /goalWasSent\(p, g\.id\) && p\.voidedSelf\.added\.some/);
  // Box chỉ có tiêu đề và các dòng: nội dung nằm ngay dưới tiêu đề
  assert.match(read('assets/yer-ui.js'), /var plain = yer && more && !o\.sub && !o\.right;/);
});

test('§8.4 demo employees of the rule only join the roster in its own scenarios', () => {
  const w = loadYer();
  const ids = () => Array.from(w.PMSYer.roster('lm', { now: '2027-01-14' }), p => p.id).filter(id => /^y2[1-4]$/.test(id)).length;
  assert.equal(ids(), 0);
  w.PMSStore.session = () => ({ emp: 'y21', date: '2027-01-14', role: 'lm', scenario: 'lm41' });
  assert.equal(ids(), 4);
});

test('§8.4 every employee scenario of the rule has a line manager side', () => {
  const list = Array.from(loadYer().PMS_YER_SCENARIOS);
  const lm = list.filter(s => s.sub === 'lm-change');
  const paired = new Set(lm.map(s => s.pair));
  ['nv30', 'nv31', 'nv33', 'nv35', 'nv36', 'nv37', 'nv39', 'nv40'].forEach(id => assert.ok(paired.has(id), id));
  lm.filter(s => s.pair).forEach(s => assert.equal(s.date, list.find(x => x.id === s.pair).date, s.id + ' cung ngay voi man Nhan vien'));
});
