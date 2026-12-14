# Giao diện web MXH

Ứng dụng chạy trên React, TypeScript và Vite. Trang Khám phá cho phép khách đọc bài công khai. Sau khi đăng nhập, thành viên có thể xem bảng tin, đăng bài, quản lý hồ sơ và trò chuyện trực tiếp. Giao diện dùng Noto Sans và màu xanh ngọc cho thao tác chính. Lần mở đầu tiên, ứng dụng theo chế độ sáng hoặc tối của thiết bị.

## Chạy thử

Từ thư mục gốc, dùng Node.js từ 22.18.0 và chạy `npm ci` khi cài đặt lần đầu. Chuẩn bị PostgreSQL và cấu hình máy chủ theo [hướng dẫn cài đặt](../docs/all/11-cai-dat-va-cau-hinh.md). Vite phục vụ giao diện tại `http://localhost:3000`. Nếu giữ cổng 3001 trong mẫu cấu hình backend, đặt hai dòng sau trong `frontend/.env.local`.

```dotenv
MXH_BACKEND_URL=http://localhost:3001
VITE_API_ORIGIN=
```

Chạy `npm run dev` ở thư mục gốc để mở cả hai dịch vụ. Khi backend đã chạy riêng, dùng `npm run dev -w frontend`. Mở `/explore` để xem nội dung công khai hoặc `/` để đăng nhập. Tài khoản minh họa nằm trong [hướng dẫn dữ liệu mẫu](../backend/README.md).

Nếu trình duyệt mở được trang nhưng không tải được dữ liệu, kiểm tra cổng backend và đường dẫn `/api/v1/health` qua Vite. Khi chưa đặt `MXH_BACKEND_URL`, Vite chuyển tiếp cả REST và Socket.IO đến cổng 5000. Phản hồi từ health chỉ cho biết máy chủ đang chạy.

## Tổ chức giao diện

| Luồng                 | Nơi xử lý                                          | Cách kiểm tra nhanh                                                                |
| --------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Đăng nhập và phiên    | `src/auth.tsx`, `src/api.ts`, `src/session.ts`     | Mở một trang cần đăng nhập rồi kiểm tra đường dẫn sau khi đăng nhập.               |
| Điều hướng            | `src/app.tsx`, `src/routes.ts`                     | Mở liên kết trực tiếp, quay lại và tải lại trang.                                  |
| Bài viết              | `src/social/`                                      | Soạn bài, chọn quyền xem, lưu bài và kiểm tra trang Đã lưu.                        |
| Hồ sơ                 | `src/people/`                                      | Mở hồ sơ người khác, kiểm tra trạng thái theo dõi và truy cập Cài đặt của mình.    |
| Tin nhắn và thông báo | `src/inbox/`, `src/realtime.ts`                    | Mở cùng hội thoại trên hai tài khoản rồi kiểm tra trạng thái đang nhập và tin mới. |
| Màu sắc và bố cục     | `src/theme.tsx`, `src/tokens.css`, `src/style.css` | Đổi chế độ màu, mở tab thứ hai rồi thử ở chiều rộng 390 px.                        |

## Kiểm thử và đóng gói

Các lệnh sau chạy từ thư mục gốc. Ba lệnh đầu dùng trực tiếp mã nguồn. Hai lệnh cuối cần Vite đang chạy và Chromium của Playwright. Nếu chưa có Chromium, chạy `npx playwright install chromium --only-shell`.

```sh
npm run lint -w frontend
npm test -w frontend
npm run build -w frontend
npm run test:browser -w frontend
npm run test:appearance -w frontend
```

Hai bộ kiểm thử trình duyệt trên dùng phản hồi API mô phỏng. Có thể đặt `MXH_TEST_URL` khi đổi địa chỉ Vite và `MXH_SHOTS` để lưu ảnh vào thư mục đã tạo. Bộ browser kiểm tra cả phiên đa tab, tải lại ảnh gửi lỗi và điều hướng di động. Bộ appearance kiểm tra dấu tiếng Việt, bàn phím, độ tương phản và cách lưu chế độ màu.

### Thử với hai tài khoản

Dùng máy chủ cục bộ với cơ sở dữ liệu thử nghiệm riêng đã nạp dữ liệu mẫu. Kịch bản tạo bài viết, dấu lưu và tin nhắn. Đặt `MXH_TEST_PASSWORD` nếu đã đổi mật khẩu mẫu.

```sh
MXH_LIVE_TEST_URL=http://localhost:3000 npm run test:live -w frontend
```

Mặc định hai phiên độc lập kiểm tra trạng thái đang nhập. Đặt thêm `MXH_TEST_SHARED_COOKIE_TABS=1` để thử hai tab chung cookie. Chế độ gửi ảnh thật chỉ chạy khi bật `MXH_TEST_CLOUDINARY=1`. Dùng tài khoản Cloudinary thử nghiệm riêng, đặt `MXH_TEST_CLOUDINARY_CLOUD_NAME` trùng với `CLOUDINARY_CLOUD_NAME` và cung cấp khóa cho tiến trình kiểm thử theo [kịch bản ảnh](checks/inbox-live-media.mjs). Kịch bản có tạo và dọn tệp trên dịch vụ đó.

## Phục vụ bản build

Vite ghi tệp tĩnh vào `frontend/dist/`. Cấu hình proxy chuyển `/api/v1/` và `/socket.io/` tới backend, hỗ trợ nâng cấp WebSocket rồi mới trả `index.html` cho các tuyến giao diện. Nếu dùng hai origin, đặt `VITE_API_ORIGIN` trước khi build, chỉ gồm giao thức, tên máy và cổng. Cấu hình CORS tương ứng và giữ hai bên cùng site để trình duyệt gửi cookie làm mới phiên. Chỉ dùng biến `VITE_*` cho thông tin công khai.

Xem [các màn hình và quyền truy cập](../docs/03-frontend-ui.md), [quy tắc trình bày](../design.md) và [vòng đời dữ liệu](../docs/all/10-frontend-va-giao-dien.md).
