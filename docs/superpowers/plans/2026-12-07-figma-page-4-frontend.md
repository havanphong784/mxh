# Page 4 Liquid Glass → frontend

Nguồn: Figma page `6:5681`, desktop `6:5682`, mobile `6:6209`, appearance `6:6372`.

1. Đọc `docs/`, đối chiếu cây layout và token bằng Figwright; xuất nguyên bản ba nền, lấy ảnh tham chiếu desktop/mobile. Giữ React + TypeScript + Vite và các component nghiệp vụ hiện hữu.
2. Đổi token sang vật liệu Content/Chrome/Field và mint của Page 4; dùng nền Landscape mặc định, grid sidebar 232px + nội dung co giãn + sidebar 288px, gap 24px, padding desktop 64px/48px, mobile 24px/16px. Thay thẻ feed, header, composer, bottom dock bằng vật liệu kính.
3. Thêm cá nhân hóa trong settings và picker sidebar: Landscape/Pearl/Ember, tệp ảnh/video riêng lưu trên thiết bị, bật/tắt nền động, giảm chuyển động, độ rõ bề mặt. Ưu tiên prefers-reduced-motion; có ảnh tĩnh cho media động.
4. Kiểm tra kiểu dữ liệu, lint, unit tests, browser flows và responsive ở 320/390/960/1440/1920px. Đối chiếu hình Figma với browser; ghi bằng chứng và giới hạn.

Figma không khai báo keyframe Motion trên root desktop; media động lấy từ asset gốc. Bề mặt kính dùng backdrop blur theo hiệu ứng Figma (radius × 0.43) và giữ shadow/viền trong.
