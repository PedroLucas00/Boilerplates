# api-core/error-handler

Middleware de tratamento de erros **padronizado** para Express + TypeScript.

Trata erros da aplicação, Zod e Prisma com respostas consistentes.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `errorHandler.ts` | Classe `AppError`, erros pré-definidos e middlewares globais |

## Dependências

Nenhuma adicional (usa apenas o Express).

## Como usar

### 1. Registrar no app (sempre por último)

```ts
import { errorHandler, notFoundHandler } from './api-core/error-handler/errorHandler'

// ... suas rotas aqui ...

app.use(notFoundHandler)   // captura rotas inexistentes
app.use(errorHandler)      // deve ser o último middleware
```

### 2. Lançar erros nas rotas/serviços

```ts
import { AppError, Errors } from './api-core/error-handler/errorHandler'

// Erro customizado direto
throw new AppError('Email já cadastrado', 409, 'CONFLICT')

// Usando os helpers pré-definidos
throw Errors.notFound('Usuário')
throw Errors.unauthorized()
throw Errors.forbidden()
throw Errors.badRequest('Campo email é obrigatório')
throw Errors.conflict('Email já cadastrado')
```

### 3. Usar com async (wrapper opcional)

```ts
import { Request, Response, NextFunction } from 'express'

// Helper para não precisar de try/catch em toda rota
export const asyncHandler = (fn: Function) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next)

// Uso:
router.get('/users', asyncHandler(async (req, res) => {
  const users = await UserService.findAll()
  res.json(users)
}))
```

## Formato da resposta de erro

```json
{
  "error": {
    "message": "Usuário não encontrado",
    "code": "NOT_FOUND"
  }
}
```

Em desenvolvimento (`NODE_ENV=development`), inclui o stack trace.

## Erros tratados automaticamente

| Origem | Código HTTP | Código de erro |
|---|---|---|
| `AppError` | definido na classe | definido na classe |
| Zod (validação) | 400 | `VALIDATION_ERROR` |
| Prisma P2002 (unique) | 409 | `CONFLICT` |
| Prisma P2025 (not found) | 404 | `NOT_FOUND` |
| Qualquer outro | 500 | `INTERNAL_ERROR` |
