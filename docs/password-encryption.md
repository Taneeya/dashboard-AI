# 密码 RSA 加密对接文档

## 背景

为提升安全性，密码传输从明文改为 RSA 加密。前端使用公钥加密密码，后端使用私钥解密。

**过渡期**：后端同时支持明文和加密密码，前端可逐步迁移。

---

## API 变更

### 新增接口：获取公钥

```
GET /api/v1/auth/public-key
```

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "publicKey": "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END PUBLIC KEY-----",
    "keyId": "abc123xyz"
  },
  "message": "success"
}
```

| 字段 | 说明 |
|------|------|
| `publicKey` | RSA 公钥（PEM 格式） |
| `keyId` | 密钥标识，加密时需回传 |

---

### 登录接口变更

**之前（明文）：**
```json
{
  "email": "admin@example.com",
  "password": "MyPassword123"
}
```

**现在（加密）：**
```json
{
  "email": "admin@example.com",
  "encryptedPassword": "Base64加密后的密码...",
  "keyId": "abc123xyz"
}
```

> **向后兼容**：过渡期内仍可使用 `password` 字段传明文。

---

### 修改密码接口变更

**接口：** `POST /api/v1/auth/change-password` 和 `POST /api/v1/auth/temp/change-password`

**之前（明文）：**
```json
{
  "oldPassword": "OldPass123",
  "newPassword": "NewPass456"
}
```

**现在（加密）：**
```json
{
  "encryptedOldPassword": "Base64加密后的旧密码...",
  "encryptedNewPassword": "Base64加密后的新密码...",
  "keyId": "abc123xyz"
}
```

---

### 重置密码接口变更

**接口：** `POST /api/v1/auth/reset-password`

**之前（明文）：**
```json
{
  "newPassword": "NewPass456"
}
```

**现在（加密）：**
```json
{
  "encryptedNewPassword": "Base64加密后的新密码...",
  "keyId": "abc123xyz"
}
```

---

## 前端集成步骤

### 1. 安装加密库

推荐使用 [jsencrypt](https://www.npmjs.com/package/jsencrypt)：

```bash
npm install jsencrypt
# 或
yarn add jsencrypt
```

### 2. 创建加密工具类

```typescript
// utils/crypto.ts
import JSEncrypt from 'jsencrypt';

interface PublicKeyResponse {
  publicKey: string;
  keyId: string;
}

class PasswordEncryptor {
  private publicKey: string | null = null;
  private keyId: string | null = null;
  private encryptor: JSEncrypt | null = null;

  /**
   * 获取公钥（建议在应用启动时调用一次）
   */
  async fetchPublicKey(): Promise<void> {
    const response = await fetch('/api/v1/auth/public-key');
    const result = await response.json();

    if (result.code === 200) {
      this.publicKey = result.data.publicKey;
      this.keyId = result.data.keyId;
      this.encryptor = new JSEncrypt();
      this.encryptor.setPublicKey(this.publicKey);
    } else {
      throw new Error('Failed to fetch public key');
    }
  }

  /**
   * 加密密码
   */
  encrypt(password: string): { encryptedPassword: string; keyId: string } {
    if (!this.encryptor || !this.keyId) {
      throw new Error('Public key not loaded. Call fetchPublicKey() first.');
    }

    const encrypted = this.encryptor.encrypt(password);
    if (!encrypted) {
      throw new Error('Encryption failed');
    }

    return {
      encryptedPassword: encrypted,
      keyId: this.keyId,
    };
  }

  /**
   * 检查公钥是否已加载
   */
  isReady(): boolean {
    return this.encryptor !== null && this.keyId !== null;
  }
}

export const passwordEncryptor = new PasswordEncryptor();
```

### 3. 应用启动时加载公钥

```typescript
// main.ts 或 App.tsx
import { passwordEncryptor } from './utils/crypto';

async function initApp() {
  try {
    await passwordEncryptor.fetchPublicKey();
    console.log('Public key loaded');
  } catch (error) {
    console.error('Failed to load public key:', error);
    // 可选：降级到明文模式
  }
}

initApp();
```

### 4. 登录时使用加密

```typescript
// api/auth.ts
import { passwordEncryptor } from '../utils/crypto';

interface LoginParams {
  email: string;
  password: string;
}

export async function login(params: LoginParams) {
  let body: any = { email: params.email };

  if (passwordEncryptor.isReady()) {
    // 使用加密
    const { encryptedPassword, keyId } = passwordEncryptor.encrypt(params.password);
    body.encryptedPassword = encryptedPassword;
    body.keyId = keyId;
  } else {
    // 降级到明文（过渡期）
    body.password = params.password;
  }

  const response = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  return response.json();
}
```

### 5. 修改密码时使用加密

```typescript
// api/auth.ts
interface ChangePasswordParams {
  oldPassword: string;
  newPassword: string;
}

export async function changePassword(params: ChangePasswordParams) {
  let body: any = {};

  if (passwordEncryptor.isReady()) {
    const { encryptedPassword: encryptedOld, keyId } = passwordEncryptor.encrypt(params.oldPassword);
    const { encryptedPassword: encryptedNew } = passwordEncryptor.encrypt(params.newPassword);
    body.encryptedOldPassword = encryptedOld;
    body.encryptedNewPassword = encryptedNew;
    body.keyId = keyId;
  } else {
    body.oldPassword = params.oldPassword;
    body.newPassword = params.newPassword;
  }

  const response = await fetch('/api/v1/auth/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAccessToken()}`,
    },
    body: JSON.stringify(body),
  });

  return response.json();
}
```

---

## Vue 3 示例

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue';
import JSEncrypt from 'jsencrypt';

const email = ref('');
const password = ref('');
const publicKey = ref('');
const keyId = ref('');

onMounted(async () => {
  // 获取公钥
  const res = await fetch('/api/v1/auth/public-key');
  const data = await res.json();
  publicKey.value = data.data.publicKey;
  keyId.value = data.data.keyId;
});

async function handleLogin() {
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey.value);

  const encryptedPassword = encryptor.encrypt(password.value);

  const res = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.value,
      encryptedPassword,
      keyId: keyId.value,
    }),
  });

  const result = await res.json();
  console.log(result);
}
</script>
```

---

## React 示例

```tsx
import { useState, useEffect } from 'react';
import JSEncrypt from 'jsencrypt';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [publicKey, setPublicKey] = useState('');
  const [keyId, setKeyId] = useState('');

  useEffect(() => {
    fetch('/api/v1/auth/public-key')
      .then(res => res.json())
      .then(data => {
        setPublicKey(data.data.publicKey);
        setKeyId(data.data.keyId);
      });
  }, []);

  const handleLogin = async () => {
    const encryptor = new JSEncrypt();
    encryptor.setPublicKey(publicKey);

    const encryptedPassword = encryptor.encrypt(password);

    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        encryptedPassword,
        keyId,
      }),
    });

    const result = await res.json();
    console.log(result);
  };

  return (
    <form onSubmit={e => { e.preventDefault(); handleLogin(); }}>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" />
      <button type="submit">Login</button>
    </form>
  );
}
```

---

## 常见问题

### Q: 公钥多久需要重新获取？

A: 公钥是固定的，不会变化。建议在应用启动时获取一次即可。如果请求失败，可以在每次登录前重试。

### Q: 加密失败怎么处理？

A: 如果加密失败或公钥未加载，过渡期内可降级使用明文密码。生产环境完全迁移后，应提示用户刷新页面。

### Q: 过渡期多长？

A: 由后端配置 `passwordEncryptionAllowPlaintext` 控制。设为 `false` 后将拒绝明文密码。

### Q: 需要缓存公钥吗？

A: 可以缓存到 localStorage，但建议每次会话至少获取一次确保最新。

---

## 测试验证

### 1. 获取公钥
```bash
curl http://localhost:8081/api/v1/auth/public-key
```

### 2. 明文登录（过渡期）
```bash
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"InitialPass123"}'
```

### 3. 加密登录
使用 Node.js 测试：
```javascript
const JSEncrypt = require('jsencrypt').default;
const axios = require('axios');

async function testEncryptedLogin() {
  // 1. 获取公钥
  const keyRes = await axios.get('http://localhost:8081/api/v1/auth/public-key');
  const { publicKey, keyId } = keyRes.data.data;

  // 2. 加密密码
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey);
  const encryptedPassword = encryptor.encrypt('InitialPass123');

  // 3. 登录
  const loginRes = await axios.post('http://localhost:8081/api/v1/auth/login', {
    email: 'admin@example.com',
    encryptedPassword,
    keyId,
  });

  console.log(loginRes.data);
}

testEncryptedLogin();
```

---

## 迁移检查清单

- [ ] 安装 `jsencrypt` 依赖
- [ ] 创建加密工具类
- [ ] 应用启动时获取公钥
- [ ] 登录接口改用加密
- [ ] 修改密码接口改用加密
- [ ] 重置密码接口改用加密
- [ ] 测试加密登录流程
- [ ] 测试明文降级流程
- [ ] 通知后端关闭明文支持（生产环境）
