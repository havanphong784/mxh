# Đối chiếu màu giao diện với CSS

Khi đối chiếu bản vẽ, dùng vai trò của thành phần để tra biến trong [tokens.css](../frontend/src/shared/styles/tokens.css). [Bảng màu hiện hành](../design.md) ghi giá trị ở cả hai chế độ. Tên lớp trong bản vẽ có thể khác tên biến trong mã nguồn.

| Thành phần cần đối chiếu        | Biến CSS                               |
| ------------------------------- | -------------------------------------- |
| Nền trang và thẻ                | `--color-paper`, `--color-card`        |
| Nội dung chính và thông tin phụ | `--color-ink`, `--color-muted`         |
| Nút chính và chữ trên nút       | `--color-accent`, `--color-accent-ink` |
| Viền phân cách và viền lấy nét  | `--color-rule`, `--color-focus`        |
