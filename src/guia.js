/* ==== guia do jogo: como jogar e o que mudou (arquivo igual nos 9 jogos) ====
   Os textos ficam em guia-texto.js (const GUIA) e novidades.json (const NOVIDADES, a mais nova primeiro).
   A janela fica fora do #app: assim ela não fecha nem perde a rolagem quando a partida anda. */
const gdLS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const gdUlt = () => NOVIDADES[0] ? NOVIDADES[0].d + " " + NOVIDADES[0].t : "";
// quem nunca abriu vê a marca só nas novidades das últimas três semanas
function gdTemNova() { const n = NOVIDADES[0]; return !!n && gdLS.get("gd_nov") !== gdUlt() && Date.now() - new Date(n.d + "T12:00:00") < 21 * 864e5; }
function gdDia(d) { const [, m, x] = d.split("-"); return +x + " de " + ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][m - 1]; }
function gdNovBt() { const n = gdTemNova(); return `<button type="button" class="cenbt gdn ${n ? "nova" : ""}" data-gd="novidades" aria-label="Novidades${n ? ": tem atualização" : ""}" title="O que mudou no jogo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5v5h3.5l1 5.5h3l-1-5.5L19 19V5L9.5 9.5zM20.500 9.5v5a2.5 2.5 0 0 0 0-5z"/></svg><span>Novidades</span></button>`; }
const gdCamisa = n => `<svg class="gdc" viewBox="0 0 48 46" aria-hidden="true"><path d="M15 3L3 10l5 10 5-2.5V43h22V17.5L40 20l5-10L33 3c-3 5-15 5-18 0z"/><text x="24" y="33" text-anchor="middle">${n}</text></svg>`;
function gdRegras(k) {
  const L = GUIA.abas(), a = L.find(x => x.k === k) || L[0];
  return `${L.length > 1 ? `<div class="gdk" role="group" aria-label="${GUIA.escolha || "Modos"}">${L.map(x => `<button type="button" data-gd="aba" data-k="${x.k}" aria-pressed="${x === a}">${x.n}</button>`).join("")}</div>` : ""}
    <p class="gdo">${a.obj}</p>
    <h3>${a.tp || "Como é a sua vez"}</h3><ol class="gdp">${a.passos.map(([t, x], i) => `<li>${gdCamisa(i + 1)}<div><b>${t}</b><p>${x}</p></div></li>`).join("")}</ol>
    ${a.ex ? `<div class="gdx"><h3>${a.ex[0]}</h3>${a.ex.slice(1).map(l => Array.isArray(l) ? `<p class="gdf"><b>${l[0]}</b>${l[1]}</p>` : `<p>${l}</p>`).join("")}</div>` : ""}
    ${a.dicas ? `<h3>Para começar bem</h3><ul class="gdd">${a.dicas.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
    ${a.partes && a.partes.length ? `<h3>Regras completas</h3><div class="gdr hbody">${a.partes.map(([t, h, id]) => `<details ${id ? `data-p="${id}"` : ""}><summary>${t}</summary><div>${typeof h === "function" ? h() : h}</div></details>`).join("")}</div>` : ""}`;
}
function gdNovidades(nova) {
  return `<ol class="gdn2">${NOVIDADES.map((n, i) => `<li><time datetime="${n.d}">${gdDia(n.d)}${!i && nova ? "<em>Novo</em>" : ""}</time><h3>${n.t}</h3><ul>${n.i.map(x => `<li>${x}</li>`).join("")}</ul></li>`).join("")}</ol>`;
}
function gdAbre(aba, k, parte) {
  let d = document.getElementById("gd");
  if (!d) { d = document.createElement("dialog"); d.id = "gd"; d.addEventListener("click", e => { e.stopPropagation(); if (e.target === d) return d.close(); const b = e.target.closest("[data-gd]"); if (b) gdToque(b); }); document.body.appendChild(d); }
  const nov = aba === "novidades", nova = gdTemNova(); k = k || d.dataset.k || (GUIA.qual ? GUIA.qual() : "");
  d.innerHTML = `<div class="gdt"><h2>${GUIA.nome}</h2><button type="button" class="gdfx" data-gd="fecha" aria-label="Fechar">✕</button><div class="gda"><button type="button" data-gd="regras" aria-pressed="${!nov}">Como jogar</button><button type="button" data-gd="novidades" aria-pressed="${nov}" class="${nova && !nov ? "nova" : ""}">Novidades</button></div></div><div class="gdb" tabindex="-1">${nov ? gdNovidades(nova) : gdRegras(k)}</div>`;
  d.setAttribute("aria-label", (nov ? "Novidades: " : "Como jogar: ") + GUIA.nome); if (!d.open) d.showModal(); d.querySelector(".gdb").focus({ preventScroll: true });
  if (nov) { gdLS.set("gd_nov", gdUlt()); document.querySelectorAll(".gdn.nova").forEach(b => b.classList.remove("nova")); }
  const p = parte && d.querySelector(`details[data-p="${parte}"]`); if (p) { p.open = true; p.scrollIntoView({ block: "start" }); }
}
function gdToque(b) {
  const a = b.dataset.gd, d = document.getElementById("gd"); if (a === "fecha") return d.close();
  if (a === "aba") { d.dataset.k = b.dataset.k; gdAbre("regras", b.dataset.k); d.querySelector(`[data-gd=aba][data-k="${b.dataset.k}"]`).focus(); return; }
  gdAbre(a);
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".gdn"); if (b) { e.stopPropagation(); gdAbre("novidades"); } }, true);
{ const st = document.createElement("style"); st.textContent = `
#gd{--gb:var(--gd-bg,var(--panel,#171a22));--gi:var(--gd-ink,var(--ink,#f4f1ea));--ga:var(--gd-ac,var(--acc,#ffd23f));--gl:color-mix(in srgb,var(--gi) 18%,transparent);border:0;padding:0;margin:auto;width:min(720px,calc(100vw - 24px));max-width:none;height:min(860px,calc(100dvh - 32px));max-height:none;background:var(--gb);color:var(--gi);border-radius:14px;overflow:hidden;font:500 16px/1.5 var(--body,Archivo,system-ui,sans-serif);text-align:left}
#gd[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}#gd::backdrop{background:rgba(8,9,14,.78)}
#gd h2,#gd h3{margin:0;font-family:var(--display,var(--tit,inherit));font-weight:400;line-height:1.1;letter-spacing:0;color:var(--gi);text-transform:none;text-shadow:none}
#gd p,#gd li,#gd b,#gd summary,#gd td{color:var(--gi)}#gd button{font:inherit;color:inherit;cursor:pointer}
#gd :focus-visible{outline:3px solid var(--ga);outline-offset:2px}#gd .gdb:focus{outline:0}
.gdt{display:grid;grid-template-columns:1fr 44px;align-items:center;gap:12px;padding:16px 20px 0;border-bottom:1px solid var(--gl)}#gd .gdt h2{font-size:26px}
#gd .gdfx{width:44px;height:44px;border:0;border-radius:8px;background:color-mix(in srgb,var(--gi) 9%,transparent);font-size:18px}
.gda{grid-column:1/-1;display:flex;gap:22px}#gd .gda button{position:relative;border:0;background:none;padding:8px 0 12px;font-weight:700;opacity:.7;border-bottom:4px solid transparent}#gd .gda [aria-pressed=true]{opacity:1;border-color:var(--ga)}
#gd .gda .nova::after{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff4438;margin-left:7px;vertical-align:2px}
.gdb{overflow:auto;overscroll-behavior:contain;padding:20px 20px 40px}.gdb>*+h3{margin-top:28px!important}#gd .gdb>h3{font-size:21px;margin-bottom:12px}
.gdk{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}#gd .gdk button{min-height:42px;padding:6px 13px;border:2px solid var(--gl);border-radius:8px;background:none;font-weight:700;font-size:15px}#gd .gdk [aria-pressed=true]{background:var(--gi);color:var(--gb);border-color:var(--gi)}
#gd .gdo{margin:0;font-size:19px;line-height:1.42;font-weight:600}
.gdp{list-style:none;margin:0;padding:0;display:grid;gap:16px}.gdp>li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:14px;align-items:start}#gd .gdp b{font-size:17px;font-weight:800}#gd .gdp p{margin:2px 0 0}#gd .gdp p b{font-size:inherit}
.gdc{width:44px;height:42px}.gdc path{fill:var(--ga);stroke:var(--gi);stroke-width:2;stroke-linejoin:round}#gd .gdc text{font:800 19px var(--body,Archivo,sans-serif);fill:#fff!important;stroke:#14161c;stroke-width:4px;paint-order:stroke}
.gdx{margin-top:28px;padding:16px 18px;border-radius:10px;background:color-mix(in srgb,var(--ga) 13%,var(--gb));border:1px solid color-mix(in srgb,var(--ga) 42%,transparent)}#gd .gdx h3{font-size:19px;margin-bottom:8px}#gd .gdx p{margin:7px 0 0}
#gd .gdf{display:grid;grid-template-columns:78px minmax(0,1fr);gap:10px}#gd .gdf b{font-weight:800}
.gdd{margin:0;padding-left:20px;display:grid;gap:7px}
.gdr{border-top:1px solid var(--gl)}.gdr details{border-bottom:1px solid var(--gl)}#gd .gdr summary{padding:13px 0;font-weight:700;cursor:pointer;list-style-position:outside;margin-left:20px}.gdr details>div{padding:0 0 16px 20px}#gd .gdr p{margin:0 0 9px;font-size:15.5px}
.gdn2{list-style:none;margin:0;padding:0;display:grid;gap:26px}#gd .gdn2 h3{font-size:21px;margin:2px 0 8px}.gdn2 time{font-size:14px;font-weight:700;opacity:.8}.gdn2 em{font-style:normal;background:#d42a20;color:#fff;border-radius:4px;padding:2px 7px;margin-left:9px;font-size:13px}.gdn2 ul{margin:0;padding-left:20px;display:grid;gap:6px}
button.cenbt{border:0;cursor:pointer}.gdn{position:relative}.gdn.nova::after{content:"";position:absolute;right:3px;top:3px;width:11px;height:11px;border-radius:50%;background:#ff4438;box-shadow:0 0 0 2px var(--gd-bg,#fff)}
@media(max-width:560px){#gd{width:100vw;height:100dvh;border-radius:0}.gdt{padding:10px 16px 0}.gdb{padding:18px 16px 40px}#gd .gdo{font-size:18px}#gd .gdf{grid-template-columns:62px minmax(0,1fr)}}`; document.head.appendChild(st); }
