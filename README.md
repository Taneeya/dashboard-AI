# app-servicemesh-assetmanagement-front（Vite + Vue 3 + TypeScript）

本專案為後台管理前端，基於 Vite + Vue 3 + TypeScript，並使用 Tailwind CSS（以 CSS 變數維護主題）。目前已完成「登入 / 首次登入改密碼 / 2FA（TOTP）綁定與驗證 / 修改密碼」的初步遷移與路由守衛。

## 快速開始

需求：Node.js + pnpm

```bash
pnpm install
pnpm dev
```

常用指令：

```bash
pnpm build      # vue-tsc 類型檢查 + vite 打包
pnpm preview    # 預覽 production build
```

## 技術棧

- 執行環境：`vue` + `vue-router`
- 建置工具：`vite` + `vue-tsc`
- 樣式：Tailwind CSS v4（`src/styles/globals.css` 內以 CSS 變數定義主題）
- 圖示：`lucide-vue-next`
- 2FA：
  - TOTP：`otpauth`
  - 二維碼：`qrcode`（輸出 DataURL）

## 專案結構

- 入口：`src/main.ts`
- 根組件佈局切換：`src/App.vue`
  - 透過 `route.meta.layout === 'auth'` 在 `AuthLayout` / `DashboardLayout` 間切換
- 路由：`src/router/index.ts`
- 認證服務：`src/services/auth/*`
- 認證頁面：`src/views/auth/*`
- UI 元件（輕量自建）：`src/components/ui/*`

## 佈局

- 認證頁佈局：`src/components/layout/AuthLayout.vue`
  - 用於 `/login`、`/change-password`、`/bind-2fa`、`/verify-2fa`、`/update-password`
- 後台佈局：`src/components/layout/DashboardLayout.vue`
  - 左側選單 + Header
  - 右上角使用者選單包含：`修改密碼`、`登出`

## 路由與守衛

路由定義：`src/router/index.ts`

目前主要頁面：

- `/login`：登入（公開頁）
- `/change-password`：首次登入強制改密碼
- `/bind-2fa`：綁定 2FA（生成 secret + 生成 QR + 驗證碼驗證）
- `/verify-2fa`：2FA 驗證（成功後才可進入後台）
- `/update-password`：已登入後修改密碼
- `/account`：後台預設落地頁（`/` 會自動重定向到此）

守衛邏輯（簡化版）：

1. 未登入（`auth:token !== '1'`）訪問任何非 public 路由 -> 導到 `/login?redirect=...`
2. 已登入後，必須依序完成：
   - 改密碼（`auth:hasChangedPassword === 'true'`）
   - 綁定 2FA（`auth:2faBound === 'true'`）
   - 通過 2FA（`auth:2faVerified === 'true'`）
   否則會被導向對應 onboarding 頁。

## 認證 / 2FA 實作說明

### 狀態保存（sessionStorage keys）

目前狀態以 `sessionStorage` 保存（mock/demo 形態）：

- `auth:token`：是否登入（目前用字串 `'1'`）
- `auth:email`：登入電郵
- `auth:hasChangedPassword`：是否已完成首次改密碼
- `auth:resetToFirstLogin`：是否重置回「首次登入」流程（目前保留兼容位）
- `auth:2faSecret`：Base32 密鑰（TOTP）
- `auth:2faBound`：是否已綁定 2FA
- `auth:2faVerified`：是否已通過 2FA（通過後才放行後台）

封裝位置：`src/services/auth/storage.ts`

### Mock API 層

`src/services/auth/api.ts` 提供「前端 mock API」：

- `loginWithEmailPassword(email, password)`
  - 密碼為 `InitialPass123` 且尚未改密碼 -> next: `change-password`
  - 其他 -> next: `verify-2fa`
- `changeFirstLoginPassword(newPassword, confirmPassword)`
  - 成功後寫入 `auth:hasChangedPassword=true`
- `updatePassword(currentPassword, newPassword, confirmPassword)`
  - 目前為 mock（僅做前端校驗）
- `logout()`
  - 清理所有 auth session keys

注意：目前沒有連接真後端；若要接後端，建議保留此層作為 API client（API 呼叫封裝）的位置。

### TOTP（一次性動態密碼）

封裝位置：`src/services/auth/totp.ts`

- `generateBase32Secret(len)`：生成 Base32 密鑰（非加密強度，僅 demo）
- `buildOtpAuthUrl({issuer,label,secretBase32})`：生成 `otpauth://...` URL
- `verifyTotpCode(opts, code)`：驗證 6 位碼（允許時間窗 window +/- 1 step）

### 二維碼（QR Code）

`/bind-2fa` 會把 `otpauth://` URL 用 `qrcode` 轉成 DataURL 並顯示。

頁面：`src/views/auth/Bind2FAView.vue`

## UI 元件約定

- `src/components/ui/Input.vue` 使用 `v-model`（事件為 `update:modelValue`）；自定義輸入事件時請優先用 `@update:model-value`。
- 下拉選單的項目觸發事件是 `@select`（不是 `@click`）。

## 已知限制 / TODO

- Auth/Password/2FA 目前為「前端 mock」；未整合真後端 API。
- `generateBase32Secret` 非加密安全；正式環境應由後端生成並保存 secret。
- 目前未加入「忘記密碼」流程。
