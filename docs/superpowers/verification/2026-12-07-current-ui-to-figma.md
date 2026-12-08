# Đồng bộ giao diện hiện tại → Figma · 07/12/2026

Đích: file **Untitled**, trang **MXH · Giao diện hiện tại · 07.12.2026** (`0:1`). Khi bắt đầu, file đang kết nối chỉ có Page 1 trống; các node Page 4 trong tài liệu lịch sử không tồn tại ở phiên kết nối này. Nguồn lần đồng bộ này là frontend React/Vite trong working tree hiện tại, bao gồm `appearance.css`, `appearance.tsx` và thiết kế Liquid Glass.

## Kết quả

- 48 frame màn hình: 19 view nghiệp vụ có bản desktop và mobile, 6 biến thể giao diện, 4 trạng thái.
- 9 section: Foundations & Components, Tài khoản, Bảng tin, Khám phá, Bài viết, Thành viên & Cài đặt, Hộp thư, Giao diện và Trạng thái.
- 82 component: 58 icon từ SVG thật của frontend và 24 component điều hướng, thẻ bài viết, khối gợi ý; 292 vị trí đã chuyển sang instance của 24 component dùng chung.
- 46 variable thuộc 3 collection: MXH / Dark, MXH / Light, MXH / Dimensions; 12 text style Inter.
- Viewport desktop 1440, mobile 390 và biến thể tablet 960; các frame giữ kích thước viewport, nội dung và cấu trúc auto-layout tương ứng.

Các nhóm nghiệp vụ gồm đăng nhập, đăng ký, OTP, quên/đặt lại mật khẩu; bảng tin, khám phá, tìm kiếm, đã lưu/đã thích; composer và chi tiết bài viết; hồ sơ/thành viên/cài đặt; danh sách tin nhắn, hội thoại, tin nhắn mới và thông báo. Các biến thể bổ sung gồm trang cá nhân hóa desktop/mobile, nền Pearl/Ember, bảng tin sáng và tablet; trạng thái trống, lỗi, không tìm thấy trang và bài viết không còn tồn tại.

## Kiểm chứng

Đã đọc AGENTS.md và tài liệu frontend trong `docs/`, kiểm tra trực tiếp file Figma bằng Figwright, đọc component/style/variable trước khi tạo. Dữ liệu mẫu được chặn ở browser theo mẫu từ `frontend/checks/`; không dùng tài khoản hoặc API xã hội thật.

48 ảnh frontend và cây DOM/CSS computed được thu mới. Cả 48 view không có JavaScript page error hoặc tràn ngang trong bản chụp nguồn. Sau khi dựng và thay component, đọc lại toàn bộ 48 cây Figma: tất cả frame có kích thước đúng viewport, clip nội dung, dùng Inter; cây đọc lại có 1.697 TEXT, 988 INSTANCE và 3.028 paint có binding. Instance icon nằm trong component dùng chung cũng được tính trong 988 INSTANCE.

Đã xuất SVG từ Figma cho đủ 48 frame và board Foundations, raster hóa cục bộ để kiểm tra bố cục. Đã chỉnh lỗi nhãn ngắn xuống dòng, input một dòng, composer mobile xuống hàng, khung nhập tin nhắn có ô chiếm nhiều cột, vị trí cuộn hội thoại, tin nhắn gửi căn phải và avatar chồng lên ảnh bìa.

Manifest chứa route, viewport, nodeId, ảnh nguồn, bản SVG Figma, ảnh preview và kết quả đọc lại: [2026-12-07-current-ui-to-figma-manifest.json](2026-12-07-current-ui-to-figma-manifest.json). Công cụ thu nguồn và dữ liệu đối chiếu nằm tại `output/figma-sync-current/`.

## Giới hạn thể hiện

- Gói Figma hiện tại giới hạn 1 mode/collection; dùng hai collection màu Dark/Light có binding, thay cho một collection hai mode.
- Pearl/Ember dùng đúng ảnh poster từ frontend; chưa dựng phát video hoặc timeline Motion.
- Xuất PNG trực tiếp từ Figma bị timeout; SVG xuất thành công. Trình raster SVG cục bộ không hỗ trợ backdrop blur trong foreignObject, vì vậy preview SVG không chứng minh độ mờ kính giống pixel với browser. Hiệu ứng BACKGROUND_BLUR và bán kính thực được kiểm qua read-back.
- Đây là snapshot viewport chỉnh sửa được; không phải bản chạy React trong Figma. Native file input và viền gradient qua CSS pseudo-element được thể hiện bằng layer Figma, có thể khác khi raster hóa. Chưa dựng prototype tương tác hoặc các tình huống dữ liệu ngoài 48 view đã liệt kê.

Không kết luận pixel-perfect hoặc kiểm thử runtime từ công việc đồng bộ thiết kế này.
