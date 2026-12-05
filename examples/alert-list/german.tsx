import { AlertList } from "@/components/opngw/alert-list"

import { ALERTS, NOW } from "../security"

/**
 * German labels, severities and statuses on the server with ten alerts per page; times and
 * counts follow `locale`.
 */
export default function AlertListGerman() {
  return (
    <AlertList
      className="w-full"
      alerts={ALERTS}
      initialNow={NOW}
      pageSize={10}
      locale="de"
      labels={{
        search: "Szenario, IP, AS oder Maschine suchen",
        allStatuses: "Alle Status",
        allSeverities: "Alle Schweregrade",
        status: "Status",
        severity: "Schweregrad",
        scenario: "Szenario",
        source: "Quelle",
        network: "AS",
        events: "Ereignisse",
        machine: "Maschine",
        time: "Zeit",
        empty: "Keine Alarme",
        noMatch: "Keine Alarme passen zu den Filtern",
        open: "Alarm {scenario} von {source} öffnen",
        range: "{from}–{to} von {total}",
        previous: "Vorherige Seite",
        next: "Nächste Seite",
        severities: {
          critical: "Kritisch",
          high: "Hoch",
          medium: "Mittel",
          low: "Niedrig",
          info: "Info",
        },
        statuses: {
          open: "Offen",
          remediated: "Behoben",
          allowlisted: "Erlaubt",
          dismissed: "Verworfen",
        },
      }}
    />
  )
}
