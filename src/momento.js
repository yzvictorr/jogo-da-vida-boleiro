/* ==== MOMENTOS GRANDES: cena de tela cheia para título, eliminação, traição, final, máfia e CPI (arquivo igual nos 8 jogos) ====
   momento({ k, kick, t, s, a, b, c, c2, selo, tf, itens }): k = titulo | queda | traicao | duelo | mafia | cpi; a e b = escudo ou camisa (HTML); tf = troféu 3D; itens = [{ n, s, c }] */
const MOM = { q: [], el: null, T: null, ms: { titulo: 4600, queda: 3400, traicao: 3200, duelo: 3000, mafia: 4600, cpi: 3000 } };
const MOM_CSS = `
.mom{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;overflow:hidden;cursor:pointer;color:#fff;background:#07080c;--c:#f7c948;--c2:#fff;animation:momIn .25s both;contain:strict;-webkit-tap-highlight-color:transparent}
.mom.out{opacity:0;transition:opacity .35s}.mom *{box-sizing:border-box}
.mom::before,.mom::after{content:"";position:absolute;left:0;right:0;height:9vh;background:#000;z-index:5}.mom::before{top:0;animation:momBarT .45s cubic-bezier(.2,.8,.2,1) both}.mom::after{bottom:0;animation:momBarB .45s cubic-bezier(.2,.8,.2,1) both}
.mom-bg{position:absolute;inset:-20%;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--c) 55%,#0a0c12) 0,#0a0c12 58%)}
.mom-box{position:relative;z-index:3;display:grid;justify-items:center;gap:10px;padding:11vh 18px;width:min(900px,100%);text-align:center}
.mom-st{position:relative;width:min(280px,64vw);height:min(250px,34vh);display:grid;place-items:center}
.mom-k{font:800 clamp(13px,2.2vw,18px)/1.2 var(--body,sans-serif);color:#ffe9a8;letter-spacing:.06em;animation:momUp .5s .35s both}
.mom-t{font:400 clamp(38px,9.4vw,96px)/.98 var(--display,Impact,sans-serif);margin:0;color:#fff;text-shadow:0 5px 0 rgba(0,0,0,.45);overflow-wrap:anywhere;animation:momSlam .5s .55s cubic-bezier(.2,1.5,.4,1) both}
.mom-t.g{font-size:clamp(30px,6.6vw,66px)}
.mom-s{font:600 clamp(15px,2.3vw,20px)/1.4 var(--body,sans-serif);max-width:600px;margin:0;color:#e9ecf4;animation:momUp .5s .95s both}
.mom-it{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:4px}.mom-it span{display:flex;align-items:baseline;gap:7px;padding:7px 12px;border-radius:7px;background:rgba(8,9,13,.82);border-left:5px solid var(--ic);font:700 16px var(--body,sans-serif);color:#fff;animation:momUp .45s calc(1.15s + var(--i)*.22s) both}.mom-it small{font-weight:600;font-size:13px;color:#d5d8e0}
.mom-pl{position:absolute;bottom:calc(9vh + 10px);left:0;right:0;z-index:4;text-align:center;font:600 13px var(--body,sans-serif);color:#fff;opacity:0;animation:momUp .4s 1.5s forwards;pointer-events:none}
.mom-e{display:grid;place-items:center;width:150px;height:150px}.mom-e>*{width:100%!important;height:100%!important;max-width:none;object-fit:contain}.mom-e svg,.mom-e img{width:100%;height:100%;object-fit:contain}.mom-e .crf{font-size:34px}
.mom-fl{position:absolute;inset:0;background:#fff;z-index:4;opacity:0;pointer-events:none;animation:momFl .5s .5s both}
.mom-ray{position:absolute;left:50%;top:45%;width:200vmax;height:200vmax;margin:-100vmax;background:repeating-conic-gradient(color-mix(in srgb,var(--c) 42%,transparent) 0 9deg,transparent 9deg 20deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 46%);mask:radial-gradient(circle,#000 0,transparent 46%);animation:momRot 26s linear infinite}
.mom.titulo .mom-tf{animation:momRise 1s .1s cubic-bezier(.2,.9,.25,1.15) both}.mom-tf .tf{margin:0 auto}
.mom-cf{position:absolute;inset:0;z-index:2;pointer-events:none}.mom-cf i{position:absolute;top:-4vh;width:10px;height:16px;border-radius:2px;animation:momFall linear infinite both}
.mom.queda{--c:#7a1220}.mom.queda .mom-bg{background:radial-gradient(circle at 50% 45%,#5a0d18 0,#0a0608 60%)}
.mom-hf{position:absolute;inset:0;display:grid;place-items:center}.mom-hf.l{clip-path:polygon(0 0,54% 0,44% 24%,57% 46%,42% 70%,52% 100%,0 100%);animation:momL 2.4s .8s cubic-bezier(.4,0,.8,.6) both}.mom-hf.r{clip-path:polygon(54% 0,100% 0,100% 100%,52% 100%,42% 70%,57% 46%,44% 24%);animation:momR 2.4s .8s cubic-bezier(.4,0,.8,.6) both}
.mom-ck{position:absolute;inset:0;width:100%;height:100%;z-index:2}.mom-ck path{fill:none;stroke:#fff;stroke-width:3;stroke-linejoin:round;stroke-dasharray:180;stroke-dashoffset:180;animation:momDash .3s .5s linear forwards,momOut .3s 1.1s forwards}
.mom-sl{position:absolute;z-index:3;bottom:14%;font:400 clamp(28px,7vw,46px)/1 var(--display,Impact,sans-serif);color:#ff4358;border:5px solid #ff4358;border-radius:8px;padding:8px 16px;background:rgba(10,6,8,.86);white-space:nowrap;animation:momSelo .35s 1.5s cubic-bezier(.2,1.4,.4,1) both}
.mom.shk .mom-box{animation:momShk .45s .5s both}
.mom.traicao .mom-bg{background:linear-gradient(105deg,color-mix(in srgb,var(--c) 45%,#0a0c12) 0 49.6%,#0a0608 50.4%)}
.mom-2{display:flex;align-items:center;justify-content:center;width:min(560px,92vw);gap:0}.mom.traicao .mom-st,.mom.duelo .mom-st{width:min(560px,92vw)}
.mom-2 .mom-e{width:min(170px,34vw);height:min(170px,34vw)}
.mom.traicao .mom-e.a{animation:momTa .45s .55s cubic-bezier(.3,0,.2,1) both;z-index:2}.mom.traicao .mom-e.b{animation:momTb 1.5s .6s both}
.mom-cut{position:absolute;inset:-10% -6%;width:112%;height:120%;z-index:3}.mom-cut path{fill:#ff2f47;transform-origin:50% 50%;animation:momCut .55s .55s cubic-bezier(.1,.8,.2,1) both}
.mom.duelo .mom-bg{background:linear-gradient(105deg,color-mix(in srgb,var(--c) 60%,#0a0c12) 0 49.7%,#fff 49.7% 50.3%,color-mix(in srgb,var(--c2) 60%,#0a0c12) 50.3%)}
.mom.duelo .mom-e.a{animation:momVa .55s .15s cubic-bezier(.2,1.2,.3,1) both}.mom.duelo .mom-e.b{animation:momVb .55s .15s cubic-bezier(.2,1.2,.3,1) both}.mom-x{font:400 min(76px,17vw)/1 var(--display,Impact,sans-serif);padding:0 14px;text-shadow:0 4px 0 rgba(0,0,0,.5);animation:momSelo .35s .6s both}
.mom.mafia{--c:#c4152a}.mom.mafia .mom-bg{background:radial-gradient(circle at 50% 34%,#b01226 0,#30060c 34%,#070405 66%)}.mom.mafia .mom-st{width:min(520px,94vw)}
.mom-mf{width:100%;height:100%;overflow:visible}.mom-mf>g{animation:momRise 1s both cubic-bezier(.2,.9,.3,1)}.mom-mf>g:nth-child(1){animation-delay:.35s}.mom-mf>g:nth-child(2){animation-delay:.55s}.mom-mf>g:nth-child(3){animation-delay:.1s}.mom-mf .o{animation:momEye 1.1s 1.2s both}
.mom-cf.nt i{width:44px;height:21px;border-radius:3px;background:#2f8a52;border:2px solid #bfe6c9;box-shadow:inset 0 0 0 3px #2f8a52,inset 0 0 0 30px #3fa566}
.mom.cpi{--c:#c89a3a}.mom.cpi .mom-bg{background:radial-gradient(circle at 50% 45%,#4b3716 0,#0b0906 62%)}.mom-mt{width:100%;height:100%;overflow:visible}.mom-mt .h{transform-origin:176px 150px;animation:momBat 1.5s .2s both}.mom-mt .w{fill:none;stroke:#ffe9a8;stroke-width:4;transform-origin:84px 178px;opacity:0;animation:momWav .6s .56s,momWav .6s 1.02s,momWav .8s 1.5s}
@keyframes momIn{from{opacity:0}}@keyframes momBarT{from{transform:translateY(-100%)}}@keyframes momBarB{from{transform:translateY(100%)}}@keyframes momUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes momSlam{from{opacity:0;transform:scale(2.3)}to{opacity:1;transform:none}}@keyframes momFl{0%,100%{opacity:0}18%{opacity:.75}}@keyframes momRot{to{transform:rotate(1turn)}}@keyframes momRise{from{opacity:0;transform:translateY(70%)}to{opacity:1;transform:none}}
@keyframes momFall{to{transform:translate(var(--x),112vh) rotate(var(--r))}}@keyframes momL{to{transform:translate(-46%,70%) rotate(-38deg);opacity:0}}@keyframes momR{to{transform:translate(46%,78%) rotate(34deg);opacity:0}}@keyframes momDash{to{stroke-dashoffset:0}}@keyframes momOut{to{opacity:0}}
@keyframes momSelo{from{opacity:0;transform:rotate(-7deg) scale(2.4)}to{opacity:1;transform:rotate(-7deg) scale(1)}}@keyframes momShk{0%,100%{transform:none}20%{transform:translate(-10px,6px)}40%{transform:translate(9px,-7px)}60%{transform:translate(-7px,-4px)}80%{transform:translate(5px,4px)}}
@keyframes momTa{from{transform:translateX(-26%)}to{transform:translateX(14%) rotate(6deg)}}@keyframes momTb{0%{transform:none}14%{transform:translateX(16%) rotate(12deg);filter:brightness(2.4)}100%{transform:translate(26%,16%) rotate(24deg);filter:grayscale(1) brightness(.55)}}@keyframes momCut{0%{transform:scale(0,1);opacity:1}55%{transform:none;opacity:1}100%{transform:none;opacity:0}}
@keyframes momVa{from{transform:translateX(-90vw)}}@keyframes momVb{from{transform:translateX(90vw)}}@keyframes momEye{0%{opacity:0}30%{opacity:1}45%{opacity:.2}60%,100%{opacity:1}}
@keyframes momBat{0%{transform:rotate(38deg)}24%{transform:rotate(-4deg)}38%{transform:rotate(30deg)}54%{transform:rotate(-4deg)}70%{transform:rotate(40deg)}87%,100%{transform:rotate(-4deg)}}@keyframes momWav{from{opacity:1;transform:scale(.4,.3)}to{opacity:0;transform:scale(2,1.3)}}
@media (prefers-reduced-motion:reduce){.mom,.mom *,.mom::before,.mom::after{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}.mom-cf,.mom-fl,.mom-ck,.mom-cut{display:none}.mom.queda .mom-hf{animation:none!important;clip-path:none;filter:grayscale(1)}.mom.queda .mom-hf.r{display:none}}`;
function momSom(k) {
  try {
    if (typeof UI !== "undefined" && UI && UI.mute) return; const A = MOM.ac || (MOM.ac = typeof showAC === "function" && showAC() || new (window.AudioContext || window.webkitAudioContext)()), t0 = A.currentTime + .02;
    const nota = (f, w, d, v, tp, f2) => { const o = A.createOscillator(), g = A.createGain(), t = t0 + w; o.type = tp || "triangle"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + d + .05); };
    const chi = (w, d, v, f, sobe) => { const n = Math.floor(A.sampleRate * d), b = A.createBuffer(1, n, A.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = A.createBufferSource(), p = A.createBiquadFilter(), g = A.createGain(), t = t0 + w; s.buffer = b; p.type = "bandpass"; p.frequency.value = f; p.Q.value = .7; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (sobe || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(p); p.connect(g); g.connect(A.destination); s.start(t); };
    const bum = (w, v) => { nota(130, w, .5, v || .3, "sine", 38); chi(w, .18, .16, 900); };
    if (k === "titulo") { bum(.5); [[392, .5], [523, .66], [659, .82], [784, 1], [659, 1.22], [784, 1.38]].forEach(([f, w], i) => { nota(f, w, i === 5 ? .9 : .2, .09, "sawtooth"); nota(f / 2, w, i === 5 ? .9 : .2, .07); }); chi(.5, 3.6, .13, 1100, .8); }
    if (k === "queda") { chi(.5, .25, .3, 3200); bum(.52); nota(330, .8, 1, .08, "sawtooth", 70); bum(1.5, .22); }
    if (k === "traicao") { chi(.52, .3, .3, 5200); bum(.6); [220, 233, 311].forEach(f => nota(f, .62, 1.3, .06, "sawtooth")); }
    if (k === "duelo") { chi(.05, .5, .16, 1600, .4); bum(.6); bum(.85, .22); }
    if (k === "mafia") { [73, 110, 116].forEach(f => nota(f, .1, 3, .09, "sawtooth")); bum(.55); bum(1.2, .24); bum(1.85, .24); chi(1.3, 1.6, .05, 5000, .5); }
    if (k === "cpi") [.56, 1.02, 1.5].forEach(w => { chi(w, .1, .4, 1300); nota(170, w, .18, .3, "square", 80); });
  } catch (e) { }
}
function momCena(m) {
  const E = (h, x) => `<div class="mom-e ${x || ""}">${h || ""}</div>`, chuva = (n, cl) => { const cs = ["#f7c948", "#fff", m.c || "#19c37d", "#3fa9f5", "#19c37d"]; return `<div class="mom-cf ${cl || ""}">${Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;${cl ? "" : `background:${cs[i % cs.length]};`}--x:${((Math.random() - .5) * 160).toFixed(0)}px;--r:${(Math.random() * 1000).toFixed(0)}deg;animation-delay:${(.5 + Math.random() * 1.8).toFixed(2)}s;animation-duration:${(1.9 + Math.random() * 1.6).toFixed(2)}s"></i>`).join("")}</div>`; };
  if (m.k === "titulo") return [`<div class="mom-ray"></div>${chuva(46)}`, `<div class="mom-tf">${typeof trofeu3d === "function" ? trofeu3d(m.tf || { html: m.a, c: m.c }) : E(m.a)}</div>`];
  if (m.k === "queda") return [m.nota ? chuva(16, "nt") : "", `<div class="mom-hf l">${E(m.a)}</div><div class="mom-hf r">${E(m.a)}</div><svg class="mom-ck" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M54 0L44 24L57 46L42 70L52 100"/></svg><b class="mom-sl">${m.selo || "Eliminado"}</b>`];
  if (m.k === "traicao") return ["", `<div class="mom-2">${E(m.a, "a")}${E(m.b, "b")}</div><svg class="mom-cut" viewBox="0 0 200 100" preserveAspectRatio="none"><path d="M0 88L198 6L200 10L4 94Z"/></svg>`];
  if (m.k === "duelo") return ["", `<div class="mom-2">${E(m.a, "a")}<b class="mom-x">×</b>${E(m.b, "b")}</div>`];
  if (m.k === "mafia") {
    const h = (x, s, c) => `<g><g transform="translate(${x} ${240 - 200 * s}) scale(${s})"><path d="M-74 200C-74 142-50 126-24 118L0 134L24 118C50 126 74 142 74 200Z" fill="${c}"/><path d="M-11 124L0 134L11 124L7 200H-7Z" fill="#8d1020"/><path d="M-24 118L0 134L-9 158L-34 122ZM24 118L0 134L9 158L34 122Z" fill="#000" opacity=".45"/><path d="M-27 62Q-29 114 0 118Q29 114 27 62Z" fill="#0c0607"/><path d="M-52 63Q0 80 52 63Q52 55 30 52L25 21Q12 13 0 21Q-12 13-25 21L-30 52Q-52 55-52 63Z" fill="${c}"/><path d="M-30 52Q0 62 30 52L29 43Q0 52-29 43Z" fill="#8d1020"/><g class="o" fill="#ff5266"><path d="M-19 80L-6 84L-7 88L-18 86Z"/><path d="M19 80L6 84L7 88L18 86Z"/></g></g></g>`;
    return [chuva(18, "nt"), `<svg class="mom-mf" viewBox="0 0 400 240">${h(92, .92, "#1a0c0f")}${h(308, .92, "#1a0c0f")}${h(200, 1.14, "#241115")}</svg>`];
  }
  return ["", `<svg class="mom-mt" viewBox="0 0 260 220"><ellipse class="w" cx="84" cy="178" rx="60" ry="22"/><rect x="34" y="176" width="100" height="16" rx="5" fill="#8a5a24"/><rect x="24" y="190" width="120" height="16" rx="5" fill="#5e3b15"/><g class="h"><rect x="98" y="140" width="140" height="17" rx="8" fill="#a8702f"/><rect x="56" y="112" width="56" height="62" rx="8" fill="#c08a45"/><rect x="50" y="122" width="68" height="10" fill="#f0c564"/><rect x="50" y="154" width="68" height="10" fill="#f0c564"/></g></svg>`];
}
function momento(m) { if (MOM.q.length < 3) MOM.q.push(m); if (!MOM.el) momProx(); }
function momProx() {
  const m = MOM.q.shift(); if (!m) return; const d = document;
  if (!d.getElementById("mom-css")) { const s = d.createElement("style"); s.id = "mom-css"; s.textContent = MOM_CSS; d.head.appendChild(s); }
  const el = MOM.el = d.createElement("div"), cena = momCena(m), len = String(m.t || "").replace(/<[^>]*>/g, "").length;
  el.className = `mom ${m.k} ${["queda", "cpi", "mafia"].includes(m.k) ? "shk" : ""}`; el.setAttribute("role", "status"); el.style.cssText = `${m.c ? `--c:${m.c};` : ""}${m.c2 ? `--c2:${m.c2}` : ""}`;
  el.innerHTML = `<div class="mom-bg"></div>${cena[0]}<div class="mom-fl"></div><div class="mom-box"><div class="mom-st">${cena[1]}</div>${m.kick ? `<div class="mom-k">${m.kick}</div>` : ""}<h2 class="mom-t ${len > 16 ? "g" : ""}">${m.t || ""}</h2>${m.s ? `<p class="mom-s">${m.s}</p>` : ""}${(m.itens || []).length ? `<div class="mom-it">${m.itens.map((x, i) => `<span style="--ic:${x.c || "#fff"};--i:${i}">${esc(x.n)}${x.s ? `<small>${esc(x.s)}</small>` : ""}</span>`).join("")}</div>` : ""}</div><div class="mom-pl">Toque para continuar</div>`;
  const fim = () => { if (MOM.el !== el) return; clearTimeout(MOM.T); el.classList.add("out"); setTimeout(() => { el.remove(); if (MOM.el === el) { MOM.el = null; momProx(); } }, 330); };
  el.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); fim(); }); d.body.appendChild(el); momSom(m.k);
  try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(m.k === "titulo" ? [80, 60, 80, 60, 200] : [160, 60, 60]); } catch (e) { }
  MOM.T = setTimeout(fim, (MOM.ms[m.k] || 3200) + (m.itens || []).length * 450);
}
// título no fim da partida: usa os mesmos textos da imagem do resultado
function momTitulo(x) {
  try {
    const d = shareData(); if (!d) return false; const w = S.win, eu = S.players.find(p => p.pid === MYPID);
    if (w && eu && w.side == null && (w.pid === MYPID || (w.pids || []).includes(MYPID) || (w.team != null && eu.team === w.team))) x = Object.assign({}, x, { kick: "Você é o campeão!" });
    momento(Object.assign({ k: "titulo", kick: esc(d.kick || "Campeão"), t: esc(d.winner.name), s: esc(d.reason || ""), tf: typeof trofeuDe === "function" ? trofeuDe() : null }, x || {})); return true;
  } catch (e) { return false; }
}
/* ==== /MOMENTOS GRANDES ==== */
