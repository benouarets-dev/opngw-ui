import { Checklist } from "@/components/opngw/checklist"
import { Button } from "@/components/ui/button"

export default function ChecklistDemo() {
  return (
    <div className="w-full max-w-2xl">
      <Checklist
        title="Get started"
        description="Three steps to your first application."
        progress="Setup"
        steps={[
          {
            id: "runner",
            title: "Connect a runner",
            done: true,
            content: "Done.",
          },
          {
            id: "app",
            title: "Deploy an application",
            done: false,
            content: (
              <p className="text-sm text-muted-foreground">
                Push an image or connect a repository with an opngw.yaml.
              </p>
            ),
          },
          {
            id: "domain",
            title: "Add a domain",
            done: false,
            content: (
              <p className="text-sm text-muted-foreground">
                Point a host at opngw.
              </p>
            ),
          },
        ]}
        footer={
          <Button variant="ghost" size="sm">
            Hide
          </Button>
        }
      />
    </div>
  )
}
