# 13. Triển khai và vận hành

Đối chiếu source **05/12/2026**. Repository có [Dockerfile backend](../../backend/Dockerfile) và [quality CI](../../.github/workflows/quality.yml), chưa có CD, compose/Kubernetes, reverse proxy, backup scheduler hoặc monitoring được provision. Quy trình triển khai/backup bên dưới là hướng dẫn cần nghiệm thu tại môi trường đích.

## Topology và ranh giới triển khai

```mermaid
flowchart LR
  Browser[Trình duyệt] --> Edge[TLS + static host / reverse proxy]
  Edge --> Static[frontend/dist]
  Edge --> BE[Một backend NestJS/Fastify]
  BE --> DB[(PostgreSQL)]
  BE --> SMTP[SMTP]
  BE --> Cloud[Cloudinary API]
  Browser -->|Signed direct upload / CDN| Cloud
```

Triển khai một backend process trước khi có thiết kế phân tán: online map, event bus, idempotency và typing/throttle state nằm trong RAM. Sticky session chỉ giữ tuyến socket, không tự chia sẻ các state này. Reload/restart làm mất chúng; client cần nạp lại dữ liệu qua REST. [08](08-realtime-va-thong-bao.md) và [16](16-gioi-han-va-huong-phat-trien.md) mô tả giới hạn.

Dùng HTTPS cho origin trình duyệt, NODE_ENV=production cho cookie Secure, CORS_ORIGIN đúng frontend. Cấu hình SMTP hiện chỉ chấp nhận host/port theo [11](11-cai-dat-va-cau-hinh.md), không dùng ví dụ provider tùy ý từ tài liệu cũ. PostgreSQL, cloud và email phải do đơn vị vận hành chuẩn bị và kiểm soát quyền; source không cho biết tài khoản thực hay domain đang triển khai.

## Build và runtime

Tại gốc repository, quy trình ứng viên release:

```sh
npm ci
npm run format:check
npm run lint
npm test
npm run build
```

Bổ sung DB/browser/live phù hợp thay đổi theo [12](12-kiem-thu-va-chat-luong.md). Lệnh trên chưa chạy lại trong lượt tài liệu. Ghi revision, lockfile, runtime, cấu hình public build và kết quả kiểm tra để tái hiện artifact.

| Thành phần             | Build tạo gì                                                     | Cách phục vụ                                                   |
| ---------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------- |
| Backend                | Contract emit + TypeScript `--noEmit`; không tạo JavaScript dist | Chạy source qua `@swc-node/register/esm-register`              |
| Frontend               | Typecheck rồi Vite tạo `frontend/dist`                           | Static host có SPA fallback và chuyển tiếp API/socket          |
| Frontend start/preview | `vite preview`                                                   | Công cụ xem build; repo chưa cấu hình static server production |

Runtime backend từ thư mục backend:

```sh
node --import @swc-node/register/esm-register src/index.ts
```

SWC hiện là devDependency nhưng runtime cần nó. Không prune devDependencies rồi kỳ vọng lệnh source runtime còn hoạt động; muốn artifact JavaScript/production-only dependency cần thay và nghiệm thu build pipeline riêng.

## Container backend hiện có

Build từ **gốc repository**, vì Dockerfile COPY root lockfile và cả hai workspace manifest:

```sh
docker build -f backend/Dockerfile -t mxh-backend:local .
```

Dockerfile dùng builder/runner `node:22-alpine`; builder cài libc6-compat, npm ci và backend build. Runner copy toàn node_modules và backend, chạy user nestjs UID/GID1001, mặc định NODE_ENV=production/PORT5000, expose5000 và source runtime. Không có image frontend hoặc HEALTHCHECK trong Dockerfile. Tag Node22 Alpine không pin đúng patch22.18.0 của CI; việc build/chạy image chưa được chứng minh trong lượt này.

Khi chạy phải cấp cấu hình backend qua môi trường và chỉ publish cổng cần cho proxy. Không bake .env hoặc secret vào image; [.dockerignore](../../.dockerignore) bỏ các file .env, docs và node_modules khỏi context. Kiểm tra memory, shutdown, DNS/DB/TLS và native dependencies trên image thực trước release; không suy ra tương thích Alpine chỉ từ typecheck.

## Static host, proxy và cookie

Chọn same-origin giúp frontend dùng `VITE_API_ORIGIN` rỗng. Thứ tự định tuyến cần là:

1. `/api/v1` và mọi đường dẫn con chuyển nguyên path tới backend.
2. `/socket.io/` chuyển tới cùng backend, hỗ trợ cả polling và WebSocket upgrade; timeout đáp ứng kết nối dài.
3. Asset tĩnh được phục vụ từ dist; các route UI hợp lệ còn lại fallback `index.html`.

Đừng đưa API 404 hoặc Socket.IO handshake vào SPA fallback: client sẽ nhận HTML thay JSON hoặc không kết nối được. Nạp lại trực tiếp `/posts/{id}`, `/profile/{username}` và `/messages/{id}` phải mở được shell. Tên path/path prefix tại gateway và proxy phải thống nhất.

Nếu dùng origin backend riêng, đặt `VITE_API_ORIGIN` trước build, không kèm /api/v1; server CORS dùng origin frontend và credentials. Cookie refresh HttpOnly/SameSite=Lax/path=/api/v1/auth; cross-origin không đồng nghĩa cross-site, và CORS không tự làm cookie cross-site hoạt động. Xem [07](07-xac-thuc-va-bao-mat.md). `MXH_BACKEND_URL` chỉ dành Vite dev/preview, không cấu hình proxy production trong bundle.

Chưa có proxy config hoặc trustProxy trong bootstrap để xác nhận IP thực phía sau proxy. Cần kiểm tra IP/rate buckets ở topology đích, đồng thời bảo đảm header request-id không được coi là chứng cứ định danh người dùng.

## Migration, release và rollback

1. Chọn môi trường, revision và image/artifact cụ thể. Đọc [5 gói migration](05-co-so-du-lieu.md), thay đổi schema và tác động dữ liệu. Không chạy seed demo trên production.
2. Tạo backup và thử phục hồi trước thay đổi khó đảo ngược. Xác định khoảng dừng ghi và khả năng code cũ/mới chạy cùng schema; chưa có rollout tự động trong repo.
3. Từ backend với cấu hình đúng DB: contract emit → migration status → `prisma db migrate --show`; kiểm route trước apply. Cú pháp đầy đủ ở [11](11-cai-dat-va-cau-hinh.md).
4. Áp dụng migration đã review trên staging, nghiệm thu nghiệp vụ và dữ liệu. Không dùng reset/db update để bỏ graph migration của DB đang dùng.
5. Chọn cửa sổ triển khai, áp dụng các bước đã kiểm chứng, start backend rồi frontend artifact phù hợp. Smoke health, đọc public, login/refresh, hai tài khoản nhắn/nhận, upload test và deep link.
6. Quan sát lỗi/request ID, counter/unread và reconnect; ghi lại version đã triển khai và migration refs. Không coi health ok là DB sẵn sàng.

Rollback code chỉ an toàn nếu schema vẫn tương thích. Repo không cung cấp một lệnh rollback DB chung có thể bảo đảm dữ liệu. Nếu migration không đảo ngược được, chọn forward fix hoặc phục hồi backup theo kế hoạch đã thử; ghi rõ mất dữ liệu sau thời điểm backup. Không khẳng định rolling restart hay zero downtime từ việc bật enableShutdownHooks.

## Backup và khôi phục — quy trình đề nghị

Repository chưa chọn RPO/RTO, lịch backup, vị trí lưu, mã hóa, thời gian giữ hay người chịu trách nhiệm. Đơn vị vận hành phải đặt các giá trị theo nhu cầu thực và kiểm tra restore định kỳ. DB chứa hash mật khẩu/token/OTP, email/IP và message; bảo vệ backup và log theo cùng quyền truy cập dữ liệu gốc.

Một bản sao DB cần kèm revision/schema migration refs và manifest artifact, nhưng **không chứa toàn bộ file Cloudinary**. Metadata publicId/URL trong DB không phục hồi được asset đã xóa; chính sách backup/retention media là việc riêng cần thiết kế với cloud.

Quy trình phục hồi: chuẩn bị DB đích rỗng riêng → kiểm bản backup/phiên bản PostgreSQL → restore vào đích thử → so model/constraint/ref migration và số lượng bản ghi phù hợp → kiểm thread/media/message/quyền/session → chạy smoke với dịch vụ test → mới quyết định chuyển traffic. Không thử restore ghi đè DB đang hoạt động. Nếu khôi phục cả Session từ backup cũ, cân nhắc thu hồi phiên và luân chuyển khóa theo tình huống an ninh; code chưa có công cụ quản trị incident chuyên dụng.

## Bảo trì dữ liệu

Các lệnh từ repository root dưới đây **có tác dụng thật khi chạy**, không có scheduler tự động đi kèm.

| Lệnh                                                | Tác dụng                                                      | Điều cần kiểm tra                                                                |
| --------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run reconcile:counters -w backend`             | Quét và sửa 5 counter, batch500                               | Ghi scanned/corrected/discrepancies; reply count gồm reply tombstone còn giữ     |
| `npm run purge:retention -w backend`                | Xóa OTP, session, read notification và tombstone đủ điều kiện | Không có dry-run; phạm vi toàn DB, không chỉ fixture                             |
| `npm run purge:message-media -w backend`            | Dry-run danh sách ảnh messages cũ                             | Ứng viên dry-run có thể đang được tham chiếu; không dùng như số orphan chính xác |
| `npm run purge:message-media -w backend -- --apply` | Reservation, kiểm reference dưới khóa rồi xóa Cloudinary      | Chỉ prefix messages, cũ hơn24h; retry reservation PENDING; lỗi xóa phải theo dõi |
| `npm run seed -w backend -- --dry-run`              | Thống kê dataset                                              | Không kiểm kết nối DB và không chứng minh schema đã sẵn sàng                     |
| `npm run seed -w backend`                           | Ghi dữ liệu demo, có thể cập nhật counters                    | Chỉ DB test/dev riêng; guard production/remote có trong seed                     |

Retention xóa OTP hết hạn hơn1 ngày; session revoked đủ điều kiện xóa ngay **hoặc** expired hơn30 ngày; notification đã đọc có createdAt hơn90 ngày; post tombstone không còn parent/root reference. Ba nhóm đầu chung transaction; tombstone lock/recheck theo batch200 và transaction riêng đến hết ứng viên. Chi tiết [05](05-co-so-du-lieu.md).

Purge retention và reconcile catch/log lỗi nhưng không đặt exitCode trong catch. Scheduler tương lai phải đọc lỗi/log/kết quả, không dựa duy nhất exit0. Media purge có báo lỗi/exitCode1 và reservations, nhưng cần giám sát backlog PENDING. Xóa asset bài/profile sau commit là best effort, chưa có retry queue bền vững hoặc sweeper chung cho mọi loại media.

## Health, log và xử lý sự cố

`GET /api/v1/health` trả status/message/timestamp từ AppService. Không truy vấn DB, SMTP hay Cloudinary. Fastify bật logger, nhận hoặc tạo x-request-id và trả header; AllExceptionsFilter dùng request ID trong lỗi. Log cần tập trung và giới hạn quyền nếu triển khai; chưa có metrics/traces/alert provisioning hoặc log retention trong repo.

| Hiện tượng               | Đối chiếu trước                                              | Hành động tiếp theo                                                       |
| ------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Backend không start      | COOKIE_SECRET32+, Joi/env, DATABASE_URL, port                | Sửa cấu hình theo11; đọc startup error trước restart                      |
| Health ok nhưng feed lỗi | DB connection/schema/ref, request ID                         | Đọc lỗi backend, kiểm migration đã áp dụng; không reset DB                |
| API trả HTML             | Thứ tự proxy/fallback                                        | Ưu tiên /api/v1 và /socket.io trước index.html                            |
| OTP không tới            | SMTP whitelist/TLS/user/from, log gửi                        | Dùng test mailbox; kiểm rollback user/code theo nhánh nghiệp vụ           |
| Refresh/logout lặp       | Cookie Secure/site/path, CORS, multi-tab, token reuse        | So07; tránh retry vô hạn token revoked hoặc gửi mutation của user cũ      |
| Socket không nhận        | Origin/path/upgrade, session bị rotate/revoke, process count | Kiểm reconnect; nạp REST; không coi online map là durable queue           |
| Ảnh không gửi            | Prefix/chữ ký/version/metadata/size/reservation              | So09; không sửa DB trỏ vào URL tùy ý                                      |
| Counter lệch             | Delete/reply/tombstone/seed và mutation mới                  | Xác định nguyên nhân rồi reconcile có kiểm soát                           |
| Unread chậm              | REST reload/event, readAt, phiên/current user                | Phân biệt unread notification và chat, không dùng typing làm read receipt |
| Media cleanup lỗi        | Cloud permissions/rate/error và PENDING                      | Kiểm reference/khóa, retry script phù hợp; không xóa tay cả folder        |

Nguồn và cập nhật: [Dockerfile](../../backend/Dockerfile), [bootstrap](../../backend/src/index.ts), [health](../../backend/src/app/app.service.ts), [retention](../../backend/src/scripts/purge-retention.ts), [reconcile](../../backend/src/scripts/reconcile-counters.ts), [message purge](../../backend/src/scripts/purge-message-media.ts), [CI](../../.github/workflows/quality.yml), [runbook cũ](../05-runbook-deploy.md). Khi có triển khai thực, bổ sung topology/config đã review, owner, smoke log và restore drill; phân biệt số liệu đo thực với mục tiêu đề nghị.
