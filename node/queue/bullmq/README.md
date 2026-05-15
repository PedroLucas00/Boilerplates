# queue/bullmq

Filas de jobs com **BullMQ + Redis** — email, relatórios e webhooks com retry automático.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `redisConnection.ts` | Config de conexão Redis compartilhada |
| `queues.ts` | Definição das filas, tipos de jobs e `JobProducer` helpers |
| `workers.ts` | Workers processadores com concorrência, progresso e logs |

## Dependências

```bash
npm install bullmq
```

## Como usar

### Iniciar os workers (processo separado ou junto ao servidor)

```ts
// workers.ts ou workerProcess.ts
import './queue/bullmq/workers'
console.log('Workers iniciados')
```

### Adicionar jobs nas rotas

```ts
import { JobProducer } from './queue/bullmq/queues'

// Email imediato
await JobProducer.sendEmail({ type: 'welcome', to: user.email, payload: { name: user.name } })

// Email com delay de 5 minutos
await JobProducer.sendEmail({ type: 'notification', to: user.email, payload: {} }, 5 * 60 * 1000)

// Relatório em background
await JobProducer.generateReport({ type: 'export-csv', userId: user.id, filters: req.query })

// Webhook com assinatura HMAC
await JobProducer.dispatchWebhook({
  url:     'https://cliente.com/webhook',
  payload: { event: 'order.created', data: order },
  secret:  'webhook-secret',
})
```

## Configuração por fila

| Fila | Tentativas | Backoff | Concorrência |
|---|---|---|---|
| `email` | 3 | Exponencial 2s | 5 |
| `report` | 2 | Fixo 5s | 2 |
| `webhook` | 5 | Exponencial 1s | 10 |

## Dashboard (opcional)

```bash
npm install @bull-board/express @bull-board/api
```

```ts
import { createBullBoard } from '@bull-board/api'
import { BullMQAdapter }   from '@bull-board/api/bullMQAdapter'
import { ExpressAdapter }  from '@bull-board/express'
import { emailQueue, reportQueue, webhookQueue } from './queue/bullmq/queues'

const serverAdapter = new ExpressAdapter()
createBullBoard({
  queues:  [new BullMQAdapter(emailQueue), new BullMQAdapter(reportQueue), new BullMQAdapter(webhookQueue)],
  serverAdapter,
})
serverAdapter.setBasePath('/admin/queues')
app.use('/admin/queues', authenticate, authorize('admin'), serverAdapter.getRouter())
```
