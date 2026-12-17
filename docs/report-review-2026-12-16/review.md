# Rà soát báo cáo đồ án MXH — 16/12/2026

Bản được đọc: [báo cáo trên Google Docs](https://docs.google.com/document/d/1v0NxaUzWWnGi4EGR-NxlmyaE3gSYmwGG/edit). Đã đọc toàn bộ văn bản và xem 16 ảnh sơ đồ của Chương 2 trích từ tệp DOCX gốc. Bản chụp văn bản ở [source-google-doc.md](source-google-doc.md). Chưa sửa báo cáo trên Google Docs hoặc mã nguồn ứng dụng.

Phân loại: **mâu thuẫn** là các phát biểu/đầu ra không khớp nhau; **độ lệch triển khai** là thiết kế chưa được mã nguồn hiện tại đáp ứng; **thiếu căn cứ/đặc tả** cần bổ sung thông tin; **cải thiện** không đồng nghĩa sai UML hoặc không đạt đồ án. Không gán điểm khi chưa có rubric của Đồ án Cơ sở 2.

## Căn cứ môn học và giới hạn kiểm tra

Đã thử truy cập NotebookLM bằng tài khoản của người dùng; phiên lưu sẵn hết hạn. Cả làm mới thông thường và phục hồi được CLI hỗ trợ đều không xác thực lại được. Tìm các tên bài giảng SAD/DCCT trên Google Drive cũng chưa có kết quả. Vì vậy lượt này **không có truy vấn trực tiếp thành công vào notebook**.

Đối chiếu phương pháp dựa trên bản tổng hợp có nguồn ngày 10/12/2026 tại `/home/phongha/.codex/skills/system-analysis-design/references/course-grounding.md`: Ch4 về yêu cầu/use case; Ch5 về lớp phân tích và lớp thiết kế; Ch6 về hành vi; Ch7 về kiến trúc; Ch8 về GRASP; Ch11 về nhất quán liên mô hình. Đây là nguồn thứ cấp lưu cục bộ, chưa xác nhận rubric hoặc thông báo mới. Bài hiện tại là Đồ án Cơ sở 2; không tự áp mọi đầu ra CS2005 làm yêu cầu chấm bắt buộc.

Đã xem ảnh sơ đồ gốc, chưa render và kiểm tra toàn bộ phân trang của DOCX. Kết luận về nội dung, ký pháp đọc được và tính nhất quán không thay cho xác nhận căn lề/ngắt trang của bản nộp. Không chạy lại toàn bộ các suite, DB integration hoặc cloud acceptance.

## Những điểm nên sửa trước

### R01 — Cam kết quyền riêng tư rộng hơn thiết kế phân phối tệp

**Ưu tiên cao · Mâu thuẫn yêu cầu–thiết kế.**

**Vị trí:** 2.1.1 (“Tin nhắn riêng chỉ dành cho hai người”), NFR-02 ở Bảng 4, 2.4.6 và giới hạn nhắn tin ở Bảng 38.

**Vấn đề:** Yêu cầu bảo đảm quyền riêng tư ở mọi đường đọc/ghi, nhưng 2.4.6 thừa nhận người đã có URL vẫn đọc tệp ngoài kiểm quyền API. Bảng 38 xác nhận ảnh chat dùng URL công khai. Việc ghi giới hạn ở cuối báo cáo giúp minh bạch nhưng chưa giải quyết mâu thuẫn với cam kết đầu vào.

**Tác động:** Kiểm tra bằng tài khoản thứ ba qua API có thể đạt trong khi tài khoản đó vẫn mở được ảnh qua URL. Tệp trong bài PRIVATE/FOLLOWERS cũng chịu cùng vấn đề.

**Cách sửa:** Chốt một trong hai phạm vi: (a) yêu cầu riêng tư bao gồm tệp, khi đó thiết kế phải có kiểm quyền khi cấp/đọc tệp và chiến lược hết hạn/thu hồi phù hợp; hoặc (b) bản hiện tại chỉ kiểm quyền API và giao diện, còn URL tệp là giới hạn được nêu ngay ở yêu cầu và kết luận. Không thể chỉ đổi câu chữ để tuyên bố đã đạt riêng tư toàn diện. Thêm ca kiểm tra mở trực tiếp URL khi không đăng nhập, bằng người thứ ba và sau khi thu hẹp quyền bài.

**Đồng bộ:** 2.1.1, NFR-02, UC-02/09/10, 2.4.6, DEP-01, TC và Bảng 38.

### R02 — Chưa thống nhất ai tạo mã gửi tin và tạo vào lúc nào

**Ưu tiên cao · Mô tả chưa nhất quán.**

**Vị trí:** UC-09B bước 2/Bảng 26 (“Hệ thống gán mã gửi”); ACT-02; SSD-01; Bảng 30.

**Vấn đề:** SSD-01 đã nhận `mãÝĐịnh` trong lệnh đầu tiên; ACT-02 yêu cầu người gửi giữ mã trước khi gửi. Trong khi đó đặc tả nói hệ thống gán mã sau khi thành viên chọn Gửi, không xác định phía trình duyệt hay máy chủ. Nếu hiểu là máy chủ tạo mã rồi mới trả về, mất phản hồi đầu tiên khiến trình duyệt không biết mã để thử lại.

**Bằng chứng triển khai:** `frontend/src/inbox/model.ts:63` tạo `clientMessageId` ở phía client và giữ lại khi payload không đổi. `pendingDraft` ở `frontend/src/inbox/thread.tsx` nằm trong RAM; lưu bản nháp chữ bằng sessionStorage không đồng nghĩa lưu bền mã ý định.

**Cách sửa:** Viết rõ: “Trước lần gửi đầu, ứng dụng trình duyệt tạo mã cho ý định gửi, gắn mã vào yêu cầu và dùng lại khi thử cùng payload. Máy chủ dùng cặp người gửi/mã để chống trùng.” Nêu giới hạn khi tải lại trang/đóng tab; không hứa khôi phục mã sau reload nếu chưa có cơ chế đó.

**Đồng bộ:** UC-09B, ACT-02, SSD-01, Bảng 30, NFR-05 và mô tả dữ liệu trình duyệt.

### R03 — BR-12 chưa được bảo đảm ở một nhánh cạnh tranh của mã nguồn

**Ưu tiên cao · Độ lệch triển khai, đã kiểm chứng nhánh service bằng dữ liệu giả lập.**

**Vị trí báo cáo:** BR-12, UC-09B, Bảng 30 (`createOnce`), TC-05.

**Vấn đề:** Thiết kế yêu cầu cùng mã ở hội thoại khác phải báo xung đột. Service kiểm điều này ở lần tra cứu đầu, nhưng repository còn có lần tra cứu trong giao dịch. Tại `backend/src/messaging/messaging.repository.ts:226`, nếu tìm thấy tin thì trả ngay `created:false` mà không đối chiếu hội thoại; service nhận kết quả rồi trả về ở `backend/src/messaging/messaging.service.ts:235`, cũng không kiểm lại hội thoại ở nhánh đó.

**Kịch bản:** Yêu cầu gửi vào B tra mã chưa thấy; một yêu cầu khác lưu cùng mã vào A; yêu cầu B đi vào giao dịch sau đó và nhận tin A qua nhánh `created:false`. Đây là đường khác với bắt lỗi unique rồi tra lại trong `catch`, vốn đã có kiểm hội thoại.

**Kiểm chứng:** Gọi `MessagingService.sendMessage` thật với repository giả lập trả “không có tin” ở lần tra đầu và “tin đã có ở A, created:false” ở bước ghi. Yêu cầu vào B nhận kết quả có `conversationId=A`, thay vì Conflict. Không dùng DB, mạng hoặc tài khoản thật trong phép kiểm này. Chưa chạy tái hiện cạnh tranh trên PostgreSQL; kết quả chứng minh nhánh service hiện tại chấp nhận đầu ra sai hội thoại.

**Cách sửa đề nghị:** Đối chiếu hội thoại ở nhánh tìm thấy trong giao dịch và/hoặc trước khi service trả bất kỳ tin đã có nào; giữ ràng buộc unique. Bổ sung ca kiểm cùng người gửi/mã ở hai hội thoại, đặc biệt trường hợp kết quả xuất hiện giữa lần tra đầu và lần tra trong giao dịch. Trong báo cáo, ghi đây là thiết kế yêu cầu nhưng còn khoảng cách triển khai; không sửa BR-12 để hợp thức hóa lỗi.

### R04 — Thiếu phân biệt lỗi gửi OTP và người dùng chưa nhận được thư

**Ưu tiên vừa · Thiếu đặc tả và độ lệch cần làm rõ.**

**Vị trí:** UC-01A ngoại lệ (“Tài khoản vẫn ở trạng thái chờ xác minh”), UC-01E ngoại lệ gửi thư thất bại.

**Vấn đề:** Hai tình huống chưa được tách rõ: SMTP báo gửi thất bại và SMTP chấp nhận nhưng người dùng chưa thấy thư. Với đăng ký mới, mã nguồn ở `backend/src/auth/auth.service.ts:105` xóa tài khoản vừa tạo khi hàm gửi email trả thất bại. Không thể mô tả mọi tình huống không nhận thư bằng cùng hậu điều kiện “vẫn chờ xác minh”.

**Cách sửa:** Ghi riêng: gửi thất bại được máy chủ phát hiện thì xử lý tài khoản/mã theo chính sách đã chọn; chưa nhận thư sau khi gửi được chấp nhận thì tài khoản vẫn chờ xác minh và cho gửi lại đúng cooldown. Với resend, nêu rõ mã nào còn hiệu lực nếu gửi lại thất bại. Nếu chính sách thiết kế khác mã hiện có, ghi là độ lệch cần triển khai.

### R05 — Nhiều điều kiện “hợp lệ” chưa đủ để thiết kế ca kiểm thử

**Ưu tiên vừa · Thiếu đặc tả.**

**Vị trí:** BR-01; UC-01A/B/C/E; UC-03A/B; UC-10; Bảng 30.

**Vấn đề:** Đã chốt giới hạn bài và ảnh chat, nhưng chưa chốt đầy đủ chuẩn hóa email/username, độ dài và thành phần mật khẩu, tên hiển thị, tiểu sử, loại/dung lượng tệp bài và hồ sơ. Câu “không hợp lệ” chưa cho phép xác định giá trị biên đạt/trượt.

**Bằng chứng cần cân nhắc:** Code đăng ký cho tên hiển thị 2–80 ký tự (`backend/src/auth/dto/register.dto.ts`), sửa hồ sơ cho 1–50 (`backend/src/users/dto/update-profile.dto.ts`). Báo cáo không nên mặc nhiên coi hai khoảng này là một chính sách chung đã thống nhất.

**Cách sửa:** Thêm bảng ràng buộc đầu vào theo ngữ cảnh và ca biên. Ghi rõ giá trị lấy từ yêu cầu đã duyệt, hiện trạng code hay đề xuất. Nếu muốn thống nhất, chốt chính sách rồi ghi các phần triển khai cần đổi; không tự coi giới hạn đọc từ code là yêu cầu khảo sát đã xác nhận.

### R06 — Ma trận truy vết chưa chứng minh các yêu cầu đã được kiểm tra

**Ưu tiên vừa · Thiếu căn cứ kiểm chứng.**

**Vị trí:** Bảng 33, Bảng 36, Bảng 39.

**Vấn đề:** Bảng 33 gom nhiều luật vào TC-01–08 và ghi rõ đây là kế hoạch; Bảng 36 ghi kết quả tổng hợp; Bảng 39 dẫn tệp test. Chưa có cầu nối từ từng TC/BR đến assertion/kịch bản, lần chạy và kết quả. Có tệp test không chứng minh mọi luật được kiểm tra. R03 là ví dụ: có test retry và xung đột vẫn chưa bao phủ nhánh cạnh tranh nêu trên.

**Cách sửa:** Với từng kịch bản quan trọng, thêm đầu vào/điều kiện, kết quả mong đợi, tên test hoặc bước kiểm thủ công, trạng thái, ngày chạy và bằng chứng. Tách rõ “đã thiết kế”, “đã có test”, “đã chạy đạt”. Ưu tiên BR-02/05/06/10/12/13 và thu hồi phiên.

### R07 — Bằng chứng cho các số liệu kiểm thử ngày 14/12 còn cần bổ sung

**Ưu tiên vừa · Cần xác minh; không kết luận số liệu bị bịa.**

**Vị trí:** 3.3, Bảng 36, Kết luận.

**Vấn đề:** Báo cáo nêu môi trường Node/npm/PostgreSQL, 19 tài khoản, 141 bài, 182/182, 66/66 và hai nhóm 8/8 nhưng không dẫn log/lệnh/revision ứng với từng kết quả. Tài liệu cục bộ `docs/all/10-frontend-va-giao-dien.md` có ghi nhận 14/12 cho các suite frontend; còn `docs/all/12-kiem-thu-va-chat-luong.md` dẫn số 182/182 và 66/66 trong một lượt lịch sử 01/12. Đây chưa phải bằng chứng rằng kết quả 14/12 sai, nhưng không đủ để chuyển mọi số lịch sử sang một lần chạy mới.

**Cách sửa:** Gắn mỗi dòng với ngày, lệnh, commit/revision, môi trường, log hoặc báo cáo và giới hạn mô phỏng. Ghi rõ “8/8 auth” và “8/8 retention” thay cho hai con số chưa có tên. Giữ kết quả lịch sử đúng ngày nếu chưa có bằng chứng lần chạy mới.

### R08 — Chênh lệch HTTP 200/201 đã có căn cứ xác định ở test

**Ưu tiên vừa · Test lệch contract hiện tại.**

**Vị trí:** 3.3, dòng Tích hợp tin nhắn của Bảng 36.

**Bằng chứng:** `backend/src/messaging/messaging.controller.ts` khai báo `@HttpCode(HttpStatus.OK)` cho POST `:id/read`. Helper ở `backend/src/messaging/messaging.integration.ts:125` mặc định chờ 201 khi có body, và lời gọi ở dòng 259 truyền `{}` nhưng không truyền expectedStatus, nên chờ 201.

**Cách sửa đề nghị:** Nếu giữ contract hiện tại, test truyền expectedStatus=200. Không cần đổi API sang 201 chỉ để test qua. Phải chạy lại trên DB thử nghiệm riêng trước khi cập nhật “Đạt”; chưa kết luận phần sau của suite thành công. Mô tả trong báo cáo nên nói rõ lệch kỳ vọng của test với contract hiện tại, thay cho để người đọc hiểu đây chắc chắn là lỗi nghiệp vụ cập nhật mốc đọc.

### R09 — Artifact triển khai chưa có ánh xạ sang quy trình build hiện có

**Ưu tiên vừa · Độ lệch phương án triển khai–công cụ hiện tại.**

**Vị trí:** DEP-01 ghi `dist/main.js`; Bảng 37 chủ yếu hướng dẫn build frontend.

**Bằng chứng:** `backend/package.json` khai báo build là `npm run contract:emit && tsc --noEmit`, dev chạy `src/index.ts`. Lệnh build hiện tại không tạo artifact `dist/main.js` như trên hình.

**Cách sửa:** Vì DEP-01 được ghi là phương án, không cần coi sơ đồ sai UML. Cần thêm quyết định đóng gói backend, điểm vào thực tế và ánh xạ artifact hoặc ghi rõ pipeline tạo artifact này chưa được thực hiện. Chưa được dùng Bảng 37 như hướng dẫn production đầy đủ.

### R10 — Đoạn lạc nội dung ở mục 3.3 cần xóa hoặc viết lại

**Ưu tiên sửa ngay · Lỗi biên tập chắc chắn.**

**Vị trí:** Cuối đoạn giải thích chênh lệch HTTP.

**Bằng chứng:** Có đoạn “Vẫn thiếu nội dung được duyệt, bản thu âm chính thức…” và “Các lớp thiết kế Figma gốc… khớp từng pixel”. Báo cáo không có mục tiêu bản thu âm; tiêu chí khớp pixel với Figma cũng không được đặt ra ở phần yêu cầu. Ngoài ra có dấu `..` sau “các bước còn lại”.

**Cách sửa:** Giữ đoạn này tập trung vào kết quả suite tin nhắn. Những giới hạn cloud/staging có liên quan được trình bày tại phần chạy thử/kết luận; chỉ giữ Figma nếu có đầu ra và tiêu chí đối chiếu được xác định. Không giữ câu “bản thu âm chính thức” trong báo cáo MXH hiện tại.

## Các cải thiện nên thực hiện sau các điểm trên

1. **UC-09B:** Luồng chính đi tới việc người nhận mở hội thoại, trong khi gửi thành công không cần người nhận online/mở tin. Nên kết thúc mục tiêu người gửi ở “tin đã lưu và có phản hồi xác nhận”; đưa nhận realtime vào nhánh có điều kiện và đọc tin vào UC-09C. Nếu giữ kịch bản người nhận online làm luồng chính, phải ghi rõ actor phụ và nhánh offline. Đây là làm rõ phạm vi use case, không phải kết luận sơ đồ thiếu mọi nhánh là sai.
2. **DOM-01 và phần giải thích:** Hình chưa thể hiện các tự liên kết parent/root/repost/quote được mô tả ngay sau hình; quan hệ follow mới nằm trong lời và quy tắc. Không bắt buộc nhét mọi quan hệ vào một hình, nhưng nên bổ sung hình con hoặc ghi chú phạm vi và chỉ dẫn rõ để người đọc truy vết BR-04/06/09/10 mà không tưởng DOM-01 là mô hình miền đầy đủ.
3. **NFR-04/06:** Báo cáo đã thừa nhận chưa có tải/ngưỡng, đây là cách trình bày đúng. Nên tách tiêu chí hiệu năng, khả dụng, khả năng sử dụng, bảo trì, sao lưu/phục hồi; mỗi tiêu chí có trạng thái chưa chốt, phương pháp đo và điều kiện nghiệm thu. Không tự bịa SLA hoặc kết quả đo.
4. **Đặc tả UC:** Luồng có cả danh sách bước 1–3 và bảng bước 1–6 với cùng nội dung. Nên dùng một phiên bản làm nguồn chính hoặc ghi ánh xạ số bước; đánh mã ngoại lệ theo bước xuất phát để tránh hai phiên bản lệch nhau khi sửa.
5. **Mục lục/danh mục:** Nội dung trích xuất không có số trang, DOCX không có field TOC/SEQ/PAGE. Nên cập nhật mục lục và danh mục theo mẫu trường trước nộp. Chưa render nên không kết luận hiện có trang bị tràn hoặc số trang hiển thị sai.
6. **Tài liệu tham khảo [9]:** NotebookLM là nơi tập hợp tài liệu. Nên dẫn bài giảng gốc theo tên chương/tác giả/năm nếu có và dùng đề mục làm locator; không dùng câu trả lời tổng hợp làm quy chuẩn duy nhất. Chưa có căn cứ buộc số lượng cố định cho mỗi loại sơ đồ hoặc yêu cầu mọi UC phải có đầy đủ activity/sequence/state.
7. **Thông tin bìa:** Mã sinh viên của hai người có cấu trúc khác nhau (`25ITB126`, `25IT128`); cần kiểm theo hồ sơ chính thức, không tự sửa đoán. Hai trang bìa có thể là bìa ngoài/bìa trong theo mẫu, không mặc định coi là lặp thừa. Tên đề tài ở bìa và phần mở đầu cũng nên thống nhất theo tên đã duyệt.

## Những phần đã hợp lý, nên giữ

- Có phân biệt lớp phân tích, lớp thiết kế và ERD; không dùng ERD thay cho mọi mô hình OOAD.
- Hình 1 có 22 UC, Bảng 5 có 23 khi thêm UC-01E ở Hình 2; chính văn đã giải thích nên đây không phải lỗi đếm.
- Quan hệ include của đăng ký/khôi phục hướng tới xác thực OTP; extend của đính kèm hướng tới UC gốc, phù hợp phần giải thích hiện tại. Không cần thêm include Đăng nhập cho mọi UC đã có tiền điều kiện phiên.
- DOM-02 có đúng hai sự tham gia và ghi thêm bất biến hai tài khoản khác nhau/người gửi thuộc hội thoại; không suy mọi luật nghiệp vụ chỉ từ bội số.
- Activity dùng quyết định/merge cho nhánh thay thế; hình đã phân biệt lỗi và thành công. State có chủ thể, guard và effect; lần nhập OTP thứ năm đúng được xét.
- Có DCL, sequence và communication cho cùng lát gửi tin; các lời gọi đọc được tương ứng với operation đã khai báo. Việc chỉ mô hình hóa chi tiết một lát và ghi rõ phạm vi không tự chứng minh thiếu bài khi chưa có rubric.
- Đã ghi TC ở Chương 2 là kế hoạch và cloud thật chưa được kiểm chứng ở Chương 3. Cần nối bằng chứng rõ hơn, không bỏ các giới hạn này để báo cáo trông hoàn thiện hơn.

## Thứ tự chỉnh sửa đề nghị

Chốt phạm vi quyền riêng tư và mã ý định → ghi nhận/sửa độ lệch BR-12 → hoàn thiện nhánh OTP và bảng đầu vào → nối TC với kết quả và bằng chứng → làm rõ pipeline triển khai → dọn văn bản, mục lục và tham khảo. Sau đó kiểm lại các hình và đặc tả bị ảnh hưởng. Nếu chỉ sửa báo cáo trong lượt tiếp theo, các lỗi code phải tiếp tục được ghi là chưa xử lý, không đổi thành đã đáp ứng.
