// "react-native" in the native previews: react-native-web, except that the colour scheme follows
// the site's theme inside a preview frame, and Switch looks like the iOS switch in the iOS frame.
// Outside a preview both behave exactly as react-native-web's.
import type { CSSProperties, ReactNode } from "react"
import {
  Switch as WebSwitch,
  useColorScheme as useSystemColorScheme,
} from "react-native-web"

import { usePreview } from "./platform"

export * from "react-native-web"

// iOS semantic colours (PlatformColor) as the iOS frame's CSS variables, e.g. "systemRed" →
// var(--ios-red), "secondarySystemGroupedBackground" → var(--ios-grouped-card).
const PLATFORM_COLORS: Record<string, string> = {
  systemGroupedBackground: "var(--ios-grouped-bg)",
  secondarySystemGroupedBackground: "var(--ios-grouped-card)",
  tertiarySystemFill:
    "light-dark(rgb(118 118 128 / 0.12), rgb(118 118 128 / 0.24))",
  white: "#fff",
  black: "#000",
  clear: "transparent",
}

export function PlatformColor(...names: string[]): string {
  const name = names[0] ?? "label"
  const known = PLATFORM_COLORS[name]
  if (known) return known
  const token = name
    .replace(/^system(?=[A-Z])/, "")
    .replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
    .replace(/^-/, "")
  return `var(--ios-${token}, currentColor)`
}

/** A light and a dark colour; the iOS frame sets color-scheme, so light-dark() picks one. */
export function DynamicColorIOS(colors: {
  light: string
  dark: string
}): string {
  return `light-dark(${colors.light}, ${colors.dark})`
}

export function useColorScheme(): "light" | "dark" | null {
  const preview = usePreview()
  const system = useSystemColorScheme()
  return preview ? preview.scheme : system
}

type SwitchProps = {
  value?: boolean
  onValueChange?: (value: boolean) => void
  disabled?: boolean
  accessible?: boolean
  trackColor?: { true?: string; false?: string }
  children?: ReactNode
}

export function Switch(props: SwitchProps) {
  const preview = usePreview()
  if (preview?.platform !== "ios") return <WebSwitch {...props} />
  const { value, onValueChange, disabled, accessible, trackColor } = props
  const style = trackColor?.true
    ? ({ "--ios-switch-on": trackColor.true } as CSSProperties)
    : undefined
  // accessible={false}: the parent row is the control and toggles it (see ListRow).
  if (accessible === false) {
    return (
      <span
        aria-hidden
        className="ios-switch"
        data-on={value ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        style={style}
      >
        <span />
      </span>
    )
  }
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!value}
      disabled={disabled}
      className="ios-switch"
      data-on={value ? "" : undefined}
      style={style}
      onClick={() => onValueChange?.(!value)}
    >
      <span />
    </button>
  )
}
