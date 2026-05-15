import { Router, Request, Response } from 'express'
import { WebhookVerifiers } from './webhookVerifier'
import { logger } from '../../utils/logger/logger'

const router = Router()

// ─── IMPORTANTE: usar express.raw() para receber o corpo bruto ───────────────
// Registre assim no app.ts:
//   app.use('/webhooks', express.raw({ type: 'application/json' }), webhookRouter)

// ─── Tipo de evento genérico ──────────────────────────────────────────────────

interface WebhookEvent {
  type:    string
  data:    Record<string, unknown>
  [key: string]: unknown
}

// ─── Dispatcher: roteia pelo tipo de evento ───────────────────────────────────

async function dispatch(source: string, event: WebhookEvent): Promise<void> {
  logger.info(`[Webhook] Evento recebido: ${source}/${event.type}`, { eventType: event.type })

  switch (source) {
    case 'github':
      await handleGitHubEvent(event)
      break
    case 'stripe':
      await handleStripeEvent(event)
      break
    default:
      await handleInternalEvent(event)
  }
}

// ─── Handlers por provedor ────────────────────────────────────────────────────

async function handleGitHubEvent(event: WebhookEvent) {
  switch (event.type) {
    case 'push':
      // await CIService.triggerBuild(event.data)
      break
    case 'pull_request':
      // await ReviewService.notify(event.data)
      break
    default:
      logger.debug(`[Webhook] GitHub evento não tratado: ${event.type}`)
  }
}

async function handleStripeEvent(event: WebhookEvent) {
  switch (event.type) {
    case 'payment_intent.succeeded':
      // await OrderService.markAsPaid(event.data.object)
      break
    case 'customer.subscription.deleted':
      // await SubscriptionService.cancel(event.data.object)
      break
    default:
      logger.debug(`[Webhook] Stripe evento não tratado: ${event.type}`)
  }
}

async function handleInternalEvent(event: WebhookEvent) {
  logger.debug(`[Webhook] Evento interno: ${event.type}`)
  // handler genérico para webhooks internos
}

// ─── Rotas ────────────────────────────────────────────────────────────────────

router.post('/github',
  WebhookVerifiers.github(),
  async (req: Request, res: Response) => {
    const eventType = req.headers['x-github-event'] as string
    res.sendStatus(200) // responder imediatamente
    await dispatch('github', { type: eventType, data: req.body }).catch(console.error)
  }
)

router.post('/stripe',
  WebhookVerifiers.stripe(),
  async (req: Request, res: Response) => {
    res.sendStatus(200)
    await dispatch('stripe', { type: req.body.type, data: req.body }).catch(console.error)
  }
)

router.post('/internal',
  WebhookVerifiers.internal(),
  async (req: Request, res: Response) => {
    res.sendStatus(200)
    await dispatch('internal', req.body as WebhookEvent).catch(console.error)
  }
)

export default router
