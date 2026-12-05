import { type SitePage, SiteTree } from "@/components/opngw/site-tree"

const pages: SitePage[] = [
  {
    id: "de-home",
    title: "Startseite",
    slug: "",
    status: "published",
    children: [
      {
        id: "de-leistungen",
        title: "Leistungen",
        slug: "leistungen",
        status: "published",
        children: [
          {
            id: "de-sanierung",
            title:
              "Badsanierung aus einer Hand – Planung, Ausführung und Abnahme",
            slug: "badsanierung",
            status: "changed",
          },
          {
            id: "de-waerme",
            title: "Wärmepumpen",
            slug: "waermepumpen",
            status: "scheduled",
          },
        ],
      },
      {
        id: "de-karriere",
        title: "Karriere",
        slug: "karriere",
        status: "draft",
      },
      {
        id: "de-impressum",
        title: "Impressum",
        slug: "impressum",
        status: "published",
        hidden: true,
      },
    ],
  },
]

/**
 * The page tree of a small German company site with German labels: a long page title that
 * truncates, a scheduled and a changed page, a draft and a page hidden from menus.
 */
export default function SiteTreeGerman() {
  return (
    <SiteTree
      defaultPages={pages}
      labels={{
        tree: "Seiten",
        search: "Seiten filtern…",
        actions: "Aktionen für {page}",
        open: "Bearbeiten",
        preview: "Vorschau",
        add: "Unterseite hinzufügen",
        duplicate: "Duplizieren",
        delete: "Löschen",
        newPage: "Neue Seite",
        addRoot: "Seite hinzufügen",
        hidden: "Ausgeblendet",
        copy: "Kopie",
        noMatch: "Keine Seiten gefunden.",
        statuses: {
          draft: "Entwurf",
          published: "Veröffentlicht",
          changed: "Geändert",
          scheduled: "Geplant",
          archived: "Archiviert",
        },
      }}
      className="w-full max-w-md"
    />
  )
}
