import { Circle, HStack, LazyVStack, ScrollView, Spacer, Text, VStack } from "@expo/ui/swift-ui"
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
import { LEVEL_TONE, levelChips, visibleLines } from "./log-view.shared"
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
  // No chip chosen shows every level; choosing chips narrows the log to them.
  const [only, setOnly] = useState<LogLevel[]>([])
  const chips = filter ? levelChips(lines) : []
  const shown = visibleLines(lines, only, maxLines)
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={8}>
        {chips.length > 0 ? (
          <ChipGroup multiple chips={chips} selected={only} onChange={(keys) => setOnly(keys as LogLevel[])} />
        ) : null}
        <ScrollView
          axes="vertical"
          modifiers={[
            frame({ maxHeight: height }),
            defaultScrollAnchor(follow ? "bottom" : "top"),
            background(FILL, shapes.roundedRectangle({ cornerRadius: 12 })),
          ]}
        >
          <LazyVStack alignment="leading" spacing={2} modifiers={[padding({ all: 6 })]}>
            {shown.map((line, i) => {
              const level = line.level ?? "info"
              const loud = level === "error" || level === "warn"
              return (
                <HStack
                  key={line.key ?? i}
                  alignment="top"
                  spacing={8}
                  modifiers={[
                    padding({ horizontal: 4, vertical: 1 }),
                    ...(level === "error" ? [background(toneFill("danger"), shapes.roundedRectangle({ cornerRadius: 4 }))] : []),
                  ]}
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
                  {/* Rows take the full width, so a tinted row is tinted edge to edge. */}
                  <Spacer minLength={0} />
                </HStack>
              )
            })}
          </LazyVStack>
        </ScrollView>
      </VStack>
    </SwiftUIRoot>
  )
}
