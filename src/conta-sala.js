/* ==== conta da resenha na sala (arquivo igual nos jogos com conta; o placar.js de cada um diz quem ganhou) ====
   Quem entra logado manda o login; o servidor de contas (Worker do Prancheta) confere por uma ligação interna.
   No fim, a sala manda o resultado e recebe os pontos de cada um, que aparecem na tela em S.ctP.p. */
function contaUids(sala) { return sala.ctU = sala.ctU || sala.state.storage.get("uids").then(u => { sala.uids = u || {}; }, () => { sala.uids = {}; }); }
async function contaLiga(sala, pid, tok) {
  if (!tok || typeof tok !== "string" || tok.length > 300 || !sala.env.CONTAS) return;
  try { const q = await sala.env.CONTAS.quem(tok); if (!q) return; await contaUids(sala); if (sala.uids[pid] === q.uid) return; sala.uids[pid] = q.uid; await sala.state.storage.put("uids", sala.uids); } catch (e) { }
}
function contaFim(sala) {
  const S = sala.S, R = resultado(S), t = Date.now();
  if (!R) { if (S.ctP) { delete S.ctP; delete S.ct0; sala.commit(); } if (S.phase === "lobby") delete S.ct0; else if (!S.ct0) S.ct0 = t; return; }
  if (!sala.env.CONTAS || S.ctP && (S.ctP.p || sala.ctI || t - (sala.ctT || 0) < 8000)) return;
  if (!S.ctP) { S.ctP = { id: S.code + "-" + t.toString(36) + Math.random().toString(36).slice(2, 8), n: 0 }; sala.commit(); }
  if (!R.length || S.ct0 && t - S.ct0 < 120000 || S.ctP.n >= 5) { S.ctP.p = {}; sala.commit(); return; } // acabou sem vencedor, em menos de 2 minutos ou sem resposta: não conta
  S.ctP.n++; sala.ctT = t; sala.ctI = 1; const alvo = S.ctP;
  (async () => { await contaUids(sala); if (!R.some(p => sala.uids[p.pid])) return {}; const r = await sala.env.CONTAS.soma({ id: alvo.id, jogo: JOGO_CONTA, pl: R.map(p => Object.assign({}, p, { uid: sala.uids[p.pid] })) }); return r && r.ok ? r.p : null; })()
    .then(p => { sala.ctI = 0; if (p && sala.S && sala.S.ctP === alvo) { alvo.p = p; sala.commit(); } }, () => { sala.ctI = 0; });
}
