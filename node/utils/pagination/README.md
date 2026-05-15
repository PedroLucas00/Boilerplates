# utils/pagination

Paginação padronizada — extrai parâmetros da query string e monta o envelope de resposta.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `pagination.ts` | `parsePagination()` + `paginate()` + tipos |

## Dependências

Nenhuma.

## Como usar

```ts
import { parsePagination, paginate } from './utils/pagination/pagination'

router.get('/products', async (req, res) => {
  const p = parsePagination(req)  // extrai ?page e ?limit com defaults e validação

  const [data, total] = await Promise.all([
    prisma.product.findMany({ skip: p.skip, take: p.limit }),
    prisma.product.count(),
  ])

  res.json(paginate(data, total, p))
})
```

## Parâmetros de query

| Param | Padrão | Máximo | Descrição |
|---|---|---|---|
| `page` | `1` | — | Página atual |
| `limit` | `20` | `100` | Itens por página |

```
GET /products?page=3&limit=10
```

## Resposta gerada

```json
{
  "data": [...],
  "pagination": {
    "total": 84,
    "page": 3,
    "limit": 10,
    "totalPages": 9,
    "hasNext": true,
    "hasPrev": true
  }
}
```

## Customizar limites

```ts
// Máximo de 50 itens por página, padrão de 10
const p = parsePagination(req, 10, 50)
```
