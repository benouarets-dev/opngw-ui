// Web stand-in for @expo/ui/swift-ui in the iOS previews: the SwiftUI views the kit uses, drawn
// with HTML and the Liquid Glass styles of preview.css. An approximation of the system controls,
// not a port: sizes, colours and motion follow iOS 26, details differ.
import {
  Children,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"

import { SystemIcon } from "../expo-symbols"
import { arg, readModifiers, type Modifier } from "../modifier"
import { usePreview } from "../platform"

export { Host, RNHostView } from "../host"

type Mods = { modifiers?: Modifier[] }
type Insets =
  | number
  | {
      horizontal?: number
      vertical?: number
      top?: number
      bottom?: number
      leading?: number
      trailing?: number
    }

const ICON_SIZE: Record<string, number> = {
  mini: 13,
  small: 15,
  regular: 17,
  large: 19,
  extraLarge: 22,
}

const TEXT_STYLE: Record<string, CSSProperties> = {
  largeTitle: { fontSize: 34, fontWeight: 700 },
  title: { fontSize: 28 },
  title2: { fontSize: 22 },
  title3: { fontSize: 20 },
  headline: { fontSize: 17, fontWeight: 600 },
  body: { fontSize: 17 },
  callout: { fontSize: 16 },
  subheadline: { fontSize: 15 },
  footnote: { fontSize: 13 },
  caption: { fontSize: 12 },
  caption2: { fontSize: 11 },
}

const WEIGHT: Record<string, number> = {
  ultraLight: 200,
  thin: 250,
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  heavy: 800,
  black: 900,
}

type Font = {
  textStyle?: string
  size?: number
  weight?: string
  design?: string
}

/** A SwiftUI font as CSS: the text style's size, an explicit size, weight and design. */
function fontStyle(font: Font | undefined): CSSProperties {
  if (!font) return {}
  return {
    ...(font.textStyle ? TEXT_STYLE[font.textStyle] : {}),
    ...(font.size ? { fontSize: font.size } : {}),
    ...(font.weight ? { fontWeight: WEIGHT[font.weight] } : {}),
    ...(font.design === "monospaced"
      ? { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }
      : {}),
  }
}

/** A SwiftUI foreground style as a CSS colour. */
function foreground(style: unknown): string | undefined {
  if (typeof style === "string") return style
  if (typeof style === "object" && style !== null && "style" in style) {
    const level = (style as { style: string }).style
    if (level === "secondary") return "var(--ios-secondary-label)"
    if (level === "tertiary") return "var(--ios-tertiary-label)"
    return "var(--ios-label)"
  }
  return undefined
}

function insets(value: Insets | undefined): CSSProperties {
  if (value === undefined) return {}
  if (typeof value === "number") return { padding: value }
  return {
    paddingTop: value.top ?? value.vertical,
    paddingBottom: value.bottom ?? value.vertical,
    paddingLeft: value.leading ?? value.horizontal,
    paddingRight: value.trailing ?? value.horizontal,
  }
}

/** Layout modifiers shared by the stacks: padding, frame, glassEffect and the label. */
function layout(modifiers: Modifier[] | undefined) {
  const mods = readModifiers(modifiers)
  const frame = arg<{
    width?: number
    height?: number
    maxWidth?: number
    minHeight?: number
    maxHeight?: number
  }>(mods, "frame")
  const glass = arg<{
    glass?: { variant?: string; interactive?: boolean; tint?: string }
    shape?: string
    cornerRadius?: number
  }>(mods, "glassEffect")
  const style: CSSProperties = {
    ...insets(arg<Insets>(mods, "padding")),
    width: frame?.width,
    height: frame?.height,
    minHeight: frame?.minHeight,
    maxHeight: frame?.maxHeight,
    opacity: arg<number>(mods, "opacity"),
  }
  // maxWidth: .infinity takes the free width (shared with its siblings in a row; the full width in
  // a column). The axis of the parent decides, through data-fill-width in preview.css, so a
  // column never squeezes the view to its minHeight.
  const fillWidth = frame?.maxWidth === Infinity
  const bg = mods.get("background")
  if (bg) {
    style.backgroundColor = foreground(bg[0])
    style.borderRadius = shapeRadius(bg[1])
  }
  if (glass) {
    style.borderRadius =
      glass.shape === "circle" || glass.shape === "capsule"
        ? 9999
        : (glass.cornerRadius ?? 16)
    if (glass.glass?.tint) style.backgroundColor = glass.glass.tint
  }
  return {
    style,
    fillWidth,
    glass: glass ? (glass.glass?.variant ?? "regular") : undefined,
    interactive: glass?.glass?.interactive,
    label: arg<string>(mods, "accessibilityLabel"),
  }
}

/** The corner radius of a `shapes.*` value (see ./modifiers). */
function shapeRadius(shape: unknown): number | undefined {
  if (typeof shape !== "object" || shape === null) return undefined
  const s = shape as { shape?: string; cornerRadius?: number }
  if (s.shape === "capsule" || s.shape === "circle") return 9999
  if (s.shape === "roundedRectangle") return s.cornerRadius
  return undefined
}

export function Group({ children }: Mods & { children?: ReactNode }) {
  return <>{children}</>
}

export function Spacer({ minLength }: { minLength?: number }) {
  return (
    <span className="sui-spacer" style={{ flex: 1, minWidth: minLength }} />
  )
}

function Stack({
  axis,
  spacing,
  alignment,
  modifiers,
  children,
}: Mods & {
  axis: "row" | "column"
  spacing?: number
  alignment?: string
  children?: ReactNode
}) {
  const l = layout(modifiers)
  const mods = readModifiers(modifiers)
  const badge = arg<string | number>(mods, "badge")
  const align =
    alignment === "leading" || alignment === "top"
      ? "flex-start"
      : alignment === "trailing" || alignment === "bottom"
        ? "flex-end"
        : alignment === "firstTextBaseline" || alignment === "lastTextBaseline"
          ? "baseline"
          : "center"
  return (
    <div
      className="sui-stack"
      data-axis={axis}
      data-fill-width={l.fillWidth || undefined}
      data-np-glass={l.glass}
      data-np-interactive={l.interactive ? "true" : undefined}
      data-redacted={mods.has("redacted") || undefined}
      aria-label={l.label}
      style={{
        flexDirection: axis,
        gap: spacing ?? 8,
        // A leading VStack stretches its rows (SwiftUI's flexible views take the full width).
        alignItems:
          axis === "column" && align === "flex-start" ? "stretch" : align,
        ...l.style,
      }}
    >
      {children}
      {badge !== undefined && badge !== "" ? (
        <span className="sui-row-badge">{badge}</span>
      ) : null}
    </div>
  )
}

export function HStack(
  props: Mods & { spacing?: number; alignment?: string; children?: ReactNode }
) {
  return <Stack axis="row" {...props} />
}

export function VStack(
  props: Mods & { spacing?: number; alignment?: string; children?: ReactNode }
) {
  return <Stack axis="column" {...props} />
}

export function GlassEffectContainer({
  modifiers,
  children,
}: Mods & { spacing?: number; children?: ReactNode }) {
  const l = layout(modifiers)
  return (
    <div
      className="sui-glass-container"
      data-fill-width={l.fillWidth || undefined}
      aria-label={l.label}
      role="group"
      style={l.style}
    >
      {children}
    </div>
  )
}

export function Text({ modifiers, children }: Mods & { children?: ReactNode }) {
  const mods = readModifiers(modifiers)
  const lines = arg<number>(mods, "lineLimit")
  const l = layout(modifiers)
  return (
    <span
      className="sui-text"
      data-redacted={mods.has("redacted") || undefined}
      data-lines={lines}
      data-fill-width={l.fillWidth || undefined}
      aria-label={l.label}
      style={
        {
          ...l.style,
          ...fontStyle(arg<Font>(mods, "font")),
          color: foreground(arg(mods, "foregroundStyle")),
          fontVariantNumeric: mods.has("monospacedDigit")
            ? "tabular-nums"
            : undefined,
          textAlign: ({ center: "center", trailing: "right" } as const)[
            arg<string>(mods, "multilineTextAlignment") ?? ""
          ],
          "--lines": lines,
        } as CSSProperties
      }
    >
      {children}
    </span>
  )
}

export function Button({
  label,
  systemImage,
  role,
  onPress,
  testID,
  modifiers,
  children,
}: Mods & {
  label?: string
  systemImage?: string
  role?: "default" | "cancel" | "destructive"
  onPress?: () => void
  testID?: string
  children?: ReactNode
}) {
  const mods = readModifiers(modifiers)
  const style = arg<string>(mods, "buttonStyle") ?? "automatic"
  const size = arg<string>(mods, "controlSize") ?? "regular"
  const iconOnly = arg<string>(mods, "labelStyle") === "iconOnly"
  const shape = arg<string>(mods, "buttonBorderShape") ?? "capsule"
  const tint =
    arg<string>(mods, "tint") ??
    (role === "destructive" ? "var(--ios-red)" : undefined)
  const frame = arg<{ width?: number; height?: number; maxWidth?: number }>(
    mods,
    "frame"
  )
  const fg = foreground(arg(mods, "foregroundStyle"))
  if (style === "plain" && children) {
    // A plain button around a custom label: a list row, a tile. No chrome, the label as it is.
    return (
      <button
        type="button"
        className="sui-plain-button"
        data-role={role}
        data-testid={testID}
        disabled={arg<boolean>(mods, "disabled") === true}
        aria-label={arg<string>(mods, "accessibilityLabel")}
        onClick={onPress}
      >
        {children}
      </button>
    )
  }
  return (
    <button
      type="button"
      className="sui-button"
      data-style={style}
      data-size={size}
      data-shape={shape}
      data-icon-only={iconOnly ? "" : undefined}
      data-testid={testID}
      disabled={arg<boolean>(mods, "disabled") === true}
      aria-label={arg<string>(mods, "accessibilityLabel") ?? label}
      onClick={onPress}
      style={
        {
          "--sui-tint": tint,
          "--sui-fg": fg,
          width: frame?.maxWidth === Infinity ? "100%" : frame?.width,
          height: frame?.height,
        } as CSSProperties
      }
    >
      {systemImage ? (
        <SystemIcon
          name={systemImage}
          size={ICON_SIZE[size] ?? 17}
          strokeWidth={2.2}
        />
      ) : null}
      {!iconOnly && (label || children) ? (
        <span>{label ?? children}</span>
      ) : null}
    </button>
  )
}

export function ContentUnavailableView({
  title,
  systemImage,
  description,
  actions,
}: {
  title: string
  systemImage?: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="sui-unavailable">
      {systemImage ? (
        <SystemIcon name={systemImage} size={48} strokeWidth={1.5} />
      ) : null}
      <p className="sui-unavailable-title">{title}</p>
      {description ? (
        <p className="sui-unavailable-description">{description}</p>
      ) : null}
      {actions ? (
        <div className="sui-unavailable-actions">{actions}</div>
      ) : null}
    </div>
  )
}

export function ProgressView({
  value,
  modifiers,
}: Mods & { value?: number | null }) {
  const mods = readModifiers(modifiers)
  const determinate = typeof value === "number"
  if (arg<string>(mods, "progressViewStyle") === "circular")
    return (
      <span
        role="progressbar"
        className="sui-spinner"
        aria-label={arg<string>(mods, "accessibilityLabel") ?? "Loading"}
      />
    )
  return (
    <div
      role="progressbar"
      className="sui-progress"
      data-indeterminate={determinate ? undefined : ""}
      aria-label={arg<string>(mods, "accessibilityLabel")}
      aria-valuetext={arg<string>(mods, "accessibilityValue")}
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={determinate ? value : undefined}
      style={{ "--sui-tint": arg<string>(mods, "tint") } as CSSProperties}
    >
      <span style={determinate ? { width: `${value * 100}%` } : undefined} />
    </div>
  )
}

type PickerOption = { tag: string; label: ReactNode }

/** SwiftUI's Picker; every style renders as the segmented control here. */
export function Picker<T>({
  label,
  selection,
  onSelectionChange,
  modifiers,
  children,
}: Mods & {
  label?: string
  selection?: T
  onSelectionChange?: (selection: T) => void
  children?: ReactNode
}) {
  const mods = readModifiers(modifiers)
  const disabled = arg<boolean>(mods, "disabled") === true
  const options: PickerOption[] = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => {
      const props = (child as ReactElement<Mods & { children?: ReactNode }>)
        .props
      return {
        tag: String(arg(readModifiers(props.modifiers), "tag")),
        label: props.children,
      }
    })
  const index = Math.max(
    0,
    options.findIndex((option) => option.tag === String(selection))
  )
  if (arg<string>(mods, "pickerStyle") === "inline")
    return (
      <div
        role="radiogroup"
        aria-label={arg<string>(mods, "accessibilityLabel") ?? label}
        aria-disabled={disabled || undefined}
        className="sui-inline-picker"
      >
        {options.map((option) => (
          <button
            key={option.tag}
            type="button"
            role="radio"
            aria-checked={option.tag === String(selection)}
            disabled={disabled}
            className="sui-inline-option"
            onClick={() => onSelectionChange?.(option.tag as T)}
          >
            <span className="sui-inline-label">{option.label}</span>
            {option.tag === String(selection) ? (
              <SystemIcon name="checkmark" size={17} strokeWidth={2.6} />
            ) : null}
          </button>
        ))}
      </div>
    )
  return (
    <div
      role="radiogroup"
      aria-label={arg<string>(mods, "accessibilityLabel") ?? label}
      aria-disabled={disabled || undefined}
      className="sui-segmented"
      style={{ "--count": options.length, "--index": index } as CSSProperties}
    >
      <span className="sui-segmented-thumb" aria-hidden />
      {options.map((option) => (
        <button
          key={option.tag}
          type="button"
          role="radio"
          aria-checked={option.tag === String(selection)}
          disabled={disabled}
          onClick={() => onSelectionChange?.(option.tag as T)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** A sheet with detents: medium is a floating glass card, large nearly the full screen. */
export function BottomSheet({
  isPresented,
  onIsPresentedChange,
  children,
}: {
  isPresented: boolean
  onIsPresentedChange?: (presented: boolean) => void
  children?: ReactNode
}) {
  const overlay = usePreview()?.overlay
  if (!isPresented) return null
  const group = Children.toArray(children).find(isValidElement) as
    ReactElement<Mods> | undefined
  const mods = readModifiers(group?.props.modifiers)
  const detents = arg<string[]>(mods, "presentationDetents") ?? ["large"]
  const sheet = (
    <div className="np-layer">
      <div
        className="sui-sheet-scrim"
        onClick={() => onIsPresentedChange?.(false)}
      />
      <div
        role="dialog"
        aria-modal
        className="sui-sheet"
        data-detent={detents.includes("medium") ? "medium" : "large"}
      >
        {arg(mods, "presentationDragIndicator") === "visible" ? (
          <span className="sui-sheet-grabber" aria-hidden />
        ) : null}
        {children}
      </div>
    </div>
  )
  return overlay ? createPortal(sheet, overlay) : sheet
}

/** SwiftUI's `Image(systemName:)`: an SF Symbol drawn by the preview's icon set. */
export function Image({
  systemName,
  size,
  color,
  modifiers,
}: Mods & { systemName?: string; size?: number; color?: unknown }) {
  const mods = readModifiers(modifiers)
  const l = layout(modifiers)
  const font = fontStyle(arg<Font>(mods, "font"))
  const fontSize =
    typeof font.fontSize === "number"
      ? Math.round(font.fontSize * 1.1)
      : undefined
  return (
    <span
      className="sui-image"
      aria-hidden
      style={{
        ...l.style,
        color: foreground(arg(mods, "foregroundStyle")) ?? foreground(color),
      }}
    >
      {systemName ? (
        <SystemIcon
          name={systemName}
          size={fontSize ?? size ?? 17}
          strokeWidth={
            font.fontWeight && Number(font.fontWeight) >= 600 ? 2.6 : 2
          }
        />
      ) : null}
    </span>
  )
}

/** A hairline separator; a leading padding insets it. */
export function Divider({ modifiers }: Mods) {
  const pad = arg<Insets>(readModifiers(modifiers), "padding")
  const leading = typeof pad === "object" ? pad.leading : pad
  return <hr className="sui-divider" style={{ marginLeft: leading }} />
}

/** SwiftUI's `List`: the inset grouped style, scrolling, on the grouped background. */
export function List({ modifiers, children }: Mods & { children?: ReactNode }) {
  const mods = readModifiers(modifiers)
  const title = arg<string>(mods, "navigationTitle")
  return (
    <div
      className="sui-list"
      data-style={arg<string>(mods, "listStyle") ?? "automatic"}
      role="list"
    >
      {title ? <h2 className="sui-list-title">{title}</h2> : null}
      {children}
    </div>
  )
}

/**
 * A `Section` of a list: a footnote header in sentence case, the rows on a rounded card with
 * hairline separators inset to the text, a secondary footnote footer.
 */
export function Section({
  title,
  header,
  footer,
  children,
}: Mods & {
  title?: string
  header?: ReactNode
  footer?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="sui-section">
      {title || header ? (
        <div className="sui-section-header">{header ?? title}</div>
      ) : null}
      <div className="sui-section-card">
        {Children.toArray(children).map((row, index) => (
          <div key={index} className="sui-list-row" role="listitem">
            {row}
          </div>
        ))}
      </div>
      {footer ? <div className="sui-section-footer">{footer}</div> : null}
    </section>
  )
}

/**
 * SwiftUI's `Toggle` with the iOS switch: a symbol, the title and a footnote subtitle on the
 * leading edge; `labelsHidden` leaves only the switch.
 */
export function Toggle({
  label,
  systemImage,
  isOn,
  onIsOnChange,
  modifiers,
  children,
}: Mods & {
  label?: string
  systemImage?: string
  isOn?: boolean
  onIsOnChange?: (isOn: boolean) => void
  /** Custom label: a title Text and an optional subtitle Text. */
  children?: ReactNode
}) {
  const mods = readModifiers(modifiers)
  const hidden = mods.has("labelsHidden")
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={!!isOn}
      aria-label={arg<string>(mods, "accessibilityLabel") ?? label}
      disabled={arg<boolean>(mods, "disabled") === true}
      className="ios-switch"
      data-on={isOn ? "" : undefined}
      onClick={() => onIsOnChange?.(!isOn)}
    >
      <span />
    </button>
  )
  if (hidden || (!label && !children)) return control
  const [title, ...rest] = Children.toArray(children)
  return (
    <span className="sui-toggle">
      {systemImage ? (
        <span className="sui-image" style={{ color: "var(--ios-blue)" }}>
          <SystemIcon name={systemImage} size={19} />
        </span>
      ) : null}
      <span className="sui-toggle-label">
        {children ? title : <span className="sui-text">{label}</span>}
        {rest.length > 0 ? (
          <span className="sui-toggle-subtitle">{rest}</span>
        ) : null}
      </span>
      {control}
    </span>
  )
}

// Context menu and swipe actions ------------------------------------------------------------------

function slotOf(children: ReactNode, type: unknown) {
  return Children.toArray(children).find(
    (child) => isValidElement(child) && child.type === type
  ) as ReactElement<{ children?: ReactNode }> | undefined
}

function ContextMenuItems({ children }: { children?: ReactNode }) {
  return <>{children}</>
}
function ContextMenuTrigger({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

/**
 * A long press (or right click) on the trigger opens the actions in a Liquid Glass menu below it;
 * choosing an action or tapping outside closes it.
 */
export function ContextMenu({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const items = slotOf(children, ContextMenuItems)?.props.children
  const trigger = slotOf(children, ContextMenuTrigger)?.props.children
  const cancel = () => clearTimeout(timer.current)
  return (
    <div className="sui-context-menu">
      <div
        onContextMenu={(event) => {
          event.preventDefault()
          setOpen(true)
        }}
        onPointerDown={() => {
          cancel()
          timer.current = setTimeout(() => setOpen(true), 500)
        }}
        onPointerUp={cancel}
        onPointerLeave={cancel}
      >
        {trigger}
      </div>
      {open ? (
        <>
          <div className="sui-menu-backdrop" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="sui-menu"
            onClickCapture={() => setOpen(false)}
            onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
          >
            {items}
          </div>
        </>
      ) : null}
    </div>
  )
}
ContextMenu.Items = ContextMenuItems
ContextMenu.Trigger = ContextMenuTrigger

function SwipeActionsActions({
  children,
}: {
  edge?: "leading" | "trailing"
  children?: ReactNode
}) {
  return <>{children}</>
}

/**
 * Swiping the row to the leading edge (pointer drag, or Shift+← on the focused row) slides it
 * aside and reveals its trailing actions behind it; an action or a tap on the row closes it.
 */
export function SwipeActions({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const start = useRef<number | undefined>(undefined)
  const actions = slotOf(children, SwipeActionsActions)
  const rest = Children.toArray(children).filter(
    (child) => !(isValidElement(child) && child.type === SwipeActionsActions)
  )
  return (
    <div className="sui-swipe" data-open={open || undefined}>
      <div className="sui-swipe-actions" onClickCapture={() => setOpen(false)}>
        {actions?.props.children}
      </div>
      <div
        className="sui-swipe-content"
        onPointerDown={(event) => {
          start.current = event.clientX
        }}
        onPointerUp={(event) => {
          if (start.current === undefined) return
          const dx = event.clientX - start.current
          start.current = undefined
          if (dx < -30) setOpen(true)
          else if (dx > 30) setOpen(false)
        }}
        onClickCapture={(event) => {
          if (!open) return
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
        }}
        onKeyDown={(event) => {
          if (event.shiftKey && event.key === "ArrowLeft") setOpen(true)
          if (
            event.key === "Escape" ||
            (event.shiftKey && event.key === "ArrowRight")
          )
            setOpen(false)
        }}
      >
        {rest}
      </div>
    </div>
  )
}
SwipeActions.Actions = SwipeActionsActions

// Form controls -----------------------------------------------------------------------------------

type NativeState<T> = { value: T; set: (value: T) => void }

/** SwiftUI-side state: React state on the web. */
export function useNativeState<T>(initial: T): NativeState<T> {
  const [value, set] = useState(initial)
  return useMemo(() => ({ value, set }), [value])
}

const KEYBOARD_MODE: Record<
  string,
  "email" | "numeric" | "decimal" | "tel" | "url"
> = {
  emailAddress: "email",
  numberPad: "numeric",
  decimalPad: "decimal",
  phonePad: "tel",
  URL: "url",
}

function field(secure: boolean) {
  return function Field({
    text,
    placeholder,
    autoFocus,
    onTextChange,
    axis,
    modifiers,
  }: Mods & {
    text?: NativeState<string>
    placeholder?: string
    autoFocus?: boolean
    onTextChange?: (value: string) => void
    axis?: "horizontal" | "vertical"
  }) {
    const mods = readModifiers(modifiers)
    const submit = arg<() => void>(mods, "onSubmit")
    const props = {
      className: "sui-text-field",
      placeholder,
      autoFocus,
      value: text?.value ?? "",
      "aria-label": arg<string>(mods, "accessibilityLabel") ?? placeholder,
      disabled: arg<boolean>(mods, "disabled") === true,
      autoCapitalize:
        arg<string>(mods, "textInputAutocapitalization") === "never"
          ? "off"
          : undefined,
      autoCorrect: mods.has("autocorrectionDisabled") ? "off" : undefined,
      style: fontStyle(arg<Font>(mods, "font")),
    }
    if (axis === "vertical" && !secure)
      return (
        <textarea
          {...props}
          rows={3}
          onChange={(event) => {
            text?.set(event.target.value)
            onTextChange?.(event.target.value)
          }}
        />
      )
    return (
      <input
        {...props}
        type={secure ? "password" : "text"}
        inputMode={KEYBOARD_MODE[arg<string>(mods, "keyboardType") ?? ""]}
        onChange={(event) => {
          text?.set(event.target.value)
          onTextChange?.(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") submit?.()
        }}
      />
    )
  }
}

export const TextField = field(false)
export const SecureField = field(true)

export function Slider({
  value = 0,
  min = 0,
  max = 1,
  step,
  onValueChange,
  modifiers,
}: Mods & {
  value?: number
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number) => void
}) {
  const mods = readModifiers(modifiers)
  return (
    <input
      type="range"
      className="sui-slider"
      min={min}
      max={max}
      step={step ?? "any"}
      value={value}
      aria-label={arg<string>(mods, "accessibilityLabel")}
      disabled={arg<boolean>(mods, "disabled") === true}
      style={
        {
          "--sui-tint": arg<string>(mods, "tint"),
          "--fill": `${((value - min) / (max - min || 1)) * 100}%`,
        } as CSSProperties
      }
      onChange={(event) => onValueChange?.(Number(event.target.value))}
    />
  )
}

export function Stepper({
  label,
  value = 0,
  min = -Infinity,
  max = Infinity,
  step = 1,
  onValueChange,
  modifiers,
}: Mods & {
  label?: string
  value?: number
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number) => void
}) {
  const mods = readModifiers(modifiers)
  const disabled = arg<boolean>(mods, "disabled") === true
  return (
    <span className="sui-stepper-row">
      {label ? <span className="sui-text">{label}</span> : null}
      <span className="sui-stepper" role="group" aria-label={label}>
        <button
          type="button"
          aria-label="Decrement"
          disabled={disabled || value - step < min}
          onClick={() => onValueChange?.(value - step)}
        >
          −
        </button>
        <button
          type="button"
          aria-label="Increment"
          disabled={disabled || value + step > max}
          onClick={() => onValueChange?.(value + step)}
        >
          +
        </button>
      </span>
    </span>
  )
}

/** SwiftUI's Gauge; drawn as the circular capacity ring of Control Center. */
export function Gauge({
  value = 0,
  min = 0,
  max = 1,
  currentValueLabel,
  modifiers,
}: Mods & {
  value?: number
  min?: number
  max?: number
  currentValueLabel?: ReactNode
}) {
  const mods = readModifiers(modifiers)
  const fraction = Math.min(1, Math.max(0, (value - min) / (max - min || 1)))
  const scale = arg<number>(mods, "scaleEffect") ?? 1
  const size = 52 * scale
  const stroke = 6 * scale
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <span
      role="meter"
      className="sui-gauge"
      aria-label={arg<string>(mods, "accessibilityLabel")}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="sui-gauge-track"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${fraction * c} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ stroke: arg<string>(mods, "tint") ?? "var(--ios-blue)" }}
        />
      </svg>
      <span className="sui-gauge-label">{currentValueLabel}</span>
    </span>
  )
}

export function ScrollView({
  axes = "vertical",
  modifiers,
  children,
}: Mods & {
  axes?: "horizontal" | "vertical" | "both"
  showsIndicators?: boolean
  children?: ReactNode
}) {
  const anchor = arg<string>(readModifiers(modifiers), "defaultScrollAnchor")
  return (
    <div
      ref={(element) => {
        // defaultScrollAnchor("bottom") starts at the newest content.
        if (element && anchor === "bottom")
          element.scrollTop = element.scrollHeight
      }}
      className="sui-scroll"
      data-axes={axes}
      data-snap={
        readModifiers(modifiers).has("scrollTargetBehavior") || undefined
      }
      style={layout(modifiers).style}
    >
      {children}
    </div>
  )
}

const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
const isoTime = (date: Date) =>
  `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`

/** SwiftUI's compact DatePicker: the title, then date and time pills (native inputs on the web). */
export function DatePicker({
  title,
  selection,
  displayedComponents = ["date"],
  range,
  onDateChange,
  modifiers,
}: Mods & {
  title?: string
  selection?: Date
  displayedComponents?: ("date" | "hourAndMinute")[]
  range?: { start?: Date; end?: Date }
  onDateChange?: (date: Date) => void
}) {
  const mods = readModifiers(modifiers)
  const disabled = arg<boolean>(mods, "disabled") === true
  const value = selection ?? new Date()
  const change = (day: string | undefined, time: string | undefined) => {
    const next = new Date(value)
    if (day) {
      const [y, m, d] = day.split("-").map(Number)
      next.setFullYear(y, m - 1, d)
    }
    if (time) {
      const [h, min] = time.split(":").map(Number)
      next.setHours(h, min, 0, 0)
    }
    onDateChange?.(next)
  }
  return (
    <span className="sui-date-row">
      {title ? <span className="sui-text">{title}</span> : null}
      <span className="sui-date-pills">
        {displayedComponents.includes("date") ? (
          <input
            type="date"
            className="sui-date-pill"
            aria-label={title}
            disabled={disabled}
            value={isoDay(value)}
            min={range?.start ? isoDay(range.start) : undefined}
            max={range?.end ? isoDay(range.end) : undefined}
            onChange={(event) =>
              event.target.value && change(event.target.value, undefined)
            }
          />
        ) : null}
        {displayedComponents.includes("hourAndMinute") ? (
          <input
            type="time"
            className="sui-date-pill"
            aria-label={title}
            disabled={disabled}
            value={isoTime(value)}
            onChange={(event) =>
              event.target.value && change(undefined, event.target.value)
            }
          />
        ) : null}
      </span>
    </span>
  )
}

// Confirmation dialog, disclosure group, share link ---------------------------------------------

function ConfirmationDialogTrigger({ children }: { children?: ReactNode }) {
  return <>{children}</>
}
function ConfirmationDialogActions({ children }: { children?: ReactNode }) {
  return <>{children}</>
}
function ConfirmationDialogMessage({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

type ActionProps = {
  label?: string
  role?: "default" | "cancel" | "destructive"
  onPress?: () => void
}

/** SwiftUI's confirmationDialog: an action sheet from the bottom with a separate Cancel button. */
export function ConfirmationDialog({
  title,
  titleVisibility,
  isPresented,
  onIsPresentedChange,
  children,
}: {
  title?: string
  titleVisibility?: "automatic" | "visible" | "hidden"
  isPresented?: boolean
  onIsPresentedChange?: (presented: boolean) => void
  children?: ReactNode
}) {
  const overlay = usePreview()?.overlay
  const trigger = slotOf(children, ConfirmationDialogTrigger)?.props.children
  const message = slotOf(children, ConfirmationDialogMessage)?.props.children
  const actions = Children.toArray(
    slotOf(children, ConfirmationDialogActions)?.props.children
  )
    .filter(isValidElement)
    .map((child) => (child as ReactElement<ActionProps>).props)
  const dismiss = () => onIsPresentedChange?.(false)
  const press = (action: ActionProps) => {
    action.onPress?.()
    dismiss()
  }
  const cancel = actions.find((a) => a.role === "cancel")
  const sheet = isPresented ? (
    <div className="np-layer">
      <div className="sui-sheet-scrim" onClick={dismiss} />
      <div
        role="alertdialog"
        aria-modal
        aria-label={title}
        className="sui-action-sheet"
        onKeyDown={(event) => event.key === "Escape" && dismiss()}
      >
        <div className="sui-action-group">
          {(titleVisibility === "visible" && title) || message ? (
            <div className="sui-action-header">
              {titleVisibility === "visible" && title ? (
                <span className="sui-action-title">{title}</span>
              ) : null}
              {message ? (
                <span className="sui-action-message">{message}</span>
              ) : null}
            </div>
          ) : null}
          {actions
            .filter((a) => a.role !== "cancel")
            .map((action, i) => (
              <button
                key={i}
                type="button"
                className="sui-action"
                data-role={action.role}
                onClick={() => press(action)}
              >
                {action.label}
              </button>
            ))}
        </div>
        <button
          type="button"
          className="sui-action sui-action-cancel"
          onClick={() => (cancel ? press(cancel) : dismiss())}
        >
          {cancel?.label ?? "Cancel"}
        </button>
      </div>
    </div>
  ) : null
  return (
    <>
      {trigger}
      {sheet && overlay ? createPortal(sheet, overlay) : sheet}
    </>
  )
}
ConfirmationDialog.Trigger = ConfirmationDialogTrigger
ConfirmationDialog.Actions = ConfirmationDialogActions
ConfirmationDialog.Message = ConfirmationDialogMessage

/** SwiftUI's DisclosureGroup: the label with a chevron that turns when the content is shown. */
export function DisclosureGroup({
  label,
  isExpanded,
  onIsExpandedChange,
  children,
}: {
  label?: string
  isExpanded?: boolean
  onIsExpandedChange?: (expanded: boolean) => void
  children?: ReactNode
}) {
  return (
    <div className="sui-disclosure" data-expanded={isExpanded ? "" : undefined}>
      <button
        type="button"
        className="sui-disclosure-label"
        aria-expanded={!!isExpanded}
        onClick={() => onIsExpandedChange?.(!isExpanded)}
      >
        <span className="sui-text">{label}</span>
        <span className="sui-disclosure-chevron" aria-hidden>
          <SystemIcon name="chevron.right" size={14} strokeWidth={2.6} />
        </span>
      </button>
      {isExpanded ? (
        <div className="sui-disclosure-content">{children}</div>
      ) : null}
    </div>
  )
}

/** SwiftUI's ShareLink: the system share sheet; on the web the Web Share API or the clipboard. */
export function ShareLink({
  item,
  modifiers,
  children,
}: Mods & { item?: string; subject?: string; children?: ReactNode }) {
  const mods = readModifiers(modifiers)
  return (
    <button
      type="button"
      className="sui-share-link"
      aria-label={arg<string>(mods, "accessibilityLabel") ?? "Share"}
      onClick={() => {
        if (!item) return
        if (typeof navigator.share === "function")
          void navigator.share({ text: item }).catch(() => undefined)
        else void navigator.clipboard?.writeText(item)
      }}
    >
      {children}
    </button>
  )
}

// Menu and labeled content -------------------------------------------------------------------------

/**
 * SwiftUI's Menu: a button that opens its Buttons in a Liquid Glass menu. With onPrimaryAction a
 * tap runs that action and a long press (or right click) opens the menu.
 */
export function Menu({
  label,
  systemImage,
  onPrimaryAction,
  modifiers,
  children,
}: Mods & {
  label?: string
  systemImage?: string
  onPrimaryAction?: () => void
  children?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pressed = useRef(false)
  const mods = readModifiers(modifiers)
  const style = arg<string>(mods, "buttonStyle") ?? "automatic"
  const cancel = () => clearTimeout(timer.current)
  return (
    <div className="sui-context-menu">
      <button
        type="button"
        className="sui-button"
        data-style={style}
        data-size={arg<string>(mods, "controlSize") ?? "regular"}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={arg<string>(mods, "accessibilityLabel") ?? label}
        onContextMenu={(event) => {
          event.preventDefault()
          setOpen(true)
        }}
        onPointerDown={() => {
          if (!onPrimaryAction) return
          pressed.current = false
          cancel()
          timer.current = setTimeout(() => {
            pressed.current = true
            setOpen(true)
          }, 500)
        }}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onClick={() => {
          if (pressed.current) return
          if (onPrimaryAction) onPrimaryAction()
          else setOpen(true)
        }}
      >
        {systemImage ? <SystemIcon name={systemImage} size={17} /> : null}
        {label ? <span>{label}</span> : null}
        {onPrimaryAction ? null : (
          <SystemIcon name="chevron.up.chevron.down" size={12} />
        )}
      </button>
      {open ? (
        <>
          <div className="sui-menu-backdrop" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="sui-menu"
            onClickCapture={() => setOpen(false)}
            onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
          >
            {children}
          </div>
        </>
      ) : null}
    </div>
  )
}

/** SwiftUI's LabeledContent: the label leading, the content trailing in secondary colour. */
export function LabeledContent({
  label,
  modifiers,
  children,
}: Mods & { label?: string; children?: ReactNode }) {
  const l = layout(modifiers)
  return (
    <div className="sui-labeled" style={l.style}>
      <span className="sui-text">{label}</span>
      <span className="sui-labeled-value">{children}</span>
    </div>
  )
}

// Swift Charts --------------------------------------------------------------------------------------

type ChartPoint = { x: number | string; y: number; color?: string }

/** Swift Charts without axes: a line, an area or bars drawn as SVG, sized by style.height. */
export function Chart({
  type = "line",
  data = [],
  lineStyle,
  areaStyle,
  barStyle,
  pointStyle,
  style,
  modifiers,
}: Mods & {
  type?: "line" | "area" | "bar" | "point"
  showGrid?: boolean
  animate?: boolean
  data?: ChartPoint[]
  lineStyle?: { color?: string; width?: number }
  areaStyle?: { color?: string }
  barStyle?: { cornerRadius?: number }
  pointStyle?: { pointStyle?: string; pointSize?: number }
  style?: { height?: number }
}) {
  const mods = readModifiers(modifiers)
  const height = style?.height ?? 120
  const width = 300
  const ys = data.map((d) => d.y)
  const max = Math.max(...ys, 0)
  const min = Math.min(...ys, 0)
  const span = max - min || 1
  const y = (v: number) => height - ((v - min) / span) * (height - 4) - 2
  const step = data.length > 1 ? width / (data.length - 1) : width
  const color = lineStyle?.color ?? data[0]?.color ?? "var(--ios-blue)"
  if (type === "point")
    return (
      <svg
        role="img"
        className="sui-chart"
        aria-label={arg<string>(mods, "accessibilityLabel")}
        style={{ width: "100%", height, overflow: "visible" }}
      >
        {data.map((d, i) => (
          <circle
            key={i}
            cx={`${data.length > 1 ? (i / (data.length - 1)) * 100 : 50}%`}
            cy={`${(y(d.y) / height) * 100}%`}
            r={(pointStyle?.pointSize ?? 6) / 2}
            style={{ fill: d.color ?? color }}
          />
        ))}
      </svg>
    )
  const line = data
    .map(
      (d, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)},${y(d.y).toFixed(1)}`
    )
    .join("")
  return (
    <svg
      role="img"
      className="sui-chart"
      aria-label={arg<string>(mods, "accessibilityLabel")}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      style={{ width: "100%", height }}
    >
      {type === "bar"
        ? data.map((d, i) => {
            const bw = (width / data.length) * 0.7
            const top = y(Math.max(d.y, 0))
            return (
              <rect
                key={i}
                x={(i * width) / data.length + (width / data.length - bw) / 2}
                y={top}
                width={bw}
                height={Math.max(y(Math.min(d.y, 0)) - top, 1)}
                rx={barStyle?.cornerRadius ?? 0}
                style={{ fill: d.color ?? color }}
              />
            )
          })
        : null}
      {type === "area" ? (
        <path
          d={`${line}L${width},${height}L0,${height}Z`}
          style={
            areaStyle?.color
              ? { fill: areaStyle.color }
              : { fill: color, opacity: 0.25 }
          }
        />
      ) : null}
      {type === "line" || type === "area" ? (
        <path
          d={line}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeWidth={lineStyle?.width ?? 2}
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ stroke: color }}
        />
      ) : null}
    </svg>
  )
}

/** SwiftUI's ZStack: the children laid over each other, centred. */
export function ZStack({
  modifiers,
  children,
}: Mods & { children?: ReactNode }) {
  const l = layout(modifiers)
  return (
    <div className="sui-zstack" aria-label={l.label} style={l.style}>
      {children}
    </div>
  )
}

/** SwiftUI's Capsule shape, filled with its foregroundStyle and sized by frame. */
export function Capsule({ modifiers }: Mods) {
  const mods = readModifiers(modifiers)
  const l = layout(modifiers)
  return (
    <span
      className="sui-capsule"
      data-fill-width={l.fillWidth || undefined}
      style={{
        ...l.style,
        background:
          foreground(arg(mods, "foregroundStyle")) ?? "var(--ios-label)",
      }}
    />
  )
}

// Popover and Circle -------------------------------------------------------------------------------

function PopoverTrigger({ children }: { children?: ReactNode }) {
  return <>{children}</>
}
function PopoverContent({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

/** SwiftUI's popover: a Liquid Glass bubble with an arrow, anchored to the trigger. */
export function Popover({
  isPresented,
  onIsPresentedChange,
  arrowEdge = "top",
  children,
}: {
  isPresented?: boolean
  onIsPresentedChange?: (presented: boolean) => void
  arrowEdge?: "top" | "bottom" | "leading" | "trailing"
  children?: ReactNode
}) {
  const trigger = slotOf(children, PopoverTrigger)?.props.children
  const content = slotOf(children, PopoverContent)?.props.children
  return (
    <div className="sui-popover-anchor">
      {trigger}
      {isPresented ? (
        <>
          <div
            className="sui-menu-backdrop"
            onClick={() => onIsPresentedChange?.(false)}
          />
          <div
            role="dialog"
            className="sui-popover"
            data-arrow={arrowEdge}
            onKeyDown={(event) =>
              event.key === "Escape" && onIsPresentedChange?.(false)
            }
          >
            {content}
          </div>
        </>
      ) : null}
    </div>
  )
}
Popover.Trigger = PopoverTrigger
Popover.Content = PopoverContent

/** SwiftUI's Circle shape, filled with its foregroundStyle and sized by frame. */
export function Circle({ modifiers }: Mods) {
  const mods = readModifiers(modifiers)
  const l = layout(modifiers)
  return (
    <span
      className="sui-circle"
      style={{
        ...l.style,
        background:
          foreground(arg(mods, "foregroundStyle")) ?? "var(--ios-label)",
      }}
    />
  )
}

/** SwiftUI's LazyVStack: a VStack that only builds visible rows on iOS; all rows on the web. */
export function LazyVStack(
  props: Mods & { spacing?: number; alignment?: string; children?: ReactNode }
) {
  return <VStack {...props} />
}

/** SwiftUI's Rectangle shape, filled with its foregroundStyle and sized by frame. */
export function Rectangle({ modifiers }: Mods) {
  const mods = readModifiers(modifiers)
  const l = layout(modifiers)
  return (
    <span
      className="sui-rectangle"
      data-fill-width={l.fillWidth || undefined}
      style={{
        ...l.style,
        background:
          foreground(arg(mods, "foregroundStyle")) ?? "var(--ios-label)",
      }}
    />
  )
}
