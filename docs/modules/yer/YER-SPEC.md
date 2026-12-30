# YER SPEC — Đánh giá cuối năm (Year-End Review) 2026

> Chốt ngày 02/09/2026 sau 4 vòng làm rõ với HR. Mọi màn hình YER phải bám file này.
> Design system: `DESIGN-SYSTEM.md`. Dữ liệu dùng chung: `assets/employees-data.js` (KHÔNG sửa) + `assets/yer-data.js` (thêm mới).

---

## 1. Vai trò

| Mã | Vai trò | Phạm vi |
|---|---|---|
| NV | Nhân viên | Hồ sơ của chính mình |
| LM | Quản lý trực tiếp | Nhân viên báo cáo trực tiếp |
| LM2 | Quản lý cấp 2 | Nhân viên của các LM dưới quyền |
| HOD | Trưởng đơn vị | Toàn bộ đơn vị |
| HRBP | HR Business Partner | Đơn vị được phân công - read-only + upload hộ HOD |
| L&OD | Learning & OD | Toàn công ty - read-only + publish |
| TR | Total Reward | Danh sách NV + overall rating các cấp - upload điểm CEO |
| HRD | HR Director | Duyệt điểm final (dùng chung màn TR, khác quyền) |

Một người có thể kiêm nhiều vai trò (LM + LM2 + HOD). UI gộp một màn danh sách, phân tab theo vai trò thực có.

## 2. Luồng và timeline

| Bước | Ai | Thời gian (demo) |
|---|---|---|
| Cut-off đổi Quản lý | HR masterlist | 31/12/2026 |
| Tự đánh giá | NV | 05/01 - 18/01/2027 |
| LM đánh giá chi tiết | LM | 19/01 - 08/02/2027 |
| LM2 đánh giá | LM2 | 09/02 - 22/02/2027 |
| HOD đánh giá | HOD | 23/02 - 08/03/2027 |
| Upload điểm CEO | TR | 09/03 - 22/03/2027 |
| Duyệt điểm final | HRD | 23/03 - 05/04/2027 |
| Publish | L&OD | 06/04/2027 (không dựng UI đợt này) |

**Cửa sổ nộp bổ sung nằm trọn trong timeline QLTT** (chốt 02/10/2026, theo ENH-E02 "Thời gian submit cho NV trễ là trong
timeline của LM"): hạn lần nhắc thứ tư (§27.3) không được muộn hơn hạn QLTT. Giữ bốn lần nhắc, mỗi lần 3 ngày làm việc
(hết 03/02/2027), nên lịch demo kéo timeline QLTT tới 08/02/2027 và dời các bước sau 7 ngày. Model kiểm bằng
`PMSYer.lateWindowFitsLm()`, test chặn lịch sai. Lịch thật do HR cấu hình cũng phải giữ điều kiện này.

Employee Response mở khi LM submit, đóng khi publish. Chạy song song bước LM2/HOD.
Calibration diễn ra offline, không dựng UI.

**Quản lý trực tiếp chờ đúng timeline của mình** (chốt 28/09/2026). Trong timeline Tự đánh giá, Quản lý trực
tiếp **không đánh giá được** cho nhân viên, kể cả khi nhân viên đã gửi sớm. QLTT phải chờ tới ngày bắt đầu bước
của mình (19/01/2027 theo lịch demo). Model đã chặn đúng như vậy: `managerReviewState('lm')` chỉ mở khi
`stepState('lm')` đã tới. Trước bước QLTT, box M-06 chỉ nói tình trạng của nhân viên, lịch các bước xem ở Tiến trình (§42, chị chốt 16/12/2026; luật quyền §8.3,
dựng ngày 30/09/2026).

## 3. Nội dung đánh giá

3 nhóm mục tiêu, giống MYR:
- **Mục tiêu công việc** (what) - `bx-target-lock`
- **Mục tiêu phát triển** (dev) - `bx-line-chart`
- **Mục tiêu hành vi** (how) - 5 giá trị cốt lõi - `bx-heart`

Mỗi bên (NV, LM) nhập: điểm từng mục tiêu + 3 ô nhận xét theo nhóm + điểm toàn diện + nhận xét toàn diện.
KHÔNG có ô nhận xét cho từng mục tiêu riêng lẻ.

LM2/HOD chỉ chấm **điểm toàn diện** + comment tùy chọn. Xem được chi tiết đánh giá của NV và LM để tham khảo.

## 4. Thang điểm

Điểm từng mục tiêu: **số nguyên 1-5**.
Điểm toàn diện (mọi cấp) và final rating: **1-5, bước 0.5**.

| Điểm | Tiếng Việt | English |
|---|---|---|
| 1 | Không đạt yêu cầu | Does Not Meet Expectations |
| 2 | Hoàn thành một phần | Partially Meet Expectations |
| 3 | Hoàn thành kỳ vọng | Meet Expectations |
| 4 | Hoàn thành trên mức kỳ vọng | Exceed Expectations |
| 5 | Hoàn thành vượt xa kỳ vọng | Exceptionally Exceed Expectations |

Mức .5 = vượt trên mức liền trước nhưng chưa đạt trọn vẹn mức kế tiếp. Không tạo định nghĩa riêng.

**UI chọn điểm** - nút chọn giữ kích thước ô trong lưới (khoảng 60px), bảng chọn mở ra hiển thị **toàn bộ thang điểm kèm tên mức, không phải cuộn**.

| | Điểm từng mục tiêu | Điểm toàn diện |
|---|---|---|
| Thang | 1-5 số nguyên, 5 dòng | 1-5 bước 0.5, 9 dòng |
| Chú thích thang điểm trên đầu bảng chọn | Không | Có |
| Định nghĩa mức | Không hiển thị | Hiện **sau khi chọn điểm**, dạng ô ngay dưới ô chọn |
| Sau khi gửi | Chỉ số và tên mức, không ⓘ | Ô định nghĩa biến mất, còn số, tên mức và ⓘ |

## 5. Điều kiện tham gia

- Onboard **trước 01/10/2026**. NV onboard sau ngày này ẩn hẳn khỏi danh sách YER của Quản lý,
  và **tab Đánh giá cuối năm trên màn của chính họ bị khóa** — nhãn tab là `Ngoài kỳ đánh giá`,
  bấm vào không mở được, đang đứng ở tab đó thì bị đưa về tab Mục tiêu.
  Màn hình suy điều này từ `status(p).key === 'out'`, không tự kiểm tra lại ngày onboard.
- Có tối thiểu **1 mục tiêu công việc** và **1 mục tiêu phát triển** đã được duyệt.
- Thiếu goal (chốt lại 27/09/2026): còn hạn tự đánh giá thì nhân viên **vẫn nhập và lưu nháp** Tự đánh giá,
  chỉ **không gửi được** cho tới khi đủ mục tiêu đã duyệt. Lưu nháp thì hiện dialog tiêu đề `Lưu nháp thành công`,
  một dòng hướng dẫn `Bạn còn thiếu [loại mục tiêu], hãy thiết lập và gửi QLTT duyệt để tiếp
  tục hoàn thành Tự đánh giá.`, không nhắc hạn. Luật nằm ở `PMSYer.selfAssessmentState(p)` (`canSubmit`, `submitBlock: 'missing-goal'`).
  KHÔNG upload được điểm CEO. Vẫn tính vào mẫu số tỷ lệ hoàn thành.
  Quá hạn thì nhân viên vẫn bổ sung mục tiêu và nộp bổ sung Tự đánh giá trên màn (§27.1); chỉ gắn **Dừng quy trình** khi hết
  hạn QLTT mà vẫn thiếu mục tiêu đã duyệt (§27.4).
- NV đã nghỉ việc: ẩn khỏi danh sách của Quản lý. Không có bộ lọc để hiện lại (§47).
- NV sắp nghỉ: hiện badge ngày làm việc cuối cùng ở hai chỗ, với câu chữ khác nhau vì
  chỗ rộng hẹp khác nhau:

  | Chỗ | Câu chữ |
  |---|---|
  | Màn Nhân viên, **ngay dưới box thông tin nhân viên** ở header (`.emp-col`) | `Ngày làm việc cuối cùng: dd/mm/yyyy` |
  | Dòng danh sách của Quản lý | `LWD: dd/mm/yyyy`, tooltip `Ngày làm việc cuối cùng` |

  Trên màn Nhân viên **không mở ngoặc `(LWD)`**: tiếng Việt đã nói đủ nghĩa, thêm viết tắt
  là lặp. Badge nằm ở header chứ không nằm trong tab, vì đây là thông tin nhân thân chứ
  không thuộc kỳ đánh giá. Badge và box thông tin **rộng bằng nhau** (`.emp-col` dùng
  `align-items:stretch`) để hai khối thẳng lề cả hai bên.

  Ô này dùng chung cho mọi badge nhân thân (`.emp-badge`), xếp dọc theo thứ tự khai báo.
  Sắp nghỉ việc dùng tông đỏ `--err`; nghỉ thai sản (§12) dùng tông hồng `--brand`.
  Hai việc khác hẳn nhau nên không dùng chung một màu. Badge chỉ để nhận diện: **nhân viên vẫn tự đánh giá theo hạn
  chung, không phải làm sớm**, và màn hình không dựng khối giục nào. Qua ngày hiệu lực
  mà chưa chấm thì hồ sơ ẩn luôn.
- Không tính NV đã nghỉ việc vào tỷ lệ hoàn thành.

## 6. Quá deadline: không tự đồng bộ điểm

Chốt lại 15/12/2026 (sau UT), thay toàn bộ quy định đồng bộ điểm cũ và nhãn `(HR system)`.

- **Không tự đồng bộ điểm** khi quá hạn. QLTT, QL cấp 2 hay HOD không đánh giá trong timeline của mình thì cột điểm của cấp đó
  **để trống** (`—`), không kèm nhãn. Không còn nhãn `(HR system)` ở mọi màn (M-05, M-06, E-05, AI Summary).
- Hồ sơ vẫn đi tiếp miễn là **NV hoặc QLTT có đánh giá**. Cả hai không có thì `Dừng quy trình` (xem dưới). **Điểm cuối cùng do HR
  upload** (điểm CEO duyệt), không suy từ các cột quản lý.
- M-05, M-06: ô điểm của cấp không chấm **chỉ để `—`, không kèm tag hay nhãn nào** (chị chốt 15/12/2026: tag làm rối UI). Bỏ cả
  tag `Không có điểm HOD` (08/10/2026).
- Cấp trước trống thì QL cấp 2, HOD **vẫn tự chấm được** (`managerReviewState`: hồ sơ có điểm NV hoặc QLTT).
- **Đồng thuận điểm cấp trước** (§47): tick được cả dòng cấp trước trống. Người đó nằm ở vùng `Chưa áp dụng được` của
  popup (§9, 3 vùng chị duyệt 21/12/2026): `[cấp trước] chưa có điểm cho nhân viên này. Bạn cần tự chọn điểm trên danh sách.` rồi tên, mỗi người một dòng. Mọi người đã
  tick đều trống thì popup tiêu đề `Không thể đồng thuận điểm của [cấp trước]`, chỉ có nút `Đóng`.
- **Ngoại lệ: QLTT và QL cấp 2 là một người** (`profile.sameLm2`, so domain `emp.mgr` và `emp.mgr2`). **Khi bắt đầu timeline
  QL cấp 2**, điểm toàn diện QLTT đã gửi được **điền sẵn vào cột QL cấp 2** (chỉ điểm, không nhận xét, **không nhãn**, không vào
  lịch sử; `lm2.copied`); trạng thái thành `QL cấp 2 đã đánh giá`. Người đó sửa được ở vai QL cấp 2 trong timeline QL cấp 2. Báo
  trước **chỉ ở popup xác nhận gửi và gửi lại** của QLTT (không ghi ở khối Lưu ý), **một đoạn riêng** dưới hai gạch đầu dòng, có icon ⓘ
  và tiêu đề in đậm nói với chính người bấm (chị duyệt 21/12/2026): tiêu đề `Bạn cũng là QL cấp 2 của nhân viên này`, nội dung `Sau hạn chót
  của QLTT, điểm toàn diện bạn gửi ở bước này cũng được dùng làm điểm của bạn ở vai trò QL cấp 2. Đến bước QL cấp 2, bạn có thể giữ nguyên
  hoặc sửa điểm này.` Trong popup, lần nhắc đầu ghi đủ `Quản lý trực tiếp`, các lần sau `QLTT` (`PMSUi.abbrLmAfterFirst`). **Không ghi ngày giờ** trong đoạn này: popup đã có hạn sửa của QLTT, thêm mốc thứ hai dễ rối; hạn bước QL cấp 2
  hiện ở box trạng thái và Tiến trình khi tới bước đó. QL cấp 2 trùng HOD thì **không** điền. Tình huống
  demo: `lm29`, `lm2-08` (`y17`).
- E-05: QLTT quá hạn không đánh giá thì ô nhận xét của Quản lý ghi `Quản lý không gửi nhận xét trong kỳ này`, ô toàn diện ghi
  `Quản lý không gửi đánh giá trong kỳ này`.
- NV không tự đánh giá nhưng đủ goal: LM vẫn đánh giá bình thường **tới hết hạn QLTT**, cột điểm NV để trống.
  Hết hạn QLTT mà vẫn không có điểm nào (không tự đánh giá, QLTT không chấm) thì hồ sơ mới thành `Dừng quy trình`. Chốt lại 02/10/2026: **trong thời gian nộp bổ sung** (§27.1) QLTT phải chờ
  nhân viên nộp, chưa chấm được; nhân viên nộp là QLTT chấm được ngay; hết mọi lần nhắc mà không nộp thì QLTT mới chấm hồ
  sơ không tự đánh giá này, tới hết hạn QLTT (rule nộp trễ ở §27.4).
- Hồ sơ nộp bổ sung dùng chung hạn QLTT (`lmDeadline()`, §27.3, chốt lại 02/10/2026).

## 7. Quyền xem

| Dữ liệu | NV trước publish | NV sau publish | LM | LM2/HOD | HRBP/L&OD | TR/HRD |
|---|---|---|---|---|---|---|
| Tự đánh giá | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |
| Điểm từng mục tiêu của LM | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |
| 3 nhận xét nhóm + nhận xét toàn diện của LM | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |
| **Điểm toàn diện của LM** | ✗ | ✗ (vĩnh viễn) | ✓ | ✓ | ✓ | ✓ |
| Điểm LM2/HOD | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ |
| Comment LM2/HOD | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |
| Final rating | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ |

Với NV, **không render dòng điểm toàn diện của Quản lý** ở bất kỳ thời điểm nào; chỉ
hiển thị nhận xét toàn diện của Quản lý khi đã có dữ liệu. Hai cột nhận xét Nhân viên và
Quản lý phải thẳng hàng dù cột Quản lý không có dòng điểm.
HRBP chỉ thấy đơn vị mình phụ trách; L&OD thấy toàn công ty.

**Final rating của kỳ cuối năm** là điểm CEO do Total Reward tải lên và HR Director duyệt,
không phải điểm của cấp quản lý cao nhất như kỳ giữa năm (xem `MYR-SPEC.md` MYR-07).

Bảng trên thay quy tắc xem điểm của `PMS_Screen_Inventory_v1.md` (06/2026, đã xóa 27/09/2026).
Ba chỗ bản cũ nói khác và bảng này thắng: nhân viên thấy nhận xét toàn diện của Quản lý
ngay khi Quản lý gửi (bản cũ: chỉ sau công bố); nhân viên không bao giờ thấy điểm toàn diện
của Quản lý, kể cả sau công bố (bản cũ: thấy sau công bố); Quản lý trực tiếp thấy điểm của
Quản lý cấp 2 và Trưởng đơn vị (bản cũ: chỉ thấy cấp dưới mình).

Chốt lại ngày 27/09/2026: nhân viên **đọc được nhận xét** của Quản lý cấp 2 và Trưởng đơn vị ngay khi
hai cấp này lưu nhận xét, nhưng **không bao giờ thấy điểm** của hai cấp này. Màn Nhân viên thêm khối
`Nhận xét của các cấp quản lý` ở cuối trang, dưới khối Đánh giá toàn diện; mỗi cấp một ô chỉ xem, cấp nào
không có nhận xét thì không có ô, không cấp nào có thì không dựng khối (`upperCommentsCard`). Tiêu đề ô ghi kèm
domain của cấp đó (§42). Điểm QLTT điền sẵn vào cột QL cấp 2 (cùng người, §6) không có nhận xét nên không tạo ô. Tình huống demo: `nv11`.

Chị chốt lại ngày 04/10/2026: **E-05 giữ nguyên như trên**, không dựng sẵn ô trống cho Quản lý cấp 2 và Trưởng đơn vị như thẻ
bốn ô của màn Quản lý (§48), vì nhân viên không được xem điểm của hai cấp này: chỉ khi cấp đó để lại nhận xét thì mới có ô, khối
chỉ có một ô thì ô chiếm cả hàng. Màn Quản lý gộp các cấp vào thẻ Đánh giá toàn diện bốn ô kèm cả điểm (§48).

## 8. Chỉnh sửa sau khi gửi

Chốt ngày 27/09/2026, thay rule cũ "Nhân viên không thu hồi Self Assessment".

### 8.1 Nhân viên

- Nhân viên **chỉnh sửa được bản Tự đánh giá đã gửi tới hết hạn tự đánh giá** (`step('self').to`).
  Hết hạn thì chỉ xem.
- Không áp cho **bản nộp bổ sung** (gửi sau hạn, §27.1): chỉ gửi một lần, không mở lại.
- Trạng thái lấy từ `PMSYer.selfAssessmentState(p).mode`, màn chỉ render:

  | mode | Khi nào | Màn Nhân viên |
  |---|---|---|
  | `draft` | chưa gửi, còn hạn | form nhập, `Lưu nháp` + `Gửi tự đánh giá` |
  | `submitted` | đã gửi, còn hạn | box xanh `Bạn đã hoàn thành Tự đánh giá`, dòng dưới `Có thể chỉnh sửa tới 18:00 ngày dd/mm/yyyy`, nút `Chỉnh sửa`, icon Lịch sử chỉnh sửa, nút tải xuống (§42) |
  | `editing` | đã gửi rồi bấm `Chỉnh sửa`, còn hạn | khối `Bạn đang chỉnh sửa Tự đánh giá đã gửi` + nút `Hủy chỉnh sửa`, form nhập, `Lưu nháp` + `Gửi lại tự đánh giá` |
  | `locked` | đã gửi, hết hạn (gồm bản nộp bổ sung) | box xanh `Đang chờ [vai] (domain) đánh giá - hạn chót …`, không còn nút `Chỉnh sửa`; icon Lịch sử chỉnh sửa (trừ bản nộp bổ sung), nút tải xuống (§42) |
  | `late` | chưa gửi, quá hạn, còn trong bốn lần nhắc (chốt 07/10/2026) | khối quá hạn (§27.1); nhập, lưu nháp ngay, gửi một lần |
  | `closed` | chưa gửi, hết hạn và hết các lần nhắc | Dừng quy trình hoặc QLTT chấm không có điểm nhân viên (§27.4) |

- **Trạng thái khi mở lại là `Đang chỉnh sửa`, và bản đã gửi vẫn được giữ.** Bấm `Chỉnh sửa` không
  xóa bản đã gửi: bản đó vẫn là bản chính thức (Quản lý vẫn thấy, hồ sơ vẫn `NV đã tự đánh giá`)
  cho tới khi nhân viên bấm `Gửi lại`. Quá hạn mà chưa gửi lại thì hệ thống dùng bản đã gửi, bản sửa dở
  bị bỏ. **Chỉ đúng khi mục tiêu không đổi**: thu hồi mục tiêu hoặc có mục tiêu mới được duyệt thì bản đã gửi hết hiệu lực (§8.4). Chọn cách này để nhân viên không bao giờ rơi vào `Không tự đánh giá` chỉ vì mở ra sửa mà quên gửi.
  Vì vậy nút đặt tên `Chỉnh sửa`, không dùng chữ `Thu hồi`.
- Trong lúc chỉnh sửa, nhân viên sửa được điểm và nhận xét của mọi nhóm và phần toàn diện, và **thêm
  mục tiêu mới** ở tab Mục tiêu (gửi Quản lý trực tiếp duyệt, §29). Mục tiêu được duyệt thì vào bảng
  đánh giá và hồ sơ về `Chưa tự đánh giá` để nhân viên đánh giá mục tiêu mới rồi gửi lại (§8.4).
- `Hủy chỉnh sửa` không lưu các thay đổi vừa sửa, quay về `submitted`. Nút nằm **trong hàng nút** trước `Lưu nháp` (C5, chị chốt 15/12/2026),
  bấm có popup `Hủy chỉnh sửa?`: `Các thay đổi vừa sửa sẽ không được lưu. Bản đã gửi lúc hh:mm ngày dd/mm/yyyy vẫn được ghi nhận.`
  (M-06 cùng câu, `ngày dd/mm/yyyy`). Không dùng chữ `bỏ` trong popup này (chị góp ý 16/12/2026).
- **Từ dùng chung `Gửi lại`** (chị duyệt 16/12/2026): E-05 và M-06 cùng gọi việc gửi bản đã sửa là `gửi lại`, không dùng
  `Lưu thay đổi` (dễ lẫn với `Lưu nháp`, và bản mới đi tới các cấp khác nên là gửi). Nút E-05 `Gửi lại tự đánh giá`, M-06 `Gửi lại đánh giá`.
- **Noti** (chị chốt 15/12/2026): trong timeline Tự đánh giá, QL **không** nhận noti mỗi lần nhân viên gửi hay gửi lại; chỉ có noti tổng
  hợp tiến độ hoàn thành Tự đánh giá cho Quản lý (ai đã làm, ai chưa), tính theo **trạng thái tại lúc gửi email** (chị chốt 30/12/2026,
  thay cách tính theo lượt gửi đầu tiên): bản đã gửi mà hết hiệu lực (§8.4) thì tính là chưa tự đánh giá (nằm ở danh sách `Chưa hoàn thành` của email).
  Rule §8.4 **không thêm noti mới, không đổi nội dung email nào** (chị chốt 30/12/2026): khi QLTT duyệt mục tiêu mới, nhân viên nhận noti
  mục tiêu được duyệt như hiện tại; nhân viên cần gửi lại được nhắc bằng đúng noti nhắc trước hạn và noti nộp trễ đang có.
- Khối `Đang chỉnh sửa` (viết lại 15/12/2026, góp ý UT C5): tiêu đề `Bạn đang chỉnh sửa Tự đánh giá - gửi lại trước **18:00 ngày
  dd/mm/yyyy**`; hai dòng: `QLTT đang thấy bản đã gửi lúc hh:mm ngày dd/mm/yyyy cho tới khi bạn gửi lại.` và `Muốn thêm mục tiêu: tạo
  và gửi QLTT duyệt tại tab Danh sách mục tiêu.` Bỏ `Phạm vi chỉnh sửa`. Mốc `lúc hh:mm` lấy lần gửi gần nhất trong lịch sử (`sentAtText`).
- Dialog xác nhận:
  - Bấm `Chỉnh sửa` (chị chốt 15/12/2026, C5; câu chữ chị duyệt 16/12/2026): tiêu đề là thông tin `Chỉnh sửa Tự đánh giá đã gửi`
    (không phải câu hỏi), ba gạch, mỗi gạch một việc, chữ `gửi lại` chỉ một lần: `Bạn có thể chỉnh sửa tới **18:00 ngày
    dd/mm/yyyy**.`, `Trong lúc sửa, QLTT vẫn thấy bản đã gửi lúc hh:mm ngày dd/mm/yyyy.`, `Khi bạn gửi lại, QLTT không nhận thông
    báo, chỉ thấy bản mới khi mở hồ sơ của bạn.` Nút `Hủy` (bỏ `Để sau`) và `Chỉnh sửa`.
  - M-06, QLTT sửa đánh giá đã gửi: cùng kiểu: popup `Chỉnh sửa đánh giá cuối năm đã gửi` (`QLTT có thể chỉnh sửa tới …`, `Trong
    lúc sửa, các cấp quản lý khác vẫn thấy bản đã gửi ngày … cho tới khi QLTT gửi lại.`); khối `QLTT đang chỉnh sửa đánh giá - gửi
    lại trước …` với dòng `Các cấp quản lý khác đang thấy bản đã gửi ngày … cho tới khi QLTT gửi lại.`; `Hủy chỉnh sửa` trong hàng
    nút; nút gửi `Gửi lại đánh giá`, popup `Xác nhận gửi lại đánh giá cho nhân viên`, toast `Đã gửi lại đánh giá`.
  - Gửi lần đầu (chốt 28/09/2026): tiêu đề `Xác nhận gửi Tự đánh giá cuối năm`, hai gạch đầu dòng
    `Bản Tự đánh giá sẽ được chuyển tới Quản lý trực tiếp.` và `Bạn có thể chỉnh sửa tới **18:00 ngày dd/mm/yyyy**.`
    (ngày in đậm). Nút `Kiểm tra lại` và `Gửi tự đánh giá`.
  - Gửi lại: tiêu đề `Xác nhận gửi lại Tự đánh giá cuối năm`, hai gạch đầu dòng `Bản Tự đánh giá này sẽ thay bản đã
    gửi ngày dd/mm/yyyy.` và câu hạn chỉnh sửa như trên.
  - Gửi xong (lần đầu hay gửi lại) thì màn **tự cuộn tới banner xanh** `Đã hoàn thành` ở đầu tab.

### 8.2 Lịch sử chỉnh sửa

- Mỗi thao tác ghi một dòng vào `acts.selfLog.items` (seed dùng `selfLog`): `submit`, `reopen`, `cancel`,
  `resubmit`. Model thêm hai dòng suy ra: `submit` khi hồ sơ đã gửi mà chưa có lịch sử, và
  `expired` khi hết hạn lúc đang chỉnh sửa (`Hệ thống giữ bản gửi ngày dd/mm/yyyy`).
- **Khối dùng chung cho bốn vai** (góp ý UT H1, chị chốt 16/12/2026, thay các thẻ của 28/09/2026 và 04/10/2026): `PMSUi.historyHtml(who, p)`, luật so sánh ở `PMSYer.historyVersions`,
  `historyRows`. Dùng ở popup của Nhân viên (E-05), QLTT (M-06) và trong popup nhận xét của QL cấp 2, HOD (M-05).
  - Mỗi lần gửi / lưu là một khối **thu gọn, mở rộng được**, mới nhất ở trên và mở sẵn, các lần cũ thu gọn; không có nút mở rộng tất cả (chị bỏ 16/12/2026). Lần không có thay đổi thì không có mũi tên. Các lần ngăn nhau bằng
    đường kẻ, không đóng khung, không có ô xanh tóm tắt.
  - Dòng tiêu đề: `Gửi lần n - hh:mm ngày dd/mm/yyyy` (QL cấp 2, HOD: `Lưu lần n - …`), số thay đổi (`4 thay đổi`, `Không thay đổi nội dung`, lần đầu `Lần gửi đầu tiên`), nhãn xanh `Đang được ghi nhận`
    ở lần mới nhất. Đã đổi người đánh giá (§13.3) thì thêm `QLTT cũ (domain)` hoặc `QLTT (domain)`.
  - Mở ra là hai nhóm, tiêu đề nhóm nền hồng, không đóng khung từng ô (chị chốt 16/12/2026, thay bảng ba cột Nội dung - Trước - Sau). **Chỉ gồm phần có thay đổi**; nhóm nào không có thay đổi thì không hiện.
    - `Điểm đã sửa`: mỗi mục một dòng, bên trái là `Điểm toàn diện`, tên mục tiêu hoặc tên giá trị cốt lõi, bên phải là `4 → 5` (điểm mới màu hồng). Tên dài hiện tối đa 2 dòng, rê chuột hiện đủ.
    - `Nhận xét đã sửa`: tên ô nhận xét ở trên, hai cột `Trước` (chữ xám) và `Sau` (chữ đậm màu hơn), đủ nội dung cũ và mới. QL cấp 2, HOD chỉ có một nhận xét nên không ghi tên ô.
    - Lần đầu không có gì để so nên chỉ ghi điểm toàn diện (QL cấp 2, HOD thêm nhận xét).
  - Không ghi thao tác mở ra xem hay hủy chỉnh sửa. Chỉ giữ một câu khi hết hạn lúc đang sửa: `Hết hạn chỉnh sửa mà bạn chưa gửi lại, hệ thống giữ bản này.`
  - Dữ liệu: mỗi lần gửi lại của Nhân viên, QLTT ghi cả bản trước và bản sau (`before`, `after`); QL cấp 2, HOD so thẳng với lần lưu trước. Hồ sơ chưa có lịch sử thì model suy ra một lần từ bản đã gửi.
- Hồ sơ nộp bổ sung chỉ gửi một lần nên **không có** nút `Lịch sử chỉnh sửa` (chốt 28/09/2026).
- **Phía Quản lý (M-06, chốt 04/10/2026):** chỉ QLTT có `Lịch sử chỉnh sửa` trên M-06 (icon cạnh nút tải, §42),
  cùng khối với E-05. Quản lý cấp 2 và Trưởng đơn vị chỉ xem ở M-06
  nên **không có** lịch sử chỉnh sửa ở màn này; lịch sử lần lưu của họ nằm trong popup chấm điểm của M-05 (§47).
  - **Ai xem được lịch sử của ai** (chị chốt 05/10/2026): mỗi người chỉ xem lịch sử chỉnh sửa của chính mình, kể cả sau khi đã
    hết hạn. Nhân viên xem ở E-05; QLTT xem lịch sử của QLTT ở M-06 và **không** xem được lịch sử của Nhân viên; Quản lý cấp 2,
    Trưởng đơn vị **không** xem được lịch sử của Nhân viên lẫn QLTT. Màn Quản lý chỉ hiện bản đã gửi cuối cùng của cấp dưới.
  - Dữ liệu: `p.lmLog`, `p.lm2Log`, `p.hodLog` (`managerLog` trong model).
  - Giờ lấy từ đồng hồ máy; cùng ngày thì không sớm hơn lần trước để thứ tự thẻ đúng.

### 8.3 Quản lý

- **Rule duy nhất về chỉnh sửa của cấp quản lý** (chốt 30/09/2026): mỗi vai tự sửa điểm và nội dung đánh giá của chính
  mình trong timeline của mình. Không vai nào trả hồ sơ về cho vai khác (bỏ luồng trả về của §27.2).
- QLTT, Quản lý cấp 2 và HOD không cần thu hồi bản đánh giá đã gửi: cả ba vai đều mở lại,
  chỉnh sửa và lưu cập nhật được tới hết deadline của chính mình.
- Sau deadline, đánh giá của vai đó chuyển sang chỉ xem.
- **Quản lý cấp 2 và Trưởng đơn vị chỉ xem ở màn chi tiết M-06** (chị chốt 04/10/2026, nguyên tắc quan trọng): hai vai này chấm
  và sửa điểm toàn diện ở danh sách M-05 (ô điểm trên lưới, Upload điểm, Duyệt điểm cấp trước, Duyệt điểm HRBP upload). M-06 của
  hai vai này không có `Lưu nháp`, `Lưu điểm`, liên kết `Lịch sử chỉnh sửa`, ô chọn điểm hay ô nhập nhận xét, nút `Đánh giá` / `Chỉnh sửa` trong box (chị bỏ 17/12/2026). Luật ở
  model: `PMSYer.managerReviewState(role, p).canEditDetail` (chỉ đúng với QLTT); `canEdit` vẫn là quyền chấm trên danh sách M-05.
- **Hạn của từng vai** (chốt 30/09/2026) lấy từ một helper `PMSYer.managerEditWindow(role, p)`, trả về `from`, `to`,
  `state` (`future`, `open`, `closed`). `to` là hạn chung của bước cho mọi hồ sơ, kể cả hồ sơ nộp bổ sung (bỏ hạn riêng
  ngày 02/10/2026, §27.3). `managerReviewState` cũng đọc helper này, nên quyền sửa và câu chữ báo hạn không lệch nhau.
- **Màn hình cho biết được sửa tới khi nào** (M-06, **gạch đầu dòng cuối của khối `Lưu ý`** dưới hàng điều hướng và banner, §48).
  Chốt lại 02/10/2026: câu chữ **gọi tên vai** (`QLTT`, `Quản lý cấp 2`, `Trưởng đơn vị`, viết `[Vai]` dưới đây) thay cho `Bạn`,
  vì một người có thể giữ nhiều vai; mốc giờ là 18:00 ngày hạn.
  **Quy ước câu chữ màn Quản lý YER** (04/10/2026, chỉ áp cho YER, không phải rule DS chung): câu hướng dẫn, khối Lưu ý,
  tooltip nói hạn và popup xác nhận gửi gọi tên vai; nhãn của chính người xem (`Điểm của bạn`) giữ `bạn`. Một khối từ ba ý trở lên
  thì tách gạch đầu dòng. Không thêm câu nói về cơ chế hệ thống (`Hệ thống không chặn…`, `Hệ thống kiểm tra…`).
  Chốt thêm 04/10/2026: mốc giờ **in đậm đủ cụm** `**18:00 ngày dd/mm/yyyy**` (helper `at18` ở M-05 và M-06), dùng cho mọi câu
  hạn trên hai màn: khối Lưu ý, khối hướng dẫn thai sản (dùng **cùng câu** với khối Lưu ý, bỏ câu riêng `QLTT có thể chỉnh sửa kết
  quả đánh giá trước…`), khối vàng chờ nộp bổ sung, khối `Dừng quy trình đánh giá cuối năm`, popup chấm điểm và popup Upload của M-05,
  ghi chú màn Duyệt điểm HRBP upload. Tooltip là chữ thường nên chỉ ghi `tới hết 18:00 ngày dd/mm/yyyy`, không đậm.

  | Tình huống | Câu chữ |
  |---|---|
  | Trước timeline | Không có dòng nào (chị chốt 16/12/2026, §42) |
  | Đang mở, chưa gửi | `Sau khi gửi đánh giá, [Vai] có thể chỉnh sửa cho tới hạn chót.` (mọi vai; hạn chót đã ở tiêu đề box nên không lặp ngày giờ, chị chốt 16/12/2026) |
  | Đang mở, cấp dưới chưa xong | LM2: `Quản lý cấp 2 đánh giá được sau khi Quản lý trực tiếp gửi đánh giá, tới hết 18:00 ngày dd/mm/yyyy.`; HOD: `… sau khi Quản lý cấp 2 lưu điểm, …` |
  | Đã gửi, còn hạn | banner có nút `Chỉnh sửa`, tooltip `[Vai] chỉnh sửa được tới hết 18:00 ngày dd/mm/yyyy`; bấm thì hỏi xác nhận rồi khối `đang chỉnh sửa` thay banner (§48) |
  | Đã gửi, hết hạn | banner không có nút `Chỉnh sửa` |
  | Chưa gửi, hết hạn | Không có dòng nào: không đánh giá thì không có điểm, ô điểm `—` là đủ (chị chốt 16/12/2026) |

  Hồ sơ `Dừng quy trình` hoặc đã nghỉ việc không có khối này. Popup xác nhận gửi cũng lấy hạn từ helper này.
  Hồ sơ không Tự đánh giá (hết các lần nhắc, đủ mục tiêu): tình trạng nằm ở banner xám (§48), khối `Lưu ý` không nhắc lại.
  Danh sách M-05 ghi hạn vào tooltip của nút bút, popup đánh giá toàn diện và popup Upload điểm (§47).

### 8.4 Thay đổi mục tiêu sau khi đã gửi Tự đánh giá (chị chốt 30/12/2026)

Trong thời gian Tự đánh giá, mục tiêu **không khóa**, kể cả khi nhân viên đã gửi Tự đánh giá. Mục tiêu chỉ khóa khi **qua hạn và nhân viên
đã hoàn thành Tự đánh giá** (`PMSYer.goalsLocked(p)`). Áp cho cả mục tiêu công việc và mục tiêu phát triển.

| Thao tác khi còn hạn, đã gửi | Bản đã gửi | Trạng thái Tự đánh giá | Cần làm để hoàn thành lại |
|---|---|---|---|
| Chỉ `Chỉnh sửa` hoặc `Lưu nháp`, mục tiêu không đổi | vẫn hiệu lực, kể cả khi quá hạn | Đã tự đánh giá | không cần |
| Thu hồi mục tiêu đã duyệt, **thiếu** mục tiêu tối thiểu | hết hiệu lực **ngay** | Đã tự đánh giá → **Chưa tự đánh giá** | bổ sung mục tiêu, QLTT duyệt, đánh giá, gửi lại |
| Thu hồi mục tiêu đã duyệt, **vẫn đủ** tối thiểu | hết hiệu lực **ngay** | Đã tự đánh giá → **Chưa tự đánh giá** | gửi lại được ngay; mục tiêu thu hồi được duyệt lại thì đánh giá và gửi lại thêm một lần |
| Gửi duyệt mục tiêu mới | vẫn hiệu lực | Đã tự đánh giá | chưa cần |
| QLTT **duyệt** mục tiêu mới, trong hạn | hết hiệu lực khi duyệt | Đã tự đánh giá → **Chưa tự đánh giá** | đánh giá mục tiêu mới, gửi lại |
| QLTT duyệt mục tiêu mới **sau hạn** | vẫn hiệu lực | Đã tự đánh giá | mục tiêu này không được đánh giá trong kỳ |

- **Hết hạn mà chưa gửi lại:** nộp trễ, tính từ **lần nhắc 1** như hồ sơ chưa từng gửi (§27.1, §27.3), kể cả khi chậm do QLTT chưa kịp duyệt.
- **Nhân viên nộp trễ:** được thu hồi mục tiêu đã duyệt **miễn là chưa nộp**; **chỉ nộp được 1 lần duy nhất**; nộp xong thì **không thu hồi
  được** mục tiêu nữa. Hết 4 lần nhắc mà không nộp thì không thu hồi được, vẫn bổ sung được mục tiêu còn thiếu (§27.4).
- **Dữ liệu cũ:** điểm và nhận xét của bản cũ thành bản nháp. Riêng điểm của mục tiêu bị thu hồi thì xóa; mục tiêu được duyệt lại có nhãn
  `Duyệt lại, chưa đánh giá`, mục tiêu mới **không gắn nhãn** (chị chốt 30/12/2026). Còn mục tiêu chưa có điểm thì chưa gửi được.
- **Lịch sử chỉnh sửa** giữ bản cũ, có một dòng nêu lý do, vd `Bạn đã thu hồi mục tiêu sau lần gửi này nên cần gửi lại.`, không gắn nhãn riêng.
- **Câu chữ (chị góp ý trên Slides 30/12/2026, thay hướng viết trước đó):**
  - Trạng thái chỉ dùng hai nhãn có sẵn: `Đã tự đánh giá`, `Chưa tự đánh giá`. Không viết `Đã hoàn thành`, `Chưa hoàn thành` cho trạng thái này.
  - Popup có tên ngắn: `Thu hồi mục tiêu đã duyệt`, `Gửi duyệt mục tiêu`. Mỗi gạch đầu dòng một ý, theo thứ tự: trạng thái đổi từ đâu sang đâu,
    điểm nào mất và điểm nào giữ, việc cần làm, hạn chót.
  - Thu hồi, thiếu mục tiêu tối thiểu: nêu tên loại mục tiêu bị thiếu và các bước (sửa, gửi duyệt, QLTT duyệt, đánh giá, gửi lại Tự đánh giá).
  - Thu hồi, vẫn đủ mục tiêu tối thiểu: màn hình **không** ghi `đủ mục tiêu tối thiểu`, nêu hai cách để nhân viên chọn:
    `Nếu không dùng mục tiêu này nữa: … gửi lại Tự đánh giá ngay`, `Nếu vẫn muốn dùng mục tiêu này: … sửa và gửi duyệt`.
  - Mục tiêu mới: popup và khối xanh nói rõ khi QLTT duyệt thì trạng thái chuyển sang `Chưa tự đánh giá`, nhân viên cần đánh giá và gửi lại.
  - Không dùng `không còn được ghi nhận`, `không được dùng để đánh giá nữa`. Hạn chót viết `Hạn chót gửi lại: 18:00 ngày … Quá hạn được tính là nộp trễ.`
  - Box của QLTT nêu chuyện đã xảy ra, việc của nhân viên và việc của QLTT (duyệt mục tiêu khi nhân viên gửi).
- **Khoảng cách trong box:** box chỉ có tiêu đề và các dòng nội dung (không có điểm, không có dòng phụ) thì nội dung nằm ngay dưới tiêu đề
  (`PMSUi.banner`, class `yer-sb-plain`), không để khoảng trống lớn giữa hai phần.
- **Model:** `goalsAt` (tình trạng mục tiêu theo thời điểm, từ `goalEvents`), `voidOf` và `profile().voidedSelf` (bản hết hiệu lực và lý do),
  `recallImpact(p, id)` (`last` thiếu tối thiểu, `enough` vẫn đủ, `late` đang nộp trễ, `null` không ảnh hưởng), `goalRecallLocked`, `goalsLocked`,
  `goalsNotRated`. Thao tác ghi bằng `PMSStore.goalOp`.

**Nhân viên thấy gì, Quản lý thấy gì, cùng một thời điểm:**

| Thời điểm | Nhân viên (E-05) | Quản lý trực tiếp (M-06, M-05) |
|---|---|---|
| Bấm Thu hồi | popup `Thu hồi mục tiêu đã duyệt`: trạng thái đổi thế nào, điểm bị xóa, việc cần làm, hạn chót | chưa đổi, vẫn thấy bản đã gửi |
| Đã thu hồi | khối vàng `Bạn cần hoàn thành Tự đánh giá cuối năm - hạn chót …`, lý do, việc cần làm; nút `Gửi lại tự đánh giá` (khóa khi thiếu mục tiêu) | M-06 khối vàng chưa Tự đánh giá kèm lý do, **điểm và nhận xét của bản cũ không hiện**; M-05 `Chưa tự đánh giá`, tooltip nêu lý do |
| Gửi duyệt mục tiêu mới | popup `Gửi duyệt mục tiêu` báo trước hệ quả khi được duyệt; khối xanh giữ nguyên, thêm dòng `n mục tiêu đang chờ Quản lý trực tiếp duyệt` và trạng thái sẽ đổi thế nào | M-06 khối xanh thêm cùng dòng thông tin, không gắn liên kết |
| Mục tiêu mới được duyệt | khối vàng, mục tiêu mới có trong bảng đánh giá, ô điểm để trống, không gắn nhãn | M-06 khối vàng: nhân viên cần đánh giá mục tiêu này và gửi lại |
| Gửi lại | khối xanh, Lịch sử có bản mới | M-06, M-05 hiện bản mới |
| Hết hạn, chưa gửi lại | khối nộp trễ lần nhắc 1, nêu mục tiêu đã thay đổi và chưa gửi lại trước hạn, chỉ nộp 1 lần | M-06 `Đang chờ nhân viên nộp bổ sung` kèm lý do; chưa đánh giá được |
| Đã nộp bổ sung | tab Danh sách mục tiêu khóa: không tạo, sửa, thu hồi | đánh giá được ngay |
| Mục tiêu duyệt sau hạn | khối xanh, dòng mục tiêu không được đánh giá | M-06 cùng ý, đánh giá theo bản đã gửi |

Popup gửi lại, thu hồi, gửi duyệt viết theo khung popup xác nhận 520px (§8.1). QLTT không nhận email mỗi lần nhân viên thu hồi hay gửi lại.
Tình huống demo: `nv30`-`nv40`, `lm33`-`lm41` (§46).

**Phạm vi (chị chốt 30/12/2026):** rule này chỉ đổi màn Đánh giá cuối năm (E-05, M-05, M-06) và thao tác thu hồi, thêm mới ở tab Danh sách mục tiêu của
Nhân viên. Màn mục tiêu phía Quản lý (M-01b, phần mục tiêu của M-06) giữ nguyên bản đã có, không đọc và không ghi dữ liệu của rule này. Bốn nhân viên demo của rule (`y21`-`y24`, cờ `goalChangeDemo`) chỉ có trong danh sách M-05 khi mở nhóm
tình huống này (`PMSYer.roster`); các tình huống khác giữ đúng danh sách cũ.

## 9. HRBP upload hộ HOD

- Chỉ hỗ trợ bước HOD (không áp dụng cho LM2).
- File: mã NV, tên, domain NV, division, department, grade, domain LM1, điểm toàn diện, nhận xét.
- Có bước preview và đối soát trước khi ghi. Trùng với điểm đã chấm tay thì báo conflict để chọn.
- Điểm HRBP upload chưa duyệt **không hiện** ở màn chính của HOD; nằm ở màn `Duyệt điểm HRBP upload` (tên cũ `Phê duyệt điểm hiệu chuẩn`, đổi 05/10/2026).
- HOD duyệt hàng loạt được, **không sửa** điểm trước khi duyệt.
- Trong timeline HOD: upload lại, duyệt lại, sửa bao nhiêu lần cũng được. Hết deadline thì cut off.

Dựng ngày 30/09/2026 (phía HOD). Bổ sung và hoàn thiện màn HRBP ngày 13/10/2026:
- H-08, menu HRBP `Quản lý hiệu quả công việc`: một danh sách dùng cho nhiều chu kỳ và ba phạm vi `Thiết lập mục tiêu`,
  `Đánh giá giữa năm`, `Đánh giá cuối năm`. `Chu kỳ` và `Phạm vi` nằm ở khối riêng ngoài bảng; bộ lọc tách riêng và cho phép kết hợp
  Trạng thái, Khối, Phòng ban, Đội nhóm, Quản lý phê duyệt và Nhân viên bằng domain. Danh sách chỉ render hồ sơ `eligible`
  thuộc phạm vi HRBP.
- Phạm vi Mục tiêu không có cột Giai đoạn hay cột điểm; cột `Mục tiêu đã duyệt` tổng hợp số mục tiêu công việc và phát triển.
  Hai phạm vi đánh giá dùng 12 cột: STT, Nhân viên, Giai đoạn, Khối, Phòng ban, Quản lý trực tiếp, Quản lý cấp 2,
  Trưởng đơn vị, Điểm HRBP upload, Điểm HOD, Trạng thái, Chức năng. Hai cột điểm là dữ liệu độc lập.
- `Tải lên điểm HOD` theo ba bước: tải file mẫu có sẵn danh sách nhân viên, điền điểm HOD và tải lại file Excel `.xlsx`/`.xls`.
  Popup xác nhận chỉ hiển thị Nhân viên, Giai đoạn và Điểm upload; thông tin đầu popup nêu phạm vi cập nhật và số dòng sẽ ghi đè.
  Dòng bình thường không có ghi chú; dòng nộp trễ mới hiện nhãn ở cột Nhân viên và hình thức xử lý dưới điểm upload.
- Cập nhật thành công chuyển từ `Chờ HOD đánh giá` sang `Chờ HOD duyệt`; sau khi HOD duyệt là `HOD đã duyệt`.
  Chỉ hồ sơ nộp ở lần nhắc thứ 3 có điểm upload cao hơn 3 mới hiện khối cảnh báo và khóa nút `Cập nhật điểm` tới khi HRBP xác nhận.
- Cột Chức năng mở popup chi tiết gọn và tải đánh giá chi tiết dạng PDF/Excel. Nút xem mở đúng màn hình nhân viên E-05 hoặc quản lý M-05
  trong tab mới, giữ nguyên layout thật và bật chế độ `HRBP - Chỉ xem`; HRBP không được thao tác thay người dùng.
- Luật H-08 nằm ở `assets/hod-upload-model.js`; chế độ proxy ở `assets/hrbp-proxy.js`; file test là `H-08/hod-upload.test.js`.
- Luật ở `PMSYer.calibrationState(p)`: `has`, `score`, `comment`, `by`, `at`, `approved`, `canApprove` (chưa duyệt và HOD
  chấm được hồ sơ, tức trong timeline HOD và đã có điểm LM2, §47), `manual` (điểm HOD chấm tay), `conflict` (điểm chấm tay khác
  điểm tải lên). Dữ liệu: `hrbpUpload: { at, score, comment, approved, by }`; duyệt thì ghi `hrbpUpload.approved`,
  `approvedAt` và `hod: { score, comment, at, source: 'hrbp-upload' }` (nhận xét lấy của file tải lên, file không có thì giữ
  nhận xét HOD đã viết).
- M-05, vai HOD: nút `Duyệt điểm HRBP upload` (`bx-check-shield`, chị đổi tên 05/10/2026 cho đúng bản chất, thay `Duyệt điểm
  hiệu chuẩn`) cạnh `Upload điểm`. Chỉ HOD có nút này (như MYR-55). Tab Giữa năm giữ tên cũ (chị dặn chưa sửa tab Giữa năm).
  **Nút chỉ bấm được khi có điểm HRBP tải lên còn duyệt được** (chưa duyệt và còn trong timeline HOD), kèm số hồ sơ đó
  (chốt 30/09/2026). Không có thì nút khóa, tooltip nói lý do: `Chưa có điểm HRBP tải lên cần duyệt`, `Mở từ dd/mm/yyyy`
  hoặc `Đã hết hạn duyệt ngày dd/mm/yyyy`.
- Màn `Duyệt điểm HRBP upload` cùng bố cục với tab Giữa năm (MYR-56): phủ vùng nội dung, `Quay lại`, dòng phụ
  `Đánh giá cuối năm 2026 - HOD - Indirect reports`. Nút `Duyệt điểm` **cùng hàng với Bộ lọc** (chị chốt 08/10/2026), cùng kiểu nút
  Duyệt điểm của danh sách chính: chưa tick thì xám, **không có số**, rê chuột thấy `Tick chọn nhân viên trong danh sách để duyệt điểm
  HRBP upload`; tick rồi thì viền hồng kèm số dòng đã tick. Khối ghi chú **chữ đen** (`--z900`, chị chốt 08/10/2026), **ba gạch
  đầu dòng**, hai ý đầu MECE (cột này là gì, rồi làm gì với nó):
  - `Cột Điểm HRBP upload là điểm HRBP tải lên thay cho Trưởng đơn vị. Điểm này chỉ trở thành điểm của Trưởng đơn vị sau khi được duyệt.`
  - `Tick chọn nhân viên và bấm Duyệt điểm để ghi nhận điểm HRBP upload làm điểm của Trưởng đơn vị.`
  - hạn duyệt `tới hết **18:00 ngày dd/mm/yyyy**` (trước hoặc sau timeline thì nói lý do khóa).
  Bỏ ý `Trưởng đơn vị không sửa được điểm tải lên trước khi duyệt` (chị chốt 08/10/2026). Ô tìm kiếm bên ngoài; `Bộ lọc`: QLTT, QL cấp 2. `Tải xuống` **chỉ là icon** (chị chốt 08/10/2026),
  rê chuột mới thấy chữ `Tải xuống`; bấm chọn Excel (.xls) hoặc CSV.
- Cột: chọn, Nhân viên, Quản lý trực tiếp, Quản lý cấp 2, Điểm của NV, QLTT, QL cấp 2, **Điểm HRBP upload** (đổi tên 08/10/2026, số màu `--upd`
  **không đóng khung**, dòng dưới chỉ ghi domain người tải lên, **không ghi ngày** (chị chốt 08/10/2026); tooltip của số có người
  tải, ngày tải và nhận xét; đã duyệt thì dòng dưới là `Đã duyệt` màu xanh), Điểm của Trưởng đơn vị (điểm chấm tay khác điểm tải
  lên thì có dòng vàng `Khác điểm tải lên`), Chức năng (xem). **Mọi điểm trong một hàng cùng một đường ngang** (chị chốt
  08/10/2026): dòng dưới số đặt tuyệt đối trong `.yer-sc`, không đẩy số lên; cột Điểm HRBP upload và cột
  Điểm của Trưởng đơn vị rộng tối thiểu 118px cho đủ chỗ nhãn. Dòng chờ duyệt lên đầu, rồi đã
  duyệt, rồi dòng không có điểm tải lên. Ô chọn khóa kèm lý do: `Chưa có điểm HRBP tải lên`, `Đã duyệt` hoặc lý do timeline.
- **Đồng bộ với danh sách chính** (chị chốt 05/10/2026): dưới tên nhân viên có cùng các tag `LWD`, `Đang nghỉ thai sản`,
  `Nộp trễ n ngày`, `Không tự đánh giá`; dòng bộ phận, vị trí một dòng có `...`; điểm của cấp quản lý hoặc Điểm HRBP upload cao hơn mức
  tối đa có cùng dấu cảnh báo ⚠ đặt **cạnh tag `Nộp trễ n ngày` ở cột Nhân viên** (chị chốt 15/12/2026, không đặt ở ô điểm).
- **Mỗi thao tác ghi điểm hàng loạt có đúng một popup xác nhận** (chị chốt 08/10/2026; bố cục **3 vùng** chị duyệt 21/12/2026, thay khối
  `Lưu ý` vàng dạng bảng). Popup Đồng thuận điểm cấp trước và Duyệt điểm HRBP upload cùng khung (`.yer-pick-dlg` 640px, `zonesHtml`):
  ```
  Hệ thống sẽ áp dụng điểm [nguồn] làm điểm của [vai] cho **N nhân viên**.
  ✓ Được áp dụng điểm: X nhân viên                              <- chỉ ghi số người, không liệt kê tên
    Có K nhân viên đang có điểm [vai] sẽ được thay bằng điểm mới. ⌄   <- chỉ khi có; bấm icon mới mở danh sách tên, không ghi điểm cũ
  ⚠ Được áp dụng điểm, cần lưu ý: Y nhân viên                    <- điểm cao hơn mức tối đa do nộp trễ (PMSYer.overRatingCap)
    (Các nhân viên này | Nhân viên) nộp trễ Tự đánh giá nên điểm toàn diện tối đa là 3. Điểm [nguồn] đang cao hơn mức này và sẽ vẫn được áp dụng.
    Tên (domain)                                     3.5        <- mỗi người một dòng, điểm màu cảnh báo
  ⊖ Chưa áp dụng được: Z nhân viên                               <- chỉ ở popup Đồng thuận điểm, cấp trước chưa có điểm
    [cấp trước] chưa có điểm cho (nhân viên này | các nhân viên này). Bạn cần tự chọn điểm trên danh sách.
    Tên (domain)
  ```
  Vùng trống thì ẩn. Danh sách xếp dọc, không kẻ đường ngăn dòng, không khung vàng; lý do lưu ý nói một lần ở đầu vùng. Tiêu đề ghi đủ
  `Quản lý trực tiếp` nên thân popup viết `QLTT` (`PMSUi.dialog`). Mọi người đã tick đều chưa có điểm cấp trước: tiêu đề
  `Không thể đồng thuận điểm của [cấp trước]`, chỉ vùng 3 và nút `Đóng`. **Không có ô tick**: bấm nút chính là xác nhận.
  | Thao tác | Tên popup | Nguồn | Nút chính |
  |---|---|---|---|
  | `Đồng thuận điểm QLTT/QL cấp 2` (§47) | `Xác nhận đồng thuận điểm của QLTT` / `... của QL cấp 2` | `của QLTT` / `của QL cấp 2` | `Đồng thuận điểm` |
  | `Upload điểm` | bố cục riêng có bảng điểm cũ → mới, không dùng mẫu này (16/12/2026, §47) | | |
  | `Duyệt điểm` ở màn này | `Xác nhận duyệt điểm HRBP upload` | `HRBP upload` (ghi đè: điểm chấm tay khác điểm tải lên) | `Duyệt điểm` |
  Chấm từng người (popup chấm điểm M-05, popup gửi M-06) cũng không có ô tick (15/12/2026, §27.3). Luật ở `PMSYer.overRatingCap`.
- Tình huống demo: `hod06` (bốn hồ sơ chờ duyệt: `e8` nộp bổ sung lần nhắc 3 với điểm tải lên 3.5 cao hơn mức tối đa 3, `e9`,
  `e11`, và `e12` có điểm chấm tay khác), `hod08` (nhiều nhân viên vượt điểm trần: `e8` và `e10` cùng nộp bổ sung lần nhắc 3, điểm
  QL cấp 2 và điểm HRBP upload đều 3.5). Người tải lên mẫu là HRBP `Lý Minh Châu (chau.ly)`, không trùng nhân viên nào trong danh sách.

## 10. Employee Response (Enh 5)

Chốt ngày 22/09/2026: **bỏ toàn bộ chức năng Employee Response khỏi luồng YER**.

- Nhân viên không có khối `Phản hồi của Nhân viên` ở bất kỳ trạng thái nào.
- Quản lý không có bộ lọc, icon nhận diện, nội dung phản hồi hoặc hành động trả lời.
- Model không còn sinh `responseOpen`, `replyOpen` hay thread phản hồi.
- Các tình huống Demo chuyên cho luồng phản hồi (mã `nv19`, `nv20` của bộ tình huống cũ) được loại bỏ. Mã hiện tại xem §46.

## 11. Mid-Year Snapshot (Enh 2)

> **Đã thay bằng §28.** Giữ lại để tra nguồn, không dựng theo mục này.

- Chốt tại thời điểm **publish điểm MYR**. Không sửa, không đổi khi goal thay đổi sau đó.
- **Chỉ hiển thị cho Quản lý** (LM, LM2, HOD) và HRBP/L&OD. Màn Nhân viên **không có** khối này - nhân viên xem kỳ giữa năm ở tab Mid-Year Review.
- Hiển thị: 1 block collapse ở đầu màn đánh giá của Quản lý.
- Nội dung: điểm từng mục tiêu, 3 nhận xét nhóm, nhận xét toàn diện, điểm LM/LM2/HOD và final rating MYR đã publish.
- Không có MYR: empty state "Không có dữ liệu Mid-Year".
- Goal thay đổi sau MYR: badge `Đã thay đổi sau Mid-Year` trên goal card + link mở đúng goal trong snapshot. Không diff cạnh nhau.

## 12. Nghỉ thai sản (Enh 8)

- Xác định theo trạng thái tại **ngày mở kỳ YER** (05/01/2027). Chỉ áp dụng cho thai sản, không mở rộng cho nghỉ ốm/nghỉ không lương.
- NV thai sản **không bắt buộc** tự đánh giá, nhưng vẫn làm được nếu muốn.
- Badge `Nghỉ thai sản tới ngày: dd/mm/yyyy` đặt ngay dưới box thông tin nhân viên,
  cùng chỗ và cùng bề rộng với badge ngày làm việc cuối cùng ở §5. Dữ liệu không ghi hạn
  thì badge chỉ ghi `Đang nghỉ thai sản`.
- **Không đưa NV thai sản vào luồng nộp trễ của §27.1**: không hiện màn `Quá hạn tự đánh giá`,
  không báo cửa sổ nộp trễ đã đóng. Khóa ở model: hồ sơ thai sản luôn có `lateWindowOpen: false`, `lateRound: null`, `lateSubmission: null`
  (chị nhắc lại 16/12/2026). **Hết timeline Tự đánh giá là QLTT đánh giá luôn**, không chờ lần nhắc nào.
- QLTT **thêm mục tiêu** cho nhân viên thai sản trong mọi trường hợp: đã có, còn thiếu hay chưa có mục tiêu (chốt 30/09/2026).
  Mục tiêu QLTT thêm **tự động `Đã duyệt`**, không qua bước phê duyệt, rồi QLTT đánh giá luôn. Cách làm ở §33.
- Mục tiêu QLTT thêm ở tab Đánh giá cuối năm **không thêm vào và không liên kết với tab `Danh sách mục tiêu`** của nhân viên;
  tạm thời **không sửa, không xóa** được sau khi thêm (chốt 02/10/2026, §33).
- Bước tự đánh giá chuyển `Không yêu cầu (Nghỉ thai sản)`, không tính là chưa hoàn thành, không gửi nhắc.
- NV thai sản vẫn nhận final rating.
- NV đi làm lại sửa goal theo quy tắc chung của màn Mục tiêu.

## 13. Đổi Quản lý giữa kỳ (Enh 9)

Chốt lại ngày 18/09/2026. **Không có bản bàn giao (wrap-up) nào cả.**
Quy định cũ về task `Hoàn tất bàn giao đánh giá`, cửa sổ 48 giờ và bốn ô Key Achievements /
Strengths / Areas for Improvement / Additional Notes **đã bỏ**, kèm toàn bộ UI của nó.

- Nguồn: HR masterlist. **Cut-off 31/12/2026** - sau ngày này LM đang là ai thì người đó
  chịu trách nhiệm đánh giá phần còn lại.
- Thứ Quản lý cũ để lại là **điểm của những mục tiêu họ đã đánh giá hoàn thành**,
  dùng chính tính năng đánh giá hoàn thành mục tiêu có sẵn ở màn Mục tiêu.
- **Quản lý mới không chấm lại** những mục tiêu đó. Ô điểm của chúng khóa lại ở màn
  chấm điểm, Quản lý mới chỉ chấm những mục tiêu còn trống.
- Quản lý cũ nghỉ việc thì điểm họ đã chốt **vẫn giữ nguyên và vẫn ghi tên họ**.
- Đổi qua công ty thành viên khác: không ràng buộc thêm về quyền xem.

### 13.1 Mục tiêu đã đánh giá hoàn thành

Chốt ngày 18/09/2026.

**Việc chấm diễn ra ở tab Mục tiêu, không phải ở kỳ đánh giá.** Trình tự hai bước:

1. **Nhân viên tự đánh giá trước** cho mục tiêu đó.
2. **Quản lý đánh giá sau** và chốt hoàn thành.

Sau khi chốt, sang tab **Đánh giá giữa năm** và **Đánh giá cuối năm** thì mục tiêu đó
**chỉ hiển thị lại điểm đã chốt**:

- **Khóa cả hai cột điểm.** Cả **Điểm NV** lẫn **Điểm QLTT** đều là ô chỉ xem — nhân viên
  không chọn lại, Quản lý cũng không chấm lại.
- Mục tiêu đã khóa **không tính vào ô bắt buộc điền** khi kiểm tra trước lúc gửi tự đánh giá:
  không có ô để nhập thì không được đòi.
- Khi nhân viên đổi Quản lý giữa kỳ, người chốt thường là **Quản lý cũ**, nên phải ghi
  rõ ai chấm (xem bảng dưới).

Dữ liệu: `completedGoals` trên hồ sơ, dạng

```
goalId -> {
  self: { score, comment, at },            // nhân viên chấm trước
  mgr:  { by, score, comment, at }         // quản lý chấm sau, `by` có thể là Quản lý cũ
}
```

Áp đồng nhất ở **ba chỗ**: bảng mục tiêu của tab Đánh giá cuối năm, bảng mục tiêu của
tab Đánh giá giữa năm, và màn chấm điểm của Quản lý `M-06`:

| Chỗ | Hiển thị |
|---|---|
| Dòng mục tiêu | viền trái xanh lá 3px (`.g-row-done`) |
| Cột **Điểm NV** | điểm chỉ xem, không có dropdown |
| Dưới tên mục tiêu | chip xanh lá `Đã đánh giá hoàn thành` (`.g-done-chip`) |
| Cột **Điểm QLTT** | điểm chỉ xem, dưới là **domain người chấm** 10.5px màu `--z500` (`.ql-by`), đặt tuyệt đối nên điểm NV và điểm QLTT cùng hàng (M-06 sửa 04/10/2026) |
| Popup chi tiết mục tiêu | `#dlg-detail` mở bằng `openDetailFromRow` (§13.2), khối hai lượt chấm ghi `Đánh giá bởi **domain** - dd/mm/yyyy`; thẻ thứ hai tên `Quản lý trực tiếp đánh giá`, không có đường kẻ thừa trên khối (chị chốt 04/10/2026, E-05 và M-06). E-05 và **M-06** cùng cách (M-06 sửa 04/10/2026, trước đó dùng popup rút gọn `Đã đánh giá hoàn thành bởi`) |

### 13.2 Hover và popup chi tiết mục tiêu

Bảng mục tiêu của tab Đánh giá cuối năm dùng **đúng cơ chế của tab Đánh giá giữa năm**,
không dựng kiểu UI riêng:

- **Rê chuột** → tooltip `#goal-tip` hiện tên và kết quả cần đạt. Chỉ bật ở **hai cột đầu**:
  `Tên mục tiêu` và `Kết quả cần đạt` (nhóm hành vi là `Giá trị cốt lõi` và `Mô tả`).
  Treo vào cả dòng thì rê lên ô chọn điểm hay cột thời gian cũng bật tooltip, che mất
  thứ người dùng đang định bấm.
- **Bấm** vào dòng → popup `#goal-detail-overlay` `Chi tiết mục tiêu`.
  Bấm vào ô chọn điểm, nút hay liên kết thì không mở popup.
- Áp cho **cả ba nhóm**: Mục tiêu công việc, Mục tiêu phát triển và **Mục tiêu hành vi**.
  Giá trị cốt lõi cũng là một nhóm mục tiêu, không được bỏ sót.
- Dòng mục tiêu phải mang `data-name` và `data-result`; tooltip và popup chỉ đọc `data-*`
  của dòng nên hai file không phải truyền gì cho nhau.
- Mô tả nhiều ý (Giá trị cốt lõi có ba câu) nối bằng ký tự xuống dòng; tooltip và ô
  `Kết quả cần đạt` của popup dùng `white-space:pre-line` để giữ đúng ngắt dòng.
- Bảng dựng lại mỗi lần render nên phải gọi lại `window.bindReviewGoalRows(root)` sau
  mỗi lần render, **không** gắn một lần lúc tải trang. Cờ `data-tipBound` chặn gắn trùng.

Popup là **chính hộp thoại `#dlg-detail` của màn Mục tiêu**, mở bằng `openDetailFromRow(tr)`.
Không dựng popup rút gọn riêng cho kỳ đánh giá — từng làm vậy và phải bỏ đi.

| Phần | Lấy từ |
|---|---|
| Badge trạng thái | `Hoàn thành` nếu mục tiêu đã chốt, ngược lại `Đã duyệt` |
| Badge loại | tiêu đề nhóm của chính bảng (`.rv-type`) |
| Ưu tiên / Từ ngày / Đến ngày | ô `.prio` và `.g-meta` của dòng; **ẩn cả hàng** với Mục tiêu hành vi |
| Khối hai lượt chấm | `renderEvalTab()` sẵn có, truyền một phần tử mang đúng `dataset` |
| Tab **Bình luận** | **giữ**, nhưng hiện ô trống `Chưa có bình luận nào cho mục tiêu này.` — dòng của kỳ đánh giá chưa mang dữ liệu bình luận riêng |

**Hộp thoại mở từ bảng đánh giá chỉ để XEM LẠI**, không thao tác. `openDetailFromRow()`
gắn cờ `.from-review` lên `#dlg-detail`, mọi khác biệt đều bọc trong cờ này để màn
Mục tiêu — nơi còn chấm điểm thật — giữ nguyên:

| Phần | Khi mở từ bảng đánh giá |
|---|---|
| Dải `① Nhân viên tự đánh giá → ② Quản lý đánh giá` | **ẩn** — ở đây không ai thực hiện bước nào nữa |
| Tiêu đề `NHÂN VIÊN TỰ ĐÁNH GIÁ` / `QUẢN LÝ ĐÁNH GIÁ` | màu `--brand` |
| Nhãn `ĐÁNH GIÁ CỦA NHÂN VIÊN` / `CỦA QUẢN LÝ` | **ẩn** — lặp ý với tiêu đề ô ngay trên |
| Dòng người chấm | `Đánh giá bởi **domain** - dd/mm/yyyy`, domain in đậm |
| Chân hộp thoại (nút `Đóng`) | **ẩn** — đóng bằng dấu × hoặc bấm ra ngoài |
| Số đếm trên tab Bình luận | **ẩn** — chưa có số thật để đếm |
| Khoảng trống đáy hộp thoại | 24px thay vì 16px — không có chân hộp thì nội dung sát mép, nhìn như bị cụt |

**Mục tiêu hành vi dùng hộp thoại riêng `#dlg-how`**, không dùng `#dlg-detail`.
Dòng mục tiêu hành vi mang `data-kind="how"`; `openDetailFromRow()` thấy cờ này thì
gọi thẳng `showHow(name, desc)` rồi thoát.

`#dlg-how` dùng chung cho **cả tab Mục tiêu và tab Đánh giá cuối năm**. Giá trị cốt lõi
là bộ cố định của Công ty, không qua bước nhân viên tạo rồi quản lý duyệt và không có
bình luận, nên hộp thoại này:

- dùng kích thước `dialog md`, đồng nhất với popup chi tiết các mục tiêu khác;
- chỉ có badge `Mục tiêu hành vi`, **không có nhãn trạng thái** (`Đã duyệt` / `Hoàn thành`);
- **không chia tab**, phần đầu tự mang đường kẻ ngăn;
- thân gồm hai ô `Tên mục tiêu` và `Mô tả`, tên nằm trong ô chứ không làm tiêu đề;
- **không có chân hộp thoại**, đáy nới 24px; đóng bằng dấu × hoặc bấm ra ngoài;
- khi mở từ màn **Mục tiêu**, giữ dòng ghi chú `Giá trị cốt lõi cố định cho toàn bộ
  MoMoers, được đánh giá trong Kỳ giữa năm (MYR) và cuối năm (YER)` ở cuối;
- khi mở từ màn **Đánh giá cuối năm**, `showHow(..., true)` gắn `.from-review` và ẩn
  dòng ghi chú; `openHow()` của màn Mục tiêu gọi `showHow(..., false)` để hiện lại.

Với mục tiêu đã đánh giá hoàn thành, domain người chấm ở cột QLTT là metadata nằm dưới
điểm. `.ql-by` được đặt tuyệt đối trong `.g-row-done .ql-cell` để không tham gia vào
luồng căn giữa; nhờ đó điểm NV và điểm QLTT luôn nằm cùng một hàng.

Mở từ màn Mục tiêu thì `openDetail()` **gỡ cờ** và trả lại đầy đủ: dải bước, nhãn ô,
chân hộp thoại, số đếm bình luận và hàng ưu tiên/thời gian — vì hai màn dùng chung
một hộp thoại.

Domain hai lượt chấm (`.ev-meta`) lấy từ `data-done-self-by` và `data-done-mgr-by`,
không hardcode `tu.nguyen` / `thanh.le` nữa.

Ở cột điểm chỉ ghi **domain**, không ghi tên đầy đủ: cột chỉ rộng khoảng 10% bảng, tên
đầy đủ sẽ xuống dòng và làm rối bảng. Tên đầy đủ đặt ở `title` để rê chuột là thấy,
và ở popup chi tiết nơi có đủ chỗ.

### 13.3 HRBP đổi người đánh giá (PIC) trong kỳ

Chốt ngày 15/12/2026 (sau UT). Khác §13 (đổi Quản lý trước cut-off): đây là HRBP đổi PIC **trong kỳ YER**, ở vai QLTT, QL cấp 2
hoặc HOD.

- Dữ liệu: `seed.picChanges = [{ role, at, from, to }]`, model trả `p.picChanges[role]` khi đã tới ngày đổi. `Y.actors(p)[role]`
  là người mới từ ngày đổi. Mỗi bản lưu của cấp quản lý ghi `by` (người lưu), cả lịch sử (`lmLog`, `lm2Log`, `hodLog`).
- **Kết quả người cũ đã gửi giữ nguyên** và tính là vai đã đánh giá (trạng thái `[Vai] đã đánh giá`). Người mới thấy và **sửa
  được, ghi đè** trong timeline của vai (M-06 với QLTT; ô điểm trên lưới M-05 với QL cấp 2, HOD). Người mới lưu thì bản đó thuộc
  người mới. Người cũ chưa chấm lúc đổi thì ô `—`, người mới chấm bình thường, không ghi gì thêm.
- `Y.scorer(p, role)`: người đã chấm điểm đang có. `Y.prevPicScorer(p, role)`: người cũ nếu điểm đang có là của người cũ.
- **M-05:** ô điểm của người cũ có dòng nhỏ `(domain cũ)` treo dưới số (`.yer-sc-by`, 10.5px, `--z500`), ở mọi cột điểm quản lý
  và ô chấm điểm của chính vai; người mới lưu thì dòng này mất. Rê chuột vào ô điểm còn sửa được: `Bạn có thể sửa điểm`; vào domain: `Đây là điểm của QL cấp 2 cũ của nhân viên`, không nhắc lại tên, domain (chị chốt 16/12/2026,
  `Y.prevPicTip`). Lịch sử chỉnh sửa trong popup ghi domain từng lần lưu khi có người khác lưu.
- **Cách gọi người cũ** (chị chốt 16/12/2026, `Y.prevPicName`): `QLTT cũ`, `QL cấp 2 cũ`, `HOD cũ` ở mọi màn, thay `Quản lý trước`.
- **Người mới mở bản có nội dung của người cũ** thì có một câu nói rõ của ai (`Y.prevPicNote`): dòng chữ thường đầu popup nhận xét M-05 (không đóng khung, không icon), dòng đầu của box đang chỉnh sửa M-06 (QLTT):
  `Điểm và nhận xét dưới đây là của QL cấp 2 cũ (domain). Bạn có thể giữ nguyên hoặc sửa lại.` Chỉ xem thì bỏ câu sau.
- **Đổi điểm mà không mở phần nhận xét** (chọn trên bảng, Đồng thuận điểm, Upload điểm): điểm thuộc người mới, **nhận xét giữ lại vẫn là của người cũ** (`commentBy`), câu trên đổi thành
  `Nhận xét dưới đây là của …`. Người mới bấm `Xác nhận` trong popup thì cả hai thuộc người mới.
- **M-06:** người mới, trong timeline của mình, thấy dòng `Đánh giá của QLTT cũ (domain)` (`QL cấp 2 cũ`, `HOD cũ`) trong box. Lịch sử chỉnh sửa ghi `QLTT cũ (domain)` khi có người
  khác gửi. Tiêu đề ô điểm của cấp khác ghi domain người đã chấm (`Y.scorer`).
- **E-05:** không đổi (nhân viên không xem điểm của cấp quản lý).
- Noti đổi PIC (chị chốt 17/12/2026): chỉ dùng nội dung mới khi HRBP đổi PIC **trong kỳ đánh giá** và **PIC cũ đã đánh giá**: báo PIC mới, PIC cũ, nhân viên,
  L&OD biết kết quả được giữ nguyên và PIC mới có thể chỉnh sửa trước hạn chót. Đổi trước kỳ, hoặc PIC cũ chưa đánh giá: nội dung noti cũ.
  Đã hết hạn chót của vai được đổi, hoặc quy trình đã dừng: không gửi.
  Nội dung ở Google Docs `PMS Notification - Thay đổi người phụ trách đánh giá (MYR, YER)`.
- Tình huống demo: `lm30` (M-06, QLTT, `y18`), `lm2-09` (M-05, QL cấp 2, `y19`), `hod09` (M-05, HOD, `y20`).

## 14. AI Performance Copilot (Enh 6)

- Chỉ cho LM/LM2/HOD. NV không dùng AI cho tự đánh giá.
- Mock nội dung, nhưng phải hợp cảnh từng màn và từng nhân viên.
- **AI Summary** (chốt lại 30/09/2026): **bấm mới chạy** ở cả ba vai, không tự chạy. LM2 và HOD chỉ chấm điểm toàn diện
  nên xem AI Summary **ngay trên lưới danh sách**: nút icon hai ngôi sao (`PMSUi.aiIcon`, chị chốt 16/12/2026, thay đũa thần vì trông như bút chỉnh sửa; M-05 và M-06 cùng icon) nằm ở **cột Chức năng** của từng dòng (đứng đầu, trước
  nút xem; chuyển từ cạnh ô chấm điểm sang ngày 30/09/2026; đây là nút duy nhất trong cột mang màu nhấn), bấm mở popup
  `AI Summary` (rộng 640px, dòng `Đang tổng hợp đánh giá…` rồi nội dung). Bố cục popup (chốt lại 02/10/2026):
  0. Popup **cao tối đa bằng màn hình** (cách mép 16px): tiêu đề và nút `Đóng` đứng yên, phần nội dung cuộn, để hồ sơ đã qua đủ
     các bước không tràn khỏi màn hình.
  1. Header `Nhân viên: Tên (domain)`, có đường kẻ tách khỏi nội dung.
  2. `Điểm toàn diện các cấp`: dữ liệu, không phải AI. Bốn thẻ **nhỏ** theo thứ tự `Nhân viên`, `QLTT`, `Quản lý cấp 2`,
     `Trưởng đơn vị`: bên trái tên vai và **domain** người chấm, bên phải điểm cỡ 15px (chưa có thì `—`); điểm không nổi hơn nội dung. Ngay dưới là các dòng lưu ý về hồ sơ, độc lập với AI:
     câu hình thức xử lý của hồ sơ nộp bổ sung (tông vàng, §27.3), Ngày làm cuối. Thai sản **không** có lưu ý ở đây, chỉ một dòng `Nhân viên nghỉ thai sản, không bắt buộc
     Tự đánh giá.` ở phần `Nhân viên tự đánh giá` (chị chốt 17/12/2026, tránh lặp).
  3. Khối `AI tổng hợp` (viền màu thương hiệu, mascot `think.png` 20px) chia hai phần `Nhân viên tự đánh giá` và `Các cấp quản lý
     đánh giá`. **Mỗi ý là một gạch đầu dòng**, không chia mục con (`Kết quả nổi bật`, `Phát triển`…) và **không nhắc tới điểm**:
     chỉ tổng hợp nhận xét về mục tiêu công việc, mục tiêu phát triển, hành vi (giá trị cốt lõi) và nhận xét toàn diện. Phần quản lý
     gồm bốn nhận xét của QLTT rồi nhận xét toàn diện của Quản lý cấp 2, Trưởng đơn vị; điểm hệ thống chép không có nhận xét nên
     không có ý. Phần nào chưa có thì một dòng xám nghiêng. Cuối khối ghi nội dung do AI tổng hợp, chỉ để tham khảo.
  Từ 04/10/2026 **QLTT cũng có nút AI Summary** ở cột Chức năng của danh sách (đứng trước nút bút / mắt), như LM2, HOD.
  Lưu ý về hồ sơ nộp bổ sung ở lần chưa có hình thức xử lý ghi `Nhân viên nộp Tự đánh giá trễ hạn n ngày làm việc - Lần nhắc thứ k.`;
  lần có hình thức thì dùng câu hình thức xử lý (§27.3).
  Dòng chưa có tự đánh giá và chưa có điểm QLTT thì không có nút. M-06 có mục `AI Summary` (cùng icon, chữ không
  khung, §40.3b) ở hàng nút của màn chi tiết, cho cả ba vai, cũng bấm mới chạy và mở cùng popup. Nội dung và popup viết một lần
  ở `assets/yer-ai.js` (`PMSYerAi.openSummary`), M-05 và M-06 cùng gọi. Không có bản summary cả team.
- **Trợ lý viết nhận xét `Cải thiện với AI` đã bỏ** (góp ý UT D3, 16/12/2026): các ô nhận xét của QLTT trên M-06 không còn nút này. AI của Quản lý chỉ
  còn AI Summary.
- Chế độ EN thì AI trả lời tiếng Anh.

## 15. Proxy View (Enh 7)

Chốt lại 29/12/2026, thay cơ chế xin đồng ý cũ.

- Cho HRBP, L&OD, Admin. Mục đích: xem đúng hiện trạng mục tiêu và đánh giá của người dùng để hướng dẫn, hỗ trợ.
- **Chỉ xem, không thao tác được:** mọi nút thao tác vô hiệu, nhãn `HRBP - Chỉ xem`.
- **Không cần người dùng đồng ý:** HRBP mở là xem được ngay, không gửi yêu cầu, không chờ phản hồi.
- Tự thoát sau 15 phút. Ghi audit log ngầm, không dựng màn log.
- Điểm vào: icon mắt trên từng dòng danh sách + nút trong màn chi tiết hồ sơ.

## 16. Export (Enh 4)

- Cho LM, HRBP, L&OD. Export được cả khi kỳ đang chạy.
- **File tổng hợp (Excel)**: 1 dòng/NV, dùng cho bulk.
- **File chi tiết (PDF)**: 1 file/NV - goal, nhận xét.
- **Không** kèm điểm LM2/HOD. File của LM và của HRBP giống nhau. LM thấy cột final rating trước publish.

## 17. Xóa mục tiêu (Enh 3)

- Chỉ NV xóa được, chỉ với goal `Lưu nháp` hoặc `Từ chối`.
- **Soft-delete**: ẩn khỏi danh sách NV, vẫn lưu để tra cứu và audit.
- Có dialog xác nhận, không bắt nhập lý do.

## 18. Tab và dữ liệu chưa lưu (Enh 11, 12)

Tab set: `Mục tiêu` - `Đánh giá giữa năm` - `Đánh giá cuối năm`. Không thêm tab.

Màn Nhân viên (chốt lại 27/09/2026, §18.4): nhãn trên tab **Đánh giá giữa năm** và **Đánh giá cuối năm**
nói **giai đoạn của kỳ**, giống nhau cho mọi nhân viên; tab **Mục tiêu** có nhãn theo việc cần làm khi
còn thiếu mục tiêu. Màn Quản lý giữ nhãn theo việc của vai đang xem (§47).
Tab chưa mở: viền đứt nét, tooltip `Bắt đầu từ dd/mm/yyyy`.

### 18.1 Cách hiển thị ba trạng thái của tab

Tab nghỉ **không để nền trắng**. Nền trang là `--z50` nên tab trắng chìm hẳn, đọc ra
thành chữ trôi nổi chứ không ra hình cái tab.

| Trạng thái | Nền | Viền | Chữ |
|---|---|---|---|
| Nghỉ | `--z100` | `--z300` liền | `--z700`, weight 600 |
| Trỏ tới | `--z0` | `--z400` liền | `--z900` |
| Đang chọn | `--brand-muted` | `--brand-ring` liền, kèm vạch `--brand` 3px ở đỉnh | `--brand`, weight 700 |
| Khóa | `--z50` | `--z300` đứt nét | `--z400` |

Đường kẻ chân dải tab dùng `--z300` (không phải `--z200`) để ra hình dải tab.
Tab khóa nhạt hơn tab nghỉ là cố ý: nhìn là biết bấm không được.

Nhãn trạng thái trên tab: 9.5px, cao 16px, đặt ở `top:-8px` để đứng trên mép trên
của tab như một dải ruăng. Cỡ 8px cũ quá nhỏ và vắt nửa ra ngoài, trông như bị lọt khỏi tab.

Cách hiển thị này áp cho cả `E-05` và `M-06`.

Không auto-save (ngoại lệ duy nhất: lúc hết phiên làm việc, §36.1). Có dữ liệu chưa lưu mà rời màn (đổi tab, đổi NV, breadcrumb, đóng tab trình duyệt, đổi kỳ) thì hiện dialog tiêu đề **Nội dung chưa được lưu**, có nút X đóng, 3 nút **cùng một hàng** căn phải:
`Rời đi, không lưu` (viền xám) - `Tiếp tục chỉnh sửa` (viền xám) - `Lưu nháp` (nền hồng, nút chính).
Không lặp lại cụm "chuyển tab" trong tên nút vì dialog dùng chung cho mọi cách rời màn.

## 18.2 Tab Đánh giá giữa năm: hai lý do "không có kết quả"

Chốt ngày 18/09/2026. Hai lý do khác hẳn nhau, cho ra **hai hành vi UI khác nhau**:

| Lý do | Tab |
|---|---|
| Onboard **sau 01/04/2026** → không thuộc kỳ giữa năm | **Khóa**, bấm không vào được, tooltip nêu lý do |
| Thuộc kỳ nhưng không hoàn tất bước bắt buộc (NV không làm, hoặc không có kết quả của Quản lý) | **Vẫn mở**, chỉ xem |

Nhãn tab của màn Nhân viên thì **không** phân biệt hai lý do: kỳ cuối năm đã mở nên kỳ giữa năm luôn
`Đã hoàn tất` với mọi người, kể cả người không có kết quả (§18.4, chốt 27/09/2026).

- Hạn onboard của kỳ giữa năm là `myrOnboardCutoff = 2026-04-01`, **khác** hạn của kỳ cuối năm
  (`onboardCutoff = 2026-10-01` ở §5). Một người có thể thuộc kỳ cuối năm mà không thuộc
  kỳ giữa năm — ví dụ onboard tháng 6.
- Luật suy từ model qua `p.myrEligible`, màn hình không tự kiểm tra lại ngày onboard.
- Đang đứng ở tab vừa bị khóa thì đưa về tab Mục tiêu, giống cách xử lý tab Đánh giá
  cuối năm ở §5.
- Hồ sơ để đối chiếu: `y15` (khóa) và `e6` (mở, không có kết quả), mở bằng deep link `E-05/index.html?demo=1&emp=y15`.
- Tab Đánh giá cuối năm không nhắc gì tới việc không có kết quả giữa năm (§40.5c).

## 18.3 Kết quả giữa năm đã hoàn thành khi Quản lý thay đổi

Chốt ngày 22/09/2026 cho trường hợp `nv04`: Quản lý trực tiếp tại kỳ giữa năm và
Quản lý trực tiếp hiện tại là hai người khác nhau.

Khi Nhân viên mở lại tab **Đánh giá giữa năm** từ `E-05`, hoặc Quản lý mở lại tab này
từ màn chi tiết `M-06`, box xanh trên cùng hiển thị thông tin ở cấp hồ sơ, trước các
nhóm mục tiêu:

- trạng thái `Đã hoàn thành Đánh giá giữa năm 2026`;
- `Quản lý trực tiếp tại kỳ giữa năm: Tên (domain)`;
- `Điểm tự đánh giá`;
- `Điểm cuối cùng` — không dùng `Điểm của QLTT` tại vị trí này.

Header nhân viên vẫn hiển thị Quản lý trực tiếp **hiện tại**. Người đã đánh giá giữa
năm là snapshot lịch sử bất biến trong kết quả MYR (`PMS_MYR[empId].lm1By`), không
suy từ `employee.mgr`. Không lặp tên người đánh giá tại từng mục tiêu.

Ở thời điểm mở kỳ cuối năm, MYR là dữ liệu lịch sử: nếu đã có `final`, tab luôn ở trạng
thái **Đã hoàn tất**, toàn bộ nội dung chỉ xem và không còn hành động Lưu nháp/Gửi lại.
Hồ sơ `y3` (Quản lý kỳ giữa năm khác kỳ cuối năm) dùng để kiểm tra box xanh này, qua tình huống `nv10`
(§46); tab Giữa năm chỉ là dữ liệu lịch sử khi đang ở một tình huống (MYR-SPEC §2a).

Box tham chiếu trên tab **Đánh giá cuối năm** chỉ hướng người dùng sang tab giữa năm;
không hiển thị người chấm tại đó. Như vậy thông tin lịch sử chỉ có một nguồn hiển thị
trong box xanh của tab **Đánh giá giữa năm**, tránh mâu thuẫn với Quản lý hiện tại.

### 18.4 Nhãn trên các tab đánh giá (E-05, M-05, M-06)

Chốt lại ngày 27/09/2026, thay bảng nhãn theo trạng thái hồ sơ. **Nhãn tab đánh giá không đổi theo
trạng thái của từng người**: mọi nhân viên cùng thấy một nhãn tại cùng một ngày. Việc cụ thể của từng
người (cần tự đánh giá, chờ Quản lý, thiếu mục tiêu…) nằm trong nội dung tab.

| Tab | Luật | Nhãn | Màu |
|---|---|---|---|
| Đánh giá cuối năm | `PMSYer.yerPhase(now)`: trước ngày mở Tự đánh giá | `Chưa mở` (tab khóa) | xám |
| | từ ngày mở tới trước ngày Công bố | `Cần hoàn tất` (đổi từ `Đang hoạt động` ngày 28/09/2026) | xanh |
| | từ ngày Công bố | `Đã hoàn tất` | xám |
| Đánh giá giữa năm | trước ngày mở kỳ cuối năm | `Đang hoạt động` | xanh |
| | kỳ cuối năm đã mở (chốt lại 04/10/2026: **chỉ theo ngày**, có hay không có tình huống demo) | `Đã hoàn tất`, **mọi người**, kể cả không có kết quả | xám |
| Danh sách mục tiêu | `PMSYer.goalAction(p)`: thiếu mục tiêu, chưa gửi Tự đánh giá, còn hạn Tự đánh giá, còn trong bốn lần nhắc, hoặc hết bốn lần nhắc nhưng chưa hết hạn QLTT (§27.4); mục tiêu đang chờ duyệt tính như chưa có nên nhãn vẫn hiện (chị chốt 16/12/2026) | `Cần thiết lập mục tiêu` cho mọi trường hợp thiếu (thiếu mục tiêu công việc, phát triển hay cả hai; chốt 23/10/2026, bỏ nhãn theo từng loại) | xanh, cùng kiểu nhãn `Cần hoàn tất` |
| | còn lại | không có nhãn | |

- Quá hạn Tự đánh giá thì nhân viên vẫn bổ sung mục tiêu ở tab này tới hết bốn lần nhắc (§27.1, chốt 07/10/2026); hết các
  lần nhắc thì tab không còn nhãn.
- Tab đầu đổi tên thành **`Danh sách mục tiêu`** (27/09/2026) ở E-05 và M-06. Tab rộng hơn nên nhãn dài nhất
  vẫn nằm gọn trong tab; nhãn neo mép trái (`left:5px`) và có `z-index:2` để không bị tab kế bên che chữ.
- Tab khóa vẫn giữ nhãn giai đoạn; lý do khóa nằm ở tooltip (`Không thuộc kỳ Đánh giá cuối năm 2026`,
  `Onboard sau 01/04/2026 nên không thuộc kỳ Đánh giá giữa năm 2026`, `Bắt đầu từ dd/mm/yyyy`).
- Luật và câu chữ nằm ở **`PMSYer.cycleTabLabel(cycle, now, lang, empId)`** trong `assets/yer-model.js` (chốt 30/09/2026),
  trả về `{ text, past }`; `past` thì nhãn xám (`.yer-past-cycle-label`), không thì xanh.
- **Màn Quản lý dùng đúng nhãn này** (chốt 30/09/2026): tab Đánh giá giữa năm và Đánh giá cuối năm ở M-05 (`#cy-1-lbl`,
  `#cy-2-lbl`) và M-06 (`#tablbl-myr`, `#tablbl-yer`) cùng câu chữ, cùng màu với E-05. Không đặt nhãn riêng theo vai hay
  theo hồ sơ (đã bỏ `managerTabLabel` với các nhãn `Cần đánh giá`, `Đã hoàn thành`, `Cần phê duyệt`, `Đã có kết quả`).
  Việc của từng vai nằm trong nội dung tab. Danh sách M-05 không gắn với một nhân viên nên không truyền `empId`.

## 19. Song ngữ

- Toggle VI/EN ở topbar góc phải. Mặc định tiếng Việt. Nhớ lựa chọn giữa các màn.
- Chỉ dịch label hệ thống. Nội dung người dùng nhập (goal, nhận xét, response) giữ nguyên.
- Trưởng đơn vị (HOD) tiếng Anh là **Head of Division** (theo `docs/shared/PM Process.md`, chốt 15/12/2026), không dùng Head of
  Department. Nhãn "Hình thức xử lý" tiếng Anh là **Consequence** như file noti.

### 19.1 Thuật ngữ trên màn (chốt 15/12/2026, sau UT)

Áp dụng cho chữ hiển thị tiếng Việt ở **mọi tab** của E-05, M-05, M-06 (Mục tiêu, Giữa năm, Cuối năm), kể cả màn Nhân viên, và màn
H-08 của HRBP (chị chốt 15/12/2026: tiêu đề cột, file mẫu tải điểm, popup chi tiết; nút `Bộ lọc`).
Tiếng Anh giữ nguyên tới lượt rà tiếng Anh (G2). Thanh demo giữ chữ cũ (chị chốt).

| Cũ | Mới |
|---|---|
| Quản lý trực tiếp | QLTT |
| Quản lý cấp 2 | QL cấp 2 (không viết QL2) |
| LM1, LM2 (nút chọn vai, nhãn điểm, file mẫu, tooltip ở M-05 mọi tab) | QLTT, QL cấp 2 (sửa nốt 15/12/2026; tab Giữa năm dùng `myrRoleLabel`) |
| Trưởng đơn vị | HOD |
| LWD, Ngày làm việc cuối cùng | Ngày làm cuối (tag M-05 `Ngày làm cuối: dd/mm/yyyy`) |
| Split View | Đổi chế độ xem |
| Direct reports / Indirect reports | NV báo cáo trực tiếp / NV báo cáo gián tiếp |
| WHAT / HOW / Development (trong câu hướng dẫn) | Mục tiêu công việc / Mục tiêu hành vi / Mục tiêu phát triển |
| Quản lý (nói về người đánh giá trực tiếp, màn E-05) | QLTT (G1, 16/12/2026) |
| vẫn chỉnh sửa được tới hết, chỉnh sửa được tới, có thể tiếp tục chỉnh sửa tới hết | có thể chỉnh sửa tới **18:00 ngày dd/mm/yyyy** (G1) |
| tự đánh giá (tên bước, tên nút) | Tự đánh giá (`Gửi Tự đánh giá`). Nhãn trạng thái và tag dạng động từ giữ chữ thường: `NV đã tự đánh giá`, `Không tự đánh giá` (G1) |
| Không cần / Không yêu cầu tự đánh giá | Không bắt buộc Tự đánh giá (G1) |
| phê duyệt, chấm (tour) | duyệt, chọn điểm / đánh giá (G1) |

Mã loại trong file mẫu import (`WHAT`, `DEVELOPMENT`, tên sheet) là giá trị kỹ thuật, giữ nguyên. Câu chữ trích dẫn trong spec này
viết trước ngày 15/12/2026 còn dùng tên cũ; đọc theo bảng trên (lượt rà wording G1 sẽ cập nhật lại từng câu).

## 20. Dữ liệu prototype

- Nguồn chung: `assets/employees-data.js` (16 NV, MYR scores, self/LM eval) - **không sửa** để snapshot MYR khớp màn Goal và MYR đã duyệt.
- YER thêm ở `assets/yer-data.js`: 8 NV mới + `window.PMS_YER` + 20 tình huống.
- Lưu trạng thái thao tác: `localStorage` qua `assets/yer-store.js` (lớp lưu trữ tách riêng, đổi sang backend chỉ sửa file này).
- Thanh Demo Control: đổi vai trò, time machine theo ngày hệ thống, chọn nhân sự, reset. Phím tắt `D` để ẩn/hiện.
- Deep link: `?role=lm&date=2027-02-10&emp=e7`.

## 21. Thứ tự dựng màn hình

| Cụm | Nội dung | Enhancement | Trạng thái |
|---|---|---|---|
| 0 | Seed data, Demo Control, time machine, store, song ngữ, spec | nền | Xong |
| 1 | Rating selector, tab, popup dữ liệu chưa lưu | 10, 11, 12 | Xong |
| 2 | Màn Nhân viên `E-05`: tự đánh giá, xem kết quả, thai sản, xóa mục tiêu (Employee Response đã bỏ, §10; snapshot MYR đã thay bằng §28) | 2, 3, 8 | Xong |
| 3 | Màn Quản lý gộp LM/LM2/HOD: danh sách và chấm điểm. Còn lại (upload, duyệt điểm hiệu chuẩn, AI Copilot) chuyển sang đợt 3b ở §38 | 1, 6, 8, 9 | Xong |
| 4 | HRBP / L&OD / TR / HR Director: danh sách, chi tiết, export, proxy view, upload điểm cuối | 4, 7 | Chưa làm |

Kèm theo: `YER-demo/index.html` (bảng điều hướng 38 tình huống, §46) và `YER-DEMO-SCRIPT.md` (kịch bản trình bày) - làm ở cụm 4.

## 22. File đã tạo ở cụm 0

| File | Vai trò |
|---|---|
| `assets/yer-data.js` | 8 nhân sự mới, mục tiêu phát triển bổ sung, dữ liệu MYR cho nhân sự mới, sự kiện YER, 38 tình huống (§46), timeline, thang điểm |
| `assets/yer-store.js` | Lớp lưu trữ (localStorage). Đổi sang backend chỉ sửa phần DRIVER |
| `assets/yer-model.js` | Suy ra trạng thái theo ngày hệ thống: chép điểm QLTT sang QL cấp 2 khi cùng người, điều kiện tham gia, quyền xem, trạng thái danh sách |
| `assets/yer-i18n.js` | Từ điển VI/EN theo nhóm màn hình + nút chuyển ngôn ngữ |
| `assets/yer-demo.js` | Thanh Demo Control: vai trò, nhân sự, ngày hệ thống, reset. Phím `D` ẩn/hiện |
| `YER-demo/index.html` | Bảng điều hướng tình huống + bảng kiểm trạng thái suy ra |

## 23. File đã tạo ở cụm 1

| File | Vai trò |
|---|---|
| `assets/yer-ui.js` | `PMSUi.rating` (hàng nút điểm + định nghĩa), `PMSUi.tabs` (tab chu kỳ có trạng thái), `PMSUi.dirty` (cảnh báo chưa lưu), `PMSUi.dialog`, `PMSUi.toast` |
| `YER-demo/components.html` | Trang review 3 component nền tảng |

Ghi chú kỹ thuật:
- `PMSUi.rating(el, {step:'int'|'half', value, readonly, label, required, onChange})` - `int` cho điểm mục tiêu, `half` cho điểm toàn diện.
- `PMSUi.tabs(el, {active, items:[{key,label,state,disabled,openFrom,dot}], onSelect})` - tự gọi `PMSUi.dirty.guard` trước khi đổi tab.
- `PMSUi.dirty.watch(scope)` bắt mọi input/textarea/select/contenteditable; `PMSUi.dirty.onSaveDraft(fn)` gắn hành vi lưu nháp của từng màn.

## 24. File đã tạo ở cụm 2

Màn Nhân viên của YER **không phải màn mới**. Nó là **tab End-Year Review nằm trong chính màn `E-01`**
(Mục tiêu và Đánh giá cá nhân), dùng lại nguyên ngôn ngữ thiết kế của tab Mid-Year Review:
breadcrumb, emp-chip, chọn chu kỳ, tab bar, toolbar Lưu nháp / Gửi tự đánh giá, `stepper-card`,
`info-note`, `rv-section` + `rv-grid`, cặp `scmt-panel` cho nhận xét NV và QLTT, `overall-card`,
`submit-banner`.

| File | Vai trò |
|---|---|
| `E-05/index.html` | Bản sao `E-01` với tab End-Year Review được bật và mở sẵn. Tab Mục tiêu và Mid-Year giữ nguyên nội dung đã duyệt của `E-01` |
| `assets/yer-employee.js` | Render toàn bộ nội dung tab End-Year Review theo dữ liệu và ngày hệ thống |

Nội dung tab End-Year Review theo thứ tự: toolbar (có nút Tiến trình đánh giá, §40.3b) → banner trạng thái →
banner đặc thù (thiếu mục tiêu, thai sản) → 3 nhóm mục tiêu → Đánh giá toàn diện.

Quy ước riêng của màn Nhân viên:
- **Không có dải quy trình** (bỏ 08/10/2026). Các bước nằm trong nút Tiến trình đánh giá (§40.3b), chỉ 5 bước nhân viên cần biết:
  Tự đánh giá, Quản lý trực tiếp, Quản lý cấp 2, Trưởng đơn vị, Công bố kết quả.
  Hai bước nội bộ của HR (Total Reward tải điểm, HR Director duyệt) không hiển thị cho nhân viên.
- **Có khối Lưu ý** ngay dưới hàng thao tác (sửa ngày 16/09/2026, xem §40).
  **Không có khối Kết quả kỳ giữa năm** — kết quả đó để ở tab Đánh giá giữa năm.
- **Không có card Điểm cuối cùng riêng**. Sau khi nộp, banner trạng thái luôn hiện **`Điểm tự đánh giá`** và
  **`Điểm cuối cùng`** (chị chốt 05/10/2026, như M-06): `—` kèm tooltip cho tới khi công bố, công bố rồi thì là số điểm,
  không kèm tên mức. Banner luôn có nút tải xuống (chọn PDF hoặc Excel, §42).
- Ô nhận xét ở trạng thái chỉ xem giữ nguyên khung `ev-editor-wrap`, bỏ thanh công cụ, nền xám nhạt.

Quy ước dữ liệu ghi vào store:
- `acts[emp].selfDraft` - bản nháp tự đánh giá, không tính là đã gửi.
- `acts[emp].self` - bản đã gửi, có `at` nên model coi là đã submit.
- `acts[emp].deletedGoals.ids` - danh sách mục tiêu đã xóa mềm.

Khi gộp vào sản phẩm thật, toàn bộ tab này chuyển thẳng vào `E-01`, `E-05` chỉ là bản dựng để review.

Bổ sung ngày 27/09/2026 theo code:
- Khối cảnh báo thiếu mục tiêu có hai biến thể. Còn trong hạn tự đánh giá: tiêu đề
  `Bạn chưa đủ điều kiện thực hiện đánh giá cuối năm`, câu cuối dẫn sang tab Mục tiêu.
  Đã hết hạn: tiêu đề `Bạn không thể thực hiện Tự đánh giá cuối năm`, câu cuối ghi hồ sơ được ghi nhận là
  Dừng quy trình. Cả hai biến thể **không có nút riêng** (bỏ 28/09/2026); câu chữ hiện tại ở §40.5a.
  Từ 28/09/2026, hết cả hạn nộp bổ sung thì không dùng biến thể này mà dùng khối vàng `.yer-late-closed` (§27.1);
  biến thể hồng hết hạn chỉ còn cho hồ sơ ngoài luồng nộp bổ sung. Từ 18/10/2026, hồ sơ thai sản **không dùng** biến thể này nữa
  (nhân viên không còn việc gì phải làm, và chữ `Dừng quy trình` là trạng thái dừng quy trình): xem §40.5b.
- Hết hạn tự đánh giá mà chưa gửi (không thai sản, không thiếu mục tiêu): một khối `Thời gian nộp trễ đã
  kết thúc lúc 18:00 ngày dd/mm/yyyy`, ngày là hạn nộp bổ sung ở §27.1. Không hiện khi đã có khối cảnh
  báo thiếu mục tiêu, để không thành hai box (§40.5a).
- **Ô của QLTT khi chưa có nội dung** (G1, chị chốt 16/12/2026; `lmEmptyText`), một câu chung cho ba ô nhận xét nhóm và ô Đánh giá toàn diện:
  | Thời điểm | Câu |
  |---|---|
  | Giai đoạn Tự đánh giá (bước QLTT chưa mở), đã gửi hay chưa, kể cả thai sản (chị chốt 17/12/2026) | `QLTT bắt đầu đánh giá từ ngày **dd/mm/yyyy**` (ngày mở bước QLTT) |
  | Bước QLTT đã mở, nhân viên đang trong các lần nhắc, chưa nộp | `QLTT sẽ đánh giá sau khi bạn gửi` |
  | Đã gửi; hết 4 lần nhắc; thai sản (không bắt buộc Tự đánh giá) | `QLTT chưa đánh giá` |
  | Hết hạn QLTT mà QLTT không đánh giá (§6), hoặc quy trình đã dừng | `QLTT không đánh giá` |
- Banner sau công bố: tiêu đề `Đã công bố kết quả đánh giá cuối năm 2026`. Nút tải xuống chỉ có icon, có tooltip (§42).
- Ô bắt buộc khi gửi tự đánh giá: điểm từng mục tiêu chưa khóa (§13.1), nhận xét nhóm công việc và phát
  triển khi nhóm đó có mục tiêu, điểm cả năm giá trị cốt lõi, nhận xét nhóm hành vi, điểm và nhận xét toàn
  diện. Hộp thoại báo thiếu và viền đỏ các ô còn thiếu: xem §41.1.

---

# PHẦN II — ENHANCEMENT 2H2026

> Nguồn: `YER Enhancement 2H2026.docx` (PMS Enhancement Proposal – 2H 2026).
> Chốt ngày 16/09/2026. Phần này **đè lên** Phần I ở những chỗ ghi rõ "thay §x".

## 25. Quy ước mã số

File đề xuất đánh mã `E01`–`E15`. Repo đã dùng `E-01`, `E-05` làm **mã màn hình**, và
Phần I dùng `Enh 1`–`Enh 12` làm mã yêu cầu. Ba bộ mã này khác nhau hoàn toàn.

Để khỏi nhầm, từ đây mã của file đề xuất luôn viết đủ tiền tố **`ENH-E02`**, `ENH-E13`…
Không viết tắt thành `E02`. Mã màn hình giữ nguyên dạng có gạch: `E-01`, `E-05`, `M-01`, `M-02`.

## 26. Danh mục enhancement và màn hình bị chạm

| Mã | Tên gọn | Nhóm | Màn hình |
|---|---|---|---|
| ENH-E13 | Thang điểm và cách chọn mức | Must | nền dùng chung |
| ENH-E14 | User journey khi vào màn YER | Must | nền dùng chung |
| ENH-E15 | Cảnh báo dữ liệu chưa lưu | Must | nền dùng chung |
| ENH-E05 | Đóng băng mục tiêu trong kỳ YER | Must | `E-05`, màn Quản lý |
| ENH-E03 | Điều hướng sang kết quả Mid-Year | Must | màn Quản lý |
| ENH-E10 | Nghỉ thai sản | Must | `E-05`, màn Quản lý |
| ENH-E02 | Nộp trễ và trả về gối đầu | Must | `E-05`, màn Quản lý |
| ENH-E01 | Tự lọc danh sách nhân viên cần đánh giá | Must | màn Quản lý |
| ENH-E06 | Báo cáo tổng hợp theo từng nhân viên | Must | màn HR |
| ENH-E09 | Proxy View | Must | màn HR |
| ENH-E08 | AI Performance Copilot | Should | màn Quản lý |

## 27. ENH-E02 — Nộp trễ và trả về gối đầu

Hai luồng riêng, không trộn vào nhau.

### 27.1 Nhân viên nộp bổ sung Tự đánh giá sau hạn

**Chốt lại 07/10/2026, thay rule nộp bằng file.** Bản rule cũ (nhân viên tải template, điền cả mục tiêu và Tự đánh giá vào một
file, mục tiêu trong file không qua duyệt) giữ ở **bản lưu trữ** `archive/yer-nop-tre-v1/` (E-05 và M-06, đóng băng, chỉ để tham
khảo, xem README của module). Cách tính bốn lần nhắc, hạn và hình thức xử lý **không đổi** (§27.3).

**Rule mới:**

1. Quá hạn Tự đánh giá mà chưa gửi thì hệ thống ghi nhận là **hồ sơ nộp trễ hạn**.
2. Thiếu mục tiêu, hoặc muốn sửa mục tiêu, nhân viên vào tab `Danh sách mục tiêu` tạo mục tiêu và **gửi Quản lý trực tiếp duyệt
   như bình thường**. QLTT duyệt trong timeline của bước QLTT.
3. **Nhân viên trễ hạn được `Thu hồi` mục tiêu đã duyệt miễn là chưa nộp** (chị chốt 30/12/2026, thay rule khóa 07/10/2026). **Chỉ nộp
   được 1 lần duy nhất; nộp xong thì không thu hồi được nữa** (`PMSYer.goalRecallLocked(p)`, `goalsLocked(p)`). Popup thu hồi nêu rõ hạn lần nhắc
   không đổi. QLTT vẫn `Yêu cầu cập nhật` được (M-01b, M-06).
4. **Mục tiêu nộp trễ:** mọi lần gửi duyệt sau hạn Tự đánh giá (tạo mới, hoặc sửa và gửi lại sau `Yêu cầu cập nhật`) gắn nhãn
   `Mục tiêu nộp trễ`, tính theo **ngày gửi duyệt**. Nhãn đỏ ngắn (`PMSUi.lateGoalChip`, `.yer-late-goal`, tông `--err` như nhãn
   `Trễ hạn`, DS §19 rule 24), tooltip `Gửi duyệt ngày dd/mm/yyyy, sau hạn Tự đánh giá`. Hiện ở tab Danh sách mục tiêu của E-05, bảng
   mục tiêu tab Đánh giá cuối năm của E-05 và M-06, màn duyệt mục tiêu M-01b. Nhãn vẫn giữ sau khi mục tiêu được duyệt.
5. Đủ mục tiêu đã duyệt thì nhân viên làm Tự đánh giá **ngay trên tab Đánh giá cuối năm** như bình thường, luôn có nhãn nộp trễ.
6. Đủ một mục tiêu công việc và một mục tiêu phát triển đã duyệt là gửi được, kể cả còn mục tiêu đang chờ duyệt. Mục tiêu duyệt
   sau ngày gửi không vào bản Tự đánh giá và không được đánh giá (`reviewGoals` bỏ mục tiêu có `approvedAt` sau `self.at`).
7. **Chỉ gửi một lần**, không thu hồi, không chỉnh sửa. Gửi xong hệ thống hiện rõ đã nộp trễ, lần nhắc và hình thức xử lý nếu có.

**Ai vào luồng này.** Mọi nhân viên chưa tự đánh giá trong bốn lần nhắc, **bất kể tình trạng mục tiêu**. Hai trường hợp KHÔNG vào:
**đã nghỉ việc** (hồ sơ chỉ để tra cứu) và **đang nghỉ thai sản** (§12 miễn Tự đánh giá, nhãn tab giữ `Không yêu cầu tự đánh giá`,
chốt 17/09/2026, nhân sự mẫu `e4`).

**Dữ liệu và luật ở model** (`assets/yer-model.js`):

- Mục tiêu gửi duyệt trong kỳ ghi ở seed `goalEvents` của hồ sơ: `{ id, type, title, result, prio, s, e, sentAt, approvedAt, updateAt }`.
  `PMSYer.goalsAt()` dựng danh sách mục tiêu tại ngày đang xem (`p.goals`): trước `sentAt` mục tiêu mới chưa tồn tại; từ `updateAt`
  (QLTT yêu cầu cập nhật) tới `sentAt` là `update`; từ `sentAt` là `pending`; từ `approvedAt` là `approved`; `late` khi `sentAt` sau
  hạn Tự đánh giá. Cùng id thì thay mục tiêu sẵn có. Điều kiện tham gia (`eligibility`) và `reviewGoals` đọc `p.goals`.
- Bản nộp bổ sung không lưu riêng: `p.lateSubmission` suy từ bản Tự đánh giá có `self.at` sau hạn (`{ at, time }`), lần nhắc là
  `lateRound(self.at)`. Không còn `lateSubmission`, `importedGoals`, `fileName`, `source: 'file-import'`.
- `selfAssessmentState(p).mode === 'late'`: chưa gửi, quá hạn, còn lần nhắc, không thai sản. `canEdit` ngay (không có bước xác nhận
  đã đọc, chị bỏ 07/10/2026); đủ mục tiêu mới `canSubmit`. Gửi sau hạn thì `locked`, không mở lại.
- Trạng thái danh sách (§47): chưa nộp mà còn trong bốn lần nhắc là `Chưa tự đánh giá` (xám, chị chốt 21/12/2026); đã nộp là `Chờ QLTT đánh giá` kèm tag
  `Nộp trễ n ngày`.
- `PMSYer.pendingGoals(p)`: mục tiêu đang chờ duyệt, cho popup gửi và khối chờ của M-06.

**Giao diện khi quá hạn (E-05)**, chị chốt lại cấu trúc 07/10/2026: thông tin MECE, gọn; trước là thông tin, sau là việc cần làm;
không lặp ý; **không có ô xác nhận đã đọc**.

1. Tab Đánh giá cuối năm hiển thị **như nhân viên bình thường**: nút Tiến trình đánh giá, ba nhóm mục tiêu, khối Đánh giá toàn diện; các ô
   nhập được ngay, `Lưu nháp` và `Gửi tự đánh giá` như luồng chuẩn (bản nháp lưu từ trước hạn vẫn giữ để làm tiếp). Không dựng thêm
   khối cảnh báo thiếu mục tiêu: khối quá hạn đã nói.
2. Trên cùng là **một khối thông báo** vàng. **Câu chữ của cả luồng nộp trễ** (C6, chị chốt 16/12/2026, thay bản 07/10/2026):
   Dùng chung hai màn. Luật và câu chữ ở model (`lateChip`, `lateIfNowHtml`, `lateIfNotHtml`, `LATE_TEXT`), E-05 và M-06 chỉ ghép. Nguyên tắc:
   - tiêu đề là **ai cần làm gì và hạn chót**; các dòng dưới không lặp lại ý của tiêu đề;
   - **nhãn đỏ** luôn nói rõ ai trễ (chị chốt 16/12/2026): màn Quản lý `NV trễ hạn n ngày làm việc - lần nhắc thứ k`, màn Nhân viên `Bạn trễ hạn …`; ngay dưới tiêu đề, dùng cho cả lúc đang quá hạn, đang chờ nộp và sau khi nộp;
   - hình thức xử lý **ghi đủ nguyên văn** ở mọi chỗ đủ chỗ (box, popup), không tự rút gọn; chỉ danh sách điểm trên bảng M-05 dùng câu ngắn (§47); lần nhắc **chưa áp dụng** hình thức nào thì **không có dòng** (lần 1, 2);
   - không ghi ngày giờ của lần nhắc sau; không nhắc hạn đã qua;
   - chỉ người **thiếu mục tiêu tối thiểu** mới được nhắc bổ sung mục tiêu, nói rõ thiếu loại nào.

   | Tình huống | Tiêu đề | Các dòng |
   |---|---|---|
   | Đang quá hạn, E-05 (`nv06`, `nv12`-`nv15`, `nv22`-`nv24`) | `Bạn cần nộp bổ sung Tự đánh giá cuối năm - hạn chót **18:00 ngày [hạn lần k]**` | Thứ tự chị chốt 21/12/2026: **ngay dưới nhãn trễ** là hình thức xử lý (chữ thường, mỗi câu một dòng): (lần 3, 4) `**Nếu nộp ở lần nhắc này:** [hình thức]` / (lần 2, 3) `**Nếu không nộp, chuyển sang lần nhắc thứ k+1:** [hình thức]`; (lần 4) `**Nếu không nộp:** Hệ thống sẽ không nhận bản nộp bổ sung và Công ty có thể đánh giá, áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động.` **Cách một khoảng** (12px, chị chốt 21/12/2026) rồi **bên dưới** là việc cần làm: đủ mục tiêu thì một dòng `Bạn chỉ được gửi **1 lần**, không chỉnh sửa sau đó.`; thiếu mục tiêu thì ba dòng như dòng 2 của §40.5a, dòng cuối gộp lưu ý: `Sau khi mục tiêu được duyệt, bạn hoàn thành và gửi. Lưu ý rằng, bạn chỉ được gửi **1 lần**, không chỉnh sửa sau đó.` Hai dòng trở lên mới có gạch đầu dòng. Áp dụng mọi box nộp trễ của nhân viên. |
   | Đang chờ nộp, M-06 (`lm09`-`lm13`) | `Đang chờ nhân viên nộp bổ sung Tự đánh giá - hạn chót …` | Cùng thứ tự với E-05 (chị chốt 21/12/2026): các câu hình thức xử lý ngay dưới nhãn trễ, chữ thường; dòng mục tiêu còn thiếu đứng sau. (thiếu) `Nhân viên còn thiếu **[loại]** được duyệt.` / (lần 3, 4) `**Nếu nộp ở lần nhắc này:** …` / `**Nếu hết 4 lần nhắc mà không nộp:**` (lần 4 `**Nếu không nộp:**`) đủ mục tiêu `QLTT đánh giá từ ngày **[ngày sau hạn lần nhắc 4]** tới hạn chót **18:00 ngày [hạn QLTT]**.` (`Y.lateReviewFrom`, chị chốt 16/12/2026), thiếu `QLTT duyệt mục tiêu và đánh giá từ ngày … tới hạn chót …. Quá hạn này mà QLTT không đánh giá, trên hệ thống, quy trình Đánh giá cuối năm của nhân viên sẽ dừng và các cấp quản lý không thể tiếp tục đánh giá.` |
   | Đã nộp, hai màn (`nv16`-`nv19`, `lm14`-`lm16`, `lm19`) | theo §42 | nhãn đỏ rồi `**Hình thức xử lý:** …` (lần 3, 4), mỗi thứ một dòng, chung một vùng ở tầng dưới. **Luôn có ở mọi bước**, mọi vai xem, kể cả sau khi công bố |
   | Hết 4 lần nhắc, đủ mục tiêu (`nv20`, `lm08`) | theo §42: E-05 `Đang chờ QLTT (domain) đánh giá - hạn chót …`, M-06 `QLTT cần hoàn thành đánh giá - hạn chót …` | M-06: `Nếu quá hạn chót mà QLTT không đánh giá: trên hệ thống, quy trình Đánh giá cuối năm của nhân viên sẽ dừng và các cấp quản lý không thể tiếp tục đánh giá.` (theo noti, chị chốt 16/12/2026); rồi nhãn đỏ `Bạn (NV) không nộp bổ sung Tự đánh giá sau 4 lần nhắc`; E-05 `**Hình thức xử lý do bạn không hoàn thành Tự đánh giá:** …`, M-06 `**Hình thức xử lý cho nhân viên do không hoàn thành Tự đánh giá:** …` (cùng nhãn với box dừng quy trình, chị duyệt 21/12/2026), câu là `Công ty có thể đánh giá và áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động.` Nhãn và hình thức xử lý **giữ ở mọi bước sau** (chị chốt 16/12/2026) |
   | Hết 4 lần nhắc, thiếu mục tiêu (`nv21`, `lm17`) | E-05 `Bạn chưa đủ mục tiêu để được đánh giá cuối năm` (tiêu đề là tình trạng, không ghi hạn chót, chị duyệt 21/12/2026); M-06 `Quản lý trực tiếp cần hoàn thành đánh giá - hạn chót …` | Nhãn đỏ và hình thức xử lý (nhãn như dòng trên) ngay dưới tiêu đề. Bên dưới ba dòng, mỗi dòng một chủ thể theo thứ tự thời gian (chị duyệt 21/12/2026). E-05: `Bạn bổ sung **[loại]** và gửi Quản lý trực tiếp duyệt tại tab Danh sách mục tiêu.` / `Sau khi mục tiêu được duyệt, Quản lý trực tiếp sẽ đánh giá cuối năm cho bạn trước **18:00 ngày [hạn QLTT]**.` / `Nếu quá hạn chót trên mà Quản lý trực tiếp chưa đánh giá, quy trình Đánh giá cuối năm của bạn sẽ dừng trên hệ thống.` M-06 (tiêu đề đã ghi đủ tên vai nên hiện `QLTT`): `Nhân viên đang thiếu **[loại]**: QLTT nhắc nhân viên bổ sung và duyệt tại tab Danh sách mục tiêu.` / `Sau khi duyệt mục tiêu, QLTT đánh giá và gửi trước hạn chót trên.` / `Nếu quá hạn chót mà QLTT không đánh giá, quy trình Đánh giá cuối năm của nhân viên sẽ dừng và các cấp quản lý không thể tiếp tục đánh giá trên hệ thống.` |
   | Dừng quy trình, hai màn (`nv25`, `nv29`, `lm27`, `lm32`) | `Dừng quy trình đánh giá cuối năm - không có điểm trên hệ thống` | một lý do chung cho mọi trường hợp, **không nói thiếu mục tiêu** (chị chốt 16/12/2026): `**Lý do:** Bạn (Nhân viên) không nộp bổ sung Tự đánh giá sau 4 lần nhắc và QLTT không đánh giá trước hạn chót **18:00 ngày [hạn QLTT]**.` / `**Hình thức xử lý:** …` (thai sản thì không có dòng này) |
   | Vai quản lý quá hạn mà không đánh giá (`lm21`, `lm2-06`, `hod04`) | theo §42 | không có dòng nào nói về vai đó (chị chốt 16/12/2026) |

   Box quá hạn của E-05 viết mỗi ý một dòng, **không gạch đầu dòng** (chị chốt 16/12/2026).
   Câu hình thức xử lý (VN, EN) dùng đúng câu của file noti "PMS Notification - Nộp trễ Tự đánh giá (YER)" (chốt 15/12/2026); sửa câu thì sửa cả file noti.
   Từ khóa in đậm (`LATE_KEYWORDS`). Câu về nhãn Mục tiêu nộp trễ nằm ở khối `Lưu ý` của tab Danh sách mục tiêu, không lặp ở đây.
3. **Popup xác nhận nộp** (C6, chị chốt 16/12/2026), cùng kiểu popup xác nhận gửi thường (§8), tiêu đề `Xác nhận nộp bổ sung Tự đánh giá cuối năm`, mỗi ý một gạch:
   `Bạn chỉ nộp được **một lần**. Sau khi nộp, bạn **không thể thu hồi hoặc chỉnh sửa**.` (box đầu tab nhắc cùng ý trong dòng `Lưu ý`) / `Hồ sơ được ghi nhận
   **trễ n ngày làm việc**, nộp ở **lần nhắc thứ k**.` / `**Hình thức xử lý:** …` nếu có / `Còn **n mục tiêu đang chờ QLTT duyệt**, sẽ không được đánh giá trong bản này.`
   nếu có. Nút `Kiểm tra lại` và `Nộp bổ sung`. Còn thiếu ô bắt buộc thì popup thiếu thông tin hiện trước. Nộp xong màn cuộn tới banner.

**Tab Danh sách mục tiêu của hồ sơ trễ hạn** (`PMSUi.goalTab`, dùng chung E-05 và M-06; hồ sơ khác giữ bản tĩnh của module Goal setting):
dựng lại từ `p.goals` với trạng thái thật (`Chờ duyệt`, `Đã duyệt`, `Cần cập nhật`, `Nháp`) và nhãn `Mục tiêu nộp trễ`. Khối `Lưu ý` đổi thành:
- E-05 (`PMSUi.lateGoalNote`, viết lại 30/12/2026 theo rule thu hồi mới), ba tình trạng: **chưa nộp** thì nhắc nhãn `Mục tiêu nộp trễ`, thu hồi
  được trước khi nộp và chỉ nộp 1 lần; **đã nộp** thì mục tiêu đã khóa, không tạo, sửa, thu hồi (`data-goal-locked`); **hết 4 lần nhắc** thì không
  thu hồi được (`data-recall-locked`), vẫn bổ sung mục tiêu còn thiếu. Khi còn việc cần làm, câu này nằm trong dải nhắc ở đầu tab (§40.5a).
- M-06 (QLTT): giữ nguyên câu của bản 07/10/2026 (chị chốt 30/12/2026 không sửa màn mục tiêu phía Quản lý), có hạn duyệt `tới hết 18:00 ngày [hạn QLTT]`. `Chờ duyệt` có `Duyệt`, `Yêu cầu cập nhật`;
  `Đã duyệt` có `Yêu cầu cập nhật`; hai nút mở M-01b của nhân viên. Quản lý cấp 2, Trưởng đơn vị chỉ xem.
- M-01b: hồ sơ trễ hạn (`?emp=`) đọc mục tiêu từ `p.goals`, có nhãn `Mục tiêu nộp trễ`; mục tiêu `Đã duyệt` có thêm `Yêu cầu cập nhật`
  (bảng và chân popup chi tiết), GOAL-SPEC GS-50.

**Tình huống demo còn hạn có `goalsFromData`** (chị chốt 23/10/2026, áp cho `nv02`, `nv03`, `nv04` từ 16/12/2026 để khớp với box báo thiếu mục tiêu; E-05): tab Danh sách mục tiêu cũng dựng từ
`p.goals` để khớp với nhãn tab và khối Lưu ý, thay cho bản tĩnh của module Goal setting (`PMSYer.goalTabFromData(p)`, tùy chọn
`fromData` của `PMSUi.goalTab`). Hồ sơ còn hạn nên **không khóa `Thu hồi`** và giữ khối `Lưu ý` gốc của tab. M-06 không dùng tùy chọn này.
Muốn áp cho tình huống khác thì thêm `goalsFromData: true` vào tình huống đó.

**Sau khi nộp**, hồ sơ chuyển thẳng sang bước Quản lý trực tiếp:

- Trạng thái danh sách và nhãn tab: `Nộp trễ hạn - Chờ Quản lý`.
- Banner theo §42, nhãn đỏ và dòng hình thức xử lý theo bảng câu chữ ở trên. Số ngày trễ đếm theo **ngày làm việc** (§27.3); chỉ ghi lần nhắc thứ mấy, **không ghi
  tổng số lần** (không dùng `k/4`). Không có nút `Chỉnh sửa`, không có `Lịch sử chỉnh sửa`. Nhãn đỏ và hình thức xử lý luôn có, kể cả sau khi công bố kết quả.
- Màn Quản lý chấm như luồng chuẩn. Banner nộp trễ của M-06 (§48) không còn câu nhân viên xác nhận mục tiêu trong file.

**Hết cả bốn lần nhắc mà chưa nộp** có ba trường hợp (chị chốt 08/10/2026). Màn Nhân viên chỉ còn một khối vàng `.yer-note.yer-late-closed`,
các ô chỉ xem, không dựng khối `Lưu ý`:

| Trường hợp | Tình huống | Kết quả |
|---|---|---|
| Đủ mục tiêu, còn trong timeline QLTT | `nv20` - `lm08` | bị xử lý nhưng QLTT vẫn đánh giá |
| Thiếu mục tiêu, còn trong timeline QLTT | `nv21` - `lm17` | **chưa dừng**: nhân viên bổ sung mục tiêu, QLTT duyệt rồi đánh giá (§27.4) |
| Hết hạn QLTT vẫn thiếu mục tiêu | `nv29` - `lm32` | **Dừng quy trình** (nhãn và box) |
| Đủ mục tiêu nhưng QLTT không đánh giá tới hết hạn | `nv25` - `lm27` | **Dừng quy trình** (nhãn và box) |

Câu chữ ở bảng trên (C6).
Ô `Đánh giá của Quản lý trực tiếp` của hồ sơ dừng ghi `Trên hệ thống, quy trình đã dừng nên các cấp quản lý không đánh giá` (không ghi `Quản lý tiếp tục
đánh giá theo quy trình`, tránh ngược với khối vàng).
Mô hình: `stopped` chỉ khi đã hết hạn QLTT mà cả nhân viên và QLTT đều không có đánh giá, bất kể đủ hay thiếu mục tiêu.

**Nhắc**: nhân viên trễ hạn và Quản lý đang phụ trách sau cut-off 31/12/2026 đều nhận nhắc.
Prototype không dựng inbox thông báo, chỉ hiện badge và banner trên màn.

**Giới hạn của bản dựng:** tab Danh sách mục tiêu của E-05, M-06 và màn M-01b là bản tĩnh của module Goal setting; với hồ sơ trễ hạn,
trạng thái mục tiêu dựng sẵn theo tình huống (`goalEvents`), nút tạo, sửa, duyệt và yêu cầu cập nhật chỉ minh họa, không đổi dữ liệu
của tab Đánh giá cuối năm (chị chốt 07/10/2026, cách dựng theo tình huống).

### 27.2 Trả về để chỉnh sửa

**Bỏ toàn bộ** (chốt 30/09/2026). Không vai nào trả hồ sơ về cho vai khác: QLTT không trả Self Assessment về cho Nhân
viên, Quản lý cấp 2 không trả về cho QLTT. Rule duy nhất là mỗi cấp quản lý tự sửa điểm và nội dung đánh giá của mình
trong timeline của mình (§8.3). Không còn nút `Trả về cho Quản lý trực tiếp`, hộp thoại lý do, trạng thái
`Bị trả về để chỉnh sửa`, hạn nộp lại 24 giờ hay bản ghi `acts[emp].returned`; bản ghi cũ còn trong dữ liệu cũng bị bỏ qua.

### 27.3 Bốn lần nhắc nộp bổ sung và hình thức xử lý

Chốt ngày 27/09/2026. Luật nằm ở `assets/yer-model.js` (`lateRounds`, `lateRound`, `lateText`), màn chỉ render.

**Đếm ngày.** Hệ thống đếm **ngày làm việc** thứ 2 đến thứ 6, không tính thứ 7, chủ nhật và ngày lễ
(`PMS_YER_HOLIDAYS` trong `yer-data.js`, dữ liệu mẫu, bản thật lấy lịch nghỉ lễ HR công bố). Số ngày trễ
= số ngày làm việc từ sau hạn Tự đánh giá tới hết ngày nộp (`lateDays`).

**Lịch nhắc.** Lần 1 ngay ngày làm việc đầu tiên sau hạn chót; các lần sau cách nhau 3 ngày làm việc. Mỗi
lần là một cơ hội nộp bổ sung, hạn 18:00 ngày làm việc thứ ba của lần đó. Với hạn Tự đánh giá 18/01/2027:

| Lần | Nhắc ngày | Hạn nộp | Nộp trong lần này thì | Quá hạn lần này thì |
|---|---|---|---|---|
| 1 | 19/01/2027 | 18:00 21/01/2027 | chưa áp dụng xử lý | nhắc lần 2 |
| 2 | 22/01/2027 | 18:00 26/01/2027 | chưa áp dụng xử lý | nhắc lần 3; nộp ở lần 3 thì điểm toàn diện tối đa là 3 |
| 3 | 27/01/2027 | 18:00 29/01/2027 | điểm đánh giá toàn diện tối đa là 3 | nhắc lần 4; nộp ở lần 4 thì có thể cắt giảm một phần tiền thưởng, tạm hoãn thăng chức và tăng lương 6 tháng |
| 4 | 01/02/2027 | 18:00 03/02/2027 | có thể áp dụng hình thức cắt giảm một phần tiền thưởng và tạm hoãn thăng chức, tăng lương 6 tháng tính từ thời điểm nhắc lần 4 (01/02 đến 01/08/2027); việc áp dụng cụ thể do HOD phối hợp Head of HR đề xuất, CEO hoặc người được ủy quyền phê duyệt. Không còn giới hạn điểm 3 | hệ thống không nhận bản nộp bổ sung; Công ty có thể đánh giá và áp dụng hình thức kỷ luật phù hợp theo Nội quy lao động |

- Hình thức xử lý theo lần nộp (`LATE_ROUND_RULE`): lần 3 là giới hạn điểm 3, lần 4 là cắt giảm thưởng và tạm hoãn.
  Chốt 28/09/2026: lần 4 **không cộng thêm** giới hạn điểm 3 (thay rule cộng dồn cũ). Giới hạn điểm tối đa 3 **chỉ là
  thông báo**, hệ thống không chặn điểm.
- **Không có bước xác nhận đã đọc** (chị bỏ 07/10/2026). Sang lần nhắc mới, khối quá hạn tự đổi theo lần nhắc mới (tiêu đề, hạn,
  hình thức xử lý); popup xác nhận gửi nói lại lần nhắc cùng hình thức xử lý tại lúc gửi.
- Màn chỉ hiện nội dung của lần nhắc đang mở, không liệt kê cả bốn lần.
- Popup xác nhận gửi thêm câu: hồ sơ được ghi nhận trễ n ngày làm việc, ở lần nhắc thứ k, kèm hình thức xử lý nếu lần đó đã có.
- **Sau khi nộp**: nhãn đỏ và dòng `Hình thức xử lý: …` khi đã có hình thức áp dụng (bảng câu chữ §27.1).

**Cấp quản lý với hình thức xử lý** (chốt 30/09/2026). Luật và câu chữ ở `assets/yer-model.js`: `lateMeasure(p)` (lần nhắc,
hình thức, `cap` = 3 khi nộp ở lần 3), `overRatingCap(p, score)`, `lateMeasureText(p, lang)`, `ratingCapText(p, score, lang)`.
M-05 và M-06 chỉ render.
- Mọi cấp (QLTT, LM2, HOD) thấy hình thức xử lý trong gạch đầu dòng nộp bổ sung của khối `Lưu ý` và banner của M-06 (§48).
- **Khối vàng trong ô Đánh giá toàn diện** của vai đang xem (M-06) và trong popup chấm điểm trên lưới (M-05) **chỉ có khi nhân
  viên nộp ở lần nhắc thứ 3**, tức hồ sơ bị giới hạn điểm toàn diện tối đa 3 (chốt 02/10/2026, `PMSYer.lateCapNotice(p, lang)`).
  Nộp ở lần 1, 2 (chưa có hình thức) hay lần 4 (cắt giảm thưởng, không giới hạn điểm) thì ô điểm không có khối vàng; hình thức
  của lần 4 chỉ còn ở khối `Lưu ý` và banner. Câu chữ (G1, 16/12/2026) là hai ý của box đầu
  tab, nguyên văn, không viết câu riêng: `NV trễ hạn n ngày làm việc - lần nhắc thứ k` và `Hình thức xử lý: …` (`LATE_TEXT`). Nơi **không có** box
  đầu tab (popup nhận xét và dấu ⚠ của M-05, AI Summary) ghi đủ hai ý (`lateMeasureText`, `lateMeasureHtml`); ô điểm và popup gửi của M-06 chỉ ghi
  hình thức xử lý (`lateMeasureOnlyHtml`) vì box đã nói số ngày trễ.
  Không nhắc chuyện hệ thống có chặn điểm hay không. Khối vàng **chỉ hiện khi đang chấm**; QLTT gửi xong thì ô chỉ xem không còn
  khối này (thừa, chị chốt 04/10/2026), chỉ còn dòng ghi chú vượt mức dưới điểm (xem dưới). Từ khóa của mọi hình thức xử lý in đậm ở mọi
  màn (`PMSYer.lateTextHtml`, danh sách từ khóa ở model, E-05 dùng chung). Banner của M-06 ghi `Hình thức xử lý: …` (§27.1).
- **Giới hạn điểm 3 không chặn điểm, chỉ báo; không có ô tick xác nhận** (chị chốt 15/12/2026, bỏ ô tick `Tôi xác nhận giữ điểm x.`
  của 04/10/2026 ở mọi popup của M-05, M-06). Mọi nơi báo điểm vượt mức dùng **một câu**
  `Điểm x cao hơn mức tối đa là 3 do NV nộp trễ` (`ratingCapText`, G1, 16/12/2026): khối vàng ô Đánh giá toàn diện và popup gửi của M-06, dòng ghi chú ở ô chỉ xem, ba popup
  ghi điểm hàng loạt. Ba popup ghi điểm hàng loạt
  `Duyệt điểm QLTT/QL cấp 2`, `Cập nhật điểm từ file`, `Duyệt điểm HRBP upload`: người vượt mức là một dòng trong bảng của khối
  `Lưu ý` (`noteBox`, §9) `Điểm **x** cao hơn mức tối đa là **3** do NV nộp trễ`. Mọi nơi: bấm nút chính là giữ điểm. Bản lưu ghi `capConfirmed: { max, score, at }` để truy vết.
- Điểm đã gửi cao hơn mức tối đa (chị chốt lại 07/10/2026): M-06 có **một dòng ghi chú thường** dưới điểm ở các ô chỉ xem, không viền,
  không nền, chữ vàng `--warn` kèm icon tam giác `bx-error`: `Điểm x cao hơn mức tối đa là 3 do NV nộp trễ`. Không còn câu cho điểm hệ thống tự lấy vì đã bỏ tự đồng bộ
  điểm (§6, 15/12/2026). M-05 (danh sách, bảng Duyệt điểm HRBP upload) có icon `bx-error` vàng **cạnh tag `Nộp trễ n ngày` ở cột Nhân
  viên** (chị chốt 15/12/2026: đây là cảnh báo về tình trạng của nhân viên, không đặt ở ô điểm), tooltip **chỉ** là câu hình thức xử lý,
  không liệt kê điểm vượt mức (`capFlag`, chị chốt 15/12/2026).
- Lần 4 không giới hạn điểm (§27.3 ở trên) nên chỉ hiện câu hình thức xử lý, không có bước xác nhận.

### 27.4 QLTT với hồ sơ quá hạn Tự đánh giá (chốt 02/10/2026)

Chỉ áp cho nhân viên quá hạn Tự đánh giá (luồng nộp trễ), không áp cho tình huống khác:

| Tình huống | Nhân viên | QLTT |
|---|---|---|
| Quá hạn, chưa nộp, còn trong thời gian nộp bổ sung | còn nhiều lần nhắc; mỗi lần nhắc có hạn riêng (§27.3) | **chờ, chưa chấm được**. M-06 có một khối vàng `Đang chờ nhân viên nộp bổ sung Tự đánh giá` (§48) |
| Đã nộp bổ sung | **chỉ nộp một lần duy nhất**, không thu hồi, không sửa (§27.1) | **chấm được ngay**, không chờ hết thời gian nộp bổ sung, tới hết hạn QLTT |
| Hết mọi lần nhắc, không nộp, **đủ mục tiêu** | không còn nộp được | vẫn chấm dựa trên mục tiêu tới hết hạn QLTT, cột điểm NV trống (§6, chốt 27/09/2026); hết hạn QLTT mà không chấm thì `Dừng quy trình` |
| Hết mọi lần nhắc, không nộp, **thiếu mục tiêu** (theo noti Nộp trễ, chị chốt lại 16/12/2026) | không Tự đánh giá được nữa, nhưng **vẫn bổ sung mục tiêu** tới hết hạn QLTT | nhắc nhân viên bổ sung, duyệt mục tiêu rồi đánh giá, tới hết hạn QLTT (`PMSYer.needGoalsForLm`); chưa đủ mục tiêu được duyệt thì chưa chấm được, hồ sơ vẫn là việc của QLTT (nhãn hồng, nằm trong số cần đánh giá). Hết hạn QLTT mà chưa đủ hoặc chưa đánh giá thì `Dừng quy trình`, quy trình trên hệ thống dừng |

Mục tiêu nhân viên gửi trong lúc quá hạn: QLTT **duyệt trong timeline của bước QLTT** (chốt 07/10/2026). QLTT duyệt chậm khiến nhân
viên trôi sang lần nhắc sau thì hình thức xử lý vẫn tính theo **ngày nhân viên gửi Tự đánh giá**. Khối vàng chờ nộp bổ sung của M-06
**không** nói mục tiêu đang chờ duyệt (chị bỏ 07/10/2026), cũng **không** nhắc ý `Nhân viên chỉ được nộp bổ sung một lần. QLTT
đánh giá được ngay sau khi nhân viên nộp.` (chị bỏ 08/10/2026, cả ở khối vàng và lời dẫn tourguide; luật vẫn giữ như bảng trên); QLTT thấy mục tiêu chờ duyệt ở tab Danh sách mục tiêu. Câu chữ theo bảng §27.1 (C6).

Luật ở model: `PMSYer.lateWaiting(p)` trả về lần nhắc đang mở khi nhân viên chưa nộp và còn trong thời gian nộp bổ sung
(không áp cho thai sản, đã nghỉ việc); `managerReviewState('lm')` khóa quyền chấm trong trường hợp này. Hồ sơ hết mọi lần
nhắc, đủ mục tiêu là việc của QLTT (`pending`), danh sách ghi `Chờ QLTT đánh giá` kèm tag `Không tự đánh giá` (§47).

**Hạn chấm của QLTT với hồ sơ nộp bổ sung** (chốt lại 02/10/2026, thay rule hạn riêng 3 ngày làm việc của 28/09/2026).
Thời điểm nộp bổ sung cuối cùng của nhân viên **không được vượt quá timeline QLTT**: hạn lần nhắc thứ tư (03/02/2027) nằm
trong timeline QLTT (19/01 đến 08/02/2027, §2). Vì vậy hồ sơ nộp bổ sung **dùng chung hạn QLTT** (`lmDeadline()` trả về
hạn của bước QLTT), không còn hạn riêng, không có câu `Hồ sơ nộp bổ sung có hạn chấm riêng`. Hết hạn QLTT mà
không chấm thì cột QLTT để trống (§6). Hồ sơ nộp ở lần nhắc thứ tư còn ít nhất 3 ngày làm việc để QLTT chấm (04/02, 05/02 là ngày lễ mẫu, 08/02).

- Tình huống demo: `nv06` (lần 2, thiếu mục tiêu), `nv12` đến `nv15` và `nv22` đến `nv24` (chưa nộp, đang bị nhắc ở lần 1 đến 4, các
  trạng thái mục tiêu), `nv16` đến `nv19` (đã nộp ở lần 1 đến 4), `nv20` (không nộp sau 4 lần, đủ mục tiêu, QLTT vẫn đánh giá), `nv21` (thiếu
  mục tiêu: dừng), `nv25` (QLTT cũng không đánh giá: dừng). Bảng đầy đủ ở §46.

## 28. ENH-E03 — Điều hướng sang kết quả Mid-Year

**Thay §11.** Không dựng block snapshot đầy đủ. Thay bằng bản nhẹ:

- **Không còn** dòng nhắc xem lại kết quả Đánh giá giữa năm trong box trạng thái của tab Cuối năm, ở cả màn Nhân viên và
  Quản lý (chị bỏ 21/12/2026). Kết quả giữa năm xem ở tab Đánh giá giữa năm.
- Không nêu người đã chấm giữa năm ở tab Cuối năm. Người chấm chỉ hiện ở box xanh của tab Đánh giá
  giữa năm (§18.3), để thông tin lịch sử chỉ có một nguồn. Sửa ngày 27/09/2026.
- Nhân viên không có kết quả giữa năm thì **không nhắc gì** (chốt 30/09/2026, cùng luật §40.5c của màn Nhân viên; bỏ
  box riêng `Không có kết quả Đánh giá giữa năm`). Dùng tên kỳ tiếng Việt, không dùng `Mid-Year` (§41.5).
- Bỏ: block collapse, điểm từng mục tiêu, 3 nhận xét nhóm, badge `Đã thay đổi sau Mid-Year`.
- Màn Nhân viên vẫn không có khối này, giữ nguyên §24.

## 29. ENH-E05 — Đóng băng mục tiêu trong kỳ YER

Viết lại 30/12/2026 (chị chốt), thay rule khóa ngay khi gửi Tự đánh giá và rule khóa `Thu hồi` của hồ sơ trễ hạn 07/10/2026.

| Tình trạng | Tạo, sửa, gửi duyệt | Thu hồi mục tiêu đã duyệt |
|---|---|---|
| Còn hạn Tự đánh giá, chưa gửi hoặc đã gửi | Mở | Mở; đã gửi thì có cảnh báo và bản đã gửi hết hiệu lực (§8.4) |
| Qua hạn, đã hoàn thành đúng hạn | Khóa | Khóa |
| Qua hạn, chưa nộp, trong 4 lần nhắc | Mở (nhãn `Mục tiêu nộp trễ`) | Mở tới khi nộp |
| Qua hạn, đã nộp bổ sung (chỉ 1 lần duy nhất) | Khóa | Khóa |
| Hết 4 lần nhắc, không nộp | Mở để bổ sung mục tiêu thiếu, tới hết hạn QLTT (§27.4) | Khóa |

- Thu hồi mục tiêu đã có điểm trong bản đã gửi hoặc bản nháp nộp trễ: popup cảnh báo **mất điểm** của mục tiêu đó.
- Thu hồi mục tiêu **không xóa** nhận xét đã ghi. Nhận xét 3 nhóm what, how, dev và nhận xét
  toàn diện vẫn giữ nguyên trong bản nháp.
- Kỳ 2027 không bị ảnh hưởng, đặt và thu hồi mục tiêu bình thường.

## 30. ENH-E01 — Tự lọc danh sách nhân viên cần đánh giá

- Mặc định chỉ hiện nhân viên `Đang làm việc` và đủ điều kiện YER, tự cập nhật theo HRM.
- Đã có ngày nghỉ việc nhưng chưa nghỉ hẳn: vẫn trong danh sách, gắn badge
  `Nghỉ việc từ dd/mm/yyyy`. **Không nhắc Quản lý** hoàn thành đánh giá với nhóm này.
- Nghỉ hẳn: tự rời khỏi danh sách của Quản lý.
- Tỷ lệ hoàn thành **không tính** nhân viên đã có ngày nghỉ việc. Điểm này **thay §5**,
  vốn ghi là vẫn tính vào mẫu số.
- Nhân viên đã có ngày nghỉ việc vẫn nhận nhắc cho tới khi nghỉ hẳn.

## 31. ENH-E06 — Báo cáo tổng hợp theo từng nhân viên

- HRBP tải được **báo cáo chi tiết từng nhân viên** cho cả kỳ Mid-Year và Year-End,
  nội dung giống hệt bản của Quản lý ở §16.
- Không thêm loại file mới, chỉ mở quyền và thêm điểm vào ở màn HR.

## 32. ENH-E09 — Proxy View

Theo §15. **Chỉ để hỗ trợ vận hành**, không dùng để giám sát.

## 33. ENH-E10 — Nghỉ thai sản

Giữ §12, bổ sung:

- Bước tự đánh giá chuyển trạng thái `Không yêu cầu (Nghỉ thai sản)`, **không tính là chưa
  hoàn thành** trong tỷ lệ, không gửi nhắc.
- QLTT **thêm mục tiêu** cho nhân viên nghỉ thai sản, chỉ trong timeline bước QLTT đánh giá, và **không sửa được** mục tiêu
  nhân viên đã tạo. Chốt 30/09/2026 (thay rule import rồi duyệt):
  - Luật ở model: `PMSYer.canAddGoals(role, p)` (QLTT, thai sản, chưa nghỉ việc, trong timeline QLTT), `PMSYer.reviewGoals(p, type)`
    (danh sách mục tiêu dùng để đánh giá: mục tiêu đã duyệt của nhân viên kể cả mục tiêu nộp trễ đã duyệt, mục tiêu QLTT thêm;
    E-05 và M-06 cùng đọc). Mục tiêu QLTT thêm lưu ở `acts[emp].lmGoals.items`
    (`{ id, type, title, result, prio, s, e, at, time, via: 'manual'|'upload', by }`), tính như đã duyệt nên đủ điều kiện ngay.
    Nhân viên thai sản không bị gắn `Dừng quy trình` vì thiếu mục tiêu sau cửa sổ nộp bổ sung (§12, `stopped`).
  - **Độc lập với tab Danh sách mục tiêu** (chốt 02/10/2026): mục tiêu QLTT thêm chỉ nằm ở tab Đánh giá cuối năm (E-05, M-06),
    không thêm vào và không liên kết với tab `Danh sách mục tiêu` của nhân viên. Tab Danh sách mục tiêu chỉ đọc mục tiêu nhân viên
    tạo theo quy trình mục tiêu.
  - Lối vào trên M-06 (tab Đánh giá cuối năm; M-06 không có tab mục tiêu riêng, tab đầu quay về danh sách M-05): **chỉ ở bước 1
    của khối hướng dẫn thai sản** (§48, chị chốt lại 08/10/2026): cụm `nhập từng mục tiêu` mở popup ở thẻ `Nhập tay`, cụm `import
    theo template` mở popup ở thẻ `Import mục tiêu`. Nhóm Mục tiêu công việc và Mục tiêu phát triển **không còn nút** `Thêm mục
    tiêu`; dòng xám của nhóm trống thêm câu `Thêm mục tiêu cho nhân viên ở bước 1 của khối hướng dẫn phía trên.`
  - Popup `Thêm mục tiêu cho nhân viên thai sản` (chốt lại 04/10/2026), rộng 640px, hai thẻ `Nhập tay` / `Import mục tiêu` ở
    **góc phải tiêu đề popup**:
    - `Nhập tay`: cùng trường và cùng kiểu với popup **Tạo mục tiêu mới** của E-05 (`.fg`, `.flbl`, `.fc`, `.frow3`, `.rte-wrap`):
      `Loại mục tiêu`; hàng `Mức độ ưu tiên` (chỉ mục tiêu công việc, mục tiêu phát triển thì hàng còn hai cột), `Từ ngày`,
      `Đến ngày` (ô ngày, mặc định 01/01 và 31/12 của chu kỳ); `Tên Mục tiêu` và `Kết quả cần đạt` là ô soạn thảo (B, I, U, danh
      sách) có bộ đếm `n / 1000`, `n / 4000`. Thiếu ô nào thì nhắc và giữ nội dung. Nút `Hủy` / `Thêm mục tiêu`.
    - `Import mục tiêu`: cùng các bước của popup **Import mục tiêu** của E-05 (`.imp-steps`): 1 tải Template (CSV, mỗi dòng một mục
      tiêu, loại WHAT hoặc DEVELOPMENT), 2 kéo thả hoặc bấm để chọn tập tin, 3 bấm `Đọc file` để kiểm tra (hiện `n mục tiêu hợp lệ,
      bỏ qua m dòng thiếu thông tin`), 4 bấm `Import`. Nút `Hủy` / `Đọc file` / `Import n mục tiêu`.
    - Ghi chú chung (chị chốt 04/10/2026): `Lưu ý:` một hàng riêng, bên dưới ba gạch đầu dòng, từ khóa in đậm: `Mục tiêu do QLTT
      thêm được hệ thống ghi nhận ở trạng thái **Đã duyệt**.` / `Mục tiêu này **chỉ nằm ở tab Đánh giá cuối năm**, không thêm vào
      tab Danh sách mục tiêu của nhân viên.` / `Sau khi thêm mục tiêu, QLTT **không thể sửa hoặc xóa** được mục tiêu này.` Ô chọn
      tập tin ở tab Import gọn một hàng.
  - Phân biệt với mục tiêu nhân viên tự tạo: M-06 có chip xanh `QLTT thêm - Đã duyệt` dưới tên mục tiêu, tooltip ghi domain QLTT,
    ngày thêm, bằng file hay nhập tay; E-05 có chip `Quản lý trực tiếp thêm`.
  - **Không sửa, không xóa** (chốt 02/10/2026, thay rule xóa bằng nút thùng rác của 30/09/2026): mục tiêu QLTT thêm mặc định
    `Đã duyệt` và tạm thời không có nút sửa hay xóa, kể cả trong timeline QLTT. QLTT vẫn chấm điểm cho mục tiêu đó như mục tiêu khác.
  - Tình huống demo `lm03` (trước timeline QLTT, box một dòng), `lm07` (khối hai bước), cùng `e4`: còn thiếu mục tiêu phát triển.
- Hai mốc nhắc: lúc nhân viên nộp đơn thai sản, và lúc mở kỳ đánh giá.
- Màn hình hiện **hai khối hướng dẫn riêng**: một cho nhân viên thai sản, một cho Quản lý.

## 34. ENH-E13 — Thang điểm

Đã dựng ở cụm 1. Phần còn thiếu so với file đề xuất:

- ⓘ định nghĩa phải tra lại được **ngay khi đang chọn điểm**, không đợi tới lúc gửi xong.
- Định nghĩa hiện **bên cạnh** ô chọn, không đẩy xuống dòng dưới khi còn chỗ.
- Helper text thang điểm hiện ngay tại màn đánh giá, không chỉ trong bảng chọn.

## 35. ENH-E14 — User journey

- Tab: 3 trạng thái `Đang xem` / `Bấm để mở` / `Chưa khả dụng`, phân biệt bằng **nhiều tín
  hiệu cùng lúc**: nền, viền, độ đậm chữ, màu, con trỏ. Không chỉ bằng màu.
- Wording: tab Đánh giá cuối năm không dùng `Đang diễn ra`, `Đang hoạt động`. Dùng nhãn theo việc
  người dùng cần làm, theo §18 (nhãn hiện tại `Cần hoàn tất`, §18.4). Tab Đánh giá giữa năm chỉ ghi `Đang hoạt động` trước ngày mở kỳ cuối năm;
  từ ngày mở kỳ cuối năm luôn là `Đã hoàn tất` màu xám (chốt 04/10/2026, §18.4, MYR-SPEC MYR-09a).
- Nút Tiến trình đánh giá (§40.3b) thay cho dải quy trình (bỏ 08/10/2026); các bước trong popover chỉ để đọc.
- **Tourguide**: chỉ chạy khi người dùng bấm mascot (§43), **không tự chạy** lần đầu vào tab.
  Sửa ngày 27/09/2026 theo code.

## 36. ENH-E15 — Cảnh báo dữ liệu chưa lưu

Giữ nguyên bộ nút của §18: `Rời đi, không lưu` - `Tiếp tục chỉnh sửa` - `Lưu nháp`.
File đề xuất ghi `Lưu nháp & Chuyển Tab` / `Ở lại` / `Không lưu & Chuyển Tab`, nhưng dialog
này dùng chung cho cả đóng tab trình duyệt, đổi nhân viên và breadcrumb, nên không được
gắn chữ "chuyển tab" vào tên nút. Thứ tự và phân cấp nút thì theo đúng file đề xuất:
`Lưu nháp` là nút chính, `Tiếp tục chỉnh sửa` là phụ, `Rời đi, không lưu` là nhẹ nhất.

Bổ sung: rating đổi giá trị cũng tính là dữ liệu chưa lưu. Không có thay đổi nào kể từ lần
lưu gần nhất thì rời màn thẳng, không hiện dialog.

### 36.1 Hết phiên làm việc (góp ý UT F1, chị chốt 16/12/2026; E-05, M-06)

| Thời điểm | Popup | Nút |
|---|---|---|
| Không thao tác, còn 5 phút, đang nhập dở | `Phiên làm việc sắp hết` - `Bạn sẽ bị đăng xuất sau **mm:ss**. Nội dung bạn đang nhập sẽ được **tự động lưu nháp**.` (đếm ngược) | `Lưu nháp và đăng nhập lại`: lưu nháp ngay rồi sang đăng nhập, xong về đúng màn |
| Không thao tác, còn 5 phút, không nhập gì | `Bạn sẽ bị đăng xuất sau **mm:ss**.` | `Đăng nhập lại` |
| Hết phiên, đang nhập dở | `Phiên làm việc đã hết` - `Nội dung bạn đang nhập đã được lưu nháp, **chưa gửi**. Bạn đăng nhập lại để tiếp tục.` | `Đăng nhập lại` |
| Hết phiên, đang sửa bản đã gửi | `Nội dung bạn đang sửa đã được lưu nháp, **chưa gửi lại**. Bạn đăng nhập lại để tiếp tục.` | `Đăng nhập lại` |
| Hết phiên, không nhập gì | `Bạn đăng nhập lại để tiếp tục.` | `Đăng nhập lại` |

- Hệ thống **tự lưu nháp ngay khi hết phiên**, không nhắc người dùng bấm lưu. Đăng nhập lại thì về đúng màn, nội dung còn nguyên, toast `Đã khôi phục nội dung bạn đang nhập`; đang sửa bản đã
  gửi thì vẫn ở chế độ chỉnh sửa, bản đã gửi trước đó vẫn có hiệu lực. Bản nháp không phải bản nộp: qua hạn chót mà chưa gửi thì xử lý như chưa gửi.
- Hai popup không có dấu x, không đóng bằng Esc hay bấm ra ngoài. Hết phiên thì nội dung phía sau mờ hẳn.
- **Cần IT xác nhận:** một phiên dài bao lâu; có lưu được ngay trước khi phiên đóng không (không được thì phải chuyển sang nhắc người dùng lưu).
- Prototype không đếm giờ thật, đếm ngược rút còn 20 giây. Xem bằng tình huống `nv27` (đang nhập), `nv28` (đang sửa bản đã gửi), `lm31` (QLTT đang đánh giá), hoặc nút `Sắp hết phiên` trên
  thanh demo ở tình huống bất kỳ của E-05, M-06. Code: `PMSUi.session` (`yer-ui.js`), tùy chọn `locked` của `PMSUi.dialog`, trường `session` của tình huống.

## 37. ENH-E08 — AI Performance Copilot

Giữ nguyên §14. Làm sau cùng của cụm màn Quản lý vì thuộc nhóm Should have.

## 38. Thứ tự triển khai enhancement

| Đợt | Nội dung | Enhancement | Trạng thái |
|---|---|---|---|
| 1 | Nền dùng chung: thang điểm, tab và journey, tourguide, popup chưa lưu | ENH-E13, E14, E15 | Xong |
| 2 | Hoàn thiện màn Nhân viên `E-05` | ENH-E05, E03, E10, E02 | Xong |
| 3 | Màn Quản lý LM/LM2/HOD: danh sách và màn chấm điểm | ENH-E01, E02, E03, E10 | Xong |
| 3b | Còn lại của cụm Quản lý: duyệt điểm hiệu chuẩn (phía HOD xong 30/09/2026, §9; màn HRBP tải file chưa làm), AI Copilot (AI Summary ở M-05, M-06 và trợ lý viết nhận xét của QLTT xong 30/09/2026, §14) | ENH-E08 | Đang làm |
| 4 | Màn HR: HRBP, L&OD, TR, HRD | ENH-E06, E09 | Chưa làm |

Trong mỗi đợt, dựng tình huống theo thứ tự: đúng hạn trước, rồi trễ hạn, thiếu mục tiêu,
thai sản, đổi Quản lý, sắp nghỉ việc, quá deadline mà cấp quản lý không đánh giá.

## 39. File đã tạo ở cụm 3

Màn Quản lý của YER **không phải màn mới**. Nó là **tab Đánh giá cuối năm nằm trong chính
`M-01` và `M-02`**, dùng lại nguyên ngôn ngữ thiết kế của tab Đánh giá giữa năm. Giống cách
`E-05` là bản dựng của `E-01`, hai file dưới đây chỉ là bản dựng để review.
Từ ngày 27/09/2026, `M-02` đã gộp hẳn vào `M-06` (xem `docs/modules/myr/MYR-SPEC.md`).

| File | Vai trò |
|---|---|
| `M-05/index.html` | Bản sao `M-01` với tab Đánh giá cuối năm được bật và mở sẵn. Danh sách nhân viên cần đánh giá |
| `M-06/index.html` | Bản sao `M-02` với tab Đánh giá cuối năm được bật và mở sẵn. Màn chấm điểm chi tiết |
| `assets/yer-manager.js` | Render danh sách: nút Tiến trình đánh giá, đổi phạm vi vai, tỷ lệ hoàn thành, bộ lọc, bảng điểm |
| `assets/yer-manager-detail.js` | Render màn chấm điểm: 3 nhóm mục tiêu, cặp nhận xét và điểm toàn diện |

### 39.1 Một màn, ba vai

`M-06` dùng chung cho cả ba vai, khác nhau ở nội dung chứ không phải ở bố cục:

| | Quản lý trực tiếp | Quản lý cấp 2 | Trưởng đơn vị |
|---|---|---|---|
| Điểm từng mục tiêu | nhập | chỉ xem | chỉ xem |
| 3 nhận xét nhóm | nhập, bắt buộc | chỉ xem | chỉ xem |
| Điểm toàn diện | nhập, bắt buộc | chỉ xem (chấm ở M-05) | chỉ xem (chấm ở M-05) |
| Nhận xét toàn diện | bắt buộc | chỉ xem (nhập ở M-05, tùy chọn) | chỉ xem (nhập ở M-05, tùy chọn) |
| Sửa sau khi gửi | được, tới hết deadline | ở M-05, tới hết deadline | ở M-05, tới hết deadline |

Từ 04/10/2026 Quản lý cấp 2 và Trưởng đơn vị chỉ xem ở M-06 (§8.3).
| Cột điểm đọc thêm | — | của QLTT | của QLTT và QL cấp 2 |

### 39.2 Quy ước dữ liệu ghi vào store

- `acts[emp].lmDraft` / `lm2Draft` / `hodDraft` — bản nháp theo từng vai, không tính là đã gửi.
- `acts[emp].lm` / `lm2` / `hod` — bản đã gửi, có `at` nên model coi là đã submit. Có thể kèm `capConfirmed: { max, score, at }`
  khi người chấm xác nhận giữ điểm cao hơn mức tối đa (§27.3).
- `acts[emp].lm2Log` / `hodLog` — lịch sử chấm điểm của LM2, HOD (§47).
- `acts[emp].lmGoals` — mục tiêu QLTT thêm cho nhân viên thai sản (§33).
- `acts[emp].hrbpUpload` — trạng thái duyệt điểm HRBP tải lên (`approved`, `approvedAt`, §9).

### 39.3 Ghi chú

- Khi mở lại trong timeline của chính vai, điểm và nhận xét đã gửi được nạp thành dữ liệu
  chỉnh sửa ban đầu; bấm `Gửi lại đánh giá` ghi đè bản đánh giá của vai đó.
- Tỷ lệ hoàn thành dùng `PMSYer.completion`, không tự đếm lại trong màn (DESIGN-SYSTEM.md §20.1).
  Tử số là hồ sơ đã có điểm QLTT (không còn điểm tự chép, §6). Mẫu số bỏ người đã nghỉ và người
  đã có ngày nghỉ việc (§30), vẫn giữ nhân viên thai sản và hồ sơ `Dừng quy trình`.
- Khi gộp vào sản phẩm thật, hai tab này chuyển thẳng vào `M-01` và `M-02`.

## 40. Nút Tiến trình đánh giá và khối Lưu ý

Chốt ngày 16/09/2026, thay phần dải quy trình ở §24 và §35. **Ngày 08/10/2026 chị chốt bỏ hẳn dải quy trình** (thẻ
`Quy trình và Thời gian đánh giá cuối năm 2026`) ở E-05, M-05 và M-06; thông tin các bước chỉ còn ở nút Tiến trình đánh giá (§40.3b).
Component dải cũ (`PMSUi.steps`) đã gỡ khỏi `yer-ui.js`.

### 40.2 Domain của từng bước

- Lấy qua `PMSYer.actors(p)`, màn hình **không tự ghép tên người** (DESIGN-SYSTEM.md §20.1).
- Quản lý trực tiếp và cấp 2 lấy từ chính hồ sơ nhân viên; Trưởng đơn vị, Total Reward
  và HR Director lấy từ `window.PMS_YER_ACTORS` trong `assets/yer-data.js`.
- Domain nằm cùng dòng với tên vai, trong **ngoặc đơn**, chữ nhạt hơn: `Quản lý trực tiếp (thanh.le)`.
- Bước **Công bố kết quả không có domain**, vì nó không gắn với một người cụ thể.
- Ở **màn danh sách của Quản lý** (M-05), mọi bước đều không có domain: bước là việc của cả danh sách chứ không
  của một người. Màn chi tiết thì có.
- **Không đặt nhãn `Bắt buộc`** ở bất kỳ bước nào.

### 40.3 Ngày hiển thị

- **Mọi bước chỉ hiện hạn chót**, không bước nào hiện ngày bắt đầu, kể cả bước của chính người đang xem.
- Bước của một vai, **từ Nhân viên tới HOD** (Tự đánh giá, Quản lý trực tiếp, Quản lý cấp 2, Trưởng đơn vị), ghi đủ giờ:
  `Hạn chót 18:00 ngày dd/mm/yyyy` (chị chốt lại 15/12/2026, góp ý UT C3: mọi hạn ghi `18:00 ngày`; thay dấu phẩy của 08/10/2026). Bước `Công bố kết quả` không thuộc vai nào nên
  chỉ ghi ngày `dd/mm/yyyy`, không có chữ `Hạn chót`. Câu chữ tính một lần ở `PMSYer.stepDueText(key, lang)` trong `yer-model.js`,
  ba màn chỉ gọi.
- Dùng chữ **`Hạn chót`**, không dùng `Hạn`.

### 40.3b Tiến trình (chị chốt lại 15/12/2026, góp ý UT C2 + H6; là chỗ duy nhất hiện các bước từ 08/10/2026)

- **Dạng chữ, không viền** (không phải nút thao tác): icon hành trình `bx-trip` màu thương hiệu có **chấm nhấp nháy**, chữ
  `Tiến trình` (bỏ chữ `đánh giá`), nhãn số bước `k/n` nền hồng nhạt, mũi tên xuống. Bấm mở popover như cũ. Rê chuột hoặc đang mở:
  nền `--brand-muted`. `PMSUi.procMenu(items, { link: true })` trong `yer-ui.js`; màn Talent không truyền `link` nên giữ nút cũ.
- `k` là bước đang mở theo ngày; đang ở giữa hai bước (sau HOD, trước Công bố) thì là bước kế tiếp; xong hết thì `n/n`.
- **Nhấp nháy** tới khi người dùng mở popover ở bước đó (lưu trên trình duyệt, khóa `pms-proc-seen`: tiêu đề + số bước); kỳ sang
  bước mới thì nhấp nháy lại. Máy bật giảm chuyển động thì không nhấp nháy.
- **Vị trí: đầu cụm bên phải của hàng nút sát nội dung**, ở mọi màn (chị chốt 15/12/2026, không lúc trái lúc phải, không cùng hàng
  tab, không nằm ở thẻ thông tin nhân viên):
  - E-05: `Tiến trình | Lưu nháp | Gửi tự đánh giá` (chỉ xem thì chỉ có Tiến trình, căn phải).
  - M-06 (phương án A, chị chốt 16/12/2026): **mức quan trọng tăng dần từ trái sang phải**. Mục để xem là chữ không khung `Tiến trình`, `Phản hồi
    đã nhận`, `AI Summary` (`.yer-txt-btn`), vạch ngăn, rồi nút thao tác khi QLTT đang sửa: `Hủy chỉnh sửa` / `Lưu nháp`, nút gửi nền hồng sát mép phải. Khung nhúng trong Split View của M-05
    ẩn Tiến trình (danh sách đã có, không lặp).
  - M-05: **một hàng, một cụm về bên phải, mức quan trọng tăng dần từ trái sang phải** (H8, 16/12/2026, cùng nguyên tắc với M-06): mục để xem `Tiến trình`,
    `Tìm kiếm` (160px), `Bộ lọc`; vạch ngăn; nút ghi điểm `Upload điểm`, `Duyệt điểm HRBP upload` (HOD), `Đồng thuận điểm …` sát mép phải
    (`.list-toolbar.yer-mgr-actions`). Vai QLTT chỉ có mục để xem. Tab Giữa năm cùng thứ tự và kiểu nút (không có Tiến trình). Split View ẩn tìm, lọc và nút
    ghi điểm, giữ Tiến trình.
  - **M-05, thanh cấp trang** (chị chốt 15/12/2026, theo hệ thống thật): ngay dưới tiêu đề, trên thanh tab, bên trái: ô `Chu kỳ` rồi
    nút `Đổi chế độ xem` viền hồng (`.page-ctl-bar`, `#page-split-btn`), dùng chung cho cả ba tab Mục tiêu nhân viên, Giữa năm, Cuối
    năm. Nút này bấm thay nút riêng của tab đang mở (`togglePageSplit`), trạng thái bật/tắt theo nút của tab; nút riêng của từng tab
    ẩn. Bỏ dòng mô tả dưới tiêu đề M-05 và H-08.
- Năm bước ở cả ba màn: Tự đánh giá, Quản lý trực tiếp, Quản lý cấp 2, Trưởng đơn vị, Công bố kết quả. Hai bước nội bộ của HR
  (Total Reward tải điểm, HR Director duyệt) không hiện.
- Bấm thì mở popover dưới nút, **rộng vừa nội dung** (`width:max-content`; tên bước và hạn cách nhau khoảng 24px, không để khoảng
  trống thừa, chị chốt 08/10/2026; các cột hạn thẳng hàng nhờ một lưới chung): dòng đầu `Tiến trình đánh giá cuối năm 2026` (không ghi số bước), rồi từng bước một dòng: vòng tròn (đã qua
  hạn: dấu tích xanh; đang mở: nền hồng có số; chưa tới: viền xám có số), tên bước kèm domain, hạn chót theo §40.3 bên phải. Bước
  đang mở in đậm, hạn tô hồng. Bấm lại nút, bấm ra ngoài hoặc Esc thì đóng.
- Popover chỉ để đọc, từng bước không bấm được. Tour mascot của E-05 và M-06 dừng ở nút này ở bước `Hồ sơ của bạn đang ở đây` /
  `Hồ sơ đang ở bước nào`, câu `Bấm Tiến trình để xem hồ sơ đang ở bước nào, ...` (15/12/2026).

### 40.5 Khối Lưu ý của màn Nhân viên

Nằm ngay dưới hàng thao tác (nút Tiến trình đánh giá, `Lưu nháp`, `Gửi tự đánh giá`), dùng `info-note` giống tab Đánh giá giữa năm, hai gạch đầu dòng:

1. Điều kiện tham gia. Cụm **Danh sách mục tiêu** là **liên kết thật**, bấm vào là chuyển
   sang tab Mục tiêu ngay trong màn, không rời trang.
2. Kết quả kỳ giữa năm, **chỉ khi có kết quả**, xem §40.5c. Cụm **Đánh giá giữa năm 2026**
   là liên kết sang tab đó.
3. ~~Hồ sơ có LWD~~: **bỏ** (chị chốt 15/12/2026, H9). Ngày làm cuối chỉ hiện ở badge dưới thẻ thông tin nhân viên, không đưa
   vào khối nào (E-05 và M-06).

##### 40.5a Logic hiển thị box thông tin

Chốt ngày 18/09/2026. Hai nguyên tắc:

1. **Không bao giờ hiện hai box thông tin cùng lúc.** Mọi nội dung mang tính thông tin
   và hướng dẫn đều nằm trong một box duy nhất.
2. **Vị trí box nói lên mức độ ưu tiên**, không phải loại nội dung. Trên hàng thao tác
   = việc đang chặn, phải xử trước. Dưới hàng thao tác = đọc tham khảo.

**Bảng trạng thái đầy đủ** (theo thứ tự ưu tiên, trạng thái nào đúng trước thì dùng cái đó):

| # | Trạng thái hồ sơ | Box hiển thị | Vị trí | Nội dung |
|---|---|---|---|---|
| 1 | Đã gửi tự đánh giá (`p.self`) | **không box nào** | — | banner `Đã hoàn thành` thay thế |
| 1b | Đang chỉnh sửa bản đã gửi (`mode === 'editing'`, §8) | khối `.yer-note.action.yer-edit-note` | **trên** hàng thao tác | câu chữ ở §8.1 + nút `Hủy chỉnh sửa` |
| 2 | **Còn hạn Tự đánh giá, chưa gửi, không thai sản** (`guideOn`, chị chốt 15/12/2026, góp ý UT C1) | **một** khối hướng dẫn `.yer-note.action.yer-guide` (`guideBlock`): thiếu mục tiêu thêm `.warn` tông vàng `--warn`, đủ cũng vàng (chị chốt 16/12/2026, §48) `.yer-note.action` | **trên** hàng thao tác | MECE, mỗi dòng một loại thông tin, không lặp việc Tự đánh giá: tiêu đề ghi rõ chủ thể và hành động `Bạn cần hoàn thành Tự đánh giá cuối năm - hạn chót **18:00 ngày dd/mm/yyyy**` (chị chốt 15/12/2026); dòng mục tiêu: đủ tối thiểu (1 Mục tiêu công việc + 1 Mục tiêu phát triển được duyệt) → `Rà soát và cập nhật mục tiêu (nếu cần) tại tab Danh sách mục tiêu. Chỉ mục tiêu đã được QLTT duyệt mới được đánh giá.` (một dòng nên không gạch đầu dòng); thiếu → ba dòng (chị chốt 21/12/2026, `missingGoalItems`, loại thiếu ở model `Y.missingGoalTypes`): **mục tiêu đang chờ duyệt cũng tính là chưa hợp lệ**, nên không tách chưa gửi với đang chờ duyệt, mọi trường hợp (thiếu, chờ duyệt, vừa thiếu vừa chờ duyệt) dùng một câu `Bạn đang thiếu **[loại]**, hãy bổ sung và gửi Quản lý trực tiếp duyệt tại tab Danh sách mục tiêu.` (nhiều loại nối bằng `và`); rồi `Trong lúc chờ duyệt, bạn có thể làm trước một phần Tự đánh giá và lưu nháp.`; rồi `Sau khi mục tiêu được duyệt, bạn hoàn thành và gửi.` Không còn dòng kết quả giữa năm, Ngày làm cuối. Cụm `Danh sách mục tiêu` là liên kết, không có nút. Thiếu mục tiêu mà hết hạn Tự đánh giá, ngoài luồng nộp bổ sung: khối cũ `Bạn không thể thực hiện Tự đánh giá cuối năm` (không áp cho thai sản, §40.5b); hết cả hạn nộp bổ sung thì theo dòng 6. Thai sản còn hạn mà thiếu mục tiêu: giữ khối cũ (nay cũng vàng) |
| 3 | Nghỉ thai sản | khối `Lưu ý` (`.info-note`) | **dưới** hàng thao tác | một dòng thai sản, xem §40.5b (+ dòng LWD nếu có) |
| 4 | Các trường hợp còn lại (còn hạn chưa gửi đã sang dòng 2) | khối `Lưu ý` (`.info-note`) | **dưới** hàng thao tác | điều kiện mục tiêu + kết quả kỳ giữa năm + Ngày làm cuối (nếu có) |
| 5 | Không còn gạch đầu dòng nào | **không box nào** | — | không dựng thẻ rỗng |
| 5b | Quá hạn, còn trong bốn lần nhắc, chưa nộp (§27.1) | **chỉ** khối vàng `.yer-note.yer-late-note` | **trên** hàng thao tác | tiêu đề có lần nhắc; thông tin: hạn nộp bổ sung, hình thức xử lý (nếu có), nếu không nộp; rồi 2 bước theo dòng. Các ô nhập được ngay. Dòng này thắng dòng 2 |
| 6 | Hết cả bốn lần nộp bổ sung mà chưa nộp (§27.3), **kể cả khi thiếu mục tiêu** | **chỉ** khối vàng `.yer-note.yer-late-closed` | dưới hàng thao tác | không dựng khối Lưu ý; còn thiếu mục tiêu thì box nhắc bổ sung tới hết hạn QLTT, quá hạn đó mới là Dừng quy trình (§27.1, §27.4, theo noti 16/12/2026). Dòng này thắng dòng 2 |

Phần còn thiếu được nói trên nhãn tab **Mục tiêu** (§18.4), không nằm trên nhãn tab
Đánh giá cuối năm nữa.

**Đầu tab Danh sách mục tiêu khi kỳ cuối năm đã mở** (E-05, góp ý UT C1b, chị chốt 16/12/2026, thay dòng nhắc rời của 15/12/2026 và bản một box cùng ngày): bớt viền, bo tròn;
**giữ Quy trình**. Trên là dải vàng không viền ghi việc cần làm (icon vòng tròn trắng 38px, nền và màu chữ cùng thông số với box của tab Đánh giá cuối năm), dưới là `Quy trình duyệt mục tiêu` dạng dòng chữ, không viên bo tròn, không vòng tròn số.
**Chị chốt 17/12/2026:** tên tab `Đánh giá cuối năm` là liên kết nằm ngay trong câu của dải vàng (viết tắt [tab] ở bảng dưới); nhãn `Quy trình` đổi thành `Quy trình duyệt mục tiêu`, bỏ bước 3; **dải vàng mất khi nhân viên gửi Tự đánh giá thành công**, kể cả nộp bổ sung.

| Trường hợp | Dải vàng | Quy trình |
|---|---|---|
| Kỳ Tự đánh giá đang mở, chưa gửi, thiếu mục tiêu | `Bạn cần bổ sung [loại] để Tự đánh giá tại tab [tab] - hạn chót 18:00 ngày dd/mm/yyyy` | 2 bước, đậm bước 1 |
| Kỳ Tự đánh giá đang mở, chưa gửi, đủ mục tiêu | `Bạn cần hoàn thành Tự đánh giá tại tab [tab] - hạn chót 18:00 ngày dd/mm/yyyy` | 2 bước, không đậm |
| Đã gửi, thai sản, hoặc kỳ đã qua bước Tự đánh giá | không có | 2 bước |
| Nộp trễ, còn trong các lần nhắc (§27.1) | vàng; `Bạn cần nộp bổ sung Tự đánh giá tại tab [tab] - hạn chót …` (thiếu mục tiêu: `Bạn cần bổ sung [loại] để nộp bổ sung Tự đánh giá tại tab [tab] - …`), dưới là `Lưu ý` về nhãn Mục tiêu nộp trễ | 2 bước, thiếu mục tiêu thì đậm bước 1 |
| Hết bốn lần nhắc, còn thiếu mục tiêu, chưa hết hạn QLTT | vàng; `Bạn cần bổ sung [loại] để Quản lý trực tiếp đánh giá - hạn chót 18:00 ngày [hạn QLTT]`, dưới là `Lưu ý` về nhãn Mục tiêu nộp trễ | 2 bước, đậm bước 1 |
| Nộp trễ, đã nộp hoặc hết việc để làm | xám, chỉ có `Lưu ý` trên | 2 bước |
| Trước ngày mở Tự đánh giá, hoặc không thuộc kỳ | như module Goal setting (GS-21) | như GS-21 |

Chữ trong dải và dòng `Quy trình duyệt mục tiêu:` **thẳng một lề trái** (chị góp ý 16/12/2026). Không để thông tin đứng trơ ngoài dải.
Mục tiêu **đang chờ duyệt tính như chưa có**: dải ở tab này và box ở tab Đánh giá cuối năm vẫn nhắc bổ sung, nhãn tab `Cần thiết lập mục tiêu` vẫn hiện, không viết câu riêng cho trường hợp chờ duyệt (chị chốt 16/12/2026).
**Menu `Mục tiêu và Đánh giá cá nhân`** (chị chốt 17/12/2026): kỳ cuối năm đang mở thì bấm menu vào thẳng tab Đánh giá cuối năm, dù đang đứng ở tab nào; kỳ chưa mở hoặc nhân viên không thuộc kỳ thì vào tab Danh sách mục tiêu (`openPersonalGoals` ở E-05, đọc trạng thái khóa tab). Mở trang cũng mặc định như vậy.
Câu Lưu ý chung của tab (`Để giúp bạn quản lý mục tiêu cá nhân…`) ẩn từ ngày mở Tự đánh giá tới hết kỳ.
Dựng ở `syncChrome` của `yer-employee.js` trên khối `.guide-box` có sẵn (`yer-in`, `yer-no-note`, `yer-now`), không sửa nội dung gốc.

Trong khối cảnh báo, chính tên loại mục tiêu sau `Hiện còn thiếu:` dùng màu thương hiệu
và weight 700; phần câu còn lại giữ màu chữ mặc định. Trạng thái model vẫn là
`missing-goal`; `Dừng quy trình` chỉ dùng khi đã hết hạn QLTT (§27.4).

Thứ tự khối trên màn ứng với từng trạng thái:

```
Thiếu mục tiêu:  cảnh báo → toolbar (nút Tiến trình đánh giá, nút Gửi khóa) → các nhóm mục tiêu
Đang chỉnh sửa:  khối Đang chỉnh sửa → toolbar → các nhóm mục tiêu
Đủ mục tiêu:    toolbar → Lưu ý → các nhóm mục tiêu
Đã gửi:         toolbar (chỉ nút Tiến trình đánh giá) → banner → các nhóm mục tiêu
```

**Chuyển trạng thái:** duyệt đủ mục tiêu thì khối cảnh báo biến mất và khối `Lưu ý`
thế chỗ ở **dưới** hàng thao tác. Lúc này `Lưu ý` hiện **đầy đủ** hai gạch đầu dòng:
dòng về điều kiện mục tiêu chỉ bị lược khi nó nằm trong khối cảnh báo (vì trùng ý),
còn khi đứng riêng thì vẫn cần — `noteList(p, { skipGoalRule: true })` chỉ dùng cho khối cảnh báo.

**Vị trí này là chốt, không đổi.** Lý do giữ `Lưu ý` ở dưới hàng thao tác:

- Hàng thao tác (nút Tiến trình đánh giá, Lưu nháp, Gửi) là thứ cần mỗi lần vào màn. `Lưu ý` là hướng dẫn đọc một lần.
  Đẩy hướng dẫn lên trước là hạ cấp thông tin chính.
- Giữ hai vị trí khác nhau thì nhân viên bị chặn và nhân viên bình thường nhìn ra khác nhau ngay.

Câu chữ về kỳ giữa năm xem §40.5c.

##### 40.5d Luôn giữ đủ ba khối mục tiêu

Chốt ngày 18/09/2026. **Không được giấu khối Mục tiêu công việc hay Mục tiêu phát triển
khi nhóm đó chưa có mục tiêu nào.** Tab luôn hiện đủ ba khối:
Mục tiêu công việc → Mục tiêu phát triển → Mục tiêu hành vi.

Nhóm chưa có mục tiêu thì giữ nguyên tiêu đề và hàng tiêu đề cột, thân bảng là **một dòng
xám mờ** (`.g-none`): chữ `--z400`, in nghiêng, căn giữa, không viền không nền.

Câu chữ: `Chưa có <tên nhóm viết thường> nào được Quản lý trực tiếp phê duyệt.`

Áp cho mọi trường hợp thiếu mục tiêu, kể cả khi **chưa có mục tiêu nào** (cả hai nhóm
đều trống). Lý do:

- Giấu khối thì nhân viên không nhìn ra mình đang thiếu loại mục tiêu nào.
- Hai hồ sơ cùng trạng thái lại có số khối khác nhau → bố cục nhảy giữa các nhân sự.
- Khối trống còn là chỗ để nhân viên đối chiếu với khối cảnh báo ở trên.

Ô nhận xét của nhóm trống vẫn hiện nhưng luôn **chỉ xem**: không có mục tiêu thì không có gì để
nhận xét. Các nhóm còn lại, Mục tiêu hành vi và phần toàn diện vẫn nhập được để lưu nháp (§5).

#### 40.5c Câu về kết quả kỳ giữa năm

Chốt lại ngày 21/12/2026: box trạng thái tab Cuối năm **không nhắc gì về kỳ giữa năm** (đã bỏ câu
`Bạn có thể xem lại kết quả Đánh giá giữa năm 2026…`).

- Không có kết quả, **vì bất cứ lý do gì** (không hoàn tất quy trình, không thuộc kỳ), thì tab Đánh giá
  cuối năm **không nhắc gì**. Câu cũ `Bạn không có kết quả Đánh giá giữa năm 2026 vì chưa hoàn thành
  quy trình.` đã bỏ.
- Hệ quả: khối Lưu ý có thể không còn dòng nào — khi đó **không dựng thẻ rỗng**, bỏ luôn cả box.
- Tab Đánh giá giữa năm giữ nguyên nội dung và info box của nó.

### 40.5b Nhân viên nghỉ thai sản

Khối Lưu ý **thay hẳn nội dung**, không phải thêm vào:

- **Bỏ cả hai gạch đầu dòng ở trên.** Họ không phải tự đánh giá nên hai dòng đó
  không dẫn tới việc gì.
- Thông báo thai sản **nằm trong chính khối Lưu ý**, không dựng thành khối riêng ngay
  bên dưới: hai khối liền nhau nói hai chuyện khác nhau nhìn rất rối.
- Dùng đúng kết cấu `ul.yer-note-list > li` như các dòng Lưu ý khác. **Không bọc thêm
  một ô nền hồng bên trong ô Lưu ý** và **không đặt icon riêng cho dòng này**: box lồng box
  nhìn rất vô duyên, và ô Lưu ý đã có icon ⓘ của riêng nó.
- **Câu chữ** (C7, chị chốt 16/12/2026; sửa 21/12/2026):
  - còn hạn Tự đánh giá: tiêu đề `Bạn đang nghỉ thai sản - không bắt buộc Tự đánh giá` (thay `Lưu ý:`), dưới là `Bạn vẫn có thể Tự đánh giá tới **18:00 ngày dd/mm/yyyy**.`; còn thiếu mục tiêu thì nối `, sau khi có **[loại]** được duyệt tại tab Danh sách mục tiêu.`;
  - qua hạn, chưa tự đánh giá (chị chốt 21/12/2026): tiêu đề là **tình trạng như nhân viên thường** (`doneTitle`, `waitingTitle`, §42, vd `Đang chờ Quản lý trực tiếp (domain) đánh giá - hạn chót …`), bên dưới **giữ** dòng `Bạn nghỉ thai sản, không bắt buộc Tự đánh giá.` (giải thích vì sao không có điểm NV, không phải nộp trễ); bước QLTT còn thiếu mục tiêu thì thêm `QLTT sẽ bổ sung **[loại]** trước khi đánh giá.` (tiêu đề đã ghi đủ tên vai nên viết `QLTT`, `PMSUi.abbrLm`). Các ô khóa, không dùng chữ `Dừng quy trình`.
  Tình huống demo: `nv26` (Nhân viên) - `lm28` (QLTT), hồ sơ `y2` ngày 22/01/2027.
- **Thai sản không tự đánh giá mà QLTT cũng không đánh giá tới hết hạn** (chị chốt 18/10/2026, như mốc F3 của hồ sơ thường): hồ sơ
  không có điểm nào để hệ thống tự lấy nên **dừng quy trình** (`p.stopped`, trạng thái `Dừng quy trình`). Nhân viên thấy khối vàng
  `Dừng quy trình đánh giá cuối năm - không có điểm trên hệ thống`, `**Lý do:** Bạn nghỉ thai sản, không bắt buộc Tự đánh giá, và QLTT không đánh giá trước hạn chót ….` **Không có dòng hình
  thức xử lý** vì nhân viên thai sản không có lỗi. QLTT thấy khối Dừng quy trình như F3 (§48). Ví dụ `y2` ngày 09/02/2027.

## 41. Ô bắt buộc điền và ⓘ định nghĩa mức điểm

Chốt ngày 17/09/2026.

### 41.1 Ô bắt buộc điền

- **Ô cần điền viền hồng đậm** (góp ý UT D2, chị chốt 16/12/2026; E-05 và M-06): ô chọn điểm và ô nhận xét đang sửa được viền `1.5px --brand`; phần chỉ xem viền xám mảnh,
  nền `--z50`. Ô còn thiếu khi bấm gửi vẫn viền đỏ. Danh sách M-05: ô điểm của QL cấp 2, HOD (và ô chọn điểm trong popup) cũng viền như vậy **khi đang trong
  timeline của vai**, kể cả ô đã có điểm vì còn sửa được; ngoài timeline viền xám.
- **Cột `Điểm QLTT` cùng màu với cả hàng**: tên cột nền hồng nhạt, ô nền trắng, không tô xám (cùng ngày; cả tab Giữa năm).

- **Bỏ nhãn `Bắt buộc`** ở góc panel.
- Thay bằng **dấu sao đỏ** `*` đặt ngay sau nhãn của chính ô phải điền, kèm chữ
  `bắt buộc` ở dạng chỉ trình đọc màn hình đọc được.
- Áp cho: ba ô nhận xét nhóm, ô Điểm toàn diện, ô Nhận xét toàn diện.
- Chỉ hiện khi ô đang sửa được. Đọc thôi thì không có dấu sao.
- Ô chọn điểm chưa có giá trị hiện chữ gợi ý `Chọn điểm 1-5` (EN `Select 1-5`) thay cho `—`, cả ô
  điểm từng mục tiêu và ô Điểm toàn diện. Ô tự nới rộng (`.rt-unset`, tối thiểu 112px), chữ 12px/500
  `--z600`; chọn điểm rồi thì trở về ô gọn như cũ. Dùng chung ở `PMSUi.rating` nên áp cho cả E-05 và M-06.
- **Bấm Gửi khi còn thiếu** (chốt 28/09/2026, màn Nhân viên):
  - Popup tiêu đề `Bạn chưa thể gửi Tự đánh giá vì thiếu thông tin`, dòng `Bạn vui lòng bổ sung:` rồi **mỗi khối còn
    thiếu một gạch đầu dòng**, chỉ nói thiếu `điểm đánh giá`, `nhận xét` hay `điểm đánh giá và nhận xét`: `Mục tiêu công việc: điểm
    đánh giá`, `Đánh giá toàn diện: nhận xét`. **Không liệt kê tên mục tiêu hay giá trị cốt lõi** vì tên dài làm rối (chị chốt
    17/12/2026). Dòng cuối `Các ô còn thiếu sẽ được đánh dấu viền đỏ trên màn hình.`, nút `Đã hiểu`. E-05 và M-06 dùng chung
    `PMSUi.missingHtml`.
  - Đóng popup (`Đã hiểu`, dấu x, Esc) thì mọi ô còn thiếu có **viền đỏ** `--err` kèm quầng `--err-bg` (COMPONENTS §14)
    và màn cuộn tới ô thiếu đầu tiên. Ô nào điền rồi thì hết đỏ ngay; đổi nhân viên thì xóa hết.
  - Ô bắt buộc: điểm từng mục tiêu chưa khóa (§13.1), nhận xét nhóm công việc và phát triển khi nhóm có mục tiêu, điểm
    năm giá trị cốt lõi, nhận xét nhóm hành vi, điểm và nhận xét toàn diện (`missingGroups` trong `yer-employee.js`).

### 41.2 ⓘ định nghĩa mức điểm

**ⓘ chỉ xuất hiện sau khi đã gửi.** Trong lúc đang nhập, định nghĩa đã nằm sẵn ở ô ngay
dưới ô chọn điểm nên thêm ⓘ là thừa. Điều này đúng với §4 và **thay** §34.

### 41.2b Ô Ý nghĩa thang điểm

Ô định nghĩa nằm dưới ô nhận xét toàn diện, là một **panel có tiêu đề riêng**:

- Tiêu đề `Ý NGHĨA THANG ĐIỂM` (EN: `WHAT THIS RATING MEANS`), chữ hoa, kèm icon
  `bx-info-circle`. Không có tiêu đề thì đoạn chữ nằm trơ dưới ô nhận xét và người đọc
  không biết đây là giải thích mức điểm hay gợi ý viết nhận xét.
- **Màu xám ở mọi màn** (chị chốt lại 07/10/2026, thay xanh nhạt), một màu cho mọi mức điểm, viền đơn 1px đều bốn cạnh:

  | Phần | Màu |
  |---|---|
  | Nền | `--z50` |
  | Viền | `--z200` |
  | Tiêu đề và icon | `--z600` |
  | Nội dung | `--z700` |

- **KHÔNG đổi màu theo điểm cao thấp và không có vạch màu dày bên trái.** Đây là thông tin
  giải thích chứ không phải trạng thái; tô theo điểm thì điểm thấp ra một ô đỏ, đọc thành lỗi.
- Tooltip của ⓘ (nhánh chỉ xem) dùng lại đúng đoạn định nghĩa nhưng **không lặp tiêu đề**,
  vì đã có `aria-label` nói rõ đây là định nghĩa mức điểm.
- **M-06 dùng đúng vị trí này** (chốt 30/09/2026): ô `Ý nghĩa thang điểm` của ô Đánh giá toàn diện đang sửa nằm dưới ô
  nhận xét (`#yer-md-op-def`, qua `defInto` của `PMSUi.rating`), không chen giữa ô chọn điểm và ô nhận xét. Popup chấm điểm
  trên lưới M-05 thì đặt ô này ngay dưới ô chọn điểm vì popup không có ô nhận xét dài phía trên.

### 41.3 Tên và định nghĩa mức điểm lẻ

Lấy **nguyên văn** từ file đề xuất, không rút gọn:

- Tên mức: `Giữa mức 1 - Không đạt yêu cầu và 2 - Hoàn thành một phần`,
  chứ không phải `Giữa mức 1 và 2`.
- Chip tên mức dùng **một màu xanh dương cho mọi mức 1-5** (chị chốt 07/10/2026, màu cũ của mức 4: `lbl-good`, `--info*`), không đổi
  màu theo điểm, ở mọi màn và popup YER (`PMSUi.rating`, bảng `TONE` của `yer-ui.js`).
- Trong chip tên mức (chị chốt 04/10/2026, mọi màn dùng `PMSUi.rating`): tên mức in đậm, chữ nối thường: mức nguyên đậm cả tên,
  mức nửa bậc `Giữa mức **1 - Không đạt yêu cầu** và **2 - Hoàn thành một phần**`. Chip **chỉ một dòng**, không bao giờ vỡ chữ;
  không đủ chỗ thì cả chip (cùng ⓘ) xuống dòng và bắt đầu từ mép trái ô (trong dòng `Điểm toàn diện:` điểm, ô chọn, chip là phần tử
  ngang hàng của dòng, `.op-score-row [data-rt]{display:contents}`). Chữ trong ô chọn điểm căn trái ở mọi trạng thái (chưa chọn, đã chọn, mở lại danh sách).
- Định nghĩa: `Hiệu quả công việc của nhân viên đã vượt trên các tiêu chí của mức X - …
  và chưa đạt trọn vẹn các tiêu chí cần thiết của mức Y - …`

### 41.4 Thanh công cụ soạn thảo

**Bỏ ô chọn định dạng Normal / Tiêu đề** khỏi mọi ô nhận xét của kỳ cuối năm. Nhận xét
đánh giá là văn xuôi ngắn, không cần cấp độ tiêu đề. Thanh công cụ còn B, I, U và danh sách.

### 41.5 Khối Lưu ý

- Cách khối bên dưới **18px**, không để dính vào bảng mục tiêu.
  `.info-note` vốn chỉ được định nghĩa cho `#mpanel-myr` nên trong `#yer-root` phải khai lại.
- Không có dòng nhắc kết quả giữa năm (bỏ 21/12/2026).

## 42. Banner sau khi gửi và nhãn mục tiêu

Chốt ngày 17/09/2026.

- **Box trạng thái chỉ nói về bước đang diễn ra** (chị chốt 16/12/2026, mọi vai, E-05 và M-06, thay các bản trước):

  | Thời điểm | Màu | Tiêu đề | Dòng dưới (mỗi ý một dòng, chữ thường) |
  |---|---|---|---|
  | Trong timeline của vai đang xem, chưa xong | vàng | việc cần làm và thời hạn: `QLTT (QL cấp 2, HOD) cần hoàn thành đánh giá - hạn chót 18:00 ngày …`, `Bạn cần hoàn thành Tự đánh giá cuối năm - hạn chót …` | ngay dưới tiêu đề: `Sau khi gửi đánh giá, [Vai] có thể chỉnh sửa cho tới hạn chót.` (Nhân viên: `Sau khi gửi, bạn có thể chỉnh sửa …`); không có dòng xem lại kết quả giữa năm ở mọi vai (chị bỏ 21/12/2026) |
  | Vai của bước đang mở đã xong, còn hạn | xanh, cho mọi người xem | chỉ trạng thái: `[Vai] đã hoàn thành đánh giá`, `Nhân viên (Bạn) đã hoàn thành Tự đánh giá` | `Có thể chỉnh sửa tới 18:00 ngày …`; chính vai đó có nút `Chỉnh sửa` |
  | Qua hạn của vai đó | xanh nếu người xem đã xong việc của mình, chưa xong thì vàng | `Đang chờ [vai kế tiếp] (domain) đánh giá - hạn chót …`; hết bước HOD `Đang chờ công bố kết quả - ngày …` | không có |
  | Đã công bố | xanh | `Đã công bố kết quả đánh giá cuối năm 2026` | `Ngày công bố: dd/mm/yyyy` |

  - **Thông tin nộp trễ luôn phải giữ** ở mọi dòng của bảng trên: nhãn đỏ một dòng, hình thức xử lý một dòng (§27.1), **hai dòng chung một vùng ở tầng dưới** (chị chốt 16/12/2026; `lateMore`, `.yer-sb-grp`, box vàng của E-05 `.yer-late-zone`). Chủ đề khác thì ở vùng khác; **không có đường kẻ ngăn vùng** trong box (chị bỏ 21/12/2026), chỉ cách nhau một khoảng nhỏ; câu được chỉnh sửa nằm dưới tiêu đề.
  - **Popup xác nhận và cụm ngày giờ** (chị chốt 21/12/2026): popup xác nhận có danh sách hoặc đoạn riêng (gửi, gửi lại đánh giá của QLTT; gửi, nộp bổ sung, chỉnh sửa Tự đánh giá; chỉnh sửa đánh giá đã gửi) rộng **520px** (`yer-confirm-dlg`); popup một câu giữ 440px, popup ghi điểm hàng loạt 640px. Cụm giờ và ngày (`18:00 ngày dd/mm/yyyy`, `lúc 14:40 ngày …`) **không bao giờ bị ngắt dòng** ở box và popup của E-05, M-06, M-05 (`PMSUi.keepDates`).
- **Tên vai QLTT trong câu** (chị chốt 21/12/2026): câu hướng dẫn, cung cấp thông tin trong box, popup, tooltip, tour viết đủ `Quản lý trực tiếp` (vd `Quản lý trực tiếp cần hoàn thành đánh giá`, `Đang chờ Quản lý trực tiếp (domain) đánh giá`, `Quản lý trực tiếp cũ`); nhãn ngắn vẫn viết tắt `QLTT`: tiêu đề cột, ô điểm (`Điểm QLTT`, cụm điểm `QLTT:`), chip trạng thái (`Chờ QLTT đánh giá`), dòng đếm (`cần QLTT đánh giá`), các bước của Tiến trình, nhãn ô nhận xét. QL cấp 2, HOD giữ như cũ. **Ngoại lệ** (chị chốt 21/12/2026, `PMSUi.abbrLm`, dùng trong khung chung `PMSUi.banner`, box đang chỉnh sửa của M-06 và mọi popup YER qua `PMSUi.dialog`: tiêu đề có tên vai thì cả thân viết `QLTT`, không thì lần nhắc đầu giữ đủ, các lần sau `QLTT`): trong một box, tiêu đề đã ghi đủ `Quản lý trực tiếp` thì các dòng bên dưới của box đó viết tắt `QLTT` cho gọn (vd box `Quản lý trực tiếp cần hoàn thành đánh giá` có dòng `Sau khi gửi đánh giá, QLTT có thể chỉnh sửa cho tới hạn chót.`).
  - **Box đang chỉnh sửa** (E-05, M-06; chị góp ý 21/12/2026): dòng bản đang được thấy ghi thêm `Nếu [bạn | Quản lý trực tiếp] không gửi lại trước hạn chót, hệ thống ghi nhận bản này.` trong cùng một dòng.
  - **Box dừng quy trình**: dòng hình thức xử lý ghi rõ là của nhân viên vì không hoàn thành Tự đánh giá (21/12/2026): E-05 `Hình thức xử lý do bạn không hoàn thành Tự đánh giá:`, M-06 `Hình thức xử lý cho nhân viên do không hoàn thành Tự đánh giá:`.
  - **Box chờ nộp bổ sung (M-06)** tương ứng box nộp trễ của Nhân viên (21/12/2026): dưới nhãn trễ là `Nếu nộp ở lần nhắc này: …`, lần 1-3 thêm `Nếu không nộp, chuyển sang lần nhắc thứ k+1: …`; chỉ lần 4 mới có `Nếu hết 4 lần nhắc mà nhân viên không nộp: Quản lý trực tiếp vẫn cần [duyệt mục tiêu và] đánh giá cho tới hạn chót 18:00 ngày …` (không ghi từ ngày nào). Cách một khoảng (12px) rồi dòng mục tiêu, mục tiêu đang chờ duyệt cũng tính là thiếu (chị chốt 21/12/2026, `Y.missingGoalTypes`): `Nhân viên đang thiếu **[loại]**. Khi nhân viên gửi mục tiêu, Quản lý trực tiếp duyệt tại tab Danh sách mục tiêu.`
  - **Gạch đầu dòng trong box** (chị chốt 21/12/2026, `PMSUi.noteList`): từ hai dòng thông tin trở lên mới dùng gạch đầu dòng; chỉ một dòng thì để chữ thường. Áp dụng mọi box của E-05, M-06, gồm vùng tầng dưới box trạng thái M-06 (`zone`: nhãn trễ đứng riêng một dòng, các dòng còn lại theo quy tắc), box dừng quy trình (`Lý do`, `Hình thức xử lý` thành hai gạch đầu dòng) và box không nộp sau 4 lần nhắc. Riêng các câu hình thức xử lý ngay dưới nhãn trễ của box nộp trễ, chờ nộp bổ sung giữ chữ thường (mỗi câu có nhãn in đậm đầu dòng, chị duyệt mẫu 21/12/2026). Không nộp sau 4 lần nhắc thì luôn có nhãn đỏ `NV không nộp bổ sung Tự đánh giá sau 4 lần nhắc` và hình thức xử lý.
  - **Không ghi** mốc giờ gửi của bất kỳ vai nào; không nhắc bước đã qua; không có `[Vai] không đánh giá trước hạn chót …`.
  - QL cấp 2, HOD trên M-06: box **chỉ ghi** được chỉnh sửa tới khi nào, **không có nút** `Đánh giá` / `Chỉnh sửa` (chị bỏ 17/12/2026); hai vai này đánh giá và sửa ở danh sách M-05 (§8.3). Chỉ QLTT có nút `Chỉnh sửa` trong box.
    Không viết `Màn này chỉ để xem …`.
  - Không bao giờ báo chờ một vai chưa tới timeline; bước của vai đang xem chưa mở thì không có dòng việc của vai đó. Nhân viên chưa gửi, còn hạn: quản lý thấy `Nhân viên chưa Tự đánh giá - hạn chót …`; sau hạn là `Đang chờ nhân viên nộp bổ sung` (§27).
  - Luật ở model: `PMSYer.doneStage`, `doneTitle`, `doneUntil`, `waitingTitle`, `boxTone`; M-06 dựng bằng `banner`, `subLines`, `lateMore`.
- **Mốc gửi có giờ** ở popup, lịch sử chỉnh sửa, mascot (box không ghi mốc gửi, chị chốt 16/12/2026): `lúc hh:mm ngày dd/mm/yyyy` (`PMSYer.atText`); hạn chót luôn `18:00 ngày dd/mm/yyyy`
  (`PMSYer.dueText`), ở box, popup, tooltip, mascot của E-05, M-06, M-05. Giờ gửi Tự đánh giá lấy lần gửi gần nhất trong lịch sử
  (`PMSYer.selfSentText`), E-05 và M-06 cùng đọc. Chỉ ghi ngày: `Mở từ`, `Ngày công bố`, `Ngày làm cuối`, ngày QLTT thêm mục tiêu, ngày tải file lên.
- **Icon Lịch sử chỉnh sửa** (chị chốt 16/12/2026, thay liên kết chữ ở dòng phụ): nút icon `bx-history` cố định trong cụm nút bên phải, thứ tự
  `Chỉnh sửa`, lịch sử, tải; cùng chỗ ở mọi trạng thái (còn hạn, qua hạn, đã công bố) của E-05 và M-06. Rê chuột hiện tên ngay trên nút
  (`PMSUi.historyBtn`), bấm mở popup. Vai nào xem lịch sử của vai đó (§8.2); chưa có lịch sử hoặc hồ sơ nộp bổ sung thì không có icon.
- **Tiêu đề khi đang chờ người khác** (chị chốt 15/12/2026, góp ý UT C3, thay tiêu đề `Đã hoàn thành …` và dòng `Tiếp theo:`):
  `Đang chờ [vai] (domain) đánh giá - hạn chót 18:00 ngày dd/mm/yyyy`, **chỉ hạn chót, không ghi ngày bắt đầu** (chị chốt
  15/12/2026). **Tới lượt chính vai đang xem** thì câu là việc phải làm: `QLTT (QL cấp 2, HOD) cần hoàn thành đánh giá - hạn chót 18:00 ngày …` (chị chốt
  16/12/2026, tham số `viewer`), cùng kiểu `Bạn cần hoàn thành Tự đánh giá cuối năm - hạn chót …` của E-05; các cấp xong hết thì `Đang chờ công bố kết quả - ngày
  dd/mm/yyyy`; đã công bố giữ `Đã công bố kết quả đánh giá cuối năm 2026`. Câu ở model `PMSYer.waitingTitle(p, lang, viewer)` (dựa trên
  `nextStep`), E-05 và M-06 cùng gọi. Icon `bx-time-five` khi đang chờ.
  - Điểm bên phải: E-05 `Điểm NV`, `Điểm cuối cùng`; M-06 `NV`, `QLTT`, `QL cấp 2`, `HOD`, `Điểm cuối cùng` (cấp chưa đánh giá `—`,
    `.yer-md-scores`, số 17px để tiêu đề vừa một dòng ở 1440).
  Với hồ sơ gửi trễ, **không dùng badge `Nộp trễ hạn`**.
- **Đã công bố thì mọi hồ sơ có kết quả đều có banner `Đã công bố kết quả đánh giá cuối năm 2026`** (chị chốt 18/10/2026), kể cả hồ
  sơ không tự đánh giá (thai sản, hết 4 lần nhắc mà QLTT vẫn đánh giá): `Điểm tự đánh giá` để `—`, `Điểm cuối cùng` có số. Banner
  thay chỗ mọi khối (khối Lưu ý thai sản, khối vàng hết 4 lần nhắc), đúng dòng 1 của §40.5a.
- Dòng `Tiếp theo:` trong banner E-05 (18/10/2026) **đã bỏ** (15/12/2026): tiêu đề nói đang chờ ai và hạn chót. `PMSYer.nextStep` vẫn
  là luật chung, `waitingTitle` dựng câu từ đó.
  Quy trình có đi tiếp được không (chị yêu cầu xét riêng hồ sơ nộp bổ sung): hồ sơ đã có bài Tự đánh giá **không bị dừng giữa chừng**,
  vì cấp nào quá hạn mà không đánh giá thì đi tiếp với ô điểm của cấp đó để trống (§6); nên banner luôn có bước kế.
  Hồ sơ dừng (`p.stopped`) chỉ xảy ra khi nhân viên không gửi, lúc đó không có banner mà có khối vàng `Dừng quy trình đánh giá cuối
  năm` (§27.1); `nextStep` trả về null.
- **Banner hai tầng, cùng khung với M-06** (chị chốt 05/10/2026; khung dùng chung `PMSUi.banner` trong `assets/yer-ui.js`,
  sửa khung ở đó để hai màn luôn giống nhau):
  - tầng trên: icon, tiêu đề, dòng ngắn dưới tiêu đề (có thể chỉnh sửa tới khi nào); bên phải điểm, nút `Chỉnh sửa`
    (nền hồng, chỉ khi còn hạn), icon Lịch sử chỉnh sửa và nút tải xuống;
  - tầng dưới (viền nét đứt, thẳng lề với tiêu đề): `Hình thức xử lý: …` (§27.1).
    Không có dòng nào thì không có tầng dưới.
- **Nút tải xuống** (chốt 28/09/2026): icon `bx-download` như nút tải ở tab Danh sách mục tiêu, bấm vào mở menu chọn
  `PDF (.pdf)` hoặc `Excel (.xlsx)` (dùng lại `.download-menu` của E-05). Thay nút icon PDF cũ.
- Khối Đánh giá toàn diện, ô của QLTT: **không có dòng điểm nào**, kể cả dòng `Điểm toàn diện: - Chưa công bố` (bỏ
  28/09/2026). Ô chỉ giữ khoảng trống để hai ô nhận xét thẳng hàng. Nhân viên không bao giờ thấy điểm toàn diện của QLTT (§7).
- Tiêu đề ô ghi kèm **domain trong ngoặc đơn** của người đánh giá (chị chốt 15/12/2026, thay `- domain`), chữ thường 12px
  `--z600`, không viết hoa theo tiêu đề: `Quản lý trực tiếp đánh giá (domain)`, `Nhận xét của Quản lý cấp 2 (domain)`,
  `Nhận xét của Trưởng đơn vị (domain)`.
  Domain lấy từ `PMSYer.actors(p)`, cùng nguồn với nút Tiến trình đánh giá.
- **Domain luôn trong ngoặc đơn** (chị chốt 15/12/2026): ở mọi màn YER, domain là thông tin bổ sung cho danh từ đứng trước (tên,
  tiêu đề, bước, điểm) thì ghi `(domain)`, không ghi ` - domain` hay domain trơ. Gồm dòng `Tiếp theo:` (banner và khối Lưu ý E-05),
  domain người chấm dưới điểm trong bảng mục tiêu (`byLine` E-05, M-06), thẻ điểm của popup AI Summary (`scoreCard`).
- Bớt viền trong khối Đánh giá toàn diện và khối Nhận xét của các cấp quản lý: bỏ khung của từng ô, chỉ giữ
  một vạch chia giữa hai cột; ô chỉ xem dùng nền `--z50`, không viền.
- **Bỏ nhãn `Đã thay đổi sau Mid-Year`** trên thẻ mục tiêu. Kỳ cuối năm chấm trên mục tiêu
  hiện tại, lịch sử thay đổi không đổi cách chấm. Điều này **thay** phần badge ở §11.

## 43. Mascot hướng dẫn của màn Nhân viên

Chốt ngày 17/09/2026. Thay nút `Xem hướng dẫn` cũ (từng đặt cạnh `Lưu nháp` và `Gửi tự đánh giá`).

- Mascot là component dùng chung `PMSUi.mascotGuide(opts)` trong `assets/yer-ui.js` (chốt 04/10/2026), E-05 và **M-06** cùng gọi,
  mỗi màn chỉ đưa câu chữ và các bước. M-06: bóng thoại `Hồ sơ đang ở bước [X]`, [X] là `Đánh giá cuối năm`, `Đánh giá nhân viên
  thai sản`, `Chờ nhân viên nộp bổ sung`, `Đã hoàn thành đánh giá`, `Chỉnh sửa đánh giá`, `Dừng quy trình đánh giá cuối năm`, `Chờ mở bước
  đánh giá của [Vai]` (thay `Chưa tới bước của bạn`, 04/10/2026), `Đã hết hạn đánh giá` hoặc `Chờ cấp trước đánh giá`. Tour M-06 đi qua tab, nút Tiến trình đánh giá, khối của tình trạng hồ sơ
  (khối vàng, banner nộp trễ, banner đã hoàn thành, khối đang chỉnh sửa, hướng dẫn thai sản hoặc Lưu ý), AI Summary và Phản hồi
  đã nhận, rồi khi đang sửa được: ba nhóm mục tiêu (QLTT), ô Đánh giá toàn diện, `Lưu nháp`, nút gửi. Chỉ giữ bước có khối đang
  hiện trên màn. Nút tab Cuối năm của M-06 có `id="tab-yer"` như E-05.
- **Mascot và tour nói đúng vai, đúng thời điểm** (G1, chị chốt 16/12/2026), cùng một trạng thái với box đầu tab:
  - tới lượt vai đang xem thì bước là việc của vai đó (`Đánh giá cuối năm`, `Bổ sung mục tiêu`, `Nộp bổ sung Tự đánh giá`), không viết `Chờ …`; QL cấp 2, HOD cũng vậy dù chấm ở M-05;
  - E-05 ngoài các việc trên lấy nhãn trạng thái ở model (`Y.status`, §47), còn hạn mà đã gửi thì `Đã hoàn thành Tự đánh giá`;
  - hồ sơ đặc biệt (nộp trễ, hết 4 lần nhắc, thai sản, đã dừng) tour chỉ dẫn tới box đầu tab, không kể lại rule; chỉ ai thiếu mục tiêu mới nhắc bổ sung;
  - đã xong mà còn hạn: `Bấm Chỉnh sửa … Có thể chỉnh sửa tới …`; hết hạn: `… đã hết hạn chỉnh sửa. Xem hồ sơ đang ở bước nào tại đây.`; bản nộp bổ sung: `không thể chỉnh sửa`.
- Mascot MoMo đứng ở **góc phải thanh tab**, thay hẳn nút `Xem hướng dẫn`.
- Rê chuột hoặc focus thì đổi sang pose vẫy tay và hiện bóng thoại. Bấm thì chạy tourguide.
- Bóng thoại có tiêu đề `Xin chào, mình là tour guide của bạn!` và **một câu cố định**:
  `Bạn đang ở bước [X]. Mình sẽ dẫn bạn qua các việc cần hoàn thành nhé!` Chỉ tên bước [X]
  đổi theo hồ sơ và được làm nổi thành chip hồng: `Nộp trễ hạn`, `Chưa đủ điều kiện`,
  `Đã công bố kết quả`, `Chỉnh sửa tự đánh giá`, `Chờ Quản lý đánh giá`, `Không yêu cầu tự đánh giá`,
  `Quá hạn tự đánh giá` hoặc `Tự đánh giá`. `Chưa đủ điều kiện` chỉ còn dùng khi thiếu mục tiêu mà đã
  hết hạn; còn hạn thì là `Tự đánh giá` (§5). Sửa ngày 27/09/2026.
- Cuộn xuống thì mascot rời thanh tab và bám sát mép phải màn hình.
- Các bước của tourguide theo tình trạng hồ sơ. Luôn có hai bước đầu: tô **đúng tab** Đánh giá
  cuối năm, rồi nút Tiến trình đánh giá (hồ sơ đang ở bước nào; bấm để xem đủ các bước và hạn chót). Sau đó:

  | Tình trạng | Bước tiếp theo |
  |---|---|
  | Trong cửa sổ nộp trễ | khối thông báo quá hạn (`.yer-late-note`) |
  | Thiếu mục tiêu, hết hạn | khối cảnh báo |
  | Đã gửi | banner đã hoàn thành (nói còn chỉnh sửa được tới ngày nào, hoặc đã hết hạn) |
  | Quá hạn, chưa gửi | khối báo đã quá hạn |
  | Đang tự đánh giá hoặc đang chỉnh sửa | khối cảnh báo thiếu mục tiêu hoặc khối Đang chỉnh sửa (nếu có), rồi `Đánh giá Mục tiêu công việc`, `Đánh giá Mục tiêu phát triển`, `Đánh giá Mục tiêu hành vi`, `Hoàn tất đánh giá toàn diện` (chỉ tô ô của Nhân viên), `Lưu nháp`, `Gửi tự đánh giá` |
- Mỗi thẻ của tourguide có hình mascot theo pose hợp nội dung bước đó.
- Sáu pose nằm ở `assets/mascot/`: `idle`, `wave`, `run`, `cheer`, `wink`, `think`.
- Khối `Lưu ý` vẫn giữ, nhưng **ẩn sau khi nhân viên đã nộp**: nội dung đó chỉ có nghĩa
  trước khi tự đánh giá.

## 44. Thanh Chế độ demo

**Thanh ẩn mặc định** để bản dựng nhìn như sản phẩm thật khi trình bày hoặc chụp ảnh.

Ba cách mở lại:

| Cách | Dùng khi nào |
|---|---|
| Bấm viên **Demo** ở góc dưới bên phải | cách thông thường, luôn có khi thanh đang ẩn |
| Nhấn phím **`D`** | bật tắt nhanh, không dùng được khi con trỏ đang ở trong ô nhập |
| Thêm **`?demo=1`** vào URL | mở sẵn ngay khi tải trang, tiện cho deep link |

Deep link đầy đủ: `E-05/index.html?demo=1&role=nv&date=2027-01-20&emp=y11`,
hoặc ngắn gọn `E-05/index.html?demo=1&scenario=nv06`.

Trang gốc `index.html` chuyển sang `E-05` và **giữ nguyên query và hash**, nên deep link đặt ở trang gốc
vẫn chạy. Nút đổi vai ở sidebar ghi vai vào phiên rồi mới chuyển trang, để sang `M-05` không bị màn rỗng.

**Review bộ trạng thái theo mốc timeline (danh sách M-05, 08/10/2026):** bấm một mốc ở hàng `Giai đoạn` thì ngày hệ thống nhảy tới
giữa giai đoạn đó. Hai bước nội bộ của HR (Upload điểm CEO, Duyệt điểm final) không có nút riêng: muốn xem `Chờ công bố kết quả` thì
kéo thanh ngày tới khoảng sau hạn HOD và trước ngày công bố (chị chốt 08/10/2026). Dòng
`Trạng thái ở ngày này:` đếm các trạng thái đang có trên danh sách của vai đang xem ở ngày đang chọn (`Chưa tự đánh giá (15) - NV đã
tự đánh giá (5) - …`), cùng nhãn với cột Trạng thái (§47). Dữ liệu demo có đủ cả 14 trạng thái ở các mốc.

### 44.1 Thanh demo tự điều hướng

Mỗi vai làm việc trên một màn khác nhau, nên đổi vai mà ở nguyên màn cũ thì người xem
chỉ thấy màn trống. Thanh demo tự chuyển sang đúng màn:

| Chọn | Đi tới |
|---|---|
| Vai **Nhân viên** | `E-05/index.html` |
| Vai **Quản lý trực tiếp**, **Quản lý cấp 2**, **Trưởng đơn vị** | `M-05/index.html` |
| Một **tình huống** | màn ghi ở trường `screen` của tình huống đó |

`?demo=1` và `?lang=` được giữ lại khi chuyển màn; vai trò, nhân sự và ngày hệ thống
đi theo phiên trong `localStorage` nên không cần đặt lại trên URL.

**Một ô chọn tình huống chung cho cả ba màn** (chị chốt 15/12/2026, thay cách chia E-05 / M-05 / M-06 cũ: trước đây M-05 không
có ô chọn nên các tình huống của M-05 chỉ mở được bằng URL):

- Ô `Tình huống` có **đủ mọi tình huống** (74 tình huống), giống nhau ở E-05, M-05, M-06. Chọn tình huống nào thì vai, ngày đổi
  theo và **tự sang đúng màn** (trường `screen`). Định danh theo mã tình huống (`sc:<id>`): một người có thể ở nhiều tình huống.
- **Nhóm theo vai, rồi theo mốc** (`PMS_YER_SUBGROUPS`, trường `sub` của mọi tình huống):
  - Nhân viên: `Trong thời gian Tự đánh giá`, `Sau hạn Tự đánh giá (đã gửi đúng hạn, thai sản)`, `Quá hạn, đang trong các lần
    nhắc`, `Đã nộp bổ sung`, `Không nộp sau 4 lần nhắc`.
  - QLTT: `Trước bước`, `Trong bước` (ba nhóm con `Hồ sơ cần đánh giá`, `Nộp bổ sung Tự đánh giá`, `QLTT đã gửi`), `Sau bước`,
    `Danh sách nhân viên (M-05)`.
  - Quản lý cấp 2, Trưởng đơn vị: `Trước bước`, `Trong bước`, `Sau bước`, `Danh sách nhân viên (M-05)`.
  Tên nhóm Trước / Trong / Sau gọi đúng tên bước trong nút Tiến trình đánh giá (test khóa: `-pre` thì bước của vai còn `future`,
  `-in` là `open`, `-post` là `closed`). Nhóm của Nhân viên và nhóm Danh sách xếp theo ngày; nhóm khác giữ thứ tự đã chốt.
- **Tiêu đề nhóm hiện rõ trong danh sách** (chị góp ý 15/12/2026): dòng tên vai in hoa nền hồng (`.dm-opt-role`), dòng mốc chữ đậm
  nền xám (`.dm-opt-sub`, phần sau `Vai - ` của tên nhóm), cả hai không chọn được; tình huống thụt vào dưới mốc. Không dùng
  `optgroup` vì nhãn của nó chỉ thấy như dòng cách.
- Tên tình huống: `mã - [màn] Tình trạng (Tên nhân viên)`, vd `lm2-09 - [M-05] Đổi QL cấp 2: QL cấp 2 cũ đã lưu điểm (Đoàn
  Minh Tuấn)`. Không dùng gạch dài.
- Nút `◀` `▶` hai bên ô chọn đi lần lượt **cả danh sách** (sang màn khác khi cần), bộ đếm `n/74`, số `Đã xem n` và nút `Xóa dấu
  đã xem`, ở cả ba màn. Tình huống đã mở có dấu `✓` đứng đầu. Dấu đã xem chỉ lưu trên máy người review (`localStorage` khóa
  `pms-yer-demo-seen`); `Đặt lại tất cả` không xóa nó.
- E-05 và M-05 vẫn giữ ô `Vai trò`, thanh `Ngày hệ thống` và hàng `Giai đoạn` (M-05 có dòng `Trạng thái ở ngày này:`) để xem tự
  do ngoài tình huống. M-06 chỉ có ô chọn, ngày của tình huống, dòng `Cần xem:` (trường `wvi` / `wen`, gồm cả thao tác cần thử),
  nút `Xem phía Nhân viên`. E-05 có `Xem phía Quản lý` (phiên ghi `from`, hoặc tình huống có `pair` trỏ về).
- `Làm lại tình huống`: xóa thao tác trên hồ sơ đang xem. `Đặt lại tất cả` (chữ nhạt) xóa mọi thao tác, có popup xác nhận.
- Danh sách `M-05` **không thêm gì** vào chính màn để phục vụ demo (chị chốt 04/10/2026); mọi điều khiển nằm trên thanh demo.
- Hai bước nội bộ `Total Reward` và `HR Director` không hiện trên thanh demo của màn Quản lý,
  đồng nhất với 5 bước của nút Tiến trình đánh giá trên màn hình.

**Use case và tab Giữa năm** (chốt 27/09/2026): chọn use case trên thanh demo thì phiên ghi `scenario`;
chỉ khi đó tab Giữa năm mới chuyển thành dữ liệu lịch sử của kỳ cuối năm. Không có use case thì màn MYR
hiển thị bình thường, độc lập. Chi tiết ở `docs/modules/myr/MYR-SPEC.md` §2a.

## 45. Bộ kiểm thử

| Lệnh | Phạm vi |
|---|---|
| `npm test` | Feedback (`E-04`, `H-05`, `M-04`) và org-chain |
| `npm run test:yer` | luồng Đánh giá cuối năm và H-08: `YER-demo/yer-enhancements.test.js`, `H-08/hod-upload.test.js` |

`yer-enhancements.test.js` nạp trực tiếp `assets/yer-data.js` và `assets/yer-model.js` trong `vm`,
kèm `assets/employees-data.js` — thiếu file này thì `profile()` của `e1`..`e16` trả về null.
Những luật đã khóa bằng test: bộ tình huống xếp theo bốn vai trò và mỗi tình huống
nằm đúng nhóm vai của nó, mọi tình huống đều dựng được hồ sơ tại ngày hệ thống đã chọn,
các tình huống của Nhân viên ra đúng trạng thái mong đợi, thiếu WHAT khác thiếu DEV
ở dữ liệu chứ không chỉ khác câu chữ, nhân viên ngoài kỳ thì tab bị khóa, ba trạng thái mục tiêu
của luồng nộp trễ, thai sản không vào luồng nộp trễ, hồ sơ đã nộp trễ chuyển sang chờ Quản lý,
mascot thay nút hướng dẫn, ba file mẫu có thật, thanh demo ẩn nhưng viên Demo luôn mở được.
Thêm ngày 27/09/2026 (đợt 2): bảy tình huống Nhân viên đúng thứ tự và trạng thái, thiếu mục tiêu vẫn nhập
và lưu nháp nhưng không gửi được, mở lại, gửi lại và lịch sử chỉnh sửa (§8), nhãn tab theo giai đoạn và nhãn
tab Mục tiêu (§18.4), không còn câu không có kết quả giữa năm, nhóm nút nổi, ô `Chọn điểm 1-5`, dropdown
tình huống của E-05.
Thêm ngày 28/09/2026: mười sáu tình huống Nhân viên (có nộp bổ sung ở từng lần nhắc và không nộp sau 4 lần),
không còn nhóm `Hồ sơ khác`, hạn chấm QLTT riêng cho hồ sơ nộp bổ sung, màn quá hạn giữ bố cục thường với các ô
khóa và popup nộp bổ sung, dòng `Điểm toàn diện: - Chưa công bố` ở ô QLTT (đã bỏ ở đợt 4).
Thêm ngày 28/09/2026 (đợt 4): nhãn tab `Cần hoàn tất`, lần nhắc 4 không còn giới hạn điểm 3, câu chữ khối quá hạn
và hai bước xác nhận, popup thiếu thông tin và viền đỏ, popup xác nhận gửi, lịch sử chỉnh sửa theo thẻ, nút tải
PDF hoặc Excel, domain ở các ô của cấp quản lý.
Thêm ngày 27/09/2026 (đợt 3): mười một tình huống Nhân viên, bốn lần nhắc
nộp bổ sung đếm theo ngày làm việc và hình thức xử lý cộng dồn, bước xác nhận đã đọc, khối nộp trễ sau khi gửi,
khối nhận xét của Quản lý cấp 2 và Trưởng đơn vị, lịch sử chỉnh sửa theo lần gửi.
Thêm ngày 27/09/2026: hồ sơ đủ mục tiêu mà không tự đánh giá vẫn được QLTT chấm tới hết hạn QLTT,
và M-06 có dải quy trình (bỏ 08/10/2026, thay bằng nút Tiến trình đánh giá), giữ nhóm mục tiêu trống,
có popup chi tiết mục tiêu, dùng chung luật nhãn tab với M-05.
Thêm ngày 02/10/2026: thứ tự danh sách theo từng giai đoạn và màu hồng theo vai đang xem (§47), sắp xếp theo cột, khối vàng
chỉ cho lần nhắc thứ 3, mục tiêu QLTT thêm không xóa được, khối hướng dẫn thai sản của QLTT.
Thêm ngày 02/10/2026 (đợt 5): cửa sổ nộp bổ sung nằm trong timeline QLTT và hồ sơ nộp trễ dùng chung hạn QLTT, lịch demo
mới (QLTT tới 08/02/2027), chế độ xem và nút Chỉnh sửa sau khi gửi, banner nộp trễ, câu chữ gọi tên vai ở khối Lưu ý.

## 46. Bảng điều hướng tình huống

`YER-demo/index.html` gom **69 tình huống** theo **vai trò**, không theo giai đoạn quy trình:
người review thường duyệt hết phần của một vai rồi mới sang vai khác. Hàng chip đầu bảng
lọc theo vai; mỗi dòng đặt sẵn vai trò, nhân sự, ngày hệ thống và **màn hình sẽ mở**.

| Nhóm | Mã | Số tình huống |
|---|---|---|
| Nhân viên | `nv01`–`nv26` | 26 |
| Quản lý trực tiếp | `lm01`–`lm24`, `lm27`–`lm30` (M-06), `lm25`, `lm26` (M-05) | 30 |
| Quản lý cấp 2 | `lm2-01`–`lm2-06` (M-06), `lm2-07`–`lm2-09` (M-05) | 9 |
| Trưởng đơn vị | `hod01`–`hod04` (M-06), `hod05`–`hod09` (M-05) | 9 |

Hai mươi sáu tình huống của Nhân viên, chốt 28/09/2026, nhóm nộp trễ chốt lại 07/10/2026, thêm `nv25` 08/10/2026, `nv26` 18/10/2026
(thứ tự trên thanh demo: `nv01` đến `nv05`, `nv26`, `nv06` đến `nv15`, `nv22` đến `nv24`, `nv16` đến `nv21`, `nv25`):

| Mã | Tình huống | Hồ sơ, ngày |
|---|---|---|
| `nv01` | Đủ mục tiêu, chưa tự đánh giá (luồng chuẩn) | `e7`, 12/01/2027 |
| `nv02` | Thiếu mục tiêu công việc | `y13`, 12/01/2027 |
| `nv03` | Thiếu mục tiêu phát triển | `y1`, 12/01/2027 |
| `nv04` | Thiếu cả hai loại mục tiêu | `y11`, 12/01/2027 |
| `nv05` | Đang nghỉ thai sản | `y2`, 12/01/2027 |
| `nv26` | Nghỉ thai sản, không tự đánh giá, đủ mục tiêu, ở bước QLTT: khối Lưu ý nói hạn đã kết thúc và `Tiếp theo:` QLTT đánh giá (§40.5b) | `y2` (cùng hồ sơ `lm28`), 22/01/2027 |
| `nv06` | Quá hạn, thiếu mục tiêu phát triển, lần nhắc 2: lưu nháp được, chưa gửi được; tab Danh sách mục tiêu không có `Thu hồi` | `y10`, 22/01/2027 |
| `nv07` | Đã gửi tự đánh giá, còn chỉnh sửa được trước hạn | `e10`, 14/01/2027 |
| `nv08` | Đã gửi tự đánh giá, đã quá hạn, không chỉnh sửa được | `e10`, 22/01/2027 |
| `nv09` | Đã có ngày làm việc cuối cùng | `y6`, 08/01/2027 |
| `nv10` | Có mục tiêu đã đánh giá hoàn thành với Quản lý cũ: cột Điểm QLTT ghi domain Quản lý cũ dưới điểm (§13.1) | `y3`, 12/01/2027 |
| `nv27` | Hết phiên khi đang nhập Tự đánh giá (§36.1) | `e7`, 12/01/2027 |
| `nv28` | Hết phiên khi đang sửa bản đã gửi (§36.1) | `e10`, 14/01/2027 |
| `nv11` | Có nhận xét của Quản lý cấp 2 và Trưởng đơn vị (§7) | `e12`, 04/03/2027 |
| `nv12` | Quá hạn, đủ mục tiêu, lần nhắc 1: đi trọn luồng xác nhận, làm Tự đánh giá, gửi một lần, banner nộp bổ sung | `y9`, 19/01/2027 |
| `nv13` | Quá hạn, đã gửi mục tiêu công việc còn thiếu (21/01, Mục tiêu nộp trễ), đang chờ duyệt, lần nhắc 2 | `y14`, 22/01/2027 |
| `nv14` | Quá hạn, có bản nháp lưu từ 15/01, lần nhắc 3 (giới hạn điểm 3) | `e8`, 27/01/2027 |
| `nv15` | Quá hạn, mục tiêu phát triển sửa theo `Yêu cầu cập nhật` của QLTT (26/01) và gửi lại 28/01 (Mục tiêu nộp trễ), lần nhắc 4 | `y16`, 01/02/2027 |
| `nv22` | Quá hạn, chưa có mục tiêu, đã gửi 2 mục tiêu nộp trễ (20/01) đang chờ duyệt, lần nhắc 1 | `y11`, 21/01/2027 |
| `nv23` | Cùng hồ sơ `nv22`: 2 mục tiêu nộp trễ đã được duyệt (25/01), làm và gửi được, lần nhắc 2 | `y11`, 26/01/2027 |
| `nv24` | Quá hạn, đủ mục tiêu, còn 1 mục tiêu nộp trễ chờ duyệt (gửi 26/01): popup gửi nói mục tiêu này không được đánh giá, lần nhắc 3 | `y15`, 27/01/2027 |
| `nv16` | Đã nộp bổ sung ở lần nhắc thứ 1 | `y9`, nộp 20/01, xem 21/01/2027 |
| `nv17` | Đã nộp bổ sung ở lần nhắc thứ 2, mục tiêu công việc có nhãn Mục tiêu nộp trễ | `y14`, nộp 25/01, xem 26/01/2027 |
| `nv18` | Đã nộp bổ sung ở lần nhắc thứ 3 | `e8`, nộp 28/01, xem 29/01/2027 |
| `nv19` | Đã nộp bổ sung ở lần nhắc thứ 4 | `y16`, nộp 02/02, xem 03/02/2027 |
| `nv20` | Không nộp sau 4 lần nhắc, đủ mục tiêu: QLTT vẫn đánh giá (khối vàng có dòng `Tiếp theo:`, §27.1; dời 08/10/2026 từ `e2`, 12/02) | `e13` (cùng hồ sơ `lm08`), 04/02/2027 |
| `nv21` | Không nộp sau 4 lần nhắc, thiếu mục tiêu: bổ sung tới hết hạn QLTT (§27.4) | `y10` (cùng hồ sơ `nv06`), 05/02/2027 |
| `nv29` | Không nộp sau 4 lần nhắc, hết hạn QLTT vẫn thiếu mục tiêu: `Dừng quy trình` (thêm 16/12/2026) | `y10`, 12/02/2027 |
| `nv25` | Không nộp sau 4 lần nhắc, QLTT không đánh giá: `Dừng quy trình` (khối Dừng quy trình, §27.1; thêm 08/10/2026) | `e2` (cùng hồ sơ `lm27`), 12/02/2027 |

Nhóm thay đổi mục tiêu sau khi đã Tự đánh giá (§8.4, thêm 30/12/2026), hai vai dẫn qua lại được:

| Nhân viên | Quản lý | Tình huống | Hồ sơ, ngày |
|---|---|---|---|
| `nv30` | `lm33` | Đã gửi, có 1 mục tiêu phát triển: thử thu hồi | `y21`, 11/01/2027 |
| `nv31` | `lm34` | Đã thu hồi, thiếu mục tiêu phát triển | `y21`, 13/01/2027 |
| `nv32` | | Đã gửi, có 2 mục tiêu phát triển: thử thu hồi 1 | `y22`, 11/01/2027 |
| `nv33` | `lm35` | Đã thu hồi, vẫn đủ tối thiểu, gửi lại được ngay | `y22`, 13/01/2027 |
| `nv34` | | Đã gửi lại, xem Lịch sử chỉnh sửa | `y22`, 15/01/2027 |
| `nv35` | `lm36` | Mục tiêu mới đang chờ QLTT duyệt | `y23`, 13/01/2027 |
| `nv36` | `lm37` | Mục tiêu mới đã được duyệt | `y23`, 14/01/2027 |
| `nv37` | `lm38` | Hết hạn chưa gửi lại: nộp trễ, lần nhắc 1 | `y21`, 19/01/2027 |
| `nv38` | | Nộp trễ, chưa nộp: vẫn thu hồi được | `y21`, 21/01/2027 |
| `nv39` | `lm39` | Đã nộp bổ sung: mục tiêu khóa | `y21`, 25/01/2027 |
| `nv40` | `lm40` | Mục tiêu mới duyệt sau hạn, không được đánh giá | `y24`, 20/01/2027 |
| | `lm41` | Danh sách M-05, 3 nhân viên về `Chưa tự đánh giá` | 14/01/2027 |

Tình huống của màn chi tiết Quản lý (`M-06`), sắp lại 04/10/2026 theo danh sách chị đưa. Mỗi dòng một giao diện ở một ngày;
thứ tự trên thanh demo là thứ tự bảng (§44.1).

| Nhóm | Mã | Tình huống | Hồ sơ, ngày | Nhân viên tương ứng |
|---|---|---|---|---|
| QLTT - Trước bước Quản lý trực tiếp | `lm01` | NV đã hoàn thành Tự đánh giá | `e10`, 14/01 | `nv07` |
| | `lm02` | NV chưa hoàn thành Tự đánh giá, có LWD | `y6`, 08/01 | `nv09` |
| | `lm03` | NV nghỉ thai sản | `e4`, 12/01 | |
| QLTT - Trong bước Quản lý trực tiếp: Hồ sơ cần đánh giá | `lm04` | NV đã hoàn thành Tự đánh giá, QLTT chưa đánh giá | `e1`, 22/01 | |
| | `lm31` | Hết phiên khi QLTT đang đánh giá (§36.1) | `e1`, 22/01 | |
| | `lm05` | NV có mục tiêu QLTT cũ đã đánh giá hoàn thành | `y4`, 20/01 | |
| | `lm06` | NV có LWD | `y6`, 25/01 | `nv09` |
| | `lm07` | NV nghỉ thai sản, QLTT thêm mục tiêu và đánh giá | `e4`, 22/01 | |
| | `lm28` | NV nghỉ thai sản, đủ mục tiêu, không tự đánh giá (thêm 18/10/2026, đứng ngay sau `lm07`) | `y2`, 22/01 | `nv26` |
| | `lm08` | NV quá hạn sau 4 lần nhắc, đủ mục tiêu: QLTT vẫn đánh giá | `e13`, 04/02 | `nv20` |
| QLTT - Trong bước Quản lý trực tiếp: Nộp bổ sung Tự đánh giá | `lm09`–`lm12` | NV chưa nộp, đang ở lần nhắc 1, 2, 3, 4 | `y15`, 20/01, 23/01, 27/01, 01/02 | |
| | `lm13` | NV chưa nộp, đang ở lần nhắc 2, còn thiếu mục tiêu | `y10`, 22/01 | `nv06` |
| | `lm14` | NV đã nộp bổ sung ở lần nhắc 1 | `y9`, 22/01 | `nv16` |
| | `lm15` | NV đã nộp bổ sung ở lần nhắc 3, giới hạn điểm 3 | `y12`, 29/01 | |
| | `lm16` | NV đã nộp bổ sung ở lần nhắc 4, cắt giảm thưởng | `y16`, 04/02 | `nv19` |
| | `lm17` | NV quá hạn sau 4 lần nhắc, thiếu mục tiêu: QLTT nhắc, duyệt mục tiêu rồi đánh giá | `y10`, 05/02 | `nv21` |
| QLTT - Trong bước Quản lý trực tiếp: QLTT đã gửi | `lm18` | QLTT đã gửi, còn thời gian chỉnh sửa | `e10`, 27/01 | `nv08` |
| | `lm19` | QLTT đã gửi trên hồ sơ nộp bổ sung (banner hai tầng) | `y16`, 06/02 | |
| | `lm29` | QLTT cũng là Quản lý cấp 2, đã gửi: popup gửi, gửi lại báo điểm được điền sẵn vào cột QL cấp 2 (thêm 15/12/2026, §6) | `y17`, 05/02 | |
| | `lm30` | Đổi QLTT: QLTT cũ đã gửi, box ghi `Đánh giá của QLTT cũ (huy.tran)` (thêm 15/12/2026, §13.3) | `y18`, 02/02 | |
| QLTT - Sau bước Quản lý trực tiếp | `lm20` | QLTT đã gửi, hết thời gian chỉnh sửa | `e10`, 09/02 | |
| | `lm21` | QLTT không đánh giá trước hạn | `y12`, 09/02 | |
| | `lm27` | NV quá hạn sau 4 lần nhắc, QLTT không đánh giá trước hạn: Dừng quy trình (thêm 08/10/2026, đứng ngay sau `lm21`) | `e2`, 09/02 | `nv25` |
| | `lm32` | NV quá hạn sau 4 lần nhắc, hết hạn QLTT vẫn thiếu mục tiêu: Dừng quy trình (thêm 16/12/2026) | `y10`, 09/02 | `nv29` |
| | `lm22` | Quản lý cấp 2 đã đánh giá | `e1`, 20/02 | |
| | `lm23` | Trưởng đơn vị đã đánh giá | `e1`, 03/03 | |
| | `lm24` | Đã công bố kết quả | `e1`, 06/04 | |
| Quản lý cấp 2 - Trước bước Quản lý cấp 2 | `lm2-01` | Quản lý cấp 2 chưa tới bước, QLTT đã gửi (hồ sơ có LWD) | `e5`, 05/02 | |
| Quản lý cấp 2 - Trong bước Quản lý cấp 2 | `lm2-02` | Quản lý cấp 2 chưa đánh giá, có điểm NV và QLTT (hồ sơ có LWD) | `e5`, 17/02 | |
| | `lm2-03` | NV nộp bổ sung ở lần nhắc 3, điểm QLTT cao hơn mức tối đa 3 | `e7`, 17/02 | |
| | `lm2-04` | NV nghỉ thai sản tự đánh giá, QLTT không đánh giá (ô QLTT trống, §6) | `e6`, 17/02 | |
| | `lm2-05` | Quản lý cấp 2 đã đánh giá (chỉ xem, không Chỉnh sửa, không Lịch sử chỉnh sửa) | `e5`, 20/02 | |
| Quản lý cấp 2 - Sau bước Quản lý cấp 2 | `lm2-06` | Quản lý cấp 2 không đánh giá trước hạn | `e6`, 23/02 | |
| Trưởng đơn vị - Trước bước Trưởng đơn vị | `hod01` | Trưởng đơn vị chưa tới bước, Quản lý cấp 2 đã đánh giá | `e12`, 20/02 | |
| Trưởng đơn vị - Trong bước Trưởng đơn vị | `hod02` | Trưởng đơn vị chưa đánh giá, có điểm NV, QLTT và Quản lý cấp 2 | `e12`, 24/02 | |
| | `hod03` | Trưởng đơn vị đã đánh giá (chỉ xem, không Chỉnh sửa, không Lịch sử chỉnh sửa) | `e12`, 27/02 | |
| Trưởng đơn vị - Sau bước Trưởng đơn vị | `hod04` | Trưởng đơn vị không đánh giá trước hạn | `e10`, 09/03 | |

Tình huống của danh sách `M-05`: `lm25` (danh sách đủ ba nhóm cần lưu ý), `lm26` (quá hạn, QLTT không đánh giá), `lm2-07`
(quá hạn, QL cấp 2 không đánh giá), `lm2-08` (QLTT cũng là QL cấp 2, điểm điền sẵn), `lm2-09` (đổi QL cấp 2, §13.3), `hod05`,
`hod06`, `hod07`, `hod08`, `hod09` (đổi HOD, §13.3).
`y2` (thai sản) không còn bản Tự đánh giá tự nguyện từ 18/10/2026, để có ca thai sản không tự đánh giá (`nv26` - `lm28`); ca tự
nguyện tự đánh giá dùng `e6`, `e11`.
`e13` có điểm QLTT ngày 08/02/2027: QLTT chỉ chấm được hồ sơ không tự đánh giá sau khi hết thời gian nộp bổ sung (§27.4).
Tình huống M-06 của Quản lý cấp 2, Trưởng đơn vị chỉ dùng người **nằm trong danh sách của vai đó** (chị chốt 05/10/2026), để
bấm từ danh sách M-05 vào đúng hồ sơ ở tình huống: Quản lý cấp 2 có `e5` (LWD 31/03/2027), `e6` (thai sản, tự nguyện Tự đánh
giá, điểm QLTT do hệ thống lấy), `e7` (nộp bổ sung lần nhắc 3, QLTT chấm 3.5); Trưởng đơn vị có `e8` (nộp bổ sung lần nhắc 3,
QLTT chấm 3.5), `e9` (LWD), `e10`, `e11` (thai sản), `e12`. Nhờ đó danh sách M-05 của hai vai cũng có đủ ca nộp trễ bị giới hạn
điểm 3 (dấu cảnh báo ở cột điểm), thai sản và LWD.
`y16` có bản đánh giá của QLTT ngày 05/02/2027 (thêm 04/10/2026 cho `lm19`), sau mọi tình huống khác đang dùng `y16`
(`nv15` 01/02, `nv19` 03/02, `lm16` 04/02).

`nv07` và `nv08` là cùng một người ở hai thời điểm; `e10` có sẵn lịch sử gửi, mở lại, gửi lại (§8.2).
Nộp bổ sung ở từng lần nhắc dùng **một nhân viên ở hai thời điểm** (chốt 28/09/2026): ngày nhắc đầu tiên của lần
đó thì chưa nộp (`nv12` đến `nv15`), người review đi trọn luồng khối quá hạn, xác nhận, làm Tự đánh giá, popup gửi tới banner
đã nộp; ngày cuối của lần đó thì đã nộp theo bản dựng sẵn `lateSeed()` trong `yer-data.js` (`nv16` đến `nv19`).
`y16` Mạc Thùy Dung là nhân sự mới cho lần nhắc 4. Mục tiêu gửi duyệt trong lúc quá hạn dựng ở `goalEvents` của `y11`, `y12`,
`y14`, `y15`, `y16` (§27.1); bản nháp lưu trước hạn của `e8` ở `PMS_YER.e8.selfDraft` (E-05 chỉ đọc khi chưa có bản nháp đã lưu).
Hồ sơ nộp trễ của màn Quản lý là `y12`.
`nv06`, `nv12` đến `nv24` (trừ `nv20`) có cờ `fresh` (chốt 28/09/2026, thêm 07/10/2026): mỗi lần tải trang (F5) hoặc chọn lại tình
huống, thanh demo xóa thao tác cũ của nhân viên đó (`self`, `selfDraft`, `selfEditing`, `selfLog`, hàm
`freshStart` trong `yer-demo.js`), nên tình huống luôn bắt đầu lại đúng như dữ liệu dựng sẵn.
`nv30` đến `nv40`, `lm33` đến `lm41` có cờ `freshPick` (30/12/2026): chỉ bắt đầu lại khi **chọn** tình huống; tải lại trang hoặc bấm
`Xem phía Quản lý` / `Xem phía Nhân viên` thì giữ thao tác, để thử trọn luồng thu hồi, duyệt, gửi lại qua hai vai.
Tình huống có `acts` (thêm 08/10/2026, hiện có `hod08`): dữ liệu riêng của tình huống ghi thêm vào hồ sơ dùng chung mà không sửa dữ
liệu gốc (`e10` dùng cho nhiều tình huống đúng hạn). Thanh demo ghi `acts` khi chọn tình huống hoặc mở bằng `?scenario=`, và gỡ đúng
phần đã ghi khi chọn tình huống khác (hàm `scenarioActs`, phiên nhớ `actsOf`); tải lại trang thì giữ nguyên thao tác người review đã
làm. Giá trị `null` trong `acts` là xóa thao tác đó (vd `hod`, `hodLog`) để duyệt lại từ đầu.
`y12` nộp bổ sung ngày 28/01/2027 (lần nhắc 3) nên tình huống `lm15` của Quản lý là ngày 29/01/2027.
Ngày 02/10/2026 lịch demo kéo timeline QLTT tới 08/02/2027 (§2), nên mọi tình huống và dữ liệu mẫu của bước LM2 trở đi
dời 7 ngày (vd `lm2-02` 17/02, `hod03` 27/02, `lm26` 12/02); tình huống của luồng nộp bổ sung giữ nguyên ngày.

Tại thời điểm kỳ cuối năm đã mở, nhãn trên tab Đánh giá giữa năm dùng hệ màu xám trung tính để
không cạnh tranh thị giác với tab cuối năm (§18.4). Hồ sơ đã công bố (`e12`) có banner kết quả chỉ
hiển thị điểm số cuối cùng, không hiển thị tên mức.

Ghi chú cho người review: **mọi hồ sơ quá hạn chưa gửi dùng cùng một khối thông báo** (ví dụ `nv06`), câu chữ hai bước
giống nhau ở mọi hồ sơ; tình trạng mục tiêu xem ở tab Danh sách mục tiêu và bảng mục tiêu. Bản rule nộp bằng file cũ xem ở bản lưu trữ
`archive/yer-nop-tre-v1/` (§27.1).

Hai bản dựng phụ để review từng phần:

| File | Dùng để |
|---|---|
| `YER-demo/mascot-tour.html` | thử từng bước của tourguide |
| `YER-demo/mascot-tour-v2.html` | mascot gắn trên chính màn `E-05` |

## 47. Danh sách Đánh giá cuối năm của Quản lý

- **Cố định dòng tiêu đề bảng** (góp ý UT E1, 16/12/2026; tab Cuối năm và Giữa năm): cuộn trang thì **chỉ dải tab và tên cột dính lại**, tên cột cách
  dải tab 12px; tên trang và hàng Chu kỳ cuộn đi (`--stick-top`, `--list-hd` trong `M-05/index.html`). Nền vùng dính (gồm cả 12px đó) đặc và phủ hết bề ngang trang; tên cột
  gối 2px dưới vùng này nên không hở khe ở mọi mức phóng to của trình duyệt (chị góp ý 16/12/2026). Màn hẹp hơn bề ngang tối thiểu của bảng thì bảng cuộn ngang như cũ, tên cột không dính.

Chốt ngày 22/09/2026.

- `M-05` giữ cùng ngôn ngữ giao diện với danh sách Đánh giá giữa năm: dải đổi phạm vi
  gồm `Direct reports` / `Indirect reports`, lựa chọn phụ `LM2` / `HOD`, hàng công cụ và bảng
  nhân viên. Không dựng biến thể ba nút phạm vi riêng cho YER.
- **Dòng đếm cạnh cụm nút vai** (góp ý UT E8, chị chốt 16/12/2026, sửa chữ 21/12/2026), `PMSYer.managerCounts`, vd `12 cần QLTT đánh giá | 9 NV chưa tự đánh giá`:
  - Theo vai đang xem, đếm cả danh sách của vai (không đổi khi tìm kiếm hay lọc), cập nhật ngay sau khi chấm điểm.
  - Mọi vai: `cần [vai] đánh giá` (`cần QLTT đánh giá`, `cần QL cấp 2 đánh giá`, `cần HOD đánh giá`; số màu hồng, bằng đúng số nhãn hồng trong bảng). **Chỉ QLTT** thấy thêm `NV chưa tự đánh giá` (trong hạn hoặc đang được nhắc nộp bổ sung) và `NV dừng quy trình` (icon ⓘ, rê chuột: `Nhân viên không có Tự đánh giá và Quản lý trực tiếp không đánh giá trước hạn chót, nên quy trình Đánh giá cuối năm của các nhân viên này đã dừng trên hệ thống.`).
    QL cấp 2, HOD chưa tới lượt thì không có dòng nào; đang chờ ai đã có ở cột Trạng thái.
  - Nhóm bằng 0 thì ẩn.
- **Chọn vai** `Chọn vai trò: QL cấp 2  HOD` (nhãn đổi từ `Vai trò:` theo góp ý 21/12/2026, chỉ ở tab Cuối năm) là **lọc danh sách, không phải nút** (chị chốt 16/12/2026, tab Cuối năm): chữ trơn, không khung, không viền, không nền; mục đang chọn chữ hồng đậm gạch chân hồng, mục còn lại gạch chân xám mờ để biết bấm được. Giữa chỗ chọn vai và dòng đếm có một vạch dọc xám; không có dòng đếm thì không có vạch.
  - **Không ghi số đã đánh giá** (chị bỏ). Chỉ để đọc, không bấm lọc được, không đóng khung.
- **Hàng công cụ giống tab Giữa năm** (chốt 30/09/2026), class `.list-toolbar`, căn phải:
  - LM2, HOD: `Đồng thuận điểm QLTT` (LM2) / `Đồng thuận điểm QL cấp 2` (HOD) và `Upload điểm`. HOD có thêm `Duyệt điểm HRBP upload`
    mở màn duyệt điểm HRBP upload (§9). Tên cấp trước viết như tên cột điểm (chị chốt 05/10/2026, thay `LM1`/`LM2`). Động từ `Đồng thuận`
    thay `Duyệt` (chị chốt 15/12/2026, góp ý UT B2), cùng tên ở tab Giữa năm (MYR-43); `Duyệt điểm HRBP upload` giữ tên.
  - **Ba nút cùng kiểu viền hồng** `.btn-cta-outline` (chị chốt 05/10/2026, không viền xám, không nút nền đặc). Rê chuột thấy
    một câu ngắn bằng từ nghiệp vụ: `Đồng thuận điểm QLTT cho các nhân viên đã chọn` (HOD: `Đồng thuận điểm QL cấp 2 cho …`),
    `Cập nhật điểm nhiều nhân viên bằng file`, `Duyệt điểm do HRBP upload`. Nút bị khóa thì tooltip nói lý do khóa.
  - **Ô tìm kiếm** (chị chốt 15/12/2026, thay rule 30/09/2026 không có ô tìm riêng): đặt ngoài, ngay bên trái nút `Bộ lọc`,
    placeholder `Tìm kiếm` (rút gọn 15/12/2026; tìm theo tên hoặc domain), mẫu DS COMPONENTS §18 `.search-box` (CSS ở M-05, `.list-search` rộng 240px, cao 30px như
    btn-sm). Có ở **mọi danh sách có Lọc** của M-05: tab Mục tiêu, Giữa năm, Cuối năm, màn Duyệt điểm HRBP upload (YER) và Phê duyệt
    điểm hiệu chuẩn (MYR). Gõ chỉ dựng lại bảng, ô giữ con trỏ. Code: `searchHtml` (`yer-manager.js`), `listSearchHtml` (M-05).
    Màn H-08 của HRBP cùng kiểu (chị chốt 15/12/2026): ô `#listSearch` bên trái nút `Bộ lọc`, khung lọc bỏ ô `Nhân viên`
    (domain); lọc ở `PMSHodUpload.filter` với `criteria.search` (tên hoặc domain).
  - `Bộ lọc` (15/12/2026 thử đổi `Bộ lọc`, chị cho về lại `Bộ lọc` cùng ngày; popover `.filter-popover` như Mid-Year; chưa chọn điều kiện thì **không hiện số 0**,
    chị chốt 08/10/2026, cả ở màn Duyệt điểm HRBP upload): **không còn ô Nhân viên** (đã ra ô tìm kiếm). LM2 có Division, Department,
    Team, QLTT; HOD có Division, Department, Team, QLTT, QL cấp 2 (thêm Team 16/12/2026; chị loại phương án đưa ô lọc Department, Team ra ngoài hàng nút vì rối). QLTT không còn ô nào nên **không có nút** `Bộ lọc`, chỉ có ô tìm
    kiếm. Số trên nút chỉ đếm ô trong popup. Bấm ra ngoài thì đóng, `Xóa bộ lọc` xóa các ô trong popup (giữ từ khóa tìm kiếm), đổi vai
    thì xóa cả hai.
  - `Split View`: danh sách bên trái (ô tìm nhân viên; mỗi dòng có tên kèm domain `Tên (domain)`, phòng ban, trạng thái,
    `Điểm của bạn`), bên phải là M-06 nhúng
    (`M-06/index.html?emp=…&tab=yer&embed=1`). Khung nhúng giữ hàng nút đánh giá của QLTT (`Lưu nháp`, `Gửi đánh giá`,
    `Gửi lại đánh giá`; Quản lý cấp 2, Trưởng đơn vị chỉ xem, §8.3), chỉ ẩn nút quay lại. Khung lưu thì danh sách bên trái cập nhật theo, không nạp lại khung.
    Khung cao vừa khít phần còn lại dưới dải tab dính (`calc(100vh - var(--list-hd) - 20px)`), danh sách bên trái tự cuộn; bật lên thì trang cuộn để khung nằm ngay dưới **dải tab**
    (`stickyBottom`, sửa 16/12/2026: trước đó dải tab che ô tìm nhân viên và nút `Mở toàn trang`). Khung không cao hơn màn hình nên popup trong khung luôn nằm trong vùng nhìn.
    - **Đầu khung chi tiết là một hàng** (góp ý UT H3, chị chốt 16/12/2026), thay cho tiêu đề `Chi tiết đánh giá của Nhân viên`, thẻ thông tin, nhãn và hàng nút rời: bên trái là tên kèm domain, dòng dưới
      là `Div - Dept - Team`; QL cấp 2, HOD thấy thêm `QLTT: Họ tên (domain)`, QLTT thì không (là chính họ). Nhãn `Nghỉ thai sản tới dd/mm/yyyy`, `Ngày làm cuối: dd/mm/yyyy`. Bên phải là các nút theo đúng
      thứ tự của M-06, cuối hàng là icon `Mở toàn trang` (có tooltip). Hàng này **đứng yên khi cuộn** nên trong khung không có nhóm nút nổi (§49).
    - **Không để tự xuống dòng** (`fitEmbNav`): thiếu chỗ thì `Phản hồi đã nhận`, `AI Summary` còn icon kèm tooltip; hẹp nữa thì tách hẳn thành hai hàng (tên ở trên, nút ở dưới). Tên quá dài thì `…`, rê chuột hiện đủ.
    - Box trạng thái trong khung: hàng điểm nằm dưới tiêu đề để tiêu đề và hạn chót không gãy dòng; cột Thời gian luôn một dòng. M-06 mở toàn trang và tab Giữa năm giữ nguyên.
- **Khung popup chung của danh sách YER** (chị chốt 08/10/2026, theo DS COMPONENTS §16 và popup xác nhận nộp bổ sung của E-05): mọi
  popup của M-05 YER (chấm điểm trên lưới, Đồng thuận điểm cấp trước, Upload điểm, Cập nhật điểm từ file, Duyệt điểm
  HRBP upload) dùng khung chung của `PMSUi.dialog`. **Từ 16/12/2026 mọi popup của E-05, M-05, M-06 đều có header nền hồng nhạt** (kể cả popup viết sẵn trong trang `.dlg-hd` và popup Phản hồi đã nhận ở M-06), đặt một chỗ ở `yer-ui.js` nên popup mới tự có: tiêu đề một dòng nằm trong dải đầu popup nền
  `--brand-muted`, viền dưới `--brand-ring`, chữ 16px/700; nội dung lề `16px 18px 18px`; chân popup giữ viền trên. Popup AI Summary
  có khung riêng (§14).
- **LM2 và HOD chấm điểm ngay trên lưới** (chốt 30/09/2026), như tab Giữa năm:
  - Cột chọn đầu bảng. Dòng tick được khi vai đang xem sửa được và cấp trước đã có điểm.
  - **`Đồng thuận điểm QLTT/QL cấp 2`: tick trên bảng rồi bấm nút, một popup xác nhận** (chị chốt lại 07/10/2026, thay popup có sẵn
    danh sách của 05/10/2026):
    - Chưa tick nhân viên nào thì nút xám (`.yer-btn-off`, cùng kiểu xám với nút khóa `Duyệt điểm HRBP upload`), **không có số**;
      rê chuột thấy `Tick chọn nhân viên trong danh sách để đồng thuận điểm [QLTT/QL cấp 2]` (không ai đủ điều kiện thì `Chưa có nhân viên
      đủ điều kiện đồng thuận điểm`). Tick rồi thì nút viền hồng, số trên nút là số người đã tick, tooltip `Đồng thuận điểm [cấp trước] cho các
      nhân viên đã chọn`. Ô tick: `Chọn để đồng thuận điểm`.
    - Bấm nút mở **một popup xác nhận** `Xác nhận đồng thuận điểm của QLTT` / `Xác nhận đồng thuận điểm của QL cấp 2` (chị
      chốt 08/10/2026, đổi động từ 15/12/2026), khổ `.yer-pick-dlg` 640px, theo mẫu chung của popup ghi điểm hàng loạt (§9): câu dẫn `Hệ thống sẽ áp dụng
      điểm của Quản lý trực tiếp làm điểm của Quản lý cấp 2.`, dòng `(m nhân viên sẽ bị ghi đè điểm cũ).` khi có người đã có điểm
      của vai, khối `Lưu ý` dạng bảng khi có điểm vượt điểm trần hoặc người cấp trước chưa có điểm (§9, §6, không ô tick).
      Nút `Hủy` và `Đồng thuận điểm`. Toast `Đã đồng thuận điểm [QLTT/QL cấp 2] cho n nhân viên.` Bấm thì chép điểm cấp trước thành điểm của vai, giữ nhận xét đã có, bỏ tick trên bảng.
  - **Chọn điểm ngay trên bảng** (góp ý UT E5, chị chốt 16/12/2026, thay cách bấm ô là mở popup của 30/09/2026). Cột điểm của chính vai gồm ô điểm
    (`.yer-rt-btn`: chưa có ghi `Chọn điểm`, đã có ghi số) và nút nhận xét cạnh ô (`.yer-rt-note`):
    - Bấm ô điểm mở **danh sách 9 mức** tại ô (`openRateMenu`): số, mức nguyên kèm tên mức; rê chuột vào từng mức thấy ý nghĩa (`scoreDefinition`). **Chọn là lưu ngay**,
      không hỏi xác nhận, giữ nhận xét đã có, toast `Đã lưu điểm x của [tên]`; dòng đứng yên tại chỗ. Muốn đổi thì chọn lại; chọn đúng mức cũ thì không ghi lịch sử.
    - Hồ sơ bị giới hạn điểm (nộp ở lần nhắc 3): **một box vàng** ở đầu danh sách `NV nộp trễ: điểm tối đa là **3**` (`lateCapShortHtml`); **không** đánh dấu ⚠ ở từng mức,
      không chặn chọn (§27.3).
    - Nút nhận xét: xám khi chưa có, hồng khi đã có nhận xét; bấm mở popup dưới đây.
    - Bàn phím: mũi tên lên xuống, Enter chọn, Esc đóng. Thiếu chỗ bên dưới thì danh sách mở lên trên.
    - Tab Giữa năm đã chọn điểm thẳng trên bảng (MYR-42), không đổi.
  - Popup `Đánh giá toàn diện của Quản lý cấp 2` / `… của Trưởng đơn vị` (rộng 720px từ 16/12/2026, chốt lại 30/09/2026):
    - Mở từ nút nhận xét cạnh ô điểm. `Nhân viên: **Tên** (domain)` nằm trong dải đầu popup, dưới tiêu đề. **Không có thẻ điểm các cấp trước** vì đã có trên bảng
      (chị chốt 16/12/2026, thay thẻ tham khảo của 05/10/2026).
    - Mở ra là con trỏ nằm sẵn ở ô `Nhận xét`, ô viền hồng `1.5px --brand` kèm quầng sáng khi đang nhập; chỉ xem thì viền xám (chị chốt 16/12/2026).
    - Hồ sơ bị giới hạn điểm (nộp ở lần nhắc 3): một khối vàng trên ô điểm, ghi **nguyên câu** của §27.3 như M-06 (`lateCapNoticeHtml`), không rút gọn vì popup đủ chỗ
      (chị chốt 16/12/2026); không nhắc lại điểm đang chọn.
    - `Điểm toàn diện` bắt buộc, dùng **đúng component chọn điểm của màn chi tiết** (`PMSUi.rating`, bước 0.5); chọn rồi thì hiện tên mức (một màu xanh, §41.3). Ô `Ý nghĩa thang điểm`
      (§41.2b) **chỉ hiện lúc đang chọn điểm**: mở lại popup của điểm đã xác nhận thì ẩn, đổi điểm thì hiện lại. Chỉ xem thì hiện số, tên mức và ⓘ.
    - Ô `Nhận xét` (không ghi `toàn diện (tùy chọn)` trên nhãn), mặc định cao 2 dòng, placeholder `Kết quả và đóng góp nổi bật của nhân viên trong năm`, tối đa 1000 ký tự.
    - Dưới ô nhận xét: bên trái `Chỉnh sửa được tới **18:00 ngày dd/mm/yyyy**` (áp cho cả điểm và nhận xét), bên phải bộ đếm `n / 1000`. Chỉ xem thì không có cả hai, tiêu đề popup
      giữ nguyên như lúc sửa (chị chốt 16/12/2026).
    - Khối thu gọn `Lịch sử chỉnh sửa (n)`, rồi nút `Hủy` / `Xác nhận`. `Xác nhận` thì popup đóng, điểm ghi vào cột của vai, dòng
      đứng yên tại chỗ cho tới lần dựng lại kế tiếp. Chưa chọn điểm mà xác nhận thì nhắc và giữ lại nội dung. `Hủy`, dấu x hay
      Esc thì không ghi gì.
  - Hết hạn: ô chỉ còn số (chưa có điểm thì `—`), nút nhận xét mở popup chỉ xem (nút `Đóng`). Chưa tới lượt: ô khóa, tooltip nói lý do (`Mở từ dd/mm/yyyy`,
    `Chỉ mở sau khi QLTT gửi đánh giá`, `Chỉ mở sau khi QL cấp 2 lưu điểm`). Hồ sơ `Dừng quy trình` chỉ hiện số.
  - Tiêu đề cột điểm của chính vai có ⓘ (`.yer-th-info`), đang mở: `Bấm ô điểm để chọn, điểm được lưu ngay. Có thể chỉnh sửa tới
    18:00 ngày dd/mm/yyyy.`; chưa mở và đã hết thì nói ngày mở, ngày kết thúc.
  - **Lịch sử chỉnh sửa** (chốt 30/09/2026): mỗi lần LM2, HOD lưu điểm là một dòng `{ at, time, score, comment, source }` trong
    `acts[emp].lm2Log` / `hodLog`, model trả ra `p.lm2Log` / `p.hodLog` (dữ liệu mẫu chưa có lịch sử thì suy một dòng từ bản
    đang có; điểm QLTT tự chép sang QL cấp 2 khi cùng người không vào lịch sử, §6). Ghi từ mọi đường lưu: chấm trên danh sách, `Đồng thuận điểm QLTT` /
    `Đồng thuận điểm QL cấp 2`, `Upload điểm`, `Duyệt điểm HRBP upload`, lưu ở màn chi tiết; trường `source` chỉ để truy vết, không hiện.
    Cách hiện dùng khối chung của bốn vai (§8.2): nhóm Điểm đã sửa và Nhận xét đã sửa, thu gọn từng lần. Popup rộng 720px.
  - Cột Chức năng (chốt 30/09/2026): **mọi nút màu xám, chỉ AI Summary mang màu nhấn**. LM2, HOD có AI Summary (§14) rồi nút
    mắt `Xem chi tiết đánh giá`; việc chọn điểm và nhận xét nằm ở cột điểm nên hai chức năng không chồng nhau. QLTT giữ nút bút
    `Xem và đánh giá` / `Xem và chỉnh sửa` hoặc mắt `Xem`, vì QLTT chấm ở màn chi tiết.
  - `Upload điểm` mở popup `Upload điểm đánh giá cuối năm` **cùng bố cục với popup nộp bổ sung của E-05** (chị chốt
    05/10/2026, thay khuôn thẻ bước hồng của tab Giữa năm): khung các bước dùng chung `.yer-flow` ở `assets/yer-ui.js`, mỗi bước
    một hàng gồm nhãn `BƯỚC n` kèm icon, câu việc cần làm và nút ngay trên hàng; ghi chú phụ chữ nhỏ xám có icon ⓘ.
    **Không tô hồng thẻ bước hay tên cột** để khỏi nhầm với nút; nút `Chọn file` là nút viền như E-05.
    - Đầu popup: đang mở là câu dẫn `Hoàn thành 3 bước dưới đây trước **18:00 ngày dd/mm/yyyy**.`; bị khóa là khối vàng icon
      khóa nói lý do (`Chưa tới bước đánh giá của [Vai] (mở từ dd/mm/yyyy) nên chưa tải file lên được.` hoặc `Bước đánh giá của
      [Vai] đã kết thúc lúc 18:00 ngày … nên không tải file lên được nữa.`).
    - Bước 1 `Tải file mẫu có sẵn danh sách nhân viên`, **một nút** `Tải file mẫu` (CSV gồm Mã nhân viên, Họ tên, Domain, Điểm
      QLTT, với HOD thêm Điểm QL cấp 2, cột điểm của vai `Điểm QL cấp 2`/`Điểm HOD`, Nhận xét; chỉ gồm nhân viên vai đang xem sửa được).
    - Bước 2 `Điền điểm toàn diện từ 1 đến 5 vào cột Điểm HOD`, dưới là **quy tắc ghi đè, đúng một câu** (góp ý UT E6, chị chốt 16/12/2026: ít chữ, đặt ngay chỗ điền điểm):
      `Ô để trống: **giữ nguyên** điểm và nhận xét cũ.` Không giải thích việc ghi đè ở đây, popup xác nhận cho thấy bằng số.
    - Bước 3 `Tải lên file đã điền điểm`, nút `Chọn file` khóa khi ngoài timeline. Chân popup chỉ có `Đóng`.
    - **Quy tắc theo từng ô** (`importFile`): ô có giá trị thì ghi đè, ô để trống thì giữ nguyên. Điểm trống mà nhân viên đã có điểm: chỉ cập nhật nhận xét mới; chưa có điểm nào: báo lỗi
      `có nhận xét nhưng thiếu điểm`. Nhận xét trống hoặc giống nhận xét đang có thì không đổi người viết (`commentBy`, §13.3). Dòng trống cả hai bỏ qua.
    - **Xem lại rồi mới ghi điểm** (chị chốt 05/10/2026, dựng lại 16/12/2026): popup `Xác nhận cập nhật điểm từ file`, đọc từ trên xuống:
      1. một câu tổng `Cập nhật **n nhân viên**, trong đó **m nhân viên** bị ghi đè điểm cũ.` (không ai bị ghi đè thì bỏ vế sau);
      2. bảng **chỉ gồm người có thay đổi**, người bị ghi đè điểm đứng đầu: Nhân viên | điểm của vai `cũ → mới` | Nhận xét (`Giữ nguyên`, `Thêm mới`, `Thay mới`, chưa từng có thì `—`).
         Điểm vượt điểm trần: dòng ⚠ `Điểm **x** cao hơn mức tối đa là **3** do NV nộp trễ` ngay dưới tên;
      3. dòng lỗi, nếu có: danh sách chữ đỏ `n dòng lỗi, không cập nhật`, mỗi dòng `Dòng k - [tên hoặc mã]: lý do` (mã không có trong danh sách, trùng mã, điểm không hợp lệ, thiếu điểm,
         hết quyền đánh giá).
      Không có khung cảnh báo, không có dòng tên file, không liệt kê người không đổi. Không có thay đổi nào thì ghi `File không có thay đổi nào so với điểm, nhận xét đang có.`, chỉ còn nút `Đóng`.
      Nút `Cập nhật điểm`, toast `Đã cập nhật n nhân viên`.
  - **Điểm thẳng hàng** (chốt 30/09/2026): số điểm ở mọi cột nằm đúng giữa hàng (`.yer-sc`); dấu cảnh báo
    vượt mức nằm ở cột Nhân viên, không ở ô điểm (15/12/2026).
  - Danh sách không gắn cảnh báo dữ liệu chưa lưu (§36): mọi thao tác trên danh sách lưu ngay, bộ lọc không phải dữ liệu.
- Roster được lọc sẵn theo reporting scope giống Mid-Year: QLTT xem toàn bộ direct reports,
  Quản lý cấp 2 xem toàn bộ nhân viên thuộc các Quản lý dưới quyền, HOD xem toàn bộ nhân viên
  thuộc đơn vị. Không vai nào nhận danh sách toàn công ty rồi mới lọc ở giao diện.
- Nhãn tab **Đánh giá giữa năm** và **Đánh giá cuối năm** theo đúng luật chung của §18.4 (`PMSYer.cycleTabLabel`),
  cùng câu chữ và màu với màn Nhân viên, không theo vai (chốt 30/09/2026).
- Không có bộ lọc `Hiển thị nhân viên đã nghỉ việc`; danh sách mặc định tuân theo luật lọc
  của model. Người đã có ngày nghỉ việc trong tương lai vẫn có thể hiện badge LWD nhưng
  không tính vào mẫu số tiến độ.
- Không hiển thị thẻ `Tiến độ đánh giá cuối năm` trên danh sách này.
- Không có dải quy trình (bỏ 08/10/2026). Tiến trình (§40.3b) đứng đầu hàng nút sát bảng, căn phải (15/12/2026), dùng đúng component của màn
  Nhân viên và chỉ gồm 5 bước: `Tự đánh giá → Quản lý trực tiếp → Quản lý cấp 2 → Trưởng đơn vị → Công bố kết quả`.
  Trên màn danh sách Quản lý, các bước **không hiển thị domain**.
- Bảng luôn có cột `Chức năng`; icon bút dùng khi vai đang xem có thể đánh giá hoặc sửa lại
  bản đã gửi trong timeline của chính vai, icon mắt dùng khi chỉ xem. Trước khi timeline mở
  và sau deadline, hồ sơ chỉ còn icon mắt. Cột `Trạng thái` là cột cố định, thu gọn vừa đủ
  đọc và không có tay kéo;
  phần chiều rộng thu hồi được phân bổ lại cho thông tin nhân viên, các cột điểm và Chức năng
  theo từng vai `LM`, `LM2`, `HOD`. Các cột điểm giữ căn giữa như bảng Mid-Year.
- **Trạng thái luôn một dòng** (chị chốt 05/10/2026): chip ở cột Trạng thái không xuống dòng, chữ 11px (nhỏ hơn bảng Mid-Year
  11.5px), cột Trạng thái đủ rộng cho trạng thái dài nhất (`Chờ QL cấp 2 đánh giá`) ở cả ba vai.
- **Tên cột tối đa hai dòng** ở màn 1440 (chị chốt 05/10/2026): cột Nhân viên hẹp lại để nhường chỗ cho các cột điểm, cột
  `Điểm của Trưởng đơn vị` đủ rộng cho `Trưởng đơn vị` nằm một dòng; ⓘ đứng ngay sau tên cột, không rơi xuống dòng riêng.
  Bảng HOD không cuộn ngang ở màn 1440 (`min-width` 1150px).
- Thứ tự ưu tiên của danh sách (chốt lại 02/10/2026, luật ở `PMSYer.managerRosterRank(role, p)`): theo **giai đoạn của kỳ**
  (`PMSYer.managerStage(now)`, tính theo ngày nên giống nhau cho mọi người: `self` trước ngày mở bước QLTT, rồi `lm`, `lm2`,
  `hod`; qua hết bước HOD vẫn là `hod`).

  Giai đoạn Tự đánh giá, mọi vai (giữ như 30/09/2026):

  | Nhóm | Hồ sơ |
  |---|---|
  | 0 | Nhân viên chưa tự đánh giá |
  | 1 | Nhân viên đã tự đánh giá |
  | 2 | Nhân viên nghỉ thai sản (đứng sau nhân viên bình thường) |
  | 5 | Hồ sơ có `LWD` |
  | 6 | `Dừng quy trình` |

  Giai đoạn QLTT:

  | Thứ tự | Hồ sơ |
  |---|---|
  | 1 | Nhân viên nghỉ thai sản (chờ QLTT) |
  | 2 | Chờ QLTT đánh giá, có nhãn `Nộp trễ n ngày` |
  | 3 | Chờ QLTT đánh giá, hồ sơ bình thường |
  | 4 | Chờ QLTT đánh giá, có `LWD` |
  | 5 | Chưa tới lượt QLTT: `Chưa tự đánh giá` còn trong cửa sổ nộp bổ sung |
  | 6 | QLTT đã đánh giá xong (hoặc đã công bố kết quả) |
  | 7 | `Dừng quy trình`: thiếu mục tiêu, không nộp bổ sung, hệ thống chặn mọi bước sau |

  Giai đoạn Quản lý cấp 2, và giai đoạn Trưởng đơn vị theo đúng thứ tự này với HOD:

  | Thứ tự | Hồ sơ |
  |---|---|
  | 1 | Chờ LM2 đánh giá, có nhãn `Nộp trễ n ngày` |
  | 2 | Chờ LM2 đánh giá, hồ sơ bình thường |
  | 3 | Chờ LM2 đánh giá, nghỉ thai sản |
  | 4 | Chờ LM2 đánh giá, có `LWD` |
  | 5 | Chưa tới lượt LM2: còn chờ cấp trước |
  | 6 | LM2 đã đánh giá xong (hoặc đã công bố kết quả) |
  | 7 | `Dừng quy trình` |

  Luật chung: việc mà **vai đang xem làm được ngay** (`PMSYer.managerActionable`: hồ sơ chờ đúng vai, vai còn trong timeline,
  chưa gửi) luôn lên đầu, theo thứ tự trong bảng của vai đó. Người xem ở vai khác với giai đoạn (vd LM2 xem lúc kỳ đang ở bước QLTT, QLTT xem lúc kỳ đã sang bước LM2) vẫn thấy danh
  sách xếp theo bảng của giai đoạn. Mã số trong model: nhóm × 10 + thứ tự trong nhóm (0x việc của vai đang xem, 1x chờ vai của
  giai đoạn, 20 chưa tới lượt, 30 đã xong, 40 `Dừng quy trình`). Trong từng nhóm giữ thứ tự dữ liệu ban đầu.
- **Sắp xếp theo cột** (chốt 02/10/2026): mọi cột trừ ô chọn và `Chức năng` có nút sắp xếp ở tiêu đề (`.yer-th-sort`, icon
  `bx-sort-alt-2` / `bx-sort-up` / `bx-sort-down`). Bấm lần 1 xếp A → Z (cột điểm: tăng dần), lần 2 Z → A (giảm dần), lần 3 về
  thứ tự ưu tiên ở trên. Cột chữ (Nhân viên, Quản lý trực tiếp, Quản lý cấp 2, Trạng thái) so theo tiếng Việt; ô trống (chưa có
  điểm, chưa có quản lý) luôn nằm cuối dù xếp chiều nào; cùng giá trị thì giữ thứ tự ưu tiên. Cột đang xếp có chữ và icon màu
  thương hiệu, `aria-sort` đúng chiều, tooltip nói lần bấm kế tiếp làm gì. Split View dùng cùng thứ tự. Đổi vai thì bỏ sắp xếp.
- **Bộ trạng thái** (chị chốt lại 08/10/2026, thay bộ cũ). Luật ở `PMSYer.status(p)` + `PMSYer.cyclePhase(now)`, danh sách M-05, Split
  View và YER-demo đọc thẳng nhãn này, không tự đổi chữ. Nguyên tắc:
  1. **Trạng thái đổi theo timeline, không đổi ngay khi gửi.** Một vai gửi xong trong timeline của mình thì là `[Vai] đã đánh giá`
     (vai đó còn sửa được, tooltip `Có thể chỉnh sửa tới 18:00 ngày dd/mm/yyyy`); timeline của vai sau mở thì mới thành
     `Chờ [vai sau] đánh giá`.
  2. **Mỗi hồ sơ một trạng thái.** Đặc điểm của hồ sơ là tag dưới tên: `Nộp trễ n ngày`, `Đang nghỉ thai sản`, `LWD`,
     `Không tự đánh giá`.
  3. **Mọi vai cùng một chữ**, tên vai viết tắt (NV, QLTT, QL cấp 2, HOD) để chip luôn một dòng; chỉ nhãn `Chờ [vai] đánh giá` đổi màu theo vai (bảng màu dưới).
  4. Bản nháp là việc riêng của nhân viên: đang lưu nháp thì Quản lý vẫn thấy `Chưa tự đánh giá`. Ngoài kỳ đánh giá và đã nghỉ việc
     không nằm trong danh sách nên không có nhãn.

  | Giai đoạn (lịch demo) | Mã | Trạng thái | Khi nào |
  |---|---|---|---|
  | Trước kỳ | `not-open` | `Chưa mở` | trước ngày mở Tự đánh giá |
  | Tự đánh giá (05/01 đến 18/01) | `need-self` | `Chưa tự đánh giá` | chưa gửi, kể cả đang lưu nháp |
  | | `self-done` | `NV đã tự đánh giá` | đã gửi, còn sửa được tới hết hạn Tự đánh giá |
  | | `self-optional` | `Không bắt buộc Tự đánh giá` | thai sản (tự gửi thì thành `NV đã tự đánh giá`) |
  | QLTT (19/01 đến 08/02) | `wait-lm` | `Chờ QLTT đánh giá` | đã gửi đúng hạn, thai sản, đã nộp bổ sung (tag `Nộp trễ n ngày`), hết bốn lần nhắc mà đủ mục tiêu (tag `Không tự đánh giá`) |
  | | `late-self` | `Chưa tự đánh giá` | quá hạn, chưa gửi, còn trong bốn lần nhắc (§27.3); đổi từ `Chờ NV nộp bổ sung` 21/12/2026 |
  | | `lm-done` | `QLTT đã đánh giá` | QLTT đã gửi, còn sửa được tới hết hạn QLTT |
  | QL cấp 2 (09/02 đến 22/02) | `wait-lm2` | `Chờ QL cấp 2 đánh giá` | QLTT đã gửi, hoặc QLTT không chấm (ô QLTT `—`, §6) |
  | | `lm2-done` | `QL cấp 2 đã đánh giá` | còn sửa được tới hết hạn QL cấp 2 |
  | HOD (23/02 đến 08/03) | `wait-hod` | `Chờ HOD đánh giá` | kể cả khi cấp trước không chấm (ô `—`, §6) |
  | | `hod-done` | `HOD đã đánh giá` | còn sửa được tới hết hạn HOD |
  | HR (09/03 đến 05/04) | `wait-publish` | `Chờ công bố kết quả` | Total Reward tải điểm, HR Director duyệt; cấp nào không chấm thì vẫn đi tiếp, ô điểm `—` (§6) |
  | Công bố (từ 06/04) | `published` | `Đã công bố kết quả` | |
  | Bất kỳ lúc nào | `stopped` | `Dừng quy trình` (đổi từ `Không đánh giá` ngày 21/12/2026 cho khớp dòng đếm `NV dừng quy trình`; trước đó `Dừng đánh giá`; khối vàng trên màn tên `Dừng quy trình đánh giá cuối năm`) | hết bốn lần nhắc mà thiếu mục tiêu, hoặc hết hạn QLTT mà không có điểm nào; trạng thái cuối |

  **Màu** theo `PMSYer.managerStatusTone(role, p)` (góp ý UT E4, chị chốt 16/12/2026, thay luật 02/10/2026; tab Giữa năm dùng cùng bộ màu, MYR-36).
  Một nhãn chỉ có một màu trong cùng một danh sách, đọc theo chữ:

  | Màu | Nghĩa | Nhãn |
  |---|---|---|
  | Hồng (`--brand`) | tới lượt vai đang xem, làm được ngay (`managerActionable`) | `Chờ [đúng vai đang xem] đánh giá` |
  | Vàng (`--warn*`) | đang chờ người khác | `Chờ [vai khác] đánh giá`, `Chờ công bố kết quả` (`Chưa tự đánh giá` chuyển sang xám 21/12/2026: việc của nhân viên, không ai trong danh sách làm được) |
  | Xanh (`--ok*`) | đã xong | `NV đã tự đánh giá`, `[Vai] đã đánh giá`, `Đã công bố kết quả` |
  | Xám | không ai phải làm gì | `Chưa mở`, `Không bắt buộc Tự đánh giá`, `Dừng quy trình` |

  Hồng đi theo vai đang xem, không theo giai đoạn chung: **người vừa là QLTT vừa là LM2** xem từng vai ở `Direct reports` / `Indirect reports`, mỗi vai thấy hồng
  đúng việc của vai đó; LM2 xem lúc kỳ đang ở bước QLTT thì `Chờ QLTT đánh giá` là vàng. Không dùng đỏ: đỏ dành cho nhãn `Trễ hạn` (chị chọn hồng thay đỏ).
  Khác với box đầu màn chi tiết (box xanh khi việc của người xem đã xong, §42): danh sách theo chữ của nhãn để cùng một nhãn không có hai màu.
- Thiếu mục tiêu trong lúc Tự đánh giá đang mở là `Chưa tự đánh giá`, không phải `Dừng quy trình` (sửa 30/09/2026 theo §5,
  §27.1): `Dừng quy trình` chỉ khi hết hạn QLTT (`p.stopped`, §27.4). Nhân viên thai sản chưa có mục tiêu cũng không
  bị gắn `Dừng quy trình`.
- Cột Quản lý dùng `PMSYer.actors(profile)` làm nguồn duy nhất, không đọc thẳng `emp.mgr` /
  `emp.mgr2`; nhờ đó hồ sơ seed chưa lặp lại dữ liệu tổ chức vẫn hiện đúng chuỗi quản lý.
  Tên và domain dùng nguyên kết cấu `.myr-manager` + `.er-login` của bảng Mid-Year.
- Cột Nhân viên giữ thêm khoảng đệm trái 12px để nội dung không dính sát viền bảng.
- Dòng bộ phận dưới tên nhân viên (góp ý UT E7, chị chốt 16/12/2026): **`Div - Dept - Team` viết tắt**, một dòng, đọc được trọn không bị `...` ở 1440, vd `ITC - BE - BE Core`. Không ghi
  vị trí; rê chuột thấy tên đầy đủ kèm vị trí. Áp dụng cho bảng chính, Split View và bảng `Duyệt điểm HRBP upload` (`PMSYer.orgShort`, `orgFull`). Bảng viết tắt `PMS_ORG_SHORT`
  (`yer-data.js`) là dữ liệu minh họa, bản thật dùng mã bộ phận của HR; tên chưa có viết tắt thì giữ nguyên. Họ tên nhân viên và cột QLTT, QL cấp 2 ghi đầy đủ như cũ
  (chị loại phương án chỉ ghi domain).
- Với nhân viên thai sản, badge `Đang nghỉ thai sản` chỉ nằm dưới thông tin nhân viên; cột `Trạng thái` không lặp
  thông tin này. Hồ sơ đã nộp trễ chỉ hiển thị **`Chờ QLTT đánh giá`** trong cột Trạng thái; thông tin nộp trễ (tag `Nộp trễ n ngày`)
  được giữ một lần dưới tên nhân viên.
- Không hiển thị ba thành phần phụ trên danh sách: khối mô tả việc của vai, khối giải thích
  điểm toàn diện và nút/tour `Xem hướng dẫn`.

Bổ sung ngày 27/09/2026 theo code:
- **Khi nào vai được chấm** (`PMSYer.managerReviewState`, danh sách và màn chi tiết cùng đọc):
  timeline của vai đang mở, hồ sơ không nghỉ việc, không `Dừng quy trình`, và:
  QLTT: đã có Tự đánh giá (kể cả nộp bổ sung), hoặc thai sản, hoặc đủ mục tiêu mà **không còn trong thời gian nộp bổ sung**
  (đang chờ nhân viên nộp bổ sung thì chưa chấm, §27.4); LM2, HOD: hồ sơ có điểm NV hoặc QLTT (cấp trước để trống vẫn tự
  chấm được, §6, 15/12/2026).
  Thai sản thành việc của QLTT ngay khi timeline QLTT bắt đầu.
- Hồ sơ thai sản trong timeline Tự đánh giá: cột Trạng thái ghi `Không bắt buộc Tự đánh giá`.
- Tag dưới tên nhân viên: `Ngày làm cuối: dd/mm/yyyy`, `Đã nghỉ việc`, `Đang nghỉ thai sản`, `Nộp trễ n ngày`, `Không tự đánh giá`.
  **Tag nộp trễ** (chị chốt 15/12/2026, góp ý UT H5, thay `Nộp trễ hạn`): `Nộp trễ n ngày`, n là số **ngày làm việc** trễ
  (`PMSYer.lateDays`, không tính thứ 7, chủ nhật, ngày lễ). Rê chuột thấy `Nhân viên hoàn thành Tự đánh giá trễ hạn n ngày làm việc
  (nộp bổ sung ở lần nhắc thứ k).` Câu chữ ở model `PMSYer.lateTagText`, `lateTagTip`. Chị đã loại `Trễ Tự đánh giá: n ngày` vì quá
  dài: đo ở 1440, cột Nhân viên vai HOD chỉ còn 126px, tag đó 131px; `Nộp trễ n ngày` khoảng 91px, cộng ⚠ vẫn một dòng.
  Màn H-08 dùng cùng tag và tooltip (`PMSHodUpload.lateMeta().tag`, `tagTip`).
  Không có tag cho cấp quản lý không chấm, ô điểm chỉ để `—` (§6, 15/12/2026).
  Tag nộp trễ dùng tông vàng cảnh báo (`--warn`); `Không tự đánh giá` tông xám (`--z100`, `--z700`), chỉ cho hồ sơ
  hết mọi lần nhắc mà không nộp, đủ mục tiêu (§27.4).
- Không còn điểm do hệ thống tự chép và nhãn `(HR system)` (§6, 15/12/2026): cấp không chấm thì ô chỉ để `—`, không tag.
- Nút ở cột Chức năng có tooltip `Xem và đánh giá (tới dd/mm/yyyy)`, `Xem và chỉnh sửa (tới dd/mm/yyyy)` hoặc `Xem`.
  Hạn lấy từ `managerEditWindow` (§8.3). **Bấm dòng** (chị chốt lại 21/12/2026): danh sách của QLTT bấm dòng là mở màn chi tiết đánh giá của nhân viên đó; QL cấp 2, HOD cho điểm ngay trên bảng nên bấm dòng không mở (dễ bấm nhầm), chỉ bấm đúng nút ở cột Chức năng.
  `Indirect reports` mở vai LM2 trước.
- Cả ba vai đều thấy đủ các cột điểm: Nhân viên, QLTT, Quản lý cấp 2, Trưởng đơn vị, Điểm cuối cùng.
  LM2 có thêm cột Quản lý trực tiếp; HOD có thêm cột Quản lý trực tiếp và Quản lý cấp 2.

## 48. Chi tiết Đánh giá cuối năm của Quản lý

- **Tiêu đề trang** (góp ý UT D4, 16/12/2026): giữ câu cũ `Chi tiết đánh giá của Nhân viên`, không ghi domain (chị xem bản chạy
  rồi chốt lại 16/12/2026). Một câu cho mọi vai, bỏ biến thể `… và LM1`.
- **Thu gọn từng phần** (góp ý UT D1, 16/12/2026; E-05 và M-06): mỗi nhóm mục tiêu, thẻ Đánh giá toàn diện và Nhận xét của các cấp quản lý có mũi tên ở cuối
  dải tiêu đề, bấm cả dải cũng được; **mặc định mở hết**. Rê chuột thấy `Thu gọn` / `Mở rộng`. Trạng thái giữ trong trang đang mở, tải lại trang thì mở hết.
  Bấm gửi mà thiếu thông tin trong phần đang thu gọn, hoặc mascot đi tới phần đó, thì phần đó tự mở. Code `PMSUi.collapsible`, `PMSUi.unfold` (`yer-ui.js`).

Chốt ngày 22/09/2026.

- Cả **QLTT, Quản lý cấp 2 và HOD** đều sửa được điểm và nhận xét của chính mình sau lần
  đánh giá đầu tiên, miễn là timeline của vai đó vẫn còn mở. Hết deadline mới chuyển chỉ xem.
- Quản lý cấp 2 và HOD chỉ nhập **điểm toàn diện (overall rating)** và nhận xét toàn diện cho
  nhân viên đã nằm trong roster được lọc sẵn của vai mình; điểm từng mục tiêu của các cấp trước
  chỉ để tham khảo.
- Ba tình huống `lm18`, `lm2-05`, `hod03` (Quản lý cấp 2, Trưởng đơn vị sửa ở M-05, M-06 chỉ xem) lần lượt kiểm tra trạng thái đã đánh giá nhưng vẫn
  chỉnh sửa được của từng cấp quản lý.
- Tab Cuối năm dùng đúng cấu trúc tab Giữa năm: một hàng điều hướng, các action căn phải; không đặt thêm nút `Danh sách` trên
  topbar. Nút `Quay lại danh sách nhân viên` **tạm bỏ** ở cả hai tab (chị chốt 15/12/2026, sẽ tìm chỗ khác sau; quay lại bằng nút
  back của trình duyệt hoặc breadcrumb `Mục tiêu và Đánh giá nhân viên`).
- Bảng mục tiêu dùng cùng phân bổ cột với Giữa năm, gồm cột `Thời gian`; hai panel nhận xét
  và thẻ Đánh giá toàn diện dùng cùng editor, toolbar, màu viền và nhãn vai trò.
- Bỏ toàn bộ nút và dialog `Trả về cho nhân viên` ở vai QLTT.
- **Khối thông tin theo đúng luật của màn Nhân viên (§40.5a, chốt 30/09/2026)**: không bao giờ hai box thông tin cùng lúc.
  Dưới hàng điều hướng và banner chỉ có **một** khối `Lưu ý` (`.info-note.yer-note-block`, icon ⓘ, `Lưu ý:` rồi `ul.yer-note-list`),
  mỗi thông tin là một gạch đầu dòng. Thứ tự chốt lại 02/10/2026: thông tin riêng của hồ sơ trước, hạn của vai đang xem
  đứng **cuối**; mọi câu gọi tên vai (`QLTT`…) thay cho `Bạn`. Ví dụ hồ sơ bình thường của QLTT:
  `Sau khi gửi đánh giá, QLTT có thể chỉnh sửa cho tới hạn chót.` (dòng xem lại kết quả giữa năm đã bỏ 21/12/2026)
  1. (đứng cuối khối) Hạn đánh giá của vai đang xem (câu chữ ở §8.3).
  1b. Thiếu mục tiêu trong thời gian Tự đánh giá (chị chốt 19/10/2026, chỉ QLTT, nhân viên chưa gửi, không thai sản): gạch đầu dòng
     đầu tiên `Nhân viên còn thiếu **[loại mục tiêu]** được duyệt nên chưa gửi được Tự đánh giá.` Qua hạn Tự đánh giá thì khối chờ nộp
     bổ sung hoặc Dừng quy trình đã nói loại mục tiêu còn thiếu nên không lặp lại; thai sản đã có câu này trong khối hướng dẫn.
  2. **Thai sản** (C7, chị chốt 16/12/2026):
     - **QLTT, trong timeline QLTT** (`maternityBanner`): box trạng thái như hồ sơ thường (một box, có điểm và nút tải), tiêu đề `QLTT cần hoàn thành đánh giá - hạn chót …`,
       dưới tiêu đề chỉ có dòng hạn chỉnh sửa như hồ sơ thường. Câu `Nhân viên nghỉ thai sản, không bắt buộc Tự đánh giá.` **đứng đầu đoạn cảnh báo dừng quy trình**, cùng một đoạn: nguyên nhân rồi hệ quả (chị chốt 21/12/2026; nhân viên đã tự nguyện gửi thì không có cả đoạn). Thông tin thai sản **giữ** ở box của mọi quản lý tới lượt (QLTT, QL cấp 2, HOD) vì quản lý thường mở hồ sơ lần đầu ở bước của mình, ô `NV: —` và phần Tự đánh giá trống dễ bị hiểu là nhân viên không nộp. Tầng dưới là **hai bước** nằm ngang trên nền trắng
       (`.yer-mat-panel`, `.yer-mat-steps`; dưới 820px xếp dọc). Hai bước đứng sát nhau, rộng theo chữ, không kéo giãn ra hai đầu (chị chốt 16/12/2026):
       - bước `1`, thiếu mục tiêu (`lm07`): `Nhân viên đang thiếu **[loại]**: nhập từng mục tiêu hoặc import theo template.` (viết gọn 21/12/2026, không nhắc lại tên vai);
         đủ mục tiêu (`lm28`): `Nhân viên đã đủ mục tiêu tối thiểu: **rà soát**, nếu cần thì nhập từng mục tiêu hoặc import theo template.`;
       - bước `2`: `**Đánh giá** và gửi.`; câu được chỉnh sửa nằm ngay dưới tiêu đề box như hồ sơ thường;
       - ghi chú ở bước 1, cùng màu chữ, không in đậm: `Mục tiêu do Quản lý trực tiếp nhập được tự động duyệt.` Hai cụm `nhập từng mục tiêu`, `import theo template` là liên kết mở đúng thẻ của popup thêm mục tiêu (§33);
       - **trên** khối hai bước (chị góp ý 21/12/2026), khi nhân viên không Tự đánh giá: `Nếu quá hạn chót mà Quản lý trực tiếp không đánh giá, quy trình Đánh giá cuối năm của nhân viên sẽ dừng và các cấp quản lý không thể tiếp tục đánh giá trên hệ thống.`;
       - câu chữ luôn nói rõ **ai** thiếu, **ai** làm (chị chốt 16/12/2026).
     - **Trước timeline QLTT**: box vàng một dòng `Nhân viên đang nghỉ thai sản - không bắt buộc Tự đánh giá` (mọi vai quản lý); nhân viên đã tự nguyện gửi thì là box xanh (§42).
     - **QL cấp 2, HOD**: chỉ khi nhân viên chưa gửi Tự đánh giá mới có dòng `Nhân viên nghỉ thai sản, không bắt buộc Tự đánh giá.`, cùng câu với QLTT (chị chốt 17/12/2026). AI Summary của hồ sơ này cũng dùng câu đó
  3. **Nộp bổ sung** (câu chữ C6, bảng §27.1): đã nộp thì là box trạng thái (§42); chưa nộp, còn trong các lần nhắc thì là khối vàng `waitingBlock`, mọi vai đều thấy,
     các ô điểm và nhận xét khóa, không có hàng nút gửi; hết mọi lần nhắc, đủ mục tiêu thì là box trạng thái của QLTT (`pendingBanner`).
  4. ~~LWD~~: bỏ (chị chốt 15/12/2026, H9), chỉ còn badge Ngày làm cuối dưới thẻ thông tin nhân viên.
  5. Kết quả giữa năm, chỉ khi có (§28).
  Không còn dòng nào thì không dựng khối. **Vai đang xem đã gửi** thì không có khối `Lưu ý`, banner thay thế (như dòng 1 của
  §40.5a); hồ sơ nộp bổ sung thì tầng dưới có mốc nộp, nhãn đỏ và hình thức xử lý (§27.1).
  **Hồ sơ `Dừng quy trình`** chỉ có một khối vàng Dừng quy trình (`closedBlock`), cùng tiêu đề và lý do với E-05 (bảng §27.1).
  Đã bỏ các box rời: hạn đánh giá, thai sản, hồ sơ nộp bổ sung (kèm các chip tên file, trễ hạn), LWD, dòng Đánh giá giữa năm,
  `Không có kết quả Đánh giá giữa năm`.

Bổ sung ngày 27/09/2026 theo code và theo quyết định của chị:
- **Không có dải quy trình** (bỏ 08/10/2026). Tiến trình (§40.3b) đứng đầu cụm bên phải hàng điều hướng, trước `AI Summary` (15/12/2026). Màn chi tiết là
  của một nhân viên nên mọi bước có domain, kể cả Tự đánh giá (§40.2).
- Dưới hàng điều hướng và banner chỉ có một khối: `Lưu ý` hoặc khối vàng `Dừng quy trình đánh giá cuối năm` (xem mục khối thông tin ở trên).
  Hồ sơ `Dừng quy trình` **vẫn hiện đủ** ba nhóm mục tiêu và thẻ đánh giá toàn diện như hồ sơ thường, chỉ để xem; nhóm thiếu mục
  tiêu là bảng trống (chị chốt 04/10/2026, trước đó ẩn hết).
- Ba nhóm mục tiêu **luôn giữ khối** như màn Nhân viên (§40.5d); nhóm trống có một dòng xám mờ.
- Dòng mục tiêu có tooltip ở hai cột đầu và bấm mở popup `#dlg-detail` bằng `openDetailFromRow` như E-05 (§13.2); mục tiêu đã
  đánh giá hoàn thành có khối hai lượt chấm. Giá trị cốt lõi mở `#dlg-how`.
- Hàng nút (chỉ QLTT, §8.3): `Lưu nháp` chỉ có trước lần gửi đầu, `Gửi đánh giá`; đang sửa bản đã gửi thì `Gửi lại đánh giá`.
  Quản lý cấp 2, Trưởng đơn vị không có nút lưu. Bên phải luôn có `AI Summary` và `Phản hồi đã nhận`.
- **Bố cục banner xanh** (sắp lại 04/10/2026, chị góp ý chữ tràn sang phần điểm): hai tầng. Tầng trên: icon, tiêu đề, **một**
  dòng ngày; bên phải `Điểm NV tự đánh giá`, `Điểm cuối cùng`, `Chỉnh sửa` (khi còn sửa được) và nút tải. Tầng dưới (`.yer-sb-more`,
  trải hết chiều ngang, thẳng lề tiêu đề, kẻ nét đứt): các dòng dài như `**Nộp bổ sung ở lần nhắc thứ k** - Hình thức xử lý theo
  quy định: …`, câu xác nhận mục tiêu. `Lịch sử chỉnh sửa` là icon cạnh nút tải (§42, chị chốt 16/12/2026). Tầng dưới
  rộng `calc(100% - 50px)` nên chữ dài không tràn khỏi viền banner.
- **Vai đang xem chưa gửi** (chốt 04/10/2026, như tab Giữa năm của M-06 và banner E-05): đầu tab có banner tình trạng Tự đánh giá
  của nhân viên. Đã gửi: banner xanh `Nhân viên đã hoàn thành Tự đánh giá cuối năm`, dòng `Ngày gửi: dd/mm/yyyy`, bên phải điểm và
  nút tải như banner sau khi gửi. Nộp bổ sung: banner nộp trễ (mục khối thông tin). Chưa gửi: banner `.submit-banner--pending` (tông theo H9)
  `Nhân viên chưa Tự đánh giá - hạn chót 18:00 ngày dd/mm/yyyy` (15/12/2026), **không có dòng phụ**; hết mọi lần nhắc mà không nộp: theo
  bảng §27.1.
  **Quản lý cấp 2, Trưởng đơn vị chưa chấm** (chị chốt 04/10/2026): banner nói **bước gần nhất đã xong** trước vai mình (`priorBanner`):
  LM2 thấy `QLTT đã hoàn thành đánh giá cuối năm` + `Ngày gửi`; HOD thấy `Quản lý cấp 2 đã hoàn thành đánh giá cuối năm` + `Ngày lưu
  điểm` (cấp trước không chấm, hoặc QL cấp 2 chỉ có điểm tự chép từ QLTT, thì lùi về cấp trước nữa, không có thì về tình trạng Tự đánh giá). Hồ sơ nộp bổ sung thêm
  tầng dưới ngày nhân viên nộp, nhãn Trễ hạn, lần nhắc và hình thức xử lý. Chờ nộp bổ sung, `Dừng quy trình`, thai sản đã có khối riêng nên không có banner.
- Sau khi gửi (chốt lại 02/10/2026): banner ghi rõ vai đã xong theo mẫu `[Vai trò] đã hoàn thành đánh giá cuối năm`
  (`QLTT …`, `Quản lý cấp 2 …`, `Trưởng đơn vị …`), **không còn** dòng `Cập nhật lần cuối … - Bạn có thể chỉnh sửa
  tới …`; dòng phụ `Ngày gửi: dd/mm/yyyy` (LM2, HOD `Ngày lưu điểm: …`), như E-05 (04/10/2026). Đã công bố thì tiêu đề `Đã công bố
  kết quả đánh giá cuối năm 2026`, dòng `Ngày công bố: dd/mm/yyyy` như E-05. Hồ sơ nộp bổ sung vẫn có nhãn trễ hạn và dòng hình thức xử lý (mục khối thông tin ở trên). Phần điểm như tab Giữa năm:
  `Điểm NV tự đánh giá:` và `Điểm cuối cùng:`. **Điểm cuối cùng để `—`** khi quy trình đi qua các bước và các vai đánh giá, chỉ có
  số khi quy trình xong và hệ thống công bố kết quả (`p.published`); rê chuột vào `—` thì đọc lý do. Bên phải có nút tải
  `bx-download` (tooltip `Tải kết quả đánh giá`), bấm chọn PDF hoặc Excel như banner của E-05 (§42). Chưa gửi thì hạn nằm ở khối
  hạn đánh giá (§8.3). Phần bên phải (`bannerRight`) dùng chung cho banner nộp trễ: `Điểm cuối cùng` và nút tải **luôn hiện**,
  kể cả khi chưa có kết quả cuối cùng (chốt 04/10/2026).
- Banner nộp trễ khi vai đang xem chưa gửi: dòng phụ và tầng dưới theo bảng câu chữ §27.1 (C6).
- **Luồng Chỉnh sửa sau khi gửi** (chốt 04/10/2026, cùng luồng với E-05 §8; câu chữ popup, khối đang sửa, nút theo §8 bản
  15-16/12/2026): `Chỉnh sửa` ở banner → popup `Chỉnh sửa đánh giá cuối năm đã gửi` → khối `.yer-note.action.yer-edit-note` thay
  banner. Hàng nút còn `Hủy chỉnh sửa` và `Gửi lại đánh giá`.
- **Popup thiếu thông tin** (chốt 04/10/2026, cùng kiểu E-05 §8.1): QLTT bấm `Gửi đánh giá` khi còn thiếu thì popup
  `.yer-miss-dialog` tiêu đề `Chưa thể gửi đánh giá vì thiếu thông tin`, dòng
  `Vui lòng bổ sung:` rồi danh sách cùng câu chữ với §8.1 (`PMSUi.missingHtml`, chị chốt 17/12/2026: chỉ nói khối nào thiếu điểm đánh giá hay
  nhận xét, không liệt kê tên). Đóng popup thì các ô thiếu viền đỏ (`--err`) và màn
  cuộn tới ô đầu tiên (`PMSUi.scrollToField`, kể cả khi chỉ thiếu điểm toàn diện); điền ô nào thì ô đó hết đỏ. Mục tiêu đã đánh giá hoàn thành không bị đòi (§13.1).
- Gửi / gửi lại xong thì màn cuộn lên banner xanh, như E-05.
- **Popup xác nhận gửi** (chốt 04/10/2026, chỉ QLTT): tiêu đề `Xác nhận gửi đánh giá cho nhân viên` (đang sửa `Xác nhận
  gửi lại đánh giá cho nhân viên`), hai gạch đầu dòng, ngày giờ in đậm, **gọi tên vai** (chị chốt 04/10/2026): `[Vai] có
  thể chỉnh sửa đánh giá tới **18:00 ngày dd/mm/yyyy**.` / QLTT: `Nhân viên xem được điểm từng mục tiêu và nhận xét của QLTT, không xem
  được điểm toàn diện.`
- Tooltip của tab Cuối năm trên M-06 (nút tải, `Chỉnh sửa`, `—` của Điểm cuối cùng, chip `QLTT thêm`): M-06 chỉ có `showTip(el)`,
  nên `yer-manager-detail.js` khai `window.tip(el, text)` dựa trên `showTip` khi màn chưa có (sửa 04/10/2026).
- Nút `Phản hồi đã nhận` (chốt 02/10/2026) mở **đúng popup của M-04** (`M-04/manager-feedback-dialog.js`, dùng chung cho tab
  Giữa năm và Cuối năm của M-06): tiêu đề kèm số phản hồi, dòng `Tên (domain) - đơn vị - chức danh`, mascot AI summary, nút tải
  và mở tab mới, dòng `Kết quả phản hồi được chia sẻ từ HR (n)` + `Xem chi tiết`, thẻ phản hồi có tim cảm ơn và câu hỏi, nút
  `Đóng`. Dữ liệu và luật lấy từ file dùng chung của M-04, H-05; tab Cuối năm truyền đúng hồ sơ đang xem.
- Thẻ đánh giá toàn diện: chuẩn bốn ô cho mọi vai (xem mục ngay dưới). Bố cục theo thẻ của E-05 (chốt 04/10/2026): **hai ô một
  hàng**, tiêu đề ô
  `[Người chấm] đánh giá - domain` (`Nhân viên tự đánh giá`, `Quản lý trực tiếp đánh giá`, `Quản lý cấp 2 đánh giá`), dòng
  `Điểm toàn diện: 4 [tên mức] ⓘ`; **tên mức luôn một dòng**, không đủ chỗ cạnh điểm thì cả cụm tên mức và ⓘ xuống dòng (chị chốt
  04/10/2026, không để chữ trong chip vỡ hai dòng). Dòng ghi chú vượt mức tối đa (§27.3) nằm **dòng riêng bên dưới** điểm
  (`.yer-cap-row`), không chen cạnh điểm. **Các ô cạnh nhau thẳng hàng từng tầng** (chị góp ý 04/10/2026): mỗi ô có năm tầng cố định (tiêu đề, điểm,
  nhãn nhận xét, ô nhận xét, ô Ý nghĩa thang điểm), lưới dùng `grid-template-rows:subgrid`, nên nhãn `Đánh giá toàn diện của…` và ô
  nhận xét của các bên luôn bắt đầu cùng hàng dù bên nào có tên mức xuống dòng hay khối giới hạn điểm. Các ô **cách nhau 12px**, mỗi ô có viền bo riêng, không dính vào nhau. Nhãn
  ô nhận xét `Đánh giá toàn diện của [nhân viên / Quản lý trực tiếp / Quản lý cấp 2 / Trưởng đơn vị]` như tab Giữa năm và E-05, bỏ
  `… của bạn`, viết đủ tên vai, không viết tắt `QLTT` (chị chốt 04/10/2026). Ô của QLTT **không còn** dòng `Điểm này không hiển thị cho nhân viên…` (bỏ 02/10/2026). Ô của Quản lý cấp 2,
  Trưởng đơn vị chỉ xem (không còn dòng `Nhận xét là tùy chọn.`, 04/10/2026).
- **Nhân viên thấy gì** (chốt 02/10/2026, mọi vai; chuyển chỗ 15/12/2026, H9): một dòng gợi ý chữ xám **cuối thẻ Đánh giá toàn diện**
  (`.yer-ov-hint`), không còn box `Lưu ý` riêng: `Nhân viên xem được nhận xét của các cấp quản lý và điểm từng mục tiêu của QLTT, không xem
  được điểm toàn diện của từng cấp.` (sửa 16/12/2026 cho đúng quyền xem §7)
- **Nút `Chỉnh sửa` và hạn sửa** (chị chốt 15/12/2026, góp ý UT C4): nút chỉ có khi **đúng vai, đúng timeline**: E-05 khi nhân viên đã
  gửi và còn trong timeline Tự đánh giá (`selfAssessmentState().canReopen`, nộp bổ sung không có); M-06 chỉ QLTT, đã gửi, còn trong
  timeline QLTT (`managerReviewState().canEditDetail`); QL cấp 2, HOD sửa ở M-05; HRBP xem hộ không có nút. Qua timeline thì nút tự
  mất. Nút **nền hồng đặc** `btn-default` (chị chốt 16/12/2026: viền hồng chưa đủ nổi). Hạn sửa nằm ở tiêu đề box (§42), không có dòng hạn
  dưới nút hay tooltip.
- **Một box trạng thái duy nhất ở màn chi tiết** (chị chốt 15/12/2026, góp ý UT H9): các dòng `Lưu ý` thường (thai sản ngắn, thiếu
  mục tiêu, kết quả giữa năm, lịch của vai đang xem) nằm ở **tầng dưới của box trạng thái**, không dựng box Lưu ý riêng
  (`plainNoteItems`, `mergeNotes`). Khối đặc thù (Dừng quy trình, Chờ nộp bổ sung, Hướng dẫn thai sản của QLTT, Đang chỉnh sửa) vẫn
  là khối duy nhất của màn. Dòng lịch của vai đang xem không nhắc lại thời gian đã ở tiêu đề: bước của vai đang xem chưa mở hoặc
  đang mở thì bỏ dòng.
- **Màu box trả lời câu hỏi `tôi còn phải làm gì không?`** (chị chốt 16/12/2026; E-05 và M-06). Luật ở model `PMSYer.boxTone(viewer, p)`:
  - **Xanh** (`--ok`, tông `done`, icon tích): vai đang xem **đã xong việc của mình**, dù tiêu đề còn `Đang chờ [Vai khác]…`; hoặc bước đang mở đã xong (vd QLTT
    xem hồ sơ nhân viên đã gửi, còn hạn sửa); hoặc đã công bố. Nộp bổ sung xong cũng xanh, nhãn đỏ `Trễ hạn…` vẫn giữ.
  - **Vàng** (`--warn`, tông `act` và `wait` cùng kiểu, icon đồng hồ): vai đang xem chưa xong, đang tới lượt (`… cần hoàn thành …`) hoặc chưa tới lượt mà
    bước đang mở chưa xong. Các khối hướng dẫn, quá hạn, chờ nộp bổ sung, dừng quy trình, đang chỉnh sửa luôn vàng.
  - **Không dùng hồng cho box**: bảng mục tiêu ngay dưới đã hồng, box hồng bị chìm. Hồng chỉ còn ở nút chính, liên kết, từ nhấn.
  Nền nhạt, viền cùng tông đậm hơn, bo đủ bốn góc, tiêu đề cùng tông, icon tròn nền trắng. Lệch DS §3 (hồng = việc làm được ngay, xám = chờ người khác):
  rule riêng của YER, chị chốt.
- **Mọi box đầu tab của E-05, M-06 cùng một khung** (chị chốt 15/12/2026): ngoài box trạng thái, các khối hướng dẫn C1, Đang chỉnh
  sửa, quá hạn (`.yer-late-note`), Dừng quy trình / Chờ nộp bổ sung (`.yer-late-closed`), Lưu ý thai sản E-05 (`.info-note.yer-note-block`),
  đều nền nhạt, viền đậm hơn, bo bốn góc, icon tròn nền trắng (CSS chung trong `yer-ui.js`).
  **Cùng thông số chữ** (chị góp ý 16/12/2026): tiêu đề 13px đậm theo tông (`.yer-box-title`, box trạng thái `.sb-title`), nội dung 12.5px `--z600`,
  từ khóa đậm `--z900`, icon tròn 38px, lề `14px 18px`, cách dưới 16px. Box mới dùng `.yer-box-title`, không tự đặt cỡ chữ.
  Tất cả màu vàng (chị chốt 16/12/2026). Nội dung chữ các khối không đổi.
- **Chế độ xem sau khi gửi** (chốt 02/10/2026): vai đang xem đã gửi thì màn về chế độ xem: ô điểm hiện số, tên mức và ⓘ, ô nhận
  xét chỉ đọc, không có ô `Ý nghĩa thang điểm`, không có hàng nút gửi. Còn trong timeline thì
  banner có nút `Chỉnh sửa` (`btn-default`, `bx-edit-alt`). Bấm vào thì qua popup xác nhận rồi mở lại
  các ô (luồng Chỉnh sửa ở trên); ô `Ý nghĩa thang điểm` chỉ hiện khi đổi điểm (như popup chấm trên lưới M-05); nút AI chỉ có
  ở chế độ đang sửa. `Hủy chỉnh sửa` không lưu các thay đổi vừa sửa; gửi lại xong về chế độ xem. Trạng thái đang sửa chỉ giữ trong
  trang đang mở (`editingMem`), tải lại trang là về chế độ xem.
- **Nhóm mục tiêu như tab Giữa năm** (chốt 02/10/2026): tiêu đề nhóm `.rv-section-hd` gồm icon và tên trong `.rv-type`, bảng
  trong `.rv-table-wrap`. Nhóm Mục tiêu hành vi dùng đúng phân bổ cột (20%, 56%, 12%, 12%) và **đúng câu chữ năm giá trị cốt lõi**
  của tab Giữa năm, đọc từ một nguồn `window.PMS_CORE_VALUES` trong `assets/yer-data.js` (E-05 cùng đọc, DS §20.1). Bấm dòng giá
  trị cốt lõi mở `#dlg-how` cùng khuôn với popup Chi tiết mục tiêu và popup của E-05: `.dialog.md`, nhãn `Mục tiêu hành vi`,
  hai hàng `Tên mục tiêu`, `Mô tả` (`.detail-row`, `.detail-val`), ghi chú giá trị cốt lõi cố định.
- Tab Giữa năm đặt class `page-submitted` lên **panel `#mpanel-myr`**, không lên cả `.page` (sửa 02/10/2026): trước đó class này
  khóa luôn ô chọn điểm của tab Cuối năm (`pointer-events:none`), QLTT không bấm chọn điểm được (LM06).
  Tiêu đề ô của QLTT và LM2 (chỉ xem) ghi kèm domain: `QUẢN LÝ TRỰC TIẾP - domain`.
- **Chuẩn bốn ô của thẻ Đánh giá toàn diện** (chị chốt 04/10/2026, thay khối riêng `Đánh giá của các cấp quản lý` của 30/09/2026):
  mọi vai thấy **một** thẻ với đủ bốn ô, thứ tự cố định `Nhân viên tự đánh giá` | `Quản lý trực tiếp đánh giá` / `Quản lý cấp 2
  đánh giá` | `Trưởng đơn vị đánh giá`, hai ô một hàng. Ô của vai đang xem có icon bút, là ô nhập khi còn sửa được (chỉ QLTT, §8.3);
  ô của cấp khác chỉ xem. **Cả bốn ô** có domain trong ngoặc đơn sau tiêu đề (chị chốt 15/12/2026): ô nhân viên là domain nhân
  viên, ô của vai đang xem là người đã chấm hoặc người phụ trách (`Y.scorer || Y.actors`). Cấp nào chưa đánh giá, hoặc quá hạn mà không đánh giá (vd `lm21`,
  `lm2-06`), thì ô vẫn có, điểm và nhận xét là `—` (không còn tự đồng bộ, §6, 15/12/2026). Quản lý thấy cả điểm của các cấp (§7); E-05 vẫn là khối `Nhận xét của các cấp quản
  lý` không có điểm.
- Ô bắt buộc khi QLTT gửi: điểm toàn diện, nhận xét toàn diện, điểm từng mục tiêu **trừ mục tiêu đã
  đánh giá hoàn thành** (ô khóa, §13.1), điểm cả năm giá trị cốt lõi, ba nhận xét nhóm. LM2 và HOD chỉ
  bắt điểm toàn diện.
- Ô Đánh giá toàn diện (chốt 30/09/2026): thứ tự trong ô của vai đang xem là điểm → khối vàng hình thức xử lý (hồ sơ nộp bổ
  sung có hình thức, §27.3) → dòng gợi ý → ô nhận xét → ô `Ý nghĩa thang điểm` (§41.2b). Gửi điểm cao hơn mức tối đa thì popup
  gửi có khối vàng câu hình thức xử lý, không ô tick (§27.3, 15/12/2026).

## 49. Nhóm nút Lưu nháp và Gửi khi cuộn

Chốt ngày 27/09/2026.

- Nhóm nút `Lưu nháp` và `Gửi tự đánh giá` (hoặc `Gửi lại tự đánh giá`) vẫn nằm ở chỗ cũ, cùng hàng với nút Tiến trình đánh giá.
- Cuộn tới khi chỗ cũ khuất dưới thanh trên cùng thì nhóm nút **nổi ở giữa mép dưới vùng nội dung**
  (`.yer-actions.floating`: `position:fixed`, căn giữa phần bên phải sidebar, nền `--z0`, viền `--z200`,
  bo `--r`, bóng `--sh-lg`). Cuộn ngược lên thì trở về chỗ cũ; chỗ cũ giữ chiều cao để trang không giật.
- Thanh demo đang mở thì nhóm nút nằm ngay trên thanh demo, không bị che.
- Thiếu mục tiêu thì nút Gửi ở trạng thái khóa (`.yer-btn-locked`, icon khóa, nền `--z200`), vẫn bấm được
  để mở dialog `Chưa gửi được Tự đánh giá` nói thiếu gì và hạn bổ sung, kèm nút `Tới tab Mục tiêu`.
- Code: `toolbar()` và `bindFloatingToolbar()` trong `assets/yer-employee.js`.
- **Màn chi tiết của Quản lý (M-06) dùng cùng cách** (chốt 02/10/2026, chỉ QLTT từ 04/10/2026): nhóm `Lưu nháp` / `Gửi đánh giá`
  (đang sửa bản đã gửi thì `Hủy chỉnh sửa` / `Gửi lại đánh giá`) trong hàng điều hướng nổi ở giữa mép dưới khi chỗ cũ khuất
  (`.yer-mgr-actions.floating`); `.yer-md-actbar` giữ đúng kích thước chỗ cũ. Nút AI Summary và Phản hồi đã nhận không nổi.
  Trong Split View (`embedded-detail`) không có nhóm nút nổi vì hàng nút ở đầu khung đã đứng yên (§47, H3). Code: `toolbar()`, `bindFloatingToolbar()` trong
  `assets/yer-manager-detail.js`.
