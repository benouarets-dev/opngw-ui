"use client"

import * as React from "react"

import { ProfilePage } from "@/components/opngw/profile-page"

import { NOW, profile } from "../page-kit"

/** The account page: profile, preferences, sessions and account deletion. */
export default function ProfilePageDemo() {
  const [values, setValues] = React.useState({
    name: profile.name,
    email: profile.email,
    username: profile.username,
    bio: profile.bio,
    timezone: profile.timezone,
    language: profile.language,
  })
  const [sessions, setSessions] = React.useState(profile.sessions)
  return (
    <ProfilePage
      className="w-full max-w-3xl"
      values={values}
      onSave={(changed) => setValues((v) => ({ ...v, ...changed }))}
      sessions={sessions}
      onRevoke={(id) => setSessions((s) => s.filter((x) => x.id !== id))}
      onRevokeOthers={() => setSessions((s) => s.filter((x) => x.current))}
      onDelete={() => {}}
      now={NOW}
    />
  )
}
