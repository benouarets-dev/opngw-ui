import { Box, Button, Column, Host, Text } from "@expo/ui/jetpack-compose"
import {
  background,
  clip,
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
  Shapes,
  size,
} from "@expo/ui/jetpack-compose/modifiers"

import { EMPTY_ICON, type EmptyStateProps } from "./empty-state.types"
import { ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

/**
 * A Material 3 Expressive empty state: the icon sits in a 9-sided cookie
 * shape from the expressive shape library.
 */
export function EmptyState({
  icon = EMPTY_ICON,
  title = "Nothing here yet",
  description,
  actionLabel = "Create",
  onAction,
  fill,
}: EmptyStateProps) {
  const { colors } = useTheme()
  return (
    <Host
      matchContents={fill ? undefined : { vertical: true }}
      style={fill ? { flex: 1 } : undefined}
    >
      <Box contentAlignment="center" modifiers={fill ? [fillMaxSize()] : [fillMaxWidth()]}>
        <Column
          horizontalAlignment="center"
          verticalArrangement={{ spacedBy: 12 }}
          modifiers={[fillMaxWidth(), paddingAll(24)]}
        >
          <Box
            contentAlignment="center"
            modifiers={[size(96, 96), clip(Shapes.Material.Cookie9Sided), background(colors.secondary)]}
          >
            <ComposeSymbol icon={icon} size={40} color={colors.foreground} />
          </Box>
          <Text style={{ typography: "titleLarge", textAlign: "center" }} color={colors.foreground}>
            {title}
          </Text>
          {description ? (
            <Text
              style={{ typography: "bodyMedium", textAlign: "center" }}
              color={colors.mutedForeground}
            >
              {description}
            </Text>
          ) : null}
          {onAction ? (
            <Button
              onClick={onAction}
              colors={{ containerColor: colors.primary, contentColor: colors.primaryForeground }}
            >
              <Text color={colors.primaryForeground}>{actionLabel}</Text>
            </Button>
          ) : null}
        </Column>
      </Box>
    </Host>
  )
}
