import type { FastifyRequest, FastifyReply } from 'fastify'
import { HttpError } from '../../errors/http-error.ts'
import { accountService } from './account.service.ts'
import { accountIdSchema, scheduleSchema } from './profile.schema.ts'
import { saveProfile } from './profile.controller.ts'

export async function listProfessionals() {
  return accountService.listProfessionals()
}

export async function updateProfessional(req: FastifyRequest, reply: FastifyReply) {
  const id = accountIdSchema.safeParse((req.params as { id: string }).id)
  if (!id.success) throw new HttpError(400, 'VALIDATION_ERROR', 'Profissional inválido.')
  return saveProfile(req, reply, id.data, 'professional')
}

export async function setSchedule(req: FastifyRequest) {
  const id = accountIdSchema.safeParse((req.params as { id: string }).id)
  const hours = scheduleSchema.safeParse(req.body)
  if (!id.success || !hours.success) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Confira os dias e os horários de atendimento.')
  }
  return accountService.setSchedule(id.data, hours.data)
}
