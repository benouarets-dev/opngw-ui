import { Callout } from "@/components/opngw/callout"
import { DocsCodeBlock } from "@/components/opngw/docs-code-block"
import { Step, Steps } from "@/components/opngw/steps"

/**
 * German steps with anchors (`id`) and h4 headings for a page section, a titled code block
 * and a callout inside a step.
 */
export default function StepsWithCallouts() {
  return (
    <Steps className="w-full max-w-2xl">
      <Step id="schluessel" level={4} title="Schlüssel anlegen">
        <p className="text-sm leading-6 text-muted-foreground">
          Unter Einstellungen › Zugangsschlüssel einen neuen Schlüssel anlegen.
        </p>
        <Callout type="important">
          Das Geheimnis wird nur einmal angezeigt.
        </Callout>
      </Step>
      <Step id="konfigurieren" level={4} title="Im CI hinterlegen">
        <DocsCodeBlock
          title=".github/workflows/deploy.yml"
          lang="yaml"
          code={`env:\n  OPNGW_TOKEN: \${{ secrets.OPNGW_TOKEN }}`}
        />
      </Step>
      <Step id="pruefen" level={4} title="Ersten Lauf prüfen">
        <p className="text-sm leading-6 text-muted-foreground">
          Der Lauf meldet die URL der neuen Bereitstellung.
        </p>
      </Step>
    </Steps>
  )
}
