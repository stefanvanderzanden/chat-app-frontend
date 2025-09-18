export type User = {
  id: number
  email: string
}

export type AuthTokens = {
  access: string
  refresh: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  access: string
  user: User
}
