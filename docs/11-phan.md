# 11 phần lập trình web trong Web Atlas

Mở đường dẫn /chuong/1 đến /chuong/11 để thử trực tiếp. Các mục bên dưới ghi rõ những gì sản phẩm dùng, thao tác kiểm chứng và các chủ đề mở rộng trong bài học.

## 1. Cách web hoạt động

**Trong ứng dụng.** Trình duyệt yêu cầu một URL cùng nguồn. Worker định tuyến theo pathname, trả JSON và Content-Type. Trang chương nhận HTML đã dựng sẵn để màn hình đọc được nội dung ngay khi tải.

**Mã nguồn.** `src/worker.js`

**Cách kiểm chứng.** Chọn tài nguyên rồi gửi yêu cầu từ trình duyệt. Quan sát URL, mã trạng thái, loại nội dung và thời gian phản hồi đo tại thiết bị.

**Kịch bản.** Đọc chương đầu tiên · Tìm một chương chưa tồn tại

**Phạm vi.** HTTPS, domain và chứng chỉ TLS do nền tảng lưu trữ vận hành. Thời gian hiển thị trong bài thực hành bao gồm cả độ trễ mạng.

### Chi tiết kiến thức

- **URL, domain và hosting.** Trong https://example.org/bai-hoc?phan=1, example.org là tên miền, /bai-hoc là đường dẫn và phan=1 là tham số truy vấn. Hosting cung cấp nơi chạy dịch vụ hoặc lưu tệp mà URL trỏ tới. Phần sau dấu # dùng ở trình duyệt và không được gửi trong yêu cầu HTTP.

- **Client, DNS và TLS.** Trình duyệt đóng vai trò client. Khi cần tìm địa chỉ IP của tên miền, nó dùng kết quả DNS đã lưu hoặc nhờ bộ phân giải DNS. Với HTTPS, trình duyệt kiểm tra chứng chỉ TLS cho tên miền và thiết lập kết nối mã hóa trước khi trao đổi nội dung.

- **Request và response.** Client gửi phương thức, đường dẫn, header và đôi khi có body. Máy chủ xử lý yêu cầu, có thể đọc cơ sở dữ liệu rồi trả mã trạng thái, header và nội dung. Một trang thường cần nhiều trao đổi để lấy HTML, CSS, JavaScript, phông chữ hoặc JSON.

- **Cookie và cache.** Cookie phiên giúp máy chủ liên kết những yêu cầu liên tiếp với cùng một phiên. Cache giữ bản sao phản hồi theo chỉ dẫn Cache-Control. Khi cần xác thực lại bản sao có ETag, trình duyệt có thể gửi If-None-Match và nhận 304 để dùng lại nội dung cũ.

- **Từ HTML đến điểm ảnh.** Trình duyệt phân tích HTML thành DOM, đọc CSS để tính kiểu, xác định kích thước và vị trí rồi vẽ. JavaScript có thể xử lý sự kiện, lấy thêm dữ liệu và cập nhật một phần DOM sau lần hiển thị đầu.

**Bài tập.** Mở Network trong công cụ nhà phát triển trước khi tải lại trang. Chọn yêu cầu loại Document, ghi phương thức, mã trạng thái và Content-Type. Tìm một yêu cầu CSS hoặc JavaScript đi cùng rồi giải thích trình duyệt dùng hai phản hồi đó vào việc gì.

**Đọc thêm.** [MDN · Cách web hoạt động](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works) · [MDN · HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)

## 2. Frontend và tương tác

**Trong ứng dụng.** Trang dùng thẻ main, nav, article và form có nhãn. CSS Grid sắp các thẻ thành cột, Flexbox căn thanh điều hướng. JavaScript xử lý sự kiện, gọi fetch và cập nhật thông báo qua DOM.

**Mã nguồn.** `public/app.css`

**Cách kiểm chứng.** Đổi vùng chứa rồi quan sát số cột của một CSS Grid thật. Thử thu nhỏ cửa sổ để so sánh với thư viện chương.

**Kịch bản.** Vùng rộng 560 px · Vùng hẹp 240 px

**Phạm vi.** Web Atlas dùng JavaScript module và HTML dựng trên máy chủ. TypeScript, React, Vue và Angular là các lựa chọn được giải thích trong nội dung học.

### Chi tiết kiến thức

- **HTML có ngữ nghĩa.** Dùng main cho nội dung chính, nav cho điều hướng, a cho liên kết và button cho hành động. Một label liên kết với ô tìm kiếm cho người dùng biết cần nhập gì. Ảnh truyền tải thông tin cần văn bản thay thế có cùng mục đích.

- **CSS và bố cục thích ứng.** Selector chọn phần tử để áp dụng kiểu. Box model tính vùng nội dung, padding, border và margin. Flexbox phù hợp với dãy nút một chiều, Grid với lưới thẻ nhiều hàng và cột. Cho phép lưới co lại và tôn trọng prefers-reduced-motion khi thêm chuyển động.

- **JavaScript, DOM và bất đồng bộ.** Biến lưu chuỗi tìm kiếm, mảng chứa các object bài học và hàm lọc trả danh sách khớp. Trình xử lý sự kiện input cập nhật DOM. Khi dùng fetch, cần xử lý cả kết nối thất bại lẫn phản hồi HTTP báo lỗi như 404.

- **TypeScript và thư viện giao diện.** Kiểu Lesson quy định dạng của id, tiêu đề và mảng khái niệm. TypeScript phát hiện nhiều lỗi khi biên dịch, còn dữ liệu JSON nhận qua mạng vẫn cần kiểm tra lúc chạy. React, Vue và Angular đều có cách tổ chức màn hình thành các thành phần tái sử dụng.

- **State và routing.** State lưu dữ liệu thay đổi như từ khóa, bài đang mở hay kết quả chấm. Routing liên kết bài học với URL để có thể tải lại, chia sẻ liên kết và dùng nút Quay lại. Nếu lưu cùng một dữ liệu ở cả URL lẫn state, cần quy định nguồn giá trị chính.

- **Khả năng truy cập và tốc độ.** Kiểm tra phím Tab, Enter, thứ tự focus và tên đọc được của từng nút. Khai báo kích thước ảnh để hạn chế dịch chuyển bố cục, tải ảnh nằm ngoài màn hình khi cần và trì hoãn mã chưa cần cho lần hiển thị đầu.

**Bài tập.** Thiết kế một danh sách ba bài bằng HTML và thêm ô lọc theo tiêu đề. Dùng Tab để đến ô nhập, gõ một từ không khớp rồi xóa từ đó. Kết quả cần có thông báo danh sách trống và khôi phục đủ ba bài khi xóa.

**Đọc thêm.** [MDN · Học phát triển web](https://developer.mozilla.org/en-US/docs/Learn_web_development) · [TypeScript · Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

## 3. Backend và nghiệp vụ

**Trong ứng dụng.** Worker tách route khỏi service lưu tiến độ. Hàm validateChange kiểm tra kiểu và độ dài, rồi bộ xử lý lỗi trả mã HTTP kèm hướng dẫn tiếng Việt. Mỗi request có mã theo dõi.

**Mã nguồn.** `src/progress.js`

**Cách kiểm chứng.** Gửi dữ liệu mẫu tới service kiểm tra của máy chủ. Service dùng cùng hàm xác thực với ghi chú thật nhưng bài thử không ghi vào sổ tay.

**Kịch bản.** Ghi chú hợp lệ · Ghi chú vượt 2.000 ký tự · Dữ liệu sai kiểu

**Phạm vi.** Ứng dụng này lưu văn bản. Tải tệp, lịch chạy và email được giải thích bằng tình huống trong bài đọc.

### Chi tiết kiến thức

- **Route, middleware, controller và service.** Route ghép phương thức và đường dẫn với tác vụ. Middleware có thể gắn mã yêu cầu và đọc phiên. Controller đọc dữ liệu đầu vào và tạo phản hồi. Service thực hiện nghiệp vụ, chẳng hạn chỉ đánh dấu một bài thuộc danh mục hiện hành.

- **Kiểm tra dữ liệu, quyền và lỗi.** Kiểm tra kiểu, độ dài và phạm vi trước khi ghi. Với tài khoản đăng ký hoặc đăng nhập, lấy người dùng từ phiên đã xác thực, sau đó kiểm tra quyền trên bản ghi. Log mã yêu cầu và loại lỗi để truy vết, còn thông báo cho người học nên hướng dẫn cách khắc phục.

- **Tải lên, lưu và phục vụ tệp.** Đặt giới hạn kích thước, kiểm tra định dạng thực tế và sinh tên lưu trữ trên máy chủ. Gắn tệp với chủ sở hữu. Khi tải tệp riêng tư về, máy chủ phải kiểm tra người yêu cầu có quyền đọc.

- **Phân trang, lọc và tìm kiếm.** Áp dụng bộ lọc trước phân trang và dùng thứ tự ổn định, chẳng hạn sắp theo ngày rồi theo id. Giới hạn số mục mỗi lần. Khi có nhiều bản ghi mới được thêm, cursor theo thứ tự sắp xếp giúp tránh bỏ sót hoặc lặp kết quả.

- **Tác vụ nền và cấu hình.** Sau khi lưu tiến độ, có thể xếp việc gửi email tổng kết vào hàng đợi. Worker đọc việc, ghi kết quả và xử lý lần thử lại. Lịch chạy cần xác định múi giờ. Nạp khóa dịch vụ và cấu hình môi trường từ nơi lưu bí mật của máy chủ.

**Bài tập.** Vẽ luồng ghi tiến độ cho bài số 3. Ghi ai kiểm tra phiên, ai xác nhận bài tồn tại và ai ghi dữ liệu. Lập ba hàng kết quả mong đợi cho người dùng hợp lệ, yêu cầu thiếu phiên và yêu cầu trỏ tới bài không tồn tại.

**Đọc thêm.** [MDN · Lập trình phía máy chủ](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side) · [The Twelve-Factor App · Config](https://12factor.net/config)

## 4. Cơ sở dữ liệu và lưu trữ

**Trong ứng dụng.** Bảng chapters giữ tên chương. Bảng progress dùng khóa chính ghép owner và chapter, khóa ngoại tới chapters, cùng index cho lịch sử cập nhật. Hai lệnh ghi nằm trong cùng một transaction.

**Mã nguồn.** `db/schema.js`, `src/progress.js`

**Cách kiểm chứng.** Chạy một truy vấn đã định nghĩa trên dữ liệu học tập của bạn. Lưu chương hoặc hoàn thành một bài rồi chạy lại để so sánh kết quả.

**Kịch bản.** Đếm chương đã hoàn thành · Xem các chương đã lưu · Đọc ba lần cập nhật gần nhất

**Phạm vi.** D1 lưu dữ liệu trên bản triển khai. SQLite dùng cùng migration khi chạy trên máy. NoSQL, ORM và chiến lược cache được đối chiếu trong bài đọc.

### Chi tiết kiến thức

- **SQL, khóa và JOIN.** Có thể dùng ba bảng users, lessons và progress. PRIMARY KEY xác định duy nhất một hàng. Hai FOREIGN KEY trong progress tham chiếu người dùng và bài học. SELECT kết hợp JOIN lấy tiêu đề bài cùng trạng thái hoàn thành của từng người.

- **Ràng buộc, index và transaction.** UNIQUE(user_id, lesson_id) ngăn trùng tiến độ. Một index phù hợp giúp giảm số hàng phải đọc khi lọc theo người học. Transaction gom các thay đổi liên quan để chúng cùng hoàn tất hoặc cùng được hủy khi gặp lỗi.

- **NoSQL và mô hình truy cập.** Document lưu nhóm trường thường được đọc cùng nhau, key-value truy xuất theo khóa và graph thể hiện quan hệ nhiều bước. Chọn mô hình theo câu hỏi cần trả lời, tần suất cập nhật và yêu cầu nhất quán giữa các bản sao.

- **Cache và dữ liệu cũ.** Danh mục ít thay đổi có thể được lưu theo khóa với thời gian hết hạn. Khi sửa tiêu đề, xóa hoặc cập nhật khóa tương ứng. Trong khoảng trước khi cache hết hạn, người đọc vẫn có thể thấy nội dung cũ nếu ứng dụng chưa làm mới.

- **Migration, sao lưu và ORM.** Migration ghi lại từng thay đổi lược đồ để các môi trường theo cùng phiên bản. Thử khôi phục bản sao vào cơ sở dữ liệu riêng rồi kiểm tra ràng buộc và số bản ghi. ORM tạo truy vấn từ mô hình đối tượng; xem SQL sinh ra và kế hoạch truy vấn để tìm đoạn chậm.

**Bài tập.** Trên giấy hoặc SQLite, tạo bảng progress có hai cột user_id và lesson_id với khóa duy nhất kết hợp. Thử thêm hai lần cặp (7, 4) rồi thêm (8, 4). Dự đoán hàng nào được lưu và đối chiếu với mục tiêu mỗi người có một tiến độ cho mỗi bài.

**Đọc thêm.** [SQLite · Ràng buộc bảng](https://www.sqlite.org/lang_createtable.html) · [PostgreSQL · Hướng dẫn SQL](https://www.postgresql.org/docs/current/tutorial-sql.html)

## 5. API và giao tiếp HTTP

**Trong ứng dụng.** GET /api/chapters hỗ trợ q, page và limit. GET /api/chapters/:id trả chi tiết. PATCH /api/me/chapters/:id nhận một thay đổi và kiểm tra quyền sở hữu trên máy chủ.

**Mã nguồn.** `src/worker.js`

**Cách kiểm chứng.** Đọc danh sách đã phân trang hoặc một bản ghi. Kiểm tra mã phản hồi và các trường JSON để hiểu hợp đồng API.

**Kịch bản.** Danh sách trang 2, mỗi trang 3 chương · Chi tiết chương 5 · Tham số phân trang sai

**Phạm vi.** Luồng học dùng HTTP theo yêu cầu. Bài đọc mô tả khi nào cần WebSocket, SSE và giới hạn tần suất cho API.

### Chi tiết kiến thức

- **Tài nguyên và phương thức REST.** Với bộ ghi chú học tập, GET /api/notes đọc danh sách và POST /api/notes tạo ghi chú. GET, PATCH và DELETE trên /api/notes/42 lần lượt đọc, sửa một phần và xóa ghi chú số 42. Đường dẫn cùng phương thức xác định thao tác.

- **Header, JSON và mã trạng thái.** Content-Type mô tả dạng dữ liệu gửi, Accept mô tả dạng client muốn nhận. Một lần tạo thành công thường có 201 và có thể kèm Location. 200 trả kết quả, 204 không có body, 400 báo yêu cầu sai và 404 cho biết tài nguyên không tìm thấy.

- **Xác thực và hạn mức.** API riêng tư kiểm tra phiên hoặc token rồi xét quyền cho tài nguyên cụ thể. Khi vượt hạn mức, máy chủ có thể trả 429 và chỉ dẫn Retry-After. Client cần tôn trọng khoảng chờ và tránh tự động lặp thao tác tạo gây trùng dữ liệu.

- **Tài liệu và dữ liệu thời gian thực.** Hợp đồng API mô tả trường bắt buộc, kiểu, cách phân trang và ví dụ cho các trường hợp lỗi. Server-Sent Events truyền sự kiện theo một chiều từ máy chủ, phù hợp cho tiến độ công việc. WebSocket duy trì kênh hai chiều cho trao đổi liên tục.

**Bài tập.** Viết hợp đồng cho thao tác sửa tiêu đề của ghi chú 42. Ghi phương thức, URL, Content-Type, body JSON mẫu và hai phản hồi cho tên hợp lệ hoặc tên rỗng. Xác định frontend phải đọc trường nào khi hiển thị lỗi.

**Đọc thêm.** [MDN · HTTP reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference) · [OpenAPI Initiative · Đặc tả API](https://spec.openapis.org/oas/latest.html)

## 6. Bảo mật ứng dụng

**Trong ứng dụng.** Máy chủ lấy danh tính từ cổng đăng nhập Sites. Truy vấn tiến độ luôn ràng buộc owner. Yêu cầu ghi phải cùng origin và có JSON. Dữ liệu người dùng được escape trước khi đặt trong HTML.

**Mã nguồn.** `src/worker.js`, `src/views.js`

**Cách kiểm chứng.** Xem các thuộc tính phản hồi bảo vệ dữ liệu cá nhân hoặc so sánh với tài nguyên nội dung được phép tái sử dụng.

**Kịch bản.** Tiến độ của phiên hiện tại · Dữ liệu chương học

**Phạm vi.** Bản chạy trên máy dùng cookie HttpOnly đã ký để cấp sổ tay theo trình duyệt. Sites quản lý đăng nhập trên bản riêng tư. Ứng dụng không thu thập mật khẩu.

### Chi tiết kiến thức

- **Xác thực và phân quyền.** Xác thực xác định người đang gửi yêu cầu. Phân quyền quyết định người đó được đọc, sửa hoặc xóa tài nguyên nào. Kiểm tra cả hai ở backend cho từng thao tác với dữ liệu riêng tư. Giao diện có thể ẩn nút để người dùng dễ hiểu quyền của mình.

- **Mật khẩu, session và token.** Băm mật khẩu bằng thuật toán chuyên dụng như Argon2id cùng salt riêng. Sau đăng nhập, máy chủ có thể cấp mã phiên ngẫu nhiên. Cookie phiên nên có Secure, HttpOnly và SameSite phù hợp. Xoay mã phiên khi đăng nhập và vô hiệu hóa nó khi đăng xuất.

- **SQL injection và XSS.** Dùng câu SQL tham số hóa để truyền giá trị của người dùng. Trong giao diện, đặt văn bản do người dùng nhập bằng textContent hoặc cơ chế escape mặc định của framework. Nếu chấp nhận HTML phong phú, cần bộ lọc theo danh sách cho phép phù hợp với ngữ cảnh.

- **CSRF, HTTPS và CORS.** Khi trình duyệt tự gửi cookie, yêu cầu thay đổi dữ liệu cần cơ chế chống CSRF phù hợp như token hoặc kiểm tra Origin. HTTPS bảo vệ dữ liệu khi truyền. CORS kiểm soát khi nào mã ở origin khác được đọc phản hồi, còn backend vẫn phải kiểm tra quyền.

- **Bí mật và dữ liệu đầu vào.** Giữ khóa ký và mật khẩu dịch vụ ở máy chủ. Kiểm tra kích thước, kiểu và phạm vi dữ liệu trước khi xử lý. Với tệp đính kèm, kiểm tra nội dung thực, cấp tên lưu trữ mới, lưu ngoài vùng chạy mã và xác minh quyền khi phục vụ tệp.

**Bài tập.** Rà soát thiết kế của một biểu mẫu ghi chú cá nhân. Đánh dấu vị trí kiểm tra phiên, quyền sửa ghi chú, độ dài nội dung và cách hiển thị văn bản sau khi lưu. Mỗi kiểm tra cần nêu rõ thực hiện ở trình duyệt hay máy chủ.

**Đọc thêm.** [OWASP · Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · [OWASP · Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

## 7. Git và tổ chức công việc

**Trong ứng dụng.** Mã nguồn, migration và bài kiểm thử được quản lý phiên bản cùng nhau. Thư mục dist được dựng lại từ source, còn cơ sở dữ liệu local nằm ngoài Git.

**Mã nguồn.** `.gitignore`, `package-lock.json`

**Cách kiểm chứng.** Chọn một bước trong ví dụ nhánh tính năng và quan sát quan hệ giữa các commit. Đây là mô hình lịch sử minh họa.

**Kịch bản.** Tạo nhánh feature/notes · Thêm commit trên nhánh · Hợp nhất sau review

**Phạm vi.** Phòng thực hành hiển thị các đồ thị mẫu. Quy trình pull request và xử lý conflict được mô tả trong phần kiến thức.

### Chi tiết kiến thức

- **Working tree, staging và commit.** git init tạo kho mới. git status liệt kê tệp đã đổi, git diff cho xem nội dung thay đổi và git add chọn phần sẽ ghi. Kiểm tra git diff --staged trước git commit để mỗi commit ghi lại một thay đổi có mục đích rõ ràng.

- **Branch, remote và đồng bộ.** git switch -c feature/search tạo nhánh cho tính năng tìm kiếm. Remote là kho dùng chung. git fetch tải thông tin mới để so sánh, git pull kết hợp thay đổi từ xa theo cấu hình, git push đưa commit của nhánh lên remote.

- **Merge và giải quyết conflict.** Merge kết hợp hai nhánh có chung lịch sử. Khi hai thay đổi chồng lên cùng vùng, Git có thể yêu cầu người thực hiện chọn nội dung cuối. Đọc cả hai ý định, sửa trên tệp, chạy kiểm tra, dùng git add rồi hoàn tất merge.

- **Pull request và code review.** Pull request trình bày vấn đề, thay đổi và cách người khác kiểm chứng. Người review xem diff, kiểm tra trường hợp biên và chất lượng thiết kế. Các lệnh kiểm tra tái lập được giúp đồng đội xác nhận trước khi nhập vào nhánh chung.

- **Terminal, package và định dạng.** Terminal cho phép lặp lại quy trình bằng lệnh. Khai báo phụ thuộc trong manifest, lưu phiên bản giải quyết trong lockfile rồi dùng trình quản lý package tương ứng. Thống nhất công cụ định dạng để diff tập trung vào thay đổi hành vi.

**Bài tập.** Trong một thư mục thử nghiệm, khởi tạo kho và commit một README. Tạo nhánh feature/search, sửa một dòng, xem git diff rồi thêm vào staging. Dùng git diff --staged để viết mô tả commit dựa trên đúng nội dung sẽ lưu.

**Đọc thêm.** [Pro Git · Sách chính thức](https://git-scm.com/book/en/v2) · [Git · git-diff](https://git-scm.com/docs/git-diff)

## 8. Kiểm thử và sửa lỗi

**Trong ứng dụng.** Tìm kiếm dùng cùng hàm normalize trên máy chủ và trình duyệt. Bộ kiểm thử Node còn chạy handler với SQLite thật để kiểm tra lưu tiến độ, cô lập người học và xử lý lỗi.

**Mã nguồn.** `src/catalog.js`, `tests/app.test.mjs`

**Cách kiểm chứng.** So sánh kết quả chuẩn hóa từ khóa với giá trị mong đợi. Ca cố ý sai giúp bạn đọc thông báo lỗi và phân biệt expected với actual.

**Kịch bản.** Từ có dấu tiếng Việt · Khoảng trắng và chữ hoa · Ca có kỳ vọng sai

**Phạm vi.** Ca thất bại trong phòng thực hành là mẫu học cách đọc lỗi. Lệnh npm test chạy bộ kiểm thử của dự án.

### Chi tiết kiến thức

- **Unit test.** Tách một quy tắc có đầu vào và đầu ra rõ ràng, chẳng hạn tính số bài đã hoàn thành từ danh sách id. Kiểm tra danh sách rỗng, một id hợp lệ và id xuất hiện lặp. Các kiểm tra này chạy được độc lập với cơ sở dữ liệu.

- **Integration test.** Gửi yêu cầu đến API với cơ sở dữ liệu thử nghiệm. Đọc lại bản ghi sau khi ghi, kiểm tra cả mã HTTP và trạng thái lưu trữ. Dữ liệu thử nghiệm nên tách biệt giữa các lần chạy để kết quả có thể lặp lại.

- **End-to-end test.** Chạy qua trình duyệt như người học thực tế. Mở bài, chọn đáp án, gửi, xem phản hồi, tải lại và kiểm tra dữ liệu dự kiến còn lưu. Kiểm tra thêm hành vi khi yêu cầu thất bại để người dùng có thể thử lại.

- **Debugging và bằng chứng.** Ghi các bước tái hiện, kỳ vọng và kết quả thực tế. Trong DevTools, xem Network để nhận diện yêu cầu lỗi rồi đặt breakpoint tại nơi cập nhật trạng thái. Đối chiếu mã yêu cầu với log máy chủ. Sau khi sửa, bổ sung ca kiểm thử bảo vệ đúng lỗi đó.

- **Luồng mua hàng trong chat gốc.** Kiểm tra giỏ còn hàng, hết hàng và giao dịch thanh toán thất bại. Tạo đơn chỉ chứng minh đơn đã được ghi. Chỉ chuyển trạng thái sang đã thanh toán khi hệ thống nhận xác nhận hợp lệ từ quy trình thanh toán.

**Bài tập.** Viết ba ca kiểm thử cho thao tác đánh dấu đã học. Ca đơn vị đếm danh sách id trùng, ca tích hợp thử ghi cùng bài hai lần, ca trình duyệt tải lại trang sau khi lưu. Ghi rõ đầu vào, bước thực hiện và kết quả có thể quan sát.

**Đọc thêm.** [Node.js · Test runner](https://nodejs.org/api/test.html) · [Playwright · Viết kiểm thử trình duyệt](https://playwright.dev/docs/writing-tests)

## 9. Triển khai và vận hành

**Trong ứng dụng.** Build tạo Worker ES module và đóng gói migration. Endpoint health cung cấp phiên bản ứng dụng, trạng thái và request ID để đối chiếu với log khi điều tra lỗi.

**Mã nguồn.** `scripts/build.mjs`, `src/worker.js`

**Cách kiểm chứng.** Gọi endpoint sức khỏe ngay bây giờ. So sánh một lần kiểm tra tiến trình với một truy vấn kiểm tra kết nối dữ liệu.

**Kịch bản.** Kiểm tra tiến trình · Kiểm tra kết nối SQL

**Phạm vi.** Tài liệu vận hành đi kèm có lệnh kiểm tra, sao lưu SQLite, khôi phục và chạy phiên bản trước. Dockerfile đóng gói máy chủ Node và có healthcheck. Reverse proxy và cảnh báo được giải thích trong bài.

### Chi tiết kiến thức

- **Build và môi trường.** Build chuyển mã nguồn thành tệp có thể triển khai. Gắn mã commit với artifact để tra ngược phiên bản. Các môi trường phát triển, thử nghiệm và vận hành dùng cấu hình thích hợp; giữ bí mật ngoài artifact và kiểm tra cấu hình bắt buộc khi khởi động.

- **Domain, DNS, HTTPS và reverse proxy.** DNS đưa tên miền về địa chỉ hoặc dịch vụ đích. Nền tảng hosting hoặc reverse proxy có thể kết thúc TLS, chuyển yêu cầu đến ứng dụng và phục vụ tệp tĩnh. Kiểm tra tên miền trên chứng chỉ, đường dẫn gốc và một đường dẫn truy cập trực tiếp sau triển khai.

- **Docker và CI/CD.** Dockerfile mô tả cách đóng gói tiến trình với những phụ thuộc cần thiết. Một pipeline CI có thể cài theo lockfile, chạy test rồi build. Bước phát hành CD dùng artifact đã qua kiểm tra, ghi phiên bản và thực hiện phép thử ngắn sau triển khai.

- **Log, metric và cảnh báo.** Log ghi chi tiết từng sự kiện với mã yêu cầu. Metric gộp số liệu như tỷ lệ phản hồi 5xx, số yêu cầu mỗi phút và độ trễ p95. Đặt cảnh báo với ngưỡng, khoảng thời gian và người xử lý. Khi điều tra, liên hệ thời điểm bất thường với lần phát hành gần nhất.

- **Sao lưu, khôi phục và rollback.** Sao lưu bảo vệ dữ liệu; kiểm tra bằng diễn tập khôi phục vào môi trường riêng. Rollback mã ứng dụng cần phiên bản trước còn tương thích với lược đồ dữ liệu. Với migration đổi cấu trúc, có thể thêm cột trước, chuyển dần ứng dụng rồi mới dọn cột cũ.

**Bài tập.** Lập phiếu phát hành gồm mã phiên bản, lệnh build, hai kiểm tra sau phát hành và cách quay lại bản trước. Nếu thay đổi có thêm cột dữ liệu, giải thích phiên bản cũ còn chạy được trong trường hợp nào.

**Đọc thêm.** [Docker · Tổng quan Dockerfile](https://docs.docker.com/build/concepts/dockerfile/) · [OpenTelemetry · Tín hiệu quan sát](https://opentelemetry.io/docs/concepts/signals/)

## 10. Thiết kế và chất lượng sản phẩm

**Trong ứng dụng.** Nút có nhãn truy cập, liên kết bỏ qua điều hướng, trạng thái focus và thông báo aria-live. Form giữ nguyên nội dung khi lưu lỗi. Trang tôn trọng tùy chọn giảm chuyển động.

**Mã nguồn.** `public/app.css`, `src/views.js`

**Cách kiểm chứng.** Tính tỉ lệ tương phản theo WCAG từ hai màu. Đổi cặp màu và kiểm tra ngưỡng 4,5:1 cho chữ thường.

**Kịch bản.** Chữ chính trên nền trang · Chữ trắng trên nút xanh · Chữ xám nhạt trên nền trắng

**Phạm vi.** Bài đo hai màu thuần. Ảnh nền, cỡ chữ và khả năng thao tác bằng bàn phím còn cần kiểm tra trực tiếp trong giao diện.

### Chi tiết kiến thức

- **Bố cục và typography.** Nhóm nhãn với trường nhập, để khoảng cách lớn hơn giữa các nhóm nhiệm vụ. Dùng kích thước và độ đậm để phân cấp tiêu đề với nội dung. Màu trạng thái cần có chữ hoặc biểu tượng đi kèm để người dùng hiểu ngay cả khi khó phân biệt màu.

- **Responsive và accessibility.** Bố cục cần hoạt động khi màn hình hẹp, chữ phóng to và người dùng chỉ dùng bàn phím. Giữ focus nhìn thấy, thứ tự tab hợp lý, vùng bấm dễ thao tác và tên truy cập mô tả đúng hành động. Kiểm tra trên màn hình thực hoặc chế độ thiết bị.

- **Trạng thái tải, trống, lỗi và thành công.** Khi đang tải, báo tác vụ nào đang diễn ra. Khi truy vấn không có kết quả, chỉ cách đổi bộ lọc. Khi lỗi, giữ dữ liệu vừa nhập và cung cấp cách thử lại. Chỉ báo thành công sau khi thao tác cần thiết thực sự hoàn tất.

- **Biểu mẫu và thông báo lỗi.** Đặt label hiển thị thường xuyên, mô tả định dạng trước khi người dùng nhập. Khi sai, gắn thông báo cụ thể với trường liên quan, chẳng hạn yêu cầu tiêu đề dài từ 1 đến 80 ký tự. Đưa focus đến trường lỗi đầu tiên khi phù hợp.

- **SEO và tốc độ.** Nội dung cần được tìm thấy nên có URL ổn định, tiêu đề trang, mô tả và hệ thống heading rõ ràng. Với trang công khai, bảo đảm công cụ tìm kiếm có thể truy cập. Đo tải trang, độ ổn định bố cục và độ trễ tương tác trước khi quyết định tối ưu phần nào.

**Bài tập.** Phác bốn trạng thái của một màn hình tìm bài với cùng một từ khóa. Viết nguyên văn thông báo lúc tải, khi rỗng, khi lỗi mạng và khi thành công. Thu nhỏ màn hình và đọc theo thứ tự tab để kiểm tra người dùng còn thực hiện được bước tiếp theo.

**Đọc thêm.** [W3C WAI · Forms tutorial](https://www.w3.org/WAI/tutorials/forms/) · [web.dev · Web Vitals](https://web.dev/articles/vitals)

## 11. Kiến trúc và kiến thức nâng cao

**Trong ứng dụng.** Máy chủ dựng HTML cho từng URL. Trình duyệt bổ sung tìm kiếm và biểu mẫu tương tác. Nội dung danh mục có ETag theo bản build. Trang cá nhân sử dụng private, no-store. Ghi tiến độ dùng UPSERT theo từng trường để giữ các thay đổi đồng thời.

**Mã nguồn.** `src/worker.js`, `src/progress.js`

**Cách kiểm chứng.** Gửi yêu cầu lần đầu, sau đó gửi lại cùng ETag. Quan sát 200 và 304 để xem lúc nào máy chủ có thể bỏ phần thân phản hồi.

**Kịch bản.** Hai lần đọc với cùng ETag · Gửi ETag cũ

**Phạm vi.** Web Atlas dùng một ứng dụng chia module. Queue, hệ thống sự kiện, cân bằng tải và microservices là các tình huống mở rộng được phân tích trong bài học.

### Chi tiết kiến thức

- **CSR, SSR và trang tĩnh.** Với CSR, JavaScript tạo nội dung chính tại client. SSR tạo HTML khi máy chủ nhận yêu cầu; trang tĩnh tạo HTML trước lúc phục vụ. Có thể kết hợp trang bài học dựng sẵn với thành phần theo dõi tiến độ tải sau khi nhận diện người học.

- **Module và microservices.** Chia mã theo trách nhiệm như danh mục, tiến độ và tài khoản để dễ kiểm thử. Một ứng dụng đơn khối vẫn tổ chức module rõ ràng. Tách thành microservices khi nhu cầu triển khai, mở rộng hoặc quyền sở hữu độc lập đủ bù chi phí giao tiếp và vận hành.

- **Cache, CDN và cân bằng tải.** CDN giữ tệp gần người dùng, đặc biệt hiệu quả với tệp có tên chứa phiên bản. Bộ cân bằng tải phân phối yêu cầu giữa các instance khỏe mạnh. Nếu tiến độ cá nhân nằm trong bộ nhớ của một instance, yêu cầu kế tiếp tới instance khác có thể đọc kết quả khác.

- **Queue và kiến trúc hướng sự kiện.** Một sự kiện hoàn thành bài có thể kích hoạt tác vụ tổng hợp báo cáo. Queue tách thời điểm gửi khỏi thời điểm thực thi. Worker xác nhận việc sau khi xử lý thành công. Dùng id sự kiện hoặc khóa duy nhất để xử lý an toàn khi cùng thông điệp được giao lần nữa.

- **Đồng thời, transaction và nhất quán.** Hai tab có thể gửi yêu cầu hoàn thành cùng bài một lúc. Ràng buộc duy nhất hoặc thao tác ghi nguyên tử bảo vệ quy tắc ngay tại lớp lưu trữ. Khi cập nhật nhiều bảng liên quan, transaction giúp tránh trạng thái chỉ hoàn thành một phần.

- **Mở rộng và chịu lỗi.** Hệ thống phân tán có độ trễ mạng và lỗi từng phần. Đặt timeout, giới hạn số lần thử lại và dùng khoảng chờ tăng dần cho tác vụ phù hợp. Theo dõi độ dài hàng đợi và tuổi của việc cũ nhất để biết worker có theo kịp lưu lượng hay không.

**Bài tập.** Vẽ luồng hoàn thành một bài từ hai tab cùng lúc. Thêm bước phát sự kiện và tác vụ gửi thông báo. Chỉ ra khóa ngăn hai bản ghi tiến độ, thời điểm worker xác nhận việc và cách phát hiện một thông báo đã xử lý.

**Đọc thêm.** [web.dev · Rendering on the web](https://web.dev/articles/rendering-on-the-web) · [Microsoft Learn · Competing Consumers](https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers)
