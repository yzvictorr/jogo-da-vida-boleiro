/* ===== Jogo da Vida do Boleiro: tabuleiro, clubes e cartas ===== */
// tipos de casa
const SQ = {
  c: { n: "Carreira", i: "chuteira", ic: "⚽", col: "#3fa9f5" }, a: { n: "Sorte ou azar", i: "dado", ic: "🎲", col: "#e9c46a" }, o: { n: "Fora de campo", i: "celular", ic: "📱", col: "#a98bff" }, x: { n: "Interação", i: "dupla", ic: "🤝", col: "#ff8a3d" },
  p: { n: "Dia de pagamento", i: "moeda", ic: "💰", col: "#19c37d" }, l: { n: "Lesão", i: "lesao", ic: "🩹", col: "#ff4d61" }, t: { n: "Final", i: "taca", ic: "🏆", col: "#f7c948" },
  s: { n: "Seleção", i: "estrela", ic: "🇧🇷", col: "#2fe0c0" }, q: { n: "Quiz relâmpago", i: "quiz", ic: "❓", col: "#8b9dff" }, k: { n: "Carta guardada", i: "cartas", ic: "🎴", col: "#ff9ecb" },
  m: { n: "Patrocínio", i: "etiqueta", ic: "👟", col: "#ff5fa2" }, u: { n: "Última dança", i: "coroa", ic: "🕺", col: "#d9a441" },
  z: { n: "Proposta", i: "contrato", ic: "✍️", col: "#ffb86b" }, F: { n: "Decisão", i: "bifurca", ic: "🔀", col: "#ffffff" }, S: { n: "Início", i: "broto", ic: "🌱", col: "#19c37d" }, E: { n: "Aposentadoria", i: "guardasol", ic: "🏖️", col: "#f7c948" }
};
// fases: escala do dinheiro, salário (R$ mil por pagamento) e idade
const SEGS = {
  A: { n: "Categorias de base", sc: 1, sal: 3, age: [12, 15] },
  B1: { n: "Faculdade + base", sc: 1, sal: 2, age: [15, 17], lane: 1 }, B2: { n: "Foco total", sc: 1, sal: 4, age: [15, 17], lane: 1 },
  C: { n: "Estreia no profissional", sc: 3, sal: 30, age: [17, 19] },
  D1: { n: "Clube do coração", sc: 4, sal: 45, age: [19, 22], lane: 1 }, D2: { n: "Rival que paga mais", sc: 5, sal: 90, age: [19, 22], lane: 1 },
  E: { n: "Titular absoluto", sc: 6, sal: 90, age: [22, 25] },
  F1: { n: "Europa cedo", sc: 10, sal: 260, age: [25, 28], lane: 1 }, F2: { n: "Craque no Brasil", sc: 6, sal: 140, age: [25, 28], lane: 1 },
  G: { n: "Auge da carreira", sc: 10, sal: 220, age: [28, 31] },
  H1: { n: "Arábia", sc: 18, sal: 900, age: [31, 34], lane: 1 }, H2: { n: "Elite até o fim", sc: 12, sal: 320, age: [31, 34], lane: 1 },
  I: { n: "Fim de carreira", sc: 6, sal: 120, age: [34, 38] }
};
const SEG_SQ = { A: "coaqcocopaxtkopxctkq", B1: "qoqcokoqoaxpaqckqpxo", B2: "cpatlcoxaoptxlcxltpo", C: "xpoctmzpoatqzxocpxqzt", D1: "tctatcocktpcpaxktcox", D2: "zcpalcxctcoctazxolcp", E: "mxaxcpxaoqtskxtqokpsc", F1: "zmpaxtpcslpaoclzposx", F2: "tmtapcxctctosapsotxc", G: "xmlaqczsapxotpsltmoqz", H1: "ptoampctpuzcozpapocz", H2: "tutatmtcxscsqaptpqxc", I: "xtxaucpcxtzoqaztxpuc" }; // cada fase tem pelo menos 20 casas
const FORKS = {
  1: { n: "Escola ou só bola?", a: ["B1", "📚 Faculdade / plano B", "Salário menor, mais quiz e uma reserva garantida na aposentadoria."], b: ["B2", "⚽ Foco total", "Mais finais e mais fama logo cedo. Sem plano B."] },
  2: { n: "Primeiro contrato grande", a: ["D1", "❤️ Clube do coração", "+15 de idolatria. Salário menor, a torcida te adora."], b: ["D2", "💸 Rival que paga mais", "+R$ 150 mil de luvas e o dobro de salário. A torcida antiga te vaia."] },
  3: { n: "Hora de sair do Brasil?", a: ["F1", "✈️ Europa cedo", "Salário em euro e muita fama, mas adaptação e lesões pesam."], b: ["F2", "🇧🇷 Ficar no Brasil", "Mais finais, mais convocações e +10 de idolatria."] },
  4: { n: "A proposta milionária", a: ["H1", "🐪 Arábia", "Salário absurdo... e a fama zera. Ninguém vê os jogos."], b: ["H2", "🏆 Seguir na elite", "Mais títulos, seleção e jogos grandes até o fim."] }
};
// linhas do tabuleiro (serpentina): blocos em ordem
const ROWS = [[["S"], ["A"]], [["F", 1], ["B1", "B2"]], [["C"]], [["F", 2], ["D1", "D2"]], [["E"]], [["F", 3], ["F1", "F2"]], [["G"]], [["F", 4], ["H1", "H2"]], [["I"], ["END"]]];
const ROW_SCN = [0, 0, 1, 1, 2, 2, 3, 3, 4]; // cada cenário (fase da vida) ocupa duas linhas do tabuleiro

function buildBoard() {
  const N = []; let prevEnds = [];
  const add = (t, seg, x, y, extra) => { const n = Object.assign({ id: N.length, t, seg, x, y, next: [] }, extra || {}); N.push(n); prevEnds.forEach(e => N[e].next.push(n.id)); prevEnds = [n.id]; return n; };
  let rowW = 0; const rowsX = [];
  ROWS.forEach(r => { let w = 0; r.forEach(b => { w += b[0] === "S" || b[0] === "F" || b[0] === "END" ? 1 : b.length === 2 ? Math.max(SEG_SQ[b[0]].length, SEG_SQ[b[1]].length) : SEG_SQ[b[0]].length; }); rowsX.push(w); rowW = Math.max(rowW, w); });
  ROWS.forEach((r, ri) => {
    const dir = ri % 2 ? -1 : 1, y0 = ri * 3 + 1; let col = 0;
    const X = c => dir > 0 ? c : rowW - 1 - c;
    r.forEach(b => {
      if (b[0] === "S") { add("S", "A", X(col), y0); col++; return; }
      if (b[0] === "END") { add("E", "I", X(col), y0); col++; return; }
      if (b[0] === "F") { add("F", ["A", "C", "E", "G"][b[1] - 1], X(col), y0, { fork: b[1] }); col++; return; }
      if (b.length === 1) { const s = SEG_SQ[b[0]]; for (let i = 0; i < s.length; i++) add(s[i], b[0], X(col + i), y0); col += s.length; return; }
      const start = prevEnds.slice(), ends = [], w = Math.max(SEG_SQ[b[0]].length, SEG_SQ[b[1]].length);
      b.forEach((seg, li) => {
        prevEnds = start.slice(); const s = SEG_SQ[seg];
        for (let i = 0; i < s.length; i++) { const n = add(s[i], seg, X(col + (i + 0.5) * w / s.length - 0.5), y0 + (li ? 0.85 : -0.85)); if (i === 0) n.laneStart = li; }
        ends.push(prevEnds[0]);
      });
      prevEnds = ends; col += w;
    });
  });
  return { N, W: rowW, H: ROWS.length * 3 - 1 };
}
const BOARD = buildBoard();

// clubes do coração (Brasil) e rivais; Europa e Arábia
const CLUBS_BR = [["Flamengo", 614, "#c8102e", "#151515", "Fluminense"], ["Palmeiras", 1023, "#006437", "#ffffff", "Corinthians"], ["Corinthians", 199, "#151515", "#ffffff", "Palmeiras"], ["São Paulo", 585, "#e30613", "#151515", "Corinthians"], ["Santos", 221, "#ffffff", "#151515", "Corinthians"], ["Fluminense", 2462, "#8a1538", "#00613c", "Flamengo"], ["Vasco", 978, "#151515", "#d6001c", "Flamengo"], ["Botafogo", 537, "#151515", "#ffffff", "Flamengo"], ["Grêmio", 210, "#0d80bf", "#151515", "Internacional"], ["Internacional", 6600, "#e30613", "#ffffff", "Grêmio"], ["Atlético-MG", 330, "#151515", "#ffffff", "Cruzeiro"], ["Cruzeiro", 609, "#0033a0", "#ffffff", "Atlético-MG"], ["Bahia", 10010, "#0055a4", "#e30613", "Vitória"], ["Vitória", 2125, "#d6001c", "#151515", "Bahia"], ["Athletico-PR", 679, "#c8102e", "#151515", "Coritiba"], ["Coritiba", 776, "#00543a", "#ffffff", "Athletico-PR"], ["Fortaleza", 10870, "#0b3d91", "#e30613", "Ceará"], ["Ceará", 2029, "#151515", "#ffffff", "Fortaleza"], ["Sport", 8718, "#d71920", "#151515", "Náutico"], ["Náutico", 2646, "#e30613", "#ffffff", "Sport"]];
const CLUBS_EU = [["Real Madrid", 418], ["Barcelona", 131], ["Manchester City", 281], ["Liverpool", 31], ["Arsenal", 11], ["Chelsea", 631], ["Manchester United", 985], ["Paris Saint-Germain", 583], ["Bayern de Munique", 27], ["Borussia Dortmund", 16], ["Juventus", 506], ["Inter de Milão", 46], ["Milan", 5], ["Atlético de Madrid", 13], ["Napoli", 6195], ["Benfica", 294], ["Porto", 720], ["Sporting", 336], ["Tottenham", 148], ["Bayer Leverkusen", 15],
  ["Roma", 12], ["Lazio", 398], ["Atalanta", 800], ["Fiorentina", 430], ["Newcastle", 762], ["Aston Villa", 405], ["Everton", 29], ["Nottingham Forest", 703], ["Sevilla", 368], ["Betis", 150], ["Villarreal", 1050], ["Athletic Bilbao", 621], ["Real Sociedad", 681], ["Valencia", 1049], ["RB Leipzig", 23826], ["Eintracht Frankfurt", 24], ["Stuttgart", 79], ["Olympique de Marselha", 244], ["Lyon", 1041], ["Monaco", 162], ["Ajax", 610], ["PSV", 383], ["Feyenoord", 234], ["Galatasaray", 141], ["Fenerbahçe", 36], ["Besiktas", 114], ["Celtic", 371], ["Rangers", 124]];
const GIGANTES = 20; // os primeiros da lista são os gigantes: aparecem mais e são os da carta "Gigante europeu"
const CLUBS_AR = [["Al-Hilal", 1114], ["Al-Nassr", 18544], ["Al-Ahli", 18487], ["Al-Qadsiah", 26069], ["Al-Ittihad", 8023], ["Al-Ettifaq", 7732], ["Al-Shabab", 9840]];
const KEEP = { fisio: { n: "Fisioterapeuta particular", ic: "🩺", d: "Anula a próxima lesão." }, assess: { n: "Assessoria de imprensa", ic: "🎙️", d: "Anula a próxima perda de fama." }, emp: { n: "Empresário top", ic: "💼", d: "A próxima proposta vale 50% a mais." } };

// efeitos: m = dinheiro (× escala da fase, em R$ mil), M = dinheiro fixo, f = fama, t = títulos, i = idolatria, skip = perde a vez, back/fwd = casas
const CARDS_C = [
  ["Hat-trick no clássico", "Três gols e o estádio inteiro gritando seu nome.", { f: 8, i: 6, m: 10 }],
  ["Gol de bicicleta", "O lance rodou o mundo. Até a gringa repostou.", { f: 10, m: 5 }],
  ["Gol contra no último minuto", "Escorregou na área e mandou para a própria rede.", { f: -6, i: -5 }],
  ["Pênalti perdido na decisão", "Isolou a bola na arquibancada.", { f: -5, i: -4 }],
  ["Artilheiro do campeonato", "Bola de ouro do campeonato e bônus no contrato.", { f: 9, m: 25 }],
  ["Assistência de letra", "O passe mais bonito da rodada.", { f: 5, m: 5 }],
  ["Expulso por reclamação", "Gancho de três jogos e multa do clube.", { f: -3, m: -10 }],
  ["Seleção da rodada", "Nota 10 de todos os jornais.", { f: 4, m: 8 }],
  ["Banco de reservas", "O técnico novo não foi com a sua cara.", { f: -4, m: -5 }],
  ["Técnico novo te bancou", "Virou peça-chave do time.", { f: 5, i: 3, m: 8 }],
  ["Gol olímpico", "Direto do escanteio. Golaço histórico.", { f: 8, i: 4 }],
  ["Frango ao vivo", "Até o goleiro reserva riu.", { f: -5 }],
  ["Craque do jogo", "Ganhou o troféu e o prêmio em dinheiro.", { f: 4, m: 12 }],
  ["Bicho dobrado", "A diretoria pagou dobrado pela vitória.", { m: 20 }],
  ["Salário atrasado", "O clube está em crise. Três meses sem pagar.", { m: -15, i: 2 }],
  ["Gol de placa", "Driblou o time inteiro antes de tocar para o gol.", { f: 9, i: 5, m: 5 }],
  ["Virou capitão", "A faixa é sua. Respeito no vestiário.", { i: 8, f: 3 }],
  ["Contrato renovado com aumento", "Bônus de assinatura na conta.", { m: 30, i: 3 }],
  ["Briga com a torcida", "Fez o gesto errado na comemoração.", { i: -8, f: 2 }],
  ["Recorde do clube", "Entrou para a história como maior artilheiro.", { i: 10, f: 6 }],
  ["Pré-temporada nos EUA", "Amistosos e bônus de patrocinador.", { m: 15, f: 2 }],
  ["Joelho estalou no treino", "Tratamento caro e um mês parado.", { m: -10, skip: 1 }],
  ["Rebaixado", "O time caiu e você estava em campo.", { i: -6, f: -4, m: -10 }],
  ["Dribles no Instagram", "O vídeo do seu elástico viralizou.", { f: 6 }]
];
const CARDS_O = [
  ["Comercial de chuteira", "Virou garoto-propaganda da marca.", { m: 25, f: 4 }],
  ["Balada antes do jogo", "Foi flagrado às 4 da manhã. Multa e bronca.", { m: -15, f: -4, i: -5 }],
  ["Lançou um podcast", "Muita resenha e muitos seguidores.", { f: 6, m: 5 }],
  ["Comprou casa para a mãe", "O sonho de criança realizado.", { m: -30, i: 8 }],
  ["Investiu em criptomoeda", "A moeda derreteu em uma semana.", { m: -25 }],
  ["Investiu em imóveis", "O aluguel garante uma renda boa.", { m: 20 }],
  ["Música com MC famoso", "O clipe bombou no streaming.", { f: 7, m: 10 }],
  ["Polêmica no X", "Postou o que não devia.", { f: -6 }],
  ["Ação social na comunidade", "Escolinha gratuita no seu bairro.", { i: 9, m: -10, f: 3 }],
  ["Carro importado", "Gastou uma fortuna na máquina.", { m: -20, f: 2 }],
  ["Tatuagem do escudo", "A torcida pirou.", { i: 6 }],
  ["Abriu um restaurante", "Virou point dos jogadores.", { m: 15, f: 2 }],
  ["Golpe do empresário falso", "Assinou o papel errado.", { m: -30 }],
  ["Entrevista sincera", "Falou tudo o que pensa do técnico.", { f: 4, i: -3 }],
  ["Virou capa de game", "Seu rosto na capa do jogo de futebol.", { f: 10, m: 20 }],
  ["Festa de aniversário gigante", "Show, fogos e muita gente.", { m: -15, f: 3 }],
  ["Doou para o hospital da cidade", "Gesto lindo que comoveu o país.", { i: 7, f: 4, m: -10 }],
  ["Teve um filho", "Comemoração do gol embalando o bebê.", { i: 5, f: 3, m: -5 }]
];
// sorte ou azar: eventos de carreira que aparecem nas casas 🎲 (s = sorte, a = azar)
const CARDS_SA = [
  ["s", "Convocação de última hora", "Um titular se machucou e você foi chamado para a seleção.", { f: 8, i: 3 }],
  ["s", "Gol de falta no último lance", "A bola dormiu no ângulo e o estádio veio abaixo.", { f: 6, i: 4 }],
  ["s", "Olheiro da Europa na arquibancada", "Ele anotou seu nome no caderninho.", { f: 5, fwd: 2 }],
  ["s", "Prêmio de craque do mês", "Votação popular, troféu e cheque.", { f: 4, m: 12 }],
  ["s", "Patrocínio de energético", "Uma lata com a sua cara em todo posto do país.", { m: 18, f: 3 }],
  ["s", "Figurinha rara do álbum", "A criançada troca três figurinhas pela sua.", { f: 5, i: 2 }],
  ["s", "Técnico te elogiou na coletiva", "Chamou você de \"diferente\" e o mercado ouviu.", { f: 4, m: 5 }],
  ["s", "Bicho por classificação", "A diretoria liberou um bônus gordo.", { m: 20 }],
  ["s", "Herança do tio torcedor", "Ele deixou tudo pro sobrinho boleiro.", { m: 15 }],
  ["s", "Dancinha viralizou", "Sua comemoração virou trend.", { f: 7 }],
  ["s", "Golaço no Fla-Flu da várzea", "Jogou escondido no fim de semana e ninguém do clube viu.", { i: 4, f: 2 }],
  ["s", "Renovação automática", "Bateu a meta de jogos e o contrato renovou com aumento.", { m: 14, i: 3 }],
  ["s", "Gol na final do estadual", "Título e faixa de campeão.", { t: 1, tn: "Campeonato Estadual", tw: 1, f: 5 }],
  ["s", "Torcida fez música pra você", "O grito da arquibancada agora tem o seu nome.", { i: 8 }],
  ["s", "Seleção da temporada", "Entrou no time ideal do campeonato.", { f: 6, m: 8 }],
  ["s", "Atalho no treino", "O preparador físico liberou a folga e você descansou bem.", { fwd: 3 }],
  ["s", "Empresário conseguiu luvas", "Bônus por assinar com o patrocinador novo.", { m: 16 }],
  ["s", "Defesa de pênalti… como zagueiro", "O goleiro foi expulso e você pegou o pênalti.", { f: 8, i: 5 }],
  ["s", "Camisa esgotada na loja", "Sua camisa é a mais vendida do clube.", { m: 10, f: 4 }],
  ["s", "Jogo do século", "Dois gols numa virada histórica.", { f: 7, i: 6, m: 6 }],
  ["a", "Lesão no aquecimento", "Pisou na bola no aquecimento e torceu o tornozelo.", { skip: 1, inj: 1, m: -4 }],
  ["a", "Polêmica na balada", "Vídeo vazou às 5 da manhã, véspera de jogo.", { f: -5, i: -4, m: -8 }],
  ["a", "VAR anulou seu gol", "Impedimento de um fio de cabelo.", { f: -3 }],
  ["a", "Contrato de imagem cancelado", "Sua marca esportiva achou outro garoto-propaganda.", { m: -12, semmk: 1 }],
  ["a", "Perdeu o voo da delegação", "Chegou atrasado e o técnico te deixou no banco.", { skip: 1, f: -2 }],
  ["a", "Multa por atraso no treino", "O despertador não tocou de novo.", { m: -8, i: -2 }],
  ["a", "Gol contra ao vivo na TV aberta", "O vídeo virou meme em 10 minutos.", { f: -6 }],
  ["a", "Briga com o técnico", "Discutiu na beira do campo e foi afastado.", { f: -3, back: 2 }],
  ["a", "Clube atrasou os salários", "Três meses sem pagamento.", { m: -14 }],
  ["a", "Entrevista mal interpretada", "Uma frase fora de contexto incendiou a torcida.", { i: -7 }],
  ["a", "Celular hackeado", "Vazaram conversas do grupo do time.", { f: -4, i: -3 }],
  ["a", "Expulso no clássico", "Entrada dura no primeiro minuto.", { i: -5, m: -6 }],
  ["a", "Investimento furado", "O amigo do primo prometeu lucro garantido.", { m: -18 }],
  ["a", "Pé torto na pré-temporada", "Fez tudo errado no teste físico e voltou pro fim da fila.", { back: 3 }],
  ["a", "Carro de luxo arranhado", "Bateu o importado na garagem do CT.", { m: -10, f: 1 }],
  ["a", "Rebaixamento no game", "Seu card no videogame caiu 4 pontos de overall.", { f: -4 }],
  ["a", "Vaia no aeroporto", "A torcida foi cobrar depois da eliminação.", { i: -6, f: -2 }],
  ["a", "Cartão amarelo bobo", "Pendurado, perdeu o jogo decisivo.", { skip: 1 }],
  ["a", "Agente sumiu com a comissão", "O empresário desapareceu com o seu dinheiro.", { m: -15, i: 2 }],
  ["a", "Chuteira nova deu bolha", "Trocou de marca na véspera da final. Erro clássico.", { f: -2, m: -4 }]
];
// fim de carreira: nas fases Arábia, Elite e Fim de carreira, metade das casas de carreira puxa este baralho (tt = título do lugar onde ele joga)
const CARDS_VET = [
  ["Reserva de luxo", "Entrou aos 40 do segundo tempo e fez o gol do título.", { f: 5, i: 4, m: 6 }, 1],
  ["O capitão levanta a taça", "Jogou só os dez minutos finais, mas quem ergueu o troféu foi você.", { i: 7, f: 3 }, 1],
  ["Torneio dos veteranos", "Barriga, categoria e troféu para casa.", { t: 1, tn: "Torneio de Veteranos", tw: 1, i: 3, m: 8 }],
  ["Professor em campo", "A molecada para o treino para ouvir você falar.", { i: 8, f: 2 }],
  ["Golaço de veterano", "Sem correr, só no toque. O estádio aplaudiu de pé.", { f: 8, i: 4 }],
  ["Último grande contrato", "Assinatura gorda para fechar a carreira.", { m: 30 }],
  ["Fila de autógrafos", "Três gerações da mesma família com a sua camisa.", { i: 6, m: 8 }],
  ["O joelho pediu arrego", "O corpo cobrou a conta de vinte anos de bola.", { skip: 1, inj: 1, m: -6 }],
  ["Perdeu o pique", "O garoto de 18 anos passou por você como um raio.", { f: -5 }]
];
/* patrocínio de material esportivo. nv = nível (fama mínima em MK_FAMA), renda = por pagamento e luvas = na assinatura (× escala da fase, em R$ mil)
   meta: tit = títulos, conv = convocações, vit = duelos e pênaltis vencidos, fama e idol = pontos a mais desde a assinatura */
const MK_FAMA = [0, 0, 25, 50];
const MARCAS = {
  nike: { n: "Nike", nv: 3, c: ["#111111", "#ff5a1f", "#ffffff"], p: "corte", renda: 6, luvas: 20, meta: ["tit", 2], s: "Quer campeão na campanha." },
  adidas: { n: "Adidas", nv: 3, c: ["#0b3bd1", "#ffffff", "#e8ff3a"], p: "faixas", renda: 7, luvas: 14, meta: ["conv", 1], s: "Quer você na seleção." },
  puma: { n: "Puma", nv: 3, c: ["#ffe100", "#e4002b", "#111111"], p: "onda", renda: 5, luvas: 28, meta: ["fama", 20], s: "Quer o seu nome em todo lugar." },
  nb: { n: "New Balance", nv: 2, c: ["#c8102e", "#f2f2f2", "#1b2a49"], p: "malha", renda: 4, luvas: 14, meta: ["idol", 15], s: "Gosta de ídolo de arquibancada." },
  under: { n: "Under Armour", nv: 2, c: ["#20242c", "#e1251b", "#d9dde3"], p: "corte", renda: 5, luvas: 9, meta: ["vit", 2], s: "Paga por quem não foge do duelo." },
  umbro: { n: "Umbro", nv: 2, c: ["#ffffff", "#0a2a6b", "#d4a72c"], p: "costura", renda: 4, luvas: 12, meta: ["tit", 1], s: "Clássica, atrás de taça." },
  mizuno: { n: "Mizuno", nv: 2, c: ["#0046ad", "#f4f6fa", "#ffb300"], p: "onda", renda: 5, luvas: 8, meta: ["conv", 1], s: "Aposta em craque de seleção." },
  fila: { n: "Fila", nv: 2, c: ["#002d72", "#e4002b", "#ffffff"], p: "faixas", renda: 4, luvas: 13, meta: ["fama", 15], s: "Voltou à moda e quer aparecer." },
  penalty: { n: "Penalty", nv: 1, c: ["#e30613", "#ffffff", "#111111"], p: "corte", renda: 3, luvas: 5, meta: ["vit", 1], s: "Brasileira raiz, gosta de decisão." },
  topper: { n: "Topper", nv: 1, c: ["#111111", "#ffd400", "#ffffff"], p: "costura", renda: 2.5, luvas: 8, meta: ["idol", 10], s: "Couro, garra e torcida." },
  olympikus: { n: "Olympikus", nv: 1, c: ["#00a86b", "#ffffff", "#ffe14d"], p: "onda", renda: 3, luvas: 5, meta: ["fama", 10], s: "Quer crescer junto com você." },
  kappa: { n: "Kappa", nv: 1, c: ["#6a1b9a", "#ffffff", "#f7c948"], p: "faixas", renda: 2.5, luvas: 7, meta: ["fama", 12], s: "Estilo italiano na várzea e na TV." },
  lotto: { n: "Lotto", nv: 1, c: ["#007a3d", "#f5f5f5", "#e30613"], p: "malha", renda: 2.5, luvas: 8, meta: ["vit", 1], s: "Contrato curto, sem frescura." },
  joma: { n: "Joma", nv: 1, c: ["#ff7a00", "#0b2a5b", "#ffffff"], p: "malha", renda: 3, luvas: 4, meta: ["tit", 1], s: "Paga bem por uma volta olímpica." },
  diadora: { n: "Diadora", nv: 1, c: ["#f4f4f4", "#0057b8", "#ffd100"], p: "costura", renda: 2.5, luvas: 7, meta: ["idol", 12], s: "Quer camisa 10 com história." }
};
const MK_BONUS = [0, { m: 10, f: 4 }, { m: 15, f: 5 }, { m: 20, f: 6 }]; // prêmio por bater a meta, por nível; a renda também sobe 50%
// propostas (escolha entre duas)
const CARDS_Z = [
  ["Proposta da China", "Um clube chinês oferece um caminhão de dinheiro por um ano.", [["Aceitar", { m: 60, f: -8, i: -6, to: "cn" }], ["Recusar", { i: 6, f: 2 }]]],
  ["Patrocínio de casa de aposta", "Dinheiro alto, mas a imagem pode sujar.", [["Assinar", { m: 40, f: -3 }], ["Recusar", { i: 4, f: 2 }]]],
  ["Empréstimo para jogar mais", "Um time menor quer você como titular.", [["Ir", { f: 6, m: -5, to: "loan" }], ["Ficar e brigar", { i: 4, m: 5 }]]],
  ["Clube rico do mesmo país", "Oferecem o dobro do salário.", [["Trocar de clube", { m: 45, i: -8, to: "pais" }], ["Ficar", { i: 8 }]]],
  ["Reality show", "Querem você confinado num programa de TV nas férias.", [["Participar", { f: 10, m: 15, i: -4 }], ["Descansar", { skip: 0, i: 2 }]]],
  ["Renovar ou testar o mercado", "O contrato está acabando.", [["Renovar já", { m: 20, i: 5 }], ["Esperar propostas", { m: 50, i: -6, f: 3 }]]],
  ["Convite para a MLS", "Os EUA querem você para promover a liga.", [["Ir para os EUA", { m: 50, f: 4, i: -5, to: "us" }], ["Ficar", { i: 5 }]]],
  ["Gigante europeu bateu na porta", "Um dos maiores clubes do mundo fez uma proposta oficial.", [["Assinar", { m: 40, f: 8, i: -6, to: "gi" }], ["Ficar onde está", { i: 6 }]]],
  ["Portugal como vitrine", "Um grande de Portugal quer você para depois te vender para a Europa.", [["Ir para Portugal", { m: 25, f: 6, i: -3, to: "pt" }], ["Recusar", { i: 3 }]]],
  ["Volta para casa", "O clube do coração quer você de volta. A torcida já está fazendo campanha.", [["Voltar", { i: 12, m: -10, to: "heart" }], ["Seguir a carreira", { m: 15, i: -2 }]], p => p.cid && p.cid !== CLUBS_BR[p.heart][1]],
  ["O rival quer você", p => `O ${rivalClub(p)[0]}, maior rival do ${clubNow(p)[0]}, ofereceu um contrato gordo.`, [["Trocar de lado", { m: 50, i: -12, f: 4, to: "rival" }], ["Jamais", { i: 8 }]], p => { const r = rivalClub(p); return !!r && r[1] !== p.cid && (r[1] !== CLUBS_BR[p.heart][1]); }],
  ["Clube do Nordeste", "Um clube nordestino em ascensão te quer como estrela do time.", [["Ser a estrela", { m: 20, f: 3, i: 4, to: "ne" }], ["Recusar", { m: 5 }]]],
  ["Janela de transferências", "Seu empresário trouxe três sondagens de clubes brasileiros.", [["Trocar de clube", { m: 25, f: 3, to: "br" }], ["Ficar", { i: 5 }]]]
];
// destinos das transferências (ids do Transfermarkt para os escudos)
const CLUBS_PT = [["Benfica", 294], ["Porto", 720], ["Sporting", 336], ["Braga", 1075]];
const CLUBS_US = [["Inter Miami", 69261, "#f5b6cd", "#231f20"], ["LA Galaxy", 1061, "#00245d", "#f1aa00"], ["New York City", 40058, "#6aacdf", "#00285e"], ["Orlando City", 45604, "#633492", "#fde192"], ["Los Angeles FC", 51828, "#151515", "#c4a465"], ["New York Red Bulls", 623, "#ed1e36", "#ffffff"], ["Seattle Sounders", 9636, "#5d9741", "#005595"], ["Atlanta United", 51663, "#80000a", "#231f20"], ["Chicago Fire", 432, "#7ccdef", "#ff0000"], ["Philadelphia Union", 25467, "#071b2c", "#b18500"]];
const CLUBS_CN = [["Shanghai Port", 27190, "#ba2c22", "#ffffff"], ["Shandong Taishan", 3182, "#ff6600", "#ffffff"], ["Beijing Guoan", 3176, "#008f4c", "#fff200"], ["Shanghai Shenhua", 3183, "#0058ab", "#ffffff"]];
// maior rival de cada clube de fora do Brasil (os que não estão nas listas acima entram com o id do escudo)
const RIVAL_OUT = { "Real Madrid": "Barcelona", "Barcelona": "Real Madrid", "Atlético de Madrid": "Real Madrid", "Manchester City": "Manchester United", "Manchester United": "Liverpool", "Liverpool": "Manchester United", "Arsenal": "Tottenham", "Tottenham": "Arsenal", "Chelsea": "Tottenham", "Paris Saint-Germain": "Olympique de Marselha", "Bayern de Munique": "Borussia Dortmund", "Borussia Dortmund": "Bayern de Munique", "Bayer Leverkusen": ["Colônia", 3], "Juventus": "Inter de Milão", "Inter de Milão": "Milan", "Milan": "Inter de Milão", "Napoli": "Juventus", "Benfica": "Sporting", "Sporting": "Benfica", "Porto": "Benfica",
  "Olympique de Marselha": "Paris Saint-Germain", "Colônia": "Bayer Leverkusen", "Al-Hilal": "Al-Nassr", "Al-Nassr": "Al-Hilal", "Al-Ahli": "Al-Ittihad", "Al-Ittihad": "Al-Ahli", "Al-Qadsiah": "Al-Ettifaq", "Al-Ettifaq": "Al-Qadsiah", "Al-Shabab": "Al-Nassr",
  "Inter Miami": "Orlando City", "Orlando City": "Inter Miami", "LA Galaxy": "Los Angeles FC", "Los Angeles FC": "LA Galaxy", "Seattle Sounders": "LA Galaxy", "Atlanta United": "Orlando City", "Chicago Fire": "New York Red Bulls", "Philadelphia Union": "New York Red Bulls", "New York City": "New York Red Bulls", "New York Red Bulls": "New York City", "Roma": "Lazio", "Lazio": "Roma", "Atalanta": "Inter de Milão", "Fiorentina": "Juventus", "Newcastle": "Manchester United", "Aston Villa": "Chelsea", "Everton": "Liverpool", "Nottingham Forest": "Aston Villa", "Sevilla": "Betis", "Betis": "Sevilla", "Villarreal": "Valencia", "Valencia": "Villarreal", "Athletic Bilbao": "Real Sociedad", "Real Sociedad": "Athletic Bilbao", "RB Leipzig": "Borussia Dortmund", "Eintracht Frankfurt": "Bayern de Munique", "Stuttgart": "Bayern de Munique", "Lyon": "Olympique de Marselha", "Monaco": "Paris Saint-Germain", "Ajax": "Feyenoord", "PSV": "Ajax", "Feyenoord": "Ajax", "Galatasaray": "Fenerbahçe", "Fenerbahçe": "Galatasaray", "Besiktas": "Galatasaray", "Celtic": "Rangers", "Rangers": "Celtic", "Braga": "Porto",
  "Shanghai Port": "Shanghai Shenhua", "Shanghai Shenhua": "Shanghai Port", "Shandong Taishan": "Beijing Guoan", "Beijing Guoan": "Shanghai Shenhua" };
const LIGA_FORA = [["Real Madrid", "Barcelona", "Atlético de Madrid", "Sevilla", "Betis", "Villarreal", "Athletic Bilbao", "Real Sociedad", "Valencia"], ["Manchester City", "Liverpool", "Arsenal", "Chelsea", "Manchester United", "Tottenham", "Newcastle", "Aston Villa", "Everton", "Nottingham Forest"], ["Juventus", "Inter de Milão", "Milan", "Napoli", "Roma", "Lazio", "Atalanta", "Fiorentina"], ["Bayern de Munique", "Borussia Dortmund", "Bayer Leverkusen", "Colônia", "RB Leipzig", "Eintracht Frankfurt", "Stuttgart"], ["Paris Saint-Germain", "Olympique de Marselha", "Lyon", "Monaco"], ["Ajax", "PSV", "Feyenoord"], ["Galatasaray", "Fenerbahçe", "Besiktas"], ["Celtic", "Rangers"], CLUBS_PT.map(c => c[0]), CLUBS_AR.map(c => c[0]), CLUBS_US.map(c => c[0]), CLUBS_CN.map(c => c[0])];
// liga e copa de cada país europeu, na mesma ordem de LIGA_FORA
const TORNEIOS = [["La Liga", "Copa do Rei"], ["Premier League", "FA Cup"], ["Serie A", "Copa da Itália"], ["Bundesliga", "Copa da Alemanha"], ["Ligue 1", "Copa da França"], ["Eredivisie", "Copa da Holanda"], ["Süper Lig", "Copa da Turquia"], ["Premiership Escocesa", "Copa da Escócia"]];
// segundo rival: usado na bifurcação quando o maior rival já tem alguém da mesa jogando nele
const RIVAL2 = { "Flamengo": "Vasco", "Fluminense": "Vasco", "Vasco": "Fluminense", "Botafogo": "Fluminense", "Palmeiras": "São Paulo", "São Paulo": "Palmeiras", "Corinthians": "São Paulo", "Santos": "São Paulo" };
const clubOut = n => CLUBS_EU.concat(CLUBS_PT, CLUBS_AR, CLUBS_US, CLUBS_CN).find(c => c[0] === n) || Object.values(RIVAL_OUT).find(r => Array.isArray(r) && r[0] === n) || null;
// clube atual do jogador; na base ou sem clube vale o clube do coração
const clubNow = p => CLUBS_BR.find(c => c[1] === p.cid) || CLUBS_EU.concat(CLUBS_PT, CLUBS_AR, CLUBS_US, CLUBS_CN, Object.values(RIVAL_OUT).filter(Array.isArray)).find(c => c[1] === p.cid) || CLUBS_BR[p.heart];
function rivalClub(p) { const c = clubNow(p), r = RIVAL_OUT[c[0]]; return r ? (Array.isArray(r) ? r : clubOut(r)) : CLUBS_BR.find(x => x[0] === c[4]) || null; }
// clubes do mesmo país do clube atual
function sameCountry(p) { const c = clubNow(p), L = LIGA_FORA.find(x => x.includes(c[0])); return L ? L.map(clubOut).filter(Boolean) : CLUBS_BR; }
const NE_CLUBS = ["Bahia", "Fortaleza", "Sport", "Ceará", "Vitória"];
// vida pessoal: decisões que mudam de acordo com a fase da vida (par: 0 solteiro, 1 namorando, 2 casado)
const CARDS_V = [
  { need: p => !p.par, n: "Namoro sério", txt: "Você conheceu alguém fora do futebol e a imprensa já está de olho.", opts: [["Assumir o namoro", { f: 3, i: 2, par: 1 }], ["Curtir a solteirice", { f: 4, i: -3 }]] },
  { need: p => p.par === 1, n: "Pedido de casamento", txt: "Chegou a hora? A festa pode virar capa de revista.", opts: [["Festão com a imprensa", { m: -15, f: 8, par: 2 }], ["Casamento discreto", { m: -4, i: 4, par: 2 }]] },
  { need: p => p.par === 2, n: "Vai nascer um herdeiro", txt: "A família cresceu. Bora comemorar o próximo gol com a chupeta?", opts: [["Comemorar no gol", { i: 6, f: 4, fil: 1 }], ["Tirar licença-paternidade", { skip: 1, i: 8, fil: 1 }]] },
  { need: p => !p.cards.includes("emp"), n: "Empresário bate na porta", txt: "Um agente famoso quer cuidar da sua carreira em troca de uma porcentagem.", opts: [["Assinar com ele", { m: -6, card: "emp" }], ["Cuidar sozinho", { i: 3 }]] },
  { need: p => p.par >= 1, n: "Crise no relacionamento", txt: "Fotos suas na balada vazaram. Como você resolve?", opts: [["Pedir desculpas em público", { f: -2, i: 4 }], ["Ignorar a polêmica", { f: 5, i: -5 }]] }
];
// conquistas raras: aparecem no card do jogador e somam no legado
const CONQ = {
  bola: { n: "Bola de Ouro", ic: "🥇", d: "75 de fama e 3 títulos", b: 20, ok: p => p.fama >= 75 && p.tit >= 3 },
  mundo: { n: "Campeão do mundo", ic: "🌎", d: "Venceu a Copa do Mundo", b: 15, ok: p => !!p.copa },
  idolo: { n: "Ídolo eterno", ic: "🗿", d: "60 de idolatria", b: 10, ok: p => p.idol >= 60 },
  rico: { n: "Milionário da bola", ic: "💎", d: "R$ 400 mil na conta", b: 8, ok: p => p.money >= 400 },
  outd: { n: "Rei do marketing", ic: "👟", d: "Bateu 2 metas de patrocínio", b: 8, ok: p => (p.metas || 0) >= 2 },
  fam: { n: "Família boleira", ic: "👨‍👩‍👧‍👦", d: "Dois filhos", b: 5, ok: p => (p.fil || 0) >= 2 }
};
// cartas de interação (escolhe um adversário, ou envolve todos)
const INTER = [
  { k: "pen", n: "Disputa de pênaltis", d: "Escolha um adversário. Cinco cobranças para cada: quem chuta escolhe o canto em segredo, quem defende escolhe para onde pular. Quem vencer leva dinheiro e fama do outro." },
  { k: "cav", n: "Cavadinha", d: "Uma cobrança só, com o dobro em jogo. Você bate e o adversário que você escolher defende." },
  { k: "duel", n: "Clássico", d: "Seu time contra o do adversário. Dado + fama: quem vencer ganha fama e idolatria, quem perder sai vaiado.", win: { f: 8, i: 5 }, lose: { f: -4, i: -3 } },
  { k: "duel", n: "Treta nas redes", d: "Discussão pública com um adversário. Quem perder o duelo de dados perde fama.", win: { f: 4 }, lose: { f: -8 } },
  { k: "duel", n: "Convocação disputada", d: "Só uma vaga na seleção. Dado + fama: quem vencer é convocado.", win: { f: 10, m: 10 }, lose: { f: -2 } },
  { k: "duel", n: "Peneira rival", d: "Os dois disputam a mesma vaga. Quem perder volta 3 casas.", win: { f: 3 }, lose: { back: 3 } },
  { k: "both", n: "Troca de camisa", d: "Escolha um adversário: os dois trocam camisas no fim do jogo e ganham fama.", a: { f: 3, i: 2 }, b: { f: 3 } },
  { k: "both", n: "Dupla de ataque", d: "Escolha um parceiro: a dupla faz chover. Os dois ganham dinheiro e fama.", a: { m: 15, f: 4 }, b: { m: 15, f: 4 } },
  { k: "both", n: "Briga no vestiário", d: "Você e o adversário escolhido saem no soco. Os dois pagam multa e perdem fama.", a: { m: -8, f: -3 }, b: { m: -8, f: -3, skip: 1 } },
  { k: "both", n: "Padrinho", d: "Você apadrinha um adversário: paga as chuteiras dele. Ele ganha fama, você ganha idolatria.", a: { m: -8, i: 8 }, b: { f: 6, m: 8 } },
  { k: "both", n: "Roubou a vaga", d: "Você tomou a vaga de titular de um adversário.", a: { f: 6, m: 5 }, b: { f: -6, skipPay: 1 } },
  { k: "swap", n: "Troca de clubes", d: "Escolha um adversário: vocês trocam de clube na janela. Quem for para o clube maior ganha fama, o outro ganha dinheiro." },
  { k: "emp", n: "Empresário em comum", d: "Vocês têm o mesmo empresário. Ele cobra 10% do adversário escolhido e repassa para você (até R$ 30 mil × fase)." },
  { k: "img", n: "Contrato de imagem", d: "Campanha conjunta com um adversário. O dinheiro é dividido: quem tiver mais fama leva 2/3." },
  { k: "fare", n: "Jogo de despedida", d: "Você organiza um jogo beneficente. Todos os outros pagam o ingresso para você e a sua idolatria sobe." },
  { k: "auc", n: "Leilão relâmpago", d: "Um patrocínio master está em jogo! Todos dão um lance em segredo. Quem der o maior lance leva: renda extra em todo pagamento e +5 de fama." }
];
const RIVAL = 25; // legado extra para quem termina a carreira na frente do próprio rival
if (typeof module !== "undefined") module.exports = { GIGANTES, RIVAL2, LIGA_FORA, TORNEIOS, CARDS_VET, MARCAS, MK_FAMA, MK_BONUS, clubOut, RIVAL, RIVAL_OUT, clubNow, rivalClub, sameCountry, CLUBS_PT, CLUBS_US, CLUBS_CN, NE_CLUBS, SQ, SEGS, SEG_SQ, FORKS, ROWS, ROW_SCN, BOARD, CLUBS_BR, CLUBS_EU, CLUBS_AR, KEEP, CARDS_C, CARDS_SA, CARDS_O, CARDS_Z, CARDS_V, CONQ, INTER };
