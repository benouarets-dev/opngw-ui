import { ShortcutHint } from "@/components/opngw/shortcut-hint"

/** Chords and sequences, on the viewer's platform and forced to Mac and others. */
export default function ShortcutHintDemo() {
  return (
    <dl className="grid grid-cols-[10rem_auto] items-center gap-x-6 gap-y-3 text-sm">
      <dt className="text-muted-foreground">Search</dt>
      <dd>
        <ShortcutHint keys="mod+k" />
      </dd>
      <dt className="text-muted-foreground">Command palette</dt>
      <dd>
        <ShortcutHint keys="mod+shift+p" />
      </dd>
      <dt className="text-muted-foreground">Go to deployments</dt>
      <dd>
        <ShortcutHint keys="g d" />
      </dd>
      <dt className="text-muted-foreground">Save (Mac)</dt>
      <dd>
        <ShortcutHint keys="mod+s" platform="mac" />
      </dd>
      <dt className="text-muted-foreground">Save (Windows)</dt>
      <dd>
        <ShortcutHint keys="mod+s" platform="other" />
      </dd>
      <dt className="text-muted-foreground">Small</dt>
      <dd>
        <ShortcutHint keys="alt+enter" size="sm" />
      </dd>
    </dl>
  )
}
