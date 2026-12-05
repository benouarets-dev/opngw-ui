"use client"

import { SearchIcon, SmilePlusIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** An emoji with the words it is found by. */
export interface EmojiEntry {
  /** The emoji character. */
  emoji: string
  /** Words it is found by; the first is its accessible name. */
  name: string
}

/** A named group of emoji. */
export interface EmojiCategory {
  /** Stable id. */
  id: string
  /** Heading of the group. */
  label: string
  /** The emoji of the group. */
  emoji: EmojiEntry[]
}

/** A reaction on an item: the emoji, how many and whether the viewer gave it. */
export interface Reaction {
  /** The emoji character. */
  emoji: string
  /** How many people reacted. */
  count: number
  /** Whether the viewer reacted. */
  mine: boolean
  /** Names of the people, for the tooltip. */
  users?: string[]
}

/** The texts of the reaction picker. */
export interface ReactionPickerLabels {
  /** Accessible name of the picker's trigger. */
  add: string
  /** Placeholder and name of the search box. */
  search: string
  /** Heading of the frequent row. */
  frequent: string
  /** Shown when the search finds nothing. */
  noResults: string
  /** `{emoji}`, `{count}`. */
  reaction: string
  /** `{emoji}`, `{count}` — toggle of your reaction. */
  toggle: string
}

export const REACTION_PICKER_LABELS: ReactionPickerLabels = {
  add: "Add reaction",
  search: "Search emoji",
  frequent: "Frequently used",
  noResults: "No emoji found",
  reaction: "{emoji} {count}",
  toggle: "React with {emoji} ({count})",
}

const e = (emoji: string, name: string): EmojiEntry => ({ emoji, name })

/** A small default set; pass your own `categories` for a full picker. */
export const DEFAULT_EMOJI: EmojiCategory[] = [
  {
    id: "smileys",
    label: "Smileys",
    emoji: [
      e("😀", "grinning smile happy"),
      e("😂", "joy laugh tears"),
      e("🙂", "slight smile"),
      e("😍", "heart eyes love"),
      e("🤔", "thinking hmm"),
      e("😅", "sweat smile relief"),
      e("😮", "open mouth wow surprised"),
      e("😢", "cry sad"),
      e("😡", "angry rage"),
      e("🥳", "party celebrate"),
      e("😴", "sleep tired"),
      e("🤯", "mind blown"),
    ],
  },
  {
    id: "gestures",
    label: "Gestures",
    emoji: [
      e("👍", "thumbs up yes like +1"),
      e("👎", "thumbs down no -1"),
      e("👏", "clap applause"),
      e("🙌", "raised hands hooray"),
      e("🙏", "pray thanks please"),
      e("👀", "eyes looking"),
      e("💪", "muscle strong"),
      e("👋", "wave hello"),
    ],
  },
  {
    id: "symbols",
    label: "Symbols",
    emoji: [
      e("❤️", "heart love"),
      e("🔥", "fire hot lit"),
      e("🎉", "tada party celebrate"),
      e("🚀", "rocket ship launch"),
      e("✅", "check done yes"),
      e("❌", "cross no wrong"),
      e("⚠️", "warning"),
      e("💯", "hundred perfect"),
      e("✨", "sparkles new"),
      e("🐛", "bug"),
    ],
  },
]

/**
 * An emoji picker in a popover: a search box, a "frequently used" row (`frequent`) and the emoji by
 * category in a grid; the arrow keys move between the emoji (↓ from the search box enters the
 * grid), Enter picks. The trigger is a small "add reaction" button unless `trigger` is passed.
 * `onPick` gets the emoji; the popover closes.
 */
export function ReactionPicker({
  onPick,
  categories = DEFAULT_EMOJI,
  frequent = ["👍", "❤️", "🎉", "🚀", "👀", "😂"],
  trigger,
  align = "start",
  disabled = false,
  labels: custom,
  className,
}: {
  /** Receives the picked emoji. */
  onPick: (emoji: string) => void
  /** The emoji by group; defaults to a small set (`DEFAULT_EMOJI`). */
  categories?: EmojiCategory[]
  /** The row shown above the groups when not searching. */
  frequent?: string[]
  /** A custom trigger element (rendered as the popover trigger). */
  trigger?: React.ReactElement
  /** Alignment of the popover to the trigger. */
  align?: "start" | "center" | "end"
  /** Disables the trigger. */
  disabled?: boolean
  /** Texts; defaults to `REACTION_PICKER_LABELS`. */
  labels?: Partial<ReactionPickerLabels>
  /** Classes for the popover content. */
  className?: string
}) {
  const labels = { ...REACTION_PICKER_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const q = query.trim().toLowerCase()
  const pick = (emoji: string) => {
    onPick(emoji)
    setOpen(false)
    setQuery("")
  }
  const shown = categories
    .map((c) => ({
      ...c,
      emoji: q
        ? c.emoji.filter((x) => x.name.includes(q) || x.emoji === q)
        : c.emoji,
    }))
    .filter((c) => c.emoji.length > 0)
  const cell =
    "flex size-8 items-center justify-center rounded-md text-lg outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
  // Arrow keys move through the emoji grid across the groups; ↑ ↓ keep the column by position,
  // since the groups end in partial rows.
  const onGridKey = (event: React.KeyboardEvent<HTMLElement>) => {
    const key = event.key
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(key))
      return
    const root = event.currentTarget.closest("[data-reaction-picker]")
    const cells = [
      ...(root?.querySelectorAll<HTMLElement>("[data-emoji-cell]") ?? []),
    ]
    const current = document.activeElement as HTMLElement
    const at = cells.indexOf(current)
    event.preventDefault()
    if (at === -1) return cells[0]?.focus()
    if (key === "ArrowRight") return cells[at + 1]?.focus()
    if (key === "ArrowLeft") return cells[at - 1]?.focus()
    const here = current.getBoundingClientRect()
    const down = key === "ArrowDown"
    const rows = cells.filter((c) => {
      const top = c.getBoundingClientRect().top
      return down ? top > here.top + 1 : top < here.top - 1
    })
    if (rows.length === 0) {
      if (!down) root?.querySelector<HTMLElement>("input")?.focus()
      return
    }
    const rowTop = down
      ? Math.min(...rows.map((c) => c.getBoundingClientRect().top))
      : Math.max(...rows.map((c) => c.getBoundingClientRect().top))
    const row = rows.filter(
      (c) => Math.abs(c.getBoundingClientRect().top - rowTop) < 1
    )
    const closest = row.reduce((best, c) =>
      Math.abs(c.getBoundingClientRect().left - here.left) <
      Math.abs(best.getBoundingClientRect().left - here.left)
        ? c
        : best
    )
    closest.focus()
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          trigger ?? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.add}
              disabled={disabled}
              className="rounded-full text-muted-foreground"
            />
          )
        }
      >
        {trigger ? undefined : <SmilePlusIcon />}
      </PopoverTrigger>
      <PopoverContent
        align={align}
        data-reaction-picker
        className={cn("w-72 gap-2 p-2", className)}
      >
        <div className="relative">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoFocus
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            placeholder={labels.search}
            aria-label={labels.search}
            onKeyDown={(ev) => {
              if (ev.key === "ArrowDown") onGridKey(ev)
            }}
            className="h-8 pl-7"
          />
        </div>
        <div
          className="flex max-h-64 flex-col gap-2 overflow-y-auto"
          onKeyDown={onGridKey}
        >
          {!q && frequent.length > 0 && (
            <div role="group" aria-label={labels.frequent}>
              <p className="px-1 pb-1 text-xs text-muted-foreground">
                {labels.frequent}
              </p>
              <div className="grid grid-cols-8">
                {frequent.map((em) => (
                  <button
                    key={em}
                    type="button"
                    data-emoji-cell
                    className={cell}
                    onClick={() => pick(em)}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          )}
          {shown.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              {labels.noResults}
            </p>
          ) : (
            shown.map((c) => (
              <div key={c.id} role="group" aria-label={c.label}>
                <p className="px-1 pb-1 text-xs text-muted-foreground">
                  {c.label}
                </p>
                <div className="grid grid-cols-8">
                  {c.emoji.map((x) => (
                    <button
                      key={x.emoji}
                      type="button"
                      data-emoji-cell
                      title={x.name.split(" ")[0]}
                      aria-label={x.name.split(" ")[0]}
                      className={cell}
                      onClick={() => pick(x.emoji)}
                    >
                      {x.emoji}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * The reactions under a comment or message: one pill per emoji with its count (yours outlined in
 * the primary colour; clicking toggles yours), then the picker to add one. `onToggle` gets the
 * emoji; the application updates the counts.
 */
export function ReactionBar({
  reactions,
  onToggle,
  picker = true,
  disabled = false,
  labels: custom,
  className,
}: {
  /** The reactions; those with a count of 0 are hidden. */
  reactions: Reaction[]
  /** Receives the emoji of a pill or of the picker. */
  onToggle: (emoji: string) => void
  /** Shows the picker after the pills. */
  picker?: boolean
  /** Read-only: the pills cannot be toggled and the picker is hidden. */
  disabled?: boolean
  /** Texts; defaults to `REACTION_PICKER_LABELS`. */
  labels?: Partial<ReactionPickerLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...REACTION_PICKER_LABELS, ...custom }
  return (
    <div
      data-slot="reaction-bar"
      className={cn("flex flex-wrap items-center gap-1", className)}
    >
      {reactions
        .filter((r) => r.count > 0)
        .map((r) => (
          <button
            key={r.emoji}
            type="button"
            aria-pressed={r.mine}
            aria-label={labels.toggle
              .replace("{emoji}", r.emoji)
              .replace("{count}", String(r.count))}
            title={r.users?.join(", ")}
            disabled={disabled}
            onClick={() => onToggle(r.emoji)}
            className={cn(
              "inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none",
              r.mine && "border-primary/50 bg-primary/10 text-primary"
            )}
          >
            <span aria-hidden>{r.emoji}</span>
            {r.count}
          </button>
        ))}
      {picker && !disabled && (
        <ReactionPicker onPick={onToggle} labels={labels} />
      )}
    </div>
  )
}

/** Toggles the viewer's reaction in a list (a helper for `onToggle`). */
export function toggleReaction(reactions: Reaction[], emoji: string) {
  const found = reactions.find((r) => r.emoji === emoji)
  if (!found) return [...reactions, { emoji, count: 1, mine: true }]
  return reactions
    .map((r) =>
      r.emoji === emoji
        ? { ...r, mine: !r.mine, count: r.count + (r.mine ? -1 : 1) }
        : r
    )
    .filter((r) => r.count > 0)
}
