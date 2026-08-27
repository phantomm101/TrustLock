import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, Copy, Check, Download, Maximize2, Lock, Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import { useWeb3 } from '../../context/Web3Context';

interface LegitQRCodeProps {
  /** The raw secret string encoded inside the QR code */
  value: string;
  /** Label describing the QR code (e.g. "Sender (Pickup) QR") */
  title: string;
  /** Subtitle or instructions */
  subtitle?: string;
  /** Size in pixels (default: 160) */
  size?: number;
  /** Role tag (e.g. "SENDER PROOF" | "RECEIVER PROOF") */
  badgeText?: string;
}

export const LegitQRCode: React.FC<LegitQRCodeProps> = ({
  value,
  title,
  subtitle,
  size = 160,
  badgeText = 'ON-CHAIN VERIFIED',
}) => {
  const [copied, setCopied] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const { addToast } = useWeb3();
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      addToast({
        type: 'success',
        title: 'Secret copied to clipboard',
        description: 'You can share or paste this verification secret directly.',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      addToast({
        type: 'warning',
        title: 'Copy failed',
        description: 'Please copy the secret manually.',
      });
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const container = containerRef.current;
    if (!container) return;
    const svg = container.querySelector('svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const blobURL = URL.createObjectURL(svgBlob);

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const padding = 40;
      canvas.width = image.width + padding * 2;
      canvas.height = image.height + padding * 2 + 60;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Dark, sleek background for downloaded QR pass
      ctx.fillStyle = '#0f1526';
      ctx.roundRect(0, 0, canvas.width, canvas.height, 16);
      ctx.fill();

      // Header title
      ctx.fillStyle = '#b08aff';
      ctx.font = 'bold 14px Sora, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TRUSTLOCK VERIFIED QR PASS', canvas.width / 2, 28);

      // Draw SVG white box
      ctx.fillStyle = '#ffffff';
      ctx.roundRect(padding - 8, 42, image.width + 16, image.height + 16, 12);
      ctx.fill();
      ctx.drawImage(image, padding, 50);

      // Footer badge
      ctx.fillStyle = '#67718d';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText(badgeText, canvas.width / 2, canvas.height - 18);

      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `TrustLock-QR-${title.replace(/\s+/g, '-')}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    image.src = blobURL;

    addToast({
      type: 'info',
      title: 'Downloading QR pass',
      description: 'Saved high-resolution QR pass image.',
    });
  };

  return (
    <>
      <div className="legit-qr-card">
        {/* Top bar with title and security badge */}
        <div className="legit-qr-card__head">
          <div>
            <div className="legit-qr-card__title">{title}</div>
            {subtitle && <div className="legit-qr-card__sub">{subtitle}</div>}
          </div>
          <span className="legit-qr-card__badge">
            <ShieldCheck size={12} /> {badgeText}
          </span>
        </div>

        {/* QR Code Container with crosshair corner brackets */}
        <div
          className="legit-qr-code__frame"
          ref={containerRef}
          onClick={() => setZoomOpen(true)}
          title="Click to expand QR code"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setZoomOpen(true)}
        >
          {/* Security Bracket Corners */}
          <span className="qr-bracket qr-bracket--tl" />
          <span className="qr-bracket qr-bracket--tr" />
          <span className="qr-bracket qr-bracket--bl" />
          <span className="qr-bracket qr-bracket--br" />

          {/* High precision SVG QR */}
          <div className="legit-qr-code__canvas-wrap">
            <QRCodeSVG
              value={value}
              size={size}
              level="H"
              marginSize={2}
              bgColor="#ffffff"
              fgColor="#0a0e1a"
            />
            {/* Center Lock Badge Overlay */}
            <div className="legit-qr-code__center-badge">
              <Lock size={12} style={{ color: '#2b4df2' }} />
            </div>
          </div>

          <div className="legit-qr-code__zoom-hint">
            <Maximize2 size={12} /> Click to enlarge
          </div>
        </div>

        {/* Secret & Action Controls */}
        <div className="legit-qr-card__footer">
          <div className="legit-qr-card__secret-box">
            <span className="legit-qr-card__secret-label">Secret Proof</span>
            <code className="legit-qr-card__secret-val">{value}</code>
          </div>
          <div className="legit-qr-card__actions">
            <button
              type="button"
              className="legit-qr-card__btn"
              onClick={handleCopy}
              title="Copy raw secret"
            >
              {copied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              className="legit-qr-card__btn"
              onClick={handleDownload}
              title="Download QR pass image"
            >
              <Download size={14} />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Zoom Modal */}
      {zoomOpen && (
        <Modal
          open={zoomOpen}
          onClose={() => setZoomOpen(false)}
          title={title}
          subtitle="Present this QR code to the scanner for on-chain verification"
          size="sm"
        >
          <div className="legit-qr-modal__body">
            <div className="legit-qr-modal__frame">
              <QRCodeSVG
                value={value}
                size={260}
                level="H"
                marginSize={3}
                bgColor="#ffffff"
                fgColor="#0a0e1a"
              />
              <div className="legit-qr-modal__center-badge">
                <Sparkles size={16} style={{ color: '#2b4df2' }} />
              </div>
            </div>

            <div className="legit-qr-modal__secret font-mono">{value}</div>

            <div className="legit-qr-modal__hint">
              <ShieldCheck size={15} style={{ color: 'var(--accent)' }} />
              <span>Scanning this code submits the secret hash directly to the Sepolia contract.</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleCopy}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />} Copy secret
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleDownload}
              >
                <Download size={14} /> Download image
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};
