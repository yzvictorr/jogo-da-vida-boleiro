# Jogo da Vida do Boleiro 🌱➡️🏖️

A carreira de um jogador de futebol dos 12 aos 38 anos, no estilo Jogo da Vida. Online, com os amigos, cada um no próprio celular. De 2 a 8 jogadores por sala.

## Como funciona
- Cada jogador escolhe o seu **clube do coração** na sala de espera. É onde ele começa na base.
- Na sua vez, gire a **roleta (1 a 10)** e ande pelo tabuleiro. Passar por uma casa 💰 já paga o salário da fase.
- O tabuleiro tem 5 fases: Base (12 a 17), Profissional (17 a 22), Consolidação (22 a 28), Auge (28 a 34) e Fim de carreira (34 a 38).

## As 4 decisões de carreira 🔀
Nas casas de decisão o jogador para e escolhe o caminho:
1. **Faculdade / plano B** (salário menor, mais quiz, R$ 300 mil garantidos na aposentadoria) ou **Foco total** (mais finais e fama).
2. **Clube do coração** (+15 de idolatria) ou **Rival que paga mais** (luvas de R$ 150 mil, salário dobrado, a torcida antiga vaia).
3. **Europa cedo** (salário em euro e fama, mas lesões e adaptação) ou **Ficar no Brasil** (mais finais, seleção e idolatria).
4. **Arábia** (salário absurdo e a fama zera) ou **Elite até o fim** (títulos e jogos grandes).

## As casas
⚽ Carreira · 📱 Fora de campo · 🤝 Interação · 💰 Dia de pagamento · 🏆 Final · 🇧🇷 Seleção (dá para ser campeão do mundo) · ❓ Quiz relâmpago · ✍️ Proposta (escolha entre duas) · 🩹 Lesão · 🎴 Carta guardada.

## Cartas de interação 🤝
Disputa de pênaltis (cada um escolhe o canto ou o pulo em segredo), Cavadinha (uma cobrança com o dobro em jogo), Clássico, Treta nas redes, Convocação disputada, Peneira rival, Troca de camisa, Dupla de ataque, Briga no vestiário, Padrinho, Roubou a vaga, Empresário em comum, Contrato de imagem, Jogo de despedida e Leilão relâmpago (lance secreto por um patrocínio).

## Cartas guardadas 🎴
🩺 Fisioterapeuta particular (anula uma lesão), 🎙️ Assessoria de imprensa (anula uma perda de fama), 💼 Empresário top (+50% na próxima proposta).

## Como ganhar
Quando todo mundo se aposentar, vence o maior **legado**: dinheiro ÷ 40 mil + fama + 10 por título + idolatria. Quem se aposenta primeiro ganha uma despedida maior (R$ 600 mil, 400, 250...). Os quatro caminhos foram equilibrados em 200 partidas automáticas: nenhum ganha sempre.

## Opções da sala
Tempo por jogada (15, 25 ou 40 s), pênaltis com 3 ou 5 cobranças e cartas de interação ligadas ou desligadas.

## Como está organizado
- `src/board.js`: tabuleiro, clubes e todas as cartas. `src/engine.js`: regras. `src/app.js`: telas. `src/server.js`: salas. `src/craques.js`: jogadores do quiz.
- `python build.py` gera `docs/index.html` (site) e `server/worker.js` (servidor das salas).
- `node tests/test_game.js` roda 200 partidas automáticas.

## Publicar
Igual aos outros jogos: site na Vercel (pasta `docs`), servidor das salas na Cloudflare (`wrangler.jsonc`, Worker `jogo-da-vida-boleiro-salas`) e `publicar.bat` para enviar ao GitHub.
