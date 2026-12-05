// One small example per component for the previews on ui.opngw.com. Each renders the component
// set from KitContext (see ./kit), so the same example shows the iOS, Android or web variant.
import { useState } from "react"
import { Text, View } from "react-native"

import { parseLog, useTheme } from "../src"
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

function FormPreview() {
  const { ListSection, SelectRow, SliderRow, StepperRow, TextFieldRow } = useKit()
  const [region, setRegion] = useState("eu-central")
  const [share, setShare] = useState(0.25)
  const [replicas, setReplicas] = useState(3)
  return (
    <ListSection title="Deployment" footer="Rows for forms: text, choice, range and count.">
      <TextFieldRow label="Name" defaultValue="shop-web" />
      <TextFieldRow label="Token" secure />
      <SelectRow
        label="Region"
        value={region}
        options={[
          { value: "eu-central", label: "Frankfurt" },
          { value: "us-east", label: "Virginia" },
        ]}
        onChange={setRegion}
      />
      <SliderRow label="Traffic share" value={share} onChange={setShare} step={0.05} format={(v) => `${Math.round(v * 100)} %`} />
      <StepperRow label="Replicas" value={replicas} onChange={setReplicas} min={1} max={10} />
    </ListSection>
  )
}

function GaugePreview() {
  const { Gauge } = useKit()
  return (
    <Row>
      <Gauge value={0.42} label="CPU" />
      <Gauge value={0.81} label="Memory" tone="warning" />
      <Gauge value={0.97} label="Disk" tone="danger" />
      <Gauge value={0.64} label="Quota" valueLabel="64 GB" tone="success" size={80} />
    </Row>
  )
}

function ChipGroupPreview() {
  const { ChipGroup } = useKit()
  const [selected, setSelected] = useState<string[]>(["5xx"])
  return (
    <ChipGroup
      multiple
      chips={[
        { key: "2xx", label: "2xx" },
        { key: "4xx", label: "4xx" },
        { key: "5xx", label: "5xx" },
        { key: "slow", label: "Slow", icon: { sf: "tortoise", md: "speed" } },
      ]}
      selected={selected}
      onChange={setSelected}
    />
  )
}

function BannerPreview() {
  const { Banner } = useKit()
  return (
    <View style={{ gap: 12 }}>
      <Banner title="Deployed" message="shop-web 4f2a1c is live in all regions." tone="success" onDismiss={() => {}} />
      <Banner
        tone="warning"
        title="Certificate expires in 6 days"
        message="api.example.com renews once its DNS points here."
        actionLabel="Check DNS"
        onAction={() => {}}
      />
      <Banner tone="danger" title="Build failed" message="npm ci exited with code 1." />
    </View>
  )
}

function AvatarPreview() {
  const { Avatar } = useKit()
  return (
    <Row>
      <Avatar name="Ada Lovelace" />
      <Avatar name="Grace Hopper" />
      <Avatar name="shop-web" size={32} />
      <Avatar name="Platform team" size={56} tone="info" />
    </Row>
  )
}

function StatusHeroPreview() {
  const { ListSection, StatusHero } = useKit()
  return (
    <View style={{ gap: 12 }}>
      <ListSection>
        <StatusHero
          title="All systems operational"
          subtitle="12 routes · 3 regions · checked 1 min ago"
          icon={{ sf: "checkmark.seal.fill", md: "verified" }}
          tone="success"
        />
      </ListSection>
      <ListSection>
        <StatusHero
          title="Degraded in eu-central"
          subtitle="p95 latency 840 ms on api.example.com"
          icon={{ sf: "exclamationmark.triangle.fill", md: "warning" }}
          tone="warning"
        />
      </ListSection>
    </View>
  )
}

function MetricRowPreview() {
  const { MetricRow } = useKit()
  return (
    <MetricRow
      items={[
        { label: "Requests", value: "1.2M", delta: "+8%", deltaTone: "success" },
        { label: "Errors", value: "0.4%", delta: "−0.1", deltaTone: "success" },
        { label: "p95", value: "182 ms", delta: "+12 ms", deltaTone: "warning" },
      ]}
    />
  )
}

function DateRowPreview() {
  const { DateRow, ListSection } = useKit()
  const [date, setDate] = useState(() => new Date(2026, 11, 5, 14, 30))
  return (
    <ListSection title="Maintenance window">
      <DateRow label="Day" value={date} onChange={setDate} />
      <DateRow label="Start" value={date} onChange={setDate} mode="time" />
    </ListSection>
  )
}

function LoadingStatePreview() {
  const { LoadingState } = useKit()
  return (
    <Row>
      <LoadingState />
      <LoadingState label="Loading deployments…" />
    </Row>
  )
}

function TimelinePreview() {
  const { ListSection, Timeline } = useKit()
  return (
    <ListSection title="Deployment 4f2a1c">
      <Timeline
        steps={[
          { key: "build", title: "Build", detail: "1 min 12 s", state: "done" },
          { key: "push", title: "Push image", detail: "18 s", state: "done" },
          { key: "rollout", title: "Roll out to eu-central", detail: "2 of 3 replicas", state: "active" },
          { key: "verify", title: "Health checks", state: "pending" },
        ]}
      />
    </ListSection>
  )
}

function ConfirmDialogPreview() {
  const { Button, ConfirmDialog } = useKit()
  const [open, setOpen] = useState(false)
  return (
    <ConfirmDialog
      open={open}
      title="Revoke this key?"
      message="Tools that use it lose access at once."
      confirmLabel="Revoke"
      destructive
      onConfirm={() => setOpen(false)}
      onClose={() => setOpen(false)}
    >
      <Button label="Revoke key" variant="destructive" onPress={() => setOpen(true)} />
    </ConfirmDialog>
  )
}

function DisclosurePreview() {
  const { Disclosure, ListRow, ListSection } = useKit()
  return (
    <ListSection>
      <Disclosure title="Advanced" defaultExpanded>
        <ListRow title="Keep-alive" value="60 s" />
        <ListRow title="Max body" value="10 MB" />
      </Disclosure>
    </ListSection>
  )
}

function CodeBlockPreview() {
  const { CodeBlock } = useKit()
  return (
    <CodeBlock
      title="opngw.yaml"
      code={"name: shop\ncomponents:\n  web:\n    preset: nextjs\n    routes: [shop.example.com]"}
    />
  )
}

function MenuButtonPreview() {
  const { MenuButton } = useKit()
  return (
    <Row>
      <MenuButton
        label="Deploy"
        icon={{ sf: "paperplane", md: "send" }}
        onPrimaryAction={() => {}}
        items={[
          { label: "Deploy to staging", onPress: () => {} },
          { label: "Deploy to production", onPress: () => {} },
          { label: "Roll back", icon: { sf: "arrow.uturn.backward", md: "undo" }, destructive: true, onPress: () => {} },
        ]}
      />
      <MenuButton
        label="Sort"
        icon={{ sf: "arrow.up.arrow.down", md: "sort" }}
        items={[
          { label: "Name", onPress: () => {} },
          { label: "Last deploy", onPress: () => {} },
        ]}
      />
    </Row>
  )
}

function DetailListPreview() {
  const { DetailList, ListSection } = useKit()
  return (
    <ListSection title="Deployment">
      <DetailList
        items={[
          { label: "Environment", value: "production" },
          { label: "Commit", value: "4e1b9d2", mono: true },
          { label: "Image", value: "registry.example.com/shop/web@sha256:9f2c…", mono: true },
          { label: "Replicas", value: "3" },
        ]}
      />
    </ListSection>
  )
}

function SkeletonPreview() {
  const { ListSection, Skeleton } = useKit()
  return (
    <ListSection title="Loading">
      <Skeleton rows={3} icon />
    </ListSection>
  )
}

function ButtonSizesPreview() {
  const { Button } = useKit()
  return (
    <View style={{ gap: 10 }}>
      <Row>
        <Button label="Small" size="small" />
        <Button label="Regular" size="regular" />
        <Button label="Large" size="large" />
      </Row>
      <Button label="Full width" fullWidth />
    </View>
  )
}

function RadioGroupPreview() {
  const { ListSection, RadioGroup } = useKit()
  const [plan, setPlan] = useState("pro")
  return (
    <ListSection title="Plan">
      <RadioGroup
        accessibilityLabel="Plan"
        value={plan}
        onChange={setPlan}
        options={[
          { value: "free", label: "Free", description: "1 tenant, community support" },
          { value: "pro", label: "Pro", description: "10 tenants, email support" },
          { value: "enterprise", label: "Enterprise", description: "SSO, audit export, SLA" },
        ]}
      />
    </ListSection>
  )
}

function ToastPreview() {
  const { Button, Toast } = useKit()
  const [shown, setShown] = useState(false)
  return (
    <View style={{ minHeight: 140 }}>
      <Button label="Copy key" icon={{ sf: "doc.on.doc", md: "content_copy" }} onPress={() => setShown(true)} />
      <Toast
        visible={shown}
        message="Copied"
        icon={{ sf: "checkmark.circle.fill", md: "check_circle" }}
        tone="success"
        onHide={() => setShown(false)}
      />
    </View>
  )
}

function BadgeSizesPreview() {
  const { StatusBadge } = useKit()
  return (
    <Row>
      <StatusBadge tone="success" label="Live" />
      <StatusBadge tone="success" label="Live" size="small" />
      <StatusBadge tone="warning" label="Degraded" size="small" />
    </Row>
  )
}

const TREND = [12, 14, 13, 18, 22, 19, 24, 28, 26, 31, 35, 33]

function SparklinePreview() {
  const { Sparkline } = useKit()
  return (
    <View style={{ gap: 12 }}>
      <Sparkline data={TREND} />
      <Sparkline data={TREND} type="area" tone="success" />
      <Sparkline data={TREND} type="bar" tone="warning" height={40} />
    </View>
  )
}

function MetricTrendPreview() {
  const { MetricTile } = useKit()
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      <MetricTile label="Requests" value="1.2M" delta="+8%" deltaTone="success" trend={TREND} style={{ flex: 1 }} />
      <MetricTile label="Errors" value="0.4%" delta="+0.1" deltaTone="danger" trend={[3, 4, 3, 5, 4, 6, 7]} style={{ flex: 1 }} />
    </View>
  )
}

function ShareButtonPreview() {
  const { ShareButton } = useKit()
  return (
    <Row>
      <ShareButton item="https://shop.example.com" label="Share link" />
      <ShareButton item="https://shop.example.com" />
    </Row>
  )
}

function AvatarRowsPreview() {
  const { ListRow, ListSection } = useKit()
  return (
    <ListSection title="Members">
      <ListRow title="Ada Lovelace" subtitle="Admin" avatar="Ada Lovelace" chevron />
      <ListRow title="Grace Hopper" subtitle="Operator" avatar="Grace Hopper" badge={2} chevron />
    </ListSection>
  )
}

function CarouselPreview() {
  const { Carousel } = useKit()
  return (
    <Carousel
      items={[
        { key: "uptime", title: "Uptime", subtitle: "last 30 days", value: "99.98%", icon: { sf: "checkmark.seal.fill", md: "verified" }, tone: "success" },
        { key: "deploys", title: "Deployments", subtitle: "this week", value: "42", icon: { sf: "paperplane.fill", md: "send" } },
        { key: "failed", title: "Failed builds", subtitle: "since Monday", value: "3", icon: { sf: "xmark.octagon.fill", md: "error" }, tone: "danger" },
      ]}
    />
  )
}

function StepIndicatorPreview() {
  const { Button, StepIndicator } = useKit()
  const steps = ["Source", "Environment", "Resources", "Review"]
  const [current, setCurrent] = useState(1)
  return (
    <View style={{ gap: 12 }}>
      <StepIndicator steps={steps} current={current} />
      <Button label="Next" size="small" onPress={() => setCurrent((current + 1) % steps.length)} />
    </View>
  )
}

function EmptyCompactPreview() {
  const { EmptyState, ListSection } = useKit()
  return (
    <ListSection title="Webhooks">
      <EmptyState compact title="No webhooks" description="Get delivery events at your endpoint." actionLabel="Add webhook" onAction={() => {}} />
    </ListSection>
  )
}

function InfoButtonPreview() {
  const { InfoButton } = useKit()
  const { colors } = useTheme()
  return (
    <Row>
      <Text style={{ fontSize: 17, color: colors.foreground }}>p95 latency</Text>
      <InfoButton
        title="p95 latency"
        text="95 % of requests in the window were answered faster than this. Spikes usually come from cold starts or slow upstreams."
      />
    </Row>
  )
}

function LegendPreview() {
  const { Legend } = useKit()
  return (
    <View style={{ gap: 16 }}>
      <Legend
        items={[
          { label: "2xx", color: "#30d158", value: "94.1 %" },
          { label: "4xx", color: "#ff9f0a", value: "5.2 %" },
          { label: "5xx", color: "#ff453a", value: "0.7 %" },
        ]}
      />
      <Legend
        layout="row"
        items={[
          { label: "Frankfurt", color: "#0a84ff" },
          { label: "Virginia", color: "#bf5af2" },
          { label: "Mumbai", color: "#40c8e0" },
        ]}
      />
    </View>
  )
}

function SegmentedIconsPreview() {
  const { SegmentedControl } = useKit()
  const [view, setView] = useState("list")
  return (
    <SegmentedControl
      accessibilityLabel="View"
      value={view}
      onChange={setView}
      options={[
        { value: "list", label: "List", icon: { sf: "list.bullet", md: "list" } },
        { value: "grid", label: "Grid", icon: { sf: "square.grid.2x2", md: "grid_view" } },
        { value: "chart", label: "Chart", icon: { sf: "chart.bar", md: "bar_chart" } },
      ]}
    />
  )
}

const SAMPLE_LOG = `2026-12-05T14:03:18Z Starting shop-web 4f2a1c on :3000
2026-12-05T14:03:19Z DEBUG loaded 42 routes
2026-12-05T14:03:20Z GET /api/products 200 12ms
2026-12-05T14:03:21Z WARN slow query: SELECT * FROM orders (812ms)
2026-12-05T14:03:22Z GET /api/cart 200 8ms
2026-12-05T14:03:23Z ERROR payment provider timed out after 10s
2026-12-05T14:03:24Z POST /api/checkout 502 10012ms
2026-12-05T14:03:25Z GET /healthz 200 1ms`

function LogViewPreview() {
  const { LogView } = useKit()
  return <LogView lines={parseLog(SAMPLE_LOG)} height={240} />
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
  form: FormPreview,
  gauge: GaugePreview,
  "chip-group": ChipGroupPreview,
  banner: BannerPreview,
  avatar: AvatarPreview,
  "status-hero": StatusHeroPreview,
  "metric-row": MetricRowPreview,
  "date-row": DateRowPreview,
  "loading-state": LoadingStatePreview,
  timeline: TimelinePreview,
  "confirm-dialog": ConfirmDialogPreview,
  disclosure: DisclosurePreview,
  "code-block": CodeBlockPreview,
  "menu-button": MenuButtonPreview,
  "detail-list": DetailListPreview,
  skeleton: SkeletonPreview,
  "button-sizes": ButtonSizesPreview,
  "radio-group": RadioGroupPreview,
  toast: ToastPreview,
  "badge-sizes": BadgeSizesPreview,
  sparkline: SparklinePreview,
  "metric-trend": MetricTrendPreview,
  "share-button": ShareButtonPreview,
  "avatar-rows": AvatarRowsPreview,
  carousel: CarouselPreview,
  "step-indicator": StepIndicatorPreview,
  "empty-compact": EmptyCompactPreview,
  "info-button": InfoButtonPreview,
  legend: LegendPreview,
  "segmented-icons": SegmentedIconsPreview,
  "log-view": LogViewPreview,
}
