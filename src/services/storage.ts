export interface UserProfile {
  walletAddress: string;
  username: string;
  avatar?: string;
  trustScore: number;
  completedAgreements: number;
  memberSince: number; // ms timestamp
}

interface AgreementMeta {
  title?: string;
  description?: string;
  pickupImageUrl?: string;
  returnImageUrl?: string;
  senderSecret?: string;
  receiverSecret?: string;
}

const STORAGE_KEY = 'trustlock_offchain_meta';
const PROFILES_KEY = 'trustlock_profiles_v1';
const SESSION_KEY = 'trustlock_session_v1';
const DISCONNECTED_KEY = 'trustlock_disconnected_v1';

/**
 * A verified session stays valid for 3 hours. After that the user must
 * reconnect their wallet (which shows the MetaMask confirmation again).
 */
export const SESSION_TTL_MS = 3 * 60 * 60 * 1000;

/**
 * Lightweight persisted session: which wallet was verified in this browser.
 * Only the address is stored — the UI restores from it optimistically and then
 * revalidates against the wallet. Never stores keys, signatures, or secrets.
 */
export interface SessionState {
  address: string;
  /** True once the wallet signature was accepted — restores to 'verified' on refresh. */
  verified: boolean;
  verifiedAt: number; // ms timestamp
}

export const sessionService = {
  getSession(): SessionState | null {
    try {
      const data = localStorage.getItem(SESSION_KEY);
      if (!data) return null;
      const parsed = JSON.parse(data);
      if (!parsed || typeof parsed.address !== 'string') return null;
      // Expired sessions are treated as signed out — the user reconnects.
      if (Date.now() - (parsed.verifiedAt || 0) > SESSION_TTL_MS) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  /** Milliseconds left in the current session (0 when none or expired). */
  msRemaining(): number {
    const session = this.getSession();
    if (!session) return 0;
    return Math.max(0, session.verifiedAt + SESSION_TTL_MS - Date.now());
  },

  saveSession(address: string, verified: boolean): SessionState {
    const session: SessionState = { address, verified, verifiedAt: Date.now() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  clearSession() {
    localStorage.removeItem(SESSION_KEY);
  },

  /**
   * Opt-out flag: set when the user disconnects from the app so a refresh does
   * NOT auto-reconnect (even if the wallet still has an unlocked account).
   * Cleared only by an explicit re-connect.
   */
  isDisconnectedOptOut(): boolean {
    try {
      return localStorage.getItem(DISCONNECTED_KEY) === '1';
    } catch {
      return false;
    }
  },

  markDisconnected() {
    try {
      localStorage.setItem(DISCONNECTED_KEY, '1');
    } catch {
      /* ignore */
    }
  },

  clearDisconnected() {
    try {
      localStorage.removeItem(DISCONNECTED_KEY);
    } catch {
      /* ignore */
    }
  },
};

export const storageService = {
  getStorageKey(address?: string | null): string {
    if (!address) return STORAGE_KEY;
    return `${STORAGE_KEY}_${address.toLowerCase()}`;
  },

  getMetaMap(address?: string | null): Record<number, AgreementMeta> {
    try {
      const primaryKey = this.getStorageKey(address);
      const data = localStorage.getItem(primaryKey);
      if (data) return JSON.parse(data);

      // Fallback: check global storage if per-wallet storage doesn't have it yet
      const legacyData = localStorage.getItem(STORAGE_KEY);
      if (legacyData) {
        return JSON.parse(legacyData);
      }
      return {};
    } catch {
      return {};
    }
  },

  getMeta(agreementId: number, address?: string | null): AgreementMeta {
    const map = this.getMetaMap(address);
    return map[agreementId] || {};
  },

  saveMeta(agreementId: number, meta: Partial<AgreementMeta>, address?: string | null) {
    const primaryKey = this.getStorageKey(address);
    const map = this.getMetaMap(address);
    map[agreementId] = { ...(map[agreementId] || {}), ...meta };
    localStorage.setItem(primaryKey, JSON.stringify(map));

    // Also sync to global key if no address is supplied
    if (!address) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    }
  },

  /** Removes all locally stored agreement metadata (photos, QR secrets) for one wallet. */
  clearWalletMeta(address: string | null) {
    const key = this.getStorageKey(address);
    localStorage.removeItem(key);
  },
};

export const profileService = {
  getProfiles(): Record<string, UserProfile> {
    try {
      const data = localStorage.getItem(PROFILES_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  getProfile(address: string): UserProfile | null {
    if (!address) return null;
    const key = address.toLowerCase();
    return this.getProfiles()[key] || null;
  },

  saveProfile(profile: UserProfile): UserProfile {
    const map = this.getProfiles();
    map[profile.walletAddress.toLowerCase()] = profile;
    localStorage.setItem(PROFILES_KEY, JSON.stringify(map));
    return profile;
  },

  /** Removes a wallet's locally stored profile (username, trust score) from this browser. */
  deleteProfile(address: string): void {
    if (!address) return;
    const map = this.getProfiles();
    delete map[address.toLowerCase()];
    localStorage.setItem(PROFILES_KEY, JSON.stringify(map));
  },
};
