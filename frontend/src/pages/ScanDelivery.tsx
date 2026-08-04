import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { QRScanner } from '../components/qr/QRScanner';
import { Button } from '../components/shared/Button';
import { useContract } from '../hooks/useContract';
import { AlertTriangle, ArrowLeft, ScanLine } from 'lucide-react';

export function ScanDelivery() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { scanDeliveryHandshake, txState } = useContract();
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanSuccess, setScanSuccess] = useState<string | null>(null);

  const handleScan = async (text: string) => {
    if (!id) return;

    setScanError(null);
    setScanSuccess(null);

    await scanDeliveryHandshake(id, text);
    setScanSuccess('QR verified. Delivery marked complete.');
    setTimeout(() => navigate(`/agreement/${id}`), 1200);
  };

  return (
    <div className="min-h-screen px-5 sm:px-8 py-10 max-w-4xl mx-auto" style={{ background: '#060810' }}>
      <div className="flex items-center gap-3 mb-6">
        <Link to={id ? `/agreement/${id}` : '/dashboard'}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-black text-white">Scan Delivery QR</h1>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>Use the camera to verify the receiver code and release escrow.</p>
        </div>
      </div>

      <div className="rounded-3xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <QRScanner
          onScan={handleScan}
          onError={setScanError}
        />

        {txState.isPending && (
          <div className="mt-4 text-sm" style={{ color: '#10b981' }}>{txState.stepMessage}</div>
        )}

        {scanError && (
          <div className="mt-4 flex items-center gap-2 text-sm text-rose-400">
            <AlertTriangle className="w-4 h-4" />
            {scanError}
          </div>
        )}

        {scanSuccess && (
          <div className="mt-4 flex items-center gap-2 text-sm text-emerald-400">
            <ScanLine className="w-4 h-4" />
            {scanSuccess}
          </div>
        )}
      </div>
    </div>
  );
}