# @opngw/ui

A [shadcn/ui registry](https://ui.shadcn.com/docs/registry) with the chart components of the
opngw consoles (opngw-console, opngw-platform). The items keep the consoles' own style: the
`base-nova` style, the theme tokens and `--chart-*` colours, Geist. They are prop-driven: no item
imports application code, and every visible string comes in as a prop with an English default.

## Items

The items are listed in `registry.json` and documented on [ui.opngw.com](https://ui.opngw.com):

- **Charts:** metric strip and cell, log histogram, time-series card, top list.
- **Dashboards:** stat card, sparkline, trend badge, donut chart card, bar chart card, distribution
  bar, gauge, heatmap (calendar and hour of week), uptime bars, funnel chart, scatter chart card,
  latency chart, treemap card, time range picker, refresh picker, widget frame, dashboard grid,
  dashboard overview and builder (blocks).
- **Charts (more):** chart card (view-as-table toggle, role=img summary, interactive legend) and
  chart kit (palette colours, Other fold, CSV / SVG / PNG export), multi-bar chart (stacked,
  grouped, 100 %, horizontal, diverging, with targets), combo chart (bars and lines on one axis),
  waterfall chart, bullet chart, radar chart card, area chart card (stacked, 100 %, streamgraph,
  overlap), small multiples, slope chart, dot plot (dots, lollipops, dumbbells), box plot,
  histogram, drill-down pie, Sankey chart (layout shared with the user journey), sparkline table,
  progress rings and KPI forecast (target, forecast band, on-track status); the calendar heatmap
  gained cell sizes, fixed thresholds and selectable days.
- **Dashboards (features):** pivot table (nested expandable groups, sum / average / count / min /
  max, totals, heat colouring, field pickers, CSV export), table chart (inline bars, heat cells,
  deltas, sparklines, conditional formatting with status icons), chart builder (dataset,
  dimension, breakdown, measures, chart type, palette colours, options, live preview, emits a
  spec; small multiples for mixed units), dashboard filters (global filter bar, cross-filtering
  provider, comparison-period toggle), chart annotations (markers and ranges with notes, editable
  on the chart), export and share (PNG / SVG / CSV, share link, embed, scheduled reports) and
  dashboard templates (template gallery, widget catalogue and picker, chart-type chooser); SaaS metrics,
  e-commerce, infrastructure, marketing and chart-builder dashboards (blocks).
- **Page:** page header, section card, detail list, empty state, status badge, copy button, code,
  secret value, danger zone, settings rows, checklist, stepper.
- **Page kit:** page header with breadcrumbs, stats, tabs, compact and sticky variants; empty states
  (first use, no results, error, permission, offline, illustration slot); error pages (403, 404,
  500, 503 inline in the console or full page on section error); onboarding (checklist widget,
  progress, welcome dialog, setup wizard); product tour with spotlight and coach marks;
  announcement banner and what's-new dialog; changelog timeline with tag filters; pricing
  comparison matrix; status page (uptime bars, incidents, maintenance, subscribe); help panel;
  feedback widget (stars, emoji, thumbs, NPS, screenshot slot); comment thread with @mentions and
  reactions; reaction picker; inline edit; share menu; shortcut hints; page skeletons for every
  page type; inline alerts and toast helpers; confirm dialog (type-to-confirm); sticky save bar;
  split view; master-detail; settings layout; profile page; team members and invitations; API
  keys; audit log; usage and billing; onboarding, status page, changelog, settings and errors
  blocks.
- **Applications:** application diagram (routes, gateway, components and their resources as a
  graph: collapsible cards, path highlighting, focus mode, search, pan and zoom, minimap, stacked
  list on narrow widths), binding list, application overview and architecture (blocks).
- **Lists and tables:** link tabs, underline tabs, search field, filter menu, view toggle, list
  toolbar, name cell, resource grid, data table (TanStack), resource list, pager, new button, row
  actions.
- **Forms and flows:** action form, create dialog, create flow (block).
- **Logs:** log table, log facets, log explorer (block).
- **Projects:** issue badges, issue card, Kanban board, sprint header, backlog list, issue detail,
  roadmap timeline, burndown chart, event calendar, team calendar (block).
- **Documents:** PDF viewer (pdf.js) with text search, Markdown editor, image lightbox, document
- **Documents (blocks):** block editor (Notion-style on Tiptap: slash menu, drag handles, bubble
  toolbar, toggles, callouts, columns, mentions, cover and icon), notes page (block).
  editor (Tiptap; Word-like A4 / US Letter sheets with real pagination, ribbon, ruler, tables,
  find and replace, print as shown) and a document workspace (block).
- **Forms (more):** environment editor, tag input, cron editor, permission matrix, calendar, date
  picker, date range picker.
- **Forms (standard):** select box (icons, search, async, creatable), multi-select, radio cards,
  checkbox cards, segmented control, number input, slider field, password input, OTP input, phone
  input, colour picker, rating, form field, avatar group, breadcrumbs, settings form (block).
- **Mail:** mailbox nav (accounts, folders tree, coloured labels, drop targets), mail list
  (windowed, multi-select, hover and bulk actions, drag to folders), mail thread (sandboxed HTML
  with blocked remote images, quoted-text folding, attachments, invite card, SPF/DKIM/DMARC
  warning), mail composer and compose dock (contacts, Tiptap body, attachments, schedule, undo
  send), mail search (operator chips, `parseMailQuery()`), mail settings (signatures, rules,
  vacation responder, identities with DKIM), mail shortcuts (Gmail keys), Sieve editor (rule
  builder and code), mail security (app passwords, TOTP, sessions, S/MIME and OpenPGP keys),
  mail spam (score report, allow and block lists), mail account (quota, sharing ACLs,
  forwarding, client setup), mail admin (DNS checklist, accounts, queue, DMARC and TLS-RPT
  reports, delivery log, spam filter); mail inbox, suite, settings and admin (blocks).
- **Newsletter:** email builder (drag-and-drop blocks with keyboard moves and live-region
  announcements, properties panel, undo/redo, desktop/mobile and plain-text preview, merge tags,
  templates) and email renderer (pure, server-side: table layout, inline styles, Outlook
  conditional comments, preheader, bulletproof buttons, plain text; four starter templates);
  subscriber list (search, status/list/tag filters and paging in the URL, bulk tag/move/delete
  as Server Actions, CSV import with column mapping, export link, consent records), audience
  manager (lists, segments with a rule builder), campaign list, campaign editor (sender,
  audience, content, test send, schedule or send now), campaign stats; public forms that work
  without JavaScript: newsletter signup (inline, card, modal, embed snippet; honeypot, double
  opt-in states), subscription confirm, unsubscribe form, preference center; newsletter
  dashboard and signup, confirm and unsubscribe pages (blocks).
- **Calendar and contacts:** calendar planner (day, week, month, agenda, year; RRULE expansion),
  event editor (time zones, recurrence, reminders, guests, free/busy), free/busy assistant,
  contacts list (address books, A–Z, merge duplicates, vCard), contact detail and editor
  (vCard 4), task list (VTODO), file shares (WebDAV); calendar and contacts (blocks).
- **Analytics:** privacy-friendly web analytics like Umami, Plausible or Fathom (aggregates only,
  no personal data): overview KPI strip, visitors chart with comparison and annotations,
  breakdown table (click to filter, details dialog), filter bar with segments and URL params,
  world map (Natural Earth, no map library), realtime feed, goals and events, funnel analysis,
  retention cohorts, user journey (SVG Sankey), website switcher, site settings with tracking
  snippet; website, realtime and funnels & retention blocks.
- **Activity:** activity feed, notification center.
- **Agents:** AI-agent orchestration run like a company: agent avatar and status badge, agent
  card, agent roster (filters, bulk pause and resume), org chart (tree with zoom, pan and a list
  on phones), goal tree (mission to tasks with progress), agent task board, heartbeat timeline,
  run transcript with trace waterfall, tool call card, agent chat, approval queue with audit
  trail, budget meter, cost breakdown and agent config editor; agents dashboard, org chart,
  agent, run, approvals and goals blocks.
- **Developer tools:** JSON viewer, diff viewer, tree view, browser live view (Browser Run screencast
  with input forwarding).
- **Databases:** data browser, SQL editor and result, database explorer, database studio (Prisma /
  Drizzle Studio style: grid with buffered edits, filter bar, relations, schema diagram; blocks).
- **Trades:** job card and job board (Kanban and list along the job pipeline), dispatch board
  (Plantafel: drag, resize, conflicts, absences, capacity), time tracker and timesheet, material
  list, site documentation with photo annotations and defects, measurement sheet (Aufmaß with
  formulas), work report with signature, customer site card; dashboard, dispatch, job and mobile
  blocks.
- **Security:** a CrowdSec-style security suite: overview (KPIs, attack timeline by scenario,
  threat gauge), alert list and detail (events, log lines, payload, ban / allowlist), decision list
  (live countdowns, bulk delete, validated new decision), IP reputation (CTI), scenario list and hub
  collections, bouncer list with one-time API keys, blocklist manager (import, allowlists with
  expiry), WAF rules (modes, exclusions, virtual patches, request inspector, test request), rate-limit
  rules, bot protection, live attack map and security notifications; overview, alerts, IP, WAF and
  hub blocks.
- **CRM:** record header (person, company, deal with stage stepper), properties panel (13 typed
  inline editors, groups, hidden fields, history, custom properties), timeline (emails, calls,
  meetings, notes, tasks, stage changes, forms; pinned notes, composer, @mention comments),
  associations with buying roles, deal pipeline (weighted totals, rotting, won / lost reasons,
  swimlanes), deal forecast against quota, lead scoring with rules editor and conversion, filter
  builder (AND / OR), record table (saved views, inline edit, bulk actions, table / board / list),
  email sequences, task queue with focus mode, CSV import wizard, duplicate merge, segments with a
  live count, sales dashboard widgets and a meeting booking page with availability settings;
  contacts, contact, company, pipeline, deal, dashboard, sequences and booking blocks.
- **Billing:** usage meter, plan picker.
- **Docs:** callout, docs code block (Shiki on the server or in the browser), code tabs, steps,
  figure, diagram (pan and zoom), prose, docs sidebar, on this page, docs pager, area navigation,
  docs area cards, docs search, docs shell (block), docs article and home (blocks).
- **Signing:** signature pad (draw, type, upload), signing recipients, signing field editor
  (DocuSign-style prepare step with text tags, undo and redo), signing view (guided signer flow),
  envelope status (list, detail, audit trail), signed PDF (pdf-lib stamping with an audit
  certificate; a simple electronic signature), signing document (pdf.js pages with field
  overlays), and the prepare, sign and envelopes blocks.
- **Commerce admin:** product variants editor (options, variant matrix, bulk edit, SKUs), inventory manager (locations, adjustments, transfers, low stock, history), order list and order detail (status chips, partial fulfilment with tracking, refunds with restock, packing slip and label, timeline, notes, tags), returns manager (RMA: approve, label, inspect, refund or exchange), discount builder (percentage, fixed, free shipping, buy X get Y, conditions, limits, bulk codes), subscription plans and subscription list (pause, skip, swap, cancel with reason), shipping zones (flat, weight, price, free above, carrier rates), tax settings (inclusive / exclusive, reduced rates, EU OSS hint), customer list and detail (segments, lifetime value, consent, addresses), collection editor (manual or automated, merchandising order), shop analytics (KPIs, sales by channel, funnel, top products), money input and commerce-format helpers; orders, order detail, products & variants, inventory, discounts and dashboard blocks.
- **Storefront:** product cards (minimal, detailed, horizontal, quick-add), product gallery (thumbnails, zoom, video, carousel), variant picker (swatches, images, buttons, dropdown, stock state), quantity stepper, cart drawer and mini cart with free-shipping progress, product carousel and Frequently bought together, product reviews (histogram, photos, write a review), size guide, wishlist, product compare, collection page with faceted filters (sidebar or drawer, price range, sort, chips, paged, load more, infinite), search with instant results, checkout (one page or steps, express and address autocomplete slots, order summary), order confirmation, order tracking, customer account (orders, addresses, payment methods, subscriptions), gift card input and consent banner; collection, product page, cart & checkout and account blocks.
- **Support (help centre and service):** knowledge base (help centre home with instant search, category and article pages with table of contents, “Was this helpful?” and related articles, search results), article editor (block editor, visibility, versions), macros with variables and actions plus a macro picker in the ticket composer, SLA policies (targets per priority, business hours, holidays, breach rules), support automations (when → if → then rules, round-robin / load-balanced / skills-based assignment), live chat widget (bubble, side panel, embedded; offline form, typing, attachments, CSAT) and agent console with visitor details, CSAT and NPS surveys and report, agent workspace (status, capacity, queues, team presence), customer portal (my requests, new request with article suggestions, request detail), support dashboard widgets; help center, article, live chat, dashboard and customer portal blocks.
- **Payments:** card input with brand detection, IBAN input, payment method picker.
- **Business documents:** line items editor (positions, VAT groups, integer-cent totals), invoice
  PDF renderer (DIN 5008, German / English, embedded fonts, GiroCode, ZUGFeRD / XRechnung XML),
  quote builder with live PDF preview and document lifecycle, document list, receipt scanner
  (capture, crop, recognition review); invoice editor, invoices overview and receipt inbox (blocks).
- **CMS:** content type builder (collections and singletons, every field type incl. repeaters and
  dynamic zones, validation, localisation, schema JSON), entry list (status, locales, saved views,
  bulk actions, table and grid), entry editor (generated form, publish and schedule, history with
  diff and restore, autosave, preview, presence), media library (folders, uploads with progress,
  focal point, crops, picker dialog), SEO panel (SERP and social previews, JSON-LD, score),
  navigation editor (nested menus, mega menus, keyboard reordering), site tree, localization
  manager, redirects manager (wildcards, regex, CSV, broken links), form builder (submissions, spam
  settings), content calendar and webhook settings; entries, entry editor, content model, media,
  navigation and page builder blocks.
- **Sections:** marketing page sections with a variant prop each, sample content in examples: hero,
  logo cloud, features, stats, testimonials, pricing, FAQ, call to action, team, blog, contact,
  footer, navbar, content, timeline, gallery, download badges, announcement banner and error pages;
  a page renderer that draws a page from a JSON list of sections (a CMS dynamic zone) with a
  selectable editing mode, a section picker with live thumbnails; SaaS, agency and product launch
  pages (blocks).
- **Shell:** user avatar, help buttons, search command, organization switcher, user menu, app
  sidebar, top bar, console shell (block).

Every item installs to `components/opngw/<name>.tsx` (the `@components` alias of the consuming
project) and pulls its shadcn dependencies, npm packages and other `@opngw` items. Links render as
`<a>` unless a framework link comes in as `linkAs`; every visible string is a prop with an English
default.

## Use

Register the namespace in `components.json`:

```json
{
  "registries": {
    "@opngw": "https://ui.opngw.com/r/{name}.json"
  }
}
```

Then install items:

```sh
npx shadcn add @opngw/metric-strip @opngw/metric-cell
```

Until the registry is published, install from a local build by file path:

```sh
npx shadcn add /path/to/opngw-ui/public/r/metric-cell.json
```

Installed files are not edited in the consuming app; change them here and install again.

## Develop

```sh
pnpm install
pnpm dev               # the docs site on http://localhost:3010 (scripts/site-data.mjs --watch, next dev)
pnpm build:registry    # shadcn build: registry/ + registry.json -> public/r/*.json
pnpm build:worker      # OpenNext: next build, then the worker in .open-next
pnpm preview           # the worker in workerd (wrangler dev) on http://localhost:8787
scripts/check.sh       # all gates: format, lint, typecheck, registry, worker build, size, workerd run
```

- `registry/opngw/` holds the item sources, `registry.json` the item list. The built JSON in
  `public/r` is committed; it is what `https://ui.opngw.com/r/{name}.json` serves.
- `examples/<item>/<example>.tsx` are the live examples (`demo` is the top preview); the JSDoc of
  the default export is the example's description.
- `content/docs/*.mdx` are the hand-written docs pages, `content/components/<item>.mdx` optional
  usage notes of an item. Component pages, install commands, the navigation, the search and the
  props tables are generated from `registry.json` and the sources, so a new item appears by
  itself.
- `blocks/<name>.tsx` are whole console pages with mock data (`blocks/mock.tsx`), at
  `/blocks/<name>` and without the site chrome at `/blocks/<name>/embed`. Each needs its title in
  `lib/block-titles.ts` (also the sidebar order); the build fails without it.
- `scripts/site-data.mjs` reads the repository before every build and dev start, because the
  pages render in workerd without it: `lib/generated/site-data.json` (the files a code tab may
  show, the examples, the JSDoc descriptions, the props tables parsed with TypeScript, the MDX
  headings) and `public/src/<path>.txt` (the examples', blocks' and native kit's sources). Both
  are ignored by git; `pnpm dev` keeps them current while it runs.
- The code tabs fetch their file when they open and highlight it in the browser: a registry file
  from its item's `/r/{name}.json`, any other file from `/src/<path>.txt`. The navigation is built
  in the browser from the bundled `registry.json`.

## Deploy

The site is a Next.js Worker built by [OpenNext for Cloudflare](https://opennext.js.org/cloudflare)
(`opennextjs-cloudflare build`), an opngw isolate without a container or web server.

- **Rendering:** nothing is prerendered into the bundle. Every page renders in the worker on its
  first request (`dynamic = "force-static"`, no static params) and lands in OpenNext's incremental
  cache, the KV namespace `NEXT_INC_CACHE_KV` (`open-next.config.ts`); later requests are served
  from there. The keys carry the build id, so a deployment starts with an empty cache and nothing
  is ever revalidated.
- **Assets:** only real files: `/_next/static` (JavaScript, CSS, fonts), `public/` with the
  registry under `/r` and the sources under `/src`. The runner serves them before the worker.
- **`wrangler.jsonc`:** `main: .open-next/worker.js`, `assets` from `.open-next/assets`, the KV
  namespace, the Images binding and the route `ui.opngw.com`. opngw translates it on every
  deployment into one isolate component (the `wrangler` preset runs `opennextjs-cloudflare build`
  and Wrangler's dry-run deploy). The same file deploys to Cloudflare with `wrangler deploy`.
- **Size:** `scripts/check.sh` fails when the worker bundle and the assets together grow past the
  size budget, or the assets past the Worker limits (20 000 files, 25 MiB each).
- **`public/_headers`:** `/r/*` with `Access-Control-Allow-Origin: *` and five minutes of caching
  for the shadcn CLI, `/_next/static/*` cached as immutable.
- **GitHub Actions:** `.github/workflows/deploy.yml` deploys with
  [benouarets-dev/opngw-action](https://github.com/benouarets-dev/opngw-action) over GitHub OIDC
  (no stored secret): `main` to production; opngw builds the commit from the connected
  repository, so there is no image. Setup: the application connected to this repository, the
  repository variable `OPNGW_APPLICATION` (the application's id) and the trust rules
  `repo:benouarets-dev/opngw-ui:ref:refs/heads/main` and `repo:benouarets-dev/opngw-ui:pull_request`
  on the application.

## License

MIT, see [LICENSE](LICENSE): copy the components into any project.
