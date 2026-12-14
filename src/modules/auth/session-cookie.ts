import type { FastifyRequest } from 'fastify'
import { sessionCookieName } from './session.service.ts'

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true',
  path: '/',
}

export function readSessionToken(req: FastifyRequest) {
  const token = req.cookies[sessionCookieName]
  return token && /^[a-f0-9]{64}$/.test(token) ? token : undefined
}
