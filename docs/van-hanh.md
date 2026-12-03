# API và vận hành Web Atlas

## Hợp đồng API

Phản hồi JSON gồm mã HTTP và X-Request-Id. Khi lỗi, body có `error` cùng `requestId`. Yêu cầu ghi từ giao diện dùng cùng origin, kiểu `application/json` và đúng một trường.

| Phương thức | Đường dẫn | Kết quả |
| --- | --- | --- |
| GET | /api/chapters?q=sql&page=1&limit=3 | Tìm không phân biệt dấu, phân trang 1-based. Mỗi trang từ 1 đến 11 chương. Kết quả có total, page, limit, items. |
| GET | /api/chapters/4 | Khái niệm, câu hỏi, lựa chọn và nguồn tham khảo của chương. |
| GET | /api/me/progress | Các dòng tiến độ thuộc danh tính ở phía máy chủ. |
| PATCH | /api/me/chapters/4 | Một trường bookmarked (boolean), note (chuỗi tối đa 2.000 đơn vị UTF-16) hoặc answer (chỉ số bắt đầu từ 0). |
| POST | /api/labs/validate | Dùng chung hàm validateChange để kiểm tra một thay đổi mẫu. Không ghi dữ liệu. |
| GET | /api/labs/sql?scenario=0 | Chạy truy vấn đã định nghĩa trên dữ liệu của người gọi. Các kịch bản 0, 1, 2 lần lượt đếm chương hoàn thành, liệt kê chương đã lưu và ba lần cập nhật gần đây. |
| GET | /api/health | Trạng thái tiến trình và mã bản build. Thêm ?check=db để kiểm tra bảng tiến độ. |

Ví dụ body cập nhật sổ tay là `{"note":"JOIN nối tên chương với tiến độ của mình."}`. Gửi chuỗi trống để xóa nội dung ghi chú. Cùng một PATCH lưu chương có thể gửi lại. Khóa chính ghép giữ một bản ghi cho từng cặp người học và chương. Mỗi UPSERT chỉ cập nhật trường được gửi. Các thay đổi khác trường không ghi đè nhau. Hai lần lưu cùng một trường dùng giá trị của lần ghi cuối.

Mã thường gặp gồm 200 khi thành công, 304 khi ETag còn khớp, 400 cho dữ liệu sai cấu trúc, 401 khi thiếu danh tính, 403 khi Origin không hợp lệ, 404 cho tài nguyên thiếu, 405 cho phương thức sai, 413 khi body vượt 16 KiB, 415 cho định dạng không hỗ trợ, 422 cho đáp án chưa đúng và 503 khi kho dữ liệu chưa sẵn sàng. Dữ liệu cá nhân có Cache-Control private, no-store. Giá trị owner luôn đến từ danh tính phía máy chủ.

## Build và kiểm tra

Cài đặt theo package-lock bằng `npm ci`. Chạy `npm run build` trước `npm test`. Bộ kiểm thử gọi Worker đã đóng gói và dùng cấu trúc SQLite từ migration. Kiểm tra sức khỏe sau khi chạy bằng `curl -fsS 'http://127.0.0.1:3000/api/health?check=db'`. So sánh trường release trước và sau khi nâng cấp. Log mỗi request chứa requestId, đường dẫn, phương thức, trạng thái và thời gian xử lý. Phần thân ghi chú và danh tính người học được loại khỏi log. Có thể tắt log local bằng `ATLAS_QUIET=1`.

Trong repository, chạy `git status`, tạo nhánh bằng `git switch -c feature/ten-thay-doi`, thực hiện và kiểm thử thay đổi, sau đó `git diff --check` trước khi commit. Khi review, kiểm tra migration, quyền owner và khả năng tải các URL chương trực tiếp. Trên Sites, phiên bản được phát hành từ một commit cụ thể và gói build tương ứng.

## Sao lưu và khôi phục khi chạy trên máy

Chạy lệnh sau ở thư mục dự án. Chọn đường dẫn sao lưu riêng tư và mới cho mỗi lần. Công cụ dùng VACUUM INTO để lấy snapshot nhất quán khi ứng dụng đang chạy, rồi sao chép khóa phiên. Tệp snapshot và khóa cần được bảo vệ như dữ liệu cá nhân.

```sh
node scripts/backup.mjs backup .state backups/lan-1
node scripts/backup.mjs restore backups/lan-1 .state-khoi-phuc
```

Lệnh restore xác minh tính toàn vẹn SQLite, khóa ngoại và các bảng cần thiết, sau đó tạo thư mục dữ liệu mới. Chạy `ATLAS_DATA_DIR=.state-khoi-phuc npm start` từ cùng host với cookie cũ để đối chiếu ghi chú và tiến độ. Giữ bản gốc cho tới khi kiểm tra xong. Giới hạn sao lưu ở đây áp dụng cho bản Node/SQLite. D1 trên Sites do nền tảng quản lý riêng.

## Migration và quay lại phiên bản đã biết

Thay đổi schema ở `db/schema.js`, chạy `npm run db:generate`, đọc SQL mới rồi kiểm tra trên bản sao dữ liệu. Các migration đã áp dụng cần được giữ nguyên. Khi khởi động bản local, trình chạy áp dụng từng migration mới trong transaction và ghi tên vào bảng migrations. Trên Sites, migration được đóng gói cùng phiên bản.

Có thể dùng `git worktree add ../atlas-truoc <commit-da-kiem-tra>` để dựng lại bản cũ trong thư mục riêng. Chạy bản đó với bản sao dữ liệu tương thích và cổng khác trước khi chuyển lưu lượng. Nếu schema của phiên bản sau đã thay đổi, kiểm tra tương thích hoặc khôi phục đúng snapshot đã lưu trước nâng cấp. Mã phát hành cũ không tự đảo ngược migration.

## Phạm vi vận hành

Bản Sites là ứng dụng riêng tư với danh tính do nền tảng xác thực. Máy chủ local mặc định lắng nghe trên loopback và dùng phiên theo trình duyệt cho việc học trên máy. Queue, email và dịch vụ phân tán chỉ xuất hiện như nội dung học nếu không được ghi là tính năng đã triển khai trong bảng đối chiếu.

## Chạy bằng Docker

Dockerfile có hai giai đoạn. Giai đoạn đầu cài package, build và chạy test. Giai đoạn cuối chạy Node bằng người dùng thường, chỉ mang theo runtime, migration và tài nguyên đã đóng gói. Volume giữ dữ liệu cá nhân qua các lần tạo lại container. Cổng ví dụ chỉ mở trên máy của bạn.

```sh
docker build -t web-atlas .
docker run --rm --name web-atlas -p 127.0.0.1:3000:3000 -v web-atlas-data:/data web-atlas
```

HEALTHCHECK của container gọi /api/health?check=db. Khi kiểm tra phiên bản mới, chạy `npm run verify` để kiểm tra định dạng, build và test. Workflow trong .github/workflows/check.yml chạy cùng lệnh khi repository được dùng trên GitHub. Bản Sites dùng quy trình phát hành riêng của nền tảng.
