# MXH

Ứng dụng mạng xã hội tiếng Việt với bài viết, hồ sơ cá nhân, nhắn tin và thông báo realtime. Frontend React + Vite sử dụng giao diện **Liquid Glass**, hỗ trợ desktop/mobile, sáng/tối và tùy chỉnh nền. Backend NestJS cung cấp REST API và Socket.IO, lưu dữ liệu trong PostgreSQL.

## Tính năng

- **Tài khoản:** đăng ký, xác minh email bằng OTP, đăng nhập, làm mới phiên, đặt lại và đổi mật khẩu.
- **Bài viết:** đăng bài kèm media, trả lời theo luồng, trích dẫn, repost, thích, lưu bài, chỉnh sửa và xóa; hỗ trợ công khai, người theo dõi và riêng tư.
- **Khám phá:** bảng tin theo dõi, tìm bài viết/tài khoản, lọc bài có ảnh/video và tải thêm theo con trỏ.
- **Hồ sơ:** thông tin cá nhân, avatar/banner, danh sách người theo dõi và đang theo dõi.
- **Nhắn tin:** hội thoại trực tiếp, ảnh đính kèm, trạng thái đang nhập, số tin chưa đọc và cập nhật qua Socket.IO.
- **Cá nhân hóa:** mặc định chế độ tối và nền Thung lũng; chọn Pearl/Ember, ảnh/video riêng, chuyển động, giảm chuyển động và độ rõ kính. Nền riêng lưu trên trình duyệt bằng IndexedDB.

## Công nghệ

- **Frontend:** React 19, TypeScript, Vite, Socket.IO Client, CSS và font Inter phục vụ cục bộ.
- **Backend:** NestJS 12, Fastify 5, PostgreSQL, Prisma 8 RC, JWT, cookie ký và Argon2.
- **Tích hợp:** Cloudinary cho media, SMTP qua Nodemailer cho email.
- **Công cụ:** npm workspaces, Turborepo, Biome, ESLint, Husky, Commitlint và Playwright.

Frontend hiện tại là SPA. Prisma dùng cơ chế contract và CLI 8 RC đã khóa trong repository; khi nâng phiên bản cần kiểm tra lại cú pháp migration và contract.

## Yêu cầu

- Node.js **22.18.0 trở lên**, npm **11.19.0** theo cấu hình dự án.
- PostgreSQL và database riêng cho phát triển; xem [hướng dẫn cài đặt](docs/all/11-cai-dat-va-cau-hinh.md) để chuẩn bị schema.
- SMTP và Cloudinary được cấu hình trong backend. Ứng dụng kiểm tra các biến bắt buộc khi khởi động; gửi OTP và upload cần dịch vụ hoạt động.
- Playwright Chromium nếu chạy kiểm thử trình duyệt.

## Chạy cục bộ

Các lệnh dưới đây thực hiện tại thư mục gốc repository, trừ bước migration.

### 1. Cài dependency

```sh
npm ci
```

Dùng package-lock.json ở gốc cùng npm workspaces để cài cả backend và frontend.

### 2. Cấu hình môi trường

Tạo file cấu hình nếu chưa tồn tại:

```sh
test -e backend/.env || cp backend/.env.example backend/.env
test -e frontend/.env.local || cp frontend/.env.example frontend/.env.local
```

Điền các nhóm biến trong backend/.env:

- DATABASE_URL: URL PostgreSQL của database phát triển.
- JWT_ACCESS_SECRET, JWT_REFRESH_SECRET và COOKIE_SECRET; cookie secret cần ít nhất 32 ký tự.
- PORT và CORS_ORIGIN.
- SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS và EMAIL_FROM.
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY và CLOUDINARY_API_SECRET.

File backend/.env.example đặt **PORT=3001**, trong khi proxy Vite mặc định trỏ tới 5000. Nếu giữ cổng backend theo file mẫu, sửa frontend/.env.local thành:

```dotenv
MXH_BACKEND_URL=http://localhost:3001
VITE_API_ORIGIN=
```

Giữ CORS_ORIGIN=http://localhost:3000 cho frontend local. VITE_API_ORIGIN để trống để dùng proxy cùng origin. Không đưa secret vào biến VITE_* hoặc commit file môi trường thật. Chi tiết validation SMTP, các biến và cách xử lý lỗi nằm trong [tài liệu cấu hình](docs/all/11-cai-dat-va-cau-hinh.md).

### 3. Khởi tạo schema

Tạo database PostgreSQL rỗng dành riêng cho local, cập nhật DATABASE_URL rồi chuyển vào backend:

```sh
cd backend
npm run contract:emit
npx --no-install prisma db migrate --help
npx --no-install prisma migration status
npx --no-install prisma db migrate --show
```

Sau khi kiểm tra đúng database và các migration sẽ áp dụng:

```sh
npx --no-install prisma db migrate
cd ..
```

Repository đã có migration lịch sử; không cần tạo migration mới chỉ để chạy dự án. Dùng cú pháp Prisma 8 RC trong [hướng dẫn migration](docs/all/11-cai-dat-va-cau-hinh.md), không thay bằng lệnh của Prisma phiên bản khác.

### 4. Nạp dữ liệu mẫu — tùy chọn

Sau khi database local đã migrate, chạy từ thư mục gốc:

```sh
npm run seed:check -w backend
npm run seed -w backend -- --dry-run
npm run seed -w backend
```

Seed tạo tài khoản, bài viết và các quan hệ mẫu. Dùng database phát triển riêng vì bước cuối ghi dữ liệu. Tài khoản demo đã xác minh: **minhthu@example.test**, mật khẩu **Demo1234!**. Có thể đặt SEED_PASSWORD trước lần seed đầu để chọn mật khẩu khác; xem [hướng dẫn dữ liệu mẫu](backend/README.md).

### 5. Khởi động

```sh
npm run dev
```

Hoặc chạy riêng ở hai terminal:

```sh
npm run dev -w backend
npm run dev -w frontend
```

Mở **http://localhost:3000**. Theo cấu hình cổng 3001 ở trên, backend có health endpoint tại **http://localhost:3001/api/v1/health**. Vite chuyển tiếp /api/v1 và /socket.io đến backend. Health endpoint xác nhận tiến trình phản hồi, không kiểm tra kết nối PostgreSQL, SMTP hay Cloudinary.

## Kiểm tra chất lượng

Sau khi dependency và môi trường backend đã sẵn sàng, chạy từ thư mục gốc:

```sh
npm run format:check
npm run lint
npm test
npm run build
```

CI thực hiện các bước này trên push và pull request. npm test gồm unit/transport tests; PostgreSQL integration, browser và live tests chạy riêng.

Khi Vite đang chạy và Playwright Chromium đã được cài:

```sh
npm run test:browser -w frontend
npm run test:appearance -w frontend
npm run test:glass -w frontend
```

Các suite trên dùng fixture để kiểm tra hành vi trình duyệt, theme, font, bố cục, nền và chuyển động. Kiểm thử DB cần database riêng; live tests có thể tạo dữ liệu và gọi dịch vụ thật. Xem [phạm vi kiểm thử](docs/all/12-kiem-thu-va-chat-luong.md), [frontend](frontend/README.md) và [backend](backend/README.md) để chọn đúng suite và cấu hình.

## Cấu trúc repository

- **frontend/src/**: app shell, auth, social, people, inbox, theme và appearance.
- **frontend/checks/**: unit tests và các kịch bản Playwright.
- **frontend/public/**: font, icon và nền ảnh/video được phục vụ cùng ứng dụng.
- **backend/src/**: các module nghiệp vụ, gateway, cấu hình, Prisma contract và script vận hành.
- **backend/migrations/**: migration, metadata và contract snapshots.
- **backend/e2e/**: kiểm thử HTTP với backend đang chạy.
- **docs/**: kiến trúc, API, dữ liệu, hướng dẫn cài đặt, kiểm thử và vận hành.
- **design.md**: mô tả thiết kế Liquid Glass hiện hành theo mã nguồn.

## Build và triển khai

npm run build kiểm tra TypeScript cho cả hai workspace, emit Prisma contract ở backend và tạo frontend/dist ở frontend. Backend build hiện không tạo thư mục dist; runtime chạy source TypeScript qua SWC.

Phục vụ frontend/dist bằng static host; chuyển tiếp **/api/v1/** và **/socket.io/** đến backend trước quy tắc SPA fallback về index.html. Proxy cần hỗ trợ WebSocket upgrade. Khi dùng HTTPS, cấu hình NODE_ENV=production, CORS và cookie theo môi trường; nếu frontend gọi backend khác origin, đặt VITE_API_ORIGIN trước lúc build. Xem [triển khai frontend](frontend/README.md#triển-khai) và [vận hành hệ thống](docs/all/13-trien-khai-va-van-hanh.md).

## Tài liệu

- [Mục lục tài liệu toàn diện](docs/all/README.md).
- [Cài đặt, biến môi trường và migration](docs/all/11-cai-dat-va-cau-hinh.md).
- [Kiến trúc và luồng dữ liệu](docs/all/03-kien-truc-va-luong-du-lieu.md).
- [Cơ sở dữ liệu](docs/all/05-co-so-du-lieu.md) và [HTTP API](docs/all/06-api-http.md).
- [Xác thực và bảo mật](docs/all/07-xac-thuc-va-bao-mat.md).
- [Realtime và thông báo](docs/all/08-realtime-va-thong-bao.md), [nhắn tin và media](docs/all/09-nhan-tin-va-media.md).
- [Thiết kế giao diện](design.md) và [chi tiết frontend](docs/all/10-frontend-va-giao-dien.md).
- [Quy ước phát triển](docs/all/14-quy-uoc-va-phat-trien.md).

Nội dung README được đối chiếu với mã nguồn ngày **10/12/2026**.
