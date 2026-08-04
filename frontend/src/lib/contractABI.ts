// TrustLock Smart Contract ABI definitions for ethers.js v6 ready integration.
// The real ABI is vendored from the downloaded JSON artifact so the frontend
// stays aligned with the deployed contract surface.

import TRUSTLOCK_ABI_JSON from './ABI.json';

export const TRUSTLOCK_CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS || '0x92B5c4bE63697b0b2b66023f05ef1DfF1eAca489';

export const TRUSTLOCK_ABI = TRUSTLOCK_ABI_JSON;

export const TRUSTLOCK_FACTORY_ABI = TRUSTLOCK_ABI;

export const SAFE_RENT_ESCROW_ABI = TRUSTLOCK_ABI;

export const VERIFIED_DELIVERY_ESCROW_ABI = TRUSTLOCK_ABI;

export const FREELANCE_ESCROW_ABI = TRUSTLOCK_ABI;
