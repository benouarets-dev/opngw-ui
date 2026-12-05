import { Box, Column, LazyColumn, Row, Text } from "@expo/ui/jetpack-compose"
import { background, clip, fillMaxWidth, height as heightModifier, padding, Shapes, size, weight } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import { ChipGroup } from "./chip-group.android"
import { ComposeRoot } from "./internal/compose"
import { NativeTreeProvider } from "./internal/tree"
import { LEVELS, LEVEL_TONE, levelChips, visibleLines } from "./log-view.shared"
import type { LogLevel, LogViewProps } from "./log-view.types"
import { m3Shape, toneColor, toneContainer, useTheme } from "./theme"

/**
 * Log lines in a Compose `LazyColumn` with level dots, time and monospaced messages; when
 * following, the newest line is on top (Compose's lazy list here has no bottom anchor).
 */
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
  const ordered = follow ? [...shown].reverse() : shown
  return (
    <ComposeRoot>
      <NativeTreeProvider tree="compose">
        <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
          {chips.length > 0 ? (
            <ChipGroup multiple chips={chips} selected={levels} onChange={(keys) => setLevels(keys as LogLevel[])} />
          ) : null}
          <Box modifiers={[fillMaxWidth(), heightModifier(height), clip(Shapes.RoundedCorner(m3Shape.medium)), background(colors.muted)]}>
            <LazyColumn contentPadding={{ start: 10, top: 10, end: 10, bottom: 10 }} verticalArrangement={{ spacedBy: 2 }}>
              {ordered.map((line, i) => {
                const level = line.level ?? "info"
                const loud = level === "error" || level === "warn"
                return (
                  <Row
                    key={line.key ?? i}
                    horizontalArrangement={{ spacedBy: 8 }}
                    modifiers={[fillMaxWidth(), ...(level === "error" ? [background(toneContainer(colors, "danger"))] : [])]}
                  >
                    <Box modifiers={[padding(0, 6, 0, 0), size(6, 6), clip(Shapes.Circle), background(loud ? toneColor(colors, LEVEL_TONE[level]) : colors.border)]} />
                    {showTime && line.time ? (
                      <Text style={{ fontFamily: "monospace", fontSize: 11 }} color={colors.mutedForeground}>
                        {line.time}
                      </Text>
                    ) : null}
                    <Text
                      style={{ fontFamily: "monospace", fontSize: 12 }}
                      color={level === "debug" ? colors.mutedForeground : colors.foreground}
                      maxLines={wrap ? undefined : 1}
                      modifiers={[weight(1)]}
                    >
                      {line.source ? `${line.source} ${line.message}` : line.message}
                    </Text>
                  </Row>
                )
              })}
            </LazyColumn>
          </Box>
        </Column>
      </NativeTreeProvider>
    </ComposeRoot>
  )
}
