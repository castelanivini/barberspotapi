import { buildApp } from "./app.ts";

const app = buildApp();
// O Railway injeta a porta. Em desenvolvimento, mantenha o acesso local.
const port = Number(process.env.PORT ?? 3000);
const host = process.env.PORT || process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1";
const address = await app.listen({ host, port });
console.log("API rodando em " + address);
