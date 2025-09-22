export type User = {
  id: string
  name: string
  email: string
  avatar?: string
  status: 'online' | 'offline' | 'away'
  lastSeen?: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  access: string
  user: User
}
