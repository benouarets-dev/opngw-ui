// The email builder's document model and its renderer: a pure function from the builder JSON to
// email-safe HTML (table layout, inline styles, Outlook conditional comments, a hidden preheader,
// bulletproof buttons; no external CSS or JS) and to a plain-text part. No "use client": it runs
// on the server (a Server Action that sends a campaign) as well as in the browser (the preview).

/** The horizontal alignment of a block's content. */
export type EmailAlign = "left" | "center" | "right"

/** Padding in pixels: top, right, bottom, left. */
export type EmailPadding = [number, number, number, number]

interface EmailBlockBase {
  id: string
  /** The block's padding in pixels; each type has a default. */
  padding?: EmailPadding
  /** A background colour behind the block (CSS hex colour). */
  background?: string
}

/** A heading (h1–h3). */
export interface EmailHeadingBlock extends EmailBlockBase {
  type: "heading"
  text: string
  level: 1 | 2 | 3
  align?: EmailAlign
  color?: string
}

/** Rich text: paragraphs with bold, italic, links and lists (a small HTML subset). */
export interface EmailTextBlock extends EmailBlockBase {
  type: "text"
  /** `<p>`, `<strong>`, `<em>`, `<u>`, `<a href>`, `<ul>`, `<ol>`, `<li>`, `<br>`; the rest is dropped. */
  html: string
  align?: EmailAlign
  color?: string
  /** Font size in pixels. */
  fontSize?: number
}

/** An image, optionally linked. */
export interface EmailImageBlock extends EmailBlockBase {
  type: "image"
  src: string
  /** Required for accessibility; empty marks a decorative image. */
  alt: string
  /** The width in pixels; defaults to the full width of the column. */
  width?: number
  href?: string
  align?: EmailAlign
}

/** A bulletproof button (VML in Outlook, a padded link elsewhere). */
export interface EmailButtonBlock extends EmailBlockBase {
  type: "button"
  label: string
  href: string
  align?: EmailAlign
  /** The button colour. */
  color?: string
  /** The label colour. */
  textColor?: string
  /** Corner radius in pixels. */
  radius?: number
  /** Width in pixels; defaults to one estimated from the label. */
  width?: number
  /** Stretches the button over the column. */
  fullWidth?: boolean
}

/** A horizontal rule. */
export interface EmailDividerBlock extends EmailBlockBase {
  type: "divider"
  color?: string
  /** Line thickness in pixels. */
  thickness?: number
  /** Width in percent of the column. */
  width?: number
}

/** Vertical space. */
export interface EmailSpacerBlock extends EmailBlockBase {
  type: "spacer"
  /** Height in pixels. */
  height: number
}

/** One link of a social links block. */
export interface EmailSocialLink {
  /** The visible name, e.g. "Mastodon". */
  label: string
  href: string
  /** An optional icon image URL (PNG; SVG does not show in most email clients). */
  icon?: string
}

/** A row of social links. */
export interface EmailSocialBlock extends EmailBlockBase {
  type: "social"
  links: EmailSocialLink[]
  align?: EmailAlign
  color?: string
}

/** The legally required footer: sender, postal address and the unsubscribe link. */
export interface EmailFooterBlock extends EmailBlockBase {
  type: "footer"
  /** E.g. "You receive this email because you subscribed to our newsletter." */
  text: string
  /** The sender's postal address; one line per line. */
  address: string
  unsubscribeLabel: string
  /** Defaults to `{{unsubscribe_url}}`. */
  unsubscribeUrl?: string
  /** An optional second link, e.g. the preference center. */
  preferencesLabel?: string
  preferencesUrl?: string
  align?: EmailAlign
  color?: string
}

/** Raw HTML, inserted as is (scripts and event handlers are removed). */
export interface EmailHtmlBlock extends EmailBlockBase {
  type: "html"
  html: string
}

/** The content blocks that can go anywhere, also into a column. */
export type EmailLeafBlock =
  | EmailHeadingBlock
  | EmailTextBlock
  | EmailImageBlock
  | EmailButtonBlock
  | EmailDividerBlock
  | EmailSpacerBlock
  | EmailSocialBlock
  | EmailFooterBlock
  | EmailHtmlBlock

/** Two or three columns that stack on narrow screens. */
export interface EmailColumnsBlock extends EmailBlockBase {
  type: "columns"
  /** One list of blocks per column (2 or 3). */
  columns: EmailLeafBlock[][]
  /** The columns' widths in percent; equal by default. */
  widths?: number[]
  /** The space between the columns in pixels. */
  gap?: number
  /** Vertical alignment of the columns. */
  valign?: "top" | "middle"
}

/** A group of blocks with its own background, padding and corner radius. */
export interface EmailSectionBlock extends EmailBlockBase {
  type: "section"
  children: (EmailLeafBlock | EmailColumnsBlock)[]
  /** Corner radius in pixels (not shown in Outlook for Windows). */
  radius?: number
  /** A border colour; none by default. */
  borderColor?: string
}

/** Any block of an email. */
export type EmailBlock = EmailLeafBlock | EmailColumnsBlock | EmailSectionBlock

/** The block types. */
export type EmailBlockType = EmailBlock["type"]

/** The document-wide settings of an email. */
export interface EmailSettings {
  /** The hidden preview text shown after the subject in the inbox. */
  preheader?: string
  /** The width of the content in pixels (max. 600 is safe in every client). */
  width?: number
  /** The page colour around the content. */
  background?: string
  /** The content's colour. */
  contentBackground?: string
  /** A font stack of web-safe fonts. */
  fontFamily?: string
  textColor?: string
  linkColor?: string
  /** Base font size in pixels. */
  fontSize?: number
}

/** An email as the builder edits it and the renderer renders it. */
export interface EmailDocument {
  version: 1
  settings: EmailSettings
  blocks: EmailBlock[]
}

/** A merge tag: `{{key}}` in the content, replaced per recipient when sending. */
export interface EmailMergeTag {
  key: string
  label: string
  /** A sample value for previews. */
  sample: string
}

/** The merge tags every newsletter email knows. */
export const EMAIL_MERGE_TAGS: EmailMergeTag[] = [
  { key: "first_name", label: "First name", sample: "Maya" },
  {
    key: "unsubscribe_url",
    label: "Unsubscribe URL",
    sample: "https://example.com/unsubscribe?t=demo",
  },
  {
    key: "confirm_url",
    label: "Confirm URL",
    sample: "https://example.com/confirm?t=demo",
  },
]

/** The settings used where a document leaves one out. */
export const EMAIL_DEFAULT_SETTINGS: Required<EmailSettings> = {
  preheader: "",
  width: 600,
  background: "#f4f4f5",
  contentBackground: "#ffffff",
  fontFamily: "Helvetica, Arial, sans-serif",
  textColor: "#18181b",
  linkColor: "#18181b",
  fontSize: 16,
}

/** The default padding of each block type. */
export const EMAIL_DEFAULT_PADDING: Record<EmailBlockType, EmailPadding> = {
  section: [24, 24, 24, 24],
  columns: [0, 0, 0, 0],
  heading: [12, 24, 8, 24],
  text: [8, 24, 8, 24],
  image: [8, 24, 8, 24],
  button: [12, 24, 12, 24],
  divider: [12, 24, 12, 24],
  spacer: [0, 0, 0, 0],
  social: [12, 24, 12, 24],
  footer: [24, 24, 24, 24],
  html: [8, 24, 8, 24],
}

/** Options of `renderEmail`. */
export interface RenderEmailOptions {
  /** The `<title>`, usually the subject. */
  title?: string
  /** The `lang` of the document; defaults to "en". */
  lang?: string
  /**
   * Values for the merge tags (`{ first_name: "Maya" }`), HTML-escaped on insertion. Tags without
   * a value stay as they are, so a sending service can replace them per recipient.
   */
  values?: Record<string, string>
}

/** The two parts of a rendered email. */
export interface RenderedEmail {
  html: string
  text: string
}

// ─── Helpers ────────────────────────────────────────────────────────────────────────────────

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

/** A hex colour or the fallback; nothing else reaches a style attribute. */
function color(value: string | undefined, fallback: string): string {
  return value && HEX.test(value.trim()) ? value.trim() : fallback
}

/** A finite number clamped into a range, or the fallback. */
function num(
  value: number | undefined,
  fallback: number,
  min = 0,
  max = 2000
): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.round(value)))
    : fallback
}

/** Escapes text for HTML content and attribute values. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Safe URL schemes; merge tags (`{{unsubscribe_url}}`) and relative URLs pass too. */
function safeUrl(value: string | undefined): string {
  const url = (value ?? "").trim()
  if (!url) return "#"
  if (/^\{\{\s*[\w.]+\s*\}\}$/.test(url)) return url
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return "#"
  return url
}

function attrUrl(value: string | undefined) {
  return escapeHtml(safeUrl(value))
}

/** A block's padding with its type's default. */
export function blockPadding(block: EmailBlock): EmailPadding {
  return (block.padding ?? EMAIL_DEFAULT_PADDING[block.type]).map((n) =>
    num(n, 0, 0, 200)
  ) as EmailPadding
}

function pad(block: EmailBlock): string {
  const [t, r, b, l] = (block.padding ?? EMAIL_DEFAULT_PADDING[block.type]).map(
    (n) => num(n, 0, 0, 200)
  )
  return `${t}px ${r}px ${b}px ${l}px`
}

function horizontalPadding(block: EmailBlock): number {
  const p = block.padding ?? EMAIL_DEFAULT_PADDING[block.type]
  return num(p[1], 0, 0, 200) + num(p[3], 0, 0, 200)
}

function align(value: EmailAlign | undefined, fallback: EmailAlign = "left") {
  return value === "center" || value === "right" || value === "left"
    ? value
    : fallback
}

const ROLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"'

/** Replaces `{{key}}` with escaped values; unknown tags stay. */
export function fillMergeTags(
  text: string,
  values: Record<string, string>,
  escape = true
): string {
  return text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (tag, key: string) =>
    key in values ? (escape ? escapeHtml(values[key]) : values[key]) : tag
  )
}

/** The merge tag keys a document uses, in order of first use. */
export function mergeTagsOf(doc: EmailDocument): string[] {
  const json = JSON.stringify(doc)
  const keys = new Set<string>()
  for (const m of json.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)) keys.add(m[1])
  return [...keys]
}

// ─── Rich text ──────────────────────────────────────────────────────────────────────────────

const ALLOWED = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "a",
  "ul",
  "ol",
  "li",
  "span",
])

/** Removes elements whose content must never show (scripts, styles, embeds). */
function dropDangerous(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|object|embed|noscript|template)\b[\s\S]*?<\/\1\s*>/gi,
      ""
    )
    .replace(/<(script|style|iframe|object|embed)\b[^>]*\/?>/gi, "")
}

function attribute(attrs: string, name: string): string | undefined {
  const m = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i"
  ).exec(attrs)
  if (!m) return undefined
  return (m[1] ?? m[2] ?? m[3] ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

/**
 * The rich text of a text block as email HTML: only the allowed tags, no attributes but a link's
 * `href`, and the inline styles email clients need (paragraph margins, link colour, list indent).
 */
export function sanitizeRichText(
  html: string,
  style: { color: string; linkColor: string; fontSize: number; align: string }
): string {
  const lineHeight = Math.round(style.fontSize * 1.5)
  const styles: Record<string, string> = {
    p: `margin:0 0 ${Math.round(style.fontSize * 0.75)}px 0;`,
    ul: `margin:0 0 ${Math.round(style.fontSize * 0.75)}px 0;padding:0 0 0 24px;`,
    ol: `margin:0 0 ${Math.round(style.fontSize * 0.75)}px 0;padding:0 0 0 24px;`,
    li: `margin:0 0 4px 0;`,
    a: `color:${style.linkColor};text-decoration:underline;`,
  }
  const out = dropDangerous(html).replace(
    /<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/gi,
    (_m, close: string, rawTag: string, attrs: string) => {
      const tag = rawTag.toLowerCase()
      if (!ALLOWED.has(tag)) return ""
      const name = tag === "b" ? "strong" : tag === "i" ? "em" : tag
      if (close) return name === "br" ? "" : `</${name}>`
      if (name === "br") return "<br>"
      if (name === "a") {
        const href = attribute(attrs, "href")
        return `<a href="${attrUrl(href)}" target="_blank" rel="noopener" style="${styles.a}">`
      }
      if (name === "span") return "<span>"
      return `<${name}${styles[name] ? ` style="${styles[name]}"` : ""}>`
    }
  )
  // The last paragraph or list has no bottom margin, so the block's padding decides.
  const trimmed = out.replace(
    /(<(?:p|ul|ol) style="margin:0 0 )\d+(px 0;[^"]*">)(?![\s\S]*<(?:p|ul|ol)\b)/,
    "$10$2"
  )
  return `<div style="margin:0;font-size:${style.fontSize}px;line-height:${lineHeight}px;color:${style.color};text-align:${style.align};">${trimmed}</div>`
}

/** Plain text of a piece of HTML: paragraphs, list items with dashes, links with their URL. */
export function htmlToText(html: string): string {
  return decodeEntities(
    dropDangerous(html)
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(
        /<a\b([^>]*)>([\s\S]*?)<\/a>/gi,
        (_m, attrs: string, inner: string) => {
          const href = attribute(attrs, "href") ?? ""
          const text = inner.replace(/<[^>]+>/g, "").trim()
          return href && href !== text ? `${text} (${href})` : text
        }
      )
      .replace(/<li\b[^>]*>/gi, "- ")
      .replace(/<\/(li)>/gi, "\n")
      .replace(/<\/(p|div|h[1-6]|ul|ol|tr|table)>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_m, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&")
}

/** Raw HTML without scripts, event handlers or `javascript:` URLs. */
export function cleanEmailHtml(html: string): string {
  return dropDangerous(html)
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
}

// ─── Blocks ─────────────────────────────────────────────────────────────────────────────────

interface Context {
  settings: Required<EmailSettings>
  /** The width available to the block's content box (its column), in pixels. */
  width: number
}

/** One table row around a block's content: padding, background and alignment on the cell. */
function row(block: EmailBlock, inner: string, alignValue?: string) {
  const bg = block.background ? color(block.background, "") : ""
  return `<tr><td${alignValue ? ` align="${alignValue}"` : ""} style="padding:${pad(block)};${bg ? `background-color:${bg};` : ""}">${inner}</td></tr>`
}

function headingSize(level: 1 | 2 | 3, base: number) {
  return level === 1
    ? Math.round(base * 1.75)
    : level === 2
      ? Math.round(base * 1.375)
      : Math.round(base * 1.125)
}

function renderLeaf(block: EmailLeafBlock, ctx: Context): string {
  const s = ctx.settings
  const inner = Math.max(40, ctx.width - horizontalPadding(block))
  switch (block.type) {
    case "heading": {
      const level = block.level === 2 || block.level === 3 ? block.level : 1
      const size = headingSize(level, s.fontSize)
      const a = align(block.align)
      return row(
        block,
        `<h${level} style="margin:0;font-family:${s.fontFamily};font-size:${size}px;line-height:${Math.round(size * 1.25)}px;font-weight:700;color:${color(block.color, s.textColor)};text-align:${a};">${escapeHtml(block.text)}</h${level}>`,
        a
      )
    }
    case "text": {
      const a = align(block.align)
      return row(
        block,
        sanitizeRichText(block.html, {
          color: color(block.color, s.textColor),
          linkColor: s.linkColor,
          fontSize: num(block.fontSize, s.fontSize, 10, 40),
          align: a,
        }).replace('<div style="', `<div style="font-family:${s.fontFamily};`),
        a
      )
    }
    case "image": {
      if (!block.src?.trim()) return ""
      const a = align(block.align, "center")
      const width = Math.min(inner, num(block.width, inner, 16, inner))
      const img = `<img src="${attrUrl(block.src)}" alt="${escapeHtml(block.alt ?? "")}" width="${width}" style="display:block;width:100%;max-width:${width}px;height:auto;border:0;outline:none;text-decoration:none;${a === "center" ? "margin:0 auto;" : a === "right" ? "margin:0 0 0 auto;" : ""}">`
      return row(
        block,
        block.href
          ? `<a href="${attrUrl(block.href)}" target="_blank" rel="noopener" style="display:block;">${img}</a>`
          : img,
        a
      )
    }
    case "button": {
      const a = align(block.align, "center")
      const bg = color(block.color, "#18181b")
      const fg = color(block.textColor, "#ffffff")
      const radius = num(block.radius, 6, 0, 40)
      const height = Math.round(s.fontSize * 2.75)
      const estimated = Math.round(block.label.length * s.fontSize * 0.6 + 48)
      const width = block.fullWidth
        ? inner
        : Math.min(inner, num(block.width, estimated, 60, inner))
      const href = attrUrl(block.href)
      const label = escapeHtml(block.label)
      const arc = Math.min(50, Math.round((radius / height) * 100))
      // Outlook for Windows draws the VML shape; every other client the padded link.
      const vml = `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${href}" style="height:${height}px;v-text-anchor:middle;width:${width}px;" arcsize="${arc}%" stroke="f" fillcolor="${bg}"><w:anchorlock/><center style="color:${fg};font-family:${s.fontFamily};font-size:${s.fontSize}px;font-weight:bold;">${label}</center></v:roundrect><![endif]-->`
      const link = `<!--[if !mso]><!--><a href="${href}" target="_blank" rel="noopener" style="background-color:${bg};border-radius:${radius}px;color:${fg};display:inline-block;font-family:${s.fontFamily};font-size:${s.fontSize}px;font-weight:bold;line-height:${height}px;text-align:center;text-decoration:none;width:${width}px;max-width:100%;-webkit-text-size-adjust:none;mso-hide:all;">${label}</a><!--<![endif]-->`
      return row(block, `<div>${vml}${link}</div>`, a)
    }
    case "divider": {
      const thickness = num(block.thickness, 1, 1, 12)
      const pct = num(block.width, 100, 10, 100)
      return row(
        block,
        `<table ${ROLE} width="${pct}%" align="center" style="width:${pct}%;"><tr><td style="border-top:${thickness}px solid ${color(block.color, "#e4e4e7")};font-size:0;line-height:0;height:0;">&nbsp;</td></tr></table>`,
        "center"
      )
    }
    case "spacer": {
      const h = num(block.height, 24, 4, 400)
      return `<tr><td style="height:${h}px;line-height:${h}px;font-size:0;${block.background ? `background-color:${color(block.background, "")};` : ""}">&nbsp;</td></tr>`
    }
    case "social": {
      const a = align(block.align, "center")
      const c = color(block.color, s.textColor)
      const items = (block.links ?? [])
        .map((l) => {
          const icon = l.icon
            ? `<img src="${attrUrl(l.icon)}" alt="${escapeHtml(l.label)}" width="24" height="24" style="display:block;border:0;width:24px;height:24px;">`
            : escapeHtml(l.label)
          return `<td style="padding:0 6px;"><a href="${attrUrl(l.href)}" target="_blank" rel="noopener" style="color:${c};font-family:${s.fontFamily};font-size:${Math.round(s.fontSize * 0.875)}px;text-decoration:underline;">${icon}</a></td>`
        })
        .join("")
      return row(
        block,
        `<table ${ROLE} align="${a}" style="margin:${a === "center" ? "0 auto" : "0"};"><tr>${items}</tr></table>`,
        a
      )
    }
    case "footer": {
      const a = align(block.align, "center")
      const c = color(block.color, "#71717a")
      const size = Math.round(s.fontSize * 0.75)
      const link = `color:${c};text-decoration:underline;`
      const address = escapeHtml(block.address ?? "")
        .split(/\r?\n/)
        .filter(Boolean)
        .join("<br>")
      const links = [
        `<a href="${attrUrl(block.unsubscribeUrl || "{{unsubscribe_url}}")}" target="_blank" rel="noopener" style="${link}">${escapeHtml(block.unsubscribeLabel || "Unsubscribe")}</a>`,
        block.preferencesLabel && block.preferencesUrl
          ? `<a href="${attrUrl(block.preferencesUrl)}" target="_blank" rel="noopener" style="${link}">${escapeHtml(block.preferencesLabel)}</a>`
          : "",
      ]
        .filter(Boolean)
        .join(" &middot; ")
      return row(
        block,
        `<div style="font-family:${s.fontFamily};font-size:${size}px;line-height:${Math.round(size * 1.5)}px;color:${c};text-align:${a};">${block.text ? `<p style="margin:0 0 8px 0;">${escapeHtml(block.text)}</p>` : ""}${address ? `<p style="margin:0 0 8px 0;">${address}</p>` : ""}<p style="margin:0;">${links}</p></div>`,
        a
      )
    }
    case "html":
      return row(block, cleanEmailHtml(block.html ?? ""))
  }
}

/**
 * One content block as a standalone table with the email's inline styles; the builder's canvas
 * shows content blocks with it, so the canvas and the sent email look alike.
 */
export function renderEmailBlockHtml(
  block: EmailLeafBlock,
  settings: Required<EmailSettings>,
  width: number = settings.width
): string {
  const inner = renderLeaf(block, { settings, width })
  return inner
    ? `<table ${ROLE} width="100%" style="width:100%;font-family:${settings.fontFamily};color:${settings.textColor};">${inner}</table>`
    : ""
}

function renderColumns(block: EmailColumnsBlock, ctx: Context): string {
  const columns = block.columns.slice(0, 3)
  const count = Math.max(1, columns.length)
  const gap = num(block.gap, 16, 0, 64)
  const inner = ctx.width - horizontalPadding(block)
  const available = inner - gap * (count - 1)
  const given = block.widths?.length === count ? block.widths : undefined
  const total = given?.reduce((a, b) => a + b, 0) || 100
  const widths = columns.map((_, i) =>
    Math.floor(available * ((given ? given[i] : 100 / count) / total))
  )
  const valign = block.valign === "middle" ? "middle" : "top"
  // Hybrid ("spongy") columns: inline-block divs that wrap below each other on narrow screens
  // without a media query, inside an Outlook-only table that keeps them side by side there.
  let html = `<!--[if mso]><table ${ROLE} width="${inner}"><tr><![endif]-->`
  columns.forEach((children, i) => {
    const w = widths[i]
    const right = i < count - 1 ? gap : 0
    html += `<!--[if mso]><td width="${w + right}" valign="${valign}" style="padding-right:${right}px;"><![endif]-->`
    html += `<div class="eb-col" style="display:inline-block;width:100%;max-width:${w}px;vertical-align:${valign};text-align:left;font-size:${ctx.settings.fontSize}px;${i < count - 1 ? `margin-right:${right > 0 ? Math.max(0, right - 4) : 0}px;` : ""}">`
    html += `<table ${ROLE} width="100%">${children.map((c) => renderLeaf(c, { ...ctx, width: w })).join("")}</table>`
    html += `</div>`
    html += `<!--[if mso]></td><![endif]-->`
  })
  html += `<!--[if mso]></tr></table><![endif]-->`
  const bg = block.background ? color(block.background, "") : ""
  // font-size:0 removes the whitespace gap between the inline-block columns.
  return `<tr><td style="padding:${pad(block)};font-size:0;text-align:left;${bg ? `background-color:${bg};` : ""}">${html}</td></tr>`
}

function renderSection(block: EmailSectionBlock, ctx: Context): string {
  const inner = ctx.width - horizontalPadding(block)
  const bg = color(block.background, "")
  const radius = num(block.radius, 0, 0, 40)
  const border = block.borderColor
    ? `border:1px solid ${color(block.borderColor, "#e4e4e7")};`
    : ""
  const children = block.children
    .map((c) =>
      c.type === "columns"
        ? renderColumns(c, { ...ctx, width: inner })
        : renderLeaf(c, { ...ctx, width: inner })
    )
    .join("")
  return `<tr><td style="padding:${pad(block)};"><table ${ROLE} width="100%" style="${bg ? `background-color:${bg};` : ""}${radius ? `border-radius:${radius}px;` : ""}${border}border-collapse:separate;"${bg ? ` bgcolor="${bg}"` : ""}>${children || '<tr><td style="font-size:0;line-height:0;">&nbsp;</td></tr>'}</table></td></tr>`
}

function renderBlock(block: EmailBlock, ctx: Context): string {
  if (block.type === "section") return renderSection(block, ctx)
  if (block.type === "columns") return renderColumns(block, ctx)
  return renderLeaf(block, ctx)
}

// ─── Plain text ─────────────────────────────────────────────────────────────────────────────

function leafText(block: EmailLeafBlock): string {
  switch (block.type) {
    case "heading":
      return block.level === 1
        ? `${block.text}\n${"=".repeat(Math.min(60, block.text.length))}`
        : block.text
    case "text":
      return htmlToText(block.html)
    case "image":
      return block.alt ? `[${block.alt}]` : ""
    case "button":
      return `${block.label}: ${safeUrl(block.href)}`
    case "divider":
      return "----------"
    case "spacer":
      return ""
    case "social":
      return block.links.map((l) => `${l.label}: ${safeUrl(l.href)}`).join("\n")
    case "footer":
      return [
        block.text,
        block.address,
        `${block.unsubscribeLabel || "Unsubscribe"}: ${safeUrl(block.unsubscribeUrl || "{{unsubscribe_url}}")}`,
        block.preferencesLabel && block.preferencesUrl
          ? `${block.preferencesLabel}: ${safeUrl(block.preferencesUrl)}`
          : "",
      ]
        .filter(Boolean)
        .join("\n")
    case "html":
      return htmlToText(block.html)
  }
}

function blockText(block: EmailBlock): string {
  if (block.type === "section")
    return block.children.map(blockText).filter(Boolean).join("\n\n")
  if (block.type === "columns")
    return block.columns.flat().map(leafText).filter(Boolean).join("\n\n")
  return leafText(block)
}

/** The plain-text part of an email (the `text/plain` alternative). */
export function renderEmailText(
  doc: EmailDocument,
  options: RenderEmailOptions = {}
): string {
  const text = doc.blocks
    .map(blockText)
    .filter(Boolean)
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
  return options.values ? fillMergeTags(text, options.values, false) : text
}

// ─── Document ───────────────────────────────────────────────────────────────────────────────

/** The settings of a document with the defaults filled in. */
export function emailSettings(doc: EmailDocument): Required<EmailSettings> {
  const s = { ...EMAIL_DEFAULT_SETTINGS, ...doc.settings }
  return {
    ...s,
    width: num(s.width, 600, 320, 640),
    background: color(s.background, EMAIL_DEFAULT_SETTINGS.background),
    contentBackground: color(
      s.contentBackground,
      EMAIL_DEFAULT_SETTINGS.contentBackground
    ),
    textColor: color(s.textColor, EMAIL_DEFAULT_SETTINGS.textColor),
    linkColor: color(s.linkColor, EMAIL_DEFAULT_SETTINGS.linkColor),
    fontSize: num(s.fontSize, 16, 12, 22),
    // Only characters of font names reach the style attribute.
    fontFamily:
      (s.fontFamily ?? "").replace(/[^\w ,'-]/g, "").trim() ||
      EMAIL_DEFAULT_SETTINGS.fontFamily,
  }
}

/** The email's HTML part: a complete document with a table layout and inline styles. */
export function renderEmailHtml(
  doc: EmailDocument,
  options: RenderEmailOptions = {}
): string {
  const s = emailSettings(doc)
  const lang = escapeHtml(options.lang ?? "en")
  const ctx: Context = { settings: s, width: s.width }
  const body = doc.blocks.map((b) => renderBlock(b, ctx)).join("")
  // The preheader is padded with zero-width joiners so clients do not pull body text into the
  // inbox preview after it.
  const preheader = s.preheader
    ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;color:transparent;">${escapeHtml(s.preheader)}${"&#8204;&nbsp;".repeat(60)}</div>`
    : ""
  const html = `<!DOCTYPE html>
<html lang="${lang}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(options.title ?? "")}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<!--[if mso]><style>table,td,div,h1,h2,h3,p,a{font-family:Arial,sans-serif;}</style><![endif]-->
<style>
body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
table,td{mso-table-lspace:0pt;mso-table-rspace:0pt;border-collapse:collapse;}
img{-ms-interpolation-mode:bicubic;}
a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important;}
@media (max-width:${s.width + 20}px){.eb-col{max-width:100%!important;margin-right:0!important;}}
</style>
</head>
<body style="margin:0;padding:0;word-spacing:normal;background-color:${s.background};">
${preheader}<div role="article" aria-roledescription="email" lang="${lang}" style="text-size-adjust:100%;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;background-color:${s.background};">
<table ${ROLE} width="100%" style="background-color:${s.background};" bgcolor="${s.background}"><tr><td align="center" style="padding:24px 8px;">
<!--[if mso]><table ${ROLE} align="center" width="${s.width}"><tr><td><![endif]-->
<table ${ROLE} align="center" width="100%" style="max-width:${s.width}px;width:100%;margin:0 auto;background-color:${s.contentBackground};font-family:${s.fontFamily};font-size:${s.fontSize}px;color:${s.textColor};" bgcolor="${s.contentBackground}">
${body}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</div>
</body>
</html>`
  return options.values ? fillMergeTags(html, options.values) : html
}

/** Renders an email to its HTML and plain-text parts. */
export function renderEmail(
  doc: EmailDocument,
  options: RenderEmailOptions = {}
): RenderedEmail {
  return {
    html: renderEmailHtml(doc, options),
    text: renderEmailText(doc, options),
  }
}

/** The sample values of merge tags, for previews: `{ first_name: "Maya", … }`. */
export function sampleValues(tags: EmailMergeTag[] = EMAIL_MERGE_TAGS) {
  return Object.fromEntries(tags.map((t) => [t.key, t.sample]))
}
