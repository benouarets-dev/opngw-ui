// Sample data of the CMS examples and blocks: the content model (blog posts, pages, products,
// authors, categories and the site settings singleton), about 60 entries in German and English,
// the media library (local SVG placeholders under /examples/cms), versions, menus, redirects,
// forms, webhooks and locales. Every company, person, product and text is fictional.
import type {
  CmsContentType,
  CmsEntry,
  CmsFolder,
  CmsLocale,
  CmsMedia,
  CmsPerson,
  CmsStatus,
  CmsVersion,
} from "@/components/opngw/cms-shared"
import type { Menu } from "@/components/opngw/navigation-editor"
import type {
  BrokenLink,
  RedirectRule,
} from "@/components/opngw/redirects-manager"
import type { CalendarPublish } from "@/components/opngw/content-calendar"
import type {
  FormDefinition,
  FormSubmission,
} from "@/components/opngw/form-builder"
import type {
  Webhook,
  WebhookDelivery,
} from "@/components/opngw/webhook-settings"
import type { TranslationDocument } from "@/components/opngw/localization-manager"
import type { SitePage } from "@/components/opngw/site-tree"

/** The fixed "now" of the examples, so server and client render the same. */
export const CMS_NOW = "2026-12-05T10:30:00Z"

export const CMS_PEOPLE: CmsPerson[] = [
  {
    id: "u1",
    name: "Mara Lindqvist",
    email: "mara@northwind.example",
    avatar: "/examples/cms/avatar-1.svg",
  },
  {
    id: "u2",
    name: "Jonas Okafor",
    email: "jonas@northwind.example",
    avatar: "/examples/cms/avatar-2.svg",
  },
  {
    id: "u3",
    name: "Ines Varga",
    email: "ines@northwind.example",
    avatar: "/examples/cms/avatar-3.svg",
  },
  {
    id: "u4",
    name: "Theo Brandt",
    email: "theo@northwind.example",
    avatar: "/examples/cms/avatar-4.svg",
  },
]

export const CMS_LOCALES: CmsLocale[] = [
  { code: "en", name: "English", default: true },
  { code: "de", name: "Deutsch", fallback: ["en"] },
  { code: "de-AT", name: "Deutsch (Österreich)", fallback: ["de", "en"] },
]

const seo = {
  id: "f_seo",
  name: "seo",
  label: "SEO",
  type: "group" as const,
  fields: [
    {
      id: "f_seo_t",
      name: "metaTitle",
      label: "Meta title",
      type: "text" as const,
      max: 60,
      localized: true,
    },
    {
      id: "f_seo_d",
      name: "metaDescription",
      label: "Meta description",
      type: "text" as const,
      multiline: true,
      max: 160,
      localized: true,
    },
  ],
}

/** The content model. */
export const CMS_TYPES: CmsContentType[] = [
  {
    id: "posts",
    name: "posts",
    label: "Blog posts",
    kind: "collection",
    description: "Articles of the Northwind journal.",
    titleField: "title",
    draftAndPublish: true,
    localized: true,
    fields: [
      {
        id: "f_title",
        name: "title",
        label: "Title",
        type: "text",
        required: true,
        localized: true,
        min: 5,
        max: 90,
      },
      {
        id: "f_slug",
        name: "slug",
        label: "Slug",
        type: "slug",
        slugFrom: "title",
        required: true,
        unique: true,
        localized: true,
      },
      {
        id: "f_excerpt",
        name: "excerpt",
        label: "Excerpt",
        type: "text",
        multiline: true,
        max: 240,
        localized: true,
        help: "Shown on cards and in feeds.",
      },
      {
        id: "f_cover",
        name: "cover",
        label: "Cover image",
        type: "media",
        required: true,
      },
      {
        id: "f_body",
        name: "body",
        label: "Body",
        type: "richtext",
        localized: true,
      },
      {
        id: "f_cat",
        name: "category",
        label: "Category",
        type: "select",
        options: ["Product", "Engineering", "Design", "Company"],
        required: true,
      },
      {
        id: "f_authors",
        name: "authors",
        label: "Authors",
        type: "relation",
        relationTo: "authors",
        multiple: true,
        min: 1,
      },
      {
        id: "f_reading",
        name: "readingTime",
        label: "Reading time (min)",
        type: "number",
        integer: true,
        min: 1,
        max: 60,
      },
      {
        id: "f_featured",
        name: "featured",
        label: "Featured",
        type: "boolean",
      },
      {
        id: "f_date",
        name: "date",
        label: "Date",
        type: "date",
      },
      {
        id: "f_accent",
        name: "accent",
        label: "Accent colour",
        type: "color",
      },
      {
        id: "f_sources",
        name: "sources",
        label: "Sources",
        type: "group",
        repeatable: true,
        max: 8,
        fields: [
          {
            id: "f_src_l",
            name: "label",
            label: "Label",
            type: "text",
            required: true,
          },
          {
            id: "f_src_u",
            name: "url",
            label: "URL",
            type: "text",
            pattern: "^https?://",
          },
        ],
      },
      {
        id: "f_blocks",
        name: "content",
        label: "Content blocks",
        type: "blocks",
        localized: true,
        blocks: [
          {
            id: "b_quote",
            name: "quote",
            label: "Quote",
            fields: [
              {
                id: "b_q_t",
                name: "text",
                label: "Text",
                type: "text",
                multiline: true,
                required: true,
              },
              { id: "b_q_a", name: "author", label: "Author", type: "text" },
            ],
          },
          {
            id: "b_image",
            name: "image",
            label: "Image",
            fields: [
              {
                id: "b_i_m",
                name: "image",
                label: "Image",
                type: "media",
                required: true,
              },
              { id: "b_i_c", name: "caption", label: "Caption", type: "text" },
            ],
          },
          {
            id: "b_cta",
            name: "cta",
            label: "Call to action",
            fields: [
              {
                id: "b_c_h",
                name: "heading",
                label: "Heading",
                type: "text",
                required: true,
              },
              { id: "b_c_l", name: "label", label: "Button", type: "text" },
              { id: "b_c_u", name: "href", label: "Link", type: "text" },
            ],
          },
        ],
      },
      { id: "f_meta", name: "meta", label: "Metadata", type: "json" },
      seo,
    ],
  },
  {
    id: "pages",
    name: "pages",
    label: "Pages",
    kind: "collection",
    titleField: "title",
    draftAndPublish: true,
    localized: true,
    fields: [
      {
        id: "p_title",
        name: "title",
        label: "Title",
        type: "text",
        required: true,
        localized: true,
      },
      {
        id: "p_slug",
        name: "slug",
        label: "Slug",
        type: "slug",
        slugFrom: "title",
        required: true,
        unique: true,
        localized: true,
      },
      {
        id: "p_sections",
        name: "sections",
        label: "Sections",
        type: "blocks",
        localized: true,
        blocks: [
          {
            id: "s_hero",
            name: "hero",
            label: "Hero",
            fields: [
              {
                id: "s_h_t",
                name: "title",
                label: "Title",
                type: "text",
                required: true,
              },
              {
                id: "s_h_v",
                name: "variant",
                label: "Variant",
                type: "select",
                options: ["centered", "split", "gradient"],
              },
            ],
          },
          {
            id: "s_feat",
            name: "features",
            label: "Features",
            fields: [
              { id: "s_f_t", name: "title", label: "Title", type: "text" },
            ],
          },
        ],
      },
      seo,
    ],
  },
  {
    id: "products",
    name: "products",
    label: "Products",
    kind: "collection",
    titleField: "name",
    draftAndPublish: true,
    localized: true,
    fields: [
      {
        id: "pr_name",
        name: "name",
        label: "Name",
        type: "text",
        required: true,
        localized: true,
      },
      {
        id: "pr_sku",
        name: "sku",
        label: "SKU",
        type: "text",
        required: true,
        unique: true,
        pattern: "^NW-[0-9]{4}$",
      },
      {
        id: "pr_price",
        name: "price",
        label: "Price (EUR)",
        type: "number",
        min: 0,
        required: true,
      },
      { id: "pr_stock", name: "inStock", label: "In stock", type: "boolean" },
      {
        id: "pr_imgs",
        name: "images",
        label: "Images",
        type: "media",
        multiple: true,
      },
      {
        id: "pr_color",
        name: "color",
        label: "Colour",
        type: "color",
      },
    ],
  },
  {
    id: "authors",
    name: "authors",
    label: "Authors",
    kind: "collection",
    titleField: "name",
    fields: [
      {
        id: "a_name",
        name: "name",
        label: "Name",
        type: "text",
        required: true,
      },
      { id: "a_bio", name: "bio", label: "Bio", type: "richtext" },
      { id: "a_img", name: "photo", label: "Photo", type: "media" },
    ],
  },
  {
    id: "settings",
    name: "siteSettings",
    label: "Site settings",
    kind: "singleton",
    titleField: "siteName",
    localized: true,
    fields: [
      {
        id: "st_name",
        name: "siteName",
        label: "Site name",
        type: "text",
        required: true,
      },
      {
        id: "st_brand",
        name: "brandColor",
        label: "Brand colour",
        type: "color",
      },
      { id: "st_logo", name: "logo", label: "Logo", type: "media" },
      {
        id: "st_social",
        name: "social",
        label: "Social links",
        type: "group",
        repeatable: true,
        fields: [
          {
            id: "st_s_n",
            name: "network",
            label: "Network",
            type: "select",
            options: ["Mastodon", "LinkedIn", "GitHub", "YouTube"],
          },
          { id: "st_s_u", name: "url", label: "URL", type: "text" },
        ],
      },
    ],
  },
]

const POST_TITLES: [string, string][] = [
  [
    "Shipping faster with preview environments",
    "Schneller ausliefern mit Vorschau-Umgebungen",
  ],
  [
    "A field guide to content modelling",
    "Ein Leitfaden für Content-Modellierung",
  ],
  [
    "How we rebuilt our design system",
    "Wie wir unser Designsystem neu gebaut haben",
  ],
  ["Localisation without spreadsheets", "Lokalisierung ohne Tabellen"],
  [
    "Five patterns for structured content",
    "Fünf Muster für strukturierte Inhalte",
  ],
  [
    "The quiet power of good defaults",
    "Die leise Kraft guter Voreinstellungen",
  ],
  ["Writing release notes people read", "Release Notes, die gelesen werden"],
  ["Image focal points, explained", "Fokuspunkte von Bildern erklärt"],
  ["Our year in open source", "Unser Jahr in Open Source"],
  [
    "Scheduling content across time zones",
    "Inhalte über Zeitzonen hinweg planen",
  ],
  [
    "What we learned from 1,000 redirects",
    "Was wir aus 1.000 Weiterleitungen gelernt haben",
  ],
  [
    "Designing for editors, not developers",
    "Gestalten für Redaktionen, nicht für Entwickler",
  ],
  [
    "Northwind joins the Green Web pledge",
    "Northwind tritt dem Green-Web-Versprechen bei",
  ],
  ["Accessible forms in practice", "Barrierefreie Formulare in der Praxis"],
  ["A calmer way to review drafts", "Entwürfe gelassener prüfen"],
]

const PAGE_TITLES: [string, string, string, string][] = [
  ["Home", "Startseite", "", ""],
  ["About us", "Über uns", "about", "ueber-uns"],
  ["Pricing", "Preise", "pricing", "preise"],
  ["Careers", "Karriere", "careers", "karriere"],
  ["Contact", "Kontakt", "contact", "kontakt"],
  ["Imprint", "Impressum", "imprint", "impressum"],
  ["Privacy", "Datenschutz", "privacy", "datenschutz"],
  ["Customers", "Kunden", "customers", "kunden"],
]

const PRODUCTS: [string, string, number][] = [
  ["Lumen desk lamp", "Lumen Schreibtischlampe", 129],
  ["Fernhill notebook", "Fernhill Notizbuch", 24],
  ["Kestrel backpack", "Kestrel Rucksack", 189],
  ["Halcyon mug", "Halcyon Becher", 19],
  ["Orbitra speaker", "Orbitra Lautsprecher", 249],
  ["Quartzly clock", "Quartzly Uhr", 89],
  ["Brightpath bottle", "Brightpath Flasche", 34],
]

const STATUSES: CmsStatus[] = [
  "published",
  "published",
  "changed",
  "draft",
  "published",
  "scheduled",
  "published",
  "archived",
  "draft",
  "published",
]

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/ü/g, "ue")
    .replace(/ö/g, "oe")
    .replace(/ä/g, "ae")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

const iso = (day: number, hour = 9) => {
  const d = new Date(Date.UTC(2026, 11, 5, hour, 0, 0))
  d.setUTCDate(d.getUTCDate() + day)
  return d.toISOString()
}

const BODY_EN =
  "## Why it matters\n\nGood content models keep editors fast and pages consistent. In this post we walk through the decisions behind our setup.\n\n- Name fields after what they mean\n- Keep rich text for prose only\n- Use blocks for layout"
const BODY_DE =
  "## Warum das wichtig ist\n\nGute Content-Modelle halten Redaktionen schnell und Seiten einheitlich. In diesem Beitrag gehen wir die Entscheidungen hinter unserem Aufbau durch.\n\n- Felder nach ihrer Bedeutung benennen\n- Rich Text nur für Fließtext\n- Blöcke für das Layout"

function buildEntries(): CmsEntry[] {
  const out: CmsEntry[] = []
  POST_TITLES.forEach(([en, de], i) => {
    const status = STATUSES[i % STATUSES.length]
    const author = CMS_PEOPLE[i % CMS_PEOPLE.length]
    const cover = `/examples/cms/cover-${(i % 12) + 1}.svg`
    const category = ["Product", "Engineering", "Design", "Company"][i % 4]
    for (const locale of ["en", "de"] as const) {
      // A few posts are not translated yet.
      if (locale === "de" && i % 5 === 4) continue
      const title = locale === "en" ? en : de
      out.push({
        id: `post-${i + 1}-${locale}`,
        typeId: "posts",
        locale,
        status:
          locale === "de" && status === "published" && i % 3 === 0
            ? "changed"
            : status,
        title,
        slug: slug(title),
        cover,
        author,
        createdAt: iso(-60 + i * 2),
        updatedAt: iso(-i * 3 + (locale === "de" ? 1 : 0), 8 + (i % 8)),
        publishedAt: status === "draft" ? undefined : iso(-i * 3 - 2),
        scheduledAt: status === "scheduled" ? iso(3 + i, 7) : undefined,
        translations: { en: `post-${i + 1}-en`, de: `post-${i + 1}-de` },
        data: {
          title,
          slug: slug(title),
          excerpt:
            locale === "en"
              ? "A short look at how small teams keep their content tidy and fast to ship."
              : "Ein kurzer Blick darauf, wie kleine Teams ihre Inhalte ordentlich und schnell veröffentlichen.",
          cover: `m-cover-${(i % 12) + 1}`,
          body: locale === "en" ? BODY_EN : BODY_DE,
          category,
          authors: [`author-${(i % 4) + 1}-en`],
          readingTime: 3 + (i % 7),
          featured: i % 4 === 0,
          date: iso(-i * 3).slice(0, 10),
          accent: ["#4f46e5", "#0ea5e9", "#f97316", "#10b981"][i % 4],
          sources: [
            { label: "Northwind docs", url: "https://docs.northwind.example" },
          ],
          content: [
            {
              _type: "quote",
              _key: `q${i}`,
              text:
                locale === "en"
                  ? "Structure is what lets content travel."
                  : "Struktur lässt Inhalte reisen.",
              author: author.name,
            },
            {
              _type: "image",
              _key: `i${i}`,
              image: `m-cover-${((i + 3) % 12) + 1}`,
              caption:
                locale === "en"
                  ? "The editor at work"
                  : "Die Redaktion bei der Arbeit",
            },
          ],
          meta: { tags: ["cms", category.toLowerCase()], series: null },
          seo: {
            metaTitle: `${title} | Northwind`,
            metaDescription:
              locale === "en"
                ? "How small teams keep their content tidy and fast to ship."
                : "Wie kleine Teams Inhalte ordentlich und schnell veröffentlichen.",
          },
        },
      })
    }
  })
  PAGE_TITLES.forEach(([en, de, sEn, sDe], i) => {
    for (const locale of ["en", "de"] as const) {
      const title = locale === "en" ? en : de
      const status: CmsStatus =
        i === 3 && locale === "de" ? "draft" : i === 7 ? "changed" : "published"
      out.push({
        id: `page-${i + 1}-${locale}`,
        typeId: "pages",
        locale,
        status,
        title,
        slug: locale === "en" ? sEn : sDe,
        cover: `/examples/cms/cover-${((i + 5) % 12) + 1}.svg`,
        author: CMS_PEOPLE[(i + 1) % CMS_PEOPLE.length],
        updatedAt: iso(-i * 4 - 1, 10 + (i % 6)),
        publishedAt: iso(-i * 4 - 10),
        translations: { en: `page-${i + 1}-en`, de: `page-${i + 1}-de` },
        data: {
          title,
          slug: locale === "en" ? sEn : sDe,
          sections: [
            { _type: "hero", _key: `h${i}`, title, variant: "centered" },
          ],
          seo: { metaTitle: `${title} | Northwind`, metaDescription: "" },
        },
      })
    }
  })
  PRODUCTS.forEach(([en, de, price], i) => {
    for (const locale of ["en", "de"] as const) {
      const title = locale === "en" ? en : de
      out.push({
        id: `product-${i + 1}-${locale}`,
        typeId: "products",
        locale,
        status: i === 5 ? "draft" : i === 2 ? "scheduled" : "published",
        title,
        slug: slug(title),
        cover: `/examples/cms/product-${(i % 6) + 1}.svg`,
        author: CMS_PEOPLE[(i + 2) % CMS_PEOPLE.length],
        updatedAt: iso(-i * 2 - 2, 14),
        scheduledAt: i === 2 ? iso(6, 9) : undefined,
        translations: { en: `product-${i + 1}-en`, de: `product-${i + 1}-de` },
        data: {
          name: title,
          sku: `NW-${String(1001 + i)}`,
          price,
          inStock: i % 3 !== 1,
          images: [`m-product-${(i % 6) + 1}`],
          color: ["#0f172a", "#e11d48", "#0ea5e9"][i % 3],
        },
      })
    }
  })
  CMS_PEOPLE.forEach((p, i) =>
    out.push({
      id: `author-${i + 1}-en`,
      typeId: "authors",
      locale: "en",
      status: "published",
      title: p.name,
      author: CMS_PEOPLE[0],
      cover: p.avatar,
      updatedAt: iso(-30 - i),
      data: {
        name: p.name,
        bio: "Writes about content and craft.",
        photo: `m-avatar-${i + 1}`,
      },
    })
  )
  return out
}

/** About 60 entries across posts, pages, products and authors in English and German. */
export const CMS_ENTRIES: CmsEntry[] = buildEntries()

export const CMS_FOLDERS: CmsFolder[] = [
  { id: "covers", name: "Covers" },
  { id: "products", name: "Products" },
  { id: "people", name: "People" },
  { id: "brand", name: "Brand" },
  { id: "logos", name: "Logos", parent: "brand" },
  { id: "files", name: "Files" },
]

const TAGS = ["hero", "blog", "abstract", "dark", "light", "campaign"]

function buildMedia(): CmsMedia[] {
  const out: CmsMedia[] = []
  for (let i = 1; i <= 12; i++)
    out.push({
      id: `m-cover-${i}`,
      name: `cover-${String(i).padStart(2, "0")}.svg`,
      url: `/examples/cms/cover-${i}.svg`,
      kind: "image",
      mime: "image/svg+xml",
      size: 3800 + i * 211,
      width: 1600,
      height: 900,
      folder: "covers",
      tags: [TAGS[i % 6], TAGS[(i + 2) % 6]],
      alt: i % 4 === 0 ? undefined : `Abstract gradient artwork ${i}`,
      caption: i % 3 === 0 ? "Northwind campaign 2026" : undefined,
      credits: "Northwind studio",
      focal: { x: 0.5, y: 0.45 },
      usedIn:
        i <= 8
          ? [
              {
                id: `post-${i}-en`,
                title: POST_TITLES[i - 1][0],
                type: "Blog posts",
              },
              ...(i % 2
                ? [
                    {
                      id: `page-${i % 8 || 1}-en`,
                      title: PAGE_TITLES[i % 8 || 0][0],
                      type: "Pages",
                    },
                  ]
                : []),
            ]
          : [],
      createdAt: iso(-90 + i * 5),
    })
  for (let i = 1; i <= 6; i++)
    out.push({
      id: `m-product-${i}`,
      name: `product-${i}.svg`,
      url: `/examples/cms/product-${i}.svg`,
      kind: "image",
      mime: "image/svg+xml",
      size: 3200 + i * 97,
      width: 1200,
      height: 1200,
      folder: "products",
      tags: ["product"],
      alt: `${PRODUCTS[i - 1][0]} on a coloured background`,
      usedIn: [
        { id: `product-${i}-en`, title: PRODUCTS[i - 1][0], type: "Products" },
      ],
      createdAt: iso(-40 + i),
    })
  for (let i = 1; i <= 4; i++)
    out.push({
      id: `m-portrait-${i}`,
      name: `portrait-${i}.svg`,
      url: `/examples/cms/portrait-${i}.svg`,
      kind: "image",
      mime: "image/svg+xml",
      size: 2900 + i * 51,
      width: 960,
      height: 1200,
      folder: "people",
      tags: ["portrait"],
      createdAt: iso(-20 + i),
    })
  for (let i = 1; i <= 8; i++)
    out.push({
      id: `m-avatar-${i}`,
      name: `avatar-${i}.svg`,
      url: `/examples/cms/avatar-${i}.svg`,
      kind: "image",
      mime: "image/svg+xml",
      size: 610 + i * 7,
      width: 256,
      height: 256,
      folder: "people",
      tags: ["avatar"],
      alt: i <= 4 ? `Portrait of ${CMS_PEOPLE[i - 1].name}` : undefined,
      createdAt: iso(-100 + i),
    })
  for (let i = 1; i <= 8; i++)
    out.push({
      id: `m-logo-${i}`,
      name: `logo-${i}.svg`,
      url: `/examples/cms/logo-${i}.svg`,
      kind: "image",
      mime: "image/svg+xml",
      size: 900 + i * 13,
      width: 200,
      height: 40,
      folder: "logos",
      tags: ["logo", "brand"],
      createdAt: iso(-120 + i),
    })
  out.push(
    {
      id: "m-doc-1",
      name: "press-kit-2026.pdf",
      url: "/examples/cms/document.svg",
      kind: "document",
      mime: "application/pdf",
      size: 2_400_000,
      folder: "files",
      tags: ["press"],
      createdAt: iso(-12),
    },
    {
      id: "m-video-1",
      name: "product-tour.mp4",
      url: "/examples/cms/cover-7.svg",
      kind: "video",
      mime: "video/mp4",
      size: 18_700_000,
      width: 1920,
      height: 1080,
      folder: "files",
      tags: ["video", "campaign"],
      createdAt: iso(-8),
    },
    {
      id: "m-map",
      name: "office-map.svg",
      url: "/examples/cms/map.svg",
      kind: "image",
      mime: "image/svg+xml",
      size: 2100,
      width: 1200,
      height: 800,
      folder: "brand",
      tags: ["map"],
      createdAt: iso(-5),
    }
  )
  return out
}

/** The media library: covers, product shots, portraits, avatars, logos and a few files. */
export const CMS_MEDIA: CmsMedia[] = buildMedia()

/** The versions of the first blog post (newest first). */
export function cmsVersions(entry: CmsEntry): CmsVersion[] {
  const d = entry.data
  const older = {
    ...d,
    title: String(d.title).replace(/with|mit/, "using"),
    excerpt: "A first look at how small teams ship content.",
    readingTime: 4,
    featured: false,
    content: Array.isArray(d.content) ? d.content.slice(0, 1) : [],
  }
  const oldest = {
    ...older,
    body: "## Draft\n\nNotes for the post.",
    category: "Company",
  }
  return [
    {
      id: "v5",
      at: entry.updatedAt,
      author: entry.author,
      label: "Autosave",
      status: entry.status,
      title: entry.title,
      data: d,
    },
    {
      id: "v4",
      at: iso(-2, 16),
      author: CMS_PEOPLE[1],
      label: "Published",
      status: "published",
      title: String(older.title),
      data: older,
    },
    {
      id: "v3",
      at: iso(-4, 11),
      author: CMS_PEOPLE[2],
      label: "Review",
      status: "draft",
      title: String(older.title),
      data: { ...older, excerpt: "An early look at shipping content." },
    },
    {
      id: "v2",
      at: iso(-9, 9),
      author: CMS_PEOPLE[0],
      status: "draft",
      title: String(oldest.title),
      data: oldest,
    },
  ]
}

/**
 * A fake upload for the examples: reports progress over about two seconds, then resolves with a
 * media item pointing at a local object URL of the file.
 */
export function simulateUpload(
  file: File,
  {
    folder,
    replacing,
    onProgress,
  }: {
    folder?: string
    replacing?: CmsMedia
    onProgress: (fraction: number) => void
  }
): Promise<CmsMedia> {
  return new Promise((resolve) => {
    let done = 0
    const timer = setInterval(() => {
      done = Math.min(1, done + 0.1 + Math.random() * 0.1)
      onProgress(done)
      if (done < 1) return
      clearInterval(timer)
      const kind: CmsMedia["kind"] = file.type.startsWith("image/")
        ? "image"
        : file.type.startsWith("video/")
          ? "video"
          : file.type.startsWith("audio/")
            ? "audio"
            : "document"
      resolve({
        ...(replacing ?? {}),
        id: replacing?.id ?? `m-upload-${file.name}-${file.size}`,
        name: file.name,
        url: URL.createObjectURL(file),
        kind,
        mime: file.type || "application/octet-stream",
        size: file.size,
        width: replacing?.width ?? (kind === "image" ? 1600 : undefined),
        height: replacing?.height ?? (kind === "image" ? 900 : undefined),
        folder: replacing?.folder ?? folder,
        tags: replacing?.tags ?? [],
        createdAt: replacing?.createdAt ?? CMS_NOW,
      })
    }, 180)
  })
}

/** Relation options by content type id (for relation fields). */
export const CMS_RELATIONS: Record<string, { id: string; title: string }[]> =
  Object.fromEntries(
    CMS_TYPES.map((t) => [
      t.id,
      CMS_ENTRIES.filter((e) => e.typeId === t.id && e.locale === "en").map(
        (e) => ({ id: e.id, title: e.title })
      ),
    ])
  )

/** A fake save for autosave examples: resolves after 600 ms. */
export const fakeSave = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 600))

/** The main and footer menus of the site. */
export const CMS_MENUS: Menu[] = [
  {
    id: "main",
    name: "Main",
    items: [
      {
        id: "n-product",
        label: "Product",
        kind: "anchor",
        anchor: "product",
        mega: true,
        children: [
          {
            id: "n-col-build",
            label: "Build",
            kind: "anchor",
            anchor: "build",
            children: [
              {
                id: "n-editor",
                label: "Visual editor",
                kind: "url",
                url: "https://northwind.example/editor",
                description: "Edit pages in place",
              },
              {
                id: "n-model",
                label: "Content model",
                kind: "url",
                url: "https://northwind.example/model",
                description: "Typed, validated fields",
              },
            ],
          },
          {
            id: "n-col-ship",
            label: "Ship",
            kind: "anchor",
            anchor: "ship",
            children: [
              {
                id: "n-preview",
                label: "Previews",
                kind: "url",
                url: "https://northwind.example/previews",
                description: "Share drafts before they go live",
              },
              {
                id: "n-schedule",
                label: "Scheduling",
                kind: "url",
                url: "https://northwind.example/scheduling",
                description: "Publish while you sleep",
              },
            ],
          },
          {
            id: "n-col-scale",
            label: "Scale",
            kind: "anchor",
            anchor: "scale",
            children: [
              {
                id: "n-locales",
                label: "Localisation",
                kind: "url",
                url: "https://northwind.example/locales",
                description: "Fallback chains per field",
              },
            ],
          },
        ],
      },
      {
        id: "n-pricing",
        label: "Pricing",
        kind: "entry",
        entryId: "page-3-en",
      },
      {
        id: "n-company",
        label: "Company",
        kind: "entry",
        entryId: "page-2-en",
        children: [
          {
            id: "n-about",
            label: "About us",
            kind: "entry",
            entryId: "page-2-en",
          },
          {
            id: "n-careers",
            label: "Careers",
            kind: "entry",
            entryId: "page-4-en",
          },
          {
            id: "n-customers",
            label: "Customers",
            kind: "entry",
            entryId: "page-8-en",
          },
        ],
      },
      {
        id: "n-blog",
        label: "Journal",
        kind: "url",
        url: "https://northwind.example/journal",
      },
      { id: "n-contact", label: "Contact", kind: "anchor", anchor: "contact" },
    ],
  },
  {
    id: "footer",
    name: "Footer",
    items: [
      {
        id: "f-imprint",
        label: "Imprint",
        kind: "entry",
        entryId: "page-6-en",
      },
      {
        id: "f-privacy",
        label: "Privacy",
        kind: "entry",
        entryId: "page-7-en",
      },
      {
        id: "f-status",
        label: "Status",
        kind: "url",
        url: "https://status.northwind.example",
        newTab: true,
      },
    ],
  },
]

/** The page tree of the site. */
export const CMS_SITE_TREE: SitePage[] = [
  {
    id: "st-home",
    title: "Home",
    slug: "",
    status: "published",
    template: "Landing",
    children: [
      {
        id: "st-product",
        title: "Product",
        slug: "product",
        status: "published",
        template: "Landing",
        children: [
          {
            id: "st-editor",
            title: "Visual editor",
            slug: "editor",
            status: "published",
            template: "Feature",
          },
          {
            id: "st-model",
            title: "Content model",
            slug: "model",
            status: "changed",
            template: "Feature",
          },
          {
            id: "st-locales",
            title: "Localisation",
            slug: "localisation",
            status: "scheduled",
            template: "Feature",
          },
        ],
      },
      {
        id: "st-pricing",
        title: "Pricing",
        slug: "pricing",
        status: "published",
        template: "Pricing",
      },
      {
        id: "st-company",
        title: "Company",
        slug: "company",
        status: "published",
        children: [
          {
            id: "st-about",
            title: "About us",
            slug: "about",
            status: "published",
          },
          {
            id: "st-careers",
            title: "Careers",
            slug: "careers",
            status: "draft",
          },
          {
            id: "st-press",
            title: "Press",
            slug: "press",
            status: "archived",
            hidden: true,
          },
        ],
      },
      {
        id: "st-journal",
        title: "Journal",
        slug: "journal",
        status: "published",
        template: "Blog index",
      },
      {
        id: "st-contact",
        title: "Contact",
        slug: "contact",
        status: "published",
        template: "Contact",
      },
      {
        id: "st-legal",
        title: "Legal",
        slug: "legal",
        status: "published",
        hidden: true,
        children: [
          {
            id: "st-imprint",
            title: "Imprint",
            slug: "imprint",
            status: "published",
          },
          {
            id: "st-privacy",
            title: "Privacy",
            slug: "privacy",
            status: "changed",
          },
        ],
      },
    ],
  },
]

/** Redirect rules of the site. */
export const CMS_REDIRECTS: RedirectRule[] = [
  {
    id: "r1",
    from: "/blog/*",
    to: "/journal/*",
    status: 301,
    match: "wildcard",
    enabled: true,
    hits: 18234,
    lastHit: "2026-12-05T10:12:00Z",
    note: "Blog moved to /journal",
  },
  {
    id: "r2",
    from: "/preise",
    to: "/de/preise",
    status: 301,
    match: "exact",
    enabled: true,
    hits: 2410,
    lastHit: "2026-12-05T09:58:00Z",
  },
  {
    id: "r3",
    from: "^/p/(\\d+)$",
    to: "/products/$1",
    status: 308,
    match: "regex",
    enabled: true,
    hits: 960,
    lastHit: "2026-12-04T21:03:00Z",
  },
  {
    id: "r4",
    from: "/winter-sale",
    to: "/campaigns/winter",
    status: 302,
    match: "exact",
    enabled: true,
    hits: 5122,
    lastHit: "2026-12-05T10:20:00Z",
    note: "Until 31 Jan",
  },
  {
    id: "r5",
    from: "/team",
    to: "/company/about",
    status: 301,
    match: "exact",
    enabled: true,
    hits: 312,
    lastHit: "2026-11-29T14:44:00Z",
  },
  {
    id: "r6",
    from: "/docs/v1/*",
    to: "/docs/*",
    status: 301,
    match: "wildcard",
    enabled: false,
    hits: 0,
  },
  {
    id: "r7",
    from: "/careers/jobs",
    to: "/company/careers",
    status: 301,
    match: "exact",
    enabled: true,
    hits: 88,
    lastHit: "2026-12-02T08:15:00Z",
  },
]

/** 404s seen on the site. */
export const CMS_BROKEN_LINKS: BrokenLink[] = [
  {
    url: "/product/visual-editor",
    referrer: "https://news.example/cms-roundup",
    hits: 143,
    lastSeen: "2026-12-05T09:40:00Z",
  },
  {
    url: "/journal/scheduling-content",
    referrer: "/journal/our-year-in-open-source",
    hits: 37,
    lastSeen: "2026-12-04T17:02:00Z",
  },
  { url: "/press-kit.pdf", hits: 21, lastSeen: "2026-12-03T11:11:00Z" },
  {
    url: "/de/ueber",
    referrer: "/de",
    hits: 9,
    lastSeen: "2026-12-01T07:30:00Z",
  },
]

/** Translation state of posts and pages in German and Austrian German. */
export const CMS_TRANSLATIONS: TranslationDocument[] = [
  ...POST_TITLES.slice(0, 10).map(([en, de], i): TranslationDocument => {
    const hasDe = i % 5 !== 4
    return {
      id: `post-${i + 1}`,
      title: en,
      type: "Blog post",
      states: {
        de: !hasDe ? "missing" : i % 3 === 0 ? "outdated" : "done",
        "de-AT": i % 4 === 1 ? "done" : "missing",
      },
      fields: [
        {
          name: "title",
          label: "Title",
          values: { en, ...(hasDe ? { de } : {}) },
        },
        {
          name: "excerpt",
          label: "Excerpt",
          multiline: true,
          values: {
            en: "A short look at how small teams keep their content tidy and fast to ship.",
            ...(hasDe
              ? {
                  de: "Ein kurzer Blick darauf, wie kleine Teams ihre Inhalte ordentlich halten.",
                }
              : {}),
          },
        },
        {
          name: "metaTitle",
          label: "Meta title",
          values: {
            en: `${en} | Northwind`,
            ...(hasDe ? { de: `${de} | Northwind` } : {}),
          },
        },
      ],
    }
  }),
  ...PAGE_TITLES.slice(0, 5).map(([en, de], i): TranslationDocument => ({
    id: `page-${i + 1}`,
    title: en,
    type: "Page",
    states: {
      de: i === 3 ? "outdated" : "done",
      "de-AT": i === 0 ? "done" : "missing",
    },
    fields: [
      { name: "title", label: "Title", values: { en, de } },
      {
        name: "metaDescription",
        label: "Meta description",
        multiline: true,
        values: { en: `${en} at Northwind.`, de: `${de} bei Northwind.` },
      },
    ],
  })),
]

/** The contact form of the site. */
export const CMS_FORM: FormDefinition = {
  id: "contact",
  name: "Contact",
  submitLabel: "Send message",
  successMessage: "Thanks, we will get back to you within one working day.",
  fields: [
    { id: "ff1", type: "heading", name: "", label: "How can we help?" },
    {
      id: "ff2",
      type: "text",
      name: "name",
      label: "Name",
      required: true,
      half: true,
      maxLength: 80,
    },
    {
      id: "ff3",
      type: "email",
      name: "email",
      label: "Email",
      required: true,
      half: true,
      placeholder: "you@company.example",
    },
    {
      id: "ff4",
      type: "select",
      name: "topic",
      label: "Topic",
      options: ["Sales", "Support", "Press", "Other"],
      required: true,
    },
    {
      id: "ff5",
      type: "textarea",
      name: "message",
      label: "Message",
      required: true,
      minLength: 20,
      maxLength: 2000,
    },
    {
      id: "ff6",
      type: "file",
      name: "attachment",
      label: "Attachment",
      accept: "image/*,application/pdf",
      maxSizeMb: 10,
      help: "Optional, up to 10 MB.",
    },
    {
      id: "ff7",
      type: "consent",
      name: "consent",
      label: "I agree that Northwind stores my details to answer my request.",
      required: true,
    },
  ],
  spam: {
    honeypot: true,
    minSeconds: 3,
    rateLimit: 5,
    captcha: "turnstile",
    blockedWords: ["casino", "crypto giveaway"],
    notify: ["hello@northwind.example"],
  },
}

const SENDERS = [
  "Lena Hoffmann",
  "Arjun Mehta",
  "Sofia Rossi",
  "Tomás Silva",
  "Yuki Tanaka",
  "Nora Berg",
  "Felix Wagner",
  "Amara Diallo",
]

/** Submissions of the contact form (a few marked as spam). */
export const CMS_SUBMISSIONS: FormSubmission[] = SENDERS.map(
  (name, i): FormSubmission => ({
    id: `sub-${i + 1}`,
    at: iso(-i, 8 + i),
    read: i > 2,
    starred: i === 1,
    values: {
      name,
      email: `${name.split(" ")[0].toLowerCase()}@company.example`,
      topic: ["Sales", "Support", "Press", "Other"][i % 4],
      message: [
        "We are moving 400 pages from our old CMS. Can you help with the migration?",
        "The preview link for drafts shows a 404 after the last deploy.",
        "Could we interview your founders for our design podcast?",
        "Do you offer a discount for non-profits?",
      ][i % 4],
      attachment: i === 1 ? "screenshot.png" : "",
      consent: true,
    },
  })
).concat([
  {
    id: "sub-spam-1",
    at: iso(0, 3),
    spam: true,
    values: {
      name: "Win Big",
      email: "win@spam.example",
      topic: "Other",
      message: "crypto giveaway!!!",
      attachment: "",
      consent: true,
    },
  },
])

const TYPE_COLOR: Record<string, 1 | 2 | 3 | 4 | 5> = {
  posts: 1,
  pages: 2,
  products: 3,
}
const TYPE_NAME: Record<string, string> = {
  posts: "Blog post",
  pages: "Page",
  products: "Product",
}

/** Publishes of December 2026: past ones from published entries, upcoming from scheduled ones. */
export const CMS_CALENDAR: CalendarPublish[] = CMS_ENTRIES.filter(
  (e) =>
    e.locale === "en" &&
    TYPE_COLOR[e.typeId] &&
    (e.scheduledAt || e.publishedAt)
)
  .map((e, i) => {
    const at = e.scheduledAt ?? e.publishedAt!
    // Fold everything into the example month so the calendar is busy.
    const day = String(((Number(at.slice(8, 10)) + i * 3) % 28) + 1).padStart(
      2,
      "0"
    )
    return {
      id: e.id,
      title: e.title,
      type: TYPE_NAME[e.typeId],
      color: TYPE_COLOR[e.typeId],
      status: e.status,
      at: `2026-12-${day}T${String(7 + (i % 9)).padStart(2, "0")}:00:00.000Z`,
      locale: e.locale,
    }
  })
  .map((p) => ({
    ...p,
    status: (p.at > CMS_NOW ? "scheduled" : "published") as CmsStatus,
  }))

/** Webhooks of the site. */
export const CMS_WEBHOOKS: Webhook[] = [
  {
    id: "wh-deploy",
    name: "Rebuild site",
    url: "https://deploy.northwind.example/hooks/rebuild",
    events: ["entry.publish", "entry.unpublish", "entry.delete"],
    collections: ["posts", "pages"],
    secret: "whsec_k3v9q2m7x1p4",
    enabled: true,
  },
  {
    id: "wh-search",
    name: "Search index",
    url: "https://search.northwind.example/v1/index",
    events: ["entry.publish", "entry.update", "entry.delete"],
    secret: "whsec_a8d2f6h1j5l9",
    enabled: true,
  },
  {
    id: "wh-chat",
    name: "Team chat",
    url: "https://chat.example/hooks/T01/B02",
    events: ["entry.publish"],
    secret: "whsec_z7y6x5w4v3u2",
    enabled: false,
  },
]

const payload = (event: string, i: number) => ({
  event,
  createdAt: iso(-i, 9),
  model: "posts",
  entry: {
    id: `post-${i + 1}-en`,
    title: POST_TITLES[i % POST_TITLES.length][0],
    locale: "en",
  },
})

/** Recent deliveries. */
export const CMS_DELIVERIES: WebhookDelivery[] = [
  ...[0, 1, 2, 3, 4].map((i): WebhookDelivery => ({
    id: `d-deploy-${i}`,
    webhookId: "wh-deploy",
    event: i === 3 ? "entry.unpublish" : "entry.publish",
    at: iso(-i, 9 + i),
    status: i === 2 ? 502 : 200,
    durationMs: 180 + i * 37,
    attempt: i === 2 ? 3 : 1,
    request: payload(i === 3 ? "entry.unpublish" : "entry.publish", i),
    response:
      i === 2
        ? "Bad gateway"
        : '{"queued":true,"build":"b_' + (8120 + i) + '"}',
  })),
  ...[0, 1, 2].map((i): WebhookDelivery => ({
    id: `d-search-${i}`,
    webhookId: "wh-search",
    event: "entry.update",
    at: iso(-i, 11),
    status: i === 1 ? 0 : 204,
    durationMs: i === 1 ? 10000 : 95,
    request: payload("entry.update", i),
    response: i === 1 ? "Timed out after 10 s" : "",
  })),
]

/** A fake test delivery: 200 after 700 ms. */
export function fakeDelivery(webhook: Webhook): Promise<WebhookDelivery> {
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          id: `d-test-${Math.random().toString(36).slice(2, 8)}`,
          webhookId: webhook.id,
          event: webhook.events[0],
          at: CMS_NOW,
          status: 200,
          durationMs: 140,
          request: { ...payload(webhook.events[0], 0), test: true },
          response: '{"ok":true}',
        }),
      700
    )
  )
}
