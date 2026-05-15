# auth/jwt-auth

Autenticação stateless com **JWT** (access token + refresh token) para Express + TypeScript.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `types.ts` | Interfaces TypeScript (payload, token pair, request extendido) |
| `tokenService.ts` | Geração e verificação de access/refresh tokens |
| `authMiddleware.ts` | Middleware `authenticate` e guard `authorize` por role |
| `authRoutes.ts` | Rotas prontas: register, login, refresh, /me |
| `.env.example` | Variáveis necessárias |

## Dependências

```bash
npm install jsonwebtoken bcryptjs
npm install -D @types/jsonwebtoken @types/bcryptjs
```

## Variáveis de ambiente

```env
JWT_ACCESS_SECRET=    # string longa e aleatória
JWT_REFRESH_SECRET=   # string diferente da anterior
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
```

## Como usar

### 1. Registrar as rotas no app principal

```ts
import authRoutes from './auth/jwt-auth/authRoutes'
app.use('/auth', authRoutes)
```

### 2. Proteger rotas com o middleware

```ts
import { authenticate, authorize } from './auth/jwt-auth/authMiddleware'

// Qualquer usuário autenticado
router.get('/profile', authenticate, (req, res) => { ... })

// Apenas admins
router.delete('/users/:id', authenticate, authorize('admin'), (req, res) => { ... })
```

### 3. Conectar ao seu banco de dados

Os comentários em `authRoutes.ts` marcam onde plugar seu repositório/ORM.

## Fluxo

```
POST /auth/register  →  cria usuário  →  retorna { user, accessToken, refreshToken }
POST /auth/login     →  valida senha  →  retorna { user, accessToken, refreshToken }
POST /auth/refresh   →  valida refreshToken  →  retorna novo par de tokens
GET  /auth/me        →  [protegido]   →  retorna dados do usuário logado
```

## Segurança

- Access token expira em 15 minutos por padrão
- Refresh token expira em 7 dias
- Senhas com bcrypt, custo 12
- Nunca commite os secrets reais — use variáveis de ambiente
