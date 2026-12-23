# 04. Backend và quy tắc nghiệp vụ

Đối chiếu mã nguồn ngày **05/12/2026**, HEAD `bddfaf4`. Tài liệu giải thích service/repository, quyền, transaction và side effect hiện có. Route/DTO/status đầy đủ thuộc [06 — HTTP API](06-api-http.md), schema/khóa thuộc [05 — Cơ sở dữ liệu](05-co-so-du-lieu.md), topology và HTTP pipeline thuộc [03](03-kien-truc-va-luong-du-lieu.md). Đây là đối chiếu tĩnh; chưa chạy lại test ứng dụng hay DB/cloud trong lượt biên soạn.

## 1. Phân tầng và hợp đồng giữa module

| Tầng / vùng         | Trách nhiệm thực tế                                                                    | Điểm cần giữ khi phát triển                                                                          |
| ------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Controller          | Nhận param/DTO, `@CurrentUser`, guard/rate/status; gọi service                         | Danh tính ghi lấy từ token, không nhận authorId tùy ý. Một số DELETE bỏ kết quả service để trả `204` |
| Service             | Kiểm user/quyền/điều kiện, gọi repository/facade/adapter, trả projection và phát event | Tách dữ liệu đã commit khỏi công việc mạng phía sau                                                  |
| Repository          | ORM/raw SQL, transaction/lock/counters/pagination                                      | Không export repository khỏi module; tham số SQL qua query builder                                   |
| Mapper / projection | PostResponseMapper, NotificationResponseMapper hoặc object chọn trường trong service   | Không coi toàn bộ model DB là hợp đồng HTTP; password/token hash không thuộc projection công khai    |
| Facade liên module  | UsersService, UsersAuthService, PostsService, EventsGateway                            | Sử dụng hàm public; ghi rõ dữ liệu tối thiểu cần trả                                                 |
| Media / Mail        | Adapter Cloudinary và Nodemailer                                                       | Không tạo transaction chung với DB; mức verifier khác nhau theo nghiệp vụ                            |

[UsersModule](../../backend/src/modules/users/users.module.ts) giữ repository User/Follow/Session/OtpVerification; [PostsModule](../../backend/src/modules/posts/posts.module.ts) giữ repository Post và quan hệ; [NotificationsModule](../../backend/src/modules/notifications/notifications.module.ts) giữ Notification. Messaging có repository/facade/typing nội bộ. Đây là quy ước ownership, không phải cô lập query tự động: [MessagingRepository](../../backend/src/modules/messaging/messaging.repository.ts) còn lookup User trực tiếp, và ORM include đọc quan hệ liên bảng. Bản đồ imports/exports ở [03](03-kien-truc-va-luong-du-lieu.md).

Nguồn tầng HTTP: [PostsController](../../backend/src/modules/posts/posts.controller.ts), [UsersController](../../backend/src/modules/users/http/users.controller.ts), [post mapper](../../backend/src/modules/posts/dto/post-response.dto.ts), [notification mapper](../../backend/src/modules/notifications/dto/notification-response.dto.ts).

## 2. Quyền bài viết và hình dạng response

### 2.1. Nguồn quyền root

`PostsService.canView` lấy chính bài khi không có `rootId`; nếu có thì tải root và dùng author/visibility của root. Thiếu root trả false. Author nguồn phải active và verified trước cả nhánh chính chủ; nếu input không có author, hàm đơn gọi UsersService lookup. `isDeleted` không tự làm nguồn mất quyền: root tombstone vẫn giữ policy cho descendants.

| Viewer so với author của nguồn quyền | PUBLIC | FOLLOWERS | PRIVATE |
| ------------------------------------ | ------ | --------- | ------- |
| Chính author nguồn                   | Có     | Có        | Có      |
| Đang follow author nguồn             | Có     | Có        | Không   |
| Thành viên khác                      | Có     | Không     | Không   |
| Khách                                | Có     | Không     | Không   |

Author của reply không tự có quyền đọc khi root thuộc người khác. Follow tác giả reply cũng không thay follow tác giả root. `canViewMany` tải roots và tập follow theo batch, trả boolean theo đúng thứ tự đầu vào; source/author phải được nạp trong projection. Hàm batch không có fallback lookup từng author như hàm đơn; không truyền object thiếu author rồi suy ra kết quả giống hệt.

Nguồn: [PostsService.canView/canViewMany](../../backend/src/modules/posts/posts.service.ts), [PostsRepository.findManyWithAuthors](../../backend/src/modules/posts/posts.repository.ts), [UsersService facade](../../backend/src/modules/users/users.service.ts), [regression quyền root](../../backend/src/modules/posts/posts.service.test.ts).

### 2.2. Đọc chi tiết, thread và nguồn nhúng

| Hàm / projection          | Hành vi                                                                                                           | Nhánh cần phân biệt                                                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `getPostById`             | Không có row → `404`; bài active không có quyền → `403`; tải viewer marks rồi map                                 | Tombstone trả `id/isDeleted/createdAt/replyCount` trước canView, không có content/author/media                                              |
| `getReplies`              | Tải parent, tìm root cần kiểm, rồi lấy direct children; có thể gồm tombstone                                      | Parent thiếu → `404`; root tìm thấy mà bị cấm → `403`. Nhánh root lookup không thấy hiện bỏ qua check này; không gọi canView cho từng reply |
| `getAncestors`            | Bài thiếu → `404`; không có parent → mảng rỗng; recursive CTE tối đa 20 tầng rồi kiểm quyền qua ancestor đầu      | Trả chuỗi tổ tiên đã lấy theo thứ tự từ xa đến gần, không phải toàn bộ cây descendants                                                      |
| `toPostResponse` / mapper | Active chọn author/media/counters/interactions; media theo order; author bất khả dụng → `isUnavailable` tối thiểu | Mapper không thay canView cho bài active; caller phải thực hiện quyền phù hợp                                                               |
| Quote nhúng               | Chỉ lộ nguồn chưa xóa, PUBLIC, author active/verified và root công khai nếu là reply                              | Nguồn mất điều kiện → `quotedPost=null`, `isQuotedPostDeleted=true`; cờ này còn biểu thị không thể chia sẻ, không chỉ xóa                   |
| Repost nhúng              | Kiểm điều kiện chia sẻ nguồn rồi map đệ quy                                                                       | Nguồn không public-shareable → `repostOf=null`; author nguồn bất khả dụng có thể thành projection unavailable                               |

Vì nhánh detail tombstone và nhánh thiếu root của replies khác nhau, không khẳng định mọi entrypoint đều đi qua cùng một check. FK/retention bảo vệ cấu trúc dữ liệu hợp lệ; dữ liệu legacy hỏng cần đánh giá riêng, xem [16](16-gioi-han-va-huong-phat-trien.md).

Nguồn: [PostsService](../../backend/src/modules/posts/posts.service.ts), [PostsRepository.listReplies/findAncestorsForResponse](../../backend/src/modules/posts/posts.repository.ts), [PostResponseMapper](../../backend/src/modules/posts/dto/post-response.dto.ts). Các test nguồn về root đã xóa, quote chuyển private và nguồn nhúng có trong [posts.service.test.ts](../../backend/src/modules/posts/posts.service.test.ts).

## 3. Tạo và sửa nội dung

### 3.1. createPost → createPostWithMedia

1. `ensureActiveUser` qua UsersService: thiếu/inactive → `403 AUTH_ACCOUNT_LOCKED`; chưa verified → `403 AUTH_EMAIL_UNVERIFIED`. Nội dung được trim, phải có text hoặc media; DTO giới hạn text 2.000 ký tự, tối đa 10 media.
2. Reply: parent không tồn tại → `404`, đã xóa → `400`; `rootId = parent.rootId || parent.id`. Root thiếu → `404`, không thể xem → `403`. Visibility của request được thay bằng root visibility.
3. Quote: nguồn thiếu/đã xóa → `400`; phải có visibility PUBLIC và `canView(source)` như guest, nếu không → `403`. Khi quote một reply, quyền root vẫn được xét.
4. MediaService kiểm không lặp publicId trong request, prefix `mxh/{userId}/posts/` và chữ ký response; dựng URL từ cloudName/type/version/publicId. Đây là kiểm tại chỗ, không gọi metadata cloud như ảnh chat. Chi tiết tin cậy và giới hạn thuộc [07](07-xac-thuc-va-bao-mat.md)/[09](09-nhan-tin-va-media.md).
5. Repository transaction tạo Post, tăng `replyCount` của parent nếu có, tăng `quoteCount` của nguồn quote nếu có, batch insert PostMedia và nạp projection. Insert media lỗi làm transaction thất bại, không commit riêng Post/counter.
6. Unique `PostMedia.publicId` chặn dùng lại asset giữa các bài. Service nhận lỗi uniqueness trong nhánh có verified media thì chuyển thành `400` báo media đã dùng; không diễn giải mọi lỗi DB khác là lỗi này.
7. Sau repository commit mới emit: REPLIED tới author parent nếu khác actor; QUOTED tới author nguồn nếu khác actor; CREATED nếu không parent và visibility không PRIVATE. Một request có quote có thể còn phát CREATED nếu đủ điều kiện.

Nguồn: [CreatePostDto](../../backend/src/modules/posts/dto/create-post.dto.ts), [PostsService.createPost](../../backend/src/modules/posts/posts.service.ts), [PostsRepository.createPostWithMedia](../../backend/src/modules/posts/posts.repository.ts), [MediaService.verifyMediaItems](../../backend/src/modules/media/media.service.ts), [contract](../../backend/src/prisma/contract.prisma).

### 3.2. updatePost → updatePostAndReplies

- Kiểm user, bài tồn tại/chưa xóa (`404`), đúng author (`403`). Payload chỉ có content/visibility và luôn ghi `editedAt`; không thay media qua PATCH.
- Content được trim; không cho bài text-only thành rỗng, nhưng chấp nhận rỗng khi còn media hoặc là pure repost. DTO không bắt buộc có ít nhất một field, nên payload rỗng vẫn có thể ghi editedAt.
- Reply có `parentId` bị từ chối nếu truyền visibility (`400`). Đổi quyền root cập nhật row gốc và toàn bộ row có `rootId=postId` trong một transaction, không chỉ direct children.
- Sau commit, service gọi `getPostById` để lấy response. Kiểm quyền sửa dựa trên author, còn kiểm quyền đọc theo root diễn ra khi reload: author reply đã mất quyền root có thể ghi content xong rồi nhận `403` lúc trả response. Đây là ranh giới hiện có cần nhớ khi retry, không phải transaction rollback tự động.

Nguồn: [UpdatePostDto](../../backend/src/modules/posts/dto/update-post.dto.ts), [PostsService.updatePost](../../backend/src/modules/posts/posts.service.ts), [PostsRepository.updatePostAndReplies](../../backend/src/modules/posts/posts.repository.ts), [test edit/root propagation](../../backend/src/modules/posts/posts.repository.test.ts). Các check quyền/tình trạng trước mutation không nằm trong một transaction serializable chung với mọi thay đổi concurrent của user/follow/visibility; không suy ra tính nguyên tử toàn luồng từ transaction ghi dữ liệu.

## 4. Xóa bài, tombstone và giữ quyền thread

`deletePost` kiểm user/row/author trước khi gom media của bài. Row thiếu/đã xóa → `404`, không đúng author → `403`. Quyền xóa của author là check riêng, không yêu cầu canView(root) như luồng đọc. Repository không dùng replyCount đang lưu để quyết định còn descendants.

```mermaid
flowchart TD
  A[Service kiểm user / author / row, gom media] --> B[Transaction: SELECT FOR UPDATE]
  B --> C[Statement mới: đọc row và đếm parentId / rootId]
  C --> D{Còn row, chưa bị xóa?}
  D -->|Không| H[Không ghi lại]
  D -->|Có| E{Có direct reply hoặc root reference?}
  E -->|Có| T[Tombstone, xóa nội dung và quan hệ tương tác/media]
  E -->|Không| F[Hard delete]
  T --> K[Giảm quote / repost counter nguồn nếu có]
  F --> K
  K --> L{Hard delete và có parent?}
  L -->|Có| P[Khóa / kiểm parent, dọn tombstone ngược lên]
  L -->|Không| H
  P --> H
  H --> I[Commit]
  I --> J[Service dọn Cloudinary ngoài transaction]
```

| Trường hợp                              | Thao tác repository / ý nghĩa                                                                                                                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Có `parentId` hoặc `rootId` trỏ vào bài | Đặt isDeleted=true, content=null, replyCount theo direct children; xóa PostMedia/PostLike/PostBookmark và pure repost trỏ tới bài. Giữ ID/root context/visibility cho descendants                |
| Không còn hai loại tham chiếu           | Hard delete; các quan hệ còn lại theo FK trong [schema](05-co-so-du-lieu.md)                                                                                                                     |
| Bài bị xóa đang quote/repost nguồn khác | Giảm quoteCount/repostCount nguồn bằng SQL có `GREATEST(0, count-1)` trong transaction                                                                                                           |
| Hard-delete một child                   | `cleanupParentTombstone` đi ngược lên: mỗi node được khóa, đọc lại hai loại tham chiếu; parent tombstone chỉ bị xóa nếu cả hai bằng 0. Gặp parent cần giữ thì ghi lại direct replyCount rồi dừng |
| Cạnh tranh insert reply                 | Row lock phối hợp FK KEY SHARE; đếm lại bằng statement mới sau khi lock để thấy reply vừa commit. Không thay bằng counter cache hoặc một DELETE snapshot duy nhất                                |
| Dọn cloud                               | Sau commit, service khởi chạy Promise.all không await; MediaService.deleteFile còn bắt/log lỗi provider. DB không rollback, không có retry queue bền vững cho post/profile                       |

Counter like/bookmark/repost cũ trên tombstone không được reset hết ngay trong nhánh xóa; response tombstone không lộ chúng. Reconciler có thể sửa từ quan hệ thực. Retention có luồng dọn tombstone mồ côi theo batch/lock riêng; không chạy tự động chỉ vì file script tồn tại, và không phục hồi liên kết đã bị dữ liệu cũ làm mất.

Nguồn: [PostsService.deletePost](../../backend/src/modules/posts/posts.service.ts), [PostsRepository.deletePostRecord/cleanupParentTombstone](../../backend/src/modules/posts/posts.repository.ts), [MediaService.deleteFile](../../backend/src/modules/media/media.service.ts), [retention script](../../backend/src/scripts/purge-retention.ts). [Integration source](../../backend/src/testing/integration/posts-retention.integration.ts) có các tình huống middle/root bị xóa, root-only reference, counter cũ và concurrent reply; chưa chạy lại các ca DB này.

## 5. Tương tác, lặp yêu cầu và counters

| Hàm PostsService | Điều kiện / semantics lặp                                                                                         | Ghi DB và event                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `repost`         | User active/verified; nguồn tồn tại/chưa xóa và xem công khai. Có repost rồi → thành công với trạng thái hiện tại | Transaction Post(repostOfId, PUBLIC) + atomic increment; unique authorId/repostOfId. Chỉ emit REPOSTED khi thật sự insert và khác author |
| `unrepost`       | Nguồn phải còn row; không có quan hệ → reposted=false; không kiểm lại quyền xem nguồn                             | Transaction xóa đúng quan hệ, chỉ decrement khi affectedRows=1; đọc count sau ghi, chặn âm                                               |
| `likePost`       | User active/verified, row active, canView; đã like → liked=true                                                   | PostLike + atomic increment trong transaction; unique collision được coi đã like. Chỉ emit LIKED cho insert mới, khác author             |
| `unlikePost`     | Nguồn phải còn row; không có like → liked=false; không kiểm lại canView                                           | Xóa quan hệ + giảm khi ảnh hưởng đúng một row, chặn âm; không emit notification                                                          |
| `bookmarkPost`   | User active/verified, row active, canView; đã lưu hoặc unique collision → bookmarked=true                         | PostBookmark + bookmarkCount trong transaction; không có domain event bookmark                                                           |
| `unbookmarkPost` | Nguồn phải còn row; không có bookmark → bookmarked=false; không kiểm lại canView                                  | Xóa + decrement có điều kiện trong transaction; không emit                                                                               |

Cặp thêm/bỏ tương tác có semantics gần idempotent ở tầng nghiệp vụ, khác follow (`400` khi lặp) và khác HTTP response cache. Service có thể trả object trong khi DELETE controller trả `204`, vì vậy không dùng return type nội bộ để suy ra body trên wire. Fast path insert like/repost trả count đã đọc +1; atomic SQL bảo vệ count DB nhưng không hứa response là tổng mới nhất dưới mọi request cạnh tranh.

Nguồn: [PostsService](../../backend/src/modules/posts/posts.service.ts), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts), [PostsController](../../backend/src/modules/posts/posts.controller.ts), [tests concurrent like/unlike](../../backend/src/modules/posts/posts.service.test.ts).

### Đối soát counters

`reconcileCounters(targetPostId?)` lấy cả bài active và tombstone, đếm quan hệ theo batch tối đa 500 ID, so sánh rồi chỉ update row lệch theo batch tối đa 500. Kết quả gồm `totalScanned`, `correctedCount` và discrepancies trước/sau.

| Counter       | Nguồn sự thật khi reconcile                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| likeCount     | Số PostLike của bài                                                                                                            |
| bookmarkCount | Số PostBookmark của bài                                                                                                        |
| repostCount   | Số Post trỏ repostOfId và chưa xóa                                                                                             |
| quoteCount    | Số Post trỏ quotedPostId và chưa xóa                                                                                           |
| replyCount    | Tất cả direct child rows có parentId trỏ vào bài, gồm tombstone cần giữ; không phải toàn bộ descendants hay chỉ reply hiển thị |

Repository dùng aggregate/groupBy và batch update raw SQL. Danh sách đầu vào vẫn được tải vào bộ nhớ; chia 500 không có nghĩa toàn quá trình streaming/bounded-memory hoặc một snapshot DB duy nhất. Reads/counts/writes tách nhau nên ghi concurrent có thể gây lệch mới. Script `reconcile:counters` ghi thật; không chạy khi soạn tài liệu. Seed có cách đếm reply khác, xem [16](16-gioi-han-va-huong-phat-trien.md).

Nguồn: [PostsService.reconcileCounters](../../backend/src/modules/posts/posts.service.ts), [countPostRelationsForPosts/updatePostCountersForPosts](../../backend/src/modules/posts/posts.repository.ts), [script](../../backend/src/scripts/reconcile-counters.ts), [regression batch](../../backend/src/modules/posts/posts.service.test.ts).

## 6. Các luồng đọc và phân trang bài viết

Các list chính chặn limit 1–50, mặc định 20. Cursor do từng service encode, không phải quyền truy cập hay ID cùng định dạng cho mọi list. Trường thời gian được giải thành Temporal.Instant trước đưa vào ORM; cursor lỗi ở PostsService được xem như không có cursor. Client cần giữ cursor opaque và theo `nextCursor` thay vì tự dựng từ item cuối sau lọc.

| Hàm public / repository chính                                                | Tập dữ liệu và thứ tự                                                                                                       | Quyền / cursor / projection                                                                                                                                                                 |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getFeed` → `listFeedPosts`                                                  | Mình + active/verified following; bài chưa xóa, author active/verified; createdAt/id giảm dần. Query không chỉ chọn bài gốc | canViewMany sau lấy limit candidates, rồi `deduplicateReposts` khử trùng repost với bài gốc. Cursor theo candidate đã quét, nên trang ngắn/rỗng vẫn có nextCursor                           |
| `getExplore` → `listExplorePosts`                                            | PUBLIC, parentId null, chưa xóa, author active/verified; createdAt/id giảm dần                                              | Search dùng content ILIKE đã escape wildcard; mediaOnly chỉ IMAGE/VIDEO, không bao gồm bài chỉ AUDIO. Áp `deduplicateReposts`, cursor theo candidate cuối đã quét; viewer marks nếu có user |
| `getUserPosts` → `listUserPosts`                                             | User active/verified; parentId null, chưa xóa; createdAt/id giảm dần                                                        | Owner PUBLIC/FOLLOWERS/PRIVATE; follower PUBLIC/FOLLOWERS; guest/người khác PUBLIC. Áp `deduplicateReposts`, cursor theo candidate cuối đã quét                                             |
| `getUserReplies` → `listUserReplies`                                         | Có parentId, chưa xóa; createdAt/id giảm dần                                                                                | canViewMany theo root; cursor theo candidate đã quét; gắn parent summary, content parent=null nếu đã xóa                                                                                    |
| `getBookmarks/getLikedPosts` → `getMarkedPosts` → `listMarkedPostReferences` | Thời gian tạo bookmark/like giảm dần, hòa bằng postId; không phải thời gian tạo bài                                         | Quét tối đa 3 batch, batchSize=min(100,max(20,limit×2)), nạp post và batch check quyền. Thiếu quyền sau unfollow sẽ bị bỏ                                                                   |
| `getReplies` → `listReplies`                                                 | Direct children, createdAt/id tăng dần, không loại tombstone                                                                | Root check và ngoại lệ thiếu root ở mục2; cursor theo row đã trả trước mapper                                                                                                               |
| `getAncestors` → `findAncestorsForResponse`                                  | Recursive CTE tối đa 20 quan hệ parent, tải projection một batch                                                            | Không dùng pagination cursor, không lấy toàn bộ descendants                                                                                                                                 |
| `getPostLikes` → `listPostLikes/countPostLikes`                              | PostLike createdAt/userId giảm dần, include user                                                                            | Bài active và canView; cursor dùng userId, hoặc page/offset kèm pagination. Không có filter active/verified riêng cho user trong query list likes                                           |

Marked list dùng `{createdAt,postId}`; post list dùng `{createdAt,id}`; list người thích dùng `{createdAt,userId}`. Khi marked có hơn limit kết quả hợp lệ, cursor dùng marker cuối trang; khi chạm giới hạn scan, dùng marker đã quét cuối để tiến tiếp. Đây là lý do có thể trả `items=[]` nhưng cursor khác null. Không được đổi thành dừng ngay khi trang không đủ limit.

Nguồn: [PostsService](../../backend/src/modules/posts/posts.service.ts), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts), [search helper](../../backend/src/common/search.ts), [DTO pagination](../../backend/src/common/dto/cursor-pagination.dto.ts). Các regression bookmark bounded-scan, quyền sau unfollow, wildcard, khử trùng repost (`deduplicateReposts`) và Temporal cursor có trong [test source](../../backend/src/modules/posts/posts.service.test.ts); chưa đo query plan hay latency.

## 7. Hồ sơ, tìm người và follow

| Hàm UsersService            | Repository / quy tắc                                                                                 | Projection / nhánh lỗi                                                                                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `getMyProfile`              | findById + countFollowers/countFollowing; cần active                                                 | Chính chủ có email, avatarPublicId/bannerPublicId và isEmailVerified; không có password/session hash. User thiếu/inactive → `404`                            |
| `getPublicProfile`          | findByUsername (lowercase), user active/verified; count và findFollow cho viewer khác chủ            | Không trả email/publicId credential; có isFollowing; không tìm thấy → `404`                                                                                  |
| `searchUsers`               | Hai query ILIKE username/displayName, active/verified; mỗi nhánh limit+1, username lớn hơn cursor    | Hợp theo ID, sort username tăng, trả limit≤50 mặc định20 và cursor username; chỉ public fields                                                               |
| `suggestUsers`              | Candidate mới nhất theo createdAt/id, tối đa6; loại chính mình và người đã follow khi có viewer      | Public summary; không phải recommendation ML                                                                                                                 |
| `updateProfile`             | Kiểm active; whitelist field và verifier media; updateUser trước dọn cloud                           | Chỉ displayName/bio/avatar/banner, không đổi email/username/password; sau cleanup đọc lại/count để trả hồ sơ chính chủ                                       |
| `changePassword`            | Kiểm oldPassword bằng argon2, cấm old=new; băm mới rồi transaction đổi password/revoke session       | Sai mật khẩu hoặc trùng → `400`; logoutOtherDevices mặc định true, giữ currentSessionId nếu có; commit xong emit revoke event                                |
| `followUser`                | Current active; target active/verified; cấm tự follow; findFollow rồi createFollow                   | Target thiếu → `404`; self/already-follow/unique race → `400`; current inactive → `403`. Sau insert emit `user.followed`                                     |
| `unfollowUser`              | Current active; target phải còn row, không đòi target active/verified; cấm self; cần quan hệ tồn tại | Chưa follow → `400`; xóa đúng cặp, không emit event unfollow                                                                                                 |
| `getFollowers/getFollowing` | Target active/verified; query/count chỉ quan hệ có user phía được liệt kê active/verified            | Cursor createdAt + ID phía đối ứng, hoặc page/offset; limit1–50 mặc định20; cursor lỗi fallback page. Nhánh cursor trả meta.page=1, không phải số trang thực |

Profile DTO trim displayName (1–50) và bio (≤250). Avatar/banner nếu đổi phải gửi cặp URL/publicId khớp user/folder, hoặc cả hai null để bỏ. Verifier kiểm HTTPS, cloud/path/version và asset reference; không xác minh tồn tại bằng cloud metadata. Chỉ dọn ảnh cũ khi publicId thay đổi và thuộc prefix cho phép (có hỗ trợ legacy prefix). Update DB lỗi thì không dọn ảnh cũ. MediaService.deleteFile bắt/log lỗi provider, nên update không rollback chỉ vì cloud cleanup không thành công; bước đọc/count sau update vẫn có thể lỗi sau khi đã ghi.

Đổi password và revoke thuộc một transaction; có currentSessionId thì loại nó khỏi bulk revoke, thiếu ID thì không loại phiên nào. Nếu logoutOtherDevices=false thì không revoke/emit. Đây không phải cơ chế thu hồi socket đa process; gateway xử lý event trong process hiện tại.

Nguồn: [UsersService](../../backend/src/modules/users/users.service.ts), [UsersRepository](../../backend/src/modules/users/users.repository.ts), [UpdateProfileDto](../../backend/src/modules/users/dto/update-profile.dto.ts), [MediaService.verifyProfileImageReference](../../backend/src/modules/media/media.service.ts), [UsersController](../../backend/src/modules/users/http/users.controller.ts), [tests profile/password/follow/search](../../backend/src/modules/users/users.service.test.ts).

### Facade công khai và dữ liệu tối thiểu

| Hàm UsersService             | Bên dùng / dữ liệu trả                                                                                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| `ensureActiveUser`           | PostsService; kiểm active + verified, trả id hoặc DomainException403                                  |
| `getAuthProfile`             | AuthService.getMe; chỉ field tài khoản được chọn, user thiếu/inactive →401                            |
| `getAccessSessionState`      | AccessSessionService; userId, isRevoked, expiresAt và trạng thái active/verified, không trả tokenHash |
| `findActiveUserById`         | Kiểm author cho Posts; trả public projection có cờ trạng thái hoặc null                               |
| `findActiveUserByUsername`   | Timeline; cùng projection nhưng không thấy →404 USER_NOT_FOUND                                        |
| `isFollowing/getFollowedIds` | Quyền nguồn đơn/batch; quan hệ đúng cặp hoặc tập ID, không trả raw user                               |
| `getActiveFollowingIds`      | Feed; lọc following active/verified                                                                   |
| `getFollowerIds`             | Feed alert listener; trả ID follower, query này không lọc active/verified riêng                       |

[UsersAuthService](../../backend/src/modules/users/users-auth.service.ts) là facade khác dành cho lookup/verifyPassword, OTP/session mutation của Auth. Lookup chọn projection tài khoản và create session trả ID; verifyPassword dùng hash nội bộ để so mật khẩu rồi chỉ trả boolean. Repository giữ query và transaction: create pending User+OTP; consume OTP+activate+Session; reset password+revoke; refresh rotation claim một lần. Không đưa raw passwordHash ra auth controller. Nguồn: [UsersRepository](../../backend/src/modules/users/users.repository.ts), [AccessSessionService](../../backend/src/modules/auth/access-session.service.ts), [AuthService](../../backend/src/modules/auth/auth.service.ts). Hạn/lượt OTP và cookie/reuse policy thuộc [07](07-xac-thuc-va-bao-mat.md).

## 8. Domain event và thông báo

| Event / handler listener | Recipient / postId trong thông báo             | Dedup / side effect                                                             |
| ------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `post.created`           | Follower online; chỉ nhận hint authorId/postId | Guard isRootPost; push feed:new-post, không ghi Notification                    |
| `post.liked`             | Author bài được like; postId là bài gốc        | Find existing LIKE theo recipient/actor/type/post; insert hoặc touch nếu đã đọc |
| `post.replied`           | Author parent trực tiếp; postId là reply mới   | Tạo mới REPLY; không thông báo mặc định cho toàn thread                         |
| `post.reposted`          | Author nguồn; postId là bài nguồn              | Dedup REPOST giống LIKE                                                         |
| `post.quoted`            | Author nguồn quote; postId là bài quote mới    | Tạo mới QUOTE                                                                   |
| `user.followed`          | Người được follow; không postId                | Dedup FOLLOW theo recipient/actor/type                                          |

Các handler tương tác/follow bỏ trường hợp tự thông báo. Với LIKE/REPOST/FOLLOW: existing chưa đọc thì không làm gì; existing đã đọc thì touch isRead=false và createdAt=Temporal.Now.instant(), sau đó push lại. Đây là find-then-write ở listener, không có unique tuple DB tương ứng; cạnh tranh event có thể tạo trùng. Lỗi listener bắt/log, không rollback like/follow/post đã commit.

`sendRealtimeNotification` tải row/actor/post, gọi canViewMany theo recipient, map rồi push `notification:new` và count chưa đọc. HTTP `getNotifications` cũng batch check quyền trước map. Preview chỉ có id/content≤100 nếu có quyền và bài chưa xóa; ngược lại post=null, vẫn giữ row/actor và unread. `getUnreadCount` đếm mọi row isRead=false của recipient, không loại thông báo có preview bị che.

`markAsRead` chỉ cho recipient, row thiếu/sai người →404; nếu chưa đọc thì cập nhật rồi push count mới, nếu đã đọc thì trả success không push thêm. `markAllAsRead` bulk update trong transaction, trả affectedRows và push count=0; đó không phải snapshot bảo đảm không có thông báo mới ghi đồng thời.

Nguồn: [event contract](../../backend/src/common/events/event-types.ts), [NotificationsListener](../../backend/src/modules/notifications/notifications.listener.ts), [NotificationsRepository](../../backend/src/modules/notifications/notifications.repository.ts), [NotificationsService](../../backend/src/modules/notifications/notifications.service.ts), [mapper](../../backend/src/modules/notifications/dto/notification-response.dto.ts), [privacy regression](../../backend/src/modules/notifications/notifications.privacy.test.ts). Chi tiết transport/reconnect ở [08](08-realtime-va-thong-bao.md).

## 9. HTTP idempotency khác uniqueness nghiệp vụ

IdempotencyInterceptor được đăng ký global nhưng không cache mọi request:

1. Chỉ HTTP `POST/PUT/PATCH/DELETE`; thiếu/không phải chuỗi/key trắng thì đi tiếp. Key trim tối đa128, quá dài →400 VALIDATION_FAILED. Key validation này xảy ra trước check scope.
2. Chỉ có cache khi `request.user.sub` hoặc `id` tồn tại sau guard. Anonymous login/refresh không share credentials cache theo IP. Khóa là `userId:key`, không phải khóa theo phiên hay chỉ theo endpoint.
3. Fingerprint SHA-256 gồm method, request.url và raw request.body trước DTO pipe. Object keys được sort đệ quy; array giữ thứ tự. Cùng key nhưng đổi method/path/query/body →409 IDEMPOTENCY_KEY_REUSED; việc service trim nội dung không làm hai raw payload khác nhau thành một fingerprint.
4. Record IN_FLIGHT cùng fingerprint →409 IDEMPOTENT_OPERATION_IN_PROGRESS. COMPLETED → replay body/status và header `x-idempotent-replay: true`, không chạy handler lại. Guard vẫn chạy trước interceptor ở request mới.
5. Lưu IN_FLIGHT rồi subscribe handler; thành công cập nhật COMPLETED, lỗi xóa key để retry. Storage Map TTL mặc định300.000ms cho từng lần set; cleanup60 giây và get tự loại key quá hạn; shutdown dừng timer.

Cache chỉ giữ status/body, không phát lại mọi response header/cookie. TTL/restart/replica khác hoặc crash sau commit trước cache có thể khiến request thực thi lần nữa; request đang chạy vượt TTL cũng không còn được Map khóa vô hạn. Vì vậy vẫn cần DB unique/transaction của like/repost/media/message. HTTP idempotency có fingerprint payload, còn clientMessageId của chat trả tin cũ theo sender/ID/cùng hội thoại và không so body/media; hai cơ chế không thay thế nhau.

Nguồn: [IdempotencyInterceptor](../../backend/src/common/idempotency/idempotency.interceptor.ts), [IdempotencyService](../../backend/src/common/idempotency/idempotency.service.ts), [regression source](../../backend/src/common/idempotency/idempotency.interceptor.test.ts), [MessagingService.sendMessage](../../backend/src/modules/messaging/messaging.service.ts). Rate và error envelope đầy đủ tại [06](06-api-http.md)/[07](07-xac-thuc-va-bao-mat.md).

## 10. Transaction và lỗi sau commit

| Luồng               | Phần nguyên tử trong DB                                                | Công việc ngoài transaction / giới hạn                                                        |
| ------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Tạo bài/reply/quote | Post, media và counter liên quan                                       | Kiểm user/quyền/media trước; emit event sau commit, không outbox                              |
| Sửa root            | Root và rows rootId cùng visibility                                    | Nạp lại response sau commit có thể lỗi; không hoàn tác write tự động                          |
| Xóa bài/tương tác   | Lock/recheck, mutation và counter tương ứng                            | Dọn cloud sau commit, không retry queue bền                                                   |
| Follow              | Insert/delete quan hệ, uniqueness cặp                                  | Check tài khoản/quan hệ trước và emit follow sau; không gộp notification vào cùng transaction |
| Đổi/reset password  | Password và bulk revoke; reset còn consume OTP                         | Hash trước, emit revoke sau commit                                                            |
| Refresh             | Claim revoke session cũ và tạo Session mới                             | JWT/cookie và ngắt socket sau đó; mất response không được giải bằng replay credentials        |
| Notification        | Write row/touch riêng; markAllRead bulk riêng                          | Không cùng transaction với post/follow; read/count/push còn có thể lỗi hoặc cạnh tranh        |
| Chat có media       | Message/MessageMedia/Conversation, advisory locks và reservation check | Cloud metadata trước; nạp response/unread và gateway push sau commit                          |

SMTP và Cloudinary không tham gia transaction PostgreSQL. Register hiện gửi mail sau khi tạo pending User+OTP, gửi thất bại có bước xóa bù; cách bù này cũng có thể lỗi, không tương đương rollback một transaction phân tán. Một response lỗi sau commit không đủ để kết luận DB chưa ghi. Phục hồi cần theo semantics từng endpoint/key và nạp lại dữ liệu.

Nguồn: [AuthService](../../backend/src/modules/auth/auth.service.ts), [UsersRepository](../../backend/src/modules/users/users.repository.ts), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts), [MessagingService](../../backend/src/modules/messaging/messaging.service.ts), [MessagingRepository](../../backend/src/modules/messaging/messaging.repository.ts), [giới hạn](16-gioi-han-va-huong-phat-trien.md).

## Xem trước liên kết web — bổ sung 17/12/2026

[LinksController](../../backend/src/modules/links/links.controller.ts) nhận URL, [LinksService](../../backend/src/modules/links/links.service.ts) gộp lượt tải và cache, [fetchPreview/parsePreview](../../backend/src/modules/links/link-preview.ts) xử lý mạng/HTML. Không có repository vì metadata chỉ nằm trong RAM. Post/Message vẫn lưu nội dung và media như trước, không gọi mạng để lấy metadata trong transaction. Cache thành công 1 giờ, thất bại 1 phút, tối đa 500 mục/8 URL đang tải trong mỗi process; khi hết suất mới, trả preview null. Xem [chuyên đề](link-previews.md) và [API](06-api-http.md).

## 11. Bằng chứng kiểm tra và cách cập nhật

| Quy tắc cần giữ                                                                     | Test/source đã đọc để truy vết                                                                                                                                                                                                                         | Mức bằng chứng lượt này                                         |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Root quyết định quyền, reply không tự đổi visibility; embedded nguồn private bị che | [posts.service.test.ts](../../backend/src/modules/posts/posts.service.test.ts)                                                                                                                                                                         | Đọc regression/source; chưa chạy suite                          |
| Bulk root update và đầy đủ include quote/repost                                     | [posts.repository.test.ts](../../backend/src/modules/posts/posts.repository.test.ts)                                                                                                                                                                   | Có ORM test client/fake driver, không suy ra nghiệm thu DB thật |
| Lock/recheck, tombstone nhiều tầng, root-only reference, concurrent reply           | [posts-retention.integration.ts](../../backend/src/testing/integration/posts-retention.integration.ts)                                                                                                                                                 | Có kịch bản DB integration; chưa kết nối/chạy                   |
| Profile update trước cleanup, password/revoke rollback, facade không lộ hash        | [users.service.test.ts](../../backend/src/modules/users/users.service.test.ts), [users.repository.test.ts](../../backend/src/modules/users/users.repository.test.ts)                                                                                   | Đối chiếu source và transaction, chưa có run mới                |
| Notification privacy/dedup/read                                                     | [privacy](../../backend/src/modules/notifications/notifications.privacy.test.ts), [service](../../backend/src/modules/notifications/notifications.service.test.ts), [listener](../../backend/src/modules/notifications/notifications.listener.test.ts) | Đọc source, không thử socket/cloud thật                         |
| Idempotency scopes, conflict, canonical keys, anonymous bypass                      | [idempotency.interceptor.test.ts](../../backend/src/common/idempotency/idempotency.interceptor.test.ts)                                                                                                                                                | Đối chiếu source; chưa chạy lại                                 |

Khi thay nghiệp vụ, theo public method từ controller/caller → service → repository/mapper → contract/test; cập nhật điều kiện quyền, status lỗi, semantics lặp, transaction và vị trí side effect cùng nhau. Không sao chép toàn bộ bảng API/schema vào đây. Đồng bộ [03](03-kien-truc-va-luong-du-lieu.md), [06](06-api-http.md), [07](07-xac-thuc-va-bao-mat.md), [08](08-realtime-va-thong-bao.md), [09](09-nhan-tin-va-media.md) khi hợp đồng liên quan đổi; ghi khoảng trống mới tại [16](16-gioi-han-va-huong-phat-trien.md).

Thực hiện `python3 docs/all/verification/check-documentation.py` và `git diff --check -- docs/all` để kiểm tra tài liệu, sau đó nghiệm thu ứng dụng bằng suite phù hợp ở môi trường riêng nếu có thay đổi code. [Plan 2](plans/2026-12-05-02-kien-truc-va-backend.md) và [báo cáo thực hiện](verification/2026-12-05-plan-02-review.md) ghi kết quả/giới hạn của lượt này; không diễn giải các dấu hoàn tất thành test ứng dụng đã pass.
