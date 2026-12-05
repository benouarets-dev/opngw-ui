import { RNHostView } from "@expo/ui/jetpack-compose"

import type { SymbolProps } from "../icon"
import { SymbolIcon } from "./symbol"

/** A Material Symbol placed inside a Jetpack Compose tree (Android only). */
export function ComposeSymbol(props: SymbolProps) {
  return (
    <RNHostView matchContents>
      <SymbolIcon {...props} />
    </RNHostView>
  )
}
