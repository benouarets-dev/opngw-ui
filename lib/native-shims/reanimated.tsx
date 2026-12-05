// Web stand-in for react-native-reanimated in the native previews. Shared values are React state,
// animations jump to their target and a CSS transition eases the change: enough for the web
// fallback's progress sweep (which stays at its start) and the Android card's press squash.
import type React from "react"
import { useState } from "react"
import { Animated } from "react-native-web"

export const Easing = {
  ease: (t: number) => t,
  inOut: (f: (t: number) => number) => f,
}

export function useSharedValue<T>(initial: T) {
  const [value, setValue] = useState(initial)
  return {
    get value() {
      return value
    },
    set value(next: T) {
      // Repeating animations stay at their start (see withRepeat).
      if (typeof next === "object" && next !== null && REPEAT in next) return
      setValue(() => next)
    },
  }
}

export function useAnimatedStyle<T extends object>(style: () => T) {
  return {
    ...style(),
    transitionProperty: "transform",
    transitionDuration: "250ms",
    transitionTimingFunction: "cubic-bezier(0.3, 1.5, 0.5, 1)",
  }
}

export function withTiming<T>(value: T) {
  return value
}

const REPEAT = Symbol("repeat")

/** A marker the shared value ignores: endless animations do not run in the previews. */
export function withRepeat<T>(value: T): T {
  return { [REPEAT]: value } as unknown as T
}

export function withSpring<T>(value: T) {
  return value
}

type Layout = { kind: "in" | "out"; duration: (ms: number) => Layout }

function layoutAnimation(kind: "in" | "out"): Layout {
  const self: Layout = { kind, duration: () => self }
  return self
}

/** Entering and exiting presets; the web plays the entering one as a short fade and slide. */
export const FadeInDown = layoutAnimation("in")
export const FadeOutDown = layoutAnimation("out")
export const FadeIn = layoutAnimation("in")
export const FadeOut = layoutAnimation("out")

const ENTER = {
  animationKeyframes: [
    {
      from: { opacity: 0, transform: [{ translateY: 12 }] },
      to: { opacity: 1, transform: [{ translateY: 0 }] },
    },
  ],
  animationDuration: "250ms",
  animationTimingFunction: "cubic-bezier(0.2, 0.9, 0.3, 1)",
}

function AnimatedView({
  entering,
  style,
  ...props
}: React.ComponentProps<typeof Animated.View> & {
  entering?: Layout
  exiting?: Layout
}) {
  delete (props as { exiting?: Layout }).exiting
  return (
    <Animated.View
      {...props}
      style={entering ? [ENTER as object, style] : style}
    />
  )
}

const Reanimated = { View: AnimatedView }

export default Reanimated
