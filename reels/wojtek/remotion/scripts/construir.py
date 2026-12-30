"""Arma la línea de tiempo del reel de Wojtek, el oso soldado, sus efectos y su música.

Voz: Kokoro (ef_dora, velocidad 0.9), una locución por línea de public/voz/lineas.txt en public/voz/lN.wav.
lineas.txt tiene los años en letras y los nombres escritos como suenan; acá se vuelven a escribir bien para la pantalla.
Cada locución se parte donde la voz hace pausa (silencedetect de ffmpeg) y, dentro de cada parte, las palabras se reparten
según sus sílabas.

Uso: python3 scripts/construir.py   (escribe src/linea-de-tiempo.json, public/audio/ambiente.wav y public/audio/musica.wav)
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
    ("mil novecientos cuarenta y dos", "1942"), ("mil novecientos cuarenta y cuatro", "1944"), ("mil novecientos cuarenta y siete", "1947"), ("mil novecientos sesenta y tres", "1963"),
    ("doscientos cincuenta y tres", "253"), ("Vóitek", "Wojtek"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = t.replace(dicho, visto)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 4), 0.4), ("cachorro", L(5, 11), 0.6), ("tropa", L(12, 16), 0.6), ("barco", L(17, 19), 0.6), ("papeles", L(20, 23), 0.5), ("batalla", L(24, 26), 0.6), ("duda", L(27, 29), 0.5),
    ("zoo", L(30, 33), 0.8), ("final", L(34, 38), 0.8),
]
PAUSA = 0.45
PAUSAS_LARGAS = {"l3": 0.2, "l4": 0.2, "l8": 0.3, "l11": 0.3, "l15": 0.2, "l19": 0.3, "l23": 0.3, "l26": 0.3, "l29": 0.4, "l32": 0.3, "l33": 0.4, "l35": 0.5, "l36": 0.8, "l37": 0.8, "l38": 0.9}
EXTRA = {"gancho": 0.9, "cachorro": 0.8, "tropa": 0.8, "barco": 0.5, "papeles": 1.0, "batalla": 0.7, "duda": 1.0, "zoo": 0.9}
COLA_FINAL = 6.5
SILABAS_ESPECIALES = {"1942": 10, "1944": 11, "1947": 11, "1963": 10, "253": 9}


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
# cada momento se llama palabra + número de locución
CLAVES = {f"{p}{n}": (p, f"l{n}") for n, ps in {
    1: "vuelta soldado oso",
    2: "disfraz verdad anotado",
    3: "nombre rango 253 acordate",
    4: "llamaba viejito escuchaba voz olvidar",
    5: "1942 irán soldados montañas",
    6: "presos casa nada",
    7: "chico bolsa movía",
    8: "osito cazadores mamá",
    9: "cuentan chocolate navaja lata",
    10: "chiquito leche botella",
    11: "wojtek quiere guerrero",
    12: "creció creía",
    13: "dormía jugaba saludo",
    14: "cerveza cigarrillos comía",
    15: "calor duchas agua",
    16: "dicen espía rindió",
    17: "1944 italia barco",
    18: "regla permiten",
    19: "dejarlo ni idea suben sea",
    20: "anotaron uno nombre wojtek",
    21: "dos 253",
    22: "tres soldado escalón",
    23: "papeles oso subió",
    24: "batallas monte",
    25: "alemanes polacos cañones municiones",
    26: "cuentan miró paró cargar",
    27: "pasó acuerdo",
    28: "británico vio cuidadores vacías otro broma",
    29: "seguro escudo oso bala",
    30: "terminó desarmó escocia volver",
    31: "dónde 1947 zoológico",
    32: "otro compañeros carpa reja",
    33: "años viejo salía cueva",
    34: "alguien polaco ellos compañeros",
    35: "viejo levantaba salía",
    36: "todos zoológico ellos seguía",
    37: "murió 1963 acordás número",
    38: "soldado 253 descanse",
}.items() for p in ps.split()}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = sorted(M[k] for k in ("oso1", "verdad2", "2533", "osito8", "wojtek11", "cigarrillos14", "espía16", "194417", "permiten18", "sea19", "wojtek20", "25321", "soldado22", "monte24", "cargar26", "pasó27", "escudo29", "reja32",
                               "levantaba35", "25338"))

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1928)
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


def bocina(t0, vol=0.12):
    d = int(1.5 * SR)
    a = np.arange(d) / SR
    s = sum(np.sin(2 * np.pi * f * a) + 0.4 * np.sin(4 * np.pi * f * a) for f in (138.6, 174.6)) * np.clip(a / 0.12, 0, 1) * np.clip((1.5 - a) / 0.4, 0, 1)
    mezclar(t0, s, vol)


def martillazo(t0, vol=0.5):
    d = int(0.3 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * 190 * a) * np.exp(-a * 24) + pasabajos(rng.standard_normal(d), 5) * np.exp(-a * 60), vol)


def ini(esc):
    return E[esc]["inicio"]


def lluvia(t0, t1, vol=0.05):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    r = rng.standard_normal(len(a))
    s = (pasabajos(r, 4) - pasabajos(r, 30)) * np.clip(a / 1.0, 0, 1) * np.clip((t1 - t0 - a) / 1.0, 0, 1)
    out[i0:i1] += (s * vol)[:, None]


def olas(t0, t1, vol=0.06):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    s = pasabajos(rng.standard_normal(len(a)), 30) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.22 * a)) * np.clip(a / 1.0, 0, 1) * np.clip((t1 - t0 - a) / 1.0, 0, 1)
    out[i0:i1] += (s * vol * 5)[:, None]


def canonazo(t0, vol=0.3):
    d = int(1.8 * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * np.cumsum(34 + 50 * np.exp(-a * 9)) / SR) * np.exp(-a * 3) + pasabajos(rng.standard_normal(d), 60) * np.exp(-a * 2.6) * 3
    mezclar(t0, s, vol, rng.uniform(-0.5, 0.5))


def sello(t0, vol=0.4):
    d = int(0.25 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * 120 * a) * np.exp(-a * 26) + pasabajos(rng.standard_normal(d), 8) * np.exp(-a * 50) * 0.8, vol)


def tecleo(t0, t1, vol=0.12):
    for x in np.arange(t0, t1, 0.09):
        d = int(0.03 * SR)
        a = np.arange(d) / SR
        mezclar(x + rng.uniform(0, 0.02), pasabajos(rng.standard_normal(d), 3) * np.exp(-a * 160), vol)


def gruñido(t0, dur=0.8, f=82, vol=0.2):
    d = int(dur * SR)
    a = np.arange(d) / SR
    fase = 2 * np.pi * np.cumsum(f * (1 + 0.18 * np.sin(np.pi * a / dur)) + 5 * np.sin(2 * np.pi * 23 * a)) / SR
    s = sum(np.sin(j * fase) / j for j in range(1, 9)) * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * a)) * np.sin(np.pi * a / dur) ** 0.7
    mezclar(t0, pasabajos(s, 24), vol)


# --- efectos (la música va en su propia pista)
for x in np.arange(0.2, M["disfraz2"] - 0.6, 1.35):
    canonazo(x, 0.16)
gruñido(M["oso1"] + 0.35, 0.9, vol=0.22)
sello(M["2533"])
grillos(M["llamaba4"] - 0.4, ini("cachorro"), 0.02)
for x in (M["bolsa7"] + 0.5, M["movía7"]):
    gruñido(x, 0.35, 230, 0.12)
gruñido(M["osito8"] + 0.2, 0.4, 260, 0.14)
for k in ("chocolate9", "navaja9", "lata9"):
    campanita(M[k], 1174.7, 0.07)
for j in range(5):
    gota(M["leche10"] + j * 0.42, 0.09)
campanita(M["wojtek11"], 1568, 0.1)
grillos(M["dormía13"] - 0.5, M["jugaba13"] - 0.2, 0.025)
gruñido(M["dormía13"], 0.9, 66, 0.16)
gruñido(M["jugaba13"] + 0.1, 0.5, 100, 0.16)
gruñido(M["comía14"], 0.4, 110, 0.14)
lluvia(M["duchas15"] - 0.5, M["rindió16"] - 0.3, 0.11)
gruñido(M["espía16"] + 0.5, 0.7, 88, 0.2)
bocina(M["barco17"], 0.07)
olas(ini("barco"), M["regla18"] - 0.6)
campanita(M["idea19"], 1568, 0.12)
for k in ("wojtek20", "25321", "soldado22"):
    tecleo(M[k] - 0.5, M[k])
    sello(M[k] + 0.05)
olas(M["papeles23"] - 0.6, ini("batalla"))
bocina(M["subió23"] + 0.2, 0.07)
for x in np.arange(ini("batalla") + 0.6, ini("duda") - 0.4, 1.9):
    canonazo(x, 0.12)
sello(M["cargar26"], 0.5)
for k in ("vio28", "vacías28", "broma28"):
    sello(M[k], 0.3)
sello(M["escudo29"], 0.5)
lluvia(ini("zoo"), M["dónde31"] - 0.5, 0.06)
martillazo(M["reja32"], 0.3)
grillos(M["viejo33"] - 0.4, ini("final"), 0.015)
publico(ini("final") + 0.1, M["alguien34"], 0.018)
gruñido(M["levantaba35"] + 0.5, 0.8, 74, 0.14)
grillos(M["murió37"] - 0.4, duracion - 1.0, 0.018)
for g in golpes:
    boom(g, 0.2)
boom(0.0, 0.4)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.2)
fx, out = out, np.zeros((n, 2))

# ---------------------------------------------------------------- música de fondo (original, sintetizada)
NOTA = lambda m: 440.0 * 2 ** ((m - 69) / 12)
AC = {"G": (43, [55, 59, 62, 67]), "D": (38, [54, 57, 62, 66]), "Em": (40, [55, 59, 64, 67]), "C": (36, [55, 60, 64, 67]), "Am": (45, [57, 60, 64, 69]), "Bm": (47, [54, 59, 62, 66]), "F": (41, [53, 57, 60, 65]), "Dm": (38, [53, 57, 62, 65]), "E": (40, [56, 59, 64, 68])}
# tema de Wojtek: (nota midi, tiempos) en compás de 3; se escucha alegre de cachorro y lento en el final
TEMA = [(71, 1), (74, 1), (79, 1), (78, 1), (76, 1), (74, 1), (76, 1), (79, 1), (76, 1), (74, 3), (72, 1), (76, 1), (74, 1), (71, 2), (67, 1), (69, 1), (71, 1), (69, 1), (67, 3)]
TEMA_AC = ["G", "D", "C", "G", "C", "Em", "D", "G"]


def colchon(t0, d, notas, vol):
    """Cuerdas suaves: ondas con pocos armónicos y ataque lento."""
    a = np.arange(int(d * SR)) / SR
    e = np.clip(a / 0.5, 0, 1) * np.clip((d - a) / 0.6, 0, 1)
    for j, m in enumerate(notas):
        f = NOTA(m)
        s = sum(np.sin(2 * np.pi * f * q * h * a + h) / h ** 1.8 for q in (0.9985, 1.0015) for h in (1, 2, 3, 4))
        mezclar(t0, s * e, vol / 4, (j - 1.5) * 0.25)


def acordeon(t0, d, m, vol):
    a = np.arange(int((d + 0.12) * SR)) / SR
    e = np.clip(a / 0.06, 0, 1) * np.clip((d + 0.12 - a) / 0.14, 0, 1)
    f = NOTA(m)
    s = sum(np.sin(2 * np.pi * f * q * h * a) / h ** 1.25 for q in (1, 1.006) for h in (1, 2, 3, 4, 5, 6))
    mezclar(t0, s * e * (0.9 + 0.1 * np.sin(2 * np.pi * 5 * a)), vol / 2, 0.15)


def chelo(t0, d, m, vol):
    a = np.arange(int((d + 0.35) * SR)) / SR
    e = np.clip(a / 0.16, 0, 1) * np.clip((d + 0.35 - a) / 0.4, 0, 1)
    fase = 2 * np.pi * NOTA(m) * a + 0.9 * np.clip(a / 0.6, 0, 1) * np.sin(2 * np.pi * 5.2 * a) * 0.6
    mezclar(t0, sum(np.sin(h * fase) / h ** 1.5 for h in range(1, 8)) * e, vol, -0.1)


def piano(t0, m, vol, d=2.6):
    a = np.arange(int(d * SR)) / SR
    f = NOTA(m)
    s = sum(np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * a) * np.exp(-a * (1.3 + 0.9 * h)) / h ** 1.2 for h in range(1, 7))
    mezclar(t0, s * np.clip(a / 0.004, 0, 1) * np.clip((d - a) / 0.3, 0, 1), vol, (m - 64) / 60)


def tambor(t0, vol):
    a = np.arange(int(0.7 * SR)) / SR
    mezclar(t0, np.sin(2 * np.pi * np.cumsum(58 + 60 * np.exp(-a * 30)) / SR) * np.exp(-a * 7), vol)


def redoble(t0, vol):
    a = np.arange(int(0.14 * SR)) / SR
    r = rng.standard_normal(len(a))
    mezclar(t0, (r - pasabajos(r, 9)) * np.exp(-a * 34), vol, 0.1)


def tramo(t0, t1, f):
    """Toca `f` en un lienzo aparte y lo suma con fundidos, para que las partes se enganchen sin cortes."""
    global out
    previo, out = out, np.zeros((n, 2))
    f(t0)
    out = previo + out * env(t0 - 0.4, t1 + 0.5, 0.8, 1.2)[:, None]


def vals(t1, bpm, lead, vol_lead=0.05, guit=0.09, pad=0.035, oct_=0):
    def f(t0):
        neg, x, k = 60 / bpm, t0, 0
        while x < t1 + 0.5:
            baj, nn = AC[TEMA_AC[k % 8]]
            mezclar(x, cuerda(NOTA(baj), 1.8), guit * 1.3, -0.1)
            for b in (1, 2):
                for j, m in enumerate(nn[1:]):
                    mezclar(x + b * neg + j * 0.014, cuerda(NOTA(m), 1.1), guit * 0.5, 0.2)
            colchon(x, 3 * neg + 0.5, nn, pad)
            x += 3 * neg
            k += 1
        x, k = t0, 0
        while x < t1 + 0.5:
            m, d = TEMA[k % len(TEMA)]
            if (k // len(TEMA)) % 3 != 2:
                lead(x, d * neg * 0.96, m + oct_, vol_lead)
            x += d * neg
            k += 1
    return f


def marcha(t1, bpm, acordes, tension=False, pad=0.05, caja=0.05):
    def f(t0):
        neg, x, k = 60 / bpm, t0, 0
        while x < t1 + 0.5:
            baj, nn = AC[acordes[(k // 4) % len(acordes)]]
            if k % 4 == 0:
                colchon(x, 4 * neg + 0.5, [m - 12 for m in nn[:2]] + nn[2:] if tension else nn, pad)
            if k % 2 == 0:
                tambor(x, 0.2 if k % 4 == 0 else 0.12)
                mezclar(x, cuerda(NOTA(baj), 1.2), 0.1, -0.1)
            for j in ((0, 0.5, 0.75) if k % 4 == 3 else (0,)):
                redoble(x + j * neg, caja * (1 if j == 0 else 0.6))
            for j in range(2):
                mezclar(x + j * neg / 2, cuerda(NOTA(nn[(k * 2 + j) % 4] + (0 if tension else 12)), 0.8), 0.055, 0.25)
            x += neg
            k += 1
    return f


def lento(t1, bpm, acordes, pad=0.05, melodia=None):
    def f(t0):
        neg, x, k = 60 / bpm, t0, 0
        while x < t1 + 0.5:
            baj, nn = AC[acordes[k % len(acordes)]]
            colchon(x, 4 * neg + 0.6, nn, pad)
            piano(x, baj, 0.09)
            for j, i in enumerate((0, 2, 1, 3, 2, 1, 3, 2)):
                piano(x + j * neg / 2, nn[i] + 12, 0.045 if j else 0.06)
            if melodia:
                chelo(x, 4 * neg * 0.95, melodia[k % len(melodia)], 0.04)
            x += 4 * neg
            k += 1
    return f


Z = [("gancho", marcha(M["llamaba4"] - 0.5, 92, ["Am", "F", "Dm", "E"], True), 0.0, M["llamaba4"] - 0.5),
     ("viejo", lento(ini("cachorro"), 66, ["Am", "F"], melodia=[64, 65]), M["llamaba4"] - 0.5, ini("cachorro")),
     ("viaje", lento(M["osito8"] - 0.6, 72, ["Em", "C", "G", "D"]), ini("cachorro"), M["osito8"] - 0.6),
     ("cachorro", vals(ini("tropa"), 118, acordeon, 0.042), M["osito8"] - 0.6, ini("tropa")),
     ("tropa", vals(ini("barco"), 150, acordeon, 0.048), ini("tropa"), ini("barco")),
     ("barco", marcha(ini("papeles"), 100, ["Em", "C", "Am", "D"]), ini("barco"), ini("papeles")),
     ("papeles", marcha(ini("batalla"), 112, ["G", "D", "Em", "C"]), ini("papeles"), ini("batalla")),
     ("batalla", marcha(ini("duda"), 84, ["Dm", "Am", "F", "E"], True, 0.06), ini("batalla"), ini("duda")),
     ("duda", lento(M["seguro29"] - 0.5, 80, ["Am", "Dm", "F", "E"]), ini("duda"), M["seguro29"] - 0.5),
     ("escudo", marcha(ini("zoo"), 100, ["G", "D", "Em", "C"]), M["seguro29"] - 0.5, ini("zoo")),
     ("zoo", lento(ini("final"), 60, ["Am", "F", "C", "G"], melodia=[64, 65, 64, 62]), ini("zoo"), ini("final")),
     ("voces", lento(M["viejo35"] - 0.5, 63, ["Em", "C", "G", "D"]), ini("final"), M["viejo35"] - 0.5),
     ("final", vals(duracion, 80, chelo, 0.055, 0.075, 0.05, -12), M["viejo35"] - 0.5, duracion)]
niveles = []
for nombre, f, a0, a1 in Z:
    antes = out.copy()
    tramo(a0, a1, f)
    parte = out - antes
    r = np.sqrt((parte[int(a0 * SR) : int(a1 * SR)] ** 2).mean())
    # todas las partes quedan al mismo volumen: nada de saltos
    out = antes + parte * (0.1 / r)
    niveles.append((nombre, round(20 * np.log10(r), 1)))
mus = out
# la música baja un poco (5 dB) mientras hay voz y vuelve en las pausas
duck = np.ones(n)
for v in voces:
    duck[max(0, int((v["inicio"] - 0.15) * SR)) : int((v["inicio"] + v["duracion"] + 0.2) * SR)] = 10 ** (-5 / 20)
k = int(0.35 * SR)
duck = np.convolve(np.pad(duck, (k, k), mode="edge"), np.ones(k) / k, mode="same")[k:-k]
mus *= (duck * np.clip(tt / 0.3, 0, 1) * np.clip((duracion - tt) / 2.5, 0, 1))[:, None]
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)


def guardar(nombre, x, pico):
    """Sin saturar: si un pico se pasa, se baja solo ese pedacito con una envolvente suave."""
    m = np.abs(x).max(axis=1)
    b = SR // 200
    q = np.repeat(np.pad(m, (0, -len(m) % b)).reshape(-1, b).max(axis=1), b)[: len(m)]
    q = np.lib.stride_tricks.sliding_window_view(np.pad(q[::b], (6, 6), mode="edge"), 13).max(axis=1)
    g = np.minimum(1, pico / np.maximum(q, 1e-9))
    g = np.interp(np.arange(len(m)), np.arange(len(g)) * b + b / 2, np.convolve(np.pad(g, (3, 3), mode="edge"), np.ones(7) / 7, mode="valid"))
    x = np.clip(x * g[:, None], -0.99, 0.99)
    with wave.open(str(RAIZ / f"public/audio/{nombre}.wav"), "wb") as w_:
        w_.setnchannels(2)
        w_.setsampwidth(2)
        w_.setframerate(SR)
        w_.writeframes((x * 32767).astype(np.int16).tobytes())
    print(nombre, "pico", round(20 * np.log10(np.abs(x).max()), 1), "dBFS, el limitador actuó en", round(100 * (g < 0.99).mean(), 2), "% del tiempo")


guardar("ambiente", fx * np.clip((duracion - tt) / 1.2, 0, 1)[:, None], 0.5)
guardar("musica", mus, 0.5)
print(niveles)
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
