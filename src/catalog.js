export const groups = ["Nền tảng", "Phát triển", "Vận hành"];
export const chapters = [
  [
    "Web hoạt động thế nào?",
    "Từ một địa chỉ URL đến trang web trên màn hình.",
    0,
    "globe",
    "HTTP / DNS",
    15,
  ],
  [
    "Frontend",
    "Tạo giao diện bằng HTML, CSS và JavaScript.",
    1,
    "panels-top-left",
    "HTML / CSS / JS",
    25,
  ],
  [
    "Backend",
    "Xử lý yêu cầu và nghiệp vụ trên máy chủ.",
    1,
    "server",
    "ROUTE / SERVICE",
    25,
  ],
  [
    "Cơ sở dữ liệu",
    "Tổ chức, truy vấn và lưu dữ liệu bền vững.",
    1,
    "database",
    "SQL / STORAGE",
    25,
  ],
  [
    "Thiết kế API",
    "Kết nối các phần của ứng dụng qua HTTP.",
    1,
    "braces",
    "REST / JSON",
    20,
  ],
  [
    "Bảo mật web",
    "Xác thực danh tính và bảo vệ dữ liệu người học.",
    1,
    "shield-check",
    "AUTH / SESSION",
    25,
  ],
  [
    "Git và cộng tác",
    "Theo dõi thay đổi và phối hợp qua Git.",
    2,
    "git-branch",
    "BRANCH / MERGE",
    20,
  ],
  [
    "Kiểm thử và sửa lỗi",
    "Kiểm tra hành vi và tìm nguyên nhân lỗi.",
    2,
    "flask-conical",
    "TEST / DEBUG",
    20,
  ],
  [
    "Triển khai và vận hành",
    "Từ mã nguồn đến một phiên bản đang chạy.",
    2,
    "cloud-upload",
    "BUILD / DEPLOY",
    25,
  ],
  [
    "Thiết kế sản phẩm",
    "Tạo trải nghiệm dễ đọc và dùng được bằng bàn phím.",
    0,
    "layout-grid",
    "UX / A11Y",
    20,
  ],
  [
    "Kiến thức nâng cao",
    "Rendering, bộ nhớ đệm và tính nhất quán.",
    2,
    "workflow",
    "SSR / CACHE",
    30,
  ],
].map(([name, desc, group, icon, tag, minutes], i) => ({
  id: i + 1,
  name,
  desc,
  group: groups[group],
  icon,
  tag,
  minutes,
}));
export const chapterNo = (id) => String(id).padStart(2, "0");
export function normalize(input) {
  return input
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .trim();
}
