import nodemailer, { Transporter } from 'nodemailer'
import { EmailOptions, EmailTemplates, WelcomeEmailData, PasswordResetEmailData } from './emailTemplates'

// ─── Singleton do transporter ─────────────────────────────────────────────────

let transporter: Transporter | null = null

function getTransporter(): Transporter {
  if (transporter) return transporter

  transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  return transporter
}

// ─── Envio genérico ───────────────────────────────────────────────────────────

export async function sendEmail(options: EmailOptions): Promise<void> {
  const t = getTransporter()

  await t.sendMail({
    from:    `"${process.env.SMTP_FROM_NAME}" <${process.env.SMTP_FROM_EMAIL}>`,
    to:      Array.isArray(options.to) ? options.to.join(', ') : options.to,
    subject: options.subject,
    html:    options.html,
    text:    options.text,
  })
}

// ─── Helpers por tipo de email ────────────────────────────────────────────────

export const EmailService = {
  async sendWelcome(to: string, data: WelcomeEmailData): Promise<void> {
    await sendEmail({
      to,
      subject: 'Bem-vindo à plataforma! 🎉',
      html:    EmailTemplates.welcome(data),
    })
  },

  async sendPasswordReset(to: string, data: PasswordResetEmailData): Promise<void> {
    await sendEmail({
      to,
      subject: 'Redefinição de senha',
      html:    EmailTemplates.passwordReset(data),
    })
  },
}

// ─── Transporter de teste com Ethereal (desenvolvimento) ──────────────────────

export async function createTestTransporter(): Promise<void> {
  const testAccount = await nodemailer.createTestAccount()

  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  })

  console.log('📧 Ethereal test account:', testAccount.user)
  console.log('🔗 Preview URL base: https://ethereal.email')
}
