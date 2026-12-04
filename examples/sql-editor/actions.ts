// A stand-in for the Server Action that runs a statement: it waits a moment and answers with
// sample rows, refuses writes without the write switch and fails on an unknown table.
import type { SqlQueryState } from "@/components/opngw/sql-editor"
import { orders } from "@/examples/sql-result/data"

const wait = () => new Promise((resolve) => setTimeout(resolve, 400))

export async function runStatement(
  _state: SqlQueryState,
  formData: FormData
): Promise<SqlQueryState> {
  await wait()
  const sql = String(formData.get("sql") ?? "")
  const write = formData.get("write") === "on"
  const command = /^\s*(\w+)/.exec(sql)?.[1]?.toUpperCase() ?? ""
  const missing = sql.indexOf("missing")
  if (missing >= 0) {
    return {
      sql,
      error: {
        code: "sql_error",
        message: 'relation "missing" does not exist',
        sqlstate: "42P01",
        position: missing + 1,
      },
    }
  }
  if (command !== "SELECT" && command !== "WITH") {
    if (!write) {
      return {
        sql,
        error: {
          code: "read_only",
          message: "the statement writes; run it with write: true",
        },
      }
    }
    return {
      sql,
      result: {
        columns: [],
        rows: [],
        row_count: 0,
        truncated: false,
        command,
        changes: 1,
        duration_ms: 1.2,
      },
    }
  }
  return { sql, result: orders }
}
