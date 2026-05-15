import { DataSource } from 'typeorm'
import { User } from './entities/User'

export const AppDataSource = new DataSource({
  type:        'postgres',
  url:         process.env.DATABASE_URL,
  synchronize: process.env.NODE_ENV === 'development', // nunca true em produção
  logging:     process.env.NODE_ENV === 'development',
  entities:    [User],
  migrations:  ['src/database/typeorm-postgresql/migrations/*.ts'],
  subscribers: [],
})

export async function initializeDatabase(): Promise<void> {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize()
  }
}
