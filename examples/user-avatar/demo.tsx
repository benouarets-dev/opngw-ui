import { UserAvatar } from "@/components/opngw/user-avatar"

/** Initials on colours derived from the e-mail; without a name the e-mail gives the initial. */
export default function UserAvatarDemo() {
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name="Ada Lorenz" email="ada@acme.example" />
      <UserAvatar name="Grace Holm" email="grace@acme.example" />
      <UserAvatar name="Alan Tauber" email="alan@acme.example" />
      <UserAvatar
        name=""
        email="ops@acme.example"
        className="size-10 rounded-full"
      />
    </div>
  )
}
