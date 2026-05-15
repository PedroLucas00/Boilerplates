export type OAuthProvider = 'google' | 'github'

export interface OAuthProfile {
  provider:    OAuthProvider
  providerId:  string
  email:       string
  name:        string
  avatarUrl?:  string
}

export interface OAuthTokens {
  accessToken:  string
  refreshToken: string
}
