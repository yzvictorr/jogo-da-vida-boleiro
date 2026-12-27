// ninguém de monte no mesmo time: 5, 10 e 16 pessoas indo para a Europa, para a Arábia e para o rival; títulos e patrocínio do fim de carreira
const B = require("../src/board.js"); Object.assign(global, B, require("../src/craques.js")); const E = require("../src/engine.js");
const ok = (c, m) => { if (!c) throw new Error(m); };
function sala(n) { const S = E.newGame("T", "p0", "A"); for (let i = 1; i < n; i++) E.applyAction(S, { t: "join", name: "J" + i }, "p" + i, 0); E.applyAction(S, { t: "start" }, "p0", 0); return S; }
function decide(S, pid, f, i) { const F = B.FORKS[f]; S.g.turn = pid; S.g.pend = { k: "fork", pid, f, n: F.n, opts: [F.a, F.b].map(x => ({ seg: x[0], n: x[1], d: x[2] })) }; S.g.step = "act"; ok(E.applyAction(S, { t: "fork", i }, pid, 5), "decisão"); }
const maior = S => { const c = {}; S.players.forEach(p => c[p.cid] = (c[p.cid] || 0) + 1); return Math.max(...Object.values(c)); };
const R = {};
for (const n of [5, 10, 16]) for (const [nome, f, i, lim] of [["Europa", 3, 0, 2], ["Arábia", 4, 0, n > 7 ? 4 : 2], ["rival", 2, 1, n > 5 ? 5 : 3]]) {
  let pior = 0, soma = 0; for (let g = 0; g < 300; g++) { const S = sala(n); S.players.forEach(p => decide(S, p.pid, f, i)); const m = maior(S); pior = Math.max(pior, m); soma += m; if (f === 3) { const d = {}; S.players.forEach(p => d[p.cid] = (d[p.cid] || 0) + 1); ok(Object.values(d).filter(x => x > 1).length <= 1, "mais de uma dupla"); } }
  R[`${nome} ${n}`] = `${pior} (média ${(soma / 300).toFixed(1)})`; ok(pior <= lim, `${pior} de ${n} no mesmo time: ${nome}`);
}
console.log("maior número de pessoas no mesmo time:", R);
// primeiro contrato já traz a primeira marca; meta batida paga uma vez só e aumenta a renda
{ const S = sala(3), p = S.players[0]; decide(S, "p0", 2, 0); ok(E.applyAction(S, { t: "ok" }, "p0", 6) && S.g.pend.k === "brand", "sem oferta"); ok(!E.applyAction(S, { t: "brand", i: -1 }, "p0", 6) && !E.applyAction(S, { t: "brand", i: 0 }, "p1", 6), "aceitou errado");
  ok(E.applyAction(S, { t: "brand", i: 1 }, "p0", 7) && p.mk && !p.mk.ok, "assinatura"); p.mk.mt = ["tit", 1]; p.mk.b = p.tit; const seg = "D1", id = B.BOARD.N.find(x => x.seg === seg).id; p.pos = id;
  S.g.pend = { k: "need", kind: "t", pid: "p0", tn: "Brasileirão", tw: 3, need: 1, mates: [] }; S.g.step = "act"; ok(E.applyAction(S, { t: "need" }, "p0", 8), "final"); ok(p.mk.ok === 1 && p.metas === 1 && S.g.pend.d[0].mkok === p.mk.id, "meta"); }
// última dança: três taças do lugar onde a pessoa joga, e a menor é a mais fácil
for (const c of [...B.CLUBS_EU, ...B.CLUBS_AR, ...B.CLUBS_US, ...B.CLUBS_CN, ...B.CLUBS_PT, ...B.CLUBS_BR]) { const T = E.tacasDe({ cid: c[1], heart: 0 }), br = B.CLUBS_BR.includes(c); ok(T.length === 3 && T[0][1] < T[1][1] && T[1][1] < T[2][1], "taças " + c[0]); ok(br === T.some(x => /Estadual|Libertadores/.test(x[0])), "taça do lugar errado " + c[0]); ok(!/nacional/.test(T.join()), "sem nome " + c[0]); }
console.log("ok");
