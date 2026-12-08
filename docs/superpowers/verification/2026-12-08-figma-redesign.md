# Hoàn thiện thiết kế Figma MXH · 08/12/2026

Đích: trang **MXH / Redesign đề xuất** (`1:12972`) trong file Figma đang kết nối. Người dùng chọn tiếp tục bản đề xuất hiện có: Liquid Glass tiết chế, giữ teal, ưu tiên đọc và trò chuyện.

## Phạm vi đã hoàn thiện

- Bảng tin, hội thoại, hồ sơ và đăng nhập: mỗi luồng có desktop/mobile và dark/light, tổng 16 màn hình.
- Ba trạng thái mobile: bàn phím mở, lỗi gửi tin và lỗi đăng nhập. Tổng cộng 19 màn hình/biến thể.
- Thẻ bài viết co theo nội dung, đủ năm thao tác, có component PostActions với Size = Desktop/Mobile.
- Cột gợi ý có avatar, tên, tài khoản và nút theo dõi; dùng SuggestionRow với các thuộc tính text.
- Tin nhắn gửi căn phải; composer giữ trong viewport, kể cả khi vùng ứng dụng co còn 540 px phía trên bàn phím minh họa 304 px.
- Button có State = Default/Focus/Disabled và thuộc tính Nhãn. Tái sử dụng bộ icon, token Dark/Light và text style Inter; bổ sung Display 40/48 cho đăng nhập desktop.
- Trang có 29 main component, hai component set, 40 liên kết prototype và 13 starting point. Có nút chuyển theme ở feed/profile/chat, điều hướng các luồng chính và minh họa mở bàn phím/thử lại.

Trang đồng bộ giao diện hiện tại được giữ làm tham chiếu. Lượt này tập trung bốn luồng chính nêu trên; chưa mở rộng redesign sang toàn bộ 48 màn của trang nguồn hoặc các luồng khám phá, soạn bài và cài đặt. Không sửa mã frontend/backend.

## Kiểm chứng

- Đọc lại cây trang và component sau khi ghi: đủ 16 màn chính, ba trạng thái; variant State/Size và property text được xác nhận.
- Đọc lại từng liên kết bằng get_reactions: 40/40 có đúng destinationId. Đây là kiểm tra cấu hình prototype, chưa phải click-through trong Presentation.
- Rà hình học các layer hiển thị, cả màn hình và thư viện: không thấy phần tử vượt khung cha theo bounds. Tin nhắn gửi dùng wrapper auto-layout căn phải; dock/composer giữ trong viewport.
- Xuất mới 19 màn và Foundations thành 20 SVG, raster hóa bằng rsvg-convert. Đã xem contact sheet desktop/mobile, ảnh chi tiết feed sáng, hồ sơ mobile, đăng nhập desktop, bàn phím và lỗi gửi; các bản xuất lại sau sửa thư viện được lưu cùng thư mục.
- SVG raster không chứng minh backdrop blur giống Figma ở mức pixel; không tuyên bố pixel-perfect hoặc nghiệm thu runtime. Bàn phím là mô hình bố cục chỉnh sửa được, không phải bàn phím OS.

## Bằng chứng

- Manifest, node ID và kết quả read-back: `output/figma-redesign-2026-12-08/manifest.json`.
- SVG/PNG: `output/figma-redesign-2026-12-08/final/`.
- Bản xem trước: `output/figma-redesign-2026-12-08/preview.png`.
- Tổng quan desktop/mobile: `output/figma-redesign-2026-12-08/desktop-overview.png` và `mobile-overview.png`.

Canvas được tổ chức thành Màn hình đề xuất, Nền tảng & trạng thái, Đối chiếu & quyết định, Trạng thái & tương tác; các section được kiểm tra không chồng nhau.
