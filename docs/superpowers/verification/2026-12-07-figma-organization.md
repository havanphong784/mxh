# Sắp xếp canvas Figma MXH — 07/12/2026

Trạng thái: **Đã hoàn tất và kiểm chứng**. File kết nối: **Untitled**, session `id-60176c2055a6bd605bf1918e4518f34d`.

## Cấu trúc mới

- **01 · MXH / Màn hình & thư viện**: 13 section. Cột trái chứa Auth, Feed, Discovery, Posts và People; cột giữa chứa Foundations, nhận diện, media và thư viện component; cột phải chứa 7 bản khác hoặc frame đang làm.
- **02 · Auth / Tham chiếu & kiểm tra**: 4 section cho Desktop, Mobile, kiểm tra theme/nội dung dài và Submit/Feedback.
- Các section có khoảng cách 320px; màn hình căn theo hàng, khoảng cách 160px, lề 80px. Thư viện dùng khoảng cách 80px; section thư viện có nền liên kết token `color/paper`.
- Board Shell & Feed chuyển từ một cột dài 5233px sang auto-layout ngang có wrap, rộng 4000px và cao khoảng 1999px. Kích thước 25 component bên trong giữ nguyên.

## Kiểm chứng

- Giữ đủ **8408 node gốc** trên đúng page cũ; không xóa frame/component.
- Page chính giữ đủ 156 component và 4 component set; page Auth giữ 6 component và 1 component set.
- 64 variable và 15 text style giữ nguyên.
- Không có giao nhau giữa section, giữa các frame/component cùng section, hoặc node vượt biên section.
- Hai flow Auth giữ nguyên ID bắt đầu `1:685` và `1:1246`, đổi tên thành Auth / Desktop và Auth / Mobile. Các frame vẫn nằm trực tiếp trong section nên flow vẫn được Figma liệt kê.
- Bốn ảnh mẫu Login, Feed, Compose Quote và Foundations trước/sau có pixel giống hệt nhau.
- Ảnh section và read-back đã kiểm tra trực tiếp. Đối chiếu mọi node gốc trên page chính chỉ ghi nhận thay đổi tên/kích thước của board chứa Shell & Feed; nội dung và kích thước component giữ nguyên. Page Auth giữ nguyên nội dung và kích thước các node gốc.

## Tham chiếu

- Mapping vị trí và kết quả kiểm chứng: [2026-12-07-figma-organization.json](2026-12-07-figma-organization.json).
- Vị trí trước khi sắp xếp và snapshot board Shell & Feed: [2026-12-07-figma-organization-before.json](2026-12-07-figma-organization-before.json).
- Ảnh: thư mục `2026-12-07-figma-organization/`, gồm `before/`, `after/` và `sections/`.

Các tọa độ canvas-band trong plan frontend-to-Figma cũ đã được thay bằng vị trí section trong mapping mới. Node ID, page ID và nội dung màn hình vẫn là các đối tượng gốc. Lượt này sắp xếp nội dung hiện có, không hoàn thiện các màn hình còn thiếu của kế hoạch chuyển frontend sang Figma.
