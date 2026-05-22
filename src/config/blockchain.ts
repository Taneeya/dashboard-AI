/**
 * 区块链配置
 */

// 链 ID 配置
export const CHAIN_IDS = {
  ETHEREUM_MAINNET: 1,
  POLYGON_MAINNET: 137,
  POLYGON_AMOY: 80002,
  POLYGON_MUMBAI: 80001,
  SEPOLIA_TESTNET: 11155111,
} as const

export type ChainId = (typeof CHAIN_IDS)[keyof typeof CHAIN_IDS]

// 各链的 MetaMask 网络参数（用于 wallet_addEthereumChain）
export const CHAIN_CONFIGS: Record<number, {
  chainName: string
  nativeCurrency: { name: string; symbol: string; decimals: number }
  rpcUrls: string[]
  blockExplorerUrls: string[]
}> = {
  [CHAIN_IDS.ETHEREUM_MAINNET]: {
    chainName: 'Ethereum Mainnet',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://mainnet.infura.io/v3/'],
    blockExplorerUrls: ['https://etherscan.io'],
  },
  [CHAIN_IDS.POLYGON_MAINNET]: {
    chainName: 'Polygon Mainnet',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: ['https://polygon-rpc.com'],
    blockExplorerUrls: ['https://polygonscan.com'],
  },
  [CHAIN_IDS.POLYGON_AMOY]: {
    chainName: 'Polygon Amoy Testnet',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: ['https://rpc-amoy.polygon.technology'],
    blockExplorerUrls: ['https://amoy.polygonscan.com'],
  },
  [CHAIN_IDS.SEPOLIA_TESTNET]: {
    chainName: 'Sepolia Testnet',
    nativeCurrency: { name: 'SepoliaETH', symbol: 'SepoliaETH', decimals: 18 },
    rpcUrls: ['https://rpc.sepolia.org'],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
  },
}

// 当前使用的链 ID（由 VITE_CHAIN_ID 环境变量决定）
// develop: 11155111 (Sepolia), test: 80002 (Polygon Amoy), production: 1 (Ethereum)
const envChainId = Number(import.meta.env.VITE_CHAIN_ID)
export const CURRENT_CHAIN_ID: ChainId = (
  Object.values(CHAIN_IDS).includes(envChainId as ChainId)
    ? envChainId
    : CHAIN_IDS.SEPOLIA_TESTNET
) as ChainId

// Safe 合约地址配置
// TODO: 根据实际部署的 Safe Proxy 地址进行配置
export const SAFE_PROXY_ADDRESS = '0x29CA366aFB7c7d7Ee6495b5c6150D179A6bF7cc8'

// 验证合约地址配置 (用于审批流程)
// TODO: 根据实际部署的验证合约地址进行配置
export const APPROVAL_VERIFYING_CONTRACT = '0x0000000000000000000000000000000000000000'

// EIP-712 Domain 配置
export const EIP712_DOMAIN = {
  APPROVAL: {
    name: 'AssetManagement Approval',
    version: '1',
  },
  SAFE_TX: {
    name: 'Safe Transaction',
    version: '1',
  },
} as const
