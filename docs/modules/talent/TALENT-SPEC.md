# TALENT-SPEC - Đánh giá cuối kỳ trainee MoMo Talent 2026 (vai Quản lý)

Nguồn: slide `Final review for MoMo Talent 2026` (HR-L&OD, 07/2026, Drive) và yêu cầu của chị ngày 13/12/2026.
Định nghĩa Potential và hai ma trận: tài liệu `[Finalized] [Eng-Viet] MMTL - Graduation Decision Matrix` trên Drive, bản tiếng Việt (chị cập nhật 23/12/2026).
Luật tính nằm ở `assets/talent-model.js`, dữ liệu ở `assets/talent-data.js`. Màn chỉ render (DS §20.1).

## 1. Phạm vi

- Nhánh riêng cho vai **Quản lý** (QLTT, Quản lý cấp 2, HOD) đánh giá nhóm trainee chương trình MoMo Talent 2026.
- Giữ nguyên rule và màn của tab **Mục tiêu nhân viên** và tab **Đánh giá giữa năm** (đổi nhãn thành `Đánh giá giữa kỳ/ Mid point review`).
- Tab Đánh giá cuối năm được thay bằng **`Đánh giá cuối kỳ/ Final review`**. Tab này chỉ dành cho vai Quản lý, không có màn của trainee.
- Không áp dụng rule YER ngoài những gì ghi ở đây. Rule riêng của nhánh này không ghi vào `DESIGN-SYSTEM.md` hay YER-SPEC.

## 2. Màn, lối vào, dữ liệu

- `TX-05/index.html`: danh sách trainee (dựng từ M-05). `TX-06/index.html`: Chi tiết đánh giá của Nhân viên (dựng từ M-06).
  `TX-08/index.html`: vai HR, TR upload và duyệt kết quả của HOD (chép khung H-08, §11).
- Lối vào: mục `MoMo Talent 2026` (icon `bx-medal`) ở nhóm `Mục tiêu & Đánh giá` của sidebar vai Quản lý, ngay dưới
  `Mục tiêu và Đánh giá nhân viên` (M-05, M-06, M-01b, M-04, TX-05, TX-06). Vai HR: mục `MoMo Talent 2026` ở sidebar H-05, H-08, TX-08.
- Chu kỳ: `MoMo Talent 2026`.
- Dữ liệu: 11 trainee theo bảng chị gửi, đúng LM (domain), Upper LM, HOD. Bảng nguồn chỉ có domain của LM nên họ tên LM là tên demo
  đặt theo domain (vd `trung.hoang3` là Hoàng Minh Trung). Người đăng nhập chỉ thấy trainee mà mình là
  LM, Upper LM hoặc HOD; vai và số lượng đúng theo bảng (vd QLTT `phuong.nguyen56` 1 trainee, Quản lý cấp 2 Đường Bội Hằng 3,
  HOD Nguyễn Linh Trang 4). Nút `NV báo cáo trực tiếp` / `NV báo cáo gián tiếp` (chị đổi tên 18/12/2026, trước là Direct reports / Indirect reports; M-05 YER giữ nguyên) / LM2 / HOD chỉ hiện vai người đó có.
- Tab Mục tiêu và Giữa kỳ của TX-05, TX-06 dùng lại khuôn dữ liệu `PMS_EMPLOYEES`, `PMS_MYR` (thay bằng trainee của người đăng nhập
  qua `PMSTalent.asEmployees`). `yer-data.js` phải nạp trước khi thay vì nó đọc `PMS_EMPLOYEES` gốc. Nhãn tab Giữa kỳ cố định `Đã hoàn tất`.
- Tab Danh sách mục tiêu của TX-06 dựng từ mục tiêu của trainee; nút mục tiêu ở TX-05 mở TX-06 tab này (không qua M-01b).
  Mục tiêu `Chờ duyệt` có nút Duyệt cho QLTT tới hết hạn chót của QLTT (25/12/2026); duyệt ở TX-05 hay TX-06 đều lưu chung.
- Thanh demo `assets/talent-demo.js` (ngoài phạm vi DS), chép cách của `yer-demo.js` (chị duyệt 13/12/2026), đi theo màn, lưu ở `pms.talent.v1`:
  - **TX-05** (như M-05): `Người đăng nhập` chia nhóm QLTT, QL2, HOD, mỗi dòng ghi người đó quản lý trainee nào
    (vd `Đường Bội Hằng (hang.duong) - QL2 của Nguyễn Trần Ngân Hà, Nguyễn Hoàng Sơn, Đoàn Phương Linh`); `Ngày hệ thống` (thanh kéo
    04/01 đến 19/03/2027, `demoRange`); `Giai đoạn` (bấm để nhảy tới giữa bước); dòng `Trạng thái ở ngày này:` đếm theo nhãn cột Trạng thái.
    Không có tình huống ở màn danh sách.
  - **TX-06** (như M-06): ô `Tình huống` chỉ gồm tình huống màn chi tiết (`PMS_TALENT.scenarios`), nhóm theo `subgroups`
    (QLTT, Quản lý cấp 2, HOD, mỗi vai Trước / Trong / Sau bước của vai), trong nhóm theo ngày. Tên `mã - tình trạng (trainee)`.
    Có ◀ ▶, bộ đếm, dấu ✓ đã xem, `Xóa dấu đã xem`, ngày đang xem; dòng `Cần xem:` và `Đăng nhập: [người] - [vai] của [trainee]`.
    Chọn tình huống vẫn ở TX-06 (đổi người đăng nhập, ngày, trainee). Mở TX-06 từ danh sách thì ô ghi `Chọn tình huống`.
  - Các tình huống đi theo Nguyễn Hoàng Sơn qua từng cấp (QLTT chưa tới bước, QLTT đánh giá, QL2 chưa tới bước, QL2 đánh giá,
    HOD chưa tới bước, HOD đánh giá ngoài hệ thống, chờ TR upload), thêm ca riêng: chờ TR duyệt (Trần Phú Khang), TR đã duyệt kết quả HOD
    có nhận xét (Nguyễn Trần Ngân Hà) và không có nhận xét (Lê Nam Tuyên), đã công bố (Nguyễn Trần Ngân Hà), trainee không tự đánh giá (Lê Nam Tuyên),
    QLTT và QL2 cho Not pass (Trần Phú Khang), Grade 2 (Nguyễn Trần Ngân Hà), QLTT chọn kết quả khác ma trận (Đoàn Phương Linh, `lm2-04`),
    QLTT không đánh giá (Lê Tú Quyên, `lm2-05`), trainee không tự đánh giá và thiếu Mục tiêu phát triển (Nguyễn Thị Thu Trang, `lm06`), chưa có mục tiêu nào
    (Bùi Gia Nghi, `lm07`), Dừng quy trình (Nguyễn Thị Thu Trang, `lm08`).
  - Chuyển tình huống **giữ** dữ liệu đã nhập để thấy cấp sau nhận kết quả của cấp trước (bài chỉ hiện khi ngày gửi không sau ngày đang xem).
    `Làm lại tình huống` xóa thao tác trên trainee đang xem (`PMSTalent.resetTrainee`), `Đặt lại tất cả` xóa mọi thao tác.
  - `Ẩn (D)` hoặc phím D ẩn thanh; nút `Demo` ở góc phải mở lại. Nhóm nút nổi của TX-06 nằm trên thanh demo.

## 3. Lịch và timeline

| Bước | Thời gian (hết hạn 18:00 ngày cuối) |
|---|---|
| Nhân viên tự đánh giá | 11/01 - 29/01/2027 |
| Quản lý trực tiếp đánh giá | 01/02 - 26/02/2027 |
| Quản lý cấp 2 đánh giá | 01/03 - 05/03/2027 |
| HOD đánh giá **ngoài hệ thống** | 08/03 - 12/03/2027 |
| TR upload và duyệt kết quả của HOD | sau 18:00 12/03 tới trước 15/03/2027 |
| Công bố kết quả | 15/03 - 19/03/2027 |

- **Không áp dụng nộp trễ**: trainee bắt buộc đúng hạn. Hết bước Tự đánh giá mà chưa gửi thì là `Không tự đánh giá`
  (cột Điểm Perf. của NV ghi chữ này), phần của nhân viên khóa, QLTT đánh giá tiếp theo điều kiện dưới đây.
- **Trainee không Tự đánh giá, bước của QLTT** (chị chốt 25/12/2026):
  - QLTT chỉ đánh giá được khi trainee có tối thiểu **1 Mục tiêu công việc và 1 Mục tiêu phát triển đã duyệt**; mục tiêu đang chờ duyệt cũng tính là
    thiếu (`missingGoals`, `needGoals`). Thiếu thì phần đánh giá khóa, không có nút Lưu nháp, Gửi đánh giá; QLTT nhắc nhân viên bổ sung rồi duyệt
    mục tiêu, duyệt đủ thì mở ngay (`approveGoal`).
  - **Dừng quy trình** (`p.stopped`): trainee không Tự đánh giá **và** QLTT cũng không đánh giá tới hết hạn chót của QLTT, dù đủ hay thiếu mục tiêu.
    Không có kết quả trên hệ thống, QL2 không đánh giá được.
  - Trainee **đã** Tự đánh giá thì quy trình luôn đi tiếp, kể cả khi QLTT không đánh giá (rule dưới).
- Giữ rule timeline của YER: mỗi vai chỉ đánh giá và chỉnh sửa trong timeline của mình, sửa nhiều lần tới hết hạn.
  Cấp trước không đánh giá trong thời hạn thì cấp sau **vẫn đánh giá được** trong bước của mình (chị chốt 17/12/2026, áp dụng khi QLTT không đánh
  giá, thay rule cũ chỉ mở khi có bài của QLTT); ô của cấp không đánh giá để `—`, kết quả cuối lấy cấp cao nhất đã đánh giá (§5).
  Trừ hồ sơ đã Dừng quy trình.
- **HOD đánh giá ngoài hệ thống** (chị chốt 18/12/2026): chức năng đánh giá của HOD trên hệ thống luôn khóa (`canEdit` của HOD là false), HOD
  chỉ xem. HOD đánh giá Overall Performance, Overall Potential, kết quả tốt nghiệp, nhận xét chung không bắt buộc; TR upload thay HOD sau hạn
  chót (§11). Kết quả của HOD chỉ có khi TR manager đã duyệt (`p.hod` lấy từ `p.hodUpload` đã duyệt). QLTT bắt buộc đánh giá chi tiết và nhận
  xét; QL2 chỉ đánh giá Overall Performance, Overall Potential, các ô nhận xét không bắt buộc.
- Khi công bố, trainee chỉ thấy điểm Performance (chị chốt 18/12/2026). Module chưa có màn của trainee nên rule này chỉ ghi ở đây.

## 4. Potential

- **QLTT** chấm hai tiêu chí, mỗi tiêu chí chọn High, Mid hoặc Low, kèm **một nhận xét chung bắt buộc** cho Potential (chị chốt 17/12/2026,
  thay hai nhận xét riêng của từng tiêu chí).
- Tên tiêu chí tiếng Việt, mở ngoặc tiếng Anh (chị chốt 17/12/2026): `Khả năng học hỏi và thích ứng (Learning Agility)`, `Khát vọng phát triển
  (Aspiration)`, tên tổng `Tiềm năng phát triển tổng thể (Overall Potential)`. Mô tả, biểu hiện và định nghĩa từng mức đều tiếng Việt, nguyên văn
  tài liệu, nằm một chỗ ở `PMSTalent.CRITERIA` (`la`, `asp`, `pot`). Ba mức vẫn ghi High, Mid, Low.
  Tài liệu bản 23/12/2026 ghi `Overall Growth Potential` và có đoạn định nghĩa chung của Tiềm năng phát triển tổng thể: chị chốt giữ tên
  `Overall Potential`, chưa hiện đoạn định nghĩa chung trên màn.
- Nhãn ngắn trong ô và cột: **Overall Potential** (Potential tổng) và **Overall Performance** (chị chốt 13/12/2026).
- Overall Potential của QLTT tự tính theo ma trận (hàng Learning Agility, cột Aspiration). Xem nhanh ma trận ở liên kết `ma trận` trong câu hướng dẫn dưới tiêu đề thẻ Overall Potential (§9.2):

| LA \ Aspiration | Low | Mid | High |
|---|---|---|---|
| High | Mid | High | High |
| Mid | Low | Mid | High |
| Low | Low | Low | Mid |

- **Quản lý cấp 2 và HOD** không chấm hai tiêu chí, chỉ chấm **Overall Potential** (High, Mid, Low), nhận xét **không bắt buộc**; nhận xét toàn diện (Performance) của QL2, HOD cũng không bắt buộc (chị chốt 13/12/2026)
  (chị chốt 13/12/2026, thay rule cũ mọi cấp chấm hai tiêu chí). Dữ liệu: QLTT lưu `la`, `asp`; QL2, HOD lưu `pot`; nhận xét chung của mọi vai là `potComment`
  (`PMSTalent.resultOf` lấy `pot` nếu có, không thì tính từ `la`, `asp`).

## 5. Kết quả tốt nghiệp

| Performance | Low Potential | Mid Potential | High Potential |
|---|---|---|---|
| 1.0 - 2.5 | Not pass | Not pass | Not pass |
| 3.0 - 4.0 | Not pass | Pass - Grade 1 | Pass - Grade 1 |
| 4.5 - 5.0 | Not pass | Pass - Grade 1 | Pass - Grade 2 |

- Tên kết quả: `Not pass`, `Pass - Grade 1`, `Pass - Grade 2` (chị chốt 17/12/2026, thay `Fail`, `Graduate - Grade 1`, `Graduate - Grade 2`),
  dùng ở mọi nơi có kết quả. Grade 2 vẫn là đề xuất, quyết định cuối qua quy trình duyệt.
- Tài liệu bản 23/12/2026 ghi `Không đạt`, `Tốt nghiệp - Grade 1`, `Đề xuất Quản lý trực tiếp xem xét Grade 2`: chị chốt giữ ba tên trên;
  ô ma trận chỉ ghi tên kết quả, không ghi câu giải thích của tài liệu.
- Performance là Điểm toàn diện (bước 0.5) của từng cấp. Xem nhanh ma trận ở liên kết `ma trận kết quả tốt nghiệp` trong câu hướng dẫn của mục 3 (§9.2).
- Kết quả cuối là kết quả của cấp cao nhất đã đánh giá (HOD, rồi Quản lý cấp 2, rồi QLTT), chỉ hiện khi công bố. Kết quả của HOD do TR upload
  thay HOD và đã duyệt nên thường là kết quả cuối cùng.
- **`Kết quả trao đổi với NV`** (chị đổi tên 18/12/2026, thay `Kết quả cuối cùng` ở cột TX-05): thông tin quản lý trao đổi với trainee, gồm kết quả
  tốt nghiệp (Pass, Not pass, Grade mấy) và Performance, không có Potential.

## 6. Chọn lại kết quả và lý do lựa chọn

1. Kết quả tốt nghiệp của từng cấp **tự chạy theo ma trận**, và QLTT, QL2, HOD **chọn lại được** kết quả của chính mình trong thời hạn đánh giá
   (Not pass, Grade 1, Grade 2) (chị chốt 17/12/2026). Chưa đủ Overall Performance và Overall Potential thì chưa có kết quả để chọn.
2. **`Lý do lựa chọn kết quả`** (tên cũ Justification) **chỉ hiện và bắt buộc khi kết quả chọn khác ma trận** (chị chốt 18/12/2026, thay rule
   Grade 2 luôn bắt buộc lý do). Kết quả đúng ma trận, kể cả Grade 2, không có ô này. Luật ở `PMSTalent.needsReason`.
   Kết quả HOD do TR upload khác ma trận thì không bắt lý do (template không có cột này), vẫn ghi `Kết quả theo ma trận: …`.
3. Kết quả chọn khác ma trận luôn kèm dòng `Kết quả theo ma trận: …` ở ô của cấp đó (mọi vai thấy) và ⓘ cạnh kết quả ở TX-05, box trạng thái.
4. Đổi Performance hoặc Potential làm kết quả ma trận đổi thì bỏ lựa chọn tay, kết quả chạy lại theo ma trận; ma trận không đổi thì giữ lựa chọn
   (`PMSTalent.setInput`). Chọn trùng ma trận thì không tính là chọn tay. Dữ liệu: `gradPick`; `resultOf` trả `auto`, `manual`, `grad`.
5. Lý do của mỗi cấp nằm trong ô của cấp đó ở mục Kết quả tốt nghiệp (chỉ xem với cấp khác).
6. Khi vai đang xem đổi Performance hoặc Potential, kết quả trong ô của vai tính lại ngay (nhấp nháy khi kết quả đổi). Không có dòng
   so sánh với kết quả cấp trước hay bản đã gửi (chị bỏ 13/12/2026): ba ô QLTT, Quản lý cấp 2, HOD đặt cạnh nhau nên tự thấy khác biệt.

## 7. Trạng thái và quyền

- Trạng thái: `Chưa mở`, `Chưa tự đánh giá`, `NV đã tự đánh giá`, `Chờ QLTT đánh giá`, `QLTT đã đánh giá`, `Chờ QL2 đánh giá`,
  `QL2 đã đánh giá`, `Chờ HOD đánh giá` (từ khi mở bước HOD tới khi có kết quả HOD đã duyệt), `Chờ công bố kết quả`, `Đã công bố kết quả`,
  `Dừng quy trình` (chip xám, giữ cả khi đã công bố, chị chốt 25/12/2026) (`PMSTalent.status`). Các bước TR upload, TR duyệt là việc vận hành, không hiện trên màn của Quản lý (chị chốt 18/12/2026); trạng thái riêng
  của TR nằm ở TX-08 (§11).
- Tên vai (chị góp ý 18/12/2026): trong câu chữ (box trạng thái, câu hướng dẫn, popup, toast, lịch sử) viết đủ `Quản lý cấp 2`
  (`PMSTalent.ROLE_SAY`); `QL2` chỉ dùng ở tên cột, nhãn ngắn và chip trạng thái (`ROLE_SHORT`).
- Màu (`PMSTalent.statusTone`): hồng khi chờ đúng vai đang xem và vai đó làm được ngay (và `Chưa tự đánh giá`; QLTT còn phải duyệt mục tiêu thì vẫn hồng), xanh khi đã công bố, còn lại xám.
- Danh sách xếp việc của vai đang xem lên trước, rồi theo tên.
- QL2 có **hai cách đánh giá** (chị yêu cầu 13/12/2026; HOD không còn đánh giá trên hệ thống từ 18/12/2026), cùng luật và cùng nơi lưu:
  1. **Trên lưới TX-05**: bấm ô kết quả của chính vai, mở popup đánh giá (§8.1).
  2. **Ở màn chi tiết TX-06**: bấm biểu tượng ở cột Chức năng (§9).
  QLTT đánh giá ở màn chi tiết (cần chấm từng mục tiêu như YER).
- Ô còn thiếu khi gửi (`PMSTalent.missing`): mọi vai chấm Điểm toàn diện, lý do lựa chọn kết quả khi §6 yêu cầu. QLTT thêm nhận xét toàn diện,
  từng mục tiêu, từng giá trị cốt lõi, nhận xét từng nhóm như YER và hai tiêu chí Potential và nhận xét chung. QL2, HOD thêm Overall
  Potential; **nhận xét toàn diện và nhận xét Overall Potential của QL2, HOD không bắt buộc** (chị chốt 13/12/2026), không có dấu *.

## 8. TX-05 tab Final review

- Hàng nút vai: ô `Vai trò:` đứng ngay cạnh nút NV báo cáo trực tiếp / gián tiếp như M-05 YER (không đẩy sang mép phải).
- Cột: Nhân viên, `QLTT` và `QL2` (theo vai như YER), Trạng thái, `Điểm Perf. của NV` (viết tắt Perf.), `Kết quả của QLTT`,
  `Kết quả của QL2` (ⓘ hạn ở cột của vai đang xem), `Kết quả của HOD`, `Kết quả trao đổi với NV` (§5), Chức năng.
- Cột `Kết quả của HOD` có ⓘ với mọi vai (chị chốt 18/12/2026): `Kết quả do TR upload thay HOD (HOD đánh giá ngoài hệ thống) và là kết quả cuối
  cùng.` Cột `Kết quả trao đổi với NV` có kết quả tốt nghiệp và nhãn `Perf.`, không có `Pot.`, `—` tới khi công bố.
- Tên cột (chị góp ý 13/12/2026): tên ngắn một dòng (Nhân viên, QLTT, QL2, Trạng thái); tên dài ngắt cố định thành hai dòng
  (`Điểm Perf. / của NV`, `Kết quả / của QLTT`, `Kết quả trao / đổi với NV`, `Chức / năng`), không tự xuống dòng, căn giữa theo chiều dọc.
- Ô Nhân viên ba dòng riêng: họ tên, `(domain)`, `Dept - Vị trí` (không ghi Division, không gắn tag). Họ tên và dòng vị trí một dòng,
  dài thì `...`, rê chuột thấy đủ. Cột QLTT cùng khuôn cột QL2: họ tên, dòng dưới `(domain)`.
- Trainee không tự đánh giá: cột `Điểm Perf. của NV` ghi `—` như ô trống khác, rê chuột thấy `Nhân viên không tự đánh giá`.
- Ô kết quả: dòng chính là tên kết quả (chữ đậm), dưới là hai nhãn nhỏ `Perf. x` và `Pot. y`, riêng điểm và mức High, Mid, Low in đậm `--z900` (chị góp ý 17/12/2026). Khối kết quả nằm giữa ô nhưng bên trong
  căn trái, tên kết quả (kể cả `Not pass`) thẳng lề với hai nhãn. Màu (chị góp ý 13/12/2026, dùng ở mọi nơi có kết quả: TX-05, popup, TX-06):
  `Pass - Grade 1` xanh lá `--ok`, `Pass - Grade 2` Xanh dương +1 của bảng màu MoMo `#1C66BB`, `Not pass` xám `--z700`.
  Riêng banner đầu TX-06 viết chữ đậm màu chữ chính (§9).
  Cả hai dòng luôn một dòng, không xuống dòng (chị góp ý 13/12/2026); bốn cột kết quả rộng bằng nhau.
- Cột điểm và kết quả có lề trong 3px để hai nhãn in đậm vừa ô ở vai HOD.
- Bề rộng tối thiểu của bảng vừa vùng nội dung ở 1440 (QLTT 980px, QL2 1100px, HOD 1140px); cửa sổ hẹp hơn thì bảng cuộn ngang,
  không ép chữ tràn ô. Domain trong cột quản lý không gãy giữa chữ. Ở 1440 đã đo cả ba vai: không ô nào tràn, tiêu đề cao bằng nhau.
- Hàng công cụ như M-05 YER (chị góp ý 18/12/2026), một hàng về bên phải: `Tiến trình n/5` dạng chữ (`PMSUi.procMenu` kiểu `link`), ô `Tìm kiếm`
  (tên hoặc domain, `.search-box`), `Bộ lọc` (chỉ QL2, HOD: ô QLTT).
- Thanh Chu kỳ dưới tiêu đề trang như M-05 (chị chốt 18/12/2026): ô `Chu kỳ` và nút `Đổi chế độ xem` (Split View, TX-06 nhúng) dùng chung cho cả ba
  tab; nút riêng trong từng tab ẩn đi, nút trên thanh bấm thay nút của tab đang mở (`togglePageSplit`, `syncPageSplit`).
- ⓘ ở tiêu đề cột của vai đang xem nói hạn; với QL2 nói thêm hai cách đánh giá (bấm ô kết quả hoặc mở màn chi tiết).

### 8.1 Đánh giá trên lưới (QL2), xem kết quả HOD

- Ô kết quả của chính vai là nút: chưa có kết quả thì ghi `Đánh giá` kèm mũi tên (có khung), có rồi thì hiện kết quả y như ô kết quả
  của các cột khác (không khung, không lề trong, thẳng hàng), rê chuột mới có quầng nền hồng nhạt để biết bấm được (chị góp ý 13/12/2026).
  Còn hạn: bấm để đánh giá hoặc sửa. Hết hạn mà có kết quả: bấm để xem (popup chỉ có nút `Đóng`). Hết hạn hoặc chưa mở mà chưa có
  kết quả: ô `—`, rê chuột thấy lý do (`PMSTalent.lockReason`).
- **HOD** (chị chốt 18/12/2026): không có popup đánh giá. Trong bước HOD và khi chưa có kết quả TR đã duyệt, ô `—`, rê chuột thấy lý do (đánh giá
  ngoài hệ thống, chưa có kết quả: `Chưa có kết quả của HOD.`). TR duyệt xong thì ô là kết quả, bấm mở popup chỉ xem
  `Kết quả đánh giá cuối kỳ của HOD cho nhân viên [Tên] (domain)`: Điểm toàn diện, Overall Potential (chữ kèm ⓘ), kết quả tốt nghiệp, ghi chú
  `Nhận xét chung của HOD` (không có thì `—`); không có ô nhận xét riêng cho Performance, Potential, không có dòng `Kết quả do TR upload
  thay HOD.` (chị bỏ 18/12/2026).
- Popup `[Vai] đánh giá cuối kỳ cho nhân viên [Tên trainee] (domain)` (khuôn popup chấm trên lưới của YER M-05, rộng 960px, tiêu đề và nút đứng yên).
  **Vừa một màn, không phải cuộn** (chị chốt 18/12/2026, đo ở 1440 x 900 cả khi hiện ô lý do). Ba mục đánh số như TX-06 (số tròn hồng, tên mục
  viết hoa 13px):
  1. và 2. đặt cạnh nhau trên **một lưới chia hàng chung** (chị góp ý 18/12/2026, trước đó hai cột lệch khi định nghĩa dài ngắn khác nhau): tiêu
     đề mục, nhãn, ô chọn, khung định nghĩa của mức đang chọn, nhãn nhận xét, ô nhận xét hai dòng của `ĐÁNH GIÁ PERFORMANCE` (Điểm toàn diện bắt
     buộc, nhận xét toàn diện không bắt buộc) và `ĐÁNH GIÁ POTENTIAL` (Overall Potential bắt buộc, nhận xét chung không bắt buộc) luôn cùng một hàng;
     hai khung định nghĩa cao bằng nhau theo bên dài hơn. Đường kẻ mảnh ở giữa; màn dưới 760px thì xếp dọc.
  3. `KẾT QUẢ TỐT NGHIỆP` (chị góp ý 18/12/2026): ô kết quả nằm trong **dải nền hồng nhạt** `Kết quả tốt nghiệp: [ô chọn]`, mặc định theo ma trận,
     chọn khác thì cạnh ô ghi `Theo ma trận: …`; dưới dải một câu `Hệ thống đề xuất kết quả theo ma trận kết quả tốt nghiệp từ Overall Performance và
     Overall Potential. [Vai] có thể chọn kết quả khác và ghi rõ lý do.` (cụm `ma trận kết quả tốt nghiệp` là liên kết mở ma trận, §9.2; câu sau
     in đậm màu chữ chính, chị góp ý 18/12/2026, ở cả mục 3 của TX-06); ô
     `Lý do lựa chọn kết quả` chỉ hiện khi chọn khác ma trận; dòng hạn chỉnh sửa. Ô cần điền viền theo màu khu như TX-06 (§9): hồng `--brand`,
     riêng ô Overall Potential và nhận xét của nó viền tím `#7759D2`.
- `Xác nhận` kiểm ô thiếu theo `PMSTalent.missing`: thiếu thì mở lại popup giữ nội dung đang nhập, liệt kê ô thiếu ở đầu và viền đỏ.
  `Hủy`, dấu x, Esc thì không ghi gì.
- Domain: mọi quản lý đều có domain. Upper LM, HOD trong bảng nguồn chỉ có họ tên nên domain tạo theo cú pháp `tên.họ`
  (vd `hang.duong`, `trang.nguyen`), trùng domain có sẵn thì thêm số (`tuan.truong2`) (chị chốt 13/12/2026). Đầu ô từng cấp ở TX-06
  chỉ ghi domain, đặt trong ngoặc: `QUẢN LÝ TRỰC TIẾP ĐÁNH GIÁ (phuong.nguyen56)`.
- Ở 1440: bảng không cuộn ngang, tên cột tối đa hai dòng, chip trạng thái một dòng ở cả ba vai.

## 9. TX-06 tab Final review

Thứ tự từ trên xuống:
1. Hàng nút như M-06 YER (chị góp ý 18/12/2026: bỏ nút Quay lại danh sách trainee): `Tiến trình n/5` dạng chữ, vạch ngăn, Lưu nháp / Gửi đánh giá
   (Hủy chỉnh sửa / Lưu thay đổi khi đang sửa).
   Cuộn khuất hàng nút thì nhóm Lưu nháp / Gửi đánh giá nổi ở giữa mép dưới vùng nội dung, nằm trên thanh demo, như M-06 YER
   (`bindFloatingToolbar`, chị góp ý 13/12/2026). Khi đang đánh giá, cuối trang chừa 84px để nhóm nút nổi không che ô cuối.
2. **Một box trạng thái duy nhất** (chị chốt 17/12/2026, như box trạng thái của YER, YER-SPEC §42; thay banner xanh và khối `Lưu ý:` rời). Khung
   `PMSUi.banner`, luật ở `PMSTalent.statusBox(vai, hồ sơ)`:

   | Thời điểm | Màu | Tiêu đề | Dòng dưới |
   |---|---|---|---|
   | Nhân viên chưa Tự đánh giá | vàng | `Nhân viên chưa Tự đánh giá - hạn chót 18:00 ngày …` | không có, không có tầng điểm |
   | Trong bước của vai đang xem, chưa gửi | vàng | `QLTT (QL2, HOD) cần hoàn thành đánh giá - hạn chót 18:00 ngày …` | `Sau khi gửi đánh giá, [Vai] có thể chỉnh sửa cho tới hạn chót.`; hướng dẫn đánh giá |
   | Bước QLTT, trainee không Tự đánh giá, đủ mục tiêu (chị duyệt 25/12/2026) | vàng | như trên | như trên, thêm gạch đầu dòng cuối `Nhân viên không Tự đánh giá trong thời hạn. Nếu QLTT không đánh giá trước hạn chót, quy trình Đánh giá cuối kỳ của nhân viên sẽ dừng trên hệ thống.` |
   | Bước QLTT, trainee không Tự đánh giá, thiếu mục tiêu (chị duyệt 25/12/2026) | vàng | như trên | `Nhân viên không Tự đánh giá và đang thiếu **[mục tiêu còn thiếu]**.`; ba gạch đầu dòng ở dưới; không có tầng điểm |
   | Dừng quy trình, mọi vai | vàng | `Dừng quy trình Đánh giá cuối kỳ - không có kết quả trên hệ thống` | `Lý do: Nhân viên không Tự đánh giá và QLTT không đánh giá trước hạn chót 18:00 ngày ….`; không có tầng điểm |
   | Vai của bước đang mở đã gửi | xanh, mọi người xem | `[Vai] đã hoàn thành đánh giá`, `Nhân viên đã hoàn thành Tự đánh giá` | `[Vai] có thể chỉnh sửa tới 18:00 ngày …` (câu có chủ ngữ, chị góp ý 18/12/2026); chính vai đó có nút `Chỉnh sửa` nền hồng và icon Lịch sử chỉnh sửa |
   | Bước HOD, tới khi có kết quả HOD đã duyệt | vàng với HOD (tới khi có kết quả), với vai khác xanh nếu đã xong việc của mình | `Đang chờ HOD (domain) đánh giá - hạn chót 18:00 ngày …` | không có (không nhắc bước TR upload, TR duyệt, chị chốt 18/12/2026) |
   | Chờ vai khác | xanh nếu người xem đã xong việc của mình, chưa thì vàng | `Đang chờ [Vai] (domain) đánh giá - hạn chót …`; hết bước HOD `Đang chờ công bố kết quả - ngày …` | không có |
   | Giữa hai bước | như trên | bước vừa xong | `[Vai kế] đánh giá từ ngày …` |
   | Đang chỉnh sửa bản đã gửi | vàng | `[Vai] đang chỉnh sửa đánh giá - lưu thay đổi trước 18:00 ngày …` | `Các cấp quản lý khác đang thấy bản gửi lúc hh:mm ngày … cho tới khi [Vai] lưu thay đổi.` (mốc gửi có giờ, `PMSTalent.atText`, chị góp ý 18/12/2026) |
   | Đã công bố | xanh | `Đã công bố kết quả Đánh giá cuối kỳ MoMo Talent 2026` | `Ngày công bố: …` |

   - **Thiếu mục tiêu** (chị duyệt 25/12/2026): thay hướng dẫn đánh giá bằng ba gạch đầu dòng, chữ gạch chân là liên kết hồng: `QLTT nhắc nhân viên bổ sung
     mục tiêu và duyệt tại tab Danh sách mục tiêu.` (mở tab mục tiêu); `Sau khi duyệt mục tiêu, QLTT đánh giá Performance, Potential và gửi kết quả.`;
     `Nếu QLTT không đánh giá trước hạn chót, quy trình Đánh giá cuối kỳ của nhân viên sẽ dừng trên hệ thống.` Nhóm mục tiêu chưa có mục tiêu được
     duyệt vẫn giữ khối, thân bảng một dòng xám `Chưa có mục tiêu … nào được Quản lý trực tiếp duyệt.` như M-06 YER.
   - **Hướng dẫn đánh giá** (chị chốt 17/12/2026), chỉ khi tới lượt vai đó, hai gạch đầu dòng viết thành câu, chữ gạch chân là liên kết cuộn tới
     đúng phần (`data-jump`):
     - Dòng 1, mọi vai cùng chữ (chị góp ý 18/12/2026): `Đánh giá tốt nghiệp cho trainee gồm (1) Đánh giá Performance và (2) Đánh giá Potential.`
       QLTT: liên kết tới tiêu đề mục 1, 2; QL2: liên kết tới đúng thẻ Đánh giá toàn diện và Overall Potential mà QL2 đánh giá. HOD không có
       hướng dẫn vì không đánh giá trên hệ thống.
     - Dòng 2, mọi vai: `Hệ thống tự tính Kết quả tốt nghiệp theo ma trận từ hai phần trên. [Vai] có thể chọn kết quả tốt nghiệp khác và ghi lý do.`
     - Cùng một khuôn câu ngắn cho mọi vai, không liệt kê chi tiết từng phần (chị góp ý 17/12/2026).
   - Tầng dưới cùng luôn đủ bốn cụm theo cùng thứ tự với mọi vai: `Điểm NV tự đánh giá`, `Kết quả của QLTT`, `Kết quả của QL2`,
     `Kết quả của HOD (kết quả cuối cùng)`. Không có cụm `Kết quả cuối cùng` riêng (chị bỏ 17/12/2026). Đã công bố mà HOD không đánh giá thì chữ
     `(kết quả cuối cùng)` nằm ở cấp cao nhất đã đánh giá (§5). Mỗi cụm xếp dọc: nhãn 12px trên, kết quả chữ đậm màu chữ
     chính dưới, `Perf. x - Pot. y` chữ xám nhỏ dưới cùng, không in đậm (chị bỏ in đậm 18/12/2026; bảng TX-05 vẫn in đậm). Bốn cụm nằm trên một hàng ở 1440. Không có dòng nộp trễ, không ghi ngày gửi.
   - **Nút Chỉnh sửa và Lịch sử chỉnh sửa** như M-06 YER (chị góp ý 18/12/2026): cụm bên phải tiêu đề box, `Chỉnh sửa` (nền hồng, chỉ vai đã gửi và
     còn hạn) rồi icon `bx-history` (`PMSUi.historyBtn`, vai đã có ít nhất một lần gửi, mọi trạng thái; HOD không có). Bấm icon mở popup
     `Lịch sử chỉnh sửa đánh giá của [Vai]` cùng khung `.yer-log-dialog`: mỗi lần gửi một dòng `Gửi lần n - hh:mm ngày dd/mm/yyyy` (mỗi lần gửi lưu kèm giờ), lần mới nhất ở trên, mở
     sẵn, nhãn `Đang được ghi nhận`; lần đầu ghi Điểm toàn diện, (QLTT) hai tiêu chí, Overall Potential, kết quả; các lần sau ghi ô đã đổi `cũ → mới`.
     Luật ở model (`saveEntry` lưu từng lần gửi, `logOf`); bài có sẵn của dữ liệu mẫu là lần gửi đầu.
3. **Nút Lên đầu trang** (chị yêu cầu 17/12/2026): nút tròn 38px góc phải dưới, trên thanh demo, hiện khi đã cuộn quá 500px, có ở mọi vai, mọi
   trạng thái và Split View; không đè nhóm Lưu nháp / Gửi đánh giá nổi ở giữa (`bindTopButton`).
4. Ba mục đánh số, tiêu đề mục viết hoa 15px/700 (lớn hơn tiêu đề thẻ 13px một bậc), không có dòng phụ. Không có thanh chuyển nhanh
   giữa các mục (chị thu hồi 13/12/2026).
5. Mục 1 `ĐÁNH GIÁ PERFORMANCE`: Mục tiêu công việc, Mục tiêu phát triển, Mục tiêu hành vi (Giá trị cốt lõi), mọi vai thấy đầy đủ, không
   thu gọn (chị thu hồi đề xuất thu gọn cho QL2, HOD 13/12/2026). Sau đó là thẻ
   `Đánh giá toàn diện (Performance)` bốn ô (Nhân viên, QLTT, Quản lý cấp 2, HOD), mỗi ô `Điểm toàn diện: x [tên mức] ⓘ` một hàng đúng như M-06.
6. Mục 2 `ĐÁNH GIÁ POTENTIAL`, header màu tím để tách khỏi Performance (màu ở §9.1):
   - Bảng hai tiêu chí xếp trên dưới, không có hàng tiêu đề nhóm, **không có cột nhận xét** (chị chốt 17/12/2026). Một tỉ lệ cột cho mọi trạng
     thái: Tiêu chí 22% | Mô tả 60% | Đánh giá của QLTT 18% (tối thiểu 180px). QLTT đang đánh giá: cột cuối là ô chọn; chọn mức nào thì **định nghĩa
     của mức đó hiện thành dải riêng ngay dưới hàng**, rộng bằng hai cột Mô tả và Đánh giá (khung `.rt-def`, tiêu đề `Ý nghĩa mức High`), chưa chọn
     thì không có dải (chị chọn phương án này để không còn khoảng trống khi chưa đánh giá). Chỉ xem: ô ghi `High ⓘ`, định nghĩa nằm trong ⓘ. Chỉ
     QLTT sửa.
   - Ô chọn (chữ gợi ý `Chọn High/Mid/Low`) cùng kiểu ô chọn điểm, đang chọn thì không có ⓘ. Chữ đang hiện nằm giữa ô, danh sách thả xuống căn
     trái (chị góp ý 13/12/2026): không dùng `text-align:center` vì trình duyệt áp luôn vào danh sách. Chữ của ô chọn để trong suốt, một lớp chữ
     căn giữa bằng CSS (`.tx-lv-face`) đè lên, không đo chữ bằng JavaScript, nên chọn bao nhiêu lần cũng không lệch (chị báo lỗi 14/12/2026).
   - Mô tả tiêu chí một màu chữ chính `--z900` (dòng mô tả đậm 500, gạch đầu dòng chữ thường), `text-wrap:pretty`.
   - Dưới tên mỗi tiêu chí có nút `Thang đánh giá` (chị đổi tên 17/12/2026, trước là Hướng dẫn; icon quyển sách mở, liên kết phụ chữ xám `--z500`
     11.5px), luôn hiện với mọi vai. Bấm mở popup giữa màn `Thang đánh giá [tiêu chí]`: ba dòng High, Mid, Low kèm định nghĩa, chia bằng đường kẻ
     mảnh, mỗi ý của định nghĩa một gạch đầu dòng (chị góp ý 17/12/2026; ô định nghĩa khi đang chọn và ⓘ cũng vậy, `PMSTalentUi.levelList`); không có nút ở chân, đóng bằng dấu x hoặc Esc.
   - Thẻ `Tiềm năng phát triển tổng thể (Overall Potential)` ba ô QLTT, Quản lý cấp 2, HOD (không có ô của trainee, chị chốt 17/12/2026), cùng khung
     thẻ Đánh giá toàn diện. Ngay dưới tiêu đề thẻ là câu hướng dẫn chữ xám `Overall Potential được tính theo ma trận từ kết quả 2 tiêu chí trên.` (chị chốt
     18/12/2026: Overall Potential không chỉnh tay được, chỉ kết quả tốt nghiệp chọn lại được) (liên kết mở ma trận, §9.2), thay ghi chú có icon trong ô QLTT (chị góp ý 18/12/2026: bớt chữ i). Mỗi
     ô: Overall Potential, rồi `Nhận xét chung của [Vai]`. Ô QL2, HOD có ô chọn (bắt buộc), nhận xét không bắt buộc, dưới ô nhận xét là định nghĩa
     của mức tổng khi đang chọn (cùng chỗ với Ý nghĩa thang điểm ở thẻ Đánh giá toàn diện). Kết quả đã có hiện thành nhãn
     tím nổi bật (nền `#EDE8FF`, viền `#DCCFFF`, chữ đậm `#5B2CB6`, bo góc vừa `--rsm` 6px, không bo tròn hẳn) (chị góp ý 13/12/2026).
7. Mục 3 `KẾT QUẢ TỐT NGHIỆP` (mục riêng, chị chốt 13/12/2026): một thẻ không có hàng tiêu đề lặp lại, ba ô theo vai cùng khung:
   `Overall Performance`, `Overall Potential`, `Kết quả tốt nghiệp` (chị đổi 17/12/2026, trước là Kết quả cuối cùng; chữ 15px để nổi bật), ghi chú, `Lý do lựa chọn kết quả` khi §6 yêu cầu.
   Dưới tiêu đề mục luôn có câu hướng dẫn chữ xám (chị góp ý 18/12/2026) `Hệ thống đề xuất kết quả theo ma trận kết quả tốt nghiệp từ Overall Performance
   và Overall Potential. Quản lý có thể chọn kết quả khác và ghi rõ lý do.` (liên kết mở ma trận, §9.2). Dòng `Kết quả tốt nghiệp` ở mọi ô có nền
   hồng nhạt, viền hồng nhạt, nhãn đậm để nổi bật (chị góp ý 18/12/2026). Vai đang đánh giá: kết quả là ô chọn, mặc định theo ma trận; chọn khác thì
   dưới ghi `Kết quả theo ma trận: …`. Ghi chú không có icon. Không có bảng tổng hợp riêng.
- Ô của HOD (chị chốt 18/12/2026): kết quả do TR upload thay HOD, chỉ có sau khi TR manager duyệt. Thẻ Đánh giá toàn diện và Overall
  Potential không có ô nhận xét của HOD; mục Kết quả tốt nghiệp có `Nhận xét chung của HOD` (không ghi dòng `Kết quả do TR upload thay HOD.`, chị bỏ 18/12/2026)
  (không có thì `—`).
- Đầu mỗi ô theo vai ghi `[Vai] đánh giá (domain)` (§8). Trong khu Potential icon đầu ô màu tím `#7759D2` theo tông của khu.
- Bảng (mục tiêu và tiêu chí Potential): hàng header một màu, cột của QLTT không tô xám (`th.th-ql` cùng nền header), thân bảng nền trắng
  đều, kể cả cột điểm của QLTT (chị góp ý 13/12/2026; M-06 YER vẫn để xám).
- Ô cần điền (ô chọn điểm, ô chọn High/Mid/Low, ô nhận xét đang mở) có viền đậm theo màu khu, không viền xám: khu Performance và
  Kết quả tốt nghiệp viền hồng `--brand`; khu Potential viền tím `#7759D2` (thanh nhấn bên trái của ô nhận xét cũng tím).
- Không lồng ô (rà UI 13/12/2026): trong một thẻ, các ô theo vai không có khung riêng, chia bằng đường kẻ mảnh `--z200`
  (thẻ Đánh giá toàn diện 2 x 2, thẻ Overall Potential và Kết quả tốt nghiệp 3 cột). Phần chỉ xem (nhận xét, lý do lựa chọn) là chữ
  thường 13px màu chữ chính, không bọc trong ô xám có viền; ô nhận xét của Nhân viên trong nhóm mục tiêu không tô nền xám.
- Đầu ô theo vai (`QUẢN LÝ TRỰC TIẾP ĐÁNH GIÁ (domain)`, `ĐÁNH GIÁ CỦA NHÂN VIÊN`) chữ đậm 700 màu `--z800`, domain chữ thường `--z600`.
- Câu chữ, cỡ chữ, bo góc, màu dùng lại class của M-06 (`.rv-section`, `.overall-card`, `.overall-panel`, `.op-score-row`, `.ql-val`,
  `.op-select`); cỡ chữ thuộc bộ DS §4, bo góc theo token `--r`, `--rsm`, `--rxs`.

### 9.1 Màu header phần Potential

Riêng module Talent (không phải token DS). Lấy từ dải Tím của bảng màu MoMo vì Tím đứng cạnh hồng MoMo trên vòng màu (phối tương đồng),
dịu, không chói, và cùng độ nhạt với header hồng `#fbe4f0` của phần Performance:
- Nền header (thead bảng tiêu chí gồm cả cột của QLTT, hàng tiêu đề thẻ Overall Potential): `#EDE8FF`, giữa Tím -2 `#F4F2FF` và Tím -1 `#D2C0FF`.
- Viền dưới header: `#DCCFFF`. Icon trên header: Tím +1 `#5B2CB6`.
- Số mục vẫn hồng `--brand`.

### 9.2 Xem nhanh ma trận

Ma trận là **hướng dẫn, không phải nút** (chị góp ý 18/12/2026, thay nút `Xem ma trận` và ⓘ trước đó): cụm chữ `ma trận kết quả tốt nghiệp`,
`ma trận` trong câu hướng dẫn (dưới tiêu đề mục 3, dưới tiêu đề thẻ Overall Potential, mục 3 của popup TX-05) là liên kết chữ
hồng gạch chân chấm (`.tx-mx-link`, khu Potential màu tím).
Trong ma trận Overall Potential, tên hai tiêu chí ghi kèm tên tiếng Anh: `Khả năng học hỏi và thích ứng (Learning Agility)`, `Khát vọng phát
triển (Aspiration)` (chị góp ý 18/12/2026); ô tiêu đề hàng để `(Learning Agility)` xuống dòng riêng. Rê chuột hoặc bấm mở tooltip nền trắng chứa bảng 3 x 3, ô ứng với kết quả hiện tại tô tím viền đậm kèm dòng
`Kết quả hiện tại theo ma trận` (ma trận Potential theo QLTT, ma trận tốt nghiệp theo vai đang xem). Code: `assets/talent-ui.js` (`matrixTip`).

### 9.3 Gửi và popup

- Gửi: popup thiếu thông tin liệt kê ô thiếu và viền đỏ, rồi popup xác nhận (kết quả; kết quả theo ma trận nếu chọn khác; hạn chỉnh sửa).
- Mọi popup của TX-05, TX-06 cùng một kiểu (chị góp ý 13/12/2026): hàng tiêu đề nền hồng nhạt `#fbe4f0`, viền dưới `#f3cfe1`, tách rõ
  khỏi nội dung (nội dung cách 16px), dấu x ở góc tiêu đề.

## 10. Chưa làm trong đợt này

AI Summary, mascot tour, Phản hồi đã nhận, Upload điểm và Duyệt điểm cấp trước hàng loạt của tab Final review.
Nhận xét nhập trên popup lưới là chữ thường (không định dạng đậm, nghiêng như ô nhận xét ở màn chi tiết).
Lịch Mid point review của trainee chưa có, tab Giữa kỳ đang giữ lịch MYR 2026.
Màn của trainee (chỉ thấy Performance khi công bố, §3). Từ chối kết quả TR upload (TR manager chỉ có Duyệt, chị chốt 18/12/2026).

## 11. TX-08 TR upload kết quả của HOD (vai HR)

Chị chốt 18/12/2026. Khung chép từ H-08 (YER): sidebar HR, bảng, popup tải file ba bước, popup xác nhận, popup chi
tiết, thanh demo. Code `assets/talent-tr.js`, luật ở model (`canUpload`, `trState`, `trUpload`, `trApprove`).
- **Hai bước:** TR member tải file lên, kết quả ở trạng thái `Chờ TR duyệt`; TR manager **chỉ có thao tác Duyệt** (từng dòng ở cột Chức năng, hoặc
  chọn nhiều dòng rồi bấm `Duyệt kết quả (n)`, popup xác nhận). Duyệt xong kết quả mới hiện ở cột Kết quả của HOD trên TX-05, TX-06.
- Thời gian: sau 18:00 ngày hết hạn bước HOD tới trước ngày công bố (`canUpload`). Ngoài thời gian thì bấm nút mở popup nói vì sao chưa làm được.
- Tải lên lại ghi đè bản chờ duyệt; bản đã duyệt giữ nguyên.
- File mẫu: domain trainee, họ tên, HOD, Overall Performance (1-5), Overall Potential (High/Mid/Low), kết quả tốt nghiệp, nhận xét chung của HOD
  (không bắt buộc). Popup xác nhận liệt kê từng trainee: Perf., Pot., kết quả (khác ma trận thì ghi kết quả theo ma trận), nhận xét chung.
- Bảng `Danh sách trainee (n)` (số trainee trong ngoặc, không có dòng mô tả): STT, Trainee (họ tên, domain, Dept - vị trí), QLTT, QL2, HOD,
  `Kết quả HOD (TR upload)`, Trạng thái (`HOD đang đánh giá`, `Chưa upload`, `Chờ TR duyệt`, `Đã duyệt`; hồng khi đúng việc của vai đang xem; một
  dòng), Chức năng (xem chi tiết; TR manager có nút chữ `Duyệt` ở dòng chờ duyệt, đứng bên trái icon xem vì là thao tác chính). TR manager có thêm cột ô chọn. Không có cột kết quả của QLTT, QL2 (chị bỏ 18/12/2026).
- Popup xem chi tiết (chị góp ý 18/12/2026, cùng khuôn mục Kết quả tốt nghiệp ở TX-06): ba cột `Quản lý trực tiếp đánh giá`, `Quản lý cấp 2
  đánh giá`, `HOD đánh giá`, domain một dòng dưới tên cấp; mỗi cột Overall Performance, Overall Potential, dòng `Kết quả tốt nghiệp` nền nhấn,
  các hàng thẳng nhau giữa ba cột. Cột QLTT, QL2 có `Lý do lựa chọn kết quả` khi chọn khác ma trận. Cột HOD là kết quả TR upload, `Nhận xét
  chung của HOD` (nếu có), chip trạng thái (`Chưa upload`, `Chờ TR duyệt`, `Đã duyệt`) và ngày TR tải lên, ngày TR duyệt.
- Thanh trên bảng (chị góp ý 18/12/2026): ô Chu kỳ, Phạm vi, ô `Tìm kiếm` và nút `Bộ lọc` mở khung trượt bên phải như H-08 (ô Trạng thái, Phòng ban,
  QLTT, QL2, HOD lấy giá trị từ danh sách trainee; `Xóa bộ lọc`, `Áp dụng`, số điều kiện trên nút; không có Khối, Đội nhóm vì dữ liệu trainee không có); không có khối chữ `Phạm vi danh sách`.
- Dòng thông tin dưới tiêu đề nói việc của vai đang xem và thời gian upload.
- Thanh demo: người đăng nhập (TR member, TR manager), ngày hệ thống (09/03, 13/03, 16/03; dùng chung ngày với TX-05, TX-06), `Đặt lại tất cả`.

