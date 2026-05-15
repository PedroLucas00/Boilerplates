import { Request, Response, NextFunction } from 'express'

// ─── Classe de erro customizado ───────────────────────────────────────────────

export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly statusCode: number = 500,
    public readonly code?: string
  ) {
    super(message)
    this.name = 'AppError'
    Error.captureStackTrace(this, this.constructor)
  }
}

// ─── Erros pré-definidos comuns ───────────────────────────────────────────────

export const Errors = {
  notFound:      (resource = 'Recurso') => new AppError(`${resource} não encontrado`, 404, 'NOT_FOUND'),
  unauthorized:  ()                     => new AppError('Não autorizado', 401, 'UNAUTHORIZED'),
  forbidden:     ()                     => new AppError('Acesso negado', 403, 'FORBIDDEN'),
  badRequest:    (msg: string)          => new AppError(msg, 400, 'BAD_REQUEST'),
  conflict:      (msg: string)          => new AppError(msg, 409, 'CONFLICT'),
  internal:      ()                     => new AppError('Erro interno do servidor', 500, 'INTERNAL_ERROR'),
}

// ─── Tipo de resposta de erro ─────────────────────────────────────────────────

interface ErrorResponse {
  error: {
    message: string
    code?: string
    details?: unknown
    stack?: string
  }
}

// ─── Middleware de erro global ────────────────────────────────────────────────

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isDev = process.env.NODE_ENV === 'development'

  if (err instanceof AppError) {
    const body: ErrorResponse = {
      error: {
        message: err.message,
        code: err.code,
        ...(isDev && { stack: err.stack }),
      },
    }
    res.status(err.statusCode).json(body)
    return
  }

  // Erro de validação do Zod
  if (err.name === 'ZodError') {
    res.status(400).json({
      error: {
        message: 'Dados inválidos',
        code: 'VALIDATION_ERROR',
        details: (err as any).errors,
      },
    })
    return
  }

  // Erro do Prisma — violação de unique
  if ((err as any).code === 'P2002') {
    res.status(409).json({
      error: {
        message: 'Registro já existe',
        code: 'CONFLICT',
      },
    })
    return
  }

  // Erro do Prisma — not found
  if ((err as any).code === 'P2025') {
    res.status(404).json({
      error: {
        message: 'Recurso não encontrado',
        code: 'NOT_FOUND',
      },
    })
    return
  }

  // Erro genérico
  console.error('[Unhandled Error]', err)

  res.status(500).json({
    error: {
      message: isDev ? err.message : 'Erro interno do servidor',
      code: 'INTERNAL_ERROR',
      ...(isDev && { stack: err.stack }),
    },
  })
}

// ─── Handler para rotas não encontradas ──────────────────────────────────────

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: {
      message: `Rota ${req.method} ${req.path} não encontrada`,
      code: 'ROUTE_NOT_FOUND',
    },
  })
}
