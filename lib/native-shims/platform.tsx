// The preview environment the native stand-ins read: which platform the preview frame shows,
// the site's colour scheme and the frame's screen element (where sheets are portalled).
import { createContext, useContext } from "react"

export type PreviewPlatform = "ios" | "android" | "web"

export type PreviewEnv = {
  platform: PreviewPlatform
  scheme: "light" | "dark"
  /** The frame's screen; sheets and scrims render into it. */
  overlay: HTMLElement | null
}

export const PreviewContext = createContext<PreviewEnv | null>(null)

/** The preview environment, or `null` outside a preview frame. */
export function usePreview() {
  return useContext(PreviewContext)
}
