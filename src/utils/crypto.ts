import JSEncrypt from 'jsencrypt'

interface EncryptedResult {
  encryptedPassword: string
  keyId: string
}

class PasswordEncryptor {
  private publicKey: string | null = null
  private keyId: string | null = null
  private encryptor: JSEncrypt | null = null

  /**
   * 获取公钥（建议在应用启动时调用一次）
   */
  async fetchPublicKey(): Promise<void> {
    try {
      const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
      const response = await fetch(`${baseURL}/auth/public-key`)
      const result = await response.json()

      if (result.code === 200 || result.code === 'OK') {
        this.publicKey = result.data.publicKey
        this.keyId = result.data.keyId
        this.encryptor = new JSEncrypt()
        this.encryptor.setPublicKey(this.publicKey!)
        console.log('Public key loaded successfully')
      } else {
        throw new Error('Failed to fetch public key: ' + result.message)
      }
    } catch (error) {
      console.error('Failed to load public key:', error)
      throw error
    }
  }

  /**
   * 加密密码
   */
  encrypt(password: string): EncryptedResult {
    if (!this.encryptor || !this.keyId) {
      throw new Error('Public key not loaded. Call fetchPublicKey() first.')
    }

    const encrypted = this.encryptor.encrypt(password)
    if (!encrypted) {
      throw new Error('Encryption failed')
    }

    return {
      encryptedPassword: encrypted,
      keyId: this.keyId,
    }
  }

  /**
   * 检查公钥是否已加载
   */
  isReady(): boolean {
    return this.encryptor !== null && this.keyId !== null
  }

  /**
   * 清除公钥缓存（用于重新加载）
   */
  clear(): void {
    this.publicKey = null
    this.keyId = null
    this.encryptor = null
  }
}

export const passwordEncryptor = new PasswordEncryptor()
