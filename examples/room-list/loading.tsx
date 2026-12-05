import { RoomList } from "@/components/opngw/room-list"

/** While the rooms load: skeleton rows in the shape of a room, announced as a status. */
export default function RoomListLoading() {
  return <RoomList rooms={[]} loading className="w-64" />
}
