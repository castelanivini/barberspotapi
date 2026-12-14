import { HttpError } from '../../errors/http-error.ts'
import { findAccountForLogin } from '../accounts/account.repository.ts'
import { verifyPassword } from './password.service.ts'
import { hashSessionToken, startSession } from './session.service.ts'
import { revokeSession } from './session.repository.ts'

export async function authenticate(email: string, password: string, previousToken?: string) {
  const record = await findAccountForLogin(email)
  if (!record || !(await verifyPassword(password, record.passwordHash))) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos.')
  }
  const { passwordHash, ...account } = record
  const token = await startSession(account.id, previousToken)
  return { account, token }
}

export async function endSession(token?: string) {
  if (token) await revokeSession(hashSessionToken(token))
}
