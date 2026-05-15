import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { generateTokens, verifyRefreshToken } from './tokenService'
import { authenticate, AuthRequest } from './authMiddleware'

// ─── Substitua por seu repositório/ORM real ───────────────────────────────────
// import { UserRepository } from '../database/userRepository'
// ─────────────────────────────────────────────────────────────────────────────

const router = Router()

// POST /auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body

    // Exemplo de uso: const exists = await UserRepository.findByEmail(email)
    // if (exists) return res.status(409).json({ message: 'Email já cadastrado' })

    const hashedPassword = await bcrypt.hash(password, 12)

    // Exemplo de uso: const user = await UserRepository.create({ name, email, password: hashedPassword })
    const user = { id: 'uuid-aqui', email, name, role: 'user' as const }

    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    res.status(201).json({ user: { id: user.id, name, email }, ...tokens })
  } catch (err) {
    res.status(500).json({ message: 'Erro interno' })
  }
})

// POST /auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    // Exemplo de uso: const user = await UserRepository.findByEmail(email)
    // if (!user) return res.status(401).json({ message: 'Credenciais inválidas' })

    // const valid = await bcrypt.compare(password, user.password)
    // if (!valid) return res.status(401).json({ message: 'Credenciais inválidas' })

    const user = { id: 'uuid-aqui', email, name: 'Nome', role: 'user' as const }

    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    res.json({ user: { id: user.id, name: user.name, email }, ...tokens })
  } catch (err) {
    res.status(500).json({ message: 'Erro interno' })
  }
})

// POST /auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body

    if (!refreshToken) {
      res.status(400).json({ message: 'Refresh token não fornecido' })
      return
    }

    const { userId } = verifyRefreshToken(refreshToken)

    // Exemplo de uso: const user = await UserRepository.findById(userId)
    // if (!user) return res.status(401).json({ message: 'Usuário não encontrado' })

    const user = { id: userId, email: 'email@example.com', role: 'user' as const }

    const tokens = generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    res.json(tokens)
  } catch {
    res.status(401).json({ message: 'Refresh token inválido ou expirado' })
  }
})

// GET /auth/me  (rota protegida de exemplo)
router.get('/me', authenticate, (req: AuthRequest, res: Response) => {
  res.json({ user: req.user })
})

export default router
