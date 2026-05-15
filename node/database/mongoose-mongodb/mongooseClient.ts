import mongoose from 'mongoose'
import { logger } from '../../utils/logger/logger'

let isConnected = false

export async function connectMongoDB(): Promise<void> {
  if (isConnected) return

  const uri = process.env.MONGODB_URI!

  mongoose.set('strictQuery', true)

  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB_NAME,
  })

  isConnected = true
  logger.info('MongoDB conectado')

  mongoose.connection.on('error', (err) => {
    logger.error('Erro na conexão MongoDB', { error: err.message })
  })

  mongoose.connection.on('disconnected', () => {
    isConnected = false
    logger.warn('MongoDB desconectado')
  })
}

export async function disconnectMongoDB(): Promise<void> {
  await mongoose.disconnect()
  isConnected = false
}
