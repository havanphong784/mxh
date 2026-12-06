# HTTP API và bảo mật — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Hoàn thành tài liệu tiếng Việt về http api và bảo mật có truy vết source.

**Architecture:** Thu thập từ source, đối chiếu tài liệu cũ, viết theo trách nhiệm và kiểm chứng đầu ra. Dùng liên kết giữa tài liệu để tránh trùng hợp đồng.

**Tech Stack:** Markdown, Mermaid, ripgrep; TypeScript/React/NestJS/Prisma contract trong repo.

**Spec:** [Đặc tả chung](../00-pham-vi-va-phuong-phap.md)

## Global Constraints

- Tất cả đầu ra mới nằm trong docs/all/; không thay đổi mã ứng dụng hoặc tài liệu gốc.
- Viết bằng tiếng Việt; giữ chính xác tên file, endpoint, event, biến môi trường và lệnh.
- Mô tả hiện trạng từ source; tách thiết kế, đề xuất và kiểm thử lịch sử khỏi bằng chứng hiện tại.
- Không đọc hay sao chép secret từ .env thật; dùng .env.example, validation và fixture công khai.
- Không chạy migration, seed, purge, test live hoặc gọi SMTP/Cloudinary để biên soạn.
- Liên kết Markdown tương đối; đường dẫn nguồn phải tồn tại.
- Không khẳng định production, hiệu năng, độ bao phủ hoặc kết quả kiểm thử khi chưa có bằng chứng.
- Mỗi tài liệu có nguồn và hướng dẫn cập nhật; ghi khoảng trống quan trọng vào tài liệu giới hạn.

## Bản đồ đầu ra

| Tài liệu                                                  | Dàn ý                                                                                                       |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [06-api-http.md](../06-api-http.md)                       | Toàn bộ endpoint/method/path/status/guard/rate; request/response DTO, pagination, error và ví dụ tích hợp.  |
| [07-xac-thuc-va-bao-mat.md](../07-xac-thuc-va-bao-mat.md) | Password/OTP, session/rotation/revocation, cookie, multi-tab, authorization, CORS, throttle và media trust. |

### Task 1: 06-api-http.md

**Files — Create:** docs/all/06-api-http.md.

**Files — Read:** backend/src/auth/auth.controller.ts backend/src/users/users.controller.ts backend/src/posts/posts.controller.ts backend/src/messaging/messaging.controller.ts backend/src/notifications/notifications.controller.ts backend/src/media/media.controller.ts backend/src/app.controller.ts backend/src/common/filters.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Toàn bộ endpoint/method/path/status/guard/rate; request/response DTO, pagination, error và ví dụ tích hợp.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Trích mọi decorator route trong7 controller, ghép prefix /api/v1; ghi HttpCode hoặc mặc định POST201/khác200, guard cấp lớp và handler.
2. Đọc class DTO/query, service/mapper output và filter để lấy validation, pagination, envelope/status/error; đối chiếu callsite frontend.
3. So đủ53 route và metadata guard/throttle; phân biệt optional JWT, cookie auth, key retry và nhánh tombstone204/200 theo source.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' backend/src/auth/auth.controller.ts backend/src/users/users.controller.ts backend/src/posts/posts.controller.ts backend/src/messaging/messaging.controller.ts backend/src/notifications/notifications.controller.ts backend/src/media/media.controller.ts backend/src/app.controller.ts backend/src/common/filters

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 2: 07-xac-thuc-va-bao-mat.md

**Files — Create:** docs/all/07-xac-thuc-va-bao-mat.md.

**Files — Read:** backend/src/auth backend/src/users/users-auth.service.ts frontend/src/api.ts frontend/src/session.ts backend/src/common/guards.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Password/OTP, session/rotation/revocation, cookie, multi-tab, authorization, CORS, throttle và media trust.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Theo register/OTP/resend/forgot/reset/login/refresh/logout/password từ DTO qua hash, claim/transaction, Session và cookie.
2. So access verifier/guards với handshake/typing và event revoke; lấy TTL JWT/DB/cookie riêng, grace20s và fallback nhiều tab.
3. Đọc CORS/throttle/idempotency, policy root/membership, client epoch và ba mức media verifier; ghi điểm chưa có pentest/distributed revoke.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' backend/src/auth backend/src/users/users-auth.service.ts frontend/src/api.ts frontend/src/session.ts backend/src/common/guards

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

## Tự rà soát và bàn giao

- [x] Đối chiếu đặc tả; mỗi yêu cầu thuộc plan có đầu ra và nguồn.
- [x] So tên endpoint/model/event giữa tài liệu và loại bỏ phần chờ điền.
- [x] Ghi trạng thái, lệnh đã chạy và giới hạn vào báo cáo kiểm chứng chung.

**Trạng thái:** Đã biên soạn và kiểm chứng tĩnh ngày 05/12/2026; xem [báo cáo API/realtime](../verification/api-realtime-review.md). Checkbox xác nhận đọc/đối chiếu/viết/kiểm tra tài liệu, không xác nhận đã chạy ứng dụng hoặc test live.
