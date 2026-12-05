"use client"

import { ChevronRightIcon, GripVerticalIcon } from "lucide-react"
import * as React from "react"

import {
  type FlatTreeRow,
  flattenTree,
  isInSubtree,
  keyboardTreeMove,
  moveTreeNode,
  type TreeDrop,
  type TreeItem,
} from "@/components/opngw/cms-shared"
import { cn } from "@/lib/utils"

/** The texts of a sortable tree. */
export interface SortableTreeLabels {
  reorder: string
  expand: string
  collapse: string
  moved: string
}

export const SORTABLE_TREE_LABELS: SortableTreeLabels = {
  reorder:
    "Move {item}: drag, or use the arrow keys (left and right change the level)",
  expand: "Expand {item}",
  collapse: "Collapse {item}",
  moved: "{item} moved to level {level}, position {n}",
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

/**
 * A nested, sortable tree (an ARIA tree): drag a row's grip before, after or into another row,
 * or focus the grip and use ArrowUp / ArrowDown (order), ArrowRight (nest into the previous
 * sibling) and ArrowLeft (move out). `renderRow` draws the rest of each row.
 */
export function SortableTree<T>({
  nodes,
  onChange,
  label,
  nameOf,
  renderRow,
  maxDepth = Infinity,
  defaultCollapsed = [],
  selected,
  labels: custom,
  className,
}: {
  nodes: TreeItem<T>[]
  onChange: (nodes: TreeItem<T>[]) => void
  /** The accessible name of the tree. */
  label: string
  /** The name of a node for screen readers. */
  nameOf: (node: TreeItem<T>) => string
  renderRow: (row: FlatTreeRow<T>) => React.ReactNode
  /** The deepest allowed level (0 is the root). */
  maxDepth?: number
  defaultCollapsed?: string[]
  selected?: string
  labels?: Partial<SortableTreeLabels>
  className?: string
}) {
  const labels = { ...SORTABLE_TREE_LABELS, ...custom }
  const [collapsed, setCollapsed] = React.useState(defaultCollapsed)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const [drop, setDrop] = React.useState<{
    id: string
    position: TreeDrop
  } | null>(null)
  const [message, setMessage] = React.useState("")
  const rows = flattenTree(nodes, collapsed)
  const id = React.useId()

  const announce = (next: TreeItem<T>[], nodeId: string) => {
    const row = flattenTree(next).find((r) => r.node.id === nodeId)
    if (row)
      setMessage(
        fmt(labels.moved, {
          item: nameOf(row.node),
          level: row.depth + 1,
          n: row.index + 1,
        })
      )
  }
  const focusHandle = (nodeId: string) =>
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(
          `[data-tree-handle="${CSS.escape(`${id}:${nodeId}`)}"]`
        )
        ?.focus()
    )

  return (
    <>
      <ul
        role="tree"
        aria-label={label}
        className={cn("flex flex-col", className)}
      >
        {rows.map((row) => {
          const { node, depth } = row
          const hasChildren = !!node.children?.length
          const isCollapsed = collapsed.includes(node.id)
          const name = nameOf(node)
          const target = drop?.id === node.id ? drop.position : null
          return (
            <li
              key={node.id}
              role="treeitem"
              aria-level={depth + 1}
              aria-setsize={row.siblings}
              aria-posinset={row.index + 1}
              aria-expanded={hasChildren ? !isCollapsed : undefined}
              aria-selected={selected ? selected === node.id : undefined}
              onDragOver={(e) => {
                if (!dragging || isInSubtree(nodes, dragging, node.id)) return
                e.preventDefault()
                const r = e.currentTarget.getBoundingClientRect()
                const y = (e.clientY - r.top) / r.height
                const position: TreeDrop =
                  y < 0.3
                    ? "before"
                    : y > 0.7 || depth + 1 > maxDepth
                      ? "after"
                      : "inside"
                if (drop?.id !== node.id || drop.position !== position)
                  setDrop({ id: node.id, position })
              }}
              onDrop={(e) => {
                if (!dragging || !drop) return
                e.preventDefault()
                const next = moveTreeNode(
                  nodes,
                  dragging,
                  drop.id,
                  drop.position
                )
                onChange(next)
                announce(next, dragging)
                setDragging(null)
                setDrop(null)
              }}
              className={cn(
                "relative",
                dragging === node.id && "opacity-50",
                target === "before" &&
                  "before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:bg-primary",
                target === "after" &&
                  "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-primary"
              )}
            >
              <div
                data-tree-row
                className={cn(
                  "flex min-h-10 items-center gap-1 rounded-md pr-2 hover:bg-muted/50",
                  target === "inside" && "bg-primary/10 ring-2 ring-primary/40",
                  selected === node.id && "bg-muted"
                )}
                style={{ paddingLeft: `${depth * 1.5 + 0.25}rem` }}
              >
                <button
                  type="button"
                  draggable
                  data-tree-handle={`${id}:${node.id}`}
                  aria-label={fmt(labels.reorder, { item: name })}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move"
                    e.dataTransfer.setData("text/plain", node.id)
                    const rowEl = e.currentTarget.closest("[data-tree-row]")
                    if (rowEl) e.dataTransfer.setDragImage(rowEl, 16, 16)
                    setDragging(node.id)
                  }}
                  onDragEnd={() => {
                    setDragging(null)
                    setDrop(null)
                  }}
                  onKeyDown={(e) => {
                    if (
                      ![
                        "ArrowUp",
                        "ArrowDown",
                        "ArrowLeft",
                        "ArrowRight",
                      ].includes(e.key)
                    )
                      return
                    e.preventDefault()
                    const next = keyboardTreeMove(
                      nodes,
                      node.id,
                      e.key,
                      maxDepth
                    )
                    if (!next) return
                    if (e.key === "ArrowRight") {
                      // Open the new parent so the moved row stays visible.
                      const prev = flattenTree(nodes).find(
                        (r) =>
                          r.parentId === row.parentId &&
                          r.index === row.index - 1
                      )
                      if (prev)
                        setCollapsed((c) => c.filter((x) => x !== prev.node.id))
                    }
                    onChange(next)
                    announce(next, node.id)
                    focusHandle(node.id)
                  }}
                  className="cursor-grab rounded p-1 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                >
                  <GripVerticalIcon className="size-4" />
                </button>
                {hasChildren ? (
                  <button
                    type="button"
                    aria-label={fmt(
                      isCollapsed ? labels.expand : labels.collapse,
                      {
                        item: name,
                      }
                    )}
                    onClick={() =>
                      setCollapsed((c) =>
                        isCollapsed
                          ? c.filter((x) => x !== node.id)
                          : [...c, node.id]
                      )
                    }
                    className="rounded p-0.5 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronRightIcon
                      className={cn(
                        "size-4 transition-transform",
                        !isCollapsed && "rotate-90"
                      )}
                    />
                  </button>
                ) : (
                  <span className="w-5" aria-hidden />
                )}
                {renderRow(row)}
              </div>
            </li>
          )
        })}
      </ul>
      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>
    </>
  )
}
