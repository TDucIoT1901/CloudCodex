// Each exercise names the implementation and its scope.
export const labs = [
  {
    title: "Theo dấu một yêu cầu HTTP",
    instruction:
      "Chọn tài nguyên rồi gửi yêu cầu từ trình duyệt. Quan sát URL, mã trạng thái, loại nội dung và thời gian phản hồi đo tại thiết bị.",
    cases: ["Đọc chương đầu tiên", "Tìm một chương chưa tồn tại"],
    application:
      "Trình duyệt yêu cầu một URL cùng nguồn. Worker định tuyến theo pathname, trả JSON và Content-Type. Trang chương nhận HTML đã dựng sẵn để màn hình đọc được nội dung ngay khi tải.",
    file: "src/worker.js",
    snippet: "const url = new URL(request.url);",
    boundary:
      "HTTPS, domain và chứng chỉ TLS do nền tảng lưu trữ vận hành. Thời gian hiển thị trong bài thực hành bao gồm cả độ trễ mạng.",
  },
  {
    title: "Đo bố cục responsive",
    instruction:
      "Đổi vùng chứa rồi quan sát số cột của một CSS Grid thật. Thử thu nhỏ cửa sổ để so sánh với thư viện chương.",
    cases: ["Vùng rộng 560 px", "Vùng hẹp 240 px"],
    application:
      "Trang dùng thẻ main, nav, article và form có nhãn. CSS Grid sắp các thẻ thành cột, Flexbox căn thanh điều hướng. JavaScript xử lý sự kiện, gọi fetch và cập nhật thông báo qua DOM.",
    file: "public/app.css",
    snippet:
      ".cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px}",
    boundary:
      "Web Atlas dùng JavaScript module và HTML dựng trên máy chủ. TypeScript, React, Vue và Angular là các lựa chọn được giải thích trong nội dung học.",
  },
  {
    title: "Kiểm tra dữ liệu đầu vào",
    instruction:
      "Gửi dữ liệu mẫu tới service kiểm tra của máy chủ. Service dùng cùng hàm xác thực với ghi chú thật nhưng bài thử không ghi vào sổ tay.",
    cases: ["Ghi chú hợp lệ", "Ghi chú vượt 2.000 ký tự", "Dữ liệu sai kiểu"],
    application:
      "Worker tách route khỏi service lưu tiến độ. Hàm validateChange kiểm tra kiểu và độ dài, rồi bộ xử lý lỗi trả mã HTTP kèm hướng dẫn tiếng Việt. Mỗi request có mã theo dõi.",
    file: "src/progress.js",
    snippet:
      "if ('note' in body && typeof body.note==='string' && body.note.length<=2000) return {column:'note',value:body.note.trim()};",
    boundary:
      "Ứng dụng này lưu văn bản. Tải tệp, lịch chạy và email được giải thích bằng tình huống trong bài đọc.",
  },
  {
    title: "Chạy truy vấn SQL",
    instruction:
      "Chạy một truy vấn đã định nghĩa trên dữ liệu học tập của bạn. Lưu chương hoặc hoàn thành một bài rồi chạy lại để so sánh kết quả.",
    cases: [
      "Đếm chương đã hoàn thành",
      "Xem các chương đã lưu",
      "Đọc ba lần cập nhật gần nhất",
    ],
    application:
      "Bảng chapters giữ tên chương. Bảng progress dùng khóa chính ghép owner và chapter, khóa ngoại tới chapters, cùng index cho lịch sử cập nhật. Hai lệnh ghi nằm trong cùng một transaction.",
    file: "db/schema.js · src/progress.js",
    snippet:
      "PRIMARY KEY(owner, chapter)\nSELECT p.chapter, c.title FROM progress p\nJOIN chapters c ON c.id = p.chapter\nWHERE p.owner = ? AND p.bookmarked = 1",
    boundary:
      "D1 lưu dữ liệu trên bản triển khai. SQLite dùng cùng migration khi chạy trên máy. NoSQL, ORM và chiến lược cache được đối chiếu trong bài đọc.",
  },
  {
    title: "Gửi yêu cầu REST",
    instruction:
      "Đọc danh sách đã phân trang hoặc một bản ghi. Kiểm tra mã phản hồi và các trường JSON để hiểu hợp đồng API.",
    cases: [
      "Danh sách trang 2, mỗi trang 3 chương",
      "Chi tiết chương 5",
      "Tham số phân trang sai",
    ],
    application:
      "GET /api/chapters hỗ trợ q, page và limit. GET /api/chapters/:id trả chi tiết. PATCH /api/me/chapters/:id nhận một thay đổi và kiểm tra quyền sở hữu trên máy chủ.",
    file: "src/worker.js",
    snippet:
      "GET /api/chapters?page=2&limit=3\nGET /api/chapters/5\nPATCH /api/me/chapters/5",
    boundary:
      "Luồng học dùng HTTP theo yêu cầu. Bài đọc mô tả khi nào cần WebSocket, SSE và giới hạn tần suất cho API.",
  },
  {
    title: "Quan sát quyền trên dữ liệu cá nhân",
    instruction:
      "Xem các thuộc tính phản hồi bảo vệ dữ liệu cá nhân hoặc so sánh với tài nguyên nội dung được phép tái sử dụng.",
    cases: ["Tiến độ của phiên hiện tại", "Dữ liệu chương học"],
    application:
      "Máy chủ lấy danh tính từ cổng đăng nhập Sites. Truy vấn tiến độ luôn ràng buộc owner. Yêu cầu ghi phải cùng origin và có JSON. Dữ liệu người dùng được escape trước khi đặt trong HTML.",
    file: "src/worker.js · src/views.js",
    snippet: "db.prepare('SELECT ... WHERE p.owner = ?').bind(owner)",
    boundary:
      "Bản chạy trên máy dùng cookie HttpOnly đã ký để cấp sổ tay theo trình duyệt. Sites quản lý đăng nhập trên bản riêng tư. Ứng dụng không thu thập mật khẩu.",
  },
  {
    title: "Đọc đồ thị lịch sử Git",
    instruction:
      "Chọn một bước trong ví dụ nhánh tính năng và quan sát quan hệ giữa các commit. Đây là mô hình lịch sử minh họa.",
    cases: [
      "Tạo nhánh feature/notes",
      "Thêm commit trên nhánh",
      "Hợp nhất sau review",
    ],
    application:
      "Mã nguồn, migration và bài kiểm thử được quản lý phiên bản cùng nhau. Thư mục dist được dựng lại từ source, còn cơ sở dữ liệu local nằm ngoài Git.",
    file: ".gitignore · package-lock.json",
    snippet: "git switch -c feature/notes\ngit diff\nnpm test\ngit status",
    boundary:
      "Phòng thực hành hiển thị các đồ thị mẫu. Quy trình pull request và xử lý conflict được mô tả trong phần kiến thức.",
  },
  {
    title: "Chạy một unit test",
    instruction:
      "So sánh kết quả chuẩn hóa từ khóa với giá trị mong đợi. Ca cố ý sai giúp bạn đọc thông báo lỗi và phân biệt expected với actual.",
    cases: [
      "Từ có dấu tiếng Việt",
      "Khoảng trắng và chữ hoa",
      "Ca có kỳ vọng sai",
    ],
    application:
      "Tìm kiếm dùng cùng hàm normalize trên máy chủ và trình duyệt. Bộ kiểm thử Node còn chạy handler với SQLite thật để kiểm tra lưu tiến độ, cô lập người học và xử lý lỗi.",
    file: "src/catalog.js · tests/app.test.mjs",
    snippet: "normalize('  CƠ SỞ DỮ LIỆU  ') === 'co so du lieu'",
    boundary:
      "Ca thất bại trong phòng thực hành là mẫu học cách đọc lỗi. Lệnh npm test chạy bộ kiểm thử của dự án.",
  },
  {
    title: "Kiểm tra trạng thái dịch vụ",
    instruction:
      "Gọi endpoint sức khỏe ngay bây giờ. So sánh một lần kiểm tra tiến trình với một truy vấn kiểm tra kết nối dữ liệu.",
    cases: ["Kiểm tra tiến trình", "Kiểm tra kết nối SQL"],
    application:
      "Build tạo Worker ES module và đóng gói migration. Endpoint health cung cấp phiên bản ứng dụng, trạng thái và request ID để đối chiếu với log khi điều tra lỗi.",
    file: "scripts/build.mjs · src/worker.js",
    snippet: "GET /api/health\nGET /api/health?check=db",
    boundary:
      "Tài liệu vận hành đi kèm có lệnh kiểm tra, sao lưu SQLite, khôi phục và chạy phiên bản trước. Dockerfile đóng gói máy chủ Node và có healthcheck. Reverse proxy và cảnh báo được giải thích trong bài.",
  },
  {
    title: "Đo độ tương phản chữ",
    instruction:
      "Tính tỉ lệ tương phản theo WCAG từ hai màu. Đổi cặp màu và kiểm tra ngưỡng 4,5:1 cho chữ thường.",
    cases: [
      "Chữ chính trên nền trang",
      "Chữ trắng trên nút xanh",
      "Chữ xám nhạt trên nền trắng",
    ],
    application:
      "Nút có nhãn truy cập, liên kết bỏ qua điều hướng, trạng thái focus và thông báo aria-live. Form giữ nguyên nội dung khi lưu lỗi. Trang tôn trọng tùy chọn giảm chuyển động.",
    file: "public/app.css · src/views.js",
    snippet:
      ".skip:focus{top:1rem}\n@media(prefers-reduced-motion:reduce){ ... }",
    boundary:
      "Bài đo hai màu thuần. Ảnh nền, cỡ chữ và khả năng thao tác bằng bàn phím còn cần kiểm tra trực tiếp trong giao diện.",
  },
  {
    title: "Thử xác thực lại bộ nhớ đệm",
    instruction:
      "Gửi yêu cầu lần đầu, sau đó gửi lại cùng ETag. Quan sát 200 và 304 để xem lúc nào máy chủ có thể bỏ phần thân phản hồi.",
    cases: ["Hai lần đọc với cùng ETag", "Gửi ETag cũ"],
    application:
      "Máy chủ dựng HTML cho từng URL. Trình duyệt bổ sung tìm kiếm và biểu mẫu tương tác. Nội dung danh mục có ETag theo bản build. Trang cá nhân sử dụng private, no-store. Ghi tiến độ dùng UPSERT theo từng trường để giữ các thay đổi đồng thời.",
    file: "src/worker.js · src/progress.js",
    snippet: "request.headers.get('If-None-Match') === etag",
    boundary:
      "Web Atlas dùng một ứng dụng chia module. Queue, hệ thống sự kiện, cân bằng tải và microservices là các tình huống mở rộng được phân tích trong bài học.",
  },
];
