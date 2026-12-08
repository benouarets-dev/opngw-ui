import { GITHUB_URL } from "@/lib/registry"

export function SiteFooter() {
  return (
    <footer className="border-t bg-surface/50 site-gutter">
      <div className="rail-crosshairs relative rail-frame flex flex-col gap-3 px-5 py-7 text-[0.8125rem] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>
          Built for{" "}
          <a
            href="https://opngw.com"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            opngw
          </a>{" "}
          on{" "}
          <a
            href="https://ui.shadcn.com"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            shadcn/ui
          </a>
          . The source is on{" "}
          <a
            href={GITHUB_URL}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            GitHub
          </a>{" "}
          under the MIT license.
        </p>
      </div>
    </footer>
  )
}
