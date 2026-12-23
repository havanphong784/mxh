# Xem trước liên kết web trong bài viết và tin nhắn

Đối chiếu mã nguồn ngày **17/12/2026**. Chức năng dùng chung cho bài viết, bài trích dẫn và tin nhắn, cả khi đang soạn nội dung và khi đọc lại. Xem [hướng dẫn sử dụng](02-huong-dan-su-dung.md), [API HTTP](06-api-http.md) và [frontend](10-frontend-va-giao-dien.md).

## Hành vi người dùng

- Nhập hoặc dán liên kết bắt đầu bằng `http://`, `https://` hoặc `www.`. Các liên kết hợp lệ trong phần chữ bấm được; mỗi nội dung có một thẻ xem trước cho liên kết đầu tiên.
- Thẻ hiển thị tên website, tiêu đề, mô tả và ảnh nếu lấy được. Bấm thẻ hoặc liên kết mở website trong tab mới, giữ URL người dùng đã chia sẻ, kể cả fragment `#...`.
- Khi thay hoặc xóa link, thẻ theo link hiện tại; kết quả tải cũ không ghi đè thẻ mới. Tin đã xóa và bài không khả dụng không hiển thị thẻ từ nội dung cũ.
- Trang không có metadata dùng tên miền làm tiêu đề. Trang không truy cập được, bị chặn hoặc tải quá giới hạn vẫn có thẻ tên miền để mở link. Ảnh lỗi được ẩn.
- Đăng bài và gửi tin không chờ metadata. Văn bản và giới hạn tệp đính kèm giữ nguyên; thẻ web không tính là một ảnh upload của bài/tin.

Nguồn: [tách liên kết](../../frontend/src/features/links/model.ts), [thẻ và phần chữ](../../frontend/src/features/links/preview.tsx), [PostCard/EditPost](../../frontend/src/features/social/post.tsx), [Composer](../../frontend/src/features/social/composer.tsx), [Thread](../../frontend/src/features/inbox/thread.tsx).

## Luồng xử lý và lưu trữ

```mermaid
sequenceDiagram
  participant UI as Bài viết / tin nhắn / ô soạn
  participant Card as LinkPreview
  participant API as LinksController / LinksService
  participant Web as Website bên ngoài
  UI->>Card: Văn bản hiện tại
  Card->>Card: Chọn link đầu; gần vùng xem; đợi 450 ms
  Card->>API: GET /api/v1/links/preview?url=...
  alt Có cache còn hạn hoặc lượt tải cùng URL
    API->>API: Dùng kết quả hoặc Promise đang chờ
  else Còn suất tải đồng thời
    API->>API: Kiểm URL, DNS/IP và ghim địa chỉ kết nối
    API->>Web: GET HTML; kiểm lại mỗi chuyển hướng
    Web-->>API: HTML hoặc lỗi
    API->>API: Trích metadata và lưu đệm
  end
  API-->>Card: preview hoặc null
  Card->>Card: Chỉ cập nhật nếu thẻ còn được sử dụng
  Note over UI,Web: Đăng bài/gửi tin là request riêng; không chờ luồng này
```

Backend lấy tiêu đề theo thứ tự `og:title` → `twitter:title` → HTML `title` → tên miền; mô tả theo `og:description` → `twitter:description` → `description`; ảnh theo `og:image` → `twitter:image`. `og:site_name` cung cấp tên website, thiếu thì dùng hostname. Parser parse5 giải mã HTML entities, hỗ trợ ảnh tương đối theo URL trang sau chuyển hướng; không chạy JavaScript. Tiêu đề giới hạn 300 ký tự, mô tả 500, tên website 100. URL từ `og:url` hoặc canonical không thay liên kết người dùng bấm.

Metadata được tải khi hiển thị và lưu đệm trong RAM, không ghi vào `Post`, `Message`, `PostMedia` hay `MessageMedia`. Không có migration hoặc trường request mới cho create/update post và send message. Nội dung cũ có link cũng dùng được chức năng này khi đọc lại; metadata có thể thay đổi khi cache hết hạn.

| Nơi lưu đệm            | Giới hạn và thời hạn                                                                            | Hệ quả                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Backend `LinksService` | Tối đa 500 mục; thành công 1 giờ, thất bại 1 phút; tối đa 8 URL đang tải; gộp lượt tải cùng URL | Cache theo process, restart mất cache; các replica không chia sẻ cache hoặc số lượt tải             |
| Frontend `preview.tsx` | Tối đa 200 mục; Promise được dùng lại trong 1 phút                                              | Dùng chung trong phiên trang, reload tạo cache mới; có thể dùng lại kết quả null trong thời hạn này |

Frontend dùng `IntersectionObserver` với khoảng đệm 200 px và chờ 450 ms trước khi tải, hạn chế request cho thẻ ngoài vùng xem và link đang được gõ. Cleanup bỏ timer và kết quả đến muộn; request đã bắt đầu có thể tiếp tục để thẻ khác dùng cache. `ResizeObserver` trong Thread giữ vị trí ở tin mới nhất khi thẻ lớn lên, chỉ khi người đọc đang ở cuối hội thoại.

Nguồn: [LinksModule](../../backend/src/modules/links/links.module.ts), [controller](../../backend/src/modules/links/links.controller.ts), [service](../../backend/src/modules/links/links.service.ts), [bộ tải/parser](../../backend/src/modules/links/link-preview.ts), [component](../../frontend/src/features/links/preview.tsx).

## Hợp đồng API

`GET /api/v1/links/preview?url={URL đã encode}` là endpoint công khai, không có guard danh tính; vẫn qua throttle toàn cục, handler giới hạn **120 request / 60.000 ms** theo tracker hiện có. Khách đọc bài công khai có thể lấy xem trước mà không cần đăng nhập. Đây là API nhận URL độc lập, không cấp quyền đọc bài/tin trong MXH.

Query `url` bắt buộc là string, tối đa 2.048 ký tự. `www.` được frontend chuẩn hóa thành HTTPS trước khi gọi; client API gọi trực tiếp cần URL HTTP(S) đầy đủ. Thiếu/sai kiểu/quá dài hoặc có query không khai báo bị ValidationPipe từ chối `400`. URL không được bộ tải chấp nhận, lỗi DNS/HTTP, hết thời gian hoặc hết 8 suất tải trả `200` với `{ "preview": null }`; vượt throttle trả `429` theo filter chung.

Ví dụ gọi và response minh họa:

```bash
curl --get 'http://localhost:5000/api/v1/links/preview' \
  --data-urlencode 'url=https://example.com/'
```

```json
{
  "preview": {
    "url": "https://example.com/",
    "title": "Example Domain",
    "description": null,
    "image": null,
    "siteName": "example.com"
  }
}
```

`preview.url` là URL trang sau chuyển hướng, bỏ fragment; `title` và `siteName` luôn là string khi có preview, `description` và `image` có thể null. Frontend dùng URL gốc làm `href` của thẻ. Response Post/Message và payload Socket.IO không bổ sung metadata web.

## Giới hạn mạng và bảo mật

Bộ tải backend chỉ cho HTTP(S), cổng 80/443 và URL tối đa 2.048 ký tự, từ chối thông tin đăng nhập trong URL, hostname nội bộ/đặc biệt và địa chỉ IP không phải public unicast. Mỗi câu trả lời DNS phải chỉ chứa địa chỉ được chấp nhận; kết nối ghim vào một địa chỉ đã kiểm tra, giữ Host/TLS hostname gốc để tránh DNS rebinding. Mỗi đích chuyển hướng đều được kiểm lại. Không gửi cookie, access token hoặc header xác thực của MXH tới website đích.

Mỗi lượt tải có hạn **6 giây cho cả chuỗi**, tối đa **3 chuyển hướng**, đọc tối đa **1 MiB tới hết head HTML** rồi dừng, chỉ nhận response 2xx có `text/html` hoặc `application/xhtml+xml`. Request yêu cầu `Accept-Encoding: identity`; nội dung nén khác identity bị từ chối. SAX parser nhận diện thẻ kết thúc head qua nhiều chunk và không nhầm chuỗi `</head>` trong script/comment. Body lớn hoặc Content-Length lớn không tự làm mất metadata đã nằm trong head; head vượt mức vẫn bị từ chối. Trang cần đăng nhập, chống bot hoặc chỉ dựng metadata bằng JavaScript có thể chỉ hiện tên miền. Nội dung được đọc dưới dạng UTF-8; chưa có cơ chế chuyển mã theo charset của trang.

Ảnh metadata không được backend proxy hoặc lưu Cloudinary; trình duyệt tải trực tiếp với `referrerPolicy="no-referrer"`. URL ảnh được kiểm cú pháp/chính sách URL ở backend, nhưng việc phân giải DNS và tải ảnh do trình duyệt thực hiện. Không coi bước kiểm DNS của trang HTML là kiểm toàn bộ đích tải ảnh; máy chủ ảnh vẫn có thể thấy IP trình duyệt. Thẻ chỉ hiển thị metadata và mở website, không nhúng toàn trang bằng iframe.

Nguồn: [webUrl/isPublicAddress/fetchPreview](../../backend/src/modules/links/link-preview.ts), [throttle tracker](../../backend/src/common/guards/tiered-throttler.guard.ts), [bootstrap/ValidationPipe](../../backend/src/index.ts).

## Vận hành và kiểm chứng

Không cần thêm biến môi trường hay API key. Backend cần DNS và kết nối HTTP(S) ra Internet; nếu môi trường chặn outbound, thẻ dùng tên miền. Khởi động lại backend xóa cache; tải lại metadata sau hết hạn có thể làm thẻ đổi nội dung. Cache/throttle trong RAM không tạo giới hạn chung cho nhiều instance. Các mức giới hạn hiện được khai báo trong source, chưa có cấu hình runtime riêng hoặc nút làm mới cache.

```bash
npm run test:links -w backend
npm test -w frontend
# Chạy frontend trước; cài Chromium nếu môi trường chưa có:
npx playwright install chromium --only-shell
npm run dev -w frontend
# Trong terminal khác:
MXH_TEST_URL=http://localhost:3000 npm run test:browser -w frontend
```

[Backend unit fixtures](../../backend/src/modules/links/links.test.ts) kiểm IP/URL, parser, redirect, loại/kích thước response, head chia chunk/UTF-8, script/comment giả thẻ đóng, body lớn, cache/gộp request và DNS bị chặn. [Frontend unit](../../frontend/checks/links.test.ts) kiểm tách URL, dấu câu và chọn link đầu. [Browser fixtures](../../frontend/checks/links-browser.mjs), được gọi từ [harness chung](../../frontend/checks/browser.test.mjs), kiểm bảng tin, ô soạn, kết quả cũ, fallback, gửi bài/tin, tin đã xóa và bố cục 390 px. Fixture không chứng minh mọi website bên ngoài hỗ trợ bot hoặc có metadata hợp lệ. Kết quả kiểm tra đã thực hiện và phạm vi cập nhật tài liệu được ghi tại [báo cáo ngày 17/12](verification/2026-12-17-link-previews.md).

Khi cập nhật, đối chiếu đồng thời bộ tách URL, component/cache, controller/DTO, bộ tải/parser, service và các test; đồng bộ [06](06-api-http.md), [07](07-xac-thuc-va-bao-mat.md), [10](10-frontend-va-giao-dien.md), [12](12-kiem-thu-va-chat-luong.md) và [phụ lục tooling](reference/tooling.md). Nếu bổ sung lưu bền hoặc proxy ảnh, cần mô tả thêm schema, quyền, vòng đời và giới hạn mạng tương ứng.
