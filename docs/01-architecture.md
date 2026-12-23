# 01. Kiến Trúc Tổng Thể Hệ Thống (Architecture Blueprint)

Tài liệu này định nghĩa kiến trúc tổng thể, ranh giới giữa các hệ thống (Server, Client, Third-party), ma trận công nghệ, quy tắc phân lớp dữ liệu và các quyết định kiến trúc cốt lõi (ADR) của dự án Mạng Xã Hội (MXH).

---

## 1. Sơ Đồ Tổng Quan Hệ Thống (System Overview Diagram)

Repository hiện tại là monorepo npm workspaces, gồm frontend SPA React + TypeScript + Vite và backend NestJS chạy trên Fastify. Hai ứng dụng giao tiếp qua REST `/api/v1` và Socket.IO; upload media đi trực tiếp tới Cloudinary sau khi backend cấp chữ ký. Sơ đồ dưới mô tả source đang có, không khẳng định môi trường production hay topology triển khai đã được provision.

```mermaid
graph TB
    subgraph ClientLayer ["Client Layer (Trình duyệt & Thiết bị)"]
        Browser["React + TypeScript SPA (Vite)<br/>• Fetch REST client<br/>• Session/access token in memory<br/>• Socket.IO Client"]
    end

    subgraph EdgeAndRouting ["Network & Gateway"]
        ReverseProxy["Reverse Proxy / API Gateway<br/>(CORS, Rate Limiting, SSL Termination)"]
    end

    subgraph ServerLayer ["Server Layer (NestJS 12 on Fastify)"]
        direction TB
        HttpApp["Fastify HTTP Engine<br/>• Global Throttler Guard<br/>• AllExceptionsFilter<br/>• Fastify Cookie Plugin"]

        subgraph NestModules ["Core Modules"]
            AuthMod["Auth Module<br/>(Access Session, JWT, Argon2)"]
            PostMod["Posts Module<br/>(Feed, Threads, Counters)"]
            UserMod["Users Module<br/>(Profiles, Follows)"]
            LinkMod["Links Module<br/>(Web Metadata, DNS/IP Validation, RAM Cache)"]
            MediaMod["Media Module<br/>(Cloudinary Signatures)"]
            NotifMod["Notifications Module<br/>(Deduplication, Feed Alert)"]
        end

        EventBus["In-Process Event Bus<br/>(NestJS EventEmitter2)"]
        WsGateway["EventsGateway (Socket.IO)<br/>(User-isolated Rooms: 'user:id')"]
    end

    subgraph DataLayer ["Persistence Layer"]
        PostgresDB[(PostgreSQL 16+<br/>• Prisma 8 ORM<br/>• Temporal Triggers<br/>• CUIDv2 Primary Keys)]
    end

    subgraph ThirdPartyServices ["Third-Party Services"]
        CloudinaryStorage["Cloudinary CDN / Storage<br/>(Images, Videos, Transformations)"]
        ExternalWeb["External Websites<br/>(HTML head / Open Graph / Twitter metadata)"]
        SmtpServer["SMTP Mail Gateway<br/>(OTP Verification, Password Reset)"]
    end

    %% Network flows
    Browser -->|"HTTPS REST (/api/v1/*)<br/>(Bearer Access Token + HttpOnly Cookie)"| ReverseProxy
    Browser <-->|"WSS (WebSocket)<br/>(Handshake Token Auth)"| WsGateway
    Browser -->|"Direct Upload (Signed Multipart)<br/>(Bypass Backend Payload)"| CloudinaryStorage

    ReverseProxy --> HttpApp
    HttpApp --> NestModules

    %% Internal Module & Event Flows
    NestModules -->|"Emit Domain Events<br/>(POST.CREATED, POST.LIKED...)"| EventBus
    EventBus -->|"Async Consume"| NotifMod
    NotifMod -->|"Push Realtime Event"| WsGateway

    %% Database connections
    NestModules -->|"Prisma ORM (Client Queries)"| PostgresDB
    NotifMod -->|"Persist Alerts"| PostgresDB

    %% External integrations
    LinkMod -->|"Bounded HTTP(S), validated DNS/IP"| ExternalWeb
    MediaMod -.->|"Generate HMAC SHA-1 Signatures"| CloudinaryStorage
    AuthMod -.->|"Send OTP / Reset Links (Nodemailer)"| SmtpServer

    classDef client fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0f172a;
    classDef server fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#0f172a;
    classDef db fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#0f172a;
    classDef external fill:#f3e8ff,stroke:#9333ea,stroke-width:2px,color:#0f172a;

    class Browser client;
    class HttpApp,NestModules,EventBus,WsGateway server;
    class PostgresDB db;
    class CloudinaryStorage,SmtpServer external;
```

---

## 2. Ma Trận Công Nghệ (Tech Stack & Vai Trò)

| Tầng (Layer)            | Công nghệ / Thư viện                            | Phiên bản                    | Vai trò & Bài toán giải quyết trong dự án                                                                                         |
| :---------------------- | :---------------------------------------------- | :--------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| **Monorepo**            | npm workspaces + Turborepo                      | npm / ^2.11                  | Quản lý `backend` và `frontend`; Turbo điều phối build, lint, test.                                                               |
| **Frontend**            | React + TypeScript + Vite + React Router        | React 19 / Router 7 / Vite 8 | SPA; `BrowserRouter` cung cấp history và location, còn `resolveRoute` ánh xạ URL sang khu vực UI và chính sách đăng nhập.         |
| **Server state**        | TanStack Query                                  | ^5.108                       | Cache và tải lại một số tài nguyên; các luồng danh sách/tương tác vẫn có state hook riêng khi cần xử lý phân trang hoặc realtime. |
| **Client state**        | Zustand + React hooks + session client          | Zustand ^5.1                 | Store nhỏ cho phiên, số chưa đọc, theme và âm thanh hiệu ứng; state cục bộ vẫn dùng React hooks. Access token ở bộ nhớ.           |
| **UI & Style**          | shadcn/ui source + Tailwind CSS v4              | shadcn CLI / Tailwind ^4     | Component source được quản lý trong `src/shared/ui`; Tailwind chạy qua Vite plugin và dùng semantic tokens, không nhập preflight. |
| **HTTP client**         | Fetch API (`frontend/src/shared/api/client.ts`) | —                            | REST, cookie refresh, retry và single-flight được quản lý bởi client hiện có.                                                     |
| **Client Realtime**     | Socket.IO Client                                | ^4.8                         | Nhận sự kiện realtime và typing qua backend.                                                                                      |
| **Backend Framework**   | NestJS                                          | ^12.0                        | Kiến trúc module phân lớp chuẩn chỉnh (Controller -> Service -> Repository), Dependency Injection, Guards, Pipes.                 |
| **Backend HTTP Engine** | Fastify (`@nestjs/platform-fastify`)            | ^5.12                        | Thay thế Express mặc định, tối ưu throughput xử lý request cao gấp 2–3 lần, giảm memory footprint và CPU overhead.                |
| **Database & ORM**      | PostgreSQL + Prisma ORM                         | v16+ / v8.0-rc               | RDBMS quan hệ chuẩn ACID; Prisma contract quản lý type-safe schema, migrations, quan hệ CUIDv2 và temporal timestamps.            |
| **Security & Auth**     | Argon2 + `@nestjs/jwt` + Fastify Cookie         | ^0.45 / ^12.0 / ^11.1        | Băm mật khẩu kháng GPU cracking (Argon2id), ký/giải mã JWT access token, phát hành HttpOnly Secure Refresh Token.                 |
| **Event Bus**           | `@nestjs/event-emitter` (EventEmitter2)         | ^12.0                        | Xử lý bất đồng bộ in-process: tách biệt nghiệp vụ chính (tạo bài viết/like) khỏi tác vụ phụ (tạo notification, push socket).      |
| **Realtime Gateway**    | Socket.IO (`@nestjs/platform-socket.io`)        | ^4.8 / ^12.1                 | Quản lý WebSocket connection, phân phòng theo user ID (`user:<userId>`), ép ngắt kết nối khi thu hồi phiên (revocation).          |
| **Media Storage**       | Cloudinary SDK                                  | ^2.11                        | Sinh Presigned Upload Signature cho client upload trực tiếp; quản lý CDN, tối ưu chuyển đổi ảnh/video on-the-fly.                 |
| **Email Service**       | Nodemailer                                      | ^10.0                        | Gửi mã xác thực OTP 6 số (đăng ký) và link khôi phục mật khẩu qua SMTP có template HTML responsive.                               |

---

## 3. Bản Đồ Thư Mục & Luật Phân Ranh Giới (Directory Structure & Boundaries)

### 3.1. Cấu Trúc Thư Mục Cấp Cao

```text
├── .github/                  # CI/CD Workflows
├── backend/                  # NestJS API & WebSocket Service
│   ├── src/
│   │   ├── app/              # AppModule, health, kiểm tra DI
│   │   ├── common/           # DTO, HTTP, events, pagination, guard, filter, idempotency
│   │   ├── config/           # Kiểm tra cấu hình môi trường
│   │   ├── infrastructure/   # Adapter gửi mail
│   │   ├── modules/          # Từng nghiệp vụ và unit test tương ứng
│   │   │   ├── auth/         # Phiên, OTP, guard xác thực
│   │   │   ├── gateway/      # Kết nối Socket.IO, phòng cá nhân
│   │   │   ├── links/        # Xem trước liên kết
│   │   │   ├── media/        # Ký upload, quản lý media; http/ đăng ký controller
│   │   │   ├── messaging/    # Hội thoại, tin nhắn, typing
│   │   │   ├── notifications/ # Thông báo và listener
│   │   │   ├── posts/        # Bài viết, quyền xem, tương tác, bộ đếm
│   │   │   └── users/        # Tài khoản, quan hệ; http/ đăng ký controller
│   │   ├── prisma/           # Contract, DB client, PrismaModule
│   │   ├── scripts/          # Seed, dọn dữ liệu, đối soát bộ đếm
│   │   ├── testing/          # Test doubles và integration/ cho PostgreSQL
│   │   └── index.ts          # Entry point bootstrap server (Fastify)
│   ├── migrations/           # Lịch sử migration và snapshot
│   └── e2e/                  # Kiểm thử HTTP với backend đang chạy
├── docs/                     # Hệ thống Playdoc kiến trúc & quy chuẩn dự án
│   ├── 01-architecture.md    # Kiến trúc tổng thể, boundaries, ADR
│   ├── 02-backend-db.md      # Database schema, migrations, auth, services
│   ├── 03-frontend-ui.md     # Cấu trúc component, forms, state management
│   ├── 04-conventions.md     # Coding conventions, git flow, API response specs
│   └── 05-runbook-deploy.md  # Quy trình build, deploy, backup & troubleshooting
├── frontend/                 # React + TypeScript + Vite SPA
│   ├── src/main.tsx          # QueryClientProvider + BrowserRouter bootstrap
│   ├── src/app/              # Ghép màn hình, shell, hook vòng đời và CSS toàn app
│   ├── src/features/         # Giao diện và logic theo nghiệp vụ
│   │   ├── auth/             # Form và hành động xác thực
│   │   ├── inbox/            # messages/, notifications/, thread, media, typing
│   │   ├── links/            # Phân tích và xem trước liên kết
│   │   ├── people/           # Danh bạ, hồ sơ, cài đặt
│   │   ├── search/           # Tìm kiếm và khám phá
│   │   └── social/           # Feed, bài viết, soạn bài, media, thread
│   ├── src/shared/           # api/, lib/, realtime/, routing/, stores/, styles/, ui/
│   ├── public/backgrounds/   # Light and dark SVG wallpapers
│   └── checks/               # Unit, browser-fixture and live acceptance checks
├── tools/                    # Kiểm tra kiến trúc cho cả hai workspace
├── package.json              # npm workspaces and shared quality scripts
└── turbo.json                # Workspace task orchestration
```

### 3.2. Quy Tắc Chiều Mũi Tên (Dependency & Boundary Rules)

Chạy `npm run check:architecture` để kiểm tra import của mã production trong hai thư mục `src`. [Script](../tools/check-architecture.mjs) dùng TypeScript của từng workspace để phân giải đường dẫn. Import kiểu và `import()` với chuỗi tĩnh cũng phải đúng ranh giới nhưng không tạo cạnh trong kiểm tra vòng khởi tạo. Đồ thị này không thay thế test khởi tạo Nest hoặc kiểm thử giao diện.

- **Frontend:** `main.tsx` khởi tạo, `app/` ghép các `features/`, cả hai dùng `shared/`. Feature không import `app/`; `shared/` không import feature. Ưu tiên giữ component/hook nội bộ cạnh màn hình sử dụng. Chẳng hạn, `NoticeRow` và `useNotices` thuộc `features/inbox/notifications/`, không đặt trong `shared/ui/`.
- **Backend:** mỗi nghiệp vụ có module riêng. Chỉ repository trong module truy cập Prisma; không import repository của module khác. `common/`, `infrastructure/`, `prisma/`, `config/` không phụ thuộc `modules/` hoặc `app/`. [UsersHttpModule](../backend/src/modules/users/http/users-http.module.ts) và [MediaHttpModule](../backend/src/modules/media/http/media-http.module.ts) ghép các controller cần guard của Auth. Nhờ đó `AuthModule → UsersModule → MediaModule` không có chiều ngược lại.
- **Kiểm thử:** đặt `*.test.ts` bên cạnh mã backend để `npm test` tự phát hiện. Test cần DB nằm trong `backend/src/testing/integration/` với hậu tố `*.integration.ts` và lệnh chạy riêng. Xem [ma trận kiểm thử](all/12-kiem-thu-va-chat-luong.md).

```mermaid
graph TD
    subgraph FrontendBoundaries ["Frontend Boundaries"]
        Bootstrap["src/main.tsx (QueryClientProvider + BrowserRouter)"]
        AppShell["src/app/app.tsx + src/shared/routing/routes.ts (Shell & route mapping)"]
        QueryCache["src/shared/lib/query-client.ts (TanStack Query)"]
        Stores["src/shared/stores (Zustand)"]
        SharedUI["src/shared/ui + CSS tokens"]
        DomainUI["src/features: social, search, people, inbox, links, auth"]
        ApiClient["src/shared/api/client.ts (REST/session client)"]
        Realtime["src/shared/realtime/socket.ts (Socket.IO client)"]
        Contracts["Typed local request/response contracts"]
    end

    subgraph BackendBoundaries ["Backend Boundaries"]
        Controllers["Controllers (HTTP Endpoints)"]
        Services["Services (Business Logic)"]
        EventBusBE["EventEmitter2 (Domain Events)"]
        PrivateRepo["Private Repository (Module Data Access)"]
        PrismaRepo["PrismaService (Database Access)"]
    end

    Bootstrap --> AppShell
    AppShell --> DomainUI
    DomainUI --> QueryCache
    AppShell --> Stores
    DomainUI --> SharedUI
    DomainUI --> ApiClient
    AppShell --> Realtime
    ApiClient --> Contracts

    Controllers --> Services
    Services --> PrivateRepo
    PrivateRepo --> PrismaRepo
    Services --> EventBusBE

    DomainUI -.->|"❌ CẤM: Import trực tiếp code backend"| Services
    ApiClient -.->|"REST /api/v1"| Controllers
    Realtime -.->|"Socket.IO"| WsGateway
```

1. **Ranh giới Client/Server**: `frontend/` không import từ `backend/src/`. Giao tiếp qua REST `/api/v1` hoặc Socket.IO; request/response contracts TypeScript nằm trong frontend source.
2. **Quy tắc phân vùng Frontend**:
   - `main.tsx` cung cấp `QueryClientProvider` và `BrowserRouter`. React Router quản lý history/location; `routes.ts` vẫn là bộ phân giải URL sang khu vực UI, trạng thái riêng tư và alias route, không khai báo bảng `<Routes>`.
   - Hai màn hình `messages/` và `notifications/` cùng dùng dữ liệu của `features/inbox/`. Request REST đi qua `shared/api/client.ts`; frontend không truy cập database trực tiếp.
   - TanStack Query được dùng cho một số tài nguyên cần cache, retry/refetch hoặc invalidation; các danh sách feed/tin nhắn có xử lý cursor, merge và realtime riêng bằng hooks. Không phải mọi request đều là query.
   - Zustand giữ state chia sẻ nhỏ: session (`auth.store.ts`), số chưa đọc (`inbox.store.ts`), theme (`theme.store.ts`) và âm thanh hiệu ứng (`sound.store.ts`). State tương tác tạm thời tiếp tục ở component/hooks; access token do session client giữ trong bộ nhớ.
   - `shared/ui/` chứa component source shadcn `Button`, `Input`, `Textarea`, `Select`, `Card`, `Badge`, cùng `Avatar` và `ErrorBoundary` riêng. Tailwind CSS v4 dùng semantic tokens; không nhập preflight để giữ styles theo feature.
3. **Quy tắc phân tầng Backend**:
   - **Controllers**: Chỉ tiếp nhận request, validate DTO (thông qua `ValidationPipe`), trích xuất thông tin người dùng từ Decorator (`@CurrentUser()`) và gọi Services tương ứng. Không viết business logic trong Controller.
   - **Services**: Nơi chứa toàn bộ business logic. Thực thi các thao tác đọc/ghi dữ liệu qua repository nội bộ của module; chỉ repository gọi `PrismaService`.
   - **Cross-module Decoupling**: Khi một thao tác ở module này cần kích hoạt hành vi ở module khác (ví dụ: `PostsService` tạo bài viết mới cần gửi thông báo cho follower), service **không gọi trực tiếp** sang service của module khác nếu gây vòng lặp phụ thuộc (`circular dependency`). Thay vào đó, service phát ra **Domain Event** (`this.eventEmitter.emit(...)`) để module đích tự lắng nghe.

---

### 3.3. Frontend: điều hướng, cache và state

`main.tsx` khởi tạo React với `QueryClientProvider` và `BrowserRouter`. `App` dùng `useLocation`/`useNavigate`, trong khi `resolveRoute` xác định area, alias URL và yêu cầu đăng nhập; không có route object tree `<Routes>`.

`shared/lib/query-client.ts` đặt mặc định query stale trong 30 giây, không refetch khi focus và thử lại tối đa một lần trừ lỗi HTTP 4xx. Query chỉ được áp dụng cho một phần dữ liệu (ví dụ resource hồ sơ, một số nội dung social/inbox và link preview). Danh sách cursor hoặc luồng cần reconcile realtime vẫn có hook/state riêng; sự kiện socket có thể invalidate các query inbox. Khi đăng xuất hoặc đổi tài khoản, app clear query cache và reset inbox store.

Zustand có bốn store độc lập, không persist bằng middleware: `auth.store.ts` cho phase/user và trạng thái thao tác phiên; `inbox.store.ts` cho số chưa đọc; `theme.store.ts` cho theme hiện hành; `sound.store.ts` cho bật/tắt âm thanh hiệu ứng. Riêng tùy chọn theme (`mxh:theme`) và âm thanh (`mxh:sound`) được đồng bộ thủ công với `localStorage` và tab khác (theme theo dõi thêm sự kiện đổi theme hệ thống). Token access nằm trong session client memory, không nằm trong store persist.

`components.json` cấu hình shadcn CLI; component source được lưu trong repo để dự án có thể chỉnh sửa và mở rộng. `Button`, `Input`, `Textarea`, `Select`, `Card` và `Badge` dùng Tailwind utilities qua Tailwind CSS v4; `Avatar` và `ErrorBoundary` giữ CSS theo thiết kế dự án. `tokens.css` định nghĩa semantic CSS variables và theme sáng/tối. Tailwind preflight được bỏ qua để tránh thay đổi ngoài ý muốn ở stylesheet theo feature.

---

## 4. Luồng Dữ Liệu Trọng Yếu (Core Data Flows)

### 4.1. Luồng Xác Thực, Session & Single-Flight Token Refresh

Hệ thống sử dụng cơ chế **Dual-Token**:

- **Access Token (JWT)**: Thời hạn cấu hình ngắn, giữ trong bộ nhớ của session client (`frontend/src/shared/api/client.ts`) và gửi qua header `Authorization: Bearer <token>`.
- **Refresh Token**: Thời hạn dài (7 ngày), lưu trong cookie `HttpOnly, Secure, SameSite=Lax`. Trong cơ sở dữ liệu, mã băm SHA-256 của token được lưu trong bảng `Session`.
- **Single-Flight Mechanism**: Khi nhiều request đồng thời gặp lỗi `401 Unauthorized` hoặc khi ứng dụng khởi động lại, frontend gộp tất cả các yêu cầu cấp lại token vào **duy nhất một HTTP call** `/auth/refresh`, ngăn chặn triệt để lỗi race condition xoay vòng token (Token Rotation Desync).

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant FE_App as React/Vite SPA
    participant SF as Session refresh coordination (src/shared/api/client.ts)
    participant BE_Auth as NestJS Auth Controller & Service
    participant DB as PostgreSQL (Session Table)

    %% Đăng nhập
    Note over User, DB: 1. Giai đoạn Đăng nhập (Login)
    User->>FE_App: Nhập Email/Password
    FE_App->>BE_Auth: POST /api/v1/auth/login { email, password }
    BE_Auth->>DB: Truy vấn User & xác thực mật khẩu qua Argon2id
    BE_Auth->>DB: Tạo bản ghi Session mới (lưu SHA-256(RefreshToken), IP, User-Agent)
    BE_Auth-->>FE_App: Trả về Access Token (JSON body) + Set-Cookie: refreshToken (HttpOnly, Secure)
    FE_App->>FE_App: Giữ access token trong session client memory

    %% Truy vấn dữ liệu & Hết hạn Access Token
    Note over User, DB: 2. Truy vấn dữ liệu & Access Token Hết Hạn
    FE_App->>BE_Auth: GET /api/v1/posts/feed (Header: Bearer AccessToken)
    BE_Auth-->>FE_App: 401 Unauthorized (Token hết hạn 15m)

    %% Cơ chế Single-Flight Refresh
    Note over FE_App, DB: 3. Tự Động Làm Mới Token (Single-Flight Token Refresh)
    par Yêu cầu song song 1 (Feed)
        FE_App->>SF: Gọi refreshSession()
    and Yêu cầu song song 2 (Notifications)
        FE_App->>SF: Gọi refreshSession()
    end

    Note over SF: Single-Flight phát hiện có request đang chạy:<br/>Gộp Request 2 chờ cùng Promise của Request 1
    SF->>BE_Auth: POST /api/v1/auth/refresh (Gửi kèm Cookie: refreshToken)
    BE_Auth->>DB: Tìm Session khớp SHA-256(RefreshToken)
    alt Phiên hợp lệ & Chưa bị thu hồi
        BE_Auth->>DB: Xoay vòng Token (Revoke token cũ, ghi nhận SHA-256 token mới)
        BE_Auth-->>SF: Trả về new Access Token + Set-Cookie: new refreshToken
        SF->>FE_App: Cập nhật access token trong session client memory
        SF-->>FE_App: Giải phóng Promise cho cả 2 luồng đang chờ
        FE_App->>BE_Auth: Tự động Retry Request 1 với Bearer Token mới
        FE_App->>BE_Auth: Tự động Retry Request 2 với Bearer Token mới
    else Token không hợp lệ hoặc đã bị Revoked (Phát hiện Tái sử dụng)
        BE_Auth->>DB: Đánh dấu hủy toàn bộ Session của User để đảm bảo an toàn
        BE_Auth-->>SF: 401 Unauthorized (Phiên bị thu hồi)
        SF->>FE_App: Xóa state, chuyển hướng người dùng về trang /login
    end
```

---

### 4.2. Luồng Upload Media Trực Tiếp (Direct-to-Cloudinary via Presigned Signature)

Nhằm bảo vệ server backend khỏi việc xử lý các file nhị phân (binary) cồng kềnh gây nghẽn Event Loop và tốn băng thông, hệ thống áp dụng cơ chế **Presigned Upload Signature**:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Client as React/Vite SPA (Media Composer)
    participant BE as NestJS Media Service
    participant Cloudinary as Cloudinary API / CDN
    participant DB as PostgreSQL (PostMedia Table)

    User->>Client: Chọn ảnh/video (ví dụ: avatar hoặc bài viết kèm ảnh)
    Client->>Client: Kiểm tra client-side (dung lượng, định dạng file hợp lệ)

    %% Bước 1: Xin chữ ký từ Backend
    Note over Client, BE: Bước 1: Xin chữ ký xác thực tải lên
    Client->>BE: GET /api/v1/media/upload-signature?folder=posts&mediaType=image<br/>(Header: Bearer Access Token)
    BE->>BE: Kiểm tra JWT User, tạo timestamp, đường dẫn thư mục mxh/{userId}/posts
    BE->>BE: Tạo chữ ký số HMAC-SHA1 sử dụng CLOUDINARY_API_SECRET
    BE-->>Client: 200 OK { signature, timestamp, apiKey, cloudName, folder, resourceType }

    %% Bước 2: Client upload trực tiếp lên Cloudinary
    Note over Client, Cloudinary: Bước 2: Tải file trực tiếp lên Cloud Storage
    Client->>Cloudinary: POST https://api.cloudinary.com/v1_1/{cloudName}/{resourceType}/upload<br/>(FormData: file, api_key, timestamp, signature, folder)
    Cloudinary->>Cloudinary: Xác minh chữ ký với secret & lưu trữ media
    Cloudinary-->>Client: 200 OK { secure_url, public_id, width, height, duration, format }

    %% Bước 3: Đính kèm metadata vào nghiệp vụ backend
    Note over Client, DB: Bước 3: Lưu trữ Metadata bài viết
    Client->>BE: POST /api/v1/posts<br/>{ content: "Hello world", media: [{ publicId, url, type: "IMAGE", width, height }] }
    BE->>DB: Mở Transaction: Tạo Post + Tạo các bản ghi PostMedia tương ứng
    DB-->>BE: Hoàn tất lưu trữ
    BE-->>Client: 201 Created (Post payload hoàn chỉnh với media CDN URLs)
```

---

### 4.3. Luồng Sự Kiện Bất Đồng Bộ & Thông Báo Thời Gian Thực (Realtime Notification Pipeline)

Toàn bộ các tương tác (Like, Reply, Repost, Quote, Follow) đều tuân theo mô hình **Event-Driven**: nghiệp vụ chính hoàn tất trước, các tác vụ phụ trợ (ghi nhận thông báo, bắn WebSocket) được tách biệt hoàn toàn qua In-Process Event Bus (`EventEmitter2`).

```mermaid
sequenceDiagram
    autonumber
    actor UserA as Người tương tác (User A)
    participant PostsCtrl as Posts Controller / Service
    participant DB as PostgreSQL
    participant EventBus as In-Process Event Bus (EventEmitter2)
    participant NotifListener as Notifications Listener
    participant WsGateway as EventsGateway (Socket.IO)
    actor UserB as Tác giả nhận tin (User B)

    UserA->>PostsCtrl: POST /api/v1/posts/:id/like (Header: Bearer Token User A)
    PostsCtrl->>DB: Thực thi Transaction: Thêm PostLike & Tăng likeCount trong Post (Atomic)
    DB-->>PostsCtrl: Transaction Success

    %% Phát Domain Event
    PostsCtrl->>EventBus: emit(POST_EVENTS.LIKED, { postId, postAuthorId: UserB, actorId: UserA })
    PostsCtrl-->>UserA: 200 OK { liked: true, likeCount: N } (Phản hồi tức thì)

    %% Xử lý sự kiện bất đồng bộ
    Note over EventBus, WsGateway: Xử lý Side-Effect Bất Đồng Bộ
    EventBus->)NotifListener: handlePostLiked(event)

    alt UserA == UserB (Tự like bài của mình)
        NotifListener->>NotifListener: Bỏ qua (không tạo thông báo)
    else UserA != UserB
        NotifListener->>DB: Kiểm tra deduplication (tránh spam thông báo lặp lại)
        NotifListener->>DB: Tạo bản ghi Notification mới (type: LIKE, recipientId: UserB, actorId: UserA)

        NotifListener->>WsGateway: Kiểm tra isUserOnline(UserB.id)
        alt User B đang trực tuyến (Có kết nối WebSocket)
            WsGateway->>UserB: emit to room "user:UserB.id"<br/>Event: "notification:new" { id, type, actor, post, createdAt }
            Note over UserB: Chuông thông báo nhảy số đỏ tức thì trên UI
        else User B đang ngoại tuyến
            Note over NotifListener: Thông báo đã được lưu trong DB, sẽ tải khi User B mở lại app
        end
    end
```

---

### 4.4. Xem trước liên kết web — cập nhật 17/12/2026

Frontend dùng chung LinkPreview trong bài viết và nhắn tin, gọi `GET /api/v1/links/preview` khi thẻ gần vùng xem. LinksModule tải HTML tới hết head qua kết nối HTTP(S) có kiểm URL/DNS/IP và ghim địa chỉ, trích Open Graph/Twitter/HTML bằng parse5, rồi cache RAM. Luồng metadata tách khỏi request lưu nội dung và transaction DB; không đổi schema hay Socket.IO payload. Xem [chuyên đề](all/link-previews.md) và [hợp đồng API](all/06-api-http.md).

## 5. Quyết Định Kiến Trúc Quan Trọng (Lightweight ADRs)

Dưới đây là các quyết định kỹ thuật cốt lõi giúp đội ngũ hiểu rõ lý do kiến trúc được lựa chọn và giữ vững tính nhất quán của mã nguồn:

### ADR-01: Áp dụng Monorepo với Turborepo thay vì Tách Thành Nhiều Repository (Multi-Repo)

- **Ngữ cảnh**: Monorepo này chứa frontend React/Vite và backend API, phát triển cùng một REST/Socket.IO contract.
- **Quyết định**: Quản lý source bằng npm workspaces; Turborepo điều phối các lệnh build, lint và test hiện có.
- **Lý do**:
  1. Cho phép phát triển tính năng trọn gói (Full-stack feature) trong **duy nhất một Git Commit / Pull Request**, giảm thiểu tối đa rủi ro lệch phiên bản API contract giữa frontend và backend.
  2. Tận dụng cơ chế caching tác vụ của Turborepo (`turbo run build`, `turbo run test`) giúp tốc độ CI/CD nhanh vượt trội.
  3. Quản lý đồng nhất quy chuẩn linter, script cấu hình và chia sẻ schema giữa các bên.
- **Hệ quả**: Cần quy định nghiêm ngặt luật biên giới (Boundaries Rule) để lập trình viên không `import` nhầm file nội bộ giữa hai thư mục.

---

### ADR-02: Sử dụng Fastify Engine thay vì Express mặc định trên NestJS

- **Ngữ cảnh**: Mạng xã hội có đặc thù đọc/ghi liên tục (feed polling, cursor pagination, counter update), đòi hỏi throughput xử lý I/O cao.
- **Quyết định**: Cấu hình NestJS khởi chạy trên nền tảng `@nestjs/platform-fastify` kết hợp `@fastify/cookie`.
- **Lý do**:
  1. **Hiệu năng vượt trội**: Fastify có khả năng xử lý lượng request/giây cao hơn từ **2 đến 3 lần** so với Express nhờ bộ parser JSON tối ưu và cấu trúc routing tree hiệu quả.
  2. **Tiết kiệm tài nguyên máy chủ**: Giảm áp lực tiêu hao RAM và CPU trên Node.js process khi tải lượng lớn request đồng thời.
- **Hệ quả / Đánh đổi**: Một số middleware Express truyền thống không tương thích trực tiếp, phải sử dụng hệ sinh thái plugin chuẩn của Fastify (ví dụ: dùng `@fastify/cookie` thay cho `cookie-parser`).

---

### ADR-03: Chiến Lược Dual-Token Xác Thực + Lưu Session Trong Database + Single-Flight Refresh ở Frontend

- **Ngữ cảnh**: Cần giải quyết bài toán cân bằng giữa trải nghiệm mượt mà (người dùng không bị văng phiên), bảo mật tối đa (chống tấn công XSS/CSRF) và khả năng thu hồi phiên tức thời (khi đổi mật khẩu hoặc bị lộ tài khoản).
- **Quyết định**:
  1. Access Token lưu trong bộ nhớ của session client; không ghi token vào `localStorage` hay `sessionStorage`.
  2. Refresh Token (7 ngày) lưu trong **HttpOnly, Secure, SameSite=Lax Cookie**.
  3. Backend lưu mã băm **SHA-256 của Refresh Token** vào bảng `Session` trong PostgreSQL, kèm thông tin thiết bị (`userAgent`, `ipAddress`).
  4. Frontend dùng fetch/session client tại `frontend/src/shared/api/client.ts` để gộp và xử lý refresh; không dùng Axios interceptor.
- **Lý do**:
  1. **Chống XSS đánh cắp quyền truy cập lâu dài**: Kẻ tấn công không thể đọc cookie `HttpOnly` qua JavaScript. Nếu Access Token trong RAM bị đánh cắp, nó cũng sẽ hết hạn sau tối đa 15 phút.
  2. **Khả năng kiểm soát phiên**: Khi người dùng ấn "Đăng xuất" hoặc "Đổi mật khẩu", backend chỉ cần đánh dấu `isRevoked = true` trong DB và phát lệnh qua WebSocket ngắt kết nối client ngay lập tức.
  3. **Xử lý triệt để race condition**: Khi người dùng mở nhiều tab hoặc nhiều component gọi API đồng thời lúc token hết hạn, `singleFlight` đảm bảo chỉ có đúng 1 lệnh refresh được gửi đi, tránh tình trạng token mới ghi đè làm vô hiệu hóa token của request kế tiếp.

---

### ADR-04: Upload Media Trực Tiếp Lên Cloudinary qua Presigned Signature (Bypass Backend API)

- **Ngữ cảnh**: Người dùng đăng tải nhiều ảnh có độ phân giải cao hoặc video dung lượng lớn vào bài viết.
- **Quyết định**: Client xin chữ ký (HMAC SHA-1 Signature) từ backend, sau đó gửi trực tiếp file từ trình duyệt lên Cloudinary API. Backend chỉ lưu trữ metadata (`publicId`, `url`, `type`, `dimensions`).
- **Lý do**:
  1. **Không nghẽn Node.js Event Loop**: Backend không phải tiếp nhận và xử lý dòng dữ liệu nhị phân (binary stream), giữ server luôn phản hồi nhanh chóng cho các API dữ liệu nghiệp vụ.
  2. **Tối ưu băng thông máy chủ**: Giảm 100% chi phí băng thông tải lên tải xuống media trên server chính.
  3. **Tận dụng CDN toàn cầu của Cloudinary**: Tự động nén ảnh theo định dạng tối ưu của thiết bị (WebP, AVIF) và resize linh hoạt.
- **Hệ quả**: Cần cơ chế dọn dẹp (cleanup/reconcile) các file rác trên Cloudinary nếu người dùng upload ảnh lên Cloudinary thành công nhưng hủy không nhấn đăng bài viết.

---

### ADR-05: Sử Dụng In-Process Event Bus (NestJS EventEmitter2) cho Side-Effects

- **Ngữ cảnh**: Các thao tác tương tác mạng xã hội (thả like, bình luận, đăng bài) đòi hỏi phản hồi cực nhanh cho người dùng, nhưng lại kéo theo nhiều tác vụ phụ trợ (ghi notification, gửi thông báo real-time qua Socket, cập nhật feed cho follower).
- **Quyết định**: Sử dụng `@nestjs/event-emitter` để kích hoạt các sự kiện domain in-process. Controller/Service trả kết quả HTTP 200/201 ngay sau khi hoàn tất cập nhật dữ liệu cốt lõi; các listener phụ trợ sẽ chạy ngầm độc lập.
- **Lý do**:
  1. **Đảm bảo tính phản hồi (Low Latency)**: Tác vụ chính không bị chậm lại bởi các tác vụ phụ.
  2. **Loose Coupling (Phân tách mã nguồn)**: Module `Posts` không cần biết chi tiết cách thức hoạt động hay dependency của module `Notifications` hay `Gateway`.
  3. **Dễ dàng mở rộng trong tương lai**: Nếu hệ thống tăng trưởng thành nhiều cụm server (Cluster), Event Bus này có thể được chuyển đổi liền mạch sang Redis Pub/Sub hoặc Message Queue (RabbitMQ / BullMQ) mà không cần cấu trúc lại code nghiệp vụ ở tầng Service.

---

### ADR-06: Frontend SPA React + Vite

- **Ngữ cảnh**: Client là SPA React + TypeScript được build bằng Vite; source được nhóm theo các miền `social/`, `search/`, `people/`, `inbox/`, `messages/`, `notifications/` và dùng chung một số UI primitive.
- **Quyết định**:
  1. Dùng React Router `BrowserRouter` cho browser history/location; `frontend/src/shared/routing/routes.ts` ánh xạ URL sang khu vực UI và access policy, còn `frontend/src/app/app.tsx` làm app shell/session lifecycle.
  2. Dùng `frontend/src/shared/api/client.ts` làm REST/session client; `frontend/src/shared/realtime/socket.ts` và realtime bus làm Socket.IO event wiring.
  3. Dùng TanStack Query cho một phần tài nguyên server-state, Zustand cho bốn state store chia sẻ nhỏ, và React hooks cho state cục bộ hoặc logic phân trang/realtime đặc thù.
  4. Dùng component source shadcn trong `frontend/src/shared/ui/`, Tailwind CSS v4 và semantic CSS tokens làm nền tảng UI dùng chung; `components.json` là cấu hình cho shadcn CLI.
- **Hệ quả**: Dữ liệu từ backend đi qua REST/Socket.IO contracts; tests và acceptance checks nằm trong `frontend/checks/`. Hướng dẫn build, test và triển khai SPA nằm tại `frontend/README.md`.
