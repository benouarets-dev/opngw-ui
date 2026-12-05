// Modifiers of the @expo/ui stand-ins: a modifier is its name and arguments; the components
// read the ones they understand and ignore the rest.

export type Modifier = {
  readonly $modifier: string
  readonly args: readonly unknown[]
}

/** A modifier factory, e.g. `tint("#000")` → `{ $modifier: "tint", args: ["#000"] }`. */
export function modifier(name: string) {
  return (...args: unknown[]): Modifier => ({ $modifier: name, args })
}

function isModifier(value: unknown): value is Modifier {
  return typeof value === "object" && value !== null && "$modifier" in value
}

/** The modifiers by name (the last one wins), as their argument lists. */
export function readModifiers(
  modifiers: unknown
): Map<string, readonly unknown[]> {
  const map = new Map<string, readonly unknown[]>()
  if (Array.isArray(modifiers)) {
    for (const m of modifiers) if (isModifier(m)) map.set(m.$modifier, m.args)
  }
  return map
}

/** The first argument of a modifier, if it is set. */
export function arg<T>(
  mods: Map<string, readonly unknown[]>,
  name: string
): T | undefined {
  return mods.get(name)?.[0] as T | undefined
}
