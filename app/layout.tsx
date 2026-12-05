import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { CHART_PALETTE_SCRIPT } from "@/components/opngw/chart-palette"
import { ThemeProvider } from "@/components/site/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import "./globals.css"

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export const metadata: Metadata = {
  metadataBase: new URL("https://ui.opngw.com"),
  title: { default: "opngw/ui", template: "%s – opngw/ui" },
  description: "Chart and console components for opngw, as a shadcn registry.",
  icons: {
    icon: [
      {
        url: "/brand/opngw-icon-black.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/brand/opngw-icon-white.png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans antialiased", sans.variable, mono.variable)}
    >
      <head>
        {/* The stored chart palette, applied before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: CHART_PALETTE_SCRIPT }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <ThemeProvider>
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
