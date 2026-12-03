import {
  integer,
  primaryKey,
  sqliteTable,
  text,
  index,
} from "drizzle-orm/sqlite-core";
export const chapters = sqliteTable("chapters", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
});
export const progress = sqliteTable(
  "progress",
  {
    owner: text("owner").notNull(),
    chapter: integer("chapter")
      .notNull()
      .references(() => chapters.id),
    finished: integer("finished").notNull().default(0),
    bookmarked: integer("bookmarked").notNull().default(0),
    note: text("note").notNull().default(""),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.owner, table.chapter] }),
    index("recent_study").on(table.owner, table.updatedAt),
  ],
);
