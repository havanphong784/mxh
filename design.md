# Quy tắc giao diện MXH

Giao diện đặt nội dung bài viết và cuộc trò chuyện ở vùng chính. Nền xám trung tính kết hợp các đường cong trong [tide.svg](frontend/public/backgrounds/tide.svg) bên dưới lớp họa tiết. Tông màu chủ đạo san hô – hổ phách (Coral Ember) đánh dấu thao tác chính, nút gradient và mục đang chọn. Màu đỏ dành cho lỗi hoặc thao tác có thể làm mất dữ liệu.

## Chế độ màu và chữ

[Thông số CSS](frontend/src/shared/styles/tokens.css) định nghĩa màu theo vai trò. Các thành phần dùng chung những biến này để đổi màu đồng thời khi người dùng chuyển chế độ.

| Vai trò   | Biến CSS         | Sáng      | Tối       |
| --------- | ---------------- | --------- | --------- |
| Nền trang | `--color-paper`  | `#f7f7f8` | `#121216` |
| Nền thẻ   | `--color-card`   | `#ffffff` | `#202026` |
| Chữ chính | `--color-ink`    | `#212129` | `#faf9fa` |
| Chữ phụ   | `--color-muted`  | `#595966` | `#bcbcc7` |
| Viền      | `--color-rule`   | `#dfdfe6` | `#393942` |
| Thao tác  | `--color-accent` | `#bd3041` | `#ff897c` |

Nút thao tác chính dùng biến `--btn-gradient` (đỏ san hô → cam cháy ở chế độ sáng; san hô đào → hổ phách sáng ở chế độ tối) bảo đảm độ tương phản chữ tối thiểu 4,5:1 trên mọi điểm dừng màu. Nền trang dùng wallpaper SVG trong [public/backgrounds/](frontend/public/backgrounds/) (`wallpaper.svg` và `wallpaper-dark.svg`) kết hợp lớp phủ kính mờ (glass sidebar/pane; giảm `backdrop-filter` trên thẻ nội dung ở màn hình ≤ 730 px để giữ mượt GPU di động). Hiệu ứng con trỏ trong [pointer-effects.ts](frontend/src/shared/lib/pointer-effects.ts) di chuyển hào quang nền (`.pointer-aura`) bằng GPU `transform: translate3d(...)`, chiếu sáng bề mặt thẻ/viền và tạo ánh phản chiếu + lực hút nhẹ trên nút chính khi thiết bị dùng chuột; tự động tắt khi bật `prefers-reduced-motion` hoặc trên thiết bị cảm ứng. Chuyển động UI dùng chung `motion` (`LazyMotion` + `domMax` + `MotionConfig reducedMotion="user"`) cùng preset trong [motion.ts](frontend/src/shared/lib/motion.ts) và [RollingCount.tsx](frontend/src/shared/ui/RollingCount.tsx) (pill trượt điều hướng/tab hồ sơ, chuyển trang nhẹ, số cuộn tương tác/chưa đọc, radial ripple đổi giao diện sáng/tối, banner bài mới, menu mobile, chấm chưa đọc thông báo, trượt lightbox, shimmer skeleton và transition `<dialog>`).

Âm thanh phản hồi giao diện được tổng hợp bằng Web Audio API trong [feedback.ts](frontend/src/shared/lib/feedback.ts) (thích, bỏ thích, đăng lại, lưu, bình luận, đăng bài, gửi/nhận tin, theo dõi) và bật/tắt qua [SoundToggle](frontend/src/shared/ui/theme.tsx). Lựa chọn được lưu trong `localStorage` theo khóa `mxh:sound` bởi [sound.store.ts](frontend/src/shared/stores/sound.store.ts) và đồng bộ giữa các tab qua sự kiện `storage`.

Khi trình duyệt chưa lưu lựa chọn, trang theo chế độ màu của thiết bị. [Đoạn khởi tạo](frontend/index.html) đọc `mxh:theme` trước khi React hiển thị nội dung. [Nút đổi màu](frontend/src/shared/ui/theme.tsx) lưu `light` hoặc `dark` trong `localStorage`. Các tab cùng nguồn nhận thay đổi qua sự kiện `storage`. Nếu trình duyệt chặn lưu trữ, lựa chọn vẫn có hiệu lực trong lần mở hiện tại.

Noto Sans được phục vụ từ [thư mục phông chữ](frontend/public/fonts/) với ba độ đậm 400, 500 và 600. Trang tải trước bản 500. Khi kiểm tra chữ tiếng Việt, chú ý dấu trên tiêu đề, tên người dùng dài và văn bản xuống dòng trong thẻ bài viết.

## Bố cục theo chiều rộng

| Chiều rộng khung nhìn | Bố cục trang chính                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Từ 1.180 px           | Khung rộng tối đa 1.344 px. Thanh điều hướng trái rộng 232 px, nội dung ở giữa, vùng gợi ý bên phải rộng 296 px. |
| 961–1.179 px          | Ẩn vùng gợi ý để dành chiều rộng cho nội dung.                                                                   |
| 731–960 px            | Thu thanh bên còn 76 px và dùng biểu tượng điều hướng.                                                           |
| Đến 730 px            | Hiển thị một cột, thanh điều hướng cố định ở đáy và chừa khoảng trống cho vùng an toàn của thiết bị.             |

[Khung ứng dụng](frontend/src/app/app.tsx) dành vùng rộng cho `/messages` và từng cuộc trò chuyện. Ở chiều rộng tối đa 58 rem, [tin nhắn](frontend/src/features/inbox/messages/messages.css) hiển thị danh sách hoặc nội dung cuộc trò chuyện. Nút quay lại đưa người đọc về danh sách. Trang [thông báo](frontend/src/features/inbox/notifications/notifications.css) dùng bố cục thông thường.

Viền phản sáng nằm trong thanh bên để không làm tràn khung khi rê chuột. Thanh bên ẩn cả hai thanh cuộn nhưng vẫn cho phép cuộn dọc khi cửa sổ thấp.

## Kiểm tra khi sửa giao diện

Dùng phím Tab để đi từ điều hướng tới nội dung chính. Kiểm tra viền lấy nét, tên nút chỉ có biểu tượng và trạng thái đang chọn. Trong trình xem ảnh tin nhắn, dùng phím mũi tên để chuyển ảnh và Escape để đóng. Tiêu điểm trở lại nút đã mở ảnh. Tùy chọn giảm chuyển động của hệ điều hành được áp dụng qua `prefers-reduced-motion`.

[Hướng dẫn frontend](frontend/README.md) mô tả các lệnh kiểm thử và cách chụp giao diện. Kiểm tra cả màn hình trống, lỗi tải, mất kết nối và thao tác thử lại trước khi kết luận về hành vi của một trang.
