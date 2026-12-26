/* ---------- estádios 3D desenhados por código (o mesmo motor do Brasileirão Imobiliário) ---------- */
const EST = (() => {
  const K = .6, Z = .86, CX = 60, CY = 43, memo = {};
  const X = x => +(CX + x).toFixed(1), Y = (y, z) => +(CY + y * K - (z || 0) * Z).toFixed(1), pt = (x, y, z) => X(x) + " " + Y(y, z);
  const poly = L => "M" + L.map(p => pt(p[0], p[1], p[2])).join("L") + "Z", line = L => "M" + L.map(p => pt(p[0], p[1], p[2])).join("L");
  const path = (d, f, x) => d ? `<path d="${d}" fill="${f}"${x ? " " + x : ""}/>` : "", str = (d, c, w, x) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${x ? " " + x : ""}/>` : "";
  const tom = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)); return "#" + c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join(""); };
  const escura = c => parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5, 7), 16) * .11 < 62;
  const sorte = s => { let v = 7; for (const c of s) v = (v * 31 + c.charCodeAt(0)) % 233280; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };
  const PW = 31, PH = 20; // meio campo: 62 x 40
  /* contorno interno: pontos com a direção "para fora" e o lado (t, b, l, r ou canto) */
  function contorno(oval, n) {
    const L = [];
    if (oval) { const A = 37, B = 26; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), nx = c / A, ny = s / B, m = Math.hypot(nx, ny), g = (i / n) * 360; L.push({ x: A * c, y: B * s, nx: nx / m, ny: ny / m, g, s: g > 315 || g < 45 ? "r" : g < 135 ? "b" : g < 225 ? "l" : "t" }); } return L; }
    const w = PW + 2.5, h = PH + 2.5, m = Math.round(n / 5), q = Math.round(n / 9);
    const lado = (x0, y0, x1, y1, nx, ny, s, k) => { for (let i = 0; i <= k; i++) L.push({ x: x0 + (x1 - x0) * i / k, y: y0 + (y1 - y0) * i / k, nx, ny, s }); };
    const canto = (x, y, a) => { for (let i = 1; i < 4; i++) { const t = (a + i * 22.5) * Math.PI / 180; L.push({ x, y, nx: Math.cos(t), ny: Math.sin(t), s: "c" }); } };
    lado(w, -h, w, h, 1, 0, "r", q); canto(w, h, 0); lado(w, h, -w, h, 0, 1, "b", m); canto(-w, h, 90); lado(-w, h, -w, -h, -1, 0, "l", q); canto(-w, -h, 180); lado(-w, -h, w, -h, 0, -1, "t", m); canto(w, -h, 270);
    return L;
  }
  function gramado(terra, mini) {
    const q = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), w = PW, h = PH, f = [];
    for (let i = 0; i < 8; i += 2) f.push(q(-w + i * w / 4, -h, -w + (i + 1) * w / 4, h));
    const circ = []; for (let i = 0; i < 20; i++) circ.push([Math.cos(i / 10 * Math.PI) * 6.5, Math.sin(i / 10 * Math.PI) * 6.5]);
    const area = s => line([[s * w, -9], [s * (w - 9), -9], [s * (w - 9), 9], [s * w, 9]]) + (mini ? "" : line([[s * w, -4.5], [s * (w - 3.6), -4.5], [s * (w - 3.6), 4.5], [s * w, 4.5]]));
    const gol = s => str(line([[s * w, -3.6, 0], [s * w, -3.6, 4], [s * w, 3.6, 4], [s * w, 3.6, 0]]), "#fff", mini ? 1 : .8) + (mini ? "" : path(poly([[s * w, -3.6, 4], [s * w, 3.6, 4], [s * (w + 2.4), 3.6, 0], [s * (w + 2.4), -3.6, 0]]), "rgba(255,255,255,.35)"));
    return path(q(-w - 2, -h - 2, w + 2, h + 2), terra ? "#c08a4e" : "#23824a") + path(q(-w, -h, w, h), terra ? "#5fae4f" : "#2d9f59") + path(f.join(""), terra ? "#74bd5c" : "#3bb469") + (terra ? path(poly([[-w, -6], [-w + 8, -5], [-w + 9, 4], [-w, 6]]) + poly([[w, -6], [w - 8, -4], [w - 9, 5], [w, 6]]) + poly([[-5, -3], [4, -5], [6, 3], [-3, 5]]), "#c89a5f") : "") +
      str(q(-w + .6, -h + .6, w - .6, h - .6) + line([[0, -h], [0, h]]) + poly(circ) + area(-1) + area(1), "#fff", mini ? .9 : .65, 'opacity=".92"') + gol(-1) + gol(1);
  }
  const arvore = (x, y, k) => { k = k || 1; return `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${3.2 * k}" ry="${1.4 * k}" fill="rgba(0,0,0,.25)"/><path d="M${pt(x, y)}v${-4 * k}" stroke="#7a5532" stroke-width="${1.2 * k}"/><circle cx="${X(x)}" cy="${+(Y(y) - 6 * k).toFixed(1)}" r="${3.4 * k}" fill="#2c8a4b"/><circle cx="${+(X(x) - 1 * k).toFixed(1)}" cy="${+(Y(y) - 7 * k).toFixed(1)}" r="${2.1 * k}" fill="#49ab62"/>`; };
  const torre = (x, y, h) => `<path d="M${pt(x - 1, y)}L${pt(x, y, h)}L${pt(x + 1, y)}M${pt(x, y)}V${Y(y, h)}" stroke="#aeb8c8" stroke-width=".8" fill="none"/><g transform="translate(${X(x)} ${Y(y, h)})"><circle class="st-flk" r="6" cy="-1.5" fill="#fff3b8" opacity=".5"/><rect x="-4" y="-4.4" width="8" height="5" rx=".8" fill="#39465d"/><path d="M-2.8 -3.1h5.6M-2.8 -1.2h5.6" stroke="#fffbe2" stroke-width="1.3" stroke-dasharray="1.4 .7"/></g>`;
  const bandeira = (x, y, z, c, d) => `<path d="M${pt(x, y, z)}v-7" stroke="#eef2f8" stroke-width=".7"/><path class="st-wave" style="animation-delay:${d || 0}s" d="M${X(x)} ${+(Y(y, z) - 7).toFixed(1)}q3 -1.2 6 0v3.6q-3 1.2 -6 0z" fill="${c}"/>`;
  const caixa = (x, y, w, d, h, c) => path(poly([[x, y + d], [x + w, y + d], [x + w, y + d, h], [x, y + d, h]]), tom(c, .78)) + path(poly([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]]), c);

  function monta(o) {
    const rnd = sorte(o.id || "x"), mini = o.mini, N = contorno(o.oval, mini ? 40 : 60), n = N.length, fatia = [];
    const lado = s => o.lados[s] || null, dd = (p, k) => { if (p.s !== "c") { const L = lado(p.s); return L ? L[k] : 0; } const a = lado(p.nx > 0 ? "r" : "l"), b = lado(p.ny > 0 ? "b" : "t"); return o.cantos && a && b ? (a[k] + b[k]) / 2 : 0; };
    for (let i = 0; i < n; i++) { // cada fatia vai de um ponto ao próximo
      const p = N[i], q = N[(i + 1) % n], cant = p.s === "c" || q.s === "c" || p.s !== q.s, ang = p.g != null ? p.g : null;
      if (o.abre && ang != null && (ang < o.abre / 2 || ang + 360 / n > 360 - o.abre / 2)) continue;
      const s = cant && !o.oval ? "c" : p.s; if (!o.oval && cant && !o.cantos) continue;
      const d0 = dd(p, 0) || (cant ? dd(q, 0) : 0), d1 = dd(q, 0) || d0, h0 = dd(p, 1) || dd(q, 1), h1 = dd(q, 1) || h0; if (!d0 || !h0) continue;
      const cob = s === "c" ? o.cobCanto : lado(s) && lado(s)[2];
      fatia.push({ i, p, q, s, d0, d1, h0, h1, cob, ym: (p.y + p.ny * d0 + q.y + q.ny * d1) / 2 });
    }
    const em = (p, d, z) => [p.x + p.nx * d, p.y + p.ny * d, z], corta = z => fatia.length && z;
    let g = "", tras = [], frente = [];
    fatia.forEach(f => (f.p.ny + f.q.ny > .25 ? frente : tras).push(f));
    const anda = o.aneis === 2 ? [[0, .46, 0, .36], [.52, 1, .5, 1]] : [[0, 1, 0, 1]], filas = mini ? 2 : o.aneis === 2 ? 3 : 5;
    const arq = L => { // cadeiras: junta por cor para o desenho ficar leve
      const cor = {}, risco = [], muro = [], corr = [];
      L.forEach(f => { const quad = (a, b, za, zb) => poly([em(f.p, f.d0 * a, .8 + f.h0 * za), em(f.q, f.d1 * a, .8 + f.h1 * za), em(f.q, f.d1 * b, .8 + f.h1 * zb), em(f.p, f.d0 * b, .8 + f.h0 * zb)]);
        anda.forEach(([a, b, za, zb], t) => { for (let r = 0; r < filas; r++) { const u = r / filas, v = (r + 1) / filas, c = o.cadeira(f, t, r, filas, rnd); (cor[c] = cor[c] || []).push(quad(a + (b - a) * u, a + (b - a) * v, za + (zb - za) * u, za + (zb - za) * v)); if (!mini && r) risco.push(line([em(f.p, f.d0 * (a + (b - a) * u), .8 + f.h0 * (za + (zb - za) * u)), em(f.q, f.d1 * (a + (b - a) * u), .8 + f.h1 * (za + (zb - za) * u))])); }
          if (f.i % (mini ? 5 : 4) === 0) corr.push(line([em(f.p, f.d0 * a, .8 + f.h0 * za), em(f.p, f.d0 * b, .8 + f.h0 * zb)])); });
        if (o.aneis === 2) muro.push(quad(.46, .52, .36, .5));
      });
      return path(muro.join(""), "#e9edf3") + Object.keys(cor).map(c => path(cor[c].join(""), c, `stroke="${c}" stroke-width=".25"`)).join("") + str(risco.join(""), "rgba(0,0,0,.2)", .3) + str(corr.join(""), "rgba(255,255,255,.5)", mini ? .5 : .4);
    };
    const pontas = L => { let d = ""; const tem = new Set(fatia.map(f => f.i)); L.forEach(f => { if (!tem.has((f.i - 1 + n) % n)) d += poly([em(f.p, 0, 0), em(f.p, f.d0, f.h0 + .8), em(f.p, f.d0, 0)]); if (!tem.has((f.i + 1) % n)) d += poly([em(f.q, 0, 0), em(f.q, f.d1, f.h1 + .8), em(f.q, f.d1, 0)]); }); return path(d, tom(o.fora, .62)); };
    const parede = L => { // fachada: só aparece a parte de trás das arquibancadas da frente
      const F = o.fachada || "", al = (f, z0, z1) => poly([em(f.p, f.d0 + .4, z0 * (f.h0 + .8)), em(f.q, f.d1 + .4, z0 * (f.h1 + .8)), em(f.q, f.d1 + .4, z1 * (f.h1 + .8)), em(f.p, f.d0 + .4, z1 * (f.h0 + .8))]);
      let d = path(L.map(f => al(f, 0, 1)).join(""), o.fora, `stroke="${o.fora}" stroke-width=".3"`) + path(L.map(f => al(f, 0, .2)).join(""), tom(o.fora, .6));
      const B = L.filter(f => f.s === "b" || o.oval), v = (f, a, b) => line([em(f.p, f.d0 + .5, a * f.h0), em(f.p, f.d0 + .5, b * f.h0)]);
      if (F === "pilar") d += str(L.map(f => v(f, 0, 1)).join(""), tom(o.fora, escura(o.fora) ? 1.3 : .68), mini ? .7 : .9);
      if (F === "y") d += str(L.filter(f => f.i % 2 === 0).map(f => { const a = em(f.p, f.d0 + .8, f.h0 * .95), m = em(f.p, f.d0 + 1.2, f.h0 * .45), z = em(f.p, f.d0 + 1, 0); return line([[a[0] - 1.6, a[1], a[2]], m, [a[0] + 1.6, a[1], a[2]]]) + line([m, z]); }).join(""), tom(o.fora, .6), .9);
      if (F === "vidro") d += path(B.map(f => al(f, .28, .92)).join(""), "#8fd0ef") + str(B.map(f => v(f, .28, .92)).join(""), "#e8f7ff", .4);
      if (F === "led") d += path(B.map(f => al(f, .3, .9)).join(""), tom(o.fora, .8)) + str(B.filter(f => f.i % 2).map(f => v(f, .32, .88)).join(""), o.luz || "#7fe3a4", 1.1, 'class="st-tw"');
      if (F === "listra") d += path(B.filter(f => f.i % 2).map(f => al(f, .1, 1)).join(""), "#17181c");
      if (F === "colonial") d += path(B.filter(f => f.i % 2).map(f => al(f, .15, .62)).join(""), "#7b5a3c") + str(B.map(f => line([em(f.p, f.d0 + .5, f.h0 * .8), em(f.q, f.d1 + .5, f.h1 * .8)])).join(""), "#b0372c", 1.2);
      if (F === "telao") d += path(B.map(f => al(f, .24, .94)).join(""), "#f6f8fb") + path(poly([[-15, 0, 0], [15, 0, 0], [15, 0, 6.4], [-15, 0, 6.4]].map(p => { const f = B[0]; return [p[0], f ? f.p.y + f.d0 + .7 : 30, p[2] + 1.6]; })), "#121722") + `<text class="st-tw" x="60" y="${Y(PH + 2.5 + (lado("b") || [12])[0], 3.2)}" font-size="4.4" font-weight="900" font-family="Arial" text-anchor="middle" fill="#ffd42a">GOOOL</text>`;
      if (F === "tijolo") d += str(L.map(f => line([em(f.p, f.d0 + .4, f.h0 * .5), em(f.q, f.d1 + .4, f.h1 * .5)])).join(""), tom(o.fora, .75), .5);
      return d;
    };
    const cobre = L => { if (!L.length) return ""; const T = o.teto || "lona", H = 3, dentro = o.cobTam || .5, q = (f, a, b, x) => poly([em(f.p, f.d0 * a, f.h0 + H + (x || 0)), em(f.q, f.d1 * a, f.h1 + H + (x || 0)), em(f.q, f.d1 * b + 1.4, f.h1 + H - .8), em(f.p, f.d0 * b + 1.4, f.h0 + H - .8)]);
      if (T === "petala") return L.map((f, k) => f.i % 2 ? "" : (() => { const e = fatia.find(x => x.i === f.i + 1) || f, a = em(f.p, f.d0 * .42, f.h0 + 4), b = em(e.q, e.d1 * .42, e.h1 + 4), c = em(e.q, e.d1 + 2.6, e.h1 + .6), d = em(f.p, f.d0 + 2.6, f.h0 + .6); return `<path d="M${pt(...a)}Q${pt((a[0] + b[0]) / 2 * .97, (a[1] + b[1]) / 2 * .97, a[2] + 1)} ${pt(...b)}L${pt(...c)}Q${pt((c[0] + d[0]) / 2 * 1.05, (c[1] + d[1]) / 2 * 1.06, 0 + c[2])} ${pt(...d)}Z" fill="${f.i % 4 ? "#eef1f5" : "#fff"}" stroke="#b9c1cd" stroke-width=".4"/>`; })()).join("");
      const c = T === "opaca" ? "#cfd6df" : T === "escura" ? "#39414d" : o.corTeto || "#f7f9fc";
      return path(L.map(f => q(f, dentro, 1)).join(""), c, `stroke="${c}" stroke-width=".3"`) + path(L.map(f => q(f, dentro, dentro + .13)).join(""), T === "opaca" ? "#a9d8ee" : T === "escura" ? "#79a7c9" : tom(c, .86)) + str(L.map(f => line([em(f.p, f.d0 * dentro, f.h0 + H), em(f.p, f.d0 + 1.4, f.h0 + H - .8)])).join(""), tom(c, .8), mini ? .35 : .4) + str(L.map(f => line([em(f.p, f.d0 * dentro, f.h0 + H), em(f.q, f.d1 * dentro, f.h1 + H)])).join(""), T === "escura" ? "#9fd3ff" : "#fff", .7);
    };
    const povo = L => mini || !L.length ? "" : Array.from({ length: Math.min(26, L.length) }, (_, k) => { const f = L[Math.floor(rnd() * L.length)], u = .1 + rnd() * .4, e = em(f.p, f.d0 * u, .8 + f.h0 * u); return `<circle class="st-tw" style="animation-delay:${(k * .37 % 1.7).toFixed(2)}s" cx="${X(e[0])}" cy="${Y(e[1], e[2] + .6)}" r=".7" fill="${["#fff", "#ffd42a", "#ff8c9a", "#8fd8ff"][k % 4]}"/>`; }).join("");
    // chão e sombra
    const mx = Math.max(PW + 3, ...fatia.map(f => Math.abs(f.p.x + f.p.nx * f.d0))), my = Math.max(PH + 3, ...fatia.map(f => Math.abs(f.p.y + f.p.ny * f.d0)));
    g += `<ellipse cx="60" cy="${Y(my * .28)}" rx="${(mx + 7).toFixed(1)}" ry="${(my * K * .92 + 5).toFixed(1)}" fill="rgba(0,0,0,.26)"/>`;
    if (o.lago) g += `<path d="M${pt(50, -34)}Q${pt(80, 0)} ${pt(50, 40)}L${pt(34, 26)}L${pt(34, -24)}Z" fill="#3aa0dd"/><path class="st-sea" d="M${pt(46, -8)}q3 -1.4 6 0M${pt(48, 4)}q3 -1.4 6 0" stroke="#d5f1ff" stroke-width=".8" fill="none"/>`;
    if (o.oval) { const e = []; for (let i = 0; i < 40; i++) e.push([Math.cos(i / 20 * Math.PI) * 38.5, Math.sin(i / 20 * Math.PI) * 27.5]); g += path(poly(e), "#2a7d49"); }
    g += (o.antes || "");
    const T = tras.sort((a, b) => a.ym - b.ym), F = frente.sort((a, b) => a.ym - b.ym);
    g += arq(T) + pontas(T) + gramado(o.terra, mini) + (o.meio || "") + arq(F) + pontas(F) + povo(T.filter(f => !f.cob || o.oval).concat(F)) + parede(F) + cobre(T.filter(f => f.cob)) + cobre(F.filter(f => f.cob));
    if (o.arcos) { const L = lado("b")[0] + PH, M = lado("l")[0] + PW; g += str([[-1, 0], [1, 0]].map(([s]) => `M${pt(-M * .8, s * (L - 4), 10)}Q${pt(0, s * (L - 4), 34)} ${pt(M * .8, s * (L - 4), 10)}`).join(""), "#eef2f7", 1.6) + str([[-1], [1]].map(([s]) => `M${pt(s * (M - 2), -L * .7, 10)}Q${pt(s * (M + 2), 0, 28)} ${pt(s * (M - 2), L * .7, 10)}`).join(""), "#dfe5ec", 1.4); }
    if (o.vigas) g += [-14, 14].map(x => str(line([[x, -PH - 9, 17], [x, PH + 9, 15]]), "#d9dee6", 1.8)).join("") + path(poly([[-PW, -PH - 7, 17], [-15, -PH - 7, 17], [-15, PH + 7, 15], [-PW, PH + 7, 15]]) + poly([[PW, -PH - 7, 17], [15, -PH - 7, 17], [15, PH + 7, 15], [PW, PH + 7, 15]]), "rgba(225,232,240,.3)");
    if (o.torres) { const w = mx - 1, h = my - 1; g = [torre(-w, -h, 25), torre(w, -h, 25)].join("") + g + torre(-w, h, 25) + torre(w, h, 25); }
    if (o.placar) g += path(poly([[PW + 8, -8, 2], [PW + 8, 8, 2], [PW + 8, 8, 11], [PW + 8, -8, 11]].map(p => [p[0] + p[1] * .2, p[1], p[2]])), "#121722", 'stroke="#dfe5ee" stroke-width=".7"') + str(line([[PW + 8, -3, 7], [PW + 9, 5, 7]]), "#ffd42a", 1.2, 'class="st-tw"');
    if (o.predio) g += caixa(PW + 9, -12, 11, 22, 9, "#dfe3e8") + str([2.4, 5, 7.4].map(z => line([[PW + 9.6, 10, z], [PW + 19.4, 10, z]])).join(""), "#7fa6c8", 1);
    if (o.rampas) g += [-1, 1].map(s => { const x = s * (mx + 3), e = [0, 2.6, 5.2, 7.8]; return e.map((z, i) => `<ellipse cx="${X(x)}" cy="${Y(4, z)}" rx="4.2" ry="2.4" fill="${i % 2 ? "#eef1f5" : tom(o.fora, .8)}"/>`).join(""); }).join("");
    if (o.cruz) { const x = 60, y = Y(PH + 2.5 + lado("b")[0], 4.6), r = 4; g += `<circle cx="${x}" cy="${y}" r="${r + .8}" fill="#151515"/><path d="M${x - 1} ${y - r}h2l-.5 ${r - .5}l${r - .5} -.5v2l-${r - .5} -.5l.5 ${r - .5}h-2l.5 -${r - .5}l-${r - .5} .5v-2l${r - .5} .5z" fill="#e30613" stroke="#fff" stroke-width=".4"/>`; }
    return g + (o.depois || "");
  }
  const svg = (g, cls, k, vb) => `<svg class="stad ${cls || ""}" viewBox="${vb || "0 -6 120 84"}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${k ? `<g transform="translate(60 44) scale(${k}) translate(-60 -44)">${g}</g>` : g}</svg>`;
  const guarda = (chave, f) => memo[chave] || (memo[chave] = f());
  const VB = "2 -4 116 82", cores = (a, b) => escura(a) && !escura(b) ? [b, a] : [a, b];

  function nivel(lvl, a, b, cls, forma) {
    const mini = /mini/.test(cls || "");
    return guarda([lvl, a, b, cls, forma].join(), () => {
      const [c1, c2] = cores(a, b), base = { id: a + b, mini, fora: "#d9dee6", cadeira: (f, t, r, n) => (Math.floor(f.i / 5) + (r > n / 2 ? 1 : 0)) % 2 ? c2 : c1 };
      if (lvl <= 1) { // campinho: terra batida, alambrado, casinha e árvores
        const banco = caixa(-14, -PH - 9, 28, 3, 2.4, "#b98652") + caixa(-14, -PH - 12.5, 28, 3, 4.6, "#cc9a64");
        return svg(monta({ ...base, lados: {}, terra: 1, antes: path(poly([[-41, -30], [41, -30], [44, 29], [-44, 29]]), "#7cb85a") + path(poly([[-36, -25], [36, -25], [38, 25], [-38, 25]]), "#c79559") + arvore(-37, -25, 1.35) + arvore(-29, -29, 1.1) + arvore(38, -24, 1.4) + banco, depois: `<g class="st-ball"><circle cx="66" cy="47" r="1.9" fill="#fff" stroke="#1b2233" stroke-width=".6"/></g>` + str(line([[-40, 27, 0], [-40, 27, 4], [-14, 27, 4]]) + line([[14, 27, 4], [40, 27, 4], [40, 27, 0]]) + [-31, -22, -14, 14, 22, 31].map(x => line([[x, 27, 0], [x, 27, 4]])).join(""), "#f2f5f9", .8) + arvore(41, 22, 1.1) + bandeira(-40, 27, 3, c1) }), "lv1 " + (cls || ""), 1.18, VB);
      }
      if (lvl === 2) return svg(monta({ ...base, lados: { t: [13, 9, 1] }, teto: "lona", corTeto: c1, cobTam: .45, antes: path(poly([[-41, -36], [41, -36], [44, 30], [-44, 30]]), "#74ad58") + path(poly([[-37, -33], [37, -33], [39, 26], [-39, 26]]), "#b9bfc8") + arvore(-39, -12, 1.1) + arvore(40, -14, 1.2), depois: caixa(-36, 25, 13, 5, 5, c1) + str(line([[-20, 28, 3], [38, 28, 3]]) + [-20, -10, 0, 10, 20, 30, 38].map(x => line([[x, 28, 0], [x, 28, 3]])).join(""), "#eef2f7", .7) + torre(-38, 20, 23) + torre(39, 20, 23) + bandeira(-30, 26, 5, c2) }), "lv2 " + (cls || ""), 1.08, VB);
      if (lvl === 3) return svg(monta({ ...base, lados: { t: [15, 12, 1], b: [11, 6], l: [11, 8], r: [11, 8] }, fachada: "pilar", fora: "#dde2ea", torres: 1, teto: "lona", cobTam: .5, placar: 1, depois: bandeira(-20, -34, 15, c1) + bandeira(18, -34, 15, c2, .4) }), "lv3 " + (cls || ""), .98, VB);
      return svg(monta({ ...base, oval: forma !== "r", cantos: 1, aneis: 2, lados: { t: [17, 14, 1], b: [15, 9, 1], l: [16, 12, 1], r: [16, 12, 1] }, cobCanto: 1, cobTam: .55, fachada: "led", luz: "#ffe27a", fora: escura(c1) ? c1 : tom(c1, .8) }), "lv4 " + (cls || ""), .95, VB);
    });
  }
  function real(nome, a, b, cls) {
    const mini = /mini/.test(cls || "");
    return guarda([nome, a, b, cls].join(), () => {
      const sp = (typeof STADIUMS !== "undefined" && STADIUMS[nome]) || { type: "box", ext: "#dfe3ea", sides: { b: { d: 3, roof: 1 }, t: { d: 3, roof: 1 }, l: { d: 2 }, r: { d: 2 } }, corners: 1 }, S = sp.seats || [a, b], oval = sp.type === "bowl", fc = sp.facade && sp.facade.kind;
      const o = { id: nome, mini, oval, fora: sp.ext, aneis: sp.tiers === 2 || (!oval && !sp.small) ? 2 : 1, abre: sp.open, torres: sp.towers, lago: sp.lake, predio: sp.gapBuilding, rampas: sp.ramps, arcos: sp.arches, vigas: sp.retract, placar: sp.placar, cruz: sp.cross,
        fachada: sp.glass || fc === "glass" ? "vidro" : sp.pillars === "y" ? "y" : { colonial: "colonial", led: "led", stripes: "listra", screen: "telao" }[fc] || (sp.small ? "tijolo" : "pilar"), luz: tom(S[0], 1.45) };
      if (oval) { const c = sp.roof && sp.roof !== "none" ? 1 : 0, p = sp.roof === "partial", h = sp.small ? .82 : 1; Object.assign(o, { cantos: 1, lados: { t: [16 * h, 14 * h, c], b: [15 * h, 9 * h, c], l: [16 * h, 12 * h, p ? 0 : c], r: [16 * h, 12 * h, p ? 0 : c] }, teto: { petal: "petala", opaque: "opaca" }[sp.roof] || "lona", cobTam: sp.roof === "membrane" ? .42 : .55 }); }
      else { const d = sp.sides || {}, t = (k, h) => d[k] && d[k].d ? [4 + d[k].d * 3.3, (3 + d[k].d * 3) * h, d[k].roof] : null; Object.assign(o, { cantos: sp.corners, cobCanto: sp.corners && d.l && d.l.roof, lados: { t: t("t", 1), b: t("b", .62), l: t("l", .84), r: t("r", .84) }, teto: escura(sp.ext) ? "escura" : "lona", cobTam: .5 }); }
      o.cadeira = (f, t, r, n, rnd) => { if (sp.mosaic) { const u = rnd(); return S[u < .5 ? 0 : 1 + Math.floor(rnd() * (S.length - 1))] || S[0]; } if (sp.sectors) return t || (!sp.tiers || sp.tiers < 2) && r > n / 2 ? S[0] : S[1 + Math.floor(f.i / (mini ? 5 : 8)) % (S.length - 1)]; return r === Math.floor(n / 2) && S[1] ? S[1] : S[0]; };
      return svg(monta(o), "lv4 real " + (cls || ""), sp.small ? .98 : .94, VB);
    });
  }
  function praia(a, b, cls) { // Litoral: o estádio na areia, com mar e coqueiros
    const mini = /mini/.test(cls || "");
    return guarda(["praia", a, b, cls].join(), () => {
      const [c1, c2] = cores(a, b), coq = (x, y, k) => `<g transform="translate(${X(x)} ${Y(y)}) scale(${k})"><path d="M0 0Q-1 -7 1.5 -13" stroke="#8b6a46" stroke-width="1.8" fill="none"/><path class="st-palm" d="M1.5 -13q-6 -3 -9 2M1.5 -13q-3 -6 -9 -5M1.5 -13q3 -6 9 -4M1.5 -13q6 -2 8 4M1.5 -13q1 4 -2 7" stroke="#2f9e57" stroke-width="2.1" fill="none" stroke-linecap="round"/></g>`;
      return svg(monta({ id: a + "p", mini, fora: "#f1e3c4", lados: { t: [14, 11, 1], l: [10, 7], r: [10, 7], b: [8, 4] }, cadeira: (f, t, r) => (r + Math.floor(f.i / 4)) % 2 ? c1 : c2, corTeto: escura(c1) ? "#f7f9fc" : c1, cobTam: .5, fachada: "tijolo",
        antes: `<path d="M4 66Q2 20 30 8Q60 -2 92 8Q120 22 116 60Q100 80 60 80Q20 80 4 66Z" fill="#f3d692"/><path d="M4 66Q20 80 60 80Q100 80 116 60Q112 70 96 72Q60 80 26 70Q10 66 4 58Z" fill="#3fb2e8"/><path class="st-sea" d="M14 68q5 -2 10 1t10 2M44 77q6 -2 12 0M80 75q6 -3 12 -1" stroke="#fff" stroke-width="1" fill="none" opacity=".85"/>` + coq(-46, -14, 1.05) + coq(46, -18, 1.15), depois: coq(-45, 24, .95) + path(poly([[40, 27, 0], [46, 27, 0], [43, 27, 7]]), "#ff5a5f") + bandeira(0, -33, 15, c1) }), "beach " + (cls || ""), 0, VB);
    });
  }
  return { nivel, real, praia };
})();
