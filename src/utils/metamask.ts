/**
 * MetaMask 工具函数
 * 提供 MetaMask 钱包连接和签名功能
 */

import { api } from '../api/client'
import type {
  ControllerSafeTxPayload,
  ControllerTokenIssuanceTxResponse,
} from '../api/index'
import { CURRENT_CHAIN_ID, SAFE_PROXY_ADDRESS, CHAIN_CONFIGS } from '../config/blockchain'

/**
 * 获取 MetaMask provider
 */
export function getMetaMaskProvider() {
  if (typeof window === 'undefined') return null

  const win = window as any

  // 优先检查 MetaMask 专用属性
  if (win.ethereum?.isMetaMask) {
    // 如果有多个钱包，ethereum.providers 会是数组
    if (win.ethereum.providers?.length) {
      const metaMaskProvider = win.ethereum.providers.find((p: any) => p.isMetaMask && !p.isBraveWallet)
      if (metaMaskProvider) return metaMaskProvider
    }
    return win.ethereum
  }

  // 检查 providers 数组（多钱包情况）
  if (win.ethereum?.providers?.length) {
    const metaMaskProvider = win.ethereum.providers.find((p: any) => p.isMetaMask && !p.isBraveWallet)
    if (metaMaskProvider) return metaMaskProvider
  }

  return null
}

/**
 * 检查并切换到正确的网络
 */
export async function ensureCorrectNetwork(ethereum: any, targetChainId: number = CURRENT_CHAIN_ID) {
  try {
    // 获取当前链 ID
    const currentChainId = await ethereum.request({ method: 'eth_chainId' })
    const currentChainIdNumber = parseInt(currentChainId, 16)

    // 如果已经是正确的网络，直接返回
    if (currentChainIdNumber === targetChainId) {
      return
    }

    // 请求切换网络
    const chainIdHex = `0x${targetChainId.toString(16)}`
    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }],
      })
    } catch (switchError: any) {
      // 如果网络不存在 (error code 4902)，尝试添加网络
      if (switchError.code === 4902) {
        const cfg = CHAIN_CONFIGS[targetChainId]
        if (cfg) {
          await ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{ chainId: chainIdHex, ...cfg }],
          })
        } else {
          throw new Error(`請在 MetaMask 中手動添加鏈 ID ${targetChainId} 的網絡`)
        }
      } else {
        throw switchError
      }
    }
  } catch (error: any) {
    if (error.code === 4001) {
      throw new Error('用戶拒絕切換網絡')
    }
    throw error
  }
}

/**
 * 连接 MetaMask 并获取当前账户地址
 */
export async function connectMetaMask(): Promise<string> {
  const ethereum = getMetaMaskProvider()

  if (!ethereum) {
    throw new Error('請安裝 MetaMask 錢包，或確認 MetaMask 擴展已啟用')
  }

  try {
    const accounts = await ethereum.request({ method: 'eth_requestAccounts' })
    if (!accounts || accounts.length === 0) {
      throw new Error('請連接 MetaMask 錢包')
    }

    // 检查并切换到正确的网络
    await ensureCorrectNetwork(ethereum)

    return accounts[0]
  } catch (error: any) {
    if (error.code === 4001) {
      throw new Error('用戶拒絕連接錢包')
    }
    throw error
  }
}

/**
 * 使用 MetaMask 签名 Safe 交易 (EIP-712)
 * @param safeTx Safe 交易数据
 * @param safeProxyAddress Safe 代理合约地址（可选，默认使用配置的地址）
 * @returns 签名和未签名交易数据
 */
export async function signSafeTxWithMetaMask(
  safeTx: ControllerSafeTxPayload,
  safeProxyAddress: string = SAFE_PROXY_ADDRESS
): Promise<{ signature: string; unsignedTx: string }> {
  const ethereum = getMetaMaskProvider()

  if (!ethereum) {
    throw new Error('請安裝 MetaMask 錢包，或確認 MetaMask 擴展已啟用')
  }

  try {
    const accounts = await ethereum.request({ method: 'eth_requestAccounts' })
    if (!accounts || accounts.length === 0) {
      throw new Error('請連接 MetaMask 錢包')
    }

    // 检查并切换到正确的网络
    await ensureCorrectNetwork(ethereum)

    const signerAddress = accounts[0]

    // EIP-712 Domain
    const domain = {
      chainId: CURRENT_CHAIN_ID,
      verifyingContract: safeProxyAddress,
    }

    // EIP-712 Types (需要包含 EIP712Domain)
    const types = {
      EIP712Domain: [
        { name: 'chainId', type: 'uint256' },
        { name: 'verifyingContract', type: 'address' },
      ],
      SafeTx: [
        { name: 'to', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'data', type: 'bytes' },
        { name: 'operation', type: 'uint8' },
        { name: 'safeTxGas', type: 'uint256' },
        { name: 'baseGas', type: 'uint256' },
        { name: 'gasPrice', type: 'uint256' },
        { name: 'gasToken', type: 'address' },
        { name: 'refundReceiver', type: 'address' },
        { name: 'nonce', type: 'uint256' },
      ],
    }

    // EIP-712 Message
    const message = {
      to: safeTx.to || '0x0000000000000000000000000000000000000000',
      value: safeTx.value || '0',
      data: safeTx.data || '0x',
      operation: safeTx.operation || 0,
      safeTxGas: safeTx.safeTxGas || '0',
      baseGas: safeTx.baseGas || '0',
      gasPrice: safeTx.gasPrice || '0',
      gasToken: safeTx.gasToken || '0x0000000000000000000000000000000000000000',
      refundReceiver: safeTx.refundReceiver || '0x0000000000000000000000000000000000000000',
      nonce: safeTx.nonce || 0,
    }

    // 构造 EIP-712 类型数据
    const typedData = {
      domain,
      types,
      primaryType: 'SafeTx',
      message,
    }

    // 将完整的 typedData 转为字符串用于 MetaMask 签名
    const typedDataString = JSON.stringify(typedData)

    // 使用 eth_signTypedData_v4 进行 EIP-712 签名
    const signature = await ethereum.request({
      method: 'eth_signTypedData_v4',
      params: [signerAddress, typedDataString],
    })

    // 后端需要的是 safeTx 对象（也就是 message 部分）
    const unsignedTx = JSON.stringify(message)

    return { signature, unsignedTx }
  } catch (error: any) {
    if (error.code === 4001) {
      throw new Error('用戶拒絕簽名')
    }
    if (error.message) {
      throw new Error(`簽名失敗: ${error.message}`)
    }
    throw new Error('簽名失敗，請重試')
  }
}

/**
 * 通过钱包地址获取未签名交易并进行 MetaMask 签名
 * @param walletAddress 钱包地址
 * @param tokenId 代币 ID
 * @param type 交易类型
 * @param amount 金额
 * @returns 签名信息
 */
export async function getUnsignedTxAndSign(tokenId: number,
  params: {
    walletAddress: string,
    type: 'MINT' | 'BURN' | 'TRANSFER',
    amount: string
    fromWalletAddress?: string
  }
): Promise<{
  signature: string
  unsignedTx: string
  txData: ControllerTokenIssuanceTxResponse
}> {
  try {
    const { fromWalletAddress, type, ...other } = params
    // 1. 请求 unsigned-tx 接口
    const response = await api.tokens.unsignedTxList(tokenId, {
      ...other,
      type,
      fromWalletAddress: ['BURN', "TRANSFER"].includes(type) ? fromWalletAddress : ""
    })

    const txData = response.data

    if (!txData?.safeTx) {
      throw new Error('獲取未簽名交易失敗：無效的交易數據')
    }

    // 2. 使用 MetaMask 签名
    const { signature, unsignedTx } = await signSafeTxWithMetaMask(
      txData.safeTx,
      txData.multisigAddress || SAFE_PROXY_ADDRESS
    )

    return {
      signature,
      unsignedTx,
      txData,
    }
  } catch (error: any) {
    if (error.message) {
      throw error
    }
    throw new Error('獲取並簽名交易失敗')
  }
}
