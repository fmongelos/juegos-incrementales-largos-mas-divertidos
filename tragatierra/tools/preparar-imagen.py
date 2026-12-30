#!/usr/bin/env python3
"""Prepara una imagen pintada para Tragatierra (solo necesita Pillow).

Quita el fondo liso (blanco, verde u oscuro: lo detecta) desde los bordes hasta el contorno,
limpia la orla, separa figuras, recorta, reduce y guarda WebP dentro de un presupuesto de peso.

  preparar-imagen.py guardianes.jpg --ids guardian_huerto,guardian_cristal,guardian_panal
  preparar-imagen.py portada.jpg --ids portada --sin-recorte --lado 1600 --kb 220
Escribe en ../img, actualiza ../img/lista.json y deja una hoja antes/después (--hoja).
"""
import argparse, io, json, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

IMG = Path(__file__).resolve().parent.parent / "img"
# lado máximo y peso por tipo de hueco
PERFILES = {"portada": (1600, 220), "madriguera": (1600, 220), "fondo": (1100, 120),
            "icono": (512, 60), "guardian": (512, 70), "silueta": (256, 18)}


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


def recorta_fondo(rgb, tol=None):
    fondo = color_de_fondo(rgb)
    tipo = clase(fondo)
    tol = tol if tol is not None else {"claro": 30, "saturado": 70, "oscuro": 24}[tipo]
    cand = candidatos(rgb, fondo, tipo, tol)
    quita = desde_bordes(cand)
    if tipo == "saturado":  # huecos cerrados (entre patas): ese color no está en las figuras
        dif = ImageChops.difference(rgb, Image.new("RGB", rgb.size, fondo))
        quita = ImageChops.lighter(quita, maximo(*dif.split()).point(lambda v: 255 if v <= 45 else 0))
    alfa = ImageOps.invert(quita).filter(ImageFilter.MedianFilter(3))
    alfa = alfa.filter(ImageFilter.MinFilter(3))  # come 1 px de orla
    banda = ImageChops.subtract(alfa, alfa.filter(ImageFilter.MinFilter(7)))
    limpio = rgb
    if tipo == "claro":  # la orla blanquecina toma el tono del contorno vecino
        limpio = Image.composite(rgb.filter(ImageFilter.MinFilter(5)), rgb, banda)
    elif tipo == "saturado":  # quita el reflejo del color de fondo
        dom = max(range(3), key=lambda i: fondo[i])
        canales = list(rgb.split())
        otros = ImageChops.lighter(*[canales[i] for i in range(3) if i != dom])
        canales[dom] = ImageChops.darker(canales[dom], otros)
        ancha = ImageChops.subtract(alfa, alfa.filter(ImageFilter.MinFilter(9)))
        limpio = Image.composite(Image.merge("RGB", canales), rgb, ancha)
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


def comprime(img, lado, kb):
    """WebP <= kb: baja la calidad y, si no basta, el tamaño."""
    img = img.copy()
    img.thumbnail((lado, lado), Image.LANCZOS)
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
    sin = o.sin_recorte or ids[0].split("_")[0] in ("portada", "madriguera", "fondo", "icono")
    if sin:
        salen = [original]
    else:
        recortada, fondo, tipo = recorta_fondo(original, o.tolerancia)
        print(f"fondo detectado: {tipo} {fondo}")
        salen = figuras(recortada, len(ids))
    if len(salen) != len(ids):
        sys.exit(f"se esperaban {len(ids)} figuras y hay {len(salen)}: revisar (--tolerancia) antes de usar")
    o.salida.mkdir(parents=True, exist_ok=True)
    lista_ruta = o.salida / "lista.json"
    lista = json.loads(lista_ruta.read_text()) if lista_ruta.exists() else {}
    finales = []
    for i, img in zip(ids, salen):
        lado, kb = PERFILES[i.split("_")[0]]
        datos, tam, calidad = comprime(img, o.lado or lado, o.kb or kb)
        (o.salida / f"{i}.webp").write_bytes(datos)
        lista[i] = f"{i}.webp"
        finales.append(Image.open(io.BytesIO(datos)))
        print(f"{i}: {tam[0]}x{tam[1]} q{calidad} {len(datos) / 1024:.1f} KB")
    lista_ruta.write_text(json.dumps(lista, indent=1, sort_keys=True) + "\n")
    hoja(original, finales, o.hoja or o.salida.parent / f"hoja-{ids[0]}.png")


if __name__ == "__main__":
    main()
