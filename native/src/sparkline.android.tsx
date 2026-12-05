import { Box, Row } from "@expo/ui/jetpack-compose"
import { background, clip, fillMaxWidth, height as heightModifier, semantics, Shapes, weight } from "@expo/ui/jetpack-compose/modifiers"

import { ComposeRoot } from "./internal/compose"
import { progressColor } from "./progress-bar.shared"
import { describe, normalize } from "./sparkline.shared"
import type { SparklineProps } from "./sparkline.types"
import { useTheme } from "./theme"

/** Thin bars, bottom-aligned, in the tone's colour (Compose has no chart in @expo/ui). */
export function Sparkline({ data, tone = "neutral", height = 32, accessibilityLabel }: SparklineProps) {
  const { colors } = useTheme()
  const color = progressColor(colors, tone)
  return (
    <ComposeRoot>
      <Row
        horizontalArrangement={{ spacedBy: 2 }}
        verticalAlignment="bottom"
        modifiers={[fillMaxWidth(), heightModifier(height), semantics({ contentDescription: accessibilityLabel ?? describe(data) })]}
      >
        {normalize(data).map((v, i) => (
          <Box
            key={i}
            modifiers={[weight(1), heightModifier(Math.max(2, v * height)), clip(Shapes.RoundedCorner(1)), background(color)]}
          />
        ))}
      </Row>
    </ComposeRoot>
  )
}
