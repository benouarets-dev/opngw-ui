"use client"

import * as React from "react"

import { BotProtection } from "@/components/opngw/bot-protection"

import { BOT_HISTOGRAM, BOT_SETTINGS, BOT_USER_AGENTS } from "../security"

/** Challenge type, score threshold, verified bots, the score histogram and top user agents. */
export default function BotProtectionDemo() {
  const [settings, setSettings] = React.useState(BOT_SETTINGS)
  return (
    <BotProtection
      className="w-full"
      settings={settings}
      onChange={setSettings}
      histogram={BOT_HISTOGRAM}
      userAgents={BOT_USER_AGENTS}
    />
  )
}
