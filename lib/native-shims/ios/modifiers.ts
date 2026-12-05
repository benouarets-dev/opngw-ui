// Web stand-in for @expo/ui/swift-ui/modifiers: each modifier is recorded by name and read by
// the components in ./swift-ui.tsx.
import { modifier } from "../modifier"

export const accessibilityElement = modifier("accessibilityElement")
export const accessibilityHint = modifier("accessibilityHint")
export const accessibilityLabel = modifier("accessibilityLabel")
export const accessibilityValue = modifier("accessibilityValue")
export const background = modifier("background")
export const badge = modifier("badge")
export const buttonBorderShape = modifier("buttonBorderShape")
export const buttonStyle = modifier("buttonStyle")
export const contentShape = modifier("contentShape")
export const controlSize = modifier("controlSize")
export const datePickerStyle = modifier("datePickerStyle")
export const defaultScrollAnchor = modifier("defaultScrollAnchor")
export const disabled = modifier("disabled")
export const font = modifier("font")
export const foregroundStyle = modifier("foregroundStyle")
export const frame = modifier("frame")
export const glassEffect = modifier("glassEffect")
export const labelsHidden = modifier("labelsHidden")
export const labelStyle = modifier("labelStyle")
export const layoutPriority = modifier("layoutPriority")
export const lineLimit = modifier("lineLimit")
export const listRowBackground = modifier("listRowBackground")
export const listRowInsets = modifier("listRowInsets")
export const listStyle = modifier("listStyle")
export const minimumScaleFactor = modifier("minimumScaleFactor")
export const monospacedDigit = modifier("monospacedDigit")
export const multilineTextAlignment = modifier("multilineTextAlignment")
export const navigationTitle = modifier("navigationTitle")
export const opacity = modifier("opacity")
export const padding = modifier("padding")
export const pickerStyle = modifier("pickerStyle")
export const presentationDetents = modifier("presentationDetents")
export const presentationDragIndicator = modifier("presentationDragIndicator")
export const progressViewStyle = modifier("progressViewStyle")
export const redacted = modifier("redacted")
export const refreshable = modifier("refreshable")
export const scrollTargetBehavior = modifier("scrollTargetBehavior")
export const scrollTargetLayout = modifier("scrollTargetLayout")
// scrollClipDisabled: recorded only; a CSS scroll container always clips its overflow.
export const scrollClipDisabled = modifier("scrollClipDisabled")
export const scrollEdgeEffectStyle = modifier("scrollEdgeEffectStyle")
export const tag = modifier("tag")
export const textSelection = modifier("textSelection")
export const tint = modifier("tint")
export const truncationMode = modifier("truncationMode")

export const autocorrectionDisabled = modifier("autocorrectionDisabled")
export const gaugeStyle = modifier("gaugeStyle")
export const keyboardType = modifier("keyboardType")
export const onSubmit = modifier("onSubmit")
export const scaleEffect = modifier("scaleEffect")
export const textInputAutocapitalization = modifier(
  "textInputAutocapitalization"
)
/** SwiftUI shapes for `background`, `contentShape` and the like, as plain descriptions. */
export const shapes = {
  rectangle: () => ({ shape: "rectangle" }),
  circle: () => ({ shape: "circle" }),
  ellipse: () => ({ shape: "ellipse" }),
  capsule: (params?: { roundedCornerStyle?: string }) => ({
    shape: "capsule",
    ...params,
  }),
  roundedRectangle: (params: {
    cornerRadius?: number
    roundedCornerStyle?: string
  }) => ({ shape: "roundedRectangle", ...params }),
  containerRelativeShape: () => ({ shape: "containerRelativeShape" }),
}
