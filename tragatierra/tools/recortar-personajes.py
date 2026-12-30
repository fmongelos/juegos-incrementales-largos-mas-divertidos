#!/usr/bin/env python3
"""Recorta los personajes de las ilustraciones: un atlas img/pj_<id>.webp por personaje y sus medidas en
src/arte/recortes-datos.js. Necesita Pillow y numpy.

    python3 tragatierra/tools/recortar-personajes.py                 # todos
    python3 tragatierra/tools/recortar-personajes.py bolo perla --hoja /tmp/hoja.png

Mordi sale de la portada (cabeza, ojos, boca, farolillos, cuentas) y del icono (patitas). Los otros siete salen de
las siluetas pintadas, coloreadas por zonas con rampas de claridad que respetan la línea y el sombreado.
Cuando lleguen las pinturas en color (C3, C4): poner su archivo en `fuente`, `rampas`: None y repasar los
polígonos (o usar --fuente id=archivo.jpg).
"""
import argparse, importlib.util, io, json, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
FUENTES = RAIZ.parent / "docs" / "tragatierra" / "referencias" / "gemini"
_e = importlib.util.spec_from_file_location("preparar", AQUI / "preparar-imagen.py")
prep = importlib.util.module_from_spec(_e)
_e.loader.exec_module(prep)

# ---------- utilidades ----------
def rgb_(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def suave(p, n=8):
    """Curva cerrada (Catmull-Rom) por los puntos."""
    sale = []
    for i in range(len(p)):
        a, b, c, d = (np.array(p[(i + k - 1) % len(p)], float) for k in range(4))
        for j in range(n):
            t = j / n
            sale.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return sale

def mascara(tam, poli=(), elipses=(), trazos=(), alisar=False, f=4):
    """Máscara antialias (0..1) de polígonos, elipses (cx,cy,rx,ry) y trazos ([puntos], ancho)."""
    m = Image.new("L", (tam[0] * f, tam[1] * f), 0)
    d = ImageDraw.Draw(m)
    for p in poli:
        d.polygon([(x * f, y * f) for x, y in (suave(p) if alisar else p)], fill=255)
    for cx, cy, rx, ry in elipses:
        d.ellipse([(cx - rx) * f, (cy - ry) * f, (cx + rx) * f, (cy + ry) * f], fill=255)
    for pts, an in trazos:
        d.line([(x * f, y * f) for x, y in pts], fill=255, width=int(an * f), joint="curve")
        for x, y in pts:
            d.ellipse([(x - an / 2) * f, (y - an / 2) * f, (x + an / 2) * f, (y + an / 2) * f], fill=255)
    return np.asarray(m.resize(tam, Image.LANCZOS), float) / 255

def crece(m, n):
    im = Image.fromarray((m > 0.5).astype(np.uint8) * 255)
    f = ImageFilter.MaxFilter(2 * abs(n) + 1) if n > 0 else ImageFilter.MinFilter(2 * abs(n) + 1)
    return np.asarray(im.filter(f), float) / 255

def contorno(rgb, m, color, ancho):
    """Línea ciruela por dentro del borde de la máscara."""
    linea = np.clip(m - crece(m, -ancho), 0, 1)
    linea = np.asarray(Image.fromarray((linea * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)), float) / 255
    return rgb * (1 - linea[..., None]) + rgb_(color) * linea[..., None]

def rellena(rgb, hueco, dentro, vueltas=2500):
    """Devuelve rgb con `hueco` rellenado desde lo que lo rodea dentro de `dentro` (difusión)."""
    sale = rgb.copy()
    conocido = dentro & ~hueco
    sale[hueco] = np.median(rgb[conocido], axis=0)
    peso = dentro.astype(float)
    def vecinos(a):
        s = np.zeros_like(a)
        s[1:] += a[:-1]; s[:-1] += a[1:]; s[:, 1:] += a[:, :-1]; s[:, :-1] += a[:, 1:]
        return s
    n = np.maximum(vecinos(peso), 1)
    for _ in range(vueltas):
        prom = vecinos(sale * peso[..., None]) / n[..., None]
        sale[hueco] = prom[hueco]
    return sale

def limpia(a, minimo=0.06):
    """Fuera las astillas y halos sueltos que deja el recorte: islas menores que una fracción de la mayor."""
    solido = a > 0.45
    etiqueta = np.zeros(a.shape, int)
    alto, ancho = a.shape
    areas = [0]
    for y0, x0 in zip(*np.nonzero(solido)):
        if etiqueta[y0, x0]:
            continue
        n = len(areas)
        etiqueta[y0, x0] = n
        pila, cuenta = [(y0, x0)], 0
        while pila:
            y, x = pila.pop()
            cuenta += 1
            for v, u in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= v < alto and 0 <= u < ancho and solido[v, u] and not etiqueta[v, u]:
                    etiqueta[v, u] = n
                    pila.append((v, u))
        areas.append(cuenta)
    if len(areas) < 2:
        return a
    buenas = np.array([False] + [c >= max(areas) * minimo for c in areas[1:]])
    cerca = crece(buenas[etiqueta].astype(float), 3) > 0.5  # conserva su borde suave
    return np.where(cerca & (a > 0.08), a, 0)

def borde_limpio(color, alfa, linea):
    """Canto firme: fuera la franja verdosa (1 px de la fuente), sin agujeritos y con la línea ciruela seguida."""
    solido = np.clip((alfa - 0.4) / 0.35, 0, 1)
    solido = crece(crece(solido, 3), -3) * np.maximum(solido, crece(solido, -2))  # cierra motas
    solido = limpia(solido, 0.004)
    m = crece(solido, -2)
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255
    canto = (crece(m, -8) < 0.5)[..., None]
    verde = np.minimum(color[..., 1], np.maximum(color[..., 0], color[..., 2]))
    color = np.where(canto, np.dstack([color[..., 0], verde, color[..., 2]]), color)
    return contorno(color, m, linea, 5), m

# el contorno de la llama, calcado de la pintura sobre una ampliación x8 (z = v/4 + (190, 30))
LLAMA = [(320, 146), (290, 175), (262, 215), (246, 260), (255, 295), (272, 330), (275, 365), (262, 395), (232, 422), (214, 430), (207, 392), (186, 420), (158, 465), (138, 510), (133, 570), (146, 632), (180, 675), (230, 708), (290, 728), (345, 722), (422, 694), (468, 657), (498, 612), (513, 560), (508, 510), (488, 468), (463, 438), (452, 484), (431, 499), (411, 485), (402, 442), (418, 420), (431, 390), (424, 348), (402, 313), (362, 282), (322, 258), (303, 232), (303, 188)]
GOTAS = [[(415, 92), (428, 130), (426, 195), (412, 214), (385, 180), (380, 140), (392, 108)], [(158, 290), (176, 312), (170, 355), (150, 385), (132, 375), (135, 338)], [(492, 345), (515, 368), (518, 405), (500, 412), (485, 385)]]
COLA = [(328, 510), (300, 528), (276, 575), (272, 625), (290, 672), (328, 732), (348, 782), (340, 850), (420, 920), (525, 920), (502, 820), (452, 720), (402, 662), (358, 592), (336, 540)]
def llama(tam, pol):
    """(máscara de la llama entera, máscara del fuego sin la punta de la cola)"""
    z = lambda pts: pol([(x / 4 + 190, y / 4 + 30) for x, y in pts])
    m = mascara(tam, [z(LLAMA)] + [z(g) for g in GOTAS])
    return m, m * (1 - mascara(tam, [z(COLA)]))

def pieza(rgb, alfa, m=None):
    a = alfa if m is None else alfa * m
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), "RGBA")

def recorta(img, origen):
    """(imagen ajustada a su contenido, esquina en coordenadas de la fuente)"""
    caja = img.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox()
    return img.crop(caja), (origen[0] + caja[0], origen[1] + caja[1])

# ---------- Mordi: píxeles de la portada ----------
def mordi(fuente):
    ox, oy = 140, 480
    im = Image.open(fuente).convert("RGB").crop((ox, oy, ox + 360, oy + 380))
    rgb = np.asarray(im, float)
    tam = im.size
    z = lambda pts: [(x / 4, y / 4) for x, y in pts]  # medidas tomadas sobre una ampliación x4
    zr = lambda v: tuple(c / 4 for c in v)
    LINEA = "#3a0c2c"
    cabeza = z([(428, 1055), (425, 960), (440, 830), (480, 725), (560, 628), (660, 562), (790, 522), (910, 514), (1050, 535), (1170, 598), (1262, 700), (1328, 815), (1360, 940), (1352, 1060), (1300, 1165), (1205, 1270), (1085, 1350), (950, 1398), (820, 1408), (690, 1378), (580, 1305), (495, 1210), (445, 1130)])
    ojos = [zr((521, 878, 122, 130)), zr((931, 766, 148, 150))]
    pupilas = [zr((552, 895, 68, 78)), zr((898, 796, 76, 84))]
    boca = z([(508, 1090), (535, 1058), (640, 1050), (760, 1032), (880, 975), (990, 918), (1075, 898), (1135, 928), (1160, 1005), (1152, 1095), (1112, 1185), (1035, 1258), (935, 1312), (825, 1336), (725, 1330), (645, 1293), (570, 1212), (518, 1140)])
    antenas = [([(290, 535), (292, 495), (330, 462), (395, 458), (460, 492), (520, 560), (575, 640)], 13), ([(752, 270), (808, 290), (850, 345), (874, 425), (884, 505), (880, 575)], 13)]
    antenas = [(z(p), a) for p, a in antenas]
    orbes = [zr((214, 589, 84, 84)), zr((662, 272, 98, 98))]

    mc = mascara(tam, [cabeza], alisar=True)
    dentro = mc > 0.5
    hueco = mascara(tam, elipses=[(x, y, a + 4, b + 4) for x, y, a, b in ojos]) > 0.3
    hueco |= crece(mascara(tam, [boca]), 5) > 0.5
    hueco |= mascara(tam, trazos=[(a[0][-3:], a[1] + 4) for a in antenas]) > 0.3
    hueco |= dentro & (crece(mc, -7) < 0.5)
    lisa = rellena(rgb, hueco & dentro, dentro)
    lisa = contorno(lisa, mc, LINEA, 5)
    partes = {"cabeza": recorta(pieza(lisa, mc), (ox, oy))}
    partes["boca"] = recorta(pieza(rgb, mascara(tam, [boca]) * 0 + np.clip(mascara(tam, [boca]) + 0, 0, 1)), (ox, oy))
    for n, (o, p) in enumerate(zip(ojos, pupilas)):
        x, y, a, b = o
        mo = mascara(tam, elipses=[(x, y, a + 2.5, b + 2.5)])
        # el blanco del ojo con la pupila borrada
        sinp = rellena(rgb, mascara(tam, elipses=[(p[0], p[1], p[2] + 3, p[3] + 3)]) > 0.3, mascara(tam, elipses=[(x, y, a - 5, b - 5)]) > 0.5, 900)
        partes[f"ojo{n}"] = recorta(pieza(sinp, mo), (ox, oy))
        partes[f"pupila{n}"] = recorta(pieza(rgb, mascara(tam, elipses=[(p[0], p[1], p[2] + 0.5, p[3] + 0.5)])), (ox, oy))
    for n, (a, o) in enumerate(zip(antenas, orbes)):
        ms = mascara(tam, trazos=[a]) * (1 - mc * (mascara(tam, elipses=[(o[0], o[1], 1, 1)]) * 0 + 1) * 0)
        partes[f"tallo{n}"] = recorta(pieza(rgb, ms), (ox, oy))
        partes[f"orbe{n}"] = recorta(pieza(rgb, mascara(tam, elipses=[(o[0], o[1], o[2] - 1, o[3] - 1)])), (ox, oy))
    # punto de luz de los anillos y cuenta dorada de la cola
    punto = mascara(tam, elipses=[zr((1100, 492, 34, 26))])
    partes["punto"] = recorta(pieza(rgb, punto), (ox, oy))
    full = Image.open(fuente).convert("RGB")
    c = np.asarray(full.crop((368, 444, 394, 470)), float)
    partes["cuenta"] = (pieza(contorno(c, mascara((26, 26), elipses=[(13, 13, 11.5, 11.5)]), "#7a3a10", 2), mascara((26, 26), elipses=[(13, 13, 11.5, 11.5)])), (368, 444))
    # patita, del icono (a la escala de la portada)
    ico = Image.open(FUENTES / "2-icono.jpg").convert("RGB").crop((100, 715, 180, 820))
    pie = [(16, 28), (52, 24), (60, 55), (52, 86), (34, 95), (18, 82), (12, 55)]
    mp = mascara(ico.size, [pie], alisar=True)
    patita = pieza(contorno(np.asarray(ico, float), mp, LINEA, 4), mp)
    patita, _ = recorta(patita, (0, 0))
    partes["pie"] = (patita.resize((patita.width // 2, patita.height // 2), Image.LANCZOS), (0, 0))
    centro = (ox + 894 / 4, oy + 962 / 4)  # centro de la cabeza
    datos = {
        "r": (1360 - 425) / 8,  # radio de la cabeza en píxeles de la fuente
        "ojos": [[round(x + ox - centro[0], 1), round(y + oy - centro[1], 1), round(a, 1), round(b, 1)] for x, y, a, b in ojos],
        "pupilas": [[round(x - o[0], 1), round(y - o[1], 1)] for (x, y, _, _), o in zip(pupilas, ojos)],
        "boca": [round(832 / 4 + ox - centro[0], 1), round(1040 / 4 + oy - centro[1], 1)],  # labio de arriba: de aquí cuelga
        "orbes": [[round(x + ox - centro[0], 1), round(y + oy - centro[1], 1), round(a, 1)] for x, y, a, _ in orbes],
        "linea": LINEA,
    }
    return partes, centro, datos, 1.0

# ---------- los siete de las siluetas ----------
# Medidas sobre una ampliación x2: fuente = z/2 + origen. `zonas`: (rampa, polígono) en orden, la última manda.
# `intacto`: elipses (ojos, faroles) que conservan su color. `partes`: polígonos que se mueven aparte.
SIL = "6-siluetas.jpg"
CONFIG = {
    "bolo": dict(o=(0, 270), caja=[20, 20, 330, 410], centro=(160, 235), alto=118, mira=-1,
        rampas={"cuerpo": ("#0b2350", "#2586cc", "#8fdcff"), "cuerno": ("#3c2108", "#e8a93f", "#fff0b8"), "panza": ("#0d2c5c", "#3f9fd8", "#b9ecff"), "patas": ("#0a1c3c", "#1f6aa8", "#63bdf0")},
        zonas=[("cuerpo", [(0, 0), (340, 0), (340, 420), (0, 420)]), ("panza", [(112, 270), (165, 262), (235, 262), (262, 330), (215, 355), (140, 345), (112, 310)]),
               ("cuerno", [(58, 60), (90, 34), (108, 70), (121, 84), (136, 70), (150, 34), (168, 62), (190, 66), (172, 98), (143, 114), (137, 135), (141, 155), (150, 170), (152, 186), (136, 197), (122, 190), (110, 176), (102, 150), (100, 120), (86, 100), (62, 80)])],
        intacto=[(105, 213, 12, 17), (196, 215, 17, 20)], boca=(137, 262, 15), ojos=[(105, 213, 13, 18), (196, 215, 18, 21)], partes={}),
    "hilda": dict(o=(0, 270), caja=[345, 110, 695, 400], centro=(520, 250), alto=100, mira=0,
        rampas={"cuerpo": ("#21093f", "#8a56d0", "#d2b4ff"), "casco": ("#4a1c06", "#e8962c", "#ffe08a"), "lampara": ("#6a3a04", "#ffd23a", "#fffbe0")},
        zonas=[("cuerpo", [(340, 100), (700, 100), (700, 400), (340, 400)]), ("casco", [(437, 222), (450, 205), (455, 170), (478, 143), (515, 130), (555, 140), (585, 170), (590, 205), (605, 215), (598, 232), (520, 222), (445, 236)]),
               ("lampara", [(486, 185), (504, 176), (522, 187), (522, 208), (504, 218), (486, 206)])],
        intacto=[(477, 260, 14, 17), (546, 261, 15, 17)], boca=(512, 300, 17), ojos=[(477, 260, 15, 18), (546, 261, 16, 18)], partes={}),
    "zumbo": dict(o=(0, 270), caja=[705, 70, 990, 380], centro=(815, 230), alto=108, mira=-1,
        rampas={"cabeza": ("#2c1206", "#eaa81e", "#ffe27a"), "rayas": None, "ala": ("#33507a", "#bfe6f8", "#ffffff"), "patas": ("#1c0a04", "#5a2c14", "#a86a30")},
        zonas=[("rayas", [(700, 60), (995, 60), (995, 390), (700, 390)]), ("cabeza", [(725, 190), (745, 150), (790, 135), (845, 145), (870, 180), (868, 225), (840, 255), (790, 260), (745, 245), (728, 220)]),
               ("ala", [(835, 150), (838, 100), (862, 75), (892, 85), (890, 135), (915, 100), (955, 92), (988, 105), (975, 145), (945, 185), (905, 205), (880, 205), (868, 160)])],
        intacto=[(748, 200, 15, 21), (822, 198, 19, 24)], boca=(778, 238, 13), ojos=[(748, 200, 16, 22), (822, 198, 20, 25)],
        partes={"ala": [(838, 150), (836, 95), (860, 72), (894, 82), (892, 130), (920, 96), (960, 90), (992, 104), (978, 150), (945, 190), (905, 208), (878, 205), (868, 170), (852, 158)]}, queda=("ala",)),
    "perla": dict(o=(0, 270), caja=[1005, 90, 1330, 400], centro=(1140, 215), alto=108, mira=0,
        rampas={"cuerpo": ("#12374e", "#86d9cc", "#effffb"), "branquias": ("#6a1430", "#f7748c", "#ffd0d6"), "panza": ("#16445a", "#a9e9dc", "#ffffff")},
        zonas=[("cuerpo", [(1000, 80), (1335, 80), (1335, 405), (1000, 405)]),
               ("branquias", [(1018, 148), (1058, 104), (1078, 96), (1104, 158), (1092, 168), (1082, 188), (1076, 215), (1078, 245), (1086, 262), (1050, 260), (1020, 240), (1026, 215), (1022, 180)]),
               ("branquias", suave([(1072, 222), (1084, 217), (1096, 222), (1096, 232), (1084, 236), (1072, 232)])),
               ("branquias", suave([(1208, 226), (1220, 221), (1234, 226), (1234, 236), (1220, 240), (1208, 236)])),
               ("branquias", [(1226, 158), (1262, 102), (1290, 108), (1284, 158), (1318, 168), (1304, 212), (1314, 250), (1280, 264), (1240, 262), (1246, 245), (1251, 215), (1246, 180)])],
        intacto=[(1108, 205, 10, 12), (1204, 208, 10, 12)], boca=(1152, 233, 17), ojos=[(1108, 205, 11, 13), (1204, 208, 11, 13)],
        partes={}),
    "brasa": dict(o=(670, 270), caja=[10, 20, 330, 385], centro=(125, 245), alto=116, mira=-1,
        rampas={"cuerpo": ("#3d0810", "#ea5f1e", "#ffc23a")},
        zonas=[("cuerpo", [(0, 0), (340, 0), (340, 390), (0, 390)])],
        intacto=[(48, 237, 11, 17), (138, 242, 20, 22)], llama=True,
        boca=(72, 278, 18), ojos=[(48, 237, 13, 20), (138, 242, 22, 25)],
        partes={}),
    "tictac": dict(o=(670, 270), caja=[370, 35, 635, 400], centro=(500, 190), alto=124, mira=0,
        rampas={"cuerpo": ("#3b1e06", "#d0942c", "#ffe49a"), "metal": ("#232038", "#8f96bd", "#e8ecff")},
        zonas=[("cuerpo", [(370, 30), (640, 30), (640, 405), (370, 405)]),
               ("metal", [(372, 250), (432, 250), (432, 345), (372, 345)]), ("metal", [(566, 250), (632, 250), (632, 345), (566, 345)]),
               ("metal", [(428, 335), (575, 335), (575, 395), (428, 395)])],
        intacto=[(443, 173, 18, 19), (517, 173, 18, 19)], boca=(481, 214, 13), ojos=[(443, 173, 19, 20), (517, 173, 19, 20)],
        partes={"llave": [(440, 35), (565, 35), (565, 92), (520, 100), (520, 118), (488, 118), (488, 100), (440, 92)]}),
    "nox": dict(o=(670, 270), caja=[660, 70, 1000, 385], centro=(825, 215), alto=108, mira=0,
        rampas={"ala": None, "cuerpo": ("#170c3e", "#6a55cc", "#b9a8ff"), "cuello": ("#1d1150", "#a795ee", "#f4efff")},
        zonas=[("ala", [(660, 60), (1000, 60), (1000, 390), (660, 390)]),
               ("cuerpo", [(770, 180), (790, 160), (850, 158), (875, 195), (890, 260), (875, 330), (855, 370), (790, 372), (762, 300), (758, 230)]),
               ("cuello", [(755, 222), (790, 215), (825, 232), (860, 215), (892, 228), (880, 265), (850, 295), (825, 320), (795, 292), (765, 265)]),
               ("cuello", [(748, 82), (770, 90), (800, 130), (815, 168), (798, 165), (765, 135)]), ("cuello", [(885, 80), (866, 95), (848, 130), (832, 168), (850, 166), (878, 130)])],
        intacto=[(778, 200, 12, 16), (838, 202, 14, 18)], boca=(806, 226, 11), ojos=[(778, 200, 13, 17), (838, 202, 15, 19)],
        partes={"alaI": [(655, 104), (700, 92), (748, 135), (762, 165), (750, 195), (752, 250), (762, 300), (752, 330), (715, 388), (690, 340), (700, 270), (655, 188)],
                "alaD": [(1000, 98), (955, 92), (892, 138), (872, 170), (882, 200), (880, 250), (872, 300), (898, 332), (945, 388), (968, 340), (955, 270), (1000, 188)]}),
}

def colorea(rgb, m, rampa):
    """Claridad → rampa (línea, base, luz), respetando la línea oscura de la pintura."""
    L = rgb @ np.array([0.3, 0.59, 0.11])
    base = L[(m > 0.5) & (L > 34)]
    if base.size < 20:
        return rgb
    p5, p50, p95 = np.percentile(base, [6, 52, 95])
    linea, medio, claro = (rgb_(c) for c in rampa)
    sombra = linea * 0.45 + medio * 0.55
    xs = [0, 24, max(p5, 30), max(p50, p5 + 4), max(p95, p50 + 8), 255]
    ys = [linea * 0.45, linea, sombra, medio, claro, claro * 0.4 + 255 * 0.6]
    return np.dstack([np.interp(L, xs, [c[i] for c in ys]) for i in range(3)])

def rayas(rgb):
    """Zumbo: el pelo claro pasa a amarillo y el oscuro a castaño, según la claridad de la pintura."""
    L = rgb @ np.array([0.3, 0.59, 0.11])
    pts = [(0, "#120602"), (26, "#2a1006"), (48, "#4a230e"), (70, "#7a3c10"), (88, "#e79a1e"), (120, "#ffc832"), (160, "#ffe27a"), (255, "#fff8d0")]
    return np.dstack([np.interp(L, [p[0] for p in pts], [rgb_(p[1])[i] for p in pts]) for i in range(3)])

def alas_luna(rgb):
    """Nox: fondo del ala violeta; lunas y estrellas (más claras) en crema."""
    L = rgb @ np.array([0.3, 0.59, 0.11])
    pts = [(0, "#0c0624"), (26, "#170c3e"), (46, "#4a37a8"), (66, "#7462dc"), (82, "#8f7ce8"), (100, "#ffe08a"), (150, "#fff3b8"), (255, "#ffffff")]
    return np.dstack([np.interp(L, [p[0] for p in pts], [rgb_(p[1])[i] for p in pts]) for i in range(3)])

ESPECIAL = {("zumbo", "rayas"): rayas, ("nox", "ala"): alas_luna}

def figura(ident, cfg, fuente, todo):
    ox, oy = cfg["o"]
    z = lambda pts: [(x / 2, y / 2) for x, y in pts]
    x0, y0, x1, y1 = (v // 2 for v in cfg["caja"])
    caja = (ox + x0, oy + y0, ox + x1, oy + y1)
    im = todo.crop(caja)
    ARR = np.asarray(im, float)
    rgb, alfa = ARR[..., :3], ARR[..., 3] / 255
    esc = 3  # se amplía antes de colorear: la línea queda limpia
    grande = lambda a: np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((im.width * esc, im.height * esc), Image.LANCZOS), float)
    rgb = grande(rgb)
    rgb = np.asarray(Image.fromarray(rgb.astype(np.uint8)).filter(ImageFilter.UnsharpMask(2, 60, 2)), float)
    alfa = grande(alfa * 255) / 255
    tam = (im.width * esc, im.height * esc)
    loc = lambda x, y: ((x / 2 - x0) * esc, (y / 2 - y0) * esc)
    pol = lambda pts: [loc(x, y) for x, y in pts]
    elip = lambda e: (*loc(e[0], e[1]), e[2] / 2 * esc, e[3] / 2 * esc)
    color = rgb.copy()
    if cfg.get("rampas"):
        zona = np.full(alfa.shape, -1)
        nombres = []
        for n, (nom, pts) in enumerate(cfg["zonas"]):
            zona[mascara(tam, [pol(pts)]) > 0.5] = n
            nombres.append(nom)
        base = color.copy()
        pintado = {}
        for n, nom in enumerate(nombres):
            m = ((zona == n) & (alfa > 0.5)).astype(float)
            if not m.any():
                continue
            pintado[n] = ESPECIAL[(ident, nom)](rgb) if (ident, nom) in ESPECIAL else colorea(rgb, m, cfg["rampas"][nom])
        for n in sorted(pintado):  # cada zona se funde con un borde difuminado
            zm = Image.fromarray(((zona == n) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3 if n else 0))
            w = (np.asarray(zm, float) / 255)[..., None]
            color = color * (1 - w) + pintado[n] * w
    keep = mascara(tam, elipses=[elip(e) for e in cfg.get("intacto", [])])
    fuego = llama(tam, pol) if cfg.get("llama") else None
    if fuego:  # la llama es la de la pintura
        keep = np.maximum(keep, fuego[1])
    color = color * (1 - keep[..., None]) + rgb * keep[..., None]
    if fuego:
        alfa = alfa * (1 - crece(fuego[1], 9) * (1 - fuego[0]))  # fuera el resplandor teñido del verde
        alfa = np.maximum(alfa, fuego[0])
        fuego = (contorno(color, fuego[1], "#a8400c", 4), fuego[0])
        alfa = alfa * (1 - fuego[1])
    color, alfa = borde_limpio(color, alfa, cfg["rampas"]["cuerpo" if "cuerpo" in cfg["rampas"] else "cabeza"][0] if cfg.get("rampas") else "#24102e")
    partes, resto = {}, alfa.copy()
    for nom, pts in cfg["partes"].items():
        m = mascara(tam, [pol(pts)])
        partes[nom] = recorta(pieza(color, limpia(alfa * m)), (0, 0))
        if nom not in cfg.get("queda", ()):
            resto = resto * (1 - (crece(m, -3) > 0.5))  # queda una pestaña bajo la pieza para que no se abra hueco
    if fuego:
        partes["llama"] = recorta(pieza(*fuego), (0, 0))
    partes["cuerpo"] = recorta(pieza(color, limpia(resto)), (0, 0))
    # medidas en píxeles del atlas, relativas al centro
    cx, cy = loc(*cfg["centro"])
    datos = {
        "r": 0, "alto": cfg["alto"], "mira": cfg["mira"],
        "boca": [round(loc(*cfg["boca"][:2])[0] - cx, 1), round(loc(*cfg["boca"][:2])[1] - cy, 1), cfg["boca"][2] / 2 * esc],
        "ojos": [], "linea": cfg["rampas"].get("cuerpo", cfg["rampas"].get("cabeza", ("#24102e",)))[0],
    }
    for x, y, a, b in cfg["ojos"]:
        px, py = loc(x, y)
        ra, rb = a / 2 * esc, b / 2 * esc
        # color del párpado: el de la piel que rodea al ojo
        anillo = (mascara(tam, elipses=[(px, py, ra * 1.55, rb * 1.55)]) > 0.5) & ~(mascara(tam, elipses=[(px, py, ra * 1.2, rb * 1.2)]) > 0.5) & (alfa > 0.9)
        L = color @ np.array([0.3, 0.59, 0.11])
        anillo &= L > 50
        piel = np.median(color[anillo], axis=0) if anillo.any() else rgb_(datos["linea"])
        datos["ojos"].append([round(px - cx, 1), round(py - cy, 1), round(ra, 1), round(rb, 1), "#%02x%02x%02x" % tuple(int(v) for v in piel)])
    llenas = partes["cuerpo"][0]
    ys = [p[1][1] for p in partes.values()] + [p[1][1] + p[0].height for p in partes.values()]
    xs = [p[1][0] for p in partes.values()] + [p[1][0] + p[0].width for p in partes.values()]
    datos["caja"] = [round(min(xs) - cx, 1), round(min(ys) - cy, 1), round(max(xs) - min(xs), 1), round(max(ys) - min(ys), 1)]
    return partes, (cx, cy), datos, (max(ys) - min(ys)) / cfg["alto"]

# ---------- atlas ----------
def empaqueta(partes, centro):
    orden = sorted(partes, key=lambda n: -partes[n][0].height)
    ancho_max = max(512, max(p[0].width for p in partes.values()) + 4)
    x = y = fila = ancho = 0
    sitios = {}
    for n in orden:
        w, h = partes[n][0].size
        if x + w > ancho_max:
            x, y, fila = 0, y + fila + 2, 0
        sitios[n] = (x, y)
        x += w + 2
        fila, ancho = max(fila, h), max(ancho, x)
    atlas = Image.new("RGBA", (ancho, y + fila), (0, 0, 0, 0))
    meta = {}
    for n in orden:
        img, (ex, ey) = partes[n]
        atlas.paste(img, sitios[n])
        meta[n] = [*sitios[n], img.width, img.height, round(ex - centro[0], 1), round(ey - centro[1], 1)]
    return atlas, meta

def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("ids", nargs="*")
    a.add_argument("--fuente", action="append", default=[], help="id=archivo (pinturas en color)")
    a.add_argument("--hoja", type=Path)
    o = a.parse_args(argv)
    ids = o.ids or ["mordi", *CONFIG]
    propias = dict(f.split("=", 1) for f in o.fuente)
    datos_ruta = RAIZ / "src" / "arte" / "recortes-datos.js"
    datos = json.loads(datos_ruta.read_text().split("= ", 1)[1].rstrip(";\n")) if datos_ruta.exists() else {}
    lista_ruta = RAIZ / "img" / "lista.json"
    lista = json.loads(lista_ruta.read_text())
    sil = None
    atlases = []
    for i in ids:
        if i == "mordi":
            partes, centro, d, _ = mordi(Path(propias.get(i, FUENTES / "1-portada.jpg")))
            d["escala"] = round(35 / d["r"], 4)  # unidades del títere por píxel
        else:
            cfg = dict(CONFIG[i])
            if i in propias:
                cfg["rampas"], cfg["zonas"] = None, []
                todo = prep.recorta_fondo(Image.open(propias[i]).convert("RGB"), None, False)[0]
            else:
                if sil is None:
                    sil = prep.recorta_fondo(Image.open(FUENTES / SIL).convert("RGB"), None, False)[0]
                todo = sil
            partes, centro, d, px_por_unidad = figura(i, cfg, None, todo)
            d["escala"] = round(1 / px_por_unidad, 4)
        atlas, d["partes"] = empaqueta(partes, centro)
        buf = io.BytesIO()
        atlas.save(buf, "WEBP", quality=84, method=6, alpha_quality=85)
        (RAIZ / "img" / f"pj_{i}.webp").write_bytes(buf.getvalue())
        lista[f"pj_{i}"] = f"pj_{i}.webp"
        datos[i] = d
        atlases.append(atlas)
        print(f"pj_{i}: {atlas.width}x{atlas.height} {len(buf.getvalue()) / 1024:.1f} KB")
    lista_ruta.write_text(json.dumps(lista, indent=1, sort_keys=True) + "\n")
    datos_ruta.write_text("// Generado por tools/recortar-personajes.py: no editar a mano.\nexport const RECORTES = " + json.dumps(datos, separators=(",", ":")) + ";\n")
    if o.hoja:
        W = max(x.width for x in atlases)
        hoja = Image.new("RGB", (W, sum(x.height + 10 for x in atlases)), (62, 150, 52))
        y = 0
        for x in atlases:
            hoja.paste(x, (0, y), x)
            y += x.height + 10
        hoja.save(o.hoja)

if __name__ == "__main__":
    main()
