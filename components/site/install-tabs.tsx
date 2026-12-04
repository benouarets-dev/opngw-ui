"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { CopyButton } from "./copy-button"

/** One command per package manager, as tabs with a copy button. */
export function InstallTabs({
  commands,
}: {
  commands: Record<string, string>
}) {
  const managers = Object.keys(commands)
  return (
    <Tabs
      defaultValue={managers[0]}
      className="gap-0 overflow-hidden rounded-xl border bg-muted/40 dark:bg-muted/20"
    >
      <div className="flex items-center gap-2 border-b px-2">
        <TabsList variant="line" aria-label="Package manager" className="h-10">
          {managers.map((m) => (
            <TabsTrigger key={m} value={m} className="px-2 font-mono text-xs">
              {m}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {managers.map((m) => (
        <TabsContent key={m} value={m} className="relative">
          <pre className="overflow-x-auto px-4 py-3.5 pr-12 font-mono text-sm">
            <code>{commands[m]}</code>
          </pre>
          <CopyButton
            value={commands[m]}
            label="Copy command"
            className="absolute top-2 right-2"
          />
        </TabsContent>
      ))}
    </Tabs>
  )
}
