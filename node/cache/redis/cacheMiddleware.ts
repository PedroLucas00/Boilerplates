import { Request, Response, NextFunction } from 'express'
import { cache } from './cacheService'

interface CacheMiddlewareOptions {
  ttlSeconds?:  number
  keyFn?:       (req: Request) => string
  condition?:   (req: Request) => boolean
}

// ─── Middleware de cache para rotas GET ───────────────────────────────────────

export function cacheMiddleware(options: CacheMiddlewareOptions = {}) {
  const {
    ttlSeconds = 60,
    keyFn      = (req) => `route:${req.originalUrl}`,
    condition  = () => true,
  } = options

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (req.method !== 'GET' || !condition(req)) {
      next()
      return
    }

    const key    = keyFn(req)
    const cached = await cache.get<unknown>(key)

    if (cached !== null) {
      res.setHeader('X-Cache', 'HIT')
      res.json(cached)
      return
    }

    // Intercepta res.json para armazenar o resultado no cache
    const originalJson = res.json.bind(res)
    res.json = (body: unknown) => {
      if (res.statusCode === 200) {
        cache.set(key, body, ttlSeconds).catch(() => {})
      }
      res.setHeader('X-Cache', 'MISS')
      return originalJson(body)
    }

    next()
  }
}

// ─── Exemplos de uso ──────────────────────────────────────────────────────────
//
// Cache simples (60s padrão):
//   router.get('/products', cacheMiddleware(), controller.list)
//
// TTL customizado:
//   router.get('/products', cacheMiddleware({ ttlSeconds: 300 }), controller.list)
//
// Chave por usuário (cache privado):
//   router.get('/me', authenticate, cacheMiddleware({
//     ttlSeconds: 120,
//     keyFn: (req) => `user:${(req as AuthRequest).user?.userId}:profile`,
//   }), controller.me)
