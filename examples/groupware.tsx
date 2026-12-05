// Deterministic mock data for the groupware and mail-server items and blocks: calendars and
// events (recurring ones included), address books and contacts (with duplicates and groups),
// tasks, file shares, account security, and mail-admin data. Relative to MAIL_NOW.
import type { FileShare } from "@/components/opngw/file-shares"
import type { FreeBusyResult } from "@/components/opngw/free-busy"
import type {
  GwAddressBook,
  GwCalendar,
  GwContact,
  GwEvent,
  GwTask,
  GwTaskList,
} from "@/components/opngw/groupware-shared"
import type {
  DeliveryEvent,
  DmarcRecord,
  MailDomain,
  MailPrincipal,
  QueuedMessage,
  SpamFilterSettings,
  TlsReport,
} from "@/components/opngw/mail-admin"
import type {
  ClientEndpoint,
  SharedResource,
} from "@/components/opngw/mail-account"
import type {
  ActiveSession,
  AppPassword,
  EncryptionKey,
} from "@/components/opngw/mail-security"
import type { SpamVerdict } from "@/components/opngw/mail-spam"
import { MAIL_NOW, mailContacts } from "@/examples/mail"

const NOW = new Date(MAIL_NOW)
/** A local date-time `days` from MAIL_NOW's day at `h:m`, as ISO. */
const at = (days: number, h: number, m = 0) => {
  const d = new Date(NOW)
  d.setDate(d.getDate() + days)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}
const dayStart = (days: number) => at(days, 0)

export const TIME_ZONE = "Europe/Berlin"

/* ------------------------------------------------------------------------------------------
 * Calendar
 * ---------------------------------------------------------------------------------------- */

export const gwCalendars: GwCalendar[] = [
  { id: "personal", name: "Personal", visible: true },
  { id: "work", name: "Work", visible: true },
  {
    id: "team",
    name: "Platform team",
    visible: true,
    owner: "grace@opngw.com",
  },
  {
    id: "holidays",
    name: "Holidays",
    visible: true,
    readOnly: true,
    color: "oklch(0.65 0.19 350)",
  },
]

const me = { name: "Ada Brandt", email: "ada@opngw.com" }
const grace = { name: "Grace Holm", email: "grace@opngw.com" }
const linus = { name: "Linus Peters", email: "linus@opngw.com" }
const marie = { name: "Marie Corbel", email: "marie@acme-labs.io" }

export const gwEvents: GwEvent[] = [
  {
    id: "standup",
    calendarId: "team",
    title: "Stand-up",
    start: at(-30, 9, 30),
    end: at(-30, 9, 45),
    timeZone: TIME_ZONE,
    rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    exdates: [at(4, 9, 30)],
    videoUrl: "https://meet.opngw.com/standup",
    organizer: grace,
    attendees: [
      { ...me, rsvp: "accepted" },
      { ...linus, rsvp: "accepted" },
    ],
    reminders: [{ minutes: 5 }],
  },
  {
    id: "one-on-one",
    calendarId: "work",
    title: "1:1 with Grace",
    start: at(-35, 14),
    end: at(-35, 14, 30),
    timeZone: TIME_ZONE,
    rrule: "FREQ=MONTHLY;BYDAY=-1FR",
    organizer: grace,
    attendees: [{ ...me, rsvp: "accepted" }],
  },
  {
    id: "review",
    calendarId: "work",
    title: "Design review: mail client",
    start: at(0, 11),
    end: at(0, 12),
    timeZone: TIME_ZONE,
    location: "Room Birch",
    description: "Three-pane layout, keyboard shortcuts, sandboxed HTML.",
    organizer: me,
    attendees: [
      { name: "Tim Berners", email: "tim@w3.example", rsvp: "accepted" },
      { name: "Hedy Lamberg", email: "hedy@frequency.fm", rsvp: "tentative" },
      { ...linus, rsvp: "needs-action" },
    ],
  },
  {
    id: "lunch",
    calendarId: "personal",
    title: "Lunch with Alan",
    start: at(0, 12, 30),
    end: at(0, 13, 30),
    location: "Ramen Ya",
    availability: "busy",
  },
  {
    id: "acme",
    calendarId: "work",
    title: "Acme Labs renewal call",
    start: at(1, 15),
    end: at(1, 16),
    timeZone: "America/New_York",
    videoUrl: "https://meet.opngw.com/acme",
    organizer: me,
    attendees: [{ ...marie, rsvp: "accepted" }],
  },
  {
    id: "gym",
    calendarId: "personal",
    title: "Gym",
    start: at(-14, 18),
    end: at(-14, 19),
    rrule: "FREQ=WEEKLY;BYDAY=MO,TH;COUNT=20",
    availability: "free",
  },
  {
    id: "focus",
    calendarId: "work",
    title: "Focus time",
    start: at(2, 9),
    end: at(2, 12),
    availability: "busy",
  },
  {
    id: "offsite",
    calendarId: "team",
    title: "Team offsite, Lisbon",
    start: dayStart(13),
    end: dayStart(16),
    allDay: true,
    location: "Lisbon",
  },
  {
    id: "mum-bday",
    calendarId: "personal",
    title: "Mum's birthday",
    start: dayStart(3),
    end: dayStart(4),
    allDay: true,
    rrule: "FREQ=YEARLY",
  },
  {
    id: "xmas",
    calendarId: "holidays",
    title: "Christmas Day",
    start: "2026-12-24T23:00:00.000Z",
    end: "2026-12-25T23:00:00.000Z",
    allDay: true,
    rrule: "FREQ=YEARLY",
  },
  {
    id: "newyear",
    calendarId: "holidays",
    title: "New Year's Day",
    start: "2026-12-31T23:00:00.000Z",
    end: "2027-01-01T23:00:00.000Z",
    allDay: true,
    rrule: "FREQ=YEARLY",
  },
  {
    id: "deploy",
    calendarId: "team",
    title: "Release window",
    start: at(-21, 16),
    end: at(-21, 17),
    rrule: "FREQ=WEEKLY;INTERVAL=2;BYDAY=TH",
    organizer: linus,
  },
  {
    id: "dentist",
    calendarId: "personal",
    title: "Dentist",
    start: at(5, 8, 30),
    end: at(5, 9, 15),
    location: "Dr. Morse, Hauptstr. 4",
    reminders: [{ minutes: 1440, method: "email" }, { minutes: 60 }],
  },
  {
    id: "talk",
    calendarId: "work",
    title: "Talk: direct email delivery",
    start: at(9, 10),
    end: at(9, 10, 45),
    location: "Hall B",
  },
]

/** Busy periods per address for the scheduling assistant (deterministic, by the day's date). */
export function lookupFreeBusy(emails: string[], from: Date): FreeBusyResult {
  const out: FreeBusyResult = {}
  const base = new Date(from)
  const iso = (h: number, m = 0) => {
    const d = new Date(base)
    d.setHours(h, m, 0, 0)
    return d.toISOString()
  }
  const weekend = base.getDay() === 0 || base.getDay() === 6
  emails.forEach((email, i) => {
    if (weekend) {
      out[email] = []
      return
    }
    const seed = (email.length + base.getDate() + i) % 4
    out[email] = [
      { start: iso(9, 30), end: iso(9, 45) },
      ...(seed === 0 ? [{ start: iso(10), end: iso(12) }] : []),
      ...(seed === 1
        ? [{ start: iso(13), end: iso(14, 30), status: "tentative" as const }]
        : []),
      ...(seed === 2 ? [{ start: iso(15), end: iso(17) }] : []),
      ...(seed === 3
        ? [{ start: iso(8), end: iso(11), status: "away" as const }]
        : []),
      { start: iso(12, 30), end: iso(13, 30) },
    ]
  })
  return out
}

/* ------------------------------------------------------------------------------------------
 * Contacts
 * ---------------------------------------------------------------------------------------- */

export const gwBooks: GwAddressBook[] = [
  { id: "personal", name: "Personal" },
  { id: "work", name: "Work" },
  {
    id: "company",
    name: "opngw directory",
    shared: true,
    owner: "admin@opngw.com",
    readOnly: true,
  },
]

const split = (name: string) => {
  const parts = name.split(" ")
  return { given: parts[0], family: parts.slice(1).join(" ") || undefined }
}

const extras: Record<string, Partial<GwContact>> = {
  "grace@opngw.com": {
    title: "Engineering lead",
    org: "opngw",
    phones: [
      { type: "work", value: "+49 30 1234 5601", pref: true },
      { type: "mobile", value: "+49 151 2345 6701" },
    ],
    birthday: "1906-12-09",
    starred: true,
    addresses: [
      {
        type: "work",
        street: "Torstraße 1",
        locality: "Berlin",
        postcode: "10119",
        country: "Germany",
      },
    ],
    urls: [{ type: "work", value: "https://opngw.com/team/grace" }],
    notes: "Prefers mornings for reviews.",
    groups: ["g-platform"],
  },
  "linus@opngw.com": {
    title: "SRE",
    org: "opngw",
    phones: [{ type: "mobile", value: "+49 151 2345 6702" }],
    groups: ["g-platform"],
  },
  "marie@acme-labs.io": {
    title: "Head of Research",
    org: "Acme Labs",
    phones: [{ type: "work", value: "+33 1 23 45 67 89" }],
    addresses: [
      {
        type: "work",
        street: "12 rue Pierre et Marie Corbel",
        locality: "Paris",
        postcode: "75005",
        country: "France",
      },
    ],
    custom: [{ label: "Account manager", value: "Ada Brandt" }],
    starred: true,
  },
  "mum@byron.family": {
    nickname: "Mum",
    birthday: "--12-08",
    phones: [{ type: "home", value: "+44 20 7946 0018" }],
    groups: ["g-family"],
  },
}

export const gwContacts: GwContact[] = [
  ...mailContacts.map((c, i): GwContact => ({
    id: `c${i}`,
    bookId: c.email.endsWith("@opngw.com") ? "work" : "personal",
    name: split(c.name ?? c.email),
    emails: [
      {
        type: c.email.endsWith("@opngw.com") ? "work" : "home",
        value: c.email,
        pref: true,
      },
    ],
    ...extras[c.email],
  })),
  ...[
    ["Ada", "Lorenz", "ada.lorenz@example.com"],
    ["Carl", "Brenner", "carl@brenner.example"],
    ["Clara", "Sandvik", "clara@sandvik.example"],
    ["Jonas", "Weidler", "jonas@weidler.example"],
    ["Margaret", "Halden", "margaret@halden.example"],
    ["Dennis", "Rook", "dennis@rook.example"],
    ["Kenji", "Tamura", "kenji@tamura.example"],
    ["Frances", "Albers", "frances@albers.example"],
    ["Donald", "Kessler", "kessler@example.com"],
    ["Rania", "Haddad", "rania@haddad.example"],
    ["Victor", "Calloway", "victor@calloway.example"],
    ["Ángela", "Ruiz Mora", "angela@ruizmora.example"],
    ["Émile", "Garnier", "emile@garnier.example"],
    ["Zhang", "Wei", "zhang.wei@example.cn"],
    ["Øystein", "Lie", "oystein@lie.example"],
    ["Yuki", "Morita", "yuki@morita.example"],
  ].map(([given, family, email], i): GwContact => ({
    id: `x${i}`,
    bookId: i % 3 === 0 ? "company" : i % 2 ? "work" : "personal",
    name: { given, family },
    emails: [{ type: "work", value: email }],
    org: i % 4 === 0 ? "Northfield Instruments" : undefined,
  })),
  // Duplicates to merge.
  {
    id: "dup-grace",
    bookId: "personal",
    name: { given: "Grace", family: "Holm" },
    emails: [{ type: "home", value: "grace@opngw.com" }],
    phones: [{ type: "home", value: "+49 30 555 0101" }],
  },
  {
    id: "dup-ken",
    bookId: "personal",
    name: { given: "Kenji", family: "Tamura" },
    emails: [{ type: "home", value: "kenji.tamura@example.com" }],
  },
  // Groups.
  {
    id: "g-platform",
    bookId: "work",
    kind: "group",
    name: {},
    fullName: "Platform team",
    members: ["c0", "c1"],
  },
  {
    id: "g-family",
    bookId: "personal",
    kind: "group",
    name: {},
    fullName: "Family",
    members: ["c10"],
  },
]

/* ------------------------------------------------------------------------------------------
 * Tasks
 * ---------------------------------------------------------------------------------------- */

export const gwTaskLists: GwTaskList[] = [
  { id: "work", name: "Work" },
  { id: "home", name: "Home" },
  { id: "release", name: "Mail client launch" },
]

const day = (d: number) => at(d, 12).slice(0, 10)
export const GW_TODAY = day(0)

export const gwTasks: GwTask[] = [
  {
    id: "t1",
    listId: "work",
    title: "Post the incident summary to the status page",
    due: day(0),
    priority: 1,
  },
  {
    id: "t2",
    listId: "work",
    title: "Send Acme the renewal quote",
    due: day(-1),
    priority: 1,
  },
  {
    id: "t3",
    listId: "release",
    title: "Ship the mail client",
    due: day(6),
    priority: 5,
  },
  {
    id: "t3a",
    listId: "release",
    title: "Keyboard shortcuts dialog",
    parentId: "t3",
    completed: at(-1, 10),
  },
  {
    id: "t3b",
    listId: "release",
    title: "Sandboxed HTML frame",
    parentId: "t3",
    completed: at(-2, 15),
  },
  {
    id: "t3c",
    listId: "release",
    title: "Compose dock with undo send",
    parentId: "t3",
  },
  { id: "t3d", listId: "release", title: "Sieve editor", parentId: "t3" },
  {
    id: "t4",
    listId: "home",
    title: "Buy a birthday present for Mum",
    due: day(2),
    priority: 5,
  },
  {
    id: "t5",
    listId: "home",
    title: "Book train tickets to Hamburg",
    due: day(4),
  },
  {
    id: "t6",
    listId: "work",
    title: "Review the D1 replica ADR",
    due: day(1),
    priority: 9,
  },
  {
    id: "t7",
    listId: "work",
    title: "Expense report for November",
    due: day(2),
  },
  { id: "t8", listId: "home", title: "Water the plants", completed: at(-1, 8) },
  { id: "t9", listId: "release", title: "Write the launch blog post" },
]

/* ------------------------------------------------------------------------------------------
 * Files
 * ---------------------------------------------------------------------------------------- */

/** A folder or file of the mock WebDAV tree. */
export interface GwFileItem {
  id: string
  name: string
  folder?: boolean
  meta?: string
  type?: "image" | "pdf" | "text" | "other"
  size?: string
  updated?: string
}

export const gwShares: FileShare[] = [
  { id: "home", name: "My files", access: "admin", sharedWith: 2 },
  { id: "team", name: "Platform team", owner: "Grace Holm", access: "write" },
  {
    id: "acme",
    name: "Acme Labs contracts",
    owner: "Marie Corbel",
    access: "read",
  },
]

/** Folders and files per share and folder id (`<share>` or `<share>/<folder>`). */
export const gwFiles: Record<string, GwFileItem[]> = {
  home: [
    { id: "home/photos", name: "Photos", folder: true, meta: "4 files" },
    { id: "home/docs", name: "Documents", folder: true, meta: "2 files" },
    {
      id: "report",
      name: "Quarterly report Q4 2026.pdf",
      type: "pdf",
      size: "4 kB",
      updated: "Dec 4",
    },
    {
      id: "notes",
      name: "notes.txt",
      type: "text",
      size: "1 kB",
      updated: "Dec 1",
    },
  ],
  "home/photos": ["coast", "dunes", "dawn", "lake"].map((n) => ({
    id: n,
    name: `${n}.svg`,
    type: "image" as const,
    size: "1 kB",
    updated: "Nov 28",
  })),
  "home/docs": [
    { id: "cv", name: "CV.pdf", type: "pdf", size: "120 kB", updated: "Oct 2" },
    {
      id: "lease",
      name: "Lease.pdf",
      type: "pdf",
      size: "310 kB",
      updated: "Jan 12",
    },
  ],
  team: [
    { id: "team/adr", name: "ADRs", folder: true, meta: "3 files" },
    {
      id: "runbook",
      name: "Runbook.md",
      type: "text",
      size: "12 kB",
      updated: "Dec 3",
    },
  ],
  "team/adr": [
    {
      id: "adr123",
      name: "0123-direct-email-delivery.md",
      type: "text",
      size: "9 kB",
      updated: "Nov 30",
    },
    {
      id: "adr124",
      name: "0124-local-development.md",
      type: "text",
      size: "7 kB",
      updated: "Dec 2",
    },
    {
      id: "adr125",
      name: "0125-sqlite-read-replicas.md",
      type: "text",
      size: "8 kB",
      updated: "Dec 5",
    },
  ],
  acme: [
    {
      id: "contract",
      name: "Contract 2027.pdf",
      type: "pdf",
      size: "220 kB",
      updated: "Dec 1",
    },
  ],
}

/* ------------------------------------------------------------------------------------------
 * Account and security
 * ---------------------------------------------------------------------------------------- */

export const gwAppPasswords: AppPassword[] = [
  {
    id: "ap1",
    name: "Thunderbird on laptop",
    created: at(-120, 10),
    lastUsed: at(0, 9, 58),
    scopes: ["imap", "smtp"],
  },
  {
    id: "ap2",
    name: "iPhone calendar",
    created: at(-40, 18),
    lastUsed: at(-1, 20),
    scopes: ["caldav", "carddav"],
  },
]

export const gwSessions: ActiveSession[] = [
  {
    id: "s1",
    client: "Firefox on macOS",
    ip: "10.0.0.12",
    location: "Berlin",
    lastActive: at(0, 10, 29),
    current: true,
  },
  {
    id: "s2",
    client: "Safari on iPhone",
    ip: "100.64.2.7",
    location: "Berlin",
    lastActive: at(0, 8, 2),
  },
  {
    id: "s3",
    client: "Thunderbird (IMAP)",
    ip: "10.0.0.12",
    lastActive: at(0, 9, 58),
    kind: "app",
  },
]

export const gwKeys: EncryptionKey[] = [
  {
    id: "k1",
    type: "openpgp",
    subject: "Ada Brandt <ada@opngw.com>",
    fingerprint: "3A1F 9C22 0B7E 4D51 A9C0  6E2B 11F4 77D0 C5A2 9E10",
    expires: at(400, 0),
    status: "valid",
  },
  {
    id: "k2",
    type: "smime",
    subject: "CN=Ada Brandt, O=opngw",
    fingerprint: "SHA256:9f:2c:41:aa:07:5e:…",
    expires: at(-3, 0),
    status: "expired",
  },
]

export const gwSharedResources: SharedResource[] = [
  {
    id: "inbox",
    name: "Inbox",
    kind: "folder",
    grants: [{ principal: "linus@opngw.com", access: "read" }],
  },
  { id: "receipts", name: "Receipts", kind: "folder", grants: [] },
  {
    id: "work-cal",
    name: "Work calendar",
    kind: "calendar",
    grants: [
      { principal: "team@opngw.com", access: "read" },
      { principal: "grace@opngw.com", access: "write" },
    ],
  },
  { id: "work-book", name: "Work contacts", kind: "addressbook", grants: [] },
]

export const gwSharedWithMe = [
  {
    id: "support",
    name: "support@opngw.com",
    owner: "opngw Support",
    access: "write" as const,
  },
  {
    id: "billing",
    name: "billing@opngw.com",
    owner: "Billing",
    access: "read" as const,
  },
]

export const gwEndpoints: ClientEndpoint[] = [
  { protocol: "imap", host: "mail.opngw.com", port: 993, security: "ssl" },
  { protocol: "smtp", host: "mail.opngw.com", port: 465, security: "ssl" },
  {
    protocol: "jmap",
    host: "mail.opngw.com",
    url: "https://mail.opngw.com/.well-known/jmap",
  },
  {
    protocol: "caldav",
    host: "dav.opngw.com",
    url: "https://dav.opngw.com/dav/cal/ada@opngw.com/",
  },
  {
    protocol: "carddav",
    host: "dav.opngw.com",
    url: "https://dav.opngw.com/dav/card/ada@opngw.com/",
  },
  {
    protocol: "webdav",
    host: "dav.opngw.com",
    url: "https://dav.opngw.com/dav/file/ada@opngw.com/",
  },
]

/** A spam verdict for the spam folder's message in the demos. */
export const gwSpamVerdict: SpamVerdict = {
  score: 9.4,
  threshold: 5,
  bayes: 0.97,
  rules: [
    {
      name: "BAYES_99",
      score: 3.5,
      description: "The classifier is 99 % sure.",
    },
    {
      name: "SPF_SOFTFAIL",
      score: 1.5,
      description: "The sender's server is not allowed by SPF (~all).",
    },
    {
      name: "DKIM_NONE",
      score: 0.5,
      description: "The message is not signed.",
    },
    {
      name: "SUBJ_ALL_CAPS_EXCL",
      score: 1.8,
      description: "Exclamation marks in the subject.",
    },
    {
      name: "URIBL_BLACK",
      score: 2.6,
      description: "Links to a blocklisted domain.",
    },
    {
      name: "RCVD_IN_DNSWL_NONE",
      score: -0.5,
      description: "Not on a DNS allow list.",
    },
  ],
}

/* ------------------------------------------------------------------------------------------
 * Admin
 * ---------------------------------------------------------------------------------------- */

const dkim =
  "v=DKIM1; k=ed25519; p=11qYAYKxCrfVS/7TyWQHOg7hcvPapiMlrwIaaPcHURo="

export const gwDomains: MailDomain[] = [
  {
    id: "opngw.com",
    name: "opngw.com",
    accounts: 42,
    checkedAt: at(0, 10),
    records: [
      {
        kind: "MX",
        type: "MX",
        name: "opngw.com",
        value: "10 mail.opngw.com.",
        status: "ok",
      },
      {
        kind: "SPF",
        type: "TXT",
        name: "opngw.com",
        value: "v=spf1 mx -all",
        status: "ok",
      },
      {
        kind: "DKIM",
        type: "TXT",
        name: "202612e._domainkey.opngw.com",
        value: dkim,
        status: "ok",
      },
      {
        kind: "DMARC",
        type: "TXT",
        name: "_dmarc.opngw.com",
        value: "v=DMARC1; p=reject; rua=mailto:dmarc@opngw.com",
        status: "ok",
      },
      {
        kind: "MTA-STS",
        type: "TXT",
        name: "_mta-sts.opngw.com",
        value: "v=STSv1; id=20261201",
        status: "ok",
      },
      {
        kind: "TLS-RPT",
        type: "TXT",
        name: "_smtp._tls.opngw.com",
        value: "v=TLSRPTv1; rua=mailto:tls@opngw.com",
        status: "ok",
      },
    ],
  },
  {
    id: "opngw.lab",
    name: "opngw.lab",
    accounts: 3,
    checkedAt: at(0, 9),
    records: [
      {
        kind: "MX",
        type: "MX",
        name: "opngw.lab",
        value: "10 mail.opngw.lab.",
        status: "ok",
      },
      {
        kind: "SPF",
        type: "TXT",
        name: "opngw.lab",
        value: "v=spf1 mx -all",
        status: "mismatch",
        found: "v=spf1 a ~all",
      },
      {
        kind: "DKIM",
        type: "TXT",
        name: "202612e._domainkey.opngw.lab",
        value: dkim,
        status: "pending",
      },
      {
        kind: "DMARC",
        type: "TXT",
        name: "_dmarc.opngw.lab",
        value: "v=DMARC1; p=quarantine; rua=mailto:dmarc@opngw.lab",
        status: "missing",
      },
      {
        kind: "MTA-STS",
        type: "TXT",
        name: "_mta-sts.opngw.lab",
        value: "v=STSv1; id=20261205",
        status: "missing",
      },
      {
        kind: "TLS-RPT",
        type: "TXT",
        name: "_smtp._tls.opngw.lab",
        value: "v=TLSRPTv1; rua=mailto:tls@opngw.lab",
        status: "missing",
      },
    ],
  },
]

export const gwPrincipals: MailPrincipal[] = [
  {
    id: "ada",
    kind: "individual",
    name: "Ada Brandt",
    email: "ada@opngw.com",
    used: 3.2e9,
    quota: 10e9,
    roles: ["admin"],
  },
  {
    id: "grace",
    kind: "individual",
    name: "Grace Holm",
    email: "grace@opngw.com",
    used: 8.9e9,
    quota: 10e9,
  },
  {
    id: "linus",
    kind: "individual",
    name: "Linus Peters",
    email: "linus@opngw.com",
    used: 1.1e9,
    quota: 10e9,
  },
  {
    id: "intern",
    kind: "individual",
    name: "Summer intern",
    email: "intern@opngw.com",
    used: 0,
    quota: 2e9,
    disabled: true,
  },
  {
    id: "team",
    kind: "group",
    name: "Platform team",
    email: "team@opngw.com",
    members: 6,
  },
  {
    id: "support",
    kind: "group",
    name: "Support",
    email: "support@opngw.com",
    members: 3,
  },
  {
    id: "announce",
    kind: "list",
    name: "Announcements",
    email: "announce@opngw.com",
    members: 42,
  },
]

export const gwQueue: QueuedMessage[] = [
  {
    id: "q1",
    from: "ada@opngw.com",
    to: ["bob@slow-mx.example"],
    size: 24_000,
    attempts: 3,
    nextRetry: at(0, 11),
    lastError: "421 4.7.0 Try again later, closing connection.",
    status: "temp-fail",
  },
  {
    id: "q2",
    from: "billing@opngw.com",
    to: ["finance@acme-labs.io"],
    size: 180_000,
    attempts: 1,
    nextRetry: at(0, 10, 35),
    status: "scheduled",
  },
  {
    id: "q3",
    from: "grace@opngw.com",
    to: ["nobody@gone.example"],
    size: 8_000,
    attempts: 6,
    lastError:
      "550 5.1.1 The email account that you tried to reach does not exist.",
    status: "perm-fail",
  },
]

export const gwDmarc: DmarcRecord[] = [
  {
    reporter: "google.com",
    sourceIp: "203.0.113.10",
    source: "mail.opngw.com",
    count: 18_420,
    dkim: "pass",
    spf: "pass",
    disposition: "none",
  },
  {
    reporter: "outlook.com",
    sourceIp: "203.0.113.10",
    source: "mail.opngw.com",
    count: 7_310,
    dkim: "pass",
    spf: "pass",
    disposition: "none",
  },
  {
    reporter: "yahoo.com",
    sourceIp: "198.51.100.23",
    source: "newsletter relay",
    count: 1_204,
    dkim: "pass",
    spf: "fail",
    disposition: "none",
  },
  {
    reporter: "google.com",
    sourceIp: "192.0.2.77",
    source: "unknown (spoofing)",
    count: 312,
    dkim: "fail",
    spf: "fail",
    disposition: "reject",
  },
  {
    reporter: "gmx.net",
    sourceIp: "192.0.2.80",
    source: "unknown",
    count: 41,
    dkim: "fail",
    spf: "fail",
    disposition: "quarantine",
  },
]

export const gwTls: TlsReport[] = [
  { reporter: "google.com", policy: "sts", success: 26_100, failure: 0 },
  {
    reporter: "microsoft.com",
    policy: "sts",
    success: 9_850,
    failure: 12,
    failures: [{ type: "certificate-expired", count: 12 }],
  },
  {
    reporter: "comcast.net",
    policy: "no-policy-found",
    success: 410,
    failure: 3,
    failures: [{ type: "starttls-not-supported", count: 3 }],
  },
]

export const gwDeliveries: DeliveryEvent[] = Array.from(
  { length: 24 },
  (_, i) => {
    const results: DeliveryEvent["result"][] = [
      "delivered",
      "delivered",
      "delivered",
      "deferred",
      "delivered",
      "spam",
      "delivered",
      "bounced",
      "rejected",
    ]
    const people = ["ada@opngw.com", "grace@opngw.com", "linus@opngw.com"]
    const remote = [
      "marie@acme-labs.io",
      "bob@slow-mx.example",
      "win@prizes.example",
      "tim@w3.example",
      "nobody@gone.example",
    ]
    const out = i % 2 === 0
    const r = results[i % results.length]
    return {
      id: `d${i}`,
      time: at(0, 10 - Math.floor(i / 3), 59 - ((i * 7) % 60)),
      direction: out ? "out" : "in",
      from: out ? people[i % 3] : remote[i % 5],
      to: out ? remote[i % 5] : people[i % 3],
      result: r,
      detail:
        r === "delivered"
          ? "250 2.0.0 OK"
          : r === "deferred"
            ? "421 4.7.0 Try again later"
            : r === "bounced"
              ? "550 5.1.1 User unknown"
              : r === "rejected"
                ? "DMARC policy reject"
                : "score 9.4 ≥ 5.0",
    }
  }
)

export const gwSpamFilter: SpamFilterSettings = {
  spamThreshold: 5,
  rejectThreshold: 15,
  bayes: true,
  autoLearn: true,
  greylisting: false,
  dnsbl: ["zen.spamhaus.org", "bl.spamcop.net", "b.barracudacentral.org"],
  stats: { scanned: 48_210, spam: 6_032, rejected: 911 },
}
