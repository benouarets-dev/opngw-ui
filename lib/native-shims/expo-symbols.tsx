// Web stand-in for expo-symbols in the native previews: SF Symbol and Material Symbol names
// mapped to lucide icons, so the previews need no icon font. In the iOS frame the SF name is
// used, in the Android frame the Material name (both map to the same glyphs here).
import {
  ChartColumnIcon,
  ArrowUpDownIcon,
  SquareIcon,
  Undo2Icon,
  ChevronUpIcon,
  ShareIcon,
  BadgeCheckIcon,
  CalendarIcon,
  CircleAlertIcon,
  CircleDashedIcon,
  CircleMinusIcon,
  LoaderCircleIcon,
  ArrowLeftRightIcon,
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  CircleCheckIcon,
  CopyIcon,
  GaugeIcon,
  InfoIcon,
  MinusIcon,
  OctagonXIcon,
  PackageIcon,
  TurtleIcon,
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
  "chart.bar": ChartColumnIcon,
  bar_chart: ChartColumnIcon,
  "info.circle": InfoIcon,
  "arrow.up.arrow.down": ArrowUpDownIcon,
  sort: ArrowUpDownIcon,
  "arrow.uturn.backward": Undo2Icon,
  undo: Undo2Icon,
  paperplane: SendIcon,
  "square.fill": SquareIcon,
  "circle.fill": CircleIcon,
  "chevron.up": ChevronUpIcon,
  expand_less: ChevronUpIcon,
  "chevron.down": ChevronDownIcon,
  expand_more: ChevronDownIcon,
  "square.and.arrow.up": ShareIcon,
  share: ShareIcon,
  calendar: CalendarIcon,
  calendar_today: CalendarIcon,
  cancel: CircleXIcon,
  check_circle: CircleCheckIcon,
  "checkmark.seal.fill": BadgeCheckIcon,
  circle: CircleIcon,
  "circle.dotted.circle": CircleDashedIcon,
  content_copy: CopyIcon,
  do_not_disturb_on: CircleMinusIcon,
  error: CircleAlertIcon,
  info: InfoIcon,
  "minus.circle": CircleMinusIcon,
  progress_activity: LoaderCircleIcon,
  radio_button_unchecked: CircleIcon,
  verified: BadgeCheckIcon,
  // Material Symbols
  add: PlusIcon,
  arrow_drop_down: ChevronDownIcon,
  check: CheckIcon,
  chevron_right: ChevronRightIcon,
  close: XIcon,
  delete: Trash2Icon,
  deployed_code: PackageIcon,
  filter_list: ListFilterIcon,
  grid_view: LayoutGridIcon,
  inbox: InboxIcon,
  language: GlobeIcon,
  list: ListIcon,
  location_on: MapPinIcon,
  notifications: BellIcon,
  refresh: RotateCwIcon,
  remove: MinusIcon,
  search: SearchIcon,
  send: SendIcon,
  speed: GaugeIcon,
  star: StarIcon,
  swap_horiz: ArrowLeftRightIcon,
  warning: TriangleAlertIcon,
  // SF Symbols (star is the same name in both)
  "arrow.clockwise": RotateCwIcon,
  "arrow.left.arrow.right": ArrowLeftRightIcon,
  bell: BellIcon,
  checkmark: CheckIcon,
  "checkmark.circle.fill": CircleCheckIcon,
  "chevron.right": ChevronRightIcon,
  "chevron.up.chevron.down": ChevronsUpDownIcon,
  "doc.on.doc": CopyIcon,
  "exclamationmark.triangle": TriangleAlertIcon,
  "exclamationmark.triangle.fill": TriangleAlertIcon,
  globe: GlobeIcon,
  "info.circle.fill": InfoIcon,
  "line.3.horizontal.decrease": ListFilterIcon,
  "list.bullet": ListIcon,
  magnifyingglass: SearchIcon,
  "mappin.and.ellipse": MapPinIcon,
  minus: MinusIcon,
  "paperplane.fill": SendIcon,
  plus: PlusIcon,
  "shippingbox.fill": PackageIcon,
  "square.grid.2x2": LayoutGridIcon,
  tortoise: TurtleIcon,
  tray: InboxIcon,
  trash: Trash2Icon,
  xmark: XIcon,
  "xmark.circle.fill": CircleXIcon,
  "xmark.octagon.fill": OctagonXIcon,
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
