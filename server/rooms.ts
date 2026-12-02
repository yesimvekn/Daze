import { Room } from "./room.js";

const rooms = new Map<string, Room>();

export function getRoom(id: string): Room {
  let r = rooms.get(id);
  if (!r) { r = new Room(id); rooms.set(id, r); }
  return r;
}
