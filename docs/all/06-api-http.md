# 06. Hợp đồng HTTP API

Ngày đối chiếu source: **05/12/2026**. Đây là mô tả tĩnh của checkout, không phải kết quả gọi API đang chạy. Luồng phiên được giải thích tại [07](07-xac-thuc-va-bao-mat.md), Socket.IO tại [08](08-realtime-va-thong-bao.md), tin nhắn và upload tại [09](09-nhan-tin-va-media.md).

## Quy ước chung

[Bootstrap](../../backend/src/index.ts) đặt prefix /api/v1 cho toàn bộ **54 route**, kể cả health. Request/response dùng JSON; response thành công trả trực tiếp DTO, không có envelope chung. DELETE 204 không có body. POST không có HttpCode trả 201 theo mặc định Nest; điều này áp dụng cả mở lại hội thoại trực tiếp và xin chữ ký ảnh hội thoại.

ValidationPipe bật transform, whitelist và forbidNonWhitelisted: thuộc tính không khai báo bị từ chối 400; query số được chuyển bằng Type(Number) tại DTO. Param id/username chỉ nhận string, không có pipe CUID/UUID. Trường tùy chọn theo IsOptional có thể bỏ qua kiểm tra khi null; quy tắc service vẫn quyết định có chấp nhận nghiệp vụ hay không. Không xem interface TypeScript output là bộ kiểm tra response runtime.

Ký hiệu guard trong bảng: **J** = JwtAuthGuard, cần Authorization: Bearer ACCESS_TOKEN và phiên hợp lệ; **O** = OptionalJwtAuthGuard, token thiếu/sai/hết hiệu lực được xem là khách; **—** = không có guard danh tính. Mọi route vẫn qua TieredThrottlerGuard toàn cục. Cột rate là số request / 60.000 ms, theo cấu hình handler (100 là mặc định). Tracker dùng user.sub nếu có hoặc JWT xác minh được chữ ký, còn lại dùng IP; tracker không thay cho kiểm tra phiên của J/O. Nguồn: [AppModule](../../backend/src/app/app.module.ts), [throttle guard](../../backend/src/common/guards/tiered-throttler.guard.ts), [J](../../backend/src/modules/auth/guards/jwt-auth.guard.ts), [O](../../backend/src/modules/auth/guards/optional-jwt-auth.guard.ts).

Mọi request có x-request-id (dùng giá trị header không rỗng hoặc UUID sinh mới), response công bố header này. CORS bật credentials cho CORS_ORIGIN; allowed headers gồm Content-Type, Authorization, x-request-id, Idempotency-Key; exposed header là x-request-id. Cookie refresh cần credentials: include khi gọi từ trình duyệt.

## Kiểm kê route

Tên input/output dưới đây được định nghĩa đầy đủ ở các mục DTO sau bảng. Dấu — ở input nghĩa là không có DTO body/query; vẫn có path param nếu đường dẫn chứa :id/:username.

### Hệ thống và xác thực

Nguồn: [AppController](../../backend/src/app/app.controller.ts), [AppService](../../backend/src/app/app.service.ts), [AuthController](../../backend/src/modules/auth/auth.controller.ts), [AuthService](../../backend/src/modules/auth/auth.service.ts).

| Method | Path chính xác               | Status thành công | Guard | Rate | Input → output                      |
| ------ | ---------------------------- | ----------------- | ----- | ---- | ----------------------------------- |
| GET    | /api/v1/health               | 200               | —     | 100  | — → Health                          |
| GET    | /api/v1/auth/me              | 200               | J     | 100  | — → AuthUser                        |
| POST   | /api/v1/auth/register        | 201               | —     | 5    | Register → RegisterResult           |
| POST   | /api/v1/auth/verify-otp      | 200               | —     | 3    | VerifyOtp → AuthResult + cookie     |
| POST   | /api/v1/auth/resend-otp      | 200               | —     | 3    | Email → RegisterResult              |
| POST   | /api/v1/auth/login           | 200               | —     | 5    | Login → AuthResult + cookie         |
| POST   | /api/v1/auth/logout          | 200               | —     | 100  | cookie → MessageResult; xóa cookie  |
| POST   | /api/v1/auth/refresh         | 200               | —     | 60   | cookie → RefreshResult + cookie mới |
| POST   | /api/v1/auth/forgot-password | 200               | —     | 3    | Email → MessageResult               |
| POST   | /api/v1/auth/reset-password  | 200               | —     | 5    | ResetPassword → MessageResult       |

Logout/refresh đọc cookie đã ký, không nhận refreshToken trong JSON. Logout không có cookie vẫn thành công; cookie có chữ ký sai trả 401. Refresh thiếu cookie trả 401.

### Hồ sơ và quan hệ theo dõi

Nguồn: [UsersController](../../backend/src/modules/users/http/users.controller.ts), [UsersService](../../backend/src/modules/users/users.service.ts), [UsersRepository](../../backend/src/modules/users/users.repository.ts).

| Method | Path chính xác                    | Status thành công | Guard | Rate | Input → output                        |
| ------ | --------------------------------- | ----------------- | ----- | ---- | ------------------------------------- |
| GET    | /api/v1/users/me                  | 200               | J     | 100  | — → MyProfile                         |
| GET    | /api/v1/users/search              | 200               | —     | 30   | Search → ItemsPage(UserSummary)       |
| GET    | /api/v1/users/suggestions         | 200               | O     | 100  | — → {items: UserSummary[]} (tối đa 6) |
| GET    | /api/v1/users/:username           | 200               | O     | 100  | — → PublicProfile                     |
| POST   | /api/v1/users/:id/follow          | 200               | J     | 25   | — → MessageResult                     |
| DELETE | /api/v1/users/:id/follow          | 204               | J     | 25   | — → không body                        |
| GET    | /api/v1/users/:username/followers | 200               | —     | 120  | FollowPageQuery → FollowPage          |
| GET    | /api/v1/users/:username/following | 200               | —     | 120  | FollowPageQuery → FollowPage          |
| GET    | /api/v1/users/:username/posts     | 200               | O     | 120  | CursorQuery → ItemsPage(Post)         |
| GET    | /api/v1/users/:username/replies   | 200               | O     | 120  | CursorQuery → ItemsPage(Post)         |
| PATCH  | /api/v1/users/me                  | 200               | J     | 20   | UpdateProfile → MyProfile             |
| POST   | /api/v1/users/change-password     | 200               | J     | 5    | ChangePassword → MessageResult        |

Search không có O: token gửi kèm không tạo viewer cho handler. Hồ sơ công khai không trả email/publicId media. Follow cần hai tài khoản hoạt động, không tự follow, trùng follow trả 400; unfollow khi chưa follow cũng trả 400. Username không tự đổi qua PATCH me. Quyền đọc bài vẫn được lọc theo viewer.

### Bài viết và tương tác

Nguồn: [PostsController](../../backend/src/modules/posts/posts.controller.ts), [PostsService](../../backend/src/modules/posts/posts.service.ts), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts).

| Method | Path chính xác              | Status thành công | Guard | Rate | Input → output                               |
| ------ | --------------------------- | ----------------- | ----- | ---- | -------------------------------------------- |
| POST   | /api/v1/posts               | 201               | J     | 25   | CreatePost → Post                            |
| GET    | /api/v1/posts/feed          | 200               | J     | 120  | CursorQuery → ItemsPage(Post)                |
| GET    | /api/v1/posts/explore       | 200               | O     | 120  | ExploreQuery → ItemsPage(Post)               |
| GET    | /api/v1/posts/search        | 200               | O     | 60   | Search → ItemsPage(Post)                     |
| GET    | /api/v1/posts/bookmarks     | 200               | J     | 120  | CursorQuery → ItemsPage(Post)                |
| GET    | /api/v1/posts/liked         | 200               | J     | 120  | CursorQuery → ItemsPage(Post)                |
| GET    | /api/v1/posts/:id           | 200               | O     | 120  | — → Post                                     |
| PATCH  | /api/v1/posts/:id           | 200               | J     | 25   | UpdatePost → Post                            |
| DELETE | /api/v1/posts/:id           | 204               | J     | 25   | — → không body                               |
| GET    | /api/v1/posts/:id/replies   | 200               | O     | 120  | CursorQuery → ItemsPage(Post)                |
| GET    | /api/v1/posts/:id/ancestors | 200               | O     | 120  | — → {ancestors: Post[]}                      |
| POST   | /api/v1/posts/:id/repost    | 200               | J     | 25   | — → {reposted: boolean, repostCount: number} |
| DELETE | /api/v1/posts/:id/repost    | 204               | J     | 25   | — → không body                               |
| POST   | /api/v1/posts/:id/like      | 200               | J     | 30   | — → {liked: boolean, likeCount: number}      |
| DELETE | /api/v1/posts/:id/like      | 204               | J     | 30   | — → không body                               |
| GET    | /api/v1/posts/:id/likes     | 200               | O     | 120  | OffsetQuery → PostLikesPage                  |
| POST   | /api/v1/posts/:id/bookmark  | 200               | J     | 30   | — → {bookmarked: boolean}                    |
| DELETE | /api/v1/posts/:id/bookmark  | 204               | J     | 30   | — → không body                               |

Service yêu cầu nội dung trim không rỗng hoặc media; reply kế thừa visibility từ root; chỉ chủ sở hữu sửa/xóa, không đổi visibility trực tiếp trên reply. Quote/repost chỉ nhận bài PUBLIC còn xem được công khai. Like/bookmark kiểm tra quyền xem. GET chi tiết tombstone có thể trả 200 với isDeleted, không mặc định coi mọi bài xóa là 404. Ancestors có giới hạn truy vấn mặc định 20. Xem ma trận quyền trong [07](07-xac-thuc-va-bao-mat.md).

### Hội thoại, thông báo và media

Nguồn: [MessagingController](../../backend/src/modules/messaging/messaging.controller.ts), [NotificationsController](../../backend/src/modules/notifications/notifications.controller.ts), [MediaController](../../backend/src/modules/media/http/media.controller.ts).

| Method | Path chính xác                                   | Status thành công | Guard | Rate | Input → output                                                   |
| ------ | ------------------------------------------------ | ----------------- | ----- | ---- | ---------------------------------------------------------------- |
| GET    | /api/v1/conversations                            | 200               | J     | 120  | CursorQuery → DataPage(Conversation)                             |
| GET    | /api/v1/conversations/unread-count               | 200               | J     | 120  | — → {count: number}                                              |
| POST   | /api/v1/conversations/direct                     | 201               | J     | 20   | Direct → Conversation                                            |
| GET    | /api/v1/conversations/:id/messages               | 200               | J     | 120  | CursorQuery → DataPage(Message)                                  |
| GET    | /api/v1/conversations/:id                        | 200               | J     | 120  | — → Conversation                                                 |
| POST   | /api/v1/conversations/:id/messages               | 201               | J     | 30   | SendMessage → Message                                            |
| POST   | /api/v1/conversations/:id/read                   | 200               | J     | 60   | — → {success: true, conversationId: string, unreadCount: number} |
| POST   | /api/v1/conversations/:id/media/upload-signature | 201               | J     | 25   | — → UploadSignature                                              |
| GET    | /api/v1/notifications                            | 200               | J     | 120  | CursorQuery → DataPage(Notification)                             |
| GET    | /api/v1/notifications/unread-count               | 200               | J     | 120  | — → {count: number}                                              |
| PATCH  | /api/v1/notifications/:id/read                   | 200               | J     | 30   | — → {success: boolean, id: string}                               |
| POST   | /api/v1/notifications/read-all                   | 200               | J     | 20   | — → {success: boolean, count: number}                            |
| GET    | /api/v1/media/upload-signature                   | 200               | J     | 25   | UploadQuery → UploadSignature                                    |

POST direct tạo hoặc trả lại cùng hội thoại cho cặp user nhưng đều 201. Gửi lại clientMessageId đã tồn tại cũng trả Message với 201. Chữ ký ảnh hội thoại chỉ được cấp sau kiểm tra membership. API chữ ký chung không nhận folder=messages. Không có route HTTP sửa/xóa message, tạo nhóm, xóa hội thoại hoặc danh sách phiên trong các controller hiện tại.

### Xem trước liên kết web

Cập nhật **17/12/2026**. Nguồn: [LinksController và query DTO](../../backend/src/modules/links/links.controller.ts), [LinksService](../../backend/src/modules/links/links.service.ts), [bộ tải/parser](../../backend/src/modules/links/link-preview.ts).

| Method | Path chính xác        | Status thành công | Guard | Rate | Input → output                                      |
| ------ | --------------------- | ----------------- | ----- | ---- | --------------------------------------------------- |
| GET    | /api/v1/links/preview | 200               | —     | 120  | LinkPreviewQuery → {preview: LinkPreview hoặc null} |

`LinkPreviewQuery.url` bắt buộc là string tối đa 2.048 ký tự, URL HTTP(S) đầy đủ; frontend đổi `www.` thành HTTPS. Query thiếu/sai kiểu/quá dài hoặc thuộc tính không khai báo trả 400. URL bị chính sách mạng từ chối, lỗi tải/parse, timeout hoặc hết suất tải đồng thời trả 200 với `preview=null`; throttle trả 429. Endpoint công khai phục vụ cả khách đọc bài công khai, không cấp quyền truy cập bài/tin.

`LinkPreview` gồm `url`, `title`, `description`, `image`, `siteName`; `description`/`image` nullable. `url` là đích sau chuyển hướng, bỏ fragment. Frontend giữ URL gốc để mở thẻ. Không thêm trường metadata vào response Post/Message hoặc payload Socket.IO. Ví dụ gọi, cache và giới hạn tại [chuyên đề liên kết web](link-previews.md).

## Input DTO

Tên trong bảng route là tên rút gọn cho các class sau. Bắt buộc trừ khi ghi “tùy chọn”.

| Input             | Thuộc tính và kiểm tra                                                                                                                                                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register          | email: trim/lowercase, email hợp lệ, tối đa 255; username: trim/lowercase, 3–30, chữ/số/underscore; displayName: trim, 2–80; password: string tối đa 100, ít nhất 8 có chữ hoa/chữ thường/số, không bắt buộc ký hiệu                                     |
| Login             | email như Register; password: string 6–100, không rỗng (không áp dụng strong-password mới ở bước đăng nhập)                                                                                                                                              |
| Email             | email trim/lowercase, email hợp lệ, không rỗng, tối đa 255; dùng cho ResendOtpDto/ForgotPasswordDto                                                                                                                                                      |
| VerifyOtp         | email trim/lowercase, email hợp lệ, không rỗng; code string đúng độ dài 6 (DTO không có regex chỉ chữ số và không trim code)                                                                                                                             |
| ResetPassword     | email như Email; code trim, không rỗng, Length(6,6), không có regex chữ số; newPassword như quy tắc password Register                                                                                                                                    |
| UpdateProfile     | displayName tùy chọn trim, 1–50; bio tùy chọn trim, tối đa 250 hoặc null; avatarUrl/bannerUrl tùy chọn URL hoặc null; avatarPublicId/bannerPublicId tùy chọn string hoặc null. Service cần cặp URL/publicId tương ứng hợp lệ; gửi cả hai null để xóa ảnh |
| ChangePassword    | oldPassword string không rỗng; newPassword strong-password như trên; logoutOtherDevices boolean tùy chọn, mặc định service true                                                                                                                          |
| CreatePost        | content string tùy chọn ≤2.000; visibility PUBLIC/FOLLOWERS/PRIVATE mặc định PUBLIC; media tùy chọn tối đa 10 PostMediaInput; parentId/quotedPostId string tùy chọn. Service kiểm tra content/media và quyền tham chiếu                                  |
| PostMediaInput    | publicId/version/signature string không rỗng; type IMAGE/VIDEO/AUDIO; order integer ≥0; width/height integer tùy chọn; duration number tùy chọn. version của post là string, khác ảnh message                                                            |
| UpdatePost        | content string tùy chọn ≤2.000; visibility tùy chọn PUBLIC/FOLLOWERS/PRIVATE; không có media/parent/quote trong DTO sửa                                                                                                                                  |
| Direct            | targetUserId string không rỗng                                                                                                                                                                                                                           |
| SendMessage       | body string tùy chọn ≤2.000; media tùy chọn mảng tối đa 5 MessageMediaInput; clientMessageId string không rỗng ≤128. Service trim body và yêu cầu text hoặc ảnh                                                                                          |
| MessageMediaInput | publicId string không rỗng ≤512; version integer ≥1; signature string ≤128 (DTO không có IsNotEmpty, verifier vẫn đối chiếu chữ ký)                                                                                                                      |
| UploadQuery       | folder bắt buộc avatars/banners/posts; mediaType image/video/audio tùy chọn, mặc định image; video và audio cùng dùng resourceType=video                                                                                                                 |

Nguồn DTO: [auth](../../backend/src/modules/auth/dto/register.dto.ts), [login](../../backend/src/modules/auth/dto/login.dto.ts), [verify OTP](../../backend/src/modules/auth/dto/verify-otp.dto.ts), [reset](../../backend/src/modules/auth/dto/reset-password.dto.ts), [resend](../../backend/src/modules/auth/dto/resend-otp.dto.ts), [forgot](../../backend/src/modules/auth/dto/forgot-password.dto.ts), [profile](../../backend/src/modules/users/dto/update-profile.dto.ts), [password](../../backend/src/modules/users/dto/change-password.dto.ts), [create post](../../backend/src/modules/posts/dto/create-post.dto.ts), [update post](../../backend/src/modules/posts/dto/update-post.dto.ts), [direct](../../backend/src/modules/messaging/dto/create-direct-conversation.dto.ts), [send](../../backend/src/modules/messaging/dto/send-message.dto.ts), [ảnh message](../../backend/src/modules/messaging/dto/message-media.dto.ts), [upload](../../backend/src/modules/media/dto/upload-signature-query.dto.ts).

## Phân trang và tìm kiếm

| Query/response                | Hợp đồng và thứ tự                                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| CursorQuery                   | cursor string tùy chọn; limit integer 1–50 mặc định 20 tại DTO. Dùng posts, notifications, conversations, messages                           |
| ExploreQuery                  | CursorQuery + mediaOnly tùy chọn, chỉ chuỗi true/false; chỉ chuỗi true bật lọc media                                                         |
| Search                        | kế thừa ExploreQuery + q bắt buộc trim 2–100. Users search cũng chấp nhận mediaOnly do kế thừa nhưng service users không dùng thuộc tính này |
| FollowPageQuery / OffsetQuery | page integer ≥1 mặc định 1, limit 1–50 mặc định 20, cursor string tùy chọn; cursor hợp lệ được ưu tiên hơn page                              |
| ItemsPage(T)                  | {items: T[], nextCursor: string hoặc null}; không có hasMore                                                                                 |
| DataPage(T)                   | {data: T[], nextCursor: string hoặc null, hasMore: boolean}                                                                                  |
| FollowPage                    | ItemsPage(UserSummary) + meta {total,page,limit,totalPages}; nhánh cursor trả meta.page=1                                                    |
| PostLikesPage                 | items là user kèm likedAt; nextCursor; pagination {page,limit,total,totalPages} chỉ có ở nhánh offset, nhánh cursor bỏ pagination            |

Nguồn: [cursor chung](../../backend/src/common/dto/cursor-page.dto.ts), [query posts](../../backend/src/common/dto/cursor-pagination.dto.ts), [explore](../../backend/src/common/dto/explore-query.dto.ts), [search](../../backend/src/common/dto/search-query.dto.ts), [follow](../../backend/src/modules/users/dto/follow-pagination.dto.ts), [offset](../../backend/src/modules/posts/dto/offset-pagination.dto.ts), [query messaging](../../backend/src/modules/messaging/dto/conversation-pagination.dto.ts), [query notification](../../backend/src/modules/notifications/dto/notification-pagination.dto.ts).

Post thông thường: base64url JSON {createdAt,id}; bookmarks/liked: base64url {createdAt,postId} theo thời gian đánh dấu; likes: base64url {createdAt,userId}; follower/following: base64url {createdAt,id} với id là đối tác follow. Users search dùng username thô làm cursor và sắp username tăng dần. Conversation: base64 JSON {updatedAt,id}, mới cập nhật trước; message/notification: base64 {createdAt,id}. Message query lấy bản mới trước nhưng đảo mỗi trang thành cũ → mới; cursor tiếp theo trỏ message đầu trang trả về. Cursor decode sai ở các service được bỏ qua (về trang đầu hoặc nhánh offset), không phải 400 validation. Limit sai kiểu/ngoài miền vẫn 400 qua DTO. Hãy chuyển nguyên nextCursor và URL-encode; không dùng chung cursor giữa endpoint.

Feed/replies có thể lọc quyền sau khi lấy ứng viên; trang ít hơn limit hoặc rỗng vẫn có nextCursor. Không kết luận hết trang chỉ từ items.length. DTO message đặt limit=20 nên HTTP mặc định 20 dù service fallback nội bộ là 30 nếu gọi thiếu giá trị. Không có tổng số trên các DataPage. Nguồn thực thi: [posts](../../backend/src/modules/posts/posts.service.ts), [users](../../backend/src/modules/users/users.service.ts), [messaging](../../backend/src/modules/messaging/messaging.service.ts), [notifications](../../backend/src/modules/notifications/notifications.service.ts).

## Output DTO

Thời gian được serialize qua Date/Temporal thành chuỗi thời gian; ví dụ dưới dùng ISO UTC. null biểu thị không có giá trị; các trường optional có thể vắng mặt.

| Output                       | Trường trả về                                                                                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Health                       | status: "ok", message: "Backend with NestJS & Fastify is running!", timestamp                                                                                                                                                                    |
| MessageResult                | message: string                                                                                                                                                                                                                                  |
| RegisterResult               | message: string, email: string                                                                                                                                                                                                                   |
| AuthResult                   | message, accessToken, user: AuthUser; refreshToken chỉ trong cookie, không trong JSON                                                                                                                                                            |
| RefreshResult                | message, accessToken; cookie mới                                                                                                                                                                                                                 |
| AuthUser                     | id,email,username,displayName,avatarUrl/bannerUrl/bio nullable,isEmailVerified,createdAt                                                                                                                                                         |
| UserSummary                  | id,username,displayName,avatarUrl nullable,bio optional nullable                                                                                                                                                                                 |
| MyProfile                    | id,email,username,displayName,bio,avatarUrl,avatarPublicId,bannerUrl,bannerPublicId,followersCount,followingCount,isEmailVerified,createdAt; các ảnh/bio nullable                                                                                |
| PublicProfile                | id,username,displayName,bio,avatarUrl,bannerUrl,followersCount,followingCount,isFollowing,createdAt; không email/publicId                                                                                                                        |
| Post (active)                | id,content nullable,visibility,parentId/rootId/repostOfId/quotedPostId nullable,repostOf Post hoặc null,quotedPost hoặc null,isQuotedPostDeleted,isDeleted=false,editedAt nullable,createdAt,author,media,counters,interactions; parent optional |
| Post author                  | id,username,displayName,avatarUrl nullable,bio optional nullable                                                                                                                                                                                 |
| Post media                   | id,publicId,url,type IMAGE/VIDEO/AUDIO,width/height/duration nullable,order                                                                                                                                                                      |
| Post counters / interactions | counters: likeCount,replyCount,repostCount,quoteCount,bookmarkCount; interactions: isLiked,isReposted,isBookmarked                                                                                                                               |
| Post quote/parent            | quote: id,content,createdAt,author nullable,media; parent: id,content nullable,isDeleted,authorId,createdAt                                                                                                                                      |
| Post tombstone/unavailable   | deleted: id,isDeleted=true,createdAt,replyCount optional; unavailable: id,isUnavailable=true,createdAt,replyCount optional,parentId/rootId optional. Không đòi content/author/media ở hai nhánh này                                              |
| Conversation                 | id,type="DIRECT",participant: MessagingUser,lastMessage: Message hoặc null,unreadCount,updatedAt; participant là người kia                                                                                                                       |
| MessagingUser                | id,username,displayName,avatarUrl nullable,bio nullable                                                                                                                                                                                          |
| Message                      | id,conversationId,senderId,clientMessageId,type TEXT/IMAGE,media: MessageMedia[],body nullable,createdAt,editedAt nullable,deletedAt nullable                                                                                                    |
| MessageMedia                 | id,publicId,url,width,height,format,bytes,order; không trả upload signature/version riêng                                                                                                                                                        |
| Notification                 | id,type LIKE/REPLY/REPOST/QUOTE/FOLLOW,isRead,createdAt,actor nullable,post nullable; actor: id,username,displayName,avatarUrl; post: id,content nullable được cắt 100 ký tự                                                                     |
| UploadSignature              | signature,timestamp (giây Unix),apiKey,cloudName,folder,resourceType; TypeScript cho phép apiKey/cloudName undefined, cấu hình startup yêu cầu chúng                                                                                             |

Nguồn mapper/interface: [auth response](../../backend/src/modules/auth/dto/auth-response.dto.ts), [user response](../../backend/src/modules/users/dto/user-response.dto.ts), [post response](../../backend/src/modules/posts/dto/post-response.dto.ts), [messaging response](../../backend/src/modules/messaging/dto/messaging-response.dto.ts), [notification response](../../backend/src/modules/notifications/dto/notification-response.dto.ts), [media service](../../backend/src/modules/media/media.service.ts). Message đã deleted trả body=null, media=[]; hiện chưa có endpoint xóa message.

## Lỗi, idempotency và ví dụ tích hợp

[AllExceptionsFilter](../../backend/src/common/filters/all-exceptions.filter.ts) trả envelope thống nhất. Đây là ví dụ minh họa validation, không phải bản ghi chạy thật:

```json
{
  "success": false,
  "statusCode": 400,
  "code": "VALIDATION_FAILED",
  "message": "Dữ liệu không hợp lệ",
  "errors": ["limit must not be greater than 50"],
  "requestId": "doc-example-01",
  "path": "/api/v1/posts/explore?limit=51",
  "timestamp": "2026-12-05T00:00:00.000Z"
}
```

Mảng message từ ValidationPipe đổi thành message chung và errors; lỗi nghiệp vụ thường errors=null. DomainException giữ code riêng. Map mặc định: 400 VALIDATION_FAILED; 401 AUTH_UNAUTHORIZED; 403 POST_FORBIDDEN_ACTION nếu path bắt đầu /api/v1/posts/, còn lại FORBIDDEN_ACTION; 404 USER_NOT_FOUND nếu path bắt đầu /api/v1/users/, còn lại POST_NOT_FOUND; 429 RATE_LIMIT_EXCEEDED; status khác INTERNAL_SERVER_ERROR. Vì vậy 404 auth/notification/conversation có thể mang POST_NOT_FOUND; ConflictException 409 không cung cấp code có thể mang INTERNAL_SERVER_ERROR dù status vẫn 409. Client cần dùng cả HTTP status và code, không suy ra miền từ code chung. Error không phải HttpException được log server và trả 500 với thông điệp tổng quát.

Các nhánh lỗi nghiệp vụ chính:

| Nhóm           | Ví dụ status/code                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Auth           | đăng nhập sai: 401 AUTH_INVALID_CREDENTIALS; email/username trùng: 409 AUTH_EMAIL_CONFLICT/AUTH_USERNAME_CONFLICT; khóa/chưa xác minh: 403 AUTH_ACCOUNT_LOCKED/AUTH_EMAIL_UNVERIFIED |
| Access session | 401 AUTH_TOKEN_EXPIRED, AUTH_SESSION_EXPIRED, AUTH_SESSION_REVOKED hoặc AUTH_UNAUTHORIZED; khóa/chưa xác minh sau đăng nhập vẫn 403                                                  |
| OTP/password   | mã sai/hết hạn/cooldown: 400; hết lượt/đã tiêu thụ: 403; thiếu bản ghi: 404; mật khẩu cũ sai hoặc mới trùng cũ: 400                                                                  |
| Post           | thiếu/rỗng/media đã dùng: 400; không tồn tại: 404; không xem/sửa/share được: 403; chữ ký media sai: 400 MEDIA_INVALID_SIGNATURE                                                      |
| Follow/profile | tự follow, follow trùng, unfollow khi chưa follow, ảnh hồ sơ không hợp lệ: 400; target không hoạt động/không tồn tại: 404                                                            |
| Messaging      | tự nhắn, tin rỗng, ảnh lỗi/đã đặt lịch xóa: 400; ngoài membership: 403 (chi tiết hội thoại/chữ ký: 404); clientMessageId khác hội thoại hoặc cạnh tranh không giải quyết được: 409   |
| Notification   | id không tồn tại hoặc không phải người nhận: 404                                                                                                                                     |

Danh mục code cuối cùng: [DomainException](../../backend/src/common/exceptions/domain.exception.ts). Tên trong ERROR_CODES không đồng nghĩa mọi service đều dùng tên đó.

Idempotency-Key tùy chọn cho POST/PUT/PATCH/DELETE: trim, tối đa 128; chỉ cache khi request đã có user.sub/id, không cache credentials của request anonymous. Key scoped theo user; fingerprint gồm method, URL và body JSON có key object sắp xếp. Cùng key khác fingerprint → 409 IDEMPOTENCY_KEY_REUSED; đang xử lý → 409 IDEMPOTENT_OPERATION_IN_PROGRESS; hoàn tất → phát lại status/body và x-idempotent-replay: true. Lỗi handler xóa cache; TTL mặc định 300.000 ms, lưu Map trong process, dọn mỗi 60 giây, không bảo đảm qua restart/nhiều instance. Header replay không nằm trong exposedHeaders CORS hiện tại. Gửi message còn có clientMessageId bền vững riêng; xem [09](09-nhan-tin-va-media.md). Nguồn: [interceptor](../../backend/src/common/idempotency/idempotency.interceptor.ts), [cache](../../backend/src/common/idempotency/idempotency.service.ts).

Ví dụ đăng nhập với dữ liệu giả, sau đó lấy trang đầu; accessToken chỉ giữ trong bộ nhớ, cookie do trình duyệt quản lý:

```js
const response = await fetch("/api/v1/auth/login", {
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "reader@example.test", password: "Example123" }),
});
const login = await response.json();
if (!response.ok) throw new Error(login.message);
const pageResponse = await fetch("/api/v1/posts/feed?limit=20", {
  credentials: "include",
  headers: { Authorization: "Bearer " + login.accessToken },
});
const page = await pageResponse.json();
const nextPath = page.nextCursor
  ? "/api/v1/posts/feed?limit=20&cursor=" + encodeURIComponent(page.nextCursor)
  : null;
```

Ví dụ gửi text với HTTP body (POST /api/v1/conversations/CONVERSATION_ID/messages, J, 201); giữ nguyên clientMessageId khi thử lại cùng ý định gửi:

```json
{ "body": "Xin chào", "clientMessageId": "doc-message-0001" }
```

Response minh họa:

```json
{
  "id": "MESSAGE_ID",
  "conversationId": "CONVERSATION_ID",
  "senderId": "USER_ID",
  "clientMessageId": "doc-message-0001",
  "type": "TEXT",
  "media": [],
  "body": "Xin chào",
  "createdAt": "2026-12-05T00:00:00Z",
  "editedAt": null,
  "deletedAt": null
}
```

Ví dụ một trang notification rỗng là {"data":[],"nextCursor":null,"hasMore":false}; trang posts rỗng là {"items":[],"nextCursor":null}. Không thay thế data bằng items khi tích hợp. Client chuẩn tại [frontend/api.ts](../../frontend/src/shared/api/client.ts) đọc 204, giữ ApiError.status/code/errors/requestId và chỉ replay request gặp 401 tối đa một lần sau refresh phù hợp.

## Nguồn và cách cập nhật

Bảng route được đối chiếu cả tám controller (bổ sung LinksController ngày 17/12/2026); input theo class DTO, output theo mapper/service, lỗi theo filter và quyền theo service/repository. [Báo cáo kiểm chứng](verification/api-realtime-review.md) ghi phạm vi lệnh đã chạy. Tài liệu cũ [quy ước](../04-conventions.md) và [backend](../02-backend-db.md) chỉ dùng làm bối cảnh nếu khác source.

Khi thêm/sửa route: cập nhật hàng method/path/status (phân biệt HttpCode với mặc định POST), guard cấp lớp/phương thức, throttle, DTO/query và schema trả về; so service/repository cho quyền/transaction/nhánh lỗi, client cho tên trường; so lại số route với controller và kiểm tra liên kết. Không sửa ngày đối chiếu thành ngày nghiệm thu khi chưa gọi API/kiểm thử. Bổ sung kiểm thử phù hợp theo quy trình chất lượng của repo trước khi tuyên bố hành vi runtime đã đạt.
