import type { BrowserProvider, Eip1193Provider } from 'ethers';

// Ethereum networks supported
export const SUPPORTED_NETWORKS = [
  { id: 1, name: 'Ethereum Mainnet', symbol: 'ETH', rpc: 'https://eth.llamarpc.com', explorer: 'https://etherscan.io' },
  { id: 11155111, name: 'Sepolia Testnet', symbol: 'ETH', rpc: 'https://rpc.sepolia.org', explorer: 'https://sepolia.etherscan.io' },
  { id: 42161, name: 'Arbitrum One', symbol: 'ETH', rpc: 'https://arb1.arbitrum.io/rpc', explorer: 'https://arbiscan.io' },
  { id: 8453, name: 'Base Mainnet', symbol: 'ETH', rpc: 'https://mainnet.base.org', explorer: 'https://basescan.org' },
];

/**
 * Shorten Ethereum address (0x1234...5678)
 */
export function shortenAddress(address: string | null | undefined, chars = 4): string {
  if (!address) return '';
  return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`;
}

/**
 * Format ethers / Wei amounts safely using ethers v6.
 * ethers is loaded lazily so it stays out of the initial bundle.
 */
export async function formatEthAmount(weiAmount: bigint | string | number): Promise<string> {
  try {
    const { ethers } = await import('ethers');
    return ethers.formatEther(weiAmount.toString());
  } catch {
    return '0.00';
  }
}

/**
 * Parse Ether input string to BigInt.
 * ethers is loaded lazily so it stays out of the initial bundle.
 */
export async function parseEthAmount(etherAmount: string): Promise<bigint> {
  try {
    const { ethers } = await import('ethers');
    return ethers.parseEther(etherAmount);
  } catch {
    return 0n;
  }
}

/**
 * Generate mock Ethereum contract address
 */
export function generateMockContractAddress(): string {
  const chars = '0123456789abcdef';
  let addr = '0x';
  for (let i = 0; i < 40; i++) {
    addr += chars[Math.floor(Math.random() * chars.length)];
  }
  return addr;
}

/**
 * Generate mock Transaction Hash
 */
export function generateMockTxHash(): string {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

/**
 * Helper to check if window.ethereum exists
 */
export function hasEthereumProvider(): boolean {
  return typeof window !== 'undefined' && typeof (window as unknown as { ethereum?: unknown }).ethereum !== 'undefined';
}

/**
 * Helper to get browser provider if window.ethereum exists.
 * ethers is only fetched on demand, when the user actually connects a wallet.
 */
export async function getEthersBrowserProvider(): Promise<BrowserProvider | null> {
  if (hasEthereumProvider()) {
    const { ethers } = await import('ethers');
    const ethereum = (window as unknown as { ethereum: Eip1193Provider }).ethereum;
    return new ethers.BrowserProvider(ethereum);
  }
  return null;
}
