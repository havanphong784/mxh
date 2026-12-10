# Nghiệm thu Plan 04 — Khám phá, tìm kiếm, đã lưu và đã thích

Ngày hoàn tất: 07/12/2026. Trạng thái: **verified cho 5 root và 15 bằng chứng component/state**, trong phạm vi chuyển giao diện hiện hành sang Figma. Manifest: [plan04-manifest.json](plan04-manifest.json).

File Figma đang kết nối là `Untitled`, session `id-60176c2055a6bd605bf1918e4518f34d`, page `0:1 / Page 1`, SRGB, Figwright 0.8.1. Plugin không cung cấp fileKey; dùng node ID dưới đây để định vị. Đã giữ và sửa đúng năm root có sẵn, không tạo bản trùng tên. Các màn hình ngoài Plan 04 trong file dùng chung không nằm trong phạm vi nghiệm thu này.

| Root                         | Node ID  | Viewport | Trạng thái |
| ---------------------------- | -------- | -------- | ---------- |
| Social / Explore / Desktop   | `1:3375` | 1440×900 | verified   |
| Social / Search / Desktop    | `1:3551` | 1440×900 | verified   |
| Social / Bookmarks / Desktop | `1:3730` | 1440×900 | verified   |
| Social / Likes / Desktop     | `1:3883` | 1440×900 | verified   |
| Social / Search / Mobile     | `1:4088` | 390×844  | verified   |

Nguồn đã đối chiếu gồm `frontend/src/routes.ts`, `social/model.ts`, `social/index.tsx`, `social/post.tsx`, `social/ui.tsx`, `social/social.css`, `app.tsx`, `style.css`, `base.css`, `tokens.css` và `theme.tsx`, cùng tài liệu frontend/conventions trong `docs/`. Fixture sử dụng tài khoản và bài viết giả, locale vi-VN, múi giờ Asia/Ho_Chi_Minh và Noto Sans 400/500/600. API được mock, Socket.IO bị chặn; không ghi dữ liệu tài khoản thật.

Các root dùng text/vector/component chỉnh sửa được. Token màu, scale, radius và component nền tảng của Plan 01 được tái sử dụng; PostCard dựa trên component hiện có của nhóm feed. Các phần shell đã đối chiếu được đóng thành instance dùng chung theo route để giữ active nav và kích thước source. Các sửa đổi chính gồm logo và badge mobile, màu icon action muted, trạng thái đã thích/đã lưu với số đếm 1, query ở ô tìm kiếm toàn cục, cân dòng heading và màu theme tối. Desktop giữ rail/main/aside tại x=80/312/1080, main rộng 744; mobile dùng lề 16, nội dung 358, thanh điều hướng đáy và bỏ offset bên trái của body/actions theo CSS.

`/likes` là danh sách bài đã thích, endpoint `/posts/liked`; không bổ sung màn hình người thích bài. `/bookmarks` dùng `/posts/bookmarks`. Heading và active nav của bốn route đã đối chiếu; trang search không có active nav riêng. Trạng thái guest không có menu chủ bài; các action cần đăng nhập dẫn tới `/login`. Chủ bài có menu tùy chọn, người khác không có. Khách vào `/bookmarks` hoặc `/likes` được chuyển tới `/login?next=...` trước khi gửi yêu cầu bài riêng tư, xem [auth boundary](plan04-auth-boundary.json).

Component set `Social / Search / Mobile states` (`1:8024`) cung cấp các variant ở chiều rộng nội dung 358px của viewport 390×844. Component có chiều cao theo nội dung để đọc và sửa được phần cuối, không ép text vào viewport.

| State      | Node ID  | Nội dung đã kiểm                                            |
| ---------- | -------- | ----------------------------------------------------------- |
| loading    | `1:6919` | “Đang tải bài viết…” và spinner reduced motion              |
| empty      | `1:6982` | “Không tìm thấy bài viết”, hint thật, không có card dữ liệu |
| error      | `1:7045` | “Không tải được danh sách”, thông báo lỗi và “Thử lại”      |
| load-more  | `1:7108` | “Xem thêm bài viết”                                         |
| more       | `1:7171` | “Đang tải…”, disabled opacity 0.62                          |
| more-error | `1:7234` | Giữ bài đã tải, “Không tải được thêm bài” và retry          |
| long-query | `1:7297` | Query bốn dòng, tên/handle dài, thời gian wrap              |
| media-only | `1:7360` | Filter active, IMAGE và VIDEO                               |
| dark       | `1:7423` | Tất cả màu UI bind Dark collection                          |
| owner      | `1:7486` | Tên tài khoản fixture và menu chỉ chủ bài                   |

Ba empty state desktop nằm trong set `1:8314`: Explore `1:8168`, Bookmarks `1:8229`, Likes `1:8267`, dùng copy riêng từ source. Bằng chứng bổ sung gồm full mobile dark `1:7869` và guest PostCard `1:7991`. Đây là component/state hỗ trợ, không phải root sản phẩm mới.

`mediaOnly` đã được kiểm cả request và render với ảnh PNG/video MP4 cục bộ. Source backend `posts.repository.ts:434` lọc `media.type.in(["IMAGE", "VIDEO"])`; audio không thuộc điều kiện này. Figma giữ ảnh dưới dạng asset và control video dưới dạng vector; toàn bộ màn hình không dùng ảnh phẳng.

Đã chạy [fixture capture](plan04-capture.mjs): **20/20 trường hợp**, không pageerror, không tràn ngang, không domain write; thêm hai kiểm tra chuyển hướng guest. Đã chạy [audit bằng chứng](plan04-audit.py): **20/20 cặp ảnh/read-back**, ID hợp lệ, export không rỗng, Noto Sans đúng style, màu UI có variable binding, không có binding Light lọt vào dark proof. Chênh lệch các khung section chính không quá 1,05px. [Kết quả audit](plan04-audit.json) lưu chi tiết từng node, font, paint, geometry và sai khác raster. 118 mapping token và 95 mapping component trong manifest đều tồn tại trong catalog đọc từ file Figma.

Ảnh đã kiểm trực tiếp gồm năm root và các state, có bảng đối chiếu [desktop](plan04-desktop-comparison.png), [desktop empty](plan04-desktop-empty-comparison.png), [loading/phân trang](plan04-loading-pagination-comparison.png). Full read-back nằm trong `plan04-readback/`; đường dẫn từng cặp ảnh và computed CSS có trong manifest. Sai khác RGB trung bình của năm root là 1,910–4,915 trên thang 0–255; con số này mô tả raster, không được dùng để tuyên bố pixel-perfect.

Các giới hạn đã xác nhận:

- Figma Starter chỉ có một mode mỗi collection. Light/Dark dùng cặp collection và binding tương ứng; không có native mode switch tự động. Full dark proof đã được kiểm, kể cả logo, badge và icon mặt trăng.
- Figma và Chromium có khác biệt đo glyph, làm tròn pixel, cân dòng và vị trí một số ký tự. Query dài vẫn đủ chữ và bốn dòng; điểm ngắt dòng có thể khác. Giữ đúng font/cỡ chữ/source text; không chèn xuống dòng thủ công vào dữ liệu bài. Ô input dài được clip trong viewport của input như frontend.
- Video Figma là first frame và control vector tĩnh. Playback, control native và spinner buffering của Chromium không được mô phỏng. PNG/MP4 fixture có sẵn trong thư mục bằng chứng.
- Spinner được đối chiếu với `prefers-reduced-motion: reduce`; không tuyên bố đã giữ animation hoặc navigation prototype. Prototype tổng thuộc Plan 08.

`git diff --check` đạt. Không chạy suite backend theo yêu cầu của plan; không sửa runtime frontend/backend. Công việc được giữ trong workspace hiện tại; nguồn thực thi ban đầu được ghi ở provenance của result; chưa commit, merge hoặc push.
