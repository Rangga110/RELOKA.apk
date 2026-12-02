const hasViteEnv = typeof import.meta !== 'undefined' && Boolean(import.meta.env);

const rawApiBase = (
  (hasViteEnv ? import.meta.env.VITE_API_BASE_URL : undefined) || ''
)
  .trim()
  .replace(/\/+$/, '');

export const CLIENT_ENV = {
  appName: ((hasViteEnv ? import.meta.env.VITE_APP_NAME : undefined) || 'RELOKA').trim(),
  appEnv: (
    (hasViteEnv ? import.meta.env.VITE_APP_ENV : undefined) ||
    (hasViteEnv ? import.meta.env.MODE : undefined) ||
    'development'
  ).trim(),
  apiBaseUrl: rawApiBase,
  blockchainNetwork: (
    (hasViteEnv ? import.meta.env.VITE_BLOCKCHAIN_NETWORK : undefined) || 'polygon-amoy'
  ).trim(),
  rpcUrl: (
    (hasViteEnv ? import.meta.env.VITE_RPC_URL : undefined) ||
    'https://rpc-amoy.polygon.technology'
  ).trim(),
  chainId: Number((hasViteEnv ? import.meta.env.VITE_CHAIN_ID : undefined) || 80002),
  escrowContractAddress: (
    (hasViteEnv ? import.meta.env.VITE_ESCROW_CONTRACT_ADDRESS : undefined) ||
    '0x71C9E4a8B2109F4dC32e89A2184c92F09A4F'
  ).trim(),
  rlkTokenAddress: (
    (hasViteEnv ? import.meta.env.VITE_RLK_TOKEN_ADDRESS : undefined) ||
    '0x0000000000000000000000000000000000000000'
  ).trim(),
  walletConnectProjectId: (
    (hasViteEnv ? import.meta.env.VITE_WALLETCONNECT_PROJECT_ID : undefined) || ''
  ).trim(),
  midtransClientKey: (
    (hasViteEnv ? import.meta.env.VITE_MIDTRANS_CLIENT_KEY : undefined) || ''
  ).trim(),
} as const;
