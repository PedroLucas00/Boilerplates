# api-core/validation

Validação de input com **Zod** — schemas reutilizáveis e middleware para Express.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `schemas.ts` | Schemas prontos: auth, paginação, UUID, email, senha |
| `validateMiddleware.ts` | Middleware `validate()` para body, query e params |

## Dependências

```bash
npm install zod
```

## Como usar

### Validar body, query ou params

```ts
import { validate } from './api-core/validation/validateMiddleware'
import { registerSchema, paginationSchema, idParamSchema } from './api-core/validation/schemas'

router.post('/register', validate(registerSchema),              controller.register)
router.get('/users',     validate(paginationSchema, 'query'),   controller.list)
router.get('/users/:id', validate(idParamSchema, 'params'),     controller.findById)
```

### Criar schemas para sua entidade

```ts
import { z } from 'zod'
import { uuidSchema } from './api-core/validation/schemas'

export const createProductSchema = z.object({
  name:        z.string().min(2).max(200).trim(),
  price:       z.number().positive('Preço deve ser positivo'),
  stock:       z.number().int().min(0).default(0),
  categoryId:  uuidSchema,
})

export const updateProductSchema = createProductSchema.partial()

export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
```

### Usar os tipos inferidos nos controllers

```ts
import { Request, Response } from 'express'
import { CreateProductInput } from './schemas/productSchema'

async function create(req: Request<{}, {}, CreateProductInput>, res: Response) {
  // req.body já está validado e tipado
  const { name, price, stock, categoryId } = req.body
}
```

## Formato da resposta de erro

```json
{
  "error": {
    "message": "Dados inválidos",
    "code": "VALIDATION_ERROR",
    "details": [
      { "field": "email", "message": "Email inválido" },
      { "field": "password", "message": "Senha deve ter no mínimo 8 caracteres" }
    ]
  }
}
```
