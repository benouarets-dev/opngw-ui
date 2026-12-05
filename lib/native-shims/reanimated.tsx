// Web stand-in for react-native-reanimated in the native previews. Shared values are React state,
// animations jump to their target and a CSS transition eases the change: enough for the web
// fallback's progress sweep (which stays at its start) and the Android card's press squash.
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

const Reanimated = { View: Animated.View }

export default Reanimated
