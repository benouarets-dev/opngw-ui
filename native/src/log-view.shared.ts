import type { ChipGroupProps } from "./chip-group.types"
import type { LogEntry, LogLevel } from "./log-view.types"
import type { Tone } from "./theme"

export const LEVELS: LogLevel[] = ["error", "warn", "info", "debug"]

export const LEVEL_TONE: Record<LogLevel, Tone> = {
  error: "danger",
  warn: "warning",
  info: "neutral",
  debug: "neutral",
}

const LABEL: Record<LogLevel, string> = { error: "Errors", warn: "Warnings", info: "Info", debug: "Debug" }

const TIME = /^\s*(?:\[)?(\d{4}-\d\d-\d\d[T ](\d\d:\d\d:\d\d)(?:[.,]\d+)?(?:Z|[+-]\d\d:?\d\d)?|(\d\d:\d\d:\d\d)(?:[.,]\d+)?)(?:\])?\s+/
const ERROR = /\b(error|err|fatal|panic|exception|failed)\b|^\s*!|level=(error|fatal)/i
const WARN = /\b(warn|warning|deprecated)\b|level=warn/i
const DEBUG = /\b(debug|trace)\b|level=(debug|trace)/i

/** The level a message reads as (keywords like ERROR, WARN, DEBUG or `level=`). */
export function levelOf(message: string): LogLevel {
  if (ERROR.test(message)) return "error"
  if (WARN.test(message)) return "warn"
  if (DEBUG.test(message)) return "debug"
  return "info"
}

/** Splits raw log text into lines with time (from an ISO or clock prefix) and level. */
export function parseLog(text: string): LogEntry[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const m = TIME.exec(line)
      const message = m ? line.slice(m[0].length) : line
      return { time: m ? (m[2] ?? m[3]) : undefined, level: levelOf(message), message }
    })
}

/** The lines shown: the newest `max`, of the chosen levels (none chosen: every level). */
export function visibleLines(lines: LogEntry[], only: LogLevel[], max: number): LogEntry[] {
  const recent = lines.slice(-max)
  return only.length === 0 ? recent : recent.filter((l) => only.includes(l.level ?? "info"))
}

/** The level chips for the levels present (only when there is more than one). */
export function levelChips(lines: LogEntry[]): ChipGroupProps["chips"] {
  const present = LEVELS.filter((level) => lines.some((l) => (l.level ?? "info") === level))
  if (present.length < 2) return []
  return present.map((level) => ({
    key: level,
    label: `${LABEL[level]} ${lines.filter((l) => (l.level ?? "info") === level).length}`,
  }))
}
