# Tham chiếu schema đầy đủ

Sinh từ [contract.prisma](../../../backend/src/prisma/contract.prisma) ngày **05/12/2026**. Các khai báo là source contract, chưa xác minh schema database đang chạy. Xem [05](../05-co-so-du-lieu.md) cho ERD, vòng đời và migration.

Quy ước: `?` nullable, `[]` quan hệ nhiều; `@id`/`@@id` khóa chính, `@unique`/`@@unique` duy nhất, `@@index` chỉ mục. Trường quan hệ là API contract; scalar FK ở trường Id tương ứng. `temporal.updatedAt()` khác default DateTime thường. Giới hạn DTO/service không tự trở thành constraint DB.

Có **14 model**, **5 enum**. Bảng vật lý dùng lowerCamelCase theo migration, không dùng tên PascalCase model làm tên SQL.

## User

| Trường                     | Kiểu contract               | Thuộc tính nguyên văn                  | Ý nghĩa                                    |
| -------------------------- | --------------------------- | -------------------------------------- | ------------------------------------------ |
| `id`                       | `String`                    | `@id @default(cuid(2))`                | Định danh; CUID2 khi có default tương ứng. |
| `email`                    | `String`                    | `@unique`                              | Email.                                     |
| `username`                 | `String`                    | `@unique`                              | Tên định danh tài khoản.                   |
| `displayName`              | `String`                    | —                                      | Tên hiển thị.                              |
| `passwordHash`             | `String`                    | —                                      | Hash mật khẩu; không trả trong profile.    |
| `bio`                      | `String?`                   | —                                      | Giới thiệu.                                |
| `avatarUrl`                | `String?`                   | —                                      | URL avatar.                                |
| `avatarPublicId`           | `String?`                   | —                                      | Public ID avatar.                          |
| `bannerUrl`                | `String?`                   | —                                      | URL ảnh bìa.                               |
| `bannerPublicId`           | `String?`                   | —                                      | Public ID ảnh bìa.                         |
| `isActive`                 | `Boolean`                   | `@default(true)`                       | Tài khoản hoạt động.                       |
| `isEmailVerified`          | `Boolean`                   | `@default(false)`                      | Đã xác minh email.                         |
| `createdAt`                | `DateTime`                  | `@default(now())`                      | Thời điểm tạo.                             |
| `updatedAt`                | `temporal.updatedAt()`      | —                                      | Thời điểm cập nhật do temporal quản lý.    |
| `following`                | `Follow[]`                  | `@relation("UserFollowing")`           | Quan hệ với Follow.                        |
| `followers`                | `Follow[]`                  | `@relation("UserFollowers")`           | Quan hệ với Follow.                        |
| `sessions`                 | `Session[]`                 | —                                      | Quan hệ với Session.                       |
| `otpCodes`                 | `OtpVerification[]`         | —                                      | Quan hệ với OtpVerification.               |
| `posts`                    | `Post[]`                    | `@relation("UserPosts")`               | Quan hệ với Post.                          |
| `postLikes`                | `PostLike[]`                | `@relation("UserPostLikes")`           | Quan hệ với PostLike.                      |
| `postBookmarks`            | `PostBookmark[]`            | `@relation("UserPostBookmarks")`       | Quan hệ với PostBookmark.                  |
| `notifications`            | `Notification[]`            | `@relation("UserNotifications")`       | Quan hệ với Notification.                  |
| `notificationActions`      | `Notification[]`            | `@relation("UserNotificationActions")` | Quan hệ với Notification.                  |
| `conversationParticipants` | `ConversationParticipant[]` | —                                      | Quan hệ với ConversationParticipant.       |
| `sentMessages`             | `Message[]`                 | `@relation("MessageSender")`           | Quan hệ với Message.                       |

**Ràng buộc/chỉ mục cấp model:**

Không có `@@...`; xem `@id`/`@unique` ở trường.

## ConversationType

Giá trị: `DIRECT`.

## MessageType

Giá trị: `TEXT`, `IMAGE`.

## Session

| Trường      | Kiểu contract          | Thuộc tính nguyên văn                                              | Ý nghĩa                                                                     |
| ----------- | ---------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `id`        | `String`               | `@id @default(cuid(2))`                                            | Định danh; CUID2 khi có default tương ứng.                                  |
| `userId`    | `String`               | —                                                                  | Khóa người dùng.                                                            |
| `user`      | `User`                 | `@relation(fields: [userId], references: [id], onDelete: Cascade)` | Quan hệ với User.                                                           |
| `tokenHash` | `String`               | `@unique`                                                          | SHA-256 refresh token. Ghi chú source: Lưu mã băm SHA-256 của Refresh Token |
| `userAgent` | `String?`              | —                                                                  | Thiết bị/trình duyệt. Ghi chú source: Thông tin thiết bị/trình duyệt        |
| `ipAddress` | `String?`              | —                                                                  | IP đăng nhập.                                                               |
| `isRevoked` | `Boolean`              | `@default(false)`                                                  | Phiên đã thu hồi.                                                           |
| `expiresAt` | `DateTime`             | —                                                                  | Thời điểm hết hạn. Ghi chú source: Thời điểm token hết hạn                  |
| `createdAt` | `DateTime`             | `@default(now())`                                                  | Thời điểm tạo.                                                              |
| `updatedAt` | `temporal.updatedAt()` | —                                                                  | Thời điểm cập nhật do temporal quản lý.                                     |

**Ràng buộc/chỉ mục cấp model:**

- `@@index([userId])`.

## OtpVerification

| Trường      | Kiểu contract | Thuộc tính nguyên văn                                              | Ý nghĩa                                                                                                         |
| ----------- | ------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `id`        | `String`      | `@id @default(cuid(2))`                                            | Định danh; CUID2 khi có default tương ứng.                                                                      |
| `email`     | `String`      | —                                                                  | Email.                                                                                                          |
| `codeHash`  | `String`      | —                                                                  | SHA-256 mã OTP. Ghi chú source: Lưu mã băm SHA-256 của OTP 6 số                                                 |
| `type`      | `String`      | —                                                                  | Loại OTP do service quy ước; String, không phải enum DB. Ghi chú source: 'REGISTER_VERIFY' \| 'FORGOT_PASSWORD' |
| `attempts`  | `Int`         | `@default(0)`                                                      | Số lượt xác minh đã claim. Ghi chú source: Số lần nhập sai (max 5)                                              |
| `expiresAt` | `DateTime`    | —                                                                  | Thời điểm hết hạn. Ghi chú source: Thời hạn OTP (5 phút)                                                        |
| `createdAt` | `DateTime`    | `@default(now())`                                                  | Thời điểm tạo.                                                                                                  |
| `userId`    | `String?`     | —                                                                  | Khóa người dùng.                                                                                                |
| `user`      | `User?`       | `@relation(fields: [userId], references: [id], onDelete: Cascade)` | Quan hệ với User.                                                                                               |

**Ràng buộc/chỉ mục cấp model:**

- `@@index([email, type])`.

## Follow

| Trường        | Kiểu contract | Thuộc tính nguyên văn                                                                    | Ý nghĩa              |
| ------------- | ------------- | ---------------------------------------------------------------------------------------- | -------------------- |
| `followerId`  | `String`      | —                                                                                        | Người theo dõi.      |
| `follower`    | `User`        | `@relation("UserFollowing", fields: [followerId], references: [id], onDelete: Cascade)`  | Quan hệ với User.    |
| `followingId` | `String`      | —                                                                                        | Người được theo dõi. |
| `following`   | `User`        | `@relation("UserFollowers", fields: [followingId], references: [id], onDelete: Cascade)` | Quan hệ với User.    |
| `createdAt`   | `DateTime`    | `@default(now())`                                                                        | Thời điểm tạo.       |

**Ràng buộc/chỉ mục cấp model:**

- `@@id([followerId, followingId])`.
- `@@index([followerId])`.
- `@@index([followingId])`.

## PostVisibility

Giá trị: `PUBLIC`, `FOLLOWERS`, `PRIVATE`.

## MediaType

Giá trị: `IMAGE`, `VIDEO`, `AUDIO`.

## Post

| Trường          | Kiểu contract          | Thuộc tính nguyên văn                                                                  | Ý nghĩa                                                                                                                  |
| --------------- | ---------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `id`            | `String`               | `@id @default(cuid(2))`                                                                | Định danh; CUID2 khi có default tương ứng.                                                                               |
| `authorId`      | `String`               | —                                                                                      | Tác giả bài.                                                                                                             |
| `author`        | `User`                 | `@relation("UserPosts", fields: [authorId], references: [id], onDelete: Cascade)`      | Quan hệ với User.                                                                                                        |
| `content`       | `String?`              | —                                                                                      | Nội dung bài; nullable cho repost/tombstone. Ghi chú source: Tối đa 2000 ký tự (rỗng nếu là repost thuần hoặc tombstone) |
| `visibility`    | `PostVisibility`       | `@default(PUBLIC)`                                                                     | Quyền xem; reply theo root.                                                                                              |
| `parentId`      | `String?`              | —                                                                                      | Bài cha trực tiếp. Ghi chú source: Bài cha trực tiếp (nếu là reply)                                                      |
| `parent`        | `Post?`                | `@relation("PostReplies", fields: [parentId], references: [id], onDelete: SetNull)`    | Quan hệ với Post.                                                                                                        |
| `replies`       | `Post[]`               | `@relation("PostReplies")`                                                             | Quan hệ với Post.                                                                                                        |
| `rootId`        | `String?`              | —                                                                                      | Gốc thread. Ghi chú source: Gốc của toàn bộ thread thảo luận                                                             |
| `root`          | `Post?`                | `@relation("ThreadRoot", fields: [rootId], references: [id], onDelete: SetNull)`       | Quan hệ với Post.                                                                                                        |
| `rootReplies`   | `Post[]`               | `@relation("ThreadRoot")`                                                              | Quan hệ với Post.                                                                                                        |
| `repostOfId`    | `String?`              | —                                                                                      | Nguồn repost. Ghi chú source: Nếu là bài Repost thuần                                                                    |
| `repostOf`      | `Post?`                | `@relation("PostReposts", fields: [repostOfId], references: [id], onDelete: Cascade)`  | Quan hệ với Post.                                                                                                        |
| `reposts`       | `Post[]`               | `@relation("PostReposts")`                                                             | Quan hệ với Post.                                                                                                        |
| `quotedPostId`  | `String?`              | —                                                                                      | Bài được trích dẫn. Ghi chú source: Nếu là bài Quote có nội dung riêng                                                   |
| `quotedPost`    | `Post?`                | `@relation("PostQuotes", fields: [quotedPostId], references: [id], onDelete: SetNull)` | Quan hệ với Post.                                                                                                        |
| `quotes`        | `Post[]`               | `@relation("PostQuotes")`                                                              | Quan hệ với Post.                                                                                                        |
| `isDeleted`     | `Boolean`              | `@default(false)`                                                                      | Tombstone bài. Ghi chú source: Đánh dấu Tombstone                                                                        |
| `editedAt`      | `DateTime?`            | —                                                                                      | Thời điểm sửa, nullable.                                                                                                 |
| `likeCount`     | `Int`                  | `@default(0)`                                                                          | Counter thích.                                                                                                           |
| `replyCount`    | `Int`                  | `@default(0)`                                                                          | Counter reply trực tiếp gồm tombstone còn giữ.                                                                           |
| `repostCount`   | `Int`                  | `@default(0)`                                                                          | Counter repost.                                                                                                          |
| `quoteCount`    | `Int`                  | `@default(0)`                                                                          | Counter quote.                                                                                                           |
| `bookmarkCount` | `Int`                  | `@default(0)`                                                                          | Counter bookmark.                                                                                                        |
| `createdAt`     | `DateTime`             | `@default(now())`                                                                      | Thời điểm tạo.                                                                                                           |
| `updatedAt`     | `temporal.updatedAt()` | —                                                                                      | Thời điểm cập nhật do temporal quản lý.                                                                                  |
| `media`         | `PostMedia[]`          | —                                                                                      | Quan hệ với PostMedia.                                                                                                   |
| `likes`         | `PostLike[]`           | —                                                                                      | Quan hệ với PostLike.                                                                                                    |
| `bookmarks`     | `PostBookmark[]`       | —                                                                                      | Quan hệ với PostBookmark.                                                                                                |
| `notifications` | `Notification[]`       | —                                                                                      | Quan hệ với Notification.                                                                                                |

**Ràng buộc/chỉ mục cấp model:**

- `@@index([authorId, createdAt])`.
- `@@index([createdAt])`.
- `@@index([parentId, createdAt])`.
- `@@index([rootId, createdAt])`.
- `@@index([repostOfId])`.
- `@@index([quotedPostId])`.
- `@@unique([authorId, repostOfId])`: 1 user chỉ repost thuần 1 bài gốc đúng 1 lần.

## PostMedia

| Trường      | Kiểu contract | Thuộc tính nguyên văn                                              | Ý nghĩa                                                                                                    |
| ----------- | ------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `id`        | `String`      | `@id @default(cuid(2))`                                            | Định danh; CUID2 khi có default tương ứng.                                                                 |
| `postId`    | `String`      | —                                                                  | Khóa bài.                                                                                                  |
| `post`      | `Post`        | `@relation(fields: [postId], references: [id], onDelete: Cascade)` | Quan hệ với Post.                                                                                          |
| `publicId`  | `String`      | `@unique`                                                          | ID asset Cloudinary; xem unique/id tại model. Ghi chú source: Cloudinary Public ID chỉ thuộc một PostMedia |
| `url`       | `String`      | —                                                                  | URL asset. Ghi chú source: Cloudinary Secure URL                                                           |
| `type`      | `MediaType`   | —                                                                  | Loại theo enum MediaType.                                                                                  |
| `width`     | `Int?`        | —                                                                  | Chiều rộng.                                                                                                |
| `height`    | `Int?`        | —                                                                  | Chiều cao.                                                                                                 |
| `duration`  | `Float?`      | —                                                                  | Thời lượng giây. Ghi chú source: Thời lượng giây đối với VIDEO / AUDIO                                     |
| `order`     | `Int`         | `@default(0)`                                                      | Thứ tự media. Ghi chú source: Thứ tự hiển thị (0 -> 9)                                                     |
| `createdAt` | `DateTime`    | `@default(now())`                                                  | Thời điểm tạo.                                                                                             |

**Ràng buộc/chỉ mục cấp model:**

- `@@index([postId, order])`.

## PostLike

| Trường      | Kiểu contract | Thuộc tính nguyên văn                                                               | Ý nghĩa           |
| ----------- | ------------- | ----------------------------------------------------------------------------------- | ----------------- |
| `userId`    | `String`      | —                                                                                   | Khóa người dùng.  |
| `user`      | `User`        | `@relation("UserPostLikes", fields: [userId], references: [id], onDelete: Cascade)` | Quan hệ với User. |
| `postId`    | `String`      | —                                                                                   | Khóa bài.         |
| `post`      | `Post`        | `@relation(fields: [postId], references: [id], onDelete: Cascade)`                  | Quan hệ với Post. |
| `createdAt` | `DateTime`    | `@default(now())`                                                                   | Thời điểm tạo.    |

**Ràng buộc/chỉ mục cấp model:**

- `@@id([userId, postId])`.
- `@@index([postId, createdAt])`.
- `@@index([userId, createdAt])`.

## PostBookmark

| Trường      | Kiểu contract | Thuộc tính nguyên văn                                                                   | Ý nghĩa           |
| ----------- | ------------- | --------------------------------------------------------------------------------------- | ----------------- |
| `userId`    | `String`      | —                                                                                       | Khóa người dùng.  |
| `user`      | `User`        | `@relation("UserPostBookmarks", fields: [userId], references: [id], onDelete: Cascade)` | Quan hệ với User. |
| `postId`    | `String`      | —                                                                                       | Khóa bài.         |
| `post`      | `Post`        | `@relation(fields: [postId], references: [id], onDelete: Cascade)`                      | Quan hệ với Post. |
| `createdAt` | `DateTime`    | `@default(now())`                                                                       | Thời điểm tạo.    |

**Ràng buộc/chỉ mục cấp model:**

- `@@id([userId, postId])`.
- `@@index([userId, createdAt])`.

## NotificationType

Giá trị: `LIKE`, `REPLY`, `REPOST`, `QUOTE`, `FOLLOW`.

## Notification

| Trường        | Kiểu contract      | Thuộc tính nguyên văn                                                                          | Ý nghĩa                                    |
| ------------- | ------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `id`          | `String`           | `@id @default(cuid(2))`                                                                        | Định danh; CUID2 khi có default tương ứng. |
| `recipientId` | `String`           | —                                                                                              | Người nhận thông báo.                      |
| `recipient`   | `User`             | `@relation("UserNotifications", fields: [recipientId], references: [id], onDelete: Cascade)`   | Quan hệ với User.                          |
| `actorId`     | `String`           | —                                                                                              | Người gây tương tác.                       |
| `actor`       | `User`             | `@relation("UserNotificationActions", fields: [actorId], references: [id], onDelete: Cascade)` | Quan hệ với User.                          |
| `type`        | `NotificationType` | —                                                                                              | Loại theo enum NotificationType.           |
| `postId`      | `String?`          | —                                                                                              | Khóa bài.                                  |
| `post`        | `Post?`            | `@relation(fields: [postId], references: [id], onDelete: Cascade)`                             | Quan hệ với Post.                          |
| `isRead`      | `Boolean`          | `@default(false)`                                                                              | Thông báo đã đọc.                          |
| `createdAt`   | `DateTime`         | `@default(now())`                                                                              | Thời điểm tạo.                             |

**Ràng buộc/chỉ mục cấp model:**

- `@@index([recipientId, isRead, createdAt])`.
- `@@index([recipientId, createdAt])`.

## Conversation

| Trường         | Kiểu contract               | Thuộc tính nguyên văn   | Ý nghĩa                                      |
| -------------- | --------------------------- | ----------------------- | -------------------------------------------- |
| `id`           | `String`                    | `@id @default(cuid(2))` | Định danh; CUID2 khi có default tương ứng.   |
| `type`         | `ConversationType`          | `@default(DIRECT)`      | Loại theo enum ConversationType.             |
| `directKey`    | `String`                    | `@unique`               | Khóa duy nhất của cặp direct do service tạo. |
| `createdAt`    | `DateTime`                  | `@default(now())`       | Thời điểm tạo.                               |
| `updatedAt`    | `temporal.updatedAt()`      | —                       | Thời điểm cập nhật do temporal quản lý.      |
| `participants` | `ConversationParticipant[]` | —                       | Quan hệ với ConversationParticipant.         |
| `messages`     | `Message[]`                 | —                       | Quan hệ với Message.                         |

**Ràng buộc/chỉ mục cấp model:**

- `@@index([updatedAt])`.

## ConversationParticipant

| Trường           | Kiểu contract  | Thuộc tính nguyên văn                                                      | Ý nghĩa                                |
| ---------------- | -------------- | -------------------------------------------------------------------------- | -------------------------------------- |
| `conversationId` | `String`       | —                                                                          | Khóa hội thoại.                        |
| `conversation`   | `Conversation` | `@relation(fields: [conversationId], references: [id], onDelete: Cascade)` | Quan hệ với Conversation.              |
| `userId`         | `String`       | —                                                                          | Khóa người dùng.                       |
| `user`           | `User`         | `@relation(fields: [userId], references: [id], onDelete: Cascade)`         | Quan hệ với User.                      |
| `lastReadAt`     | `DateTime?`    | —                                                                          | Mốc đọc thành viên; null khi chưa đọc. |
| `joinedAt`       | `DateTime`     | `@default(now())`                                                          | Thời điểm tham gia.                    |

**Ràng buộc/chỉ mục cấp model:**

- `@@id([conversationId, userId])`.
- `@@index([userId, lastReadAt])`.

## Message

| Trường            | Kiểu contract    | Thuộc tính nguyên văn                                                                 | Ý nghĩa                                    |
| ----------------- | ---------------- | ------------------------------------------------------------------------------------- | ------------------------------------------ |
| `id`              | `String`         | `@id @default(cuid(2))`                                                               | Định danh; CUID2 khi có default tương ứng. |
| `conversationId`  | `String`         | —                                                                                     | Khóa hội thoại.                            |
| `conversation`    | `Conversation`   | `@relation(fields: [conversationId], references: [id], onDelete: Cascade)`            | Quan hệ với Conversation.                  |
| `senderId`        | `String`         | —                                                                                     | Người gửi.                                 |
| `sender`          | `User`           | `@relation("MessageSender", fields: [senderId], references: [id], onDelete: Cascade)` | Quan hệ với User.                          |
| `clientMessageId` | `String`         | —                                                                                     | ID retry client; unique cùng senderId.     |
| `type`            | `MessageType`    | `@default(TEXT)`                                                                      | Loại theo enum MessageType.                |
| `body`            | `String`         | —                                                                                     | Nội dung tin; rỗng khi chỉ có ảnh.         |
| `media`           | `MessageMedia[]` | —                                                                                     | Quan hệ với MessageMedia.                  |
| `createdAt`       | `DateTime`       | `@default(now())`                                                                     | Thời điểm tạo.                             |
| `editedAt`        | `DateTime?`      | —                                                                                     | Thời điểm sửa, nullable.                   |
| `deletedAt`       | `DateTime?`      | —                                                                                     | Trường schema; chưa có API thu hồi tin.    |

**Ràng buộc/chỉ mục cấp model:**

- `@@unique([senderId, clientMessageId])`.
- `@@index([conversationId, createdAt])`.
- `@@index([senderId, createdAt])`.

## MessageMedia

| Trường      | Kiểu contract | Thuộc tính nguyên văn                                                 | Ý nghĩa                                       |
| ----------- | ------------- | --------------------------------------------------------------------- | --------------------------------------------- |
| `id`        | `String`      | `@id @default(cuid(2))`                                               | Định danh; CUID2 khi có default tương ứng.    |
| `messageId` | `String`      | —                                                                     | Khóa tin nhắn.                                |
| `message`   | `Message`     | `@relation(fields: [messageId], references: [id], onDelete: Cascade)` | Quan hệ với Message.                          |
| `publicId`  | `String`      | `@unique`                                                             | ID asset Cloudinary; xem unique/id tại model. |
| `url`       | `String`      | —                                                                     | URL asset.                                    |
| `width`     | `Int`         | —                                                                     | Chiều rộng.                                   |
| `height`    | `Int`         | —                                                                     | Chiều cao.                                    |
| `format`    | `String`      | —                                                                     | Định dạng ảnh từ cloud.                       |
| `bytes`     | `Int`         | —                                                                     | Dung lượng byte.                              |
| `order`     | `Int`         | —                                                                     | Thứ tự media.                                 |

**Ràng buộc/chỉ mục cấp model:**

- `@@unique([messageId, order])`.

## MessageMediaDeletion

| Trường      | Kiểu contract | Thuộc tính nguyên văn | Ý nghĩa                                         |
| ----------- | ------------- | --------------------- | ----------------------------------------------- |
| `publicId`  | `String`      | `@id`                 | ID asset Cloudinary; xem unique/id tại model.   |
| `status`    | `String`      | `@default("PENDING")` | Trạng thái reservation; String default PENDING. |
| `createdAt` | `DateTime`    | `@default(now())`     | Thời điểm tạo.                                  |

**Ràng buộc/chỉ mục cấp model:**

Không có `@@...`; xem `@id`/`@unique` ở trường.

## Phân biệt contract và nghiệp vụ

- `OtpVerification.type` và `MessageMediaDeletion.status` là String; chỉ năm enum trên là enum contract.
- `senderId + clientMessageId` unique chặn message trùng. Service kiểm hội thoại; cùng hội thoại trả bản cũ, không so fingerprint payload mới.
- DIRECT không đặt maximum 2 participants trong DB; service tạo cặp thành viên.
- `Message.editedAt/deletedAt` chưa đồng nghĩa có API sửa/thu hồi tin.
- FK SetNull của thread không thay thuật toán tombstone; service giữ root/ancestor còn reference.
- PostMedia có index postId/order, khác unique messageId/order của MessageMedia.

Tổng **148 khai báo trường** (scalar và quan hệ). Khi schema đổi, sinh lại bảng rồi đọc migration/DTO/service để cập nhật ý nghĩa. Không sửa bản sinh thay source.
