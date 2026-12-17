# 12. Kiểm thử và chất lượng

Đối chiếu source ngày **05/12/2026**. Tài liệu phân biệt suite có trong repository, kết quả lịch sử và các kiểm tra thực hiện trong lượt biên soạn. Danh sách lệnh nguyên văn ở [phụ lục công cụ](reference/tooling.md).

## Các tầng kiểm thử

| Tầng                     | Lệnh từ thư mục gốc                                                 | Điều kiện và phạm vi                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gate mặc định            | `npm run format:check`, `npm run lint`, `npm test`, `npm run build` | Cài dependency; backend có cấu hình fixture cần thiết. Không mặc định chạy DB/browser/live                                                                     |
| Backend nghiệp vụ        | `npm run test --workspace=backend`                                  | Tổng hợp links, posts, auth, notifications, messaging, media, mail, users, gateway, search, retention, idempotency, module và fixture; `seed:check` chạy riêng |
| Frontend thuần           | `npm run test --workspace=frontend`                                 | `node --test checks/*.test.ts`; helpers/model/route/platform/typing/media/realtime, không khởi chạy Chromium                                                   |
| Auth với PostgreSQL      | `npm run test:auth:integration --workspace=backend`                 | `AUTH_TEST_DATABASE_URL`; DB test loopback đã migrate                                                                                                          |
| Retention với PostgreSQL | `npm run test:posts:retention:integration --workspace=backend`      | `POSTS_TEST_DATABASE_URL`; DB dùng một lần, kiểm tra khóa và quan hệ thread                                                                                    |
| Messaging với PostgreSQL | `npm run test:messaging:integration --workspace=backend`            | `MESSAGING_TEST_DATABASE_URL`; DB test loopback đã migrate; media metadata vẫn có fixture                                                                      |
| Trình duyệt với fixture  | `npm run test:browser --workspace=frontend`                         | Vite đang chạy, Playwright Chromium; REST/cloud được mô phỏng, có luồng nhiều tab và Socket.IO fixture                                                         |
| Giao diện                | `npm run test:appearance --workspace=frontend`                      | Vite + Chromium; theme, viewport, font, contrast/focus/reduced motion theo ca có trong file                                                                    |
| Nghiệm thu local thật    | `npm run test:live --workspace=frontend`                            | Deployment loopback, dữ liệu demo riêng, `MXH_LIVE_TEST_URL` bắt buộc; tạo dữ liệu thật                                                                        |
| Kiểm tra dataset seed    | `npm run seed:check --workspace=backend`                            | Chạy `src/scripts/seed-data.test.ts` kiểm tra dataset thuần; không nằm trong `npm test` backend và không chạy script ghi seed                                  |
| Inbox browser độc lập    | `cd frontend` rồi `node checks/inbox-browser.test.mjs`              | Tự mở Vite tại `127.0.0.1:4317` với `--strictPort`, cần Chromium và cổng trống; API/upload/CDN là fixture                                                      |
| HTTP black-box           | Chạy lệnh bên dưới trong `backend`                                  | Backend test đã chạy; credentials/token/cookie riêng; không import implementation                                                                              |

```bash
node --import @swc-node/register/esm-register --test e2e/backend.contract.test.ts
```

Integration DB từ chối NODE_ENV=production và URL ngoài loopback. Auth và retention gán `DATABASE_URL` từ biến test trước khi import ORM, thay secrets JWT trong auth nhưng không tự ép `NODE_ENV=test`; messaging ép `NODE_ENV=test`, thay secrets JWT/cookie và cấu hình cloud fixture trước khi import AppModule. Cả ba có import `dotenv/config`: khi chạy riêng cần chủ động cấp môi trường test phù hợp, không coi file môi trường local là fixture mặc định. Đây là guard của test, không chứng minh database được chọn có thể xóa an toàn. Đặc biệt retention gọi purge toàn cục: phải dùng database có thể bỏ hoàn toàn, không dùng DB chia sẻ chỉ vì tài khoản fixture có tên riêng. Các suite cần schema đã migrate; không tự thay thế quy trình migration.

## Kiểm thử liên kết web — bổ sung 17/12/2026

- `npm run test:links -w backend` nằm trong default backend test: [fixture](../../backend/src/links/links.test.ts) kiểm parser, URL/IP/DNS, cache/gộp request, redirect, MIME, giới hạn và metadata của trang có body lớn. Có ca head bị chia chunk UTF-8, chuỗi `</head>` trong script/comment và head quá lớn.
- `npm test -w frontend` gồm [links.test.ts](../../frontend/checks/links.test.ts): HTTP(S)/www, dấu câu, dấu ngoặc và link đầu.
- `npm run test:browser -w frontend` gọi [links-browser.mjs](../../frontend/checks/links-browser.mjs): feed, composer, xóa/đổi link, response cũ, fallback, gửi bài/tin và viewport 390 px. Cần Vite đang chạy và Chromium; dùng `MXH_TEST_URL` khi đổi cổng. Ảnh/API là fixture, không chứng minh khả năng lấy metadata mọi website thật.

Kết quả đã chạy và kiểm tra YouTube thực tế được ghi riêng tại [báo cáo](verification/2026-12-17-link-previews.md); [chuyên đề](link-previews.md) mô tả giới hạn.

## Bản đồ kiểm thử backend

| Nhóm nguồn                                                                                                                                                                                                                           | Điều được kiểm tra                                       | Giới hạn                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| [auth](../../backend/src/auth/auth.service.test.ts), [access-session](../../backend/src/auth/access-session.service.test.ts), [controller](../../backend/src/auth/auth.controller.test.ts)                                           | OTP/claim, rotation/reuse, session active, cookie và lỗi | Fixture không thay thế đồng thời thật trên DB; integration có script riêng |
| [posts service](../../backend/src/posts/posts.service.test.ts), [repository](../../backend/src/posts/posts.repository.test.ts)                                                                                                       | Quyền root/reply, tombstone, counter, cursor/projection  | Cấu trúc query/fixture và nghiệp vụ; transaction thực cần DB suite         |
| [notifications privacy](../../backend/src/notifications/notifications.privacy.test.ts), [listener](../../backend/src/notifications/notifications.listener.test.ts)                                                                   | Che preview, chuyển event, lỗi side effect               | Không chứng minh exactly-once hoặc giao hàng bền vững                      |
| [messaging service](../../backend/src/messaging/messaging.service.test.ts), [media](../../backend/src/messaging/message-media.service.test.ts)                                                                                       | Membership, retry, media proof và mapping                | Không chứng minh Cloudinary thực nếu dùng metadata fixture                 |
| [typing transport](../../backend/src/messaging/messaging-typing.transport.test.ts)                                                                                                                                                   | Socket.IO local, typing start/stop/expiry/revocation     | Session/membership fixture; không phải cả stack production                 |
| [media](../../backend/src/media/media.service.test.ts), [mail](../../backend/src/mail/mail.service.test.ts), [users](../../backend/src/users/users.service.test.ts)                                                                  | Chữ ký, profile/follow/password, lời gọi gửi mail        | Không dùng mail delivery/cloud thật trong default gate                     |
| [common](../../backend/src/common/idempotency/idempotency.interceptor.test.ts), [filter](../../backend/src/common/filters/all-exceptions.filter.test.ts), [throttle](../../backend/src/common/guards/tiered-throttler.guard.test.ts) | Idempotency, lỗi chuẩn hóa, rate buckets                 | Cache/storage vẫn trong process                                            |
| [retention](../../backend/src/scripts/purge-retention.test.ts), [media cleanup](../../backend/src/scripts/purge-message-media.test.ts), [seed](../../backend/src/scripts/seed-data.test.ts)                                          | Điều kiện purge, reservation, tính toàn vẹn dataset      | Unit không xóa DB/cloud thực                                               |
| [fixture infrastructure](../../backend/src/testing/stub.test.ts), [module](../../backend/src/app.module.test.ts)                                                                                                                     | Stub/ORM proxy, module composition                       | Test harness không phải runtime deployment                                 |

Khi sửa một miền, đọc cả service và repository tests. Test chỉ so câu query hoặc mock calls có giá trị giới hạn; quyền, race và lỗi sau commit cần ca hành vi tương ứng. Không suy ra phần trăm coverage từ số test. Không tìm thấy coverage threshold bắt buộc trong quality workflow.

## Trình duyệt, live và black-box

[Browser suite](../../frontend/checks/browser.test.mjs) dùng `MXH_TEST_URL` (mặc định http://localhost:3000), có thể lưu ảnh vào `MXH_SHOTS`. [Auth browser](../../frontend/checks/auth-browser.mjs) kiểm tra BroadcastChannel/Web Locks, đổi danh tính và lỗi refresh; [inbox browser](../../frontend/checks/inbox-browser.mjs) kiểm tra soạn/gửi/retry/ảnh/typing. Chúng quan sát React thật với API fixture. Các file `*.mjs` không nằm trong glob test mặc định `*.test.ts`.

[Inbox browser độc lập](../../frontend/checks/inbox-browser.test.mjs) khác helper `inbox-browser.mjs` được `test:browser` gọi: script độc lập spawn Vite, kiểm tra năm ảnh/tin chỉ ảnh, bàn phím/focus viewer và viewport mobile rồi đóng browser/server trong `finally`. Nó chưa được manifest hoặc CI gọi; phải chạy bằng lệnh riêng trong bảng trên. Có tên `test` trong file không có nghĩa ca đó thuộc gate mặc định.

[Appearance suite](../../frontend/checks/appearance.test.mjs) là mẫu kiểm tra định danh, responsive và accessibility ở các tình huống được viết. Chưa đủ để chứng nhận toàn ứng dụng đạt một chuẩn tiếp cận hoặc mọi CSS override tương đương thị giác.

[Live suite](../../frontend/checks/live.test.mjs) dùng minhthu/phuonglinh trong seed riêng; password có thể thay bằng `MXH_TEST_PASSWORD`. `MXH_TEST_SHARED_COOKIE_TABS=1` chọn nhánh tab chung cookie. Suite tạo post/bookmark/message; không có cam kết dọn hết dữ liệu ứng dụng sau khi kết thúc. `MXH_SHOTS` chọn nơi ghi ảnh; cần chuẩn bị thư mục có quyền ghi.

Cloud thật chỉ bật khi `MXH_TEST_CLOUDINARY=1`. [Live media](../../frontend/checks/inbox-live-media.mjs) yêu cầu `MXH_TEST_CLOUDINARY_CLOUD_NAME` khớp `CLOUDINARY_CLOUD_NAME` cùng API key/secret trong process test, không đưa vào VITE_*. Ca này kiểm tra upload, lưu ảnh, mất HTTP response sau commit và retry không tạo message kép. Cleanup chỉ nhắm assets do ca đó upload trong `finally`; process chết đột ngột có thể để lại tài sản.

[Black-box README](../../backend/e2e/README.md) và [test](../../backend/e2e/backend.contract.test.ts) nhận `E2E_BASE_URL` bao gồm /api/v1, email/password của hai tài khoản hoặc token/cookie cấp sẵn. `E2E_POST_ID` có thể cung cấp post có sẵn. Thiếu cấu hình làm skip ca tương ứng; “không có ca fail” khi tất cả skip không phải nghiệm thu thành công. Khác ba suite DB và suite live, black-box không kiểm tra hostname loopback hoặc chặn `NODE_ENV=production`; operator phải tự chọn backend và tài khoản test riêng. Suite có thao tác ghi post/reply/like/bookmark/repost/message; không xem nó như health probe chỉ đọc.

## CI hiện tại

[Quality workflow](../../.github/workflows/quality.yml) chạy trên push và pull_request, chỉ có quyền contents:read. Job Ubuntu cài Node **22.18.0**, npm **11.19.0**, `npm ci` rồi format check → lint zero warnings → default tests → build workspaces. Biến DB/SMTP/cloud trong workflow là fixture, không phải secrets production.

Không có service PostgreSQL, chạy migration, Chromium, suite live, container smoke hoặc deploy trong workflow này. Chưa có job tách coverage/security/load hay artifact hình ảnh để suy ra kết quả của chúng. Turbo test cache bị tắt; build có cache và output dist, dù backend build chỉ emit contract và typecheck. Muốn ghi kết quả chạy mới cần ghi cache/force và môi trường rõ ràng.

## Quy trình xác minh một thay đổi

1. Xác định hợp đồng bị tác động: DTO/status/permission, DB constraints, event, UI và script vận hành.
2. Chạy suite tập trung để tìm lỗi trước; cập nhật fixture khi hợp đồng đổi, không chỉ nới assertion cho qua.
3. Chạy gate mặc định với cấu hình fixture hợp lệ; đối chiếu thay đổi generated contract khi build.
4. Nếu đổi query/transaction, dùng DB riêng; đổi UX/multi-tab/CSS thì thêm browser/appearance; đổi upload thì nghiệm thu test cloud khi được cấp môi trường.
5. Ghi lệnh, revision, ngày, Node/npm, số pass/fail/skip, services thật hay fixture và kiểm tra chưa chạy. Chụp khác biệt UI có ý nghĩa khi cần.

Đây là quy trình đề nghị cho lần phát triển tiếp; lượt tài liệu này chỉ thực hiện kiểm chứng tài liệu ở [báo cáo](verification/2026-12-05-documentation-review.md).

## Bằng chứng lịch sử

[Báo cáo 01/12/2026](../superpowers/verification/2026-12-01-technical-quality-final-review.md) ghi backend **182/182**, frontend **66/66**, format/lint/build đạt trong môi trường local Node 26.13.1/npm 11.20.0. Báo cáo nói rõ không tái hiện phiên bản CI, không chạy DB/browser/live/cloud/container; phần review bổ sung 02/12 là tự rà soát. Không chuyển các số này thành kết quả 05/12 hoặc bằng chứng production.

Nguồn và cập nhật: ba manifest, workflow, các suite liên kết và [README frontend](../../frontend/README.md). Khi thêm suite, cập nhật bảng lệnh, prerequisite, side effect, default gate và [truy vết](15-kiem-ke-va-truy-vet.md); chỉ cập nhật kết quả chạy khi có log thực tế.
