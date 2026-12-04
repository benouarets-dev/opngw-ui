import { UserAvatar } from "@/components/opngw/user-avatar"

export default function UserAvatarDemo() {
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name="Ada Lovelace" email="ada@acme.example" />
      <UserAvatar name="Grace Hopper" email="grace@acme.example" />
      <UserAvatar name="Alan Turing" email="alan@acme.example" />
      <UserAvatar
        name=""
        email="ops@acme.example"
        className="size-10 rounded-full"
      />
    </div>
  )
}
