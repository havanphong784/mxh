# MXH frontend → Figma: 8 plan triển khai

Ngày: **07/12/2026**. Trạng thái: **Người dùng đã yêu cầu thực thi bằng 8 subagent ngày 07/12/2026; đang triển khai.**

[Spec và phạm vi](../specs/2026-12-07-frontend-to-figma-design.md). Đích khảo sát hiện tại: file Figma **Untitled**, Page 1.

| Plan                                                     | Phạm vi                                      | Đầu ra              |
| -------------------------------------------------------- | -------------------------------------------- | ------------------- |
| [01](2026-12-07-frontend-to-figma-01-foundations.md)     | Nền tảng và component dùng chung             | 1 board Foundations |
| [02](2026-12-07-frontend-to-figma-02-auth.md)            | Đăng nhập và vòng đời tài khoản              | 7 view              |
| [03](2026-12-07-frontend-to-figma-03-shell-feed.md)      | Khung ứng dụng và bảng tin                   | 4 view              |
| [04](2026-12-07-frontend-to-figma-04-discovery.md)       | Khám phá, tìm kiếm, đã lưu và đã thích       | 5 view              |
| [05](2026-12-07-frontend-to-figma-05-posts.md)           | Soạn bài, trả lời, trích dẫn và chi tiết     | 6 view              |
| [06](2026-12-07-frontend-to-figma-06-people-settings.md) | Thành viên, hồ sơ, quan hệ và cài đặt        | 6 view              |
| [07](2026-12-07-frontend-to-figma-07-inbox.md)           | Tin nhắn, ảnh và thông báo                   | 7 view              |
| [08](2026-12-07-frontend-to-figma-08-verification.md)    | Trạng thái, prototype và bàn giao kiểm chứng | 8 view              |

Tổng: **43 view sản phẩm + 1 board Foundations**, cùng token, component và các variant state. Các màn hình có text/vector chỉnh sửa được và được đối chiếu với frontend bằng fixture.

## Thực thi đề xuất

Triển khai bằng 8 subagent, tối đa 3 agent đồng thời. Plan 01 dựng nền tảng trước; Plan 08 thu thập baseline sớm, kiểm chứng sau khi các nhóm hoàn tất. Dùng chung token/component nên hoàn thiện nền tảng trước khi nhân rộng. Không cần backend thật; chụp frontend với fixture từ checks/.

## Cách lập kế hoạch

Đã áp dụng Superpowers writing-plans từ nguồn obra/superpowers (không tìm thấy bản cài trong các thư mục skill hiện có). Bản đã đọc lưu tại /tmp/mxh-superpowers-writing-plans/SKILL.md; nguồn https://raw.githubusercontent.com/obra/superpowers/main/skills/writing-plans/SKILL.md. Mỗi plan có nguồn cụ thể, phụ thuộc, interface bàn giao, checklist và điều kiện kiểm chứng. TDD runtime không áp dụng cho công việc tái dựng Figma; thay bằng baseline fixture, screenshot và read-back có thể kiểm tra.

Người dùng đã yêu cầu thực thi và hoàn thiện cả 8 plan bằng 8 subagent ngày 07/12/2026. Mỗi subagent phụ trách một plan; tối đa 3 worker đồng thời theo giới hạn công cụ. Những node đã tồn tại được kiểm chứng lại và tiếp tục, không dựng trùng.

## Những gì đã và chưa kiểm chứng

- Đã kiểm kết nối e2e Figwright và đọc metadata/token/style/component. File khảo sát chưa có các tài sản design system này.
- get_fonts trả rỗng; Plan 01 có gate thử tải Noto Sans trước khi tạo hàng loạt.
- Đã đối chiếu bảng route, token sáng/tối, layout shell và breakpoint chính với source.
- Baseline fixture cho 43 view đã được chụp; Plan 01 và 03 đã kiểm chứng lại trực tiếp. Tiến độ hiện hành và bằng chứng của từng nhóm nằm trong manifest và ledger; các ghi nhận khảo sát phía trên là lịch sử trước triển khai.
- Các file untracked có sẵn ở reports/ và docs/06-phan-tich-thiet-ke-he-thong.md được giữ nguyên.
