import { Router, Request, Response } from 'express'
import crypto from 'crypto'
import { GoogleOAuth, GitHubOAuth } from './oauthService'
import { OAuthProvider } from './types'
import { generateTokens } from '../jwt-auth/tokenService'

const router  = Router()
const OAUTH_PROVIDERS = { google: GoogleOAuth, github: GitHubOAuth }

// ─── Estado temporário (use Redis em produção para múltiplas instâncias) ───────
const stateStore = new Map<string, number>()

function generateState(): string {
  const state = crypto.randomBytes(16).toString('hex')
  stateStore.set(state, Date.now() + 10 * 60 * 1000) // expira em 10 min
  return state
}

function validateState(state: string): boolean {
  const expiry = stateStore.get(state)
  if (!expiry || Date.now() > expiry) return false
  stateStore.delete(state)
  return true
}

// ─── GET /auth/:provider — redireciona para o provedor ───────────────────────

router.get('/:provider', (req: Request, res: Response) => {
  const provider = req.params.provider as OAuthProvider
  const service  = OAUTH_PROVIDERS[provider]

  if (!service) {
    res.status(400).json({ error: { message: 'Provedor inválido', code: 'INVALID_PROVIDER' } })
    return
  }

  const state   = generateState()
  const authUrl = service.getAuthUrl(state)
  res.redirect(authUrl)
})

// ─── GET /auth/:provider/callback — recebe o código e autentica ──────────────

router.get('/:provider/callback', async (req: Request, res: Response) => {
  const provider = req.params.provider as OAuthProvider
  const service  = OAUTH_PROVIDERS[provider]
  const { code, state, error } = req.query as Record<string, string>

  if (error) {
    res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_denied`)
    return
  }

  if (!service || !code || !state || !validateState(state)) {
    res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_invalid`)
    return
  }

  try {
    const profile = await service.getProfile(code)

    // ── Plugue seu repositório aqui ──────────────────────────────────────────
    // let user = await UserRepository.findByProviderOrEmail(profile.provider, profile.providerId, profile.email)
    //
    // if (!user) {
    //   user = await UserRepository.create({
    //     name:       profile.name,
    //     email:      profile.email,
    //     avatarUrl:  profile.avatarUrl,
    //     provider:   profile.provider,
    //     providerId: profile.providerId,
    //   })
    // }
    // ────────────────────────────────────────────────────────────────────────

    // Simulação — substitua pelo user real do banco
    const user = { id: 'uuid-aqui', email: profile.email, role: 'user' as const }

    const tokens = generateTokens({ userId: user.id, email: user.email, role: user.role })

    // Redirecionar o frontend com os tokens (adapte conforme sua estratégia)
    const redirect = new URL(`${process.env.FRONTEND_URL}/auth/callback`)
    redirect.searchParams.set('accessToken',  tokens.accessToken)
    redirect.searchParams.set('refreshToken', tokens.refreshToken)
    res.redirect(redirect.toString())
  } catch (err) {
    console.error('[OAuth Error]', err)
    res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`)
  }
})

export default router
