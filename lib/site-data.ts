// What the pages know about the repository's files, read by scripts/site-data.mjs before every
// build and dev start (lib/generated/site-data.json, not committed): the site renders on demand
// in workerd, where the files do not exist. The JSON is bundled into the worker once.
import json from "./generated/site-data.json"
import type { ComponentDoc } from "./props"
import type { TocEntry } from "./toc"

export interface SiteData {
  /** Every file a code tab may load, served as /src/<path>.txt (public/src). */
  sources: string[]
  /** The example names of every item with examples, `demo` first. */
  examples: Record<string, string[]>
  /** The JSDoc of the default export of examples and blocks, by file. */
  descriptions: Record<string, string>
  /** The props of the exported components of every registry file. */
  docs: Record<string, ComponentDoc[]>
  /** The exported component names of every registry file. */
  exports: Record<string, string[]>
  /** The headings of every MDX body in content/, by file. */
  toc: Record<string, TocEntry[]>
}

export const siteData = json as unknown as SiteData
