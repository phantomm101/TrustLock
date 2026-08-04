import { Router } from "express";

export const deliveryRouter = Router();

deliveryRouter.post("/:id/location", (_req, res) => {
  res.status(501).json({ message: "Live location relay not implemented yet." });
});