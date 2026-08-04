import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/client";
import { createDeliveryAgreement, getDeliveryAgreement, scanDeliveryAgreement } from "../services/purchase.service";

export const agreementsRouter = Router();

const createDeliverySchema = z.object({
  buyerWallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  sellerWallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  amount: z.string().min(1),
  productName: z.string().min(1),
  deliveryAddress: z.string().min(1),
  description: z.string().optional(),
});

const scanSchema = z.object({
  role: z.enum(["sender", "receiver"]),
  qrSecret: z.string().min(1),
});

agreementsRouter.get("/:id", async (req, res) => {
  const data = await getDeliveryAgreement(req.params.id);

  if (!data) {
    res.status(404).json({ message: "Agreement not found" });
    return;
  }

  res.json(data);
});

agreementsRouter.post("/delivery", async (req, res) => {
  const input = createDeliverySchema.parse(req.body);
  const result = await createDeliveryAgreement(input);

  res.status(201).json(result);
});

agreementsRouter.post("/:id/scan", async (req, res) => {
  const input = scanSchema.parse(req.body);
  const result = await scanDeliveryAgreement({
    agreementId: req.params.id,
    ...input,
  });

  res.json(result);
});