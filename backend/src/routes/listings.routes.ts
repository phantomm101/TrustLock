import { Router } from "express";

export const listingsRouter = Router();

listingsRouter.get("/", (_req, res) => {
  res.status(501).json({ message: "Listings lookup not implemented yet." });
});

listingsRouter.post("/", (_req, res) => {
  res.status(501).json({ message: "Listing creation not implemented yet." });
});