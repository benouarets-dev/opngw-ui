"use client"

import { ProfilePage } from "@/components/opngw/profile-page"

import { NOW, profile } from "../page-kit"

/**
 * An account managed by single sign-on: `readOnly` shows the profile and preferences without
 * save buttons or the upload; the sessions stay manageable.
 */
export default function ProfilePageReadOnly() {
  return (
    <ProfilePage
      className="w-full max-w-3xl"
      values={{
        name: profile.name,
        email: profile.email,
        username: profile.username,
        bio: profile.bio,
        timezone: profile.timezone,
        language: profile.language,
      }}
      onSave={async () => {}}
      sessions={profile.sessions}
      readOnly
      labels={{ emailHint: "Managed by your identity provider (Okta)." }}
      now={NOW}
    />
  )
}
