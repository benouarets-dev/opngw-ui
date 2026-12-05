// The iOS module graph of the kit for the web previews on ui.opngw.com: every component's
// .ios.tsx file, imported explicitly, so a bundler that resolves "../src" to the web files
// still renders the iOS variants (on the site, @expo/ui/swift-ui and expo-glass-effect are
// aliased to web stand-ins). Not used by apps.
import type { Kit } from "../examples/kit"
import { Avatar } from "../src/avatar.ios"
import { Banner } from "../src/banner.ios"
import { ChipGroup } from "../src/chip-group.ios"
import { Gauge } from "../src/gauge.ios"
import { SelectRow, SliderRow, StepperRow, TextFieldRow } from "../src/form.ios"
import { DateRow } from "../src/date-row.ios"
import { LoadingState } from "../src/loading-state.ios"
import { MetricRow } from "../src/metric-row.ios"
import { StatusHero } from "../src/status-hero.ios"
import { Timeline } from "../src/timeline.ios"
import { CodeBlock } from "../src/code-block.ios"
import { ConfirmDialog } from "../src/confirm-dialog.ios"
import { Disclosure } from "../src/disclosure.ios"
import { DetailList } from "../src/detail-list.ios"
import { MenuButton } from "../src/menu-button.ios"
import { Skeleton } from "../src/skeleton.ios"
import { RadioGroup } from "../src/radio-group.ios"
import { Toast } from "../src/toast.ios"
import { ShareButton } from "../src/share-button.ios"
import { Sparkline } from "../src/sparkline.ios"
import { Carousel } from "../src/carousel.ios"
import { StepIndicator } from "../src/step-indicator.ios"
import { InfoButton } from "../src/info-button.ios"
import { Legend } from "../src/legend.ios"
import { LogView } from "../src/log-view.ios"
import { BottomSheet } from "../src/bottom-sheet.ios"
import { Button } from "../src/button.ios"
import { EmptyState } from "../src/empty-state.ios"
import { FAB } from "../src/fab.ios"
import { GlassCard } from "../src/glass-card.ios"
import { IconButton } from "../src/icon-button.ios"
import { ListRow, ListScreen, ListSection } from "../src/list.ios"
import { MetricTile } from "../src/metric-tile.ios"
import { ProgressBar } from "../src/progress-bar.ios"
import { SearchBar } from "../src/search-bar.ios"
import { SegmentedControl } from "../src/segmented-control.ios"
import { StatusBadge } from "../src/status-badge.ios"
import { Toolbar } from "../src/toolbar.ios"

export const iosKit: Kit = {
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
