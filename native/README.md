# @opngw/native-ui

The opngw component kit for React Native apps (Expo SDK 58). Each component
renders natively per platform:

- **iOS**: genuine SwiftUI through `@expo/ui/swift-ui` (List, Section, Toggle, Picker,
  ProgressView, ContentUnavailableView, Liquid Glass through `glassEffect` and the glass button
  styles), SF Symbols, Apple's semantic colours and Dynamic Type text styles.
- **Android**: Material 3 Expressive (Jetpack Compose through `@expo/ui/jetpack-compose`) with Material Symbols.
- **Web and others**: plain React Native views in the console style.

This package is private and separate from the shadcn registry in this repository.

## Components

| Component                    | iOS                                                    | Android                                                |
| ---------------------------- | ------------------------------------------------------ | ------------------------------------------------------ |
| `GlassCard` (`Surface`)      | `GlassView`                                            | tonal RN surface, M3 shape and spring                  |
| `Button`                     | SwiftUI `Button`, `glass` / `glassProminent` styles    | `Button`, `FilledTonalButton`, `OutlinedButton`, `TextButton` |
| `IconButton`                 | SwiftUI `Button`, icon only, circle                    | `IconButton`, `FilledIconButton`, `FilledTonalIconButton`, `OutlinedIconButton` |
| `FAB`                        | prominent glass `Button`, circle or capsule            | `SmallFloatingActionButton`, `FloatingActionButton`, `LargeFloatingActionButton`, `ExtendedFloatingActionButton` |
| `ListScreen`                 | `List` (`insetGrouped`), `refreshable`, soft scroll edge | `LazyColumn` in a `PullToRefreshBox`                  |
| `ListSection`, `ListRow`     | `Section`; rows as `HStack`, plain `Button`, `Toggle`; `menu` as `ContextMenu`, `swipeActions` as `SwipeActions` | segmented list: `ListItem` in rounded `Box`es, `Switch`; `menu` and `swipeActions` as a long-press `DropdownMenu` |
| `StatusBadge`                | capsule tinted with the tone's system colour           | `Surface` with a pill `Shape`                          |
| `MetricTile`                 | `VStack` on `tertiarySystemFill`, `title2` monospaced digits | `Card` with the large-increased corner                |
| `SegmentedControl`           | `Picker` with `pickerStyle("segmented")`               | `SingleChoiceSegmentedButtonRow`                       |
| `SearchBar`                  | glass capsule with `TextInput` (see below)             | pill `TextField` with a search IME action              |
| `BottomSheet`                | SwiftUI `BottomSheet` with detents                     | `ModalBottomSheet`                                     |
| `Toolbar`                    | `GlassEffectContainer` with a glass capsule            | `HorizontalFloatingToolbar` with its FAB slot          |
| `EmptyState`                 | `ContentUnavailableView`                               | Column with a cookie-shaped icon container             |
| `ProgressBar`                | linear `ProgressView`                                  | `LinearWavyProgressIndicator`                          |
| `TextFieldRow`               | `TextField` / `SecureField`, label as placeholder      | filled `TextField` with a floating label               |
| `SelectRow`                  | `Picker` (menu style) in the row                       | `ListItem` that opens a `DropdownMenu`                 |
| `SliderRow`                  | `Slider` under the label, value trailing               | `Slider` (discrete with `step`)                        |
| `StepperRow`                 | `Stepper`                                              | `ListItem` with − / + `IconButton`s                    |
| `Gauge`                      | `Gauge` in the `circularCapacity` style, tinted        | `CircularProgressIndicator` with the value inside      |
| `ChipGroup`                  | capsule `Button`s (bordered / borderedProminent) in a horizontal `ScrollView` | `FilterChip`s in a `FlowRow`         |
| `Banner`                     | tone symbol and fill, rounded 16 pt, bordered action   | `Card` in the tone's container colour, `TextButton`    |
| `Avatar`                     | initials on a system-colour circle (rounded design)    | initials on a tone circle                              |
| `StatusHero`                 | large SF Symbol in the tone, `title3` headline         | symbol in a tone container, `titleLarge` headline      |
| `MetricRow`                  | `MetricTile`s in an `HStack`                           | `MetricTile` cards with equal `weight`                 |
| `DateRow`                    | `DatePicker` in the compact style                      | `ListItem` that opens a `DatePickerDialog`             |
| `LoadingState`               | circular `ProgressView` with a caption                 | Expressive `LoadingIndicator` (morphing shapes)        |
| `Timeline`                   | state symbols in system colours, steps in a `VStack`   | state symbols in tone colours, steps in a `Column`     |
| `ConfirmDialog`              | `confirmationDialog` (action sheet; popover on iPad)   | `AlertDialog` with text buttons                        |
| `Disclosure`                 | `DisclosureGroup`                                      | `ListItem` that expands with `AnimatedVisibility`      |
| `CodeBlock`                  | selectable monospaced `Text`, horizontal scroll, `ShareLink` | tonal `Card`, monospaced `Text`, share `IconButton` |
| `MenuButton`                 | SwiftUI `Menu` in the glass style (`onPrimaryAction`: split behaviour) | `OutlinedButton` with a `DropdownMenu` |
| `DetailList`                 | `LabeledContent` rows (one list row each in a `ListScreen`) | label/value `Row`s                        |
| `Skeleton`                   | sample rows with `redacted(.placeholder)`              | muted rounded bars                                     |
| `RadioGroup`                 | `Picker` in the inline style (checkmark rows)          | `ListItem`s with a leading `RadioButton`               |
| `Toast`                      | Liquid Glass capsule near the bottom, fades in and out | `SnackbarHost` with a `Snackbar`                       |
| `Sparkline`                  | Swift Charts line, area or bars without axes (`@expo/ui` `Chart`) | thin bottom-aligned bars                    |
| `ShareButton`                | `ShareLink` on a glass capsule or circle               | tonal button opening the share sheet                   |
| `Carousel`                   | cards in the grouped row colour in a horizontal `ScrollView` snapping with `viewAligned` | `HorizontalMultiBrowseCarousel` with cards  |
| `StepIndicator`              | "Step n of m" over accent `Capsule` segments           | pill segments in the primary colour                    |
| `InfoButton`                 | ⓘ button opening a `Popover`                           | info `IconButton` opening an `AlertDialog`             |
| `Legend`                     | `Circle` dots with labels and values (`VStack` or a scrolling row) | dots in a `Column` or `FlowRow`            |
| `LogView`                    | `LazyVStack` of lines (level dot, time, selectable monospaced message) in a `ScrollView` anchored at the newest line | `LazyColumn` of the same rows (newest first when following) |

Variants: `Button` takes `size` (`small`, `regular`, `large`: `controlSize` on iOS, M3 heights
32/40/56 on Android) and `fullWidth`; `ListRow` takes `badge` (the list's `badge` on iOS, a
Material `Badge` on Android); `StatusBadge` takes `size` (`small` for dense rows); `MetricTile` takes `trend` (a
`Sparkline` under the figure); `ListRow` takes `avatar` (initials instead of the icon); `EmptyState` takes `compact` (inline in a section); `SegmentedControl` options take `icon`. `parseLog(text)` turns raw log text into `LogView` lines
(time from an ISO or clock prefix, level from ERROR/WARN/DEBUG or `level=`).

`examples/Gallery.tsx` renders all of them.

`SearchBar` ignores `clearLabel` on iOS: the field uses the system clear button
(`clearButtonMode`), which iOS labels itself. `EmptyState` shows no description
when `description` is undefined or empty, and `fill` centres it in its parent
(a whole screen).

## iOS rules

- **`ListSection` sits in a `ListScreen`.** On iOS the section is a SwiftUI `Section` and only a
  SwiftUI `List` gives it the inset grouped card, cell highlight, swipe and scroll behaviour.
  Outside a `ListScreen` (a `BottomSheet`, a gallery) it falls back to a non-scrolling card in its
  own `Host` that looks the same but is not a list.
- A `ListScreen` is the whole screen under the native (React Navigation / expo-router) stack
  header: give it the screen and nothing around it. `onRefresh` maps to `refreshable`.
- Children of a `ListScreen` are SwiftUI views. Kit components (`ListSection`, `ListRow`,
  `MetricTile`, `StatusBadge`, `SegmentedControl`, `ProgressBar`, `Button`, `EmptyState`) notice
  that and render without their own `Host`; React Native views need an `RNHostView`.
  `MetricTile`'s `style` only applies where it has its own host.
- Colours on iOS are Apple's semantic colours through `PlatformColor` (`label`,
  `secondaryLabel`, `tertiaryLabel`, `separator`, `systemGroupedBackground`,
  `secondarySystemGroupedBackground`, `systemBlue/Red/Green/Orange/Gray`), never the opngw hex
  palette. `useTheme()` is for Android and the web.
- Text uses the system text styles (`body`, `subheadline`, `footnote`, `caption`, `title2`), so it
  follows Dynamic Type.
- The chevron is drawn like the system disclosure indicator (`chevron.right`, footnote,
  semibold, tertiary label). A real `NavigationLink` needs a SwiftUI `NavigationStack`, which the
  apps do not use (they navigate with expo-router).
- `ListScreen`'s `title` becomes the SwiftUI `navigationTitle`, which only shows inside a SwiftUI
  `NavigationStack`; with expo-router, set the title on the stack screen instead.
- Section headers use the system header style of `Section(title)`; the kit passes the title as
  written (sentence case). `@expo/ui` 58.1 cannot clear the list's `textCase`.
- **Search**: the native search field is `.searchable`, which needs a SwiftUI `NavigationStack`.
  With expo-router use the stack's `headerSearchBarOptions` (a native `UISearchController` in the
  navigation bar) on iOS; `SearchBar` is for search fields inside content (sheets, filters).

## HIG checklist (iOS)

- [ ] Lists are `ListScreen` + `ListSection` (inset grouped), not cards stacked in a `ScrollView`.
- [ ] Headers in sentence case; footers explain, in secondary footnote text.
- [ ] Rows: symbol in a fixed column (or a Settings tile with `iconTile`), title in `body`,
      subtitle in `footnote` secondary, value in secondary label with monospaced digits.
- [ ] Navigation rows have the chevron; action rows do not; destructive actions use
      `destructive` (system red).
- [ ] Switch rows use `switchValue`, never a chevron, and do not navigate.
- [ ] Forms are `ListSection`s of `TextFieldRow`, `SelectRow`, `SliderRow` and `StepperRow` in a
      sheet with cancel and confirm in the toolbar; the label of a text field is its placeholder.
- [ ] Notices inside content are a `Banner` in the matching tone, not an alert.
- [ ] Destructive confirmations are a `ConfirmDialog` attached to the button that opens it.
- [ ] Secondary actions of a row (rename, copy, delete) go in `menu` (long press) or
      `swipeActions` (swipe from the trailing edge), destructive ones last; the row's tap stays
      its primary action.
- [ ] Prominent actions are `Button variant="filled"` (`glassProminent`, accent colour); one per
      screen.
- [ ] Status uses `StatusBadge` tones, never colour alone: the label says it too.
- [ ] Empty screens use `EmptyState` (`ContentUnavailableView`) with one action at most.
- [ ] Every control has an accessibility label; tiles and badges read as one element.
- [ ] Nothing sets a fixed font size where a text style fits; nothing uses opngw hex colours.

## Usage

```tsx
import { Button, ListRow, ListScreen, ListSection, StatusBadge } from "@opngw/native-ui"

<ListScreen onRefresh={refetch}>
  <ListSection title="Project" footer="Changes apply to new deployments.">
    <ListRow title="Domain" value="app.opngw.com" chevron onPress={openDomain} />
    <ListRow title="Notifications" switchValue={on} onSwitchChange={setOn} />
    <ListRow title="Image" value="a3f9c2e" mono icon={{ sf: "shippingbox.fill", md: "deployed_code" }} iconTile />
  </ListSection>
</ListScreen>
<StatusBadge tone="success" />
<Button label="Deploy" icon={{ sf: "paperplane.fill", md: "send" }} onPress={deploy} />
```

- Icons are `{ sf, md }` pairs: an SF Symbol name and a Material Symbol name.
- Every visible string is a prop with an English default.
- `ListRow` must be a direct child of `ListSection`, and `ListSection` a child of `ListScreen`
  (see the iOS rules); on Android the rows render inside the section's Compose tree.
- `useTheme()` returns the opngw palette for the current color scheme;
  `light`, `dark`, `radius`, `m3Shape` and `m3Spring` are exported as well.

## Structure

Every component has four files: `x.types.ts` (the shared props),
`x.ios.tsx`, `x.android.tsx` and `x.tsx` (fallback). Metro picks the
platform file; `src/parity.ts` makes the type check fail when a platform
variant drifts from the shared props.

## Type check

```sh
npm install
npx tsc --noEmit
```

Peer dependencies match the opngw app: Expo SDK 58, React Native 0.88,
React 19.3, `@expo/ui` 58.1, `expo-glass-effect`, `expo-symbols` and
`react-native-reanimated` 4.7.
