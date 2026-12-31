// sala parada dorme (sai da memória, com as conexões abertas) e acorda igual na primeira ação; com jogo correndo, não dorme
const fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const ok = (c, m) => { if (!c) { console.error('ERRO: ' + m); process.exit(1); } };
let T = 1.8e12, nid = 0, loops = new Map(); Date.now = () => T; global.setInterval = f => { loops.set(++nid, f); return nid; }; global.clearInterval = i => { loops.delete(i); };
global.Response = class { constructor(b, o) { Object.assign(this, o); } }; global.fetch = async () => ({ ok: false, json: async () => ({}), text: async () => '{}' });
class WS { serializeAttachment(a) { this.att = JSON.stringify(a); } deserializeAttachment() { return this.att ? JSON.parse(this.att) : null; } send(s) { const m = JSON.parse(s); if (m.t === 'S') this.S = m.S; } close() { } }
global.WebSocketPair = class { constructor() { this[0] = new WS(); this[1] = new WS(); } }; global.WebSocketRequestResponsePair = class { constructor(a) { this.a = a; } };
const fl = async () => { for (let i = 0; i < 12; i++) await 0; }, copia = x => x === undefined ? x : structuredClone(x);
(async () => {
  const f = path.join(os.tmpdir(), 'sono_' + process.pid + '.mjs'); fs.copyFileSync(path.join(__dirname, '../server/worker.js'), f);
  const { Room } = await import(pathToFileURL(f)); fs.unlinkSync(f);
  const disco = new Map(); let socks = [], alarme = null, auto = null, room = null, nasceu = 0, pronto;
  const st = { blockConcurrencyWhile: f => pronto = f(), acceptWebSocket: w => socks.push(w), getWebSockets: () => socks.slice(), setWebSocketAutoResponse: p => { auto = p; }, getWebSocketAutoResponseTimestamp: w => w.ar ? new Date(w.ar) : null,
    storage: { get: async k => Array.isArray(k) ? new Map(k.filter(x => disco.has(x)).map(x => [x, copia(disco.get(x))])) : copia(disco.get(k)), put: async (k, v) => { const o = typeof k === 'string' ? { [k]: v } : k; for (const x in o) disco.set(x, copia(o[x])); }, delete: async k => disco.delete(k), setAlarm: async t => { alarme = +t; } } };
  const env = { ROOMS: { idFromName: x => x, get: () => ({ fetch: async () => ({ json: async () => [], text: async () => '{}' }) }) } };
  const viva = async () => { if (!room) { room = new Room(st, env); nasceu++; await pronto; await fl(); } return room; }, jogo = () => room.S || room.R.S, gente = S => (S.players || S.managers).length;
  const fala = async (ws, o) => { const s = JSON.stringify(o); if (s === auto.a) { ws.ar = T; return; } await (await viva()).webSocketMessage(ws, s); await fl(); };
  const cl = [], age = (c, a) => fala(c.ws, { t: 'in', q: [{ s: ++c.s, a }] });
  const entra = async (pid, create) => { const r = await viva(); await r.fetch({ url: 'https://x/room/ABCD', headers: { get: () => 'websocket' } }); const c = { ws: socks[socks.length - 1], pid, s: T }; cl.push(c); await fala(c.ws, { t: 'hello', pid, code: 'ABCD', vis: true, create }); return c; };
  // passa o tempo; sem relógio ligado por 10 s o Cloudflare tira a sala da memória
  let parado = 0; const passa = async (seg, mexe) => { for (let i = 0; i < seg * 4; i++) { T += 250; if (alarme && T >= alarme) { alarme = null; await (await viva()).alarm(); } for (const f of [...loops.values()]) f(); await fl(); if (T % 15000 === 0) for (const c of cl) if (!c.caiu) await fala(c.ws, { t: 'hb' }); if (mexe && T % 5000 === 0) await mexe(); parado = loops.size ? 0 : parado + .25; if (room && parado >= 10) room = null; } };
  const a = await entra('Ana', { name: 'Ana', team: 'Time A', look: '1.1.1.1.1.1', modo: 'comprado' }); for (const n of ['Bia', 'Caio']) await age(await entra(n), { t: 'join', name: n, team: 'Time ' + n, look: '1.1.1.1.1.1' });
  const ana = jogo().hostPid; ok(gente(jogo()) === 3, 'não entrou todo mundo'); await passa(100); ok(room && nasceu === 1, 'dormiu cedo demais');
  await passa(130); ok(!room, 'não dormiu na sala de espera'); await passa(600); const n1 = nasceu; ok(n1 > 1, 'não conferiu quem caiu');
  await age(await entra('Davi'), { t: 'join', name: 'Davi', team: 'Time D', look: '1.1.1.1.1.1' }); await passa(5); const S = jogo();
  ok(gente(S) === 4 && S.hostPid === ana && S.code === 'ABCD', 'acordou diferente'); ok(!Object.values(S.away || {}).some(Boolean) && !Object.values(S.on && !S.managers ? S.on : {}).some(x => !x), 'alguém virou ausente dormindo');
  ok(cl.every(c => c.ws.S), 'alguém ficou sem receber a sala'); ok(!S.paused, 'pausou sozinha');
  // quem criou cai com a sala dormindo: os controles passam para outra pessoa
  await passa(400); a.caiu = 1; socks = socks.filter(w => w !== a.ws); await (await viva()).webSocketClose(a.ws); await fl(); await passa(20); ok(jogo().hostPid !== ana, 'os controles ficaram com quem caiu');
  // com alguém jogando, fica acordada
  const n2 = nasceu; await passa(500, () => age(cl[1], { t: 'nada' })); ok(room && nasceu === n2, 'dormiu com gente mexendo');
  console.log('ok: dorme parada, acorda igual, fica acordada em uso'); process.exit(0);
})();
