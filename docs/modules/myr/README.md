# Module Đánh giá giữa năm (MYR)

## Màn hình

Tab Giữa năm nằm chung file với tab Mục tiêu (và Cuối năm), nên khi sửa chỉ đọc đúng panel `#mpanel-myr`.

| Vai | Màn | Vị trí |
|---|---|---|
| Nhân viên | E-05 (màn vào chính) | `E-05/index.html` `#mpanel-myr` |
| Quản lý | M-05 danh sách, chu kỳ Giữa năm `switchCycleTab(1)`, các hàm `renderMyr*`, `myrDetailUrl`. Deep link `M-05/index.html?tab=myr&myrRole=lm1` | `M-05/index.html` `#cy-panel-1` |
| Quản lý | M-06 Chi tiết đánh giá, tab Giữa năm. Mở từ danh sách MYR của M-05 bằng `tab=myr` (cả trang và khung nhúng `embed=1`) | `M-06/index.html` `#mpanel-myr` |

Kết quả MYR mẫu dạng PDF: `assets/myr-results/` (sinh bằng `tools/generate_myr_pdfs.py`, đã chặn đọc).

## Lưu ý

- Bộ cũ E-01, M-01 đã được gộp vào E-05, M-05 (27/09/2026).
- **Vai MYR truyền bằng tham số `myrRole`, không dùng `role`.** Thanh demo YER (`assets/yer-demo.js`) đọc `role` và `emp` trên URL rồi ghi vào phiên YER, nên `role=lm1` sẽ làm hỏng luồng Cuối năm.
- **M-02 đã gộp vào M-06 (27/09/2026).** M-02 là bản cũ của tab Giữa năm trong M-06, đã xóa. Tham số URL xem `MYR-SPEC.md` §10.

## Thuật ngữ

- **Thuật ngữ (15/12/2026):** chữ hiển thị tiếng Việt ở tab này đổi theo bảng thuật ngữ chung của đợt chỉnh YER sau UT: `QLTT`,
  `QL cấp 2`, `HOD`, `Ngày làm cuối`, `Đổi chế độ xem`, `NV báo cáo trực tiếp / gián tiếp`. Bảng đầy đủ ở
  `docs/modules/yer/YER-SPEC.md` §19.1. Câu trích trong spec của module này viết trước ngày đó còn dùng tên cũ.

## Tài liệu

- `MYR-SPEC.md`: rule MYR. Chị đã duyệt ngày 27/09/2026. §2a là luật tách màn MYR khỏi thanh demo YER.

Nguồn gốc đã trích vào MYR-SPEC:
- `docs/shared/PMS_PRD_v1.md` §5 (Module 3 – Mid-Year Review).
- `docs/shared/PM Process.md`.
- `docs/shared/Diagram svg/pm_diagram3_flow3_myr.svg`.
- Rule MYR đang nằm rải trong YER-SPEC: §11 Mid-Year Snapshot, §18.2 (tab Giữa năm: hai lý do "không có kết quả"), §18.3 (kết quả giữa năm khi đổi quản lý).

## Trạng thái rà soát

- [x] **Giai đoạn 2:** trích rule thành `MYR-SPEC.md`, gộp M-02 vào M-06, chị duyệt 27/09/2026.
- [x] **Giai đoạn 3 (xong 27/09/2026):** tokens gộp vào `assets/tokens.css`, mọi màn nạp file này và chỉ giữ biến bố cục riêng; `assets/tokens.test.js` chặn khai lại token, tên biến riêng, icon không có trong Boxicons 2.1.4 và middot. Quyết định chung ghi ở `DESIGN-SYSTEM.md` §2, §19 rule 1, 6, 20, 24, 25.
