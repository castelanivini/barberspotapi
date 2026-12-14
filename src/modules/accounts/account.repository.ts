import { prisma } from "../../lib/prisma.ts";
import type { RegisterInput } from "./register.schema.ts";
import type { Role } from "../../generated/prisma/enums.ts";
import type { ScheduleInput, UpdateProfileInput } from "./profile.schema.ts";

// A listagem e o detalhe incluem a foto e omitem o hash da senha.
const profileFields = {
  id: true,
  name: true,
  email: true,
  age: true,
  role: true,
  photo: true,
} as const;

// O repositório recebe o hash pronto para gravar no banco.
type CreateAccountData = Omit<RegisterInput, "password"> & {
  passwordHash: string;
  role: Role;
};

export function createAccount(data: CreateAccountData) {
  return prisma.account.create({
    data,
    select: profileFields,
  });
}

export function findAccountForLogin(email: string) {
  return prisma.account.findUnique({
    where: { email },
    select: { ...profileFields, passwordHash: true },
  });
}

export function findAccountById(id: number) {
  return prisma.account.findUnique({ where: { id }, select: profileFields });
}

export function findProfessionals() {
  return prisma.account.findMany({
    where: { role: 'professional' }, select: profileFields, orderBy: { name: 'asc' },
  })
}

export function updateAccount(id: number, data: UpdateProfileInput, role?: Role) {
  return prisma.account.update({ where: { id, role }, data, select: profileFields });
}

export function findPasswordHash(id: number) {
  return prisma.account.findUnique({
    where: { id },
    select: { passwordHash: true },
  });
}

export function replacePassword(
  id: number,
  previousHash: string,
  passwordHash: string,
) {
  // A troca só vale se a senha verificada ainda for a atual. A mesma operação
  // encerra todas as sessões da conta, inclusive a que solicitou a troca.
  return prisma.account.update({
    where: { id, passwordHash: previousHash },
    data: { passwordHash, sessions: { deleteMany: {} } },
    select: { id: true },
  });
}

export function updateSchedule(id: number, data: ScheduleInput) {
  return prisma.account.update({
    where: { id, role: 'professional' },
    data,
    select: { id: true, name: true, weekdays: true, opensAt: true, closesAt: true },
  })
}
