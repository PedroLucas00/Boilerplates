# utils/logger

Logger configurado com **Winston** — formato amigável no dev, JSON estruturado em produção.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `logger.ts` | Logger singleton + middleware `requestLogger` |

## Dependências

```bash
npm install winston
npm install -D @types/winston
```

## Como usar

### Logger

```ts
import { logger } from './utils/logger/logger'

logger.info('Servidor iniciado', { port: 3000 })
logger.warn('Tentativa de login falhou', { email, ip: req.ip })
logger.error('Falha ao conectar no banco', { error: err.message })
logger.debug('Query executada', { sql, params })
```

### Middleware HTTP

```ts
import { requestLogger } from './utils/logger/logger'

app.use(requestLogger) // Loga todas as requisições com status e duração
```

## Saída por ambiente

**Desenvolvimento** — colorido e legível:
```
10:32:14 [info]: GET /users 200 45ms
10:32:15 [warn]: GET /users/abc 404 3ms
```

**Produção** — JSON estruturado (compatível com Datadog, CloudWatch, Loki):
```json
{"level":"info","message":"GET /users","statusCode":200,"duration":"45ms","timestamp":"2024-01-15T10:32:14.000Z"}
```

## Nível de log por variável de ambiente

```env
LOG_LEVEL=debug   # debug | info | warn | error
```

Padrão: `debug` em dev, `info` em produção.
