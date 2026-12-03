import { createServer } from "node:http";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openDatabase } from "./local-db.mjs";
import worker from "../dist/server/index.js";
const dir = resolve(process.env.ATLAS_DATA_DIR || ".state");
mkdirSync(dir, { recursive: true });
const secretFile = resolve(dir, "session.key");
try {
  writeFileSync(secretFile, randomBytes(32), { flag: "wx", mode: 0o600 });
} catch (e) {
  if (e.code !== "EEXIST") throw e;
}
const secret = readFileSync(secretFile),
  db = openDatabase(resolve(dir, "atlas.sqlite"));
const sign = (id) => createHmac("sha256", secret).update(id).digest("hex");
function localIdentity(raw = "") {
  const pair = raw
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("atlas_local="));
  const match = pair?.match(/^atlas_local=([a-f0-9]{48})\.([a-f0-9]{64})$/);
  if (
    match &&
    timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])))
  )
    return { id: match[1] };
  const id = randomBytes(24).toString("hex");
  return {
    id,
    cookie:
      "atlas_local=" +
      id +
      "." +
      sign(id) +
      "; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax",
  };
}
const arg = (name, otherwise) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? otherwise : process.argv[at + 1];
};
const host = arg("--host", "127.0.0.1"),
  port = Number(arg("--port", process.env.PORT || 3000));
const server = createServer(async (req, res) => {
  try {
    const identity = localIdentity(req.headers.cookie),
      headers = new Headers();
    for (const [key, value] of Object.entries(req.headers))
      if (value && !key.startsWith("oai-authenticated-"))
        headers.set(key, Array.isArray(value) ? value.join(",") : value);
    headers.set("oai-authenticated-user-id", identity.id);
    const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
    const options = { headers, method: req.method };
    if (!["GET", "HEAD"].includes(req.method)) {
      options.body = req;
      options.duplex = "half";
    }
    const result = await worker.fetch(new Request(url, options), {
      DB: db,
      LOG_REQUESTS: process.env.ATLAS_QUIET !== "1",
    });
    const out = Object.fromEntries(result.headers);
    if (identity.cookie) out["set-cookie"] = identity.cookie;
    res.writeHead(result.status, out);
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    res.writeHead(400);
    res.end("Yêu cầu không hợp lệ.");
  }
});
server.listen(port, host, () =>
  console.log("Web Atlas listening on " + host + ":" + server.address().port),
);
function close() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on("SIGTERM", close);
process.on("SIGINT", close);
