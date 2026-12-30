#!/usr/bin/env python3
"""Prepara una imagen pintada para Tragatierra (solo necesita Pillow).

Quita el fondo liso (blanco, verde u oscuro: lo detecta) desde los bordes hasta el contorno,
limpia la orla, separa figuras, recorta, reduce y guarda WebP dentro de un presupuesto de peso.

  preparar-imagen.py guardianes.jpg --ids guardian_huerto,guardian_cristal,guardian_panal
  preparar-imagen.py portada.jpg --ids portada --sin-recorte --costuras 162,591:560-1190
  preparar-imagen.py fondos.jpg --ids banda_huerto,banda_cristal,banda_panal --franjas 0-432,470-878,925-1344
  preparar-imagen.py icono.jpg --ids icono,icono_192
Con fondo verde conserva los halos como luz semitransparente. --columnas separa una fila de figuras por
huecos verticales (no pierde gotas ni destellos sueltos). Los iconos salen en PNG (pantalla de inicio).
Escribe en ../img, actualiza ../img/lista.json y deja una hoja antes/después (--hoja).
"""
import argparse, io, json, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

IMG = Path(__file__).resolve().parent.parent / "img"
# lado máximo y peso por tipo de hueco
PERFILES = {"portada": (1600, 220), "madriguera": (1600, 220), "fondo": (1100, 120),
            "icono": (512, 90), "guardian": (512, 70), "silueta": (256, 12),
            "arte": (520, 60), "banda": (640, 45),
            "plaza": (1600, 220), "escena": (1600, 130), "historia": (1600, 130)}
ENTERAS = ("portada", "madriguera", "fondo", "banda", "icono", "plaza", "escena", "historia")  # nunca se les quita el fondo


def color_de_fondo(rgb):
    """Mediana por canal de una franja de borde."""
    w, h = rgb.size
    m = max(2, min(w, h) // 100)
    trozos = [rgb.crop(c) for c in ((0, 0, w, m), (0, h - m, w, h), (0, 0, m, h), (w - m, 0, w, h))]
    pix = [tuple(b[i:i + 3]) for b in (t.tobytes() for t in trozos) for i in range(0, len(b), 3)]
    return tuple(sorted(c[i] for c in pix)[len(pix) // 2] for i in range(3))


def clase(color):
    if max(color) - min(color) > 70:
        return "saturado"
    return "claro" if sum(color) / 3 > 140 else "oscuro"


def maximo(a, b, c):
    return ImageChops.lighter(ImageChops.lighter(a, b), c)


def minimo(a, b, c):
    return ImageChops.darker(ImageChops.darker(a, b), c)


def candidatos(rgb, fondo, tipo, tol):
    """Máscara 255 donde el píxel puede ser fondo (incluye ruido, blanco desigual y sombra suave)."""
    suave = rgb.filter(ImageFilter.MedianFilter(3))
    r, g, b = suave.split()
    dif = ImageChops.difference(suave, Image.new("RGB", rgb.size, fondo))
    cerca = maximo(*dif.split()).point(lambda v: 255 if v <= tol else 0)
    if tipo == "claro":  # gris neutro y claro: sombra o papel desigual; el contorno ciruela es oscuro
        croma = ImageChops.subtract(maximo(r, g, b), minimo(r, g, b))
        neutro = croma.point(lambda v: 255 if v <= 26 else 0)
        luz = suave.convert("L").point(lambda v: 255 if v >= 150 else 0)
        return ImageChops.lighter(cerca, ImageChops.multiply(neutro, luz))
    if tipo == "saturado":  # mismo tono más oscuro (sombra sobre el verde)
        dom = max(range(3), key=lambda i: fondo[i])
        canales = (r, g, b)
        otros = ImageChops.lighter(*[canales[i] for i in range(3) if i != dom])
        exceso = ImageChops.subtract(canales[dom], otros)
        umbral = max(30, (fondo[dom] - max(fondo[i] for i in range(3) if i != dom)) * 0.35)
        return ImageChops.lighter(cerca, exceso.point(lambda v: 255 if v >= umbral else 0))
    return cerca


def desde_bordes(cand):
    """Solo lo candidato que está unido al borde."""
    w, h = cand.size
    m = Image.new("L", (w + 2, h + 2), 255)
    m.paste(cand, (1, 1))
    ImageDraw.floodfill(m, (0, 0), 128)
    return m.crop((1, 1, w + 1, h + 1)).point(lambda v: 255 if v == 128 else 0)


def recorta_verde(rgb, fondo, compuerta=True):
    """Fondo saturado: recorte por píxel. Los halos quedan como luz cálida semitransparente, el borde
    antialias se "despega" del color de fondo y el reflejo verde se apaga cerca del contorno."""
    dom = max(range(3), key=lambda i: fondo[i])
    o1, o2 = [i for i in range(3) if i != dom]
    exc_f = fondo[dom] - max(fondo[o1], fondo[o2])
    canales = rgb.split()
    exc = ImageChops.subtract(canales[dom], ImageChops.lighter(canales[o1], canales[o2]))
    llave = exc.point(lambda v: 255 if v > 10 else 0)
    if dom == 1:  # lo muy claro y azulado (alas, cristales) no es fondo ni halo
        llave = ImageChops.multiply(llave, canales[2].point(lambda v: 0 if v > 150 else 255))
        # ni los verdes oliva del propio dibujo (musgo, hojas): rojizos pero más oscuros que el fondo
        oliva = ImageChops.multiply(canales[0].point(lambda v: 255 if v > fondo[0] + 16 else 0), canales[1].point(lambda v: 255 if v < fondo[1] - 26 else 0))
        llave = ImageChops.multiply(llave, ImageOps.invert(oliva))
    if compuerta:  # no se cuela por rendijas del contorno (musgo, hojas)
        paso = desde_bordes(llave.filter(ImageFilter.MinFilter(9)))
        llave = ImageChops.multiply(paso.filter(ImageFilter.MaxFilter(11)), llave)
    else:
        llave = desde_bordes(llave)
    dif = ImageChops.difference(rgb, Image.new("RGB", rgb.size, fondo))
    exacto = maximo(*dif.split()).point(lambda v: 255 if v <= 52 else 0)  # huecos cerrados
    llave = ImageChops.lighter(llave, exacto)
    orla = llave.filter(ImageFilter.MaxFilter(5))
    px, k, o = rgb.tobytes(), llave.tobytes(), orla.tobytes()
    sale = bytearray(len(k) * 4)
    for n in range(len(k)):
        c = [px[3 * n], px[3 * n + 1], px[3 * n + 2]]
        a = 255
        if k[n]:
            e = c[dom] - max(c[o1], c[o2])
            if dom == 1 and c[0] >= fondo[0] + 30 and c[1] >= fondo[1] - 28:  # halo cálido: enrojece el fondo
                t = min(0.8, (c[0] - fondo[0] - 12) / (240 - fondo[0]))
                c, a = [255, 222 if c[1] >= fondo[1] + 6 else 160, 90], int(t * 255)
            elif dom == 1 and c[1] >= fondo[1] + 6 and c[0] >= fondo[0] + 10:  # halo: más claro que el fondo
                t = min(0.85, (c[0] - fondo[0]) / (240 - fondo[0]))
                c, a = [255, 232, 132], int(t * 255)
            else:
                t = 1 - e / exc_f
                if t < 0.14:
                    c, a = [0, 0, 0], 0
                else:
                    t = min(1.0, t)
                    c = [max(0, min(255, int((c[i] - (1 - t) * fondo[i]) / t))) for i in range(3)]
                    c[dom] = min(c[dom], max(c[o1], c[o2]))
                    a = int(t * 255)
        elif o[n]:
            c[dom] = min(c[dom], max(c[o1], c[o2]) + 14)
        elif dom == 1 and c[1] - c[0] > 8 and c[2] > 170 and c[1] > 190:  # ala pálida: fuera el verdor, algo translúcida
            c[1] = max(c[2], c[0] + 8)
            a = 232
        sale[4 * n:4 * n + 4] = bytes((c[0], c[1], c[2], a))
    return Image.frombytes("RGBA", rgb.size, bytes(sale))


def sin_astillas(img):
    """Quita restos diminutos de la figura vecina pegados al borde del corte."""
    m = img.getchannel("A").point(lambda v: 255 if v > 8 else 0)
    w, h = m.size
    mayor = m.histogram()[255]
    zona = max(8, w // 12)
    resto = m.copy()
    px = resto.load()
    for x in list(range(0, zona)) + list(range(w - zona, w)):
        for y in range(h):
            if px[x, y] != 255:
                continue
            ImageDraw.floodfill(resto, (x, y), 100)
            pieza = resto.point(lambda v: 255 if v == 100 else 0)
            area = pieza.histogram()[255]
            solida = img.getchannel("A").point(lambda v: 255 if v > 200 else 0)
            maciza = ImageChops.multiply(solida, pieza).histogram()[255] > area * 0.3
            toca = pieza.getbbox()[0] < 8 or pieza.getbbox()[2] > w - 8
            if area < mayor * 0.02 and (toca or not maciza):
                img.putalpha(ImageChops.multiply(img.getchannel("A"), ImageOps.invert(pieza)))
            resto.paste(0, mask=pieza)
            px = resto.load()
    return img


def columnas(img, cuantas):
    """Parte una fila de figuras por los huecos verticales más anchos."""
    a = img.getchannel("A").point(lambda v: 255 if v > 40 else 0)
    ocupa = [a.crop((x, 0, x + 1, a.height)).getbbox() is not None for x in range(a.width)]
    tramos, x = [], 0
    while x < a.width:
        if ocupa[x]:
            x0 = x
            while x < a.width and ocupa[x]:
                x += 1
            tramos.append([x0, x])
        x += 1
    minimo_ancho = a.width // (cuantas * 8)
    while len(tramos) > 1:  # las esquirlas sueltas se suman a la figura más cercana
        i = next((j for j, t in enumerate(tramos) if t[1] - t[0] < minimo_ancho), None)
        if i is None:
            break
        izq = tramos[i][0] - tramos[i - 1][1] if i else 1e9
        der = tramos[i + 1][0] - tramos[i][1] if i + 1 < len(tramos) else 1e9
        j = i - 1 if izq <= der else i
        tramos[j][1] = tramos.pop(j + 1)[1]
    while len(tramos) > cuantas:  # une por el hueco más chico
        i = min(range(len(tramos) - 1), key=lambda j: tramos[j + 1][0] - tramos[j][1])
        tramos[i][1] = tramos.pop(i + 1)[1]
    while tramos and len(tramos) < cuantas:  # dos figuras que se rozan: cortar por la columna más vacía
        i = max(range(len(tramos)), key=lambda j: tramos[j][1] - tramos[j][0])
        x0, x1 = tramos[i]
        m = (x1 - x0) // 4
        corte = min(range(x0 + m, x1 - m), key=lambda x: a.crop((x, 0, x + 1, a.height)).histogram()[255])
        tramos[i:i + 1] = [[x0, corte], [corte, x1]]
    salen = []
    for x0, x1 in tramos:
        m = max(0, x0 - 6)
        trozo = img.crop((m, 0, min(a.width, x1 + 6), img.height))
        trozo = sin_astillas(trozo)
        salen.append(trozo.crop(trozo.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()))
    return salen


def sigue_costura(px, x0, y0, y1, margen=13):
    """El empalme serpentea unos píxeles: camino (un x por fila) que más se parece a una raya clara."""
    xs = range(x0 - margen, x0 + margen + 1)
    luz = lambda x, y: sum(px[x, y])
    nota = [[min(36, max(0, luz(x, y) - max(luz(x - 4, y), luz(x + 4, y)) * 0.5 - min(luz(x - 4, y), luz(x + 4, y)) * 0.5)) for x in xs] for y in range(y0, y1)]
    n = len(xs)
    suma, de = nota[0][:], []
    for fila in nota[1:]:
        previo = [max(range(max(0, i - 1), min(n, i + 2)), key=lambda j: suma[j] - abs(j - i) * 4) for i in range(n)]
        suma = [suma[previo[i]] - abs(previo[i] - i) * 4 + fila[i] for i in range(n)]
        de.append(previo)
    i = max(range(n), key=lambda j: suma[j])
    camino = [i]
    for previo in reversed(de):
        i = previo[i]
        camino.append(i)
    return [x0 - margen + i for i in reversed(camino)]


def costuras(img, xs, y0, y1, ancho=60):
    """Borra un empalme vertical de dos copias: sigue la raya, reparte el escalón de luz en rampa y
    rellena la línea fina desde los lados."""
    img = img.copy()
    for x0 in xs:
        px = img.load()
        camino = sigue_costura(px, x0, y0, y1)
        saltos = [[sum(px[x + d, y][c] - px[x - d, y][c] for d in range(4, 8)) / 4 for c in range(3)]
                  for y, x in zip(range(y0, y1), camino)]
        for j, y in enumerate(range(y0, y1)):
            x = camino[j]
            borde = min(1.0, j / 30, (y1 - 1 - y) / 30)
            tramo = saltos[max(0, j - 30):j + 31]
            paso = [max(-28, min(28, sorted(t[c] for t in tramo)[len(tramo) // 2])) * borde for c in range(3)]
            for d in range(-ancho, ancho + 1):
                if d and 0 <= x + d < img.width:
                    w = (1 - abs(d) / ancho) * (0.5 if d < 0 else -0.5)
                    px[x + d, y] = tuple(max(0, min(255, int(round(px[x + d, y][c] + paso[c] * w)))) for c in range(3))
            a, b = px[x - 4, y], px[x + 4, y]
            if sum(abs(a[c] - b[c]) for c in range(3)) < 90:  # no rellenar donde cruza un contorno
                for d in range(-3, 4):
                    t = (d + 4) / 8
                    px[x + d, y] = tuple(int(a[c] + (b[c] - a[c]) * t + 0.5) for c in range(3))
    return img


def recorta_fondo(rgb, tol=None, compuerta=True):
    fondo = color_de_fondo(rgb)
    tipo = clase(fondo)
    if tipo == "saturado":
        return recorta_verde(rgb, fondo, compuerta), fondo, tipo
    tol = tol if tol is not None else {"claro": 30, "saturado": 70, "oscuro": 24}[tipo]
    cand = candidatos(rgb, fondo, tipo, tol)
    quita = desde_bordes(cand)
    alfa = ImageOps.invert(quita).filter(ImageFilter.MedianFilter(3))
    alfa = alfa.filter(ImageFilter.MinFilter(3))  # come 1 px de orla
    banda = ImageChops.subtract(alfa, alfa.filter(ImageFilter.MinFilter(7)))
    limpio = rgb
    if tipo == "claro":  # la orla blanquecina toma el tono del contorno vecino
        limpio = Image.composite(rgb.filter(ImageFilter.MinFilter(5)), rgb, banda)
    fuera = limpio.convert("RGBA")
    fuera.putalpha(alfa.filter(ImageFilter.GaussianBlur(0.8)))
    return fuera, fondo, tipo


def figuras(img, cuantas=None):
    """Separa figuras sueltas (de izquierda a derecha, por filas)."""
    k = max(1, max(img.size) // 320)
    chico = img.getchannel("A").resize((img.width // k, img.height // k)).point(lambda v: 255 if v > 60 else 0)
    unido = chico.filter(ImageFilter.MaxFilter(5))
    marca, cajas = unido.copy(), []
    while True:
        caja = marca.point(lambda v: 255 if v == 255 else 0).getbbox()
        if not caja:
            break
        y = caja[1]
        x = next(x for x in range(caja[0], caja[2]) if marca.getpixel((x, y)) == 255)
        ImageDraw.floodfill(marca, (x, y), 100)
        pieza = marca.point(lambda v: 255 if v == 100 else 0)
        marca = marca.point(lambda v: 0 if v == 100 else v)
        cajas.append((pieza.histogram()[255], pieza.getbbox(), pieza))
    if not cajas:
        return []
    mayor = max(c[0] for c in cajas)
    cajas = sorted([c for c in cajas if c[0] > mayor * 0.06], key=lambda c: -c[0])
    if cuantas:
        cajas = cajas[:cuantas]
    alto = max(c[1][3] - c[1][1] for c in cajas)
    cajas.sort(key=lambda c: (round((c[1][1] + c[1][3]) / 2 / (alto * 0.8)), c[1][0]))
    salen = []
    for _, _, pieza in cajas:
        solo = img.copy()
        solo.putalpha(ImageChops.multiply(img.getchannel("A"), pieza.resize(img.size)))
        caja = solo.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
        salen.append(solo.crop(caja))
    return salen


def comprime(img, lado, kb, png=False):
    """WebP <= kb: baja la calidad y, si no basta, el tamaño."""
    img = img.copy()
    img.thumbnail((lado, lado), Image.LANCZOS)
    if png:  # paleta de 256 colores: liviano y lo acepta cualquier celular
        buf = io.BytesIO()
        img.convert("RGB").quantize(256, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG).save(buf, "PNG", optimize=True)
        return buf.getvalue(), img.size, 256
    while True:
        for calidad in (90, 84, 78, 70, 62, 54):
            buf = io.BytesIO()
            img.save(buf, "WEBP", quality=calidad, method=5)
            if buf.tell() <= kb * 1024:
                return buf.getvalue(), img.size, calidad
        if max(img.size) <= 96:
            return buf.getvalue(), img.size, 54
        img = img.resize((max(1, int(img.width * 0.85)), max(1, int(img.height * 0.85))), Image.LANCZOS)


def hoja(original, resultados, ruta):
    """Antes / después a tamaño de celular (390 px de ancho a @2x)."""
    W = 780
    antes = original.copy()
    antes.thumbnail((W, 620))
    celda = W // max(2, min(4, len(resultados)))
    filas = (len(resultados) + max(2, min(4, len(resultados))) - 1) // max(2, min(4, len(resultados)))
    H = antes.height + 60 + filas * celda * 2
    lienzo = Image.new("RGB", (W, H), "#241030")
    lienzo.paste(antes, ((W - antes.width) // 2, 10))
    d = ImageDraw.Draw(lienzo)
    d.text((10, antes.height + 24), "antes / despues: sobre tierra del juego y sobre tablero", fill="#ffffff")
    y0 = antes.height + 50
    n = W // celda
    for fondo in range(2):
        for i, r in enumerate(resultados):
            x, y = (i % n) * celda, y0 + fondo * filas * celda + (i // n) * celda
            base = Image.new("RGB", (celda - 8, celda - 8), "#b06c3a")
            if fondo:
                dr = ImageDraw.Draw(base)
                for a in range(0, celda, 24):
                    for b in range(0, celda, 24):
                        dr.rectangle((a, b, a + 23, b + 23), fill="#ffffff" if (a + b) // 24 % 2 else "#20102c")
            mini = r.copy().convert("RGBA")
            mini.thumbnail((celda - 20, celda - 20), Image.LANCZOS)
            base.paste(mini, ((base.width - mini.width) // 2, (base.height - mini.height) // 2), mini)
            lienzo.paste(base, (x + 4, y + 4))
    lienzo.save(ruta)


def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("entrada", type=Path)
    a.add_argument("--ids", required=True, help="huecos separados por comas, en orden de izquierda a derecha")
    a.add_argument("--sin-recorte", action="store_true", help="portada, madriguera y fondos: no tocar el fondo")
    a.add_argument("--lado", type=int)
    a.add_argument("--kb", type=int)
    a.add_argument("--tolerancia", type=int)
    a.add_argument("--franjas", help="y0-y1,... una banda horizontal por hueco")
    a.add_argument("--columnas", action="store_true", help="figuras en fila: separar por huecos verticales")
    a.add_argument("--halos", action="store_true", help="llamas y faroles finos sobre verde: entrar también en rendijas")
    a.add_argument("--costuras", help="x1,x2:y0-y1 en píxeles del original")
    a.add_argument("--salida", type=Path, default=IMG)
    a.add_argument("--hoja", type=Path)
    o = a.parse_args(argv)
    ids = [i.strip() for i in o.ids.split(",") if i.strip()]
    for i in ids:
        if i.split("_")[0] not in PERFILES or not i.replace("_", "").isalnum():
            sys.exit(f"hueco desconocido: {i}")
    original = ImageOps.exif_transpose(Image.open(o.entrada))
    if original.mode in ("RGBA", "LA", "P"):  # transparencia previa: se apoya en blanco
        rgba = original.convert("RGBA")
        original = Image.alpha_composite(Image.new("RGBA", rgba.size, "white"), rgba)
    original = original.convert("RGB")
    original.thumbnail((2048, 2048), Image.LANCZOS)
    if o.costuras:
        xs, ys = o.costuras.split(":")
        original = costuras(original, [int(x) for x in xs.split(",")], *[int(y) for y in ys.split("-")])
    sin = o.sin_recorte or ids[0].split("_")[0] in ENTERAS
    if o.franjas:
        salen = [original.crop((0, a0, original.width, a1)) for a0, a1 in (map(int, f.split("-")) for f in o.franjas.split(","))]
    elif sin:
        salen = [original] * (len(ids) if ids[0].startswith("icono") else 1)
    else:
        recortada, fondo, tipo = recorta_fondo(original, o.tolerancia, not o.halos)
        print(f"fondo detectado: {tipo} {fondo}")
        salen = (columnas if o.columnas else figuras)(recortada, len(ids))
    if len(salen) != len(ids):
        sys.exit(f"se esperaban {len(ids)} figuras y hay {len(salen)}: revisar (--tolerancia) antes de usar")
    o.salida.mkdir(parents=True, exist_ok=True)
    lista_ruta = o.salida / "lista.json"
    lista = json.loads(lista_ruta.read_text()) if lista_ruta.exists() else {}
    finales = []
    for i, img in zip(ids, salen):
        lado, kb = PERFILES[i.split("_")[0]]
        ext = "png" if i.startswith("icono") else "webp"
        if i == "icono_192":
            lado = 192
        datos, tam, calidad = comprime(img, o.lado or lado, o.kb or kb, ext == "png")
        (o.salida / f"{i}.{ext}").write_bytes(datos)
        lista[i] = f"{i}.{ext}"
        finales.append(Image.open(io.BytesIO(datos)))
        print(f"{i}: {tam[0]}x{tam[1]} q{calidad} {len(datos) / 1024:.1f} KB")
    lista_ruta.write_text(json.dumps(lista, indent=1, sort_keys=True) + "\n")
    hoja(original, finales, o.hoja or o.salida.parent / f"hoja-{ids[0]}.png")


if __name__ == "__main__":
    main()
