import { RoomList } from "@/components/opngw/room-list"
import { rooms } from "@/examples/use-cases"

export default function RoomListDemo() {
  return <RoomList rooms={rooms} current="general" className="w-64" />
}
