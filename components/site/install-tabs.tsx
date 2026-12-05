"use client"

import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"

import { CopyButton } from "./copy-button"

/** One command per package manager, as tabs with a copy button. */
export function InstallTabs({
  commands,
}: {
  commands: Record<string, string>
}) {
  const managers = Object.keys(commands)
  return (
    <UnderlineTabs
      defaultValue={managers[0]}
      className="gap-0 overflow-hidden rounded-xl border bg-muted/40 dark:bg-muted/20"
    >
      <UnderlineTabsList aria-label="Package manager" className="px-2">
        {managers.map((m) => (
          <UnderlineTabsTrigger key={m} value={m} className="font-mono text-xs">
            {m}
          </UnderlineTabsTrigger>
        ))}
      </UnderlineTabsList>
      {managers.map((m) => (
        <UnderlineTabsContent key={m} value={m} className="relative">
          <pre className="overflow-x-auto px-4 py-3.5 pr-12 font-mono text-sm">
            <code>{commands[m]}</code>
          </pre>
          <CopyButton
            value={commands[m]}
            label="Copy command"
            className="absolute top-2 right-2"
          />
        </UnderlineTabsContent>
      ))}
    </UnderlineTabs>
  )
}
