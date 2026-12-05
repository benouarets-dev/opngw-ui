import { cn } from "@/lib/utils"

/**
 * A numbered sequence of steps in a docs article (install, configure, deploy): a counter in a
 * circle per step on a vertical line that joins them. Render `Step`s as its children; the
 * numbers come from CSS counters, so steps can be added or removed freely.
 */
export function Steps({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <ol
      data-slot="steps"
      className={cn("flex list-none flex-col [counter-reset:step]", className)}
    >
      {children}
    </ol>
  )
}

/**
 * One step of `Steps`: a title (rendered as a heading of `level`, default `h3`, so it shows in an
 * "On this page" list when it has an `id`) and its content.
 */
export function Step({
  title,
  id,
  level = 3,
  className,
  children,
}: {
  title: React.ReactNode
  /** Anchor of the step's heading. */
  id?: string
  level?: 2 | 3 | 4
  className?: string
  children?: React.ReactNode
}) {
  const Heading = `h${level}` as "h2" | "h3" | "h4"
  return (
    <li
      data-slot="step"
      className={cn(
        "relative ml-0! flex flex-col gap-3 pb-8 pl-11 [counter-increment:step] last:pb-0",
        "before:absolute before:top-0 before:left-0 before:flex before:size-7 before:items-center before:justify-center before:rounded-full before:border before:bg-background before:font-mono before:text-xs before:font-medium before:content-[counter(step)]",
        "after:absolute after:top-9 after:bottom-1 after:left-3.5 after:w-px after:bg-border last:after:hidden",
        className
      )}
    >
      <Heading
        id={id}
        className="mt-0! scroll-mt-20 pt-0.5 text-base font-semibold tracking-tight"
      >
        {title}
      </Heading>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </li>
  )
}
