# Cơ sở dữ liệu và vòng đời dữ liệu — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Hoàn thành tài liệu tiếng Việt về cơ sở dữ liệu và vòng đời dữ liệu có truy vết source.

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

| Tài liệu                                      | Dàn ý                                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [05-co-so-du-lieu.md](../05-co-so-du-lieu.md) | Mọi model/enum/field, ERD, khóa/index/cascade, migration/snapshot, contract, seed, retention và reconcile. |

### Task 1: 05-co-so-du-lieu.md

**Files — Create:** docs/all/05-co-so-du-lieu.md.

**Files — Read:** docs/02-backend-db.md backend/src/prisma backend/prisma.config.ts backend/migrations/app backend/src/scripts.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Mọi model/enum/field, ERD, khóa/index/cascade, migration/snapshot, contract, seed, retention và reconcile.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Parse toàn bộ contract.prisma để kiểm đếm model/enum/field/relation/default/id/unique/index; viết ERD và sinh reference/schema.md.
2. Đọc5 gói migration/ops/metadata, snapshots/refs và raw SQL để xác định tên vật lý/cascade/graph; không xem refs checkout là DB hiện tại.
3. Đọc seed/reconcile/retention/message cleanup và tests để ghi side effect/batch/hạn lưu/khóa; so khác biệt seed replyCount và reconciler.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' docs/02-backend-db.md backend/src/prisma backend/prisma.config.ts backend/migrations/app backend/src/scripts

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

## Đầu ra tham chiếu đi kèm

[Từ điển schema đầy đủ](../reference/schema.md) được lấy trực tiếp từ14 model/5 enum/148 trường và đối chiếu với phần nghiệp vụ trong05.

## Tự rà soát và bàn giao

- [x] Đối chiếu đặc tả; mỗi yêu cầu thuộc plan có đầu ra và nguồn.
- [x] So tên endpoint/model/event giữa tài liệu và loại bỏ phần chờ điền.
- [x] Ghi trạng thái, lệnh đã chạy và giới hạn vào báo cáo kiểm chứng chung.

**Trạng thái:** Đã thu thập và viết đầu ra theo source ngày 05/12/2026; đã kiểm trực tiếp cấu trúc/độ phủ và ghi kết quả. Các dấu chọn là công việc tài liệu, không phải test ứng dụng. Xem [báo cáo chung](../verification/2026-12-05-documentation-review.md) cho kết quả và giới hạn.
