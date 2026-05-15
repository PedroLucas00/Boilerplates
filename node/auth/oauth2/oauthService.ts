import { oauthConfig } from './oauthConfig'
import { OAuthProfile } from './types'

// ─── Helpers internos ─────────────────────────────────────────────────────────

function buildUrl(base: string, params: Record<string, string>): string {
  const url = new URL(base)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  return url.toString()
}

async function exchangeCode(
  tokenUrl: string,
  params: Record<string, string>,
  headers: Record<string, string> = {}
): Promise<string> {
  const res = await fetch(tokenUrl, {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json', ...headers },
    body:    new URLSearchParams(params),
  })
  const data = await res.json()
  if (!data.access_token) throw new Error('Falha ao obter access_token do provedor')
  return data.access_token
}

// ─── Google ───────────────────────────────────────────────────────────────────

export const GoogleOAuth = {
  getAuthUrl(state: string): string {
    const { authUrl, clientId, redirectUri, scope } = oauthConfig.google
    return buildUrl(authUrl, {
      client_id:     clientId,
      redirect_uri:  redirectUri,
      response_type: 'code',
      scope:         scope.join(' '),
      access_type:   'offline',
      state,
    })
  },

  async getProfile(code: string): Promise<OAuthProfile> {
    const { clientId, clientSecret, redirectUri, tokenUrl, userInfoUrl } = oauthConfig.google

    const accessToken = await exchangeCode(tokenUrl, {
      code,
      client_id:     clientId,
      client_secret: clientSecret,
      redirect_uri:  redirectUri,
      grant_type:    'authorization_code',
    })

    const res  = await fetch(userInfoUrl, { headers: { Authorization: `Bearer ${accessToken}` } })
    const user = await res.json()

    return {
      provider:   'google',
      providerId: user.sub,
      email:      user.email,
      name:       user.name,
      avatarUrl:  user.picture,
    }
  },
}

// ─── GitHub ───────────────────────────────────────────────────────────────────

export const GitHubOAuth = {
  getAuthUrl(state: string): string {
    const { authUrl, clientId, redirectUri, scope } = oauthConfig.github
    return buildUrl(authUrl, {
      client_id:    clientId,
      redirect_uri: redirectUri,
      scope:        scope.join(' '),
      state,
    })
  },

  async getProfile(code: string): Promise<OAuthProfile> {
    const { clientId, clientSecret, redirectUri, tokenUrl, userInfoUrl, userEmailUrl } = oauthConfig.github

    const accessToken = await exchangeCode(
      tokenUrl,
      { code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri },
      { Accept: 'application/json' }
    )

    const headers = { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' }

    const [userRes, emailsRes] = await Promise.all([
      fetch(userInfoUrl,   { headers }),
      fetch(userEmailUrl!, { headers }),
    ])

    const user   = await userRes.json()
    const emails = await emailsRes.json() as Array<{ email: string; primary: boolean; verified: boolean }>
    const primaryEmail = emails.find(e => e.primary && e.verified)?.email ?? user.email

    return {
      provider:   'github',
      providerId: String(user.id),
      email:      primaryEmail,
      name:       user.name ?? user.login,
      avatarUrl:  user.avatar_url,
    }
  },
}
