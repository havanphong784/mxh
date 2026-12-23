# 01. Tổng quan sản phẩm và yêu cầu

Đối chiếu source ngày **05/12/2026**, tại HEAD `bddfaf4`. MXH là mạng xã hội tiếng Việt: đọc và đăng bài, nối tiếp hội thoại bằng trả lời/trích dẫn/chia sẻ lại, theo dõi thành viên, nhận thông báo và nhắn tin trực tiếp kèm ảnh. Repository gồm hai ứng dụng và công cụ phát triển chung. Nội dung dưới là kết quả đọc source; các ca nghiệm thu chưa được chạy trong lượt thực hiện plan 1.

## Bài toán và mục tiêu

Người dùng cần tạo danh tính cá nhân, khám phá nội dung và thành viên, duy trì quan hệ theo dõi và trao đổi trực tiếp. MXH tổ chức nội dung thành bài gốc và chuỗi trả lời; quyền đọc phụ thuộc người xem, quan hệ theo dõi và bài gốc của chuỗi. Thông báo giúp theo dõi tương tác, còn hộp thư giữ lịch sử trao đổi giữa hai thành viên.

[Tài liệu phân tích](../06-phan-tich-thiet-ke-he-thong.md) xác định yêu cầu FR-01–FR-07 và use case UC-01–UC-09. Ma trận bên dưới giữ các mã đó để truy vết tới chức năng đã có. Sơ đồ thiết kế và tài liệu lịch sử chỉ cung cấp bối cảnh; controller, service, schema và UI xác định hiện trạng.

## 1. Phạm vi và tác nhân

Frontend là SPA React + TypeScript + Vite. Backend NestJS chạy trên Fastify, lưu PostgreSQL qua Prisma 8 contract, giao tiếp REST `/api/v1` và Socket.IO. Cloudinary phục vụ upload/CDN; SMTP gửi OTP. Đây là mô tả source, chưa xác nhận deployment production đang hoạt động.

| Tác nhân / trạng thái             | Khả năng và điều kiện                                                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Khách                             | Khám phá/tìm bài công khai, xem chi tiết và chuỗi theo quyền, tìm người, xem hồ sơ và quan hệ công khai, đăng ký/khôi phục tài khoản                    |
| Tài khoản chờ xác minh            | Xác minh OTP hoặc gửi lại; đăng ký chưa cấp phiên. Login và guard của API riêng từ chối tài khoản chưa xác minh                                         |
| Thành viên hoạt động, đã xác minh | Có phiên hợp lệ, `isActive=true`, `isEmailVerified=true`; dùng bảng tin, soạn/tương tác bài, hồ sơ, follow, thông báo, nhắn tin, cài đặt                |
| Thành viên liên quan              | Tác giả bài, follower của tác giả root, người nhận thông báo hoặc thành viên hội thoại; đây là quan hệ với tài nguyên, không phải role riêng            |
| Tài khoản bị vô hiệu hóa          | Login và kiểm tra access session từ chối; hồ sơ/nội dung công khai bị lọc theo chính sách tương ứng. Không có màn hình quản trị để bật/tắt trong source |
| Người phát triển / vận hành       | Cấu hình, migration, seed thử nghiệm, kiểm thử, build và bảo trì bằng công cụ repository; không có quyền admin sản phẩm được suy ra từ công việc này    |
| SMTP / Cloudinary                 | Dịch vụ tích hợp gửi mã hoặc lưu/phân phối tệp; không phải role trong hệ thống MXH                                                                      |

Nguồn điều kiện: [AuthService](../../backend/src/modules/auth/auth.service.ts), [AccessSessionService.verifyAccessToken](../../backend/src/modules/auth/access-session.service.ts), [UsersRepository](../../backend/src/modules/users/users.repository.ts), [schema User/Session](../../backend/src/prisma/contract.prisma). Route riêng được đánh dấu trong [resolveRoute](../../frontend/src/shared/routing/routes.ts); backend vẫn kiểm quyền trên từng request.

Không có role quản trị, OAuth, nhóm chat, cuộc gọi hoặc mã hóa đầu cuối trong hợp đồng hiện tại.

## 2. Ma trận tính năng

“Thành viên” trong bảng là tài khoản hoạt động, đã xác minh và có phiên hợp lệ. Các hợp đồng HTTP đầy đủ nằm tại [06](06-api-http.md); bảng này xác định phạm vi sản phẩm và nguồn sở hữu.

| Yêu cầu / use case       | Khả năng có trong source                                                     | Tác nhân và điều kiện                                                                                                                              | Nguồn sở hữu / chi tiết                                                                                                                                                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-01; UC-01/02/08/09    | Đăng ký email, OTP/gửi lại, login, forgot/reset password, refresh/logout, me | Khách dùng các form công khai; API me yêu cầu phiên. OTP 5 phút, tối đa 5 lần kiểm tra; đăng nhập cần active/verified                              | [AuthController](../../backend/src/modules/auth/auth.controller.ts), [AuthService](../../backend/src/modules/auth/auth.service.ts); [07](07-xac-thuc-va-bao-mat.md)                                                                        |
| FR-02; UC-03             | Xem/sửa tên, bio, avatar/banner; đổi mật khẩu, tùy chọn thu hồi phiên khác   | Chỉ chính chủ từ token; không đổi email/username qua PATCH. Form đổi mật khẩu mặc định chọn đăng xuất thiết bị khác                                | [UsersController](../../backend/src/modules/users/http/users.controller.ts), [UsersService](../../backend/src/modules/users/users.service.ts), [Settings](../../frontend/src/features/people/settings.tsx); [02](02-huong-dan-su-dung.md)  |
| FR-03; UC-04             | Search, suggestions, hồ sơ, follower/following, follow/unfollow              | Khách đọc danh mục/hồ sơ công khai của user active/verified; thành viên follow người khác, không tự follow                                         | [UsersService](../../backend/src/modules/users/users.service.ts), [People](../../frontend/src/features/people/index.tsx); [04](04-backend-va-nghiep-vu.md)                                                                                 |
| FR-04; UC-05 — đọc       | Feed cá nhân, explore, search, profile timeline, chi tiết và chuỗi trả lời   | Feed cần phiên; khách đọc public. Reply theo quyền root. Cursor có thể còn sau trang rỗng do lọc quyền                                             | [PostsController](../../backend/src/modules/posts/posts.controller.ts), [PostsService](../../backend/src/modules/posts/posts.service.ts), [Social](../../frontend/src/features/social/index.tsx); [06](06-api-http.md)                     |
| FR-04; UC-05 — ghi       | Bài gốc, reply nhiều tầng, quote, repost, sửa/xóa                            | Thành viên; 2.000 ký tự, 10 media/bài; nguồn quote/repost phải công khai và xem được; chỉ tác giả sửa/xóa; reply không đổi quyền riêng             | [PostsService](../../backend/src/modules/posts/posts.service.ts), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts); [04](04-backend-va-nghiep-vu.md)                                                                 |
| FR-04; UC-05 — tương tác | Thích/lưu/đăng lại và hủy; trang đã thích/đã lưu; API danh sách người thích  | Thành viên tương tác theo quyền. Khách có thể đọc API người thích nếu được xem bài; UI hiện chưa có màn/panel gọi danh sách này                    | [PostsController](../../backend/src/modules/posts/posts.controller.ts), [PostCard](../../frontend/src/features/social/post.tsx), [readPostLikes](../../frontend/src/features/social/requests.ts); [16](16-gioi-han-va-huong-phat-trien.md) |
| FR-05; UC-06             | DIRECT, lịch sử, text/ảnh, retry, unread, mốc đọc, typing                    | Hai thành viên; mở hội thoại kiểm cả hai active/verified. Đọc/gửi/xin chữ ký/typing cần membership; text 2.000 ký tự, 5 ảnh/tin                    | [MessagingService](../../backend/src/modules/messaging/messaging.service.ts), [MessagingController](../../backend/src/modules/messaging/messaging.controller.ts); [09](09-nhan-tin-va-media.md)                                            |
| FR-06; UC-07             | LIKE, REPLY, REPOST, QUOTE, FOLLOW; unread/đánh dấu đã đọc                   | Chỉ người nhận đọc/cập nhật thông báo của mình; bỏ tự thông báo; che preview bài theo quyền hiện tại                                               | [NotificationsService](../../backend/src/modules/notifications/notifications.service.ts), [listener](../../backend/src/modules/notifications/notifications.listener.ts); [08](08-realtime-va-thong-bao.md)                                 |
| FR-07; UC-03/05/06       | Upload avatar/banner, ảnh/video/audio bài viết, ảnh chat                     | Thành viên xin chữ ký và gắn media thuộc mình; chat giới hạn JPEG/PNG/WebP/GIF, 10 MiB/ảnh. Mức xác minh post/profile khác chat; URL CDN công khai | [MediaService](../../backend/src/modules/media/media.service.ts), [MessageMediaService](../../backend/src/modules/messaging/message-media.service.ts); [09](09-nhan-tin-va-media.md)                                                       |

Trải nghiệm chung có tiếng Việt, bố cục responsive, sáng/tối, bản nháp và viewer ảnh chat: [App](../../frontend/src/app/app.tsx), [ThemeToggle](../../frontend/src/shared/ui/theme.tsx), [Thread](../../frontend/src/features/inbox/thread.tsx), [10](10-frontend-va-giao-dien.md). Công cụ vận hành có health, request ID/log, lint/test/build/CI, seed/reconcile/purge; backup, metrics và lịch chạy cần chuẩn bị riêng theo [13](13-trien-khai-va-van-hanh.md).

### Bổ sung chức năng ngày 17/12/2026: xem trước liên kết

Bài viết/tin nhắn chứa HTTP(S) hoặc `www.` có thẻ cho link đầu tiên, cả khi soạn/sửa và khi đọc; các URL trong phần chữ mở được. Thẻ có tiêu đề, mô tả, ảnh và tên website khi metadata khả dụng; lỗi chỉ hiện tên miền và không chặn gửi. Chức năng mở rộng luồng bài viết/nhắn tin hiện có, không tự cấp thêm mã FR/UC cho bản thiết kế lịch sử. Nguồn: [LinkPreview](../../frontend/src/features/links/preview.tsx), [LinksController](../../backend/src/modules/links/links.controller.ts); [chi tiết và tiêu chí kiểm thử](link-previews.md).

## 3. Bất biến nghiệp vụ

- Danh tính thao tác lấy từ token đã kiểm tra session, không lấy userId tùy ý trong body.
- `PUBLIC`: khách/người khác xem khi tác giả đủ điều kiện. `FOLLOWERS`: chủ bài và follower. `PRIVATE`: chủ bài. Reply lấy quyền từ root; tác giả reply không tự vượt quyền root.
- Reply giữ parentId/rootId. Đổi visibility root cập nhật reply. Không hard-delete nút còn con/root reference chỉ vì counter bằng 0.
- Backend xác minh media trước khi gắn. URL CDN công khai không tự trở thành riêng tư vì bài hoặc hội thoại có phân quyền.
- Cùng ý định gửi tin dùng lại `clientMessageId`. Backend tìm theo sender/ID: cùng hội thoại trả tin cũ mà không so lại body/media; khác hội thoại báo xung đột. Frontend giữ ID khi nội dung đã chuẩn hóa và media có thứ tự không đổi; đổi payload tạo ID mới. Không diễn giải đây là cơ chế server từ chối payload khác cùng ID.
- Chỉ thành viên hội thoại được đọc/gửi/xin chữ ký ảnh/phát typing đến đối phương.
- Quan hệ thực tế là căn cứ đối soát counters. replyCount gồm direct reply còn tồn tại, kể cả tombstone cần giữ.

Nguồn bất biến: [PostsService.canView/createPost/updatePost/reconcileCounters](../../backend/src/modules/posts/posts.service.ts), [PostsRepository.deletePostRecord](../../backend/src/modules/posts/posts.repository.ts), [MessagingService.sendMessage/getTypingRecipient](../../backend/src/modules/messaging/messaging.service.ts), [messageDraft](../../frontend/src/features/inbox/model.ts), [unique constraints](../../backend/src/prisma/contract.prisma).

### Quyền xem root và câu trả lời

Bảng áp dụng khi tác giả root active/verified và tài nguyên còn đủ điều kiện trả nội dung; dấu bài đã xóa không khôi phục nội dung cũ. Root là bài gốc của cả chuỗi, khác parent là bài cha trực tiếp.

| Quyền root  | Chủ root | Thành viên theo dõi chủ root | Thành viên khác / chỉ theo dõi tác giả reply | Khách          |
| ----------- | -------- | ---------------------------- | -------------------------------------------- | -------------- |
| `PUBLIC`    | Được xem | Được xem                     | Được xem                                     | Được xem       |
| `FOLLOWERS` | Được xem | Được xem                     | Không được xem                               | Không được xem |
| `PRIVATE`   | Được xem | Không được xem               | Không được xem                               | Không được xem |

Tác giả reply không có ngoại lệ chỉ vì là chủ reply. Khi root đổi quyền, các reply đổi theo; root bị xóa nhưng được giữ để nối chuỗi vẫn bảo vệ quyền của các reply. Điều kiện sửa/xóa xét tác giả bài, điều kiện đọc xét root; hai phép kiểm phục vụ hai thao tác khác nhau. Xem [PostsService.canView/canViewMany](../../backend/src/modules/posts/posts.service.ts) và [test quyền thread](../../backend/src/modules/posts/posts.service.test.ts).

## 4. Yêu cầu chất lượng có dấu vết

| Yêu cầu       | Cơ chế hiện tại                                                      | Giới hạn                                  |
| ------------- | -------------------------------------------------------------------- | ----------------------------------------- |
| Quyền dữ liệu | Guard, session lookup, ownership/membership, root visibility, mapper | Cần regression khi đổi quyền/schema       |
| Nhất quán     | Unique, transaction, SQL increment, row/advisory locks               | Chưa có sự kiện bền vững qua crash        |
| Phục hồi mạng | HTTP replay hữu hạn, refresh single-flight/multi-tab, idempotency    | Cache request không chia sẻ nhiều process |
| Dễ sử dụng    | Loading/empty/error/retry, bàn phím, nhãn, reduced motion            | Chưa chứng nhận WCAG hoặc mọi browser     |
| Bảo trì       | TS strict, lint zero-warning, test theo tầng, CI                     | Gate mặc định không có DB/browser/live    |
| Hiệu năng     | Cursor, indexes, batch lookups                                       | Chưa đo benchmark/SLA/capacity            |

Nguồn cơ chế: [access session](../../backend/src/modules/auth/access-session.service.ts), [repository bài viết](../../backend/src/modules/posts/posts.repository.ts), [API client](../../frontend/src/shared/api/client.ts), [session](../../frontend/src/shared/api/session.ts), [index/schema](05-co-so-du-lieu.md), [quality gates](12-kiem-thu-va-chat-luong.md). Chưa có SLO, benchmark hoặc cam kết độ trễ/số người dùng đồng thời để chuyển các cơ chế này thành chỉ tiêu định lượng.

## 5. Tiêu chí nghiệm thu và mức bằng chứng

Mỗi hàng là điều cần chứng minh khi nghiệm thu sản phẩm; cột nguồn chỉ ra implementation và test đã đọc, **không phải kết quả pass của lượt này**. Chuẩn bị hai tài khoản hoạt động A/B, một người xem C và phiên khách trên môi trường test riêng; thay đổi quan hệ/quyền có kiểm soát theo từng ca.

| Mã / yêu cầu        | Thao tác và kết quả mong đợi                                                                                                                                         | Nguồn đối chiếu / ca kiểm thử có sẵn                                                                                                                                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 / FR-01       | Đăng ký → OTP đúng → tạo phiên; mã sai/hết hạn hoặc vượt lần thử không xác minh. Reset thành công đổi mật khẩu và thu hồi phiên cũ                                   | [AuthService](../../backend/src/modules/auth/auth.service.ts), [auth tests](../../backend/src/modules/auth/auth.service.test.ts)                                                                                                                   |
| AC-02 / FR-01/02    | Phiên bị thu hồi không gọi được API riêng; logout lỗi mạng chưa xóa trạng thái thành công. Login/logout tab khác bỏ UI của danh tính cũ                              | [access tests](../../backend/src/modules/auth/access-session.service.test.ts), [platform checks](../../frontend/checks/platform.test.ts), [people checks](../../frontend/checks/people.test.ts)                                                    |
| AC-03 / FR-03/04    | A tạo root và B reply; C chỉ follow B vẫn không xem được thread FOLLOWERS của A. Đổi root sang PRIVATE chặn B/C; reply không tự đổi visibility                       | [canView/updatePost](../../backend/src/modules/posts/posts.service.ts), [posts service tests](../../backend/src/modules/posts/posts.service.test.ts), [repository tests](../../backend/src/modules/posts/posts.repository.test.ts)                 |
| AC-04 / FR-04       | Xóa nút có con giữ dấu bài đã xóa và liên kết; nội dung/media cũ không còn trong response. Counter phản ánh quan hệ thực tế, gồm reply tombstone còn giữ             | [deletePostRecord](../../backend/src/modules/posts/posts.repository.ts), [posts tests](../../backend/src/modules/posts/posts.service.test.ts), [retention integration](../../backend/src/testing/integration/posts-retention.integration.ts)       |
| AC-05 / FR-03/04    | Follow, thích, lưu và hủy cập nhật đúng quan hệ; không tự follow, không nhân bản cặp quan hệ. Phân trang không lặp item và tiếp tục khi còn cursor                   | [schema](../../backend/src/prisma/contract.prisma), [users tests](../../backend/src/modules/users/users.service.test.ts), [social checks](../../frontend/checks/social.test.ts), [people checks](../../frontend/checks/people.test.ts)             |
| AC-06 / FR-06       | B tương tác bài A tạo thông báo cho A; A tự tương tác không tự nhận. Mất quyền bài che preview nhưng không tự xóa unread; đánh dấu đọc chỉ tác động người nhận       | [listener](../../backend/src/modules/notifications/notifications.listener.ts), [privacy tests](../../backend/src/modules/notifications/notifications.privacy.test.ts), [service](../../backend/src/modules/notifications/notifications.service.ts) |
| AC-07 / FR-05       | Mở DIRECT A/B nhiều lần vẫn cùng hội thoại; C không đọc/gửi được. Mất phản hồi sau commit rồi gửi lại cùng ID trả cùng tin, không phát thêm sự kiện cho tin cũ       | [messaging tests](../../backend/src/modules/messaging/messaging.service.test.ts), [inbox checks](../../frontend/checks/inbox.test.ts)                                                                                                              |
| AC-08 / FR-05/07    | Tin chỉ có ảnh hợp lệ được lưu; 5 ảnh đúng thứ tự được nhận; ảnh thứ 6, quá 10 MiB hoặc không thuộc người gửi bị từ chối. Retry giữ ảnh đã upload trong màn hiện tại | [media verifier tests](../../backend/src/modules/messaging/message-media.service.test.ts), [inbox media checks](../../frontend/checks/inbox-media.test.ts), [media hook](../../frontend/src/features/inbox/use-message-media.ts)                   |
| AC-09 / FR-05       | Chỉ đánh dấu đọc khi tab hiển thị và ở cuối lịch sử đã tải; typing tự hết hạn khoảng 4 giây, không tăng unread. Dừng một stream không tắt stream tab khác            | [Thread](../../frontend/src/features/inbox/thread.tsx), [typing checks](../../frontend/checks/typing.test.ts), [typing transport tests](../../backend/src/modules/messaging/messaging-typing.transport.test.ts)                                    |
| AC-10 / trải nghiệm | Văn bản nháp phục hồi khi storage dùng được; File/media và ID gửi chờ không sống qua reload. Theme, bàn phím và viewer ảnh kiểm tra ở desktop/điện thoại             | [Composer](../../frontend/src/features/social/composer.tsx), [Thread](../../frontend/src/features/inbox/thread.tsx), [viewer](../../frontend/src/features/inbox/message-media.tsx), [browser fixtures](../../frontend/checks/inbox-browser.mjs)    |

Các test DB/browser/cloud có điều kiện riêng; ca cleanup phải chứng minh không xóa ảnh đang được tham chiếu theo [09](09-nhan-tin-va-media.md). Ghi môi trường, revision, ngày, lệnh và số pass/fail/skip khi thực sự chạy; xem [12](12-kiem-thu-va-chat-luong.md). Kết quả lượt plan 1 nằm trong [báo cáo riêng](verification/2026-12-05-plan-01-review.md).

## 6. Nguồn và cập nhật

[README](../../README.md), [AppModule](../../backend/src/app/app.module.ts), [route](../../frontend/src/shared/routing/routes.ts), [schema](../../backend/src/prisma/contract.prisma), [thiết kế nghiệp vụ](../06-phan-tich-thiet-ke-he-thong.md), [truy vết](15-kiem-ke-va-truy-vet.md).

Khi thêm tính năng, đối chiếu UI → controller/DTO → service/repository → schema → test, rồi cập nhật hàng FR và AC tương ứng, [hướng dẫn sử dụng](02-huong-dan-su-dung.md) và [ma trận truy vết](15-kiem-ke-va-truy-vet.md). Chức năng mới chỉ trong kế hoạch ghi vào [16](16-gioi-han-va-huong-phat-trien.md). Chạy kiểm tra liên kết/độ phủ theo [plan 1](plans/2026-12-05-01-tong-quan-va-su-dung.md); không nâng bằng chứng đọc source thành kết quả chạy ứng dụng.
