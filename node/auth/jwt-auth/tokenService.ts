import jwt from 'jsonwebtoken'
import { JwtPayload, TokenPair } from './types'

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET!
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!
const ACCESS_EXPIRY  = process.env.JWT_ACCESS_EXPIRY  ?? '15m'
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY ?? '7d'

export function generateTokens(payload: JwtPayload): TokenPair {
  const accessToken = jwt.sign(payload, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRY,
  })

  const refreshToken = jwt.sign({ userId: payload.userId }, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRY,
  })

  return { accessToken, refreshToken }
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, ACCESS_SECRET) as JwtPayload
}

export function verifyRefreshToken(token: string): Pick<JwtPayload, 'userId'> {
  return jwt.verify(token, REFRESH_SECRET) as Pick<JwtPayload, 'userId'>
}
