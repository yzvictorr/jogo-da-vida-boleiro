// "O rival quer você": sempre o rival do clube atual, no Brasil ou fora
const B = require("../src/board.js"); Object.assign(global, B, require("../src/craques.js")); const E = require("../src/engine.js");
const ok = (c, m) => { if (!c) throw new Error(m); }, Z = B.CARDS_Z, zi = Z.findIndex(z => z[0] === "O rival quer você"), pi = Z.findIndex(z => z[0] === "Clube rico do mesmo país");
const fora = [...B.CLUBS_EU, ...B.CLUBS_AR, ...B.CLUBS_US, ...B.CLUBS_CN, ...Object.values(B.RIVAL_OUT).filter(Array.isArray)];
function joga(c, heart, k) { // cai na casa de proposta com a carta k e aceita
  const S = E.newGame("T", "p0", "Ana"); E.applyAction(S, { t: "join", name: "Bia" }, "p1", 0); E.applyAction(S, { t: "start" }, "p0", 0);
  const p = S.players[0]; p.heart = heart; p.club = c[0]; p.cid = c[1]; const de = B.clubNow(p);
  ok(de[0] === c[0], "clube atual " + c[0] + " virou " + de[0]);
  const r = B.rivalClub(p); ok(r && r[1] && r[1] !== c[1], "sem rival: " + c[0]);
  const pode = !Z[k][3] || Z[k][3](p); if (!pode) return null;
  S.g.turn = "p0"; S.g.pend = { k: "choice", pid: "p0", n: Z[k][0], txt: typeof Z[k][1] === "function" ? Z[k][1](p) : Z[k][1], opts: Z[k][2].map(o => ({ n: o[0], e: o[1] })) }; S.g.step = "act"; S.g.dl = 1e9;
  const txt = S.g.pend.txt; ok(E.applyAction(S, { t: "choice", i: 0 }, "p0", 5), "não aceitou"); return { p, r, txt };
}
let n = 0; const par = {};
for (const c of [...fora, ...B.CLUBS_BR]) for (const h of [0, 1, 8]) {
  const x = joga(c, h, zi); if (!x) continue; n++; par[c[0]] = x.r[0];
  ok(x.p.club === x.r[0] && x.p.cid === x.r[1], `${c[0]} foi para ${x.p.club}, esperado ${x.r[0]}`);
  ok(x.txt.includes(x.r[0]) && x.txt.includes(c[0]), "texto " + x.txt);
  if (fora.includes(c)) ok(!B.CLUBS_BR.some(b => b[1] === x.p.cid), "voltou ao Brasil: " + c[0]);
}
for (const c of fora) for (let k = 0; k < 6; k++) { const x = joga(c, 0, pi); ok(!B.CLUBS_BR.some(b => b[1] === x.p.cid) && x.p.cid !== c[1], "mesmo país: " + c[0] + " → " + x.p.club); }
// quem joga fora (inclusive nos clubes que só aparecem como rival) disputa os títulos de lá
{ const S = E.newGame("T", "p0", "Ana"), p = S.players[0]; p.heart = 0; p.pos = B.BOARD.N.find(x => x.seg === "F1").id;
  for (const c of fora) { p.club = c[0]; p.cid = c[1]; for (let k = 0; k < 40; k++) { const x = E.titleFor(p).n; ok(!/Brasil|Libertadores|Paulista|Carioca|stadual|campeonato nacional|copa nacional/.test(x), c[0] + " ganhou " + x); } } }
ok(["Real Madrid", "Milan", "Al-Hilal", "Inter Miami"].every(c => par[c]), "faltou"); console.log("ok:", n, "propostas |", Object.entries(par).map(x => x.join(" → ")).join(", "));
