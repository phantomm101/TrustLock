import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  BrowserProvider,
  Contract,
  JsonRpcSigner,
  formatEther,
} from 'ethers';
import { CONTRACT_ADDRESS, TRUST_LOCK_ABI, DealType, Status } from '../config/contract';
import { Agreement, RentalDetails, PurchaseDetails, Milestone, ToastMessage, UserRole } from '../types/trustlock';
import { formatEth } from '../utils/crypto';
import { storageService } from '../services/storage';

interface Web3ContextType {
  account: string | null;
  chainId: number | null;
  networkName: string;
  balance: string;
  isArbiter: boolean;
  arbiterAddress: string | null;
  contract: Contract | null;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  agreements: Agreement[];
  loadingAgreements: boolean;
  txPending: boolean;
  activeRole: UserRole;
  toasts: ToastMessage[];
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  refreshAgreements: () => Promise<void>;
  setActiveRole: (role: UserRole) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  setTxPending: (pending: boolean) => void;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [networkName, setNetworkName] = useState<string>('Not Connected');
  const [balance, setBalance] = useState<string>('0.00');
  const [arbiterAddress, setArbiterAddress] = useState<string | null>(null);
  const [isArbiter, setIsArbiter] = useState<boolean>(false);

  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<Contract | null>(null);

  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loadingAgreements, setLoadingAgreements] = useState<boolean>(false);
  const [txPending, setTxPending] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<UserRole>('all');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      removeToast(id);
    }, 6000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Update Account Balance
  const updateBalance = useCallback(async (acc: string, prov: BrowserProvider) => {
    try {
      const balWei = await prov.getBalance(acc);
      setBalance(formatEth(balWei));
    } catch (err) {
      console.error('Error fetching balance:', err);
    }
  }, []);

  // Connect Wallet
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      addToast({
        type: 'error',
        title: 'MetaMask Not Detected',
        description: 'Please install MetaMask or an Ethereum wallet extension to use TrustLock.',
      });
      return;
    }

    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send('eth_requestAccounts', []);
      if (accounts.length === 0) return;

      const currentAccount = accounts[0];
      const network = await browserProvider.getNetwork();
      const currentSigner = await browserProvider.getSigner();
      const trustLockContract = new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, currentSigner);

      setProvider(browserProvider);
      setSigner(currentSigner);
      setContract(trustLockContract);
      setAccount(currentAccount);
      setChainId(Number(network.chainId));
      setNetworkName(network.name === 'unknown' ? `Chain ${network.chainId}` : network.name);

      await updateBalance(currentAccount, browserProvider);

      // Check Arbiter
      try {
        const arb: string = await trustLockContract.arbiter();
        setArbiterAddress(arb);
        setIsArbiter(arb.toLowerCase() === currentAccount.toLowerCase());
      } catch (err) {
        console.warn('Could not read arbiter address:', err);
      }

      addToast({
        type: 'success',
        title: 'Wallet Connected',
        description: `Connected to ${currentAccount.substring(0, 6)}...${currentAccount.substring(currentAccount.length - 4)}`,
      });
    } catch (err: any) {
      console.error('Wallet connection error:', err);
      addToast({
        type: 'error',
        title: 'Connection Failed',
        description: err?.message || 'Failed to connect wallet.',
      });
    }
  }, [addToast, updateBalance]);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setSigner(null);
    setContract(null);
    setIsArbiter(false);
    setBalance('0.00');
    setNetworkName('Not Connected');
    addToast({
      type: 'info',
      title: 'Wallet Disconnected',
    });
  }, [addToast]);

  // Read agreements from Smart Contract
  const refreshAgreements = useCallback(async () => {
    if (!contract && !provider) return;

    setLoadingAgreements(true);
    try {
      const activeContract = contract || new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, provider);
      const nextId: bigint = await activeContract.nextAgreementId();
      const totalCount = Number(nextId);
      
      const loadedAgreements: Agreement[] = [];

      // Loop from ID 1 to nextId - 1
      for (let i = 1; i < totalCount; i++) {
        try {
          const rawAgr = await activeContract.agreements(i);
          // rawAgr: [id, dealType, payer, payee, amount, status, createdAt, deadline, disputed]
          const id = Number(rawAgr[0] || rawAgr.id);
          const dealType: DealType = Number(rawAgr[1] || rawAgr.dealType);
          const payer: string = rawAgr[2] || rawAgr.payer;
          const payee: string = rawAgr[3] || rawAgr.payee;
          const amount: bigint = BigInt(rawAgr[4] || rawAgr.amount);
          const status: Status = Number(rawAgr[5] || rawAgr.status);
          const createdAt = Number(rawAgr[6] || rawAgr.createdAt);
          const deadline = Number(rawAgr[7] || rawAgr.deadline);
          const disputed: boolean = Boolean(rawAgr[8] || rawAgr.disputed);

          const meta = storageService.getMeta(id);

          const agreement: Agreement = {
            id,
            dealType,
            payer,
            payee,
            amount,
            formattedAmount: formatEth(amount),
            status,
            createdAt,
            deadline,
            disputed,
            title: meta.title,
            description: meta.description,
            pickupImageUrl: meta.pickupImageUrl,
            returnImageUrl: meta.returnImageUrl,
            senderSecret: meta.senderSecret,
            receiverSecret: meta.receiverSecret,
          };

          // Load Type-Specific details
          if (dealType === DealType.RENTAL) {
            try {
              const rawRent = await activeContract.rentalDetails(id);
              // [rentalFee, securityDeposit, pickupImageHash, returnImageHash, damagePercent]
              agreement.rentalDetails = {
                rentalFee: BigInt(rawRent[0] || rawRent.rentalFee),
                securityDeposit: BigInt(rawRent[1] || rawRent.securityDeposit),
                formattedFee: formatEth(rawRent[0] || rawRent.rentalFee),
                formattedDeposit: formatEth(rawRent[1] || rawRent.securityDeposit),
                pickupImageHash: rawRent[2] || rawRent.pickupImageHash,
                returnImageHash: rawRent[3] || rawRent.returnImageHash,
                damagePercent: Number(rawRent[4] || rawRent.damagePercent),
              };
            } catch (rErr) {
              console.warn(`Error reading rental details for ID ${id}:`, rErr);
            }
          } else if (dealType === DealType.PURCHASE) {
            try {
              const rawPur = await activeContract.purchaseDetails(id);
              // [senderQRHash, receiverQRHash, pickedUp, delivered]
              agreement.purchaseDetails = {
                senderQRHash: rawPur[0] || rawPur.senderQRHash,
                receiverQRHash: rawPur[1] || rawPur.receiverQRHash,
                pickedUp: Boolean(rawPur[2] || rawPur.pickedUp),
                delivered: Boolean(rawPur[3] || rawPur.delivered),
              };
            } catch (pErr) {
              console.warn(`Error reading purchase details for ID ${id}:`, pErr);
            }
          } else if (dealType === DealType.FREELANCE) {
            try {
              const rawMilestones = await activeContract.getMilestones(id);
              agreement.milestones = rawMilestones.map((m: any, idx: number) => ({
                index: idx,
                description: m.description || m[0],
                amount: BigInt(m.amount || m[1]),
                formattedAmount: formatEth(m.amount || m[1]),
                submitted: Boolean(m.submitted || m[2]),
                submittedAt: Number(m.submittedAt || m[3]),
                approved: Boolean(m.approved || m[4]),
                released: Boolean(m.released || m[5]),
              }));
            } catch (mErr) {
              console.warn(`Error reading milestones for ID ${id}:`, mErr);
            }
          }

          loadedAgreements.push(agreement);
        } catch (err) {
          console.error(`Error loading agreement ${i}:`, err);
        }
      }

      setAgreements(loadedAgreements.reverse()); // latest first
    } catch (err) {
      console.error('Error in refreshAgreements:', err);
    } finally {
      setLoadingAgreements(false);
    }
  }, [contract, provider]);

  // Initial read attempt on load
  useEffect(() => {
    if (window.ethereum) {
      const browserProvider = new BrowserProvider(window.ethereum);
      setProvider(browserProvider);
      // Auto-connect if already authorized
      browserProvider.send('eth_accounts', []).then((accounts) => {
        if (accounts.length > 0) {
          connectWallet();
        } else {
          // Read-only mode
          const trustLockReadOnly = new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, browserProvider);
          setContract(trustLockReadOnly);
        }
      }).catch(() => {});
    }
  }, [connectWallet]);

  // Re-fetch agreements whenever contract or provider updates
  useEffect(() => {
    if (contract || provider) {
      refreshAgreements();
    }
  }, [contract, provider, refreshAgreements]);

  // Handle Ethereum events if user changes account or chain
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accs: string[]) => {
      if (accs.length === 0) {
        disconnectWallet();
      } else {
        setAccount(accs[0]);
        if (arbiterAddress) {
          setIsArbiter(arbiterAddress.toLowerCase() === accs[0].toLowerCase());
        }
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [arbiterAddress, disconnectWallet]);

  return (
    <Web3Context.Provider
      value={{
        account,
        chainId,
        networkName,
        balance,
        isArbiter,
        arbiterAddress,
        contract,
        provider,
        signer,
        agreements,
        loadingAgreements,
        txPending,
        activeRole,
        toasts,
        connectWallet,
        disconnectWallet,
        refreshAgreements,
        setActiveRole,
        addToast,
        removeToast,
        setTxPending,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) throw new Error('useWeb3 must be used within a Web3Provider');
  return context;
};
