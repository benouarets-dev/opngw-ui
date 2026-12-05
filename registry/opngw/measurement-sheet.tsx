"use client"

import {
  ArrowRightIcon,
  ChevronDownIcon,
  MinusIcon,
  PlusIcon,
  RulerIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"
import { flushSync } from "react-dom"

import {
  evaluateFormula,
  fill,
  money,
  num,
  type TradesLineItem,
  uid,
  usePropState,
} from "@/components/opngw/trades"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

export { evaluateFormula } from "@/components/opngw/trades"
export type { TradesLineItem } from "@/components/opngw/trades"

/** One measured line: a formula such as `2,5*3,1`; deductions (Abzüge) are subtracted. */
export interface MeasurementLine {
  id: string
  label?: string
  formula: string
  deduction?: boolean
}

/** A position (Position) of the sheet with its unit and lines. `unitPrice` in cents. */
export interface MeasurementPosition {
  id: string
  /** The position number of the bill of quantities, e.g. `01.02`. */
  code?: string
  description: string
  /** `m`, `m2`, `m3` or `pcs` (named through `labels.units`), or any other unit. */
  unit: string
  unitPrice?: number
  lines: MeasurementLine[]
}

/** A room or area (Raum / Bereich). */
export interface MeasurementRoom {
  id: string
  name: string
  positions: MeasurementPosition[]
}

/** The texts of the measurement sheet. */
export interface MeasurementSheetLabels {
  label: string
  room: string
  roomName: string
  addRoom: string
  newRoom: string
  removeRoom: string
  position: string
  /** `{n}` */
  positions: string
  code: string
  description: string
  unit: string
  units: Record<string, string>
  addPosition: string
  newPosition: string
  removePosition: string
  line: string
  formula: string
  formulaHint: string
  result: string
  deduction: string
  addLine: string
  removeLine: string
  sum: string
  total: string
  summary: string
  quantity: string
  price: string
  amount: string
  errors: Record<"empty" | "syntax" | "division", string>
  export: string
  collapse: string
}

export const MEASUREMENT_SHEET_LABELS: MeasurementSheetLabels = {
  label: "Measurement sheet",
  room: "Room",
  roomName: "Room or area",
  addRoom: "Add room",
  newRoom: "New room",
  removeRoom: "Remove room",
  position: "Position",
  positions: "{n} positions",
  code: "No.",
  description: "Description",
  unit: "Unit",
  units: { m: "m", m2: "m²", m3: "m³", pcs: "pcs" },
  addPosition: "Add position",
  newPosition: "New position",
  removePosition: "Remove position",
  line: "Line",
  formula: "Formula",
  formulaHint: "e.g. 2,5*3,1-0,9*2,1 · Enter adds a line",
  result: "Result",
  deduction: "Deduction",
  addLine: "Add line",
  removeLine: "Remove line",
  sum: "Sum",
  total: "Total",
  summary: "Summary",
  quantity: "Quantity",
  price: "Unit price",
  amount: "Amount",
  errors: {
    empty: "Empty",
    syntax: "Check the formula",
    division: "Division by zero",
  },
  export: "Transfer to quote",
  collapse: "Show or hide",
}

/** The quantity of a position: the lines minus the deductions; invalid lines count as 0. */
export function positionQuantity(position: MeasurementPosition): number {
  let sum = 0
  for (const line of position.lines) {
    const r = evaluateFormula(line.formula)
    if (r.ok) sum += line.deduction ? -Math.abs(r.value) : r.value
  }
  return Math.round(sum * 1000) / 1000
}

/** Positions summed over all rooms, grouped by number, description and unit. */
export function measurementSummary(rooms: MeasurementRoom[]) {
  const map = new Map<
    string,
    {
      code?: string
      description: string
      unit: string
      unitPrice?: number
      quantity: number
    }
  >()
  for (const room of rooms)
    for (const p of room.positions) {
      const key = `${p.code ?? ""}|${p.description}|${p.unit}`
      const entry = map.get(key) ?? {
        code: p.code,
        description: p.description,
        unit: p.unit,
        unitPrice: p.unitPrice,
        quantity: 0,
      }
      entry.quantity =
        Math.round((entry.quantity + positionQuantity(p)) * 1000) / 1000
      map.set(key, entry)
    }
  return [...map.values()].sort((a, b) =>
    (a.code ?? "").localeCompare(b.code ?? "")
  )
}

const QUOTE_UNITS: Record<string, string> = { m2: "m²", m3: "m³" }

/**
 * Turns a measurement sheet into positions of the quote builder (`@opngw/line-items-editor`):
 * one article line per position, summed over the rooms, quantities rounded to two decimals.
 */
export function measurementsToLineItems(
  rooms: MeasurementRoom[],
  { vatRate = 19 }: { vatRate?: number } = {}
): TradesLineItem[] {
  return measurementSummary(rooms)
    .filter((p) => p.quantity > 0)
    .map((p) => ({
      id: uid("line"),
      kind: "item",
      description: p.code ? `${p.code} ${p.description}` : p.description,
      quantity: Math.round(p.quantity * 100) / 100,
      unit: QUOTE_UNITS[p.unit] ?? p.unit,
      unitPrice: p.unitPrice ?? 0,
      discount: 0,
      vatRate,
    }))
}

/**
 * A measurement sheet (Aufmaß): rooms or areas with positions, each measured in lines with a
 * formula (`2,5*3,1-0,9*2,1`, decimal comma or point, `+ - * /` and parentheses, no `eval`)
 * computed live with its unit (m, m², m³, pieces); deduction lines (Abzüge, e.g. a door) are
 * subtracted. Sums per position and room, a summary over all rooms, and `onExport` with quote
 * builder line items (`measurementsToLineItems`). Enter in a formula adds the next line.
 */
export function MeasurementSheet({
  rooms: roomsProp,
  onRoomsChange,
  onExport,
  units = ["m", "m2", "m3", "pcs"],
  vatRate = 19,
  readOnly,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: {
  rooms: MeasurementRoom[]
  onRoomsChange?: (rooms: MeasurementRoom[]) => void
  /** Shows Transfer to quote. */
  onExport?: (lineItems: TradesLineItem[], rooms: MeasurementRoom[]) => void
  units?: string[]
  vatRate?: number
  readOnly?: boolean
  locale?: string
  currency?: string
  labels?: Partial<MeasurementSheetLabels>
  className?: string
}) {
  const labels = {
    ...MEASUREMENT_SHEET_LABELS,
    ...custom,
    units: { ...MEASUREMENT_SHEET_LABELS.units, ...custom?.units },
    errors: { ...MEASUREMENT_SHEET_LABELS.errors, ...custom?.errors },
  }
  const [rooms, setRooms] = usePropState(roomsProp)
  const [collapsed, setCollapsed] = React.useState<string[]>([])
  const hintId = React.useId()
  const unitName = (u: string) => labels.units[u] ?? u

  function update(next: MeasurementRoom[]) {
    setRooms(next)
    onRoomsChange?.(next)
  }
  function mapPosition(
    roomId: string,
    positionId: string,
    fn: (p: MeasurementPosition) => MeasurementPosition
  ) {
    update(
      rooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              positions: r.positions.map((p) =>
                p.id === positionId ? fn(p) : p
              ),
            }
          : r
      )
    )
  }
  function addLine(roomId: string, positionId: string, after?: string) {
    const line: MeasurementLine = { id: uid("line"), formula: "" }
    flushSync(() =>
      mapPosition(roomId, positionId, (p) => {
        const i = after
          ? p.lines.findIndex((l) => l.id === after) + 1
          : p.lines.length
        return {
          ...p,
          lines: [...p.lines.slice(0, i), line, ...p.lines.slice(i)],
        }
      })
    )
    document
      .querySelector<HTMLInputElement>(`[data-formula="${line.id}"]`)
      ?.focus()
  }

  const summary = measurementSummary(rooms)
  const grand = summary.reduce(
    (s, p) => s + Math.round(p.quantity * (p.unitPrice ?? 0)),
    0
  )

  return (
    <section
      aria-label={labels.label}
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      <p id={hintId} className="sr-only">
        {labels.formulaHint}
      </p>
      {rooms.map((room) => {
        const open = !collapsed.includes(room.id)
        return (
          <section
            key={room.id}
            aria-label={room.name}
            className="rounded-xl border bg-card"
          >
            <header className="flex items-center gap-2 border-b px-3 py-2">
              <Button
                variant="ghost"
                size="icon-xs"
                aria-expanded={open}
                aria-label={`${labels.collapse}: ${room.name}`}
                onClick={() =>
                  setCollapsed(
                    open
                      ? [...collapsed, room.id]
                      : collapsed.filter((id) => id !== room.id)
                  )
                }
              >
                <ChevronDownIcon
                  className={cn("transition-transform", !open && "-rotate-90")}
                />
              </Button>
              {readOnly ? (
                <h3 className="text-sm font-medium">{room.name}</h3>
              ) : (
                <Input
                  aria-label={labels.roomName}
                  value={room.name}
                  onChange={(e) =>
                    update(
                      rooms.map((r) =>
                        r.id === room.id ? { ...r, name: e.target.value } : r
                      )
                    )
                  }
                  className="h-7 max-w-64 border-transparent bg-transparent px-1 font-medium shadow-none hover:border-input dark:bg-transparent"
                />
              )}
              <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                {fill(labels.positions, { n: room.positions.length })}
              </span>
              {!readOnly && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`${labels.removeRoom}: ${room.name}`}
                  onClick={() => update(rooms.filter((r) => r.id !== room.id))}
                >
                  <Trash2Icon />
                </Button>
              )}
            </header>
            {open && (
              <div className="grid gap-4 p-3">
                {room.positions.map((p) => {
                  const qty = positionQuantity(p)
                  return (
                    <div
                      key={p.id}
                      className="grid gap-2 rounded-lg border p-2"
                      role="group"
                      aria-label={`${p.code ?? ""} ${p.description}`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {readOnly ? (
                          <span className="text-sm font-medium">
                            <span className="mr-2 font-mono text-xs text-muted-foreground">
                              {p.code}
                            </span>
                            {p.description}
                          </span>
                        ) : (
                          <>
                            <Input
                              aria-label={labels.code}
                              value={p.code ?? ""}
                              placeholder={labels.code}
                              onChange={(e) =>
                                mapPosition(room.id, p.id, (x) => ({
                                  ...x,
                                  code: e.target.value,
                                }))
                              }
                              className="h-7 w-20 font-mono text-xs"
                            />
                            <Input
                              aria-label={labels.description}
                              value={p.description}
                              onChange={(e) =>
                                mapPosition(room.id, p.id, (x) => ({
                                  ...x,
                                  description: e.target.value,
                                }))
                              }
                              className="h-7 min-w-40 flex-1"
                            />
                            <NativeSelect
                              size="sm"
                              aria-label={labels.unit}
                              value={p.unit}
                              onChange={(e) =>
                                mapPosition(room.id, p.id, (x) => ({
                                  ...x,
                                  unit: e.target.value,
                                }))
                              }
                            >
                              {[...new Set([...units, p.unit])].map((u) => (
                                <NativeSelectOption key={u} value={u}>
                                  {unitName(u)}
                                </NativeSelectOption>
                              ))}
                            </NativeSelect>
                          </>
                        )}
                        <span
                          className="ml-auto rounded-md bg-primary/10 px-2 py-0.5 text-sm font-semibold text-primary tabular-nums"
                          aria-label={`${labels.sum}: ${num(qty, locale, 3)} ${unitName(p.unit)}`}
                        >
                          Σ {num(qty, locale, 3)} {unitName(p.unit)}
                        </span>
                        {!readOnly && (
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`${labels.removePosition}: ${p.description}`}
                            onClick={() =>
                              update(
                                rooms.map((r) =>
                                  r.id === room.id
                                    ? {
                                        ...r,
                                        positions: r.positions.filter(
                                          (x) => x.id !== p.id
                                        ),
                                      }
                                    : r
                                )
                              )
                            }
                          >
                            <Trash2Icon />
                          </Button>
                        )}
                      </div>
                      <table className="w-full text-sm">
                        <thead className="sr-only">
                          <tr>
                            <th>{labels.line}</th>
                            <th>{labels.formula}</th>
                            <th>{labels.result}</th>
                            <th>{labels.deduction}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {p.lines.map((line) => {
                            const r = evaluateFormula(line.formula)
                            const error =
                              !r.ok && line.formula.trim()
                                ? labels.errors[r.error]
                                : ""
                            return (
                              <tr
                                key={line.id}
                                className={cn(
                                  line.deduction && "text-destructive"
                                )}
                              >
                                <td className="w-40 py-0.5 pr-2">
                                  {readOnly ? (
                                    <span className="text-xs text-muted-foreground">
                                      {line.label}
                                    </span>
                                  ) : (
                                    <Input
                                      aria-label={labels.line}
                                      value={line.label ?? ""}
                                      placeholder={labels.line}
                                      onChange={(e) =>
                                        mapPosition(room.id, p.id, (x) => ({
                                          ...x,
                                          lines: x.lines.map((l) =>
                                            l.id === line.id
                                              ? { ...l, label: e.target.value }
                                              : l
                                          ),
                                        }))
                                      }
                                      className="h-7 text-xs"
                                    />
                                  )}
                                </td>
                                <td className="py-0.5 pr-2">
                                  {readOnly ? (
                                    <span className="font-mono">
                                      {line.deduction ? "− " : ""}
                                      {line.formula}
                                    </span>
                                  ) : (
                                    <Input
                                      data-formula={line.id}
                                      aria-label={`${labels.formula}${line.label ? `: ${line.label}` : ""}`}
                                      aria-describedby={hintId}
                                      aria-invalid={!!error}
                                      inputMode="decimal"
                                      spellCheck={false}
                                      value={line.formula}
                                      placeholder="2,5*3,1"
                                      onChange={(e) =>
                                        mapPosition(room.id, p.id, (x) => ({
                                          ...x,
                                          lines: x.lines.map((l) =>
                                            l.id === line.id
                                              ? {
                                                  ...l,
                                                  formula: e.target.value,
                                                }
                                              : l
                                          ),
                                        }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault()
                                          addLine(room.id, p.id, line.id)
                                        }
                                      }}
                                      className="h-7 font-mono"
                                    />
                                  )}
                                </td>
                                <td
                                  className="w-32 py-0.5 pr-2 text-right tabular-nums"
                                  aria-live="polite"
                                >
                                  {r.ok ? (
                                    <span>
                                      {line.deduction ? "−" : ""}
                                      {num(Math.abs(r.value), locale, 3)}{" "}
                                      <span className="text-xs text-muted-foreground">
                                        {unitName(p.unit)}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-xs text-destructive">
                                      {error}
                                    </span>
                                  )}
                                </td>
                                {!readOnly && (
                                  <td className="w-16 py-0.5 text-right whitespace-nowrap">
                                    <Button
                                      variant={
                                        line.deduction ? "destructive" : "ghost"
                                      }
                                      size="icon-xs"
                                      aria-pressed={!!line.deduction}
                                      aria-label={labels.deduction}
                                      title={labels.deduction}
                                      onClick={() =>
                                        mapPosition(room.id, p.id, (x) => ({
                                          ...x,
                                          lines: x.lines.map((l) =>
                                            l.id === line.id
                                              ? {
                                                  ...l,
                                                  deduction: !l.deduction,
                                                }
                                              : l
                                          ),
                                        }))
                                      }
                                    >
                                      <MinusIcon />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon-xs"
                                      aria-label={labels.removeLine}
                                      onClick={() =>
                                        mapPosition(room.id, p.id, (x) => ({
                                          ...x,
                                          lines: x.lines.filter(
                                            (l) => l.id !== line.id
                                          ),
                                        }))
                                      }
                                    >
                                      <Trash2Icon />
                                    </Button>
                                  </td>
                                )}
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                      {!readOnly && (
                        <Button
                          variant="ghost"
                          size="xs"
                          className="w-fit"
                          onClick={() => addLine(room.id, p.id)}
                        >
                          <PlusIcon /> {labels.addLine}
                        </Button>
                      )}
                    </div>
                  )
                })}
                {!readOnly && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-fit"
                    onClick={() =>
                      update(
                        rooms.map((r) =>
                          r.id === room.id
                            ? {
                                ...r,
                                positions: [
                                  ...r.positions,
                                  {
                                    id: uid("pos"),
                                    description: labels.newPosition,
                                    unit: units[1] ?? units[0] ?? "m",
                                    lines: [{ id: uid("line"), formula: "" }],
                                  },
                                ],
                              }
                            : r
                        )
                      )
                    }
                  >
                    <PlusIcon /> {labels.addPosition}
                  </Button>
                )}
              </div>
            )}
          </section>
        )
      })}
      {!readOnly && (
        <Button
          variant="outline"
          className="w-fit"
          onClick={() =>
            update([
              ...rooms,
              { id: uid("room"), name: labels.newRoom, positions: [] },
            ])
          }
        >
          <PlusIcon /> {labels.addRoom}
        </Button>
      )}

      <section
        aria-label={labels.summary}
        className="rounded-xl border bg-card"
      >
        <h3 className="flex items-center gap-2 border-b px-3 py-2 text-sm font-medium">
          <RulerIcon className="size-4 text-muted-foreground" aria-hidden />
          {labels.summary}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left font-medium">
                  {labels.code}
                </th>
                <th className="px-3 py-2 text-left font-medium">
                  {labels.description}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.quantity}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.price}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.amount}
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.map((p) => (
                <tr
                  key={`${p.code}|${p.description}|${p.unit}`}
                  className="border-t"
                >
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                    {p.code}
                  </td>
                  <td className="px-3 py-2">{p.description}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {num(p.quantity, locale, 2)} {unitName(p.unit)}
                  </td>
                  <td className="px-3 py-2 text-right text-muted-foreground tabular-nums">
                    {p.unitPrice ? money(p.unitPrice, locale, currency) : "—"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {p.unitPrice
                      ? money(
                          Math.round(p.quantity * p.unitPrice),
                          locale,
                          currency
                        )
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t font-medium">
              <tr>
                <td colSpan={4} className="px-3 py-2">
                  {labels.total}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {money(grand, locale, currency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        {onExport && (
          <div className="flex justify-end border-t p-3">
            <Button
              onClick={() =>
                onExport(measurementsToLineItems(rooms, { vatRate }), rooms)
              }
              disabled={!summary.some((p) => p.quantity > 0)}
            >
              {labels.export} <ArrowRightIcon />
            </Button>
          </div>
        )}
      </section>
    </section>
  )
}
