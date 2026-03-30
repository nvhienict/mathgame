import type { Server as SocketIOServer } from "socket.io";
import type { SessionSnapshot } from "@/types/game";

let io: SocketIOServer | null = null;

export function setSocketServer(server: SocketIOServer) {
  io = server;
}

export function emitSessionUpdate(snapshot: SessionSnapshot) {
  io?.to(snapshot.pin).emit("session:update", snapshot);
}
