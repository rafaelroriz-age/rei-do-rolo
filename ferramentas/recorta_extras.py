"""Junta ao atlas as peças de tuning e os personagens das duas folhas "3D model sheet" (1344x756, fundo transparente).
Uso: python3 ferramentas/recorta_extras.py FOLHA_GENTE.png FOLHA_PECAS.png ATLAS SAIDA   (atlas sem extensão)
Os quadros antigos não mudam: os novos entram embaixo, usando as mesmas cores."""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ni
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from recorta_hatches import reduz, Z

def fila(y0, y1, itens): return [(n, (x0, y0, x1, y1)) for n, x0, x1 in itens]

# peças: ícone cabe em 46x32
PECAS = (
    fila(138, 226, [('pcf_street', 24, 180), ('pcf_drift', 190, 338), ('pcf_track', 345, 498), ('pcf_rally', 504, 658)]) +
    fila(278, 360, [('pct_oem', 24, 180), ('pct_drift', 190, 338), ('pct_race', 345, 498), ('pct_off', 504, 658)]) +
    fila(413, 477, [('asa_duck', 24, 124), ('asa_lip', 128, 228), ('asa_gt', 232, 336), ('asa_drift', 340, 441), ('asa_rally', 444, 548)]) +
    fila(530, 601, [('capo_carbono', 22, 137), ('capo_vents', 148, 268), ('capo_scoop', 278, 396), ('capo_janela', 404, 520), ('capo_topo', 532, 652)]) +
    fila(658, 723, [('saia_wide', 30, 212), ('saia_street', 222, 362), ('saia_drift', 376, 522), ('saia_aero', 548, 652)]) +
    fila(140, 208, [('roda_orbital', 695, 782), ('roda_mesh', 800, 885), ('roda_jdm', 905, 990), ('roda_deep', 1015, 1098), ('roda_race', 1122, 1206), ('roda_bead', 1222, 1308)]) +
    fila(254, 317, [('pneu_radial', 710, 800), ('pneu_semi', 835, 925), ('pneu_mud', 960, 1050), ('pneu_drift', 1080, 1170), ('pinca', 1215, 1300)]) +
    fila(383, 437, [('mot_i4', 700, 800), ('mot_v8', 830, 930), ('turbo', 960, 1060), ('intercooler', 1080, 1200), ('filtro', 1215, 1315)]) +
    fila(466, 511, [('esc_titanio', 700, 800), ('esc_quad', 830, 930), ('esc_gordo', 955, 1065), ('esc_lateral', 1085, 1195), ('abafador', 1215, 1310)]) +
    fila(576, 633, [('concha', 695, 855), ('vol_deep', 880, 940), ('vol_f1', 950, 1010), ('vol_madeira', 1020, 1082), ('freio_mao', 1100, 1162), ('manopla', 1172, 1225), ('relogios', 1236, 1315)]) +
    fila(664, 729, [('gaiola', 695, 900), ('nos', 915, 988), ('coil', 1000, 1100), ('neon', 1108, 1205), ('celula', 1232, 1312)]))
# gente e equipamentos: (nome, caixa, largura máxima, altura máxima)
CORPOS = dict(piloto=(133, 270), pilota=(295, 430), mecanico=(454, 585), carona=(608, 746))
VISTAS = dict(frente=(45, 145), lado=(215, 295), costas=(365, 462), tres=(522, 622))
GENTE = ([(f'h_{i}', (x, 139, x + 58, 206), 30, 34) for i, x in enumerate([703, 766, 831, 896, 960])] +
         [(f'hl_{i}', (x, 208, x + 60, 262), 30, 30) for i, x in enumerate([700, 763, 828, 893, 956])] +
         [(f'exp_{n}', (x, 138, x + 66, 213), 34, 38) for n, x in [('neutro', 1040), ('foco', 1108), ('festa', 1176), ('susto', 1245)]] +
         [(f'cap_{i}', (x0, 340, x1, 412), 36, 34) for i, (x0, x1) in enumerate([(698, 775), (778, 850), (870, 945), (966, 1038)])] +
         [(f'jaq_{i}', (x0, 438, x1, 516), 38, 36) for i, (x0, x1) in enumerate([(688, 778), (848, 945), (1004, 1090), (1178, 1262)])] +
         [('calca_0', (706, 548, 772, 641), 28, 40), ('calca_1', (860, 548, 924, 641), 28, 40), ('calca_2', (978, 548, 1035, 641), 28, 40)] +
         [('pe_0', (1058, 560, 1142, 625), 40, 30), ('pe_1', (1146, 560, 1228, 625), 40, 30), ('pe_2', (1232, 560, 1306, 625), 40, 30)] +
         [(f'ac_{n}', (x0, 670, x1, 745), 34, 30) for n, x0, x1 in [('luvas', 694, 774), ('cinto', 778, 846), ('fone', 848, 912), ('ferramentas', 914, 984), ('chave', 1008, 1076), ('celular', 1078, 1116), ('trofeu', 1122, 1186), ('oculos', 1188, 1258), ('prancheta', 1262, 1322)]])

def cela(im, caixa):
    q = im.crop(caixa); a = np.asarray(q.resize((q.width * Z, q.height * Z), Image.LANCZOS))
    m = a[..., 3] > 110; m = ni.binary_opening(m, iterations=1); lab, n = ni.label(m, np.ones((3, 3))); t = ni.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, 1 + np.where(t > t.max() * .05)[0]); ys, xs = np.where(m); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return a[s][..., :3].astype(float), m[s]

def cabe(a, m, w, h): return reduz(a, m, min(w * Z / m.shape[1], h * Z / m.shape[0]))

if __name__ == '__main__':
    fg, fp, velho, saida = sys.argv[1:5]; G, P_ = Image.open(fg).convert('RGBA'), Image.open(fp).convert('RGBA'); sp = {}
    for n, caixa in PECAS: sp['i_' + n] = cabe(*cela(P_, caixa), 46, 32)
    for n, caixa, w, h in GENTE: sp[n] = cabe(*cela(G, caixa), w, h)
    for n, (y0, y1) in CORPOS.items():
        alt = None
        for v, (x0, x1) in VISTAS.items():
            a, m = cela(G, (x0, y0, x1, y1)); alt = alt or m.shape[0]; sp[f'g_{n}_{v}'] = reduz(a, m, 66 * Z / alt)
    ant = json.load(open(velho + '.json')); base = Image.open(velho + '.png'); assert base.mode == 'P'
    I = np.asarray(base); cores = base.getpalette(); P = np.array(cores, float).reshape(-1, 3); L = I.shape[1]
    vazio = base.info['transparency']; usadas = np.unique(I[I != vazio]); P = P[usadas]
    x, y, alt, pos = 1, I.shape[0] + 1, 0, {}
    for n in sorted(sp, key=lambda n: -sp[n][1].shape[0]):
        h, w = sp[n][1].shape
        if x + w + 1 > L: x, y, alt = 1, y + alt + 1, 0
        pos[n] = (x, y, w, h); x += w + 1; alt = max(alt, h)
    H = y + alt + 1; idx = np.full((H, L), vazio, np.uint8); idx[:I.shape[0]] = I; peso = np.array([.9, 1.4, .8])
    for n, (r, m) in sp.items():
        X, Y, w, h = pos[n]; q = (((r[m][:, None, :].astype(float) - P[None]) * peso) ** 2).sum(2).argmin(1); idx[Y:Y + h, X:X + w][m] = usadas[q]
    out = Image.fromarray(idx, 'P'); out.putpalette(cores); out.save(saida + '.png', transparency=vazio)
    for n, (X, Y, w, h) in pos.items():
        ant['frames'][n] = {'frame': dict(x=X, y=Y, w=w, h=h), 'rotated': False, 'trimmed': False, 'spriteSourceSize': {'x': 0, 'y': 0, 'w': w, 'h': h}, 'sourceSize': {'w': w, 'h': h}, 'pivot': {'x': .5, 'y': 1}}
    ant['meta']['size'] = {'w': L, 'h': H}; ant['meta']['image'] = 'carros.png'; json.dump(ant, open(saida + '.json', 'w'))
    print(len(sp), 'quadros novos', (L, H))
    c = Image.new('RGB', (12 * 70, ((len(sp) + 11) // 12) * 72), (90, 110, 140))
    for i, n in enumerate(sp):
        X, Y, w, h = pos[n]; q = out.crop((X, Y, X + w, Y + h)).convert('RGBA'); c.paste(q, ((i % 12) * 70 + 4, (i // 12) * 72 + 2), q)
    c.resize((c.width * 2, c.height * 2), Image.NEAREST).save('/tmp/extras/conf.png')
