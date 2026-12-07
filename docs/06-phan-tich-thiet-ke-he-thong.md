# PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG MXH

> **Phạm vi tài liệu:** Tài liệu phân tích bài toán, yêu cầu, quy tắc nghiệp vụ và mô hình giải pháp cho hệ thống MXH trước khi lựa chọn công nghệ và triển khai. Phạm vi nghiệp vụ gồm tài khoản cá nhân, hồ sơ thành viên, bài viết, tin nhắn trực tiếp và thông báo.

## 1. Yêu cầu của hệ thống

### 1.1. Bài toán và mục tiêu

Người dùng cần một không gian trực tuyến để chia sẻ nội dung, duy trì quan hệ theo dõi và trao đổi riêng tư. Hệ thống MXH được thiết kế nhằm cho phép người dùng tạo danh tính cá nhân, khám phá bài viết và thành viên, quản lý tương tác, trao đổi tin nhắn trực tiếp, đồng thời nhận thông báo về hoạt động liên quan. Phạm vi báo cáo tập trung vào nghiệp vụ người dùng; không bao gồm quản trị nội dung hoặc vận hành nội bộ của nhà cung cấp.

### 1.2. Yêu cầu chức năng

| Mã | Yêu cầu chức năng |
|---|---|---|
| FR-01 | Khách xem nội dung công khai, đăng ký bằng email, xác minh địa chỉ email, đăng nhập/đăng xuất và khôi phục mật khẩu. |
| FR-02 | Thành viên xem/cập nhật hồ sơ cá nhân, đổi mật khẩu, đăng xuất và có thể kết thúc các phiên khác khi đổi mật khẩu. |
| FR-03 | Tìm kiếm thành viên, xem hồ sơ công khai và danh sách người theo dõi/đang theo dõi; theo dõi hoặc hủy theo dõi thành viên khác. |
| FR-04 | Xem bảng tin, khám phá/tìm kiếm bài viết; tạo, sửa, xóa bài; trả lời, chia sẻ lại, trích dẫn, thích và lưu bài. |
| FR-05 | Tạo/mở hội thoại trực tiếp, xem lịch sử, gửi tin nhắn văn bản hoặc kèm ảnh, đánh dấu đã đọc và nhận cập nhật tin nhắn/trạng thái đang nhập. |
| FR-06 | Xem danh sách và số thông báo chưa đọc; đánh dấu một hoặc tất cả thông báo đã đọc. |
| FR-07 | Đính kèm ảnh đại diện, ảnh bìa; bài viết hỗ trợ ảnh, video, âm thanh và tin nhắn hỗ trợ ảnh. Hệ thống xác minh quyền sử dụng tệp trước khi lưu liên kết. |

### 1.3. Quy tắc nghiệp vụ

- Địa chỉ email và tên người dùng là thông tin định danh duy nhất; thành viên cần xác minh email trước khi đăng nhập và sử dụng đầy đủ chức năng tài khoản.
- Thành viên chỉ được cập nhật hồ sơ và mật khẩu của chính mình. Mật khẩu mới phải đáp ứng chính sách bảo mật của hệ thống.
- Thành viên không thể tự theo dõi chính mình. Mỗi cặp người theo dõi/người được theo dõi chỉ có một quan hệ đang hiệu lực.
- Bài viết có một trong ba phạm vi hiển thị: công khai, chỉ người theo dõi hoặc riêng tư. Chỉ tác giả được sửa/xóa bài của mình; câu trả lời kế thừa phạm vi hiển thị của bài gốc và quyền xem phải được kiểm tra trước khi trả nội dung.
- Mỗi lượt thích, lưu bài và quan hệ theo dõi giữa một cặp thành viên chỉ được ghi nhận một lần. Câu trả lời liên kết với bài cha và chuỗi thảo luận gốc để duy trì mạch hội thoại.
- Hội thoại trong phạm vi hệ thống là hội thoại trực tiếp giữa hai thành viên. Chỉ thành viên của hội thoại được xem lịch sử hoặc gửi tin.
- Tin nhắn phải có nội dung văn bản hoặc ít nhất một ảnh; gửi lại cùng một yêu cầu do mất phản hồi không được tạo tin trùng.
- Thông báo được gửi tới thành viên chịu tác động; hệ thống không tạo thông báo cho hành động tự thực hiện trên nội dung của chính mình.
- Tệp đính kèm chỉ được liên kết khi người gửi sở hữu hoặc được phép sử dụng tài nguyên đó.

### 1.4. Yêu cầu phi chức năng và giới hạn phạm vi

- **Bảo mật và riêng tư:** thông tin xác thực phải được bảo vệ; các thao tác thay đổi dữ liệu phải gắn với danh tính đã xác thực và kiểm tra quyền sở hữu.
- **Toàn vẹn:** các quan hệ theo dõi, thích bài, lưu bài, người tham gia hội thoại và trạng thái đã đọc cần nhất quán khi có thao tác đồng thời. Xóa bài không được làm đứt chuỗi thảo luận còn câu trả lời.
- **Hiệu năng:** bảng tin, lịch sử hội thoại và danh sách người dùng phải hỗ trợ phân trang để tránh tải toàn bộ dữ liệu cùng lúc.
- **Dễ sử dụng:** trạng thái đang tải, thành công và lỗi cần được thể hiện rõ; người dùng có thể tiếp tục hoặc thử lại thao tác khi kết nối gián đoạn.
- **Tích hợp:** hệ thống cần dịch vụ gửi email xác minh/khôi phục mật khẩu và dịch vụ lưu trữ tệp đính kèm.
- **Ngoài phạm vi:** quản trị viên và phân quyền theo vai trò, hội thoại nhóm, quảng cáo, kiểm duyệt nội dung và các công cụ vận hành nội bộ.

## 2. Sơ đồ phân cấp chức năng

```mermaid
flowchart TD
    SYS[Hệ thống mạng xã hội MXH]
    SYS --> AUTH[Xác thực và phiên]
    SYS --> ACCOUNT[Quản lý tài khoản cá nhân]
    SYS --> PEOPLE[Người dùng và quan hệ theo dõi]
    SYS --> POSTS[Bài viết và tương tác]
    SYS --> MSG[Tin nhắn trực tiếp]
    SYS --> NOTIF[Thông báo]
    SYS --> MEDIA[Tệp đính kèm]
    AUTH --> A1[Đăng ký / xác minh mã email]
    AUTH --> A2[Đăng nhập / đăng xuất]
    AUTH --> A3[Duy trì và kết thúc phiên]
    AUTH --> A4[Quên / đặt lại mật khẩu]
    ACCOUNT --> AC1[Xem / sửa hồ sơ]
    ACCOUNT --> AC2[Đổi mật khẩu / thu hồi phiên]
    PEOPLE --> P1[Tìm kiếm / xem hồ sơ]
    PEOPLE --> P2[Xem người theo dõi / đang theo dõi]
    PEOPLE --> P3[Theo dõi / hủy theo dõi]
    POSTS --> PO1[Bảng tin / khám phá / tìm kiếm]
    POSTS --> PO2[Tạo / sửa / xóa bài và trả lời]
    POSTS --> PO3[Chia sẻ lại / trích dẫn / thích / lưu]
    MSG --> M1[Tạo hội thoại trực tiếp]
    MSG --> M2[Đọc / gửi tin nhắn và ảnh]
    MSG --> M3[Đánh dấu đã đọc / trạng thái đang nhập]
    NOTIF --> N1[Danh sách / số chưa đọc]
    NOTIF --> N2[Đánh dấu đã đọc]
    MEDIA --> ME1[Kiểm tra quyền sử dụng tệp]
    MEDIA --> ME2[Lưu trữ và quản lý tệp đính kèm]
```

## 3. Biểu đồ ca sử dụng (Use Case)

### 3.1. Danh sách tác nhân

| Tác nhân             | Mô tả                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Khách                | Người chưa có phiên đăng nhập; có thể xem nội dung công khai và sử dụng các chức năng đăng ký, đăng nhập, xác minh email, khôi phục mật khẩu. |
| Thành viên           | Người đã đăng nhập; sử dụng các chức năng cá nhân và tương tác với nội dung theo quyền.                                                       |
| Thành viên liên quan | Thành viên được theo dõi, tác giả nội dung, người đối thoại hoặc người nhận thông báo.                                                        |
| Dịch vụ email        | Gửi mã xác minh hoặc khôi phục mật khẩu tới địa chỉ email của người dùng.                                                                     |
| Dịch vụ lưu trữ tệp  | Lưu tệp đính kèm và trả thông tin tham chiếu để hệ thống gắn vào hồ sơ, bài viết hoặc tin nhắn.                                               |

Quản trị tài khoản và kiểm duyệt nội dung nằm ngoài phạm vi thiết kế này.

### 3.2. Biểu đồ Use Case tổng quát

```mermaid
flowchart LR
    Guest[Khách]
    Member[Thành viên]
    Other[Thành viên khác]
    Mail[Dịch vụ email]
    Storage[Dịch vụ lưu trữ tệp]
    subgraph MXH[Hệ thống MXH]
      UC1((Đăng ký / xác minh email))
      UC2((Đăng nhập / đăng xuất / duy trì phiên))
      UC3((Khôi phục mật khẩu))
      UC4((Xem / sửa hồ sơ, đổi mật khẩu))
      UC5((Tìm thành viên / theo dõi))
      UC6((Xem bảng tin / khám phá / tìm kiếm))
      UC7((Tạo và quản lý bài viết))
      UC8((Tương tác với bài viết))
      UC9((Nhắn tin trực tiếp))
      UC10((Quản lý thông báo))
      UC11((Lưu trữ tệp đính kèm))
    end
    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC6
    Member --> UC2
    Member --> UC4
    Member --> UC5
    Member --> UC6
    Member --> UC7
    Member --> UC8
    Member --> UC9
    Member --> UC10
    Member --> UC11
    Other --> UC5
    Other --> UC8
    Other --> UC9
    UC1 -. gửi mã .-> Mail
    UC3 -. gửi mã .-> Mail
    UC11 --> Storage
```

### 3.3. Đặc tả Use Case

#### UC-01 — Đăng nhập

- **Tác nhân:** Khách. **Tiền điều kiện:** tài khoản tồn tại, đang hoạt động và email đã xác minh.
- **Luồng chính:** khách nhập email và mật khẩu → hệ thống kiểm tra thông tin, trạng thái tài khoản và xác minh email → tạo phiên đăng nhập → chuyển người dùng tới trang được yêu cầu hoặc bảng tin.
- **Ngoại lệ:** thông tin sai, tài khoản bị khóa hoặc email chưa xác minh thì không tạo phiên; hệ thống thông báo lỗi và giới hạn các lần thử liên tiếp.

#### UC-02 — Đăng xuất

- **Tác nhân:** Thành viên. **Tiền điều kiện:** thành viên đang đăng nhập.
- **Luồng chính:** thành viên chọn đăng xuất → hệ thống kết thúc phiên hiện tại và các kết nối thời gian thực thuộc phiên đó → giao diện xóa trạng thái đăng nhập → chuyển về màn hình đăng nhập.
- **Ngoại lệ:** nếu không thể xác nhận thao tác do mất kết nối, hệ thống thông báo trạng thái chưa rõ và cho phép thử lại.

#### UC-03 — Quản lý tài khoản cá nhân

- **Tác nhân:** Thành viên. **Tiền điều kiện:** thành viên đã đăng nhập.
- **Luồng chính:** thành viên mở trang cài đặt → xem hồ sơ hiện tại → sửa tên hiển thị, tiểu sử, ảnh đại diện hoặc ảnh bìa → hệ thống xác minh dữ liệu và quyền sử dụng ảnh → lưu hồ sơ mới. Thành viên có thể đổi mật khẩu bằng cách nhập mật khẩu hiện tại và mật khẩu mới, đồng thời chọn có kết thúc các phiên đăng nhập khác hay không.
- **Ngoại lệ:** dữ liệu không hợp lệ, ảnh không thuộc quyền sử dụng hoặc mật khẩu hiện tại sai thì hệ thống từ chối thay đổi và nêu nguyên nhân.

#### UC-04 — Tìm và theo dõi người dùng

- **Tác nhân:** Khách (xem hồ sơ công khai) hoặc Thành viên (tìm kiếm, theo dõi/hủy theo dõi).
- **Luồng chính:** người dùng tìm kiếm hoặc mở hồ sơ → hệ thống hiển thị thông tin công khai và số lượng người theo dõi/đang theo dõi → thành viên chọn theo dõi hoặc hủy theo dõi → hệ thống kiểm tra điều kiện và cập nhật quan hệ → người được theo dõi nhận thông báo khi phù hợp.
- **Ngoại lệ:** không thể theo dõi chính mình; hồ sơ không tồn tại hoặc thao tác không phù hợp với trạng thái quan hệ thì hệ thống thông báo và giữ nguyên dữ liệu.

#### UC-05 — Quản lý bài viết

- **Tác nhân:** Thành viên; người xem có thể là Khách hoặc Thành viên tùy phạm vi hiển thị.
- **Luồng chính:** thành viên soạn nội dung, chọn phạm vi hiển thị và tệp đính kèm → hệ thống kiểm tra dữ liệu, lưu bài viết → bài xuất hiện trong các màn hình phù hợp. Tác giả có thể sửa/xóa bài của mình; thành viên khác có thể trả lời, chia sẻ lại, trích dẫn, thích hoặc lưu bài.
- **Ngoại lệ:** nội dung không hợp lệ, bài không tồn tại hoặc người dùng không có quyền sửa/xóa thì thao tác bị từ chối; bài chỉ dành cho người theo dõi/riêng tư không hiển thị với người không đủ quyền. Khi xóa bài có bài trả lời, hệ thống giữ liên kết hội thoại cần thiết.

#### UC-06 — Gửi và nhận tin nhắn

- **Tác nhân:** Thành viên và người đối thoại. **Tiền điều kiện:** người dùng thuộc hội thoại trực tiếp.
- **Luồng chính:** thành viên mở hoặc bắt đầu hội thoại với một người khác → hệ thống hiển thị lịch sử → thành viên nhập nội dung và/hoặc đính kèm tối đa năm ảnh → hệ thống kiểm tra quyền tham gia, lưu tin nhắn và thông báo tức thời cho hai bên. Người nhận mở hội thoại để đánh dấu tin đã đọc.
- **Ngoại lệ:** tin không có nội dung, vượt giới hạn hoặc người gửi không thuộc hội thoại thì không được lưu; khi gửi lại cùng một yêu cầu do lỗi mạng, hệ thống không tạo tin trùng.

#### UC-07 — Quản lý thông báo

- **Tác nhân:** Thành viên.
- **Luồng chính:** thành viên mở trung tâm thông báo → xem danh sách và số chưa đọc → chọn một thông báo hoặc chọn đánh dấu tất cả đã đọc → hệ thống cập nhật trạng thái và giao diện phản ánh kết quả.
- **Nguồn phát sinh:** có thành viên mới theo dõi hoặc tương tác với bài viết của người nhận. Thông báo được lưu để người dùng có thể xem lại khi quay lại hệ thống.

#### UC-08 — Đăng ký và xác minh email

- **Tác nhân:** Khách. **Tiền điều kiện:** email và tên người dùng chưa được sử dụng.
- **Luồng chính:** khách điền địa chỉ email, tên hiển thị, tên người dùng và mật khẩu → hệ thống kiểm tra tính hợp lệ và tạo tài khoản chờ xác minh → dịch vụ email gửi mã xác minh → khách nhập mã → hệ thống xác minh email, kích hoạt tài khoản và mở phiên đăng nhập.
- **Ngoại lệ:** email/tên người dùng đã được sử dụng, mã sai/hết hạn hoặc vượt giới hạn thử lại thì hệ thống thông báo lỗi; khách có thể yêu cầu gửi mã mới.

#### UC-09 — Khôi phục mật khẩu

- **Tác nhân:** Khách. **Tiền điều kiện:** có quyền truy cập email đăng ký.
- **Luồng chính:** khách nhập email đăng ký → hệ thống gửi mã khôi phục qua email → khách nhập mã và mật khẩu mới → hệ thống kiểm tra mã, chính sách mật khẩu và cập nhật thông tin xác thực.
- **Ngoại lệ:** phản hồi không tiết lộ email có đăng ký hay không; mã sai/hết hạn hoặc mật khẩu không đạt yêu cầu thì không đổi mật khẩu.

## 4. Biểu đồ lớp

Biểu đồ lớp mô tả các khái niệm nghiệp vụ và quan hệ dữ liệu cần có trong thiết kế.

```mermaid
classDiagram
    class User["Thành viên"] {
      +String maThanhVien
      +String diaChiEmail
      +String tenNguoiDung
      +String tenHienThi
      +String thongTinXacThucDaBam
      +String tieuSu
      +String anhDaiDien
      +String anhBia
      +Boolean dangHoatDong
      +Boolean daXacMinhEmail
    }
    class Session["Phiên đăng nhập"] {
      +String maPhien
      +String maThanhVien
      +Boolean daThuHoi
      +DateTime hetHanLuc
    }
    class OtpVerification["Yêu cầu xác minh"] {
      +String maYeuCau
      +String diaChiEmail
      +String maXacMinhDaBam
      +String mucDich
      +Int soLanThu
      +DateTime hetHanLuc
    }
    class Follow["Quan hệ theo dõi"] {
      +String maNguoiTheoDoi
      +String maNguoiDuocTheoDoi
      +DateTime batDauLuc
    }
    class Post["Bài viết"] {
      +String maBaiViet
      +String maTacGia
      +String noiDung
      +String phamViHienThi
      +String maBaiCha
      +String maChuoiGoc
      +Boolean daXoa
      +Int soLuotThich
      +Int soCauTraLoi
    }
    class PostMedia["Tệp đính kèm bài viết"] {
      +String maTep
      +String maBaiViet
      +String thamChieuLuuTru
      +String diaChiTep
      +String loaiTep
    }
    class PostLike["Lượt thích"] {
      +String maThanhVien
      +String maBaiViet
      +DateTime taoLuc
    }
    class PostBookmark["Bài viết đã lưu"] {
      +String maThanhVien
      +String maBaiViet
      +DateTime taoLuc
    }
    class Notification["Thông báo"] {
      +String maThongBao
      +String maNguoiNhan
      +String maNguoiThucHien
      +String loaiThongBao
      +Boolean daDoc
    }
    class Conversation["Cuộc trò chuyện trực tiếp"] {
      +String maCuocTroChuyen
      +DateTime taoLuc
    }
    class ConversationParticipant["Người tham gia"] {
      +String maCuocTroChuyen
      +String maThanhVien
      +DateTime docDenLuc
    }
    class Message["Tin nhắn"] {
      +String maTinNhan
      +String maCuocTroChuyen
      +String maNguoiGui
      +String maYeuCauGui
      +String loaiTinNhan
      +String noiDung
      +DateTime xoaLuc
    }
    class MessageMedia["Ảnh tin nhắn"] {
      +String maAnh
      +String maTinNhan
      +String thamChieuLuuTru
      +String diaChiAnh
      +Int thuTu
    }
    User "1" --> "0..*" Session : có phiên đăng nhập
    User "1" --> "0..*" OtpVerification : yêu cầu xác minh
    User "1" --> "0..*" Follow : là người theo dõi
    User "1" --> "0..*" Follow : được theo dõi
    User "1" --> "0..*" Post : tác giả
    Post "1" --> "0..*" PostMedia : có tệp đính kèm
    User "1" --> "0..*" PostLike : thích
    Post "1" --> "0..*" PostLike : được thích
    User "1" --> "0..*" PostBookmark : lưu
    Post "1" --> "0..*" PostBookmark : được lưu
    Post "0..1" --> "0..*" Post : bài cha / câu trả lời
    Post "0..1" --> "0..*" Post : bài gốc / chuỗi thảo luận
    Post "0..1" --> "0..*" Post : bài gốc được chia sẻ lại
    Post "0..1" --> "0..*" Post : bài được trích dẫn
    User "1" --> "0..*" Notification : người nhận
    User "1" --> "0..*" Notification : người thực hiện
    Post "0..1" --> "0..*" Notification : liên quan
    Conversation "1" --> "2" ConversationParticipant : gồm hai thành viên
    User "1" --> "0..*" ConversationParticipant : tham gia
    Conversation "1" --> "0..*" Message : chứa
    User "1" --> "0..*" Message : gửi
    Message "1" --> "0..*" MessageMedia : có ảnh đính kèm
```

## 5. Biểu đồ hoạt động

### 5.1. Đăng nhập

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Nhập email và mật khẩu]
    B --> C[Hệ thống tiếp nhận yêu cầu đăng nhập]
    C --> D{Thông tin hợp lệ, tài khoản hoạt động và email đã xác minh?}
    D -- Không --> E[Thông báo lỗi và giới hạn số lần thử]
    E --> Z([Kết thúc])
    D -- Có --> F[Khởi tạo phiên đăng nhập]
    F --> G[Thông báo đăng nhập thành công]
    G --> H[Hiển thị chức năng dành cho thành viên]
    H --> I[Điều hướng tới trang đích]
    I --> Z
```

### 5.2. Đăng xuất

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Thành viên chọn Đăng xuất]
    B --> C[Hệ thống tiếp nhận yêu cầu kết thúc phiên]
    C --> D{Yêu cầu đăng xuất thành công?}
    D -- Không --> E[Hiển thị lỗi và giữ trạng thái hiện tại để thử lại]
    E --> Z([Kết thúc])
    D -- Có --> F[Kết thúc phiên đăng nhập]
    F --> G[Ngắt các kết nối trực tiếp thuộc phiên]
    G --> H[Xóa trạng thái đăng nhập trên giao diện]
    H --> I[Trở về màn hình đăng nhập]
    I --> Z
```

### 5.3. Quản lý tài khoản cá nhân

```mermaid
flowchart TD
    A([Bắt đầu]) --> B{Chọn thao tác}
    B -- Hồ sơ --> C[Tải hồ sơ hiện tại]
    C --> D[Chỉnh tên, tiểu sử hoặc chọn ảnh]
    D --> E{Có ảnh mới?}
    E -- Có --> F[Đưa ảnh tới dịch vụ lưu trữ và xác nhận quyền sử dụng]
    E -- Không --> G[Gửi thông tin hồ sơ để lưu]
    F --> G
    G --> H{Dữ liệu và quyền sử dụng ảnh hợp lệ?}
    H -- Không --> I[Hiển thị lỗi]
    H -- Có --> J[Lưu hồ sơ, dọn ảnh cũ nếu phù hợp]
    B -- Mật khẩu --> K[Nhập mật khẩu cũ và mới]
    K --> L[Gửi yêu cầu đổi mật khẩu]
    L --> M{Mật khẩu cũ hợp lệ?}
    M -- Không --> I
    M -- Có --> N[Đổi mật khẩu và kết thúc phiên khác theo lựa chọn]
    I --> Z([Kết thúc])
    J --> Z
    N --> Z
```

### 5.4. Quản lý người dùng và quan hệ theo dõi

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Tìm kiếm hoặc mở hồ sơ người dùng]
    B --> C[Hệ thống trả hồ sơ công khai và trạng thái theo dõi]
    C --> D{Đã đăng nhập?}
    D -- Không --> E[Chỉ xem nội dung công khai]
    D -- Có --> F{Chọn theo dõi hay hủy theo dõi?}
    F -- Theo dõi --> G[Gửi yêu cầu theo dõi]
    F -- Hủy --> H[Gửi yêu cầu hủy theo dõi]
    G --> I{Đủ điều kiện và quan hệ hợp lệ?}
    H --> I
    I -- Không --> J[Hiển thị lỗi nghiệp vụ]
    I -- Có --> K[Cập nhật quan hệ; gửi thông báo phù hợp]
    E --> Z([Kết thúc])
    J --> Z
    K --> Z
```

### 5.5. Quản lý bài viết

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Chọn bảng tin, khám phá, tìm kiếm hoặc hồ sơ]
    B --> C[Tải danh sách theo trang và kiểm tra quyền xem]
    C --> D{Tạo hay tương tác?}
    D -- Tạo --> E[Soạn nội dung, chọn phạm vi hiển thị và tệp đính kèm]
    E --> F{Có tệp mới?}
    F -- Có --> G[Lưu tệp qua dịch vụ lưu trữ]
    F -- Không --> H[Gửi nội dung để tạo bài viết]
    G --> H
    H --> I[Lưu bài viết và thông tin tệp đính kèm]
    D -- Sửa / xóa --> J[Kiểm tra chủ sở hữu và trạng thái bài]
    J --> K[Yêu cầu sửa hoặc xóa bài viết]
    D -- Tương tác --> L[Chọn thích, chia sẻ, lưu hoặc trả lời]
    L --> M[Cập nhật quan hệ và dữ liệu liên quan]
    I --> N[Hiển thị bài viết đã tạo]
    K --> N
    M --> N
    N --> Z([Kết thúc])
```

### 5.6. Quản lý tin nhắn trực tiếp

```mermaid
flowchart TD
    A([Bắt đầu]) --> B[Mở danh sách hoặc bắt đầu hội thoại]
    B --> C[Tìm hoặc tạo hội thoại trực tiếp]
    C --> D[Tải lịch sử tin nhắn theo trang]
    D --> E[Đánh dấu hội thoại đã đọc]
    E --> F{Soạn tin nhắn?}
    F -- Không --> G[Nhận tin nhắn / trạng thái đang nhập nếu có]
    F -- Có --> H[Nhập nội dung và/hoặc chọn tối đa 5 ảnh]
    H --> I{Có ảnh?}
    I -- Có --> J[Lưu ảnh qua dịch vụ lưu trữ tệp và nhận thông tin tham chiếu]
    I -- Không --> K[Gửi yêu cầu tạo tin nhắn]
    J --> K
    K --> L{Người gửi thuộc hội thoại, nội dung và ảnh hợp lệ?}
    L -- Không --> M[Hiển thị lỗi, giữ bản nháp để thử lại]
    L -- Có --> N[Lưu tin nhắn, ngăn tạo trùng khi gửi lại]
    N --> O[Thông báo tin mới và số chưa đọc cho các bên]
    G --> Z([Kết thúc])
    M --> Z
    O --> Z
```

## 6. Biểu đồ tuần tự

### 6.1. Đăng nhập

```mermaid
sequenceDiagram
    actor U as Khách
    participant UI as Giao diện đăng nhập
    participant SYS as Hệ thống MXH
    participant AUTH as Dịch vụ xác thực
    participant DB as Kho dữ liệu
    U->>UI: Nhập email và mật khẩu
    UI->>SYS: Gửi thông tin đăng nhập
    SYS->>AUTH: Xác thực danh tính
    AUTH->>DB: Tìm tài khoản và trạng thái xác minh
    DB-->>AUTH: Thông tin tài khoản
    AUTH->>AUTH: Đối chiếu mật khẩu và trạng thái
    alt Tài khoản hợp lệ
      AUTH->>DB: Tạo phiên đăng nhập
      AUTH-->>SYS: Kết quả xác thực thành công
      SYS-->>UI: Hồ sơ phiên đăng nhập
      UI-->>U: Mở trang dành cho thành viên
    else Sai thông tin / chưa xác minh / bị khóa
      AUTH-->>SYS: Từ chối xác thực
      SYS-->>UI: Thông báo lỗi phù hợp
      UI-->>U: Hiển thị hướng xử lý
    end
```

### 6.2. Đăng xuất

```mermaid
sequenceDiagram
    actor U as Thành viên
    participant UI as Giao diện thành viên
    participant AUTH as Dịch vụ xác thực
    participant DB as Kho dữ liệu
    participant RT as Dịch vụ thời gian thực
    U->>UI: Chọn Đăng xuất
    UI->>AUTH: Yêu cầu kết thúc phiên hiện tại
    AUTH->>DB: Vô hiệu hóa phiên
    AUTH->>RT: Ngắt các kết nối thuộc phiên
    RT-->>AUTH: Xác nhận ngắt kết nối
    AUTH-->>UI: Xác nhận đăng xuất
    UI->>UI: Xóa trạng thái xác thực
    UI-->>U: Trở về màn hình đăng nhập
```

### 6.3. Quản lý tài khoản cá nhân

```mermaid
sequenceDiagram
    actor U as Thành viên
    participant UI as Giao diện cài đặt
    participant Profile as Dịch vụ hồ sơ
    participant Media as Dịch vụ lưu trữ tệp
    participant AUTH as Dịch vụ xác thực
    participant DB as Kho dữ liệu
    U->>UI: Sửa hồ sơ và chọn ảnh (nếu có)
    opt Có ảnh mới
      UI->>Media: Gửi ảnh mới
      Media-->>UI: Thông tin tham chiếu ảnh
    end
    UI->>Profile: Gửi thông tin cập nhật
    Profile->>Profile: Kiểm tra dữ liệu và quyền sử dụng ảnh
    Profile->>DB: Lưu thay đổi hồ sơ
    Profile->>Media: Dọn ảnh cũ nếu cần
    Profile->>DB: Đọc hồ sơ sau cập nhật
    Profile-->>UI: Hồ sơ mới
    UI-->>U: Hiển thị kết quả
    opt Đổi mật khẩu
      U->>UI: Nhập mật khẩu cũ/mới và chọn kết thúc phiên khác hay không
      UI->>AUTH: Yêu cầu đổi mật khẩu
      AUTH->>DB: Kiểm tra mật khẩu cũ, lưu mật khẩu mới
      AUTH->>DB: Kết thúc phiên khác theo lựa chọn
      AUTH-->>UI: Kết quả đổi mật khẩu
    end
```

### 6.4. Tìm và theo dõi người dùng

```mermaid
sequenceDiagram
    actor U as Thành viên
    participant UI as Giao diện khám phá thành viên
    participant People as Dịch vụ người dùng
    participant DB as Kho dữ liệu
    participant Notice as Dịch vụ thông báo
    actor T as Thành viên được theo dõi
    U->>UI: Tìm kiếm hoặc mở hồ sơ
    UI->>People: Yêu cầu tìm kiếm hoặc xem hồ sơ
    People->>DB: Tìm tài khoản và quan hệ theo dõi
    DB-->>People: Kết quả tìm kiếm / hồ sơ
    People-->>UI: Thông tin công khai và trạng thái theo dõi
    U->>UI: Chọn theo dõi
    UI->>People: Yêu cầu theo dõi thành viên
    People->>DB: Kiểm tra điều kiện và lưu quan hệ
    People->>Notice: Tạo thông báo theo dõi phù hợp
    Notice-->>T: Hiển thị thông báo
    People-->>UI: Xác nhận thay đổi quan hệ
    UI-->>U: Cập nhật trạng thái theo dõi và số lượng thành viên
```

### 6.5. Quản lý bài viết

```mermaid
sequenceDiagram
    actor U as Thành viên
    participant UI as Giao diện bài viết
    participant Media as Dịch vụ lưu trữ tệp
    participant Posts as Dịch vụ bài viết
    participant DB as Kho dữ liệu
    participant Notice as Dịch vụ thông báo
    actor R as Người theo dõi / tác giả liên quan
    U->>UI: Soạn bài, chọn phạm vi hiển thị và tệp đính kèm
    opt Có tệp mới
      UI->>Media: Gửi tệp cần lưu
      Media-->>UI: Thông tin tham chiếu tệp
    end
    UI->>Posts: Gửi yêu cầu tạo hoặc cập nhật bài
    Posts->>Posts: Kiểm tra dữ liệu, quyền và phạm vi hiển thị
    Posts->>DB: Lưu bài viết và tệp đính kèm liên quan
    Posts->>Notice: Thông báo người liên quan nếu phù hợp
    Notice-->>R: Thông báo hoạt động mới
    Posts-->>UI: Kết quả bài viết
    UI-->>U: Cập nhật bảng tin/chuỗi thảo luận
    opt Thích / chia sẻ lại / trả lời / trích dẫn
      UI->>Posts: Gửi yêu cầu tương tác
      Posts->>DB: Kiểm tra quyền và lưu quan hệ tương tác
      Posts->>Notice: Tạo thông báo khi có người nhận
    end
```

### 6.6. Gửi tin nhắn

```mermaid
sequenceDiagram
    actor A as Người gửi
    participant UI as Giao diện hội thoại
    participant Chat as Dịch vụ tin nhắn
    participant DB as Kho dữ liệu
    participant Media as Dịch vụ lưu trữ tệp
    participant RT as Dịch vụ cập nhật trực tiếp
    actor B as Người nhận
    A->>UI: Mở hội thoại trực tiếp
    UI->>Chat: Yêu cầu mở hoặc tạo hội thoại
    Chat->>DB: Tìm hội thoại và tải lịch sử
    DB-->>Chat: Hội thoại và tin nhắn theo trang
    Chat-->>UI: Nội dung hội thoại
    opt Gửi ảnh
      UI->>Media: Gửi ảnh cần lưu
      Media-->>UI: Thông tin tham chiếu ảnh
    end
    A->>UI: Gửi nội dung và ảnh (nếu có)
    UI->>Chat: Yêu cầu gửi tin nhắn
    Chat->>DB: Kiểm tra thành viên, lưu tin và chống trùng
    Chat->>RT: Gửi tin mới và số chưa đọc
    RT-->>B: Cập nhật hội thoại trực tiếp
    Chat-->>UI: Kết quả gửi tin
    UI-->>A: Hiển thị tin nhắn đã gửi
    B->>UI: Mở hội thoại / đánh dấu đã đọc
    UI->>Chat: Yêu cầu đánh dấu đã đọc
    Chat->>DB: Cập nhật mốc đã đọc
    Chat->>RT: Cập nhật số chưa đọc
```

## 7. Biểu đồ giao tiếp

Các số trên liên kết biểu diễn thứ tự trao đổi giữa các đối tượng trong từng tình huống. Các thành phần trong sơ đồ là vai trò logic, chưa gắn với công nghệ hay cấu trúc mã nguồn cụ thể.

### 7.1. Đăng nhập

```mermaid
flowchart LR
    U[1 Khách] -->|1: nhập thông tin đăng nhập| UI[2 Giao diện đăng nhập]
    UI -->|2: gửi yêu cầu xác thực| A[3 Dịch vụ xác thực]
    A -->|3: tra cứu tài khoản| DB[(4 Kho dữ liệu)]
    DB -->|4: thông tin tài khoản| A
    A -->|5: xác nhận phiên hoặc lỗi| UI
    UI -->|6: hiển thị kết quả| U
```

### 7.2. Đăng xuất

```mermaid
flowchart LR
    U[1 Thành viên] -->|1: yêu cầu đăng xuất| UI[2 Giao diện thành viên]
    UI -->|2: kết thúc phiên| A[3 Dịch vụ xác thực]
    A -->|3: vô hiệu hóa phiên| DB[(4 Kho dữ liệu)]
    A -->|4: ngắt kết nối trực tiếp| RT[5 Dịch vụ thời gian thực]
    A -->|5: xác nhận kết quả| UI
    UI -->|6: xóa trạng thái và trở về đăng nhập| U
```

### 7.3. Quản lý tài khoản cá nhân

```mermaid
flowchart LR
    U[1 Thành viên] -->|1: sửa hồ sơ hoặc mật khẩu| UI[2 Giao diện cài đặt]
    UI -->|2: lưu ảnh mới nếu có| M[3 Dịch vụ tệp đính kèm]
    M -->|3: trả thông tin ảnh| UI
    UI -->|4: gửi yêu cầu cập nhật| P[4 Dịch vụ hồ sơ]
    P -->|5: kiểm tra và lưu hồ sơ| DB[(5 Kho dữ liệu)]
    P -->|6: xác nhận thay đổi| UI
    UI -->|7: yêu cầu đổi mật khẩu nếu chọn| A[6 Dịch vụ xác thực]
    A -->|8: cập nhật thông tin xác thực| DB
```

### 7.4. Tìm và theo dõi người dùng

```mermaid
flowchart LR
    U[1 Thành viên] -->|1: tìm người hoặc mở hồ sơ| UI[2 Giao diện khám phá]
    UI -->|2: yêu cầu tìm kiếm/hồ sơ| P[3 Dịch vụ người dùng]
    P -->|3: đọc tài khoản và quan hệ| DB[(4 Kho dữ liệu)]
    DB -->|4: kết quả tra cứu| P
    P -->|5: hiển thị hồ sơ và trạng thái theo dõi| UI
    U -->|6: chọn theo dõi| UI
    UI -->|7: yêu cầu cập nhật quan hệ| P
    P -->|8: lưu quan hệ| DB
    P -->|9: tạo thông báo phù hợp| N[5 Dịch vụ thông báo]
```

### 7.5. Quản lý bài viết

```mermaid
flowchart LR
    U[1 Thành viên] -->|1: soạn hoặc tương tác với bài| UI[2 Giao diện bài viết]
    UI -->|2: gửi tệp đính kèm nếu có| M[3 Dịch vụ lưu trữ tệp]
    UI -->|3: gửi nội dung và thao tác| P[4 Dịch vụ bài viết]
    P -->|4: kiểm tra quyền, lưu bài và quan hệ| DB[(5 Kho dữ liệu)]
    P -->|5: thông báo người liên quan| N[6 Dịch vụ thông báo]
    P -->|6: trả kết quả| UI
    UI -->|7: hiển thị trạng thái mới| U
```

### 7.6. Gửi tin nhắn

```mermaid
flowchart LR
    A[1 Người gửi] -->|1: soạn tin nhắn| UI[2 Giao diện hội thoại]
    UI -->|2: lưu ảnh nếu có| M[3 Dịch vụ lưu trữ tệp]
    UI -->|3: gửi yêu cầu tạo tin| C[4 Dịch vụ tin nhắn]
    C -->|4: kiểm tra thành viên và lưu tin| DB[(5 Kho dữ liệu)]
    C -->|5: chuyển tin và số chưa đọc| RT[6 Dịch vụ thời gian thực]
    RT -->|6: cập nhật hội thoại| B[7 Người nhận]
    C -->|7: trả kết quả gửi| UI
    UI -->|8: hiển thị tin đã gửi| A
```

## 8. Kiến trúc logic đề xuất

Kiến trúc được chia theo trách nhiệm nghiệp vụ để làm cơ sở lựa chọn công nghệ và triển khai ở bước tiếp theo. Giao diện tiếp nhận thao tác và trình bày kết quả; các dịch vụ nghiệp vụ thực hiện quy tắc, kiểm tra quyền và điều phối dữ liệu; dịch vụ tích hợp phụ trách email, lưu trữ tệp và cập nhật trực tiếp.

```mermaid
flowchart TB
    U[Người dùng] --> UI
    subgraph Presentation["Tầng giao diện"]
      UI[Giao diện web]
    end
    subgraph Application["Tầng xử lý nghiệp vụ"]
      AUTH[Xác thực và tài khoản]
      PEOPLE[Hồ sơ và quan hệ người dùng]
      POSTS[Bài viết và tương tác]
      CHAT[Tin nhắn và hội thoại]
      NOTICE[Thông báo]
    end
    subgraph Data["Tầng dữ liệu"]
      DB[(Kho dữ liệu nghiệp vụ)]
    end
    subgraph External["Dịch vụ tích hợp"]
      EMAIL[Dịch vụ email]
      MEDIA[Dịch vụ lưu trữ tệp đính kèm]
      REALTIME[Dịch vụ giao tiếp trực tiếp]
    end
    UI --> AUTH
    UI --> PEOPLE
    UI --> POSTS
    UI --> CHAT
    UI --> NOTICE
    AUTH --> DB
    AUTH --> EMAIL
    PEOPLE --> DB
    PEOPLE --> MEDIA
    POSTS --> DB
    POSTS --> MEDIA
    POSTS --> NOTICE
    CHAT --> DB
    CHAT --> MEDIA
    CHAT --> REALTIME
    NOTICE --> DB
    NOTICE --> REALTIME
    REALTIME --> UI
```

### Nguyên tắc thiết kế

- Mỗi phân hệ sở hữu một nhóm nghiệp vụ rõ ràng; giao diện không tự quyết định quyền truy cập hay tính hợp lệ của dữ liệu.
- Kiểm tra danh tính và quyền được thực hiện tại tầng nghiệp vụ trước khi đọc hoặc thay đổi dữ liệu.
- Các thay đổi liên quan trong cùng một nghiệp vụ được lưu nhất quán; tác vụ phụ như gửi thông báo được tách khỏi phản hồi chính khi phù hợp.
- Dịch vụ email, lưu trữ tệp và giao tiếp trực tiếp được mô tả qua vai trò tích hợp để nhà cung cấp có thể được chọn ở giai đoạn thiết kế kỹ thuật.
- Mô hình lớp và các luồng trong tài liệu là đặc tả nghiệp vụ/logic. Thiết kế cơ sở dữ liệu vật lý, hợp đồng giao tiếp, lựa chọn công nghệ và cấu trúc mã nguồn là các bước tiếp theo trước khi bắt đầu lập trình.
