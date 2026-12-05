import { DocsPager } from "@/components/opngw/docs-pager"
import { MockLink } from "@/blocks/mock"

/** The neighbouring pages at the end of an article. */
export default function DocsPagerDemo() {
  return (
    <DocsPager
      previous={{ title: "From a repository", href: "/guides/deploy/git" }}
      next={{ title: "Workers", href: "/guides/deploy/workers" }}
      linkAs={MockLink}
      className="w-full max-w-2xl"
    />
  )
}
