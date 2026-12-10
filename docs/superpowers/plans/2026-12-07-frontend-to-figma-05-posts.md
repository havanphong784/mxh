# Plan 5: Soạn bài, trả lời, trích dẫn và chi tiết Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện soạn bài, trả lời, trích dẫn và chi tiết thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](../specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** Chờ review; chưa triển khai. **Phụ thuộc:** Plan 01, 03; dùng PostCard/field/button.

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

- `frontend/src/social/composer.tsx`
- `frontend/src/social/post.tsx`
- `frontend/src/social/model.ts`
- `frontend/src/social/social.css`
- `frontend/src/social/index.tsx`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Plan 01, 03; dùng PostCard/field/button. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `Posts / Compose New / Desktop`
- `Posts / Compose Reply / Desktop`
- `Posts / Compose Quote / Desktop`
- `Posts / Detail Thread / Desktop`
- `Posts / Edit Panel`
- `Posts / Delete Confirmation Panel`

### Task 1: Dựng ba ngữ cảnh composer

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Dùng placement để phân biệt new/reply/quote; placeholder tương ứng Bạn đang nghĩ gì?, Viết lời trả lời…, Thêm lời bình của bạn…. Dựng visibility picker, preview tệp, counter và progress từ source.
- [ ] Kiểm chứng: Counter dùng MAX_CONTENT=2000, tối đa MAX_MEDIA=10. Quote/reply có context card và label hành động đúng; không tự đặt giới hạn nhắn tin theo giới hạn bài viết.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 2: Dựng thread và hai panel owner

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Dựng ancestor/root/replies, inline reply, action thích/lưu/đăng lại/trích dẫn; panel edit/delete theo post.tsx. Giữ panel trong cấu trúc bài như frontend thay vì tự biến thành modal phủ trang.
- [ ] Kiểm chứng: Screenshot sáu view; owner controls chỉ xuất hiện cho owner. Panel xóa có Hủy/an toàn trước hành động xóa; unavailable/tombstone dùng lại state được Plan 08 kiểm chứng.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

## Điều kiện hoàn tất

Đủ 6 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.
