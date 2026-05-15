# notifications/push

Notificações push para browsers com **Web Push API + VAPID**.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `pushService.ts` | `sendWebPush()` e `sendBulkWebPush()` com tratamento de subscriptions expiradas |
| `pushRoutes.ts` | Rotas: subscribe, unsubscribe e envio de teste |
| `.env.example` | Chaves VAPID |

## Dependências

```bash
npm install web-push
npm install -D @types/web-push
```

## Gerar chaves VAPID

```bash
npx web-push generate-vapid-keys
```

Copie as chaves geradas para o `.env`.

## Como usar

### Backend — registrar rotas

```ts
import pushRoutes from './notifications/push/pushRoutes'
app.use('/push', pushRoutes)
```

### Backend — enviar notificação de qualquer lugar

```ts
import { sendWebPush, sendBulkWebPush } from './notifications/push/pushService'

// Para um usuário
const subs = await PushSubscriptionRepository.findByUser(userId)
await sendWebPush(subs[0], {
  title: 'Nova mensagem',
  body:  'Você tem uma nova mensagem de João',
  url:   '/chat/room-id',
})

// Broadcast para vários usuários
const { sent, failed } = await sendBulkWebPush(subs, { title: 'Atualização', body: '...' })

// Remover subscriptions expiradas (retornam false)
if (failed.length) await PushSubscriptionRepository.deleteMany(failed)
```

### Frontend — registrar a subscription

```ts
// Pedir permissão e salvar subscription
async function subscribeToPush(vapidPublicKey: string) {
  const sw  = await navigator.serviceWorker.ready
  const sub = await sw.pushManager.subscribe({
    userVisibleOnly:       true,
    applicationServerKey:  vapidPublicKey,
  })

  await fetch('/push/subscribe', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body:    JSON.stringify(sub),
  })
}
```

### Service Worker (público)

```js
// public/sw.js
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {}
  self.registration.showNotification(data.title, {
    body:  data.body,
    icon:  data.icon ?? '/icon.png',
    data:  { url: data.url },
  })
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  if (event.notification.data?.url) {
    clients.openWindow(event.notification.data.url)
  }
})
```

## Tabela no banco necessária

```prisma
model PushSubscription {
  id        String   @id @default(uuid())
  userId    String
  endpoint  String   @unique
  authKey   String
  p256dhKey String
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@map("push_subscriptions")
}
```
