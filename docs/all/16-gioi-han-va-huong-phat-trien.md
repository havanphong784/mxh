# 16. Giới hạn, khác biệt tài liệu và hướng phát triển

Đối chiếu source **05/12/2026**. Đây là danh mục khoảng trống và hệ quả cần cân nhắc, không phải kết luận đã khai thác lỗi hoặc ứng dụng không dùng được. Các đề xuất chưa được triển khai trừ khi có nguồn hiện trạng tương ứng.

## Giới hạn sản phẩm

| Phạm vi   | Hiện trạng                                              | Phần chưa có                                                                           |
| --------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Tài khoản | Email/password/OTP, profile, đổi password, follow       | Social login/OAuth, đổi email/username qua API, role/admin UI, block/report/moderation |
| Bài viết  | Root/reply/quote/repost, ba quyền, like/bookmark, media | Sửa danh sách media qua PATCH, lịch đăng, recommendation cá nhân hóa bằng mô hình      |
| Nhắn tin  | DIRECT hai thành viên, text/ảnh, unread/typing          | Nhóm, file/video/reaction, sửa/thu hồi tin, read receipt đối phương, E2EE              |
| Tìm kiếm  | ILIKE và truy vấn quan hệ/cursor                        | Search engine, ranking đo lường, chỉ tiêu latency/recall                               |
| Client    | SPA, responsive, theme/draft                            | PWA/offline sync, native mobile, SSR/SEO được cấu hình như Next.js                     |
| Quản trị  | Scripts seed/purge/reconcile                            | Dashboard vận hành, migration/deploy/backup scheduler tự động                          |

Nguồn hiện trạng: [API](06-api-http.md), [UI](10-frontend-va-giao-dien.md), [dữ liệu](05-co-so-du-lieu.md). Không suy ra API từ trường schema: Message.editedAt/deletedAt có sẵn nhưng chưa có controller edit/delete.

## Độ bền và khả năng mở rộng

EventEmitter2, onlineUsers, idempotency và các limiter/typing state nằm trong process. Không có distributed adapter, outbox, durable queue, event replay hay exactly-once delivery. HTTP history/list giúp khôi phục dữ liệu khi reconnect, nhưng không phục hồi mọi hint/notification nếu side effect mất trước persist. Chạy nhiều instance có thể chia cắt room/revocation/idempotency; sticky socket không giải quyết toàn bộ.

Nguồn: [gateway](../../backend/src/modules/gateway/events.gateway.ts), [listener](../../backend/src/modules/notifications/notifications.listener.ts), [idempotency](../../backend/src/common/idempotency/idempotency.service.ts), [typing gateway](../../backend/src/modules/messaging/messaging-typing.gateway.ts). Chưa có load test, số user đồng thời, SLO hoặc capacity measurement để định lượng giới hạn. Khẳng định query có index không chứng minh thời gian O(1).

## Auth, quyền và dữ liệu riêng tư

| Điểm cần nhớ                                                         | Bằng chứng source                                                                     | Hệ quả / việc cần nghiệm thu                                                                                                               |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Socket chỉ kiểm lúc handshake và typing; không có expiry timer chung | [08](08-realtime-va-thong-bao.md), AccessSessionService/gateway                       | Socket chỉ nhận không tự đóng đúng exp; revoke event chỉ chạy trong process. Cần chính sách kiểm lại chủ động nếu yêu cầu thu hồi tức thời |
| TTL refresh JWT cấu hình, session/cookie cứng7 ngày                  | [07](07-xac-thuc-va-bao-mat.md)                                                       | Đổi env TTL không đồng bộ cả ba; cần thống nhất policy và test                                                                             |
| Grace20 giây trả401, không replay credentials mới                    | AuthService                                                                           | Mất phản hồi sau rotation có thể cần token peer hoặc login; thiếu BroadcastChannel/Web Locks có giới hạn fallback                          |
| Optional JWT hạ lỗi về khách                                         | OptionalJwtAuthGuard                                                                  | Dữ liệu public có thể trả như guest; không dùng response public để khẳng định phiên còn hợp lệ                                             |
| Draft text tồn tại sessionStorage sau logout                         | [09](09-nhan-tin-va-media.md), inbox model/data                                       | Key tách user/hội thoại; component state/media bị bỏ nhưng text có thể còn trên tab. Cần xóa chủ động nếu policy yêu cầu                   |
| Ảnh CDN công khai                                                    | [MediaService](../../backend/src/modules/media/media.service.ts), MessageMediaService | Membership API không bảo vệ ai đã có URL. Chuyển sang media riêng cần thiết kế cấp URL/quyền riêng                                         |
| Mức xác minh media khác nhau                                         | [07](07-xac-thuc-va-bao-mat.md)                                                       | Message kiểm metadata/bytes/format cloud; post/profile không có đầy đủ cùng các kiểm tra                                                   |
| Không có CSRF-token middleware/trustProxy cấu hình trong bootstrap   | [index.ts](../../backend/src/index.ts)                                                | Cần kiểm cookie/CORS/topology/IP tại deployment; chưa có pentest để tuyên bố an toàn tuyệt đối                                             |

## Các điểm nhất quán và biên nghiệp vụ

- **Ranh giới module là quy ước:** repository không được export, nhưng PrismaModule global và ORM include không cô lập DB theo module; MessagingRepository còn lookup User trực tiếp. Không khẳng định hiện trạng đã chặn mọi query chéo chỉ từ sơ đồ ownership. Nguồn: [03](03-kien-truc-va-luong-du-lieu.md), [MessagingRepository](../../backend/src/modules/messaging/messaging.repository.ts).
- **Quyền và lỗi sau commit:** check tài khoản/follow/visibility trước ghi không cùng một transaction serializable với mọi thay đổi cạnh tranh. Update reply kiểm author, commit content rồi mới gọi getPostById kiểm quyền root: nếu author đã mất quyền đọc thì có thể nhận403 dù đã sửa. Chat cũng có bước nạp response/unread/push sau commit; không kết luận DB chưa ghi chỉ từ response lỗi. Nguồn: [PostsService.updatePost](../../backend/src/modules/posts/posts.service.ts), [MessagingService.sendMessage](../../backend/src/modules/messaging/messaging.service.ts), [04](04-backend-va-nghiep-vu.md).
- **Nhánh thiếu root không đồng nhất:** canView/canViewMany từ chối khi rootId trỏ nguồn không tồn tại; getReplies chỉ kiểm quyền khi root lookup trả row, không kiểm lại từng reply. Source có nhánh bỏ qua check với dữ liệu thiếu root; lượt tài liệu chưa dựng dữ liệu lỗi để kiểm khả năng đi tới nhánh này. Tombstone detail còn có ngoại lệ trả metadata tối thiểu trước canView. Nguồn: [PostsService](../../backend/src/modules/posts/posts.service.ts), [04](04-backend-va-nghiep-vu.md).
- **Counter DB khác snapshot response:** SQL increment/decrement nguyên tử nhưng fast path like/repost có thể trả count đọc trước +1, không hứa số mới nhất dưới cạnh tranh. Reconcile chia count/update thành batch500 nhưng tải danh sách bài vào RAM và không có một snapshot chung cho toàn lượt. Không suy ra bounded-memory hoặc tính nhất quán tuyệt đối từ kích thước batch. Nguồn: [PostsService](../../backend/src/modules/posts/posts.service.ts), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts).

- **Mã lỗi chung:** [AllExceptionsFilter](../../backend/src/common/filters/all-exceptions.filter.ts) ánh xạ một số HttpException theo path/status. 404 ngoài users có thể thành POST_NOT_FOUND cả ở auth/chat/notification; generic409 có thể thành INTERNAL_SERVER_ERROR. Client nên xét status/message theo hợp đồng [06](06-api-http.md); chuẩn hóa code từng miền là cải tiến riêng.
- **Notification dedup:** findExisting/touch trong listener không có unique tuple tương ứng ở DB. Request/event cạnh tranh có thể tạo trùng; lỗi listener chỉ log. Che preview không xóa bản ghi hoặc unread, cần phân biệt quyền nội dung với số thông báo.
- **Giới hạn form profile:** đăng ký kiểm displayName 2–80, profile patch kiểm 1–50 và bio tối đa250. HTML settings có maxLength100/500 nhưng validation lưu dùng50/250; thuộc tính HTML không phải giới hạn nghiệp vụ cuối cùng. Nguồn: [auth UI](../../frontend/src/features/auth/index.tsx), [settings](../../frontend/src/features/people/settings.tsx), [UpdateProfileDto](../../backend/src/modules/users/dto/update-profile.dto.ts).
- **Danh sách người thích chưa có UI:** backend có `GET /api/v1/posts/:id/likes`, frontend có `readPostLikes` nhưng chưa có component gọi hàm này. Nút chứa số lượt thích trong PostCard thực hiện thích/bỏ thích, không mở danh sách. Không nhầm với `/likes`, là danh sách bài mình đã thích. Nguồn: [controller](../../backend/src/modules/posts/posts.controller.ts), [requests](../../frontend/src/features/social/requests.ts), [PostCard](../../frontend/src/features/social/post.tsx).
- **Nhãn bộ lọc media:** “Có tệp đính kèm” gửi `mediaOnly=true` nhưng truy vấn chỉ chọn `IMAGE`/`VIDEO`, không gồm bài chỉ có `AUDIO`. Cần giữ hướng dẫn đúng phạm vi này hoặc sửa đồng bộ UI/query nếu muốn mở rộng. Nguồn: [SearchForm](../../frontend/src/features/social/index.tsx), [PostsRepository.listExplorePosts](../../backend/src/modules/posts/posts.repository.ts).
- **Bộ chọn quyền khi sửa reply:** EditPost vẫn hiện VisibilityPicker nhưng `editPayload` bỏ visibility với reply; backend cũng từ chối đổi quyền riêng của reply. Người dùng đổi lựa chọn trong form này không đổi được quyền theo root. Nguồn: [EditPost](../../frontend/src/features/social/post.tsx), [editPayload](../../frontend/src/features/social/model.ts), [PostsService.updatePost](../../backend/src/modules/posts/posts.service.ts).
- **Phục hồi frontend có phạm vi riêng:** [createSocketRecovery](../../frontend/src/shared/realtime/socket.ts) đặt trần backoff 30 giây khi refresh ném lỗi, không đặt trần tổng số lần thử; refresh trả null không tự hẹn lại. Đổi route cùng user giữ socket App, còn hook của màn hình dọn listener/request/timer. Shell unread bỏ qua lỗi request; inbox paginator không có cùng chốt cursor lặp như social/people. Không suy mọi request có retry, banner lỗi hoặc bảo vệ cursor giống nhau. Nguồn: [10](10-frontend-va-giao-dien.md), [App](../../frontend/src/app/app.tsx), [usePages](../../frontend/src/features/inbox/use-inbox.ts).
- **Thiết kế và CSS chưa phải nghiệm thu:** layout rộng chỉ áp cho `/messages`, `/notifications` vẫn dùng shell thường; mobile `.gate-story` còn override background khác secondary surface trong design. Appearance dùng fixture và một số viewport/cặp token, không chứng minh mọi route/theme/state hoặc WCAG. Nguồn: [style.css](../../frontend/src/app/style.css), [design](../../design.md), [appearance test](../../frontend/checks/appearance.test.mjs), [10](10-frontend-va-giao-dien.md).
- **Message retry:** cùng sender/clientMessageId và hội thoại trả tin cũ, không so body/media của payload mới. Frontend đổi ID khi đổi payload, nhưng API không bắt buộc fingerprint; client bên ngoài phải giữ ID cho cùng ý định gửi.
- **Đối phương hội thoại:** mở DIRECT kiểm target active/verified; send sau đó kiểm caller/session/membership, không kiểm lại cùng điều kiện hoạt động của peer. Nếu muốn policy khóa nhận/gửi mạnh hơn cần định nghĩa và thêm checks/test.
- **Read/unread:** lastReadAt là server timestamp, không có message watermark hay read receipt đối phương. Query unread hiện không lọc deletedAt; trường này chưa có API xóa nên không nên diễn giải thành hỗ trợ thu hồi. Không có cam kết mốc đọc tăng đơn điệu khi các request cạnh tranh.
- **Seed counters:** [seed.ts](../../backend/src/scripts/seed.ts) đếm reply chưa xóa, còn reconciler hiện đếm tất cả reply trực tiếp còn giữ gồm tombstone. Vì vậy chạy lại seed có thể lệch ý nghĩa replyCount cho fixture đã sửa; không dùng seed như công cụ repair production.
- **Pagination sau lọc quyền:** feed/marked có thể trả items rỗng nhưng nextCursor vẫn có. Marked scan tối đa3 batch; client phải theo cursor, không kết luận hết dữ liệu chỉ bằng độ dài items.

Nguồn sở hữu chi tiết: [04](04-backend-va-nghiep-vu.md), [08](08-realtime-va-thong-bao.md), [09](09-nhan-tin-va-media.md). Các điểm này được đọc từ source; lượt tài liệu không chạy tái hiện concurrency/DB/cloud.

## Xem trước liên kết web — giới hạn ngày 17/12/2026

Chức năng đã có, không còn là hạng mục dự kiến. Mỗi nội dung chỉ dựng một thẻ cho link đầu; không nhúng iframe, không render JavaScript và chưa có oEmbed/fallback theo nhà cung cấp. Backend đọc phần head tối đa 1 MiB rồi dừng, nên body lớn như YouTube không tự làm mất ảnh, nhưng head vượt mức hoặc trang chống bot/đăng nhập vẫn có thể chỉ hiện tên miền. Chỉ giải mã UTF-8 và nhận nội dung identity. Metadata không lưu DB, cache tách theo process và có thể đổi sau khi hết hạn; không có nút refresh riêng. Ảnh do browser tải trực tiếp, có thể bị máy chủ ảnh chặn. [Chi tiết](link-previews.md).

## Vận hành và khả năng quan sát

[Health](../../backend/src/app/app.service.ts) chỉ liveness. Chưa có DB readiness/dependency probes, distributed tracing, metrics/alert/log retention/backup schedule/CD. Dockerfile có nhưng chưa nghiệm thu container trong lượt này; source runtime cần SWC devDependency. Node image22-alpine không pin cùng patch CI.

Purge retention và reconcile catch/log nhưng không đặt exitCode lỗi trong catch; exit0 không đủ chứng minh thành công. Xóa post/profile cloud sau commit không có retry queue bền vững. Cleanup message có reservation/khóa nhưng dry-run mới là ứng viên cloud, chưa loại ảnh đang tham chiếu; --apply mới kiểm reference. Chưa có sweeper orphan cho toàn bộ avatars/banners/posts. Xem [13](13-trien-khai-va-van-hanh.md).

## Khoảng trống của gate kiểm chứng

| Khoảng trống                                             | Nguồn hiện tại                                                                                                       | Điều kiện để khép lại                                                                                                        |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Dataset seed có test nhưng chưa nằm trong default gate   | Backend manifest có `seed:check`, chuỗi `test` không gọi lệnh này                                                    | Chọn đưa vào gate và chạy có log, hoặc giữ bước kiểm tra riêng trong quy trình thay seed                                     |
| Browser inbox độc lập chưa có npm script/CI              | `frontend/checks/inbox-browser.test.mjs` tự mở Vite; frontend manifest chỉ gọi `browser.test.mjs` cho `test:browser` | Quyết định gộp ca vào harness chung hoặc khai báo lệnh riêng; chứng minh không trùng cổng và cleanup khi lỗi                 |
| HTTP black-box có thể skip và không chặn host production | `backend/e2e/backend.contract.test.ts`                                                                               | Môi trường test định danh, log pass/fail/skip, kiểm soát URL đích trước chạy; thiếu credentials không được coi là nghiệm thu |
| Kiểm kê file chưa được checker so tập đường dẫn          | `docs/all/verification/check-documentation.py` chỉ đếm dòng inventory                                                | Sinh lại phụ lục và so tập đường dẫn theo cùng bộ lọc; review vai trò/tài liệu sở hữu thủ công                               |

Xem [12](12-kiem-thu-va-chat-luong.md) cho lệnh và side effect, [15](15-kiem-ke-va-truy-vet.md) cho giới hạn các phép kiểm. Đây là khoảng trống cấu hình hoặc bằng chứng đọc từ source, chưa phải kết quả suite thất bại.

## Khác biệt với tài liệu cũ

| Nội dung cũ                                                   | Cách đọc hiện tại                                                                                                                     |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Sơ đồ Next.js/SSR hoặc OAuth                                  | Frontend hiện React/Vite SPA; auth controller hiện email/password/OTP. Sơ đồ tương lai không chứng minh đã có chức năng               |
| HMAC SHA-1 upload                                             | Source dùng SHA-1 chuỗi tham số theo quy trình ký cloud; không mô tả như HMAC tùy ý. Phân biệt upload signature và response signature |
| Tên bảng PascalCase/snake_case                                | Migration/raw SQL dùng lowerCamelCase bảng, camelCase cột                                                                             |
| CUID tự mang thứ tự thời gian/O(1)                            | Source dùng CUID2 làm ID; query sắp createdAt/id, chưa có benchmark để bảo đảm các khẳng định đó                                      |
| Runbook nói chưa có backend/Dockerfile                        | File hiện tồn tại; đã mô tả cấu trúc thực tại13. Sự tồn tại chưa chứng minh container chạy thành công                                 |
| SMTP ví dụ SendGrid/user không phải email                     | Joi chỉ chấp nhận mailhog/smtp.gmail.com và SMTP_USER email; cần sửa validation nếu chọn provider khác                                |
| Seed dry-run kiểm DB                                          | Code trả thống kê dataset trước kết nối; vẫn cần DATABASE_URL khi import db module                                                    |
| Outbox, retry bền vững, orphan cleaner chung hoặc lịch backup | Chỉ coi là đề xuất, chưa có triển khai/provision tương ứng                                                                            |
| Kết quả test cũ                                               | Chỉ áp dụng ngày/môi trường trong report, không biến thành kết quả05/12/2026                                                          |

Giữ nguyên tài liệu gốc để không mất bối cảnh; bộ docs/all nêu hiện trạng theo source. Nguồn bối cảnh: [01 cũ](../01-architecture.md), [02 cũ](../02-backend-db.md), [05 cũ](../05-runbook-deploy.md), [README backend](../../backend/README.md). Tra [17](17-lich-su-thiet-ke-va-quyet-dinh.md) trước sử dụng quyết định lịch sử.

## Lộ trình đề nghị có tiêu chí nghiệm thu

| Ưu tiên                  | Công việc                                                           | Tiêu chí hoàn tất đề nghị                                                                                          |
| ------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1 — tính nhất quán       | Đồng bộ TTL; error code theo miền; seed counter; exitCode scripts   | Unit + DB regression phù hợp, không đổi quyền/contract ngoài quyết định đã chốt; docs cập nhật                     |
| 1 — vận hành cơ bản      | Readiness, container smoke, restore drill, log/request ID và owner  | Chứng minh DB mất kết nối không nhận traffic mới; restore DB riêng và smoke nghiệp vụ; log có thể tìm theo request |
| 2 — bảo đảm nhận sự kiện | Outbox/retry/unique notification; recovery client                   | Test crash giữa commit/publish, retry không trùng và reconnect khôi phục đúng; ghi delivery semantics rõ           |
| 2 — session/media policy | Socket expiry/revoke; draft cleanup; CDN private nếu cần            | Tiêu chí privacy do chủ sản phẩm chọn, test hai user/nhiều tab/mất mạng và URL ngoài phiên                         |
| 3 — scale                | Adapter room/revocation, shared throttle/idempotency, nhiều replica | Integration ít nhất2 process, không mất revoke/hint theo semantics; load measurement trên môi trường định danh     |
| 3 — chất lượng           | DB/browser/live vào gate phù hợp, accessibility/performance         | Artifact/log có môi trường, không dùng fixtures để tuyên bố dịch vụ thật, ghi số skip và ngân sách đo              |
| Theo nhu cầu sản phẩm    | Moderation/block/report, nhóm chat, search nâng cao                 | Spec quyền/vòng đời dữ liệu và tiêu chí nghiệm thu trước mở rộng schema/API/UI                                     |

Đây là đề nghị kỹ thuật, chưa có deadline, ngân sách hay cam kết thực hiện. Khi một điểm được giải quyết, cập nhật source/test, tài liệu sở hữu và bảng này với bằng chứng mới; không xóa giới hạn chỉ vì có plan.
