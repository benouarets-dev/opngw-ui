import { Schibsted_Grotesk } from "next/font/google"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { cn } from "@/lib/utils"

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
})

/** Header and footer of the docs site; the block views under /view render without them. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "brand-site flex flex-1 flex-col bg-background text-foreground",
        display.variable
      )}
    >
      <a
        href="#content"
        className="sr-only z-[60] border bg-background px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <SiteHeader />
      <div className="flex flex-1 flex-col site-gutter">
        <div id="content" className="rail-frame flex flex-1 flex-col">
          {children}
        </div>
      </div>
      <SiteFooter />
    </div>
  )
}
