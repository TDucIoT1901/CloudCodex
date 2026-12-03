# Web Atlas

Ứng dụng học lập trình web bằng tiếng Việt. Mỗi chương kết hợp kiến thức nền, một phòng thực hành, ví dụ từ chính mã nguồn, câu hỏi chấm trên máy chủ và sổ tay riêng. Danh mục bám theo 11 chủ đề kỹ thuật của chat “Tổng hợp kiến thức lập trình web”. Mục thứ 12 của chat là lộ trình gợi ý.

## Chạy trên máy

Bản ZIP bàn giao đã có thư mục `dist/`. Giải nén, mở terminal trong thư mục `web-atlas` rồi chạy `node scripts/local.mjs` bằng Node.js 22.13 trở lên. Ứng dụng sử dụng các tài nguyên đi kèm và chạy được khi máy ngoại tuyến.

Nếu lấy mã nguồn từ Git hoặc muốn sửa ứng dụng, dùng Node.js 22.13 trở lên cùng npm và chạy lần lượt các lệnh sau.

```sh
npm ci
npm run build
npm test
npm start
```

Mở http://127.0.0.1:3000. Lệnh `npm start -- --port 3100` chọn cổng khác. Trình duyệt nhận cookie phiên có chữ ký. Tiến độ, chương đã lưu và ghi chú được giữ trong SQLite ở `.state/atlas.sqlite`. Mỗi hồ sơ trình duyệt có sổ tay riêng. Giữ cookie và khóa `.state/session.key` để tiếp tục dùng sổ tay cũ sau khi khởi động lại. Có thể đặt `ATLAS_DATA_DIR` để chọn thư mục lưu khác.

## Dùng thử

1. Chọn **Bắt đầu học**, mở **Thực hành**, chọn kịch bản rồi bấm **Chạy thử**.
2. Đối chiếu kết quả với mục **Ứng dụng trong Web Atlas**. Mục này có tên tệp và đoạn mã hoặc câu truy vấn minh họa.
3. Trả lời câu **Tự kiểm tra**. Đáp án đúng đánh dấu hoàn thành. Trở về tổng quan để xem tiến độ.
4. Lưu một chương, viết ghi chú rồi mở **Chương đã lưu** và **Sổ tay của tôi**. Mở lại bằng cùng danh tính để đọc tiếp.
5. Trong chương 4, chạy truy vấn đếm hoặc liệt kê để kiểm tra các thay đổi vừa ghi. Trong chương 11, so sánh phản hồi HTTP 200 và 304.

## Bản đồ 11 phần

| Phần | Thao tác kiểm chứng | Nơi triển khai |
| --- | --- | --- |
| 1. Web hoạt động | Gửi GET, so sánh 200 với 404, đọc Content-Type và request ID | `src/worker.js`, `src/client.js` |
| 2. Frontend | Đổi chiều rộng vùng Grid và đọc số cột thực tế | `public/app.css`, `src/views.js`, `src/client.js` |
| 3. Backend | Gửi ghi chú mẫu đúng kiểu, sai kiểu hoặc vượt giới hạn | `src/progress.js`, `POST /api/labs/validate` |
| 4. Dữ liệu | Chạy SELECT, JOIN, COUNT trên dữ liệu của phiên hiện tại | `db/schema.js`, `drizzle/`, `src/progress.js` |
| 5. API | Phân trang danh sách JSON, đọc tài nguyên hoặc tham số lỗi | `GET /api/chapters`, `GET /api/chapters/:id` |
| 6. Bảo mật | So sánh chính sách cache của thông tin cá nhân và nội dung học | `src/worker.js`, `scripts/local.mjs` |
| 7. Git | Bước qua đồ thị nhánh ví dụ, xem lịch sử thật trong repository | `.gitignore`, `package-lock.json` |
| 8. Kiểm thử | Chạy hàm chuẩn hóa tìm kiếm, xem expected và actual | `src/catalog.js`, `tests/app.test.mjs` |
| 9. Vận hành | Kiểm tra process, DB và phiên bản đang phục vụ | `scripts/build.mjs`, `GET /api/health?check=db` |
| 10. Thiết kế sản phẩm | Đo độ tương phản WCAG, thử điều hướng bằng Tab và tìm kiếm bằng / | `public/app.css`, `src/views.js` |
| 11. Kiến thức nâng cao | Gửi GET có If-None-Match, kiểm tra 304 và kích thước body | `src/worker.js`, `src/progress.js` |

[Chi tiết áp dụng của từng chương](docs/11-phan.md) liên hệ kiến thức, thao tác thực hành, mã nguồn và nội dung mở rộng. [Tài liệu API và vận hành](docs/van-hanh.md) mô tả hợp đồng JSON, lưu trữ, sao lưu và khôi phục.

## Kiến trúc

`src/worker.js` nhận một Request chuẩn Web. Route đọc danh mục từ `content/lessons.json`, render HTML qua `src/views.js` và thao tác dữ liệu cá nhân qua `src/progress.js`. Trình duyệt chạy `src/client.js` để bổ sung tương tác. Bản build gói Worker cùng ảnh, font và icon cục bộ. Máy chủ Node và Worker dùng chung logic. Trên Sites, nền tảng cung cấp danh tính người dùng và binding D1 tên DB. Máy chủ Node cấp danh tính theo trình duyệt và dùng SQLite cục bộ.

Phông Inter và biểu tượng Lucide kèm giấy phép trong [thư mục licenses](licenses/). Ảnh bìa được tạo cho Web Atlas.
