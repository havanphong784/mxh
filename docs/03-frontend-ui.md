# Giao diện và điều hướng MXH

MXH là ứng dụng web một trang viết bằng React và TypeScript. Vite phục vụ bản phát triển và đóng gói bản phát hành. Xem [cách chạy thử](../frontend/README.md) để mở ứng dụng và [quy tắc giao diện](../design.md) để tra màu sắc, chữ và bố cục.

## Người dùng nhìn thấy gì?

| Màn hình   | Đường dẫn                                                                   | Quyền truy cập và hành vi                                                                                                                                                        |
| ---------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tài khoản  | `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password` | Khách đăng nhập, xác minh email hoặc đặt lại mật khẩu. Khi đã có phiên, ứng dụng chuyển về trang đích hợp lệ.                                                                    |
| Khám phá   | `/explore`, `/search`, `/posts/:id`                                         | Khách có thể tìm và đọc bài công khai. Trang `/explore` và `/search` dùng chung giao diện tìm kiếm; máy chủ xét quyền xem từng bài và chuỗi trả lời.                             |
| Bảng tin   | `/`, `/compose`, `/bookmarks`, `/likes`                                     | Thành viên đọc bài từ người mình theo dõi (khử trùng repost với bài gốc), đăng bài và xem lại các bài đã lưu hoặc thích.                                                         |
| Thành viên | `/people`, `/profile/:username`                                             | Khách xem hồ sơ công khai (ngày tham gia, sao chép liên kết, tab bài dạng pill). Chọn số người theo dõi hoặc đang theo dõi để mở danh sách tương ứng.                            |
| Cài đặt    | `/settings`                                                                 | Chủ tài khoản chỉnh sửa tên hiển thị, tiểu sử, ảnh đại diện, ảnh bìa và mật khẩu.                                                                                                |
| Hộp thư    | `/notifications`, `/messages`, `/messages/:id`                              | Hai trang tách riêng (`src/features/inbox/notifications/`, `src/features/inbox/messages/`); thành viên xem thông báo của mình và gửi văn bản hoặc ảnh trong hội thoại hai người. |

[`BrowserRouter`](../frontend/src/main.tsx) cung cấp history/location cho SPA; [`App`](../frontend/src/app/app.tsx) dùng React Router để điều hướng. [`resolveRoute`](../frontend/src/shared/routing/routes.ts) ánh xạ URL sang area, alias và yêu cầu đăng nhập (ứng dụng hiện không khai báo `<Routes>`). Khi khách mở trang riêng, App đưa đích vào tham số `next` rồi chuyển sang trang đăng nhập. Ứng dụng kiểm tra lại đích trước khi điều hướng. Khi chưa xác định được phiên do lỗi kết nối, màn hình riêng cho phép thử lại.

## Nền tảng frontend hiện có

`main.tsx` bọc ứng dụng bằng TanStack Query `QueryClientProvider` và React Router `BrowserRouter`. QueryClient trong [`shared/lib/query-client.ts`](../frontend/src/shared/lib/query-client.ts) đặt `staleTime` 30 giây, tắt refetch khi focus và chỉ retry lỗi không phải 4xx tối đa một lần. TanStack Query được dùng cho một số tài nguyên ở social, hồ sơ, hộp thư và xem trước liên kết; các danh sách phân trang cursor và luồng realtime vẫn có hook xử lý state riêng. Vì vậy không phải mọi lời gọi API đều đi qua cache query.

Zustand có bốn store: [`auth.store.ts`](../frontend/src/shared/stores/auth.store.ts) quản lý phase/user và thao tác phiên; [`inbox.store.ts`](../frontend/src/shared/stores/inbox.store.ts) giữ số chưa đọc; [`theme.store.ts`](../frontend/src/shared/stores/theme.store.ts) giữ theme; [`sound.store.ts`](../frontend/src/shared/stores/sound.store.ts) giữ tùy chọn âm thanh hiệu ứng. Store không được persist toàn bộ; lựa chọn theme (`mxh:theme`) và âm thanh (`mxh:sound`) được lưu riêng trong `localStorage`, còn access token do session client giữ trong bộ nhớ. State tạm cho biểu mẫu, danh sách và tương tác vẫn thuộc component/hooks khi phù hợp.

Các component source của shadcn/ui được cấu hình trong [`components.json`](../frontend/components.json) và đặt tại [`shared/ui/`](../frontend/src/shared/ui/index.ts): `Button`, `Input`, `Textarea`, `Select`, `Card` và `Badge`. `Avatar` có fallback initials và `ErrorBoundary` là component riêng của dự án. Tailwind CSS v4 chạy qua Vite plugin; `tokens.css` định nghĩa màu semantic (tông Coral Ember), spacing, typography, radius và theme sáng/tối. Tailwind preflight không được nạp để giữ các stylesheet theo feature. Hiệu ứng âm thanh được tổng hợp tại [`lib/feedback.ts`](../frontend/src/shared/lib/feedback.ts) và bật/tắt qua `SoundToggle` cạnh nút đổi chế độ màu; hiệu ứng con trỏ nằm ở [`lib/pointer-effects.ts`](../frontend/src/shared/lib/pointer-effects.ts).

## Từ lúc soạn đến khi nội dung xuất hiện

Trình soạn cho phép nhập tối đa 2.000 ký tự. Thành viên chọn Công khai, Người theo dõi hoặc Chỉ mình tôi cho bài gốc. Bài viết nhận tối đa 10 tệp, ảnh tối đa 10 MiB mỗi tệp, video và âm thanh tối đa 100 MiB mỗi tệp; bản nháp media hỗ trợ xem trước và sắp xếp lại thứ tự. Khi hiển thị, ảnh/video trong bài dùng lưới thích ứng theo số lượng và tỷ lệ khung hình (1, 2, 3, 4 hoặc 5+ mục), hiện thời lượng video/audio và mở trình xem lightbox hỗ trợ phím mũi tên/Escape. Với tin nhắn, người gửi chọn tối đa 5 ảnh JPEG, PNG, WebP hoặc GIF, mỗi ảnh không quá 10 MiB.

Trình duyệt lưu phần chữ trong `sessionStorage` theo tài khoản và ngữ cảnh. Bản nháp trả lời tách theo bài cha, bản nháp tin nhắn tách theo hội thoại. Sau khi tải lại trang, người dùng chọn lại tệp đính kèm. Khi gửi lại cùng tin sau khi mất phản hồi, ứng dụng dùng lại mã gửi để máy chủ nhận ra tin đã lưu.

## Xem trước liên kết web

Khi nội dung có `http://`, `https://` hoặc `www.`, bài viết và tin nhắn tự hiển thị một thẻ xem trước cho liên kết đầu tiên. Thẻ có tiêu đề, mô tả, ảnh và tên website nếu trang cung cấp; bấm thẻ mở website trong tab mới. Các liên kết trong phần chữ cũng bấm được. Tính năng dùng chung trong ô soạn, sửa bài, bài trích dẫn, bảng tin và lịch sử hội thoại.

[LinkPreview](../frontend/src/features/links/preview.tsx) đợi 450 ms trước khi gọi API, chỉ tải thẻ gần vùng đang xem và bỏ kết quả cũ khi người dùng thay hoặc xóa link. Nếu không lấy được metadata, thẻ vẫn hiện tên miền và mở được liên kết. Lỗi xem trước không chặn đăng bài hoặc gửi tin; nội dung gốc được giữ nguyên.

Backend cung cấp `GET /api/v1/links/preview?url=...`, trả `{ preview: { url, title, description, image, siteName } | null }`. Endpoint công khai để phục vụ cả bài công khai khi chưa đăng nhập, giới hạn 120 yêu cầu/phút theo tracker hiện có. [LinksService](../backend/src/modules/links/links.service.ts) dùng bộ đệm trong bộ nhớ: kết quả thành công 1 giờ, thất bại 1 phút, tối đa 500 mục và 8 lượt tải đồng thời; không cần migration database. Metadata được đọc theo thứ tự Open Graph, Twitter Card, rồi HTML title/description; không thực thi JavaScript của website.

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

[API](../frontend/src/shared/api/client.ts) gọi REST tại `/api/v1`. Socket.IO chuyển sự kiện tin mới, thông báo và trạng thái đang nhập. Sau khi kết nối lại, ứng dụng tải dữ liệu cần thiết từ máy chủ. Người đang đọc tin cũ có thể tiếp tục cuộn lịch sử mà không tự động đánh dấu toàn bộ hội thoại đã đọc.

Xem [luồng dữ liệu và trạng thái](all/10-frontend-va-giao-dien.md) để lần theo mã nguồn. Khi thay đổi giao diện, kiểm tra lại cả hai chế độ màu, điều hướng bàn phím, màn hình 390 px và thao tác mở liên kết trực tiếp.
