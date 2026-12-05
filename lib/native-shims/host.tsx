// Host and RNHostView of the @expo/ui stand-ins (SwiftUI and Jetpack Compose alike): a Host is
// where a native tree starts inside React Native views, an RNHostView puts React Native views
// back into it. On the web both are plain views.
import type { ReactNode } from "react"
import { View } from "react-native-web"

type MatchContents = boolean | { vertical?: boolean; horizontal?: boolean }

export function Host({
  children,
  matchContents,
  style,
}: {
  children?: ReactNode
  matchContents?: MatchContents
  style?: unknown
}) {
  // matchContents (both axes) hugs the content; vertical only fills the width.
  const hug =
    matchContents === true ||
    (typeof matchContents === "object" && !!matchContents.horizontal)
  return (
    <View style={[{ alignItems: hug ? "flex-start" : "stretch" }, style]}>
      {children}
    </View>
  )
}

export function RNHostView({
  children,
  matchContents,
}: {
  children?: ReactNode
  matchContents?: MatchContents
}) {
  return (
    <View
      style={
        matchContents ? { flexShrink: 0 } : { flex: 1, alignSelf: "stretch" }
      }
    >
      {children}
    </View>
  )
}
