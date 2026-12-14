# TALENT-SPEC - Đánh giá cuối kỳ trainee MoMo Talent 2026 (vai Quản lý)

Nguồn: slide `Final review for MoMo Talent 2026` (HR-L&OD, 07/2026, Drive) và yêu cầu của chị ngày 13/12/2026.
Luật tính nằm ở `assets/talent-model.js`, dữ liệu ở `assets/talent-data.js`. Màn chỉ render (DS §20.1).

## 1. Phạm vi

- Nhánh riêng cho vai **Quản lý** (QLTT, Quản lý cấp 2, HOD) đánh giá nhóm trainee chương trình MoMo Talent 2026.
- Giữ nguyên rule và màn của tab **Mục tiêu nhân viên** và tab **Đánh giá giữa năm** (đổi nhãn thành `Đánh giá giữa kỳ/ Mid point review`).
- Tab Đánh giá cuối năm được thay bằng **`Đánh giá cuối kỳ/ Final review`**. Tab này chỉ dành cho vai Quản lý, không có màn của trainee.
- Không áp dụng rule YER ngoài những gì ghi ở đây. Rule riêng của nhánh này không ghi vào `DESIGN-SYSTEM.md` hay YER-SPEC.

## 2. Màn, lối vào, dữ liệu

- `TX-05/index.html`: danh sách trainee (dựng từ M-05). `TX-06/index.html`: Chi tiết đánh giá của Nhân viên (dựng từ M-06).
- Lối vào: mục `MoMo Talent 2026` (icon `bx-medal`) ở nhóm `Mục tiêu & Đánh giá` của sidebar vai Quản lý, ngay dưới
  `Mục tiêu và Đánh giá nhân viên` (M-05, M-06, M-01b, M-04, TX-05, TX-06).
- Chu kỳ: `MoMo Talent 2026`.
- Dữ liệu: 11 trainee theo bảng chị gửi, đúng LM (domain), Upper LM, HOD. Bảng nguồn chỉ có domain của LM nên họ tên LM là tên demo
  đặt theo domain (vd `trung.hoang3` là Hoàng Minh Trung). Người đăng nhập chỉ thấy trainee mà mình là
  LM, Upper LM hoặc HOD; vai và số lượng đúng theo bảng (vd QLTT `phuong.nguyen56` 1 trainee, Quản lý cấp 2 Đường Bội Hằng 3,
  HOD Nguyễn Linh Trang 4). Nút Direct reports / Indirect reports / LM2 / HOD chỉ hiện vai người đó có.
- Tab Mục tiêu và Giữa kỳ của TX-05, TX-06 dùng lại khuôn dữ liệu `PMS_EMPLOYEES`, `PMS_MYR` (thay bằng trainee của người đăng nhập
  qua `PMSTalent.asEmployees`). `yer-data.js` phải nạp trước khi thay vì nó đọc `PMS_EMPLOYEES` gốc. Nhãn tab Giữa kỳ cố định `Đã hoàn tất`.
- Tab Danh sách mục tiêu của TX-06 dựng từ mục tiêu của trainee; nút mục tiêu ở TX-05 mở TX-06 tab này (không qua M-01b).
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
    HOD chưa tới bước, HOD đánh giá khi QL2 không đánh giá, đã công bố), thêm ca riêng: trainee không tự đánh giá (Lê Nam Tuyên),
    QLTT và QL2 cho Fail (Trần Phú Khang), Grade 2 (Nguyễn Trần Ngân Hà).
  - Chuyển tình huống **giữ** dữ liệu đã nhập để thấy cấp sau nhận kết quả của cấp trước (bài chỉ hiện khi ngày gửi không sau ngày đang xem).
    `Làm lại tình huống` xóa thao tác trên trainee đang xem (`PMSTalent.resetTrainee`), `Đặt lại tất cả` xóa mọi thao tác.
  - `Ẩn (D)` hoặc phím D ẩn thanh; nút `Demo` ở góc phải mở lại. Nhóm nút nổi của TX-06 nằm trên thanh demo.

## 3. Lịch và timeline

| Bước | Thời gian (hết hạn 18:00 ngày cuối) |
|---|---|
| Nhân viên tự đánh giá | 11/01 - 29/01/2027 |
| Quản lý trực tiếp đánh giá | 01/02 - 26/02/2027 |
| Quản lý cấp 2 đánh giá | 01/03 - 05/03/2027 |
| HOD đánh giá | 08/03 - 12/03/2027 |
| Công bố kết quả | 15/03 - 19/03/2027 |

- **Không áp dụng nộp trễ**: trainee bắt buộc đúng hạn. Hết bước Tự đánh giá mà chưa gửi thì là `Không tự đánh giá`
  (cột Điểm Perf. của NV ghi chữ này), phần của nhân viên khóa, QLTT vẫn đánh giá bình thường.
- Giữ rule timeline của YER: mỗi vai chỉ đánh giá và chỉnh sửa trong timeline của mình, sửa nhiều lần tới hết hạn.
  QL2 và HOD chỉ mở khi đã có bài của QLTT.

## 4. Potential

- **QLTT** chấm hai tiêu chí, mỗi tiêu chí chọn High, Mid hoặc Low, kèm **nhận xét bắt buộc**:
  Learning Agility và Aspiration. Mô tả, biểu hiện, ý nghĩa High, Mid, Low lấy nguyên văn slide 4, 5 (màn không ghi Head, Heart).
- Tên gọi thống nhất trên màn: **Overall Potential** (Potential tổng) và **Overall Performance** (chị chốt 13/12/2026).
- Overall Potential của QLTT tự tính theo ma trận (hàng Learning Agility, cột Aspiration). Ma trận chỉ chạy ngầm, màn không hiện:

| LA \ Aspiration | Low | Mid | High |
|---|---|---|---|
| High | Mid | High | High |
| Mid | Low | Mid | High |
| Low | Low | Low | Mid |

- **Quản lý cấp 2 và HOD** không chấm hai tiêu chí, chỉ chấm **Overall Potential** (High, Mid, Low), nhận xét **không bắt buộc**; nhận xét toàn diện (Performance) của QL2, HOD cũng không bắt buộc (chị chốt 13/12/2026)
  (chị chốt 13/12/2026, thay rule cũ mọi cấp chấm hai tiêu chí). Dữ liệu: QLTT lưu `la`, `asp`; QL2, HOD lưu `pot`, `potComment`
  (`PMSTalent.resultOf` lấy `pot` nếu có, không thì tính từ `la`, `asp`).

## 5. Kết quả Graduate

| Performance | Low Potential | Mid Potential | High Potential |
|---|---|---|---|
| 1.0 - 2.5 | Fail | Fail | Fail |
| 3.0 - 4.0 | Fail | Graduate - Grade 1 | Graduate - Grade 1 |
| 4.5 - 5.0 | Fail | Graduate - Grade 1 | Graduate - Grade 2 |

- Tên kết quả: `Fail`, `Graduate - Grade 1`, `Graduate - Grade 2` (chị chốt 13/12/2026; framework của HR viết `Graduate at Grade 1`,
  `Recommended for Grade 2`, màn không dùng cách viết này). Grade 2 vẫn là đề xuất, quyết định cuối qua quy trình duyệt.
- Performance là Điểm toàn diện (bước 0.5) của từng cấp. Màn không hiện ma trận Graduate, chỉ hiện kết quả.
- Kết quả cuối là kết quả của cấp cao nhất đã đánh giá (HOD, rồi Quản lý cấp 2, rồi QLTT), chỉ hiện khi công bố.

## 6. Justification và kết quả

1. Kết quả `Graduate - Grade 2` bắt buộc justification của chính cấp cho ra kết quả đó. `Fail` không cần lý do.
2. Justification của mỗi cấp nằm trong ô của cấp đó ở mục Kết quả tốt nghiệp (chỉ xem với cấp khác).
3. Khi vai đang xem đổi Performance hoặc Potential, kết quả trong ô của vai tính lại ngay (nhấp nháy khi kết quả đổi). Không có dòng
   so sánh với kết quả cấp trước hay bản đã gửi (chị bỏ 13/12/2026): ba ô QLTT, Quản lý cấp 2, HOD đặt cạnh nhau nên tự thấy khác biệt.

## 7. Trạng thái và quyền

- Trạng thái: `Chưa mở`, `Chưa tự đánh giá`, `NV đã tự đánh giá`, `Chờ QLTT đánh giá`, `QLTT đã đánh giá`, `Chờ QL2 đánh giá`,
  `QL2 đã đánh giá`, `Chờ HOD đánh giá`, `HOD đã đánh giá`, `Chờ công bố kết quả`, `Đã công bố kết quả` (`PMSTalent.status`).
- Màu (`PMSTalent.statusTone`): hồng khi chờ đúng vai đang xem và vai đó làm được ngay (và `Chưa tự đánh giá`), xanh khi đã công bố, còn lại xám.
- Danh sách xếp việc của vai đang xem lên trước, rồi theo tên.
- QL2 và HOD có **hai cách đánh giá** (chị yêu cầu 13/12/2026), cùng luật và cùng nơi lưu nên chấm ở đâu cũng thấy ở chỗ kia:
  1. **Trên lưới TX-05**: bấm ô kết quả của chính vai, mở popup đánh giá (§8.1).
  2. **Ở màn chi tiết TX-06**: bấm biểu tượng ở cột Chức năng (§9).
  QLTT đánh giá ở màn chi tiết (cần chấm từng mục tiêu như YER).
- Ô còn thiếu khi gửi (`PMSTalent.missing`): mọi vai chấm Điểm toàn diện, justification nếu Grade 2. QLTT thêm nhận xét toàn diện,
  từng mục tiêu, từng giá trị cốt lõi, nhận xét từng nhóm như YER và hai tiêu chí Potential kèm nhận xét. QL2, HOD thêm Overall
  Potential; **nhận xét toàn diện và nhận xét Overall Potential của QL2, HOD không bắt buộc** (chị chốt 13/12/2026), không có dấu *.

## 8. TX-05 tab Final review

- Hàng nút vai: ô `Vai trò:` đứng ngay cạnh nút Direct / Indirect reports như M-05 YER (không đẩy sang mép phải).
- Cột: Nhân viên, `QLTT` và `QL2` (theo vai như YER), Trạng thái, `Điểm Perf. của NV` (viết tắt Perf.), `Kết quả của QLTT`,
  `Kết quả của QL2`, `Kết quả của HOD` (ⓘ hạn ở cột của vai đang xem), `Kết quả cuối cùng`, Chức năng.
- Tên cột (chị góp ý 13/12/2026): tên ngắn một dòng (Nhân viên, QLTT, QL2, Trạng thái); tên dài ngắt cố định thành hai dòng
  (`Điểm Perf. / của NV`, `Kết quả / của QLTT`, `Kết quả / cuối cùng`, `Chức / năng`), không tự xuống dòng, căn giữa theo chiều dọc.
- Ô Nhân viên ba dòng riêng: họ tên, `(domain)`, `Dept - Vị trí` (không ghi Division, không gắn tag). Họ tên và dòng vị trí một dòng,
  dài thì `...`, rê chuột thấy đủ. Cột QLTT cùng khuôn cột QL2: họ tên, dòng dưới `(domain)`.
- Trainee không tự đánh giá: cột `Điểm Perf. của NV` ghi `—` như ô trống khác, rê chuột thấy `Nhân viên không tự đánh giá`.
- Ô kết quả: dòng chính là tên kết quả (chữ đậm), dưới là hai nhãn nhỏ `Perf. x` và `Pot. y`. Khối kết quả nằm giữa ô nhưng bên trong
  căn trái, tên kết quả (kể cả `Fail`) thẳng lề với hai nhãn. Màu (chị góp ý 13/12/2026, dùng ở mọi nơi có kết quả: TX-05, popup, TX-06):
  `Graduate - Grade 1` xanh lá `--ok`, `Graduate - Grade 2` Xanh dương +1 của bảng màu MoMo `#1C66BB`, `Fail` xám `--z700`.
  Riêng banner đầu TX-06 viết chữ đậm màu chữ chính (§9).
  Cả hai dòng luôn một dòng, không xuống dòng (chị góp ý 13/12/2026); bốn cột kết quả rộng bằng nhau.
- Bề rộng tối thiểu của bảng vừa vùng nội dung ở 1440 (QLTT 980px, QL2 1100px, HOD 1140px); cửa sổ hẹp hơn thì bảng cuộn ngang,
  không ép chữ tràn ô. Domain trong cột quản lý không gãy giữa chữ. Ở 1440 đã đo cả ba vai: không ô nào tràn, tiêu đề cao bằng nhau.
- Có Bộ lọc (tên hoặc domain, QLTT), Tiến trình đánh giá, Split View (TX-06 nhúng, không có nút quay lại).
- ⓘ ở tiêu đề cột của vai đang xem nói hạn; với QL2, HOD nói thêm hai cách đánh giá (bấm ô kết quả hoặc mở màn chi tiết).

### 8.1 Đánh giá trên lưới (QL2, HOD)

- Ô kết quả của chính vai là nút: chưa có kết quả thì ghi `Đánh giá` kèm mũi tên (có khung), có rồi thì hiện kết quả y như ô kết quả
  của các cột khác (không khung, không lề trong, thẳng hàng), rê chuột mới có quầng nền hồng nhạt để biết bấm được (chị góp ý 13/12/2026).
  Còn hạn: bấm để đánh giá hoặc sửa. Hết hạn mà có kết quả: bấm để xem (popup chỉ có nút `Đóng`). Hết hạn hoặc chưa mở mà chưa có
  kết quả: ô `—`, rê chuột thấy lý do (`PMSTalent.lockReason`).
- Popup `[Vai] đánh giá cuối kỳ cho nhân viên [Tên trainee] (domain)` (ghi rõ nhân viên để không đọc nhầm là tên người chấm, chị góp ý 13/12/2026) (khuôn popup chấm trên lưới của YER M-05, rộng 760px, tiêu đề và nút
  đứng yên, thân cuộn). Gọn theo góp ý 13/12/2026: không có dòng `Nhân viên:`, không có thẻ tham khảo kết quả các cấp trước, không có
  dòng hai tiêu chí của QLTT. Ba mục đánh số như TX-06 (số tròn hồng, tên mục viết hoa 13px):
  1. `ĐÁNH GIÁ PERFORMANCE`: Điểm toàn diện (bắt buộc), Ý nghĩa thang điểm khi đang chọn, nhận xét toàn diện (không bắt buộc).
  2. `ĐÁNH GIÁ POTENTIAL`: Overall Potential (bắt buộc, chữ gợi ý `Chọn High/Mid/Low`), nhận xét Overall Potential (không bắt buộc).
  3. `KẾT QUẢ TỐT NGHIỆP: [kết quả]` một dòng; chưa đủ hai ô thì có ghi chú xám (icon ⓘ xám, chữ 12px) `Hệ thống tự tính khi có Điểm
     toàn diện và Overall Potential.`; ô Justification chỉ hiện khi ra Grade 2; dòng hạn chỉnh sửa. Ô cần điền viền theo màu khu như TX-06 (§9): hồng `--brand`, riêng ô Overall Potential và nhận xét của nó viền tím `#7759D2`.
- `Xác nhận` kiểm ô thiếu theo `PMSTalent.missing`: thiếu thì mở lại popup giữ nội dung đang nhập, liệt kê ô thiếu ở đầu và viền đỏ.
  `Hủy`, dấu x, Esc thì không ghi gì.
- Domain: mọi quản lý đều có domain. Upper LM, HOD trong bảng nguồn chỉ có họ tên nên domain tạo theo cú pháp `tên.họ`
  (vd `hang.duong`, `trang.nguyen`), trùng domain có sẵn thì thêm số (`tuan.truong2`) (chị chốt 13/12/2026). Đầu ô từng cấp ở TX-06
  chỉ ghi domain, đặt trong ngoặc: `QUẢN LÝ TRỰC TIẾP ĐÁNH GIÁ (phuong.nguyen56)`.
- Ở 1440: bảng không cuộn ngang, tên cột tối đa hai dòng, chip trạng thái một dòng ở cả ba vai.

## 9. TX-06 tab Final review

Thứ tự từ trên xuống:
1. Hàng nút: Quay lại danh sách trainee, Tiến trình đánh giá, Lưu nháp / Gửi đánh giá (Hủy chỉnh sửa / Lưu thay đổi khi đang sửa).
   Cuộn khuất hàng nút thì nhóm Lưu nháp / Gửi đánh giá nổi ở giữa mép dưới vùng nội dung, nằm trên thanh demo, như M-06 YER
   (`bindFloatingToolbar`, chị góp ý 13/12/2026). Khi đang đánh giá, cuối trang chừa 84px để nhóm nút nổi không che ô cuối.
2. Banner (`PMSUi.banner`): tầng trên là tiêu đề theo tình trạng (như YER: vai chưa gửi thấy bước gần nhất đã xong,
   `[Vai] đã hoàn thành Đánh giá cuối kỳ`, `[Vai] đang chỉnh sửa Đánh giá cuối kỳ`, `Đã công bố kết quả ...`), không ghi ngày gửi (chị góp ý 13/12/2026; đã công bố thì vẫn ghi ngày công bố), nút `Chỉnh sửa`;
   tầng dưới luôn đủ năm cụm theo cùng thứ tự với mọi vai (chị góp ý 13/12/2026): `Điểm NV tự đánh giá`, `Kết quả của QLTT`,
   `Kết quả của QL2`, `Kết quả của HOD`, `Kết quả cuối cùng` (`—` tới khi công bố).
   Mỗi cụm xếp dọc: nhãn 12px trên, kết quả chữ đậm màu chữ chính dưới, `Perf. x - Pot. y` chữ xám nhỏ dưới cùng; cấp chưa có kết quả
   ghi `—`. Năm cụm nằm trên một hàng ở 1440. Không dùng chip xanh trên nền banner xanh. Không có dòng nộp trễ.
   Dòng dưới tiêu đề là `Tiếp theo: [Chờ QLTT / QL2 / HOD đánh giá | Chờ công bố kết quả] (domain)` như banner E-05 YER (chị góp ý
   13/12/2026), luật ở `PMSTalent.nextStep`: cấp đầu tiên chưa gửi mà bước chưa kết thúc, hết các cấp thì chờ công bố; đã công bố
   hoặc đang chỉnh sửa thì không có dòng này. Câu chữ cùng nhãn cột Trạng thái ở TX-05.
   Nhân viên chưa có Tự đánh giá và chưa cấp nào gửi: banner xám một tầng giống `pendingBanner` của M-06 YER (`Nhân viên chưa hoàn thành
   / không Tự đánh giá cuối kỳ`, không có tầng điểm; QLTT thấy dòng `QLTT tiến hành đánh giá theo quy trình.` khi không tự đánh giá).
3. Khối `Lưu ý:` cùng khối của M-06 YER (`.info-note.yer-note-block`, `Lưu ý:` một hàng, gạch đầu dòng bên dưới): hạn của vai đang xem;
   Nhân viên không Tự đánh giá (với QL2, HOD); khi đang đánh giá có dòng `Kết quả tốt nghiệp của Trainee được tính dựa trên kết quả
   Performance và Potential.` (không nhắc justification, chị góp ý 13/12/2026).
4. Ba mục đánh số, tiêu đề mục viết hoa 15px/700 (lớn hơn tiêu đề thẻ 13px một bậc), không có dòng phụ. Không có thanh chuyển nhanh
   giữa các mục (chị thu hồi 13/12/2026).
5. Mục 1 `ĐÁNH GIÁ PERFORMANCE`: Mục tiêu công việc, Mục tiêu phát triển, Mục tiêu hành vi (Giá trị cốt lõi), mọi vai thấy đầy đủ, không
   thu gọn (chị thu hồi đề xuất thu gọn cho QL2, HOD 13/12/2026). Sau đó là thẻ
   `Đánh giá toàn diện (Performance)` bốn ô (Nhân viên, QLTT, Quản lý cấp 2, HOD), mỗi ô `Điểm toàn diện: x [tên mức] ⓘ` một hàng đúng như M-06.
6. Mục 2 `ĐÁNH GIÁ POTENTIAL`, header màu tím để tách khỏi Performance (màu ở §9.1):
   - Bảng hai tiêu chí xếp trên dưới, không có hàng tiêu đề nhóm: Tiêu chí 12% | Mô tả (biểu hiện) 34% | Nhận xét của QLTT 38% |
     Đánh giá của QLTT 16% (tối thiểu 180px) (dồn Mô tả sang trái để ô nhận xét rộng). Nhận xét nằm ngay trong hàng của tiêu chí. Ô đánh giá chọn
     High, Mid, Low (chữ gợi ý `Chọn High/Mid/Low`), cùng kiểu ô chọn điểm. Đang chọn thì không có ⓘ; ô rộng cố định 150px,
     nằm giữa ô, trước và sau khi chọn không đổi bề rộng. Chữ đang hiện nằm giữa ô, danh sách thả xuống căn trái (chị góp ý 13/12/2026):
     không dùng `text-align:center` vì trình duyệt áp luôn vào danh sách. Chữ của ô chọn để trong suốt, một lớp chữ căn giữa bằng CSS
     (`.tx-lv-face`) đè lên, không đo chữ bằng JavaScript, nên chọn bao nhiêu lần cũng không lệch (chị báo lỗi 14/12/2026). Chỉ xem thì `High ⓘ`, ⓘ là ý nghĩa. Mô tả tiêu chí một màu chữ chính `--z900`
     (dòng mô tả đậm 500, gạch đầu dòng chữ thường), `text-wrap:pretty` để không rớt một chữ xuống dòng cuối. Chỉ QLTT sửa.
   - Dưới tên mỗi tiêu chí có nút `Hướng dẫn` (icon quyển sách mở, liên kết phụ chữ xám `--z500` 11.5px), luôn hiện với mọi vai, cả lúc
     đánh giá và lúc chỉ xem (chị chọn 13/12/2026). Bấm mở popup giữa màn `Hướng dẫn đánh giá [tiêu chí]`: ba dòng High, Mid, Low
     kèm ý nghĩa nguyên văn slide, chia bằng đường kẻ mảnh; không có nút ở chân, đóng bằng dấu x hoặc Esc. Không lặp lại mô tả,
     biểu hiện đã có ở cột Mô tả.
   - Thẻ `Overall Potential` ba ô QLTT, Quản lý cấp 2, HOD cùng khung thẻ Đánh giá toàn diện: ô QLTT hiện Overall Potential tự tính kèm
     dòng ghi chú xám vì không quan trọng (icon ⓘ xám `--z400`, chữ 12px, không có chữ `Ghi chú`) `Hệ thống tự tính từ đánh giá 2 tiêu chí Learning Agility và Aspiration ở trên.`;
     ô QL2, HOD có ô chọn (bắt buộc) và nhận xét Overall Potential (không bắt buộc, không có dấu *). Kết quả đã có hiện thành nhãn
     tím nổi bật (nền `#EDE8FF`, viền `#DCCFFF`, chữ đậm `#5B2CB6`, bo góc vừa `--rsm` 6px, không bo tròn hẳn) (chị góp ý 13/12/2026).
7. Mục 3 `KẾT QUẢ TỐT NGHIỆP` (mục riêng, chị chốt 13/12/2026): một thẻ không có hàng tiêu đề lặp lại, ba ô theo vai cùng khung:
   `Overall Performance`, `Overall Potential`, `Kết quả cuối cùng` (chữ 15px để nổi bật),
   Justification khi kết quả là Grade 2. Không có ma trận, không có bảng tổng hợp riêng.
- Đầu mỗi ô theo vai ghi `[Vai] đánh giá (domain)` (§8). Trong khu Potential icon đầu ô màu tím `#7759D2` theo tông của khu.
- Bảng (mục tiêu và tiêu chí Potential): hàng header một màu, cột của QLTT không tô xám (`th.th-ql` cùng nền header), thân bảng nền trắng
  đều, kể cả cột điểm của QLTT (chị góp ý 13/12/2026; M-06 YER vẫn để xám).
- Ô cần điền (ô chọn điểm, ô chọn High/Mid/Low, ô nhận xét đang mở) có viền đậm theo màu khu, không viền xám: khu Performance và
  Kết quả tốt nghiệp viền hồng `--brand`; khu Potential viền tím `#7759D2` (thanh nhấn bên trái của ô nhận xét cũng tím).
- Không lồng ô (rà UI 13/12/2026): trong một thẻ, các ô theo vai không có khung riêng, chia bằng đường kẻ mảnh `--z200`
  (thẻ Đánh giá toàn diện 2 x 2, thẻ Overall Potential và Kết quả tốt nghiệp 3 cột). Phần chỉ xem (nhận xét, justification) là chữ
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

- Gửi: popup thiếu thông tin liệt kê ô thiếu và viền đỏ, rồi popup xác nhận hai gạch đầu dòng (kết quả, hạn chỉnh sửa).
- Mọi popup của TX-05, TX-06 cùng một kiểu (chị góp ý 13/12/2026): hàng tiêu đề nền hồng nhạt `#fbe4f0`, viền dưới `#f3cfe1`, tách rõ
  khỏi nội dung (nội dung cách 16px), dấu x ở góc tiêu đề.

## 10. Chưa làm trong đợt này

AI Summary, Lịch sử chỉnh sửa, mascot tour, Phản hồi đã nhận, Upload điểm và Duyệt điểm cấp trước hàng loạt của tab Final review.
Nhận xét nhập trên popup lưới là chữ thường (không định dạng đậm, nghiêng như ô nhận xét ở màn chi tiết).
Lịch Mid point review của trainee chưa có, tab Giữa kỳ đang giữ lịch MYR 2026.
