import type { MDXComponents } from "mdx/types"
import Link from "next/link"

import { CodeBlock } from "@/components/site/code-block"
import { ColorTokens } from "@/components/site/color-tokens"
import { ComponentPreview } from "@/components/site/component-preview"
import { Heading } from "@/components/site/heading"

/** A fenced code block: `pre > code.language-x`, highlighted at build time. */
async function Pre({ children }: { children?: React.ReactNode }) {
  const code =
    children && typeof children === "object" && "props" in children
      ? (children.props as { className?: string; children?: string })
      : undefined
  const lang = /language-(\w+)/.exec(code?.className ?? "")?.[1] ?? "text"
  return <CodeBlock code={String(code?.children ?? "")} lang={lang} />
}

/** A note in a bordered box. */
function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-muted/40 px-4 py-3 text-sm dark:bg-muted/20 [&>p]:m-0">
      {children}
    </div>
  )
}

const components: MDXComponents = {
  h2: ({ children }) => <Heading as="h2">{children}</Heading>,
  h3: ({ children }) => <Heading as="h3">{children}</Heading>,
  p: (props) => <p className="leading-7 text-foreground/90" {...props} />,
  a: ({ href = "", ...props }) =>
    href.startsWith("/") || href.startsWith("#") ? (
      <Link
        href={href}
        className="font-medium underline underline-offset-4"
        {...props}
      />
    ) : (
      <a
        href={href}
        className="font-medium underline underline-offset-4"
        {...props}
      />
    ),
  ul: (props) => (
    <ul className="ml-6 list-disc space-y-1.5 leading-7" {...props} />
  ),
  ol: (props) => (
    <ol className="ml-6 list-decimal space-y-1.5 leading-7" {...props} />
  ),
  code: (props) => (
    <code
      className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em] break-words"
      {...props}
    />
  ),
  pre: Pre,
  table: (props) => (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm" {...props} />
    </div>
  ),
  thead: (props) => (
    <thead className="bg-muted/40 dark:bg-muted/20" {...props} />
  ),
  tr: (props) => (
    <tr className="border-b last:border-b-0 [thead_&]:border-b" {...props} />
  ),
  th: (props) => (
    <th
      className="h-10 px-3 text-left font-medium whitespace-nowrap"
      {...props}
    />
  ),
  td: (props) => (
    <td
      className="px-3 py-2.5 align-top [&_code]:whitespace-nowrap"
      {...props}
    />
  ),
  ColorTokens,
  ComponentPreview,
  Callout,
}

export function useMDXComponents(): MDXComponents {
  return components
}
