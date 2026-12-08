# Token Figma đã đối chiếu

Page 4 `6:5681`; các biến nằm trong `frontend/src/appearance.css`. Giá trị tối bám thiết kế; biến sáng là bản thích nghi để duy trì chế độ sáng của ứng dụng.

| FigmaName         | ref                     |
| ----------------- | ----------------------- |
| Surface/Content   | var(--glass-content)    |
| Surface/Chrome    | var(--glass-chrome)     |
| Surface/Field     | var(--glass-field)      |
| Text/Secondary    | var(--color-muted)      |
| Text/On Accent    | var(--color-accent-ink) |
| Edge/Hairline     | var(--glass-edge)       |
| Dark/Accents/Mint | var(--color-accent)     |

Content/Chrome dùng blur 17.2px/38.7px tương ứng radius Figma 40/90; viền sáng là gradient riêng trên lớp mask để giữ độ trong. Thanh độ rõ điều chỉnh alpha Content từ 52% đến 90%.
