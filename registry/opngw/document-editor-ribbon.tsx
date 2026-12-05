"use client"

import { CheckIcon, ChevronDownIcon, EllipsisIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** One choice of a ribbon menu. */
export interface RibbonOption {
  id: string
  label: string
  /** Shown instead of the label inside the toolbar menu (e.g. a colour swatch). */
  preview?: React.ReactNode
  /** Classes for the label (e.g. the style's own font) in the menu. */
  className?: string
  style?: React.CSSProperties
  shortcut?: string
  active?: boolean
  disabled?: boolean
  run: () => void
}

/** A ribbon control: a (toggle) button or a menu. */
export type RibbonAction =
  | {
      kind: "button"
      id: string
      label: string
      icon: React.ReactNode
      shortcut?: string
      /** `aria-keyshortcuts` value, e.g. `Meta+B`. */
      keys?: string
      /** A toggle: `aria-pressed` reflects it. */
      pressed?: boolean
      disabled?: boolean
      run: () => void
    }
  | {
      kind: "menu"
      id: string
      label: string
      icon?: React.ReactNode
      /** Text on the trigger, e.g. the current font. */
      text?: string
      /** Width of the trigger text in px (fixed so the ribbon does not jump). */
      width?: number
      /** `grid` lays options out as swatches. */
      layout?: "list" | "grid"
      disabled?: boolean
      options: RibbonOption[]
    }

/** A group of the ribbon, like "Font" or "Paragraph" in Word. */
export interface RibbonGroup {
  id: string
  label: string
  actions: RibbonAction[]
}

const ITEM = "[data-ribbon-item]"

function width(action: RibbonAction): number {
  if (action.kind === "button") return 30
  return (action.width ?? 0) + (action.icon ? 22 : 0) + 30
}

function groupWidth(group: RibbonGroup): number {
  return group.actions.reduce((sum, a) => sum + width(a), 0) + 13
}

function items(toolbar: HTMLElement) {
  return Array.from(toolbar.querySelectorAll<HTMLElement>(ITEM)).filter(
    (el) => !el.hasAttribute("disabled")
  )
}

/** Keeps exactly one item in the tab order (roving tabindex). */
function normalize(toolbar: HTMLElement, current?: HTMLElement) {
  const all = Array.from(toolbar.querySelectorAll<HTMLElement>(ITEM))
  const enabled = items(toolbar)
  const active =
    (current && enabled.includes(current) && current) ||
    enabled.find((el) => el.dataset.rovingCurrent === "true") ||
    enabled[0]
  for (const el of all) {
    const on = el === active
    el.tabIndex = on ? 0 : -1
    if (on) el.dataset.rovingCurrent = "true"
    else delete el.dataset.rovingCurrent
  }
}

/** Ref callback: roving tabindex that survives re-renders, plus the available width. */
function useRibbonRef(onWidth: (width: number) => void) {
  return React.useCallback(
    (toolbar: HTMLDivElement | null) => {
      if (!toolbar) return
      normalize(toolbar)
      const mutations = new MutationObserver(() => normalize(toolbar))
      mutations.observe(toolbar, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["disabled"],
      })
      const resize = new ResizeObserver(([entry]) =>
        onWidth(entry.contentRect.width)
      )
      resize.observe(toolbar)
      return () => {
        mutations.disconnect()
        resize.disconnect()
      }
    },
    [onWidth]
  )
}

function onRibbonKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
  const keys = ["ArrowLeft", "ArrowRight", "Home", "End"]
  if (!keys.includes(event.key)) return
  const target = event.target as HTMLElement
  if (!target.matches(ITEM)) return
  const list = items(event.currentTarget)
  const index = list.indexOf(target)
  if (index === -1) return
  event.preventDefault()
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? list.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : -1) + list.length) %
          list.length
  normalize(event.currentTarget, list[next])
  list[next].focus()
}

function title(label: string, shortcut?: string) {
  return shortcut ? `${label} (${shortcut})` : label
}

function ActionControl({ action }: { action: RibbonAction }) {
  if (action.kind === "button") {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        data-ribbon-item=""
        aria-label={action.label}
        aria-pressed={action.pressed}
        aria-keyshortcuts={action.keys}
        title={title(action.label, action.shortcut)}
        disabled={action.disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={action.run}
        className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
      >
        {action.icon}
      </Button>
    )
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-ribbon-item=""
        aria-label={
          action.text ? `${action.label}: ${action.text}` : action.label
        }
        title={action.label}
        disabled={action.disabled}
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1 px-1.5"
          />
        }
      >
        {action.icon}
        {action.text !== undefined && (
          <span
            className="truncate text-left text-xs"
            style={{ width: action.width }}
          >
            {action.text}
          </span>
        )}
        <ChevronDownIcon aria-hidden className="size-3 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className={cn(
          "w-auto",
          action.layout === "grid" ? "min-w-0" : "min-w-44"
        )}
        finalFocus={false}
      >
        {action.layout === "grid" ? (
          <div className="grid grid-cols-6 gap-1 p-1">
            {action.options.map((option) => (
              <DropdownMenuItem
                key={option.id}
                aria-label={option.label}
                title={option.label}
                onClick={option.run}
                className={cn(
                  "size-7 justify-center p-0",
                  option.active && "ring-2 ring-ring"
                )}
              >
                {option.preview}
              </DropdownMenuItem>
            ))}
          </div>
        ) : (
          action.options.map((option) => (
            <OptionItem key={option.id} option={option} />
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function OptionItem({ option }: { option: RibbonOption }) {
  return (
    <DropdownMenuItem
      disabled={option.disabled}
      onClick={option.run}
      aria-checked={option.active}
    >
      <CheckIcon
        aria-hidden
        className={cn("size-3.5", !option.active && "invisible")}
      />
      {option.preview}
      <span className={option.className} style={option.style}>
        {option.label}
      </span>
      {option.shortcut && (
        <DropdownMenuShortcut>{option.shortcut}</DropdownMenuShortcut>
      )}
    </DropdownMenuItem>
  )
}

/**
 * A Word-like ribbon: groups of buttons and menus in one row with separators. Groups that do not
 * fit move, from the right, into an overflow menu. Arrow keys, Home and End move between controls
 * (roving tabindex); toggles expose `aria-pressed`.
 */
export function Ribbon({
  groups,
  label,
  moreLabel,
  className,
}: {
  groups: RibbonGroup[]
  /** Accessible name of the toolbar. */
  label: string
  /** Label of the overflow menu. */
  moreLabel: string
  className?: string
}) {
  const [available, setAvailable] = React.useState<number>()
  const ref = useRibbonRef(setAvailable)

  let visible = groups.length
  if (available !== undefined) {
    const total = groups.reduce((sum, g) => sum + groupWidth(g), 0)
    if (total > available) {
      let used = 40
      visible = 0
      for (const group of groups) {
        const w = groupWidth(group)
        if (used + w > available) break
        used += w
        visible++
      }
    }
  }
  const shown = groups.slice(0, visible)
  const hidden = groups.slice(visible)

  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      onKeyDown={onRibbonKeyDown}
      className={cn(
        "flex min-w-0 items-center gap-0.5 overflow-hidden border-b bg-card px-1.5 py-1",
        className
      )}
    >
      {shown.map((group, i) => (
        <React.Fragment key={group.id}>
          {i > 0 && (
            <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-border" />
          )}
          <div
            role="group"
            aria-label={group.label}
            className="flex shrink-0 items-center gap-0.5"
          >
            {group.actions.map((action) => (
              <ActionControl key={action.id} action={action} />
            ))}
          </div>
        </React.Fragment>
      ))}
      {hidden.length > 0 && (
        <>
          <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-border" />
          <DropdownMenu>
            <DropdownMenuTrigger
              data-ribbon-item=""
              aria-label={moreLabel}
              title={moreLabel}
              render={<Button type="button" variant="ghost" size="icon-sm" />}
            >
              <EllipsisIcon aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-60"
              finalFocus={false}
            >
              {hidden.map((group, i) => (
                <DropdownMenuGroup key={group.id}>
                  {i > 0 && <DropdownMenuSeparator />}
                  <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
                  {group.actions.map((action) =>
                    action.kind === "button" ? (
                      <DropdownMenuItem
                        key={action.id}
                        disabled={action.disabled}
                        onClick={action.run}
                        aria-checked={action.pressed}
                      >
                        {action.icon}
                        {action.label}
                        {action.pressed && (
                          <CheckIcon aria-hidden className="ml-auto size-3.5" />
                        )}
                        {!action.pressed && action.shortcut && (
                          <DropdownMenuShortcut>
                            {action.shortcut}
                          </DropdownMenuShortcut>
                        )}
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuSub key={action.id}>
                        <DropdownMenuSubTrigger disabled={action.disabled}>
                          {action.icon}
                          {action.label}
                          {action.text && (
                            <span className="ml-auto max-w-20 truncate text-xs text-muted-foreground">
                              {action.text}
                            </span>
                          )}
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="min-w-44">
                          {action.options.map((option) => (
                            <OptionItem key={option.id} option={option} />
                          ))}
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                    )
                  )}
                </DropdownMenuGroup>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </div>
  )
}
