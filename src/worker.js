import lessons from "../content/lessons.json";
import { assets, revision } from "atlas:assets";
import { chapters, normalize, groups } from "./catalog.js";
import {
  shell,
  home,
  library,
  notebook,
  lessonView,
  implementation,
} from "./views.js";
import {
  ApiError,
  readProgress,
  saveChange,
  validateChange,
} from "./progress.js";

const PRIVATE = "private, no-store";
function response(
  body,
  status = 200,
  type = "application/json; charset=utf-8",
  headers = {},
) {
  return new Response(body, {
    status,
    headers: { "Content-Type": type, "Cache-Control": PRIVATE, ...headers },
  });
}
const json = (value, status = 200, headers) =>
  response(JSON.stringify(value), status, undefined, headers);
function authorize(request) {
  const owner = request.headers.get("oai-authenticated-user-id");
  if (!owner) throw new ApiError(401, "Hãy đăng nhập để dùng dữ liệu cá nhân.");
  return owner;
}
async function payload(request) {
  if (request.headers.get("Origin") !== new URL(request.url).origin)
    throw new ApiError(403, "Yêu cầu ghi cần xuất phát từ cùng trang web.");
  if (
    request.headers.get("Content-Type")?.split(";")[0].trim() !==
    "application/json"
  )
    throw new ApiError(415, "Hãy gửi nội dung JSON.");
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "Thiếu dữ liệu.");
  const decoder = new TextDecoder();
  let size = 0,
    source = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16384) {
      await reader.cancel();
      throw new ApiError(413, "Nội dung gửi lên quá lớn.");
    }
    source += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(source + decoder.decode());
  } catch {
    throw new ApiError(400, "JSON không hợp lệ.");
  }
}
const only = (method, allowed) => {
  if (method !== allowed)
    throw new ApiError(405, "Phương thức HTTP chưa được hỗ trợ.");
};
const dbFor = (env) => {
  if (!env.DB) throw new ApiError(503, "Dịch vụ dữ liệu tạm chưa sẵn sàng.");
  return env.DB;
};
const found = (id) => {
  const lesson = lessons.find((l) => l.id === id);
  if (!lesson) throw new ApiError(404, "Không tìm thấy chương.");
  return lesson;
};
function catalogResponse(request, value, key) {
  const etag = '"' + revision + "-" + key + '"';
  const headers = {
    ETag: etag,
    "Cache-Control": "private, max-age=0, must-revalidate",
  };
  return request.headers.get("If-None-Match") === etag
    ? response(null, 304, undefined, headers)
    : json(value, 200, headers);
}
function pageInt(search, key, fallback, max) {
  const input = search.get(key);
  if (input === null) return fallback;
  if (
    !/^[1-9]\d*$/.test(input) ||
    !Number.isSafeInteger(Number(input)) ||
    Number(input) > max
  )
    throw new ApiError(400, "Số trang hoặc số phần tử chưa hợp lệ.");
  return Number(input);
}
const sqlLabs = [
  "SELECT COUNT(*) AS completed FROM progress WHERE owner = ? AND finished = 1",
  "SELECT p.chapter, c.title FROM progress p JOIN chapters c ON c.id=p.chapter WHERE p.owner = ? AND p.bookmarked=1 ORDER BY p.chapter",
  "SELECT chapter, updated_at FROM progress WHERE owner = ? ORDER BY updated_at DESC, chapter LIMIT 3",
];
async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname,
    method = request.method;
  if (path in assets && Object.hasOwn(assets, path)) {
    only(method, "GET");
    const [mime, data] = assets[path],
      etag = '"' + revision + '"';
    const h = {
      ETag: etag,
      "Cache-Control": "private, max-age=0, must-revalidate",
    };
    if (request.headers.get("If-None-Match") === etag)
      return response(null, 304, mime, h);
    return response(
      Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
      200,
      mime,
      h,
    );
  }
  if (path === "/api/health") {
    only(method, "GET");
    const db = url.searchParams.get("check") === "db";
    if (db)
      await dbFor(env).prepare("SELECT 1 AS ok FROM progress LIMIT 1").all();
    return json({
      status: "ok",
      release: revision,
      check: db ? "database" : "process",
    });
  }
  if (path === "/api/chapters") {
    only(method, "GET");
    const q = normalize(url.searchParams.get("q") || "");
    const page = pageInt(url.searchParams, "page", 1, 1000000),
      limit = pageInt(url.searchParams, "limit", 11, 11);
    const rows = chapters.filter((c) =>
      normalize([c.name, c.desc, c.tag, c.group].join(" ")).includes(q),
    );
    return catalogResponse(
      request,
      {
        total: rows.length,
        page,
        limit,
        items: rows.slice((page - 1) * limit, page * limit),
      },
      "index-" + page + "-" + limit + "-" + rows.map((c) => c.id).join("-"),
    );
  }
  let match = path.match(/^\/api\/chapters\/(\d+)$/);
  if (match) {
    only(method, "GET");
    const { answer, rationale, ...data } = found(Number(match[1]));
    return catalogResponse(request, data, "chapter-" + data.id);
  }
  if (path === "/api/me/progress") {
    only(method, "GET");
    return json({ items: await readProgress(dbFor(env), authorize(request)) });
  }
  match = path.match(/^\/api\/me\/chapters\/(\d+)$/);
  if (match) {
    only(method, "PATCH");
    const owner = authorize(request),
      lesson = found(Number(match[1])),
      change = validateChange(await payload(request), lesson);
    await saveChange(dbFor(env), owner, lesson, change);
    return json({
      saved: true,
      ...(change.column === "finished" ? { rationale: lesson.rationale } : {}),
    });
  }
  if (path === "/api/labs/validate") {
    only(method, "POST");
    const change = validateChange(await payload(request), lessons[0]);
    return json({
      valid: true,
      field: change.column,
      length: String(change.value).length,
      persisted: false,
    });
  }
  if (path === "/api/labs/sql") {
    only(method, "GET");
    const owner = authorize(request);
    const s = url.searchParams.get("scenario");
    if (!["0", "1", "2"].includes(s))
      throw new ApiError(400, "Kịch bản SQL chưa hợp lệ.");
    const sql = sqlLabs[Number(s)],
      rows = await dbFor(env).prepare(sql).bind(owner).all();
    return json({ sql, rows: rows.results });
  }
  if (path.startsWith("/api/")) throw new ApiError(404, "Không tìm thấy API.");
  only(method, "GET");
  const detail = path.match(/^\/chuong\/(\d+)$/),
    known = ["/", "/chuong", "/da-luu", "/so-tay", "/ung-dung"].includes(path);
  if (!known && (!detail || !chapters[Number(detail[1]) - 1]))
    return response(
      shell({
        path,
        title: "Không tìm thấy trang",
        body: '<h1>Không tìm thấy trang</h1><p>Hãy chọn một trong 11 chương để tiếp tục.</p><a class="button dark" href="/chuong">Mở thư viện</a>',
      }),
      404,
      "text/html; charset=utf-8",
    );
  let progress = [],
    unavailable = false;
  const owner = request.headers.get("oai-authenticated-user-id");
  if (owner) {
    try {
      progress = await readProgress(dbFor(env), owner);
    } catch {
      unavailable = true;
    }
  }
  let title, body, description;
  if (path === "/") {
    title = "Tổng quan";
    body = home(progress);
  } else if (path === "/ung-dung") {
    title = "Đối chiếu mã nguồn";
    body = implementation(lessons);
  } else if (path === "/so-tay") {
    title = "Sổ tay của tôi";
    body = notebook(progress);
  } else if (detail) {
    const lesson = found(Number(detail[1]));
    title = lesson.title;
    description = lesson.summary;
    body = lessonView(
      lesson,
      progress.find((p) => p.chapter === lesson.id),
    );
  } else {
    const bookmarks = path === "/da-luu";
    title = bookmarks ? "Chương đã lưu" : "Thư viện chương";
    const g = url.searchParams.get("nhom");
    body = library({
      progress,
      bookmarks,
      q: url.searchParams.get("q") || "",
      group: groups.includes(g) ? g : "",
    });
  }
  return response(
    shell({ title, path, body, description, progress, unavailable }),
    200,
    "text/html; charset=utf-8",
  );
}
export default {
  async fetch(request, env) {
    const start = Date.now(),
      trace = crypto.randomUUID();
    let result;
    try {
      result = await route(
        request.method === "HEAD"
          ? new Request(request.url, {
              method: "GET",
              headers: request.headers,
            })
          : request,
        env,
      );
      if (request.method === "HEAD")
        result = new Response(null, {
          status: result.status,
          headers: result.headers,
        });
    } catch (e) {
      result = json(
        {
          error:
            e instanceof ApiError
              ? e.message
              : "Dịch vụ tạm thời gặp lỗi. Hãy thử lại.",
          requestId: trace,
        },
        e instanceof ApiError ? e.status : 503,
      );
    }
    result.headers.set("X-Request-Id", trace);
    result.headers.set("X-Content-Type-Options", "nosniff");
    result.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    result.headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'",
    );
    if (env?.LOG_REQUESTS !== false)
      console.info(
        JSON.stringify({
          requestId: trace,
          method: request.method,
          path: new URL(request.url).pathname,
          status: result.status,
          ms: Date.now() - start,
        }),
      );
    return result;
  },
};
