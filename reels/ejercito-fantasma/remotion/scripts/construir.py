"""Arma la línea de tiempo del reel "El Ejército Fantasma" (23rd Headquarters Special Troops, 1944-1945) y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.9 -o public/voz/lN.wav
(lineas.txt tiene los años escritos en letras para que la voz los lea bien; acá se vuelven a escribir con
números para la pantalla). Cada locución se parte donde la voz hace pausa (silencedetect de ffmpeg)
y, dentro de cada parte, las palabras se reparten según sus sílabas.

Uso: python3 scripts/construir.py        (reel largo: src/linea-de-tiempo.json y public/audio/ambiente.wav)
     python3 scripts/construir.py 90     (versión de ~90 s: voz90/, src/linea-de-tiempo-90.json, public/audio/ambiente-90.wav)
"""
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
CORTO = len(sys.argv) > 1 and sys.argv[1] == "90"
VOZ = RAIZ / ("public/voz90" if CORTO else "public/voz")
SUF = "-90" if CORTO else ""
FPS = 30

_TTS = dict(l.split("|", 1) for l in (VOZ / "lineas.txt").read_text().strip().splitlines())
_EN_PANTALLA = [("mil novecientos cuarenta y cuatro", "1944"), ("mil novecientos cuarenta y cinco", "1945"), ("Mil cien", "1.100")]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = re.sub(dicho, visto, t, flags=re.I)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 4), 1.0), ("quien", L(5, 10), 0.7), ("idea", L(11, 15), 0.7), ("paso1", L(16, 21), 0.6), ("paso2", L(22, 26), 0.6),
    ("paso3", L(27, 32), 0.6), ("paso4", L(33, 36), 0.6), ("bici", L(37, 39), 0.8), ("rin", L(40, 44), 0.7), ("secreto", L(45, 48), 0.7),
    ("final", L(49, 51), 0.8),
]
PAUSA = 0.7
PAUSAS_LARGAS = {"l2": 0.1, "l3": 0.3, "l4": 0.4, "l9": 0.2, "l10": 0.3, "l12": 0.2, "l14": 0.2, "l19": 0.2, "l21": 0.2, "l26": 0.2, "l31": 0.2, "l32": 0.2, "l36": 0.2, "l39": 0.4, "l43": 0.2, "l44": 0.3, "l46": 0.2, "l48": 0.2, "l50": 0.3, "l51": 0.5}
EXTRA = {"gancho": 0.6, "quien": 0.5, "idea": 0.4, "paso1": 0.5, "paso2": 0.4, "paso3": 0.5, "paso4": 0.5, "bici": 0.8, "rin": 0.7, "secreto": 0.6}
COLA_FINAL = 4.0
if CORTO:
    ESCENAS = [
        ("gancho", L(1, 4), 0.6), ("quien", L(5, 7), 0.25), ("idea", L(8, 10), 0.25), ("paso1", L(11, 12), 0.25), ("paso2", L(13, 14), 0.25),
        ("paso3", L(15, 17), 0.25), ("paso4", L(18, 19), 0.25), ("rin", L(20, 23), 0.25), ("secreto", L(24, 25), 0.25), ("final", L(26, 27), 0.3),
    ]
    PAUSA = 0.3
    PAUSAS_LARGAS = {"l3": 0.15, "l4": 0.2, "l23": 0.15, "l27": 0.25}
    EXTRA = {"gancho": 0.1, "paso1": 0.1, "paso3": 0.1, "rin": 0.2, "secreto": 0.1}
SILABAS_ESPECIALES = {"1944": 10, "1945": 10, "1100": 3}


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
        t += PAUSAS_LARGAS.get(vid, 0)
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
            for k2 in range(i0, i1):
                dd = (b - a) * pesos[k2] / tot
                palabras.append({"texto": ps[k2], "inicio": round(t + acc, 3), "fin": round(t + acc + dd, 3), "voz": vid})
                if re.search(r"[.:;?!…]$", ps[k2]) or k2 == i1 - 1:
                    palabras[-1]["finFrase"] = True
                acc += dd
        voces.append({"id": vid, "src": f"{VOZ.name}/{vid}.wav", "inicio": round(t, 3), "duracion": round(d, 3)})
        t += d
    t += 0.25 + EXTRA.get(esc, 0)
    escenas.append({"id": esc, "inicio": round(inicio, 3), "duracion": round(t - inicio, 3)})
fin_voz = voces[-1]["inicio"] + voces[-1]["duracion"]
duracion = round(t + COLA_FINAL, 3)
escenas[-1]["duracion"] = round(duracion - escenas[-1]["inicio"], 3)


def marca(texto, voz, n=1):
    """Inicio de la n-ésima palabra de la locución que empieza con `texto` (ojo: compara por prefijo)."""
    for p in palabras:
        if p["voz"] == voz and p["texto"].lower().strip("¿?¡!.,…:").startswith(texto):
            n -= 1
            if n == 0:
                return p["inicio"]
    raise KeyError(f"{texto} en {voz}")




# momentos clave (nombre -> (palabra, locución, n-ésima))
CLAVES = {
    "largavista": ("largavista", "l1"), "cientos": ("cientos", "l1"), "motores": ("motores", "l2"), "radio2": ("radio", "l2"), "nadie3": ("nadie", "l3"), "goma4": ("goma", "l4"), "artistas4": ("artistas", "l4"),
    "pasó": ("pasó", "l5"), "aliados": ("aliados", "l6"), "nazis6": ("nazis", "l6"), "rara": ("rara", "l7"), "mil": ("1.100", "l8"), "pintores": ("pintores", "l8"), "diseñadores": ("diseñadores", "l8"), "escenógrafos": ("escenógrafos", "l8"),
    "pelear": ("pelear", "l9"), "engañar": ("engañar", "l9"), "llamaron": ("llamaron", "l10"), "fantasma": ("fantasma", "l10"),
    "simple": ("simple", "l11"), "enorme": ("enorme", "l12"), "nada": ("nada", "l12"), "equivocado": ("equivocado", "l13"), "verdad14": ("verdad", "l14"), "otro14": ("otro", "l14"), "cuatro15": ("cuatro", "l15"),
    "paso1": ("paso", "l16"), "ojos": ("ojos", "l16"), "inflaban": ("inflaban", "l17"), "castillo": ("castillo", "l17"), "siete": ("siete", "l18"), "elefantes": ("elefantes", "l18"), "goma19": ("goma", "l19"), "persona": ("persona", "l19"),
    "topadoras": ("topadoras", "l20"), "huellas": ("huellas", "l20"), "avión": ("avión", "l21"), "real21": ("real", "l21"),
    "paso2": ("paso", "l22"), "oídos": ("oídos", "l22"), "grabaron": ("grabaron", "l23"), "noche24": ("noche", "l24"), "parlantes24": ("parlantes", "l24"), "lejos": ("lejos", "l25"), "lado26": ("lado", "l26"), "entero": ("entero", "l26"),
    "paso3": ("paso", "l27"), "radio27": ("radio", "l27"), "escuchaban": ("escuchaban", "l28"), "falsos29": ("falsos", "l29"), "operador": ("operador", "l30"), "telégrafo": ("telégrafo", "l30"), "firma": ("firma", "l30"),
    "cuatro31": ("cuatro", "l31"), "puntitos": ("puntitos", "l31"), "copiaban": ("copiaban", "l32"), "sospechara": ("sospechara", "l32"),
    "paso4": ("paso", "l33"), "actuar": ("actuar", "l33"), "pintaban": ("pintaban", "l34"), "números": ("números", "l34"), "parches": ("parches", "l35"), "mangas": ("mangas", "l35"), "bares": ("bares", "l36"), "espías": ("espías", "l36"),
    "bicicleta": ("bicicleta", "l37"), "campamento": ("campamento", "l37"), "increíble": ("increíble", "l38"), "levantando": ("levantando", "l38"), "dijo39": ("dijo", "l39"), "fuertes": ("fuertes", "l39"),
    "engaño40": ("engaño", "l40"), "rin": ("rin", "l40"), "divisiones": ("divisiones", "l41"), "miles": ("miles", "l41"), "cientos42": ("cientos", "l42"), "vigilaron": ("vigilaron", "l43"), "cruzó": ("cruzó", "l43"), "norte": ("norte", "l43"), "vidas": ("vidas", "l44"),
    "nadie45": ("nadie", "l45"), "secreto46": ("secreto", "l46"), "cincuenta": ("cincuenta", "l46"), "medalla": ("medalla", "l47"), "congreso": ("congreso", "l47"), "poquitos": ("poquitos", "l48"),
    "artistas49": ("artistas", "l49"), "goma49": ("goma", "l49"), "pintura49": ("pintura", "l49"), "parlantes49": ("parlantes", "l49"), "fijate": ("fijate", "l50"), "goma51": ("goma", "l51"),
}
if CORTO:
    # mismas claves que el reel largo, para reusar las escenas; lo que no se dice apunta a la palabra donde esa parte se oculta
    CLAVES = {
        "largavista": ("largavista", "l1"), "cientos": ("cientos", "l1"), "motores": ("motores", "l2"), "radio2": ("radio", "l2"), "nadie3": ("nadie", "l3"), "goma4": ("goma", "l4"), "artistas4": ("artistas", "l4"),
        "pasó": ("en", "l5"), "aliados": ("contra", "l5"), "nazis6": ("nazis", "l5"), "rara": ("rara", "l5"), "mil": ("1.100", "l6"), "pintores": ("artistas", "l6"), "diseñadores": ("artistas", "l6"), "escenógrafos": ("pelear", "l7"),
        "pelear": ("pelear", "l7"), "engañar": ("engañar", "l7"), "llamaron": ("llamaron", "l7"), "fantasma": ("fantasma", "l7"),
        "simple": ("querían", "l8"), "enorme": ("enorme", "l8"), "nada": ("nada", "l8"), "equivocado": ("así", "l9"), "verdad14": ("verdad", "l9"), "otro14": ("otro", "l9"), "cuatro15": ("cuatro", "l10"),
        "paso1": ("paso", "l11"), "ojos": ("paso", "l11"), "inflaban": ("inflaban", "l11"), "castillo": ("castillo", "l11"), "siete": ("avión", "l12"), "elefantes": ("avión", "l12"), "goma19": ("avión", "l12"), "persona": ("avión", "l12"),
        "topadoras": ("avión", "l12"), "huellas": ("avión", "l12"), "avión": ("avión", "l12"), "real21": ("reales", "l12"),
        "paso2": ("paso", "l13"), "oídos": ("paso", "l13"), "grabaron": ("noche", "l13"), "noche24": ("noche", "l13"), "parlantes24": ("parlantes", "l13"), "lejos": ("lejos", "l14"), "lado26": ("como", "l14"), "entero": ("entero", "l14"),
        "paso3": ("paso", "l15"), "radio27": ("radio", "l15"), "escuchaban": ("mandaban", "l15"), "falsos29": ("falsos", "l15"), "operador": ("operador", "l16"), "telégrafo": ("telégrafo", "l16"), "firma": ("firma", "l16"),
        "cuatro31": ("y", "l17"), "puntitos": ("y", "l17"), "copiaban": ("copiaban", "l17"), "sospechara": ("sospechara", "l17"),
        "paso4": ("paso", "l18"), "actuar": ("actuar", "l18"), "pintaban": ("números", "l18"), "números": ("números", "l18"), "parches": ("parches", "l18"), "mangas": ("mangas", "l18"), "bares": ("bares", "l19"), "espías": ("espías", "l19"),
        "bicicleta": ("engaño", "l20"), "campamento": ("engaño", "l20"), "increíble": ("engaño", "l20"), "levantando": ("engaño", "l20"), "dijo39": ("engaño", "l20"), "fuertes": ("engaño", "l20"),
        "engaño40": ("engaño", "l20"), "rin": ("rin", "l20"), "divisiones": ("divisiones", "l21"), "miles": ("divisiones", "l21"), "cientos42": ("cientos", "l21"), "vigilaron": ("vigilaron", "l22"), "cruzó": ("cruzó", "l22"), "norte": ("norte", "l22"), "vidas": ("vidas", "l23"),
        "nadie45": ("todo", "l24"), "secreto46": ("secreto", "l24"), "cincuenta": ("cincuenta", "l24"), "medalla": ("medalla", "l25"), "congreso": ("medalla", "l25"), "poquitos": ("oro", "l25"),
        "artistas49": ("artistas", "l26"), "goma49": ("goma", "l26"), "pintura49": ("pintura", "l26"), "parlantes49": ("parlantes", "l26"), "fijate": ("fijate", "l27"), "goma51": ("goma", "l27"),
    }
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = sorted(set(M[k] for k in ("nadie3", "artistas4", "engañar", "fantasma", "equivocado", "paso1", "siete", "paso2", "entero", "paso3", "firma", "copiaban", "paso4", "espías",
                         "levantando", "fuertes", "norte", "vidas", "secreto46", "medalla", "fijate")))
if CORTO:
    golpes = [g for g in golpes if g != M["levantando"]]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / f"src/linea-de-tiempo{SUF}.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1925)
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


def cuerda(t0, f, dur=0.6, vol=0.3, pan=0.0, brillo=0.5):
    """Cuerda punteada con armónicos que se apagan rápido, suena a banjo."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    s = sum((brillo ** (h - 1)) * np.sin(2 * np.pi * f * h * a) * np.exp(-a * (5 + 4 * h)) for h in range(1, 7))
    s += pasabajos(rng.standard_normal(d), 3) * np.exp(-a * 200) * 0.3
    s *= np.clip(a / 0.002, 0, 1) * np.clip((dur - a) / 0.04, 0, 1)
    mezclar(t0, s, vol, pan)


def chapoteo(t0, vol=0.25):
    """Pedazo de carne que cae al pasto: golpe húmedo."""
    d = int(0.18 * SR)
    a = np.arange(d) / SR
    s = pasabajos(rng.standard_normal(d), 18) * np.exp(-a * 35) * 3 + np.sin(2 * np.pi * (180 - 400 * a) * a) * np.exp(-a * 40)
    mezclar(t0, s, vol, rng.uniform(-0.6, 0.6))


def pajaro(t0, vol=0.08):
    for j in range(rng.integers(2, 4)):
        d = int(0.09 * SR)
        a = np.arange(d) / SR
        f = 3200 + 1400 * np.sin(np.pi * a / 0.09) + rng.uniform(-300, 300)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * a / 0.09)
        mezclar(t0 + j * 0.13, s, vol, 0.5)


def aleteo(t0, veces=4, vol=0.25):
    for j in range(veces):
        d = int(0.16 * SR)
        a = np.arange(d) / SR
        s = pasabajos(rng.standard_normal(d), 30) * np.sin(np.pi * a / 0.16) ** 2
        mezclar(t0 + j * 0.24, s * 3, vol, rng.uniform(-0.4, 0.4))


def arcada(t0, vol=0.35):
    """Sonido de vómito: gorgoteo grave con ruido."""
    dur = 0.9
    d = int(dur * SR)
    a = np.arange(d) / SR
    f = 110 + 40 * np.sin(2 * np.pi * 9 * a)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + pasabajos(rng.standard_normal(d), 6) * 0.8
    s *= (0.6 + 0.4 * np.sin(2 * np.pi * 13 * a)) * np.clip(a / 0.05, 0, 1) * np.clip((dur - a) / 0.3, 0, 1)
    mezclar(t0, pasabajos(s, 10), vol)


def motor(t0, t1, vol=0.12):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    if i1 - i0 < SR // 10:
        return
    a = np.arange(i1 - i0) / SR
    s = np.sign(np.sin(2 * np.pi * 62 * a)) * 0.4 + np.sin(2 * np.pi * 124 * a) * 0.5
    s = pasabajos(s + rng.standard_normal(len(a)) * 0.3, 12) * np.clip(a / 1.5, 0, 1) * np.clip((t1 - t0 - a) / 1.5, 0, 1)
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += s * vol


def zumbido(t0, t1, f=55, vol=0.2):
    """Pulso grave de misterio."""
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    if i1 - i0 < SR // 10:
        return
    a = np.arange(i1 - i0) / SR
    s = (np.sin(2 * np.pi * f * a) + 0.5 * np.sin(2 * np.pi * f * 1.5 * a)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * a))
    s *= np.clip(a / 1.0, 0, 1) * np.clip((t1 - t0 - a) / 0.8, 0, 1)
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += s * vol



def acordeon(t0, f, dur, vol=0.12, pan=0.0):
    """Nota de acordeón: dos lengüetas apenas desafinadas (el 'musette' francés)."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    s = 0
    for det in (1.0, 1.006):
        fase = 2 * np.pi * f * det * a
        s = s + np.sin(fase) + 0.5 * np.sin(2 * fase) + 0.3 * np.sin(3 * fase) + 0.15 * np.sin(4 * fase)
    s *= np.clip(a / 0.04, 0, 1) * np.clip((dur - a) / 0.08, 0, 1) * 0.35
    mezclar(t0, s, vol, pan)


def bajo(t0, f, vol=0.2):
    d = int(0.35 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * f * a) * np.exp(-a * 7), vol)


# vals musette en 3/4, re menor / la mayor
compas = 60 / 150 * 3
VALS = [(146.8, [293.7, 349.2, 440.0], [587.3, 523.3, 440.0, 349.2, 440.0, 587.3]),
        (110.0, [277.2, 329.6, 440.0], [554.4, 440.0, 329.6, 440.0, 554.4, 659.3]),
        (146.8, [293.7, 349.2, 440.0], [587.3, 698.5, 587.3, 440.0, 349.2, 293.7]),
        (110.0, [277.2, 329.6, 392.0], [329.6, 440.0, 554.4, 440.0, 329.6, 277.2])]


def vals(t0, t1, vol=0.12, melodia=True):
    x, k = t0, 0
    negra = compas / 3
    while x < t1 - compas:
        raiz, acorde, mel = VALS[k % 4]
        bajo(x, raiz, vol * 1.6)
        for j in (1, 2):
            for nota in acorde:
                acordeon(x + j * negra, nota, negra * 0.6, vol * 0.35, -0.2)
        if melodia:
            for j, nota in enumerate(mel):
                acordeon(x + j * negra / 2, nota, negra / 2 * 0.95, vol * 0.8, 0.2)
        x += compas
        k += 1


def sello_golpe(t0, vol=0.5):
    d = int(0.25 * SR)
    a = np.arange(d) / SR
    mezclar(t0, (np.sin(2 * np.pi * 90 * a) + pasabajos(rng.standard_normal(d), 8) * 0.8) * np.exp(-a * 30), vol)


def chuchu(t0, t1, vol=0.18):
    for x in np.arange(t0, t1, 0.32):
        d = int(0.2 * SR)
        a = np.arange(d) / SR
        mezclar(x, pasabajos(rng.standard_normal(d), 10) * np.exp(-a * 18) * 2, vol)


def silbato(t0, vol=0.2):
    d = int(1.1 * SR)
    a = np.arange(d) / SR
    f = 2400 + 120 * np.sign(np.sin(2 * np.pi * 22 * a))
    mezclar(t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(a / 0.02, 0, 1) * np.clip((1.1 - a) / 0.1, 0, 1), vol)


def monedas(t0, vol=0.15):
    for j in range(6):
        d = int(0.4 * SR)
        a = np.arange(d) / SR
        f = 2600 + rng.uniform(-500, 900)
        mezclar(t0 + j * 0.07, (np.sin(2 * np.pi * f * a) + 0.5 * np.sin(2 * np.pi * f * 2.7 * a)) * np.exp(-a * 12), vol, rng.uniform(-0.5, 0.5))




def redoble(t0, t1, vol=0.1, bpm=112):
    """Marcha militar: redoblante con rulo cada compás y bombo."""
    negra = 60 / bpm
    x, k = t0, 0
    while x < t1:
        d = int(0.12 * SR)
        a = np.arange(d) / SR
        golpe_ = (rng.standard_normal(d) * 0.7 + np.sin(2 * np.pi * 190 * a) * 0.5) * np.exp(-a * 38)
        mezclar(x, golpe_, vol * (1.0 if k % 2 == 0 else 0.6), 0.15)
        if k % 4 == 3:
            for j in range(1, 4):
                mezclar(x + j * negra / 4, golpe_ * 0.6, vol * 0.5, 0.15)
        if k % 2 == 0:
            bajo(x, 55, vol * 1.4)
        x += negra
        k += 1


def corneta(t0, notas, vol=0.1, dur=0.32):
    """Llamado de clarín."""
    for j, f in enumerate(notas):
        d = int(dur * SR)
        a = np.arange(d) / SR
        s = sum((0.6 ** (h - 1)) * np.sin(2 * np.pi * f * h * a) for h in range(1, 6))
        s *= np.clip(a / 0.03, 0, 1) * np.clip((dur - a) / 0.06, 0, 1) * 0.3
        mezclar(t0 + j * dur, s, vol, -0.1)


def inflar(t0, dur=1.6, vol=0.18):
    d = int(dur * SR)
    a = np.arange(d) / SR
    s = rng.standard_normal(d)
    s = s - pasabajos(s, 6)
    s *= np.clip(a / 0.2, 0, 1) * np.clip((dur - a) / 0.2, 0, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.4 * a) ** 2)
    mezclar(t0, s, vol)


def desinflar(t0, dur=1.2, vol=0.25):
    d = int(dur * SR)
    a = np.arange(d) / SR
    f = 380 * np.exp(-a * 1.2) + 60
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + (rng.standard_normal(d) - pasabajos(rng.standard_normal(d), 4)) * 0.6
    s *= np.clip(a / 0.02, 0, 1) * np.clip((dur - a) / 0.3, 0, 1)
    mezclar(t0, pasabajos(s, 3), vol)


def bip(t0, largo=0.08, vol=0.12):
    d = int(largo * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * 760 * a) * np.clip(a / 0.005, 0, 1) * np.clip((largo - a) / 0.005, 0, 1), vol, 0.3)


def morse(t0, t1, vol=0.08):
    x = t0
    while x < t1:
        l = 0.07 if rng.random() < 0.6 else 0.2
        bip(x, l, vol)
        x += l + (0.07 if rng.random() < 0.7 else 0.22)


def timbre(t0, vol=0.15):
    for j in range(2):
        d = int(0.5 * SR)
        a = np.arange(d) / SR
        mezclar(t0 + j * 0.18, (np.sin(2 * np.pi * 2900 * a) + 0.6 * np.sin(2 * np.pi * 4100 * a)) * np.exp(-a * 9), vol, -0.3)


def murmullo(t0, t1, vol=0.08):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    if i1 - i0 < SR // 10:
        return
    a = np.arange(i1 - i0) / SR
    s = pasabajos(rng.standard_normal(len(a)), 60) * 6 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * a) * np.sin(2 * np.pi * 1.9 * a))
    s *= np.clip(a / 0.8, 0, 1) * np.clip((t1 - t0 - a) / 0.8, 0, 1)
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += s * vol


E2 = E
redoble(0.4, M["nadie3"] - 0.2, 0.07)
motor(0.6, M["nadie3"], 0.1)
morse(M["radio2"], M["radio2"] + 1.2, 0.05)
zumbido(M["nadie3"], E2["quien"]["inicio"], 48, 0.14)
desinflar(M["goma4"] + 0.1, 1.2, 0.2)
corneta(E2["quien"]["inicio"] + 0.3, [392, 523.3, 659.3, 784, 659.3, 784], 0.08)
redoble(E2["quien"]["inicio"] + 2.4, E2["idea"]["inicio"], 0.06)
zumbido(E2["idea"]["inicio"], E2["paso1"]["inicio"], 52, 0.12)
redoble(E2["paso1"]["inicio"] + 0.2, E2["paso2"]["inicio"], 0.06)
inflar(M["inflaban"] - 0.1, 2.2, 0.16)
motor(M["topadoras"], M["avión"], 0.12)
motor(M["avión"] - 0.2, E2["paso2"]["inicio"], 0.08)
zumbido(E2["paso2"]["inicio"], E2["paso3"]["inicio"], 44, 0.12)
motor(M["parlantes24"], E2["paso3"]["inicio"] - 0.5, 0.2)
motor(M["lado26"], E2["paso3"]["inicio"] - 0.5, 0.18)
zumbido(E2["paso3"]["inicio"], E2["paso4"]["inicio"], 50, 0.1)
morse(M["falsos29"], M["falsos29"] + 2.0, 0.06)
for j in range(4):
    bip(M["puntitos"] + j * 0.16, 0.07, 0.14)
    bip(M["copiaban"] + j * 0.16, 0.07, 0.12)
redoble(E2["paso4"]["inicio"] + 0.2, M["bares"] - 0.3, 0.05)
FIN_BAR = E2.get("bici", E2["rin"])["inicio"]
murmullo(M["bares"] - 0.4, FIN_BAR, 0.08)
vals(M["bares"] - 0.4, FIN_BAR, 0.06)
if "bici" in E2:
    timbre(M["bicicleta"])
    vals(E2["bici"]["inicio"] + 0.4, E2["rin"]["inicio"], 0.08)
zumbido(E2["rin"]["inicio"], M["vidas"], 46, 0.14)
redoble(M["vidas"] - 0.2, E2["secreto"]["inicio"], 0.07)
zumbido(E2["secreto"]["inicio"], M["medalla"], 42, 0.14)
corneta(M["medalla"], [392, 523.3, 659.3, 784], 0.09, 0.38)
redoble(E2["final"]["inicio"] + 0.3, M["goma51"] - 0.2, 0.06)
desinflar(M["goma51"] + 0.2, 1.5, 0.28)
corneta(M["goma51"] + 1.8, [523.3, 659.3, 784, 1046.5], 0.08, 0.3)
for g in golpes:
    boom(g, 0.3)
boom(0.0, 0.6)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.3)
out *= np.clip((duracion - tt) / 1.2, 0, 1)[:, None]

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / f"public/audio/ambiente{SUF}.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
