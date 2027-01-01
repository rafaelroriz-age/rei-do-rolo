"""Junta ao atlas os 24 carros das folhas de ícones/drift e de hot hatches/rally (1344x756, fundo transparente, sem JSON).
Uso: python3 ferramentas/recorta_hatches.py FOLHA_ICONES.png FOLHA_HATCHES.png ATLAS SAIDA   (atlas sem extensão)
Os quadros antigos não mudam nem um pixel: os novos entram embaixo, usando as mesmas 190 cores."""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ni

Z = 3
FOLHAS = [dict(ids=[f't{i}' for i in range(1, 13)], escala=.88,
               cols=dict(lado=(268, 422), foto=(452, 598), tras=(782, 868), leilao=(922, 1092), prep=(1135, 1302))),
          dict(ids=[f'm{i}' for i in range(1, 13)], escala=.90,
               cols=dict(lado=(280, 424), foto=(470, 606), tras=(814, 894), leilao=(950, 1108), prep=(1152, 1292)))]

def linhas(a, x0, x1):
    lab, _ = ni.label(a[100:, x0:x1].sum(1) > 12)
    return [(s[0].start + 100, s[0].stop + 100) for s in ni.find_objects(lab) if s[0].stop - s[0].start > 18]

def sem_risco(m):
    """A folha dos hatches traz um risco de sombra solto abaixo dos pneus: corta dali para baixo."""
    p = m.sum(1); cheia = p.max(); ini = int(np.nonzero(p)[0].max() * .65); fino = False
    for y in range(ini, len(p)):
        if 0 < p[y] < cheia * .5: fino = True
        elif fino and p[y] > cheia * .7: m = m.copy(); m[y:] = False; break
    return m

def cela(im, x0, x1, y0, y1):
    q = im.crop((x0, y0 - 3, x1, y1 + 3)); a = np.asarray(q.resize((q.width * Z, q.height * Z), Image.LANCZOS))
    m = a[..., 3] > 110; m = sem_risco(m); m = ni.binary_opening(m, iterations=1); m = ni.binary_fill_holes(m)
    lab, n = ni.label(m, np.ones((3, 3))); t = ni.sum(m, lab, range(1, n + 1)); m = lab == 1 + np.argmax(t)
    ys, xs = np.where(m); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return a[s][..., :3].astype(float), m[s]

def reduz(a, m, e):
    W, H = max(1, round(m.shape[1] * e / Z)), max(1, round(m.shape[0] * e / Z)); m = m.astype(float)
    rs = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize((W, H), Image.BOX)); al = rs(m)
    rgb = np.stack([rs(a[..., k] * m) / np.maximum(al, .01) for k in range(3)], 2); rgb = rgb + (rgb - ni.gaussian_filter(rgb, (.8, .8, 0))) * .5
    r, k = np.clip((rgb - 128) * 1.06 + 133, 0, 255).astype(np.uint8), al > .5
    borda = k & ~ni.binary_erosion(k); r[borda] = (r[borda] * .45).astype(np.uint8)      # contorno
    ys, xs = np.where(k); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return r[s], k[s]

def rodas(m):
    """Os pneus são o que encosta no chão: dois grupos de colunas."""
    h, w = m.shape; col = np.where(m[h - 3:].any(0))[0]; meio = w / 2
    return [[round(float(g.min() + g.max()) / 2, 1), round(h - 9.5, 1), 8.5] for g in (col[col < meio], col[col >= meio])]

if __name__ == '__main__':
    fa, fb, velho, saida = sys.argv[1:5]; sp, rd = {}, {}
    for arq, F in zip((fa, fb), FOLHAS):
        im = Image.open(arq).convert('RGBA'); ys = linhas(np.asarray(im)[..., 3] > 60, *F['cols']['lado']); assert len(ys) == 12, ys
        for n, (y0, y1) in zip(F['ids'], ys):
            for v, (x0, x1) in F['cols'].items():
                a, m = cela(im, x0, x1, y0, y1); e = F['escala']
                if v == 'tras': e = sp[n + '_lado'][1].shape[0] / (m.shape[0] / Z)      # mesma altura do carro de lado
                r, k = reduz(a, m, e)
                if v == 'foto': r, k = r[:, ::-1], k[:, ::-1]
                sp[f'{n}_{v}'] = (r, k)
            rd[n] = rodas(sp[n + '_lado'][1])
    ant = json.load(open(velho + '.json')); base = Image.open(velho + '.png'); assert base.mode == 'P'
    I = np.asarray(base); cores = base.getpalette(); P = np.array(cores, float).reshape(-1, 3); L = I.shape[1]
    vazio = base.info['transparency']; usadas = np.unique(I[I != vazio]); P = P[usadas]
    x, y, alt, pos = 1, I.shape[0] + 1, 0, {}
    for n in sorted(sp, key=lambda n: -sp[n][1].shape[0]):
        h, w = sp[n][1].shape
        if x + w + 1 > L: x, y, alt = 1, y + alt + 1, 0
        pos[n] = (x, y, w, h); x += w + 1; alt = max(alt, h)
    H = y + alt + 1; idx = np.full((H, L), vazio, np.uint8); idx[:I.shape[0]] = I
    peso = np.array([.9, 1.4, .8])
    for n, (r, m) in sp.items():
        X, Y, w, h = pos[n]; q = (((r[m][:, None, :].astype(float) - P[None]) * peso) ** 2).sum(2).argmin(1); idx[Y:Y + h, X:X + w][m] = usadas[q]
    out = Image.fromarray(idx, 'P'); out.putpalette(cores); out.save(saida + '.png', transparency=vazio)
    for n, (X, Y, w, h) in pos.items():
        ant['frames'][n] = {'frame': dict(x=X, y=Y, w=w, h=h), 'rotated': False, 'trimmed': False, 'spriteSourceSize': {'x': 0, 'y': 0, 'w': w, 'h': h}, 'sourceSize': {'w': w, 'h': h}, 'pivot': {'x': .5, 'y': 1}}
    ant['meta']['size'] = {'w': L, 'h': H}; json.dump(ant, open(saida + '.json', 'w'))
    print(len(sp), 'quadros novos', (L, H)); print('RODAS', json.dumps(rd, separators=(',', ':')).replace('"', ''))
    # conferência
    c = Image.new('RGB', (5 * 140, 24 * 60), (90, 110, 140))
    for i, n in enumerate(f'{n}_{v}' for F in FOLHAS for n in F['ids'] for v in ('lado', 'foto', 'tras', 'leilao', 'prep')):
        X, Y, w, h = pos[n]; q = out.crop((X, Y, X + w, Y + h)).convert('RGBA'); c.paste(q, ((i % 5) * 140 + 4, (i // 5) * 60 + 2), q)
    c.save('/tmp/folhas/conf.png')
