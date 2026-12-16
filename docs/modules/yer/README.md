# Module Đánh giá cuối năm (YER)

## Màn hình

| Vai | Màn | File chính |
|---|---|---|
| Nhân viên | E-05 Đánh giá cuối năm (tab `#mpanel-yer`) | `E-05/index.html`, `assets/yer-employee.js` |
| Quản lý | M-05 Đánh giá cuối năm nhân viên (danh sách) | `M-05/index.html`, `assets/yer-manager.js` |
| Quản lý | M-06 Chi tiết đánh giá của nhân viên (tab `#mpanel-yer`) | `M-06/index.html`, `assets/yer-manager-detail.js` |
| HRBP | H-08 Quản lý hiệu quả công việc (Mục tiêu, Giữa năm, Cuối năm) | `H-08/index.html`, `assets/hod-upload-model.js`, `assets/hrbp-proxy.js` |
| Demo | Bảng điều hướng tình huống, mascot tour, quá hạn tự đánh giá | `YER-demo/` |
| Bản lưu trữ | E-05 và M-06 theo rule nộp trễ cũ (nộp bằng file), đóng băng ngày 07/10/2026, chỉ để tham khảo | `archive/yer-nop-tre-v1/` |

**Bản lưu trữ `archive/yer-nop-tre-v1/`** (chị chốt 07/10/2026): bản sao E-05, M-06 và mọi file chúng nạp, lấy từ commit `6849e3d`,
trước khi đổi rule nộp trễ. Vào từ nhóm `Bản lưu trữ` ở sidebar của E-05, M-05, M-06 (`Nộp trễ rule cũ - Nhân viên`, `Nộp trễ rule cũ - Quản lý`).
Dải vàng trên cùng: `Bản lưu trữ - rule nộp trễ trước ngày 07/10/2026. Chỉ để tham khảo, không cập nhật.` Khác bản gốc đúng các chỗ
để chạy độc lập: vùng lưu trên trình duyệt riêng (`pms.yer.archive.nop-tre-v1`), nút đổi vai chỉ chuyển giữa E-05 và M-06 cũ, bỏ liên
kết sang màn khác, bỏ các tình huống mở M-05. **Không sửa, không rà, không áp quy tắc DS cho thư mục này**; các test không quét nó.

E-05 và M-06 còn chứa tab Mục tiêu và Giữa năm. Xem README của `goal-setting` và `myr`.

## File dùng chung trong module

`assets/yer-model.js` (mọi rule trong YER-SPEC tính ở đây, màn chỉ render), `yer-data.js`, `yer-store.js`, `yer-ui.js`, `yer-i18n.js`, `yer-demo.js`. Được E-05, M-05, M-06 dùng chung.
`assets/hod-upload-model.js` sở hữu danh sách đủ điều kiện, metadata kỳ đánh giá, trạng thái upload và quy tắc cảnh báo điểm vượt mức của màn H-08.
`yer-ui.js` có thêm `PMSUi.lateGoalChip` (nhãn Mục tiêu nộp trễ) và `PMSUi.goalTab` (tab Danh sách mục tiêu dựng từ dữ liệu cho hồ sơ trễ hạn
và tình huống demo có `goalsFromData`, hiện là `nv02`), dùng ở
E-05, M-06; M-01b nạp `yer-data.js`, `yer-store.js`, `yer-model.js`, `yer-ui.js` để hiện nhãn Mục tiêu nộp trễ (§27.1).
`assets/yer-ai.js`: AI Summary của cấp quản lý (§14), M-05 và M-06 dùng chung.
M-06 mở popup `Phản hồi đã nhận` bằng file của module Feedback: `M-04/manager-feedback-dialog.js` (kèm `manager-feedback-data.js`,
`manager-thanks.js`, `manager-ai-summary.js` và `H-05/feedback-program-*.js`, `feedback-report-view.js`), xem README của `feedback`.

## Tài liệu

| File | Nội dung |
|---|---|
| `YER-SPEC.md` | Spec YER 2026. Phần I: rule gốc (§1 đến §24). Phần II: Enhancement 2H2026 (§25 trở đi). 80KB, Grep `^## ` để lấy mục lục rồi đọc đúng mục |
| `YER Enhancement 2H2026.docx` | Nguồn của Phần II trong YER-SPEC |

Tài liệu gốc liên quan: `docs/shared/PMS_PRD_v1.md` §6, `docs/shared/PM Process.md`, `docs/shared/Diagram svg/pm_diagram4_flow4_yer.svg`.

## Test

`YER-demo/yer-enhancements.test.js`, `H-08/hod-upload.test.js` (chạy bằng `npm run test:yer`).

## Trạng thái rà soát

- [x] **Giai đoạn 2 (xong 27/09/2026):** đã đối chiếu 12 commit YER với YER-SPEC. Chị chốt 13 chỗ code và spec lệch nhau: 5 chỗ sửa spec theo code (thứ tự danh sách M-05, khoảng cách 26px của dải quy trình, tourguide chỉ chạy khi bấm mascot, dòng giữa năm ở M-06 không nêu người chấm, nhãn `Đang hoạt động` của tab Giữa năm theo MYR-09a), 8 chỗ sửa code theo spec (QLTT chấm được hồ sơ không tự đánh giá tới hết hạn QLTT, nhãn `Không đánh giá` khi hết hạn bổ sung, luồng LM2 trả về có trạng thái và hạn 24 giờ, validation của QLTT, box hết hạn nộp trễ, M-06 có dải quy trình, nhóm mục tiêu trống, popup chi tiết và nhãn tab chung với M-05). Rule có trong code mà chưa ghi đã bổ sung vào §18.4, §24, §27, §39.3, §43, §44, §47, §48; phần lỗi thời ở §5, §11, §12, §16, §21, §22, §35, §45, §46 đã dọn. Đã xóa `docs/shared/PMS_Screen_Inventory_v1.md`, quy tắc xem điểm chuyển vào §7. Business rules còn thay đổi trong lúc dựng, sẽ cập nhật tiếp.
- [x] **Góp ý E-05 (27/09/2026):** nhãn tab theo giai đoạn của kỳ, nhãn tab Mục tiêu theo việc cần làm (§18.4); ô `Chọn điểm 1-5` (§41.1); nhóm nút Lưu nháp và Gửi nổi khi cuộn (§49); bỏ câu không có kết quả giữa năm (§40.5c); thiếu mục tiêu vẫn lưu nháp, không gửi được (§5); nhân viên chỉnh sửa bản đã gửi tới hết hạn, có lịch sử chỉnh sửa (§8); thanh demo của E-05 còn bảy tình huống (§46).
- [x] **Góp ý E-05 đợt 4 (28/09/2026):** nhãn tab `Cần hoàn tất` (§18.4); khối thiếu mục tiêu đổi câu, bỏ nút riêng (§40.5a); câu thai sản (§40.5b); lịch sử chỉnh sửa theo thẻ từng lần gửi, không ghi domain nhân viên (§8.2); popup thiếu thông tin liệt kê theo khối và viền đỏ ô thiếu (§41.1); popup xác nhận gửi hai gạch đầu dòng, gửi xong cuộn tới banner (§8.1); nút tải xuống chọn PDF hoặc Excel, bỏ dòng `Chưa công bố`, domain ở ô các cấp quản lý (§42); khối quá hạn bỏ ngoặc, hai bước đánh số để nộp bổ sung, câu chữ lần 1, 3, 4, lần 4 không còn giới hạn điểm 3 (§27.1, §27.3); QLTT không đánh giá trong timeline Tự đánh giá (§2). Thêm tình huống `nv21`: thiếu mục tiêu mà hết hạn nộp bổ sung dùng khối vàng như `nv20`, đúng §27.1 (trước đó code dựng nhầm khối hồng), câu chữ nói quy trình dừng và không có điểm (§40.5a, §46). Lịch sử chỉnh sửa: điểm mục tiêu ghi rõ nhóm công việc hay phát triển, bỏ `Đã thay bằng lần gửi`, lần gửi đầu không có phần nội dung, thao tác sau khi gửi viết thành câu, lần gửi nào cũng có giờ kể cả hồ sơ chỉ gửi một lần (§8.2).
- [x] **Góp ý màn Quản lý, cụm A (30/09/2026):** thứ tự danh sách theo việc cần làm, luật ở `managerRosterRank` (§47); màu trạng thái theo tab Giữa năm, bỏ tông đỏ (§47); QLTT và LM2 xem điểm và nhận xét của cấp trên kèm domain (§7, §48); hạn đánh giá và chỉnh sửa của từng vai từ `managerEditWindow`, gồm info box QLTT trước timeline (§2, §8.3, §47, §48).
- [x] **Góp ý màn Quản lý, đợt 2 (30/09/2026):** bỏ hẳn luồng trả về, mỗi vai chỉ tự sửa trong timeline của mình (§8.3, §27.2); nhãn tab Giữa năm và Cuối năm ở M-05, M-06 dùng chung luật `cycleTabLabel` với E-05 (§18.4, MYR-09b, MYR-41); câu chữ và màu trạng thái theo tab Giữa năm, thứ tự giai đoạn Tự đánh giá, `Không đánh giá` xuống cuối, thiếu mục tiêu lúc Tự đánh giá là `Chưa tự đánh giá` (§47); `(HR system)` là chữ thường (§6); M-05 có Bộ lọc, Split View, LM2 và HOD chấm điểm trên lưới, duyệt điểm cấp trước, upload điểm, popup đánh giá toàn diện, AI Summary cạnh ô chấm điểm (§14, §47).
- [x] **Duyệt điểm hiệu chuẩn cho HOD (30/09/2026):** nút `Duyệt điểm hiệu chuẩn` ở M-05, màn `Phê duyệt điểm hiệu chuẩn` như tab Giữa năm, luật ở `calibrationState`, báo khác biệt với điểm HOD chấm tay (§9, §47). Màn HRBP tải file chưa dựng.
- [x] **Góp ý màn Quản lý, đợt 3 (30/09/2026):** M-06 gom mọi thông tin vào một khối `Lưu ý` theo luật §40.5a của màn Nhân viên, hồ sơ `Không đánh giá` dùng một khối vàng, banner có nhãn trễ hạn, bỏ box `Không có kết quả Đánh giá giữa năm` (§8.3, §28, §48); AI Summary chuyển sang cột Chức năng (§14, §47); Split View có domain nhân viên (§47); nút `Duyệt điểm hiệu chuẩn` chỉ bấm được khi còn điểm HRBP tải lên duyệt được (§9).
- [x] **Chấm điểm trên lưới của LM2, HOD (30/09/2026):** bấm ô điểm là mở popup chấm điểm và nhận xét, bấm lại để sửa, bỏ nút nhận xét riêng; lịch sử chỉnh sửa `lm2Log` / `hodLog` ghi từ mọi đường lưu; nút chức năng màu xám trừ AI Summary; ⓘ ở tiêu đề cột điểm (§47). Popup rộng 640px, có điểm Nhân viên và QLTT kèm domain, ô điểm dùng `PMSUi.rating` như màn chi tiết, hạn sửa nhấn màu bên trái, lịch sử ghi `Điểm toàn diện: x` kèm giờ.
- [x] **Cụm B màn Quản lý (30/09/2026):** M-06 đặt ô `Ý nghĩa thang điểm` dưới ô nhận xét như E-05 (§41.2b); hình thức xử lý của hồ sơ nộp bổ sung hiện với mọi cấp trong ô Đánh giá toàn diện và popup chấm trên lưới, điểm cao hơn mức tối đa 3 phải tick xác nhận khi lưu ở M-06, popup lưới, duyệt điểm cấp trước, upload, duyệt hiệu chuẩn; đánh dấu điểm vượt mức ở các cấp khác (§27.3, §48).
- [x] **Cụm C màn Quản lý (30/09/2026):** QLTT thêm mục tiêu cho nhân viên thai sản bằng nhập tay hoặc tải file, tự `Đã duyệt`, chip `QLTT thêm` ở M-06 và `Quản lý trực tiếp thêm` ở E-05, xóa được mục tiêu mình thêm; luật danh sách mục tiêu chung `reviewGoals`, `canAddGoals` (§12, §33); AI Summary bấm mới chạy ở M-06 và trợ lý viết nhận xét của QLTT, file dùng chung `assets/yer-ai.js` (§14).
- [x] **Góp ý giao diện popup và lưới (30/09/2026):** popup Upload điểm cùng khuôn tab Giữa năm, thông báo timeline lên đầu, một nút tải mẫu, bước 2 viết lại; điểm trên lưới thẳng hàng; popup chấm điểm chia cột điểm các cấp, dòng hạn mới, ô nhận xét 2 dòng; câu hình thức xử lý mới cho cấp quản lý; AI Summary tách header, điểm các cấp theo cột, lưu ý hồ sơ tách khỏi phần AI, phần AI chia nhân viên và quản lý (§14, §27.3, §47). Thêm: thẻ điểm theo thứ tự vai, domain, điểm; khối hình thức xử lý đứng trên ô chấm điểm; ô Ý nghĩa thang điểm chỉ hiện lúc đang chọn; tooltip giải thích `(HR system)` (§6, §47).
- [x] **Góp ý màn Quản lý, đợt 4 (02/10/2026):** thứ tự danh sách theo giai đoạn của kỳ (`managerStage`, `managerRosterRank`), màu hồng cho trạng thái chờ đúng vai đang xem và làm được ngay (`managerStatusTone`), sắp xếp A → Z / Z → A theo cột (§47); mục tiêu trong file nộp bổ sung và mục tiêu QLTT thêm không liên kết với tab Danh sách mục tiêu, mục tiêu QLTT thêm không sửa, không xóa (§12, §27.1, §33); khối vàng trong ô điểm chỉ khi nộp ở lần nhắc thứ 3 (`lateCapNotice`, §27.3); khối hướng dẫn thai sản của QLTT, banner `[Vai trò] đã hoàn thành đánh giá cuối năm` với điểm tự đánh giá, điểm cuối cùng và nút tải, popup `Phản hồi đã nhận` như M-04 (§48); AI Summary vừa màn hình, thẻ điểm nhỏ có domain, phần AI chỉ gạch đầu dòng nhận xét (§14); bỏ ngày bắt đầu ở tiêu đề dải quy trình E-05, M-05, M-06 (§40.3).
- [x] **Góp ý màn Quản lý, đợt 5 (02/10/2026):** cửa sổ nộp bổ sung nằm trọn trong timeline QLTT, lịch demo kéo QLTT tới 08/02/2027 và dời các bước sau 7 ngày, bỏ hạn chấm riêng của QLTT (`lmDeadline`, `lateWindowFitsLm`, §2, §6, §8.3, §27.3, §46); M-06: câu chữ gọi tên vai thay cho `Bạn`, hạn đứng cuối khối Lưu ý, banner nộp trễ như E-05, chế độ xem sau khi gửi kèm nút `Chỉnh sửa`, bỏ dòng điểm QLTT không hiển thị, lưu ý nhân viên xem gì, header nhóm và năm giá trị cốt lõi như tab Giữa năm (`PMS_CORE_VALUES` trong `yer-data.js`), popup giá trị cốt lõi như E-05, tab Giữa năm không còn khóa ô chấm của tab Cuối năm (§48); tooltip ⓘ mức điểm không bị cắt (DS §19 rule 26).
- [x] **Góp ý màn Quản lý, đợt 6 (02/10/2026):** M-06 có nhóm nút Lưu nháp / Gửi đánh giá nổi khi cuộn như E-05 (§49); cạnh trái hồng của ô nhận xét chạy liền cả toolbar và nội dung ở M-06, E-05 và showcase (COMPONENTS §15).
- [x] **Góp ý màn Quản lý, đợt 7 (02/10/2026):** rule QLTT với hồ sơ quá hạn Tự đánh giá: nhân viên chỉ nộp bổ sung một lần, nộp xong QLTT chấm ngay, chưa nộp mà còn thời gian thì QLTT chờ (khối vàng ở M-06, `lateWaiting`), hết mọi lần nhắc thì đủ mục tiêu QLTT vẫn chấm, thiếu mục tiêu thì `Không đánh giá` (§6, §27.4, §47, §48); thanh demo M-06 một hàng: dropdown tình huống chia nhóm theo vai, mốc thời gian thay thanh kéo ngày, dòng Cần xem, nút qua lại phía Nhân viên, làm lại riêng tình huống; bộ tình huống QLTT 15 ca (§44, §46).
- [x] **Góp ý màn Quản lý, đợt 8 (04/10/2026):** AI Summary ở cột Chức năng cho QLTT; Split View cao bằng màn hình, popup trong khung không rơi xuống dưới; nhãn tab Giữa năm theo ngày (`Đã hoàn tất` từ khi mở kỳ cuối năm, §18.4, MYR-09a); M-06: mascot hướng dẫn dùng chung `PMSUi.mascotGuide` với E-05 (§43), luồng Chỉnh sửa có popup xác nhận và khối đang chỉnh sửa, popup xác nhận gửi hai gạch đầu dòng, banner nộp trễ có Điểm cuối cùng và nút tải, popup thêm mục tiêu thai sản theo khuôn Tạo mục tiêu mới / Import mục tiêu của E-05 (§33), bỏ câu trước ngày mở, tooltip của tab Cuối năm hiện được (§8.3, §48); câu nộp trễ trong AI Summary (§14); cạnh hồng ô nhận xét liền mạch qua đường kẻ toolbar (COMPONENTS §15).
- [x] **Tự rà màn Quản lý theo skill `pms-self-review` (04/10/2026):** M-06 có popup thiếu thông tin gom theo khối và viền đỏ ô thiếu như E-05, gửi xong cuộn lên banner, nút `Lịch sử chỉnh sửa` trên banner cho cả ba vai (QLTT ghi `lmLog`, thẻ `.yer-ver` dùng chung trong `yer-ui.js`) (§8.2, §48); mốc giờ in đậm đủ `18:00 ngày dd/mm/yyyy` (`at18`), khối thai sản dùng cùng câu hạn với khối Lưu ý, khối chờ nộp bổ sung thành gạch đầu dòng, LM2 và HOD không còn đọc hạn của QLTT ở hồ sơ không tự đánh giá, mascot `Chờ mở bước đánh giá của [Vai]` (§8.3, §43, §48); M-05 gọi tên vai thay `Bạn` ở tooltip cột điểm, popup chấm điểm, popup Upload, ghi chú Duyệt điểm hiệu chuẩn (gạch đầu dòng), bỏ câu về cơ chế hệ thống (§9, §47).
- [x] **Rà lại màn Quản lý, đối chiếu E-05 và tab Giữa năm (04/10/2026):** M-06 có banner tình trạng Tự đánh giá khi vai chưa gửi (xanh đã gửi, xám chưa gửi / không gửi), banner sau khi gửi có ngày gửi và tiêu đề công bố như E-05; popup mục tiêu đã đánh giá hoàn thành dùng `#dlg-detail` + `openDetailFromRow` như E-05, bỏ popup rút gọn (§13.1, §13.2); thẻ Đánh giá toàn diện tối đa hai ô một hàng, nhãn `Đánh giá toàn diện của …`, tên mức nửa bậc không tràn; popup xác nhận gửi gọi tên vai, câu vượt mức tối đa trung tính (§27.3, §48). Gỡ DESIGN-SYSTEM §19 rule 27 (chưa được duyệt), quy ước câu chữ YER chuyển vào §8.3.
- [x] **Góp ý màn Quản lý, đợt 10 (04/10/2026):** tên mức một dòng, tag `Cao hơn mức tối đa` dòng riêng; nhãn `Đánh giá toàn diện của Quản lý trực tiếp` (viết đủ tên vai); các ô cạnh nhau thẳng hàng từng tầng (subgrid); chuẩn bốn ô cho thẻ Đánh giá toàn diện ở M-06 (NV, QLTT, Quản lý cấp 2, Trưởng đơn vị, cấp chưa đánh giá để `—`), bỏ khối riêng các cấp quản lý; E-05 giữ nguyên khối Nhận xét của các cấp quản lý (chỉ hiện khi có nhận xét) (§7, §41.3, §48).
- [x] **Góp ý màn Quản lý, đợt 9 (04/10/2026):** banner xám bỏ dòng phụ thừa, QLTT `tiến hành đánh giá theo quy trình`; banner của LM2, HOD nói bước gần nhất đã xong; banner hai tầng không tràn viền, liên kết Lịch sử chỉnh sửa màu xám; khối chờ nộp bổ sung `Hình thức xử lý khi nộp ở lần nhắc này`, `QLTT sẽ tiếp tục đánh giá`; câu giới hạn điểm `hoàn thành Tự đánh giá trễ hạn n ngày`, từ khóa in đậm ở mọi màn (model `lateTextHtml`, `lateMeasureHtml`), câu tick `Tôi xác nhận giữ điểm x.`, khối vàng ẩn sau khi gửi; thẻ Đánh giá toàn diện có khoảng cách giữa các ô; chip tên mức một dòng, tên mức in đậm, chữ ô chọn điểm căn trái (`yer-ui.js`, ảnh hưởng cả E-05); hồ sơ Không đánh giá vẫn hiện đủ bố cục; popup thêm mục tiêu câu chữ mới, ô chọn tập tin một hàng; popup chi tiết mục tiêu `Quản lý trực tiếp đánh giá`, bỏ đường kẻ thừa (M-06 và E-05); điểm NV và QLTT cùng hàng ở mục tiêu đã đánh giá hoàn thành (§13.1, §27.3, §33, §41.3, §48).
- [x] **Sắp lại thanh demo M-06 (04/10/2026):** nhóm theo vai rồi Trước / Trong / Sau bước của chính vai (khớp dải quy trình, có test khóa), nhóm Trong bước của QLTT chia ba nhóm con; tên tình huống một khuôn `[Ai] + [tình trạng]`, bỏ số thứ tự trong ô chọn; thêm dấu ✓ đã xem, số đã xem và nút xóa dấu; thêm tình huống `lm19` QLTT đã gửi trên hồ sơ nộp bổ sung (dữ liệu `y16.lm` ngày 05/02/2027). Mã mới: `lm01`–`lm24` (M-05 `lm25`, `lm26`), `lm2-01`–`lm2-06`, `hod01`–`hod04` (§44.1, §46).
- [x] **Quản lý cấp 2, Trưởng đơn vị chỉ xem ở M-06 (04/10/2026):** không còn nút lưu, `Chỉnh sửa`, `Lịch sử chỉnh sửa`, ô chọn điểm hay ô nhận xét cho hai vai này ở màn chi tiết; họ chấm và sửa ở danh sách M-05. Luật ở model `managerReviewState().canEditDetail`. Khối Lưu ý nói chấm ở danh sách kèm hạn; tình huống demo gộp còn `lm2-01`–`lm2-06`, `hod01`–`hod04` (§8.2, §8.3, §39.1, §46, §48).
- [x] **Thanh demo M-06 và banner xanh (04/10/2026):** bộ tình huống Quản lý viết lại theo danh sách chị đưa: mỗi tình huống một giao diện ở một ngày, nhóm theo vai và đúng tên bước trên dải quy trình, đánh số `lm01`–`lm23`, `lm2-01`–`lm2-07`, `hod01`–`hod05` (M-05: `lm24`, `lm25`, `lm2-08`, `hod06`–`hod08`), thêm đủ bốn lần nhắc khi QLTT chờ nộp bổ sung; thanh demo bỏ mốc thời gian, thêm ◀ ▶ và bộ đếm (§44.1, §46). Banner xanh hai tầng, `Lịch sử chỉnh sửa` thành liên kết sau dòng ngày gửi (§48). Khối Lưu ý của hồ sơ có LWD, ở cả M-06 và E-05, nói Nhân viên và QLTT vẫn cần hoàn thành đánh giá khi nhân viên còn làm việc (§40.5, §48).
- [x] **Góp ý màn Quản lý, đợt 11 (05/10/2026):** M-05: tên cột tối đa hai dòng (cân lại độ rộng cột ba vai, ⓘ ngay sau tên cột, bảng HOD hết cuộn ngang ở 1440); dòng bộ phận, vị trí một dòng có `...` và tooltip; thẻ điểm tham khảo trong popup chấm điểm nhỏ gọn, có dấu cảnh báo vượt mức. Cột Trạng thái luôn một dòng, chữ 11px. Quyền xem lịch sử chỉnh sửa: mỗi người chỉ xem lịch sử của chính mình (§8.2). Dữ liệu: danh sách Quản lý cấp 2, Trưởng đơn vị có đủ nộp trễ bị giới hạn điểm 3, thai sản, LWD (`e5`–`e9`, `e11`). M-06: bỏ tình huống `NV không Tự đánh giá` của Quản lý cấp 2, các tình huống `lm2-01`–`lm2-06`, `hod01`–`hod04` dùng người trong danh sách của vai; ô của chính vai đang xem hiện điểm hệ thống tự lấy (§46, §47, §48).
- [x] **Góp ý E-05 và popup Upload điểm (05/10/2026):** banner xanh E-05 dùng chung khung hai tầng với M-06 (`PMSUi.banner` trong `assets/yer-ui.js`), luôn có `Điểm cuối cùng`, `Lịch sử chỉnh sửa` thành liên kết sau dòng ngày (§21, §42). Popup `Upload điểm` của M-05 theo bố cục popup nộp bổ sung của E-05, khung bước dùng chung `.yer-flow` ở `assets/yer-ui.js`, bỏ thẻ và tên cột tô hồng (§47). Sửa lỗi trắng tab Đánh giá cuối năm của E-05 ở lần nhắc 3, 4 (gọi hàm `consequenceText` không tồn tại, có từ đợt 9), thêm test chặn.
- [x] **Bảng duyệt điểm HRBP đồng bộ danh sách chính (05/10/2026):** tag LWD, thai sản, nộp trễ dưới tên; dấu ⚠ vượt mức ở cột điểm và Điểm Upload; thêm hồ sơ `e8` (điểm tải lên 3.5, tối đa 3) cho tình huống `hod06`. Đã thử cả bốn đường ghi điểm hàng loạt đều qua popup xác nhận vượt mức (§9).
- [x] **Góp ý số 5 M-05, phương án 2 và đề xuất 3 (05/10/2026):** `Duyệt điểm QLTT/QL cấp 2` (đổi tên từ `LM1/LM2`) mở popup có sẵn danh sách nhân viên đủ điều kiện, chọn sẵn người chưa có điểm của mình; `Upload điểm` có bước `Xem trước điểm từ file` (dòng hợp lệ, dòng không đổi, dòng lỗi kèm lý do) rồi mới ghi. `Duyệt điểm hiệu chuẩn` đổi tên thành `Duyệt điểm HRBP upload` (nút và màn). Ba nút viền hồng, tooltip một câu (§9, §47).
- [x] **Rule nộp trễ mới (07/10/2026):** bỏ nộp bằng file. Quá hạn thì nhân viên bổ sung mục tiêu ở tab
  Danh sách mục tiêu (QLTT duyệt như bình thường, trong timeline QLTT), làm Tự đánh giá ngay trên màn và gửi một lần; mục tiêu gửi
  duyệt sau hạn có nhãn `Mục tiêu nộp trễ`; nhân viên trễ hạn không `Thu hồi` được mục tiêu, QLTT `Yêu cầu cập nhật` thay (M-06, M-01b).
  Bốn lần nhắc, hạn và hình thức xử lý giữ nguyên. Khối quá hạn của Nhân viên (chị chốt lại cấu trúc cùng ngày): tiêu đề có lần nhắc,
  thông tin (hạn nộp bổ sung, hình thức xử lý, nếu không nộp), rồi 2 bước viết theo dòng; bỏ ô xác nhận đã đọc; khối hết hạn và khối
  `Lưu ý` của tab Danh sách mục tiêu cùng cấu trúc gọn.
  Thêm tình huống `nv22` đến `nv24`, viết lại `nv06`, `nv12` đến `nv19`; `lm11` có mục tiêu nộp trễ chờ QLTT duyệt. Rule cũ giữ ở
  bản lưu trữ `archive/yer-nop-tre-v1/` (§5, §8.1, §8.2, §18.4, §27.1, §27.3, §27.4, §29, §40.5a, §46, §48; GOAL-SPEC GS-26b, GS-50).
- [x] **Góp ý theo ảnh 07/10/2026:** M-06 bỏ dòng mục tiêu chờ duyệt trong khối chờ nộp bổ sung, đổi câu thiếu mục tiêu, khối hết
  hạn đổi tiêu đề `Dừng quy trình đánh giá cuối năm` và chữ `hoàn thành`; điểm vượt mức tối đa là một dòng ghi chú (không viền, không
  nền) `Điểm của [vai] cao hơn mức điểm tối đa dành cho trường hợp nộp trễ ở lần nhắc thứ k` (§27.3, §27.4, §48). Tên mức điểm một màu
  xanh cho mọi mức, ô Ý nghĩa thang điểm màu xám ở mọi màn (§41.2b, §41.3). M-05: icon cảnh báo to hơn và canh giữa số; ô chọn điểm
  trong popup viền xám, đang chọn viền hồng đậm; dòng hạn chỉnh sửa chữ xám đậm; `Duyệt điểm QLTT/QL cấp 2` chỉ bấm được khi đã tick
  nhân viên trên bảng (chưa tick thì xám, không số, rê chuột thấy hướng dẫn), bấm mở một popup xác nhận kèm lưu ý vượt mức; nút khóa
  cùng một kiểu xám (§47).
- [x] **Nút Quy trình (07/10/2026, chị chọn phương án 1):** nút `Quy trình - Bước k/n` mở popover các bước ở E-05 và M-06
  (§40.3b, `PMSUi.procMenu`).
- [x] **Màu nhãn trạng thái M-05 (16/12/2026, góp ý UT E4):** hồng tới lượt vai đang xem, vàng đang chờ, xanh đã xong, xám không ai phải làm gì; cả tab Giữa năm và Split View (§47).
- [x] **Câu chữ phần trễ và thai sản (16/12/2026, góp ý UT C6, C7):** một bảng câu chữ cho cả luồng nộp trễ ở hai màn (§27.1), nhãn đỏ gồm số ngày trễ và lần nhắc, hình thức xử lý ghi đủ nguyên văn; popup nộp bổ sung cùng kiểu popup gửi thường; QLTT đánh giá nhân viên thai sản trong box trạng thái với hai bước, nói rõ nhân viên thiếu gì và QLTT hãy làm gì (§48); E-05 thai sản một tiêu đề, một dòng (§40.5b).
- [x] **Việc nhỏ sau UT (16/12/2026):** thu gọn từng phần ở E-05, M-06 (`PMSUi.collapsible`); bỏ `Cải thiện với AI`; tiêu đề M-06 giữ câu cũ; ô cần điền viền hồng đậm, cột Điểm QLTT không tô xám (§41.1); box xanh khi vai đang xem đã xong việc (`PMSYer.boxTone`); M-05 chỉ bấm đúng nút mới mở hồ sơ và tên cột dính khi cuộn (cả tab Giữa năm); nút tải chọn PDF hoặc Excel (§14, §47, §48).
- [x] **Hàng nút M-06, thai sản, tiêu đề tới lượt (16/12/2026):** hàng nút xếp theo mức quan trọng, mục để xem là chữ không khung (§40.3b); icon AI Summary hai ngôi sao ở M-05, M-06 (`PMSUi.aiIcon`); thai sản trước timeline QLTT chỉ một dòng; tới lượt vai đang xem thì tiêu đề `[Vai] cần hoàn thành đánh giá - hạn chót …` (§42).
- [x] **Box trạng thái theo hạn của vai (16/12/2026):** vai của bước đang mở đã gửi thì mọi người xem thấy xanh `… đã hoàn thành … - còn chỉnh sửa tới 18:00 ngày …` (`PMSYer.doneTitle`), qua hạn mới `Đang chờ …`; bước của vai đang xem chưa mở thì không hiện việc của vai đó; mọi box nền nhạt, viền đậm hơn, bo bốn góc; nút `Chỉnh sửa` nền hồng; Lịch sử chỉnh sửa thành icon cạnh nút tải (`PMSUi.historyBtn`); mốc gửi có giờ, hạn có 18:00 (`atText`, `dueText`, `selfSentText`) (§42).
- [x] **Một box trạng thái ở màn chi tiết (15/12/2026, góp ý UT H9):** Lưu ý gộp vào tầng dưới box; tông vàng khi chưa xong, xanh khi đã xong hoặc đã công bố (chốt 16/12/2026); bỏ Ngày làm cuối khỏi khối (đã có badge); câu nhân viên thấy gì vào cuối thẻ Đánh giá toàn diện.
- [x] **Box xanh màn chi tiết (15/12/2026, góp ý UT C3):** tiêu đề `Đang chờ [vai] (domain) đánh giá - hạn chót 18:00 ngày …` (`PMSYer.waitingTitle`), dòng phụ là việc đã xong, bỏ dòng `Tiếp theo`; M-06 hiện điểm NV, QLTT, QL cấp 2, HOD, cuối cùng; popover Tiến trình ghi `Hạn chót 18:00 ngày …` (§42, §40.3).
- [x] **Tiến trình dạng chữ (15/12/2026, góp ý UT C2 + H6):** `Tiến trình k/n` không viền, icon hành trình nhấp nháy tới khi mở; đầu cụm bên phải hàng nút ở E-05, M-06, M-05; M-05 một hàng: trái nút ghi điểm, phải Tiến trình + Tìm + Lọc + Đổi chế độ xem; ô tìm kiếm `Tìm kiếm` 160px; tạm bỏ nút Quay lại ở M-06 (§40.3b).
- [x] **Bỏ dải quy trình, nút Tiến trình đánh giá (08/10/2026):** bỏ thẻ `Quy trình và Thời gian đánh giá cuối năm 2026` ở E-05, M-05,
  M-06, chỉ giữ nút; nút đổi tên `Tiến trình đánh giá` (không ghi bước), popover `Tiến trình đánh giá cuối năm 2026` không ghi số bước;
  M-05 có thêm nút này ở cuối hàng chọn vai; component `PMSUi.steps` gỡ khỏi `yer-ui.js`; hạn chót bước từng vai (Nhân viên tới HOD)
  ghi `Hạn chót 18:00, dd/mm/yyyy`, bước Công bố kết quả chỉ ghi ngày, luật ở `PMSYer.stepDueText`; tour mascot dừng ở nút này (§40, §43).
  Sửa kèm lỗi console có từ 07/10 ở E-05 khi hàng thao tác chỉ có nút (không có `Lưu nháp`, `Gửi`).
- [x] **Góp ý popup và màn Duyệt điểm HRBP upload (08/10/2026):** mọi popup M-05 YER cùng khung đầu popup (dải tiêu đề hồng nhạt, viền
  dưới); popup duyệt điểm đổi tên `Duyệt điểm của Quản lý trực tiếp/cấp 2`, nội dung gạch đầu dòng; popup Upload bỏ câu mức lẻ 0.5 và
  `(.csv)`; màn Duyệt điểm HRBP upload: nút Duyệt điểm cùng hàng Bộ lọc, chưa tick thì xám không số, `Tải xuống` chỉ icon, cột
  `Điểm HRBP upload` (§9, §47).
- [x] **Popup xác nhận ghi điểm hàng loạt (08/10/2026):** Duyệt điểm cấp trước, Cập nhật điểm từ file, Duyệt điểm HRBP upload mỗi
  thao tác đúng một popup `Xác nhận ...`: câu dẫn `Hệ thống sẽ áp dụng điểm ... làm điểm của ...`, dòng `(m nhân viên sẽ bị ghi đè
  điểm cũ).`, khối `Lưu ý` chỉ cho điểm vượt điểm trần kèm ô tick `Xác nhận giữ x điểm`, nút `Duyệt điểm` / `Cập nhật điểm`; bỏ popup vượt mức và popup `Thay điểm bạn đã chấm?` đi riêng. Màn HRBP upload: ghi chú chữ đen hai ý MECE,
  bỏ ý không sửa được; điểm cùng hàng ngang, điểm tải lên bỏ khung giữ màu, dưới điểm chỉ ghi domain người tải (§9, §27.3, §47).
- [x] **Nhiều nhân viên vượt điểm trần, khối chờ nộp bổ sung (08/10/2026):** ô tick `Xác nhận giữ điểm của n nhân viên trên` khi
  nhiều người vượt; tình huống `hod08` (`e8`, `e10` cùng vượt) dựng bằng `acts` của tình huống để không đổi dữ liệu gốc (§9, §46);
  khối vàng chờ nộp bổ sung (M-06, Split View) và lời dẫn tourguide bỏ ý `Nhân viên chỉ được nộp bổ sung một lần...` (§27.4, §48).
- [x] **Không nộp sau 4 lần nhắc, ba trường hợp (08/10/2026):** E-05 hồ sơ dừng dùng khối `Dừng quy trình đánh giá cuối năm` (nói dừng
  trước, lý do sau), đủ mục tiêu thì thêm dòng `Tiếp theo:` QLTT vẫn đánh giá; thanh demo thành ba cặp `nv20` - `lm08` (đủ mục tiêu),
  `nv21` - `lm17` (thiếu mục tiêu), `nv25` - `lm27` mới (QLTT cũng không đánh giá); `nv20` dời sang `e13` ngày 04/02 (§27.1, §46).
- [x] **Khối hướng dẫn thai sản của QLTT (08/10/2026, câu chữ và số bước đã thay 16/12/2026, §48):** ba bước trong khung `.yer-flow` dùng chung; bước 2 `Thêm mới mục tiêu cho
  nhân viên nếu cần bằng cách Nhập từng mục tiêu hoặc Import toàn bộ theo template mẫu.` (hai cụm mở đúng thẻ popup); bỏ nút `Thêm
  mục tiêu` ở nhóm Mục tiêu công việc và Mục tiêu phát triển (§33, §48).
- [x] **Bộ trạng thái mới (08/10/2026):** trạng thái đổi theo timeline (`[Vai] đã đánh giá` trong timeline của vai, tooltip hạn chỉnh
  sửa; timeline vai sau mở mới `Chờ [vai sau] đánh giá`), `Chờ NV nộp bổ sung`, `Không cần tự đánh giá`, `Dừng đánh giá`, `Chờ công bố
  kết quả`; luật ở `PMSYer.status` + `cyclePhase` (§47). Thanh demo M-05 có dòng
  đếm trạng thái ở ngày đang chọn (§44). Bộ lọc không hiện số 0.
- [x] **Nhãn Không đánh giá, câu Lưu ý M-06 (08/10/2026):** trạng thái `Dừng đánh giá` đổi thành `Không đánh giá` ở cột Trạng thái của
  lưới M-05 và dòng đếm trạng thái của thanh demo (cùng nhãn ở `PMSYer.status`), tên tình huống demo đổi theo; khối vàng `Dừng quy trình
  đánh giá cuối năm` giữ nguyên (§47). Lưu ý cuối khối Đánh giá toàn diện của M-06: `Kết quả cuối sẽ hiển thị với nhân viên sau khi
  hoàn tất quy trình.` (§48).
  Sửa kèm: nút `Đặt lại tất cả` của thanh demo đặt lại ngày mặc định, hết lỗi console khi phiên về rỗng (`yer-demo.js`).
- [x] **Nút Tiến trình đánh giá, đợt 2 (08/10/2026):** nút màu xám như Bộ lọc, Split View ở cả E-05, M-05, M-06; M-05 chuyển nút xuống
  hàng Bộ lọc, Split View; popover rộng vừa nội dung, hết khoảng trống giữa tên bước và hạn (§40.3b).
- [x] **Màn HRBP Quản lý hiệu quả công việc (13/10/2026):** H-08 quản lý danh sách nhân viên theo Chu kỳ và Phạm vi: Thiết lập mục tiêu, Đánh giá giữa năm, Đánh giá cuối năm. Hai kỳ đánh giá hỗ trợ tải điểm HOD bằng tệp Excel, xem điểm HRBP upload và điểm HOD độc lập, theo dõi trạng thái duyệt, xem chi tiết và tải PDF/Excel. HRBP mở màn hình nhân viên hoặc quản lý thật ở tab mới dưới chế độ chỉ xem để hỗ trợ thao tác. Hồ sơ nộp trễ có nhãn và hình thức xử lý; chỉ điểm vượt mức của hồ sơ nộp ở lần nhắc thứ 3 sinh cảnh báo và yêu cầu xác nhận (§9, §27.3).
- [x] **Rà nội dung Banner và Box gửi sếp duyệt (18/10/2026):** banner Nhân viên ghi hạn chỉnh sửa đủ `18:00 ngày`; dòng `Tiếp theo:`
  có ở mọi banner Nhân viên (đúng hạn và nộp bổ sung), đi theo từng bước tới khi công bố, luật ở `PMSYer.nextStep` (§42); bước 1 của
  khối quá hạn là `Bổ sung mục tiêu nếu còn thiếu…` khi đã đủ mục tiêu (§27.1); một câu hình thức xử lý cho mọi hồ sơ hết 4 lần nhắc
  (§27.1); thai sản qua hạn Tự đánh giá mà chưa
  làm chỉ có khối Lưu ý với `Tiếp theo:` (§40.5b), tình huống mới `nv26` - `lm28`, `y2` bỏ bản tự đánh giá tự nguyện (§46). Thai sản
  mà QLTT cũng không đánh giá thì dừng quy trình như F3, không có hình thức xử lý (§40.5b); hồ sơ không tự đánh giá đã công bố vẫn có
  banner Đã công bố (§42). Box Lưu ý của QLTT báo Nhân viên còn thiếu loại mục tiêu nào trong thời gian Tự đánh giá (§48, 19/10/2026).
- [x] **Tab Danh sách mục tiêu của E-05 (23/10/2026):** nhãn tab một mẫu chung `Cần thiết lập mục tiêu` cho mọi trường hợp thiếu
  mục tiêu (§18.4); tình huống `nv02` dựng tab từ mục tiêu của hồ sơ thay cho bản tĩnh, giữ `Thu hồi` và khối Lưu ý gốc
  (`goalsFromData`, `PMSYer.goalTabFromData`, §27.1). Các tình huống khác chưa đổi.
- [x] **Chỉnh sau UT, A1: bỏ tự đồng bộ điểm (15/12/2026):** cấp quản lý không đánh giá thì ô điểm chỉ để `—`, không
  tag (bỏ cả tag `Không có điểm HOD`), bỏ nhãn `(HR system)` ở mọi màn; QL cấp 2, HOD vẫn tự chấm khi cấp trước trống; popup Duyệt điểm cấp trước tách người
  cấp trước không chấm; QLTT cũng là QL cấp 2 thì điểm được điền sẵn vào cột QL cấp 2 khi bắt đầu timeline QL cấp 2, báo ở popup gửi
  (§6). Ba popup ghi điểm hàng loạt gom lưu ý vào một khối dạng bảng; bỏ mọi ô tick xác nhận giữ điểm vượt mức (cả popup chấm
  từng người M-05 và popup gửi M-06); dấu cảnh báo vượt mức chuyển từ ô điểm
  sang cạnh tag nộp trễ (nay là `Nộp trễ n ngày`, 15/12/2026) ở cột Nhân viên (§9, §27.3).
- [x] **Chỉnh sau UT, A2: HRBP đổi người đánh giá trong kỳ (15/12/2026):** người mới thấy và ghi đè kết quả người cũ; M-05 ghi
  `(domain cũ)` dưới điểm, M-06 banner ghi `bởi Quản lý trước (domain)`, lịch sử ghi người lưu (`by`); `Y.scorer`,
  `Y.prevPicScorer`, `picChanges` (§13.3). Tình huống mới `lm30`, `lm2-09`, `hod09` (hồ sơ `y18`, `y19`, `y20`). Noti đổi PIC làm sau.
- [x] **Thanh demo sắp lại (15/12/2026):** một ô chọn tình huống chung cho E-05, M-05, M-06, nhóm theo vai rồi theo mốc, ◀ ▶ đi cả
  danh sách và tự đổi màn (§44.1). Domain người đánh giá ghi trong ngoặc đơn ở thẻ Đánh giá toàn diện, E-05 và popup M-05 (§48).
- [x] **Chỉnh sau UT, B1: thuật ngữ (15/12/2026):** QLTT, QL cấp 2, HOD, Ngày làm cuối, Đổi chế độ xem, NV báo cáo trực tiếp /
  gián tiếp trên mọi tab của E-05, M-05, M-06 (tiếng Việt); thanh demo giữ chữ cũ (§19.1). Tình huống
  mới `lm29`, `lm2-08` (hồ sơ `y17`); sửa `lm26`, `lm2-04`, `lm2-06`, `lm2-07`, `hod04`, `hod07`.
- [x] **Góp ý E-05 đợt 3 (28/09/2026):** màn quá hạn giữ bố cục thường, các ô khóa, khối thông báo lần nhắc đang mở rồi xác nhận mới mở popup nộp bổ sung; hạn chấm QLTT riêng cho hồ sơ nộp bổ sung (3 ngày làm việc từ ngày nộp); banner nộp trễ một nhãn và dòng hình thức xử lý, không có lịch sử chỉnh sửa; ô QLTT có `Điểm toàn diện: - Chưa công bố`; bớt viền khối cuối trang; 16 tình huống Nhân viên, bỏ nhóm `Hồ sơ khác` (§6, §8.2, §27.1, §27.3, §40.5a, §42, §44.1, §46).
- [x] **Góp ý E-05 đợt 2 (27/09/2026):** bốn lần nhắc nộp bổ sung, đếm ngày làm việc, xác nhận đã đọc, khối nộp trễ sau khi gửi (§27.3); nhân viên đọc nhận xét Quản lý cấp 2 và Trưởng đơn vị (§7); tab `Danh sách mục tiêu` và nhãn xanh (§18.4); câu chữ cảnh báo thiếu mục tiêu, lưu nháp, thai sản, chỉnh sửa (§5, §8.1, §40.5); lịch sử chỉnh sửa theo lần gửi (§8.2); 11 tình huống Nhân viên và ghi chú `Hồ sơ khác` (§44.1, §46).
- [x] **Giai đoạn 3 (xong 27/09/2026):** tokens gộp vào `assets/tokens.css`, mọi màn nạp file này và chỉ giữ biến bố cục riêng; `assets/tokens.test.js` chặn khai lại token, tên biến riêng, icon không có trong Boxicons 2.1.4 và middot. Quyết định chung ghi ở `DESIGN-SYSTEM.md` §2, §19 rule 1, 6, 20, 24, 25. Các màu hồng, cam, xanh tự chế trong `yer-ui.js`, `yer-employee.js`, `yer-manager-detail.js` quy về token. Trang demo mascot và thanh demo `yer-demo.js` nằm ngoài phạm vi DS.
