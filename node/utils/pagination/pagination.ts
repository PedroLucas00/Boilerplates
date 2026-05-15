import { Request } from 'express'

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface PaginationParams {
  page: number
  limit: number
  skip: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// ─── Extrai e valida params da query string ───────────────────────────────────

export function parsePagination(
  req: Request,
  defaultLimit = 20,
  maxLimit = 100
): PaginationParams {
  const page  = Math.max(1, parseInt(req.query.page  as string) || 1)
  const limit = Math.min(maxLimit, Math.max(1, parseInt(req.query.limit as string) || defaultLimit))
  const skip  = (page - 1) * limit

  return { page, limit, skip }
}

// ─── Monta o envelope de resposta paginada ────────────────────────────────────

export function paginate<T>(
  data: T[],
  total: number,
  { page, limit }: PaginationParams
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / limit)

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  }
}

// ─── Exemplo de uso com Prisma ────────────────────────────────────────────────
//
// import { parsePagination, paginate } from './utils/pagination/pagination'
//
// router.get('/users', async (req, res) => {
//   const p = parsePagination(req)
//
//   const [data, total] = await Promise.all([
//     prisma.user.findMany({ skip: p.skip, take: p.limit }),
//     prisma.user.count(),
//   ])
//
//   res.json(paginate(data, total, p))
// })
