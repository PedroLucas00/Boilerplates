import { Router, Request, Response } from 'express'
import { Repository } from './types'
import { asyncHandler } from './asyncHandler'
import { parsePagination, paginate } from '../../utils/pagination/pagination'
import { AppError } from '../error-handler/errorHandler'

// ─── Factory: gera um Router com CRUD completo para qualquer repositório ───────
//
// Uso:
//   import { createCrudRouter } from './api-core/crud-routes/crudRouter'
//   import { UserRepository } from './repositories/userRepository'
//
//   app.use('/users', createCrudRouter(UserRepository))
//
// ─────────────────────────────────────────────────────────────────────────────

export function createCrudRouter<T, CreateDTO, UpdateDTO>(
  repository: Repository<T, CreateDTO, UpdateDTO>,
  options: {
    defaultLimit?: number
    maxLimit?: number
  } = {}
): Router {
  const router = Router()
  const { defaultLimit = 20, maxLimit = 100 } = options

  // GET / — listar com paginação
  router.get(
    '/',
    asyncHandler(async (req: Request, res: Response) => {
      const p = parsePagination(req, defaultLimit, maxLimit)

      const [data, total] = await Promise.all([
        repository.findAll({ skip: p.skip, take: p.limit }),
        repository.count(),
      ])

      res.json(paginate(data, total, p))
    })
  )

  // GET /:id — buscar por ID
  router.get(
    '/:id',
    asyncHandler(async (req: Request, res: Response) => {
      const item = await repository.findById(req.params.id)

      if (!item) throw new AppError('Recurso não encontrado', 404, 'NOT_FOUND')

      res.json(item)
    })
  )

  // POST / — criar
  router.post(
    '/',
    asyncHandler(async (req: Request, res: Response) => {
      const item = await repository.create(req.body as CreateDTO)
      res.status(201).json(item)
    })
  )

  // PUT /:id — substituir
  router.put(
    '/:id',
    asyncHandler(async (req: Request, res: Response) => {
      const exists = await repository.findById(req.params.id)
      if (!exists) throw new AppError('Recurso não encontrado', 404, 'NOT_FOUND')

      const updated = await repository.update(req.params.id, req.body as UpdateDTO)
      res.json(updated)
    })
  )

  // PATCH /:id — atualização parcial
  router.patch(
    '/:id',
    asyncHandler(async (req: Request, res: Response) => {
      const exists = await repository.findById(req.params.id)
      if (!exists) throw new AppError('Recurso não encontrado', 404, 'NOT_FOUND')

      const updated = await repository.update(req.params.id, req.body as Partial<UpdateDTO>)
      res.json(updated)
    })
  )

  // DELETE /:id — remover
  router.delete(
    '/:id',
    asyncHandler(async (req: Request, res: Response) => {
      const exists = await repository.findById(req.params.id)
      if (!exists) throw new AppError('Recurso não encontrado', 404, 'NOT_FOUND')

      await repository.delete(req.params.id)
      res.status(204).send()
    })
  )

  return router
}
