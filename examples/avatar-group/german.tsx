import { AvatarGroup } from "@/components/opngw/avatar-group"
import { team } from "@/examples/standard"

/** German labels for the group and the “+n” overflow, small avatars with two shown. */
export default function AvatarGroupGerman() {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <AvatarGroup
        people={team}
        max={2}
        size="sm"
        labels={{
          group: "{count} Personen",
          more: "+{count}",
          moreLabel: "{count} weitere",
        }}
      />
      <span>bearbeiten dieses Dokument</span>
    </div>
  )
}
