import { formatEther, parseEther, keccak256, toUtf8Bytes, solidityPackedKeccak256 } from 'ethers';

export function formatEth(wei: bigint | string | number): string {
  try {
    const formatted = formatEther(BigInt(wei));
    // Limit decimal places to 4 for clean display
    const num = parseFloat(formatted);
    if (isNaN(num)) return '0';
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  } catch (err) {
    return '0';
  }
}

export function parseEth(ethString: string): bigint {
  try {
    if (!ethString || isNaN(Number(ethString)) || Number(ethString) < 0) return 0n;
    return parseEther(ethString);
  } catch (err) {
    return 0n;
  }
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length < 10) return address || '';
  return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`;
}

export function generateRandomSecret(prefix = 'TL'): string {
  const randomHex = Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  return `${prefix}_${Date.now()}_${randomHex}`;
}

export function hashQRSecret(secret: string): string {
  if (!secret) return '0x' + '0'.repeat(64);
  return keccak256(toUtf8Bytes(secret));
}

export function hashImageData(base64OrString: string): string {
  if (!base64OrString) return '0x' + '0'.repeat(64);
  return keccak256(toUtf8Bytes(base64OrString));
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

export function formatDate(timestampSec: number): string {
  if (!timestampSec || timestampSec === 0) return 'N/A';
  return new Date(timestampSec * 1000).toLocaleString();
}

export function formatTimeRemaining(deadlineSec: number): string {
  if (!deadlineSec || deadlineSec === 0) return 'No window set';
  const now = Math.floor(Date.now() / 1000);
  const diff = deadlineSec - now;
  if (diff <= 0) return 'Dispute window expired';
  
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  return `${hours}h ${minutes}m remaining`;
}
