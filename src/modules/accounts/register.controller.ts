import type { FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import type { Role } from '../../generated/prisma/enums.ts'
import { HttpError } from '../../errors/http-error.ts'
import { accountService } from './account.service.ts'
import { registerSchema } from './register.schema.ts'

async function registerAccount(req: FastifyRequest, reply: FastifyReply, role: Role)  {
  const result = registerSchema.safeParse(req.body)

  if (!result.success) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Revise os dados do cadastro.', z.flattenError(result.error).fieldErrors)
  }

  const account = await accountService.register(result.data, role)
  return reply.code(201).send({
    msg: 'Cadastro realizado com sucesso.',
    status: 201,
    code: 'ACCOUNT_CREATED',
    account,
  })
}

export function register(req: FastifyRequest, reply: FastifyReply) {
  return registerAccount(req, reply, 'user')
}

export function registerProfessional(req: FastifyRequest, reply: FastifyReply) {
  return registerAccount(req, reply, 'professional')
}
