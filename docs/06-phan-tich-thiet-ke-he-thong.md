# PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG MẠNG XÃ HỘI MXH

**Loại tài liệu:** Đặc tả yêu cầu, phân tích hướng đối tượng và thiết kế giải pháp trước triển khai.
**Đối tượng sử dụng:** Nhóm phát triển, người phụ trách nghiệp vụ, người kiểm thử và người đánh giá đồ án.
**Phạm vi:** Ứng dụng web mạng xã hội tiếng Việt dành cho tài khoản cá nhân.

## Mở đầu

Báo cáo đề xuất hệ thống MXH để phục vụ việc chia sẻ nội dung, kết nối thành viên và trao đổi trực tiếp. Quá trình phân tích bắt đầu từ mục tiêu của người sử dụng, xác lập quy tắc và yêu cầu, sau đó xây dựng mô hình đối tượng, mô hình hành vi và phương án thiết kế. Các lựa chọn công nghệ chỉ được xem xét sau khi làm rõ trách nhiệm và ranh giới của hệ thống.

Tài liệu là cơ sở thống nhất nghiệp vụ và tổ chức việc xây dựng, kiểm tra hệ thống. Các từ “phải”, “cần” diễn đạt yêu cầu cần đáp ứng; “đề xuất” diễn đạt phương án thiết kế; “cần xác nhận” chỉ nội dung chưa được chốt. Báo cáo không sử dụng số liệu phỏng vấn, kết quả khảo sát hay kết quả nghiệm thu chưa có bằng chứng.

Chưa có đề bài, rubric hoặc mẫu trình bày riêng của giảng viên kèm theo. Cấu trúc được đề xuất gồm yêu cầu, use case, mô hình miền, activity, state machine, sequence, communication, thiết kế lớp, package/component/deployment, dữ liệu và kế hoạch kiểm chứng. Không gán trọng số chấm điểm hoặc quy định của một học phần cụ thể.

### Mục lục

1. Bài toán, mục tiêu và phạm vi.
2. Yêu cầu và quy tắc nghiệp vụ.
3. Mô hình và đặc tả ca sử dụng.
4. Phân tích cấu trúc miền nghiệp vụ.
5. Phân tích hành vi hệ thống.
6. Thiết kế kiến trúc và lớp.
7. Thiết kế dữ liệu.
8. Thiết kế giao tiếp và giao diện.
9. Kế hoạch kiểm thử và nghiệm thu.
10. Ma trận truy vết và đánh giá thiết kế.
11. Kết luận và các quyết định cần xác nhận.

## 1. Bài toán, mục tiêu và phạm vi

### 1.1. Bối cảnh, lý do chọn đề tài và vấn đề cần giải quyết

#### 1.1.1. Bối cảnh đề tài

Mạng xã hội là một môi trường để người sử dụng chia sẻ thông tin, bày tỏ quan điểm và duy trì kết nối với người khác. Trong quá trình tham gia, người dùng có thể muốn công bố một nội dung cho nhiều người, trao đổi tiếp trong phần trả lời hoặc chuyển sang trò chuyện riêng với một thành viên. Các nhu cầu này đặt ra yêu cầu tổ chức bài viết, quan hệ giữa thành viên và lịch sử trao đổi trong cùng một hệ thống.

Đề tài MXH lựa chọn bối cảnh một ứng dụng web mạng xã hội tiếng Việt dành cho tài khoản cá nhân. Người sử dụng có hồ sơ riêng, có thể tìm và theo dõi thành viên, chia sẻ bài viết, tham gia thảo luận và nhắn tin trực tiếp. Phạm vi này là cơ sở xác định các tác nhân, dữ liệu và quy tắc nghiệp vụ được phân tích trong đồ án.

#### 1.1.2. Lý do chọn đề tài

Đề tài được lựa chọn vì có các tình huống sử dụng gần gũi, giúp việc xác định yêu cầu và xây dựng kịch bản kiểm tra gắn với những mục tiêu cụ thể của người dùng. Các hoạt động như đăng bài, trả lời, theo dõi và nhắn tin đồng thời tạo ra nhiều mối liên hệ nghiệp vụ: nội dung thuộc về một tác giả, câu trả lời nằm trong một cuộc thảo luận, thông báo dành cho người có liên quan và hội thoại chỉ dành cho những người tham gia. Đây là cơ sở phù hợp để vận dụng phương pháp phân tích và thiết kế hướng đối tượng.

Về mặt thực hành, đề tài tạo điều kiện kết hợp thiết kế giao diện web, xử lý nghiệp vụ, tổ chức cơ sở dữ liệu, xác thực và cập nhật thông tin trực tiếp trong một sản phẩm thống nhất. Qua đó, đồ án hướng đến việc rèn luyện khả năng chuyển từ yêu cầu người dùng sang mô hình phân tích, phương án thiết kế và tiêu chí kiểm thử, đồng thời giải thích được quan hệ giữa các quyết định đó.

Phạm vi được giới hạn ở các chức năng cốt lõi của mạng xã hội dành cho cá nhân để tập trung hoàn thiện các luồng sử dụng và kiểm tra tính nhất quán giữa chúng. Giá trị của đề tài nằm ở việc phân tích, thiết kế và xây dựng một ứng dụng có phạm vi rõ ràng; việc đánh giá tập trung vào mức độ đáp ứng các yêu cầu đã đặt ra.

#### 1.1.3. Vấn đề cần giải quyết

Từ bối cảnh trên, bài toán của MXH là xây dựng một không gian để người dùng chia sẻ nội dung, kết nối và trao đổi bằng một tài khoản thống nhất. Hệ thống cần tổ chức được hồ sơ cá nhân, quan hệ theo dõi, bài viết và chuỗi trả lời; hỗ trợ tìm nội dung, nhận biết tương tác liên quan và duy trì lịch sử trò chuyện giữa hai thành viên.

Các chức năng phải phối hợp theo những quy tắc rõ ràng về quyền sở hữu và quyền xem. Chẳng hạn, tác giả được quản lý bài của mình, người đọc chỉ được tiếp cận nội dung trong phạm vi cho phép và chỉ thành viên của hội thoại mới được xem lịch sử trao đổi. Những yêu cầu này được cụ thể hóa thành mục tiêu, quy tắc nghiệp vụ và mô hình ở các phần tiếp theo.

### 1.2. Mục tiêu của hệ thống đề xuất

- Tạo và bảo vệ danh tính cá nhân thông qua email, mật khẩu và xác minh địa chỉ email.
- Tổ chức bài viết, câu trả lời và tương tác thành các mạch nội dung có thể theo dõi.
- Cho phép tác giả kiểm soát người được xem bài theo ba phạm vi: công khai, người theo dõi và riêng tư.
- Hỗ trợ tìm kiếm thành viên, quan hệ theo dõi và bảng tin theo mối quan tâm.
- Cung cấp hội thoại trực tiếp có lịch sử, ảnh đính kèm và số tin chưa đọc.
- Giúp thành viên nhận biết tương tác liên quan qua thông báo và cập nhật trực tiếp khi đang kết nối.

Thành công của đề tài được đánh giá bằng các kịch bản nghiệp vụ và tiêu chí chấp nhận ở chương 9. Chỉ tiêu về thời gian phản hồi và số người dùng đồng thời cần được xác nhận trước khi nghiệm thu hiệu năng.

### 1.3. Bên liên quan và nhu cầu

| Bên liên quan               | Nhu cầu chính                                                     | Trách nhiệm trong dự án                                  |
| --------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------- |
| Khách truy cập              | Xem nội dung công khai, tìm người, đăng ký và khôi phục tài khoản | Phản hồi khả năng sử dụng của các luồng công khai        |
| Thành viên                  | Đăng bài, kiểm soát quyền xem, tương tác, theo dõi, nhắn tin      | Xác nhận mục tiêu và kết quả mong muốn của các nghiệp vụ |
| Người phụ trách nghiệp vụ   | Phạm vi rõ, quy tắc thống nhất, tránh tiết lộ dữ liệu             | Chốt các giả định và chính sách còn mở                   |
| Nhóm phát triển và kiểm thử | Đặc tả đủ để phân chia trách nhiệm và kiểm tra                    | Xây dựng, kiểm chứng và duy trì truy vết                 |
| Người vận hành              | Cấu hình, sao lưu, phục hồi và giám sát lỗi                       | Chốt môi trường và mục tiêu vận hành trước phát hành     |

Người vận hành là bên liên quan của dự án; trong phạm vi sản phẩm này chưa có use case quản trị hoặc tài khoản quản trị viên.

### 1.4. Phạm vi và ranh giới

| Trong phạm vi phiên bản đầu                                                  | Ngoài phạm vi phiên bản đầu                                                                       |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Email/mật khẩu, OTP, phiên đăng nhập và khôi phục mật khẩu                   | Đăng nhập mạng xã hội, đổi email/tên người dùng, xóa tài khoản tự phục vụ                         |
| Hồ sơ cá nhân, tìm người, theo dõi/hủy theo dõi                              | Kết bạn hai chiều, tài khoản tổ chức, chặn và báo cáo vi phạm                                     |
| Bài gốc, trả lời nhiều tầng, thích, lưu, đăng lại và trích dẫn               | Quảng cáo, thanh toán, livestream, lịch đăng bài và thuật toán gợi ý học máy                      |
| Ảnh/video/âm thanh cho bài; ảnh đại diện và ảnh bìa                          | Chỉnh sửa danh sách tệp của bài sau khi đã công bố                                                |
| Hội thoại trực tiếp hai người, văn bản/ảnh, đang nhập và mốc đã đọc của mình | Hội thoại nhóm, gọi thoại/video, tệp bất kỳ, sửa/thu hồi tin, biên nhận đối phương đã xem         |
| Thông báo tương tác, số chưa đọc và cập nhật trực tiếp                       | Bảo đảm phát sự kiện đúng một lần, phát lại mọi sự kiện đã bỏ lỡ, thông báo đẩy ngoài trình duyệt |
| Web thích ứng thiết bị, sáng/tối và tùy chỉnh hiển thị                       | Ứng dụng di động riêng, đồng bộ ngoại tuyến và mã hóa đầu cuối                                    |

Cơ sở dữ liệu, kiểm tra quyền, quản lý phiên và cổng cập nhật trực tiếp thuộc hệ thống MXH. Dịch vụ gửi email và lưu trữ/phân phối tệp nằm ngoài ranh giới, được tích hợp qua các giao diện xác định.

### 1.5. Căn cứ, giả định và quy ước

| Mã     | Loại căn cứ             | Nội dung và cách sử dụng                                                                                                 |
| ------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| SRC-01 | Nguồn xác nhận          | Yêu cầu của chủ đề tài: xây dựng bài phân tích và thiết kế cho MXH theo góc nhìn trước lập trình                         |
| SRC-02 | Phạm vi đầu vào         | Các nhóm nghiệp vụ: tài khoản, hồ sơ, quan hệ theo dõi, bài viết, tin nhắn, thông báo và tệp đính kèm                    |
| ASM-01 | Giả định cần kiểm chứng | Sản phẩm phục vụ tài khoản cá nhân, không yêu cầu vai trò quản trị trong phiên bản đầu                                   |
| ASM-02 | Giả định cần kiểm chứng | Hội thoại trực tiếp có đúng hai người khác nhau; không yêu cầu quan hệ theo dõi trước khi mở hội thoại                   |
| ASM-03 | Giả định cần kiểm chứng | Máy chủ quyết định thời gian và quyền; dữ liệu từ trình duyệt không là bằng chứng quyền sở hữu                           |
| ASM-04 | Giả định cần kiểm chứng | Tệp được phân phối bằng URL thông thường; quyền truy cập API không đồng nghĩa URL tệp có cơ chế truy cập riêng           |
| ASM-05 | Giả định cần kiểm chứng | Chưa xác định quy mô người dùng, ngân sách, ngưỡng hiệu năng, SLA, RPO/RTO và thời hạn lưu dữ liệu                       |
| DES-01 | Đề xuất thiết kế        | Các quy tắc chi tiết, giới hạn đầu vào, mô hình và phương án kỹ thuật trong báo cáo cần được dùng làm cơ sở duyệt đặc tả |

FR-01–FR-07 và UC-01–UC-09 là mã nhóm ổn định. Hậu tố như UC-05A hoặc FR-04.2 dùng để tách mục tiêu trong cùng nhóm, không đổi nghĩa tham chiếu cấp nhóm. Các yêu cầu chức năng kế thừa phạm vi SRC-02; quy tắc chi tiết mang trạng thái đề xuất DES-01, trừ khi được chủ đề tài xác nhận riêng. Không coi giả định hoặc đề xuất là kết quả khảo sát đã được xác nhận.

### 1.6. Thuật ngữ

| Thuật ngữ                | Ý nghĩa trong báo cáo                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Tài khoản/thành viên     | Danh tính lưu trong hệ thống; chỉ tài khoản hoạt động, đã xác minh và có phiên hợp lệ mới thực hiện chức năng riêng     |
| Khách                    | Người truy cập chưa có danh tính phiên được hệ thống chấp nhận                                                          |
| Bài gốc/root             | Bài mở đầu chuỗi thảo luận và là nguồn quyết định quyền xem của các câu trả lời                                         |
| Bài cha/parent           | Bài mà một câu trả lời phản hồi trực tiếp; khác root trong chuỗi nhiều tầng                                             |
| Đăng lại/repost          | Tạo tham chiếu chia sẻ bài nguồn công khai, không chép lại nội dung nguồn                                               |
| Trích dẫn/quote          | Tạo bài mới có nội dung riêng và tham chiếu đến bài nguồn công khai                                                     |
| Dấu bài đã xóa/tombstone | Nút tối thiểu thay cho nội dung bị xóa để giữ quan hệ thảo luận cần thiết                                               |
| Ý định gửi               | Một lần người gửi chốt nội dung và ảnh để gửi; có mã ổn định khi chỉ thử lại cùng ý định                                |
| Mốc đã đọc               | Thời điểm máy chủ ghi nhận thành viên đánh dấu hội thoại đã đọc; không phải bằng chứng đối phương đã nhìn thấy từng tin |
| Thông báo nghiệp vụ      | Bản ghi về thích, trả lời, đăng lại, trích dẫn hoặc theo dõi; khác tín hiệu tin mới và gợi ý làm mới bảng tin           |

## 2. Yêu cầu và quy tắc nghiệp vụ

### 2.1. Yêu cầu chức năng

Tất cả nhóm sau thuộc phạm vi phiên bản đầu theo SRC-02. Tiêu chí ở đây nêu kết quả quan sát được; ca kiểm tra cụ thể nằm tại chương 9.

| Mã    | Khả năng hệ thống phải cung cấp                                                            | Tiêu chí chấp nhận chính                                                                                                                   | Use case                       |
| ----- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| FR-01 | Đăng ký, xác minh/gửi lại OTP, đăng nhập, đăng xuất, duy trì phiên và khôi phục mật khẩu   | Chỉ cấp quyền thành viên sau xác minh; mã đã dùng không dùng lại; phiên hết hạn/thu hồi bị từ chối; đặt lại mật khẩu kết thúc các phiên cũ | UC-01, UC-02, UC-08, UC-09     |
| FR-02 | Xem/sửa hồ sơ của mình, đổi mật khẩu và chọn kết thúc các phiên khác; cá nhân hóa hiển thị | Người khác không sửa được hồ sơ; sai mật khẩu hiện tại không đổi được mật khẩu; tùy chỉnh chỉ tác động trải nghiệm cá nhân                 | UC-03                          |
| FR-03 | Tìm người, xem hồ sơ công khai/danh sách theo dõi, theo dõi và hủy theo dõi                | Không tự theo dõi; không tạo hai quan hệ cùng cặp; khách chỉ đọc dữ liệu công khai                                                         | UC-04                          |
| FR-04 | Đọc bảng tin/khám phá/tìm bài; tạo, sửa, xóa, trả lời, thích, lưu, đăng lại và trích dẫn   | Kiểm quyền ở danh sách, chi tiết và nội dung nhúng; câu trả lời theo quyền root; xóa không làm mất mạch còn cần giữ                        | UC-05A–UC-05F                  |
| FR-05 | Mở hội thoại, xem lịch sử, gửi văn bản/ảnh, đánh dấu đã đọc và nhận tín hiệu đang nhập     | Chỉ người tham gia đọc/gửi; đúng hai người; thử lại cùng ý định không tạo thêm tin; reconnect tải lại được lịch sử                         | UC-06A–UC-06C                  |
| FR-06 | Xem thông báo/số chưa đọc và đánh dấu một hoặc tất cả đã đọc                               | Chỉ người nhận đọc/cập nhật; không tự thông báo; nội dung bài được xét quyền lại khi hiển thị                                              | UC-07                          |
| FR-07 | Đưa tệp lên dịch vụ lưu trữ và gắn đúng vào hồ sơ, bài viết hoặc tin nhắn                  | Từ chối tham chiếu sai chủ thể; lỗi kiểm tra một tệp không lưu đối tượng nghiệp vụ kèm bộ tệp dở dang                                      | UC-10 và các luồng có đính kèm |

FR-02.1 là hồ sơ, FR-02.2 là mật khẩu, FR-02.3 là hiển thị cá nhân. FR-04.1 là đọc; FR-04.2 là tạo; FR-04.3 là sửa/xóa; FR-04.4 là trả lời; FR-04.5 là thích/lưu; FR-04.6 là đăng lại/trích dẫn. FR-05.1 là hội thoại; FR-05.2 là gửi; FR-05.3 là đọc/đang nhập/phục hồi kết nối. Các mục con dùng tiêu chí của nhóm kết hợp BR tương ứng.

### 2.2. Quy tắc nghiệp vụ

Các chính sách định lượng dưới đây là đề xuất DES-01, cần chốt cùng chủ đề tài. Khi một giới hạn thay đổi, phải cập nhật đặc tả, giao diện, dữ liệu kiểm thử và cấu hình tương ứng.

| Mã    | Quy tắc đề xuất                                                                                                                                                                                    | Phạm vi áp dụng            |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| BR-01 | Email và tên người dùng duy nhất sau chuẩn hóa khoảng trắng đầu/cuối và chữ thường; tài khoản cần xác minh email trước khi cấp quyền thành viên                                                    | UC-01, UC-08               |
| BR-02 | OTP có mục đích xác định; mã mới nhất hợp lệ, chỉ dùng một lần, hạn 5 phút, tối đa 5 lượt kiểm tra; gửi lại cách tối thiểu 60 giây                                                                 | UC-08, UC-09               |
| BR-03 | Mật khẩu dài 8–100 ký tự, có chữ hoa, chữ thường và chữ số; không bắt buộc ký tự đặc biệt. Đổi mật khẩu cần mật khẩu hiện tại và mật khẩu mới khác mật khẩu cũ                                     | UC-01, UC-03, UC-08, UC-09 |
| BR-04 | Danh tính thao tác lấy từ phiên đã xác thực; chỉ chủ hồ sơ/bài viết được sửa/xóa tài nguyên của mình; phiên bị thu hồi không tiếp tục có quyền                                                     | Toàn hệ thống              |
| BR-05 | Không tự theo dõi; tối đa một quan hệ có hướng cho một cặp thành viên; hủy theo dõi không xóa quan hệ ngược chiều                                                                                  | UC-04                      |
| BR-06 | PUBLIC cho khách và thành viên; FOLLOWERS cho tác giả và người đang theo dõi tác giả; PRIVATE chỉ cho tác giả, khi tài khoản nguồn đủ điều kiện                                                    | UC-05, UC-07               |
| BR-07 | Câu trả lời xác định parent và root; quyền đọc dựa vào root, không dựa riêng tác giả reply. Đổi quyền root có hiệu lực với toàn chuỗi; tác giả reply không tự nới quyền                            | UC-05A, UC-05C, UC-05D     |
| BR-08 | Nội dung bài tối đa 2.000 ký tự, tối đa 10 tệp. Bài mới/câu trả lời/trích dẫn cần văn bản không rỗng hoặc tệp; repost là tham chiếu không áp điều kiện này                                         | UC-05B, UC-05D, UC-05F     |
| BR-09 | Mỗi cặp thành viên/bài có tối đa một lượt thích, một dấu lưu và một repost đang hiệu lực. Chỉ tương tác khi đủ quyền đọc                                                                           | UC-05E, UC-05F             |
| BR-10 | Chỉ trích dẫn/đăng lại nguồn công khai và được xem tại thời điểm tạo; nếu quyền nguồn thay đổi, lần đọc sau phải ẩn phần nhúng không còn được phép                                                 | UC-05F                     |
| BR-11 | Xóa bài phải bỏ nội dung/tệp khỏi kết quả đọc; nếu còn liên kết cần bảo toàn thì giữ tombstone. Số đếm không là bằng chứng duy nhất để xóa vật lý                                                  | UC-05C                     |
| BR-12 | Một hội thoại trực tiếp chứa đúng hai thành viên khác nhau; một cặp không có hai hội thoại trực tiếp. Hai tài khoản phải hoạt động và đã xác minh khi mở hội thoại                                 | UC-06A                     |
| BR-13 | Chỉ người tham gia được xem/gửi/đánh dấu đọc/xin phép tải ảnh/phát đang nhập trong hội thoại; không tin mã người gửi do client tự khai                                                             | UC-06A–UC-06C, UC-10       |
| BR-14 | Tin nhắn tối đa 2.000 ký tự; phải có văn bản sau loại khoảng trắng đầu/cuối hoặc 1–5 ảnh. Ảnh chat thuộc JPEG/PNG/WebP/GIF, mỗi ảnh tối đa 10 MiB                                                  | UC-06B, UC-10              |
| BR-15 | Cặp người gửi/mã ý định gửi xác định duy nhất tin nhắn. Cùng mã và cùng hội thoại trả tin đã lưu, không so lại nội dung; dùng mã cũ ở hội thoại khác bị từ chối. Sửa nội dung/ảnh phải sinh mã mới | UC-06B                     |
| BR-16 | Tin chưa đọc là tin người khác gửi sau mốc đã đọc của người xem. Tin tự gửi không làm tăng số chưa đọc của mình; mốc đọc là thời gian máy chủ xử lý yêu cầu                                        | UC-06C                     |
| BR-17 | Thông báo tương tác gửi tới tác giả bài cha/nguồn hoặc người được theo dõi; không thông báo chính hành động của người nhận. Chỉ người nhận cập nhật trạng thái đọc                                 | UC-04, UC-05, UC-07        |
| BR-18 | Tệp phải thuộc phạm vi được phép của người gắn; ảnh chat cần kiểm tra thông tin tệp từ dịch vụ lưu trữ. Không nhận URL tùy ý như bằng chứng sở hữu                                                 | UC-03, UC-05, UC-06, UC-10 |
| BR-19 | Đặt lại mật khẩu phải tiêu thụ mã, đổi thông tin xác thực và thu hồi mọi phiên cũ trong cùng nghiệp vụ nguyên tử; không tự cấp phiên mới                                                           | UC-09                      |
| BR-20 | Số đếm tương tác là dữ liệu dẫn xuất; quan hệ và bản ghi thực tế quyết định kết quả đối soát. Lỗi gửi tín hiệu sau khi lưu không đảo ngược hành động đã lưu                                        | UC-04–UC-07                |

### 2.3. Ma trận quyền xem và thao tác

Bảng áp dụng cho tài khoản nguồn hoạt động, đã xác minh và nội dung chưa bị xóa. “Theo dõi” là quan hệ hiện thời với tác giả root. Mọi phản hồi danh sách/chi tiết, trích dẫn và thông báo đều phải tuân thủ cùng quyết định quyền.

| Chủ thể                          | PUBLIC | FOLLOWERS | PRIVATE | Sửa/xóa bài          | Đọc/gửi hội thoại |
| -------------------------------- | ------ | --------- | ------- | -------------------- | ----------------- |
| Khách                            | Có     | Không     | Không   | Không                | Không             |
| Tác giả root                     | Có     | Có        | Có      | Chỉ bài do mình viết | Chỉ khi tham gia  |
| Thành viên theo dõi tác giả root | Có     | Có        | Không   | Chỉ bài do mình viết | Chỉ khi tham gia  |
| Thành viên khác                  | Có     | Không     | Không   | Chỉ bài do mình viết | Chỉ khi tham gia  |

Tác giả reply vẫn là chủ thể sửa/xóa reply của mình; quyền sở hữu này không tạo quyền đọc root đang PRIVATE của người khác. Tombstone chỉ trả dấu đã xóa và dữ liệu liên kết tối thiểu, không là một cách lấy lại nội dung cũ. Thao tác thích/lưu/trả lời cần quyền đọc; đăng lại/trích dẫn còn cần nguồn công khai theo BR-10.

### 2.4. Yêu cầu phi chức năng

| Mã     | Yêu cầu và căn cứ                                                                        | Phương án đáp ứng                                                                             | Cách kiểm chứng dự kiến                                                       |
| ------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| NFR-01 | Bảo vệ danh tính/phiên và bí mật xác thực; đề xuất từ FR-01, BR-04                       | Băm mật khẩu, hạn phiên, thu hồi, cookie bảo vệ thông tin làm mới, giới hạn thử               | TC-01–TC-05, TC-23; kiểm phản hồi/log không chứa mật khẩu, OTP hoặc token thô |
| NFR-02 | Bảo đảm quyền ở mọi đường đọc/ghi; đề xuất từ BR-06, BR-13                               | Một chính sách quyền dùng chung, lọc nội dung nhúng, kiểm membership                          | TC-06, TC-08–TC-10, TC-16, TC-21                                              |
| NFR-03 | Toàn vẹn khi trùng yêu cầu và thao tác đồng thời; đề xuất từ BR-05, BR-09, BR-15         | Khóa duy nhất, transaction, kiểm tra lại trạng thái trong vùng ghi                            | TC-07, TC-12, TC-13, TC-18, TC-19                                             |
| NFR-04 | Trả các danh sách theo trang; thời gian phản hồi/tải đồng thời chưa xác nhận theo ASM-05 | Con trỏ ổn định, giới hạn kích thước trang, chỉ mục theo truy vấn                             | TC-24; đo p95/p99 trên dữ liệu và tải được chốt; chưa cam kết một ngưỡng số   |
| NFR-05 | Thao tác chính có kết quả lưu bền; tín hiệu trực tiếp có thể bỏ lỡ; đề xuất từ FR-05/06  | Lưu trước phát tín hiệu; khi kết nối lại nạp lịch sử/danh sách; cho phép thử lại có kiểm soát | TC-18, TC-22, TC-25; không coi socket là nhật ký bền                          |
| NFR-06 | Dễ sử dụng trên desktop/mobile; đề xuất từ phạm vi web                                   | Tiếng Việt, bàn phím, focus, thông báo trạng thái, giữ bản nháp khi lỗi, giảm chuyển động     | TC-26–TC-28; thử trình duyệt và người dùng; danh sách thiết bị cần chốt       |
| NFR-07 | Dễ bảo trì và thay tích hợp; đề xuất kiến trúc                                           | Phân hệ theo miền, interface email/tệp/cập nhật, kiểm thử độc lập                             | Rà sơ đồ PKG-01, CMP-01, DCL-01; kiểm lỗi dịch vụ ngoài TC-20, TC-29          |
| NFR-08 | Có thể triển khai, theo dõi và phục hồi; ASM-05                                          | Cấu hình tách môi trường, mã tương quan lỗi, sao lưu và phục hồi thử                          | TC-30; chốt RPO/RTO, chủ trách nhiệm và môi trường trước phát hành            |

Các tiêu chí hiệu năng, dung lượng và sẵn sàng chưa có ngưỡng được xác nhận. Kiểm thử chỉ được coi là nghiệm thu NFR định lượng sau khi có tải, dữ liệu, môi trường, ngưỡng và phương pháp đo thống nhất.

### 2.5. Cấu trúc chức năng

Các phân hệ gồm: (1) danh tính và phiên; (2) hồ sơ và quan hệ theo dõi; (3) nội dung và tương tác; (4) hội thoại và tin nhắn; (5) thông báo; (6) tệp đính kèm. Tệp là khả năng hỗ trợ dùng chung, không có mục tiêu kho tệp độc lập trong phiên bản đầu. Cập nhật trực tiếp là kênh giao tiếp dùng chung, thuộc nội bộ MXH.

## 3. Mô hình và đặc tả ca sử dụng

### 3.1. Tác nhân

| Mã     | Tác nhân            | Vai trò và mục tiêu                                                  |
| ------ | ------------------- | -------------------------------------------------------------------- |
| ACT-01 | Khách               | Xem công khai, đăng ký, xác minh, đăng nhập và khôi phục tài khoản   |
| ACT-02 | Thành viên          | Sử dụng chức năng cá nhân, nội dung, quan hệ, hội thoại và thông báo |
| ACT-03 | Dịch vụ email       | Tiếp nhận yêu cầu gửi mã xác minh/khôi phục                          |
| ACT-04 | Dịch vụ lưu trữ tệp | Lưu/phân phối tệp và cung cấp thông tin tham chiếu/metadata          |

“Người gửi”, “người nhận”, “tác giả” và “người theo dõi” là vai trò theo tình huống của Thành viên, không phải các cấp phân quyền mới. “Khách” được hiểu là trạng thái chưa xác thực, nên không dùng quan hệ kế thừa Thành viên–Khách để suy diễn rằng thành viên phải thực hiện đăng ký hay khôi phục khi đang có phiên.

### 3.2. Sơ đồ use case UC-D01

![UC-D01 — Tác nhân, ranh giới và mục tiêu sử dụng](analysis-design/models/uc-d01.svg)

Nguồn chỉnh sửa: [uc-d01.puml](analysis-design/models/uc-d01.puml). Đây là sơ đồ UML use case ở mức mục tiêu người dùng. Nhóm UC-05 và UC-06 được tách tiếp trong đặc tả. Đăng nhập là tiền điều kiện của chức năng riêng, không nối include vào mọi use case. Đính kèm tệp là hành vi tùy chọn mở rộng tại điểm “chọn tệp” của các luồng soạn nội dung/hồ sơ.

### 3.3. Danh mục use case

| Mã    | Mục tiêu                      | Tác nhân chính   | Điều kiện nổi bật                                                  |
| ----- | ----------------------------- | ---------------- | ------------------------------------------------------------------ |
| UC-01 | Đăng nhập và duy trì phiên    | Khách/Thành viên | Cấp phiên khi thông tin hợp lệ, tài khoản hoạt động và đã xác minh |
| UC-02 | Đăng xuất                     | Thành viên       | Kết thúc phiên hiện tại và kết nối thuộc phiên                     |
| UC-03 | Quản lý tài khoản cá nhân     | Thành viên       | Hồ sơ, mật khẩu và tùy chỉnh hiển thị của mình                     |
| UC-04 | Tìm và theo dõi người dùng    | Khách/Thành viên | Khách chỉ tra cứu; quan hệ theo dõi cần phiên                      |
| UC-05 | Quản lý bài viết và tương tác | Khách/Thành viên | Nhóm mục tiêu UC-05A–UC-05F                                        |
| UC-06 | Gửi và nhận tin nhắn          | Thành viên       | Nhóm mục tiêu UC-06A–UC-06C                                        |
| UC-07 | Quản lý thông báo             | Thành viên       | Dữ liệu của chính người nhận                                       |
| UC-08 | Đăng ký và xác minh email     | Khách            | Tài khoản chờ xác minh chưa có quyền thành viên                    |
| UC-09 | Khôi phục mật khẩu            | Khách            | Mã khôi phục hợp lệ, thu hồi phiên cũ                              |
| UC-10 | Đính kèm tệp                  | Thành viên       | Mục tiêu hỗ trợ cho hồ sơ, bài hoặc tin; dùng dịch vụ lưu trữ      |

### 3.4. UC-01 — Đăng nhập và duy trì phiên

**Liên quan:** FR-01, BR-01, BR-03, BR-04, NFR-01. **Tác nhân:** Khách; Thành viên trong nhánh duy trì phiên. **Kích hoạt:** người dùng chọn đăng nhập hoặc cần tiếp tục phiên. **Tiền điều kiện:** có thể truy cập hệ thống; không giả định mật khẩu đã đúng hoặc email đã xác minh.

**Hậu điều kiện thành công:** có phiên hợp lệ, giao diện hiển thị danh tính và chức năng tương ứng. **Bảo đảm tối thiểu:** từ chối xác thực không tạo phiên có quyền; phản hồi không chứa dữ liệu xác thực bí mật.

1. Khách nhập email và mật khẩu.
2. Hệ thống kiểm tra định dạng và tìm tài khoản.
3. Hệ thống đối chiếu mật khẩu, trạng thái hoạt động và xác minh email.
4. Hệ thống tạo phiên và cấp thông tin truy cập có thời hạn.
5. Giao diện mở trang đích hợp lệ hoặc bảng tin.

**Nhánh:** 2a: dữ liệu sai định dạng → nêu lỗi trường, quay lại bước 1. 3a: thông tin sai/tài khoản không đủ điều kiện → không cấp phiên, kết thúc hoặc cho nhập lại theo giới hạn. 3b: chưa xác minh → hướng dẫn sang UC-08, không coi đăng nhập đã thành công. 4a: không lưu được phiên → báo lỗi tạm thời, không xác nhận đăng nhập. 4b: mất phản hồi sau khi tạo phiên → kết quả trên giao diện chưa xác định; người dùng kiểm tra lại phiên hoặc đăng nhập lại.

**Duy trì phiên:** khi thông tin truy cập ngắn hạn hết hạn, hệ thống chỉ làm mới nếu bằng chứng làm mới và phiên còn hợp lệ. Một lần làm mới thành công thay bằng chứng cũ; các yêu cầu đồng thời không được tạo nhiều kết quả thắng từ cùng bằng chứng. Thất bại xác thực đưa về đăng nhập; lỗi mạng hiển thị khả năng thử lại, không tự diễn giải là tài khoản sai.

### 3.5. UC-02 — Đăng xuất

**Liên quan:** FR-01, BR-04, NFR-01. **Tác nhân:** Thành viên. **Kích hoạt:** chọn Đăng xuất. **Tiền điều kiện:** giao diện đang có phiên hoặc còn thông tin phiên cần kết thúc.

**Hậu điều kiện thành công:** phiên mục tiêu không còn quyền; kết nối trực tiếp của phiên kết thúc; giao diện trở về trạng thái khách. **Bảo đảm tối thiểu:** không vô tình kết thúc tài khoản/phiên khác do dữ liệu giao diện đã thay đổi.

1. Thành viên chọn đăng xuất.
2. Hệ thống xác định và thu hồi phiên hiện tại.
3. Hệ thống kết thúc các kết nối thuộc phiên và xác nhận kết quả.
4. Giao diện bỏ thông tin phiên, đóng vùng dữ liệu riêng và mở màn hình đăng nhập.

**Nhánh:** 2a: phiên đã hết/đã thu hồi hoặc không còn bằng chứng phiên → trả trạng thái đã kết thúc, tiếp tục bước 4. 2b: yêu cầu không hợp lệ → không nhận diện phiên từ dữ liệu giả mạo. 3a: lỗi mạng/mất phản hồi → hiển thị chưa xác nhận kết thúc phía máy chủ, cho thử lại; không tuyên bố thành công chỉ do giao diện đã chuyển trang.

### 3.6. UC-03 — Quản lý tài khoản cá nhân

**Liên quan:** FR-02, FR-07, BR-03, BR-04, BR-18. **Tác nhân:** Thành viên. **Tiền điều kiện:** có phiên hợp lệ. **Kích hoạt:** mở Cài đặt. **Hậu điều kiện:** từng thao tác được chọn có kết quả riêng; không bắt buộc sửa hồ sơ và đổi mật khẩu trong cùng lần thực hiện.

**UC-03A — Sửa hồ sơ:** 1. Thành viên mở thông tin hiện tại. 2. Sửa tên hiển thị/tiểu sử, chọn hoặc bỏ ảnh đại diện/ảnh bìa. 3. Nếu chọn ảnh mới, thực hiện UC-10. 4. Hệ thống kiểm tra dữ liệu và chủ thể. 5. Lưu, trả hồ sơ mới; chỉ dọn ảnh cũ sau khi việc lưu thành công. Nhánh 3a: tải ảnh lỗi → giữ dữ liệu chưa lưu, thử lại. 4a: dữ liệu hoặc tham chiếu ảnh sai → không đổi hồ sơ. 5a: lưu lỗi → hồ sơ cũ còn hiệu lực. Dọn tệp cũ thất bại không hoàn tác hồ sơ đã lưu, nhưng cần ghi lỗi để xử lý sau.

**UC-03B — Đổi mật khẩu:** 1. Thành viên nhập mật khẩu hiện tại/mới và chọn có kết thúc các phiên khác hay không. 2. Hệ thống kiểm mật khẩu hiện tại và BR-03. 3. Cập nhật mật khẩu, thu hồi phiên khác theo lựa chọn trong cùng transaction; giữ phiên hiện tại. 4. Trả thành công và kết thúc kết nối của các phiên đã thu hồi. Nhánh 2a: mật khẩu sai/không đạt → giữ nguyên mọi phiên và mật khẩu. 3a: lỗi ghi → hoàn tác cả thay đổi mật khẩu lẫn thu hồi.

**UC-03C — Tùy chỉnh hiển thị:** giao diện theo chế độ màu của thiết bị khi chưa có lựa chọn. Người dùng có thể chuyển sáng hoặc tối. Trình duyệt lưu lựa chọn trên thiết bị nếu có quyền lưu trữ. Khi bị chặn, lựa chọn chỉ áp dụng trong lần mở hiện tại.

### 3.7. UC-04 — Tìm và theo dõi người dùng

**Liên quan:** FR-03, BR-05, BR-17, BR-20. **Tác nhân:** Khách tra cứu; Thành viên thay quan hệ. **Kích hoạt:** tìm người/mở hồ sơ. **Tiền điều kiện:** chỉ nhánh theo dõi/hủy cần phiên. **Hậu điều kiện:** kết quả tra cứu hoặc quan hệ mới được phản ánh đúng; lỗi thông báo không làm mất quan hệ đã lưu.

1. Người dùng nhập từ khóa hoặc mở hồ sơ.
2. Hệ thống trả thông tin công khai, danh sách người theo dõi/đang theo dõi theo trang và trạng thái quan hệ nếu có phiên.
3. Thành viên chọn theo dõi.
4. Hệ thống kiểm tra hai tài khoản, không tự theo dõi và quan hệ chưa tồn tại.
5. Lưu quan hệ có hướng duy nhất.
6. Trả trạng thái mới; tạo thông báo cho người được theo dõi khi phù hợp.

**Nhánh:** 2a: không có kết quả → danh sách rỗng, có thể đổi từ khóa. 3a: khách chọn thao tác riêng → yêu cầu đăng nhập, chưa thay dữ liệu. 3b: chọn hủy → chỉ xóa quan hệ hiện có theo đúng chiều, cập nhật trạng thái, không phát thông báo theo dõi. 4a: tự theo dõi/tài khoản không đủ điều kiện/quan hệ đã tồn tại → từ chối thay đổi, nạp trạng thái hiện thời. 5a: hai yêu cầu cùng lúc → chỉ một quan hệ được ghi; yêu cầu còn lại không tăng số đếm thêm. 6a: không phát được tín hiệu → quan hệ vẫn thành công.

### 3.8. UC-05 — Quản lý bài viết và tương tác

Các mục dưới cùng dùng FR-04. Khách chỉ tham gia UC-05A. Mọi thao tác ghi yêu cầu tài khoản hoạt động, đã xác minh và có phiên; lỗi không được để lại bản ghi con hoặc bộ đếm cập nhật một phần.

#### UC-05A — Đọc bảng tin, khám phá và tìm bài

**Quy tắc:** BR-06, BR-07, BR-10, BR-11. **Kích hoạt:** mở danh sách/chi tiết. **Tiền điều kiện:** bảng tin cá nhân cần phiên; khám phá/tìm kiếm công khai không cần. **Hậu điều kiện:** chỉ trả nội dung được phép tại thời điểm xử lý.

1. Người dùng chọn nguồn nội dung hoặc nhập từ khóa/bộ lọc có ảnh/video.
2. Hệ thống chọn ứng viên theo thứ tự và kích thước trang.
3. Áp dụng quyền của root, trạng thái tài khoản và bài; lọc phần trích dẫn/đăng lại theo quyền nguồn hiện thời.
4. Trả bài và con trỏ tiếp theo; người dùng có thể mở chuỗi hoặc tải thêm.

**Nhánh:** 3a: không còn quyền/không tìm thấy → không trả nội dung; hiển thị không khả dụng. 3b: nút đã xóa nhưng cần giữ → trả tombstone tối thiểu. 4a: không có bài hợp lệ trong một lô nhưng còn ứng viên → có thể trả trang rỗng kèm con trỏ; giao diện vẫn cho tải tiếp. 4b: lỗi tải thêm → giữ danh sách đã đọc và cho thử lại.

#### UC-05B — Công bố bài mới

**Quy tắc:** BR-04, BR-06, BR-08, BR-18, BR-20. **Kích hoạt:** chọn Đăng bài. **Tiền điều kiện:** có phiên. **Hậu điều kiện:** một bài mới và bộ tệp hợp lệ được lưu cùng nhau.

1. Thành viên soạn nội dung, chọn quyền xem và có thể chọn tệp.
2. Nếu có tệp, thực hiện UC-10 và lấy tham chiếu hợp lệ.
3. Thành viên gửi bài; hệ thống kiểm nội dung, số lượng, quyền sử dụng tệp và danh tính.
4. Hệ thống lưu bài và các tham chiếu tệp trong một transaction.
5. Trả bài đã công bố; có thể phát tín hiệu làm mới bảng tin cho người theo dõi đang kết nối.

**Nhánh:** 2a: tải lỗi → chưa tạo bài, giữ bản nháp. 3a: rỗng/quá giới hạn/tệp không hợp lệ → trả lỗi, không ghi bài. 4a: ghi lỗi → hoàn tác bài và tệp liên kết; tệp đã tải ngoài hệ thống có thể cần dọn sau. 5a: mất phản hồi → hiển thị chưa rõ kết quả và tải lại trước khi tạo ý định mới; chỉ replay chắc chắn trong phạm vi khóa yêu cầu được thiết kế ở mục 8.2.

#### UC-05C — Sửa hoặc xóa bài của mình

**Quy tắc:** BR-04, BR-07, BR-11, BR-20. **Tiền điều kiện:** có phiên, chỉ tác giả được thay đổi. **Kích hoạt:** chọn Sửa/Xóa. **Hậu điều kiện:** nội dung/quyền được cập nhật, hoặc nội dung bị gỡ với liên kết cần thiết được bảo toàn.

1. Thành viên chọn bài và thao tác.
2. Hệ thống kiểm chủ sở hữu và trạng thái hiện thời.
3. Nếu sửa, thành viên gửi văn bản mới; chỉ bài root được đổi quyền. Hệ thống kiểm hợp lệ và lưu thay đổi; đổi quyền root áp dụng toàn chuỗi.
4. Nếu xóa, thành viên xác nhận; hệ thống kiểm lại liên kết thật, gỡ nội dung và các dữ liệu cần dọn; giữ tombstone nếu còn con hoặc tham chiếu chuỗi cần bảo toàn.
5. Trả kết quả; giao diện cập nhật bài/chuỗi.

**Nhánh:** 2a: không phải chủ → từ chối, dữ liệu không đổi. 2b: đã xóa/không tồn tại → hiển thị trạng thái hiện thời. 3a: reply yêu cầu đổi quyền riêng → từ chối phần thay quyền. 3b: nội dung sửa không hợp lệ → giữ bài trước đó. 4a: có reply mới đồng thời → kiểm lại trong transaction; không xóa vật lý làm mất parent/root. 4b: xóa được trong dữ liệu nhưng dọn tệp ngoài lỗi → bài vẫn bị gỡ, ghi việc cần dọn sau. Không hỗ trợ sửa danh sách tệp ở phiên bản này.

#### UC-05D — Trả lời bài viết

**Quy tắc:** BR-06–BR-08, BR-17, BR-20. **Tiền điều kiện:** có phiên và được xem chuỗi. **Kích hoạt:** chọn Trả lời. **Hậu điều kiện:** reply liên kết parent/root đúng và chịu quyền root.

1. Thành viên mở bài cha, nhập văn bản/tệp.
2. Hệ thống xác định parent, root và quyền hiện thời; kiểm nội dung/tệp.
3. Lưu reply, quan hệ chuỗi và cập nhật số trả lời trực tiếp của parent cùng nhau.
4. Trả reply; tạo thông báo tới tác giả parent khi người trả lời khác tác giả.

**Nhánh:** 2a: parent đã xóa hoặc root không còn cho phép xem → không tạo reply. 2b: tệp/nội dung sai → giữ bản nháp. 3a: bài cha đổi trạng thái trong lúc xử lý → kiểm tra lại để trả lỗi hoặc giữ cấu trúc hợp lệ, không để reply mồ côi. 4a: thông báo lỗi → reply đã lưu không bị hoàn tác.

#### UC-05E — Thích hoặc lưu bài

**Quy tắc:** BR-06, BR-09, BR-17. **Tiền điều kiện:** có phiên và quyền đọc bài. **Kích hoạt:** chọn Thích/Lưu hoặc bỏ tương tác. **Hậu điều kiện:** quan hệ tương ứng tồn tại hoặc đã được gỡ, số đếm phản ánh trạng thái.

Luồng: 1. Thành viên chọn thao tác. 2. Hệ thống kiểm bài, quyền và trạng thái quan hệ. 3. Tạo/xóa quan hệ với khóa duy nhất; lượt thích cập nhật số đếm cùng transaction. 4. Trả trạng thái; chỉ lượt thích mới có thể tạo thông báo cho tác giả, lưu bài không tạo thông báo. Nhánh 2a: không có quyền/bài không khả dụng → từ chối. 3a: thao tác lặp/đồng thời → không tạo thêm quan hệ; trả trạng thái hiện thời hoặc lỗi nghiệp vụ có nghĩa. Lưu bài chỉ hiển thị trong bộ sưu tập riêng của người lưu.

#### UC-05F — Đăng lại hoặc trích dẫn

**Quy tắc:** BR-08–BR-10, BR-17. **Tiền điều kiện:** có phiên, nguồn công khai và được xem. **Hậu điều kiện:** có repost duy nhất hoặc bài quote mới trỏ nguồn; nội dung nguồn không được sao chép để vượt quyền về sau.

Luồng: 1. Thành viên chọn nguồn và Đăng lại/Trích dẫn. 2. Hệ thống kiểm nguồn. 3. Với repost, ghi tham chiếu duy nhất và số đếm; với quote, nhận nội dung/tệp riêng, kiểm như UC-05B rồi lưu bài có tham chiếu nguồn. 4. Trả kết quả và tạo thông báo phù hợp. Nhánh 2a: nguồn không công khai/không còn được xem → từ chối. 3a: repost đã có → không thêm bản thứ hai; hủy repost chỉ gỡ tham chiếu của người đó. 4a: lần đọc sau nguồn riêng tư/đã xóa → ẩn phần nguồn nhúng, không tự xóa nội dung độc lập của quote.

### 3.9. UC-06 — Gửi và nhận tin nhắn

#### UC-06A — Mở hội thoại trực tiếp

**Liên quan:** FR-05.1, BR-12, BR-13. **Tác nhân:** Thành viên. **Kích hoạt:** chọn Nhắn tin với người khác. **Tiền điều kiện:** người gọi có phiên. **Hậu điều kiện:** mở hội thoại duy nhất của đúng hai người, có thể chưa có tin.

Luồng: 1. Thành viên chọn người nhận. 2. Hệ thống kiểm hai tài khoản và điều kiện không tự nhắn. 3. Tìm hội thoại của cặp; nếu chưa có, tạo hội thoại và hai bản ghi tham gia cùng transaction. 4. Trả hội thoại và tải lịch sử theo trang. Nhánh 2a: tự nhắn/đối tượng không đủ điều kiện → không tạo. 3a: hai bên mở đồng thời → dùng khóa cặp duy nhất, bên thua tìm và trả hội thoại đã có. 4a: người ngoài đoán mã hội thoại → từ chối, không trả lịch sử.

#### UC-06B — Gửi tin nhắn văn bản hoặc ảnh

**Liên quan:** FR-05.2, FR-07, BR-13–BR-15, BR-18, BR-20. **Tác nhân:** Thành viên đóng vai người gửi; người nhận cũng là Thành viên. **Kích hoạt:** chọn Gửi. **Tiền điều kiện:** hội thoại tồn tại, người gửi có phiên và thuộc hội thoại.

**Hậu điều kiện thành công:** có đúng một tin cho người gửi/mã ý định; toàn bộ ảnh liên kết hợp lệ; lịch sử và số chưa đọc có thể được nạp lại. **Bảo đảm tối thiểu:** lỗi kiểm quyền/tệp không tạo tin một phần; không coi mất phản hồi là bằng chứng chưa lưu.

1. Người gửi nhập văn bản và/hoặc chọn ảnh; giao diện tạo mã cho ý định gửi đã chốt.
2. Nếu có ảnh, thực hiện UC-10; giữ tham chiếu ảnh thành công, chỉ thử lại ảnh lỗi.
3. Giao diện gửi mã ý định, mã hội thoại, văn bản và danh sách tham chiếu ảnh.
4. Hệ thống xác thực người gửi, kiểm membership và nội dung cơ bản.
5. Hệ thống tra tin theo người gửi/mã ý định.
6. Nếu chưa có, xác minh ảnh; trong transaction kiểm lại tính duy nhất, tạo tin và tất cả liên kết ảnh, cập nhật hội thoại.
7. Sau khi lưu thành công, hệ thống phát tín hiệu tin mới/số chưa đọc tới các bên đang kết nối và trả tin đã lưu.
8. Giao diện hợp nhất theo mã tin, xóa bản nháp sau khi nhận thành công.

**Nhánh:** 2a: tải một ảnh lỗi → chưa gửi tin, giữ nội dung và ảnh đã thành công. 4a: không thuộc hội thoại → từ chối, không đọc tin cũ theo mã ý định. 4b: rỗng/quá giới hạn → trả lỗi, giữ bản nháp. 5a: đã có cùng hội thoại → trả tin cũ, bỏ bước tạo và không phát sự kiện lần nữa. 5b: đã có ở hội thoại khác → báo xung đột, không tái sử dụng mã. 6a: ảnh sai/chưa được phép/đang bị dọn → không tạo tin, yêu cầu sửa/tải lại. 6b: hai yêu cầu cùng mã → một lần ghi thắng, yêu cầu còn lại trả tin đã có. 7a: mất HTTP hoặc tín hiệu → người gửi giữ cùng mã và thử lại; người nhận nạp lịch sử khi mở/reconnect. Nếu người gửi thay nội dung/ảnh, tạo mã mới; hệ thống không dùng mã cũ để sửa tin đã lưu.

#### UC-06C — Đọc hội thoại và trạng thái đang nhập

**Liên quan:** FR-05.3, BR-13, BR-16, NFR-05. **Tiền điều kiện:** có phiên và membership. **Kích hoạt:** mở hội thoại/soạn tin/reconnect. **Hậu điều kiện:** hiển thị lịch sử được phép, mốc đọc của chính mình và số chưa đọc được cập nhật.

Luồng đọc: 1. Tải trang lịch sử. 2. Khi người dùng đang xem cuối hội thoại và trang hiển thị, giao diện yêu cầu đánh dấu đọc. 3. Máy chủ ghi mốc thời gian xử lý và tính số chưa đọc. 4. Cập nhật các tab/thiết bị đang kết nối của người đọc. Nhánh 1a: tải tin cũ/tab ẩn → không tự đánh dấu toàn bộ đang đọc. 3a: cập nhật lỗi → giữ khả năng thử lại. Request đồng thời và thời điểm tin đến sát mốc đọc cần kiểm tra theo TC-19; không hứa mốc chính xác từng tin người dùng thực sự đã nhìn.

Luồng đang nhập: người soạn phát bắt đầu/dừng, hệ thống kiểm phiên và membership rồi chuyển tới đối phương; tín hiệu có thời hạn và hết hạn nếu không được gia hạn. Lỗi tín hiệu không làm mất bản nháp. Khi reconnect, tải lại lịch sử, hội thoại và số chưa đọc; không giả định tín hiệu tạm thời sẽ được phát lại.

### 3.10. UC-07 — Quản lý thông báo

**Liên quan:** FR-06, BR-06, BR-10, BR-17, BR-20. **Tác nhân:** Thành viên. **Kích hoạt:** mở thông báo/chọn đánh dấu đọc. **Tiền điều kiện:** có phiên. **Hậu điều kiện:** chỉ xem và thay trạng thái thông báo của mình.

1. Thành viên mở trung tâm thông báo.
2. Hệ thống tải danh sách theo trang và số chưa đọc của người nhận.
3. Tính lại quyền xem bài liên quan; nếu không còn quyền, bỏ phần xem trước của bài.
4. Thành viên chọn một thông báo hoặc đánh dấu tất cả đã đọc.
5. Hệ thống kiểm quyền người nhận và cập nhật; trả số chưa đọc hiện thời cho giao diện.

**Nhánh:** 2a: rỗng → hiển thị chưa có thông báo, số 0. 3a: bài đã xóa/đổi quyền → thông báo vẫn có thể tồn tại nhưng không lộ nội dung. 4a: mở liên kết bài → chuyển sang UC-05A, tiếp tục kiểm quyền. 5a: mã thuộc người khác → từ chối, không thay dữ liệu. 5b: đã đọc → không làm tăng/giảm lặp sai. 5c: có thông báo mới đồng thời đánh dấu tất cả → thông báo mới nằm ngoài lần xử lý có thể vẫn chưa đọc; nạp lại để biết số hiện thời.

Thông báo thích/đăng lại/theo dõi có thể dùng lại bản ghi của cùng sự kiện nghiệp vụ để tránh lặp không cần thiết; trả lời và trích dẫn gắn với bài phát sinh riêng. Cơ chế phát nền phiên bản đầu chưa cam kết chống trùng thông báo tuyệt đối khi xử lý đồng thời; đây là điểm cần chốt tại OQ-06.

### 3.11. UC-08 — Đăng ký và xác minh email

**Liên quan:** FR-01, BR-01–BR-03. **Tác nhân:** Khách; hỗ trợ: Dịch vụ email. **Kích hoạt:** chọn Đăng ký. **Tiền điều kiện:** chưa yêu cầu email/username duy nhất vì đó là điều cần kiểm trong luồng.

**Hậu điều kiện thành công:** tài khoản đã xác minh và có phiên. **Kết quả trung gian hợp lệ:** tài khoản chờ xác minh; chưa có quyền thành viên. **Bảo đảm tối thiểu:** không kích hoạt chỉ vì đã gửi email.

1. Khách nhập email, username, tên hiển thị và mật khẩu.
2. Hệ thống chuẩn hóa định danh, kiểm dữ liệu và tính duy nhất.
3. Tạo tài khoản chờ cùng yêu cầu xác minh có hạn; yêu cầu dịch vụ email gửi mã.
4. Khách nhập mã nhận được.
5. Hệ thống kiểm mục đích, hạn, lượt thử và đối chiếu mã mới nhất.
6. Hệ thống tiêu thụ mã, đánh dấu email đã xác minh và tạo phiên trong cùng transaction.
7. Trả kết quả đăng ký hoàn tất và mở chức năng thành viên.

**Nhánh:** 2a: trùng/sai dữ liệu → nêu lỗi, không tạo tài khoản thứ hai. 3a: gửi email lỗi → không cấp phiên; thông báo thử lại và thực hiện bù cho trạng thái chờ theo chính sách lưu tài khoản cần chốt. Bù có thể thất bại nên phải ghi lỗi đối soát. 4a: xin mã mới → chỉ sau thời gian chờ, vô hiệu mã cũ; quay lại bước 4. 5a: sai mã → tiêu thụ lượt thử, chưa kích hoạt. 5b: hết hạn/hết lượt → không chấp nhận, có thể xin mã mới. 6a: hai lượt dùng mã đúng cùng lúc → chỉ một lượt tiêu thụ thành công; không tạo hai phiên từ một lần xác minh. 7a: phản hồi bị mất → kiểm trạng thái tài khoản/phiên, không kích hoạt lại bằng mã đã dùng.

### 3.12. UC-09 — Khôi phục mật khẩu

**Liên quan:** FR-01, BR-02, BR-03, BR-19. **Tác nhân:** Khách; hỗ trợ: Dịch vụ email. **Kích hoạt:** chọn Quên mật khẩu. **Tiền điều kiện:** có thể truy cập địa chỉ email để hoàn tất; việc sở hữu email phải được chứng minh bằng mã.

**Hậu điều kiện thành công:** mật khẩu mới có hiệu lực, mã bị tiêu thụ, mọi phiên cũ bị thu hồi; người dùng cần đăng nhập lại. **Bảo đảm tối thiểu:** mã sai/không đủ điều kiện không làm thay mật khẩu.

1. Khách gửi email khôi phục.
2. Hệ thống trả thông báo chung; nếu tài khoản đủ điều kiện thì tạo mã và gửi email.
3. Khách nhập mã và mật khẩu mới.
4. Hệ thống kiểm mã, mục đích, hạn/lượt và chính sách mật khẩu.
5. Trong cùng transaction, tiêu thụ mã, cập nhật thông tin xác thực và thu hồi các phiên cũ.
6. Kết thúc kết nối phiên cũ; hướng dẫn đăng nhập bằng mật khẩu mới.

**Nhánh:** 2a: email không tồn tại/không đủ điều kiện hoặc gửi lỗi → không xác nhận tài khoản tồn tại qua nội dung phản hồi chung; có thể ghi lỗi vận hành. 2b: chưa hết thời gian chờ → không gửi mã mới. 4a: sai/hết mã hoặc mật khẩu không đạt → không thay đổi mật khẩu. 5a: ghi lỗi → hoàn tác toàn bộ. 5b: mã đã bị tiêu thụ đồng thời → từ chối lượt sau. Thông báo chung là yêu cầu về nội dung; cần đánh giá thêm thời gian phản hồi và giới hạn gửi để kết luận chống dò email, không suy ra bảo đảm tuyệt đối chỉ từ câu thông báo.

### 3.13. UC-10 — Đính kèm tệp

**Liên quan:** FR-07, BR-13, BR-14, BR-18. **Tác nhân:** Thành viên; hỗ trợ: Dịch vụ lưu trữ. **Điểm mở rộng:** chọn ảnh hồ sơ, tệp bài hoặc ảnh tin. **Tiền điều kiện:** phiên hợp lệ; với chat còn cần membership. **Hậu điều kiện:** có tham chiếu đã kiểm đủ cho nghiệp vụ cha; tệp tải xong chưa tự có nghĩa bài/tin đã được công bố.

1. Thành viên chọn tệp; giao diện kiểm sớm định dạng/kích thước theo loại sử dụng.
2. Hệ thống kiểm danh tính và ngữ cảnh rồi cấp quyền tải có giới hạn.
3. Giao diện chuyển tệp trực tiếp tới dịch vụ lưu trữ, nhận tham chiếu và bằng chứng phản hồi.
4. Khi lưu hồ sơ/bài/tin, hệ thống xác minh tham chiếu, phạm vi sở hữu, số lượng và thông tin bổ sung theo loại tệp.
5. Liên kết tệp với đối tượng nghiệp vụ trong transaction của nghiệp vụ cha.

**Nhánh:** 2a: không có quyền → không cấp phép. 3a: lỗi/hủy tải → giữ khả năng thử lại, không báo nghiệp vụ cha thành công. 4a: giả mạo/sai chủ/quá giới hạn → từ chối toàn bộ lần lưu. 5a: người dùng bỏ tệp hoặc không hoàn tất nghiệp vụ → tệp chưa tham chiếu là ứng viên dọn sau, phải kiểm tra lại trước xóa. Không coi CDN công khai là cơ chế bảo vệ tệp riêng tư; nếu yêu cầu URL riêng cần thay phương án ở OQ-03.

## 4. Phân tích cấu trúc miền nghiệp vụ

### 4.1. Lựa chọn khái niệm

Mô hình miền thể hiện những khái niệm cần nhớ để giải thích nghiệp vụ, chưa gắn với bảng, khóa ngoại, framework hoặc lớp truy cập dữ liệu. Quan hệ TheoDoi cần có hướng; ThamGia cần tồn tại riêng vì mốc đọc thuộc từng người trong từng hội thoại; TinNhan cần mã ý định để giải thích gửi lại. “Bảng tin” là kết quả lựa chọn bài, không cần thành một thực thể lưu bền độc lập. “Đang nhập” là trạng thái ngắn hạn của luồng tương tác, không phải lịch sử tin nhắn.

| Khái niệm         | Thông tin cần nhớ                                                     | Quy tắc/mục tiêu giải thích                      |
| ----------------- | --------------------------------------------------------------------- | ------------------------------------------------ |
| TaiKhoan          | Email, username, tên hiển thị, trạng thái hoạt động/xác minh, tiểu sử | Định danh, hồ sơ và điều kiện tham gia           |
| Phien             | Chủ thể, hạn, tình trạng thu hồi                                      | Quyền truy cập còn hiệu lực hay không            |
| YeuCauXacMinh     | Email/mục đích, hạn, lượt thử, tình trạng dùng                        | Xác minh và khôi phục dùng một lần               |
| TheoDoi           | Người theo dõi, người được theo dõi, thời điểm                        | Quan hệ có hướng, bảng tin và quyền FOLLOWERS    |
| BaiViet           | Tác giả, văn bản, quyền, thời điểm, tình trạng xóa                    | Bài gốc/reply/quote/repost và cấu trúc thảo luận |
| LuotThich, DauLuu | Thành viên, bài, thời điểm                                            | Tương tác duy nhất; dấu lưu thuộc cá nhân        |
| TepBai            | Loại, tham chiếu, thứ tự                                              | Tệp đi cùng bài đã công bố                       |
| HoiThoai          | Cặp thành viên, thời điểm cập nhật                                    | Không gian trao đổi trực tiếp duy nhất           |
| ThamGia           | Thành viên, hội thoại, mốc đọc                                        | Quyền truy cập và số chưa đọc theo người         |
| TinNhan, AnhTin   | Người gửi, nội dung, mã ý định, thời gian; ảnh và thứ tự              | Gửi tin có ảnh, thử lại và lịch sử               |
| ThongBao          | Người nhận, người thực hiện, loại, bài liên quan, trạng thái đọc      | Theo dõi tương tác và quyền xem phần bài nhúng   |

### 4.2. Sơ đồ lớp phân tích DOM-01

![DOM-01 — Mô hình miền, quan hệ và bội số](analysis-design/models/dom-01.svg)

Nguồn chỉnh sửa: [dom-01.puml](analysis-design/models/dom-01.puml). Các thuộc tính diễn đạt khái niệm nghiệp vụ; không đưa mã băm, URL ký, repository hay kiểu dữ liệu công nghệ vào mô hình phân tích. Hồ sơ là nhóm thông tin của tài khoản trong phạm vi này, chưa có vòng đời riêng để tách thành thực thể độc lập.

### 4.3. Các quan hệ tự liên kết của Bài viết DOM-02

![DOM-02 — Bốn khung nhìn parent, root, repost và quote](analysis-design/models/dom-02.svg)

Nguồn: [dom-02.puml](analysis-design/models/dom-02.puml). Cùng lớp Bài viết được lặp cách trình bày trong bốn khung để đọc rõ vai trò và bội số; các hộp không là các lớp nghiệp vụ mới. Trong khung parent/root, bội số chung 0..1 cho phép bài gốc không có liên kết; một bài đã xác định là reply phải có đúng một parent và một root theo BR-07.

### 4.4. Ràng buộc không thể hiện đủ bằng bội số

1. Mỗi TheoDoi có đúng một người theo dõi và một người được theo dõi; hai người phải khác nhau, cặp có hướng duy nhất.
2. Mỗi HoiThoai có đúng hai ThamGia, mỗi bản ghi nối tới một TaiKhoan khác nhau. Số lượng “2” không tự bảo đảm hai tài khoản phân biệt hoặc cặp không có hội thoại thứ hai.
3. Người gửi TinNhan phải xuất hiện trong ThamGia của đúng HoiThoai đó. Hai liên kết độc lập TinNhan–TaiKhoan và TinNhan–HoiThoai không tự bảo đảm luật này.
4. Bài root không có parent/root trỏ đến bài khác; reply có một parent và một root. Đồ thị parent không được có chu trình; tất cả ancestor phải cùng root.
5. Một BaiViet có tối đa một nguồn repost và tối đa một nguồn quote; repost/quote là hai cách sử dụng có quy tắc riêng. Không suy diễn rằng mọi bài đều phải có nguồn chia sẻ.
6. Tối đa 10 TepBai và 5 AnhTin là giới hạn đề xuất; một TinNhan không ảnh vẫn cần văn bản, một tin không văn bản cần ít nhất một ảnh.
7. Một tin chỉ có một người gửi/mã ý định, độc lập số lần client gửi lại. Một tệp chat không được gắn vào hai tin khác nhau.
8. Bội số là cấu trúc ở một thời điểm; quyền xem, tính hợp lệ OTP, điều kiện tài khoản và trạng thái xóa còn phụ thuộc thời gian và BR tương ứng.

TepBai/AnhTin biểu diễn phần liên kết thuộc bài/tin, không biểu diễn toàn bộ đối tượng lưu ở nhà cung cấp. Có thể xóa metadata liên kết mà việc dọn tệp ngoài cần xử lý sau; không hiểu composition là transaction phân tán với dịch vụ lưu trữ.

## 5. Phân tích hành vi hệ thống

### 5.1. Danh mục và mức mô hình

| Mã sơ đồ | Loại/mức                                  | Câu hỏi cần trả lời                                            | Use case/quy tắc                 |
| -------- | ----------------------------------------- | -------------------------------------------------------------- | -------------------------------- |
| ACT-01   | UML activity, luồng người gửi–MXH–lưu trữ | Điều gì xảy ra khi tải ảnh/gửi lại/ghi tin thất bại?           | UC-06B, UC-10; BR-13–BR-15       |
| ACT-02   | UML activity, xóa bài                     | Khi nào giữ tombstone thay cho xóa vật lý?                     | UC-05C; BR-04, BR-11             |
| STM-01   | UML state machine, yêu cầu xác minh       | Khi nào mã có thể đối chiếu, hết hạn hoặc không dùng lại được? | UC-08, UC-09; BR-02              |
| STM-02   | UML state machine, bài viết đã lưu        | Xóa bài khác đổi quyền như thế nào?                            | UC-05C; BR-07, BR-11             |
| SSD-01   | UML system sequence, hộp đen              | Người gửi và toàn hệ thống trao đổi gì khi gửi/thử lại?        | UC-06B                           |
| SEQ-01   | UML sequence nội bộ, thiết kế             | Ai kiểm membership, tính duy nhất, ảnh và commit?              | UC-06B; DCL-01                   |
| SEQ-02   | UML sequence nội bộ, thiết kế             | Ai kiểm quyền và lưu bài gốc/câu trả lời?                      | UC-05B, UC-05D; DCL-02           |
| COM-01   | UML communication, thiết kế               | Cùng luồng gửi tin phân bổ liên kết và thứ tự thế nào?         | UC-06B; nhánh tạo mới của SEQ-01 |

### 5.2. Activity gửi tin ACT-01

![ACT-01 — Gửi tin có kiểm quyền, thử lại và tệp đính kèm](analysis-design/models/act-01.svg)

Nguồn: [act-01.puml](analysis-design/models/act-01.puml). Các nhánh là lựa chọn loại trừ; không dùng fork/join để gom các khả năng lỗi/thành công. Việc trả tin cũ nằm sau kiểm membership và nội dung cơ bản, nhưng trước xác minh lại ảnh; nhánh này không công bố sự kiện lần nữa. Tải ảnh chưa thành công không làm phát sinh TinNhan.

### 5.3. Activity xóa bài ACT-02

![ACT-02 — Xóa bài và bảo toàn cấu trúc thảo luận](analysis-design/models/act-02.svg)

Nguồn: [act-02.puml](analysis-design/models/act-02.puml). Việc kiểm liên kết phải diễn ra trong vùng ghi được bảo vệ trước cạnh tranh. Một reply mới hoặc tham chiếu root có thể làm quyết định giữ nút thay đổi; không chỉ đọc số đếm từ giao diện rồi xóa. Tệp ngoài được dọn sau transaction; thất bại dọn không phục hồi nội dung đã xóa.

### 5.4. Trạng thái yêu cầu xác minh STM-01

![STM-01 — Vòng đời một yêu cầu xác minh](analysis-design/models/stm-01.svg)

Nguồn: [stm-01.puml](analysis-design/models/stm-01.puml). Chủ thể là một YeuCauXacMinh, không phải tài khoản. Một lần kiểm tra hợp lệ về thời gian/quota tiêu thụ một lượt; nếu lần thứ năm đúng thì vẫn được chấp nhận. Mã sai làm hết lượt không được chuyển sang đã xác minh. Sinh mã mới tạo yêu cầu khác và vô hiệu yêu cầu trước; không “hồi sinh” mã đã tiêu thụ. Các trạng thái được mô hình hóa có thể suy ra từ hạn/lượt/bản ghi, không bắt buộc lưu một cột trạng thái cho từng trạng thái.

### 5.5. Trạng thái bài viết STM-02

![STM-02 — Vòng đời bài từ công bố đến gỡ nội dung](analysis-design/models/stm-02.svg)

Nguồn: [stm-02.puml](analysis-design/models/stm-02.puml). PUBLIC/FOLLOWERS/PRIVATE là giá trị quyền của bài đang tồn tại, không cần nhân ba vòng đời xóa. Bản nháp chưa lưu thuộc giao diện, nằm ngoài chủ thể “bài đã lưu”. Tombstone không cho phép chỉnh sửa hay lấy lại nội dung; chỉ được dọn vật lý khi không còn liên kết cần bảo toàn và có chính sách lưu được chốt.

### 5.6. System sequence gửi tin SSD-01

![SSD-01 — Giao tiếp hộp đen của thao tác gửi tin](analysis-design/models/ssd-01.svg)

Nguồn: [ssd-01.puml](analysis-design/models/ssd-01.puml). MXH được coi là một hộp đen; việc tải ảnh là phần chuẩn bị ở UC-10. Phản hồi có mã tin là bằng chứng nghiệp vụ đã được lưu; không lấy trạng thái “đã phát socket” làm hậu điều kiện duy nhất. Phát tín hiệu tới người nhận là bất đồng bộ, người nhận có thể đang ngoại tuyến.

### 5.7. Sequence thiết kế gửi tin SEQ-01

![SEQ-01 — Tương tác nội bộ của nghiệp vụ gửi tin](analysis-design/models/seq-01.svg)

Nguồn: [seq-01.puml](analysis-design/models/seq-01.puml). Sơ đồ giả định yêu cầu qua lớp xác thực phiên; controller vẫn lấy danh tính đã xác thực, không nhận người gửi tùy ý. Thao tác createOnce chịu trách nhiệm transaction và cạnh tranh. Sự kiện sau commit không được gộp nhầm vào transaction dữ liệu. Trả bản cũ khi cạnh tranh không phát lần hai.

### 5.8. Sequence thiết kế tạo bài/câu trả lời SEQ-02

![SEQ-02 — Phân bổ kiểm quyền, kiểm tệp và lưu chuỗi bài](analysis-design/models/seq-02.svg)

Nguồn: [seq-02.puml](analysis-design/models/seq-02.puml). Một yêu cầu sai quyền hoặc sai tệp kết thúc trước ghi. Repository kiểm lại trạng thái liên quan trong transaction khi có nguy cơ parent/root thay đổi. Kiểm quyền và kiểm hợp lệ thất bại không phát sự kiện công bố. Sự kiện được listener xử lý sau khi bài đã commit.

### 5.9. Communication gửi tin COM-01

![COM-01 — Liên kết đối tượng và thứ tự thông điệp gửi tin](analysis-design/models/com-01.svg)

Nguồn: [com-01.puml](analysis-design/models/com-01.puml). Sơ đồ mô tả đúng nhánh tạo tin mới có ảnh, thành công của SEQ-01; số thứ tự biểu diễn thứ tự lời gọi, các return không thêm thành operation mới. Nhánh thử lại, xung đột, ảnh lỗi và lỗi ghi được xem ở SEQ-01/ACT-01, không bị ngầm coi là luôn thành công. Ký pháp dùng các object và liên kết có đánh số thông điệp UML.

## 6. Thiết kế kiến trúc và lớp

### 6.1. Lựa chọn kiến trúc

Đề xuất kiến trúc client–server với máy chủ nghiệp vụ tổ chức thành các module trong một ứng dụng. Giao diện chịu trách nhiệm tương tác và trình bày; máy chủ quyết định danh tính, quyền và tính hợp lệ; kho dữ liệu giữ các đối tượng có vòng đời nghiệp vụ. Email và lưu trữ tệp được truy cập qua adapter. Kênh trực tiếp phục vụ giảm thời gian chờ cập nhật khi đang kết nối, còn đọc danh sách/lịch sử là đường phục hồi trạng thái.

Lựa chọn một ứng dụng module phù hợp phạm vi đề tài và giúp các thay đổi liên quan dùng transaction cục bộ. Chưa có số liệu tải hay ranh giới tổ chức để biện minh cho việc tách nhiều dịch vụ triển khai độc lập. Các module là đơn vị trách nhiệm, không đồng nghĩa mỗi module cần một máy chủ riêng.

### 6.2. Package PKG-01

![PKG-01 — Tổ chức package và hướng phụ thuộc](analysis-design/models/pkg-01.svg)

Nguồn: [pkg-01.puml](analysis-design/models/pkg-01.puml). Package ứng dụng sử dụng khái niệm miền và các cổng; adapter hạ tầng cung cấp thực thi cổng. Lớp miền không phụ thuộc trình duyệt, giao thức HTTP, ORM hoặc nhà cung cấp tệp. Các module nghiệp vụ trao đổi qua facade/event contract, tránh truy cập tùy ý repository của nhau.

### 6.3. Component CMP-01

![CMP-01 — Thành phần và giao diện cung cấp/yêu cầu](analysis-design/models/cmp-01.svg)

Nguồn: [cmp-01.puml](analysis-design/models/cmp-01.puml). Thành phần Web yêu cầu giao diện API và cập nhật; Server cung cấp hai giao diện đó, sử dụng cổng dữ liệu, email và tệp. Giao diện API kiểm quyền cho mỗi yêu cầu; kết nối trực tiếp cần kiểm phiên và chỉ chuyển dữ liệu vào phạm vi của đúng người nhận.

### 6.4. Phân bổ trách nhiệm theo GRASP

| Quyết định | Lớp/trách nhiệm nhận                                                                             | Lý do và nguyên tắc                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| DEC-01     | MessageController/PostController tiếp nhận yêu cầu rồi gọi dịch vụ ứng dụng                      | Controller điều phối mục tiêu; tránh để giao diện quyết định quyền hoặc tự cập nhật nhiều bảng                               |
| DEC-02     | MessagingService/PostService tổ chức một nghiệp vụ, trả kết quả miền                             | High Cohesion: nghiệp vụ chat và bài không trộn vào một lớp tổng hợp mọi chức năng                                           |
| DEC-03     | MembershipPolicy/PostAccessPolicy quyết định quyền từ dữ liệu liên quan                          | Information Expert: chính sách biết membership/root/follow; một quy tắc dùng chung cho chi tiết, danh sách và nội dung nhúng |
| DEC-04     | ConversationRepository/PostRepository chịu trách nhiệm ghi nguyên tử và các điều kiện cạnh tranh | Pure Fabrication: tách truy cập dữ liệu khỏi đối tượng miền; bảo toàn BR-11/BR-15 ngay ở vùng ghi                            |
| DEC-05     | MediaVerifier, EmailPort, RealtimePort là cổng; adapter nhận thông tin nhà cung cấp              | Protected Variations và Low Coupling: thay tích hợp không lan logic kỹ thuật vào use case                                    |
| DEC-06     | Sau commit, phát sự kiện để listener thông báo và kênh trực tiếp xử lý                           | Indirection: giảm phụ thuộc giữa tạo bài/tin và phản hồi phụ; chấp nhận giới hạn không có phát lại bền ở phiên bản đầu       |
| DEC-07     | Đối tượng Message/Post giữ trạng thái nội dung; không tự gọi UI/email/database                   | Information Expert kết hợp High Cohesion: trạng thái miền thuộc đối tượng, việc điều phối tài nguyên thuộc dịch vụ           |

Không áp dụng pattern chỉ để tăng số lượng mẫu. Event sau commit tách tác vụ phụ nhưng không bảo đảm giao nhận bền; nếu OQ-06 yêu cầu không mất sự kiện, cần thay DEC-06 bằng phương án lưu sự kiện bền cùng transaction và cơ chế thử lại.

### 6.5. Thiết kế lớp DCL-01 — Gửi tin

![DCL-01 — Các lớp và operation cho gửi tin](analysis-design/models/dcl-01.svg)

Nguồn: [dcl-01.puml](analysis-design/models/dcl-01.puml). Kiểu Id, Instant và Result là kiểu logic, chưa khóa vào thư viện. Các lớp thiết kế là trách nhiệm dự kiến, không ràng buộc tên file hoặc API cụ thể.

| Hợp đồng operation                                          | Trách nhiệm/điều kiện                                                                 | Kết quả và lỗi                                                                                             |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| MessageController.send(actorId, command)                    | actorId lấy từ phiên đã kiểm; chuyển command đến dịch vụ                              | Message hoặc lỗi có ý nghĩa; không nhận senderId độc lập từ body                                           |
| MessagingService.sendMessage(actorId, command)              | Kiểm membership, nội dung; tìm cũ trước xác minh ảnh; điều phối ghi/phát              | Tin cũ/mới với cùng hợp đồng; không chỉnh sửa tin cũ bằng mã gửi                                           |
| MembershipPolicy.requireMember(actorId, conversationId)     | Đọc membership qua cổng repository, không tin UI                                      | MemberContext gồm người còn lại, hoặc AccessDenied                                                         |
| ConversationRepository.findBySendKey(actorId, key)          | Tìm theo chủ thể và mã gửi, không theo key toàn cục                                   | Message hoặc không có; dịch vụ kiểm đúng hội thoại                                                         |
| MediaVerifier.verifyMessageImages(actorId, refs)            | Kiểm sở hữu, bằng chứng, metadata, số lượng/giới hạn                                  | VerifiedImage theo thứ tự; lỗi một ảnh làm cả lần kiểm thất bại                                            |
| ConversationRepository.createOnce(actorId, command, images) | Transaction kiểm lại mã, membership và trạng thái ảnh; khóa/ràng buộc tránh tạo trùng | CreateResult(message, created); created=false khi cạnh tranh đã có cùng tin; lỗi khác hội thoại/ảnh đã dọn |
| RealtimePort.publishMessage(message, participants)          | Gửi tín hiệu sau commit tới đúng hai chủ thể                                          | Kết quả phụ có thể lỗi; không hoàn tác Message đã lưu                                                      |

Các lời gọi trong SEQ-01/COM-01 trùng operation ở DCL-01. Các lời nhắn trả về như “tin đã lưu” không được thêm thành phương thức giả. UI hiển thị/phản hồi người dùng không phải operation của lớp Message.

### 6.6. Thiết kế lớp DCL-02 — Công bố bài

![DCL-02 — Các lớp và operation cho bài viết](analysis-design/models/dcl-02.svg)

Nguồn: [dcl-02.puml](analysis-design/models/dcl-02.puml). PostAccessPolicy.resolveCreateContext phân biệt root mới, reply và quote; quyết định root và quyền hiệu lực. PostRepository.createAtomic ghi bài, tệp và số đếm trong transaction; với reply phải kiểm lại parent/root trước khi kết thúc ghi. DomainEventPort.publishPostCommitted là tác vụ sau commit, có hợp đồng listener tạo thông báo theo BR-17.

Các trách nhiệm bổ sung cần cho nhóm khác:

| Nhóm             | Lớp/cổng đề xuất                                                  | Operation nghiệp vụ tiêu biểu                                    |
| ---------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| Danh tính        | AuthService, SessionRepository, VerificationRepository            | register, verifyCode, login, refresh, logout, resetPassword      |
| Hồ sơ/quan hệ    | ProfileService, FollowRepository                                  | updateProfile, changePassword, follow, unfollow, listFollowers   |
| Bài viết         | PostService, PostRepository, PostAccessPolicy                     | readPage, update, deletePreservingThread, like, bookmark, repost |
| Thông báo        | NotificationListener, NotificationService, NotificationRepository | handleInteraction, readPage, markRead, markAllRead               |
| Hiển thị cá nhân | ThemeToggle trên trình duyệt                                      | Chọn chế độ màu, lưu mxh:theme và đồng bộ giữa các thẻ           |

Bảng này là hợp đồng trách nhiệm ở mức tổng thể; hai DCL chi tiết chọn hai lát có nhiều ràng buộc nhất. Chưa cần biến mọi trường dữ liệu thành getter/setter hoặc vẽ mọi thao tác UI vào sơ đồ lớp.

### 6.7. Deployment DEP-01 và lựa chọn công nghệ dự kiến

![DEP-01 — Node, artifact và kết nối triển khai đề xuất](analysis-design/models/dep-01.svg)

Nguồn: [dep-01.puml](analysis-design/models/dep-01.puml). Artifact Web chạy trong trình duyệt; máy chủ HTTP phân phối tài nguyên Web và chuyển API/kết nối trực tiếp đến tiến trình nghiệp vụ; dữ liệu quan hệ nằm trên node dữ liệu. Dịch vụ email và tệp là các node ngoài. Sơ đồ là phương án triển khai, không xác nhận hạ tầng đã tồn tại.

| Vai trò             | Lựa chọn đề xuất                                      | Căn cứ/đánh đổi                                                                               |
| ------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Giao diện web       | React, TypeScript, Vite                               | Phù hợp giao diện tương tác nhiều màn hình; SPA cần cấu hình điều hướng khi tải URL trực tiếp |
| Máy chủ             | NestJS với Fastify                                    | Module, dependency injection và kiểm soát đầu vào; không dùng tên framework thay mô hình miền |
| Dữ liệu và truy cập | PostgreSQL và Prisma                                  | Quan hệ, khóa duy nhất, transaction; cần kiểm truy vấn và migration trước dùng dữ liệu thật   |
| Cập nhật trực tiếp  | Socket.IO                                             | Kết nối và reconnect; không mặc định có lưu sự kiện, multi-node adapter hoặc exactly-once     |
| Tệp                 | Cloudinary hoặc dịch vụ đáp ứng MediaPort tương đương | Tải trực tiếp giảm đi qua máy chủ; cần chốt quyền URL, hạn mức và chi phí                     |
| Email               | SMTP qua adapter                                      | Xác minh và khôi phục; cần kiểm lỗi gửi/khả năng gửi lại                                      |

Không khóa số phiên bản thư viện ở báo cáo phân tích; việc chọn bản phát hành và khóa phụ thuộc thuộc bước lập kế hoạch triển khai. Chưa đề xuất nhiều replica nếu chưa có cơ chế chung cho room, thu hồi phiên và trạng thái tạm. Việc mở rộng cần kiểm nghiệm riêng theo NFR-04/05.

## 7. Thiết kế dữ liệu

### 7.1. Nguyên tắc ánh xạ

Đề xuất cơ sở dữ liệu quan hệ. Mỗi đối tượng có danh tính bền dùng khóa thay thế dạng chuỗi; các quan hệ duy nhất dùng khóa ghép hoặc ràng buộc unique. Thời gian dùng thời điểm máy chủ và chuẩn lưu thống nhất; giao diện chuyển sang múi giờ hiển thị. Mã định danh không được dùng thay cho thời điểm khi sắp thứ tự.

Bảng thiết kế dưới dùng tên logic để giao tiếp với nhóm lập trình. Thiết kế vật lý cần chốt tên bảng/cột, kiểu dữ liệu cụ thể, migration, chỉ mục và kế hoạch chuyển đổi dữ liệu sau khi đặc tả được duyệt.

### 7.2. Lược đồ quan hệ logic và từ điển dữ liệu

| Quan hệ                  | Khóa và thuộc tính chính                                                                                                                                                 | Ràng buộc và ý nghĩa                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| User                     | id PK; email UQ; username UQ; displayName; passwordHash; bio?; avatarRef?; bannerRef?; isActive; isEmailVerified; createdAt; updatedAt                                   | Email/username sau chuẩn hóa duy nhất; không trả passwordHash cho người dùng                                           |
| Session                  | id PK; userId FK User; tokenHash UQ; expiresAt; isRevoked; deviceInfo?; createdAt; updatedAt                                                                             | Chỉ lưu băm bằng chứng làm mới; kiểm chủ thể, hạn và thu hồi trên đường có quyền                                       |
| OtpVerification          | id PK; userId? FK User; email; purpose; codeHash; attempts; expiresAt; createdAt                                                                                         | Chọn mã mới nhất theo email/mục đích; tiêu thụ và số lượt được kiểm trong vùng ghi                                     |
| Follow                   | followerId FK User; followingId FK User; createdAt; PK(followerId, followingId)                                                                                          | CHECK hai người khác nhau; quan hệ có hướng                                                                            |
| Post                     | id PK; authorId FK User; content?; visibility; parentId? FK Post; rootId? FK Post; repostOfId? FK Post; quotedPostId? FK Post; isDeleted; counters; createdAt; updatedAt | Root/reply/nguồn được phân biệt; cặp tác giả/nguồn repost duy nhất khi có nguồn; kiểm chu trình và quyền tại nghiệp vụ |
| PostMedia                | id PK; postId FK Post; assetRef UQ; type; url; order; width?; height?; duration?                                                                                         | Tệp của bài, tối đa 10; loại IMAGE/VIDEO/AUDIO; số lượng cần kiểm trong nghiệp vụ                                      |
| PostLike                 | userId FK User; postId FK Post; createdAt; PK(userId, postId)                                                                                                            | Một người thích một bài một lần                                                                                        |
| PostBookmark             | userId FK User; postId FK Post; createdAt; PK(userId, postId)                                                                                                            | Dấu lưu cá nhân, không là thông báo cho tác giả                                                                        |
| Conversation             | id PK; directKey UQ; type=DIRECT; createdAt; updatedAt                                                                                                                   | directKey từ hai ID chuẩn thứ tự để cặp A–B và B–A bằng nhau                                                           |
| ConversationParticipant  | conversationId FK; userId FK; lastReadAt?; joinedAt; PK(conversationId, userId)                                                                                          | Tạo đúng hai bản ghi khác user trong transaction mở hội thoại                                                          |
| Message                  | id PK; conversationId FK; senderId FK User; clientMessageId; body; type; createdAt; UQ(senderId, clientMessageId)                                                        | body rỗng được khi có ảnh; sender phải thuộc hội thoại; không có API sửa/thu hồi trong phạm vi                         |
| MessageMedia             | id PK; messageId FK Message; assetRef UQ; url; width; height; format; bytes; order; UQ(messageId, order)                                                                 | Thứ tự ảnh duy nhất trong tin; một asset không gắn hai tin                                                             |
| Notification             | id PK; recipientId FK User; actorId FK User; postId? FK Post; type; isRead; createdAt                                                                                    | Chỉ recipient đọc/ghi trạng thái; preview tính lại, không lưu bản sao để vượt quyền                                    |
| MediaDeletionReservation | assetRef PK; status; createdAt                                                                                                                                           | Đề xuất kỹ thuật để đánh dấu ảnh chat đang/đã dọn và chặn gửi trỏ vào ảnh đó                                           |

Các ký hiệu PK/FK/UQ là khóa chính/khóa ngoại/duy nhất; dấu ? cho phép không có giá trị. Cột chứa counters là tối ưu dữ liệu dẫn xuất, cần định nghĩa số đếm và đối soát với quan hệ thực. MediaDeletionReservation là dữ liệu hỗ trợ kỹ thuật theo DEC-04/05, không cần xuất hiện trong mô hình miền phân tích.

### 7.3. Quy tắc nhập liệu dự kiến

| Dữ liệu          | Đề xuất kiểm tra                                                        | Điểm cần làm rõ                                                             |
| ---------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Email            | Đúng định dạng, tối đa 255 ký tự, chuẩn hóa trước kiểm duy nhất         | Chính sách đổi email nằm ngoài phạm vi                                      |
| Username         | 3–30 ký tự chữ Latin không dấu, chữ số, gạch dưới; chuẩn hóa chữ thường | Không thay qua chức năng sửa hồ sơ                                          |
| Tên hiển thị     | Đề xuất thống nhất 2–50 ký tự sau trim cho cả đăng ký và sửa hồ sơ      | Chính sách DES-01; kiểm cùng biên trên cả hai biểu mẫu                      |
| Tiểu sử          | Tối đa 250 ký tự                                                        | Cho phép bỏ trống                                                           |
| Mật khẩu/OTP     | Theo BR-02/BR-03; không trim hoặc biến đổi mật khẩu ngầm                | Thống nhất cách chuẩn hóa OTP và thông báo lỗi                              |
| Nội dung bài/tin | Tối đa 2.000 ký tự, trim đầu/cuối cho kiểm rỗng                         | Cách đếm Unicode cần thống nhất giữa client và server                       |
| Tệp              | Bài tối đa 10; tin tối đa 5 ảnh, mỗi ảnh 10 MiB theo BR-14              | Dung lượng/định dạng ảnh hồ sơ, video/âm thanh và thời lượng chưa được chốt |
| Trang danh sách  | Đề xuất mặc định 20, tối đa 50 kết quả trước lọc quyền                  | Không suy rằng trang nào cũng đủ số bài sau khi lọc                         |

### 7.4. Ranh giới transaction

| Nghiệp vụ              | Thay đổi phải cùng thành công hoặc hoàn tác                                | Việc sau/ngoài transaction                              |
| ---------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------- |
| Xác minh email         | Tiêu thụ OTP, xác minh tài khoản, tạo phiên                                | Cấp phản hồi phiên; không dùng lại OTP nếu mất phản hồi |
| Làm mới phiên          | Chỉ một lượt claim phiên cũ, thu hồi cũ và tạo mới                         | Cấp thông tin mới, ngắt kết nối cũ                      |
| Đổi/khôi phục mật khẩu | Thay băm, thu hồi các phiên cần thu hồi; reset tiêu thụ mã                 | Ngắt kết nối phiên cũ                                   |
| Tạo/sửa/xóa bài        | Bài, tham chiếu tệp, cấu trúc root/parent và số đếm liên quan              | Dọn tệp, thông báo, tín hiệu bảng tin                   |
| Thích/đăng lại         | Quan hệ/tham chiếu và số đếm                                               | Phát sự kiện tương tác                                  |
| Mở hội thoại           | Conversation và hai Participant                                            | Tải lịch sử ban đầu                                     |
| Gửi tin                | Message, mọi MessageMedia, updatedAt hội thoại; kiểm mã gửi và reservation | Đọc kết quả, số chưa đọc và phát tín hiệu               |
| Dọn ảnh chat           | Kiểm tham chiếu rồi lưu reservation dưới cùng khóa asset                   | Xóa tệp ngoài, ghi kết quả; lỗi có thể thử lại          |

Không giữ transaction dữ liệu trong khi chờ SMTP hoặc dịch vụ tệp. Lỗi sau commit có thể làm phản hồi thất bại dù dữ liệu đã ghi. Muốn biết có cần gửi lại phải dùng mã nghiệp vụ, truy vấn lại hoặc khóa yêu cầu theo hợp đồng; không mặc định mọi lỗi là chưa ghi.

### 7.5. Thứ tự, chỉ mục và toàn vẹn tham chiếu

Đề xuất chỉ mục theo (thời điểm tạo, id) cho bài và tin; (conversationId, createdAt, id) cho lịch sử; (userId, conversationId) cho tra cứu membership; (recipientId, isRead, createdAt) cho thông báo; hai chiều của Follow cho kiểm quan hệ. Hội thoại sắp theo (updatedAt, id); vì updatedAt thay đổi khi có tin, đây là danh sách sống, không phải snapshot bất biến qua nhiều trang.

Quyền xem bài phải được tính cả khi đọc hàng loạt để tránh mỗi bài gọi lại một chuỗi truy vấn. Chỉ mục là phương án cần đo bằng kế hoạch truy vấn, không là bằng chứng đã đạt tốc độ. Chưa chốt ngưỡng để bổ sung search engine hoặc cache riêng.

Không dùng xóa cascade mù quáng cho parent/root: trước khi xóa vật lý cần kiểm liên kết thực. Xóa metadata tệp không tự xóa tệp ở dịch vụ ngoài. Chưa có yêu cầu xóa tài khoản; không suy ra hành vi sản phẩm từ khả năng cascade của lược đồ. Chính sách giữ tombstone, phiên và thông báo cần OQ-04 trước phát hành.

## 8. Thiết kế giao tiếp và giao diện

### 8.1. Hợp đồng giao tiếp logic

| Nhóm          | Dữ liệu vào chính                                     | Dữ liệu ra chính                                             | Quyền và lỗi cần phân biệt                                     |
| ------------- | ----------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- |
| Xác thực      | Email/mật khẩu; mã/mục đích; bằng chứng làm mới       | Hồ sơ tối thiểu, thông tin truy cập có hạn, kết quả thao tác | Sai thông tin, chưa xác minh, hết/thu hồi phiên, hạn thử       |
| Hồ sơ/quan hệ | Nội dung hồ sơ; mục tiêu theo dõi; từ khóa/con trỏ    | Hồ sơ công khai hoặc hồ sơ của mình; trạng thái quan hệ      | Không lấy người sửa từ body; không trả email ở hồ sơ công khai |
| Bài viết      | Văn bản, quyền, parent/quote/source, tham chiếu tệp   | Bài đã lọc quyền, chuỗi, trạng thái tương tác, nextCursor    | Không có/không quyền, sai chủ, sai tệp, xung đột trạng thái    |
| Hội thoại/tin | Người đối thoại; con trỏ; body, clientMessageId, refs | Hội thoại, Message, trang lịch sử, số chưa đọc               | Không membership, rỗng, sai ảnh, mã gửi dùng sai hội thoại     |
| Thông báo     | Con trỏ; mã thông báo; chọn tất cả                    | Danh sách, số chưa đọc, kết quả đọc                          | Chỉ người nhận; không lộ preview bài bị hạn chế                |
| Tệp           | Ngữ cảnh/loại tài nguyên; bằng chứng upload           | Quyền tải có hạn, tham chiếu đã kiểm                         | Sai ngữ cảnh/chủ; định dạng/kích thước; lỗi nhà cung cấp       |

Đề xuất REST qua HTTPS cho truy vấn/lệnh và Socket.IO qua kết nối bảo mật cho cập nhật. Phản hồi lỗi có mã ổn định, thông điệp tiếng Việt và mã tương quan; không trả stack trace hay secret. Trình duyệt chỉ giữ thông tin truy cập ngắn hạn trong bộ nhớ, bằng chứng làm mới trong cookie có bảo vệ phù hợp môi trường. Máy chủ luôn kiểm quyền; ẩn nút trên UI chỉ hỗ trợ trải nghiệm.

### 8.2. Gửi lặp và phục hồi

Hai lớp chống lặp phục vụ hai mục tiêu khác nhau:

- Với tin nhắn, BR-15 dùng khóa bền (senderId, clientMessageId). Cùng hội thoại trả bản đã lưu, không so lại payload. Tạo ý định mới khi thay nội dung hoặc ảnh. Bảo đảm là không tạo thêm Message cùng khóa, không phải phát socket đúng một lần.
- Với yêu cầu ghi HTTP có khóa tùy chọn, đề xuất bộ nhớ kết quả giới hạn theo chủ thể/khóa và dấu vân tay method, đường dẫn, body. Cùng khóa/payload trong thời gian hiệu lực có thể trả kết quả trước; đổi payload trả xung đột. Bộ nhớ tạm không bảo đảm qua restart, nhiều instance hoặc lỗi giữa commit và lưu kết quả. Vẫn cần khóa duy nhất và transaction nghiệp vụ.

Khi client không biết kết quả, cần giữ bản nháp và mã ý định còn trong phiên soạn. Reload/rời màn hình có thể làm mất ảnh đang chọn và mã tạm, vì vậy không cam kết tự gửi lại hoàn toàn sau reload. Với bài viết chưa có khóa nghiệp vụ bền, mất phản hồi cần tải lại trước khi gửi bài mới để giảm nguy cơ lặp. Giao diện không tự đánh dấu thành công chỉ vì hết timeout.

### 8.3. Hợp đồng tín hiệu trực tiếp

| Tín hiệu logic          | Người nhận và nội dung tối thiểu             | Bảo đảm và cách phục hồi                                                          |
| ----------------------- | -------------------------------------------- | --------------------------------------------------------------------------------- |
| Có bài mới              | Người theo dõi đang kết nối; mã tác giả/bài  | Gợi ý tải lại; đọc lại vẫn kiểm quyền                                             |
| Có thông báo            | Người nhận; mã/thông tin đã lọc quyền        | Nạp danh sách và count sau reconnect; OQ-06 quyết định độ bền phát sinh thông báo |
| Có tin mới              | Hai người trong hội thoại; Message đã lưu    | Hợp nhất theo id; nạp lịch sử khi bỏ lỡ                                           |
| Số tin chưa đọc/mốc đọc | Chính người đọc/chủ thể liên quan đến số đếm | Đồng bộ các tab của mình, không phải read receipt cho đối phương                  |
| Đang nhập/dừng nhập     | Chỉ đối phương trong hội thoại               | Trạng thái tạm, hết hạn, không lưu lịch sử                                        |
| Phiên bị kết thúc       | Các kết nối thuộc phiên/chủ thể bị thu hồi   | Ngắt đúng phạm vi; đăng nhập lại khi không còn phiên                              |

Chỉ đưa kết nối vào phạm vi người dùng sau kiểm phiên. Kiểm membership cho từng tín hiệu hội thoại, không tin mã hội thoại trên socket. Nếu triển khai nhiều tiến trình, cần bổ sung cơ chế chung cho định tuyến và thu hồi; topology một tiến trình chưa chứng minh hoạt động nhiều tiến trình.

### 8.4. Màn hình và điều hướng dự kiến

| Nhóm màn hình                        | Nội dung và hành động                                                 | Trạng thái phải thiết kế                                                 |
| ------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Đăng nhập/đăng ký/xác minh/khôi phục | Trường có nhãn, lỗi theo trường, chuyển luồng gửi lại mã              | Chờ gửi, mã hết hạn/hết lượt, chưa xác minh, lỗi email, hoàn tất         |
| Bảng tin/khám phá/tìm kiếm           | Danh sách bài, từ khóa/bộ lọc, tải thêm, soạn nhanh                   | Tải đầu/tải thêm, rỗng còn con trỏ, lỗi giữ dữ liệu, bài không khả dụng  |
| Soạn/sửa/xóa bài                     | Văn bản, quyền, tệp, xác nhận xóa                                     | Bản nháp, tiến trình tải, lỗi từng tệp, đang lưu, quyền root thay đổi    |
| Hồ sơ/cài đặt                        | Thông tin công khai, theo dõi, người theo dõi; sửa thông tin của mình | Không tìm thấy, quan hệ đang đổi, sai mật khẩu, ảnh lỗi, lưu thành công  |
| Hộp thư/hội thoại                    | Danh sách, lịch sử, số chưa đọc, soạn text/ảnh, xem ảnh lớn           | Trống, ảnh đang tải, gửi lỗi/thử lại, mất kết nối, đang nhập, tải tin cũ |
| Trung tâm thông báo                  | Phân loại tương tác, đọc một/tất cả, mở nội dung liên quan            | Rỗng, bài mất quyền, count thay đổi, cập nhật lỗi                        |
| Tùy chỉnh                            | Chế độ sáng và tối theo thiết bị hoặc lựa chọn đã lưu                 | Thiết bị thay đổi chế độ màu, trình duyệt chặn lưu trữ                   |

Trên máy tính, khung trang gồm thanh điều hướng, nội dung và vùng gợi ý khi đủ chiều rộng. Trên điện thoại, thanh điều hướng nằm ở đáy màn hình. Giao diện tôn trọng tùy chọn giảm chuyển động của thiết bị. Người dùng có thể dùng bàn phím để mở biểu mẫu, trình đơn và ảnh trong tin nhắn. Khi đóng ảnh, tiêu điểm trở về nút mở ảnh.

Các quyết định trình bày không thay quy tắc máy chủ. Ví dụ, ẩn nút Xóa với người khác không thay BR-04; giữ bản nháp khi gửi lỗi không chứng minh tin chưa lưu; số chưa đọc tại UI phải được đồng bộ lại sau thao tác thay vì trừ số tùy ý.

## 9. Kế hoạch kiểm thử và nghiệm thu

### 9.1. Phương pháp

Các ca dưới là kế hoạch thiết kế kiểm thử, trạng thái **chưa thực thi**. Rà soát mô hình chỉ xác nhận tính nhất quán của đặc tả, không chứng minh hệ thống đã chạy đúng. Dùng các lớp kiểm tra: đơn vị cho chính sách/validation; tích hợp dữ liệu thật cho transaction/cạnh tranh; giao tiếp HTTP/socket; trình duyệt cho thao tác và khả năng sử dụng; dịch vụ thử cho SMTP/tệp; hiệu năng và phục hồi trên môi trường định danh.

Tài khoản A/B/C trong ca kiểm tra là dữ liệu giả lập cần tạo ở môi trường thử: A và B hoạt động, đã xác minh; C dùng để kiểm không có quyền. Không dùng hệ thống sản phẩm hay dịch vụ thật ngoài phạm vi môi trường được phép.

### 9.2. Danh mục ca kiểm tra

| Mã    | Yêu cầu/nhánh; tiền điều kiện và hành động                                                                                                  | Kết quả mong đợi                                                                                                         | Cấp kiểm tra              |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| TC-01 | FR-01; UC-08.2/2a. Đăng ký email/username chỉ khác hoa thường/khoảng trắng                                                                  | Chỉ một định danh; không tạo tài khoản trùng                                                                             | Đơn vị + dữ liệu          |
| TC-02 | BR-02; UC-08.5–6. Mã còn hạn: thử sai, lần thứ năm đúng; dùng lại; thử mã cũ sau resend                                                     | Lần thứ năm đúng có thể thành công; mã dùng lại/mã cũ bị từ chối; hết lượt sai không kích hoạt                           | Đơn vị + dữ liệu          |
| TC-03 | BR-02; UC-08.6a. Hai yêu cầu xác minh cùng mã đúng đồng thời                                                                                | Chỉ một lượt tiêu thụ, trạng thái tài khoản/phiên hợp lệ, không tạo hai phiên từ một claim                               | Tích hợp cạnh tranh       |
| TC-04 | FR-01; UC-01.3a/3b. Sai mật khẩu, tài khoản chưa xác minh/không hoạt động, phiên hết hạn                                                    | Không có quyền; hướng xử lý phù hợp, không lộ bí mật                                                                     | HTTP + đơn vị             |
| TC-05 | BR-04; UC-01 duy trì, UC-02. Làm mới đồng thời; logout rồi gọi API/socket bằng phiên cũ                                                     | Một claim làm mới thắng; phiên đã thu hồi không có quyền và kết nối đúng phiên bị ngắt                                   | Dữ liệu + transport       |
| TC-06 | FR-02; UC-03A/B. C sửa hồ sơ A; thử biên tên 1/2/50/51 ở đăng ký và sửa; A dùng mật khẩu hiện tại sai; giả lập lỗi giữa đổi password/revoke | Từ chối sai chủ/sai mật khẩu; tên hợp lệ đúng cùng biên 2–50 ở hai form; lỗi transaction giữ nguyên cả mật khẩu và phiên | HTTP + dữ liệu            |
| TC-07 | BR-05; UC-04.4a/5a. Tự theo dõi, hai request follow A→B, hủy rồi kiểm B→A                                                                   | Không tự theo dõi; một quan hệ A→B; hủy không ảnh hưởng chiều ngược                                                      | Dữ liệu cạnh tranh        |
| TC-08 | BR-06; UC-05A. Tạo ba quyền root; thử khách, tác giả, follower và người khác                                                                | Đúng toàn bộ ma trận quyền; không có nội dung ngoài quyền                                                                | Đơn vị + HTTP             |
| TC-09 | BR-07; UC-05C.3/UC-05D. Đổi root FOLLOWERS→PRIVATE; đọc reply của B bằng B/C                                                                | Reply theo quyền root; tác giả reply không tự có quyền vượt root; không đổi riêng quyền reply                            | Dữ liệu + HTTP            |
| TC-10 | BR-10; UC-05F. Tạo quote/repost nguồn công khai rồi đổi quyền nguồn                                                                         | Phần nguồn nhúng bị ẩn ở danh sách/chi tiết; nội dung riêng của quote giữ theo quyền của nó                              | HTTP + trình duyệt        |
| TC-11 | BR-08; UC-05B.3a. Bài rỗng, 2.000/2.001 ký tự, 10/11 tệp và media giả                                                                       | Đúng biên được chấp nhận, quá biên bị từ chối; không có bài/tệp liên kết một phần                                        | Đơn vị + dữ liệu          |
| TC-12 | BR-09; UC-05E/F. Hai lượt thích/lưu/repost cùng cặp và hủy lặp                                                                              | Không nhân bản quan hệ, số đếm không tăng/giảm sai; dấu lưu không thông báo                                              | Tích hợp cạnh tranh       |
| TC-13 | BR-11; UC-05C.4a. Xóa parent có con, root chỉ còn tham chiếu gián tiếp, và xóa đồng thời có reply                                           | Gỡ nội dung, giữ cấu trúc cần thiết; không mất nguồn quyền/không có orphan                                               | Tích hợp dữ liệu          |
| TC-14 | BR-20; UC-05D. Gây lỗi sau ghi reply nhưng trước publish/count response                                                                     | Reply/counter được commit cùng nhau; không báo dữ liệu chắc chắn chưa ghi; đối soát đúng                                 | Dữ liệu + lỗi giả lập     |
| TC-15 | BR-12; UC-06A.3a. A/B cùng mở hội thoại và A tự nhắn                                                                                        | Một hội thoại, đúng hai participant; không tự nhắn                                                                       | Tích hợp cạnh tranh       |
| TC-16 | BR-13; UC-06A/B/C, UC-10. C đoán conversationId để đọc/gửi/upload/typing/read                                                               | Tất cả đường từ chối hoặc bỏ tín hiệu; không lộ nội dung/count của hội thoại                                             | HTTP + socket             |
| TC-17 | BR-14; UC-06B.4b. Text trắng, 0 ảnh; ảnh-only; 5/6 ảnh; 10 MiB/quá 1 byte; sai format                                                       | Từ chối rỗng/quá biên; nhận ảnh-only hợp lệ; kiểm metadata thật ở máy chủ                                                | Đơn vị + tích hợp tệp     |
| TC-18 | BR-15; UC-06B.5a/5b/6b/7a. Cùng mã gửi hai lần/đồng thời/mất phản hồi; thay body cùng mã; đổi hội thoại                                     | Một Message; cùng hội thoại trả bản cũ kể cả payload đổi; khác hội thoại xung đột; created=false không phát lại          | Dữ liệu + transport       |
| TC-19 | BR-16; UC-06C. Đọc khi tab ẩn/tải tin cũ, tin đến sát mốc đọc, hai request read đồng thời                                                   | Không tự mark-read khi ẩn; count theo mốc máy chủ, không đếm tin tự gửi; ghi nhận giới hạn cạnh tranh mốc đọc            | Dữ liệu + trình duyệt     |
| TC-20 | FR-07; UC-10.4a/5a. Ảnh sai chủ, chữ ký sai, metadata lỗi; cleanup cạnh tranh gửi                                                           | Không gắn trái quyền; không tạo tin một phần; ảnh đang dùng không bị dọn, ảnh đã reserve không được gắn                  | Tích hợp dữ liệu/tệp      |
| TC-21 | FR-06; UC-07.3a/5a/5c. Tự like; C đọc thông báo A; root đổi quyền; thông báo mới lúc mark-all                                               | Không tự thông báo, không truy cập trái chủ, preview được che; count nạp lại phản ánh thông báo mới                      | HTTP + socket             |
| TC-22 | FR-05/06; UC-06C reconnect. Ngắt socket, ghi tin mới rồi kết nối lại                                                                        | Tải HTTP khôi phục lịch sử và count; hợp nhất theo id, không giả định có event replay                                    | Transport + trình duyệt   |
| TC-23 | BR-19; UC-09.4a/5a/5b. Reset sai/hết mã, đúng mã, lỗi transaction và consume đồng thời                                                      | Không đổi khi sai; thành công đổi hash+consume+revoke cùng nhau, không tự đăng nhập                                      | Dữ liệu + HTTP            |
| TC-24 | NFR-04; UC-05A.4a. Trang bị lọc hết nhưng còn cursor; dữ liệu cùng timestamp; hội thoại updatedAt đổi                                       | Không coi trang rỗng có cursor là kết thúc; thứ tự có tie-break; ghi nhận danh sách sống, không hứa snapshot             | HTTP + dữ liệu            |
| TC-25 | NFR-05; UC-06B.7a. Commit rồi ngắt tiến trình trước publish/phản hồi                                                                        | Tin còn trong lịch sử; retry cùng key không tạo thêm; không chứng minh tín hiệu bền                                      | Lỗi giả lập tích hợp      |
| TC-26 | NFR-06, UC-03C. Đổi sáng/tối, chặn lưu trữ và bật giảm chuyển động                                                                          | Giao diện đổi màu trong phiên hiện tại và hạn chế hiệu ứng khi thiết bị yêu cầu                                          | Trình duyệt               |
| TC-27 | NFR-06; UC-05B/UC-06B. Tải ảnh giữa nhóm lỗi, gửi lỗi rồi thử lại khi bản nháp còn                                                          | Giữ văn bản và ảnh đã tải; retry hợp lệ, không xóa nhầm bản mới; không hứa phục hồi ảnh sau reload                       | Trình duyệt               |
| TC-28 | NFR-06. Dùng bàn phím trên form/menu/dialog/viewer, kiểm desktop/mobile                                                                     | Nhãn rõ, focus đúng, đóng trả focus; không mất nút tác vụ ở màn nhỏ                                                      | Trình duyệt + rà thủ công |
| TC-29 | NFR-07; UC-08.3a/UC-09.2a. Email không gửi được, thao tác bù cũng lỗi                                                                       | Không cấp quyền sai; trả trạng thái đúng, có dấu vết đối soát; không tuyên bố transaction bao SMTP                       | Tích hợp email thử        |
| TC-30 | NFR-08. Sao lưu dữ liệu thử và phục hồi sang môi trường mới                                                                                 | Có thể đăng nhập/đọc bài/lịch sử theo dữ liệu đã phục hồi; ghi thời gian và mất dữ liệu so RPO/RTO được chốt             | Vận hành thử              |

### 9.3. Điều kiện nghiệm thu đề xuất

Các ca kiểm quyền, định danh, tính duy nhất, transaction và bảo toàn chuỗi phải có kết quả thực thi trên môi trường phù hợp. Ca bỏ qua vì thiếu database/tài khoản tích hợp không được tính là đã đạt. Kết quả mô phỏng provider không thay kiểm chứng dịch vụ thật; kiểm đơn vị không thay thử khóa cạnh tranh trên cơ sở dữ liệu mục tiêu.

Trước phát hành cần chốt OQ ở chương 11, có kịch bản thử hiệu năng với ngưỡng rõ và có phục hồi dữ liệu thử. Mỗi bằng chứng ghi phiên bản đặc tả, môi trường, dữ liệu, thao tác, kết quả mong đợi/thực tế và lỗi còn mở. Báo cáo này chưa đưa ra tuyên bố hệ thống đã vượt các kiểm thử đó.

## 10. Ma trận truy vết và đánh giá thiết kế

### 10.1. Truy vết từ yêu cầu đến kiểm chứng

Tất cả hàng dưới là **thiết kế đã đặc tả, chờ triển khai và thực thi kiểm thử**. Ký hiệu lớp/operation là trách nhiệm thiết kế, không là bằng chứng đã có chương trình chạy được.

| Nguồn/yêu cầu                      | Use case và nhánh chính                  | Mô hình                                    | Trách nhiệm thiết kế                                              | Ca kiểm tra                       |
| ---------------------------------- | ---------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------- | --------------------------------- |
| SRC-02; FR-01; BR-01–BR-04, BR-19  | UC-01, UC-02, UC-08.2a/5/6a, UC-09.5a/b  | UC-D01, DOM-01, STM-01, PKG-01             | AuthService; VerificationRepository/SessionRepository             | TC-01–TC-05, TC-23, TC-29         |
| SRC-02; FR-02.1/02.2; BR-03/04/18  | UC-03A.4a/5a, UC-03B.2a/3a               | DOM-01, PKG-01, CMP-01                     | ProfileService.updateProfile/changePassword; MediaVerifier        | TC-06, TC-20                      |
| DES-01; FR-02.3; NFR-06            | UC-03C                                   | CMP-01, DEP-01; màn hình 8.4               | theme.tsx, ThemeToggle và syncTheme                               | TC-26, TC-28                      |
| SRC-02; FR-03; BR-05/17/20         | UC-04.4a/5a/6a                           | UC-D01, DOM-01, PKG-01                     | ProfileService.follow/unfollow; FollowRepository                  | TC-07, TC-21                      |
| SRC-02; FR-04.1; BR-06/07/10/11    | UC-05A.3a/b/4a/b                         | DOM-01, STM-02, DCL-02                     | PostAccessPolicy; PostService.readPage                            | TC-08–TC-10, TC-24                |
| SRC-02; FR-04.2; BR-08/18/20       | UC-05B.2a/3a/4a/5a                       | SEQ-02, DCL-02, CMP-01                     | PostService.create; PostRepository.createAtomic                   | TC-11, TC-14, TC-20, TC-27        |
| SRC-02; FR-04.3; BR-04/07/11/20    | UC-05C.2a/3a/4a/b                        | ACT-02, STM-02, DOM-01                     | PostRepository.deletePreservingThread/update                      | TC-09, TC-13                      |
| SRC-02; FR-04.4; BR-07/08/17/20    | UC-05D.2a/3a/4a                          | SEQ-02, DCL-02, DOM-01                     | PostAccessPolicy.resolveCreateContext; createAtomic               | TC-09, TC-13, TC-14               |
| SRC-02; FR-04.5/04.6; BR-09/10/17  | UC-05E.3a, UC-05F.2a/3a/4a               | DOM-01, STM-02; dữ liệu 7.2                | PostService.like/bookmark/repost; NotificationListener            | TC-10, TC-12, TC-21               |
| SRC-02; FR-05.1; BR-12/13          | UC-06A.2a/3a/4a                          | UC-D01, DOM-01, DCL-01                     | ConversationRepository.openDirect; MembershipPolicy.requireMember | TC-15, TC-16                      |
| SRC-02; FR-05.2; BR-13–BR-15/18/20 | UC-06B.4a/b/5a/b/6a/b/7a                 | ACT-01, SSD-01, SEQ-01, COM-01, DCL-01     | MessagingService.sendMessage; createOnce; RealtimePort            | TC-16–TC-18, TC-20, TC-25, TC-27  |
| SRC-02; FR-05.3; BR-13/16          | UC-06C đọc/đang nhập/reconnect           | DOM-01, CMP-01, DEP-01; hợp đồng 8.3       | ConversationRepository.markRead; MembershipPolicy; RealtimePort   | TC-16, TC-19, TC-22               |
| SRC-02; FR-06; BR-06/10/17/20      | UC-07.3a/5a/b/c                          | DOM-01, PKG-01; hợp đồng 8.3               | NotificationService.readPage/markRead; PostAccessPolicy           | TC-21, TC-22                      |
| SRC-02; FR-07; BR-14/18            | UC-10.2a/3a/4a/5a                        | ACT-01, SEQ-01/02, DCL-01/02               | MediaVerifier; adapter; reservation dữ liệu                       | TC-17, TC-20, TC-27               |
| DES-01; NFR-01/02/03               | Xuyên các UC có phiên/quyền/cạnh tranh   | STM-01, ACT-02, DCL-01/02; transaction 7.4 | DEC-01–DEC-05; unique/transaction/policy                          | TC-01–TC-21, TC-23                |
| ASM-05; NFR-04                     | UC-05A, UC-06A/C, UC-07                  | CMP-01, DEP-01; chỉ mục 7.5                | Phân trang, truy vấn theo lô; ngưỡng cần chốt                     | TC-24; phép đo tải chưa có ngưỡng |
| DES-01; NFR-05                     | UC-06B.7a, UC-06C reconnect              | SEQ-01, CMP-01, DEP-01                     | DEC-06; lịch sử bền, tín hiệu tạm                                 | TC-18, TC-22, TC-25               |
| DES-01; NFR-06/07                  | UC-03C/UC-10; toàn giao diện và tích hợp | PKG-01, CMP-01, DEP-01; mục 8.4            | DEC-02/05; giao diện phản hồi và adapter                          | TC-20, TC-26–TC-29                |
| ASM-05; NFR-08                     | Vận hành hệ thống đề xuất                | DEP-01; mục 9.3                            | Cấu hình/sao lưu/phục hồi; RPO/RTO cần chốt                       | TC-30                             |

### 10.2. Rà soát ngược từ thiết kế

Mọi entity của DOM-01/02 được giải thích bởi UC/BR ở chương 4; repository và adapter bổ sung được giải thích bởi DEC-04/05. Reservation kỹ thuật phục vụ BR-18 khi dọn ảnh, không tự trở thành FR kho tệp. Mỗi lời gọi nội bộ của SEQ-01/02 và COM-01 có operation tương ứng ở DCL-01/02. State của yêu cầu xác minh tương thích nhánh hết hạn/hết lượt/tiêu thụ của UC-08/09; state của bài tương thích xóa giữ cấu trúc của UC-05C.

Có thể đi xuyên một lát nghiệp vụ: FR-05.2 → UC-06B.6 → Message/AnhTin/ThamGia → ACT-01/SEQ-01 → ConversationRepository.createOnce → khóa duy nhất và transaction ở 7.2/7.4 → TC-18/20/25. Nếu đổi quy tắc gửi lại thành “cùng mã nhưng khác nội dung phải bị từ chối”, cần sửa BR-15, UC-06B.5a, SSD/SEQ, hợp đồng repository, lưu dấu vân tay dữ liệu và TC-18; chỉ sửa giao diện là không đủ.

### 10.3. Giới hạn và rủi ro thiết kế

| Vấn đề                                                      | Tác động                                                                                     | Cách xử lý trong phạm vi đề xuất                                         |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Các biểu mẫu dùng chung dữ liệu nhưng có thể kiểm khác nhau | Tên được nhận lúc đăng ký có thể không lưu được khi sửa                                      | Dùng chung chính sách tên 2–50 ký tự; kiểm cả đăng ký và sửa trong TC-06 |
| URL tệp phân phối thông thường                              | Người có URL có thể truy cập ngoài API bài/hội thoại                                         | Nêu ASM-04, OQ-03; nếu yêu cầu riêng tư tệp phải đổi thiết kế delivery   |
| Tín hiệu sau commit không bền                               | Có thể mất cập nhật, phát sinh thông báo phụ có thể thiếu                                    | Tải lại dữ liệu phục hồi tin; OQ-06 quyết định có cần outbox/retry       |
| Trạng thái tạm trong một tiến trình                         | Nhiều instance có thể không chia sẻ room/thu hồi/typing/cache                                | Giới hạn topology đầu; chỉ mở rộng sau thiết kế chia sẻ và kiểm chứng    |
| Mốc đọc theo thời gian máy chủ                              | Không chứng minh người dùng đã nhìn từng tin; request đồng thời có thể cần chính sách thứ tự | TC-19, OQ-07; không thêm biên nhận đối phương đã xem                     |
| Chưa xác định tải/retention/RPO/RTO                         | Chưa có cơ sở ước lượng dung lượng hoặc cam kết vận hành                                     | OQ-01/04/05; đo và chốt trước phát hành                                  |
| Không có chức năng kiểm duyệt/báo cáo/chặn                  | Chưa đáp ứng nhu cầu quản trị cộng đồng mở nếu phát sinh                                     | Giữ ngoài phạm vi; xem xét ở phiên bản sau bằng đặc tả riêng             |

## 11. Kết luận và các quyết định cần xác nhận

### 11.1. Kết quả phân tích và phương án đề xuất

Hệ thống MXH được xác định xoay quanh ba nhóm đối tượng chính: danh tính và quan hệ, bài viết có cấu trúc thảo luận, và hội thoại trực tiếp. Quyền xem không chỉ áp dụng cho bài đơn lẻ mà còn chi phối reply, phần trích dẫn và preview thông báo. Thiết kế ưu tiên tính duy nhất, transaction và kiểm quyền tại máy chủ; cập nhật trực tiếp được dùng để cải thiện trải nghiệm trong khi dữ liệu đã lưu là căn cứ phục hồi.

Các mô hình cung cấp cơ sở phân công triển khai theo phân hệ, xây dựng hợp đồng giao tiếp và chuẩn bị kiểm thử. Bước tiếp theo sau khi duyệt đặc tả là thống nhất chính sách còn mở, chi tiết hóa hợp đồng vật lý và triển khai theo từng lát yêu cầu–use case–thiết kế–kiểm thử.

### 11.2. Danh sách quyết định còn mở

| Mã    | Nội dung cần xác nhận                                                                                          | Người quyết định/ảnh hưởng                                               |
| ----- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| OQ-01 | Tải người dùng, khối lượng dữ liệu, thao tác đo và ngưỡng p95/p99                                              | Chủ đề tài + vận hành; NFR-04, chỉ mục, sizing và kế hoạch hiệu năng     |
| OQ-02 | Có chấp nhận tên hiển thị 2–50 ký tự thống nhất không; có cần đổi email/username ngoài phạm vi đầu không?      | Chủ đề tài; form, validation, dữ liệu và kiểm thử hồ sơ                  |
| OQ-03 | Tệp của bài/hội thoại có cần URL bảo vệ/hết hạn? Giới hạn ảnh hồ sơ, video/âm thanh?                           | Chủ đề tài; ASM-04, MediaPort, chi phí và privacy                        |
| OQ-04 | Giữ tombstone, phiên, OTP, thông báo và tệp chưa dùng trong bao lâu; cách xử lý tài khoản chờ khi gửi mail lỗi | Chủ đề tài + vận hành; vòng đời, cleanup và dữ liệu                      |
| OQ-05 | Môi trường, ngân sách, mục tiêu sẵn sàng, RPO/RTO, thiết bị/trình duyệt hỗ trợ                                 | Chủ đề tài + vận hành; DEP-01, TC-26/28/30                               |
| OQ-06 | Thông báo tương tác có bắt buộc không mất/không trùng khi lỗi và cạnh tranh không?                             | Chủ đề tài; DEC-06, unique notification, outbox/retry và nghiệm thu      |
| OQ-07 | Chấp nhận mốc đọc theo giờ xử lý hay cần mốc đơn điệu/đến một Message cụ thể?                                  | Chủ đề tài; BR-16, UC-06C, kiểu dữ liệu và TC-19                         |
| OQ-08 | Có rubric, mẫu bìa, số trang hoặc định dạng nộp cụ thể không?                                                  | Người học/giảng viên; đóng gói báo cáo, không tự suy ra quy định môn học |

Các điểm mở không cản việc phân tích những phần độc lập. Chúng phải được chốt trước khi dùng thiết kế liên quan làm cam kết nghiệm thu hoặc phát hành.

### 11.3. Danh mục nguồn mô hình

Báo cáo dùng UML với nguồn PlantUML chỉnh sửa được; ảnh SVG phục vụ đọc/in. Mỗi hình có tên, mục tiêu, mức mô hình và liên kết nguồn tại vị trí sử dụng. Tổng cộng có 16 sơ đồ: UC-D01, DOM-01/02, ACT-01/02, STM-01/02, SSD-01, SEQ-01/02, COM-01, PKG-01, CMP-01, DCL-01/02 và DEP-01; danh mục thực tế cần được kiểm tra theo [hồ sơ biên soạn và kiểm chứng](analysis-design/README.md).
