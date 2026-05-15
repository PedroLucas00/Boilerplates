import { Request, Response, NextFunction } from 'express'
import crypto from 'crypto'

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type SignatureAlgorithm = 'sha256' | 'sha1'

export interface WebhookVerifyOptions {
  secret:        string
  headerName?:   string                   // padrão: 'x-webhook-signature'
  algorithm?:    SignatureAlgorithm       // padrão: 'sha256'
  prefix?:       string                   // padrão: 'sha256='
  tolerance?:    number                   // janela de timestamp em segundos (0 = sem verificação)
  timestampHeader?: string               // para verificar replay attacks
}

// ─── Middleware de verificação de assinatura ──────────────────────────────────

export function verifyWebhookSignature(options: WebhookVerifyOptions) {
  const {
    secret,
    headerName     = 'x-webhook-signature',
    algorithm      = 'sha256',
    prefix         = `${algorithm}=`,
    tolerance      = 300,
    timestampHeader,
  } = options

  return (req: Request, res: Response, next: NextFunction): void => {
    const signature = req.headers[headerName] as string | undefined

    if (!signature) {
      res.status(401).json({ error: { message: 'Assinatura ausente', code: 'MISSING_SIGNATURE' } })
      return
    }

    // Verificar replay attack via timestamp
    if (timestampHeader && tolerance > 0) {
      const ts = parseInt(req.headers[timestampHeader] as string ?? '0', 10)
      if (Math.abs(Date.now() / 1000 - ts) > tolerance) {
        res.status(401).json({ error: { message: 'Webhook expirado', code: 'EXPIRED_WEBHOOK' } })
        return
      }
    }

    // req.body deve ser o Buffer bruto — use express.raw() antes deste middleware
    const payload  = req.body as Buffer
    const expected = `${prefix}${crypto.createHmac(algorithm, secret).update(payload).digest('hex')}`

    const valid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expected)
    )

    if (!valid) {
      res.status(401).json({ error: { message: 'Assinatura inválida', code: 'INVALID_SIGNATURE' } })
      return
    }

    // Parse do body após verificação
    try {
      req.body = JSON.parse(payload.toString())
    } catch {
      res.status(400).json({ error: { message: 'Body inválido', code: 'INVALID_BODY' } })
      return
    }

    next()
  }
}

// ─── Funções pré-configuradas por provedor ────────────────────────────────────

export const WebhookVerifiers = {
  // GitHub Webhooks
  github: () => verifyWebhookSignature({
    secret:      process.env.GITHUB_WEBHOOK_SECRET!,
    headerName:  'x-hub-signature-256',
    algorithm:   'sha256',
    prefix:      'sha256=',
  }),

  // Stripe Webhooks
  stripe: () => verifyWebhookSignature({
    secret:          process.env.STRIPE_WEBHOOK_SECRET!,
    headerName:      'stripe-signature',
    timestampHeader: 'stripe-signature', // Stripe usa header composto — adapte se necessário
    tolerance:       300,
  }),

  // Webhook genérico interno
  internal: () => verifyWebhookSignature({
    secret:     process.env.WEBHOOK_SECRET!,
    headerName: 'x-webhook-signature',
  }),
}
