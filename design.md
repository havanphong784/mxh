# Design: MXH · Liquid Glass

Đối chiếu mã nguồn ngày **10/12/2026**. Tài liệu mô tả giao diện hiện đang được frontend React + Vite áp dụng, gồm shell, auth, social, people, inbox và cá nhân hóa. Tham chiếu thiết kế trong source là Figma Page 4, “04 · MXH / Liquid Glass · Motion”. Đây là đối chiếu implementation, không phải kết quả nghiệm thu thị giác mới.

## Nguồn thiết kế và thứ tự CSS

[main.tsx](frontend/src/main.tsx) nạp [style.css](frontend/src/style.css), sau đó [appearance.css](frontend/src/appearance.css). Style nền import [tokens.css](frontend/src/tokens.css) và [base.css](frontend/src/base.css); mỗi feature còn có CSS riêng. Appearance là lớp áp dụng vật liệu, font và bố cục Liquid Glass, ghi đè các giá trị nền theo cascade và độ ưu tiên selector.

Khi sửa giao diện, đọc cả selector của feature và appearance; không lấy riêng palette hoặc kích thước trong tokens.css làm giá trị cuối cùng. Các alias như --paper, --green, --accent và --display vẫn trỏ đến vai trò theme dùng chung. Mapping Figma được lưu tại [token map](docs/figma-token-map.md) và [component map](docs/figma-component-map.md).

## Vật liệu, màu và chữ

Giao diện dùng nền ảnh/video toàn màn hình, các khối kính mờ, viền sáng dạng gradient và bóng đổ. Màu sáng/tối dùng light-dark() kết hợp color-scheme. Các token đang áp dụng trong appearance.css:

- Nền --color-paper: sáng #e7eef5, tối #09121f; chữ --color-ink: sáng #132a37, tối #ffffff.
- Chữ phụ --color-muted: sáng #3a5363, tối #e5f2ffd1; accent --color-accent: sáng #006e65, tối #00dac3.
- Chữ trên accent --color-accent-ink: sáng #ffffff, tối #042124; màu lỗi --color-error: sáng #a5142c, tối #ffb4bd.
- --glass-content dùng RGB 245/249/255 ở chế độ sáng, RGB 9/18/31 ở chế độ tối. Alpha tối bằng --glass-opacity; alpha sáng bằng 0.8 + --glass-opacity × 0.2.
- --glass-chrome: sáng RGB 245/249/255 với alpha 0.92, tối #09121f85. --glass-field: sáng trắng alpha 0.45, tối #ffffff12.

Bề mặt nội dung dùng backdrop blur 17.2px; rail, thẻ cá nhân hóa và dock mobile dùng blur 38.7px. Viền gradient được vẽ bằng lớp mask riêng. Khi trình duyệt thiếu backdrop-filter, content/chrome chuyển sang nền đặc #e7eef5 hoặc #152536.

Font chính là **Inter variable**, phục vụ cục bộ từ [inter-variable.woff2](frontend/public/fonts/inter-variable.woff2), khai báo weight 100–900, font-display swap và preload trong index.html. Noto Sans và sans-serif là fallback. Giấy phép Inter nằm tại [Inter-OFL.txt](frontend/public/fonts/Inter-OFL.txt); bộ Noto Sans còn giữ [OFL.txt](frontend/public/fonts/OFL.txt).

Typography theo selector: tiêu đề feed 34px/41px ở desktop, 28px/34px trên điện thoại; tiêu đề social 28px/34px, xuống 24px trên điện thoại. Nội dung bài social là 17px/22px; nút và nhãn rail thường 17px. Tiêu đề đăng nhập 28px; nhãn dock mobile 11px/13px. Không áp một cỡ chữ duy nhất cho mọi màn hình.

Token radius card/stock/input lần lượt là 26/20/16px. Card bài viết dùng 20px, header và rail dùng 26px, nút và ô tìm kiếm dạng pill; dock mobile dùng 38px.

## Theme và cá nhân hóa

[theme.tsx](frontend/src/theme.tsx) và script đầu [index.html](frontend/index.html) mặc định **tối** khi chưa có lựa chọn hợp lệ hoặc không đọc được storage. Cài đặt cung cấp Tối, Sáng và Theo thiết bị; chỉ lựa chọn Theo thiết bị mới theo thay đổi color scheme của hệ điều hành. Nút sun/moon chuyển giữa sáng và tối.

Theme lưu trong localStorage với khóa mxh:theme, đồng bộ giữa các tab cùng origin và cập nhật meta theme-color thành #09121f hoặc #e7eef5. Khi storage bị chặn, lựa chọn mới vẫn dùng được trong lượt truy cập hiện tại.

[AppearanceProvider](frontend/src/appearance.tsx) bao quanh App và hiển thị nền cả ở trang auth. Mặc định là **Thung lũng**, bật chuyển động, tắt tùy chọn giảm chuyển động riêng và độ rõ kính 64%. Có ba nền sẵn: Thung lũng là ảnh tĩnh, Pearl và Ember có ảnh WebP kèm video MP4. Thẻ “Không gian của bạn” ở sidebar cho đổi nền nhanh và dẫn đến /settings#appearance.

Cài đặt cho chọn ảnh JPG/PNG/WebP/AVIF hoặc video MP4/WebM/MOV riêng, dung lượng tối đa 80 MiB. File được giữ trong IndexedDB mxh-appearance, store media; không gửi qua backend. Video riêng được tạo poster WebP trên trình duyệt. Khi chưa đọc được nền riêng, giao diện dùng ảnh Thung lũng dự phòng.

Lựa chọn nền, chuyển động, giảm chuyển động, độ rõ và phiên bản nền riêng lưu dưới mxh:appearance trong localStorage và đồng bộ qua storage event. Slider độ rõ giới hạn 52–90%, cập nhật --glass-opacity. Alpha chế độ sáng được tính theo công thức ở trên, không bằng trực tiếp giá trị slider.

Video tắt tiếng, lặp, phát inline và dừng khi tab bị ẩn, tắt chuyển động hoặc bật giảm chuyển động. Prefers-reduced-motion của hệ điều hành luôn được ưu tiên. Poster/ảnh nền vẫn được dùng khi video lỗi hoặc không phát được. Tùy chọn giảm chuyển động còn rút ngắn animation/transition và bỏ cuộn mượt bằng data-reduced-motion trên root.

## Bố cục và responsive

Desktop có workspace tối đa 1440px, padding trên/ngang/dưới 64/48/48px. Rail rộng 232px, sticky cách đỉnh 24px; phần body chia stream linh hoạt và sidebar gợi ý rộng 288px. Khoảng cách cột là 24px. Header có tìm kiếm, theme và profile ở phía trên stream; feed thêm tiêu đề “Câu chuyện hôm nay” và các liên kết Dành cho bạn/Đang theo dõi.

- Từ 961 đến 1179px: ẩn sidebar gợi ý, body một cột; workspace padding 32px 24px.
- Từ 731 đến 960px: rail thu còn 88px, phần chữ điều hướng được ẩn theo CSS nền, giữ nhãn tiếp cận.
- Tối đa 730px: ẩn rail, workspace dạng block, padding 24px 16px và chừa 116px cộng safe-area ở dưới. Dock nổi cố định cách cạnh 16px, cao tối thiểu 72px; menu Thêm mở phía trên dock. Ô soạn feed thu gọn thành nút và mở textarea có focus khi được kích hoạt.

/messages dùng body một cột rộng và bỏ sidebar gợi ý; /notifications dùng shell thường. Inbox còn có breakpoint riêng ở 58rem và 35rem trong CSS feature. Trang đăng nhập là card kính giữa trang, rộng tối đa 460px, có logo và nút theme; các form auth còn lại giữ vùng câu chuyện và form trong khung kính.

## Điều khiển và khả năng tiếp cận

Nút chung cao tối thiểu 50px; một số điều khiển như nút theme có kích thước riêng. Primary dùng accent và màu chữ tương ứng; secondary dùng glass-field và glass-edge. Icon dùng [icons.tsx](frontend/src/icons.tsx), viewBox 24px, stroke 1.75 và biến thể outline/solid cho trạng thái chọn.

Giữ nhãn tiếng Việt, aria-current/aria-pressed, switch có aria-checked, label form, vùng status/alert, skip link và focus-visible. Viewer ảnh dùng native dialog, hỗ trợ bàn phím và trả focus khi đóng. Màu focus lấy vai trò theme; trạng thái lỗi/disabled không chỉ dựa vào màu.

## Kiểm chứng và cập nhật

[Appearance checks](frontend/checks/appearance.test.mjs) có kiểm font Inter với chữ tiếng Việt, cặp token tương phản, focus, theme persistence/cross-tab/system và responsive. [Liquid Glass checks](frontend/checks/liquid-glass.test.mjs) có kiểm các viewport 320/390/960/1440/1920px, focus ô soạn mobile, anchor cài đặt, nền riêng/persistence, đồng bộ tab, chuyển động/poster và opacity. Chạy các suite khi Vite đang hoạt động và Playwright Chromium đã sẵn sàng:

```sh
npm run test:appearance -w frontend
npm run test:glass -w frontend
```

Các suite dùng API fixture; chỉ ghi đạt khi đã chạy và đọc kết quả. Lượt cập nhật tài liệu này đối chiếu source, không chạy lại browser suite và không chứng nhận mọi route/state đạt WCAG hoặc khớp Figma từng pixel. Khi đổi giao diện, cập nhật tài liệu này, [frontend overview](docs/03-frontend-ui.md), [chi tiết frontend](docs/all/10-frontend-va-giao-dien.md) và mapping liên quan theo CSS/theme/appearance thực tế.
