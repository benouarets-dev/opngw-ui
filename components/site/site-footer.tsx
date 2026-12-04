import { GITHUB_URL } from "@/lib/registry"

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground md:px-6">
        <p>
          Built for{" "}
          <a
            href="https://opngw.com"
            className="font-medium underline-offset-4 hover:underline"
          >
            opngw
          </a>{" "}
          on{" "}
          <a
            href="https://ui.shadcn.com"
            className="font-medium underline-offset-4 hover:underline"
          >
            shadcn/ui
          </a>
          . The source is on{" "}
          <a
            href={GITHUB_URL}
            className="font-medium underline-offset-4 hover:underline"
          >
            GitHub
          </a>{" "}
          under the MIT license.
        </p>
      </div>
    </footer>
  )
}
