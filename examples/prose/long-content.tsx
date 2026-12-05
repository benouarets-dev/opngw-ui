import { Callout } from "@/components/opngw/callout"
import { DocsHeading, Prose } from "@/components/opngw/prose"

/**
 * German long content: compound words and an unbroken URL that must wrap, a code block, a
 * nested numbered list and a warning callout.
 */
export default function ProseLongContent() {
  return (
    <Prose className="w-full max-w-md">
      <p>
        Die Datenbankverbindungszeichenfolge steht nach der Bereitstellung in
        der Umgebungsvariable <code>DATABASE_URL</code>. Lokal holen Sie sie mit{" "}
        <code>opngw env pull --environment=produktion</code>.
      </p>
      <DocsHeading>Verbindung prüfen</DocsHeading>
      <ol>
        <li>
          Öffnen Sie die Konsole unter{" "}
          <a href="#">
            https://console.larkspur.example/t/larkspur-produktion/databases/bestellungen/verbindung
          </a>
          .
        </li>
        <li>
          Kopieren Sie die Zeichenfolge und testen Sie sie:
          <ol>
            <li>mit psql auf Ihrem Rechner,</li>
            <li>oder mit dem Abfrage-Editor in der Konsole.</li>
          </ol>
        </li>
      </ol>
      <pre>
        <code>{`psql "$DATABASE_URL" -c "select now();"`}</code>
      </pre>
      <Callout type="warning">
        Geben Sie die Zeichenfolge nie in Tickets oder Chats weiter; sie enthält
        das Passwort.
      </Callout>
    </Prose>
  )
}
