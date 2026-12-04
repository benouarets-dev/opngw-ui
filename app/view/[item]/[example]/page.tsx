import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { listExamples, loadExample } from "@/lib/examples"
import { getItems, needsViewport } from "@/lib/registry"

export const dynamicParams = false

/** Every example of a block, rendered alone so the preview iframe has a real viewport. */
export async function generateStaticParams() {
  const blocks = getItems().filter(needsViewport)
  const params = await Promise.all(
    blocks.map(async (item) =>
      (await listExamples(item.name)).map((example) => ({
        item: item.name,
        example,
      }))
    )
  )
  return params.flat()
}

export const metadata: Metadata = { robots: { index: false } }

export default async function ViewPage({
  params,
}: PageProps<"/view/[item]/[example]">) {
  const { item, example } = await params
  const Example = await loadExample(`${item}/${example}`)
  if (!Example) notFound()
  return <Example />
}
