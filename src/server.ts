import { buildApp } from "./app.ts";

const app = buildApp();
const address = await app.listen({ host: "127.0.0.1", port: 3000 });
console.log("API rodando em " + address);
