import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { receiptService, TransactionReceipt } from '../services/receiptService';
import { downloadReceiptPdf } from '../utils/generateReceiptPdf';
import { DEAL_TYPE_LABELS } from '../config/contract';
import { shortenAddress } from '../utils/crypto';
import {
  Receipt,
  Download,
  ExternalLink,
  FileText,
  Loader2,
} from 'lucide-react';

export const ReceiptsSection: React.FC = () => {
  const { account, accountAgreementNumber } = useWeb3();
  const [downloading, setDownloading] = useState<string | null>(null);

  if (!account) return null;

  const receipts = receiptService.getReceipts(account);

  const handleDownload = async (receipt: TransactionReceipt) => {
    setDownloading(receipt.id);
    try {
      await downloadReceiptPdf(receipt);
    } catch (err) {
      console.error('Failed to generate receipt PDF:', err);
    } finally {
      setDownloading(null);
    }
  };

  const formatDate = (ms: number) =>
    new Date(ms).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  return (
    <div className="card card--pad" id="receipts">
      <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Receipt size={15} /> Transaction receipts
      </div>

      {receipts.length === 0 ? (
        <div className="receipts-empty">
          <FileText size={28} className="receipts-empty__icon" />
          <p className="receipts-empty__text">
            No receipts yet. Receipts are generated automatically when agreement funds are released on-chain.
          </p>
        </div>
      ) : (
        <div className="receipts-list">
          {receipts.map((r) => (
            <div key={r.id} className="receipt-row">
              <div className="receipt-row__icon">
                <Receipt size={16} />
              </div>
              <div className="receipt-row__body">
                <div className="receipt-row__title">
                  {r.title || `Agreement #${accountAgreementNumber(r.agreementId) ?? r.agreementId}`}
                </div>
                <div className="receipt-row__meta">
                  <span className="receipt-row__type">{DEAL_TYPE_LABELS[r.dealType]}</span>
                  <span className="receipt-row__dot">·</span>
                  <span>{r.amount} ETH</span>
                  <span className="receipt-row__dot">·</span>
                  <span>{formatDate(r.completedAt)}</span>
                </div>
                <div className="receipt-row__hash">
                  <a
                    href={`https://sepolia.etherscan.io/tx/${r.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    title="View on Etherscan"
                  >
                    {shortenAddress(r.txHash, 8)} <ExternalLink size={11} />
                  </a>
                </div>
              </div>
              <button
                className="btn btn--secondary btn--sm receipt-row__download"
                onClick={() => handleDownload(r)}
                disabled={downloading === r.id}
                aria-label={`Download receipt for agreement ${r.agreementId}`}
              >
                {downloading === r.id ? (
                  <Loader2 size={13} className="receipt-row__spinner" />
                ) : (
                  <Download size={13} />
                )}
                <span className="receipt-row__download-label">PDF</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
