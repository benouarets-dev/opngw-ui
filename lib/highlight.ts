// Syntax highlighting on the server with Shiki: both themes are emitted as CSS variables and
// globals.css picks the one that matches the site theme, so the HTML is static. Shiki's core with
// the JavaScript regex engine and only these grammars, so the worker does not bundle every
// grammar and the Oniguruma WebAssembly of the full `shiki` bundle.
import { createHighlighterCore, type HighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

const GRAMMARS = {
  tsx: () => import("shiki/langs/tsx.mjs"),
  ts: () => import("shiki/langs/typescript.mjs"),
  bash: () => import("shiki/langs/shellscript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
  dockerfile: () => import("shiki/langs/dockerfile.mjs"),
}
const LANGS = Object.keys(GRAMMARS) as Lang[]
type Lang = keyof typeof GRAMMARS

let highlighter: Promise<HighlighterCore> | undefined

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [
      import("shiki/themes/github-light.mjs"),
      import("shiki/themes/github-dark.mjs"),
    ],
    langs: Object.values(GRAMMARS).map((load) => load()),
    engine: createJavaScriptRegexEngine(),
  })
  return highlighter
}

const ALIASES: Record<string, Lang> = {
  sh: "bash",
  shell: "bash",
  typescript: "ts",
  jsx: "tsx",
  js: "ts",
  yml: "yaml",
}

export async function highlight(code: string, lang = "tsx"): Promise<string> {
  const known = (LANGS as readonly string[]).includes(lang)
    ? (lang as Lang)
    : ALIASES[lang]
  const shiki = await getHighlighter()
  return shiki.codeToHtml(code.replace(/\n$/, ""), {
    lang: known ?? "text",
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  })
}
