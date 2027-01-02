/* ---------- tabuleiro do Jogo da Vida: estrada sinuosa, casas em relevo, mapa contínuo e construções em pé ----------
   As regras continuam em board.js (BOARD). Aqui fica só o desenho: onde cada casa aparece e o que tem em volta. */
const TAB = (() => {
  const W = 240, PASSO = 76, T = k => 24 + PASSO * k, H = T(4) + 40;
  const r1 = v => Math.round(v * 10) / 10;
  const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  // mistura uma cor com branco (t > 0) ou preto (t < 0)
  const mx = (c, t) => { const n = parseInt(c.slice(1), 16), a = t < 0 ? 0 : 255, p = Math.abs(t); return "#" + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (a - v) * p).toString(16).padStart(2, "0")).join(""); };

  /* curva suave que passa pelos pontos, medida pelo comprimento */
  function curva(P) {
    const pts = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < 18; j++) { const t = j / 18, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); pts.push([f(0), f(1)]); }
    }
    pts.push(P[P.length - 1]);
    const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const len = S[S.length - 1];
    const at = s => { s = Math.max(0, Math.min(len, s)); let i = 1; while (i < S.length - 1 && S[i] < s) i++; const a = pts[i - 1], b = pts[i], t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    return { pts, len, at };
  }
  const tronco = k => {
    const t = T(k), p = k ? [[13, t - 36], [11, t - 18], [22, t - 3], [46, t - 2]] : [[18, t], [46, t - 2]];
    p.push([80, t + 4], [114, t - 4], [148, t + 4], [182, t - 4]);
    return curva(p.concat(k < 4 ? [[210, t + 1], [226, t + 15], [227, t + 33]] : [[204, t + 1], [222, t + 3]]));
  };
  const faixa = (k, baixo) => { const t = T(k); return curva(baixo ? [[227, t + 33], [220, t + 50], [203, t + 57], [172, t + 54], [138, t + 60], [104, t + 54], [70, t + 60], [40, t + 56], [23, t + 49], [13, t + 40]] : [[227, t + 33], [214, t + 24], [182, t + 19], [148, t + 26], [114, t + 19], [80, t + 26], [46, t + 20], [24, t + 26], [13, t + 40]]); };

  /* posição e desenho de cada casa */
  const POS = [], VIAS = [];
  const LARG = 5.3;
  (function monta() {
    const N = BOARD.N, seg = s => N.filter(n => n.seg === s && n.t !== "F" && n.t !== "S" && n.t !== "E");
    const casa = (n, C, s, passo) => {
      const [x, y] = C.at(s), a = [], b = []; for (let j = 0; j <= 4; j++) { const q = C.at(s + (j / 4 - 0.5) * passo * 0.9); a.push([q[0] - q[3] * LARG, q[1] + q[2] * LARG]); b.push([q[0] + q[3] * LARG, q[1] - q[2] * LARG]); }
      POS[n.id] = { x, y, poly: a.concat(b.reverse()) };
    };
    ["A", "C", "E", "G", "I"].forEach((s, k) => {
      const C = tronco(k), L = seg(s), n = L.length + (k ? 0 : 1), passo = C.len / n; VIAS.push(C);
      if (!k) casa(N.find(n => n.t === "S"), C, 0, passo);
      L.forEach((q, i) => casa(q, C, (i + (k ? 0 : 1)) * passo, passo));
      casa(k < 4 ? N.find(n => n.fork === k + 1) : N.find(n => n.t === "E"), C, C.len, passo);
      if (k < 4) [["B1", "B2"], ["D1", "D2"], ["F1", "F2"], ["H1", "H2"]][k].forEach((f, i) => { const F = faixa(k, i), M = seg(f), ps = F.len / (M.length + 1); VIAS.push(F); M.forEach((q, j) => casa(q, F, (j + 1) * ps, ps)); });
    });
  })();
  const longe = (x, y, r) => VIAS.every(v => v.pts.every(p => Math.hypot(p[0] - x, p[1] - y) > r));

  /* ---------- peças em pé: caixas vistas de frente e um pouco de cima (tampa clara + frente) ---------- */
  const cx = (x, y, w, h, d, c, ex) => `<path d="M${x} ${r1(y - h)}h${w}v${-d}h${-w}z" fill="${mx(c, .32)}"/><path d="M${x} ${r1(y - h)}h${w}v${h}h${-w}z" fill="${c}"/><path d="M${r1(x + w * .72)} ${r1(y - h)}h${r1(w * .28)}v${h}h${r1(-w * .28)}z" fill="#000" opacity=".1"/>${ex || ""}`;
  const jan = (x, y, nx, ny, dx, dy, w, h, c) => { let s = ""; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += `<path d="M${r1(x + i * dx)} ${r1(y + j * dy)}h${w}v${h}h${-w}z" fill="${Array.isArray(c) ? c[(i * 3 + j * 5) % c.length] : c}"/>`; return s; };
  const copa = (x, y, r, c) => `<path d="M${x - .5} ${y}h1v${-r}h-1z" fill="#6b4526"/><circle cx="${x}" cy="${r1(y - r * 1.55)}" r="${r}" fill="${mx(c, -.22)}"/><circle cx="${r1(x - r * .18)}" cy="${r1(y - r * 1.72)}" r="${r1(r * .8)}" fill="${c}"/><circle cx="${r1(x - r * .4)}" cy="${r1(y - r * 2)}" r="${r1(r * .36)}" fill="${mx(c, .25)}"/>`;
  const pinho = (x, y, h, neve) => { let s = `<path d="M${x - .5} ${y}h1v-2h-1z" fill="#5b3b22"/>`; [[0, 1], [.27, .8], [.52, .58]].forEach(([b, w]) => { const yy = r1(y - 1.4 - h * b * .85), ww = r1(h * .34 * w), hh = r1(h * .44); s += `<path d="M${r1(x - ww)} ${yy}L${x} ${r1(yy - hh)}L${r1(x + ww)} ${yy}z" fill="#1f6b52"/><path d="M${x} ${r1(yy - hh)}L${r1(x + ww)} ${yy}H${x}z" fill="#154d3c"/>${neve ? `<path d="M${r1(x - ww * .52)} ${r1(yy - hh * .48)}L${x} ${r1(yy - hh)}L${r1(x + ww * .52)} ${r1(yy - hh * .48)}l${r1(-ww * .28)} ${r1(hh * .13)}l${r1(-ww * .24)} ${r1(-hh * .1)}l${r1(-ww * .26)} ${r1(hh * .1)}z" fill="#fff"/>` : ""}`; }); return s; };
  const coqueiro = (x, y, h, k) => { const tx = x + (k || 2), ty = y - h; return `<path d="M${x} ${y}q${-(k || 2) * .4} ${-h * .5} ${k || 2} ${-h}" stroke="#9a6a3a" stroke-width="1.3" fill="none"/><path d="M${x + .3} ${y}q${-(k || 2) * .4} ${-h * .5} ${k || 2} ${-h}" stroke="#6e4823" stroke-width=".5" fill="none"/>` + [[-7, 1.5, "#1f8f4e"], [7, 1.5, "#177540"], [-6, 5, "#177540"], [6, 5, "#125f34"], [-4, -2.6, "#2fb066"], [4.5, -2.4, "#26a05a"]].map(([a, b, c]) => `<path d="M${tx} ${ty}q${a * .5} ${b - 4} ${a} ${b}q${-a * .55} ${-1.6} ${-a} ${-b}z" fill="${c}"/>`).join("") + `<circle cx="${tx - .8}" cy="${ty + .9}" r=".8" fill="#5b3a1c"/><circle cx="${tx + .8}" cy="${ty + 1}" r=".8" fill="#5b3a1c"/>`; };
  const casinha = (x, y, w, h, c, cx2) => cx(x, y, w, h, 2.4, c, `<path d="M${r1(x + w * .16)} ${r1(y - h * .72)}h${r1(w * .24)}v${r1(h * .3)}h${r1(-w * .24)}z" fill="#2b3a55"/><path d="M${r1(x + w * .58)} ${y}v${r1(-h * .56)}h${r1(w * .24)}v${r1(h * .56)}z" fill="${mx(c, -.45)}"/>${cx2 ? `<path d="M${r1(x + w * .55)} ${r1(y - h - 1)}v-1.9h2.8v1.9z" fill="#2b86d9"/><path d="M${r1(x + w * .55 - .2)} ${r1(y - h - 2.9)}h3.2v-.7h-3.2z" fill="#6bb6f2"/>` : ""}`);
  const placa = (l1, l2, c, vias) => { const h = vias ? 23.5 : 14.600; return `<path d="M8 ${h + 7}V${h}M36 ${h + 7}V${h}" stroke="#5b3b22" stroke-width="1.8"/><rect x="1" y="1.600" width="42" height="${h}" rx="2.600" fill="${mx(c, -.45)}"/><rect x="1" y=".4" width="42" height="${h}" rx="2.600" fill="${c}"/><rect x="2.100" y="1.500" width="39.800" height="${h - 2.2}" rx="1.700" fill="none" stroke="#fff" stroke-width=".5" opacity=".7"/><text x="22" y="7.600" class="plt" font-size="${l1.length > 11 ? 5 : 6}">${l1}</text><text x="22" y="11.900" class="plt2" font-size="3.400">${l2}</text>${vias ? vias.map((v, i) => `<rect x="3.600" y="${13.600 + i * 4.500}" width="36.800" height="3.900" rx="1.100" fill="#fff" opacity=".94"/><path d="${i ? "M5 17.500l1.400 2 1.400-2z" : "M5 16.600l1.400-2 1.400 2z"}" transform="translate(0 ${i ? 1.500 : 0})" fill="${c}"/><text x="23.200" y="${16.600 + i * 4.500}" class="plt2" font-size="2.900" style="fill:#12233f">${v}</text>`).join("") : ""}`; };
  const V = (w, h, s) => ({ w, h, s });
  const PECA = {
    morro: V(44, 27, [[2, 27, 9, 6, "#e9785a", 1], [12, 27, 8, 5, "#f2c14e"], [21, 27, 10, 6, "#4fb3a5", 1], [32, 27, 9, 5.4, "#d97bb3"], [6, 19.6, 9, 5.4, "#f0e2c4", 1], [16, 20, 8, 5.6, "#c9583f"], [25, 19.4, 9, 5.4, "#7cc6d9", 1], [10, 12.6, 8, 5, "#9ad17f"], [19, 12.4, 9, 5.4, "#f2935c", 1]].sort((a, b) => a[1] - b[1]).map(c => casinha(...c)).join("") + '<path d="M36 9l2.4-3 2.4 3-2.4 3.4z" fill="#ff4d61"/><path d="M38.4 12.4q-3 3-1 6" stroke="#fff" stroke-width=".4" fill="none"/>'),
    escola: V(34, 19, cx(3, 19, 28, 8.5, 3.6, "#f4d9a0", jan(5, 12.6, 3, 1, 3.4, 0, 2.2, 2.6, "#3f7fb8") + jan(20.6, 12.6, 3, 1, 3.4, 0, 2.2, 2.6, "#3f7fb8")) + '<path d="M12.6 9.4L17 5l4.4 4.4z" fill="#c9462f"/><path d="M13.4 19V9.2h7.2V19z" fill="#e2b768"/><circle cx="17" cy="10.4" r="1.4" fill="#fff"/><path d="M17 9.5v.9l.6.4" stroke="#222" stroke-width=".3" fill="none"/><path d="M15.4 19v-4.6h3.2V19z" fill="#7a3b22"/><path d="M17 5V.6" stroke="#ddd" stroke-width=".5"/><path d="M17 .8h5v2.8h-5z" fill="#19a34a"/><path d="M19.5 1.2l1.6 1-1.6 1-1.6-1z" fill="#ffd23f"/>'),
    trave: V(20, 13, '<path d="M2.5 13L5 5h10l2.5 8" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.75)" stroke-width=".35"/><path d="M4 13V5M7 13V5M10 13V5M13 13V5M16 13V5M3 11h14M3.4 9h13.2M4 7h12" stroke="rgba(255,255,255,.6)" stroke-width=".3"/><path d="M1.5 13V2h17v11" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>'),
    mata: V(24, 15, copa(6, 13, 4, "#4caf50") + copa(17.5, 12.6, 4.4, "#3d9b46") + copa(12, 15, 4.2, "#62c15a")),
    arvore: V(12, 13, copa(6, 13, 4.6, "#4caf50")),
    ipe: V(12, 13, copa(6, 13, 4.6, "#ffcf3f")),
    predios: V(42, 27, cx(2, 24, 9, 15, 2.6, "#5c7fb5", jan(3.4, 10.6, 3, 5, 2.4, 2.6, 1.3, 1.5, ["#ffe9a0", "#cfe4ff", "#3b5684"])) + cx(28, 24, 10, 13, 2.6, "#c2694f", jan(29.4, 12.6, 3, 4, 2.8, 2.7, 1.5, 1.5, ["#ffe9a0", "#8f4632"])) + cx(12, 26, 8, 20, 2.6, "#e9e4d6", jan(13.2, 7.8, 3, 6, 2.2, 2.8, 1.3, 1.6, ["#4f86b8", "#8fc1e6"])) + cx(20.5, 27, 8.5, 16, 2.6, "#3d5a8a", jan(21.8, 12.8, 3, 5, 2.4, 2.6, 1.4, 1.5, ["#ffe9a0", "#ffe9a0", "#2a4068"])) + '<path d="M16 3.4V0" stroke="#d33" stroke-width=".5"/>'),
    torre: V(16, 27, '<path d="M2 27L7 9V3h2v6l5 18h-3.4Q8 19 5.4 27z" fill="#8a6a4c"/><path d="M8 0v3M5.8 12h4.4M4.2 17.4h7.6" stroke="#6b4f36" stroke-width="1.3"/><path d="M8 9l6 18h-3.4Q9.800 21 8 21z" fill="#000" opacity=".16"/><path d="M6.500 10l2.500 3M9.500 10L7 13M5.200 15l4.500 2.500M10.800 15l-4.500 2.500" stroke="#b08d69" stroke-width=".5"/>'),
    relogio: V(13, 27, cx(3, 27, 7, 18, 0, "#cbb385", jan(4.300, 17, 2, 3, 3, 3, 1.300, 2, "#8d7449")) + '<path d="M2.300 9h8.400v-1.200H2.300z" fill="#e6d3a8"/><circle cx="6.500" cy="12.300" r="2.500" fill="#fff" stroke="#8d7449" stroke-width=".5"/><path d="M6.500 10.800v1.500l1.200.700" stroke="#222" stroke-width=".4" fill="none"/><path d="M2.700 7.800L6.500.600l3.800 7.200z" fill="#3f5f7d"/><path d="M6.500.600l3.800 7.200H6.500z" fill="#2c4560"/>'),
    castelo: V(36, 24, cx(5, 24, 26, 10, 2, "#c9bda6", jan(9, 17, 2, 1, 15.500, 0, 1.600, 2.600, "#5e5443")) + [[2, 15], [27.500, 15], [13.500, 18]].map(([x, h]) => cx(x, 24, 7, h, 0, "#d9cfba", jan(x + 2.700, 24 - h + 4, 1, 2, 0, 4.500, 1.500, 2.400, "#5e5443")) + `<path d="M${x - .7} ${24 - h}L${x + 3.500} ${24 - h - 6}L${x + 7.700} ${24 - h}z" fill="#3b6ea8"/><path d="M${x + 3.500} ${24 - h - 6}L${x + 7.700} ${24 - h}H${x + 3.500}z" fill="#28527f"/><path d="M${x - .3} ${24 - h}h7.600v.900h-7.600z" fill="#fff"/>`).join("") + '<path d="M14.800 24v-4.200a2.200 2.200 0 0 1 4.400 0V24z" fill="#5b3b22"/>'),
    chale: V(22, 16, cx(4, 16, 14, 6.500, 0, "#a5683a", jan(6, 11.300, 1, 1, 0, 0, 2.600, 2.600, "#ffe08a") + jan(13.400, 11.300, 1, 1, 0, 0, 2.600, 2.600, "#ffe08a")) + '<path d="M9.800 16v-4.400h2.600V16z" fill="#5b3315"/><path d="M1.500 10.400L5 3h12l3.500 7.400z" fill="#eef5fb"/><path d="M1.500 10.400h19v1.100h-19z" fill="#c2d6e6"/><path d="M14.500 3.500V.800h2.400v2.700z" fill="#7a4b33"/><path d="M15.700.600q2-1 .600-2" stroke="#fff" stroke-width=".6" fill="none"/>'),
    pinhos: V(24, 17, pinho(6, 15, 11, 1) + pinho(18, 14.600, 10, 1) + pinho(12, 17, 13, 1)),
    pinho: V(12, 15, pinho(6, 15, 12, 1)),
    monte: V(46, 25, '<path d="M0 25L13 6l7 9 8-14 18 24z" fill="#7f92ac"/><path d="M28 1l18 24H30zM13 6l7 9 1 10h-6z" fill="#61738e"/><path d="M28 1l6 8-2.600-.800-2 2.300-2.200-2-3.600 1.300zM13 6l4.200 5.400-2-.300-1.600 1.700-1.700-1.600-2.300.500z" fill="#fff"/>'),
    aviao: V(34, 17, '<path d="M4 8q13-4.600 25-1.300q3 .800 3 2.300t-3 1.900q-13 2.600-24 0q-2.300-.800-1-2.900z" fill="#fff"/><path d="M4 9.500q12 3 28-.400-.500 1.400-3 1.800-13 2.600-24 0-1.200-.400-1-1.400z" fill="#c8d4e4"/><path d="M4 8L1.500 1.800h3L9 7z" fill="#ff5a5f"/><path d="M13 9.600L8.500 17h3.400L20 10z" fill="#aebccf"/><path d="M15 6.200L13 1.500h2.500L20 6z" fill="#dfe7f1"/><path d="M27.600 7.400q2.200 0 3.200 1.100h-3.600z" fill="#2b3a55"/>' + jan(12, 7.600, 7, 1, 1.900, 0, .9, .9, "#3fa9f5")),
    neve: V(10, 13, '<circle cx="5" cy="9.300" r="3.700" fill="#fff"/><circle cx="5" cy="4.400" r="2.500" fill="#fff"/><path d="M2.500 6.200q2.500 1.600 5 0v1.300q-2.500 1.500-5 0z" fill="#ff4d61"/><path d="M5 4.500l2.700.500-2.700.500z" fill="#ff8a3d"/><circle cx="4.200" cy="3.700" r=".35"/><circle cx="6" cy="3.700" r=".35"/><path d="M2.600 2.300h4.800v-.700H6.500V0h-3v1.600h-.900z" fill="#2b3a55"/>'),
    arabia: V(52, 27, cx(2, 27, 8, 15, 2, "#e8cf9d", jan(3.500, 14, 2, 4, 3, 3, 1.600, 1.900, "#8a6c3c")) + '<path d="M13 27V10q2.500-3 4.200-9.500Q19 7 21.400 10v17z" fill="#8fc7dd"/><path d="M17.200.500Q19 7 21.400 10v17h-4.200z" fill="#5b9ab5"/><path d="M13 14h8.400M13 18h8.400M13 22h8.400" stroke="#d9f1fb" stroke-width=".4"/>' + cx(24, 27, 19, 8, 2, "#fbf3e1", jan(26, 21, 1, 1, 0, 0, 2.600, 6, "#c99b4b") + jan(38.400, 21, 1, 1, 0, 0, 2.600, 6, "#c99b4b")) + '<path d="M28 18.500a5.500 6 0 0 1 11 0z" fill="#25a58b"/><path d="M33.500 12.300a5.500 6 0 0 1 5.500 6.200h-5.500z" fill="#1a8470"/><path d="M33.500 12.600V9.800" stroke="#e6b94a" stroke-width=".6"/><path d="M31.500 27v-4.500a2 2.300 0 0 1 4 0V27z" fill="#8a5a24"/>' + cx(45, 27, 3.600, 17, 0, "#fbf3e1") + '<path d="M44.300 10h5v-1.100h-5z" fill="#e6b94a"/><path d="M45 8.900a1.800 3 0 0 1 3.600 0z" fill="#25a58b"/>'),
    camelo: V(20, 14, '<g transform="translate(-1 -5) scale(.36)"><path d="M10 30c0-5 4-8 6-4 1 2 0 5 2 5h4c2-8 8-8 10 0 2-6 7-6 9 0h3l3-10c1-3 5-2 5 1l-3 12c-1 3-3 4-5 4v13h-3V40h-4v11h-3V40h-9v11h-3V40h-4v11h-3V38c-3-1-5-4-5-8z" fill="#c98d45"/><path d="M22 31c2-8 8-8 10 0 2-6 7-6 9 0l-2 5H22z" fill="#d6334a"/><path d="M22 34h18" stroke="#ffd23f" stroke-width="1.500"/></g>'),
    tenda: V(20, 14, '<path d="M2 14l3-7h10l3 7z" fill="#fff3da"/><path d="M5 7l5-6 5 6z" fill="#d6334a"/><path d="M10 1l5 6h-5z" fill="#a8233a"/><path d="M5 7h10l.500 1.300h-11z" fill="#ffd23f"/><path d="M8.300 14L10 8.500 11.700 14z" fill="#8a4b22"/>'),
    oasis: V(22, 18, coqueiro(7, 17, 11, 2) + coqueiro(14, 18, 13, -2)),
    taca: V(20, 27, cx(2, 27, 16, 4, 3, "#8f6a1c") + cx(5, 23, 10, 3, 2, "#c4942e") + '<path d="M8.400 18.500l.600-4.500h2l.600 4.500z" fill="#e0a722"/><path d="M4.500 2h11v4.500a5.500 7 0 0 1-11 0z" fill="#ffd23f"/><path d="M10 2h5.500v4.500a5.500 7 0 0 1-5.500 7z" fill="#e3a91f"/><path d="M4.300 1h11.400v1.700H4.300z" fill="#fff0a8"/><path d="M4.500 3.500H2.300q0 4 3 5M15.500 3.500h2.200q0 4-3 5" fill="none" stroke="#d99c1b" stroke-width="1.200"/><path d="M6.500 4v3.500" stroke="#fff8d0" stroke-width="1"/>'),
    coqueiros: V(22, 18, coqueiro(6, 17, 11, 2) + coqueiro(13, 18, 14, 3)),
    guardasol: V(20, 14, '<path d="M10 3v11" stroke="#8a5a2b" stroke-width=".8"/><path d="M2 6.500a8 6 0 0 1 16 0z" fill="#ff4d61"/><path d="M6.200 6.500q.200-4.500 3.800-6 3.600 1.500 3.800 6z" fill="#fff"/><path d="M9 6.500q0-4 1-6 1 2 1 6z" fill="#ff4d61"/><path d="M12.500 14l1-1.600h4l1.800-3 .900.500L18 14z" fill="#3fa9f5"/>'),
    quiosque: V(26, 18, cx(4, 18, 18, 6, 0, "#f7b84a", '<path d="M4 13.500h18v1.500H4z" fill="#fff"/>') + '<path d="M6 12V7M20 12V7" stroke="#7a4b22" stroke-width="1"/><path d="M1.500 8.500L6 2h14l4.500 6.500z" fill="#c79a4e"/><path d="M13 2h7l4.500 6.500H13z" fill="#a87c36"/><path d="M8 9h10v2H8z" fill="#0d3e86"/><text x="13" y="10.700" class="plt" font-size="1.900">ÁGUA DE COCO</text>'),
    barco: V(26, 20, '<path d="M12 1v14" stroke="#7a4b22" stroke-width=".7"/><path d="M11.400 2v11.500H3z" fill="#fff"/><path d="M12.800 3.500q7 5 7.500 10h-7.500z" fill="#ff5a5f"/><path d="M2 15h21l-3.500 4.500H6z" fill="#0d3e86"/><path d="M2 15h21l-.800 1.100H2.700z" fill="#fff"/>'),
    farol: V(14, 26, '<path d="M4 26L5.300 9h3.400L10 26z" fill="#fff"/><path d="M4.300 22l.300-4h4.800l.300 4zM5 14l.200-3h3.600l.200 3z" fill="#ff4d61"/><path d="M7 9h1.700L10 26H7z" fill="#000" opacity=".12"/><path d="M4.500 9h5V8h-5z" fill="#2b3a55"/><path d="M5.200 8V5h3.600v3z" fill="#ffe28a"/><path d="M4.600 5L7 2.300 9.400 5z" fill="#ff4d61"/>'),
    estatua: V(18, 27, cx(2, 27, 14, 5, 3, "#7d8794", '<path d="M5 23.500h8v2H5z" fill="#ffd23f"/>') + '<path d="M7.400 20l.800-6h1.800l1.400 3 1.200 2.800h-1.800L9.200 16.500 9 20z" fill="#b8862c"/><path d="M7.600 14.500l-.400-6h4.200l-.700 6z" fill="#d9a63e"/><path d="M7.300 9L3.600 3.600l1.100-.800L8.500 8zM11.300 9l3.900-5.200-1.100-.800L10.200 8z" fill="#c9952f"/><circle cx="9.300" cy="6" r="2" fill="#e3b24a"/>'),
    refletor: V(12, 25, '<path d="M5.400 25L5.600 8h.800l.200 17z" fill="#8c98ab"/><path d="M1 8.500V2h10v6.500z" fill="#2d3a55"/>' + jan(2, 2.800, 4, 3, 2.100, 1.900, 1.500, 1.300, "#fff6c2")),
    inicio: V(30, 19, '<path d="M2 19V5h2.400v14zM25.600 19V5H28v14z" fill="#0f7a45"/><path d="M0 8.500V1.500q15-3 30 0v7q-15-3-30 0z" fill="#19c37d"/><path d="M0 8.500q15-3 30 0v1q-15-3-30 0z" fill="#0b5c33"/><text x="15" y="5.700" class="plt" font-size="5">INÍCIO</text>'),
    decisao: V(26, 21, '<path d="M12.200 21V2h1.800v19z" fill="#6b4526"/><path d="M13 3.500h9l3 2.700-3 2.700h-9z" fill="#ffd23f"/><path d="M13.500 10.500H4l-3 2.700 3 2.700h9.500z" fill="#ff5a5f"/><text x="18" y="7.300" class="plt" font-size="3" style="fill:#4a3205">E AGORA?</text><text x="7.600" y="14.300" class="plt" font-size="3">DECISÃO</text>'),
  };
  // estádios 3D (mesmo desenho do Brasileirão Imobiliário), do campinho ao estádio cheio
  const ESTD = { campinho: () => EST.nivel(1, "#e9785a", "#f2c14e", "mini", ""), medio: () => EST.nivel(3, "#ff5a5f", "#ffd23f", "mini", ""), grande: () => EST.nivel(4, "#ffd23f", "#0d3e86", "mini", ""), maraca: () => EST.real("Maracanã", "#19a34a", "#ffd23f", "mini") };

  /* o que fica onde: [peça, x, y do pé, escala] (y contado a partir da fase) */
  const FASE = [["BASE", "12 a 17 anos", "#2e9e4f"], ["PROFISSIONAL", "17 a 22 anos", "#0d3e86"], ["CONSOLIDAÇÃO", "22 a 28 anos", "#5a4fc9"], ["AUGE", "28 a 34 anos", "#c9871b"], ["FIM DE CARREIRA", "34 a 38 anos", "#ff5a5f"]];
  const CENA = [
    [["inicio", 18, -7, .78], ["morro", 56, 50, .74], ["campinho", 92, 49, 27], ["mata", 119, 48, .8], ["escola", 143, 52, .82], ["ipe", 163, 50, .9]],
    [["predios", 50, 50, .66], ["refletor", 71, 52, .72], ["maraca", 93, 50, 34], ["refletor", 116, 48, .72], ["predios", 139, 52, .66], ["arvore", 161, 50, .9]],
    [["castelo", 49, 49, .72], ["pinhos", 71, 52, .82], ["torre", 87, 51, .68], ["monte", 113, 47, .66], ["relogio", 133, 51, .68], ["chale", 148, 52, .74], ["neve", 162, 49, .62]],
    [["oasis", 41, 48, .86], ["arabia", 67, 52, .66], ["camelo", 90, 50, .72], ["grande", 115, 48, 32], ["tenda", 138, 52, .8], ["taca", 155, 52, .68]],
    [["estatua", 226, -7, .85], ["coqueiros", 20, 22, .95], ["guardasol", 40, 19, .85], ["quiosque", 64, 24, .85], ["guardasol", 84, 22, .8], ["coqueiros", 102, 19, .95], ["barco", 128, 35, .75], ["farol", 206, 30, .8], ["guardasol", 184, 20, .85]]
  ];
  const lista = [];
  CENA.forEach((L, k) => { L.forEach(([p, x, y, e]) => lista.push({ p, x, y: T(k) + y - (k < 4 && y > 40 ? 3 : 0), e })); if (k < 4) { lista.push({ p: "placa" + k, x: 188, y: T(k) + 47, e: .68 }); lista.push({ p: "decisao", x: 218, y: T(k) + 27, e: .62, f: 1 }); } });
  lista.push({ p: "placa4", x: 154, y: T(4) + 24, e: .8 });
  FASE.forEach((f, k) => { const v = [["B1", "B2"], ["D1", "D2"], ["F1", "F2"], ["H1", "H2"]][k]; PECA["placa" + k] = V(44, v ? 31 : 22, placa(...f, v && v.map(s => SEGS[s].n))); });
  const medida = o => ESTD[o.p] ? { w: o.e, h: null, s: ESTD[o.p]() } : { w: PECA[o.p].w * o.e, h: PECA[o.p].h * o.e, s: `<svg viewBox="0 0 ${PECA[o.p].w} ${PECA[o.p].h}" aria-hidden="true">${PECA[o.p].s}</svg>` };
  let cenaC = "";
  function pecas() {
    if (cenaC) return cenaC;
    lista.sort((a, b) => a.y - b.y).forEach(o => { const m = medida(o); cenaC += `<i class="pec ${ESTD[o.p] ? "est" : ""}" style="left:${r1(o.x / W * 100)}%;top:${(o.y / H * 100).toFixed(2)}%;width:${(m.w / W * 100).toFixed(2)}%">${m.s}</i>`; });
    return cenaC = `<div class="pecas" aria-hidden="true">${cenaC}</div>`;
  }

  /* ---------- chão: um mapa só, com cada fase num clima ---------- */
  const borda = k => { const y = T(k) - 9; return [[0, y - 4], [40, y - 2], [70, y + 1], [104, y - 4], [138, y + 1], [172, y - 5], [205, y - 3], [240, y - 6]]; };
  const lin = P => { const c = curva(P); return c.pts.filter((_, i) => i % 4 === 0 || i === c.pts.length - 1).map(p => r1(p[0]) + " " + r1(p[1])).join("L"); };
  function chao() {
    const cor = ["#8ccf5a", "#43a85c", "#e6eff7", "#edc982", "#f6dfa6"], fio = ["#6fae42", "#2f8747", "#b9cddd", "#cfa457", "#dcbd7c"];
    let g = `<rect width="${W}" height="${H}" fill="${cor[0]}"/>`;
    for (let k = 1; k < 5; k++) { const L = lin(borda(k)); g += `<path d="M${L}L${W} ${H}L0 ${H}z" fill="${fio[k]}" transform="translate(0 -1.2)"/><path d="M${L}L${W} ${H}L0 ${H}z" fill="${cor[k]}"/>`; }
    // base: terrão batido e campinho riscado
    [[56, 45, 24, 8], [96, 44, 20, 9], [30, 4, 30, 6], [150, 47, 17, 6]].forEach(([x, y, a, b], i) => g += `<ellipse cx="${x}" cy="${T(0) + y}" rx="${a}" ry="${b}" fill="${i % 2 ? "#c98f55" : "#d5a066"}" opacity=".85"/>`);
    // profissional: gramado listrado dentro do anel das duas pistas
    g += `<clipPath id="tbA"><path d="M${faixa(1, 0).pts.concat(faixa(1, 1).pts.slice().reverse()).filter((_, i) => i % 3 === 0).map(p => r1(p[0]) + " " + r1(p[1])).join("L")}z"/></clipPath><g clip-path="url(#tbA)">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 16} ${T(1)}h8v80h-8z" fill="#fff" opacity=".1"/>`).join("")}</g>`;
    // consolidação: lago congelado e rastros na neve
    g += `<ellipse cx="121" cy="${T(2) + 48}" rx="18" ry="5" fill="#a9d6ee"/><ellipse cx="119" cy="${T(2) + 47}" rx="14" ry="3.4" fill="#cdeaf8"/>`;
    for (let i = 0; i < 60; i++) g += `<ellipse cx="${r1(rnd(i, 1) * W)}" cy="${r1(T(2) - 8 + rnd(i, 2) * 70)}" rx="${r1(2 + rnd(i, 3) * 4)}" ry=".7" fill="#c5d6e4" opacity=".7"/>`;
    // auge: dunas
    for (let i = 0; i < 34; i++) { const x = rnd(i, 5) * W, y = T(3) - 6 + rnd(i, 6) * 68, l = 8 + rnd(i, 7) * 12; g += `<path d="M${r1(x)} ${r1(y)}q${r1(l / 2)} -3.4 ${r1(l)} 0" stroke="#d0a254" stroke-width=".9" fill="none" opacity=".75"/>`; }
    g += `<ellipse cx="41" cy="${T(3) + 47}" rx="9" ry="3" fill="#58b8c9"/><ellipse cx="41" cy="${T(3) + 46.6}" rx="7" ry="2" fill="#8fdbe4"/>`;
    // grama e flores soltas nas duas primeiras fases
    for (let i = 0; i < 150; i++) { const x = rnd(i, 8) * W, y = rnd(i, 9) * (T(2) - 14); if (y < 0) continue; g += i % 5 ? `<path d="M${r1(x)} ${r1(y)}l.5-1.7.5 1.7.6-1.200" stroke="${y > T(1) - 12 ? "#2c7d42" : "#5f9c38"}" stroke-width=".4" fill="none"/>` : `<circle cx="${r1(x)}" cy="${r1(y)}" r=".6" fill="${["#fff", "#ffd23f", "#ff9ecb"][i % 3]}"/>`; }
    // praia: areia molhada, mar com ondas
    const mar = d => { let p = `M0 ${T(4) + 26 + d}`; for (let i = 0; i < 8; i++) p += `q15 ${i % 2 ? 4 : -4} 30 0`; return p + `V${H}H0z`; };
    g += `<path d="${mar(-2.5)}" fill="#dcb978"/><path d="${mar(0)}" fill="#fff"/><path d="${mar(1.4)}" fill="#37b6d3"/><path d="${mar(7)}" fill="#1f95bd"/>`;
    for (let i = 0; i < 26; i++) g += `<path d="M${r1(rnd(i, 11) * 232)} ${r1(T(4) + 30 + rnd(i, 12) * 8)}q1.500-1 3 0t3 0" stroke="#dff6fc" stroke-width=".45" fill="none" opacity=".8"/>`;
    // sombras das construções
    lista.forEach(o => { const w = ESTD[o.p] ? o.e : PECA[o.p].w * o.e; g += `<ellipse cx="${r1(o.x + 1)}" cy="${r1(o.y)}" rx="${r1(w * .46)}" ry="${r1(Math.min(2.6, w * .1))}" fill="#0a1a10" opacity=".28"/>`; });
    return g;
  }
  function base() {
    const via = VIAS.map(v => "M" + v.pts.filter((_, i) => i % 3 === 0 || i === v.pts.length - 1).map(p => r1(p[0]) + " " + r1(p[1])).join("L")).join("");
    const pt = (p, dy) => p.map(q => r1(q[0]) + " " + r1(q[1] + dy)).join("L");
    const simb = Object.keys(SQ).map(k => `<symbol id="tb-${k}" viewBox="0 0 24 24" overflow="visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${mx(SQ[k].col, -.62)}" stroke-width="5">${ICO[SQ[k].i] || ""}</g><g stroke="#fff" stroke-width="2.300">${ICO[SQ[k].i] || ""}</g></g></symbol>`).join("");
    let fundo = "", topo = "";
    BOARD.N.forEach(n => {
      const p = POS[n.id], c = n.t === "F" ? "#2b4fa8" : SQ[n.t].col, tt = `<title>${esc(SQ[n.t].n)}${SEGS[n.seg] ? " · " + SEGS[n.seg].n : ""}</title>`, gr = n.t === "F" || n.t === "S" || n.t === "E";
      if (gr) { topo += `<g>${tt}<ellipse cx="${r1(p.x)}" cy="${r1(p.y + 2)}" rx="9.200" ry="9" fill="${mx(c, -.5)}"/><circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="9.200" fill="#fff"/><circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="8" fill="${c}"/><circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="6.900" fill="none" stroke="#fff" stroke-width=".5" stroke-dasharray="1.600 1.200" opacity=".8"/><use href="#tb-${n.t}" x="${r1(p.x - 4.6)}" y="${r1(p.y - 4.6)}" width="9.200" height="9.200"/></g>`; return; }
      fundo += `<path d="M${pt(p.poly, 1.2)}z" fill="${mx(c, -.42)}"/>`;
      topo += `<g>${tt}<path d="M${pt(p.poly, 0)}z" fill="${c}"/><path d="M${pt(p.poly.slice(p.poly[2][1] < p.poly[7][1] ? 0 : 5, p.poly[2][1] < p.poly[7][1] ? 5 : 10), .45)}" fill="none" stroke="#fff" stroke-width=".8" opacity=".45"/><use href="#tb-${n.t}" x="${r1(p.x - 3.4)}" y="${r1(p.y - 3.4)}" width="6.800" height="6.800"/></g>`;
    });
    return `<svg class="bsvg" viewBox="0 0 ${W} ${H + 7}" preserveAspectRatio="xMidYMin meet"><defs>${simb}<clipPath id="tbB"><rect width="${W}" height="${H}" rx="9"/></clipPath></defs><rect y="7" width="${W}" height="${H}" rx="9" fill="#7a4a1f"/><rect y="3" width="${W}" height="${H}" rx="9" fill="#a8692f"/><g clip-path="url(#tbB)">${chao()}</g><rect x=".7" y=".7" width="${W - 1.4}" height="${H - 1.4}" rx="8.400" fill="none" stroke="#fff" stroke-width="1.400" opacity=".85"/>
      <g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${via}" transform="translate(1 3.4)" stroke="#0a1a10" stroke-width="14" opacity=".28"/><path d="${via}" transform="translate(0 1.900)" stroke="#8d99ac" stroke-width="13.600"/><path d="${via}" stroke="#fdfaf1" stroke-width="13.600"/></g>${fundo}${topo}</svg>`;
  }
  let baseC = "", baseI = "";
  // no celular o tabuleiro vira uma imagem só: são mais de 2 mil desenhos a menos para o aparelho refazer a cada lance
  const img = () => baseI || (baseI = `<img class="bsvg" alt="" draggable="false" src="${URL.createObjectURL(new Blob([(baseC || (baseC = base())).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 6}" height="${(H + 7) * 6}" `)], { type: "image/svg+xml" }))}">`);
  return { W, H: H + 7, POS, pos: n => ({ x: POS[n.id].x / W * 100, y: POS[n.id].y / (H + 7) * 100 }), chao: () => isMobile() ? img() : baseC || (baseC = base()), pecas, PECA, mx };
})();
