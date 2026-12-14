# Giao diện và điều hướng MXH

MXH là ứng dụng web một trang viết bằng React và TypeScript. Vite phục vụ bản phát triển và đóng gói bản phát hành. Xem [cách chạy thử](../frontend/README.md) để mở ứng dụng và [quy tắc giao diện](../design.md) để tra màu sắc, chữ và bố cục.

## Người dùng nhìn thấy gì?

| Màn hình   | Đường dẫn                                                                   | Quyền truy cập và hành vi                                                                                     |
| ---------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Tài khoản  | `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password` | Khách đăng nhập, xác minh email hoặc đặt lại mật khẩu. Khi đã có phiên, ứng dụng chuyển về trang đích hợp lệ. |
| Khám phá   | `/explore`, `/search`, `/posts/:id`                                         | Khách có thể tìm và đọc bài công khai. Máy chủ xét quyền xem từng bài và chuỗi trả lời.                       |
| Bảng tin   | `/`, `/compose`, `/bookmarks`, `/likes`                                     | Thành viên đọc bài từ người mình theo dõi, đăng bài và xem lại các bài đã lưu hoặc thích.                     |
| Thành viên | `/people`, `/profile/:username`                                             | Khách xem hồ sơ công khai. Chọn số người theo dõi hoặc đang theo dõi để mở danh sách tương ứng.               |
| Cài đặt    | `/settings`                                                                 | Chủ tài khoản chỉnh sửa tên hiển thị, tiểu sử, ảnh đại diện, ảnh bìa và mật khẩu.                             |
| Hộp thư    | `/notifications`, `/messages`, `/messages/:id`                              | Thành viên xem thông báo của mình và gửi văn bản hoặc ảnh trong hội thoại hai người.                          |

[Hàm resolveRoute](../frontend/src/routes.ts) xác định trang và yêu cầu đăng nhập. Khi khách mở trang riêng, [App](../frontend/src/app.tsx) lưu đích trong tham số `next` rồi chuyển sang trang đăng nhập. Ứng dụng kiểm tra lại đích trước khi điều hướng. Khi chưa xác định được phiên do lỗi kết nối, màn hình riêng cho phép thử lại.

## Từ lúc soạn đến khi nội dung xuất hiện

Trình soạn cho phép nhập tối đa 2.000 ký tự. Thành viên chọn Công khai, Người theo dõi hoặc Chỉ mình tôi cho bài gốc. Bài viết nhận tối đa 10 tệp, ảnh tối đa 10 MiB mỗi tệp, video và âm thanh tối đa 100 MiB mỗi tệp. Với tin nhắn, người gửi chọn tối đa 5 ảnh JPEG, PNG, WebP hoặc GIF, mỗi ảnh không quá 10 MiB.

Trình duyệt lưu phần chữ trong `sessionStorage` theo tài khoản và ngữ cảnh. Bản nháp trả lời tách theo bài cha, bản nháp tin nhắn tách theo hội thoại. Sau khi tải lại trang, người dùng chọn lại tệp đính kèm. Khi gửi lại cùng tin sau khi mất phản hồi, ứng dụng dùng lại mã gửi để máy chủ nhận ra tin đã lưu.

## Hình ảnh từ bản chạy cục bộ

Hai ảnh dưới đây ghi lại cùng một bài viết trước và sau khi đăng. Ô soạn hiển thị phạm vi người xem bên dưới nội dung. Sau khi đăng, bài mới nằm đầu bảng tin. Người dùng có thể chuyển sang chế độ tối bằng nút cạnh ô tìm kiếm.

| Soạn bài ở chế độ sáng                                                            | Bảng tin ở chế độ tối                                                  |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Quang Huy soạn lời mời họp nhóm và chọn Công khai](images/frontend/compose.jpg) | ![Lời mời họp nhóm xuất hiện ở đầu bảng tin](images/frontend/dark.jpg) |

Ở chiều rộng 390 px, thanh điều hướng nằm dưới cùng. Thẻ Thông báo cho phép đánh dấu từng mục hoặc chọn Đọc tất cả. Trong hội thoại, mũi tên bên cạnh ảnh đại diện đưa người dùng về danh sách tin nhắn.

| Thông báo                                                                                           | Hội thoại trực tiếp                                                                                       |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| <img src="images/frontend/alerts.jpg" width="260" alt="Các thông báo chưa đọc và nút Đọc tất cả" /> | <img src="images/frontend/chat.jpg" width="260" alt="Tin nhắn giữa hai tài khoản và chỉ báo đang nhập" /> |

## Cập nhật và kiểm thử

[API](../frontend/src/api.ts) gọi REST tại `/api/v1`. Socket.IO chuyển sự kiện tin mới, thông báo và trạng thái đang nhập. Sau khi kết nối lại, ứng dụng tải dữ liệu cần thiết từ máy chủ. Người đang đọc tin cũ có thể tiếp tục cuộn lịch sử mà không tự động đánh dấu toàn bộ hội thoại đã đọc.

Xem [luồng dữ liệu và trạng thái](all/10-frontend-va-giao-dien.md) để lần theo mã nguồn. Khi thay đổi giao diện, kiểm tra lại cả hai chế độ màu, điều hướng bàn phím, màn hình 390 px và thao tác mở liên kết trực tiếp.
