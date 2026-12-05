import { View } from "react-native"

import { progressColor } from "./progress-bar.shared"
import { describe, normalize } from "./sparkline.shared"
import type { SparklineProps } from "./sparkline.types"
import { useTheme } from "./theme"

/** Thin bottom-aligned bars in the tone's colour. */
export function Sparkline({ data, tone = "neutral", height = 32, accessibilityLabel }: SparklineProps) {
  const { colors } = useTheme()
  const color = progressColor(colors, tone)
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? describe(data)}
      style={{ flexDirection: "row", alignItems: "flex-end", gap: 2, height }}
    >
      {normalize(data).map((v, i) => (
        <View key={i} style={{ flex: 1, height: Math.max(2, v * height), borderRadius: 1, backgroundColor: color }} />
      ))}
    </View>
  )
}
