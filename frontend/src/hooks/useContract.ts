import { useState } from 'react';
import type { Agreement, DisputeEvidence } from '../types';
import { generateMockContractAddress, generateMockTxHash } from '../lib/ethers';
import { INITIAL_MOCK_AGREEMENTS } from '../services/mockData';
import { createDeliveryAgreement as apiCreateDeliveryAgreement, scanDeliveryQr } from '../lib/api';
import { TRUSTLOCK_CONTRACT_ADDRESS } from '../lib/contractABI';

export interface TxStatus {
  isPending: boolean;
  stepMessage: string;
  txHash: string | null;
  error: string | null;
}

export function useContract() {
  const [agreements, setAgreements] = useState<Agreement[]>(() => {
    const saved = localStorage.getItem('trustlock_agreements');
    return saved ? JSON.parse(saved) : INITIAL_MOCK_AGREEMENTS;
  });

  const [txState, setTxState] = useState<TxStatus>({
    isPending: false,
    stepMessage: '',
    txHash: null,
    error: null,
  });

  const saveAgreements = (newAgreements: Agreement[]) => {
    setAgreements(newAgreements);
    localStorage.setItem('trustlock_agreements', JSON.stringify(newAgreements));
  };

  /**
   * Helper to simulate smart contract transaction steps (Gas Estimation -> Sign Transaction -> Block Confirmation)
   */
  const executeSimulatedTx = async (
    stepMessage: string,
    action: () => void | Promise<void>
  ): Promise<string> => {
    setTxState({
      isPending: true,
      stepMessage: `Estimating Gas & Preparing Contract Call: ${stepMessage}...`,
      txHash: null,
      error: null,
    });

    await new Promise(res => setTimeout(res, 800));

    const mockHash = generateMockTxHash();
    setTxState({
      isPending: true,
      stepMessage: `Broadcasting Transaction to Sepolia Node (${mockHash.substring(0, 10)}...)...`,
      txHash: mockHash,
      error: null,
    });

    await new Promise(res => setTimeout(res, 1200));

    setTxState({
      isPending: true,
      stepMessage: 'Waiting for Block Confirmation on Ethereum...',
      txHash: mockHash,
      error: null,
    });

    await new Promise(res => setTimeout(res, 1000));

    await action();

    setTxState({
      isPending: false,
      stepMessage: 'Transaction Confirmed!',
      txHash: mockHash,
      error: null,
    });

    return mockHash;
  };

  // Create SafeRent agreement
  const createSafeRentAgreement = async (params: {
    itemName: string;
    description: string;
    ownerAddress: string;
    durationDays: number;
    rentalFee: number;
    securityDeposit: number;
    pickupImageUrl?: string;
    currentUserAddress: string;
  }) => {
    const total = params.rentalFee + params.securityDeposit;
    const newId = `tl-rent-${Date.now().toString().slice(-4)}`;
    const contractAddr = generateMockContractAddress();

    await executeSimulatedTx('Deploying SafeRent Escrow Smart Contract', () => {
      const newAgreement: Agreement = {
        id: newId,
        title: `${params.itemName} Rental`,
        description: params.description || `Rental agreement for ${params.itemName} for ${params.durationDays} days.`,
        type: 'saferent',
        status: 'CREATED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        totalAmount: total,
        currency: 'USDT',
        contractAddress: contractAddr,
        txHash: generateMockTxHash(),
        creatorAddress: params.currentUserAddress,
        counterpartyAddress: params.ownerAddress,
        userRole: 'renter',
        rentalDetails: {
          itemName: params.itemName,
          rentalFee: params.rentalFee,
          securityDeposit: params.securityDeposit,
          durationDays: params.durationDays,
          pickupImageUrl: params.pickupImageUrl || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
          isPickedUp: false,
          isReturned: false,
        }
      };
      saveAgreements([newAgreement, ...agreements]);
    });

    return newId;
  };

  // Create Verified Delivery agreement
  const createDeliveryAgreement = async (params: {
    productName: string;
    description: string;
    sellerAddress: string;
    amount: number;
    deliveryAddress: string;
    currentUserAddress: string;
  }) => {
    let backendAgreementId = '';

    await executeSimulatedTx('Creating Verified Delivery agreement via backend', async () => {
      const backendResult = await apiCreateDeliveryAgreement({
        buyerWallet: params.currentUserAddress,
        sellerWallet: params.sellerAddress,
        amount: String(params.amount),
        productName: params.productName,
        deliveryAddress: params.deliveryAddress,
        description: params.description,
      });

      const newAgreement: Agreement = {
        id: backendResult.agreement.id,
        title: `${params.productName} Purchase`,
        description: params.description || `Peer-to-peer purchase escrow for ${params.productName}.`,
        type: 'delivery',
        status: 'CREATED',
        createdAt: backendResult.agreement.createdAt,
        updatedAt: backendResult.agreement.updatedAt,
        totalAmount: params.amount,
        currency: 'USDT',
        contractAddress: backendResult.agreement.contractAddress || TRUSTLOCK_CONTRACT_ADDRESS,
        txHash: generateMockTxHash(),
        creatorAddress: params.currentUserAddress,
        counterpartyAddress: params.sellerAddress,
        userRole: 'buyer',
        deliveryDetails: {
          productName: params.productName,
          deliveryAddress: params.deliveryAddress,
          trackingCode: `TL-TRACK-${Math.floor(100000 + Math.random() * 900000)}`,
          senderQrCode: backendResult.qr.senderSecret,
          receiverQrCode: backendResult.qr.receiverSecret,
          senderQrDataUrl: backendResult.qr.senderQrDataUrl,
          receiverQrDataUrl: backendResult.qr.receiverQrDataUrl,
          backendAgreementId: backendResult.agreement.id,
          backendTxHash: generateMockTxHash(),
          isQrScanned: false,
        }
      };
      backendAgreementId = backendResult.agreement.id;
      saveAgreements([newAgreement, ...agreements]);
    });

    return backendAgreementId;
  };

  // Create Freelance Escrow agreement
  const createFreelanceAgreement = async (params: {
    projectTitle: string;
    description: string;
    freelancerAddress: string;
    milestones: { title: string; amount: number }[];
    currentUserAddress: string;
  }) => {
    const newId = `tl-free-${Date.now().toString().slice(-4)}`;
    const contractAddr = generateMockContractAddress();
    const total = params.milestones.reduce((acc, m) => acc + m.amount, 0);

    await executeSimulatedTx('Deploying Freelance Escrow Smart Contract', () => {
      const formattedMilestones = params.milestones.map((m, idx) => ({
        id: `ms-${idx + 1}`,
        title: m.title,
        amount: m.amount,
        status: 'PENDING' as const,
      }));

      const newAgreement: Agreement = {
        id: newId,
        title: params.projectTitle,
        description: params.description || `Freelance milestone contract for ${params.projectTitle}.`,
        type: 'freelance',
        status: 'CREATED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        totalAmount: total,
        currency: 'USDT',
        contractAddress: contractAddr,
        txHash: generateMockTxHash(),
        creatorAddress: params.currentUserAddress,
        counterpartyAddress: params.freelancerAddress,
        userRole: 'client',
        freelanceDetails: {
          projectTitle: params.projectTitle,
          milestones: formattedMilestones,
        }
      };
      saveAgreements([newAgreement, ...agreements]);
    });

    return newId;
  };

  // Lock Funds on smart contract
  const lockFunds = async (agreementId: string) => {
    await executeSimulatedTx('locking USDT in Escrow Smart Contract', () => {
      const updated = agreements.map(ag => {
        if (ag.id === agreementId) {
          return {
            ...ag,
            status: 'FUNDS_LOCKED' as const,
            updatedAt: new Date().toISOString(),
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  // Confirm Rental Pickup
  const confirmPickup = async (agreementId: string) => {
    await executeSimulatedTx('confirming item pickup on-chain', () => {
      const updated = agreements.map(ag => {
        if (ag.id === agreementId && ag.rentalDetails) {
          return {
            ...ag,
            status: 'WORK_STARTED' as const,
            updatedAt: new Date().toISOString(),
            rentalDetails: {
              ...ag.rentalDetails,
              isPickedUp: true,
            }
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  // Confirm Rental Return & Release Deposit
  const confirmReturn = async (agreementId: string) => {
    await executeSimulatedTx('confirming item return & unlocking security deposit', () => {
      const updated = agreements.map(ag => {
        if (ag.id === agreementId && ag.rentalDetails) {
          return {
            ...ag,
            status: 'COMPLETED' as const,
            updatedAt: new Date().toISOString(),
            rentalDetails: {
              ...ag.rentalDetails,
              isReturned: true,
            }
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  // Confirm QR Delivery scan
  const confirmDeliveryQR = async (agreementId: string) => {
    await executeSimulatedTx('verifying physical QR handshake via backend', async () => {
      const agreement = agreements.find(ag => ag.id === agreementId);
      if (!agreement?.deliveryDetails) return;

      const backendAgreementId = agreement.deliveryDetails.backendAgreementId || agreementId;
      await scanDeliveryQr({
        agreementId: backendAgreementId,
        role: 'receiver',
        qrSecret: agreement.deliveryDetails.receiverQrCode,
      });

      const updated = agreements.map(ag => {
        if (ag.id === agreementId && ag.deliveryDetails) {
          return {
            ...ag,
            status: 'COMPLETED' as const,
            updatedAt: new Date().toISOString(),
            deliveryDetails: {
              ...ag.deliveryDetails,
              isQrScanned: true,
            }
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  const scanDeliveryHandshake = async (agreementId: string, qrSecret: string) => {
    await executeSimulatedTx('scanning delivery QR via backend', async () => {
      const agreement = agreements.find(ag => ag.id === agreementId);
      if (!agreement?.deliveryDetails) return;

      const backendAgreementId = agreement.deliveryDetails.backendAgreementId || agreementId;
      await scanDeliveryQr({
        agreementId: backendAgreementId,
        role: 'receiver',
        qrSecret,
      });

      const updated = agreements.map(ag => {
        if (ag.id === agreementId && ag.deliveryDetails) {
          return {
            ...ag,
            status: 'COMPLETED' as const,
            updatedAt: new Date().toISOString(),
            deliveryDetails: {
              ...ag.deliveryDetails,
              isQrScanned: true,
            }
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  // Submit Freelance Milestone
  const submitMilestone = async (agreementId: string, milestoneId: string, deliverableUrl?: string) => {
    await executeSimulatedTx('submitting milestone proof of work to smart contract', () => {
      const updated = agreements.map(ag => {
        if (ag.id === agreementId && ag.freelanceDetails) {
          const updatedMilestones = ag.freelanceDetails.milestones.map(m => {
            if (m.id === milestoneId) {
              return {
                ...m,
                status: 'SUBMITTED' as const,
                submittedAt: new Date().toISOString(),
                deliverableUrl: deliverableUrl || 'https://github.com/trustlock/milestone-submission'
              };
            }
            return m;
          });
          return {
            ...ag,
            status: 'WORK_STARTED' as const,
            updatedAt: new Date().toISOString(),
            freelanceDetails: {
              ...ag.freelanceDetails,
              milestones: updatedMilestones,
            }
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  // Approve & Release Freelance Milestone payment
  const approveMilestone = async (agreementId: string, milestoneId: string) => {
    await executeSimulatedTx('releasing milestone payout from escrow code', () => {
      const updated = agreements.map(ag => {
        if (ag.id === agreementId && ag.freelanceDetails) {
          const updatedMilestones = ag.freelanceDetails.milestones.map(m => {
            if (m.id === milestoneId) {
              return {
                ...m,
                status: 'RELEASED' as const,
                approvedAt: new Date().toISOString(),
              };
            }
            return m;
          });

          // Check if all milestones are released
          const allDone = updatedMilestones.every(m => m.status === 'RELEASED');

          return {
            ...ag,
            status: allDone ? ('COMPLETED' as const) : ('WORK_STARTED' as const),
            updatedAt: new Date().toISOString(),
            freelanceDetails: {
              ...ag.freelanceDetails,
              milestones: updatedMilestones,
            }
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  // File a dispute
  const submitDispute = async (agreementId: string, disputeData: {
    reason: string;
    damagePercentage?: number;
    beforeImageUrl?: string;
    afterImageUrl?: string;
    filedBy: string;
  }) => {
    await executeSimulatedTx('filing dispute on-chain & locking contract state', () => {
      const updated = agreements.map(ag => {
        if (ag.id === agreementId) {
          const disputeRec: DisputeEvidence = {
            reason: disputeData.reason,
            damagePercentage: disputeData.damagePercentage || 0,
            beforeImageUrl: disputeData.beforeImageUrl,
            afterImageUrl: disputeData.afterImageUrl,
            filedBy: disputeData.filedBy,
            createdAt: new Date().toISOString(),
            status: 'AWAITING_ARBITER',
          };
          return {
            ...ag,
            status: 'DISPUTED' as const,
            updatedAt: new Date().toISOString(),
            dispute: disputeRec,
          };
        }
        return ag;
      });
      saveAgreements(updated);
    });
  };

  const getAgreementById = (id: string): Agreement | undefined => {
    return agreements.find(ag => ag.id === id);
  };

  return {
    agreements,
    txState,
    createSafeRentAgreement,
    createDeliveryAgreement,
    createFreelanceAgreement,
    lockFunds,
    confirmPickup,
    confirmReturn,
    confirmDeliveryQR,
    scanDeliveryHandshake,
    submitMilestone,
    approveMilestone,
    submitDispute,
    getAgreementById,
  };
}
