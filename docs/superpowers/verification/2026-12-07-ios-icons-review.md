# MXH — thiết kế lại icon cho bộ giao diện iOS

Ngày 07/12/2026. Đã thực hiện trực tiếp trong file Figma **Untitled**, page **03 · MXH / Redesign · iOS & iPadOS 27** (1:11470).

## Kết quả

- Vẽ lại 22 biểu tượng vector trên canvas 24 pt, nét bo tròn 1,8 pt; các dấu điều hướng dùng nét 2,1 pt.
- Tạo 9 component set với thuộc tính Style = Outline / Filled: home, compass, bell, mail, bookmark, person, settings, heart, reply. Tổng 31 main component icon.
- Cập nhật 470 instance hiện có trên 43 màn hình và thư viện control; 33 mục điều hướng đang chọn dùng biến thể Filled.
- Icon điều hướng thường và thao tác bài viết dùng màu nhãn phụ; mục được chọn và thao tác chính dùng màu nhấn xanh. Bind màu theo token Light/Dark của file.
- Gửi tin dùng mũi tên hướng lên trong hình tròn; quay lại dùng chevron; soạn bài dùng biểu tượng ô vuông và bút. Các hình còn lại được cân lại tỉ lệ và đường nét.
- Thư viện riêng **08 · MXH / Icons · iOS** (6:5354), bên phải các màn hình, gồm ba nhóm và bảng xem trên nền tối.
- Bổ sung ba biến Icons/Size/Regular, Icons/Stroke/Regular, Icons/Stroke/Directional trong collection iOS hiện có. Icon vẫn là vector và component chỉnh sửa được.

Đây là hình vector thiết kế cho MXH theo bộ giao diện iOS đang có; không phải bản xuất SF Symbols hoặc thư viện Apple chính thức. Không thay đổi mã frontend/backend.

## Kiểm chứng

Đọc lại cây Figma sau khi ghi: 470 instance giữ kích thước 24 × 24, đúng main component và color binding theo ngữ cảnh; không có đường nét vượt canvas của 22 icon gốc. Chín component set đọc lại đúng hai giá trị Outline/Filled.

So sánh đủ 43 cây màn hình trước/sau: ngoài phần hình thức của icon, toàn bộ nội dung và cấu trúc khớp. Khi so sánh icon root, vẫn kiểm id, tên, vị trí, kích thước, trạng thái hiển thị, constraints và thuộc tính layout.

Xuất SVG mới cho 43 màn hình và thư viện icon, render thành 44 PNG. Đã xem năm contact sheet phủ 43 màn hình, ảnh chi tiết Feed mobile sáng/tối, chat mobile và thư viện. Không thấy lỗi cắt hoặc lệch icon trong các ảnh chi tiết. Contact sheet dùng để kiểm tra tổng thể, không thay thế kiểm tra từng pixel ở mọi màn hình.

## Bằng chứng

- [Read-back audit](2026-12-07-ios-icons-audit.json).
- [Snapshot trước chỉnh sửa](2026-12-07-ios-icons-before.json).
- [Mapping component và token](2026-12-07-ios-icons/manifest.json).
- [Hình vector nguồn](2026-12-07-ios-icons/geometry.json).
- [Ảnh thư viện](2026-12-07-ios-icons/after/6-5354.png).
- [Feed mobile](2026-12-07-ios-icons/after/2-6200.png), [Feed dark](2026-12-07-ios-icons/after/2-10279.png), [chat mobile](2026-12-07-ios-icons/after/2-9444.png).
- SVG/PNG của 43 màn hình nằm trong 2026-12-07-ios-icons/after/; năm contact sheet nằm ở thư mục cha.
