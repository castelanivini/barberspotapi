import type { FastifyRequest, FastifyReply } from 'fastify'
import { HttpError } from '../../errors/http-error.ts'
import { bookingSchema, slotsSchema } from './booking.schema.ts'
import { bookingService } from './booking.service.ts'

export const bookingController = {
  async listProfessionals() {
    return bookingService.listProfessionals()
  },

  async listSlots(req: FastifyRequest) {
    const query = slotsSchema.safeParse(req.query)
    if (!query.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Informe profissional e data.')
    return bookingService.listSlots(query.data)
  },

  async create(req: FastifyRequest, reply: FastifyReply) {
    const input = bookingSchema.safeParse(req.body)
    if (!input.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Informe profissional, data e horário.')
    const booking = await bookingService.create(req.account!.id, input.data)
    return reply.code(201).send(booking)
  },

  async listMine(req: FastifyRequest) {
    return bookingService.listMine(req.account!.id)
  },

  async listAll() {
    return bookingService.listAll()
  },
}
