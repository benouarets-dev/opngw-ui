import { BotProtection } from "@/components/opngw/bot-protection"

import { BOT_HISTOGRAM, BOT_SETTINGS } from "../security"

/**
 * Bot protection switched off and read-only on the server: the settings are disabled, the score
 * histogram still shows the traffic, and the user-agent table is left out.
 */
export default function BotProtectionOff() {
  return (
    <BotProtection
      className="w-full"
      settings={{ ...BOT_SETTINGS, enabled: false }}
      histogram={BOT_HISTOGRAM}
    />
  )
}
