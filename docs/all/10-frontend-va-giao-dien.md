# 10. Frontend, trạng thái và thiết kế giao diện

Đối chiếu nền tảng **05/12/2026**; cập nhật entry, theme, bố cục và cá nhân hóa theo source ngày **10/12/2026**. React SPA + TypeScript + Vite; frontend không import backend source và không dùng Next.js router, TanStack Query, Zustand hay Axios. Request/response được định nghĩa cục bộ, backend là nguồn sự thật.

## 1. Entry và cấu trúc

| File / vùng                                             | Trách nhiệm                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| index.html, main.tsx                                    | HTML tiếng Việt, theme trước render, mount React và style                 |
| app.tsx                                                 | Shell, History API, phiên, lazy Social/People/Inbox, socket và title      |
| routes.ts                                               | Phân loại route/quyền trang, alias, safeReturn                            |
| api.ts, session.ts                                      | Fetch REST, token RAM, cookie refresh, multi-tab, chống replay phiên cũ   |
| realtime.ts                                             | Phục hồi socket với backoff và typing bridge                              |
| social/model.ts, requests.ts                            | Contract bài, route con, pagination, mutation journal, idempotency intent |
| social/index.tsx, composer.tsx, post.tsx, ui.tsx        | Feed/search/detail/thread, soạn/upload, edit/delete/toggle, hiển thị      |
| people/contracts.ts, shared.tsx                         | API profile/follow/settings và resource lifecycle                         |
| people/index.tsx, settings.tsx                          | Directory/profile/connections, profile/password forms                     |
| inbox/data.ts, model.ts, use-inbox.ts                   | Contract và request, merge/pagination, revisions theo event               |
| inbox/thread.tsx, compose.tsx, notifications.tsx        | Lịch sử, gửi, chọn người, đánh dấu đọc                                    |
| inbox/media.ts, message-media.tsx, use-message-media.ts | Chọn/upload/progress/retry/viewer ảnh                                     |
| inbox/typing.ts, use-typing.ts                          | Sender heartbeat, receiver stream/TTL, React lifecycle                    |
| infinite-scroll.tsx                                     | IntersectionObserver sentinel, rootMargin mặc định 320px phía dưới        |
| icons.tsx, ui.tsx                                       | Hệ SVG icon và UI chung                                                   |

Các file còn lại được truy vết trong [kiểm kê](reference/files.md).

## 2. Toàn bộ nhóm route giao diện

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
| /settings                                                         | people  | Có       | Profile/password và cá nhân hóa giao diện        |
| /notifications                                                    | inbox   | Có       | Notification center                              |
| /messages, /messages/{id}                                         | inbox   | Có       | Danh sách/direct thread; ?to={userId} mở compose |
| URL không khớp                                                    | missing | Không    | Không tìm thấy trang                             |

Alias: /liked → /likes; /settings/security → /settings; /home và /feed → /; /post/{id} → /posts/{id}; /{username} và hậu tố followers/following → /profile/{username} tương ứng. Alias chuẩn hóa nội bộ, không nhất thiết trả HTTP redirect từ static host. Query được giữ khi hợp lệ.

safeReturn chỉ cho đường dẫn nội bộ phù hợp, loại //, backslash, khoảng trắng/control và trang auth/missing. UI private route chỉ là trải nghiệm; API guard vẫn bắt buộc. Alias `/{username}` chỉ nhận `[a-zA-Z0-9_]{3,30}`; `/profile/{username}` có resolver riêng. `/messages?new=1` mở màn hình chọn người nhận dù chưa có `to`.

Điều hướng trong [App](../../frontend/src/app.tsx) chặn click liên kết cùng origin rồi dùng `history.pushState`/`replaceState`; `popstate` xử lý nút quay lại/tiến tới. Click có modifier, download, target khác `_self`, fragment và liên kết ngoài vẫn dùng hành vi trình duyệt. Resolver trả path chuẩn để chọn màn hình; không có bước thay URL trình duyệt cho mọi alias. `Suspense` hiển thị trạng thái chờ khi nạp ba feature lazy. `document.title` cập nhật theo nhóm/trang, không lấy toàn bộ tiêu đề bài hoặc tên profile.

```mermaid
flowchart LR
  HTML["index.html: theme và root"] --> Main["main.tsx: AppearanceProvider, style.css, appearance.css"]
  Main --> App["App: phiên và History API"]
  App --> Route["resolveRoute / safeReturn"]
  Route --> Auth["Auth: form tài khoản"]
  Route --> Shell["Shell: navigation, search, unread"]
  Shell --> Social["lazy Social"]
  Shell --> People["lazy People"]
  Shell --> Inbox["lazy Inbox"]
  App --> Socket["Socket.IO → mxh:realtime"]
```

### Bản đồ tính năng và bên gọi

| Miền                                   | Component/hook/model                                                                                                                                                                  | Trách nhiệm và nguồn dữ liệu                                                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tài khoản                              | [Auth](../../frontend/src/auth.tsx), [session types](../../frontend/src/session.ts)                                                                                                   | Năm form auth, `onLogin` đưa access token và user vào shell; hợp đồng tại [07](07-xac-thuc-va-bao-mat.md)                                              |
| Feed/khám phá/tìm kiếm/đã lưu/đã thích | [Social, PostListing, PageRows](../../frontend/src/social/index.tsx), [resolveSocial](../../frontend/src/social/model.ts), [usePostPages](../../frontend/src/social/requests.ts)      | Route chọn endpoint `/posts…`, query/cursor và chế độ auth; danh sách key theo endpoint/viewer                                                         |
| Detail/thread/timeline                 | [Thread, UserTimeline](../../frontend/src/social/index.tsx), [PostCard](../../frontend/src/social/post.tsx)                                                                           | Bài gốc, ancestor/reply, tab bài/trả lời trên profile; phân biệt bài active/tombstone/unavailable                                                      |
| Soạn và tương tác                      | [Composer](../../frontend/src/social/composer.tsx), [PostCard](../../frontend/src/social/post.tsx)                                                                                    | Tạo/reply/quote, edit/delete, like/bookmark/repost; request qua `api`, upload trực tiếp cloud sau lấy chữ ký                                           |
| Thành viên và quan hệ                  | [People](../../frontend/src/people/index.tsx), [createPeopleClient](../../frontend/src/people/contracts.ts), [useResource](../../frontend/src/people/shared.tsx)                      | Directory/search/suggestions, profile và followers/following; follow dùng user ID, đổi follow tăng revision timeline                                   |
| Cài đặt                                | [Settings](../../frontend/src/people/settings.tsx), [profilePatch](../../frontend/src/people/contracts.ts)                                                                            | `/users/me`, ảnh avatar/banner, đổi mật khẩu, logout; cập nhật user hiển thị trong shell sau lưu                                                       |
| Hộp thư                                | [Inbox](../../frontend/src/inbox/index.tsx), [Compose](../../frontend/src/inbox/compose.tsx), [Thread](../../frontend/src/inbox/thread.tsx), [data](../../frontend/src/inbox/data.ts) | Chọn đối phương/mở DIRECT, conversation list/detail/history, gửi và đánh dấu đọc; collection server `data/hasMore/nextCursor` đổi thành `items/cursor` |
| Thông báo                              | [Notifications](../../frontend/src/inbox/notifications.tsx), [useInboxRevisions](../../frontend/src/inbox/use-inbox.ts)                                                               | Phân trang, đọc từng mục/tất cả, nạp lại theo event; hợp đồng tại [08](08-realtime-va-thong-bao.md)                                                    |
| Media/typing                           | [useMessageMedia](../../frontend/src/inbox/use-message-media.ts), [MessageMedia](../../frontend/src/inbox/message-media.tsx), [useTyping](../../frontend/src/inbox/use-typing.ts)     | Preview/upload/retry/viewer ảnh và trạng thái đang nhập; hợp đồng tại [09](09-nhan-tin-va-media.md)                                                    |

Không suy chức năng từ CSS hoặc helper chưa có caller: `readPostLikes` có trong requests nhưng chưa có component mở danh sách người thích. `/likes` là bài mình đã thích. Bộ lọc `mediaOnly` chọn bài có IMAGE/VIDEO; bộ chọn visibility khi sửa reply không làm thay đổi quyền root. Các khác biệt này được ghi tại [16](16-gioi-han-va-huong-phat-trien.md).

## 3. Phiên, request và dữ liệu bất đồng bộ

App khởi động refresh, sau đó auth/me; phase loading/ready/error tách lỗi mạng khỏi khách chưa login. authEpoch ngăn callback phiên cũ ghi lại user. Shell key theo user khiến component riêng tư được dựng lại khi danh tính thay đổi.

[API client](../../frontend/src/api.ts) ghép `VITE_API_ORIGIN` (mặc định chuỗi rỗng) với `/api/v1`, dùng Fetch, `credentials: "include"`, JSON body và Bearer khi `auth=true` có token. `auth=false` bỏ Bearer và nhánh refresh tự động nhưng vẫn gửi cookie. `ApiError` giữ status/message/code/errors/requestId; 204 trả `undefined`, JSON thành công không hợp lệ thành lỗi 502. Kiểu generic TypeScript không phải validation response lúc runtime.

Client giữ access trong RAM, gộp refresh bằng `flight`; BroadcastChannel `mxh-auth` hỏi token peer trước khi xoay cookie, Web Locks `mxh-auth-refresh` tuần tự hóa rotation giữa tab khi có hỗ trợ. Chỉ request có token ban đầu, `auth=true` và nhận 401 mới vào nhánh refresh/replay tự động; replay tối đa một lần và giữ `Idempotency-Key`. 401 lần hai làm hết phiên; refresh 401/403 đưa về khách, lỗi mạng được giữ như lỗi kết nối. Generation ngăn response/replay phiên cũ ghi lại dữ liệu dưới user mới. Không dùng localStorage để chứa access token. Chi tiết ở [07](07-xac-thuc-va-bao-mat.md).

### Loading, lỗi, hủy và phân trang

| Vùng                     | Trạng thái và cơ chế chống response cũ                                                        | Phục hồi / giới hạn                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Bootstrap App            | `loading/ready/error`, `active` + `authEpoch`, abort `/auth/me` khi cleanup                   | Private page lỗi có “Thử lại” và lối xem public; refresh dùng promise chung, không bị hủy theo từng component  |
| Shell unread             | Nạp khi đổi pathname/connect; `live` + ticket riêng mail/bell bỏ response đến trễ             | Event unread-count tăng version rồi gán số; request lỗi được bỏ qua, không phải mọi lỗi đều có banner          |
| Social `useQuery`        | loading/data/error, controller theo endpoint/auth/retry                                       | Reload tăng retry; signal chặn cập nhật sau cleanup                                                            |
| Social `usePostPages`    | `loading/ready/more/error/more-error`, một request đang chạy; caller key theo endpoint/viewer | Bỏ trùng ID, dừng khi cursor mới bằng cursor vừa gửi; có nút thử lại/tải thêm và sentinel                      |
| People `useResource`     | value/error/attempt; caller key màn hình theo dữ liệu                                         | Retry xóa value/error, nạp lại; abort và bỏ cập nhật khi unmount                                               |
| Inbox `usePages`         | `busy/failure` phân biệt `refresh` với `more`, giữ depth và controller hiện hành              | `readWindow` đọc lại số trang đã tải từ head mới, trả cursor đuôi mới; merge theo ID, history prepend          |
| Inbox `useWrite` / media | Mỗi hook chỉ một write, controller cleanup; media có controller từng tệp và cờ mounted        | Bỏ callback sau abort; tháo preview bằng `URL.revokeObjectURL`; hủy client không chứng minh server chưa commit |

Nguồn: [App/Shell](../../frontend/src/app.tsx), [social requests](../../frontend/src/social/requests.ts), [people shared](../../frontend/src/people/shared.tsx), [inbox hooks](../../frontend/src/inbox/use-inbox.ts), [readWindow/mergeById](../../frontend/src/inbox/model.ts). Journal mutation áp lên response social tải chậm để không ghi đè trạng thái vừa sửa; `inserted` giữ bài mới trước response reload. Cơ chế dừng cursor lặp của social/people không phải bảo đảm chung cho mọi paginator: inbox `usePages.more` nhận lại cursor từ response mà không so cursor cũ.

[InfiniteScrollSentinel](../../frontend/src/infinite-scroll.tsx) dùng IntersectionObserver, mặc định `rootMargin="0px 0px 320px 0px"`, disconnect observer khi cleanup; thiếu API này thì sentinel không tự tải, các nút tải thêm vẫn là lối thao tác. Không có cache truy vấn toàn cục bền vững hoặc đồng bộ offline đầy đủ.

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

`useInboxRevisions` gộp impact trong cửa sổ 120ms, không thay thế state bằng payload message. Nguồn: [realtime](../../frontend/src/realtime.ts), [feed](../../frontend/src/social/index.tsx), [realtimeImpact](../../frontend/src/inbox/model.ts), [useInboxRevisions](../../frontend/src/inbox/use-inbox.ts), [typing hook](../../frontend/src/inbox/use-typing.ts).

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

Key draft tách tài khoản/ngữ cảnh nhưng logout không quét xóa toàn bộ text trong sessionStorage. Tránh hiểu việc dựng lại shell là xóa storage. Nguồn: [Composer](../../frontend/src/social/composer.tsx), [PostCard](../../frontend/src/social/post.tsx), [people](../../frontend/src/people/index.tsx), [messageDraft](../../frontend/src/inbox/model.ts), [Thread](../../frontend/src/inbox/thread.tsx), [useMessageMedia](../../frontend/src/inbox/use-message-media.ts). Xem [09](09-nhan-tin-va-media.md) cho giới hạn media và ranh giới server xác minh; giới hạn privacy tại [16](16-gioi-han-va-huong-phat-trien.md).

## 5. Theme, typography và CSS

Phần này đối chiếu ngày **10/12/2026** với giao diện Liquid Glass. [Design hiện hành](../../design.md) ghi chi tiết token, font, responsive và cách kiểm chứng. Palette trung tính/Noto Sans trong CSS nền vẫn có trong source nhưng được lớp appearance ghi đè.

[main.tsx](../../frontend/src/main.tsx) nạp [style.css](../../frontend/src/style.css) rồi [appearance.css](../../frontend/src/appearance.css). Style import [tokens.css](../../frontend/src/tokens.css) và [base.css](../../frontend/src/base.css); feature có CSS riêng. Appearance áp vật liệu kính, font Inter và layout bằng token/selector ưu tiên hơn; cần đọc cascade cuối cùng để xác định giá trị thực tế. Alias --paper, --green, --accent và --display tiếp tục dùng vai trò chung.

Giao diện có nền ảnh/video toàn màn hình và card kính mờ. Content blur 17.2px; rail, thẻ cá nhân hóa và dock mobile blur 38.7px, kèm viền gradient/mask và bóng đổ. Khi thiếu backdrop-filter, content/chrome dùng nền đặc. Token nền sáng/tối là #e7eef5 / #09121f, chữ #132a37 / #ffffff, accent #006e65 / #00dac3. Font chính Inter variable được preload và phục vụ cục bộ, Noto Sans là fallback; giấy phép nằm tại [Inter-OFL.txt](../../frontend/public/fonts/Inter-OFL.txt) và [OFL.txt](../../frontend/public/fonts/OFL.txt).

[Script head](../../frontend/index.html) và [theme.tsx](../../frontend/src/theme.tsx) mặc định tối khi thiếu lựa chọn hợp lệ hoặc storage bị chặn. Ba lựa chọn Tối/Sáng/Theo thiết bị lưu dưới mxh:theme trong localStorage; chỉ Theo thiết bị mới theo color scheme hệ điều hành. Nút theme chuyển sáng/tối; useSyncExternalStore và storage event đồng bộ lựa chọn. Meta theme-color dùng #09121f hoặc #e7eef5 theo theme.

[AppearanceProvider](../../frontend/src/appearance.tsx) bao quanh App, áp cả trang auth. Thung lũng là ảnh tĩnh mặc định; Pearl/Ember có WebP và MP4. /settings#appearance có lựa chọn nền, theme, ảnh/video riêng, chuyển động, giảm chuyển động và slider độ rõ 52–90% (mặc định 64%). Thẻ sidebar cho đổi nhanh nền sẵn và mở phần cài đặt này.

Preference lưu dưới mxh:appearance trong localStorage và đồng bộ giữa tab. File nền riêng tối đa 80 MiB, lưu trong IndexedDB mxh-appearance/store media; không gửi lên backend. Chấp nhận JPG/PNG/WebP/AVIF hoặc MP4/WebM/MOV; video tạo poster WebP cục bộ. Khi nền riêng chưa sẵn sàng, dùng ảnh Thung lũng. --glass-opacity bằng slider chia 100; alpha content tối dùng trực tiếp giá trị này, alpha sáng bằng 0.8 + giá trị × 0.2.

Video dừng khi tab ẩn, tắt chuyển động hoặc giảm chuyển động; prefers-reduced-motion của hệ điều hành được ưu tiên. Root data-reduced-motion còn rút ngắn transition/animation và tắt cuộn mượt. Nền riêng và các preference dùng theo trình duyệt/origin, không có đồng bộ tài khoản qua server.

Bố cục áp dụng trong appearance.css:

- Desktop: workspace tối đa 1440px, rail 232px, stream linh hoạt và sidebar gợi ý 288px, gap cột 24px. Header tìm kiếm/theme/profile nằm trên stream; feed thêm tiêu đề và liên kết Dành cho bạn/Đang theo dõi.
- Dưới 1180px: ẩn sidebar gợi ý, body một cột, padding workspace 32px 24px.
- Từ 731 đến 960px: rail 88px với chữ điều hướng ẩn thị giác theo CSS nền.
- Tối đa 730px: ẩn rail, padding ngang 16px, dock nổi 72px có menu Thêm và safe-area. Ô soạn feed thu gọn, mở textarea có focus khi bấm.
- /messages bỏ sidebar gợi ý, body một cột rộng; /notifications vẫn dùng shell thường. Inbox giữ breakpoint riêng ở 58rem và 35rem.
- Đăng nhập dùng card kính giữa trang tối đa 460px; các form auth còn lại giữ vùng câu chuyện. Mobile gate-story dùng glass-chrome.

Typography chính: feed heading 34px/41px ở desktop, 28px/34px mobile; social heading 28px/34px, mobile 24px; nội dung bài social 17px/22px; tiêu đề đăng nhập 28px; nhãn dock 11px/13px. Radius token card/stock/input là 26/20/16px; từng selector có thể chọn riêng, như bài viết 20px và dock 38px. Giá trị CSS có thể khác token nền, nên không dùng bảng typography cũ làm hiện trạng.

## 6. Khả năng tiếp cận và trạng thái

Có skip link, label form, aria-pressed cho toggle, vùng aria-live/status/alert, focus-visible, nhãn icon, disabled khi bận và reduced-motion trong source. Viewer ảnh dùng native dialog, trái/phải để chuyển ảnh, Escape/Đóng để đóng và trả focus về nút mở. Các màn hình có trạng thái empty/loading/error và thao tác thử lại theo từng luồng; shell unread có ngoại lệ bỏ qua lỗi như mục 3. Ảnh social có ưu tiên/lazy theo vị trí, message media giữ width/height và lazy load. Alt dạng “Ảnh 1” là nhãn thứ tự, không phải mô tả nội dung ảnh đầy đủ.

Các kiểm tra dưới đây **có trong source**. Lượt cập nhật tài liệu ngày 10/12/2026 không chạy lại browser suite; kết quả trong plan 6 là bằng chứng lịch sử:

| Lệnh / nguồn                                                                                                                                                                                                                                                                | Phạm vi bằng chứng nếu chạy đạt                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test -w frontend` — [platform](../../frontend/checks/platform.test.ts), [social](../../frontend/checks/social.test.ts), [people](../../frontend/checks/people.test.ts)                                                                                                 | Route/alias, generation/refresh/peer coordination, model merge/payload/idempotency, profile/follow/upload contracts với transport test                                                             |
| Cùng unit command — [inbox](../../frontend/checks/inbox.test.ts), [media](../../frontend/checks/inbox-media.test.ts), [typing](../../frontend/checks/typing.test.ts), [realtime](../../frontend/checks/realtime.test.ts)                                                    | Pagination/reload window, ordered media intent, typing heartbeat/TTL/multi-stream và recovery/dispose; không render toàn bộ UI                                                                     |
| `npm run test:browser -w frontend` — [browser](../../frontend/checks/browser.test.mjs), [auth helper](../../frontend/checks/auth-browser.mjs), [inbox helper](../../frontend/checks/inbox-browser.mjs), [inbox browser tests](../../frontend/checks/inbox-browser.test.mjs) | Chromium với REST/socket/cloud fixtures; navigation/session/race, forms, inbox/media/retry/viewer/typing theo kịch bản; không chứng minh cloud thật                                                |
| `npm run test:appearance -w frontend` — [appearance](../../frontend/checks/appearance.test.mjs)                                                                                                                                                                             | Fixture feed, font glyph tiếng Việt qua CDP, icon toggle, theme persistence/cross-tab/system, focus/reduced motion; viewport 1920/1440/960/390/320 theo kịch bản, heading people/messages 1440/390 |
| `npm run test:live -w frontend` — [live](../../frontend/checks/live.test.mjs)                                                                                                                                                                                               | Backend/database thật, có ghi dữ liệu; cloud thật là chế độ opt-in riêng trong [README](../../frontend/README.md), không chạy để biên soạn                                                         |

Bộ [Liquid Glass](../../frontend/checks/liquid-glass.test.mjs) chạy riêng bằng npm run test:glass -w frontend khi có Vite/Chromium; kiểm picker, reload/cross-tab, nền riêng, video/poster, giảm chuyển động, anchor cài đặt, slider và bố cục 320–1920px bằng API fixture.

Appearance kiểm năm cặp token chữ/nền với ngưỡng 4.5; không phải mọi tổ hợp CSS, mọi màn hình/trạng thái hoặc chứng nhận WCAG. Không có nghiệm thu thị giác mới trong lượt này. `light-dark()`, `:has()`, native dialog và các API coordination cần trình duyệt phù hợp; thiếu BroadcastChannel/Web Locks có thể phải login lại. Xem [12](12-kiem-thu-va-chat-luong.md) và [16](16-gioi-han-va-huong-phat-trien.md).

## 7. Nguồn và cập nhật

[Routes](../../frontend/src/routes.ts), [App](../../frontend/src/app.tsx), [social model](../../frontend/src/social/model.ts), [requests](../../frontend/src/social/requests.ts), [people contracts](../../frontend/src/people/contracts.ts), [inbox hooks](../../frontend/src/inbox/use-inbox.ts), [tokens](../../frontend/src/tokens.css), [theme](../../frontend/src/theme.tsx), [design](../../design.md), [frontend README](../../frontend/README.md).

Khi đổi API, cập nhật contract, caller và tests cùng lượt. Khi đổi layout/theme, kiểm đủ sáng/tối, các breakpoint, focus/bàn phím và reduced-motion; không suy visual equivalence từ TypeScript/lint. Khi đổi route/session/realtime, so lại alias/private/next, cleanup theo user và route, response đến trễ và bảng event. Chạy `python3 docs/all/verification/check-documentation.py` để kiểm cấu trúc/liên kết; chọn unit/browser/appearance riêng theo phạm vi thay đổi ứng dụng và ghi rõ môi trường/kết quả mới. Xem [báo cáo plan 6](verification/2026-12-05-plan-06-review.md) cho các phép kiểm đã chạy và giới hạn lượt tài liệu này.
