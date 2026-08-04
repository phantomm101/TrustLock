import http from "http";
import { Server } from "socket.io";
import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./db/client";
import { startChainListener } from "./events/chainListener";
import { registerDeliveryTrackingSockets } from "./sockets/deliveryTracking";
import { setSocketServer } from "./realtime/socketHub";

async function main(): Promise<void> {
  await prisma.$connect();
  startChainListener();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  setSocketServer(io);
  registerDeliveryTrackingSockets(io);

  server.listen(env.PORT, () => {
    process.stdout.write(`TrustLock backend listening on port ${env.PORT}\n`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});