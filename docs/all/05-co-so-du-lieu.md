# 05. Cơ sở dữ liệu và vòng đời dữ liệu

Đối chiếu **05/12/2026**. Nguồn schema là contract.prisma; contract.json và contract.d.ts là hợp đồng sinh cho ORM. Migrations có snapshot riêng để biểu diễn từng chuyển đổi. Không dùng schema kiểu Prisma Client cũ để thay thế contract này.

## 1. ERD tổng quan

```mermaid
erDiagram
  User ||--o{ Session : owns
  User ||--o{ OtpVerification : verifies
  User ||--o{ Follow : follower_following
  User ||--o{ Post : authors
  User ||--o{ PostLike : likes
  User ||--o{ PostBookmark : saves
  Post ||--o{ PostMedia : contains
  Post ||--o{ PostLike : receives
  Post ||--o{ PostBookmark : receives
  Post o|--o{ Post : parent_root_quote_repost
  User ||--o{ Notification : recipient_actor
  Post o|--o{ Notification : references
  Conversation ||--o{ ConversationParticipant : includes
  User ||--o{ ConversationParticipant : joins
  Conversation ||--o{ Message : contains
  User ||--o{ Message : sends
  Message ||--o{ MessageMedia : contains
```

MessageMediaDeletion là bảng reservation độc lập theo publicId, không có FK tới asset hoặc message. DIRECT có đúng hai thành viên theo nghiệp vụ service; ERD/PK không tự giới hạn số participant bằng 2.

## 2. Danh mục 14 model

| Model / bảng vật lý                               | Mục đích                                       | Khóa / ràng buộc nổi bật                                                                  |
| ------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| User / user                                       | Tài khoản, profile, active/verified            | id; unique email/username; passwordHash không xuất công khai                              |
| Session / session                                 | Refresh hash, userAgent/IP, revoke/expiry      | id; unique tokenHash; index userId                                                        |
| OtpVerification / otpVerification                 | Email, hash code, loại OTP, attempts, expiry   | id; index email/type; type là String                                                      |
| Follow / follow                                   | Quan hệ có hướng                               | PK followerId/followingId, hai index                                                      |
| Post / post                                       | Bài, reply, repost, quote, tombstone, counters | id; unique authorId/repostOfId; index author/time, parent/root/time và tham chiếu chia sẻ |
| PostMedia / postMedia                             | Asset bài, loại/kích thước/order               | id; unique publicId; index postId/order                                                   |
| PostLike / postLike                               | Quan hệ thích                                  | PK userId/postId; indexes theo post/time và user/time                                     |
| PostBookmark / postBookmark                       | Quan hệ lưu                                    | PK userId/postId; index userId/time                                                       |
| Notification / notification                       | Người nhận/actor/type/post/read                | id; indexes recipient/read/time và recipient/time                                         |
| Conversation / conversation                       | Hội thoại DIRECT và thời gian hoạt động        | id; unique directKey; index updatedAt                                                     |
| ConversationParticipant / conversationParticipant | Thành viên và mốc đọc                          | PK conversationId/userId; index userId/lastReadAt                                         |
| Message / message                                 | Người gửi, body/type, client ID, timestamps    | id; unique senderId/clientMessageId; index conversation/time, sender/time                 |
| MessageMedia / messageMedia                       | Metadata ảnh tin nhắn                          | id; unique publicId và messageId/order                                                    |
| MessageMediaDeletion / messageMediaDeletion       | Chặn gắn asset đã nhận dọn, retry xóa          | PK publicId; status String mặc định PENDING                                               |

Tên vật lý trong contract/migration là lowerCamelCase, ví dụ `"postLike"` và cột `"postId"`. Không dùng `"PostLike"` hoặc đổi cột thành snake_case trong SQL theo ví dụ cũ. Từ điển đầy đủ mọi trường/quan hệ/index nằm tại [reference/schema.md](reference/schema.md).

## 3. Kiểu dữ liệu và mặc định

| Khai báo             | Ngữ nghĩa                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| String               | Chuỗi, thường text ở contract PostgreSQL; giới hạn content/name chủ yếu nằm DTO/service        |
| String? / DateTime?  | Nullable; null khác bỏ qua trường PATCH                                                        |
| Boolean              | Các cờ active/verified/deleted/revoked/read                                                    |
| Int / Float          | Counter, order, dimensions, bytes / duration                                                   |
| DateTime             | Temporal.Instant ở ORM; JSON biểu diễn timestamp, không dùng Date JavaScript tùy tiện thay thế |
| temporal.updatedAt() | Cơ chế updated timestamp theo contract/migration; kiểm trigger khi thay schema                 |
| cuid(2)              | Default định danh khai báo; không phải kiểm tra quyền và không dùng làm thứ tự thời gian       |
| @default(now())      | Tạo thời gian phía dữ liệu theo contract                                                       |

Có 5 enum: ConversationType = DIRECT; MessageType = TEXT/IMAGE; PostVisibility = PUBLIC/FOLLOWERS/PRIVATE; MediaType = IMAGE/VIDEO/AUDIO; NotificationType = LIKE/REPLY/REPOST/QUOTE/FOLLOW. OTP type và deletion status là String, không phải enum DB theo schema hiện tại.

Post.content nullable cho repost/tombstone/media-only; Message.body không nullable, ảnh không caption dùng chuỗi rỗng. Message.editedAt/deletedAt có trong schema nhưng chưa đồng nghĩa có API sửa/thu hồi tin. Unique authorId/repostOfId không cấm nhiều bài thường có repostOfId null theo ngữ nghĩa NULL của PostgreSQL.

## 4. Quan hệ và tác động xóa

| Quan hệ                                                                       | onDelete                     | Hệ quả                                                                             |
| ----------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------- |
| User → session/OTP/follow/post/like/bookmark/notification/participant/message | Cascade trên các FK khai báo | Xóa user vật lý có tác động rộng; hiện không có API xóa account                    |
| Post → media/like/bookmark/notification                                       | Cascade                      | Xóa row kéo theo dữ liệu liên quan                                                 |
| Post.parent / Post.root                                                       | SetNull                      | Hard delete sai làm mất cấu trúc và nguồn quyền; service bảo vệ bằng kiểm relation |
| Post.repostOf                                                                 | Cascade                      | Xóa nguồn vật lý xóa repost                                                        |
| Post.quotedPost                                                               | SetNull                      | Quote còn tồn tại nhưng mất tham chiếu nguồn                                       |
| Conversation → participant/message                                            | Cascade                      | Xóa conversation vật lý xóa lịch sử                                                |
| Message → MessageMedia                                                        | Cascade                      | Xóa metadata DB không tự xóa Cloudinary                                            |

Tombstone không phải soft delete chung cho mọi bảng. Service xóa content và quan hệ cần dọn, giữ row Post khi có descendants. Khi xem schema phải đọc cả logic cleanup, không kết luận FK SetNull đủ bảo vệ thread.

## 5. Index, truy vấn và bất biến ngoài schema

Các @@index/@@unique khai báo đầy đủ ở phụ lục; migration có thể sinh thêm FK index/check constraint/trigger không xuất hiện như một dòng @@index. Contract.json và operations của migration là nguồn kiểm tra vật lý cuối cùng; chưa inspect database đang chạy trong lượt này.

- Feed/list có thứ tự createdAt/id hoặc updatedAt/id; index hiện tại không đồng nghĩa mọi query đã tối ưu. Dùng EXPLAIN trên môi trường dữ liệu thử trước khi khẳng định hiệu năng.
- Counter không có trigger tự tính tất cả quan hệ: service/repository cập nhật và script đối soát sửa lệch.
- Membership DIRECT, quyền visibility, tối đa 10 media/bài/5 ảnh chat, media byte/format và OTP single-use có phần được thực thi ở service/transaction, không phải tất cả là check constraint DB.
- Một ảnh message chỉ có một publicId, thứ tự duy nhất trong message; cleanup và gửi dùng advisory lock cùng publicId và reservation table.

## 6. Contract và lịch sử migration

| Migration                                 | Nội dung                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------- |
| 20261014T0908_baseline                    | Khởi tạo dữ liệu tài khoản, bài, tương tác và notification cùng constraints/indexes |
| 20261014T0909_unique_session_token_hash   | Xóa trùng tokenHash trước add unique; ưu tiên session chưa revoke/mới hơn           |
| 20261016T0829_unique_post_media_public_id | Unique PostMedia.publicId; cần xử lý dữ liệu trùng trước áp dụng nếu có             |
| 20261106T0652_add_messaging               | Conversation, Participant, Message, DIRECT/TEXT, FK/index/unique                    |
| 20261126T0229_message_media               | IMAGE, MessageMedia, MessageMediaDeletion, constraints                              |

Mỗi thư mục có migration.ts, migration.json và ops.json. Snapshot contract đầu/cuối được migration import theo hash; `migrations/app/refs/db.json` là metadata tham chiếu của công cụ, không chứng minh trạng thái database live. Lượt kiểm kê có 13 thư mục snapshot; không xóa snapshot chỉ vì chưa thấy một migration import trực tiếp.

Quy trình khi đổi dữ liệu: sửa contract.prisma → emit contract → dùng CLI Prisma RC đúng phiên bản để lập/review migration → kiểm SQL/locks/dữ liệu hiện có → thử trên DB riêng → apply theo quy trình phát hành → nghiệm thu và cập nhật tài liệu. Không sửa migration đã dùng, không chạy reset để nâng cấp DB cần giữ. [11](11-cai-dat-va-cau-hinh.md) hướng dẫn kiểm tra CLI và [13](13-trien-khai-va-van-hanh.md) mô tả triển khai.

## 7. Seed và dữ liệu mẫu

seed-data.ts tạo 19 user và hơn 100 bài, quan hệ/tương tác/thông báo cùng OTP/session hết hạn, trải thời gian khoảng 3 tháng; không seed chat theo vòng insert hiện tại. Minh họa có PUBLIC/FOLLOWERS/PRIVATE, media và thread.

```sh
# Từ gốc repository, chỉ chạy với DB thử đã migration khi lệnh cần DB
npm run seed:check -w backend
npm run seed -w backend -- --dry-run
npm run seed -w backend
```

seed:check chạy kiểm tra dataset, không ghi DB. Dry-run chỉ in summary trước bước connect, không xác nhận DB reachable/schema đúng; db module vẫn yêu cầu DATABASE_URL khi import. Seed thật chặn NODE_ENV=production và host ngoài loopback trừ khi chủ động dùng --allow-remote cho DB thử. Insert id cố định chỉ khi thiếu, giữ chỉnh sửa bản ghi cũ, nhưng vẫn đối soát counters của bài seed.

Tài khoản demo public: minhthu@example.test / Demo1234! hoặc SEED_PASSWORD đã đặt trước lần đầu; quocbao chưa verified, thuha không active, mocmai profile trống. Không dùng fixture này làm tài khoản thực. Seed hiện tính replyCount chỉ reply chưa xóa; reconcile hiện tính mọi direct reply còn tồn tại, cần kiểm tra trường hợp tombstone khi dùng seed để nghiệm thu counters.

## 8. Retention và bảo trì

| Dữ liệu        | Predicate hiện tại                                          | Cách chạy / lưu ý                                                                       |
| -------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| OTP            | expiresAt < NOW() - 1 day                                   | purge:retention ghi thật                                                                |
| Session        | isRevoked=true HOẶC expiresAt < NOW() - 30 days             | Session revoked có thể xóa ngay khi chạy, không phải luôn giữ 30 ngày                   |
| Notification   | isRead=true và createdAt < NOW() - 90 days                  | Xóa thật                                                                                |
| Tombstone Post | isDeleted=true và không còn parent/root references          | Batch 200, FOR UPDATE SKIP LOCKED, recheck statement mới                                |
| Ảnh message    | Hơn 24h, không MessageMedia reference, đúng prefix messages | purge:message-media mặc định dry-run; --apply ghi reservation rồi xóa ngoài transaction |
| Counters       | Lệch với relation count                                     | reconcile:counters ghi thật; active và tombstone                                        |

Retention OTP/session/notification chạy một transaction, sau đó các batch tombstone transaction riêng đến khi không có candidate. Row bị worker khác khóa để lần chạy sau. Không có scheduler tự động trong AppModule; cron trong tài liệu cũ là đề xuất. Retention và reconcile CLI catch/log lỗi nhưng không chủ động đặt process.exitCode trong catch; scheduler phải đọc log/kết quả, không chỉ tin exit 0. Xem [13](13-trien-khai-va-van-hanh.md).

## 9. Nguồn và cập nhật

[Schema](../../backend/src/prisma/contract.prisma), [contract JSON](../../backend/src/prisma/contract.json), [db client](../../backend/src/prisma/db.ts), [Prisma config](../../backend/prisma.config.ts), [migrations](../../backend/migrations/app), [snapshots](../../backend/migrations/snapshots), [seed](../../backend/src/scripts/seed.ts), [retention](../../backend/src/scripts/purge-retention.ts), [reconcile](../../backend/src/scripts/reconcile-counters.ts), [PostsRepository](../../backend/src/modules/posts/posts.repository.ts).

Khi đổi schema, sinh lại [từ điển](reference/schema.md), kiểm diff contract và migration, thêm test cho dữ liệu cũ/concurrency, cập nhật ma trận ownership/retention. Không coi tài liệu sinh là bằng chứng đã áp dụng migration trên DB thực.
