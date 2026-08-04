import crypto from "crypto";
import { env } from "../config/env";

export type UploadResult = {
  cid: string;
  gatewayUrl: string;
  source: "pinata" | "local-hash";
};

function localCid(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

export async function uploadImageToIpfs(file: { buffer: Buffer; originalname: string; mimetype: string }): Promise<UploadResult> {
  if (!env.PINATA_JWT) {
    const cid = localCid(file.buffer);
    return {
      cid,
      gatewayUrl: `https://gateway.pinata.cloud/ipfs/${cid}`,
      source: "local-hash",
    };
  }

  const formData = new FormData();
  formData.append("file", new Blob([new Uint8Array(file.buffer)], { type: file.mimetype }), file.originalname);

  const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.PINATA_JWT}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Pinata upload failed: ${message}`);
  }

  const data = await response.json() as { IpfsHash: string };
  return {
    cid: data.IpfsHash,
    gatewayUrl: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`,
    source: "pinata",
  };
}