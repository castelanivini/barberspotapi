import type { FastifyRequest } from 'fastify'
import type { Role } from '../generated/prisma/enums.ts'

declare module 'fastify' {
  interface FastifyRequest {
    account: { id: number, role: Role } | null
  }
}
import { HttpError } from "../errors/http-error.ts";
import { readSessionToken } from "../modules/auth/session-cookie.ts";
import { findActiveSession } from "../modules/auth/session.repository.ts";
import { hashSessionToken } from "../modules/auth/session.service.ts";

export async function requireSession(req: FastifyRequest) {
  const token = readSessionToken(req);
  const session = token
    ? await findActiveSession(hashSessionToken(token))
    : null;

  if (!session) {
    throw new HttpError(401, "UNAUTHENTICATED", "Faça login para continuar.");
  }

  // A conta fica disponível para os próximos hooks desta requisição.
  req.account = session.account;
}

export async function requireAdmin(req: FastifyRequest) {
  if (req.account?.role !== "admin") {
    throw new HttpError(
      403,
      "FORBIDDEN",
      "Apenas administradores podem acessar este recurso.",
    );
  }

}

export async function requireScheduleAccess(req: FastifyRequest) {
  if (req.account?.role !== 'admin' && req.account?.role !== 'professional') {
    throw new HttpError(403, 'FORBIDDEN', 'Apenas a equipe pode consultar as agendas.')
  }
}

export async function checkPublicRegistration(req: FastifyRequest) {
  const token = readSessionToken(req)
  if (!token) return
  const session = await findActiveSession(hashSessionToken(token))
  if (session?.account.role === 'professional') {
    throw new HttpError(403, 'FORBIDDEN', 'Profissionais não podem cadastrar contas.')
  }
}

export async function requireClient(req: FastifyRequest) {
  if (req.account?.role !== 'user') {
    throw new HttpError(403, 'FORBIDDEN', 'Apenas clientes podem agendar.')
  }
}
