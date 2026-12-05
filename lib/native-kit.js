// The bridge from the site to the React Native kit in native/: Turbopack bundles the kit
// (react-native aliased to a react-native-web shim, @expo/ui and expo-glass-effect to web
// stand-ins, see next.config.ts), while TypeScript reads native-kit.d.ts, so the site's
// typecheck never needs the React Native types. Every platform has its own module graph: the
// web files through "../native/src", the .ios.tsx and .android.tsx files through
// native/preview/*, chosen per preview through the examples' KitContext.
"use client"

import { createElement } from "react"

import { defaultKit, KitContext } from "../native/examples/kit"
import { androidKit } from "../native/preview/android"
import { iosKit } from "../native/preview/ios"

export { PREVIEWS } from "../native/examples/previews"
export { default as Gallery } from "../native/examples/Gallery"

const KITS = { ios: iosKit, android: androidKit, web: defaultKit }

/** Renders the examples below it with the given platform's components. */
export function KitProvider({ platform, children }) {
  return createElement(
    KitContext.Provider,
    { value: KITS[platform] ?? defaultKit },
    children
  )
}
