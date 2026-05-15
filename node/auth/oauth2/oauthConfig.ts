export const oauthConfig = {
  google: {
    clientId:     process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    redirectUri:  process.env.GOOGLE_REDIRECT_URI!,
    scope:        ['openid', 'email', 'profile'],
    authUrl:      'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl:     'https://oauth2.googleapis.com/token',
    userInfoUrl:  'https://www.googleapis.com/oauth2/v3/userinfo',
  },
  github: {
    clientId:     process.env.GITHUB_CLIENT_ID!,
    clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    redirectUri:  process.env.GITHUB_REDIRECT_URI!,
    scope:        ['user:email', 'read:user'],
    authUrl:      'https://github.com/login/oauth/authorize',
    tokenUrl:     'https://github.com/login/oauth/access_token',
    userInfoUrl:  'https://api.github.com/user',
    userEmailUrl: 'https://api.github.com/user/emails',
  },
}
