import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
export function openDatabase(filename) {
  const sqlite = new DatabaseSync(filename);
  sqlite.exec(
    "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY)",
  );
  for (const name of readdirSync(new URL("../drizzle/", import.meta.url))
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    if (sqlite.prepare("SELECT name FROM migrations WHERE name=?").get(name))
      continue;
    sqlite.exec("BEGIN");
    try {
      sqlite.exec(
        readFileSync(new URL("../drizzle/" + name, import.meta.url), "utf8"),
      );
      sqlite.prepare("INSERT INTO migrations VALUES(?)").run(name);
      sqlite.exec("COMMIT");
    } catch (error) {
      sqlite.exec("ROLLBACK");
      throw error;
    }
  }
  function statement(sql, params = []) {
    return {
      bind(...values) {
        return statement(sql, values);
      },
      all() {
        return { results: sqlite.prepare(sql).all(...params) };
      },
      run() {
        return sqlite.prepare(sql).run(...params);
      },
    };
  }
  return {
    prepare: statement,
    batch(items) {
      sqlite.exec("BEGIN");
      try {
        const result = items.map((item) => item.run());
        sqlite.exec("COMMIT");
        return result;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
    close: () => sqlite.close(),
    backup: (path) => sqlite.prepare("VACUUM INTO ?").run(path),
  };
}
