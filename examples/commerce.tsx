// Deterministic mock data of the commerce examples and blocks: "Northwind Goods", a fictional
// shop for clothing and everyday goods. Names are made up, every domain ends in .example, and
// product images are local SVG placeholders under /examples/commerce.
import { StoreIcon } from "lucide-react"

import { SiteHeader } from "@/components/opngw/site-header"
import { MockLink } from "@/blocks/mock"
import type { CollectionProduct } from "@/components/opngw/collection-editor"
import type {
  CustomerSegment,
  ShopCustomer,
} from "@/components/opngw/customer-list"
import type { ReturnRequest } from "@/components/opngw/returns-manager"
import type {
  ShippingCarrier,
  ShippingZone,
} from "@/components/opngw/shipping-zones"
import type { ShopDay, TopProduct } from "@/components/opngw/shop-analytics"
import type {
  Subscription,
  SwapOption,
} from "@/components/opngw/subscription-list"
import type { SubscriptionPlan } from "@/components/opngw/subscription-plans"
import type { TaxSettingsValue } from "@/components/opngw/tax-settings"
import type {
  InventoryItem,
  InventoryLocation,
  InventoryMovement,
  InventoryTransfer,
} from "@/components/opngw/inventory-manager"
import type {
  Address,
  Order,
  PaymentStatus,
} from "@/components/opngw/order-list"

/** "Now" of the mock world, so screenshots stay stable. */
export const TODAY = "2026-11-20"
export const NOW = "2026-11-20T09:30:00Z"
export const LOCALE = "en-US"
export const CURRENCY = "USD"

/** The image of a catalogue product. */
export const img = (slug: string) => `/examples/commerce/${slug}.svg`

/** A product of the mock catalogue; money in cents. */
export interface CatalogProduct {
  id: string
  slug: string
  name: string
  vendor: string
  type: string
  collection: string
  tags: string[]
  price: number
  compareAt?: number
  cost: number
  rating: number
  reviews: number
  stock: number
  sales: number
  description: string
  images: string[]
  colors?: { name: string; hex: string }[]
  sizes?: string[]
  createdAt: string
}

const p = (
  id: string,
  slug: string,
  name: string,
  type: string,
  collection: string,
  price: number,
  extra: Partial<CatalogProduct> = {}
): CatalogProduct => ({
  id,
  slug,
  name,
  vendor: "Northwind",
  type,
  collection,
  tags: [],
  price,
  cost: Math.round(price * 0.42),
  rating: 4.4,
  reviews: 18,
  stock: 40,
  sales: 120,
  description: "",
  images: [img(slug)],
  createdAt: "2026-06-01",
  ...extra,
})

const APPAREL_SIZES = ["XS", "S", "M", "L", "XL"]

export const CATALOG: CatalogProduct[] = [
  p("p1", "linen-shirt", "Linen shirt", "Shirts", "apparel", 6800, {
    compareAt: 8500,
    tags: ["linen", "summer", "sale"],
    rating: 4.6,
    reviews: 128,
    stock: 64,
    sales: 812,
    description:
      "A relaxed shirt in washed European linen that gets softer with every wash. Mother-of-pearl buttons, a curved hem and a chest pocket.",
    images: [img("linen-shirt"), img("linen-shirt-2"), img("linen-shirt-3")],
    colors: [
      { name: "Sand", hex: "#a8896b" },
      { name: "Navy", hex: "#2f4a75" },
      { name: "White", hex: "#f5f5f4" },
    ],
    sizes: APPAREL_SIZES,
  }),
  p("p2", "wool-beanie", "Merino beanie", "Accessories", "accessories", 3200, {
    tags: ["wool", "winter", "new"],
    rating: 4.8,
    reviews: 64,
    stock: 7,
    sales: 455,
    description:
      "A ribbed beanie knitted from fine merino wool. Warm, breathable and soft on the skin.",
    images: [img("wool-beanie"), img("wool-beanie-2"), img("wool-beanie-3")],
    colors: [
      { name: "Slate", hex: "#4f6d85" },
      { name: "Rust", hex: "#d9822b" },
    ],
    createdAt: "2026-10-20",
  }),
  p("p3", "canvas-tote", "Canvas tote", "Bags", "accessories", 2900, {
    tags: ["canvas", "everyday"],
    rating: 4.3,
    reviews: 41,
    stock: 120,
    sales: 380,
    description: "A heavy cotton canvas tote with an inside pocket.",
    images: [img("canvas-tote"), img("canvas-tote-2"), img("canvas-tote-3")],
  }),
  p("p4", "ceramic-mug", "Stoneware mug", "Home", "home", 2400, {
    tags: ["ceramic", "kitchen"],
    rating: 4.7,
    reviews: 93,
    stock: 0,
    sales: 690,
    description: "Hand-glazed stoneware, 350 ml, dishwasher safe.",
    images: [img("ceramic-mug"), img("ceramic-mug-2"), img("ceramic-mug-3")],
    colors: [
      { name: "Sage", hex: "#4e7d63" },
      { name: "Chalk", hex: "#e7e5e4" },
    ],
  }),
  p(
    "p5",
    "leather-wallet",
    "Leather wallet",
    "Accessories",
    "accessories",
    5900,
    {
      tags: ["leather", "gift"],
      rating: 4.5,
      reviews: 37,
      stock: 22,
      sales: 210,
    }
  ),
  p("p6", "trail-sneaker", "Trail sneaker", "Shoes", "apparel", 12900, {
    compareAt: 14900,
    tags: ["outdoor", "sale"],
    rating: 4.2,
    reviews: 76,
    stock: 31,
    sales: 340,
    sizes: ["40", "41", "42", "43", "44", "45"],
  }),
  p("p7", "rain-jacket", "Rain jacket", "Jackets", "apparel", 18900, {
    tags: ["outdoor", "waterproof", "new"],
    rating: 4.6,
    reviews: 52,
    stock: 4,
    sales: 160,
    sizes: APPAREL_SIZES,
    createdAt: "2026-11-02",
  }),
  p("p8", "cotton-tee", "Organic tee", "Shirts", "apparel", 2800, {
    tags: ["cotton", "basics"],
    rating: 4.4,
    reviews: 210,
    stock: 300,
    sales: 1420,
    sizes: APPAREL_SIZES,
  }),
  p("p9", "denim-jacket", "Denim jacket", "Jackets", "apparel", 14900, {
    tags: ["denim"],
    rating: 4.1,
    reviews: 29,
    stock: 18,
    sales: 98,
    sizes: APPAREL_SIZES,
  }),
  p("p10", "water-bottle", "Steel bottle", "Home", "home", 3400, {
    tags: ["outdoor", "kitchen"],
    rating: 4.9,
    reviews: 154,
    stock: 85,
    sales: 760,
  }),
  p("p11", "desk-lamp", "Desk lamp", "Home", "home", 8900, {
    tags: ["lighting"],
    rating: 4.0,
    reviews: 12,
    stock: 9,
    sales: 54,
  }),
  p("p12", "notebook", "Dot-grid notebook", "Stationery", "home", 1600, {
    tags: ["paper", "gift"],
    rating: 4.7,
    reviews: 88,
    stock: 240,
    sales: 990,
  }),
]

export const COLLECTIONS = [
  { id: "apparel", name: "Apparel" },
  { id: "accessories", name: "Accessories" },
  { id: "home", name: "Home" },
]

export const productById = (id: string) => CATALOG.find((x) => x.id === id)!

// ── Admin: customers, orders, inventory ─────────────────────────────────────────────────────

// A small seeded PRNG (mulberry32), so every run builds the same world.
function prng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = prng(20261120)
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]!
const between = (min: number, max: number) =>
  Math.floor(min + rand() * (max - min + 1))

/** An ISO date-time `days` before NOW at the given hour. */
export function daysAgo(days: number, hour = 10, minute = 0) {
  const d = new Date(NOW)
  d.setUTCDate(d.getUTCDate() - days)
  d.setUTCHours(hour, minute, 0, 0)
  return d.toISOString()
}

const FIRST = [
  "Mara",
  "Jonas",
  "Lea",
  "Theo",
  "Ines",
  "Noah",
  "Ada",
  "Felix",
  "Rosa",
  "Milan",
  "Clara",
  "Emil",
  "Nora",
  "Paul",
  "Hanna",
  "Liam",
]
const LAST = [
  "Keller",
  "Brandt",
  "Okafor",
  "Lindqvist",
  "Moreau",
  "Silva",
  "Novak",
  "Hartmann",
  "Rossi",
  "Becker",
  "Yilmaz",
  "Weber",
]
const CITIES = [
  ["Portland", "OR", "97205"],
  ["Austin", "TX", "78701"],
  ["Denver", "CO", "80202"],
  ["Boston", "MA", "02108"],
  ["Seattle", "WA", "98101"],
  ["Chicago", "IL", "60601"],
] as const

/** A customer of the mock shop. */
export interface MockCustomer {
  id: string
  name: string
  email: string
  phone: string
  address: Address
  createdAt: string
  marketing: boolean
  tags: string[]
}

export const CUSTOMERS: MockCustomer[] = Array.from({ length: 16 }, (_, i) => {
  const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 5) % LAST.length]}`
  const [city, region, postalCode] = CITIES[i % CITIES.length]!
  return {
    id: `c${i + 1}`,
    name,
    email: `${name.toLowerCase().replace(" ", ".")}@mail.example`,
    phone: `+1 555 01${String(10 + i).padStart(2, "0")}`,
    address: {
      name,
      line1: `${100 + i * 7} ${pick(["Oak", "Elm", "Pine", "Cedar", "Maple"])} Street`,
      postalCode,
      city,
      region,
      country: "United States",
    },
    createdAt: daysAgo(400 - i * 20),
    marketing: i % 3 !== 0,
    tags: i % 4 === 0 ? ["VIP"] : i % 5 === 0 ? ["wholesale"] : [],
  }
})

const CHANNELS = [
  "Online store",
  "Online store",
  "Online store",
  "POS",
  "Marketplace",
]
const PAYMENTS: PaymentStatus[] = [
  "paid",
  "paid",
  "paid",
  "paid",
  "pending",
  "authorized",
  "paid",
  "partially_refunded",
]

/** 36 orders over the last two months, newest first. */
export const ORDERS: Order[] = Array.from({ length: 36 }, (_, i) => {
  const customer = CUSTOMERS[(i * 7) % CUSTOMERS.length]!
  const first = between(0, CATALOG.length - 1)
  const step = between(1, 5)
  const products = Array.from(
    { length: between(1, 3) },
    (_, n) => CATALOG[(first + n * step) % CATALOG.length]!
  )
  const createdAt = daysAgo(Math.floor(i * 1.6), between(8, 20), between(0, 59))
  const payment =
    i < 3 ? (["pending", "paid", "authorized"] as const)[i]! : pick(PAYMENTS)
  const fulfilledAll = i > 6 && payment !== "pending" && rand() > 0.2
  const lines = products.map((product, n) => {
    const quantity = between(1, 3)
    const variant = product.sizes
      ? pick(product.sizes)
      : product.colors?.[0]?.name
    return {
      id: `o${i + 1}-l${n + 1}`,
      name: product.name,
      variant,
      sku: `${product.slug.toUpperCase().slice(0, 8)}${variant ? `-${variant.toUpperCase()}` : ""}`,
      imageUrl: product.images[0],
      price: product.price,
      quantity,
      fulfilled: fulfilledAll ? quantity : i === 4 && n === 0 ? 1 : 0,
      refunded: 0,
    }
  })
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0)
  const discount = i % 6 === 2 ? Math.round(subtotal * 0.1) : 0
  const shipping = subtotal > 10000 ? 0 : 790
  return {
    id: `o${i + 1}`,
    number: `#${1300 - i}`,
    createdAt,
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      ordersCount: between(1, 9),
    },
    channel: pick(CHANNELS),
    lines,
    shipping: {
      method: shipping === 0 ? "Free shipping" : "Standard (3–5 days)",
      price: shipping,
    },
    discounts: discount ? [{ code: "WELCOME10", amount: discount }] : [],
    tax: Math.round((subtotal - discount) * 0.0825),
    payment,
    paymentMethod: pick([
      "Visa •••• 4242",
      "Mastercard •••• 5100",
      "PayPal",
      "Apple Pay",
    ]),
    fulfillments: fulfilledAll
      ? [
          {
            id: `o${i + 1}-f1`,
            createdAt: daysAgo(Math.floor(i * 1.6) - 1),
            carrier: "UPS",
            trackingNumber: `1Z999AA1${String(1000000 + i * 7919).slice(0, 8)}`,
            trackingUrl: "https://track.example/UPS",
            status: i > 12 ? "delivered" : "in_transit",
            lines: lines.map((l) => ({ lineId: l.id, quantity: l.quantity })),
          },
        ]
      : [],
    refunds:
      payment === "partially_refunded"
        ? [
            {
              id: `o${i + 1}-r1`,
              createdAt: daysAgo(Math.floor(i * 1.6) - 3),
              amount: Math.round(lines[0]!.price / 2),
              shipping: 0,
              reason: "Goodwill",
              lines: [],
            },
          ]
        : [],
    shippingAddress: customer.address,
    note:
      i % 5 === 0
        ? "Please leave the parcel with the neighbour if nobody is home."
        : undefined,
    tags: i % 4 === 0 ? ["gift"] : i % 7 === 0 ? ["wholesale"] : [],
    timeline: [
      {
        id: `o${i + 1}-e2`,
        at: createdAt,
        text: "Order confirmation e-mail sent to the customer.",
      },
      {
        id: `o${i + 1}-e1`,
        at: createdAt,
        text: `Order placed on ${"Online store"}.`,
      },
    ],
    archived: i > 30,
  }
})

/** The order of the order-detail demos: three lines, nothing fulfilled yet. */
export const DEMO_ORDER: Order = {
  ...ORDERS[1]!,
  number: "#1299",
  lines: [
    {
      id: "d-l1",
      name: "Linen shirt",
      variant: "M / Sand",
      sku: "LIN-SHIRT-M-SAND",
      imageUrl: img("linen-shirt"),
      price: 6800,
      quantity: 2,
      fulfilled: 0,
      refunded: 0,
    },
    {
      id: "d-l2",
      name: "Merino beanie",
      variant: "Slate",
      sku: "BEANIE-SLATE",
      imageUrl: img("wool-beanie"),
      price: 3200,
      quantity: 1,
      fulfilled: 0,
      refunded: 0,
    },
    {
      id: "d-l3",
      name: "Stoneware mug",
      variant: "Sage",
      sku: "MUG-SAGE",
      imageUrl: img("ceramic-mug"),
      price: 2400,
      quantity: 3,
      fulfilled: 0,
      refunded: 0,
    },
  ],
  shipping: { method: "Express (1–2 days)", price: 1490 },
  discounts: [{ code: "AUTUMN15", amount: 3120 }],
  tax: 1544,
  payment: "paid",
  paymentMethod: "Visa •••• 4242",
  fulfillments: [],
  refunds: [],
  note: "Gift wrap the mugs, please.",
  tags: ["gift"],
  archived: false,
  timeline: [
    {
      id: "d-e3",
      at: daysAgo(1, 9, 14),
      text: "Payment of $269.74 captured on Visa •••• 4242.",
    },
    {
      id: "d-e2",
      at: daysAgo(1, 9, 12),
      text: "Order confirmation e-mail sent to the customer.",
    },
    {
      id: "d-e1",
      at: daysAgo(1, 9, 12),
      text: "Order placed on Online store.",
    },
  ],
}

export const LOCATIONS: InventoryLocation[] = [
  { id: "wh", name: "Portland warehouse", kind: "Warehouse" },
  { id: "shop", name: "Pearl District shop", kind: "Retail" },
  { id: "3pl", name: "East Coast 3PL", kind: "Fulfilment partner" },
]

/** One inventory item per product variant of the first products. */
export const INVENTORY: InventoryItem[] = CATALOG.flatMap((product) => {
  const variants = product.sizes?.slice(0, 3) ??
    product.colors?.map((c) => c.name) ?? [undefined]
  return variants.map((variant, n) => {
    const base = Math.round(product.stock / variants.length)
    return {
      id: `${product.id}-${n}`,
      name: product.name,
      variant,
      sku: `${product.slug.toUpperCase().slice(0, 8)}${variant ? `-${variant.toUpperCase()}` : ""}`,
      imageUrl: product.images[0],
      reorderPoint: 6,
      stock: {
        wh: {
          onHand: Math.round(base * 0.6),
          committed: between(0, 2),
          incoming: n === 0 && product.stock < 10 ? 24 : 0,
        },
        shop: { onHand: Math.round(base * 0.25), committed: 0, incoming: 0 },
        "3pl": {
          onHand: Math.round(base * 0.15),
          committed: between(0, 1),
          incoming: 0,
        },
      },
    }
  })
})

export const MOVEMENTS: InventoryMovement[] = Array.from(
  { length: 14 },
  (_, i) => {
    const item = INVENTORY[(i * 5) % INVENTORY.length]!
    const reason = pick([
      "received",
      "sale",
      "sale",
      "damaged",
      "count",
      "returned",
    ] as const)
    const delta =
      reason === "received"
        ? between(12, 48)
        : reason === "sale"
          ? -between(1, 3)
          : reason === "damaged"
            ? -1
            : reason === "returned"
              ? 1
              : between(-2, 2) || 1
    return {
      id: `mv${i + 1}`,
      at: daysAgo(i, between(8, 18), between(0, 59)),
      itemId: item.id,
      locationId: pick(LOCATIONS).id,
      delta,
      reason,
      note:
        reason === "received"
          ? `PO-${4400 + i}`
          : reason === "sale"
            ? `#${1290 - i}`
            : undefined,
      by: pick(["Mara Keller", "Theo Silva", "System"]),
    }
  }
)

export const TRANSFERS: InventoryTransfer[] = [
  {
    id: "tr1",
    number: "#T1002",
    from: "wh",
    to: "shop",
    status: "in_transit",
    createdAt: daysAgo(1, 15),
    lines: [
      { itemId: INVENTORY[0]!.id, quantity: 6 },
      { itemId: INVENTORY[3]!.id, quantity: 4 },
    ],
  },
  {
    id: "tr0",
    number: "#T1001",
    from: "wh",
    to: "3pl",
    status: "received",
    createdAt: daysAgo(9, 11),
    lines: [{ itemId: INVENTORY[8]!.id, quantity: 20 }],
  },
]

/** A fixed clock for demos, so new rows get stable times. */
export const demoNow = () => NOW

// ── Admin: returns, subscriptions, shipping, taxes, customers, collections, analytics ───────

export const RETURNS: ReturnRequest[] = [
  {
    id: "rma1",
    number: "RMA-2041",
    orderNumber: "#1288",
    customer: { name: CUSTOMERS[2]!.name, email: CUSTOMERS[2]!.email },
    createdAt: daysAgo(1, 14),
    status: "requested",
    resolution: "exchange",
    lines: [
      {
        id: "rl1",
        name: "Linen shirt",
        variant: "M / Sand",
        imageUrl: img("linen-shirt"),
        price: 6800,
        quantity: 1,
        reason: "size_too_small",
        comment: "Lovely shirt but tight across the shoulders.",
        exchangeFor: "L / Sand",
      },
    ],
  },
  {
    id: "rma2",
    number: "RMA-2040",
    orderNumber: "#1281",
    customer: { name: CUSTOMERS[5]!.name, email: CUSTOMERS[5]!.email },
    createdAt: daysAgo(3, 9),
    status: "approved",
    resolution: "refund",
    lines: [
      {
        id: "rl2",
        name: "Stoneware mug",
        variant: "Sage",
        imageUrl: img("ceramic-mug"),
        price: 2400,
        quantity: 2,
        reason: "defective",
        comment: "One arrived with a crack in the glaze.",
      },
      {
        id: "rl3",
        name: "Steel bottle",
        imageUrl: img("water-bottle"),
        price: 3400,
        quantity: 1,
        reason: "changed_mind",
      },
    ],
  },
  {
    id: "rma3",
    number: "RMA-2038",
    orderNumber: "#1274",
    customer: { name: CUSTOMERS[8]!.name, email: CUSTOMERS[8]!.email },
    createdAt: daysAgo(6, 16),
    status: "received",
    resolution: "refund",
    label: { carrier: "UPS", trackingNumber: "1ZRET0000001274" },
    lines: [
      {
        id: "rl4",
        name: "Trail sneaker",
        variant: "42",
        imageUrl: img("trail-sneaker"),
        price: 12900,
        quantity: 1,
        reason: "not_as_described",
        comment: "Colour is much darker than on the photos.",
      },
    ],
  },
  {
    id: "rma4",
    number: "RMA-2031",
    orderNumber: "#1262",
    customer: { name: CUSTOMERS[11]!.name, email: CUSTOMERS[11]!.email },
    createdAt: daysAgo(14, 11),
    status: "refunded",
    resolution: "refund",
    amount: 2900,
    lines: [
      {
        id: "rl5",
        name: "Canvas tote",
        imageUrl: img("canvas-tote"),
        price: 2900,
        quantity: 1,
        reason: "wrong_item",
        condition: "as_new",
        restock: true,
      },
    ],
  },
  {
    id: "rma5",
    number: "RMA-2029",
    orderNumber: "#1259",
    customer: { name: CUSTOMERS[3]!.name, email: CUSTOMERS[3]!.email },
    createdAt: daysAgo(18, 10),
    status: "rejected",
    resolution: "refund",
    rejectReason: "The return window of 30 days has passed.",
    lines: [
      {
        id: "rl6",
        name: "Desk lamp",
        imageUrl: img("desk-lamp"),
        price: 8900,
        quantity: 1,
        reason: "changed_mind",
      },
    ],
  },
]

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "sp1",
    name: "Monthly",
    interval: "month",
    intervalCount: 1,
    trialDays: 0,
    pricing: { type: "percent_off", value: 10 },
    billingCycles: null,
    active: true,
    subscribers: 412,
  },
  {
    id: "sp2",
    name: "Every 2 months",
    interval: "month",
    intervalCount: 2,
    trialDays: 0,
    pricing: { type: "percent_off", value: 15 },
    billingCycles: null,
    active: true,
    subscribers: 186,
  },
  {
    id: "sp3",
    name: "Coffee club",
    interval: "week",
    intervalCount: 2,
    trialDays: 14,
    pricing: { type: "fixed", value: 1900 },
    billingCycles: 12,
    active: false,
    subscribers: 37,
  },
]

export const SUBSCRIPTIONS: Subscription[] = CUSTOMERS.slice(0, 8).map(
  (c, i) => {
    const product = CATALOG[[9, 11, 3, 1, 7, 9, 11, 3][i]!]!
    return {
      id: `sub${i + 1}`,
      customer: { name: c.name, email: c.email },
      product: product.name,
      variant: product.colors?.[0]?.name,
      imageUrl: product.images[0],
      plan: i % 3 === 0 ? "Every 2 months" : "Monthly",
      interval: "month" as const,
      intervalCount: i % 3 === 0 ? 2 : 1,
      price: Math.round(product.price * (i % 3 === 0 ? 0.85 : 0.9)),
      quantity: i === 2 ? 2 : 1,
      status: (
        [
          "active",
          "active",
          "paused",
          "active",
          "past_due",
          "active",
          "cancelled",
          "active",
        ] as const
      )[i]!,
      nextBillingDate:
        i === 6 ? null : TODAY.slice(0, 8) + String(22 + i).padStart(2, "0"),
      pausedUntil: i === 2 ? "2027-01-15" : undefined,
      cancelReason: i === 6 ? ("too_expensive" as const) : undefined,
      createdAt: daysAgo(200 - i * 15).slice(0, 10),
      charges: 6 - (i % 4),
    }
  }
)

export const SWAP_OPTIONS: SwapOption[] = [
  CATALOG[9]!,
  CATALOG[11]!,
  CATALOG[3]!,
].map((p) => ({
  id: p.id,
  product: p.name,
  imageUrl: p.images[0],
  price: Math.round(p.price * 0.9),
}))

export const COUNTRIES: Record<string, string> = {
  US: "United States",
  CA: "Canada",
  MX: "Mexico",
  GB: "United Kingdom",
  DE: "Germany",
  FR: "France",
  NL: "Netherlands",
  AT: "Austria",
  IT: "Italy",
  ES: "Spain",
  CH: "Switzerland",
  AU: "Australia",
  JP: "Japan",
}

export const SHIPPING: ShippingZone[] = [
  {
    id: "z-us",
    name: "Domestic",
    countries: ["US"],
    rates: [
      {
        id: "r1",
        name: "Standard",
        type: "free_over",
        price: 790,
        min: null,
        max: null,
        freeOver: 10000,
        deliveryTime: "3–5 business days",
      },
      {
        id: "r2",
        name: "Express",
        type: "flat",
        price: 1490,
        min: null,
        max: null,
        deliveryTime: "1–2 business days",
      },
      {
        id: "r3",
        name: "Heavy goods",
        type: "weight",
        price: 2490,
        min: 5000,
        max: null,
        deliveryTime: "5–7 business days",
      },
    ],
  },
  {
    id: "z-na",
    name: "North America",
    countries: ["CA", "MX"],
    rates: [
      {
        id: "r4",
        name: "International standard",
        type: "price",
        price: 1990,
        min: null,
        max: 15000,
        deliveryTime: "6–10 business days",
      },
      {
        id: "r5",
        name: "International standard",
        type: "price",
        price: 0,
        min: 15001,
        max: null,
        deliveryTime: "6–10 business days",
      },
    ],
  },
  {
    id: "z-eu",
    name: "Europe",
    countries: ["GB", "DE", "FR", "NL", "AT", "IT", "ES"],
    rates: [
      {
        id: "r6",
        name: "DHL Express",
        type: "carrier",
        price: 300,
        min: null,
        max: null,
        carrier: "DHL Express",
        deliveryTime: "2–4 business days",
      },
    ],
  },
]

export const CARRIERS: ShippingCarrier[] = [
  {
    id: "ups",
    name: "UPS",
    connected: true,
    description: "Live rates for domestic and international.",
  },
  {
    id: "dhl",
    name: "DHL Express",
    connected: true,
    description: "Live rates for Europe and Asia.",
  },
  { id: "fedex", name: "FedEx", connected: false },
]

export const TAX: TaxSettingsValue = {
  pricesIncludeTax: true,
  chargeTaxOnShipping: true,
  oss: false,
  regions: [
    {
      id: "t-de",
      country: "DE",
      name: "Germany",
      rate: 19,
      eu: true,
      reduced: [{ name: "Books, food", rate: 7 }],
      taxId: "DE123456789",
    },
    {
      id: "t-fr",
      country: "FR",
      name: "France",
      rate: 20,
      eu: true,
      reduced: [{ name: "Books", rate: 5.5 }],
    },
    {
      id: "t-nl",
      country: "NL",
      name: "Netherlands",
      rate: 21,
      eu: true,
      reduced: [{ name: "Food", rate: 9 }],
    },
    { id: "t-at", country: "AT", name: "Austria", rate: 20, eu: true },
    {
      id: "t-gb",
      country: "GB",
      name: "United Kingdom",
      rate: 20,
      taxId: "GB987654321",
    },
    {
      id: "t-ca",
      country: "US",
      name: "United States",
      region: "California",
      rate: 7.25,
    },
  ],
}

export const SEGMENTS: CustomerSegment[] = [
  { id: "vip", label: "VIP" },
  { id: "returning", label: "Returning" },
  { id: "new", label: "New this month" },
  { id: "at_risk", label: "At risk" },
  { id: "subscribers", label: "E-mail subscribers" },
]

export const SHOP_CUSTOMERS: ShopCustomer[] = CUSTOMERS.map((c, i) => {
  const orders = ORDERS.filter((o) => o.customer.id === c.id)
  const spent = 18000 + ((i * 7919) % 160000)
  const count = Math.max(1, orders.length + (i % 4))
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    createdAt: c.createdAt,
    ordersCount: count,
    totalSpent: spent,
    lastOrderAt: orders[0]?.createdAt ?? daysAgo(40 + i * 3),
    location: `${c.address.city}, US`,
    marketing: {
      email: c.marketing ? "subscribed" : i % 5 === 0 ? "pending" : "not_asked",
      sms: i % 3 === 0 ? "subscribed" : "not_asked",
      updatedAt: daysAgo(30 + i),
    },
    segments: [
      ...(spent > 120000 ? ["vip"] : []),
      ...(count > 1 ? ["returning"] : []),
      ...(i > 13 ? ["new"] : []),
      ...(i % 6 === 5 ? ["at_risk"] : []),
      ...(c.marketing ? ["subscribers"] : []),
    ],
    tags: c.tags,
    addresses: [{ ...c.address, id: `${c.id}-a1`, default: true }],
    note: i === 0 ? "Prefers deliveries after 5 pm." : undefined,
    taxExempt: c.tags.includes("wholesale"),
  }
})

export const COLLECTION_PRODUCTS: CollectionProduct[] = CATALOG.map((p) => ({
  id: p.id,
  name: p.name,
  imageUrl: p.images[0],
  price: p.price,
  compareAt: p.compareAt,
  type: p.type,
  vendor: p.vendor,
  tags: p.tags,
  stock: p.stock,
  sales: p.sales,
  createdAt: p.createdAt,
}))

/** 180 days of shop analytics, oldest first, with a weekly rhythm and slow growth. */
export const SHOP_DAYS: ShopDay[] = Array.from({ length: 180 }, (_, i) => {
  const daysBack = 179 - i
  const date = daysAgo(daysBack).slice(0, 10)
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
  const season = 1 + i / 360 + (weekday === 0 || weekday === 6 ? 0.35 : 0)
  const sessions = Math.round((900 + between(-120, 160)) * season)
  const carts = Math.round(sessions * (0.11 + rand() * 0.03))
  const checkouts = Math.round(carts * (0.52 + rand() * 0.1))
  const orders = Math.round(checkouts * (0.58 + rand() * 0.1))
  const online = orders * between(7200, 9400)
  const pos = Math.round(online * (0.18 + rand() * 0.08))
  const market = Math.round(online * (0.08 + rand() * 0.05))
  return {
    date,
    sessions,
    carts,
    checkouts,
    orders,
    sales: online + pos + market,
    channels: { "Online store": online, POS: pos, Marketplace: market },
  }
})

export const TOP_PRODUCTS: TopProduct[] = [...CATALOG]
  .sort((a, b) => b.sales * b.price - a.sales * a.price)
  .map((p) => ({
    id: p.id,
    name: p.name,
    imageUrl: p.images[0],
    units: Math.round(p.sales / 6),
    sales: Math.round(p.sales / 6) * p.price,
  }))

/** The admin pages of the shop blocks. */
export const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", key: "dashboard" },
  { href: "/admin/orders", label: "Orders", key: "orders" },
  { href: "/admin/products", label: "Products", key: "products" },
  { href: "/admin/inventory", label: "Inventory", key: "inventory" },
  { href: "/admin/discounts", label: "Discounts", key: "discounts" },
] as const

/** The header of the shop admin blocks: brand and the admin navigation. */
export function ShopAdminHeader({
  current,
}: {
  current: (typeof ADMIN_NAV)[number]["key"]
}) {
  return (
    <SiteHeader
      brand={
        <>
          <StoreIcon className="size-5" /> Northwind Admin
        </>
      }
      nav={ADMIN_NAV.map((n) => ({
        href: n.href,
        label: n.label,
        current: n.key === current,
      }))}
      linkAs={MockLink}
    />
  )
}
