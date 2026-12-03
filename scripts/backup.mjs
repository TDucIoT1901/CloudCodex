import { DatabaseSync } from "node:sqlite";
import {
  mkdir,
  copyFile,
  chmod,
  stat,
  rm,
  mkdtemp,
  rename,
  access,
} from "node:fs/promises";
import { resolve, dirname, join, basename } from "node:path";
const [mode, sourceArg, destArg] = process.argv.slice(2);
if (!["backup", "restore"].includes(mode) || !sourceArg || !destArg)
  throw new Error(
    "Dùng: node scripts/backup.mjs backup|restore <nguồn> <đích mới>",
  );
const src = resolve(sourceArg),
  dest = resolve(destArg);
const key = join(src, "session.key"),
  dbFile = join(src, "atlas.sqlite");
if ((await stat(key)).size !== 32)
  throw new Error("Khóa phiên nguồn chưa hợp lệ.");
await access(dbFile);
await mkdir(dirname(dest), { recursive: true });
try {
  await stat(dest);
  throw new Error("Thư mục đích đã tồn tại. Hãy chọn đường dẫn mới.");
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
const temp = await mkdtemp(join(dirname(dest), "." + basename(dest) + "-"));
try {
  const db = new DatabaseSync(dbFile, { readOnly: true });
  try {
    if (
      db.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
      db.prepare("PRAGMA foreign_key_check").all().length
    )
      throw new Error("Cơ sở dữ liệu chưa toàn vẹn.");
    db.prepare(
      "SELECT p.owner, c.id FROM progress p JOIN chapters c ON p.chapter=c.id LIMIT 1",
    ).get();
    db.prepare("VACUUM INTO ?").run(join(temp, "atlas.sqlite"));
  } finally {
    db.close();
  }
  await copyFile(key, join(temp, "session.key"));
  await chmod(join(temp, "session.key"), 0o600);
  await chmod(join(temp, "atlas.sqlite"), 0o600);
  await rename(temp, dest);
  console.log("Đã xác minh và lưu tại " + dest);
} catch (e) {
  await rm(temp, { recursive: true, force: true });
  throw e;
}
