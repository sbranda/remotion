"""Arma la línea de tiempo del reel "Hans, el caballo listo" y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.92 -o public/voz/lN.wav
(lineas.txt tiene los nombres escritos como suenan: "Jans", "fon Ósten", "Óscar Fungst";
acá se vuelven a escribir como se ven en pantalla). Cada locución se parte donde la voz hace pausa
(silencedetect de ffmpeg) y, dentro de cada parte, las palabras se reparten según sus sílabas.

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
_EN_PANTALLA = [
    ("Vílhelm fon Ósten", "Wilhelm von Osten"), ("Fon Ósten", "Von Osten"), ("fon Ósten", "von Osten"),
    ("Óscar Fungst", "Oskar Pfungst"), ("Fungst", "Pfungst"), ("Jans", "Hans"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = t.replace(dicho, visto)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
ESCENAS = [
    ("gancho", ["l1", "l2", "l3", "l4"], 0.3),
    ("maestro", ["l5", "l6", "l7"], 0.7),
    ("pata", ["l8", "l9", "l10", "l11"], 0.7),
    ("comision", ["l12", "l13", "l14", "l15", "l16"], 0.7),
    ("detective", ["l17", "l18"], 0.7),
    ("prueba1", ["l19", "l20"], 0.7),
    ("prueba2", ["l21", "l22", "l23"], 0.7),
    ("prueba3", ["l24", "l25"], 0.7),
    ("pregunta", ["l26"], 0.7),
    ("truco1", ["l27", "l28"], 0.7),
    ("truco2", ["l29"], 0.7),
    ("truco3", ["l30", "l31", "l32"], 0.7),
    ("humanos", ["l33", "l34"], 0.7),
    ("despues", ["l35", "l36"], 0.7),
    ("hoy", ["l37", "l38", "l39"], 0.7),
    ("final", ["l40", "l41", "l42"], 0.8),
]
PAUSA = 0.5
EXTRA = {"gancho": 0.6, "comision": 0.6, "detective": 1.0, "prueba2": 0.8, "prueba3": 1.0, "pregunta": 0.8, "truco2": 0.4, "truco3": 1.4, "humanos": 0.6, "despues": 0.6, "hoy": 0.6}
COLA_FINAL = 3.2
SILABAS_ESPECIALES = {"hans": 1, "pfungst": 1, "von": 1, "wilhelm": 2}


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


CLAVES = {
    "caballo": ("caballo", "l1"), "sumar1": ("sumar", "l1"), "dos2": ("dos", "l2"), "tres2": ("tres", "l2"), "golpea": ("golpea", "l2"), "cinco": ("cinco", "l2"),
    "alemania": ("alemania", "l3"), "científicos": ("científicos", "l3"), "secreto": ("secreto", "l4"), "cara4": ("cara", "l4"),
    "berlín": ("berlín", "l5"), "cien": ("cien", "l5"), "dueño6": ("dueño", "l6"), "wilhelm": ("wilhelm", "l6"), "profesor": ("profesor", "l6"),
    "animales": ("animales", "l7"), "escuela": ("escuela", "l7"),
    "golpeando": ("golpeando", "l8"), "pata8": ("pata", "l8"), "golpe9": ("golpe", "l9"), "dos9": ("dos", "l9"), "así9": ("así", "l9"),
    "sumaba": ("sumaba", "l10"), "restaba": ("restaba", "l10"), "hora": ("hora", "l10"), "monedas": ("monedas", "l10"),
    "entrada": ("entrada", "l11"), "plata": ("plata", "l11"), "creyeran": ("creyeran", "l11"),
    "truco12": ("truco", "l12"), "trece": ("trece", "l12"), "veterinario": ("veterinario", "l13"), "circo": ("circo", "l13"), "zoológico": ("zoológico", "l13"), "maestros": ("maestros", "l13"),
    "pata14": ("pata", "l14"), "dueño14": ("dueño", "l14"), "público": ("público", "l14"), "trampa15": ("trampa", "l15"), "desconocido": ("desconocido", "l16"),
    "duda": ("duda", "l17"), "alumno": ("alumno", "l17"), "pfungst": ("pfungst", "l18"), "trampa18": ("trampa", "l18"), "respuesta18": ("respuesta", "l18"),
    "primera": ("primera", "l19"), "dueño19": ("dueño", "l19"), "igual": ("igual", "l19"), "truco20": ("truco", "l20"),
    "segunda": ("segunda", "l21"), "sabe21": ("sabe", "l21"), "oído": ("oído", "l22"), "separado": ("separado", "l22"), "nadie": ("nadie", "l22"), "falla": ("falla", "l23"),
    "tercera": ("tercera", "l24"), "anteojeras": ("anteojeras", "l24"), "ver24": ("=ver", "l24"), "siempre": ("siempre", "l25"), "nunca25": ("nunca", "l25"),
    "cambió": ("cambió", "l26"), "sumar26": ("sumar", "l26"), "mirando": ("mirando", "l26"),
    "inclinás": ("inclinás", "l27"), "pata27": ("pata", "l27"), "empezá": ("empezá", "l28"),
    "tenso": ("tenso", "l29"), "uno29": ("=uno", "l29"), "dos29": ("=dos", "l29"), "tres29": ("=tres", "l29"), "cuatro29": ("=cuatro", "l29"),
    "llega": ("llega", "l30"), "justo": ("justo", "l30"), "levantás": ("levantás", "l30"), "relajás": ("relajás", "l30"), "para31": ("para", "l31"),
    "sumar32": ("sumar", "l32"), "caras": ("caras", "l32"),
    "caballo33": ("caballo", "l33"), "número33": ("número", "l33"), "mano": ("mano", "l33"), "parar": ("parar", "l34"), "sin34": ("sin", "l34"),
    "nunca35": ("nunca", "l35"), "murió": ("murió", "l35"), "guerra": ("guerra", "l36"), "terminó": ("terminó", "l36"),
    "ciencia": ("ciencia", "l37"), "efecto": ("efecto", "l37"), "listo": ("listo", "l37"), "respuesta38": ("respuesta", "l38"), "soplarla": ("soplarla", "l38"),
    "perros": ("perros", "l39"), "computadoras": ("computadoras", "l39"),
    "números": ("números", "l40"), "cosa": ("cosa", "l40"), "mostramos": ("mostramos", "l41"), "próxima": ("próxima", "l42"), "respuesta42": ("respuesta", "l42"), "cara42": ("cara", "l42"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("caballo", "cinco", "cara4", "profesor", "trece", "trampa15", "desconocido", "pfungst", "falla", "nunca25", "mirando",
                         "empezá", "para31", "caras", "sin34", "guerra", "efecto", "cara42")]
# golpes de casco (toc) que se ven y se escuchan
cascos = []
g0 = M["golpea"] + 0.15
cascos += [round(g0 + 0.36 * k, 3) for k in range(5)]
cascos += [round(M["golpe9"], 3), round(M["dos9"], 3), round(M["dos9"] + 0.3, 3)]
cascos += [round(M[k], 3) for k in ("uno29", "dos29", "tres29", "cuatro29")]
cascos += [round(M["llega"] + 0.1, 3)]
manos = []
x = M["mano"] + 0.35
while x < M["parar"] - 0.1:
    manos.append(round(x, 3))
    x += 0.42

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes, "cascos": cascos, "manos": manos,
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


# colchón: acordes suaves de cuento con misterio, uno por escena
BASES = [[55, 82.4, 130.8, 164.8], [65.4, 98, 164.8, 196], [58.3, 87.3, 146.8], [55, 82.4, 130.8], [49, 73.4, 116.5], [55, 82.4, 138.6],
         [51.9, 77.8, 123.5], [46.2, 69.3, 110], [49, 73.4, 116.5], [55, 82.4, 130.8], [51.9, 77.8, 123.5], [65.4, 98, 164.8, 196],
         [58.3, 87.3, 146.8], [46.2, 69.3, 110, 138.6], [61.7, 92.5, 146.8, 185], [65.4, 98, 164.8, 196]]
colchon = np.zeros(n)
for k, e in enumerate(escenas):
    t0 = e["inicio"]
    t1 = escenas[k + 1]["inicio"] if k + 1 < len(escenas) else duracion + 1
    en = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    if e["id"] in ("truco2", "pregunta"):
        en = en * 0.35  # casi silencio: solo los cascos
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
for t0, t1 in ((0.5, E["maestro"]["inicio"]), (E["final"]["inicio"] + 0.5, fin_voz + 2)):
    x = t0
    while x < t1:
        ding(x, ESCALA[rng.integers(0, len(ESCALA))], 0.08)
        x += 0.5 + rng.random() * 0.5

murmullo(E["gancho"]["inicio"] + 2.5, E["maestro"]["inicio"] + 1, 0.04)
murmullo(E["comision"]["inicio"], E["detective"]["inicio"], 0.045)
aplauso(M["cinco"] + 1.6, 2.4, 0.13)
aplauso(M["trampa15"] + 0.4, 2.0, 0.12)
for c in cascos:
    toc(c, 0.55)
for c in manos:
    toc(c, 0.3)
for k in ("igual",):
    ding(M[k], 1318.5, 0.16)
for k in ("falla", "nunca25"):
    zumbido(M[k], 0.28)
latido(E["truco2"]["inicio"], E["truco3"]["inicio"] + 1.5, 76, 0.35)
ding(M["relajás"], 1046.5, 0.14)
boom(0.0, 0.7)
for g in golpes:
    boom(g, 0.33)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.28)
toc(fin_voz + 0.5, 0.7)
boom(fin_voz + 0.5, 0.6)

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], round(e['inicio'],1)) for e in escenas]}")
