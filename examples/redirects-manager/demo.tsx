"use client"

import { RedirectsManager } from "@/components/opngw/redirects-manager"
import { CMS_BROKEN_LINKS, CMS_REDIRECTS } from "@/examples/cms"

/**
 * Exact, wildcard and regex rules with hit counts. Test a URL such as /blog/hello or /p/42, import
 * a CSV, or turn a broken link into a redirect.
 */
export default function RedirectsManagerDemo() {
  return (
    <RedirectsManager
      className="w-full"
      defaultRules={CMS_REDIRECTS}
      brokenLinks={CMS_BROKEN_LINKS}
    />
  )
}
