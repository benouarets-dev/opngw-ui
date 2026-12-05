"use client"

import { ProfilePage } from "@/components/opngw/profile-page"
import { Button } from "@/components/ui/button"

import { NOW, profile } from "../page-kit"

/** Without sessions and deletion, a custom avatar slot and German labels for two fields. */
export default function ProfilePageMinimal() {
  return (
    <ProfilePage
      className="w-full max-w-3xl"
      values={{
        ...profile,
        name: "Jonas Becker",
        email: "jonas@acme.dev",
        username: "jonas",
      }}
      onSave={() => {}}
      avatarSlot={
        <Button size="sm" variant="outline">
          Choose a picture…
        </Button>
      }
      locale="de"
      labels={{ name: "Name", bio: "Über mich" }}
      now={NOW}
    />
  )
}
