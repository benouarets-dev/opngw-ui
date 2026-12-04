/** Swatches of theme tokens, drawn with the live values so they follow light and dark. */
export function ColorTokens({
  tokens,
}: {
  tokens: { name: string; use: string }[]
}) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {tokens.map((token) => (
        <li
          key={token.name}
          className="flex items-center gap-3 rounded-lg border p-2"
        >
          <span
            aria-hidden
            className="size-9 shrink-0 rounded-md border"
            style={{ background: `var(${token.name})` }}
          />
          <span className="flex min-w-0 flex-col">
            <code className="font-mono text-xs">{token.name}</code>
            <span className="truncate text-xs text-muted-foreground">
              {token.use}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
