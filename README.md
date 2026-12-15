<div align="center">

<img src="frontend/public/mark.svg" alt="Biểu trưng MXH" width="68" height="68">

# MXH

**Ứng dụng web mạng xã hội tiếng Việt dành cho tài khoản cá nhân — chia sẻ bài viết kèm media, thảo luận theo luồng, theo dõi hồ sơ, nhận thông báo và nhắn tin trực tiếp realtime.**

[![Node](https://img.shields.io/badge/Node-%3E%3D22.18.0-286f65?style=flat-square&logo=nodedotjs&logoColor=white)](package.json)
[![React](https://img.shields.io/badge/React-19-286f65?style=flat-square&logo=react&logoColor=white)](frontend/package.json)
[![NestJS](https://img.shields.io/badge/NestJS-12-23523a?style=flat-square&logo=nestjs&logoColor=white)](backend/package.json)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma%208%20RC-23523a?style=flat-square&logo=postgresql&logoColor=white)](docs/all/05-co-so-du-lieu.md)
[![CI](https://img.shields.io/badge/CI-Quality%20Workflow-23523a?style=flat-square&logo=githubactions&logoColor=white)](.github/workflows/quality.yml)

</div>

[Tính năng](#tính-năng) · [Chạy cục bộ](#chạy-cục-bộ) · [Kiến trúc và công nghệ](#kiến-trúc-và-công-nghệ) · [Cấu trúc repository](#cấu-trúc-repository) · [Kiểm thử và chất lượng](#kiểm-thử-và-chất-lượng) · [Build và triển khai](#build-và-triển-khai) · [Tài liệu](#tài-liệu)

MXH là monorepo mã nguồn gồm giao diện SPA (**React 19 + TypeScript + Vite 8**) và máy chủ (**NestJS 12 + Fastify 5 + Socket.IO**) lưu trữ trên **PostgreSQL** qua **Prisma 8 RC**. Giao diện sử dụng phông chữ **Noto Sans** phục vụ cục bộ, tông xanh ngọc (`#286f65` sáng / `#83c5b5` tối), tự động theo chế độ màu hệ thống và cho phép chuyển đổi sáng/tối trên cả máy tính lẫn điện thoại.

> **Trạng thái phân phối:** Repository này phân phối dưới dạng mã nguồn để tự chạy cục bộ hoặc tự triển khai; hiện chưa có bản demo công khai hay gói phát hành sẵn.

<p align="center">
  <img src="docs/images/frontend/compose.jpg" alt="Màn hình soạn bài viết mới của MXH ở chế độ sáng trên máy tính với bộ chọn phạm vi người xem Công khai và bộ đếm ký tự" width="100%">
</p>
<p align="center"><sub>Soạn bài viết ở chế độ sáng trên máy tính — chọn phạm vi xem (<strong>Công khai</strong>, <strong>Người theo dõi</strong>, <strong>Chỉ mình tôi</strong>), đính kèm media và theo dõi giới hạn ký tự.</sub></p>

<details>
<summary>Xem thêm giao diện chế độ tối và màn hình di động (390 px)</summary>

<p align="center">
  <img src="docs/images/frontend/dark.jpg" alt="Màn hình Bảng tin của MXH ở chế độ tối trên máy tính hiển thị bài viết vừa đăng cùng các thao tác trả lời, thích, đăng lại, trích dẫn và lưu bài" width="100%">
</p>
<p align="center"><sub>Bảng tin ở chế độ tối trên máy tính — bài viết mới xuất hiện ở đầu dòng thời gian cùng thanh điều hướng bên trái và vùng gợi ý bên phải.</sub></p>

| Thông báo trên di động (390 px)                                                                                                                                    | Hội thoại trực tiếp trên di động (390 px)                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/images/frontend/alerts.jpg" width="260" alt="Màn hình Thông báo trên di động hiển thị các hoạt động chia sẻ, trích dẫn, trả lời và nút Đọc tất cả"> | <img src="docs/images/frontend/chat.jpg" width="260" alt="Màn hình Tin nhắn trực tiếp trên di động giữa hai tài khoản kèm chỉ báo đang nhập và thanh điều hướng dưới cùng"> |

</details>

## Tính năng

| Mảng          | Khả năng đã triển khai                                                                                                                                                                                                                                                                       | Phạm vi và lưu ý                                                                                                       |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Tài khoản** | Đăng ký, xác minh email bằng OTP 6 số (hiệu lực 5 phút), gửi lại mã, đăng nhập, đặt lại và đổi mật khẩu, phiên JWT kết hợp refresh cookie ký (`HttpOnly`, `SameSite=Lax`), đồng bộ phiên nhiều tab.                                                                                          | Chỉ hỗ trợ tài khoản email/mật khẩu; chưa có OAuth hay màn hình quản trị.                                              |
| **Bài viết**  | Đăng bài tối đa 2.000 ký tự và 10 tệp media (ảnh ≤ 10 MiB; video/audio ≤ 100 MiB mỗi tệp), trả lời nhiều tầng, trích dẫn (quote), đăng lại (repost), thích, lưu bài, chỉnh sửa và xóa.                                                                                                       | Ba mức hiển thị: **Công khai**, **Người theo dõi**, **Chỉ mình tôi**. Quyền xem chuỗi trả lời luôn kế thừa từ bài gốc. |
| **Khám phá**  | Khách đọc `/explore`, tìm bài viết/tài khoản, xem hồ sơ công khai; bảng tin người theo dõi (`/`), lọc bài có ảnh/video, phân trang theo con trỏ; trang cá nhân với avatar, ảnh bìa, danh sách người theo dõi và đang theo dõi.                                                               | Media lưu trên Cloudinary qua cơ chế ký upload trực tiếp từ trình duyệt.                                               |
| **Hộp thư**   | Hội thoại trực tiếp hai người (văn bản 2.000 ký tự + tối đa 5 ảnh JPEG/PNG/WebP/GIF ≤ 10 MiB/ảnh), chống gửi trùng khi retry (`clientMessageId` / `Idempotency-Key`), chỉ báo đang nhập, số tin chưa đọc và thông báo (`LIKE`, `REPLY`, `REPOST`, `QUOTE`, `FOLLOW`) realtime qua Socket.IO. | Chỉ hỗ trợ hội thoại trực tiếp 2 thành viên; chưa có chat nhóm, thu hồi tin hay mã hóa đầu cuối.                       |
| **Giao diện** | Tiếng Việt đầy đủ với Noto Sans cục bộ (400/500/600), chế độ sáng/tối theo thiết bị và lưu `localStorage`, bố cục responsive (≥ 1.180 px đến ≤ 730 px), lưu bản nháp văn bản trong `sessionStorage`, hỗ trợ bàn phím và `prefers-reduced-motion`.                                            | Chi tiết giới hạn hiện tại và lộ trình được ghi tại [tài liệu giới hạn](docs/all/16-gioi-han-va-huong-phat-trien.md).  |

## Chạy cục bộ

Các lệnh dưới đây chạy từ **thư mục gốc repository**, trừ bước khởi tạo cơ sở dữ liệu thực hiện trong `backend/`.

### Điều kiện tiên quyết

Chuẩn bị sẵn các thành phần sau trước khi khởi động backend:

- **Node.js `>=22.18.0`** và **npm `11.19.0`** (khớp khai báo `packageManager` và cấu hình CI).
- **PostgreSQL** cùng một database rỗng dành riêng cho phát triển local (tài liệu nội bộ dùng PostgreSQL 16+; repo không kèm container tạo sẵn DB).
- **Cloudinary** (cấp tên cloud, API key và API secret) để ký upload và quản lý media.
- **SMTP** để gửi mã OTP email. Schema kiểm tra cấu hình tại [`backend/src/config/env.validation.ts`](backend/src/config/env.validation.ts) hiện chỉ chấp nhận:
  - `SMTP_HOST`: `mailhog` hoặc `smtp.gmail.com`
  - `SMTP_PORT`: `1025`, `587` hoặc `465`
  - `SMTP_USER`: địa chỉ email hợp lệ
- _(Tùy chọn cho kiểm thử trình duyệt)_ **Playwright Chromium** (`npx playwright install chromium --only-shell`).

> **Lưu ý khởi động:** Backend xác thực toàn bộ biến môi trường PostgreSQL, JWT, cookie, SMTP và Cloudinary ngay lúc boot; không có chế độ bỏ qua cấu hình SMTP/Cloudinary khi khởi chạy `AppModule`.

### 1. Cài đặt dependency

```sh
npm ci
```

Lệnh này dùng `package-lock.json` ở thư mục gốc cùng npm workspaces để cài đặt cả `backend` và `frontend`, đồng thời thiết lập Husky hooks.

### 2. Cấu hình biến môi trường

Tạo file cấu hình từ bản mẫu nếu chưa tồn tại (không ghi đè file hiện có):

```sh
test -e backend/.env || cp backend/.env.example backend/.env
test -e frontend/.env.local || cp frontend/.env.example frontend/.env.local
```

Điền các nhóm biến bắt buộc trong `backend/.env`:

| Nhóm cấu hình          | Biến cần thiết                                                                  | Ghi chú                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Cơ sở dữ liệu**      | `DATABASE_URL`                                                                  | Chuỗi kết nối PostgreSQL của database phát triển riêng.                                        |
| **Máy chủ & CORS**     | `PORT`, `CORS_ORIGIN`                                                           | Mẫu `backend/.env.example` đặt `PORT=3001` và `CORS_ORIGIN=http://localhost:3000`.             |
| **Phiên & bảo mật**    | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`                      | Thay toàn bộ chuỗi mẫu; `COOKIE_SECRET` bắt buộc **tối thiểu 32 ký tự**.                       |
| **Email OTP (SMTP)**   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Chỉ nhận `mailhog` / `smtp.gmail.com` và cổng `1025` / `587` / `465` theo validation hiện tại. |
| **Media (Cloudinary)** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`          | Bắt buộc để ký upload trực tiếp và xác minh/xóa media phía máy chủ.                            |

> **Đồng bộ cổng proxy Vite:** `backend/.env.example` đặt `PORT=3001`, trong khi proxy Vite mặc định trỏ tới cổng `5000`. Nếu giữ `PORT=3001` ở backend, cập nhật `frontend/.env.local` thành:
>
> ```dotenv
> MXH_BACKEND_URL=http://localhost:3001
> VITE_API_ORIGIN=
> ```
>
> Giữ `VITE_API_ORIGIN` để trống khi chạy cùng origin qua proxy. Không đặt bí mật vào biến `VITE_*` và không commit file môi trường thật. Chi tiết các biến tùy chọn và xử lý lỗi xem tại [hướng dẫn cài đặt](docs/all/11-cai-dat-va-cau-hinh.md).

### 3. Khởi tạo schema cơ sở dữ liệu

Đảm bảo `DATABASE_URL` trong `backend/.env` trỏ tới database PostgreSQL cục bộ rỗng, sau đó phát Prisma contract và kiểm tra danh sách migration trước khi áp dụng:

```sh
cd backend
npm run contract:emit
npx --no-install prisma migration status
npx --no-install prisma db migrate --show
```

Khi đã xác nhận đúng database đích và các migration sẽ chạy:

```sh
npx --no-install prisma db migrate
cd ..
```

Repository sử dụng **Prisma 8 RC** đã khóa (`prisma@8.0.0-rc.15`, `@prisma/orm-postgres@8.0.0-rc.11`) cùng các migration lịch sử trong `backend/migrations/`. Không thay bằng lệnh `prisma migrate dev/deploy` của phiên bản khác; chỉ dùng `prisma migration plan` khi có thay đổi trên `backend/src/prisma/contract.prisma`.

### 4. Nạp dữ liệu mẫu (tùy chọn)

Từ thư mục gốc, kiểm tra bộ dữ liệu mẫu, xem trước thống kê và nạp vào database local đã migrate:

```sh
npm run seed:check -w backend
npm run seed -w backend -- --dry-run
npm run seed -w backend
```

Seed tạo **19 tài khoản**, **hơn 100 bài viết** cùng quan hệ theo dõi, trả lời, trích dẫn, repost, thích, lưu bài, thông báo và mẫu OTP hết hạn.

- **Tài khoản demo đã xác minh:** `minhthu@example.test` · mật khẩu: `Demo1234!`
- Có thể đặt biến `SEED_PASSWORD` trước lần chạy đầu để đổi mật khẩu mẫu. Script từ chối chạy trên `NODE_ENV=production` hoặc host DB không phải loopback (trừ khi truyền `--allow-remote` cho DB thử nghiệm). Chi tiết xem tại [backend/README.md](backend/README.md).

### 5. Khởi động và kiểm tra kết quả

Chạy cả hai workspace qua Turborepo:

```sh
npm run dev
```

<details>
<summary>Hoặc chạy riêng backend và frontend ở hai terminal</summary>

Terminal 1 (từ thư mục gốc):

```sh
npm run dev -w backend
```

Terminal 2 (từ thư mục gốc):

```sh
npm run dev -w frontend
```

</details>

Khi khởi động thành công:

- **Giao diện web:** mở `http://localhost:3000` (Vite dùng `strictPort: 3000`). Truy cập `http://localhost:3000/explore` để đọc bài công khai ngay với tư cách khách, hoặc `http://localhost:3000/login` để đăng nhập bằng tài khoản mẫu `minhthu@example.test`.
- **Kiểm tra backend (liveness):**

  ```sh
  curl http://localhost:3001/api/v1/health
  ```

  Phản hồi mong đợi (với `PORT=3001`):

  ```json
  {
    "status": "ok",
    "message": "Backend with NestJS & Fastify is running!",
    "timestamp": "2026-12-15T00:00:00.000Z"
  }
  ```

> **Giới hạn health check:** `/api/v1/health` chỉ xác nhận tiến trình HTTP NestJS đang phản hồi, **không** kiểm tra kết nối tới PostgreSQL, SMTP hay Cloudinary. Để xác nhận proxy và DB hoạt động end-to-end, hãy mở `/explore` trên trình duyệt và kiểm tra các yêu cầu `/api/v1/...` trả về dữ liệu JSON thay vì trang HTML.

## Kiến trúc và công nghệ

```mermaid
flowchart LR
  Browser["Trình duyệt (React 19 SPA)"]
  Proxy["Vite proxy (local) / Reverse proxy (deploy)"]
  API["Backend NestJS 12 + Fastify 5"]
  WS["Socket.IO Gateway"]
  DB[("PostgreSQL")]
  SMTP["SMTP (Nodemailer)"]
  Cloud["Cloudinary API / CDN"]

  Browser -->|"/api/v1 (REST)"| Proxy
  Browser <-->|"/socket.io (WebSocket)"| Proxy
  Proxy --> API
  Proxy <--> WS
  API -->|"Prisma 8 RC"| DB
  API -->|"Gửi mã OTP"| SMTP
  API -->|"Ký upload & quản lý media"| Cloud
  Browser -->|"Signed direct upload"| Cloud
```

| Thành phần        | Công nghệ & phiên bản khai báo                                                                      | Vai trò                                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Monorepo**      | npm workspaces (`npm@11.19.0`), Turborepo (`^2.11.10`)                                              | Quản lý hai workspace `backend` và `frontend`, điều phối `dev`/`build`/`lint`/`test`.             |
| **Frontend**      | React `^19.2.8`, TypeScript `^5.9.3`, Vite `^8.3.8`, Socket.IO Client `^4.8.4`                      | SPA tiếng Việt, CSS tokens sáng/tối, phông Noto Sans cục bộ.                                      |
| **Backend**       | NestJS `^12.0.3`, Fastify `^5.12.5`, TypeScript `^6.0.3`, Socket.IO `^4.8.4`                        | REST API `/api/v1`, xác thực JWT + Argon2 + cookie ký, throttling, idempotency, realtime gateway. |
| **Dữ liệu**       | PostgreSQL, Prisma CLI `8.0.0-rc.15`, `@prisma/orm-postgres` `8.0.0-rc.11`                          | Contract schema, migration và truy vấn có kiểu.                                                   |
| **Tích hợp**      | Cloudinary `^2.11.0`, Nodemailer `^10.0.10`                                                         | Ký upload & lưu trữ media, gửi email OTP.                                                         |
| **Chất lượng mã** | Biome `^2.6.9`, ESLint 9 (`--max-warnings=0`), `node:test`, Playwright `^1.65.1`, Husky, Commitlint | Định dạng, kiểm tra tĩnh, unit/transport/integration/browser tests và CI GitHub Actions.          |

> **Lưu ý runtime backend:** Lệnh `npm run build -w backend` chỉ emit Prisma contract và kiểm tra kiểu (`tsc --noEmit`), không xuất bundle `dist` JavaScript. Backend chạy trực tiếp mã nguồn TypeScript qua `@swc-node/register/esm-register`.

## Cấu trúc repository

| Đường dẫn             | Nội dung                                                                                                                                                              |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/`       | Điều hướng (`routes.ts`, `app.tsx`), xác thực, bài viết (`social/`), hồ sơ (`people/`), hộp thư (`inbox/`), realtime và chế độ màu (`theme.tsx`, `tokens.css`).       |
| `frontend/checks/`    | Unit tests (`*.test.ts`) và các kịch bản kiểm thử trình duyệt / giao diện với Playwright (`*.mjs`).                                                                   |
| `frontend/public/`    | Biểu trưng `mark.svg` và bộ phông chữ Noto Sans cục bộ (`fonts/`).                                                                                                    |
| `backend/src/`        | Các module nghiệp vụ (`auth`, `users`, `posts`, `messaging`, `notifications`, `media`, `mail`, `gateway`), cấu hình, Prisma contract và script vận hành (`scripts/`). |
| `backend/migrations/` | Các migration lịch sử, snapshot và metadata của Prisma 8 RC.                                                                                                          |
| `backend/e2e/`        | Kiểm thử hợp đồng HTTP black-box với backend đang chạy.                                                                                                               |
| `docs/`               | Báo cáo phân tích thiết kế, bộ tài liệu kỹ thuật đầy đủ (`docs/all/`) và ảnh chụp giao diện (`docs/images/`).                                                         |
| `design.md`           | Quy tắc màu sắc, phông chữ, breakpoint bố cục và tiêu chí kiểm tra giao diện.                                                                                         |

## Kiểm thử và chất lượng

### Kiểm tra mặc định (khớp CI)

Chạy từ thư mục gốc sau khi đã cài dependency (`npm ci`):

```sh
npm run format:check
npm run lint
npm test
npm run build
```

GitHub Actions ([`.github/workflows/quality.yml`](.github/workflows/quality.yml)) chạy đúng 4 bước này trên mỗi `push` và `pull_request` với Node `22.18.0` và npm `11.19.0`. `npm test` chạy unit tests và transport tests (Socket.IO loopback) bằng fixture, không cần PostgreSQL hay dịch vụ cloud thật.

### Kiểm thử chuyên sâu (tùy chọn)

Các tầng kiểm thử dưới đây cần hạ tầng hoặc dịch vụ riêng và không chạy trong gate mặc định:

| Tầng kiểm thử              | Lệnh (từ thư mục gốc)                                                                                                                                  | Điều kiện cần thiết                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Trình duyệt (fixture)**  | `npm run test:browser -w frontend`                                                                                                                     | Vite đang chạy và đã cài Playwright Chromium; mô phỏng API/Socket.IO, kiểm tra đa tab và di động.                                            |
| **Giao diện & tiếp cận**   | `npm run test:appearance -w frontend`                                                                                                                  | Vite đang chạy và Playwright Chromium; kiểm tra theme, font tiếng Việt, độ tương phản và bàn phím.                                           |
| **PostgreSQL integration** | `npm run test:auth:integration -w backend`<br>`npm run test:posts:retention:integration -w backend`<br>`npm run test:messaging:integration -w backend` | Database PostgreSQL cục bộ **dành riêng cho kiểm thử** (`AUTH_TEST_DATABASE_URL`, `POSTS_TEST_DATABASE_URL`, `MESSAGING_TEST_DATABASE_URL`). |
| **Live 2 tài khoản**       | `MXH_LIVE_TEST_URL=http://localhost:3000 npm run test:live -w frontend`                                                                                | Backend + DB local đã seed; kịch bản tạo bài viết và tin nhắn thật (bật `MXH_TEST_CLOUDINARY=1` nếu thử upload cloud thật).                  |
| **HTTP black-box E2E**     | `cd backend && node --import @swc-node/register/esm-register --test e2e/backend.contract.test.ts`                                                      | Backend đang chạy cùng biến `E2E_BASE_URL` và tài khoản kiểm thử riêng (xem [`backend/e2e/README.md`](backend/e2e/README.md)).               |

Xem ma trận đầy đủ và lưu ý an toàn dữ liệu tại [tài liệu kiểm thử](docs/all/12-kiem-thu-va-chat-luong.md), [frontend/README.md](frontend/README.md) và [backend/README.md](backend/README.md).

## Build và triển khai

- **Frontend (`frontend/dist/`):** `npm run build` kiểm tra TypeScript và đóng gói tĩnh vào `frontend/dist/`. Phục vụ thư mục này bằng static host / reverse proxy với thứ tự định tuyến:
  1. Chuyển tiếp `/api/v1/` tới backend.
  2. Chuyển tiếp `/socket.io/` tới backend (bật hỗ trợ WebSocket upgrade).
  3. Phục vụ tệp tĩnh và SPA fallback các tuyến giao diện còn lại về `index.html`.
- **Backend:** chạy trực tiếp `src/index.ts` bằng `@swc-node/register/esm-register` (giữ `@swc-node/register` và `@swc/core` khi cài dependencies runtime). Repository có sẵn [`backend/Dockerfile`](backend/Dockerfile) build từ **thư mục gốc** (`docker build -f backend/Dockerfile -t mxh-backend:local .`), không bao gồm static server cho frontend hay `HEALTHCHECK`.
- **Cấu hình HTTPS & kiến trúc 1 tiến trình:** khi triển khai HTTPS, đặt `NODE_ENV=production`, cấu hình `CORS_ORIGIN` khớp origin frontend và đặt `VITE_API_ORIGIN` trước lúc build nếu backend ở origin khác (giữ hai dịch vụ cùng site để cookie làm mới phiên hoạt động). Do event bus, trạng thái online, typing, idempotency và rate limit đang lưu trong bộ nhớ tiến trình, chỉ triển khai **một instance backend** trước khi bổ sung lớp phối hợp phân tán.

Xem hướng dẫn vận hành, backup và checklist phát hành tại [triển khai và vận hành](docs/all/13-trien-khai-va-van-hanh.md) và [phục vụ bản build frontend](frontend/README.md).

## Tài liệu

- **Phân tích & thiết kế hệ thống:** [Báo cáo phân tích và thiết kế hệ thống](docs/06-phan-tich-thiet-ke-he-thong.md) (góc nhìn trước triển khai, sơ đồ UML và kế hoạch nghiệm thu) · [Mục lục tài liệu toàn diện](docs/all/README.md) · [Quy tắc giao diện](design.md)
- **Bắt đầu & sử dụng:** [Cài đặt, biến môi trường và migration](docs/all/11-cai-dat-va-cau-hinh.md) · [Hướng dẫn sử dụng](docs/all/02-huong-dan-su-dung.md) · [Hướng dẫn frontend](frontend/README.md) · [Dữ liệu mẫu và kiểm thử messaging](backend/README.md)
- **Kiến trúc & hợp đồng kỹ thuật:** [Kiến trúc và luồng dữ liệu](docs/all/03-kien-truc-va-luong-du-lieu.md) · [Cơ sở dữ liệu](docs/all/05-co-so-du-lieu.md) · [HTTP API](docs/all/06-api-http.md) · [Xác thực và bảo mật](docs/all/07-xac-thuc-va-bao-mat.md) · [Realtime và thông báo](docs/all/08-realtime-va-thong-bao.md) · [Nhắn tin và media](docs/all/09-nhan-tin-va-media.md) · [Frontend và giao diện](docs/all/10-frontend-va-giao-dien.md)
- **Chất lượng, vận hành & quy ước:** [Kiểm thử và chất lượng](docs/all/12-kiem-thu-va-chat-luong.md) · [Triển khai và vận hành](docs/all/13-trien-khai-va-van-hanh.md) · [Quy ước và phát triển](docs/all/14-quy-uoc-va-phat-trien.md) · [Giới hạn và hướng phát triển](docs/all/16-gioi-han-va-huong-phat-trien.md)

---

<p align="center"><sub>Đối chiếu mã nguồn ngày 15/12/2026 · Repository chưa có tệp <code>LICENSE</code> ở thư mục gốc (<code>backend/package.json</code> khai báo <code>ISC</code>; phông chữ Noto Sans cục bộ theo giấy phép <a href="frontend/public/fonts/OFL.txt">SIL OFL 1.1</a>).</sub></p>
