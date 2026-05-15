# realtime/websocket

Servidor **Socket.io** com autenticação JWT, salas e handlers organizados.

## Arquivos

| Arquivo | Descrição |
|---|---|
| `types.ts` | Eventos tipados: `ServerToClientEvents`, `ClientToServerEvents`, payloads |
| `socketServer.ts` | Setup do servidor, middleware de auth JWT, conexão inicial |
| `handlers/messageHandlers.ts` | Envio de mensagens e indicador de digitação |
| `handlers/roomHandlers.ts` | Entrar/sair de salas, notificar membros |

## Dependências

```bash
npm install socket.io
```

## Como usar

```ts
// server.ts
import http from 'http'
import app from './app'
import { createSocketServer } from './realtime/websocket/socketServer'

const httpServer = http.createServer(app)
createSocketServer(httpServer)

httpServer.listen(3000)
```

### Enviar evento do backend para um usuário específico

```ts
import { getIO } from './realtime/websocket/socketServer'

// Notificar usuário diretamente (sala pessoal criada automaticamente)
getIO().to(`user:${userId}`).emit('notification:push', {
  id:    randomUUID(),
  title: 'Novo pedido',
  body:  'Seu pedido #123 foi confirmado',
  type:  'success',
})

// Enviar para uma sala inteira
getIO().to(roomId).emit('message:new', message)
```

### Cliente (frontend)

```ts
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000', {
  auth: { token: accessToken },
})

socket.on('connect', () => console.log('Conectado'))
socket.on('connect_error', (err) => console.error(err.message))

// Entrar em uma sala
socket.emit('room:join', 'room-id-aqui', (res) => {
  if (res.ok) console.log('Entrou na sala')
})

// Enviar mensagem
socket.emit('message:send', { roomId: 'room-id', content: 'Olá!' }, (res) => {
  console.log(res)
})

// Receber mensagem
socket.on('message:new', (msg) => console.log(msg))
```

## Adicionar novos handlers

```ts
// handlers/notificationHandlers.ts
export function registerNotificationHandlers(io, socket) {
  socket.on('notification:mark-read', async (notifId, ack) => { ... })
}

// socketServer.ts
import { registerNotificationHandlers } from './handlers/notificationHandlers'
// dentro de io.on('connection'):
registerNotificationHandlers(io, s)
```
