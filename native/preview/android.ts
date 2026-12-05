// The Android module graph of the kit for the web previews on ui.opngw.com: every component's
// .android.tsx file, imported explicitly, so a bundler that resolves "../src" to the web files
// still renders the Android variants (on the site, @expo/ui/jetpack-compose is aliased to web
// stand-ins). Not used by apps.
import type { Kit } from "../examples/kit"
import { Avatar } from "../src/avatar.android"
import { Banner } from "../src/banner.android"
import { ChipGroup } from "../src/chip-group.android"
import { Gauge } from "../src/gauge.android"
import { SelectRow, SliderRow, StepperRow, TextFieldRow } from "../src/form.android"
import { DateRow } from "../src/date-row.android"
import { LoadingState } from "../src/loading-state.android"
import { MetricRow } from "../src/metric-row.android"
import { StatusHero } from "../src/status-hero.android"
import { Timeline } from "../src/timeline.android"
import { CodeBlock } from "../src/code-block.android"
import { ConfirmDialog } from "../src/confirm-dialog.android"
import { Disclosure } from "../src/disclosure.android"
import { DetailList } from "../src/detail-list.android"
import { MenuButton } from "../src/menu-button.android"
import { Skeleton } from "../src/skeleton.android"
import { RadioGroup } from "../src/radio-group.android"
import { Toast } from "../src/toast.android"
import { ShareButton } from "../src/share-button.android"
import { Sparkline } from "../src/sparkline.android"
import { Carousel } from "../src/carousel.android"
import { StepIndicator } from "../src/step-indicator.android"
import { InfoButton } from "../src/info-button.android"
import { Legend } from "../src/legend.android"
import { LogView } from "../src/log-view.android"
import { BottomSheet } from "../src/bottom-sheet.android"
import { Button } from "../src/button.android"
import { EmptyState } from "../src/empty-state.android"
import { FAB } from "../src/fab.android"
import { GlassCard } from "../src/glass-card.android"
import { IconButton } from "../src/icon-button.android"
import { ListRow, ListScreen, ListSection } from "../src/list.android"
import { MetricTile } from "../src/metric-tile.android"
import { ProgressBar } from "../src/progress-bar.android"
import { SearchBar } from "../src/search-bar.android"
import { SegmentedControl } from "../src/segmented-control.android"
import { StatusBadge } from "../src/status-badge.android"
import { Toolbar } from "../src/toolbar.android"

export const androidKit: Kit = {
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
