/* ===== modo streamer: cobre na tela tudo o que dá vantagem a quem assiste =====
   Arquivo igual em todos os jogos; só a lista SEGREDOS (em segredos-lista.js) muda. Cada item: [onde, o que está escondido].
   Tocar na tampa mostra por 3 segundos (ou enquanto a pessoa digita ali dentro). */
const SEG = (() => {
  const H = document.documentElement, MS = 3000; let ate = -1, antes = null;
  const liga = () => !!(UI.streamer || UI.stream), dentro = () => { const a = document.activeElement; return !!(a && a.closest && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && SEGREDOS.some(s => a.closest(s[0]))); };
  const on = () => liga() && performance.now() > ate;
  const st = document.createElement("style");
  st.textContent = SEGREDOS.map(([s, t]) => `:where(html.stv.stv.stv ${s}){position:relative;min-height:44px}html.stv.stv.stv ${s},html.stv.stv.stv ${s} *{visibility:hidden!important}html.stv.stv.stv ${s}::after{visibility:visible!important;content:${JSON.stringify(t + ". Toque para ver por 3 s")}!important;position:absolute!important;inset:0!important;width:auto!important;height:auto!important;margin:0!important;transform:none!important;opacity:1!important;z-index:6;display:flex!important;align-items:center;justify-content:center;text-align:center;padding:6px 10px;box-sizing:border-box;border-radius:inherit;border:2px dashed #ffffff66;background:repeating-linear-gradient(45deg,#20262b 0 12px,#272e34 12px 24px)!important;color:#fff!important;font:700 14px/1.25 system-ui,Arial,sans-serif!important;letter-spacing:0;text-transform:none;text-shadow:none;-webkit-text-fill-color:#fff;cursor:pointer}`).join("\n") +
    "\nhtml.stv.stv.stv input[data-stop]{-webkit-text-security:disc}.segbt{white-space:nowrap}";
  document.head.appendChild(st);
  const desenha = () => { try { render(true); } catch (e) { } };
  function pinta() { if (liga() && performance.now() > ate - 300 && ate > 0 && dentro()) ate = performance.now() + 1200; const v = on(); H.classList.toggle("stv", v); if (v !== antes) { const p = antes !== null; antes = v; if (p) desenha(); } }
  function ver(ms) { ate = performance.now() + (ms || MS); pinta(); }
  document.addEventListener("click", e => { if (!on() || !e.target.closest) return; const b = e.target.closest("[data-seg]") || SEGREDOS.some(s => e.target.closest(s[0])); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); ver(b.dataset ? +b.dataset.seg : MS); }, true);
  setInterval(pinta, 200); setTimeout(pinta, 0);
  return { on, liga, ver, pinta, bt: (t, ms) => liga() ? `<button class="btn sm segbt" data-seg="${ms || MS}" ${on() ? "" : "disabled"}>${t || "Ver por 3 s"}</button>` : "" };
})();
