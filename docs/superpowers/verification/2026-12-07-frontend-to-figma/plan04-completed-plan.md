# Plan 4: Khám phá, tìm kiếm, đã lưu và đã thích Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện khám phá, tìm kiếm, đã lưu và đã thích thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](/mnt/data/Code/mxh/docs/superpowers/specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** Hoàn tất ngày 07/12/2026 — 5 root verified, 15 bằng chứng component/state, 20 fixture pass. Các giới hạn theme/video/raster được ghi trong báo cáo. **Phụ thuộc:** Plan 01, 03; dùng shell và PostCard.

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

- `frontend/src/routes.ts`
- `frontend/src/social/model.ts`
- `frontend/src/social/index.tsx`
- `frontend/src/social/social.css`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Plan 01, 03; dùng shell và PostCard. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `Social / Explore / Desktop`
- `Social / Search / Desktop`
- `Social / Bookmarks / Desktop`
- `Social / Likes / Desktop`
- `Social / Search / Mobile`

### Task 1: Dựng bốn listing desktop

- [x] Đọc source liên quan, ghi route/state và baseline fixture vào result riêng trước khi tạo node.
- [x] Dùng resolveSocial, Heading, SearchForm và PostListing để dựng /explore, /search?q=..., /bookmarks, /likes. Copy label/filter mediaOnly chính xác; dùng các bài fixture nhất quán và shell instance.
- [x] Kiểm chứng: Heading và nav active khớp route. /likes hiển thị bài người dùng đã thích; không tự bổ sung màn hình danh sách người thích bài.
- [x] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 2: Dựng kết quả tìm kiếm trên mobile

- [x] Đọc source liên quan, ghi route/state và baseline fixture vào result riêng trước khi tạo node.
- [x] Tạo Search 390×844; kiểm query dài có xuống dòng, filter mediaOnly, load-more/more-error/empty bằng component state. Lấy copy thật từ social/index.tsx.
- [x] Kiểm chứng: Screenshot và read-back cho thấy label tiếng Việt không cắt; mediaOnly bao gồm IMAGE/VIDEO theo source; empty/error không giả như đã có dữ liệu.
- [x] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

## Điều kiện hoàn tất

Đủ 5 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.

## Kết quả triển khai 07/12/2026

Đã hoàn tất 5 root, có screenshot frontend/Figma và full read-back. Bổ sung component set mobile `1:8024` với loading/empty/error/load-more/more/more-error/long-query/mediaOnly/dark/owner; set desktop empty `1:8314`, full dark proof `1:7869` và guest PostCard `1:7991`. Fixture mediaOnly có cả IMAGE và VIDEO đúng source. Tổng 20 fixture frontend và 20 cặp bằng chứng Figma pass audit; hai route riêng tư đã kiểm chuyển hướng guest. Không sửa source runtime và không chạy suite backend.

Bằng chứng nghiệm thu cuối nằm trong worktree thực thi:

- [Manifest](/mnt/data/Code/mxh/docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json)
- [Báo cáo](/mnt/data/Code/mxh/docs/superpowers/verification/2026-12-07-frontend-to-figma-review.md)
- [Audit](/mnt/data/Code/mxh/docs/superpowers/verification/2026-12-07-frontend-to-figma/plan04-audit.json)

Các ghi nhận ready/all trước đó trong plan-04-report.md và plan-04-result.json ở thư mục gốc là snapshot cũ; bộ bằng chứng trên bổ sung và thay thế kết luận còn thiếu state variants. Giới hạn được giữ rõ: paired Light/Dark collections do Starter, video/control tĩnh, sai khác raster/cân dòng giữa font engine.
