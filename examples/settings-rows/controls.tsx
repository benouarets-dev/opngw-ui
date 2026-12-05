import { SettingsRows } from "@/components/opngw/settings-rows"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"

/**
 * German labels and a mix of controls per row: a select, a number field, a switch, a button and
 * a read-only row without a control.
 */
export default function SettingsRowsControls() {
  return (
    <div className="w-full max-w-2xl">
      <SettingsRows
        title="Laufzeit"
        description="Gilt für alle Umgebungen dieser Anwendung."
        rows={[
          {
            key: "region",
            label: "Region",
            description: "Neue Deployments starten in dieser Region.",
            control: (
              <NativeSelect defaultValue="fra" aria-label="Region">
                <NativeSelectOption value="fra">Frankfurt</NativeSelectOption>
                <NativeSelectOption value="ams">Amsterdam</NativeSelectOption>
                <NativeSelectOption value="hel">Helsinki</NativeSelectOption>
              </NativeSelect>
            ),
          },
          {
            key: "instances",
            label: "Höchstzahl an Instanzen",
            description:
              "Mehr Instanzen startet die automatische Skalierung nicht.",
            control: (
              <Input
                type="number"
                defaultValue={8}
                min={1}
                max={64}
                aria-label="Höchstzahl an Instanzen"
                className="w-24"
              />
            ),
          },
          {
            key: "sleep",
            label: "Nach Leerlauf schlafen",
            description: "Nach 15 Minuten ohne Anfrage anhalten.",
            control: (
              <Switch defaultChecked aria-label="Nach Leerlauf schlafen" />
            ),
          },
          {
            key: "cache",
            label: "Build-Cache",
            description: "1,4 GB, zuletzt verwendet vor 2 Stunden.",
            control: <Button variant="outline">Leeren</Button>,
          },
          {
            key: "id",
            label: "Anwendungs-ID",
            description: "app_7f3c9e2a41b8",
          },
        ]}
      />
    </div>
  )
}
