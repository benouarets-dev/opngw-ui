import { DocsCodeBlock } from "@/components/opngw/docs-code-block"
import { Step, Steps } from "@/components/opngw/steps"

/** Three numbered steps with text and code. */
export default function StepsDemo() {
  return (
    <Steps className="w-full max-w-2xl">
      <Step title="Install the CLI">
        <p className="text-sm leading-6 text-muted-foreground">
          One binary for macOS, Linux and Windows.
        </p>
        <DocsCodeBlock code="brew install opngw/tap/opngw" lang="bash" />
      </Step>
      <Step title="Sign in">
        <p className="text-sm leading-6 text-muted-foreground">
          Opens the browser and stores a token for this machine.
        </p>
        <DocsCodeBlock code="opngw login" lang="bash" />
      </Step>
      <Step title="Deploy">
        <p className="text-sm leading-6 text-muted-foreground">
          Builds the current directory and prints the URL.
        </p>
      </Step>
    </Steps>
  )
}
