import crypto from "crypto";
import jwt from "jsonwebtoken";
import { SiweMessage } from "siwe";
import { env } from "../config/env";
import { prisma } from "../db/client";

function createNonce(): string {
  return crypto.randomBytes(16).toString("hex");
}

export async function issueNonce(walletAddress: string): Promise<{ nonce: string; message: string; expiresAt: Date }> {
  const nonce = createNonce();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.upsert({
    where: { walletAddress },
    update: { nonce, nonceExpiresAt: expiresAt },
    create: { walletAddress, nonce, nonceExpiresAt: expiresAt },
  });

  const siweMessage = new SiweMessage({
    domain: env.SIWE_DOMAIN,
    address: walletAddress,
    statement: "Sign in to TrustLock",
    uri: env.SIWE_URI,
    version: "1",
    chainId: env.CHAIN_ID,
    nonce,
  });

  return { nonce, message: siweMessage.prepareMessage(), expiresAt };
}

export async function verifySignature(input: { message: string; signature: string }): Promise<{ token: string; walletAddress: string }> {
  const siweMessage = new SiweMessage(input.message);
  const verification = await siweMessage.verify({
    signature: input.signature,
    domain: env.SIWE_DOMAIN,
    nonce: siweMessage.nonce,
  });

  if (!verification.success) {
    throw new Error("SIWE verification failed");
  }

  const address = verification.data.address.toLowerCase();
  const user = await prisma.user.findUnique({ where: { walletAddress: address } });

  if (!user?.nonce || !user.nonceExpiresAt || user.nonceExpiresAt.getTime() < Date.now()) {
    throw new Error("Nonce expired or missing");
  }

  if (user.nonce !== siweMessage.nonce) {
    throw new Error("Nonce mismatch");
  }

  const sessionId = crypto.randomUUID();
  const token = jwt.sign(
    { sub: address, sid: sessionId },
    env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  await prisma.$transaction([
    prisma.user.update({
      where: { walletAddress: address },
      data: { nonce: null, nonceExpiresAt: null },
    }),
    prisma.session.create({
      data: {
        id: sessionId,
        walletAddress: address,
        tokenHash: crypto.createHash("sha256").update(token).digest("hex"),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    }),
  ]);

  return { token, walletAddress: address };
}