# Plan 02 — Auth: bàn giao Figma

Ngày: 2026-12-07. Trạng thái: 7/7 baseline giao diện đã đối chiếu source/Figma và đọc lại cây layer; các giới hạn tương tác được ghi riêng. Không sửa source runtime hoặc dữ liệu tài khoản thật. File Untitled, session id-60176c2055a6bd605bf1918e4518f34d, page 0:1.

| View                             | Route            | Viewport | Node   |
| -------------------------------- | ---------------- | -------- | ------ |
| Auth / Login / Desktop           | /login           | 1440×900 | 1:685  |
| Auth / Register / Desktop        | /register        | 1440×900 | 1:984  |
| Auth / Verify OTP / Desktop      | /verify-otp      | 1440×900 | 1:1058 |
| Auth / Forgot Password / Desktop | /forgot-password | 1440×900 | 1:1121 |
| Auth / Reset Password / Desktop  | /reset-password  | 1440×900 | 1:1178 |
| Auth / Login / Mobile            | /login           | 390×844  | 1:1246 |
| Auth / Register / Mobile         | /register        | 390×844  | 1:1311 |

Các root nằm tại y=5000, x tăng1600. Nội dung là text/vector/instance chỉnh sửa được, auto-layout; mỗi view có 7–13 shared instances, 37–54 node có variable binding. Read-back xác nhận Noto Sans Regular/SemiBold. Form OTP giữ một input mã sáu số. Các field, button và icon tái sử dụng DS Plan01; màu Light bind về collection gốc. Biến thể logo mobile 1:4982 tái sử dụng logo1:389, mark31×31, chữ25px, gap8, SVG stroke1.420833; hai instance mobile đã swap và export lại.

Bằng chứng chính: [plan-02-result.json](plan-02-result.json), [baseline](plan02-baseline.json), [read-back cuối](plan02-final-readback.json), [node mapping](plan02-node-mapping.json), [đối chiếu desktop](plan02-comparison-desktop.png), [đối chiếu mobile](plan02-comparison-mobile.png). Mỗi view có đường dẫn PNG source/Figma riêng trong result; export cuối Verify đã bao gồm trạng thái resend disabled opacity0.62. Các PNG không rỗng, đúng kích thước viewport.

Register mobile giữ nội dung949.671875px trong root390×844, đủ bốn trường, hint mật khẩu và các liên kết cuối form. [Frontend full page](plan02-register-390-frontend-full.png) và [Figma full content390×950](plan02-full-content/1-1311.png) chứng minh toàn bộ hierarchy còn tồn tại. Để xuất full-content, root được tạm bỏ clip rồi đã trả clipsContent=true; vùng ngoài viewport trong ảnh export có nền trong suốt. Figwright không cung cấp setter scroll/overflowDirection nên chưa cấu hình hoặc kiểm chứng cuộn prototype. Không ép nội dung vào viewport và không tuyên bố luồng cuộn hoạt động.

Component set Auth / Form states / Light 1:2557 có năm excerpt variants: Busy1:2542, Error1:2545, ResendError1:2548, ResendSuccess1:2551 và ResetSuccess1:2554. [Ảnh Figma](plan02-figma/1-2557.png), [fixture copy](plan02-states-baseline.json) và [ops](plan02-state-ops.json) được lưu. Busy/error/reset-success/resend-success có ảnh frontend riêng; ResendError chỉ đối chiếu fallback copy thật trong source. Đây là đoạn trạng thái tái sử dụng, không phải năm màn hình route bổ sung.

Navigation reactions giữa các auth root được lưu ở [prototype ops](plan02-auth-prototype-ops.json). Chúng minh họa điều hướng; không giả lập nhập liệu, validation hay API xác thực. Mobile register/forgot có thể chuyển sang route auth desktop vì phạm vi chỉ có bảy root đã yêu cầu. Parent/Plan08 tiếp nối Login submit desktop1:734/mobile1:1295, Verify submit1:1105 và Explore links1:703,1:1002,1:1076,1:1139,1:1196,1:1264,1:1329 tới feed/discovery thật.

Giới hạn đã ghi annotation và result:

- CSS mobile hiện có lỗi contrast: nền story và title cùng #252A29, description #626B67. Bản Figma giữ chính xác lỗi nguồn theo chỉ đạo; title vẫn có trong hierarchy nhưng không nhìn thấy. Không sửa frontend trong công việc này.
- Noto Sans trên Figma có metrics hơi khác WOFF2 của browser. Một số helper/story dùng line break đo bằng DOM Range để giữ wrap tại baseline; cần kiểm lại reflow khi đổi chiều rộng. Kích thước chữ giữ theo CSS. Wordmark vẫn lệch chiều rộng nhẹ do metrics, mark mobile đã đúng31px.
- Figma Starter chỉ cho một mode mỗi collection. Các collection Light/Dark song song được tái sử dụng; bảy route canonical là baseline Light. Component proof Light/Dark được bind và có prototype CHANGE_TO, nhưng native theme switch toàn bộ route chưa được kiểm chứng.
- Fixture tên/handle dài được kiểm bổ sung trong cả hai theme bằng review proof; mọi tổ hợp state chưa kiểm exhaustive. Trạng thái verified áp dụng cho bảy baseline, hierarchy, shared state excerpt và navigation; không áp dụng API behavior, native mode switching hoặc native prototype scroll.

Kiểm tra tài liệu: git diff --check theo plan và report. Không chạy suite backend hay tạo test runtime cho layer Figma. Parent sẽ nhập result vào manifest tổng; agent này không sửa manifest/index/ledger hoặc commit/push.

Kiểm tra bổ sung trong lượt tiếp nối (07/12/2026): bảy canonical root được đọc lại trực tiếp trên Page 1, đều có đúng tên/kích thước, Noto Sans, text/vector/component edit được, color paint bind variable; không thấy visible solid paint chưa bind hoặc image fill. Các root canonical vẫn ở Light. Prototype reactions được đọc lại ở các entry login/register/forgot/reset/verify.

Thêm `Auth / Register / Review proof / Long inputs` component set `1:9501`, hai variant Light/Dark, mỗi variant 390×950. Đây là review proof ngoài bảy route, không thay đổi baseline canonical: variant Dark bind cặp dark token, Light bind cặp light token; toggle sun/moon có reaction CHANGE_TO. Fixture Playwright xác nhận long Vietnamese display name, username maxLength30, scrollHeight950 và document không tràn ngang390 ở cả hai theme. Figma proof giữ display name dài trong field đơn dòng, clipping ngang giống input nguồn khi blur; không giả lập caret, nhập ngang hay validation.

Evidence từ session auth trước ở page Auth `1:1958` được chép vào file `plan02-imported-auth-page-*` chỉ để provenance, không thay canonical IDs Page 1. Bằng chứng cuộn full-content 390×950 chứng minh đủ nội dung footer; Figwright không expose cấu hình prototype vertical overflow/scroll, nên native cuộn vẫn chưa được xác nhận.
