import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

import Anthropic from "@anthropic-ai/sdk";

import { createLimiter, type LimitSettings } from "./limits.ts";
import { IdeasRequest, NoRecipesError, type Recipe } from "./recipes.ts";

const maxBodyBytes = 4096;
const cacheTtlMs = 24 * 60 * 60_000;
const cacheMaxEntries = 1000;

export type AppSettings = {
  generate: (request: IdeasRequest) => Promise<Recipe[]>;
  allowedOrigins: string[];
  trustProxy: boolean;
  limits: LimitSettings;
};

class HttpError extends Error {
  status: number;
  headers: Record<string, string>;

  constructor(status: number, code: string, headers: Record<string, string> = {}) {
    super(code);
    this.status = status;
    this.headers = headers;
  }
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) throw new HttpError(413, "too_large", { connection: "close" });
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "invalid_request");
  }
}

export function createApp({ generate, allowedOrigins, trustProxy, limits }: AppSettings) {
  const limiter = createLimiter(limits);
  const cache = new Map<string, { expiresAt: number; recipes: Promise<Recipe[]> }>();

  // The last address is the one our own proxy added; earlier ones can be forged by the client.
  const clientOf = (request: IncomingMessage) =>
    (trustProxy && String(request.headers["x-forwarded-for"] ?? "").split(",").at(-1)?.trim()) ||
    request.socket.remoteAddress ||
    "unknown";

  const getIdeas = (input: IdeasRequest) => {
    const key = `${input.locale}:${input.ingredientIds.join()}`;
    const cached = cache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.recipes;

    if (!limiter.takePaidCall()) throw new HttpError(503, "daily_limit");

    // Caching the promise also merges identical requests that arrive at the same time.
    const recipes = generate(input);
    cache.delete(key);
    cache.set(key, { expiresAt: Date.now() + cacheTtlMs, recipes });
    if (cache.size > cacheMaxEntries) cache.delete(cache.keys().next().value!);
    recipes.catch(() => {
      if (cache.get(key)?.recipes === recipes) cache.delete(key);
    });
    return recipes;
  };

  const route = async (request: IncomingMessage): Promise<unknown> => {
    const path = request.url?.split("?")[0];
    if (request.method === "GET" && path === "/healthz") return { ok: true };
    if (path !== "/v1/ideas") throw new HttpError(404, "not_found");
    if (request.method !== "POST") throw new HttpError(405, "method_not_allowed", { allow: "POST" });

    const retryAfter = limiter.takeClient(clientOf(request));
    if (retryAfter !== null) throw new HttpError(429, "too_many_requests", { "retry-after": String(retryAfter) });

    const input = IdeasRequest.safeParse(await readJson(request));
    if (!input.success) throw new HttpError(400, "invalid_request");
    return { recipes: await getIdeas(input.data) };
  };

  const send = (response: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) => {
    response.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...headers
    });
    response.end(JSON.stringify(body));
  };

  const server = createServer(async (request, response) => {
    const origin = request.headers.origin;
    response.setHeader("vary", "Origin");

    if (origin && allowedOrigins.includes(origin)) {
      response.setHeader("access-control-allow-origin", origin);
      response.setHeader("access-control-allow-headers", "content-type");
      response.setHeader("access-control-allow-methods", "POST");
    }

    if (request.method === "OPTIONS") {
      response.writeHead(204).end();
      return;
    }

    try {
      send(response, 200, await route(request));
    } catch (error) {
      if (error instanceof HttpError) {
        send(response, error.status, { error: error.message }, error.headers);
        return;
      }

      // Logs keep the cause but nothing about who asked.
      const cause =
        error instanceof Anthropic.APIError
          ? { type: error.constructor.name, status: error.status, message: error.message }
          : { type: error instanceof NoRecipesError ? "NoRecipesError" : "Error", message: String(error) };
      console.error(JSON.stringify({ event: "generation_failed", ...cause }));
      send(response, 502, { error: "generation_failed" });
    }
  });

  server.requestTimeout = 10_000;
  return server;
}
