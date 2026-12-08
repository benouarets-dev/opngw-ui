import path from "node:path"

import createMDX from "@next/mdx"
import type { NextConfig } from "next"

const nativeAliases = {
  "react-native": "./lib/native-shims/react-native.tsx",
  "expo-symbols": "./lib/native-shims/expo-symbols.tsx",
  "react-native-reanimated": "./lib/native-shims/reanimated.tsx",
  "expo-glass-effect": "./lib/native-shims/ios/glass-effect.tsx",
  "@expo/ui/swift-ui": "./lib/native-shims/ios/swift-ui.tsx",
  "@expo/ui/swift-ui/modifiers": "./lib/native-shims/ios/modifiers.ts",
  "@expo/ui/jetpack-compose": "./lib/native-shims/android/compose.tsx",
  "@expo/ui/jetpack-compose/modifiers":
    "./lib/native-shims/android/modifiers.ts",
}
const webExtensions = [".web.tsx", ".web.ts"]

// ui.opngw.com is a static site: `next build` exports it to out/, public/r/*.json included, so
// any static file server can serve it; opngw serves it as an assets-only Worker (wrangler.jsonc).
const nextConfig: NextConfig = {
  output: "export",
  // Keep the static export within the build container's memory budget.
  ...(process.env.NODE_ENV === "production"
    ? {
        experimental: {
          cpus: 1,
          webpackBuildWorker: true,
          webpackMemoryOptimizations: true,
        },
      }
    : {}),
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
  // The React Native kit in native/ is previewed in the browser (see lib/native-kit.js):
  // react-native becomes react-native-web (behind a small shim), and the native-only modules get
  // web stand-ins: SwiftUI and Liquid Glass for the .ios.tsx files, Jetpack Compose for the
  // .android.tsx files. The two sets never overlap, so one alias map serves both graphs.
  webpack(config, { dev }) {
    config.resolve.alias = {
      ...config.resolve.alias,
      ...Object.fromEntries(
        Object.entries(nativeAliases).map(([name, shim]) => [
          `${name}$`,
          path.resolve(config.context, shim),
        ])
      ),
    }
    config.resolve.extensions = [...webExtensions, ...config.resolve.extensions]
    if (!dev) config.cache = false
    return config
  },
  turbopack: {
    resolveAlias: nativeAliases,
    resolveExtensions: [
      ...webExtensions,
      ".tsx",
      ".ts",
      ".jsx",
      ".js",
      ".mjs",
      ".json",
    ],
  },
}

const withMDX = createMDX({
  options: {
    remarkPlugins: [["remark-gfm"]],
  },
})

export default withMDX(nextConfig)
