import { slugify, textOf } from "@/lib/toc"
import { cn } from "@/lib/utils"

/** A section heading with an id (for the table of contents) that links to itself. */
export function Heading({
  as: Tag,
  id,
  children,
  className,
}: {
  as: "h2" | "h3"
  id?: string
  children?: React.ReactNode
  className?: string
}) {
  const anchor = id ?? slugify(textOf(children))
  return (
    <Tag
      id={anchor}
      className={cn(
        "scroll-mt-20 tracking-tight",
        Tag === "h2"
          ? "mt-6 text-xl font-semibold first:mt-0"
          : "mt-2 text-base font-semibold",
        className
      )}
    >
      <a
        href={`#${anchor}`}
        className="outline-none hover:underline focus-visible:underline"
      >
        {children}
      </a>
    </Tag>
  )
}
