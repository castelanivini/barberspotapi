import { HttpError } from '../../errors/http-error.ts'
import { Prisma } from '../../generated/prisma/client.ts'
import type { Role } from '../../generated/prisma/enums.ts'
import type { RegisterInput } from './register.schema.ts'
import type { ScheduleInput, UpdateProfileInput } from './profile.schema.ts'
import { hashPassword, verifyPassword } from '../auth/password.service.ts'
import { createAccount, findAccountById, findProfessionals, findPasswordHash, replacePassword, updateAccount, updateSchedule } from './account.repository.ts'

function handleAccountError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') throw new HttpError(409, 'EMAIL_ALREADY_EXISTS', 'Este e-mail já está em uso.')
    if (error.code === 'P2025') throw new HttpError(404, 'ACCOUNT_NOT_FOUND', 'Conta não encontrada.')
  }
  throw error
}

export const accountService = {
  listProfessionals: findProfessionals,

  async setSchedule(id: number, hours: ScheduleInput) {
    try {
      return await updateSchedule(id, hours)
    } catch (error) {
      handleAccountError(error)
    }
  },

  async register({ password, ...profile }: RegisterInput, role: Role) {
    const passwordHash = await hashPassword(password)
    try {
      return await createAccount({ ...profile, passwordHash, role })
    } catch (error) {
      handleAccountError(error)
    }
  },

  async getProfile(id: number) {
    const account = await findAccountById(id)
    if (!account) throw new HttpError(404, 'ACCOUNT_NOT_FOUND', 'Conta não encontrada.')
    return account
  },

  async update(id: number, fields: UpdateProfileInput, role?: 'professional') {
    try {
      return await updateAccount(id, fields, role)
    } catch (error) {
      handleAccountError(error)
    }
  },

  async changePassword(id: number, currentPassword: string, newPassword: string) {
    const record = await findPasswordHash(id)
    if (!record || !(await verifyPassword(currentPassword, record.passwordHash))) {
      throw new HttpError(403, 'INVALID_PASSWORD', 'Senha atual incorreta.')
    }

    try {
      await replacePassword(id, record.passwordHash, await hashPassword(newPassword))
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new HttpError(409, 'PASSWORD_CHANGED', 'A senha já foi alterada. Faça login novamente.')
      }
      throw error
    }
  },
}
