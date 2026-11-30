"""Construye shared/linea-de-tiempo.json a partir de las locuciones en shared/voz/.

Cada frase del guion se divide en partes donde la voz hace pausa (se detectan
con silencedetect de ffmpeg) y cada parte se reparte en subtítulos cortos. Las
palabras se sincronizan en proporción a sus letras dentro de cada parte.

Uso: python3 shared/scripts/construir_linea_de_tiempo.py
"""
import json
import re
import subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
VOZ = RAIZ / "voz"

# id, texto en pantalla (puede diferir de lo que lee la voz), partes separadas por "|"
LOCUCIONES = [
    ("l1", "En Nochebuena de 1971,|una chica de 17 años cayó 3 kilómetros desde un avión…|y sobrevivió."),
    ("l2", "Juliane Koepcke volaba con su madre de Lima a Pucallpa,|para pasar la Navidad con su padre."),
    ("l3", "En plena tormenta, un rayo alcanzó el avión.|Y se partió en el aire."),
    ("l4", "Despertó en el suelo de la selva, todavía atada a su fila de asientos.|Tenía la clavícula rota, un corte profundo en el brazo…|y estaba sola."),
    ("l5", "Sus padres, biólogos, le habían enseñado una regla:|si te perdés en la selva, seguí el agua."),
    ("l6", "Y eso hizo.|Caminó por el arroyo, día tras día, herida y sin comida."),
    ("l7", "Al noveno día llegó a un refugio de madereros.|Allí la encontraron,|y la llevaron en canoa hasta un pueblo."),
    ("l8", "De las 92 personas a bordo,|sobrevivió solo una."),
    ("l9", "Hoy Juliane es bióloga…|y protege la misma selva que casi le quita la vida."),
]

# Escenas: id, imagen, locuciones que contiene, silencio antes de la primera voz
ESCENAS = [
    ("caida", "01-caida.jpg", ["l1"], 0.8),
    ("rayo", "02-rayo.jpg", ["l2", "l3"], 0.6),
    ("asientos", "03-asientos.jpg", ["l4"], 1.0),
    ("arroyo", "04-arroyo.jpg", ["l5", "l6"], 0.5),
    ("madereros", "05-madereros.jpg", ["l7"], 0.5),
    ("cierre", "04-arroyo.jpg", ["l8", "l9"], 0.8),
]
PAUSA_ENTRE_FRASES = 0.5
COLA_ESCENA = 0.5
COLA_FINAL = 2.8
FPS = 30
MAX_LETRAS = 30


def duracion(wav):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)],
        capture_output=True, text=True, check=True,
    ).stdout
    return float(out)


def silencios(wav):
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(wav), "-af", "silencedetect=n=-38dB:d=0.1", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(ini, fin + [None] * (len(ini) - len(fin))))


def tramos_de_voz(wav, n_partes):
    """Devuelve n_partes intervalos (inicio, fin) de habla dentro del wav."""
    total = duracion(wav)
    sil = silencios(wav)
    inicio = 0.0
    if sil and sil[0][0] < 0.02 and sil[0][1]:
        inicio = sil[0][1]
        sil = sil[1:]
    fin = total
    if sil and sil[-1][1] is None:
        fin = sil[-1][0]
        sil = sil[:-1]
    # Nos quedamos con las n_partes-1 pausas más largas, en orden temporal
    sil = sorted(sorted(sil, key=lambda s: s[1] - s[0], reverse=True)[: n_partes - 1])
    if len(sil) != n_partes - 1:
        raise SystemExit(f"{wav.name}: se esperaban {n_partes - 1} pausas y hay {len(sil)}")
    bordes = [inicio] + [x for s in sil for x in s] + [fin]
    return [(bordes[i], bordes[i + 1]) for i in range(0, len(bordes), 2)], total


def peso(palabra):
    return len(re.sub(r"[^\wáéíóúñü]", "", palabra, flags=re.I)) + 1.5


FUNCIONALES = {"de", "la", "el", "un", "una", "su", "a", "con", "en", "que", "y", "por", "las", "los", "del", "al", "hasta", "se", "le", "si"}


def dividir(palabras):
    """Parte una frase en subtítulos de hasta ~MAX_LETRAS, parejos y sin cortar tras palabras de enlace."""
    from itertools import combinations

    largo = len(" ".join(palabras))
    k = max(1, -(-largo // MAX_LETRAS))
    if k == 1:
        return [palabras]
    mejor, mejor_costo = None, None
    for cortes in combinations(range(1, len(palabras)), k - 1):
        bordes = (0,) + cortes + (len(palabras),)
        grupos = [palabras[bordes[i]:bordes[i + 1]] for i in range(k)]
        largos = [len(" ".join(g)) for g in grupos]
        costo = max(largos) - min(largos) * 0.5
        costo += sum(40 for l in largos if l > MAX_LETRAS + 4)
        for g in grupos[:-1]:
            ultima = g[-1].lower()
            if ultima in FUNCIONALES or re.fullmatch(r"\d+", ultima):
                costo += 25
            if re.search(r"[,:]$", ultima):
                costo -= 8
        if mejor_costo is None or costo < mejor_costo:
            mejor, mejor_costo = grupos, costo
    return mejor


def main():
    textos = dict(LOCUCIONES)
    t = 0.0
    escenas, voces, subtitulos = [], [], []
    for idx, (eid, img, ids, silencio) in enumerate(ESCENAS):
        inicio_escena = t
        t += silencio
        for j, lid in enumerate(ids):
            wav = VOZ / f"{lid}.wav"
            partes = textos[lid].split("|")
            tramos, dur = tramos_de_voz(wav, len(partes))
            voces.append({"id": lid, "src": f"voz/{lid}.wav", "inicio": round(t, 3), "duracion": round(dur, 3)})
            for parte, (a, b) in zip(partes, tramos):
                palabras = parte.split()
                pesos = [peso(p) for p in palabras]
                escala = (b - a) / sum(pesos)
                tiempos, cursor = [], t + a
                for p, w in zip(palabras, pesos):
                    tiempos.append({"texto": p, "inicio": round(cursor, 3), "fin": round(cursor + w * escala, 3)})
                    cursor += w * escala
                k = 0
                for g in dividir(palabras):
                    pal = tiempos[k : k + len(g)]
                    k += len(g)
                    subtitulos.append({
                        "id": f"s{len(subtitulos) + 1:02d}",
                        "locucion": lid,
                        "texto": " ".join(g),
                        "inicio": pal[0]["inicio"],
                        "fin": pal[-1]["fin"],
                        "palabras": pal,
                    })
            t += dur + (PAUSA_ENTRE_FRASES if j < len(ids) - 1 else 0)
        t += COLA_FINAL if idx == len(ESCENAS) - 1 else COLA_ESCENA
        escenas.append({"id": eid, "imagen": f"imagenes/{img}", "inicio": round(inicio_escena, 3), "duracion": round(t - inicio_escena, 3)})

    # Los subtítulos se quedan en pantalla hasta el siguiente (máx. 0,6 s de cola)
    for a, b in zip(subtitulos, subtitulos[1:]):
        a["fin"] = round(min(b["inicio"], a["fin"] + 0.6), 3)
    subtitulos[-1]["fin"] = round(subtitulos[-1]["fin"] + 0.8, 3)

    def palabra(texto_buscado, lid):
        for s in subtitulos:
            if s["locucion"] != lid:
                continue
            for p in s["palabras"]:
                if p["texto"].lower().startswith(texto_buscado):
                    return p["inicio"]
        raise KeyError(texto_buscado)

    # Momentos clave que usan las animaciones de ambos proyectos
    marcas = {
        "rayo": palabra("rayo", "l3"),
        "partio": palabra("partió", "l3"),
        "clavicula": palabra("clavícula", "l4"),
        "corte": palabra("corte", "l4"),
        "sola": palabra("sola", "l4"),
        "regla": palabra("si", "l5"),
        "camino": palabra("caminó", "l6"),
        "noveno": palabra("noveno", "l7"),
        "encontraron": palabra("encontraron", "l7"),
        "pueblo": palabra("pueblo", "l7"),
        "noventaydos": palabra("92", "l8"),
        "una": palabra("una.", "l8"),
        "biologa": palabra("bióloga", "l9"),
    }
    marcas = {k: round(v, 3) for k, v in marcas.items()}

    # Descripciones ambientales en pantalla: [texto, inicio, duración]
    ambiente = [
        ["viento", 0.3, 3.2],
        ["trueno lejano", 3.9, 3.2],
        ["lluvia sobre el fuselaje", escenas[1]["inicio"] + 0.4, 3.6],
        ["trueno", marcas["rayo"] - 0.1, 2.4],
        ["silencio", escenas[2]["inicio"] + 0.1, 1.6],
        ["insectos y aves de la selva", escenas[2]["inicio"] + 2.2, 4.0],
        ["agua que corre", escenas[3]["inicio"] + 0.3, 3.8],
        ["pasos en el agua", marcas["camino"] - 0.2, 3.0],
        ["remos en el río", escenas[4]["inicio"] + 0.3, 3.4],
        ["grillos al atardecer", marcas["pueblo"] - 0.6, 2.4],
        ["viento suave", escenas[5]["inicio"] + 0.3, 2.6],
    ]
    ambiente = [{"texto": a, "inicio": round(b, 3), "duracion": round(c, 3)} for a, b, c in ambiente]

    total = round(t, 3)
    salida = {
        "fps": FPS,
        "ancho": 1080,
        "alto": 1920,
        "duracion": total,
        "escenas": escenas,
        "voces": voces,
        "subtitulos": subtitulos,
        "marcas": marcas,
        "ambiente": ambiente,
    }
    (RAIZ / "linea-de-tiempo.json").write_text(json.dumps(salida, ensure_ascii=False, indent=2))
    print(f"Duración total {total:.2f} s, {len(subtitulos)} subtítulos")
    for e in escenas:
        print(f"  {e['id']:10s} {e['inicio']:6.2f} → {e['inicio'] + e['duracion']:6.2f}")
    for s in subtitulos:
        print(f"  {s['inicio']:6.2f}-{s['fin']:6.2f}  {s['texto']}")
    print(marcas)


if __name__ == "__main__":
    main()
