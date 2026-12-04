import { DangerZone } from "@/components/opngw/danger-zone"
import { Button } from "@/components/ui/button"

export default function DangerZoneDemo() {
  return (
    <div className="w-full max-w-2xl">
      <DangerZone
        title="Danger zone"
        rows={[
          {
            title: "Transfer application",
            description: "Move shop to another tenant.",
            action: <Button variant="outline">Transfer</Button>,
          },
          {
            title: "Delete application",
            description: "Removes shop, its deployments and logs.",
            action: <Button variant="destructive">Delete</Button>,
          },
        ]}
      />
    </div>
  )
}
