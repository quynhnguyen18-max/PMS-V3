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

test('Graduate theo ma trận Performance x Potential (slide 7)', () => {
  const perfs = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  for (const perf of perfs) {
    for (const pot of ['low', 'mid', 'high']) {
      const want = perf <= 2.5 || pot === 'low' ? 'fail' : perf >= 4.5 && pot === 'high' ? 'g2' : 'g1';
      assert.equal(T.graduation(perf, pot), want, `perf ${perf}, pot ${pot}`);
    }
  }
  assert.equal(T.graduation(null, 'high'), null);
  assert.equal(T.GRAD.g1.label, 'Graduate - Grade 1');
  assert.equal(T.GRAD.g2.label, 'Graduate - Grade 2');
  assert.equal(T.GRAD.fail.label, 'Fail');
});

test('Grade 2 bắt buộc justification, Fail và Grade 1 thì không', () => {
  const p = T.profile('t2', '2027-03-09');
  const base = { perf: 4.5, perfComment: 'x', pot: 'high', potComment: 'x' };
  assert.ok(T.missing('hod', p, base).some(m => m.key === 'justification'));
  assert.ok(!T.missing('hod', p, Object.assign({}, base, { justification: 'Lý do' })).length);
  assert.ok(!T.missing('hod', p, Object.assign({}, base, { perf: 4 })).some(m => m.key === 'justification'));
  assert.ok(!T.missing('hod', p, Object.assign({}, base, { pot: 'low' })).some(m => m.key === 'justification'));
});

test('QLTT chấm hai tiêu chí Potential kèm nhận xét, QL2 và HOD chấm Overall Potential, hai ô nhận xét tùy chọn', () => {
  const p = T.profile('t2', '2027-02-10');
  const lmKeys = T.missing('lm', p, { perf: 3, perfComment: 'x', la: 'mid', asp: 'mid' }).map(m => m.key);
  assert.ok(lmKeys.includes('laComment') && lmKeys.includes('aspComment'));
  assert.ok(!lmKeys.includes('pot'));
  const hodKeys = T.missing('hod', T.profile('t2', '2027-03-09'), { perf: 3, perfComment: 'x', pot: 'mid' }).map(m => m.key);
  assert.deepEqual(hodKeys, []);
  assert.deepEqual(T.missing('hod', T.profile('t2', '2027-03-09'), { perf: 3, perfComment: 'x' }).map(m => m.key), ['pot']);
  // Nhận xét toàn diện: QLTT bắt buộc, QL2 và HOD không bắt buộc
  assert.deepEqual(T.missing('lm2', T.profile('t2', '2027-03-03'), { perf: 3, pot: 'mid' }).map(m => m.key), []);
  assert.ok(T.missing('lm', p, { perf: 3, la: 'mid', laComment: 'x', asp: 'mid', aspComment: 'x' }).some(m => m.key === 'perfComment'));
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

test('Mỗi vai chỉ sửa trong timeline của mình, QL2 và HOD chờ bài của QLTT', () => {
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

test('Câu chữ không dùng middot (DS §19.0)', () => {
  const fs = require('fs');
  for (const f of ['talent-data.js', 'talent-model.js', 'talent-demo.js']) assert.ok(!fs.readFileSync(path.join(__dirname, f), 'utf8').includes('·'), f);
});
