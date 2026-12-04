/* =========================================================
   MUSEUM 2046 — Le serveur web : site + API + MCP en ligne
   One address serves:
   - the museum website itself (index.html, css/, js/...),
   - /api/...  the small API used by the website (ideas, Pingu scores),
   - /mcp      the MCP server for AI assistants (Streamable HTTP).
   ========================================================= */

import { createReadStream, statSync } from "node:fs";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler, type AuthInfo } from "@modelcontextprotocol/server";
import { createContext } from "./app.js";
import { AiModels } from "./ai.js";
import { adviceFor, checkMessages, MuseumChat, startupCheck, visitorMessage } from "./chat.js";
import { loadConfig, loadEnvFile, type Config, type Role } from "./config.js";
import { checkIdea, checkScore } from "./ideas.js";
import { RateLimiter, sameSecret, UNTRUSTED_NOTICE } from "./security.js";
import { MAX_PENDING_IDEAS, type Idea } from "./store.js";
import { createMuseumServer, SERVER_NAME, SERVER_VERSION, type MuseumContext } from "./tools.js";

const MAX_BODY = 16 * 1024; // API bodies are small

/* Only the files of the website can be served: never the server code or the database */
const SITE_PAGES = /^\/(index|room|frise|visite|collection|contribuer|credits)\.html$/;
const SITE_FOLDERS = /^\/(css|js|data|assets)\/[A-Za-z0-9._\/-]+$/;
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

/* The website loads photos from Wikimedia Commons; everything else comes from this server */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://thumb.wikimedia.org https://upload.wikimedia.org",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");

function setSecurityHeaders(res: ServerResponse): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
}

function sendJson(res: ServerResponse, status: number, data: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

function clientIp(req: IncomingMessage, config: Config): string {
  if (config.trustProxy) {
    const forwarded = req.headers["x-forwarded-for"];
    const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.socket.remoteAddress ?? "inconnu";
}

function hostAllowed(req: IncomingMessage, config: Config): boolean {
  const host = req.headers.host;
  if (!host) return false;
  try {
    const hostname = new URL(`http://${host}`).hostname;
    return config.allowedHosts.includes(hostname);
  } catch {
    return false;
  }
}

/* A request from a page of this same server (localhost or 127.0.0.1) is always allowed;
   other sites must be listed in ALLOWED_ORIGINS. The Host header is checked before. */
function originAllowed(req: IncomingMessage, config: Config): boolean {
  const origin = req.headers.origin;
  if (!origin || config.allowedOrigins.includes(origin)) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function readJson(req: IncomingMessage, limit = MAX_BODY): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const type = req.headers["content-type"] ?? "";
    if (!type.toLowerCase().startsWith("application/json")) {
      reject(Object.assign(new Error("Le corps de la requête doit être du JSON."), { status: 415 }));
      return;
    }
    let size = 0;
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size <= limit) chunks.push(chunk); // beyond the limit, the rest is read and thrown away
    });
    req.on("end", () => {
      if (size > limit) {
        reject(Object.assign(new Error("Requête trop volumineuse."), { status: 413 }));
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("JSON invalide."), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function siteIdea(idea: Idea, context: MuseumContext) {
  const room = context.museum.findRoom(idea.salle);
  return {
    id: idea.id,
    titre: idea.titre,
    salle: idea.salle,
    salleNom: room ? context.museum.roomName(room) : idea.salle,
    annee: idea.annee,
    probleme: idea.probleme,
    fonctionnement: idea.fonctionnement,
    auteur: idea.auteur,
    origine: idea.origine,
    date: idea.cree_le.slice(0, 10)
  };
}

function limitParam(url: URL, max: number, fallback: number): number {
  const value = Number(url.searchParams.get("limite") ?? fallback);
  return Number.isInteger(value) && value >= 1 ? Math.min(value, max) : fallback;
}

export interface RunningServer {
  server: Server;
  context: MuseumContext;
  url: string;
  /** The website's AI guide (null when no AI key is configured) */
  chat: MuseumChat | null;
  close: () => Promise<void>;
}

export async function startHttpServer(config: Config = loadConfig()): Promise<RunningServer> {
  const context = createContext(config);
  const mcpLimiter = new RateLimiter(300, 5 * 60 * 1000);
  const apiLimiter = new RateLimiter(120, 60 * 1000);
  const scoreLimiter = new RateLimiter(10, 10 * 60 * 1000);
  const chatLimiter = new RateLimiter(20, 10 * 60 * 1000); // 20 questions per 10 minutes per visitor
  const chatDay = { date: "", count: 0 }; // protects the AI quota: a maximum of AI calls per day

  function spendAiCalls(calls: number): boolean {
    const today = new Date().toISOString().slice(0, 10);
    if (chatDay.date !== today) Object.assign(chatDay, { date: today, count: 0 });
    if (!config.chat || chatDay.count + calls > config.chat.dailyLimit) return false;
    chatDay.count += calls;
    return true;
  }

  /* The website guide (only when an AI API key is configured).
     THE TRUTH LAB is a separate project (truthLab/) that reuses the same key. */
  let chat: MuseumChat | null = null;
  if (config.chat) {
    chat = new MuseumChat(context, config.chat, undefined, new AiModels(config.chat));
    await chat.start();
  }

  /* A new MCP server for each request: the tools depend on the caller's role */
  const mcpHandler = createMcpHandler(({ authInfo }) =>
    createMuseumServer(context, authInfo?.scopes?.includes("conservateur") ? "conservateur" : "visiteur")
  );
  const mcpNodeHandler = toNodeHandler(mcpHandler);

  async function handleMcp(req: IncomingMessage & { auth?: AuthInfo }, res: ServerResponse, ip: string): Promise<void> {
    /* A browser page from another site must not drive the MCP server (DNS rebinding, CSRF) */
    if (!originAllowed(req, config)) {
      sendJson(res, 403, { erreur: "Origine non autorisée." });
      return;
    }
    if (!mcpLimiter.allow(ip)) {
      sendJson(res, 429, { erreur: "Trop de requêtes. Réessayez dans quelques minutes." });
      return;
    }
    let role: Role = "visiteur";
    let actor = "visiteur"; // who appears in the audit log
    const header = req.headers.authorization;
    if (header) {
      const token = /^Bearer\s+(.+)$/i.exec(header)?.[1]?.trim() ?? "";
      if (config.adminToken && sameSecret(token, config.adminToken)) {
        actor = "conservateur";
      } else if (config.juryToken && sameSecret(token, config.juryToken)) {
        actor = "jury";
      } else {
        res.setHeader("WWW-Authenticate", 'Bearer realm="museum-2046", error="invalid_token"');
        sendJson(res, 401, { erreur: "Jeton invalide. Sans jeton, vous êtes connecté comme visiteur." });
        return;
      }
      role = "conservateur";
    }
    /* The token itself is never passed on: only the role and who is acting */
    req.auth = { token: "masqué", clientId: actor, scopes: [role], extra: { ip } };
    await mcpNodeHandler(req, res);
  }

  async function handleApi(req: IncomingMessage, res: ServerResponse, url: URL, ip: string): Promise<void> {
    const origin = req.headers.origin;
    if (origin) {
      if (!originAllowed(req, config)) {
        sendJson(res, 403, { erreur: "Origine non autorisée." });
        return;
      }
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return;
    }
    if (!apiLimiter.allow(ip)) {
      sendJson(res, 429, { erreur: "Trop de requêtes. Réessayez dans une minute." });
      return;
    }
    const route = `${req.method} ${url.pathname}`;

    if (route === "GET /api/sante") {
      sendJson(res, 200, { ok: true, nom: SERVER_NAME, version: SERVER_VERSION, oeuvres: context.museum.exhibits.length, mcp: `${config.publicUrl}/mcp`, chat: Boolean(chat) });
      return;
    }

    if (route === "POST /api/chat" || route === "POST /api/chat/confirmer") {
      if (!chat || !config.chat) {
        sendJson(res, 503, { erreur: "Le guide IA n’est pas activé sur ce serveur (clé d’API manquante)." });
        return;
      }
      const body = (await readJson(req)) as Record<string, unknown>;

      if (route === "POST /api/chat/confirmer") {
        const args = body?.arguments;
        const code = body?.code;
        if (!args || typeof args !== "object" || Array.isArray(args) || typeof code !== "string") {
          sendJson(res, 400, { erreur: "Demande de confirmation invalide." });
          return;
        }
        const result = await chat.confirmIdea(args as Record<string, unknown>, code, ip);
        sendJson(res, result.ok ? 201 : 400, result.ok ? { ok: true, message: result.message, id: result.id } : { erreur: result.message });
        return;
      }

      const checked = checkMessages(body?.messages);
      if (!checked.ok) {
        sendJson(res, 400, { erreur: checked.erreur });
        return;
      }
      if (!chatLimiter.allow(ip)) {
        sendJson(res, 429, { erreur: "Vous avez posé beaucoup de questions : faites une pause de quelques minutes." });
        return;
      }
      if (!spendAiCalls(1)) {
        sendJson(res, 429, { erreur: "Le guide a répondu à beaucoup de questions aujourd’hui. Revenez demain !" });
        return;
      }
      try {
        sendJson(res, 200, await chat.answer(checked.messages, ip));
      } catch (error) {
        const failure = error as Error & { detail?: string };
        console.error("[musee] guide IA :", failure.message, failure.detail ?? "");
        const advice = adviceFor(error, config.chat);
        if (advice) console.error("[musee] conseil :", advice);
        const { status, erreur } = visitorMessage(error);
        sendJson(res, status, { erreur });
      }
      return;
    }

    if (route === "GET /api/idees") {
      const ideas = context.store.listIdeas("publiee", limitParam(url, 50, 24));
      sendJson(res, 200, { avertissement: UNTRUSTED_NOTICE, idees: ideas.map((idea) => siteIdea(idea, context)) });
      return;
    }

    if (route === "POST /api/idees") {
      const body = (await readJson(req)) as Record<string, unknown>;
      const checked = checkIdea(body && typeof body === "object" ? body : {}, context.museum);
      if (!checked.ok) {
        sendJson(res, 400, { erreur: "Certains champs sont à corriger.", champs: checked.errors });
        return;
      }
      if (!context.ideaLimiter.allow(`idee:${ip}`)) {
        sendJson(res, 429, { erreur: "Trop d’idées envoyées en peu de temps. Réessayez dans quelques minutes." });
        return;
      }
      if (context.store.countIdeas("en_attente") >= MAX_PENDING_IDEAS) {
        sendJson(res, 503, { erreur: "Trop d’idées attendent déjà une relecture. Réessayez plus tard." });
        return;
      }
      const saved = context.store.addIdea(checked.value, "site");
      context.store.log("idee_proposee", "visiteur", `idée n°${saved.id} « ${saved.titre} » (via le site)`);
      sendJson(res, 201, { id: saved.id, statut: "en_attente" });
      return;
    }

    if (route === "GET /api/pingu/classement") {
      const scores = context.store.topScores(limitParam(url, 10, 5));
      sendJson(res, 200, { classement: scores.map((score, index) => ({ rang: index + 1, pseudo: score.pseudo, score: score.score })) });
      return;
    }

    if (route === "POST /api/pingu/scores") {
      const body = (await readJson(req)) as Record<string, unknown>;
      const checked = checkScore(body && typeof body === "object" ? body : {});
      if (!checked.ok) {
        sendJson(res, 400, { erreur: "Score refusé.", champs: checked.errors });
        return;
      }
      if (!scoreLimiter.allow(ip)) {
        sendJson(res, 429, { erreur: "Trop de scores envoyés. Réessayez plus tard." });
        return;
      }
      context.store.addScore(checked.value.pseudo, checked.value.score);
      context.store.log("score_pingu", "visiteur", `${checked.value.pseudo} : ${checked.value.score} points`);
      const scores = context.store.topScores(10);
      const rank = scores.findIndex((score) => score.pseudo === checked.value.pseudo && score.score === checked.value.score);
      sendJson(res, 201, { ok: true, rang: rank >= 0 ? rank + 1 : null });
      return;
    }

    sendJson(res, 404, { erreur: "Adresse d’API inconnue." });
  }

  function serveSite(req: IncomingMessage, res: ServerResponse, url: URL): void {
    if (req.method !== "GET" && req.method !== "HEAD") {
      sendJson(res, 405, { erreur: "Méthode non autorisée." });
      return;
    }
    let pathname: string;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      pathname = "";
    }
    if (pathname === "/") pathname = "/index.html";
    /* The website asks where its server is: here, on the same address */
    if (pathname === "/js/api-config.js") {
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/javascript; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      res.end('/* Generated by the museum server: the API is on this same address. */\nwindow.MUSEUM_API_URL = ".";\n');
      return;
    }
    const allowed = config.serveSite && !pathname.includes("..") && (SITE_PAGES.test(pathname) || SITE_FOLDERS.test(pathname));
    const file = path.join(config.siteDir, pathname);
    const type = TYPES[path.extname(file).toLowerCase()];
    let size = -1;
    if (allowed && type && file.startsWith(config.siteDir + path.sep)) {
      try {
        const info = statSync(file);
        if (info.isFile()) size = info.size;
      } catch {
        size = -1;
      }
    }
    if (size < 0) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end('<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Page introuvable</title><p>Cette page n’existe pas. <a href="/">Retour au musée</a>.</p></html>');
      return;
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", type as string);
    res.setHeader("Content-Length", String(size));
    res.setHeader("Cache-Control", type?.startsWith("text/html") ? "no-cache" : "public, max-age=300");
    if (type?.startsWith("text/html")) res.setHeader("Content-Security-Policy", CSP);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    createReadStream(file).pipe(res);
  }

  const server = createServer((req, res) => {
    setSecurityHeaders(res);
    const ip = clientIp(req, config);
    /* The health check (used by the hosting service) answers whatever the Host header */
    const isHealthCheck = req.method === "GET" && req.url === "/api/sante";
    if (!isHealthCheck && !hostAllowed(req, config)) {
      sendJson(res, 403, { erreur: "Hôte non autorisé." });
      return;
    }
    const url = new URL(req.url ?? "/", "http://museum.local");
    const route =
      url.pathname === "/mcp" ? handleMcp(req, res, ip) : url.pathname.startsWith("/api/") ? handleApi(req, res, url, ip) : Promise.resolve(serveSite(req, res, url));
    route.catch((error: Error & { status?: number }) => {
      if (res.headersSent) {
        res.end();
        return;
      }
      const status = error.status ?? 500;
      if (status === 500) console.error("[musee] erreur :", error);
      sendJson(res, status, { erreur: status === 500 ? "Erreur interne du serveur." : error.message });
    });
  });

  try {
    await listenOn(server, config.port, config.host);
  } catch (error) {
    /* The port is taken (another server still running): release what was opened, then report */
    await chat?.close();
    await mcpHandler.close();
    context.store.close();
    throw error;
  }
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : config.port;

  return {
    server,
    context,
    chat,
    url: `http://${config.host.includes(":") ? `[${config.host}]` : config.host}:${port}`,
    close: async () => {
      await chat?.close();
      await mcpHandler.close();
      const closed = new Promise<void>((resolve) => server.close(() => resolve()));
      server.closeAllConnections();
      await closed;
      context.store.close();
    }
  };
}

/** Starts listening; a port already in use is reported as an error, not a crash */
function listenOn(server: Server, port: number, host: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      resolve();
    });
  });
}

/** What the team reads when the server cannot start */
export function startupFailure(error: Error & { code?: string }, port: number): string {
  if (error.code === "EADDRINUSE") {
    return `le port ${port} est déjà utilisé. Un autre serveur du musée tourne sans doute encore (par exemple celui de l’ancien dossier) : fermez sa fenêtre, ou faites Ctrl+C dedans, puis relancez « npm start ». Pour trouver ce programme : « netstat -ano | findstr :${port} », puis « taskkill /PID numéro /F ». Ou choisissez un autre port : « set PORT=3001 ».`;
  }
  return error.message;
}

/* Started directly: npm start */
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const fromFile = loadEnvFile(); // mcp-server/.env, if there is one
  const config = loadConfig();
  startHttpServer(config)
    .then(({ url, chat }) => {
      console.error(`[musee] MUSEUM 2046 est démarré (${url}). Ouvrez le site : ${config.publicUrl}/`);
      if (fromFile.length) console.error(`[musee] Réglages lus dans le fichier .env : ${fromFile.join(", ")} (valeurs jamais affichées)`);
      console.error(`[musee] MCP : ${config.publicUrl}/mcp  —  API : ${config.publicUrl}/api/sante`);
      console.error(`[musee] Accès conservateur par HTTP : ${config.adminToken ? "activé (jeton défini)" : "désactivé (MUSEUM_ADMIN_TOKEN absent)"}${config.juryToken ? ", jeton du jury actif" : ""}`);
      console.error(`[musee] Guide IA du site : ${config.chat ? `activé (${config.chat.provider === "gemini" ? "Google Gemini" : new URL(config.chat.apiUrl).host}, modèle ${config.chat.model}${config.chat.fallbackModel ? `, secours ${config.chat.fallbackModel}` : ""})` : "désactivé (LLM_API_KEY absent)"}`);
      /* The site already works; this check only tells the team if the AI guide will answer */
      if (chat && config.chat) void startupCheck(chat, config.chat).catch((error) => console.error("[musee] vérification du guide IA impossible :", error.message));
    })
    .catch((error) => {
      console.error("[musee] Impossible de démarrer :", startupFailure(error, config.port));
      process.exit(1);
    });
}
