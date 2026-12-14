import type { FastifyRequest, FastifyReply } from 'fastify'
import { loginSchema } from './login.schema.ts'
import { HttpError } from "../../errors/http-error.ts";
import { authenticate } from './auth.service.ts'
import {
  sessionCookieName,
  sessionMaxAge,
} from "./session.service.ts";

import {
  readSessionToken,
  sessionCookieOptions,
} from "./session-cookie.ts";

export async function login(req: FastifyRequest, reply: FastifyReply) {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "Informe um e-mail e uma senha válidos.",
    );
  }

  const { email, password } = result.data;
  const { account, token } = await authenticate(email, password, readSessionToken(req))

  reply.setCookie(sessionCookieName, token, {
    ...sessionCookieOptions,
    maxAge: sessionMaxAge / 1000, // O cookie usa segundos.
  });

  return reply.send(account);
}
