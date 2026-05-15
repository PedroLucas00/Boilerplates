import { Request, Response, NextFunction } from 'express'
import { AsyncHandler } from './types'

// Elimina try/catch repetitivo em todas as rotas async
export const asyncHandler =
  (fn: AsyncHandler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
