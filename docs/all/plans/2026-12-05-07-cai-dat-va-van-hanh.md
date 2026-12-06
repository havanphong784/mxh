# Cài đặt và vận hành — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Hoàn thành tài liệu tiếng Việt về cài đặt và vận hành có truy vết source.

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

| Tài liệu                                                        | Dàn ý                                                                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [11-cai-dat-va-cau-hinh.md](../11-cai-dat-va-cau-hinh.md)       | Prerequisites, npm/workspaces, database/migration CLI, env matrix, ports/proxy, seed, smoke và lỗi cài đặt.                    |
| [13-trien-khai-va-van-hanh.md](../13-trien-khai-va-van-hanh.md) | Build/runtime, Dockerfile, static fallback/WebSocket, một backend, migration/backup/restore, maintenance, health/log/rollback. |

### Task 1: 11-cai-dat-va-cau-hinh.md

**Files — Create:** docs/all/11-cai-dat-va-cau-hinh.md.

**Files — Read:** package.json backend/package.json frontend/package.json backend/.env.example frontend/.env.example backend/src/config/env.validation.ts frontend/vite.config.ts backend/prisma.config.ts.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Prerequisites, npm/workspaces, database/migration CLI, env matrix, ports/proxy, seed, smoke và lỗi cài đặt.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Lấy runtime/package manager từ manifests/CI; so env.example, Joi, bootstrap, Prisma config và Vite để lập bảng env đầy đủ/default/mismatch port.
2. Đối chiếu cú pháp CLI Prisma RC bằng help cài sẵn không đọc config/DB; viết trình tự install/env/status/preview/apply/seed/dev có điều kiện rõ.
3. So scripts với README/seed dry-run và biến test; ghi SMTP whitelist, VITE build-time, refresh TTL cố định và runtime không có dist.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' package.json backend/package.json frontend/package.json backend/.env.example frontend/.env.example backend/src/config/env.validation.ts frontend/vite.config.ts backend/prisma.config.ts

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 2: 13-trien-khai-va-van-hanh.md

**Files — Create:** docs/all/13-trien-khai-va-van-hanh.md.

**Files — Read:** docs/05-runbook-deploy.md backend/Dockerfile backend/src/index.ts backend/src/app.service.ts backend/src/scripts .github/workflows/quality.yml.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Build/runtime, Dockerfile, static fallback/WebSocket, một backend, migration/backup/restore, maintenance, health/log/rollback.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Đọc Dockerfile/.dockerignore/build scripts/bootstrap và health để mô tả artifact/runtime/source SWC, process count và phần chưa provision.
2. So proxy prefix/cookie/CORS với client để viết quy tắc static fallback/socket, release/migration/rollback và backup/restore có nhãn đề nghị.
3. Đọc scripts purge/reconcile/seed: batch, lock, retention, dry-run/apply, exitCode/log; lập bảng sự cố theo nguồn thực, không chạy lệnh ghi dữ liệu.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' docs/05-runbook-deploy.md backend/Dockerfile backend/src/index.ts backend/src/app.service.ts backend/src/scripts .github/workflows/quality.yml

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

**Trạng thái:** Đã thu thập và viết đầu ra theo source ngày 05/12/2026; đã kiểm trực tiếp cấu trúc/độ phủ và ghi kết quả. Các dấu chọn là công việc tài liệu, không phải test ứng dụng. Xem [báo cáo chung](../verification/2026-12-05-documentation-review.md) cho kết quả và giới hạn.
