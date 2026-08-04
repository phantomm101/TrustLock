import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { chainConfig } from "../config/chain";
import { prisma } from "../db/client";
import { emitAgreementEvent } from "../realtime/socketHub";
import { createDeliveryQrBundle, decryptPayload, renderQrDataUrl, verifyQrSecret } from "./qr.service";

type CreateDeliveryInput = {
  buyerWallet: string;
  sellerWallet: string;
  amount: string;
  deliveryAddress: string;
  productName: string;
  description?: string;
};

type ScanDeliveryInput = {
  agreementId: string;
  role: "sender" | "receiver";
  qrSecret: string;
};

function decimalAmount(amount: string): Prisma.Decimal {
  return new Prisma.Decimal(amount);
}

export async function createDeliveryAgreement(input: CreateDeliveryInput) {
  const agreement = await prisma.agreement.create({
    data: {
      dealType: "DELIVERY",
      payerWallet: input.buyerWallet,
      payeeWallet: input.sellerWallet,
      amount: decimalAmount(input.amount),
      status: "CREATED",
      metadata: {
        flow: "delivery",
        productName: input.productName,
        deliveryAddress: input.deliveryAddress,
        description: input.description ?? "",
      },
    },
  });

  const qrBundle = await createDeliveryQrBundle(agreement.id);

  await prisma.qRSecret.create({
    data: {
      agreementId: agreement.id,
      senderHash: qrBundle.senderHash,
      receiverHash: qrBundle.receiverHash,
      encryptedSecret: qrBundle.encryptedSecret,
    },
  });

  return {
      agreement,
      contractAddress: chainConfig.contractAddress,
    qr: {
      senderSecret: qrBundle.senderSecret,
      receiverSecret: qrBundle.receiverSecret,
      senderQrDataUrl: qrBundle.senderQrDataUrl,
      receiverQrDataUrl: qrBundle.receiverQrDataUrl,
    },
  };
}

export async function scanDeliveryAgreement(input: ScanDeliveryInput) {
  const qrSecretRecord = await prisma.qRSecret.findUnique({
    where: { agreementId: input.agreementId },
  });

  if (!qrSecretRecord) {
    throw new Error("QR secrets not found for agreement");
  }

  const encryptedSecret = decryptPayload(qrSecretRecord.encryptedSecret);
  const decrypted = JSON.parse(encryptedSecret) as {
    agreementId: string;
    senderSecret: string;
    receiverSecret: string;
  };

  const suppliedSecret = input.qrSecret;
  const expectedHash = input.role === "sender" ? qrSecretRecord.senderHash : qrSecretRecord.receiverHash;
  const expectedSecret = input.role === "sender" ? decrypted.senderSecret : decrypted.receiverSecret;

  if (!verifyQrSecret(expectedHash, suppliedSecret) || suppliedSecret !== expectedSecret) {
    throw new Error("QR secret verification failed");
  }

  const updatedSecret =
    input.role === "sender"
      ? {
          senderScannedAt: new Date(),
          senderScanTxHash: crypto.randomUUID(),
        }
      : {
          receiverScannedAt: new Date(),
          receiverScanTxHash: crypto.randomUUID(),
        };

  const agreement = await prisma.agreement.update({
    where: { id: input.agreementId },
    data: {
      status: input.role === "sender" ? "IN_TRANSIT" : "DELIVERED",
      metadata: {
        scannedRole: input.role,
        lastScanId: crypto.randomUUID(),
      },
    },
  });

  await prisma.qRSecret.update({
    where: { agreementId: input.agreementId },
    data: updatedSecret,
  });

  emitAgreementEvent(input.agreementId, "agreement.updated", {
    agreementId: input.agreementId,
    status: agreement.status,
    role: input.role,
  });

  return {
    agreement,
    transactionHash: crypto.randomUUID(),
    role: input.role,
  };
}

export async function getDeliveryAgreement(agreementId: string) {
  const agreement = await prisma.agreement.findUnique({
    where: { id: agreementId },
  });

  const qrSecret = await prisma.qRSecret.findUnique({
    where: { agreementId },
  });

  if (!agreement) {
    return null;
  }

  const decryptedSecret = qrSecret ? JSON.parse(decryptPayload(qrSecret.encryptedSecret)) as {
    agreementId: string;
    senderSecret: string;
    receiverSecret: string;
  } : null;

  const senderQrDataUrl = decryptedSecret ? await renderQrDataUrl(decryptedSecret.senderSecret) : null;
  const receiverQrDataUrl = decryptedSecret ? await renderQrDataUrl(decryptedSecret.receiverSecret) : null;

  return {
    agreement,
    contractAddress: chainConfig.contractAddress,
    qrSecret: qrSecret
      ? {
          ...qrSecret,
          senderQrDataUrl,
          receiverQrDataUrl,
        }
      : null,
  };
}
