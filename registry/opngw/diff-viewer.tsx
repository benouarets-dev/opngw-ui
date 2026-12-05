import { cn } from "@/lib/utils"

type Op = {
  kind: "same" | "add" | "remove"
  text: string
  a?: number
  b?: number
}

/** Line diff by longest common subsequence; fine for configs and manifests (a few thousand lines). */
export function diffLines(before: string, after: string): Op[] {
  const a = before.split("\n")
  const b = after.split("\n")
  const n = a.length
  const m = b.length
  const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] =
        a[i] === b[j]
          ? lcs[i + 1][j + 1] + 1
          : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }
  const ops: Op[] = []
  let i = 0
  let j = 0
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      ops.push({ kind: "same", text: a[i], a: ++i, b: ++j })
    } else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) {
      ops.push({ kind: "add", text: b[j], b: ++j })
    } else {
      ops.push({ kind: "remove", text: a[i], a: ++i })
    }
  }
  return ops
}

/** Unchanged runs longer than `context * 2` are folded to `context` lines on each side. */
function fold(ops: Op[], context: number) {
  const rows: (Op | { kind: "fold"; count: number })[] = []
  let run: Op[] = []
  const flush = (end: boolean) => {
    const start = rows.length === 0
    const keepHead = start ? 0 : context
    const keepTail = end ? 0 : context
    if (run.length > keepHead + keepTail + 1) {
      rows.push(...run.slice(0, keepHead))
      rows.push({ kind: "fold", count: run.length - keepHead - keepTail })
      rows.push(...run.slice(run.length - keepTail))
    } else rows.push(...run)
    run = []
  }
  for (const op of ops) {
    if (op.kind === "same") run.push(op)
    else {
      flush(false)
      rows.push(op)
    }
  }
  flush(true)
  return rows
}

/**
 * A unified line diff of two texts (configuration, manifest, environment) with old and new
 * line numbers, added lines green, removed ones red, and unchanged stretches folded to
 * `context` lines. A header shows the file name and the counts of added and removed lines.
 */
export function DiffViewer({
  before,
  after,
  fileName,
  context = 3,
  labels = { unchanged: "{n} unchanged lines", noChanges: "No changes" },
  className,
}: {
  before: string
  after: string
  fileName?: string
  context?: number
  labels?: { unchanged: string; noChanges: string }
  className?: string
}) {
  const ops = diffLines(before, after)
  const added = ops.filter((o) => o.kind === "add").length
  const removed = ops.filter((o) => o.kind === "remove").length
  const rows = fold(ops, context)
  return (
    <div
      data-slot="diff-viewer"
      className={cn("overflow-hidden rounded-lg border text-xs", className)}
    >
      <div className="flex items-center gap-3 border-b bg-muted/40 px-3 py-2">
        {fileName && (
          <span className="truncate font-mono font-medium">{fileName}</span>
        )}
        <span className="ml-auto font-mono tabular-nums">
          <span className="text-success">+{added}</span>{" "}
          <span className="text-destructive">−{removed}</span>
        </span>
      </div>
      {added + removed === 0 ? (
        <p className="px-3 py-6 text-center text-muted-foreground">
          {labels.noChanges}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse font-mono leading-5">
            <tbody>
              {rows.map((row, index) =>
                row.kind === "fold" ? (
                  <tr key={index} className="bg-muted/40 text-muted-foreground">
                    <td colSpan={4} className="px-3 py-1 text-center">
                      {labels.unchanged.replace("{n}", String(row.count))}
                    </td>
                  </tr>
                ) : (
                  <tr
                    key={index}
                    className={cn(
                      row.kind === "add" && "bg-success/10",
                      row.kind === "remove" && "bg-destructive/10"
                    )}
                  >
                    <td className="w-10 border-r px-2 text-right text-muted-foreground tabular-nums select-none">
                      {row.kind !== "add" ? row.a : ""}
                    </td>
                    <td className="w-10 border-r px-2 text-right text-muted-foreground tabular-nums select-none">
                      {row.kind !== "remove" ? row.b : ""}
                    </td>
                    <td
                      aria-hidden
                      className={cn(
                        "w-5 text-center select-none",
                        row.kind === "add" && "text-success",
                        row.kind === "remove" && "text-destructive"
                      )}
                    >
                      {row.kind === "add"
                        ? "+"
                        : row.kind === "remove"
                          ? "−"
                          : ""}
                    </td>
                    <td className="pr-3 whitespace-pre">
                      <span className="sr-only">
                        {row.kind === "add"
                          ? "added: "
                          : row.kind === "remove"
                            ? "removed: "
                            : ""}
                      </span>
                      {row.text || " "}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
