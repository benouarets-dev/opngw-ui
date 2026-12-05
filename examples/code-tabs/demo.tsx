import { CodeTabs } from "@/components/opngw/code-tabs"
import { DocsCodeBlock } from "@/components/opngw/docs-code-block"
import {
  docsGo,
  docsInstall,
  docsPython,
  docsTypeScript,
} from "@/examples/docs"

/**
 * Two synced groups: choose a package manager or a language once and every group with the same
 * `syncKey` follows, also after a reload and in other browser tabs.
 */
export default function CodeTabsDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <CodeTabs
        syncKey="package-manager"
        mono
        labels={{ label: "Package manager" }}
        tabs={Object.entries(docsInstall).map(([manager, command]) => ({
          value: manager,
          content: <DocsCodeBlock inTabs code={command} lang="bash" />,
        }))}
      />
      <CodeTabs
        syncKey="language"
        labels={{ label: "Language" }}
        tabs={[
          {
            value: "typescript",
            label: "TypeScript",
            content: <DocsCodeBlock inTabs code={docsTypeScript} lang="ts" />,
          },
          {
            value: "go",
            label: "Go",
            content: <DocsCodeBlock inTabs code={docsGo} lang="go" />,
          },
          {
            value: "python",
            label: "Python",
            content: <DocsCodeBlock inTabs code={docsPython} lang="python" />,
          },
        ]}
      />
      <CodeTabs
        syncKey="package-manager"
        mono
        labels={{ label: "Package manager" }}
        tabs={Object.keys(docsInstall).map((manager) => ({
          value: manager,
          content: (
            <DocsCodeBlock
              inTabs
              code={`${manager === "npm" ? "npx" : manager === "bun" ? "bunx" : `${manager} dlx`} opngw login`}
              lang="bash"
            />
          ),
        }))}
      />
    </div>
  )
}
