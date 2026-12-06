import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getBlocks, loadBlock } from "@/lib/blocks"

// Rendered on the first request and then served from OpenNext's incremental cache (README.md,
// "Deploy"): nothing is prerendered, so the worker ships no HTML. Unknown names are 404s.
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

export const metadata: Metadata = { robots: { index: false } }

/** A block alone, without the site's header: for the preview iframe and for screenshots. */
export default async function BlockEmbed({
  params,
}: PageProps<"/blocks/[name]/embed">) {
  const { name } = await params
  if (!getBlocks().some((block) => block.name === name)) notFound()
  const Block = await loadBlock(name)
  if (!Block) notFound()
  return <Block />
}
