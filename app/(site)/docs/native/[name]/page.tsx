import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CodeBlock } from "@/components/site/code-block"
import { DocsPage } from "@/components/site/docs-page"
import { Heading } from "@/components/site/heading"
import { NativePreview } from "@/components/site/native-preview"
import { SourceBlock } from "@/components/site/source-block"
import { getNativeComponent, nativeFiles } from "@/lib/native"
import { sourceFiles } from "@/lib/sources"

// Rendered on the first request and then served from OpenNext's incremental cache (README.md,
// "Deploy"): nothing is prerendered, so the worker ships no HTML. Unknown names are 404s.
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const c = getNativeComponent((await params).name)
  return c ? { title: `${c.title} (React Native)`, description: c.description } : {}
}

/** One component of the React Native kit: live preview per platform, platform behaviour and the sources. */
export default async function NativeComponentPage({
  params,
}: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const component = getNativeComponent(name)
  if (!component) notFound()
  const available = await sourceFiles()
  const files = nativeFiles(name).map((f) => ({
    ...f,
    code: available.includes(f.path),
  }))
  const usage = `import { ${component.exports.join(", ")} } from "@/ui/kit"`
  return (
    <DocsPage
      href={`/docs/native/${name}`}
      title={component.title}
      description={component.description}
      toc={[
        { id: "platforms", title: "Platforms", depth: 2 },
        { id: "usage", title: "Usage", depth: 2 },
        ...files
          .filter((f) => f.code)
          .map((f) => ({ id: `source-${f.label.toLowerCase()}`, title: f.label, depth: 2 as const })),
      ]}
    >
      <NativePreview name={name} />
      <p className="text-sm text-muted-foreground">
        iOS and Android run this component&apos;s .ios.tsx and .android.tsx files on web
        stand-ins for SwiftUI, Liquid Glass and Jetpack Compose; Web is the react-native-web
        variant.
      </p>
      <Heading as="h2" id="platforms">
        Platforms
      </Heading>
      <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="font-medium">iOS</dt>
        <dd className="text-foreground/90">{component.ios}</dd>
        <dt className="font-medium">Android</dt>
        <dd className="text-foreground/90">{component.android}</dd>
        <dt className="font-medium">Web</dt>
        <dd className="text-foreground/90">React Native views in the console style</dd>
      </dl>
      <Heading as="h2" id="usage">
        Usage
      </Heading>
      <CodeBlock code={usage} />
      {files.map((f) =>
        f.code ? (
          <section key={f.path} className="flex flex-col gap-3">
            <Heading as="h2" id={`source-${f.label.toLowerCase()}`}>
              {f.label}
            </Heading>
            <SourceBlock path={f.path} lang={f.lang} title={f.path.replace("native/src/", "")} />
          </section>
        ) : null
      )}
    </DocsPage>
  )
}
