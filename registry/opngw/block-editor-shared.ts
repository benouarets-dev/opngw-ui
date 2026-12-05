// Shared pieces of the block editor: texts, colours, emoji, covers, the context the node views
// read and a tiny external store for menus driven by ProseMirror plugins.
import * as React from "react"

/** The block kinds of the slash menu and of "Turn into". */
export type BlockKind =
  | "text"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "numberedList"
  | "todoList"
  | "toggle"
  | "quote"
  | "callout"
  | "divider"
  | "codeBlock"
  | "table"
  | "image"
  | "bookmark"
  | "columns2"
  | "columns3"
  | "mention"

/** The colours of text, highlights, blocks and callouts. */
export type BlockColor =
  | "gray"
  | "brown"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "red"

export const BLOCK_COLORS: BlockColor[] = [
  "gray",
  "brown",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "pink",
  "red",
]

/**
 * The colour variables (`--bk-<colour>` for text, `--bk-<colour>-bg` for backgrounds) in light
 * and dark mode. Colour marks store `var(--bk-red)`, so one document reads well in both themes.
 */
export const COLOR_VARS_CLASS =
  "[--bk-gray:#787774] [--bk-gray-bg:#f1f1ef] dark:[--bk-gray:#9b9b9b] dark:[--bk-gray-bg:#2f2f2f] " +
  "[--bk-brown:#9f6b53] [--bk-brown-bg:#f4eeee] dark:[--bk-brown:#ba856f] dark:[--bk-brown-bg:#4a3228] " +
  "[--bk-orange:#d9730d] [--bk-orange-bg:#fbecdd] dark:[--bk-orange:#c77d48] dark:[--bk-orange-bg:#5c3b23] " +
  "[--bk-yellow:#cb912f] [--bk-yellow-bg:#fbf3db] dark:[--bk-yellow:#ca9849] dark:[--bk-yellow-bg:#564328] " +
  "[--bk-green:#448361] [--bk-green-bg:#edf3ec] dark:[--bk-green:#529e72] dark:[--bk-green-bg:#243d30] " +
  "[--bk-blue:#337ea9] [--bk-blue-bg:#e7f3f8] dark:[--bk-blue:#5e87c9] dark:[--bk-blue-bg:#143a4e] " +
  "[--bk-purple:#9065b0] [--bk-purple-bg:#f6f3f9] dark:[--bk-purple:#9d68d3] dark:[--bk-purple-bg:#3c2d49] " +
  "[--bk-pink:#c14c8a] [--bk-pink-bg:#f9f2f5] dark:[--bk-pink:#d15796] dark:[--bk-pink-bg:#4e2c3c] " +
  "[--bk-red:#d44c47] [--bk-red-bg:#fdebec] dark:[--bk-red:#df5452] dark:[--bk-red-bg:#522e2a]"

/** A block colour value: `"red"` colours the text, `"red-bg"` the background. */
export type BlockColorValue = BlockColor | `${BlockColor}-bg`

/** The CSS of a block colour value, or nothing for an unknown value. */
export function colorStyle(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined
  const [name, bg] = value.split("-")
  if (!BLOCK_COLORS.includes(name as BlockColor)) return undefined
  return bg === "bg"
    ? `background-color: var(--bk-${name}-bg)`
    : `color: var(--bk-${name})`
}

/** Title and hint of a block kind in the slash menu. */
export interface BlockKindLabel {
  title: string
  description: string
}

/** Every visible text of the block editor. */
export interface BlockEditorLabels {
  /** The editor's accessible name. */
  editor: string
  placeholder: string
  headingPlaceholder: string
  togglePlaceholder: string
  untitled: string
  addIcon: string
  removeIcon: string
  changeIcon: string
  searchEmoji: string
  noEmoji: string
  addCover: string
  changeCover: string
  removeCover: string
  coverGallery: string
  coverUpload: string
  coverLink: string
  coverLinkPlaceholder: string
  apply: string
  pageOptions: string
  fullWidth: string
  tableOfContents: string
  slashMenu: string
  noResults: string
  groupBasic: string
  groupMedia: string
  groupAdvanced: string
  blocks: Record<BlockKind, BlockKindLabel>
  dragHandle: string
  addBlock: string
  blockMenu: string
  turnInto: string
  duplicate: string
  delete: string
  copyLink: string
  color: string
  textColor: string
  backgroundColor: string
  defaultColor: string
  colors: Record<BlockColor, string>
  formatting: string
  bold: string
  italic: string
  underline: string
  strike: string
  code: string
  link: string
  linkPlaceholder: string
  removeLink: string
  openLink: string
  comment: string
  back: string
  language: string
  plainText: string
  copyCode: string
  copied: string
  imagePlaceholder: string
  upload: string
  embedLink: string
  imageLinkPlaceholder: string
  uploading: string
  uploadFailed: string
  bookmarkPlaceholder: string
  createBookmark: string
  loadingPreview: string
  calloutIcon: string
  mentionSearching: string
  mentionEmpty: string
}

export const BLOCK_EDITOR_LABELS: BlockEditorLabels = {
  editor: "Page content",
  placeholder: "Write something, or press '/' for commands…",
  headingPlaceholder: "Heading",
  togglePlaceholder: "Toggle",
  untitled: "Untitled",
  addIcon: "Add icon",
  removeIcon: "Remove",
  changeIcon: "Change icon",
  searchEmoji: "Search emoji…",
  noEmoji: "No emoji found.",
  addCover: "Add cover",
  changeCover: "Change cover",
  removeCover: "Remove cover",
  coverGallery: "Gallery",
  coverUpload: "Upload",
  coverLink: "Link",
  coverLinkPlaceholder: "Paste an image link…",
  apply: "Apply",
  pageOptions: "Page options",
  fullWidth: "Full width",
  tableOfContents: "Table of contents",
  slashMenu: "Insert a block",
  noResults: "No results",
  groupBasic: "Basic blocks",
  groupMedia: "Media",
  groupAdvanced: "Advanced",
  blocks: {
    text: { title: "Text", description: "Just start writing with plain text." },
    heading1: { title: "Heading 1", description: "Big section heading." },
    heading2: { title: "Heading 2", description: "Medium section heading." },
    heading3: { title: "Heading 3", description: "Small section heading." },
    bulletList: {
      title: "Bulleted list",
      description: "A simple bulleted list.",
    },
    numberedList: {
      title: "Numbered list",
      description: "A list with numbering.",
    },
    todoList: {
      title: "To-do list",
      description: "Track tasks with a to-do list.",
    },
    toggle: {
      title: "Toggle",
      description: "Hide content inside a collapsible block.",
    },
    quote: { title: "Quote", description: "Capture a quote." },
    callout: {
      title: "Callout",
      description: "Make writing stand out with an icon.",
    },
    divider: { title: "Divider", description: "Visually divide blocks." },
    codeBlock: {
      title: "Code",
      description: "Capture a code snippet with highlighting.",
    },
    table: { title: "Table", description: "A simple table with a header." },
    image: {
      title: "Image",
      description: "Upload an image or embed one with a link.",
    },
    bookmark: {
      title: "Bookmark",
      description: "A visual card of a link.",
    },
    columns2: { title: "2 columns", description: "Two blocks side by side." },
    columns3: {
      title: "3 columns",
      description: "Three blocks side by side.",
    },
    mention: { title: "Mention a page", description: "Link to another page." },
  },
  dragHandle: "Drag to move, click to open the menu",
  addBlock: "Add a block below",
  blockMenu: "Block options",
  turnInto: "Turn into",
  duplicate: "Duplicate",
  delete: "Delete",
  copyLink: "Copy link to block",
  color: "Color",
  textColor: "Text color",
  backgroundColor: "Background",
  defaultColor: "Default",
  colors: {
    gray: "Gray",
    brown: "Brown",
    orange: "Orange",
    yellow: "Yellow",
    green: "Green",
    blue: "Blue",
    purple: "Purple",
    pink: "Pink",
    red: "Red",
  },
  formatting: "Formatting",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  code: "Inline code",
  link: "Link",
  linkPlaceholder: "Paste or type a link…",
  removeLink: "Remove link",
  openLink: "Open link",
  comment: "Comment",
  back: "Back",
  language: "Language",
  plainText: "Plain text",
  copyCode: "Copy code",
  copied: "Copied",
  imagePlaceholder: "Add an image",
  upload: "Upload",
  embedLink: "Embed link",
  imageLinkPlaceholder: "Paste the image link…",
  uploading: "Uploading…",
  uploadFailed: "The upload failed.",
  bookmarkPlaceholder: "Paste a link to create a bookmark…",
  createBookmark: "Create bookmark",
  loadingPreview: "Loading preview…",
  calloutIcon: "Change the callout icon",
  mentionSearching: "Searching…",
  mentionEmpty: "No pages found.",
}

/** A page found by `onMentionSearch`. */
export interface BlockEditorMentionItem {
  id: string
  title: string
  /** An emoji. */
  icon?: string
}

/** The card of a bookmark, as `onLinkPreview` returns it. */
export interface BlockEditorLinkPreview {
  title: string
  description?: string
  image?: string
}

/** What node views and menus read from the editor component. */
export interface BlockEditorContextValue {
  labels: BlockEditorLabels
  readOnly: boolean
  onUploadImage?: (file: File) => Promise<string>
  onLinkPreview?: (url: string) => Promise<BlockEditorLinkPreview>
}

export const BlockEditorContext = React.createContext<BlockEditorContextValue>({
  labels: BLOCK_EDITOR_LABELS,
  readOnly: false,
})

/** A minimal external store for `useSyncExternalStore`. */
export interface Store<T> {
  get: () => T
  set: (next: T) => void
  subscribe: (listener: () => void) => () => void
}

export function createStore<T>(initial: T): Store<T> {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next) {
      value = next
      listeners.forEach((listener) => listener())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

/** Reads a store in a component. */
export function useStore<T>(store: Store<T>): T {
  return React.useSyncExternalStore(store.subscribe, store.get, store.get)
}

/** Only these link targets become links or images; anything else (e.g. `javascript:`) is dropped. */
export function safeUrl(url: string | null | undefined): string | undefined {
  const value = url?.trim()
  if (!value) return undefined
  if (/^(https?:|mailto:|data:image\/)/i.test(value)) return value
  if (!/^[^/?#]*:/.test(value)) return value
  return undefined
}

/** Emoji with search words, for the page icon and callouts. */
export const EMOJI: { emoji: string; words: string }[] = (
  "😀 grinning smile happy|😄 smile happy joy|😊 blush smile|🙂 slight smile|😉 wink|😍 love heart eyes|" +
  "🤔 thinking hmm|😎 cool sunglasses|🥳 party celebrate|😴 sleep tired|🤯 mind blown|😅 sweat relief|" +
  "🙌 hands raise hooray|👍 thumbs up yes ok|👎 thumbs down no|👏 clap applause|🙏 pray thanks please|" +
  "💪 strong muscle|👋 wave hello hi|✌️ peace victory|🤝 handshake deal|👀 eyes look see|🧠 brain idea think|" +
  "❤️ heart love red|🧡 heart orange|💛 heart yellow|💚 heart green|💙 heart blue|💜 heart purple|" +
  "⭐ star favorite|🌟 star glow shine|✨ sparkles magic new|🔥 fire hot lit|⚡ lightning fast zap|" +
  "💡 idea bulb light tip|📌 pin pushpin|📍 location pin place|🎯 target goal aim|🚀 rocket launch ship|" +
  "🏁 finish flag done|🚩 flag red warning|✅ check done yes|☑️ checkbox task|❌ cross no wrong|" +
  "⚠️ warning caution alert|❗ exclamation important|❓ question help|ℹ️ info information|🛑 stop|" +
  "🔒 lock secure private|🔑 key access secret|🛡️ shield security|🐛 bug issue|🔧 wrench tool fix|" +
  "🛠️ tools build|⚙️ gear settings config|🧪 test lab experiment|🧩 puzzle piece plugin|📦 package box ship|" +
  "🗂️ folders index|📁 folder|📂 folder open|📄 page document file|📝 memo note write|📋 clipboard list|" +
  "📒 notebook ledger|📓 notebook|📚 books library docs|📖 book read|🗒️ notepad notes|✏️ pencil edit|" +
  "🖊️ pen write|📎 paperclip attach|🔗 link chain url|📊 chart bar stats|📈 chart up growth|" +
  "📉 chart down|🗓️ calendar schedule|📅 calendar date|⏰ alarm clock time|⏳ hourglass wait|" +
  "🕒 clock time|💬 speech chat comment|📣 megaphone announce|📢 loudspeaker announce|🔔 bell notify|" +
  "✉️ envelope mail email|📧 email mail|📞 phone call|💻 laptop computer code|🖥️ desktop computer|" +
  "📱 phone mobile|⌨️ keyboard|🖱️ mouse|💾 save disk|☁️ cloud|🌐 globe web internet|🗺️ map|" +
  "🧭 compass direction|🏠 home house|🏢 office building company|🏗️ construction build|🌱 seedling grow new|" +
  "🌳 tree|🌸 blossom flower|🌈 rainbow|☀️ sun sunny|🌙 moon night|❄️ snow cold|🌊 wave ocean|" +
  "🍎 apple fruit|🍕 pizza food|☕ coffee break|🍰 cake celebrate|🎉 party tada celebrate|🎁 gift present|" +
  "🏆 trophy win award|🥇 gold medal first|🎨 art palette design|🎬 movie film|🎵 music note|" +
  "🎮 game controller|🧑‍💻 developer coder|👩‍🚀 astronaut|🤖 robot bot ai|👾 alien game|🦄 unicorn|" +
  "🐙 octopus|🐳 whale docker|🦀 crab rust|🐍 snake python|🐘 elephant postgres|🦊 fox|🐝 bee busy|" +
  "💰 money bag|💳 card payment|🧾 receipt invoice|🛒 cart shop|🏷️ label tag price|💎 gem diamond"
)
  .split("|")
  .map((entry) => {
    const [emoji, ...words] = entry.split(" ")
    return { emoji, words: words.join(" ") }
  })

/** Cover backgrounds stored as `gradient:<name>`. */
export const COVER_GRADIENTS: Record<string, string> = {
  dusk: "linear-gradient(120deg, #f6d365 0%, #fda085 50%, #f093fb 100%)",
  ocean: "linear-gradient(120deg, #89f7fe 0%, #66a6ff 100%)",
  forest: "linear-gradient(120deg, #a8e063 0%, #56ab2f 100%)",
  lilac: "linear-gradient(120deg, #e0c3fc 0%, #8ec5fc 100%)",
  ember: "linear-gradient(120deg, #f83600 0%, #f9d423 100%)",
  slate: "linear-gradient(120deg, #434343 0%, #000000 100%)",
  mint: "linear-gradient(120deg, #d4fc79 0%, #96e6a1 100%)",
  rose: "linear-gradient(120deg, #ff9a9e 0%, #fecfef 100%)",
}

/** The CSS background of a cover value: an image URL or `gradient:<name>`. */
export function coverBackground(cover: string | undefined): string | undefined {
  if (!cover) return undefined
  if (cover.startsWith("gradient:")) return COVER_GRADIENTS[cover.slice(9)]
  const url = safeUrl(cover)
  return url
    ? `center / cover no-repeat url("${url.replace(/["\\\n]/g, encodeURIComponent)}")`
    : undefined
}
