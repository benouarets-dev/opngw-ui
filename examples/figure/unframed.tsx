import { Figure } from "@/components/opngw/figure"
import { docsScreenshot } from "@/examples/docs"

/**
 * One image for both themes, without the frame (`framed={false}`) and without a caption, for
 * an image that brings its own border.
 */
export default function FigureUnframed() {
  return (
    <Figure
      src={docsScreenshot("light")}
      alt="The application overview in the light theme"
      framed={false}
      width={800}
      height={400}
      className="w-full max-w-md"
    />
  )
}
