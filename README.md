# Jogo da Vida do Boleiro 🌱➡️🏖️

A carreira de um jogador de futebol dos 12 aos 38 anos, no estilo Jogo da Vida. Online, com os amigos, cada um no próprio celular. De 2 a 16 jogadores por sala.

🌐 **Jogar:** https://jogo-da-vida-boleiro.vercel.app

🧱 **Todos os jogos da turma:** https://central-da-resenha.vercel.app (o botão no topo da página inicial leva até lá)

## Como funciona
- Cada jogador escolhe o seu **clube do coração** na sala de espera. É onde ele começa na base.
- Na sua vez, gire a **roleta (1 a 10)** e ande pelo tabuleiro. Passar por uma casa 💰 já paga o salário da fase.
- O tabuleiro tem 5 fases: Base (12 a 17), Profissional (17 a 22), Consolidação (22 a 28), Auge (28 a 34) e Fim de carreira (34 a 38). Cada fase tem pelo menos 20 casas, com um clima próprio: várzea, gramado, neve, deserto e praia.
- O tabuleiro é uma estrada sinuosa com casas em relevo, construções em pé (morro, estádio, castelo, cidade árabe, quiosque) e placas com o nome de cada caminho nas bifurcações. A câmera segue o peão ou mostra o mapa inteiro.
- O peão é um **carro da cor do jogador**, que muda com o dinheiro no bolso: Fusca, hatch (R$ 60 mil), sedã (R$ 400 mil), SUV (R$ 1,2 mi) e superesportivo (R$ 2,8 mi). Quem casa e tem filhos leva a família na janela.
- Cada um monta o seu **personagem** (rosto, cabelo, barba e acessórios) e veste a camisa do clube que escolher. É o mesmo editor do Traíra FC.
- O caminho é sempre o mesmo, mas **o que tem em cada casa muda a cada partida**.

## As 4 decisões de carreira 🔀
Nas casas de decisão o jogador para e escolhe o caminho:
1. **Faculdade / plano B** (salário menor, mais quiz, R$ 300 mil garantidos na aposentadoria) ou **Foco total** (mais finais e fama).
2. **Clube do coração** (+15 de idolatria) ou **Rival que paga mais** (luvas de R$ 150 mil, salário dobrado, a torcida antiga vaia).
3. **Europa cedo** (salário em euro e fama, mas lesões e adaptação) ou **Ficar no Brasil** (mais finais, seleção e idolatria).
4. **Arábia** (salário absurdo e a fama zera) ou **Elite até o fim** (títulos e jogos grandes).

## Treino 🏋️
Cada pagamento dá 1 ponto de treino, gasto quando quiser no próprio card (nível 1 custa 2, nível 2 custa 4, nível 3 custa 6):
- ⚽ **Finalização**: −1 por nível no número que precisa tirar nas finais; pênaltis entram mais.
- 💪 **Físico**: 25% por nível de chance de escapar de lesão.
- 🧠 **Mental**: −1 por nível no número da seleção e da Copa, +1 por nível nos duelos.

## Clubes: cada um para um lado 🌍
São 20 clubes do Brasil, 48 da Europa, 4 de Portugal, 7 da Arábia, 10 dos Estados Unidos e 4 da China. Quando alguém troca de clube, o sorteio procura um time em que ninguém da mesa está e que ainda não apareceu na partida. De vez em quando (10%) forma uma dupla de companheiros, no máximo uma por vez. Na decisão do rival, se o maior rival já tiver alguém da mesa, o jogador vai para o segundo rival. Times só se repetem mais quando há mais gente do que clubes (16 pessoas na Arábia, por exemplo).

## Patrocínio 👟
No primeiro contrato profissional, e nas casas 👟, três marcas fazem proposta. São 15, em três níveis de fama: Penalty, Topper, Olympikus, Kappa, Lotto, Joma e Diadora (desde o começo), New Balance, Under Armour, Umbro, Mizuno e Fila (25 de fama), Nike, Adidas e Puma (50 de fama).
- Cada marca paga **luvas** na assinatura, uma **renda** em todo salário e tem uma **meta**: ganhar título, ser convocado, vencer duelo, subir a fama ou a idolatria.
- Bateu a meta: bônus em dinheiro e fama, e a renda da marca sobe 50%. Duas metas na carreira dão a conquista **Rei do marketing**.
- Dá para trocar de marca ou renovar. A carta de azar "Contrato de imagem cancelado" tira o patrocínio.
- Cada marca tem a sua chuteira, desenhada em `src/marcas.js` no formato de um modelo conhecido: cano de meia, baixa de velocidade ou clássica de couro com língua dobrada, com a marca lateral, as travas e as cores próprias. São ilustrações feitas para o jogo, não fotos nem arte oficial.

## Fim de carreira com taça 🕺
- **Última dança**: nas fases Arábia, Elite e Fim de carreira, o jogador escolhe uma entre três taças do lugar onde joga. A menor é mais fácil na roleta, a maior vale mais legado. Conta o melhor treino entre finalização e físico.
- Mais casas de **Final** na Arábia e no Fim de carreira (antes não havia nenhuma) e uma na Europa.
- **Cartas de veterano**: algumas dão título na hora.

## As casas
⚽ Carreira · 🎲 Sorte ou azar · 📱 Fora de campo · 🤝 Interação · 💰 Dia de pagamento · 🏆 Final · 🕺 Última dança · 👟 Patrocínio · 🇧🇷 Seleção · ❓ Quiz relâmpago · ✍️ Proposta (escolha entre duas) · 🩹 Lesão · 🎴 Carta guardada.

## Sorte ou azar 🎲
Um baralho com 40 eventos de carreira, metade sorte e metade azar: convocação de última hora, dancinha que viralizou, olheiro da Europa na arquibancada (avança casas), lesão no aquecimento, polêmica na balada, briga com o técnico (volta casas) e muito mais. Cada fase tem duas casas 🎲.

## Final e seleção
- **Final**: você gira a roleta e precisa tirar o número mínimo da fase para levantar a taça.
- **Seleção**: gire a roleta para ser convocado (quanto mais fama, mais fácil). Convocado no auge da carreira, gira de novo na **Copa do Mundo**: com 6 ou mais, é campeão do mundo.

## Propostas de transferência ✍️
A carta **O rival quer você** traz o maior rival do clube em que você joga hoje: no Real Madrid quem liga é o Barcelona, no Milan é a Inter, no Al-Hilal é o Al-Nassr. A carta **Clube rico do mesmo país** também respeita o país atual.

## Rival de carreira ⚔️
No começo da partida o jogo sorteia um rival para cada jogador. Quem terminar com mais legado que o próprio rival ganha +25 de legado. Dá para desligar na sala.

## Cartas de interação 🤝
Disputa de pênaltis (cada um escolhe o canto ou o pulo em segredo), Cavadinha (uma cobrança com o dobro em jogo), Clássico, Treta nas redes, Convocação disputada, Peneira rival, Troca de camisa, Dupla de ataque, Briga no vestiário, Padrinho, Roubou a vaga, Empresário em comum, Contrato de imagem, Jogo de despedida e Leilão relâmpago (lance secreto por um patrocínio).

## Cartas guardadas 🎴
🩺 Fisioterapeuta particular (anula uma lesão), 🎙️ Assessoria de imprensa (anula uma perda de fama), 💼 Empresário top (+50% na próxima proposta).

## Aposentadoria 🏖️
Quem chega ao fim ganha o jogo de despedida (R$ 600 mil para o 1º, 400 para o 2º, 250 para o 3º...) e gira a **Roleta da Aposentadoria**: homenagem no estádio, estátua na porta do clube, vaga de comentarista, título como técnico, Hall da Fama, documentário ou **Lenda eterna**. Quem pendura as chuteiras primeiro ganha prêmio maior (×1,6 para o 1º, ×1,3 para o 2º e ×1,15 para o 3º).

## Como ganhar
Quando todo mundo se aposentar, vence o maior **legado**: dinheiro ÷ 40 mil + fama + 10 por título + idolatria.

## Sessão de cinema 🎬
No fim da partida, a carreira de cada um vira um **documentário**, montado com o que aconteceu de verdade no jogo:
- **Cartaz** com título, gênero e frase próprios (17 tipos de filme: O Dono do Mundo, Joelho de Vidro, Areia, Sol e Milhões, Vaiado em Casa...). Dois jogadores nunca recebem o mesmo título.
- **Capítulos** em tela cheia, que passam sozinhos: o começo, a estrada (com os escudos), o auge, as taças, a **maior polêmica** na capa do jornal e o último apito.
- **Votação do melhor filme**, com 3 ou mais jogadores: não vale votar no próprio e o voto é secreto até todos votarem (ou o anfitrião encerrar). É só pela resenha: não muda o legado nem o vencedor.
- **Cartaz em imagem** para mandar no WhatsApp.

## Momentos grandes 🏆
Ganhar a **Copa do Mundo** e fechar a partida com a **maior carreira** param a tela com troféu 3D, confete e fanfarra. Um toque pula a cena.

## Opções da sala
Tempo por jogada (15, 25 ou 40 s), pênaltis com 3 ou 5 cobranças e cartas de interação e rival de carreira ligados ou desligados.

## Modo claro e escuro
Modo claro e modo escuro: o botão fica no topo, também no celular e durante a partida. A escolha fica guardada no aparelho.

## Como jogar e novidades 📖
O botão de regras abre o guia do jogo: a partida passo a passo, um exemplo, dicas e as regras completas. O megafone no topo da página inicial mostra o que mudou em cada atualização, com um ponto vermelho enquanto houver novidade não vista.
- `src/guia-texto.js`: os textos do guia deste jogo.
- `src/novidades.json`: a lista de atualizações, da mais nova para a mais antiga. **Toda publicação ganha uma entrada aqui**: `d` é a data, `t` o título e `i` os itens. O `build.py` copia para `docs/novidades.json`, que a Central da Resenha lê.
- `src/guia.js`: a janela, igual nos 9 jogos. Mudou num, copie para os outros.

## Conta e ranking da resenha 🏅
O login (Discord ou Google) é feito uma vez na Central e vale aqui. Quando a partida acaba, o servidor da sala manda o resultado para o servidor de contas, que fica no Prancheta, e a tela mostra os pontos. Sem conta dá para jogar igual, só não pontua.
- `src/placar.js`: diz quem ganhou neste jogo. `src/conta-sala.js` (servidor) e `src/conta.js` (site) são iguais nos jogos com conta: mudou num, copie para os outros.
- A ligação com o Prancheta é interna do Cloudflare (`services`, no `wrangler.jsonc`), sem endereço na internet. **O servidor do Prancheta precisa ser publicado antes**, senão a publicação deste falha.
- As regras dos pontos estão no README do Prancheta. Teste: `node tests/test_contas.js`, lá.

## Logo
A roleta e o caminho da carreira, com as mesmas cores da roleta do jogo. O desenho fica em `src/app.js` (`MARCA` e `LOGO`) e os ícones em `src/icons/` e `docs/`.

## Visual, sala de espera e modo streamer 🎨
- O visual novo fica em `src/pele.css` e `src/pele.js`, por cima do estilo de base. O outro modo de luz mantém o visual antigo.
- **Personagem:** montado na página inicial (`src/personagem.js`). Na sala de espera, cada pessoa tem uma figurinha na página da turma (`src/espera.js`).
- A sala de espera não repete a lista de nomes: coroa, clube e o botão de tirar ficam junto de cada pessoa.
- **Modo streamer:** além do código da sala, cobre o canto do pênalti e o lance do leilão. Tocar na tampa mostra por 3 segundos. A lista fica em `src/segredos-lista.js` e o resto em `src/segredo.js`, igual nos jogos que usam.

## Leveza no celular 📱
- `temhas.py` troca, na hora do build, cada regra `:has()` do CSS por uma classe posta por um script pequeno. Com `:has()`, até o relógio andando fazia o celular recalcular a página inteira.
- A largura da tela fica guardada em `LARG` e só muda no `resize`. Não leia `innerWidth` dentro de timer.
- Brilhos e barras que se repetem animam com `translate` e `scale`, nunca com `left` ou `width`.
- No celular o tabuleiro é uma imagem só (`img`, em `src/cenario.js`), em vez de mais de 2 mil desenhos soltos.
- Mensagens acumuladas da sala viram um desenho só (`chegaS`), e as caixas com rolagem própria ficam onde estavam (`setApp`, em `src/app.js`).
