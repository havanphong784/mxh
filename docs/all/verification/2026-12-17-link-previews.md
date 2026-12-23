# Cập nhật và kiểm chứng xem trước liên kết — 17/12/2026

## Phạm vi và nguồn

Đối chiếu chức năng đã triển khai tại [LinksModule](../../../backend/src/modules/links/links.module.ts), [controller/query](../../../backend/src/modules/links/links.controller.ts), [service/cache](../../../backend/src/modules/links/links.service.ts), [bộ tải/parser](../../../backend/src/modules/links/link-preview.ts), [component](../../../frontend/src/features/links/preview.tsx), [URL model](../../../frontend/src/features/links/model.ts) và các caller PostCard/Composer/Thread. Không thay đổi schema/migration hoặc payload Socket.IO.

Đã bổ sung [chuyên đề](../link-previews.md), đồng bộ các tài liệu gốc 01–05 và các phần sản phẩm, sử dụng, kiến trúc, backend, HTTP API, bảo mật, nhắn tin, frontend, kiểm thử, truy vết và giới hạn trong docs/all. Phụ lục tooling được sinh lại riêng từ ba manifest với mốc 17/12/2026; kiểm kê file chỉ bổ sung mười file của chức năng, giữ nguyên baseline 05/12. Không tái biên soạn thiết kế hệ thống, spec, plans hoặc báo cáo lịch sử; không sửa các file có sẵn trong docs/report-review-2026-12-16.

## Lỗi YouTube và kết quả thực tế

URL người dùng cung cấp: [video YouTube](https://www.youtube.com/watch?v=Qx_hdUnEcd8). Bộ tải cũ báo `Page too large`: HTML quan sát được khoảng 1,5 MB, vượt mức 1 MiB dù metadata hợp lệ nằm trong head. Đã chuyển sang SAX parser đọc tới thẻ đóng head và dừng kết nối, vẫn giữ hạn byte/thời gian/redirect và kiểm DNS/IP.

Sau sửa, `fetchPreview` của đúng URL trả tiêu đề “THIÊN TÀI không phải BẨM SINH: 3 bước tái cấu trúc NÃO BỘ của bạn | Hack Não”, mô tả, siteName YouTube và thumbnail `https://i.ytimg.com/vi/Qx_hdUnEcd8/maxresdefault.jpg`. Endpoint backend đang chạy `GET /api/v1/links/preview` cũng trả metadata và URL ảnh này. Kiểm tra URL thumbnail tại thời điểm chạy trả **200**, `image/jpeg`. Đây là kiểm tra một website/video thực tế, không phải cam kết mọi link YouTube hoặc mọi trang ngoài đều truy cập được. Không nhúng video/iframe.

## Kiểm tra ứng dụng

- Trước sửa bộ tải: `npm test`, `npm run build`, ESLint riêng hai workspace và browser fixture suite đã qua, gồm links-browser trong harness chung; browser kiểm bố cục 390 px và luồng gửi bài/tin với metadata fixture.
- Sau sửa bộ tải YouTube: chạy lại `npm run test:links -w backend` (4 test qua, có thêm nhánh body lớn, split UTF-8/head và script/comment), `npm run build` và `npm run lint -w backend`.
- Không chạy lại browser/DB integration/live/cloud acceptance cho thay đổi chỉ ở bộ tải backend. Kiểm tra thumbnail thực tế ở trên dùng HTTP trực tiếp, không chứng minh ảnh đã hiển thị trên mọi trình duyệt/thiết bị của người dùng.
- Lint toàn repository ở lượt triển khai trước bị chặn bởi format có sẵn trong `docs/report-review-2026-12-16/`; không sửa ngoài phạm vi để làm xanh gate.

## Kiểm tra tài liệu

Dùng `python3 docs/all/verification/check-documentation.py` đối chiếu đường dẫn tương đối, fences/whitespace, route/status/guard/rate, schema, scripts/dependencies và tên cấu hình; Biome kiểm các tài liệu thay đổi. Checker không render Mermaid, kiểm anchor fragment, xác minh hành vi website hay tái kiểm kê toàn bộ file. Kết quả: **0 lỗi**, 41 file Markdown, 1.917 liên kết cục bộ, 8 controller/54 route, 45 scripts và 57 mục dependency. Biome qua cho 21 tài liệu được cập nhật; `git diff --check` qua. Đây là kiểm tra cấu trúc/đối chiếu source, không phải nghiệm thu lại toàn ứng dụng.

Khi chức năng thay đổi, cập nhật [chuyên đề](../link-previews.md) trước, sau đó API/bảo mật/frontend/kiểm thử và phụ lục liên quan; ghi phạm vi và bằng chứng mới với ngày riêng. Không thay ngày/bằng chứng của báo cáo lịch sử để diễn giải thành kết quả hôm nay.
