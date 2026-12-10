# Lưu trữ bằng chứng kiểm chứng

Git lưu các báo cáo Markdown, manifest, mapping icon và kết quả kiểm tra gọn của
các lượt làm việc Figma ngày 07/12/2026. Các tài liệu này ghi nhận kết quả tại thời
điểm thực hiện; việc commit không có nghĩa là đã chạy lại kiểm chứng Figma.

Ảnh chụp, SVG xuất từ màn hình, video, snapshot cây node và script tạm của các
lượt này được giữ cục bộ và loại khỏi Git bằng các quy tắc cụ thể trong
`.gitignore` ở gốc dự án. Những liên kết trong báo cáo trỏ tới các file đó chỉ dùng
được trên máy còn giữ bộ bằng chứng; bản clone mới không bao gồm chúng. Không
xóa các file cục bộ khi dọn trạng thái Git.

Các báo cáo đồ án trong `reports/`, gồm Markdown, Word và hình minh họa đi kèm,
là tài liệu bàn giao và được lưu trong Git.
