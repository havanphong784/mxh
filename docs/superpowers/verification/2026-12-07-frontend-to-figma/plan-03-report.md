# Plan 03 — Khung ứng dụng và bảng tin

Ngày 07/12/2026. Đã dựng và kiểm ảnh bốn view chỉnh sửa được trên Page 1, file Untitled, session id-60176c2055a6bd605bf1918e4518f34d. Không sửa runtime frontend.

| View                         | Figma node | Viewport | Theme |
| ---------------------------- | ---------- | -------- | ----- |
| Social / Feed / Desktop      | 1:1444     | 1440×900 | Light |
| Social / Feed / Tablet       | 1:4229     | 960×844  | Light |
| Social / Feed / Mobile       | 1:4305     | 390×844  | Light |
| Social / Feed / Dark Desktop | 1:4359     | 1440×900 | Dark  |

Đối chiếu fixture/DOM trong baseline.json: desktop main744px, rail208px, discovery280px; tablet main816px, rail72px; mobile main358px và navigation5mục ở đáy. Search desktop nằm trên discovery theo CSS cuối cascade. Logo, avatar, vector icon, button, bài viết và mọi text đều chỉnh sửa được. Auto-layout thể hiện các quan hệ dọc/ngang; phần navigation cố định và đường phân cách dùng overlay theo source. Kiểm lại text tiếng Việt, active navigation, unread1/2, composer disabled và peer post không có action của chủ bài.

Evidence từng view, đường dẫn ảnh frontend/Figma và read-back nằm trong plan-03-result.json. Các ảnh Figma trong plan03-figma/ đều có nội dung. Bốn read-back có126–184nodes,72–105nodes bound variable, toàn bộ text dùng Noto Sans Regular/SemiBold. Cả bốn ảnh đã được xem để sửa textarea, separator, mobile logo, theme icon, counter và màu icon theme tối.

Shared helper plan03-shell-helper.mjs cung cấp createShellOps, postCardOps, headingOps, composerOps, builder và repairShellOps. Các generator trả {ops,refs}; ref dạng $N được phân giải qua results[N].nodeId sau batch. refs.content của shell là parent cho nội dung route. repairShellOps nhận get_node().node, theme rồi trả batch sửa shell cũ/normalization icon; dùng read-back mới sau swap. create_component(fromNodeId) không batchable nên gọi riêng.

PostCard component dùng lại: Desktop Light1:2859, Mobile Light1:4228, Desktop Dark1:5279. Mobile Logo Light1:4991 và Brand mark Light1:5126. Text component property API và prototype hotspot node ids nằm trong result.

Giới hạn: Figma Noto Sans có metric khác browser nên một số baseline/wrap xê dịch nhỏ; giữ nguyên cỡ chữ và kích thước container source. Theme dùng paired collection Light/Dark do Figma Starter từ chối mode thứ hai; không có switch native mode. Fixture mặc định không phát realtime feed:new-post nên nút “Xem bài viết mới” không hiện trong bốn view này. State loading/empty/error thuộc Plan08. Prototype hotspot đã bàn giao; liên kết route liên nhóm được coordinator nối sau khi đủ root.

Kiểm bổ sung unread >99: helper counts {mail,bell} giới hạn nhãn thành99+ theo source; sample1:5674 cótext99+,HUG29×19, ảnh plan03-figma/1-5674.png khôngclip.

## Kiểm chứng lại khi tiếp tục thực thi

Đã ping e2e, claim đúng session Untitled và đọc lại trực tiếp cả bốn root ngày 07/12/2026. Tất cả root vẫn ở Page 1, đúng tên và viewport; node count/binding/font khớp evidence trước. Ba PostCard component dùng chung 1:2859, 1:4228, 1:5279 vẫn tồn tại và đúng kích thước. Đã export mới bốn ảnh vào plan03-recheck/, xem comparison.jpg cùng baseline frontend: rail/discovery, heading, composer, post list, dark theme và bottom navigation thể hiện đúng source; không phát hiện sai lệch cần sửa. Minor font metric/wrap như đã ghi ở trên vẫn áp dụng.

Audit fresh tại plan03-recheck/audit.json; helper vượt qua node --check. Không tạo root mới, không sửa runtime, token hoặc component dùng chung. Các hotspot route được giữ nguyên để Plan08 nối prototype liên nhóm.
