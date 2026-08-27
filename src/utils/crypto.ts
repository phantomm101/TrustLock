import { formatEther, parseEther, keccak256, toUtf8Bytes } from 'ethers';

export function formatEth(wei: bigint | string | number): string {
  try {
    const formatted = formatEther(BigInt(wei));
    // Limit decimal places to 4 for clean display
    const num = parseFloat(formatted);
    if (isNaN(num)) return '0';
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  } catch {
    return '0';
  }
}

export function parseEth(ethString: string): bigint {
  try {
    if (!ethString || isNaN(Number(ethString)) || Number(ethString) < 0) return 0n;
    return parseEther(ethString);
  } catch {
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

export function formatDateShort(ms: number): string {
  if (!ms) return 'N/A';
  return new Date(ms).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Deterministic initials for an address or username (used for avatars). */
export function getInitials(seed: string): string {
  if (!seed) return '?';
  const trimmed = seed.replace(/^@/, '').trim();
  if (!trimmed) return '?';
  if (trimmed.startsWith('0x')) {
    return trimmed.substring(2, 4).toUpperCase();
  }
  const parts = trimmed.split(/[^a-zA-Z0-9]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = [
  '#3B5BDB', // indigo
  '#0E7490', // cyan-ish teal
  '#7C3AED', // violet
  '#B45309', // amber-700
  '#BE185D', // pink-700
  '#15803D', // green-700
  '#1D4ED8', // blue-700
  '#9A3412', // orange-800
];

/** Deterministic, muted avatar background color from an address seed. */
export function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

/** Validates a username: 3-20 chars, letters, numbers, underscores. */
export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_]{3,20}$/.test(username.trim());
}

export function formatTimeRemaining(deadlineSec: number): string {
  if (!deadlineSec || deadlineSec === 0) return 'No window set';
  const now = Math.floor(Date.now() / 1000);
  const diff = deadlineSec - now;
  if (diff <= 0) return 'Expired';
  
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  return `${hours}h ${minutes}m remaining`;
}
