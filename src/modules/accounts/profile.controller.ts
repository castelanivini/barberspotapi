import type { FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import { HttpError } from '../../errors/http-error.ts'
import { accountService } from './account.service.ts'
import { sessionCookieOptions } from '../auth/session-cookie.ts'
import { changePasswordSchema, updateProfileSchema } from './profile.schema.ts'
import { sessionCookieName } from '../auth/session.service.ts'

export async function getProfile(req: FastifyRequest, reply: FastifyReply) {
  // requireSession já identificou a conta pelo cookie. O cliente não precisa enviar um ID.
  const account = await accountService.getProfile(req.account!.id)

  return reply.send({ status: 200, msg: 'Perfil consultado com sucesso.', account })
}

export async function updateProfile(req: FastifyRequest, reply: FastifyReply) {
  return saveProfile(req, reply, req.account!.id)
}

export async function saveProfile(req: FastifyRequest, reply: FastifyReply, id: number, role?: 'professional') {
  const result = updateProfileSchema.safeParse(req.body)
  if (!result.success) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Envie um ou mais campos válidos de nome, e-mail, idade ou foto.',
      z.flattenError(result.error).fieldErrors)
  }

  const account = await accountService.update(id, result.data, role)
  return reply.send({ status: 200, msg: 'Perfil atualizado com sucesso.', account })
}

export async function changePassword(req: FastifyRequest, reply: FastifyReply) {
  const result = changePasswordSchema.safeParse(req.body)
  if (!result.success) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Revise a senha atual e a nova senha.',
      z.flattenError(result.error).fieldErrors)
  }

  // Mesmo com uma sessão válida, exigimos a senha atual antes de gerar o novo hash.
  const id = req.account!.id
  const { currentPassword, newPassword } = result.data
  await accountService.changePassword(id, currentPassword, newPassword)

  // Só removemos o cookie depois que o banco confirmou a troca e a revogação das sessões.
  reply.clearCookie(sessionCookieName, sessionCookieOptions)
  return reply.send({ status: 200, msg: 'Senha alterada com sucesso. Faça login novamente.' })
}
