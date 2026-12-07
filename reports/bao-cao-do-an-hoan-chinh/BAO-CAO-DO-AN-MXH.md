# BÁO CÁO ĐỒ ÁN CƠ SỞ

## XÂY DỰNG WEBSITE MẠNG XÃ HỘI CHIA SẺ BÀI VIẾT VÀ TƯƠNG TÁC TRỰC TUYẾN

**Tên sản phẩm:** MXH

**Trường:** Trường Đại học Công nghệ Thông tin và Truyền thông Việt - Hàn

**Khoa:** Khoa Khoa học Máy tính

**Sinh viên thực hiện:**

**Mã sinh viên:**

**Lớp:**

**Giảng viên hướng dẫn:**

**Địa điểm, thời gian:** Đà Nẵng, tháng 12 năm 2026

**Ngày biên soạn:** 06/12/2026. **Mốc tài liệu kỹ thuật:** 05/12/2026, revision bddfaf4.

<!-- FRONT -->

# LỜI CẢM ƠN

Em xin trân trọng cảm ơn quý thầy cô Trường Đại học Công nghệ Thông tin và Truyền thông Việt - Hàn, Khoa Khoa học Máy tính, đã truyền đạt kiến thức nền tảng về lập trình, cơ sở dữ liệu, phân tích thiết kế hệ thống và phát triển ứng dụng web. Những kiến thức này là cơ sở để em tiếp cận bài toán xây dựng mạng xã hội và trình bày các quyết định kỹ thuật trong báo cáo.

Em xin gửi lời cảm ơn đến giảng viên hướng dẫn và mong nhận được những nhận xét chuyên môn đối với cách xác định yêu cầu, tổ chức hệ thống, kiểm thử và đánh giá sản phẩm. Báo cáo được trình bày với tinh thần tiếp thu góp ý để hoàn thiện cả sản phẩm lẫn phương pháp thực hiện đồ án.

Trong phạm vi kiến thức và điều kiện thực hiện, đề tài còn những giới hạn về nghiệm thu hạ tầng, đo lường hiệu năng và các chức năng nâng cao. Em kính mong quý thầy cô xem xét, đóng góp ý kiến để đề tài tiếp tục được phát triển.

# TÓM TẮT ĐỒ ÁN

Đề tài xây dựng MXH, một website mạng xã hội tiếng Việt phục vụ chia sẻ nội dung và trao đổi trực tuyến. Hệ thống tổ chức các nhóm chức năng gồm tài khoản và xác minh email, hồ sơ và quan hệ theo dõi, bài viết và chuỗi trả lời, tương tác, thông báo, hội thoại trực tiếp và tải tệp đa phương tiện. Bài viết hỗ trợ ba phạm vi hiển thị; câu trả lời kế thừa quyền của bài gốc để hạn chế việc mở rộng ngoài ý muốn phạm vi của cuộc thảo luận.

Sản phẩm được tổ chức dưới dạng monorepo gồm frontend React, TypeScript, Vite và backend NestJS chạy trên Fastify. PostgreSQL lưu dữ liệu thông qua hợp đồng Prisma 8 RC; REST đảm nhiệm truy xuất và thay đổi dữ liệu, Socket.IO phát tín hiệu cập nhật. Cloudinary lưu trữ và phân phối media, SMTP gửi mã OTP. Thiết kế tập trung vào ranh giới trách nhiệm giữa các tầng, kiểm tra phiên đăng nhập, quyền đối với tài nguyên, transaction, xử lý gửi lại yêu cầu và tính toàn vẹn của chuỗi thảo luận.

Các kết quả có thể xác định từ tài liệu và mã nguồn gồm 53 route HTTP trong 7 controller, 14 model dữ liệu, 5 enum và các bộ kiểm thử theo nhiều tầng. Báo cáo kiểm chứng ngày 01/12/2026 ghi nhận 182/182 bài kiểm thử backend và 66/66 bài kiểm thử frontend đạt trong môi trường được nêu tại báo cáo gốc. Các con số đó là kết quả lịch sử, không phải kết quả chạy lại ngày 06/12/2026. Bộ tài liệu ngày 05/12/2026 cung cấp đối chiếu tĩnh về chức năng, dữ liệu và cấu hình; không chứng minh hệ thống đã được triển khai production hoặc đạt một mức tải xác định.[^tomtat]

**Từ khóa:** mạng xã hội, React, NestJS, PostgreSQL, Socket.IO, phân quyền, nhắn tin, transaction.

# QUY ƯỚC VÀ PHẠM VI BÁO CÁO

Báo cáo sử dụng bộ tài liệu trong docs/all làm nguồn chính. Khi có khác biệt với tài liệu thiết kế cũ, mô tả hiện trạng trong bộ tài liệu mới và các hợp đồng mã nguồn được ưu tiên. Các sơ đồ được biên soạn lại để giải thích mô hình, không đại diện cho hạ tầng đã triển khai. Tên trường và tên đề tài tham khảo trang bìa bản báo cáo có sẵn; các thông tin sinh viên và giảng viên được để trống theo yêu cầu.

Trong báo cáo, “đã có trong mã nguồn” chỉ sự tồn tại của cấu trúc hoặc cơ chế triển khai; “kết quả lịch sử” chỉ những phép kiểm đã được ghi ở ngày và môi trường cụ thể; “đề xuất” chỉ công việc chưa được xác nhận hoàn tất. Lượt biên soạn này không chạy migration, seed, purge, thử nghiệm có ghi dữ liệu hoặc gọi SMTP và Cloudinary. Do đó, các kịch bản nghiệm thu được trình bày ở chương kiểm thử là thiết kế kiểm thử, trừ phần được ghi rõ là kết quả lịch sử.[^phamvi]

| Thuật ngữ       | Ý nghĩa sử dụng trong báo cáo                                                        |
| --------------- | ------------------------------------------------------------------------------------ |
| SPA             | Ứng dụng web tải giao diện chính một lần, điều hướng trong trình duyệt               |
| REST API        | Giao diện HTTP để đọc và thay đổi tài nguyên                                         |
| JWT             | Token có chữ ký chứa các claim xác thực; quyền còn phụ thuộc phiên và dữ liệu server |
| OTP             | Mã dùng một lần để xác minh email hoặc đặt lại mật khẩu                              |
| DTO             | Đối tượng định nghĩa dữ liệu trao đổi và kiểm tra đầu vào                            |
| ORM và contract | Lớp truy vấn có kiểu và hợp đồng mô tả dữ liệu                                       |
| Root, parent    | Bài gốc toàn chuỗi và bài cha trực tiếp của một câu trả lời                          |
| Tombstone       | Bản ghi giữ liên kết bài đã xóa, không giữ nội dung hiển thị cũ                      |
| Idempotency     | Cơ chế xử lý yêu cầu lặp theo phạm vi và thời hạn xác định                           |
| Membership      | Quan hệ chứng minh người dùng thuộc một hội thoại                                    |
| CDN             | Hệ thống phân phối tệp qua URL; URL hiện tại của media là công khai                  |
| Fixture         | Dữ liệu hoặc dịch vụ mô phỏng dùng trong kiểm thử                                    |
| Outbox          | Cơ chế đề xuất ghi sự kiện cùng transaction dữ liệu để phát lại đáng tin cậy         |
| CI              | Quy trình tự động kiểm tra thay đổi mã nguồn                                         |

<!-- TOC -->

# CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI

## 1.1. Bối cảnh và lý do lựa chọn

Chia sẻ bài viết, duy trì quan hệ theo dõi và trao đổi tin nhắn là những nhu cầu liên quan chặt chẽ trong một cộng đồng trực tuyến. Khi triển khai các nhu cầu này trên cùng một website, bài toán không dừng ở việc lưu một nội dung rồi hiển thị lại. Hệ thống còn phải xác định ai được đọc, ai được sửa, khi nào một phiên mất hiệu lực, dữ liệu nào được giữ sau khi xóa và cách giao diện phục hồi sau lỗi mạng.

Đề tài lựa chọn xây dựng mạng xã hội MXH để giải quyết đồng thời các vấn đề trên trong một phạm vi phù hợp với đồ án. Bài viết được tổ chức thành chuỗi để bảo toàn ngữ cảnh thảo luận. Quan hệ theo dõi liên kết hồ sơ với bảng tin và quyền đọc. Thông báo giúp người dùng nhận biết tương tác, trong khi hội thoại trực tiếp hỗ trợ trao đổi riêng ở tầng ứng dụng.

Giá trị học thuật của đề tài nằm ở việc vận dụng kiến thức phân tích yêu cầu, mô hình dữ liệu quan hệ, kiến trúc phần mềm, giao tiếp thời gian thực và kiểm thử. Các tình huống như gửi lại tin sau khi mất phản hồi, xóa bài giữa chuỗi, đổi quyền bài gốc hoặc xoay refresh token giữa nhiều tab là những trường hợp cho thấy sự khác biệt giữa một giao diện minh họa và một ứng dụng có quy tắc dữ liệu rõ ràng.[^tongquan]

## 1.2. Mục tiêu

Mục tiêu tổng quát là xây dựng và mô tả một website mạng xã hội tiếng Việt có đầy đủ luồng nghiệp vụ cốt lõi từ đăng ký tài khoản đến chia sẻ nội dung và trao đổi trực tiếp. Sản phẩm cần có giao diện thống nhất, quyền truy cập được kiểm tra phía server và cấu trúc mã nguồn thuận tiện cho việc bảo trì.

Các mục tiêu cụ thể gồm:

1. Xây dựng luồng đăng ký, xác minh email, đăng nhập, làm mới phiên, đăng xuất và khôi phục mật khẩu.
2. Cho phép quản lý hồ sơ, tìm kiếm thành viên và thiết lập quan hệ theo dõi có hướng.
3. Hỗ trợ bài gốc, trả lời nhiều tầng, trích dẫn, đăng lại, thích và lưu bài với ba phạm vi hiển thị.
4. Cung cấp thông báo có kiểm tra lại quyền xem nội dung tại thời điểm trả dữ liệu.
5. Cung cấp hội thoại hai người, tin văn bản hoặc ảnh, số chưa đọc và trạng thái đang nhập.
6. Tổ chức kiểm thử, cấu hình, migration và công cụ bảo trì có thể truy vết về mã nguồn.

Việc đánh giá mục tiêu dựa trên ma trận yêu cầu, hợp đồng API, dữ liệu và bằng chứng kiểm chứng. Chưa đặt mục tiêu số người dùng đồng thời hoặc độ trễ như một kết quả đã đạt vì bộ tài liệu không cung cấp phép đo tương ứng.

## 1.3. Đối tượng và phạm vi

Đối tượng phục vụ là người dùng web muốn đọc nội dung công khai, xây dựng hồ sơ, theo dõi thành viên, tham gia thảo luận và nhắn tin trực tiếp. Đối tượng kỹ thuật của đồ án gồm frontend, backend, PostgreSQL và các tích hợp email, media.

Phạm vi đã có trong nguồn bao gồm nội dung văn bản, ảnh, video và âm thanh ở bài viết; ảnh đại diện, ảnh bìa; tin nhắn văn bản hoặc tối đa năm ảnh. Hệ thống chưa có vai trò quản trị sản phẩm, OAuth, chặn hoặc báo cáo người dùng, nhóm chat, cuộc gọi, sửa/thu hồi tin nhắn và mã hóa đầu cuối. Trường editedAt hoặc deletedAt trong model Message không được xem là bằng chứng đã có API chỉnh sửa hay thu hồi tin.

Phạm vi báo cáo bao quát thiết kế và triển khai được mô tả trong checkout. Các cấu hình TLS, reverse proxy, backup, giám sát và triển khai nhiều process được trình bày dưới dạng yêu cầu vận hành hoặc hướng phát triển nếu chưa có thành phần tương ứng trong repository.[^phamvisanpham]

## 1.4. Phương pháp thực hiện

Phương pháp phân tích đi từ nhu cầu người dùng tới ca sử dụng, quy tắc nghiệp vụ và mô hình dữ liệu. Với mỗi yêu cầu, báo cáo lần theo giao diện, HTTP hoặc sự kiện, service, repository, contract và bộ kiểm thử liên quan. Cách tiếp cận này giúp tránh việc mô tả một chức năng chỉ vì tồn tại nhãn giao diện hoặc một trường dữ liệu.

Phương pháp thiết kế sử dụng sơ đồ thành phần, quan hệ thực thể, luồng xử lý và tương tác giữa các lớp. Các quyết định được giải thích cùng hệ quả: event trong process giúp giảm độ phức tạp nhưng không bền qua crash; tải trực tiếp lên cloud giảm đường đi của tệp qua backend nhưng cần xác minh tham chiếu; counter giúp đọc nhanh nhưng cần cập nhật nguyên tử và đối soát.

Phương pháp đánh giá kết hợp đọc hợp đồng, xem các bộ kiểm thử hiện có và tổng hợp báo cáo kiểm chứng có ngày. Không suy ra tính đúng của toàn hệ thống từ một loại bằng chứng duy nhất. Chẳng hạn, typecheck không chứng minh giao diện không vỡ, unit test không thay thế transaction trên PostgreSQL và kiểm tra liên kết tài liệu không xác nhận quyền truy cập lúc chạy.

## 1.5. Bố cục

Báo cáo gồm chín chương. Chương 1 giới thiệu đề tài; chương 2 trình bày nền tảng và công nghệ; chương 3 phân tích yêu cầu và ca sử dụng; chương 4 thiết kế hệ thống; chương 5 giải thích triển khai nghiệp vụ; chương 6 trình bày giao diện và sử dụng; chương 7 mô tả kiểm thử và bằng chứng; chương 8 trình bày cài đặt, triển khai, vận hành; chương 9 đánh giá, kết luận và hướng phát triển. Các phụ lục cung cấp danh mục API, từ điển dữ liệu và ma trận truy vết.

# CHƯƠNG 2. CƠ SỞ KỸ THUẬT VÀ LỰA CHỌN CÔNG NGHỆ

## 2.1. Mô hình client–server và ứng dụng SPA

MXH tách giao diện chạy trong trình duyệt khỏi backend xử lý nghiệp vụ. Frontend gửi yêu cầu HTTP, nhận JSON và cập nhật giao diện mà không cần tải lại toàn bộ trang ở mỗi lần điều hướng. Sự tách biệt này cho phép tổ chức vòng đời giao diện, phiên đăng nhập và kết nối realtime theo người dùng hiện tại.

SPA đặt ra yêu cầu cấu hình host trả index.html cho đường dẫn giao diện hợp lệ, trong khi API và Socket.IO phải được chuyển đúng về backend. Nếu mọi đường dẫn đều rơi vào SPA fallback, lỗi API có thể trở thành HTML và khiến client hiểu sai phản hồi. Bởi vậy cấu trúc triển khai phải được xem là một phần của thiết kế, dù cấu hình proxy production chưa được provision trong repository.

## 2.2. React, TypeScript và Vite

React chia giao diện thành component, còn hooks quản lý dữ liệu bất đồng bộ, biểu mẫu và tài nguyên gắn với vòng đời màn hình. TypeScript hỗ trợ mô tả contract và phát hiện sai lệch kiểu trong quá trình xây dựng. Vite cung cấp môi trường phát triển, proxy local và tạo bộ tệp frontend/dist.

Frontend thực tế dùng History API với resolveRoute, lazy-load các vùng Social, People và Inbox. Nguồn không dùng Next.js, TanStack Query, Zustand hoặc Axios. Việc giữ mô tả đúng các thư viện thực dùng giúp người đọc hiểu nơi quản lý request, cache và state thay vì giả định các hành vi do framework khác cung cấp.[^congnghefrontend]

## 2.3. NestJS, Fastify và phân tầng

NestJS cung cấp module, dependency injection, controller, guard, pipe và interceptor để tổ chức backend. Fastify xử lý HTTP, cookie, CORS và logging. Trong MXH, controller phụ trách hợp đồng giao tiếp; service phụ trách quy tắc nghiệp vụ; repository phụ trách truy vấn, transaction và khóa; mapper chọn dữ liệu được phép trả ra ngoài.

Sự phân chia này làm rõ trách nhiệm khi một yêu cầu thay đổi. Ví dụ, thêm trường vào DTO chưa đủ để thay đổi quy tắc sửa bài; service vẫn phải kiểm tác giả và quyền của chuỗi, repository phải giữ tính nguyên tử, mapper phải xác định trường mới có được xuất công khai hay không. Ranh giới module là quy ước tổ chức, chưa phải cơ chế cô lập dữ liệu vật lý vì các module dùng chung PrismaService và PostgreSQL.[^congnghebackend]

## 2.4. PostgreSQL, ORM và transaction

PostgreSQL lưu các thực thể có quan hệ như người dùng, phiên, bài viết, tương tác và tin nhắn. Khóa chính, khóa ngoại và ràng buộc duy nhất bảo vệ các bất biến dữ liệu: một người chỉ thích một bài một lần, một cặp thành viên chỉ có một DIRECT và một sender/clientMessageId chỉ tạo một Message.

MXH sử dụng contract.prisma, contract JSON và kiểu sinh cho Prisma 8 RC với @prisma/orm-postgres. Đây không phải cấu hình Prisma Client kiểu cũ. Migration và snapshot thể hiện đường nâng cấp schema; chúng không chứng minh một database bên ngoài đã áp dụng các thay đổi.

Transaction được dùng khi nhiều thay đổi phải cùng thành công, chẳng hạn tạo bài với media và tăng counter, tiêu thụ OTP cùng kích hoạt tài khoản và tạo phiên, hoặc lưu Message cùng MessageMedia. Các lời gọi SMTP, Cloudinary và phát sự kiện sau commit không thuộc transaction PostgreSQL. Vì vậy lỗi phản hồi sau commit cần được xử lý khác với lỗi trước khi dữ liệu được ghi.[^congnghecsdl]

## 2.5. REST, Socket.IO và phục hồi dữ liệu

REST là đường ghi và đọc dữ liệu bền vững: gửi tin nhắn, đánh dấu đã đọc, theo dõi và tương tác bài đều thực hiện qua HTTP. Socket.IO phát tín hiệu mới và trạng thái đang nhập. Trong thiết kế hiện tại, các sự kiện không tạo thành một nhật ký giao nhận bền vững; client cần nạp lại dữ liệu HTTP khi kết nối lại.

Cách phân công này giúp xác định rõ nguồn khôi phục: lịch sử tin nhắn lấy từ PostgreSQL qua REST, còn typing chỉ tồn tại tạm trong bộ nhớ. Mất một tín hiệu typing không làm mất dữ liệu tin nhắn; mất một tín hiệu báo tin mới có thể được bù bằng tải lại lịch sử. Tuy nhiên, nếu một thông báo chưa được ghi do listener lỗi sau commit bài viết, tải lại HTTP không tự tạo lại bản ghi thông báo đó.[^giaotiep]

## 2.6. Xác thực, media và công cụ phát triển

Hệ thống dùng Argon2 để băm mật khẩu, JWT cho token truy cập và token làm mới, SHA-256 cho hash refresh token và OTP. Các cơ chế có mục tiêu khác nhau: hash tránh lưu bí mật thô, chữ ký JWT xác minh token, còn tra cứu Session quyết định phiên đã bị thu hồi hay chưa. Việc dùng thư viện không tự chứng minh an toàn tuyệt đối hoặc tham số đã được benchmark.

Cloudinary tiếp nhận tệp trực tiếp từ trình duyệt sau bước xin chữ ký. Backend lưu metadata và xác minh quyền sử dụng tệp theo từng miền. Nodemailer gửi OTP qua SMTP. Các tích hợp này được bọc trong service để giảm sự phụ thuộc trực tiếp của nghiệp vụ vào API nhà cung cấp.[^tichhop]

| Thành phần | Khai báo chính trong dự án                         | Vai trò                                   |
| ---------- | -------------------------------------------------- | ----------------------------------------- |
| Frontend   | React ^19.2.8; Vite ^8.3.8; TypeScript ^5.9.3      | Giao diện SPA và build tệp tĩnh           |
| Backend    | NestJS ^12.0.3; Fastify ^5.12.5; TypeScript ^6.0.3 | HTTP, nghiệp vụ, DI và middleware         |
| Dữ liệu    | Prisma CLI 8.0.0-rc.15; orm-postgres 8.0.0-rc.11   | Contract, migration và truy vấn           |
| Realtime   | Socket.IO và client ^4.8.4                         | Room theo user, tín hiệu cập nhật         |
| Tích hợp   | Cloudinary ^2.11.0; Nodemailer ^10.0.10            | Lưu media, phân phối tệp, gửi OTP         |
| Workspace  | npm 11.19.0; Turbo ^2.11.10                        | Điều phối hai ứng dụng                    |
| Chất lượng | Biome, ESLint, node:test, Playwright               | Format, lint, unit, browser và appearance |

Các giá trị có dấu ^ là range trong manifest, không phải xác nhận phiên bản đang chạy. Khi tái hiện môi trường cần dùng lockfile. Quality CI pin Node 22.18.0 và npm 11.19.0; backend chạy source TypeScript qua SWC, còn lệnh build backend chỉ emit contract và typecheck.[^tooling]

# CHƯƠNG 3. PHÂN TÍCH YÊU CẦU VÀ CA SỬ DỤNG

## 3.1. Tác nhân

Khách có thể khám phá và tìm nội dung công khai, xem hồ sơ, đăng ký và khôi phục mật khẩu. Tài khoản chờ xác minh chỉ hoàn tất được bước OTP và chưa được cấp phiên ngay khi đăng ký. Thành viên hoạt động, đã xác minh và có phiên hợp lệ được sử dụng các chức năng cá nhân.

Quyền “tác giả bài”, “người theo dõi”, “người nhận thông báo” và “thành viên hội thoại” là quan hệ giữa người dùng với tài nguyên. Chúng không phải các role quản trị riêng. Tài khoản bị vô hiệu hóa bị chặn ở login hoặc kiểm tra phiên; source hiện không cung cấp màn hình quản trị để bật/tắt tài khoản. SMTP và Cloudinary là tác nhân tích hợp, không phải tài khoản của MXH.[^tacnhan]

![Hình 3.1. Sơ đồ ca sử dụng tổng quát; đường nối biểu thị khả năng tương tác, không phải luồng thực thi.](assets/01-use-cases.png)

## 3.2. Yêu cầu chức năng

| Mã    | Yêu cầu                                                               | Kết quả cần quan sát                                                  |
| ----- | --------------------------------------------------------------------- | --------------------------------------------------------------------- |
| FR-01 | Đọc công khai; đăng ký, OTP, login/logout, khôi phục và làm mới phiên | Chỉ tài khoản đủ điều kiện được cấp và sử dụng phiên                  |
| FR-02 | Quản lý hồ sơ, ảnh đại diện, ảnh bìa và mật khẩu                      | Chỉ chính chủ cập nhật; có lựa chọn thu hồi phiên khác                |
| FR-03 | Tìm người, xem quan hệ, follow/unfollow                               | Không tự theo dõi; không tạo cặp quan hệ trùng                        |
| FR-04 | Bảng tin, tìm bài, tạo/sửa/xóa, reply, quote, repost, like, bookmark  | Giữ đúng quyền root và cấu trúc thread                                |
| FR-05 | DIRECT, lịch sử, text/ảnh, retry, unread và typing                    | Chỉ thành viên hội thoại được đọc/gửi; gửi lại không nhân bản cùng ID |
| FR-06 | Danh sách, unread và trạng thái đọc thông báo                         | Chỉ người nhận được đọc/cập nhật; preview theo quyền hiện tại         |
| FR-07 | Upload ảnh hồ sơ, media bài và ảnh chat                               | Xác minh tham chiếu thuộc user; giới hạn theo loại nghiệp vụ          |

Các mã FR được giữ theo tài liệu phân tích hiện có. Điểm cần phân biệt là chức năng backend và chức năng có giao diện sử dụng: API lấy người thích đã tồn tại nhưng chưa có panel frontend gọi; các trường chỉnh sửa/xóa tin trong schema chưa có endpoint tương ứng.[^yeucau]

## 3.3. Yêu cầu phi chức năng

**Bảo mật và riêng tư.** Danh tính tác động lên dữ liệu phải lấy từ token đã kiểm phiên. Mọi thao tác riêng cần kiểm ownership hoặc membership; bài trả lời phải tôn trọng nguồn quyền root. Dữ liệu công khai không chứa passwordHash, tokenHash hay mã OTP thô. URL CDN hiện công khai nên quyền API không bảo vệ được tệp sau khi người khác biết URL.

**Nhất quán.** Những thay đổi liên quan cần transaction, uniqueness hoặc khóa phù hợp. Counter phải cập nhật theo thay đổi quan hệ thực, không chỉ cộng trừ trên snapshot trong bộ nhớ. Gửi lại tin cần định danh ổn định cho cùng ý định gửi.

**Khả dụng và trải nghiệm.** Giao diện cần trạng thái đang tải, rỗng, lỗi và thử lại; dữ liệu từ phiên cũ không được cập nhật vào tài khoản mới. Responsive, theme, điều hướng bàn phím và nhãn biểu mẫu là yêu cầu có dấu vết triển khai, nhưng chưa có cơ sở để công bố chứng nhận accessibility cho toàn hệ thống.

**Bảo trì và vận hành.** Mã nguồn được typecheck, format, lint với zero warnings; thay đổi dữ liệu có migration. Log và request ID hỗ trợ điều tra lỗi. Các chỉ tiêu định lượng về độ trễ, số kết nối, độ phủ kiểm thử, RPO và RTO chưa được xác lập bằng phép đo hoặc quyết định vận hành.[^yeucauchatluong]

## 3.4. Quy tắc nghiệp vụ

| Mã    | Quy tắc                                                     | Ý nghĩa thiết kế                                        |
| ----- | ----------------------------------------------------------- | ------------------------------------------------------- |
| BR-01 | Người gọi lấy từ phiên đã xác minh                          | Không cho giả authorId hoặc senderId trong body         |
| BR-02 | Reply lấy quyền từ root                                     | Theo dõi tác giả reply không tự cấp quyền vào chuỗi     |
| BR-03 | Quote/repost chỉ tham chiếu nguồn có thể chia sẻ công khai  | Đổi quyền nguồn phải che nội dung nhúng                 |
| BR-04 | Chỉ tác giả sửa/xóa bài                                     | Quyền sửa và quyền đọc nguồn là hai phép kiểm khác nhau |
| BR-05 | Xóa nút còn tham chiếu phải giữ tombstone                   | Giữ cấu trúc và nguồn quyền của thread                  |
| BR-06 | DIRECT có hai thành viên do service tạo                     | DB lưu quan hệ; service thực thi phạm vi hai người      |
| BR-07 | Cùng sender/clientMessageId trong cùng hội thoại trả tin cũ | Không tạo Message thứ hai cho cùng định danh            |
| BR-08 | Một publicId ảnh tin nhắn chỉ gắn một MessageMedia          | Chống tái sử dụng asset sai vòng đời                    |
| BR-09 | Không tạo thông báo tự tương tác                            | Giảm nhiễu, recipient xác định theo nghiệp vụ           |
| BR-10 | Có cursor không đồng nghĩa trang hiện tại có đủ phần tử     | Client tiếp tục theo cursor sau khi server lọc quyền    |

## 3.5. Chính sách đọc bài viết

| Quyền của root | Chủ root | Follower của chủ root | Thành viên khác | Khách |
| -------------- | -------- | --------------------- | --------------- | ----- |
| PUBLIC         | Được     | Được                  | Được            | Được  |
| FOLLOWERS      | Được     | Được                  | Không           | Không |
| PRIVATE        | Được     | Không                 | Không           | Không |

Bảng áp dụng khi nguồn và tác giả đủ điều kiện hoạt động; tombstone không làm sống lại nội dung đã xóa. Với bài trả lời, tác giả của root quyết định quan hệ follow cần kiểm. Ví dụ, A tạo root FOLLOWERS, B trả lời, C chỉ theo dõi B: C vẫn không được đọc chuỗi của A. Việc B là tác giả reply cũng không làm B vượt quyền PRIVATE của A sau khi A đổi quyền.

Ở một số entrypoint có nhánh riêng: chi tiết tombstone trả metadata tối thiểu trước phép kiểm quyền, còn luồng getReplies có nhánh bỏ qua kiểm root nếu lookup dữ liệu hỏng không trả row. Do đó, chính sách dự kiến cần được kiểm thử cùng các ngoại lệ triển khai, thay vì giả định mọi đường đọc đều dùng một phép kiểm hoàn toàn giống nhau.[^quyen]

## 3.6. Đặc tả các ca sử dụng

### UC-01. Đăng nhập

**Tác nhân:** khách. **Tiền điều kiện:** tài khoản tồn tại, hoạt động và đã xác minh email. Người dùng nhập email, mật khẩu; hệ thống chuẩn hóa email, kiểm mật khẩu bằng Argon2, tạo Session và cấp access token cùng cookie refresh. Giao diện chuyển về đường dẫn nội bộ hợp lệ hoặc bảng tin. **Ngoại lệ:** mật khẩu sai trả lỗi xác thực; tài khoản khóa hoặc chưa xác minh bị từ chối; rate limit hạn chế số lần gọi. **Hậu điều kiện:** có phiên hợp lệ trong DB và giao diện nhận đúng người dùng.

### UC-02. Đăng xuất

**Tác nhân:** thành viên. Người dùng chọn đăng xuất; backend đọc cookie đã ký, thu hồi phiên tương ứng, xóa cookie và phát sự kiện ngắt socket của phiên. Frontend bỏ trạng thái đăng nhập sau khi server xác nhận. **Ngoại lệ:** lỗi mạng giữ trạng thái cần thử lại; cookie chữ ký sai bị từ chối. **Hậu điều kiện:** phiên hiện tại không còn dùng được. Việc bỏ component state không có nghĩa toàn bộ văn bản nháp trong sessionStorage đã bị xóa.

### UC-03. Quản lý tài khoản

**Tác nhân:** thành viên có phiên hợp lệ. Người dùng mở cài đặt, thay tên hiển thị, bio, avatar hoặc banner; hệ thống kiểm DTO, cặp URL/publicId và quyền sở hữu ảnh trước khi lưu. Khi đổi mật khẩu, hệ thống kiểm mật khẩu cũ, băm mật khẩu mới và có thể thu hồi các phiên khác trong cùng transaction. **Ngoại lệ:** dữ liệu sai, ảnh không hợp lệ hoặc mật khẩu cũ sai không được chấp nhận. **Hậu điều kiện:** hồ sơ mới được phản ánh trên giao diện, không thay email/username qua PATCH hiện tại.

### UC-04. Tìm và theo dõi thành viên

**Tác nhân:** khách đối với tìm/xem, thành viên đối với follow. Người dùng tìm theo username hoặc displayName, mở hồ sơ và xem danh sách quan hệ. Thành viên chọn theo dõi/hủy; hệ thống kiểm tài khoản, tự follow và trạng thái quan hệ trước khi cập nhật. **Ngoại lệ:** mục tiêu không tồn tại, thao tác lặp không phù hợp hoặc tự follow trả lỗi. **Hậu điều kiện:** quan hệ có hướng được lưu hoặc gỡ; follow mới có thể phát sinh thông báo.

### UC-05. Quản lý bài viết

**Tác nhân:** thành viên; người đọc tùy quyền. Người dùng nhập văn bản và/hoặc media, chọn phạm vi nếu là root; backend kiểm dữ liệu, nguồn tham chiếu, media rồi ghi bài cùng các counter liên quan. Người dùng có thể reply, quote, repost, like, bookmark; tác giả được sửa/xóa. **Ngoại lệ:** dữ liệu trống hoàn toàn, vượt giới hạn, nguồn không công khai khi chia sẻ hoặc không có quyền bị từ chối. **Hậu điều kiện:** nội dung và quan hệ được lưu; xóa bài có descendants giữ tombstone theo quy tắc.

### UC-06. Gửi và nhận tin nhắn

**Tác nhân:** hai thành viên của DIRECT. Người gửi mở/tạo hội thoại, soạn tối đa 2.000 ký tự và/hoặc tối đa năm ảnh hợp lệ, giữ clientMessageId cho cùng ý định rồi gửi HTTP. Backend kiểm membership, tìm bản ghi lặp, xác minh media và lưu transaction. Sau commit, tín hiệu được gửi đến room hai user. **Ngoại lệ:** ngoài hội thoại, tin trống, ảnh sai hoặc ID xung đột hội thoại bị từ chối. **Hậu điều kiện:** tin tồn tại duy nhất theo sender/ID; người nhận có thể khôi phục từ lịch sử HTTP nếu bỏ lỡ socket.

### UC-07. Quản lý thông báo

**Tác nhân:** thành viên là người nhận. Người dùng mở danh sách, xem preview còn được phép đọc và chọn đánh dấu một hoặc tất cả đã đọc. Hệ thống scope theo recipient, cập nhật trạng thái và phát số chưa đọc về các tab của người nhận. **Ngoại lệ:** ID không tồn tại hoặc không thuộc người nhận trả 404. **Hậu điều kiện:** trạng thái đọc thay đổi; bấm liên kết bài không tự đồng nghĩa đánh dấu thông báo đã đọc.

### UC-08. Đăng ký và xác minh email

**Tác nhân:** khách, SMTP là dịch vụ liên quan. Người dùng nhập email, username, displayName và mật khẩu đạt chính sách. Backend tạo User chờ và OTP, gửi mã qua email. Người dùng nhập mã; hệ thống claim lượt thử, đối chiếu hash và tiêu thụ OTP, xác minh User, tạo Session trong transaction. **Ngoại lệ:** trùng định danh, mã sai/hết hạn/hết lượt; gửi lại chịu cooldown. **Hậu điều kiện:** tài khoản được xác minh và cấp phiên; bước đăng ký ban đầu chưa tự cấp phiên.

### UC-09. Khôi phục mật khẩu

**Tác nhân:** khách kiểm soát email đăng ký. Người dùng yêu cầu mã reset, nhập mã và mật khẩu mới. Backend tiêu thụ OTP FORGOT_PASSWORD, thay passwordHash và thu hồi các phiên trong transaction; người dùng đăng nhập lại. **Ngoại lệ:** mã sai, hết hạn hoặc mật khẩu không đạt yêu cầu. Phản hồi quên mật khẩu dùng thông báo chung ở nhiều nhánh, nhưng cooldown vẫn có thể khác nhau; vì vậy không khẳng định toàn luồng loại bỏ hoàn toàn khả năng suy đoán email tồn tại.[^usecase]

## 3.7. Tiêu chí nghiệm thu tổng quát

Mỗi nhóm FR phải được liên kết với ít nhất một đường giao diện, hợp đồng backend, dữ liệu và ca kiểm thử. Một ca đạt cần ghi rõ môi trường, revision, dữ liệu chuẩn bị, thao tác, kết quả mong đợi và kết quả thực tế. Các ca từ chối quyền và lỗi mạng được xem là một phần của nghiệm thu, không chỉ kiểm tra luồng thành công. Ma trận chi tiết được trình bày ở chương 7 và phụ lục C.

# CHƯƠNG 4. THIẾT KẾ HỆ THỐNG

## 4.1. Kiến trúc tổng thể

MXH là monorepo npm workspaces gồm frontend và backend. Backend tổ chức nhiều module trong một process, dùng chung PostgreSQL và các adapter tích hợp. Đây là kiến trúc nguyên khối theo module; không có cơ sở để gọi hiện trạng là microservices hoặc mô tả Redis, queue hay API gateway như thành phần đã triển khai.

![Hình 4.1. Kiến trúc thành phần và ranh giới giao tiếp của MXH.](assets/02-architecture.png)

Trình duyệt gọi REST dưới /api/v1 và Socket.IO qua /socket.io. Tệp media đi trực tiếp từ trình duyệt tới Cloudinary; backend cấp chữ ký và kiểm tham chiếu trước khi ghi metadata. SMTP được backend gọi để gửi OTP. EventEmitter2 chuyển sự kiện trong process tới listener thông báo; luồng tin nhắn gọi gateway trực tiếp sau transaction.

Thiết kế này giữ số thành phần vận hành ở mức phù hợp với phạm vi đồ án, nhưng các trạng thái online, event, throttle và HTTP idempotency hiện nằm trong RAM process. Chạy thêm replica không tự đồng bộ các trạng thái đó. Phương án triển khai ban đầu vì vậy cần được nghiệm thu với một backend trước khi thiết kế mở rộng phân tán.[^kientruc]

## 4.2. Thiết kế module và phân tầng

| Module        | Thành phần chính                                    | Trách nhiệm                                       |
| ------------- | --------------------------------------------------- | ------------------------------------------------- |
| Auth          | AuthService, AccessSessionService, guards           | OTP, login, refresh, logout, xác minh phiên       |
| Users         | UsersService, UsersAuthService, repository          | Hồ sơ, Follow, facade dữ liệu tài khoản và phiên  |
| Posts         | PostsService, repository, mapper                    | Nội dung, quyền root, thread, tương tác, counters |
| Notifications | Listener, service, repository, mapper               | Lưu hoạt động, privacy preview và unread          |
| Messaging     | Service, repository, media verifier, typing gateway | DIRECT, lịch sử, gửi tin, unread, media chat      |
| Gateway       | EventsGateway                                       | Handshake, room user, online map, ngắt socket     |
| Media         | MediaService                                        | Cloudinary, chữ ký, URL, metadata và xóa asset    |
| Mail          | MailService                                         | Gửi email OTP qua Nodemailer                      |
| Prisma        | PrismaService                                       | Vòng đời kết nối và client truy vấn dùng chung    |

Controller không trả raw model tùy ý mà dùng projection phù hợp. UsersAuthService là facade cho xác thực, giúp bên gọi xác minh mật khẩu mà không nhận passwordHash. Repository không được export khỏi module; một số quan hệ DI dùng forwardRef do các module có phụ thuộc vòng. Việc dùng chung DB vẫn cho phép include hoặc lookup chéo bảng, nên kiến trúc chưa thực thi cơ chế cô lập sở hữu bảng tuyệt đối.[^module]

## 4.3. Vòng đời một yêu cầu HTTP

Yêu cầu đi qua Fastify và các guard toàn cục/theo route. Guard xác thực gán danh tính đã xác minh; interceptor xử lý idempotency khi đủ điều kiện. ValidationPipe kiểm DTO trước controller. Service kiểm quyền và nghiệp vụ, repository truy vấn hoặc thực hiện transaction; mapper tạo dữ liệu phản hồi. Ngoại lệ được chuẩn hóa bởi AllExceptionsFilter.

Validation bật whitelist, forbidNonWhitelisted và transform; thuộc tính lạ bị từ chối. Chuyển chuỗi thành số/boolean phụ thuộc metadata DTO, không phải phép chuyển tự động cho mọi trường. Các route công khai có thể không dùng guard danh tính hoặc dùng guard tùy chọn; token không hợp lệ ở guard tùy chọn bị xem như khách.

Mỗi phản hồi có x-request-id để đối chiếu log. Thành công trả trực tiếp DTO, không có một success envelope duy nhất: bài viết thường dùng items/nextCursor, còn hội thoại và thông báo dùng data/nextCursor/hasMore. DELETE 204 không có body. Client cần theo đúng contract thay vì ép mọi endpoint về một cấu trúc chung.[^httpdesign]

## 4.4. Mô hình dữ liệu

Hợp đồng có 14 model và 5 enum. Nhóm danh tính gồm User, Session, OtpVerification; nhóm xã hội gồm Follow, Post, PostMedia, PostLike, PostBookmark, Notification; nhóm hội thoại gồm Conversation, ConversationParticipant, Message, MessageMedia và MessageMediaDeletion. Bảng vật lý dùng lowerCamelCase, cột dùng camelCase.

![Hình 4.2. Quan hệ dữ liệu tài khoản, quan hệ xã hội và bài viết; nhãn 1–N là lực lượng chính của quan hệ.](assets/03-erd-social.png)

User có định danh email và username duy nhất. Follow dùng khóa chính kép followerId/followingId để biểu diễn quan hệ có hướng. Post chứa các self-reference parentId, rootId, repostOfId và quotedPostId nhằm phân biệt trả lời, nguồn chuỗi, đăng lại và trích dẫn. Hai bảng quan hệ PostLike và PostBookmark dùng khóa chính kép userId/postId; PostMedia.publicId là duy nhất.

![Hình 4.3. Quan hệ hội thoại và tin nhắn; reservation xóa ảnh là bảng độc lập không có khóa ngoại.](assets/04-erd-messaging.png)

Conversation.directKey duy nhất biểu diễn cặp user đã sắp xếp. ConversationParticipant lưu membership và lastReadAt. Message có khóa duy nhất senderId/clientMessageId; MessageMedia có publicId duy nhất và cặp messageId/order duy nhất. MessageMediaDeletion dùng publicId làm khóa để ngăn asset đang hoặc đã được dọn bị gắn lại.

Các ràng buộc nghiệp vụ không hoàn toàn nằm trong schema. Chẳng hạn, DIRECT có hai thành viên nhờ service tạo, không phải DB tự giới hạn số participant. Content 2.000 ký tự, tối đa 10 media/bài và 5 ảnh/tin được kiểm ở DTO/service. OTP type và trạng thái reservation là String; chỉ năm nhóm giá trị được khai báo enum trong contract.[^erd]

## 4.5. Thiết kế khóa, chỉ mục và vòng đời

Các chỉ mục theo author/time, parent/time, root/time, conversation/time và recipient/read/time phục vụ các đường đọc chính. ID CUID2 đóng vai trò định danh; thứ tự danh sách dựa trên thời gian và ID làm tie-breaker, không suy ra tính tuần tự thời gian từ chính ID.

Post.parent và Post.root dùng SetNull nếu hard-delete nguồn; vì vậy thuật toán giữ tombstone là cần thiết để không mất cấu trúc hoặc nguồn quyền. Xóa vật lý Post kéo theo media, like, bookmark và notification theo các FK tương ứng; xóa nguồn repost có Cascade, còn quote có thể mất tham chiếu qua SetNull. Xóa metadata DB không tự xóa tệp Cloudinary.

Thiết kế counter là sự phi chuẩn hóa có kiểm soát: lưu số đếm trên Post để phục vụ giao diện, đồng thời giữ quan hệ thực làm nguồn đối soát. Có script reconcile sửa sai lệch nhưng không có trigger tự tính lại mọi counter. Hướng tiếp cận này đòi hỏi kiểm tra transaction ở từng mutation và tránh dùng counter làm căn cứ duy nhất cho quyết định xóa dữ liệu.[^khoa]

## 4.6. Thiết kế xác thực và phiên

Access JWT chứa sub, email, username, sessionId; thời hạn mặc định 15 phút. Refresh JWT có sub và jti, dùng secret khác, mặc định 7 ngày. DB chỉ lưu SHA-256 refresh token trong Session. Cookie refresh được ký, HttpOnly, SameSite=Lax, path=/api/v1/auth và Secure khi production.

Mỗi request bảo vệ kiểm chữ ký/hạn JWT, Session tồn tại và đúng user, chưa revoke, chưa hết hạn, cùng trạng thái active/verified. Việc tra DB giúp token đã phát mất quyền khi phiên bị thu hồi. Session và cookie hiện cố định 7 ngày dù JWT_REFRESH_EXPIRES_IN có thể cấu hình; đây là điểm cần đồng bộ khi thay chính sách.

![Hình 4.4. Luồng refresh rotation; bước trả credentials diễn ra sau transaction và có thể bị mất do mạng.](assets/05-refresh-flow.png)

Refresh dùng transaction claim phiên cũ chưa revoke rồi tạo phiên mới; chỉ một request thắng. Dùng token cũ trong grace 20 giây nhận 401, không được phát lại credentials mới; ngoài grace có nhánh thu hồi toàn bộ phiên user và trả 403. Grace giảm nguy cơ thu hồi nhầm khi nhiều tab nhưng không giải quyết mọi trường hợp mất response sau commit.[^sessiondesign]

## 4.7. Thiết kế thông báo và realtime

Sau commit bài viết hoặc follow, service phát domain event. Listener xác định recipient, bỏ tự tương tác, ghi/touch Notification rồi tính lại quyền preview trước khi đẩy Socket.IO. LIKE, REPOST và FOLLOW có cơ chế tìm bản ghi cũ; REPLY và QUOTE tạo theo sự kiện. Chưa có unique tuple ở DB cho notification dedup, nên cạnh tranh có thể tạo trùng.

Room nghiệp vụ là user:{userId}, không phải room hội thoại hoặc room phiên riêng. Sự kiện conversation:new-message được gửi tới hai room user; conversation:read chỉ gửi về room người đọc để đồng bộ các tab. Các event auth nội bộ khiến gateway ngắt socket theo sessionId lưu trong client.data.

Quyền preview được tính cả khi đọc HTTP và push realtime. Nếu mất quyền bài, post trong Notification trở thành null, còn bản ghi và unread có thể vẫn tồn tại. Socket chỉ nhận dữ liệu không có timer kiểm exp chung; handshake và typing là các điểm xác minh nhìn thấy trong nguồn. Event thu hồi hiện chỉ tác động process chứa listener/gateway.[^realtimedesign]

# CHƯƠNG 5. TRIỂN KHAI CÁC NGHIỆP VỤ TRỌNG TÂM

## 5.1. Đăng ký, OTP và mật khẩu

Đăng ký trim/lowercase email và username, kiểm uniqueness rồi tạo User chờ và OTP REGISTER_VERIFY. Username cho phép 3–30 chữ, số, underscore; displayName đăng ký 2–80; mật khẩu mới 8–100 có chữ hoa, chữ thường và số. Password không được trim tự động.

OTP do server sinh dưới dạng sáu chữ số, lưu hash, hết hạn sau năm phút và tối đa năm lượt kiểm tra. Repository claim lượt bằng UPDATE có điều kiện attempts < 5 và expiresAt còn hiệu lực trước khi đối chiếu mã. Cách claim giúp các request cạnh tranh không cùng sử dụng một snapshot số lượt cũ. Xác minh thành công tiêu thụ OTP, bật verified và tạo Session trong transaction.

SMTP nằm ngoài transaction: đăng ký tạo dữ liệu rồi gửi thư, nếu gửi thất bại có bước xóa bù. Bước bù cũng có thể thất bại, nên không được xem như một transaction phân tán. Resend có cooldown 60 giây ngoài throttle HTTP. Reset dùng loại OTP khác, thay mật khẩu và revoke các phiên; reset thành công không tự đăng nhập.[^otptrienkhai]

## 5.2. Quyền chuỗi bài viết và nguồn nhúng

Khi tạo reply, service lấy parent, xác định rootId và kiểm quyền trên root; visibility của request được thay bằng visibility root. Khi root đổi quyền, repository cập nhật root và mọi row có rootId tương ứng trong một transaction. Reply không được tự cập nhật visibility, dù form sửa hiện vẫn hiển thị bộ chọn quyền.

Quote và repost chỉ chấp nhận nguồn còn có thể chia sẻ công khai. Mapper kiểm lại khi dựng nguồn nhúng: nếu nguồn chuyển PRIVATE, tác giả không còn hợp lệ hoặc root của reply không công khai thì nội dung nhúng bị che. Quyền xem hiện tại được ưu tiên hơn việc người dùng từng đọc hoặc lưu nội dung đó.

Sửa/xóa dựa trên tác giả, còn đọc dựa trên quyền root. Với update reply, triển khai có thể ghi thành công rồi gặp 403 khi nạp lại response nếu tác giả reply đã mất quyền root. Điều này cho thấy client không thể kết luận mọi response lỗi đều đồng nghĩa chưa có thay đổi dữ liệu.[^posttrienkhai]

## 5.3. Xóa bài và bảo toàn thảo luận

Xóa bài được xử lý theo quan hệ còn tồn tại, không chỉ theo replyCount. Repository khóa row, đọc lại trạng thái và đếm các tham chiếu parent/root ở statement mới. Nếu còn con hoặc root reference, hệ thống giữ tombstone và loại nội dung, media cùng các quan hệ cần dọn. Nếu không còn tham chiếu cần giữ, bài có thể bị hard-delete và ancestor tombstone đủ điều kiện được dọn tiếp.

![Hình 5.1. Quyết định giữ tombstone hoặc xóa vật lý; công việc xóa cloud nằm sau commit.](assets/06-delete-flow.png)

Ý nghĩa của tombstone là giữ ngữ cảnh và nguồn quyền của phần thảo luận còn lại. Một nút giữa chuỗi bị xóa không được làm con của nó trở thành root công khai. Việc dọn cloud sau commit là best effort, không có hàng đợi retry bền vững chung cho bài/profile. Metadata không còn hiển thị không có nghĩa asset đã chắc chắn được xóa ngay khỏi nhà cung cấp.[^xoabai]

## 5.4. Tương tác, counters và phân trang

Like, bookmark và repost dùng uniqueness để chống trùng quan hệ; thay đổi counter nằm cùng transaction với insert/delete quan hệ. Decrement chỉ xảy ra khi số row thực bị ảnh hưởng phù hợp, đồng thời tránh âm. Fast path response có thể lấy count đã đọc cộng một, nên không hứa phản hồi luôn là tổng mới nhất khi có cạnh tranh dù SQL cập nhật DB là nguyên tử.

Reconciler đếm like, bookmark, repost chưa xóa, quote chưa xóa và direct reply còn tồn tại. replyCount bao gồm tombstone cần giữ, không phải toàn bộ descendants hoặc chỉ reply hiển thị. Script xử lý theo batch 500 nhưng vẫn nạp danh sách đầu vào vào bộ nhớ và không dùng một snapshot xuyên suốt toàn lượt. Seed hiện đếm reply chưa xóa khác reconciler; không dùng seed như công cụ sửa dữ liệu thực.

Danh sách chính dùng cursor với thời gian và ID. Feed hoặc danh sách đã lưu có thể lấy ứng viên rồi lọc quyền, vì vậy items rỗng vẫn có nextCursor. Frontend phải chuyển nguyên cursor cho endpoint kế tiếp và không suy ra hết dữ liệu chỉ từ số phần tử. Tìm kiếm dùng ILIKE có escape wildcard, không phải search engine hay recommendation bằng học máy.[^counterpage]

## 5.5. Gửi tin và xử lý yêu cầu lặp

Mở DIRECT tạo directKey bằng cách sắp xếp hai userId rồi nối, kiểm hai tài khoản hoạt động/đã xác minh và cấm tự nhắn. Unique directKey xử lý cạnh tranh tạo cùng cặp. Membership được kiểm ở lịch sử, gửi, read, chữ ký upload và typing; senderId luôn lấy từ phiên.

![Hình 5.2. Gửi tin có ảnh và phục hồi khi gửi lại cùng định danh.](assets/07-message-flow.png)

Khi gửi, service kiểm text/media cơ bản rồi tìm Message theo senderId/clientMessageId. Nếu có trong cùng hội thoại, trả tin cũ mà không so body/media của payload mới và không phát lại socket; nếu ở hội thoại khác trả 409. Với tin mới, service xác minh ảnh trước transaction, repository khóa asset và kiểm reservation rồi ghi Message, MessageMedia, Conversation.updatedAt.

Frontend giữ cùng ID khi body đã trim và danh sách metadata media theo thứ tự không đổi. Thay caption, ảnh hoặc thứ tự tạo ý định mới và ID mới. Đây là trách nhiệm client đối với semantics của API; backend chưa kiểm fingerprint payload theo clientMessageId. Sau reload hoặc rời hội thoại, ID chờ và media state không được phục hồi, dù văn bản nháp có thể còn.

Khóa duy nhất trong DB giúp chống nhân bản Message qua restart process. Nó không đảm bảo exactly-once đối với mọi side effect: lỗi sau commit có thể làm HTTP thất bại; retry trả tin đã lưu nhưng không phát lại event. Client khôi phục bằng HTTP khi reconnect hoặc làm mới.[^guitin]

## 5.6. HTTP idempotency và sự khác biệt với ID tin nhắn

Idempotency-Key tùy chọn áp dụng cho mutation HTTP có danh tính sau guard. Khóa scope theo user, fingerprint gồm method, URL và raw body được chuẩn hóa thứ tự object key. Cùng key khác fingerprint trả 409; đang xử lý trả 409; hoàn tất phát lại status/body và header replay. Cache Map có TTL mặc định năm phút, dọn mỗi phút và mất qua restart.

Cơ chế này khác uniqueness sender/clientMessageId ở ba điểm. Thứ nhất, HTTP cache hữu hạn và chỉ trong process, còn uniqueness của tin nằm trong DB. Thứ hai, HTTP fingerprint kiểm payload, còn ID tin chỉ tìm bản ghi cũ trong cùng hội thoại. Thứ ba, cache không phát lại toàn bộ header/cookie, nên không được dùng như cách lưu và phát lại credentials của login/refresh anonymous. Hai cơ chế bổ sung nhau nhưng không thay thế ràng buộc nghiệp vụ.[^idempotency]

## 5.7. Media, xác minh và dọn ảnh

Ảnh chat có giới hạn tối đa năm tệp JPEG, PNG, WebP hoặc GIF, mỗi tệp không quá 10 MiB. Backend kiểm prefix thuộc user, chữ ký, publicId/version, loại image/upload và metadata thực từ Cloudinary. Bài viết cho tối đa 10 media; frontend chặn ảnh trên 10 MiB, video/audio trên 100 MiB, nhưng mức xác minh backend post/profile không giống chat.

Media bài kiểm prefix và chữ ký phản hồi, tự dựng URL; các kích thước/thời lượng do client gửi chưa được xác minh metadata giống ảnh chat. Avatar/banner kiểm cặp URL/publicId theo cloud/path/user, không gọi metadata để xác nhận tồn tại. Vì vậy không gom cả ba miền thành một khẳng định chung rằng mọi tệp đều được kiểm kích thước và định dạng thực phía server.

Cleanup ảnh chat chọn asset cũ hơn 24 giờ cùng các reservation PENDING cần retry. Khi apply, transaction dùng advisory lock theo publicId và kiểm MessageMedia; nếu chưa có tham chiếu thì tạo/giữ reservation, commit rồi gọi xóa cloud. Luồng gửi dùng cùng khóa và từ chối asset có reservation. Nếu send thắng, cleanup thấy tham chiếu và bỏ qua; nếu cleanup thắng, send phải yêu cầu tải lại ảnh.

Dry-run chỉ liệt kê ứng viên và chưa kiểm tham chiếu DB, nên không phải số orphan đã xác định. Reservation PENDING giúp retry lỗi cloud; DELETED giữ lại để chặn gắn publicId cũ. Hai worker cleanup chưa có lease owner độc quyền suốt cuộc gọi cloud. URL media vẫn công khai: ai có link có thể truy cập mà không cần đăng nhập MXH.[^mediatrienkhai]

## 5.8. Unread, typing và phục hồi nhiều tab

Unread hội thoại là số tin của người khác có createdAt lớn hơn lastReadAt, hoặc tất cả nếu chưa có mốc. Mark-read dùng thời điểm server, không dùng messageId cuối mà client chứng minh đã thấy. Giao diện chỉ tự đánh dấu khi tab hiển thị, lịch sử tải xong và người dùng ở cuối. Event read gửi về các tab của người đọc, không phải biên nhận đối phương đã xem từng tin.

Typing dùng Socket.IO với conversationId/isTyping; server xác minh phiên và membership rồi thêm userId/streamId. Client phát true từ thay đổi văn bản, tối đa một lần mỗi hai giây; bên nhận hết hạn mỗi stream sau khoảng bốn giây. Một tab stop chỉ xóa stream của tab đó. Chọn ảnh, chờ upload và khôi phục draft không tự tạo typing; typing không ghi DB hay tăng unread.

Frontend giữ access token trong RAM, dùng một Promise refresh trong client, BroadcastChannel và Web Locks khi có để phối hợp giữa tab. Generation/authEpoch và AbortController ngăn kết quả cũ cập nhật sang tài khoản mới. Nếu thiếu API phối hợp hoặc mất response refresh, tab thua vẫn có thể phải đăng nhập lại; đây là giới hạn được thiết kế nhận biết, không phải cam kết mọi browser luôn refresh đúng một lần.[^unreadtyping]

# CHƯƠNG 6. GIAO DIỆN VÀ HƯỚNG DẪN SỬ DỤNG

## 6.1. Tổ chức giao diện

Frontend được chia thành ba vùng nghiệp vụ Social, People và Inbox, nằm trong shell có điều hướng, tìm kiếm và badge. Trang auth được xử lý riêng. Shell quản lý phiên và một socket theo user; đổi tài khoản dựng lại vùng state riêng để tránh giữ dữ liệu của danh tính trước.

![Hình 6.1. Bản đồ điều hướng và các nhóm màn hình chính; đây là sơ đồ chức năng, không phải ảnh chụp nghiệm thu.](assets/08-navigation.png)

| Vùng màn hình | Đường dẫn tiêu biểu               | Nội dung và tương tác                    |
| ------------- | --------------------------------- | ---------------------------------------- |
| Tài khoản     | /login, /register, /verify-otp    | Đăng ký, OTP, đăng nhập                  |
| Khôi phục     | /forgot-password, /reset-password | Xin mã và đặt mật khẩu mới               |
| Nội dung      | /, /explore, /search              | Feed, khám phá, từ khóa và tải thêm      |
| Chi tiết/soạn | /posts/{id}, /compose             | Chuỗi trả lời, tạo bài/reply/quote       |
| Cá nhân       | /bookmarks, /likes                | Bài đã lưu và đã thích của mình          |
| Thành viên    | /people, /profile/{username}      | Tìm người, profile và quan hệ follow     |
| Cài đặt       | /settings                         | Profile, mật khẩu, đăng xuất             |
| Liên lạc      | /notifications, /messages/{id}    | Hoạt động, DIRECT, ảnh, unread và typing |

Desktop dùng rail trái, luồng nội dung và discovery; dưới 1.179 px ẩn discovery, 731–960 px thu rail, từ 730 px trở xuống chuyển sang điều hướng dưới. Inbox có breakpoint riêng để đổi thành một cột. Những mốc này là hành vi CSS trong source, chưa phải kết quả nghiệm thu mọi viewport.[^giaodien]

## 6.2. Luồng tài khoản và hồ sơ

Người dùng vào đăng ký, nhập email, username, tên hiển thị và mật khẩu; tiếp tục nhập mã trong email. Khi mã hết hạn hoặc chưa nhận được thư, có thể gửi lại sau thời gian chờ. Đăng ký chưa xác minh không đủ để đăng nhập. Quên mật khẩu mở form yêu cầu mã rồi chuyển sang form reset; form reset hiện không có nút gửi lại mã, nên cần quay lại bước yêu cầu khi mã hết hạn.

Sau đăng nhập, trang cài đặt cho phép sửa tên, bio và ảnh. Tên đăng ký cho phép 2–80 ký tự trong khi cập nhật tên giới hạn 1–50; bio tối đa 250. Đổi mật khẩu mặc định chọn đăng xuất các thiết bị khác. Email và username chỉ hiển thị trong hồ sơ hiện tại, chưa có API thay đổi qua form này.

## 6.3. Luồng bài viết và thành viên

Người dùng đọc khám phá hoặc tìm nội dung công khai khi chưa đăng nhập; feed cá nhân cần phiên. Khi soạn bài, người dùng chọn phạm vi và media, kiểm tra preview rồi gửi. Upload thực hiện trước, bài được tạo sau khi đủ metadata. Gửi lỗi giữ văn bản và tệp đã upload trong màn hình hiện tại để thử lại.

Thao tác reply, quote và repost thể hiện các quan hệ khác nhau. Reply nối vào thảo luận và theo quyền root; quote tạo nội dung riêng tham chiếu nguồn công khai; repost chia sẻ lại không kèm nội dung riêng. Like/bookmark có trạng thái bật/tắt sau khi API xác nhận. Nút số lượt thích hiện dùng để thích/bỏ thích, chưa mở danh sách người thích.

Trang /people tìm hoặc gợi ý thành viên; trang hồ sơ hiển thị bio, ảnh, số quan hệ và tab bài/trả lời. Follow/unfollow cập nhật sau khi server xác nhận. Bộ lọc “Có tệp đính kèm” hiện chỉ lọc IMAGE/VIDEO, không bao gồm bài chỉ AUDIO; nhãn giao diện không được suy rộng hơn điều kiện truy vấn.[^sudungbaiviet]

## 6.4. Luồng thông báo và tin nhắn

Thông báo hiển thị hoạt động, trạng thái đọc và preview nếu còn được phép xem. Người dùng chọn “Đánh dấu đã đọc” hoặc “Đọc tất cả”; mở bài hoặc hồ sơ từ thông báo không tự đánh dấu. Số chưa đọc của thông báo độc lập với số tin nhắn chưa đọc.

Để nhắn tin, người dùng chọn hội thoại cũ, tìm người nhận ở màn soạn tin hoặc bấm “Nhắn tin” từ hồ sơ. Có thể gửi text, ảnh không caption hoặc nhóm ảnh có caption. Trong màn hình hiện tại, lỗi upload có thể thử lại từng ảnh; ảnh sẵn sàng được dùng lại. Khi không rõ tin đã lưu chưa, giữ nguyên payload để retry cùng ý định; sau reload cần đọc lịch sử trước vì ID chờ không được khôi phục.

Viewer ảnh hỗ trợ chuyển trái/phải, Escape và trả focus về nút mở. Khi xem tin cũ hoặc ở tab nền, UI không tự đánh dấu đã đọc. “Đang nhập” là trạng thái tạm thời, không được hiểu là dấu online, đã gửi hoặc đã xem.[^sudunginbox]

## 6.5. State, bản nháp và xử lý lỗi

| Loại dữ liệu                        | Nơi lưu                           | Giới hạn phục hồi                               |
| ----------------------------------- | --------------------------------- | ----------------------------------------------- |
| Access token                        | RAM client                        | Reload cần bootstrap refresh                    |
| Refresh token                       | Cookie ký, HttpOnly               | Phụ thuộc phiên DB, cookie policy và rotation   |
| Văn bản bài/tin                     | sessionStorage theo user/ngữ cảnh | Best effort; storage chặn/đầy có thể mất nháp   |
| File, preview, metadata upload      | Component/ref và object URL       | Mất khi reload/rời màn; cần cleanup URL/request |
| clientMessageId/Idempotency-Key chờ | RAM intent hiện tại               | Không hứa retry cùng ID sau reload              |
| Theme                               | localStorage                      | Giữ lựa chọn giao diện, không chứa access token |

Các vùng dữ liệu phân biệt lỗi tải đầu với lỗi tải thêm, có thao tác thử lại và dùng abort/epoch để bỏ kết quả đến muộn. Không phải mọi lỗi đều hiện banner: request badge trong shell có nhánh bỏ qua lỗi. Không phải mọi mutation đều optimistic trước response; nhiều toggle và follow chỉ cập nhật sau thành công. Draft text được tách khóa theo user nhưng không bị quét xóa toàn bộ khi logout.[^stateui]

## 6.6. Thiết kế thị giác và khả năng tiếp cận

Hệ thống dùng Noto Sans local, token màu xanh teal, nền trung tính và light/dark theo hệ thống hoặc lựa chọn lưu. Có skip link, label biểu mẫu, aria-pressed, vùng status/alert, focus-visible và reduced motion. Những cấu trúc này hỗ trợ sử dụng bằng bàn phím và công nghệ hỗ trợ, nhưng cần kiểm nghiệm thực tế khi thay CSS hoặc markup.

Appearance suite chỉ kiểm một số cặp token, trạng thái và viewport. Alt kiểu “Ảnh 1” là nhãn thứ tự, chưa mô tả nội dung ảnh. Vì vậy báo cáo ghi nhận cơ chế đã có và điều kiện kiểm tra tiếp, không công bố toàn sản phẩm đạt WCAG hoặc hoạt động giống nhau trên mọi trình duyệt.[^a11y]

# CHƯƠNG 7. KIỂM THỬ VÀ ĐÁNH GIÁ BẰNG CHỨNG

## 7.1. Chiến lược kiểm thử

Kiểm thử cần đi theo rủi ro nghiệp vụ. Unit/fixture phù hợp để kiểm quyền, mapping, payload, retry và các nhánh lỗi. DB integration cần cho claim OTP, transaction, khóa, uniqueness và retention. Browser/appearance cần cho điều hướng, nhiều tab, upload, focus và responsive. Live với dịch vụ thật cần để xác nhận tích hợp, không thay bằng mô phỏng cloud.

Default gate gồm format check, lint zero warnings, default tests và build. Các suite PostgreSQL, browser, live, cloud và container không mặc định nằm trong gate. Một file có tên test hoặc một script tồn tại chưa đồng nghĩa CI đã chạy nó. Đặc biệt seed:check chạy riêng và inbox-browser.test.mjs độc lập chưa được manifest/CI gọi.[^teststrategy]

## 7.2. Môi trường và điều kiện

| Tầng                  | Dịch vụ/dữ liệu                                | Bằng chứng phù hợp khi chạy                             |
| --------------------- | ---------------------------------------------- | ------------------------------------------------------- |
| Unit backend/frontend | Fixtures, stub và model                        | Quy tắc, contract, mapping, lifecycle được nêu trong ca |
| Typing transport      | Socket.IO loopback, session/membership fixture | Tín hiệu start/stop, expiry và thu hồi theo fixture     |
| DB integration        | PostgreSQL riêng đã migrate, có thể bỏ         | Transaction, cạnh tranh và toàn vẹn trên DB thật        |
| Browser               | Vite, Chromium, API/cloud fixture              | Hành vi React/DOM theo kịch bản                         |
| Appearance            | Browser fixture, viewport/theme                | Hình thức và accessibility trong phạm vi ca             |
| Live/cloud            | Backend/DB/cloud thử nghiệm thật               | Luồng tích hợp có ghi dữ liệu, cần kiểm soát cleanup    |
| Black-box HTTP        | Backend đã chạy, hai tài khoản test            | Contract quan sát từ ngoài; phải ghi cả số skip         |

DB test có guard loopback và chặn production trong các suite tương ứng, nhưng không chứng minh database đã chọn có thể xóa an toàn. Retention có tác động toàn cục nên cần DB dùng một lần. Black-box không có cùng guard hostname/production; operator phải chọn đích thử riêng. Không có ca fail khi toàn bộ bị skip không được xem là nghiệm thu thành công.

## 7.3. Bộ ca nghiệm thu đề nghị

Các hàng dưới đây là kịch bản để chạy trên môi trường thử; cột kết quả là mong đợi, không phải xác nhận đã thực thi trong lần biên soạn báo cáo. Chuẩn bị A và B đã xác minh, C không tham gia hội thoại, một phiên khách và các tài khoản/trạng thái riêng cho ca OTP.

| Mã    | Điều kiện và thao tác                               | Kết quả mong đợi                                                               |
| ----- | --------------------------------------------------- | ------------------------------------------------------------------------------ |
| TC-01 | Đăng ký hợp lệ rồi verify OTP đúng                  | User verified, OTP tiêu thụ, tạo Session; đăng ký chưa verify chưa có phiên    |
| TC-02 | OTP sai/hết hạn và nhiều request cạnh tranh         | Không xác minh sai; lượt claim không vượt quy tắc; hết lượt bị chặn            |
| TC-03 | A login; thu hồi session rồi gọi API riêng/typing   | HTTP và event có xác minh lại từ chối phiên đã revoke                          |
| TC-04 | Hai tab cùng refresh; thử lại refresh cũ            | Một transaction thắng; grace 401 không phát credentials cũ; UI không lẫn user  |
| TC-05 | A tạo root FOLLOWERS, B reply, C chỉ follow B       | C không đọc được chuỗi; A chuyển PRIVATE thì B không vượt quyền root           |
| TC-06 | Xóa root/nút giữa còn con hoặc root reference       | Giữ tombstone cần thiết; không lộ content/media; không đứt liên kết còn dùng   |
| TC-07 | Like/bookmark/repost và retry/cạnh tranh            | Không trùng cặp; counter DB theo thay đổi thực; hủy không giảm nhiều lần       |
| TC-08 | Trang ứng viên bị lọc quyền và còn cursor           | Client tải tiếp; không kết luận hết từ items rỗng; merge không lặp ID          |
| TC-09 | B tương tác A, A tự tương tác, sau đó bài mất quyền | B tạo thông báo phù hợp; bỏ tự báo; preview bị che nhưng unread có thể còn     |
| TC-10 | Mở DIRECT A/B nhiều lần; C đọc/gửi/xin chữ ký       | Dùng cùng hội thoại A/B; C bị từ chối theo endpoint                            |
| TC-11 | Gửi tin rồi mất response sau commit; retry cùng ID  | Chỉ một Message; retry trả tin cũ, không hứa phát lại socket                   |
| TC-12 | Đổi payload nhưng giữ ID cũ trong cùng hội thoại    | API trả bản cũ theo semantics hiện tại; client đúng phải sinh ID mới           |
| TC-13 | Tin ảnh-only, năm ảnh, ảnh thứ sáu hoặc >10 MiB     | Nhận trường hợp hợp lệ; từ chối vượt hạn/metadata sai; giữ đúng order          |
| TC-14 | Send cạnh tranh cleanup trên cùng publicId          | Nếu đã gắn thì không xóa; nếu đã reserve thì không gắn vào tin mới             |
| TC-15 | Tab nền/xem tin cũ so với tab hiển thị ở cuối       | Chỉ điều kiện UI phù hợp mới tự mark-read; không tạo read receipt đối phương   |
| TC-16 | Hai tab đối phương cùng typing, một tab stop        | Stream còn hoạt động vẫn hiện; hết khoảng bốn giây thì tự ẩn                   |
| TC-17 | Đổi user giữa lúc request cũ chưa trả               | Không cập nhật dữ liệu user cũ vào shell user mới                              |
| TC-18 | Mobile/desktop, light/dark, bàn phím và viewer      | Không che thao tác chính; focus/đóng dialog đúng trong phạm vi được nghiệm thu |

Với TC-11 và TC-14 cần ghi bằng chứng DB và log xử lý cạnh tranh, không chỉ quan sát một thông báo thành công trên UI. Với TC-13 cần phân biệt metadata cloud fixture và upload thật. Bộ kịch bản mở rộng từ tiêu chí AC hiện có và các khoảng trống đã được ghi trong tài liệu.[^testcases]

## 7.4. Kết quả kiểm chứng đã có

| Ngày       | Nguồn bằng chứng                          | Kết quả được ghi                                           | Giới hạn                                              |
| ---------- | ----------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------- |
| 01/12/2026 | Báo cáo chất lượng kỹ thuật               | Backend 182/182; frontend 66/66; format, lint và build đạt | Node 26.13.1/npm 11.20.0; chưa tái hiện runtime CI    |
| 02/12/2026 | Phần review bổ sung cùng báo cáo          | Tự rà soát diff ở backend, frontend, config và docs        | Không phải reviewer độc lập; không xác nhận thị giác  |
| 05/12/2026 | Kiểm chứng tài liệu và check-results.json | 39 Markdown, 1.808 liên kết cục bộ, 0 lỗi cấu trúc/độ phủ  | Kiểm tĩnh, không gọi API hoặc dịch vụ thật            |
| 05/12/2026 | Đối chiếu API/schema/tooling              | 53 route, 14 model, 5 enum, 148 khai báo trường            | Số trường gồm scalar và quan hệ; chưa inspect DB live |

Báo cáo 01/12 ghi rõ không chạy PostgreSQL integration, browser/Playwright, live/cloud hoặc container/deployment trong lượt đó. Lượt review 02/12 vẫn là tự review. Các số pass không được chuyển thành kết quả kiểm thử ngày 06/12/2026, cũng không được dùng để suy ra tỷ lệ coverage hoặc năng lực production.[^testhistory]

Báo cáo tài liệu ngày 05/12 đối chiếu 44 scripts, 54 mục dependency trực tiếp, 5 gói migration, 13 snapshot và 40 tên biến môi trường. Số liệu chứng minh độ bao phủ kiểm kê ở phạm vi bộ lọc của công cụ. Checker kiểm target liên kết tồn tại và một số contract bằng parser theo hình thức source hiện tại; chưa kiểm mọi anchor, render Mermaid, nội dung file đích hoặc ngữ nghĩa của từng câu.[^docchecks]

## 7.5. Đánh giá bảo mật và tính đúng

Các điểm mạnh của thiết kế gồm kiểm trạng thái Session ở HTTP, claim OTP nguyên tử, quyền root của thread, uniqueness tương tác/tin nhắn, metadata ảnh chat và khóa chung send/cleanup. Các cơ chế này giải quyết những rủi ro cụ thể, nhưng không tạo ra bằng chứng hệ thống đã qua pentest toàn diện.

Các điểm cần cải thiện gồm socket chỉ nhận chưa có timer exp chung, revoke chưa phân tán, URL media công khai, TTL refresh chưa thống nhất, draft text còn sau logout, mã lỗi generic có thể lệch miền và dedup notification thiếu unique DB. Luồng root thiếu trong dữ liệu lỗi và trường hợp write thành công rồi response lỗi cần có regression trên dữ liệu/môi trường phù hợp.[^securityeval]

## 7.6. Giới hạn đánh giá hiệu năng

Cursor, index và batch lookup cho thấy ý định giảm chi phí truy vấn và tránh tải dữ liệu theo từng dòng. Chưa có benchmark, EXPLAIN trên tập dữ liệu định danh, số kết nối đồng thời, p95 latency hoặc ngân sách tài nguyên. Vì vậy báo cáo không công bố mức “nhanh”, O(1), SLA hay số user chịu được như một kết quả thực nghiệm.

Đợt đo tiếp theo nên xác định revision, cấu hình máy, kích thước DB, phân bố quyền và số hội thoại; đo riêng feed, thread, tìm kiếm, gửi tin và reconnect. Cần báo cáo tỷ lệ lỗi, độ trễ theo phân vị và mức dùng CPU/RAM/DB, kèm số client và thời lượng. Đây là thiết kế phép đo đề xuất, chưa phải số liệu của đồ án hiện tại.

# CHƯƠNG 8. CÀI ĐẶT, TRIỂN KHAI VÀ VẬN HÀNH

## 8.1. Điều kiện và cấu hình

Cài đặt dùng npm workspaces với lockfile gốc. Tài liệu yêu cầu Node từ 22.18.0 và npm 11.19.0; CI pin các phiên bản này. Cần PostgreSQL riêng đã chuẩn bị, SMTP phù hợp validation và Cloudinary thử nghiệm để chạy đầy đủ nghiệp vụ. Không có chế độ bỏ toàn bộ cấu hình dịch vụ khi AppModule khởi động.

| Nhóm         | Biến tiêu biểu                                                      | Lưu ý                                                |
| ------------ | ------------------------------------------------------------------- | ---------------------------------------------------- |
| Server/DB    | NODE_ENV, PORT, DATABASE_URL, CORS_ORIGIN                           | Cổng và origin phải khớp proxy                       |
| Token/cookie | JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, COOKIE_SECRET                | Cookie secret ít nhất 32 ký tự; không đưa vào client |
| Hạn token    | JWT_ACCESS_EXPIRES_IN, JWT_REFRESH_EXPIRES_IN                       | Không tự thay TTL Session/cookie cứng 7 ngày         |
| Email        | SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, EMAIL_FROM | Joi hiện giới hạn host và cổng                       |
| Media        | CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET    | Secret chỉ ở server                                  |
| Frontend     | MXH_BACKEND_URL, VITE_API_ORIGIN                                    | Biến VITE được đóng vào bundle                       |

Backend mặc định PORT=5000, trong khi .env.example ghi 3001. Có thể chọn 5000 để khớp Vite mặc định hoặc đổi MXH_BACKEND_URL theo cổng đã chọn. Frontend dùng localhost:3000 với strictPort. SMTP validation chỉ chấp nhận mailhog hoặc smtp.gmail.com, cổng 1025/587/465; không thể thay provider tùy ý mà không kiểm và sửa validation.[^caidat]

## 8.2. Các bước cài đặt local

Các lệnh dưới đây là hướng dẫn cho môi trường thử, chưa được thực thi như một phần biên soạn báo cáo. Chỉ sao chép file mẫu nếu file đích chưa có, sau đó điền cấu hình bằng công cụ quản lý môi trường cục bộ; không ghi đè .env đang sử dụng.

```sh
# Tại thư mục gốc
npm ci
# Nếu CHƯA có các file đích:
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Khởi tạo schema bằng graph migration hiện có trên database thử rỗng. Prisma RC dùng cú pháp theo CLI của repository, không thay bằng migrate dev/deploy của thế hệ khác.

```sh
cd backend
npm run contract:emit
npx --no-install prisma db migrate --help
npx --no-install prisma migration status
npx --no-install prisma db migrate --show
# Chỉ apply sau khi xác nhận đúng DB và đường migration:
npx --no-install prisma db migrate
```

Khi DB thử đã migrate, có thể kiểm dataset rồi seed nếu cần. Seed thật ghi dữ liệu, không chạy trên DB cần giữ hoặc production.

```sh
# Trở về thư mục gốc
npm run seed:check -w backend
npm run seed -w backend -- --dry-run
npm run seed -w backend
npm run dev
```

Seed dry-run chỉ thống kê dataset trước kết nối, không xác nhận DB/schema hoạt động. Sau khi chạy app, kiểm health đúng cổng, đọc /explore, login và me/feed, sau đó dùng hai tài khoản thử để kiểm hội thoại. Health chỉ báo process trả lời được, không thay kiểm DB, SMTP hoặc cloud.

## 8.3. Build và phát hành

Quy trình chất lượng ứng viên gồm npm run format:check, npm run lint, npm test và npm run build. Frontend build tạo dist; backend build emit contract và tsc --noEmit, không tạo dist/main.js. Runtime backend là node với SWC loader chạy src/index.ts.

```sh
# Gốc repository
npm run format:check
npm run lint
npm test
npm run build

# Runtime backend từ thư mục backend
node --import @swc-node/register/esm-register src/index.ts
```

Dockerfile backend build từ gốc repository, dùng node:22-alpine, chạy user nestjs và copy dependencies. SWC là devDependency nhưng runtime cần dùng; cắt toàn bộ devDependencies có thể làm lệnh khởi động thất bại. Image chưa được xác nhận chạy thành công trong lượt báo cáo và tag Node 22 Alpine chưa pin đúng patch của CI.[^buildrelease]

## 8.4. Topology triển khai đề nghị

Triển khai ban đầu nên có một backend, PostgreSQL, static host/reverse proxy và TLS. Browser upload trực tiếp/CDN vẫn đi Cloudinary. Same-origin giúp frontend giữ VITE_API_ORIGIN rỗng; proxy ưu tiên /api/v1 và /socket.io trước SPA fallback.

Socket.IO cần cả polling và WebSocket upgrade; các deep link /posts/{id}, /profile/{username}, /messages/{id} cần mở được shell khi reload. Khi dùng origin backend riêng, CORS credentials và cookie SameSite phải được kiểm ở site thực. CORS không tự làm cookie cross-site hoạt động. Chưa có trustProxy và cấu hình reverse proxy production để khẳng định IP rate limit là IP người dùng thật.

Trước release cần review migration, backup và thử restore trên DB riêng, nghiệm thu staging và ghi revision/artifact. Rollback code chỉ an toàn khi schema còn tương thích. Source chưa có CD, compose/Kubernetes, rollout tự động hoặc cơ sở để công bố zero downtime.[^deploy]

## 8.5. Bảo trì, backup và xử lý sự cố

| Công việc        | Cơ chế/lệnh hiện tại                      | Điểm kiểm soát                                           |
| ---------------- | ----------------------------------------- | -------------------------------------------------------- |
| Đối soát counter | reconcile:counters                        | Ghi dữ liệu; xem scanned, corrected, discrepancies       |
| Retention DB     | purge:retention                           | Ghi thật toàn DB; không có dry-run                       |
| Dọn ảnh chat     | purge:message-media, mặc định dry-run     | Dry-run là candidates; --apply mới reserve/check/xóa     |
| Liveness         | GET /api/v1/health                        | Không kiểm phụ thuộc DB/mail/cloud                       |
| Điều tra lỗi     | Fastify log, x-request-id, error envelope | Tìm theo request; không coi request ID là định danh user |
| Backup/restore   | Quy trình cần chuẩn bị                    | Chưa có lịch, owner, RPO/RTO và diễn tập được xác nhận   |

Retention xóa OTP quá hạn hơn một ngày, Session revoked hoặc quá hạn hơn 30 ngày, notification đã đọc cũ hơn 90 ngày và tombstone không còn tham chiếu. Session revoked có thể bị xóa ngay khi chạy, không phải mọi Session đều được giữ thêm 30 ngày. Tombstone dùng batch 200 với lock/recheck.

Purge retention và reconcile có nhánh catch/log chưa đặt exitCode lỗi; scheduler tương lai phải kiểm cả log/kết quả. Purge ảnh chat có thống kê failed và exitCode lỗi, nhưng vẫn cần theo dõi backlog PENDING. Có file script không đồng nghĩa đã có cron chạy trên máy chủ.

Backup DB chứa metadata ảnh nhưng không chứa binary Cloudinary. Quy trình phục hồi cần chuẩn bị DB đích riêng, restore, kiểm schema/constraints, dữ liệu thread/message và smoke nghiệp vụ. Chưa có giá trị RPO/RTO được chốt; không tự đưa một lịch backup minh họa thành cam kết vận hành.[^vanhanh]

## 8.6. Tình huống sự cố tiêu biểu

**API trả HTML:** kiểm thứ tự proxy và SPA fallback trước khi sửa client. **Health đạt nhưng feed lỗi:** kiểm DB, schema và migration thay vì kết luận backend khỏe toàn diện. **Refresh lặp:** kiểm cookie Secure/site/path, origin, nhiều tab và token revoked. **Socket không cập nhật:** kiểm handshake, path, upgrade, session rotation và số process; tải lại REST để khôi phục dữ liệu.

**Upload bị từ chối:** kiểm prefix, chữ ký/version, metadata, kích thước và reservation; không sửa DB để gắn URL tùy ý. **Counter lệch:** phân tích mutation, tombstone hoặc seed trước khi reconcile. **OTP không đến:** xem SMTP validation, TLS và log gửi; phản hồi chung forgot-password không xác nhận email đã gửi thành công. Các tình huống cần ghi thời điểm và request ID, tránh đưa password, cookie hoặc token vào log chia sẻ.

# CHƯƠNG 9. ĐÁNH GIÁ, KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 9.1. Kết quả đạt được trong phạm vi có bằng chứng

Ở mức hiện trạng mã nguồn và tài liệu, đề tài hình thành một hệ thống xuyên suốt từ giao diện đến dữ liệu. Bảy nhóm FR được liên kết với tài khoản, hồ sơ, theo dõi, nội dung, hội thoại, thông báo và media. Hợp đồng 53 route và 14 model làm rõ phần giao tiếp và lưu trữ; các kịch bản kiểm thử hỗ trợ truy vết quy tắc quan trọng.

Đóng góp kỹ thuật nổi bật là cách tổ chức quyền thread theo root, giữ tombstone khi xóa, gắn token với Session có thể thu hồi, claim OTP dưới cạnh tranh, chống nhân bản tin bằng uniqueness và đồng bộ send/cleanup bằng khóa asset. Frontend bổ sung phối hợp nhiều tab, loại kết quả phiên cũ, retry upload và bản nháp theo ngữ cảnh.

Ở mức kiểm chứng đã được ghi, báo cáo lịch sử xác nhận default tests và gate chất lượng trong môi trường ngày 01/12; bộ tài liệu 05/12 xác nhận các kiểm tra tĩnh. Các mức bằng chứng này đủ để trình bày thiết kế và đánh giá khả năng bảo trì, nhưng chưa đủ để nghiệm thu toàn bộ môi trường production, hiệu năng hoặc an ninh.[^danhgia]

## 9.2. Hạn chế

**Phạm vi sản phẩm:** chưa có quản trị, moderation/block/report, OAuth, nhóm chat, cuộc gọi, sửa/thu hồi tin và mã hóa đầu cuối. API danh sách người thích chưa có màn dùng. Quy trình sửa bài chưa thay danh sách media.

**Độ bền và mở rộng:** event bus, online map, cache idempotency và limiter nằm trong process; chưa có outbox, queue bền, distributed adapter hoặc event replay. Notification có thể thiếu sau crash hoặc trùng khi listener cạnh tranh. Sticky session chưa giải quyết đồng bộ revoke và trạng thái giữa replica.

**Riêng tư và nhất quán:** media URL công khai; draft text còn sau logout; TTL session/cookie và refresh JWT có thể lệch; semantics read là thời điểm server, không phải watermark từng tin. Một số nhánh lỗi sau commit, mã lỗi generic và seed counter cần được chuẩn hóa.

**Bằng chứng và vận hành:** chưa có benchmark, coverage threshold bắt buộc, pentest, DB readiness, monitor/alert/backup/CD đã provision. Default CI chưa chạy DB/browser/live/cloud/container. Các giới hạn này không đồng nghĩa mọi chức năng thất bại; chúng xác định phần chưa được chứng minh hoặc còn cần cải thiện.[^hanche]

## 9.3. Hướng phát triển và tiêu chí hoàn tất

| Ưu tiên      | Hạng mục đề nghị                                                | Tiêu chí nghiệm thu đề nghị                                                 |
| ------------ | --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 1            | Đồng bộ TTL, mã lỗi theo miền, seed counter và exitCode scripts | Unit/DB regression phù hợp; cấu hình và docs nhất quán                      |
| 1            | Readiness, container smoke, log và thử restore                  | Phân biệt process sống với DB sẵn sàng; restore DB riêng và smoke nghiệp vụ |
| 2            | Outbox/retry và unique notification                             | Thử crash giữa commit/publish; retry không nhân bản theo semantics đã định  |
| 2            | Chính sách socket expiry, draft và media riêng                  | Test thu hồi, nhiều tab, URL ngoài phiên theo quyết định sản phẩm           |
| 3            | Distributed rooms/revoke, shared throttle/idempotency           | Integration ít nhất hai process; đo tải trên môi trường định danh           |
| 3            | Mở rộng quality gate                                            | Log DB/browser/live có môi trường, pass/fail/skip và artifacts phù hợp      |
| Theo nhu cầu | Block/report/moderation, nhóm chat và tìm kiếm nâng cao         | Spec quyền, vòng đời dữ liệu và tiêu chí trước khi đổi API/schema           |

Lộ trình là đề xuất thứ tự theo rủi ro, chưa có deadline hoặc ngân sách được phê duyệt. Ưu tiên trước hết là khép khoảng trống về nhất quán và vận hành, sau đó mới mở rộng tính năng hoặc nhiều replica. Cách làm này giúp mỗi bước phát triển có thể được đánh giá bằng bằng chứng cụ thể.[^huongphattrien]

## 9.4. Kết luận

Đồ án MXH giải quyết một bài toán web có nhiều quan hệ và trạng thái bằng cách kết hợp giao diện SPA, backend theo module, dữ liệu quan hệ và tín hiệu thời gian thực. Báo cáo đã trình bày từ mục tiêu, yêu cầu và ca sử dụng đến kiến trúc, dữ liệu, thuật toán nghiệp vụ, giao diện, kiểm thử và vận hành.

Kết quả quan trọng không chỉ là tập màn hình hoặc endpoint, mà là sự liên kết giữa quyền, vòng đời dữ liệu và phục hồi lỗi: reply tôn trọng root, xóa nội dung vẫn giữ ngữ cảnh cần thiết, Session có thể thu hồi, ý định gửi tin có định danh và cleanup không được xóa ảnh đang gắn. Đồng thời, báo cáo giữ rõ ranh giới giữa cơ chế đã triển khai, phép kiểm lịch sử và nội dung chưa nghiệm thu.

Với nền tảng hiện có, đề tài có thể tiếp tục hoàn thiện theo hướng tăng độ tin cậy, bổ sung bằng chứng thực nghiệm và mở rộng sản phẩm có kiểm soát. Những kết luận về production, an ninh toàn diện hoặc năng lực tải chỉ nên được đưa ra sau các đợt đo và nghiệm thu tương ứng.

# TÀI LIỆU THAM KHẢO

Danh mục sử dụng tài liệu nội bộ dự án, ghi theo tên tài liệu và đường dẫn trong repository để có thể đối chiếu. Chú thích cuối trang nêu nguồn cùng mục liên quan tại lần sử dụng đầu hoặc vị trí cần làm rõ. Không dùng các liên kết tài liệu bên ngoài chưa được khảo cứu để thay cho bằng chứng dự án.

<!-- BIBLIOGRAPHY -->

# PHỤ LỤC A. DANH MỤC HTTP API

Phụ lục tóm lược toàn bộ 53 route theo tài liệu 06. J là JwtAuthGuard bắt buộc; O là OptionalJwtAuthGuard; dấu — là không có guard danh tính. Mọi route vẫn qua throttle toàn cục. Các giới hạn nghiệp vụ và nhánh lỗi cần đọc cùng phần mô tả ở chương 3–5; status trong bảng là status thành công, không phải cam kết mọi request được chấp nhận.[^apiappendix]

## A.1. Hệ thống và xác thực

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

## A.2. Hồ sơ và quan hệ theo dõi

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

## A.3. Bài viết và tương tác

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

## A.4. Hội thoại, thông báo và media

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

# PHỤ LỤC B. TỪ ĐIỂN DỮ LIỆU

Phụ lục ghi các trường scalar của 14 model và ràng buộc khóa/chỉ mục từ contract. Các trường quan hệ được thể hiện qua FK, ERD và bản schema đầy đủ; tổng 148 khai báo của nguồn gồm cả scalar và relation, không phải 148 cột vật lý. Kiểu temporal.updatedAt() giữ theo contract. Nullable dùng dấu ?. Nội dung là hợp đồng mã nguồn, chưa xác nhận database live đã migrate.[^schemaappendix]

Năm enum: ConversationType = DIRECT; MessageType = TEXT, IMAGE; PostVisibility = PUBLIC, FOLLOWERS, PRIVATE; MediaType = IMAGE, VIDEO, AUDIO; NotificationType = LIKE, REPLY, REPOST, QUOTE, FOLLOW. OtpVerification.type và MessageMediaDeletion.status là String.

| Model                   | Mục đích                                       | Trường scalar (kiểu contract)                                                                                                                                                                  | Khóa/ràng buộc nổi bật                                                                    |
| ----------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| User                    | Tài khoản, profile, active/verified            | id: String, email: String, username: String, displayName: String, passwordHash: String, isActive: Boolean, isEmailVerified: Boolean, createdAt: DateTime, updatedAt: temporal.updatedAt()      | id; unique email/username; passwordHash không xuất công khai                              |
| Session                 | Refresh hash, userAgent/IP, revoke/expiry      | id: String, userId: String, tokenHash: String, isRevoked: Boolean, expiresAt: DateTime, createdAt: DateTime, updatedAt: temporal.updatedAt()                                                   | id; unique tokenHash; index userId                                                        |
| OtpVerification         | Email, hash code, loại OTP, attempts, expiry   | id: String, email: String, codeHash: String, type: String, attempts: Int, expiresAt: DateTime, createdAt: DateTime                                                                             | id; index email/type; type là String                                                      |
| Follow                  | Quan hệ có hướng                               | followerId: String, followingId: String, createdAt: DateTime                                                                                                                                   | PK followerId/followingId, hai index                                                      |
| Post                    | Bài, reply, repost, quote, tombstone, counters | id: String, authorId: String, isDeleted: Boolean, likeCount: Int, replyCount: Int, repostCount: Int, quoteCount: Int, bookmarkCount: Int, createdAt: DateTime, updatedAt: temporal.updatedAt() | id; unique authorId/repostOfId; index author/time, parent/root/time và tham chiếu chia sẻ |
| PostMedia               | Asset bài, loại/kích thước/order               | id: String, postId: String, publicId: String, url: String, order: Int, createdAt: DateTime                                                                                                     | id; unique publicId; index postId/order                                                   |
| PostLike                | Quan hệ thích                                  | userId: String, postId: String, createdAt: DateTime                                                                                                                                            | PK userId/postId; indexes theo post/time và user/time                                     |
| PostBookmark            | Quan hệ lưu                                    | userId: String, postId: String, createdAt: DateTime                                                                                                                                            | PK userId/postId; index userId/time                                                       |
| Notification            | Người nhận/actor/type/post/read                | id: String, recipientId: String, actorId: String, isRead: Boolean, createdAt: DateTime                                                                                                         | id; indexes recipient/read/time và recipient/time                                         |
| Conversation            | Hội thoại DIRECT và thời gian hoạt động        | id: String, directKey: String, createdAt: DateTime, updatedAt: temporal.updatedAt()                                                                                                            | id; unique directKey; index updatedAt                                                     |
| ConversationParticipant | Thành viên và mốc đọc                          | conversationId: String, userId: String, joinedAt: DateTime                                                                                                                                     | PK conversationId/userId; index userId/lastReadAt                                         |
| Message                 | Người gửi, body/type, client ID, timestamps    | id: String, conversationId: String, senderId: String, clientMessageId: String, body: String, createdAt: DateTime                                                                               | id; unique senderId/clientMessageId; index conversation/time, sender/time                 |
| MessageMedia            | Metadata ảnh tin nhắn                          | id: String, messageId: String, publicId: String, url: String, width: Int, height: Int, format: String, bytes: Int, order: Int                                                                  | id; unique publicId và messageId/order                                                    |
| MessageMediaDeletion    | Chặn gắn asset đã nhận dọn, retry xóa          | publicId: String, status: String, createdAt: DateTime                                                                                                                                          | PK publicId; status String mặc định PENDING                                               |

# PHỤ LỤC C. TRUY VẾT VÀ HỢP ĐỒNG REALTIME

## C.1. Ma trận truy vết yêu cầu

| Yêu cầu | Giao diện                                   | Nghiệp vụ/dữ liệu                                       | Ca nghiệm thu chương 7       |
| ------- | ------------------------------------------- | ------------------------------------------------------- | ---------------------------- |
| FR-01   | auth.tsx, api.ts, app.tsx                   | AuthService, AccessSessionService; User/OTP/Session     | TC-01–04, TC-17              |
| FR-02   | people/settings.tsx                         | UsersService; User/Session, profile media               | TC-03, TC-17, TC-18 và UC-03 |
| FR-03   | people/index.tsx                            | UsersService/Repository; Follow                         | TC-05, TC-09 và UC-04        |
| FR-04   | social/index.tsx, composer.tsx, post.tsx    | PostsService/Repository; Post/Media/Like/Bookmark       | TC-05–08                     |
| FR-05   | inbox/thread.tsx, model.ts, typing.ts       | MessagingService/Repository; Conversation/Message       | TC-10–17                     |
| FR-06   | inbox/notifications.tsx                     | Listener/NotificationsService; Notification             | TC-09 và UC-07               |
| FR-07   | social composer, settings, inbox media hook | MediaService, MessageMediaService; các tham chiếu asset | TC-13–14, TC-18 và UC-03/05  |

Ma trận rút gọn dựa trên tài liệu 15; cột ca nghiệm thu chỉ vị trí thiết kế ca, không phải log đã chạy. Để thay đổi một FR cần đối chiếu đồng thời DTO, quyền, transaction, mapper, client và tests, tránh sửa một đầu của contract.[^traceappendix]

## C.2. Danh mục sự kiện giao tiếp

| Sự kiện                   | Chiều           | Payload chính và phạm vi                                      |
| ------------------------- | --------------- | ------------------------------------------------------------- |
| feed:new-post             | Server → client | authorId, postId; follower online; gợi ý tải lại feed         |
| notification:new          | Server → client | NotificationItem đã kiểm preview; room recipient              |
| notification:unread-count | Server → client | count; số thông báo chưa đọc của user                         |
| conversation:new-message  | Server → client | conversationId, message, senderId, recipientId; hai room user |
| conversation:unread-count | Server → client | count; tổng số Message chưa đọc, không phải số hội thoại      |
| conversation:read         | Server → client | conversationId, userId, readAt; chỉ room người đọc            |
| conversation:typing       | Client → server | conversationId, isTyping; không cho client tự chọn recipient  |
| conversation:typing       | Server → client | conversationId, userId, streamId, isTyping; room đối phương   |

Không có sự kiện socket để tạo Message, mark-read hoặc follow; các mutation đó dùng HTTP. Domain event post._, user.followed và auth._ là hợp đồng nội bộ, không phải lệnh nghiệp vụ mà client được emit. Bảng đầy đủ cùng giới hạn handshake/expiry nằm tại tài liệu 08.[^eventappendix]

## C.3. Hồ sơ cần lưu cho một lần nghiệm thu mới

Mỗi lần nghiệm thu tiếp theo cần lưu ngày giờ và múi giờ, revision/dirty state, Node/npm, cấu hình công khai của môi trường, DB/dịch vụ thật hoặc fixture, lệnh, pass/fail/skip và đường dẫn log. Với phép đo tải cần thêm cấu hình máy, dữ liệu và phân bố request. Với giao diện cần viewport, browser, theme và ảnh cho các trạng thái đã kiểm. Không ghi password, token, cookie hay secret tích hợp vào hồ sơ chia sẻ.

[^tomtat]: docs/all/README.md, mục lục bộ tài liệu; docs/all/12-kiem-thu-va-chat-luong.md, bằng chứng lịch sử.

[^phamvi]: docs/all/00-pham-vi-va-phuong-phap.md; docs/all/verification/2026-12-05-documentation-review.md.

[^phamvisanpham]: docs/all/01-tong-quan-va-yeu-cau.md, ma trận tính năng; docs/all/16-gioi-han-va-huong-phat-trien.md.

[^tongquan]: docs/all/01-tong-quan-va-yeu-cau.md, bài toán và mục tiêu.

[^congnghefrontend]: docs/all/03-kien-truc-va-luong-du-lieu.md; docs/all/10-frontend-va-giao-dien.md.

[^congnghebackend]: docs/all/03-kien-truc-va-luong-du-lieu.md, module và request lifecycle.

[^congnghecsdl]: docs/all/05-co-so-du-lieu.md; docs/all/reference/schema.md.

[^giaotiep]: docs/all/08-realtime-va-thong-bao.md; docs/all/09-nhan-tin-va-media.md.

[^tichhop]: docs/all/07-xac-thuc-va-bao-mat.md; docs/all/09-nhan-tin-va-media.md.

[^tooling]: docs/all/reference/tooling.md; docs/all/12-kiem-thu-va-chat-luong.md.

[^tacnhan]: docs/all/01-tong-quan-va-yeu-cau.md, phạm vi và tác nhân.

[^yeucau]: docs/06-phan-tich-thiet-ke-he-thong.md; docs/all/01-tong-quan-va-yeu-cau.md.

[^yeucauchatluong]: docs/all/01-tong-quan-va-yeu-cau.md, yêu cầu chất lượng; docs/all/12-kiem-thu-va-chat-luong.md.

[^quyen]: docs/all/04-backend-va-nghiep-vu.md, quyền root; docs/all/07-xac-thuc-va-bao-mat.md.

[^usecase]: docs/06-phan-tich-thiet-ke-he-thong.md, đặc tả Use Case; docs/all/07-xac-thuc-va-bao-mat.md.

[^kientruc]: docs/all/03-kien-truc-va-luong-du-lieu.md, thành phần và ranh giới mạng.

[^module]: docs/all/03-kien-truc-va-luong-du-lieu.md; docs/all/04-backend-va-nghiep-vu.md.

[^httpdesign]: docs/all/06-api-http.md, quy ước chung và kiểm kê route.

[^erd]: docs/all/05-co-so-du-lieu.md; docs/all/reference/schema.md.

[^khoa]: docs/all/05-co-so-du-lieu.md, quan hệ/xóa; docs/all/04-backend-va-nghiep-vu.md, counters.

[^sessiondesign]: docs/all/07-xac-thuc-va-bao-mat.md, access token và refresh rotation.

[^realtimedesign]: docs/all/08-realtime-va-thong-bao.md, handshake và room.

[^otptrienkhai]: docs/all/07-xac-thuc-va-bao-mat.md, mật khẩu và OTP.

[^posttrienkhai]: docs/all/04-backend-va-nghiep-vu.md, tạo và sửa nội dung.

[^xoabai]: docs/all/04-backend-va-nghiep-vu.md, tombstone; docs/all/13-trien-khai-va-van-hanh.md.

[^counterpage]: docs/all/04-backend-va-nghiep-vu.md, counters và pagination.

[^guitin]: docs/all/09-nhan-tin-va-media.md, gửi tin và chống trùng.

[^idempotency]: docs/all/04-backend-va-nghiep-vu.md, idempotency; docs/all/06-api-http.md.

[^mediatrienkhai]: docs/all/09-nhan-tin-va-media.md, xác minh và cleanup ảnh.

[^unreadtyping]: docs/all/08-realtime-va-thong-bao.md, typing; docs/all/09-nhan-tin-va-media.md, unread.

[^giaodien]: docs/all/10-frontend-va-giao-dien.md, route và theme.

[^sudungbaiviet]: docs/all/02-huong-dan-su-dung.md, tìm, đăng và tương tác bài.

[^sudunginbox]: docs/all/02-huong-dan-su-dung.md, nhắn tin; docs/all/09-nhan-tin-va-media.md.

[^stateui]: docs/all/10-frontend-va-giao-dien.md, phiên và request.

[^a11y]: docs/all/10-frontend-va-giao-dien.md, khả năng tiếp cận.

[^teststrategy]: docs/all/12-kiem-thu-va-chat-luong.md, các tầng kiểm thử.

[^testcases]: docs/all/01-tong-quan-va-yeu-cau.md, nghiệm thu; docs/all/12-kiem-thu-va-chat-luong.md.

[^testhistory]: docs/superpowers/verification/2026-12-01-technical-quality-final-review.md, verification và scope limits.

[^docchecks]: docs/all/verification/2026-12-05-documentation-review.md; docs/all/verification/check-results.json.

[^securityeval]: docs/all/07-xac-thuc-va-bao-mat.md; docs/all/16-gioi-han-va-huong-phat-trien.md.

[^caidat]: docs/all/11-cai-dat-va-cau-hinh.md, điều kiện và biến môi trường.

[^buildrelease]: docs/all/13-trien-khai-va-van-hanh.md, build và container.

[^deploy]: docs/all/13-trien-khai-va-van-hanh.md, proxy, migration và rollback.

[^vanhanh]: docs/all/13-trien-khai-va-van-hanh.md, bảo trì; docs/all/05-co-so-du-lieu.md.

[^danhgia]: docs/all/12-kiem-thu-va-chat-luong.md, bằng chứng; docs/all/15-kiem-ke-va-truy-vet.md.

[^hanche]: docs/all/16-gioi-han-va-huong-phat-trien.md, giới hạn sản phẩm và scale.

[^huongphattrien]: docs/all/16-gioi-han-va-huong-phat-trien.md, lộ trình đề nghị.

[^apiappendix]: docs/all/06-api-http.md, kiểm kê route.

[^schemaappendix]: docs/all/05-co-so-du-lieu.md; docs/all/reference/schema.md.

[^traceappendix]: docs/all/15-kiem-ke-va-truy-vet.md, ma trận yêu cầu và truy vết.

[^eventappendix]: docs/all/08-realtime-va-thong-bao.md, event giao tiếp với trình duyệt.
