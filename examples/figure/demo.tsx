import { Figure } from "@/components/opngw/figure"
import { docsScreenshot } from "@/examples/docs"

/** A screenshot in a light and a dark variant: switch the theme to see the other one. */
export default function FigureDemo() {
  return (
    <Figure
      src={docsScreenshot("light")}
      srcDark={docsScreenshot("dark")}
      alt="The overview of the application shop in the console"
      caption="The application overview after the first deployment."
      width={800}
      height={400}
      className="w-full max-w-2xl"
    />
  )
}
