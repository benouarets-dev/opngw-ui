"use client"

import {
  SectionHero,
  type SectionHeroProps,
} from "@/components/opngw/section-hero"
import { sample } from "@/examples/sections"

/**
 * The hero section with custom `children` below the calls to action: here an install command.
 */
export default function SectionHeroExtra() {
  return (
    <SectionHero {...sample<SectionHeroProps>("hero", "centered")}>
      <pre className="max-w-full overflow-x-auto rounded-lg border bg-muted px-4 py-2 text-left font-mono text-sm">
        <code>curl -fsSL https://relay.example/install.sh | sh</code>
      </pre>
    </SectionHero>
  )
}
