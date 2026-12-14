import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.ts'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL precisa estar configurada.')
}

// O adaptador conecta o Prisma ao PostgreSQL indicado pela URL.
const adapter = new PrismaPg({ connectionString: databaseUrl })

// Os repositórios vão compartilhar este cliente.
export const prisma = new PrismaClient({ adapter })