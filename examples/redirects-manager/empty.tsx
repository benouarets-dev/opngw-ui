import { RedirectsManager } from "@/components/opngw/redirects-manager"

/** A new site before its first redirect: no rules and no broken links reported yet. */
export default function RedirectsManagerEmpty() {
  return <RedirectsManager defaultRules={[]} className="w-full" />
}
