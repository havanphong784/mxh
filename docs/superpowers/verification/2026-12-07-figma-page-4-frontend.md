# Page 4 Liquid Glass → frontend · 2026-12-07

Đã thay khung giao diện React/Vite theo Figma page `6:5681` (`04 · MXH / Liquid Glass · Motion`): desktop `6:5682`, mobile `6:6209`, Pearl `6:5883`, Ember `6:6046`, appearance `6:6372` và reduced motion `6:6608`. Sidebar, header/feed, composer, thẻ bài viết, dock và phần cá nhân hóa dùng thông số layout/token đọc bằng Figwright. Icon nghiệp vụ và các luồng API hiện có được tái sử dụng; tab Đang theo dõi vẫn trỏ feed đang theo dõi thật.

Ba nền xuất bằng save_image_fills, chuyển Landscape sang WebP, GIF Pearl/Ember sang MP4 H.264 và poster WebP. Asset giao diện nằm trong `frontend/public/backgrounds/`; media gốc chỉ giữ ở output cục bộ. Font Inter Variable lấy từ dự án rsms/inter và kèm OFL. Nền riêng lưu cục bộ qua IndexedDB; thiết lập lưu localStorage.

## Kiểm chứng

- `npm run format:check`: đạt.
- `npm run lint`: đạt cả Biome, frontend ESLint và backend ESLint.
- `npm test`: đạt cả hai workspace, gồm 66 frontend unit tests.
- `DATABASE_URL=postgresql://mxh:mxh@localhost:5432/mxh_build_fixture npm run build`: đạt; sinh contract/typecheck backend và bundle frontend, không migrate hay seed database.
- `npm run test:appearance -w frontend`: đạt glyph tiếng Việt thực từ Inter, trạng thái icon, tương phản token sáng/tối có alpha compositing, lưu/đồng bộ theme, system theme và focus bàn phím.
- `npm run test:glass -w frontend`: đạt picker, lưu nền sau reload/qua tab, viewport 320/390/960/1440/1920 không tràn ngang, focus editor mobile, video thực phát/dừng theo reduced motion, slider, lỗi loại tệp và ảnh riêng tồn tại sau reload.
- `npm run test:browser -w frontend`: đạt fixture đăng nhập/phiên nhiều tab, điều hướng mobile, inbox ảnh/retry/viewer và typing.

Review độc lập không tìm thấy lỗi nghiêm trọng. Đã sửa và kiểm tra hai phát hiện nhỏ: focus editor khi mở composer mobile và nhãn ảnh tĩnh khi hệ điều hành yêu cầu giảm chuyển động.

## Bằng chứng và giới hạn

Ảnh browser ở `output/liquid-glass/`: feed/appearance desktop và mobile. Đã xem trực tiếp các ảnh. Snapshot nguồn cho sidebar, feed header, appearance panel và dock nằm ở `.figwright/snapshots/`; các map đã xác nhận ở `docs/figma-component-map.md` và `docs/figma-token-map.md`.

Figma xuất screenshot desktop/mobile liên tục timeout. Đã đối chiếu cây thiết kế, layout, token và asset gốc, chưa có pixel diff giữa bitmap Figma và browser. Nội dung bài viết/chiều cao card dùng dữ liệu thực, không chèn tài khoản hoặc bài mẫu vào sản phẩm. Bản sáng là thích nghi của frontend; thiết kế Page 4 gốc mặc định tối. Test trình duyệt dùng API fixture, chưa chạy nghiệm thu backend/Cloudinary thật hoặc triển khai production trong lượt này.
