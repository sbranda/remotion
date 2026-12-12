"""Arma la línea de tiempo del reel "Agloe, el pueblo de papel" y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.95 -o public/voz/lN.wav
(lineas.txt tiene los nombres escritos como suenan y los años en palabras para que la voz los lea bien;
acá se vuelven a escribir como se ven en pantalla). Cada locución se parte donde la voz hace pausa
(silencedetect de ffmpeg) y, dentro de cada parte, las palabras se reparten según sus sílabas.

Uso: python3 scripts/construir.py [2|3]   (escribe src/linea-de-tiempo[-N].json y public/audio/ambiente[-N].wav)
"""
import json
import sys
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
# "2" = versión con las imágenes de Gemini (gancho y cierre nuevos, voces en public/voz2)
# "3" = versión más clara (explica por qué la trampa dejó de servir y las dos versiones; voz más lenta, public/voz3)
VERSION = sys.argv[1] if len(sys.argv) > 1 else ""
V2 = VERSION in ("2", "3")
V3 = VERSION == "3"
CARPETA = f"voz{VERSION}"
SUFIJO = f"-{VERSION}" if VERSION else ""
VOZ = RAIZ / "public" / CARPETA
FPS = 30

_TTS = dict(l.split("|", 1) for l in (VOZ / "lineas.txt").read_text().strip().splitlines())
_EN_PANTALLA = [
    ("Oto Líndberg", "Otto Lindberg"), ("Érnest Álpers", "Ernest Alpers"), ("Yéneral Dráfting", "General Drafting"),
    ("Rand Mac Náli", "Rand McNally"), ("Áglou", "Agloe"), ("Éso", "Esso"), ("Lodch", "Lodge"),
    ("O, ge, ele,", "O, G, L,"), ("E, a,", "E, A,"), ("mil novecientos treinta", "1930"), ("dos mil catorce", "2014"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = t.replace(dicho, visto)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", ["l1", "l2", "l3"], 0.4),
    ("mapas", ["l4", "l5", "l6"], 0.8),
    ("cartografos", ["l7", "l8", "l9"], 0.8),
    ("problema", ["l10", "l11", "l12", "l13"], 0.8),
    ("trampa", ["l14"], 0.8),
    ("paso1", ["l15"], 0.8),
    ("paso2", ["l16", "l17", "l18"], 0.8),
    ("paso3", ["l19", "l20"], 0.8),
    ("paso4", ["l21", "l22", "l23"], 0.8),
    ("sorpresa", ["l24", "l25", "l26", "l27"], 0.8),
    ("respuesta", ["l28", "l29", "l30"] + (["l44"] if V3 else []), 0.8),
    ("almacen", ["l31", "l32", "l33", "l34"], 0.8),
    ("dudas", ["l35", "l36"], 0.8),
    ("lodge", ["l37", "l38"], 0.8),
    ("hoy", ["l39", "l40"], 0.8),
    ("final", ["l41", "l42", "l43"], 0.8),
]
PAUSA = 0.85 if V3 else 0.75
EXTRA = {"gancho": 0.6, "trampa": 1.0, "paso2": 1.4, "paso3": 0.8, "paso4": 1.0, "sorpresa": 1.0, "respuesta": 0.8, "almacen": 1.0, "dudas": 0.6, "lodge": 1.0, "hoy": 1.0}
COLA_FINAL = 3.0
SILABAS_ESPECIALES = {"1930": 7, "2014": 5, "gps": 3, "mcnally": 3, "agloe": 2, "lodge": 1, "esso": 2, "g": 1, "l": 2, "drafting": 3, "general": 3}


def dur(wav):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)], capture_output=True, text=True)
    return float(out.stdout)


def silencios(wav):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", "silencedetect=n=-35dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    return list(zip(ini, fin))


def silabas(palabra):
    limpia = re.sub(r"[^\wáéíóúüñ]", "", palabra.lower())
    if limpia in SILABAS_ESPECIALES:
        return SILABAS_ESPECIALES[limpia]
    return max(1, len(re.findall(r"[aeiouáéíóúü]+", limpia)))


t = 0.0
escenas, voces, palabras = [], [], []
textos = dict(LOCUCIONES)
for esc, ids, antes in ESCENAS:
    inicio = t
    t += antes
    for k, vid in enumerate(ids):
        if k:
            t += PAUSA
        wav = VOZ / f"{vid}.wav"
        d = dur(wav)
        ps = textos[vid].replace("|", " ").split()
        pesos = [silabas(p) + 0.6 for p in ps]
        acum = np.cumsum([0] + pesos) / sum(pesos)
        cortes = [i + 1 for i, p in enumerate(ps[:-1]) if re.search(r"[,.:;?!…]$", p)]
        sil = [s for s in silencios(wav) if 0.15 < s[0] < d - 0.25]
        usados, pares = set(), []
        for s0, s1 in sil:
            fr = (s0 + s1) / 2 / d
            cand = [c for c in cortes if c not in usados and (not pares or c > pares[-1][0])]
            if not cand:
                continue
            c = min(cand, key=lambda c: abs(acum[c] - fr))
            if abs(acum[c] - fr) < 0.18:
                usados.add(c)
                pares.append((c, s0, s1))
        tramos = []
        i0, t0 = 0, 0.02
        for c, s0, s1 in pares:
            tramos.append((i0, c, t0, s0))
            i0, t0 = c, s1
        tramos.append((i0, len(ps), t0, d - 0.05))
        for i0, i1, a, b in tramos:
            tot = sum(pesos[i0:i1])
            acc = a
            for k in range(i0, i1):
                dd = (b - a) * pesos[k] / tot
                palabras.append({"texto": ps[k], "inicio": round(t + acc, 3), "fin": round(t + acc + dd, 3), "voz": vid})
                if re.search(r"[.:;?!…]$", ps[k]) or k == i1 - 1:
                    palabras[-1]["finFrase"] = True
                acc += dd
        voces.append({"id": vid, "src": f"{CARPETA}/{vid}.wav", "inicio": round(t, 3), "duracion": round(d, 3)})
        t += d
    t += 0.25 + EXTRA.get(esc, 0)
    escenas.append({"id": esc, "inicio": round(inicio, 3), "duracion": round(t - inicio, 3)})
fin_voz = voces[-1]["inicio"] + voces[-1]["duracion"]
duracion = round(t + COLA_FINAL, 3)
escenas[-1]["duracion"] = round(duracion - escenas[-1]["inicio"], 3)


def limpio(p):
    return p["texto"].lower().strip("¿?¡!.,…:")


def marca(texto, voz, n=1):
    """Inicio de la n-ésima palabra de la locución que empieza con `texto`; con "=" adelante compara la palabra entera."""
    exacta = texto.startswith("=")
    texto = texto.lstrip("=")
    for p in palabras:
        if p["voz"] == voz and (limpio(p) == texto if exacta else limpio(p).startswith(texto)):
            n -= 1
            if n == 0:
                return p["inicio"]
    raise KeyError(f"{texto} en {voz}")


# momentos clave (nombre -> (palabra, locución, n-ésima))
CLAVES = {
    "nunca": ("nunca", "l1"), "dibujó": ("dibujó", "l2"), "apareció": ("apareció", "l2"), "agloe": ("agloe", "l3"), "real": ("real", "l3"),
    "cien": ("cien", "l4"), "auto": ("auto", "l4"), "papel": ("papel", "l4"), "gps": ("gps", "l5"), "volante": ("volante", "l5"),
    "esso": ("esso", "l6"), "regalaban": ("regalaban", "l6"), "nafta": ("nafta", "l6"),
    "drafting": ("general", "l7"), "otto": ("otto", "l8"), "ernest": ("ernest", "l8"), "cartógrafos": ("cartógrafos", "l9"), "dibujan": ("dibujan", "l9"),
    "problema": ("problema", "l10"), "hacer": ("hacer", "l11"), "recorrer": ("recorrer", "l11"), "medir": ("medir", "l11"), "anotar": ("anotar", "l11"),
    "copiar": ("copiar", "l12"), "hoja": ("hoja", "l12"), "calcás": ("calcás", "l12"), "listo": ("listo", "l12"), "demostrás": ("demostrás", "l13"),
    "trampa": ("trampa", "l14"), "paso": ("paso", "l14"),
    "nada": ("nada", "l15"), "cruce": ("cruce", "l15"), "montañas": ("montañas", "l15"),
    "puntito": ("puntito", "l16"), "existía": ("existía", "l16"), "iniciales": ("iniciales", "l17"),
    "o": ("=o", "l17"), "g": ("=g", "l17"), "l": ("=l", "l17"), "otto2": ("otto", "l17"), "e": ("=e", "l17"), "a": ("=a", "l17"), "ernest2": ("ernest", "l17"),
    "mezclaron": ("mezclaron", "l18"), "agloe18": ("agloe", "l18"),
    "esperaron": ("esperaron", "l19"), "inventado": ("inventado", "l20"), "ningún": ("ningún", "l20"), "nadie": ("nadie", "l20"),
    "otro": ("otro", "l21"), "prueba": ("prueba", "l21"), "copiado": ("copiado", "l21"),
    "palabra": ("palabra", "l22"), "compañero": ("compañero", "l22"), "copió": ("copió", "l22"), "trampa23": ("trampa", "l23"), "muchos": ("muchos", "l23"),
    "pasó": ("pasó", "l24"), "rand": ("rand", "l25"), "agloe25": ("agloe", "l25"), "mismo": ("mismo", "l26"), "cruce26": ("cruce", "l26"),
    "agarramos": ("agarramos", "l27"), "quejaron": ("quejaron", "l27"),
    "increíble": ("increíble", "l28"), "copiado29": ("copiado", "l29"), "existía29": ("existía", "l29"), "papeles": ("papeles", "l30"), "municipio": ("municipio", "l30"),
    "versión": ("versión", "l31"), "vio": ("vio", "l32"), "fue": ("fue", "l32"), "abrió": ("abrió", "l32"), "nombre33": ("nombre", "l33"), "almacén33": ("almacén", "l33"),
    "existir": ("existir", "l34"), "decía": ("decía", "l34"),
    "clara": ("clara", "l35"), "vecinos": ("vecinos", "l36"), "nunca36": ("nunca", "l36"),
    "comprobado": ("comprobado", "l37"), "1930": ("1930", "l37"), "pesca": ("pesca", "l37"), "lodge": ("lodge", "l37"),
    "mismo38": ("mismo", "l38"), "mapa38": ("mapa", "l38"), "realidad": ("realidad", "l38"),
    "desapareció": ("desapareció", "l39"), "campo": ("campo", "l39"), "granero": ("granero", "l39"), "ruta": ("ruta", "l39"),
    "noventa": ("noventa", "l40"), "2014": ("2014", "l40"), "oficial": ("oficial", "l40", 1),
    "novela": ("novela", "l41"), "ciudades": ("ciudades", "l41"), "mapa42": ("mapa", "l42"), "agloe42": ("agloe", "l42"),
    "puntito43": ("puntito", "l43"), "buscar": ("buscar", "l43"), "real43": ("real", "l43"),
}
if V2:
    CLAVES.update({
        "nunca": ("mentira", "l1"), "dibujó": ("inventaron", "l2"), "apareció": ("verdad", "l3"), "copiones": ("copiones", "l2"), "puntito1": ("puntito", "l1"),
        "mapa42": ("mapa", "l42"), "agloe42": ("puntitos", "l42"), "puntito43": ("trampa", "l43"), "buscar": ("agloe", "l43"), "real43": ("real", "l43"),
    })
if V3:
    CLAVES.update({
        "increíble": ("esperaba", "l28"), "copiado29": ("copiamos", "l29"), "existía29": ("existe", "l29"), "cierto": ("cierto", "l30"),
        "cualquiera": ("cualquiera", "l44"), "probaba": ("probaba", "l44"), "dos31": ("dos", "l31"), "versión": ("versiones", "l31"), "famosa": ("famosa", "l32"),
        "clara": ("comprobada", "l35"), "comprobado": ("comprobada", "l37"), "mismo38": ("misma", "l38"), "realidad": ("verdad", "l38"),
    })
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("nunca", "apareció", "agloe", "gps", "problema", "demostrás", "trampa", "puntito", "agloe18", "prueba", "copió", "agloe25",
                         "agarramos", "existía29", "almacén33", "nunca36", "1930", "realidad", "2014", "real43")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / f"src/linea-de-tiempo{SUFIJO}.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1930)
tt = np.arange(n) / SR
out = np.zeros((n, 2))
E = {e["id"]: e for e in escenas}


def env(t0, t1, ataque=0.5, caida=0.5):
    return np.clip((tt - t0) / ataque, 0, 1) * np.clip((t1 - tt) / caida, 0, 1)


def mezclar(t0, s, vol=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n or i0 < 0:
        return
    fin = min(n, i0 + len(s))
    out[i0:fin, 0] += s[: fin - i0] * vol * (1 - pan)
    out[i0:fin, 1] += s[: fin - i0] * vol * (1 + pan)


def pasabajos(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


def boom(t0, vol=1.0):
    d = int(2.2 * SR)
    a = np.arange(d) / SR
    f = 36 + 60 * np.exp(-a * 8)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a * 2.2) + rng.standard_normal(d) * np.exp(-a * 16) * 0.35
    mezclar(t0, s, vol)


def whoosh(t_pico, dur=0.7, vol=0.4):
    d = int(dur * SR)
    a = np.linspace(0, 1, d)
    r = rng.standard_normal(d)
    s = (pasabajos(r, 40) * (1 - a) + r * 0.3 * a) * np.sin(np.pi * np.clip(a / 0.7, 0, 1) * 0.5) ** 2 * np.clip((1 - a) / 0.3, 0, 1)
    s *= vol / np.abs(s).max()
    i0 = int((t_pico - dur * 0.7) * SR)
    pan = np.linspace(-1, 1, d)
    fin = min(n, i0 + d)
    out[i0:fin, 0] += (s * (1 - pan) / 2)[: fin - i0]
    out[i0:fin, 1] += (s * (1 + pan) / 2)[: fin - i0]


def papel(t0, vol=0.3, dur=0.8):
    """Mapa de papel que se despliega: crujidos cortos."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    r = rng.standard_normal(d)
    r = r - pasabajos(r, 6)
    golpecitos = (rng.random(d) < 0.0025).astype(float)
    crujido = np.convolve(golpecitos, np.exp(-np.arange(int(0.02 * SR)) / (0.004 * SR)), mode="same")
    s = r * (0.25 + crujido) * np.sin(np.pi * a / dur)
    mezclar(t0, s / (np.abs(s).max() + 1e-9), vol, rng.uniform(-0.4, 0.4))


def lapiz(t0, dur=0.7, vol=0.22):
    """Lápiz que raspa el papel."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    r = rng.standard_normal(d)
    r = r - pasabajos(r, 3)
    s = r * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * a)) * np.clip(a / 0.05, 0, 1) * np.clip((dur - a) / 0.1, 0, 1)
    mezclar(t0, s / np.abs(s).max(), vol)


def ding(t0, f0=1320, vol=0.18):
    d = int(1.2 * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * f0 * a) * np.exp(-a * 5) + 0.4 * np.sin(2 * np.pi * f0 * 2.01 * a) * np.exp(-a * 9)
    mezclar(t0, s, vol, rng.uniform(-0.3, 0.3))


def sello(t0, vol=0.6):
    d = int(0.5 * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * (90 + 60 * np.exp(-a * 40)) * a) * np.exp(-a * 14) + pasabajos(rng.standard_normal(d), 4) * np.exp(-a * 40) * 0.8
    mezclar(t0, s, vol)


def motor(t0, t1, vol=0.12):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    f = 38 + 4 * np.sin(2 * np.pi * 0.3 * a)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + 0.3 * pasabajos(rng.standard_normal(len(a)), 30)
    s = pasabajos(s, 40) * np.clip(a / 0.8, 0, 1) * np.clip((a[-1] - a) / 0.8, 0, 1)
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += s * vol


def pajaros(t0, t1, vol=0.07):
    x = t0
    while x < t1:
        d = int(0.25 * SR)
        a = np.arange(d) / SR
        f0 = 2800 + rng.integers(0, 1400)
        s = np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 14 * a)) * a) * np.sin(np.pi * a / 0.25) ** 2
        mezclar(x, s, vol, rng.uniform(-0.7, 0.7))
        x += 0.6 + rng.random() * 1.8


# colchón: acordes suaves, como de cuento con misterio, uno por escena
BASES = [[55, 82.4, 130.8, 164.8], [65.4, 98, 164.8], [58.3, 87.3, 146.8], [55, 82.4, 130.8], [49, 73.4, 116.5], [55, 82.4, 138.6], [61.7, 92.5, 146.8, 185],
         [55, 82.4, 130.8], [65.4, 98, 155.6], [46.2, 69.3, 110], [49, 73.4, 123.5], [65.4, 98, 164.8, 196], [51.9, 77.8, 123.5], [58.3, 87.3, 146.8],
         [55, 82.4, 130.8], [65.4, 98, 164.8, 196]]
colchon = np.zeros(n)
for k, e in enumerate(escenas):
    t0 = e["inicio"]
    t1 = escenas[k + 1]["inicio"] if k + 1 < len(escenas) else duracion + 1
    en = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    for f in BASES[k]:
        for det in (-0.25, 0.25):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += en * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
nivel = 0.13 + 0.2 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)
nivel *= np.clip((duracion - tt) / 1.4, 0, 1)
out += (colchon * nivel)[:, None]

# cajita de música (notas sueltas) en el gancho y el final
ESCALA = [523.3, 587.3, 659.3, 784, 880, 1046.5]
for t0, t1 in ((0.6, E["mapas"]["inicio"]), (E["final"]["inicio"] + 0.5, fin_voz + 2)):
    x = t0
    while x < t1:
        ding(x, ESCALA[rng.integers(0, len(ESCALA))], 0.09)
        x += 0.45 + rng.random() * 0.5

papel(0.2, 0.35, 1.2)
papel(M["papel"] - 0.2, 0.3)
papel(M["volante"] - 0.2, 0.3)
motor(M["auto"] - 0.3, E["cartografos"]["inicio"] + 0.3)
for k in ("dibujan", "anotar", "calcás", "puntito", "puntito43"):
    lapiz(M[k], 0.8)
papel(M["hoja"] - 0.1, 0.3)
for k in ("o", "g", "l", "e", "a"):
    ding(M[k], 1046.5 if k in "ogl" else 1318.5, 0.16)
for k in range(5):
    ding(M["agloe18"] + 0.08 * k, ESCALA[k], 0.12)
pajaros(E["paso1"]["inicio"], E["paso2"]["inicio"] + 1)
pajaros(E["almacen"]["inicio"] + 2, E["dudas"]["inicio"])
pajaros(E["hoy"]["inicio"], E["final"]["inicio"])
for k in ("copió", "agarramos", "existía29", "nunca36", "1930", "2014"):
    sello(M[k], 0.55)
boom(0.0, 0.7)
for g in golpes:
    boom(g, 0.35)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.3)
boom(fin_voz + 0.3, 0.8)

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / f"public/audio/ambiente{SUFIJO}.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
