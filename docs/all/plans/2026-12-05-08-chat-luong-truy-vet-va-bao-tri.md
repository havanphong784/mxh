# Chất lượng, truy vết và bảo trì — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Hoàn thành tài liệu tiếng Việt về chất lượng, truy vết và bảo trì có truy vết source.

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

| Tài liệu                                                                        | Dàn ý                                                                                                                      |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [12-kiem-thu-va-chat-luong.md](../12-kiem-thu-va-chat-luong.md)                 | Ma trận suite/command/services, CI, unit/transport/DB/browser/live, fixture limits và bằng chứng lịch sử/hiện tại.         |
| [14-quy-uoc-va-phat-trien.md](../14-quy-uoc-va-phat-trien.md)                   | Coding config, git/hooks/commit, thêm feature, schema/API/UI/test/docs và dependency/license.                              |
| [15-kiem-ke-va-truy-vet.md](../15-kiem-ke-va-truy-vet.md)                       | Danh mục file, scripts/dependency/env/model/route/test/migration, yêu cầu → source → tài liệu và binary/mã sinh.           |
| [16-gioi-han-va-huong-phat-trien.md](../16-gioi-han-va-huong-phat-trien.md)     | Mâu thuẫn docs/source, chức năng thiếu, process-local/public media/health, nợ kỹ thuật và lộ trình có tiêu chí nghiệm thu. |
| [17-lich-su-thiet-ke-va-quyet-dinh.md](../17-lich-su-thiet-ke-va-quyet-dinh.md) | Thiết kế nghiệp vụ/triển khai, timeline plan/spec/review, quyết định có nguồn và phương án chưa thực hiện.                 |

### Task 1: 12-kiem-thu-va-chat-luong.md

**Files — Create:** docs/all/12-kiem-thu-va-chat-luong.md.

**Files — Read:** .github/workflows/quality.yml package.json backend/package.json frontend/package.json backend/e2e/README.md frontend/checks docs/superpowers/verification.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Ma trận suite/command/services, CI, unit/transport/DB/browser/live, fixture limits và bằng chứng lịch sử/hiện tại.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Liệt kê mọi test script và glob, đọc suite entry/harness để tách unit/transport/DB/browser/appearance/live/black-box.
2. Đọc guard DB loopback, process env test, fixture/cloud cleanup và side effects; ghi skip không phải pass và retention cần DB dùng một lần.
3. So workflow với lệnh thực chạy/default gate, đọc report cũ kèm ngày/môi trường/giới hạn; không chạy suites trong lượt tài liệu.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' .github/workflows/quality.yml package.json backend/package.json frontend/package.json backend/e2e/README.md frontend/checks docs/superpowers/verification

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 2: 14-quy-uoc-va-phat-trien.md

**Files — Create:** docs/all/14-quy-uoc-va-phat-trien.md.

**Files — Read:** docs/04-conventions.md biome.json .lintstagedrc.json commitlint.config.mjs .husky backend/eslint.config.mjs frontend/eslint.config.mjs turbo.json.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Coding config, git/hooks/commit, thêm feature, schema/API/UI/test/docs và dependency/license.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Đọc Biome/ESLint/TS/Turbo và manifests để ghi rule được thực thi, generated exclusions, ESM import và warning-as-failure.
2. Đọc Husky/lint-staged/commitlint để ghi hook stage và whole-repo format; so npm lock/overrides/license/font, không tuyên bố audit mới.
3. Ghép quy trình thay feature/schema/API/event/UI/test/docs theo boundary hiện tại; phân biệt khuyến nghị workflow với rule config bắt buộc.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' docs/04-conventions.md biome.json .lintstagedrc.json commitlint.config.mjs .husky backend/eslint.config.mjs frontend/eslint.config.mjs turbo.json

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 3: 15-kiem-ke-va-truy-vet.md

**Files — Create:** docs/all/15-kiem-ke-va-truy-vet.md.

**Files — Read:** AGENTS.md package.json backend/package.json frontend/package.json backend/migrations backend/src frontend/src docs reports design.md.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Danh mục file, scripts/dependency/env/model/route/test/migration, yêu cầu → source → tài liệu và binary/mã sinh.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Kiểm kê rg --files --hidden theo ignore, bỏ secrets/build/tools scratch; nhóm từng file và trỏ tới tài liệu sở hữu trong reference/files.md.
2. Sinh scripts/deps từ3 manifest vào reference/tooling.md; nối requirements → UI → service/schema → tests → tài liệu, không chép lock/binary.
3. So coverage route/model/enum/field/migration/env/scripts và18 tài liệu/8 plan; ghi nguồn binary chỉ kiểm kê và hạn chế của phép đếm.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' AGENTS.md package.json backend/package.json frontend/package.json backend/migrations backend/src frontend/src docs reports design.md

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 4: 16-gioi-han-va-huong-phat-trien.md

**Files — Create:** docs/all/16-gioi-han-va-huong-phat-trien.md.

**Files — Read:** docs/01-architecture.md docs/05-runbook-deploy.md backend/src/gateway backend/src/common/idempotency backend/src/config/env.validation.ts backend/src/app.service.ts.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Mâu thuẫn docs/source, chức năng thiếu, process-local/public media/health, nợ kỹ thuật và lộ trình có tiêu chí nghiệm thu.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Lập sổ khác biệt giữa docs cũ và source về công nghệ, SQL, chữ ký, Docker, SMTP, seed dry-run và bằng chứng kiểm thử.
2. Đọc đường biên RAM/durability/expiry/privacy/cleanup/notification/error/readAt/seed counters; ghi đúng mức bằng chứng, không tuyên bố tái hiện khai thác.
3. Chuyển khoảng trống thành lộ trình ưu tiên có tiêu chí nghiệm thu; tách lựa chọn sản phẩm chưa chốt khỏi việc vận hành cần chuẩn bị.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' docs/01-architecture.md docs/05-runbook-deploy.md backend/src/gateway backend/src/common/idempotency backend/src/config/env.validation.ts backend/src/app.service.ts

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

### Task 5: 17-lich-su-thiet-ke-va-quyet-dinh.md

**Files — Create:** docs/all/17-lich-su-thiet-ke-va-quyet-dinh.md.

**Files — Read:** docs/06-phan-tich-thiet-ke-he-thong.md docs/superpowers/plans docs/superpowers/specs docs/superpowers/verification design.md.

**Interfaces:** Tiêu thụ source/đặc tả; xuất Markdown có liên kết từ README bộ tài liệu. Giữ chính xác ký hiệu để tài liệu khác tham chiếu.

**Dàn ý:** Thiết kế nghiệp vụ/triển khai, timeline plan/spec/review, quyết định có nguồn và phương án chưa thực hiện.

**Trình tự đối chiếu riêng cho tài liệu:**

1. Đọc docs01–06/design và toàn bộ tên spec/plan/report cũ; dựng timeline theo ngày tài liệu, không suy ra ngày merge/release.
2. So từng quyết định lịch sử với source hiện tại; ghi ai chọn khi spec nêu, hệ quả và phương án chưa chọn/chưa thực hiện.
3. Tách audit probe xác nhận lỗi cũ khỏi regression, báo cáo self-review khỏi independent review, kết quả lịch sử khỏi lượt05/12.

**Quy trình lấy nội dung:**

- [x] Bước 1: Đọc nguồn đã liệt kê từ thư mục gốc; ghi trách nhiệm file/ký hiệu vào mục nguồn tài liệu.
- [x] Bước 2: Tìm lớp/hàm/DTO bằng lệnh dưới; đọc trọn khai báo và bên gọi.

  rg -n 'export |@Controller|@(Get|Post|Patch|Delete)|model |enum |process[.]env|test' docs/06-phan-tich-thiet-ke-he-thong.md docs/superpowers/plans docs/superpowers/specs docs/superpowers/verification design.md

- [x] Bước 3: Đối chiếu service/repository, bên nhận và test; ghi default, nhánh lỗi, quyền và điều chưa xác minh.
- [x] Bước 4: Viết nội dung theo dàn ý, bổ sung bảng/Mermaid, liên kết nguồn tương đối và cách cập nhật.

**Kiểm chứng:**

- [x] Bước 5: So từng khẳng định với source; kiểm tra liên kết, không có secret hoặc phần chờ điền.
- [x] Bước 6: So độ phủ endpoint/model/script thuộc phạm vi và chạy kiểm tra whitespace.

  git diff --check -- docs/all
  python3 docs/all/verification/check-documentation.py

Git diff không bao quát nội dung untracked; bước Python kiểm trực tiếp toàn bộ bộ tài liệu mới.

**Tiêu chí hoàn tất:** Dàn ý thành nội dung đầy đủ, đường dẫn tồn tại, mâu thuẫn được giải thích và mức bằng chứng rõ ràng.

## Đầu ra tham chiếu và kiểm chứng đi kèm

- [Scripts/dependencies](../reference/tooling.md): đọc3 manifest, giữ lệnh/range nguyên văn, so với CI và Docker.
- [Kiểm kê file](../reference/files.md): đường dẫn/vai trò/tài liệu sở hữu, bao gồm tài sản untracked có sẵn nhưng không đọc secret/binary.
- [Mục lục](../README.md), [báo cáo chung](../verification/2026-12-05-documentation-review.md), công cụ sinh/kiểm tra tham chiếu trong verification/: đối chiếu18 tài liệu/8 plan, links/fences/whitespace và coverage.

## Tự rà soát và bàn giao

- [x] Đối chiếu đặc tả; mỗi yêu cầu thuộc plan có đầu ra và nguồn.
- [x] So tên endpoint/model/event giữa tài liệu và loại bỏ phần chờ điền.
- [x] Ghi trạng thái, lệnh đã chạy và giới hạn vào báo cáo kiểm chứng chung.

**Trạng thái:** Đã đối chiếu lại và hoàn thiện cả 5 task trong lượt thực hiện plan 8; xem [báo cáo plan 8](../verification/2026-12-05-plan-08-review.md) cho nguồn, thay đổi, quyết định thực thi và giới hạn kiểm chứng. Nội dung ban đầu được thu thập theo source ngày 05/12/2026; các dấu chọn là công việc tài liệu, không phải test ứng dụng. Xem [báo cáo chung](../verification/2026-12-05-documentation-review.md) cho kết quả cấu trúc toàn bộ corpus.
