// Carrega o .env para os comandos da CLI do Prisma, usados a partir de server/.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  // As migrações registram, em ordem, as mudanças aplicadas ao banco.
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
