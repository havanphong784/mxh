# 11. Cài đặt và cấu hình

Đối chiếu **05/12/2026**. Hướng dẫn cho checkout mới; không cần và không nên sao chép bí mật từ môi trường người khác. Toàn bộ lệnh bên dưới là hướng dẫn, chưa chạy cài DB/cloud trong lượt biên soạn.

## 1. Điều kiện

- Node.js >=22.18.0 theo frontend/Prisma CLI; CI chọn đúng 22.18.0. Backend có cú pháp/runtime cần Node tương thích, không tự giả định Node 20 từ @types/node.
- npm 11.19.0 theo packageManager/CI, dùng package-lock.json và npm workspaces.
- PostgreSQL riêng cho local. Docs gốc dùng PostgreSQL 16+; repository không có compose/container DB pin version để xác nhận phạm vi tương thích đầy đủ.
- Cloudinary thử nghiệm và SMTP phù hợp validation nếu muốn chạy nghiệp vụ upload/OTP. Không có chế độ bỏ toàn bộ cấu hình các tích hợp khi AppModule start.
- Chromium/Playwright chỉ cần cho test browser; công cụ PostgreSQL như psql/pg_dump cần khi quản trị DB.

## 2. Cài dependency

Từ thư mục gốc repository:

```sh
npm ci
```

prepare chạy Husky. Không dùng pnpm-workspace.yaml của backend để thay thế workspace npm gốc: file này là cấu hình phụ còn lại. Không nâng Prisma RC riêng lẻ hoặc xóa overrides để xử lý lỗi cài nếu chưa kiểm tra contract/toolchain.

## 3. Chuẩn bị biến môi trường

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Chỉ thực hiện copy nếu file đích chưa có; không ghi đè cấu hình đang dùng. Điền giá trị thật cục bộ bằng trình soạn thảo. Backend dev chạy trong workspace backend nên dotenv đọc cấu hình tại đó. Không commit .env thật. Không đưa bí mật vào biến VITE_* vì được đóng vào client bundle.

### Backend: toàn bộ cấu hình ứng dụng

| Biến                   | Bắt buộc / default theo validation                     | Ý nghĩa và lưu ý                                                                   |
| ---------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| NODE_ENV               | development, production hoặc test; default development | Cookie secure bật khi production                                                   |
| PORT                   | number, default 5000                                   | .env.example đặt 3001; chọn thống nhất với proxy                                   |
| DATABASE_URL           | Required string                                        | PostgreSQL URL; module db/config cần trước init                                    |
| CORS_ORIGIN            | Default http://localhost:3000                          | Một origin cấu hình, credentials=true                                              |
| JWT_ACCESS_SECRET      | Required                                               | Secret ký access, không dùng mẫu                                                   |
| JWT_ACCESS_EXPIRES_IN  | Default 15m                                            | Thời hạn access                                                                    |
| JWT_REFRESH_SECRET     | Required                                               | Secret token refresh                                                               |
| JWT_REFRESH_EXPIRES_IN | Default 7d                                             | Thời hạn refresh JWT; DB session/cookie vẫn cố định 7 ngày theo service/controller |
| COOKIE_SECRET          | Required; bootstrap thêm length >=32                   | Ký cookie; guard Joi riêng không kiểm đủ chiều dài                                 |
| SMTP_HOST              | Chỉ mailhog hoặc smtp.gmail.com nếu có giá trị         | Không đánh dấu required trong Joi; service vẫn cần cấu hình hoạt động              |
| SMTP_PORT              | Chỉ 1025, 587, 465 nếu có giá trị                      | Không cho port tùy ý trong schema hiện tại                                         |
| SMTP_SECURE            | Required boolean                                       | Khớp cổng/TLS của SMTP                                                             |
| SMTP_USER              | Required email                                         | Ngay cả MailHog vẫn phải hợp lệ theo validation                                    |
| SMTP_PASS              | Required string                                        | Không in ra log/tài liệu                                                           |
| EMAIL_FROM             | Required string                                        | Địa chỉ/nhãn người gửi                                                             |
| CLOUDINARY_CLOUD_NAME  | Required                                               | Cloud dùng upload và canonical URL                                                 |
| CLOUDINARY_API_KEY     | Required                                               | Public API key dùng ký upload                                                      |
| CLOUDINARY_API_SECRET  | Required                                               | Chỉ server, xác minh và xóa asset                                                  |

SMTP_HOST ngoài hai giá trị hoặc SMTP_PORT ngoài ba cổng sẽ làm validation từ chối; không khuyên cấu hình arbitrary provider khi chưa sửa code. Các secret JWT không có kiểm độ mạnh trong Joi tương đương cookie; operator phải cung cấp bí mật đủ mạnh.

### Frontend

| Biến            | Thời điểm        | Mặc định / vai trò                                                |
| --------------- | ---------------- | ----------------------------------------------------------------- |
| MXH_BACKEND_URL | Vite dev/preview | http://localhost:5000; target proxy /api/v1 và /socket.io         |
| VITE_API_ORIGIN | Build            | Rỗng dùng same-origin; nếu có là origin backend không kèm /api/v1 |

Nếu giữ PORT=3001, sửa MXH_BACKEND_URL=http://localhost:3001 trong frontend/.env.local. Hoặc chọn PORT=5000 cho backend để giữ proxy mặc định. PORT không phải cổng frontend: Vite strictPort=3000 và host=localhost.

### Biến seed/kiểm thử

| Nhóm               | Biến                                                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seed               | SEED_PASSWORD                                                                                                                                                                       |
| DB integration     | AUTH_TEST_DATABASE_URL, POSTS_TEST_DATABASE_URL, MESSAGING_TEST_DATABASE_URL                                                                                                        |
| Browser/appearance | MXH_TEST_URL (mặc định http://localhost:3000), MXH_SHOTS (thư mục xuất ảnh)                                                                                                         |
| Live               | MXH_LIVE_TEST_URL, MXH_TEST_PASSWORD, MXH_TEST_SHARED_COOKIE_TABS=1                                                                                                                 |
| Live cloud         | MXH_TEST_CLOUDINARY=1, MXH_TEST_CLOUDINARY_CLOUD_NAME và CLOUDINARY_* trong process test                                                                                            |
| Black-box E2E      | E2E_BASE_URL, E2E_EMAIL, E2E_PASSWORD, E2E_SECONDARY_EMAIL, E2E_SECONDARY_PASSWORD; hoặc E2E_ACCESS_TOKEN/E2E_REFRESH_COOKIE/E2E_SECONDARY_ACCESS_TOKEN; E2E_POST_ID tùy trường hợp |

Các biến này không phải toàn bộ đều được Joi của AppModule quản lý; xem [12](12-kiem-thu-va-chat-luong.md) để chọn suite phù hợp.

## 4. Khởi tạo schema bằng migration đã có

Dùng database rỗng dành riêng local, đã tồn tại và tài khoản có quyền schema. Từ backend:

```sh
cd backend
npm run contract:emit
npx --no-install prisma db migrate --help
npx --no-install prisma migration status
npx --no-install prisma db migrate --show
# Sau khi xem đúng DB và route migration:
npx --no-install prisma db migrate
```

Cú pháp db migrate/migration plan đã được đối chiếu help của CLI cài trong checkout, không kết nối DB. Lệnh migrate/status/--show thực tế có thể cần kết nối DB của người chạy. --show xem route, không apply. Không dùng db init/db update hoặc reset để bỏ qua migration lịch sử của DB đang có dữ liệu.

Khi thay schema trong phát triển, sau contract:emit dùng `npx --no-install prisma migration plan --name ten-thay-doi`; review migration/ops/snapshots trước khi apply. Chỉ chạy plan khi thật sự thay schema; không tạo migration mới cho checkout hiện tại chỉ để khởi động.

Prisma RC có thể đổi CLI; xem help của dependency đã khóa khi nâng version. Chạy ở backend để nhận đúng prisma.config.ts. Không dùng lệnh prisma migrate dev/deploy từ tài liệu Prisma thế hệ khác.

## 5. Dữ liệu mẫu và chạy app

Với DB thử đã migrate:

```sh
# Từ repository root
npm run seed:check -w backend
npm run seed -w backend -- --dry-run
npm run seed -w backend
```

Dry-run chỉ thống kê dataset, không xác nhận DB kết nối. Seed thật tạo fixture, không dùng DB có dữ liệu cần giữ. Demo account xem [05](05-co-so-du-lieu.md).

Mở hai terminal tại gốc:

```sh
npm run dev -w backend
```

```sh
npm run dev -w frontend
```

Hoặc `npm run dev` điều phối cả hai bằng Turbo. Mở http://localhost:3000. Backend lắng nghe 0.0.0.0, Vite mặc định localhost. Cần chú ý phạm vi mạng nếu cấu hình local dùng credential thử.

## 6. Kiểm tra nhanh

1. GET http://localhost:5000/api/v1/health (đổi port đã chọn) trả status ok và timestamp. Health không probe PostgreSQL/SMTP/Cloudinary.
2. Mở /explore qua frontend, xem có request /api/v1 trả JSON thay vì HTML.
3. Login demo đã seed hoặc register qua SMTP thử; kiểm me/feed.
4. Dùng hai tài khoản thử để kiểm tin/realtime; không dùng fixture browser thay bằng chứng backend thật.
5. Chạy lint/test/build khi chuẩn bị phát triển, theo [12](12-kiem-thu-va-chat-luong.md).

## 7. Lỗi cài đặt thường gặp

| Lỗi                          | Kiểm tra                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------- |
| DATABASE_URL is required     | cwd backend, env đúng file và process; không chỉ set biến frontend            |
| COOKIE_SECRET too short      | Ít nhất 32 ký tự, không dùng chuỗi demo ngắn                                  |
| Joi báo SMTP                 | Host/port trong whitelist, SECURE boolean, USER email, các trường required    |
| Proxy ECONNREFUSED           | Backend đang chạy và PORT khớp MXH_BACKEND_URL                                |
| Frontend port in use         | Vite strictPort, giải phóng cổng 3000 hoặc sửa cấu hình có chủ đích           |
| Refresh mất sau deploy HTTPS | NODE_ENV, cookie secure, CORS, same-site, proxy và VITE_API_ORIGIN            |
| Build backend không tạo dist | Build chỉ contract emit + tsc --noEmit; runtime vẫn chạy source qua SWC       |
| Contract/schema mismatch     | Kiểm version Prisma, emitted contract và migration đã áp dụng; không reset mù |

## 8. Nguồn và cập nhật

[Root package](../../package.json), [backend package](../../backend/package.json), [frontend package](../../frontend/package.json), [backend env mẫu](../../backend/.env.example), [frontend env mẫu](../../frontend/.env.example), [validation](../../backend/src/config/env.validation.ts), [bootstrap](../../backend/src/index.ts), [Vite](../../frontend/vite.config.ts), [Prisma config](../../backend/prisma.config.ts).

Đổi env phải cập nhật example, validation, bên sử dụng và bảng này. Đổi runtime/CLI phải thử lại hướng dẫn trên DB thử mới, ghi kết quả riêng thay vì chỉ sửa số version.
