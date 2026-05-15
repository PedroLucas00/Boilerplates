import { Socket } from 'socket.io'

export interface AuthenticatedSocket extends Socket {
  userId: string
  email:  string
  role:   string
}

// ─── Eventos — defina todos aqui para ter tipagem centralizada ────────────────

export interface ServerToClientEvents {
  'message:new':        (payload: MessagePayload) => void
  'user:joined':        (payload: { userId: string; roomId: string }) => void
  'user:left':          (payload: { userId: string; roomId: string }) => void
  'notification:push':  (payload: NotificationPayload) => void
  'error':              (payload: { message: string; code: string }) => void
}

export interface ClientToServerEvents {
  'message:send':  (payload: SendMessagePayload, ack: (res: AckResponse) => void) => void
  'room:join':     (roomId: string, ack: (res: AckResponse) => void) => void
  'room:leave':    (roomId: string) => void
  'typing:start':  (roomId: string) => void
  'typing:stop':   (roomId: string) => void
}

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface MessagePayload {
  id:        string
  roomId:    string
  senderId:  string
  content:   string
  createdAt: string
}

export interface SendMessagePayload {
  roomId:  string
  content: string
}

export interface NotificationPayload {
  id:      string
  title:   string
  body:    string
  type:    'info' | 'success' | 'warning' | 'error'
  data?:   Record<string, unknown>
}

export interface AckResponse {
  ok:      boolean
  error?:  string
}
