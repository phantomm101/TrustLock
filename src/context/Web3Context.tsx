import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  BrowserProvider,
  Contract,
  JsonRpcSigner,
  verifyMessage,
} from 'ethers';
import { CONTRACT_ADDRESS, TRUST_LOCK_ABI, DealType, Status } from '../config/contract';
import { Agreement, Milestone, ToastMessage, UserRole } from '../types/trustlock';
import { formatEth } from '../utils/crypto';
import { storageService, profileService, sessionService, SESSION_TTL_MS, UserProfile } from '../services/storage';
import { receiptService } from '../services/receiptService';

export type AuthStatus = 'disconnected' | 'connected' | 'signing' | 'verified';

export type TxPhase = 'preparing' | 'confirm' | 'pending' | 'confirmed' | 'error';

export interface TxState {
  phase: TxPhase | null;
  title?: string;
  txHash?: string;
  error?: string;
}

const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_CHAIN_ID_HEX = '0xaa36a7';

interface Web3ContextType {
  account: string | null;
  chainId: number | null;
  networkName: string;
  balance: string;
  isArbiter: boolean;
  arbiterAddress: string | null;
  // Multi-account connect: accounts granted by the wallet, waiting for the user
  // to pick which one TrustLock uses as the identity.
  pendingAccounts: string[] | null;
  selectConnectAccount: (address: string) => Promise<string | null>;
  cancelAccountSelection: () => void;
  contract: Contract | null;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  agreements: Agreement[];
  userAgreements: Agreement[];
  loadingAgreements: boolean;
  /** Per-account agreement number (1-based) for the active account, or null when the
   * agreement doesn't involve the active account (e.g. the arbiter viewing a dispute). */
  accountAgreementNumber: (agreementId: number) => number | null;
  /** The next per-account agreement number for the active account (existing count + 1). */
  nextAccountAgreementNumber: () => number;
  activeRole: UserRole;
  toasts: ToastMessage[];
  // Identity & auth
  authStatus: AuthStatus;
  profile: UserProfile | null;
  connectWallet: () => Promise<string | null>;
  disconnectWallet: () => void;
  signAuthMessage: () => Promise<boolean>;
  completeProfile: (username: string) => Promise<UserProfile | null>;
  // Transactions & status
  tx: TxState;
  runTx: (
    title: string,
    fn: (c: Contract, s: JsonRpcSigner) => Promise<{ hash: string; wait: () => Promise<{ hash: string }> }>,
    opts?: {
      successTitle?: string;
      successDesc?: string;
      /** When provided, a receipt is auto-saved after successful confirmation. */
      receiptMeta?: {
        agreementId: number;
        dealType: import('../config/contract').DealType;
        agreementTitle: string;
        payer: string;
        payee: string;
        amount: string;
        action: string;
      };
    }
  ) => Promise<boolean>;
  clearTx: () => void;
  // Network
  isSepolia: boolean;
  ensureSepolia: () => Promise<boolean>;
  // Data
  refreshAgreements: () => Promise<void>;
  setActiveRole: (role: UserRole) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

function computeTrustStats(userAddress: string, agreements: Agreement[]) {
  const lower = userAddress.toLowerCase();
  const completed = agreements.filter(
    (a) =>
      (a.payer.toLowerCase() === lower || a.payee.toLowerCase() === lower) &&
      (a.status === Status.RELEASED || a.status === Status.DELIVERED)
  ).length;
  const trustScore = Math.min(100, completed * 25);
  return { completedAgreements: completed, trustScore };
}

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Persisted session — restored optimistically so a refresh doesn't flash back to the
  // "Sign in" state, then revalidated against the wallet on mount.
  const restoredSession = sessionService.getSession();
  const [account, setAccount] = useState<string | null>(() => restoredSession?.address ?? null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [networkName, setNetworkName] = useState<string>('Not connected');
  const [balance, setBalance] = useState<string>('0.00');
  const [arbiterAddress, setArbiterAddress] = useState<string | null>(null);
  const [isArbiter, setIsArbiter] = useState<boolean>(false);
  const [pendingAccounts, setPendingAccounts] = useState<string[] | null>(null);

  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<Contract | null>(null);

  const [agreements, setAgreements] = useState<Agreement[]>([]);

  // Per-account agreement numbering — every wallet numbers its own agreements 1, 2, 3…
  // independently of the global on-chain ID. The on-chain id stays on `agreement.id`
  // (used for contract calls, routing, and storage) while `accountSeq` is the number
  // the viewing account sees.
  const accountSeqMap = React.useMemo(() => {
    const map = new Map<number, number>();
    if (!account) return map;
    const lower = account.toLowerCase();
    const mine = agreements
      .filter((a) => a.payer.toLowerCase() === lower || a.payee.toLowerCase() === lower)
      .slice()
      .sort((a, b) => a.createdAt - b.createdAt || a.id - b.id);
    mine.forEach((a, i) => map.set(a.id, i + 1));
    return map;
  }, [agreements, account]);

  const numberedAgreements = React.useMemo(
    () => agreements.map((a) => ({ ...a, accountSeq: accountSeqMap.get(a.id) })),
    [agreements, accountSeqMap]
  );

  const accountAgreementNumber = useCallback(
    (agreementId: number): number | null => accountSeqMap.get(agreementId) ?? null,
    [accountSeqMap]
  );

  const nextAccountAgreementNumber = useCallback(() => accountSeqMap.size + 1, [accountSeqMap]);

  // Filter agreements to those belonging to the active user (payer, payee, or arbiter)
  const userAgreements = React.useMemo(() => {
    if (!account) return [];
    const lower = account.toLowerCase();
    return numberedAgreements.filter(
      (a) =>
        a.payer.toLowerCase() === lower ||
        a.payee.toLowerCase() === lower ||
        (isArbiter && (a.disputed || a.status === Status.DISPUTED))
    );
  }, [numberedAgreements, account, isArbiter]);

  const [loadingAgreements, setLoadingAgreements] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<UserRole>('all');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Identity & auth — restored from the persisted session (kept in sync with `account`).
  const [authStatus, setAuthStatus] = useState<AuthStatus>(() => {
    if (!restoredSession) return 'disconnected';
    return restoredSession.verified ? 'verified' : 'connected';
  });
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    restoredSession ? profileService.getProfile(restoredSession.address) : null
  );

  // Transaction status
  const [tx, setTx] = useState<TxState>({ phase: null });

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearTx = useCallback(() => setTx({ phase: null }), []);

  // Update Account Balance
  const updateBalance = useCallback(async (acc: string, prov: BrowserProvider) => {
    try {
      const balWei = await prov.getBalance(acc);
      setBalance(formatEth(balWei));
    } catch (err) {
      console.error('Error fetching balance:', err);
    }
  }, []);

  // Best-effort switch to Sepolia. Reads the live network — never stale state.
  const ensureSepolia = useCallback(async (): Promise<boolean> => {
    if (!window.ethereum) return false;
    let currentChain = chainId;
    try {
      if (provider) {
        const net = await provider.getNetwork();
        currentChain = Number(net.chainId);
      }
    } catch {
      /* provider may be mid-initialization */
    }
    if (currentChain === SEPOLIA_CHAIN_ID) return true;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
      return true;
    } catch (err: any) {
      if (err?.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID_HEX,
                chainName: 'Sepolia',
                nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
                rpcUrls: ['https://rpc.sepolia.org'],
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });
          return true;
        } catch {
          return false;
        }
      }
      return false;
    }
  }, [chainId, provider]);

  // Finish connecting: bind signer/contract to the chosen account, restore the
  // profile and save the session. Shared by the single-account path and the
  // in-app account picker (so a picked account is bound via getSigner(address)).
  const completeConnect = useCallback(
    async (browserProvider: BrowserProvider, currentAccount: string): Promise<string | null> => {
      // Explicit user reconnect — allow future auto-restores again.
      sessionService.clearDisconnected();
      try {
        const network = await browserProvider.getNetwork();
        const currentSigner = await browserProvider.getSigner(currentAccount);
        const trustLockContract = new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, currentSigner);

        setProvider(browserProvider);
        setSigner(currentSigner);
        setContract(trustLockContract);
        setAccount(currentAccount);
        setChainId(Number(network.chainId));
        setNetworkName(
          Number(network.chainId) === SEPOLIA_CHAIN_ID ? 'Sepolia' : network.name === 'unknown' ? `Chain ${network.chainId}` : network.name
        );

        await updateBalance(currentAccount, browserProvider);

        // Check Arbiter
        try {
          const arb: string = await trustLockContract.arbiter();
          setArbiterAddress(arb);
          setIsArbiter(arb.toLowerCase() === currentAccount.toLowerCase());
        } catch (err) {
          console.warn('Could not read arbiter address:', err);
        }

        // Restore profile if this wallet has one; otherwise stay at "connected" (needs signature)
        const existingProfile = profileService.getProfile(currentAccount);
        setProfile(existingProfile);
        setAuthStatus(existingProfile ? 'verified' : 'connected');
        sessionService.saveSession(currentAccount, !!existingProfile);

        // Try to land on Sepolia (non-blocking)
        if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
          ensureSepolia();
        }

        addToast({
          type: 'success',
          title: 'Wallet connected',
          description: `${currentAccount.substring(0, 6)}...${currentAccount.substring(currentAccount.length - 4)}`,
        });

        return currentAccount;
      } catch (err: any) {
        console.error('Wallet connection error:', err);
        addToast({
          type: 'error',
          title: 'Connection failed',
          description: err?.message || 'Failed to connect wallet.',
        });
        return null;
      }
    },
    [addToast, updateBalance, ensureSepolia]
  );

  // Connect Wallet — MetaMask shows its account-selection prompt (accounts 1, 2, 3…)
  // so the user picks which wallet(s) to connect. If several accounts are granted,
  // surface an in-app picker to choose which one TrustLock uses as the identity.
  const connectWallet = useCallback(async (): Promise<string | null> => {
    if (!window.ethereum) {
      addToast({
        type: 'error',
        title: 'MetaMask not detected',
        description: 'Install MetaMask or another Ethereum wallet to use TrustLock.',
      });
      return null;
    }

    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      let accounts: string[] = [];
      try {
        // EIP-2255 permission request — MetaMask re-opens its account chooser even
        // when the site was already connected, so the user can pick accounts 1, 2, 3…
        await window.ethereum.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] });
        accounts = await window.ethereum.request({ method: 'eth_accounts' });
      } catch (permErr: any) {
        if (permErr?.code === -32601 || permErr?.code === 4200) {
          // Wallet without wallet_requestPermissions — classic connect flow.
          accounts = await browserProvider.send('eth_requestAccounts', []);
        } else {
          throw permErr; // user rejected the MetaMask account prompt
        }
      }
      if (accounts.length === 0) return null;

      if (accounts.length > 1) {
        // Multiple accounts granted — let the user pick which one to use.
        setPendingAccounts(accounts);
        return null;
      }
      return completeConnect(browserProvider, accounts[0]);
    } catch (err: any) {
      console.error('Wallet connection error:', err);
      addToast({
        type: 'error',
        title: 'Connection failed',
        description: err?.message || 'Failed to connect wallet.',
      });
      return null;
    }
  }, [addToast, completeConnect]);

  // Pick one of the granted accounts from the in-app account picker.
  const selectConnectAccount = useCallback(
    async (address: string): Promise<string | null> => {
      setPendingAccounts(null);
      if (!window.ethereum) return null;
      return completeConnect(new BrowserProvider(window.ethereum), address);
    },
    [completeConnect]
  );

  const cancelAccountSelection = useCallback(() => setPendingAccounts(null), []);

  const disconnectWallet = useCallback(() => {
    // Remember this is a user-initiated disconnect so a refresh doesn't
    // auto-reconnect while the wallet still has an unlocked account.
    sessionService.clearSession();
    sessionService.markDisconnected();
    setAccount(null);
    setSigner(null);
    setContract(null);
    setIsArbiter(false);
    setPendingAccounts(null);
    setBalance('0.00');
    setNetworkName('Not connected');
    setChainId(null);
    setProfile(null);
    setAuthStatus('disconnected');
    clearTx();
    addToast({
      type: 'info',
      title: 'Wallet disconnected',
    });
  }, [addToast, clearTx]);

  // Wallet-signature auth (a signature request — never a transaction, no gas)
  const signAuthMessage = useCallback(async (): Promise<boolean> => {
    if (!signer || !account) {
      addToast({ type: 'error', title: 'Wallet required', description: 'Connect your wallet first.' });
      return false;
    }
    setAuthStatus('signing');
    try {
      const nonce = Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const message = [
        'Sign in to TrustLock',
        '',
        'Wallet:',
        account,
        '',
        `Nonce: ${nonce}`,
        '',
        'This signature proves you own this wallet. It is a signature request, not a transaction — signing is free and does not spend gas.',
        '',
        `Timestamp: ${new Date().toISOString()}`,
      ].join('\n');

      const signature = await signer.signMessage(message);
      const recovered = verifyMessage(message, signature);

      if (recovered.toLowerCase() !== account.toLowerCase()) {
        addToast({ type: 'error', title: 'Signature verification failed', description: 'The recovered address does not match your wallet.' });
        setAuthStatus('connected');
        return false;
      }

      const existing = profileService.getProfile(account);
      if (existing) {
        setProfile(existing);
      }
      setAuthStatus('verified');
      sessionService.saveSession(account, true);

      addToast({
        type: 'success',
        title: existing ? 'Identity verified' : 'Identity verified',
        description: existing ? `Welcome back, @${existing.username}` : 'One more step — choose your username.',
      });
      return true;
    } catch (err: any) {
      console.error('Signature error:', err);
      setAuthStatus('connected');
      addToast({
        type: 'error',
        title: 'Signature rejected',
        description: err?.message || 'You declined the signature request or it failed. It is free and requires no gas.',
      });
      return false;
    }
  }, [signer, account, addToast]);

  // Set username for new users and compute wallet reputation from on-chain history
  const completeProfile = useCallback(
    async (username: string): Promise<UserProfile | null> => {
      if (!account) return null;
      const stats = computeTrustStats(account, agreements);
      const newProfile: UserProfile = {
        walletAddress: account,
        username: username.trim(),
        trustScore: stats.trustScore,
        completedAgreements: stats.completedAgreements,
        memberSince: Date.now(),
      };
      const saved = profileService.saveProfile(newProfile);
      setProfile(saved);
      setAuthStatus('verified');
      sessionService.saveSession(account, true);
      return saved;
    },
    [account, agreements]
  );

  // Recompute wallet reputation whenever agreements refresh
  const syncProfileTrust = useCallback(() => {
    if (!account || !profile) return;
    const stats = computeTrustStats(account, agreements);
    if (stats.completedAgreements !== profile.completedAgreements || stats.trustScore !== profile.trustScore) {
      const updated = { ...profile, ...stats };
      profileService.saveProfile(updated);
      setProfile(updated);
    }
  }, [account, agreements, profile]);

  // Read agreements from Smart Contract
  const refreshingAgreementsRef = React.useRef(false);
  const refreshQueuedRef = React.useRef(false);
  const refreshAgreements = useCallback(async () => {
    if (!contract && !provider) return;
    if (refreshingAgreementsRef.current) {
      // A newer read (e.g. after connect) is already being waited on — queue one re-run
      // so it isn't lost, instead of stacking concurrent chain reads.
      refreshQueuedRef.current = true;
      return;
    }
    refreshingAgreementsRef.current = true;

    setLoadingAgreements(true);

    // Guard: never leave the UI stuck on "Loading…" if the wallet/RPC never answers.
    const LOAD_TIMEOUT_MS = 45000;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = (async () => {
      const activeContract = contract || new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, provider);
      const nextId: bigint = await activeContract.nextAgreementId();
      const totalCount = Number(nextId);

      const loadedAgreements: Agreement[] = [];

      for (let i = 1; i < totalCount; i++) {
        try {
          const rawAgr = await activeContract.agreements(i);
          const id = Number(rawAgr[0] || rawAgr.id);
          const dealType: DealType = Number(rawAgr[1] || rawAgr.dealType);
          const payer: string = rawAgr[2] || rawAgr.payer;
          const payee: string = rawAgr[3] || rawAgr.payee;
          const amount: bigint = BigInt(rawAgr[4] || rawAgr.amount);
          const status: Status = Number(rawAgr[5] || rawAgr.status);
          const createdAt = Number(rawAgr[6] || rawAgr.createdAt);
          const deadline = Number(rawAgr[7] || rawAgr.deadline);
          const disputed: boolean = Boolean(rawAgr[8] || rawAgr.disputed);

          const meta = storageService.getMeta(id, account);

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

          if (dealType === DealType.RENTAL) {
            try {
              const rawRent = await activeContract.rentalDetails(id);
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
              agreement.milestones = rawMilestones.map((m: any, idx: number): Milestone => ({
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
    })();

    try {
      await Promise.race([
        load,
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new Error('Timed out reading the chain. Check your network and refresh.')),
            LOAD_TIMEOUT_MS
          );
        }),
      ]);
    } catch (err: any) {
      console.error('Error in refreshAgreements:', err);
      if (err?.message?.includes('Timed out')) {
        addToast({
          type: 'error',
          title: 'Chain read timed out',
          description: 'Your wallet/RPC did not respond. Check your network connection and refresh.',
        });
      }
    } finally {
      clearTimeout(timer);
      setLoadingAgreements(false);
      refreshingAgreementsRef.current = false;
      if (refreshQueuedRef.current) {
        refreshQueuedRef.current = false;
        refreshAgreements();
      }
    }
  }, [contract, provider, addToast]);

  // Keep wallet reputation fresh after agreements load
  useEffect(() => {
    syncProfileTrust();
  }, [syncProfileTrust]);

  // Guards the auto-clear timer so an older run can't wipe a newer tx's status
  const txRunId = React.useRef(0);

  // Run an on-chain action with explicit status phases
  const runTx = useCallback(
    async (
      title: string,
      fn: (c: Contract, s: JsonRpcSigner) => Promise<{ hash: string; wait: () => Promise<{ hash: string }> }>,
      opts?: {
        successTitle?: string;
        successDesc?: string;
        receiptMeta?: {
          agreementId: number;
          dealType: DealType;
          agreementTitle: string;
          payer: string;
          payee: string;
          amount: string;
          action: string;
        };
      }
    ): Promise<boolean> => {
      if (!contract || !signer) {
        addToast({ type: 'error', title: 'Wallet not connected', description: 'Reconnect your wallet to continue — sessions last 3 hours.' });
        return false;
      }

      const runId = ++txRunId.current;
      const setPhase = (phase: TxPhase, extra: Partial<TxState> = {}) => {
        if (txRunId.current === runId) setTx({ phase, title, ...extra });
      };

      setPhase('preparing');

      try {
        // eth_sendTransaction is triggered here — user confirms in the wallet
        setPhase('confirm');
        const tx = await fn(contract, signer);

        setPhase('pending', { txHash: tx.hash });
        addToast({
          type: 'info',
          title: 'Transaction submitted',
          description: 'Waiting for on-chain confirmation…',
          txHash: tx.hash,
        });

        const receipt = await tx.wait();

        setPhase('confirmed', { txHash: receipt.hash });
        addToast({
          type: 'success',
          title: opts?.successTitle || `${title} — confirmed`,
          description: opts?.successDesc,
          txHash: receipt.hash,
        });

        // Auto-save a transactional receipt when receiptMeta is provided
        if (opts?.receiptMeta && account) {
          try {
            const rcpt = receiptService.createReceipt({
              agreementId: opts.receiptMeta.agreementId,
              dealType: opts.receiptMeta.dealType,
              title: opts.receiptMeta.agreementTitle,
              payer: opts.receiptMeta.payer,
              payee: opts.receiptMeta.payee,
              amount: opts.receiptMeta.amount,
              txHash: receipt.hash,
              network: 'Sepolia',
              contractAddress: CONTRACT_ADDRESS,
              status: Status.RELEASED,
              action: opts.receiptMeta.action,
            });
            receiptService.saveReceipt(account, rcpt);
          } catch (rcptErr) {
            console.warn('Failed to save transaction receipt:', rcptErr);
          }
        }

        await refreshAgreements();
        setTimeout(() => {
          if (txRunId.current === runId) clearTx();
        }, 4500);
        return true;
      } catch (err: any) {
        console.error(`Tx error (${title}):`, err);
        setPhase('error', { error: err?.reason || err?.message || 'Transaction rejected or failed.' });
        addToast({
          type: 'error',
          title: 'Transaction failed',
          description: err?.reason || err?.message || 'Rejected in wallet or reverted on-chain.',
        });
        setTimeout(() => {
          if (txRunId.current === runId) clearTx();
        }, 6000);
        return false;
      }
    },
    [contract, signer, account, addToast, refreshAgreements, clearTx]
  );

  // Initial read attempt on load — deliberately runs ONCE. Depending on `connectWallet`
  // here caused an infinite "Maximum update depth exceeded" loop: connectWallet's identity
  // changes whenever chainId/provider change, and this effect re-created a brand-new
  // BrowserProvider (a fresh object) on every run → setState on every render.
  const bootstrappedRef = React.useRef(false);
  useEffect(() => {
    // No wallet available — don't keep a stale optimistic session.
    if (!window.ethereum) {
      sessionService.clearSession();
      setAccount(null);
      setProfile(null);
      setAuthStatus('disconnected');
      return;
    }
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;
    const browserProvider = new BrowserProvider(window.ethereum);
    setProvider(browserProvider);
    browserProvider.send('eth_accounts', []).then(async (accounts) => {
      // Restore a valid (≤3h) session WITHOUT prompting the wallet. eth_accounts is
      // silent — the MetaMask confirmation only appears on an explicit connect, so
      // a page refresh never auto-reconnects past the session window.
      const session = sessionService.getSession(); // null when absent or expired
      const restoredAccount = session?.address ?? null;
      const stillUnlocked =
        !!restoredAccount && accounts.some((a: string) => a.toLowerCase() === restoredAccount.toLowerCase());
      if (session && restoredAccount && !sessionService.isDisconnectedOptOut() && stillUnlocked) {
        setAccount(restoredAccount);
        const existingProfile = profileService.getProfile(restoredAccount);
        setProfile(existingProfile);
        setAuthStatus(existingProfile ? 'verified' : 'connected');
        // Silent signer binding via eth_accounts (never prompts). If it fails, the
        // read-only contract below still lets the user browse on-chain data.
        browserProvider
          .getSigner(restoredAccount)
          .then((s) => {
            setSigner(s);
            setContract(new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, s));
          })
          .catch(() => {
            setContract(new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, browserProvider));
          });
        try {
          const readOnly = new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, browserProvider);
          const arb: string = await readOnly.arbiter();
          setArbiterAddress(arb);
          setIsArbiter(arb.toLowerCase() === restoredAccount.toLowerCase());
        } catch (err) {
          console.warn('Could not read arbiter address:', err);
        }
        // Sync the network state on restore so the wrong-network banner shows the
        // real chain instead of "Not connected" (chainId starts as null). No
        // auto-switch here — switching would prompt MetaMask, which the silent
        // 3h restore must avoid; the user clicks the banner button instead.
        try {
          const network = await browserProvider.getNetwork();
          setChainId(Number(network.chainId));
          setNetworkName(
            Number(network.chainId) === SEPOLIA_CHAIN_ID
              ? 'Sepolia'
              : network.name === 'unknown'
                ? `Chain ${network.chainId}`
                : network.name
          );
        } catch (err) {
          console.warn('Could not read network on session restore:', err);
        }
        updateBalance(restoredAccount, browserProvider);
      } else {
        // No valid session, session expired (>3h), user opted out, or the wallet is
        // locked/switched — require an explicit connect (MetaMask confirmation).
        sessionService.clearSession();
        setAccount(null);
        setProfile(null);
        setAuthStatus('disconnected');
        const trustLockReadOnly = new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, browserProvider);
        setContract(trustLockReadOnly);
      }
    }).catch(() => {});
  }, []);

  // 3-hour sessions: force a reconnect once the session expires, even when the tab
  // stays open. (Refresh-restore already refuses expired sessions.)
  const sessionVerifiedAt = sessionService.getSession()?.verifiedAt ?? 0;
  useEffect(() => {
    if (authStatus !== 'verified' || !sessionVerifiedAt) return;
    const remaining = sessionVerifiedAt + SESSION_TTL_MS - Date.now();
    if (remaining <= 0) {
      disconnectWallet();
      return;
    }
    const t = setTimeout(() => {
      disconnectWallet();
      addToast({
        type: 'info',
        title: 'Session expired',
        description: 'Your 3-hour session has ended — reconnect your wallet to continue.',
      });
    }, remaining);
    return () => clearTimeout(t);
  }, [authStatus, sessionVerifiedAt, disconnectWallet, addToast]);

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
      } else if (!sessionService.isDisconnectedOptOut()) {
        const nextAccount = accs[0];
        setAccount(nextAccount);
        const existingProfile = profileService.getProfile(nextAccount);
        setProfile(existingProfile);
        setAuthStatus(existingProfile ? 'verified' : 'connected');
        sessionService.saveSession(nextAccount, !!existingProfile);
        if (arbiterAddress) {
          setIsArbiter(arbiterAddress.toLowerCase() === nextAccount.toLowerCase());
        }
        if (provider) {
          // Re-bind the signer + contract for the newly active account so the restored
          // session stays fully usable (e.g. wallet was locked on load, then unlocked).
          provider.getSigner(nextAccount).then((s) => {
            setSigner(s);
            setContract(new Contract(CONTRACT_ADDRESS, TRUST_LOCK_ABI, s));
          }).catch(() => {});
          updateBalance(nextAccount, provider);
        }
      }
    };

    const handleChainChanged = (hexChainId: string) => {
      const id = Number(BigInt(hexChainId));
      setChainId(id);
      setNetworkName(id === SEPOLIA_CHAIN_ID ? 'Sepolia' : `Chain ${id}`);
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [arbiterAddress, disconnectWallet, provider, updateBalance]);

  const isSepolia = chainId === SEPOLIA_CHAIN_ID;

  return (
    <Web3Context.Provider
      value={{
        account,
        chainId,
        networkName,
        balance,
        isArbiter,
        arbiterAddress,
        pendingAccounts,
        selectConnectAccount,
        cancelAccountSelection,
        contract,
        provider,
        signer,
        agreements: numberedAgreements,
        userAgreements,
        loadingAgreements,
        activeRole,
        accountAgreementNumber,
        nextAccountAgreementNumber,
        toasts,
        authStatus,
        profile,
        connectWallet,
        disconnectWallet,
        signAuthMessage,
        completeProfile,
        tx,
        runTx,
        clearTx,
        isSepolia,
        ensureSepolia,
        refreshAgreements,
        setActiveRole,
        addToast,
        removeToast,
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
