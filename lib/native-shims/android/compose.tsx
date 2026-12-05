// Web stand-in for @expo/ui/jetpack-compose in the Android previews: the Material 3 Expressive
// composables the kit uses, drawn with HTML and the M3 styles of preview.css (tonal colour roles
// from the opngw theme, the shape scale, state layers, shape morphing on press, the wavy
// progress indicator). An approximation of the system components, not a port.
import { CheckIcon } from "lucide-react"
import {
  Children,
  isValidElement,
  useMemo,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"

import { arg, readModifiers, type Modifier } from "../modifier"
import { usePreview } from "../platform"
import type { CornerRadii, ShapeSpec } from "./modifiers"

export { Host, RNHostView } from "../host"

type Mods = { modifiers?: Modifier[] }
type Colors = Record<string, string | undefined>
type Arrangement = string | { spacedBy?: number }

// Shapes ----------------------------------------------------------------------------------------

function cornerRadius(radius: number | CornerRadii): string {
  if (typeof radius === "number") return `${radius}px`
  const { topStart = 0, topEnd = 0, bottomEnd = 0, bottomStart = 0 } = radius
  return `${topStart}px ${topEnd}px ${bottomEnd}px ${bottomStart}px`
}

function shapeStyle(shape: ShapeSpec | undefined): CSSProperties {
  if (!shape) return {}
  switch (shape.kind) {
    case "circle":
      return { borderRadius: "50%", overflow: "hidden" }
    case "pill":
      return { borderRadius: 9999, overflow: "hidden" }
    case "rounded":
      return { borderRadius: cornerRadius(shape.radius), overflow: "hidden" }
    case "polygon":
      return { clipPath: shape.clipPath }
  }
}

export const Shape = {
  Pill: (): ShapeSpec => ({ kind: "pill" }),
  Circle: (): ShapeSpec => ({ kind: "circle" }),
  RoundedCorner: (radius: number | CornerRadii): ShapeSpec => ({
    kind: "rounded",
    radius,
  }),
}

// Modifiers -------------------------------------------------------------------------------------

/** The CSS and DOM props of a modifier chain. */
function composeProps(modifiers: Modifier[] | undefined) {
  const mods = readModifiers(modifiers)
  const style: CSSProperties = {}
  if (mods.has("fillMaxWidth"))
    Object.assign(style, { width: "100%", alignSelf: "stretch" })
  if (mods.has("fillMaxSize"))
    Object.assign(style, { width: "100%", flex: 1, alignSelf: "stretch" })
  const bg = arg<string>(mods, "background")
  if (bg) style.backgroundColor = bg
  Object.assign(style, shapeStyle(arg<ShapeSpec>(mods, "clip")))
  const all = arg<number>(mods, "paddingAll")
  if (all !== undefined) style.padding = all
  const pad = mods.get("padding") as number[] | undefined
  if (pad?.length === 1) style.padding = pad[0]
  else if (pad?.length === 2)
    Object.assign(style, { paddingInline: pad[0], paddingBlock: pad[1] })
  else if (pad?.length === 4)
    Object.assign(style, {
      paddingLeft: pad[0],
      paddingTop: pad[1],
      paddingRight: pad[2],
      paddingBottom: pad[3],
    })
  const size = mods.get("size") as number[] | undefined
  if (size)
    Object.assign(style, {
      width: size[0],
      height: size[1] ?? size[0],
      flexShrink: 0,
    })
  const width = arg<number>(mods, "width")
  if (width !== undefined) style.width = width
  const height = arg<number>(mods, "height")
  if (height !== undefined) style.height = height
  const opacity = arg<number>(mods, "alpha")
  if (opacity !== undefined) style.opacity = opacity
  const weight = arg<number>(mods, "weight")
  if (weight !== undefined) Object.assign(style, { flex: weight, minWidth: 0 })
  const combined = arg<{ onClick?: () => void; onLongClick?: () => void }>(
    mods,
    "combinedClickable"
  )
  return {
    style,
    onClick: arg<() => void>(mods, "clickable") ?? combined?.onClick,
    onLongClick: combined?.onLongClick,
    label: arg<{ contentDescription?: string }>(mods, "semantics")
      ?.contentDescription,
    testID: arg<string>(mods, "testID"),
  }
}

function colorVars(prefix: string, colors: Colors | undefined): CSSProperties {
  const vars: Record<string, string> = {}
  for (const [key, value] of Object.entries(colors ?? {})) {
    if (value)
      vars[
        `--${prefix}-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`
      ] = value
  }
  return vars as CSSProperties
}

// Slots -----------------------------------------------------------------------------------------

function slot(name: string) {
  function Slot({ children }: { children?: ReactNode }) {
    return <>{children}</>
  }
  Slot.displayName = name
  return Slot
}

type SlotType = ReturnType<typeof slot>

/** Splits children into the given slots and the rest. */
function slots(children: ReactNode, types: SlotType[]) {
  const found = new Map<SlotType, ReactNode>()
  const rest: ReactNode[] = []
  for (const child of Children.toArray(children)) {
    const type = isValidElement(child) ? (child.type as SlotType) : undefined
    if (type && types.includes(type)) {
      found.set(
        type,
        (child as ReactElement<{ children?: ReactNode }>).props.children
      )
    } else rest.push(child)
  }
  return { found, rest }
}

// Layout ----------------------------------------------------------------------------------------

function justify(arrangement: Arrangement | undefined): CSSProperties {
  if (typeof arrangement === "object") return { gap: arrangement.spacedBy }
  switch (arrangement) {
    case "center":
      return { justifyContent: "center" }
    case "end":
    case "bottom":
      return { justifyContent: "flex-end" }
    case "spaceBetween":
      return { justifyContent: "space-between" }
    case "spaceAround":
      return { justifyContent: "space-around" }
    case "spaceEvenly":
      return { justifyContent: "space-evenly" }
    default:
      return {}
  }
}

function align(alignment: string | undefined) {
  switch (alignment) {
    case "center":
    case "centerVertically":
    case "centerHorizontally":
      return "center"
    case "end":
    case "bottom":
      return "flex-end"
    default:
      return "flex-start"
  }
}

export function Row({
  horizontalArrangement,
  verticalAlignment,
  modifiers,
  children,
}: Mods & {
  horizontalArrangement?: Arrangement
  verticalAlignment?: string
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  return (
    <div
      className="cmp-layout"
      aria-label={p.label}
      onClick={p.onClick}
      style={{
        flexDirection: "row",
        alignItems: align(verticalAlignment),
        ...justify(horizontalArrangement),
        ...p.style,
      }}
    >
      {children}
    </div>
  )
}

export function Column({
  verticalArrangement,
  horizontalAlignment,
  modifiers,
  children,
}: Mods & {
  verticalArrangement?: Arrangement
  horizontalAlignment?: string
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  return (
    <div
      className="cmp-layout"
      aria-label={p.label}
      onClick={p.onClick}
      style={{
        flexDirection: "column",
        alignItems: align(horizontalAlignment),
        ...justify(verticalArrangement),
        ...p.style,
      }}
    >
      {children}
    </div>
  )
}

/** A scrolling column (LazyColumn); every child is an item. */
export function LazyColumn({
  verticalArrangement,
  horizontalAlignment,
  contentPadding,
  modifiers,
  children,
}: Mods & {
  verticalArrangement?: Arrangement
  horizontalAlignment?: string
  contentPadding?: {
    start?: number
    top?: number
    end?: number
    bottom?: number
  }
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  return (
    <div
      className="cmp-layout"
      role="list"
      aria-label={p.label}
      style={{
        flexDirection: "column",
        overflowY: "auto",
        alignItems: align(horizontalAlignment),
        ...justify(verticalArrangement),
        ...p.style,
        paddingLeft: contentPadding?.start,
        paddingTop: contentPadding?.top,
        paddingRight: contentPadding?.end,
        paddingBottom: contentPadding?.bottom,
      }}
    >
      {children}
    </div>
  )
}

/** PullToRefreshBox: the content as it is; the preview cannot be pulled. */
export function PullToRefreshBox({
  modifiers,
  children,
}: Mods & {
  isRefreshing?: boolean
  onRefresh?: () => void
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  return (
    <div className="cmp-layout" style={{ flexDirection: "column", ...p.style }}>
      {children}
    </div>
  )
}

export function Box({
  contentAlignment,
  modifiers,
  children,
}: Mods & { contentAlignment?: string; children?: ReactNode }) {
  const p = composeProps(modifiers)
  const centered = contentAlignment === "center"
  return (
    <div
      className="cmp-layout"
      aria-label={p.label}
      data-testid={p.testID}
      onClick={p.onClick}
      style={{
        flexDirection: "column",
        alignItems: centered ? "center" : "stretch",
        justifyContent: centered ? "center" : "flex-start",
        ...p.style,
      }}
    >
      {children}
    </div>
  )
}

// Text ------------------------------------------------------------------------------------------

export function Text({
  style,
  color,
  maxLines,
  modifiers,
  children,
}: Mods & {
  style?: {
    typography?: string
    textAlign?: CSSProperties["textAlign"]
    fontWeight?: string
    fontSize?: number
  }
  color?: string
  maxLines?: number
  overflow?: string
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  return (
    <span
      className="cmp-text"
      data-typography={style?.typography}
      data-clamp={maxLines ? "" : undefined}
      style={{
        color,
        textAlign: style?.textAlign,
        fontWeight: style?.fontWeight as CSSProperties["fontWeight"],
        fontSize: style?.fontSize,
        WebkitLineClamp: maxLines,
        ...p.style,
      }}
    >
      {children}
    </span>
  )
}

// Buttons ---------------------------------------------------------------------------------------

type ButtonProps = Mods & {
  onClick?: () => void
  enabled?: boolean
  colors?: Colors
  children?: ReactNode
}

function buttonOf(className: string, variant: string) {
  return function ComposeButton({
    onClick,
    enabled = true,
    colors,
    contentPadding,
    modifiers,
    children,
  }: ButtonProps & {
    contentPadding?: {
      start?: number
      end?: number
      top?: number
      bottom?: number
    }
  }) {
    const p = composeProps(modifiers)
    return (
      <button
        type="button"
        className={`${className} cmp-state`}
        data-variant={variant}
        disabled={!enabled}
        aria-label={p.label}
        data-testid={p.testID}
        onClick={onClick}
        style={{
          ...colorVars("cmp", {
            container: colors?.containerColor,
            content: colors?.contentColor,
          }),
          paddingLeft: contentPadding?.start,
          paddingRight: contentPadding?.end,
          paddingTop: contentPadding?.top,
          paddingBottom: contentPadding?.bottom,
          ...p.style,
        }}
      >
        {children}
      </button>
    )
  }
}

export const Button = buttonOf("cmp-button", "filled")
export const FilledTonalButton = buttonOf("cmp-button", "tonal")
export const OutlinedButton = buttonOf("cmp-button", "outlined")
export const TextButton = buttonOf("cmp-button", "text")

export const IconButton = buttonOf("cmp-icon-button", "standard")
export const FilledIconButton = buttonOf("cmp-icon-button", "filled")
export const FilledTonalIconButton = buttonOf("cmp-icon-button", "tonal")
export const OutlinedIconButton = buttonOf("cmp-icon-button", "outlined")

// Floating action buttons -----------------------------------------------------------------------

const FabIcon = slot("FloatingActionButton.Icon")
const FabText = slot("FloatingActionButton.Text")

function fabOf(size: "small" | "regular" | "large") {
  function Fab({
    onClick,
    modifiers,
    children,
  }: Mods & { onClick?: () => void; children?: ReactNode }) {
    const p = composeProps(modifiers)
    return (
      <button
        type="button"
        className="cmp-fab cmp-state"
        data-size={size}
        aria-label={p.label}
        data-testid={p.testID}
        onClick={onClick}
        style={p.style}
      >
        {children}
      </button>
    )
  }
  Fab.Icon = FabIcon
  return Fab
}

export const SmallFloatingActionButton = fabOf("small")
export const FloatingActionButton = fabOf("regular")
export const LargeFloatingActionButton = fabOf("large")

export function ExtendedFloatingActionButton({
  expanded = true,
  onClick,
  modifiers,
  children,
}: Mods & { expanded?: boolean; onClick?: () => void; children?: ReactNode }) {
  const p = composeProps(modifiers)
  const { found } = slots(children, [FabIcon, FabText])
  return (
    <button
      type="button"
      className="cmp-fab cmp-state"
      data-size="regular"
      data-extended={expanded ? "" : undefined}
      aria-label={p.label}
      data-testid={p.testID}
      onClick={onClick}
      style={p.style}
    >
      {found.get(FabIcon)}
      {expanded ? (
        <span className="cmp-fab-label">{found.get(FabText)}</span>
      ) : null}
    </button>
  )
}
ExtendedFloatingActionButton.Icon = FabIcon
ExtendedFloatingActionButton.Text = FabText

// Floating toolbar ------------------------------------------------------------------------------

function ToolbarFab({
  onPress,
  children,
}: {
  onPress?: () => void
  children?: ReactNode
}) {
  return (
    <button
      type="button"
      className="cmp-toolbar-fab cmp-state"
      onClick={onPress}
    >
      {children}
    </button>
  )
}

export function HorizontalFloatingToolbar({
  variant = "standard",
  modifiers,
  children,
}: Mods & {
  variant?: "standard" | "vibrant"
  expanded?: boolean
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  const items: ReactNode[] = []
  let fab: ReactNode = null
  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && child.type === ToolbarFab) fab = child
    else items.push(child)
  }
  return (
    <div
      className="cmp-toolbar-wrap"
      role="toolbar"
      aria-label={p.label}
      style={p.style}
    >
      <div className="cmp-toolbar" data-variant={variant}>
        {items}
      </div>
      {fab}
    </div>
  )
}
HorizontalFloatingToolbar.FloatingActionButton = ToolbarFab

// Segmented buttons -----------------------------------------------------------------------------

export function SingleChoiceSegmentedButtonRow({
  modifiers,
  children,
}: Mods & { children?: ReactNode }) {
  const p = composeProps(modifiers)
  return (
    <div
      className="cmp-segmented"
      role="radiogroup"
      aria-label={p.label}
      style={p.style}
    >
      {children}
    </div>
  )
}

const SegmentedLabel = slot("SegmentedButton.Label")

export function SegmentedButton({
  selected,
  onClick,
  enabled = true,
  colors,
  children,
}: {
  selected?: boolean
  onClick?: () => void
  enabled?: boolean
  colors?: Colors
  children?: ReactNode
}) {
  const { found } = slots(children, [SegmentedLabel])
  return (
    <button
      type="button"
      role="radio"
      aria-checked={!!selected}
      disabled={!enabled}
      className="cmp-segment cmp-state"
      onClick={onClick}
      style={colorVars("seg", colors)}
    >
      {selected ? <CheckIcon aria-hidden size={18} strokeWidth={2.4} /> : null}
      {found.get(SegmentedLabel)}
    </button>
  )
}
SegmentedButton.Label = SegmentedLabel

// Lists, switches, cards, surfaces --------------------------------------------------------------

const Headline = slot("ListItem.HeadlineContent")
const Supporting = slot("ListItem.SupportingContent")
const Overline = slot("ListItem.OverlineContent")
const Leading = slot("ListItem.LeadingContent")
const Trailing = slot("ListItem.TrailingContent")

export function ListItem({
  colors,
  modifiers,
  children,
}: Mods & { colors?: Colors; children?: ReactNode }) {
  const p = composeProps(modifiers)
  const { found } = slots(children, [
    Headline,
    Supporting,
    Overline,
    Leading,
    Trailing,
  ])
  return (
    <div
      className={p.onClick ? "cmp-list-item cmp-state" : "cmp-list-item"}
      role={p.onClick ? "button" : undefined}
      tabIndex={p.onClick ? 0 : undefined}
      aria-label={p.label}
      data-lines={found.has(Supporting) ? 2 : 1}
      onClick={p.onClick}
      onContextMenu={
        p.onLongClick
          ? (event) => {
              event.preventDefault()
              p.onLongClick?.()
            }
          : undefined
      }
      onKeyDown={(event) => {
        if (p.onLongClick && event.key === "ContextMenu") p.onLongClick()
        if (p.onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault()
          p.onClick()
        }
      }}
      style={{ backgroundColor: colors?.containerColor, ...p.style }}
    >
      {found.has(Leading) ? (
        <div className="cmp-list-leading">{found.get(Leading)}</div>
      ) : null}
      <div className="cmp-list-content">
        {found.has(Overline) ? (
          <div className="cmp-list-overline">{found.get(Overline)}</div>
        ) : null}
        <div className="cmp-list-headline">{found.get(Headline)}</div>
        {found.has(Supporting) ? (
          <div className="cmp-list-supporting">{found.get(Supporting)}</div>
        ) : null}
      </div>
      {found.has(Trailing) ? (
        <div className="cmp-list-trailing">{found.get(Trailing)}</div>
      ) : null}
    </div>
  )
}
ListItem.HeadlineContent = Headline
ListItem.SupportingContent = Supporting
ListItem.OverlineContent = Overline
ListItem.LeadingContent = Leading
ListItem.TrailingContent = Trailing

export function Switch({
  value,
  enabled = true,
  onCheckedChange,
  modifiers,
}: Mods & {
  value?: boolean
  enabled?: boolean
  onCheckedChange?: (value: boolean) => void
}) {
  const p = composeProps(modifiers)
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!value}
      aria-label={p.label}
      disabled={!enabled}
      className="cmp-switch"
      onClick={(event) => {
        // The switch consumes the click, as in Compose (a clickable row does not toggle twice).
        event.stopPropagation()
        onCheckedChange?.(!value)
      }}
    >
      <span>
        {value ? <CheckIcon aria-hidden size={16} strokeWidth={3} /> : null}
      </span>
    </button>
  )
}

export function Card({
  colors,
  modifiers,
  children,
}: Mods & { colors?: Colors; children?: ReactNode }) {
  const p = composeProps(modifiers)
  return (
    <div
      className={p.onClick ? "cmp-card cmp-state" : "cmp-card"}
      role={p.onClick ? "button" : undefined}
      tabIndex={p.onClick ? 0 : undefined}
      aria-label={p.label}
      onClick={p.onClick}
      style={{
        ...colorVars("cmp", {
          container: colors?.containerColor,
          content: colors?.contentColor,
        }),
        ...p.style,
      }}
    >
      {children}
    </div>
  )
}

export function Surface({
  color,
  contentColor,
  shape,
  modifiers,
  children,
}: Mods & {
  color?: string
  contentColor?: string
  shape?: ShapeSpec
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  return (
    <div
      className="cmp-surface"
      aria-label={p.label}
      data-testid={p.testID}
      style={{
        backgroundColor: color,
        color: contentColor,
        ...shapeStyle(shape),
        ...p.style,
      }}
    >
      {children}
    </div>
  )
}

// Progress --------------------------------------------------------------------------------------

/** The expressive wavy linear indicator: a wave up to the progress, then a gap, the flat track and the stop dot. */
export function LinearWavyProgressIndicator({
  progress,
  color,
  trackColor,
  modifiers,
}: Mods & {
  progress?: number | (() => number)
  color?: string
  trackColor?: string
}) {
  const p = composeProps(modifiers)
  const value = typeof progress === "function" ? progress() : progress
  const determinate = typeof value === "number"
  return (
    <div
      role="progressbar"
      className="cmp-wavy"
      data-indeterminate={determinate ? undefined : ""}
      aria-label={p.label}
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={determinate ? value : undefined}
      style={{
        ...colorVars("wavy", { active: color, track: trackColor }),
        ...p.style,
      }}
    >
      <span
        className="cmp-wavy-active"
        style={determinate ? { width: `${value * 100}%` } : undefined}
      />
      {!determinate || value < 1 ? <span className="cmp-wavy-track" /> : null}
      {determinate && value < 1 ? <span className="cmp-wavy-stop" /> : null}
    </div>
  )
}

// Text field ------------------------------------------------------------------------------------

type NativeState<T> = { value: T; set: (value: T) => void }

/** Compose-side state: React state on the web. */
export function useNativeState<T>(initial: T): NativeState<T> {
  const [value, set] = useState(initial)
  return useMemo(() => ({ value, set }), [value])
}

const ENTER_KEY_HINT: Record<
  string,
  "search" | "go" | "send" | "next" | "done"
> = {
  search: "search",
  go: "go",
  send: "send",
  next: "next",
  done: "done",
}

const Placeholder = slot("TextField.Placeholder")
const Label = slot("TextField.Label")
const LeadingIcon = slot("TextField.LeadingIcon")
const TrailingIcon = slot("TextField.TrailingIcon")

export function TextField({
  value,
  onValueChange,
  autoFocus,
  shape,
  colors,
  keyboardOptions,
  keyboardActions,
  modifiers,
  children,
}: Mods & {
  value?: NativeState<string>
  onValueChange?: (value: string) => void
  singleLine?: boolean
  autoFocus?: boolean
  shape?: ShapeSpec
  colors?: Colors
  keyboardOptions?: { imeAction?: string; autoCorrectEnabled?: boolean }
  keyboardActions?: Record<string, ((value: string) => void) | undefined>
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  const [focused, setFocused] = useState(false)
  const { found } = slots(children, [
    Placeholder,
    Label,
    LeadingIcon,
    TrailingIcon,
  ])
  const text = value?.value ?? ""
  const action = keyboardOptions?.imeAction ?? "done"
  return (
    <div
      className="cmp-textfield"
      data-focused={focused ? "" : undefined}
      style={{
        backgroundColor: focused
          ? colors?.focusedContainerColor
          : colors?.unfocusedContainerColor,
        ...colorVars("field", {
          indicator: focused
            ? colors?.focusedIndicatorColor
            : colors?.unfocusedIndicatorColor,
        }),
        ...shapeStyle(shape),
        ...p.style,
      }}
    >
      {found.has(LeadingIcon) ? (
        <span className="cmp-field-icon">{found.get(LeadingIcon)}</span>
      ) : null}
      <span className="cmp-field-input">
        <input
          value={text}
          autoFocus={autoFocus}
          aria-label={p.label}
          enterKeyHint={ENTER_KEY_HINT[action] ?? "done"}
          autoCorrect={
            keyboardOptions?.autoCorrectEnabled === false ? "off" : undefined
          }
          style={{ caretColor: colors?.cursorColor }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => {
            value?.set(event.target.value)
            onValueChange?.(event.target.value)
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return
            const key = `on${action.charAt(0).toUpperCase()}${action.slice(1)}`
            keyboardActions?.[key]?.(text)
          }}
        />
        {!text && found.has(Placeholder) ? (
          <span className="cmp-field-placeholder" aria-hidden>
            {found.get(Placeholder)}
          </span>
        ) : null}
      </span>
      {found.has(TrailingIcon) ? (
        <span className="cmp-field-icon">{found.get(TrailingIcon)}</span>
      ) : null}
    </div>
  )
}
TextField.Placeholder = Placeholder
TextField.Label = Label
TextField.LeadingIcon = LeadingIcon
TextField.TrailingIcon = TrailingIcon

// Bottom sheet ----------------------------------------------------------------------------------

export function ModalBottomSheet({
  onDismissRequest,
  showDragHandle = true,
  containerColor,
  children,
}: {
  onDismissRequest?: () => void
  showDragHandle?: boolean
  skipPartiallyExpanded?: boolean
  containerColor?: string
  children?: ReactNode
}) {
  const overlay = usePreview()?.overlay
  const sheet = (
    <div className="np-layer">
      <div className="cmp-sheet-scrim" onClick={onDismissRequest} />
      <div
        role="dialog"
        aria-modal
        className="cmp-sheet"
        style={{ backgroundColor: containerColor }}
      >
        {showDragHandle ? (
          <span className="cmp-sheet-handle" aria-hidden />
        ) : null}
        {children}
      </div>
    </div>
  )
  return overlay ? createPortal(sheet, overlay) : sheet
}

// Menus -----------------------------------------------------------------------------------------

const MenuTrigger = slot("DropdownMenu.Trigger")
const MenuItems = slot("DropdownMenu.Items")

/** A Material 3 menu anchored below its trigger while `expanded`; outside taps dismiss it. */
export function DropdownMenu({
  expanded,
  onDismissRequest,
  children,
}: {
  expanded?: boolean
  onDismissRequest?: () => void
  children?: ReactNode
}) {
  const { found } = slots(children, [MenuTrigger, MenuItems])
  return (
    <div className="cmp-menu-anchor">
      {found.get(MenuTrigger)}
      {expanded ? (
        <>
          <div className="cmp-menu-backdrop" onClick={onDismissRequest} />
          <div
            role="menu"
            className="cmp-menu"
            onKeyDown={(event) =>
              event.key === "Escape" && onDismissRequest?.()
            }
          >
            {found.get(MenuItems)}
          </div>
        </>
      ) : null}
    </div>
  )
}
DropdownMenu.Trigger = MenuTrigger
DropdownMenu.Items = MenuItems

const MenuItemText = slot("DropdownMenuItem.Text")
const MenuItemLeadingIcon = slot("DropdownMenuItem.LeadingIcon")

/** A menu row: optional leading icon and its text, with a state layer. */
export function DropdownMenuItem({
  onClick,
  elementColors,
  children,
}: {
  onClick?: () => void
  elementColors?: { textColor?: string; leadingIconColor?: string }
  children?: ReactNode
}) {
  const { found } = slots(children, [MenuItemText, MenuItemLeadingIcon])
  return (
    <button
      type="button"
      role="menuitem"
      className="cmp-menu-item cmp-state"
      style={{ color: elementColors?.textColor }}
      onClick={onClick}
    >
      {found.has(MenuItemLeadingIcon) ? (
        <span
          className="cmp-menu-icon"
          style={{ color: elementColors?.leadingIconColor }}
        >
          {found.get(MenuItemLeadingIcon)}
        </span>
      ) : null}
      <span>{found.get(MenuItemText)}</span>
    </button>
  )
}
DropdownMenuItem.Text = MenuItemText
DropdownMenuItem.LeadingIcon = MenuItemLeadingIcon

// Progress, chips, slider -----------------------------------------------------------------------

export function CircularProgressIndicator({
  progress,
  color,
  trackColor,
  strokeWidth = 4,
  modifiers,
}: Mods & {
  progress?: number | (() => number)
  color?: string
  trackColor?: string
  strokeWidth?: number
  gapSize?: number
}) {
  const p = composeProps(modifiers)
  const value = typeof progress === "function" ? progress() : progress
  const determinate = typeof value === "number"
  const size = 100
  const stroke = (strokeWidth / 48) * size
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const arc = determinate ? value * c : c * 0.3
  return (
    <div
      role="progressbar"
      className="cmp-circular"
      data-indeterminate={determinate ? undefined : ""}
      aria-label={p.label}
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={determinate ? value : undefined}
      style={{ width: 48, height: 48, ...p.style }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width="100%"
        height="100%"
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          style={{
            stroke: trackColor ?? "var(--md-surface-container-highest)",
          }}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ stroke: color ?? "var(--md-primary)" }}
        />
      </svg>
    </div>
  )
}

const ChipLabel = slot("FilterChip.Label")
const ChipLeadingIcon = slot("FilterChip.LeadingIcon")

export function FilterChip({
  selected,
  onClick,
  enabled = true,
  modifiers,
  children,
}: Mods & {
  selected?: boolean
  onClick?: () => void
  enabled?: boolean
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  const { found } = slots(children, [ChipLabel, ChipLeadingIcon])
  return (
    <button
      type="button"
      className="cmp-filter-chip"
      aria-pressed={!!selected}
      data-selected={selected ? "" : undefined}
      disabled={!enabled}
      onClick={onClick}
      style={p.style}
    >
      {found.get(ChipLeadingIcon)}
      {found.get(ChipLabel)}
    </button>
  )
}
FilterChip.Label = ChipLabel
FilterChip.LeadingIcon = ChipLeadingIcon

export function FlowRow({
  horizontalArrangement,
  verticalArrangement,
  modifiers,
  children,
}: Mods & {
  horizontalArrangement?: Arrangement
  verticalArrangement?: Arrangement
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  const column =
    typeof verticalArrangement === "object"
      ? verticalArrangement.spacedBy
      : undefined
  return (
    <div
      className="cmp-layout"
      aria-label={p.label}
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        ...justify(horizontalArrangement),
        rowGap:
          column ??
          (typeof horizontalArrangement === "object"
            ? horizontalArrangement.spacedBy
            : undefined),
        ...p.style,
      }}
    >
      {children}
    </div>
  )
}

export function Slider({
  value = 0,
  min = 0,
  max = 1,
  steps = 0,
  enabled = true,
  onValueChange,
  modifiers,
}: Mods & {
  value?: number
  min?: number
  max?: number
  steps?: number
  enabled?: boolean
  onValueChange?: (value: number) => void
}) {
  const p = composeProps(modifiers)
  return (
    <input
      type="range"
      className="cmp-slider"
      min={min}
      max={max}
      step={steps > 0 ? (max - min) / (steps + 1) : "any"}
      value={value}
      disabled={!enabled}
      aria-label={p.label}
      style={
        {
          "--fill": `${((value - min) / (max - min || 1)) * 100}%`,
          ...p.style,
        } as CSSProperties
      }
      onChange={(event) => onValueChange?.(Number(event.target.value))}
    />
  )
}

/** The Material 3 Expressive loading indicator: a morphing shape, drawn as a pulsing polygon. */
export function LoadingIndicator({
  color,
  modifiers,
}: Mods & { color?: string }) {
  const p = composeProps(modifiers)
  return (
    <span
      role="progressbar"
      className="cmp-loading"
      aria-label={p.label ?? "Loading"}
      style={{ color: color ?? "var(--md-primary)", ...p.style }}
    />
  )
}

function DatePickerDialogBody({
  initialDate,
  selectableDates,
  onDateSelected,
  onDismissRequest,
}: {
  initialDate?: string
  selectableDates?: { start?: Date; end?: Date }
  onDateSelected?: (date: string) => void
  onDismissRequest?: () => void
}) {
  const [day, setDay] = useState(
    (initialDate ?? new Date().toISOString()).slice(0, 10)
  )
  const iso = (d?: Date) => d?.toISOString().slice(0, 10)
  return (
    <div className="np-layer">
      <div className="cmp-sheet-scrim" onClick={onDismissRequest} />
      <div
        role="dialog"
        aria-modal
        aria-label="Select date"
        className="cmp-dialog"
      >
        <span className="cmp-dialog-title">Select date</span>
        <input
          type="date"
          className="cmp-date-input"
          value={day}
          min={iso(selectableDates?.start)}
          max={iso(selectableDates?.end)}
          onChange={(event) => setDay(event.target.value)}
        />
        <div className="cmp-dialog-actions">
          <button
            type="button"
            className="cmp-button"
            data-variant="text"
            onClick={onDismissRequest}
          >
            Cancel
          </button>
          <button
            type="button"
            className="cmp-button"
            data-variant="text"
            onClick={() =>
              onDateSelected?.(new Date(`${day}T12:00:00`).toISOString())
            }
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

/** Material 3's DatePickerDialog, with the browser's date input inside. */
export function DatePickerDialog(
  props: Parameters<typeof DatePickerDialogBody>[0]
) {
  const overlay = usePreview()?.overlay
  const dialog = <DatePickerDialogBody {...props} />
  return overlay ? createPortal(dialog, overlay) : dialog
}

// Alert dialog and animated visibility ------------------------------------------------------------

const AlertTitle = slot("AlertDialog.Title")
const AlertText = slot("AlertDialog.Text")
const AlertConfirm = slot("AlertDialog.ConfirmButton")
const AlertDismiss = slot("AlertDialog.DismissButton")

/** Material 3's AlertDialog: title, text and the dismiss and confirm buttons at the end. */
export function AlertDialog({
  onDismissRequest,
  children,
}: {
  onDismissRequest?: () => void
  children?: ReactNode
}) {
  const overlay = usePreview()?.overlay
  const { found } = slots(children, [
    AlertTitle,
    AlertText,
    AlertConfirm,
    AlertDismiss,
  ])
  const dialog = (
    <div className="np-layer">
      <div className="cmp-sheet-scrim" onClick={onDismissRequest} />
      <div
        role="alertdialog"
        aria-modal
        className="cmp-dialog"
        onKeyDown={(event) => event.key === "Escape" && onDismissRequest?.()}
      >
        {found.has(AlertTitle) ? (
          <div className="cmp-dialog-title">{found.get(AlertTitle)}</div>
        ) : null}
        {found.has(AlertText) ? (
          <div className="cmp-dialog-text">{found.get(AlertText)}</div>
        ) : null}
        <div className="cmp-dialog-actions">
          {found.get(AlertDismiss)}
          {found.get(AlertConfirm)}
        </div>
      </div>
    </div>
  )
  return overlay ? createPortal(dialog, overlay) : dialog
}
AlertDialog.Title = AlertTitle
AlertDialog.Text = AlertText
AlertDialog.ConfirmButton = AlertConfirm
AlertDialog.DismissButton = AlertDismiss

type Transition = { kind: string }

export const EnterTransition = {
  expandVertically: (): Transition => ({ kind: "expandVertically" }),
  fadeIn: (): Transition => ({ kind: "fadeIn" }),
}
export const ExitTransition = {
  shrinkVertically: (): Transition => ({ kind: "shrinkVertically" }),
  fadeOut: (): Transition => ({ kind: "fadeOut" }),
}

/** Compose's AnimatedVisibility; the enter transition plays as a CSS animation. */
export function AnimatedVisibility({
  visible,
  enterTransition,
  children,
}: {
  visible?: boolean
  enterTransition?: Transition
  exitTransition?: Transition
  children?: ReactNode
}) {
  if (!visible) return null
  return (
    <div className="cmp-animated" data-enter={enterTransition?.kind}>
      {children}
    </div>
  )
}

/** Material 3's Badge: a small pill with a count or short label. */
export function Badge({
  containerColor,
  contentColor,
  children,
}: {
  containerColor?: string
  contentColor?: string
  children?: ReactNode
}) {
  return (
    <span
      className="cmp-badge"
      style={{ backgroundColor: containerColor, color: contentColor }}
    >
      {children}
    </span>
  )
}

/** Material 3's RadioButton: a ring with a filled dot when selected. */
export function RadioButton({
  selected,
  enabled = true,
  onClick,
  colors,
}: {
  selected?: boolean
  enabled?: boolean
  onClick?: () => void
  colors?: { selectedColor?: string; unselectedColor?: string }
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={!!selected}
      disabled={!enabled}
      className="cmp-radio"
      data-selected={selected ? "" : undefined}
      style={
        {
          "--cmp-radio": selected
            ? colors?.selectedColor
            : colors?.unselectedColor,
        } as CSSProperties
      }
      onClick={onClick}
    />
  )
}

export type SnackbarHostRef = {
  showSnackbar: (options: {
    message: string
    actionLabel?: string
    duration?: "short" | "long" | "indefinite"
  }) => Promise<"dismissed" | "actionPerformed">
}

/** Material 3's SnackbarHost: showSnackbar shows a bar for its duration and then resolves. */
export function SnackbarHost({
  ref,
  modifiers,
}: Mods & { ref?: (host: SnackbarHostRef | null) => void }) {
  const p = composeProps(modifiers)
  const [message, setMessage] = useState<string | null>(null)
  const [host] = useState<SnackbarHostRef>(() => ({
    showSnackbar: ({ message, duration = "short" }) =>
      new Promise((resolve) => {
        setMessage(message)
        setTimeout(
          () => {
            setMessage(null)
            resolve("dismissed")
          },
          duration === "long" ? 10000 : 4000
        )
      }),
  }))
  // A stable callback, so the host is handed over once on mount and taken back on unmount.
  const [attach] = useState(() => (element: HTMLDivElement | null) => {
    if (!element) return
    ref?.(host)
    return () => ref?.(null)
  })
  return (
    <div ref={attach} role="status" aria-live="polite" style={p.style}>
      {message ? <div className="cmp-snackbar">{message}</div> : null}
    </div>
  )
}

/** Material 3's multi-browse carousel: items of the preferred width that snap while scrolling. */
export function HorizontalMultiBrowseCarousel({
  preferredItemWidth = 180,
  itemSpacing = 8,
  modifiers,
  children,
}: Mods & {
  preferredItemWidth?: number
  itemSpacing?: number
  children?: ReactNode
}) {
  const p = composeProps(modifiers)
  return (
    <div
      className="cmp-carousel"
      aria-label={p.label}
      style={
        {
          gap: itemSpacing,
          "--item-width": `${preferredItemWidth}px`,
          ...p.style,
        } as CSSProperties
      }
    >
      {children}
    </div>
  )
}
