// Web stand-in for expo-glass-effect in the iOS previews: a GlassView is a view marked with
// data-np-glass, which preview.css turns into Liquid Glass (translucent fill, backdrop blur and
// saturation, specular edge). Approximation only: no refraction or lensing.
import type { ReactNode } from "react"
import { View } from "react-native-web"

/** An opaque `#rrggbb` tint gets glass translucency; other colours stay as given. */
function glassTint(color: string) {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color)
  if (!match) return color
  const [r, g, b] = match.slice(1).map((part) => parseInt(part, 16))
  return `rgba(${r}, ${g}, ${b}, 0.72)`
}

export function isLiquidGlassAvailable() {
  return true
}

export function isGlassEffectAPIAvailable() {
  return true
}

export function GlassView({
  glassEffectStyle = "regular",
  tintColor,
  isInteractive,
  style,
  children,
}: {
  glassEffectStyle?: "regular" | "clear" | "none"
  tintColor?: string
  isInteractive?: boolean
  style?: unknown
  children?: ReactNode
}) {
  return (
    <View
      dataSet={{
        npGlass: glassEffectStyle,
        ...(isInteractive ? { npInteractive: "true" } : {}),
      }}
      style={[
        tintColor ? { backgroundColor: glassTint(tintColor) } : null,
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function GlassContainer({
  style,
  children,
}: {
  style?: unknown
  children?: ReactNode
}) {
  return <View style={style}>{children}</View>
}

export { GlassContainer as GlassEffectContainer }
