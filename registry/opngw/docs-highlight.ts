// Syntax highlighting for docs code blocks with Shiki, usable on the server and in the browser.
//
// - Server components (recommended): `const html = await highlightCode(code, { lang })` and pass
//   the HTML to <DocsCodeBlock html={html} />. Nothing of Shiki reaches the browser.
// - Client components: give <DocsCodeBlock code={…} lang="…" /> the source; it highlights with the
//   same function on first render (React `use` inside Suspense, plain text until then).
//
// Both themes are emitted as CSS variables (`--shiki-light`, `--shiki-dark`) and the code block
// picks one by the `dark` class, so one render serves both themes. Shiki itself and every grammar
// load on demand.
import type { HighlighterCore, ShikiTransformer } from "shiki/core"

/** A line list: line numbers and inclusive ranges, e.g. `[1, [3, 5]]` or the string `"1,3-5"`. */
export type LineSelection = string | (number | [number, number])[]

/** What to mark on top of the syntax colors. */
export interface HighlightOptions {
  /** A language of DOCS_LANGUAGES or an alias (`sh`, `ts`, `yml`, …); anything else is plain text. */
  lang?: string
  /** Lines to highlight. */
  highlight?: LineSelection
  /** Lines shown as added (green, `+`). */
  added?: LineSelection
  /** Lines shown as removed (red, `-`, left out when copying). */
  removed?: LineSelection
  /**
   * Read `[!code highlight]`, `[!code ++]` and `[!code --]` comments at line ends (as in
   * Shiki's notation transformers) and remove them from the code. On by default.
   */
  notation?: boolean
}

/** The grammars that load on demand; add the ones your docs need. */
export const DOCS_LANGUAGES = {
  bash: () => import("shiki/langs/shellscript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  dockerfile: () => import("shiki/langs/dockerfile.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  toml: () => import("shiki/langs/toml.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
}

const ALIASES: Record<string, keyof typeof DOCS_LANGUAGES> = {
  js: "javascript",
  md: "markdown",
  py: "python",
  rs: "rust",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash",
}

/** The grammar of a language name or alias, or `undefined` for plain text. */
export function resolveLanguage(
  lang: string | undefined
): keyof typeof DOCS_LANGUAGES | undefined {
  if (!lang) return undefined
  const name = lang.toLowerCase()
  return name in DOCS_LANGUAGES
    ? (name as keyof typeof DOCS_LANGUAGES)
    : ALIASES[name]
}

/** The line numbers (1-based) of a selection. */
export function parseLines(selection: LineSelection | undefined): Set<number> {
  const lines = new Set<number>()
  if (!selection) return lines
  const parts =
    typeof selection === "string"
      ? selection
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p): number | [number, number] => {
            const [from, to] = p.split("-").map(Number)
            return to ? [from, to] : from
          })
      : selection
  for (const part of parts) {
    const [from, to] = Array.isArray(part) ? part : [part, part]
    for (let n = from; n <= to; n++) if (Number.isFinite(n)) lines.add(n)
  }
  return lines
}

const NOTATION =
  /\s*(?:\/\/|#|--|<!--|\/\*)\s*\[!code (highlight|hl|\+\+|--)\]\s*(?:-->|\*\/)?\s*$/

/** The marks of one line: highlighted, added or removed. */
export interface LineMarks {
  highlighted: boolean
  diff?: "add" | "remove"
}

/**
 * The code without notation comments and the marks of every line (1-based), merged from the
 * options and the notation. Shared by the highlighted and the plain rendering.
 */
export function prepareCode(
  code: string,
  options: HighlightOptions = {}
): { code: string; marks: Map<number, LineMarks> } {
  const source = code.endsWith("\n") ? code.slice(0, -1) : code
  const highlight = parseLines(options.highlight)
  const added = parseLines(options.added)
  const removed = parseLines(options.removed)
  const lines = source.split("\n").map((line, i) => {
    if (options.notation === false) return line
    const match = NOTATION.exec(line)
    if (!match) return line
    const n = i + 1
    if (match[1] === "++") added.add(n)
    else if (match[1] === "--") removed.add(n)
    else highlight.add(n)
    return line.slice(0, match.index)
  })
  const marks = new Map<number, LineMarks>()
  lines.forEach((_, i) => {
    const n = i + 1
    const diff = added.has(n) ? "add" : removed.has(n) ? "remove" : undefined
    if (highlight.has(n) || diff)
      marks.set(n, { highlighted: highlight.has(n), diff })
  })
  return { code: lines.join("\n"), marks }
}

/** The data attributes of a marked line, as the code block styles them. */
export function lineAttributes(
  n: number,
  mark: LineMarks | undefined
): Record<string, string> {
  const attributes: Record<string, string> = { "data-line": String(n) }
  if (mark?.highlighted) attributes["data-highlighted"] = ""
  if (mark?.diff) {
    attributes["data-diff"] = mark.diff
    attributes["data-mark"] = mark.diff === "add" ? "+" : "-"
  }
  return attributes
}

let highlighter: Promise<HighlighterCore> | undefined

async function getHighlighter() {
  highlighter ??= Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
  ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
    createHighlighterCore({
      themes: [
        import("shiki/themes/github-light.mjs"),
        import("shiki/themes/github-dark.mjs"),
      ],
      langs: [],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
  )
  highlighter.catch(() => (highlighter = undefined))
  return highlighter
}

/**
 * Highlights code to an HTML string (`<pre class="shiki"><code><span class="line" …>`) with both
 * themes as CSS variables and `data-line`, `data-highlighted`, `data-diff` and `data-mark` on the
 * lines. Unknown languages come back as escaped plain lines with the same marks.
 */
export async function highlightCode(
  code: string,
  options: HighlightOptions = {}
): Promise<string> {
  const { code: source, marks } = prepareCode(code, options)
  const lang = resolveLanguage(options.lang)
  if (!lang) return plainHtml(source, marks)
  const shiki = await getHighlighter()
  if (!shiki.getLoadedLanguages().includes(lang)) {
    await shiki.loadLanguage(DOCS_LANGUAGES[lang])
  }
  const transformer: ShikiTransformer = {
    line(node, line) {
      Object.assign(node.properties, lineAttributes(line, marks.get(line)))
    },
  }
  return shiki.codeToHtml(source, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
    transformers: [transformer],
  })
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function plainHtml(source: string, marks: Map<number, LineMarks>) {
  const lines = source.split("\n").map((line, i) => {
    const attributes = Object.entries(lineAttributes(i + 1, marks.get(i + 1)))
      .map(([k, v]) => (v ? ` ${k}="${escapeHtml(v)}"` : ` ${k}`))
      .join("")
    return `<span class="line"${attributes}>${escapeHtml(line)}</span>`
  })
  return `<pre class="shiki"><code>${lines.join("\n")}</code></pre>`
}
