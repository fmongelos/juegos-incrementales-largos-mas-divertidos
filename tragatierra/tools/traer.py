#!/usr/bin/env python3
"""Mete en el juego una lámina de Gemini sobre fondo blanco: separa las figuras, las nombra y exporta los sprites.

    python3 tragatierra/tools/traer.py c3 archivo.jpg      # personajes 1-4   (c4: 5-8)
    python3 tragatierra/tools/traer.py e1 archivo.jpg      # aliados 1-6      (e2: 7-12)
    python3 tragatierra/tools/traer.py e3 archivo.jpg      # tenderos
    python3 tragatierra/tools/traer.py c1 archivo.jpg      # guardianes 1-4   (c2: 5-8)

Opciones: --ids a,b,c (otro orden o solo algunos; "-" salta una figura: --ids=-,b,c), --hoja ruta.png (revisión),
--salida carpeta (ensayo sin tocar el juego; no vale para c3/c4).
"miga D4.jpg" recorta la cría que hace de Miga. c3 y c4 usan el recorte articulado de recortar-personajes.py: si la pose cambia, repasar allí polígonos, ojos y boca.
Mordi conserva su títere de la portada.
"""
import argparse, importlib.util, io, json, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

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
    "c1": (["huerto", "cristal", "panal", "mar"], "guardian", 512, 45),
    "c2": (["fragua", "reloj", "luna", "bostezo"], "guardian", 512, 45),
}

# fondo blanco encerrado dentro de una figura (no llega desde los bordes): puntos en px de la figura recortada
HUECOS = {"guardian_luna": [(67, 83), (207, 83)], "tend_sastreria": [(x, y) for x in (20, 24, 28, 134, 138, 142) for y in range(100, 134, 4)]}
RESPLANDOR = {"al_lumi", "al_petardo"}  # el brillo claro sobre blanco quedaría como un disco: se quita y el juego pone su halo

def sin_resplandor(img):
    ancho = Image.new("RGBA", (img.width + 4, img.height + 4), (0, 0, 0, 0))
    ancho.paste(img, (2, 2))
    r, g, b, a = ancho.split()
    palido = ImageChops.lighter(a.point(lambda v: 255 if v < 40 else 0), ImageChops.multiply(r.point(lambda v: 255 if v > 228 else 0), g.point(lambda v: 255 if v > 205 else 0))).copy()
    ImageDraw.floodfill(palido, (0, 0), 128)
    quita = palido.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3))
    ancho.putalpha(ImageChops.subtract(a, quita))
    return ancho.crop(ancho.getchannel("A").getbbox())

def abre_huecos(img, puntos):
    a = img.getchannel("A")
    blanco = img.convert("RGB").point(lambda v: 255 if v > 228 else 0).convert("L").point(lambda v: 255 if v == 255 else 0).copy()
    for p in puntos:
        if blanco.getpixel(p) == 255:
            ImageDraw.floodfill(blanco, p, 128)
    hueco = blanco.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3))
    img.putalpha(ImageChops.subtract(a, hueco))
    return img

# Miga no sale de E1: es una cría de la presentación (D4), recortada a mano. Puntos en px de (lámina - (640,340)) x 4.
MIGA_CUERPO = [(455,600),(465,578),(495,568),(515,585),(545,568),(575,560),(610,555),(650,558),(670,535),(695,505),(720,490),(760,470),(800,468),(850,478),(890,505),(918,545),(940,590),(948,630),(938,668),(915,695),(875,718),(845,728),(862,755),(868,778),(855,786),(830,778),(805,755),(790,765),(752,772),(732,780),(728,806),(712,808),(690,795),(675,772),(650,776),(632,778),(622,798),(608,800),(592,780),(590,762),(570,760),(545,752),(525,770),(505,770),(498,752),(510,730),(525,715),(492,700),(478,670),(470,655),(455,632)]
MIGA_ANTENAS = [((636,420,30), [(655,422),(695,435),(725,460),(748,500)]), ((780,377,29), [(795,385),(820,400),(838,435),(843,478)])]

def miga(ruta):
    im = Image.open(ruta).convert("RGB").crop((640, 340, 900, 610)).resize((1040, 1080), Image.LANCZOS)
    m = Image.new("L", (2080, 2160), 0)
    d = ImageDraw.Draw(m)
    d.polygon([(x * 2, y * 2) for x, y in MIGA_CUERPO], fill=255)
    for (cx, cy, r), tallo in MIGA_ANTENAS:
        d.line([(x * 2, y * 2) for x, y in tallo], fill=255, width=44, joint="curve")
        d.ellipse([(cx - r) * 2, (cy - r) * 2, (cx + r) * 2, (cy + r) * 2], fill=255)
    fig = im.convert("RGBA")
    fig.putalpha(m.resize(im.size, Image.LANCZOS))
    return fig.crop(fig.getbbox()).transpose(Image.FLIP_LEFT_RIGHT)  # los aliados miran a la izquierda

def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("tipo", choices=[*TIPOS, "miga"])
    a.add_argument("archivo", type=Path)
    a.add_argument("--ids")
    a.add_argument("--hoja", type=Path)
    a.add_argument("--salida", type=Path)
    o = a.parse_args(argv)
    if o.tipo == "miga":
        salida = o.salida or RAIZ / "img"
        datos, tam, q = prep.comprime(miga(o.archivo), 220, 12)
        (salida / "al_miga.webp").write_bytes(datos)
        lista = json.loads((salida / "lista.json").read_text())
        lista["al_miga"] = "al_miga.webp"
        (salida / "lista.json").write_text(json.dumps(lista, indent=1, sort_keys=True) + "\n")
        print(f"al_miga: {tam[0]}x{tam[1]} {len(datos) / 1024:.1f} KB")
        return
    nombres, pref, lado, kb = TIPOS[o.tipo]
    if pref == "pj":  # personajes: recorte articulado (polígonos en recortar-personajes.py)
        rec = modulo("recortar", "recortar-personajes.py")
        sys.argv = ["recortar"]
        ids = o.ids.split(",") if o.ids else [n for n in nombres if n != "mordi"]
        rec.main(ids + [x for i in ids for x in ("--fuente", f"{i}={o.archivo}")] + (["--hoja", str(o.hoja)] if o.hoja else []))
        return
    nombres = o.ids.split(",") if o.ids else nombres
    im = Image.open(o.archivo).convert("RGB")
    im.thumbnail((2048, 2048), Image.LANCZOS)
    recortada, fondo, clase = prep.recorta_fondo(im)
    figs = prep.columnas(recortada, len(nombres))  # las láminas son una sola fila: de izquierda a derecha
    if len(figs) != len(nombres):
        figs = prep.figuras(recortada, len(nombres))
    print(f"fondo {clase} {fondo}: {len(figs)} figuras")
    if len(figs) != len(nombres):
        sys.exit(f"se esperaban {len(nombres)} figuras y hay {len(figs)}: usar --ids con los nombres de las que hay, en orden")
    salida = o.salida or RAIZ / "img"
    salida.mkdir(parents=True, exist_ok=True)
    lista_ruta = salida / "lista.json"
    lista = json.loads(lista_ruta.read_text()) if lista_ruta.exists() else {}
    finales = []
    for nombre, fig in zip(nombres, figs):
        if nombre in ("-", "mordi"):
            print(f"{nombre}: se salta")
            continue
        hueco = f"{pref}_{nombre}"
        if hueco in HUECOS:
            fig = abre_huecos(fig, HUECOS[hueco])
        if hueco in RESPLANDOR:
            fig = sin_resplandor(fig)
        bytes_, tam, q = prep.comprime(fig, lado, kb)
        (salida / f"{hueco}.webp").write_bytes(bytes_)
        lista[hueco] = f"{hueco}.webp"
        final = Image.open(io.BytesIO(bytes_)).convert("RGBA")
        finales.append((hueco, final))
        print(f"{hueco}: {tam[0]}x{tam[1]} q{q} {len(bytes_) / 1024:.1f} KB")
    lista_ruta.write_text(json.dumps(lista, indent=1, sort_keys=True) + "\n")
    if o.hoja and finales:
        cel = 320
        h = Image.new("RGB", (cel * min(4, len(finales)), cel * ((len(finales) + 3) // 4)), (62, 40, 70))
        for i, (hueco, img) in enumerate(finales):
            mini = img.copy()
            mini.thumbnail((cel - 20, cel - 30))
            x, y = (i % 4) * cel, (i // 4) * cel
            h.paste(mini, (x + (cel - mini.width) // 2, y + 24), mini)
            ImageDraw.Draw(h).text((x + 8, y + 6), hueco, fill="white")
        h.save(o.hoja)

if __name__ == "__main__":
    main()
