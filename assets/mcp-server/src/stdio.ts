/* =========================================================
   MUSEUM 2046 — Le serveur MCP en local (stdio)
   For an AI app installed on your own computer (Claude Desktop,
   Claude Code, VS Code...): the app starts this program itself.
   Nothing may be written on stdout except MCP messages, so the
   logs go to stderr.
   ========================================================= */

import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createContext } from "./app.js";
import { loadConfig } from "./config.js";
import { createMuseumServer } from "./tools.js";

const config = loadConfig();
const context = createContext(config);

serveStdio(() => createMuseumServer(context, config.stdioRole));
console.error(`[musee] Serveur MCP local prêt (rôle : ${config.stdioRole}, base : ${config.dbPath}).`);
