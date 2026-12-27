"""Recorta as folhas de arte (com fundo escuro, molduras e legendas) e gera um atlas limpo: PNG transparente + JSON (TexturePacker/Phaser).
Uso: python recorta_atlas.py PASTA_COM_AS_IMAGENS SAIDA   (nomes das folhas em FOLHAS)"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ni

FOLHAS = {'A': '286044.jpg', 'B': '286045.jpg', 'C': '286043.jpg', 'D': '286046.jpg', 'K': '286042.jpg'}
# nome: folha, x0, y0, x1, y1, escala
R = {}
def poe(folha, escala, txt):
    for l in txt.strip().split(';'):
        n, *c = l.split(); R[n] = (folha, *map(int, c[:4]), float(c[4]) if len(c) > 4 else escala)
poe('A', .42, '''comprador 95 318 185 478;comprador_dinheiro 240 318 355 478;avaliador 390 320 538 478;aperto_mao 575 320 740 478;comprador_anota 795 320 885 478;
vend_comum 95 545 175 705;vend_idoso 210 550 495 710;vend_senhor 662 320 740 478;vend_aflito 535 545 655 705;golp_jaqueta 90 775 240 932;golp_fuma 285 775 390 932;golp_dinheiro 435 775 540 932;golp_aponta 580 775 715 932;
mec_lanterna 80 1000 250 1160;mec_chave 270 1000 398 1160;mec_sujo 435 1000 525 1160;mec_prancheta 585 1000 690 1160;mec_dedo 720 1000 825 1160;
leiloeiro 85 1228 210 1390;locutor 255 1228 392 1390;policial 405 1228 492 1390;guincho 530 1240 825 1390;piloto 860 1230 950 1390;bandeirada 990 1230 1165 1390;plateia 1450 1060 1706 1198;pulpito 1330 1058 1428 1198;painel 1722 1042 1870 1196;multidao 1945 1278 2112 1382;guincho_carro 1318 1272 1586 1390''')
poe('A', .3, '''dinheiro 1315 325 1438 425;maleta 1445 312 1572 430;moedas 1585 325 1692 425;maos 1315 515 1445 605;contrato 1460 500 1572 608;chave_carro 1580 500 1690 608;recibo 1708 500 1808 608;cel_lista 1950 325 2050 492;cel_chat 2067 325 2166 492;cel_troca 2184 325 2282 492;
alerta 2303 330 2385 402;lupa 2405 325 2492 408;etiqueta 2300 412 2388 492;vende_se 2405 420 2498 490 .5;coracao 2195 515 2272 582;velocimetro 2405 510 2498 592;placa_lance 1328 752 1425 866 .42;martelo 1450 755 1576 864 .42;martelo_bate 1590 755 1728 864 .42;vendido 1738 765 1872 852 .7;prancheta 1950 680 2062 838;certo 2085 685 2168 750;scanner 2302 676 2370 765;motor_ico 2395 682 2498 755;chave_boca 2298 778 2382 862;telefone 2403 780 2490 860;doc_lupa 2303 505 2382 595''')
poe('B', .37, '''ferrugem 90 285 495 440;batido 562 245 968 440;celeiro 90 515 495 678;carcaca 568 505 968 676;maquiado 1100 290 1555 440;alvorada 1100 290 1472 427;fervendo 1595 235 2015 440;inspecao 1348 505 1712 678;por_baixo 1845 505 2248 678;elevador 100 858 470 1098;cavalete 535 935 908 1096;motor_fora 98 1150 465 1356;primer 535 1210 908 1356;entrega 1022 860 1290 1022;van 1015 1038 1356 1204;tunado 1668 870 2025 1006;drift 2100 862 2482 1006;pista 1888 1062 2262 1204;arrancada 1655 1228 2032 1356;nitro 2095 1230 2510 1356''')
poe('C', .4, '''cone 78 980 145 1058;barreira 258 966 380 1062;pneus 415 966 600 1064;feno 634 966 758 1064;concreto 792 974 942 1050;oleo 80 1094 216 1160;agua 256 1094 396 1160;pedras 616 1090 760 1162;moeda 80 1190 130 1246;galao 794 1188 860 1260;portico 80 1268 260 1384 .7;faixa 296 1268 476 1384 .7;pare 514 1292 580 1382;setas 614 1300 752 1378;curva 780 1290 850 1382;fumaca1 1474 976 1526 1036;fumaca2 1550 970 1620 1042;fumaca3 1644 962 1732 1046;explosao 1498 1182 1622 1276;fogo 1356 1200 1468 1256;fogo_azul 1216 1200 1344 1256;trofeu 2246 1290 2336 1382 .5;medalha2 2352 1290 2414 1382 .5;medalha3 2432 1290 2492 1382 .5''')
poe('D', .25, '''p_motor4 75 315 242 470;p_v8 258 312 430 470;p_turbo 440 325 625 470;p_intercooler 636 310 814 470;p_filtro 820 345 948 470;p_coletor 955 330 1098 470;p_escape 1106 355 1248 464;p_nos 244 600 316 744;p_bateria 533 628 652 744;p_velas 682 628 798 740;p_ecu 832 638 978 738;p_roda 1330 303 1440 404 .32;p_slick 2024 300 2136 404 .32;p_careca 2394 300 2500 404 .32;p_amortecedor 1345 500 1436 592 .35;p_molas 1480 508 1580 592 .35;p_freio 1764 500 1860 592 .35;p_aerofolio 1332 690 1466 766;p_banco 1642 658 1748 788;p_gaiola 1870 674 2046 786;p_spray 2086 684 2240 764;p_massa 2276 684 2346 764''')
poe('D', .42, '''caixa 76 960 204 1104;macaco 234 960 390 1104;cavaletes 412 975 554 1104;girafa 738 936 892 1104;solda 905 975 1085 1104;compressor 1098 965 1240 1104;tambor 90 1186 184 1336;trocador 416 1158 552 1338;obd 596 1180 702 1338;dino 942 1162 1238 1360;natal 1358 958 1426 1128;semaforo 1484 960 1616 1120;bandeira 1650 968 1776 1086;pneus_muro 1802 996 1990 1086;radar 1344 1230 1438 1328;bomba 1824 1190 1936 1334''')
MODELOS = ['h1', 'h2', 'h3', 'h4', 'h5', 's1', 's2', 's3', 's4', 's5', 'c1', 'c2', 'c3', 'c4', 'c5']
LY = [247, 365, 482, 599, 716, 834, 919, 1037, 1154, 1271, 1388, 1505, 1590, 1707, 1825, 1942, 2059, 2176]
k = 1728 / 1659
for i, m in enumerate(MODELOS):
    j = i + i // 5; y0, y1 = LY[j] + 5, LY[j + 1] - 4
    for v, x0, x1, e in [('lado', 277, 529, .54), ('foto', 539, 757, .54), ('tras', 946, 1113, .66)]:
        R[f'{m}_{v}'] = ('K', *[round(a * k) for a in (x0, y0, x1, y1)], e)

ESCUROS = {'oleo', 'p_banco', 'p_aerofolio', 'p_gaiola', 'p_slick', 'p_careca', 'p_filtro', 'p_ecu', 'p_bateria', 'plateia', 'multidao', 'dino', 'natal', 'semaforo'}
def recorta(im, x0, y0, x1, y1, escala, carro=False, escuro=False):
    a = im[y0:y1, x0:x1].astype(float); h, w = a.shape[:2]
    borda = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)]); b = np.median(borda, 0)
    # Fundo e sombra: mesma cor do painel, mais clara ou mais escura. Só sai o que se liga à borda.
    kk = (a @ b) / (b @ b); resto = np.linalg.norm(a - kk[..., None] * b, axis=2)
    min_ = np.full(kk.shape, .82 if escuro else .5)
    if carro: min_[int(h * .5):] = .7      # embaixo o pneu tem quase a cor do painel
    fundo = (kk > min_) & (kk < 1.22) & (resto < 11)
    fundo = np.pad(fundo, 1, constant_values=True); lab, _ = ni.label(fundo); m = ~(lab == lab[0, 0])[1:-1, 1:-1]
    m = ni.binary_opening(m, iterations=1) | (m & (a.max(2) > 150))
    lab, n = ni.label(m, np.ones((3, 3)))
    if n:
        t = ni.sum(m, lab, range(1, n + 1)); keep = [i + 1 for i in range(n) if t[i] > max(40, t.max() * .004)]; m = np.isin(lab, keep)
    if carro:                              # fecha o vão entre a roda e a lataria
        yy, xx = np.mgrid[-8:9, -8:9]; f = ni.binary_closing(np.pad(m, 12), yy**2 + xx**2 <= 64)[12:-12, 12:-12]; f[:int(h * .5)] = False; m |= f
    ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; a, m = a[y0:y1, x0:x1], m[y0:y1, x0:x1].astype(float)
    W, H = max(1, round(a.shape[1] * escala)), max(1, round(a.shape[0] * escala))
    rs = lambda c: np.asarray(Image.fromarray(c.astype(np.float32)).resize((W, H), Image.BOX))
    al = rs(m); rgb = np.stack([rs(a[..., c] * m) / np.maximum(al, .01) for c in range(3)], 2)
    suave = ni.gaussian_filter(rgb, (.8, .8, 0)); rgb = np.clip(rgb + (rgb - suave) * .5, 0, 255)
    rgb = np.clip((rgb - 128) * 1.06 + 134, 0, 255)
    return rgb.astype(np.uint8), al > .5

if __name__ == '__main__':
    pasta, saida = sys.argv[1:3]; ims = {q: np.asarray(Image.open(f'{pasta}/{f}').convert('RGB')) for q, f in FOLHAS.items()}
    sp = {n: recorta(ims[f], *c, carro=f == 'K' or f == 'B', escuro=n in ESCUROS) for n, (f, *c) in R.items()}
    todos = np.concatenate([r[m] for r, m in sp.values()]); L = 1024
    ref = Image.fromarray(todos[:len(todos) // 256 * 256].reshape(-1, 256, 3)); pal = ref.quantize(188, Image.MEDIANCUT, kmeans=4, dither=0)
    # empacota em prateleiras
    x = y = alt = 1; pos = {}
    for n in sorted(sp, key=lambda n: -sp[n][1].shape[0]):
        h, w = sp[n][1].shape
        if x + w + 1 > L: x, y, alt = 1, y + alt + 1, 0
        pos[n] = (x, y, w, h); x += w + 1; alt = max(alt, h)
    out = np.zeros((y + alt + 1, L, 4), np.uint8)
    for n, (r, m) in sp.items():
        X, Y, w, h = pos[n]; q = np.asarray(Image.fromarray(r).quantize(palette=pal, dither=0).convert('RGB'))
        out[Y:Y + h, X:X + w, :3] = q * m[..., None]; out[Y:Y + h, X:X + w, 3] = m * 255
    im = Image.fromarray(out[..., :3]).quantize(palette=pal, dither=0); idx = np.asarray(im).copy(); idx[out[..., 3] == 0] = 255; im2 = Image.fromarray(idx, 'P'); im2.putpalette((im.getpalette() + [0] * 768)[:768]); im2.save(saida + '.png', transparency=255)
    json.dump({'frames': {n: {'frame': dict(zip('xywh', pos[n])), 'rotated': False, 'trimmed': False, 'spriteSourceSize': {'x': 0, 'y': 0, 'w': pos[n][2], 'h': pos[n][3]}, 'sourceSize': {'w': pos[n][2], 'h': pos[n][3]}, 'pivot': {'x': .5, 'y': 1}} for n in R},
               'meta': {'app': 'goiaba', 'image': saida.split('/')[-1] + '.png', 'format': 'RGBA8888', 'size': {'w': L, 'h': out.shape[0]}, 'scale': '1'}}, open(saida + '.json', 'w'))
    print(len(R), 'quadros', out.shape, len(np.unique(out[out[..., 3] > 0][:, :3], axis=0)), 'cores')
