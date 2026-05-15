import { authenticator } from 'otplib'
import QRCode from 'qrcode'

// ─── Configuração ─────────────────────────────────────────────────────────────

authenticator.options = {
  window: 1,    // tolera ±30s de diferença de relógio
  digits: 6,
  step:   30,   // segundos por token
}

const APP_NAME = process.env.APP_NAME ?? 'MyApp'

// ─── Gerar segredo e QR Code para ativar o 2FA ───────────────────────────────

export async function generate2FASecret(userEmail: string): Promise<{
  secret:        string
  otpauthUrl:    string
  qrCodeDataUrl: string
}> {
  const secret      = authenticator.generateSecret()
  const otpauthUrl  = authenticator.keyuri(userEmail, APP_NAME, secret)
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl)

  return { secret, otpauthUrl, qrCodeDataUrl }
}

// ─── Verificar token TOTP ─────────────────────────────────────────────────────

export function verifyTOTP(token: string, secret: string): boolean {
  return authenticator.verify({ token, secret })
}

// ─── Gerar códigos de backup (use one-time) ───────────────────────────────────

import crypto from 'crypto'

export function generateBackupCodes(count = 8): string[] {
  return Array.from({ length: count }, () =>
    crypto.randomBytes(4).toString('hex').toUpperCase()  // ex: "A1B2C3D4"
  )
}

export function hashBackupCode(code: string): string {
  return crypto.createHash('sha256').update(code.toUpperCase().trim()).digest('hex')
}

export function verifyBackupCode(inputCode: string, hashedCodes: string[]): {
  valid: boolean
  matchedHash?: string
} {
  const inputHash = hashBackupCode(inputCode)
  const matched   = hashedCodes.find(h => h === inputHash)
  return matched ? { valid: true, matchedHash: matched } : { valid: false }
}
