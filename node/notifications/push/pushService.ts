import webpush from 'web-push'
import { logger } from '../../utils/logger/logger'

// ─── Configuração Web Push (VAPID) ────────────────────────────────────────────

webpush.setVapidDetails(
  `mailto:${process.env.VAPID_EMAIL}`,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface PushSubscriptionData {
  endpoint: string
  keys: {
    auth:   string
    p256dh: string
  }
}

export interface PushNotificationPayload {
  title:   string
  body:    string
  icon?:   string
  badge?:  string
  url?:    string
  data?:   Record<string, unknown>
}

// ─── Enviar para uma subscription ────────────────────────────────────────────

export async function sendWebPush(
  subscription: PushSubscriptionData,
  payload:      PushNotificationPayload
): Promise<boolean> {
  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload))
    return true
  } catch (err: any) {
    if (err.statusCode === 404 || err.statusCode === 410) {
      // Subscription expirada — remover do banco
      logger.warn('[Push] Subscription expirada, deve ser removida', { endpoint: subscription.endpoint })
      return false // sinal para deletar do banco
    }
    logger.error('[Push] Erro ao enviar notificação', { error: err.message })
    return false
  }
}

// ─── Enviar para múltiplos usuários (broadcast / multicast) ──────────────────

export async function sendBulkWebPush(
  subscriptions: Array<{ id: string; subscription: PushSubscriptionData }>,
  payload:       PushNotificationPayload
): Promise<{ sent: number; failed: string[] }> {
  const results = await Promise.allSettled(
    subscriptions.map(async ({ id, subscription }) => {
      const ok = await sendWebPush(subscription, payload)
      if (!ok) throw new Error(id) // id para remoção
      return id
    })
  )

  const failed = results
    .filter((r): r is PromiseRejectedResult => r.status === 'rejected')
    .map(r => r.reason.message)

  return { sent: subscriptions.length - failed.length, failed }
}
