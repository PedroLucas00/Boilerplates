import rateLimit from 'express-rate-limit'
import { Request, Response } from 'express'

// ─── Resposta padronizada de rate limit ───────────────────────────────────────

const handler = (_req: Request, res: Response) => {
  res.status(429).json({
    error: {
      message: 'Muitas requisições. Tente novamente em instantes.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  })
}

// ─── Limitadores pré-configurados ─────────────────────────────────────────────

// Geral: 100 req / 15 min por IP
export const generalLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              100,
  standardHeaders:  true,
  legacyHeaders:    false,
  handler,
})

// Autenticação: 10 tentativas / 15 min por IP (evita brute force)
export const authLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              10,
  standardHeaders:  true,
  legacyHeaders:    false,
  handler,
})

// Upload / operações pesadas: 20 req / hora por IP
export const heavyLimiter = rateLimit({
  windowMs:         60 * 60 * 1000,
  max:              20,
  standardHeaders:  true,
  legacyHeaders:    false,
  handler,
})

// ─── Factory para limites customizados ───────────────────────────────────────

export function createLimiter(max: number, windowMs: number) {
  return rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, handler })
}

// ─── Uso:
//
// import { generalLimiter, authLimiter, heavyLimiter } from './api-core/rate-limit/rateLimiter'
//
// app.use(generalLimiter)                        // aplica em todas as rotas
// app.use('/auth', authLimiter, authRouter)       // proteção extra no login
// app.use('/upload', heavyLimiter, uploadRouter)  // operações pesadas
