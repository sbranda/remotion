"""Construye shared/linea-de-tiempo.json (reel de las máscaras de plomo) a partir de las locuciones en shared/voz/.

Cada frase del guion se divide en partes donde la voz hace pausa (se detectan
con silencedetect de ffmpeg) y cada parte se reparte en subtítulos cortos. Las
palabras se sincronizan en proporción a sus letras dentro de cada parte.

Uso: python3 shared/scripts/construir_linea_de_tiempo.py
"""
import json
import sys
import re
import subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
VOZ = RAIZ / "voz"

# id, texto en pantalla (puede diferir de lo que lee la voz), partes separadas por "|"
LOCUCIONES = [
    ("l1", "En agosto de 1966,|un chico remontaba un barrilete en un cerro de Brasil."),
    ("l2", "Y entre el pasto, encontró dos cuerpos…|con máscaras de plomo."),
    ("l3", "Eran Manoel Pereira da Cruz y Miguel José Viana.|Dos técnicos en electrónica."),
    ("l4", "Tres días antes habían salido de Campos dos Goytacazes.|Dijeron que iban a comprar materiales."),
    ("l5", "En un bar compraron agua.|La moza recordó que uno miraba el reloj todo el tiempo."),
    ("l6", "Los encontraron en el Morro do Vintém.|Acostados, de traje y con piloto."),
    ("l7", "Sobre los ojos, máscaras de plomo hechas a mano.|Ni una herida.|Ni señales de pelea."),
    ("l8", "Al lado, una botella vacía, dos toallas mojadas…|y una libreta."),
    ("l9", "Con una nota.|16:30: estar en el lugar indicado.|18:30: tomar las cápsulas.|Después del efecto,|proteger metales. Esperar la señal.|Máscara."),
    ("l10", "Nunca se supo de qué murieron.|Y un diario publicó que esa noche, un vecino vio una luz naranja sobre el cerro."),
    ("l11", "Un amigo contó que estaban en un grupo que buscaba hacer contacto con seres de otro mundo."),
    ("l12", "¿Qué señal estaban esperando?|Casi 60 años después…|nadie lo sabe."),
]

# Escenas: id, imagen, locuciones que contiene, silencio antes de la primera voz
ESCENAS = [
    ("barrilete", "02-barrilete.jpg", ["l1"], 0.6),
    ("gancho", "01-mascaras.jpg", ["l2"], 0.2),
    ("tecnicos", "03-tecnicos.jpg", ["l3"], 0.9),
    ("ruta", "04-ruta.jpg", ["l4"], 0.3),
    ("bar", "05-bar.jpg", ["l5"], 0.3),
    ("cerro", "06-cerro.jpg", ["l6"], 0.5),
    ("mascaras", "01-mascaras.jpg", ["l7"], 0.4),
    ("objetos", "01-mascaras.jpg", ["l8"], 0.3),
    ("nota", "01-mascaras.jpg", ["l9"], 0.4),
    ("luz", "07-luz.jpg", ["l10"], 0.6),
    ("grupo", "08-taller.jpg", ["l11"], 0.3),
    ("cierre", "01-mascaras.jpg", ["l12"], 0.6),
]
# Versión "Misterio" (python3 ... misterio): arranca con las máscaras y la nota
MISTERIO = "misterio" in sys.argv
if MISTERIO:
    LOCUCIONES += [
        ("m0", "Dos hombres aparecieron muertos con máscaras de plomo…|y una nota que nadie pudo explicar."),
        ("m2", "Y entre el pasto, los encontró."),
    ]
    ESCENAS = [
        ("gancho", "01-mascaras.jpg", ["m0"], 0.15),
        ("barrilete", "02-barrilete.jpg", ["l1", "m2"], 0.3),
    ] + ESCENAS[2:]
    ESCENAS[2] = ("tecnicos", "03-tecnicos.jpg", ["l3"], 0.5)

# Cómo se agrupan las escenas en capítulos (barra de progreso de arriba)
CAPITULOS = [
    ("hallazgo", ["gancho", "barrilete"] if MISTERIO else ["barrilete", "gancho"]),
    ("quienes", ["tecnicos", "ruta", "bar"]),
    ("escena", ["cerro", "mascaras", "objetos"]),
    ("nota", ["nota"]),
    ("misterio", ["luz", "grupo"]),
    ("cierre", ["cierre"]),
]
PAUSA_ENTRE_FRASES = 0.5
COLA_ESCENA = 0.25
COLA_FINAL = 3.2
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


HABLADO = {"1966,": "milnovecientossesentayseis", "16:30:": "dieciséisytreinta", "18:30:": "dieciochoytreinta", "60": "sesenta"}


def peso(palabra):
    palabra = HABLADO.get(palabra, palabra)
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

    # Momentos clave que usan las animaciones
    marcas = {
        "mascaras": palabra("máscaras", "m0" if MISTERIO else "l2"),
        "manoel": palabra("manoel", "l3"),
        "miguel": palabra("miguel", "l3"),
        "tecnicos": palabra("dos", "l3"),
        "reloj": palabra("reloj", "l5"),
        "traje": palabra("traje", "l6"),
        "herida": palabra("ni", "l7"),
        "botella": palabra("botella", "l8"),
        "toallas": palabra("dos", "l8"),
        "libreta": palabra("libreta", "l8"),
        "n1": palabra("16:30", "l9"),
        "n2": palabra("18:30", "l9"),
        "n3": palabra("después", "l9"),
        "n4": palabra("esperar", "l9"),
        "n5": palabra("máscara.", "l9"),
        "diario": palabra("diario", "l10"),
        "luz": palabra("luz", "l10"),
        "nadie": palabra("nadie", "l12"),
    }
    # "Ni señales" es el segundo "ni" de l7
    nis = [p["inicio"] for s in subtitulos if s["locucion"] == "l7" for p in s["palabras"] if p["texto"].lower() == "ni"]
    marcas["pelea"] = nis[1]
    if MISTERIO:
        marcas["nota"] = palabra("nota", "m0")
    marcas = {k: round(v, 3) for k, v in marcas.items()}
    esc_por_id = {e["id"]: e for e in escenas}
    capitulos = []
    for cid, ids in CAPITULOS:
        ini = esc_por_id[ids[0]]["inicio"]
        fin = esc_por_id[ids[-1]]["inicio"] + esc_por_id[ids[-1]]["duracion"]
        capitulos.append({"id": cid, "inicio": round(ini, 3), "duracion": round(fin - ini, 3)})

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
        "capitulos": capitulos,
    }
    (RAIZ / ("linea-de-tiempo-misterio.json" if MISTERIO else "linea-de-tiempo.json")).write_text(json.dumps(salida, ensure_ascii=False, indent=2))
    print(f"Duración total {total:.2f} s, {len(subtitulos)} subtítulos")
    for e in escenas:
        print(f"  {e['id']:10s} {e['inicio']:6.2f} → {e['inicio'] + e['duracion']:6.2f}")
    for s in subtitulos:
        print(f"  {s['inicio']:6.2f}-{s['fin']:6.2f}  {s['texto']}")
    print(marcas)


if __name__ == "__main__":
    main()
