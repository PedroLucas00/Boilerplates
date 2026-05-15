import winston from 'winston'

const { combine, timestamp, colorize, printf, json, errors } = winston.format

const isDev = process.env.NODE_ENV !== 'production'

// ─── Formato para desenvolvimento (legível no terminal) ───────────────────────

const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack, ...meta }) => {
    const extras = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : ''
    return `${timestamp} [${level}]: ${stack ?? message}${extras}`
  })
)

// ─── Formato para produção (JSON estruturado) ─────────────────────────────────

const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json()
)

// ─── Logger principal ─────────────────────────────────────────────────────────

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? (isDev ? 'debug' : 'info'),
  format: isDev ? devFormat : prodFormat,
  transports: [
    new winston.transports.Console(),

    // Em produção, adicione transports de arquivo ou serviço externo:
    // new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
})

// ─── Middleware de log de requisições HTTP ────────────────────────────────────

import { Request, Response, NextFunction } from 'express'

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now()

  res.on('finish', () => {
    const duration = Date.now() - start
    const level = res.statusCode >= 500 ? 'error'
                : res.statusCode >= 400 ? 'warn'
                : 'info'

    logger[level](`${req.method} ${req.path}`, {
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
    })
  })

  next()
}
