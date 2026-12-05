export type NativePlatform = "ios" | "android" | "web"

export const PREVIEWS: Record<string, React.ComponentType>
export const Gallery: React.ComponentType<{ backgroundColor?: string }>
export const KitProvider: React.ComponentType<{
  platform: NativePlatform
  children?: React.ReactNode
}>
