"use client"

import {
  ChevronRightIcon,
  FileIcon,
  FolderIcon,
  FolderOpenIcon,
  type LucideIcon,
} from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

/** A node of the tree; nodes with `children` are folders. */
export interface TreeNode {
  id: string
  label: string
  /** Instead of the file or folder icon. */
  icon?: LucideIcon
  /** Right-aligned detail: a size, a count, a badge. */
  meta?: React.ReactNode
  /** Makes the node a folder (an empty array is an empty folder). */
  children?: TreeNode[]
}

function flatten(
  nodes: TreeNode[],
  open: Set<string>,
  depth = 0,
  parent?: string
) {
  const rows: { node: TreeNode; depth: number; parent?: string }[] = []
  for (const node of nodes) {
    rows.push({ node, depth, parent })
    if (node.children && open.has(node.id)) {
      rows.push(...flatten(node.children, open, depth + 1, node.id))
    }
  }
  return rows
}

/**
 * A file or resource tree with the keyboard model of a tree view: ↑ ↓ move, → opens or goes to
 * the first child, ← closes or goes to the parent, Enter or Space selects, Home and End jump.
 * Folders open on click; `onSelect` gets leaves and folders. `defaultOpen` lists the folders
 * open at first; `selected` highlights a node (controlled), otherwise the tree keeps the last
 * selected node itself, starting at `defaultSelected`.
 */
export function TreeView({
  nodes,
  label,
  defaultOpen = [],
  selected: controlled,
  defaultSelected,
  onSelect,
  className,
}: {
  /** The top-level nodes. */
  nodes: TreeNode[]
  /** Accessible name of the tree. */
  label: string
  /** The ids of the folders open at first. */
  defaultOpen?: string[]
  /** The selected node's id (controlled). */
  selected?: string
  /** The node selected at first when `selected` is not set. */
  defaultSelected?: string
  /** Called with the node on click, Enter or Space. */
  onSelect?: (node: TreeNode) => void
  className?: string
}) {
  const [open, setOpen] = React.useState(() => new Set(defaultOpen))
  const [own, setOwn] = React.useState(defaultSelected)
  const selected = controlled ?? own
  const [focusedId, setFocused] = React.useState<string | undefined>(
    selected ?? nodes[0]?.id
  )
  const rows = flatten(nodes, open)
  // A focused node hidden by closing its folder hands the tab stop to the first row.
  const focused = rows.some((row) => row.node.id === focusedId)
    ? focusedId
    : rows[0]?.node.id

  function select(node: TreeNode) {
    setOwn(node.id)
    onSelect?.(node)
  }
  const items = React.useRef(new Map<string, HTMLDivElement>())

  function toggle(id: string, value?: boolean) {
    const next = new Set(open)
    if (value ?? !next.has(id)) next.add(id)
    else next.delete(id)
    setOpen(next)
  }

  function focus(id: string | undefined) {
    if (!id) return
    setFocused(id)
    items.current.get(id)?.focus()
  }

  function keyDown(event: React.KeyboardEvent, index: number) {
    const { node, parent } = rows[index]
    const folder = !!node.children
    const keys: Record<string, () => void> = {
      ArrowDown: () => focus(rows[index + 1]?.node.id),
      ArrowUp: () => focus(rows[index - 1]?.node.id),
      Home: () => focus(rows[0]?.node.id),
      End: () => focus(rows[rows.length - 1]?.node.id),
      ArrowRight: () =>
        folder && !open.has(node.id)
          ? toggle(node.id, true)
          : folder && focus(node.children?.[0]?.id),
      ArrowLeft: () =>
        folder && open.has(node.id) ? toggle(node.id, false) : focus(parent),
      Enter: () => {
        if (folder) toggle(node.id)
        select(node)
      },
      " ": () => select(node),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  return (
    <div
      role="tree"
      aria-label={label}
      data-slot="tree-view"
      className={cn("flex flex-col text-sm", className)}
    >
      {rows.map(({ node, depth }, index) => {
        const folder = !!node.children
        const isOpen = open.has(node.id)
        const Icon =
          node.icon ??
          (folder ? (isOpen ? FolderOpenIcon : FolderIcon) : FileIcon)
        return (
          <div
            key={node.id}
            ref={(element) => {
              if (element) items.current.set(node.id, element)
              else items.current.delete(node.id)
            }}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={folder ? isOpen : undefined}
            aria-selected={node.id === selected}
            tabIndex={node.id === focused ? 0 : -1}
            onFocus={() => setFocused(node.id)}
            onKeyDown={(event) => keyDown(event, index)}
            onClick={() => {
              if (folder) toggle(node.id)
              setFocused(node.id)
              select(node)
            }}
            style={{ paddingLeft: depth * 16 + 4 }}
            className={cn(
              "flex h-8 cursor-default items-center gap-1.5 rounded-md pr-2 outline-none select-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
              node.id === selected && "bg-muted font-medium"
            )}
          >
            <ChevronRightIcon
              aria-hidden
              className={cn(
                "size-3.5 shrink-0 text-muted-foreground transition-transform",
                !folder && "invisible",
                isOpen && "rotate-90"
              )}
            />
            <Icon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="truncate">{node.label}</span>
            {node.meta && (
              <span className="ml-auto shrink-0 pl-2 text-xs text-muted-foreground tabular-nums">
                {node.meta}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
