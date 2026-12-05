import { Button as SwiftButton } from "@expo/ui/swift-ui"
import {
  accessibilityLabel as a11yLabel,
  buttonStyle,
  controlSize,
  disabled as disabledModifier,
  foregroundStyle,
  tint,
} from "@expo/ui/swift-ui/modifiers"

import type { ButtonProps, ButtonVariant } from "./button.types"
import { SwiftUIRoot, system } from "./internal/apple"

const STYLE = {
  filled: "glassProminent",
  tonal: "glass",
  outlined: "bordered",
  text: "borderless",
  destructive: "glassProminent",
} as const satisfies Record<ButtonVariant, string>

/**
 * A SwiftUI button with the Liquid Glass styles: `glassProminent` (filled, destructive), `glass`
 * (tonal), `bordered` (outlined) and `borderless` (text), at the large control size.
 */
export function Button({
  label = "Continue",
  variant = "filled",
  icon,
  onPress,
  disabled,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  // System colours: the accent (systemBlue) for prominent buttons, systemRed for destructive
  // ones, the label colour on the neutral glass and bordered styles.
  const color =
    variant === "destructive"
      ? [tint(system.red)]
      : variant === "filled"
        ? [tint(system.blue)]
        : [foregroundStyle(system.label)]
  return (
    <SwiftUIRoot hug>
      <SwiftButton
        label={label}
        systemImage={icon?.sf}
        role={variant === "destructive" ? "destructive" : "default"}
        onPress={onPress}
        testID={testID}
        modifiers={[
          buttonStyle(STYLE[variant]),
          controlSize("large"),
          ...color,
          disabledModifier(!!disabled),
          a11yLabel(accessibilityLabel ?? label),
        ]}
      />
    </SwiftUIRoot>
  )
}
