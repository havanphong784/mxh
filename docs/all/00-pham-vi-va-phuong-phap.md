# Phạm vi và phương pháp biên soạn bộ tài liệu MXH

Ngày đối chiếu: **05/12/2026**. Đặc tả dùng cho [8 plan](plans/README.md).

## Yêu cầu

Viết tài liệu tiếng Việt về toàn bộ phạm vi có thể kiểm tra trong repository, lưu tại docs/all/. Bao gồm nghiệp vụ, hướng dẫn sử dụng, kiến trúc, backend, frontend, HTTP/Socket.IO, dữ liệu, bảo mật, media, cấu hình, kiểm thử, triển khai, vận hành, quy ước và lịch sử thiết kế. Tám plan phải mô tả dàn ý, nguồn, cách thu thập và tiêu chí kiểm chứng của từng tài liệu.

## Global Constraints

- Tất cả đầu ra mới nằm trong docs/all/; không thay đổi mã ứng dụng hoặc tài liệu gốc.
- Viết bằng tiếng Việt; giữ chính xác tên file, endpoint, event, biến môi trường và lệnh.
- Mô tả hiện trạng từ source; tách thiết kế, đề xuất và kiểm thử lịch sử khỏi bằng chứng hiện tại.
- Không đọc hay sao chép secret từ .env thật; dùng .env.example, validation và fixture công khai.
- Không chạy migration, seed, purge, test live hoặc gọi SMTP/Cloudinary để biên soạn.
- Liên kết Markdown tương đối; đường dẫn nguồn phải tồn tại.
- Không khẳng định production, hiệu năng, độ bao phủ hoặc kết quả kiểm thử khi chưa có bằng chứng.
- Mỗi tài liệu có nguồn và hướng dẫn cập nhật; ghi khoảng trống quan trọng vào tài liệu giới hạn.

## Quy trình lấy nội dung

1. Đọc AGENTS.md, tài liệu 01–06 trong docs/, README hai workspace, plan/spec/verification cũ và design.md.
2. Kiểm kê source; bỏ .git, node_modules, build output và môi trường thật.
3. Đối chiếu controller cho route/status/guard/rate limit; DTO cho validation; service/repository cho quyền và transaction; contract/migration cho ràng buộc; hooks/client cho UI; scripts/workflow cho lệnh chạy.
4. Viết theo chuỗi yêu cầu → giao diện → API/event → nghiệp vụ → dữ liệu → kiểm thử. Dùng bảng và Mermaid khi giúp tra cứu.
5. Rà soát chéo; tài liệu cũ không thay thế bằng chứng source khi mâu thuẫn.
6. Kiểm tra liên kết, độ phủ endpoint/model/script/env, Markdown, whitespace và file thay đổi; lưu báo cáo tại verification/2026-12-05-documentation-review.md.

## Giới hạn nghĩa của “toàn bộ”

Phạm vi là tài sản có thể kiểm tra trong checkout; không suy đoán hạ tầng, tài khoản cloud, dữ liệu thực hoặc yêu cầu chưa lưu. Mô tả theo nhóm và lập kiểm kê; không chép nguyên lockfile, mã sinh, font nhị phân hoặc mọi dòng test. Source và lockfile là tham chiếu chi tiết cuối cùng.

## Mức bằng chứng

- **Có trong source:** có đường dẫn/ký hiệu; chưa đồng nghĩa đã chạy nghiệm thu.
- **Lịch sử:** báo cáo cũ có ngày và giới hạn nguyên bản.
- **Đề xuất:** cần triển khai, đo và nghiệm thu riêng.
- **Chưa xác minh:** source hoặc lượt biên soạn không đủ bằng chứng.

## Phụ thuộc và cập nhật

Plan 01 xác lập phạm vi; 02 kiến trúc; 03 dữ liệu; 04 API/bảo mật; 05 realtime/nhắn tin/media; 06 frontend; 07 cài đặt/vận hành; 08 chất lượng/kiểm kê/tổng duyệt. API và schema được mô tả tại tài liệu sở hữu; các tài liệu khác dẫn lại để hạn chế lệch nội dung.

Nguồn yêu cầu: người dùng ngày 05/12/2026 và [AGENTS.md](../../AGENTS.md). Khi có thay đổi, cập nhật tài liệu sở hữu, plan và [kiểm kê](15-kiem-ke-va-truy-vet.md), rồi kiểm chứng lại. Không đổi ngày để ngụ ý đã kiểm thử ứng dụng.
