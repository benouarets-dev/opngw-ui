import { useState } from "react"
import { ScrollView, Text, View } from "react-native"

import { useTheme } from "../src"
import { useKit } from "./kit"

type Range = "24h" | "7d" | "30d"

/**
 * A screen that renders every component of `@opngw/native-ui` (the set from KitContext).
 * `backgroundColor` replaces the theme background, e.g. "transparent" over a wallpaper.
 */
export default function Gallery({ backgroundColor }: { backgroundColor?: string } = {}) {
  const {
    RadioGroup,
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
    ListSection,
    MetricTile,
    ProgressBar,
    SearchBar,
    SegmentedControl,
    StatusBadge,
    Toolbar,
  } = useKit()
  const { colors } = useTheme()
  const [region, setRegion] = useState("eu-central")
  const [confirming, setConfirming] = useState(false)
  const [plan, setPlan] = useState("pro")
  const [when, setWhen] = useState(() => new Date(2026, 11, 5, 14, 30))
  const [share, setShare] = useState(0.25)
  const [replicas, setReplicas] = useState(3)
  const [chips, setChips] = useState<string[]>(["5xx"])
  const [range, setRange] = useState<Range>("24h")
  const [notifications, setNotifications] = useState(true)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [view, setView] = useState("list")

  return (
    <View style={{ flex: 1, backgroundColor: backgroundColor ?? colors.background }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16, paddingBottom: 140, gap: 24 }}
      >
        <SearchBar placeholder="Search projects" />

        <SegmentedControl<Range>
          accessibilityLabel="Time range"
          value={range}
          onChange={setRange}
          options={[
            { value: "24h", label: "24 h" },
            { value: "7d", label: "7 days" },
            { value: "30d", label: "30 days" },
          ]}
        />

        <View style={{ flexDirection: "row", gap: 12 }}>
          <MetricTile
            style={{ flex: 1 }}
            label="Requests"
            value="1.24M"
            delta="+4.2%"
            deltaTone="success"
            caption="vs. yesterday"
            icon={{ sf: "arrow.left.arrow.right", md: "swap_horiz" }}
          />
          <MetricTile
            style={{ flex: 1 }}
            label="Errors"
            value="0.08%"
            delta="+0.02"
            deltaTone="danger"
            icon={{ sf: "exclamationmark.triangle", md: "warning" }}
          />
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <StatusBadge tone="neutral" />
          <StatusBadge tone="info" label="Building" />
          <StatusBadge tone="success" />
          <StatusBadge tone="warning" />
          <StatusBadge tone="danger" />
        </View>

        <GlassCard>
          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 17, fontWeight: "600", color: colors.foreground }}>
              Deployment
            </Text>
            <ProgressBar label="Uploading assets" value={0.62} showValue />
            <ProgressBar label="Waiting for health checks" tone="info" />
          </View>
        </GlassCard>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button label="Deploy" icon={{ sf: "paperplane.fill", md: "send" }} />
          <Button label="Preview" variant="tonal" />
          <Button label="Settings" variant="outlined" />
          <Button label="Logs" variant="text" />
          <Button label="Delete" variant="destructive" />
          <Button label="Disabled" disabled />
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <IconButton
            icon={{ sf: "arrow.clockwise", md: "refresh" }}
            accessibilityLabel="Refresh"
          />
          <IconButton
            icon={{ sf: "star", md: "star" }}
            accessibilityLabel="Favorite"
            variant="tonal"
          />
          <IconButton
            icon={{ sf: "bell", md: "notifications" }}
            accessibilityLabel="Notifications"
            variant="outlined"
          />
          <IconButton
            icon={{ sf: "plus", md: "add" }}
            accessibilityLabel="Add"
            variant="filled"
          />
        </View>

        <ListSection title="Project" footer="Changes apply to new deployments.">
          <ListRow
            title="Domain"
            value="app.opngw.com"
            icon={{ sf: "globe", md: "language" }}
            chevron
            onPress={() => setSheetOpen(true)}
            menu={[
              { label: "Copy", icon: { sf: "doc.on.doc", md: "content_copy" }, onPress: () => {} },
              {
                label: "Remove",
                icon: { sf: "trash", md: "delete" },
                destructive: true,
                onPress: () => {},
              },
            ]}
            swipeActions={[
              {
                label: "Remove",
                icon: { sf: "trash", md: "delete" },
                destructive: true,
                onPress: () => {},
              },
            ]}
          />
          <ListRow
            title="Region"
            subtitle="Where new instances start"
            value="Frankfurt"
            icon={{ sf: "mappin.and.ellipse", md: "location_on" }}
            chevron
            onPress={() => setSheetOpen(true)}
          />
          <ListRow
            title="Notifications"
            icon={{ sf: "bell", md: "notifications" }}
            switchValue={notifications}
            onSwitchChange={setNotifications}
          />
          <ListRow
            title="Delete project"
            icon={{ sf: "trash", md: "delete" }}
            destructive
            onPress={() => setSheetOpen(true)}
          />
        </ListSection>

        <EmptyState
          title="No deployments yet"
          description="Push to your repository to create the first deployment."
          actionLabel="Deploy now"
          onAction={() => setSheetOpen(true)}
        />

        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <FAB icon={{ sf: "plus", md: "add" }} size="small" accessibilityLabel="Add" />
          <FAB icon={{ sf: "plus", md: "add" }} accessibilityLabel="Add" />
          <FAB icon={{ sf: "plus", md: "add" }} label="New project" />
        </View>
      </ScrollView>

      <Toolbar
        style={{ position: "absolute", bottom: 32, alignSelf: "center" }}
        items={[
          {
            key: "list",
            icon: { sf: "list.bullet", md: "list" },
            label: "List view",
            selected: view === "list",
            onPress: () => setView("list"),
          },
          {
            key: "grid",
            icon: { sf: "square.grid.2x2", md: "grid_view" },
            label: "Grid view",
            selected: view === "grid",
            onPress: () => setView("grid"),
          },
          {
            key: "filter",
            icon: { sf: "line.3.horizontal.decrease", md: "filter_list" },
            label: "Filter",
          },
        ]}
        primaryAction={{
          icon: { sf: "plus", md: "add" },
          label: "New project",
          onPress: () => setSheetOpen(true),
        }}
      />

      <ListSection>
        <StatusHero
          title="All systems operational"
          subtitle="12 routes · 3 regions"
          icon={{ sf: "checkmark.seal.fill", md: "verified" }}
          tone="success"
        />
      </ListSection>

      <MetricRow
        items={[
          { label: "Requests", value: "1.2M", delta: "+8%", deltaTone: "success" },
          { label: "p95", value: "182 ms" },
        ]}
      />

      <ListSection title="Rollout">
        <Timeline
          steps={[
            { key: "build", title: "Build", detail: "1 min 12 s", state: "done" },
            { key: "rollout", title: "Roll out", detail: "2 of 3 replicas", state: "active" },
            { key: "verify", title: "Health checks", state: "pending" },
          ]}
        />
        <DateRow label="Maintenance" value={when} onChange={setWhen} />
      </ListSection>

      <LoadingState label="Loading deployments…" />

      <ListSection>
        <Disclosure title="Advanced">
          <ListRow title="Keep-alive" value="60 s" />
        </Disclosure>
      </ListSection>

      <ListSection title="Details">
        <DetailList
          items={[
            { label: "Commit", value: "4e1b9d2", mono: true },
            { label: "Replicas", value: "3" },
          ]}
        />
        <ListRow title="Inbox" badge={12} chevron />
      </ListSection>

      <MenuButton
        label="Deploy"
        onPrimaryAction={() => {}}
        items={[
          { label: "Deploy to staging", onPress: () => {} },
          { label: "Roll back", destructive: true, onPress: () => {} },
        ]}
      />

      <ListSection title="Plan">
        <RadioGroup
          value={plan}
          onChange={setPlan}
          options={[
            { value: "free", label: "Free" },
            { value: "pro", label: "Pro", description: "10 tenants" },
          ]}
        />
      </ListSection>

      <ListSection title="Loading">
        <Skeleton rows={2} />
      </ListSection>

      <CodeBlock title="curl" code="curl -H 'authorization: Bearer …' https://api.example.com/v1/apps" />

      <ConfirmDialog
        open={confirming}
        title="Revoke this key?"
        message="Tools that use it lose access at once."
        confirmLabel="Revoke"
        destructive
        onConfirm={() => setConfirming(false)}
        onClose={() => setConfirming(false)}
      >
        <Button label="Revoke key" variant="destructive" onPress={() => setConfirming(true)} />
      </ConfirmDialog>

      <Banner
        tone="warning"
        title="Certificate expires in 6 days"
        message="api.example.com renews automatically once its DNS points here."
        actionLabel="Check DNS"
        onAction={() => {}}
      />

      <ListSection title="Deployment" footer="Rows for forms: text, choice, range and count.">
        <TextFieldRow label="Name" defaultValue="shop-web" />
        <SelectRow
          label="Region"
          value={region}
          options={[
            { value: "eu-central", label: "Frankfurt" },
            { value: "us-east", label: "Virginia" },
            { value: "ap-south", label: "Mumbai" },
          ]}
          onChange={setRegion}
        />
        <SliderRow label="Traffic share" value={share} onChange={setShare} step={0.05} format={(v) => `${Math.round(v * 100)} %`} />
        <StepperRow label="Replicas" value={replicas} onChange={setReplicas} min={1} max={10} />
      </ListSection>

      <ChipGroup
        multiple
        chips={[
          { key: "2xx", label: "2xx" },
          { key: "4xx", label: "4xx" },
          { key: "5xx", label: "5xx" },
          { key: "slow", label: "Slow", icon: { sf: "tortoise", md: "speed" } },
        ]}
        selected={chips}
        onChange={setChips}
      />

      <View style={{ flexDirection: "row", gap: 20, alignItems: "center" }}>
        <Gauge value={0.42} label="CPU" />
        <Gauge value={0.81} label="Memory" tone="warning" />
        <Gauge value={0.97} label="Disk" tone="danger" />
        <Avatar name="Ada Lovelace" />
        <Avatar name="shop-web" size={32} />
      </View>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Choose a region"
      >
        <ListSection>
          <ListRow title="Frankfurt" value="eu-central" onPress={() => setSheetOpen(false)} />
          <ListRow title="Virginia" value="us-east" onPress={() => setSheetOpen(false)} />
        </ListSection>
        <Button label="Done" onPress={() => setSheetOpen(false)} />
      </BottomSheet>
    </View>
  )
}
