// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface EmailOptions {
  to:      string | string[]
  subject: string
  html:    string
  text?:   string
}

export interface WelcomeEmailData {
  name:      string
  loginUrl:  string
}

export interface PasswordResetEmailData {
  name:     string
  resetUrl: string
  expiresIn: string
}

// ─── Templates HTML ───────────────────────────────────────────────────────────

const baseLayout = (content: string, title: string) => `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; background:#f4f4f4; margin:0; padding:20px; }
    .container { max-width:600px; margin:0 auto; background:#fff; border-radius:8px; overflow:hidden; }
    .header { background:#1a1a2e; padding:24px; text-align:center; }
    .header h1 { color:#fff; margin:0; font-size:22px; }
    .body { padding:32px; color:#333; line-height:1.6; }
    .button { display:inline-block; background:#4f46e5; color:#fff; padding:12px 28px;
              border-radius:6px; text-decoration:none; font-weight:bold; margin:20px 0; }
    .footer { background:#f4f4f4; padding:16px; text-align:center; font-size:12px; color:#999; }
  </style>
</head>
<body>
  <div class="container">
    ${content}
    <div class="footer">Você está recebendo este email pois realizou uma ação em nossa plataforma.</div>
  </div>
</body>
</html>`

export const EmailTemplates = {
  welcome({ name, loginUrl }: WelcomeEmailData): string {
    return baseLayout(`
      <div class="header"><h1>Bem-vindo! 🎉</h1></div>
      <div class="body">
        <p>Olá, <strong>${name}</strong>!</p>
        <p>Sua conta foi criada com sucesso. Estamos felizes em ter você por aqui.</p>
        <p style="text-align:center">
          <a href="${loginUrl}" class="button">Acessar minha conta</a>
        </p>
        <p>Se você não criou esta conta, ignore este email.</p>
      </div>`, 'Bem-vindo!')
  },

  passwordReset({ name, resetUrl, expiresIn }: PasswordResetEmailData): string {
    return baseLayout(`
      <div class="header"><h1>Redefinir senha 🔒</h1></div>
      <div class="body">
        <p>Olá, <strong>${name}</strong>!</p>
        <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>
        <p style="text-align:center">
          <a href="${resetUrl}" class="button">Redefinir senha</a>
        </p>
        <p>Este link expira em <strong>${expiresIn}</strong>.</p>
        <p>Se você não solicitou isso, ignore este email — sua senha permanece a mesma.</p>
      </div>`, 'Redefinição de senha')
  },
}
