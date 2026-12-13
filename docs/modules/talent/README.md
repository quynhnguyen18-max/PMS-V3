# Module MoMo Talent 2026 - Đánh giá trainee (vai Quản lý)

## Màn hình

| Vai | Màn | File chính |
|---|---|---|
| Quản lý (QLTT, QL2, HOD) | TX-05 MoMo Talent 2026: danh sách trainee, tab Mục tiêu, Giữa kỳ/ Mid point review, Cuối kỳ/ Final review (QL2, HOD đánh giá được ngay trên lưới) | `TX-05/index.html`, `assets/talent-manager.js` |
| Quản lý (QLTT, QL2, HOD) | TX-06 Chi tiết đánh giá của Nhân viên: tab Danh sách mục tiêu, Giữa kỳ, Final review | `TX-06/index.html`, `assets/talent-manager-detail.js` |

Không có màn của trainee: Final review chỉ dành cho vai Quản lý.
Lối vào: mục `MoMo Talent 2026` ở sidebar vai Quản lý của M-05, M-06, M-01b, M-04.

TX-05, TX-06 dựng từ M-05, M-06 (ngày 13/12/2026), nên tab Mục tiêu và Giữa kỳ giữ đúng rule và tính năng của bản gốc. Sửa
tab Mục tiêu hoặc Giữa năm ở M-05, M-06 thì cân nhắc sửa theo ở TX-05, TX-06.

## File dùng chung trong module

- `assets/talent-data.js`: 11 trainee, LM, Upper LM, HOD, mục tiêu, bài đánh giá mẫu, kết quả giữa kỳ, lịch, người đăng nhập, nhóm và 14 tình huống TX-06 của thanh demo.
- `assets/talent-model.js` (`PMSTalent`): mọi luật trong TALENT-SPEC, màn chỉ render.
- `assets/talent-demo.js`: thanh demo đi theo màn như `yer-demo.js`: TX-05 chọn người đăng nhập và ngày, TX-06 chọn tình huống (ngoài phạm vi DS, TALENT-SPEC §2).
- Dùng lại không sửa: `assets/yer-ui.js` (ô chọn điểm, banner, Tiến trình đánh giá, popup, toast), `assets/yer-data.js` (thang điểm, giá trị cốt lõi).

## Tài liệu

| File | Nội dung |
|---|---|
| `TALENT-SPEC.md` | Rule Final review của trainee: lịch, Potential, Graduate, justification, trạng thái, bố cục TX-05, TX-06 |

Nguồn: slide `Final review for MoMo Talent 2026` trên Drive.

## Test

`assets/talent-model.test.js` (chạy trong `npm test`): hai ma trận, justification Grade 2, nhận xét Potential bắt buộc, số trainee theo
người đăng nhập, không nộp trễ, quyền theo timeline, kết quả cuối, nhận xét toàn diện của QL2/HOD không bắt buộc, bước `Tiếp theo`
ở banner, tình huống thanh demo. `assets/tokens.test.js` quét TX-05, TX-06.

## Trạng thái

- [x] **Dựng nhánh (13/12/2026):** TX-05, TX-06, model, dữ liệu 11 trainee, thanh demo, test. Chờ chị duyệt giao diện.
- [x] **Góp ý theo hình 13/12/2026:** QL2, HOD chỉ chấm Potential tổng; khu Potential dạng bảng tiêu chí + thẻ Potential tổng theo vai; thẻ Kết quả Graduate theo vai, bỏ ma trận và bảng tổng hợp; banner bỏ chip xanh; bỏ dòng phụ của tiêu đề khu; thẻ Đánh giá toàn diện đúng chuẩn M-06 (TALENT-SPEC §4, §6, §7, §8.1, §9).
- [x] **Hai cách đánh giá cho QL2, HOD (13/12/2026):** thêm popup đánh giá trên lưới TX-05 (`openRate` trong `assets/talent-manager.js`), giữ màn chi tiết TX-06 (TALENT-SPEC §7, §8.1).
- [x] **Góp ý 13/12 đến 14/12/2026:** thanh demo theo cách YER (TX-05 người đăng nhập và ngày, TX-06 tình huống); TX-05 tên cột
  QLTT/QL2 hai dòng đều nhau, ô nhân viên ba dòng, màu Grade 1 / Grade 2, ô kết quả của chính vai không khung; popup chấm trên lưới gọn,
  đánh số ba mục; TX-06 gỡ ô lồng ô, màu tím cho khu Potential, viền ô cần điền theo màu khu, nút Hướng dẫn tiêu chí, Overall Potential,
  mục Kết quả tốt nghiệp, banner đủ năm cụm kết quả và dòng `Tiếp theo`, bỏ dòng so sánh với cấp trước (TALENT-SPEC §2, §4, §6, §8, §9).
