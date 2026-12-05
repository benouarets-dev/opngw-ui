import { useState } from "react"
import { ScrollView, Text, View } from "react-native"

import { ChipGroup } from "./chip-group"
import { LEVELS, LEVEL_TONE, levelChips, visibleLines } from "./log-view.shared"
import type { LogLevel, LogViewProps } from "./log-view.types"
import { radius, toneColor, toneContainer, useTheme } from "./theme"

/** Log lines with level dots, time and monospaced messages, scrolled to the newest line. */
export function LogView({
  lines,
  height = 360,
  follow = true,
  wrap = true,
  showTime = true,
  filter = true,
  maxLines = 500,
}: LogViewProps) {
  const { colors } = useTheme()
  const [levels, setLevels] = useState<LogLevel[]>(LEVELS)
  const chips = filter ? levelChips(lines) : []
  const shown = visibleLines(lines, levels, maxLines)
  return (
    <View style={{ gap: 8 }}>
      {chips.length > 0 ? (
        <ChipGroup multiple chips={chips} selected={levels} onChange={(keys) => setLevels(keys as LogLevel[])} />
      ) : null}
      <ScrollView
        ref={(node) => {
          if (node && follow) node.scrollToEnd({ animated: false })
        }}
        style={{ maxHeight: height, borderRadius: radius.xl, backgroundColor: colors.muted }}
        contentContainerStyle={{ padding: 10, gap: 2 }}
      >
        {shown.map((line, i) => {
          const level = line.level ?? "info"
          const loud = level === "error" || level === "warn"
          return (
            <View
              key={line.key ?? i}
              style={{ flexDirection: "row", gap: 8, borderRadius: 4, backgroundColor: level === "error" ? toneContainer(colors, "danger") : "transparent" }}
            >
              <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 5, backgroundColor: loud ? toneColor(colors, LEVEL_TONE[level]) : colors.border }} />
              {showTime && line.time ? (
                <Text style={{ fontFamily: "monospace", fontSize: 11, color: colors.mutedForeground }}>{line.time}</Text>
              ) : null}
              <Text
                selectable
                numberOfLines={wrap ? undefined : 1}
                style={{ flex: 1, fontFamily: "monospace", fontSize: 12, color: level === "debug" ? colors.mutedForeground : colors.foreground }}
              >
                {line.source ? `${line.source} ${line.message}` : line.message}
              </Text>
            </View>
          )
        })}
      </ScrollView>
    </View>
  )
}
