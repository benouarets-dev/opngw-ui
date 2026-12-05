import { cn } from "@/lib/utils"

/**
 * An image in a docs article with an optional caption. A screenshot can come as a light and a
 * dark file: the one of the current theme shows (by the `dark` class, so it follows a theme
 * toggle without JavaScript). `framed` adds a border and rounded corners.
 */
export function Figure({
  src,
  srcDark,
  alt,
  caption,
  width,
  height,
  framed = true,
  className,
}: {
  /** The image, or its light variant when `srcDark` is given. */
  src: string
  srcDark?: string
  /** Describes the image; empty only for a decorative one. */
  alt: string
  caption?: React.ReactNode
  width?: number
  height?: number
  framed?: boolean
  className?: string
}) {
  const image = cn(
    "h-auto w-full",
    framed && "rounded-lg border bg-muted/40 dark:bg-muted/20"
  )
  return (
    <figure data-slot="figure" className={cn("flex flex-col gap-2", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- any framework, files as they are */}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className={cn(image, srcDark && "dark:hidden")}
      />
      {srcDark && (
        // eslint-disable-next-line @next/next/no-img-element -- see above
        <img
          src={srcDark}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className={cn(image, "hidden dark:block")}
        />
      )}
      {caption && (
        <figcaption className="text-center text-sm text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
