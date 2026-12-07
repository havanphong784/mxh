# Plan 01 — Foundations

Ngày: 07/12/2026. Kết quả: **verified**, có giới hạn được ghi bên dưới.

File Figma: Untitled; session id-60176c2055a6bd605bf1918e4518f34d; page 0:1. Root **Foundations / Tokens & Typography**, node **1:3**, 1440 × 2081.8, auto-layout dọc HUG. Chỉ thao tác trong vùng Foundations; không sửa runtime hoặc trang Figma.

Đã tạo 64 variable: 16 màu sáng, 16 màu tối, 32 scalar/string cho spacing, radius, type và font. Các CSS alias trỏ về variable chuẩn trong tokens.json. Đọc lại toàn bộ token cho **0 sai lệch**; ba cặp nền/chữ/accent lần lượt đúng #f5f5f3/#161819, #252a29/#e6e9e7, #286f65/#83c5b5. Mọi giá trị màu CSS được ghi SRGB và bind.

Noto Sans Regular/Medium/SemiBold đều được tạo text thành công. Board có 77 text chỉnh sửa được và 12 text style bind size vào variable. Không thay font. 41 icon component được nhập từ SVG nguồn thành vector; viewBox gốc 24, kích thước mặc định dùng 21 theo Icon trong source. Có 28 component UI/identity gồm button, input, field, avatar shell/social, nav item, badge, notice, post action và logo; mỗi theme có component riêng. Label là TEXT property; nav/post action có BOOLEAN Show icon và INSTANCE_SWAP Icon đã bind, API thật trong components.json. Có 10 instance lồng.

Đã đối chiếu computed CSS từ specimen tải trực tiếp source CSS và font WOFF2. Sửa sau kiểm: active nav theo cascade cuối dùng accent/accent-ink; active post action dùng paper-3/ink; badge không bo góc và không padding dọc; button tính stroke trong layout; Field font600 và padding input8/12; icon theo21px; wordmark không có gap trước dấu chấm. Kiểm ảnh board đã đọc, không thấy clipping/overflow. Board đã compact HUG.

Bằng chứng: plan-01-figma/1-3.png; plan-01-frontend-reference.png; plan-01-source-reference.html; plan-01-computed-reference.json; plan-01-readback.json. Bản đồ dùng chung: tokens.json, components.json, styles.json. Source icon được lưu icons-svg.json.

Giới hạn:

- Figma Starter từ chối mode thứ hai (Limited to 1 modes only). Dùng MXH / Theme với mode Light và MXH / Theme/Dark với mode Dark, cùng tên variable; view tối bind ID tối rõ ràng. Không nhận đã có chuyển theme native tự động.
- Line box Figma có làm tròn dưới1px: button41 so với CSS41.25; Field74 so với73.6875. Không ép fixed text box gây clip chỉ để khớp số lẻ.
- Foundations không có route sản phẩm; ảnh frontend là specimen của CSS thực, không phải xác nhận toàn bộ route tương đương từng pixel.
- PostCard được bàn giao plan03 để kiểm cùng fixture feed.

Không chạy suite backend/unit frontend vì không thay runtime. Đã chạy git diff --check trên artifact tài liệu. Không commit/push.

## Kiểm lại trực tiếp ngày 07/12/2026

Đã ping e2e, list_files và claim đúng session trước khi đọc. Root `1:3` còn nguyên; ảnh mới `plan-01-recheck/1-3.png` đã được mở kiểm tra, không thấy clipping/overflow. `plan-01-recheck.json` lưu snapshot variable/style/component và kiểm tra: 64 token đối chiếu đúng với mapping/source, 0 sai font trong 77 TEXT, 0 child vượt bounds trực tiếp, 69 component và 10 instance. Toàn file có 15 text style, gồm 12 type style của Foundations và 3 style font bổ sung; không nhận tất cả do Plan01 tạo. Không sửa asset Figma dùng chung trong lượt kiểm lại. Checklist plan đã đồng bộ kết quả.
