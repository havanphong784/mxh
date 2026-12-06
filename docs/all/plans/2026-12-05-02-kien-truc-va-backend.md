# Kiến trúc và backend — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Hoàn thành tài liệu tiếng Việt về kiến trúc và backend có truy vết source.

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

| Tài liệu                                                                | Dàn ý                                                                                                                 |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [03-kien-truc-va-luong-du-lieu.md](../03-kien-truc-va-luong-du-lieu.md) | Sơ đồ hệ thống, module/boundary, HTTP lifecycle, auth/post/chat/media flows và process-local state.                   |
| [04-backend-va-nghiep-vu.md](../04-backend-va-nghiep-vu.md)             | Module, controller/service/repository, quyền post/thread, follow, notification, idempotency, transaction và counters. |

### Task 1: 03-kien-truc-va-luong-du-lieu.md

**Files — Create:** docs/all/03-kien-truc-va-luong-du-lieu.md.

**Files — Read:** docs/01-architecture.md backend/src/index.ts backend/src/app.module.ts backend/src/events/event-types.ts frontend/src/app.tsx.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Sơ đồ hệ thống, module/boundary, HTTP lifecycle, auth/post/chat/media flows và process-local state.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Đọc bootstrap/AppModule và module imports/exports để vẽ boundary frontend/backend/DB/cloud/SMTP; lấy version từ manifest.
2. Theo một HTTP request qua guard/pipe/interceptor/controller/service/repository/mapper/filter và một message qua commit/event/consumer.
3. Kiểm RAM Map/bus/storage, proxy cổng, Vite build và backend source runtime; phân biệt sơ đồ local với hạ tầng chưa provision.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' docs/01-architecture.md backend/src/index.ts backend/src/app.module.ts backend/src/events/event-types.ts frontend/src/app.tsx

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 2: 04-backend-va-nghiep-vu.md

**Files — Create:** docs/all/04-backend-va-nghiep-vu.md.

**Files — Read:** backend/src/posts/posts.service.ts backend/src/posts/posts.repository.ts backend/src/users/users.service.ts backend/src/common/idempotency backend/src/notifications/notifications.service.ts.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Module, controller/service/repository, quyền post/thread, follow, notification, idempotency, transaction và counters.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Theo PostsService/UsersService từ từng public method tới repository và mapper; ghi điều kiện quyền, thay đổi DB và status lỗi.
2. Đọc raw SQL lock/counter/pagination và nhánh xóa root/reply/tombstone; so canView/canViewMany và reply/quote/repost source quyền.
3. So notification/idempotency side effect, profile/follow/password và tests; ghi transaction boundary, lỗi sau commit và empty page có cursor.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' backend/src/posts/posts.service.ts backend/src/posts/posts.repository.ts backend/src/users/users.service.ts backend/src/common/idempotency backend/src/notifications/notifications.service.ts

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

**Trạng thái:** Đã hoàn thiện lại theo yêu cầu ngày **05/12/2026**, source HEAD `bddfaf4`. Hai đầu ra đã tồn tại và có dấu chọn trước lượt này; lần này đọc lại source/caller/test, mở rộng nội dung, sửa mô tả chưa chính xác và kiểm chứng trực tiếp. Các dấu chọn là công việc tài liệu, không phải test ứng dụng.

### Bằng chứng hoàn thiện lần này

- [x] Task 1: bổ sung topology local so với hạ tầng chưa provision; manifest/runtime, imports/exports/forwardRef, HTTP pipeline, các luồng auth/post/chat/media và bảng trạng thái RAM/DB/browser tại [03](../03-kien-truc-va-luong-du-lieu.md).
- [x] Task 2: đối chiếu đủ 23 public method PostsService và 19 public method UsersService với repository/projection; làm rõ quyền root, tombstone, lặp thao tác, pagination, follow/password, notification, idempotency và transaction tại [04](../04-backend-va-nghiep-vu.md).
- [x] Ghi giới hạn module/query, nhánh thiếu root, lỗi sau commit và snapshot counter vào [16](../16-gioi-han-va-huong-phat-trien.md); không sửa mã ứng dụng để “làm khớp” tài liệu.
- [x] Chạy kiểm tra cấu trúc/liên kết/độ phủ và whitespace, đọc lại đầu ra; lưu kết quả và giới hạn tại [báo cáo plan 2](../verification/2026-12-05-plan-02-review.md).

Xem [báo cáo chung](../verification/2026-12-05-documentation-review.md) cho thống kê toàn bộ tài liệu. Không chạy build/lint/test ứng dụng, DB integration, migration, seed, purge, SMTP hoặc Cloudinary; không có review độc lập mới trong lượt này.
