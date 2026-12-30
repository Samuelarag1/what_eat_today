import Anthropic from "@anthropic-ai/sdk";

import { createApp } from "./app.ts";
import { createGenerator } from "./recipes.ts";

function positiveInteger(name: string, fallback: number) {
  const value = Number(process.env[name] || fallback);
  if (!Number.isInteger(value) || value < 1) throw new Error(`${name} must be a positive integer`);
  return value;
}

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Falta ANTHROPIC_API_KEY. Copiá server/.env.example como server/.env y completala.");
  process.exit(1);
}

const port = positiveInteger("PORT", 8787);
// The app gives up after 30 s, so a slow first attempt still leaves room for one retry.
const client = new Anthropic({ timeout: 14_000, maxRetries: 1 });

const server = createApp({
  generate: createGenerator(client),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? "").split(",").map((origin) => origin.trim()).filter(Boolean),
  trustProxy: process.env.TRUST_PROXY === "1",
  limits: {
    perMinute: positiveInteger("MAX_PER_MINUTE", 6),
    perDay: positiveInteger("MAX_PER_DAY", 40),
    totalPerDay: positiveInteger("MAX_TOTAL_PER_DAY", 500)
  }
});

server.listen(port, () => console.log(`Servidor listo en el puerto ${port}`));

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
  });
}
