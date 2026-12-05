import { CodeTabs } from "@/components/opngw/code-tabs"
import { DocsCodeBlock } from "@/components/opngw/docs-code-block"

/**
 * One group without `syncKey`: the same configuration as YAML, TOML and JSON, with titles on
 * the blocks and a German tab-list label.
 */
export default function CodeTabsConfigFormats() {
  return (
    <CodeTabs
      labels={{ label: "Format" }}
      className="w-full max-w-2xl"
      tabs={[
        {
          value: "yaml",
          label: "YAML",
          content: (
            <DocsCodeBlock
              inTabs
              title="opngw.yaml"
              lang="yaml"
              code={`name: bakery\nport: 8080\nhealth:\n  path: /healthz`}
            />
          ),
        },
        {
          value: "toml",
          label: "TOML",
          content: (
            <DocsCodeBlock
              inTabs
              title="opngw.toml"
              lang="toml"
              code={`name = "bakery"\nport = 8080\n\n[health]\npath = "/healthz"`}
            />
          ),
        },
        {
          value: "json",
          label: "JSON",
          content: (
            <DocsCodeBlock
              inTabs
              title="opngw.json"
              lang="json"
              code={`{\n  "name": "bakery",\n  "port": 8080,\n  "health": { "path": "/healthz" }\n}`}
            />
          ),
        },
      ]}
    />
  )
}
