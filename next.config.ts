import createMDX from "@next/mdx"
import type { NextConfig } from "next"

// ui.opngw.com runs as an opngw isolate through OpenNext for Cloudflare (open-next.config.ts,
// wrangler.jsonc): the pages render on demand in workerd and are cached per build in a KV
// namespace; JavaScript, CSS, images, the registry (public/r/*.json) and the code tabs' sources
// (public/src, scripts/site-data.mjs) are static assets.
const nextConfig: NextConfig = {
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
  // The React Native kit in native/ is previewed in the browser (see lib/native-kit.js):
  // react-native becomes react-native-web (behind a small shim), and the native-only modules get
  // web stand-ins: SwiftUI and Liquid Glass for the .ios.tsx files, Jetpack Compose for the
  // .android.tsx files. The two sets never overlap, so one alias map serves both graphs.
  turbopack: {
    resolveAlias: {
      "react-native": "./lib/native-shims/react-native.tsx",
      "expo-symbols": "./lib/native-shims/expo-symbols.tsx",
      "react-native-reanimated": "./lib/native-shims/reanimated.tsx",
      "expo-glass-effect": "./lib/native-shims/ios/glass-effect.tsx",
      "@expo/ui/swift-ui": "./lib/native-shims/ios/swift-ui.tsx",
      "@expo/ui/swift-ui/modifiers": "./lib/native-shims/ios/modifiers.ts",
      "@expo/ui/jetpack-compose": "./lib/native-shims/android/compose.tsx",
      "@expo/ui/jetpack-compose/modifiers":
        "./lib/native-shims/android/modifiers.ts",
    },
    resolveExtensions: [
      ".web.tsx",
      ".web.ts",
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
