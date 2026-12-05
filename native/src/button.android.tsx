import {
  Button as FilledButton,
  FilledTonalButton,
  Host,
  OutlinedButton,
  Row,
  Text,
  TextButton,
} from "@expo/ui/jetpack-compose"
import { semantics, testID as testTag } from "@expo/ui/jetpack-compose/modifiers"

import type { ButtonProps, ButtonVariant } from "./button.types"
import { ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

const COMPONENT = {
  filled: FilledButton,
  tonal: FilledTonalButton,
  outlined: OutlinedButton,
  text: TextButton,
  destructive: FilledButton,
} satisfies Record<ButtonVariant, unknown>

/** A Material 3 Expressive button (Jetpack Compose, round shape). */
export function Button({
  label = "Continue",
  variant = "filled",
  icon,
  onPress,
  disabled,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const { colors } = useTheme()
  const Component = COMPONENT[variant]
  const palette = {
    filled: { container: colors.primary, content: colors.primaryForeground },
    tonal: { container: colors.secondary, content: colors.secondaryForeground },
    outlined: { container: "transparent", content: colors.foreground },
    text: { container: "transparent", content: colors.foreground },
    destructive: { container: colors.destructive, content: "#ffffff" },
  }[variant]
  return (
    <Host matchContents>
      <Component
        onClick={onPress}
        enabled={!disabled}
        colors={{ containerColor: palette.container, contentColor: palette.content }}
        modifiers={[
          ...(accessibilityLabel
            ? [semantics({ contentDescription: accessibilityLabel })]
            : []),
          ...(testID ? [testTag(testID)] : []),
        ]}
      >
        <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
          {icon ? (
            <ComposeSymbol icon={icon} size={18} color={palette.content} />
          ) : null}
          <Text style={{ typography: "labelLarge" }} color={palette.content}>
            {label}
          </Text>
        </Row>
      </Component>
    </Host>
  )
}
