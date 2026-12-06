# Tổng quan và hướng dẫn sử dụng — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Hoàn thành tài liệu tiếng Việt về tổng quan và hướng dẫn sử dụng có truy vết source.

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

| Tài liệu                                                    | Dàn ý                                                                                  |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [01-tong-quan-va-yeu-cau.md](../01-tong-quan-va-yeu-cau.md) | Bài toán, tác nhân, ma trận tính năng, yêu cầu và giới hạn.                            |
| [02-huong-dan-su-dung.md](../02-huong-dan-su-dung.md)       | Đăng ký/OTP, login/reset, feed, bài viết, hồ sơ/follow, thông báo, inbox và xử lý lỗi. |

### Task 1: 01-tong-quan-va-yeu-cau.md

**Files — Create:** docs/all/01-tong-quan-va-yeu-cau.md.

**Files — Read:** README.md docs/06-phan-tich-thiet-ke-he-thong.md backend/src/app.module.ts frontend/src/routes.ts.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Bài toán, tác nhân, ma trận tính năng, yêu cầu và giới hạn.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Đọc README và docs/06 để lấy bài toán/tác nhân, rồi so module/controller/routes để tách chức năng đã có khỏi use case logic.
2. Lập ma trận từng tính năng với actor, điều kiện active/verified, quyền root/membership và nguồn sở hữu; không suy ra admin/OAuth từ sơ đồ.
3. Đọc invariants ở service/schema và các test tương ứng để viết tiêu chí nghiệm thu; ghi rõ chưa có SLO/benchmark.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' README.md docs/06-phan-tich-thiet-ke-he-thong.md backend/src/app.module.ts frontend/src/routes.ts

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 2: 02-huong-dan-su-dung.md

**Files — Create:** docs/all/02-huong-dan-su-dung.md.

**Files — Read:** frontend/src/auth.tsx frontend/src/social/index.tsx frontend/src/people/index.tsx frontend/src/people/settings.tsx frontend/src/inbox/index.tsx frontend/src/routes.ts.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Đăng ký/OTP, login/reset, feed, bài viết, hồ sơ/follow, thông báo, inbox và xử lý lỗi.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Đi từ resolveRoute/safeReturn qua từng màn auth/social/people/inbox; ghi URL, nhãn thao tác và điều kiện phải đăng nhập.
2. Đọc form/composer/hooks để lấy giới hạn, loading/error/retry, draft/media lifecycle; đối chiếu DTO/service thay vì chỉ lấy input maxLength.
3. Theo luồng logout/đổi tài khoản, upload lỗi, tin đã commit mất response, bài mất quyền; phân biệt text sessionStorage với state/File trong component.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' frontend/src/auth.tsx frontend/src/social/index.tsx frontend/src/people/index.tsx frontend/src/people/settings.tsx frontend/src/inbox/index.tsx frontend/src/routes.ts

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

## Lượt thực hiện plan 1 theo yêu cầu ngày 05/12/2026

Hai đầu ra đã có sẵn trước lượt này. Đã thực hiện lại hai task trên checkout HEAD `bddfaf4`, đối chiếu và cập nhật tại chỗ; xem [báo cáo plan 1](../verification/2026-12-05-plan-01-review.md).

- [x] Task 1: Gắn FR-01–FR-07 và UC-01–UC-09 với tác nhân, điều kiện, nguồn sở hữu; bổ sung bảng quyền root và AC-01–AC-10 kèm nguồn implementation/test.
- [x] Task 2: Đối chiếu route/safeReturn, nhãn thao tác, OTP/reset, giới hạn form/media, bản nháp, retry và điều kiện đánh dấu đọc.
- [x] Sửa hướng dẫn nhầm nút lượt thích với danh sách người thích; ghi các chênh lệch UI/query và bộ chọn quyền reply tại tài liệu giới hạn.
- [x] Kiểm chứng liên kết/độ phủ/whitespace trực tiếp trên docs/all, ghi kết quả và phạm vi chưa chạy trong báo cáo riêng và báo cáo chung.
