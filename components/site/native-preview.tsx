"use client"

import { BatteryFullIcon, SignalIcon, WifiIcon } from "lucide-react"
import { Roboto_Flex } from "next/font/google"
import { useTheme } from "next-themes"
import { useState, useSyncExternalStore } from "react"

import {
  Gallery,
  KitProvider,
  PREVIEWS,
  type NativePlatform,
} from "@/lib/native-kit"
import { PreviewContext } from "@/lib/native-shims/platform"
import { cn } from "@/lib/utils"

import "@/lib/native-shims/preview.css"

import { useMounted } from "./use-mounted"

const roboto = Roboto_Flex({
  subsets: ["latin"],
  variable: "--font-roboto-flex",
})

const PLATFORMS: { value: NativePlatform; label: string }[] = [
  { value: "ios", label: "iOS" },
  { value: "android", label: "Android" },
  { value: "web", label: "Web" },
]

// The chosen platform, shared by every preview on the page and remembered in localStorage.
const STORAGE_KEY = "opngw-ui:native-platform"
const listeners = new Set<() => void>()
let fallback: NativePlatform = "ios"

function isPlatform(value: unknown): value is NativePlatform {
  return value === "ios" || value === "android" || value === "web"
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

function readPlatform(): NativePlatform {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isPlatform(stored)) return stored
  } catch {
    // Storage blocked: keep the choice in memory.
  }
  return fallback
}

function setPlatform(platform: NativePlatform) {
  fallback = platform
  try {
    window.localStorage.setItem(STORAGE_KEY, platform)
  } catch {
    // Storage blocked: the in-memory choice still applies.
  }
  for (const listener of listeners) listener()
}

function PlatformSwitch({ value }: { value: NativePlatform }) {
  return (
    <div
      role="radiogroup"
      aria-label="Preview platform"
      className="inline-flex rounded-lg bg-muted p-0.5 text-sm"
    >
      {PLATFORMS.map((p) => (
        <button
          key={p.value}
          type="button"
          role="radio"
          aria-checked={value === p.value}
          onClick={() => setPlatform(p.value)}
          className={cn(
            "rounded-md px-3 py-1 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            value === p.value && "bg-background text-foreground shadow-sm"
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}

function StatusBar({ platform }: { platform: "ios" | "android" }) {
  return (
    <div className="np-statusbar" aria-hidden>
      <span>9:41</span>
      <span className={platform === "ios" ? "np-island" : "np-punch-hole"} />
      <span className="np-statusbar-icons">
        <SignalIcon size={platform === "ios" ? 16 : 14} strokeWidth={2.5} />
        <WifiIcon size={platform === "ios" ? 16 : 14} strokeWidth={2.5} />
        <BatteryFullIcon size={platform === "ios" ? 22 : 16} strokeWidth={2} />
      </span>
    </div>
  )
}

const NOTE = {
  ios: "Web approximation: the app renders the native SwiftUI controls.",
  android:
    "Web approximation: the app renders the native Jetpack Compose controls.",
  web: "The kit's web variant, live through react-native-web.",
}

/**
 * A live preview of a React Native kit component, or of the whole kit (`gallery`), with a switch
 * between iOS, Android and Web. iOS and Android run the component's real .ios.tsx and
 * .android.tsx files on web stand-ins for SwiftUI, Liquid Glass and Jetpack Compose, in a phone
 * frame that follows the site theme. Client-only: react-native-web's styles are not collected
 * during server rendering.
 */
export function NativePreview({
  name,
  className,
}: {
  /** A component name, or `gallery` for the whole kit. */
  name: string
  className?: string
}) {
  const mounted = useMounted()
  const platform = useSyncExternalStore(
    subscribe,
    readPlatform,
    () => "ios" as const
  )
  const { resolvedTheme } = useTheme()
  const [screen, setScreen] = useState<HTMLDivElement | null>(null)
  const gallery = name === "gallery"
  const Preview = gallery ? undefined : PREVIEWS[name]
  const content = !mounted ? null : gallery ? (
    <Gallery backgroundColor={platform === "web" ? undefined : "transparent"} />
  ) : Preview ? (
    <Preview />
  ) : null

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <PlatformSwitch value={platform} />
        <p className="text-sm text-muted-foreground">{NOTE[platform]}</p>
      </div>
      <PreviewContext.Provider
        value={{
          platform,
          scheme: resolvedTheme === "dark" ? "dark" : "light",
          overlay: screen,
        }}
      >
        <KitProvider platform={platform}>
          {platform === "web" ? (
            <div
              className={cn(
                "relative flex min-h-48 flex-col overflow-hidden rounded-xl border bg-background",
                gallery
                  ? "mx-auto h-[44rem] w-full max-w-sm rounded-[2.5rem] border-8 border-muted"
                  : "p-6"
              )}
            >
              {content}
            </div>
          ) : (
            <div
              className={cn("np-device", roboto.variable)}
              data-platform={platform}
              data-kind={gallery ? "gallery" : "component"}
              data-name={name}
            >
              <div ref={setScreen} className="np-screen">
                {gallery ? <StatusBar platform={platform} /> : null}
                <div className="np-content">{content}</div>
                {gallery ? (
                  <span className="np-home-indicator" aria-hidden />
                ) : null}
              </div>
            </div>
          )}
        </KitProvider>
      </PreviewContext.Provider>
    </div>
  )
}
