export type Role = 'administrator' | 'leader' | 'accountant' | 'member'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}
