import { DEAL_TYPE_LABELS, STATUS_LABELS } from '../config/contract';
import type { TransactionReceipt } from '../services/receiptService';

/**
 * Generates a professional PDF receipt and triggers a download.
 * jsPDF is lazy-loaded so it doesn't affect the initial bundle.
 */
export async function downloadReceiptPdf(receipt: TransactionReceipt): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentW = pageW - margin * 2;
  let y = margin;

  // ── Color palette ──
  const accent = [59, 91, 219] as const;       // TrustLock indigo
  const darkText = [15, 23, 42] as const;       // slate-900
  const mutedText = [100, 116, 139] as const;   // slate-500
  const lineColor = [226, 232, 240] as const;   // slate-200
  const bgLight = [248, 250, 252] as const;     // slate-50
  const successGreen = [5, 150, 105] as const;  // emerald-600

  // ── Helper functions ──
  const drawLine = (yPos: number) => {
    doc.setDrawColor(...lineColor);
    doc.setLineWidth(0.3);
    doc.line(margin, yPos, pageW - margin, yPos);
  };

  const formatDate = (ms: number) =>
    new Date(ms).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const shortenAddr = (addr: string) =>
    addr ? `${addr.substring(0, 8)}...${addr.substring(addr.length - 6)}` : '—';

  // ══════════════════════════════════════════════════════════
  // HEADER — brand bar
  // ══════════════════════════════════════════════════════════
  doc.setFillColor(...accent);
  doc.rect(0, 0, pageW, 4, 'F'); // top accent bar

  y = 18;

  // Logo text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...accent);
  doc.text('TrustLock', margin, y);

  // "RECEIPT" badge
  doc.setFontSize(10);
  doc.setTextColor(...successGreen);
  doc.text('● RECEIPT', pageW - margin, y, { align: 'right' });

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...mutedText);
  doc.text('Decentralized Escrow · Ethereum Blockchain', margin, y);
  doc.text(formatDate(receipt.completedAt), pageW - margin, y, { align: 'right' });

  y += 8;
  drawLine(y);

  // ══════════════════════════════════════════════════════════
  // RECEIPT INFO
  // ══════════════════════════════════════════════════════════
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...darkText);
  doc.text('Transaction Receipt', margin, y);

  y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedText);
  doc.text(`Receipt ID: ${receipt.id}`, margin, y);

  y += 10;

  // ══════════════════════════════════════════════════════════
  // AGREEMENT DETAILS — info grid
  // ══════════════════════════════════════════════════════════
  const drawInfoRow = (label: string, value: string, isHighlight = false) => {
    // Background alternating
    if (Math.round(y) % 2 === 0) {
      doc.setFillColor(...bgLight);
      doc.rect(margin, y - 4, contentW, 9, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...mutedText);
    doc.text(label, margin + 3, y);
    doc.setFont('helvetica', isHighlight ? 'bold' : 'normal');
    doc.setFontSize(9);
    const textColor = isHighlight ? accent : darkText;
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(value, pageW - margin - 3, y, { align: 'right' });
    y += 9;
  };

  // Box outline
  doc.setDrawColor(...lineColor);
  doc.setLineWidth(0.3);
  const boxTop = y - 4;

  drawInfoRow('Agreement', `#${receipt.agreementId} — ${receipt.title || 'Untitled'}`);
  drawInfoRow('Type', DEAL_TYPE_LABELS[receipt.dealType] || 'Unknown');
  drawInfoRow('Action', receipt.action);
  drawInfoRow('Status', STATUS_LABELS[receipt.status] || 'Completed');
  drawInfoRow('Amount', `${receipt.amount} ETH`, true);
  drawInfoRow('Network', receipt.network);
  drawInfoRow('Completed', formatDate(receipt.completedAt));

  const boxBottom = y - 4;
  doc.roundedRect(margin, boxTop, contentW, boxBottom - boxTop, 2, 2, 'S');

  y += 6;

  // ══════════════════════════════════════════════════════════
  // PARTIES
  // ══════════════════════════════════════════════════════════
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...darkText);
  doc.text('Parties', margin, y);
  y += 7;

  // Payer box
  const halfW = (contentW - 6) / 2;
  doc.setFillColor(...bgLight);
  doc.roundedRect(margin, y - 4, halfW, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...mutedText);
  doc.text('PAYER', margin + 4, y + 1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...darkText);
  doc.text(shortenAddr(receipt.payer), margin + 4, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...mutedText);
  doc.text(receipt.payer, margin + 4, y + 14, { maxWidth: halfW - 8 });

  // Payee box
  const payeeX = margin + halfW + 6;
  doc.setFillColor(...bgLight);
  doc.roundedRect(payeeX, y - 4, halfW, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...mutedText);
  doc.text('PAYEE', payeeX + 4, y + 1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...darkText);
  doc.text(shortenAddr(receipt.payee), payeeX + 4, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...mutedText);
  doc.text(receipt.payee, payeeX + 4, y + 14, { maxWidth: halfW - 8 });

  y += 30;

  // ══════════════════════════════════════════════════════════
  // ON-CHAIN VERIFICATION
  // ══════════════════════════════════════════════════════════
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...darkText);
  doc.text('On-Chain Verification', margin, y);
  y += 7;

  doc.setFillColor(...bgLight);
  doc.roundedRect(margin, y - 4, contentW, 28, 2, 2, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...mutedText);
  doc.text('Transaction Hash', margin + 4, y + 1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...accent);
  doc.text(receipt.txHash, margin + 4, y + 8, { maxWidth: contentW - 8 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...mutedText);
  doc.text('Contract Address', margin + 4, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...darkText);
  doc.text(receipt.contractAddress, margin + 4, y + 22, { maxWidth: contentW - 8 });

  y += 36;

  // Etherscan link
  const etherscanUrl = `https://sepolia.etherscan.io/tx/${receipt.txHash}`;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...accent);
  doc.textWithLink('View on Etherscan →', margin, y, { url: etherscanUrl });

  y += 14;
  drawLine(y);

  // ══════════════════════════════════════════════════════════
  // FOOTER
  // ══════════════════════════════════════════════════════════
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...mutedText);
  const disclaimer = [
    'This receipt is generated by TrustLock, a decentralized escrow application on the Ethereum blockchain.',
    'All transactions are publicly verifiable on-chain. This document serves as an off-chain record for your convenience.',
    'TrustLock does not custody funds — all values are held in the smart contract until release conditions are met.',
  ];
  disclaimer.forEach((line) => {
    doc.text(line, margin, y, { maxWidth: contentW });
    y += 5;
  });

  y += 4;
  doc.setFillColor(...accent);
  doc.rect(0, doc.internal.pageSize.getHeight() - 4, pageW, 4, 'F'); // bottom accent bar

  // Footer center text
  doc.setFontSize(7);
  doc.setTextColor(...mutedText);
  doc.text(
    'TrustLock · trustlock.app · Powered by Ethereum',
    pageW / 2,
    doc.internal.pageSize.getHeight() - 8,
    { align: 'center' }
  );

  // ── Save ──
  doc.save(`TrustLock-Receipt-${receipt.agreementId}.pdf`);
}
