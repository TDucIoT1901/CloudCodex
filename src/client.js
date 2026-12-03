import { chapters, normalize, chapterNo } from "./catalog.js";
const $ = (s) => document.querySelector(s);
const toast = $(".toast");
let timer;
function announce(msg) {
  toast.textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => {
    toast.textContent = "";
  }, 3200);
}
async function patch(id, change) {
  const res = await fetch("/api/me/chapters/" + id, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(change),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Không thể lưu. Hãy thử lại.");
  return data;
}
const menu = $(".menu"),
  sidebar = $("#sidebar");
const mobileNav = window.matchMedia("(max-width:900px)");
function syncNav() {
  sidebar.inert = mobileNav.matches && !sidebar.classList.contains("show");
}
mobileNav.addEventListener("change", () => {
  sidebar.classList.remove("show");
  menu.setAttribute("aria-expanded", "false");
  syncNav();
});
syncNav();
function toggleMenu(open) {
  sidebar.classList.toggle("show", open);
  syncNav();
  menu.setAttribute("aria-expanded", String(open));
  if (open) sidebar.querySelector("a").focus();
  else menu.focus();
}
menu.addEventListener("click", () =>
  toggleMenu(!sidebar.classList.contains("show")),
);
$(".backdrop").addEventListener("click", () => toggleMenu(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sidebar.classList.contains("show"))
    toggleMenu(false);
});
const dialog = $("#search-dialog"),
  input = $("#search-all"),
  list = $("#suggestions");
function suggest() {
  const q = normalize(input.value);
  const hits = chapters.filter((ch) =>
    normalize([ch.name, ch.desc, ch.tag, ch.group].join(" ")).includes(q),
  );
  list.replaceChildren(
    ...hits.map((ch) => {
      const a = document.createElement("a");
      a.href = "/chuong/" + ch.id;
      a.textContent = chapterNo(ch.id) + " · " + ch.name;
      return a;
    }),
  );
  if (!hits.length) list.textContent = "Chưa tìm thấy chương phù hợp.";
}
function openSearch() {
  if (dialog.open) return;
  dialog.showModal();
  suggest();
  input.focus();
}
$(".search-launch").addEventListener("click", openSearch);
$(".close-search").addEventListener("click", () => dialog.close());
input.addEventListener("input", suggest);
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.metaKey &&
    !e.isComposing &&
    !["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)
  ) {
    e.preventDefault();
    openSearch();
  }
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
if (location.pathname === "/") {
  for (const button of document.querySelectorAll("[data-filter]"))
    button.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const group = button.dataset.filter;
      let total = 0;
      for (const card of document.querySelectorAll(".chapter-card")) {
        card.hidden = !!group && group !== card.dataset.group;
        if (!card.hidden) total++;
      }
      for (const item of document.querySelectorAll("[data-filter]")) {
        item.classList.toggle("chosen", item === button);
        item === button
          ? item.setAttribute("aria-current", "true")
          : item.removeAttribute("aria-current");
      }
      $("[data-total]").textContent = total;
    });
}
for (const button of document.querySelectorAll("[data-bookmark]"))
  button.addEventListener("click", async () => {
    const id = button.dataset.bookmark,
      next = button.getAttribute("aria-pressed") !== "true";
    button.disabled = true;
    try {
      await patch(id, { bookmarked: next });
      button.setAttribute("aria-pressed", String(next));
      button.classList.toggle("saved", next);
      button.setAttribute(
        "aria-label",
        (next ? "Bỏ lưu" : "Lưu") + " chương " + id,
      );
      const span = button.querySelector("span");
      if (span) span.textContent = next ? "Đã lưu" : "Lưu chương";
      if (location.pathname === "/da-luu") {
        location.reload();
        return;
      }
      announce(next ? "Đã lưu chương." : "Đã bỏ lưu chương.");
    } catch (e) {
      announce(e.message);
    } finally {
      button.disabled = false;
    }
  });
async function submit(form, callback) {
  const button = form.querySelector("button[type=submit],button:not([type])"),
    out = form.querySelector("output");
  button.disabled = true;
  out.textContent = "Đang xử lý…";
  try {
    await callback(out);
  } catch (e) {
    out.textContent = e.message || "Chưa thể kết nối. Hãy thử lại.";
  } finally {
    button.disabled = false;
  }
}
const note = $("[data-note]");
note?.addEventListener("submit", (e) => {
  e.preventDefault();
  submit(note, async (out) => {
    await patch(note.dataset.note, {
      note: note.querySelector("textarea").value,
    });
    out.textContent = "Đã lưu vào sổ tay.";
  });
});
const quiz = $("[data-quiz]");
quiz?.addEventListener("submit", (e) => {
  e.preventDefault();
  submit(quiz, async (out) => {
    const result = await patch(quiz.dataset.quiz, {
      answer: Number(new FormData(quiz).get("answer")),
    });
    out.textContent = "Chính xác. " + result.rationale;
    const res = await fetch("/api/me/progress");
    if (res.ok) {
      const { items } = await res.json(),
        count = items.filter((p) => p.finished).length;
      $("progress").value = count;
      $(".side-bottom .small").textContent = count + " / 11 chương hoàn thành";
    }
  });
});
const pretty = (value) => JSON.stringify(value, null, 2);
function report(res, ms) {
  return [
    res.url,
    res.status + " " + res.statusText,
    "Content-Type: " + res.headers.get("Content-Type"),
    "X-Request-Id: " + res.headers.get("X-Request-Id"),
    ...(ms !== undefined ? ["Thời gian: " + ms + " ms"] : []),
  ].join("\n");
}
async function sample(path, options) {
  const res = await fetch(path, options);
  return report(res) + "\n\n" + pretty(await res.json());
}
function brightness(rgb) {
  const v = rgb.map((x) => {
    const s = x / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722;
}
async function runLab(id, i, out) {
  if (id === 1) {
    const start = performance.now(),
      res = await fetch("/api/chapters/" + (i ? 99 : 1));
    await res.text();
    return report(res, Math.round(performance.now() - start));
  }
  if (id === 2) {
    const stage = document.createElement("div");
    stage.className = "grid-lab " + (i ? "narrow" : "wide");
    for (let n = 1; n <= 3; n++) {
      const cell = document.createElement("div");
      cell.textContent = "Ô " + n;
      stage.append(cell);
    }
    out.replaceChildren(stage);
    const desc = document.createElement("div");
    desc.textContent =
      "Chiều rộng thực tế: " +
      Math.round(stage.getBoundingClientRect().width) +
      " px · Số cột: " +
      getComputedStyle(stage).gridTemplateColumns.split(" ").length;
    out.append(desc);
    return;
  }
  if (id === 3)
    return sample("/api/labs/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: ["Ghi chú mẫu", "a".repeat(2001), 7][i] }),
    });
  if (id === 4) return sample("/api/labs/sql?scenario=" + i);
  if (id === 5)
    return sample(
      [
        "/api/chapters?page=2&limit=3",
        "/api/chapters/5",
        "/api/chapters?page=0",
      ][i],
    );
  if (id === 6) {
    const res = await fetch(i ? "/api/chapters/1" : "/api/me/progress");
    return (
      report(res) +
      "\nCache-Control: " +
      res.headers.get("Cache-Control") +
      "\nETag: " +
      (res.headers.get("ETag") || "không áp dụng") +
      "\nX-Content-Type-Options: " +
      res.headers.get("X-Content-Type-Options")
    );
  }
  if (id === 7)
    return [
      "main           A──B\nfeature/notes     B\n\nHai nhánh cùng trỏ đến B sau git switch -c.",
      "main           A──B\n                   ╲\nfeature/notes       C\n\nCommit C lưu thay đổi của sổ tay trên nhánh tính năng.",
      "main           A──B──D──M\n                   ╲   ╱\nfeature/notes       C─╯\n\nM có hai cha là D và C. Nội dung của hai nhánh được hợp nhất sau review.",
    ][i];
  if (id === 8) {
    const value = ["Đăng nhập", "  CƠ SỞ DỮ LIỆU  ", "Frontend"][i],
      expected = ["dang nhap", "co so du lieu", "backend"][i],
      actual = normalize(value);
    return (
      (actual === expected ? "PASS" : "FAIL") +
      "\nInput: " +
      value +
      "\nExpected: " +
      expected +
      "\nActual: " +
      actual
    );
  }
  if (id === 9) return sample("/api/health" + (i ? "?check=db" : ""));
  if (id === 10) {
    const [fg, bg] = [
      [
        [32, 39, 34],
        [247, 248, 244],
      ],
      [
        [255, 255, 255],
        [38, 59, 51],
      ],
      [
        [180, 180, 180],
        [255, 255, 255],
      ],
    ][i];
    const sorted = [brightness(fg), brightness(bg)].sort((a, b) => b - a),
      ratio = (sorted[0] + 0.05) / (sorted[1] + 0.05);
    return (
      "Chữ: rgb(" +
      fg.join(", ") +
      ")\nNền: rgb(" +
      bg.join(", ") +
      ")\nTỉ lệ: " +
      ratio.toFixed(2) +
      ":1\nWCAG AA cho chữ thường: " +
      (ratio >= 4.5 ? "Đạt" : "Chưa đạt")
    );
  }
  if (id === 11) {
    const path = "/api/chapters/1";
    const first = await fetch(path, { cache: "no-store" });
    const etag = first.headers.get("ETag");
    const second = await fetch(path, {
      cache: "no-store",
      headers: { "If-None-Match": i ? '"old"' : etag },
    });
    return (
      "Lần 1: HTTP " +
      first.status +
      " · ETag " +
      etag +
      "\nLần 2: HTTP " +
      second.status +
      " · " +
      (await second.arrayBuffer()).byteLength +
      " byte nội dung"
    );
  }
}
const lab = $("[data-lab]");
lab?.addEventListener("submit", (e) => {
  e.preventDefault();
  submit(lab, async (out) => {
    const s = Number(new FormData(lab).get("scenario"));
    const result = await runLab(Number(lab.dataset.lab), s, out);
    if (result !== undefined) out.textContent = result;
  });
});
