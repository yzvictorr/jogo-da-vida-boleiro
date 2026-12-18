/* não redesenha a tela no meio de um toque/clique (senão o botão some e o clique se perde) */
const HOLD = { down: false, pend: false, at: 0 };
function holdRender(fn) { if (HOLD.down && Date.now() - HOLD.at < 1500) { HOLD.pend = fn; return true; } return false; }
document.addEventListener("pointerdown", () => { HOLD.down = true; HOLD.at = Date.now(); }, true);
["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { HOLD.down = false; if (HOLD.pend) { const f = HOLD.pend; HOLD.pend = false; setTimeout(f, 40); } }, true));
/* ================= Jogo da Vida do Boleiro: telas e rede ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
const MYPID = store("jv_pid") || (() => { const p = "p" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); store("jv_pid", p); return p; })();
/* ---------- camisas (avatar dos jogadores): padrões de clubes de verdade, sem escudo ---------- */
// [padrão, cor 1, cor 2, cor 3, clube] · v listras verticais, h horizontais, s faixa diagonal, c faixa central, b faixa no peito, m mangas, x metades, p lisa
const AVKITS = [
  ["h", "#c8102e", "#111111", "", "Flamengo"], ["p", "#ffffff", "#111111", "", "Corinthians"], ["p", "#006437", "#ffffff", "", "Palmeiras"], ["b", "#ffffff", "#e30613", "#111111", "São Paulo"],
  ["p", "#ffffff", "#111111", "", "Santos"], ["s", "#111111", "#ffffff", "", "Vasco"], ["v", "#8a1538", "#00613c", "#ffffff", "Fluminense"], ["v", "#111111", "#ffffff", "", "Botafogo"],
  ["v", "#0d80bf", "#111111", "#ffffff", "Grêmio"], ["p", "#e30613", "#ffffff", "", "Internacional"], ["v", "#ffffff", "#111111", "", "Atlético-MG"], ["p", "#0033a0", "#ffffff", "", "Cruzeiro"],
  ["b", "#ffffff", "#0055a4", "#e30613", "Bahia"], ["h", "#d0101b", "#0b3d91", "#ffffff", "Fortaleza"], ["h", "#d71920", "#111111", "", "Sport"], ["v", "#c8102e", "#111111", "", "Athletico-PR"],
  ["v", "#111111", "#ffffff", "", "Ceará"], ["h", "#cc1010", "#111111", "", "Vitória"],
  ["p", "#ffffff", "#e8c400", "", "Real Madrid"], ["v", "#a50044", "#004d98", "", "Barcelona"], ["p", "#6cabdd", "#ffffff", "", "Manchester City"], ["p", "#c8102e", "#ffffff", "", "Liverpool"],
  ["p", "#da291c", "#111111", "", "Manchester United"], ["m", "#ef0107", "#ffffff", "", "Arsenal"], ["p", "#034694", "#ffffff", "", "Chelsea"], ["p", "#dc052d", "#ffffff", "", "Bayern"],
  ["c", "#0a1d4a", "#d0101b", "#ffffff", "PSG"], ["v", "#ffffff", "#111111", "", "Juventus"], ["v", "#d0101b", "#111111", "", "Milan"], ["v", "#0a4aa6", "#111111", "", "Inter de Milão"],
  ["p", "#fde100", "#111111", "", "Borussia Dortmund"], ["v", "#d0101b", "#ffffff", "", "Atlético de Madrid"], ["p", "#e30613", "#ffffff", "", "Benfica"], ["v", "#1d4fa8", "#ffffff", "", "Porto"]
];
const AVKITS_BR = 18; // as 18 primeiras são do Brasil
function kitIdx(av, name) { const m = /^k(\d+)$/.exec(av || ""); if (m && AVKITS[+m[1]]) return +m[1]; let h = 0; for (const c of String(name || av || "?")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % AVKITS.length; }
function kitSVG(k, txt) {
  const [pat, c1, c2, c3x] = AVKITS[k] || AVKITS[0], c3 = c3x || c2, id = "kt" + (kitSVG.n = (kitSVG.n || 0) + 1);
  const SH = "M30 12 L42 8 Q50 16 58 8 L70 12 L92 26 L82 44 L72 38 L72 92 L28 92 L28 38 L18 44 L8 26 Z";
  let d = "";
  if (pat === "v") for (let i = 1; i < 9; i += 2) d += `<rect x="${i * 11.1}" y="0" width="11.1" height="100" fill="${c3x && i % 4 === 3 ? c3 : c2}"/>`;
  if (pat === "h") for (let i = 1; i < 8; i += 2) d += `<rect x="0" y="${8 + i * 11}" width="100" height="11" fill="${c3x && i % 4 === 3 ? c3 : c2}"/>`;
  if (pat === "s") d = `<path d="M18 20 L34 8 L86 92 L70 92 Z" fill="${c2}"/>`;
  if (pat === "c") d = `<rect x="40" y="0" width="20" height="100" fill="${c2}"/>${c3x ? `<rect x="37" y="0" width="3" height="100" fill="${c3}"/><rect x="60" y="0" width="3" height="100" fill="${c3}"/>` : ""}`;
  if (pat === "b") d = c3x ? `<rect x="0" y="38" width="100" height="7" fill="${c2}"/><rect x="0" y="45" width="100" height="4" fill="#ffffff"/><rect x="0" y="49" width="100" height="7" fill="${c3}"/>` : `<rect x="0" y="40" width="100" height="16" fill="${c2}"/>`;
  if (pat === "m") d = `<path d="M70 12 L92 26 L82 44 L72 38 Z M30 12 L8 26 L18 44 L28 38 Z" fill="${c2}"/>`;
  if (pat === "x") d = `<rect x="50" y="0" width="50" height="100" fill="${c2}"/>`;
  const light = pat === "p" && /^#(f|e|6c|fd)/i.test(c1);
  const t = txt ? `<text x="50" y="75" text-anchor="middle" font-family="Archivo, Inter, sans-serif" font-weight="900" font-size="32" fill="${light ? "#111" : "#fff"}" stroke="rgba(0,0,0,.5)" stroke-width="${light ? 0 : 1.2}">${String(txt).replace(/[<>&"]/g, "")}</text>` : "";
  return `<svg class="kit" viewBox="4 4 92 92" aria-hidden="true"><defs><clipPath id="${id}"><path d="${SH}"/></clipPath></defs><path d="${SH}" fill="${c1}"/><g clip-path="url(#${id})">${d}</g><path d="M44 8 Q50 16 56 8 L58 9 Q50 22 42 9Z" fill="${pat === "p" ? c2 : "#fff"}"/><path d="${SH}" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2.5"/>${t}</svg>`;
}
function kitIni(name) { const w = String(name || "?").trim().split(/\s+/); return ((w[0] || "?")[0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); }
/* camisa de um jogador da sala (p = {av, name}) */
function AV(p) { return p ? kitSVG(kitIdx(p.av, p.name), kitIni(p.name)) : kitSVG(0, "?"); }
/* seletor de camisa da tela inicial: Brasil e Europa */
const KSHORT = { "Manchester City": "Man. City", "Manchester United": "Man. United", "Inter de Milão": "Inter", "Borussia Dortmund": "Dortmund", "Atlético de Madrid": "Atl. Madrid", "Internacional": "Inter-RS", "Athletico-PR": "Athletico" };
function kitPicker(cur, name) {
  const k = /^k\d+$/.test(cur || "") ? kitIdx(cur, name) : -1, ini = kitIni(name || "?");
  const b = i => `<button type="button" class="${i === k ? "on" : ""}" data-a="av" data-k="k${i}" title="${AVKITS[i][4]}" aria-label="Camisa do ${AVKITS[i][4]}">${kitSVG(i, ini)}<small>${KSHORT[AVKITS[i][4]] || AVKITS[i][4]}</small></button>`;
  const all = AVKITS.map((_, i) => i);
  return `<div class="kitg"><span class="kitl">🇧🇷 Brasil</span><div class="kits">${all.slice(0, AVKITS_BR).map(b).join("")}</div><span class="kitl">🇪🇺 Europa</span><div class="kits">${all.slice(AVKITS_BR).map(b).join("")}</div>${k >= 0 ? `<span class="kitsel">Você vai jogar com a camisa do <b>${AVKITS[k][4]}</b></span>` : ""}</div>`;
}

/* ---------- troca a tela sem derrubar o campo em que a pessoa está digitando ---------- */
function setApp(html, root) {
  root = root || document.getElementById("app");
  const ae = document.activeElement;
  const typing = ae && ae.id && root.contains(ae) && (ae.tagName === "TEXTAREA" || (ae.tagName === "INPUT" && /^(text|search|email|tel|url|password|)$/.test(ae.type || "")));
  if (!typing) { root.innerHTML = html; return; }
  const tmp = root.cloneNode(false); tmp.innerHTML = html;
  const nw = tmp.querySelector("#" + (window.CSS && CSS.escape ? CSS.escape(ae.id) : ae.id));
  if (!nw || nw.tagName !== ae.tagName) { root.innerHTML = html; return; }
  const sync = (o, n) => { for (const a of [...o.attributes]) if (!n.hasAttribute(a.name) && a.name !== "value") o.removeAttribute(a.name); for (const a of [...n.attributes]) if (a.name !== "value" && o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); };
  const walk = (o, n) => {
    if (o === ae) { sync(o, n); return true; }
    const nk = [...n.childNodes], ki = nk.findIndex(c => c === nw || (c.contains && c.contains(nw)));
    const ok = [...o.childNodes].find(c => c === ae || (c.contains && c.contains(ae)));
    if (ki < 0 || !ok || ok.nodeName !== nk[ki].nodeName) return false;
    for (const c of [...o.childNodes]) if (c !== ok) o.removeChild(c);
    nk.forEach((c, i) => { if (i < ki) o.insertBefore(c, ok); else if (i > ki) o.appendChild(c); });
    if (o !== root) sync(o, n);
    return walk(ok, nk[ki]);
  };
  if (!walk(root, tmp)) root.innerHTML = html;
}

const HOP = 300, SPIN = 1900;
let S = null;
// modo streamer: esconde o código da sala na tela
function codeTxt(c) { return UI.streamer ? "••••" : esc(c); }
const UI = { streamer: !!store("jv_streamer"), name: store("jv_name") || "", err: "", invite: "", rules: false, mute: !!store("jv_mute"), leaveAsk: false, tab: "mesa", fxSeen: 0 };
const NET = { ws: null, code: null, seq: Date.now(), queue: [], tries: 0, hb: null, off: 0, joined: false };

function me() { return S ? S.players.find(p => p.pid === MYPID) : null; }
function isHost() { return !!S && S.hostPid === MYPID; }
function now() { return Date.now() + (NET.off || 0); }
function pl(pid) { return (S && S.players.find(p => p.pid === pid)) || { name: "?", color: "#8d9bb4", av: "" }; }
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2600); }
function isMobile() { return window.innerWidth < 900; }
function online(pid) { return !S.on || S.on[pid] !== 0; }
function tag(pid, extra) { const p = pl(pid); return `<span class="tagw" style="--c:${p.color}"><i class="av">${AV(p)}</i>${esc(p.name)}${extra || ""}</span>`; }
function dlEl(d) { return d ? `<b class="clock num" data-dl="${d}">–</b>` : ""; }
function animDelay(t0) { return `animation-delay:${-Math.max(0, now() - t0)}ms`; }
// aparece só quando chegar a hora t1 (ex.: quando a roleta parar)
function revealAt(t1) { return `animation-delay:${Math.round(t1 - now())}ms`; }
function syncTy() { if (!S || !S.g || !S.g.ty) return; BOARD.N.forEach(n => { if (n.t0 === undefined) n.t0 = n.t; n.t = S.g.ty[n.id] || n.t0; }); }
function seg(key, cur, opts, dis) { return `<div class="seg">${opts.map(([v, t]) => `<button data-a="set" data-k="${key}" data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}" ${dis ? "disabled" : ""}>${t}</button>`).join("")}</div>`; }
function crest(cid, cls, fb) { return `<span class="crw ${cls || ""}">${fb ? `<span class="crf" style="--a:${fb[0]};--b:${fb[1]}">${esc(fb[2])}</span>` : ""}${cid ? `<img src="https://tmssl.akamaized.net/images/wappen/head/${cid}.png" alt="" loading="lazy" onerror="this.remove()">` : ""}</span>`; }
function money(v) { const a = Math.abs(v), s = v < 0 ? "−" : ""; return a >= 1000 ? `${s}R$ ${String(Math.round(a / 100) / 10).replace(".", ",")} mi` : `${s}R$ ${Math.round(a)} mil`; }
function heartOf(p) { return CLUBS_BR[p.heart] || CLUBS_BR[0]; }
function sigla(n) { return n.replace(/[^A-ZÀ-Ú]/g, "").slice(0, 3) || n.slice(0, 3).toUpperCase(); }

/* ---------- rede ---------- */
function act(a) { if (!S) return; NET.seq++; const it = { s: NET.seq, a }; NET.queue.push(it); srvSend({ t: "in", q: [it] }); return true; }
function srvUrl(code) { return String(window.CG_SERVER).replace(/^http/, "ws").replace(/\/+$/, "") + "/room/" + code; }
function srvSend(o) { try { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(o)); } catch (e) { } }
function srvConnect(code, create) {
  NET.code = code; store("jv_last", code);
  let ws; try { ws = new WebSocket(srvUrl(code)); } catch (e) { return srvRetry(); }
  NET.ws = ws;
  ws.onopen = () => { NET.tries = 0; ws.send(JSON.stringify({ t: "hello", pid: MYPID, code, create: create ? { name: UI.name } : undefined })); if (NET.queue.length) srvSend({ t: "in", q: NET.queue }); };
  ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onSrv(m); };
  ws.onclose = () => { if (NET.ws === ws) { NET.ws = null; srvRetry(); } };
  clearInterval(NET.hb); NET.hb = setInterval(() => srvSend({ t: "hb" }), 15000);
}
function srvRetry() { if (!NET.code) return; NET.tries++; setTimeout(() => { if (NET.code && !NET.ws) srvConnect(NET.code, false); }, Math.min(8000, 600 * NET.tries)); }
function onSrv(m) {
  if (m.t === "nf") { UI.err = "Sala não encontrada. Confira o código."; leaveRoom(); return; }
  if (m.t === "taken") { UI.err = "Esse código já está em uso. Tente de novo."; leaveRoom(); return; }
  if (m.t === "S") {
    const prev = S; S = m.S; if (S.now) NET.off = S.now - Date.now();
    NET.queue = NET.queue.filter(it => it.s > (S.seq || 0));
    if (S.phase === "lobby" && !me() && !NET.joined && S.players.length < 8) { NET.joined = true; act({ t: "join", name: UI.name }); }
    if (me() && store("jv_av") && (me().av || "") !== store("jv_av")) act({ t: "avatar", av: store("jv_av") });
    if (prev && prev.phase !== S.phase) window.scrollTo(0, 0);
    if (!prev) UI.fxSeen = Math.max(0, ...(S.fxl || []).map(f => f.id));
    rememberRoom(); render(); effects(prev);
  }
}
function rooms() { try { return JSON.parse(store("jv_rooms") || "[]").filter(r => Date.now() - r.t < 864e5).slice(0, 1); } catch (e) { return []; } }
// só guarda a sala que ainda está rolando; partida encerrada sai da lista de "voltar"
function rememberRoom() { if (!S || !me()) return; if (S.phase === "final") { if (rooms().some(r => r.code === S.code)) store("jv_rooms", JSON.stringify(rooms().filter(r => r.code !== S.code))); return; } store("jv_rooms", JSON.stringify([{ code: S.code, t: Date.now() }])); }
function leaveRoom() { UI.invite = ""; if (NET.ws && S && S.phase === "lobby" && me()) act({ t: "leave" }); if (NET.ws) { srvSend({ t: "bye" }); try { NET.ws.close(); } catch (e) { } } NET.ws = null; NET.code = null; NET.joined = false; NET.queue = []; S = null; store("jv_last", null); history.replaceState(null, "", location.pathname); render(); }
function newCode() { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ"; let c = ""; for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)]; return c; }
function roomLink(code) { return location.origin + location.pathname + "?sala=" + code; }
async function copyLink() { const url = roomLink(S.code); if (navigator.share && isMobile()) { try { await navigator.share({ title: "Jogo da Vida do Boleiro", text: "Bora jogar! Sala " + S.code, url }); return; } catch (e) { } } try { await navigator.clipboard.writeText(url); toast("Link da sala copiado! Manda pros amigos."); } catch (e) { toast(url); } }

/* ---------- ícones e logo ---------- */
const IC = {
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', mute: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>', exit: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
  qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 20h8M9 17h6"/>'
};
function ic(n, cls) { return `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ""}</svg>`; }
const LOGO = `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="lgv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ef0b8"/><stop offset="1" stop-color="#19a96b"/></linearGradient></defs>
<rect x="8" y="8" width="104" height="104" rx="26" fill="#0b1426" stroke="url(#lgv)" stroke-width="5"/>
<path d="M26 92 C40 92 40 70 56 70 S72 48 88 48 S94 30 94 28" fill="none" stroke="#f7c948" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/>
<circle cx="26" cy="92" r="9" fill="#19c37d"/><circle cx="56" cy="70" r="7" fill="#3fa9f5"/><circle cx="88" cy="48" r="7" fill="#ff8a3d"/>
<path d="M94 16v18" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M94 17h16l-4 5 4 5H94z" fill="#ff4d61"/></svg>`;

/* ---------- moldura ---------- */
function render() {
  if (holdRender(render)) return;
  syncTy();
  const ae = document.activeElement, keep = ae && ae.id ? { id: ae.id, s: ae.selectionStart } : null;
  const key = S ? S.phase : "home"; const changed = key !== render.key, sy = changed ? 0 : window.scrollY; render.key = key;
  const ch = document.querySelector(".chat .msgs"), atBottom = !ch || ch.scrollHeight - ch.scrollTop - ch.clientHeight < 40;
  setApp(topBar() + `<main class="wrap ${changed ? "enter" : ""}">${S ? room() : homeView()}</main>` + (UI.rules ? rulesModal() : "") + (UI.qr ? qrModal() : "") + (UI.who ? whoModal() : ""));
  if (UI.qr) drawQR();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.focus(); if (keep.s != null && el.setSelectionRange) try { el.setSelectionRange(keep.s, keep.s); } catch (e) { } } }
  window.scrollTo(0, sy);
  const ch2 = document.querySelector(".chat .msgs"); if (ch2 && atBottom) ch2.scrollTop = ch2.scrollHeight;
  mountTokens(); clocks();
}
function topBar() {
  const mob = isMobile();
  const code = S ? `<span class="chip">${mob ? "" : "Sala "}<b>${codeTxt(S.code)}</b>${mob ? "" : `<button class="btn sm ghost icb" data-a="copy">${ic("link")} Link</button>`}</span>` : "";
  const rd = S && S.phase === "game" ? `<span class="chip">Rodada <b class="num">${S.g.round}</b></span>` : "";
  return `<header class="top"><div class="wrap"><div class="brand" data-a="home">${LOGO}${S && mob ? "" : `<span>Jogo da Vida <b>do Boleiro</b></span>`}</div>${code}${mob ? "" : rd}<span class="spacer"></span>
    <button class="btn sm ghost icb ${UI.streamer ? "on" : ""}" data-a="streamer" title="Modo streamer (esconde o código da sala)">${ico(UI.streamer ? "olhox" : "olho")}</button><button class="btn sm ghost icb" data-a="mute">${ic(UI.mute ? "mute" : "sound")}</button><button class="btn sm ghost icb" data-a="rules">${ic("help")}${mob ? "" : " Regras"}</button>
    ${S ? `<button class="btn sm ${UI.leaveAsk ? "red" : "ghost"} icb" data-a="leave">${ic("exit")}${UI.leaveAsk ? " Sair mesmo?" : mob ? "" : " Sair"}</button>` : ""}</div></header>`;
}
function room() {
  const spect = !me() ? `<div class="flash" style="margin-top:14px">👀 ${S.phase === "lobby" ? "Entrando na sala..." : "A partida já começou: você está assistindo."}</div>` : "";
  if (S.phase === "lobby") return spect + lobbyView();
  if (S.phase === "final") return spect + finalView();
  return spect + gameView();
}
function chatBox() { return `<div class="card chat col"><h3>Resenha</h3><div class="msgs">${(S.chat || []).map(c => `<div><b style="color:${c.c}">${esc(c.n)}:</b> ${esc(c.txt)}</div>`).join("") || `<span class="muted small">Ninguém falou nada ainda.</span>`}</div><div class="row"><input type="text" id="chatin" maxlength="200" placeholder="Mensagem" style="flex:1" autocomplete="off"><button class="btn sm" data-a="chat">Enviar</button></div></div>`; }

/* ---------- início ---------- */
const PHASES = [["🌱", "12 anos", "Escolinha"], ["📚", "15", "Base: estudo ou só bola?"], ["❤️", "19", "Coração ou rival?"], ["✈️", "25", "Europa ou Brasil?"], ["🐪", "31", "Arábia ou elite?"], ["🏖️", "38", "Aposentadoria"]];
function inviteView() {
  return `<section class="invwrap"><div class="card col play invcard" id="jogar"><span class="kick">Você foi convidado</span><h2>Sala <b class="num">${codeTxt(UI.invite)}</b></h2><label class="f" for="nm">Seu nome<input type="text" id="nm" maxlength="16" value="${esc(UI.name)}" placeholder="Ex.: Igão" autocomplete="off" enterkeyhint="go"></label><div class="f">Sua camisa${kitPicker(store("jv_av"), UI.name)}</div><input type="hidden" id="code" value="${esc(UI.invite)}"><button class="btn gold big" data-a="join">Entrar na sala</button><div class="err">${esc(UI.err)}</div><button class="btn sm ghost" data-a="noinv">Ver o jogo ou criar outra sala</button></div></section>`;
}
function homeView() {
  if (UI.invite && !NET.code) return inviteView();
  return `<section class="hero5"><div class="hcol">
    <span class="kick">De 2 a 8 jogadores · online</span>
    <h1>Da escolinha<br>à <em>aposentadoria.</em></h1>
    <p>Você começa na peneira com 12 anos e só para aos 38. No caminho aparece proposta do rival, empresário picareta, lesão na hora errada e aquela oferta da Arábia que ninguém recusa. Quem chegar no fim com o maior <b>legado</b> leva.</p>
    <div class="row hcta"><a class="btn gold big" href="#jogar">Jogar agora</a><button class="btn big" data-a="rules">Como funciona</button></div></div>
    <div class="hpath" aria-hidden="true"><svg class="hroad" viewBox="0 0 400 420" preserveAspectRatio="none"><path d="M40 390 C 160 390 60 300 200 300 S 340 220 220 190 S 60 120 200 90 S 360 40 360 30" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="34" stroke-linecap="round"/><path d="M40 390 C 160 390 60 300 200 300 S 340 220 220 190 S 60 120 200 90 S 360 40 360 30" fill="none" stroke="#f7c948" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" class="hdash"/></svg>
      ${PHASES.map((ph, i) => `<div class="hstop s${i}" style="animation-delay:${i * 0.12}s"><i>${ph[0]}</i><div><b>${ph[1]}</b><span>${ph[2]}</span></div></div>`).join("")}</div></section>
  <div class="feat4">${[[ico("bifurca"), "4 decisões de carreira", "Cada escolha muda o salário, a fama, a torcida e o tipo de casa que você vai encontrar."], [ico("cartas"), "Mais de 70 cartas", "Hat-trick no clássico, golpe do empresário falso, capa de game, reality show, proposta da China..."], [ico("bola"), "Pênaltis contra os amigos", "Quem bate escolhe o canto em segredo, quem defende escolhe o pulo. E ainda tem cavadinha, clássico e leilão relâmpago."], [ico("coroa"), "Legado", "Dinheiro + fama + títulos + idolatria. Dá para vencer rico na Arábia ou como ídolo eterno do clube do coração."]].map(f => `<div class="ft"><i>${f[0]}</i><b>${f[1]}</b><span>${f[2]}</span></div>`).join("")}</div>
  ${UI.invite ? `<div class="flash invite" style="margin-top:18px">${ico("casa")} Você foi convidado para a sala <b>${codeTxt(UI.invite)}</b>. Coloque seu nome e clique em <b>Entrar</b>.</div>` : ""}
  <div class="card col play" id="jogar" style="margin-top:22px">
    <div class="row"><span class="pi">${ico("grupo")}</span><div><h3>Jogar online</h3><span class="muted small">Crie uma sala e mande o link para os amigos. Cada um joga no próprio celular.</span></div></div>
    <div class="grid2"><label class="f" for="nm">Seu nome<input type="text" id="nm" maxlength="16" value="${esc(UI.name)}" placeholder="Ex.: Igão" autocomplete="off"></label>
    <div class="f">Sua camisa${kitPicker(store("jv_av"), UI.name)}</div></div>
    ${window.CG_SERVER ? `<div class="row"><button class="btn gold big" data-a="create">Criar sala</button><span class="muted small">ou</span><input type="${UI.streamer ? "password" : "text"}" id="code" maxlength="4" placeholder="Código" value="${esc(UI.invite)}" style="max-width:130px;text-transform:uppercase" autocomplete="off"><button class="btn big" data-a="join">Entrar</button></div>
    ${rooms().length ? `<div class="row"><span class="small muted">Voltar para:</span>${rooms().slice(0, 3).map(r => `<button class="btn sm" data-a="rejoin" data-k="${esc(r.code)}">Sala ${codeTxt(r.code)}</button>`).join("")}</div>` : ""}`
    : `<div class="warn">O servidor das salas ainda não foi configurado nesta versão (arquivo <b>config.js</b>).</div>`}
    <div class="err">${esc(UI.err)}</div></div>`;
}

/* ---------- sala ---------- */
function lobbyView() {
  const st = S.settings, h = isHost(), dis = !h, my = me();
  const taken = {}; S.players.forEach(p => taken[p.heart] = p.pid);
  return `<section class="banner"><div><span class="kick">Sala de espera</span><h2>Sala ${codeTxt(S.code)}</h2><p>Manda o link pros amigos: quem abrir entra direto na sala.</p></div><div class="row bx"><button class="btn sm gold icb" data-a="copy">${ic("link")} ${isMobile() ? "Enviar link" : "Copiar link da sala"}</button><button class="btn sm icb" data-a="qr">${ic("qr")} QR code</button><span class="pill">${S.players.length}/8 jogadores</span></div></section>${dicaBox()}
  <div class="side"><div class="col">
    ${my ? `<div class="card col"><h3>Seu clube do coração</h3><span class="small muted">É o clube onde você começa na base. O rival dele vai te oferecer mais dinheiro lá na frente.</span>
      <div class="hearts">${CLUBS_BR.map((c, i) => { const by = taken[i], mine = by === MYPID; return `<button class="hrt ${mine ? "on" : ""}" data-a="heart" data-v="${i}" ${by && !mine ? "disabled" : ""} style="--a:${c[2]};--b:${c[3]}">${crest(c[1], "md", [c[2], c[3], sigla(c[0])])}<span>${esc(c[0])}</span>${by && !mine ? `<em>${esc(pl(by).name)}</em>` : ""}</button>`; }).join("")}</div></div>` : ""}
    <div class="card col"><h3>Opções da partida</h3><div class="grid2">
      <label class="f">Tempo por jogada${seg("tTurn", st.tTurn, [[15, "15s"], [25, "25s"], [40, "40s"]], dis)}</label>
      <label class="f">Disputa de pênaltis${seg("pens", st.pens, [[3, "3 cobranças"], [5, "5 cobranças"]], dis)}</label>
      <label class="f">Cartas de interação${seg("inter", st.inter, [[1, "Ligadas"], [0, "Desligadas"]], dis)}</label></div></div></div>
  <div class="col"><div class="card col"><div class="row"><h3>Jogadores</h3><span class="pill">${S.players.length}/8</span></div>
    <div class="people">${S.players.map(p => { const c = heartOf(p); return `<div class="${online(p.pid) ? "" : "off"}">${tag(p.pid, p.pid === S.hostPid ? " 👑" : "")}${p.pid === MYPID ? `<span class="pill you">você</span>` : ""}<span class="spacer"></span>${crest(c[1], "sm", [c[2], c[3], sigla(c[0])])}<span class="small muted">${esc(c[0])}</span>${h && p.pid !== MYPID ? `<button class="btn sm ghost" data-a="kick" data-k="${p.pid}">✕</button>` : ""}</div>`; }).join("")}</div>
    ${my ? `<div class="row"><input type="text" id="rn" maxlength="16" value="${esc(my.name)}" style="flex:1" autocomplete="off"><button class="btn sm" data-a="rename">Trocar nome</button></div>` : ""}
    ${h ? `<button class="btn gold big" data-a="start" ${S.players.length >= 2 ? "" : "disabled"}>${S.players.length >= 2 ? "Começar a carreira" : "Precisa de pelo menos 2 jogadores"}</button>` : `<div class="flash small">Esperando o anfitrião começar.</div>`}</div>
    ${chatBox()}</div></div>`;
}

/* ---------- tabuleiro ---------- */
function boardXY(n, tr) { const pad = 0.8, W = BOARD.W - 1 + pad * 2, H = BOARD.H - 0.3 + pad * 2; const x = n.x + pad, y = n.y + pad; return tr ? { x: y / H * 100, y: x / W * 100, W: H, H: W } : { x: x / W * 100, y: y / H * 100, W, H }; }
function boardSVG(tr) {
  const tyk = S && S.g && S.g.ty ? Object.values(S.g.ty).join("") : "";
  if (boardSVG.c && boardSVG.c.tr === tr && boardSVG.c.tyk === tyk) return boardSVG.c.s;
  const U = 10, pad = 0.8, W = BOARD.W - 1 + pad * 2, H = BOARD.H - 0.3 + pad * 2, VW = (tr ? H : W) * U, VH = (tr ? W : H) * U;
  const P = n => { const x = (n.x + pad) * U, y = (n.y + pad) * U; return tr ? [y, x] : [x, y]; };
  let road = "", tiles = "", bands = "", labels = "", deco = "";
  const bandN = ["Base · 12 a 17 anos", "Profissional · 17 a 22", "Consolidação · 22 a 28", "Auge · 28 a 34", "Fim de carreira · 34 a 38"];
  const SCN = [["⚽", "🥅", "👟"], ["🏟️", "📸", "🎽"], ["✈️", "🏰", "🇪🇺"], ["🏆", "🐪", "💎"], ["🏖️", "🌴", "🎙️"]];
  ROWS.forEach((r, ri) => {
    const y0 = (ri * 3 + 1 + pad) * U;
    const rect = tr ? `x="${y0 - 1.55 * U}" y="2" width="${3.1 * U}" height="${VH - 4}"` : `x="2" y="${y0 - 1.55 * U}" width="${VW - 4}" height="${3.1 * U}"`;
    bands += `<rect class="band b${ri}" ${rect} rx="${U * 0.9}" fill="url(#bg${ri})"/><rect class="bandp" ${rect} rx="${U * 0.9}" fill="url(#pt${ri})"/>`;
    labels += `<text class="bandt" ${tr ? `transform="translate(${y0 - 1.25 * U} ${VH - 8}) rotate(-90)"` : `x="${U * 0.5}" y="${y0 - 1.15 * U}"`}>${bandN[ri]}</text>`;
  });
  BOARD.N.forEach(n => n.next.forEach(m => { const a = P(n), b = P(BOARD.N[m]); const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; road += `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${(tr ? a[0] : mx).toFixed(1)} ${(tr ? my : a[1]).toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)} T${b[0].toFixed(1)} ${b[1].toFixed(1)} `; }));
  BOARD.N.forEach(n => {
    const [x, y] = P(n), T = SQ[n.t], big = n.t === "F" || n.t === "S" || n.t === "E", r = big ? 4.4 : 3.4;
    tiles += `<g class="sq t-${n.t}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="--c:${T.col}"><title>${esc(T.n)}${n.seg && SEGS[n.seg] ? " · " + SEGS[n.seg].n : ""}</title>
      ${big ? `<circle r="${r + 1.8}" class="halo"/>` : ""}<rect class="sh" x="${-r}" y="${-r + 2.1}" width="${r * 2}" height="${r * 2}" rx="${big ? r : 1.8}"/><rect class="tl" x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="${big ? r : 1.8}"/><rect class="gl" x="${-r + 0.6}" y="${-r + 0.5}" width="${r * 2 - 1.2}" height="${r * 0.9}" rx="${big ? r : 1.3}"/><g class="ti" transform="translate(${big ? -3.3 : -2.55} ${big ? -3.3 : -2.55}) scale(${big ? 0.275 : 0.2125})" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${ICO[T.i] || ""}</g>
      ${n.t === "F" ? `<text class="fkn" y="${-r - 2.2}">DECISÃO</text>` : n.t === "S" ? `<text class="fkn" y="${-r - 2.2}">INÍCIO</text>` : n.t === "E" ? `<text class="fkn" y="${-r - 2.2}">FIM</text>` : ""}</g>`;
  });
  const G1 = [["#1d6b3f", "#0f3d25"], ["#1a3466", "#0e1d3d"], ["#3b2a6b", "#1d1540"], ["#6b5212", "#3a2c08"], ["#1f6a80", "#c9a76a"]];
  const defs = `<defs>${G1.map((g, i) => `<linearGradient id="bg${i}" x1="0" y1="0" x2="${tr ? 1 : 0}" y2="${tr ? 0 : 1}"><stop offset="0" stop-color="${g[0]}" stop-opacity=".55"/><stop offset="1" stop-color="${g[1]}" stop-opacity=".55"/></linearGradient>`).join("")}
    <pattern id="pt0" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="6" height="12" fill="rgba(255,255,255,.035)"/></pattern>
    <pattern id="pt1" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r=".6" fill="rgba(255,255,255,.12)"/></pattern>
    <pattern id="pt2" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 10 L10 0" stroke="rgba(255,255,255,.05)" stroke-width=".6"/></pattern>
    <pattern id="pt3" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M4.5 1 L5.3 3.8 L8 4.5 L5.3 5.2 L4.5 8 L3.7 5.2 L1 4.5 L3.7 3.8Z" fill="rgba(255,225,127,.08)"/></pattern>
    <pattern id="pt4" width="14" height="6" patternUnits="userSpaceOnUse"><path d="M0 3 Q3.5 0 7 3 T14 3" fill="none" stroke="rgba(255,255,255,.07)" stroke-width=".6"/></pattern>
    <filter id="tsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy=".8" stdDeviation=".8" flood-opacity=".55"/></filter></defs>`;
  const s = `<svg class="bsvg" viewBox="0 0 ${VW.toFixed(0)} ${VH.toFixed(0)}" preserveAspectRatio="xMidYMid meet">${defs}${bands}${deco}<path d="${road}" class="roade"/><path d="${road}" class="road"/><path d="${road}" class="roadc"/>${labels}${tiles}</svg>`;
  boardSVG.c = { tr, s, tyk }; return s;
}
function tokPos(p) {
  const G = S.g; if (G && G.mv && G.mv.pid === p.pid && G.step === "move") {
    const el = now() - G.mv.t - SPIN; if (el < 0) return G.mv.from != null ? G.mv.from : p.pos;
    const k = Math.min(G.mv.path.length - 1, Math.floor(el / HOP)); return G.mv.path[k];
  }
  return p.pos;
}
function mountTokens() {
  const host = document.querySelector(".boardbox .plane") || document.querySelector(".boardbox"); if (!host || !S || !S.g) return;
  if (!UI.tokL) { UI.tokL = document.createElement("div"); UI.tokL.className = "toks"; }
  if (UI.tokL.parentNode !== host) host.appendChild(UI.tokL);
  placeTokens();
}
function placeTokens() {
  if (!UI.tokL || !S || !S.g) return; const tr = isMobile();
  const groups = {}; S.players.forEach(p => { if (p.pos == null) return; const pos = tokPos(p); (groups[pos] = groups[pos] || []).push(p); });
  const seen = new Set();
  Object.entries(groups).forEach(([pos, L]) => L.forEach((p, k) => {
    seen.add(p.pid); let el = UI.tokL.querySelector(`[data-p="${p.pid}"]`);
    if (!el) { el = document.createElement("div"); el.className = "tok"; el.dataset.p = p.pid; UI.tokL.appendChild(el); }
    const c = boardXY(BOARD.N[+pos], tr), off = L.length > 1 ? (k - (L.length - 1) / 2) * (tr ? 1.6 : 1.1) : 0;
    el.style.left = (c.x + (tr ? 0 : off)) + "%"; el.style.top = (c.y + (tr ? off : 0) - (L.length > 1 ? 0 : 0)) + "%";
    el.style.setProperty("--c", p.color); el.classList.toggle("turn", S.g.turn === p.pid); el.classList.toggle("ret", !!p.ret);
    const inner = `<i class="tk"><span>${AV(p)}</span></i>`; if (el.innerHTML !== inner) el.innerHTML = inner;
    const G = S.g; el.classList.toggle("hop", !!(G.mv && G.mv.pid === p.pid && G.step === "move" && now() - G.mv.t > SPIN && now() - G.mv.t < SPIN + G.mv.path.length * HOP));
  }));
  UI.tokL.querySelectorAll(".tok").forEach(el => { if (!seen.has(el.dataset.p)) el.remove(); });
  camera(tr);
}
/* câmera: segue o peão da vez (ou mostra o tabuleiro todo) */
function camera(tr) {
  const pl3 = document.querySelector(".boardbox .plane"); if (!pl3 || !S || !S.g) return;
  const follow = (UI.cam || store("jv_cam") || "seguir") === "seguir", p = S.players.find(x => x.pid === S.g.turn) || S.players[0];
  if (!follow || !p || p.pos == null) { pl3.style.setProperty("--dx", "0%"); pl3.style.setProperty("--dy", "0%"); pl3.style.setProperty("--z", "1"); return; }
  // em vez de ampliar a imagem (fica borrada), o tabuleiro é desenhado maior e desliza até o peão
  const c = boardXY(BOARD.N[tokPos(p)], tr), z = tr ? 1.75 : 1.5;
  const lim = v => Math.max(100 / z - 100, Math.min(0, v));
  pl3.style.setProperty("--dx", lim(50 / z - c.x).toFixed(2) + "%"); pl3.style.setProperty("--dy", lim(50 / z - c.y).toFixed(2) + "%"); pl3.style.setProperty("--z", z);
}
function sceneHTML(tr) {
  const pad = 0.8, W = BOARD.W - 1 + pad * 2, H = BOARD.H - 0.3 + pad * 2; let h = "";
  CENA.forEach((row, ri) => row.forEach(([k, along, side]) => {
    const yy = (ri * 3 + 1 + pad + side * 1.18) / H * 100, xx = along * 100;
    const [l, t] = tr ? [yy, xx] : [xx, yy];
    h += `<i class="prop" style="left:${l.toFixed(2)}%;top:${t.toFixed(2)}%">${propSVG(k)}</i>`;
  }));
  return `<div class="props">${h}</div>`;
}
setInterval(() => { if (S && S.g && S.g.step === "move") placeTokens(); }, 80);

/* ---------- jogo ---------- */
function gameView() {
  const G = S.g, mob = isMobile();
  const follow = (UI.cam || store("jv_cam") || "seguir") === "seguir";
  const board = `<div class="card boardcard"><div class="camrow"><span class="small muted">Câmera</span><button class="btn sm ${follow ? "gold" : ""}" data-a="cam" data-k="seguir">Seguir o peão</button><button class="btn sm ${follow ? "" : "gold"}" data-a="cam" data-k="todo">Tabuleiro todo</button></div><div class="stage3d ${mob ? "tr" : ""}"><div class="boardbox b3d ${mob ? "tr" : ""}"><div class="plane">${boardSVG(mob)}${sceneHTML(mob)}</div></div></div><div class="legend">${["c", "o", "x", "p", "t", "s", "q", "z", "l", "k"].map(k => `<span><i style="--c:${SQ[k].col}">${ico(SQ[k].i)}</i>${SQ[k].n}</span>`).join("")}</div></div>`;
  const panel = actionPanel();
  const players = `<div class="pcards">${G.order.map(pid => playerCard(P2(pid))).join("")}</div>`;
  const host = isHost() ? `<div class="row"><button class="btn sm ghost" data-a="endgame">${UI.endAsk ? "Encerrar mesmo?" : "Encerrar partida"}</button></div>` : "";
  const log = `<div class="card col"><h3>Lance a lance</h3><div class="log">${S.log.slice(-14).reverse().map(l => `<div>${esc(l.txt)}</div>`).join("")}</div></div>`;
  if (mob) {
    const tabs = `<nav class="bnav">${[["mesa", "Jogada", "dado"], ["tab", "Tabuleiro", "mapa"], ["jog", "Carreiras", "grupo"]].map(([k, n, i]) => `<button class="${UI.tab === k ? "on" : ""}" data-a="tab" data-k="${k}">${ico(i)}<span>${n}</span></button>`).join("")}</nav>`;
    return tabs + (UI.tab === "mesa" ? panel + miniMe() + board : UI.tab === "tab" ? board : players + log + chatBox() + host);
  }
  return `<div class="gview"><div class="col">${board}${players}</div><aside class="col">${panel}${log}${chatBox()}${host}</aside></div>`;
}
function P2(pid) { return S.players.find(p => p.pid === pid) || { pid, name: "?", color: "#888", money: 0, fama: 0, tit: 0, idol: 0, cards: [] }; }
function miniMe() { const p = me(); return p ? `<div class="mime">${playerCard(p, true)}</div>` : ""; }
function playerCard(p, compact) {
  const turn = S.g.turn === p.pid, segN = p.ret ? "Aposentado" : (SEGS[(BOARD.N[p.pos] || {}).seg] || {}).n || "", H = heartOf(p);
  const cl = p.cid ? crest(p.cid, "md", [H[2], H[3], sigla(p.club || "")]) : `<span class="crw md"><span class="crf esc">🌱</span></span>`;
  return `<div class="pcard ${turn ? "turn" : ""} ${p.ret ? "retd" : ""} ${online(p.pid) ? "" : "off"}" style="--c:${p.color}">
    <div class="ph">${cl}<div class="pn">${tag(p.pid)}<small>${esc(p.club || "")} · ${p.age || 12} anos</small></div><span class="spacer"></span><div class="lg"><b class="num">${p.leg || 0}</b><small>legado</small></div></div>
    <div class="pst"><span title="Dinheiro">💰 <b>${money(p.money || 0)}</b></span><span title="Títulos">🏆 <b>${p.tit || 0}</b></span><span title="Idolatria">❤️ <b>${p.idol || 0}</b></span></div>
    <div class="fbar" title="Fama"><i style="width:${p.fama || 0}%"></i><span>⭐ Fama ${p.fama || 0}</span></div>
    ${compact ? "" : `<div class="ptags"><span class="pill">${esc(segN)}</span>${p.ret ? `<span class="pill gold">🏖️ ${p.ret}º aposentado</span>` : ""}${p.skip ? `<span class="pill bad">🩹 lesionado</span>` : ""}${p.spons ? `<span class="pill ok">💼 patrocínio +${p.spons}</span>` : ""}${(p.cards || []).map(k => `<span class="pill" title="${esc(KEEP[k].d)}">${KEEP[k].ic} ${esc(KEEP[k].n)}</span>`).join("")}</div>`}
  </div>`;
}
function wheel(v, t0, spinning) {
  const n = 10, segs = Array.from({ length: n }, (_, i) => { const a0 = (i / n) * 360 - 90 - 18, a1 = a0 + 36, r = 46, rad = a => a * Math.PI / 180; const x0 = 50 + r * Math.cos(rad(a0)), y0 = 50 + r * Math.sin(rad(a0)), x1 = 50 + r * Math.cos(rad(a1)), y1 = 50 + r * Math.sin(rad(a1)); const tx = 50 + 33 * Math.cos(rad(a0 + 18)), ty = 50 + 33 * Math.sin(rad(a0 + 18)); return `<path d="M50 50 L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${i % 2 ? "#13233f" : "#1c335a"}" stroke="#0b1426" stroke-width=".6"/><text x="${tx.toFixed(2)}" y="${(ty + 3.2).toFixed(2)}" text-anchor="middle" font-size="9" font-weight="900" fill="${[1, 5, 10].includes(i + 1) ? "#f7c948" : "#fff"}" transform="rotate(${a0 + 18 + 90} ${tx.toFixed(2)} ${ty.toFixed(2)})">${i + 1}</text>`; }).join("");
  const rot = v ? -((v - 1) * 36) : 0;
  return `<div class="wheel ${spinning ? "spin" : ""}" style="--rot:${rot - 1800}deg;${spinning ? animDelay(t0) : `transform:rotate(${rot}deg)`}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#f7c948"/>${segs}<circle cx="50" cy="50" r="10" fill="#0b1426" stroke="#f7c948" stroke-width="2"/></svg></div><div class="wpin"></div>`;
}
function dlt(d) {
  const p = pl(d.pid), parts = [];
  if (d.m) parts.push(`<span class="${d.m > 0 ? "up" : "dn"}">💰 ${d.m > 0 ? "+" : ""}${money(d.m)}</span>`);
  if (d.f) parts.push(`<span class="${d.f > 0 ? "up" : "dn"}">⭐ ${d.f > 0 ? "+" : ""}${d.f}</span>`);
  if (d.t) parts.push(`<span class="up">🏆 +${d.t}</span>`);
  if (d.i) parts.push(`<span class="${d.i > 0 ? "up" : "dn"}">❤️ ${d.i > 0 ? "+" : ""}${d.i}</span>`);
  if (d.skip) parts.push(`<span class="dn">🩹 perde a vez</span>`);
  if (d.skipPay) parts.push(`<span class="dn">sem o próximo salário</span>`);
  if (d.back) parts.push(`<span class="dn">⏪ volta ${d.back}</span>`);
  if (d.spons) parts.push(`<span class="up">💼 +${d.spons} por pagamento</span>`);
  if (d.saved) parts.push(`<span class="up">${KEEP[d.saved].ic} ${esc(KEEP[d.saved].n)} usada</span>`);
  return parts.length ? `<div class="dl">${tag(d.pid)}<div>${parts.join("")}</div></div>` : "";
}
function effPreview(e) { const L = []; const sc = (SEGS[(BOARD.N[me() ? me().pos : 0] || {}).seg] || SEGS.A).sc; if (e.m) L.push(`💰 ${e.m > 0 ? "+" : ""}${money(e.m * sc)}`); if (e.f) L.push(`⭐ ${e.f > 0 ? "+" : ""}${e.f}`); if (e.i) L.push(`❤️ ${e.i > 0 ? "+" : ""}${e.i}`); if (e.t) L.push(`🏆 +${e.t}`); return L.join(" · ") || "Sem efeito"; }
const SIDES = ["Esquerda", "Meio", "Direita"];
function goalSVG(res, t0) {
  const bx = res ? [22, 50, 78][res.side] : 50, gx = res ? [26, 50, 74][res.dive] : 50;
  return `<div class="goal ${res ? (res.goal ? "isgoal" : "saved") : ""}" style="${res ? animDelay(res.t) : ""}"><svg viewBox="0 0 100 62"><rect x="6" y="6" width="88" height="44" rx="2" fill="none" stroke="#fff" stroke-width="2.4"/><g class="net" stroke="rgba(255,255,255,.22)" stroke-width=".5">${Array.from({ length: 21 }, (_, i) => `<path d="M${8 + i * 4.2} 7V49"/>`).join("")}${Array.from({ length: 10 }, (_, i) => `<path d="M7 ${9 + i * 4.3}H93"/>`).join("")}</g><rect x="0" y="50" width="100" height="12" fill="#1a7a45"/>
    <g class="kp" style="--gx:${gx - 50}px;--gr:${res ? (res.dive - 1) * 70 : 0}deg"><circle cx="50" cy="28" r="4" fill="#ffd6a8"/><rect x="44" y="32" width="12" height="13" rx="3" fill="#ff8a3d"/><path d="M44 34 L36 26 M56 34 L64 26" stroke="#ff8a3d" stroke-width="3.4" stroke-linecap="round"/><rect x="45" y="45" width="4" height="6" fill="#151515"/><rect x="51" y="45" width="4" height="6" fill="#151515"/></g>
    <g class="ball" style="--bx:${bx - 50}px;--by:${res ? -30 : 0}px"><circle cx="50" cy="56" r="3.2" fill="#fff" stroke="#151515" stroke-width=".6"/><path d="m50 54.4 1.4 1-.5 1.6h-1.8l-.5-1.6z" fill="#151515"/></g></svg>
    ${res ? `<b class="gres">${res.goal ? "GOOOL!" : "DEFENDEU!"}</b>` : ""}</div>`;
}
function penDots(X, pid) { const L = X.kicks.filter(k => k.by === pid); const n = Math.max(X.cav ? 1 : X.max, L.length); return Array.from({ length: n }, (_, i) => `<i class="${L[i] ? (L[i].goal ? "g" : "m") : ""}"></i>`).join(""); }
function cardFace(X, body, foot) {
  return `<div class="gcard d-${X.deck || X.k}" style="${animDelay(X.t0 || 0)}"><div class="gch"><span class="gci">${X.ic || "🎴"}</span><div><span class="kick">${esc(X.kick || (X.deck && SQ[X.deck] ? SQ[X.deck].n : ""))}</span><h3>${esc(X.n || "")}</h3></div></div>${body}${foot || ""}</div>`;
}
function actionPanel() {
  const G = S.g, X = G.pend, mine = G.turn === MYPID, tp = pl(G.turn);
  const head = `<div class="ahead"><span class="who">${tag(G.turn)}</span><span>${mine ? "Sua vez" : "na vez"}</span><span class="spacer"></span>${dlEl(G.dl)}</div>`;
  if (G.step === "spin" || G.step === "move") {
    const mv = G.step === "move" && G.mv, spinning = !!mv;
    return `<div class="card col apanel">${head}<div class="wbox">${wheel(mv ? G.spinV : 0, mv ? mv.t : 0, spinning)}</div>
      ${G.step === "spin" ? (mine ? `<button class="btn gold big" data-a="spin">🎡 Girar a roleta</button>` : `<div class="flash small center">${esc(tp.name)} vai girar a roleta…</div>`) : `<div class="spinres" style="${revealAt(mv.t + SPIN)}"><b class="num">${G.spinV}</b><span>${esc(tp.name)} anda ${mv.path.length} ${mv.path.length === 1 ? "casa" : "casas"}${mv.path.length < G.spinV ? " (parou na decisão)" : ""}</span></div>`}</div>`;
  }
  if (!X) return `<div class="card apanel">${head}</div>`;
  const amA = X.pid === MYPID;
  if (X.k === "card") {
    let body = `<p class="gtx">${esc(X.txt || "")}</p>`;
    if (X.spin) {
      const tEnd = X.spin.t + SPIN;
      body = `<div class="wbox sm">${wheel(X.spin.v, X.spin.t, true)}</div><div class="spinres" style="${revealAt(tEnd)}"><b class="num">${X.spin.v}</b><span>${X.need ? `precisava de ${X.need}: <b class="${X.ok ? "ok" : "bad"}">${X.ok ? "deu!" : "não deu"}</b>` : "na roleta"}</span></div><div class="reveal" style="${revealAt(tEnd + 250)}">${body}${(X.d || []).map(dlt).join("")}</div>`;
      return `<div class="card col apanel">${head}${cardFace(X, body)}${amA ? `<button class="btn gold big reveal" style="${revealAt(tEnd + 400)}" data-a="ok">Continuar</button>` : `<span class="small muted center">Esperando ${esc(pl(X.pid).name)} continuar…</span>`}</div>`;
    }
    if (X.dice) body += `<div class="dice">${X.dice.map(v => `<span class="die">${v}</span>`).join("")}${X.bonus ? `<span class="pill">+${X.bonus} fama</span>` : ""}${X.need ? `<span class="small muted">precisava de ${X.need}</span>` : ""}</div>`;
    if (X.duel) { const D = X.duel; body += `<div class="duel">${[["a", D.ra, D.ba], ["b", D.rb, D.bb]].map(([k, r, b]) => `<div class="${D.w === D[k] ? "w" : ""}">${tag(D[k])}<span class="die">${r}</span>${b ? `<small>+${b} fama</small>` : ""}<b class="num">${r + b}</b></div>`).join(`<span class="vs">x</span>`)}</div>`; }
    if (X.pens) body += `<div class="pensum">${[X.pens.a, X.pens.b].map(pid => `<div>${tag(pid)}<span class="pdots">${penDots(X.pens, pid)}</span></div>`).join("")}</div>`;
    if (X.quiz) body += `<div class="qopts">${X.quiz.opts.map((o, i) => `<span class="qo ${i === X.quiz.ans ? "ok" : i === X.quiz.pick ? "bad" : ""}">${esc(o)}</span>`).join("")}</div>`;
    if (X.bids) body += `<div class="bids">${Object.entries(X.bids).sort((a, b) => b[1] - a[1]).map(([pid, v]) => `<span>${tag(pid)} <b>${v ? money(v) : "passou"}</b></span>`).join("")}</div>`;
    body += (X.d || []).map(dlt).join("");
    return `<div class="card col apanel">${head}${cardFace(X, body)}${amA ? `<button class="btn gold big" data-a="ok">Continuar</button>` : `<span class="small muted center">Esperando ${esc(pl(X.pid).name)} continuar…</span>`}</div>`;
  }
  if (X.k === "need") {
    const pv = X.prev ? `<div class="prevres"><span>🇧🇷 Convocado! Tirou <b>${X.prev.spin.v}</b> (precisava de ${X.prev.need})</span>${dlt(X.prev.d)}</div>` : "";
    const fresh = X.prev ? `style="${revealAt(X.prev.spin.t + SPIN + 300)}"` : "";
    return `<div class="card col apanel">${head}${X.prev ? `<div class="wbox sm">${wheel(X.prev.spin.v, X.prev.spin.t, true)}</div>` : `<div class="wbox sm">${wheel(0, 0, false)}</div>`}<div class="${X.prev ? "reveal" : ""}" ${fresh}>${pv}${cardFace({ ic: X.ic, deck: X.kind === "ret" ? "E" : X.kind, n: X.n, kick: X.kind === "ret" ? "Roleta da Aposentadoria" : "Gire a roleta" }, `<p class="gtx">${esc(X.txt)}</p>${X.need ? `<div class="needbar">${Array.from({ length: 10 }, (_, i) => `<i class="${i + 1 >= X.need ? "ok" : ""}">${i + 1}</i>`).join("")}</div>` : X.kind === "ret" ? `<div class="retprz">${["⭐ Fama", "❤️ Idolatria", "💰 Dinheiro", "🏛️ Hall da Fama", "🎬 Documentário", "👑 Lenda eterna"].map(x => `<span>${x}</span>`).join("")}</div>` : ""}${X.d0 ? dlt(X.d0) : ""}`)}
      ${amA ? `<button class="btn gold big" data-a="need">🎡 Girar a roleta</button>` : `<span class="small muted center">Esperando ${esc(pl(X.pid).name)} girar…</span>`}</div></div>`;
  }
  if (X.k === "fork") return `<div class="card col apanel">${head}<div class="forkh"><span>🔀</span><div><span class="kick">Decisão de carreira</span><h3>${esc(X.n)}</h3></div></div><div class="forkopts">${X.opts.map((o, i) => `<button class="fopt" data-a="fork" data-i="${i}" ${amA ? "" : "disabled"}><b>${esc(o.n)}</b><span>${esc(o.d)}</span></button>`).join("")}</div>${amA ? "" : `<span class="small muted center">${esc(pl(X.pid).name)} está decidindo…</span>`}</div>`;
  if (X.k === "choice") return `<div class="card col apanel">${head}${cardFace({ ic: "✍️", deck: "z", n: X.n }, `<p class="gtx">${esc(X.txt)}</p>${X.emp ? `<span class="pill ok">💼 Empresário top: +50% no dinheiro</span>` : ""}`)}<div class="forkopts">${X.opts.map((o, i) => `<button class="fopt" data-a="choice" data-i="${i}" ${amA ? "" : "disabled"}><b>${esc(o.n)}</b><span>${effPreview(o.e)}</span></button>`).join("")}</div></div>`;
  if (X.k === "quiz") return `<div class="card col apanel">${head}${cardFace({ ic: "❓", deck: "q", n: "Quiz relâmpago" }, `<p class="gtx qq">${esc(X.q)}</p><div class="qopts">${X.opts.map((o, i) => `<button class="qo" data-a="quiz" data-i="${i}" ${amA ? "" : "disabled"}>${esc(o)}</button>`).join("")}</div><span class="small muted">Acertou: ⭐ +3 e dinheiro. Errou: ⭐ −1.</span>`)}</div>`;
  if (X.k === "target") return `<div class="card col apanel">${head}${cardFace({ ic: "🤝", deck: "x", n: X.card.n, kick: "Carta de interação" }, `<p class="gtx">${esc(X.card.d)}</p>`)}${amA ? `<span class="small">Escolha o adversário:</span><div class="tgts">${X.opts.map(pid => { const q = pl(pid); return `<button class="tgt" data-a="target" data-k="${pid}" style="--c:${q.color}">${tag(pid)}<small>⭐ ${q.fama} · 💰 ${money(q.money)}</small></button>`; }).join("")}</div>` : `<span class="small muted center">${esc(pl(X.pid).name)} está escolhendo o adversário…</span>`}</div>`;
  if (X.k === "pen") {
    const c = X.cur, res = X.res;
    let ctl = "";
    if (c) {
      if (c.kicker === MYPID) ctl = c.kick == null ? `<span class="small">Você bate! Escolha o canto (em segredo):</span><div class="pbtns">${SIDES.map((s, i) => `<button class="btn" data-a="kick" data-v="${i}">⚽ ${s}</button>`).join("")}</div>` : `<span class="small muted center">Chute escolhido: ${SIDES[c.kick]}. Esperando o goleiro…</span>`;
      else if (c.keeper === MYPID) ctl = c.dive == null ? `<span class="small">Você defende! Para onde pular?</span><div class="pbtns">${SIDES.map((s, i) => `<button class="btn" data-a="dive" data-v="${i}">🧤 ${s}</button>`).join("")}</div>` : `<span class="small muted center">Pulo escolhido: ${SIDES[c.dive]}. Esperando o batedor…</span>`;
      else ctl = `<span class="small muted center">${esc(pl(c.kicker).name)} bate, ${esc(pl(c.keeper).name)} defende… ${c.kick != null ? "⚽✓" : ""} ${c.dive != null ? "🧤✓" : ""}</span>`;
    }
    return `<div class="card col apanel pen">${head}<div class="forkh"><span>🥅</span><div><span class="kick">${X.cav ? "Uma cobrança, dobro em jogo" : "Disputa de pênaltis"}</span><h3>${esc(X.title)}</h3></div></div>
      <div class="pensum">${[X.a, X.b].map(pid => `<div class="${c && c.kicker === pid ? "kicking" : ""}">${tag(pid)}<span class="pdots">${penDots(X, pid)}</span><b class="num">${X.kicks.filter(k => k.by === pid && k.goal).length}</b></div>`).join("")}</div>
      ${goalSVG(res, res && res.t)}${ctl}<span class="small muted center">Em jogo: ${money(X.stake)} e fama</span></div>`;
  }
  if (X.k === "auc") {
    const mineB = X.bids[MYPID], can = X.who.includes(MYPID) && mineB == null;
    return `<div class="card col apanel">${head}${cardFace({ ic: "🔨", deck: "x", n: X.n, kick: "Leilão relâmpago" }, `<p class="gtx">${esc(X.txt)}</p><span class="small">Renda extra: +${Math.round(X.base * 0.6)} mil em todo pagamento.</span>`)}
      ${can ? `<div class="pbtns bidb">${[0, 1, 2, 4, 8].map(m => `<button class="btn ${m ? "" : "ghost"}" data-a="bid" data-v="${m}">${m ? money(m * X.base) : "Passar"}</button>`).join("")}</div>` : `<span class="small muted center">${mineB != null ? `Seu lance: ${mineB ? money(mineB) : "passou"}. ` : ""}Esperando os outros lances…</span>`}
      <div class="row wrapchips">${X.who.map(pid => `<span class="pill ${X.bids[pid] != null ? "ok" : ""}">${esc(pl(pid).name)} ${X.bids[pid] != null ? "✓" : "…"}</span>`).join("")}</div></div>`;
  }
  return `<div class="card apanel">${head}</div>`;
}

/* ---------- fim ---------- */
function finalView() {
  const w = S.win, R = w.rank, W = pl(w.pid);
  return `<section class="champ2" style="--c:${W.color}"><div class="trophy2">${ic("trophy")}</div><span class="kick">Maior legado</span><h1>${AV(W)} ${esc(W.name)}</h1><p>${esc(w.reason)}</p></section>
  <div class="card col"><h3>As carreiras</h3><div class="scroll"><table class="tbl rank2"><tr><th>#</th><th>Jogador</th><th>Último clube</th><th>Caminho</th><th>💰</th><th>⭐</th><th>🏆</th><th>❤️</th><th>Legado</th></tr>
  ${R.map((r, k) => { const p = pl(r.pid); return `<tr class="${r.pid === MYPID ? "hum" : ""}"><td class="num">${k + 1}</td><td>${tag(r.pid)}</td><td><span class="row nowrap">${r.cid ? crest(r.cid, "sm") : ""}${esc(r.club || "")}</span></td><td class="small">${(r.hist || []).map(h => SEGS[h].n).join(" → ")}</td><td class="num">${money(r.money)}</td><td class="num">${r.fama}</td><td class="num">${r.tit}</td><td class="num">${r.idol}</td><td class="num"><b>${r.leg}</b></td></tr>`; }).join("")}</table></div>
  <span class="small muted">Legado = dinheiro ÷ 40 mil + fama + 10 por título + idolatria.</span></div>
  ${isHost() ? `<button class="btn gold big" data-a="again">Jogar de novo</button>` : `<span class="muted small">O anfitrião pode começar outra partida.</span>`}`;
}

/* ---------- regras, QR ---------- */
function rulesModal() {
  return `<div class="modal" data-a="rulesclose"><div class="mbox rules" data-stop="1"><button class="btn sm ghost mx" data-a="rulesclose">${ic("x")}</button><span class="kick">Regras</span><h2>Jogo da Vida do Boleiro</h2>
    <p>Todo mundo começa com 12 anos na escolinha. Na sua vez, gire a roleta (1 a 10) e ande pelo tabuleiro. Cada casa é um momento da carreira.</p>
    <h4>As casas</h4><p>${["c", "o", "x", "p", "t", "s", "q", "z", "l", "k"].map(k => `${SQ[k].ic} <b>${SQ[k].n}</b>`).join(" · ")}. Passar por um 💰 já paga o salário da fase.</p>
    <h4>As 4 decisões</h4><p>Nas casas 🔀 você para e escolhe o caminho: faculdade ou foco total, clube do coração ou rival que paga mais, Europa cedo ou ficar no Brasil, Arábia ou elite até o fim. Cada caminho tem salário, casas e riscos diferentes.</p>
    <h4>Interação</h4><p>Nas casas 🤝 você puxa uma carta contra um adversário: disputa de pênaltis, cavadinha, clássico, treta nas redes, convocação disputada, dupla de ataque, briga no vestiário, padrinho, leilão relâmpago e outras.</p>
    <h4>Cartas guardadas</h4><p>🩺 Fisioterapeuta anula uma lesão, 🎙️ Assessoria de imprensa anula uma perda de fama, 💼 Empresário top aumenta em 50% a próxima proposta.</p>
    <h4>Como ganhar</h4><p>Quando todo mundo se aposentar, vence o maior <b>legado</b>: dinheiro ÷ 40 mil + fama + 10 por título + idolatria. Quem se aposenta primeiro ganha uma despedida mais gorda.</p></div></div>`;
}
function qrModal() { return `<div class="modal" data-a="qrclose"><div class="mbox qrbox" data-stop="1"><button class="btn sm ghost mx" data-a="qrclose">${ic("x")}</button><h3>Aponte a câmera</h3><div id="qrc" class="qrc"><span class="muted">Gerando…</span></div><b class="qrcode num">${codeTxt(S.code)}</b></div></div>`; }
function whoModal() { return ""; }
function drawQR() {
  const go = () => { const el = $("#qrc"); if (!el || !window.qrcode) return; const q = qrcode(0, "M"); q.addData(roomLink(S.code)); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); };
  if (window.qrcode) return go();
  if (!drawQR.l) { drawQR.l = 1; const sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"; sc.onload = go; document.head.appendChild(sc); }
}

/* ---------- relógios, sons, efeitos ---------- */
function clocks() { document.querySelectorAll("[data-dl]").forEach(el => { const s = Math.max(0, Math.ceil((+el.dataset.dl - now()) / 1000)); el.textContent = s; el.classList.toggle("hot", s <= 5); }); }
setInterval(clocks, 250);
function tone(f, d, type, vol, when) { try { if (UI.mute) return; const A = UI.ac || (UI.ac = new (window.AudioContext || window.webkitAudioContext)()); const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + (when || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + d + 0.05); } catch (e) { } }
const SFX = { tick: () => tone(1200, 0.03, "square", 0.04), hop: () => tone(700, 0.06, "triangle", 0.06), coin: () => { tone(988, 0.08, "square", 0.06); tone(1319, 0.2, "square", 0.06, 0.07); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, "triangle", 0.12, i * 0.09)), bad: () => { tone(220, 0.3, "sawtooth", 0.08); tone(150, 0.4, "sawtooth", 0.08, 0.12); }, whistle: () => { tone(2200, 0.2, "sine", 0.1); tone(2400, 0.35, "sine", 0.1, 0.22); }, turn: () => { tone(660, 0.12, "sine", 0.09); tone(990, 0.2, "sine", 0.09, 0.1); } };
function confetti(n) { const box = document.createElement("div"); box.className = "confetti"; const cols = ["#f7c948", "#19c37d", "#3fa9f5", "#ff4d61", "#ffffff"]; box.innerHTML = Array.from({ length: n || 90 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * cols.length)]};--x:${(Math.random() - .5) * 200}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .5}s;animation-duration:${1.8 + Math.random() * 1.4}s"></i>`).join(""); document.body.appendChild(box); setTimeout(() => box.remove(), 4000); }
function banner(html, cls) { const el = document.createElement("div"); el.className = "evb " + (cls || ""); el.innerHTML = html; document.body.appendChild(el); setTimeout(() => el.remove(), 2600); }
function effects(prev) {
  if (!S || !prev) return;
  if (S.phase === "final" && prev.phase !== "final") { setTimeout(() => { SFX.win(); confetti(140); }, 300); return; }
  const G = S.g, PG = prev.g; if (!G || !PG) return;
  if (G.step === "move" && PG.step !== "move" && G.mv) { const t0 = G.mv.t; for (let i = 0; i < 12; i++) setTimeout(SFX.tick, Math.max(0, t0 + i * 140 - now())); G.mv.path.forEach((_, i) => setTimeout(SFX.hop, Math.max(0, t0 + SPIN + i * HOP - now()))); }
  if (G.turn === MYPID && G.step === "spin" && (PG.turn !== MYPID || PG.step !== "spin")) { SFX.turn(); if (isMobile()) UI.tab = "mesa", render(); }
  (S.fxl || []).filter(f => f.id > UI.fxSeen).forEach(f => {
    UI.fxSeen = Math.max(UI.fxSeen, f.id); const p = pl(f.pid), delay = G.mv && G.step === "move" ? Math.max(0, G.mv.t + SPIN + G.mv.path.length * HOP - now()) : 0;
    setTimeout(() => {
      if (f.k === "pay") { SFX.coin(); banner(`💰 ${esc(p.name)} +${money(f.v)}`, "pay"); }
      if (f.k === "nopay") { SFX.bad(); banner(`😬 ${esc(p.name)} ficou sem salário`, "bad"); }
      if (f.k === "title") setTimeout(() => { SFX.win(); confetti(f.copa ? 160 : 70); banner(f.copa ? `🌎 ${esc(p.name)} CAMPEÃO DO MUNDO!` : `🏆 ${esc(p.name)} é campeão!`, "gold"); }, Math.max(0, (f.wait || 0) - (now() - f.t)));
      if (f.k === "ret") { SFX.win(); banner(`🏖️ ${esc(p.name)} pendurou as chuteiras (${f.n}º)`, "gold"); }
      if (f.k === "fork") banner(`🔀 ${esc(p.name)}: ${esc(SEGS[f.seg].n)}`);
      if (f.k === "skip") { SFX.bad(); banner(`🩹 ${esc(p.name)} está no departamento médico`, "bad"); }
      if (f.k === "pen") SFX.whistle();
    }, f.k === "pay" ? Math.min(delay, 1200) : delay);
  });
  const X = G.pend, PX = PG.pend;
  if (X && X.k === "pen" && X.res && (!PX || !PX.res || PX.res.t !== X.res.t)) setTimeout(() => X.res.goal ? SFX.win() : SFX.bad(), 700);
}

/* ---------- cliques ---------- */
document.addEventListener("click", e => {
  const stop = e.target.closest("[data-stop]"), el = e.target.closest("[data-a]");
  if (!el) return; if (stop && stop.classList.contains("mbox") && !stop.contains(el)) return;
  if (el.classList.contains("modal") && e.target !== el) return;
  const a = el.dataset.a, k = el.dataset.k;
  if (a !== "leave") UI.leaveAsk = false; if (a !== "endgame") UI.endAsk = false;
  const r = () => render();
  switch (a) {
    case "home": return;
    case "rules": UI.rules = true; return r(); case "rulesclose": UI.rules = false; return r();
    case "qr": UI.qr = true; return r(); case "qrclose": UI.qr = false; return r();
    case "streamer": UI.streamer = !UI.streamer; store("jv_streamer", UI.streamer ? "1" : null); toast(UI.streamer ? "Modo streamer ligado: o código da sala fica escondido." : "Modo streamer desligado."); render(); break;
    case "mute": UI.mute = !UI.mute; store("jv_mute", UI.mute ? "1" : null); return r();
    case "copy": return copyLink();
    case "tab": UI.tab = k; window.scrollTo({ top: 0 }); return r();
    case "noinv": UI.invite = ""; UI.err = ""; history.replaceState(null, "", location.pathname); return render();
    case "av": store("jv_av", k); if (S && me()) act({ t: "avatar", av: k }); return r();
    case "create": case "join": case "rejoin": {
      const n = ($("#nm") && $("#nm").value.trim()) || UI.name; if (!n) { UI.err = "Coloque seu nome."; return r(); }
      UI.name = n.slice(0, 16); store("jv_name", UI.name); UI.err = "";
      const code = a === "create" ? newCode() : a === "rejoin" ? k : ($("#code").value || "").trim().toUpperCase();
      if (!/^[A-Z]{4}$/.test(code)) { UI.err = "O código da sala tem 4 letras."; return r(); }
      history.replaceState(null, "", "?sala=" + code); srvConnect(code, a === "create"); return;
    }
    case "leave": if (!UI.leaveAsk && S && S.phase === "game" && me()) { UI.leaveAsk = true; return r(); } UI.leaveAsk = false; return leaveRoom();
    case "endgame": if (!UI.endAsk) { UI.endAsk = true; return r(); } UI.endAsk = false; return act({ t: "endgame" });
    case "set": return act({ t: "set", k, v: el.dataset.v });
    case "heart": return act({ t: "heart", v: el.dataset.v });
    case "kick": if (S.phase === "lobby") return act({ t: "kick", pid: k }); return act({ t: "kick", v: +el.dataset.v });
    case "dive": return act({ t: "dive", v: +el.dataset.v });
    case "rename": { const v = $("#rn").value.trim(); if (v) { UI.name = v; store("jv_name", v); act({ t: "rename", name: v }); } return; }
    case "start": return act({ t: "start" });
    case "again": return act({ t: "again" });
    case "chat": { const i = $("#chatin"); if (i && i.value.trim()) { act({ t: "chat", txt: i.value }); i.value = ""; } return; }
    case "spin": return act({ t: "spin" });
    case "need": return act({ t: "need" });
    case "cam": UI.cam = el.dataset.k; store("jv_cam", UI.cam); render(); return;
    case "ok": return act({ t: "ok" });
    case "fork": return act({ t: "fork", i: +el.dataset.i });
    case "choice": return act({ t: "choice", i: +el.dataset.i });
    case "quiz": return act({ t: "quiz", i: +el.dataset.i });
    case "target": return act({ t: "target", pid: k });
    case "bid": return act({ t: "bid", v: +el.dataset.v });
  }
}, true);
document.addEventListener("input", e => { if (e.target.id === "nm") UI.name = e.target.value; });
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "chatin") { e.preventDefault(); document.querySelector('[data-a="chat"]').click(); }
  if (e.key === "Escape") { UI.rules = false; UI.qr = false; render(); }
});
let rsz = 0; window.addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(() => { if (UI.tokL) UI.tokL.innerHTML = ""; render(); }, 150); });
(function boot() {
  if (!/^k\d+$/.test(store("jv_av") || "")) store("jv_av", "k" + Math.floor(Math.random() * AVKITS.length));
  const q = new URLSearchParams(location.search).get("sala");
  if (q && /^[A-Za-z]{4}$/.test(q)) { UI.invite = q.toUpperCase(); if (UI.name) srvConnect(UI.invite, false); }
  render();
  if (UI.invite && !NET.code) setTimeout(() => { const el = $("#jogar"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 200);
})();

document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "nm" && !S) { e.preventDefault(); const b = document.querySelector(UI.invite ? '[data-a="join"]' : '[data-a="create"]'); if (b) b.click(); } });
document.addEventListener("input", e => { if (e.target && e.target.id === "nm") document.querySelectorAll(".kits text").forEach(x => { x.textContent = kitIni(e.target.value || "?"); }); });

/* ---------- sons de estádio (ruído filtrado: torcida, apito de verdade, rede, dado) ---------- */
const SOM = {
  ctx() { if (UI.mute) return null; try { const A = UI.ac || (UI.ac = new (window.AudioContext || window.webkitAudioContext)()); if (A.state === "suspended") A.resume(); return A; } catch (e) { return null; } },
  buf(A) { if (SOM._b && SOM._b.sampleRate === A.sampleRate) return SOM._b; const n = A.sampleRate * 2, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return SOM._b = b; },
  noise(dur, freq, vol, when, q, type, sweep) {
    const A = SOM.ctx(); if (!A) return; const t = A.currentTime + (when || 0);
    const s = A.createBufferSource(); s.buffer = SOM.buf(A); s.loop = true;
    const f = A.createBiquadFilter(); f.type = type || "bandpass"; f.frequency.setValueAtTime(freq, t); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur); f.Q.value = q || 1;
    const g = A.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.25, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(A.destination); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  trill(f0, dur, vol, when) { // apito com "pea" vibrando
    const A = SOM.ctx(); if (!A) return; const t = A.currentTime + (when || 0);
    const o = A.createOscillator(), l = A.createOscillator(), lg = A.createGain(), g = A.createGain();
    o.type = "sine"; o.frequency.value = f0; l.frequency.value = 38; lg.gain.value = f0 * 0.06; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol, t + dur - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(A.destination); o.start(t); l.start(t); o.stop(t + dur + 0.02); l.stop(t + dur + 0.02);
    SOM.noise(dur, f0, vol * 0.5, when, 6);
  }
};
if (typeof SFX !== "undefined") {
  const old = Object.assign({}, SFX);
  SFX.whistle = () => { SOM.trill(2650, 0.22, 0.09); SOM.trill(2650, 0.5, 0.09, 0.3); };
  SFX.goal = () => { SOM.noise(0.12, 900, 0.25, 0, 1.5, "lowpass"); SOM.noise(2.4, 700, 0.22, 0.05, 0.6); SOM.noise(2.2, 1600, 0.08, 0.15, 0.8); if (old.goal) old.goal(); };
  SFX.bad = () => { SOM.noise(1.1, 520, 0.16, 0, 1.2, "bandpass", 260); if (old.bad) old.bad(); };
  SFX.dice = () => { for (let k = 0; k < 7; k++) SOM.noise(0.045, 2200 + Math.random() * 1800, 0.22, k * 0.065 + Math.random() * 0.02, 3); };
  SFX.cash = () => { SOM.noise(0.06, 5200, 0.12, 0, 4); if (old.cash) old.cash(); };
  SFX.card = () => { SOM.noise(0.12, 3000, 0.1, 0, 0.8, "highpass", 6000); };
  SFX.turn = () => { SOM.trill(2650, 0.16, 0.06); if (old.turn) setTimeout(old.turn, 120); };
  if (old.win) SFX.win = () => { SOM.noise(3.2, 650, 0.2, 0, 0.5); SOM.trill(2650, 0.25, 0.08, 0.1); SOM.trill(2650, 0.25, 0.08, 0.45); SOM.trill(2650, 0.8, 0.08, 0.8); old.win(); };
}
/* ---------- vibração no celular (segue o botão de som) e vinheta de campeão ---------- */
function buzz(p) { try { if (!UI.mute && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
(function () {
  if (typeof SFX === "undefined") return;
  const W = { turn: [70, 50, 70], round: [60], win: [120, 60, 120, 60, 240], goal: [90, 40, 90], bad: [180], take: [60, 30, 60] };
  Object.keys(W).forEach(k => { const f = SFX[k]; if (typeof f === "function") SFX[k] = function () { buzz(W[k]); return f.apply(this, arguments); }; });
})();
const VIN = { seen: null };
function vinheta() {
  if (typeof S === "undefined" || !S || S.phase !== "final" || !S.win) return;
  const w = S.win, key = (S.code || "") + ":" + (w.t || w.reason || "");
  if (VIN.seen === key) return; VIN.seen = key;
  if (w.t && Date.now() - w.t > 20000) return; // quem chegou depois não vê a vinheta
  const p = w.pid && S.players ? S.players.find(x => x.pid === w.pid) : null;
  const team = w.team != null && typeof TEAM !== "undefined" ? TEAM[w.team] : null;
  const mine = (p && p.pid === MYPID) || (team && S.players && S.players.some(x => x.pid === MYPID && x.team === w.team));
  const name = p ? p.name : team ? "Time " + team.n : "Fim de jogo";
  const cols = ["var(--acc)", "var(--acc2)", "#ffffff", "var(--acc)"];
  let conf = ""; for (let i = 0; i < 70; i++) conf += `<i style="left:${Math.random() * 100}%;background:${cols[i % 4]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;width:${6 + Math.round(Math.random() * 6)}px"></i>`;
  const el = document.createElement("div"); el.className = "vinheta";
  el.innerHTML = `<div class="vin-conf">${conf}</div><div class="vin-in"><span class="vin-k">${mine ? "Você é o campeão!" : "Fim de jogo"}</span><div class="vin-kit">${p && typeof AV === "function" ? AV(p) : "🏆"}</div><b class="vin-n">${esc(name)}</b><span class="vin-r">${esc(w.reason || "")}</span><span class="vin-tap">toque para ver o resultado</span></div>`;
  document.body.appendChild(el);
  buzz([120, 60, 120, 60, 300]);
  const close = () => { el.classList.add("out"); setTimeout(() => el.remove(), 500); };
  el.onclick = close; setTimeout(close, 4200);
}
setInterval(vinheta, 400);

/* tarja de TV: "sua vez", "começou" */
function tarja(txt, sub) {
  const el = document.createElement("div"); el.className = "tarja";
  el.innerHTML = `<b>${esc(txt)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}`;
  document.body.appendChild(el); setTimeout(() => el.classList.add("out"), 1700); setTimeout(() => el.remove(), 2200);
}
(function () { if (typeof SFX === "undefined" || typeof SFX.turn !== "function") return; const f = SFX.turn; SFX.turn = function () { tarja("Sua vez!", "o jogo está esperando você"); return f.apply(this, arguments); }; })();
const PHW = { last: null };
setInterval(() => { if (typeof S === "undefined" || !S) { PHW.last = null; return; } if (PHW.last === "lobby" && S.phase !== "lobby" && S.phase !== "final") tarja("Bola rolando!", "a partida começou"); PHW.last = S.phase; }, 300);

/* ---------- dicas na sala de espera ---------- */
const DICAS = ["Legado é dinheiro + fama + títulos + idolatria. Dá pra vencer pobre e ídolo.", "Na bifurcação, o caminho mais curto quase sempre paga menos.", "Pênalti: quem bate escolhe o canto em segredo, o goleiro escolhe o pulo.", "A proposta da Arábia rende muito dinheiro e quase nenhuma idolatria."];
function dicaTxt() { return DICAS[Math.floor(Date.now() / 7000) % DICAS.length]; }
function dicaBox() { return `<div class="dica" aria-live="polite"><span class="ld"><i></i><i></i><i></i></span><b>Enquanto a galera chega</b><span class="tx">${dicaTxt()}</span></div>`; }
setInterval(() => { const t = document.querySelector(".dica .tx"); if (t && t.textContent !== dicaTxt()) { t.textContent = dicaTxt(); t.classList.remove("in"); void t.offsetWidth; t.classList.add("in"); } }, 1000);
