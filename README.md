# @opngw/ui

A [shadcn/ui registry](https://ui.shadcn.com/docs/registry) with the chart components of the
opngw consoles (opngw-console, opngw-platform). The items keep the consoles' own style: the
`base-nova` style, the theme tokens and `--chart-*` colours, Geist. They are prop-driven: no item
imports application code, and every visible string comes in as a prop with an English default.

## Items

The items are listed in `registry.json` and documented on [ui.opngw.com](https://ui.opngw.com):

- **Charts:** metric strip and cell, log histogram, time-series card, top list.
- **Page:** page header, section card, detail list, empty state, status badge, copy button, code,
  secret value, danger zone, settings rows, checklist, stepper.
- **Lists and tables:** link tabs, search field, filter menu, view toggle, list toolbar, name cell,
  resource grid, data table (TanStack), resource list, pager, new button, row actions.
- **Forms and flows:** action form, create dialog, create flow (block).
- **Logs:** log table, log facets, log explorer (block).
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
pnpm dev               # the docs site on http://localhost:3010
pnpm build:registry    # shadcn build: registry/ + registry.json -> public/r/*.json
pnpm build             # static export of the site (public/r included) to out/
scripts/check.sh       # all gates: format, lint, typecheck, registry build, up to date, site build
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
  `/blocks/<name>` and without the site chrome at `/blocks/<name>/embed`.

## Deploy

The site is a static export (`output: "export"`): `pnpm build` writes `out/`, including
`out/r/*.json`. Any static file server works if it maps `/docs/installation` to
`docs/installation.html`.

- **Docker:** `docker build -t opngw-ui .` builds the export and serves it with unprivileged nginx
  on port 8080 (`deploy/nginx.conf`: clean URLs, `/r/` as JSON with CORS, immutable assets).
- **opngw:** `opngw.yaml` describes the same image as an application with a public route for
  `ui.opngw.com`, scaled to zero when idle. It uses the Dockerfile, since opngw does not build the
  `static` preset yet.
- **GitHub Actions:** `.github/workflows/deploy.yml` builds the image, pushes it to
  `ghcr.io/benouarets-dev/opngw-ui` and deploys it with
  [benouarets-dev/opngw-action](https://github.com/benouarets-dev/opngw-action) over GitHub OIDC
  (no stored secret): `main` to production, pull requests as previews with a comment. Setup: the
  repository variable `OPNGW_APPLICATION` (the application's id), the trust rules
  `repo:benouarets-dev/opngw-ui:ref:refs/heads/main` and `repo:benouarets-dev/opngw-ui:pull_request`
  on the application, and the package public.

## License

MIT, see [LICENSE](LICENSE): copy the components into any project.
