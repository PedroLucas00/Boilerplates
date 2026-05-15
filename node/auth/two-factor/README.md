# auth/two-factor

Autenticação de dois fatores com **TOTP** (Google Authenticator, Authy) + códigos de backup.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `twoFactorService.ts` | Geração de segredo, QR Code, verificação TOTP e backup codes |
| `twoFactorRoutes.ts` | Setup, ativação, challenge no login e desativação |

## Dependências

```bash
npm install otplib qrcode
npm install -D @types/qrcode
```

## Como usar

```ts
import twoFactorRoutes from './auth/two-factor/twoFactorRoutes'
app.use('/2fa', twoFactorRoutes)
```

## Fluxo completo

### Ativar o 2FA

```
1. POST /2fa/setup
   ← { qrCode: "data:image/png...", secret: "BASE32SECRET" }

2. Usuário escaneia o QR Code no app autenticador

3. POST /2fa/verify-setup  { token: "123456" }
   ← { message: "2FA ativado", backupCodes: ["A1B2...", ...] }
   ⚠ Mostrar backupCodes UMA VEZ — usuário deve salvar
```

### Login com 2FA ativo

```
1. POST /auth/login  → retorna token provisório (sem 2FA verificado)
2. POST /2fa/challenge  { token: "123456" }
   ← { accessToken, refreshToken, twoFactorVerified: true }

# Ou com código de backup:
   POST /2fa/challenge  { token: "A1B2C3D4", isBackupCode: true }
```

### Desativar

```
DELETE /2fa/disable  { token: "123456" }
```

## Campos necessários no banco (User)

```prisma
twoFactorEnabled Boolean  @default(false)
twoFactorSecret  String?
backupCodes      String[] @default([])  // hashes SHA-256
```

## Segurança

- Tokens TOTP expiram a cada 30s; `window: 1` tolera ±30s de drift de relógio
- Backup codes são hashed com SHA-256 e invalidados após uso (one-time)
- Nunca armazene o secret em texto puro em logs
