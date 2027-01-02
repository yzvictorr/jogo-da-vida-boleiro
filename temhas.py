# Troca as regras de CSS "X:has(Y)" por uma classe que um script leve põe e tira.
# Com :has() no estilo, qualquer troca de texto fazia o celular recalcular a página inteira (150 a 300 ms por vez).
import json
import re


def _fecha(s, i):  # posição do parêntese que fecha o que abre em i
    n = 0
    for k in range(i, len(s)):
        n += (s[k] == '(') - (s[k] == ')')
        if n == 0:
            return k
    raise ValueError('parêntese aberto no CSS: ' + s[i:i + 60])


def _antes(s, i):  # pedaço do seletor colado no :has, com colchetes inteiros
    k, c = i, 0
    while k > 0:
        ch = s[k - 1]
        if ch == ']':
            c += 1
        if not c and ch in ' ,>+~(){}\n\r\t;/':
            break
        if ch == '[':
            c -= 1
        k -= 1
    return s[k:i]


def _partes(y):
    out, n, a = [], 0, ''
    for ch in y:
        n += (ch in '([') - (ch in ')]')
        if ch == ',' and not n:
            out.append(a.strip())
            a = ''
        else:
            a += ch
    return out + [a.strip()]


def _css(s, regras):
    while ':has(' in s:
        i = s.index(':has(')
        f = _fecha(s, i + 4)
        y = s[i + 5:f]
        x = _antes(s, i)
        if x.endswith(':not') or not x:  # X:not(:has(Y))
            j = s.rindex(':not(', 0, i)
            x = _antes(s, j)
        assert x and ':has(' not in y, s[max(0, i - 60):f + 20]
        P = _partes(y)
        chave = (x, P[0] if P[0][0] == '+' else ', '.join(':scope ' + p for p in P))
        if chave not in regras:
            regras.append(chave)
        k = regras.index(chave)
        # :is(*, Y) mantém o mesmo peso que o :has(Y) tinha
        s = s[:i] + f':where(.tem-{k}):is(*,{",".join(p.lstrip("> +") for p in P)})' + s[f + 1:]
    return s


JS = '''<script>(()=>{const R=%s;let m=0;const faz=()=>{if(m||!document.body)return;m=1;for(let i=0;i<R.length;i++){const c="tem-"+i,L=document.querySelectorAll(R[i][0]);for(const e of L){const q=R[i][1],v=e.nextElementSibling,t=q[0]==="+"?!!v&&v.matches(q.slice(1)):!!e.querySelector(q);if(e.classList.contains(c)!==t)e.classList.toggle(c,t)}}m=0};
new MutationObserver(faz).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});faz()})()</script>'''


def troca(h):
    regras = []
    c = h.index('</head>')
    cab = re.sub(r'(<style[^>]*>)(.*?)(</style>)', lambda m: m[1] + _css(re.sub(r'/\*.*?\*/', '', m[2], flags=re.S), regras) + m[3], h[:c], flags=re.S)
    if not regras:
        return h
    r = h[c:]
    return cab + re.sub(r'<body[^>]*>', lambda m: m[0] + JS % json.dumps(regras, ensure_ascii=False).replace('</', '<\\/'), r, count=1)
