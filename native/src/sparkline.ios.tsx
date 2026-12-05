import { Chart } from "@expo/ui/swift-ui"
import { accessibilityLabel as a11yLabel, frame } from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system, toneSystemColor } from "./internal/apple"
import { describe } from "./sparkline.shared"
import type { SparklineProps } from "./sparkline.types"

/** A Swift Charts line, area or bar mark without axes or grid, in the tone's system colour. */
export function Sparkline({ data, type = "line", tone = "neutral", height = 32, accessibilityLabel }: SparklineProps) {
  const color = tone === "neutral" ? system.blue : toneSystemColor(tone)
  return (
    <SwiftUIRoot>
      <Chart
        type={type}
        showGrid={false}
        animate
        data={data.map((y, x) => ({ x, y, color }))}
        lineStyle={{ color, width: 2 }}
        areaStyle={{ color }}
        barStyle={{ cornerRadius: 2 }}
        style={{ height }}
        modifiers={[frame({ height }), a11yLabel(accessibilityLabel ?? describe(data))]}
      />
    </SwiftUIRoot>
  )
}
