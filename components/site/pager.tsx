import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import type { NavLink } from "@/lib/nav"
import { cn } from "@/lib/utils"

function PagerLink({
  link,
  direction,
}: {
  link: NavLink
  direction: "prev" | "next"
}) {
  const next = direction === "next"
  const Icon = next ? ArrowRightIcon : ArrowLeftIcon
  return (
    <Link
      href={link.href}
      rel={direction}
      className={cn(
        "group flex min-w-0 flex-1 flex-col gap-1 rounded-xl border px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-[50%]",
        next ? "items-end text-right" : "items-start"
      )}
    >
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        {!next && <Icon className="size-3.5" aria-hidden />}
        {next ? "Next" : "Previous"}
        {next && <Icon className="size-3.5" aria-hidden />}
      </span>
      <span className="max-w-full truncate font-medium">{link.title}</span>
    </Link>
  )
}

/** "Previous" and "Next" at the end of a docs page, in sidebar order. */
export function Pager({ prev, next }: { prev?: NavLink; next?: NavLink }) {
  if (!prev && !next) return null
  return (
    <nav
      aria-label="Previous and next page"
      className="flex gap-4 border-t pt-6"
    >
      {prev ? (
        <PagerLink link={prev} direction="prev" />
      ) : (
        <span className="flex-1" />
      )}
      {next ? (
        <PagerLink link={next} direction="next" />
      ) : (
        <span className="flex-1" />
      )}
    </nav>
  )
}
