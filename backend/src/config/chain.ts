import { env } from "./env";

export const chainConfig = {
  networkName: env.NETWORK_NAME,
  chainId: env.CHAIN_ID,
  rpcUrl: env.RPC_URL,
  contractAddress: env.CONTRACT_ADDRESS,
  arbiterPrivateKey: env.ARBITER_PRIVATE_KEY,
  qrSecretKey: env.QR_SECRET_KEY,
};