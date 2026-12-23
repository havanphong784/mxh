# 17. Lịch sử thiết kế và các quyết định

Đối chiếu **05/12/2026**. Tài liệu giữ bối cảnh trong docs/, không suy ra git merge hoặc ngày release từ tên plan. Source hiện tại quyết định hợp đồng; báo cáo lịch sử chỉ xác nhận phạm vi ghi rõ tại thời điểm đó.

## Các lớp tài liệu

| Nhóm                                                           | Cách dùng                                                                                                                   |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [docs/01](../01-architecture.md) và [02](../02-backend-db.md)  | Tổng quan hệ thống và dữ liệu cũ; đối chiếu lại công nghệ, SQL, chữ ký, giới hạn hiện tại                                   |
| [docs/03](../03-frontend-ui.md)                                | Chỉ dẫn frontend React/Vite, nguồn giúp giải nghĩa sơ đồ cũ                                                                 |
| [docs/04](../04-conventions.md), [05](../05-runbook-deploy.md) | Quy ước và hướng dẫn vận hành; một số ví dụ/chính sách chưa được cấu hình thực                                              |
| [docs/06](../06-phan-tich-thiet-ke-he-thong.md)                | Phân tích nghiệp vụ và thiết kế logic: actor/use case/class/activity/sequence/communication; không thay contract vật lý/API |
| [design.md](../../design.md)                                   | Ý đồ màu sắc, chữ, spacing, light/dark và responsive; CSS source là kết quả hiện tại                                        |
| docs/superpowers/specs và plans                                | Phạm vi/lựa chọn/quy trình dự định; checkbox không tự là bằng chứng runtime                                                 |
| docs/superpowers/verification                                  | Báo cáo có ngày, lệnh, môi trường và giới hạn; có cả probe xác nhận lỗi cũ                                                  |
| [docs/all](README.md)                                          | Bộ tổng hợp có truy vết hiện trạng, tám kế hoạch nội dung và kiểm chứng ngày05/12                                           |

Có [báo cáo Word](../../reports/Bao-cao-do-an-co-so-MXH.docx) trong checkout; lượt này chỉ kiểm kê đường dẫn, chưa đọc/biên tập nội dung nhị phân và không lấy nó làm bằng chứng hợp đồng.

## Dòng thời gian có nguồn

| Ngày       | Tài sản                                                                                                                                                                                                                                          | Nội dung và giới hạn                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 26/11/2026 | [Spec ảnh/typing](../superpowers/specs/2026-11-26-messenger-images-typing-design.md)                                                                                                                                                             | Chốt5 ảnh/tin,10 MiB, URL public, caption tùy chọn, retry và typing2s/4s; công nghệ chi tiết là lựa chọn thiết kế                          |
| 26/11/2026 | [Plan ảnh](../superpowers/plans/2026-11-26-messenger-images.md), [plan typing](../superpowers/plans/2026-11-26-messenger-typing.md)                                                                                                              | Chia schema/API/UI/cleanup và transport typing thành đầu ra riêng                                                                          |
| 26/11/2026 | [Nghiệm thu Messenger](../superpowers/verification/2026-11-26-messenger-acceptance.md)                                                                                                                                                           | Ghi các lượt test/acceptance tại môi trường thử, gồm cloud thật theo phần được ghi; không phải nghiệm thu lại hôm nay                      |
| 27/11/2026 | [Audit codebase](../superpowers/verification/2026-11-27-codebase-audit.md) và [probe](../superpowers/verification/2026-11-27-codebase-audit-repro.mjs)                                                                                           | Tái hiện F1–F4 qua boundary fixtures, F5 qua predicate query tại revision cũ; probe pass nghĩa xác nhận lỗi lúc đó                         |
| 27/11/2026 | [Plan sửa5 lỗi](../superpowers/plans/2026-11-27-codebase-bugfix-plan.md), [review sau sửa](../superpowers/verification/2026-11-27-codebase-bugfix-final-review.md)                                                                               | Session nhiều tab, OTP claim, refresh rejected token, tombstone/root và viewer flags; report có DB/browser theo phạm vi riêng, self-review |
| 27/11/2026 | [Spec followups](../superpowers/specs/2026-11-27-audit-minor-followups-design.md), [plan](../superpowers/plans/2026-11-27-audit-minor-followups-plan.md), [review](../superpowers/verification/2026-11-27-audit-minor-followups-final-review.md) | Batch retention200 để ancestor không chặn ứng viên và browser barrier xác định; bằng chứng DB riêng theo report                            |
| 01/12/2026 | [Spec chất lượng](../superpowers/specs/2026-12-01-technical-quality-design.md), [plan](../superpowers/plans/2026-12-01-technical-quality-plan.md), [report](../superpowers/verification/2026-12-01-technical-quality-final-review.md)            | Type/fixture/refactor, gate lint zero warning và quality CI; test mặc định/build có log lịch sử                                            |
| 02/12/2026 | Phần final review bổ sung trong report01/12                                                                                                                                                                                                      | Tự đọc diff, không reviewer độc lập; không nghiệm thu thị giác hay hạ tầng còn thiếu                                                       |
| 05/12/2026 | [8 plan](plans/README.md), [bộ tài liệu](README.md), [kiểm chứng](verification/2026-12-05-documentation-review.md)                                                                                                                               | Chỉ biên soạn/đối chiếu và kiểm tra tính toàn vẹn tài liệu, không chạy suites ứng dụng/DB/cloud                                            |

Mốc migration theo tên thư mục (không suy ra ngày deploy): baseline14/10, unique session token hash14/10, unique post media16/10, messaging06/11 và message media26/11. Xem [05](05-co-so-du-lieu.md) cùng source migration cho thứ tự graph chính xác.

## Sổ quyết định có thể truy vết

| Quyết định                                 | Cơ sở                                    | Hệ quả / ranh giới                                                                               |
| ------------------------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| React/Vite SPA                             | Source frontend và docs03                | Routing History API, static fallback; không kế thừa mặc định SSR/Next.js từ sơ đồ cũ             |
| Access trong RAM, refresh cookie HttpOnly  | Auth controller và frontend/api.ts       | Reload phải bootstrap refresh; nhiều tab cần phối hợp, không có token localStorage               |
| Refresh rotation + claim DB                | AuthService/UsersRepository              | Single winner, revoke socket phiên cũ; grace không trả credentials replacement                   |
| Thread giữ tombstone khi còn reference     | PostsService/repository + audit followup | Xóa nội dung vẫn giữ ngữ cảnh root/quyền; không hard-delete chỉ dựa counter                      |
| ID CUID2, sắp createdAt/id                 | Contract/repositories                    | ID là định danh; không dùng để suy thứ tự thời gian tuyệt đối                                    |
| Gửi message REST, event báo sau commit     | MessagingService                         | HTTP history là nguồn khôi phục; socket không thay durable queue                                 |
| Public media cho Messenger                 | Lựa chọn người dùng ghi trong spec26/11  | Ai có URL cũng có thể xem; private signed URL là phương án chưa chọn                             |
| 5 ảnh10 MiB; metadata server kiểm          | Spec và MessageMediaService              | Client không tự chứng minh bytes/format chỉ bằng upload response signature                       |
| ClientMessageId giữ cho retry cùng payload | Inbox model + schema unique              | Cùng key/conversation trả bản cũ; server chưa so fingerprint payload mới                         |
| Typing RAM, nhiều stream,2s/4s             | Spec/gateway/client                      | Không persist, không unread/read receipt; một tab stop không dập tab khác                        |
| Cleanup reservation + advisory lock        | Messaging cleanup/repository/script      | Chặn race attach/delete; cloud ngoài transaction; dry-run chỉ inventory ứng viên                 |
| Quality gate zero warnings                 | Spec01/12 + config/workflow hiện tại     | Warning cũng làm lint fail; không dùng kết quả lint cũ exit0 có warnings làm bằng chứng gate mới |

Nguồn kỹ thuật hiện trạng cho từng quyết định ở [03](03-kien-truc-va-luong-du-lieu.md)–[10](10-frontend-va-giao-dien.md). Bảng tổng hợp lại ý nghĩa đã tìm được; không coi mỗi hàng là ADR đã được ký duyệt riêng.

## Nguồn quyết định và người lựa chọn

| Nhóm quyết định                                                              | Ai chọn / loại bằng chứng                                                                                                             | Nơi đối chiếu                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL công khai, tối đa 5 ảnh/tin                                              | Spec ghi rõ người dùng chọn; không suy ra người dùng chốt mọi chi tiết triển khai                                                     | [Spec Messenger — phương án](../superpowers/specs/2026-11-26-messenger-images-typing-design.md), [MessageMediaService](../../backend/src/modules/messaging/message-media.service.ts)                                                                    |
| XHR upload, metadata server, reservation/lock, Socket.IO typing nhiều stream | Đề xuất kỹ thuật của người lập thiết kế, sau đó có implementation; không gán tác giả quyết định cho người dùng khi spec không nói vậy | [Spec Messenger](../superpowers/specs/2026-11-26-messenger-images-typing-design.md), [cleanup](../../backend/src/modules/messaging/message-media-cleanup.ts), [typing gateway](../../backend/src/modules/messaging/messaging-typing.gateway.ts)         |
| Giữ framework/ORM, refactor biên dữ liệu, zero-warning gate                  | Spec chất lượng ghi thiết kế/triển khai được người dùng duyệt; các lựa chọn và giới hạn nằm trong spec                                | [Spec chất lượng](../superpowers/specs/2026-12-01-technical-quality-design.md), [workflow](../../.github/workflows/quality.yml)                                                                                                                         |
| SPA, token RAM, claim/rotation, CUID2 và tombstone                           | Quan sát source hiện tại kết hợp tài liệu lịch sử; chưa có ADR riêng xác định người chọn từng chi tiết                                | [frontend/api.ts](../../frontend/src/shared/api/client.ts), [AuthService](../../backend/src/modules/auth/auth.service.ts), [contract](../../backend/src/prisma/contract.prisma), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts) |

Khi source khác ví dụ trong plan, bảng trên chỉ xác nhận cơ sở lựa chọn và nơi triển khai. Checkbox trong plan hoặc kết quả probe lỗi cũ không thay thế test hồi quy của hành vi hiện tại.

## Phương án chưa được chọn hoặc chưa thực hiện

Private/expiring media URL được cân nhắc và không chọn cho đợt Messenger26/11. Nhóm/file/reaction/edit/recall/read receipt/E2EE nằm ngoài phạm vi đợt đó. Outbox, distributed adapter, backup/monitoring/CD là hướng phát triển hoặc hướng dẫn vận hành, chưa thành hạ tầng từ những sơ đồ minh họa.

Giới hạn current source và các khác biệt tài liệu cũ được tập trung tại [16](16-gioi-han-va-huong-phat-trien.md). Không tự mở lại lỗi F1–F5 chỉ vì đọc probe cũ; so bản sửa hiện tại và test hồi quy trước kết luận. Ngược lại, report cũ pass không đảm bảo thay đổi sau này vẫn đúng.

## Cách tiếp tục ghi lịch sử

Khi có quyết định mới: ghi vấn đề, lựa chọn đã xét, phương án được chọn/ai chọn nếu biết, hệ quả, đường dẫn implementation và kiểm chứng có ngày. Khi sửa hành vi, cập nhật tài liệu sở hữu; giữ report lịch sử nguyên bối cảnh. Không đổi số test của report cũ thành số hôm nay hoặc dùng ngày file làm ngày release.
