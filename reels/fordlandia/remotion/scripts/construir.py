"""Arma la línea de tiempo del reel "Fordlandia" (Amazonas, 1928) y su ambiente sonoro.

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
    ("mil novecientos veintiocho", "1928"), ("mil novecientos treinta", "1930"), ("mil novecientos cuarenta y cinco", "1945"), ("dos mil veintiséis", "2026"), ("Jénri", "Henry"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = t.replace(dicho, visto)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 4), 0.5), ("idea", L(5, 8), 0.6), ("ciudad", L(9, 11), 0.6), ("error1", L(12, 13), 0.5), ("error2", L(14, 17), 0.5), ("revuelta", L(18, 22), 0.6),
    ("error3", L(23, 29), 0.6), ("caida", L(30, 31), 0.6), ("hoy", L(32, 34), 0.8), ("final", L(35, 37), 0.8),
]
PAUSA = 0.5
PAUSAS_LARGAS = {"l4": 0.2, "l11": 0.3, "l19": 0.2, "l21": 0.5, "l24": 0.3, "l26": 0.2, "l27": 0.3, "l29": 0.6, "l33": 0.4, "l34": 0.2, "l36": 0.7, "l37": 0.5}
EXTRA = {"gancho": 0.8, "idea": 0.5, "ciudad": 0.6, "error1": 0.7, "error2": 0.8, "revuelta": 0.8, "error3": 0.8, "caida": 0.8, "hoy": 0.7}
COLA_FINAL = 5.5
SILABAS_ESPECIALES = {"1928": 9, "1930": 7, "1945": 10, "2026": 7}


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
    "ricos": ("ricos", "l1"), "ciudad1": ("ciudad", "l1"), "selva1": ("selva", "l1"),
    "casitas": ("casitas", "l2"), "cine2": ("cine", "l2"), "golf": ("golf", "l2"),
    "ford3": ("ford", "l3"), "mal3": ("mal", "l3"),
    "rompieron": ("rompieron", "l4"), "plato4": ("plato", "l4"), "gano": ("ganó", "l4"), "ve4": ("ve", "l4"),
    "año5": ("1928", "l5"), "millones": ("millones", "l5"), "ruedas": ("ruedas", "l5"),
    "arbol6": ("árbol", "l6"), "tajito": ("tajito", "l6"), "leche": ("leche", "l6"), "latex": ("látex", "l6"),
    "otros7": ("otros", "l7"), "lado7": ("lado", "l7"), "depender": ("depender", "l7"),
    "plantar": ("plantar", "l8"), "barcos": ("barcos", "l8"), "armar": ("armar", "l8"),
    "nacio": ("nació", "l9"), "yanqui9": ("yanqui", "l9"),
    "hospital10": ("hospital", "l10"), "escuela10": ("escuela", "l10"), "cine10": ("cine", "l10"), "torre10": ("torre", "l10"),
    "tres11": ("tres", "l11"), "uno11": ("uno", "l11"),
    "casas12": ("casas", "l12"), "techo": ("techo", "l12"), "metal": ("metal", "l12"),
    "auto13": ("auto", "l13"), "sol13": ("sol", "l13"), "horno": ("horno", "l13"),
    "reglas": ("reglas", "l14"), "ford14": ("ford", "l14"),
    "prohibido": ("prohibido", "l15"), "casa15": ("casa", "l15"), "divertirse": ("divertirse", "l15"), "yanquis15": ("yanquis", "l15"),
    "hora16": ("hora", "l16"), "reloj16": ("reloj", "l16"), "acordate16": ("acordate", "l16"),
    "comida17": ("comida", "l17"), "avena": ("avena", "l17"), "arroz": ("arroz", "l17"), "duraznos": ("duraznos", "l17"),
    "año18": ("1930", "l18"), "mozos": ("mozos", "l18"), "fila": ("fila", "l18"),
    "planto19": ("plantó", "l19"), "perros": ("perros", "l19"),
    "exploto": ("explotó", "l20"), "platos20": ("platos", "l20"), "ollas20": ("ollas", "l20"), "revuelta": ("revuelta", "l20"),
    "acordas": ("acordás", "l21"), "pedazos": ("pedazos", "l21"), "foto": ("foto", "l21"),
    "jefes": ("jefes", "l22"), "rio22": ("río", "l22"), "ejercito": ("ejército", "l22"),
    "siguieron": ("siguieron", "l23"), "faltaba": ("faltaba", "l23"), "tres23": ("tres", "l23"), "arboles23": ("árboles", "l23"),
    "lejos24": ("lejos", "l24"), "protege": ("protege", "l24"),
    "hongo25": ("hongo", "l25"), "hojas25": ("hojas", "l25"), "lejos25": ("lejos", "l25"), "cuesta": ("cuesta", "l25"),
    "resfrio": ("resfrío", "l26"), "solo26": ("solo", "l26"), "aula": ("aula", "l26"), "enferman": ("enferman", "l26"),
    "hizo27": ("hizo", "l27"), "pegaditos": ("pegaditos", "l27"), "aula27": ("aula", "l27"),
    "paso28": ("pasó", "l28"), "pelados": ("pelados", "l28"),
    "peor": ("peor", "l29"), "experto": ("experto", "l29"),
    "nuevo30": ("nuevo", "l30"), "tampoco": ("tampoco", "l30"),
    "año31": ("1945", "l31"), "brasil31": ("brasil", "l31"), "fortuna": ("fortuna", "l31"),
    "vacia": ("vacía", "l32"), "hospital32": ("hospital", "l32"), "maquinas": ("máquinas", "l32"), "torre32": ("torre", "l32"),
    "fantasma": ("fantasma", "l33"), "hoy33": ("hoy", "l33"), "personas33": ("personas", "l33"), "casas33": ("casas", "l33"),
    "año34": ("2026", "l34"), "justicia": ("justicia", "l34"), "rescatarla": ("rescatarla", "l34"),
    "nunca": ("nunca", "l35"), "hizo35": ("hizo", "l35"), "jamas": ("jamás", "l35"),
    "quiso": ("quiso", "l36"), "vive36": ("vive", "l36"),
    "contesto": ("contestó", "l37"), "hongo37": ("hongo", "l37"), "ve37": ("ve", "l37"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = sorted(M[k] for k in ("ciudad1", "mal3", "rompieron", "gano", "año5", "tajito", "nacio", "tres11", "casas12", "horno", "reglas", "prohibido", "perros", "exploto", "pedazos", "tres23",
                               "enferman", "pegaditos", "pelados", "tampoco", "fortuna", "justicia", "nunca", "hongo37"))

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


def selva(t0, t1, vol=0.03):
    """Insectos de fondo y algún pájaro."""
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    r = rng.standard_normal(len(a))
    s = (r - pasabajos(r, 6)) * (0.55 + 0.45 * np.sin(2 * np.pi * 11 * a)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.23 * a)) * 0.35
    s *= np.clip(a / 0.8, 0, 1) * np.clip((t1 - t0 - a) / 0.8, 0, 1)
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += s * vol * 0.8
    x = t0 + 0.6
    while x < t1 - 1.0:
        base, pan = rng.uniform(1500, 2600), rng.uniform(-0.7, 0.7)
        for j in range(int(rng.integers(2, 5))):
            d = int(0.13 * SR)
            b = np.arange(d) / SR
            f = base * (1 + 0.35 * np.sin(np.pi * b / 0.13))
            mezclar(x + j * 0.19, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * b / 0.13), vol * 1.1, pan)
        x += rng.uniform(1.6, 3.4)


LA = [(110.0, [220.0, 261.6, 329.6, 392.0]), (146.8, [220.0, 261.6, 349.2, 440.0]), (98.0, [246.9, 293.7, 349.2, 392.0]), (130.8, [246.9, 261.6, 329.6, 392.0])]


def guitarra(t0, t1, vol=0.07, bpm=84):
    """Guitarra criolla sincopada, en menor, para la selva."""
    corchea = 30 / bpm
    x, k = t0, 0
    while x < t1:
        bajo_, notas = LA[(k // 8) % 4]
        if k % 8 in (0, 4):
            mezclar(x, cuerda(bajo_, 1.4), vol * 1.2, -0.15)
        if k % 8 in (1, 3, 4, 6):
            for j, nota in enumerate(notas[: 3 if k % 8 != 6 else 4]):
                mezclar(x + j * 0.012, cuerda(nota, 1.0), vol * 0.55, 0.2)
        x += corchea
        k += 1


def bocina(t0, vol=0.12):
    d = int(1.5 * SR)
    a = np.arange(d) / SR
    s = sum(np.sin(2 * np.pi * f * a) + 0.4 * np.sin(4 * np.pi * f * a) for f in (138.6, 174.6)) * np.clip(a / 0.12, 0, 1) * np.clip((1.5 - a) / 0.4, 0, 1)
    mezclar(t0, s, vol)


def tictac(t0, t1, vol=0.16):
    for k, x in enumerate(np.arange(t0, t1, 0.5)):
        d = int(0.05 * SR)
        a = np.arange(d) / SR
        mezclar(x, np.sin(2 * np.pi * (2100 if k % 2 else 1600) * a) * np.exp(-a * 120), vol, 0.1)


def vidrio(t0, vol=0.12):
    d = int(0.7 * SR)
    a = np.arange(d) / SR
    s = sum(np.sin(2 * np.pi * f * a + p) * np.exp(-a * k) for f, p, k in zip(rng.uniform(2200, 7800, 9), rng.uniform(0, 6, 9), rng.uniform(8, 26, 9))) / 3
    mezclar(t0, s + rng.standard_normal(d) * np.exp(-a * 45) * 0.8, vol, rng.uniform(-0.6, 0.6))


def olla(t0, vol=0.16):
    d = int(0.6 * SR)
    a = np.arange(d) / SR
    mezclar(t0, sum(np.sin(2 * np.pi * f * a) for f in (430, 1130, 1870)) * np.exp(-a * 11), vol / 2, rng.uniform(-0.6, 0.6))


def estornudo(t0, vol=0.2):
    d = int(0.4 * SR)
    a = np.arange(d) / SR
    r = rng.standard_normal(d)
    mezclar(t0, (r - pasabajos(r, 8)) * np.clip(a / 0.02, 0, 1) * np.exp(-a * 13), vol)


def martillazo(t0, vol=0.5):
    d = int(0.3 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * 190 * a) * np.exp(-a * 24) + pasabajos(rng.standard_normal(d), 5) * np.exp(-a * 60), vol)


def ini(esc):
    return E[esc]["inicio"]


selva(0, M["ford3"] - 0.3, 0.05)
guitarra(0.2, M["casitas"] - 0.5)
banjo(M["casitas"] - 0.3, M["mal3"] - 0.3)
vidrio(M["mal3"])
zumbido(M["mal3"], ini("idea"), 46, 0.14)
vidrio(M["rompieron"]); olla(M["rompieron"] + 0.15)
campanita(M["ve4"], 1568, 0.1)
banjo(ini("idea") + 0.2, M["arbol6"] - 0.9, 0.06, 116)
selva(M["arbol6"] - 0.8, M["otros7"] - 0.8, 0.045)
guitarra(M["arbol6"] - 0.8, M["plantar"] - 0.8, 0.055)
for j in range(5):
    gota(M["leche"] + j * 0.45, 0.12)
banjo(M["plantar"] - 0.7, ini("ciudad"), 0.055)
bocina(M["barcos"] - 0.3)
banjo(ini("ciudad") + 0.2, M["tres11"] - 0.5, 0.07, 120)
selva(ini("ciudad"), ini("error1"), 0.03)
for k in ("hospital10", "escuela10", "cine10", "torre10"):
    campanita(M[k], 1046.5, 0.08)
zumbido(M["tres11"] - 0.4, ini("error1") + 1, 50, 0.12)
guitarra(ini("error1") + 0.3, ini("error2") - 0.3, 0.05)
selva(ini("error1"), ini("error2"), 0.05)
banjo(ini("error2") + 0.3, M["hora16"] - 0.8, 0.05, 104)
publico(M["divertirse"] - 0.3, M["hora16"] - 0.8, 0.03)
tictac(M["hora16"] - 0.6, M["comida17"] - 0.8)
campanita(M["reloj16"], 1568, 0.12)
banjo(M["comida17"] - 0.6, ini("revuelta") - 0.2, 0.05, 104)
tictac(ini("revuelta") + 0.2, M["perros"] - 0.2, 0.09)
publico(ini("revuelta") + 0.2, M["perros"], 0.05)
zumbido(ini("revuelta"), M["perros"], 44, 0.16)
latido(M["planto19"] - 0.4, M["perros"], 0.25, 0.6)
publico(M["exploto"] - 0.2, M["acordas"] - 0.4, 0.13)
for j in range(9):
    (vidrio if j % 2 else olla)(M["exploto"] + 0.1 + j * 0.42)
tictac(M["acordas"] - 0.2, M["pedazos"] - 0.2)
vidrio(M["pedazos"], 0.2); olla(M["pedazos"] + 0.1)
campanita(M["foto"], 2093, 0.12)
guitarra(M["jefes"] - 0.6, ini("error3") - 0.2, 0.055, 96)
grillos(M["jefes"], ini("error3"), 0.025)
banjo(ini("error3") + 0.2, M["faltaba"] - 0.4, 0.05)
zumbido(M["faltaba"] - 0.3, M["lejos24"] - 0.8, 46, 0.15)
selva(M["lejos24"] - 1.4, M["resfrio"] - 0.9, 0.05)
guitarra(M["lejos24"] - 1.2, M["hongo25"] - 0.4, 0.05)
zumbido(M["hongo25"] - 0.4, M["resfrio"] - 0.8, 52, 0.12)
banjo(M["resfrio"] - 0.8, M["aula"] - 0.2, 0.04, 96)
for j in range(6):
    estornudo(M["aula"] + 0.5 + j * 0.38)
banjo(M["hizo27"] - 0.4, M["paso28"] - 0.6, 0.05, 104)
zumbido(M["paso28"] - 0.6, M["experto"] + 1, 42, 0.18)
latido(M["paso28"] - 0.4, M["pelados"], 0.25, 0.6)
guitarra(ini("caida") + 0.2, ini("hoy") - 0.4, 0.05, 72)
triste(ini("hoy") + 0.2, M["fantasma"] - 0.8, 0.09)
selva(ini("hoy"), M["justicia"] - 1.0, 0.045)
guitarra(M["hoy33"] - 0.3, M["justicia"] - 0.8, 0.065, 92)
martillazo(M["justicia"] + 0.05); martillazo(M["justicia"] + 0.55)
banjo(M["rescatarla"] - 0.2, ini("final") - 0.3, 0.05)
zumbido(ini("final") + 0.1, M["quiso"], 50, 0.12)
triste(M["hizo35"], M["quiso"] - 0.4, 0.07)
banjo(M["quiso"] - 0.2, M["vive36"] + 0.5, 0.045, 92)
selva(M["quiso"] - 0.4, duracion - 0.6, 0.06)
campanita(M["ve37"], 1568, 0.12)
guitarra(fin_voz + 0.3, duracion - 0.8, 0.08, 92)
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
