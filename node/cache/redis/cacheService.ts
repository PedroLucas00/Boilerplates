import { createClient, RedisClientType } from 'redis'
import { logger } from '../../utils/logger/logger'

// ─── Singleton ────────────────────────────────────────────────────────────────

let client: RedisClientType | null = null

export async function getRedisClient(): Promise<RedisClientType> {
  if (client?.isReady) return client

  client = createClient({
    url:      process.env.REDIS_URL ?? `redis://${process.env.REDIS_HOST ?? 'localhost'}:${process.env.REDIS_PORT ?? 6379}`,
    password: process.env.REDIS_PASSWORD,
    socket:   { tls: process.env.REDIS_TLS === 'true' },
  }) as RedisClientType

  client.on('error',        (err) => logger.error('Redis error', { error: err.message }))
  client.on('connect',      ()    => logger.info('Redis conectado'))
  client.on('reconnecting', ()    => logger.warn('Redis reconectando...'))

  await client.connect()
  return client
}

// ─── Cache helpers ────────────────────────────────────────────────────────────

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const c   = await getRedisClient()
    const raw = await c.get(key)
    if (!raw) return null
    try { return JSON.parse(raw) as T } catch { return raw as unknown as T }
  },

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const c    = await getRedisClient()
    const data = typeof value === 'string' ? value : JSON.stringify(value)
    if (ttlSeconds) {
      await c.setEx(key, ttlSeconds, data)
    } else {
      await c.set(key, data)
    }
  },

  async del(...keys: string[]): Promise<void> {
    const c = await getRedisClient()
    await c.del(keys)
  },

  async exists(key: string): Promise<boolean> {
    const c = await getRedisClient()
    return (await c.exists(key)) === 1
  },

  async ttl(key: string): Promise<number> {
    const c = await getRedisClient()
    return c.ttl(key)
  },

  // Invalidar por prefixo (ex: "users:*")
  async invalidatePattern(pattern: string): Promise<void> {
    const c    = await getRedisClient()
    const keys = await c.keys(pattern)
    if (keys.length) await c.del(keys)
  },
}

// ─── Cache-aside: busca no cache, se não tiver executa fn e armazena ──────────

export async function withCache<T>(
  key:        string,
  fn:         () => Promise<T>,
  ttlSeconds = 60
): Promise<T> {
  const cached = await cache.get<T>(key)
  if (cached !== null) return cached

  const result = await fn()
  await cache.set(key, result, ttlSeconds)
  return result
}
