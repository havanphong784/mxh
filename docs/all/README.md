# Bộ tài liệu toàn diện dự án MXH

Ngày đối chiếu mã nguồn: **05/12/2026**. Phạm vi: repository MXH, gồm sản phẩm, frontend, backend, dữ liệu, giao tiếp, kiểm thử và công cụ vận hành.

Nội dung mô tả những gì tìm thấy trong source; kiến trúc đề xuất, kết quả kiểm thử lịch sử và hạ tầng chưa triển khai được ghi riêng. Xem [phương pháp và mức bằng chứng](00-pham-vi-va-phuong-phap.md).

Cập nhật ngày **17/12/2026**: thêm [xem trước liên kết web](link-previews.md) cho bài viết/tin nhắn; đồng bộ API, bảo mật, frontend, kiểm thử và phụ lục công cụ. Ngày đối chiếu ban đầu ở trên vẫn áp dụng cho các phần không thuộc lần cập nhật này. [Phạm vi và kiểm chứng](verification/2026-12-17-link-previews.md).

## Đọc theo nhu cầu

| Công việc                | Thứ tự gợi ý                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| Làm quen sản phẩm        | 01 → 02 → 03                                                                                            |
| Chạy dự án lần đầu       | 11 → 02 → 12                                                                                            |
| Phát triển backend       | 03 → 04 → 05 → 06 → 07                                                                                  |
| Phát triển giao diện     | 02 → 10 → 06 → 08 → 09                                                                                  |
| Làm nhắn tin / upload    | 09 → 08 → 07 → 05                                                                                       |
| Triển khai / xử lý sự cố | 11 → 13 → 16                                                                                            |
| Bàn giao / báo cáo đồ án | 01 → 03 → 05 → 15 → 17                                                                                  |
| Cập nhật tài liệu        | 14 → 15 → [8 kế hoạch](plans/README.md) → [kiểm chứng](verification/2026-12-05-documentation-review.md) |

## Danh mục tài liệu

| Mã  | Tài liệu                                                               | Nội dung sở hữu                                     |
| --- | ---------------------------------------------------------------------- | --------------------------------------------------- |
| 00  | [Phạm vi và phương pháp](00-pham-vi-va-phuong-phap.md)                 | Nguồn sự thật, giới hạn, cách thu thập              |
| 01  | [Tổng quan và yêu cầu](01-tong-quan-va-yeu-cau.md)                     | Sản phẩm, tác nhân, tính năng và yêu cầu            |
| 02  | [Hướng dẫn sử dụng](02-huong-dan-su-dung.md)                           | Thao tác từng màn hình, tình huống lỗi              |
| 03  | [Kiến trúc và luồng dữ liệu](03-kien-truc-va-luong-du-lieu.md)         | Sơ đồ hệ thống, module, vòng đời request            |
| 04  | [Backend và nghiệp vụ](04-backend-va-nghiep-vu.md)                     | Quyền, transaction, bài viết, quan hệ và counters   |
| 05  | [Cơ sở dữ liệu](05-co-so-du-lieu.md)                                   | ERD, từ điển trường, khóa, migration và vòng đời    |
| 06  | [HTTP API](06-api-http.md)                                             | Endpoint, DTO, status, phân trang và ví dụ          |
| 07  | [Xác thực và bảo mật](07-xac-thuc-va-bao-mat.md)                       | OTP, phiên, cookie, thu hồi, nhiều tab và quyền     |
| 08  | [Realtime và thông báo](08-realtime-va-thong-bao.md)                   | Socket.IO, event, privacy và reconnect              |
| 09  | [Nhắn tin và media](09-nhan-tin-va-media.md)                           | Hội thoại, retry, unread, upload và cleanup         |
| 10  | [Frontend và giao diện](10-frontend-va-giao-dien.md)                   | Route, component, state, CSS và khả năng tiếp cận   |
| 11  | [Cài đặt và cấu hình](11-cai-dat-va-cau-hinh.md)                       | Môi trường, biến cấu hình và chạy local             |
| 12  | [Kiểm thử và chất lượng](12-kiem-thu-va-chat-luong.md)                 | Các tầng test, lệnh, CI và giới hạn bằng chứng      |
| 13  | [Triển khai và vận hành](13-trien-khai-va-van-hanh.md)                 | Build/runtime, proxy, backup, bảo trì và sự cố      |
| 14  | [Quy ước và phát triển](14-quy-uoc-va-phat-trien.md)                   | Coding, Git, thêm tính năng và cập nhật tài liệu    |
| 15  | [Kiểm kê và truy vết](15-kiem-ke-va-truy-vet.md)                       | Yêu cầu → nguồn → tài liệu; kiểm kê toàn repository |
| 16  | [Giới hạn và hướng phát triển](16-gioi-han-va-huong-phat-trien.md)     | Khoảng trống, mâu thuẫn tài liệu cũ và lộ trình     |
| 17  | [Lịch sử thiết kế và quyết định](17-lich-su-thiet-ke-va-quyet-dinh.md) | Spec/plan/review cũ và phương án chưa thực hiện     |

## Tham chiếu và kế hoạch

- [Xem trước liên kết web](link-previews.md): hành vi, metadata, API, cache, giới hạn mạng và xử lý lỗi YouTube.

- [8 plan nội dung và quy trình thu thập](plans/README.md), chia thành các đầu ra kiểm chứng riêng.
- [Từ điển schema đầy đủ](reference/schema.md): mọi model, enum, trường, quan hệ và chỉ mục khai báo.
- [Scripts và dependencies](reference/tooling.md): toàn bộ npm scripts và dependency trực tiếp.
- [Kiểm kê file](reference/files.md): đường dẫn, vai trò và tài liệu sở hữu.
- [Báo cáo kiểm chứng](verification/2026-12-05-documentation-review.md).
- [Hoàn thiện plan 8 — chất lượng, truy vết và bảo trì](verification/2026-12-05-plan-08-review.md): đối chiếu năm tài liệu, sửa phạm vi gate và ghi giới hạn kiểm chứng.

Các lệnh là hướng dẫn thực hiện với môi trường phù hợp; lượt biên soạn không chạy migration, seed, purge hoặc nghiệm thu cloud. Ngày tài liệu không có nghĩa các bài kiểm thử ứng dụng đã chạy lại.

Nguồn: [README dự án](../../README.md), [AGENTS.md](../../AGENTS.md), [manifest gốc](../../package.json). Khi cấu trúc hoặc đầu ra thay đổi, cập nhật mục lục và kiểm tra liên kết.
