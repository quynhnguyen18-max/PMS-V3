# Module MoMo Talent 2026 - Đánh giá trainee (vai Quản lý)

## Màn hình

| Vai | Màn | File chính |
|---|---|---|
| Quản lý (QLTT, QL2, HOD) | TX-05 MoMo Talent 2026: danh sách trainee, tab Mục tiêu, Giữa kỳ/ Mid point review, Cuối kỳ/ Final review (QL2, HOD đánh giá được ngay trên lưới) | `TX-05/index.html`, `assets/talent-manager.js` |
| Quản lý (QLTT, QL2, HOD) | TX-06 Chi tiết đánh giá của Nhân viên: tab Danh sách mục tiêu, Giữa kỳ, Final review | `TX-06/index.html`, `assets/talent-manager-detail.js` |
| HR (TR member, TR manager) | TX-08 MoMo Talent 2026 - Kết quả của HOD: TR upload thay HOD, TR manager duyệt | `TX-08/index.html`, `assets/talent-tr.js` |

Không có màn của trainee: Final review dành cho vai Quản lý, HOD đánh giá ngoài hệ thống và TR upload thay ở TX-08.
Lối vào: mục `MoMo Talent 2026` ở sidebar vai Quản lý của M-05, M-06, M-01b, M-04; vai HR ở H-05, H-08.

TX-05, TX-06 dựng từ M-05, M-06 (ngày 13/12/2026), nên tab Mục tiêu và Giữa kỳ giữ đúng rule và tính năng của bản gốc. Sửa
tab Mục tiêu hoặc Giữa năm ở M-05, M-06 thì cân nhắc sửa theo ở TX-05, TX-06.

## File dùng chung trong module

- `assets/talent-data.js`: 11 trainee, LM, Upper LM, HOD, mục tiêu, bài đánh giá mẫu, kết quả giữa kỳ, lịch, người đăng nhập, nhóm và 21 tình huống TX-06 của thanh demo.
- `assets/talent-model.js` (`PMSTalent`): mọi luật trong TALENT-SPEC, màn chỉ render.
- `assets/talent-ui.js` (`PMSTalentUi`): mảnh giao diện chung của popup TX-05 và TX-06: định nghĩa mức High, Mid, Low, ⓘ hai ma trận, ô chọn kết quả tốt nghiệp.
- `assets/talent-tr.js`: màn TX-08 (TR upload, duyệt kết quả của HOD).
- `assets/talent-demo.js`: thanh demo đi theo màn như `yer-demo.js`: TX-05 chọn người đăng nhập và ngày, TX-06 chọn tình huống (ngoài phạm vi DS, TALENT-SPEC §2).
- Dùng lại không sửa: `assets/yer-ui.js` (ô chọn điểm, banner, Tiến trình đánh giá, popup, toast), `assets/yer-data.js` (thang điểm, giá trị cốt lõi).

## Tài liệu

| File | Nội dung |
|---|---|
| `TALENT-SPEC.md` | Rule Final review của trainee: lịch, Potential, kết quả tốt nghiệp, chọn lại kết quả và lý do, trạng thái, bố cục TX-05, TX-06 |

Nguồn: slide `Final review for MoMo Talent 2026` và tài liệu `[Finalized] [Eng-Viet] MMTL - Graduation Decision Matrix` trên Drive.

## Test

`assets/talent-model.test.js` (chạy trong `npm test`): hai ma trận, chọn kết quả khác ma trận và lý do lựa chọn, nhận xét chung Potential bắt buộc với
QLTT, số trainee theo người đăng nhập, không nộp trễ, quyền theo timeline, kết quả cuối, nhận xét của QL2/HOD không bắt buộc, TR upload và duyệt kết quả HOD, box trạng thái TX-06
theo vai và ngày, tình huống thanh demo. `assets/tokens.test.js` quét TX-05, TX-06, TX-08.

## Trạng thái

- [x] **Dựng nhánh (13/12/2026):** TX-05, TX-06, model, dữ liệu 11 trainee, thanh demo, test. Chờ chị duyệt giao diện.
- [x] **Góp ý theo hình 13/12/2026:** QL2, HOD chỉ chấm Potential tổng; khu Potential dạng bảng tiêu chí + thẻ Potential tổng theo vai; thẻ Kết quả Graduate theo vai, bỏ ma trận và bảng tổng hợp; banner bỏ chip xanh; bỏ dòng phụ của tiêu đề khu; thẻ Đánh giá toàn diện đúng chuẩn M-06 (TALENT-SPEC §4, §6, §7, §8.1, §9).
- [x] **Hai cách đánh giá cho QL2, HOD (13/12/2026):** thêm popup đánh giá trên lưới TX-05 (`openRate` trong `assets/talent-manager.js`), giữ màn chi tiết TX-06 (TALENT-SPEC §7, §8.1).
- [x] **Góp ý 13/12 đến 14/12/2026:** thanh demo theo cách YER (TX-05 người đăng nhập và ngày, TX-06 tình huống); TX-05 tên cột
  QLTT/QL2 hai dòng đều nhau, ô nhân viên ba dòng, màu Grade 1 / Grade 2, ô kết quả của chính vai không khung; popup chấm trên lưới gọn,
  đánh số ba mục; TX-06 gỡ ô lồng ô, màu tím cho khu Potential, viền ô cần điền theo màu khu, nút Hướng dẫn tiêu chí, Overall Potential,
  mục Kết quả tốt nghiệp, banner đủ năm cụm kết quả và dòng `Tiếp theo`, bỏ dòng so sánh với cấp trước (TALENT-SPEC §2, §4, §6, §8, §9).
- [x] **Góp ý 17/12/2026 (TX-05, TX-06):** Potential còn một nhận xét chung, định nghĩa tiếng Việt hiện khi chọn mức, nút
  Thang đánh giá, ⓘ xem hai ma trận; kết quả tốt nghiệp chọn lại được kèm Lý do lựa chọn kết quả; một box trạng thái theo vai thay banner và khối
  Lưu ý, có hướng dẫn kèm liên kết; nút Lên đầu trang;
  QLTT không đánh giá thì QL2, HOD vẫn đánh giá; tên kết quả Pass - Grade 1, Pass - Grade 2, Not pass (TALENT-SPEC §3, §4, §5, §6, §8.1, §9).
- [x] **Góp ý 18/12/2026 (TX-05, TX-06, TX-08 mới):** HOD đánh giá ngoài hệ thống, TR member upload và TR manager duyệt ở TX-08; popup QL2 vừa
  một màn, HOD xem kết quả TR upload trên popup; lý do chỉ khi chọn khác ma trận; cột `Kết quả trao đổi với NV`; xem nhanh ma trận;
  hướng dẫn dùng thống nhất Đánh giá Performance, Đánh giá Potential (TALENT-SPEC §3, §5, §6, §7, §8, §9, §11).
- [x] **Góp ý theo hình 18/12/2026:** bỏ nút Quay lại, Tiến trình dạng chữ và hàng Tìm kiếm, Bộ lọc, Đổi chế độ xem như YER; nút Chỉnh sửa và Lịch sử
  chỉnh sửa như M-06; ma trận thành liên kết trong câu hướng dẫn; dòng Kết quả tốt nghiệp nổi bật; popup QL2 hai cột thẳng hàng (TALENT-SPEC §8, §9).
- [x] **Góp ý 18/12/2026 (tiếp):** thanh Chu kỳ và nút Đổi chế độ xem như M-05; câu chữ viết đủ Quản lý cấp 2; câu quản lý được chọn lại kết quả in đậm.
- [x] **Góp ý TX-08 18/12/2026:** bộ lọc năm ô, bỏ hai cột kết quả QLTT, QL2, nút Duyệt có chữ, popup xem chi tiết ba cột (TALENT-SPEC §11).
- [x] **Định nghĩa mới 23/12/2026:** cập nhật định nghĩa Potential theo tài liệu bản Finalized; giữ tên kết quả, tên Overall Potential và
  bảng ma trận kết quả tốt nghiệp như cũ (TALENT-SPEC §4, §5).
- [x] **Trainee không Tự đánh giá 25/12/2026:** QLTT chỉ đánh giá khi trainee đủ mục tiêu tối thiểu được duyệt; Dừng quy trình khi QLTT cũng không
  đánh giá; box trạng thái mới, duyệt mục tiêu ở TX-06, tình huống `lm06`, `lm07`, `lm08` (TALENT-SPEC §2, §3, §7, §9).
