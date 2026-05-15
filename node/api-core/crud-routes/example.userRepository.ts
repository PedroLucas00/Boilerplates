// Exemplo de implementação da interface Repository usando Prisma
// Copie este arquivo, renomeie e adapte para cada entidade do seu projeto

import { prisma } from '../../database/prisma-postgresql/prismaClient'
import { Repository } from '../crud-routes/types'

// ─── DTOs ─────────────────────────────────────────────────────────────────────

export interface CreateUserDTO {
  name: string
  email: string
  password: string
}

export interface UpdateUserDTO {
  name?: string
  email?: string
}

// ─── Tipo de retorno (sem campos sensíveis) ───────────────────────────────────

type SafeUser = {
  id: string
  name: string
  email: string
  role: string
  createdAt: Date
}

const SELECT_SAFE = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} as const

// ─── Implementação ────────────────────────────────────────────────────────────

export const UserRepository: Repository<SafeUser, CreateUserDTO, UpdateUserDTO> = {
  async findAll({ skip, take, where }) {
    return prisma.user.findMany({ skip, take, where, select: SELECT_SAFE })
  },

  async count(where) {
    return prisma.user.count({ where })
  },

  async findById(id) {
    return prisma.user.findUnique({ where: { id }, select: SELECT_SAFE })
  },

  async create(data) {
    return prisma.user.create({ data, select: SELECT_SAFE })
  },

  async update(id, data) {
    return prisma.user.update({ where: { id }, data, select: SELECT_SAFE })
  },

  async delete(id) {
    await prisma.user.delete({ where: { id } })
  },
}
