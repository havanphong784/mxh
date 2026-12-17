# 05. Vận Hành, Triển Khai & Xử Lý Sự Cố (Deployment & Incident Runbook)

Tài liệu này gồm cấu hình cần thiết khi tự triển khai và các SOP tham khảo. Repository hiện có CI kiểm tra chất lượng nhưng không có CD, Docker/Kubernetes manifests, reverse-proxy config, backup scheduler hay monitoring provisioning. Các domain, ngưỡng cảnh báo, RPO/RTO và dịch vụ cloud bên dưới là ví dụ/đề xuất; chúng không chứng minh production đang hoạt động.

Backend đang dùng in-process event bus, online socket map và idempotency Map. Chưa có adapter chia sẻ giữa các process; chỉ triển khai một backend instance nếu chưa bổ sung hạ tầng phân tán và kiểm thử tương ứng.

---

## 1. Môi Trường & Cấu Hình Triển Khai (Environments & Infrastructure Matrix)

### 1.1. Môi trường (URL/domain bên dưới là placeholder, chưa được cấu hình trong repository)

| Tiêu chí              | Local Development                                         | CI (`quality.yml`)                                           | Staging / Production                                         |
| :-------------------- | :-------------------------------------------------------- | :----------------------------------------------------------- | :----------------------------------------------------------- |
| **Mục đích**          | Phát triển và test trên môi trường do developer cấu hình. | Lint, unit/transport tests và builds; không deploy.          | Chưa có domain/hạ tầng được cấu hình trong repository.       |
| **Frontend**          | Vite dev server; port theo cấu hình local.                | TypeScript + Vite production build.                          | Static hosting là lựa chọn triển khai, chưa provision.       |
| **Backend**           | NestJS/Fastify; `PORT` từ env.                            | Contract generation + TypeScript check, không start server.  | Source hiện giả định một process; chưa có deployment config. |
| **Database**          | Chỉ dùng database local riêng cho integration/acceptance. | Fixture `DATABASE_URL`; không mở kết nối DB.                 | Chưa provision trong repository.                             |
| **External services** | Tài khoản test/dev nếu cần acceptance.                    | Placeholder Cloudinary/SMTP values; không gọi service ngoài. | Chưa cấu hình trong repository.                              |

---

### 1.2. Ma Trận Biến Môi Trường (Environment Variables Matrix)

#### 1. Backend (`backend/.env`)

| Tên biến                 | Bắt buộc | Ví dụ giá trị                                               | Mục đích & Giải thích bảo mật                                                 |
| :----------------------- | :------: | :---------------------------------------------------------- | :---------------------------------------------------------------------------- |
| `NODE_ENV`               |    Có    | `production`                                                | Bật chế độ tối ưu hiệu năng của Fastify & NestJS, khóa các script seed/reset. |
| `PORT`                   |    Có    | `5000`                                                      | Cổng lắng nghe của máy chủ Fastify HTTP.                                      |
| `DATABASE_URL`           |    Có    | `postgresql://user:pass@host:5432/mxh_prod?sslmode=require` | Chuỗi kết nối PostgreSQL (Bắt buộc bật SSL trên Staging/Production).          |
| `JWT_ACCESS_SECRET`      |    Có    | _Chuỗi ngẫu nhiên tối thiểu 64 ký tự_                       | Khóa bí mật ký Access Token (Thời hạn 15 phút).                               |
| `JWT_ACCESS_EXPIRES_IN`  |    Có    | `15m`                                                       | Thời gian sống của JWT Access Token trong RAM.                                |
| `JWT_REFRESH_SECRET`     |    Có    | _Chuỗi ngẫu nhiên tối thiểu 64 ký tự_                       | Khóa bí mật ký Refresh Token trong HttpOnly Cookie.                           |
| `JWT_REFRESH_EXPIRES_IN` |    Có    | `7d`                                                        | Thời hạn sống của Refresh Token (7 ngày).                                     |
| `COOKIE_SECRET`          |    Có    | _Chuỗi ngẫu nhiên tối thiểu 32 ký tự_                       | Dùng để ký bảo vệ Cookie (`@fastify/cookie`), chống sửa đổi client-side.      |
| `CORS_ORIGIN`            |    Có    | `https://mxh.domain`                                        | Nguồn được phép gọi API (Tuyệt đối không dùng `*` trên production).           |
| `CLOUDINARY_CLOUD_NAME`  |    Có    | `mxh-prod`                                                  | Tên đám mây lưu trữ Cloudinary.                                               |
| `CLOUDINARY_API_KEY`     |    Có    | `123456789012345`                                           | API Key công khai của Cloudinary.                                             |
| `CLOUDINARY_API_SECRET`  |    Có    | _Chuỗi bí mật 32 ký tự_                                     | **Bí mật tuyệt đối**: Dùng để ký và kiểm tra HMAC SHA-1 upload signature.     |
| `SMTP_HOST`              |    Có    | `smtp.sendgrid.net`                                         | Địa chỉ máy chủ SMTP gửi mail OTP xác thực.                                   |
| `SMTP_PORT`              |    Có    | `465`                                                       | Cổng SMTP (465 SSL hoặc 587 TLS).                                             |
| `SMTP_SECURE`            |    Có    | `true`                                                      | Sử dụng giao thức TLS/SSL an toàn.                                            |
| `SMTP_USER`              |    Có    | `apikey`                                                    | Tài khoản đăng nhập SMTP.                                                     |
| `SMTP_PASS`              |    Có    | _Mật khẩu / API Key gửi mail_                               | Mật khẩu ứng dụng hoặc khóa bảo mật gửi email.                                |
| `EMAIL_FROM`             |    Có    | `"MXH Security" <no-reply@mxh.domain>`                      | Tên hiển thị người gửi trong hòm thư người dùng.                              |

#### 2. Frontend (`frontend/.env.production`)

| Tên biến          | Bắt buộc | Ví dụ giá trị            | Mục đích & Giải thích                                                                                               |
| :---------------- | :------: | :----------------------- | :------------------------------------------------------------------------------------------------------------------ |
| `VITE_API_ORIGIN` |  Không   | `https://api.mxh.domain` | Origin của REST và Socket.IO, không có `/api/v1`. Mặc định để trống và dùng proxy cùng origin. Đặt trước khi build. |

Build bằng `npm run build -w frontend` và phục vụ `frontend/dist/` bằng static host. Chuyển tiếp `/api/v1/*` và `/socket.io/*` (hỗ trợ WebSocket upgrade) tới backend trước quy tắc fallback về `index.html`. Khi dùng origin riêng, cấu hình CORS đúng origin frontend và dùng cùng site để giữ phiên refresh. Chữ ký và thông tin Cloudinary công khai được cấp qua API, không cấu hình secret ở frontend.

---

## 2. Quality CI, Build & Deployment Guidance

### 2.1. Topology tham khảo cho một backend instance (không phải deployment đã provision)

```mermaid
graph TB
    Browser["Browser"] --> Static["Static host for frontend/dist (deployment choice)"]
    Browser --> Proxy["Reverse proxy (deployment choice, WebSocket upgrade)"]
    Static --> Browser
    Proxy --> Backend["One NestJS/Fastify process"]
    Backend --> DB[("PostgreSQL")]
    Backend -.-> Cloudinary["Cloudinary"]
    Backend -.-> SMTP["SMTP provider"]
    Browser -->|"Signed direct media upload"| Cloudinary
```

Backend process count is intentionally one in this reference: Socket.IO online state, domain events and idempotency storage are process-local. This diagram is deployment guidance, not an installed/provisioned topology.

---

### 2.2. CI và lệnh build đang được triển khai

CI quality workflow hiện có tại `.github/workflows/quality.yml`; trên push và pull request, workflow chạy trên Node 22.18.0 với fixture-only environment:

```sh
npm ci
npm run format:check
npm run lint
npm test
npm run build
```

`npm run lint` fail khi Biome/ESLint có warning. `npm test` chạy default unit/transport tests, không chạy DB integration hoặc browser/live suites. `npm run build` chạy contract generation + backend TypeScript check và frontend TypeScript/Vite build. CI không deploy, không chạy migration/seed, không kết nối database hay SMTP/Cloudinary; `DATABASE_URL` chỉ là giá trị fixture để Prisma config có thể sinh contract.

Turbo chạy ở chế độ môi trường `strict`. Các biến cấu hình backend được khai báo trong `globalEnv` tại `turbo.json` để truyền từ môi trường CI xuống các task và tham gia tính cache key. Khi thêm biến cấu hình backend, cập nhật danh sách này; chỉ khai báo `env` trong workflow chưa đủ để task nhận được biến. Nếu gặp `DATABASE_URL is required` dù workflow đã khai báo biến, kiểm tra `globalEnv` trước.

Repository không có `backend/Dockerfile` hoặc deployment manifest được kiểm chứng. Container/static-host recipe cần được viết và xác minh riêng trước khi coi là quy trình có thể triển khai.

---

### 2.3. Runtime hiện có và giới hạn triển khai

Source gọi `app.enableShutdownHooks()`; việc này bật lifecycle shutdown hooks nhưng không tự bảo đảm thời gian drain cụ thể, zero-downtime rollout hay orchestration.

`GET /api/v1/health` trả status, message và timestamp. Endpoint hiện là liveness-only: không probe PostgreSQL, SMTP, Cloudinary hoặc readiness của traffic.

`EventsGateway.onlineUsers`, `EventEmitter2` và `IdempotencyService` dùng trạng thái trong process. Nhiều backend instance có thể bỏ lỡ event, trạng thái online hoặc idempotency records giữa các process; không scale ngang nếu chưa bổ sung shared adapters và kiểm thử. Không có cấu hình load balancer/rolling restart trong repository.

---

## 3. Database migration, backup và restore (hướng dẫn vận hành; chưa provision)

### 3.1. Quy Trình Chạy Migration Trên Production (Migration Execution)

Trước khi kích hoạt deploy code backend mới có thay đổi về cơ sở dữ liệu:

```mermaid
flowchart TD
    Step1["1. Tạo Snapshot / Backup DB tức thời<br/>(pg_dump / Cloud Snapshot)"] --> Step2["2. Kiểm tra tính tương thích ngược<br/>(Expand and Contract Rule)"]
    Step2 --> Step3["3. Chạy lệnh sinh contract<br/>npm run contract:emit"]
    Step3 --> Step4["4. Áp dụng Migration trên Staging trước"]
    Step4 --> Step5{Test Staging Pass 100%?}
    Step5 -->|No| Rollback["Hủy bỏ Deploy, phân tích nguyên nhân"]
    Step5 -->|Yes| Step6["5. Thực thi Migration trên Production DB"]
    Step6 --> Step7["6. Kiểm tra lại tính toàn vẹn bộ đếm<br/>npm run reconcile:counters"]
```

Trước khi migration ngoài môi trường local, xác minh backup, URL đích, quyền và kế hoạch rollback. Quality workflow trong repository chỉ kiểm tra source/build; nó không chạy migration hoặc triển khai migration lên một môi trường.

---

### 3.2. Chiến Lược Sao Lưu Tự Động (Automated Backup & Retention)

Các con số RPO/RTO và chu kỳ bên dưới là mục tiêu ví dụ, chưa đo lường hoặc provision:

- **RPO (Recovery Point Objective)**: mục tiêu đề xuất ≤ 15 phút.
- **RTO (Recovery Time Objective)**: mục tiêu đề xuất ≤ 60 phút.

Lịch WAL, snapshot và `pg_dump` phải được cấu hình riêng bởi operator; repository không tự chạy backup.

#### Lịch Trình Sao Lưu:

1. **Continuous WAL Archiving (Write-Ahead Logging)**:
   - Lưu trữ liên tục các file WAL sang Cloud Object Storage (AWS S3 Glacier / Cloudflare R2), cho phép phục hồi về bất kỳ giây nào trong quá khứ (Point-In-Time Recovery - PITR) trong vòng 14 ngày.
2. **Daily Logical Dump (`pg_dump`)**:
   - Chạy tự động lúc 03:00 sáng hàng ngày:

   ```bash
   pg_dump -Fc -v -h $DB_HOST -U $DB_USER -d $DB_NAME -f "/backups/mxh_db_$(date +%Y%m%d_%H%M%S).dump"
   ```

   - Nén và mã hóa AES-256 trước khi đẩy lên S3 Backup Bucket (Lưu trữ 30 ngày).

---

### 3.3. Kịch Bản Phục Hồi Thảm Họa (Disaster Recovery & Restore Procedure)

Khi cơ sở dữ liệu gặp sự cố nghiêm trọng hoặc dữ liệu bị phá hoại:

```bash
# Bước 1: Khóa toàn bộ kết nối tới Database đang hỏng
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'mxh_prod' AND pid <> pg_backend_pid();

# Bước 2: Tạo một database mới sạch hoàn toàn
CREATE DATABASE mxh_prod_restored WITH TEMPLATE template0;

# Bước 3: Phục hồi từ bản dump gần nhất
pg_restore -v -h $DB_HOST -U $DB_USER -d mxh_prod_restored /backups/mxh_db_latest.dump

# Bước 4: Kiểm tra tính toàn vẹn dữ liệu
psql -h $DB_HOST -U $DB_USER -d mxh_prod_restored -c "SELECT count(*) FROM \"User\";"
psql -h $DB_HOST -U $DB_USER -d mxh_prod_restored -c "SELECT count(*) FROM \"Post\";"

# Bước 5: Chuyển hướng traffic backend sang DB đã phục hồi và chạy script đối soát bộ đếm
npm run reconcile:counters
```

---

## 4. Logging và monitoring (gợi ý, chưa provision)

### 4.1. Nhật Ký Có Cấu Trúc (Structured JSON Logging với Pino)

Hệ thống sử dụng **Pino Logger** (tích hợp mặc định của Fastify Engine) xuất log dưới dạng JSON dòng (NDJSON). Mỗi log line bắt buộc mang theo định danh truy vết `requestId` (Correlation ID):

```json
{
  "level": 30,
  "time": 1729998000123,
  "pid": 4821,
  "hostname": "backend-node-1",
  "reqId": "cm3a9b1c2000008l0h9x0abc1",
  "req": {
    "method": "POST",
    "url": "/api/v1/posts",
    "remoteAddress": "203.0.113.195"
  },
  "res": {
    "statusCode": 201
  },
  "responseTime": 14.8,
  "msg": "request completed"
}
```

_Lợi ích_: Dễ dàng đẩy trực tiếp vào các hệ thống tập trung nhật ký (Datadog, Loki, Grafana, AWS CloudWatch) để lọc lỗi theo `reqId` hoặc `userId`.

---

### 4.2. Ma Trận Cảnh Báo & Ngưỡng Khẩn Cấp (Alerting Rules)

Các alert thresholds bên dưới chỉ là ví dụ. Repository không provision Slack/PagerDuty, metrics scraper hoặc alerting integration.

| Chỉ số giám sát (Metric) | Ngưỡng cảnh báo (Threshold)    | Kênh thông báo                       | Hành động ngay lập tức                                                                 |
| :----------------------- | :----------------------------- | :----------------------------------- | :------------------------------------------------------------------------------------- |
| **API Error Rate (5xx)** | $> 1\%$ trong 5 phút           | Slack `#alerts-critical` + PagerDuty | Kiểm tra error log trong AllExceptionsFilter, truy vết nguyên nhân lỗi hệ thống.       |
| **P95 Request Latency**  | $> 800\text{ ms}$ trong 5 phút | Slack `#alerts-dev`                  | Kiểm tra Slow Queries trên Postgres hoặc tắc nghẽn Pool kết nối.                       |
| **Database Pool Busy**   | $> 80\%$ pool capacity         | Slack `#alerts-critical`             | Kiểm tra các truy vấn giữ transaction quá lâu hoặc thiếu index.                        |
| **Server Memory Usage**  | $> 85\%$ RAM kéo dài           | Slack `#alerts-warning`              | Kiểm tra hiện tượng rò rỉ bộ nhớ (Memory Leak) do WebSocket clients chưa ngắt kết nối. |
| **Healthcheck Failed**   | 2 lần probe thất bại liên tiếp | PagerDuty gọi khẩn cấp               | Khởi động lại container backend tự động, kiểm tra trạng thái tiến trình Fastify.       |

---

## 5. Kịch Bản Xử Lý Sự Cố Khẩn Cấp (Incident Runbook & Troubleshooting Guide)

Dưới đây là **5 kịch bản sự cố thực chiến** điển hình nhất của hệ thống mạng xã hội và các bước xử lý chính xác:

---

### Kịch Bản 1: Người Dùng Bị Văng Đăng Nhập Hàng Loạt (401 Refresh Loop / Session Desync)

- **Hiện tượng**: Người dùng báo cáo đang lướt ứng dụng thì bị đẩy ra trang `/login` liên tục, hoặc console client hiện lỗi `AUTH_SESSION_REVOKED`.
- **Nguyên nhân tiềm ẩn**:
  1. Secret `COOKIE_SECRET` hoặc `JWT_REFRESH_SECRET` bị thay đổi trên server mà không thông báo.
  2. Đồng hồ máy chủ server bị lệch thời gian (NTP time drift) khiến token hết hạn ngay khi vừa cấp.
  3. Xung đột cơ chế xoay vòng Refresh Token (Token Rotation) khi client mở nhiều tab cùng lúc nhưng Single-Flight bị lỗi.
- **Quy trình xử lý (SOP)**:
  1. Kiểm tra log của `AuthService.refreshToken`:

     ```bash
     grep "AUTH_SESSION_REVOKED" /var/log/backend.log
     ```
  2. Kiểm tra đồng bộ thời gian máy chủ:

     ```bash
     timedatectl status # Đảm bảo "NTP service: active" và "System clock synchronized: yes"
     ```
  3. Kiểm tra các bản ghi trong bảng `Session`:

     ```sql
     -- Kiểm tra số lượng session bị revoke bất thường trong 1 giờ qua
     SELECT count(*), "isRevoked" FROM "Session"
     WHERE "updatedAt" > NOW() - INTERVAL '1 hour'
     GROUP BY "isRevoked";
     ```
  4. Nếu do đổi nhầm Secret: Cần rollback lại biến môi trường `COOKIE_SECRET` cũ nếu còn bản lưu, hoặc gửi thông báo bảo trì yêu cầu người dùng đăng nhập lại một lần duy nhất.

---

### Kịch Bản 2: Cơ Sở Dữ Liệu Tắc Nghẽn Kết Nối (Connection Pool Exhaustion / 504 Timeout)

- **Hiện tượng**: Mọi request API đều quay chậm 20 giây rồi báo lỗi `504 Gateway Timeout` hoặc `Timed out waiting for connection from pool after 20000ms`.
- **Nguyên nhân tiềm ẩn**:
  1. Có truy vấn chạy chậm (Slow Query) không có Index đang khóa bảng.
  2. Ai đó vi phạm **Rule 4**: bọc tác vụ I/O chậm (gửi mail SMTP hoặc upload Cloudinary) vào bên trong `prisma.transaction()`.
- **Quy trình xử lý (SOP)**:
  1. Truy vấn các câu lệnh đang chạy lâu nhất trên PostgreSQL:

     ```sql
     SELECT pid, now() - pg_stat_activity.query_start AS duration, query, state
     FROM pg_stat_activity
     WHERE (now() - pg_stat_activity.query_start) > interval '5 seconds'
       AND state != 'idle'
     ORDER BY duration DESC;
     ```
  2. Kill ngay lập tức các truy vấn đang giữ khóa (Locking Queries):

     ```sql
     SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE pid = <PID_GAY_NGHEN>;
     ```
  3. Tạm thời tăng kích thước `poolSize` trong cấu hình kết nối database nếu dung lượng RAM server còn dồi dào.
  4. Kiểm tra lại code vừa deploy để tìm nơi bọc tác vụ ngoài vào Transaction.

---

### Kịch Bản 3: Sai Lệch Bộ Đếm Bài Viết & Lượt Thích (Counter Inconsistency)

- **Hiện tượng**: Bài viết hiển thị `likeCount: 15` nhưng khi mở danh sách chỉ có 10 người thích, hoặc `replyCount` bị âm / không khớp thực tế.
- **Nguyên nhân tiềm ẩn**: Sự cố mạng giữa chừng khi cập nhật bài viết con, hoặc dữ liệu seed/test chưa được đối soát.
- **Quy trình xử lý (SOP)**:
  1. Xác nhận `DATABASE_URL` trỏ đúng môi trường, có backup và được phép cập nhật trước khi chạy đối soát. Lệnh sau ghi lại counter, không phải dry-run:

     ```bash
     cd backend
     npm run reconcile:counters
     ```
  2. Script đối soát cả bài active và tombstone còn giữ. `replyCount` là số **direct reply rows còn tồn tại**, gồm tombstone cần giữ cho descendants; không phải tổng replies còn hiển thị. Các counter tương tác khác vẫn đếm quan hệ tương ứng.
  3. Kiểm tra `totalScanned` và `correctedCount` trong log. Cleanup/purge chỉ hard-delete tombstone không còn row tham chiếu `parentId` hoặc `rootId`, sau khi lấy row lock trong transaction; counter bằng 0 không đủ để cho phép xóa. Purge chọn tối đa 200 orphan tombstones mỗi batch, theo ID và `FOR UPDATE SKIP LOCKED`; tombstone còn được tham chiếu không chiếm chỗ trong batch. Mỗi batch dùng transaction riêng, kiểm tra lại cả hai quan hệ bằng statement mới sau khi khóa, rồi commit trước khi chọn batch tiếp theo. Một lần chạy tiếp tục đến khi không chọn được candidate, cộng dồn số row đã xóa; row bị worker khác khóa sẽ được bỏ qua để xử lý ở lần chạy sau. OTP/session/notification vẫn được dọn một lần trước vòng lặp tombstone.

  Trước repair dữ liệu cũ, có thể chạy truy vấn chỉ đọc sau để tìm quan hệ thiếu và visibility lệch với root:

  ```sql
  SELECT p.id, p."parentId", p."rootId", p.visibility,
         r.visibility AS "rootVisibility"
  FROM "post" p
  LEFT JOIN "post" parent ON parent.id = p."parentId"
  LEFT JOIN "post" r ON r.id = p."rootId"
  WHERE (p."parentId" IS NOT NULL AND parent.id IS NULL)
     OR (p."rootId" IS NOT NULL AND r.id IS NULL)
     OR (p."parentId" IS NOT NULL AND p."rootId" IS NULL)
     OR (r.id IS NOT NULL AND p.visibility <> r.visibility);
  ```

  FK `ON DELETE SET NULL` có thể đã xóa cả hai ID của row từng là reply; truy vấn này không thể nhận ra mọi trường hợp đó. Đối chiếu backup/audit trail để xác định cây và quyền gốc trước khi khôi phục. Không suy đoán root từ tác giả hoặc tự thay visibility hàng loạt. Bản sửa cleanup ngăn mất liên kết mới, không tự phục hồi liên kết đã mất.

---

### Kịch Bản 4: Lỗi Upload Media / Chữ Ký Không Hợp Lệ (`MEDIA_INVALID_SIGNATURE`)

- **Hiện tượng**: Người dùng đính kèm ảnh vào bài viết, thanh tiến trình upload đạt 100% nhưng khi ấn "Đăng bài" thì nhận lỗi `400 Bad Request: Chữ ký media không hợp lệ`.
- **Nguyên nhân tiềm ẩn**:
  1. `CLOUDINARY_API_SECRET` ở backend khác với secret của tài khoản Cloudinary đang tạo signature.
  2. Client-side tự ý sửa đổi `publicId` hoặc `version` sau khi tải file lên.
  3. Quy tắc format chuỗi SHA-1 bị lệch giữa lúc ký và lúc đối chiếu.
- **Quy trình xử lý (SOP)**:
  1. Kiểm tra log chữ ký tại `PostsService.verifyMediaItems`:
     - Kiểm tra chuỗi payload tạo signature: `public_id=${publicId}&version=${version}${apiSecret}`.
  2. Đảm bảo biến môi trường `CLOUDINARY_API_SECRET` trên server không bị khoảng trắng thừa (trailing spaces).
  3. Thử tạo một upload signature mẫu qua API:

     ```bash
     curl -X GET "https://api.mxh.domain/api/v1/media/upload-signature?folder=posts&mediaType=image" \
       -H "Authorization: Bearer <VALID_TOKEN>"
     ```
  4. Xác nhận giá trị `apiKey` và `cloudName` trả về khớp chính xác với Dashboard của Cloudinary.

---

### Kịch Bản 5: Rò Rỉ Bộ Nhớ & Zombie Sockets Trên EventsGateway

- **Hiện tượng**: RAM của server backend tăng dần đều theo thời gian (Memory Leak), không hạ xuống kể cả khi ít người online. WebSocket Gateway phản hồi chậm chạp.
- **Nguyên nhân tiềm ẩn**: Client bị mất mạng đột ngột (tắt máy, chuyển mạng Wi-Fi sang 4G) nhưng sự kiện `disconnect` không kích hoạt dọn dẹp `Set<socketId>` trong Map `onlineUsers`.
- **Quy trình xử lý (SOP)**:
  1. Kiểm tra kích thước map người dùng trực tuyến trong `EventsGateway`:

     ```typescript
     // Số lượng user online thực tế vs số lượng socket kết nối
     this.logger.log(`Online users map size: ${this.onlineUsers.size}`);
     ```
  2. Cấu hình Ping/Pong timeout chặt chẽ hơn trong Socket.IO server:

     ```typescript
     // Trong cấu hình @WebSocketGateway
     pingInterval: 10000, // 10 giây ping một lần
     pingTimeout: 5000,   // 5 giây không pong -> ngắt kết nối lập tức
     ```
  3. Backend hiện không có instance dự phòng được cấu hình. Restart làm disconnect socket; client sẽ cần reconnect. Deployment do operator quản lý phải dự trù downtime nếu chưa triển khai failover riêng.

---

## 6. Dọn ảnh tin nhắn không được gửi

Sau khi triển khai migration `20261126T0229_message_media`, dùng script từ thư mục gốc repo:

```sh
# Mặc định chỉ thống kê, không xóa ảnh hoặc tạo reservation.
npm run purge:message-media -w backend
# Xem kết quả dry-run trước khi bật xóa thật.
npm run purge:message-media -w backend -- --apply
```

Script chỉ xét ảnh trong `mxh/{userId}/messages/` cũ hơn 24 giờ, đọc inventory theo trang. `candidates` là số ảnh cũ cần kiểm tra, có thể gồm ảnh đã gắn vào tin; `deleted` chỉ tăng khi xóa thành công. Ảnh đã được tham chiếu trong `MessageMedia` được bỏ qua khi kiểm tra dưới khóa PostgreSQL. Không áp dụng script này cho posts, avatars hoặc banners.

Cleanup và gửi tin dùng cùng advisory transaction lock theo publicId. Cleanup ghi reservation `PENDING` rồi commit trước khi gọi Cloudinary; gửi tin từ chối ảnh đã có reservation. Khi Cloudinary lỗi, hoặc đã xóa nhưng bước cập nhật DB lỗi, lần chạy kế tiếp đọc lại `PENDING` từ DB để retry. Cloudinary trả `not found` được coi là xóa thành công. Không xóa thủ công reservation để tái sử dụng publicId; cần upload một ảnh mới. Script trả exit code khác 0 nếu có ảnh xử lý lỗi.

Có thể cấu hình cron hàng ngày trên máy triển khai, sau khi kiểm tra dry-run bằng cùng môi trường và tài khoản chạy ứng dụng. Ví dụ (thay `/srv/mxh` và bảo đảm PATH có Node/npm):

```cron
30 2 * * * cd /srv/mxh && npm run purge:message-media -w backend -- --apply >> /var/log/mxh-message-media.log 2>&1
```

Theo dõi `failed` và số reservation `PENDING`; sửa kết nối Cloudinary/PostgreSQL rồi chạy lại cùng lệnh. Không giữ transaction trong network I/O. Cron ví dụ chỉ là hướng dẫn; tác vụ phát triển không tự cài lịch vào máy.

## 7. Danh Mục Kiểm Tra Khi Bàn Giao & Vận Hành (Operational Readiness Checklist)

Trước khi công bố dịch vụ cho người dùng chính thức (Go-Live):

- [ ] **Bảo mật**: Toàn bộ Secret (`JWT_*`, `COOKIE_SECRET`, `CLOUDINARY_API_SECRET`) là chuỗi ngẫu nhiên mạnh được sinh tự động, không dùng giá trị mặc định của `.env.example`.
- [ ] **Mạng & SSL**: Đã cài đặt chứng chỉ SSL/TLS A+ (Let's Encrypt / Cloudflare), bật HTTPS bắt buộc.
- [ ] **CORS**: `CORS_ORIGIN` chỉ trỏ chính xác đến domain Frontend, không để `*`.
- [ ] **Database Backup**: Cron Job sao lưu DB tự động đã hoạt động và được kiểm tra phục hồi thử thành công.
- [ ] **Healthcheck**: Endpoint `/api/v1/health` được kết nối với hệ thống Uptime Monitoring (BetterStack / UptimeKuma).
- [ ] **Scripts Kiểm Toán**: Script `npm run reconcile:counters` chạy trơn tru không phát sinh lỗi cú pháp.
- [ ] **Tài Liệu Hóa**: Bộ 5 file Playdoc (`01-architecture.md` $\rightarrow$ `05-runbook-deploy.md`) đã được cập nhật đầy đủ và đồng bộ vào repo.

## 8. Vận hành thẻ xem trước liên kết — cập nhật 17/12/2026

Chức năng không yêu cầu biến môi trường/API key mới hoặc migration. Backend cần DNS và HTTP(S) outbound tới website public; ảnh được browser tải trực tiếp, không qua Cloudinary. Nếu thẻ chỉ hiện tên miền, kiểm `GET /api/v1/links/preview` với query URL đã encode, rồi phân biệt preview null, ảnh null và browser tải ảnh lỗi. Cache backend lỗi 1 phút/thành công 1 giờ; frontend cache 1 phút, reload tạo cache mới. Restart backend xóa cache process, không làm mới cache process khác.

Bộ tải dừng ở hết head nên không loại trang chỉ vì body lớn. Head quá 1 MiB, timeout 6 giây, hơn 3 chuyển hướng, đích nội bộ, MIME sai, nội dung nén hoặc trang chống bot vẫn có thể trả preview null. Không tắt kiểm URL/DNS để xử lý lỗi. [Hướng dẫn/giới hạn](all/link-previews.md), [kiểm thử hồi quy](all/12-kiem-thu-va-chat-luong.md).
