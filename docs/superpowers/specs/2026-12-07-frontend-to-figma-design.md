# Frontend MXH → Figma: phạm vi và thiết kế chuyển đổi

Ngày: 07/12/2026. Trạng thái: **Đã được người dùng yêu cầu thực thi bằng 8 subagent ngày 07/12/2026.**

## Mục tiêu

Đưa giao diện frontend hiện có sang Figma bằng MCP Figwright thành frame, text, vector và component chỉnh sửa được. Bám source hiện hành, nội dung tiếng Việt, cấu trúc responsive, trạng thái và theme; không thiết kế lại sản phẩm.

## Khảo sát đã thực hiện

- Đã đọc AGENTS.md, docs/03-frontend-ui.md, docs/all/README.md, docs/all/10-frontend-va-giao-dien.md và đối chiếu route/token/component/CSS.
- Frontend: React 19, TypeScript, Vite, CSS thuần. Nguồn giao diện: frontend/src/, không suy theo sơ đồ Next.js lịch sử.
- Figwright ping e2e thành công; một file kết nối: Untitled, session id-60176c2055a6bd605bf1918e4518f34d, page 0:1 / Page 1, SRGB; plugin/server 0.8.1.
- get_variable_defs: chưa có collection/variable. get_styles: chưa có style. get_local_components tại page 0:1: chưa có component. get_fonts trả danh sách rỗng; khả năng tải Noto Sans phải kiểm bằng lệnh tạo text trước khi triển khai hàng loạt.
- Đây là snapshot khảo sát, cần kiểm lại kết nối trước khi ghi. Chưa tạo node Figma nào trong lượt lập kế hoạch.

## Ràng buộc chung

- Dùng MCP Figwright để ghi Figma; ưu tiên component/variable/style có sẵn, nếu không có thì lấy giá trị thật từ source.
- Text, control và icon chỉnh sửa được; screenshot chỉ làm bằng chứng so sánh, không thay cả màn hình bằng ảnh phẳng.
- Font Noto Sans, weight 400/500/600; spacing, radius, typography và light/dark lấy từ tokens.css và CSS sau cascade.
- Mọi màu từ CSS ghi space: SRGB. Bind token cho màu và scalar; dùng auto-layout HUG/FILL/FIXED cho con có quan hệ bố cục; tọa độ tuyệt đối chỉ đặt top-level hoặc overlay thật.
- Mỗi section là một batch nguyên tử; screenshot và read-back sau section đầu mỗi nhóm rồi mới nhân rộng. Ghi chú triển khai đặt vào annotations.
- Desktop tham chiếu 1440×900; tablet 960×844; mobile 390×844. Frame nội dung dài được cuộn, không thu nhỏ text để nhét viewport.
- Breakpoint shell: discovery ẩn <=1179px; rail 72px tại 731–960px; mobile nav ở <=730px. Inbox một cột ở <=58rem, thu gọn ở <=35rem.
- Dùng fixture không chứa thông tin riêng; nguồn fixture frontend/checks/. Không cần backend/database/cloud thật để tái dựng giao diện. Không gửi tin nhắn, tạo bài hoặc đổi tài khoản thật.
- Không sửa runtime frontend/backend hoặc các file reports/ và docs/06-phan-tich-thiet-ke-he-thong.md đang tồn tại ngoài phạm vi công việc.
- 8 plan, 43 view sản phẩm + 1 board Foundations. Component/variant không tính là màn hình mới; không có route riêng cho các panel/state.

## Phân nhóm và thứ tự

1. Nền tảng và component dùng chung: 1 board.
2. Đăng nhập và vòng đời tài khoản: 7 view.
3. Khung ứng dụng và bảng tin: 4 view.
4. Khám phá, tìm kiếm, đã lưu và đã thích: 5 view.
5. Soạn bài, trả lời, trích dẫn và chi tiết: 6 view.
6. Thành viên, hồ sơ, quan hệ và cài đặt: 6 view.
7. Tin nhắn, ảnh và thông báo: 7 view.
8. Trạng thái, prototype và bàn giao kiểm chứng: 8 view.

Thứ tự triển khai: 01 → 02/03 → 04/05/06/07 → 08. Thực thi tuần tự trong phiên hiện tại là phương án đề xuất vì các plan dùng chung token và component trong một file Figma.

## Bằng chứng nghiệm thu

Manifest tại docs/superpowers/verification/2026-12-07-frontend-to-figma-manifest.json phải có target file/session/page và mapping token/component; mỗi entry view gồm name, routeOrState, viewport, theme, sourceFiles, nodeId, frontendScreenshot, figmaScreenshot, status (planned/created/verified), limitations. Lưu ảnh vào docs/superpowers/verification/2026-12-07-frontend-to-figma/; báo cáo tại docs/superpowers/verification/2026-12-07-frontend-to-figma-review.md. Các file này được tạo khi triển khai, chưa tồn tại trong giai đoạn lập kế hoạch.

Xác nhận mỗi view bằng ảnh frontend và ảnh Figma cùng fixture/viewport/theme, cùng read-back cây, font và bindings. Kiểm clip/overflow, chữ tiếng Việt, thứ bậc chữ, trạng thái active/read/unread và tính riêng tư deleted/unavailable. Nếu Figma không hỗ trợ hai mode hoặc motion tương ứng, ghi giới hạn và phương án collection riêng có binding; không nhận đã giữ nguyên khả năng chuyển theme/motion.

## Quy trình Superpowers

Skill writing-plans được đọc từ nguồn obra/superpowers (bản tải ngày 07/12/2026). Sau khi bộ plan được viết, người dùng yêu cầu chạy 8 subagent để hoàn thiện 8 plan. Yêu cầu này là căn cứ thực thi hiện tại; mô tả khảo sát phía trên giữ vai trò lịch sử. Dùng các batch Figma, ảnh fixture, screenshot và read-back để kiểm chứng kết quả theo phạm vi artifacts, không sửa runtime.
