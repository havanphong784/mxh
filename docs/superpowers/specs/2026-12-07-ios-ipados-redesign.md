# MXH — bản mới dùng iOS27Builder

Ngày 07/12/2026. **Hoàn thành 43 màn hình, với điều chỉnh kỹ thuật ghi dưới đây**.

## Kết quả

File Untitled, page 1:11470: **03 · MXH / Redesign · iOS & iPadOS 27**. Hai page cũ 0:1 và 1:1958 giữ ở phía trên. Bản clone tạm đã được bỏ. Không sửa runtime frontend/backend.

43 màn hình: Auth 7, Feed 4, Discovery 5, Posts 6, People 6, Inbox 7, States 8. Desktop 1440px, tablet 960px, mobile 390px và Feed sáng/tối theo fixture. Không phải ma trận mọi màn hình × mọi breakpoint × mọi theme. Thư viện mới có 41 component (19 dẫn xuất từ kit, 22 icon dự án), 267 variable và 27 text style. Ba flow prototype: Desktop, Mobile, Tài khoản; minh họa điều hướng/dialog, không mô phỏng đầy đủ state/API.

## Nguồn và điều chỉnh

Kit thực tế người dùng mở: **iOS 27 Builder - Free iOS 27 UI Kit for Figma, built for AI agents and SwiftUI (Community)**. Không phải file Apple chính thức từng được tìm trong bước chuẩn bị.

Đã đọc 221 variable, 27 text style cùng cây component nguồn. Figma từ chối import các key unpublished. Component được dựng cục bộ từ cấu trúc, màu, radius, padding và thang chữ nguồn, không liên kết cập nhật về library. Mẫu dùng gồm Button, Glass Button, Search Field, Text Field, Segmented Control, Alert, Message Composer, Message Bubble gửi/nhận. Các vùng web được ghép với token và chức năng MXH.

SF Pro được API chấp nhận nhưng render sai metric và thiếu SF Symbols: chữ 34px vẫn có hộp 15px. Dùng Inter với thang chữ kit và SVG dự án. Write API không hỗ trợ native GLASS; bề mặt được giản lược bằng fill, capsule, shadow/nền mờ. Light/Dark tách theo tên trong collection riêng do giới hạn mode; collection cũ giữ nguyên.

Chức năng dựa trên docs/all/10-frontend-va-giao-dien.md và fixture frontend. Icon từ frontend/src/icons.tsx, ảnh đính kèm là nguyên imageSvg trong plan08-fixture.mjs.

## Xác minh

Xuất SVG đủ 43 frame và render bằng rsvg-convert. Đã xem 7 contact sheet cùng ảnh chi tiết Auth, Feed, chat mobile, dark mode, dialog xóa. PNG trực tiếp bị timeout; bằng chứng dùng SVG export thật của Figma rồi rasterize. Đã sửa tràn tin nhắn, nội dung bị tab bar che, tỉ lệ ảnh, icon tim, trường nhập, trạng thái chọn tab và dialog. Kiểm tra auto-layout cuối không có tràn ngang/dọc.

Main page cũ khớp cây trước redesign khi loại cache màu resolve của paint có variable binding; mọi binding và thuộc tính khác giữ nguyên. Page tham chiếu còn 730 node và khớp mọi vị trí root theo bản tổ chức trước. Flow Auth cũ vẫn ở 1:685 và 1:1246. Bản mới không tham chiếu main component cũ.

Manifest: ../verification/2026-12-07-ios-ipados-redesign.json. Ảnh/SVG: ../verification/2026-12-07-ios-ipados-redesign/.

## Cập nhật icon ngày 07/12/2026

Theo yêu cầu thiết kế lại icon, 22 biểu tượng đã được vẽ lại, bổ sung 9 biến thể Filled (tổng 31 main component icon, 9 component set), cập nhật 470 instance dùng chung và 33 mục điều hướng đang chọn. Thư viện icon nằm trong frame **08 · MXH / Icons · iOS** (6:5354) ở bên phải các màn hình. Màu sáng/tối bind theo token hiện có. Các số lượng ở phần kết quả phía trên mô tả lượt redesign trước cập nhật icon.

Xem [báo cáo và ảnh kiểm chứng icon](../verification/2026-12-07-ios-icons-review.md).

## Cập nhật nền ngày 07/12/2026

Thêm hiệu ứng quầng sáng tĩnh nhẹ cho đủ 43 màn hình bằng ba radial gradient Blue/Cyan/Indigo, bind token sáng/tối hiện có. Nền nằm dưới nội dung, co giãn theo màn hình; dark giảm cường độ 20%. Đã xuất và xem lại đủ 43 màn hình, đối chiếu cây trước/sau không có thay đổi hình học hoặc nội dung. Xem [báo cáo và ảnh kiểm chứng nền](../verification/2026-12-07-ios-background-review.md).

Sau phản hồi không hài lòng của người dùng, đã thay quầng màu bằng nền trung tính với một dải sáng trắng rất nhẹ từ trên xuống trên cả 43 màn hình. Bản hiện hành và ảnh mới nằm trong mục refined của báo cáo nền.
