import { Server as HttpServer } from 'http'
import { Server as SocketServer } from 'socket.io'
import { verifyAccessToken } from '../../auth/jwt-auth/tokenService'
import {
  AuthenticatedSocket,
  ServerToClientEvents,
  ClientToServerEvents,
} from './types'
import { registerMessageHandlers } from './handlers/messageHandlers'
import { registerRoomHandlers } from './handlers/roomHandlers'

let io: SocketServer<ClientToServerEvents, ServerToClientEvents> | null = null

export function createSocketServer(httpServer: HttpServer) {
  io = new SocketServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin:      process.env.FRONTEND_URL ?? '*',
      credentials: true,
    },
    pingTimeout:  20000,
    pingInterval: 25000,
  })

  // ─── Middleware de autenticação ───────────────────────────────────────────

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined

    if (!token) return next(new Error('Token não fornecido'))

    try {
      const payload = verifyAccessToken(token)
      const s       = socket as AuthenticatedSocket
      s.userId = payload.userId
      s.email  = payload.email
      s.role   = payload.role
      next()
    } catch {
      next(new Error('Token inválido'))
    }
  })

  // ─── Conexão ──────────────────────────────────────────────────────────────

  io.on('connection', (socket) => {
    const s = socket as AuthenticatedSocket
    console.log(`[WS] Conectado: ${s.userId}`)

    // Entrar automaticamente na sala pessoal (para notificações diretas)
    socket.join(`user:${s.userId}`)

    registerMessageHandlers(io!, s)
    registerRoomHandlers(io!, s)

    socket.on('disconnect', (reason) => {
      console.log(`[WS] Desconectado: ${s.userId} — ${reason}`)
    })
  })

  return io
}

// Exporta instância para uso em outros módulos (ex: enviar eventos do backend)
export function getIO() {
  if (!io) throw new Error('Socket.io não inicializado. Chame createSocketServer() primeiro.')
  return io
}
