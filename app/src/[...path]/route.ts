import { sourceFiles } from "@/lib/sources"
import { readSource } from "@/lib/registry"

// One plain-text copy of each source file a code tab shows (components/site/source-block),
// written to out/src/<path>.txt by the static export.
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  return (await sourceFiles()).map((file) => ({
    path: `${file}.txt`.split("/"),
  }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const file = (await params).path.join("/").replace(/\.txt$/, "")
  if (!(await sourceFiles()).includes(file))
    return new Response("Not found", { status: 404 })
  return new Response(await readSource(file), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
