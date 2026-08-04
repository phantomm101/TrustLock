import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NETWORK_NAME: z.string().min(1).default("sepolia"),
  CHAIN_ID: z.coerce.number().int().positive(),
  RPC_URL: z.string().url(),
  CONTRACT_ADDRESS: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  ARBITER_PRIVATE_KEY: z.string().min(1),
  QR_SECRET_KEY: z.string().min(1),
  IPFS_API_KEY: z.string().min(1),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  PORT: z.coerce.number().int().positive().default(4000),
});

export const env = envSchema.parse(process.env);