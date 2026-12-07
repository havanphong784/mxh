# Plan 2: Đăng nhập và vòng đời tài khoản Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển nhóm giao diện đăng nhập và vòng đời tài khoản thành thiết kế Figma chỉnh sửa được và có bằng chứng đối chiếu.

**Architecture:** Đọc source và computed CSS của frontend fixture, tái sử dụng design system từ Plan 01. Ghi từng subtree bằng Figwright batch, sau đó kiểm ảnh và cây layer.

**Tech Stack:** MCP Figwright, Figma Design, React/TypeScript/Vite, CSS, Playwright fixture cho ảnh frontend.

**Spec:** [Frontend MXH → Figma](../specs/2026-12-07-frontend-to-figma-design.md).

**Trạng thái:** 7/7 baseline đã verified; review proof bổ sung Light/Dark và tên dài. Giới hạn scroll prototype, native theme switch và font metrics được ghi rõ trong [báo cáo](../verification/2026-12-07-frontend-to-figma/plan-02-report.md). **Phụ thuộc:** Plan 01.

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

- `frontend/src/auth.tsx`
- `frontend/src/style.css`
- `frontend/src/theme.tsx`

**Create/update khi triển khai:** `docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json` và evidence trong `docs/superpowers/verification/2026-12-07-frontend-to-figma/`; không sửa source giao diện.

**Consumes:** Plan 01. Mapping token/component thật trong manifest: `tokens[name] = variableId`, `components[name] = componentId`.

**Produces:** entries `views[]` có name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status, limitations. Root Figma dùng đúng tên dưới đây:

- `Auth / Login / Desktop`
- `Auth / Register / Desktop`
- `Auth / Verify OTP / Desktop`
- `Auth / Forgot Password / Desktop`
- `Auth / Reset Password / Desktop`
- `Auth / Login / Mobile`
- `Auth / Register / Mobile`

### Task 1: Dựng năm form desktop

- [x] Đọc source liên quan, ghi route/state và baseline fixture trước khi tạo node; bàn giao entries qua plan-02-result.json để parent nhập manifest tổng.
- [x] Dùng Auth và info làm nguồn copy. Tạo gate-head, gate-story, gate-form, gate-caption; lấy giá trị CSS sau cascade. Login có email/mật khẩu; register thêm tên hiển thị/tên người dùng; verify có email/mã; forgot có email; reset có email/mã/mật khẩu mới.
- [x] Kiểm chứng: Bảy frame đúng danh sách; năm desktop giữ đúng title/subtitle/link. OTP là một input sáu số như source, không tự đổi thành sáu ô.
- [x] Kiểm tra baseline 7 root và bổ sung fixture tên dài Light/Dark; ảnh/read-back ở `plan02-resume-*`. Review Focus về API nhập liệu, native scroll, theme switch toàn root đã ghi limitation rõ.

### Task 2: Dựng hai form mobile và trạng thái

- [x] Đọc source liên quan, ghi route/state và baseline fixture trước khi tạo node; bàn giao entries qua plan-02-result.json để parent nhập manifest tổng.
- [x] Tạo login/register 390×844 theo media query; dùng component field/button từ Plan 01. Tạo variant busy/error/success bằng copy từ auth.tsx và chú thích điều hướng login/register/forgot/reset/verify.
- [x] Kiểm chứng: full-content screenshot/read-back xác nhận field/hint/footer còn nguyên ngoài viewport 844; viewport không tràn ngang. Native cuộn prototype chưa cấu hình được qua Figwright, được ghi limitation. Story contrast nguồn được giữ và ghi chú.
- [x] Kiểm tra baseline 7 root và bổ sung fixture tên dài Light/Dark; ảnh/read-back ở `plan02-resume-*`. Review Focus về API nhập liệu, native scroll, theme switch toàn root đã ghi limitation rõ.

## Điều kiện hoàn tất

Đủ 7 root đã liệt kê, nodeId thật và evidence đọc được; không có ảnh export empty:true hoặc lỗi chưa ghi nhận. Cập nhật trạng thái plan và báo cáo sau khi có bằng chứng. Chạy `git diff --check` cho tài liệu; không chạy suite backend hoặc tạo test runtime chỉ để xác nhận layer Figma.

## Kết quả và phạm vi kiểm chứng

Đã có 7/7 root canonical, PNG source/Figma, read-back cuối và 5 state excerpt variants. Bổ sung review proof component set Light/Dark, fixture long input, audit/binding/reaction read-back. Logo mobile đã sửa về mark31px theo CSS bằng shared component variant. Register mobile giữ nội dung949.67px và có full-content export390×950; root viewport vẫn390×844. Checkbox cuộn còn mở vì Figwright không có setter overflowDirection; không tuyên bố cuộn prototype hoạt động. Hai checkbox Review Focus còn mở vì chưa kiểm exhaustive tên/handle dài, route Dark hoặc native theme switch. Contrast story mobile được giữ đúng lỗi CSS nguồn và ghi annotation. Chi tiết và handoff nằm trong báo cáo/result; không sửa source runtime.
