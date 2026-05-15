import { Queue } from 'bullmq'
import { redisConnection } from './redisConnection'

// ─── Tipos de jobs — adicione os seus aqui ────────────────────────────────────

export type EmailJobData = {
  type:    'welcome' | 'password-reset' | 'notification'
  to:      string
  payload: Record<string, unknown>
}

export type ReportJobData = {
  type:      'export-csv' | 'generate-pdf'
  userId:    string
  filters:   Record<string, unknown>
}

export type WebhookJobData = {
  url:     string
  payload: Record<string, unknown>
  secret?: string
}

// ─── Filas ────────────────────────────────────────────────────────────────────

export const emailQueue = new Queue<EmailJobData>('email', {
  connection:    redisConnection,
  defaultJobOptions: {
    attempts:       3,
    backoff:        { type: 'exponential', delay: 2000 },
    removeOnComplete: { count: 100 },
    removeOnFail:     { count: 50 },
  },
})

export const reportQueue = new Queue<ReportJobData>('report', {
  connection:    redisConnection,
  defaultJobOptions: {
    attempts:       2,
    backoff:        { type: 'fixed', delay: 5000 },
    removeOnComplete: { count: 50 },
    removeOnFail:     { count: 50 },
  },
})

export const webhookQueue = new Queue<WebhookJobData>('webhook', {
  connection:    redisConnection,
  defaultJobOptions: {
    attempts:       5,
    backoff:        { type: 'exponential', delay: 1000 },
    removeOnComplete: { count: 200 },
    removeOnFail:     { count: 100 },
  },
})

// ─── Helpers para adicionar jobs ──────────────────────────────────────────────

export const JobProducer = {
  async sendEmail(data: EmailJobData, delayMs?: number) {
    return emailQueue.add(data.type, data, { delay: delayMs })
  },

  async generateReport(data: ReportJobData) {
    return reportQueue.add(data.type, data)
  },

  async dispatchWebhook(data: WebhookJobData) {
    return webhookQueue.add('dispatch', data)
  },
}
