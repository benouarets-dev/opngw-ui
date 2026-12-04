import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getBlocks, loadBlock } from "@/lib/blocks"

export const dynamicParams = false

export function generateStaticParams() {
  return getBlocks().map((block) => ({ name: block.name }))
}

export const metadata: Metadata = { robots: { index: false } }

/** A block alone, without the site's header: for the preview iframe and for screenshots. */
export default async function BlockEmbed({
  params,
}: PageProps<"/blocks/[name]/embed">) {
  const Block = await loadBlock((await params).name)
  if (!Block) notFound()
  return <Block />
}
