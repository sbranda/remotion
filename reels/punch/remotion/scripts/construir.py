"""Arma la línea de tiempo del reel "Punch, el monito del peluche" y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.92 -o public/voz/lN.wav
(lineas.txt escribe "Panch" para que la voz lo diga como en inglés; acá se vuelve a "Punch").
Cada locución se parte donde la voz hace pausa (silencedetect) y, dentro de cada parte, las palabras
se reparten según sus sílabas.

Uso: python3 scripts/construir.py   (escribe src/linea-de-tiempo.json y public/audio/ambiente.wav)
"""
import json
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
CARPETA = "voz"
VOZ = RAIZ / "public" / CARPETA
FPS = 30

_TTS = dict(l.split("|", 1) for l in (VOZ / "lineas.txt").read_text().strip().splitlines())
_EN_PANTALLA = [("Panch", "Punch")]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = t.replace(dicho, visto)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
ESCENAS = [
    ("gancho", ["l1", "l2", "l3", "l4"], 0.3),
    ("nace", ["l5", "l6", "l7", "l8"], 0.7),
    ("cuidadores", ["l9", "l10", "l11"], 0.7),
    ("peluche", ["l12", "l13", "l14", "l15"], 0.7),
    ("montana", ["l16", "l17", "l18", "l19"], 0.7),
    ("viral", ["l20", "l21", "l22", "l23"], 0.7),
    ("amigos", ["l24", "l25", "l26", "l27"], 0.7),
    ("enfermo", ["l28", "l29"], 0.7),
    ("parasito", ["l30", "l31"], 0.7),
    ("suero", ["l32"], 0.7),
    ("corazon", ["l33", "l34", "l35", "l36"], 0.7),
    ("porque", ["l37", "l38"], 0.7),
    ("final", ["l39", "l40", "l41", "l42", "l43"], 0.9),
]
PAUSA = 0.5
EXTRA = {"gancho": 0.8, "nace": 0.6, "peluche": 1.0, "montana": 0.8, "viral": 0.8, "amigos": 1.0, "enfermo": 0.6, "parasito": 0.6, "suero": 0.8, "corazon": 1.4, "porque": 1.0}
PAUSAS_EXTRA = {"l35": 0.9, "l36": 0.9, "l21": 0.3, "l43": 0.6}
COLA_FINAL = 3.4
SILABAS_ESPECIALES = {"punch": 1}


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
            t += PAUSA + PAUSAS_EXTRA.get(vid, 0)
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


CLAVES = {
    "nacer": ("nacer", "l1"), "mamá1": ("mamá", "l1"), "quiere": ("quiere", "l1"), "abrazar2": ("abrazar", "l2"), "peluche2": ("peluche", "l2"),
    "punch3": ("punch", "l3"), "llorar": ("llorar", "l3"), "año4": ("año", "l4"), "fue4": ("=fue", "l4"),
    "japón": ("japón", "l5"), "verano5": ("verano", "l5"), "macaco6": ("macaco", "l6"), "rosada": ("rosada", "l6"), "gris": ("gris", "l6"), "grupos": ("grupos", "l6"),
    "calor": ("calor", "l7"), "mamá8": ("mamá", "l8"), "solo8": ("solo", "l8"), "nadie8": ("nadie", "l8"),
    "cuidadores": ("cuidadores", "l9"), "adoptaron": ("adoptaron", "l9"), "mamadera": ("mamadera", "l10"), "problema": ("problema", "l11"), "agarrarse11": ("agarrarse", "l11"),
    "colgados": ("colgados", "l12"), "panza12": ("panza", "l12"), "calma": ("calma", "l13"), "fuertes": ("fuertes", "l13"),
    "peluche14": ("peluche", "l14"), "orangután": ("orangután", "l14"), "muebles": ("muebles", "l14"), "nunca15": ("nunca", "l15"),
    "seis": ("seis", "l16"), "monos16": ("monos", "l16"), "sesenta": ("sesenta", "l17"), "extraño": ("extraño", "l17"), "empujaban": ("empujaban", "l18"), "lado18": ("lado", "l18"),
    "corría": ("corría", "l19"), "abrazar19": ("abrazar", "l19"),
    "internet": ("internet", "l20"), "explotó": ("explotó", "l21"), "millones": ("millones", "l22"), "arrastrar": ("arrastrar", "l22"), "solos": ("solos", "l23"),
    "lindo": ("lindo", "l24"), "jugar": ("jugar", "l25"), "comer26": ("comer", "l26"), "soltar": ("soltar", "l26"), "lugar": ("lugar", "l27"),
    "diciembre": ("diciembre", "l28"), "cambió": ("cambió", "l28"), "miércoles": ("miércoles", "l29"), "decaído": ("decaído", "l29"), "comer29": ("comer", "l29"),
    "caca": ("caca", "l30"), "parásito30": ("parásito", "l30"), "bichito": ("bichito", "l31"), "panza31": ("panza", "l31"), "enferma": ("enferma", "l31"),
    "suero": ("suero", "l32"), "remedios32": ("remedios", "l32"), "sangre": ("sangre", "l32"),
    "viernes": ("viernes", "l33"), "débil": ("débil", "l33"), "masajes": ("masajes", "l34"), "remedios34": ("remedios", "l34"), "alcanzó": ("alcanzó", "l35"),
    "murió": ("murió", "l36"), "año36": ("año", "l36"),
    "parásito37": ("parásito", "l37"), "sabe37": ("sabe", "l37"), "sospechan": ("sospechan", "l38"), "investigando": ("investigando", "l38"),
    "despidieron": ("despidieron", "l39"), "cosa": ("cosa", "l39"), "peluche40": ("peluche", "l40"), "mamá41": ("mamá", "l41"), "primer": ("primer", "l41"),
    "mundo": ("mundo", "l42"), "abrazara": ("abrazara", "l42"), "abrazo": ("abrazo", "l43"), "lado43": ("lado", "l43"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("quiere", "peluche2", "fue4", "solo8", "nunca15", "empujaban", "explotó", "solos", "lugar", "cambió", "parásito30",
                         "débil", "alcanzó", "sabe37", "peluche40", "lado43")]
# latidos del monitor en la escena del corazón (se van espaciando hasta parar en "no alcanzó")
latidos = []
x = 0.0
lat = M["viernes"] - 0.6
paso = 0.75
while lat < M["alcanzó"] - 0.2:
    latidos.append(round(lat, 3))
    lat += paso
    paso *= 1.07
pings = [round(M["explotó"] + 0.08 * k + 0.05 * (k % 3), 3) for k in range(14)]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes, "latidos": latidos, "pings": pings,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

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


def toc(t0, vol=0.5):
    """Casco sobre tablas de madera."""
    d = int(0.35 * SR)
    a = np.arange(d) / SR
    cuerpo = np.sin(2 * np.pi * (150 + 90 * np.exp(-a * 60)) * a) * np.exp(-a * 28)
    madera = np.sin(2 * np.pi * 620 * a) * np.exp(-a * 55) * 0.5
    clic = pasabajos(rng.standard_normal(d), 3) * np.exp(-a * 160) * 0.7
    mezclar(t0, cuerpo + madera + clic, vol, rng.uniform(-0.15, 0.15))


def murmullo(t0, t1, vol=0.05):
    """Gente que murmura en el patio."""
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    r = pasabajos(rng.standard_normal(i1 - i0), 18) - pasabajos(rng.standard_normal(i1 - i0), 120)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * a + 1) * np.sin(2 * np.pi * 1.9 * a)
    s = r * mod * np.clip(a / 1.0, 0, 1) * np.clip((a[-1] - a) / 1.0, 0, 1)
    s /= np.abs(s).max() + 1e-9
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += np.roll(s, 400) * vol


def aplauso(t0, dur=2.2, vol=0.14):
    d = int(dur * SR)
    a = np.arange(d) / SR
    palmas = (rng.random(d) < 0.006).astype(float)
    s = np.convolve(palmas * rng.standard_normal(d), np.exp(-np.arange(int(0.01 * SR)) / (0.002 * SR)), mode="same")
    s = (s - pasabajos(s, 5)) * np.clip(a / 0.2, 0, 1) * np.clip((dur - a) / 0.8, 0, 1)
    mezclar(t0, s / (np.abs(s).max() + 1e-9), vol)


def zumbido(t0, vol=0.3):
    """Error: dos notas graves que chocan."""
    d = int(0.7 * SR)
    a = np.arange(d) / SR
    s = (np.sign(np.sin(2 * np.pi * 110 * a)) + np.sign(np.sin(2 * np.pi * 116.5 * a))) * 0.3 * np.exp(-a * 3)
    mezclar(t0, pasabajos(s, 8), vol)


def latido(t0, t1, bpm=72, vol=0.3):
    x = t0
    while x < t1:
        boom(x, vol * 0.5)
        boom(x + 0.22, vol * 0.35)
        x += 60 / bpm




def bip(t0, f0=1000, dur=0.12, vol=0.14):
    """Bip de monitor de hospital."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * f0 * a) * np.clip(a / 0.005, 0, 1) * np.clip((dur - a) / 0.02, 0, 1)
    mezclar(t0, s, vol)


def chicharras(t0, t1, vol=0.035):
    """Cigarras de verano japonés: zumbido agudo que late."""
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    r = rng.standard_normal(i1 - i0)
    r = r - pasabajos(r, 3)
    mod = (0.5 + 0.5 * np.sin(2 * np.pi * 7 * a) ** 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * a))
    s = pasabajos(r, 2) * mod * np.clip(a / 1.0, 0, 1) * np.clip((a[-1] - a) / 1.0, 0, 1)
    s /= np.abs(s).max() + 1e-9
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += np.roll(s, 300) * vol


def chillido(t0, vol=0.08):
    """Grito cortito de monito."""
    d = int(0.28 * SR)
    a = np.arange(d) / SR
    f = 1500 + 900 * np.sin(np.pi * a / 0.28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * a / 0.28) ** 2
    mezclar(t0, s, vol, rng.uniform(-0.6, 0.6))


# colchón: acordes suaves y tristes, uno por escena
BASES = [[55, 82.4, 130.8, 164.8], [65.4, 98, 164.8, 196], [58.3, 87.3, 146.8, 174.6], [65.4, 98, 155.6, 196], [49, 73.4, 116.5],
         [55, 82.4, 138.6, 164.8], [65.4, 98, 164.8, 196], [51.9, 77.8, 123.5], [46.2, 69.3, 110], [49, 73.4, 116.5],
         [43.7, 65.4, 103.8], [46.2, 69.3, 110, 138.6], [55, 82.4, 130.8, 164.8]]
colchon = np.zeros(n)
for k, e in enumerate(escenas):
    t0 = e["inicio"]
    t1 = escenas[k + 1]["inicio"] if k + 1 < len(escenas) else duracion + 1
    en = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    if e["id"] == "corazon":
        en = en * np.clip(1 - (tt - M["alcanzó"] + 0.3) / 0.4, 0.15, 1)  # casi silencio después de "no alcanzó"
    for f in BASES[k]:
        for det in (-0.25, 0.25):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += en * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
nivel = 0.13 + 0.2 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)
nivel *= np.clip((duracion - tt) / 1.4, 0, 1)
out += (colchon * nivel)[:, None]

# cajita de música (notas sueltas y lentas) en el gancho, en los amigos y en el final
ESCALA = [523.3, 587.3, 659.3, 784, 880, 1046.5]
for t0, t1 in ((0.5, E["nace"]["inicio"]), (E["amigos"]["inicio"] + 0.3, E["enfermo"]["inicio"]), (E["final"]["inicio"] + 0.5, fin_voz + 2.5)):
    x = t0
    while x < t1:
        ding(x, ESCALA[rng.integers(0, len(ESCALA))], 0.07)
        x += 0.6 + rng.random() * 0.6

chicharras(E["nace"]["inicio"], E["cuidadores"]["inicio"] + 0.5)
pajaros(E["montana"]["inicio"], E["viral"]["inicio"], 0.05)
pajaros(E["amigos"]["inicio"], E["enfermo"]["inicio"], 0.05)
for k in range(4):
    chillido(M["empujaban"] + 0.1 + 0.35 * k, 0.07)
for k in range(5):
    chillido(M["jugar"] + 0.2 + 0.6 * k, 0.05)
murmullo(E["viral"]["inicio"] + 1, E["amigos"]["inicio"], 0.04)
for pg in pings:
    ding(pg, 1760 + 220 * rng.integers(0, 3), 0.06)
for lb in latidos:
    bip(lb, 1000, 0.12, 0.13)
bip(M["alcanzó"] - 0.1, 1000, 1.6, 0.08)  # tono largo, bajito
ding(M["parásito30"], 1318.5, 0.12)
boom(0.0, 0.6)
for g in golpes:
    boom(g, 0.3)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.24)
boom(fin_voz + 0.5, 0.5)

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], round(e['inicio'],1)) for e in escenas]}")
