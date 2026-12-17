/* MoMo Talent 2026: khóa hai ma trận của framework và các luật Final review trong assets/talent-model.js
   (TALENT-SPEC §3 đến §7). Chạy bằng `npm test`. */
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

function freshModel() {
  const store = {};
  globalThis.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  for (const f of ['talent-data.js', 'talent-model.js']) delete require.cache[path.join(__dirname, f)];
  globalThis.window = globalThis;
  require('./talent-data.js');
  return require('./talent-model.js');
}
const T = freshModel();

test('Potential tổng theo ma trận Learning Agility x Aspiration (slide 6)', () => {
  const expect = {
    high: { low: 'mid', mid: 'high', high: 'high' },
    mid: { low: 'low', mid: 'mid', high: 'high' },
    low: { low: 'low', mid: 'low', high: 'mid' }
  };
  for (const la of Object.keys(expect)) {
    for (const asp of Object.keys(expect[la])) assert.equal(T.potential(la, asp), expect[la][asp], `${la} x ${asp}`);
  }
  assert.equal(T.potential(null, 'high'), null);
});

test('Kết quả tốt nghiệp theo ma trận Performance x Potential (slide 7)', () => {
  const perfs = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  for (const perf of perfs) {
    for (const pot of ['low', 'mid', 'high']) {
      const want = perf <= 2.5 || pot === 'low' ? 'fail' : perf >= 4.5 && pot === 'high' ? 'g2' : 'g1';
      assert.equal(T.graduation(perf, pot), want, `perf ${perf}, pot ${pot}`);
    }
  }
  assert.equal(T.graduation(null, 'high'), null);
  assert.equal(T.GRAD.g1.label, 'Pass - Grade 1');
  assert.equal(T.GRAD.g2.label, 'Pass - Grade 2');
  assert.equal(T.GRAD.fail.label, 'Not pass');
});

test('Kết quả theo ma trận là Grade 2 thì bắt buộc lý do lựa chọn, Not pass và Grade 1 thì không', () => {
  const p = T.profile('t2', '2027-03-09');
  const base = { perf: 4.5, perfComment: 'x', pot: 'high', potComment: 'x' };
  assert.ok(T.missing('hod', p, base).some(m => m.key === 'justification'));
  assert.ok(!T.missing('hod', p, Object.assign({}, base, { justification: 'Lý do' })).length);
  assert.ok(!T.missing('hod', p, Object.assign({}, base, { perf: 4 })).some(m => m.key === 'justification'));
  assert.ok(!T.missing('hod', p, Object.assign({}, base, { pot: 'low' })).some(m => m.key === 'justification'));
});

test('Quản lý chọn kết quả khác ma trận thì bắt buộc lý do; ma trận đổi thì lựa chọn tay bỏ (chị chốt 17/12/2026)', () => {
  const p = T.profile('t2', '2027-03-09');
  const base = { perf: 4, pot: 'high' }; // ma trận: Grade 1
  assert.deepEqual([T.resultOf(base).grad, T.resultOf(base).manual], ['g1', false]);
  for (const pick of ['fail', 'g2']) {
    const d = Object.assign({}, base, { gradPick: pick });
    const r = T.resultOf(d);
    assert.deepEqual([r.grad, r.auto, r.manual], [pick, 'g1', true]);
    assert.deepEqual(T.missing('hod', p, d).map(m => m.key), ['justification']);
    assert.deepEqual(T.missing('hod', p, Object.assign({ justification: 'Lý do' }, d)), []);
  }
  // Chọn trùng ma trận không tính là chọn tay; chưa đủ Perf., Pot. thì không có kết quả để chọn
  assert.equal(T.resultOf(Object.assign({ gradPick: 'g1' }, base)).manual, false);
  assert.equal(T.resultOf({ perf: 4, gradPick: 'g2' }).grad, null);
  // Đổi điểm mà kết quả ma trận giữ nguyên thì giữ lựa chọn tay, kết quả ma trận đổi thì chạy lại theo ma trận
  const d = Object.assign({ gradPick: 'g2' }, base);
  assert.equal(T.resultOf(T.setInput(d, 'perf', 3.5)).grad, 'g2');
  assert.deepEqual([T.resultOf(T.setInput(d, 'perf', 2)).grad, d.gradPick], ['fail', null]);
  // Kết quả cuối khi công bố cũng theo kết quả quản lý chọn
  assert.equal(T.profile('t7', '2027-03-16').final.grad, 'g2');
});

test('QLTT chấm hai tiêu chí Potential kèm một nhận xét chung, QL2 và HOD chấm Overall Potential, hai ô nhận xét tùy chọn', () => {
  const p = T.profile('t2', '2027-02-10');
  const lmKeys = T.missing('lm', p, { perf: 3, perfComment: 'x', la: 'mid', asp: 'mid' }).map(m => m.key);
  assert.ok(lmKeys.includes('potComment'));
  assert.ok(!lmKeys.includes('laComment') && !lmKeys.includes('aspComment'));
  assert.ok(!lmKeys.includes('pot'));
  const hodKeys = T.missing('hod', T.profile('t2', '2027-03-09'), { perf: 3, perfComment: 'x', pot: 'mid' }).map(m => m.key);
  assert.deepEqual(hodKeys, []);
  assert.deepEqual(T.missing('hod', T.profile('t2', '2027-03-09'), { perf: 3, perfComment: 'x' }).map(m => m.key), ['pot']);
  // Nhận xét toàn diện: QLTT bắt buộc, QL2 và HOD không bắt buộc
  assert.deepEqual(T.missing('lm2', T.profile('t2', '2027-03-03'), { perf: 3, pot: 'mid' }).map(m => m.key), []);
  assert.ok(T.missing('lm', p, { perf: 3, la: 'mid', asp: 'mid', potComment: 'x' }).some(m => m.key === 'perfComment'));
  // Kết quả của QL2, HOD lấy thẳng Potential tổng, của QLTT tự tính từ hai tiêu chí
  assert.equal(T.resultOf({ perf: 4.5, pot: 'high' }).grad, 'g2');
  assert.equal(T.resultOf({ perf: 4.5, la: 'high', asp: 'mid' }).pot, 'high');
});

test('Người đăng nhập thấy đúng số trainee theo vai (bảng chị gửi)', () => {
  assert.equal(T.roster('nguyen-linh-trang', 'hod', '2027-03-09').length, 4);
  assert.deepEqual(T.roster('nguyen-linh-trang', 'hod', '2027-03-09').map(p => p.t.login).sort(),
    ['ha.nguyen30', 'khang.tran7', 'son.nguyen26', 'tuyen.le5']);
  assert.equal(T.roster('duong-boi-hang', 'lm2', '2027-03-03').length, 3);
  assert.equal(T.roster('phuong.nguyen56', 'lm', '2027-02-10').length, 1);
  assert.deepEqual(T.rolesOf('nguyen-linh-trang'), { hod: 4 });
});

test('Không có nộp trễ: hết bước Tự đánh giá mà chưa gửi là Không tự đánh giá, QLTT vẫn đánh giá', () => {
  const p = T.profile('t11', '2027-02-10');
  assert.equal(p.self, null);
  assert.equal(p.noSelf, true);
  assert.equal(T.canEdit('lm', p), true);
  assert.equal(T.profile('t11', '2027-01-20').noSelf, false);
});

test('Mỗi vai chỉ sửa trong timeline của mình, cấp trước không đánh giá thì cấp sau vẫn đánh giá', () => {
  // t1 không có bài của QLTT: QL2, HOD vẫn mở, kết quả cuối lấy cấp cao nhất đã đánh giá (chị chốt 17/12/2026)
  assert.equal(T.profile('t1', '2027-03-03').lm, null);
  assert.equal(T.canEdit('lm2', T.profile('t1', '2027-03-03')), true);
  assert.equal(T.canEdit('hod', T.profile('t1', '2027-03-09')), true);
  T.saveEntry('t1', 'lm2', { at: '2027-03-03', perf: 4, pot: 'mid' });
  assert.equal(T.profile('t1', '2027-03-16').final.grad, 'g1');
  T.resetAll();
  const p = T.profile('t2', '2027-02-10');
  assert.equal(T.canEdit('lm', p), true);
  assert.equal(T.canEdit('lm2', p), false);
  assert.equal(T.canEdit('lm', T.profile('t2', '2027-03-03')), false);
  assert.equal(T.canEdit('lm2', T.profile('t2', '2027-03-03')), true);
  assert.equal(T.canEdit('hod', T.profile('t2', '2027-03-09')), true);
});

test('Kết quả cuối là cấp cao nhất đã đánh giá, chỉ hiện khi công bố', () => {
  assert.equal(T.profile('t2', '2027-03-09').final, null);
  const pub = T.profile('t2', '2027-03-16');
  assert.equal(pub.finalLevel, 'lm2');
  assert.equal(pub.final.grad, 'g2');
  assert.equal(T.profile('t4', '2027-03-16').final.grad, 'fail');
});

test('Tình huống thanh demo TX-06: người đăng nhập đúng vai với trainee, nhóm theo Trước / Trong / Sau bước của vai', () => {
  const sc = T.data.scenarios, subs = T.data.subgroups.map(x => x.id);
  assert.equal(new Set(sc.map(s => s.id)).size, sc.length);
  for (const s of sc) {
    const role = s.sub.split('-')[0];
    assert.ok(subs.includes(s.sub), s.id);
    assert.ok(T.data.personas.includes(s.persona), s.id);
    assert.equal(T.relation(s.persona, T.trainee(s.emp)), role, s.id);
    const st = T.stepState(role, s.date);
    const want = s.sub.endsWith('-pre') ? 'future' : s.sub.endsWith('-in') ? 'open' : 'closed';
    assert.equal(st, want, s.id + ' nằm đúng Trước / Trong / Sau bước của vai');
    assert.ok(s.vi && s.check && !(s.vi + s.check).includes('·'), s.id);
  }
  // Mỗi nhóm có ít nhất một tình huống; thứ tự nhóm giữ đúng, trong nhóm theo ngày
  subs.forEach(id => assert.ok(sc.some(s => s.sub === id), id));
  const order = sc.map(s => subs.indexOf(s.sub));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  subs.forEach(id => {
    const d = sc.filter(s => s.sub === id).map(s => s.date);
    assert.deepEqual(d, [...d].sort());
  });
  // Làm lại tình huống chỉ xóa thao tác của một trainee
  T.saveEntry('t3', 'lm2', { at: '2027-03-03', perf: 4, pot: 'high' });
  T.saveEntry('t2', 'hod', { at: '2027-03-09', perf: 4, pot: 'high' });
  T.resetTrainee('t3');
  assert.deepEqual(T.acts('t3'), {});
  assert.ok(T.acts('t2').hod);
  T.resetAll();
});

test('Bước tiếp theo ở banner TX-06: cấp đầu tiên chưa gửi mà bước chưa kết thúc, hết thì chờ công bố', () => {
  assert.equal(T.nextStep(T.profile('t3', '2027-02-10')).label, 'Chờ QLTT đánh giá');
  assert.equal(T.nextStep(T.profile('t3', '2027-02-10')).login, 'trung.hoang3');
  assert.equal(T.nextStep(T.profile('t4', '2027-02-24')).label, 'Chờ QL2 đánh giá');
  assert.equal(T.nextStep(T.profile('t3', '2027-03-09')).label, 'Chờ HOD đánh giá');
  assert.equal(T.nextStep(T.profile('t3', '2027-03-13')).label, 'Chờ công bố kết quả');
  assert.equal(T.nextStep(T.profile('t3', '2027-03-16')), null);
});

test('Box trạng thái TX-06: chỉ nói bước đang diễn ra, đúng việc của vai đang xem (chị chốt 17/12/2026)', () => {
  const box = (r, t, d) => T.statusBox(r, T.profile(t, d));
  let b = box('lm', 't3', '2027-02-10');
  assert.deepEqual([b.tone, b.guide, b.title], ['act', true, 'QLTT cần hoàn thành đánh giá - hạn chót 18:00 ngày 26/02/2027']);
  b = box('lm2', 't3', '2027-02-10'); // chưa tới lượt: không có hướng dẫn
  assert.deepEqual([b.tone, b.guide, b.title], ['wait', false, 'Đang chờ QLTT (trung.hoang3) đánh giá - hạn chót 18:00 ngày 26/02/2027']);
  b = box('lm2', 't3', '2027-02-24');
  assert.deepEqual([b.tone, b.title, b.sub[0]], ['done', 'QLTT đã hoàn thành đánh giá', 'Có thể chỉnh sửa tới 18:00 ngày 26/02/2027']);
  b = box('lm', 't3', '2027-03-03'); // đã xong việc của mình: xanh, dù còn chờ QL2
  assert.deepEqual([b.tone, b.title], ['done', 'Đang chờ QL2 (hang.duong) đánh giá - hạn chót 18:00 ngày 05/03/2027']);
  assert.ok(box('lm', 't11', '2027-02-10').sub.includes('Nhân viên không Tự đánh giá trong thời hạn.'));
  assert.deepEqual([box('lm2', 't1', '2027-03-03').guide, box('lm2', 't1', '2027-03-03').title], [true, 'QL2 cần hoàn thành đánh giá - hạn chót 18:00 ngày 05/03/2027']);
  assert.equal(box('hod', 't3', '2027-03-16').title, 'Đã công bố kết quả Đánh giá cuối kỳ MoMo Talent 2026');
  // Có hướng dẫn đánh giá thì vai đó phải đánh giá được, mọi trainee, mọi ngày
  for (const t of T.data.trainees) for (let d = new Date('2027-01-04'); d <= new Date('2027-03-19'); d.setDate(d.getDate() + 1)) {
    const now = d.toISOString().slice(0, 10), p = T.profile(t.id, now);
    for (const r of T.ROLES) {
      const x = T.statusBox(r, p);
      assert.ok(x.title, t.id + now + r);
      assert.equal(x.guide, T.canEdit(r, p) && !p[r], [t.id, now, r].join(' '));
    }
  }
});

test('Câu chữ không dùng middot (DS §19.0)', () => {
  const fs = require('fs');
  for (const f of ['talent-data.js', 'talent-model.js', 'talent-demo.js', 'talent-ui.js', 'talent-manager.js', 'talent-manager-detail.js']) assert.ok(!fs.readFileSync(path.join(__dirname, f), 'utf8').includes('·'), f);
});
