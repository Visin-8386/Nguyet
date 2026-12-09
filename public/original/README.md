# Bộ ảnh gốc CHƯA tách nền

Thư mục này giữ **bộ ảnh cũ, còn nguyên nền** để bạn có thể xem lại / dùng lại bất cứ lúc nào. Game hiện dùng bộ **đã tách nền** ở `public/assets/*.webp` — hai bộ cùng tồn tại, không bên nào bị thay thế.

Thư mục này nằm **ngoài** `public/assets/` vì `npm run sync-assets` xoá sạch `public/assets/` mỗi lần build/dev. Nhờ vậy bản lưu không bao giờ bị mất khi thêm con vật mới.

## Có gì trong này

| File                                                                  | Nội dung                     | Nguồn                                                               |
| --------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------- |
| `card-bonong.webp`, `card-casau.webp`, `card-ho.webp`, `card-mi.webp` | 4 ảnh thẻ gốc có nền         | Khôi phục từ commit đầu `10f35a6` (trước khi đổi sang ảnh tách nền) |
| `poster-<id>.webp` (13 file)                                          | Ảnh poster giới thiệu có nền | Copy từ `public/assets/<id>_2.webp` đang dùng trong game            |

Cả 17 file đều **không trong suốt** (RGB, hoặc RGBA alpha ~197–255) — đúng ảnh gốc chưa tách nền.

## Vì sao chỉ có 4 ảnh thẻ gốc

- 4 con đầu (Bồ nông, Cá sấu, Hổ, Mi) là bộ gốc ban đầu, còn lưu trong git history → cứu lại được.
- 9 con thêm sau (`447047b`) lúc tạo đã dùng ảnh tách nền, **không có bản gốc có nền** được lưu lại. Nếu tìm lại được ảnh gốc của 9 con, đặt vào đây theo tên `card-<id>.webp`.
- 13 poster `_2` vốn đã có nền nên lấy trực tiếp, đủ bộ.

## Dùng ảnh gốc thế nào

- Đây là bản lưu, **game không đọc thư mục này**. Muốn đổi game sang ảnh gốc, copy file đè lên bản trong `public/assets/` (nhớ backup trước) hoặc sửa đường dẫn trong `public/assets/manifest.json`.
- `hoang/` trên máy bạn cũng có ảnh nguồn PNG, nhưng nằm ngoài git (`.gitignore`). Thư mục này được commit nên dù máy có sự cố vẫn còn.
