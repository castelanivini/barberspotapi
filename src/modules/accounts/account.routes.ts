import type { FastifyInstance } from 'fastify'
import { requireSession, requireAdmin, checkPublicRegistration } from '../../plugins/authentication.ts'
import { register, registerProfessional } from './register.controller.ts'
import { getProfile, updateProfile, changePassword } from './profile.controller.ts'
import { listProfessionals, updateProfessional, setSchedule } from './professional.controller.ts'

export async function accountRoutes(app: FastifyInstance) {
  app.post('/register', { preHandler: checkPublicRegistration }, register)

  const authenticated = { preHandler: requireSession }
  app.get('/me', authenticated, getProfile)
  app.patch('/me', authenticated, updateProfile)
  app.patch('/me/password', authenticated, changePassword)

  // Identifica a conta antes de verificar se ela é administradora.
  const admin = { preHandler: [requireSession, requireAdmin] }
  app.post('/admin/professionals', admin, registerProfessional)
  app.get('/admin/professionals', admin, listProfessionals)
  app.put('/admin/professionals/:id/schedule', admin, setSchedule)
  app.patch('/admin/professionals/:id', admin, updateProfessional)
}
