# 02. Hướng dẫn sử dụng MXH

Đối chiếu UI và backend trong source ngày **05/12/2026**, tại HEAD `bddfaf4`. Chạy ứng dụng theo [11](11-cai-dat-va-cau-hinh.md), rồi mở địa chỉ frontend đã cấu hình. Các URL ở đây là trang giao diện; hợp đồng REST nằm tại [06](06-api-http.md). Hướng dẫn được kiểm tra bằng cách đọc source, chưa chạy nghiệm thu giao diện trong lượt plan 1.

## 1. Điều hướng

Thanh điều hướng có Bảng tin, Khám phá, Thông báo, Tin nhắn; khu cá nhân có Đã lưu, Đã thích và Cài đặt. Điện thoại dùng thanh dưới và phần mở rộng. Nút mặt trời/mặt trăng đổi theme, nhớ trên trình duyệt; mặc định theo hệ điều hành.

| Trang                                                                                   | Truy cập và mục đích                                            |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `/explore`, `/search?q=...`                                                             | Khách hoặc thành viên; khám phá/tìm nội dung công khai          |
| `/people`, `/people?q=...`                                                              | Khách hoặc thành viên; gợi ý hoặc tìm thành viên                |
| `/profile/{username}`, `/profile/{username}/followers`, `/profile/{username}/following` | Hồ sơ và danh sách quan hệ công khai khi tài khoản đủ điều kiện |
| `/posts/{id}`                                                                           | Khách hoặc thành viên, nội dung phụ thuộc quyền bài/root        |
| `/`, `/compose`, `/bookmarks`, `/likes`                                                 | Cần đăng nhập; bảng tin, soạn, đã lưu và đã thích của mình      |
| `/settings`, `/notifications`, `/messages`, `/messages/{conversationId}`                | Cần đăng nhập; hồ sơ riêng, thông báo và hộp thư                |
| `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`             | Các form xác thực; người đã có phiên được chuyển về đích hợp lệ |

Mở trang riêng khi chưa có phiên sẽ chuyển tới `/login?next=...`. Đăng nhập/xác minh thành công quay lại đích nội bộ được hỗ trợ; đích bên ngoài, trang xác thực hoặc đường dẫn không hợp lệ sẽ về `/`. Tham số `next` tiếp tục được mang qua các form đăng ký/OTP/khôi phục.

Các liên kết cũ vẫn được chuẩn hóa: `/home` và `/feed` → `/`; `/liked` → `/likes`; `/settings/security` → `/settings`; `/post/{id}` → `/posts/{id}`; `/{username}` → `/profile/{username}` nếu khớp định dạng và chưa trùng route được dành riêng. Dùng các URL chính trong bảng khi chia sẻ hoặc viết tài liệu.

Nguồn: [resolveRoute/safeReturn](../../frontend/src/shared/routing/routes.ts), [App/Shell](../../frontend/src/app/app.tsx), [Auth](../../frontend/src/features/auth/index.tsx), [theme](../../frontend/src/shared/ui/theme.tsx).

## 2. Đăng ký, đăng nhập và khôi phục

### Đăng ký và xác minh email

1. Mở `/register`; nhập “Tên hiển thị”, “Tên người dùng”, “Email”, “Mật khẩu”. Tên hiển thị nhận 2–80 ký tự; username 3–30 chữ cái Latin, chữ số hoặc `_`; email tối đa 255 ký tự. Mật khẩu mới dài 8–100 ký tự, có chữ hoa, chữ thường và chữ số.
2. Bấm “Tạo tài khoản”. Thành công chuyển sang `/verify-otp` mang theo email; bước này chưa đăng nhập. Backend bỏ khoảng trắng ngoài email/username và chuyển hai định danh này về chữ thường.
3. Nhập “Mã xác minh” 6 số trong email, bấm “Xác minh email”. Mã có hạn 5 phút, tối đa 5 lần kiểm tra; xác minh thành công mới tạo phiên và mở trang đích.
4. Nếu chưa nhận thư, kiểm tra đúng email và mục spam. Bấm “Gửi lại mã” khi đủ thời gian chờ; backend có khoảng chờ 60 giây tính từ mã đăng ký mới nhất, ngoài giới hạn tần suất request. Mã cũ được thay thế khi cấp mã mới.
5. Nếu báo email đã đăng ký nhưng chưa kích hoạt, dùng liên kết “Đã có mã xác minh?” ở trang đăng ký để về bước nhập/gửi lại mã. Nếu username/email đã được dùng, sửa thông tin theo lỗi trên form.

### Đăng nhập và đặt lại mật khẩu

`/login` nhận email và mật khẩu; bấm “Đăng nhập”. Tài khoản chưa xác minh hoặc bị vô hiệu hóa bị từ chối. Form login nhận mật khẩu dài 6–100 ký tự để kiểm tra thông tin đã có; mật khẩu mới khi đăng ký/đổi/reset vẫn tuân theo chính sách 8–100 ký tự ở trên.

1. Từ trang đăng nhập, chọn “Quên mật khẩu?”, nhập email tại `/forgot-password`, bấm “Gửi mã đặt lại”.
2. Ứng dụng mở `/reset-password` để nhập email, mã 6 số và “Mật khẩu mới”; bấm “Lưu mật khẩu mới”. Mã reset có hạn 5 phút và tối đa 5 lần kiểm tra, khác loại mã xác minh đăng ký.
3. Thành công quay lại `/login` với thông báo “Mật khẩu đã được cập nhật.”; dùng mật khẩu mới để đăng nhập. Backend thu hồi các phiên cũ sau reset.
4. Nếu mã reset hết hạn hoặc vượt lần thử, quay về `/forgot-password` xin mã mới; màn reset hiện không có nút “Gửi lại mã”. Yêu cầu mã reset cũng có khoảng chờ 60 giây theo mã trước đó.

Việc chuyển sang form reset hoặc nhận phản hồi chung không bảo đảm thư đã gửi hay email có tài khoản. Backend dùng phản hồi chung cho email không tồn tại/tài khoản không hoạt động và cả nhánh gửi thư reset thất bại; xem [giới hạn bảo mật](07-xac-thuc-va-bao-mat.md) trước khi diễn giải phản hồi này.

### Đăng xuất và thay đổi phiên

Chọn “Đăng xuất” ở khu tài khoản hoặc phần “Phiên đăng nhập” trong `/settings`. Nếu request lỗi, UI hiện lỗi và cho thử lại; UI kết thúc phiên khi server xác nhận. App tự làm mới phiên trong giới hạn; nếu không phục hồi được thì đăng nhập lại. Login/logout ở tab khác có thể đổi phiên, bỏ UI/socket cũ và dựng lại giao diện theo danh tính hiện tại.

Văn bản nháp trong `sessionStorage` không được xóa toàn bộ khi logout; khóa nháp tách theo người dùng/ngữ cảnh. Người dùng chung thiết bị cần lưu ý nội dung còn trên tab. Xem mục bản nháp bên dưới và [các sai khác hiện tại](16-gioi-han-va-huong-phat-trien.md).

Nguồn: [Auth UI](../../frontend/src/features/auth/index.tsx), [DTO đăng ký](../../backend/src/modules/auth/dto/register.dto.ts), [AuthService](../../backend/src/modules/auth/auth.service.ts), [logout ở App](../../frontend/src/app/app.tsx), [client hồ sơ](../../frontend/src/features/people/contracts.ts).

## 3. Đọc và tìm bài

| Trang                   | Cách dùng                                            |
| ----------------------- | ---------------------------------------------------- |
| `/`                     | Feed của mình và người đang theo dõi; cuộn tải thêm  |
| `/explore`              | Bài công khai; chọn “Tất cả” hoặc “Có tệp đính kèm”  |
| `/search?q=...`         | Tìm nội dung công khai, từ khóa 2–100 ký tự sau trim |
| `/posts/{id}`           | Bài, tổ tiên và trả lời; mở tiếp nhánh thảo luận     |
| `/profile/{username}`   | Hồ sơ, tab bài viết và câu trả lời                   |
| `/bookmarks` / `/likes` | Danh sách đã lưu / đã thích của mình                 |

Tìm bài bằng ô từ khóa, bấm “Tìm bài”; chọn “Tìm tài khoản” để chuyển từ khóa sang danh mục thành viên. Bộ lọc “Có tệp đính kèm” dùng `mediaOnly=true`, hiện chỉ chọn bài có ảnh/video; bài chỉ có audio không nằm trong bộ lọc này dù vẫn là bài có media.

Cuộn gần cuối kích hoạt tải; “Xem thêm bài viết”, “Xem thêm trả lời” và “Thử lại” hỗ trợ thao tác thủ công. Trang ít hoặc không có phần tử chưa chắc hết danh sách vì có lọc quyền; tiếp tục khi còn nút tải. Bảng tin có thể hiện “Xem bài viết mới” sau tín hiệu realtime; bấm để tải lại phần đầu danh sách.

Mở bài bằng thời gian đăng hoặc liên kết bài. Trang chi tiết tải bài trước đó và các lời trả lời; chọn nhánh để đọc tiếp. Bài bị xóa hoặc mất quyền có thể biến mất, còn dấu bài đã xóa hoặc hiện không khả dụng. Việc từng thấy bài hoặc từng lưu bài không giữ lại quyền xem sau khi tác giả đổi quyền.

Nguồn: [Social/PageRows/SearchForm](../../frontend/src/features/social/index.tsx), [route/model](../../frontend/src/features/social/model.ts), [lọc media tại repository](../../backend/src/modules/posts/posts.repository.ts).

## 4. Đăng và tương tác bài

1. Mở `/compose` từ “Viết bài” hoặc dùng ô soạn bảng tin. Nội dung tối đa 2.000 ký tự; có thể để trống văn bản nếu đã đính kèm media. Form không gửi bài trống hoàn toàn.
2. Chọn “Công khai” / “Người theo dõi” / “Chỉ mình tôi”; bài mới mặc định công khai. Reply kế thừa quyền root của chuỗi, không dùng lựa chọn riêng để mở rộng người xem.
3. Chọn tệp qua nút đính kèm, tối đa 10 tệp/bài. Dùng nút “Bỏ tệp …” nếu muốn loại tệp khỏi bản soạn trước khi gửi.
4. Bấm “Đăng bài”, “Đăng trả lời” hoặc “Đăng trích dẫn” tùy ngữ cảnh. Ứng dụng tải tệp trước, sau đó lưu bài; trong lúc xử lý các thao tác soạn/gửi bị khóa.
5. Thành công hiện liên kết “Xem bài vừa đăng” và xóa nháp tương ứng. Nếu lỗi, giữ văn bản/tệp và thử gửi lại trong cùng màn hình; phần upload thành công được dùng lại. Chưa đổi payload thì request tạo bài dùng lại khóa gửi.

| Loại tệp bài viết | Định dạng frontend hỗ trợ                                             | Giới hạn frontend mỗi tệp |
| ----------------- | --------------------------------------------------------------------- | ------------------------- |
| Ảnh               | JPEG, PNG, WebP, GIF                                                  | 10 MiB                    |
| Video             | MP4, WebM, QuickTime/MOV                                              | 100 MiB                   |
| Audio             | MPEG/MP3, MP4/M4A, WAV, OGG, WebM, AAC theo MIME/đuôi tệp được hỗ trợ | 100 MiB                   |

Tệp rỗng bị từ chối. Những giới hạn này lấy từ `classifyMedia`; không suy ra backend post/profile kiểm metadata cloud giống ảnh chat. Quy trình xác minh backend nằm tại [09](09-nhan-tin-va-media.md).

Nút “Trả lời” đưa đến phần hội thoại; đăng lời trả lời từ form tại đó hoặc trang soạn theo ngữ cảnh. “Trích dẫn” mở bài soạn có nội dung riêng tham chiếu nguồn công khai. “Đăng lại” chia sẻ không thêm nội dung; mỗi người dùng một repost thuần cho cùng bài. Có thể bấm “Bỏ đăng lại” để hủy.

“Thích”/“Bỏ thích” và “Lưu bài”/“Bỏ lưu bài” bật hoặc bỏ tương tác; xem lại tại `/likes` và `/bookmarks`. **Bấm nút có số lượt thích vẫn là thích/bỏ thích.** UI hiện chưa có panel danh sách người đã thích dù backend có `GET /api/v1/posts/:id/likes` và frontend có hàm `readPostLikes`.

Menu bài của mình có “Sửa bài / quyền xem” và “Xóa bài viết”. Sửa nội dung/quyền bài gốc rồi bấm “Lưu thay đổi”; form hiện không thay danh sách media. Với reply, form vẫn hiện bộ chọn quyền nhưng request sửa chỉ gửi nội dung; quyền thực tế tiếp tục theo root. Đổi quyền root tác động mọi reply.

Chọn “Xóa bài viết” mở bước xác nhận; “Giữ bài viết” hủy thao tác, còn nút xóa xác nhận việc xóa. Bài có con có thể giữ dấu bài đã xóa để bảo toàn thread, không còn nội dung cũ; UI không có hoàn tác xóa.

### Chia sẻ liên kết web trong bài viết hoặc tin nhắn

Bổ sung **17/12/2026**. Dán link bắt đầu bằng `http://`, `https://` hoặc `www.` vào ô soạn bài hoặc ô Tin nhắn. Thẻ xem trước tự tải cho link đầu tiên, hiện ảnh/tiêu đề/mô tả khi website cung cấp. Bạn có thể đăng hoặc gửi ngay mà không chờ thẻ. Đổi/xóa link thì thẻ cập nhật; bấm thẻ mở website ở tab mới. Các link còn lại vẫn bấm được trong phần chữ.

Nếu trang chặn truy cập, không có ảnh hoặc tải lỗi, thẻ có thể chỉ hiện tên miền; điều này không làm mất nội dung gửi. Với kết quả lỗi đang cache, thử tải lại MXH và đợi cache backend hết hạn khoảng 1 phút. Metadata không phải tệp upload và không chiếm giới hạn 10 tệp/bài hoặc 5 ảnh/tin. Xem [giới hạn và cách kiểm tra](link-previews.md).

### Bản nháp và lỗi gửi

| Dữ liệu                                                      | Trong màn hình hiện tại          | Sau rời màn hình / reload                                                                              |
| ------------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Văn bản bài/reply/quote                                      | Giữ khi gửi lỗi                  | Phục hồi từ `sessionStorage` nếu trình duyệt cho phép, theo user và bài cha/bài trích dẫn hoặc bài mới |
| Văn bản tin nhắn                                             | Giữ khi gửi lỗi                  | Phục hồi theo user/hội thoại nếu storage còn                                                           |
| Tệp đã chọn, trạng thái upload, kết quả upload, khóa gửi chờ | Giữ để thử lại khi component còn | Không được lưu vào storage; phải chọn lại tệp và kiểm tra lịch sử trước khi gửi lại                    |
| Lựa chọn quyền bài mới                                       | Giữ trong component              | Không nằm trong nháp văn bản; khởi tạo lại là công khai                                                |

Nếu mất phản hồi sau khi máy chủ đã lưu, thử lại ngay cùng nội dung trong màn hình hiện tại. Reload/rời màn hình làm mất khóa gửi chờ; nháp văn bản phục hồi không bảo đảm lần gửi tiếp theo chống trùng với lần trước. Đổi tài khoản bỏ state của tài khoản cũ nhưng không xóa mọi văn bản nháp đã lưu trên tab. Storage bị chặn/đầy có thể khiến nháp không phục hồi.

Nguồn: [Composer](../../frontend/src/features/social/composer.tsx), [createRequest/classifyMedia/editPayload](../../frontend/src/features/social/model.ts), [PostCard](../../frontend/src/features/social/post.tsx), [Thread](../../frontend/src/features/inbox/thread.tsx), [media hook](../../frontend/src/features/inbox/use-message-media.ts).

## 5. Thành viên và cài đặt

1. Mở `/people` để xem “Gợi ý theo dõi”. Nhập tên người dùng/tên hiển thị từ 2–100 ký tự sau khi bỏ khoảng trắng ngoài rồi bấm “Tìm kiếm”; “Xóa tìm kiếm” trở về gợi ý.
2. Mở hồ sơ để xem bio, ảnh, số quan hệ, tab bài viết và câu trả lời. Bấm số người theo dõi/đang theo dõi để mở danh sách tương ứng.
3. Với tài khoản khác, bấm “Theo dõi” hoặc “Bỏ theo dõi”; nếu lỗi, quan hệ chưa được xác nhận thay đổi và UI cho biết lỗi. Không có thao tác tự follow. Khách dùng “Đăng nhập để theo dõi”.
4. Danh sách chính ở `/profile/{username}/followers` và `/profile/{username}/following`; cuộn hoặc bấm “Xem thêm”, dùng “Thử tải lại” khi trang tiếp theo lỗi.

Trong `/settings`, phần “Hồ sơ công khai” cho sửa tên hiển thị 1–50 ký tự, bio tối đa 250, ảnh đại diện/ảnh bìa. Chọn ảnh hợp lệ, dùng “Xóa ảnh đại diện”/“Xóa ảnh bìa” hoặc “Hoàn tác thay đổi” nếu cần; bấm “Lưu hồ sơ” để ghi thay đổi. Upload xong nhưng bước lưu lỗi sẽ giữ tham chiếu ảnh để thử lại trong form hiện tại.

Đăng ký nhận tên 2–80 ký tự, còn cập nhật tên chỉ nhận 1–50; giữ nguyên tên dài đã đăng ký vẫn có thể sửa bio. Ô HTML có thể cho nhập dài hơn giới hạn lưu; lỗi validation khi lưu là căn cứ. Email/username chỉ hiển thị thông tin ở đây.

Phần “Đổi mật khẩu” yêu cầu mật khẩu hiện tại, mật khẩu mới khác cũ và nhập lại khớp. Chính sách mật khẩu mới như đăng ký; “Đăng xuất trên các thiết bị khác” mặc định bật. Thành công xóa các ô mật khẩu; lỗi giữ form để sửa/thử lại.

Nguồn: [People](../../frontend/src/features/people/index.tsx), [Settings](../../frontend/src/features/people/settings.tsx), [profilePatch/passwordProblem](../../frontend/src/features/people/contracts.ts), [UpdateProfileDto](../../backend/src/modules/users/dto/update-profile.dto.ts).

## 6. Thông báo

1. Mở “Thông báo” tại `/notifications`; mục “Hoạt động” liệt kê LIKE, REPLY, REPOST, QUOTE, FOLLOW và trạng thái chưa đọc.
2. Bấm tên người gửi để xem hồ sơ hoặc phần trích nội dung để mở bài khi còn được xem. Mở liên kết bài/hồ sơ không tự đánh dấu thông báo đã đọc.
3. Bấm “Đánh dấu đã đọc” ở từng mục hoặc “Đọc tất cả” ở đầu danh sách. Khi lỗi có thông báo để thao tác lại; số chưa đọc thay đổi sau khi cập nhật thành công.
4. Cuộn hoặc bấm “Tải thêm” để xem tiếp; “Làm mới” ở đầu hộp thư tải lại dữ liệu.

Tương tác với chính mình không tạo thông báo tương ứng. Preview bài mất quyền được che; bản ghi thông báo và unread vẫn có thể còn. Unread thông báo khác unread tin nhắn; “Đọc tất cả” trên màn này chỉ đánh dấu thông báo của mình.

Nguồn: [Notifications UI](../../frontend/src/features/inbox/notifications/index.tsx), [NotificationsService](../../backend/src/modules/notifications/notifications.service.ts), [mapper](../../backend/src/modules/notifications/dto/notification-response.dto.ts).

## 7. Nhắn tin trực tiếp

1. Mở `/messages`, chọn hội thoại đang có. Để bắt đầu, bấm “Soạn tin” (`/messages?new=1`), nhập từ khóa 2–100 ký tự trong “Tìm người nhận”, bấm “Tìm” rồi chọn kết quả.
2. Hoặc bấm “Nhắn tin” từ hồ sơ người khác: `/messages?to={userId}` tự mở/tạo hội thoại. Hai người phải hoạt động và đã xác minh khi mở DIRECT; không nhắn cho chính mình, không yêu cầu đã follow nhau. Mở lại cùng cặp người dùng dùng lại hội thoại.
3. `/messages/{conversationId}` hiện lịch sử; cuộn lên hoặc bấm “Tải tin nhắn cũ hơn”. Nếu đang ở phía trên, dùng “Đến tin nhắn mới nhất” để về cuối. Chỉ thành viên hội thoại được truy cập.
4. Nhập tối đa 2.000 ký tự văn bản và/hoặc dùng “Thêm ảnh”: tối đa 5 ảnh JPEG/PNG/WebP/GIF, 10 MiB mỗi ảnh, tệp không rỗng. Có thể gửi ảnh không caption; chat hiện không nhận video/audio/tệp tùy ý.
5. Bấm “Gửi”; theo dõi tiến độ từng ảnh. Khi lỗi upload, dùng “Thử lại ảnh …” hoặc gửi lại; ảnh đã tải thành công không cần upload lại trong component hiện tại. Có thể bỏ ảnh khi không đang gửi.
6. Lỗi gửi giữ văn bản/ảnh và ID của ý định gửi khi payload không đổi. Bấm “Gửi” lại để gửi cùng ý định; thành công mới xóa văn bản và ảnh chờ.
7. Bấm ảnh đã nhận/gửi để xem lớn; dùng “Ảnh trước”, “Ảnh sau” hoặc phím trái/phải, “Đóng ảnh” hoặc Escape để đóng và trả focus về ảnh mở.

**Khi không rõ tin đã gửi hay chưa:** giữ nguyên văn bản/ảnh và gửi lại trong màn hình hiện tại. Backend trả tin cũ khi cùng sender/`clientMessageId` trong cùng hội thoại, kể cả request sau có body/media khác; UI tạo ID mới khi đổi văn bản chuẩn hóa hoặc thứ tự/danh sách media. Vì vậy sửa payload là một ý định mới và có thể tạo thêm tin. Sau reload/rời hội thoại, ID chờ không được phục hồi; kiểm tra lịch sử trước khi gửi tiếp.

### Đã đọc và đang nhập

UI tự đánh dấu đã đọc khi đã tải được lịch sử, tab đang hiển thị và người dùng ở cuối vùng tin nhắn. Chỉ mở hội thoại trong tab nền hoặc đang xem tin cũ không đủ để UI gửi mốc đọc. Lỗi đánh dấu đọc có nút “Thử lại”; “Làm mới” ở đầu hộp thư tải lại dữ liệu và số đếm. Backend dùng thời điểm server làm mốc đọc, không có dấu xác nhận đối phương đã đọc từng tin.

Văn bản nháp phục hồi trong phiên trình duyệt nếu storage dùng được; rời hội thoại hủy upload đang chạy và bỏ state media. Typing xuất hiện từ thay đổi văn bản, tự ẩn khoảng 4 giây sau tín hiệu cuối; đây không phải dấu đã đọc hay chứng cứ online. Nhiều tab có stream riêng; gửi/xóa văn bản/ẩn tab/rời màn hình dừng typing của stream tương ứng. Không có nhóm chat, sửa/thu hồi tin hoặc mã hóa đầu cuối.

**Ảnh qua URL công khai:** người có link có thể xem không cần login MXH; quyền hội thoại không bảo vệ URL CDN đã chia sẻ.

Nguồn: [MessagesPage](../../frontend/src/features/inbox/messages/index.tsx), [Compose](../../frontend/src/features/inbox/compose.tsx), [Thread](../../frontend/src/features/inbox/thread.tsx), [messageDraft](../../frontend/src/features/inbox/model.ts), [media hook](../../frontend/src/features/inbox/use-message-media.ts), [viewer](../../frontend/src/features/inbox/message-media.tsx), [MessagingService](../../backend/src/modules/messaging/messaging.service.ts).

## 8. Xử lý lỗi

| Hiện tượng                       | Cách xử lý                                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Không nhận OTP đăng ký           | Kiểm tra email/spam, chờ đủ thời gian rồi “Gửi lại mã”; quá lần thử thì lấy mã mới                               |
| Không nhận mã reset / mã hết hạn | Quay về `/forgot-password` yêu cầu lại; form reset không có nút resend, phản hồi chung không xác nhận thư đã gửi |
| Không mở được bài                | Kiểm tra phiên, follow, quyền và trạng thái tác giả/bài                                                          |
| Upload lỗi                       | Kiểm tra định dạng/dung lượng/mạng, thử lại; không sửa chữ ký/metadata                                           |
| Không rõ tin đã gửi chưa         | Giữ nguyên nội dung/ảnh và gửi lại trong màn hình hiện tại; sau reload cần xem lịch sử trước                     |
| Unread chưa đổi ngay             | Dùng “Làm mới”; đọc thông báo bằng nút riêng, đọc tin cần tab hiển thị và ở cuối lịch sử                         |
| Lỗi khởi động phiên              | Thử lại hoặc chuyển xem công khai; kiểm tra backend/proxy                                                        |
| Bị giới hạn tần suất             | Chờ, tránh bấm gửi liên tục                                                                                      |
| Cần báo lỗi                      | Ghi thao tác, thời điểm, request ID nếu có; không đưa password/cookie/token                                      |

Nếu lỗi lặp lại, người vận hành đối chiếu [cấu hình](11-cai-dat-va-cau-hinh.md) và [xử lý sự cố](13-trien-khai-va-van-hanh.md). Hướng dẫn này không xác nhận SMTP/Cloudinary hoặc môi trường triển khai đang hoạt động.

## 9. Nguồn và cập nhật

[Auth UI](../../frontend/src/features/auth/index.tsx), [social](../../frontend/src/features/social/index.tsx), [composer](../../frontend/src/features/social/composer.tsx), [people](../../frontend/src/features/people/index.tsx), [settings](../../frontend/src/features/people/settings.tsx), [messages](../../frontend/src/features/inbox/messages/index.tsx), [notifications](../../frontend/src/features/inbox/notifications/index.tsx), [routes](../../frontend/src/shared/routing/routes.ts).

Khi nhãn/form/route/retry đổi, đối chiếu UI với [API](06-api-http.md), service/DTO và các [tiêu chí nghiệm thu](01-tong-quan-va-yeu-cau.md), rồi sửa bước thao tác, giới hạn và nhánh lỗi tương ứng. Chạy qua luồng trên môi trường test riêng để ghi bằng chứng UI nếu cần; chỉ cập nhật kết quả thực sự đã chạy. Xem [báo cáo thực hiện plan 1](verification/2026-12-05-plan-01-review.md) về kiểm chứng tài liệu ngày 05/12/2026.
