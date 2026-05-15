# auth/oauth2

Autenticação OAuth2 com **Google** e **GitHub** — sem Passport.js, usando `fetch` nativo.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `types.ts` | Tipos: `OAuthProvider`, `OAuthProfile`, `OAuthTokens` |
| `oauthConfig.ts` | URLs e credenciais dos provedores via env |
| `oauthService.ts` | `GoogleOAuth` e `GitHubOAuth` — `getAuthUrl()` e `getProfile()` |
| `oauthRoutes.ts` | Rotas: redirecionamento e callback com CSRF state |
| `.env.example` | Variáveis necessárias |

## Dependências

Nenhuma além do Express. Usa `fetch` nativo (Node.js 18+).

## Variáveis de ambiente

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_REDIRECT_URI=http://localhost:3000/auth/github/callback

FRONTEND_URL=http://localhost:5173
```

## Como criar as credenciais

**Google:** https://console.cloud.google.com → APIs & Services → Credentials → OAuth 2.0 Client ID

**GitHub:** https://github.com/settings/developers → OAuth Apps → New OAuth App

## Como usar

```ts
import oauthRoutes from './auth/oauth2/oauthRoutes'

app.use('/auth', oauthRoutes)
```

## Fluxo

```
Frontend → GET /auth/google              → redireciona para Google
Google   → GET /auth/google/callback     → troca código por perfil
Backend  → busca/cria user no banco      → gera JWT
Backend  → redireciona frontend          → /auth/callback?accessToken=...
```

## Segurança

- CSRF protegido via parâmetro `state` (token aleatório de 16 bytes)
- State expira em 10 minutos e é descartado após uso
- Em produção com múltiplas instâncias, substitua o `stateStore` (Map em memória) por Redis
- Email do GitHub sempre verificado (filtra `primary && verified`)
