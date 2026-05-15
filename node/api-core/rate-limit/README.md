# api-core/rate-limit

Rate limiting com **express-rate-limit** — três perfis prontos e factory customizável.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `rateLimiter.ts` | `generalLimiter`, `authLimiter`, `heavyLimiter` + `createLimiter()` |

## Dependências

```bash
npm install express-rate-limit
```

## Como usar

```ts
import { generalLimiter, authLimiter, heavyLimiter, createLimiter } from './api-core/rate-limit/rateLimiter'

// Aplicar globalmente
app.use(generalLimiter)

// Proteção extra em autenticação (anti brute-force)
app.use('/auth', authLimiter)

// Operações pesadas (upload, export, relatórios)
app.use('/upload', heavyLimiter)

// Limite customizado: 5 req / 10 min
app.use('/webhook', createLimiter(5, 10 * 60 * 1000))
```

## Limites pré-configurados

| Limiter | Janela | Máximo | Uso recomendado |
|---|---|---|---|
| `generalLimiter` | 15 min | 100 req | Todas as rotas |
| `authLimiter` | 15 min | 10 req | Login, register, refresh |
| `heavyLimiter` | 1 hora | 20 req | Upload, export, relatórios |

## Resposta ao exceder o limite

```json
{
  "error": {
    "message": "Muitas requisições. Tente novamente em instantes.",
    "code": "RATE_LIMIT_EXCEEDED"
  }
}
```

Headers retornados automaticamente:
- `RateLimit-Limit` — limite configurado
- `RateLimit-Remaining` — requisições restantes
- `RateLimit-Reset` — timestamp de reset
