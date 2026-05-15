import { Request, Response, NextFunction } from 'express'

export type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>

// Repositório genérico — implemente para cada entidade
export interface Repository<T, CreateDTO, UpdateDTO> {
  findAll(params: { skip: number; take: number; where?: Record<string, unknown> }): Promise<T[]>
  count(where?: Record<string, unknown>): Promise<number>
  findById(id: string): Promise<T | null>
  create(data: CreateDTO): Promise<T>
  update(id: string, data: UpdateDTO): Promise<T>
  delete(id: string): Promise<void>
}
