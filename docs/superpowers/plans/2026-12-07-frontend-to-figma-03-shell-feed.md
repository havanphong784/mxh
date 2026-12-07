# Plan 3: Khung ứng dụng và bảng tin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện khung ứng dụng và bảng tin thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](../specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** Đã triển khai và kiểm ảnh/read-back ngày 07/12/2026; xem plan-03-result.json và plan-03-report.md trong evidence. **Phụ thuộc:** Plan 01; dùng token/component đã lưu.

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
- `frontend/src/style.css`
- `frontend/src/social/index.tsx`
- `frontend/src/social/post.tsx`
- `frontend/checks/appearance.test.mjs`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Plan 01; dùng token/component đã lưu. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `Social / Feed / Desktop`
- `Social / Feed / Tablet`
- `Social / Feed / Mobile`
- `Social / Feed / Dark Desktop`

### Task 1: Dựng shell và post component

- [x] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [x] Tạo shell desktop 1440×900: workspace max 1360px, rail 208px, gap 24px, padding ngang 40px, discovery 280px; kiểm lại rule override cuối style.css. Instance nav, logo, account, search, theme toggle và side feature; tạo PostCard từ post.tsx.
- [x] Kiểm chứng: Đọc lại cây auto-layout; main co giãn, rail/discovery cố định theo source. Nav hiển thị Bảng tin, Khám phá, Thông báo, Tin nhắn, Đã lưu, Đã thích, Cài đặt.
- [x] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 2: Dựng feed và responsive

- [x] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [x] Đưa heading, composer inline khi có trong source, post list và hint Xem bài viết mới vào feed. Tablet 960×844 dùng rail 72px; mobile 390×844 có bottom navigation/Thêm. Dựng dark desktop bằng clone và đổi variable mode khi khả dụng.
- [x] Kiểm chứng: Bốn screenshot khớp trạng thái frontend fixture; không lộ discovery khi <=1179px, rail ẩn khi <=730px. Kiểm icon outline/selected và nhãn unread >99 thành 99+.
- [x] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

## Điều kiện hoàn tất

Đủ 4 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.

## Ghi nhận triển khai

Bốn root và evidence đã lưu. Dark dùng binding collection riêng thay native mode (giới hạn Figma Starter). Font metric native khác browser nhẹ; giữ cỡ chữ và kích thước source. Fixture mặc định không phát feed:new-post nên hint có điều kiện không hiện. Shared helper và các component PostCard được bàn giao cho nhóm phụ thuộc. Không sửa runtime.

Kiểm chứng tiếp tục ngày 07/12/2026: ping/claim session thật, đọc lại bốn root và ba PostCard component, export ảnh mới và đối chiếu contact sheet không cần sửa thiết kế. Evidence: plan03-recheck/audit.json, comparison.jpg; helper syntax check đạt.
