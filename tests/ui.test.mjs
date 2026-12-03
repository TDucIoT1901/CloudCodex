import { after, test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import worker from "../dist/server/index.js";
import { openDatabase } from "../scripts/local-db.mjs";
import { readFileSync } from "node:fs";
const lessons = JSON.parse(readFileSync("content/lessons.json", "utf8"));
const root = "https://atlas.example";
const db = openDatabase(":memory:");
after(() => db.close());
function request(path, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("oai-authenticated-user-id", "integration-learner");
  if (options.method === "PATCH" || options.method === "POST")
    headers.set("Origin", root);
  return worker.fetch(
    new Request(new URL(path, root), { ...options, headers }),
    { DB: db, LOG_REQUESTS: false },
  );
}
const client = await (await request("/client.js")).text();
async function page(path) {
  const html = await (await request(path)).text();
  const dom = new JSDOM(html, {
    url: root + path,
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  const win = dom.window;
  win.fetch = request;
  win.matchMedia = () => ({ matches: false, addEventListener() {} });
  win.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  win.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  win.eval(client);
  return { dom, win, doc: win.document };
}
async function settled(condition) {
  for (let i = 0; i < 60; i++) {
    if (condition()) return;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.ok(condition(), "Expected the asynchronous interaction to finish");
}
test("dashboard filter, quick search, bookmark button and saved library", async () => {
  const { dom, win, doc } = await page("/");
  try {
    doc.querySelector('[data-filter="Nền tảng"]').click();
    assert.equal(doc.querySelector("[data-total]").textContent, "2");
    doc.querySelector('[data-filter=""]').click();
    assert.equal(doc.querySelector("[data-total]").textContent, "11");
    doc.dispatchEvent(
      new win.KeyboardEvent("keydown", { key: "/", bubbles: true }),
    );
    assert.equal(doc.querySelector("dialog").open, true);
    const input = doc.querySelector("#search-all");
    input.value = "co so du lieu";
    input.dispatchEvent(new win.Event("input"));
    assert.equal(
      doc.querySelector("#suggestions a").getAttribute("href"),
      "/chuong/4",
    );
    doc.querySelector(".close-search").click();
    assert.equal(doc.querySelector("dialog").open, false);
    const save = doc.querySelector('[data-bookmark="4"]');
    save.click();
    await settled(() => !save.disabled);
    assert.equal(save.getAttribute("aria-pressed"), "true");
    assert.match(await (await request("/da-luu")).text(), /data-bookmark="4"/);
  } finally {
    dom.window.close();
  }
});
test("lesson note, incorrect and correct answers, progress and notebook round trip", async () => {
  const { dom, win, doc } = await page("/chuong/1");
  const submit = (form) =>
    form.dispatchEvent(
      new win.Event("submit", { cancelable: true, bubbles: true }),
    );
  try {
    const note = doc.querySelector("[data-note]");
    note.querySelector("textarea").value = "Mã 304 giúp giảm dữ liệu.";
    submit(note);
    await settled(() =>
      note.querySelector("output").textContent.includes("Đã lưu"),
    );
    assert.match(
      await (await request("/so-tay")).text(),
      /Mã 304 giúp giảm dữ liệu/,
    );
    const quiz = doc.querySelector("[data-quiz]");
    quiz.querySelectorAll("input")[0].checked = true;
    submit(quiz);
    await settled(() => !quiz.querySelector("button").disabled);
    assert.match(quiz.querySelector("output").textContent, /chưa đúng/);
    quiz.querySelectorAll("input")[lessons[0].answer].checked = true;
    submit(quiz);
    await settled(() => !quiz.querySelector("button").disabled);
    assert.match(quiz.querySelector("output").textContent, /Chính xác/);
    assert.equal(doc.querySelector("progress").value, 1);
  } finally {
    dom.window.close();
  }
});
test("all 11 lab forms and all scenario handlers return observable results", async () => {
  for (const l of lessons) {
    const { dom, win, doc } = await page("/chuong/" + l.id);
    try {
      const form = doc.querySelector("[data-lab]"),
        select = form.querySelector("select"),
        out = form.querySelector("output"),
        button = form.querySelector("button");
      for (const opt of select.options) {
        select.value = opt.value;
        form.dispatchEvent(
          new win.Event("submit", { cancelable: true, bubbles: true }),
        );
        await settled(() => !button.disabled);
        assert.ok(
          out.textContent.trim().length > 15,
          "chapter " + l.id + " scenario " + opt.value,
        );
        assert.doesNotMatch(
          out.textContent,
          /is not a function|not defined|Failed to fetch|Chưa thể kết nối/,
        );
        if (l.id === 11)
          assert.match(
            out.textContent,
            opt.value === "0" ? /Lần 2: HTTP 304/ : /Lần 2: HTTP 200/,
          );
      }
    } finally {
      dom.window.close();
    }
  }
});
