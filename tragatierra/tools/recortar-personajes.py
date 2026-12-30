#!/usr/bin/env python3
"""Recorta los personajes de las ilustraciones: un atlas img/pj_<id>.webp por personaje y sus medidas en
src/arte/recortes-datos.js. Necesita Pillow y numpy.

    python3 tragatierra/tools/recortar-personajes.py                 # todos
    python3 tragatierra/tools/recortar-personajes.py bolo perla --hoja /tmp/hoja.png

Mordi sale de la portada (cabeza, ojos, boca, farolillos, cuentas). Los otros siete, de las láminas en color C3 y
C4: si llega una lámina nueva, --fuente id=archivo y repasar CONFIG (polígonos, ojos y boca).
"""
import argparse, importlib.util, io, json, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.dont_write_bytecode = True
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

# ---------- los siete de las láminas en color (C3, C4) ----------
# Medidas en píxeles de cada figura recortada de su lámina. `partes`: (tipo de movimiento, pivote, polígono, detrás).
# Tipos: pata, brazo, cola, llama, llave, ala (se pliega hacia el centro), eco (queda en el cuerpo y una copia aletea).
# `huecos`: puntos dentro de fondo blanco encerrado. `ojos`: (x,y,rx,ry). `boca`: (x,y,medio ancho).
CONFIG = {
    "bolo": dict(lamina="c3", n=1, alto=124, mira=1, centro=(122, 205), linea="#1a1440",
        ojos=[(105, 127, 18, 20), (198, 131, 8, 15)], boca=(150, 166, 28), huecos=[(198, 262)], partes={}),
    "hilda": dict(lamina="c3", n=2, alto=106, mira=0, centro=(170, 150), linea="#2a0f36",
        ojos=[(148, 89, 12, 13), (184, 89, 12, 13)], boca=(166, 110, 22), huecos=[],
        partes={"pa1": ("pata", (116, 125), [(20, 40), (40, 40), (74, 90), (80, 0), (100, 0), (104, 70), (118, 112), (112, 140), (100, 145), (20, 75)], True),
                "pa2": ("pata", (224, 125), [(320, 40), (300, 40), (266, 90), (260, 0), (234, 0), (234, 70), (220, 112), (226, 140), (240, 145), (320, 75)], True),
                "pa3": ("pata", (112, 185), [(0, 205), (40, 180), (66, 150), (112, 160), (122, 190), (138, 198), (118, 222), (90, 235), (86, 314), (50, 314), (20, 290), (0, 225)], True),
                "pa4": ("pata", (228, 185), [(339, 205), (299, 180), (273, 150), (227, 160), (217, 190), (201, 198), (221, 222), (249, 235), (253, 314), (289, 314), (319, 290), (339, 225)], True)}),
    "zumbo": dict(lamina="c3", n=3, alto=112, mira=-1, centro=(112, 165), linea="#2a1408",
        ojos=[(58, 114, 13, 18), (122, 112, 17, 21)], boca=(88, 143, 19), huecos=[],
        partes={"ala": ("eco", (180, 160), [(180, 125), (200, 90), (245, 58), (270, 62), (278, 85), (255, 125), (232, 142), (262, 155), (270, 172), (240, 185), (205, 182), (185, 160), (205, 135)], True)}),
    "perla": dict(lamina="c4", n=0, alto=108, mira=0, centro=(118, 140), linea="#14303c",
        ojos=[(77, 90, 13, 14), (159, 90, 13, 14)], boca=(117, 116, 28), huecos=[],
        partes={"cola": ("cola", (182, 238), [(174, 226), (188, 210), (206, 204), (236, 183), (262, 170), (301, 176), (298, 196), (266, 212), (240, 245), (205, 260), (180, 256)], True)}),
    "brasa": dict(lamina="c4", n=1, alto=112, mira=1, centro=(190, 165), linea="#4a0c06",
        ojos=[(203, 104, 18, 21), (277, 103, 8, 19)], boca=(236, 147, 31), huecos=[],
        partes={"llama": ("llama", (43, 122), [(0, 0), (90, 0), (90, 85), (84, 112), (62, 128), (50, 134), (32, 132), (8, 118), (0, 100)], False)}),
    "tictac": dict(lamina="c4", n=2, alto=116, mira=0, centro=(137, 145), linea="#1c1426",
        ojos=[(119, 111, 28, 29)], boca=(119, 168, 20), huecos=[(118, 22), (169, 22)],
        partes={"llave": ("llave", (141, 55), [(96, 0), (195, 0), (195, 36), (176, 45), (152, 40), (152, 56), (132, 56), (132, 40), (112, 45), (96, 36)], True),
                "brazoI": ("brazo", (68, 154), [(0, 96), (44, 96), (46, 128), (44, 140), (58, 158), (70, 146), (72, 166), (58, 178), (34, 176), (0, 140)], True),
                "brazoD": ("brazo", (205, 158), [(228, 104), (273, 104), (273, 142), (256, 160), (240, 178), (222, 180), (204, 170), (204, 150), (222, 156), (236, 144), (232, 134)], True)}),
    "nox": dict(lamina="c4", n=3, alto=108, mira=0, centro=(137, 150), linea="#24103c",
        ojos=[(100, 118, 14, 18), (157, 118, 17, 20)], boca=(124, 146, 16), huecos=[],
        cuerpo=[(82, 0), (102, 0), (108, 40), (120, 76), (146, 78), (162, 40), (182, 0), (195, 0), (194, 34), (168, 70), (158, 86), (180, 98), (190, 125), (193, 146), (183, 160), (192, 178), (187, 194), (200, 198), (203, 216), (192, 232), (178, 230), (180, 255), (196, 283), (178, 283), (163, 260), (148, 258), (120, 260), (108, 283), (92, 282), (104, 250), (108, 232), (92, 230), (78, 198), (90, 182), (86, 166), (88, 152), (78, 134), (82, 108), (94, 92), (118, 80), (96, 56), (84, 30)],
        fuera=[[(70, -5), (108, -5), (125, 80), (108, 86)], [(195, -5), (160, -5), (140, 80), (160, 86)]],  # antenas: ni ala ni resto
        partes={"alaI": ("ala", (137, 160), [(0, 0), (137, 0), (137, 283), (0, 283)], True), "alaD": ("ala", (137, 160), [(137, 0), (305, 0), (305, 283), (137, 283)], True)}),
}
# ---------- piezas para el esqueleto (esqueleto.js): nombre -> (pivote, polígono), en px de la figura de la lámina ----------
RIG = {
    "bolo": {"cabeza": ((95, 150), [(96, 100), (86, 68), (98, 48), (114, 43), (110, 60), (102, 74), (108, 92), (138, 86), (146, 62), (168, 52), (175, 61), (157, 72), (154, 86), (175, 94), (183, 80), (184, 46), (168, 33), (141, 31), (141, 18), (159, 19), (161, 0), (172, 0), (183, 22), (196, 31), (210, 21), (212, 0), (223, 0), (224, 17), (235, 21), (233, 31), (217, 35), (205, 52), (203, 92), (198, 110), (209, 120), (213, 142), (206, 166), (190, 186), (160, 198), (128, 197), (98, 188), (77, 170), (66, 145), (69, 116), (82, 99)])},
    "hilda": {"cabeza": ((166, 118), [(112, 96), (117, 72), (128, 56), (146, 46), (166, 51), (184, 46), (200, 56), (214, 72), (220, 96), (217, 124), (206, 140), (200, 152), (186, 154), (172, 140), (162, 140), (148, 154), (134, 152), (128, 140), (115, 122)]),
              "torax": ((166, 168), [(128, 142), (204, 142), (214, 168), (204, 194), (168, 201), (130, 195), (119, 170)]),
              "abdomen": ((168, 232), [(122, 206), (142, 197), (168, 201), (194, 197), (214, 206), (225, 226), (217, 251), (195, 267), (168, 271), (141, 266), (121, 251), (112, 228)])},
    "zumbo": {"cabeza": ((112, 150), [(20, 30), (27, 22), (38, 27), (52, 33), (70, 50), (78, 60), (96, 46), (112, 40), (104, 16), (98, 8), (106, 1), (118, 6), (124, 24), (128, 50), (152, 66), (170, 90), (175, 130), (188, 145), (184, 172), (160, 190), (132, 206), (102, 212), (74, 198), (58, 178), (40, 152), (31, 122), (37, 92), (55, 68), (66, 63), (52, 45), (36, 38), (22, 40)])},
    "perla": {"cabeza": ((118, 128), [(0, 48), (22, 48), (50, 62), (43, 10), (48, 0), (68, 22), (78, 50), (102, 41), (136, 41), (170, 52), (178, 28), (204, 0), (213, 18), (200, 60), (226, 50), (249, 50), (242, 72), (206, 96), (230, 104), (247, 114), (232, 132), (196, 126), (188, 138), (168, 150), (120, 156), (74, 148), (56, 126), (20, 130), (0, 116), (8, 102), (46, 95), (10, 74)])},
    "brasa": {"cabeza": ((182, 148), [(156, 140), (160, 108), (178, 84), (200, 70), (226, 73), (252, 78), (272, 70), (291, 79), (299, 126), (296, 142), (281, 166), (254, 180), (224, 182), (194, 176), (170, 164)])},
    "tictac": {"cabeza": ((140, 185), [(70, 62), (112, 56), (164, 56), (204, 60), (216, 76), (215, 192), (200, 200), (78, 200), (67, 190), (66, 66)])},
    "nox": {"cabeza": ((135, 176), [(78, 0), (100, 0), (112, 44), (120, 77), (146, 77), (160, 40), (184, 0), (197, 1), (193, 40), (170, 72), (178, 96), (191, 130), (187, 160), (193, 176), (180, 195), (152, 204), (136, 216), (118, 202), (92, 193), (83, 172), (87, 158), (79, 140), (82, 108), (96, 89), (112, 80), (94, 54), (80, 18)])},
}
CUERNO = [(146, 120), (158, 108), (171, 100), (178, 80), (180, 55), (174, 40), (160, 30), (143, 25), (142, 16), (158, 19), (160, 1), (170, 1), (178, 20), (188, 31), (199, 31), (208, 20), (211, 1), (222, 2), (224, 19), (237, 20), (233, 31), (216, 38), (205, 50), (203, 82), (197, 112), (189, 135), (177, 149), (163, 152), (151, 142)]
LAMINAS = {"c3": "C3-personajes-1-4.jpg", "c4": "C4-personajes-5-8.jpg"}
_figs = {}

def figuras_de(ruta):
    if ruta not in _figs:
        rec = prep.recorta_fondo(Image.open(ruta).convert("RGB"))[0]
        f = prep.figuras(rec, 4)
        _figs[ruta] = f if len(f) == 4 else prep.columnas(rec, 4)
    return _figs[ruta]

def figura(ident, cfg, ruta):
    im = figuras_de(ruta)[cfg["n"]]
    esc = 1.35
    tam = (round(im.width * esc), round(im.height * esc))
    a = np.asarray(im, float)
    for hx, hy in cfg["huecos"]:  # fondo blanco encerrado
        blanco = ((a[..., :3].min(axis=2) > 225) & (a[..., 3] > 0)).astype(np.uint8) * 255
        m = Image.fromarray(blanco).copy()
        if m.getpixel((hx, hy)) == 255:
            ImageDraw.floodfill(m, (hx, hy), 128)
            hueco = (np.asarray(m) == 128).astype(float)
            a = a.copy()
            a[..., 3] *= 1 - crece(hueco, 3)
    g = np.asarray(Image.fromarray(a.astype(np.uint8), "RGBA").resize(tam, Image.LANCZOS), float)
    rgb = np.asarray(Image.fromarray(g[..., :3].astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.5, 50, 2)), float)
    alfa = limpia(np.clip((g[..., 3] / 255 - 0.1) / 0.85, 0, 1), 0.001)
    pol = lambda pts: [(x * esc, y * esc) for x, y in pts]
    cx, cy = (v * esc for v in cfg["centro"])
    partes, anim, resto = {}, [], alfa.copy()
    dentro = mascara(tam, [pol(cfg["cuerpo"])]) if "cuerpo" in cfg else None
    for nom, (tipo, piv, pts, detras) in cfg["partes"].items():
        m = mascara(tam, [pol(pts)])
        if dentro is not None:
            m = m * (1 - crece(dentro, -2)) * (1 - mascara(tam, [pol(f) for f in cfg.get("fuera", [])]))
        partes[nom] = recorta(pieza(rgb, limpia(alfa * m, 0.02) if tipo != "llama" else alfa * m), (0, 0))
        anim.append([nom, tipo, round(piv[0] * esc - cx, 1), round(piv[1] * esc - cy, 1), int(detras)])
        if tipo == "eco":
            continue
        if dentro is None:
            resto = resto * (1 - (crece(m, -3) > 0.5))  # queda una pestaña bajo la pieza para que no se abra hueco
    if dentro is not None:
        resto = alfa * dentro
    partes["cuerpo"] = recorta(pieza(rgb, limpia(resto, 0.02)), (0, 0))
    rig = {}
    for nom, (piv, pts) in RIG.get(ident, {}).items():
        partes["r_" + nom] = recorta(pieza(rgb, limpia(alfa * mascara(tam, [pol(pts)]), 0.02)), (0, 0))
        rig[nom] = [round(piv[0] * esc - cx, 1), round(piv[1] * esc - cy, 1)]
    if ident == "bolo":  # el cuerno va aparte (apunta hacia donde cava) y la cara se pinta por debajo
        cuerno = mascara(tam, [pol(CUERNO)])
        cara = mascara(tam, elipses=[(139 * esc, 143 * esc, 70 * esc, 58 * esc)])
        hueco = (crece(cuerno, 4) > 0.5) & (cara > 0.5)
        r, v, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        piel = (b > 120) & (b > r + 40) & (v > 90) & (alfa > 0.9) & (cara > 0.5)
        liso = rellena(rgb, hueco, hueco | piel, 1500)
        sin = limpia(np.maximum(alfa * mascara(tam, [pol(RIG["bolo"]["cabeza"][1])]) * (1 - crece(cuerno, 3)), cara * hueco), 0.02)
        borde = (np.clip(cara - crece(cara, -5), 0, 1) * hueco)[..., None]
        liso = liso * (1 - borde) + np.array([26, 20, 64]) * borde
        cabeza = Image.fromarray(np.dstack([np.clip(liso, 0, 255), sin * 255]).astype(np.uint8), "RGBA")
        d = ImageDraw.Draw(cabeza)
        def ojo(x, y, rx, ry, color, borde_=None):
            d.ellipse([(x - rx) * esc, (y - ry) * esc, (x + rx) * esc, (y + ry) * esc], fill=color, outline=borde_, width=3)
        ojo(196, 131, 10, 17, (248, 246, 255, 255), (26, 20, 64, 255)); ojo(195, 133, 6, 10, (32, 22, 60, 255)); ojo(193, 128, 2.5, 3.5, (255, 255, 255, 255))
        partes["r_cabeza"] = recorta(cabeza, (0, 0))
        partes["r_cuerno"] = recorta(pieza(rgb, limpia(alfa * cuerno, 0.05)), (0, 0))
        rig["cuerno"] = [round(168 * esc - cx, 1), round(138 * esc - cy, 1)]
    ojos = []
    for x, y, rx, ry in cfg["ojos"]:
        px, py, ra, rb = x * esc, y * esc, rx * esc, ry * esc
        anillo = (mascara(tam, elipses=[(px, py, ra * 1.6, rb * 1.6)]) > 0.5) & ~(mascara(tam, elipses=[(px, py, ra * 1.25, rb * 1.25)]) > 0.5) & (alfa > 0.9)
        anillo &= (rgb @ np.array([0.3, 0.59, 0.11])) > 55
        piel = np.median(rgb[anillo], axis=0) if anillo.any() else rgb_(cfg["linea"])
        ojos.append([round(px - cx, 1), round(py - cy, 1), round(ra * 1.05, 1), round(rb * 1.05, 1), "#%02x%02x%02x" % tuple(int(v) for v in piel)])
    vis = [p for n, p in partes.items() if not n.startswith("r_")]
    xs = [p[1][0] for p in vis] + [p[1][0] + p[0].width for p in vis]
    ys = [p[1][1] for p in vis] + [p[1][1] + p[0].height for p in vis]
    bx, by, bz = cfg["boca"]
    datos = {"rig": rig, "r": 0, "alto": cfg["alto"], "mira": cfg["mira"], "linea": cfg["linea"], "ojos": ojos, "anim": anim,
             "boca": [round(bx * esc - cx, 1), round(by * esc - cy, 1), round(bz * esc, 1)],
             "caja": [round(min(xs) - cx, 1), round(min(ys) - cy, 1), round(max(xs) - min(xs), 1), round(max(ys) - min(ys), 1)]}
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
    a.add_argument("--fuente", action="append", default=[], help="id=archivo (otra lámina)")
    a.add_argument("--hoja", type=Path)
    o = a.parse_args(argv)
    ids = o.ids or ["mordi", *CONFIG]
    propias = dict(f.split("=", 1) for f in o.fuente)
    datos_ruta = RAIZ / "src" / "arte" / "recortes-datos.js"
    datos = json.loads(datos_ruta.read_text().split("= ", 1)[1].rstrip(";\n")) if datos_ruta.exists() else {}
    lista_ruta = RAIZ / "img" / "lista.json"
    lista = json.loads(lista_ruta.read_text())
    atlases = []
    for i in ids:
        if i == "mordi":
            partes, centro, d, _ = mordi(Path(propias.get(i, FUENTES / "1-portada.jpg")))
            d["escala"] = round(35 / d["r"], 4)  # unidades del títere por píxel
        else:
            cfg = CONFIG[i]
            partes, centro, d, px_por_unidad = figura(i, cfg, Path(propias.get(i, FUENTES / LAMINAS[cfg["lamina"]])))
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
