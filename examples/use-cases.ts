// Example data of the use-case items (shop, help desk): deterministic, so screenshots are stable.
// Product images are small SVGs built here, so the examples need no image files.
import type { FormState } from "@/components/opngw/action-form"
import type { CartLine } from "@/components/opngw/cart"
import type { ProductSummary } from "@/components/opngw/product-grid"
import type { ThreadEntry } from "@/components/opngw/ticket-thread"
import type { TicketSummary } from "@/components/opngw/ticket-list"
import type {
  BrowserFile,
  BrowserFolder,
} from "@/components/opngw/file-browser"
import type { DocumentVersion } from "@/components/opngw/document-detail"
import type { ChatMessage } from "@/components/opngw/message-list"
import type { RoomSummary } from "@/components/opngw/room-list"

/** A product picture: a soft background and a simple object in one hue. */
export function productImage(
  hue: number,
  shape: "mug" | "bottle" | "bag" | "lamp" | "plant" | "notebook"
) {
  const fg = `hsl(${hue} 45% 42%)`
  const bg = `hsl(${hue} 40% 92%)`
  const body: Record<typeof shape, string> = {
    mug: `<rect x="70" y="80" width="80" height="90" rx="10" fill="${fg}"/><path d="M150 100h14a18 18 0 0 1 0 36h-14" stroke="${fg}" stroke-width="10" fill="none"/>`,
    bottle: `<rect x="88" y="50" width="24" height="30" rx="4" fill="${fg}"/><rect x="72" y="76" width="56" height="104" rx="18" fill="${fg}"/>`,
    bag: `<path d="M60 90h80l-8 90H68z" fill="${fg}"/><path d="M80 92V75a20 20 0 0 1 40 0v17" stroke="${fg}" stroke-width="8" fill="none"/>`,
    lamp: `<path d="M70 70h60l18 50H52z" fill="${fg}"/><rect x="96" y="120" width="8" height="50" fill="${fg}"/><rect x="70" y="168" width="60" height="10" rx="5" fill="${fg}"/>`,
    plant: `<path d="M75 130h50l-6 50H81z" fill="${fg}"/><path d="M100 130c0-40-30-50-40-55 5 30 20 45 40 55zm0 0c0-40 30-50 40-55-5 30-20 45-40 55z" fill="${fg}" opacity=".8"/>`,
    notebook: `<rect x="62" y="50" width="80" height="120" rx="6" fill="${fg}"/><rect x="70" y="50" width="6" height="120" fill="${bg}" opacity=".6"/>`,
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220"><rect width="200" height="220" fill="${bg}"/>${body[shape]}</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const products: ProductSummary[] = [
  {
    id: "p1",
    name: "Stoneware mug",
    href: "#",
    price: "€18.00",
    imageUrl: productImage(24, "mug"),
    description: "Hand-glazed, 350 ml, dishwasher safe.",
    badge: "New",
  },
  {
    id: "p2",
    name: "Insulated bottle",
    href: "#",
    price: "€29.00",
    compareAtPrice: "€35.00",
    imageUrl: productImage(200, "bottle"),
    description: "Keeps drinks cold for 24 hours.",
    badge: "Sale",
  },
  {
    id: "p3",
    name: "Canvas tote",
    href: "#",
    price: "€22.00",
    imageUrl: productImage(140, "bag"),
    description: "Heavy organic cotton with inner pocket.",
  },
  {
    id: "p4",
    name: "Desk lamp",
    href: "#",
    price: "€64.00",
    imageUrl: productImage(45, "lamp"),
    description: "Warm dimmable light, aluminium shade.",
    soldOut: true,
  },
  {
    id: "p5",
    name: "Pilea in a pot",
    href: "#",
    price: "€16.50",
    imageUrl: productImage(110, "plant"),
    description: "An easy-going plant with round leaves.",
  },
  {
    id: "p6",
    name: "Dot-grid notebook",
    href: "#",
    price: "€12.00",
    imageUrl: productImage(260, "notebook"),
    description: "A5, 160 pages, lay-flat binding.",
  },
  {
    id: "p7",
    name: "Travel mug",
    href: "#",
    price: "€24.00",
    imageUrl: productImage(330, "mug"),
  },
  {
    id: "p8",
    name: "Market bag",
    href: "#",
    price: "€19.00",
    imageUrl: productImage(80, "bag"),
  },
]

export const cartLines: CartLine[] = [
  {
    productId: "p1",
    name: "Stoneware mug",
    href: "#",
    imageUrl: productImage(24, "mug"),
    unitPrice: "€18.00",
    quantity: 2,
    total: "€36.00",
    max: 12,
  },
  {
    productId: "p6",
    name: "Dot-grid notebook",
    href: "#",
    imageUrl: productImage(260, "notebook"),
    unitPrice: "€12.00",
    quantity: 1,
    total: "€12.00",
    max: 1,
  },
]

const wait = () => new Promise((resolve) => setTimeout(resolve, 500))

/** A stand-in for every Server Action of the examples. */
export async function done(): Promise<FormState> {
  await wait()
  return { ok: true }
}

export const AGENTS = ["Ada Byron", "Grace Hopper", "Linus Pauling"]

export const tickets: TicketSummary[] = [
  {
    id: "t1",
    number: "#1042",
    subject: "Checkout fails with a 502 after payment",
    href: "#",
    requester: "Mara Jensen",
    status: "open",
    priority: "urgent",
    assignee: "Ada Byron",
    updated: "2 min ago",
    preview: "It happened again just now, screenshot attached.",
    sla: { state: "breached", label: "overdue 12 min" },
    attachments: 2,
    unread: true,
  },
  {
    id: "t2",
    number: "#1041",
    subject: "How do I export my invoices?",
    href: "#",
    requester: "Tom Ruiz",
    status: "open",
    priority: "normal",
    updated: "18 min ago",
    preview: "I need all invoices of 2026 as one file.",
    sla: { state: "due", label: "due in 25 min" },
    unread: true,
  },
  {
    id: "t3",
    number: "#1039",
    subject: "Wrong VAT rate on order 7731",
    href: "#",
    requester: "Ines Kowalski",
    status: "pending",
    priority: "high",
    assignee: "Grace Hopper",
    updated: "1 h ago",
    preview: "Thanks, I'll check with our accountant.",
    sla: { state: "met", label: "answered in 34 min" },
  },
  {
    id: "t4",
    number: "#1036",
    subject: "Feature request: dark mode for the dashboard",
    href: "#",
    requester: "Ola Nwosu",
    status: "solved",
    priority: "low",
    assignee: "Linus Pauling",
    updated: "yesterday",
    preview: "Great, works perfectly.",
    sla: { state: "met", label: "answered in 3 h" },
  },
  {
    id: "t5",
    number: "#1035",
    subject: "Login link expired too fast",
    href: "#",
    requester: "Sam Okafor",
    status: "open",
    priority: "high",
    updated: "yesterday",
    preview: "The link was only valid for a minute.",
    sla: { state: "ok", label: "due in 3 h" },
    attachments: 1,
  },
]

export const thread: ThreadEntry[] = [
  {
    id: "e1",
    kind: "message",
    role: "requester",
    author: "Mara Jensen",
    time: "09:12",
    body: "After paying, the checkout shows a 502 page. The money was taken, but I got no order confirmation.\n\nOrder reference: 7731-B",
    attachments: [
      { name: "checkout-502.png", href: "#", size: "184 KB" },
      { name: "har-export.json", href: "#", size: "1.2 MB" },
    ],
  },
  {
    id: "e2",
    kind: "event",
    role: "system",
    author: "SLA",
    time: "09:42",
    body: "First response due in 30 minutes",
    tone: "warning",
  },
  {
    id: "e3",
    kind: "note",
    role: "agent",
    author: "Ada Byron",
    time: "09:47",
    body: "Gateway logs show the payment callback timing out at 09:11. Checking the order queue.",
  },
  {
    id: "e4",
    kind: "message",
    role: "agent",
    author: "Ada Byron",
    time: "09:51",
    body: "Thanks for the details, Mara. Your payment went through and the order is being processed – you'll see it in your account within the hour. We're fixing the error page.",
  },
  {
    id: "e5",
    kind: "event",
    role: "system",
    author: "System",
    time: "09:51",
    body: "Status changed from Open to Pending",
  },
]

// Document library and chat.

export const folders: BrowserFolder[] = [
  { id: "f1", name: "Contracts", href: "#", meta: "12 files" },
  { id: "f2", name: "Invoices 2026", href: "#", meta: "48 files" },
]

export const files: BrowserFile[] = [
  {
    id: "d1",
    name: "Supplier agreement.pdf",
    href: "#",
    type: "pdf",
    size: "412 KB",
    updated: "Today, 09:14",
    tags: ["contract", "acme"],
    version: "v3",
  },
  {
    id: "d2",
    name: "Warehouse floor plan.png",
    href: "#",
    type: "image",
    size: "1.8 MB",
    updated: "Today, 08:51",
    tags: ["warehouse"],
    status: { tone: "warning", label: "Processing", pulse: true },
  },
  {
    id: "d3",
    name: "Meeting notes.md",
    href: "#",
    type: "text",
    size: "6 KB",
    updated: "Yesterday",
    tags: ["notes"],
  },
  {
    id: "d4",
    name: "Export.csv",
    href: "#",
    type: "other",
    size: "92 KB",
    updated: "3 Dec",
    status: { tone: "danger", label: "Failed" },
  },
]

export const versions: DocumentVersion[] = [
  {
    id: "v3",
    label: "v3",
    size: "412 KB",
    created: "Today, 09:14",
    author: "Ada Byron",
    href: "#",
    current: true,
  },
  {
    id: "v2",
    label: "v2",
    size: "398 KB",
    created: "2 Dec, 16:20",
    author: "Grace Hopper",
    href: "#",
  },
  {
    id: "v1",
    label: "v1",
    size: "371 KB",
    created: "28 Nov, 11:02",
    author: "Ada Byron",
    href: "#",
  },
]

export const rooms: RoomSummary[] = [
  {
    id: "general",
    name: "general",
    href: "#",
    preview: "Grace: the deploy is green",
    online: 4,
  },
  {
    id: "launch",
    name: "launch-planning",
    href: "#",
    preview: "Ada: slides are in the bucket",
    updated: "5 min ago",
    online: 2,
  },
  {
    id: "random",
    name: "random",
    href: "#",
    preview: "Linus: coffee?",
    updated: "1 h ago",
  },
  {
    id: "q3",
    name: "q3-retro",
    href: "#",
    preview: "Archived after 30 quiet days",
    archived: true,
  },
]

export const chat: ChatMessage[] = [
  {
    id: "m1",
    author: "System",
    text: "Grace joined",
    time: "09:58",
    system: true,
  },
  {
    id: "m2",
    author: "Grace Hopper",
    text: "Morning! The deploy of the shop is green.",
    time: "10:01",
  },
  {
    id: "m3",
    author: "Grace Hopper",
    text: "Preview for PR 42 is up too.",
    time: "10:01",
  },
  {
    id: "m4",
    author: "Ada Byron",
    text: "Nice. I'll check the order workflow there.",
    time: "10:03",
  },
  {
    id: "m5",
    author: "Linus Pauling",
    text: "Can someone look at the SLA escalation in the help desk?",
    time: "10:04",
  },
  { id: "m6", author: "Ada Byron", text: "On it 👍", time: "10:05" },
]
