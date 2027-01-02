"""Gera o jogo a partir de src/:
  docs/index.html   -> site (Vercel / GitHub Pages)
  server/worker.js  -> servidor das salas (Cloudflare Workers + Durable Objects)
Uso: python3 build.py
"""
import os
D = os.path.dirname(os.path.abspath(__file__))
from temhas import troca
src = lambda f: open(os.path.join(D, 'src', f), encoding='utf-8').read()
def veste(h):  # visual novo (src/pele.css e src/pele.js) por cima do estilo de base
    cedo = '<script>{const h=document.documentElement;h.classList.toggle("nova",h.classList.contains("light"))}</script>'
    h = h.replace('</head>', cedo + '<style id="pele">' + src('pele.css') + '</style></head>', 1)
    i = h.rindex('</body>')
    return h[:i] + '<script>' + src('pele.js') + '</script>' + h[i:]
nomod = lambda s: s.replace('if (typeof module !== "undefined")', 'if (false)')
dados, pal, eng = nomod(src('craques.js')), nomod(src('board.js')), nomod(src('engine.js'))
LOGO = src('logo.svg').strip()
BOOT = '<div class="boot"><div>' + LOGO + '<b>JOGO DA VIDA <i>DO BOLEIRO</i></b><div class="bar"><i></i></div><small>Calçando as chuteiras...</small></div></div>'
for d in ('docs', 'server'):
    os.makedirs(os.path.join(D, d), exist_ok=True)
site = (src('head.html') + '<style>' + src('style.css') + '\n' + src('vida.css') + '</style></head><body>\n'
        + '<div id="app">' + BOOT + '</div><div id="toast" class="toast" role="status"></div>\n'
        + '<script src="config.js"></script>\n<script>\n' + pal + '\n' + src('icons.js') + '\n' + src('estadio.js') + '\n' + src('cenario.js') + '\n' + src('filme.js') + '\n' + src('personagem.js') + '\n' + src('espera.js') + '\n' + src('segredos-lista.js') + '\n' + src('segredo.js') + '\n' + src('marcas.js') + '\nconst NOVIDADES = ' + src('novidades.json').strip() + ';\n' + src('guia-texto.js') + '\n' + src('guia.js') + '\n' + src('conta.js') + '\n' + src('app.js') + '\n' + src('momento.js') + '\n' + src('volta.js') + '\n</script></body></html>\n')
open(os.path.join(D, 'docs', 'index.html'), 'w', encoding='utf-8').write(troca(veste(site)))
cfg = os.path.join(D, 'docs', 'config.js')
if not os.path.exists(cfg):
    open(cfg, 'w', encoding='utf-8').write('// endereço do servidor das salas (Cloudflare). Troque se o endereço do Worker for outro.\nwindow.CG_SERVER = "";\n')
open(os.path.join(D, 'server', 'worker.js'), 'w', encoding='utf-8').write(
    '// GERADO pelo build.py a partir de src/. Não edite aqui.\n' + dados + '\n' + pal + '\n' + eng + '\n' + src('placar.js') + '\n' + src('conta-sala.js') + '\n' + src('server.js'))
open(os.path.join(D, 'docs', 'novidades.json'), 'w', encoding='utf-8').write(src('novidades.json'))  # a Central da Resenha lê este arquivo
open(os.path.join(D, 'docs', 'logo.svg'), 'w', encoding='utf-8').write(LOGO + '\n')
print('ok: docs/index.html, server/worker.js')
