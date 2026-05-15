# cache/redis

Cache com **Redis** — cliente singleton, helpers e middleware para rotas Express.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `cacheService.ts` | Cliente Redis, helpers `cache.*` e `withCache()` |
| `cacheMiddleware.ts` | Middleware de cache automático para rotas GET |

## Dependências

```bash
npm install redis
```

## Como usar

### Cache manual

```ts
import { cache, withCache } from './cache/redis/cacheService'

// Armazenar
await cache.set('config:site', { theme: 'dark' }, 3600) // TTL: 1h

// Buscar
const config = await cache.get<SiteConfig>('config:site')

// Deletar
await cache.del('config:site')

// Invalidar por padrão (ex: ao atualizar qualquer produto)
await cache.invalidatePattern('products:*')
```

### Cache-aside (padrão mais comum)

```ts
import { withCache } from './cache/redis/cacheService'

async function getProduct(id: string) {
  return withCache(
    `products:${id}`,                         // chave
    () => prisma.product.findUnique({ where: { id } }), // fn chamada se cache miss
    300                                        // TTL em segundos
  )
}
```

### Middleware em rotas GET

```ts
import { cacheMiddleware } from './cache/redis/cacheMiddleware'

// Cache de 5 min para listagem de produtos
router.get('/products', cacheMiddleware({ ttlSeconds: 300 }), controller.list)

// Cache por usuário (perfil privado, 2 min)
router.get('/me', authenticate, cacheMiddleware({
  ttlSeconds: 120,
  keyFn: (req) => `user:${req.user.userId}:profile`,
}), controller.me)
```

### Invalidação após mutações

```ts
// Em uma rota POST/PUT/DELETE, invalide o cache relacionado:
router.put('/products/:id', authenticate, async (req, res) => {
  const updated = await ProductService.update(req.params.id, req.body)

  await cache.del(`products:${req.params.id}`)
  await cache.invalidatePattern('route:/products*')

  res.json(updated)
})
```

## Header `X-Cache`

O middleware adiciona automaticamente `X-Cache: HIT` ou `X-Cache: MISS` para facilitar o debug.
