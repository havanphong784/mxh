# Rà soát độc lập bộ tài liệu

Ngày **05/12/2026**. Reviewer độc lập với người biên soạn; chỉ đọc checkout và ghi báo cáo này. Phạm vi chính: 01–05, 10–17 và ba phụ lục reference; kiểm tra chéo 06–09 cùng báo cáo chuyên đề. Đã đọc AGENTS.md và tài liệu gốc trong docs/ để hiểu bối cảnh, nhưng dùng source làm căn cứ hiện trạng. Tám plan và báo cáo tổng đang được người biên soạn hoàn tất nên không ghi nhận chúng như phần thiếu.

## Findings

1. **P2 — Mô tả sai kiểm tra quyền của unread notification.** [04, mục 8](../04-backend-va-nghiep-vu.md) viết “Notification lọc lại quyền khi list/count.” [NotificationsService](../../../backend/src/modules/notifications/notifications.service.ts) chỉ gọi canViewMany khi lập preview danh sách (dòng 64–72); getUnreadCount (dòng 79–81) gọi thẳng repository. [countUnread](../../../backend/src/modules/notifications/notifications.repository.ts) chỉ lọc recipientId và isRead=false (dòng 36–42). Vì vậy thông báo mất quyền xem bài vẫn được đếm chưa đọc, đúng như 02/08/16 đã ghi. Đề nghị đổi câu 04 thành: “Khi liệt kê notification, service kiểm lại quyền để che preview; unread đếm mọi bản ghi chưa đọc của recipient.” Đây là lỗi diễn đạt tài liệu, không phải kết luận có lỗi phân quyền runtime. **Đã kiểm tra sửa trong lượt review:** người biên soạn đã thay bằng câu đề nghị; mô tả hiện tại khớp source. Finding này đã khép lại.
2. **P3 — Dẫn sang giới hạn form nhưng chưa ghi nội dung tại đích.** Bản đọc đầu của [02, mục 2](../02-huong-dan-su-dung.md) dẫn sang 16 cho khác biệt tên hiển thị nhưng 16 chưa có nội dung tương ứng. Source [RegisterDto](../../../backend/src/modules/auth/dto/register.dto.ts) và [auth UI](../../../frontend/src/features/auth/index.tsx) nhận 2–80; [profilePatch](../../../frontend/src/features/people/contracts.ts) và [UpdateProfileDto](../../../backend/src/modules/users/dto/update-profile.dto.ts) nhận 1–50, bio 250; HTML settings dùng maxLength 100/500. **Đã kiểm tra sửa trong lượt review:** 02 ghi số cụ thể, [16](../16-gioi-han-va-huong-phat-trien.md) thêm mục giới hạn form profile. Finding này đã khép lại.

## Phạm vi nguồn đã kiểm tra

- Manifest root/backend/frontend, workflow chất lượng, Dockerfile/.dockerignore, bootstrap, env validation, Prisma config/client/lifecycle và toàn contract.prisma; đối chiếu phụ lục schema/tooling/files cùng bộ sinh phụ lục bằng cách đọc source. Không suy ra database live từ generated contract hoặc migration refs.
- PostsService/repository/mapper theo nhánh canView/root, tạo/sửa/xóa, lock/recheck tombstone, tương tác/counter và phân trang; UsersService theo profile/follow/password; seed, purge retention và reconciler. Các mô tả reply tombstone, seed counter lệch, retention revoked session và exitCode của script khớp source đã đọc.
- UI routes, auth form, profile/settings/contracts, App logout, theme/head, composer/media model; theme mặc định theo hệ điều hành và logout lỗi giữ phiên để thử lại khớp source. Giới hạn chọn media được đối chiếu với kiểm tra byte/định dạng phía client.
- NotificationsService/repository và chuyên đề auth/socket/media: kiểm tra lại giới hạn kiểm token khi handshake/typing, grace refresh không replay credentials, CDN public, idempotency/retry và quyền preview. Không thấy khẳng định mới rằng room/process state hoặc event bus là bền vững hay chia sẻ nhiều instance.
- Báo cáo lịch sử 01/12 và phần self-review 02/12: số 182/182 backend, 66/66 frontend và môi trường Node/npm trong 12 khớp báo cáo; tài liệu không biến kết quả đó thành lượt test hôm nay.

Không thấy finding Critical/P1 trong phần đã đối chiếu. Cả P2 và P3 đã được người biên soạn sửa và reviewer đọc lại các đoạn cuối. Không còn finding mở trong phạm vi review này; chưa phát hiện khẳng định sai nghiêm trọng hoặc thiếu phạm vi lớn cần bổ sung trước bàn giao.

## Giới hạn

Đây là review tài liệu tĩnh, không phải kiểm toán đầy đủ mọi nhánh mã. Không đọc .env thật; không chạy ứng dụng/test, DB/cloud/SMTP, migration/seed/purge, cài đặt dependency hoặc container. Không xác nhận hiệu năng, hình thức giao diện, triển khai production hoặc số test pass hiện tại. Kiểm cấu trúc/đếm route/link toàn corpus do người biên soạn thực hiện riêng, không được nhận là kết quả chạy lại của reviewer. Không sửa mã ứng dụng hoặc tài liệu khác.
