import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/client";
import { createPurchaseAgreement, scanPurchaseAgreement } from "../services/purchase.service";

export const agreementsRouter = Router();

const createPurchaseSchema = z.object({
  buyerWallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  sellerWallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  amountEth: z.string().min(1),
  contractWalletPrivateKey: z.string().min(1),
});

const scanSchema = z.object({
  role: z.enum(["sender", "receiver"]),
  qrSecret: z.string().min(1),
  walletPrivateKey: z.string().min(1),
});

agreementsRouter.get("/:id", async (req, res) => {
  const agreement = await prisma.agreement.findUnique({
    where: { id: req.params.id },
  });

  const qrSecret = await prisma.qRSecret.findUnique({
    where: { agreementId: req.params.id },
  });

  if (!agreement) {
    res.status(404).json({ message: "Agreement not found" });
    return;
  }

  res.json({ agreement, qrSecret });
});

agreementsRouter.post("/purchase", async (req, res) => {
  const input = createPurchaseSchema.parse(req.body);
  const result = await createPurchaseAgreement(input);

  res.status(201).json(result);
});

agreementsRouter.post("/:id/scan", async (req, res) => {
  const input = scanSchema.parse(req.body);
  const result = await scanPurchaseAgreement({
    agreementId: req.params.id,
    ...input,
  });

  res.json(result);
});