# Thiết kế nâng chất lượng kỹ thuật và khả năng bảo trì MXH

Ngày: 2026-12-01
Trạng thái: thiết kế được duyệt; triển khai hoàn tất ngày 2026-12-01 (xem báo cáo verification).

## Mục tiêu và cơ sở

Người dùng yêu cầu hoàn thiện chất lượng kỹ thuật và khả năng bảo trì sau lượt đánh giá codebase. Giữ nền tảng React/Vite, NestJS/Fastify và Prisma hiện tại. Giữ hành vi nghiệp vụ và hợp đồng HTTP/Socket.IO hiện có trong đợt refactor.

Bằng chứng baseline vừa chạy: frontend 66/66 test; backend 179/179 test; build cả hai workspace đạt; root lint chạy không dùng cache có 751 cảnh báo Biome, 9 thông tin và 536 cảnh báo ESLint backend. Các công cụ có thể báo trùng. Backend TypeScript bật strict nhưng service, repository, mapper và test vẫn dùng nhiều any; response DTO có những kiểu như string | unknown, thực tế không giới hạn dữ liệu.

Tài liệu kiến trúc còn mô tả Next.js/TanStack/Zustand/Axios trong khi frontend hiện dùng React/Vite và custom hooks. Repo chưa có GitHub Actions workflow. Các integration và browser suites có lệnh riêng, không thuộc npm test mặc định.

## Các cách tiếp cận

1. Chỉ sửa format, unused imports và cảnh báo dễ xử lý. Thay đổi nhỏ nhưng giữ nguyên các biên dữ liệu thiếu kiểu, nên chưa đáp ứng mục tiêu bảo trì.
2. Refactor theo biên dữ liệu, xử lý cảnh báo từ nguyên nhân, củng cố test fixtures, thêm quality gate rồi đồng bộ tài liệu. Đây là phương án người triển khai đề xuất; duy trì kiến trúc và chia nhỏ thay đổi để xác minh.
3. Viết lại kiến trúc hoặc thay framework/ORM. Chi phí và rủi ro regression lớn, không có bằng chứng cần thiết cho mục tiêu hiện tại.

## Phạm vi

- Kiểu dữ liệu backend, bao gồm repository projections, response mappers, auth/request/socket payloads và test doubles.
- Cảnh báo Biome và ESLint ở các file đang thuộc cấu hình quản lý; frontend được sửa khi cảnh báo hoặc hợp đồng dữ liệu liên quan yêu cầu.
- Những tiện ích dùng chung thực sự lặp lại, đặc biệt xử lý timestamp, nếu việc gom lại giữ hành vi và có lợi ích rõ ràng.
- Lệnh quality gate có kết quả thất bại khi xuất hiện warning; pipeline CI cho các kiểm tra không cần secret.
- Tài liệu kiến trúc, hướng dẫn kiểm thử và quy ước phản ánh cách ứng dụng thực sự chạy.
- Báo cáo verification ghi lệnh, kết quả và giới hạn kiểm chứng của đợt triển khai.

Không mở rộng chức năng sản phẩm, không đổi framework, không chạy migration/seed/purge trên DB người dùng, không nâng kiến trúc realtime thành multi-instance. Cảnh báo bảo mật dependency và mở rộng SMTP là hạng mục riêng đã được đánh giá; không trộn thay đổi dependency hoặc hành vi email vào refactor bảo trì này.

## Thiết kế kỹ thuật

### 1. Biên dữ liệu có kiểu

Repository dùng kiểu suy ra từ truy vấn ORM hoặc projection cụ thể phù hợp các trường thực sự được tải. Các module chỉ chia sẻ public facade types; không tạo một model khổng lồ có mọi trường optional để che lỗi.

Service và mapper nhận projection có kiểu, bao gồm quan hệ author/media/root/quote/repost cần thiết. Các nhánh tombstone/unavailable và viewer marks giữ nguyên. Hàm public khai báo kiểu trả về khi giúp ổn định biên module.

Dữ liệu chưa tin cậy dùng unknown và narrowing ở biên nhận dữ liệu. Tránh thay any bằng double assertion hoặc Record<string, unknown> rồi ép kiểu ở từng chỗ. Các assertion cần thiết tại biên thư viện phải nhỏ, giải thích được và không làm mất kiểm tra các trường nghiệp vụ.

Timestamp phân biệt giá trị nội bộ Temporal/Date với chuỗi trên wire. Kiểm tra serialization hiện có trước khi đổi kiểu; không đổi định dạng hoặc nullability chỉ để qua compiler. Các regression test phải bắt thay đổi response có ý nghĩa.

### 2. Fixtures và test có ích

Test doubles có kiểu tối thiểu theo dependency thật và factories cho các bản ghi dùng lặp lại. Dùng Partial/Pick/satisfies khi đúng ngữ nghĩa. Tránh tạo nhiều abstraction chỉ phục vụ một test.

Giữ các regression hiện có: quyền thread, OTP concurrency/single-use, refresh nhiều tab, viewer marks, messaging retry và cleanup. Chỉ bổ sung test cho rủi ro thực phát sinh từ refactor; không thêm test chỉ lặp lại cấu trúc implementation.

### 3. Lint và quality gates

Sửa unused imports/variables, any, non-null assertions thiếu bảo đảm và các vấn đề còn lại theo từng nhóm. Không tắt rule, loại trừ file ứng dụng hoặc thêm suppressions hàng loạt để đạt chỉ tiêu. Giữ ngoại lệ hợp lý đã có khi chúng phản ánh giới hạn công cụ; mỗi ngoại lệ mới phải có lý do cụ thể.

Sau khi dọn baseline, cập nhật lệnh kiểm tra để warning làm gate thất bại. Duy trì quy tắc bỏ qua generated code và migrations hiện có; không sửa các migration lịch sử.

CI trên pull request và push chạy npm ci, lint/format, test và build bằng Node phù hợp dự án. Workflow không dùng cloud secret hoặc DB đang cấu hình trên máy người dùng. Xác minh các lệnh có yêu cầu môi trường lúc import/generate, cung cấp giá trị fixture chỉ cho bước cần thiết. Integration DB/browser chỉ được gọi là gate đã xác minh khi thực sự chạy được với hạ tầng test riêng; không thêm job hình thức chưa có cách chuẩn bị schema đáng tin cậy.

### 4. Tài liệu

Viết lại phần kiến trúc hiện tại theo React/Vite, REST/fetch session client, custom hooks và Socket.IO. Mô tả trung thực backend một instance, in-process events/idempotency, liveness healthcheck và giới hạn triển khai.

Phân biệt lệnh test mặc định, transport fixture, PostgreSQL integration, browser fixture và live/cloud acceptance. Không sửa báo cáo lịch sử để biến bằng chứng cũ thành kết quả mới. Tài liệu quy ước mô tả các gate và ranh giới thực đang được áp dụng.

## Trình tự dự kiến

- [x] Lấy baseline và phân loại diagnostics theo rule/file, xác nhận trạng thái workspace.
- [x] Chuẩn hóa kiểu repository/projection và mapper.
- [x] Cập nhật service, auth/request/socket types và tiện ích liên quan.
- [x] Làm rõ fixtures và dọn diagnostics còn lại ở backend/frontend.
- [x] Siết quality gate và thêm CI có thể chạy lặp lại.
- [x] Đồng bộ tài liệu hiện tại.
- [x] Review diff và chạy verification cuối.

Đây là trình tự thiết kế đã được thực hiện; chi tiết lệnh, kết quả và giới hạn kiểm chứng nằm trong `docs/superpowers/verification/2026-12-01-technical-quality-final-review.md`.

## Tiêu chí nghiệm thu

1. Lint toàn repo và format check đạt; không còn warning trong các gate quản lý source/test/config, không hạ rule để đạt kết quả.
2. Build frontend và backend đạt, kể cả contract generation.
3. Toàn bộ test mặc định đạt; mọi thay đổi số lượng test được giải thích.
4. Hợp đồng REST/Socket.IO và các hành vi bảo mật hiện có không thay đổi ngoài ý muốn.
5. Không sửa migration lịch sử hoặc generated types thủ công.
6. CI dùng cùng các lệnh kiểm tra local và không phụ thuộc secret sản xuất.
7. Tài liệu kiến trúc, kiểm thử và quy ước khớp source hiện tại.
8. Báo cáo cuối nêu riêng các suite DB/browser/container chưa chạy; không suy ra E2E đạt từ unit test đạt.

## Kiểm tra thiết kế và quyết định của người triển khai

Không có công cụ subagent trong phiên; thiết kế được tự kiểm tra từ góc nhìn người triển khai, không phải review độc lập.

Các quyết định: giữ framework/ORM; ưu tiên biên dữ liệu thay vì refactor thư mục; đặt mục tiêu zero-warning có gate thực; không mở rộng scope sang production infrastructure, dependency security hoặc SMTP trong cùng đợt. Thiết kế và việc triển khai đã được người dùng duyệt. Review cuối do tác giả tự thực hiện vì phiên không có công cụ subagent.
