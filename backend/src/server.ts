import http from "http";
import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./db/client";
import { startChainListener } from "./events/chainListener";

async function main(): Promise<void> {
  await prisma.$connect();
  startChainListener();

  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    process.stdout.write(`TrustLock backend listening on port ${env.PORT}\n`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});