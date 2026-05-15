import { Request, Response, NextFunction } from 'express'
import { ZodSchema, ZodError } from 'zod'

type Target = 'body' | 'query' | 'params'

// ─── Factory de middleware de validação ───────────────────────────────────────

export function validate(schema: ZodSchema, target: Target = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target])

    if (!result.success) {
      const formatted = formatZodError(result.error)
      res.status(400).json({
        error: {
          message: 'Dados inválidos',
          code: 'VALIDATION_ERROR',
          details: formatted,
        },
      })
      return
    }

    // Substitui os dados originais pelos dados parseados (inclui defaults e coerção)
    req[target] = result.data
    next()
  }
}

// ─── Formata erros do Zod em formato amigável ─────────────────────────────────

function formatZodError(error: ZodError) {
  return error.errors.map((e) => ({
    field:   e.path.join('.'),
    message: e.message,
  }))
}

// ─── Exemplo de uso nas rotas ─────────────────────────────────────────────────
//
// import { validate } from './api-core/validation/validateMiddleware'
// import { registerSchema, idParamSchema, paginationSchema } from './api-core/validation/schemas'
//
// router.post('/register', validate(registerSchema), authController.register)
// router.get('/users',     validate(paginationSchema, 'query'), userController.list)
// router.get('/users/:id', validate(idParamSchema, 'params'),   userController.findById)
