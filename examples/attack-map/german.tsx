import { AttackMap } from "@/components/opngw/attack-map"

import { ATTACK_FLOWS, NOW, TARGET_COUNTRY, TOP_ATTACKERS } from "../security"

/**
 * A static snapshot in German on the server: no live stream, so no pulses, five attackers and
 * German country names, numbers and times.
 */
export default function AttackMapGerman() {
  return (
    <AttackMap
      className="w-full"
      flows={ATTACK_FLOWS}
      target={TARGET_COUNTRY}
      attackers={TOP_ATTACKERS.slice(0, 5)}
      initialNow={NOW}
      locale="de"
      labels={{
        title: "Angriffe",
        live: "Live",
        paused: "Animation aus (reduzierte Bewegung)",
        summary: "Angriffe aus {count} Ländern auf {target}",
        target: "Geschützte Anwendungen in {country}",
        attackers: "Häufigste Angreifer",
        ip: "IP",
        network: "AS",
        scenario: "Szenario",
        count: "Ereignisse",
        lastSeen: "Zuletzt gesehen",
        inspect: "{ip} untersuchen",
        empty: "Keine Angriffe",
        map: {
          metric: "Angriffe",
          less: "Weniger",
          more: "Mehr",
          noData: "Keine Daten",
          summary:
            "Karte der {metric} nach Land: {count} Länder, die meisten aus {top} ({topValue})",
          country: "{country}: {value} {metric}",
        },
      }}
    />
  )
}
