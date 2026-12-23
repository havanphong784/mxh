<div align="center">

<img src="frontend/public/mark.svg" alt="Biểu trưng MXH" width="64" height="64">

# MXH

**Mạng xã hội tiếng Việt để chia sẻ bài viết và media, trò chuyện theo luồng, theo dõi hồ sơ và nhắn tin trực tiếp.**

</div>

[Chạy cục bộ](#chạy-cục-bộ) · [Tính năng](#tính-năng) · [Kiến trúc](#kiến-trúc) · [Tài liệu](#tài-liệu)

MXH là ứng dụng web dạng SPA trong một monorepo npm workspaces. Giao diện React giao tiếp với API NestJS qua REST và Socket.IO; PostgreSQL lưu dữ liệu, còn SMTP và Cloudinary đảm nhiệm email cùng media. Repository cung cấp mã nguồn để chạy hoặc tự triển khai; hiện chưa có bản demo công khai.

<p align="center">
  <img src="docs/images/frontend/compose.jpg" alt="Màn hình soạn bài MXH trên máy tính, với lựa chọn quyền xem và bộ đếm ký tự" width="100%">
</p>
<p align="center"><sub>Màn hình soạn bài — chọn phạm vi người xem, đính kèm media và theo dõi độ dài nội dung.</sub></p>

<details>
<summary>Xem thêm giao diện tối và trên điện thoại</summary>

<p align="center">
  <img src="docs/images/frontend/dark.jpg" alt="Bảng tin MXH ở chế độ tối trên máy tính" width="100%">
</p>

<p align="center">
  <img src="docs/images/frontend/alerts.jpg" alt="Trang thông báo MXH trên điện thoại" width="42%">
  <img src="docs/images/frontend/chat.jpg" alt="Hội thoại trực tiếp MXH trên điện thoại" width="42%">
</p>

</details>

## Tính năng

- **Tài khoản:** đăng ký email/mật khẩu, xác minh và khôi phục mật khẩu bằng OTP, quản lý phiên đăng nhập.
- **Bài viết:** đăng bài kèm ảnh, video hoặc audio; trả lời theo luồng; trích dẫn, đăng lại, thích, lưu, sửa và xóa bài. Quyền xem gồm công khai, người theo dõi và riêng tư.
- **Khám phá và hồ sơ:** đọc bài công khai, tìm bài và tài khoản, xem hồ sơ, theo dõi người dùng.
- **Tin nhắn và thông báo:** hội thoại trực tiếp hai người, tin nhắn văn bản/ảnh, trạng thái đang nhập và cập nhật realtime.
- **Giao diện:** tiếng Việt, bố cục tương thích điện thoại, chế độ sáng/tối, phông Noto Sans được phục vụ cục bộ.

Một số giới hạn hiện tại: chưa có đăng nhập OAuth, trò chuyện nhóm hoặc mã hóa đầu cuối. Trạng thái realtime và một số giới hạn/chống gửi trùng được lưu trong bộ nhớ tiến trình; triển khai hiện tại cần một backend instance. Xem [giới hạn sản phẩm](docs/all/16-gioi-han-va-huong-phat-trien.md) trước khi chọn cách triển khai.

## Chạy cục bộ

### Yêu cầu

- Node.js `>=22.18.0` và npm `11.19.0`.
- PostgreSQL 16+ và một database riêng cho phát triển. Repository không kèm dịch vụ database dựng sẵn.
- Tài khoản SMTP để gửi OTP và thông tin Cloudinary để ký upload media. Backend yêu cầu cấu hình các biến này ngay khi khởi động, kể cả khi bạn chỉ muốn xem giao diện.

### 1. Cài dependencies và tạo file cấu hình

Chạy từ thư mục gốc repository:

```sh
npm ci
test -e backend/.env || cp backend/.env.example backend/.env
test -e frontend/.env.local || cp frontend/.env.example frontend/.env.local
```

Điền thông tin kết nối database, các secret JWT và cookie, SMTP, cùng Cloudinary vào `backend/.env`. Thay mọi giá trị mẫu; `COOKIE_SECRET` phải dài ít nhất 32 ký tự. Cấu hình hiện tại chỉ chấp nhận `SMTP_HOST` là `mailhog` hoặc `smtp.gmail.com`, và `SMTP_PORT` là `1025`, `587` hoặc `465`.

File mẫu đặt backend ở cổng `3001`, còn Vite mặc định chuyển tiếp API tới `5000`. Để dùng cổng `3001`, đặt trong `frontend/.env.local`:

```dotenv
MXH_BACKEND_URL=http://localhost:3001
VITE_API_ORIGIN=
```

Giữ `VITE_API_ORIGIN` trống khi dùng proxy cùng origin. Không đặt secret trong biến `VITE_*`; chúng được đóng vào mã frontend.

### 2. Tạo schema và nạp dữ liệu mẫu

Đảm bảo `DATABASE_URL` trỏ tới database local mới hoặc database thử nghiệm dùng riêng cho dự án. Các lệnh migration bên dưới có thể thay đổi schema đích; kiểm tra trạng thái và SQL trước khi áp dụng, và không chạy chúng trên database có dữ liệu cần giữ.

```sh
cd backend
npm run contract:emit
npx --no-install prisma migration status
npx --no-install prisma db migrate --show
# Sau khi xác nhận đúng database và các migration cần chạy:
npx --no-install prisma db migrate
cd ..
```

Prisma đang được khóa ở bản 8 RC với cú pháp CLI tương ứng; xem [hướng dẫn cài đặt và migration](docs/all/11-cai-dat-va-cau-hinh.md) nếu schema đã tồn tại hoặc cần thay đổi.

Để có nội dung mẫu trên môi trường local đã migrate:

```sh
npm run seed:check -w backend
npm run seed -w backend -- --dry-run
npm run seed -w backend
```

Seed tạo tài khoản và bài viết giả, chỉ dành cho development/test. Mật khẩu mặc định là `Demo1234!`; đặt `SEED_PASSWORD` trước lần chạy seed đầu nếu muốn mật khẩu khác. Script từ chối `NODE_ENV=production` và database không nằm trên loopback. Email `.test` trong dữ liệu mẫu không nhận thư thật.

### 3. Khởi động và mở ứng dụng

```sh
npm run dev
```

Mở <http://localhost:3000>. `/explore` hiển thị nội dung công khai; sau khi nạp dữ liệu mẫu, có thể đăng nhập bằng `minhthu@example.test` và mật khẩu mẫu ở trên. Health endpoint của backend, với cấu hình cổng mẫu:

```sh
curl http://localhost:3001/api/v1/health
```

Endpoint này xác nhận máy chủ HTTP đang phản hồi; nó không kiểm tra kết nối PostgreSQL, SMTP hay Cloudinary.

## Kiến trúc

Xem [cấu trúc thư mục và quy tắc phụ thuộc](docs/01-architecture.md#31-cấu-trúc-thư-mục-cấp-cao) trước khi thêm tính năng. Frontend đặt màn hình theo nghiệp vụ trong `src/features/`, ghép ứng dụng trong `src/app/` và dùng lại mã từ `src/shared/`. Backend đặt controller, service, repository, DTO và unit test trong `src/modules/<tên>/`. Chạy `npm run check:architecture` để kiểm tra chiều import và vòng phụ thuộc; lệnh này cũng chạy trong `npm run lint`.

```mermaid
flowchart LR
  Browser[Trình duyệt · React SPA] -->|REST /api/v1| Proxy[Vite proxy khi local · reverse proxy khi triển khai]
  Browser <-->|Socket.IO| Proxy
  Proxy --> API[NestJS · Fastify]
  API -->|Prisma| DB[(PostgreSQL)]
  API -->|OTP| SMTP[SMTP]
  API -->|Ký upload / quản lý media| Cloud[Cloudinary]
  Browser -->|Upload trực tiếp có chữ ký| Cloud
```

| Phần       | Công nghệ chính                                        |
| ---------- | ------------------------------------------------------ |
| Workspace  | npm workspaces, Turborepo                              |
| Frontend   | React 19, TypeScript, Vite 8, Socket.IO Client         |
| Backend    | NestJS 12, Fastify 5, TypeScript, Socket.IO            |
| Dữ liệu    | PostgreSQL, Prisma 8 RC                                |
| Chất lượng | Biome, ESLint, `node:test`, Playwright, GitHub Actions |

Các phiên bản trên phản ánh dependency đang khai báo trong repository; CI dùng Node `22.18.0` và npm `11.19.0`.

## Kiểm tra chất lượng

Sau khi cài dependencies, các lệnh mặc định của workflow CI là:

```sh
npm run format:check
npm run lint
npm test
npm run build
```

`npm test` chạy các unit và transport tests bằng fixture; mặc định không cần PostgreSQL hay tài khoản dịch vụ cloud thật. Kiểm thử browser cần Playwright Chromium; các suite integration và live cần môi trường thử riêng. Xem [ma trận kiểm thử và điều kiện chạy](docs/all/12-kiem-thu-va-chat-luong.md).

Build frontend tạo tệp tĩnh trong `frontend/dist/`. Lệnh build backend chạy phát sinh Prisma contract và kiểm tra kiểu, không tạo bundle JavaScript trong `dist`; backend hiện chạy trực tiếp mã TypeScript bằng SWC. Hướng dẫn proxy, container, cấu hình HTTPS và vận hành nằm trong [triển khai và vận hành](docs/all/13-trien-khai-va-van-hanh.md).

## Tài liệu

[Mục lục toàn bộ](docs/all/README.md) · [Cài đặt và cấu hình](docs/all/11-cai-dat-va-cau-hinh.md) · [Hướng dẫn sử dụng](docs/all/02-huong-dan-su-dung.md) · [Kiến trúc và luồng dữ liệu](docs/all/03-kien-truc-va-luong-du-lieu.md) · [HTTP API](docs/all/06-api-http.md) · [Xác thực và bảo mật](docs/all/07-xac-thuc-va-bao-mat.md) · [Giao diện frontend](docs/all/10-frontend-va-giao-dien.md) · [Quy tắc giao diện](design.md)

Repository chưa có tệp `LICENSE` ở thư mục gốc. `backend/package.json` khai báo ISC cho package backend; phông Noto Sans đi kèm theo [SIL OFL 1.1](frontend/public/fonts/OFL.txt).
