// Web stand-in for expo-symbols in the native previews: SF Symbol and Material Symbol names
// mapped to lucide icons, so the previews need no icon font. In the iOS frame the SF name is
// used, in the Android frame the Material name (both map to the same glyphs here).
import {
  ArrowLeftRightIcon,
  BellIcon,
  CheckIcon,
  ChevronRightIcon,
  CircleIcon,
  CircleXIcon,
  GlobeIcon,
  InboxIcon,
  LayoutGridIcon,
  ListFilterIcon,
  ListIcon,
  MapPinIcon,
  PlusIcon,
  RotateCwIcon,
  SearchIcon,
  SendIcon,
  StarIcon,
  Trash2Icon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import { usePreview } from "./platform"

const ICONS: Record<string, typeof CircleIcon> = {
  // Material Symbols
  add: PlusIcon,
  check: CheckIcon,
  chevron_right: ChevronRightIcon,
  close: XIcon,
  delete: Trash2Icon,
  filter_list: ListFilterIcon,
  grid_view: LayoutGridIcon,
  inbox: InboxIcon,
  language: GlobeIcon,
  list: ListIcon,
  location_on: MapPinIcon,
  notifications: BellIcon,
  refresh: RotateCwIcon,
  search: SearchIcon,
  send: SendIcon,
  star: StarIcon,
  swap_horiz: ArrowLeftRightIcon,
  warning: TriangleAlertIcon,
  // SF Symbols (star is the same name in both)
  "arrow.clockwise": RotateCwIcon,
  "arrow.left.arrow.right": ArrowLeftRightIcon,
  bell: BellIcon,
  checkmark: CheckIcon,
  "chevron.right": ChevronRightIcon,
  "exclamationmark.triangle": TriangleAlertIcon,
  globe: GlobeIcon,
  "line.3.horizontal.decrease": ListFilterIcon,
  "list.bullet": ListIcon,
  magnifyingglass: SearchIcon,
  "mappin.and.ellipse": MapPinIcon,
  "paperplane.fill": SendIcon,
  plus: PlusIcon,
  "square.grid.2x2": LayoutGridIcon,
  tray: InboxIcon,
  trash: Trash2Icon,
  xmark: XIcon,
  "xmark.circle.fill": CircleXIcon,
}

/** A glyph by SF Symbol or Material Symbol name (a circle for unknown names). */
export function SystemIcon({
  name,
  size = 20,
  color,
  strokeWidth = 2,
}: {
  name: string
  size?: number
  color?: string
  strokeWidth?: number
}) {
  const Icon = ICONS[name] ?? CircleIcon
  return (
    <Icon
      aria-hidden
      size={size}
      color={color ?? "currentColor"}
      strokeWidth={strokeWidth}
      style={{ flexShrink: 0 }}
    />
  )
}

type SymbolName = string | { ios?: string; android?: string; web?: string }

export function SymbolView({
  name,
  size = 20,
  tintColor,
}: {
  name: SymbolName
  size?: number
  tintColor?: string
}) {
  const platform = usePreview()?.platform ?? "web"
  const key =
    typeof name === "string"
      ? name
      : ((platform === "ios"
          ? name.ios
          : platform === "android"
            ? name.android
            : name.web) ??
        name.web ??
        name.android ??
        "")
  return <SystemIcon name={key} size={size} color={tintColor} />
}
