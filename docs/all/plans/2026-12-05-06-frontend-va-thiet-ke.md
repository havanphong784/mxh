# Frontend và thiết kế giao diện — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Hoàn thành tài liệu tiếng Việt về frontend và thiết kế giao diện có truy vết source.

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

| Tài liệu                                                      | Dàn ý                                                                                                                  |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [10-frontend-va-giao-dien.md](../10-frontend-va-giao-dien.md) | Entry/shell/routes, feature map, API/session/realtime, loading/error/cancel, CSS/theme/font, responsive/accessibility. |

### Task 1: 10-frontend-va-giao-dien.md

**Files — Create:** docs/all/10-frontend-va-giao-dien.md.

**Files — Read:** docs/03-frontend-ui.md frontend/README.md design.md frontend/src frontend/checks.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Entry/shell/routes, feature map, API/session/realtime, loading/error/cancel, CSS/theme/font, responsive/accessibility.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Đi từ main/App qua route resolver, lazy feature và component/hook/model/API; lập bảng route chuẩn/alias/private và bản đồ file.
2. Theo bootstrap/refresh/epoch/abort, optimistic mutations, pagination/invalidation, draft/ảnh và socket cleanup khi đổi user/route.
3. Đọc design/tokens/theme/CSS từ đầu đến override cuối, font assets và appearance/browser tests; ghi responsive/accessibility có source mà chưa nghiệm thu thị giác.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' docs/03-frontend-ui.md frontend/README.md design.md frontend/src frontend/checks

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

**Trạng thái:** Đã đối chiếu lại và mở rộng đầu ra theo source ngày 05/12/2026 trong lượt thực hiện plan 6: bổ sung bản đồ caller, vòng đời request/session/socket, ma trận invalidation/storage, cascade/breakpoint và phạm vi kiểm tra frontend; sửa mô tả recovery và message intent. Các dấu chọn là công việc tài liệu, không phải test ứng dụng. Xem [báo cáo plan 6](../verification/2026-12-05-plan-06-review.md) cho nhật ký, kiểm chứng và giới hạn; [báo cáo chung](../verification/2026-12-05-documentation-review.md) giữ bối cảnh toàn bộ bộ tài liệu.
