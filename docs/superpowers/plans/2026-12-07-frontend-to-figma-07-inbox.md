# Plan 7: Tin nhắn, ảnh và thông báo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện tin nhắn, ảnh và thông báo thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](../specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** Chờ review; chưa triển khai. **Phụ thuộc:** Plan 01, 03; shell wide cho /messages.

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

- `frontend/src/inbox/index.tsx`
- `frontend/src/inbox/compose.tsx`
- `frontend/src/inbox/thread.tsx`
- `frontend/src/inbox/message-media.tsx`
- `frontend/src/inbox/notifications.tsx`
- `frontend/src/inbox/inbox.css`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Plan 01, 03; shell wide cho /messages. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `Inbox / Conversations / Desktop`
- `Inbox / Thread / Desktop`
- `Inbox / New Message / Desktop`
- `Inbox / Notifications / Desktop`
- `Inbox / Conversations / Mobile`
- `Inbox / Thread / Mobile`
- `Inbox / Media Viewer`

### Task 1: Dựng inbox desktop và compose

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Dựng /messages, /messages/{id}, /messages?new=1 và ?to={userId} từ component thật. Conversation row có avatar/preview/unread/time; thread có incoming/outgoing, timestamp, typing, composer, attachment progress/retry.
- [ ] Kiểm chứng: Shell messages không có discovery; grid inbox đúng minmax(15rem,0.8fr)/minmax(0,1.35fr). Recipient search giữ label Tìm người nhận và trạng thái chọn người theo compose.tsx.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 2: Dựng mobile và viewer

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Tạo list/thread 390×844; ở <=58rem ẩn list khi mở detail, <=35rem áp dụng padding/font của inbox. Tạo media viewer và nút chuyển ảnh/đóng từ message-media.tsx.
- [ ] Kiểm chứng: Screenshot không nhồi hai cột vào mobile; viewer có ảnh fixture thật và giữ tỉ lệ; typing/upload/retry được thể hiện bằng component state và annotation.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 3: Dựng notifications

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Dựng /notifications với heading Hoạt động, item read/unread, mark-one/mark-all, phân trang và link tới post/profile theo notifications.tsx.
- [ ] Kiểm chứng: Notifications dùng shell thường có discovery trên desktop; screenshot phân biệt read/unread ngoài màu nếu source có; không dùng shell wide của messages.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

## Điều kiện hoàn tất

Đủ 7 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.
