// quem ganhou, para o ranking da resenha: null enquanto não acabou. Legado igual, mesma colocação
const JOGO_CONTA = "vida";
function resultado(S) {
  if (S.phase !== "final" || !S.win) return null; const R = S.win.rank;
  return R.map(r => ({ pid: r.pid, nome: (P(S, r.pid) || {}).name, pos: 1 + R.filter(x => x.leg > r.leg).length }));
}
