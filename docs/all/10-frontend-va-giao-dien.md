# 10. Frontend, trạng thái và thiết kế giao diện

Đối chiếu **05/12/2026**. React SPA + TypeScript + Vite; frontend không import backend source và không dùng Next.js router, TanStack Query, Zustand hay Axios. Request/response được định nghĩa cục bộ, backend là nguồn sự thật.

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
| /settings                                                         | people  | Có       | Profile/password                                 |
| /notifications                                                    | inbox   | Có       | Notification center                              |
| /messages, /messages/{id}                                         | inbox   | Có       | Danh sách/direct thread; ?to={userId} mở compose |
| URL không khớp                                                    | missing | Không    | Không tìm thấy trang                             |

Alias: /liked → /likes; /settings/security → /settings; /home và /feed → /; /post/{id} → /posts/{id}; /{username} và hậu tố followers/following → /profile/{username} tương ứng. Alias chuẩn hóa nội bộ, không nhất thiết trả HTTP redirect từ static host. Query được giữ khi hợp lệ.

safeReturn chỉ cho đường dẫn nội bộ phù hợp, loại //, backslash, khoảng trắng/control và trang auth/missing. UI private route chỉ là trải nghiệm; API guard vẫn bắt buộc. Alias `/{username}` chỉ nhận `[a-zA-Z0-9_]{3,30}`; `/profile/{username}` có resolver riêng. `/messages?new=1` mở màn hình chọn người nhận dù chưa có `to`.

Điều hướng trong [App](../../frontend/src/app.tsx) chặn click liên kết cùng origin rồi dùng `history.pushState`/`replaceState`; `popstate` xử lý nút quay lại/tiến tới. Click có modifier, download, target khác `_self`, fragment và liên kết ngoài vẫn dùng hành vi trình duyệt. Resolver trả path chuẩn để chọn màn hình; không có bước thay URL trình duyệt cho mọi alias. `Suspense` hiển thị trạng thái chờ khi nạp ba feature lazy. `document.title` cập nhật theo nhóm/trang, không lấy toàn bộ tiêu đề bài hoặc tên profile.

```mermaid
flowchart LR
  HTML["index.html: theme và root"] --> Main["main.tsx: createRoot, style.css"]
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

| Nguồn                                                 | Quy tắc                                                                             |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| tokens.css                                            | Spacing, type scale, palette light-dark(), radius, duration/easing, z-index và font |
| base.css                                              | Nền tảng controls/typography/state dùng chung                                       |
| style.css                                             | Shell, auth, responsive, global controls; có nhiều rule override phía sau           |
| social/social.css, people/people.css, inbox/inbox.css | Các miền dùng token chung                                                           |
| theme.tsx + script head                               | Default theo hệ thống; explicit light/dark lưu mxh:theme, sync storage/system       |
| public/fonts                                          | Noto Sans WOFF2 400/500/600, font-display swap; license OFL                         |
| icons.tsx                                             | SVG 24px, stroke 1.75, variants outline/solid theo state                            |

Palette: nền #f5f5f3 / #161819, chữ #252a29 / #e6e9e7, accent #286f65 / #83c5b5. Đây là token source, không có nghĩa từng cặp màu đã được chứng nhận contrast.

CSS được nạp từ `main.tsx` → `style.css` → `tokens.css`, `base.css`; mỗi feature import CSS riêng. Token có alias tương thích như `--paper`, `--green`, `--display`; màu thực tế cần theo biến được dùng và cascade, không suy từ comment thiết kế cũ. Ví dụ `style.css` khai báo `color-scheme: light` rồi override thành `light dark`; social pressed cuối file dùng `--color-paper-3`/`--color-ink`; inbox focus cuối cùng là outline 2px, people là 3px. Mobile `.gate-story` còn override background thành `--color-ink`, nên ý định trong design không chứng minh mọi vùng auth đều dùng secondary surface.

[Script head](../../frontend/index.html) phục hồi theme trước mount; [theme.tsx](../../frontend/src/theme.tsx) dùng `useSyncExternalStore`, lắng nghe system/storage và cập nhật meta theme-color theo background computed. Có preference explicit thì system change không thay lựa chọn; bỏ preference cho phép theo hệ thống. Font Noto Sans có ba weight 400/500/600, preload weight 500, `font-display: swap` và [OFL](../../frontend/public/fonts/OFL.txt).

| Điều kiện CSS                  | Hành vi trong source                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop shell                  | Workspace tối đa 1360px, rail 208px, stream linh hoạt, discovery 280px; các token container tổng quát không thay kích thước shell này |
| `max-width: 1179px`            | Ẩn discovery, search lên trên nội dung                                                                                                |
| `731px`–`960px`                | Rail 72px, phần chữ ẩn thị giác nhưng giữ accessible label                                                                            |
| `max-width: 730px`             | Ẩn rail, navigation dưới và disclosure “Thêm”; padding tính safe-area                                                                 |
| `max-width: 58rem` của inbox   | Một cột, khi mở detail ẩn conversation list; không cùng breakpoint với shell                                                          |
| `max-width: 35rem` của inbox   | Thu gọn vùng history/padding, text input 1rem                                                                                         |
| `max-width: 520px` của feature | Tiêu đề trang 22px; social giảm padding                                                                                               |
| `max-width: 480px` của people  | Bộ chọn avatar/banner xếp một cột, search được wrap                                                                                   |

Shell chỉ dùng layout rộng không discovery cho pathname bắt đầu `/messages`; `/notifications` vẫn dùng shell thường. Nguồn: [Shell](../../frontend/src/app.tsx), [style](../../frontend/src/style.css), [social CSS](../../frontend/src/social/social.css), [people CSS](../../frontend/src/people/people.css), [inbox CSS](../../frontend/src/inbox/inbox.css), [base](../../frontend/src/base.css).

Type: body bài 16px/1.65; UI nền tảng 15px; phụ 14px; metadata token 13px; title 24px (feature <=520px: 22px); auth title 32px. Đây là các vai trò chính, từng selector có thể dùng kích thước riêng. Design gốc tại [design.md](../../design.md); tokens/CSS là thực thi hiện tại.

## 6. Khả năng tiếp cận và trạng thái

Có skip link, label form, aria-pressed cho toggle, vùng aria-live/status/alert, focus-visible, nhãn icon, disabled khi bận và reduced-motion trong source. Viewer ảnh dùng native dialog, trái/phải để chuyển ảnh, Escape/Đóng để đóng và trả focus về nút mở. Các màn hình có trạng thái empty/loading/error và thao tác thử lại theo từng luồng; shell unread có ngoại lệ bỏ qua lỗi như mục 3. Ảnh social có ưu tiên/lazy theo vị trí, message media giữ width/height và lazy load. Alt dạng “Ảnh 1” là nhãn thứ tự, không phải mô tả nội dung ảnh đầy đủ.

Các kiểm tra dưới đây **có trong source**, chưa chạy trong lượt thực hiện plan 6:

| Lệnh / nguồn                                                                                                                                                                                                                                                                | Phạm vi bằng chứng nếu chạy đạt                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test -w frontend` — [platform](../../frontend/checks/platform.test.ts), [social](../../frontend/checks/social.test.ts), [people](../../frontend/checks/people.test.ts)                                                                                                 | Route/alias, generation/refresh/peer coordination, model merge/payload/idempotency, profile/follow/upload contracts với transport test                                                             |
| Cùng unit command — [inbox](../../frontend/checks/inbox.test.ts), [media](../../frontend/checks/inbox-media.test.ts), [typing](../../frontend/checks/typing.test.ts), [realtime](../../frontend/checks/realtime.test.ts)                                                    | Pagination/reload window, ordered media intent, typing heartbeat/TTL/multi-stream và recovery/dispose; không render toàn bộ UI                                                                     |
| `npm run test:browser -w frontend` — [browser](../../frontend/checks/browser.test.mjs), [auth helper](../../frontend/checks/auth-browser.mjs), [inbox helper](../../frontend/checks/inbox-browser.mjs), [inbox browser tests](../../frontend/checks/inbox-browser.test.mjs) | Chromium với REST/socket/cloud fixtures; navigation/session/race, forms, inbox/media/retry/viewer/typing theo kịch bản; không chứng minh cloud thật                                                |
| `npm run test:appearance -w frontend` — [appearance](../../frontend/checks/appearance.test.mjs)                                                                                                                                                                             | Fixture feed, font glyph tiếng Việt qua CDP, icon toggle, theme persistence/cross-tab/system, focus/reduced motion; viewport 1920/1440/960/390/320 theo kịch bản, heading people/messages 1440/390 |
| `npm run test:live -w frontend` — [live](../../frontend/checks/live.test.mjs)                                                                                                                                                                                               | Backend/database thật, có ghi dữ liệu; cloud thật là chế độ opt-in riêng trong [README](../../frontend/README.md), không chạy để biên soạn                                                         |

Appearance kiểm năm cặp token chữ/nền với ngưỡng 4.5; không phải mọi tổ hợp CSS, mọi màn hình/trạng thái hoặc chứng nhận WCAG. Không có nghiệm thu thị giác mới trong lượt này. `light-dark()`, `:has()`, native dialog và các API coordination cần trình duyệt phù hợp; thiếu BroadcastChannel/Web Locks có thể phải login lại. Xem [12](12-kiem-thu-va-chat-luong.md) và [16](16-gioi-han-va-huong-phat-trien.md).

## 7. Nguồn và cập nhật

[Routes](../../frontend/src/routes.ts), [App](../../frontend/src/app.tsx), [social model](../../frontend/src/social/model.ts), [requests](../../frontend/src/social/requests.ts), [people contracts](../../frontend/src/people/contracts.ts), [inbox hooks](../../frontend/src/inbox/use-inbox.ts), [tokens](../../frontend/src/tokens.css), [theme](../../frontend/src/theme.tsx), [design](../../design.md), [frontend README](../../frontend/README.md).

Khi đổi API, cập nhật contract, caller và tests cùng lượt. Khi đổi layout/theme, kiểm đủ sáng/tối, các breakpoint, focus/bàn phím và reduced-motion; không suy visual equivalence từ TypeScript/lint. Khi đổi route/session/realtime, so lại alias/private/next, cleanup theo user và route, response đến trễ và bảng event. Chạy `python3 docs/all/verification/check-documentation.py` để kiểm cấu trúc/liên kết; chọn unit/browser/appearance riêng theo phạm vi thay đổi ứng dụng và ghi rõ môi trường/kết quả mới. Xem [báo cáo plan 6](verification/2026-12-05-plan-06-review.md) cho các phép kiểm đã chạy và giới hạn lượt tài liệu này.
