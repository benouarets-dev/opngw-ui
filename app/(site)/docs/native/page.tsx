import type { Metadata } from "next"
import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { DocsPage } from "@/components/site/docs-page"
import { Heading } from "@/components/site/heading"
import { NativePreview } from "@/components/site/native-preview"
import { NATIVE_COMPONENTS } from "@/lib/native"

export const metadata: Metadata = {
  title: "React Native",
  description:
    "The opngw components for React Native apps: Liquid Glass on iOS, Material 3 Expressive on Android.",
}

const SETUP = `npx expo install @expo/ui expo-glass-effect expo-symbols \\
  react-native-reanimated react-native-worklets

# Copy the kit into the app (never edit the copy; change it in opngw-ui and copy again)
cp -R ../opngw-ui/native/src src/ui/kit`

const USAGE = `import { Button, ListRow, ListSection, StatusBadge } from "@/ui/kit"

export function Project() {
  return (
    <ListSection title="Project">
      <ListRow title="Domain" value="app.opngw.com" chevron onPress={openDomain} />
      <ListRow title="Status" value={<StatusBadge tone="success" />} />
    </ListSection>
  )
}`

/** The overview of the React Native kit: what it is, how to add it, the whole gallery. */
export default function NativePage() {
  return (
    <DocsPage
      href="/docs/native"
      title="React Native"
      description="The opngw components for React Native apps (Expo SDK 58). Each one renders natively per platform: Liquid Glass on iOS, Material 3 Expressive on Android, plain React Native views on the web."
      toc={[
        { id: "gallery", title: "Gallery", depth: 2 },
        { id: "setup", title: "Setup", depth: 2 },
        { id: "usage", title: "Usage", depth: 2 },
        { id: "components", title: "Components", depth: 2 },
      ]}
    >
      <p className="leading-7 text-foreground/90">
        The kit is not part of the shadcn registry: it lives in{" "}
        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
          native/
        </code>{" "}
        of this repository and is copied into apps such as opngw-app. Every
        component has one props type and three variants:{" "}
        <code className="font-mono text-[0.85em]">.ios.tsx</code>,{" "}
        <code className="font-mono text-[0.85em]">.android.tsx</code> and{" "}
        <code className="font-mono text-[0.85em]">.tsx</code> for the web; Metro
        picks the right one.
      </p>
      <Heading as="h2" id="gallery">
        Gallery
      </Heading>
      <p className="leading-7 text-foreground/90">
        Every component of the kit on one screen, live in the browser. iOS and
        Android run the real <code className="font-mono text-[0.85em]">.ios.tsx</code>{" "}
        and <code className="font-mono text-[0.85em]">.android.tsx</code> files on
        web stand-ins that approximate Liquid Glass and Material 3 Expressive; Web
        is the react-native-web variant. On a phone the same screen uses the
        system controls.
      </p>
      <NativePreview name="gallery" />
      <Heading as="h2" id="setup">
        Setup
      </Heading>
      <CodeBlock code={SETUP} lang="bash" />
      <Heading as="h2" id="usage">
        Usage
      </Heading>
      <CodeBlock code={USAGE} />
      <Heading as="h2" id="components">
        Components
      </Heading>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left">
            <tr>
              <th className="px-3 py-2 font-medium">Component</th>
              <th className="px-3 py-2 font-medium">iOS</th>
              <th className="px-3 py-2 font-medium">Android</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {NATIVE_COMPONENTS.map((c) => (
              <tr key={c.name} className="align-top">
                <td className="px-3 py-2">
                  <Link
                    href={`/docs/native/${c.name}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {c.title}
                  </Link>
                </td>
                <td className="px-3 py-2 text-muted-foreground">{c.ios}</td>
                <td className="px-3 py-2 text-muted-foreground">{c.android}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DocsPage>
  )
}
