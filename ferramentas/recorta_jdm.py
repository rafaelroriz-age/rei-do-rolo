"""Junta ao atlas os 24 carros das folhas JDM/Nordic e de clássicos (1344x756, fundo branco, sem JSON).
Uso: python recorta_jdm.py FOLHA_JDM.png FOLHA_CLASSICOS.png ATLAS SAIDA   (atlas sem extensão)"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ni

Z = 3
FOLHA = [dict(ids=[f'j{i}' for i in range(1, 7)] + [f'n{i}' for i in range(1, 7)], escala=.88,
              cols=dict(lado=(200, 350), foto=(398, 532), frente=(612, 698), tras=(803, 886), leilao=(958, 1108), prep=(1148, 1300))),
         dict(ids=[f'r{i}' for i in range(1, 13)], escala=.90,
              cols=dict(lado=(322, 468), foto=(487, 616), frente=(632, 704), tras=(729, 801), leilao=(820, 958), prep=(1074, 1206)))]
SEM_FUNDO = lambda a: np.abs(a.astype(int) - 255).max(2) > 9

def linhas(im, x0, x1):
    m = SEM_FUNDO(np.asarray(im)[90:, x0:x1]).sum(1) > 12; lab, n = ni.label(m)
    f = [(s[0].start + 90, s[0].stop + 90) for s in ni.find_objects(lab)]; return [q for q in f if q[1] - q[0] > 22]

def cela(im, x0, x1, y0, y1):
    q = im.crop((x0, y0 - 3, x1, y1 + 3)); a = np.asarray(q.resize((q.width * Z, q.height * Z), Image.LANCZOS))
    fundo = np.pad(~SEM_FUNDO(a), 1, constant_values=True); lab, _ = ni.label(fundo); m = ~(lab == lab[0, 0])[1:-1, 1:-1]
    m = ni.binary_opening(m, iterations=1); lab, n = ni.label(m, np.ones((3, 3))); t = ni.sum(m, lab, range(1, n + 1)); m = lab == 1 + np.argmax(t)
    ys, xs = np.where(m); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return a[s].astype(float), m[s]

def reduz(a, m, e):
    W, H = max(1, round(m.shape[1] * e / Z)), max(1, round(m.shape[0] * e / Z)); m = m.astype(float)
    rs = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize((W, H), Image.BOX)); al = rs(m)
    rgb = np.stack([rs(a[..., k] * m) / np.maximum(al, .01) for k in range(3)], 2); rgb = rgb + (rgb - ni.gaussian_filter(rgb, (.8, .8, 0))) * .5
    r, k = np.clip((rgb - 128) * 1.06 + 131, 0, 255).astype(np.uint8), al > .5
    r[k & ~ni.binary_erosion(k)] = (r[k & ~ni.binary_erosion(k)] * .45).astype(np.uint8)      # contorno
    ys, xs = np.where(k); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return r[s], k[s]

def rodas(m):
    """Os pneus são o que encosta no chão: dois grupos de colunas."""
    h, w = m.shape; col = np.where(m[h - 3:].any(0))[0]; meio = w / 2; out = []
    for g in (col[col < meio], col[col >= meio]): out.append([round(float(g.min() + g.max()) / 2, 1), round(h - 9.5, 1), 8.5])
    return out

if __name__ == '__main__':
    fj, fc, velho, saida = sys.argv[1:5]; sp, rd = {}, {}
    ant = json.load(open(velho + '.json')); A = np.asarray(Image.open(velho + '.png').convert('RGBA'))
    for n, v in ant['frames'].items(): f = v['frame']; q = A[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]; sp[n] = (q[..., :3].copy(), q[..., 3] > 0)
    for arq, F in zip((fj, fc), FOLHA):
        q = Image.open(arq).convert('RGBA'); im = Image.new('RGBA', q.size, (255, 255, 255, 255)); im.alpha_composite(q); im = im.convert('RGB')
        ys = linhas(im, *F['cols']['lado']); assert len(ys) == 12, ys
        for n, (y0, y1) in zip(F['ids'], ys):
            for v, (x0, x1) in F['cols'].items():
                if v == 'frente': continue
                a, m = cela(im, x0, x1, y0, y1); e = F['escala']
                if v == 'tras': e = sp[n + '_lado'][1].shape[0] / (m.shape[0] / Z)      # mesma altura do carro de lado
                r, k = reduz(a, m, e)
                if v == 'foto': r, k = r[:, ::-1], k[:, ::-1]
                sp[f'{n}_{v}'] = (r, k)
            rd[n] = rodas(sp[n + '_lado'][1])
    todos = np.concatenate([r[m] for r, m in sp.values()]); ref = Image.fromarray(todos[:len(todos) // 256 * 256].reshape(-1, 256, 3)); pal = ref.quantize(190, Image.MEDIANCUT, kmeans=6, dither=0)
    L = 1024; x = y = 1; alt = 0; pos = {}
    for n in sorted(sp, key=lambda n: -sp[n][1].shape[0]):
        h, w = sp[n][1].shape
        if x + w + 1 > L: x, y, alt = 1, y + alt + 1, 0
        pos[n] = (x, y, w, h); x += w + 1; alt = max(alt, h)
    H = y + alt + 1; idx = np.full((H, L), 255, np.uint8)
    for n, (r, m) in sp.items(): X, Y, w, h = pos[n]; q = np.asarray(Image.fromarray(np.ascontiguousarray(r)).quantize(palette=pal, dither=0)); idx[Y:Y + h, X:X + w][m] = q[m]
    im = Image.fromarray(idx, 'P'); im.putpalette((pal.getpalette()[:570] + [0] * 768)[:768]); im.save(saida + '.png', transparency=255)
    json.dump({'frames': {n: {'frame': dict(zip('xywh', pos[n])), 'rotated': False, 'trimmed': False, 'spriteSourceSize': {'x': 0, 'y': 0, 'w': pos[n][2], 'h': pos[n][3]}, 'sourceSize': {'w': pos[n][2], 'h': pos[n][3]}, 'pivot': {'x': .5, 'y': 1}} for n in sp}, 'meta': {'app': 'goiaba', 'image': saida.split('/')[-1] + '.png', 'format': 'RGBA8888', 'size': {'w': L, 'h': H}, 'scale': '1'}}, open(saida + '.json', 'w'))
    print(len(sp), 'quadros', (L, H)); print('RODAS', json.dumps(rd, separators=(',', ':')).replace('"', ''))
    # conferência
    nomes = [f'{n}_{v}' for F in FOLHA for n in F['ids'] for v in ('lado', 'foto', 'tras', 'leilao', 'prep')]
    c = Image.new('RGB', (5 * 140, 24 * 56), (90, 110, 140))
    for i, n in enumerate(nomes):
        r, m = sp[n]; c.paste(Image.fromarray(np.ascontiguousarray(r)), ((i % 5) * 140 + 4, (i // 5) * 56 + 2), Image.fromarray(np.ascontiguousarray(m)))
    c.resize((c.width * 3 // 2, c.height * 3 // 2), Image.NEAREST).save('/tmp/conf.png')
