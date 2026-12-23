# 08. Realtime và thông báo

Ngày đối chiếu source: **05/12/2026**. Hợp đồng HTTP ở [06](06-api-http.md); phiên/cookie ở [07](07-xac-thuc-va-bao-mat.md); nghiệp vụ tin nhắn và ảnh ở [09](09-nhan-tin-va-media.md). Không coi có listener trong source là bằng chứng triển khai nhiều instance hay giao nhận bền vững.

## Handshake, namespace và room

[EventsGateway](../../backend/src/modules/gateway/events.gateway.ts) là Socket.IO gateway namespace **/**, dùng transport Socket.IO tại đường dẫn mặc định /socket.io; không dùng prefix HTTP /api/v1 cho socket. CORS origin lấy process.env.CORS_ORIGIN khi decorator được đánh giá, fallback http://localhost:3000; credentials=true.

Server đọc client.handshake.auth.token trước, nếu falsy thì lấy handshake.headers.authorization. Giá trị phải là string; chấp nhận JWT thô hoặc chuỗi Bearer JWT. Không nhận token qua query. Giá trị auth.token truthy sai kiểu khiến kết nối bị từ chối dù header có token. [AccessSessionService](../../backend/src/modules/auth/access-session.service.ts) kiểm tra JWT và session/user giống HTTP bảo vệ. Thất bại thì disconnect, không có response envelope JSON HTTP hay event auth:error được định nghĩa ở đây.

Sau xác thực, server gán client.data.userId=payload.sub và client.data.sessionId=payload.sessionId, join duy nhất room nghiệp vụ user:<userId>. onlineUsers là Map<userId,Set<socketId>> trong RAM, hỗ trợ nhiều tab/socket. Khi disconnect xóa socket, xóa user khỏi Map khi không còn socket. Client không có event join-room hoặc cung cấp recipient để tự tham gia room người khác. Không có room hội thoại hoặc namespace riêng cho từng conversation trong source.

Client hiện tại ở [app.tsx](../../frontend/src/app/app.tsx):

```ts
const socket = io(apiOrigin || window.location.origin, {
  auth: (callback) => callback({ token: sessionClient.getToken() }),
});
```

Auth callback đọc token mới ở mỗi lần kết nối; không chụp cố định access token lúc tạo socket. API origin dùng VITE_API_ORIGIN nếu có, mặc định origin frontend (dev proxy chuyển /socket.io về backend).

## Event giao tiếp với trình duyệt

S→C: server gửi client; C→S: client gửi server. Các payload dưới đây là tên/trường đúng theo source, không phải tên event được suy ra từ domain event. Date/Temporal truyền thành chuỗi thời gian JSON.

| Event                     | Chiều | Payload chính xác                                                                 | Nơi nhận/phạm vi                                                                              |
| ------------------------- | ----- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| feed:new-post             | S→C   | {authorId: string, postId: string}                                                | room từng follower đang online của tác giả, chỉ root được phát post.created                   |
| notification:new          | S→C   | NotificationItem: {id,type,isRead,createdAt,actor,post}                           | room người nhận notification; schema chi tiết phía dưới                                       |
| notification:unread-count | S→C   | {count: number}                                                                   | room người nhận; số notification chưa đọc toàn tài khoản                                      |
| conversation:new-message  | S→C   | {conversationId: string, message: Message, senderId: string, recipientId: string} | cả room người gửi và room đối phương, gồm mọi tab của mỗi bên                                 |
| conversation:unread-count | S→C   | {count: number}                                                                   | sau gửi: room đối phương; sau read: room người đọc; tổng message chưa đọc                     |
| conversation:read         | S→C   | {conversationId: string, userId: string, readAt: string}                          | chỉ room người đọc để đồng bộ các tab, không phát cho đối phương                              |
| conversation:typing       | C→S   | {conversationId: string, isTyping: boolean}                                       | gateway xác minh membership và tìm đối phương; không có userId/recipientId/streamId từ client |
| conversation:typing       | S→C   | {conversationId: string, userId: string, streamId: string, isTyping: boolean}     | chỉ room đối phương; streamId=socket.id của người đang gõ                                     |

Message và media giữ nguyên schema ở [06](06-api-http.md): id/conversationId/senderId/clientMessageId/type/media/body/createdAt/editedAt/deletedAt. conversation:new-message được gọi trực tiếp từ MessagingService sau transaction tạo mới, không đi qua NotificationsListener và không được persist thành Notification.

Nguồn event/payload: [event-types.ts](../../backend/src/common/events/event-types.ts), [NotificationsListener](../../backend/src/modules/notifications/notifications.listener.ts), [NotificationsService](../../backend/src/modules/notifications/notifications.service.ts), [MessagingService](../../backend/src/modules/messaging/messaging.service.ts), [MessagingTypingGateway](../../backend/src/modules/messaging/messaging-typing.gateway.ts). Interface NewMessageEvent.message có kiểu unknown nhưng object phát thực tế là MessageResponseDto; bảng mô tả object thực thi.

Ví dụ event server gửi khi người khác đang gõ:

```json
{
  "conversationId": "CONVERSATION_ID",
  "userId": "PEER_USER_ID",
  "streamId": "socket-id-from-server",
  "isTyping": true
}
```

Không có event Socket.IO để tạo/lưu message, mark-read hoặc follow; các thao tác này thực hiện HTTP rồi server phát event. Gateway typing trả void, không có ACK nghiệp vụ được định nghĩa; malformed/ngoài quyền thường bị bỏ qua im lặng.

## Domain event nội bộ và thu hồi phiên

[EventEmitter2](../../backend/src/app/app.module.ts) là bus trong process. Danh mục [event-types](../../backend/src/common/events/event-types.ts):

| Event nội bộ               | Payload                                             | Bên xử lý/ý nghĩa                                                |
| -------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| post.created               | {authorId, postId, isRootPost: boolean}             | NotificationsListener phát feed:new-post; không tạo Notification |
| post.liked                 | {actorId, postId, postAuthorId}                     | Notification LIKE cho tác giả                                    |
| post.replied               | {actorId, postId, parentId, parentAuthorId}         | Notification REPLY cho tác giả parent; postId là reply mới       |
| post.reposted              | {actorId, postId, postAuthorId}                     | Notification REPOST; postId là bài gốc                           |
| post.quoted                | {actorId, postId, quotedPostId, quotedPostAuthorId} | Notification QUOTE; postId là bài quote mới                      |
| user.followed              | {followerId, followingId}                           | Notification FOLLOW cho followingId                              |
| auth.session.revoked       | {sessionId}                                         | EventsGateway ngắt mọi socket có sessionId đó                    |
| auth.user-sessions.revoked | {userId, exceptSessionId?: string}                  | ngắt mọi socket userId trừ session được miễn nếu có              |

Các id trong bảng đều string. POST_EVENTS/USER_EVENTS là event nội bộ, không được client emit để thực thi nghiệp vụ. AUTH_EVENTS cũng không phải thông điệp server gửi UI; gateway gọi socket.disconnect(true).

Refresh rotation revoke phiên cũ và phát auth.session.revoked; logout revoke record theo hash cookie; reset password và reuse refresh ngoài grace revoke toàn user; change-password mặc định giữ phiên hiện tại qua exceptSessionId. Gateway duyệt sockets của namespace trong process. HTTP/typing còn kiểm tra DB; sự kiện revoke không phải distributed pub/sub. Không có adapter Redis, event outbox, replay log hoặc xác nhận giao nhận trong các file được đối chiếu. Khi có nhiều backend instance, cần thiết kế/chứng minh phân phối room và revoke riêng, không dựa vào Map local.

Token được kiểm tra lúc handshake; typing xác minh lại từng event được chấp nhận. Gateway không đặt timer ngắt kết nối đúng thời điểm exp hay polling trạng thái phiên cho socket chỉ nhận dữ liệu. Vì vậy không mô tả access JWT hết hạn là tự đóng mọi socket ngay; event revoke và lần xác minh kế tiếp mới là các điểm kiểm tra thấy được trong source.

## Typing: xác thực, giới hạn và nhiều stream

[TypingDto](../../backend/src/modules/messaging/dto/typing.dto.ts) yêu cầu conversationId string không rỗng ≤128 và isTyping boolean. Gateway chỉ nhận object không phải array, validate whitelist/forbidNonWhitelisted; thêm userId hoặc streamId sẽ bị bỏ qua toàn payload. Socket phải connected, có userId/sessionId từ handshake.

Limiter riêng cho từng Socket trong WeakMap:

1. Giữ cửa sổ sự kiện 10 giây; từ chối khi đã có 30 event trong cửa sổ. Event DTO hợp lệ nhưng bị chặn heartbeat vẫn được tính vào cửa sổ này.
2. Start/heartbeat isTyping=true bị gộp theo conversation: không phát lại nếu lần true trước chưa đủ 2.000 ms. Slot được ghi trước khi chờ xác minh bất đồng bộ.
3. isTyping=false không bị chặn bởi mốc 2 giây nhưng vẫn chịu trần tổng 30/10 giây. Không khẳng định stop chắc chắn đến trong trường hợp spam/mất mạng.
4. Các event qua limiter được xếp chuỗi Promise theo socket để xác minh chậm không làm start vượt lên sau stop. Xác minh lại JWT/session từ handshake; sub/sessionId phải khớp client.data, sai thì disconnect(true).
5. Membership được kiểm tra qua MessagingService.getTypingRecipient, recipient là người kia; ngoài quyền/lỗi membership bị nuốt, không tạo unhandled socket error. Disconnect xóa limiter; server không lưu trạng thái typing DB và không phát stop tổng hợp lúc disconnect.

Frontend dùng socket hiện có: [bindTypingSocket/emitTyping](../../frontend/src/shared/realtime/socket.ts) chỉ volatile.emit khi connected, không buffer rồi phát lại lúc reconnect. [typing controller](../../frontend/src/features/inbox/typing.ts) phát true từ thay đổi text không rỗng, tối đa một lần/2 giây; không có timer tự phát heartbeat khi không gõ. Khôi phục draft/chọn ảnh/chờ upload không tự phát true. [useTyping](../../frontend/src/features/inbox/use-typing.ts) phát stop khi blur/pagehide/ẩn document/unmount; [Thread](../../frontend/src/features/inbox/thread.tsx) phát stop khi submit, hoặc controller dừng khi nội dung bị xóa hết.

Receiver lọc đúng conversationId và peerId, bỏ event chính mình, yêu cầu userId/streamId không rỗng và streamId ≤128. Lưu Map<streamId,expiresAt> trong bộ nhớ: true gia hạn stream thêm 4 giây; false chỉ xóa stream đó. Hiển thị “đang nhập” nếu ít nhất một stream chưa hết hạn. Một tab dừng không xóa tab khác; khi socket disconnect client xóa toàn bộ stream, không replay. Không có thứ tự/ACK bền vững cho typing; timeout là cách xóa trạng thái khi mất stop.

Typing không ghi message, không thay lastReadAt/unread, không làm reload history/list. [realtimeImpact](../../frontend/src/features/inbox/model.ts) cố ý không gán ảnh hưởng dữ liệu cho conversation:typing.

## Notification: lưu, dedup và quyền riêng tư

[NotificationsListener](../../backend/src/modules/notifications/notifications.listener.ts) nhận event nội bộ; bỏ tự tương tác (actor là recipient). LIKE/REPOST/FOLLOW dùng findExisting theo recipientId/actorId/type và postId nếu có:

- Chưa tồn tại: tạo bản ghi rồi gửi realtime.
- Có và chưa đọc: bỏ qua, không tăng bản ghi hay gửi lại.
- Có và đã đọc: touchNotification đặt isRead=false, createdAt=hiện tại, phát lại cùng id và count.

REPLY/QUOTE tạo bản ghi cho mỗi sự kiện, không dùng findExisting như ba loại trên. Đây là dedup ở listener/query; không có unique constraint Notification cho tổ hợp trên trong [contract](../../backend/src/prisma/contract.prisma), nên không khẳng định exactly-once khi listener cạnh tranh. Lỗi trong listener được catch/log, không có hàng đợi retry bền vững được cấu hình. Bài mới không PRIVATE và không parent phát post.created; listener chỉ nhận root và gửi hint feed cho follower online, không persist feed hint. Hint chỉ gồm authorId/postId, không có content/media; việc đọc bài sau đó vẫn qua kiểm tra quyền HTTP.

NotificationItem trả về:

```ts
type NotificationItem = {
  id: string;
  type: "LIKE" | "REPLY" | "REPOST" | "QUOTE" | "FOLLOW";
  isRead: boolean;
  createdAt: string;
  actor: { id: string; username: string; displayName: string; avatarUrl: string | null } | null;
  post: { id: string; content: string | null } | null;
};
```

Cả REST danh sách và socket notification:new đều gọi PostsService.canViewMany với recipient hiện tại trước mapper. [NotificationResponseMapper](../../backend/src/modules/notifications/dto/notification-response.dto.ts) mặc định canViewPost=false: post chỉ được trả khi có quyền và không isDeleted; content cắt tối đa 100 ký tự. Sau khi quote chuyển PRIVATE, người nhận mất quyền hoặc root/tác giả không khả dụng, bản ghi notification có thể còn nhưng post=null. Actor lấy từ relation và có thể null; mapper không dựa vào quyền post để xóa actor/type/id. Count vẫn đếm mọi bản ghi chưa đọc, không lọc riêng bản có preview.

REST getNotifications scope recipientId, thứ tự createdAt desc rồi id desc, limit+1; cursor base64 JSON {createdAt,id}; decode sai quay về đầu. markAsRead không thuộc recipient hoặc không tồn tại trả 404. Nếu chưa đọc, cập nhật và push count cho room user; nếu đã đọc thì trả success mà không push lại. read-all trả số bản ghi đổi trạng thái và push count=0. Không xóa notification khi preview không xem được.

Nguồn: [service](../../backend/src/modules/notifications/notifications.service.ts), [repository](../../backend/src/modules/notifications/notifications.repository.ts), [mapper](../../backend/src/modules/notifications/dto/notification-response.dto.ts), [privacy tests](../../backend/src/modules/notifications/notifications.privacy.test.ts). Preview có quyền không biến ảnh message Cloudinary thành riêng tư; đó là ranh giới khác ở [09](09-nhan-tin-va-media.md).

## Listener frontend, reconnect và dữ liệu lỡ nhịp

[App](../../frontend/src/app/app.tsx) sở hữu một socket cho user hiện tại. socket.onAny relay event thành CustomEvent mxh:realtime với detail {event,data}; connect/disconnect được relay riêng với data=null. onAny không phải hợp đồng server gửi event tên mxh:realtime. Unmount/user đổi: unbind typing, phát disconnect nội bộ, dispose recovery, gỡ listener, socket.disconnect().

[createSocketRecovery](../../frontend/src/shared/realtime/socket.ts) tránh trùng refresh bằng cờ pending; chỉ xử lý khi socket không active/connected. connect_error và “io server disconnect” kích hoạt refresh; thành công có token thì connect lại. Lỗi mạng retry backoff 1 → 2 → 4 → 8 → 16 → tối đa 30 giây; token null thì dừng. Kết nối thành công reset failure/cancel retry; dispose chặn socket sống lại sau unmount. Các lỗi transport khi socket còn active do Socket.IO tự reconnect theo cấu hình mặc định của thư viện.

[useInboxRevisions](../../frontend/src/features/inbox/use-inbox.ts) gộp các invalidation trong 120 ms, rồi đọc lại HTTP thay vì tin rằng chuỗi socket đã đầy đủ. connect tải lại counts, conversations, thread hiện tại, notifications. conversation:new-message làm mới conversations và thread nếu id khớp; conversation:read làm mới conversations; notification events làm mới notifications; count events làm mới counts. [usePages/readWindow](../../frontend/src/features/inbox/model.ts) nạp lại số trang đã mở và mergeById để giữ cửa sổ lịch sử. Shell cũng đọc lại badge khi điều hướng. Không có server replay khi offline, offset giao nhận hay đảm bảo không mất hint; HTTP là điểm khôi phục trạng thái.

## Nguồn kiểm chứng và cách cập nhật

Đã đối chiếu gateway/event-types, listener/service/repository/DTO, App và hooks cùng [gateway tests](../../backend/src/modules/gateway/events.gateway.test.ts), [typing unit](../../backend/src/modules/messaging/messaging-typing.gateway.test.ts), [typing transport fixture](../../backend/src/modules/messaging/messaging-typing.transport.test.ts), [notification tests](../../backend/src/modules/notifications/notifications.listener.test.ts), [typing client tests](../../frontend/checks/typing.test.ts), [recovery tests](../../frontend/checks/realtime.test.ts). Transport fixture có khởi động server loopback nếu chạy; lượt biên soạn này chỉ đọc source, không chạy. [Nghiệm thu 26/11/2026](../superpowers/verification/2026-11-26-messenger-acceptance.md) là bằng chứng lịch sử theo giới hạn ghi tại báo cáo, không được dùng làm kết quả kiểm thử ngày 05/12/2026.

Khi đổi event: cập nhật đồng thời constant, payload thực phát, hướng/phạm vi room, DTO nhận, relay và consumer; kiểm tra event không làm lộ preview trước tính quyền. Khi đổi auth, đối chiếu revoke/rotation và reconnect nhiều tab. Khi đổi typing, giữ khớp 2 giây/4 giây/trần tổng và kiểm tra nhiều stream, stop/disconnect/cleanup listener. Cập nhật [06](06-api-http.md), [07](07-xac-thuc-va-bao-mat.md), [09](09-nhan-tin-va-media.md) khi hợp đồng liên quan thay đổi; ghi kiểm chứng mới vào [báo cáo](verification/api-realtime-review.md).
