// Syntax highlighting at build time with Shiki: both themes are emitted as CSS variables and
// globals.css picks the one that matches the site theme, so the HTML is static.
import { createHighlighter, type Highlighter } from "shiki"

const LANGS = [
  "tsx",
  "ts",
  "bash",
  "json",
  "css",
  "yaml",
  "dockerfile",
] as const
type Lang = (typeof LANGS)[number]

let highlighter: Promise<Highlighter> | undefined

function getHighlighter() {
  highlighter ??= createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: [...LANGS],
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
