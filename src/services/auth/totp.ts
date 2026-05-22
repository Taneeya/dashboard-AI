import { TOTP } from 'otpauth'

// Not cryptographically strong; fine for mock/demo.
export function generateBase32Secret(len = 20) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let out = ''
  for (let i = 0; i < len; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return out
}

export type TotpOptions = {
  issuer: string
  label: string
  secretBase32: string
}

export function buildTotp({ issuer, label, secretBase32 }: TotpOptions) {
  return new TOTP({
    issuer,
    label,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: secretBase32,
  })
}

export function buildOtpAuthUrl(opts: TotpOptions) {
  return buildTotp(opts).toString()
}

export function verifyTotpCode(opts: TotpOptions, code: string) {
  const clean = code.replace(/\D/g, '')
  if (clean.length !== 6) return false
  const totp = buildTotp(opts)
  // allow +/- 1 step
  const delta = totp.validate({ token: clean, window: 1 })
  return typeof delta === 'number'
}
