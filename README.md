# nova-rush

**Nova Rush · Phi đội ngân hà** là game arcade tiếng Việt, chạy trực tiếp trong trình duyệt. Chinh phục 11 màn từ Cảng Nova đến Chân Trời Sự Kiện hoặc thử sức ở chế độ Vô tận.

![Cảng Nova](cosmos.webp)

## Cách chơi

- Kéo ngang, dùng phím trái/phải hoặc A và D để lái tàu. Tàu tự bắn.
- Chọn cổng để tăng sức mạnh. Bay giữa hai cổng sẽ bỏ lỡ nâng cấp.
- Dùng nút Bùng nổ hoặc phím cách khi năng lượng đầy. Nhấn P hoặc Esc để tạm dừng.
- Hạ trùm ở mốc 1.500 m để mở màn kế tiếp. Mục Bản đồ cho phép xem trước các màn và chơi lại màn đã mở.
- Dùng pha lê để nâng cấp giáp, sức mạnh và tốc độ bắn.

Trình duyệt lưu tiến độ, các nâng cấp và bảng điểm trên từng địa chỉ web. Đổi thiết bị, tên miền hoặc trình duyệt sẽ dùng bản lưu khác.

## Chạy trên máy

Từ thư mục gốc, chạy `python -m http.server 8080` hoặc `py -m http.server 8080` trên Windows rồi mở [localhost](http://localhost:8080/). Game dùng HTML, CSS, JavaScript và Canvas 2D. Toàn bộ ảnh và phông chữ nằm trong kho.

## Mã nguồn

- `game.js` quản lý vòng lặp, điều khiển, điểm số và giao diện.
- `worlds.js` khai báo các màn, cảnh vật, đường bay và chuyển động của trùm.
- `art.js` vẽ phi thuyền, hiệu ứng và cảnh chào.

Các tệp giấy phép của Barlow Condensed và Montserrat nằm cạnh phông chữ tương ứng.
