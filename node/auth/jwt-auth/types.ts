export interface JwtPayload {
  userId: string
  email: string
  role: 'user' | 'admin'
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface AuthRequest extends Request {
  user?: JwtPayload
}
