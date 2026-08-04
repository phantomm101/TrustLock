interface AgreementMeta {
  title?: string;
  description?: string;
  pickupImageUrl?: string;
  returnImageUrl?: string;
  senderSecret?: string;
  receiverSecret?: string;
}

const STORAGE_KEY = 'trustlock_offchain_meta';

export const storageService = {
  getMetaMap(): Record<number, AgreementMeta> {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  getMeta(agreementId: number): AgreementMeta {
    const map = this.getMetaMap();
    return map[agreementId] || {};
  },

  saveMeta(agreementId: number, meta: Partial<AgreementMeta>) {
    const map = this.getMetaMap();
    map[agreementId] = { ...(map[agreementId] || {}), ...meta };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  },
};
