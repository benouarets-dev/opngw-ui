// Example content and mock callbacks for the block editor examples and the notes block.
import type { JSONContent } from "@tiptap/core"

import type {
  BlockEditorLinkPreview,
  BlockEditorMentionItem,
  BlockEditorPage,
} from "@/components/opngw/block-editor"

type Inline = string | JSONContent

const inline = (parts: Inline[]): JSONContent[] =>
  parts.map((part) =>
    typeof part === "string" ? { type: "text", text: part } : part
  )

export const text = (...parts: Inline[]): JSONContent => ({
  type: "paragraph",
  content: parts.length ? inline(parts) : undefined,
})
export const heading = (level: 1 | 2 | 3, value: string): JSONContent => ({
  type: "heading",
  attrs: { level },
  content: [{ type: "text", text: value }],
})
export const bold = (value: string): JSONContent => ({
  type: "text",
  text: value,
  marks: [{ type: "bold" }],
})
export const code = (value: string): JSONContent => ({
  type: "text",
  text: value,
  marks: [{ type: "code" }],
})
export const link = (value: string, href: string): JSONContent => ({
  type: "text",
  text: value,
  marks: [{ type: "link", attrs: { href } }],
})
export const mention = (
  id: string,
  label: string,
  icon: string
): JSONContent => ({ type: "mention", attrs: { id, label, icon } })
const todo = (checked: boolean, value: string): JSONContent => ({
  type: "taskItem",
  attrs: { checked },
  content: [text(value)],
})
export const todos = (...items: [boolean, string][]): JSONContent => ({
  type: "taskList",
  content: items.map(([checked, value]) => todo(checked, value)),
})
export const bullets = (...items: string[]): JSONContent => ({
  type: "bulletList",
  content: items.map((value) => ({ type: "listItem", content: [text(value)] })),
})
export const toggle = (summary: string, ...content: JSONContent[]) => ({
  type: "details",
  content: [
    { type: "detailsSummary", content: [{ type: "text", text: summary }] },
    { type: "detailsContent", content },
  ],
})
export const callout = (
  emoji: string,
  color: string,
  ...content: JSONContent[]
) => ({ type: "callout", attrs: { emoji, color }, content })
const cell = (type: string, value: string): JSONContent => ({
  type,
  content: [text(value)],
})
export const table = (header: string[], ...rows: string[][]): JSONContent => ({
  type: "table",
  content: [
    {
      type: "tableRow",
      content: header.map((value) => cell("tableHeader", value)),
    },
    ...rows.map((row) => ({
      type: "tableRow",
      content: row.map((value) => cell("tableCell", value)),
    })),
  ],
})
export const columns = (...cols: JSONContent[][]): JSONContent => ({
  type: "columns",
  content: cols.map((content) => ({ type: "column", content })),
})

export const LAUNCH_PAGE_META: BlockEditorPage = {
  title: "Launch plan: Edge Functions GA",
  icon: "🚀",
  cover: "gradient:dusk",
}

/** A realistic launch plan page with every kind of block. */
export const LAUNCH_PAGE: JSONContent = {
  type: "doc",
  content: [
    callout(
      "💡",
      "yellow",
      text(
        "Owner: ",
        mention("p-platform", "Platform team", "🛠️"),
        ". The launch is on ",
        bold("Tuesday, 14 January"),
        " at 16:00 CET. Questions go to #launch-edge."
      )
    ),
    heading(1, "Goals"),
    text(
      "Move Edge Functions from beta to ",
      bold("general availability"),
      " with a public SLA, usage-based pricing and the new ",
      code("opngw functions"),
      " CLI. See the ",
      link("pricing proposal", "https://opngw.com/pricing"),
      " for the numbers."
    ),
    bullets(
      "99.95 % monthly uptime per region",
      "Cold starts under 50 ms at p95",
      "Self-serve upgrades from the console"
    ),
    heading(2, "Launch checklist"),
    todos(
      [true, "Freeze the API surface and publish the changelog"],
      [true, "Load test 20k requests per second in eu-central"],
      [false, "Update the docs and the quickstart video"],
      [false, "Brief support on the new limits"],
      [false, "Flip the feature flag for all organizations"]
    ),
    heading(2, "Rollout"),
    columns(
      [
        heading(3, "Week 1"),
        text("Internal dogfooding on the console and the docs site."),
      ],
      [
        heading(3, "Week 2"),
        text("Ten design partners, daily check-ins, error budget review."),
      ],
      [
        heading(3, "Week 3"),
        text("Public launch, blog post, newsletter and the community call."),
      ]
    ),
    heading(2, "Pricing"),
    table(
      ["Plan", "Included requests", "Then"],
      ["Hobby", "100k / month", "Paused"],
      ["Pro", "10M / month", "€0.30 per million"],
      ["Enterprise", "Custom", "Committed use"]
    ),
    heading(2, "Deploy"),
    text("Every region deploys from the same manifest:"),
    {
      type: "codeBlock",
      attrs: { language: "typescript" },
      content: [
        {
          type: "text",
          text: 'import { defineFunction } from "@opngw/functions"\n\nexport default defineFunction({\n  regions: ["eu-central", "us-east"],\n  memory: 256,\n  async fetch(request) {\n    return Response.json({ ok: true, region: request.region })\n  },\n})',
        },
      ],
    },
    heading(2, "Open questions"),
    toggle(
      "Do we keep the free tier for background jobs?",
      text(
        "Finance prefers a hard cap, product prefers a soft limit with an email. Decision in the pricing review on Friday."
      )
    ),
    toggle(
      "Which regions launch first?",
      bullets("eu-central and us-east on day one", "ap-south two weeks later")
    ),
    { type: "horizontalRule" },
    {
      type: "bookmark",
      attrs: {
        url: "https://developers.opngw.com/functions",
        title: "Edge Functions · opngw developers",
        description:
          "Deploy TypeScript functions to every region with one manifest, bindings and zero config.",
      },
    },
    text(),
  ],
}

/** Pages for `@` mentions. */
export const PAGES: BlockEditorMentionItem[] = [
  { id: "p-platform", title: "Platform team", icon: "🛠️" },
  { id: "p-roadmap", title: "Roadmap 2026", icon: "🗺️" },
  { id: "p-pricing", title: "Pricing review", icon: "💰" },
  { id: "p-oncall", title: "On-call handbook", icon: "📟" },
  { id: "p-design", title: "Design system", icon: "🎨" },
  { id: "p-retro", title: "Q4 retrospective", icon: "🔁" },
]

/** A fake page search with a short delay. */
export async function searchPages(
  query: string
): Promise<BlockEditorMentionItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 150))
  const q = query.toLowerCase()
  return PAGES.filter((page) => page.title.toLowerCase().includes(q)).slice(
    0,
    6
  )
}

/** A fake link preview: the host as title. */
export async function previewLink(
  url: string
): Promise<BlockEditorLinkPreview> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  const host = new URL(url).host.replace(/^www\./, "")
  return {
    title: host.charAt(0).toUpperCase() + host.slice(1),
    description: `A page on ${host}.`,
  }
}

/** A fake upload: a local object URL. */
export async function uploadImage(file: File): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return URL.createObjectURL(file)
}
