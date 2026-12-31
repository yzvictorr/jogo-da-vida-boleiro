// EM ATUALIZAÇÃO: nenhuma sala roda aqui. As salas salvas ficam guardadas, nada é apagado.
// Para reabrir, gere este arquivo de novo com o build.py
const AVISO = "O jogo está em atualização e fica fechado para evitar bugs. Volta em breve.";
const fechado = () => new Response(AVISO, { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "access-control-allow-origin": "*", "retry-after": "3600" } });
export class Room { async fetch() { return fechado(); } async alarm() { } }
export default {
  async fetch(req) {
    if (req.headers.get("Upgrade") === "websocket") { // tela antiga ainda aberta: manda de volta para o início
      const [c, s] = Object.values(new WebSocketPair()); s.accept();
      for (const m of [{"t": "nf"}]) s.send(JSON.stringify(m));
      s.close(1000, "em atualizacao"); return new Response(null, { status: 101, webSocket: c });
    }
    return fechado();
  }
};
