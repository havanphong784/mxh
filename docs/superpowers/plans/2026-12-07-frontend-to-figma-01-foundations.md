# Plan 1: Nền tảng và component dùng chung Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện nền tảng và component dùng chung thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](../specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** Hoàn tất và kiểm chứng lại trực tiếp ngày 07/12/2026; giới hạn Figma Starter và làm tròn line box được ghi trong báo cáo. **Phụ thuộc:** Không có; chạy đầu tiên.

## Global Constraints

- Tuân thủ toàn bộ Ràng buộc chung trong spec; giữ nội dung tiếng Việt và giao diện hiện hành.
- Ghi Figma bằng MCP Figwright; text/vector/component chỉnh sửa được, auto-layout và token binding.
- Noto Sans 400/500/600; viewport 1440×900, 960×844, 390×844 theo view.
- Mỗi section một batch; screenshot/read-back trước khi đánh dấu hoàn tất.
- Chỉ tạo bằng chứng fixture; không sửa runtime hoặc dữ liệu tài khoản thật.

## Review Focus

1. Copy tiếng Việt có dấu và tên/handle dài phải đúng font, wrap và không tràn.
2. Dữ liệu loading/empty/error phải khác nhau, dùng copy/state thật từ source.
3. Khách, chủ tài khoản và người khác chỉ thấy action phù hợp với source.
4. Theme sáng/tối phải đi qua binding; không để một vùng hardcode sai theme.
5. Mobile phải đổi cấu trúc theo CSS, không chỉ thu nhỏ desktop.

## Files và giao diện bàn giao

**Read:**

- `frontend/src/tokens.css`
- `frontend/src/base.css`
- `frontend/src/ui.tsx`
- `frontend/src/icons.tsx`
- `frontend/src/style.css`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Không có; chạy đầu tiên. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `Foundations / Tokens & Typography`

### Task 1: Chốt file và kiểm kê design system

- [x] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [x] Gọi ping, list_files và use_file(sessionId) cho file đã xác định. Đọc get_metadata, get_variable_defs, get_local_components và get_styles; nếu xuất hiện nhiều file chưa rõ đích thì yêu cầu người dùng chọn.
- [x] Kiểm chứng: Lưu tên file, sessionId, pageId, componentId, variableId và styleId thật vào manifest; không suy fileKey từ tên file.
- [x] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 2: Ánh xạ token và font

- [x] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [x] Tạo collection MXH / Theme từ light-dark() trong tokens.css; ưu tiên hai mode Light/Dark nếu gói Figma hỗ trợ. Tạo spacing 2/4/8/12/16/24/40/64/96/144, radius 24/16/14/999 và type scale theo source. Dùng get_fonts và thử create_text Noto Sans Regular/Medium/SemiBold trước khi dựng hàng loạt.
- [x] Kiểm chứng: Đọc lại mọi token; đối chiếu #f5f5f3/#161819, #252a29/#e6e9e7, #286f65/#83c5b5. Nếu không tải được Noto Sans, ghi lỗi và yêu cầu cung cấp font trước khi nhận hoàn tất typography; không thay font âm thầm.
- [x] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 3: Tạo tài sản tái sử dụng

- [x] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [x] Tạo button, input, avatar fallback, nav item, badge, notice, post action từ CSS/component thật; chuyển thành component và khai báo TEXT/BOOLEAN khi phù hợp. Import SVG từ icons.tsx/ui.tsx thành vector chỉnh sửa được.
- [x] Kiểm chứng: Dựng board Foundations để xem mẫu; get_screenshot và get_node xác nhận text sửa được, màu có binding và component được instance. Không đưa ghi chú triển khai thành text trên canvas.
- [x] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

## Điều kiện hoàn tất

Đủ 1 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.

## Kiểm chứng hoàn tất ngày 07/12/2026

Đã đọc lại Figma root `1:3`, xuất và xem ảnh mới; đối chiếu 64 token với mapping/source, không có sai lệch. Có 77 TEXT đúng Noto Sans, 69 component, 10 instance; kiểm bounds trực tiếp không phát hiện tràn. Không cần sửa asset dùng chung. Checklist “manifest” được bàn giao qua `plan-01-result.json`; primary tổng hợp manifest chung để tránh xung đột.

Bằng chứng: [báo cáo](../verification/2026-12-07-frontend-to-figma/plan-01-report.md), [read-back kiểm lại](../verification/2026-12-07-frontend-to-figma/plan-01-recheck.json), [ảnh kiểm lại](../verification/2026-12-07-frontend-to-figma/plan-01-recheck/1-3.png).
