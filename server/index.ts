import { createServer } from "node:http";
import next from "next";
import { Server as SocketIOServer } from "socket.io";
import { setSocketServer } from "@/server/realtime";

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = Number(process.env.PORT ?? 3000);

async function bootstrap() {
  const app = next({ dev, hostname, port });
  const handle = app.getRequestHandler();

  await app.prepare();

  const server = createServer((request, response) => {
    handle(request, response);
  });

  const io = new SocketIOServer(server, {
    path: "/socket.io",
    cors: {
      origin: "*"
    }
  });

  setSocketServer(io);

  io.on("connection", (socket) => {
    socket.on("session:join", ({ pin }: { pin: string }) => {
      socket.join(pin);
    });

    socket.on("session:leave", ({ pin }: { pin: string }) => {
      socket.leave(pin);
    });
  });

  server.listen(port, hostname, () => {
    console.log(`Math Game MVP ready on http://localhost:${port}`);
  });
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
