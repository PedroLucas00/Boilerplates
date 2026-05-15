import { z } from 'zod'

// ─── Primitivos reutilizáveis ─────────────────────────────────────────────────

export const uuidSchema   = z.string().uuid('ID inválido')
export const emailSchema  = z.string().email('Email inválido').toLowerCase().trim()
export const passwordSchema = z
  .string()
  .min(8, 'Senha deve ter no mínimo 8 caracteres')
  .regex(/[A-Z]/, 'Senha deve conter ao menos uma letra maiúscula')
  .regex(/[0-9]/, 'Senha deve conter ao menos um número')

export const paginationSchema = z.object({
  page:  z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const idParamSchema = z.object({
  id: uuidSchema,
})

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const registerSchema = z.object({
  name:     z.string().min(2, 'Nome muito curto').max(100).trim(),
  email:    emailSchema,
  password: passwordSchema,
})

export const loginSchema = z.object({
  email:    emailSchema,
  password: z.string().min(1, 'Senha é obrigatória'),
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token é obrigatório'),
})

// ─── Tipos inferidos ──────────────────────────────────────────────────────────

export type RegisterInput     = z.infer<typeof registerSchema>
export type LoginInput        = z.infer<typeof loginSchema>
export type PaginationInput   = z.infer<typeof paginationSchema>
