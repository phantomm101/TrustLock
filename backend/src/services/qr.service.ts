import crypto from "crypto";
import { keccak256, toUtf8Bytes } from "ethers";
import { chainConfig } from "../config/chain";

type PurchaseQrBundle = {
  senderSecret: string;
  receiverSecret: string;
  senderHash: string;
  receiverHash: string;
  encryptedSecret: string;
};

function deriveKey(): Buffer {
  const rawKey = chainConfig.qrSecretKey.trim();

  if (/^[0-9a-fA-F]{64}$/.test(rawKey)) {
    return Buffer.from(rawKey, "hex");
  }

  const base64Candidate = Buffer.from(rawKey, "base64");
  if (base64Candidate.length === 32) {
    return base64Candidate;
  }

  return crypto.createHash("sha256").update(rawKey).digest();
}

function encryptPayload(payload: string): string {
  const key = deriveKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptPayload(encryptedPayload: string): string {
  const key = deriveKey();
  const raw = Buffer.from(encryptedPayload, "base64");
  const iv = raw.subarray(0, 12);
  const tag = raw.subarray(12, 28);
  const encrypted = raw.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

function makeSecret(): string {
  return crypto.randomBytes(32).toString("hex");
}

function makeHash(secret: string): string {
  return keccak256(toUtf8Bytes(secret));
}

export function createPurchaseQrBundle(agreementId: string): PurchaseQrBundle {
  const senderSecret = `${agreementId}:sender:${makeSecret()}`;
  const receiverSecret = `${agreementId}:receiver:${makeSecret()}`;
  const payload = JSON.stringify({ agreementId, senderSecret, receiverSecret });

  return {
    senderSecret,
    receiverSecret,
    senderHash: makeHash(senderSecret),
    receiverHash: makeHash(receiverSecret),
    encryptedSecret: encryptPayload(payload),
  };
}

export function verifyQrSecret(expectedHash: string, suppliedSecret: string): boolean {
  return makeHash(suppliedSecret) === expectedHash;
}
