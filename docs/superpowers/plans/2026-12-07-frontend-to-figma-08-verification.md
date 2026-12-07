# Plan 8: Trạng thái, prototype và bàn giao kiểm chứng Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện trạng thái, prototype và bàn giao kiểm chứng thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](../specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** Chờ review; chưa triển khai. **Phụ thuộc:** Plan 01–07; dùng manifest và ảnh đối chiếu của từng nhóm.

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

- `frontend/src/app.tsx`
- `frontend/src/social/ui.tsx`
- `frontend/src/social/post.tsx`
- `frontend/src/inbox/ui.tsx`
- `frontend/checks/appearance.test.mjs`
- `frontend/src/theme.tsx`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Plan 01–07; dùng manifest và ảnh đối chiếu của từng nhóm. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `States / Loading`
- `States / Empty`
- `States / Request Error`
- `States / Deleted Post`
- `States / Unavailable Post`
- `States / Not Found`
- `States / Session Connection Error`
- `Social / Feed / Dark Mobile`

### Task 1: Dựng state có trong sản phẩm

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Tạo bảy view state từ component/copy thật: loading, empty, request error, deleted, unavailable, 404 và lỗi kiểm tra phiên. Tạo Dark Mobile từ feed có token binding; giữ reduced-motion như source qua annotation/motion khi công cụ biểu diễn được.
- [ ] Kiểm chứng: Deleted/unavailable không chứa dữ liệu đã bị che. Session error có Không kết nối được, Thử lại, Xem bài viết công khai. Dark mobile không có chỗ bị giữ màu light vì hardcode.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 2: Nối prototype và kiểm tra toàn bộ

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Nối hotspot nav/auth/profile/post/thread bằng destinations có thật; prototype chỉ mô phỏng điều hướng, không giả API. get_screenshot từng frame, kiểm với ảnh frontend cùng viewport/theme/fixture, sửa và chụp lại khi lệch.
- [ ] Kiểm chứng: Manifest có 43 view sản phẩm + 1 board Foundations; mỗi view có nodeId, nguồn route/state, screenshot frontend/Figma và kết quả. Chạy kiểm ở 1440×900, 960×844, 390×844; stress 320px cho component dài.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 3: Bàn giao bằng chứng

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Lưu báo cáo verification với frame đã tạo, component/token tái sử dụng, lỗi/công cụ không biểu diễn được và trạng thái font/mode/prototype. Đánh dấu checkbox chỉ khi screenshot/read-back chứng minh.
- [ ] Kiểm chứng: Báo cáo phân biệt planned/created/verified; không nhận hoàn tất khi còn frame thiếu, screenshot empty:true, font thay hoặc binding lỗi. Không chạy test backend vì nhiệm vụ không sửa runtime.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

## Điều kiện hoàn tất

Đủ 8 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.
