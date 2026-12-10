# Hiệu ứng nền nhẹ — iOS / iPadOS

## Bản chỉnh sau phản hồi của người dùng

Bản quầng màu bên dưới bị người dùng đánh giá không đẹp và đã được thay trên cả 43 màn hình. Bản hiện tại dùng một linear gradient trắng trong suốt từ trên xuống, dừng trước 65% chiều cao: light opacity 55%, dark 2.8%, màu trắng bind VariableID:2:5556. Giữ nền trung tính của kit; bỏ toàn bộ quầng lam/cyan/tím. Layer đổi tên thành Ambient background · Neutral wash. Đọc lại đủ 4.900 node, không có khác biệt vị trí, kích thước, text hay reactions. Đã xuất và xem ảnh mẫu login/feed sáng/tối cùng desktop. Ảnh và snapshot mới: [refined](2026-12-07-ios-background/refined/preview.png). Các mô tả và ảnh bên dưới ghi lại phiên bản đầu để đối chiếu.

Ngày 07/12/2026. Đã cập nhật trực tiếp file Figma Untitled, page 1:11470 (03 · MXH / Redesign · iOS & iPadOS 27).

43 màn hình có thêm một frame nền Ambient background · Soft light ở index 0, kích thước bằng màn hình và constraints STRETCH theo hai chiều. Ba radial gradient trong suốt tạo quầng sáng mềm: Blue phía trên trái, Cyan cạnh phải, Indigo ở đáy. Màu tâm gradient bind các token Light/Dark/Accents tương ứng của collection iOS27Builder hiện có. Opacity light lần lượt 9%, 6.5%, 5.5%; dark nhân 0.8. Gradient mobile mở rộng theo chiều ngang để chuyển màu nhẹ trong khổ 390px. Đây là hiệu ứng tĩnh, không thêm chuyển động prototype.

Bỏ fill trùng trên 7 Auth layout để nền hiện qua; fill nền gốc của màn hình và bề mặt form vẫn giữ token hiện có. Các page cũ và thư viện component/icon không thuộc phạm vi chỉnh sửa.

Đối chiếu 4.857 node có sẵn: không đổi vị trí, kích thước, nội dung, parent hoặc thuộc tính prototype trong dữ liệu đọc về. Chênh lệch thuộc tính chỉ gồm fills và cache boundVariables của 7 Auth layout. Có đúng 43 node mới; mọi frame nền nằm đầu danh sách con, x/y 0, kích thước khớp màn hình.

Đã xuất SVG thật từ Figma đủ 43 màn hình, rasterize bằng rsvg-convert, xem 7 contact sheet và ảnh mẫu desktop/mobile/light/dark/auth. Không phát hiện nội dung bị nền che hoặc bố cục thay đổi.

Bằng chứng: [snapshot trước](2026-12-07-ios-background-before.json), [snapshot sau](2026-12-07-ios-background/after.json), [đối chiếu](2026-12-07-ios-background/validation.json), [ảnh xem trước](2026-12-07-ios-background/preview.png).
