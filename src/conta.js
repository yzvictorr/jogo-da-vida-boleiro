/* ==== conta da resenha no site (arquivo igual nos jogos com conta): o login é feito uma vez, na Central ====
   O passe chega no endereço (#passe=...), vale uma vez e some na hora. GUIA.k diz qual jogo é este. */
const CONTA = { srv: "https://reconstroi-fc-salas.victor-rodrigues38.workers.dev", central: "https://central-da-resenha.vercel.app", k: GUIA.k === "prancheta" ? "rfc_tok" : "rs_tok" };
const ctLS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ""; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return ""; } };
const ctTok = () => ctLS(CONTA.k), ctEsc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
async function ctPede(rota, d) { const r = await fetch(CONTA.srv + "/conta/" + rota, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(d), signal: AbortSignal.timeout(6000) }); return r.json(); }
{ const h = new URLSearchParams(location.hash.slice(1)), p = h.get("passe");
  if (p) {
    history.replaceState(null, "", location.pathname + location.search);
    ctPede("troca", { p }).then(j => {
      if (!j.ok) return; // passe vencido: segue sem conta, e o botão de entrar continua na tela
      ctLS(CONTA.k, j.tok); ctLS("rs_eu", JSON.stringify({ n: j.name, p: j.pic }));
      if (typeof loginDone === "function") return loginDone(j.tok, j.via, j.name, j.pic);
      if (NET.ws && NET.ws.readyState === 1) srvSend({ t: "conta", tok: j.tok }); if (!UI.name && j.name) UI.name = j.name.slice(0, 14); render();
    }).catch(() => { });
  } }
function ctEu() { try { return JSON.parse(ctLS("rs_eu")) || {}; } catch (e) { return {}; } }
function ctFoto(e) { return /^(https:|data:image\/)/.test(e.p || "") ? `<img src="${ctEsc(e.p)}" alt="" referrerpolicy="no-referrer">` : `<i aria-hidden="true">${ctEsc((e.n || "?")[0].toUpperCase())}</i>`; }
const ctEntra = sala => `${CONTA.central}/?entrar=${GUIA.k}${sala ? "." + sala : ""}`;
// logado e ainda sem nome neste aparelho: começa com o nome da conta
setTimeout(() => { try { if (GUIA.k !== "prancheta" && ctTok() && !UI.name && ctEu().n) { UI.name = ctEu().n.slice(0, 14); render(); } } catch (e) { } }, 0);
// linha que vai junto do nome, na página inicial e no convite
function contaLinha() {
  const e = ctEu(), c = String(UI.invite || UI.convite || (typeof inviteCode === "function" && inviteCode()) || "").toUpperCase(), sala = /^[A-Z]{4}$/.test(c) ? c : "";
  return ctTok() ? `<div class="rsct">${ctFoto(e)}<span><b>${ctEsc(e.n || "Conta ligada")}</b>Suas partidas contam no ranking</span><button type="button" data-ct="sai">Sair</button></div>`
    : `<div class="rsct"><span><b>Conte no ranking</b>Um login vale para todos os jogos</span><a href="${ctEntra(sala)}">Entrar</a></div>`;
}
// faixa do fim da partida
function contaPontos() {
  const P = S && S.ctP; if (!P) return ""; const x = P.p && P.p[MYPID], ver = `<a href="${CONTA.central}/#placar" target="_blank" rel="noopener">Ver ranking</a>`;
  if (x && x.r !== undefined) { const f = n => n + (n === 1 ? " rodada perfeita" : " rodadas perfeitas"); return `<div class="rsct rspt"><span><b>${x.novo ? "Recorde em grupo: " : ""}${f(x.r)}</b>${x.novo ? "Ficou guardado no ranking da resenha" : `O seu recorde em grupo é ${x.b}`}</span>${ver}</div>`; }
  if (x) return `<div class="rsct rspt"><span><b>+${x} pontos</b>no ranking da resenha</span>${ver}</div>`;
  if (!ctTok()) return `<div class="rsct rspt"><span><b>Esta não contou para você</b>Entre na conta e a próxima já vale ponto</span><a href="${ctEntra(S.code)}">Entrar</a></div>`;
  return P.p ? `<div class="rsct rspt"><span><b>Esta não valeu ponto</b>Precisa ter vencedor, 2 pessoas e mais de 2 minutos</span>${ver}</div>` : `<div class="rsct rspt"><span><b>Somando os pontos</b>no ranking da resenha</span></div>`;
}
// da página inicial para a Central: leva o login junto
document.addEventListener("click", async ev => {
  const b = ev.target.closest && ev.target.closest("[data-ct=sai],a.cenbt"); if (!b) return;
  if (b.dataset.ct) { ev.stopPropagation(); ctLS(CONTA.k, null); ctLS("rs_eu", null); if (typeof contaSaiu === "function") contaSaiu(); return render(); }
  if (!ctTok() || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
  ev.preventDefault(); let q = ""; try { const j = await ctPede("passe", { t: ctTok() }); if (j.ok) q = "/#passe=" + encodeURIComponent(j.p); else if (j.err === "login") ctLS(CONTA.k, null); } catch (e) { } location.href = CONTA.central + q;
}, true);
{ const st = document.createElement("style"); st.textContent = `.rsct{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;text-align:left;font:500 14px/1.3 var(--body,inherit);background:color-mix(in srgb,currentColor 8%,transparent)}.rsct img,.rsct i{width:38px;height:38px;border-radius:50%;object-fit:cover;flex:none;display:grid;place-items:center;font:800 17px/1 inherit;font-style:normal;background:color-mix(in srgb,currentColor 18%,transparent)}.rsct span{flex:1;min-width:0}.rsct b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis}.rsct a,.rsct button{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:2px solid currentColor;border-radius:8px;background:none;color:inherit;font:700 15px/1 inherit;text-decoration:none;cursor:pointer}.rsct button{border-color:transparent;text-decoration:underline;padding:0 6px}.rsct :focus-visible{outline:3px solid currentColor;outline-offset:2px}.rspt b{font-size:18px}`; document.head.appendChild(st); }
