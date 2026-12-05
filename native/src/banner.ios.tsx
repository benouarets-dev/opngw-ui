import { Button, HStack, Image, Spacer, Text, VStack } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  background,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers"

import { BANNER_ICON } from "./banner.shared"
import type { BannerProps } from "./banner.types"
import { SwiftUIRoot, system, toneFill, toneSystemColor } from "./internal/apple"

/** An inline notice: the tone's symbol and colour on its translucent fill, rounded 16 pt. */
export function Banner({ title, message, tone = "info", icon, actionLabel, onAction, onDismiss }: BannerProps) {
  const color = toneSystemColor(tone)
  return (
    <SwiftUIRoot>
      <HStack
        alignment="top"
        spacing={12}
        modifiers={[padding({ all: 14 }), background(toneFill(tone), shapes.roundedRectangle({ cornerRadius: 16 }))]}
      >
        <Image systemName={(icon ?? BANNER_ICON[tone]).sf} modifiers={[font({ textStyle: "title3" }), foregroundStyle(color)]} />
        <VStack alignment="leading" spacing={4}>
          <Text modifiers={[font({ textStyle: "subheadline", weight: "semibold" })]}>{title}</Text>
          {message ? (
            <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel)]}>
              {message}
            </Text>
          ) : null}
          {actionLabel && onAction ? (
            <Button
              label={actionLabel}
              onPress={onAction}
              modifiers={[buttonStyle("bordered"), controlSize("small")]}
            />
          ) : null}
        </VStack>
        <Spacer />
        {onDismiss ? (
          <Button
            systemImage="xmark"
            onPress={onDismiss}
            modifiers={[buttonStyle("plain"), foregroundStyle(system.secondaryLabel), a11yLabel("Dismiss")]}
          />
        ) : null}
      </HStack>
    </SwiftUIRoot>
  )
}
