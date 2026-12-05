// Web stand-in for @expo/ui/jetpack-compose/modifiers: modifiers are recorded by name and turned
// into CSS by composeProps (./compose.tsx); Shapes describe clip shapes, including the
// expressive cookie.
import { modifier } from "../modifier"

export type CornerRadii = {
  topStart?: number
  topEnd?: number
  bottomStart?: number
  bottomEnd?: number
}

export type ShapeSpec =
  | { kind: "rounded"; radius: number | CornerRadii }
  | { kind: "circle" }
  | { kind: "pill" }
  | { kind: "polygon"; clipPath: string }

/** A 9-lobed cookie as a CSS polygon: r(θ) = 46 + 4·cos(9θ) percent of the box. */
const COOKIE_9 = `polygon(${Array.from({ length: 144 }, (_, i) => {
  const t = (i / 144) * 2 * Math.PI
  const r = 46 + 4 * Math.cos(9 * t)
  const x = 50 + r * Math.cos(t - Math.PI / 2)
  const y = 50 + r * Math.sin(t - Math.PI / 2)
  return `${x.toFixed(2)}% ${y.toFixed(2)}%`
}).join(", ")})`

export const Shapes = {
  Circle: { kind: "circle" } as ShapeSpec,
  Pill: (): ShapeSpec => ({ kind: "pill" }),
  RoundedCorner: (radius: number | CornerRadii): ShapeSpec => ({
    kind: "rounded",
    radius,
  }),
  Material: {
    Cookie9Sided: { kind: "polygon", clipPath: COOKIE_9 } as ShapeSpec,
  },
}

export const alpha = modifier("alpha")
export const background = modifier("background")
export const clickable = modifier("clickable")
export const combinedClickable = modifier("combinedClickable")
export const clip = modifier("clip")
export const fillMaxSize = modifier("fillMaxSize")
export const fillMaxWidth = modifier("fillMaxWidth")
export const padding = modifier("padding")
export const paddingAll = modifier("paddingAll")
export const semantics = modifier("semantics")
export const size = modifier("size")
export const height = modifier("height")
export const testID = modifier("testID")
export const weight = modifier("weight")
export const width = modifier("width")
