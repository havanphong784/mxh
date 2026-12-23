# 03. Kiến trúc và luồng dữ liệu

Đối chiếu mã nguồn ngày **05/12/2026**, HEAD `bddfaf4`. MXH là monorepo npm workspaces: một SPA React/Vite và một ứng dụng NestJS/Fastify có các module cùng process. Tài liệu mô tả cấu trúc trong checkout; chưa chứng minh topology production, hiệu năng hoặc khả năng chịu lỗi bằng chạy thực tế. Xem [phương pháp và mức bằng chứng](00-pham-vi-va-phuong-phap.md).

## 1. Thành phần và ranh giới mạng

```mermaid
flowchart TB
  subgraph Client[Trình duyệt]
    UI[React SPA: Social / People / Inbox]
    HTTP[REST và session client]
    WS[Socket.IO client]
    UI --> HTTP
    UI --> WS
  end
  Proxy[Local: Vite proxy; triển khai: proxy cần cấu hình]
  HTTP -->|/api/v1| Proxy
  WS <-->|/socket.io| Proxy
  subgraph Backend[Một process backend NestJS]
    Fastify[Fastify: HTTP / cookie / CORS]
    Modules[Auth / Users / Posts / Notifications / Messaging / Media / Links]
    Bus[EventEmitter2]
    Listener[NotificationsListener]
    Gateway[EventsGateway và MessagingTypingGateway]
    ORM[PrismaService: orm-postgres]
    Fastify --> Modules
    Modules --> ORM
    Modules -->|Domain events| Bus
    Bus -->|Domain event bài / follow| Listener
    Listener --> ORM
    Listener -->|Push notification / feed hint| Gateway
    Bus -->|Thu hồi phiên| Gateway
    Modules -->|Push chat trực tiếp| Gateway
  end
  Proxy --> Fastify
  Proxy <--> Gateway
  ORM --> DB[(PostgreSQL)]
  Modules -->|Gửi OTP| SMTP[SMTP qua Nodemailer]
  HTTP -->|Xin chữ ký qua REST| Proxy
  UI -->|Upload binary trực tiếp| Cloud[Cloudinary API / CDN]
  Modules -->|Metadata ảnh chat và xóa media| Cloud
  Fastify --> Links[LinksService: kiểm URL/DNS và cache RAM]
  Links -->|GET phần head HTML| Web[Website bên ngoài]
```

- REST có prefix `/api/v1`; Socket.IO dùng namespace `/`, đường dẫn kết nối mặc định `/socket.io`. Gateway thuộc cùng backend, không phải dịch vụ riêng đã provision.
- Binary media đi từ trình duyệt tới Cloudinary; backend nhận tham chiếu và cấp chữ ký. Post kiểm chữ ký/prefix và dựng URL tại chỗ; ảnh chat còn gọi metadata API. Không có một bước xác minh cloud giống nhau cho mọi loại media.
- Local, Vite chạy `localhost:3000`, proxy REST và Socket.IO tới `MXH_BACKEND_URL` hoặc `http://localhost:5000`; preview cũng có proxy. Joi mặc định backend `PORT=5000` nhưng public example ghi `3001`: cần đồng bộ khi chạy, theo [11 — Cài đặt](11-cai-dat-va-cau-hinh.md).
- Reverse proxy/TLS/static hosting ở môi trường triển khai là phần phải chuẩn bị. Sơ đồ không khẳng định đã có API gateway, Redis, queue hoặc nhiều replica.

Nguồn: [bootstrap](../../backend/src/index.ts), [Vite](../../frontend/vite.config.ts), [gateway](../../backend/src/modules/gateway/events.gateway.ts), [MediaService](../../backend/src/modules/media/media.service.ts), [MessageMediaService](../../backend/src/modules/messaging/message-media.service.ts), [cấu hình công khai](../../backend/.env.example).

## 2. Công nghệ và cách chạy source

| Thành phần       | Khai báo manifest                                                    | Vai trò hiện có                                  |
| ---------------- | -------------------------------------------------------------------- | ------------------------------------------------ |
| Workspace        | npm `11.19.0`, Turbo `^2.11.10`                                      | Điều phối hai npm workspace                      |
| UI               | React/React DOM `^19.2.8`, Vite `^8.3.8`, TypeScript `^5.9.3`        | SPA, lazy modules, React hooks, CSS              |
| HTTP/backend     | NestJS common/core `^12.0.3`, Fastify `^5.12.5`, TypeScript `^6.0.3` | DI, controller, guard, pipe, interceptor, filter |
| Dữ liệu          | Prisma CLI `8.0.0-rc.15`, `@prisma/orm-postgres` `8.0.0-rc.11`       | Contract/schema, migration và query có kiểu      |
| Realtime         | Socket.IO/client `^4.8.4`                                            | Room theo user, notification, chat và typing     |
| Xác thực         | `@nestjs/jwt`, `argon2`, `node:crypto`                               | JWT, password hash, hash OTP/refresh token       |
| Tích hợp         | Cloudinary `^2.11.0`, Nodemailer `^10.0.10`                          | Media và email                                   |
| Công cụ kiểm tra | Biome, ESLint, `node:test`, Playwright                               | Format/lint, test source và browser checks       |

Dấu `^` là range, không phải version chắc chắn đang chạy; lockfile mới khóa cây dependency. Tất cả scripts và dependency khai báo nằm ở [phụ lục tooling](reference/tooling.md).

Frontend build bằng `tsc --noEmit && vite build`. Backend build là `contract:emit` rồi `tsc --noEmit`, không sinh một bundle `dist/main.js`. Dev chạy TypeScript qua `@swc-node/register/esm-register`; [Dockerfile backend](../../backend/Dockerfile) cũng chạy `src/index.ts` bằng loader này và sao chép dependencies từ builder. Không suy ra backend phục vụ SPA/static files hoặc container đã được nghiệm thu chỉ từ lệnh build.

Nguồn: [manifest gốc](../../package.json), [backend manifest](../../backend/package.json), [frontend manifest](../../frontend/package.json), [DB adapter](../../backend/src/prisma/db.ts). Cách triển khai và giới hạn vận hành thuộc [13](13-trien-khai-va-van-hanh.md).

## 3. Module, imports/exports và dữ liệu phụ trách

| Module              | Import nghiệp vụ / hạ tầng đáng chú ý                                                                                | Thành phần được export                                       | Trách nhiệm và nguồn                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AppModule           | Config, EventEmitter, Prisma, Throttler; Auth, UsersHttp, Posts, MediaHttp, Gateway, Notifications, Messaging, Links | Không khai báo export riêng                                  | Đăng ký global throttle/idempotency và health; [source](../../backend/src/app/app.module.ts)                                                                  |
| PrismaModule        | Không import module nghiệp vụ; `@Global()`                                                                           | `PrismaService`                                              | Client dùng chung, connect ở init/close ở destroy; [module](../../backend/src/prisma/prisma.module.ts), [service](../../backend/src/prisma/prisma.service.ts) |
| UsersHttpModule     | Users, Auth, Posts                                                                                                   | Không                                                        | [Controller hồ sơ và timeline](../../backend/src/modules/users/http/users-http.module.ts)                                                                     |
| MediaHttpModule     | Media, Auth                                                                                                          | Không                                                        | [Controller ký upload](../../backend/src/modules/media/http/media-http.module.ts)                                                                             |
| UsersModule         | Media                                                                                                                | `UsersService`, `UsersAuthService`                           | User/Follow/Session/OtpVerification qua repository nội bộ; [source](../../backend/src/modules/users/users.module.ts)                                          |
| AuthModule          | Mail, Jwt, Users                                                                                                     | AuthService, AccessSessionService, hai auth guard, JwtModule | Điều phối login/OTP/session; lưu dữ liệu qua facade Users; [source](../../backend/src/modules/auth/auth.module.ts)                                            |
| PostsModule         | Media, Auth, Users                                                                                                   | `PostsService`                                               | Post/PostMedia/PostLike/PostBookmark, quyền root và counters; [source](../../backend/src/modules/posts/posts.module.ts)                                       |
| NotificationsModule | Auth, Gateway, Users, Posts                                                                                          | `NotificationsService`                                       | Notification, listener domain event và privacy projection; [source](../../backend/src/modules/notifications/notifications.module.ts)                          |
| MessagingModule     | Auth, Gateway, Media                                                                                                 | Không khai báo export                                        | Conversation/Participant/Message/MessageMedia/MessageMediaDeletion, typing; [source](../../backend/src/modules/messaging/messaging.module.ts)                 |
| GatewayModule       | Auth                                                                                                                 | `EventsGateway`                                              | Handshake, room user, online map và ngắt socket theo phiên; [source](../../backend/src/modules/gateway/gateway.module.ts)                                     |
| MediaModule         | Không import module nghiệp vụ                                                                                        | `MediaService`                                               | Adapter Cloudinary, chữ ký/metadata/xóa; [source](../../backend/src/modules/media/media.module.ts)                                                            |
| MailModule          | Không import module nghiệp vụ                                                                                        | `MailService`                                                | Adapter Nodemailer; [source](../../backend/src/infrastructure/mail/mail.module.ts)                                                                            |

Controller → service → repository → PrismaService là chiều truy cập chính. Repository không được export từ module. Ví dụ PostsService gọi UsersService để kiểm tài khoản/follow; Notifications gọi PostsService để kiểm quyền nội dung. UsersController gọi PostsService cho timeline; AuthService dùng UsersAuthService để không nhận passwordHash từ lookup facade. Mapper/projection trả ra thuộc từng miền, không có global success mapper.

Bảng là phân trách nhiệm, không phải cơ chế cô lập DB bắt buộc: PrismaModule global cấp cùng client; repository có thể include quan hệ sang User và [MessagingRepository.findActiveUser](../../backend/src/modules/messaging/messaging.repository.ts) đọc User trực tiếp. Vì thế không khẳng định “không có query chéo bảng”. Hai module HTTP được ghép ở AppModule. Phần provider của Users và Media không import AuthModule, nên AuthModule có thể dùng UsersModule mà không cần `forwardRef`.

Nguồn truy vết: [UsersAuthService](../../backend/src/modules/users/users-auth.service.ts), [UsersController](../../backend/src/modules/users/http/users.controller.ts), [PostsService](../../backend/src/modules/posts/posts.service.ts), [test graph DI](../../backend/src/app/app.module.test.ts). Test graph dùng fixture và thay lifecycle DB; đọc test không chứng minh DB/cloud chạy được.

### Bổ sung LinksModule — 17/12/2026

[LinksModule](../../backend/src/modules/links/links.module.ts) được AppModule import, cung cấp LinksController và LinksService nội bộ, không export provider và không truy cập Prisma. Frontend gọi API xem trước riêng khi thẻ gần vùng nhìn; backend kiểm URL/DNS, ghim IP rồi đọc HTML đến hết phần head. Luồng này độc lập transaction tạo/sửa bài và gửi tin; metadata lưu cache RAM, không thay schema. Dữ liệu lịch sử có link được dựng thẻ lúc đọc lại. Chi tiết [luồng và độ bền cache](link-previews.md).

## 4. Bootstrap và vòng đời HTTP

Bootstrap nạp reflect metadata/dotenv, đặt Temporal polyfill toàn cục, kiểm `COOKIE_SECRET` tối thiểu 32 ký tự, tạo Fastify adapter có logger/request ID, rồi khởi tạo AppModule. ConfigModule dùng Joi; PrismaService mở kết nối khi module init. CORS cho origin cấu hình và credentials; cookie plugin dùng secret; ValidationPipe, shutdown hooks, prefix và exception filter được đăng ký trước listen trên `0.0.0.0`. Import DB adapter cũng yêu cầu `DATABASE_URL`; không import ứng dụng chỉ để lấy tài liệu hay thống kê.

```mermaid
sequenceDiagram
  participant C as REST client
  participant F as Fastify
  participant G as Guards
  participant I as IdempotencyInterceptor
  participant P as ValidationPipe / Controller
  participant S as Service / Repository / Mapper
  participant D as PostgreSQL
  C->>F: Request, Bearer và key nếu có
  F->>G: Global throttle rồi auth theo route
  G->>I: Danh tính đã được guard gán nếu hợp lệ
  alt Key hoàn tất, cùng fingerprint
    I-->>F: Body và status được cache
  else Request cần thực thi
    I->>P: next.handle: pipe rồi controller
    P->>S: DTO, param và CurrentUser
    S->>D: Query / transaction nếu cần
    D-->>S: Kết quả / commit
    S-->>P: Projection theo miền
    P-->>I: Kết quả handler
    I-->>F: Lưu thành công nếu thuộc phạm vi
  end
  F-->>C: HTTP response và x-request-id
```

| Chặng                | Hành vi / nhánh cần phân biệt                                                                                                                                                                                  | Nguồn                                                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Correlation          | Nhận `x-request-id` hoặc sinh UUID, hook `onSend` gắn header phản hồi; đây chưa phải distributed tracing                                                                                                       | [index.ts](../../backend/src/index.ts)                                                                                                                    |
| Throttle             | Mặc định `100/60000ms`, override bằng `@Throttle` ở route. Guard chọn tracker user từ request/JWT đã xác minh chữ ký, nếu không thì IP; không tự phân loại ngưỡng chỉ từ path/method và không thay guard phiên | [TieredThrottlerGuard](../../backend/src/common/guards/tiered-throttler.guard.ts), [API/rate](06-api-http.md)                                             |
| Auth bắt buộc        | JWT phải đúng cấu trúc/chữ ký/hạn; session DB phải đúng user, còn hạn/chưa revoke; user active/verified. Gán `request.user`                                                                                    | [AccessSessionService](../../backend/src/modules/auth/access-session.service.ts), [JwtAuthGuard](../../backend/src/modules/auth/guards/jwt-auth.guard.ts) |
| Auth tùy chọn        | Token lỗi bị bỏ qua để đọc như guest, không xác nhận phiên còn hợp lệ                                                                                                                                          | [OptionalJwtAuthGuard](../../backend/src/modules/auth/guards/optional-jwt-auth.guard.ts)                                                                  |
| Interceptor          | Bao ngoài pipe/handler. Chỉ cache mutation có key và danh tính; hit cache không chạy lại pipe/controller. Quy tắc TTL/fingerprint ở [04](04-backend-va-nghiep-vu.md)                                           | [interceptor](../../backend/src/common/idempotency/idempotency.interceptor.ts)                                                                            |
| DTO                  | `whitelist` + `forbidNonWhitelisted` từ chối trường lạ; `transform` tạo DTO, chuyển đổi cụ thể theo metadata/decorator. Không suy ra mọi string tự thành boolean/number                                        | [bootstrap](../../backend/src/index.ts), [DTO bài](../../backend/src/modules/posts/dto/create-post.dto.ts)                                                |
| Service / repository | Quyền, transaction và query thuộc miền; mapper tạo response chủ động. Một số controller nhận kết quả service rồi trả `204` không body                                                                          | [PostsController](../../backend/src/modules/posts/posts.controller.ts), [post mapper](../../backend/src/modules/posts/dto/post-response.dto.ts)           |
| Ngoại lệ             | AllExceptionsFilter giữ status và code tường minh của HttpException, chuẩn hóa envelope; lỗi không nhận diện trả `500` và thông điệp chung, stack ghi log. Generic code theo path/status có giới hạn           | [filter](../../backend/src/common/filters/all-exceptions.filter.ts), [06](06-api-http.md)                                                                 |

Phản hồi thành công có thể là object, `items` hoặc `data` tùy endpoint, không có envelope chung bắt buộc. HTTP pipeline này không tự áp dụng cho event Socket.IO; typing có validation/rate/session checks riêng.

## 5. Luồng xác thực và thay đổi phiên

1. Đăng ký: AuthService kiểm trùng, băm password/OTP → UsersAuthService → transaction User chờ + OTP. Sau commit mới gọi SMTP; nếu gửi thất bại theo boolean trả về thì xóa user vừa tạo để bù. DB và SMTP không commit nguyên tử cùng nhau.
2. Xác minh OTP: claim một lượt thử bằng SQL có điều kiện hạn/lượt; transaction consume OTP + kích hoạt User + tạo Session. Login dùng password verification và tạo Session qua facade.
3. Session chỉ lưu SHA-256 của refresh token. Access JWT gắn `sessionId`; controller đặt refresh vào cookie signed/HttpOnly/`SameSite=Lax`/path `/api/v1/auth`, Secure khi production, không đưa refresh vào JSON cho browser.
4. Request bảo vệ dùng AccessSessionService đọc session và trạng thái user. Refresh xác minh token/hash, transaction claim revoke session cũ + tạo mới; sau commit emit `auth.session.revoked` để gateway ngắt socket phiên cũ.
5. Gateway chỉ join `user:{userId}`; session ID ở `client.data` để lọc socket khi revoke, không có room phiên riêng trong source. Reuse token cũ trong grace 20 giây trả `401`, không phát lại credentials; ngoài grace có nhánh revoke toàn user và `403`.
6. Frontend khởi động bằng refresh rồi `/auth/me`, giữ access trong RAM. Một Promise dùng chung, BroadcastChannel và Web Locks phối hợp giữa tab khi được hỗ trợ. Generation/authEpoch và AbortController chặn kết quả của phiên cũ cập nhật UI. Chúng không tạo bảo đảm chống race tuyệt đối khi thiếu API trình duyệt hoặc mất response.

Nguồn: [AuthService](../../backend/src/modules/auth/auth.service.ts), [UsersRepository](../../backend/src/modules/users/users.repository.ts), [AuthController](../../backend/src/modules/auth/auth.controller.ts), [API client](../../frontend/src/shared/api/client.ts), [App](../../frontend/src/app/app.tsx). Hạn JWT cấu hình độc lập với Session/cookie đang cứng 7 ngày; chính sách đầy đủ ở [07](07-xac-thuc-va-bao-mat.md).

## 6. Luồng bài viết → domain event → thông báo

```mermaid
sequenceDiagram
  participant C as Client
  participant S as PostsService
  participant D as PostgreSQL
  participant B as EventEmitter2
  participant N as NotificationsListener
  participant G as EventsGateway
  C->>S: Tạo bài / tương tác đã qua HTTP guard
  S->>S: Kiểm user, quyền root/nguồn và media
  S->>D: Repository transaction: dữ liệu + counters
  D-->>S: Commit
  S->>B: emit domain event khi đủ điều kiện
  B->>N: Gọi listener trong process
  Note over S,N: Service không await hoàn tất listener async
  S-->>C: Projection thành công
  N->>D: Tạo / touch Notification nếu phù hợp
  N->>N: Kiểm lại quyền preview
  N->>G: notification:new và unread-count
  G-->>C: Emit tới room user người nhận
```

Tạo reply kế thừa quyền root, quote/repost chỉ chấp nhận nguồn xem công khai. Các mutation chính và counter commit trong repository trước khi emit; không có OutboxEvent ghi cùng transaction. Crash giữa commit và emit hoặc listener lỗi có thể để dữ liệu chính đã ghi nhưng thiếu thông báo. Listener hiện bắt/log lỗi, không có queue retry bền vững.

`post.created` chỉ được emit cho bài không có parent và không PRIVATE; listener dùng `isRootPost` để gửi `feed:new-post` tới follower online, không ghi Notification cho mỗi bài mới. `post.liked`/`post.replied`/`post.reposted`/`post.quoted` và `user.followed` tạo thông báo theo quy tắc riêng; [04](04-backend-va-nghiep-vu.md) mô tả dedup, counter và quyền. Khi đọc HTTP hoặc push realtime, preview bị che nếu mất quyền, nhưng row/unread chưa đọc vẫn tồn tại.

Nguồn: [PostsService](../../backend/src/modules/posts/posts.service.ts), [UsersService](../../backend/src/modules/users/users.service.ts), [event types](../../backend/src/common/events/event-types.ts), [NotificationsListener](../../backend/src/modules/notifications/notifications.listener.ts), [NotificationsService](../../backend/src/modules/notifications/notifications.service.ts). Payload Socket.IO thuộc [08](08-realtime-va-thong-bao.md).

## 7. Luồng nhắn tin và media

1. Mở DIRECT: kiểm hai user active/verified, tạo `directKey` từ hai ID đã sắp xếp; transaction tạo hội thoại + hai participant, uniqueness bảo vệ trùng cặp.
2. Client xin chữ ký/upload ảnh trực tiếp. Khi gửi, service kiểm membership/body/`clientMessageId`. Retry cùng sender/ID ở cùng hội thoại trả tin cũ trước bước xác minh media mới; payload mới không được so fingerprint như HTTP idempotency.
3. Với tin mới có ảnh, MessageMediaService xác minh prefix/chữ ký, gọi Cloudinary lấy metadata trước transaction. Repository khóa advisory theo publicId theo thứ tự ổn định, kiểm reservation xóa rồi ghi Message + MessageMedia + cập nhật Conversation trong transaction. Unique sender/clientMessageId là lớp chống trùng bền trong DB.
4. Sau commit, MessagingService nạp response rồi push trực tiếp qua EventsGateway tới hai user và unread-count cho recipient. Luồng này không đi qua EventEmitter2. Một lỗi đọc/push sau commit có thể làm HTTP thất bại dù tin đã được lưu; retry cùng ID phục hồi bản tin, không phát lại mọi side effect cũ.
5. Typing là luồng Socket.IO tạm thời: gateway riêng validate DTO, giới hạn tần suất, kiểm lại access/session và membership trước relay. Không lưu typing vào DB; khác với tin nhắn có lịch sử REST.

Quyền API hội thoại không biến URL CDN công khai thành URL riêng. REST history/list/unread giúp client đồng bộ sau reconnect, không phải event replay server. Chính sách chi tiết/cleanup reservation nằm ở [09](09-nhan-tin-va-media.md).

Nguồn: [MessagingService](../../backend/src/modules/messaging/messaging.service.ts), [MessagingRepository](../../backend/src/modules/messaging/messaging.repository.ts), [MessageMediaService](../../backend/src/modules/messaging/message-media.service.ts), [typing gateway](../../backend/src/modules/messaging/messaging-typing.gateway.ts), [media client](../../frontend/src/features/inbox/media.ts).

## 8. Ranh giới frontend và phục hồi trạng thái

`main.tsx` mount App; `resolveRoute` quyết định vùng màn hình, App lazy-load Social/People/Inbox. Các vùng dùng React hooks/component và REST client, không import backend hoặc truy cập DB. App tạo socket theo user, chuyển sự kiện qua CustomEvent `mxh:realtime`; shell key theo user để thay vùng state khi đổi tài khoản. Socket recovery phối hợp refresh/reconnect; các màn hình dùng REST để nạp lại dữ liệu cần thiết.

Nguồn: [main](../../frontend/src/main.tsx), [App](../../frontend/src/app/app.tsx), [route resolver](../../frontend/src/shared/routing/routes.ts), [API client](../../frontend/src/shared/api/client.ts), [realtime](../../frontend/src/shared/realtime/socket.ts). Phân cấp component/CSS và chi tiết cập nhật state thuộc [10](10-frontend-va-giao-dien.md).

## 9. Trạng thái, độ bền và giới hạn scale

| Trạng thái                             | Nơi lưu / vòng đời                                                     | Hệ quả kiến trúc                                                             |
| -------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| User/Session/OTP/nội dung/quan hệ/chat | PostgreSQL; vòng đời theo schema/retention                             | Cần migration/backup; [05](05-co-so-du-lieu.md)                              |
| Binary media                           | Cloudinary, DB chỉ giữ tham chiếu                                      | Backup DB không sao lưu binary; không có transaction chung DB/cloud          |
| Room/online socket                     | Socket.IO adapter mặc định + `onlineUsers: Map<userId, Set<socketId>>` | Restart mất kết nối; chỉ phản ánh process này                                |
| Domain event/revocation                | EventEmitter2 trong process                                            | Không lưu/replay, có thể mất notification hoặc revoke cross-process          |
| HTTP idempotency                       | Map, TTL mặc định 5 phút; cleanup 60 giây                              | Restart/replica khác không nhớ key; request dài hơn TTL không có khóa vô hạn |
| HTTP throttle                          | Storage mặc định, không cấu hình shared store trong AppModule          | Nhiều process có bộ giới hạn riêng                                           |
| Typing                                 | WeakMap theo socket, cửa sổ limiter và hàng Promise                    | Không bền, không dùng thay trạng thái tin nhắn                               |
| Access token / refresh coordination    | RAM tab, BroadcastChannel, Web Locks khi hỗ trợ                        | Reload cần lấy lại phiên; không lưu access trong localStorage                |
| Draft văn bản                          | sessionStorage; khóa theo user/ngữ cảnh                                | Không persist File/binary; logout không xóa hết text draft                   |
| Theme                                  | localStorage                                                           | Cấu hình giao diện, không phải thông tin xác thực                            |

Nguồn: [idempotency storage](../../backend/src/common/idempotency/idempotency.service.ts), [gateway](../../backend/src/modules/gateway/events.gateway.ts), [typing](../../backend/src/modules/messaging/messaging-typing.gateway.ts), [API client](../../frontend/src/shared/api/client.ts), [post composer](../../frontend/src/features/social/composer.tsx), [inbox model](../../frontend/src/features/inbox/model.ts), [theme](../../frontend/src/shared/ui/theme.tsx).

Không có adapter phân tán/outbox/event replay được cấu hình trong source. Sticky session không tự đồng bộ domain events, revoke hoặc idempotency. Chưa có benchmark/capacity/SLA; health hiện chỉ trả liveness, không probe DB/SMTP/cloud. Các hạng mục cần bổ sung trước scale và giới hạn module nằm tại [16](16-gioi-han-va-huong-phat-trien.md); [AppService](../../backend/src/app/app.service.ts) là nguồn hợp đồng health.

## 10. Kiểm chứng và cách cập nhật

| Khi thay đổi       | Nguồn cần đối chiếu                                  | Nội dung cập nhật                                     |
| ------------------ | ---------------------------------------------------- | ----------------------------------------------------- |
| Module/facade/DI   | AppModule, từng module và test graph                 | Bảng imports/exports, ví dụ truy cập dữ liệu          |
| HTTP cross-cutting | Bootstrap, guards, interceptor, filter và controller | Thứ tự HTTP, nhánh cache/lỗi, bảng API tại06          |
| Session/socket     | AuthService, AccessSessionService, gateway, api.ts   | Rotation/revocation và bảng RAM/DB; đồng bộ07/08      |
| Mutation/event     | Service → repository → event → listener/mapper       | Vị trí commit, side effect, nguồn quyền; đồng bộ04/09 |
| Build/proxy        | Ba manifest, Vite config, Dockerfile                 | Version range, cổng local và runtime; đồng bộ11/13    |

[Plan 2](plans/2026-12-05-02-kien-truc-va-backend.md) và [báo cáo thực hiện](verification/2026-12-05-plan-02-review.md) ghi phạm vi đối chiếu. Có thể chạy `python3 docs/all/verification/check-documentation.py` và `git diff --check -- docs/all` từ root để kiểm tra tài liệu; chúng không thay thế test ứng dụng hoặc nghiệm thu các luồng trên. Test source được dẫn là bằng chứng về ý định kiểm tra, chưa phải kết quả chạy của lượt này.
