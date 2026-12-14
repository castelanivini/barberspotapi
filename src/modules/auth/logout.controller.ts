import type { FastifyRequest, FastifyReply } from 'fastify'
import {
  readSessionToken,
  sessionCookieOptions,
} from "./session-cookie.ts";
import { endSession } from './auth.service.ts'
import {
  sessionCookieName,
} from "./session.service.ts";

export async function logout(req: FastifyRequest, reply: FastifyReply) {
  await endSession(readSessionToken(req))
  reply.clearCookie(sessionCookieName, sessionCookieOptions);
  return reply.code(204).send();
}
