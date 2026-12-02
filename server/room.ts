import type { WebSocket } from "ws";

export type Player = {
  id: string;
  ws: WebSocket;
  x: number;
  y: number;
  alive: boolean;
};

export class Room {
  players = new Map<string, Player>();
  tick = 0;
  private timer?: NodeJS.Timeout;

  constructor(public id: string) {}

  add(ws: WebSocket): Player {
    const id = crypto.randomUUID();
    const p: Player = { id, ws, x: 0, y: 0, alive: true };
    this.players.set(id, p);

    ws.on("message", (data) => this.onMessage(p, data));
    ws.on("close", () => this.remove(id));
    ws.on("error", () => this.remove(id));

    this.send(p, { t: "welcome", id, room: this.id });
    this.start();
    return p;
  }

  remove(id: string) {
    this.players.delete(id);
    if (this.players.size === 0) this.stop();
  }

  private onMessage(p: Player, data: WebSocket.RawData) {
    let msg: any;
    try { msg = JSON.parse(data.toString()); } catch { return; }
    switch (msg.t) {
      case "input": p.x = msg.x; p.y = msg.y; break;
      case "ping": this.send(p, { t: "pong", ts: msg.ts }); break;
    }
  }

  private send(p: Player, msg: unknown) {
    if (p.ws.readyState === p.ws.OPEN) p.ws.send(JSON.stringify(msg));
  }

  private broadcast(msg: unknown) {
    const s = JSON.stringify(msg);
    for (const p of this.players.values()) if (p.ws.readyState === p.ws.OPEN) p.ws.send(s);
  }

  private start() {
    if (this.timer) return;
    this.timer = setInterval(() => this.step(), 1000 / 20);
  }

  private stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  private step() {
    this.tick++;
    this.broadcast({
      t: "state",
      tick: this.tick,
      players: [...this.players.values()].map(p => ({ id: p.id, x: p.x, y: p.y, alive: p.alive })),
    });
  }
}
