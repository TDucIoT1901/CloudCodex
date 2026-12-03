import test from "node:test";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";

async function localServer(state) {
  const child = spawn(process.execPath, ["scripts/local.mjs", "--port", "0"], {
    env: { ...process.env, ATLAS_DATA_DIR: state, ATLAS_QUIET: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  const port = await new Promise((resolve, reject) => {
    let buffer = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("Startup timed out: " + stderr));
    }, 8000);
    child.stdout.on("data", (chunk) => {
      buffer += chunk;
      const match = buffer.match(/listening on 127\.0\.0\.1:(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve(Number(match[1]));
      }
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error("Server exited " + code + " " + stderr));
    });
    child.once("error", reject);
  });
  return {
    base: "http://127.0.0.1:" + port,
    async close() {
      if (child.exitCode !== null) return;
      const exited = once(child, "exit");
      child.kill("SIGTERM");
      await exited;
    },
  };
}
test("local session, restart, independent browser, backup and restore", async () => {
  const tmp = await mkdtemp(join(tmpdir(), "atlas-verify-"));
  let server;
  try {
    const state = join(tmp, "data");
    server = await localServer(state);
    const home = await fetch(server.base);
    const cookie = home.headers.get("set-cookie").split(";")[0];
    assert.match(home.headers.get("set-cookie"), /HttpOnly/);
    const patched = await fetch(server.base + "/api/me/chapters/1", {
      method: "PATCH",
      headers: {
        Cookie: cookie,
        Origin: server.base,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ note: "Ghi chú qua lần khởi động thứ hai" }),
    });
    assert.equal(patched.status, 200);
    let res = await fetch(server.base + "/api/me/progress", {
      headers: { "oai-authenticated-user-id": "untrusted" },
    });
    assert.deepEqual((await res.json()).items, []);
    const snapshot = join(tmp, "snapshot"),
      restored = join(tmp, "restored");
    execFileSync(process.execPath, [
      "scripts/backup.mjs",
      "backup",
      state,
      snapshot,
    ]);
    execFileSync(process.execPath, [
      "scripts/backup.mjs",
      "restore",
      snapshot,
      restored,
    ]);
    for (const dir of [state, restored]) {
      await server.close();
      server = await localServer(dir);
      res = await fetch(server.base + "/so-tay", {
        headers: { Cookie: cookie },
      });
      assert.match(await res.text(), /Ghi chú qua lần khởi động thứ hai/);
      res = await fetch(server.base + "/api/health?check=db");
      assert.equal((await res.json()).status, "ok");
    }
  } finally {
    if (server) await server.close();
    await rm(tmp, { recursive: true, force: true });
  }
});
