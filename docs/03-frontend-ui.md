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

## Xem trước liên kết web

Khi nội dung có `http://`, `https://` hoặc `www.`, bài viết và tin nhắn tự hiển thị một thẻ xem trước cho liên kết đầu tiên. Thẻ có tiêu đề, mô tả, ảnh và tên website nếu trang cung cấp; bấm thẻ mở website trong tab mới. Các liên kết trong phần chữ cũng bấm được. Tính năng dùng chung trong ô soạn, sửa bài, bài trích dẫn, bảng tin và lịch sử hội thoại.

[LinkPreview](../frontend/src/links/preview.tsx) đợi 450 ms trước khi gọi API, chỉ tải thẻ gần vùng đang xem và bỏ kết quả cũ khi người dùng thay hoặc xóa link. Nếu không lấy được metadata, thẻ vẫn hiện tên miền và mở được liên kết. Lỗi xem trước không chặn đăng bài hoặc gửi tin; nội dung gốc được giữ nguyên.

Backend cung cấp `GET /api/v1/links/preview?url=...`, trả `{ preview: { url, title, description, image, siteName } | null }`. Endpoint công khai để phục vụ cả bài công khai khi chưa đăng nhập, giới hạn 120 yêu cầu/phút theo tracker hiện có. [LinksService](../backend/src/links/links.service.ts) dùng bộ đệm trong bộ nhớ: kết quả thành công 1 giờ, thất bại 1 phút, tối đa 500 mục và 8 lượt tải đồng thời; không cần migration database. Metadata được đọc theo thứ tự Open Graph, Twitter Card, rồi HTML title/description; không thực thi JavaScript của website.

Bộ tải chỉ nhận HTTP(S), cổng 80/443, không gửi cookie hay token của người dùng tới website. Mỗi lượt tải có hạn 6 giây và tối đa 3 chuyển hướng; đọc tối đa 1 MiB tới hết head rồi dừng, không tải toàn bộ body. Vì vậy trang có body lớn như YouTube vẫn lấy được ảnh nếu metadata nằm trong phần head được phép đọc. Từng URL và câu trả lời DNS được kiểm tra để chặn IP nội bộ/đặc biệt; kết nối ghim vào IP đã kiểm tra, kể cả sau chuyển hướng. Ảnh được trình duyệt tải trực tiếp với `referrerPolicy="no-referrer"`.

Chi tiết API, cache, bảo mật, vận hành và lỗi YouTube tại [chuyên đề liên kết web](all/link-previews.md).

Kiểm thử: `npm run test:links -w backend`, `npm test -w frontend` và `npm run test:browser -w frontend` (cần frontend đang chạy và Chromium của Playwright).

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
