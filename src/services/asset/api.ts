import { api } from '../../api/client'
import type { ControllerCreateTokenOrderRequest as ControllerCreateTokenOrderRequest } from '../../api/index'

/**
 * 获取联系人列表（多签钱包和分发合约）
 * 对应 GET /contacts
 */
export async function getContacts() {
  try {
    const response = await api.contacts.contactsList()
    return { ok: true, data: response.data } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '获取联系人列表失败' } as const
  }
}

/**
 * 获取指定链和钱包地址的代币列表（含余额）
 * 对应 GET /chains/{chainId}/tokens
 */
export async function getChainTokens(chainId: string, walletAddress: string) {
  try {
    const response = await api.chains.tokensList(chainId, { walletAddress })
    return { ok: true, data: response.data } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '获取代币列表失败' } as const
  }
}

/**
 * 获取资产转账记录
 * 对应 GET /asset-transfers
 */
export async function getAssetTransfers(
  walletAddress: string,
  options?: {
    chainId?: string
    page?: number
    pageSize?: number
  }
) {
  try {
    const response = await api.assetTransfers.assetTransfersList({
      walletAddress,
      chainId: options?.chainId,
      page: options?.page || 1,
      pageSize: options?.pageSize || 20,
    })
    return { ok: true, data: response.data } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '获取转账记录失败' } as const
  }
}

/**
 * 获取代币未签名交易（用于转账前获取签名数据）
 * 对应 GET /tokens/{id}/unsigned-tx
 */
export async function getTokenUnsignedTx(
  tokenId: number,
  type: 'MINT' | 'BURN' | 'TRANSFER' | 'ADD',
  amount: string,
  walletAddress?: string
) {
  try {
    const response = await api.tokens.unsignedTxList(tokenId, {
      type,
      amount,
      walletAddress,
    })
    return { ok: true, data: response.data } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '获取未签名交易失败' } as const
  }
}

/**
 * 创建代币转账订单
 * 对应 POST /tokens/{id}/orders
 */
export async function createTokenOrder(
  tokenId: number,
  request: ControllerCreateTokenOrderRequest
) {
  try {
    const response = await api.tokens.ordersCreate(tokenId, request)
    return { ok: true, data: response.data } as const
  } catch (error: any) {
    return { ok: false, message: error?.message || '创建转账订单失败' } as const
  }
}
