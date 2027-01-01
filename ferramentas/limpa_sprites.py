"""Limpa a folha rolo/carros.png sem mudar o lugar nem o tamanho de nenhum quadro.

Uso: python3 ferramentas/limpa_sprites.py entrada.png saida.png
Precisa de Pillow, numpy e scipy. Com zopfli instalado, o arquivo sai menor sem mudar nenhum pixel. As rodas vêm de rolo/carrocerias.js (o script chama o node).
"""
import json, re, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ent, sai = sys.argv[1], sys.argv[2]
im = Image.open(ent).convert('RGBA'); A = np.array(im)
Q = json.load(open('rolo/carros.json'))['frames']
RODAS = json.loads(subprocess.check_output(['node', '-e', "import('./rolo/carrocerias.js').then(m=>console.log(JSON.stringify(m.RODAS)))"], text=True))
CARRO = re.compile(r'^(?:[hscxpkeujnrtm]\d+|pa)_(lado|tras|foto|prep|suc\w*)$')
SOLTOS = re.compile(r'fumaca|explosao|fogo|moeda|pedras|oleo|agua|emo_|solda|natal|p_|dinheiro')
SOMBRA = np.array([(25, 32, 44), (22, 25, 33), (20, 28, 38), (31, 37, 46), (13, 24, 31), (27, 29, 31), (24, 32, 44)])
OITO = np.ones((3, 3), bool); conta = dict(franja=0, sombra=0, soltos=0, furos=0, pneus=0, tortos=0, chuvisco=0)

lum = lambda a: a[..., :3].astype(int) @ np.array([30, 59, 11]) // 100
cinza = lambda a: a[..., :3].astype(int).max(-1) - a[..., :3].astype(int).min(-1)
perto = lambda p: (np.abs(SOMBRA - p[:3].astype(int)).sum(1) < 12).any()

def franja(a, n):
    """Beirada cinza clara por fora do contorno preto: some, e na linha do chão vira contorno."""
    o = a[..., 3] > 0; b = o & ~nd.binary_erosion(np.pad(o, 1), OITO)[1:-1, 1:-1]; L = lum(a); g = b & (cinza(a) < 26) & (L > 56) & (L < 185)
    esc = nd.binary_dilation(o & ~b & (L < 58), OITO); alvo = g & esc
    if alvo.sum() < b.sum() * .2: return
    chao = np.zeros_like(o); chao[-2:] = True
    a[alvo & chao, :3] = (6, 9, 14); a[alvo & ~chao] = 0; conta['franja'] += int(alvo.sum())

def sombra(a, m, v):
    """Mancha serrilhada embaixo do carro: o jogo já desenha a sombra dele."""
    h, w = a.shape[:2]; rodas = RODAS.get(m, []) if v == 'lado' else None
    for x in range(w):
        if rodas is not None:
            r = [q for q in rodas if abs(x - q[0]) <= q[2] + .5]; piso = h if not r else None
            lim = h * .72 if not r else r[0][1] + max(0, (r[0][2] + .6) ** 2 - (x - r[0][0]) ** 2) ** .5
        else:
            if x < w * .2 or x > w * .8: continue
            lim = h * .74
        for y in range(h - 1, int(np.ceil(lim)) - 1, -1):
            if a[y, x, 3] == 0: continue
            if not perto(a[y, x]): break
            a[y, x] = 0; conta['sombra'] += 1
    # pingos: coluna que desce mais que as vizinhas volta para a altura delas
    fundo = lambda x: (np.nonzero(a[:, x, 3])[0][-1:] if a[:, x, 3].any() else np.array([0]))[0]; B = np.array([fundo(x) for x in range(w)])
    fora = [x for x in range(w) if (w * .14 <= x <= w * .86 if rodas is None else all(abs(x - q[0]) > q[2] + .5 for q in rodas))]
    for x in fora:
        viz = [B[u] for u in range(x - 6, x + 7) if u in fora and u != x]
        if len(viz) > 3 and B[x] > np.median(viz) + 1 and (rodas is not None or w * .22 < x < w * .78): t = int(np.median(viz)); conta['sombra'] += int((a[t + 1:, x, 3] > 0).sum()); a[t + 1:, x] = 0
    for x in fora:
        ys = np.nonzero(a[:, x, 3])[0]
        if len(ys) and lum(a[ys[-1], x]) > 45: a[ys[-1], x, :3] = (13, 17, 26)

def pneu(a):
    """Pneu de trás pintado de vermelho por engano."""
    h, w = a.shape[:2]; z = np.zeros((h, w), bool); z[int(h * .8):, :int(w * .22)] = True; z[int(h * .8):, int(w * .78):] = True
    r = a[..., 0].astype(int); v = z & (a[..., 3] > 0) & (r - a[..., 1] > 45) & (r - a[..., 2] > 40)
    if v.sum() < 30: return
    v = z & (a[..., 3] > 0) & (r - a[..., 2] > 14)
    t = np.clip(lum(a) // 4, 12, 40); a[v] = np.stack([t, t, t + 5, np.full_like(t, 255)], -1)[v].astype('uint8'); conta['pneus'] += int(v.sum())

def endireita(a):
    """Traseira torta: cada lado copia a silhueta do lado mais cheio."""
    h, w = a.shape[:2]; o = a[..., 3] > 0; e = o[:, ::-1]; falta = e & ~o
    if not 12 <= falta[:int(h * .5)].sum() <= 260: return
    esp = a[:, ::-1].copy(); m = falta.copy(); m[int(h * .5):] = False; a[m] = esp[m]
    # o contorno que ficou no meio da lata some: copia do outro lado
    d = nd.binary_dilation(m, OITO, iterations=2) & o & (lum(a) < 40); d[int(h * .5):] = False; a[d] = esp[d]; conta['tortos'] += int(m.sum())

def chuvisco(a):
    """Pixel sozinho que não combina com nenhum vizinho."""
    h, w = a.shape[:2]; c = a[..., :3].astype(int); o = a[..., 3] > 0; d = a.copy()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if not o[y - 1:y + 2, x - 1:x + 2].all(): continue
            v = np.delete(c[y - 1:y + 2, x - 1:x + 2].reshape(9, 3), 4, 0); med = np.median(v, 0)
            if np.abs(v - c[y, x]).sum(1).min() > 58 and np.sort(np.abs(v - med).sum(1))[5] < 46:
                k = np.abs(v - med).sum(1).argmin(); d[y, x, :3] = v[k]; conta['chuvisco'] += 1
    a[:] = d

for n, f in Q.items():
    q = f['frame']; a = A[q['y']:q['y'] + q['h'], q['x']:q['x'] + q['w']]; m = CARRO.match(n)
    if m:
        k, v = n.split('_')[0], m[1]
        franja(a, n); franja(a, n)
        if v in ('lado', 'tras') and k[0] in 'hscxpkeu': sombra(a, k, v)
        if v == 'tras':
            pneu(a); h, w = a.shape[:2]; z = np.zeros((h, w), bool); z[int(h * .86):, int(w * .25):int(w * .75)] = True; b = z & (a[..., 3] > 0) & (lum(a) > 170); a[b] = 0; conta['soltos'] += int(b.sum())
        if v == 'tras' and k[0] in 'xpkeu' and k != 'u8': endireita(a)
        chuvisco(a)
    if not SOLTOS.search(n):
        o = a[..., 3] > 0; lab, t = nd.label(o, OITO); s = nd.sum(o, lab, range(1, t + 1)) if t else []
        for i, z in enumerate(s, 1):
            if z <= (14 if m else 6) and max(s) > 200: a[lab == i] = 0; conta['soltos'] += 1
        o = a[..., 3] > 0; inv, t = nd.label(~np.pad(o, 1))
        for i in range(1, t + 1):
            b = (inv == i)[1:-1, 1:-1]
            if i != inv[0, 0] and 0 < b.sum() <= 3:
                for y, x in zip(*np.nonzero(b)):
                    viz = a[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1, 4); viz = viz[viz[:, 3] > 0]; a[y, x] = viz[np.argsort(lum(viz))[len(viz) // 2]] if len(viz) else 0
                conta['furos'] += 1

A[A[..., 3] == 0] = 0; op = A[..., 3] > 0; cores = np.unique(A[op][:, :3], axis=0)
# as cores continuam cabendo na paleta do jogo: o que sobrar vai para a mais próxima das antigas
velhas = np.unique(np.array(im)[np.array(im)[..., 3] > 0][:, :3], axis=0).astype(int); mapa = {tuple(c): velhas[((velhas - c.astype(int)) ** 2 @ [3, 5, 2]).argmin()] for c in cores}
idx = {tuple(c): i for i, c in enumerate(sorted({tuple(int(z) for z in v) for v in mapa.values()}), 1)}
P = np.zeros(A.shape[:2], 'uint8'); P[op] = [idx[tuple(int(z) for z in mapa[tuple(c)])] for c in A[op][:, :3]]
o = Image.fromarray(P, 'P'); pal = [0, 0, 0] + [z for c in idx for z in c]; o.putpalette(pal + [0] * (768 - len(pal))); o.save(sai, transparency=0, optimize=True)
try:
    import zopfli.png
    d = zopfli.png.optimize(open(sai, 'rb').read(), num_iterations=8, filter_strategies='01234mepb'); open(sai, 'wb').write(d)
except ImportError: pass
print(conta, 'cores', len(idx))
