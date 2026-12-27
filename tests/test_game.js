// partidas automáticas do Jogo da Vida do Boleiro (200 partidas em 4 processos ao mesmo tempo; "node test_game.js 0" roda só uma parte)
const part = process.argv[2];
if (part == null) {
  const { spawn } = require("child_process"); let bad = 0, left = 4;
  for (let i = 0; i < 4; i++) { const c = spawn(process.execPath, [__filename, String(i)]); let o = ""; c.stdout.on("data", d => o += d); c.stderr.on("data", d => o += d); c.on("close", code => { if (code) bad = 1; console.log(`--- parte ${i + 1}\n${o.trim()}`); if (!--left) { console.log(bad ? "FALHOU" : "tudo certo"); process.exit(bad); } }); }
} else run(+part);
function run(part) {
const B = require("../src/board.js"); Object.assign(global, B, require("../src/craques.js"));
const E = require("../src/engine.js");
let games = 0, stats = { turns: 0, ends: {}, kinds: {}, segs: {} }, legs = [], byT = {}, lvT = [];
for (let g = part; g < 200; g += 4) {
  const S = E.newGame("TEST", "p0", "Ana"); const n = 2 + (g % 7);
  for (let i = 1; i < n; i++) E.applyAction(S, { t: "join", name: "J" + i }, "p" + i, 0);
  if (!E.applyAction(S, { t: "start" }, "p0", 0)) throw "nao comecou";
  let t = 1000, guard = 0;
  while (S.phase === "game" && guard++ < 20000) {
    const G = S.g, X = G.pend;
    S.players.forEach((p, i) => { const k = ["fin", "fis", "men"][i % 3], c = (p.tr[k] || 0) + 1, had = p.tp, ok = E.applyAction(S, { t: "train", a: k }, p.pid, t); if (ok !== (!p.ret && c <= 3 && had >= c * 2)) throw "treino errado"; if (p.tp < 0 || p.tr[k] > 3) throw "treino fora do limite"; });
    if (X && X.k === "need" && X.kind !== "ret" && !(X.need >= 2 && X.need <= 10)) throw "need " + X.need;
    if (X) stats.kinds[X.k] = (stats.kinds[X.k] || 0) + 1;
    if (G.step === "spin") { if (Math.random() < 0.9) E.applyAction(S, { t: "spin" }, G.turn, t); stats.turns++; }
    else if (G.step === "act" && X) {
      const r = Math.random();
      if (r < 0.15) { t = G.dl + 1; E.gameTick(S, t); continue; }
      if (X.k === "card") E.applyAction(S, { t: "ok" }, X.pid, t);
      if (X.k === "need") E.applyAction(S, { t: "need" }, X.pid, t);
      if (X.k === "duel") E.applyAction(S, { t: "droll" }, X.ra == null ? X.a : X.b, t);
      if (X.k === "fork") E.applyAction(S, { t: "fork", i: Math.random() < .5 ? 0 : 1 }, X.pid, t);
      if (X.k === "choice") E.applyAction(S, { t: "choice", i: 0 }, X.pid, t);
      if (X.k === "brand") { if (new Set(X.opts.map(o => o.id)).size !== 3 || X.opts.some(o => !B.MARCAS[o.id] || !(o.l > 0 && o.r > 0))) throw "marca ruim " + JSON.stringify(X); E.applyAction(S, { t: "brand", i: X.cur && Math.random() < .3 ? -1 : Math.floor(Math.random() * 3) }, X.pid, t); }
      if (X.k === "cup") E.applyAction(S, { t: "cup", i: Math.floor(Math.random() * 3) }, X.pid, t);
      if (X.k === "quiz") E.applyAction(S, { t: "quiz", i: Math.floor(Math.random() * 4) }, X.pid, t);
      if (X.k === "target") E.applyAction(S, { t: "target", pid: X.opts[0] }, X.pid, t);
      if (X.k === "auc") X.who.forEach(w => E.applyAction(S, { t: "bid", v: [0, 1, 2, 4, 8][Math.floor(Math.random() * 5)] }, w, t));
      if (X.k === "pen") { if (X.cur) { E.applyAction(S, { t: "kick", v: Math.floor(Math.random() * 3) }, X.cur.kicker, t); if (S.g.pend && S.g.pend.cur) E.applyAction(S, { t: "dive", v: Math.floor(Math.random() * 3) }, X.cur.keeper, t); } else { t = G.dl + 1; E.gameTick(S, t); } }
    } else { t = Math.max(t, G.dl) + 1; E.gameTick(S, t); }
    global.MX = Math.max(global.MX || 0, JSON.stringify(S).length);
    // invariantes
    S.players.forEach(p => { if (!(p.pos >= 0 && p.pos < E.BOARD.N.length)) throw "pos ruim " + p.pos; if (isNaN(p.money) || isNaN(p.fama)) throw "NaN"; if (p.fama < 0 || p.fama > 100) throw "fama"; });
    const v = E.view(S, "p1"); JSON.stringify(v);
    t += 50;
  }
  if (S.phase === "final") { // rival: círculo completo e bônus só para quem ficou na frente
    if (new Set(S.players.map(p => p.rival)).size !== n || S.players.some(p => p.rival === p.pid)) throw "rival mal sorteado";
    S.players.forEach(p => { const r = E.P(S, p.rival), b = q => E.legado(q) - (q.rivW ? B.RIVAL : 0); if (!!p.rivW !== b(p) > b(r)) throw "bonus do rival errado"; });
  }
  if (S.phase === "final") { // documentário: um filme por jogador, títulos sem repetir, votos secretos até o fim
    const Fm = S.win.films; if (!Fm || Object.keys(Fm).length !== n) throw "faltou filme"; const T = Object.values(Fm).map(x => x.t); if (new Set(T).size !== n) throw "filme repetido " + T;
    Object.values(Fm).forEach(x => { if (x.ch.length < 4 || /undefined|NaN|null|você|\{[jo]\}/.test(JSON.stringify(x))) throw "filme quebrado " + JSON.stringify(x); global.FT = global.FT || {}; FT[x.id] = (FT[x.id] || 0) + 1; });
    if (n < 3 ? S.win.fv : !S.win.fv) throw "votacao";
    if (n >= 3) { const V = S.win.fv; if (E.applyAction(S, { t: "filmvote", v: "p0" }, "p0", t)) throw "votou em si"; if (E.applyAction(S, { t: "filmclose" }, "p0", t)) throw "fechou sem voto";
      for (let i = 0; i < n; i++) { if (V.res) throw "fechou cedo"; if (!E.applyAction(S, { t: "filmvote", v: i === 1 ? "p0" : "p1" }, "p" + i, t)) throw "voto"; if (i === 0 && (Object.keys(E.view(S, "p1").win.fv.v).length || E.view(S, "p1").win.fv.n !== 1)) throw "voto vazou"; }
      if (!V.res || V.res.win.join() !== "p1" || V.res.c.p1 !== n - 1) throw "resultado " + JSON.stringify(V); }
  }
  if (S.phase !== "final") throw "nao terminou " + guard + " " + JSON.stringify(S.g.step) + JSON.stringify(S.g.pend);
  S.players.forEach(p => { if (!Object.keys(S.g.cl).length) throw "clubes"; global.MT = (global.MT || 0) + (p.metas || 0); global.TT = (global.TT || 0) + p.tit; global.NP = (global.NP || 0) + 1; });
  games++; S.players.forEach((p, i) => { const b = (byT[["finalização", "físico", "mental"][i % 3]] = byT[["finalização", "físico", "mental"][i % 3]] || []); b.push(S.win.rank.find(r => r.pid === p.pid).leg); lvT.push(p.tr[["fin", "fis", "men"][i % 3]] + p.tp / 100); }); S.win.rank.forEach(r => { legs.push(r.leg); (r.hist || []).forEach(h => { stats.segs[h] = stats.segs[h] || []; stats.segs[h].push(r.leg); }); });
}
const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
console.log("ok:", games, "partidas, rodadas médias por jogador", Math.round(stats.turns / games / 5), "legado médio", avg(legs));
console.log(Object.entries(stats.segs).map(([k, v]) => k + ":" + avg(v)).join("  "));
console.log(stats.kinds); console.log("filmes:", FT, "maior sala salva:", MX);
console.log("títulos por jogador", (TT / NP).toFixed(1), "| metas de patrocínio por jogador", (MT / NP).toFixed(2));
console.log("legado por foco de treino:", Object.entries(byT).map(([k, v]) => k + " " + avg(v)).join(" | "), "| pontos que sobram", Math.round(lvT.reduce((a, b) => a + (b % 1) * 100, 0) / lvT.length));
}
