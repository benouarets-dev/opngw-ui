// Example data of the trades items: a plumbing and electrical company in Berlin with six
// employees, two vans and 25 jobs. Deterministic, so screenshots are stable; every example passes
// `today` explicitly.
import type {
  Customer,
  Job,
  JobPriority,
  JobStatus,
  Resource,
} from "@/components/opngw/trades"

/** The fixed "today" of the examples: Tuesday, 8 December 2026. */
export const TODAY = "2026-12-08"
/** The Monday of the planning week. */
export const WEEK = "2026-12-07"

export const COMPANY = "Kraus Haustechnik"

export const employees: Resource[] = [
  {
    id: "jonas",
    name: "Jonas Kraus",
    email: "jonas@kraus-haustechnik.example",
    role: "Master plumber",
  },
  {
    id: "mira",
    name: "Mira Schulte",
    email: "mira@kraus-haustechnik.example",
    role: "Electrician",
  },
  {
    id: "deniz",
    name: "Deniz Aydın",
    email: "deniz@kraus-haustechnik.example",
    role: "Plumber",
  },
  {
    id: "lena",
    name: "Lena Vogt",
    email: "lena@kraus-haustechnik.example",
    role: "Electrician",
  },
  {
    id: "tobias",
    name: "Tobias Brandt",
    email: "tobias@kraus-haustechnik.example",
    role: "Heating engineer",
  },
  {
    id: "kai",
    name: "Kai Neumann",
    email: "kai@kraus-haustechnik.example",
    role: "Apprentice",
    hoursPerDay: 7,
  },
]

export const vans: Resource[] = [
  {
    id: "van-1",
    name: "Van 1",
    email: "B-KH-101",
    kind: "vehicle",
    role: "B-KH 101 · Sprinter",
    hoursPerDay: 10,
  },
  {
    id: "van-2",
    name: "Van 2",
    email: "B-KH-202",
    kind: "vehicle",
    role: "B-KH 202 · Transit",
    hoursPerDay: 10,
  },
]

export const resources: Resource[] = [...employees, ...vans]

export const customers: Customer[] = [
  {
    id: "c-1",
    name: "Hausverwaltung Lindner",
    number: "K-1001",
    contact: "Petra Lindner",
    phone: "+49 30 5550 1201",
    email: "service@lindner.example",
  },
  {
    id: "c-2",
    name: "Familie Okafor",
    number: "K-1002",
    contact: "Chidi Okafor",
    phone: "+49 170 555 0143",
    email: "c.okafor@mail.example",
  },
  {
    id: "c-3",
    name: "Bäckerei Hoffmann",
    number: "K-1003",
    contact: "Uwe Hoffmann",
    phone: "+49 30 5550 3311",
  },
  {
    id: "c-4",
    name: "Wohnbau Spree eG",
    number: "K-1004",
    contact: "Sabine Kurz",
    phone: "+49 30 5550 4400",
    email: "technik@wohnbau-spree.example",
  },
  {
    id: "c-5",
    name: "Praxis Dr. Weber",
    number: "K-1005",
    contact: "Dr. Anna Weber",
    phone: "+49 30 5550 7788",
  },
  {
    id: "c-6",
    name: "Familie Nowak",
    number: "K-1006",
    contact: "Piotr Nowak",
    phone: "+49 176 555 0912",
  },
  {
    id: "c-7",
    name: "Café Morgenrot",
    number: "K-1007",
    contact: "Julia Brandl",
    phone: "+49 30 5550 2026",
  },
]

const STREETS = [
  ["Schönhauser Allee 112", "10439"],
  ["Kastanienallee 7", "10435"],
  ["Bergmannstraße 41", "10961"],
  ["Sonnenallee 220", "12059"],
  ["Karl-Marx-Allee 90", "10243"],
  ["Prenzlauer Promenade 15", "13089"],
  ["Hermannstraße 158", "12051"],
  ["Greifswalder Straße 33", "10405"],
  ["Boxhagener Straße 18", "10245"],
]

type Seed = [
  title: string,
  customer: number,
  trade: string,
  status: JobStatus,
  priority: JobPriority,
  assignees: string[],
  start: number,
  days: number,
  budget: number,
  spent: number,
  hours: number,
]

/** Start offsets are days from the planning week's Monday. */
const SEEDS: Seed[] = [
  [
    "Bathroom renovation, 2nd floor",
    1,
    "plumbing",
    "in-progress",
    "high",
    ["jonas", "deniz"],
    0,
    6,
    1850000,
    920000,
    64,
  ],
  [
    "Sub-distribution board replacement",
    0,
    "electrical",
    "in-progress",
    "normal",
    ["mira"],
    1,
    2,
    420000,
    180000,
    14,
  ],
  [
    "Oven circuit fault",
    2,
    "electrical",
    "ordered",
    "urgent",
    ["lena"],
    1,
    1,
    65000,
    0,
    4,
  ],
  [
    "Boiler service, 14 units",
    3,
    "heating",
    "ordered",
    "normal",
    ["tobias", "kai"],
    2,
    3,
    380000,
    0,
    24,
  ],
  [
    "Leaking riser, cellar",
    0,
    "plumbing",
    "in-progress",
    "urgent",
    ["deniz"],
    1,
    1,
    90000,
    41000,
    6,
  ],
  [
    "X-ray room power supply",
    4,
    "electrical",
    "quote",
    "high",
    [],
    9,
    3,
    960000,
    0,
    30,
  ],
  [
    "Kitchen sink and dishwasher",
    5,
    "plumbing",
    "ordered",
    "normal",
    ["kai"],
    3,
    1,
    72000,
    0,
    5,
  ],
  [
    "Espresso machine water line",
    6,
    "plumbing",
    "visit",
    "normal",
    [],
    4,
    1,
    45000,
    0,
    3,
  ],
  [
    "Heat pump installation",
    1,
    "heating",
    "quote",
    "normal",
    [],
    14,
    5,
    2450000,
    0,
    60,
  ],
  [
    "Smoke detectors, 32 flats",
    3,
    "electrical",
    "ordered",
    "normal",
    ["lena", "kai"],
    7,
    2,
    310000,
    0,
    18,
  ],
  [
    "Wallbox in the garage",
    5,
    "electrical",
    "acceptance",
    "low",
    ["mira"],
    -4,
    1,
    160000,
    152000,
    7,
  ],
  [
    "Gas leak check, stairwell 3",
    0,
    "heating",
    "invoiced",
    "urgent",
    ["tobias"],
    -6,
    1,
    38000,
    36500,
    3,
  ],
  [
    "Underfloor heating, ground floor",
    1,
    "heating",
    "in-progress",
    "normal",
    ["tobias"],
    0,
    4,
    1280000,
    610000,
    40,
  ],
  [
    "Rainwater downpipe repair",
    3,
    "roofing",
    "inquiry",
    "low",
    [],
    10,
    1,
    0,
    0,
    0,
  ],
  [
    "Lighting, sales room",
    2,
    "electrical",
    "visit",
    "normal",
    [],
    8,
    1,
    0,
    0,
    0,
  ],
  [
    "Hot water tank replacement",
    6,
    "plumbing",
    "ordered",
    "high",
    ["jonas"],
    4,
    1,
    240000,
    0,
    8,
  ],
  [
    "Building entrance intercom",
    3,
    "electrical",
    "inquiry",
    "normal",
    [],
    11,
    2,
    0,
    0,
    0,
  ],
  [
    "Guest toilet installation",
    5,
    "plumbing",
    "quote",
    "normal",
    [],
    15,
    2,
    380000,
    0,
    16,
  ],
  [
    "RCD retrofit, practice",
    4,
    "electrical",
    "acceptance",
    "normal",
    ["lena"],
    -3,
    1,
    85000,
    79000,
    5,
  ],
  [
    "Radiator valves, 3rd floor",
    0,
    "heating",
    "invoiced",
    "low",
    ["kai"],
    -8,
    1,
    54000,
    50500,
    4,
  ],
  [
    "Drain cleaning, yard",
    2,
    "plumbing",
    "invoiced",
    "normal",
    ["deniz"],
    -5,
    1,
    32000,
    29000,
    2,
  ],
  [
    "Outdoor sockets, terrace",
    6,
    "electrical",
    "ordered",
    "low",
    ["mira"],
    8,
    1,
    68000,
    0,
    4,
  ],
  [
    "Thermostat replacement, 8 rooms",
    4,
    "heating",
    "visit",
    "normal",
    [],
    9,
    1,
    0,
    0,
    0,
  ],
  ["Water softener", 5, "plumbing", "inquiry", "low", [], 16, 1, 0, 0, 0],
  [
    "Meter cabinet upgrade",
    1,
    "electrical",
    "quote",
    "high",
    [],
    12,
    1,
    540000,
    0,
    10,
  ],
]

export const jobs: Job[] = SEEDS.map(
  (
    [
      title,
      customer,
      trade,
      status,
      priority,
      assignees,
      start,
      days,
      budget,
      spent,
      hours,
    ],
    index
  ) => {
    const [street, zip] = STREETS[(index * 4 + customer) % STREETS.length]!
    const startDay = day(start)
    return {
      id: `job-${index + 1}`,
      number: `A-2026-${String(130 + index).padStart(4, "0")}`,
      title,
      customer: customers[customer]!,
      site: { street, zip, city: "Berlin" },
      trade,
      status,
      priority,
      assignees,
      start: startDay,
      due: day(start + days - 1),
      budget,
      actual: spent,
      hoursPlanned: hours,
      hoursActual: Math.round((hours * spent) / Math.max(budget, 1)),
    }
  }
)

function day(offset: number) {
  const d = new Date(`${WEEK}T00:00Z`)
  d.setUTCDate(d.getUTCDate() + offset)
  return d.toISOString().slice(0, 10)
}

export const jobById = (id: string) => jobs.find((j) => j.id === id)!

/* ------------------------------------------------------------------------------------------------
 * Dispatch
 * ---------------------------------------------------------------------------------------------- */

export interface MockAssignment {
  id: string
  resourceId: string
  jobId?: string
  title: string
  start: string
  end: string
  kind?: "job" | "appointment"
}

const A = (
  id: string,
  resourceId: string,
  jobId: string | undefined,
  offset: number,
  from: string,
  to: string,
  title?: string,
  kind: "job" | "appointment" = "job"
): MockAssignment => ({
  id,
  resourceId,
  jobId,
  title: title ?? (jobId ? jobById(jobId).title : ""),
  start: `${day(offset)}T${from}`,
  end: `${day(offset)}T${to}`,
  kind,
})

export const assignments: MockAssignment[] = [
  ...[0, 1, 2, 3, 4].flatMap((d) => [
    A(`a-jonas-${d}`, "jonas", "job-1", d, "07:00", "15:30"),
    A(`a-van1-${d}`, "van-1", "job-1", d, "07:00", "15:30"),
  ]),
  ...[1, 2, 3].map((d) =>
    A(`a-deniz-${d}`, "deniz", "job-1", d, "10:00", "15:30")
  ),
  A("a-deniz-0", "deniz", "job-1", 0, "07:00", "15:30"),
  A("a-deniz-riser", "deniz", "job-5", 1, "07:00", "11:00"),
  A("a-mira-1", "mira", "job-2", 1, "07:30", "15:30"),
  A("a-mira-2", "mira", "job-2", 2, "07:30", "12:00"),
  A(
    "a-mira-wb",
    "mira",
    "job-11",
    0,
    "08:00",
    "10:00",
    "Wallbox acceptance",
    "appointment"
  ),
  A("a-lena-oven", "lena", "job-3", 1, "08:00", "12:00"),
  A(
    "a-lena-dw",
    "lena",
    "job-19",
    2,
    "09:00",
    "10:00",
    "RCD acceptance",
    "appointment"
  ),
  ...[2, 3, 4].flatMap((d) => [
    A(`a-tobias-${d}`, "tobias", "job-4", d, "07:00", "15:00"),
    A(`a-kai-${d}`, "kai", "job-4", d, "07:00", "14:00"),
    A(`a-van2-${d}`, "van-2", "job-4", d, "07:00", "15:00"),
  ]),
  ...[0, 1].map((d) =>
    A(`a-tobias-uf-${d}`, "tobias", "job-13", d, "07:00", "15:30")
  ),
  A("a-kai-sink", "kai", "job-7", 3, "14:00", "16:30"),
  A("a-jonas-tank", "jonas", "job-16", 4, "15:30", "17:30"),
  A(
    "a-jonas-downpipe",
    "jonas",
    "job-14",
    1,
    "15:45",
    "16:30",
    "Site visit: downpipe",
    "appointment"
  ),
  A(
    "a-jonas-visit",
    "jonas",
    "job-8",
    3,
    "16:00",
    "17:00",
    "Site visit Café Morgenrot",
    "appointment"
  ),
  ...[7, 8].flatMap((d) => [
    A(`a-lena-sd-${d}`, "lena", "job-10", d, "07:00", "15:00"),
    A(`a-kai-sd-${d}`, "kai", "job-10", d, "07:00", "14:00"),
  ]),
  A("a-mira-out", "mira", "job-22", 8, "08:00", "12:00"),
  A(
    "a-jonas-visit2",
    "jonas",
    "job-15",
    8,
    "14:00",
    "15:00",
    "Site visit Bäckerei",
    "appointment"
  ),
]

export interface MockAbsence {
  id: string
  resourceId: string
  start: string
  end: string
  kind: "vacation" | "sick" | "training"
}

export const absences: MockAbsence[] = [
  {
    id: "ab-1",
    resourceId: "lena",
    start: day(3),
    end: day(4),
    kind: "vacation",
  },
  { id: "ab-2", resourceId: "deniz", start: day(4), end: day(4), kind: "sick" },
  {
    id: "ab-3",
    resourceId: "mira",
    start: day(9),
    end: day(11),
    kind: "training",
  },
  {
    id: "ab-4",
    resourceId: "van-2",
    start: day(8),
    end: day(8),
    kind: "training",
  },
]

/* ------------------------------------------------------------------------------------------------
 * Time entries
 * ---------------------------------------------------------------------------------------------- */

export interface MockTimeEntry {
  id: string
  employeeId: string
  jobId?: string
  activity: "work" | "travel" | "break"
  start: string
  end?: string
  note?: string
}

const T = (
  employeeId: string,
  offset: number,
  activity: MockTimeEntry["activity"],
  from: string,
  to: string,
  jobId?: string
): MockTimeEntry => ({
  id: `t-${employeeId}-${offset}-${from}`,
  employeeId,
  jobId,
  activity,
  start: `${day(offset)}T${from}`,
  end: `${day(offset)}T${to}`,
})

export const timeEntries: MockTimeEntry[] = employees.flatMap((e, i) =>
  [0, 1].flatMap((d) => [
    T(e.id, d, "travel", "06:30", "07:00"),
    T(
      e.id,
      d,
      "work",
      "07:00",
      "09:30",
      e.id === "deniz" && d === 1 ? "job-5" : "job-1"
    ),
    T(e.id, d, "break", "09:30", "09:45"),
    T(e.id, d, "work", "09:45", i % 2 ? "12:30" : "13:00", "job-1"),
    T(e.id, d, "break", i % 2 ? "12:30" : "13:00", i % 2 ? "13:00" : "13:30"),
    T(
      e.id,
      d,
      "work",
      i % 2 ? "13:00" : "13:30",
      d === 0 && i < 3 ? "17:15" : "15:45",
      "job-1"
    ),
    T(
      e.id,
      d,
      "travel",
      d === 0 && i < 3 ? "17:15" : "15:45",
      d === 0 && i < 3 ? "17:45" : "16:15"
    ),
  ])
)

/* ------------------------------------------------------------------------------------------------
 * Materials
 * ---------------------------------------------------------------------------------------------- */

export interface MockArticle {
  id: string
  number: string
  name: string
  unit: string
  purchasePrice: number
  salePrice: number
  ean?: string
}

export const articles: MockArticle[] = [
  {
    id: "art-1",
    number: "SAN-1042",
    name: "Wall-hung WC, rimless",
    unit: "pcs",
    purchasePrice: 18900,
    salePrice: 28900,
    ean: "4005176000017",
  },
  {
    id: "art-2",
    number: "SAN-2210",
    name: "Concealed cistern frame 112 cm",
    unit: "pcs",
    purchasePrice: 14200,
    salePrice: 21900,
    ean: "4005176000024",
  },
  {
    id: "art-3",
    number: "ROH-0016",
    name: "Multilayer pipe 16×2",
    unit: "m",
    purchasePrice: 210,
    salePrice: 390,
    ean: "4005176000031",
  },
  {
    id: "art-4",
    number: "ROH-0020",
    name: "Multilayer pipe 20×2",
    unit: "m",
    purchasePrice: 290,
    salePrice: 520,
  },
  {
    id: "art-5",
    number: "FIT-3316",
    name: "Press fitting elbow 16 mm",
    unit: "pcs",
    purchasePrice: 340,
    salePrice: 690,
    ean: "4005176000048",
  },
  {
    id: "art-6",
    number: "ELK-1500",
    name: "NYM-J 3×1.5 mm² cable",
    unit: "m",
    purchasePrice: 85,
    salePrice: 160,
    ean: "4005176000055",
  },
  {
    id: "art-7",
    number: "ELK-2500",
    name: "NYM-J 5×2.5 mm² cable",
    unit: "m",
    purchasePrice: 240,
    salePrice: 420,
  },
  {
    id: "art-8",
    number: "ELK-4016",
    name: "RCD 40 A / 30 mA, 4-pole",
    unit: "pcs",
    purchasePrice: 3900,
    salePrice: 6900,
    ean: "4005176000062",
  },
  {
    id: "art-9",
    number: "ELK-1016",
    name: "Circuit breaker B16",
    unit: "pcs",
    purchasePrice: 290,
    salePrice: 590,
  },
  {
    id: "art-10",
    number: "FLI-0100",
    name: "Tile adhesive, flexible 25 kg",
    unit: "pcs",
    purchasePrice: 1890,
    salePrice: 2990,
  },
  {
    id: "art-11",
    number: "SAN-3001",
    name: "Shower drain 80 cm",
    unit: "pcs",
    purchasePrice: 12900,
    salePrice: 19900,
  },
  {
    id: "art-12",
    number: "KLE-0001",
    name: "Sealing tape, 10 m",
    unit: "pcs",
    purchasePrice: 1150,
    salePrice: 1990,
  },
]

/** The article search of the examples: number, name or EAN, after a short delay. */
export async function searchArticles(query: string) {
  await new Promise((resolve) => setTimeout(resolve, 150))
  const q = query.trim().toLowerCase()
  return articles
    .filter(
      (a) =>
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.number.toLowerCase().includes(q) ||
        a.ean === q
    )
    .slice(0, 8)
}

/** The barcode lookup of the examples. */
export async function findByCode(code: string) {
  return articles.find((a) => a.ean === code || a.number === code) ?? null
}

export const materials = [
  {
    id: "m-1",
    articleId: "art-1",
    articleNumber: "SAN-1042",
    name: "Wall-hung WC, rimless",
    quantity: 1,
    unit: "pcs",
    purchasePrice: 18900,
    salePrice: 28900,
    source: "ordered" as const,
  },
  {
    id: "m-2",
    articleId: "art-2",
    articleNumber: "SAN-2210",
    name: "Concealed cistern frame 112 cm",
    quantity: 1,
    unit: "pcs",
    purchasePrice: 14200,
    salePrice: 21900,
    source: "ordered" as const,
  },
  {
    id: "m-3",
    articleId: "art-3",
    articleNumber: "ROH-0016",
    name: "Multilayer pipe 16×2",
    quantity: 18.5,
    unit: "m",
    purchasePrice: 210,
    salePrice: 390,
    source: "warehouse" as const,
  },
  {
    id: "m-4",
    articleId: "art-5",
    articleNumber: "FIT-3316",
    name: "Press fitting elbow 16 mm",
    quantity: 14,
    unit: "pcs",
    purchasePrice: 340,
    salePrice: 690,
    source: "warehouse" as const,
  },
  {
    id: "m-5",
    articleId: "art-11",
    articleNumber: "SAN-3001",
    name: "Shower drain 80 cm",
    quantity: 1,
    unit: "pcs",
    purchasePrice: 12900,
    salePrice: 19900,
    source: "ordered" as const,
  },
  {
    id: "m-6",
    articleId: "art-12",
    articleNumber: "KLE-0001",
    name: "Sealing tape, 10 m",
    quantity: 2,
    unit: "pcs",
    purchasePrice: 1150,
    salePrice: 1990,
    source: "warehouse" as const,
  },
]

/* ------------------------------------------------------------------------------------------------
 * Site photos
 * ---------------------------------------------------------------------------------------------- */

/** A small SVG scene as a data URL: a tiled wall with pipes in the hue of `hue`. */
export function scene(hue: number, variant: number) {
  const tiles = Array.from({ length: 48 }, (_, i) => {
    const x = (i % 8) * 100
    const y = Math.floor(i / 8) * 100
    return `<rect x="${x + 2}" y="${y + 2}" width="96" height="96" fill="hsl(${hue} 15% ${variant % 2 ? 78 : 88}%)"/>`
  }).join("")
  const pipes =
    variant === 2
      ? `<path d="M120 600 V260 H520 V120" stroke="hsl(20 70% 45%)" stroke-width="22" fill="none"/><path d="M200 600 V340 H620" stroke="hsl(210 10% 60%)" stroke-width="18" fill="none"/>`
      : variant === 1
        ? `<rect x="250" y="230" width="300" height="260" rx="18" fill="white" stroke="hsl(0 0% 70%)" stroke-width="6"/><circle cx="400" cy="300" r="26" fill="hsl(0 0% 85%)"/>`
        : `<rect x="300" y="160" width="200" height="300" fill="hsl(${hue} 10% 30%)"/><path d="M330 200 H470 M330 260 H470 M330 320 H470 M330 380 H470" stroke="hsl(${hue} 60% 60%)" stroke-width="14"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="hsl(${hue} 10% 55%)"/>${tiles}${pipes}</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const photos = [
  {
    id: "p-1",
    src: scene(30, 2),
    alt: "Old galvanised pipes behind the wall",
    takenAt: `${day(0)}T07:42`,
    author: "Jonas Kraus",
    tags: ["before"],
    note: "Galvanised supply lines, heavily corroded at the elbows.",
    location: { lat: 52.5412, lng: 13.4126 },
    annotations: [
      {
        id: "an-1",
        type: "circle" as const,
        x: 0.64,
        y: 0.2,
        r: 0.08,
        color: "destructive" as const,
      },
      {
        id: "an-2",
        type: "text" as const,
        x: 0.5,
        y: 0.08,
        text: "Corrosion",
        color: "destructive" as const,
      },
    ],
  },
  {
    id: "p-2",
    src: scene(200, 0),
    alt: "Opened shaft with the riser",
    takenAt: `${day(0)}T10:15`,
    author: "Deniz Aydın",
    tags: ["before", "defect"],
    note: "Riser joint weeps; shut-off valve stiff.",
    location: { lat: 52.5413, lng: 13.4127 },
    annotations: [],
  },
  {
    id: "p-3",
    src: scene(140, 2),
    alt: "New multilayer pipes installed",
    takenAt: `${day(1)}T14:05`,
    author: "Jonas Kraus",
    tags: ["progress"],
    note: "Supply lines replaced with 16×2 multilayer pipe, pressure test 10 bar OK.",
    location: { lat: 52.5412, lng: 13.4126 },
    annotations: [
      {
        id: "an-3",
        type: "arrow" as const,
        x: 0.2,
        y: 0.8,
        x2: 0.15,
        y2: 0.5,
        color: "success" as const,
      },
    ],
  },
  {
    id: "p-4",
    src: scene(45, 1),
    alt: "Concealed cistern frame mounted",
    takenAt: `${day(1)}T15:20`,
    author: "Deniz Aydın",
    tags: ["progress"],
    note: "Frame at 112 cm, fixed to the masonry.",
    annotations: [],
  },
  {
    id: "p-5",
    src: scene(260, 1),
    alt: "Tiled wall around the WC",
    takenAt: `${day(1)}T16:02`,
    author: "Jonas Kraus",
    tags: ["after"],
    note: "",
    location: { lat: 52.5412, lng: 13.4126 },
    annotations: [],
  },
]

export const defects = [
  {
    id: "d-1",
    title: "Riser joint weeps in the shaft",
    photoId: "p-2",
    status: "open" as const,
    due: day(3),
    assignee: "deniz",
  },
  {
    id: "d-2",
    title: "Tile edge chipped next to the door",
    status: "in-progress" as const,
    due: day(4),
    assignee: "jonas",
  },
  {
    id: "d-3",
    title: "Shut-off valve stiff, flat 2.3",
    photoId: "p-2",
    status: "resolved" as const,
    assignee: "deniz",
  },
]

/* ------------------------------------------------------------------------------------------------
 * Measurements
 * ---------------------------------------------------------------------------------------------- */

export const rooms = [
  {
    id: "r-1",
    name: "Bathroom",
    positions: [
      {
        id: "pos-1",
        code: "01.01",
        description: "Wall tiles 30×60, laid",
        unit: "m2",
        unitPrice: 6400,
        lines: [
          { id: "l-1", label: "Wall north", formula: "2,5*3,1" },
          { id: "l-2", label: "Wall east", formula: "2,1*2,5" },
          { id: "l-3", label: "Door", formula: "0,9*2,1", deduction: true },
        ],
      },
      {
        id: "pos-2",
        code: "02.03",
        description: "Multilayer pipe 16×2 incl. fittings",
        unit: "m",
        unitPrice: 2850,
        lines: [
          { id: "l-4", label: "Cold water", formula: "4,2+1,8" },
          { id: "l-5", label: "Hot water", formula: "4,2+2,3" },
        ],
      },
    ],
  },
  {
    id: "r-2",
    name: "Guest toilet",
    positions: [
      {
        id: "pos-3",
        code: "01.01",
        description: "Wall tiles 30×60, laid",
        unit: "m2",
        unitPrice: 6400,
        lines: [{ id: "l-6", label: "All walls", formula: "(1,2+1,6)*2*1,2" }],
      },
      {
        id: "pos-4",
        code: "03.01",
        description: "Sanitary connection, WC",
        unit: "pcs",
        unitPrice: 14500,
        lines: [{ id: "l-7", formula: "1" }],
      },
    ],
  },
]

/** Navigation of the trades blocks. */
export const TRADES_NAV = [
  { href: "/trades", label: "Dashboard" },
  { href: "/trades/jobs", label: "Jobs" },
  { href: "/trades/dispatch", label: "Dispatch" },
  { href: "/trades/times", label: "Times" },
]

/** Paid minutes (work and travel) of the entries in the planning week. */
export function weekMinutes() {
  const end = day(7)
  return timeEntries
    .filter((e) => e.activity !== "break" && e.start >= WEEK && e.start < end)
    .reduce(
      (sum, e) =>
        sum +
        (Date.parse(`${e.end}:00Z`) - Date.parse(`${e.start}:00Z`)) / 60000,
      0
    )
}
