/* ===== Jogo da Vida do Boleiro: regras (roda no servidor) ===== */
const DEF = { tTurn: 25, pens: 5, inter: 1, rival: 1 };
const MAX_PLAYERS = 16;
const COLORS = ["#f7c948", "#3fa9f5", "#ff4d61", "#19c37d", "#a98bff", "#ff8a3d", "#2fe0c0", "#ff9ecb", "#ffffff", "#8d99ae", "#1e6bd6", "#9be15d", "#e056fd", "#ffd6a5", "#b5651d", "#00bbf9"];
const HOP = 300, SPIN = 1900;
const RETIRE_BONUS = [600, 400, 250, 150, 100, 100, 100, 100];

function tlSnap(S, box, f) { box.tl = box.tl || []; const v = {}; S.players.forEach(p => { v[p.pid] = Math.round(f(p)); }); box.tl.push(v); if (box.tl.length > 90) box.tl = box.tl.filter((_, i) => i % 2 === 0 || i === box.tl.length - 1); } // linha do tempo para o gráfico do fim
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[rnd(a.length)]; }
function cleanTxt(s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n); }
function P(S, pid) { return S.players.find(p => p.pid === pid); }
function isOn(S, pid) { return !S.on || S.on[pid] !== 0; }
function addLog(S, txt, t) { S.log.push({ txt, t: t || 0 }); if (S.log.length > 60) S.log.splice(0, S.log.length - 60); }
function fx(S, o, t) { S.fxN = (S.fxN || 0) + 1; S.fxl = (S.fxl || []).concat([Object.assign({ id: S.fxN, t }, o)]).slice(-8); }
function dl(S, t, sec) { return t + (sec || 25) * 1000; }
function nd(id) { return BOARD.N[id]; }
// as casas mudam de lugar a cada partida (o desenho do caminho é o mesmo, o que tem em cada casa é sorteado)
function tyOf(S, id) { return (S.g && S.g.ty && S.g.ty[id]) || BOARD.N[id].t; }
function makeTypes() {
  const ty = {}, bySeg = {};
  BOARD.N.forEach(n => { if (!"SFE".includes(n.t)) (bySeg[n.seg] = bySeg[n.seg] || []).push(n); });
  Object.values(bySeg).forEach(L => { const ts = shuffle(L.map(n => n.t)); for (let k = 1; k < ts.length; k++) if (ts[k] === ts[k - 1] && ts[k] !== "c") { const j = (k + 2) % ts.length; [ts[k], ts[j]] = [ts[j], ts[k]]; } L.forEach((n, k) => { ty[n.id] = ts[k]; }); });
  return ty;
}
function segOf(p) { return SEGS[nd(p.pos).seg] || SEGS.A; }
function conqBonus(p) { return (p.conq || []).reduce((s, k) => s + (CONQ[k] ? CONQ[k].b : 0), 0); }
function titPts(p) { return p.tits && p.tits.length ? p.tits.reduce((s, x) => s + x.w * 5, 0) + Math.max(0, (p.tit || 0) - p.tits.length) * 10 : (p.tit || 0) * 10; }
function legado(p) { return Math.round(p.money / 40 + p.fama + titPts(p) + p.idol + conqBonus(p) + (p.rivW ? RIVAL : 0)); }
// qual taça está em jogo: depende da fase da carreira e de onde o jogador joga (peso 1 = estadual ... 5 = Champions/Mundial)
const T_EST = ["Campeonato Estadual", 1], T_CB = ["Copa do Brasil", 2], T_BR = ["Brasileirão", 3], T_LIB = ["Libertadores", 4], T_MUN = ["Mundial de Clubes", 5], T_UCL = ["Champions League", 5];
function artDe(n) { return /^(Brasileir|Campeonato|Mundial|Hall|campeonato)/.test(n) ? "do" : "da"; }
const isEU = cid => cid === 3 || CLUBS_EU.some(c => c[1] === cid); // 3 = Colônia, que só aparece como rival em proposta
function regiao(p) { const em = L => L.some(c => c[1] === p.cid); return { eu: isEU(p.cid), pt: em(CLUBS_PT), us: em(CLUBS_US), cn: em(CLUBS_CN), ar: em(CLUBS_AR) }; }
// nome da liga e da copa do país europeu em que ele joga
function nacional(p) { const c = clubNow(p)[0], k = LIGA_FORA.findIndex(L => L.includes(c)); return TORNEIOS[k] || ["campeonato nacional", "copa nacional"]; }
// três taças do lugar onde ele joga, da menor para a maior (Última dança e cartas de veterano)
function tacasDe(p) {
  const r = regiao(p);
  if (r.ar) return [["Saudi Pro League", 2], ["Liga dos Campeões da Ásia", 3], ["Mundial de Clubes", 5]];
  if (r.us) return [["MLS Cup", 2], ["Copa dos Campeões da Concacaf", 3], ["Mundial de Clubes", 5]];
  if (r.cn) return [["Superliga Chinesa", 2], ["Liga dos Campeões da Ásia", 3], ["Mundial de Clubes", 5]];
  if (r.pt) return [["Taça de Portugal", 2], ["Liga Portugal", 3], ["Champions League", 5]];
  if (r.eu) { const N = nacional(p); return [[N[1], 2], [N[0], 3], ["Champions League", 5]]; }
  return [["Campeonato Estadual", 1], ["Brasileirão", 3], ["Libertadores", 4]];
}
const DANCA = { 1: 3, 2: 4, 3: 5, 4: 6, 5: 8 }; // Última dança: número a tirar para cada tamanho de taça
function titleFor(p) {
  const seg = nd(p.pos).seg, { eu, pt, us, cn, ar } = regiao(p);
  const w = L => { const tot = L.reduce((s, x) => s + x[2], 0); let r = Math.random() * tot; for (const x of L) { r -= x[2]; if (r <= 0) return x; } return L[0]; };
  let L;
  if (["A", "B1", "B2"].includes(seg)) L = [["Copinha (Copa São Paulo)", 1, 3], ["Brasileiro Sub-17", 1, 3], ["Copa do Brasil Sub-20", 1, 2]];
  else if (ar) L = [["Saudi Pro League", 2, 5], ["Liga dos Campeões da Ásia", 3, 3], ["Mundial de Clubes", 5, 1]];
  else if (us) L = [["MLS Cup", 2, 5], ["Leagues Cup", 2, 3], ["Copa dos Campeões da Concacaf", 3, 2]];
  else if (cn) L = [["Superliga Chinesa", 2, 5], ["Copa da China", 1, 3], ["Liga dos Campeões da Ásia", 3, 2]];
  else if (pt) L = [["Liga Portugal", 3, 5], ["Taça de Portugal", 2, 3], ["Liga Europa", 4, 2]];
  else if (eu) L = seg === "F1" ? [["campeonato nacional", 3, 5], ["copa nacional", 2, 3], ["Liga Europa", 4, 2], ["Champions League", 5, 2]] : [["campeonato nacional", 3, 4], ["copa nacional", 2, 2], ["Champions League", 5, 3], ["Mundial de Clubes", 5, 1]];
  else if (seg === "C") L = [[...T_EST, 5], [...T_CB, 3], [...T_BR, 1]];
  else if (seg === "I") L = [[...T_EST, 4], [...T_CB, 3], [...T_BR, 2]];
  else if (["D1", "D2", "E"].includes(seg)) L = [[...T_EST, 3], [...T_CB, 3], [...T_BR, 3], [...T_LIB, 2]];
  else L = [[...T_EST, 2], [...T_CB, 2], [...T_BR, 3], [...T_LIB, 3], [...T_MUN, 1]];
  const x = w(L); let n = x[0];
  if (n === "campeonato nacional" || n === "copa nacional") n = nacional(p)[n === "copa nacional" ? 1 : 0];
  return { n, w: x[1] };
}
function ageOf(p) { const n = nd(p.pos), s = SEGS[n.seg] || SEGS.A, L = BOARD.N.filter(x => x.seg === n.seg && x.t !== "F"); const k = Math.max(0, L.findIndex(x => x.id === n.id)); return n.t === "E" ? 38 : n.t === "S" ? 12 : Math.round(s.age[0] + (s.age[1] - s.age[0]) * k / Math.max(1, L.length)); }

function newGame(code, pid, name) {
  const S = { code, owner: pid, hostPid: pid, phase: "lobby", settings: JSON.parse(JSON.stringify(DEF)), players: [], chat: [], log: [], on: {}, seqs: {}, g: null, win: null, fxl: [], fxN: 0 };
  addPlayer(S, pid, name); return S;
}
function addPlayer(S, pid, name) {
  if (S.players.some(p => p.pid === pid) || S.players.length >= MAX_PLAYERS) return false;
  const used = new Set(S.players.map(p => p.color)), usedC = new Set(S.players.map(p => p.heart));
  const free = CLUBS_BR.map((c, i) => i).filter(i => !usedC.has(i));
  S.players.push({ pid, name: cleanTxt(name, 16) || "Jogador", color: COLORS.find(c => !used.has(c)) || COLORS[0], av: "", heart: pick(free.length ? free : [0]) });
  return true;
}
function resetPlayer(p) {
  Object.assign(p, { pos: 0, money: 20, fama: 5, tit: 0, tits: [], idol: 0, cards: [], par: 0, fil: 0, copa: 0, conq: [], skip: 0, skipPay: 0, ret: 0, spons: 0, plan: false, lane: {}, hist: [], car: [], cls: [], les: 0, rp: "", rival: null, rivW: 0, club: "Escolinha do bairro", cid: 0, tp: 2, tr: { fin: 0, fis: 0, men: 0 }, kit: null, mk: null, metas: 0, conv: 0, vit: 0, d2: "" });
}
/* ---------- treino: cada pagamento dá 1 ponto; subir para o nível N custa 2N pontos (não dá para maximizar os três) ---------- */
const TRMAX = 3, TRK = ["fin", "fis", "men"], FISP = 0.25;
function lv(p, k) { return (p.tr && p.tr[k]) || 0; }
function train(S, p, k, t) {
  if (!TRK.includes(k) || p.ret) return false; const n = lv(p, k) + 1; if (n > TRMAX || (p.tp || 0) < n * 2) return false;
  p.tr = Object.assign({ fin: 0, fis: 0, men: 0 }, p.tr); p.tr[k] = n; p.tp -= n * 2;
  fx(S, { k: "train", pid: p.pid, a: k, n }, t); addLog(S, `${p.name} treinou ${{ fin: "finalização", fis: "físico", men: "mental" }[k]} (nível ${n})`, t); return true;
}
// quem está fora do ar treina sozinho, sempre o atributo mais baixo
function autoTrain(S, p, t) { for (let g = 0; g < 9; g++) { const k = TRK.slice().sort((a, b) => lv(p, a) - lv(p, b))[0]; if (!train(S, p, k, t)) return; } }
function alive(S) { return S.players.filter(p => !p.ret); }

/* ---------- efeitos ---------- */
function apply(S, p, e, t, sc) { const d0 = apply0(S, p, e, t, sc); if (S && S.g) { checkMarca(S, p, t, d0); checkConq(S, p, t); } return d0; }
function apply0(S, p, e, t, sc) {
  sc = sc || segOf(p).sc; const d = { pid: p.pid };
  if (e.m) { const v = Math.round(e.m * sc); p.money += v; d.m = v; }
  if (e.M) { p.money += e.M; d.m = (d.m || 0) + e.M; }
  if (e.f) {
    let v = e.f;
    if (v < 0 && p.cards.includes("assess")) { p.cards.splice(p.cards.indexOf("assess"), 1); v = 0; d.saved = "assess"; }
    const old = p.fama; p.fama = Math.max(0, Math.min(100, p.fama + v)); d.f = p.fama - old;
  }
  if (e.i) { const old = p.idol; p.idol = Math.max(-30, Math.min(100, p.idol + e.i)); d.i = p.idol - old; }
  if (e.t) { p.tit += e.t; d.t = e.t; p.tits = p.tits || []; for (let k = 0; k < e.t; k++) p.tits.push({ n: e.tn || "Título", w: e.tw || 2, c: p.club }); d.tn = e.tn; }
  if (e.skip) {
    if (p.cards.includes("fisio") && e.inj) { p.cards.splice(p.cards.indexOf("fisio"), 1); d.saved = "fisio"; }
    else if (e.inj && lv(p, "fis") && Math.random() < lv(p, "fis") * FISP) d.fit = 1; // preparo físico segurou a lesão
    else { p.skip += e.skip; d.skip = e.skip; }
  }
  if (e.semmk && p.mk) { d.semmk = p.mk.id; if (S && S.g) addLog(S, `${p.name} perdeu o patrocínio da ${MARCAS[p.mk.id].n}`, t); p.mk = null; }
  if (e.skipPay) { p.skipPay = 1; d.skipPay = 1; }
  if (e.par != null) { p.par = e.par; d.par = e.par; }
  if (e.fil) { p.fil = (p.fil || 0) + e.fil; d.fil = e.fil; }
  if (e.card && KEEP[e.card] && !p.cards.includes(e.card)) { p.cards.push(e.card); d.card = e.card; }
  if (e.to) { const old = p.club; if (moveClub(p, e.to, S)) { d.to = p.club; d.from = old; if (S && S.g) { fx(S, { k: "transf", pid: p.pid, club: p.club, from: old }, t); addLog(S, `${p.name} foi transferido: ${old} → ${p.club}`, t); } } }
  if (e.fwd) { let pos = p.pos; for (let k = 0; k < e.fwd; k++) { const n = BOARD.N.find(x => x.id === pos); if (!n || n.next.length !== 1) break; const nx = BOARD.N.find(x => x.id === n.next[0]); if (!nx || nx.t === "F" || nx.t === "E" || nx.t === "t") break; pos = nx.id; } p.pos = pos; d.fwd = e.fwd; }
  if (e.back) { let pos = p.pos; for (let k = 0; k < e.back; k++) { const pre = BOARD.N.filter(n => n.next.includes(pos)); if (!pre.length) break; const pr = pre.find(n => p.hist.includes(n.seg)) || pre[0]; if (pr.t === "S") break; pos = pr.id; } p.pos = pos; d.back = e.back; }
  return d;
}
function nonzero(d) { return ["m", "f", "i", "t", "skip", "skipPay", "back", "fwd", "saved", "fit", "fil", "card", "to"].some(k => d[k]) || d.par != null; }
/* ---------- clubes: cada um vai para um lado ---------- */
function setClub(S, p, C) { p.club = C[0]; p.cid = C[1] || 0; p.kit = C[2] ? [C[2], C[3] || "#ffffff"] : null; if (S && S.g) { const U = S.g.cl = S.g.cl || {}; U[p.cid] = (U[p.cid] || 0) + 1; } }
const emClube = (S, p) => S.players.filter(x => x.pid !== p.pid && !x.ret && x.cid && !isBase(x.club || ""));
// sorteia um clube que ninguém da mesa está usando e, de preferência, que ainda não apareceu na partida.
// De vez em quando (10%) deixa formar uma dupla de companheiros, nunca mais de uma dupla nem três no mesmo time
function pickClub(S, p, L) {
  if (!L.length) return null; if (!S || !S.players) return pick(L);
  const on = emClube(S, p), n = c => on.filter(x => x.cid === c[1]).length, U = (S.g && S.g.cl) || {};
  if (Math.random() < 0.1 && !on.some(x => on.some(y => y !== x && y.cid === x.cid))) { const um = L.filter(c => n(c) === 1); if (um.length) return pick(um); }
  const peso = c => n(c) * 100 + (U[c[1]] || 0), m = Math.min(...L.map(peso)); return pick(L.filter(c => peso(c) === m));
}
// transferências: muda o clube de verdade (escudo e nome no card do jogador)
function moveClub(p, to, S) {
  const H = CLUBS_BR[p.heart], cur = p.cid, notCur = L => L.filter(c => c[0] !== p.club && (!c[1] || c[1] !== cur));
  let C = null;
  if (to === "heart") C = H;
  else if (to === "rival") C = rivalClub(p); // rival do clube em que ele joga hoje, no Brasil ou fora
  else if (to === "pais") C = pickClub(S, p, notCur(sameCountry(p)));
  else if (to === "br") C = pickClub(S, p, notCur(CLUBS_BR));
  else if (to === "ne") C = pickClub(S, p, notCur(CLUBS_BR.filter(c => NE_CLUBS.includes(c[0]))));
  else if (to === "loan") C = pickClub(S, p, notCur(CLUBS_BR.slice(10)));
  else if (to === "gi") C = pickClub(S, p, notCur(CLUBS_EU.slice(0, GIGANTES)));
  else if (to === "eu") C = pickClub(S, p, notCur(CLUBS_EU));
  else if (to === "pt") C = pickClub(S, p, notCur(CLUBS_PT));
  else if (to === "us") C = pickClub(S, p, notCur(CLUBS_US));
  else if (to === "cn") C = pickClub(S, p, notCur(CLUBS_CN));
  else if (to === "ar") C = pickClub(S, p, notCur(CLUBS_AR));
  if (!C) return false;
  setClub(S, p, C); return true;
}
// baralhos: cada carta só volta depois que o baralho inteiro saiu (nada de repetir a mesma carta toda hora)
function deal(S, key, n, ok) {
  const D = (S.g.decks = S.g.decks || {});
  for (let tries = 0; tries < 2; tries++) {
    if (!D[key] || !D[key].length) D[key] = shuffle([...Array(n).keys()]);
    for (let k = D[key].length - 1; k >= 0; k--) { const i = D[key][k]; if (!ok || ok(i)) { D[key].splice(k, 1); return i; } }
    D[key] = null;
  }
  return rnd(n);
}
// companheiros de time: dois jogadores no mesmo clube (profissional)
function mates(S, p) { return p.cid ? alive(S).filter(x => x.pid !== p.pid && x.cid === p.cid && !/\(base\)/.test(x.club || "")) : []; }
function checkConq(S, p, t) {
  p.conq = p.conq || [];
  Object.keys(CONQ).forEach(k => { if (!p.conq.includes(k) && CONQ[k].ok(p)) { p.conq.push(k); fx(S, { k: "conq", pid: p.pid, c: k }, t); addLog(S, `${p.name} conquistou: ${CONQ[k].n} (+${CONQ[k].b} de legado)`, t); } });
}

/* ---------- patrocínio de material esportivo ---------- */
function mkVal(p, k) { return k === "tit" ? p.tit || 0 : k === "fama" ? p.fama : k === "idol" ? p.idol : p[k] || 0; }
function mkRenda(p, sc) { return p.mk ? Math.round(p.mk.r * (p.mk.ok ? 1.5 : 1) * sc) : 0; }
// três marcas diferentes, do nível que a fama já alcança; quem ainda não patrocina ninguém da mesa vem primeiro
function mkOffer(S, p, t) {
  const nv = p.fama >= MK_FAMA[3] ? 3 : p.fama >= MK_FAMA[2] ? 2 : 1, sc = segOf(p).sc, uso = id => S.players.filter(x => x.pid !== p.pid && x.mk && x.mk.id === id).length;
  const da = (n, q) => shuffle(Object.keys(MARCAS).filter(id => MARCAS[id].nv === n && !(p.mk && p.mk.id === id))).sort((a, b) => uso(a) - uso(b)).slice(0, q);
  const ids = nv === 1 ? da(1, 3) : da(nv, 2).concat(da(nv - 1, 1));
  const opts = ids.map(id => { const M = MARCAS[id]; let [k, n] = M.meta; if ((k === "fama" && p.fama + n > 100) || (k === "idol" && p.idol + n > 100)) { k = "tit"; n = 1; } return { id, l: Math.round(M.luvas * sc), r: Math.round(M.renda * sc), mt: [k, n] }; });
  const X = { k: "brand", pid: p.pid, opts }; if (p.mk) X.cur = { id: p.mk.id, l: Math.round(MARCAS[p.mk.id].luvas * sc / 2) };
  S.g.pend = X; S.g.step = "act"; S.g.dl = dl(S, t, S.settings.tTurn);
}
function mkSign(S, i, t) {
  const X = S.g.pend, p = P(S, X.pid), sc = segOf(p).sc;
  if (i === -1) { const M = MARCAS[X.cur.id], d = apply(S, p, { M: X.cur.l, i: 2 }, t); addLog(S, `${p.name} renovou com a ${M.n}`, t); return card(S, p, { ic: "👟", deck: "m", n: `Renovou com a ${M.n}`, txt: "Fidelidade tem preço: luvas de renovação na conta, e a meta continua de onde estava.", mkid: X.cur.id, d: [d] }, t); }
  const o = X.opts[i], M = MARCAS[o.id], de = p.mk && MARCAS[p.mk.id].n;
  p.mk = { id: o.id, r: M.renda, mt: o.mt, b: mkVal(p, o.mt[0]), ok: 0 }; const b0 = p.mk;
  const d = apply(S, p, { M: o.l, f: M.nv }, t); if (!b0.ok) b0.b = mkVal(p, o.mt[0]); // a fama ganha na assinatura não conta para a meta
  d.mkr = mkRenda(p, sc); fx(S, { k: "mk", pid: p.pid, m: o.id }, t); addLog(S, `${p.name} assinou com a ${M.n}${de ? ` e deixou a ${de}` : ""}`, t);
  card(S, p, { ic: "👟", deck: "m", n: `Assinou com a ${M.n}`, txt: `${M.s} A renda cai junto com cada salário, e bater a meta aumenta tudo em 50%.`, mkid: o.id, d: [d] }, t);
}
function checkMarca(S, p, t, d) {
  const K = p.mk; if (!K || K.ok || mkVal(p, K.mt[0]) - K.b < K.mt[1]) return;
  K.ok = 1; p.metas = (p.metas || 0) + 1; const M = MARCAS[K.id], x = apply0(S, p, MK_BONUS[M.nv], t);
  d.mkok = K.id; d.m = (d.m || 0) + (x.m || 0); d.f = (d.f || 0) + (x.f || 0);
  fx(S, { k: "meta", pid: p.pid, m: K.id, v: x.m }, t); addLog(S, `${p.name} bateu a meta da ${M.n}: bônus e renda 50% maior`, t);
}

/* ---------- documentário: o que ficou marcado em cada carreira ---------- */
const CAR_MAX = 4; // guarda só os 4 melhores e os 4 piores momentos de cada um
function moment(S, p, o) {
  if (o.deck === "l" && (o.d || []).some(d => d.pid === p.pid && d.skip)) p.les = (p.les || 0) + 1;
  if (o.deck === "E") p.rp = o.n;
  (o.d || []).concat({ pid: p.pid }).forEach(d => { const q = d && P(S, d.pid); if (!q || !q.club) return; const L = q.cls = q.cls || []; if (!L.length || L[L.length - 1][0] !== q.club) { if (L.length < 14) L.push([q.club, q.cid || 0, ageOf(q)]); else L[13] = [q.club, q.cid || 0, ageOf(q)]; } });
  if (!o.deck || ["q", "k", "F", "E"].includes(o.deck)) return;
  (o.d || []).forEach(d => {
    const q = d && P(S, d.pid); if (!q || q.ret) return;
    const x = Math.round((d.m || 0) / 40 + (d.f || 0) + (d.i || 0) + (d.t ? (o.tw || 2) * 5 : 0)); if (!x) return;
    const L = q.car = q.car || [], same = L.find(c => c.n === o.n && (c.x > 0) === (x > 0)); if (same) { if (Math.abs(x) <= Math.abs(same.x)) return; L.splice(L.indexOf(same), 1); }
    L.push({ a: ageOf(q), n: cleanTxt(o.n, 60), t: cleanTxt(o.txt, 130), x, dk: o.deck, tt: d.t ? 1 : 0, c: q.club, o: ((q.pid !== p.pid ? p : (o.d || []).map(z => z && z.pid !== p.pid && P(S, z.pid)).find(Boolean)) || {}).name || "" });
    const side = L.filter(c => (c.x > 0) === (x > 0)); if (side.length > CAR_MAX) L.splice(L.indexOf(side.sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]), 1);
  });
}
// tipos de filme: o que mais combina com a carreira vence; dois jogadores não dividem o mesmo título
const isBase = c => /\(base\)|Escolinha/.test(c);
const FILMS = [
  ["mundo", "O Dono do Mundo", "Épico", "O planeta parou para assistir.", (p, c) => p.copa ? 100 : 0],
  ["tacas", "Colecionador de Taças", "Épico", "Faltou espaço na estante.", (p, c) => (p.tit || 0) >= 6 ? 50 + p.tit * 4 : 0],
  ["idolo", "Ídolo Eterno", "Drama", "A camisa que virou pele.", (p, c) => p.idol >= 45 ? 30 + p.idol * .6 : 0],
  ["deserto", "Areia, Sol e Milhões", "Aventura", "Ninguém viu os jogos. Todo mundo viu a conta.", (p, c) => p.hist.includes("H1") ? 62 : 0],
  ["rival", "O Outro Lado do Muro", "Suspense", "Ele atravessou a rua. A torcida nunca esqueceu.", (p, c) => p.hist.includes("D2") ? 50 - Math.min(0, p.idol) : 0],
  ["fuga", "O Cigano da Bola", "Aventura", "Nunca desfez a mala.", (p, c) => c.length >= 6 ? 34 + c.length * 5 : 0],
  ["vidro", "Joelho de Vidro", "Drama", "O adversário mais duro era o departamento médico.", (p, c) => (p.les || 0) >= 2 ? 36 + p.les * 12 : 0],
  ["vaiado", "Vaiado em Casa", "Comédia dramática", "Uma relação complicada com a arquibancada.", (p, c) => p.idol < 0 ? 58 - p.idol : 0],
  ["falido", "Craque no Vermelho", "Comédia", "Ganhou tudo. Gastou mais.", (p, c) => p.money < 400 ? 66 : 0],
  ["capa", "Capa de Revista", "Biografia", "Onde ele ia, o flash ia atrás.", (p, c) => p.fama >= 70 ? p.fama * .75 : 0],
  ["quase", "Quase Lá", "Drama", "A taça passou perto. Várias vezes.", (p, c) => (p.tit || 0) <= 1 ? 60 : 0],
  ["europa", "Passaporte Carimbado", "Aventura", "Saudade, frio e gol.", (p, c) => p.hist.includes("F1") ? 44 : 0],
  ["doutor", "Doutor da Bola", "Biografia", "Um livro numa mão, a chuteira na outra.", (p, c) => p.plan ? 40 : 0],
  ["magnata", "O Magnata", "Suspense", "Primeiro a bola. Depois, os negócios.", (p, c) => p.money >= 5000 ? 48 : 0],
  ["raiz", "Coração na Chuteira", "Romance", "Amor à primeira camisa.", (p, c) => p.hist.includes("D1") ? 38 : 0],
  ["operario", "Operário da Bola", "Documentário", "Ninguém fez barulho por ele. Ele fez a história.", () => 20],
  ["estrada", "Pé na Estrada, Bola no Pé", "Road movie", "Todo campo leva a algum lugar.", () => 10]
];
const JORNAIS = ["O Gandula", "Diário da Arquibancada", "Folha da Resenha", "Gazeta do Escanteio", "Tribuna da Bola"];
const FALAS = ["“Eu durmo tranquilo”, disse o craque.", "“Quem fala de mim nunca chutou uma bola”, rebateu.", "Procurado, o jogador mandou um emoji.", "“Foi tudo culpa do gramado”, garantiu.", "A mãe do jogador saiu em sua defesa.", "“Próxima pergunta”, encerrou a assessoria.", "O roupeiro viu tudo e não quis comentar."];
// duelos e trapalhadas entre jogadores: manchete e texto na voz do jornal ({j} = dono do filme, {o} = o outro)
const MANCH = {
  "Briga no vestiário": ["Soco no vestiário", "{j} e {o} saíram no braço. Multa para os dois."],
  "Clássico": ["Perdeu o clássico para {o}", "{o} saiu rindo do estádio. {j} saiu pela porta dos fundos."],
  "Cavadinha": ["Humilhação na cavadinha", "{o} levou a melhor na cavadinha e ainda mandou beijo para a torcida."],
  "Roubou a vaga": ["Perdeu a vaga para {o}", "{o} chegou, treinou bem e ficou com a camisa titular."],
  "Treta nas redes": ["Treta com {o} na internet", "Foram 47 postagens numa madrugada. {o} venceu nos comentários."],
  "Disputa de pênaltis": ["Caiu nos pênaltis para {o}", "{j} pediu para bater de novo. O juiz não deixou."],
  "Empresário em comum": ["O empresário era dos dois", "Uma comissão de {j} foi parar na conta de {o}."],
  "Peneira rival": ["Perdeu a vaga para {o}", "Os dois na mesma peneira. Só um passou."]
};
const SEM_TRETA = ["Comprou casa para a mãe", "Lesão evitada!", "Jogo de despedida", "Convocação disputada", "Padrinho", "Contrato de imagem", "Troca de clubes", "Dupla de ataque", "Troca de camisa"];
function narra(c, J) {
  const m = MANCH[c.n], g = s => s.replace(/\{j\}/g, J).replace(/\{o\}/g, c.o || "um rival"); if (m && c.x < 0) return { q: g(m[0]), x: g(m[1]) };
  const i = c.dk === "z" ? c.n.lastIndexOf(": ") : -1, v = s => s.replace(/(^|[^\p{L}])[Vv]ocê(?!\p{L})/gu, "$1" + J).replace(/\bte (\S+)/g, "$1 " + J);
  return i > 0 ? { q: v(c.n.slice(0, i)), x: `${v(c.t)} A decisão: ${c.n[i + 2].toLowerCase() + c.n.slice(i + 3)}.` } : { q: v(c.n), x: v(c.t) };
}
function filmOf(S, p, used) {
  const cl = (p.cls || []).filter(c => !isBase(c[0])), names = [...new Set(cl.map(c => c[0]))], H = CLUBS_BR[p.heart], car = p.car || [], J = p.name;
  const cand = FILMS.map(f => [f, f[4](p, names)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  let pk = cand.find(x => !used[x[0][0]]), n = 1; if (!pk) { pk = cand[0]; n = used[pk[0][0]] + 1; } const F = pk[0]; used[F[0]] = (used[F[0]] || 0) + 1;
  const leve = c => ["l", "t", "s"].includes(c.dk) ? 40 : 0, neg = car.filter(c => c.x < 0 && !SEM_TRETA.includes(c.n)).sort((a, b) => a.x + leve(a) - b.x - leve(b))[0];
  const bom = car.filter(c => c.x > 0 && c.dk !== "x").sort((a, b) => b.x - a.x), pos = bom.find(c => !c.tt && c.dk !== "z") || bom.find(c => !c.tt) || bom[0];
  const h = k => p.hist.includes(k), ch = [];
  ch.push({ k: "campinho", t: "O começo", a: 12, x: `Escolinha do bairro, camisa do ${H[0]} no corpo e um sonho. ${h("B1") ? "Levava os livros na mesma mochila da chuteira." : h("B2") ? "Largou o caderno: era bola ou nada." : "A bola ainda era maior que a perna."}` });
  if (cl.length) ch.push({ k: h("F1") ? "europa" : h("D2") ? "contrato" : "estrada", t: "A estrada", a: cl[0][2], cl: cl.slice(0, 8).map(c => [c[0], c[1]]), x: `${h("D1") ? `Escolheu o ${H[0]}, o clube do coração.` : h("D2") ? `Trocou o ${H[0]} pelo ${p.d2 || H[4]}, por um salário que não dava para recusar.` : `Estreou pelo ${cl[0][0]}.`} ${h("F1") ? "Foi cedo para a Europa." : h("F2") ? "Disse não à Europa e ficou no Brasil." : ""} ${names.length > 1 ? `Vestiu ${names.length} camisas na carreira.` : "Vestiu uma camisa só, do começo ao fim."}`.replace(/\s+/g, " ").trim() });
  if (pos) ch.push({ k: "estadio", t: "O auge", a: pos.a, ...narra(pos, J) });
  const tt = {}; (p.tits || []).forEach(x => { tt[x.n] = tt[x.n] || { n: x.n, w: x.w, c: 0 }; tt[x.n].c++; });
  const T = Object.values(tt).sort((a, b) => b.w - a.w || b.c - a.c);
  ch.push({ k: "taca", t: T.length ? "As taças" : "A estante vazia", tt: T.slice(0, 6).map(x => [x.n, x.c]), x: T.length ? (p.copa ? "Levantou a Copa do Mundo. O resto é nota de rodapé." : p.tit === 1 ? "Foi uma só, e valeu por todas." : `Foram ${p.tit} títulos. ${T[0].w >= 5 ? "Um deles, dos maiores que existem." : "Cada um com a sua festa."}`) : "Nenhum título. A história ficou nos vestiários, nas viagens e nos amigos." });
  if (neg) { const s = J.length + neg.n.length + p.pos + (p.tit || 0); ch.push({ k: "jornal", t: "A maior polêmica", a: neg.a, j: JORNAIS[s % JORNAIS.length], ...narra(neg, J), f: FALAS[(s * 7 + neg.a) % FALAS.length], c: neg.c }); }
  else ch.push({ k: "jornal", t: "A maior polêmica", j: JORNAIS[J.length % JORNAIS.length], q: "Nada consta", x: "Carreira sem um escândalo sequer. Os jornalistas pediram demissão.", f: "O filme quase não saiu por falta de treta." });
  const R = p.rival && P(S, p.rival);
  ch.push({ k: h("H1") ? "deserto" : "praia", t: p.ret ? "O último apito" : "Fim antes da hora", a: p.ret ? 38 : ageOf(p), x: `${p.ret ? `Pendurou as chuteiras no ${cl.length ? cl[cl.length - 1][0] : p.club}${p.rp ? `. Prêmio da despedida: ${p.rp.toLowerCase()}` : ""}.` : "A partida acabou com a carreira ainda em campo."}${R ? (p.rivW ? ` Terminou na frente do rival ${R.name}.` : ` O rival ${R.name} não deixou passar.`) : ""}` });
  return { id: F[0], t: F[1] + (n > 1 ? " " + n : ""), g: F[2], s: F[3], ch, leg: legado(p) };
}
function makeFilms(S) { const used = {}, out = {}; S.players.slice().sort((a, b) => legado(b) - legado(a)).forEach(p => { out[p.pid] = filmOf(S, p, used); }); return out; }
// votação do melhor filme (não muda o vencedor da partida): fecha quando todo mundo que está na sala votou ou o anfitrião encerra
function filmClose(S) {
  const V = S.win.fv, c = {}; Object.values(V.v).forEach(x => { c[x] = (c[x] || 0) + 1; }); const mx = Math.max(0, ...Object.values(c)); if (!mx) return false;
  V.res = { c, win: Object.keys(c).filter(k => c[k] === mx) }; return true;
}
function filmVote(S, a, pid) {
  const V = S.win && S.win.fv; if (!V || V.res) return false;
  if (a.t === "filmclose") return pid === S.hostPid && filmClose(S);
  if (a.v === pid || !P(S, a.v)) return false; V.v[pid] = a.v;
  if (S.players.every(p => V.v[p.pid] || !isOn(S, p.pid))) filmClose(S);
  return true;
}

/* ---------- turno ---------- */
function nextTurn(S, t) {
  const G = S.g, A = alive(S);
  if (!A.length) return finish(S, t);
  let i = G.order.indexOf(G.turn);
  for (let k = 0; k < G.order.length; k++) {
    i = (i + 1) % G.order.length; const p = P(S, G.order[i]);
    if (!p || p.ret) continue;
    if (i === 0 || G.order.length === 1) { G.round++; tlSnap(S, G, legado); }
    if (p.skip > 0) { p.skip--; addLog(S, `${p.name} está lesionado e perde a vez`, t); fx(S, { k: "skip", pid: p.pid }, t); continue; }
    if (!isOn(S, p.pid)) autoTrain(S, p, t);
    G.turn = p.pid; G.step = "spin"; G.pend = null; G.mv = null; G.dl = dl(S, t, S.settings.tTurn); return;
  }
  // todos pularam: tenta de novo na próxima volta
  const p = P(S, A[0].pid); G.turn = p.pid; G.step = "spin"; G.pend = null; G.dl = dl(S, t, S.settings.tTurn);
}
// roleta sem vício: cada jogador tira de um saco embaralhado com 1 a 10 (reabastecido antes de esvaziar, para não dar pra contar)
// e o mesmo número não sai duas vezes seguidas para a mesma pessoa
function spinV(p) {
  if (!Array.isArray(p.bag) || p.bag.length <= 4) { const b = (Array.isArray(p.bag) ? p.bag : []).concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } p.bag = b; }
  let k = p.bag.length - 1; if (p.bag[k] === p.lastV) { const j = p.bag.findIndex(x => x !== p.lastV); if (j >= 0) k = j; }
  const v = p.bag.splice(k, 1)[0]; p.lastV = v; return v;
}
function spin(S, t) {
  const G = S.g, p = P(S, G.turn), v = spinV(p);
  let pos = p.pos; const path = [], pays = [];
  for (let k = 0; k < v; k++) {
    const n = nd(pos); if (!n.next.length) break;
    pos = n.t === "F" ? n.next[p.lane[n.fork]] : n.next[0];
    path.push(pos); const m = nd(pos);
    if (tyOf(S, pos) === "p" && k < v - 1) pays.push(pos);
    if (m.t === "F" || m.t === "E") break;
  }
  p.pos = pos; G.mv = { pid: p.pid, from: path.length ? (BOARD.N.find(n => n.next.includes(path[0])) || {}).id : pos, path, v, t };
  G.step = "move"; G.dl = t + SPIN + path.length * HOP + 350; G.spinV = v;
  pays.forEach(id => payday(S, p, id, t, true));
  addLog(S, `${p.name} girou ${v}`, t);
}
function salary(p, seg) { return Math.round((SEGS[seg] || SEGS.A).sal + p.spons + mkRenda(p, (SEGS[seg] || SEGS.A).sc)); }
function payday(S, p, id, t, passing) {
  const seg = nd(id).seg; let v = salary(p, seg); p.tp = (p.tp || 0) + 1;
  if (p.skipPay) { p.skipPay = 0; fx(S, { k: "nopay", pid: p.pid }, t); addLog(S, `${p.name} ficou sem salário (perdeu a vaga)`, t); return 0; }
  p.money += v; fx(S, { k: "pay", pid: p.pid, v, sq: id }, t);
  return v;
}
function card(S, p, o, t, extra) { moment(S, p, o); S.g.pend = Object.assign({ k: "card", pid: p.pid, d: [] }, o); S.g.step = "act"; S.g.dl = (extra || 0) + dl(S, t, Math.min(S.settings.tTurn, 14)); }
function land(S, t) {
  const G = S.g, p = P(S, G.turn), n = Object.assign({}, nd(p.pos), { t: tyOf(S, p.pos) }), sc = segOf(p).sc;
  G.mv = null;
  switch (n.t) {
    case "F": { const F = FORKS[n.fork]; G.pend = { k: "fork", pid: p.pid, f: n.fork, n: F.n, opts: [F.a, F.b].map(x => ({ seg: x[0], n: x[1], d: x[2] })) }; G.step = "act"; G.dl = dl(S, t, S.settings.tTurn); return; }
    case "E": return retire(S, p, t);
    case "p": { const v = payday(S, p, p.pos, t); return card(S, p, { ic: "💰", n: "Dia de pagamento", txt: `Caiu o salário de ${SEGS[n.seg].n.toLowerCase()}${p.spons || p.mk ? " + patrocínio" : ""} e mais 1 ponto de treino.`, d: [{ pid: p.pid, m: v, tp: 1 }] }, t); }
    case "o": if (Math.random() < 0.4) { const V = CARDS_V.filter(v => v.need(p)); if (V.length) { const X = pick(V); G.pend = { k: "choice", pid: p.pid, n: X.n, txt: X.txt, life: 1, emp: false, opts: X.opts.map(o => ({ n: o[0], e: o[1] })) }; G.step = "act"; G.dl = dl(S, t, S.settings.tTurn); return; } }
    // falls through
    case "c": if (n.t === "c" && ["H1", "H2", "I"].includes(n.seg) && Math.random() < 0.5) { // carta de veterano
      const C = CARDS_VET[deal(S, "v", CARDS_VET.length)], T = C[3] ? tacasDe(p)[0] : null, d = apply(S, p, T ? Object.assign({ t: 1, tn: T[0], tw: T[1] }, C[2]) : C[2], t);
      if (d.t) fx(S, { k: "title", pid: p.pid, tn: d.tn }, t);
      addLog(S, `${p.name}: ${C[0]}`, t); return card(S, p, { ic: d.t ? "🏆" : "🧓", deck: "c", kick: "Carta de veterano", n: C[0], txt: C[1] + (T ? ` Título: ${T[0]}.` : ""), tw: d.t ? (T ? T[1] : C[2].tw) : 0, d: [d] }, t);
    }
    { const C = n.t === "c" ? CARDS_C[deal(S, "c", CARDS_C.length)] : CARDS_O[deal(S, "o", CARDS_O.length)]; const d = apply(S, p, C[2], t); addLog(S, `${p.name}: ${C[0]}`, t); return card(S, p, { ic: SQ[n.t].ic, deck: n.t, n: C[0], txt: C[1], d: [d] }, t); }
    case "a": { G.saDeck = G.saDeck && G.saDeck.length ? G.saDeck : shuffle(CARDS_SA.map((_, i) => i)); const C = CARDS_SA[G.saDeck.pop()], d = apply(S, p, C[3], t); addLog(S, `${p.name}: ${C[0] === "s" ? "sorte" : "azar"}, ${C[1]}`, t); return card(S, p, { ic: C[0] === "s" ? "🍀" : "💥", deck: "a", kick: C[0] === "s" ? "Sorte!" : "Azar!", luck: C[0], n: C[1], txt: C[2], d: [d] }, t); }
    case "l": { const d = apply(S, p, { skip: 1, inj: 1, m: -5 }, t); return card(S, p, { ic: "🩹", deck: "l", n: d.saved || d.fit ? "Lesão evitada!" : "Lesão muscular", txt: d.fit ? "Sentiu a coxa, mas o preparo físico em dia segurou. Segue jogando." : d.saved ? "O fisioterapeuta particular salvou você. Segue jogando." : "Departamento médico: perde a próxima vez e paga o tratamento.", d: [d] }, t); }
    case "k": { const opts = Object.keys(KEEP).filter(k => !p.cards.includes(k)); if (!opts.length) { const d = apply(S, p, { m: 10 }, t); return card(S, p, { ic: "🎴", n: "Bônus", txt: "Você já tem todas as cartas guardadas. Leve um bônus.", d: [d] }, t); } const k = pick(opts); p.cards.push(k); return card(S, p, { ic: KEEP[k].ic, deck: "k", n: KEEP[k].n, txt: KEEP[k].d + " Fica guardada com você.", d: [] }, t); }
    case "t": { // final: o jogador gira a roleta
      const T = titleFor(p), M = mates(S, p), bonus = ({ B2: 2, D1: 1, F2: 2, H2: 2, H1: 1, I: 1, F1: 1 }[n.seg] || 0) + (M.length ? 1 : 0) - (T.w >= 5 ? 2 : T.w >= 4 ? 1 : 0), fin = lv(p, "fin"), need = Math.max(2, 6 - bonus - fin);
      return needRoll(S, p, { kind: "t", ic: "🏆", n: `Final ${artDe(T.n)} ${T.n}!`, tn: T.n, tw: T.w, txt: `${T.w >= 5 ? "A maior decisão do futebol. " : T.w >= 4 ? "Decisão continental. " : ""}Gire a roleta: precisa tirar ${need} ou mais para levantar a taça${T.w >= 4 ? " (taça grande vale mais legado e é mais difícil)" : ""}.${M.length ? ` Você joga ao lado de ${M.map(x => x.name).join(" e ")} (+1 na roleta), e se ganhar o título é de vocês.` : ""}`, need, tr: fin ? ["fin", 6 - bonus - need] : null, mates: M.map(x => x.pid) }, t);
    }
    case "m": return mkOffer(S, p, t);
    case "u": { // última dança: o veterano escolhe que taça vai buscar
      const at = lv(p, "fis") > lv(p, "fin") ? "fis" : "fin", fin = lv(p, at); // vale o melhor entre finalização e físico
      G.pend = { k: "cup", at, pid: p.pid, opts: tacasDe(p).map(T => ({ n: T[0], w: T[1], b: DANCA[T[1]], need: Math.max(2, DANCA[T[1]] - fin) })) }; G.step = "act"; G.dl = dl(S, t, S.settings.tTurn); return;
    }
    case "s": { // seleção
      const base = Math.max(2, 7 - Math.floor(p.fama / 15)), need = Math.max(2, base - lv(p, "men"));
      return needRoll(S, p, { kind: "s", ic: "🇧🇷", n: "Lista da seleção", txt: `O técnico vai anunciar os convocados. Gire a roleta: precisa de ${need} ou mais (quanto mais fama, mais fácil).`, need, tr: base > need ? ["men", base - need] : null, copa: ["G", "H2", "F2", "F1"].includes(n.seg) }, t);
    }
    case "q": { const Q = quiz(S); G.pend = { k: "quiz", pid: p.pid, q: Q.q, opts: Q.opts, ans: Q.ans, pick: null }; G.step = "act"; G.dl = dl(S, t, 15); return; }
    case "z": { const Z = CARDS_Z[deal(S, "z", CARDS_Z.length, i => !CARDS_Z[i][3] || CARDS_Z[i][3](p))], emp = p.cards.includes("emp"); G.pend = { k: "choice", pid: p.pid, n: Z[0], txt: typeof Z[1] === "function" ? Z[1](p) : Z[1], emp, opts: Z[2].map(o => ({ n: o[0], e: o[1] })) }; G.step = "act"; G.dl = dl(S, t, S.settings.tTurn); return; }
    case "x": return inter(S, p, t);
    default: return endAct(S, t);
  }
}
function quiz(S) {
  const pool = CRAQUES.slice(0, 260), c = S && S.g ? pool[deal(S, "q", pool.length)] : pick(pool), type = rnd(3);
  if (type === 0) { const opts = [c[1]]; while (opts.length < 4) { const o = pick(pool)[1]; if (!opts.includes(o)) opts.push(o); } shuffle(opts); return { q: `Em que clube joga ${c[0]}?`, opts, ans: opts.indexOf(c[1]) }; }
  if (type === 1) { const opts = [c[5]]; while (opts.length < 4) { const o = pick(pool)[5]; if (!opts.includes(o)) opts.push(o); } shuffle(opts); return { q: `Qual a seleção de ${c[0]}?`, opts, ans: opts.indexOf(c[5]) }; }
  const pos = { GOL: "Goleiro", ZAG: "Zagueiro", LD: "Lateral", LE: "Lateral", VOL: "Volante", MC: "Meia", MEI: "Meia", PD: "Ponta", PE: "Ponta", ATA: "Atacante", SA: "Atacante" };
  const right = pos[c[3]] || "Meia"; const opts = shuffle(["Goleiro", "Zagueiro", "Lateral", "Volante", "Meia", "Ponta", "Atacante"].filter(x => x !== right)).slice(0, 3).concat(right); shuffle(opts);
  return { q: `Em que posição joga ${c[0]}?`, opts, ans: opts.indexOf(right) };
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function inter(S, p, t) {
  const G = S.g, others = alive(S).filter(x => x.pid !== p.pid);
  let I = INTER[deal(S, "x", INTER.length, i => INTER[i].k !== "swap" || (p.cid && others.some(x => x.cid && x.cid !== p.cid)))];
  if (!S.settings.inter || !others.length) { if (I.k !== "fare") { const C = CARDS_C[deal(S, "c", CARDS_C.length)]; const d = apply(S, p, C[2], t); return card(S, p, { ic: "⚽", deck: "c", n: C[0], txt: C[1], d: [d] }, t); } }
  if (I.k === "fare") {
    const d = []; let tot = 0; const sc = segOf(p).sc;
    S.players.filter(x => x.pid !== p.pid).forEach(x => { const v = Math.round(5 * sc); x.money -= v; tot += v; d.push({ pid: x.pid, m: -v }); });
    p.money += tot; const me = apply(S, p, { i: 8, f: 3 }, t); me.m = tot; d.unshift(me);
    return card(S, p, { ic: "🎉", deck: "x", n: I.n, txt: I.d, d }, t);
  }
  if (I.k === "auc") { G.pend = { k: "auc", pid: p.pid, n: I.n, txt: I.d, base: Math.round(10 * segOf(p).sc), bids: {}, who: alive(S).map(x => x.pid) }; G.step = "act"; G.dl = dl(S, t, 15); return; }
  const tg = I.k === "swap" ? others.filter(x => x.cid && x.cid !== p.cid) : others;
  G.pend = { k: "target", pid: p.pid, card: I, opts: tg.map(x => x.pid) }; G.step = "act"; G.dl = dl(S, t, S.settings.tTurn);
}
function cupGo(S, i, t) {
  const X = S.g.pend, p = P(S, X.pid), o = X.opts[i], M = mates(S, p); addLog(S, `${p.name} foi buscar a última taça: ${o.n}`, t);
  needRoll(S, p, { kind: "t", ic: "🕺", n: `Última dança: ${o.n}`, tn: o.n, tw: o.w, txt: `Uma última final, com a experiência de uma carreira inteira. Precisa tirar ${o.need} ou mais.${M.length ? ` Você joga ao lado de ${M.map(x => x.name).join(" e ")}: se ganhar, o título é de vocês.` : ""}`, need: o.need, tr: o.b > o.need ? [X.at, o.b - o.need] : null, mates: M.map(x => x.pid) }, t);
}
function duelRoll(p) { return 1 + rnd(10); }
function duelEnd(S, t) {
  const G = S.g, X = G.pend, p = P(S, X.a), q = P(S, X.b), I = X.card;
  const aw = X.ra + X.ba >= X.rb + X.bb; const W = aw ? p : q, L = aw ? q : p;
  W.vit = (W.vit || 0) + 1;
  const d = [apply(S, W, I.win, t), apply(S, L, I.lose, t)];
  return card(S, p, { ic: "🎲", deck: "x", n: I.n, txt: `${W.name} venceu o duelo.`, duel: { a: p.pid, b: q.pid, ra: X.ra, rb: X.rb, ba: X.ba, bb: X.bb, w: W.pid }, d }, t);
}
function resolveTarget(S, tgtPid, t) {
  const G = S.g, p = P(S, G.pend.pid), q = P(S, tgtPid), I = G.pend.card, sc = segOf(p).sc;
  addLog(S, `${p.name} jogou ${I.n} contra ${q.name}`, t);
  if (I.k === "pen" || I.k === "cav") {
    const n = I.k === "cav" ? 1 : S.settings.pens;
    G.pend = { k: "pen", pid: p.pid, a: p.pid, b: q.pid, cav: I.k === "cav", n: I.k, title: I.n, max: n, kicks: [], cur: null, stake: Math.round((I.k === "cav" ? 20 : 12) * sc) };
    penNext(S, t); return;
  }
  if (I.k === "duel") { // cada um gira o próprio dado
    G.pend = { k: "duel", pid: p.pid, a: p.pid, b: q.pid, card: I, ra: null, rb: null, ba: Math.floor(p.fama / 20) + lv(p, "men"), bb: Math.floor(q.fama / 20) + lv(q, "men") }; G.step = "act"; G.dl = dl(S, t, Math.max(20, S.settings.tTurn)); return;
  }
  if (I.k === "both") { const d = [apply(S, p, I.a, t), apply(S, q, I.b, t)]; return card(S, p, { ic: "🤝", deck: "x", n: I.n, txt: I.d, d }, t); }
  if (I.k === "swap") {
    const a = [p.club, p.cid, p.kit], b = [q.club, q.cid, q.kit]; [p.club, p.cid, p.kit] = b; [q.club, q.cid, q.kit] = a;
    const big = (isEU(p.cid) ? 2 : 0) + (CLUBS_BR.slice(0, 8).some(c => c[1] === p.cid) ? 1 : 0) >= (isEU(q.cid) ? 2 : 0) + (CLUBS_BR.slice(0, 8).some(c => c[1] === q.cid) ? 1 : 0);
    const d = [apply(S, p, big ? { f: 5 } : { m: 15 }, t), apply(S, q, big ? { m: 15 } : { f: 5 }, t)]; d[0].to = p.club; d[1].to = q.club;
    fx(S, { k: "transf", pid: p.pid, club: p.club, from: q.club }, t); fx(S, { k: "transf", pid: q.pid, club: q.club, from: p.club }, t);
    return card(S, p, { ic: "🔁", deck: "x", n: I.n, txt: `${p.name} foi para o ${p.club} e ${q.name} para o ${q.club}.`, d }, t);
  }
  if (I.k === "emp") { const v = Math.max(0, Math.min(Math.round(30 * sc), Math.round(q.money * 0.1))); q.money -= v; p.money += v; return card(S, p, { ic: "💼", deck: "x", n: I.n, txt: `O empresário tirou 10% de ${q.name} e repassou para ${p.name}.`, d: [{ pid: p.pid, m: v }, { pid: q.pid, m: -v }] }, t); }
  if (I.k === "img") { const tot = Math.round(30 * sc), big = p.fama >= q.fama ? p : q, sm = big === p ? q : p; const a = Math.round(tot * 2 / 3); big.money += a; sm.money += tot - a; return card(S, p, { ic: "📸", deck: "x", n: I.n, txt: `${big.name} tem mais fama e leva 2/3 da campanha.`, d: [{ pid: big.pid, m: a, f: 0 }, { pid: sm.pid, m: tot - a }] }, t); }
  endAct(S, t);
}
function penNext(S, t) {
  const G = S.g, X = G.pend, sa = X.kicks.filter(k => k.by === X.a && k.goal).length, sb = X.kicks.filter(k => k.by === X.b && k.goal).length;
  const na = X.kicks.filter(k => k.by === X.a).length, nb = X.kicks.filter(k => k.by === X.b).length;
  X.sc = [sa, sb];
  if (X.cav) { if (na === 1) return penEnd(S, t, X.kicks[0].goal ? X.a : X.b); }
  else {
    const left = (n) => Math.max(0, X.max - n);
    if (na <= X.max && nb <= X.max && (sa > sb + left(nb) || sb > sa + left(na))) return penEnd(S, t, sa > sb ? X.a : X.b);
    if (na >= X.max && nb >= X.max && na === nb) { if (sa !== sb) return penEnd(S, t, sa > sb ? X.a : X.b); if (na >= X.max + 3) return penEnd(S, t, Math.random() < 0.5 ? X.a : X.b, true); }
  }
  const kicker = na <= nb ? X.a : X.b; X.cur = { kicker, keeper: kicker === X.a ? X.b : X.a, kick: null, dive: null, dl: t + 12000 }; X.res = null;
  G.step = "act"; G.dl = t + 12000;
}
function penKick(S, t) {
  const G = S.g, X = G.pend, c = X.cur;
  // goleiro no canto certo defende quase sempre (finalização treinada passa mais); no canto errado é gol (às vezes na trave)
  const kf = lv(P(S, c.kicker) || {}, "fin");
  let g = c.kick !== c.dive; if (!g && Math.random() < 0.15 + kf * 0.1) g = true; else if (g && Math.random() < 0.07 - kf * 0.02) g = false;
  X.kicks.push({ by: c.kicker, side: c.kick, dive: c.dive, goal: g }); X.res = { by: c.kicker, side: c.kick, dive: c.dive, goal: g, t }; X.cur = null;
  G.step = "act"; G.dl = t + 2400; X.wait = 1;
}
function penEnd(S, t, w, coin) {
  const G = S.g, X = G.pend, W = P(S, w), L = P(S, w === X.a ? X.b : X.a); const v = Math.min(X.stake, Math.max(0, L.money)) || X.stake;
  W.vit = (W.vit || 0) + 1; L.money -= v; W.money += v; const d1 = apply(S, W, { f: X.cav ? 8 : 6 }, t), d2 = apply(S, L, { f: X.cav ? -6 : -3 }, t); d1.m = (d1.m || 0) + v; d2.m = (d2.m || 0) - v;
  if (!X.cav) fx(S, { k: "pen", pid: w }, t);
  addLog(S, `${W.name} venceu ${X.title.toLowerCase()} contra ${L.name}`, t);
  const kicks = X.kicks, sc = X.sc;
  card(S, P(S, X.pid), { ic: "🥅", deck: "x", n: X.title + (coin ? " (cara ou coroa)" : ""), txt: `${W.name} venceu${X.cav ? " a cavadinha" : ` por ${Math.max(...sc)} a ${Math.min(...sc)}`}!`, pens: { a: X.a, b: X.b, kicks, cav: X.cav, max: X.max }, d: [d1, d2] }, t);
}
function resolveAuction(S, t) {
  const G = S.g, X = G.pend; let best = null, bv = 0;
  X.who.forEach(pid => { const v = X.bids[pid] || 0; if (v > bv || (v === bv && v > 0 && pid === X.pid)) { bv = v; best = pid; } });
  const d = [];
  if (best) { const W = P(S, best); W.money -= bv; W.spons += Math.round(X.base * 0.6); const x = apply(S, W, { f: 5 }, t); x.m = -bv; x.spons = Math.round(X.base * 0.6); d.push(x); }
  card(S, P(S, X.pid), { ic: "🔨", deck: "x", n: X.n, txt: best ? `${P(S, best).name} levou o patrocínio com R$ ${bv} mil.` : "Ninguém deu lance. O patrocinador foi embora.", bids: X.bids, d }, t);
}
function chooseFork(S, i, t) {
  const G = S.g, p = P(S, G.pend.pid), F = G.pend; const seg = F.opts[i].seg; p.lane[F.f] = i; p.hist.push(seg);
  const sc = SEGS[seg].sc, d = [];
  const H = CLUBS_BR[p.heart];
  if (seg === "B1") { p.plan = true; p.club = H[0] + " (base)"; p.cid = H[1]; }
  if (seg === "B2") { p.club = H[0] + " (base)"; p.cid = H[1]; d.push(apply(S, p, { f: 3 }, t)); }
  if (seg === "D1") { setClub(S, p, H); d.push(apply(S, p, { i: 15 }, t)); }
  if (seg === "D2") { const nome = n => CLUBS_BR.find(c => c[0] === n), n = c => emClube(S, p).filter(x => x.cid === c[1]).length; let R = nome(H[4]) || CLUBS_BR[0]; const R2 = nome(RIVAL2[H[0]]); if (R2 && n(R2) < n(R)) R = R2; // o maior rival já tem gente da mesa: vai para o outro rival
    setClub(S, p, R); p.d2 = R[0]; const x = apply(S, p, { i: -10, f: 5, M: 150 * (p.cards.includes("emp") ? 1.5 : 1) }, t); if (p.cards.includes("emp")) p.cards.splice(p.cards.indexOf("emp"), 1); d.push(x); }
  if (seg === "F1") { setClub(S, p, pickClub(S, p, Math.random() < 0.6 ? CLUBS_EU.slice(0, GIGANTES) : CLUBS_EU)); d.push(apply(S, p, { f: 10 }, t)); }
  if (seg === "F2") { d.push(apply(S, p, { i: 10, f: 3 }, t)); }
  if (seg === "H1") { setClub(S, p, pickClub(S, p, CLUBS_AR)); const old = p.fama; p.fama = 0; d.push({ pid: p.pid, f: -old, m: 0 }); const x = apply(S, p, { M: 500 }, t); d[0].m = x.m; }
  if (seg === "H2") { d.push(apply(S, p, { f: 5, t: 0 }, t)); }
  fx(S, { k: "fork", pid: p.pid, seg }, t);
  addLog(S, `${p.name} escolheu: ${F.opts[i].n}`, t);
  card(S, p, { ic: "🔀", deck: "F", n: F.opts[i].n, txt: SEGS[seg].n + ": " + F.opts[i].d + (p.club ? ` Novo clube: ${p.club}.` : ""), d: d.filter(nonzero), mk: F.f === 2 ? 1 : 0 }, t); // no primeiro contrato profissional chega também o primeiro patrocínio
}
function needRoll(S, p, o, t) { S.g.pend = Object.assign({ k: "need", pid: p.pid }, o); S.g.step = "act"; S.g.dl = dl(S, t, S.settings.tTurn); }
const RET_WHEEL = [[null], ["Homenagem no estádio", "+10 de fama", { f: 10 }], ["Homenagem no estádio", "+10 de fama", { f: 10 }], ["Estátua na porta do clube", "+15 de idolatria", { i: 15 }], ["Estátua na porta do clube", "+15 de idolatria", { i: 15 }], ["Vira comentarista de TV", "+R$ 200 mil", { M: 200 }], ["Virou técnico e foi campeão", "+1 título como técnico e +R$ 100 mil", { t: 1, tn: "Título como técnico", tw: 3, M: 100 }], ["Hall da Fama", "+1 título honorário e +10 de fama", { t: 1, tn: "Hall da Fama", tw: 2, f: 10 }], ["Hall da Fama", "+1 título honorário e +10 de fama", { t: 1, tn: "Hall da Fama", tw: 2, f: 10 }], ["Documentário da sua carreira", "+25 de fama e +15 de idolatria", { f: 25, i: 15 }], ["LENDA ETERNA", "+2 títulos honorários e +20 de idolatria", { t: 2, i: 20 }]];
function resolveNeed(S, t) {
  const G = S.g, X = G.pend, p = P(S, X.pid), r = 1 + rnd(10), spin = { v: r, t };
  if (X.kind === "t") {
    const tn = X.tn || "Título", tw = X.tw || 2, big = tw >= 4;
    const win = r >= X.need, d = apply(S, p, win ? { t: 1, tn, tw, f: 3 + tw * 2, i: 2 + tw, m: 5 + tw * 6 } : { f: -2 }, t);
    const M = (X.mates || []).map(id => P(S, id)).filter(x => x && !x.ret && x.cid === p.cid), dm = win ? M.map(x => apply(S, x, { t: 1, tn, tw, f: 2 + tw, i: 2 + tw, m: 4 + tw * 4 }, t)) : [];
    if (win) fx(S, { k: "title", pid: p.pid, wait: SPIN, mates: M.map(x => x.pid), tn, big }, t);
    addLog(S, `${p.name} tirou ${r} e ${win ? (M.length ? `foi campeão junto com ${M.map(x => x.name).join(" e ")}!` : "foi campeão!") : "perdeu a final"}`, t);
    return card(S, p, { ic: "🏆", deck: "t", tn, tw, n: win ? (M.length ? `Campeões juntos: ${tn}!` : `Campeão ${artDe(tn)} ${tn}!`) : `Vice ${artDe(tn)} ${tn}`, txt: win ? (M.length ? `Levantaram a taça juntos pelo ${p.club}! ${M.map(x => x.name).join(" e ")} também ganha${M.length > 1 ? "m" : ""} o título.` : `Levantou a taça ${artDe(tn)} ${tn} pelo ${p.club}! ${tw >= 5 ? "Uma das maiores conquistas do futebol." : tw >= 4 ? "Título continental, a torcida não esquece." : "Título, bicho e festa com a torcida."}`) : "Bateu na trave. Medalha de prata no peito.", spin, need: X.need, ok: win, d: [d].concat(dm) }, t, SPIN);
  }
  if (X.kind === "s") {
    const ok = r >= X.need; if (ok) p.conv = (p.conv || 0) + 1;
    addLog(S, `${p.name} tirou ${r} ${ok ? "e foi convocado" : "e ficou fora da seleção"}`, t);
    if (ok && X.copa) { const cn = 6 - lv(p, "men"); const d = apply(S, p, { f: 6, m: 8 }, t); G.pend = { k: "need", kind: "copa", pid: p.pid, ic: "🏆", n: "Convocado! Agora é Copa do Mundo", txt: "Você foi para a Copa. Gire de novo: com " + cn + " ou mais o Brasil é campeão.", need: cn, tr: cn < 6 ? ["men", 6 - cn] : null, prev: { spin, need: X.need, d } }; G.dl = dl(S, t, S.settings.tTurn) + SPIN; return; }
    const d = apply(S, p, ok ? { f: 6, m: 8 } : { f: -2 }, t);
    return card(S, p, { ic: "🇧🇷", deck: "s", n: ok ? "Convocado!" : "Fora da lista", txt: ok ? "Seu nome saiu na lista da seleção. Fama e bônus." : "O técnico preferiu outro. Fica para a próxima.", spin, need: X.need, ok, d: [d] }, t, SPIN);
  }
  if (X.kind === "copa") {
    if (r >= X.need) p.copa = 1;
    const win = r >= X.need, d = apply(S, p, win ? { t: 1, tn: "Copa do Mundo", tw: 8, f: 15, i: 6, m: 20 } : { f: 2 }, t);
    if (win) fx(S, { k: "title", pid: p.pid, copa: 1, wait: SPIN }, t);
    addLog(S, `${p.name} ${win ? "foi CAMPEÃO DO MUNDO!" : "caiu na Copa"}`, t);
    return card(S, p, { ic: "🇧🇷", deck: "s", n: win ? "CAMPEÃO DO MUNDO!" : "Eliminado na Copa", txt: win ? "O país inteiro parou. Você é campeão do mundo!" : "Doeu, mas jogar uma Copa já entra para a história.", spin, need: X.need, ok: win, d: [d] }, t, SPIN);
  }
  if (X.kind === "ret") {
    const W = RET_WHEEL[r], f = X.mult || 1, e = {};
    Object.entries(W[2]).forEach(([k, v]) => { e[k] = k === "t" ? v : Math.round(v * f); });
    const d = apply(S, p, e, t);
    addLog(S, `${p.name} girou a roleta da aposentadoria: ${W[0]}`, t);
    return card(S, p, { ic: "🎡", deck: "E", n: W[0], txt: `Prêmio da aposentadoria: ${W[1]}${f > 1 ? ` (×${String(f).replace(".", ",")} por pendurar as chuteiras em ${p.ret}º)` : ""}.`, spin, ok: true, d: [d] }, t, SPIN);
  }
}
function retire(S, p, t) {
  const k = S.players.filter(x => x.ret).length; p.ret = k + 1;
  const bonus = RETIRE_BONUS[k] || 100, d = apply(S, p, { M: bonus + (p.plan ? 300 : 0) }, t);
  fx(S, { k: "ret", pid: p.pid, n: p.ret }, t); addLog(S, `${p.name} se aposentou (${p.ret}º)`, t);
  const mult = [1.6, 1.3, 1.15][k] || 1;
  needRoll(S, p, { kind: "ret", ic: "🏖️", n: `Aposentado! ${p.ret}º a pendurar as chuteiras`, txt: `Jogo de despedida com estádio lotado: R$ ${bonus} mil${p.plan ? " + R$ 300 mil do plano B (diploma)" : ""}. Agora gire a Roleta da Aposentadoria${mult > 1 ? `: quem para primeiro ganha prêmio maior (×${String(mult).replace(".", ",")})` : ""}.`, need: 0, mult, d0: d }, t);
}
function endAct(S, t) { const X = S.g.pend, p = X && X.mk && P(S, X.pid); if (p && !p.ret) return mkOffer(S, p, t); S.g.pend = null; if (alive(S).length === 0) return finish(S, t); nextTurn(S, t); }
// rival de carreira: sorteio em círculo, então todo mundo persegue alguém e é perseguido por alguém
function drawRivals(S, t) {
  const c = shuffle(S.players.map(x => x.pid));
  c.forEach((pid, i) => { const p = P(S, pid); p.rival = c[(i + 1) % c.length]; addLog(S, `Rival de carreira: ${p.name} precisa terminar na frente de ${P(S, p.rival).name}`, t); });
  fx(S, { k: "rival", pid: c[0] }, t); // um aviso só: cada aparelho mostra o próprio rival
}
function finish(S, t, reason) {
  // compara o legado sem o bônus de ninguém; empate não vale
  const won = S.players.filter(p => { const r = p.rival && P(S, p.rival); return r && legado(p) > legado(r); });
  won.forEach(p => { p.rivW = 1; addLog(S, `${p.name} terminou na frente do rival ${P(S, p.rival).name} (+${RIVAL} de legado)`, t); });
  if (S.g) tlSnap(S, S.g, legado);
  S.phase = "final";
  const rank = S.players.map(p => ({ pid: p.pid, leg: legado(p), money: p.money, fama: p.fama, tit: p.tit, tits: p.tits || [], idol: p.idol, ret: p.ret, club: p.club, cid: p.cid, hist: p.hist })).sort((a, b) => b.leg - a.leg);
  S.win = { pid: rank[0].pid, rank, reason: reason || "Maior legado da carreira", t };
  try { S.win.films = makeFilms(S); if (S.players.length >= 3) S.win.fv = { v: {}, res: null }; } catch (e) { delete S.win.films; }
  S.players.forEach(p => { delete p.car; delete p.cls; });
}

/* ---------- ações ---------- */
function applyAction(S, a, pid, t) {
  // revanche: mesma sala, mesmos jogadores e configurações, começa direto
  if (a && a.t === "rematch") { if (!applyAction(S, { t: "again" }, pid, t)) return false; applyAction(S, { t: "start" }, pid, t); return true; }
  if (!a || typeof a !== "object") return false;
  const p = P(S, pid);
  if (a.t === "join") { if (S.phase !== "lobby") return false; return addPlayer(S, pid, a.name); }
  if (a.t === "chat") { const txt = cleanTxt(a.txt, 200); if (!txt) return false; S.chat.push({ n: p ? p.name : "Visitante", c: p ? p.color : "#8d9bb4", txt, t }); if (S.chat.length > 60) S.chat.splice(0, S.chat.length - 60); return true; }
  if (a.t === "avatar") { if (!p) return false; p.av = cleanTxt(a.av, 7); if (a.lk != null) p.lk = String(a.lk).replace(/[^\d.]/g, "").slice(0, 44); return true; }
  if (!p) return false;
  const host = pid === S.hostPid;
  if (S.phase === "lobby") {
    if (a.t === "leave") { S.players = S.players.filter(x => x.pid !== pid); return true; }
    if (a.t === "rename") { const n = cleanTxt(a.name, 16); if (!n) return false; p.name = n; return true; }
    if (a.t === "kick") { if (!host || a.pid === pid) return false; S.players = S.players.filter(x => x.pid !== a.pid); return true; }
    if (a.t === "heart") { const i = +a.v; if (!(i >= 0 && i < CLUBS_BR.length) || S.players.some(x => x.pid !== pid && x.heart === i)) return false; p.heart = i; return true; }
    if (a.t === "set") { if (!host) return false; const opts = { tTurn: [15, 25, 40], pens: [3, 5], inter: [0, 1], rival: [0, 1] }; const v = +a.v; if (!opts[a.k] || !opts[a.k].includes(v)) return false; S.settings[a.k] = v; return true; }
    if (a.t === "start") {
      if (!host || S.players.length < 2) return false;
      S.players.forEach(resetPlayer); S.log = []; S.win = null; S.phase = "game"; S.startT = t;
      const order = shuffle(S.players.map(x => x.pid));
      S.g = { order, turn: order[order.length - 1], round: 0, step: "spin", pend: null, mv: null, dl: 0, ty: makeTypes() };
      addLog(S, "Começou a carreira! Todo mundo com 12 anos na escolinha.", t);
      if (S.settings.rival !== 0) drawRivals(S, t);
      nextTurn(S, t); S.g.round = 1; return true;
    }
    return false;
  }
  if (S.phase === "final" && (a.t === "filmvote" || a.t === "filmclose")) return filmVote(S, a, pid);
  if (S.phase === "final") { if (a.t === "again" && host) { S.phase = "lobby"; S.g = null; S.win = null; return true; } return false; }
  const G = S.g; if (!G) return false;
  if (a.t === "endgame" && host) { finish(S, t, "O anfitrião encerrou: maior legado até aqui"); return true; }
  if (a.t === "train") return train(S, p, a.a, t); // pode treinar a qualquer momento, sem gastar a vez
  if (a.t === "spin" && G.step === "spin" && pid === G.turn) { spin(S, t); return true; }
  const X = G.pend; if (G.step !== "act" || !X) return false;
  if (X.k === "need" && a.t === "need" && pid === X.pid) { resolveNeed(S, t); return true; }
  if (X.k === "card" && a.t === "ok" && pid === X.pid) { endAct(S, t); return true; }
  if (X.k === "fork" && a.t === "fork" && pid === X.pid && [0, 1].includes(+a.i)) { chooseFork(S, +a.i, t); return true; }
  if (X.k === "choice" && a.t === "choice" && pid === X.pid && X.opts[+a.i]) {
    const o = X.opts[+a.i], e = Object.assign({}, o.e); if (X.emp && e.m > 0) { e.m = Math.round(e.m * 1.5); p.cards.splice(p.cards.indexOf("emp"), 1); }
    const d = apply(S, p, e, t); addLog(S, `${p.name}: ${X.n} → ${o.n}`, t);
    card(S, p, { ic: "✍️", deck: "z", n: X.n + ": " + o.n, txt: X.emp && o.e.m > 0 ? "O empresário top arrancou 50% a mais." : X.txt, d: [d] }, t); return true;
  }
  if (X.k === "brand" && a.t === "brand" && pid === X.pid && (X.opts[+a.i] || (+a.i === -1 && X.cur))) { mkSign(S, +a.i, t); return true; }
  if (X.k === "cup" && a.t === "cup" && pid === X.pid && X.opts[+a.i]) { cupGo(S, +a.i, t); return true; }
  if (X.k === "quiz" && a.t === "quiz" && pid === X.pid && X.pick == null) {
    const i = +a.i; X.pick = i; const ok = i === X.ans; const d = apply(S, p, ok ? { f: 3, m: 10 } : { f: -1 }, t);
    card(S, p, { ic: "❓", deck: "q", n: ok ? "Acertou!" : "Errou!", txt: X.q + " Resposta: " + X.opts[X.ans] + ".", quiz: { q: X.q, opts: X.opts, ans: X.ans, pick: i }, d: [d] }, t); return true;
  }
  if (X.k === "target" && a.t === "target" && pid === X.pid && X.opts.includes(a.pid)) { resolveTarget(S, a.pid, t); return true; }
  if (X.k === "duel" && a.t === "droll") {
    if (pid === X.a && X.ra == null) X.ra = duelRoll(p); else if (pid === X.b && X.rb == null) X.rb = duelRoll(p); else return false;
    if (X.ra != null && X.rb != null) { X.done = t; G.dl = t + 2200; } // mostra os dois dados antes do resultado
    return true;
  }
  if (X.k === "pen" && X.cur) {
    const c = X.cur; const v = +a.v; if (![0, 1, 2].includes(v)) return false;
    if (a.t === "kick" && pid === c.kicker && c.kick == null) c.kick = v;
    else if (a.t === "dive" && pid === c.keeper && c.dive == null) c.dive = v;
    else return false;
    if (c.kick != null && c.dive != null) penKick(S, t);
    return true;
  }
  if (X.k === "auc" && a.t === "bid" && X.who.includes(pid) && X.bids[pid] == null) {
    const m = +a.v; if (![0, 1, 2, 4, 8].includes(m)) return false; X.bids[pid] = m * X.base;
    if (X.who.every(w => X.bids[w] != null)) resolveAuction(S, t); return true;
  }
  return false;
}
function gameTick(S, t) {
  if (S.phase !== "game" || !S.g) return false;
  const G = S.g;
  if (G.step === "spin") {
    if (!isOn(S, G.turn) && G.dl - t > 3000) { G.dl = t + 3000; return true; }
    if (t >= G.dl) { spin(S, t); return true; }
    return false;
  }
  if (G.step === "move" && t >= G.dl) { land(S, t); return true; }
  if (G.step !== "act" || !G.pend) return false;
  const X = G.pend, off = !isOn(S, X.pid);
  if (off && X.k !== "pen" && X.k !== "auc" && G.dl - t > 3000) { G.dl = t + 3000; return true; }
  if (t < G.dl) return false;
  if (X.k === "card") { endAct(S, t); return true; }
  if (X.k === "need") { resolveNeed(S, t); return true; }
  if (X.k === "fork") { chooseFork(S, rnd(2), t); return true; }
  if (X.k === "brand") { mkSign(S, X.cur ? -1 : rnd(X.opts.length), t); return true; }
  if (X.k === "cup") { cupGo(S, rnd(X.opts.length), t); return true; }
  if (X.k === "choice") return applyAction(S, { t: "choice", i: rnd(X.opts.length) }, X.pid, t) || (endAct(S, t), true);
  if (X.k === "quiz") { applyAction(S, { t: "quiz", i: -1 }, X.pid, t); return true; }
  if (X.k === "target") { resolveTarget(S, pick(X.opts), t); return true; }
  if (X.k === "duel") { if (X.ra == null) X.ra = duelRoll(P(S, X.a)); if (X.rb == null) X.rb = duelRoll(P(S, X.b)); if (!X.done) { X.done = t; G.dl = t + 2200; return true; } duelEnd(S, t); return true; }
  if (X.k === "auc") { X.who.forEach(w => { if (X.bids[w] == null) X.bids[w] = 0; }); resolveAuction(S, t); return true; }
  if (X.k === "pen") {
    if (X.wait) { X.wait = 0; penNext(S, t); return true; }
    if (X.cur) { if (X.cur.kick == null) X.cur.kick = rnd(3); if (X.cur.dive == null) X.cur.dive = rnd(3); penKick(S, t); return true; }
  }
  return false;
}
function view(S, pid) {
  const V = JSON.parse(JSON.stringify(S)); delete V.seqs; V.seq = (S.seqs || {})[pid] || 0;
  const X = V.g && V.g.pend;
  if (X && X.k === "quiz" && X.pick == null) delete X.ans;
  if (X && X.k === "pen" && X.cur) { if (pid !== X.cur.kicker && X.cur.kick != null) X.cur.kick = -1; if (pid !== X.cur.keeper && X.cur.dive != null) X.cur.dive = -1; }
  if (X && X.k === "auc") { const b = {}; Object.keys(X.bids).forEach(k => b[k] = k === pid ? X.bids[k] : -1); X.bids = b; }
  if (V.players) V.players.forEach(p => { delete p.bag; delete p.car; delete p.cls; if (p.pos != null) { p.age = ageOf(p); p.leg = legado(p); } });
  if (V.win && V.win.fv && !V.win.fv.res) { const v = V.win.fv.v; V.win.fv.n = Object.keys(v).length; V.win.fv.v = v[pid] ? { [pid]: v[pid] } : {}; } // voto secreto até fechar
  return V;
}
if (typeof module !== "undefined") module.exports = { pickClub, tacasDe, mkOffer, titleFor, DEF, newGame, applyAction, gameTick, view, P, legado, BOARD };
