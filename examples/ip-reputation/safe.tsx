import { IpReputationCard } from "@/components/opngw/ip-reputation"

import { NOW } from "../security"

const DAY = 86_400_000

/**
 * A safe address with sparse intelligence and no actions: a known crawler without behaviours,
 * blocklists or target countries, and a flat history.
 */
export default function IpReputationSafe() {
  return (
    <IpReputationCard
      className="w-full"
      data={{
        ip: "198.51.100.23",
        reputation: "safe",
        confidence: 0.88,
        range: "198.51.100.0/24",
        country: "SE",
        asNumber: 64512,
        asName: "Nordisk Sökmotor AB",
        reverseDns: "crawl-23.search.example.se",
        firstSeen: NOW - 420 * DAY,
        lastSeen: NOW - 2 * DAY,
        behaviors: [],
        mitre: [],
        classifications: ["crawler"],
        targetCountries: [],
        history: Array.from({ length: 30 }, () => 0),
        historyStart: NOW - 29 * DAY,
        blocklists: [],
        reports: 0,
      }}
    />
  )
}
