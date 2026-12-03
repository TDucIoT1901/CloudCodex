export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function validateChange(body, lesson) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1
  )
    throw new ApiError(400, "Mỗi yêu cầu cần có đúng một thay đổi.");
  if ("bookmarked" in body && typeof body.bookmarked === "boolean")
    return { column: "bookmarked", value: Number(body.bookmarked) };
  if (
    "note" in body &&
    typeof body.note === "string" &&
    body.note.length <= 2000
  )
    return { column: "note", value: body.note.trim() };
  if (
    "answer" in body &&
    Number.isInteger(body.answer) &&
    body.answer >= 0 &&
    body.answer < lesson.options.length
  ) {
    if (body.answer !== lesson.answer)
      throw new ApiError(
        422,
        "Đáp án chưa đúng. Hãy đọc lại phần kiến thức và thử lại.",
      );
    return { column: "finished", value: 1 };
  }
  throw new ApiError(
    400,
    "Dữ liệu chưa hợp lệ. Ghi chú có tối đa 2.000 ký tự.",
  );
}
export async function readProgress(db, owner) {
  const { results } = await db
    .prepare(
      "SELECT p.chapter, c.title, p.finished, p.bookmarked, p.note, p.updated_at FROM progress p JOIN chapters c ON c.id = p.chapter WHERE p.owner = ? ORDER BY p.updated_at DESC, p.chapter",
    )
    .bind(owner)
    .all();
  return results;
}
export async function saveChange(db, owner, lesson, change) {
  const { column, value } = change;
  // The column is selected by validateChange, never provided by a client.
  const when = new Date().toISOString();
  await db.batch([
    db
      .prepare(
        "INSERT INTO chapters(id,title) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title",
      )
      .bind(lesson.id, lesson.title),
    db
      .prepare(
        `INSERT INTO progress(owner,chapter,${column},updated_at) VALUES(?,?,?,?) ON CONFLICT(owner,chapter) DO UPDATE SET ${column}=excluded.${column},updated_at=excluded.updated_at`,
      )
      .bind(owner, lesson.id, value, when),
  ]);
}
