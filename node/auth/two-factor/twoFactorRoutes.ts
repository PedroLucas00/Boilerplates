import { Router, Response } from 'express'
import {
  generate2FASecret,
  verifyTOTP,
  generateBackupCodes,
  hashBackupCode,
  verifyBackupCode,
} from './twoFactorService'
import { authenticate, AuthRequest } from '../jwt-auth/authMiddleware'
import { generateTokens } from '../jwt-auth/tokenService'

const router = Router()

// Todas as rotas exigem autenticação
router.use(authenticate)

// ─── POST /2fa/setup — gera segredo e QR Code ────────────────────────────────

router.post('/setup', async (req: AuthRequest, res: Response) => {
  try {
    const { secret, qrCodeDataUrl } = await generate2FASecret(req.user!.email)

    // Salve o secret (ainda não ativado) no banco
    // await UserRepository.update(req.user!.userId, { twoFactorSecret: secret, twoFactorEnabled: false })

    res.json({
      qrCode: qrCodeDataUrl,
      // secret também retornado para quem preferir inserir manualmente no app
      secret,
      instructions: 'Escaneie o QR Code no Google Authenticator ou Authy e confirme com POST /2fa/verify-setup',
    })
  } catch {
    res.status(500).json({ error: { message: 'Erro ao gerar 2FA', code: 'INTERNAL_ERROR' } })
  }
})

// ─── POST /2fa/verify-setup — confirma e ativa o 2FA ─────────────────────────

router.post('/verify-setup', async (req: AuthRequest, res: Response) => {
  try {
    const { token } = req.body

    // Busque o secret pendente do banco
    // const user = await UserRepository.findById(req.user!.userId)
    // if (!user?.twoFactorSecret) return res.status(400).json(...)
    const secret = 'SECRET_DO_BANCO' // substitua

    if (!verifyTOTP(token, secret)) {
      res.status(400).json({ error: { message: 'Token inválido', code: 'INVALID_TOKEN' } })
      return
    }

    const backupCodes      = generateBackupCodes()
    const hashedBackupCodes = backupCodes.map(hashBackupCode)

    // await UserRepository.update(req.user!.userId, {
    //   twoFactorEnabled: true,
    //   backupCodes: hashedBackupCodes,
    // })

    res.json({
      message:     '2FA ativado com sucesso',
      backupCodes, // mostre UMA VEZ — o usuário deve salvar
    })
  } catch {
    res.status(500).json({ error: { message: 'Erro interno', code: 'INTERNAL_ERROR' } })
  }
})

// ─── POST /2fa/challenge — valida token no login ─────────────────────────────
// Chamado após login bem-sucedido quando 2FA está ativo

router.post('/challenge', async (req: AuthRequest, res: Response) => {
  try {
    const { token, isBackupCode } = req.body

    // const user = await UserRepository.findById(req.user!.userId)

    if (isBackupCode) {
      const hashedCodes: string[] = [] // user.backupCodes
      const { valid, matchedHash } = verifyBackupCode(token, hashedCodes)

      if (!valid) {
        res.status(401).json({ error: { message: 'Código de backup inválido', code: 'INVALID_BACKUP_CODE' } })
        return
      }

      // Invalidar o código usado (one-time)
      // await UserRepository.removeBackupCode(req.user!.userId, matchedHash!)
    } else {
      const secret = 'SECRET_DO_BANCO' // user.twoFactorSecret
      if (!verifyTOTP(token, secret)) {
        res.status(401).json({ error: { message: 'Token inválido ou expirado', code: 'INVALID_TOKEN' } })
        return
      }
    }

    // 2FA confirmado — emite tokens definitivos
    const tokens = generateTokens({
      userId: req.user!.userId,
      email:  req.user!.email,
      role:   req.user!.role,
    })

    res.json({ ...tokens, twoFactorVerified: true })
  } catch {
    res.status(500).json({ error: { message: 'Erro interno', code: 'INTERNAL_ERROR' } })
  }
})

// ─── DELETE /2fa/disable — desativa o 2FA ────────────────────────────────────

router.delete('/disable', async (req: AuthRequest, res: Response) => {
  try {
    const { token } = req.body
    const secret = 'SECRET_DO_BANCO' // user.twoFactorSecret

    if (!verifyTOTP(token, secret)) {
      res.status(401).json({ error: { message: 'Token inválido', code: 'INVALID_TOKEN' } })
      return
    }

    // await UserRepository.update(req.user!.userId, {
    //   twoFactorEnabled: false,
    //   twoFactorSecret: null,
    //   backupCodes: [],
    // })

    res.json({ message: '2FA desativado com sucesso' })
  } catch {
    res.status(500).json({ error: { message: 'Erro interno', code: 'INTERNAL_ERROR' } })
  }
})

export default router
