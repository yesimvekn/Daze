import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { getRoom } from "./rooms.js";

const PORT = Number(process.env.PORT ?? process.env.SERVER_PORT ?? 3000);
const HOST = "0.0.0.0";

const http = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, uptime: process.uptime() }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const wss = new WebSocketServer({ server: http, path: "/ws" });

wss.on("connection", (ws, req) => {
  const url = new URL(req.url ?? "/", "http://x");
  const roomId = url.searchParams.get("room") ?? "main";
  getRoom(roomId).add(ws);
  (ws as any).isAlive = true;
  ws.on("pong", () => { (ws as any).isAlive = true; });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if ((ws as any).isAlive === false) { ws.terminate(); continue; }
    (ws as any).isAlive = false;
    ws.ping();
  }
}, 30_000);

http.listen(PORT, HOST, () => console.log(`[server] listening on ${HOST}:${PORT}`));

for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => {
    console.log(`[server] ${sig}, shutting down`);
    wss.close();
    http.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5_000).unref();
  });
}
