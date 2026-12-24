import { DurableObject } from "cloudflare:workers";

const json = (body, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 letters, none that look alike
const DAY = 24 * 60 * 60 * 1000;

// One Room object per party. It keeps the player names and deletes itself after two days.
export class Room extends DurableObject {
  async load() {
    return (await this.ctx.storage.get("room")) ?? null;
  }
  async create(key) {
    if (await this.load()) return false;
    await this.ctx.storage.put("room", { key, open: true, players: [] });
    await this.ctx.storage.setAlarm(Date.now() + 2 * DAY);
    return true;
  }
  async alarm() {
    await this.ctx.storage.deleteAll();
  }
  async list(key) {
    const room = await this.load();
    if (!room || room.key !== key) return null;
    return room.players;
  }
  async join(name, key) {
    const room = await this.load();
    if (!room) return { status: 404, error: "This game was not found. Scan the code on the TV again." };
    if (!room.open && room.key !== key) return { status: 403, error: "The game already started. Ask the host to add you." };
    if (room.players.length >= 60) return { status: 403, error: "The bag is full." };
    if (room.players.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      return { status: 409, error: `${name} is already playing. Add your last initial.` };
    const player = { id: crypto.randomUUID(), name };
    room.players.push(player);
    await this.ctx.storage.put("room", room);
    return { status: 200, ...player };
  }
  async change(key, fn, arg) {
    const room = await this.load();
    if (!room || room.key !== key) return false;
    if (fn === "close") room.open = false;
    if (fn === "remove") room.players = room.players.filter((p) => p.id !== arg);
    await this.ctx.storage.put("room", room);
    return true;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    const parts = url.pathname.slice(5).split("/");
    const { method } = request;
    const key = request.headers.get("x-host-key") ?? "";

    if (parts[0] === "info") return json({ app: "santa" });
    if (parts[0] !== "rooms") return json({ error: "Not found." }, 404);

    if (parts.length === 1 && method === "POST") {
      const hostKey = crypto.randomUUID();
      for (let i = 0; i < 5; i++) {
        const code = [...crypto.getRandomValues(new Uint8Array(5))].map((b) => ALPHABET[b % 32]).join("");
        if (await env.ROOMS.getByName(code).create(hostKey)) return json({ code, key: hostKey });
      }
      return json({ error: "Try again." }, 503);
    }

    if (!/^[A-Z2-9]{5}$/.test(parts[1] ?? "")) return json({ error: "Not found." }, 404);
    const room = env.ROOMS.getByName(parts[1]);

    if (parts.length === 2 && method === "GET") {
      const players = await room.list(key);
      return players ? json({ players }) : json({ error: "Not found." }, 404);
    }
    if (parts[2] === "players" && parts.length === 3 && method === "POST") {
      const body = await request.json().catch(() => null);
      const name = typeof body?.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
      if (!name || name.length > 24) return json({ error: "Use a name with 1 to 24 letters." }, 400);
      const { status, ...rest } = await room.join(name, key);
      return json(rest, status);
    }
    if (parts[2] === "players" && parts.length === 4 && method === "DELETE")
      return (await room.change(key, "remove", parts[3])) ? json({ ok: true }) : json({ error: "Not found." }, 404);
    if (parts[2] === "close" && method === "POST")
      return (await room.change(key, "close")) ? json({ ok: true }) : json({ error: "Not found." }, 404);
    return json({ error: "Not found." }, 404);
  },
};
