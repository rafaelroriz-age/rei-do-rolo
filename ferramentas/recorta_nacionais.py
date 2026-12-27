"""Junta ao atlas do jogo os 12 carros nacionais e as passageiras.
Uso: python recorta_nacionais.py VEICULOS.jpg PASSAGEIRAS.jpg ATLAS_ANTIGO SAIDA   (atlas sem extensão: .png + .json)
As duas folhas têm 1344x756. As medidas foram tiradas da imagem, porque as do JSON que veio com elas não batem."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni
from recorta_atlas import recorta

Z = 2.4                                    # amplia antes de recortar: a borda sai mais limpa
E = 1.1                                    # tamanho final em relação à folha
LINHAS = dict(x8=121, x9=168, x0=215, p9=282, p0=329, pa=376, k9=443, k0=490, k1=537, e8=603, e9=650, u8=697)
COLS = dict(lado=(253, 391), foto=(397, 535), frente=(541, 669), leilao=(813, 934), prep=(1070, 1190))
# centro das rodas na folha
RODAS = dict(x8=(286, 352, 155), x9=(284.7, 353.3, 202), x0=(284.7, 354.3, 248.7), p9=(285.7, 352.7, 316.7), p0=(284.7, 352, 362), pa=(288.3, 354.3, 413), k9=(290.3, 349.7, 477), k0=(285, 351, 523.7), k1=(284.3, 357, 570.3), e8=(287.3, 354.7, 636.7), e9=(287.3, 354, 684), u8=(288, 352.3, 733.3))
# (nome, x0, y0, x1, y1) das pessoas, em pixels da folha
G = lambda *v: tuple([30 + v[0] / 2.5, 135 + v[1] / 2.5, 30 + v[2] / 2.5, 135 + v[3] / 2.5])
GENTE = dict(mul_estud=G(42, 78, 152, 336), mul_estud_b=G(183, 78, 328, 336), mul_exec=G(700, 78, 816, 336), mul_execr=G(828, 78, 966, 336), mul_exec_b=G(966, 78, 1130, 336), mul_execa=G(1118, 78, 1272, 336),
             mul_vo=G(1318, 84, 1452, 334), mul_vo_b=G(1455, 84, 1614, 334), mul_vooc=G(1602, 88, 1738, 334), mul_tur=G(670, 424, 846, 684), mul_tur_b=G(822, 424, 1002, 684), mul_urb=G(1320, 428, 1466, 684), mul_urb_b=G(1474, 428, 1622, 684),
             mul_fone=G(338, 774, 468, 1028), mul_fonea=G(484, 778, 614, 1028), mul_mae=G(672, 768, 868, 1028), mul_mae_b=G(872, 768, 1002, 1028), mul_festa=G(1336, 774, 1442, 1030), mul_festa_b=G(1462, 774, 1604, 1030), mul_noite=G(1612, 776, 1746, 1030), mul_noitec=G(1760, 776, 1882, 1030))
B = lambda x, y: (815 + x / 3, 135 + y / 3, 815 + (x + 195) / 3, 135 + (y + 180) / 3)
BANCO = dict(sen_bege=B(45, 68), sen_execa=B(345, 68), sen_exec=B(703, 68), sen_vo=B(995, 70), sen_relogio=B(50, 482), sen_execb=B(345, 482), sen_grito=B(710, 482), sen_susto=B(965, 482), sen_festa=B(1245, 478), sen_cel=B(50, 892), sen_mapa=B(715, 892), sen_dorme=B(955, 900), sen_sacola=B(1245, 890))
EMOTE = dict(emo_feliz=(836, 606, 873, 644), emo_hora=(875, 606, 910, 644), emo_medo=(913, 606, 949, 644), emo_nota=(952, 606, 1006, 644), emo_din=(1009, 606, 1049, 644), emo_fim=(1051, 606, 1087, 644))
# traseira: cor do para-choque (None = da lataria), lanternas [x, y, larg, alt] em fração da carroceria (lado esquerdo), enfeites
TRAS = dict(x8=dict(choque=(52, 56, 64), luz=(.05, .50, .20, .13), pisca=1, placa=.56, faixa=1), x9=dict(luz=(.045, .46, .13, .17), placa=.55), x0=dict(luz=(.04, .42, .19, .13), cai=1, placa=.74, asa=1), p9=dict(luz=(.045, .47, .15, .13), placa=.52), p0=dict(luz=(.04, .43, .17, .14), cai=1, placa=.73, asa=1),
            pa=dict(choque=(74, 70, 66), luz=(.04, .50, .12, .20), placa=.55), k9=dict(luz=(.05, .45, .12, .17), placa=.54), k0=dict(luz=(.04, .36, .13, .25), placa=.53), k1=dict(luz=(.04, .46, .22, .10), placa=.55, difusor=1), e8=dict(luz=(.05, .48, .30, .11), pisca=1, placa=.50, asa=1), e9=dict(luz=(.05, .49, .23, .11), placa=.50, faixa=1, asa=1), u8=dict(choque=(60, 60, 64), luz=(.04, .50, .11, .20), pisca=1, placa=.56, escada=1))

def pega(im, c, fator=Z):
    q = im.crop(tuple(int(round(v)) for v in c)); return np.asarray(q.resize((round(q.width * fator), round(q.height * fator)), Image.LANCZOS))
def maior(r, m):
    lab, n = ni.label(m, np.ones((3, 3))); 
    if n > 1: m = lab == 1 + np.argmax(ni.sum(m, lab, range(1, n + 1)))
    ys, xs = np.where(m); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return r[s], m[s]
def gente(im, c, e, saia=False):
    # roupa escura tem quase a cor do painel: regra mais dura no corpo, a normal só na sombra do chão
    a = pega(im, c).astype(float); h, w = a.shape[:2]; b = np.median(np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3)]), 0)
    kk = (a @ b) / (b @ b); resto = np.linalg.norm(a - kk[..., None] * b, axis=2); fundo = (kk > .80) & (kk < 1.2) & (resto < 11); fundo = ni.binary_opening(fundo, iterations=2); fundo[int(h * .955):] |= (kk > .4)[int(h * .955):] & (resto < 12)[int(h * .955):] & (kk < 1.2)[int(h * .955):]
    if saia: fundo[int(h * .72):] |= ((kk > .45) & (kk <= .8) & (resto < 9))[int(h * .72):]      # sombra entre as pernas
    lab, _ = ni.label(np.pad(fundo, 1, constant_values=True)); m = ~(lab == lab[0, 0])[1:-1, 1:-1]; m = ni.binary_opening(m, iterations=1); lab, n = ni.label(m); m = lab == 1 + np.argmax(ni.sum(m, lab, range(1, n + 1))); m = ni.binary_erosion(m, iterations=1) | (m & (a.max(2) < 40))
    ys, xs = np.where(m); a, m = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(float); W, H = round(m.shape[1] * e / Z), round(m.shape[0] * e / Z)
    rs = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize((W, H), Image.BOX)); al = rs(m); rgb = np.stack([rs(a[..., k] * m) / np.maximum(al, .01) for k in range(3)], 2); rgb = rgb + (rgb - ni.gaussian_filter(rgb, (.8, .8, 0))) * .5
    return maior(np.clip((rgb - 128) * 1.06 + 136, 0, 255).astype(np.uint8), al > .5)
def corta(im, c, e, carro=False, so=False):
    a = pega(im, c); r, m = recorta(a, 0, 0, a.shape[1], a.shape[0], e / Z, carro=carro); return maior(r, m) if so else (r, m)
def traseira(r, m, q, base):
    """Do carro visto de frente para o carro visto de costas: mesma silhueta, tampa lisa, lanternas, placa e para-choque."""
    h, w = m.shape; r = r.astype(float).copy(); m = m.copy()
    # tira os retrovisores: pontas finas fora da largura da carroceria
    larg = m[int(h * .6):int(h * .85)]; xs = np.where(larg.any(0))[0]; x0, x1 = xs.min(), xs.max()
    m[:, :x0] = False; m[:, x1 + 1:] = False
    for y in range(int(h * .22), int(h * .5)):
        l = np.where(m[y])[0]
        if len(l):                          # ombro: no máximo a largura de baixo, crescendo aos poucos
            lim = (x1 - x0) / 2 * min(1, .80 + (y / h - .22) * .78); c = (x0 + x1) / 2; m[y, :int(c - lim) + 1] = False; m[y, int(np.ceil(c + lim)):] = False
    r, m = r[:, x0:x1 + 1], m[:, x0:x1 + 1]; h, w = m.shape
    for y in range(h):                      # o vidro tem a cor do fundo da folha: fecha os furos
        l = np.where(m[y])[0]
        if len(l): m[y, l.min():l.max() + 1] = True
    y0, y1 = int(round(h * .385)), int(round(h * .86)); yc = int(round(h * .70))
    im = Image.fromarray(np.clip(r, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); t = lambda c, k: tuple(int(max(0, min(255, v * k))) for v in c); X = lambda f: int(round(f * (w - 1))); Y = lambda f: int(round(f * (h - 1)))
    escuro = t(base, .34)
    for y in range(y0, y1):
        v = (y - y0) / (y1 - y0); k = 1.1 - v * .3 if y < yc else .90 - (v - .6) * .5; d.line([(0, y), (w, y)], fill=t(base if y < yc or not q.get('choque') else q['choque'], k if y < yc or not q.get('choque') else 1.15 - (v - .6)))
    # quinas mais escuras e o vinco da tampa
    a = np.asarray(im).astype(float).copy()
    for y in range(y0, y1):
        for x in range(w):
            u = abs(x - (w - 1) / 2) / ((w - 1) / 2)
            if u > .84: a[y, x] *= 1 - (u - .84) * 1.5
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    # teto, colunas e vidro traseiro
    topo = [np.where(m[y])[0] for y in range(y0)]
    for y in range(1, y0):
        if len(topo[y]): d.line([(topo[y].min(), y), (topo[y].max(), y)], fill=t(base, 1.12 if y < h * .09 else .92))
    ya, yb = Y(.115), y0 - 3; la, lb = topo[ya], topo[yb]; g = 5; qd = [(la.min() + g + 1, ya), (la.max() - g - 1, ya), (lb.max() - g, yb), (lb.min() + g, yb)]
    d.polygon(qd, fill=(66, 80, 98), outline=(24, 26, 34)); meio = (la.min() + la.max()) // 2
    d.polygon([(meio - 14, yb - 1), (meio - 6, ya + 1), (meio + 1, ya + 1), (meio - 7, yb - 1)], fill=(104, 124, 144)); d.polygon([(meio + 8, yb - 1), (meio + 14, ya + 1), (meio + 17, ya + 1), (meio + 11, yb - 1)], fill=(92, 110, 130))
    for u in (-11, 7): d.rectangle([meio + u, yb - 5, meio + u + 5, yb - 1], fill=(40, 46, 58))
    d.line([(X(.06), y0), (X(.94), y0)], fill=escuro); d.line([(X(.1), y0 + 1), (X(.9), y0 + 1)], fill=t(base, 1.3)); d.line([(X(.03), yc), (X(.97), yc)], fill=escuro); d.line([(X(.05), yc + 1), (X(.95), yc + 1)], fill=t(q.get('choque') or base, 1.25))
    lx, ly, lw, lh = q['luz']
    for x in (X(lx + lw + .03), X(1 - lx - lw - .03)): d.line([(x, y0 + 2), (x, yc - 1)], fill=t(base, .62))
    if q.get('faixa'): d.rectangle([X(lx + lw), Y(ly), X(1 - lx - lw), Y(ly + lh)], fill=(38, 40, 46))
    for lado in (0, 1):
        E_ = lambda f: X(1 - f) if lado else X(f); xa, xb = sorted((E_(lx), E_(lx + lw))); ya, yb = Y(ly), Y(ly + lh); inc = 3 if q.get('cai') else 0
        pts = [(E_(lx), ya), (E_(lx + lw), ya + inc), (E_(lx + lw * (.75 if inc else 1)), yb), (E_(lx), yb)]; d.polygon(pts, fill=(196, 34, 40), outline=(40, 14, 20)); cx, cy = (xa + xb) // 2, (ya + yb) // 2
        d.rectangle([xa + 2, ya + 2 + (inc and 1), max(xa + 2, xb - 3 - inc), ya + 2 + (inc and 1)], fill=(255, 122, 110))
        if q.get('pisca'): s = sorted((E_(lx + .015), E_(lx + lw * .34))); d.rectangle([s[0], cy, s[1], yb - 1], fill=(246, 160, 52))
        else: d.rectangle([cx - 1, yb - 3, cx + 1, yb - 2], fill=(240, 226, 220))
    p = Y(q['placa']); d.rectangle([X(.5) - 9, p, X(.5) + 9, p + 6], fill=(30, 32, 38)); d.rectangle([X(.5) - 8, p + 1, X(.5) + 8, p + 5], fill=(214, 218, 222)); d.line([(X(.5) - 6, p + 3), (X(.5) + 6, p + 3)], fill=(92, 98, 112))
    if q['placa'] > .7: d.line([(X(.42), Y(.60)), (X(.58), Y(.60))], fill=escuro)
    if q.get('difusor') or q.get('asa'): d.rectangle([X(.24), y1 - 3, X(.76), y1 - 1], fill=(30, 32, 38))
    d.rectangle([X(.72), y1 - 2, X(.80), y1], fill=(150, 154, 162))
    a = np.asarray(im).copy()
    # embaixo só sobram os pneus e a sombra
    yb = y1; a[yb:, :] = (22, 23, 30); vao = np.zeros_like(m); vao[yb + 2:, X(.24):X(.76)] = True; m &= ~vao
    if q.get('asa'):
        s = Image.fromarray(a); d = ImageDraw.Draw(s); ya = Y(.07) if q['luz'][1] < .46 else y0 - 5; d.rectangle([X(.13), ya, X(.87), ya + 3], fill=t(base, 1.05), outline=escuro); a = np.asarray(s).copy(); m[ya:ya + 4, X(.13):X(.87) + 1] = True
    if q.get('escada'):
        s = Image.fromarray(a); d = ImageDraw.Draw(s); 
        for x in (X(.17), X(.28)): d.line([(x, Y(.04)), (x, Y(.68))], fill=(34, 36, 42))
        for y in range(Y(.08), Y(.68), 5): d.line([(X(.17), y), (X(.28), y)], fill=(34, 36, 42))
        a = np.asarray(s).copy(); m = m.copy()
    borda = m & ~ni.binary_erosion(m, border_value=0); a[borda] = (a[borda] * .3).astype(np.uint8); return a, m

if __name__ == '__main__':
    fv, fp, velho, saida = sys.argv[1:5]; V, P = Image.open(fv).convert('RGB'), Image.open(fp).convert('RGB'); sp, rodas = {}, {}
    ant = json.load(open(velho + '.json')); A = np.asarray(Image.open(velho + '.png').convert('RGBA'))
    for n, v in ant['frames'].items(): f = v['frame']; q = A[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]; sp[n] = (q[..., :3].copy(), q[..., 3] > 0)
    for n, y in LINHAS.items():
        for v, (x0, x1) in COLS.items():
            c = (x0, y, x1, y + 45)
            if v == 'frente': r, m = corta(V, c, 1.42, carro=True, so=True); l, k = sp[n + '_lado']; h, w = k.shape; z = l[int(h * .5):int(h * .68), int(w * .38):int(w * .6)].reshape(-1, 3); sp[n + '_tras'] = traseira(r, m, TRAS[n], np.median(z, 0)); continue
            r, m = corta(V, c, E, carro=True, so=v != 'leilao' and n not in ('pa', 'u8'))
            if v == 'leilao': r, m = maior(r, m) if n not in ('pa', 'u8') else (r, m)
            if v in ('foto', 'leilao'): r, m = r[:, ::-1], m[:, ::-1]      # frente para a direita, como os outros
            if v == 'lado':                 # acha o recorte na folha comparando as bordas
                g = pega(V, c); rr, mm = recorta(g, 0, 0, g.shape[1], g.shape[0], 1, carro=True); 
                if n not in ('pa', 'u8'): rr, mm = maior(rr, mm)
                T = np.where(mm[..., None], rr, 0).astype(float); best = None
                for oy in range(0, g.shape[0] - mm.shape[0] + 1):
                    for ox in range(0, g.shape[1] - mm.shape[1] + 1):
                        if oy % 2 or ox % 2: continue
                        s = np.abs(g[oy:oy + mm.shape[0]:5, ox:ox + mm.shape[1]:5].astype(float) - T[::5, ::5])[mm[::5, ::5]].sum()
                        if best is None or s < best[0]: best = (s, ox, oy)
                _, ox, oy = best; a, b, cy = RODAS[n]; rodas[n] = [[round((X - x0 - ox / Z) * E, 1), round((cy - y - oy / Z) * E, 1), 8.5] for X in (a, b)]
            sp[f'{n}_{v}'] = (r, m)
    for n, c in GENTE.items(): sp[n] = gente(P, c, .62, n not in ('mul_exec', 'mul_fone', 'mul_fonea', 'mul_urb'))
    for n, c in EMOTE.items(): sp[n] = corta(P, c, .5, so=True)
    for n, c in BANCO.items():
        q = P.crop(tuple(round(v) for v in c)).resize((52, 48), Image.LANCZOS); sp[n] = (np.asarray(q), np.ones((48, 52), bool))
    novos = [n for n in sp if n not in ant['frames']]; L = 1024
    # 191 cores para tudo: as folhas antigas e as novas dividem a mesma paleta
    todos = np.concatenate([r[m] for r, m in sp.values()] + [sp[n][0][sp[n][1]] for n in novos ]); ref = Image.fromarray(todos[:len(todos) // 256 * 256].reshape(-1, 256, 3)); pal = ref.quantize(190, Image.MEDIANCUT, kmeans=6, dither=0)
    x = y = 1; alt = 0; pos = {}
    for n in sorted(sp, key=lambda n: -sp[n][1].shape[0]):
        h, w = sp[n][1].shape
        if x + w + 1 > L: x, y, alt = 1, y + alt + 1, 0
        pos[n] = (x, y, w, h); x += w + 1; alt = max(alt, h)
    H = y + alt + 1; idx = np.full((H, L), 255, np.uint8)
    for n, (r, m) in sp.items(): X, Y, w, h = pos[n]; q = np.asarray(Image.fromarray(np.ascontiguousarray(r)).quantize(palette=pal, dither=0)); idx[Y:Y + h, X:X + w][m] = q[m]
    im = Image.fromarray(idx, 'P'); im.putpalette((pal.getpalette()[:570] + [0] * 768)[:768]); im.save(saida + '.png', transparency=255)
    json.dump({'frames': {n: {'frame': dict(zip('xywh', pos[n])), 'rotated': False, 'trimmed': False, 'spriteSourceSize': {'x': 0, 'y': 0, 'w': pos[n][2], 'h': pos[n][3]}, 'sourceSize': {'w': pos[n][2], 'h': pos[n][3]}, 'pivot': {'x': .5, 'y': 1}} for n in sp}, 'meta': {'app': 'goiaba', 'image': saida.split('/')[-1] + '.png', 'format': 'RGBA8888', 'size': {'w': L, 'h': H}, 'scale': '1'}}, open(saida + '.json', 'w'))
    print(len(novos), 'quadros novos,', len(sp), 'no total', (L, H)); print('RODAS', json.dumps(rodas).replace('"', ''))
