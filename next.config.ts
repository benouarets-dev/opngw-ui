import createMDX from "@next/mdx"
import type { NextConfig } from "next"

// ui.opngw.com is a static site: `next build` exports it to out/, public/r/*.json included, so
// any static file server (or opngw itself, see opngw.yaml) can serve it.
const nextConfig: NextConfig = {
  output: "export",
  // With `output: "export"` this is the exported site (default out/). scripts/check.sh builds
  // into dist/ so it never touches the .next of a running dev server.
  ...(process.env.SITE_DIR ? { distDir: process.env.SITE_DIR } : {}),
  poweredByHeader: false,
  // No dev badge: the block pages are screenshotted from the dev server.
  devIndicators: false,
  // Hosts on the LAN that may watch the dev server (hot reload), e.g.
  // DEV_ORIGINS=192.168.1.10,192.168.1.11 pnpm dev
  allowedDevOrigins: (process.env.DEV_ORIGINS ?? "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean),
  pageExtensions: ["ts", "tsx", "mdx"],
  images: { unoptimized: true },
  // Read at build time for the props tables; not bundled.
  serverExternalPackages: ["typescript"],
}

const withMDX = createMDX({
  options: {
    remarkPlugins: [["remark-gfm"]],
  },
})

export default withMDX(nextConfig)
