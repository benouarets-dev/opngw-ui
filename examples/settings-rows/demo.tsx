import { SettingsRows } from "@/components/opngw/settings-rows"
import { Switch } from "@/components/ui/switch"

export default function SettingsRowsDemo() {
  return (
    <div className="w-full max-w-2xl">
      <SettingsRows
        title="Runtime"
        rows={[
          {
            label: "Scale to zero",
            description: "Sleep after 15 minutes without requests.",
            control: <Switch defaultChecked aria-label="Scale to zero" />,
          },
          {
            label: "Preview deployments",
            description: "One environment per pull request.",
            control: <Switch aria-label="Preview deployments" />,
          },
        ]}
      />
    </div>
  )
}
