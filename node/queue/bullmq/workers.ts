import { Worker, Job } from 'bullmq'
import { redisConnection } from './redisConnection'
import { EmailJobData, ReportJobData, WebhookJobData } from './queues'
import { logger } from '../../utils/logger/logger'

// ─── Worker: Email ────────────────────────────────────────────────────────────

export const emailWorker = new Worker<EmailJobData>(
  'email',
  async (job: Job<EmailJobData>) => {
    logger.info(`[Queue] Processando email job: ${job.name}`, { jobId: job.id })

    const { type, to, payload } = job.data

    switch (type) {
      case 'welcome':
        // await EmailService.sendWelcome(to, payload as any)
        break
      case 'password-reset':
        // await EmailService.sendPasswordReset(to, payload as any)
        break
      case 'notification':
        // await EmailService.sendNotification(to, payload as any)
        break
      default:
        throw new Error(`Tipo de email desconhecido: ${type}`)
    }

    logger.info(`[Queue] Email enviado para ${to}`, { jobId: job.id })
  },
  {
    connection:  redisConnection,
    concurrency: 5,
  }
)

// ─── Worker: Report ───────────────────────────────────────────────────────────

export const reportWorker = new Worker<ReportJobData>(
  'report',
  async (job: Job<ReportJobData>) => {
    logger.info(`[Queue] Gerando relatório: ${job.name}`, { jobId: job.id, userId: job.data.userId })

    await job.updateProgress(10)

    // const data = await ReportService.fetchData(job.data)
    await job.updateProgress(50)

    // const file = await ReportService.generate(job.data.type, data)
    await job.updateProgress(90)

    // await EmailService.sendReportReady(job.data.userId, file)
    await job.updateProgress(100)

    logger.info(`[Queue] Relatório concluído`, { jobId: job.id })
  },
  {
    connection:  redisConnection,
    concurrency: 2,
  }
)

// ─── Worker: Webhook ──────────────────────────────────────────────────────────

export const webhookWorker = new Worker<WebhookJobData>(
  'webhook',
  async (job: Job<WebhookJobData>) => {
    const { url, payload, secret } = job.data

    const headers: Record<string, string> = { 'Content-Type': 'application/json' }

    if (secret) {
      const crypto  = await import('crypto')
      const body    = JSON.stringify(payload)
      const sig     = crypto.createHmac('sha256', secret).update(body).digest('hex')
      headers['X-Webhook-Signature'] = `sha256=${sig}`
    }

    const res = await fetch(url, {
      method:  'POST',
      headers,
      body:    JSON.stringify(payload),
      signal:  AbortSignal.timeout(10_000),
    })

    if (!res.ok) {
      throw new Error(`Webhook falhou: ${res.status} ${res.statusText}`)
    }

    logger.info(`[Queue] Webhook entregue`, { url, status: res.status, jobId: job.id })
  },
  {
    connection:  redisConnection,
    concurrency: 10,
  }
)

// ─── Eventos de erro e conclusão ──────────────────────────────────────────────

for (const worker of [emailWorker, reportWorker, webhookWorker]) {
  worker.on('completed', (job) => logger.debug(`[Queue] Job concluído: ${job.id}`))
  worker.on('failed',    (job, err) => logger.error(`[Queue] Job falhou: ${job?.id}`, { error: err.message }))
}
