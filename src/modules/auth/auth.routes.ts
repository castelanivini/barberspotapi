import type { FastifyInstance } from 'fastify'
import { login } from './login.controller.ts'
import { logout } from './logout.controller.ts'

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', login)
  app.post('/logout', logout)
}
