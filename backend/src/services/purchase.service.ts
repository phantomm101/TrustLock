import { Prisma } from "@prisma/client";
import { parseEther } from "ethers";
import { prisma } from "../db/client";
import { contractService } from "./contract.service";
import { createPurchaseQrBundle, decryptPayload, verifyQrSecret } from "./qr.service";

type CreatePurchaseInput = {
  buyerWallet: string;
  sellerWallet: string;
  amountEth: string;
  contractWalletPrivateKey: string;
};

type ScanPurchaseInput = {
  agreementId: string;
  role: "sender" | "receiver";
  qrSecret: string;
  walletPrivateKey: string;
};

function decimalAmount(amountEth: string): Prisma.Decimal {
  return new Prisma.Decimal(amountEth);
}

export async function createPurchaseAgreement(input: CreatePurchaseInput) {
  const amountWei = parseEther(input.amountEth);
  const writeContract = contractService.getWriteContract(input.contractWalletPrivateKey);
  const createTx = await writeContract.createPurchase(input.sellerWallet, amountWei);
  const chainAgreementId = createTx.hash;
  await createTx.wait();

  const agreement = await prisma.agreement.create({
    data: {
      chainAgreementId,
      dealType: "PURCHASE",
      payerWallet: input.buyerWallet,
      payeeWallet: input.sellerWallet,
      amount: decimalAmount(input.amountEth),
      status: "CREATED",
      metadata: {
        amountWei: amountWei.toString(),
        flow: "purchase",
      },
    },
  });

  const qrBundle = createPurchaseQrBundle(agreement.id);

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
    blockchain: {
      transactionHash: createTx.hash,
      chainAgreementId,
    },
    qr: {
      senderSecret: qrBundle.senderSecret,
      receiverSecret: qrBundle.receiverSecret,
    },
  };
}

export async function scanPurchaseAgreement(input: ScanPurchaseInput) {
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

  const suppliedSecret = input.role === "sender" ? decrypted.senderSecret : decrypted.receiverSecret;
  const expectedHash = input.role === "sender" ? qrSecretRecord.senderHash : qrSecretRecord.receiverHash;

  if (!verifyQrSecret(expectedHash, suppliedSecret)) {
    throw new Error("QR secret verification failed");
  }

  const writeContract = contractService.getWriteContract(input.walletPrivateKey);
  const tx =
    input.role === "sender"
      ? await writeContract.scanSenderQR(input.agreementId, expectedHash)
      : await writeContract.scanReceiverQR(input.agreementId, expectedHash);
  await tx.wait();

  const updatedSecret =
    input.role === "sender"
      ? {
          senderScannedAt: new Date(),
          senderScanTxHash: tx.hash,
        }
      : {
          receiverScannedAt: new Date(),
          receiverScanTxHash: tx.hash,
        };

  const agreement = await prisma.agreement.update({
    where: { id: input.agreementId },
    data: {
      status: input.role === "sender" ? "IN_TRANSIT" : "DELIVERED",
      metadata: {
        scannedRole: input.role,
        lastTxHash: tx.hash,
      },
    },
  });

  await prisma.qRSecret.update({
    where: { agreementId: input.agreementId },
    data: updatedSecret,
  });

  return {
    agreement,
    transactionHash: tx.hash,
    role: input.role,
  };
}
