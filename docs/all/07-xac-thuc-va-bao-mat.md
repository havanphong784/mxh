# 07. Xác thực, phiên và bảo mật

Ngày đối chiếu source: **05/12/2026**. Tài liệu mô tả cơ chế trong repository; chưa đánh giá an ninh production hoặc chạy kiểm thử xâm nhập. [06](06-api-http.md) sở hữu method/path/status/DTO và bảng throttle; [08](08-realtime-va-thong-bao.md) sở hữu Socket.IO; [09](09-nhan-tin-va-media.md) sở hữu xác minh ảnh và cleanup.

## Mật khẩu, đăng ký và OTP

[AuthService](../../backend/src/modules/auth/auth.service.ts) dùng argon2.hash/verify; [UsersAuthService](../../backend/src/modules/users/users-auth.service.ts) là facade đọc credentials và gọi [UsersRepository](../../backend/src/modules/users/users.repository.ts). Source không đặt tham số Argon2 riêng, không nên suy ra cost đã được benchmark từ việc sử dụng thư viện.

Đăng ký chuẩn hóa email và username thành trim/lowercase, kiểm tra trùng; username 3–30 chữ/số/underscore; tên hiển thị 2–80; mật khẩu mới 8–100, có chữ hoa/thường/số, không bắt buộc ký hiệu. Login nhận mật khẩu 6–100 để xác minh dữ liệu hiện có. Các DTO đổi/reset dùng cùng quy tắc strong-password; không tự trim password. Không có endpoint đổi email/username hay social login trong controller hiện tại. Nguồn: [RegisterDto](../../backend/src/modules/auth/dto/register.dto.ts), [LoginDto](../../backend/src/modules/auth/dto/login.dto.ts), [ResetPasswordDto](../../backend/src/modules/auth/dto/reset-password.dto.ts), [ChangePasswordDto](../../backend/src/modules/users/dto/change-password.dto.ts).

Luồng đăng ký:

1. Từ chối email/username đã tồn tại bằng 409 AUTH_EMAIL_CONFLICT/AUTH_USERNAME_CONFLICT; email chưa kích hoạt vẫn dùng AUTH_EMAIL_CONFLICT với thông báo hướng xác thực.
2. Băm password, sinh OTP bằng crypto.randomInt(100000, 999999).toString(), lưu SHA-256 của code, hạn 5 phút. Cận trên của randomInt là loại trừ; không mô tả thuật toán này là sinh đủ mọi số 000000–999999.
3. Tạo user chờ và OTP REGISTER_VERIFY trong transaction. Gửi email sau đó; nếu gửi thất bại thì xóa user vừa tạo và trả 400. SMTP không nằm trong transaction DB.
4. Verify tìm OTP mới nhất theo email/type; claim một lượt thử bằng UPDATE có điều kiện attempts < 5 và expiresAt > CURRENT_TIMESTAMP. Tăng attempts trước khi đối chiếu code; cạnh tranh không được tự ý tăng vượt hạn từ snapshot cũ.
5. Nếu hash đúng, transaction tiêu thụ OTP (delete phải đúng một bản ghi), xác minh email và tạo Session. Tạo access token sau đó; cookie refresh và AuthUser đã xác minh được trả về.

OTP verification DTO chỉ kiểm tra code string độ dài 6, không có regex chữ số; mã do server sinh là số. VerifyOtp không trim code, ResetPassword trim code. Chỉ bản ghi mới nhất được sử dụng; hết lượt trả 403, hết hạn/sai mã trả 400, không có bản ghi trả 404. Repository claim kiểm tra hạn thật dù thông báo “không tìm thấy ... hoặc mã đã hết hạn” ở nhánh find không tự lọc hạn.

Resend OTP chỉ cho user tồn tại, chưa xác minh. Nếu có OTP mới nhất được tạo trong 60 giây thì trả 400 yêu cầu chờ; sau cooldown xóa code cũ, lưu code mới 5 phút. Gửi thất bại xóa code vừa tạo và trả 400. Cooldown là logic nghiệp vụ, khác throttle HTTP 3/phút. Không có cam kết cooldown này là khóa chống cạnh tranh toàn cục.

Quên mật khẩu dùng OTP FORGOT_PASSWORD, cùng 5 phút/5 lượt/60 giây. Với email không tồn tại hoặc tài khoản không hoạt động, trả thông báo chung như khi có email; gửi mail thất bại cũng xóa code mới rồi trả thông báo chung. Nhánh cooldown vẫn có thể trả 400 cho tài khoản có OTP. Không mô tả toàn luồng là tuyệt đối không phân biệt được email tồn tại. Reset tiêu thụ OTP, đổi hash và revoke toàn bộ session của user trong transaction, rồi phát auth.user-sessions.revoked. Reset không tự đăng nhập hay cấp token mới. Nội dung email thực tế là mã OTP; không giả định có URL reset một lần từ tài liệu cũ. Nguồn gửi mail: [MailService](../../backend/src/infrastructure/mail/mail.service.ts).

Đổi mật khẩu đã đăng nhập: kiểm tra password cũ, từ chối mới trùng cũ, băm mới. logoutOtherDevices mặc định true, transaction revoke mọi phiên trừ sessionId hiện tại, rồi phát event có exceptSessionId. false giữ các phiên còn lại. Request phải qua J và phiên hoạt động/đã xác minh. Nguồn: [UsersService.changePassword](../../backend/src/modules/users/users.service.ts), [repository](../../backend/src/modules/users/users.repository.ts).

## Access token và Session

Access JWT chứa sub, email, username, sessionId (thư viện bổ sung iat/exp). Ký JWT_ACCESS_SECRET; hạn lấy JWT_ACCESS_EXPIRES_IN, mặc định 15m. Refresh JWT chứa sub và jti UUID, dùng JWT_REFRESH_SECRET và JWT_REFRESH_EXPIRES_IN mặc định 7d. Session DB lưu SHA-256 refresh token, userId, userAgent/IP và hạn, không lưu token thô. Session.expiresAt được tạo cứng 7 ngày kể từ lúc tạo; cookie maxAge cũng cứng 7 ngày. Đổi JWT_REFRESH_EXPIRES_IN không tự đổi hai hạn này, nên phải xem xét cả ba khi sửa cấu hình.

[AccessSessionService](../../backend/src/modules/auth/access-session.service.ts) kiểm tra chữ ký/hạn JWT và shape sub/email/username/sessionId đều string; sau đó đọc phiên qua Users facade và xác minh:

| Điều kiện                                      | Kết quả từ source         |
| ---------------------------------------------- | ------------------------- |
| JWT hết hạn                                    | 401 AUTH_TOKEN_EXPIRED    |
| JWT sai chữ ký hoặc không giải mã được         | 401 AUTH_UNAUTHORIZED     |
| Payload thiếu trường phiên                     | 401 UnauthorizedException |
| Không có session hoặc session.userId khác sub  | 401 AUTH_SESSION_EXPIRED  |
| isRevoked                                      | 401 AUTH_SESSION_REVOKED  |
| Session hết hạn/giá trị thời gian không hợp lệ | 401 AUTH_SESSION_EXPIRED  |
| User không hoạt động                           | 403 AUTH_ACCOUNT_LOCKED   |
| Email chưa xác minh                            | 403 AUTH_EMAIL_UNVERIFIED |

Vì mỗi HTTP qua JwtAuthGuard đều đọc trạng thái session/user, access token đã phát không tự giữ quyền sau khi DB revoke. OptionalJwtAuthGuard dùng cùng verifier nhưng nuốt lỗi và hạ về khách. Không dùng client giải mã JWT làm bằng chứng quyền. TieredThrottlerGuard có thể dùng JWT hợp lệ chữ ký để chọn bucket user nhưng không kiểm tra session; bucket rate không đồng nghĩa được phép truy cập.

## Cookie refresh và rotation

[AuthController](../../backend/src/modules/auth/auth.controller.ts) đặt cookie refreshToken: signed=true, HttpOnly=true, SameSite=Lax, path=/api/v1/auth, maxAge=604800 giây; Secure chỉ khi NODE_ENV=production. Đọc qua req.unsignCookie, chữ ký sai trả 401. Body login/verify chỉ có message/accessToken/user; body refresh chỉ message/accessToken. Logout clear cookie cùng path, HttpOnly/Secure/SameSite. Cookie không đặt Domain riêng, không có refresh token trong localStorage của client hiện tại.

```mermaid
sequenceDiagram
  participant C as Client
  participant A as AuthService
  participant D as Session DB
  participant W as Gateway
  C->>A: POST /auth/refresh + signed cookie
  A->>A: verify refresh JWT, SHA-256 token
  A->>D: tìm session theo tokenHash
  A->>D: transaction claim isRevoked=false → true, tạo session mới
  D-->>A: sessionId mới
  A->>W: auth.session.revoked(sessionId cũ)
  W-->>C: disconnect socket thuộc session cũ
  A-->>C: accessToken mới + Set-Cookie refresh mới
```

Refresh không cần Bearer. Sau kiểm tra JWT, DB tokenHash, revoke/hạn và user hoạt động, repository dùng UPDATE ... WHERE isRevoked=false trong transaction rồi tạo session mới. Chỉ request thắng claim tạo được phiên; request thua trả 401, không cấp token từ token cũ. Token truy cập mới trỏ sessionId mới. Nhánh refresh kiểm tra isActive trực tiếp; kiểm tra isEmailVerified đầy đủ vẫn nằm trong AccessSessionService cho HTTP bảo vệ/handshake.

Khi gặp refresh token đã revoked, service tính thời gian từ session.updatedAt:

- Trong **20 giây**: trả 401 “Phiên đăng nhập vừa được làm mới...” để tránh revoke nhầm do tab/request đồng thời; không tái cấp session và không trả lại token mới.
- Ngoài 20 giây: revoke toàn bộ phiên của user, phát auth.user-sessions.revoked và trả 403. Đây là phát hiện reuse dựa trên record bị revoked, không phải cây token-family hay lịch sử chuỗi refresh riêng.

Logout băm cookie để revoke record và phát auth.session.revoked; giữ bản ghi audit, không hard-delete session. Không cookie thì thành công. Cookie ký sai bị từ chối trước clear. Refresh mất phản hồi sau commit có thể làm client cần phục hồi bằng token của tab khác hoặc đăng nhập lại; grace period không phải cơ chế replay credentials.

## Client: bộ nhớ, nhiều tab và lỗi mạng

[frontend/api.ts](../../frontend/src/shared/api/client.ts) giữ access token trong biến closure của createClient. [session.ts](../../frontend/src/shared/api/session.ts) chỉ khai báo kiểu User/AuthResult; cơ chế đồng bộ thực sự ở api.ts. [app.tsx](../../frontend/src/app/app.tsx) bootstrap bằng refresh rồi lấy user, quản lý epoch của shell và socket.

Trong một client, mọi refresh đồng thời dùng chung Promise flight. Request auth gặp 401 chỉ tự refresh khi đã gửi initialToken; token đã đổi trong lúc chờ được dùng trực tiếp. Request được replay tối đa một lần; nếu tiếp tục 401, client invalidate phiên. 403 không phải tín hiệu tự refresh chung. Request không có initialToken không tự biến thành đăng nhập ngầm; shell chủ động bootstrap refresh.

Khi trình duyệt hỗ trợ:

| Cơ chế                       | Vai trò                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| BroadcastChannel mxh-auth    | request-token, token, session-changed, session-ended giữa các tab cùng origin; sourceId tránh nhận lại chính mình |
| Chờ peer 50 ms               | hỏi tab khác token dùng được trước khi gọi refresh; bỏ token bằng rejectedToken hoặc exp đã hết                   |
| Web Locks mxh-auth-refresh   | tuần tự hóa refresh giữa tab, timeout chờ 10 giây; bên trong lock hỏi peer lại để tab lạnh không bỏ lỡ broadcast  |
| Timeout HTTP refresh 10 giây | lỗi mạng có giới hạn chờ; 401/403 invalidate, lỗi transport/5xx giữ lỗi cho bên gọi xử lý                         |
| generation + AbortController | login/logout/peer lifecycle hủy request đang chờ và chặn kết quả của phiên cũ quay lại UI                         |

Token broadcast không được lưu lâu dài vào storage. Client chỉ giải mã claim để tránh dùng token exp quá hạn và tránh nhận tài khoản khác; xác minh server mới quyết định tính hợp lệ. Refresh rotation tạo sessionId khác nhưng peer được chấp nhận khi cùng sub. Token gửi tự phát chỉ được nhận nếu tab đã có token; session-changed/session-ended xóa shell cũ để tránh nhận nhầm đăng nhập tài khoản mới. Peer response có requestId dành cho tab đang hỏi. Tất cả mã cùng origin có quyền nghe channel; cơ chế này không phòng mã độc chạy cùng origin.

Thiếu BroadcastChannel hoặc Web Locks có nhánh fallback; nếu thiếu cả hai, concurrent refresh vẫn hữu hạn nhưng tab thua có thể bị 401 và phải đăng nhập lại. Không tuyên bố “mọi trình duyệt nhiều tab luôn refresh đúng một lần”. [README frontend](../../frontend/README.md) và các [check nền tảng](../../frontend/checks/platform.test.ts), [browser auth](../../frontend/checks/auth-browser.mjs) mô tả fixture/lịch sử; lượt biên soạn này không chạy chúng.

[createSocketRecovery](../../frontend/src/shared/realtime/socket.ts) refresh trước khi reconnect sau server disconnect/connect_error nếu socket không active/connected; lỗi mạng backoff 1,2,4,8,16 rồi tối đa 30 giây. Null token không reconnect. Dispose hủy retry. Reconnect dùng auth callback đọc token mới. Chi tiết xác thực/typing tại [08](08-realtime-va-thong-bao.md).

## Authorization và dữ liệu được trả

| Tài nguyên/thao tác                  | Quyền và ranh giới                                                                                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Profile công khai/search/follow list | chỉ user hoạt động/đã xác minh trong các truy vấn public; MyProfile mới trả email và publicId ảnh                                        |
| Chỉnh profile/password               | user hiện tại từ JWT, không lấy userId chủ thể trong body                                                                                |
| Post PUBLIC                          | xem khi tác giả nguồn quyền hoạt động/đã xác minh                                                                                        |
| Post FOLLOWERS                       | tác giả hoặc viewer đang follow tác giả nguồn quyền                                                                                      |
| Post PRIVATE                         | chỉ tác giả nguồn quyền                                                                                                                  |
| Reply                                | canView dùng root làm nguồn visibility và tác giả; thay visibility root đồng bộ reply; không cho reply tự đổi visibility                 |
| Quote/repost                         | chỉ bài có thể chia sẻ công khai; mapper ẩn quote/repost không còn shareable                                                             |
| Sửa/xóa post                         | phải là author; like/bookmark cần quyền xem                                                                                              |
| Conversation                         | membership cho detail/history/send/read/upload signature/typing; direct chỉ hai user hoạt động/đã xác minh, không tự nhắn                |
| Notification                         | danh sách/count scope recipientId; mark-read kiểm tra người nhận, trả 404 khi không thuộc; preview post tính lại quyền tại thời điểm trả |
| Media                                | prefix sở hữu theo user; bảo đảm khác nhau giữa post/profile/message, xem bên dưới                                                       |

Nguồn: [PostsService.canView/canViewMany](../../backend/src/modules/posts/posts.service.ts), [post mapper](../../backend/src/modules/posts/dto/post-response.dto.ts), [UsersService](../../backend/src/modules/users/users.service.ts), [MessagingService](../../backend/src/modules/messaging/messaging.service.ts), [NotificationsService](../../backend/src/modules/notifications/notifications.service.ts). Ngoại lệ có chủ ý: GET post tombstone trả thông tin tối thiểu trước kiểm tra canView; không có content/media. Mapper unavailable cũng lược nội dung khi tác giả không còn khả dụng.

## CORS, throttle và ranh giới tin cậy media

CORS HTTP cho một giá trị CORS_ORIGIN từ validation, credentials=true; methods GET/POST/PUT/PATCH/DELETE/OPTIONS; header allow/expose như [06](06-api-http.md). Socket.IO đọc CORS_ORIGIN ở decorator lúc load class, fallback http://localhost:3000, credentials=true. Cần cùng site phù hợp cookie SameSite=Lax; đặt VITE_API_ORIGIN không tự đổi policy cookie. Không có middleware CSRF-token riêng trong bootstrap; SameSite và CORS là các cấu hình đang có, không phải bằng chứng miễn nhiễm CSRF/XSS.

Throttle mặc định 100/phút; auth write 3–5/phút, refresh 60; read thường 120 và write 20–30 theo từng hàng [06](06-api-http.md). Không có cấu hình distributed throttle storage hoặc proxy trust trong bootstrap được đọc. Cần xác minh topology/IP thực trước khi dựa vào rate limit ở production. Typing có limiter riêng theo socket (30 event/10 giây, start/heartbeat 2 giây), không dùng throttle HTTP.

| Loại ảnh/media        | Kiểm tra thực tế                                                                                                                                                                        | Điều không nên suy ra                                                                           |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Profile avatar/banner | URL HTTPS res.cloudinary.com đúng cloud, đường dẫn image/upload/vN/publicId (hoặc extension), không port/query/hash, publicId đúng mxh/userId/avatars hoặc banners; gửi cặp null để xóa | Không gọi metadata Cloudinary hay kiểm tra upload response signature ở nhánh này                |
| Post                  | prefix mxh/userId/posts/, publicId không trùng trong request, SHA-1 upload response public_id/version + secret; server tự dựng URL; AUDIO dùng resource_type video                      | width/height/duration do client cung cấp; không có xác minh metadata/bytes/format giống message |
| Message               | prefix mxh/userId/messages/, chữ ký, không duplicate, metadata Cloudinary đúng publicId/version/image/upload, bytes/format/kích thước thật; max 5 ảnh × 10 MiB                          | URL Cloudinary là public, quyền API hội thoại không biến URL thành private hoặc mã hóa đầu cuối |

Nguồn: [MediaService](../../backend/src/modules/media/media.service.ts), [MessageMediaService](../../backend/src/modules/messaging/message-media.service.ts). Upload ký folder/timestamp; chữ ký cấp upload và chữ ký phản hồi public_id/version là hai thời điểm khác nhau. Không đưa CLOUDINARY_API_SECRET/JWT secret/COOKIE_SECRET vào VITE_* hoặc tài liệu. Cấu hình yêu cầu ở [env.validation.ts](../../backend/src/config/env.validation.ts); bootstrap kiểm tra COOKIE_SECRET ít nhất 32 ký tự. Lượt này không đọc .env thật và không xác nhận secret đang triển khai.

## Xem trước URL bên ngoài — bổ sung 17/12/2026

Endpoint `GET /api/v1/links/preview` công khai và chịu throttle 120 request/phút theo tracker hiện có. Bộ tải chỉ nhận HTTP(S), cổng 80/443, không có user/password; chặn IP nội bộ/đặc biệt, kiểm tất cả địa chỉ DNS và ghim địa chỉ kết nối. Mọi chuyển hướng kiểm lại đích, tối đa 3 lần trong hạn tổng 6 giây. Chỉ đọc tối đa 1 MiB đến hết head HTML; không chạy JavaScript hay chuyển cookie/token MXH tới website.

Ảnh được browser tải trực tiếp với `no-referrer`, không được backend proxy hoặc xác minh DNS như trang HTML; máy chủ ảnh có thể biết IP người xem. Metadata không chứng minh quyền truy cập trang đích. Nguồn: [bộ tải](../../backend/src/modules/links/link-preview.ts), [component](../../frontend/src/features/links/preview.tsx), [chi tiết ranh giới tin cậy](link-previews.md).

## Kiểm chứng và cách cập nhật

Đã đọc controller/service/repository/guards, DTO, bootstrap, client và các ca trong [auth tests](../../backend/src/modules/auth/auth.service.test.ts), [access-session tests](../../backend/src/modules/auth/access-session.service.test.ts), [controller tests](../../backend/src/modules/auth/auth.controller.test.ts), [privacy tests](../../backend/src/modules/notifications/notifications.privacy.test.ts), [media tests](../../backend/src/modules/media/media.service.test.ts). Việc có test trong source không đồng nghĩa đã chạy lại; xem [báo cáo](verification/api-realtime-review.md).

Khi thay auth: so đồng thời payload JWT, Session persistence, cookie path/options, grace period, transaction claim, sự kiện revoke và recovery nhiều tab; cập nhật [06](06-api-http.md)/[08](08-realtime-va-thong-bao.md) nếu đổi API/event. Khi thay quyền post, cập nhật cả canViewMany, mapper quote/repost và notification REST/socket. Khi đổi media, giữ phân biệt mức xác minh từng loại; không nâng mô tả thành “được bảo vệ” chỉ vì endpoint yêu cầu login. Kiểm tra link và so các test liên quan; chỉ ghi kết quả runtime khi thực sự chạy trong môi trường được cho phép.
