"use client"

import * as React from "react"

import { TwoFactorSetup } from "@/components/opngw/mail-security"

const SECRET = "JBSWY3DPEHPK3PXP"

/**
 * Two-factor setup from off to on: "Set up" shows the key, the code `123456` verifies, then
 * the recovery codes appear once; "Turn off" starts over. Any other code is rejected.
 */
export default function MailSecurityTwoFactor() {
  const [state, setState] = React.useState<"off" | "setup" | "on">("off")
  return (
    <TwoFactorSetup
      enabled={state === "on"}
      secret={state === "setup" ? SECRET : undefined}
      otpauthUrl={
        state === "setup"
          ? `otpauth://totp/Northwind:ada@northwind.example?secret=${SECRET}`
          : undefined
      }
      onStart={() => setState("setup")}
      onVerify={(code) => {
        if (code !== "123456") return false
        setState("on")
        return true
      }}
      onDisable={() => setState("off")}
      recoveryCodes={
        state === "on"
          ? ["4hq7-2mzk", "p9xd-81tf", "c3vn-6wqe", "r5lb-0yja", "k8ue-3sgh"]
          : undefined
      }
      className="w-full max-w-xl"
    />
  )
}
