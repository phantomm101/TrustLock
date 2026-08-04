import { Router } from "express";

export const uploadRouter = Router();

uploadRouter.post("/image", (_req, res) => {
  res.status(501).json({ message: "IPFS upload proxy not implemented yet." });
});