"use client"

import { AttackMap } from "@/components/opngw/attack-map"

import {
  ATTACK_FLOWS,
  NOW,
  securityClock,
  subscribeAttacks,
  TARGET_COUNTRY,
  TOP_ATTACKERS,
} from "../security"

/** Arcs from the attacking countries to the target with live pulses, and the top attackers. */
export default function AttackMapDemo() {
  return (
    <AttackMap
      className="w-full"
      flows={ATTACK_FLOWS}
      target={TARGET_COUNTRY}
      attackers={TOP_ATTACKERS}
      subscribe={subscribeAttacks}
      now={securityClock}
      initialNow={NOW}
    />
  )
}
