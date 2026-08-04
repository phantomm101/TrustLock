import cors from "cors";
import express, { type Request, type Response } from "express";
import helmet from "helmet";
import morgan from "morgan";
import { agreementsRouter } from "./routes/agreements.routes";
import { authRouter } from "./routes/auth.routes";
import { deliveryRouter } from "./routes/delivery.routes";
import { listingsRouter } from "./routes/listings.routes";
import { uploadRouter } from "./routes/upload.routes";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "trustlock-backend" });
});

app.use("/auth", authRouter);
app.use("/listings", listingsRouter);
app.use("/agreements", agreementsRouter);
app.use("/upload", uploadRouter);
app.use("/delivery", deliveryRouter);

app.use((_: Request, res: Response) => {
  res.status(404).json({ message: "Not found" });
});