// Deterministic mock data of the storefront examples and blocks, built on the Northwind Goods
// catalogue in examples/commerce.tsx. Names are fictional, domains end in .example.
import * as React from "react"

import type {
  AccountOrder,
  AccountSubscription,
  SavedAddress,
  SavedPaymentMethod,
} from "@/components/opngw/storefront-account"
import type { StorefrontCartLine } from "@/components/opngw/cart-drawer"
import type { CollectionFacet } from "@/components/opngw/collection-page"
import type { ApplyCodeResult } from "@/components/opngw/gift-card-input"
import type { ConfirmedOrder } from "@/components/opngw/order-confirmation"
import type { Shipment } from "@/components/opngw/order-tracking"
import type { CompareAttribute } from "@/components/opngw/product-compare"
import type { ProductReview } from "@/components/opngw/product-reviews"
import type { MeasureTip, SizeChart } from "@/components/opngw/size-guide"
import type {
  AddressAutocompleteProps,
  CheckoutAddress,
  CheckoutPaymentOption,
  ShippingRate,
} from "@/components/opngw/storefront-checkout"
import type { StorefrontProduct } from "@/components/opngw/storefront-product-card"
import type { StorefrontSearchResults } from "@/components/opngw/storefront-search"
import type {
  ProductOption,
  ProductVariantStock,
} from "@/components/opngw/variant-picker"
import { StoreIcon } from "lucide-react"

import { MockLink } from "@/blocks/mock"
import { CardInput } from "@/components/opngw/card-input"
import { CartButton, CartDrawer } from "@/components/opngw/cart-drawer"
import { ConsentBanner } from "@/components/opngw/consent-banner"
import { ProductCarousel } from "@/components/opngw/product-carousel"
import { SiteHeader } from "@/components/opngw/site-header"
import { StorefrontSearch } from "@/components/opngw/storefront-search"
import {
  CATALOG,
  COLLECTIONS,
  img,
  type CatalogProduct,
} from "@/examples/commerce"

export { CURRENCY, LOCALE, TODAY } from "@/examples/commerce"

/** A catalogue product as storefront cards show it. */
export function toStorefront(p: CatalogProduct): StorefrontProduct {
  return {
    id: p.id,
    name: p.name,
    href: `#/products/${p.slug}`,
    price: p.price,
    compareAt: p.compareAt,
    images:
      p.images.length > 1
        ? p.images
        : [
            p.images[0]!,
            ...CATALOG.filter(
              (x) => x.collection === p.collection && x.id !== p.id
            )
              .slice(0, 1)
              .map((x) => x.images[0]!),
          ],
    vendor: p.vendor,
    description:
      p.description || `${p.type} from the ${p.collection} collection.`,
    rating: p.rating,
    reviewCount: p.reviews,
    badge: p.tags.includes("new")
      ? "New"
      : p.sales > 800
        ? "Bestseller"
        : undefined,
    soldOut: p.stock === 0,
    swatches: p.colors,
    sizes: p.sizes?.map((s, i) => ({
      value: s,
      available: !(p.id === "p1" && i === 0),
    })),
  }
}

export const STORE_PRODUCTS = CATALOG.map(toStorefront)
export const storeProduct = (id: string) =>
  STORE_PRODUCTS.find((p) => p.id === id)!

const COLOR_HEX: Record<string, string> = {
  Sand: "#a8896b",
  Navy: "#2f4a75",
  White: "#f5f5f4",
  Slate: "#4f6d85",
  Rust: "#d9822b",
  Sage: "#4e7d63",
  Chalk: "#e7e5e4",
}

/** The facets of the "All products" collection. */
export const FACETS: CollectionFacet[] = [
  {
    id: "availability",
    label: "Availability",
    type: "toggle",
    options: [{ value: "1", label: "In stock only" }],
  },
  { id: "price", label: "Price", type: "price", min: 0, max: 20000 },
  {
    id: "type",
    label: "Product type",
    type: "list",
    options: [...new Set(CATALOG.map((p) => p.type))].map((t) => ({
      value: t,
      label: t,
    })),
  },
  {
    id: "color",
    label: "Colour",
    type: "swatch",
    options: Object.entries(COLOR_HEX).map(([name, hex]) => ({
      value: name,
      label: name,
      hex,
    })),
  },
  {
    id: "size",
    label: "Size",
    type: "size",
    options: [
      "XS",
      "S",
      "M",
      "L",
      "XL",
      "40",
      "41",
      "42",
      "43",
      "44",
      "45",
    ].map((s) => ({ value: s, label: s })),
  },
  {
    id: "rating",
    label: "Rating",
    type: "rating",
    collapsed: true,
    options: [
      { value: "4", label: "4" },
      { value: "3", label: "3" },
    ],
  },
  {
    id: "collection",
    label: "Collection",
    type: "list",
    collapsed: true,
    options: COLLECTIONS.map((c) => ({ value: c.id, label: c.name })),
  },
]

/** The facet values of a storefront product. */
export function facetValues(p: StorefrontProduct, facet: string): string[] {
  const c = CATALOG.find((x) => x.id === p.id)!
  switch (facet) {
    case "availability":
      return c.stock > 0 ? ["1"] : []
    case "type":
      return [c.type]
    case "color":
      return c.colors?.map((x) => x.name) ?? []
    case "size":
      return c.sizes ?? []
    case "collection":
      return [c.collection]
    default:
      return []
  }
}

export const SORTERS = {
  "best-selling": (a: StorefrontProduct, b: StorefrontProduct) =>
    CATALOG.find((x) => x.id === b.id)!.sales -
    CATALOG.find((x) => x.id === a.id)!.sales,
  newest: (a: StorefrontProduct, b: StorefrontProduct) =>
    CATALOG.find((x) => x.id === b.id)!.createdAt.localeCompare(
      CATALOG.find((x) => x.id === a.id)!.createdAt
    ),
}

/** The options of the linen shirt and its 15 variants (stock per colour and size). */
export const SHIRT_OPTIONS: ProductOption[] = [
  {
    name: "Colour",
    display: "swatch",
    values: [
      { value: "Sand", swatch: "#a8896b", image: img("linen-shirt") },
      { value: "Navy", swatch: "#2f4a75", image: img("linen-shirt-2") },
      { value: "White", swatch: "#f5f5f4", image: img("linen-shirt-3") },
    ],
  },
  {
    name: "Size",
    display: "buttons",
    values: ["XS", "S", "M", "L", "XL"].map((value) => ({ value })),
  },
]

export const SHIRT_VARIANTS: ProductVariantStock[] = [
  "Sand",
  "Navy",
  "White",
].flatMap((color, ci) =>
  ["XS", "S", "M", "L", "XL"].map((size, si) => ({
    id: `v-${color}-${size}`,
    options: { Colour: color, Size: size },
    stock: (ci * 7 + si * 5) % 13 === 0 ? 0 : ((ci + 1) * (si + 2)) % 11,
    available: !(color === "White" && size === "XL"),
  }))
)

const REVIEW_TEXT = [
  [
    "Perfect summer shirt",
    "Light, breathable and it really does get softer after every wash. The fit is relaxed without being boxy.",
  ],
  [
    "Lovely fabric",
    "The linen feels substantial and the buttons are a nice touch. I sized down and it fits well.",
  ],
  [
    "Runs a little large",
    "Great quality but I'd recommend ordering one size smaller than usual if you like a closer fit.",
  ],
  [
    "Creases, as linen does",
    "Beautiful colour. It creases quickly, which I expected — just something to know if you need a crisp look.",
  ],
  [
    "My new favourite",
    "Bought it in navy and sand. Wear them all the time, at work and at the weekend.",
  ],
  [
    "Colour slightly different",
    "The sand is a bit more yellow than in the photos. Still a good shirt.",
  ],
  [
    "Excellent",
    "Fast delivery and well packaged. The shirt is exactly as described.",
  ],
  [
    "Not for me",
    "The cut was too wide on the shoulders for my build. Returned without any trouble.",
  ],
]
const AUTHORS = [
  "Mara K.",
  "Jonas P.",
  "Ines W.",
  "Theo B.",
  "Lea M.",
  "Sam R.",
  "Noor A.",
  "Felix D.",
  "Clara S.",
  "Ben O.",
]

export const REVIEWS: ProductReview[] = Array.from({ length: 18 }, (_, i) => {
  const [title, body] = REVIEW_TEXT[i % REVIEW_TEXT.length]!
  const rating = [5, 5, 4, 4, 5, 3, 5, 2, 4, 5, 1, 4, 5, 3, 4, 5, 5, 4][i]!
  const day = String(28 - i).padStart(2, "0")
  return {
    id: `r${i + 1}`,
    author: AUTHORS[i % AUTHORS.length]!,
    rating,
    title,
    body,
    date: `2026-${i < 9 ? "11" : "10"}-${day}`,
    verified: i % 3 !== 2,
    variant: `${["Sand", "Navy", "White"][i % 3]}, ${["S", "M", "L"][i % 3]}`,
    photos:
      i % 4 === 0 ? [img("linen-shirt-2"), img("linen-shirt-3")] : undefined,
    helpful: (i * 7) % 23,
    unhelpful: i % 4,
    reply:
      i === 3
        ? {
            author: "Northwind Goods",
            body: "Thanks for the honest review! A light steam takes most creases out in a minute.",
            date: "2026-11-26",
          }
        : undefined,
  }
})

export const SIZE_CHART: SizeChart = {
  measurements: ["Chest", "Waist", "Length"],
  rows: [
    { size: "XS", values: [[84, 88], [70, 74], 70] },
    { size: "S", values: [[89, 94], [75, 80], 72] },
    { size: "M", values: [[95, 100], [81, 86], 74] },
    { size: "L", values: [[101, 107], [87, 93], 76] },
    { size: "XL", values: [[108, 115], [94, 101], 78] },
  ],
}

export const MEASURE_TIPS: MeasureTip[] = [
  {
    name: "Chest",
    description:
      "Measure around the fullest part of your chest, keeping the tape horizontal.",
  },
  {
    name: "Waist",
    description:
      "Measure around your natural waistline, just above the belly button.",
  },
  {
    name: "Length",
    description: "From the highest point of the shoulder down to the hem.",
  },
]

export const COMPARE_ATTRIBUTES: CompareAttribute[] = [
  {
    group: "Material",
    name: "Main fabric",
    values: { p6: "Mesh, rubber", p7: "Recycled nylon", p9: "Cotton denim" },
  },
  {
    group: "Material",
    name: "Waterproof",
    values: { p6: false, p7: true, p9: false },
  },
  {
    group: "Material",
    name: "Recycled content",
    values: { p6: "30%", p7: "100%", p9: "20%" },
  },
  {
    group: "Fit",
    name: "Fit",
    values: { p6: "True to size", p7: "Regular", p9: "Regular" },
  },
  {
    group: "Fit",
    name: "Sizes",
    values: { p6: "40–45", p7: "XS–XL", p9: "XS–XL" },
  },
  {
    group: "Care",
    name: "Machine washable",
    values: { p6: true, p7: true, p9: true },
  },
  {
    group: "Care",
    name: "Warranty",
    values: { p6: "1 year", p7: "2 years", p9: "1 year" },
  },
]

export const COUNTRIES = [
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "DE", name: "Germany" },
  { code: "GB", name: "United Kingdom" },
  { code: "FR", name: "France" },
]

export const SHIPPING_RATES: ShippingRate[] = [
  { id: "standard", label: "Standard", eta: "4–6 business days", price: 0 },
  { id: "express", label: "Express", eta: "1–2 business days", price: 1490 },
  {
    id: "pickup",
    label: "Pick up in store",
    description: "Northwind Goods, 12 Harbour St",
    price: 0,
    eta: "Ready tomorrow",
  },
]

const brandMark = (text: string) => (
  <span className="rounded border bg-background px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase">
    {text}
  </span>
)

export const PAYMENT_OPTIONS: CheckoutPaymentOption[] = [
  {
    id: "card",
    label: "Credit card",
    icon: (
      <span className="flex gap-1">
        {brandMark("Visa")}
        {brandMark("MC")}
        {brandMark("Amex")}
      </span>
    ),
    content: <CardInput withName now={new Date("2026-11-20T00:00:00Z")} />,
  },
  {
    id: "wallet",
    label: "PayLater wallet",
    description: "You'll be redirected to complete the purchase.",
    icon: brandMark("Wallet"),
  },
  {
    id: "invoice",
    label: "Invoice",
    description: "Pay within 14 days.",
    icon: brandMark("Inv"),
  },
]

/** Express checkout buttons (fictional wallets). */
export function ExpressButtons({ onPay }: { onPay?: () => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {[
        ["QuickPay", "bg-foreground text-background"],
        ["PayLater", "bg-[#ffc439] text-black"],
        ["OnePass", "bg-[#5a31f4] text-white"],
      ].map(([name, cls]) => (
        <button
          key={name}
          type="button"
          onClick={onPay}
          className={`h-11 rounded-lg text-sm font-semibold ${cls}`}
        >
          {name}
        </button>
      ))}
    </div>
  )
}

const STREETS: Partial<CheckoutAddress>[] = [
  {
    address1: "12 Harbour Street",
    postalCode: "94107",
    city: "San Francisco",
    region: "CA",
    country: "US",
  },
  {
    address1: "120 Harbour Road",
    postalCode: "02110",
    city: "Boston",
    region: "MA",
    country: "US",
  },
  {
    address1: "8 Hafenstraße",
    postalCode: "20457",
    city: "Hamburg",
    country: "DE",
  },
  {
    address1: "44 Market Lane",
    postalCode: "M5V 2T6",
    city: "Toronto",
    region: "ON",
    country: "CA",
  },
]

/** A tiny address autocomplete for the checkout's slot (a fictional address list). */
export function AddressAutocompleteDemo(props: AddressAutocompleteProps) {
  const [focus, setFocus] = React.useState(false)
  const q = props.value.trim().toLowerCase()
  const hits =
    q.length >= 2
      ? STREETS.filter((s) =>
          `${s.address1} ${s.city}`.toLowerCase().includes(q)
        )
      : []
  return (
    <div className="relative">
      <input
        id={props.id}
        value={props.value}
        placeholder={props.placeholder}
        aria-invalid={props["aria-invalid"] || undefined}
        autoComplete="off"
        role="combobox"
        aria-expanded={focus && hits.length > 0}
        aria-controls={`${props.id}-list`}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        onChange={(e) => props.onValueChange(e.target.value)}
        className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
      />
      {focus && hits.length > 0 && (
        <ul
          id={`${props.id}-list`}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 rounded-lg border bg-popover p-1 shadow-md"
        >
          {hits.map((h) => (
            <li
              key={h.address1}
              role="option"
              aria-selected={false}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                props.onSelect(h)
                setFocus(false)
              }}
              className="cursor-pointer rounded-md px-2 py-1.5 text-sm hover:bg-muted"
            >
              {h.address1}
              <span className="text-muted-foreground">
                {" "}
                · {h.postalCode} {h.city}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Codes of the demo: WELCOME10 (10 % off), FREESHIP and gift card 6006 1234 5678 9012. */
export function applyDemoCode(code: string, subtotal: number): ApplyCodeResult {
  const c = code.replace(/\s/g, "")
  if (c === "WELCOME10")
    return {
      ok: true,
      applied: {
        code: "WELCOME10",
        kind: "discount",
        amount: Math.round(subtotal * 0.1),
        description: "10% off your first order",
      },
    }
  if (c === "SAVE5")
    return {
      ok: true,
      applied: {
        code: "SAVE5",
        kind: "discount",
        amount: 500,
        description: "$5 off",
      },
    }
  if (c === "6006123456789012")
    return {
      ok: true,
      applied: {
        code: "6006 1234 5678 9012",
        kind: "gift-card",
        amount: Math.min(2500, subtotal),
        balance: 2500 - Math.min(2500, subtotal),
      },
    }
  return { ok: false, error: "This code is not valid or has expired." }
}

/** A cart line for a product (and size). */
export function lineFor(
  productId: string,
  quantity = 1,
  variant?: string
): StorefrontCartLine {
  const p = CATALOG.find((x) => x.id === productId)!
  return {
    id: `${productId}${variant ? `-${variant}` : ""}`,
    productId,
    name: p.name,
    href: `#/products/${p.slug}`,
    image: p.images[0],
    variant,
    price: p.price,
    compareAt: p.compareAt,
    quantity,
    max: p.stock || undefined,
  }
}

export const CART_LINES: StorefrontCartLine[] = [
  lineFor("p1", 1, "Sand / M"),
  lineFor("p2", 2, "Slate"),
  lineFor("p12", 1),
]

/** Cart state for the examples: add, set quantity, remove. */
export function useDemoCart(initial: StorefrontCartLine[] = CART_LINES) {
  const [lines, setLines] = React.useState(initial)
  return {
    lines,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    add: (productId: string, variant?: string, quantity = 1) =>
      setLines((ls) => {
        const line = lineFor(productId, quantity, variant)
        const found = ls.find((l) => l.id === line.id)
        return found
          ? ls.map((l) =>
              l.id === line.id
                ? {
                    ...l,
                    quantity: Math.min(l.max ?? 99, l.quantity + quantity),
                  }
                : l
            )
          : [...ls, line]
      }),
    setQuantity: (id: string, quantity: number) =>
      setLines((ls) => ls.map((l) => (l.id === id ? { ...l, quantity } : l))),
    remove: (id: string) => setLines((ls) => ls.filter((l) => l.id !== id)),
    clear: () => setLines([]),
  }
}

const SUGGESTIONS = [
  "linen shirt",
  "linen",
  "rain jacket",
  "merino beanie",
  "gift card",
  "notebook",
  "denim jacket",
  "steel bottle",
]

/** Instant results of the demo search over the catalogue. */
export function searchCatalog(query: string): StorefrontSearchResults {
  const q = query.trim().toLowerCase()
  if (!q) return {}
  const products = STORE_PRODUCTS.filter((p) => {
    const c = CATALOG.find((x) => x.id === p.id)!
    return `${p.name} ${c.type} ${c.tags.join(" ")}`.toLowerCase().includes(q)
  })
  return {
    suggestions: SUGGESTIONS.filter((s) => s.includes(q) && s !== q).slice(
      0,
      4
    ),
    products: products.slice(0, 5),
    collections: COLLECTIONS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        products.some(
          (p) => CATALOG.find((x) => x.id === p.id)!.collection === c.id
        )
    )
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        title: c.name,
        href: `#/collections/${c.id}`,
        count: CATALOG.filter((p) => p.collection === c.id).length,
      })),
    pages: [
      { id: "shipping", title: "Shipping & returns", href: "#/pages/shipping" },
      { id: "care", title: "Linen care guide", href: "#/pages/care" },
    ].filter((p) => p.title.toLowerCase().includes(q)),
    total: products.length,
  }
}

export const SHIPMENT: Shipment = {
  orderNumber: "#1042",
  status: "out_for_delivery",
  carrier: "Parcelway",
  trackingNumber: "PW 4821 9930 1174",
  trackingUrl: "https://parcelway.example/track/PW48219930",
  eta: "2026-11-21",
  stageTimes: {
    ordered: "2026-11-17T14:05:00Z",
    packed: "2026-11-18T09:40:00Z",
    shipped: "2026-11-18T17:10:00Z",
    out_for_delivery: "2026-11-21T07:20:00Z",
  },
  events: [
    { at: "2026-11-17T14:05:00Z", description: "Order placed" },
    {
      at: "2026-11-18T09:40:00Z",
      description: "Packed at the warehouse",
      location: "Oakland, CA",
    },
    {
      at: "2026-11-18T17:10:00Z",
      description: "Handed to Parcelway",
      location: "Oakland, CA",
    },
    {
      at: "2026-11-19T03:55:00Z",
      description: "Arrived at sorting centre",
      location: "Sacramento, CA",
    },
    {
      at: "2026-11-20T22:30:00Z",
      description: "Arrived at delivery station",
      location: "San Francisco, CA",
    },
    {
      at: "2026-11-21T07:20:00Z",
      description: "Out for delivery",
      location: "San Francisco, CA",
    },
  ],
  items: [
    { name: "Linen shirt", image: img("linen-shirt"), quantity: 1 },
    { name: "Merino beanie", image: img("wool-beanie"), quantity: 2 },
  ],
}

export const DEMO_ADDRESS: CheckoutAddress = {
  firstName: "Avery",
  lastName: "Lind",
  address1: "12 Harbour Street",
  address2: "Apt 4B",
  postalCode: "94107",
  city: "San Francisco",
  region: "CA",
  country: "US",
}

export const CONFIRMED_ORDER: ConfirmedOrder = {
  number: "#1042",
  email: "avery@lind.example",
  placedAt: "2026-11-17T14:05:00Z",
  firstName: "Avery",
  lines: CART_LINES,
  subtotal: 14000,
  discount: 1400,
  shipping: 0,
  tax: 1008,
  total: 13608,
  shippingAddress: DEMO_ADDRESS,
  shippingMethod: "Standard · 4–6 business days",
  deliveryEstimate: ["2026-11-21", "2026-11-24"],
  paymentMethod: "Visa •••• 4242",
}

export const ACCOUNT_ORDERS: AccountOrder[] = [
  {
    id: "o1",
    number: "#1042",
    date: "2026-11-17",
    status: "shipped",
    total: 13608,
    itemCount: 4,
    images: [img("linen-shirt"), img("wool-beanie"), img("notebook")],
  },
  {
    id: "o2",
    number: "#1018",
    date: "2026-10-30",
    status: "delivered",
    total: 3400,
    itemCount: 1,
    images: [img("water-bottle")],
  },
  {
    id: "o3",
    number: "#0997",
    date: "2026-10-02",
    status: "delivered",
    total: 21800,
    itemCount: 2,
    images: [img("rain-jacket"), img("cotton-tee")],
  },
  {
    id: "o4",
    number: "#0951",
    date: "2026-08-21",
    status: "returned",
    total: 12900,
    itemCount: 1,
    images: [img("trail-sneaker")],
  },
  {
    id: "o5",
    number: "#1046",
    date: "2026-11-19",
    status: "processing",
    total: 8900,
    itemCount: 1,
    images: [img("desk-lamp")],
  },
]

export const SAVED_ADDRESSES: SavedAddress[] = [
  { id: "a1", isDefault: true, ...DEMO_ADDRESS },
  {
    id: "a2",
    firstName: "Avery",
    lastName: "Lind",
    company: "Lind Studio",
    address1: "300 Mission Street",
    postalCode: "94105",
    city: "San Francisco",
    region: "CA",
    country: "US",
  },
]

export const SAVED_PAYMENTS: SavedPaymentMethod[] = [
  {
    id: "pm1",
    brand: "Visa",
    last4: "4242",
    expMonth: 8,
    expYear: 2028,
    isDefault: true,
  },
  { id: "pm2", brand: "Mastercard", last4: "5100", expMonth: 9, expYear: 2026 },
  { id: "pm3", brand: "PayLater", account: "avery@lind.example" },
]

export const SUBSCRIPTIONS: AccountSubscription[] = [
  {
    id: "s1",
    product: "Dot-grid notebook",
    image: img("notebook"),
    quantity: 2,
    price: 1440,
    interval: "2 months",
    nextDate: "2026-12-01",
    status: "active",
  },
  {
    id: "s2",
    product: "Organic tee",
    image: img("cotton-tee"),
    variant: "White, M",
    quantity: 3,
    price: 2520,
    interval: "6 months",
    nextDate: "2027-02-14",
    status: "paused",
  },
  {
    id: "s3",
    product: "Stoneware mug",
    image: img("ceramic-mug"),
    quantity: 1,
    price: 2160,
    interval: "3 months",
    status: "cancelled",
  },
]

export const INTERVALS = ["1 month", "2 months", "3 months", "6 months"]

/** The cart state of `useDemoCart`. */
export type DemoCart = ReturnType<typeof useDemoCart>

/**
 * The storefront frame of the store blocks: header with navigation, overlay search, account and
 * bag button (opening the cart drawer with a free-shipping bar and cross-sells), a footer and the
 * consent bar. Links stay on the page.
 */
export function StoreShell({
  current,
  cart,
  cartOpen,
  onCartOpenChange,
  onCheckout,
  children,
}: {
  current: "shop" | "new" | "account"
  cart: DemoCart
  cartOpen: boolean
  onCartOpenChange: (open: boolean) => void
  onCheckout?: () => void
  children: React.ReactNode
}) {
  const [query, setQuery] = React.useState("")
  const [consent, setConsent] = React.useState(false)
  return (
    <div className="relative min-h-svh bg-background">
      <p className="bg-foreground py-1.5 text-center text-xs text-background">
        Free shipping on orders over $150 · 30-day returns
      </p>
      <SiteHeader
        brand={
          <>
            <StoreIcon className="size-5" /> Northwind Goods
          </>
        }
        nav={[
          {
            href: "/collections/all",
            label: "Shop",
            current: current === "shop",
          },
          {
            href: "/collections/new",
            label: "New in",
            current: current === "new",
          },
          {
            href: "/account",
            label: "Account",
            current: current === "account",
          },
        ]}
        linkAs={MockLink}
        actions={
          <div className="flex items-center gap-1">
            <StorefrontSearch
              variant="overlay"
              query={query}
              onQueryChange={setQuery}
              results={searchCatalog(query)}
              popular={["linen", "jacket", "gift card"]}
              onSubmit={() => undefined}
              onNavigate={() => undefined}
              locale="en-US"
              currency="USD"
            />
            <CartButton
              count={cart.count}
              onClick={() => onCartOpenChange(true)}
            />
          </div>
        }
      />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 lg:px-8">
        {children}
      </main>
      <footer className="mt-16 border-t">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:grid-cols-3 lg:px-8">
          <p className="font-medium text-foreground">Northwind Goods</p>
          <p>Shipping & returns · Size guide · Contact</p>
          <p>© 2026 Northwind Goods (fictional)</p>
        </div>
      </footer>
      <CartDrawer
        open={cartOpen}
        onOpenChange={onCartOpenChange}
        lines={cart.lines}
        onQuantityChange={cart.setQuantity}
        onRemove={cart.remove}
        onCheckout={() => {
          onCartOpenChange(false)
          onCheckout?.()
        }}
        freeShippingThreshold={15000}
        upsell={
          <ProductCarousel
            variant="compact"
            products={STORE_PRODUCTS.filter(
              (p) => !p.soldOut && !cart.lines.some((l) => l.productId === p.id)
            ).slice(0, 5)}
            onAddToCart={(id) => cart.add(id)}
          />
        }
      />
      <ConsentBanner
        open={!consent}
        onSave={() => setConsent(true)}
        variant="box"
      />
    </div>
  )
}
