// CollabEditor sync server. One process, rooms in memory, snapshots on disk.
import { WebSocketServer } from "ws";
import crypto from "node:crypto";
import fs from "node:fs";

const PORT = process.env.PORT || 8080;
const DATA = process.env.DATA_DIR || "./data";
const MAX_MSG = 64 * 1024, MAX_PER_SEC = 60;
fs.mkdirSync(DATA, { recursive: true });

const rooms = new Map(); // id -> { codeHash, hostId, level, objects:Map, members:Map, pending:Map, chat:[] }
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");
const newCode = () => crypto.randomBytes(9).toString("base64url"); // 72 bits
const send = (ws, o) => ws.readyState === 1 && ws.send(JSON.stringify(o));
const bcast = (r, o, except) => r.members.forEach((m) => m.ws !== except && m.enabled && send(m.ws, o));

function save(r) {
  fs.writeFileSync(`${DATA}/${r.id}.json`, JSON.stringify({
    id: r.id, codeHash: r.codeHash, hostId: r.hostId, level: r.level,
    members: [...r.members].map(([k, m]) => [k, { enabled: m.enabled, name: m.name }]),
    objects: [...r.objects],
  }));
}
function load() {
  for (const f of fs.readdirSync(DATA).filter((f) => f.endsWith(".json"))) {
    const d = JSON.parse(fs.readFileSync(`${DATA}/${f}`));
    rooms.set(d.id, { ...d, objects: new Map(d.objects), members: new Map(), known: new Map(d.members), pending: new Map(), chat: [] });
  }
}
load();

const wss = new WebSocketServer({ port: PORT, maxPayload: MAX_MSG });
wss.on("connection", (ws) => {
  let me = null, room = null, bucket = 0;
  const tick = setInterval(() => (bucket = 0), 1000);
  ws.on("close", () => {
    clearInterval(tick);
    if (room && me) { room.members.delete(me.id); bcast(room, { t: "left", id: me.id }); } // room survives host leaving
  });
  ws.on("message", (raw) => {
    if (++bucket > MAX_PER_SEC) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === "hello") {
      if (m.proto !== 1) return send(ws, { t: "err", e: "proto" });
      me = { id: String(m.accountID), name: String(m.name).slice(0, 20), gd: m.gd, ws, enabled: false, color: Math.floor(Math.random() * 0xffffff) };
      return send(ws, { t: "hello_ok" });
    }
    if (!me) return;
    if (m.t === "create") {
      const id = crypto.randomUUID(), code = newCode();
      room = { id, codeHash: hash(code), hostId: me.id, level: String(m.level).slice(0, 40), objects: new Map(), members: new Map(), known: new Map(), pending: new Map(), chat: [] };
      me.enabled = true; room.members.set(me.id, me); rooms.set(id, room); save(room);
      return send(ws, { t: "created", room: id, code }); // code sent ONCE, client copies it to clipboard
    }
    if (m.t === "join") { // by code; host must approve (inbox-style)
      const r = [...rooms.values()].find((r) => r.codeHash === hash(String(m.code)));
      if (!r) return send(ws, { t: "err", e: "bad_code" });
      room = r;
      const known = r.known.get(me.id);
      if (known?.enabled === false) return send(ws, { t: "err", e: "removed" });
      r.members.set(me.id, me);
      if (known?.enabled || me.id === r.hostId) return admit(r, me);
      r.pending.set(me.id, me);
      const host = r.members.get(r.hostId);
      if (host) send(host.ws, { t: "join_request", id: me.id, name: me.name });
      return send(ws, { t: "waiting" });
    }
    if (!room || !me.enabled) return;
    const isHost = me.id === room.hostId;
    switch (m.t) {
      case "approve": if (isHost && room.pending.has(m.id)) { admit(room, room.pending.get(m.id)); room.pending.delete(m.id); } break;
      case "deny": if (isHost) { room.pending.get(m.id)?.ws.close(); room.pending.delete(m.id); } break;
      case "set_enabled": if (isHost) { const t = room.members.get(m.id); if (t) { t.enabled = !!m.on; room.known.set(m.id, { enabled: !!m.on, name: t.name }); save(room); bcast(room, { t: "perm", id: m.id, on: !!m.on }); } } break;
      case "add": case "edit":
        room.objects.set(m.uid, { id: m.id, s: m.s, by: me.id, ts: Date.now() }); // last-writer-wins
        bcast(room, { ...m, by: me.id }, ws); save(room); break;
      case "remove": room.objects.delete(m.uid); bcast(room, { ...m, by: me.id }, ws); save(room); break;
      case "cursor": bcast(room, { t: "cursor", id: me.id, name: me.name, color: me.color, x: m.x, y: m.y, z: m.z, pt: !!m.pt, tool: m.tool, sel: m.sel }, ws); break;
      case "chat": { const c = { id: me.id, name: me.name, text: String(m.text).slice(0, 200), ts: Date.now() }; room.chat.push(c); room.chat = room.chat.slice(-100); bcast(room, { t: "chat", ...c }); break; }
    }
  });
});
function admit(r, m) {
  m.enabled = true; r.known.set(m.id, { enabled: true, name: m.name }); save(r);
  send(m.ws, { t: "sync", level: r.level, objects: [...r.objects].map(([uid, o]) => ({ uid, ...o })), chat: r.chat });
  bcast(r, { t: "joined", id: m.id, name: m.name, color: m.color }, m.ws);
}
console.log("CollabEditor server on :" + PORT);
