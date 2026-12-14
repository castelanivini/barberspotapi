import type { FastifyInstance } from 'fastify'
import { requireSession, requireClient, requireScheduleAccess } from '../../plugins/authentication.ts'
import { bookingController } from './booking.controller.ts'

export async function bookingRoutes(app: FastifyInstance) {
  const authenticated = { preHandler: requireSession }
  const client = { preHandler: [requireSession, requireClient] }
  const staff = { preHandler: [requireSession, requireScheduleAccess] }

  app.get('/professionals', authenticated, bookingController.listProfessionals)
  app.get('/slots', authenticated, bookingController.listSlots)
  app.post('/bookings', client, bookingController.create)
  app.get('/me/bookings', authenticated, bookingController.listMine)
  app.get('/staff/bookings', staff, bookingController.listAll)
}
