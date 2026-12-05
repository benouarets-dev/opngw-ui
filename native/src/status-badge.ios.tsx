import { HStack, Image, Text } from "@expo/ui/swift-ui"
import {
  accessibilityElement,
  accessibilityLabel as a11yLabel,
  background,
  font,
  foregroundStyle,
  lineLimit,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, toneFill, toneSystemColor } from "./internal/apple"
import { TONE_LABELS } from "./status-badge.shared"
import type { StatusBadgeProps } from "./status-badge.types"

/**
 * A SwiftUI capsule tinted with the tone's system colour (green, orange, red, blue, gray): the
 * text in the colour, the fill in the colour at low opacity, like `.background(.green.opacity(0.15), in: .capsule)`.
 */
export function StatusBadge({
  tone = "neutral",
  label = TONE_LABELS[tone],
  dot = true,
  accessibilityLabel,
  testID,
}: StatusBadgeProps) {
  const color = toneSystemColor(tone)
  return (
    <SwiftUIRoot hug>
      <HStack
        spacing={5}
        testID={testID}
        modifiers={[
          padding({ horizontal: 9, vertical: 3 }),
          background(toneFill(tone), shapes.capsule()),
          accessibilityElement("combine"),
          a11yLabel(accessibilityLabel ?? `Status: ${label}`),
        ]}
      >
        {dot ? (
          <Image
            systemName="circle.fill"
            modifiers={[font({ size: 7 }), foregroundStyle(color)]}
          />
        ) : null}
        <Text
          modifiers={[
            font({ textStyle: "caption", weight: "semibold" }),
            foregroundStyle(color),
            lineLimit(1),
          ]}
        >
          {label}
        </Text>
      </HStack>
    </SwiftUIRoot>
  )
}
