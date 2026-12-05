// The React Native kit in native/ (not part of the registry): its components and their sources,
// for the docs pages under /docs/native.

export interface NativeComponent {
  /** The file name in native/src (`button` → button.tsx, button.ios.tsx, …). */
  name: string
  title: string
  /** The exported components. */
  exports: string[]
  description: string
  ios: string
  android: string
}

export const NATIVE_COMPONENTS: NativeComponent[] = [
  {
    name: "glass-card",
    title: "Glass card",
    exports: ["GlassCard", "Surface"],
    description: "A card surface for grouped content.",
    ios: "Liquid Glass GlassView (bordered card before iOS 26)",
    android:
      "Tonal surface with the M3 Expressive shape scale and a spring press",
  },
  {
    name: "button",
    title: "Button",
    exports: ["Button"],
    description:
      "Filled, tonal, outlined, text and destructive buttons with an optional icon.",
    ios: "SwiftUI Button with the glass and glassProminent styles",
    android: "Compose Button, FilledTonalButton, OutlinedButton, TextButton",
  },
  {
    name: "icon-button",
    title: "Icon button",
    exports: ["IconButton"],
    description: "A round button with only an icon and an accessible label.",
    ios: "SwiftUI Button, icon only, circle",
    android: "IconButton and its filled, tonal and outlined variants",
  },
  {
    name: "fab",
    title: "Floating action button",
    exports: ["FAB"],
    description:
      "The main action of a screen: small, regular, large or extended with a label.",
    ios: "Prominent glass button, circle or capsule",
    android: "Small, regular, large and extended FloatingActionButton",
  },
  {
    name: "list",
    title: "List",
    exports: ["ListSection", "ListRow"],
    description:
      "Settings-style sections of rows with icon, value, chevron or switch; rows can carry a long-press menu and trailing swipe actions (RowAction).",
    ios: "SwiftUI List section rows with Toggle, ContextMenu (long press) and swipeActions",
    android:
      "Expressive segmented list: ListItem in rounded boxes with a Switch; DropdownMenu on long press (combinedClickable)",
  },
  {
    name: "status-badge",
    title: "Status badge",
    exports: ["StatusBadge"],
    description:
      "A status pill in the console's tones: neutral, info, success, warning, danger.",
    ios: "Tinted glass capsule",
    android: "Surface with a pill shape",
  },
  {
    name: "metric-tile",
    title: "Metric tile",
    exports: ["MetricTile"],
    description:
      "A key figure with label, change against the last period and an icon.",
    ios: "Glass tile",
    android: "Card with the large-increased corner",
  },
  {
    name: "segmented-control",
    title: "Segmented control",
    exports: ["SegmentedControl"],
    description: "Two to five mutually exclusive options, e.g. a time range.",
    ios: "SwiftUI Picker with the segmented style",
    android: "SingleChoiceSegmentedButtonRow",
  },
  {
    name: "search-bar",
    title: "Search bar",
    exports: ["SearchBar"],
    description: "A search field with clear button and submit.",
    ios: "Glass capsule with a native text field",
    android: "Pill TextField with the search IME action",
  },
  {
    name: "bottom-sheet",
    title: "Bottom sheet",
    exports: ["BottomSheet"],
    description: "A sheet from the bottom edge for choices and short forms.",
    ios: "SwiftUI sheet with detents and a drag indicator",
    android: "ModalBottomSheet",
  },
  {
    name: "toolbar",
    title: "Toolbar",
    exports: ["Toolbar"],
    description: "A floating toolbar with view switches and a primary action.",
    ios: "GlassEffectContainer with a glass capsule",
    android: "HorizontalFloatingToolbar with its FAB slot",
  },
  {
    name: "empty-state",
    title: "Empty state",
    exports: ["EmptyState"],
    description: "What to show when a list is empty, with an optional action.",
    ios: "ContentUnavailableView",
    android: "Column with a cookie-shaped icon container",
  },
  {
    name: "progress-bar",
    title: "Progress bar",
    exports: ["ProgressBar"],
    description:
      "Determinate or indeterminate progress with a label and the value.",
    ios: "Linear ProgressView",
    android: "LinearWavyProgressIndicator (Expressive)",
  },
]

export function getNativeComponent(name: string) {
  return NATIVE_COMPONENTS.find((c) => c.name === name)
}

/** The source files of a component: shared props, then iOS, Android and the web fallback. */
export function nativeFiles(name: string) {
  return [
    { label: "Props", path: `native/src/${name}.types.ts`, lang: "ts" },
    { label: "iOS", path: `native/src/${name}.ios.tsx`, lang: "tsx" },
    { label: "Android", path: `native/src/${name}.android.tsx`, lang: "tsx" },
    { label: "Web", path: `native/src/${name}.tsx`, lang: "tsx" },
  ]
}
