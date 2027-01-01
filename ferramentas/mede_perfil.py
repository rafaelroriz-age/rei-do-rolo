#!/usr/bin/env python3
"""Mede o contorno de lado de cada carro da folha e grava rolo/perfis.js, a base dos modelos 3D das pistas (rolo/carros3d.js).
Uso: python3 ferramentas/mede_perfil.py   (na raiz do projeto; precisa de Pillow e numpy)
Tudo em pixels do desenho de lado: x cresce da traseira para a frente, y cresce para baixo."""
import json
import numpy as np
from PIL import Image

# modelo: [fim do vidro de trás, começo do teto, fim do teto, pé do para-brisa, linha da janela, começo da janela, colunas]
M = {
 'h1': [4, 21, 66, 81, 18, 14, [44]], 'c4': [27, 36, 72, 86, 17, 30, [49]], 'h3': [4, 17, 62, 80, 18, 15, [36]], 'h2': [6, 16, 64, 84, 16.5, 20, [42]],
 'c5': [14, 46, 69, 84, 15.5, 33, [47]], 's4': [40, 44, 60, 78, 12, 0, []], 'h4': [8, 19, 66, 82, 20, 18, [43]], 'c2': [22, 42, 71, 88, 15, 31, [49]],
 'c1': [22, 47, 75, 85, 15, 42, [51]], 'h5': [6, 14, 65, 88, 13.5, 22, [43]], 'c3': [17, 45, 70, 90, 13.5, 32, [48]], 's2': [14, 45, 69, 88, 14, 35, [45]],
 's1': [18, 48, 72, 95, 14, 45, [52]], 's5': [18, 48, 70, 92, 14.5, 46, []], 's3': [15, 45, 78, 108, 14, 52, []], 'k9': [4, 14, 55, 72, 15, 11, [31]],
 'x8': [5, 18, 62, 80, 14, 13, [42]], 'u8': [4, 14, 64, 80, 19, 12, [42]], 'p9': [4, 16, 57, 80, 14, 17, [44]], 'x9': [4, 16, 58, 77, 16, 11, [39]],
 'e9': [8, 40, 65, 88, 14, 24, [47]], 'k0': [5, 12, 62, 82, 14, 18, [40]], 'e8': [12, 40, 66, 84, 14, 19, [45]], 'x0': [6, 13, 60, 80, 14, 18, [41]],
 'pa': [3, 13, 62, 83, 16, 9, [33, 53]], 'p0': [6, 14, 63, 83, 15, 19, [41]], 'k1': [6, 18, 64, 82, 13, 16, [44]], 'j1': [18, 42, 65, 82, 12, 29, [45]],
 'j2': [14, 40, 63, 82, 12, 32, [46]], 'j3': [14, 38, 62, 80, 12.5, 38, []], 'j4': [16, 44, 66, 86, 13, 38, [49]], 'j5': [14, 33, 60, 82, 14.5, 27, [51]],
 'j6': [4, 16, 58, 79, 13, 18, [42]], 'n1': [5, 14, 60, 83, 11, 13, [32, 53]], 'n2': [5, 15, 62, 84, 15, 16, [33, 53]], 'n3': [14, 42, 62, 84, 13, 27, [51]],
 'n4': [8, 22, 56, 77, 14.5, 25, [47]], 'n5': [10, 44, 64, 84, 13, 30, [43]], 'n6': [5, 14, 64, 82, 13, 14, [32, 52]], 'r1': [5, 10, 68, 82, 14, 8, [33, 53]],
 'r2': [22, 42, 65, 75, 11, 35, [45]], 'r3': [4, 18, 58, 72, 13.5, 17, [43]], 'r4': [18, 39, 62, 76, 11, 42, []], 'r5': [8, 35, 56, 71, 11.5, 26, [36]],
 'r6': [25, 31, 68, 80, 14, 29, [50]], 'r7': [17, 48, 71, 82, 12, 39, [57]], 'r8': [12, 46, 65, 80, 12, 42, []], 'r9': [51, 53, 86, 98, 13.5, 55, [72]],
 'r10': [42, 44, 79, 90, 13, 46, [64]], 'r11': [9, 41, 58, 74, 11.5, 38, []], 'r12': [5, 46, 57, 80, 11.5, 23, [51]],
 't1': [9, 28, 60, 82, 15.5, 17, [39]], 't2': [18, 34, 68, 85, 15.5, 21, [38, 57]], 't3': [22, 33, 66, 80, 15, 29, [51]], 't4': [18, 33, 66, 82, 16, 20, [44]],
 't5': [12, 42, 64, 86, 12.5, 41, []], 't6': [20, 40, 64, 84, 13.5, 33, [49]], 't7': [3, 10, 50, 69, 15, 8, [31]], 't8': [26, 44, 68, 92, 12.5, 40, [68]],
 't9': [30, 48, 70, 92, 12, 48, []], 't10': [22, 44, 70, 92, 11, 40, []], 't11': [6, 20, 60, 84, 14, 22, [47]], 't12': [18, 34, 62, 82, 14.5, 22, [50]],
 'm1': [6, 18, 60, 82, 14, 20, [46]], 'm2': [6, 18, 62, 83, 14, 20, [45]], 'm3': [5, 14, 60, 82, 14, 14, [42]], 'm4': [4, 14, 60, 78, 14.5, 10, [42]],
 'm5': [4, 14, 58, 77, 14, 10, [36]], 'm6': [10, 28, 60, 82, 12, 20, [46]], 'm7': [5, 14, 68, 88, 12.5, 14, [31, 54]], 'm8': [6, 18, 58, 74, 17, 18, [39]],
 'm9': [28, 40, 60, 77, 11, 40, []], 'm10': [18, 36, 62, 81, 12, 36, []], 'm11': [3, 10, 56, 73, 12.5, 7, [33]], 'm12': [8, 22, 55, 79, 14, 22, [45]],
}
# onde o aerofólio ou a carga atrapalha a medida: altura do porta-malas [na traseira, no pé do vidro] e do teto
PORTA = {'c2': [14.5, 13.5], 's1': [15, 11.5], 's2': [13, 11], 's5': [14, 11], 's3': [13, 9], 'j1': [13, 11.5], 'j2': [13, 11], 'j3': [13, 11], 'j4': [10, 9.5], 'j5': [14, 12.5], 'r11': [13, 11], 'r4': [9, 7.5], 'h4': [24, 21], 't4': [14, 13], 't9': [13, 11], 't10': [11, 9], 't12': [14, 13], 'm8': [19, 17], 'm10': [12, 11], 'c5': [13.5, 12.5], 's4': [13.5, 12]}
TETO = {'u8': 5.5, 'h4': 3, 'pa': 2}

f = json.load(open('rolo/carros.json'))['frames']; img = np.array(Image.open('rolo/carros.png').convert('RGBA')); saida = []
for m, (tb, rr, rf, wb, by, ws, col) in M.items():
    q = f[m + '_lado']; q = q.get('frame', q); a = img[q['y']:q['y'] + q['h'], q['x']:q['x'] + q['w'], 3] > 0; h, w = a.shape
    def topo(x):
        for y in range(h - 9):
            if a[y, x] and a[y + 3, x] and a[y + 8, x]: return y
        return h
    t = np.array([topo(x) for x in range(w)], float)
    em = lambda x: float(np.median(t[max(0, int(x) - 2):int(x) + 3]))
    # o pé de cada vidro anda até onde a lataria encosta na linha da janela
    if m not in PORTA:
        while tb > 2 and em(tb) < by - (3 if tb > 8 else 1.5): tb -= 1
    while wb < w - 20 and em(wb) < by - 3: wb += 1
    tras = [[1, em(3)], [tb * .5, em(tb * .5)], [tb, em(tb)]] if tb > 8 else [[1, em(2)], [tb, em(tb)]]
    if m in PORTA: tras = [[1, PORTA[m][0]], [tb, PORTA[m][1]]]
    tras[0][1] = min(tras[0][1], by + 8)
    for i in range(1, len(tras)): tras[i][1] = min(tras[i][1], tras[i - 1][1])
    frente = [[wb + (w - wb) * k, em(wb + (w - wb) * k)] for k in (0, .25, .5, .75, .9)] + [[w - 1, em(w - 5)]]
    for i in range(1, len(frente)): frente[i][1] = min(max(frente[i][1], frente[i - 1][1]), frente[i - 1][1] + 4.5)  # bico fino não tem altura medida
    alto = [[(tb + rr) / 2, em((tb + rr) / 2)], [rr, em(rr)], [(rr + rf) / 2, em((rr + rf) / 2)], [rf, em(rf)], [(rf + wb) / 2, em((rf + wb) / 2)]]
    if m in TETO: 
        for p in alto: p[1] = max(p[1], TETO[m])
    r = lambda l: [[round(x, 1), round(y, 1)] for x, y in l]
    saida.append(f"  {m}: " + json.dumps(dict(t=[w, h], tras=r(tras), alto=r(alto), frente=r(frente), cinto=by, janela=ws, colunas=col), separators=(',', ':')).replace('"', '') + ',')
open('rolo/perfis.js', 'w').write("// Feito por ferramentas/mede_perfil.py a partir da folha. Não mexa à mão.\n// Pixels do desenho de lado, da traseira para a frente. t: tamanho; tras, alto e frente: linha de cima da carroceria.\nexport const PERFIS = {\n" + '\n'.join(saida) + "\n};\n")
print(len(saida), 'carros')
