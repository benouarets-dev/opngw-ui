import { DocsCodeBlock } from "@/components/opngw/docs-code-block"

/** Plain text without a title, for output and unknown languages. */
export default function DocsCodeBlockPlain() {
  return (
    <DocsCodeBlock
      code={
        "$ opngw deploy\n✓ Built shop:1.4.0 in 38s\n✓ Deployed to https://shop.example.com"
      }
      className="w-full max-w-2xl"
    />
  )
}
