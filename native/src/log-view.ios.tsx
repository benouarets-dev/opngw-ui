import { Circle, HStack, LazyVStack, ScrollView, Text, VStack } from "@expo/ui/swift-ui"
import {
  background,
  defaultScrollAnchor,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  padding,
  shapes,
  textSelection,
} from "@expo/ui/swift-ui/modifiers"
import { useState } from "react"
import { PlatformColor } from "react-native"

import { ChipGroup } from "./chip-group.ios"
import { SwiftUIRoot, system, toneFill, toneSystemColor } from "./internal/apple"
import { LEVELS, LEVEL_TONE, levelChips, visibleLines } from "./log-view.shared"
import type { LogLevel, LogViewProps } from "./log-view.types"

const FILL = PlatformColor("tertiarySystemFill")

/**
 * Log lines in a SwiftUI `LazyVStack`: a level dot, the time and the monospaced, selectable
 * message per line, error lines tinted; it opens at the newest line when following.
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
  const [levels, setLevels] = useState<LogLevel[]>(LEVELS)
  const chips = filter ? levelChips(lines) : []
  const shown = visibleLines(lines, levels, maxLines)
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={8}>
        {chips.length > 0 ? (
          <ChipGroup multiple chips={chips} selected={levels} onChange={(keys) => setLevels(keys as LogLevel[])} />
        ) : null}
        <ScrollView
          axes={wrap ? "vertical" : "both"}
          modifiers={[
            frame({ maxHeight: height }),
            defaultScrollAnchor(follow ? "bottom" : "top"),
            background(FILL, shapes.roundedRectangle({ cornerRadius: 12 })),
          ]}
        >
          <LazyVStack alignment="leading" spacing={2} modifiers={[padding({ all: 10 })]}>
            {shown.map((line, i) => {
              const level = line.level ?? "info"
              const loud = level === "error" || level === "warn"
              return (
                <HStack
                  key={line.key ?? i}
                  alignment="top"
                  spacing={8}
                  modifiers={level === "error" ? [background(toneFill("danger"), shapes.roundedRectangle({ cornerRadius: 4 }))] : []}
                >
                  <Circle
                    modifiers={[
                      frame({ width: 6, height: 6 }),
                      padding({ top: 5 }),
                      foregroundStyle(loud ? toneSystemColor(LEVEL_TONE[level]) : level === "debug" ? system.separator : system.tertiaryLabel),
                    ]}
                  />
                  {showTime && line.time ? (
                    <Text modifiers={[font({ design: "monospaced", textStyle: "caption2" }), foregroundStyle(system.secondaryLabel)]}>
                      {line.time}
                    </Text>
                  ) : null}
                  {line.source ? (
                    <Text modifiers={[font({ design: "monospaced", textStyle: "caption2" }), foregroundStyle(system.tertiaryLabel)]}>
                      {line.source}
                    </Text>
                  ) : null}
                  <Text
                    modifiers={[
                      font({ design: "monospaced", textStyle: "caption" }),
                      foregroundStyle(level === "debug" ? system.secondaryLabel : system.label),
                      textSelection(true),
                      ...(wrap ? [] : [lineLimit(1)]),
                    ]}
                  >
                    {line.message}
                  </Text>
                </HStack>
              )
            })}
          </LazyVStack>
        </ScrollView>
      </VStack>
    </SwiftUIRoot>
  )
}
