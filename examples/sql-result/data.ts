// Deterministic sample rows for the database previews: an orders table of a made-up shop.
import type { SqlResult } from "@/components/opngw/sql-result"

const STATUS = ["paid", "shipped", "paid", "refunded", "pending", "shipped"]
const EMAILS = [
  "ada@example.com",
  "grace@example.com",
  "linus@example.com",
  "margaret@example.com",
]

export const orders: SqlResult = {
  columns: [
    { name: "id", type: "bigint" },
    { name: "customer", type: "text" },
    { name: "status", type: "order_status" },
    { name: "total", type: "numeric(10,2)" },
    { name: "items", type: "jsonb" },
    { name: "note", type: "text" },
    { name: "created_at", type: "timestamp with time zone" },
  ],
  rows: Array.from({ length: 12 }, (_, i) => [
    String(10_400 + i),
    EMAILS[i % EMAILS.length],
    STATUS[i % STATUS.length],
    ((i * 37.5 + 19.9) % 240).toFixed(2),
    { sku: `MUG-${(i % 3) + 1}`, qty: (i % 4) + 1 },
    i % 3 === 0 ? null : "Leave the parcel at the front door, please.",
    `2026-01-${String(15 - (i % 9)).padStart(2, "0")} 1${i % 10}:2${i % 6}:00+00`,
  ]),
  row_count: 12,
  truncated: false,
  command: "SELECT",
  changes: 0,
  duration_ms: 3.4,
}

export const orderColumns = [
  {
    name: "id",
    type: "bigint",
    nullable: false,
    default: "nextval('orders_id_seq'::regclass)",
    primary_key: true,
  },
  {
    name: "customer",
    type: "text",
    nullable: false,
    default: null,
    primary_key: false,
  },
  {
    name: "status",
    type: "order_status",
    nullable: false,
    default: "'pending'::order_status",
    primary_key: false,
  },
  {
    name: "total",
    type: "numeric(10,2)",
    nullable: false,
    default: "0",
    primary_key: false,
  },
  {
    name: "items",
    type: "jsonb",
    nullable: false,
    default: "'[]'::jsonb",
    primary_key: false,
  },
  {
    name: "note",
    type: "text",
    nullable: true,
    default: null,
    primary_key: false,
  },
  {
    name: "created_at",
    type: "timestamp with time zone",
    nullable: false,
    default: "now()",
    primary_key: false,
  },
]
