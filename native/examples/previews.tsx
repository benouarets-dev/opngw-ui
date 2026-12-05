// One small example per component for the previews on ui.opngw.com. Each renders the component
// set from KitContext (see ./kit), so the same example shows the iOS, Android or web variant.
import { useState } from "react"
import { Text, View } from "react-native"

import { useTheme } from "../src"
import { useKit } from "./kit"

function Row({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      {children}
    </View>
  )
}

function GlassCardPreview() {
  const { GlassCard } = useKit()
  const { colors } = useTheme()
  return (
    <GlassCard>
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 17, fontWeight: "600", color: colors.foreground }}>
          shop-web
        </Text>
        <Text style={{ color: colors.mutedForeground }}>Deployed 2 minutes ago from main</Text>
      </View>
    </GlassCard>
  )
}

function ButtonPreview() {
  const { Button } = useKit()
  return (
    <Row>
      <Button label="Deploy" icon={{ sf: "paperplane.fill", md: "send" }} />
      <Button label="Preview" variant="tonal" />
      <Button label="Settings" variant="outlined" />
      <Button label="Logs" variant="text" />
      <Button label="Delete" variant="destructive" />
    </Row>
  )
}

function IconButtonPreview() {
  const { IconButton } = useKit()
  return (
    <Row>
      <IconButton icon={{ sf: "arrow.clockwise", md: "refresh" }} accessibilityLabel="Refresh" />
      <IconButton icon={{ sf: "star", md: "star" }} accessibilityLabel="Favorite" variant="tonal" />
      <IconButton icon={{ sf: "bell", md: "notifications" }} accessibilityLabel="Notifications" variant="outlined" />
      <IconButton icon={{ sf: "plus", md: "add" }} accessibilityLabel="Add" variant="filled" />
    </Row>
  )
}

function FABPreview() {
  const { FAB } = useKit()
  return (
    <Row>
      <FAB icon={{ sf: "plus", md: "add" }} size="small" accessibilityLabel="Add" />
      <FAB icon={{ sf: "plus", md: "add" }} accessibilityLabel="Add" />
      <FAB icon={{ sf: "plus", md: "add" }} label="New project" />
    </Row>
  )
}

function ListPreview() {
  const { ListRow, ListScreen, ListSection } = useKit()
  const [on, setOn] = useState(true)
  return (
    <ListScreen style={{ minHeight: 380 }}>
      <ListSection title="Project" footer="Changes apply to new deployments.">
        <ListRow title="Domain" value="app.opngw.com" icon={{ sf: "globe", md: "language" }} chevron onPress={() => {}} />
        <ListRow title="Notifications" icon={{ sf: "bell", md: "notifications" }} switchValue={on} onSwitchChange={setOn} />
        <ListRow title="Delete project" icon={{ sf: "trash", md: "delete" }} destructive onPress={() => {}} />
      </ListSection>
      <ListSection title="Build">
        <ListRow title="Image" subtitle="Pushed 2 minutes ago" value="a3f9c2e" mono icon={{ sf: "shippingbox.fill", md: "deployed_code" }} iconTile iconColor="#ff9500" chevron onPress={() => {}} />
      </ListSection>
    </ListScreen>
  )
}

function StatusBadgePreview() {
  const { StatusBadge } = useKit()
  return (
    <Row>
      <StatusBadge tone="neutral" />
      <StatusBadge tone="info" label="Building" />
      <StatusBadge tone="success" />
      <StatusBadge tone="warning" />
      <StatusBadge tone="danger" />
    </Row>
  )
}

function MetricTilePreview() {
  const { MetricTile } = useKit()
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      <MetricTile style={{ flex: 1 }} label="Requests" value="1.24M" delta="+4.2%" deltaTone="success" caption="vs. yesterday" icon={{ sf: "arrow.left.arrow.right", md: "swap_horiz" }} />
      <MetricTile style={{ flex: 1 }} label="Errors" value="0.08%" delta="+0.02" deltaTone="danger" icon={{ sf: "exclamationmark.triangle", md: "warning" }} />
    </View>
  )
}

function SegmentedPreview() {
  const { SegmentedControl } = useKit()
  const [range, setRange] = useState("24h")
  return (
    <SegmentedControl
      accessibilityLabel="Time range"
      value={range}
      onChange={setRange}
      options={[
        { value: "24h", label: "24 h" },
        { value: "7d", label: "7 days" },
        { value: "30d", label: "30 days" },
      ]}
    />
  )
}

function SearchBarPreview() {
  const { SearchBar } = useKit()
  return <SearchBar placeholder="Search projects" />
}

function SheetPreview() {
  const { BottomSheet, Button, ListRow, ListSection } = useKit()
  const [open, setOpen] = useState(false)
  return (
    <View>
      <Button label="Choose a region" variant="tonal" onPress={() => setOpen(true)} />
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Choose a region">
        <ListSection>
          <ListRow title="Frankfurt" value="eu-central" onPress={() => setOpen(false)} />
          <ListRow title="Virginia" value="us-east" onPress={() => setOpen(false)} />
        </ListSection>
      </BottomSheet>
    </View>
  )
}

function ToolbarPreview() {
  const { Toolbar } = useKit()
  const [view, setView] = useState("list")
  return (
    <Toolbar
      style={{ alignSelf: "center" }}
      items={[
        { key: "list", icon: { sf: "list.bullet", md: "list" }, label: "List view", selected: view === "list", onPress: () => setView("list") },
        { key: "grid", icon: { sf: "square.grid.2x2", md: "grid_view" }, label: "Grid view", selected: view === "grid", onPress: () => setView("grid") },
        { key: "filter", icon: { sf: "line.3.horizontal.decrease", md: "filter_list" }, label: "Filter" },
      ]}
      primaryAction={{ icon: { sf: "plus", md: "add" }, label: "New project", onPress: () => {} }}
    />
  )
}

function EmptyStatePreview() {
  const { EmptyState } = useKit()
  return (
    <EmptyState title="No deployments yet" description="Push to your repository to create the first deployment." actionLabel="Deploy now" onAction={() => {}} />
  )
}

function ProgressBarPreview() {
  const { ProgressBar } = useKit()
  return (
    <View style={{ gap: 12 }}>
      <ProgressBar label="Uploading assets" value={0.62} showValue />
      <ProgressBar label="Build minutes" value={0.92} tone="warning" showValue />
    </View>
  )
}

export const PREVIEWS: Record<string, () => React.ReactNode> = {
  "glass-card": GlassCardPreview,
  button: ButtonPreview,
  "icon-button": IconButtonPreview,
  fab: FABPreview,
  list: ListPreview,
  "status-badge": StatusBadgePreview,
  "metric-tile": MetricTilePreview,
  "segmented-control": SegmentedPreview,
  "search-bar": SearchBarPreview,
  "bottom-sheet": SheetPreview,
  toolbar: ToolbarPreview,
  "empty-state": EmptyStatePreview,
  "progress-bar": ProgressBarPreview,
}
