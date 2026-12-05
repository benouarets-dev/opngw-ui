// An in-memory database for the studio examples and blocks: six related tables (teams, users,
// projects, deployments, domains, api_keys) with deterministic rows, and the studio's callbacks
// implemented against them: paged and filtered reads, commits with per-row errors (NOT NULL,
// unique, foreign keys, restricted deletes) and a small SQL dialect (SELECT / UPDATE / DELETE on
// one table with WHERE, ORDER BY and LIMIT). Each call waits a moment like a real backend.
import {
  type DbQuery,
  type FilterCondition,
  type FilterGroup,
  filterId,
  matchesFilter,
  sortRows,
} from "@/components/opngw/db-filter-bar"
import {
  columnKind,
  primaryKeyOf,
  rowId,
  type StudioChange,
  type StudioCommitResult,
  type StudioRow,
  type StudioSchema,
  type StudioTable,
  type StudioValue,
} from "@/components/opngw/db-grid"
import type {
  StudioRowsPage,
  StudioRowsRequest,
  StudioSqlRequest,
} from "@/components/opngw/db-studio"
import type { SqlQueryState } from "@/components/opngw/sql-editor"

const wait = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms))

/** A small seeded PRNG (mulberry32), so every render of the demo has the same rows. */
function random(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const TABLES: StudioTable[] = [
  {
    name: "teams",
    schema: "public",
    primaryKey: ["id"],
    columns: [
      {
        name: "id",
        type: "integer",
        nullable: false,
        primaryKey: true,
        identity: true,
      },
      { name: "slug", type: "text", nullable: false },
      { name: "name", type: "text", nullable: false },
      {
        name: "plan",
        type: '"plan"',
        nullable: false,
        default: "'free'",
        enumValues: ["free", "pro", "enterprise"],
      },
      {
        name: "created_at",
        type: "timestamptz",
        nullable: false,
        default: "now()",
      },
    ],
    indexes: {
      teams_slug_key:
        'CREATE UNIQUE INDEX "teams_slug_key" ON "teams" ("slug")',
    },
  },
  {
    name: "users",
    schema: "public",
    primaryKey: ["id"],
    columns: [
      {
        name: "id",
        type: "uuid",
        nullable: false,
        primaryKey: true,
        default: "gen_random_uuid()",
      },
      {
        name: "team_id",
        type: "integer",
        nullable: false,
        references: { table: "teams", column: "id" },
      },
      { name: "email", type: "text", nullable: false },
      { name: "name", type: "text", nullable: true },
      {
        name: "role",
        type: '"role"',
        nullable: false,
        default: "'member'",
        enumValues: ["owner", "admin", "member"],
      },
      {
        name: "is_active",
        type: "boolean",
        nullable: false,
        default: "true",
      },
      { name: "settings", type: "jsonb", nullable: true },
      {
        name: "created_at",
        type: "timestamptz",
        nullable: false,
        default: "now()",
      },
    ],
    indexes: {
      users_email_key:
        'CREATE UNIQUE INDEX "users_email_key" ON "users" ("email")',
      users_team_id_idx:
        'CREATE INDEX "users_team_id_idx" ON "users" ("team_id")',
    },
  },
  {
    name: "projects",
    schema: "public",
    primaryKey: ["id"],
    columns: [
      {
        name: "id",
        type: "integer",
        nullable: false,
        primaryKey: true,
        identity: true,
      },
      {
        name: "team_id",
        type: "integer",
        nullable: false,
        references: { table: "teams", column: "id" },
      },
      {
        name: "owner_id",
        type: "uuid",
        nullable: true,
        references: { table: "users", column: "id" },
      },
      { name: "name", type: "text", nullable: false },
      { name: "framework", type: "text", nullable: true },
      {
        name: "region",
        type: '"region"',
        nullable: false,
        default: "'fra'",
        enumValues: ["fra", "ams", "iad", "sfo"],
      },
      {
        name: "created_at",
        type: "timestamptz",
        nullable: false,
        default: "now()",
      },
    ],
  },
  {
    name: "deployments",
    schema: "public",
    primaryKey: ["id"],
    columns: [
      {
        name: "id",
        type: "integer",
        nullable: false,
        primaryKey: true,
        identity: true,
      },
      {
        name: "project_id",
        type: "integer",
        nullable: false,
        references: { table: "projects", column: "id" },
      },
      {
        name: "created_by",
        type: "uuid",
        nullable: true,
        references: { table: "users", column: "id" },
      },
      {
        name: "status",
        type: '"deployment_status"',
        nullable: false,
        default: "'queued'",
        enumValues: ["queued", "building", "ready", "failed", "canceled"],
      },
      { name: "branch", type: "text", nullable: false, default: "'main'" },
      { name: "commit_sha", type: "varchar(40)", nullable: false },
      { name: "duration_ms", type: "integer", nullable: true },
      { name: "meta", type: "jsonb", nullable: true },
      {
        name: "created_at",
        type: "timestamptz",
        nullable: false,
        default: "now()",
      },
    ],
    indexes: {
      deployments_project_id_created_at_idx:
        'CREATE INDEX "deployments_project_id_created_at_idx" ON "deployments" ("project_id", "created_at" DESC)',
    },
  },
  {
    name: "domains",
    schema: "public",
    primaryKey: ["id"],
    columns: [
      {
        name: "id",
        type: "integer",
        nullable: false,
        primaryKey: true,
        identity: true,
      },
      {
        name: "project_id",
        type: "integer",
        nullable: false,
        references: { table: "projects", column: "id" },
      },
      { name: "hostname", type: "text", nullable: false },
      {
        name: "verified",
        type: "boolean",
        nullable: false,
        default: "false",
      },
      { name: "verified_on", type: "date", nullable: true },
    ],
  },
  {
    name: "api_keys",
    schema: "auth",
    primaryKey: ["id"],
    columns: [
      {
        name: "id",
        type: "integer",
        nullable: false,
        primaryKey: true,
        identity: true,
      },
      {
        name: "user_id",
        type: "uuid",
        nullable: false,
        references: { table: "users", column: "id" },
      },
      { name: "label", type: "text", nullable: false },
      { name: "prefix", type: "varchar(12)", nullable: false },
      { name: "last_used_at", type: "timestamptz", nullable: true },
      { name: "expires_on", type: "date", nullable: true },
    ],
  },
]

/** Unique columns the mock enforces. */
const UNIQUE: Record<string, string[]> = {
  teams: ["slug"],
  users: ["email"],
  domains: ["hostname"],
}

/** What happens to referencing rows on delete: `cascade`, `set_null` or `restrict`. */
const ON_DELETE: Record<string, "cascade" | "set_null" | "restrict"> = {
  "users.team_id": "restrict",
  "projects.team_id": "restrict",
  "projects.owner_id": "set_null",
  "deployments.project_id": "cascade",
  "deployments.created_by": "set_null",
  "domains.project_id": "cascade",
  "api_keys.user_id": "cascade",
}

function seed(): Record<string, StudioRow[]> {
  const next = random(42)
  const pick = <T,>(list: T[]) => list[Math.floor(next() * list.length)]
  const hex = (n: number) =>
    Array.from({ length: n }, () => Math.floor(next() * 16).toString(16)).join(
      ""
    )
  const uuid = () =>
    `${hex(8)}-${hex(4)}-4${hex(3)}-${pick(["8", "9", "a", "b"])}${hex(3)}-${hex(12)}`
  const at = (daysAgo: number) =>
    new Date(
      Date.UTC(2026, 11, 5, 9, 0, 0) -
        daysAgo * 86_400_000 -
        Math.floor(next() * 86_400_000)
    ).toISOString()

  const teamNames = [
    ["acme", "Acme Inc.", "enterprise"],
    ["globex", "Globex", "pro"],
    ["initech", "Initech", "pro"],
    ["umbrella", "Umbrella Labs", "free"],
    ["hooli", "Hooli", "enterprise"],
    ["stark", "Stark Industries", "pro"],
    ["wayne", "Wayne Enterprises", "free"],
    ["tyrell", "Tyrell Corp.", "free"],
  ]
  const teams = teamNames.map(([slug, name, plan], i) => ({
    id: i + 1,
    slug,
    name,
    plan,
    created_at: at(400 - i * 30),
  }))

  const first = [
    "Ada",
    "Grace",
    "Linus",
    "Margaret",
    "Ken",
    "Barbara",
    "Dennis",
    "Radia",
    "Guido",
    "Frances",
    "Bjarne",
    "Hedy",
    "Tim",
    "Katherine",
    "Alan",
    "Annie",
  ]
  const last = [
    "Lovelace",
    "Hopper",
    "Torvalds",
    "Hamilton",
    "Thompson",
    "Liskov",
    "Ritchie",
    "Perlman",
    "van Rossum",
    "Allen",
    "Stroustrup",
    "Lamarr",
    "Berners-Lee",
    "Johnson",
    "Turing",
    "Easley",
  ]
  const users: StudioRow[] = Array.from({ length: 48 }, (_, i) => {
    const f = first[i % first.length]
    const l = last[(i * 7) % last.length]
    const team = teams[i % teams.length]
    return {
      id: uuid(),
      team_id: team.id,
      email: `${f.toLowerCase()}.${l.toLowerCase().replace(/[^a-z]/g, "")}${i > 15 ? i : ""}@${team.slug}.dev`,
      name: i % 11 === 5 ? null : `${f} ${l}`,
      role: i < teams.length ? "owner" : pick(["admin", "member", "member"]),
      is_active: next() > 0.12,
      settings:
        next() > 0.4
          ? {
              theme: pick(["system", "dark", "light"]),
              notifications: {
                email: next() > 0.3,
                digest: pick(["daily", "weekly"]),
              },
            }
          : null,
      created_at: at(300 - i * 5),
    }
  })

  const frameworks = ["next", "remix", "astro", "sveltekit", "hono", null]
  const words = [
    "storefront",
    "api",
    "docs",
    "dashboard",
    "auth",
    "billing",
    "marketing",
    "search",
    "worker",
    "admin",
  ]
  const projects: StudioRow[] = Array.from({ length: 24 }, (_, i) => {
    const team = teams[i % teams.length]
    const owner = users.find((u) => u.team_id === team.id && next() > 0.3)
    return {
      id: i + 1,
      team_id: team.id,
      owner_id: owner ? owner.id : null,
      name: `${team.slug}-${words[i % words.length]}`,
      framework: pick(frameworks),
      region: pick(["fra", "ams", "iad", "sfo"]),
      created_at: at(250 - i * 8),
    }
  })

  const deployments: StudioRow[] = Array.from({ length: 1500 }, (_, i) => {
    const project = projects[Math.floor(next() * projects.length)]
    const status = pick([
      "ready",
      "ready",
      "ready",
      "ready",
      "failed",
      "building",
      "queued",
      "canceled",
    ])
    const team = project.team_id
    const author = users.filter((u) => u.team_id === team)
    return {
      id: i + 1,
      project_id: project.id,
      created_by: next() > 0.1 ? pick(author).id : null,
      status,
      branch: pick([
        "main",
        "main",
        "main",
        "preview",
        "fix/login",
        "feat/search",
      ]),
      commit_sha: hex(40),
      duration_ms:
        status === "ready" || status === "failed"
          ? 8_000 + Math.floor(next() * 120_000)
          : null,
      meta: {
        trigger: pick(["push", "cli", "api", "rollback"]),
        regions: [project.region],
        ...(status === "failed" ? { error: "Build exited with code 1" } : {}),
      },
      created_at: at(180 - i * 0.12),
    }
  })

  const domains: StudioRow[] = projects.flatMap((p, i) =>
    i % 3 === 2
      ? []
      : [
          {
            id: 0,
            project_id: p.id,
            hostname: `${String(p.name).split("-")[1]}.${teams.find((t) => t.id === p.team_id)!.slug}.com`,
            verified: next() > 0.25,
            verified_on: next() > 0.4 ? at(60).slice(0, 10) : null,
          },
        ]
  )
  domains.forEach((d, i) => (d.id = i + 1))

  const apiKeys: StudioRow[] = users
    .filter(() => next() > 0.45)
    .map((u, i) => ({
      id: i + 1,
      user_id: u.id,
      label: pick([
        "CI",
        "Local dev",
        "Terraform",
        "GitHub Actions",
        "Backup job",
      ]),
      prefix: `opk_${hex(6)}`,
      last_used_at: next() > 0.3 ? at(Math.floor(next() * 30)) : null,
      expires_on: next() > 0.5 ? "2027-06-30" : null,
    }))

  return {
    teams,
    users,
    projects,
    deployments,
    domains,
    api_keys: apiKeys,
  }
}

/** The mock's saved queries at the start. */
export const STUDIO_SAVED_QUERIES = [
  {
    id: "q1",
    name: "Failed deployments",
    sql: "SELECT id, project_id, branch, created_at FROM deployments WHERE status = 'failed' ORDER BY created_at DESC LIMIT 50;",
  },
  {
    id: "q2",
    name: "Inactive users",
    sql: "SELECT email, name, team_id FROM users WHERE is_active = false;",
  },
]

function parseLiteral(text: string): StudioValue {
  const t = text.trim()
  if (/^null$/i.test(t)) return null
  if (/^(true|false)$/i.test(t)) return t.toLowerCase() === "true"
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t)
  const quoted = /^'((?:[^']|'')*)'$/.exec(t)
  if (quoted) return quoted[1].replaceAll("''", "'")
  throw new Error(`cannot read the value ${t}`)
}

/**
 * Creates one in-memory database with the studio's callbacks. Use one per mounted demo
 * (`React.useState(() => createMockStudio())`).
 */
export function createMockStudio() {
  const data = seed()
  let generation = 0
  const table = (name: string) => {
    const t = TABLES.find((x) => x.name === name)
    if (!t) throw new Error(`relation "${name}" does not exist`)
    return t
  }

  /** The schema with current row counts. */
  const schema = (): StudioSchema => ({
    dialect: "postgres",
    tables: TABLES.map((t) => ({ ...t, rowCount: data[t.name].length })),
  })

  const loadRows = async ({
    table: name,
    query,
    offset,
    limit,
  }: StudioRowsRequest): Promise<StudioRowsPage> => {
    await wait(limit === 0 ? 120 : 200)
    const t = table(name)
    const matching = sortRows(
      data[name].filter((row) => matchesFilter(row, query.filter, t)),
      query.sort.length > 0
        ? query.sort
        : [{ column: primaryKeyOf(t)[0], direction: "asc" }]
    )
    return {
      rows: matching.slice(offset, offset + limit).map((row) => ({ ...row })),
      total: matching.length,
    }
  }

  const check = (t: StudioTable, row: StudioRow, self?: StudioRow) => {
    for (const column of t.columns) {
      const value = row[column.name]
      if ((value === null || value === undefined) && !column.nullable)
        return `null value in column "${column.name}" of relation "${t.name}" violates not-null constraint`
      if (
        value !== null &&
        value !== undefined &&
        columnKind(column) === "enum" &&
        !column.enumValues?.includes(String(value))
      )
        return `invalid input value for enum ${column.type}: "${String(value)}"`
      const ref = column.references
      if (ref && value !== null && value !== undefined) {
        const exists = data[ref.table].some((r) => r[ref.column] === value)
        if (!exists)
          return `insert or update on table "${t.name}" violates foreign key constraint "${t.name}_${column.name}_fkey": key (${column.name})=(${String(value)}) is not present in table "${ref.table}"`
      }
    }
    for (const column of UNIQUE[t.name] ?? []) {
      const clash = data[t.name].some(
        (r) => r !== self && r[column] === row[column]
      )
      if (clash)
        return `duplicate key value violates unique constraint "${t.name}_${column}_key": key (${column})=(${String(row[column])}) already exists`
    }
    return null
  }

  const find = (t: StudioTable, key: StudioRow) =>
    data[t.name].find((r) => rowId(t, r) === rowId(t, key))

  const remove = (t: StudioTable, row: StudioRow): string | null => {
    for (const [ref, action] of Object.entries(ON_DELETE)) {
      const [child, column] = ref.split(".")
      const target = table(child).columns.find(
        (c) => c.name === column
      )?.references
      if (target?.table !== t.name) continue
      const dependents = data[child].filter(
        (r) => r[column] === row[target.column]
      )
      if (dependents.length === 0) continue
      if (action === "restrict")
        return `update or delete on table "${t.name}" violates foreign key constraint "${child}_${column}_fkey" on table "${child}": ${dependents.length} rows still reference it`
    }
    for (const [ref, action] of Object.entries(ON_DELETE)) {
      const [child, column] = ref.split(".")
      const target = table(child).columns.find(
        (c) => c.name === column
      )?.references
      if (target?.table !== t.name) continue
      if (action === "set_null")
        for (const r of data[child])
          if (r[column] === row[target.column]) r[column] = null
      if (action === "cascade")
        for (const r of data[child].filter(
          (r) => r[column] === row[target.column]
        ))
          remove(table(child), r)
    }
    data[t.name] = data[t.name].filter((r) => r !== row)
    return null
  }

  const commit = async (
    changes: StudioChange[]
  ): Promise<StudioCommitResult> => {
    await wait(350)
    const errors: Record<string, string> = {}
    for (const change of changes) {
      const t = table(change.table)
      if (change.type === "delete") {
        const row = find(t, change.key)
        if (!row) continue
        const error = remove(t, row)
        if (error) errors[change.id] = error
      } else if (change.type === "update") {
        const row = find(t, change.key)
        if (!row) {
          errors[change.id] = "The row no longer exists."
          continue
        }
        const next = { ...row, ...change.values }
        const error = check(t, next, row)
        if (error) errors[change.id] = error
        else Object.assign(row, change.values)
      } else {
        const row: StudioRow = {}
        for (const column of t.columns) {
          if (column.name in change.values) {
            row[column.name] = change.values[column.name]
          } else if (column.identity) {
            row[column.name] =
              Math.max(0, ...data[t.name].map((r) => Number(r[column.name]))) +
              1
          } else if (column.default === "gen_random_uuid()") {
            row[column.name] = crypto.randomUUID()
          } else if (column.default === "now()") {
            row[column.name] = new Date().toISOString()
          } else {
            row[column.name] = null
          }
        }
        const error = check(t, row)
        if (error) errors[change.id] = error
        else data[t.name].push(row)
      }
    }
    generation += 1
    return { errors }
  }

  const where = (t: StudioTable, text: string | undefined): FilterGroup => {
    const group: FilterGroup = { id: "root", combinator: "and", items: [] }
    if (!text) return group
    const parts = text.split(/\s+(and|or)\s+/i)
    for (let i = 0; i < parts.length; i += 2) {
      if (i > 0) group.combinator = parts[i - 1].toLowerCase() as "and" | "or"
      const m =
        /^"?(\w+)"?\s*(=|!=|<>|<=|>=|<|>|not\s+like|like|ilike|is\s+not\s+null|is\s+null)\s*(.*)$/i.exec(
          parts[i].trim()
        )
      if (!m || !t.columns.some((c) => c.name === m[1]))
        throw new Error(`syntax error at or near "${parts[i].trim()}"`)
      const op = m[2].toLowerCase().replace(/\s+/g, " ")
      const value = m[3] ? parseLiteral(m[3]) : null
      const text = value === null ? "" : String(value)
      const condition: FilterCondition = {
        id: filterId(),
        column: m[1],
        operator: "eq",
        value: text,
      }
      if (op === "is null") condition.operator = "is_null"
      else if (op === "is not null") condition.operator = "is_not_null"
      else if (op === "!=" || op === "<>") condition.operator = "ne"
      else if (op === "<") condition.operator = "lt"
      else if (op === "<=") condition.operator = "lte"
      else if (op === ">") condition.operator = "gt"
      else if (op === ">=") condition.operator = "gte"
      else if (op.endsWith("like")) {
        const pattern = text
        const starts = pattern.endsWith("%")
        const ends = pattern.startsWith("%")
        condition.value = pattern.replace(/^%|%$/g, "")
        condition.operator = op.startsWith("not")
          ? "not_contains"
          : starts && ends
            ? "contains"
            : starts
              ? "starts_with"
              : ends
                ? "ends_with"
                : "eq"
      }
      group.items.push(condition)
    }
    return group
  }

  const runSql = async ({
    sql,
    write,
  }: StudioSqlRequest): Promise<SqlQueryState> => {
    const started = performance.now()
    await wait(250)
    const text = sql.trim().replace(/;\s*$/, "")
    const command = (/^(\w+)/.exec(text)?.[1] ?? "").toUpperCase()
    const fail = (message: string, code = "sql_error"): SqlQueryState => ({
      sql,
      error: {
        code,
        message,
        sqlstate: code === "sql_error" ? "42601" : undefined,
      },
    })
    try {
      if (command === "SELECT") {
        const m =
          /^select\s+([\s\S]+?)\s+from\s+"?(?:\w+"?\.)?"?(\w+)"?(?:\s+where\s+([\s\S]+?))?(?:\s+order\s+by\s+"?(\w+)"?(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i.exec(
            text
          )
        if (!m)
          return fail(
            "The demo database understands SELECT … FROM … [WHERE …] [ORDER BY …] [LIMIT …], UPDATE … SET … WHERE … and DELETE FROM … WHERE … on one table."
          )
        const t = table(m[2])
        const query: DbQuery = {
          filter: where(t, m[3]),
          sort: m[4]
            ? [
                {
                  column: m[4],
                  direction: m[5]?.toLowerCase() === "desc" ? "desc" : "asc",
                },
              ]
            : [],
        }
        let rows = sortRows(
          data[t.name].filter((row) => matchesFilter(row, query.filter, t)),
          query.sort
        )
        if (m[6]) rows = rows.slice(0, Number(m[6]))
        const list = m[1].trim()
        if (/^count\(\*\)$/i.test(list))
          return {
            sql,
            result: {
              columns: [{ name: "count", type: "bigint" }],
              rows: [[rows.length]],
              row_count: 1,
              truncated: false,
              command,
              changes: 0,
              duration_ms: performance.now() - started,
            },
          }
        const names =
          list === "*"
            ? t.columns.map((c) => c.name)
            : list.split(",").map((c) => c.trim().replace(/"/g, ""))
        for (const name of names)
          if (!t.columns.some((c) => c.name === name))
            return fail(`column "${name}" does not exist`)
        const shown = rows.slice(0, 1000)
        return {
          sql,
          result: {
            columns: names.map((name) => ({
              name,
              type: t.columns.find((c) => c.name === name)!.type,
            })),
            rows: shown.map((row) => names.map((n) => row[n] ?? null)),
            row_count: shown.length,
            truncated: rows.length > 1000,
            command,
            changes: 0,
            duration_ms: performance.now() - started,
          },
        }
      }
      if (command === "UPDATE" || command === "DELETE") {
        if (!write)
          return fail(
            `${command} changes data; the statement ran read-only and was rolled back.`,
            "read_only"
          )
        const m =
          command === "UPDATE"
            ? /^update\s+"?(\w+)"?\s+set\s+([\s\S]+?)\s+where\s+([\s\S]+)$/i.exec(
                text
              )
            : /^delete\s+from\s+"?(\w+)"?\s+where\s+([\s\S]+)$/i.exec(text)
        if (!m) return fail(`${command} needs a WHERE in the demo database.`)
        const t = table(m[1])
        const filter = where(t, command === "UPDATE" ? m[3] : m[2])
        const rows = data[t.name].filter((row) => matchesFilter(row, filter, t))
        const changes: StudioChange[] = rows.map((row, i) =>
          command === "DELETE"
            ? {
                id: `sql${i}`,
                type: "delete",
                table: t.name,
                key: Object.fromEntries(
                  primaryKeyOf(t).map((c) => [c, row[c]])
                ),
              }
            : {
                id: `sql${i}`,
                type: "update",
                table: t.name,
                key: Object.fromEntries(
                  primaryKeyOf(t).map((c) => [c, row[c]])
                ),
                values: Object.fromEntries(
                  m[2].split(",").map((part) => {
                    const [column, value] = part.split("=")
                    return [
                      column.trim().replace(/"/g, ""),
                      parseLiteral(value),
                    ]
                  })
                ),
              }
        )
        const result = await commit(changes)
        const failed = Object.values(result.errors ?? {})
        if (failed.length > 0) return fail(failed[0])
        return {
          sql,
          result: {
            columns: [],
            rows: [],
            row_count: 0,
            truncated: false,
            command,
            changes: changes.length,
            duration_ms: performance.now() - started,
          },
        }
      }
      return fail(
        "The demo database understands SELECT, UPDATE and DELETE on one table."
      )
    } catch (error) {
      return fail(error instanceof Error ? error.message : String(error))
    }
  }

  return {
    schema,
    /** A copy of all rows of a table, synchronously (for single-item demos). */
    rows: (name: string) => data[name].map((row) => ({ ...row })),
    loadRows,
    commit,
    runSql,
    /** Changes after every commit (for `version`). */
    generation: () => generation,
  }
}

/** The schema of the mock database (row counts from a fresh seed). */
export const STUDIO_SCHEMA: StudioSchema = createMockStudio().schema()
