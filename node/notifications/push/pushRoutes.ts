import { Router, Response } from 'express'
import { authenticate, AuthRequest } from '../../auth/jwt-auth/authMiddleware'
import { sendWebPush, PushSubscriptionData, PushNotificationPayload } from './pushService'
import { logger } from '../../utils/logger/logger'

const router = Router()

router.use(authenticate)

// ─── POST /push/subscribe — salva a subscription do browser ──────────────────

router.post('/subscribe', async (req: AuthRequest, res: Response) => {
  try {
    const subscription = req.body as PushSubscriptionData

    if (!subscription?.endpoint || !subscription?.keys?.auth || !subscription?.keys?.p256dh) {
      res.status(400).json({ error: { message: 'Subscription inválida', code: 'INVALID_SUBSCRIPTION' } })
      return
    }

    // Salvar no banco, vinculado ao usuário:
    // await PushSubscriptionRepository.upsert({
    //   userId:   req.user!.userId,
    //   endpoint: subscription.endpoint,
    //   keys:     subscription.keys,
    // })

    res.status(201).json({ message: 'Subscription salva com sucesso' })
  } catch {
    res.status(500).json({ error: { message: 'Erro interno', code: 'INTERNAL_ERROR' } })
  }
})

// ─── DELETE /push/subscribe — remove a subscription ──────────────────────────

router.delete('/subscribe', async (req: AuthRequest, res: Response) => {
  try {
    const { endpoint } = req.body

    // await PushSubscriptionRepository.delete({ userId: req.user!.userId, endpoint })

    res.status(204).send()
  } catch {
    res.status(500).json({ error: { message: 'Erro interno', code: 'INTERNAL_ERROR' } })
  }
})

// ─── POST /push/test — envia notificação de teste para o usuário logado ───────

router.post('/test', async (req: AuthRequest, res: Response) => {
  try {
    // const subscriptions = await PushSubscriptionRepository.findByUser(req.user!.userId)

    // Simulação — substitua pelo dado real do banco:
    const subscriptions: PushSubscriptionData[] = []

    if (!subscriptions.length) {
      res.status(404).json({ error: { message: 'Nenhuma subscription encontrada', code: 'NOT_FOUND' } })
      return
    }

    const payload: PushNotificationPayload = {
      title: 'Notificação de teste',
      body:  'Tudo funcionando! 🎉',
      url:   process.env.FRONTEND_URL,
    }

    const results = await Promise.all(subscriptions.map(sub => sendWebPush(sub, payload)))
    const sent    = results.filter(Boolean).length

    res.json({ sent, total: subscriptions.length })
  } catch {
    res.status(500).json({ error: { message: 'Erro interno', code: 'INTERNAL_ERROR' } })
  }
})

export default router
