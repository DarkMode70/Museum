/* =========================================================
   MUSEUM 2046 — Essayer le serveur MCP sans IA
   Usage:
     node scripts/essai.mjs                       -> list the tools
     node scripts/essai.mjs rechercher_oeuvres '{"texte":"vaccin"}'
   Options (environment variables):
     MCP_URL=https://.../mcp   (default http://localhost:3000/mcp)
     MUSEUM_ADMIN_TOKEN=...    connect as a curator
   ========================================================= */

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const url = new URL(process.env.MCP_URL || "http://localhost:3000/mcp");
const token = process.env.MUSEUM_ADMIN_TOKEN;
const [tool, json] = process.argv.slice(2);

const client = new Client({ name: "essai-museum-2046", version: "1.0.0" });
const headers = token ? { Authorization: `Bearer ${token}` } : {};
await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers } }));

if (!tool) {
  const { tools } = await client.listTools();
  console.log(`${tools.length} outils sur ${url.href} (${token ? "conservateur" : "visiteur"}) :`);
  for (const item of tools) console.log(`- ${item.name} : ${item.title ?? ""}`);
} else {
  const result = await client.callTool({ name: tool, arguments: json ? JSON.parse(json) : {} });
  for (const block of result.content ?? []) if (block.type === "text") console.log(block.text);
  if (result.isError) process.exitCode = 1;
}
await client.close();
