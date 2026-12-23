# 10. Frontend, trạng thái và thiết kế giao diện

Bản kiểm kê ban đầu được lập ngày **05/12/2026**. Phần giao diện được đối chiếu lại ngày **14/12/2026** và cập nhật bổ sung ngày **19–20/12/2026** theo các thay đổi frontend/repost deduplication, thư viện `motion` (`LazyMotion` + `MotionConfig`), tối ưu hiệu năng (`pointer-aura` GPU transform, `content-visibility: auto`, tách chunk vendor, giảm `backdrop-filter` mobile). Ứng dụng React và TypeScript chạy trên Vite. Mỗi nhóm màn hình khai báo kiểu dữ liệu nhận từ API. Máy chủ xác định quyền truy cập và kết quả lưu. Xem [hướng dẫn chạy](../../frontend/README.md) và [bố cục theo kích thước màn hình](../../design.md).

## 1. Điểm khởi tạo và cấu trúc mã nguồn

| File / vùng                                                      | Trách nhiệm                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| index.html, main.tsx                                             | HTML tiếng Việt, theme trước render, QueryClientProvider, LazyMotion/MotionConfig, BrowserRouter                                                                                                     |
| app/app.tsx, shell.tsx, use-*.ts                                 | Shell, điều hướng React Router, phiên, lazy Social/People/Messages/Notifications, socket, pointer effects và title                                                                                   |
| shared/routing/routes.ts                                         | Phân loại route/quyền trang, alias, safeReturn                                                                                                                                                       |
| shared/api/                                                      | Fetch REST, token RAM, cookie refresh, multi-tab, chống replay phiên cũ                                                                                                                              |
| shared/realtime/socket.ts                                        | Phục hồi socket với backoff và typing bridge                                                                                                                                                         |
| shared/lib/, shared/stores/, shared/ui/                          | QueryClient, realtime bus, errors, feedback sound, pointer effects, motion presets (`motion.ts`); 4 Zustand store (`auth`, `inbox`, `theme`, `sound`); component shadcn và UI chung (`RollingCount`) |
| features/social/model.ts, requests.ts                            | Contract bài, route con, pagination, khử trùng repost (`canonicalPostKey`), layout/duration media, mutation journal, idempotency intent                                                              |
| features/social/index.tsx, composer.tsx, post.tsx, ui.tsx        | Feed/search/detail/thread, soạn/upload/xem trước/sắp xếp media, lưới media/lightbox, edit/delete/toggle                                                                                              |
| features/search/ui.tsx, search.css                               | Thành phần tìm kiếm dùng chung cho `/explore`, `/search` và `/people`                                                                                                                                |
| features/people/contracts.ts, shared.tsx                         | API profile/follow/settings (`Profile.createdAt`) và resource lifecycle                                                                                                                              |
| features/people/index.tsx, settings.tsx                          | Directory/profile (tab dạng pill, ngày tham gia, sao chép link)/connections, profile/password forms                                                                                                  |
| features/inbox/data.ts, model.ts, use-inbox.ts                   | Contract và request, merge/pagination, revisions theo event                                                                                                                                          |
| features/inbox/thread.tsx, compose.tsx                           | Lịch sử hội thoại, gửi và chọn người nhận dùng chung                                                                                                                                                 |
| features/inbox/messages/index.tsx, messages.css                  | Trang danh sách hội thoại và khung chat tách riêng (`/messages`, `/messages/:id`)                                                                                                                    |
| features/inbox/notifications/index.tsx, notifications.css        | Trang trung tâm thông báo tách riêng (`/notifications`)                                                                                                                                              |
| features/inbox/media.ts, message-media.tsx, use-message-media.ts | Chọn/upload/progress/retry/viewer ảnh                                                                                                                                                                |
| features/inbox/typing.ts, use-typing.ts                          | Sender heartbeat, receiver stream/TTL, React lifecycle                                                                                                                                               |
| shared/ui/infinite-scroll.tsx                                    | IntersectionObserver sentinel, rootMargin mặc định 320px phía dưới                                                                                                                                   |
| shared/ui/icons.tsx, brand.tsx, theme.tsx                        | Hệ SVG icon, UI chung, `ThemeToggle` và `SoundToggle`                                                                                                                                                |

Các file còn lại được truy vết trong [kiểm kê](reference/files.md).

## 2. Đường dẫn và quyền truy cập

| URL chuẩn                                                         | Nhóm    | Riêng tư | Nội dung                                         |
| ----------------------------------------------------------------- | ------- | -------- | ------------------------------------------------ |
| /login, /register, /verify-otp, /forgot-password, /reset-password | auth    | Không    | Form tài khoản                                   |
| /                                                                 | social  | Có       | Feed                                             |
| /explore                                                          | social  | Không    | Khám phá, mediaOnly                              |
| /search?q=...                                                     | social  | Không    | Tìm bài, mediaOnly                               |
| /bookmarks, /likes                                                | social  | Có       | Các quan hệ cá nhân                              |
| /compose                                                          | social  | Có       | Bài mới; parentId hoặc quotedPostId theo query   |
| /posts/{id}                                                       | social  | Không    | Detail/thread, quyền dữ liệu vẫn do API          |
| /people?q=...                                                     | people  | Không    | Tìm và gợi ý thành viên                          |
| /profile/{username}                                               | people  | Không    | Hồ sơ và timeline                                |
| /profile/{username}/followers, /following                         | people  | Không    | Danh sách quan hệ                                |
| /settings                                                         | people  | Có       | Profile/password                                 |
| /notifications                                                    | inbox   | Có       | Notification center                              |
| /messages, /messages/{id}                                         | inbox   | Có       | Danh sách/direct thread; ?to={userId} mở compose |
| URL không khớp                                                    | missing | Không    | Không tìm thấy trang                             |

Alias: /liked → /likes; /settings/security → /settings; /home và /feed → /; /post/{id} → /posts/{id}; /{username} và hậu tố followers/following → /profile/{username} tương ứng. Alias chuẩn hóa nội bộ, không nhất thiết trả HTTP redirect từ static host. Query được giữ khi hợp lệ.

safeReturn chỉ cho đường dẫn nội bộ phù hợp, loại //, backslash, khoảng trắng/control và trang auth/missing. UI private route chỉ là trải nghiệm; API guard vẫn bắt buộc. Alias `/{username}` chỉ nhận `[a-zA-Z0-9_]{3,30}`; `/profile/{username}` có resolver riêng. `/messages?new=1` mở màn hình chọn người nhận dù chưa có `to`.

Điều hướng trong [useNavigation](../../frontend/src/app/use-navigation.ts) dùng React Router `BrowserRouter` (`useLocation`/`useNavigate`) kết hợp chặn click liên kết cùng origin; click có modifier, download, target khác `_self`, fragment và liên kết ngoài vẫn dùng hành vi trình duyệt. Resolver trả path chuẩn để chọn màn hình; không khai báo `<Routes>`. `Suspense` hiển thị trạng thái chờ khi nạp các feature lazy (`Social`, `People`, `MessagesPage`, `NotificationsPage`). `document.title` cập nhật theo nhóm/trang, không lấy toàn bộ tiêu đề bài hoặc tên profile.

```mermaid
flowchart LR
  HTML["index.html: theme và root"] --> Main["main.tsx: QueryClientProvider, BrowserRouter, style.css"]
  Main --> App["App: phiên, pointer effects và điều hướng"]
  App --> Route["resolveRoute / safeReturn"]
  Route --> Auth["Auth: form tài khoản"]
  Route --> Shell["Shell: glass sidebar, search, theme/sound, unread"]
  Shell --> Social["lazy Social (+ search/ui)"]
  Shell --> People["lazy People (+ search/ui)"]
  Shell --> Messages["lazy MessagesPage (+ inbox)"]
  Shell --> Notifications["lazy NotificationsPage (+ inbox)"]
  App --> Socket["Socket.IO → mxh:realtime"]
```

### Bản đồ tính năng và bên gọi

| Miền                                   | Component/hook/model                                                                                                                                                                                                                      | Trách nhiệm và nguồn dữ liệu                                                                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tài khoản                              | [Auth](../../frontend/src/features/auth/index.tsx), [session types](../../frontend/src/shared/api/session.ts)                                                                                                                             | Năm form auth, `onLogin` đưa access token và user vào shell; hợp đồng tại [07](07-xac-thuc-va-bao-mat.md)                                              |
| Feed/khám phá/tìm kiếm/đã lưu/đã thích | [Social, PostListing, PageRows](../../frontend/src/features/social/index.tsx), [resolveSocial](../../frontend/src/features/social/model.ts), [usePostPages](../../frontend/src/features/social/requests.ts)                               | Route chọn endpoint `/posts…`, query/cursor và chế độ auth; danh sách key theo endpoint/viewer                                                         |
| Detail/thread/timeline                 | [Thread, UserTimeline](../../frontend/src/features/social/index.tsx), [PostCard](../../frontend/src/features/social/post.tsx)                                                                                                             | Bài gốc, ancestor/reply, tab bài/trả lời trên profile; phân biệt bài active/tombstone/unavailable                                                      |
| Soạn và tương tác                      | [Composer](../../frontend/src/features/social/composer.tsx), [PostCard](../../frontend/src/features/social/post.tsx)                                                                                                                      | Tạo/reply/quote, edit/delete, like/bookmark/repost; request qua `api`, upload trực tiếp cloud sau lấy chữ ký                                           |
| Thành viên và quan hệ                  | [People](../../frontend/src/features/people/index.tsx), [createPeopleClient](../../frontend/src/features/people/contracts.ts), [useResource](../../frontend/src/features/people/shared.tsx)                                               | Directory/search/suggestions, profile và followers/following; follow dùng user ID, đổi follow tăng revision timeline                                   |
| Cài đặt                                | [Settings](../../frontend/src/features/people/settings.tsx), [profilePatch](../../frontend/src/features/people/contracts.ts)                                                                                                              | `/users/me`, ảnh avatar/banner, đổi mật khẩu, logout; cập nhật user hiển thị trong shell sau lưu                                                       |
| Hộp thư                                | [MessagesPage](../../frontend/src/features/inbox/messages/index.tsx), [Compose](../../frontend/src/features/inbox/compose.tsx), [Thread](../../frontend/src/features/inbox/thread.tsx), [data](../../frontend/src/features/inbox/data.ts) | Chọn đối phương/mở DIRECT, conversation list/detail/history, gửi và đánh dấu đọc; collection server `data/hasMore/nextCursor` đổi thành `items/cursor` |
| Thông báo                              | [NotificationsPage](../../frontend/src/features/inbox/notifications/index.tsx), [useInboxRevisions](../../frontend/src/features/inbox/use-inbox.ts)                                                                                       | Phân trang, đọc từng mục/tất cả, nạp lại theo event; hợp đồng tại [08](08-realtime-va-thong-bao.md)                                                    |
| Media/typing                           | [useMessageMedia](../../frontend/src/features/inbox/use-message-media.ts), [MessageMedia](../../frontend/src/features/inbox/message-media.tsx), [useTyping](../../frontend/src/features/inbox/use-typing.ts)                              | Preview/upload/retry/viewer ảnh và trạng thái đang nhập; hợp đồng tại [09](09-nhan-tin-va-media.md)                                                    |

Không suy chức năng từ CSS hoặc helper chưa có caller: `readPostLikes` có trong requests nhưng chưa có component mở danh sách người thích. `/likes` là bài mình đã thích. Bộ lọc `mediaOnly` chọn bài có IMAGE/VIDEO; bộ chọn visibility khi sửa reply không làm thay đổi quyền root. Các khác biệt này được ghi tại [16](16-gioi-han-va-huong-phat-trien.md).

## 3. Phiên, request và dữ liệu bất đồng bộ

App khởi động refresh, sau đó auth/me; phase loading/ready/error tách lỗi mạng khỏi khách chưa login. authEpoch ngăn callback phiên cũ ghi lại user. Shell key theo user khiến component riêng tư được dựng lại khi danh tính thay đổi.

[API client](../../frontend/src/shared/api/client.ts) ghép `VITE_API_ORIGIN` (mặc định chuỗi rỗng) với `/api/v1`, dùng Fetch, `credentials: "include"`, JSON body và Bearer khi `auth=true` có token. `auth=false` bỏ Bearer và nhánh refresh tự động nhưng vẫn gửi cookie. `ApiError` giữ status/message/code/errors/requestId; 204 trả `undefined`, JSON thành công không hợp lệ thành lỗi 502. Kiểu generic TypeScript không phải validation response lúc runtime.

Client giữ access trong RAM, gộp refresh bằng `flight`; BroadcastChannel `mxh-auth` hỏi token peer trước khi xoay cookie, Web Locks `mxh-auth-refresh` tuần tự hóa rotation giữa tab khi có hỗ trợ. Chỉ request có token ban đầu, `auth=true` và nhận 401 mới vào nhánh refresh/replay tự động; replay tối đa một lần và giữ `Idempotency-Key`. 401 lần hai làm hết phiên; refresh 401/403 đưa về khách, lỗi mạng được giữ như lỗi kết nối. Generation ngăn response/replay phiên cũ ghi lại dữ liệu dưới user mới. Không dùng localStorage để chứa access token. Chi tiết ở [07](07-xac-thuc-va-bao-mat.md).

### Loading, lỗi, hủy và phân trang

| Vùng                     | Trạng thái và cơ chế chống response cũ                                                        | Phục hồi / giới hạn                                                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Bootstrap App            | `loading/ready/error`, `active` + `authEpoch`, abort `/auth/me` khi cleanup                   | Private page lỗi có “Thử lại” và lối xem public; refresh dùng promise chung, không bị hủy theo từng component                      |
| Shell unread             | Nạp khi đổi pathname/connect; `live` + ticket riêng mail/bell bỏ response đến trễ             | Event unread-count tăng version rồi gán số; request lỗi được bỏ qua, không phải mọi lỗi đều có banner                              |
| Social `useQuery`        | loading/data/error, controller theo endpoint/auth/retry                                       | Reload tăng retry; signal chặn cập nhật sau cleanup                                                                                |
| Social `usePostPages`    | `loading/ready/more/error/more-error`, một request đang chạy; caller key theo endpoint/viewer | Bỏ trùng theo `canonicalPostKey` (repost và bài gốc), dừng khi cursor mới bằng cursor vừa gửi; có nút thử lại/tải thêm và sentinel |
| People `useResource`     | value/error/attempt; caller key màn hình theo dữ liệu                                         | Retry xóa value/error, nạp lại; abort và bỏ cập nhật khi unmount                                                                   |
| Inbox `usePages`         | `busy/failure` phân biệt `refresh` với `more`, giữ depth và controller hiện hành              | `readWindow` đọc lại số trang đã tải từ head mới, trả cursor đuôi mới; merge theo ID, history prepend                              |
| Inbox `useWrite` / media | Mỗi hook chỉ một write, controller cleanup; media có controller từng tệp và cờ mounted        | Bỏ callback sau abort; tháo preview bằng `URL.revokeObjectURL`; hủy client không chứng minh server chưa commit                     |

Nguồn: [App/Shell](../../frontend/src/app/app.tsx), [social requests](../../frontend/src/features/social/requests.ts), [people shared](../../frontend/src/features/people/shared.tsx), [inbox hooks](../../frontend/src/features/inbox/use-inbox.ts), [readWindow/mergeById](../../frontend/src/features/inbox/model.ts). Journal mutation áp lên response social tải chậm để không ghi đè trạng thái vừa sửa; `inserted` giữ bài mới trước response reload. Cơ chế dừng cursor lặp của social/people không phải bảo đảm chung cho mọi paginator: inbox `usePages.more` nhận lại cursor từ response mà không so cursor cũ.

[InfiniteScrollSentinel](../../frontend/src/shared/ui/infinite-scroll.tsx) dùng IntersectionObserver, mặc định `rootMargin="0px 0px 320px 0px"`, disconnect observer khi cleanup; thiếu API này thì sentinel không tự tải, các nút tải thêm vẫn là lối thao tác. Không có cache truy vấn toàn cục bền vững hoặc đồng bộ offline đầy đủ.

### Socket và invalidation

App tạo socket theo `user.id`, đọc token RAM trong callback handshake và chuyển sự kiện thành `CustomEvent("mxh:realtime")`. Đổi route cùng user không tạo socket mới; component/hook theo route tự bỏ listener/timer/request. Đổi user hoặc logout làm cleanup typing bridge, recovery timer, socket listeners và disconnect; shell key theo danh tính bỏ state riêng của user trước.

`createSocketRecovery` tránh refresh song song và không can thiệp khi Socket.IO đang active/connected. Khi refresh ném lỗi, backoff 1, 2, 4… giây, trần 30 giây; **không giới hạn tổng số lần thử**. Refresh trả null không tự đặt timer thử lại. `dispose` hủy timer và ngăn promise đang chờ gọi connect sau cleanup. Đây là phục hồi client, không phải durable event replay.

| Sự kiện                                          | Bên nhận và tác động                                                                                        |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `feed:new-post`                                  | Feed home hiện “Xem bài viết mới”; chỉ reload khi người dùng bấm, giữ version nếu có hint mới trong lúc tải |
| `connect`                                        | Shell đọc lại unread; inbox invalidate counts/messages/thread/notifications                                 |
| `conversation:new-message`                       | Inbox invalidate counts/list; thread chỉ reload nếu conversationId trùng thread đang mở                     |
| `conversation:read`, `conversation:unread-count` | Invalidate theo `realtimeImpact`; shell nhận count trực tiếp từ unread event                                |
| `notification:new`, `notification:unread-count`  | Inbox invalidate notifications/counts; shell nhận count từ unread event                                     |
| `conversation:typing`, `disconnect`              | Hook typing xử lý stream/TTL hoặc xóa trạng thái; typing không reload history/unread                        |

`useInboxRevisions` gộp impact trong cửa sổ 120ms, không thay thế state bằng payload message. Nguồn: [realtime](../../frontend/src/shared/realtime/socket.ts), [feed](../../frontend/src/features/social/index.tsx), [realtimeImpact](../../frontend/src/features/inbox/model.ts), [useInboxRevisions](../../frontend/src/features/inbox/use-inbox.ts), [typing hook](../../frontend/src/features/inbox/use-typing.ts).

## 4. Mutation, upload và bản nháp

Social model phân biệt active/tombstone/unavailable; UI phải narrow trước đọc content/author/counters. Repost tác động nguồn gốc. Edit merge content/visibility/editedAt, delete có thể giữ tombstone trong thread, đổi nguồn thành non-public che quote/repost đã load. Các toggle trong `PostCard` chờ API thành công rồi phát `PostChange`; không phải mọi mutation đều optimistic trước response hoặc có rollback. Follow cũng cập nhật sau `setFollowing` thành công.

Composer tạo idempotency intent từ JSON body: payload giống dùng lại key, thay payload tạo key mới. Upload lần lượt, cache metadata tệp thành công trong ref; gửi chỉ sau khi đủ tệp. Draft văn bản key gồm user và placement, lưu sessionStorage; binary file không lưu qua reload. Profile patch chỉ gửi trường thay đổi và cặp URL/publicId.

Message draft so sánh body đã trim và JSON của **toàn bộ mảng metadata media theo thứ tự** (`publicId`, `version`, `signature`); cùng payload giữ `clientMessageId`, đổi caption/metadata/thứ tự tạo ý định mới. Media upload có progress/hủy, giữ tệp upload thành công cho retry và không gửi partial message khi ảnh lỗi. `Thread` chỉ merge tin trả về sau gửi thành công rồi reload history; lỗi gửi giữ draft/media trong component hiện tại.

| Dữ liệu                                                                     | Nơi lưu / vòng đời                                                                             |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Access token, refresh flight, mutation journal, intent key, metadata upload | RAM; không hứa khôi phục sau reload                                                            |
| Post text                                                                   | `mxh:draft:post:{userId}:{new hoặc reply:ID hoặc quote:ID}` trong sessionStorage               |
| Message text                                                                | `mxh:draft:message:{userId}:{conversationId}` trong sessionStorage                             |
| File/preview ảnh                                                            | Component/ref và object URL; ảnh không phục hồi sau reload, cleanup thu hồi preview/hủy upload |
| Theme explicit                                                              | `mxh:theme` trong localStorage; storage bị chặn thì giữ lựa chọn cho lượt truy cập hiện tại    |
| Âm thanh hiệu ứng                                                           | `mxh:sound` trong localStorage (`on`/`off`, mặc định bật); đồng bộ tab qua sự kiện `storage`   |

Key draft tách tài khoản/ngữ cảnh nhưng logout không quét xóa toàn bộ text trong sessionStorage. Tránh hiểu việc dựng lại shell là xóa storage. Nguồn: [Composer](../../frontend/src/features/social/composer.tsx), [PostCard](../../frontend/src/features/social/post.tsx), [people](../../frontend/src/features/people/index.tsx), [messageDraft](../../frontend/src/features/inbox/model.ts), [Thread](../../frontend/src/features/inbox/thread.tsx), [useMessageMedia](../../frontend/src/features/inbox/use-message-media.ts). Xem [09](09-nhan-tin-va-media.md) cho giới hạn media và ranh giới server xác minh; giới hạn privacy tại [16](16-gioi-han-va-huong-phat-trien.md).

### Thẻ liên kết dùng chung — bổ sung 17/12/2026

[links/model.ts](../../frontend/src/features/links/model.ts) tách URL/dấu câu, chuẩn hóa `www.` và chọn link đầu. [links/preview.tsx](../../frontend/src/features/links/preview.tsx) cung cấp LinkedText/LinkPreview cho PostCard, bài quote, Composer, EditPost và Thread. [preview.css](../../frontend/src/features/links/preview.css) dùng token giao diện hiện có, có kích thước riêng cho bong bóng chat.

Component chờ 450 ms, chỉ tải khi gần viewport qua IntersectionObserver (đệm 200 px), dùng Promise cache tối đa 200 mục/1 phút. Cleanup bỏ timer và kết quả cũ; request đã bắt đầu có thể tiếp tục để dùng chung. API lỗi hoặc preview null hiện tên miền; ảnh lỗi được ẩn. Thẻ giữ href URL gốc, mở tab mới với `noopener noreferrer`; ảnh dùng `referrerPolicy="no-referrer"`. Thread theo dõi thay đổi chiều cao để giữ cuối hội thoại khi người đọc đang ở cuối. [Luồng đầy đủ](link-previews.md).

## 5. Màu sắc, chữ và bố cục

[Trang HTML](../../frontend/index.html) đọc `mxh:theme` trước khi React hiển thị nội dung. Nếu người dùng chưa chọn sáng hoặc tối, trang theo thiết bị. [ThemeToggle](../../frontend/src/shared/ui/theme.tsx) dùng [theme.store.ts](../../frontend/src/shared/stores/theme.store.ts) lưu lựa chọn trong `localStorage`; khi một thẻ khác thay đổi giá trị, store đồng bộ lại màu nền trang và màu thanh trình duyệt. Cạnh đó là `SoundToggle` điều khiển [sound.store.ts](../../frontend/src/shared/stores/sound.store.ts) và Web Audio [feedback.ts](../../frontend/src/shared/lib/feedback.ts). Nếu trình duyệt chặn lưu trữ, hai nút vẫn hoạt động trong trang đang mở.

[main.tsx](../../frontend/src/main.tsx) nạp [style.css](../../frontend/src/app/style.css). Tệp này dùng các biến trong [tokens.css](../../frontend/src/shared/styles/tokens.css) (bảng màu Coral Ember, wallpaper SVG tại `public/backgrounds/`, hiệu ứng con trỏ trong [pointer-effects.ts](../../frontend/src/shared/lib/pointer-effects.ts)) và quy tắc chung ở [base.css](../../frontend/src/shared/styles/base.css). Mỗi nhóm màn hình nạp thêm CSS riêng (`messages.css`, `notifications.css`, `search.css`, `social.css`, `people.css`). Tailwind CSS v4 được nạp không kèm preflight để giữ quy tắc của từng stylesheet. Khi kiểm tra một thành phần, xem giá trị cuối cùng trên trình duyệt vì quy tắc ở từng màn hình có thể thay đổi kích thước và viền lấy nét.

Phông Noto Sans có ba độ đậm 400, 500 và 600, được phục vụ từ [thư mục phông chữ](../../frontend/public/fonts/) theo [giấy phép OFL](../../frontend/public/fonts/OFL.txt). Trang tải trước bản 500. Nội dung bài viết dùng cỡ 16 px với chiều cao dòng 1,65. Tiêu đề trang thường dùng 24 px, tiêu đề biểu mẫu xác thực dùng 32 px. Xem [bảng màu sáng và tối](../../design.md) và [ảnh chụp các màn hình](../03-frontend-ui.md).

| Vùng giao diện                                                      | Điều kiện     | Thay đổi                                                                                                    |
| ------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------- |
| [Khung trang](../../frontend/src/app/app.tsx)                       | Từ 1.180 px   | Trong khung tối đa 1.344 px, thanh bên chiếm 232 px, cột gợi ý chiếm 296 px và nội dung dùng phần còn lại.  |
| Trang chính                                                         | 961–1.179 px  | Ẩn gợi ý, đưa ô tìm kiếm lên trên nội dung.                                                                 |
| Thanh điều hướng                                                    | 731–960 px    | Thu thanh bên còn 76 px. Biểu tượng vẫn có nhãn dành cho trình đọc màn hình.                                |
| Thanh điều hướng                                                    | Tối đa 730 px | Chuyển xuống đáy, gom thao tác phụ vào mục Thêm và chừa vùng an toàn cho thiết bị.                          |
| [Tin nhắn](../../frontend/src/features/inbox/messages/messages.css) | Tối đa 58 rem | Mở hội thoại thì ẩn danh sách. Khi chiều rộng từ 520 px trở xuống, thu gọn khoảng đệm và bố cục khung chat. |
| [Bài viết](../../frontend/src/features/social/social.css)           | Tối đa 520 px | Giảm khoảng đệm và thu nhỏ tiêu đề còn 22 px.                                                               |
| [Hồ sơ](../../frontend/src/features/people/people.css)              | Tối đa 480 px | Xếp bộ chọn ảnh đại diện và ảnh bìa thành một cột.                                                          |

Trang `/messages` dùng khung rộng dành cho hộp thư, kể cả khi mở một hội thoại cụ thể. Trang `/notifications` vẫn dùng khung thông thường. Khi kiểm tra màn hình trung bình, cần thử riêng ngưỡng đổi bố cục hộp thư và ngưỡng đổi thanh điều hướng.

## 6. Khả năng tiếp cận và kiểm thử

Dùng phím Tab để kiểm tra liên kết bỏ qua điều hướng, viền lấy nét, nhãn biểu mẫu và các nút chỉ có biểu tượng. Trong trình xem ảnh tin nhắn, phím mũi tên chuyển ảnh, Escape đóng hộp thoại và trả tiêu điểm về nút đã mở. Kiểm tra thông báo tải, trạng thái trống và nút thử lại khi mất kết nối. Một số lỗi tải số lượng chưa đọc được xử lý riêng trong khung trang như mô tả ở mục 3.

Ngày 14/12/2026, 66 kiểm thử frontend và các bộ `test:browser`, `test:appearance`, `test:live` đều đạt trên bản giao diện khôi phục. Kịch bản hai tài khoản dùng PostgreSQL cục bộ với dữ liệu mẫu. Lần chạy này không gửi ảnh lên Cloudinary thật.

| Lệnh / nguồn                                                                                                                                                                                                                                                                | Phạm vi bằng chứng nếu chạy đạt                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test -w frontend` — [platform](../../frontend/checks/platform.test.ts), [social](../../frontend/checks/social.test.ts), [people](../../frontend/checks/people.test.ts)                                                                                                 | Route/alias, generation/refresh/peer coordination, model merge/payload/idempotency, profile/follow/upload contracts với transport test                                                             |
| Cùng unit command — [inbox](../../frontend/checks/inbox.test.ts), [media](../../frontend/checks/inbox-media.test.ts), [typing](../../frontend/checks/typing.test.ts), [realtime](../../frontend/checks/realtime.test.ts)                                                    | Pagination/reload window, ordered media intent, typing heartbeat/TTL/multi-stream và recovery/dispose; không render toàn bộ UI                                                                     |
| `npm run test:browser -w frontend` — [browser](../../frontend/checks/browser.test.mjs), [auth helper](../../frontend/checks/auth-browser.mjs), [inbox helper](../../frontend/checks/inbox-browser.mjs), [inbox browser tests](../../frontend/checks/inbox-browser.test.mjs) | Chromium với REST/socket/cloud fixtures; navigation/session/race, forms, inbox/media/retry/viewer/typing theo kịch bản; không chứng minh cloud thật                                                |
| `npm run test:appearance -w frontend` — [appearance](../../frontend/checks/appearance.test.mjs)                                                                                                                                                                             | Fixture feed, font glyph tiếng Việt qua CDP, icon toggle, theme persistence/cross-tab/system, focus/reduced motion; viewport 1920/1440/960/390/320 theo kịch bản, heading people/messages 1440/390 |
| `npm run test:live -w frontend` — [live](../../frontend/checks/live.test.mjs)                                                                                                                                                                                               | Hai tài khoản trên máy chủ cục bộ có ghi dữ liệu. Xem [cách bật kiểm thử ảnh](../../frontend/README.md).                                                                                           |

Bộ `test:appearance` kiểm tra năm cặp màu chữ và nền theo ngưỡng tương phản 4,5. Kết quả chỉ bao phủ các cặp màu và trạng thái đã thử. Khi đánh giá khả năng tiếp cận, cần kiểm tra thêm nội dung ảnh, vì nhãn theo thứ tự như “Ảnh 1” chưa mô tả nội dung. Xem [phạm vi kiểm thử](12-kiem-thu-va-chat-luong.md) và [các giới hạn](16-gioi-han-va-huong-phat-trien.md).

## 7. Nguồn và cập nhật

[Routes](../../frontend/src/shared/routing/routes.ts), [App](../../frontend/src/app/app.tsx), [social model](../../frontend/src/features/social/model.ts), [requests](../../frontend/src/features/social/requests.ts), [people contracts](../../frontend/src/features/people/contracts.ts), [inbox hooks](../../frontend/src/features/inbox/use-inbox.ts), [tokens](../../frontend/src/shared/styles/tokens.css), [theme](../../frontend/src/shared/ui/theme.tsx), [design](../../design.md), [frontend README](../../frontend/README.md).

Khi đổi API, cập nhật contract, caller và tests cùng lượt. Khi đổi layout/theme, kiểm đủ sáng/tối, các breakpoint, focus/bàn phím và reduced-motion; không suy visual equivalence từ TypeScript/lint. Khi đổi route/session/realtime, so lại alias/private/next, cleanup theo user và route, response đến trễ và bảng event. Chạy `python3 docs/all/verification/check-documentation.py` để kiểm cấu trúc/liên kết; chọn unit/browser/appearance riêng theo phạm vi thay đổi ứng dụng và ghi rõ môi trường/kết quả mới. Xem [báo cáo plan 6](verification/2026-12-05-plan-06-review.md) cho các phép kiểm đã chạy và giới hạn lượt tài liệu này.
