import { ToolCallChip } from "@/components/opngw/tool-call-card"

/** Compact chips for chat messages and dense lists: the tool's name and its state as an icon. */
export default function ToolCallCardChips() {
  return (
    <ul className="flex max-w-md flex-wrap gap-1.5">
      <li>
        <ToolCallChip call={{ tool: "goals.list", status: "success" }} />
      </li>
      <li>
        <ToolCallChip call={{ tool: "budget.summary", status: "success" }} />
      </li>
      <li>
        <ToolCallChip call={{ tool: "agents.pause", status: "running" }} />
      </li>
      <li>
        <ToolCallChip call={{ tool: "db.apply_migration", status: "error" }} />
      </li>
      <li>
        <ToolCallChip call={{ tool: "mail.send", status: "pending" }} />
      </li>
    </ul>
  )
}
