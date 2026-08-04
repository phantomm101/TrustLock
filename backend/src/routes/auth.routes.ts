import { Router } from "express";
import { z } from "zod";
import { issueNonce, verifySignature } from "../services/auth.service";

export const authRouter = Router();

const nonceSchema = z.object({
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

const verifySchema = z.object({
  message: z.string().min(1),
  signature: z.string().min(1),
});

authRouter.post("/nonce", async (req, res) => {
  const input = nonceSchema.parse(req.body);
  const result = await issueNonce(input.walletAddress.toLowerCase());

  res.json(result);
});

authRouter.post("/verify", async (req, res) => {
  const input = verifySchema.parse(req.body);
  const result = await verifySignature(input);

  res.json(result);
});