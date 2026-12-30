/* ═══════════════════════════════════════════════════════════
   YER 2026 — dữ liệu bổ sung cho Đánh giá cuối năm
   Nguyên tắc: KHÔNG sửa assets/employees-data.js.
   File này chỉ THÊM: nhân sự mới (y*), sự kiện YER, kịch bản demo.
   Spec: YER-SPEC.md
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 1. Timeline kỳ đánh giá ────────────────────────────── */
  /* ── Người thực hiện từng bước ──
     Dải quy trình hiện domain cụ thể của từng vai để người xem biết đang chờ ai.
     Quản lý trực tiếp và cấp 2 lấy từ chính hồ sơ nhân viên; ba vai còn lại dùng chung
     cho toàn công ty nên đặt ở đây. Bước Công bố kết quả KHÔNG hiện domain. */
  window.PMS_YER_ACTORS = {
    lm:  { name: 'Lê Thị Thanh',      login: 'thanh.le',    ini: 'LT' },
    lm2: { name: 'Nguyễn Hải Đăng',  login: 'dang.nguyen', ini: 'NĐ' },
    hod: { name: 'Phạm Quốc Anh',     login: 'anh.pham',    ini: 'PA' },
    tr:  { name: 'Vũ Minh Châu',      login: 'chau.vu',     ini: 'VC' },
    hrd: { name: 'Đặng Thu Hà',      login: 'ha.dang',     ini: 'ĐH' }
  };

  window.PMS_YER_TIMELINE = {
    cycle: 'YER 2026',
    cycleLabel: { vi: 'Đánh giá cuối năm 2026', en: 'Year-End Review 2026' },
    mgrCutoff: '2026-12-31',       // sau ngày này LM đang phụ trách là người đánh giá
    onboardCutoff: '2026-10-01',   // onboard sau ngày này không thuộc kỳ cuối năm
    myrOnboardCutoff: '2026-04-01', // onboard sau ngày này không thuộc kỳ giữa năm
    steps: [
      { key: 'self',    from: '2027-01-05', to: '2027-01-18', vi: 'Tự đánh giá',            en: 'Self Assessment' },
      { key: 'lm',      from: '2027-01-19', to: '2027-02-08', vi: 'QLTT',                   en: 'Line Manager' },
      { key: 'lm2',     from: '2027-02-09', to: '2027-02-22', vi: 'QL cấp 2',               en: 'Second-level Manager' },
      { key: 'hod',     from: '2027-02-23', to: '2027-03-08', vi: 'HOD',                    en: 'Head of Division' },
      { key: 'tr',      from: '2027-03-09', to: '2027-03-22', vi: 'Total Reward tải điểm',  en: 'Total Reward Upload' },
      { key: 'hrd',     from: '2027-03-23', to: '2027-04-05', vi: 'HR Director duyệt',      en: 'HR Director Approval' },
      { key: 'publish', from: '2027-04-06', to: '2027-04-06', vi: 'Công bố kết quả',        en: 'Publish Results' }
    ]
  };

  /* Ngày lễ không tính là ngày làm việc khi đếm ngày trễ và lịch nhắc nộp bổ sung (YER-SPEC §27.3).
     Dữ liệu mẫu cho prototype, bản thật lấy từ lịch nghỉ lễ HR công bố. */
  window.PMS_YER_HOLIDAYS = [
    '2027-01-01',
    '2027-02-05', '2027-02-08', '2027-02-09', '2027-02-10', '2027-02-11'
  ];

  /* Năm giá trị cốt lõi của MoMo, đúng câu chữ của tab Đánh giá giữa năm (M-06 #how-tbody). Một nguồn cho E-05 và M-06
     ở tab Đánh giá cuối năm (DS §20.1), chốt 02/10/2026. lines: ba ý mô tả, hiện cách nhau bằng xuống dòng. */
  window.PMS_CORE_VALUES = [
    { vi:'Tập trung vào khách hàng', en:'Customer focus', lines:[
      'Thấu hiểu khách hàng: Chúng tôi chủ động lắng nghe khách hàng và thấu hiểu các nhu cầu của họ.',
      'Nghĩ về khách hàng trước tiên: Chúng tôi cân nhắc góc nhìn của khách hàng trước tất cả góc nhìn khác trong quá trình ra quyết định.',
      'Cung cấp trải nghiệm khách hàng vượt trội: Chúng tôi nỗ lực hết mình để tạo ra trải nghiệm vượt xa kỳ vọng hợp lý của khách hàng.'] },
    { vi:'Đổi mới sáng tạo', en:'Innovation', lines:[
      'Chúng tôi được khuyến khích xây dựng tư duy khác biệt.',
      'Chúng tôi luôn hướng đến những sự thay đổi tích cực.',
      'Chúng tôi luôn trân trọng tất cả những ý tưởng, vì những thành công lớn đều khởi nguồn từ những ý tưởng nhỏ.'] },
    { vi:'Tinh thần đồng đội', en:'Teamwork', lines:[
      'Chúng tôi làm việc hướng về một mục tiêu chung.',
      'Chúng tôi tôn trọng đồng nghiệp và đánh giá cao tất cả những đóng góp từ họ.',
      'Chúng tôi nỗ lực thấu hiểu để hỗ trợ nhau tốt nhất.'] },
    { vi:'Thực thi xuất sắc', en:'Excellence', lines:[
      'Chúng tôi được trao quyền và luôn nỗ lực hết mình để vươn xa hơn, khám phá ra những tiềm năng của bản thân.',
      'Chúng tôi làm việc hiệu quả.',
      'Chúng tôi làm việc hết mình với thái độ trách nhiệm và tinh thần lãnh đạo tích cực.'] },
    { vi:'Tinh thần học hỏi không ngừng', en:'Constant learning', lines:[
      'Chúng tôi luôn chủ động nắm bắt cơ hội phát triển.',
      'Chúng tôi dám đối diện với thất bại và lựa chọn thái độ học hỏi từ những sai lầm.',
      'Chúng tôi mở rộng tầm nhìn để đón nhận những ý tưởng khác biệt.'] }
  ];

  /* ── 2. Thang điểm ──────────────────────────────────────── */
  /* Tên viết tắt của bộ phận trên danh sách M-05 (góp ý UT E7, chị chốt 16/12/2026). Tên không có ở đây thì giữ nguyên.
     Đây là bảng minh họa cho prototype; bản thật dùng mã bộ phận của HR. */
  window.PMS_ORG_SHORT = {
    'Backend': 'BE', 'Frontend': 'FE', 'Operations': 'Ops', 'Infrastructure': 'Infra',
    'Backend Core': 'BE Core', 'Frontend Web': 'FE Web', 'Frontend App': 'FE App', 'Data Platform': 'Data PF',
    'Payment Core': 'Pay Core', 'Service Quality': 'SQ', 'Merchant Support': 'MS', 'New Initiatives': 'NI'
  };
  window.PMS_RATING_SCALE = [
    { v: 1, vi: 'Không đạt yêu cầu', en: 'Does Not Meet Expectations',
      dvi: 'Không đáp ứng kỳ vọng hiệu quả công việc ở hầu hết các mục tiêu hoặc tiêu chuẩn yêu cầu. Cần có sự cải thiện ngay lập tức và duy trì liên tục.',
      den: 'Does not meet performance expectations on most goals or required standards. Immediate and sustained improvement is needed.' },
    { v: 2, vi: 'Hoàn thành một phần', en: 'Partially Meet Expectations',
      dvi: 'Chưa đáp ứng nhất quán các kỳ vọng về hiệu quả công việc. Đạt được một số mục tiêu nhưng chưa hoàn thành các mục tiêu khác. Cần cải thiện thêm ở những lĩnh vực cụ thể để đáp ứng đầy đủ kỳ vọng về hiệu quả công việc. Cần thay đổi một số hành vi để phù hợp với Giá trị cốt lõi.',
      den: 'Inconsistently meets performance expectations. Achieves some goals but falls short in others. Further improvement in specific areas is needed to fully meet performance expectations. Behaviors also need refining.' },
    { v: 3, vi: 'Hoàn thành kỳ vọng', en: 'Meet Expectations',
      dvi: 'Đáp ứng một cách ổn định và nhất quán tất cả các kỳ vọng về hiệu quả công việc trong chất lượng, hiệu suất và tiến độ, với các mục tiêu trọng yếu được hoàn thành. Thể hiện tốt các hành vi theo Giá trị cốt lõi.',
      den: 'Consistently meets all performance expectations in quality of work, efficiency, and timeliness, with critical goals achieved. Behaviors reflect core values.' },
    { v: 4, vi: 'Hoàn thành trên mức kỳ vọng', en: 'Exceed Expectations',
      dvi: 'Vượt trên kỳ vọng về hiệu quả công việc thông qua việc liên tục hoàn thành công việc chất lượng cao và đạt thành tích vượt chuẩn, đặc biệt ở các mục tiêu trọng yếu, góp phần đáng kể vào thành công của đội nhóm và tổ chức. Thể hiện rõ nét và nhất quán các hành vi theo Giá trị cốt lõi.',
      den: 'Exceeds job expectations through high-quality work and achievements that surpass standards, especially in critical goals, making significant contributions to team and organizational success. Demonstrates strong and consistent behaviors that reflect the Company’s core values.' },
    { v: 5, vi: 'Hoàn thành vượt xa kỳ vọng', en: 'Exceptionally Exceed Expectations',
      dvi: 'Đem lại kết quả xuất sắc vượt xa kỳ vọng trên mọi phương diện của vị trí, và góp phần thúc đẩy thành công của đội nhóm cũng như tổ chức thông qua các thành tựu quan trọng vượt ngoài phạm vi vai trò đảm nhiệm. Là hình mẫu thể hiện mẫu mực các Giá trị Cốt lõi của tổ chức, đồng thời truyền cảm hứng cho đồng nghiệp.',
      den: 'Delivers exceptional results that far exceed expectations across all dimensions of the position, and contributes to team and organizational success through major accomplishments beyond the scope of the role. Serve as a role model exemplifying the organization’s core values while inspiring colleagues.' }
  ];

  /* ── 3. Nhân sự thêm cho các tình huống YER ─────────────── */
  var LM = { name: 'Lê Thị Thanh', login: 'thanh.le', ini: 'LT' };
  var LM2 = { name: 'Mai Thị Hằng', login: 'hang.mai', ini: 'MH' };

  var NEW_EMPLOYEES = [
    { id: 'y1', name: 'Ngô Thanh Tùng', login: 'tung.ngo', ini: 'NT', div: 'ITC', dept: 'Backend', team: 'Payment', pos: 'Software Engineer', lvl: 'lm1', goals: [
      { id: 'yg1', type: 'what', title: 'Xây dựng service đối soát giao dịch liên ngân hàng', result: 'Đối soát tự động 100% giao dịch liên ngân hàng trong ngày T+1, sai lệch dưới 0.01%.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg2', type: 'dev', title: 'Hoàn thành khóa Distributed Systems nội bộ', result: 'Hoàn thành 8/8 buổi và bài tập cuối khóa đạt trên 80%.', status: 'draft', s: '01/02', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y2', name: 'Đỗ Thị Ngọc Hà', login: 'ha.do', ini: 'DH', div: 'ITC', dept: 'QA', team: 'Automation', pos: 'QA Engineer', lvl: 'lm1', maternity: true, goals: [
      { id: 'yg3', type: 'what', title: 'Chuẩn hóa bộ test case cho luồng nạp rút', result: 'Bộ test case bao phủ 90% luồng nạp rút, review và ký duyệt bởi trưởng nhóm QA.', status: 'approved', s: '01/01', e: '30/09', prio: 'h', comments: [] },
      { id: 'yg4', type: 'dev', title: 'Học và áp dụng Playwright cho automation', result: 'Chuyển đổi 30 test case trọng yếu sang Playwright, chạy ổn định trong CI.', status: 'approved', s: '01/01', e: '31/08', prio: null, comments: [] }
    ] },
    { id: 'y3', name: 'Trịnh Bảo Long', login: 'long.trinh', ini: 'TL', div: 'ITC', dept: 'Frontend', team: 'Growth', pos: 'Frontend Engineer', lvl: 'lm1', goals: [
      { id: 'yg5', type: 'what', title: 'Tối ưu trang landing chiến dịch: tăng conversion 20%', result: 'Conversion rate tăng từ 3.1% lên 3.8% đo qua A/B test 45 ngày.', status: 'approved', s: '01/01', e: '31/10', prio: 'h', comments: [] },
      { id: 'yg6', type: 'what', title: 'Chuẩn hóa component chiến dịch dùng lại được', result: '12 component tái sử dụng có tài liệu, được 3 team khác áp dụng.', status: 'approved', s: '01/03', e: '31/12', prio: 'm', comments: [] },
      { id: 'yg7', type: 'dev', title: 'Nâng năng lực performance profiling', result: 'Hoàn thành 4 case study tối ưu và chia sẻ nội bộ 1 buổi.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] }
    ] },
    { id: 'y4', name: 'Phùng Gia Bảo', login: 'bao.phung', ini: 'PB', div: 'ITC', dept: 'Data', team: 'Analytics', pos: 'Data Analyst', lvl: 'lm1', goals: [
      { id: 'yg8', type: 'what', title: 'Xây dashboard theo dõi hành vi người dùng mới', result: 'Dashboard phục vụ 5 team sản phẩm, cập nhật hằng ngày, độ trễ dưới 2 giờ.', status: 'approved', s: '01/01', e: '30/09', prio: 'h', comments: [] },
      { id: 'yg9', type: 'dev', title: 'Đạt chứng chỉ dbt Analytics Engineering', result: 'Thi đậu chứng chỉ trước 30/11/2026 và áp dụng vào ít nhất 2 pipeline.', status: 'approved', s: '01/01', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y5', name: 'Lâm Tuyết Nhi', login: 'nhi.lam', ini: 'LN', div: 'PM', dept: 'Product', team: 'Merchant', pos: 'Product Owner', lvl: 'lm1', goals: [
      { id: 'yg10', type: 'what', title: 'Ra mắt gói dịch vụ cho tiểu thương', result: 'Go-live Q3/2026, đạt 8.000 merchant kích hoạt trong 60 ngày đầu.', status: 'approved', s: '01/01', e: '30/09', prio: 'h', comments: [] },
      { id: 'yg11', type: 'dev', title: 'Nâng cao kỹ năng nghiên cứu người dùng', result: 'Chủ trì 6 buổi phỏng vấn merchant và tổng hợp báo cáo insight hằng quý.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] }
    ] },
    { id: 'y6', name: 'Hồ Đăng Khoa', login: 'khoa.ho', ini: 'HK', div: 'ITC', dept: 'DevOps', team: 'Platform', pos: 'SRE', lvl: 'lm1', resignFrom: '2027-02-15', goals: [
      { id: 'yg12', type: 'what', title: 'Giảm thời gian khôi phục sự cố xuống dưới 20 phút', result: 'MTTR trung bình dưới 20 phút trong 6 tháng liên tiếp, có runbook cho 20 sự cố phổ biến.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg13', type: 'dev', title: 'Hoàn thành chứng chỉ CKA', result: 'Thi đậu CKA trước 31/10/2026.', status: 'approved', s: '01/01', e: '31/10', prio: null, comments: [] }
    ] },
    { id: 'y7', name: 'Vương Khánh Chi', login: 'chi.vuong', ini: 'VC', div: 'ITC', dept: 'Frontend', team: 'Core', pos: 'Frontend Engineer', lvl: 'lm1', goals: [
      { id: 'yg14', type: 'what', title: 'Tham gia dự án chuyển đổi design system', result: 'Hoàn thành 15 màn hình theo design system mới trong quý đầu tiên.', status: 'approved', s: '01/11', e: '31/12', prio: 'm', comments: [] }
    ] },
    { id: 'y8', name: 'Chu Minh Khang', login: 'khang.chu', ini: 'CK', div: 'ITC', dept: 'Backend', team: 'Core', pos: 'Senior Software Engineer', lvl: 'lm1', goals: [
      { id: 'yg15', type: 'what', title: 'Tách module ví điện tử thành service độc lập', result: 'Service chạy độc lập, throughput 5.000 TPS, không phát sinh sự cố P1 trong 60 ngày.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg16', type: 'what', title: 'Chuẩn hóa observability cho nhóm Core', result: '100% service có trace, log, metric theo chuẩn chung.', status: 'approved', s: '01/02', e: '31/10', prio: 'm', comments: [] },
      { id: 'yg17', type: 'dev', title: 'Kèm cặp 2 kỹ sư mới', result: '2 kỹ sư hoàn thành lộ trình 6 tháng và tự chủ nhận task mức trung bình.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] }
    ] },
    { id: 'y9', name: 'Nguyễn Mai Anh', login: 'anh.nguyen', ini: 'NA', div: 'OPS', dept: 'Operations', team: 'Service Quality', pos: 'Operations Specialist', lvl: 'lm1', goals: [
      { id: 'yg30', type: 'what', title: 'Giảm tỷ lệ yêu cầu xử lý lại của khách hàng', result: 'Tỷ lệ xử lý lại dưới 4% trong quý IV/2026.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg31', type: 'dev', title: 'Nâng cao kỹ năng phân tích nguyên nhân gốc', result: 'Hoàn thành khóa RCA và chủ trì 3 buổi phân tích sự cố.', status: 'approved', s: '01/03', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y10', name: 'Trần Quốc Huy', login: 'huy.tran', ini: 'TH', div: 'ITC', dept: 'QA', team: 'Platform', pos: 'QA Engineer', lvl: 'lm1', goals: [
      { id: 'yg32', type: 'what', title: 'Tự động hóa kiểm thử hồi quy nền tảng', result: 'Tự động hóa 80% bộ regression và tích hợp vào CI.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg33', type: 'dev', title: 'Hoàn thành lộ trình kiểm thử hiệu năng', result: 'Hoàn thành khóa học và áp dụng cho 2 luồng trọng yếu.', status: 'draft', s: '01/04', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y11', name: 'Lê Minh Châu', login: 'chau.le', ini: 'LC', div: 'PM', dept: 'Product', team: 'New Initiatives', pos: 'Business Analyst', lvl: 'lm1', goals: [
    ] },
    { id: 'y12', name: 'Phạm Thu Trang', login: 'trang.pham', ini: 'PT', div: 'OPS', dept: 'Operations', team: 'Service Quality', pos: 'Senior Operations Specialist', lvl: 'lm1', goals: [
    ] },
    // y13, y14 — thiếu Mục tiêu công việc đã duyệt (WHAT còn ở bản nháp), đã có Mục tiêu phát triển.
    // Tách thành hai người để demo được cả hai thời điểm: còn hạn và quá hạn tự đánh giá.
    { id: 'y13', name: 'Bùi Hải Yến', login: 'yen.bui', ini: 'BY', div: 'PM', dept: 'Product', team: 'Lending', pos: 'Business Analyst', lvl: 'lm1', goals: [
      { id: 'yg34', type: 'what', title: 'Chuẩn hóa quy trình thẩm định hồ sơ vay', result: 'Rút ngắn thời gian thẩm định trung bình còn 2 giờ làm việc.', status: 'draft', s: '01/02', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg35', type: 'dev', title: 'Hoàn thành khóa phân tích rủi ro tín dụng', result: 'Hoàn thành khóa học và áp dụng vào 2 bộ tiêu chí thẩm định.', status: 'approved', s: '01/03', e: '30/11', prio: null, comments: [] }
    ] },
    // y15 — onboard 15/06/2026: sau hạn của kỳ giữa năm (01/04) nhưng trước hạn của
    // kỳ cuối năm (01/10), nên chỉ tham gia kỳ cuối năm.
    { id: 'y15', name: 'Võ Nhật Minh', login: 'minh.vo', ini: 'VM', div: 'ITC', dept: 'Backend', team: 'Growth', pos: 'Software Engineer', lvl: 'lm1', goals: [
      { id: 'yg38', type: 'what', title: 'Xây dựng API thử nghiệm tính năng giới thiệu bạn bè', result: 'API phục vụ được 3 chiến dịch, độ trễ P95 dưới 150ms.', status: 'approved', s: '01/07', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg39', type: 'dev', title: 'Hoàn thành lộ trình onboarding kỹ thuật', result: 'Hoàn thành 6 module và tự nhận task mức trung bình sau 3 tháng.', status: 'approved', s: '01/07', e: '31/12', prio: null, comments: [] }
    ] },
    // y16 — nộp bổ sung ở lần nhắc thứ 4 (YER-SPEC §27.3)
    { id: 'y16', name: 'Mạc Thùy Dung', login: 'dung.mac', ini: 'MD', div: 'PM', dept: 'Product', team: 'Wallet', pos: 'Product Analyst', lvl: 'lm1', goals: [
      { id: 'yg40', type: 'what', title: 'Chuẩn hóa bộ chỉ số theo dõi ví điện tử', result: 'Bộ 12 chỉ số được 4 nhóm sản phẩm dùng trong họp tuần.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg41', type: 'dev', title: 'Nâng cao kỹ năng phân tích thử nghiệm A/B', result: 'Hoàn thành khóa học và thiết kế 3 thử nghiệm cho nhóm Wallet.', status: 'approved', s: '01/03', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y14', name: 'Đinh Gia Hân', login: 'han.dinh', ini: 'GH', div: 'OPS', dept: 'Operations', team: 'Merchant Support', pos: 'Operations Specialist', lvl: 'lm1', goals: [
      { id: 'yg36', type: 'what', title: 'Giảm thời gian phản hồi yêu cầu của đối tác', result: 'Thời gian phản hồi trung bình dưới 3 giờ làm việc.', status: 'draft', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg37', type: 'dev', title: 'Nâng cao kỹ năng vận hành công cụ hỗ trợ đối tác', result: 'Thành thạo và hướng dẫn lại cho 3 thành viên trong nhóm.', status: 'approved', s: '01/04', e: '30/11', prio: null, comments: [] }
    ] },
    // y17 — QLTT cũng là Quản lý cấp 2 (Nguyễn Hải Đăng): hết hạn QLTT, điểm QLTT tự chép sang cột QL cấp 2 (§6, chị chốt 15/12/2026)
    { id: 'y17', name: 'Hồ Minh Khang', login: 'khang.ho', ini: 'HK', div: 'ITC', dept: 'Backend', team: 'Platform', pos: 'Software Engineer', lvl: 'lm2',
      mgr: { name: 'Nguyễn Hải Đăng', login: 'dang.nguyen', ini: 'NĐ' }, mgr2: { name: 'Nguyễn Hải Đăng', login: 'dang.nguyen', ini: 'NĐ' }, goals: [
      { id: 'yg42', type: 'what', title: 'Tách dịch vụ thanh toán định kỳ khỏi hệ thống lõi', result: 'Dịch vụ chạy độc lập, không sự cố P1 trong 6 tháng sau khi tách.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg43', type: 'dev', title: 'Nâng cao kỹ năng thiết kế hệ thống phân tán', result: 'Hoàn thành khóa thiết kế hệ thống và trình bày 2 bản thiết kế nội bộ.', status: 'approved', s: '01/02', e: '30/11', prio: null, comments: [] }
    ] },
    /* y18, y19, y20 — HRBP đổi người đánh giá (PIC) giữa timeline (§13.3, chị chốt 15/12/2026): QLTT, QL cấp 2, HOD. Người cũ đã
       gửi, người mới thấy và sửa được. y18 ở danh sách QLTT, y19 ở danh sách QL cấp 2, y20 ở danh sách HOD. */
    { id: 'y18', name: 'Lâm Ngọc Trâm', login: 'tram.lam', ini: 'LT', div: 'ITC', dept: 'Backend', team: 'Payment Core', pos: 'Software Engineer', lvl: 'lm1',
      // QLTT trên hồ sơ trước khi HRBP đổi (30/01); sau ngày đổi, người phụ trách là người mới trong picChanges
      mgr: { name: 'Trần Quang Huy', login: 'huy.tran', ini: 'TH' }, goals: [
      { id: 'yg44', type: 'what', title: 'Tối ưu thời gian xử lý giao dịch hoàn tiền', result: 'Thời gian hoàn tiền trung bình dưới 2 giờ.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg45', type: 'dev', title: 'Hoàn thành khóa kiến trúc hướng sự kiện', result: 'Áp dụng vào 1 luồng hoàn tiền mới.', status: 'approved', s: '01/03', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y19', name: 'Đoàn Minh Tuấn', login: 'tuan.doan', ini: 'ĐT', div: 'ITC', dept: 'Frontend', team: 'Frontend App', pos: 'Senior Frontend Engineer', lvl: 'lm2',
      mgr2: { name: 'Phạm Thành Long', login: 'long.pham', ini: 'PL' }, goals: [
      { id: 'yg46', type: 'what', title: 'Chuẩn hóa thư viện giao diện dùng chung', result: '5 ứng dụng nội bộ dùng chung một thư viện.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg47', type: 'dev', title: 'Kèm cặp 2 kỹ sư frontend mới', result: 'Hai kỹ sư tự nhận task mức trung bình sau 3 tháng.', status: 'approved', s: '01/02', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y20', name: 'Trịnh Bảo Ngọc', login: 'ngoc.trinh', ini: 'TN', div: 'ITC', dept: 'Data', team: 'Data Platform', pos: 'Data Engineer', lvl: 'hod', goals: [
      { id: 'yg48', type: 'what', title: 'Xây dựng kho dữ liệu giao dịch theo thời gian thực', result: 'Độ trễ dữ liệu dưới 5 phút cho 3 nhóm báo cáo.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg49', type: 'dev', title: 'Chứng chỉ Data Engineer trên nền tảng cloud', result: 'Thi đậu và chuẩn hóa 2 pipeline theo chuẩn mới.', status: 'approved', s: '01/02', e: '30/11', prio: null, comments: [] }
    ] },
    /* y21 đến y24 — thay đổi mục tiêu sau khi đã gửi Tự đánh giá, còn trong hạn (YER-SPEC §8.4, chị chốt 30/12/2026).
       y21: 3 công việc + 1 phát triển, thu hồi mục tiêu phát triển duy nhất, không kịp gửi lại nên nộp trễ.
       y22: 3 công việc + 2 phát triển, thu hồi 1 mục tiêu phát triển rồi gửi lại trong hạn.
       y23: thêm mục tiêu công việc mới, QLTT duyệt trong hạn. y24: như y23 nhưng QLTT duyệt sau hạn. */
    { id: 'y21', goalChangeDemo: true, name: 'Lý Hoàng Nam', login: 'nam.ly', ini: 'LN', div: 'ITC', dept: 'Backend', team: 'Merchant Core', pos: 'Software Engineer', lvl: 'lm1', goals: [
      { id: 'yg61', type: 'what', title: 'Nâng cấp hệ thống quản lý cửa hàng cho đối tác', result: 'Hoàn thành 12 tính năng trong kế hoạch, 90% đối tác chuyển sang phiên bản mới.', status: 'approved', s: '01/01', e: '30/09', prio: 'h', comments: [] },
      { id: 'yg62', type: 'what', title: 'Giảm lỗi phát sinh trong luồng thanh toán tại quầy', result: 'Số lỗi mức P1, P2 giảm 40% so với năm 2025.', status: 'approved', s: '01/01', e: '31/12', prio: 'h', comments: [] },
      { id: 'yg63', type: 'what', title: 'Chuẩn hóa tài liệu API cho đối tác tích hợp', result: '100% API có tài liệu và ví dụ mẫu, thời gian tích hợp trung bình dưới 5 ngày.', status: 'approved', s: '01/04', e: '31/12', prio: 'm', comments: [] },
      { id: 'yg64', type: 'dev', title: 'Nâng cao năng lực thiết kế hệ thống chịu tải lớn', result: 'Hoàn thành khóa học và áp dụng vào 1 dịch vụ của nhóm.', status: 'approved', s: '01/02', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y22', goalChangeDemo: true, name: 'Phan Thảo Vy', login: 'vy.phan', ini: 'PV', div: 'ITC', dept: 'Frontend', team: 'Merchant App', pos: 'Frontend Engineer', lvl: 'lm1', goals: [
      { id: 'yg65', type: 'what', title: 'Thiết kế lại màn hình báo cáo doanh thu cho cửa hàng', result: 'Tỷ lệ cửa hàng mở báo cáo hằng tuần tăng từ 35% lên 55%.', status: 'approved', s: '01/01', e: '30/06', prio: 'h', comments: [] },
      { id: 'yg66', type: 'what', title: 'Giảm thời gian tải trang đầu của ứng dụng cửa hàng', result: 'Thời gian tải trung bình dưới 1,5 giây trên mạng 4G.', status: 'approved', s: '01/03', e: '31/10', prio: 'h', comments: [] },
      { id: 'yg67', type: 'what', title: 'Tăng độ phủ kiểm thử tự động cho giao diện', result: 'Độ phủ kiểm thử đạt 75% cho các luồng chính.', status: 'approved', s: '01/04', e: '31/12', prio: 'm', comments: [] },
      { id: 'yg68', type: 'dev', title: 'Hoàn thành khóa thiết kế trải nghiệm cho kỹ sư', result: 'Hoàn thành khóa học và trình bày 2 đề xuất cải tiến cho nhóm.', status: 'approved', s: '01/02', e: '31/10', prio: null, comments: [] },
      { id: 'yg69', type: 'dev', title: 'Tổ chức chia sẻ kiến thức frontend trong khối', result: 'Tổ chức 4 buổi chia sẻ, điểm hài lòng trung bình từ 4/5.', status: 'approved', s: '01/03', e: '30/11', prio: null, comments: [] }
    ] },
    { id: 'y23', goalChangeDemo: true, name: 'Tạ Đức Anh', login: 'anh.ta', ini: 'TA', div: 'ITC', dept: 'DevOps', team: 'Platform', pos: 'DevOps Engineer', lvl: 'lm1', goals: [
      { id: 'yg70', type: 'what', title: 'Chuẩn hóa quy trình triển khai cho 20 dịch vụ', result: '20 dịch vụ dùng chung một quy trình, thời gian triển khai dưới 15 phút.', status: 'approved', s: '01/01', e: '30/09', prio: 'h', comments: [] },
      { id: 'yg71', type: 'what', title: 'Giảm chi phí hạ tầng cho môi trường thử nghiệm', result: 'Chi phí hằng tháng giảm 25% so với tháng 01/2026.', status: 'approved', s: '01/03', e: '31/12', prio: 'm', comments: [] },
      { id: 'yg72', type: 'dev', title: 'Đạt chứng chỉ quản trị hạ tầng cloud', result: 'Thi đậu trước 31/10/2026 và chia sẻ lại cho nhóm.', status: 'approved', s: '01/02', e: '31/10', prio: null, comments: [] }
    ] },
    { id: 'y24', goalChangeDemo: true, name: 'Nguyễn Khánh Linh', login: 'linh.nguyenk', ini: 'NL', div: 'ITC', dept: 'Data', team: 'Merchant Insights', pos: 'Data Analyst', lvl: 'lm1', goals: [
      { id: 'yg73', type: 'what', title: 'Xây bộ chỉ số sức khỏe cửa hàng', result: 'Bộ 10 chỉ số được 3 nhóm kinh doanh dùng hằng tuần.', status: 'approved', s: '01/01', e: '30/06', prio: 'h', comments: [] },
      { id: 'yg74', type: 'what', title: 'Tự động hóa báo cáo tháng cho khối kinh doanh', result: 'Thời gian làm báo cáo giảm từ 3 ngày xuống 4 giờ.', status: 'approved', s: '01/04', e: '31/12', prio: 'm', comments: [] },
      { id: 'yg75', type: 'dev', title: 'Nâng cao kỹ năng trình bày dữ liệu', result: 'Hoàn thành khóa học và trình bày 4 báo cáo cho cấp quản lý.', status: 'approved', s: '01/02', e: '30/11', prio: null, comments: [] }
    ] }
  ];

  // Gắn quản lý mặc định cho nhân sự mới (báo cáo trực tiếp Lê Thị Thanh)
  NEW_EMPLOYEES.forEach(function (e) {
    if (!e.mgr) e.mgr = { name: LM.name, login: LM.login, ini: LM.ini };
    if (!e.mgr2) e.mgr2 = { name: LM2.name, login: LM2.login, ini: LM2.ini };
  });

  window.PMS_EMPLOYEES = (window.PMS_EMPLOYEES || []).concat(NEW_EMPLOYEES);

  /* ── 3b. Mục tiêu phát triển bổ sung ────────────────────
     Điều kiện tham gia YER là có tối thiểu 1 mục tiêu công việc VÀ
     1 mục tiêu phát triển đã duyệt. Một số nhân sự trong seed gốc chưa có
     mục tiêu phát triển được duyệt, bổ sung tại đây.
     Chỉ trang YER nạp file này nên màn Mục tiêu và MYR cũ không đổi.
     Cố ý KHÔNG bổ sung cho: y1 (tình huống thiếu mục tiêu),
     e4 (thai sản - Quản lý phải import), y7 (ngoài kỳ đánh giá).
     y13 và y14 đã có sẵn mục tiêu phát triển được duyệt, cái thiếu là mục tiêu công việc.           */
  var SUPPLEMENT_GOALS = {
    e3:  { id: 'yg20', type: 'dev', title: 'Hoàn thành lộ trình Data Engineering nội bộ', result: 'Hoàn thành 7/7 module và nộp capstone dùng dữ liệu thực của nhóm.', status: 'approved', s: '01/01', e: '30/09', prio: null, comments: [] },
    e6:  { id: 'yg21', type: 'dev', title: 'Nâng cao năng lực kiến trúc frontend quy mô lớn', result: 'Hoàn thành 3 case study tái cấu trúc và trình bày nội bộ 1 buổi.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] },
    e7:  { id: 'yg22', type: 'dev', title: 'Chứng chỉ Terraform Associate và áp dụng thực tế', result: 'Thi đậu trước 31/10/2026 và chuẩn hóa 2 module hạ tầng theo chuẩn mới.', status: 'approved', s: '01/01', e: '31/10', prio: null, comments: [] },
    e8:  { id: 'yg23', type: 'dev', title: 'Phát triển năng lực dẫn dắt nhóm sản phẩm', result: 'Hoàn thành chương trình quản lý cấp trung và kèm cặp 1 PM mới trong 6 tháng.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] },
    e9:  { id: 'yg24', type: 'dev', title: 'Nâng cao chuyên môn cloud security', result: 'Hoàn thành khóa cloud security nâng cao và áp dụng vào chuẩn bảo mật nội bộ.', status: 'approved', s: '01/01', e: '30/11', prio: null, comments: [] },
    e10: { id: 'yg25', type: 'dev', title: 'Xây dựng chương trình chia sẻ kiến thức ML nội bộ', result: 'Tổ chức 4 buổi tech talk và biên soạn tài liệu onboarding cho kỹ sư ML mới.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] },
    e11: { id: 'yg26', type: 'dev', title: 'Chuẩn hóa năng lực vận hành hệ thống quy mô lớn', result: 'Hoàn thành chứng chỉ CKS và xây dựng bộ runbook cho 15 sự cố hạ tầng phổ biến.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] },
    e14: { id: 'yg27', type: 'dev', title: 'Hoàn thiện năng lực triển khai mô hình lên production', result: 'Đưa 2 mô hình lên production với quy trình theo dõi chất lượng đầy đủ.', status: 'approved', s: '01/01', e: '31/12', prio: null, comments: [] }
  };
  Object.keys(SUPPLEMENT_GOALS).forEach(function (id) {
    var emp = window.PMS_EMPLOYEES.filter(function (e) { return e.id === id; })[0];
    if (!emp) return;
    emp.goals = (emp.goals || []).slice();
    if (!emp.goals.some(function (g) { return g.id === SUPPLEMENT_GOALS[id].id; })) {
      emp.goals.push(SUPPLEMENT_GOALS[id]);
    }
  });

  /* ── 4. Hồ sơ hành chính phục vụ điều kiện tham gia ─────── */
  // hired: ngày onboard. resignFrom: ngày nghỉ việc có hiệu lực.
  window.PMS_YER_HR = {
    e1: { hired: '2019-03-04' }, e2: { hired: '2020-06-15' },
    e3: { hired: '2018-01-08', resignFrom: '2026-11-30' },
    e4: { hired: '2019-09-02', maternityFrom: '2026-11-01', maternityTo: '2027-05-01' },
    // Danh sách Quản lý cấp 2 (e5, e6, e7) và Trưởng đơn vị (e8 đến e12) có đủ hồ sơ LWD, thai sản, nộp trễ (05/10/2026).
    // Chỉ dùng người không có tình huống Nhân viên để không đổi các tình huống E-05.
    e5: { hired: '2017-05-22', resignFrom: '2027-03-31' },
    e6: { hired: '2021-02-01', maternityFrom: '2026-12-01', maternityTo: '2027-06-01' }, e7: { hired: '2018-08-13' },
    e8: { hired: '2016-04-11' }, e9: { hired: '2019-01-07', resignFrom: '2027-03-31' }, e10: { hired: '2020-03-16' },
    e11: { hired: '2015-10-05', maternityFrom: '2026-12-01', maternityTo: '2027-06-01' }, e12: { hired: '2018-11-19' }, e13: { hired: '2017-07-03' },
    e14: { hired: '2021-08-09' }, e15: { hired: '2019-12-02' }, e16: { hired: '2020-01-13' },
    y1: { hired: '2022-05-09' }, y2: { hired: '2021-03-15', maternityFrom: '2026-12-01', maternityTo: '2027-06-01' },
    y3: { hired: '2020-09-01' }, y4: { hired: '2022-01-10' }, y5: { hired: '2019-06-24' },
    y6: { hired: '2018-02-05', resignFrom: '2027-02-15' },
    y7: { hired: '2026-10-15' },
    y8: { hired: '2016-09-12' },
    y9: { hired: '2020-04-06' }, y10: { hired: '2021-07-12' }, y11: { hired: '2022-03-21' },
    y12: { hired: '2020-08-17' },
    y13: { hired: '2021-11-08' }, y14: { hired: '2019-05-20' },
    y15: { hired: '2026-06-15' },
    y16: { hired: '2021-04-12' },
    y21: { hired: '2020-05-11' }, y22: { hired: '2021-02-22' }, y23: { hired: '2019-10-14' }, y24: { hired: '2022-04-04' }
  };

  /* ── 4b. Dữ liệu kỳ giữa năm cho nhân sự mới ────────────
     Chỉ thêm cho y*, không đụng dữ liệu MYR của 16 nhân sự cũ
     để màn Mục tiêu và MYR đã duyệt giữ nguyên.
     y1 (thiếu mục tiêu) và y7 (ngoài kỳ) cố ý không có dữ liệu MYR.   */
  var MYR_NEW = {
    y2: { submitted: true,  nv: 3.5, lm1: 3.5, lm2: 3.5, hod: null, final: 3.5 },
    // Luu snapshot nguoi chiu trach nhiem danh gia tai chinh ky MYR. Khong suy tu
    // emp.mgr vi quan ly hien tai co the da thay doi truoc khi mo lai ket qua.
    y3: { submitted: true,  nv: 4,   lm1: 3.5, lm2: 4,   hod: null, final: 4,
      lm1By: { name: 'Nguyễn Hải Đăng', login: 'dang.nguyen', ini: 'ND' } },
    y4: { submitted: true,  nv: 3.5, lm1: 3.5, lm2: null, hod: null, final: 3.5 },
    y5: { submitted: true,  nv: 4,   lm1: 4,   lm2: 4,   hod: null, final: 4 },
    y6: { submitted: true,  nv: 3.5, lm1: 3.5, lm2: null, hod: null, final: 3.5 },
    y8: { submitted: true,  nv: 4.5, lm1: 4.5, lm2: 4,   hod: null, final: 4.5 }
  };
  var MYR_SELF_NEW = {
    y2: { comments: { what: 'Bộ test case luồng nạp rút hoàn thành 60% trong nửa đầu năm.', dev: 'Đã bắt đầu chuyển đổi test case sang Playwright.', how: 'Phối hợp tốt với nhóm phát triển khi xử lý lỗi.' }, overall: { score: 3.5, comment: 'Nửa đầu năm tôi bám sát kế hoạch kiểm thử đã thống nhất.' } },
    y3: { comments: { what: 'Conversion chiến dịch tăng từ 3.1% lên 3.4% sau hai đợt thử nghiệm.', dev: 'Hoàn thành 2 case study về tối ưu hiệu năng.', how: 'Chủ động đề xuất cải tiến cho nhóm marketing.' }, overall: { score: 4, comment: 'Các chỉ số chiến dịch cải thiện đều trong nửa đầu năm.' } },
    y4: { comments: { what: 'Dashboard hành vi người dùng đã chạy thử với 2 nhóm sản phẩm.', dev: 'Đang học chương trình dbt theo lộ trình.', how: 'Hỗ trợ nhanh khi các nhóm cần số liệu gấp.' }, overall: { score: 3.5, comment: 'Tiến độ đúng kế hoạch, phần mở rộng sẽ làm trong nửa cuối năm.' } },
    y5: { comments: { what: 'Gói dịch vụ tiểu thương hoàn thành giai đoạn thử nghiệm với 500 merchant.', dev: 'Đã thực hiện 3 buổi phỏng vấn merchant.', how: 'Luôn lấy nhu cầu người dùng làm cơ sở quyết định.' }, overall: { score: 4, comment: 'Giai đoạn thử nghiệm cho kết quả tốt hơn kỳ vọng ban đầu.' } },
    y6: { comments: { what: 'MTTR giảm từ 35 phút xuống 24 phút trong nửa đầu năm.', dev: 'Đang ôn luyện chứng chỉ CKA.', how: 'Chia sẻ runbook cho các nhóm vận hành khác.' }, overall: { score: 3.5, comment: 'Chỉ số vận hành cải thiện rõ so với cùng kỳ.' } },
    y8: { comments: { what: 'Hoàn thành thiết kế và giai đoạn 1 của việc tách service ví.', dev: 'Hai kỹ sư mới đã qua giai đoạn onboarding.', how: 'Chia sẻ kiến thức đều đặn trong nhóm Core.' }, overall: { score: 4.5, comment: 'Giai đoạn chuẩn bị được làm kỹ, rủi ro kỹ thuật đã được kiểm soát.' } }
  };
  var MYR_LM_NEW = {
    y2: { comments: { what: 'Kế hoạch kiểm thử bám sát tiến độ dự án.', dev: 'Việc chuyển sang Playwright đi đúng hướng.', how: 'Phối hợp tốt và chủ động báo rủi ro sớm.' }, overall: { score: 3.5, comment: 'Kết quả nửa đầu năm đạt yêu cầu đề ra.' } },
    y3: { comments: { what: 'Kết quả chiến dịch cải thiện nhưng chưa đạt mục tiêu cả năm.', dev: 'Có đầu tư nghiêm túc vào chuyên môn.', how: 'Chủ động và hợp tác tốt.' }, overall: { score: 3.5, comment: 'Đi đúng hướng, cần tăng tốc ở nửa cuối năm.' } },
    y4: { comments: { what: 'Dashboard đáp ứng nhu cầu cơ bản của các nhóm.', dev: 'Cần hoàn thành chứng chỉ đúng hạn.', how: 'Hỗ trợ đồng nghiệp nhiệt tình.' }, overall: { score: 3.5, comment: 'Kết quả ổn định, đúng kế hoạch.' } },
    y5: { comments: { what: 'Giai đoạn thử nghiệm cho tín hiệu tốt về nhu cầu thị trường.', dev: 'Nghiên cứu người dùng có chất lượng.', how: 'Tư duy sản phẩm rõ ràng.' }, overall: { score: 4, comment: 'Chuẩn bị tốt cho giai đoạn ra mắt chính thức.' } },
    y6: { comments: { what: 'Chỉ số vận hành cải thiện rõ rệt.', dev: 'Cần hoàn tất chứng chỉ theo kế hoạch.', how: 'Hỗ trợ các nhóm khác kịp thời.' }, overall: { score: 3.5, comment: 'Kết quả đạt yêu cầu, cần duy trì ở nửa cuối năm.' } },
    y8: { comments: { what: 'Thiết kế tách service được chuẩn bị rất kỹ.', dev: 'Kèm cặp hiệu quả, hai kỹ sư mới tiến bộ nhanh.', how: 'Là hình mẫu về thực thi trong nhóm.' }, overall: { score: 4.5, comment: 'Đóng góp kỹ thuật nổi bật trong nửa đầu năm.' } }
  };
  window.PMS_MYR = Object.assign({}, window.PMS_MYR || {}, MYR_NEW);
  window.PMS_SELFEVAL = Object.assign({}, window.PMS_SELFEVAL || {}, MYR_SELF_NEW);
  window.PMS_LM1EVAL = Object.assign({}, window.PMS_LM1EVAL || {}, MYR_LM_NEW);

  /* ── 5. Sự kiện YER đã xảy ra (chỉ ghi hành động thật) ───
     Trạng thái hiển thị được SUY RA theo "ngày hệ thống" ở yer-model.js:
     quá hạn... đều tính runtime, không hardcode.  */
  var Y = {};

  /* Mọi mốc dựng sẵn có giờ, để lịch sử chỉnh sửa của Nhân viên lần gửi nào cũng ghi giờ (§8.2).
     Dữ liệu mẫu dùng chung một giờ; mốc nào cần giờ riêng thì ghi time trong extra. */
  function ev(at, extra) { return Object.assign({ at: at, time: '16:30' }, extra || {}); }

  // s01 — luồng chuẩn, đã đi tới bước HOD
  Y.e1 = {
    scenario: 's01',
    self: ev('2027-01-12', { overall: { score: 4, comment: 'Năm nay tôi hoàn thành các mục tiêu trọng yếu về hiệu năng hệ thống thanh toán và duy trì chất lượng dịch vụ ổn định.' },
      comments: { what: 'Hệ thống thanh toán real-time đạt P99 85ms, vượt mục tiêu 100ms và sớm hơn kế hoạch 2 tháng.', dev: 'Đã đạt chứng chỉ AWS SAA và áp dụng vào thiết kế hạ tầng cho nhóm.', how: 'Chủ động hỗ trợ đồng đội và duy trì tinh thần học hỏi trong suốt năm.' } }),
    lm: ev('2027-01-26', { overall: { score: 4, comment: 'Kết quả năm nay ổn định và có đóng góp rõ ràng vào độ tin cậy của hệ thống thanh toán.' },
      comments: { what: 'Các mục tiêu hiệu năng và giám sát đều đạt, số liệu đo lường rõ ràng.', dev: 'Chứng chỉ AWS được áp dụng thực tế chứ không dừng ở lý thuyết.', how: 'Thể hiện tốt tinh thần đồng đội và thực thi xuất sắc.' } }),
    lm2: ev('2027-02-16', { score: 4, comment: '', source: 'approve' }),
    hod: ev('2027-02-28', { score: 4, comment: '', source: 'approve' }),
    final: { score: 4, uploadedAt: '2027-03-13', approvedAt: '2027-03-27', publishedAt: '2027-04-06' }
  };

  // s02 — chưa tự đánh giá, vẫn còn hạn
  Y.e2 = { scenario: 's02' };

  // e3 đã nghỉ việc nên hồ sơ tự ẩn khỏi danh sách. Không đặt tình huống demo:
  // đã nghỉ thì không vào được màn Đánh giá cuối năm, không có gì để xem.

  // s09 — thai sản, không tự đánh giá, còn thiếu mục tiêu phát triển: QLTT thêm mục tiêu cho nhân viên (§33)
  Y.e4 = {
    scenario: 's09',
    lm: ev('2027-01-28', { overall: { score: 3, comment: 'Ghi nhận nỗ lực duy trì chất lượng kiểm thử trong giai đoạn trước khi nghỉ chế độ.' },
      comments: { what: 'Bộ regression test hoàn thành đúng kế hoạch trước thời điểm nghỉ chế độ.', dev: 'Lộ trình chứng chỉ tạm hoãn, sẽ tiếp tục sau khi quay lại.', how: 'Bàn giao công việc rõ ràng, hỗ trợ đồng đội tiếp nhận thuận lợi.' } })
  };

  // s03 — quá hạn tự đánh giá và không nộp bổ sung, đủ mục tiêu: QLTT chỉ chấm được sau khi hết thời gian
  // nộp bổ sung (03/02/2027), tới hết hạn QLTT; cột NV trống (chốt 02/10/2026)
  Y.e13 = {
    scenario: 's03',
    lm: ev('2027-02-08', { overall: { score: 3.5, comment: 'Kết quả công việc đạt yêu cầu, tuy nhiên cần chủ động hơn trong việc cập nhật tiến độ trên hệ thống.' },
      comments: { what: 'Các mục tiêu chính hoàn thành nhưng một số hạng mục trễ so với mốc cam kết.', dev: 'Cần đặt lộ trình phát triển cụ thể hơn cho năm sau.', how: 'Phối hợp tốt trong nhóm, cần chủ động chia sẻ thông tin sớm hơn.' } })
  };

  // s04 — LM không đánh giá tới hết hạn: cột QLTT để trống, hồ sơ vẫn đi tiếp vì NV đã tự đánh giá (§6, 15/12/2026)
  Y.e14 = {
    scenario: 's04',
    self: ev('2027-01-15', { overall: { score: 3.5, comment: 'Tôi hoàn thành phần lớn mục tiêu đề ra, một số hạng mục nghiên cứu còn dở dang.' },
      comments: { what: 'Mô hình gợi ý đã lên production và đang theo dõi hiệu quả.', dev: 'Khóa học hoàn thành 70%, dự kiến xong trong quý 1 năm sau.', how: 'Giữ tinh thần học hỏi và chủ động đề xuất cải tiến.' } })
  };

  // s05 — LM2 không chấm tới hết hạn: cột QL cấp 2 để trống, hồ sơ vẫn đi tiếp (§6, 15/12/2026)
  Y.e15 = {
    scenario: 's05',
    self: ev('2027-01-11', { overall: { score: 4, comment: 'Các mục tiêu về chất lượng ứng dụng iOS đều đạt và vượt chỉ tiêu crash-free.' },
      comments: { what: 'Crash-free rate duy trì trên 99.9% suốt 3 quý.', dev: 'Hoàn thành lộ trình học SwiftUI và áp dụng vào 4 màn hình mới.', how: 'Chủ động rà soát chất lượng trước mỗi lần phát hành.' } }),
    lm: ev('2027-01-24', { overall: { score: 4, comment: 'Chất lượng bản phát hành iOS năm nay ổn định, đóng góp trực tiếp vào trải nghiệm người dùng.' },
      comments: { what: 'Chỉ số crash-free đạt mức tốt nhất từ trước tới nay.', dev: 'Việc áp dụng SwiftUI giúp rút ngắn thời gian phát triển.', how: 'Tinh thần trách nhiệm cao với chất lượng sản phẩm.' } })
  };

  // s06 — HOD không thao tác tới hết hạn: cột HOD để trống, hồ sơ vẫn đi tiếp
  Y.e16 = {
    scenario: 's06',
    self: ev('2027-01-14', { overall: { score: 4, comment: 'Nền tảng CI/CD năm nay ổn định hơn rõ rệt và giảm đáng kể thời gian chờ của các nhóm phát triển.' },
      comments: { what: 'Thời gian build trung bình giảm gần một nửa so với đầu năm.', dev: 'Hoàn thành lộ trình Platform Engineering nội bộ.', how: 'Hỗ trợ các nhóm khác nhanh chóng khi có sự cố hạ tầng.' } }),
    lm: ev('2027-01-27', { overall: { score: 4, comment: 'Đóng góp rõ ràng vào năng suất chung của khối kỹ thuật.' },
      comments: { what: 'Kết quả tối ưu pipeline có số liệu đo lường thuyết phục.', dev: 'Chủ động học và áp dụng công nghệ mới vào hạ tầng.', how: 'Luôn sẵn sàng hỗ trợ nhóm khác, tinh thần đồng đội tốt.' } }),
    lm2: ev('2027-02-17', { score: 4, comment: '', source: 'manual' })
  };

  // s07 — HRBP tải điểm hộ HOD, chờ HOD duyệt
  Y.e9 = {
    scenario: 's07',
    self: ev('2027-01-13', { overall: { score: 4, comment: 'Chương trình bảo mật năm nay đạt các mốc quan trọng về chứng nhận và tự động hóa.' },
      comments: { what: 'SAST/DAST đã bao phủ toàn bộ repo và duy trì SLA xử lý lỗ hổng.', dev: 'Hoàn thành lộ trình nâng cao về cloud security.', how: 'Phối hợp chặt với các nhóm phát triển để giảm ma sát khi áp dụng chuẩn bảo mật.' } }),
    lm: ev('2027-01-30', { overall: { score: 4, comment: 'Kết quả bảo mật năm nay đáng ghi nhận, đặc biệt là việc duy trì chứng nhận ISO.' },
      comments: { what: 'Không phát sinh NC Major trong kỳ audit.', dev: 'Kiến thức mới được áp dụng ngay vào quy trình.', how: 'Cách tiếp cận hợp tác giúp các nhóm tuân thủ dễ dàng hơn.' } }),
    lm2: ev('2027-02-18', { score: 4, comment: '', source: 'manual' }),
    hrbpUpload: ev('2027-02-26', { score: 4, comment: 'Điểm thống nhất sau phiên rà soát cấp khối.', approved: false, by: 'Lý Minh Châu (chau.ly)' })
  };

  // s16 — Quản lý trực tiếp đã hoàn tất.
  // Nhân viên đã gửi, mở lại chỉnh sửa rồi gửi lại trong hạn: lịch sử chỉnh sửa có sẵn ba dòng (§8).
  Y.e10 = {
    scenario: 's16',
    selfLog: [
      { type: 'submit', at: '2027-01-07', time: '16:20', overall: 4 },
      { type: 'reopen', at: '2027-01-09', time: '09:05' },
      { type: 'resubmit', at: '2027-01-10', time: '14:40', overall: 4.5 }
    ],
    self: ev('2027-01-10', { overall: { score: 4.5, comment: 'Nền tảng MLOps đã phục vụ ổn định nhiều mô hình và giảm chi phí vận hành đáng kể.' },
      comments: { what: 'Platform phục vụ 18 mô hình production, vượt mục tiêu 15.', dev: 'Hoàn thành nghiên cứu fine-tuning và chia sẻ nội bộ.', how: 'Chủ động chuẩn hóa quy trình cho cả nhóm.' } }),
    lm: ev('2027-01-25', { overall: { score: 4, comment: 'Kết quả tốt, nền tảng MLOps tạo ra giá trị rõ ràng cho các nhóm sản phẩm.' },
      comments: { what: 'Số lượng mô hình phục vụ vượt mục tiêu đề ra.', dev: 'Nghiên cứu có chiều sâu, cần lan tỏa rộng hơn trong năm sau.', how: 'Thể hiện tốt tinh thần chuẩn hóa và chia sẻ.' } })
  };

  // s17 — Quản lý cấp 2 đã hoàn tất
  Y.e11 = {
    scenario: 's17',
    self: ev('2027-01-09', { overall: { score: 4.5, comment: 'Hai mục tiêu hạ tầng trọng yếu đều hoàn thành vượt kỳ vọng và không gây gián đoạn dịch vụ.' },
      comments: { what: 'Nâng cấp Kubernetes không downtime và hoàn thành DR site đúng hạn.', dev: 'Tiếp tục đầu tư vào năng lực vận hành hệ thống quy mô lớn.', how: 'Đặt độ tin cậy hệ thống lên hàng đầu trong mọi quyết định.' } }),
    lm: ev('2027-01-23', { overall: { score: 4.5, comment: 'Đóng góp rất có giá trị cho sự ổn định của hệ thống production trong năm.' },
      comments: { what: 'Chất lượng thực thi vượt kỳ vọng ở cả hai mục tiêu hạ tầng.', dev: 'Chia sẻ kiến thức hiệu quả trong nhóm Infra.', how: 'Tinh thần trách nhiệm cao và nhất quán.' } }),
    lm2: ev('2027-02-19', { score: 4.5, comment: 'Đồng thuận với đánh giá của quản lý trực tiếp.', source: 'manual' }),
    // §9: HRBP tải điểm hộ HOD, HOD chưa chấm tay nên duyệt là thành điểm HOD
    hrbpUpload: ev('2027-02-26', { score: 4.5, comment: 'Giữ nguyên mức đề xuất sau phiên rà soát cấp khối.', approved: false, by: 'Lý Minh Châu (chau.ly)' })
  };

  // s20 — đã công bố, điểm cuối khác điểm HOD
  Y.e12 = {
    scenario: 's20',
    self: ev('2027-01-08', { overall: { score: 4, comment: 'Chất lượng ứng dụng di động cải thiện rõ và hai kỹ sư junior đã tiến bộ tốt.' },
      comments: { what: 'Crash rate iOS giảm dưới 0.1% và tính năng Predictive Back đã phát hành đúng hạn.', dev: 'Hai kỹ sư junior đạt mức mid-level theo đánh giá năng lực.', how: 'Chú trọng chất lượng và hỗ trợ phát triển đồng đội.' } }),
    lm: ev('2027-01-22', { overall: { score: 4, comment: 'Các mục tiêu chất lượng ứng dụng được hoàn thành đúng kế hoạch, có đóng góp rõ trong việc phát triển đội ngũ.' },
      comments: { what: 'Chỉ số chất lượng đạt mục tiêu ở cả hai nền tảng.', dev: 'Việc kèm cặp junior mang lại kết quả đo lường được.', how: 'Thể hiện tốt tinh thần dẫn dắt.' } }),
    lm2: ev('2027-02-13', { score: 4, comment: 'Đồng thuận với đánh giá của Quản lý trực tiếp. Năm tới nên chủ động chia sẻ kinh nghiệm chất lượng ứng dụng cho các nhóm khác.', source: 'manual' }),
    hod: ev('2027-02-25', { score: 4.5, comment: 'Ghi nhận thêm đóng góp trong việc phát triển đội ngũ kỹ sư di động.', source: 'manual' }),
    // §9: điểm HRBP tải lên khác điểm HOD đã chấm tay, màn phê duyệt báo khác biệt trước khi thay
    hrbpUpload: ev('2027-02-26', { score: 4, comment: 'Điều chỉnh theo phân bổ chung của khối sau phiên hiệu chuẩn.', approved: false, by: 'Lý Minh Châu (chau.ly)' }),
    final: { score: 4, uploadedAt: '2027-03-11', approvedAt: '2027-03-25', publishedAt: '2027-04-06' }
  };

  // s18 — mục tiêu thay đổi sau kỳ giữa năm
  Y.e5 = {
    scenario: 's18',
    goalChangedAfterMyr: ['g19'],
    self: ev('2027-01-16', { overall: { score: 4, comment: 'Phạm vi mục tiêu có điều chỉnh sau kỳ giữa năm nhưng kết quả cuối năm vẫn đạt cam kết.' },
      comments: { what: 'Mục tiêu migration được điều chỉnh phạm vi vào tháng 8 theo ưu tiên mới của khối.', dev: 'Hoàn thành chứng chỉ CKA đúng kế hoạch.', how: 'Thích ứng nhanh khi ưu tiên thay đổi.' } }),
    lm: ev('2027-01-28', { overall: { score: 4, comment: 'Thích ứng tốt với thay đổi ưu tiên, kết quả cuối năm đạt yêu cầu đề ra.' },
      comments: { what: 'Điều chỉnh phạm vi hợp lý và vẫn giữ được chất lượng bàn giao.', dev: 'Chứng chỉ đạt được và có chia sẻ lại cho nhóm.', how: 'Tinh thần chủ động khi ưu tiên thay đổi.' } }),
    lm2: ev('2027-02-19', { score: 4, comment: 'Đồng thuận với đánh giá của Quản lý trực tiếp.', source: 'manual' })
  };

  // s19 — không có dữ liệu kỳ giữa năm
  Y.e6 = {
    scenario: 's19',
    self: ev('2027-01-17', { voluntary: true, overall: { score: 3.5, comment: 'Năm đầu tiên tham gia đầy đủ chu kỳ đánh giá, tôi tập trung hoàn thành các mục tiêu nền tảng.' },
      comments: { what: 'Hoàn thành phần lớn mục tiêu công việc, một số hạng mục dài hạn còn tiếp tục.', dev: 'Đang theo lộ trình phát triển đã thống nhất với quản lý.', how: 'Hòa nhập tốt và chủ động học hỏi.' } })
  };

  // s08 — thiếu mục tiêu, không đủ điều kiện đánh giá
  Y.y1 = { scenario: 's08' };

  // s10 — thai sản, đủ mục tiêu, không tự đánh giá: QLTT đánh giá trong bước của mình (nv26 - lm28, chị chốt 18/10/2026).
  // Ca thai sản tự nguyện tự đánh giá đã có ở e6, e11, nên y2 bỏ bản tự đánh giá để có ca không tự đánh giá.
  Y.y2 = { scenario: 's10' };

  // s11 — đổi quản lý trước hạn chốt, quản lý cũ đã chốt một số mục tiêu
  Y.y3 = {
    scenario: 's11',
    mgrChange: { at: '2026-11-20', from: { name: 'Nguyễn Hải Đăng', login: 'dang.nguyen', ini: 'ND' }, to: { name: LM.name, login: LM.login, ini: LM.ini } },
    /* Quản lý cũ KHÔNG để lại bản bàn giao. Thứ họ để lại là điểm của những mục tiêu
       họ đã đánh giá hoàn thành. yg6 cố ý để trống để thấy một hồ sơ có cả mục tiêu đã khóa
       và mục tiêu Quản lý mới phải chấm. */
    completedGoals: {
      yg5: {
        self: { score: 4, at: '2026-11-14',
          comment: 'Conversion trang landing đã tăng từ 3.1% lên 3.6%, đủ cơ sở đề nghị chốt hoàn thành.' },
        mgr: { by: { name: 'Nguyễn Hải Đăng', login: 'dang.nguyen', ini: 'ND' }, score: 4, at: '2026-11-18',
          comment: 'Đồng ý chốt hoàn thành. Kết quả đo được rõ ràng trong giai đoạn tôi phụ trách.' }
      },
      yg7: {
        self: { score: 4, at: '2026-11-14',
          comment: 'Bốn case study tối ưu hiệu năng đã hoàn thành và chia sẻ nội bộ.' },
        mgr: { by: { name: 'Nguyễn Hải Đăng', login: 'dang.nguyen', ini: 'ND' }, score: 4, at: '2026-11-18',
          comment: 'Nội dung chia sẻ có chất lượng, đủ điều kiện chốt hoàn thành.' }
      }
    },
    self: ev('2027-01-13', { overall: { score: 4, comment: 'Dù có thay đổi quản lý giữa năm, tôi vẫn duy trì tiến độ các mục tiêu đã cam kết.' },
      comments: { what: 'Conversion chiến dịch đạt 3.8%, vượt mục tiêu 20%.', dev: 'Hoàn thành 4 case study về performance và chia sẻ nội bộ.', how: 'Giữ nhịp làm việc ổn định trong giai đoạn chuyển giao.' } }),
    lm: ev('2027-01-26', { overall: { score: 4, comment: 'Tiếp nhận từ tháng 11. Mục tiêu Quản lý trước đã chốt hoàn thành thì giữ nguyên điểm, tôi chỉ chấm phần còn lại.' },
      comments: { what: 'Kết quả chiến dịch vượt mục tiêu, số liệu đo lường rõ ràng.', dev: 'Có đầu tư nghiêm túc vào năng lực chuyên môn.', how: 'Ổn định và hợp tác tốt trong giai đoạn chuyển giao.' } })
  };

  // s12 — đổi quản lý, quản lý cũ chỉ kịp chốt một mục tiêu
  Y.y4 = {
    scenario: 's12',
    mgrChange: { at: '2026-12-05', from: { name: 'Trương Mỹ Duyên', login: 'duyen.truong', ini: 'TD' }, to: { name: LM.name, login: LM.login, ini: LM.ini } },
    completedGoals: {
      yg8: {
        self: { score: 4, at: '2026-12-01',
          comment: 'Dashboard hành vi người dùng đã phục vụ ổn định 5 nhóm sản phẩm.' },
        mgr: { by: { name: 'Trương Mỹ Duyên', login: 'duyen.truong', ini: 'TD' }, score: 4, at: '2026-12-03',
          comment: 'Độ trễ luôn dưới 2 giờ, đạt yêu cầu đặt ra. Chốt hoàn thành.' }
      }
    },
    self: ev('2027-01-16', { overall: { score: 3.5, comment: 'Dashboard hành vi người dùng đã phục vụ ổn định cho các nhóm sản phẩm.' },
      comments: { what: 'Dashboard phục vụ 5 nhóm với độ trễ dưới 2 giờ.', dev: 'Chứng chỉ dbt hoàn thành đúng hạn.', how: 'Sẵn sàng hỗ trợ các nhóm khi có yêu cầu phân tích gấp.' } })
  };

  // s13 — quản lý cũ đã nghỉ việc
  Y.y5 = {
    scenario: 's13',
    mgrChange: { at: '2026-12-12', from: { name: 'Đỗ Anh Kiệt', login: 'kiet.do', ini: 'DK', resigned: true }, to: { name: LM.name, login: LM.login, ini: LM.ini } },
    /* Quản lý cũ đã nghỉ việc. Điểm họ đã chốt vẫn có giá trị và vẫn ghi tên họ:
       nghỉ việc không xóa việc họ đã làm. */
    completedGoals: {
      yg10: {
        self: { score: 4, at: '2026-12-05',
          comment: 'Gói dịch vụ tiểu thương go-live đúng hạn và vượt mục tiêu kích hoạt.' },
        mgr: { by: { name: 'Đỗ Anh Kiệt', login: 'kiet.do', ini: 'DK' }, score: 4, at: '2026-12-08',
          comment: 'Kết quả vượt mục tiêu đăng ký từ đầu năm. Chốt hoàn thành.' }
      },
      yg11: {
        self: { score: 4, at: '2026-12-05',
          comment: 'Sáu buổi phỏng vấn merchant đã hoàn thành theo kế hoạch.' },
        mgr: { by: { name: 'Đỗ Anh Kiệt', login: 'kiet.do', ini: 'DK' }, score: 4, at: '2026-12-08',
          comment: 'Báo cáo insight đầy đủ theo quý, đủ điều kiện chốt.' }
      }
    },
    self: ev('2027-01-12', { overall: { score: 4, comment: 'Gói dịch vụ cho tiểu thương đã ra mắt đúng hạn và đạt mục tiêu kích hoạt.' },
      comments: { what: 'Đạt 8.400 merchant kích hoạt trong 60 ngày đầu, vượt mục tiêu 8.000.', dev: 'Chủ trì đủ 6 buổi phỏng vấn merchant theo kế hoạch.', how: 'Luôn lấy nhu cầu người dùng làm cơ sở cho quyết định sản phẩm.' } })
  };

  // s14 — sắp nghỉ việc trong kỳ: chỉ để hiện badge LWD, vẫn tự đánh giá bình thường
  Y.y6 = {
    scenario: 's14',
    self: ev('2027-01-10', { overall: { score: 3.5, comment: 'Thời gian khôi phục sự cố đã giảm rõ rệt so với đầu năm nhờ bộ runbook mới.' },
      comments: { what: 'MTTR trung bình 18 phút trong 6 tháng cuối năm.', dev: 'Đã thi đậu CKA vào tháng 9.', how: 'Hỗ trợ nhanh và rõ ràng khi có sự cố.' } })
  };

  // y7 onboard sau hạn 01/10/2026 nên bị lọc khỏi danh sách ngay từ model.
  // Không đặt tình huống demo cho trường hợp này: nhân viên không đủ điều kiện
  // thì không vào được màn Đánh giá cuối năm, không có gì để xem.

  // s22 — luồng chuẩn thứ hai, đang ở bước quản lý cấp 2
  Y.y8 = {
    scenario: 's22',
    self: ev('2027-01-11', { overall: { score: 4.5, comment: 'Việc tách module ví thành service độc lập là mục tiêu lớn nhất năm và đã hoàn thành không gây sự cố.' },
      comments: { what: 'Service đạt 5.200 TPS, không có sự cố P1 trong 60 ngày sau khi tách.', dev: 'Hai kỹ sư mới đã tự chủ nhận task mức trung bình sau 6 tháng.', how: 'Chia sẻ kiến thức đều đặn và hỗ trợ nhóm rất chủ động.' } }),
    lm: ev('2027-01-24', { overall: { score: 4.5, comment: 'Một trong những đóng góp kỹ thuật quan trọng nhất của nhóm Core trong năm.' },
      comments: { what: 'Việc tách service được chuẩn bị kỹ, rủi ro được kiểm soát tốt.', dev: 'Kèm cặp hiệu quả, hai kỹ sư mới tiến bộ rõ rệt.', how: 'Là hình mẫu về thực thi xuất sắc trong nhóm.' } })
  };

  // s23-s25 — nhân viên quá hạn tự đánh giá, tách theo trạng thái goal
  /* Nộp bổ sung ở từng lần nhắc (§27.1, §27.3, chốt lại 07/10/2026). Nhân viên làm Tự đánh giá ngay trên màn, không còn file.
     Mỗi lần dùng một nhân viên ở hai thời điểm: ngày nhắc đầu tiên của lần đó thì CHƯA nộp (nv12 đến nv15, đi trọn luồng
     được), ngày cuối của lần đó thì ĐÃ nộp theo bản dựng sẵn dưới đây (nv16 đến nv19).
     Mục tiêu còn thiếu thì nhân viên gửi Quản lý trực tiếp duyệt như bình thường (goalEvents, xem goalsAt ở model);
     gửi sau hạn Tự đánh giá là Mục tiêu nộp trễ. */
  function lateSeed(scenario, at, scores, overall) {
    return {
      scenario: scenario,
      self: ev(at, { goalScores: scores, howScores: [4, 3, 4, 3, 4],
        comments: { what: 'Các kết quả chính đã hoàn thành theo cam kết đầu năm.', dev: 'Đã hoàn thành kế hoạch phát triển và áp dụng vào công việc.', how: 'Chủ động phối hợp và giữ cam kết với các nhóm liên quan.' },
        overall: { score: overall, comment: 'Hoàn thành phần lớn mục tiêu, cần cải thiện việc cập nhật tiến độ đúng hạn.' } })
    };
  }
  // Điểm từng mục tiêu theo thứ tự mục tiêu đã duyệt của hồ sơ
  function scoresOf(id, list) {
    var out = {};
    goalsOf(id).forEach(function (g, i) { out[g.id] = list[i] != null ? list[i] : 3; });
    return out;
  }
  function goalsOf(id) {
    return ((window.PMS_EMPLOYEES || []).filter(function (e) { return e.id === id; })[0] || { goals: [] }).goals
      .filter(function (g) { return g.status === 'approved'; });
  }
  Y.y9 = lateSeed('s23', '2027-01-20', scoresOf('y9', [4, 3]), 3.5);                        // lần 1, đủ mục tiêu
  // Lần 2: mục tiêu công việc còn ở bản nháp, gửi duyệt sau hạn ngày 21/01 (nộp trễ), QLTT duyệt ngày 23/01
  Y.y14 = lateSeed('s27', '2027-01-25', { yg36: 4, yg37: 3 }, 3.5);
  Y.y14.goalEvents = [
    { id: 'yg36', type: 'what', title: 'Giảm thời gian phản hồi yêu cầu của đối tác', result: 'Thời gian phản hồi trung bình dưới 3 giờ làm việc.',
      prio: 'h', s: '01/01', e: '31/12', comments: [], sentAt: '2027-01-21', approvedAt: '2027-01-23' }
  ];
  // Lần 3: có bản nháp lưu từ trước hạn Tự đánh giá, quá hạn vẫn giữ để làm tiếp (nv14)
  Y.e8 = lateSeed('s29', '2027-01-28', scoresOf('e8', [3, 3]), 3);
  Y.e8.selfDraft = { at: '2027-01-15', goalScores: {}, howScores: { 0: 4, 1: 3 },
    comments: { what: 'Đã hoàn thành phần lớn kế hoạch sản phẩm của năm.' }, overall: {} };
  Y.e8.selfDraft.goalScores[goalsOf('e8')[0].id] = 3;
  // Lần 4: QLTT yêu cầu cập nhật mục tiêu phát triển ngày 26/01, nhân viên sửa và gửi lại ngày 28/01 (nộp trễ), duyệt 29/01
  Y.y16 = lateSeed('s28', '2027-02-02', { yg40: 3, yg41: 3 }, 3);
  Y.y16.goalEvents = [
    { id: 'yg41', type: 'dev', title: 'Nâng cao kỹ năng phân tích thử nghiệm A/B', result: 'Hoàn thành khóa học, thiết kế và đọc kết quả 3 thử nghiệm cho nhóm Wallet.',
      prio: null, s: '01/03', e: '30/11', comments: [], updateAt: '2027-01-26', sentAt: '2027-01-28', approvedAt: '2027-01-29' }
  ];
  // QLTT cũng là Quản lý cấp 2 (chị chốt 15/12/2026, §6): QLTT gửi 03/02, hết hạn QLTT 08/02 thì điểm tự chép sang cột QL cấp 2
  Y.y17 = {
    self: ev('2027-01-14', { overall: { score: 4, comment: 'Dịch vụ thanh toán định kỳ đã tách xong và vận hành ổn định.' },
      comments: { what: 'Tách dịch vụ đúng hạn, không phát sinh sự cố P1.', dev: 'Hoàn thành khóa thiết kế hệ thống và chia sẻ 2 bản thiết kế.', how: 'Chủ động phối hợp với các nhóm phụ thuộc.' } }),
    lm: ev('2027-02-03', { overall: { score: 4, comment: 'Hoàn thành tốt việc tách dịch vụ, chất lượng ổn định.' },
      comments: { what: 'Bàn giao đúng hạn, vận hành ổn định.', dev: 'Áp dụng tốt kiến thức thiết kế vào dự án.', how: 'Phối hợp tốt với các nhóm liên quan.' } })
  };
  /* Đổi PIC giữa timeline (§13.3, chị chốt 15/12/2026). Bản đã gửi của người cũ ghi `by`; picChanges: [{ role, at, from, to }]. */
  var OLD_LM = { name: 'Trần Quang Huy', login: 'huy.tran', ini: 'TH' };
  var OLD_LM2 = { name: 'Phạm Thành Long', login: 'long.pham', ini: 'PL' };
  var OLD_HOD = { name: 'Lê Hoàng Minh', login: 'minh.le', ini: 'LM' };
  var A = window.PMS_YER_ACTORS;
  function selfOf(at, score) {
    return ev(at, { overall: { score: score, comment: 'Các mục tiêu chính đều đạt, một số hạng mục vượt kế hoạch.' },
      comments: { what: 'Mục tiêu công việc đạt và vượt chỉ tiêu.', dev: 'Hoàn thành kế hoạch phát triển.', how: 'Chủ động phối hợp với các nhóm.' } });
  }
  function lmOf(at, score, by) {
    return ev(at, { by: by, overall: { score: score, comment: 'Kết quả tốt, đóng góp rõ cho nhóm.' },
      comments: { what: 'Hoàn thành đúng cam kết.', dev: 'Có tiến bộ rõ trong năm.', how: 'Tinh thần hợp tác tốt.' } });
  }
  // y18: QLTT cũ (huy.tran) gửi 27/01, HRBP đổi sang QLTT mới (thanh.le) ngày 30/01, còn trong timeline QLTT
  Y.y18 = { self: selfOf('2027-01-14', 4), lm: lmOf('2027-01-27', 4, OLD_LM),
    picChanges: [{ role: 'lm', at: '2027-01-30', from: OLD_LM, to: { name: LM.name, login: LM.login, ini: LM.ini } }] };
  // y19: QL cấp 2 cũ (long.pham) lưu điểm 11/02, HRBP đổi sang QL cấp 2 mới (dang.nguyen) ngày 13/02
  Y.y19 = { self: selfOf('2027-01-13', 4), lm: lmOf('2027-01-29', 4),
    lm2: ev('2027-02-11', { score: 3.5, comment: 'Đồng thuận phần lớn với Quản lý trực tiếp.', source: 'manual', by: OLD_LM2 }),
    picChanges: [{ role: 'lm2', at: '2027-02-13', from: OLD_LM2, to: { name: 'Nguyễn Hải Đăng', login: 'dang.nguyen', ini: 'NĐ' } }] };
  // y20: HOD cũ (minh.le) lưu điểm 25/02, HRBP đổi sang HOD mới (anh.pham) ngày 27/02
  Y.y20 = { self: selfOf('2027-01-12', 4.5), lm: lmOf('2027-01-28', 4.5),
    lm2: ev('2027-02-12', { score: 4.5, comment: 'Đồng thuận với Quản lý trực tiếp.', source: 'manual' }),
    hod: ev('2027-02-25', { score: 4, comment: 'Cần thêm thời gian kiểm chứng tác động.', source: 'manual', by: OLD_HOD }),
    picChanges: [{ role: 'hod', at: '2027-02-27', from: OLD_HOD, to: A.hod }] };

  // Danh sách Quản lý cấp 2, Trưởng đơn vị có hồ sơ nộp bổ sung lần 3 mà QLTT chấm vượt mức tối đa 3 (05/10/2026)
  Y.e7 = lateSeed('s31', '2027-01-28', scoresOf('e7', [3, 3]), 3);
  Y.e7.lm = ev('2027-02-05', { overall: { score: 3.5, comment: 'Kết quả tốt nhưng cần nộp hồ sơ đúng hạn.' },
    comments: { what: 'Các mục tiêu chính đạt yêu cầu.', dev: 'Có tiến bộ trong kế hoạch phát triển.', how: 'Phối hợp tốt với nhóm.' }, capConfirmed: { max: 3, score: 3.5, at: '2027-02-05' } });
  Y.e8.lm = ev('2027-02-05', { overall: { score: 3.5, comment: 'Kết quả đạt yêu cầu; cần cải thiện việc nộp hồ sơ đúng hạn.' },
    comments: { what: 'Các mục tiêu chính hoàn thành.', dev: 'Có đầu tư cho kế hoạch phát triển.', how: 'Tinh thần hợp tác tốt.' }, capConfirmed: { max: 3, score: 3.5, at: '2027-02-05' } });
  // HRBP tải điểm hộ HOD cho hồ sơ bị giới hạn điểm 3: duyệt điểm này phải qua popup xác nhận vượt mức (05/10/2026)
  Y.e8.hrbpUpload = ev('2027-02-26', { score: 3.5, comment: 'Giữ mức đề xuất của Quản lý trực tiếp sau phiên rà soát cấp khối.', approved: false, by: 'Lý Minh Châu (chau.ly)' });
  // QLTT gửi đánh giá cho hồ sơ nộp bổ sung ngày 05/02/2027 (tình huống `QLTT đã gửi trên hồ sơ nộp bổ sung`, 04/10/2026)
  Y.y16.lm = ev('2027-02-05', { overall: { score: 3, comment: 'Kết quả đạt yêu cầu; cần cải thiện việc cập nhật tiến độ và nộp hồ sơ đúng hạn.' },
    comments: { what: 'Các mục tiêu chính hoàn thành theo cam kết, số liệu đo lường rõ ràng.', dev: 'Có tiến bộ trong kế hoạch phát triển cá nhân.', how: 'Phối hợp tốt với các nhóm liên quan.' } });
  Y.y10 = { scenario: 's24' };  // thiếu Development goal đã duyệt (mục tiêu phát triển còn ở bản nháp, không gửi duyệt)
  /* Chưa có mục tiêu nào: quá hạn thì gửi hai mục tiêu ngày 20/01 (nộp trễ), QLTT duyệt ngày 25/01 (nv22, nv23).
     Trước hạn (nv04) hai mục tiêu này chưa tồn tại. */
  Y.y11 = {
    scenario: 's25',
    goalEvents: [
      { id: 'yg42', type: 'what', title: 'Chuẩn hóa tài liệu yêu cầu cho nhóm sáng kiến mới', result: '100% yêu cầu mới có tài liệu theo mẫu chung, được nhóm phát triển xác nhận trước khi làm.',
        prio: 'h', s: '01/01', e: '31/12', comments: [], sentAt: '2027-01-20', approvedAt: '2027-01-25' },
      { id: 'yg43', type: 'dev', title: 'Nâng cao kỹ năng phân tích dữ liệu bằng SQL', result: 'Hoàn thành khóa SQL nâng cao và tự xây 2 báo cáo theo dõi chỉ số sản phẩm.',
        prio: null, s: '01/03', e: '30/11', comments: [], sentAt: '2027-01-20', approvedAt: '2027-01-25' }
    ]
  };
  // Đủ mục tiêu, gửi thêm một mục tiêu công việc ngày 26/01 (nộp trễ, lần nhắc 3), QLTT duyệt ngày 28/01 (nv24, lm11, lm12)
  Y.y15 = Object.assign(Y.y15 || {}, {
    goalEvents: [
      { id: 'yg44', type: 'what', title: 'Tối ưu chi phí hạ tầng cho dịch vụ giới thiệu bạn bè', result: 'Giảm 15% chi phí hạ tầng hằng tháng mà không tăng độ trễ P95.',
        prio: 'm', s: '01/10', e: '31/12', comments: [], sentAt: '2027-01-26', approvedAt: '2027-01-28' }
    ]
  });

  // s26 — chưa có mục tiêu, quá hạn thì gửi hai mục tiêu (nộp trễ) ngày 20/01, QLTT duyệt 22/01, nhân viên nộp bổ sung ở lần nhắc 3.
  Y.y12 = {
    scenario: 's26',
    goalEvents: [
      { id: 'late-y12-what', type: 'what', title: 'Giảm thời gian xử lý yêu cầu ưu tiên',
        result: '90% yêu cầu ưu tiên được xử lý trong 4 giờ làm việc.', s: '01/01', e: '31/12', prio: 'h', comments: [],
        sentAt: '2027-01-20', approvedAt: '2027-01-22' },
      { id: 'late-y12-dev', type: 'dev', title: 'Nâng cao năng lực phân tích dữ liệu vận hành',
        result: 'Hoàn thành khóa Power BI và xây dựng 2 dashboard theo dõi chất lượng dịch vụ.', s: '01/03', e: '30/11', prio: null, comments: [],
        sentAt: '2027-01-20', approvedAt: '2027-01-22' }
    ],
    self: ev('2027-01-28', {
      goalScores: { 'late-y12-what': 4, 'late-y12-dev': 3 },
      howScores: [4, 3, 4, 4, 3],
      comments: {
        what: 'Đã duy trì SLA cho nhóm yêu cầu ưu tiên và giảm đáng kể lượng hồ sơ tồn.',
        dev: 'Đã hoàn thành khóa học, hai dashboard đang được nhóm dùng trong họp tuần.',
        how: 'Chủ động phối hợp và theo sát các cam kết với khách hàng nội bộ.'
      },
      overall: { score: 3.5, comment: 'Hoàn thành tốt các mục tiêu chính; cần tiếp tục nâng khả năng dự báo tải vận hành.' }
    })
  };

  /* ── Thay đổi mục tiêu sau khi đã gửi Tự đánh giá (§8.4, chị chốt 30/12/2026) ──
     selfVersions: các bản đã gửi theo thứ tự; bản nào hết hiệu lực do model tính từ goalEvents (recallAt, approvedAt trong hạn). */
  function howAll(v) { return [v, v, v, v, v]; }
  function sentLog(list) {
    return list.map(function (v, i) {
      var c = JSON.parse(JSON.stringify(v));
      return i ? { type: 'resubmit', at: v.at, time: v.time, before: JSON.parse(JSON.stringify(list[i - 1])), after: c }
        : { type: 'submit', at: v.at, time: v.time, overall: v.overall.score };
    });
  }
  // y21: gửi 07/01, thu hồi mục tiêu phát triển duy nhất 12/01, không kịp sửa trong hạn; gửi duyệt lại 20/01, duyệt 21/01, nộp bổ sung 22/01 (lần nhắc 2)
  var Y21_CMT = { what: 'Hoàn thành 12 tính năng trong kế hoạch, số lỗi P1, P2 của luồng thanh toán giảm 43%.', dev: 'Đã hoàn thành khóa học và áp dụng vào dịch vụ quản lý cửa hàng.', how: 'Chủ động phối hợp với nhóm vận hành khi có sự cố.' };
  var y21v1 = ev('2027-01-07', { time: '10:20', goalScores: { yg61: 4, yg62: 4, yg63: 3, yg64: 4 }, howScores: howAll(4), comments: Y21_CMT,
    overall: { score: 4, comment: 'Các mục tiêu trọng tâm của năm đều hoàn thành, chất lượng luồng thanh toán cải thiện rõ.' } });
  var y21v2 = ev('2027-01-22', { time: '15:10', goalScores: { yg61: 4, yg62: 4, yg63: 3, yg64: 3 }, howScores: howAll(4),
    comments: Object.assign({}, Y21_CMT, { dev: 'Đã hoàn thành khóa học, áp dụng được vào 1 dịch vụ và đang mở rộng sang dịch vụ thứ hai.' }),
    overall: { score: 4, comment: 'Các mục tiêu trọng tâm của năm đều hoàn thành, chất lượng luồng thanh toán cải thiện rõ.' } });
  Y.y21 = {
    scenario: 's27', selfVersions: [y21v1, y21v2], selfLog: sentLog([y21v1, y21v2]),
    goalEvents: [{ id: 'yg64', type: 'dev', title: 'Nâng cao năng lực thiết kế hệ thống chịu tải lớn',
      result: 'Hoàn thành khóa học, áp dụng vào 1 dịch vụ của nhóm và lập kế hoạch cho dịch vụ thứ hai.', s: '01/02', e: '31/12', prio: null, comments: [],
      recallAt: '2027-01-12', recallTime: '09:15', sentAt: '2027-01-20', approvedAt: '2027-01-21', approvedTime: '10:30' }],
    lm: ev('2027-01-29', { overall: { score: 4, comment: 'Kết quả công việc tốt, cần chủ động hơn về tiến độ cập nhật mục tiêu.' },
      goalScores: { yg61: 4, yg62: 4, yg63: 3, yg64: 3 }, howScores: howAll(4),
      comments: { what: 'Các mục tiêu trọng tâm hoàn thành đúng cam kết.', dev: 'Áp dụng được kiến thức vào dịch vụ thật.', how: 'Phối hợp tốt khi xử lý sự cố.' } })
  };
  // y22: gửi 08/01, thu hồi 1 trong 2 mục tiêu phát triển 12/01, sửa và gửi duyệt 14/01, duyệt sáng 15/01, gửi lại chiều 15/01
  var Y22_CMT = { what: 'Màn hình báo cáo mới đưa tỷ lệ mở hằng tuần lên 58%, thời gian tải trang còn 1,4 giây.', dev: 'Hoàn thành khóa học và tổ chức 4 buổi chia sẻ cho khối.', how: 'Luôn lắng nghe phản hồi của cửa hàng trước khi thiết kế.' };
  var y22v1 = ev('2027-01-08', { time: '14:05', goalScores: { yg65: 5, yg66: 4, yg67: 3, yg68: 4, yg69: 4 }, howScores: howAll(4), comments: Y22_CMT,
    overall: { score: 4, comment: 'Tôi hoàn thành các cải tiến chính của ứng dụng cửa hàng và lan tỏa được kiến thức trong khối.' } });
  var y22v2 = ev('2027-01-15', { time: '15:40', goalScores: { yg65: 5, yg66: 4, yg67: 3, yg68: 3, yg69: 4 }, howScores: howAll(4), comments: Y22_CMT,
    overall: { score: 4, comment: 'Tôi hoàn thành các cải tiến chính của ứng dụng cửa hàng và lan tỏa được kiến thức trong khối.' } });
  Y.y22 = {
    scenario: 's28', selfVersions: [y22v1, y22v2], selfLog: sentLog([y22v1, y22v2]),
    goalEvents: [{ id: 'yg68', type: 'dev', title: 'Hoàn thành khóa thiết kế trải nghiệm cho kỹ sư',
      result: 'Hoàn thành khóa học, trình bày 3 đề xuất cải tiến và triển khai 1 đề xuất.', s: '01/02', e: '31/12', prio: null, comments: [],
      recallAt: '2027-01-12', recallTime: '10:05', sentAt: '2027-01-14', approvedAt: '2027-01-15', approvedTime: '09:30' }],
    lm: ev('2027-01-27', { overall: { score: 4, comment: 'Các cải tiến có số liệu rõ ràng, đóng góp tốt cho khối.' },
      goalScores: { yg65: 5, yg66: 4, yg67: 3, yg68: 3, yg69: 4 }, howScores: howAll(4),
      comments: { what: 'Kết quả đo lường rõ, vượt mục tiêu ở màn hình báo cáo.', dev: 'Chia sẻ kiến thức đều đặn.', how: 'Đặt người dùng làm trọng tâm.' } })
  };
  // y23: gửi 08/01, gửi duyệt mục tiêu công việc mới 12/01, QLTT duyệt 14/01 (về Chưa tự đánh giá), gửi lại 18/01
  var Y23_CMT = { what: '20 dịch vụ đã dùng chung quy trình triển khai, chi phí môi trường thử nghiệm giảm 28%.', dev: 'Đã thi đậu chứng chỉ và chia sẻ lại cho nhóm.', how: 'Hỗ trợ các nhóm khác khi chuyển quy trình.' };
  var y23v1 = ev('2027-01-08', { time: '09:45', goalScores: { yg70: 4, yg71: 4, yg72: 4 }, howScores: howAll(4), comments: Y23_CMT,
    overall: { score: 4, comment: 'Quy trình triển khai chung giúp các nhóm tiết kiệm nhiều thời gian.' } });
  var y23v2 = ev('2027-01-18', { time: '10:15', goalScores: { yg70: 4, yg71: 4, yg72: 4, yg76: 4 }, howScores: howAll(4), comments: Y23_CMT,
    overall: { score: 4, comment: 'Quy trình triển khai chung và việc tự động hóa sao lưu giúp hệ thống ổn định hơn.' } });
  Y.y23 = {
    scenario: 's29', selfVersions: [y23v1, y23v2], selfLog: sentLog([y23v1, y23v2]),
    goalEvents: [{ id: 'yg76', type: 'what', title: 'Tự động hóa sao lưu dữ liệu cho 3 hệ thống lõi', result: 'Sao lưu tự động hằng ngày, thời gian khôi phục dưới 1 giờ.',
      s: '01/10', e: '31/12', prio: 'm', comments: [], sentAt: '2027-01-12', approvedAt: '2027-01-14', approvedTime: '11:00' }],
    lm: ev('2027-01-26', { overall: { score: 4, comment: 'Quy trình chung mang lại hiệu quả rõ, tiếp tục mở rộng trong năm 2027.' },
      goalScores: { yg70: 4, yg71: 4, yg72: 4, yg76: 4 }, howScores: howAll(4),
      comments: { what: 'Hoàn thành tốt, có số liệu trước và sau.', dev: 'Áp dụng được ngay kiến thức từ chứng chỉ.', how: 'Hỗ trợ đồng nghiệp tận tình.' } })
  };
  // y24: gửi 08/01, gửi duyệt mục tiêu mới 15/01, QLTT duyệt 20/01 (sau hạn): bản đã gửi vẫn được ghi nhận, mục tiêu mới không được đánh giá
  Y.y24 = {
    scenario: 's30',
    self: ev('2027-01-08', { time: '11:30', goalScores: { yg73: 4, yg74: 5, yg75: 4 }, howScores: howAll(4),
      comments: { what: 'Bộ chỉ số được 3 nhóm dùng hằng tuần, báo cáo tháng còn 3 giờ.', dev: 'Đã trình bày 5 báo cáo cho cấp quản lý.', how: 'Phản hồi nhanh các yêu cầu số liệu.' },
      overall: { score: 4.5, comment: 'Các báo cáo tự động giúp khối kinh doanh ra quyết định nhanh hơn.' } }),
    goalEvents: [{ id: 'yg77', type: 'what', title: 'Thử nghiệm mô hình dự báo cửa hàng ngừng hoạt động', result: 'Mô hình thử nghiệm đạt độ chính xác từ 70%.',
      s: '01/11', e: '31/12', prio: 'm', comments: [], sentAt: '2027-01-15', approvedAt: '2027-01-20', approvedTime: '09:00' }],
    lm: ev('2027-01-28', { overall: { score: 4.5, comment: 'Báo cáo tự động là đóng góp nổi bật của năm.' },
      goalScores: { yg73: 4, yg74: 5, yg75: 4 }, howScores: howAll(4),
      comments: { what: 'Vượt mục tiêu ở phần tự động hóa báo cáo.', dev: 'Trình bày rõ ràng, thuyết phục.', how: 'Trách nhiệm và chủ động.' } })
  };

  window.PMS_YER = Y;

  /* ── 6. Điểm từng mục tiêu — sinh tự động quanh điểm toàn diện ─
     Chỉ số nguyên 1-5, ổn định theo id để không đổi giữa các lần mở.  */
  function hashInt(str) {
    var h = 0, i;
    for (i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) % 997; }
    return h;
  }
  function spread(base, seed) {
    var v = Math.round(base) + [0, 0, 1, -1, 0][seed % 5];
    return Math.max(1, Math.min(5, v));
  }
  function fillBlock(empId, side, block) {
    var emp = (window.PMS_EMPLOYEES || []).filter(function (e) { return e.id === empId; })[0];
    if (!emp || !block || !block.overall) return;
    var goals = (emp.goals || []).filter(function (g) { return g.status === 'approved'; });
    if (!block.goalScores) {
      block.goalScores = {};
      goals.forEach(function (g) { block.goalScores[g.id] = spread(block.overall.score, hashInt(empId + side + g.id)); });
    }
    if (!block.howScores) {
      block.howScores = [0, 1, 2, 3, 4].map(function (i) { return spread(block.overall.score, hashInt(empId + side + 'how' + i)); });
    }
  }
  Object.keys(Y).forEach(function (id) {
    fillBlock(id, 'self', Y[id].self);
    fillBlock(id, 'lm', Y[id].lm);
  });
  // e10 gửi lại ngày 10/01: ghi đủ bản trước và bản sau cho Lịch sử chỉnh sửa (§8.2), sau khi điểm mục tiêu đã được điền
  (function () {
    var re = Y.e10.selfLog[2], copy = function () { return JSON.parse(JSON.stringify(Y.e10.self)); };
    re.after = copy(); re.before = copy();
    re.before.overall = { score: 4, comment: 'Nền tảng MLOps đã phục vụ ổn định nhiều mô hình.' };
    re.before.goalScores.g30 = 4;
    re.before.comments.what = 'Platform phục vụ 15 mô hình production, đạt mục tiêu.';
  })();
  Object.keys(MYR_SELF_NEW).forEach(function (id) { fillBlock(id, 'myrself', window.PMS_SELFEVAL[id]); });
  Object.keys(MYR_LM_NEW).forEach(function (id) { fillBlock(id, 'myrlm', window.PMS_LM1EVAL[id]); });

  /* ── 7. Danh mục kịch bản demo ──────────────────────
     Gộp theo VAI TRÒ chứ không theo giai đoạn: người review thường xem hết
     phần của một vai rồi mới sang vai khác, nên xếp theo vai dễ theo dõi hơn.
     Mỗi tình huống chỉ rõ luôn màn hình cần mở để thanh demo tự điều hướng. */
  window.PMS_YER_SCREENS = {
    'E-05': { path: 'E-05/index.html', vi: 'Màn Nhân viên',       en: 'Employee screen' },
    'M-05': { path: 'M-05/index.html', vi: 'Danh sách Quản lý',  en: 'Manager list' },
    'M-06': { path: 'M-06/index.html', vi: 'Chi tiết nhân viên', en: 'Employee detail' }
  };

  window.PMS_YER_GROUPS = [
    { id: 'r-nv',  role: 'nv',  vi: 'Nhân viên',           en: 'Employee' },
    { id: 'r-lm',  role: 'lm',  vi: 'Quản lý trực tiếp',   en: 'Line Manager' },
    { id: 'r-lm2', role: 'lm2', vi: 'Quản lý cấp 2',       en: 'Second-level Manager' },
    { id: 'r-hod', role: 'hod', vi: 'Trưởng đơn vị',      en: 'Head of Division' }
  ];

  /* Nhóm tình huống trên thanh demo M-06 (sắp lại 04/10/2026): theo vai đang xem, rồi Trước / Trong / Sau bước của chính vai đó,
     gọi đúng tên bước trên dải quy trình, nên tên nhóm luôn khớp với bước đang mở trên màn. Nhóm Trong bước của QLTT có ba nhóm con.
     Mỗi tình huống là một giao diện khác nhau ở đúng một ngày. */
  /* Thanh demo sắp lại 15/12/2026 (chị chọn: theo vai, rồi theo mốc): MỘT ô chọn tình huống chung cho E-05, M-05, M-06, đủ mọi
     tình huống; nhóm theo vai, trong vai theo mốc thời gian; nhóm `Danh sách nhân viên` là tình huống của màn M-05. */
  window.PMS_YER_SUBGROUPS = [
    { id: 'nv-self',     vi: 'Nhân viên - Trong thời gian Tự đánh giá', en: 'Employee - During the self assessment' },
    { id: 'nv-change',   vi: 'Nhân viên - Thay đổi mục tiêu sau khi đã gửi Tự đánh giá', en: 'Employee - Goal changes after submitting the self assessment' },
    { id: 'nv-after',    vi: 'Nhân viên - Sau hạn Tự đánh giá (đã gửi đúng hạn, thai sản)', en: 'Employee - After the self assessment deadline (on time, maternity)' },
    { id: 'nv-late',     vi: 'Nhân viên - Quá hạn, đang trong các lần nhắc', en: 'Employee - Overdue, during the reminders' },
    { id: 'nv-latedone', vi: 'Nhân viên - Đã nộp bổ sung', en: 'Employee - Late submission done' },
    { id: 'nv-nosubmit', vi: 'Nhân viên - Không nộp sau 4 lần nhắc', en: 'Employee - Not submitted after 4 reminders' },
    { id: 'lm-pre',     vi: 'QLTT - Trước bước Quản lý trực tiếp', en: 'Line manager - Before the line manager step' },
    { id: 'lm-change',  vi: 'QLTT - Nhân viên thay đổi mục tiêu sau khi đã gửi Tự đánh giá', en: 'Line manager - Goal changes after the employee submitted' },
    { id: 'lm-in-std',  vi: 'QLTT - Trong bước Quản lý trực tiếp: Hồ sơ cần đánh giá', en: 'Line manager - In the step: profiles to review' },
    { id: 'lm-in-late', vi: 'QLTT - Trong bước Quản lý trực tiếp: Nộp bổ sung Tự đánh giá', en: 'Line manager - In the step: late self assessment' },
    { id: 'lm-in-done', vi: 'QLTT - Trong bước Quản lý trực tiếp: QLTT đã gửi', en: 'Line manager - In the step: review submitted' },
    { id: 'lm-post',    vi: 'QLTT - Sau bước Quản lý trực tiếp', en: 'Line manager - After the line manager step' },
    { id: 'lm-list',    vi: 'QLTT - Danh sách nhân viên (M-05)', en: 'Line manager - Employee list (M-05)' },
    { id: 'lm2-pre',    vi: 'Quản lý cấp 2 - Trước bước Quản lý cấp 2', en: 'Second-level manager - Before the step' },
    { id: 'lm2-in',     vi: 'Quản lý cấp 2 - Trong bước Quản lý cấp 2', en: 'Second-level manager - In the step' },
    { id: 'lm2-post',   vi: 'Quản lý cấp 2 - Sau bước Quản lý cấp 2', en: 'Second-level manager - After the step' },
    { id: 'lm2-list',   vi: 'Quản lý cấp 2 - Danh sách nhân viên (M-05)', en: 'Second-level manager - Employee list (M-05)' },
    { id: 'hod-pre',    vi: 'Trưởng đơn vị - Trước bước Trưởng đơn vị', en: 'Head of department - Before the step' },
    { id: 'hod-in',     vi: 'Trưởng đơn vị - Trong bước Trưởng đơn vị', en: 'Head of department - In the step' },
    { id: 'hod-post',   vi: 'Trưởng đơn vị - Sau bước Trưởng đơn vị', en: 'Head of department - After the step' },
    { id: 'hod-list',   vi: 'Trưởng đơn vị - Danh sách nhân viên (M-05)', en: 'Head of department - Employee list (M-05)' }
  ];

  window.PMS_YER_SCENARIOS = [
    /* ── Nhân viên ──
       Chốt 28/09/2026: mọi hồ sơ demo của Nhân viên đều là một tình huống có số, không còn nhóm
       Hồ sơ khác (chọn hồ sơ lẻ thì ngày hệ thống không khớp với câu chuyện của hồ sơ). */
    { id: 'nv01', g: 'r-nv', sub: 'nv-self', emp: 'e7', role: 'nv', date: '2027-01-12', screen: 'E-05',
      vi: 'Đủ mục tiêu, chưa tự đánh giá', en: 'Goals complete, not self-assessed yet',
      wvi: 'Luồng chuẩn: form tự đánh giá mở đầy đủ, có Lưu nháp và Gửi tự đánh giá.',
      wen: 'The standard flow: the full self-assessment form with Save draft and Submit.' },
    // goalsFromData: tab Danh sách mục tiêu hiện đúng mục tiêu của hồ sơ, không dùng bản tĩnh (chị chốt 23/10/2026, PMSYer.goalTabFromData)
    { id: 'nv02', g: 'r-nv', sub: 'nv-self', emp: 'y13', role: 'nv', date: '2027-01-12', screen: 'E-05', goalsFromData: true,
      vi: 'Thiếu mục tiêu công việc', en: 'Work goal missing',
      wvi: 'Vẫn tự đánh giá và lưu nháp được. Lưu nháp thì nhắc bổ sung mục tiêu; nút Gửi tự đánh giá bị khóa tới khi đủ mục tiêu. Tab Danh sách mục tiêu có mục tiêu công việc còn ở Nháp và mục tiêu phát triển Đã duyệt.',
      wen: 'The employee can still self-assess and save a draft. Saving reminds them to add the goal; submit stays locked until goals are complete. The Goal list tab shows the work goal still in Draft and the approved development goal.' },
    { id: 'nv03', g: 'r-nv', sub: 'nv-self', emp: 'y1', role: 'nv', date: '2027-01-12', screen: 'E-05', goalsFromData: true,
      vi: 'Thiếu mục tiêu phát triển', en: 'Development goal missing',
      wvi: 'Giống nv02 nhưng thiếu loại mục tiêu còn lại. Khối Lưu ý của tab Đánh giá cuối năm nói đúng loại còn thiếu.',
      wen: 'Same as nv02 with the other goal type missing. The note on the Year-End tab names the missing type.' },
    { id: 'nv04', g: 'r-nv', sub: 'nv-self', emp: 'y11', role: 'nv', date: '2027-01-12', screen: 'E-05', goalsFromData: true,
      vi: 'Thiếu cả hai loại mục tiêu', en: 'Both goal types missing',
      wvi: 'Chưa có mục tiêu nào được duyệt: hai bảng mục tiêu trống, vẫn chấm được Mục tiêu hành vi và điểm toàn diện để lưu nháp.',
      wen: 'No approved goals: both goal tables are empty, but behavioral goals and the overall rating can still be drafted.' },
    { id: 'nv05', g: 'r-nv', sub: 'nv-self', emp: 'y2', role: 'nv', date: '2027-01-12', screen: 'E-05',
      vi: 'Đang nghỉ thai sản', en: 'On maternity leave',
      wvi: 'Không bắt buộc Tự đánh giá, nhưng vẫn làm được nếu muốn.',
      wen: 'Self assessment is not required, but is still available if wanted.' },
    // Cùng hồ sơ nv05, đã qua hạn Tự đánh giá mà không làm (chị chốt 18/10/2026)
    { id: 'nv26', g: 'r-nv', sub: 'nv-after', emp: 'y2', role: 'nv', date: '2027-01-22', screen: 'E-05',
      vi: 'Nghỉ thai sản, không bắt buộc Tự đánh giá - bước QLTT', en: 'Maternity leave, self assessment not required - line manager step',
      wvi: 'Khối Lưu ý nói hạn Tự đánh giá đã kết thúc và Tiếp theo: Quản lý trực tiếp đánh giá cho nhân viên tới hết hạn của QLTT. Không có việc gì cho nhân viên, các ô đều khóa.',
      wen: 'The note says the self-assessment deadline has passed and Next: the line manager reviews until the manager deadline. Nothing to do for the employee; all fields are locked.' },
    { id: 'nv06', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'y10', role: 'nv', date: '2027-01-22', screen: 'E-05',
      vi: 'Quá hạn, thiếu mục tiêu phát triển - lần nhắc 2', en: 'Overdue, development goal missing - reminder 2',
      wvi: 'Khối quá hạn ở lần nhắc 2. Nhập và lưu nháp được ngay, nút Gửi khóa tới khi mục tiêu được duyệt. Tab Danh sách mục tiêu không còn nút Thu hồi.',
      wen: 'The overdue box at reminder 2. The employee can fill in and save a draft right away; Submit stays locked until the goal is approved. The Goal list tab has no Withdraw.' },
    { id: 'nv07', g: 'r-nv', sub: 'nv-self', emp: 'e10', role: 'nv', date: '2027-01-14', screen: 'E-05',
      vi: 'Đã gửi tự đánh giá - còn chỉnh sửa được', en: 'Submitted - still editable',
      wvi: 'Box xanh Bạn đã hoàn thành Tự đánh giá, dòng dưới ghi có thể chỉnh sửa tới khi nào; có nút Chỉnh sửa và icon Lịch sử chỉnh sửa.',
      wen: 'Green box: self assessment completed, editable until the deadline; Edit button and edit history icon.' },
    { id: 'nv08', g: 'r-nv', sub: 'nv-after', emp: 'e10', role: 'nv', date: '2027-01-22', screen: 'E-05',
      vi: 'Đã gửi tự đánh giá - đã quá hạn chỉnh sửa', en: 'Submitted - editing closed',
      wvi: 'Qua hạn Tự đánh giá: box Đang chờ QLTT đánh giá, vẫn xanh vì nhân viên đã xong việc; nút Chỉnh sửa mất, còn icon Lịch sử chỉnh sửa.',
      wen: 'Past the deadline: box awaiting the line manager, still green since the employee is done, no Edit button, the edit history icon stays.' },
    { id: 'nv09', g: 'r-nv', sub: 'nv-self', emp: 'y6', role: 'nv', date: '2027-01-08', screen: 'E-05',
      vi: 'Đã có ngày làm việc cuối cùng', en: 'Last working day already set',
      wvi: 'Badge Ngày làm việc cuối cùng nằm dưới box thông tin nhân viên. Nhân viên vẫn tự đánh giá theo hạn chung.',
      wen: 'The last-working-day badge sits under the employee info box. The employee self-assesses on the normal deadline.' },
    { id: 'nv10', g: 'r-nv', sub: 'nv-self', emp: 'y3', role: 'nv', date: '2027-01-12', screen: 'E-05',
      vi: 'Có mục tiêu đã đánh giá hoàn thành với Quản lý cũ', en: 'Goals already closed with the previous manager',
      wvi: 'Mục tiêu đã chốt hoàn thành có nhãn riêng, điểm đã khóa; cột Điểm QLTT ghi domain Quản lý cũ ngay dưới điểm.',
      wen: 'Closed goals carry their own label and a locked score; the manager column shows the previous manager domain under the score.' },
    // Hết phiên làm việc (F1, chị chốt 16/12/2026). session: câu được gõ sẵn vào ô nhận xét đầu tiên, chưa lưu, rồi cảnh báo tự mở. acts null: rời tình huống thì xóa bản nháp đã tự lưu.
    { id: 'nv27', g: 'r-nv', sub: 'nv-self', emp: 'e7', role: 'nv', date: '2027-01-12', screen: 'E-05',
      session: { vi: 'Đã hoàn thành phần lớn kế hoạch của năm, còn một hạng mục chuyển sang quý sau.', en: 'Most of the plan for the year is done; one item moves to next quarter.' },
      acts: { e7: { selfDraft: null } },
      vi: 'Hết phiên khi đang nhập Tự đánh giá', en: 'Session expires while entering the self assessment',
      wvi: 'Ô nhận xét đầu tiên được gõ sẵn, chưa lưu. Sau vài giây hiện Phiên làm việc sắp hết, đếm 20 giây (thật là 5 phút), báo nội dung sẽ tự động lưu nháp; bấm Lưu nháp và đăng nhập lại thì lưu luôn, quay lại đúng màn (prototype không có màn đăng nhập). Để hết giờ: nội dung được lưu nháp, chỉ còn nút Đăng nhập lại; bấm vào thì nội dung vẫn còn. Muốn xem lại bấm nút Sắp hết phiên.',
      wen: 'The first comment is typed but not saved. A few seconds later the expiry warning counts down 20 seconds (5 minutes in production). Let it run out: the content is saved as a draft and only Sign in again remains; after that the content is still there. Use Session expiring to replay.' },
    { id: 'nv28', g: 'r-nv', sub: 'nv-self', emp: 'e10', role: 'nv', date: '2027-01-14', screen: 'E-05',
      session: { vi: 'Bổ sung: đã bàn giao tài liệu cho nhóm.', en: 'Added: handover documents delivered to the team.' },
      acts: { e10: { selfEditing: { at: '2027-01-14' }, selfDraft: JSON.parse(JSON.stringify({ goalScores: Y.e10.self.goalScores || {}, howScores: Y.e10.self.howScores || [],
        comments: Y.e10.self.comments || {}, overall: Y.e10.self.overall || {} })) } },
      vi: 'Hết phiên khi đang sửa bản đã gửi', en: 'Session expires while editing a submitted version',
      wvi: 'Nhân viên đang sửa bản đã gửi thì hết phiên: popup ghi nội dung đã được lưu nháp, chưa gửi lại. Đăng nhập lại vẫn ở chế độ chỉnh sửa, bản đã gửi trước đó vẫn có hiệu lực.',
      wen: 'The session expires while editing a submitted version: the popup says the changes are saved but not resubmitted. After signing in the employee is still editing and the submitted version still stands.' },
    { id: 'nv11', g: 'r-nv', sub: 'nv-after', emp: 'e12', role: 'nv', date: '2027-03-04', screen: 'E-05',
      vi: 'Có nhận xét của Quản lý cấp 2 và Trưởng đơn vị', en: 'Comments from the second-level manager and HOD',
      wvi: 'Đã tự đánh giá, có điểm QLTT. Cuối trang có thêm ô nhận xét của Quản lý cấp 2 và Trưởng đơn vị, không hiện điểm của hai cấp này.',
      wen: 'Self assessment done with line-manager scores. A comment box from the second-level manager and HOD is added at the bottom, without their ratings.' },
    { id: 'nv12', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'y9', role: 'nv', date: '2027-01-19', screen: 'E-05',
      vi: 'Quá hạn, đủ mục tiêu - lần nhắc 1', en: 'Overdue, goals complete - reminder 1',
      wvi: 'Đi trọn luồng: khối quá hạn, làm Tự đánh giá ngay bên dưới rồi gửi một lần, cuối cùng là banner đã nộp bổ sung. Lần 1 chưa có hình thức xử lý.',
      wen: 'The full flow: the overdue box, complete the self assessment below and submit once, then the late banner. Round 1 carries no measure.' },
    { id: 'nv13', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'y14', role: 'nv', date: '2027-01-22', screen: 'E-05',
      vi: 'Quá hạn, đã gửi mục tiêu còn thiếu, đang chờ duyệt - lần nhắc 2', en: 'Overdue, missing goal sent and pending - reminder 2',
      wvi: 'Mục tiêu công việc gửi duyệt ngày 21/01, sau hạn, nên có nhãn Mục tiêu nộp trễ và đang Chờ duyệt. Vẫn làm và lưu nháp được, chưa gửi được tới khi mục tiêu được duyệt.',
      wen: 'The work goal was sent on 21/01, after the deadline, so it is a late goal awaiting approval. The employee can fill in and save a draft, but cannot submit until it is approved.' },
    { id: 'nv14', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'e8', role: 'nv', date: '2027-01-27', screen: 'E-05',
      vi: 'Quá hạn, có bản nháp từ trước hạn - lần nhắc 3', en: 'Overdue with a draft saved before the deadline - reminder 3',
      wvi: 'Bản nháp lưu ngày 15/01 vẫn còn để làm tiếp. Hình thức xử lý của lần này là điểm toàn diện tối đa 3; popup gửi nhắc lại lần nhắc, số ngày trễ, hình thức xử lý và mục tiêu còn chờ duyệt.',
      wen: 'The draft saved on 15/01 is kept to continue. This round caps the overall rating at 3; the submit popup repeats the reminder, the days late, the measure and the goal still pending.' },
    { id: 'nv15', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'y16', role: 'nv', date: '2027-02-01', screen: 'E-05',
      vi: 'Quá hạn, mục tiêu sửa theo Yêu cầu cập nhật của QLTT - lần nhắc 4', en: 'Overdue, goal edited after an update request - reminder 4',
      wvi: 'QLTT bấm Yêu cầu cập nhật mục tiêu phát triển ngày 26/01, nhân viên sửa và gửi lại ngày 28/01 nên mục tiêu có nhãn Mục tiêu nộp trễ. Hình thức xử lý: cắt giảm một phần tiền thưởng và tạm hoãn 6 tháng.',
      wen: 'The manager requested an update of the development goal on 26/01; the employee sent it again on 28/01, so it is a late goal. Measure: bonus cut and a 6-month deferral.' },
    { id: 'nv22', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'y11', role: 'nv', date: '2027-01-21', screen: 'E-05',
      vi: 'Quá hạn, đã gửi 2 mục tiêu nộp trễ, đang chờ duyệt - lần nhắc 1', en: 'Overdue, 2 late goals sent and pending - reminder 1',
      wvi: 'Chưa có mục tiêu nào trước hạn. Ngày 20/01 nhân viên gửi một mục tiêu công việc và một mục tiêu phát triển: cả hai có nhãn Mục tiêu nộp trễ, đang Chờ duyệt. Chưa gửi Tự đánh giá được.',
      wen: 'No goals before the deadline. On 20/01 the employee sent one work goal and one development goal: both are late goals awaiting approval. The self assessment cannot be submitted yet.' },
    { id: 'nv23', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'y11', role: 'nv', date: '2027-01-26', screen: 'E-05',
      vi: 'Quá hạn, 2 mục tiêu nộp trễ đã được duyệt - lần nhắc 2', en: 'Overdue, 2 late goals approved - reminder 2',
      wvi: 'Cùng hồ sơ với nv22: QLTT duyệt hai mục tiêu ngày 25/01, sau hạn Tự đánh giá. Hai mục tiêu vào bảng đánh giá, vẫn mang nhãn Mục tiêu nộp trễ; nhân viên làm và gửi được.',
      wen: 'Same profile as nv22: the manager approved both goals on 25/01, after the deadline. They join the review table with the late goal label; the employee can complete and submit.' },
    { id: 'nv24', g: 'r-nv', sub: 'nv-late', fresh: true, emp: 'y15', role: 'nv', date: '2027-01-27', screen: 'E-05',
      vi: 'Quá hạn, đủ mục tiêu, còn 1 mục tiêu nộp trễ chờ duyệt - lần nhắc 3', en: 'Overdue, goals complete, 1 late goal pending - reminder 3',
      wvi: 'Đủ mục tiêu đã duyệt nên gửi được. Popup gửi nói còn 1 mục tiêu đang chờ duyệt: mục tiêu này không có trong bản gửi và không được đánh giá.',
      wen: 'Approved goals are complete, so the employee can submit. The submit popup says 1 goal is still pending: it is not in the submission and will not be rated.' },
    { id: 'nv16', g: 'r-nv', sub: 'nv-latedone', fresh: true, emp: 'y9', role: 'nv', date: '2027-01-21', screen: 'E-05',
      vi: 'Đã nộp bổ sung ở lần nhắc thứ 1', en: 'Late self assessment submitted at reminder 1',
      wvi: 'Đã nộp ở lần nhắc 1: nhãn đỏ ghi số ngày trễ và lần nhắc; lần này chưa có hình thức xử lý nên không có dòng nào. Không có nút Chỉnh sửa.',
      wen: 'Submitted at reminder 1: the red label shows the days late and the reminder; no consequence applies yet, so no line is shown. No Edit button.' },
    { id: 'nv17', g: 'r-nv', sub: 'nv-latedone', fresh: true, emp: 'y14', role: 'nv', date: '2027-01-26', screen: 'E-05',
      vi: 'Đã nộp bổ sung ở lần nhắc thứ 2', en: 'Late self assessment submitted at reminder 2',
      wvi: 'Mở ra là màn đã nộp: banner ghi ngày gửi và nhãn Trễ hạn; mục tiêu công việc mang nhãn Mục tiêu nộp trễ. Lần này chưa có hình thức xử lý.',
      wen: 'Opens on the submitted state: the banner shows the date and the Late label; the work goal carries the late goal label. No measure this round.' },
    { id: 'nv18', g: 'r-nv', sub: 'nv-latedone', fresh: true, emp: 'e8', role: 'nv', date: '2027-01-29', screen: 'E-05',
      vi: 'Đã nộp bổ sung ở lần nhắc thứ 3', en: 'Late self assessment submitted at reminder 3',
      wvi: 'Đã nộp ở lần nhắc 3: nhãn đỏ ghi số ngày trễ và lần nhắc, tầng dưới là hình thức xử lý.',
      wen: 'Submitted at reminder 3: the red label shows the days late and the reminder, with the consequence below.' },
    { id: 'nv19', g: 'r-nv', sub: 'nv-latedone', fresh: true, emp: 'y16', role: 'nv', date: '2027-02-03', screen: 'E-05',
      vi: 'Đã nộp bổ sung ở lần nhắc thứ 4', en: 'Late self assessment submitted at reminder 4',
      wvi: 'Đã nộp ở lần nhắc 4: nhãn đỏ ghi số ngày trễ và lần nhắc, tầng dưới là hình thức xử lý ghi đủ nguyên văn.',
      wen: 'Submitted at reminder 4: the red label shows the days late and the reminder, with the full consequence below.' },
    /* Không nộp sau 4 lần nhắc nhở có ba trường hợp (chị chốt 08/10/2026), mỗi trường hợp một cặp Nhân viên - QLTT:
       đủ mục tiêu thì QLTT vẫn đánh giá (nv20 - lm08); thiếu mục tiêu thì dừng (nv21 - lm17); QLTT cũng không đánh giá tới hết
       hạn thì dừng (nv25 - lm27). */
    { id: 'nv20', g: 'r-nv', sub: 'nv-nosubmit', emp: 'e13', role: 'nv', date: '2027-02-04', screen: 'E-05',
      vi: 'Không nộp sau 4 lần nhắc, đủ mục tiêu: QLTT vẫn đánh giá', en: 'Not submitted after 4 reminders, goals complete: the manager still reviews',
      wvi: 'Box vàng: không nộp sau 4 lần nhắc, QLTT vẫn đánh giá, hạn chót 08/02, và hình thức kỷ luật; các ô đều khóa.',
      wen: 'Yellow box: nothing submitted after 4 reminders, the manager still reviews, due 08/02, plus the disciplinary measure; every field is locked.' },
    // Cùng hồ sơ với nv06 nhưng đã qua hạn nộp bổ sung. fresh: bản nháp làm thử ở nv06 không lọt sang đây.
    { id: 'nv21', g: 'r-nv', sub: 'nv-nosubmit', fresh: true, emp: 'y10', role: 'nv', date: '2027-02-05', screen: 'E-05',
      vi: 'Không nộp sau 4 lần nhắc, thiếu mục tiêu: bổ sung tới hết hạn QLTT', en: 'Not submitted after 4 reminders, goal missing: can still be added until the manager deadline',
      wvi: 'Box vàng: bạn cần bổ sung mục tiêu phát triển, hạn chót 08/02; QLTT duyệt rồi đánh giá; quá hạn thì quy trình trên hệ thống dừng; kèm hình thức xử lý. Tab Danh sách mục tiêu có nhãn và dải vàng.',
      wen: 'Yellow box: add the missing development goal by 08/02; the manager approves it and reviews; otherwise the process stops in the system; plus the measure. The Goal list tab shows the label and the yellow strip.' },
    { id: 'nv29', g: 'r-nv', sub: 'nv-nosubmit', fresh: true, emp: 'y10', role: 'nv', date: '2027-02-12', screen: 'E-05',
      vi: 'Không nộp sau 4 lần nhắc, hết hạn QLTT vẫn thiếu mục tiêu: Dừng quy trình', en: 'Not submitted after 4 reminders, goal still missing at the manager deadline: stopped',
      wvi: 'Box Dừng quy trình, không có điểm. Lý do: không nộp sau 4 lần nhắc và QLTT không đánh giá trước 08/02; rồi hình thức xử lý.',
      wen: 'The review stops with no rating. Reason: nothing submitted after 4 reminders and no manager review by 08/02; then the measure.' },
    { id: 'nv25', g: 'r-nv', sub: 'nv-nosubmit', emp: 'e2', role: 'nv', date: '2027-02-12', screen: 'E-05',
      vi: 'Không nộp sau 4 lần nhắc, QLTT không đánh giá: Dừng quy trình', en: 'Not submitted after 4 reminders, no manager review: stopped',
      wvi: 'Box Dừng quy trình, không có điểm. Lý do: không nộp sau 4 lần nhắc và QLTT không đánh giá trước 08/02; rồi hình thức xử lý.',
      wen: 'The review stops with no rating. Reason: nothing submitted after 4 reminders and no manager review by 08/02; then the measure.' },

    /* ── Quản lý trực tiếp ── */
    // Thay đổi mục tiêu sau khi đã gửi Tự đánh giá (§8.4, chị chốt 30/12/2026); tình huống Quản lý đi kèm ở lm33 đến lm41
    { id: 'nv30', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y21', role: 'nv', date: '2027-01-11', screen: 'E-05',
      vi: 'Đã gửi, có 1 mục tiêu phát triển - thử thu hồi', en: 'Submitted, 1 development goal - try withdrawing it',
      wvi: 'Tab Danh sách mục tiêu: mở mục tiêu phát triển, bấm Thu hồi để sửa. Popup báo trạng thái chuyển sang Chưa tự đánh giá, cần sửa mục tiêu, gửi QLTT duyệt, rồi đánh giá và gửi lại. Bấm Tạo mục tiêu rồi Gửi quản lý để xem popup thêm mục tiêu mới.',
      wen: 'Goal list tab: open the development goal and withdraw it. The popup says the status becomes not self-assessed: update the goal, get it approved, rate it and resubmit. Create a goal and send it to see the new-goal popup.' },
    { id: 'nv31', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y21', role: 'nv', date: '2027-01-13', screen: 'E-05',
      vi: 'Đã thu hồi mục tiêu phát triển duy nhất - cần bổ sung và gửi lại', en: 'Withdrew the only development goal - add it and resubmit',
      wvi: 'Box vàng Bạn cần hoàn thành Tự đánh giá cuối năm: đã thu hồi mục tiêu nên cần gửi lại, đang thiếu Mục tiêu phát triển. Điểm và nhận xét còn lại nằm sẵn ở bản nháp; nút Gửi lại khóa tới khi mục tiêu được duyệt.',
      wen: 'Yellow box: a goal was withdrawn, so the employee needs to resubmit; a development goal is missing. Other ratings and comments are kept as a draft; Resubmit is locked until the goal is approved.' },
    { id: 'nv32', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y22', role: 'nv', date: '2027-01-11', screen: 'E-05',
      vi: 'Đã gửi, có 2 mục tiêu phát triển - thử thu hồi 1 mục tiêu', en: 'Submitted, 2 development goals - try withdrawing one',
      wvi: 'Như nv30 nhưng popup nêu hai cách: không dùng mục tiêu này nữa thì gửi lại ngay, vẫn muốn dùng thì sửa và gửi QLTT duyệt.',
      wen: 'Same as nv30, but the popup gives two options: resubmit now without this goal, or update it and send it for approval.' },
    { id: 'nv33', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y22', role: 'nv', date: '2027-01-13', screen: 'E-05',
      vi: 'Đã thu hồi 1 trong 2 mục tiêu phát triển - gửi lại được ngay', en: 'Withdrew 1 of 2 development goals - can resubmit now',
      wvi: 'Box vàng nêu hai cách: gửi lại ngay, hoặc sửa mục tiêu và gửi QLTT duyệt. Nút Gửi lại mở; mục tiêu đã thu hồi không còn trong bảng đánh giá.',
      wen: 'Yellow box with two options: resubmit now, or update the goal and send it for approval. Resubmit is available; the withdrawn goal is no longer in the review table.' },
    { id: 'nv34', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y22', role: 'nv', date: '2027-01-15', screen: 'E-05',
      vi: 'Đã gửi lại sau khi thu hồi mục tiêu - hoàn thành', en: 'Resubmitted after withdrawing a goal - completed',
      wvi: 'Box xanh trở lại. Icon Lịch sử chỉnh sửa: lần 1 ghi đã thu hồi mục tiêu sau lần gửi này nên cần gửi lại, lần 2 đang được ghi nhận.',
      wen: 'The green box is back. Edit history: submission 1 says a goal was withdrawn afterwards, submission 2 is current.' },
    { id: 'nv35', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y23', role: 'nv', date: '2027-01-13', screen: 'E-05',
      vi: 'Có mục tiêu mới đang chờ duyệt - vẫn hoàn thành', en: 'New goal awaiting approval - still completed',
      wvi: 'Box vẫn xanh, thêm một dòng báo có 1 mục tiêu đang chờ duyệt và trạng thái đổi thế nào khi QLTT duyệt. Mục tiêu này chưa có trong bảng đánh giá.',
      wen: 'The box stays green with a line saying 1 new goal awaits approval. The goal is not in the review table yet.' },
    { id: 'nv36', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y23', role: 'nv', date: '2027-01-14', screen: 'E-05',
      vi: 'Mục tiêu mới đã được duyệt - cần đánh giá và gửi lại', en: 'New goal approved - rate it and resubmit',
      wvi: 'Box vàng: có 1 mục tiêu mới được duyệt, cần đánh giá và gửi lại. Mục tiêu mới có nhãn Mới, chưa đánh giá; các mục tiêu khác giữ điểm cũ ở bản nháp.',
      wen: 'Yellow box: 1 new goal was approved and must be rated before resubmitting. The new goal is tagged New, not rated; other ratings are kept as a draft.' },
    { id: 'nv37', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y21', role: 'nv', date: '2027-01-19', screen: 'E-05',
      vi: 'Quá hạn, chưa gửi lại sau khi thu hồi mục tiêu - lần nhắc 1', en: 'Overdue, not resubmitted after withdrawing a goal - reminder 1',
      wvi: 'Box nộp trễ lần nhắc 1, có dòng nêu đã thu hồi mục tiêu và chưa gửi lại trước hạn. Vẫn thiếu mục tiêu phát triển nên nút Gửi khóa.',
      wen: 'Late box at reminder 1 with a line saying a goal was withdrawn and nothing was resubmitted before the deadline. A development goal is still missing, so Submit is locked.' },
    { id: 'nv38', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y21', role: 'nv', date: '2027-01-21', screen: 'E-05',
      vi: 'Quá hạn, chưa nộp - vẫn thu hồi được mục tiêu đã duyệt', en: 'Overdue, not submitted - approved goals can still be withdrawn',
      wvi: 'Đủ mục tiêu, nút Nộp mở. Tab Danh sách mục tiêu: vì chưa nộp nên vẫn có Thu hồi để sửa, popup nhắc chỉ được nộp 1 lần.',
      wen: 'Goals are complete and Submit is available. Goal list tab: Withdraw is still available because nothing was submitted; the popup reminds that only one submission is allowed.' },
    { id: 'nv39', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y21', role: 'nv', date: '2027-01-25', screen: 'E-05',
      vi: 'Đã nộp bổ sung - mục tiêu đã khóa, không thu hồi được', en: 'Late submission done - goals locked, cannot be withdrawn',
      wvi: 'Tab Danh sách mục tiêu không còn Thu hồi, Sửa, Tạo mục tiêu; dải đầu tab nói rõ lý do. Tab Đánh giá cuối năm không có nút Chỉnh sửa.',
      wen: 'The Goal list tab has no Withdraw, Edit or Create; the strip explains why. The Year-End tab has no Edit button.' },
    { id: 'nv40', g: 'r-nv', sub: 'nv-change', freshPick: true, emp: 'y24', role: 'nv', date: '2027-01-20', screen: 'E-05',
      vi: 'Mục tiêu mới được duyệt sau hạn - vẫn hoàn thành, mục tiêu đã khóa', en: 'New goal approved after the deadline - still completed, goals locked',
      wvi: 'Box xanh, Tự đánh giá đã gửi vẫn được giữ. Mục tiêu duyệt sau hạn không có trong bảng đánh giá, box có một dòng báo. Tab Danh sách mục tiêu đã khóa: không có Thu hồi, Tạo mục tiêu.',
      wen: 'The submission still counts. The goal approved after the deadline is not in the review table and the box says so. The Goal list tab is locked: no Withdraw, no Create.' },
    /* Tình huống của màn Quản lý (sắp lại 04/10/2026, YER-SPEC §44, §46). Mỗi tình huống là MỘT giao diện ở MỘT ngày.
       sub: nhóm trên thanh demo M-06 (PMS_YER_SUBGROUPS, Trước / Trong / Sau bước của vai). Tên tình huống theo khuôn
       `[Ai] + [tình trạng]` (NV, QLTT, Quản lý cấp 2, Trưởng đơn vị). pair: tình huống Nhân viên cùng hồ sơ để dẫn qua lại.
       Tình huống M-05 không có sub. */
    { id: 'lm01', g: 'r-lm', sub: 'lm-pre', emp: 'e10', role: 'lm', date: '2027-01-14', screen: 'M-06', pair: 'nv07',
      vi: 'NV đã hoàn thành Tự đánh giá', en: 'Employee completed the self assessment',
      wvi: 'Box xanh Nhân viên đã hoàn thành Tự đánh giá, có thể chỉnh sửa tới 18/01. Chưa tới bước QLTT nên chưa báo chờ QLTT; QLTT chỉ xem.',
      wen: 'Green box: the employee completed the self assessment and can edit until 18/01. The manager step has not opened, so nothing awaits the manager; view only.' },
    { id: 'lm02', g: 'r-lm', sub: 'lm-pre', emp: 'y6', role: 'lm', date: '2027-01-08', screen: 'M-06', pair: 'nv09',
      vi: 'NV chưa hoàn thành Tự đánh giá, có LWD', en: 'Employee not self-assessed yet, last working day set',
      wvi: 'Box vàng chỉ có một dòng Nhân viên chưa Tự đánh giá, hạn chót 18/01. Chưa tới bước QLTT nên không nhắc việc của QLTT; Ngày làm cuối ở nhãn dưới thẻ nhân viên.',
      wen: 'Yellow box with one line: not self-assessed yet, due 18/01. The manager step has not opened, so no manager task is shown; the last working day is the badge under the employee card.' },
    { id: 'lm03', g: 'r-lm', sub: 'lm-pre', emp: 'e4', role: 'lm', date: '2027-01-12', screen: 'M-06',
      vi: 'NV nghỉ thai sản', en: 'Employee on maternity leave',
      wvi: 'Box vàng một dòng Nhân viên đang nghỉ thai sản, không bắt buộc Tự đánh giá. Từ 19/01 (lm07) mới có khối hướng dẫn hai bước.',
      wen: 'One-line yellow box: on maternity leave, self assessment not required. The two-step guide appears from 19/01 (lm07).' },
    // Quản lý thấy gì khi nhân viên thay đổi mục tiêu sau khi đã gửi (§8.4, 30/12/2026)
    { id: 'lm33', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y21', role: 'lm', date: '2027-01-11', screen: 'M-06', pair: 'nv30',
      vi: 'Trước khi thay đổi: NV đã hoàn thành Tự đánh giá', en: 'Before the change: employee completed the self assessment',
      wvi: 'Box xanh, có điểm và nhận xét của nhân viên. Dùng để so với lm34.',
      wen: 'Green box with the employee rating and comments. Compare with lm34.' },
    { id: 'lm34', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y21', role: 'lm', date: '2027-01-13', screen: 'M-06', pair: 'nv31',
      vi: 'NV thu hồi mục tiêu phát triển duy nhất', en: 'Employee withdrew the only development goal',
      wvi: 'Box vàng Nhân viên chưa Tự đánh giá: nói rõ vì nhân viên đã thu hồi mục tiêu và đang thiếu Mục tiêu phát triển. Điểm, nhận xét của nhân viên là dấu gạch; QLTT không thấy bản cũ.',
      wen: 'Yellow box: not self-assessed, because the employee withdrew a goal and is missing a development goal. Employee ratings and comments show a dash; the old version is hidden.' },
    { id: 'lm35', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y22', role: 'lm', date: '2027-01-13', screen: 'M-06', pair: 'nv33',
      vi: 'NV thu hồi 1 trong 2 mục tiêu phát triển', en: 'Employee withdrew 1 of 2 development goals',
      wvi: 'Như lm34 nhưng không có dòng thiếu mục tiêu: nhân viên gửi lại được ngay.',
      wen: 'Same as lm34 without the missing-goal line: the employee can resubmit now.' },
    { id: 'lm36', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y23', role: 'lm', date: '2027-01-13', screen: 'M-06', pair: 'nv35',
      vi: 'NV gửi mục tiêu mới, chờ QLTT duyệt', en: 'Employee sent a new goal for approval',
      wvi: 'Box vẫn xanh, thêm dòng có 1 mục tiêu chờ QLTT duyệt và điều xảy ra khi duyệt.',
      wen: 'The box stays green, with a line about 1 goal awaiting approval and what approving does.' },
    { id: 'lm37', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y23', role: 'lm', date: '2027-01-14', screen: 'M-06', pair: 'nv36',
      vi: 'QLTT đã duyệt mục tiêu mới, NV cần gửi lại', en: 'New goal approved, employee must resubmit',
      wvi: 'Box vàng Nhân viên chưa Tự đánh giá vì có mục tiêu mới được duyệt. Bảng mục tiêu có thêm mục tiêu mới, cột điểm nhân viên để trống.',
      wen: 'Yellow box: not self-assessed because a new goal was approved. The table includes the new goal; the employee rating column is empty.' },
    { id: 'lm38', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y21', role: 'lm', date: '2027-01-19', screen: 'M-06', pair: 'nv37',
      vi: 'NV không gửi lại kịp hạn: nộp trễ, lần nhắc 1', en: 'Not resubmitted by the deadline: late, reminder 1',
      wvi: 'Box vàng Đang chờ nhân viên nộp bổ sung như mọi hồ sơ nộp trễ, thêm dòng nêu nhân viên đã thay đổi mục tiêu và chưa gửi lại trước hạn. QLTT chưa đánh giá được.',
      wen: 'Yellow waiting box as for any late profile, plus a line saying the employee withdrew a goal and did not resubmit before the deadline. The manager cannot rate yet.' },
    { id: 'lm39', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y21', role: 'lm', date: '2027-01-25', screen: 'M-06', pair: 'nv39',
      vi: 'NV đã nộp bổ sung sau khi thay đổi mục tiêu', en: 'Late submission done after the goal change',
      wvi: 'QLTT đánh giá như thường, box có nhãn trễ hạn.',
      wen: 'The manager rates as usual with the late label.' },
    { id: 'lm40', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y24', role: 'lm', date: '2027-01-20', screen: 'M-06', pair: 'nv40',
      vi: 'Mục tiêu mới duyệt sau hạn: không đánh giá cuối năm', en: 'Goal approved after the deadline: not rated',
      wvi: 'QLTT đánh giá theo bản nhân viên đã gửi. Mục tiêu duyệt sau hạn không có trong bảng, box có một dòng báo.',
      wen: 'The manager rates on the submitted version. The goal approved after the deadline is not in the table and the box says so.' },
    { id: 'lm41', g: 'r-lm', sub: 'lm-change', freshPick: true, emp: 'y21', role: 'lm', date: '2027-01-14', screen: 'M-05',
      vi: 'Danh sách: 3 NV về Chưa tự đánh giá, 1 NV vẫn hoàn thành', en: 'List: 3 employees back to not self-assessed, 1 still completed',
      wvi: 'Lý Hoàng Nam, Phan Thảo Vy, Tạ Đức Anh: trạng thái Chưa tự đánh giá, điểm NV là dấu gạch, được tính vào dòng đếm NV chưa tự đánh giá. Nguyễn Khánh Linh vẫn NV đã tự đánh giá.',
      wen: 'Lý Hoàng Nam, Phan Thảo Vy and Tạ Đức Anh: not self-assessed, no employee rating, counted as not self-assessed. Nguyễn Khánh Linh stays completed.' },
    { id: 'lm04', g: 'r-lm', sub: 'lm-in-std', emp: 'e1', role: 'lm', date: '2027-01-22', screen: 'M-06',
      vi: 'NV đã hoàn thành Tự đánh giá, QLTT chưa đánh giá', en: 'Self assessment done, manager not reviewed yet',
      wvi: 'Luồng chuẩn: chấm từng mục tiêu, giá trị cốt lõi, nhận xét và điểm toàn diện. Bấm Gửi khi còn thiếu để xem popup thiếu thông tin và viền đỏ.',
      wen: 'Standard flow: rate each goal and core value, comment, then the overall rating. Submit with gaps to see the missing-info popup and red outlines.' },
    { id: 'lm31', g: 'r-lm', sub: 'lm-in-std', emp: 'e1', role: 'lm', date: '2027-01-22', screen: 'M-06',
      session: { vi: 'Hoàn thành đúng cam kết, chủ động xử lý các vấn đề phát sinh.', en: 'Delivered as committed and handled issues proactively.' },
      acts: { e1: { lmDraft: null } },
      vi: 'Hết phiên khi QLTT đang đánh giá', en: 'Session expires while the line manager is reviewing',
      wvi: 'Như nv27 nhưng ở màn của QLTT: ô nhận xét đầu tiên được gõ sẵn, chưa lưu; hết phiên thì lưu nháp, đăng nhập lại nội dung vẫn còn.',
      wen: 'Same as nv27 on the line manager screen: the first comment is typed but not saved; it is saved as a draft on expiry and still there after signing in.' },
    { id: 'lm05', g: 'r-lm', sub: 'lm-in-std', emp: 'y4', role: 'lm', date: '2027-01-20', screen: 'M-06',
      vi: 'NV có mục tiêu QLTT cũ đã đánh giá hoàn thành', en: 'Goals already closed by the former manager',
      wvi: 'Mục tiêu đã chốt có nhãn Đã đánh giá hoàn thành, điểm khóa, domain QLTT cũ dưới điểm; bấm vào dòng để xem popup hai lượt chấm.',
      wen: 'Closed goals carry the label, locked scores and the former manager domain; click the row to see both assessments.' },
    { id: 'lm06', g: 'r-lm', sub: 'lm-in-std', emp: 'y6', role: 'lm', date: '2027-01-25', screen: 'M-06', pair: 'nv09',
      vi: 'NV có LWD', en: 'Employee with a last working day',
      wvi: 'Badge Ngày làm việc cuối cùng dưới thông tin nhân viên; khối Lưu ý nhắc Nhân viên và QLTT hoàn thành đánh giá khi nhân viên còn làm việc.',
      wen: 'Last working day badge; the note says the employee and manager must finish while the employee is still working.' },
    { id: 'lm07', g: 'r-lm', sub: 'lm-in-std', emp: 'e4', role: 'lm', date: '2027-01-22', screen: 'M-06',
      vi: 'NV nghỉ thai sản, QLTT thêm mục tiêu và đánh giá', en: 'Maternity leave, the manager adds goals and reviews',
      wvi: 'Nhân viên thiếu mục tiêu: bước 1 nói thiếu gì và QLTT hãy nhập (tự động duyệt), bước 2 đánh giá. Bấm hai liên kết ở bước 1 để mở popup nhập tay hoặc import.',
      wen: 'Missing goal: step 1 says what is missing and asks the manager to add it (approved automatically), step 2 is the rating. The two links in step 1 open manual entry or import.' },
    { id: 'lm28', g: 'r-lm', sub: 'lm-in-std', emp: 'y2', role: 'lm', date: '2027-01-22', screen: 'M-06', pair: 'nv26',
      vi: 'NV nghỉ thai sản, đủ mục tiêu, không bắt buộc Tự đánh giá', en: 'Maternity leave, goals complete, self assessment not required',
      wvi: 'Nhân viên đủ mục tiêu: bước 1 rà soát, thêm nếu cần; bước 2 đánh giá. Cột điểm nhân viên để trống vì không bắt buộc Tự đánh giá.',
      wen: 'Goals complete: step 1 review and add if needed, step 2 rate. The employee rating column is empty as there is no self assessment.' },
    { id: 'lm08', g: 'r-lm', sub: 'lm-in-std', emp: 'e13', role: 'lm', date: '2027-02-04', screen: 'M-06', pair: 'nv20',
      vi: 'NV quá hạn sau 4 lần nhắc, đủ mục tiêu: QLTT vẫn đánh giá', en: 'Not submitted after 4 reminders, goals complete: the manager still reviews',
      wvi: 'Box vàng QLTT cần hoàn thành đánh giá, nhân viên không nộp bổ sung sau 4 lần nhắc; QLTT chấm dựa trên mục tiêu, cột điểm nhân viên để trống.',
      wen: 'Yellow box: the line manager needs to review, nothing submitted after 4 reminders; the manager rates from the goals and the employee rating column is empty.' },
    { id: 'lm09', g: 'r-lm', sub: 'lm-in-late', emp: 'y15', role: 'lm', date: '2027-01-20', screen: 'M-06',
      vi: 'NV chưa nộp, đang ở lần nhắc 1', en: 'Not submitted, reminder 1 open',
      wvi: 'Khối vàng Đang chờ nhân viên nộp bổ sung: lần nhắc 1, hạn nộp, chưa có hình thức xử lý. QLTT chưa chấm được.',
      wen: 'Yellow waiting block: reminder 1, its deadline, no measure yet. The manager cannot rate yet.' },
    { id: 'lm10', g: 'r-lm', sub: 'lm-in-late', emp: 'y15', role: 'lm', date: '2027-01-23', screen: 'M-06',
      vi: 'NV chưa nộp, đang ở lần nhắc 2', en: 'Not submitted, reminder 2 open',
      wvi: 'Khối vàng Đang chờ nhân viên nộp bổ sung: lần nhắc 2, hạn nộp, chưa có hình thức xử lý. QLTT chưa chấm được.',
      wen: 'Yellow waiting block: reminder 2, its deadline, no measure yet. The manager cannot rate yet.' },
    { id: 'lm11', g: 'r-lm', sub: 'lm-in-late', emp: 'y15', role: 'lm', date: '2027-01-27', screen: 'M-06', pair: 'nv24',
      vi: 'NV chưa nộp, đang ở lần nhắc 3, có mục tiêu nộp trễ chờ duyệt', en: 'Not submitted at reminder 3, a late goal awaiting approval',
      wvi: 'Khối vàng Đang chờ nhân viên nộp bổ sung: lần nhắc 3, hạn nộp, nộp ở lần này thì giới hạn điểm 3. QLTT chưa chấm được. Tab Danh sách mục tiêu có 1 mục tiêu nộp trễ đang chờ QLTT duyệt.',
      wen: 'Yellow waiting block: reminder 3, its deadline, submitting now caps the rating at 3. The manager cannot rate yet. The Goal list tab has 1 late goal awaiting approval.' },
    { id: 'lm12', g: 'r-lm', sub: 'lm-in-late', emp: 'y15', role: 'lm', date: '2027-02-01', screen: 'M-06',
      vi: 'NV chưa nộp, đang ở lần nhắc 4', en: 'Not submitted, reminder 4 open',
      wvi: 'Khối vàng Đang chờ nhân viên nộp bổ sung: lần nhắc 4, hạn nộp, nộp ở lần này thì cắt giảm thưởng. Mục tiêu QLTT đã duyệt ngày 28/01 có nhãn Mục tiêu nộp trễ. QLTT chưa chấm được.',
      wen: 'Yellow waiting block: reminder 4, its deadline, submitting now cuts the bonus. The manager cannot rate yet.' },
    { id: 'lm13', g: 'r-lm', sub: 'lm-in-late', emp: 'y10', role: 'lm', date: '2027-01-22', screen: 'M-06', pair: 'nv06',
      vi: 'NV chưa nộp, đang ở lần nhắc 2, còn thiếu mục tiêu', en: 'Not submitted at reminder 2, a goal missing',
      wvi: 'Khối vàng nói lần nhắc đang mở và loại mục tiêu còn thiếu; nếu hết các lần nhắc mà không bổ sung thì quy trình dừng.',
      wen: 'The yellow block names the open reminder and the missing goal type; if nothing arrives the review stops.' },
    { id: 'lm14', g: 'r-lm', sub: 'lm-in-late', emp: 'y9', role: 'lm', date: '2027-01-22', screen: 'M-06', pair: 'nv16',
      vi: 'NV đã nộp bổ sung ở lần nhắc 1', en: 'Late self assessment submitted at reminder 1',
      wvi: 'Banner nộp bổ sung: ngày gửi và nhãn Trễ hạn; tầng dưới ghi lần nhắc, chưa có hình thức xử lý. QLTT chấm như luồng chuẩn.',
      wen: 'Late banner with the date and the Late label; the lower tier shows the reminder, no measure yet. The manager rates as usual.' },
    { id: 'lm15', g: 'r-lm', sub: 'lm-in-late', emp: 'y12', role: 'lm', date: '2027-01-29', screen: 'M-06',
      vi: 'NV đã nộp bổ sung ở lần nhắc 3, giới hạn điểm 3', en: 'Late submission at reminder 3, rating capped at 3',
      wvi: 'Hai mục tiêu nhân viên gửi sau hạn có nhãn Mục tiêu nộp trễ. Tầng dưới banner ghi lần nhắc và hình thức xử lý; khối vàng giới hạn điểm 3 trong ô Đánh giá toàn diện, chấm cao hơn 3 thì popup gửi nhắc hình thức xử lý (không ô tick).',
      wen: 'The lower tier shows the reminder and the measure; a yellow cap notice sits in the overall rating, and rating above 3 shows the measure in the submit popup (no tick).' },
    { id: 'lm16', g: 'r-lm', sub: 'lm-in-late', emp: 'y16', role: 'lm', date: '2027-02-04', screen: 'M-06', pair: 'nv19',
      vi: 'NV đã nộp bổ sung ở lần nhắc 4, cắt giảm thưởng', en: 'Late submission at reminder 4, bonus cut',
      wvi: 'Tầng dưới banner ghi hình thức cắt giảm thưởng và tạm hoãn; ô điểm không có khối giới hạn điểm.',
      wen: 'The lower tier shows the bonus cut and deferral; no cap notice on the rating.' },
    { id: 'lm17', g: 'r-lm', sub: 'lm-in-late', emp: 'y10', role: 'lm', date: '2027-02-05', screen: 'M-06', pair: 'nv21',
      vi: 'NV quá hạn sau 4 lần nhắc, thiếu mục tiêu: QLTT nhắc, duyệt mục tiêu rồi đánh giá', en: 'Not submitted after 4 reminders, goal missing: the manager reminds, approves, then reviews',
      wvi: 'Box vàng QLTT cần hoàn thành đánh giá, hạn chót 08/02: nhân viên còn thiếu mục tiêu phát triển, QLTT nhắc bổ sung, duyệt ở tab Danh sách mục tiêu rồi đánh giá; quá hạn thì quy trình trên hệ thống dừng; kèm hình thức xử lý.',
      wen: 'Yellow box: the line manager needs to review by 08/02; a development goal is missing, so the manager reminds the employee, approves the goal, then reviews; otherwise the process stops in the system; plus the measure.' },
    { id: 'lm18', g: 'r-lm', sub: 'lm-in-done', emp: 'e10', role: 'lm', date: '2027-01-27', screen: 'M-06', pair: 'nv08',
      vi: 'QLTT đã gửi, còn thời gian chỉnh sửa', en: 'Review submitted, still editable',
      wvi: 'Box xanh QLTT đã hoàn thành đánh giá, có thể chỉnh sửa tới 08/02. Bấm Chỉnh sửa để xem popup xác nhận và khối đang chỉnh sửa; icon Lịch sử chỉnh sửa cạnh nút tải.',
      wen: 'Green box: the manager review is completed and editable until 08/02. Edit opens the confirmation and the editing block; the edit history icon sits next to download.' },
    { id: 'lm19', g: 'r-lm', sub: 'lm-in-done', emp: 'y16', role: 'lm', date: '2027-02-06', screen: 'M-06',
      vi: 'QLTT đã gửi trên hồ sơ nộp bổ sung', en: 'Review submitted on a late profile',
      wvi: 'Box xanh hai tầng: tầng trên QLTT đã hoàn thành và giờ gửi, tầng dưới ngày nhân viên nộp bổ sung, nhãn Trễ hạn, lần nhắc và hình thức xử lý.',
      wen: 'Two-tier green box: the completed review and its time on top; the late submission, Late label, reminder and measure below.' },
    { id: 'lm29', g: 'r-lm', sub: 'lm-in-done', emp: 'y17', role: 'lm', date: '2027-02-05', screen: 'M-06',
      vi: 'QLTT cũng là Quản lý cấp 2, đã gửi', en: 'Line manager is also second level, submitted',
      wvi: 'Bấm Chỉnh sửa rồi Gửi lại đánh giá: popup xác nhận có dòng báo khi bắt đầu thời gian QL cấp 2 đánh giá, điểm toàn diện của QLTT được điền sẵn vào cột QL cấp 2. Popup Gửi đánh giá lần đầu cũng có dòng này.',
      wen: 'Click Edit then Resubmit review: the confirm popup says the overall rating is pre-filled in the second-level column when the second-level review opens. The first Submit popup has the same line.' },
    { id: 'lm30', g: 'r-lm', sub: 'lm-in-done', emp: 'y18', role: 'lm', date: '2027-02-02', screen: 'M-06',
      vi: 'Đổi QLTT: QLTT cũ đã gửi', en: 'Line manager changed: previous manager submitted',
      wvi: 'HRBP đổi QLTT ngày 30/01. Dòng phụ ghi Gửi lúc 16:30 ngày 27/01/2027 bởi QLTT cũ (huy.tran); QLTT mới bấm Chỉnh sửa thì box ghi điểm và nhận xét là của QLTT cũ, có thể giữ nguyên hoặc sửa; gửi lại thì chỉ còn mốc gửi mới. Lịch sử chỉnh sửa ghi domain người gửi.',
      wen: 'HRBP changed the line manager on 30/01. The banner says submitted on 27/01/2027 by the previous line manager (huy.tran); the new manager can Edit and resubmit.' },
    { id: 'lm20', g: 'r-lm', sub: 'lm-post', emp: 'e10', role: 'lm', date: '2027-02-09', screen: 'M-06',
      vi: 'QLTT đã gửi, hết thời gian chỉnh sửa', en: 'Review submitted, editing closed',
      wvi: 'Qua hạn QLTT: box Đang chờ QL cấp 2 đánh giá, vẫn xanh vì QLTT đã xong việc; nút Chỉnh sửa mất, vẫn có icon Lịch sử chỉnh sửa và nút tải.',
      wen: 'Past the manager deadline: box awaiting the second-level manager, still green since the manager is done, no Edit; the edit history icon and download stay.' },
    { id: 'lm21', g: 'r-lm', sub: 'lm-post', emp: 'y12', role: 'lm', date: '2027-02-09', screen: 'M-06',
      vi: 'QLTT không đánh giá trước hạn', en: 'Manager missed the deadline',
      wvi: 'QLTT chưa gửi mà đã hết hạn: màn chỉ để xem, khối Lưu ý nói bước QLTT đã kết thúc.',
      wen: 'The manager did not submit before the deadline: view only, the note says the step has ended.' },
    { id: 'lm27', g: 'r-lm', sub: 'lm-post', emp: 'e2', role: 'lm', date: '2027-02-09', screen: 'M-06', pair: 'nv25',
      vi: 'NV quá hạn sau 4 lần nhắc, QLTT không đánh giá trước hạn: Dừng quy trình', en: 'Not submitted, no manager review by the deadline: stopped',
      wvi: 'Nhân viên không nộp bổ sung, đủ mục tiêu, nhưng QLTT không đánh giá tới hết 08/02: khối vàng Dừng quy trình đánh giá cuối năm, hồ sơ không có điểm nào; màn chỉ để xem.',
      wen: 'No late submission, goals complete, but no manager review by 08/02: a yellow Review stopped block, no rating at all; view only.' },
    { id: 'lm32', g: 'r-lm', sub: 'lm-post', emp: 'y10', role: 'lm', date: '2027-02-09', screen: 'M-06', pair: 'nv29',
      vi: 'NV quá hạn sau 4 lần nhắc, hết hạn QLTT vẫn thiếu mục tiêu: Dừng quy trình', en: 'Goal still missing at the manager deadline: stopped',
      wvi: 'Khối vàng Dừng quy trình đánh giá cuối năm: nhân viên không nộp và QLTT không đánh giá trước 08/02; kèm hình thức xử lý; màn chỉ để xem.',
      wen: 'A yellow Review stopped block: nothing submitted and no manager review by 08/02; plus the measure; view only.' },
    { id: 'lm22', g: 'r-lm', sub: 'lm-post', emp: 'e1', role: 'lm', date: '2027-02-20', screen: 'M-06',
      vi: 'Quản lý cấp 2 đã đánh giá', en: 'Second-level manager has rated',
      wvi: 'Box xanh QL cấp 2 đã hoàn thành đánh giá, có thể chỉnh sửa tới 22/02; thẻ Đánh giá toàn diện có điểm và nhận xét của QL cấp 2, ô HOD còn trống.',
      wen: 'Green box: the second-level review is completed and editable until 22/02; the overall card shows that review, the HOD panel is empty.' },
    { id: 'lm23', g: 'r-lm', sub: 'lm-post', emp: 'e1', role: 'lm', date: '2027-03-03', screen: 'M-06',
      vi: 'Trưởng đơn vị đã đánh giá', en: 'Head of department has rated',
      wvi: 'Box xanh HOD đã hoàn thành đánh giá, có thể chỉnh sửa tới 08/03. Thẻ Đánh giá toàn diện đủ bốn ô có điểm; Điểm cuối cùng vẫn là dấu gạch.',
      wen: 'Green box: the HOD review is completed and editable until 08/03. All four panels have ratings; the final rating is still a dash.' },
    { id: 'lm24', g: 'r-lm', sub: 'lm-post', emp: 'e1', role: 'lm', date: '2027-04-06', screen: 'M-06',
      vi: 'Đã công bố kết quả', en: 'Results published',
      wvi: 'Banner Đã công bố kết quả đánh giá cuối năm 2026, Ngày công bố và Điểm cuối cùng có số.',
      wen: 'The published banner with its date and the final rating.' },
    { id: 'lm25', g: 'r-lm', sub: 'lm-list', emp: 'y6', role: 'lm', date: '2027-01-25', screen: 'M-05',
      vi: 'Danh sách có đủ ba nhóm cần lưu ý', en: 'Roster showing all three flags at once',
      wvi: 'Cùng một danh sách có nhân viên thai sản, nhân viên có badge LWD và nhóm phải nộp trễ.',
      wen: 'One roster with a maternity case, an LWD badge and the people who must submit late.' },
    { id: 'lm26', g: 'r-lm', sub: 'lm-list', emp: 'e14', role: 'lm', date: '2027-02-12', screen: 'M-05',
      vi: 'Quá hạn - QLTT không đánh giá', en: 'Overdue - no line manager rating',
      wvi: 'Ô điểm QLTT để trống (—), không tag; hồ sơ vẫn đi tiếp vì nhân viên đã tự đánh giá.',
      wen: 'The line manager score stays empty (—), with no tag; the profile moves on since the employee self-assessed.' },

    /* ── Quản lý cấp 2 ── */
    /* Tình huống M-06 của Quản lý cấp 2, Trưởng đơn vị dùng đúng người trong danh sách của vai đó (05/10/2026):
       Quản lý cấp 2 e5 (LWD), e6 (thai sản), e7 (nộp bổ sung lần 3); Trưởng đơn vị e8 đến e12. */
    { id: 'lm2-01', g: 'r-lm2', sub: 'lm2-pre', emp: 'e5', role: 'lm2', date: '2027-02-05', screen: 'M-06',
      vi: 'Quản lý cấp 2 chưa tới bước, QLTT đã gửi', en: 'Before the second-level step, manager submitted',
      wvi: 'Box xanh QLTT đã hoàn thành đánh giá, có thể chỉnh sửa tới 08/02. Chưa tới bước QL cấp 2 nên chưa báo chờ QL cấp 2.',
      wen: 'Green box: the manager review is completed and editable until 08/02. The second-level step has not opened, so nothing awaits it.' },
    { id: 'lm2-02', g: 'r-lm2', sub: 'lm2-in', emp: 'e5', role: 'lm2', date: '2027-02-17', screen: 'M-06',
      vi: 'Quản lý cấp 2 chưa đánh giá, có điểm NV và QLTT', en: 'Not rated yet, employee and manager rated',
      wvi: 'Banner QLTT đã hoàn thành; dải quy trình ở bước Quản lý cấp 2; thẻ bốn ô, ô Quản lý cấp 2 còn trống; khối Lưu ý nhắc LWD.',
      wen: 'The manager completed banner; four panels with an empty second-level panel; the note shows the LWD.' },
    { id: 'lm2-03', g: 'r-lm2', sub: 'lm2-in', emp: 'e7', role: 'lm2', date: '2027-02-17', screen: 'M-06',
      vi: 'NV nộp bổ sung ở lần nhắc 3, điểm QLTT cao hơn mức tối đa 3', en: 'Late at reminder 3, manager rating above the maximum of 3',
      wvi: 'Banner QLTT đã hoàn thành, tầng dưới ghi ngày nộp bổ sung và hình thức giới hạn điểm 3; ô Quản lý trực tiếp có tag Cao hơn mức tối đa 3. Màn chỉ để xem; Quản lý cấp 2 chấm ở danh sách nhân viên.',
      wen: 'The late banner with the cap measure; the line manager panel carries the Above the maximum of 3 tag.' },
    { id: 'lm2-04', g: 'r-lm2', sub: 'lm2-in', emp: 'e6', role: 'lm2', date: '2027-02-17', screen: 'M-06',
      vi: 'NV nghỉ thai sản tự đánh giá, QLTT không đánh giá', en: 'Maternity leave, self-assessed, no line manager rating',
      wvi: 'Nhân viên thai sản vẫn tự nguyện Tự đánh giá; ô Quản lý trực tiếp để trống vì QLTT quá hạn không chấm. Màn chỉ để xem; Quản lý cấp 2 chấm ở danh sách nhân viên.',
      wen: 'The employee on maternity leave self-assessed anyway; the line manager panel stays empty.' },
    { id: 'lm2-05', g: 'r-lm2', sub: 'lm2-in', emp: 'e5', role: 'lm2', date: '2027-02-20', screen: 'M-06',
      vi: 'Quản lý cấp 2 đã đánh giá', en: 'Second-level rating saved',
      wvi: 'Box xanh QL cấp 2 đã hoàn thành đánh giá, có thể chỉnh sửa tới 22/02 ở danh sách M-05; màn này không có nút Chỉnh sửa.',
      wen: 'Green box: the second-level review is completed and editable until 22/02; no Edit button, since it is edited in the M-05 list.' },
    { id: 'lm2-06', g: 'r-lm2', sub: 'lm2-post', emp: 'e6', role: 'lm2', date: '2027-02-23', screen: 'M-06',
      vi: 'Quản lý cấp 2 không đánh giá trước hạn', en: 'Second-level manager missed the deadline',
      wvi: 'Hết hạn mà chưa chấm: ô Quản lý cấp 2 để trống như ô Quản lý trực tiếp.',
      wen: 'Deadline passed without a rating: the second-level panel stays empty, like the line manager panel.' },
    { id: 'lm2-07', g: 'r-lm2', sub: 'lm2-list', emp: 'e15', role: 'lm2', date: '2027-02-27', screen: 'M-05',
      vi: 'Quá hạn - Quản lý cấp 2 không đánh giá', en: 'Overdue - no second-level rating',
      wvi: 'Ô điểm Quản lý cấp 2 để trống (—), không tag; hồ sơ vẫn đi tiếp.',
      wen: 'The second-level score stays empty (—), with no tag; the profile moves on.' },
    { id: 'lm2-09', g: 'r-lm2', sub: 'lm2-list', emp: 'y19', role: 'lm2', date: '2027-02-16', screen: 'M-05',
      vi: 'Đổi QL cấp 2: QL cấp 2 cũ đã lưu điểm', en: 'Second level changed: previous manager rated',
      wvi: 'Đoàn Minh Tuấn: ô điểm QL cấp 2 là 3.5, dưới ghi (long.pham), rê chuột thấy là điểm của QL cấp 2 cũ. Bấm nút nhận xét: popup ghi điểm và nhận xét là của QL cấp 2 cũ. QL cấp 2 mới chọn điểm khác thì dòng domain mất, nhận xét cũ vẫn ghi của người cũ.',
      wen: 'Đoàn Minh Tuấn: the second-level score is 3.5 with (long.pham) below. The new manager clicks to edit; after saving the domain line goes away.' },
    { id: 'lm2-08', g: 'r-lm2', sub: 'lm2-list', emp: 'y17', role: 'lm2', date: '2027-02-12', screen: 'M-05',
      vi: 'QLTT cũng là Quản lý cấp 2: điểm được điền sẵn', en: 'Line manager is also second level: rating pre-filled',
      wvi: 'Hồ Minh Khang: khi bắt đầu thời gian QL cấp 2 đánh giá, điểm QLTT được điền sẵn vào cột Quản lý cấp 2, không có nhãn. Bấm ô điểm để chọn điểm khác tới hết hạn QL cấp 2.',
      wen: 'Hồ Minh Khang: after the line manager deadline the rating is copied to the second-level column, with no label. Click the score to edit it until the second-level deadline.' },

    /* ── Trưởng đơn vị ── */
    { id: 'hod01', g: 'r-hod', sub: 'hod-pre', emp: 'e12', role: 'hod', date: '2027-02-20', screen: 'M-06',
      vi: 'Trưởng đơn vị chưa tới bước, Quản lý cấp 2 đã đánh giá', en: 'Before the HOD step, second level rated',
      wvi: 'Box xanh QL cấp 2 đã hoàn thành đánh giá, có thể chỉnh sửa tới 22/02. Chưa tới bước HOD nên chưa báo chờ HOD; ô HOD còn trống.',
      wen: 'Green box: the second-level review is completed and editable until 22/02. The HOD step has not opened; the HOD panel is empty.' },
    { id: 'hod02', g: 'r-hod', sub: 'hod-in', emp: 'e12', role: 'hod', date: '2027-02-24', screen: 'M-06',
      vi: 'Trưởng đơn vị chưa đánh giá, có điểm NV, QLTT và Quản lý cấp 2', en: 'Not rated yet, all lower levels rated',
      wvi: 'Banner Quản lý cấp 2 đã hoàn thành; dải quy trình ở bước Trưởng đơn vị; thẻ bốn ô, ô Trưởng đơn vị còn trống; màn chỉ để xem.',
      wen: 'The second-level completed banner; four panels with an empty HOD panel; view only.' },
    { id: 'hod03', g: 'r-hod', sub: 'hod-in', emp: 'e12', role: 'hod', date: '2027-02-27', screen: 'M-06',
      vi: 'Trưởng đơn vị đã đánh giá', en: 'HOD rating saved',
      wvi: 'Box xanh HOD đã hoàn thành đánh giá, có thể chỉnh sửa tới 08/03 ở danh sách M-05; màn này không có nút Chỉnh sửa.',
      wen: 'Green box: the HOD review is completed and editable until 08/03; no Edit button, since it is edited in the M-05 list.' },
    { id: 'hod04', g: 'r-hod', sub: 'hod-post', emp: 'e10', role: 'hod', date: '2027-03-09', screen: 'M-06',
      vi: 'Trưởng đơn vị không đánh giá trước hạn', en: 'HOD missed the deadline',
      wvi: 'Hết hạn mà chưa chấm: ô Trưởng đơn vị để trống; màn chỉ để xem.',
      wen: 'Deadline passed without a rating: the HOD panel stays empty; view only.' },
    { id: 'hod05', g: 'r-hod', sub: 'hod-list', emp: 'e1', role: 'hod', date: '2027-02-27', screen: 'M-05',
      vi: 'Lưới điểm toàn đơn vị', en: 'Department-wide score grid',
      wvi: 'Lưới đủ bốn cột điểm; danh sách có hồ sơ nộp bổ sung vượt mức tối đa (dấu cảnh báo), thai sản và LWD.',
      wen: 'The four-column grid, with a late profile above the cap, a maternity case and an LWD.' },
    { id: 'hod06', g: 'r-hod', sub: 'hod-list', emp: 'e9', role: 'hod', date: '2027-03-01', screen: 'M-05',
      vi: 'HRBP tải điểm hộ - chờ duyệt', en: 'HRBP uploaded scores - awaiting approval',
      wvi: 'Điểm chưa duyệt nằm ở màn phê duyệt riêng, không hiện ở lưới chính. Duyệt điểm của Nguyễn Thị Hoa (3.5, tối đa 3) thì có popup xác nhận vượt mức.',
      wen: 'Unapproved scores sit in their own approval screen, not in the main grid. Approving the 3.5 above the cap of 3 asks for confirmation.' },
    { id: 'hod07', g: 'r-hod', sub: 'hod-list', emp: 'e16', role: 'hod', date: '2027-03-12', screen: 'M-05',
      vi: 'Quá hạn - HOD không đánh giá', en: 'Overdue - no HOD rating',
      wvi: 'Hết timeline HOD mà HOD không chấm: hồ sơ sang Chờ công bố kết quả, ô điểm HOD để trống (—).',
      wen: 'The HOD timeline ended without a rating: the profile moves to Awaiting publication with an empty HOD score (—).' },
    /* Nhiều nhân viên cùng vượt điểm trần (chị yêu cầu 08/10/2026). Đinh Thị Linh (e10) dùng chung cho nhiều tình huống khác nên
       phần nộp bổ sung chỉ ghi trong `acts` của tình huống này: thanh demo ghi vào khi chọn tình huống, gỡ khi sang tình huống
       khác (yer-demo.js, scenarioActs). null là xóa thao tác đó để duyệt lại từ đầu. */
    { id: 'hod09', g: 'r-hod', sub: 'hod-list', emp: 'y20', role: 'hod', date: '2027-03-02', screen: 'M-05',
      vi: 'Đổi HOD: HOD cũ đã lưu điểm', en: 'HOD changed: previous HOD rated',
      wvi: 'Trịnh Bảo Ngọc: ô điểm HOD là 4, dưới ghi (minh.le), rê chuột thấy là điểm của HOD cũ. Bấm nút nhận xét: popup ghi điểm và nhận xét là của HOD cũ; HOD mới sửa được.',
      wen: 'Trịnh Bảo Ngọc: the HOD score is 4 with (minh.le) below. The new HOD clicks to edit; after saving the domain line goes away.' },
    { id: 'hod08', g: 'r-hod', sub: 'hod-list', emp: 'e9', role: 'hod', date: '2027-03-01', screen: 'M-05',
      vi: 'Nhiều nhân viên vượt điểm trần', en: 'Several employees above the cap',
      wvi: 'Nguyễn Thị Hoa và Đinh Thị Linh cùng nộp bổ sung ở lần nhắc thứ 3 (tối đa 3.0) mà điểm QL cấp 2 và điểm HRBP upload là 3.5. Tick cả hai rồi bấm Duyệt điểm: khối Lưu ý dạng bảng, mỗi người một dòng, không ô tick.',
      wen: 'Two employees submitted late at reminder 3 (cap 3.0) with 3.5 from the second-level manager and the HRBP upload. Tick both and approve: the note is a table with one row per employee, no tick.',
      acts: { e10: {
        self: lateSeed('s16', '2027-01-28', scoresOf('e10', [3, 3]), 3).self,
        selfLog: null,
        lm: ev('2027-02-05', { overall: { score: 3.5, comment: 'Kết quả tốt; cần chủ động cập nhật tiến độ và nộp hồ sơ đúng hạn.' },
          comments: { what: 'Nền tảng MLOps đạt mục tiêu.', dev: 'Có chia sẻ kiến thức nội bộ.', how: 'Phối hợp tốt với các nhóm.' },
          capConfirmed: { max: 3, score: 3.5, at: '2027-02-05' } }),
        lm2: ev('2027-02-16', { score: 3.5, comment: 'Đồng thuận với Quản lý trực tiếp.', source: 'manual', capConfirmed: { max: 3, score: 3.5, at: '2027-02-16' } }),
        hrbpUpload: ev('2027-02-26', { score: 3.5, comment: 'Giữ mức đề xuất sau phiên rà soát cấp khối.', approved: false, by: 'Lý Minh Châu (chau.ly)' }),
        hod: null, hodLog: null
      } } }
  ];

  // Thứ tự review chính là thứ tự khai báo ở trên: theo vai trò, trong mỗi vai
  // thì đi từ điều kiện tham gia → luồng chuẩn → ngoại lệ → kết quả.
  window.PMS_YER_SCENARIO_ORDER =
    window.PMS_YER_SCENARIOS.map(function (sc) { return sc.id; });
})();
