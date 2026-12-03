import test, { after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../dist/server/index.js";
import { openDatabase } from "../scripts/local-db.mjs";
import { normalize } from "../src/catalog.js";
import { validateChange } from "../src/progress.js";
const lessons = JSON.parse(
  readFileSync(new URL("../content/lessons.json", import.meta.url)),
);
const db = openDatabase(":memory:");
after(() => db.close());
const origin = "https://atlas.example";
function get(path, owner = "learner-one", opts = {}) {
  const headers = new Headers(opts.headers);
  if (owner) headers.set("oai-authenticated-user-id", owner);
  return worker.fetch(new Request(origin + path, { ...opts, headers }), {
    DB: db,
    LOG_REQUESTS: false,
  });
}
function edit(id, data, owner = "learner-one", headers = {}) {
  return get("/api/me/chapters/" + id, owner, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Origin: origin, ...headers },
    body: JSON.stringify(data),
  });
}
const rows = async (owner) =>
  (await (await get("/api/me/progress", owner)).json()).items;
test("11 chapters have complete Vietnamese exercises and quiz keys", () => {
  assert.equal(lessons.length, 11);
  lessons.forEach((l, n) => {
    assert.equal(l.id, n + 1);
    assert.ok(l.concepts.length >= 3);
    assert.ok(l.options[l.answer]);
    assert.ok(
      l.exercise &&
        l.rationale &&
        l.sources.every((s) => s.url.startsWith("https://")),
    );
  });
});
test("normalize makes Vietnamese searches accent- and case-insensitive", () => {
  assert.equal(normalize("  ĐƯỜNG DẪN  "), "duong dan");
});
test("validator rejects ambiguous edits and preserves note limits", () => {
  assert.throws(() =>
    validateChange({ note: "a", bookmarked: true }, lessons[0]),
  );
  assert.throws(() => validateChange({ note: "a".repeat(2001) }, lessons[0]));
  assert.equal(validateChange({ note: " abc " }, lessons[0]).value, "abc");
});
test("all learner routes render complete HTML, inputs and landmarks", async () => {
  for (const path of [
    "/",
    "/chuong",
    "/da-luu",
    "/so-tay",
    ...lessons.map((l) => "/chuong/" + l.id),
  ]) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    assert.match(html, /<html lang="vi">/);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.match(html, /<main id="main"/);
    if (/^\/chuong\/\d+$/.test(path)) {
      for (const id of [
        "kien-thuc",
        "thuc-hanh",
        "ung-dung",
        "tu-kiem-tra",
        "ghi-chu",
      ])
        assert.ok(html.includes('id="' + id + '"'));
    }
  }
  assert.equal((await get("/chuong/99")).status, 404);
});
test("pagination, search, filter and resource errors", async () => {
  assert.deepEqual(
    (await (await get("/api/chapters?page=2&limit=3")).json()).items.map(
      (c) => c.id,
    ),
    [4, 5, 6],
  );
  assert.equal(
    (await (await get("/api/chapters?q=co%20so%20du%20lieu")).json()).items[0]
      .id,
    4,
  );
  for (const query of ["page=0", "page=-1", "limit=12", "page=abc"])
    assert.equal((await get("/api/chapters?" + query)).status, 400);
  assert.equal((await get("/api/chapters/99")).status, 404);
  assert.doesNotMatch(
    await (await get("/chuong?nhom=" + encodeURIComponent("Nền tảng"))).text(),
    /data-bookmark="3"/,
  );
});
test("answers are graded on the server, wrong answers keep progress untouched", async () => {
  assert.equal(
    (await edit(1, { answer: (lessons[0].answer + 1) % 3 })).status,
    422,
  );
  assert.equal((await rows("learner-one")).length, 0);
  assert.equal((await edit(1, { answer: lessons[0].answer })).status, 200);
  assert.equal((await rows("learner-one"))[0].finished, 1);
  const publicLesson = await (await get("/api/chapters/1")).json();
  assert.ok(!("answer" in publicLesson) && !("rationale" in publicLesson));
});
test("parallel edits and retries preserve unrelated fields and one progress row", async () => {
  const responses = await Promise.all([
    edit(2, { note: "Ý tưởng" }),
    edit(2, { bookmarked: true }),
    edit(2, { answer: lessons[1].answer }),
    edit(2, { bookmarked: true }),
  ]);
  responses.forEach((r) => assert.equal(r.status, 200));
  const records = (await rows("learner-one")).filter((r) => r.chapter === 2);
  assert.equal(records.length, 1);
  assert.deepEqual(
    [records[0].bookmarked, records[0].finished, records[0].note],
    [1, 1, "Ý tưởng"],
  );
});
test("owner-scoped reads, notes, bookmark removal and output escaping", async () => {
  assert.deepEqual(await rows("learner-two"), []);
  assert.equal(
    (await edit(2, { note: "2 < 3 & 4 > 1" }, "learner-two")).status,
    200,
  );
  const html = await (await get("/so-tay", "learner-two")).text();
  assert.match(html, /2 &lt; 3 &amp; 4 &gt; 1/);
  assert.doesNotMatch(html, /Ý tưởng/);
  await edit(2, { bookmarked: false });
  const rec = (await rows("learner-one")).find((p) => p.chapter === 2);
  assert.equal(rec.bookmarked, 0);
  assert.equal(rec.note, "Ý tưởng");
  await edit(2, { note: "" }, "learner-two");
  assert.match(
    await (await get("/so-tay", "learner-two")).text(),
    /Trang ghi chú đầu tiên/,
  );
});
test("mutations enforce identity, origin, JSON, size, shape and valid chapter", async () => {
  assert.equal((await edit(1, { note: "test" }, "")).status, 401);
  assert.equal((await get("/api/me/progress", "")).status, 401);
  assert.equal(
    (
      await edit(1, { note: "test" }, "abc", {
        Origin: "https://other.example",
      })
    ).status,
    403,
  );
  assert.equal(
    (await edit(1, { note: "test" }, "abc", { "Content-Type": "text/plain" }))
      .status,
    415,
  );
  assert.equal((await edit(1, { note: "a".repeat(20000) })).status, 413);
  assert.equal((await edit(1, { owner: "different" })).status, 400);
  assert.equal((await edit(31, { note: "a" })).status, 404);
  assert.equal((await get("/api/me/chapters/1")).status, 405);
});
test("data lab queries only records of the current learner", async () => {
  const res = await get("/api/labs/sql?scenario=0", "learner-two");
  assert.equal((await res.json()).rows[0].completed, 0);
  assert.equal((await get("/api/labs/sql?scenario=7")).status, 400);
});
test("cache validation returns 304 with no body and private state never cached", async () => {
  const res = await get("/api/chapters/1"),
    etag = res.headers.get("ETag");
  assert.ok(etag);
  const cached = await get("/api/chapters/1", "learner-one", {
    headers: { "If-None-Match": etag },
  });
  assert.equal(cached.status, 304);
  assert.equal(await cached.text(), "");
  assert.match(
    (await get("/api/me/progress")).headers.get("Cache-Control"),
    /no-store/,
  );
});
test("unavailable storage yields a visible message, health failure and safe API error", async () => {
  const env = { LOG_REQUESTS: false };
  const request = (path) =>
    new Request(origin + path, {
      headers: { "oai-authenticated-user-id": "alice" },
    });
  assert.equal(
    (await worker.fetch(request("/api/health?check=db"), env)).status,
    503,
  );
  assert.match(
    await (await worker.fetch(request("/"), env)).text(),
    /Chưa tải được dữ liệu cá nhân/,
  );
});
test("build serves local binary assets, icons and browser script", async () => {
  for (const path of [
    "/hero.webp",
    "/client.js",
    "/icons.svg",
    "/inter.woff2",
    "/inter-vi.woff2",
    "/app.css",
    "/favicon.svg",
  ]) {
    const res = await get(path);
    assert.equal(res.status, 200);
    assert.ok((await res.arrayBuffer()).byteLength > 50);
  }
});
