# Plan 6: Thành viên, hồ sơ, quan hệ và cài đặt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện thành viên, hồ sơ, quan hệ và cài đặt thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](../specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** Chờ review; chưa triển khai. **Phụ thuộc:** Plan 01, 03, 05; dùng shell/PostCard.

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

- `frontend/src/people/index.tsx`
- `frontend/src/people/settings.tsx`
- `frontend/src/people/shared.tsx`
- `frontend/src/people/people.css`
- `frontend/src/people/contracts.ts`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Plan 01, 03, 05; dùng shell/PostCard. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `People / Directory / Desktop`
- `People / Profile / Desktop`
- `People / Followers / Desktop`
- `People / Following / Desktop`
- `People / Settings / Desktop`
- `People / Profile / Mobile`

### Task 1: Dựng directory/profile/connections

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Dựng /people với search/suggestions, profile với banner/avatar/bio/count/follow/message và tab timeline theo source; tạo followers/following từ PersonRows và PagedPeople.
- [ ] Kiểm chứng: Bốn frame dùng cùng profile fixture; phân biệt own/other/guest bằng component state. Tên và handle dài wrap đúng; không tự thêm tính năng không có caller.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

### Task 2: Dựng settings và profile mobile

- [ ] Đọc source liên quan, ghi route/state và baseline fixture vào manifest trước khi tạo node.
- [ ] Tạo settings gồm Hồ sơ công khai, Tài khoản, Đổi mật khẩu, Phiên đăng nhập; field avatar/banner, tên/tiểu sử, mật khẩu hiện tại/mới/nhập lại và tùy chọn theo source. Profile mobile 390×844 theo people.css.
- [ ] Kiểm chứng: Settings giữ nội dung dài bằng frame cuộn; avatar/banner xếp một cột khi <=480px. Screenshot hai frame, kiểm state saving/error/success bằng copy thật.
- [ ] Kiểm năm Review Focus với fixture phù hợp; lưu ảnh Figma/frontend và kết quả read-back. Chỉ đánh dấu verified sau khi sửa các sai lệch.

## Điều kiện hoàn tất

Đủ 6 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.
