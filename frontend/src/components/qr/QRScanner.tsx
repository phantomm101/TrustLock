import { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

type QRScannerProps = {
  onScan: (text: string) => void | Promise<void>;
  onError?: (error: string) => void;
};

export function QRScanner({ onScan, onError }: QRScannerProps) {
  const containerId = useRef(`qr-scanner-${Math.random().toString(36).slice(2)}`);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const scanner = new Html5Qrcode(containerId.current);
    scannerRef.current = scanner;

    const start = async () => {
      try {
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          async (decodedText) => {
            await scanner.stop();
            await onScan(decodedText);
          },
          () => undefined,
        );
      } catch (error) {
        onError?.(error instanceof Error ? error.message : 'Unable to start QR scanner');
      }
    };

    void start();

    return () => {
      const currentScanner = scannerRef.current;
      if (currentScanner) {
        void currentScanner.stop().catch(() => undefined);
        void Promise.resolve(currentScanner.clear()).catch(() => undefined);
      }
    };
  }, [onError, onScan]);

  return <div id={containerId.current} className="w-full min-h-[320px] rounded-2xl overflow-hidden" />;
}