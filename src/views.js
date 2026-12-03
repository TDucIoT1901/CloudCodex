import { chapters, chapterNo, groups, normalize } from "./catalog.js";
import { labs } from "./labs.js";
export const esc = (input) =>
  String(input).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const icon = (name, size = 20) =>
  `<svg class="icon" aria-hidden="true" width="${size}" height="${size}"><use href="/icons.svg#${name}"></use></svg>`;
const navItems = [
  ["/", "layout-dashboard", "Tổng quan"],
  ["/chuong", "library-big", "Thư viện chương"],
  ["/da-luu", "bookmark", "Chương đã lưu"],
  ["/so-tay", "notebook-pen", "Sổ tay của tôi"],
  ["/ung-dung", "files", "Đối chiếu mã nguồn"],
];
function navItem([href, ico, label], path) {
  const active =
    path === href || (href === "/chuong" && path.startsWith("/chuong/"));
  return `<a class="nav-item ${active ? "active" : ""}" href="${href}" ${active ? 'aria-current="page"' : ""}>${icon(ico)}${label}</a>`;
}
export function shell({
  title,
  path,
  body,
  progress = [],
  description = "Học lập trình web qua 11 chương, từ HTTP đến triển khai và vận hành.",
  unavailable = false,
}) {
  const count = progress.filter((p) => p.finished).length;
  const section =
    navItems.find(([href]) => href === path)?.[2] || "Thư viện chương";
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#f6f6f2"><title>${esc(title)} · Web Atlas</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/app.css"><script type="module" src="/client.js"></script></head><body>
    <a class="skip" href="#main">Chuyển đến nội dung</a><aside class="sidebar" id="sidebar"><a href="/" class="brand"><span class="brandmark">${icon("orbit", 28)}</span>Web Atlas<span class="brand-period">.</span></a><nav aria-label="Điều hướng chính"><p class="overline side-label">KHÔNG GIAN HỌC</p>${navItems
      .slice(0, 2)
      .map((i) => navItem(i, path))
      .join("")}<p class="overline side-label second">CÁ NHÂN</p>${navItems
      .slice(2, 4)
      .map((i) => navItem(i, path))
      .join(
        "",
      )}<p class="overline side-label second">TÀI LIỆU</p>${navItem(navItems[4], path)}</nav><div class="side-bottom"><div class="progress-label">${icon("chart-no-axes-column-increasing", 18)} Tiến độ của bạn</div><progress max="11" value="${count}" aria-label="Số chương hoàn thành"></progress><span class="small">${count} / 11 chương hoàn thành</span></div></aside><button type="button" class="backdrop" aria-label="Đóng điều hướng"></button>
    <div class="workspace"><header class="topbar"><button class="menu icon-button" aria-label="Mở điều hướng" aria-controls="sidebar" aria-expanded="false">${icon("menu")}</button><div class="crumb">${icon("layers-2", 16)} <span>Không gian học</span><span>/</span><strong>${section}</strong></div><button class="search-launch" type="button">${icon("search", 17)}<span>Tìm kiếm chương...</span><kbd>/</kbd></button></header><main id="main" class="main" tabindex="-1">${unavailable ? '<p class="notice" role="status">Chưa tải được dữ liệu cá nhân. Hãy tải lại trang để xem tiến độ, chương đã lưu và ghi chú.</p>' : ""}${body}</main><footer><span>Web Atlas</span><span>Sổ tay lập trình web</span></footer></div>
    <dialog id="search-dialog"><form action="/chuong" class="dialog-inner"><div class="row"><h2>Tìm kiếm chương</h2><button type="button" class="icon-button close-search" aria-label="Đóng tìm kiếm">${icon("x")}</button></div><label for="search-all">Tên chương hoặc từ khóa</label><div class="search-line">${icon("search", 18)}<input id="search-all" name="q" autocomplete="off" placeholder="Ví dụ: HTTP, Git, SQL"></div><div id="suggestions"></div></form></dialog><div class="toast" aria-live="polite"></div></body></html>`;
}
function art(ch) {
  let design;
  if (ch.id === 1)
    design = `<div class="globe-diagram"><span class="net-tag one">DNS</span><i></i><div class="wire-globe"><b></b><em></em></div><i></i><span class="net-tag two">HTTP</span></div>`;
  else if (ch.id === 2)
    design = `<div class="window-art"><div class="window-dots">● ● ●</div><div class="fake-ui"><i></i><b></b><b></b></div><span class="code-block">&lt;/&gt;</span></div>`;
  else if (ch.id === 3)
    design = `<div class="server-art">${[1, 2, 3].map(() => "<div><i></i><b></b><b></b></div>").join("")}</div>`;
  else
    design = `<div class="topic-art">${icon(ch.icon, 57)}<span>${ch.tag}</span></div>`;
  return `<div class="art art-${ch.id}" aria-hidden="true"><div class="art-inner">${design}</div></div>`;
}
export function card(ch, p = {}) {
  const search = normalize([ch.name, ch.desc, ch.tag, ch.group].join(" "));
  return `<article class="chapter-card" data-group="${ch.group}" data-search="${esc(search)}"><a class="card-link" href="/chuong/${ch.id}">${art(ch)}<div class="card-copy"><div class="card-kicker">CHƯƠNG ${chapterNo(ch.id)}<span> / </span>${ch.group}</div><h3>${ch.name}</h3><p>${ch.desc}</p><div class="card-meta">${icon("clock-3", 14)} ${ch.minutes} phút ${p.finished ? '<span class="complete-tag">Đã hoàn thành</span>' : ""}</div></div></a><button type="button" class="save-card ${p.bookmarked ? "saved" : ""}" data-bookmark="${ch.id}" aria-pressed="${!!p.bookmarked}" aria-label="${p.bookmarked ? "Bỏ lưu" : "Lưu"} chương ${ch.id}">${icon("bookmark", 16)}</button></article>`;
}
export function library({
  progress,
  q = "",
  group = "",
  home = false,
  bookmarks = false,
}) {
  const rows = chapters
    .filter(
      (ch) =>
        !bookmarks || progress.some((p) => p.chapter === ch.id && p.bookmarked),
    )
    .filter(
      (ch) =>
        (!group || ch.group === group) &&
        normalize([ch.name, ch.desc, ch.tag, ch.group].join(" ")).includes(
          normalize(q),
        ),
    );
  const heading = home
    ? "Bản đồ kiến thức"
    : bookmarks
      ? "Chương đã lưu"
      : "Thư viện chương";
  const h = home ? "h2" : "h1";
  const link = (g) => "/chuong" + (g ? "?nhom=" + encodeURIComponent(g) : "");
  return `<section class="library" id="thu-vien"><div class="library-heading"><div><div class="overline"><i></i> THƯ VIỆN HỌC TẬP</div><${h}>${heading}</${h}></div><span class="total"><b data-total>${rows.length}</b> chương</span></div>${bookmarks ? "" : `<div class="filter-bar"><nav class="filters" aria-label="Lọc nhóm chương">${["", ...groups].map((g) => `<a href="${link(g)}" data-filter="${g}" class="${g === group ? "chosen" : ""}" ${g === group ? 'aria-current="true"' : ""}>${g || "Tất cả"}</a>`).join("")}</nav>${home ? "" : `<form action="/chuong" class="inline-search">${icon("search", 17)}<input aria-label="Tìm chương" name="q" placeholder="Tìm chương" value="${esc(q)}">${group ? `<input type="hidden" name="nhom" value="${esc(group)}">` : ""}</form>`}</div>`}${q ? `<p>Kết quả cho “${esc(q)}” · <a href="/chuong">Xóa tìm kiếm</a></p>` : ""}<div class="cards">${rows
    .map((ch) =>
      card(
        ch,
        progress.find((p) => p.chapter === ch.id),
      ),
    )
    .join(
      "",
    )}</div>${!rows.length ? `<div class="empty">${icon(bookmarks ? "bookmark" : "search", 32)}<h3>${bookmarks ? "Bạn chưa lưu chương nào" : "Chưa tìm thấy chương phù hợp"}</h3><p>${bookmarks ? "Chạm vào biểu tượng đánh dấu trên thẻ chương để lưu vào đây." : "Thử từ khóa khác hoặc xem lại toàn bộ thư viện."}</p><a class="button dark" href="/chuong">Xem thư viện</a></div>` : ""}</section>`;
}
export function home(progress) {
  const done = progress.filter((p) => p.finished).length;
  const next =
    chapters.find(
      (ch) => !progress.some((p) => p.chapter === ch.id && p.finished),
    ) || chapters[0];
  return `<section class="hero"><img class="hero-art" src="/hero.webp" alt="" fetchpriority="high"><div class="hero-content"><div class="hero-kicker">${icon("book-open", 16)} SỔ TAY TƯƠNG TÁC</div><h1>Lập trình web<br>qua 11 chương.</h1><p>Từ yêu cầu HTTP đầu tiên đến ứng dụng chạy trên máy chủ. Học bằng cách tự tay thử từng bước.</p><a class="button light" href="/chuong/${next.id}">${icon(done === 11 ? "rotate-ccw" : "play", 15)} ${done === 11 ? "Ôn lại từ đầu" : done ? "Tiếp tục học" : "Bắt đầu học"}</a></div></section>
  <div class="stats"><div><span class="metric-icon blue">${icon("library-big")}</span><div><b>11</b><span>Chương kiến thức</span></div></div><div><span class="metric-icon apricot">${icon("flask-conical")}</span><div><b>11</b><span>Bài thực hành</span></div></div><div><span class="metric-icon sage">${icon("circle-check-big")}</span><div><b>${done}<small> / 11</small></b><span>Đã hoàn thành</span></div></div></div>${library({ progress, home: true })}`;
}
export function notebook(progress) {
  const notes = progress.filter((p) => p.note);
  return `<div class="overline"><i></i> CÁ NHÂN</div><h1>Sổ tay của tôi</h1>${notes.length ? `<div class="note-grid">${notes.map((p) => `<article class="note"><span class="overline">CHƯƠNG ${chapterNo(p.chapter)}</span><h2><a href="/chuong/${p.chapter}#ghi-chu">${esc(chapters[p.chapter - 1].name)}</a></h2><p>${esc(p.note)}</p></article>`).join("")}</div>` : `<div class="empty">${icon("notebook-pen", 32)}<h2>Trang ghi chú đầu tiên của bạn</h2><p>Mở một chương và ghi lại điều bạn vừa thử ở mục Ghi chú.</p><a class="button dark" href="/chuong">Chọn chương học</a></div>`}`;
}
export function lessonView(lesson, record = {}) {
  const ch = chapters[lesson.id - 1],
    lab = labs[ch.id - 1];
  return `<a class="backlink" href="/chuong">Thư viện chương</a><div class="lesson-top"><div class="overline"><i></i> CHƯƠNG ${chapterNo(ch.id)} / 11</div><h1>${ch.name}</h1><p class="intro">${esc(lesson.summary)}</p><div class="lesson-meta"><span>${icon("clock-3", 16)} ${ch.minutes} phút</span><span>${icon("layers-2", 16)} ${ch.group}</span><button data-bookmark="${ch.id}" aria-pressed="${!!record.bookmarked}" class="text-save">${icon("bookmark", 16)}<span>${record.bookmarked ? "Đã lưu" : "Lưu chương"}</span></button></div></div>
 <div class="lesson-layout"><div class="lesson-body"><section id="kien-thuc"><h2>Kiến thức cốt lõi</h2>${lesson.concepts.map((c, i) => `<details ${i === 0 ? "open" : ""}><summary>${esc(c.name)}</summary><p>${esc(c.explanation)}</p></details>`).join("")}</section>
 <section id="thuc-hanh"><div class="overline"><i></i> PHÒNG THỰC HÀNH</div><h2>${esc(lab.title)}</h2><p>${esc(lab.instruction)}</p><form class="lab-box" data-lab="${ch.id}"><label for="scenario">Kịch bản</label><select id="scenario" name="scenario">${lab.cases.map((c, i) => `<option value="${i}">${esc(c)}</option>`).join("")}</select><button class="button dark" type="submit">${icon("play", 15)} Chạy thử</button><output class="lab-output" aria-live="polite"></output></form><h3>Thử tiếp</h3><p>${esc(lesson.exercise)}</p></section>
 <section id="ung-dung"><h2>Ứng dụng trong Web Atlas</h2><p>${esc(lab.application)}</p><code class="filepath">${esc(lab.file)}</code><pre class="code-sample"><code>${esc(lab.snippet)}</code></pre><p class="muted">${esc(lab.boundary)}</p></section>
 <section id="tu-kiem-tra"><h2>Tự kiểm tra</h2><form class="quiz" data-quiz="${ch.id}"><fieldset><legend>${esc(lesson.question)}</legend>${lesson.options.map((o, i) => `<label><input required name="answer" type="radio" value="${i}"> ${esc(o)}</label>`).join("")}</fieldset><button class="button dark">Kiểm tra đáp án</button><output class="quiz-output" aria-live="polite">${record.finished ? "Bạn đã hoàn thành chương này." : ""}</output></form></section>
 <section id="ghi-chu"><h2>Ghi chú của tôi</h2><form data-note="${ch.id}"><label for="note">Điều bạn muốn nhớ</label><textarea id="note" maxlength="2000" rows="4" placeholder="Ghi lại kết quả hoặc một câu hỏi...">${esc(record.note || "")}</textarea><button class="button outline">Lưu ghi chú</button><output aria-live="polite"></output></form></section><section><h2>Tài liệu tham khảo</h2><ul>${lesson.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noreferrer">${esc(s.label)}</a></li>`).join("")}</ul></section><div class="next-prev">${ch.id > 1 ? `<a href="/chuong/${ch.id - 1}">Chương trước</a>` : ""}${ch.id < 11 ? `<a class="button dark" href="/chuong/${ch.id + 1}">Chương kế tiếp</a>` : '<a class="button dark" href="/">Về tổng quan</a>'}</div></div><nav class="toc" aria-label="Trong chương này"><p class="overline">TRONG CHƯƠNG NÀY</p>${[
   ["kien-thuc", "Kiến thức cốt lõi"],
   ["thuc-hanh", "Thực hành"],
   ["ung-dung", "Ứng dụng trong Web Atlas"],
   ["tu-kiem-tra", "Tự kiểm tra"],
   ["ghi-chu", "Ghi chú"],
 ]
   .map(([a, b]) => `<a href="#${a}">${b}</a>`)
   .join("")}</nav></div>`;
}
export function implementation(lessons) {
  const toc = chapters
    .map(
      (ch) =>
        `<a href="#phan-${ch.id}"><span>${chapterNo(ch.id)}</span> ${esc(ch.name)}</a>`,
    )
    .join("");
  const rows = chapters
    .map((ch, i) => {
      const lab = labs[i],
        l = lessons[i];
      return `<section class="evidence" id="phan-${ch.id}"><div class="overline"><i></i> CHƯƠNG ${chapterNo(ch.id)}</div><h2>${esc(ch.name)}</h2><p>${esc(lab.application)}</p><code class="filepath">${esc(lab.file)}</code><h3>Kiểm chứng trên ứng dụng</h3><p>${esc(lab.instruction)}</p><h3>Nội dung trong chương</h3><ul>${l.concepts.map((c) => `<li>${esc(c.name)}</li>`).join("")}</ul><p class="muted">${esc(lab.boundary)}</p><a class="button outline" href="/chuong/${ch.id}#thuc-hanh">Mở bài thực hành</a></section>`;
    })
    .join("");
  return `<div class="overline"><i></i> TÀI LIỆU ỨNG DỤNG</div><h1 class="report-title">Đối chiếu mã nguồn</h1><p class="intro">Theo dấu từng kiến thức từ bài học đến tệp mã và hành vi có thể tự kiểm tra.</p><div class="report-layout"><nav class="report-toc" aria-label="Chọn phần đối chiếu"><h2>11 phần trong sản phẩm</h2>${toc}</nav><div>${rows}</div></div>`;
}
