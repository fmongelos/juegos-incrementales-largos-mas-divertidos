#!/usr/bin/env python3
"""Mete en el juego una lámina de Gemini sobre fondo blanco: separa las figuras, las nombra y exporta los sprites.

    python3 tragatierra/tools/traer.py c3 archivo.jpg      # personajes 1-4   (c4: 5-8)
    python3 tragatierra/tools/traer.py e1 archivo.jpg      # aliados 1-6      (e2: 7-12)
    python3 tragatierra/tools/traer.py e3 archivo.jpg      # tenderos
    python3 tragatierra/tools/traer.py c1 archivo.jpg      # guardianes 1-4   (c2: 5-8)

Opciones: --ids a,b,c (otro orden o solo algunos; "-" salta una figura), --hoja ruta.png (revisión),
--salida carpeta (ensayo sin tocar el juego), --puntos archivo.json (ojos y boca corregidos de un personaje:
{"bolo": {"ojos": [[x,y,rx,ry],...], "boca": [x,y,medio_ancho]}} en píxeles de la figura recortada).
Mordi conserva su títere articulado de la portada: en c3 siempre se salta.
"""
import argparse, importlib.util, io, json, sys
from pathlib import Path
from PIL import Image, ImageDraw

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
sys.dont_write_bytecode = True

def modulo(nombre, archivo):
    e = importlib.util.spec_from_file_location(nombre, AQUI / archivo)
    m = importlib.util.module_from_spec(e)
    e.loader.exec_module(m)
    return m

prep = modulo("preparar", "preparar-imagen.py")

# tipo: (nombres de izquierda a derecha, prefijo, lado máximo, KB)
TIPOS = {
    "c3": (["mordi", "bolo", "hilda", "zumbo"], "pj", 420, 40),
    "c4": (["perla", "brasa", "tictac", "nox"], "pj", 420, 40),
    "e1": (["miga", "pelusa", "conchi", "olfa", "lumi", "mazo"], "al", 200, 10),
    "e2": (["trino", "gorgo", "baba", "polo", "eco", "petardo"], "al", 200, 10),
    "e3": (["taller", "nidal", "mascotas", "armeria", "sastreria", "bazar", "feria"], "tend", 300, 18),
    "c1": (["huerto", "cristal", "panal", "mar"], "arte", 520, 55),
    "c2": (["fragua", "reloj", "luna", "bostezo"], "arte", 520, 55),
}
NOMBRE_ARTE = {"huerto": "arte_huerto", "cristal": "arte_golem", "panal": "arte_reina"}  # huecos que ya usa el juego

def puntos_de_silueta(ident, tam):
    """Ojos y boca estimados llevando los de la silueta a la caja de la figura nueva. Revisar en la hoja."""
    r = modulo("recortar", "recortar-personajes.py").CONFIG[ident]
    datos = json.loads((RAIZ / "src" / "arte" / "recortes-datos.js").read_text().split("= ", 1)[1].rstrip(";\n"))[ident]
    k = 3 / 2  # z (x2) → píxeles de atlas (x3)
    cx, cy = r["centro"]
    bx, by, bw, bh = datos["caja"]
    u = lambda x, y: (((x - cx) * k - bx) / bw * tam[0], ((y - cy) * k - by) / bh * tam[1])
    s = tam[1] / bh
    ojos = [[*u(x, y), a / 2 * 3 * s, b / 2 * 3 * s] for x, y, a, b in r["ojos"]]
    boca = [*u(*r["boca"][:2]), r["boca"][2] / 2 * 3 * s]
    return ojos, boca

def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("tipo", choices=TIPOS)
    a.add_argument("archivo", type=Path)
    a.add_argument("--ids")
    a.add_argument("--hoja", type=Path)
    a.add_argument("--salida", type=Path)
    a.add_argument("--puntos", type=Path)
    o = a.parse_args(argv)
    nombres, pref, lado, kb = TIPOS[o.tipo]
    nombres = o.ids.split(",") if o.ids else nombres
    im = Image.open(o.archivo).convert("RGB")
    im.thumbnail((2048, 2048), Image.LANCZOS)
    recortada, fondo, clase = prep.recorta_fondo(im)
    figs = prep.figuras(recortada, len(nombres))
    if len(figs) != len(nombres):  # figuras que se tocan o con halo: separar por huecos verticales
        figs = prep.columnas(prep.recorta_fondo(im, None, False)[0], len(nombres))
    print(f"fondo {clase} {fondo}: {len(figs)} figuras")
    if len(figs) != len(nombres):
        sys.exit(f"se esperaban {len(nombres)} figuras y hay {len(figs)}: usar --ids con los nombres de las que hay, en orden")
    salida = o.salida or RAIZ / "img"
    salida.mkdir(parents=True, exist_ok=True)
    lista_ruta = salida / "lista.json"
    lista = json.loads(lista_ruta.read_text()) if lista_ruta.exists() else {}
    datos_ruta = (salida if o.salida else RAIZ / "src" / "arte") / "recortes-datos.js"
    base = datos_ruta if datos_ruta.exists() else RAIZ / "src" / "arte" / "recortes-datos.js"
    datos = json.loads(base.read_text().split("= ", 1)[1].rstrip(";\n"))
    propios = json.loads(o.puntos.read_text()) if o.puntos else {}
    finales = []
    for nombre, fig in zip(nombres, figs):
        if nombre in ("-", "mordi"):
            print(f"{nombre}: se salta")
            continue
        hueco = NOMBRE_ARTE.get(nombre, f"{pref}_{nombre}") if pref == "arte" else f"{pref}_{nombre}"
        bytes_, tam, q = prep.comprime(fig, lado, kb)
        (salida / f"{hueco}.webp").write_bytes(bytes_)
        lista[hueco] = f"{hueco}.webp"
        final = Image.open(io.BytesIO(bytes_)).convert("RGBA")
        marcas = None
        if pref == "pj":
            ojos, boca = puntos_de_silueta(nombre, tam)
            p = propios.get(nombre, {})
            ojos, boca = p.get("ojos", ojos), p.get("boca", boca)
            w, h = tam
            viejo = datos[nombre]
            alto = viejo["caja"][3] * viejo["escala"]  # mismo alto en el juego que antes
            linea = viejo["linea"]
            def piel(x, y, rx):
                c = final.getpixel((int(min(w - 1, max(0, x + rx * 1.5))), int(min(h - 1, max(0, y)))))
                return "#%02x%02x%02x" % c[:3] if c[3] > 200 else linea
            datos[nombre] = {
                "r": 0, "alto": viejo["alto"], "mira": viejo["mira"], "linea": linea, "escala": round(alto / h, 4),
                "caja": [-w / 2, -h / 2, w, h], "partes": {"cuerpo": [0, 0, w, h, -w / 2, -h / 2]},
                "boca": [round(boca[0] - w / 2, 1), round(boca[1] - h / 2, 1), round(boca[2], 1)],
                "ojos": [[round(x - w / 2, 1), round(y - h / 2, 1), round(rx, 1), round(ry, 1), piel(x, y, rx)] for x, y, rx, ry in ojos],
            }
            marcas = (ojos, boca)
        finales.append((hueco, final, marcas))
        print(f"{hueco}: {tam[0]}x{tam[1]} q{q} {len(bytes_) / 1024:.1f} KB")
    lista_ruta.write_text(json.dumps(lista, indent=1, sort_keys=True) + "\n")
    if pref == "pj":
        datos_ruta.write_text("// Generado por tools/recortar-personajes.py y tools/traer.py: no editar a mano.\nexport const RECORTES = " + json.dumps(datos, separators=(",", ":")) + ";\n")
    if o.hoja and finales:
        cel = 320
        h = Image.new("RGB", (cel * min(4, len(finales)), cel * ((len(finales) + 3) // 4)), (62, 40, 70))
        for i, (hueco, img, marcas) in enumerate(finales):
            mini = img.copy()
            d = ImageDraw.Draw(mini)
            if marcas:
                for x, y, rx, ry in marcas[0]:
                    d.ellipse([x - rx, y - ry, x + rx, y + ry], outline=(0, 255, 0, 255), width=2)
                x, y, r = marcas[1]
                d.line([x - r, y, x + r, y], fill=(255, 255, 0, 255), width=3)
            mini.thumbnail((cel - 20, cel - 30))
            x, y = (i % 4) * cel, (i // 4) * cel
            h.paste(mini, (x + (cel - mini.width) // 2, y + 24), mini)
            ImageDraw.Draw(h).text((x + 8, y + 6), hueco, fill="white")
        h.save(o.hoja)

if __name__ == "__main__":
    main()
