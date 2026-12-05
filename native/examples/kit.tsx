// The component set the examples render. Apps import the kit from "../src" (Metro picks the
// platform file); the web previews on ui.opngw.com swap in the iOS or Android set through
// KitContext (see ../preview), so one example renders every platform's look.
import { createContext, useContext, type ReactNode } from "react"

import {
  LogView,
  type LogViewProps,
  InfoButton,
  type InfoButtonProps,
  Legend,
  type LegendProps,
  Carousel,
  type CarouselProps,
  StepIndicator,
  type StepIndicatorProps,
  ShareButton,
  type ShareButtonProps,
  Sparkline,
  type SparklineProps,
  RadioGroup,
  type RadioGroupProps,
  Toast,
  type ToastProps,
  DetailList,
  type DetailListProps,
  MenuButton,
  type MenuButtonProps,
  Skeleton,
  type SkeletonProps,
  CodeBlock,
  type CodeBlockProps,
  ConfirmDialog,
  type ConfirmDialogProps,
  Disclosure,
  type DisclosureProps,
  DateRow,
  LoadingState,
  MetricRow,
  StatusHero,
  Timeline,
  type DateRowProps,
  type LoadingStateProps,
  type MetricRowProps,
  type StatusHeroProps,
  type TimelineProps,
  Avatar,
  Banner,
  ChipGroup,
  Gauge,
  SelectRow,
  SliderRow,
  StepperRow,
  TextFieldRow,
  type AvatarProps,
  type BannerProps,
  type ChipGroupProps,
  type GaugeProps,
  type SelectRowProps,
  type SliderRowProps,
  type StepperRowProps,
  type TextFieldRowProps,
  BottomSheet,
  Button,
  EmptyState,
  FAB,
  GlassCard,
  IconButton,
  ListRow,
  ListScreen,
  ListSection,
  MetricTile,
  ProgressBar,
  SearchBar,
  SegmentedControl,
  StatusBadge,
  Toolbar,
  type BottomSheetProps,
  type ButtonProps,
  type EmptyStateProps,
  type FABProps,
  type GlassCardProps,
  type IconButtonProps,
  type ListRowProps,
  type ListScreenProps,
  type ListSectionProps,
  type MetricTileProps,
  type ProgressBarProps,
  type SearchBarProps,
  type SegmentedControlProps,
  type StatusBadgeProps,
  type ToolbarProps,
} from "../src"

type Component<P> = (props: P) => ReactNode

/** Every component of the kit, in one platform's variant. */
export type Kit = {
  LogView: Component<LogViewProps>
  InfoButton: Component<InfoButtonProps>
  Legend: Component<LegendProps>
  Carousel: Component<CarouselProps>
  StepIndicator: Component<StepIndicatorProps>
  ShareButton: Component<ShareButtonProps>
  Sparkline: Component<SparklineProps>
  RadioGroup: <T extends string>(props: RadioGroupProps<T>) => ReactNode
  Toast: Component<ToastProps>
  DetailList: Component<DetailListProps>
  MenuButton: Component<MenuButtonProps>
  Skeleton: Component<SkeletonProps>
  CodeBlock: Component<CodeBlockProps>
  ConfirmDialog: Component<ConfirmDialogProps>
  Disclosure: Component<DisclosureProps>
  DateRow: Component<DateRowProps>
  LoadingState: Component<LoadingStateProps>
  MetricRow: Component<MetricRowProps>
  StatusHero: Component<StatusHeroProps>
  Timeline: Component<TimelineProps>
  Avatar: Component<AvatarProps>
  Banner: Component<BannerProps>
  ChipGroup: Component<ChipGroupProps>
  Gauge: Component<GaugeProps>
  SliderRow: Component<SliderRowProps>
  StepperRow: Component<StepperRowProps>
  TextFieldRow: Component<TextFieldRowProps>
  SelectRow: <T extends string>(props: SelectRowProps<T>) => ReactNode
  BottomSheet: Component<BottomSheetProps>
  Button: Component<ButtonProps>
  EmptyState: Component<EmptyStateProps>
  FAB: Component<FABProps>
  GlassCard: Component<GlassCardProps>
  IconButton: Component<IconButtonProps>
  ListRow: Component<ListRowProps>
  ListScreen: Component<ListScreenProps>
  ListSection: Component<ListSectionProps>
  MetricTile: Component<MetricTileProps>
  ProgressBar: Component<ProgressBarProps>
  SearchBar: Component<SearchBarProps>
  SegmentedControl: <T extends string>(props: SegmentedControlProps<T>) => ReactNode
  StatusBadge: Component<StatusBadgeProps>
  Toolbar: Component<ToolbarProps>
}

/** The components as "../src" resolves them (the platform's file in an app). */
export const defaultKit: Kit = {
  LogView,
  InfoButton,
  Legend,
  Carousel,
  StepIndicator,
  ShareButton,
  Sparkline,
  RadioGroup,
  Toast,
  DetailList,
  MenuButton,
  Skeleton,
  CodeBlock,
  ConfirmDialog,
  Disclosure,
  DateRow,
  LoadingState,
  MetricRow,
  StatusHero,
  Timeline,
  Avatar,
  Banner,
  ChipGroup,
  Gauge,
  SelectRow,
  SliderRow,
  StepperRow,
  TextFieldRow,
  BottomSheet,
  Button,
  EmptyState,
  FAB,
  GlassCard,
  IconButton,
  ListRow,
  ListScreen,
  ListSection,
  MetricTile,
  ProgressBar,
  SearchBar,
  SegmentedControl,
  StatusBadge,
  Toolbar,
}

export const KitContext = createContext<Kit>(defaultKit)

/** The component set to render; `defaultKit` unless a preview provides another one. */
export function useKit(): Kit {
  return useContext(KitContext)
}
