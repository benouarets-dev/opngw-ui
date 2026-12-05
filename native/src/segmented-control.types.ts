export type SegmentedOption<T extends string = string> = {
  value: T
  /** The visible segment label. */
  label: string
}

export type SegmentedControlProps<T extends string = string> = {
  options: SegmentedOption<T>[]
  /** The selected option's value. */
  value: T
  onChange: (value: T) => void
  /** Names the control for screen readers. Defaults to "Options". */
  accessibilityLabel?: string
  disabled?: boolean
}
