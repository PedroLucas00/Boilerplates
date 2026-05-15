# utils/email-service

Envio de emails com **Nodemailer** — templates HTML prontos e helpers por tipo de email.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `emailTemplates.ts` | Templates HTML: boas-vindas, redefinição de senha |
| `emailService.ts` | Transporter singleton, `sendEmail()` e `EmailService` helpers |
| `.env.example` | Variáveis SMTP |

## Dependências

```bash
npm install nodemailer
npm install -D @types/nodemailer
```

## Variáveis de ambiente

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seuemail@gmail.com
SMTP_PASS=sua_app_password        # No Gmail: use App Password (não a senha normal)
SMTP_FROM_NAME=Minha Plataforma
SMTP_FROM_EMAIL=no-reply@minhaplatforma.com
```

## Como usar

```ts
import { EmailService } from './utils/email-service/emailService'

// Email de boas-vindas
await EmailService.sendWelcome(user.email, {
  name:     user.name,
  loginUrl: 'https://app.exemplo.com/login',
})

// Email de redefinição de senha
await EmailService.sendPasswordReset(user.email, {
  name:      user.name,
  resetUrl:  `https://app.exemplo.com/reset?token=${token}`,
  expiresIn: '1 hora',
})

// Email customizado
import { sendEmail } from './utils/email-service/emailService'

await sendEmail({
  to:      'cliente@exemplo.com',
  subject: 'Seu pedido foi confirmado',
  html:    '<p>Obrigado pela compra!</p>',
})
```

## Testando em desenvolvimento

Use o Ethereal (inbox falso, sem envio real):

```ts
import { createTestTransporter } from './utils/email-service/emailService'

// Chamar antes de iniciar o servidor em dev
if (process.env.NODE_ENV === 'development') {
  await createTestTransporter()
}
```

O terminal exibirá as credenciais e você pode ver os emails em https://ethereal.email.

## Adicionando novos templates

```ts
// Em emailTemplates.ts, adicione ao objeto EmailTemplates:
orderConfirmation({ name, orderId, total }: OrderEmailData): string {
  return baseLayout(`...`, 'Pedido confirmado')
},

// Em emailService.ts, adicione ao EmailService:
async sendOrderConfirmation(to: string, data: OrderEmailData): Promise<void> {
  await sendEmail({
    to,
    subject: `Pedido #${data.orderId} confirmado`,
    html:    EmailTemplates.orderConfirmation(data),
  })
},
```
