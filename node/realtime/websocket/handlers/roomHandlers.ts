import { Server as SocketServer } from 'socket.io'
import { AuthenticatedSocket, ClientToServerEvents, ServerToClientEvents } from '../types'

export function registerRoomHandlers(
  io: SocketServer<ClientToServerEvents, ServerToClientEvents>,
  socket: AuthenticatedSocket
) {
  // ─── Entrar em uma sala ───────────────────────────────────────────────────

  socket.on('room:join', async (roomId, ack) => {
    try {
      // Verifique se o usuário tem permissão para entrar na sala:
      // const member = await RoomRepository.isMember(roomId, socket.userId)
      // if (!member) return ack({ ok: false, error: 'Acesso negado' })

      await socket.join(roomId)
      socket.to(roomId).emit('user:joined', { userId: socket.userId, roomId })
      ack({ ok: true })
    } catch {
      ack({ ok: false, error: 'Erro ao entrar na sala' })
    }
  })

  // ─── Sair de uma sala ─────────────────────────────────────────────────────

  socket.on('room:leave', (roomId) => {
    socket.leave(roomId)
    socket.to(roomId).emit('user:left', { userId: socket.userId, roomId })
  })

  // ─── Sair de todas as salas ao desconectar ────────────────────────────────

  socket.on('disconnect', () => {
    socket.rooms.forEach((roomId) => {
      if (roomId !== socket.id && roomId !== `user:${socket.userId}`) {
        socket.to(roomId).emit('user:left', { userId: socket.userId, roomId })
      }
    })
  })
}
