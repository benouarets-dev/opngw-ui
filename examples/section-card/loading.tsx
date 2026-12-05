import { ServerIcon } from "lucide-react"

import { SectionCard } from "@/components/opngw/section-card"
import { Button } from "@/components/ui/button"

/** `loading` keeps the header and shows skeleton lines while the data arrives; `icon` and `footer`. */
export default function SectionCardLoading() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
      <SectionCard
        title="Runners"
        description="Hosts that run this environment."
        icon={<ServerIcon />}
        href="#runners"
        loading
      />
      <SectionCard
        title="Runners"
        description="Hosts that run this environment."
        icon={<ServerIcon />}
        href="#runners"
        footer={
          <Button size="sm" variant="outline" className="ml-auto">
            Add runner
          </Button>
        }
      >
        <p className="text-sm text-muted-foreground">
          runner-fsn1-01 and runner-fsn1-02 are online.
        </p>
      </SectionCard>
    </div>
  )
}
