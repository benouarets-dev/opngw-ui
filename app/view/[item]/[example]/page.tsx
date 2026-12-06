import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { listExamples, loadExample } from "@/lib/examples"
import { getItem, needsViewport } from "@/lib/registry"

// Every example of a block, rendered alone so the preview iframe has a real viewport. Rendered on
// the first request and then served from OpenNext's incremental cache (README.md, "Hosting"):
// nothing is prerendered, so the worker ships no HTML. Unknown examples are 404s.
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

export const metadata: Metadata = { robots: { index: false } }

export default async function ViewPage({
  params,
}: PageProps<"/view/[item]/[example]">) {
  const { item, example } = await params
  const found = getItem(item)
  if (!found || !needsViewport(found)) notFound()
  if (!(await listExamples(item)).includes(example)) notFound()
  const Example = await loadExample(`${item}/${example}`)
  if (!Example) notFound()
  return <Example />
}
