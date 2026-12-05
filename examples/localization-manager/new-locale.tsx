import {
  LocalizationManager,
  type TranslationDocument,
} from "@/components/opngw/localization-manager"

const pages: [string, string, string][] = [
  ["home", "Startseite", "Willkommen bei der Kaffeerösterei Nordlicht"],
  ["shop", "Shop", "Frisch geröstet, in 48 Stunden bei dir"],
  ["about", "Über uns", "Seit 2011 rösten wir in kleinen Chargen"],
  ["contact", "Kontakt", "Schreib uns oder komm in der Rösterei vorbei"],
]

const documents: TranslationDocument[] = pages.map(([id, title, intro]) => ({
  id,
  title,
  type: "Page",
  states: { fr: "missing" },
  fields: [
    { name: "title", label: "Title", values: { de: title } },
    { name: "intro", label: "Intro", multiline: true, values: { de: intro } },
  ],
}))

/**
 * A German site that has just added French: German is the source and every page is still
 * missing in French, so the matrix shows the whole translation backlog.
 */
export default function LocalizationManagerNewLocale() {
  return (
    <LocalizationManager
      defaultLocales={[
        { code: "de", name: "Deutsch", default: true },
        { code: "fr", name: "Français", fallback: ["de"] },
      ]}
      defaultDocuments={documents}
      className="w-full"
    />
  )
}
