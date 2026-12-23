# 09. Nhắn tin trực tiếp và media

Ngày đối chiếu source: **05/12/2026**. Hợp đồng route/status/guard/throttle/DTO ở [06](06-api-http.md), bảo mật phiên ở [07](07-xac-thuc-va-bao-mat.md), payload Socket.IO và typing ở [08](08-realtime-va-thong-bao.md). Tài liệu mô tả source; không gọi DB, SMTP hoặc Cloudinary trong lượt biên soạn.

## Hội thoại trực tiếp và membership

[MessagingService](../../backend/src/modules/messaging/messaging.service.ts) chỉ tạo DIRECT cho cặp user. POST /api/v1/conversations/direct nhận {targetUserId}; không cho tự nhắn. Actor và target phải tồn tại, isActive=true và isEmailVerified=true. directKey là hai userId sort rồi join dấu hai chấm; tìm trước, nếu chưa có thì transaction tạo Conversation và hai ConversationParticipant. directKey unique trong [contract](../../backend/src/prisma/contract.prisma) chặn cặp bị nhân đôi khi cạnh tranh; lỗi tạo được xử lý bằng tìm lại, nếu vẫn không có trả 409. Request thành công vẫn 201 khi trả hội thoại có sẵn.

ConversationResponse chỉ có participant là người kia, lastMessage hoặc null, unreadCount của viewer, updatedAt, id và type=DIRECT; không có mảng toàn bộ member ở wire DTO. Không có HTTP tạo nhóm, thêm/xóa thành viên, block user hoặc xóa hội thoại. Kiểm tra active/verified của hai bên diễn ra lúc mở/tạo direct; các thao tác gửi/đọc/typing về sau kiểm tra membership và phiên người gọi, không có kiểm tra mới cho trạng thái active của đối phương trong MessagingService.sendMessage.

[MessagingRepository](../../backend/src/modules/messaging/messaging.repository.ts) tìm membership qua khóa (conversationId,userId):

| Thao tác                                 | Nếu không phải thành viên                       |
| ---------------------------------------- | ----------------------------------------------- |
| GET conversation chi tiết                | 404 “không tồn tại hoặc bạn không có quyền xem” |
| POST upload-signature của hội thoại      | gọi getConversation trước nên cùng nhánh 404    |
| GET messages / POST messages / POST read | 403 tương ứng xem/gửi/cập nhật                  |
| conversation:typing                      | membership lỗi được gateway bỏ qua, không relay |

Conversation list chỉ truy vấn hội thoại có participant.userId bằng viewer. Client không được tự cung cấp senderId trong SendMessageDto; senderId lấy từ CurrentUser. Route param không có pipe định dạng CUID, nhưng quyền vẫn do membership kiểm tra.

## Phân trang, lastMessage và chưa đọc

ConversationPaginationDto có cursor string tùy chọn, limit integer 1–50 mặc định 20. Service message có fallback 30 nếu gọi nội bộ thiếu limit, nhưng HTTP DTO đã gán 20. Cả danh sách hội thoại/history trả {data,nextCursor,hasMore}.

| Danh sách     | Truy vấn/thứ tự                                                                        | Cursor                                                                              |
| ------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Conversations | updatedAt desc, id desc, lấy limit+1; lastMessage mới nhất cho mỗi hội thoại           | base64 JSON {updatedAt,id} của hội thoại cuối trang khi có thêm                     |
| Messages      | createdAt desc, id desc trong DB, lấy limit+1 rồi đảo trang thành cũ → mới để hiển thị | base64 JSON {createdAt,id} của message đầu trang trả về (cũ nhất trang) khi có thêm |

Decode cursor sai bỏ qua và bắt đầu từ trang đầu. Client cần truyền nguyên nextCursor và URL-encode, không tự suy thứ tự từ id. updatedAt hội thoại đổi khi có tin mới, nên trang conversation là danh sách sống, không phải snapshot cố định giữa các request. [Frontend pagePath](../../frontend/src/features/inbox/model.ts) luôn gửi limit=20; usePages prepend lịch sử cũ và merge theo id, refresh tải lại độ sâu đã mở.

Trang hội thoại tải lastMessage theo lô bằng SELECT DISTINCT ON conversationId, unread theo lô và media theo lô; không gọi một truy vấn ảnh cho từng dòng trong đường list đã tối ưu. Chi tiết direct/detail vẫn có thể gọi truy vấn lastMessage/unread riêng. Ảnh trong history và lastMessage dùng cùng MessageResponse mapper và order tăng dần.

Unread là **số message**, không phải số hội thoại có tin mới: senderId khác viewer, và nếu lastReadAt có giá trị thì createdAt > lastReadAt. Các query count không lọc deletedAt trong source hiện tại; không được mô tả message đã xóa tự biến mất khỏi unread. Chưa đọc tổng cộng được tính từ mọi participant của viewer. Tin gửi bởi chính mình không tăng unread của mình.

POST /conversations/:id/read đặt lastReadAt=Temporal.Now.instant() của server, không nhận messageId/readAt client. Sau update tính lại tổng unread, trả {success:true,conversationId,unreadCount}; socket phát conversation:unread-count và conversation:read chỉ về room người đọc. Đây là đồng bộ read giữa các tab của mình, không phải biên nhận “đối phương đã xem”. Read đánh dấu qua thời điểm server xử lý; không phải mốc chính xác message cuối mà client chứng minh đã nhìn.

[Thread](../../frontend/src/features/inbox/thread.tsx) chỉ tự mark-read khi document đang hiển thị, đang ở cuối log (cách cuối <48px), history tải xong và không lỗi, có readKey mới chưa đánh dấu. Người dùng đang tải tin cũ hoặc tab ẩn không tự đánh dấu. Khi có lỗi read, UI có thử lại. Không có cam kết xử lý thứ tự readAt đơn điệu cho các request cạnh tranh vì repository update trực tiếp timestamp được truyền vào.

Nguồn: [DTO pagination](../../backend/src/modules/messaging/dto/conversation-pagination.dto.ts), [service](../../backend/src/modules/messaging/messaging.service.ts), [repository](../../backend/src/modules/messaging/messaging.repository.ts), [usePages](../../frontend/src/features/inbox/use-inbox.ts), [Thread](../../frontend/src/features/inbox/thread.tsx).

## Gửi tin và chống trùng bền vững

POST /api/v1/conversations/:id/messages nhận:

```json
{
  "body": "Lời nhắn tùy chọn",
  "clientMessageId": "stable-id-for-this-send",
  "media": [
    {
      "publicId": "mxh/USER_ID/messages/ASSET_ID",
      "version": 1796428800,
      "signature": "UPLOAD_RESPONSE_SIGNATURE"
    }
  ]
}
```

body tùy chọn string tối đa 2.000; service trim và yêu cầu body không rỗng hoặc media có phần tử. Tối đa 5 ảnh. clientMessageId bắt buộc string không rỗng ≤128. Service không trim clientMessageId; frontend tự sinh chuỗi hex ngẫu nhiên 16 byte. Text-only lưu type=TEXT; có media lưu type=IMAGE kể cả có caption; body DB vẫn string, tin chỉ ảnh lưu chuỗi rỗng. Không có loại VIDEO/FILE trong message hiện tại.

Thứ tự xử lý:

1. Kiểm tra participant và text/media cơ bản.
2. Tìm Message theo **(senderId,clientMessageId)**. Nếu có cùng conversationId, trả lại Message kèm media ngay, không gọi lại verifier và không phát socket. Nếu khác conversationId, trả 409.
3. Nếu chưa có, xác minh ảnh qua MessageMediaService (gọi metadata Cloudinary trước transaction).
4. Transaction kiểm tra lại ID đã có, khóa từng publicId theo thứ tự sort, từ chối nếu đã có MessageMediaDeletion; tạo Message + toàn bộ MessageMedia, cập nhật Conversation.updatedAt và commit.
5. Chỉ khi created=true: phát conversation:new-message về cả hai user rooms, rồi conversation:unread-count cho người nhận. Trả Message (201).
6. Nếu insert cạnh tranh/lỗi, service tìm lại ID đã lưu; cùng conversation thì trả lại, nếu không tìm được trả 409 “Không thể gửi tin nhắn...”. BadRequestException từ ảnh đã bị reserve được giữ là 400.

Nguồn: [sendMessage](../../backend/src/modules/messaging/messaging.service.ts), [createMessage](../../backend/src/modules/messaging/messaging.repository.ts), [unique constraints](../../backend/src/prisma/contract.prisma). Unique (senderId,clientMessageId) bền vững qua process restart, khác HTTP Idempotency-Key cache RAM 5 phút. Cùng key trong cùng hội thoại trả bản ghi cũ **không so body/media fingerprint**; muốn gửi nội dung mới phải dùng clientMessageId mới. Service vẫn kiểm tra membership/text cơ bản trước khi trả bản cũ. Không coi key là chữ ký bảo vệ nội dung.

MessageMedia.publicId unique toàn bảng và (messageId,order) unique: một asset không được gắn vào hai Message. Cùng ảnh đã upload có thể retry tin cũ; dùng ID gửi mới để gắn lại cùng publicId có thể thất bại và trả 409 nếu không có bản ghi tương ứng để phục hồi. Prefix ảnh thuộc user, không gắn conversationId; chữ ký cấp sau membership không làm asset chỉ dùng được riêng hội thoại đã cấp chữ ký. Khi dùng ở hội thoại khác, người gửi vẫn phải có membership.

Lưu tin và phát socket là hai bước: lỗi sau commit có thể làm HTTP/socket không phản ánh đầy đủ ngay; không có transactional outbox/ACK exactly-once. Retry clientMessageId trả tin đã lưu và không phát lại event, nên consumer cần HTTP refresh khi reconnect. Điều được bảo đảm bằng ràng buộc DB là chống tạo thêm bản Message cùng sender/clientMessageId, không phải giao nhận socket bền vững.

## Upload ảnh và mức xác minh

POST /api/v1/conversations/:id/media/upload-signature (J, kiểm tra membership, 201) gọi MediaService.generateUploadSignature("messages",userId,"image"). Response gồm signature,timestamp,apiKey,cloudName,folder,resourceType. folder=mxh/USER_ID/messages; timestamp giây Unix; chữ ký cấp upload được ký trên folder và timestamp. API chung GET /media/upload-signature chỉ nhận avatars/banners/posts, không messages.

[Frontend uploadMessageImage](../../frontend/src/features/inbox/media.ts) gửi trực tiếp multipart tới Cloudinary image/upload với file, api_key, timestamp, signature, folder; XMLHttpRequest để có progress, timeout 120.000 ms và AbortSignal. Đọc phản hồi public_id/version/signature, đổi sang publicId/version/signature cho SendMessageDto. Không đưa secret vào frontend. Chữ ký phản hồi upload khác chữ ký folder/timestamp dùng để xin phép upload.

[MessageMediaService.verify](../../backend/src/modules/messaging/message-media.service.ts) thực hiện cho từng ảnh theo thứ tự input:

| Kiểm tra               | Chi tiết thực tế                                                                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Giới hạn số lượng      | tối đa 5; publicId không lặp trong request                                                                                                               |
| Chủ thể                | publicId bắt đầu mxh/USER_ID/messages/                                                                                                                   |
| Chữ ký phản hồi        | SHA-1 của chuỗi public_id=PUBLIC_ID&version=VERSION nối CLOUDINARY_API_SECRET; đối chiếu signature                                                       |
| Metadata từ Cloudinary | public_id và version phải khớp; resource_type=image; type=upload                                                                                         |
| Bytes/kích thước       | bytes,width,height đều Number.isSafeInteger; bytes >0 và ≤10×1024×1024; width,height >0                                                                  |
| Định dạng              | jpg,jpeg,png,webp,gif                                                                                                                                    |
| URL và thứ tự lưu      | server tự dựng https://res.cloudinary.com/CLOUD/image/upload/vVERSION/PUBLIC_ID; order là index trong mảng, không tin URL/kích thước/order do client gửi |

10 MB ở UI được triển khai chính xác là **10 MiB = 10.485.760 byte**. Client kiểm tra MIME khai báo/bytes để phản hồi sớm; server dùng metadata thật, không dựa vào File.type của trình duyệt. Promise.all xác minh nhiều ảnh; lỗi một ảnh không tạo transaction Message dở dang. Lỗi metadata/Cloudinary chưa chắc là lỗi DTO 400: exception không được bắt có thể qua filter thành 500 tổng quát. Cấu hình thiếu cloud/secret cũng là lỗi server, không phải “ảnh người dùng sai”.

Ảnh trả về có {id,publicId,url,width,height,format,bytes,order}. Không trả signature upload cho người nhận. Message đã deleted trả body=null, media=[], nhưng hiện không có endpoint sửa/xóa message để người dùng chủ động thu hồi. URL Cloudinary là **công khai**: người có URL có thể xem ảnh ngoài API membership. Source không có authenticated delivery, URL hết hạn, mã hóa đầu cuối hay quét malware; không suy ra các đặc tính này từ kiểm tra chữ ký.

Media khác có mức xác minh khác: [MediaService.verifyMediaItems](../../backend/src/modules/media/media.service.ts) cho posts kiểm tra chữ ký/prefix/duplicate nhưng không lấy metadata thật; audio dùng Cloudinary video resource. Profile kiểm tra cặp URL/publicId đúng cloud/prefix user và cấu trúc URL, không kiểm tra metadata/signature phản hồi. Xem [07](07-xac-thuc-va-bao-mat.md) để tránh áp giới hạn ảnh chat lên media post.

## Composer, retry và xem ảnh

[useMessageMedia](../../frontend/src/features/inbox/use-message-media.ts) giữ danh sách File, object URL preview, progress và trạng thái queued/uploading/ready/error trong RAM. uploadAll đi tuần tự qua ảnh và tái sử dụng item.uploaded đã thành công. Nếu ảnh giữa nhóm lỗi, caption và ảnh ready được giữ; retry ảnh lỗi không upload lại ảnh ready. Gửi Message chỉ diễn ra sau khi mọi ảnh thành công. Bỏ ảnh hủy upload liên quan và revoke object URL; rời màn hình/unmount hủy transfers và revoke previews.

[messageDraft](../../frontend/src/features/inbox/model.ts) giữ cùng clientMessageId khi body đã trim và danh sách media có cùng thứ tự JSON như lần trước; sửa caption/đổi ảnh/thứ tự tạo ý định gửi mới. [Thread](../../frontend/src/features/inbox/thread.tsx) giữ pendingDraft khi gửi lỗi, không xóa caption/ảnh; khóa soạn và chọn/bỏ ảnh trong lúc submit để không xóa nhầm bản mới. Thành công merge theo message.id, reload history, xóa draft/attachments.

Chỉ draft text được lưu sessionStorage theo mxh:draft:message:USER_ID:CONVERSATION_ID, best effort khi storage dùng được. File, upload response và pending clientMessageId không được phục hồi bền vững sau reload/rời màn hình; retry ổn định áp dụng khi pending draft vẫn còn trong component. Không cam kết reload sau mất phản hồi vẫn tự retry cùng clientMessageId. [App](../../frontend/src/app/app.tsx) hạ phiên về user=null khi invalidate, làm unmount vùng inbox và bỏ draft/ảnh đang giữ trong component; draft text sessionStorage có khóa theo userId và không thấy lệnh xóa toàn bộ draft khi logout trong App. Vì vậy không khẳng định logout xóa sạch text đã lưu trong tab. Đồng bộ nhiều tab xem [07](07-xac-thuc-va-bao-mat.md).

[MessageMedia viewer](../../frontend/src/features/inbox/message-media.tsx) hiển thị nhóm ảnh theo thứ tự; mở ảnh lớn, chuyển bằng trái/phải, đóng bằng Escape và trả focus về ảnh đã mở. [Danh sách hội thoại](../../frontend/src/features/inbox/messages/index.tsx) ưu tiên body; tin chỉ ảnh dùng mô tả số ảnh và tiền tố người gửi phù hợp. Đây là hành vi từ source, không phải kết quả kiểm tra thị giác trong lượt này.

## Liên kết web trong tin nhắn — bổ sung 17/12/2026

[Thread](../../frontend/src/features/inbox/thread.tsx) dùng [LinkedText/LinkPreview](../../frontend/src/features/links/preview.tsx) cho nội dung tin và ô soạn. Link đầu có thẻ metadata; tin đã xóa không giữ thẻ cũ. Gửi tin vẫn dùng `body/clientMessageId/media` hiện có; không thêm loại tin hoặc ghi thumbnail vào MessageMedia. Lịch sử được dựng thẻ khi đọc lại, không cần event realtime metadata riêng. ResizeObserver theo kích thước danh sách chỉ cuộn theo khi người đọc đang ở cuối. Xem [API/cache và giới hạn](link-previews.md).

## Cleanup ảnh chưa gắn: khóa, reservation và retry

[Script](../../backend/src/scripts/purge-message-media.ts) được khai báo bởi [backend/package.json](../../backend/package.json) dưới tên purge:message-media. Mặc định dry-run; --apply mới xóa. **Ngay cả dry-run cũng khởi tạo app/DB và liệt kê Cloudinary**, nên không chạy để viết tài liệu này. Ví dụ lệnh cho vận hành trong môi trường đã chuẩn bị, không phải lệnh đã thực thi ở đây:

```sh
npm run purge:message-media -w backend
npm run purge:message-media -w backend -- --apply
```

[MessagingService.purgeUnusedMedia](../../backend/src/modules/messaging/messaging.service.ts) đặt ngưỡng before=hiện tại trừ 24 giờ và nối [purgeMessageMedia](../../backend/src/modules/messaging/message-media-cleanup.ts) với DB/Cloudinary:

1. Đọc MessageMediaDeletion status=PENDING trước, phân trang theo publicId (mỗi lô 500), retry kể cả asset không còn trong inventory hoặc không còn thỏa tuổi. Chỉ prefix khớp mxh/USER_ID/messages/ASSET mới được xử lý.
2. Liệt kê Cloudinary image/upload prefix mxh/, max_results=500, theo next_cursor; lọc folder messages. Chọn createdAt **nhỏ hơn** before, bỏ ID đã retry để không xử lý hai lần.
3. Mỗi ứng viên tăng candidates. Trong dry-run dừng ở đây: **không gọi reserve, không kiểm tra tham chiếu MessageMedia**, nên candidates không phải số orphan chắc chắn và có thể gồm ảnh đang được dùng.
4. Trong --apply: reserveMediaDeletion lấy pg_advisory_xact_lock(hashtextextended(publicId,0)) trong transaction. Nếu MessageMedia còn tham chiếu → false, không xóa; nếu status đã DELETED → false; nếu chưa có reservation thì tạo PENDING; PENDING cũ không có tham chiếu được retry.
5. Nhả transaction rồi gọi Cloudinary destroy với resource_type=image, invalidate=true. Chấp nhận kết quả ok hoặc not found, sau đó complete thành DELETED. Không giữ transaction DB trong lúc gọi dịch vụ cloud.
6. Một lỗi reserve/remove/complete tăng failed rồi tiếp tục ảnh sau. Reservation PENDING còn lại để lần sau thử; script đặt exitCode=1 nếu failed>0 và đóng app trong finally. Lỗi ở iterator liệt kê inventory/pending không nằm trong catch từng ảnh, có thể làm cả lượt script lỗi.

```mermaid
flowchart TD
  A[Ảnh ứng viên cũ hoặc reservation PENDING] --> B[Khóa publicId trong transaction]
  B --> C{MessageMedia đang tham chiếu?}
  C -- Có --> D[Bỏ qua]
  C -- Không --> E{Đã DELETED?}
  E -- Có --> D
  E -- Không --> F[Lưu/giữ PENDING rồi commit]
  F --> G[Xóa Cloudinary ngoài transaction]
  G -- Thành công hoặc not found --> H[Đặt DELETED]
  G -- Lỗi --> I[Giữ PENDING để retry]
```

Tạo Message lấy **cùng khóa** trên publicId, sort các ảnh trước khi khóa; nếu có reservation bất kỳ status thì báo 400 “Ảnh đã hết hạn, vui lòng chọn và tải lại ảnh”. Do vậy nếu send thắng khóa và commit tham chiếu, cleanup bỏ qua; nếu cleanup reserve trước, send không tạo message trỏ ảnh đã/đang xóa. Reservation tồn tại cả sau DELETED để chặn gắn lại ID cũ. Hai worker cleanup chưa có lease/claim owner riêng cho PENDING; không mô tả cơ chế này là khóa độc quyền suốt cuộc gọi cloud. Destroy chấp nhận not found giúp retry khi lần trước đã xóa cloud nhưng chưa complete DB.

Scope cleanup này là ảnh chưa có MessageMedia tham chiếu, không tự purge lịch sử Message hay retention DB; không tự gỡ media được dùng. Việc có script không chứng minh đã có cron/scheduler cài trên máy chủ. Kết quả JSON là {dryRun,candidates,deleted,failed}; deleted chỉ tăng khi remove và complete thành công, không tăng cho ảnh reserve=false. Không xóa ngay asset lúc người dùng bỏ ảnh khỏi composer: ảnh upload rồi bỏ được xử lý qua quy trình này sau ngưỡng.

## Typing nhiều stream và khôi phục dữ liệu

Typing dùng cùng socket đã xác thực, C→S {conversationId,isTyping}; S→C thêm userId và streamId=socket.id. Heartbeat từ input tối đa 2 giây; receiver hết hạn từng stream sau 4 giây. Dừng một tab chỉ xóa stream của tab đó; mất socket xóa mọi stream ở client. Chọn ảnh/upload không làm typing. Không ghi DB, tăng unread hay reload lịch sử. Gateway xác minh phiên/membership mỗi event qua limiter, giới hạn tổng 30/10 giây; stop vẫn chịu trần tổng. Hợp đồng đầy đủ và reconnect ở [08](08-realtime-va-thong-bao.md).

Dữ liệu message được khôi phục từ HTTP khi connect hoặc nhận event mới; socket là tín hiệu cập nhật, không phải log bền vững. [realtimeImpact/useInboxRevisions](../../frontend/src/features/inbox/model.ts) gộp invalidation qua [hook](../../frontend/src/features/inbox/use-inbox.ts). Không có giao nhận offline/đã gửi/đã xem dạng trạng thái lưu riêng trong Message DTO ngoài createdAt/editedAt/deletedAt.

## Kiểm chứng, nguồn và cách cập nhật

Nguồn chính: [controller](../../backend/src/modules/messaging/messaging.controller.ts), [DTO input](../../backend/src/modules/messaging/dto/send-message.dto.ts), [DTO output](../../backend/src/modules/messaging/dto/messaging-response.dto.ts), [service](../../backend/src/modules/messaging/messaging.service.ts), [repository](../../backend/src/modules/messaging/messaging.repository.ts), [verifier](../../backend/src/modules/messaging/message-media.service.ts), [cleanup](../../backend/src/modules/messaging/message-media-cleanup.ts), [media integration](../../backend/src/modules/media/media.service.ts), [contract](../../backend/src/prisma/contract.prisma), toàn bộ source frontend inbox được dẫn ở trên.

Đã đọc các ca liên quan trong [messaging unit](../../backend/src/modules/messaging/messaging.service.test.ts), [media verifier unit](../../backend/src/modules/messaging/message-media.service.test.ts), [cleanup unit](../../backend/src/scripts/purge-message-media.test.ts), [DB integration](../../backend/src/testing/integration/messaging.integration.ts), [client media tests](../../frontend/checks/inbox-media.test.ts), [typing tests](../../frontend/checks/typing.test.ts). DB integration/mock metadata và browser fixture không thay thế upload cloud thật. [Nghiệm thu 26/11/2026](../superpowers/verification/2026-11-26-messenger-acceptance.md) ghi một lượt lịch sử có môi trường riêng; [thiết kế cùng ngày](../superpowers/specs/2026-11-26-messenger-images-typing-design.md) là ý định lúc thiết kế. Không dùng các phát biểu “chưa có IMAGE/cleanup” trong phần nền tảng lịch sử làm hiện trạng ngày 05/12/2026.

Khi thay messaging: so controller/DTO, membership, cursor order, readAt/count SQL, unique sender/clientMessageId và media, các event phát sau commit, client retry draft. Khi thay media: so cùng lúc giới hạn byte/format ở client và verifier server, metadata/URL, khóa send/cleanup, reservation và nhánh retry; cập nhật [06](06-api-http.md)/[07](07-xac-thuc-va-bao-mat.md)/[08](08-realtime-va-thong-bao.md). Kiểm tra liên kết và các ca cạnh tranh trong test source; chỉ chạy integration/live khi được phép trên môi trường thử riêng. Kết quả biên soạn và giới hạn ở [báo cáo](verification/api-realtime-review.md).
