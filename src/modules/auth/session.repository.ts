import { prisma } from "../../lib/prisma.ts";

export function createSession(
  tokenHash: string,
  accountId: number,
  expiresAt: Date,
) {
  return prisma.session.create({
    data: { tokenHash, accountId, expiresAt },
  });
}
export function revokeSession(tokenHash: string) {
  return prisma.session.deleteMany({ where: { tokenHash } });
}

export async function replaceSession(
  previousTokenHash: string,
  tokenHash: string,
  accountId: number,
  expiresAt: Date,
) {
  // Se a nova sessão falhar, a exclusão da anterior é revertida.
  await prisma.$transaction([
    revokeSession(previousTokenHash),
    createSession(tokenHash, accountId, expiresAt),
  ]);
}

export function findActiveSession(tokenHash: string) {
  return prisma.session.findUnique({
    where: {
      tokenHash,
      expiresAt: { gt: new Date() },
    },
    select: {
      account: { select: { id: true, role: true } },
    },
  });
}
