"use client"

import { CheckIcon, PaletteIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** A set of five series colours, with its own steps for light and dark. */
export interface ChartPalette {
  id: string
  label: string
  light: [string, string, string, string, string]
  dark: [string, string, string, string, string]
}

/**
 * The palettes to choose from. The colour ones are checked for colour-vision deficiency in this
 * order (adjacent series stay apart); keep the order when you add series.
 */
export const CHART_PALETTES: ChartPalette[] = [
  {
    id: "opngw",
    label: "opngw",
    light: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4"],
    dark: ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181"],
  },
  {
    id: "cool",
    label: "Cool",
    light: ["#2a78d6", "#1baf7a", "#6250d6", "#e87ba4", "#008300"],
    dark: ["#3987e5", "#199e70", "#9085e9", "#d55181", "#008300"],
  },
  {
    id: "vivid",
    label: "Vivid",
    light: ["#eb6834", "#2a78d6", "#eda100", "#6250d6", "#e87ba4"],
    dark: ["#d95926", "#3987e5", "#c98500", "#9085e9", "#d55181"],
  },
  {
    id: "mono",
    label: "Monochrome",
    light: ["#525252", "#a1a1a1", "#262626", "#737373", "#d4d4d4"],
    dark: ["#e5e5e5", "#a1a1a1", "#737373", "#d4d4d4", "#525252"],
  },
]

/** The localStorage key of the choice. */
export const CHART_PALETTE_KEY = "opngw-chart-palette"
const STYLE_ID = "opngw-chart-palette"
const EVENT = "opngw-chart-palette"

/** The CSS that sets `--chart-1` to `--chart-5` for a palette, light and `.dark`. */
export function chartPaletteCss(palette: ChartPalette) {
  const vars = (colors: string[]) =>
    colors.map((c, i) => `--chart-${i + 1}:${c};`).join("")
  return `:root{${vars(palette.light)}}.dark{${vars(palette.dark)}}`
}

/**
 * An inline script for the document head that applies the stored palette before the first
 * paint, so charts never flash in the default colours:
 * `<script dangerouslySetInnerHTML={{ __html: CHART_PALETTE_SCRIPT }} />`.
 */
export const CHART_PALETTE_SCRIPT = `try{var p=${JSON.stringify(
  Object.fromEntries(CHART_PALETTES.map((p) => [p.id, chartPaletteCss(p)]))
)}[localStorage.getItem(${JSON.stringify(CHART_PALETTE_KEY)})];if(p){var s=document.createElement("style");s.id=${JSON.stringify(STYLE_ID)};s.textContent=p;document.head.appendChild(s)}}catch(e){}`

function read(): string {
  try {
    return localStorage.getItem(CHART_PALETTE_KEY) ?? CHART_PALETTES[0].id
  } catch {
    return CHART_PALETTES[0].id
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(EVENT, listener)
  window.addEventListener("storage", listener)
  return () => {
    window.removeEventListener(EVENT, listener)
    window.removeEventListener("storage", listener)
  }
}

/** Applies and stores a palette; the theme's own colours count as the first palette. */
export function setChartPalette(id: string) {
  const palette = CHART_PALETTES.find((p) => p.id === id) ?? CHART_PALETTES[0]
  let style = document.getElementById(STYLE_ID)
  if (!style) {
    style = document.createElement("style")
    style.id = STYLE_ID
    document.head.appendChild(style)
  }
  style.textContent = chartPaletteCss(palette)
  try {
    localStorage.setItem(CHART_PALETTE_KEY, palette.id)
  } catch {
    // Private mode: the choice holds until the page is closed.
  }
  window.dispatchEvent(new Event(EVENT))
}

/** The chosen palette's id; `undefined` while rendering on the server. */
export function useChartPalette() {
  return React.useSyncExternalStore(subscribe, read, () => undefined)
}

function Swatches({ colors }: { colors: string[] }) {
  return (
    <span aria-hidden className="flex">
      {colors.map((c, i) => (
        <span
          key={i}
          className="size-3 rounded-full ring-2 ring-popover not-first:-ml-1"
          style={{ background: c }}
        />
      ))}
    </span>
  )
}

/**
 * A menu to choose the chart palette: each entry with its five colours. The choice is stored in
 * localStorage and applied to every chart at once by setting `--chart-1` to `--chart-5`; add
 * `CHART_PALETTE_SCRIPT` to the document head so it holds on reload without a flash.
 */
export function ChartPalettePicker({
  label = "Chart colours",
  className,
}: {
  label?: string
  className?: string
}) {
  const current = useChartPalette()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            title={label}
            className={className}
          />
        }
      >
        <PaletteIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          {CHART_PALETTES.map((palette) => (
            <DropdownMenuItem
              key={palette.id}
              onClick={() => setChartPalette(palette.id)}
            >
              <Swatches colors={palette.light} />
              <span className="flex-1">{palette.label}</span>
              <CheckIcon
                aria-hidden
                className={cn(current !== palette.id && "invisible")}
              />
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
