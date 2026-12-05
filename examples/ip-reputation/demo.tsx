"use client"

import { IpReputationCard } from "@/components/opngw/ip-reputation"

import { FIRST_ALERT, ipReputation } from "../security"

const data = ipReputation(FIRST_ALERT.source.ip ?? "192.0.2.1")

/** The CTI summary of an attacking address with ban and allowlist actions. */
export default function IpReputationDemo() {
  return (
    <IpReputationCard
      className="w-full"
      data={data}
      onBan={() => {}}
      onAllowlist={() => {}}
    />
  )
}
