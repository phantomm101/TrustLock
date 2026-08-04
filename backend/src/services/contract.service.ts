import { Contract, JsonRpcProvider, Wallet } from "ethers";
import { chainConfig } from "../config/chain";

const TRUSTLOCK_ABI = [
  "function createPurchase(address seller, uint256 amount)",
  "function scanSenderQR(uint256 id, bytes32 qrProof)",
  "function scanReceiverQR(uint256 id, bytes32 qrProof)",
] as const;

type TrustLockPurchaseContract = Contract & {
  createPurchase: (seller: string, amount: bigint) => Promise<{ hash: string; wait: () => Promise<unknown> }>;
  scanSenderQR: (id: string, qrProof: string) => Promise<{ hash: string; wait: () => Promise<unknown> }>;
  scanReceiverQR: (id: string, qrProof: string) => Promise<{ hash: string; wait: () => Promise<unknown> }>;
};

export class ContractService {
  private readonly provider: JsonRpcProvider;

  constructor() {
    this.provider = new JsonRpcProvider(chainConfig.rpcUrl);
  }

  getReadContract(): TrustLockPurchaseContract {
    return new Contract(chainConfig.contractAddress, TRUSTLOCK_ABI, this.provider) as TrustLockPurchaseContract;
  }

  getWriteContract(privateKey: string): TrustLockPurchaseContract {
    const signer = new Wallet(privateKey, this.provider);
    return new Contract(chainConfig.contractAddress, TRUSTLOCK_ABI, signer) as TrustLockPurchaseContract;
  }
}

export const contractService = new ContractService();