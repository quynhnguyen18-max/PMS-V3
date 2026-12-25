/* ═══════════════════════════════════════════════════════════
   MoMo Talent 2026 - dữ liệu demo cho nhánh Quản lý (TX-05, TX-06)
   Nguồn: bảng trainee chị gửi 13/12/2026 (11 trainee, đúng LM, Upper LM, HOD).
   Luật tính kết quả nằm ở assets/talent-model.js, file này chỉ có dữ liệu.
   Spec: docs/modules/talent/TALENT-SPEC.md
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* Người quản lý: LM chỉ có domain trong bảng nguồn, Upper LM và HOD chỉ có họ tên.
     Họ tên của LM là tên demo đặt theo domain để cột QLTT cùng khuôn cột QL2 (họ tên, domain) (chị góp ý 13/12/2026).
     Domain của Upper LM, HOD tạo theo cú pháp `tên.họ` (chị chốt 13/12/2026); trùng domain có sẵn thì thêm số (tuan.truong2). */
  var managers = {
    'tai.nguyen5': { name: 'Nguyễn Văn Tài', login: 'tai.nguyen5' },
    'phuong.nguyen56': { name: 'Nguyễn Thị Phương', login: 'phuong.nguyen56' },
    'trung.hoang3': { name: 'Hoàng Minh Trung', login: 'trung.hoang3' },
    'toan.nguyen25': { name: 'Nguyễn Đức Toàn', login: 'toan.nguyen25' },
    'cham.nguyen1': { name: 'Nguyễn Thị Châm', login: 'cham.nguyen1' },
    'phuong.tran23': { name: 'Trần Thu Phương', login: 'phuong.tran23' },
    'minh.dang2': { name: 'Đặng Quang Minh', login: 'minh.dang2' },
    'phu.tran3': { name: 'Trần Hữu Phú', login: 'phu.tran3' },
    'anh.pham14': { name: 'Phạm Tuấn Anh', login: 'anh.pham14' },
    'tung.nguyen16': { name: 'Nguyễn Thanh Tùng', login: 'tung.nguyen16' },
    'tuan.truong': { name: 'Trương Anh Tuấn', login: 'tuan.truong' },
    'nguyen-khanh-toan': { name: 'Nguyễn Khánh Toàn', login: 'toan.nguyen' },
    'duong-boi-hang': { name: 'Đường Bội Hằng', login: 'hang.duong' },
    'nguyen-thi-tra': { name: 'Nguyễn Thị Trà', login: 'tra.nguyen' },
    'duong-thanh-dang': { name: 'Dương Thanh Đăng', login: 'dang.duong' },
    'chung-tien-minh-tri': { name: 'Chung Tiến Minh Trí', login: 'tri.chung' },
    'truong-viet-tuan': { name: 'Trương Viết Tuấn', login: 'tuan.truong2' },
    'do-khac-cuong': { name: 'Đỗ Khắc Cường', login: 'cuong.do' },
    'nguyen-linh-trang': { name: 'Nguyễn Linh Trang', login: 'trang.nguyen' },
    'pham-quoc-anh-ngu': { name: 'Phạm Quốc Anh Ngữ', login: 'ngu.pham' }
  };

  var PS = 'Payment Services';
  var trainees = [
    { id: 't1', name: 'Lê Tú Quyên', login: 'quyen.le', ini: 'LQ', div: PS, dept: 'Payment Platform', pos: 'Trainee - Product', lm: 'tai.nguyen5', lm2: 'nguyen-khanh-toan', hod: 'do-khac-cuong' },
    { id: 't2', name: 'Nguyễn Trần Ngân Hà', login: 'ha.nguyen30', ini: 'NH', div: PS, dept: 'SME', pos: 'Trainee - Product', lm: 'phuong.nguyen56', lm2: 'duong-boi-hang', hod: 'nguyen-linh-trang' },
    { id: 't3', name: 'Nguyễn Hoàng Sơn', login: 'son.nguyen26', ini: 'NS', div: PS, dept: 'SME', pos: 'Trainee - Product', lm: 'trung.hoang3', lm2: 'duong-boi-hang', hod: 'nguyen-linh-trang' },
    { id: 't4', name: 'Trần Phú Khang', login: 'khang.tran7', ini: 'TK', div: PS, dept: 'SME', pos: 'Trainee - Product', lm: 'toan.nguyen25', lm2: 'nguyen-thi-tra', hod: 'nguyen-linh-trang' },
    { id: 't5', name: 'Nguyễn Đỗ Lê Vy', login: 'vy.nguyen10', ini: 'NV', div: PS, dept: 'Online Payment', pos: 'Trainee - Product', lm: 'cham.nguyen1', lm2: 'duong-thanh-dang', hod: 'duong-thanh-dang' },
    { id: 't6', name: 'Bùi Gia Nghi', login: 'nghi.bui', ini: 'BN', div: PS, dept: 'Online Payment', pos: 'Trainee - Product', lm: 'phuong.tran23', lm2: 'duong-thanh-dang', hod: 'duong-thanh-dang' },
    { id: 't7', name: 'Đoàn Phương Linh', login: 'linh.doan3', ini: 'ĐL', div: PS, dept: 'EPS', pos: 'Trainee - Project Management', lm: 'minh.dang2', lm2: 'duong-boi-hang', hod: 'pham-quoc-anh-ngu' },
    { id: 't8', name: 'Nguyễn Thị Thu Trang', login: 'trang.nguyen47', ini: 'NT', div: PS, dept: 'Social Payment', pos: 'Trainee - Product', lm: 'phu.tran3', lm2: 'chung-tien-minh-tri', hod: 'chung-tien-minh-tri' },
    { id: 't9', name: 'Lê Nhật Thư', login: 'thu.le7', ini: 'LT', div: PS, dept: 'Online Payment', pos: 'Trainee - Growth', lm: 'anh.pham14', lm2: 'duong-thanh-dang', hod: 'duong-thanh-dang' },
    { id: 't10', name: 'Phạm Nam Phương', login: 'phuong.pham12', ini: 'PP', div: PS, dept: 'Payment Platform', pos: 'Trainee - Product', lm: 'tung.nguyen16', lm2: 'nguyen-khanh-toan', hod: 'do-khac-cuong' },
    { id: 't11', name: 'Lê Nam Tuyên', login: 'tuyen.le5', ini: 'LT', div: PS, dept: 'SME', pos: 'Trainee - Product', lm: 'tuan.truong', lm2: 'truong-viet-tuan', hod: 'nguyen-linh-trang' }
  ];

  /* Mục tiêu (đã duyệt) của từng trainee. Trainee không có trong bảng dưới dùng bộ mục tiêu chung theo vị trí. */
  function g(id, type, title, result, prio) {
    return { id: id, type: type, title: title, result: result, status: 'approved', s: '01/08', e: '28/02', prio: prio || null, comments: [] };
  }
  var goals = {
    t2: [
      g('t2g1', 'what', 'Ra mắt luồng mở ví doanh nghiệp SME trên app MoMo', 'Luồng mở ví SME đi vào vận hành trước 31/12/2026, tỉ lệ hoàn tất hồ sơ đạt 60% trong tháng đầu.', 'h'),
      g('t2g2', 'what', 'Xây bộ chỉ số theo dõi phễu kích hoạt merchant SME', 'Dashboard phễu kích hoạt cập nhật hằng ngày, được team SME dùng trong họp tuần từ tháng 11/2026.', 'm'),
      g('t2g3', 'dev', 'Nâng cao kỹ năng viết PRD và làm việc với team kỹ thuật', 'Viết hoàn chỉnh 2 PRD được Product Lead duyệt, nhận phản hồi định kỳ từ mentor mỗi tháng.')
    ],
    t3: [
      g('t3g1', 'what', 'Tối ưu luồng thanh toán QR cho cửa hàng SME', 'Giảm 15% tỉ lệ thoát ở bước xác nhận thanh toán QR so với tháng 08/2026.', 'h'),
      g('t3g2', 'what', 'Thu thập và tổng hợp phản hồi của 30 merchant SME', 'Báo cáo insight từ 30 buổi phỏng vấn merchant, chuyển thành 5 đề xuất vào backlog.', 'm'),
      g('t3g3', 'dev', 'Học phân tích dữ liệu bằng SQL', 'Hoàn thành khóa SQL nội bộ và tự viết truy vấn cho báo cáo tuần của team.')
    ],
    t4: [
      g('t4g1', 'what', 'Chuẩn hóa quy trình onboard merchant SME qua đối tác', 'Tài liệu quy trình được duyệt và áp dụng cho 3 đối tác trước 30/11/2026.', 'm'),
      g('t4g2', 'what', 'Theo dõi và báo cáo chỉ số giao dịch của nhóm merchant mới', 'Báo cáo tuần đúng hạn, nêu được nguyên nhân khi chỉ số giảm quá 10%.', 'l'),
      g('t4g3', 'dev', 'Rèn kỹ năng trình bày trước stakeholder', 'Tự trình bày 3 buổi review sản phẩm với stakeholder, nhận góp ý từ mentor sau mỗi buổi.')
    ],
    t11: [
      g('t11g1', 'what', 'Triển khai tính năng hóa đơn điện tử cho merchant SME', 'Tính năng hóa đơn điện tử ra mắt cho 500 merchant thí điểm trong Q4/2026.', 'h'),
      g('t11g2', 'what', 'Đo lường mức độ hài lòng của merchant với tính năng mới', 'Khảo sát CSAT sau 30 ngày ra mắt, đạt tối thiểu 4/5.', 'm'),
      g('t11g3', 'dev', 'Tìm hiểu nghiệp vụ thuế và hóa đơn cho doanh nghiệp nhỏ', 'Hoàn thành 2 buổi học với team Tài chính và tổng hợp tài liệu dùng chung cho team.')
    ],
    t7: [
      g('t7g1', 'what', 'Điều phối dự án tích hợp cổng thanh toán cho 2 đối tác EPS', 'Hai đối tác go-live đúng kế hoạch, không trễ mốc nào quá 1 tuần.', 'h'),
      g('t7g2', 'what', 'Chuẩn hóa mẫu báo cáo tiến độ dự án của team', 'Mẫu báo cáo mới được cả team dùng từ tháng 10/2026.', 'm'),
      g('t7g3', 'dev', 'Lấy chứng chỉ quản lý dự án cơ bản', 'Hoàn thành khóa PM nội bộ và áp dụng vào dự án đang phụ trách.')
    ]
  };
  function defaultGoals(t) {
    return [
      g(t.id + 'g1', 'what', 'Hoàn thành dự án được giao trong team ' + t.dept, 'Dự án hoàn thành đúng kế hoạch, được Quản lý trực tiếp xác nhận kết quả.', 'h'),
      g(t.id + 'g2', 'what', 'Theo dõi chỉ số vận hành chính của team ' + t.dept, 'Báo cáo chỉ số định kỳ đúng hạn và nêu được đề xuất cải thiện.', 'm'),
      g(t.id + 'g3', 'dev', 'Phát triển kỹ năng chuyên môn theo lộ trình Talent X', 'Hoàn thành các khóa học bắt buộc của chương trình và nhận phản hồi định kỳ từ mentor.')
    ];
  }
  trainees.forEach(function (t) { t.goals = goals[t.id] || defaultGoals(t); });
  // Không Tự đánh giá và thiếu mục tiêu (chị chốt 25/12/2026): t8 có Mục tiêu phát triển đang chờ QLTT duyệt, t6 chưa có mục tiêu nào
  trainees.forEach(function (t) {
    if (t.id === 't6') t.goals = [];
    if (t.id === 't8') t.goals[2].status = 'pending';
  });

  /* Lịch Final review theo slide Final review for MoMo Talent 2026. Mỗi bước hết hạn lúc 18:00 ngày `to`. */
  var steps = [
    { key: 'self', from: '2027-01-11', to: '2027-01-29' },
    { key: 'lm', from: '2027-02-01', to: '2027-02-26' },
    { key: 'lm2', from: '2027-03-01', to: '2027-03-05' },
    { key: 'hod', from: '2027-03-08', to: '2027-03-12' },
    { key: 'publish', from: '2027-03-15', to: '2027-03-19' }
  ];

  /* Bài đánh giá đã có sẵn. `at` là ngày gửi: màn chỉ thấy bài có `at` không sau ngày đang xem.
     self: Tự đánh giá Performance của trainee. lm: Performance + hai tiêu chí Potential (la, asp) và nhận xét chung (potComment); lm2, hod: Performance +
     Overall Potential (pot); gradPick: kết quả tự chọn khác ma trận. justification: lý do lựa chọn kết quả (§6). */
  function self(at, s, cm) {
    return { at: at, goalScores: s.goals, howScores: s.how, comments: cm, overall: { score: s.overall, comment: s.overallCmt } };
  }
  var reviews = {
    t2: {
      self: self('2027-01-25', { goals: { t2g1: 5, t2g2: 4, t2g3: 4 }, how: [5, 4, 4, 5, 5], overall: 4.5,
          overallCmt: 'Em hoàn thành vượt mục tiêu chính và chủ động nhận thêm phần việc báo cáo phễu cho cả team.' },
        { what: 'Luồng mở ví SME ra mắt sớm 2 tuần, tỉ lệ hoàn tất hồ sơ đạt 68%.', dev: 'Hai PRD đã được duyệt, em vẫn cần luyện thêm phần ước lượng.', how: 'Em luôn đặt trải nghiệm merchant lên trước khi chốt giải pháp.' }),
      lm: { at: '2027-02-12', goalScores: { t2g1: 5, t2g2: 4, t2g3: 4 }, howScores: [5, 4, 4, 5, 4],
        comments: { what: 'Kết quả vượt mục tiêu, số liệu rõ ràng.', dev: 'Tiến bộ nhanh về PRD, cần thêm kinh nghiệm ước lượng.', how: 'Thể hiện tốt tinh thần khách hàng và học hỏi.' },
        perf: 4.5, perfComment: 'Ngân Hà đã vận hành như một Product Owner độc lập ở mảng mở ví SME.',
        la: 'high', asp: 'high',
        potComment: 'Nắm nghiệp vụ SME rất nhanh và áp dụng ngay vào luồng mới. Chủ động xin thêm phần việc báo cáo phễu cho cả team.',
        justification: 'Ngân Hà đang tự chịu trách nhiệm một luồng sản phẩm hoàn chỉnh, kết quả vượt mục tiêu và đã dẫn dắt các buổi review với stakeholder. Mức Grade 2 phản ánh đúng phạm vi công việc hiện tại.' },
      lm2: { at: '2027-03-03', perf: 4.5, perfComment: 'Đồng ý với đánh giá của QLTT về kết quả công việc.',
        pot: 'high', potComment: 'Học nhanh, chuyển được kinh nghiệm sang bài toán mới; cần chủ động đề xuất việc thử thách hơn.',
        justification: 'Performance 4.5 và Potential High, phạm vi công việc đã tương đương Grade 2 trong team SME.' }
    },
    t3: {
      self: self('2027-01-28', { goals: { t3g1: 4, t3g2: 4, t3g3: 3 }, how: [4, 4, 4, 3, 4], overall: 3.5,
          overallCmt: 'Em đạt các mục tiêu chính, phần SQL còn cần luyện thêm.' },
        { what: 'Tỉ lệ thoát giảm 12%, chưa đạt 15% như mục tiêu.', dev: 'Đã xong khóa SQL, đang tự viết truy vấn đơn giản.', how: 'Em phối hợp tốt với team kỹ thuật.' }),
      lm: { at: '2027-02-20', goalScores: { t3g1: 3, t3g2: 4, t3g3: 3 }, howScores: [4, 3, 4, 3, 4],
        comments: { what: 'Kết quả gần đạt, cách làm có phương pháp.', dev: 'Cần tự chủ hơn với dữ liệu.', how: 'Tinh thần đồng đội tốt.' },
        perf: 3.5, perfComment: 'Sơn hoàn thành tốt công việc được giao, cần chủ động hơn ở phần dữ liệu.',
        la: 'mid', asp: 'mid', potComment: 'Học được việc mới khi có hướng dẫn. Nhận việc thử thách khi được khuyến khích.' }
    },
    t4: {
      self: self('2027-01-22', { goals: { t4g1: 3, t4g2: 3, t4g3: 3 }, how: [3, 3, 4, 3, 3], overall: 3,
          overallCmt: 'Em hoàn thành quy trình onboard, báo cáo tuần còn trễ vài lần.' },
        { what: 'Quy trình đã áp dụng cho 2 đối tác.', dev: 'Đã trình bày 2 buổi review.', how: 'Em cố gắng hỗ trợ đồng đội.' }),
      lm: { at: '2027-02-15', goalScores: { t4g1: 3, t4g2: 2, t4g3: 3 }, howScores: [3, 3, 3, 2, 3],
        comments: { what: 'Chưa đạt mốc 3 đối tác, báo cáo nhiều lần trễ.', dev: 'Cần chuẩn bị kỹ hơn trước khi trình bày.', how: 'Cần chủ động hơn trong công việc.' },
        perf: 2.5, perfComment: 'Khang chưa đạt kết quả kỳ vọng ở cả hai mục tiêu công việc.',
        la: 'low', asp: 'mid', potComment: 'Còn khó áp dụng góp ý vào lần làm tiếp theo. Sẵn sàng nhận việc khi được giao.' },
      lm2: { at: '2027-03-02', perf: 3, perfComment: 'Kết quả ở mức đạt yêu cầu tối thiểu.',
        pot: 'low', potComment: 'Có tiến bộ trong tháng cuối nhưng ít chủ động tìm việc thử thách.' }
    },
    t7: {
      self: self('2027-01-27', { goals: { t7g1: 4, t7g2: 4, t7g3: 4 }, how: [4, 4, 5, 4, 4], overall: 4,
          overallCmt: 'Em điều phối hai dự án đúng mốc và chuẩn hóa được mẫu báo cáo cho team.' },
        { what: 'Hai đối tác go-live đúng kế hoạch.', dev: 'Đã hoàn thành khóa PM nội bộ.', how: 'Em giữ kết nối tốt giữa các bên.' }),
      lm: { at: '2027-02-16', goalScores: { t7g1: 4, t7g2: 4, t7g3: 4 }, howScores: [4, 4, 5, 4, 4],
        comments: { what: 'Điều phối tốt, giữ đúng tiến độ.', dev: 'Áp dụng kiến thức PM vào dự án thật.', how: 'Tinh thần đồng đội nổi bật.' },
        perf: 4, perfComment: 'Phương Linh làm tốt vai trò điều phối, các bên phối hợp nhịp nhàng.',
        la: 'high', asp: 'high', potComment: 'Thích nghi nhanh khi dự án đổi phạm vi. Luôn xin nhận thêm đầu việc mới.',
        // QLTT chọn kết quả khác ma trận (4.0 và High là Grade 1) nên có lý do lựa chọn (§6)
        gradPick: 'g2', justification: 'Phương Linh đã tự điều phối hai dự án với đối tác ngoài từ đầu đến khi go-live, phạm vi công việc tương đương vị trí Grade 2 trong team EPS.' }
    },
    t11: {
      lm: { at: '2027-02-18', goalScores: { t11g1: 3, t11g2: 3, t11g3: 4 }, howScores: [3, 4, 3, 3, 4],
        comments: { what: 'Tính năng ra mắt đúng hẹn, CSAT đạt 4.1.', dev: 'Tổng hợp tài liệu thuế rất hữu ích cho team.', how: 'Ham học hỏi, cần chủ động chia sẻ hơn.' },
        perf: 3, perfComment: 'Tuyên hoàn thành các mục tiêu chính dù không nộp Tự đánh giá.',
        la: 'mid', asp: 'high', potComment: 'Học nghiệp vụ mới khi có hướng dẫn. Chủ động nhận phần việc khó của team.' }
    },
    t1: { self: self('2027-01-26', { goals: { t1g1: 4, t1g2: 4, t1g3: 4 }, how: [4, 4, 4, 4, 4], overall: 4, overallCmt: '' }, {}) },
    t5: { self: self('2027-01-24', { goals: { t5g1: 4, t5g2: 3, t5g3: 4 }, how: [4, 4, 4, 4, 4], overall: 3.5, overallCmt: '' }, {}) },
    t9: { self: self('2027-01-27', { goals: { t9g1: 4, t9g2: 4, t9g3: 3 }, how: [4, 4, 4, 3, 4], overall: 4, overallCmt: '' }, {}) },
    t10: { self: self('2027-01-28', { goals: { t10g1: 3, t10g2: 4, t10g3: 3 }, how: [4, 3, 4, 3, 4], overall: 3.5, overallCmt: '' }, {}) }
  };

  /* Kết quả của HOD do TR upload thay HOD (chị chốt 18/12/2026): `at` ngày TR member tải lên, `approvedAt` ngày TR manager duyệt (chưa có là
     chờ duyệt). Có ca có nhận xét chung của HOD và ca không có, để xem giao diện cả hai. */
  // Giờ gửi của bài có sẵn, để box đang chỉnh sửa và lịch sử chỉnh sửa ghi đủ giờ như YER (chị góp ý 18/12/2026)
  var SENT_AT = { lm: '16:30', lm2: '10:15' };
  Object.keys(reviews).forEach(function (tid) {
    ['lm', 'lm2'].forEach(function (r) { if (reviews[tid][r] && !reviews[tid][r].time) reviews[tid][r].time = SENT_AT[r]; });
  });

  var hodUploads = {
    t2: { perf: 4.5, pot: 'high', grad: 'g2', comment: 'Đồng ý đề xuất Grade 2. Ngân Hà đã tự vận hành một luồng sản phẩm, cần tiếp tục rèn kỹ năng dẫn dắt nhóm.',
      at: '2027-03-13', by: 'thu.tran', approvedAt: '2027-03-13', approvedBy: 'nam.le' },
    t11: { perf: 3, pot: 'mid', grad: 'g1', comment: '', at: '2027-03-13', by: 'thu.tran', approvedAt: '2027-03-13', approvedBy: 'nam.le' },
    t4: { perf: 3, pot: 'low', grad: 'fail', comment: 'Thống nhất với QL2.', at: '2027-03-13', by: 'thu.tran' }
  };
  /* File mẫu TR member tải lên trong demo TX-08: kết quả HOD gửi TR sau buổi đánh giá offline */
  // t6, t8 đã dừng quy trình nên không có trong file mẫu
  var trFile = {
    t1: { perf: 4, pot: 'mid', grad: 'g1', comment: '' },
    t3: { perf: 3.5, pot: 'mid', grad: 'g1', comment: 'Sơn tiến bộ rõ ở nửa sau chương trình.' },
    t4: { perf: 3, pot: 'low', grad: 'fail', comment: 'Thống nhất với QL2.' },
    t5: { perf: 3.5, pot: 'high', grad: 'g1', comment: '' },
    t7: { perf: 4, pot: 'high', grad: 'g2', comment: 'Đồng ý với đề xuất Grade 2 của QLTT.' },
    t9: { perf: 4, pot: 'mid', grad: 'g1', comment: '' },
    t10: { perf: 3.5, pot: 'mid', grad: 'g1', comment: '' }
  };
  /* Người dùng màn TX-08 (vai HR, nhóm Total Rewards) */
  var tr = {
    member: { id: 'tr-member', name: 'Trần Minh Thư', login: 'thu.tran', role: 'TR member' },
    manager: { id: 'tr-manager', name: 'Lê Hoàng Nam', login: 'nam.le', role: 'TR manager' }
  };

  /* Kết quả Đánh giá giữa kỳ (Mid point review) theo khuôn PMS_MYR của tab Giữa năm. */
  var myr = {
    t1: { submitted: true, nv: 4, lm1: 4, lm2: null, hod: null, final: 4 },
    t2: { submitted: true, nv: 4, lm1: 4.5, lm2: 4.5, hod: null, final: 4.5 },
    t3: { submitted: true, nv: 3.5, lm1: 3.5, lm2: null, hod: null, final: 3.5 },
    t4: { submitted: true, nv: 3.5, lm1: 3, lm2: 3, hod: null, final: 3 },
    t5: { submitted: true, nv: 4, lm1: 4, lm2: null, hod: null, final: 4 },
    t6: { submitted: false, nv: null, lm1: null, lm2: null, hod: null, final: null },
    t7: { submitted: true, nv: 4, lm1: 4, lm2: null, hod: null, final: 4 },
    t8: { submitted: true, nv: 4, lm1: 4, lm2: null, hod: null, final: 4 },
    t9: { submitted: true, nv: 3.5, lm1: 3.5, lm2: null, hod: null, final: 3.5 },
    t10: { submitted: true, nv: 4, lm1: 4, lm2: null, hod: null, final: 4 },
    t11: { submitted: false, nv: null, lm1: 3.5, lm2: null, hod: null, final: 3.5 }
  };

  /* Người đăng nhập được ở thanh demo: đủ các cấp quản lý của 4 trainee có HOD là Nguyễn Linh Trang.
     Đường Bội Hằng là Upper LM của 3 trainee (Đoàn Phương Linh có HOD khác), đúng theo bảng nguồn.
     phu.tran3 (t8), phuong.tran23 (t6): QLTT của hai trainee không Tự đánh giá và thiếu mục tiêu. */
  var personas = ['phuong.nguyen56', 'trung.hoang3', 'toan.nguyen25', 'tuan.truong', 'phu.tran3', 'phuong.tran23',
    'duong-boi-hang', 'nguyen-thi-tra', 'truong-viet-tuan', 'nguyen-khanh-toan', 'nguyen-linh-trang'];

  /* Thanh demo (chép cách của yer-demo.js, chị duyệt 13/12/2026).
     TX-05: chọn người đăng nhập và ngày hệ thống (thanh kéo trong `demoRange`, nút giai đoạn theo `steps`), không có tình huống.
     TX-06: tình huống của màn chi tiết, nhóm theo `subgroups` (Trước / Trong / Sau bước của vai), trong nhóm xếp theo ngày.
     Mỗi tình huống là một giao diện ở một ngày: đăng nhập `persona`, ngày `date`, trainee `emp`; `check` là dòng Cần xem.
     Chuyển tình huống không xóa dữ liệu chị nhập, để thấy cấp sau nhận kết quả của cấp trước; `Làm lại tình huống` xóa thao tác
     trên trainee đang xem. Các tình huống đi theo Nguyễn Hoàng Sơn qua từng cấp, thêm các ca riêng của trainee khác. */
  var demoRange = { from: '2027-01-04', to: '2027-03-19' };
  var subgroups = [
    { id: 'lm-pre', vi: 'QLTT - Trước bước Quản lý trực tiếp' },
    { id: 'lm-in', vi: 'QLTT - Trong bước Quản lý trực tiếp' },
    { id: 'lm-post', vi: 'QLTT - Sau bước Quản lý trực tiếp' },
    { id: 'lm2-pre', vi: 'Quản lý cấp 2 - Trước bước Quản lý cấp 2' },
    { id: 'lm2-in', vi: 'Quản lý cấp 2 - Trong bước Quản lý cấp 2' },
    { id: 'lm2-post', vi: 'Quản lý cấp 2 - Sau bước Quản lý cấp 2' },
    { id: 'hod-pre', vi: 'HOD - Trước bước HOD' },
    { id: 'hod-in', vi: 'HOD - Trong bước HOD' },
    { id: 'hod-post', vi: 'HOD - Sau bước HOD' }
  ];
  var scenarios = [
    { id: 'lm01', sub: 'lm-pre', persona: 'trung.hoang3', date: '2027-01-20', emp: 't3',
      vi: 'Trainee chưa hoàn thành Tự đánh giá',
      check: 'Box vàng Nhân viên chưa Tự đánh giá kèm hạn chót; QLTT chưa đánh giá được.' },
    { id: 'lm02', sub: 'lm-in', persona: 'trung.hoang3', date: '2027-02-10', emp: 't3',
      vi: 'Trainee đã tự đánh giá, QLTT cần đánh giá',
      check: 'Box vàng có hướng dẫn (1) Performance, (2) Potential; chọn High, Mid, Low thì hiện định nghĩa; Kết quả tốt nghiệp tự tính, chọn kết quả khác thì phải ghi lý do.' },
    { id: 'lm03', sub: 'lm-in', persona: 'tuan.truong', date: '2027-02-10', emp: 't11',
      vi: 'Trainee không tự đánh giá, QLTT vẫn đánh giá',
      check: 'Box vàng có hướng dẫn đánh giá; dòng cuối ghi nhân viên không Tự đánh giá và quy trình sẽ dừng nếu QLTT không đánh giá trước hạn chót.' },
    { id: 'lm06', sub: 'lm-in', persona: 'phu.tran3', date: '2027-02-10', emp: 't8',
      vi: 'Trainee không tự đánh giá, thiếu Mục tiêu phát triển',
      check: 'Box vàng ghi mục tiêu còn thiếu, chưa có ô chấm điểm và nút gửi. Bấm Danh sách mục tiêu, duyệt mục tiêu đang chờ rồi quay lại: box đổi sang hướng dẫn đánh giá.' },
    { id: 'lm07', sub: 'lm-in', persona: 'phuong.tran23', date: '2027-02-10', emp: 't6',
      vi: 'Trainee không tự đánh giá, chưa có mục tiêu nào',
      check: 'Box vàng ghi thiếu cả Mục tiêu công việc và Mục tiêu phát triển; chưa có ô chấm điểm và nút gửi.' },
    { id: 'lm04', sub: 'lm-in', persona: 'toan.nguyen25', date: '2027-02-24', emp: 't4',
      vi: 'QLTT đã gửi, kết quả Not pass, còn hạn chỉnh sửa',
      check: 'Box xanh QLTT đã hoàn thành đánh giá, có thể chỉnh sửa tới hạn chót và nút Chỉnh sửa; các ô chỉ xem.' },
    { id: 'lm05', sub: 'lm-post', persona: 'trung.hoang3', date: '2027-03-03', emp: 't3',
      vi: 'Sau bước QLTT, chỉ xem',
      check: 'Box xanh đang chờ QL2 đánh giá; kết quả của QLTT chỉ còn để xem.' },
    { id: 'lm08', sub: 'lm-post', persona: 'phu.tran3', date: '2027-03-03', emp: 't8',
      vi: 'Trainee và QLTT đều không đánh giá: Dừng quy trình',
      check: 'Box Dừng quy trình kèm lý do; mọi ô chỉ xem; Quản lý cấp 2 không đánh giá được.' },
    { id: 'lm2-01', sub: 'lm2-pre', persona: 'duong-boi-hang', date: '2027-02-24', emp: 't3',
      vi: 'QLTT đã gửi, QL2 chưa tới bước',
      check: 'Box xanh QLTT đã hoàn thành đánh giá; QL2 chỉ xem.' },
    { id: 'lm2-02', sub: 'lm2-in', persona: 'duong-boi-hang', date: '2027-03-03', emp: 't3',
      vi: 'QL2 cần đánh giá',
      check: 'Box vàng có hướng dẫn cho QL2; chọn Overall Potential thì hiện định nghĩa; đủ hai phần thì ô của QL2 ở mục Kết quả tốt nghiệp có kết quả, chọn lại được.' },
    { id: 'lm2-03', sub: 'lm2-in', persona: 'duong-boi-hang', date: '2027-03-03', emp: 't2',
      vi: 'QL2 đã gửi, kết quả Pass - Grade 2',
      check: 'Mục Kết quả tốt nghiệp: QLTT và QL2 cùng Pass - Grade 2, mỗi cấp có Lý do lựa chọn kết quả.' },
    { id: 'lm2-04', sub: 'lm2-in', persona: 'duong-boi-hang', date: '2027-03-03', emp: 't7',
      vi: 'QLTT chọn kết quả khác ma trận, QL2 cần đánh giá',
      check: 'Ô của QLTT ở mục Kết quả tốt nghiệp là Pass - Grade 2, ghi kết quả theo ma trận là Pass - Grade 1 và có Lý do lựa chọn kết quả.' },
    { id: 'lm2-05', sub: 'lm2-in', persona: 'nguyen-khanh-toan', date: '2027-03-03', emp: 't1',
      vi: 'QLTT không đánh giá, QL2 vẫn đánh giá',
      check: 'Các ô của QLTT để trống; QL2 vẫn chọn Điểm toàn diện, Overall Potential và có kết quả tốt nghiệp như bình thường.' },
    { id: 'lm2-06', sub: 'lm2-post', persona: 'nguyen-thi-tra', date: '2027-03-09', emp: 't4',
      vi: 'Sau bước QL2, chỉ xem',
      check: 'Box xanh đang chờ HOD đánh giá; QL2 xem được kết quả của mình và của QLTT.' },
    { id: 'hod01', sub: 'hod-pre', persona: 'nguyen-linh-trang', date: '2027-03-03', emp: 't3',
      vi: 'QLTT đã gửi, HOD chưa tới bước',
      check: 'Box vàng đang chờ QL2 đánh giá; HOD chỉ xem.' },
    { id: 'hod02', sub: 'hod-in', persona: 'nguyen-linh-trang', date: '2027-03-09', emp: 't3',
      vi: 'HOD đánh giá ngoài hệ thống',
      check: 'Box vàng Đang chờ HOD đánh giá kèm hạn chót, không nhắc bước TR; không có ô nhập, ô của HOD để trống.' },
    { id: 'hod03', sub: 'hod-post', persona: 'nguyen-linh-trang', date: '2027-03-13', emp: 't3',
      vi: 'Hết hạn bước HOD, chưa có kết quả',
      check: 'Box vẫn ghi Đang chờ HOD đánh giá kèm hạn chót tới khi có kết quả; ô của HOD để trống.' },
    { id: 'hod04', sub: 'hod-post', persona: 'nguyen-linh-trang', date: '2027-03-13', emp: 't4',
      vi: 'TR đã upload nhưng chưa duyệt',
      check: 'Box vẫn ghi Đang chờ HOD đánh giá; kết quả chưa hiện ở ô của HOD tới khi TR manager duyệt ở TX-08.' },
    { id: 'hod05', sub: 'hod-post', persona: 'nguyen-linh-trang', date: '2027-03-13', emp: 't2',
      vi: 'TR đã duyệt kết quả, HOD có nhận xét',
      check: 'Ô của HOD có Performance, Potential, kết quả tốt nghiệp và Nhận xét chung của HOD, ghi kết quả do TR upload thay HOD.' },
    { id: 'hod06', sub: 'hod-post', persona: 'nguyen-linh-trang', date: '2027-03-13', emp: 't11',
      vi: 'TR đã duyệt kết quả, HOD không có nhận xét',
      check: 'Ô của HOD có Performance, Potential, kết quả tốt nghiệp; Nhận xét chung của HOD là dấu gạch.' },
    { id: 'hod07', sub: 'hod-post', persona: 'nguyen-linh-trang', date: '2027-03-16', emp: 't2',
      vi: 'Đã công bố kết quả',
      check: 'Box xanh Đã công bố kết quả; kết quả của HOD là kết quả cuối cùng; mọi ô chỉ xem.' }
  ];

  window.PMS_TALENT = {
    program: 'MoMo Talent 2026',
    managers: managers,
    trainees: trainees,
    steps: steps,
    reviews: reviews,
    hodUploads: hodUploads,
    trFile: trFile,
    tr: tr,
    myr: myr,
    personas: personas,
    demoRange: demoRange,
    subgroups: subgroups,
    scenarios: scenarios,
    defaults: { persona: 'nguyen-linh-trang', date: '2027-03-09' }
  };
})();
