import { UserAvatar } from "@/components/opngw/user-avatar"

const picture =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="steelblue"/><circle cx="32" cy="25" r="11" fill="white"/><path d="M12 58c3-12 12-18 20-18s17 6 20 18z" fill="white"/></svg>'
  )

/** Sizes from a dense list to a profile header, round and square, and one with a picture. */
export default function UserAvatarSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <UserAvatar
        name="Ada Lorenz"
        email="ada@acme.example"
        className="size-6 rounded-full [&_[data-slot=avatar-fallback]]:rounded-full [&_[data-slot=avatar-fallback]]:text-[10px]"
      />
      <UserAvatar name="Ada Lorenz" email="ada@acme.example" />
      <UserAvatar
        name="Ada Lorenz"
        email="ada@acme.example"
        className="size-12 [&_[data-slot=avatar-fallback]]:text-base"
      />
      <UserAvatar
        name="Grace Holm"
        email="grace@acme.example"
        src={picture}
        className="size-12 rounded-full"
      />
    </div>
  )
}
