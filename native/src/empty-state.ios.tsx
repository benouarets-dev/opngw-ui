import { Button, ContentUnavailableView } from "@expo/ui/swift-ui"
import { buttonStyle, controlSize } from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot } from "./internal/apple"
import { EMPTY_ICON, type EmptyStateProps } from "./empty-state.types"

/** SwiftUI's `ContentUnavailableView` with a prominent glass action in the accent colour. */
export function EmptyState({
  icon = EMPTY_ICON,
  title = "Nothing here yet",
  description,
  actionLabel = "Create",
  onAction,
  fill,
}: EmptyStateProps) {
  return (
    <SwiftUIRoot fill={fill} style={fill ? { flex: 1 } : undefined}>
      <ContentUnavailableView
        title={title}
        systemImage={icon.sf}
        description={description || undefined}
        actions={
          onAction ? (
            <Button
              label={actionLabel}
              onPress={onAction}
              modifiers={[buttonStyle("glassProminent"), controlSize("large")]}
            />
          ) : undefined
        }
      />
    </SwiftUIRoot>
  )
}
