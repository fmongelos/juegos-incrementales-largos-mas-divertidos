#!/usr/bin/env python3
"""Fondos en calma para los menús: más oscuros, suaves y apagados, con el centro tranquilo para un botón grande
y pocas tarjetas. Salen de las mismas pinturas y con el mismo encuadre (las zonas de escenas.js siguen valiendo).

    python3 tragatierra/tools/calmar.py            # todos
    python3 tragatierra/tools/calmar.py plaza nidal
"""
import io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
G = RAIZ.parent / "docs/tragatierra/referencias/gemini"
FUENTES = {"madriguera": RAIZ / "img/madriguera.webp", "plaza": RAIZ / "img/plaza.webp", "cueva": RAIZ / "img/escena_cueva.webp",
           "mapa": RAIZ / "img/escena_mapa.webp", "armeria": RAIZ / "img/escena_armeria.webp",
           "nidal": G / "A5-nidal.jpg", "museo": G / "A6-museo.jpg", "tablon": G / "A7-tablon.jpg"}
AN, AL = 720, 1280
NOCHE = np.array([34, 17, 44], float)  # el ciruela de la interfaz

def calma(ruta):
    im = Image.open(ruta).convert("RGB").resize((AN, AL), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(0.62)
    bordes = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2)), float)
    centro = np.asarray(im.filter(ImageFilter.GaussianBlur(11)), float)
    centro = centro.mean(axis=(0, 1)) + (centro - centro.mean(axis=(0, 1))) * 0.55  # casi sin contraste
    y, x = np.mgrid[0:AL, 0:AN].astype(float)
    r = np.hypot((x - AN / 2) / (AN * 0.55), (y - AL / 2) / (AL * 0.40))
    m = np.clip((1.15 - r) / 0.55, 0, 1)
    m = (m * m * (3 - 2 * m))[..., None]
    a = bordes * (1 - m) + centro * m
    luz = 0.60 - 0.16 * m
    a = a * luz + NOCHE * (1 - luz) * 0.8
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def contraste_del_centro(im):
    """Contraste de texto crema (#fff2d8) sobre el 1 % más claro del centro."""
    a = np.asarray(im.crop((AN // 8, AL // 4, AN * 7 // 8, AL * 3 // 4)), float) / 255
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    L = np.percentile(lin @ np.array([0.2126, 0.7152, 0.0722]), 99)
    return (0.89 + 0.05) / (L + 0.05)

def main(nombres):
    lista_ruta = RAIZ / "img/lista.json"
    lista = json.loads(lista_ruta.read_text())
    for n in nombres or FUENTES:
        im = calma(FUENTES[n])
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=74, method=6)
        (RAIZ / f"img/calma_{n}.webp").write_bytes(buf.getvalue())
        lista[f"calma_{n}"] = f"calma_{n}.webp"
        print(f"calma_{n}: {AN}x{AL} {len(buf.getvalue()) / 1024:.1f} KB, contraste {contraste_del_centro(im):.1f}:1")
    lista_ruta.write_text(json.dumps(lista, indent=1, sort_keys=True) + "\n")

if __name__ == "__main__":
    main(sys.argv[1:])
