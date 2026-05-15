import { Server as SocketServer } from 'socket.io'
import { randomUUID } from 'crypto'
import { AuthenticatedSocket, ClientToServerEvents, ServerToClientEvents } from '../types'

export function registerMessageHandlers(
  io: SocketServer<ClientToServerEvents, ServerToClientEvents>,
  socket: AuthenticatedSocket
) {
  // ─── Enviar mensagem para uma sala ───────────────────────────────────────

  socket.on('message:send', async ({ roomId, content }, ack) => {
    try {
      if (!content?.trim()) {
        ack({ ok: false, error: 'Mensagem vazia' })
        return
      }

      if (!socket.rooms.has(roomId)) {
        ack({ ok: false, error: 'Você não está nesta sala' })
        return
      }

      // Salve a mensagem no banco aqui:
      // const message = await MessageRepository.create({ roomId, senderId: socket.userId, content })

      const message = {
        id:        randomUUID(),
        roomId,
        senderId:  socket.userId,
        content:   content.trim(),
        createdAt: new Date().toISOString(),
      }

      // Emite para todos na sala (incluindo o remetente)
      io.to(roomId).emit('message:new', message)
      ack({ ok: true })
    } catch (err) {
      ack({ ok: false, error: 'Erro ao enviar mensagem' })
    }
  })

  // ─── Indicador de digitação ───────────────────────────────────────────────

  socket.on('typing:start', (roomId) => {
    socket.to(roomId).emit('user:joined', { userId: socket.userId, roomId })
  })

  socket.on('typing:stop', (roomId) => {
    socket.to(roomId).emit('user:left', { userId: socket.userId, roomId })
  })
}
