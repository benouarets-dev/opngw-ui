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
      "Settings-style sections of rows with icon, value, chevron or switch; rows can carry an avatar, a badge, a long-press menu and trailing swipe actions (RowAction).",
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
      "A key figure with label, change against the last period, an icon and an optional trend sparkline.",
    ios: "Glass tile",
    android: "Card with the large-increased corner",
  },
  {
    name: "segmented-control",
    title: "Segmented control",
    exports: ["SegmentedControl"],
    description:
      "Two to five mutually exclusive options, e.g. a time range; options can be icons.",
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
    description:
      "What to show when a list is empty, with an optional action; `compact` fits inside a card or section.",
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
  {
    name: "form",
    title: "Form rows",
    exports: ["TextFieldRow", "SelectRow", "SliderRow", "StepperRow"],
    description:
      "Form rows for settings screens: text and secure fields, a select, a slider and a stepper.",
    ios: "SwiftUI TextField and SecureField, Picker (menu), Slider, Stepper",
    android:
      "Filled TextField with a floating label, ListItem with a DropdownMenu, Slider with steps, ListItem with −/+ icon buttons",
  },
  {
    name: "gauge",
    title: "Gauge",
    exports: ["Gauge"],
    description: "A ring with the value in the middle, tinted by tone.",
    ios: "SwiftUI Gauge with the circularCapacity style",
    android: "CircularProgressIndicator with the value inside",
  },
  {
    name: "chip-group",
    title: "Chip group",
    exports: ["ChipGroup"],
    description: "Filter chips to toggle, with an optional icon.",
    ios: "Capsule bordered buttons in a horizontal ScrollView",
    android: "FilterChip with a check in a FlowRow",
  },
  {
    name: "banner",
    title: "Banner",
    exports: ["Banner"],
    description: "A tinted message with an icon, an action and dismiss.",
    ios: "HStack on a tone-filled rounded rectangle with a small bordered button",
    android:
      "Card in the tone container with a TextButton and an IconButton to dismiss",
  },
  {
    name: "avatar",
    title: "Avatar",
    exports: ["Avatar"],
    description: "Initials in a circle, coloured from the name.",
    ios: "Text in a circular background",
    android: "Box clipped to a circle",
  },
  {
    name: "status-hero",
    title: "Status hero",
    exports: ["StatusHero"],
    description:
      "A large state symbol with a headline and detail, for the top of a status screen.",
    ios: "Large SF Symbol in the tone with a title3 headline",
    android: "Symbol in a tone container with a titleLarge headline",
  },
  {
    name: "metric-row",
    title: "Metric row",
    exports: ["MetricRow"],
    description: "Two to four metric tiles side by side with equal width.",
    ios: "MetricTiles in an HStack",
    android: "MetricTile cards with equal weight in a Row",
  },
  {
    name: "date-row",
    title: "Date row",
    exports: ["DateRow"],
    description:
      "A form row to pick a date, a time or both, with an optional range.",
    ios: "Compact SwiftUI DatePicker",
    android: "ListItem that opens a DatePickerDialog",
  },
  {
    name: "loading-state",
    title: "Loading state",
    exports: ["LoadingState"],
    description:
      "A spinner with an optional label, inline or filling the screen.",
    ios: "Circular ProgressView",
    android: "Expressive LoadingIndicator",
  },
  {
    name: "timeline",
    title: "Timeline",
    exports: ["Timeline"],
    description:
      "Steps with done, current, failed and pending states, e.g. a deployment.",
    ios: "State symbols in system colours",
    android: "State symbols in tone colours",
  },
  {
    name: "confirm-dialog",
    title: "Confirm dialog",
    exports: ["ConfirmDialog"],
    description:
      "Asks before a destructive or important action, with confirm and cancel.",
    ios: "confirmationDialog (an action sheet, a popover on iPad)",
    android: "Material 3 AlertDialog",
  },
  {
    name: "disclosure",
    title: "Disclosure",
    exports: ["Disclosure"],
    description: "A titled section that expands to show more.",
    ios: "DisclosureGroup",
    android: "ListItem that expands its content vertically",
  },
  {
    name: "code-block",
    title: "Code block",
    exports: ["CodeBlock"],
    description:
      "Monospaced, selectable code that scrolls sideways, with a share button.",
    ios: "Selectable monospaced Text in a horizontal ScrollView with a ShareLink",
    android: "Tonal Card with a share IconButton",
  },
  {
    name: "menu-button",
    title: "Menu button",
    exports: ["MenuButton"],
    description:
      "A button that opens a menu of actions, optionally with a primary action on tap.",
    ios: "SwiftUI Menu in the glass style",
    android: "OutlinedButton with a DropdownMenu",
  },
  {
    name: "detail-list",
    title: "Detail list",
    exports: ["DetailList"],
    description: "Label and value rows, e.g. the properties of a deployment.",
    ios: "LabeledContent rows",
    android: "Label and value rows",
  },
  {
    name: "skeleton",
    title: "Skeleton",
    exports: ["Skeleton"],
    description: "Placeholder rows while content loads.",
    ios: "Rows with the redacted placeholder modifier",
    android: "Muted bars",
  },
  {
    name: "radio-group",
    title: "Radio group",
    exports: ["RadioGroup"],
    description:
      "One choice from a few options, each with an optional description.",
    ios: "Picker in the inline style (checkmark rows)",
    android: "ListItems with a RadioButton",
  },
  {
    name: "toast",
    title: "Toast",
    exports: ["Toast"],
    description: "A short confirmation near the bottom that hides itself.",
    ios: "Liquid Glass capsule that fades in and hides itself",
    android: "Material 3 Snackbar",
  },
  {
    name: "sparkline",
    title: "Sparkline",
    exports: ["Sparkline"],
    description:
      "A small trend line, area or bars without axes, e.g. inside a metric tile.",
    ios: "Swift Charts line, area or bars without axes",
    android: "Thin bottom-aligned bars",
  },
  {
    name: "share-button",
    title: "Share button",
    exports: ["ShareButton"],
    description: "Opens the system share sheet for a link or text.",
    ios: "ShareLink on a glass capsule or circle",
    android: "Tonal button that opens the share sheet",
  },
  {
    name: "carousel",
    title: "Carousel",
    exports: ["Carousel"],
    description:
      "Cards that scroll sideways and snap, e.g. highlights or recent items.",
    ios: "Glass cards snapping in a horizontal ScrollView",
    android: "Material 3 multi-browse Carousel",
  },
  {
    name: "step-indicator",
    title: "Step indicator",
    exports: ["StepIndicator"],
    description: 'Progress through a flow: "Step n of m" over segments.',
    ios: '"Step n of m" over capsule segments',
    android: "Pill segments",
  },
  {
    name: "info-button",
    title: "Info button",
    exports: ["InfoButton"],
    description: "A small info icon that explains a term or a setting.",
    ios: "Borderless info.circle button with a popover",
    android: "IconButton that opens an AlertDialog",
  },
  {
    name: "legend",
    title: "Legend",
    exports: ["Legend"],
    description:
      "Coloured dots with labels and values, stacked or in a row, e.g. under a chart.",
    ios: "Circle dots with labels in a VStack or HStack",
    android: "Dots in a FlowRow",
  },
  {
    name: "log-view",
    title: "Log view",
    exports: ["LogView", "parseLog"],
    description:
      "Log lines with level label, time and selectable monospaced messages, a header with summary and share, search, a level filter and follow mode; parseLog splits raw text into lines.",
    ios: "LazyVStack of log lines anchored to the newest line",
    android: "LazyColumn of the same rows (newest first when following)",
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
