// The source files the docs pages show in their code tabs. They are served once each as plain
// text under /src/<path>.txt (public/src, written by scripts/site-data.mjs) and highlighted in the
// browser when a code tab opens, so the highlighted source is not baked into the HTML and the RSC
// payloads of every page.
import { siteData } from "./site-data"

/** Every file a code tab may load: registry files, examples, blocks and the native kit. */
export async function sourceFiles(): Promise<string[]> {
  return siteData.sources
}
