import { Router } from "express";

export const authRouter = Router();

authRouter.post("/nonce", (_req, res) => {
  res.status(501).json({ message: "SIWE nonce flow not implemented yet." });
});

authRouter.post("/verify", (_req, res) => {
  res.status(501).json({ message: "Signature verification not implemented yet." });
});