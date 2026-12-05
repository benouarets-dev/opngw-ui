// Sample content of the page sections, the section catalog of the section picker and the page
// builder, and three complete pages. Every company, person, product, number and quote is fictional.
import type { PageSection } from "@/components/opngw/page-renderer"
import type { SectionAppBadge } from "@/components/opngw/section-app-badges"
import type { SectionBlogPost } from "@/components/opngw/section-blog"
import type { SectionContactChannel } from "@/components/opngw/section-contact"
import type { SectionContentBlock } from "@/components/opngw/section-content"
import type { SectionFaqItem } from "@/components/opngw/section-faq"
import type { SectionFeature } from "@/components/opngw/section-features"
import type { SectionFooterColumn } from "@/components/opngw/section-footer"
import type { SectionGalleryImage } from "@/components/opngw/section-gallery"
import type { SectionNavbarItem } from "@/components/opngw/section-navbar"
import type {
  SectionPricingRow,
  SectionPricingTier,
} from "@/components/opngw/section-pricing"
import type { SectionImage } from "@/components/opngw/section-shared"
import type { SectionStat } from "@/components/opngw/section-stats"
import type { SectionTeamMember } from "@/components/opngw/section-team"
import type { SectionTestimonial } from "@/components/opngw/section-testimonials"
import type { SectionTimelineItem } from "@/components/opngw/section-timeline"

const img = (file: string, alt: string): SectionImage => ({
  src: `/examples/cms/${file}`,
  alt,
})

// ---------------------------------------------------------------------------------------------
// Shared sample content (a fictional workflow automation product, "Relay")

export const LOGOS: SectionImage[] = [
  img("logo-1.svg", "Northwind"),
  img("logo-2.svg", "Lumen"),
  img("logo-3.svg", "Quartzly"),
  img("logo-4.svg", "Halcyon"),
  img("logo-5.svg", "Brightpath"),
  img("logo-6.svg", "Kestrel"),
  img("logo-7.svg", "Orbitra"),
  img("logo-8.svg", "Fernhill"),
]

export const NAV_ITEMS: SectionNavbarItem[] = [
  {
    label: "Product",
    columns: [
      {
        title: "Build",
        links: [
          {
            label: "Workflows",
            href: "#workflows",
            description: "Visual automation with branches",
            icon: "workflow",
          },
          {
            label: "Integrations",
            href: "#integrations",
            description: "200+ connectors",
            icon: "layers",
          },
          {
            label: "API",
            href: "#api",
            description: "Trigger runs from your code",
            icon: "code",
          },
        ],
      },
      {
        title: "Run",
        links: [
          {
            label: "Monitoring",
            href: "#monitoring",
            description: "Live runs and alerts",
            icon: "chart",
          },
          {
            label: "Security",
            href: "#security",
            description: "SSO, audit log, EU hosting",
            icon: "shield",
          },
          {
            label: "Data residency",
            href: "#residency",
            description: "Frankfurt and Helsinki",
            icon: "globe",
          },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "About", href: "#about", icon: "users" },
          {
            label: "Careers",
            href: "#careers",
            description: "We are hiring",
            icon: "rocket",
          },
        ],
      },
    ],
    feature: {
      title: "Relay 4.0 is here",
      description: "Branching, retries and a new run inspector.",
      href: "#changelog",
      image: img("cover-1.svg", ""),
    },
  },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "Docs", href: "#docs" },
]

export const FEATURES: SectionFeature[] = [
  {
    icon: "zap",
    title: "Instant triggers",
    description:
      "Start workflows from webhooks, schedules, form submissions or database changes within milliseconds.",
    image: img("cover-2.svg", "Trigger settings of a workflow"),
    bullets: [
      "Webhooks with signatures",
      "Cron schedules in any time zone",
      "Change data capture",
    ],
  },
  {
    icon: "workflow",
    title: "Visual branches",
    description:
      "Model approvals, fallbacks and parallel steps on a canvas your whole team understands.",
    image: img("cover-3.svg", "A workflow with two branches"),
    bullets: ["If / else and switch", "Parallel steps", "Human approvals"],
  },
  {
    icon: "shield",
    title: "Secure by default",
    description:
      "Secrets stay encrypted, every run is audited, and data never leaves the EU.",
    image: img("cover-4.svg", "Audit log of a workflow"),
    bullets: ["SSO and SCIM", "Audit log export", "EU data residency"],
  },
  {
    icon: "chart",
    title: "Run insights",
    description:
      "See duration, failures and cost per step, and replay any run with one click.",
    image: img("cover-5.svg", "Run inspector with a timeline"),
    bullets: ["Step timings", "Replays", "Alerts to chat"],
  },
  {
    icon: "layers",
    title: "200+ integrations",
    description:
      "Connect your CRM, billing, support and data warehouse without writing glue code.",
    image: img("cover-6.svg", "Integration catalogue"),
  },
  {
    icon: "code",
    title: "Code when you need it",
    description:
      "Drop into TypeScript or Python steps with typed inputs and outputs.",
    image: img("cover-7.svg", "A code step in the editor"),
  },
]

export const STATS: SectionStat[] = [
  { value: "12M", label: "Runs per month" },
  { value: "99.98%", label: "Uptime last 12 months" },
  { value: "3,400", label: "Teams" },
  { value: "48 ms", label: "Median trigger latency" },
]

export const TESTIMONIALS: SectionTestimonial[] = [
  {
    quote:
      "We replaced four brittle cron jobs and a queue with three Relay workflows. On-call has been quiet ever since.",
    name: "Maren Holt",
    role: "Head of Platform, Northwind",
    avatar: "/examples/cms/avatar-1.svg",
    rating: 5,
    logo: img("logo-1.svg", "Northwind"),
  },
  {
    quote:
      "The run inspector alone saved us days of debugging in the first month.",
    name: "Tobias Lind",
    role: "Engineering Manager, Quartzly",
    avatar: "/examples/cms/avatar-2.svg",
    rating: 5,
  },
  {
    quote:
      "Our finance team builds their own approval flows now. Engineering only reviews them.",
    name: "Aiko Brandt",
    role: "COO, Halcyon",
    avatar: "/examples/cms/avatar-3.svg",
    rating: 4,
  },
  {
    quote:
      "EU hosting and an audit log were must-haves for us. Relay had both on day one.",
    name: "Jonas Weber",
    role: "CISO, Brightpath",
    avatar: "/examples/cms/avatar-4.svg",
    rating: 5,
  },
  {
    quote: "Onboarding took an afternoon. The templates are genuinely useful.",
    name: "Lea Novak",
    role: "Operations Lead, Kestrel",
    avatar: "/examples/cms/avatar-5.svg",
    rating: 5,
  },
  {
    quote:
      "Retries with backoff and dead-letter queues out of the box — exactly what we kept rebuilding.",
    name: "Samir Okafor",
    role: "Staff Engineer, Orbitra",
    avatar: "/examples/cms/avatar-6.svg",
    rating: 4,
  },
]

export const TIERS: SectionPricingTier[] = [
  {
    id: "free",
    name: "Free",
    description: "For side projects and trying things out.",
    price: { monthly: "€0", yearly: "€0" },
    unit: "forever",
    features: ["1,000 runs / month", "5 workflows", "Community support"],
    cta: { label: "Start for free", href: "#signup" },
  },
  {
    id: "team",
    name: "Team",
    description: "For teams that automate real work.",
    price: { monthly: "€49", yearly: "€39" },
    unit: "per month",
    features: [
      "50,000 runs / month",
      "Unlimited workflows",
      "Branches and approvals",
      "Email support",
    ],
    cta: { label: "Start trial", href: "#trial" },
    highlighted: true,
    badge: "Most popular",
  },
  {
    id: "business",
    name: "Business",
    description: "For companies with compliance needs.",
    price: { monthly: "€199", yearly: "€159" },
    unit: "per month",
    features: [
      "500,000 runs / month",
      "SSO and SCIM",
      "Audit log export",
      "Priority support",
    ],
    cta: { label: "Start trial", href: "#trial" },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Dedicated capacity and a contract that fits.",
    price: { monthly: "Custom" },
    features: [
      "Unlimited runs",
      "Dedicated region",
      "99.99% SLA",
      "Named engineer",
    ],
    cta: { label: "Talk to sales", href: "#sales" },
  },
]

export const PRICING_ROWS: SectionPricingRow[] = [
  {
    group: "Usage",
    feature: "Runs per month",
    values: ["1,000", "50,000", "500,000", "Unlimited"],
  },
  {
    group: "Usage",
    feature: "Workflows",
    values: ["5", "Unlimited", "Unlimited", "Unlimited"],
  },
  {
    group: "Features",
    feature: "Branches and approvals",
    values: [false, true, true, true],
  },
  {
    group: "Features",
    feature: "Code steps",
    values: [true, true, true, true],
  },
  {
    group: "Security",
    feature: "SSO and SCIM",
    values: [false, false, true, true],
  },
  {
    group: "Security",
    feature: "Audit log export",
    values: [false, false, true, true],
  },
  {
    group: "Support",
    feature: "Response time",
    values: ["—", "1 business day", "4 hours", "1 hour"],
  },
]

export const FAQ: SectionFaqItem[] = [
  {
    question: "What counts as a run?",
    answer:
      "One execution of a workflow from its trigger to its last step. Retries of a failed step do not count as new runs.",
  },
  {
    question: "Where is my data stored?",
    answer:
      "In Frankfurt by default. Business and Enterprise plans can choose Helsinki as well.",
  },
  {
    question: "Can I self-host Relay?",
    answer:
      "Enterprise customers can run the runner in their own cloud while the editor stays managed.",
  },
  {
    question: "Do you offer discounts for non-profits?",
    answer:
      "Yes — 50% on Team and Business. Write to us from your organisation's address.",
  },
  {
    question: "How do I cancel?",
    answer:
      "In the billing settings, any time. Your plan stays active until the end of the period.",
  },
  {
    question: "Is there an API?",
    answer:
      "Everything in the editor is available through a REST API and typed SDKs for TypeScript and Python.",
  },
]

export const TEAM: SectionTeamMember[] = [
  {
    name: "Ida Marquardt",
    role: "Co-founder & CEO",
    image: "/examples/cms/portrait-1.svg",
    bio: "Previously led platform teams at two logistics companies.",
    links: [{ label: "LinkedIn", href: "#ida" }],
  },
  {
    name: "Elias Brenner",
    role: "Co-founder & CTO",
    image: "/examples/cms/portrait-2.svg",
    bio: "Builds distributed schedulers and too many keyboards.",
    links: [{ label: "GitHub", href: "#elias" }],
  },
  {
    name: "Noor Haddad",
    role: "Head of Design",
    image: "/examples/cms/portrait-3.svg",
    bio: "Turns complex systems into calm interfaces.",
    links: [{ label: "Website", href: "#noor" }],
  },
  {
    name: "Felix Andersen",
    role: "Head of Customer Success",
    image: "/examples/cms/portrait-4.svg",
    bio: "Has onboarded more than 800 teams.",
    links: [{ label: "LinkedIn", href: "#felix" }],
  },
]

export const POSTS: SectionBlogPost[] = [
  {
    title: "Designing retries that do not wake you up at night",
    href: "#post-1",
    excerpt:
      "Backoff, jitter and dead-letter queues explained with real incidents from our own runners.",
    image: img("cover-8.svg", ""),
    category: "Engineering",
    date: "2026-11-18",
    readingTime: "8 min",
    author: { name: "Elias Brenner", avatar: "/examples/cms/avatar-2.svg" },
  },
  {
    title: "How Halcyon's finance team automated approvals",
    href: "#post-2",
    excerpt: "From spreadsheets to a two-step approval workflow in one week.",
    image: img("cover-9.svg", ""),
    category: "Customers",
    date: "2026-11-04",
    readingTime: "5 min",
    author: { name: "Felix Andersen", avatar: "/examples/cms/avatar-4.svg" },
  },
  {
    title: "Relay 4.0: branches, retries and the run inspector",
    href: "#post-3",
    excerpt: "Everything new in our biggest release so far.",
    image: img("cover-10.svg", ""),
    category: "Product",
    date: "2026-10-21",
    readingTime: "4 min",
    author: { name: "Ida Marquardt", avatar: "/examples/cms/avatar-1.svg" },
  },
  {
    title: "Why we host in the EU only",
    href: "#post-4",
    excerpt: "Data residency, latency and the trade-offs we accepted.",
    image: img("cover-11.svg", ""),
    category: "Company",
    date: "2026-10-02",
    readingTime: "6 min",
    author: { name: "Ida Marquardt", avatar: "/examples/cms/avatar-1.svg" },
  },
]

export const TIMELINE: SectionTimelineItem[] = [
  {
    date: "2022",
    title: "The first runner",
    description: "Two founders, one cron replacement for a logistics client.",
    icon: "rocket",
  },
  {
    date: "2023",
    title: "Public beta",
    description: "400 teams joined in the first three months.",
    icon: "users",
  },
  {
    date: "2024",
    title: "Seed round",
    description: "€6M to build the visual editor and EU regions.",
    icon: "star",
  },
  {
    date: "2025",
    title: "Relay 3.0",
    description: "Code steps, typed SDKs and the integration catalogue.",
    icon: "code",
  },
  {
    date: "2026",
    title: "Relay 4.0",
    description: "Branches, retries and the run inspector.",
    icon: "zap",
  },
]

export const STEPS: SectionTimelineItem[] = [
  {
    date: "Step 1",
    title: "Connect your tools",
    description: "Sign in to your CRM, billing and chat in a few clicks.",
    icon: "layers",
  },
  {
    date: "Step 2",
    title: "Pick a template",
    description: "Start from one of 120 workflows or a blank canvas.",
    icon: "workflow",
  },
  {
    date: "Step 3",
    title: "Test with real data",
    description: "Replay past events before you go live.",
    icon: "check",
  },
  {
    date: "Step 4",
    title: "Ship and monitor",
    description: "Alerts reach you in chat when something needs attention.",
    icon: "chart",
  },
]

export const GALLERY: SectionGalleryImage[] = [
  {
    src: "/examples/cms/cover-1.svg",
    alt: "Studio space with large windows",
    caption: "Our studio in Leipzig",
  },
  {
    src: "/examples/cms/portrait-1.svg",
    alt: "Team workshop",
    caption: "Design sprint",
  },
  {
    src: "/examples/cms/product-2.svg",
    alt: "Product detail",
    caption: "Hardware prototype",
  },
  {
    src: "/examples/cms/cover-3.svg",
    alt: "Conference talk",
    caption: "Talk at a meetup",
  },
  {
    src: "/examples/cms/portrait-3.svg",
    alt: "Portrait session",
    caption: "Brand shoot",
  },
  {
    src: "/examples/cms/cover-6.svg",
    alt: "Offsite by the lake",
    caption: "Summer offsite",
  },
]

export const CONTACT_CHANNELS: SectionContactChannel[] = [
  {
    icon: "mail",
    title: "Email",
    value: "hello@relay.example",
    href: "mailto:hello@relay.example",
    description: "We answer within one business day.",
  },
  {
    icon: "phone",
    title: "Phone",
    value: "+49 30 5550 1234",
    href: "tel:+493055501234",
    description: "Mon–Fri, 9:00–17:00 CET",
  },
  {
    icon: "map-pin",
    title: "Office",
    value: "Torstraße 140\n10119 Berlin",
    description: "Visits by appointment.",
  },
]

export const FOOTER_COLUMNS: SectionFooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Workflows", href: "#workflows" },
      { label: "Integrations", href: "#integrations" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Docs", href: "#docs" },
      { label: "API reference", href: "#api" },
      { label: "Status", href: "#status" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers" },
      { label: "Blog", href: "#blog" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#privacy" },
      { label: "Terms", href: "#terms" },
      { label: "Imprint", href: "#imprint" },
    ],
  },
]

const SOCIAL = [
  { label: "Mastodon", href: "#mastodon" },
  { label: "GitHub", href: "#github" },
  { label: "LinkedIn", href: "#linkedin" },
]

const LEGAL = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
  { label: "Imprint", href: "#imprint" },
]

export const CONTENT_BODY: SectionContentBlock[] = [
  {
    type: "paragraph",
    text: "Relay started as a replacement for a single cron job. Today it runs millions of workflows a month for teams across Europe, and the principle is still the same: automation should be boring, observable and easy to change.",
  },
  { type: "heading", text: "What we believe" },
  {
    type: "list",
    items: [
      "Every run can be explained after the fact.",
      "Failures are retried before anyone is paged.",
      "Your data stays in the region you chose.",
    ],
  },
  {
    type: "paragraph",
    text: "We publish our incident reports, our roadmap and the limits of the product, because trust is built on the details.",
  },
  {
    type: "quote",
    text: "Automation you cannot inspect is just another source of surprises.",
    cite: "Elias Brenner",
  },
]

export const APP_BADGES: SectionAppBadge[] = [
  { store: "app-store", href: "#ios" },
  { store: "google-play", href: "#android" },
]

export const DESKTOP_BADGES: SectionAppBadge[] = [
  {
    store: "macos",
    href: "#mac",
    note: "Version 4.2 · Apple silicon and Intel",
  },
  { store: "windows", href: "#windows", note: "Version 4.2 · Windows 11" },
  {
    store: "linux",
    href: "#linux",
    note: "Version 4.2 · .deb, .rpm, AppImage",
  },
]

const BRAND = {
  name: "Relay",
  description:
    "Workflow automation for teams that care about the details. Hosted in the EU.",
}

// ---------------------------------------------------------------------------------------------
// The catalog

/** An editable prop of a section in the page builder's side panel. */
export interface SectionField {
  name: string
  label: string
  kind:
    | "text"
    | "textarea"
    | "url"
    | "image"
    | "boolean"
    | "number"
    | "select"
    | "json"
  options?: { value: string; label: string }[]
}

/** A section type with its editable fields and its variants with complete sample props. */
export interface SectionCatalogEntry {
  type: string
  title: string
  description?: string
  fields: SectionField[]
  variants: { value: string; label: string; props: Record<string, unknown> }[]
}

const variantField = (variants: [string, string][]): SectionField => ({
  name: "variant",
  label: "Variant",
  kind: "select",
  options: variants.map(([value, label]) => ({ value, label })),
})

function entry(
  type: string,
  title: string,
  description: string,
  variants: [string, string][],
  base: Record<string, unknown>,
  fields: SectionField[],
  overrides: Record<string, Record<string, unknown>> = {}
): SectionCatalogEntry {
  return {
    type,
    title,
    description,
    fields: [variantField(variants), ...fields],
    variants: variants.map(([value, label]) => ({
      value,
      label,
      props: { ...base, ...overrides[value], variant: value },
    })),
  }
}

const HEADING_FIELDS: SectionField[] = [
  { name: "eyebrow", label: "Eyebrow", kind: "text" },
  { name: "title", label: "Title", kind: "text" },
  { name: "description", label: "Description", kind: "textarea" },
]

/** Every section type with its variants and sample props, for the picker and the page builder. */
export const SECTION_CATALOG: SectionCatalogEntry[] = [
  entry(
    "hero",
    "Hero",
    "The top of a page with a headline and calls to action.",
    [
      ["centered", "Centred"],
      ["split", "Split with image"],
      ["video", "With video"],
      ["form", "Email capture"],
      ["logos", "With logos"],
      ["gradient", "Gradient mesh"],
    ],
    {
      badge: { label: "Relay 4.0: branches and retries", href: "#changelog" },
      title: "Automate the busywork. Keep the control.",
      description:
        "Relay connects your tools and runs workflows you can see, test and replay — hosted in the EU.",
      actions: [
        { label: "Start for free", href: "#signup" },
        { label: "Book a demo", href: "#demo", kind: "secondary" },
      ],
      image: img("cover-1.svg", "The Relay workflow editor"),
    },
    [
      ...HEADING_FIELDS,
      { name: "image", label: "Image", kind: "image" },
      { name: "actions", label: "Actions", kind: "json" },
      { name: "logos", label: "Logos", kind: "json" },
    ],
    {
      centered: { image: undefined },
      logos: { image: undefined, logos: LOGOS.slice(0, 6) },
      video: { videoSrc: undefined },
      form: { formNote: "Free for 14 days. No credit card required." },
    }
  ),
  entry(
    "logo-cloud",
    "Logo cloud",
    "Customer and partner logos.",
    [
      ["row", "Row"],
      ["grid", "Grid"],
      ["marquee", "Marquee"],
      ["cards", "Cards"],
      ["split", "Split"],
    ],
    { title: "Trusted by 3,400 teams across Europe", logos: LOGOS },
    [
      { name: "title", label: "Title", kind: "text" },
      { name: "description", label: "Description", kind: "textarea" },
      { name: "logos", label: "Logos", kind: "json" },
    ]
  ),
  entry(
    "features",
    "Features",
    "What the product does.",
    [
      ["grid", "Icon grid"],
      ["cards", "Cards"],
      ["alternating", "Alternating rows"],
      ["bento", "Bento grid"],
      ["tabs", "Tabs"],
      ["comparison", "Comparison"],
    ],
    {
      eyebrow: "Features",
      title: "Everything you need to automate with confidence",
      description:
        "From the first trigger to the last retry, every step is visible.",
      items: FEATURES,
      columns: [
        { name: "Relay", highlight: true },
        { name: "Cron + scripts" },
        { name: "Other tools" },
      ],
      rows: [
        { feature: "Visual editor", values: [true, false, true] },
        {
          feature: "Retries with backoff",
          values: [true, false, "Paid add-on"],
        },
        { feature: "EU hosting", values: [true, true, false] },
        { feature: "Run replays", values: [true, false, false] },
        { feature: "Setup time", values: ["Minutes", "Days", "Hours"] },
      ],
    },
    [
      ...HEADING_FIELDS,
      { name: "items", label: "Items", kind: "json" },
      { name: "columns3", label: "Three columns", kind: "boolean" },
    ],
    {
      alternating: { items: FEATURES.slice(0, 3) },
      tabs: { items: FEATURES.slice(0, 4) },
      comparison: {
        title: "Relay compared",
        description: "How Relay stacks up against the usual alternatives.",
      },
    }
  ),
  entry(
    "stats",
    "Stats",
    "Key figures.",
    [
      ["row", "Row"],
      ["cards", "Cards"],
      ["split", "Split with image"],
      ["dividers", "Dividers"],
      ["inverted", "Inverted"],
    ],
    {
      title: "Built for scale, trusted in production",
      description: "Numbers from the last twelve months.",
      stats: STATS,
      image: img("cover-5.svg", "Run dashboard"),
    },
    [
      ...HEADING_FIELDS,
      { name: "stats", label: "Figures", kind: "json" },
      { name: "image", label: "Image", kind: "image" },
    ]
  ),
  entry(
    "testimonials",
    "Testimonials",
    "What customers say.",
    [
      ["grid", "Grid"],
      ["carousel", "Carousel"],
      ["single", "Single quote"],
      ["wall", "Wall of love"],
      ["split", "Split with photo"],
    ],
    {
      eyebrow: "Customers",
      title: "Teams ship more with less on-call",
      items: TESTIMONIALS,
      image: img("portrait-1.svg", "Maren Holt"),
    },
    [...HEADING_FIELDS, { name: "items", label: "Quotes", kind: "json" }],
    { split: { title: undefined } }
  ),
  entry(
    "pricing",
    "Pricing",
    "Plans and prices.",
    [
      ["cards", "Cards"],
      ["highlight", "Highlighted plan"],
      ["comparison", "With comparison"],
      ["simple", "Single plan"],
      ["enterprise", "With enterprise CTA"],
    ],
    {
      eyebrow: "Pricing",
      title: "Simple pricing that grows with you",
      description: "Start free. Upgrade when your workflows do.",
      tiers: TIERS.slice(0, 3),
      yearlyNote: "2 months free",
      rows: PRICING_ROWS,
      enterprise: {
        title: "Need more than Business?",
        description: "Dedicated capacity, custom contracts and a 99.99% SLA.",
        action: { label: "Talk to sales", href: "#sales" },
      },
    },
    [
      ...HEADING_FIELDS,
      { name: "yearlyNote", label: "Yearly note", kind: "text" },
      { name: "defaultYearly", label: "Yearly by default", kind: "boolean" },
      { name: "tiers", label: "Plans", kind: "json" },
    ],
    {
      comparison: { tiers: TIERS },
      simple: {
        tiers: [
          {
            ...TIERS[1],
            badge: undefined,
            highlighted: false,
            features: [...TIERS[1].features, "Unlimited users"],
          },
        ],
      },
      highlight: { tiers: TIERS.slice(0, 3) },
    }
  ),
  entry(
    "faq",
    "FAQ",
    "Frequently asked questions.",
    [
      ["accordion", "Accordion"],
      ["two-column", "Two columns"],
      ["split", "Split"],
      ["cards", "Cards"],
    ],
    {
      eyebrow: "FAQ",
      title: "Questions and answers",
      description: "Anything else? Our team answers within a day.",
      items: FAQ,
      actions: [
        { label: "Contact support", href: "#support", kind: "secondary" },
      ],
    },
    [
      ...HEADING_FIELDS,
      { name: "exclusive", label: "One open at a time", kind: "boolean" },
      { name: "items", label: "Questions", kind: "json" },
    ]
  ),
  entry(
    "cta",
    "Call to action",
    "A closing prompt.",
    [
      ["banner", "Banner"],
      ["split", "Split with image"],
      ["newsletter", "Newsletter"],
      ["card", "Gradient card"],
      ["simple", "Simple"],
    ],
    {
      title: "Ready to automate your first workflow?",
      description: "Start free in minutes. Bring your team when you are ready.",
      actions: [
        { label: "Start for free", href: "#signup" },
        { label: "Book a demo", href: "#demo", kind: "secondary" },
      ],
      image: img("cover-2.svg", "A workflow running"),
      note: "One email a month. Unsubscribe any time.",
    },
    [
      ...HEADING_FIELDS,
      { name: "image", label: "Image", kind: "image" },
      { name: "actions", label: "Actions", kind: "json" },
    ],
    {
      newsletter: {
        title: "The automation letter",
        description: "Patterns, templates and product news, once a month.",
      },
    }
  ),
  entry(
    "team",
    "Team",
    "The people behind it.",
    [
      ["grid", "Portrait grid"],
      ["cards", "Cards"],
      ["list", "List"],
      ["compact", "Compact"],
      ["split", "Split"],
    ],
    {
      eyebrow: "Team",
      title: "Small team, big runners",
      description:
        "We are 24 people in Berlin, Leipzig and remote across Europe.",
      members: TEAM,
    },
    [...HEADING_FIELDS, { name: "members", label: "Members", kind: "json" }],
    { split: { members: TEAM.slice(0, 3) } }
  ),
  entry(
    "blog",
    "Blog",
    "Latest posts.",
    [
      ["cards", "Cards"],
      ["featured", "Featured"],
      ["list", "List"],
      ["minimal", "Minimal"],
      ["horizontal", "Horizontal cards"],
    ],
    {
      eyebrow: "Blog",
      title: "From the team",
      description: "Engineering notes, customer stories and product news.",
      posts: POSTS,
      actions: [{ label: "All posts", href: "#blog", kind: "secondary" }],
    },
    [
      ...HEADING_FIELDS,
      {
        name: "locale",
        label: "Date locale",
        kind: "select",
        options: [
          { value: "en", label: "English" },
          { value: "de", label: "German" },
        ],
      },
      { name: "posts", label: "Posts", kind: "json" },
    ],
    { cards: { posts: POSTS.slice(0, 3) } }
  ),
  entry(
    "contact",
    "Contact",
    "A contact form and ways to reach you.",
    [
      ["split", "Form and details"],
      ["map", "With map"],
      ["centered", "Centred form"],
      ["cards", "Channel cards"],
    ],
    {
      eyebrow: "Contact",
      title: "Talk to us",
      description:
        "Questions about plans, security or a migration? We are happy to help.",
      channels: CONTACT_CHANNELS,
      map: {
        image: img("map.svg", "Map of the office location"),
        href: "#map",
      },
    },
    [
      ...HEADING_FIELDS,
      { name: "consent", label: "Ask for consent", kind: "boolean" },
      { name: "channels", label: "Channels", kind: "json" },
    ]
  ),
  entry(
    "footer",
    "Footer",
    "The bottom of the page.",
    [
      ["columns", "Columns"],
      ["simple", "Simple"],
      ["newsletter", "With newsletter"],
      ["centered", "Centred"],
      ["brand", "Big brand"],
    ],
    {
      brand: BRAND,
      columns: FOOTER_COLUMNS,
      links: FOOTER_COLUMNS[0].links,
      social: SOCIAL,
      legal: LEGAL,
      copyright: "© 2026 Relay Automation GmbH (fictional)",
      newsletter: {
        title: "Stay in the loop",
        description: "Product news once a month.",
      },
    },
    [
      { name: "copyright", label: "Copyright", kind: "text" },
      { name: "brand", label: "Brand", kind: "json" },
      { name: "columns", label: "Columns", kind: "json" },
    ],
    { newsletter: { columns: FOOTER_COLUMNS.slice(0, 3) } }
  ),
  entry(
    "navbar",
    "Navigation bar",
    "The site header with a mega menu and a mobile sheet.",
    [
      ["simple", "Simple"],
      ["mega", "Mega menu"],
      ["centered", "Centred links"],
      ["floating", "Floating"],
      ["inverted", "Inverted"],
    ],
    {
      brand: { name: "Relay", href: "#" },
      items: NAV_ITEMS,
      actions: [
        { label: "Sign in", href: "#signin", kind: "ghost" },
        { label: "Start free", href: "#signup" },
      ],
    },
    [
      { name: "sticky", label: "Sticky", kind: "boolean" },
      { name: "brand", label: "Brand", kind: "json" },
      { name: "items", label: "Items", kind: "json" },
    ],
    {
      simple: { items: NAV_ITEMS.slice(1) },
      centered: { items: NAV_ITEMS.slice(1) },
      floating: { items: NAV_ITEMS.slice(1) },
    }
  ),
  entry(
    "content",
    "Content",
    "Rich text with images and quotes.",
    [
      ["prose", "Article"],
      ["split", "Split"],
      ["image", "With image"],
      ["columns", "Two columns"],
      ["quote", "Pull quote"],
    ],
    {
      eyebrow: "About",
      title: "Automation should be boring",
      lead: "Why we build Relay the way we do.",
      body: CONTENT_BODY,
      image: img("portrait-2.svg", "Elias at the whiteboard"),
      quote: {
        text: "We would rather page a retry than a person.",
        cite: "Ida Marquardt, CEO",
      },
    },
    [
      { name: "eyebrow", label: "Eyebrow", kind: "text" },
      { name: "title", label: "Title", kind: "text" },
      { name: "lead", label: "Lead", kind: "textarea" },
      { name: "image", label: "Image", kind: "image" },
      { name: "body", label: "Body", kind: "json" },
    ],
    { quote: { body: CONTENT_BODY.filter((block) => block.type !== "quote") } }
  ),
  entry(
    "timeline",
    "Timeline and steps",
    "A history or a process.",
    [
      ["vertical", "Vertical"],
      ["alternating", "Alternating"],
      ["steps", "Steps"],
      ["horizontal", "Horizontal"],
      ["numbered", "Numbered"],
    ],
    {
      eyebrow: "Our story",
      title: "From one cron job to millions of runs",
      items: TIMELINE,
    },
    [...HEADING_FIELDS, { name: "items", label: "Items", kind: "json" }],
    {
      steps: {
        eyebrow: "How it works",
        title: "Live in an afternoon",
        items: STEPS,
      },
      numbered: {
        eyebrow: "How it works",
        title: "Three steps to your first workflow",
        items: STEPS.slice(0, 3),
      },
    }
  ),
  entry(
    "gallery",
    "Gallery",
    "Pictures.",
    [
      ["grid", "Grid"],
      ["masonry", "Masonry"],
      ["featured", "Featured"],
      ["carousel", "Carousel"],
      ["lightbox", "Lightbox"],
    ],
    {
      eyebrow: "Life at Relay",
      title: "Where the work happens",
      images: GALLERY,
    },
    [...HEADING_FIELDS, { name: "images", label: "Images", kind: "json" }]
  ),
  entry(
    "app-badges",
    "Download",
    "App store badges and desktop downloads.",
    [
      ["centered", "Centred"],
      ["split", "Split with screenshot"],
      ["card", "Card"],
      ["platforms", "Desktop platforms"],
    ],
    {
      eyebrow: "Mobile",
      title: "Approve workflows on the go",
      description: "Get alerts, approve steps and replay runs from your phone.",
      badges: APP_BADGES,
      image: img("portrait-4.svg", "The Relay app on a phone"),
    },
    [
      ...HEADING_FIELDS,
      { name: "image", label: "Image", kind: "image" },
      { name: "badges", label: "Badges", kind: "json" },
    ],
    {
      platforms: {
        eyebrow: "Desktop",
        title: "Relay for your desktop",
        description: "Native apps with offline drafts.",
        badges: DESKTOP_BADGES,
      },
    }
  ),
  entry(
    "banner",
    "Announcement bar",
    "A short announcement.",
    [
      ["bar", "Bar"],
      ["gradient", "Gradient"],
      ["inline", "Inline"],
      ["floating", "Floating"],
    ],
    {
      tag: "New",
      text: "Relay 4.0 brings branches, retries and the run inspector.",
      link: { label: "Read the changelog", href: "#changelog" },
      dismissible: true,
    },
    [
      { name: "tag", label: "Tag", kind: "text" },
      { name: "text", label: "Text", kind: "text" },
      { name: "dismissible", label: "Dismissible", kind: "boolean" },
      { name: "link", label: "Link", kind: "json" },
    ]
  ),
  entry(
    "error",
    "Error and status",
    "404, maintenance and coming-soon pages.",
    [
      ["not-found", "404"],
      ["illustrated", "Illustrated"],
      ["maintenance", "Maintenance"],
      ["minimal", "Minimal"],
      ["coming-soon", "Coming soon"],
    ],
    {
      code: "404",
      title: "This page took a different route",
      description: "The page you are looking for was moved or never existed.",
      actions: [
        { label: "Back to home", href: "#" },
        { label: "Contact support", href: "#support", kind: "secondary" },
      ],
      links: [
        {
          label: "Documentation",
          href: "#docs",
          description: "Guides and API reference",
        },
        {
          label: "Pricing",
          href: "#pricing",
          description: "Plans for every team",
        },
        {
          label: "Status",
          href: "#status",
          description: "Current system status",
        },
      ],
      image: img("product-3.svg", ""),
    },
    [
      { name: "code", label: "Code", kind: "text" },
      { name: "title", label: "Title", kind: "text" },
      { name: "description", label: "Description", kind: "textarea" },
      { name: "note", label: "Note", kind: "text" },
    ],
    {
      maintenance: {
        code: "Maintenance",
        title: "We are upgrading our runners",
        description:
          "Scheduled runs are queued and will start automatically when we are back.",
        note: "Back at 14:00 UTC",
        actions: [{ label: "Status page", href: "#status", kind: "secondary" }],
        links: undefined,
      },
      "coming-soon": {
        code: "Coming soon",
        title: "Relay for data teams",
        description: "Warehouse-native workflows with dbt and SQL steps.",
        note: "Launching spring 2027.",
        actions: undefined,
        links: undefined,
      },
      minimal: { links: undefined },
    }
  ),
]

/** The sample props of a type's variant. */
export function sampleProps(type: string, variant?: string) {
  const found = SECTION_CATALOG.find((e) => e.type === type)
  const v =
    found?.variants.find((x) => x.value === variant) ?? found?.variants[0]
  return { ...(v?.props ?? {}) }
}

const section = (
  id: string,
  type: string,
  variant: string,
  props: Record<string, unknown> = {}
): PageSection => ({
  id,
  type,
  props: { ...sampleProps(type, variant), ...props },
})

// ---------------------------------------------------------------------------------------------
// Pages

/** A SaaS landing page. */
export const SAAS_PAGE: PageSection[] = [
  section("banner", "banner", "bar", { dismissible: false }),
  section("nav", "navbar", "mega"),
  section("hero", "hero", "gradient", { logos: LOGOS.slice(0, 6) }),
  section("features", "features", "bento"),
  section("how", "timeline", "steps"),
  section("product", "features", "alternating", {
    eyebrow: "Workflows",
    title: "Built for the way your team works",
    description: undefined,
  }),
  section("stats", "stats", "inverted"),
  section("quotes", "testimonials", "wall"),
  section("pricing", "pricing", "comparison", { id: "pricing" }),
  section("faq", "faq", "accordion", { exclusive: true }),
  section("cta", "cta", "card"),
  section("footer", "footer", "columns"),
]

/** An agency page ("Studio Fernhill"). */
export const AGENCY_PAGE: PageSection[] = [
  section("nav", "navbar", "floating", {
    brand: { name: "Studio Fernhill", href: "#" },
    items: [
      { label: "Work", href: "#work" },
      { label: "Services", href: "#services" },
      { label: "Studio", href: "#studio" },
      { label: "Journal", href: "#journal" },
    ],
    actions: [{ label: "Start a project", href: "#contact" }],
  }),
  section("hero", "hero", "split", {
    badge: undefined,
    eyebrow: "Design & engineering studio",
    title: "We build calm software for ambitious brands.",
    description:
      "Studio Fernhill designs and ships websites, apps and design systems for companies that care about craft.",
    actions: [
      { label: "See our work", href: "#work" },
      { label: "Start a project", href: "#contact", kind: "secondary" },
    ],
    image: img("portrait-3.svg", "Studio team at work"),
  }),
  section("logos", "logo-cloud", "marquee", { title: "Selected clients" }),
  section("services", "features", "cards", {
    eyebrow: "Services",
    title: "From first sketch to production",
    description: "One team for strategy, design and engineering.",
    items: [
      {
        icon: "sparkles",
        title: "Brand & identity",
        description: "Positioning, naming and visual identity systems.",
      },
      {
        icon: "layers",
        title: "Design systems",
        description: "Tokens, components and documentation that scale.",
      },
      {
        icon: "globe",
        title: "Websites",
        description: "Fast marketing sites on a headless CMS.",
      },
      {
        icon: "code",
        title: "Web apps",
        description: "Product engineering with React and TypeScript.",
      },
      {
        icon: "chart",
        title: "Growth",
        description: "Experiments, analytics and conversion work.",
      },
      {
        icon: "heart",
        title: "Accessibility",
        description: "Audits and fixes to WCAG 2.2 AA.",
      },
    ],
  }),
  section("work", "gallery", "masonry", {
    eyebrow: "Work",
    title: "Recent projects",
    id: "work",
  }),
  section("process", "timeline", "numbered", {
    eyebrow: "Process",
    title: "How we work together",
    items: [
      {
        title: "Discover",
        description: "Two weeks of interviews, audits and a clear brief.",
      },
      {
        title: "Design & build",
        description: "Weekly demos, shared Figma files and staging links.",
      },
      {
        title: "Launch & grow",
        description: "We stay on for measurements and iterations.",
      },
    ],
  }),
  section("quote", "testimonials", "single", { eyebrow: "Client voice" }),
  section("team", "team", "grid", {
    eyebrow: "Studio",
    title: "The people you will work with",
    description: undefined,
  }),
  section("journal", "blog", "featured", {
    eyebrow: "Journal",
    title: "Notes from the studio",
  }),
  section("contact", "contact", "map", {
    id: "contact",
    title: "Start a project",
    description: "Tell us about your idea — we reply within two days.",
  }),
  section("footer", "footer", "brand", {
    brand: {
      name: "Fernhill",
      description: "Design & engineering studio in Leipzig and Berlin.",
    },
    copyright: "© 2026 Studio Fernhill (fictional)",
  }),
]

/** A product launch page ("Kestrel One", a fictional desk lamp). */
export const PRODUCT_PAGE: PageSection[] = [
  section("banner", "banner", "gradient", {
    tag: "Launch",
    text: "Kestrel One ships on 12 January. Pre-order now and save 20%.",
    link: { label: "Pre-order", href: "#buy" },
    dismissible: true,
  }),
  section("nav", "navbar", "simple", {
    brand: { name: "Kestrel", href: "#" },
    items: [
      { label: "Overview", href: "#overview" },
      { label: "Specs", href: "#specs" },
      { label: "Reviews", href: "#reviews" },
      { label: "FAQ", href: "#faq" },
    ],
    actions: [{ label: "Pre-order", href: "#buy" }],
  }),
  section("hero", "hero", "video", {
    badge: { label: "New: Kestrel One" },
    title: "Light that follows your day.",
    description:
      "A desk lamp that shifts from cool focus light to warm evening light — automatically, and without an app.",
    actions: [
      { label: "Pre-order for €149", href: "#buy" },
      { label: "See the specs", href: "#specs", kind: "secondary" },
    ],
    image: img("product-1.svg", "Kestrel One on a desk"),
  }),
  section("stats", "stats", "dividers", {
    title: undefined,
    description: undefined,
    stats: [
      { value: "2,700–6,500 K", label: "Colour temperature" },
      { value: "800 lm", label: "Brightness" },
      { value: "6 W", label: "Power draw" },
      { value: "10 years", label: "LED lifetime" },
    ],
  }),
  section("features", "features", "tabs", {
    eyebrow: "Overview",
    title: "Designed for long days",
    description: undefined,
    items: [
      {
        icon: "sparkles",
        title: "Circadian mode",
        description: "Follows daylight from sunrise to sunset.",
        image: img("product-2.svg", "Lamp in morning light"),
        bullets: ["Sunrise to sunset", "Manual override"],
      },
      {
        icon: "zap",
        title: "Touch dial",
        description: "One aluminium dial for brightness and warmth.",
        image: img("product-4.svg", "Close-up of the dial"),
        bullets: ["Haptic steps", "Night light"],
      },
      {
        icon: "heart",
        title: "Made to last",
        description: "Replaceable parts and a ten-year warranty.",
        image: img("product-5.svg", "Lamp parts laid out"),
        bullets: ["Screws, not glue", "Spare parts for 10 years"],
      },
    ],
  }),
  section("specs", "features", "comparison", {
    id: "specs",
    eyebrow: "Specs",
    title: "Kestrel One at a glance",
    description: undefined,
    columns: [
      { name: "Kestrel One", highlight: true },
      { name: "Kestrel Mini" },
    ],
    rows: [
      { feature: "Brightness", values: ["800 lm", "450 lm"] },
      { feature: "Circadian mode", values: [true, true] },
      { feature: "USB-C charging port", values: [true, false] },
      { feature: "Arm reach", values: ["62 cm", "38 cm"] },
      { feature: "Price", values: ["€149", "€89"] },
    ],
  }),
  section("gallery", "gallery", "featured", {
    eyebrow: "Gallery",
    title: "In every room",
    images: [1, 2, 3, 4, 5].map((n) => ({
      src: `/examples/cms/product-${n}.svg`,
      alt: `Kestrel One, view ${n}`,
    })),
  }),
  section("reviews", "testimonials", "carousel", {
    id: "reviews",
    eyebrow: "Reviews",
    title: "Early testers love it",
  }),
  section("buy", "pricing", "cards", {
    id: "buy",
    eyebrow: "Pre-order",
    title: "Choose your Kestrel",
    description: "Free shipping in the EU. 30-day returns.",
    yearlyNote: undefined,
    tiers: [
      {
        id: "mini",
        name: "Kestrel Mini",
        description: "For small desks.",
        price: { monthly: "€89" },
        features: ["450 lm", "Circadian mode", "Two finishes"],
        cta: { label: "Pre-order Mini", href: "#mini" },
      },
      {
        id: "one",
        name: "Kestrel One",
        description: "The full experience.",
        price: { monthly: "€149" },
        features: ["800 lm", "Circadian mode", "USB-C port", "Four finishes"],
        cta: { label: "Pre-order One", href: "#one" },
        highlighted: true,
        badge: "Launch price",
      },
    ],
  }),
  section("apps", "app-badges", "split", {
    eyebrow: "Optional app",
    title: "Fine-tune from your phone",
    description:
      "Schedules, scenes and firmware updates — the lamp works perfectly without it, too.",
  }),
  section("faq", "faq", "two-column", {
    id: "faq",
    actions: undefined,
    items: [
      {
        question: "When does it ship?",
        answer:
          "Pre-orders ship from 12 January in the order they were placed.",
      },
      {
        question: "Does it need an app?",
        answer: "No. The app is optional for schedules and scenes.",
      },
      {
        question: "Which bulbs does it use?",
        answer: "An integrated LED module you can replace with a screwdriver.",
      },
      {
        question: "What is the warranty?",
        answer:
          "Ten years on the LED module and five years on everything else.",
      },
    ],
  }),
  section("cta", "cta", "newsletter", {
    title: "Get launch news",
    description: "One email when Kestrel One ships. Nothing else.",
  }),
  section("footer", "footer", "simple", {
    brand: { name: "Kestrel" },
    links: [
      { label: "Support", href: "#support" },
      { label: "Warranty", href: "#warranty" },
      { label: "Privacy", href: "#privacy" },
    ],
    copyright: "© 2026 Kestrel Lighting (fictional)",
  }),
]

/** The sample props of a variant, typed for a section component (for the examples). */
export function sample<T>(type: string, variant?: string): T {
  return sampleProps(type, variant) as T
}
