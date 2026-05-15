# api-core/crud-routes

Factory que gera um **Express Router com CRUD completo** para qualquer repositório.
Integra com paginação e error-handler automaticamente.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `types.ts` | Interface `Repository<T, CreateDTO, UpdateDTO>` + `AsyncHandler` |
| `asyncHandler.ts` | Wrapper que elimina try/catch repetitivo nas rotas |
| `crudRouter.ts` | Factory `createCrudRouter()` |
| `example.userRepository.ts` | Exemplo de implementação com Prisma |

## Dependências

Nenhuma adicional. Usa `pagination` e `error-handler` deste repositório.

## Como usar

### 1. Implementar a interface Repository para sua entidade

```ts
// repositories/productRepository.ts
import { Repository } from './api-core/crud-routes/types'
import { prisma } from './database/prisma-postgresql/prismaClient'

export const ProductRepository: Repository<Product, CreateProductDTO, UpdateProductDTO> = {
  findAll: ({ skip, take }) => prisma.product.findMany({ skip, take }),
  count:   ()               => prisma.product.count(),
  findById:(id)             => prisma.product.findUnique({ where: { id } }),
  create:  (data)           => prisma.product.create({ data }),
  update:  (id, data)       => prisma.product.update({ where: { id }, data }),
  delete:  (id)             => prisma.product.delete({ where: { id } }).then(() => {}),
}
```

### 2. Registrar no app

```ts
import { createCrudRouter } from './api-core/crud-routes/crudRouter'
import { ProductRepository } from './repositories/productRepository'
import { authenticate, authorize } from './auth/jwt-auth/authMiddleware'

// CRUD público
app.use('/products', createCrudRouter(ProductRepository))

// CRUD protegido — adicione middlewares antes da factory
const adminOnly = [authenticate, authorize('admin')]
app.use('/admin/products', ...adminOnly, createCrudRouter(ProductRepository))
```

## Rotas geradas

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/` | Lista com paginação (`?page=1&limit=20`) |
| `GET` | `/:id` | Busca por ID |
| `POST` | `/` | Cria novo registro |
| `PUT` | `/:id` | Substitui registro completo |
| `PATCH` | `/:id` | Atualização parcial |
| `DELETE` | `/:id` | Remove registro |

## Resposta de listagem

```json
{
  "data": [...],
  "pagination": {
    "total": 84,
    "page": 2,
    "limit": 20,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": true
  }
}
```
