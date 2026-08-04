import { Router } from "express";
import multer from "multer";
import { uploadImageToIpfs } from "../services/ipfs.service";

export const uploadRouter = Router();

const upload = multer({ storage: multer.memoryStorage() });

uploadRouter.post("/image", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ message: "File upload is required" });
    return;
  }

  const result = await uploadImageToIpfs({
    buffer: req.file.buffer,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
  });

  res.status(201).json(result);
});