// react-native-web ships no types; these are the parts the native shims use.
declare module "react-native-web" {
  type AnyProps = Record<string, unknown>
  export const Animated: { View: React.ComponentType<AnyProps> }
  export const View: React.ComponentType<AnyProps>
  export const Switch: React.ComponentType<AnyProps>
  export function useColorScheme(): "light" | "dark" | null
}
