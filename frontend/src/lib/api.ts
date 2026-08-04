import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  timeout: 30000,
});

export type BackendDeliveryAgreementResponse = {
  agreement: {
    id: string;
    contractAddress?: string;
    dealType: string;
    payerWallet: string;
    payeeWallet: string;
    amount: string | number;
    status: string;
    createdAt: string;
    updatedAt: string;
    metadata?: {
      flow?: string;
      productName?: string;
      deliveryAddress?: string;
      description?: string;
    } | null;
  };
  qr: {
    senderSecret: string;
    receiverSecret: string;
    senderQrDataUrl: string;
    receiverQrDataUrl: string;
  };
};

export type BackendAgreementDetailResponse = {
  agreement: BackendDeliveryAgreementResponse['agreement'];
  qrSecret: null | {
    agreementId: string;
    senderHash: string;
    receiverHash: string;
    senderQrDataUrl: string | null;
    receiverQrDataUrl: string | null;
  };
};

export async function createDeliveryAgreement(payload: {
  buyerWallet: string;
  sellerWallet: string;
  amount: string;
  productName: string;
  deliveryAddress: string;
  description?: string;
}) {
  const { data } = await api.post<BackendDeliveryAgreementResponse>('/agreements/delivery', payload);
  return data;
}

export async function fetchAgreement(id: string) {
  const { data } = await api.get<BackendAgreementDetailResponse>(`/agreements/${id}`);
  return data;
}

export async function scanDeliveryQr(payload: {
  agreementId: string;
  role: 'sender' | 'receiver';
  qrSecret: string;
}) {
  const { data } = await api.post(`/agreements/${payload.agreementId}/scan`, {
    role: payload.role,
    qrSecret: payload.qrSecret,
  });
  return data;
}

export async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data as { cid: string; gatewayUrl: string; source: string };
}

export default api;