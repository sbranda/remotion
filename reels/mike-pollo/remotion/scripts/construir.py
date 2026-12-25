"""Arma la línea de tiempo del reel "Mike, el pollo sin cabeza" (Colorado, 1945) y su ambiente sonoro.

Voz: Kokoro (ef_dora, velocidad 0.9), una locución por línea de public/voz/lineas.txt en public/voz/lN.wav.
lineas.txt tiene los años en letras y los nombres escritos como suenan; acá se vuelven a escribir bien para la pantalla.
Cada locución se parte donde la voz hace pausa (silencedetect de ffmpeg) y, dentro de cada parte, las palabras se reparten
según sus sílabas.

Uso: python3 scripts/construir.py   (escribe src/linea-de-tiempo.json y public/audio/ambiente.wav)
"""
import json
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
VOZ = RAIZ / "public/voz"
FPS = 30

_TTS = dict(l.split("|", 1) for l in (VOZ / "lineas.txt").read_text().strip().splitlines())
_EN_PANTALLA = [
    ("mil novecientos cuarenta y cinco", "1945"), ("mil novecientos cuarenta y siete", "1947"), ("Loid Ólsen", "Lloyd Olsen"),
    ("Loid", "Lloyd"), ("Maik", "Mike"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = t.replace(dicho, visto)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 4), 0.5), ("granja", L(5, 9), 0.6), ("pregunta", L(10, 10), 0.6), ("razon1", L(11, 13), 0.5), ("razon2", L(14, 15), 0.5),
    ("razon3", L(16, 17), 0.5), ("comida", L(18, 22), 0.6), ("gira", L(23, 26), 0.6), ("motel", L(27, 31), 0.8), ("secreto", L(32, 34), 0.8),
    ("final", L(35, 37), 0.7),
]
PAUSA = 0.5
PAUSAS_LARGAS = {"l2": 0.2, "l3": 0.1, "l4": 0.4, "l9": 0.4, "l13": 0.1, "l20": 0.1, "l22": 0.2, "l26": 0.2, "l28": 0.3, "l30": 0.5, "l31": 0.7, "l34": 0.5, "l36": 0.7, "l37": 0.4}
EXTRA = {"gancho": 0.6, "granja": 0.8, "pregunta": 0.4, "razon1": 0.7, "razon2": 0.6, "razon3": 0.7, "comida": 1.4, "gira": 0.6, "motel": 1.2, "secreto": 0.7}
COLA_FINAL = 5.5
SILABAS_ESPECIALES = {"1945": 10, "1947": 10, "mike": 1, "lloyd": 1}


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
    "cortan": ("cortan", "l1"), "cabeza1": ("cabeza", "l1"), "otro1": ("otro", "l1"), "levantas": ("levantás", "l1"), "pollo2": ("pollo", "l2"), "mike3": ("mike", "l3"),
    "dieciocho": ("dieciocho", "l3"), "sin3": ("sin", "l3"), "cuento": ("cuento", "l4"), "fotos": ("fotos", "l4"), "universidad": ("universidad", "l4"),
    "granja5": ("granja", "l5"), "año5": ("1945", "l5"), "lloyd6": ("lloyd", "l6"), "hacha6": ("hacha", "l6"), "golpe7": ("golpe", "l7"), "levanto": ("levantó", "l7"),
    "caminando": ("caminando", "l7"), "entendia": ("entendía", "l8"), "caja8": ("caja", "l8"), "dormir": ("dormir", "l8"), "abrio": ("abrió", "l9"), "vivo": ("vivo", "l9"),
    "como10": ("cómo", "l10"), "tres10": ("tres", "l10"),
    "cerebro11": ("cerebro", "l11"), "nuestro": ("nuestro", "l11"), "frente": ("frente", "l11"), "pollo12": ("pollo", "l12"), "atras12": ("atrás", "l12"), "cuello12": ("cuello", "l12"),
    "hacha13": ("hacha", "l13"), "llevo": ("llevó", "l13"), "dejo13": ("dejó", "l13"),
    "piloto": ("piloto", "l14"), "atras14": ("atrás", "l14"), "pensar": ("pensar", "l14"), "respirar": ("respirar", "l15"), "corazon": ("corazón", "l15"), "caerte": ("caerte", "l15"),
    "tenia": ("tenía", "l15"),
    "suerte": ("suerte", "l16"), "rodilla": ("rodilla", "l16"), "cascarita": ("cascarita", "l16"), "cuello17": ("cuello", "l17"), "tapon": ("tapón", "l17"), "justo": ("justo", "l17"),
    "problema": ("problema", "l18"), "come": ("come", "l18"), "leche": ("leche", "l19"), "gotita": ("gotita", "l19"), "garganta": ("garganta", "l19"), "jeringa20": ("jeringa", "l20"),
    "acordate20": ("acordate", "l20"), "engordaba": ("engordaba", "l21"), "botella": ("botella", "l21"), "gato": ("gato", "l21"), "cantar": ("cantar", "l22"),
    "quiqui": ("quiquiriquí", "l22"), "gorgoteo": ("gorgoteo", "l22"),
    "noticia": ("noticia", "l23"), "hombre23": ("hombre", "l23"), "gira23": ("gira", "l23"), "fila": ("fila", "l24"), "moneda": ("moneda", "l24"), "revistas": ("revistas", "l25"),
    "cruel": ("cruel", "l26"), "cartas": ("cartas", "l26"), "otros": ("otros", "l26"), "salio26": ("salió", "l26"),
    "año27": ("1947", "l27"), "motel": ("motel", "l27"), "ruido": ("ruido", "l27"), "ahogando": ("ahogando", "l28"), "busco": ("buscó", "l29"), "acordas": ("acordás", "l29"),
    "olvidado": ("olvidado", "l30"), "feria": ("feria", "l30"), "murio": ("murió", "l31"),
    "contarlo": ("contarlo", "l32"), "vendido": ("vendido", "l32"), "viejo": ("viejo", "l33"), "verdad": ("verdad", "l33"), "bisnieto": ("bisnieto", "l33"), "hoy": ("hoy", "l34"),
    "fiesta": ("fiesta", "l34"), "carrera": ("carrera", "l34"),
    "pensalo": ("pensalo", "l35"), "hachazo": ("hachazo", "l35"), "olvido": ("olvido", "l35"), "pierdas": ("pierdas", "l36"), "acordate36": ("acordate", "l36"), "perdio": ("perdió", "l37"),
    "gira37": ("gira", "l37"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = sorted(M[k] for k in ("cabeza1", "pollo2", "dieciocho", "golpe7", "levanto", "vivo", "cerebro11", "hacha13", "piloto", "suerte", "tapon", "problema", "engordaba", "gira23",
                               "revistas", "ahogando", "olvidado", "hachazo", "olvido", "gira37"))

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1945)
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


def bajo(t0, f, vol=0.2):
    d = int(0.35 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * f * a) * np.exp(-a * 7), vol)


_CUERDAS = {}


def cuerda(f, d=0.9):
    """Cuerda pulsada (Karplus-Strong), con brillo de banjo."""
    if (f, d) not in _CUERDAS:
        N, largo = int(SR / f), int(d * SR)
        y = np.zeros(largo + N + 1)
        y[1 : N + 1] = rng.uniform(-1, 1, N)
        for i in range(N + 1, largo + N + 1, N):
            fin = min(i + N, len(y))
            y[i:fin] = 0.994 * 0.5 * (y[i - N : fin - N] + y[i - N - 1 : fin - N - 1])
        _CUERDAS[(f, d)] = y[1 : largo + 1] * np.clip(np.arange(largo, 0, -1) / 2000, 0, 1)
    return _CUERDAS[(f, d)]


SOL = {"G": (98.0, [392.0, 493.9, 587.3, 784.0]), "C": (130.8, [392.0, 523.3, 659.3, 784.0]), "D": (146.8, [440.0, 587.3, 740.0, 880.0]), "Em": (82.4, [392.0, 493.9, 659.3, 784.0])}


def banjo(t0, t1, vol=0.07, bpm=108, acordes=("G", "G", "C", "G", "G", "Em", "D", "G")):
    """Arpegio de banjo con bajo alternado, para la granja y la gira."""
    corchea = 30 / bpm
    x, k = t0, 0
    while x < t1:
        bajo_, notas = SOL[acordes[(k // 8) % len(acordes)]]
        if k % 4 == 0:
            mezclar(x, cuerda(bajo_ * (1 if k % 8 == 0 else 1.5), 0.7), vol * 1.1, -0.1)
        mezclar(x, cuerda(notas[(0, 2, 1, 3, 0, 2, 3, 1)[k % 8]], 0.6), vol * (1 if k % 2 == 0 else 0.7), 0.25)
        x += corchea
        k += 1


def triste(t0, t1, vol=0.09):
    """La misma cuerda, lenta y en menor."""
    for k, x in enumerate(np.arange(t0, t1 - 1.0, 0.85)):
        mezclar(x, cuerda((164.8, 246.9, 329.6, 392.0, 146.8, 220.0, 293.7, 349.2)[k % 8], 1.8), vol, 0.1)


def cacareo(t0, veces=3, vol=0.09, tono=1.0):
    for j in range(veces):
        dur_ = 0.24 if j == veces - 1 else 0.09
        d = int(dur_ * SR)
        a = np.arange(d) / SR
        f = tono * (620 + (900 if j == veces - 1 else 260) * np.sin(np.pi * a / dur_) + 30 * np.sin(2 * np.pi * 38 * a))
        fase = 2 * np.pi * np.cumsum(f) / SR
        s = (np.sin(fase) + 0.5 * np.sin(2 * fase) + 0.3 * np.sin(3 * fase)) * np.sin(np.pi * a / dur_) ** 0.6
        mezclar(t0 + j * 0.17, s, vol, 0.2)


def gorgoteo(t0, dur_=1.2, vol=0.16):
    """Burbujeo grave: lo que le salía a Mike al querer cantar."""
    x = t0
    while x < t0 + dur_:
        d = int(0.07 * SR)
        a = np.arange(d) / SR
        f = rng.uniform(170, 300) + 1900 * a
        mezclar(x, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * a / 0.07), vol, rng.uniform(-0.3, 0.3))
        x += rng.uniform(0.045, 0.09)


def hachazo(t0, vol=0.6):
    d = int(0.35 * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * 150 * a) * np.exp(-a * 26) + pasabajos(rng.standard_normal(d), 5) * np.exp(-a * 60) * 1.5
    mezclar(t0, s, vol)


def latido(t0, t1, vol=0.3, paso=0.85):
    for x in np.arange(t0, t1, paso):
        bajo(x, 58, vol)
        bajo(x + 0.2, 48, vol * 0.7)


def gota(t0, vol=0.16):
    d = int(0.12 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * np.cumsum(700 + 7000 * a) / SR) * np.exp(-a * 38), vol, 0.2)


def grillos(t0, t1, vol=0.03):
    for x in np.arange(t0, t1, 0.62):
        for j in range(3):
            d = int(0.045 * SR)
            a = np.arange(d) / SR
            mezclar(x + j * 0.07, np.sin(2 * np.pi * 4300 * a) * np.sin(np.pi * a / 0.045), vol, -0.5)


def publico(t0, t1, vol=0.05):
    """Murmullo de feria."""
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    r = rng.standard_normal(len(a))
    s = (pasabajos(r, 24) - pasabajos(r, 160)) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.7 * a) * np.sin(2 * np.pi * 0.6 * a))
    s *= np.clip(a / 0.8, 0, 1) * np.clip((t1 - t0 - a) / 0.8, 0, 1)
    out[i0:i1] += (s * vol * 6)[:, None]


def campanita(t0, f=1318.5, vol=0.12):
    d = int(0.9 * SR)
    a = np.arange(d) / SR
    mezclar(t0, (np.sin(2 * np.pi * f * a) + 0.4 * np.sin(2 * np.pi * f * 2.76 * a)) * np.exp(-a * 5), vol)


def ini(esc):
    return E[esc]["inicio"]


zumbido(0.0, M["otro1"], 48, 0.14)
hachazo(M["cabeza1"] - 0.05, 0.5)
banjo(M["otro1"], M["cuento"] - 0.5)
cacareo(M["pollo2"] + 0.5)
zumbido(M["cuento"] - 0.3, ini("granja"), 52, 0.08)
for k in ("fotos", "universidad"):
    campanita(M[k], 1046.5, 0.07)
banjo(ini("granja") + 0.2, M["hacha6"] - 0.2)
cacareo(M["granja5"] + 0.6, 4, 0.06)
zumbido(M["hacha6"] - 0.4, M["golpe7"] + 0.6, 46, 0.14)
hachazo(M["golpe7"])
banjo(M["levanto"], M["dormir"] - 0.3, 0.05, 92)
grillos(M["dormir"] - 0.6, M["abrio"] - 0.6)
cacareo(M["abrio"] - 1.0, 5, 0.05, 1.2)
campanita(M["vivo"], 1568, 0.12)
zumbido(ini("pregunta"), ini("razon1"), 52, 0.1)
for j, k in enumerate(("cerebro11", "piloto", "suerte")):
    campanita(M[k] - 0.5, 1046.5 * (1, 1.26, 1.5)[j], 0.12)
banjo(ini("razon1") + 0.4, M["hacha13"] - 0.4, 0.035, 92)
hachazo(M["hacha13"] + 0.5, 0.5)
banjo(M["llevo"], ini("razon2"), 0.035, 92)
latido(ini("razon2") + 0.3, ini("razon3") - 0.3, 0.2)
for k in ("respirar", "corazon", "caerte"):
    campanita(M[k], 1318.5, 0.09)
banjo(ini("razon3") + 0.4, M["tapon"] - 0.4, 0.035, 92)
campanita(M["justo"], 1568, 0.12)
zumbido(ini("comida"), M["leche"] - 0.5, 50, 0.1)
for j in range(9):
    gota(M["leche"] + 0.2 + j * 0.42)
banjo(M["jeringa20"] - 0.8, M["acordate20"] - 0.3, 0.035, 92)
zumbido(M["acordate20"] - 0.2, M["engordaba"] - 0.8, 44, 0.14)
banjo(M["engordaba"] - 0.2, M["cantar"] - 0.3)
cacareo(M["quiqui"], 4, 0.08, 1.15)
gorgoteo(M["gorgoteo"] + 0.1, 1.7)
banjo(ini("gira") + 0.2, M["cruel"] - 0.8, 0.075, 126)
publico(M["gira23"], M["revistas"])
campanita(M["moneda"], 2093, 0.12)
zumbido(M["cruel"] - 0.6, M["otros"] - 0.2, 46, 0.12)
banjo(M["otros"] - 0.1, ini("motel") - 0.3, 0.05, 100)
grillos(ini("motel") + 0.3, M["ahogando"] - 0.3)
gorgoteo(M["ruido"] + 0.3, 0.9, 0.12)
latido(M["ahogando"], M["olvidado"], 0.26, 0.6)
zumbido(M["ahogando"] - 0.3, M["olvidado"], 43, 0.16)
triste(M["feria"] + 0.4, M["hoy"] - 0.3)
banjo(M["hoy"] - 0.1, ini("final") - 0.2, 0.07, 126)
publico(M["fiesta"] - 0.4, ini("final"), 0.04)
zumbido(ini("final") + 0.2, M["olvido"], 48, 0.1)
hachazo(M["hachazo"], 0.45)
triste(M["olvido"] + 0.3, M["pierdas"] - 0.2, 0.07)
banjo(M["acordate36"] + 0.3, duracion - 0.8, 0.075, 112)
cacareo(fin_voz + 0.5, 4, 0.08)
for g in golpes:
    boom(g, 0.3)
boom(0.0, 0.6)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.3)
out *= np.clip((duracion - tt) / 1.2, 0, 1)[:, None]

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
