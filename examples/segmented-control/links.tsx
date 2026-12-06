import { ShieldCheckIcon, KeyRoundIcon } from "lucide-react"

import { SegmentedControl } from "@/components/opngw/segmented-control"

/**
 * Link segments as a Server Component renders them: the SSO protocol lives in the URL
 * (`?protocol=saml`), the page passes the active one as `value`, and each segment is a link with
 * `aria-current` on the active one. Icons are elements, so nothing but data crosses to the client.
 */
export default function SegmentedControlLinks() {
  const protocol = "saml"
  return (
    <SegmentedControl
      aria-label="Protocol"
      value={[protocol]}
      segments={[
        {
          value: "saml",
          label: "SAML",
          href: "?protocol=saml",
          icon: <ShieldCheckIcon />,
        },
        {
          value: "oidc",
          label: "OpenID Connect",
          href: "?protocol=oidc",
          icon: <KeyRoundIcon />,
        },
        {
          value: "ldap",
          label: "LDAP",
          href: "?protocol=ldap",
          disabled: true,
        },
      ]}
    />
  )
}
