import { createHash, randomBytes } from 'node:crypto'
import { createSession,replaceSession } from './session.repository.ts'

export const sessionCookieName = 'barberspot_session'
export const sessionMaxAge = 7 * 24 * 60 * 60 * 1000

export function hashSessionToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export async function startSession(accountId: number, previousToken?: string) {
  const token = randomBytes(32).toString('hex')
  const tokenHash = hashSessionToken(token)
  const expiresAt = new Date(Date.now() + sessionMaxAge)

  if (previousToken) {
    await replaceSession(hashSessionToken(previousToken), tokenHash, accountId, expiresAt)
  } else {
    await createSession(tokenHash, accountId, expiresAt)
  }

  return token
}