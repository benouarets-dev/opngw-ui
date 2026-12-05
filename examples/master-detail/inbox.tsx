"use client"

import { MasterDetail } from "@/components/opngw/master-detail"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"

import { team } from "../page-kit"

/** An inbox-style list with avatars, a header button, nothing selected at first. */
export default function MasterDetailInbox() {
  return (
    <MasterDetail
      className="h-96 w-full"
      listWidth="18rem"
      header={
        <Button size="sm" className="w-full">
          New message
        </Button>
      }
      items={team.map((m) => ({
        id: m.id,
        title: m.name,
        text: m.name,
        subtitle: m.email,
        leading: <UserAvatar name={m.name} email={m.email} />,
      }))}
      renderDetail={(id) => (
        <div className="p-6 text-sm">
          Conversation with {team.find((m) => m.id === id)?.name}
        </div>
      )}
    />
  )
}
