"""Arma la línea de tiempo del reel "Las bombas murciélago" (Project X-Ray, 1943) y su ambiente sonoro.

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
    ("mil novecientos cuarenta y tres", "1943"), ("mil novecientos cuarenta y cuatro", "1944"), ("Láitel Ádams", "Lytle Adams"),
    ("Perl Járbor", "Pearl Harbor"), ("Rúsvelt", "Roosevelt"), ("Cárlsbad", "Carlsbad"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = t.replace(dicho, visto)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 4), 0.5), ("dentista", L(5, 10), 0.6), ("plan", L(11, 13), 0.6), ("paso1", L(14, 15), 0.5), ("paso2", L(16, 17), 0.5),
    ("paso3", L(18, 19), 0.5), ("paso4", L(20, 22), 0.5), ("prueba", L(23, 27), 0.7), ("incendio", L(28, 31), 0.6), ("porton", L(32, 35), 0.7),
    ("despues", L(36, 39), 0.7), ("final", L(40, 43), 0.7),
]
PAUSA = 0.5
PAUSAS_LARGAS = {"l2": 0.2, "l4": 0.2, "l8": 0.2, "l10": 0.2, "l22": 0.5, "l26": 0.2, "l27": 0.3, "l30": 0.5, "l33": 0.1, "l35": 0.2, "l39": 0.2, "l41": 0.4, "l42": 0.4, "l43": 0.4}
EXTRA = {"gancho": 0.6, "dentista": 0.6, "plan": 0.4, "paso1": 0.3, "paso2": 0.4, "paso3": 0.5, "paso4": 0.7, "prueba": 0.8, "incendio": 0.6, "porton": 0.6, "despues": 0.6}
COLA_FINAL = 5.5
SILABAS_ESPECIALES = {"1943": 10, "1944": 10, "pearl": 1, "lytle": 2, "roosevelt": 2}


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
    "fuego1": ("fuego", "l1"), "base1": ("base", "l1"), "seis2": ("seis", "l2"), "bombita3": ("bombita", "l3"), "pelicula": ("película", "l4"),
    "verdad4": ("verdad", "l4"), "año4": ("1943", "l4"),
    "dentista": ("dentista", "l5"), "llamaba": ("lytle", "l6"), "cueva": ("cueva", "l6"), "noticia": ("noticia", "l7"), "pearl": ("pearl", "l7"),
    "idea8": ("idea", "l8"), "bombas8": ("bombas", "l8"), "carta": ("carta", "l9"), "roosevelt": ("roosevelt", "l9"), "nota": ("nota", "l10"),
    "loco": ("loco", "l10"),
    "millones": ("millones", "l11"), "noche11": ("noche", "l11"), "sol11": ("sol", "l11"), "techos11": ("techos", "l11"), "japon12": ("japón", "l12"),
    "madera": ("madera", "l12"), "cuatro13": ("cuatro", "l13"),
    "frio": ("frío", "l14"), "heladera": ("heladera", "l14"), "dormidos14": ("dormidos", "l14"), "hibernar": ("hibernar", "l15"), "pausa15": ("pausa", "l15"),
    "bombita16": ("bombita", "l16"), "capsula": ("cápsula", "l16"), "reloj16": ("reloj", "l16"), "pesaba": ("pesaba", "l17"), "papa": ("papá", "l17"),
    "avion": ("avión", "l18"), "tubo": ("tubo", "l18"), "mil18": ("mil", "l18"), "paracaidas": ("paracaídas", "l19"), "despertaban": ("despertaban", "l19"),
    "volando19": ("volando", "l19"), "escondite": ("escondite", "l20"), "techo20": ("techo", "l20"), "miles": ("miles", "l21"), "gracioso": ("gracioso", "l22"),
    "familias": ("familias", "l22"),
    "desierto": ("desierto", "l23"), "carlsbad": ("carlsbad", "l23"), "filmar": ("filmar", "l24"), "seis24": ("seis", "l24"), "pusieron": ("pusieron", "l24"),
    "quince25": ("quince", "l25"), "calor": ("calor", "l26"), "sol26": ("sol", "l26"), "desperto": ("despertó", "l26"), "volando27": ("volando", "l27"),
    "pensa": ("pensá", "l28"), "busca": ("busca", "l28"), "cerca": ("cerca", "l29"), "base29": ("base", "l29"), "quince30": ("quince", "l30"),
    "dormitorio": ("dormitorio", "l30"), "torre": ("torre", "l31"), "oficinas": ("oficinas", "l31"), "hangares": ("hangares", "l31"), "garajes": ("garajes", "l31"),
    "bomberos32": ("bomberos", "l32"), "secreto": ("secreto", "l32"), "jefe": ("jefe", "l33"), "tres33": ("tres", "l33"), "guardias": ("guardias", "l33"),
    "abrieron": ("abrieron", "l33"), "ceniza": ("ceniza", "l34"), "auto": ("auto", "l35"), "general": ("general", "l35"),
    "no36": ("no", "l36"), "pueblo": ("pueblo", "l37"), "funcionaba": ("funcionaba", "l37", 2), "cancelaron": ("cancelaron", "l38"), "dos38": ("dos", "l38"),
    "nunca": ("nunca", "l39"),
    "perfecto": ("perfecto", "l40"), "escondieron": ("escondieron", "l40"), "quemaron": ("quemaron", "l40"), "ellos": ("ellos", "l41"), "culpa": ("culpa", "l42"),
    "siesta": ("siesta", "l42"), "techo43": ("techo", "l43"), "despiertes": ("despiertes", "l43"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = sorted(M[k] for k in ("fuego1", "seis2", "verdad4", "pearl", "bombas8", "loco", "frio", "bombita16", "avion", "escondite", "miles", "desperto", "base29", "dormitorio",
                               "torre", "oficinas", "hangares", "abrieron", "no36", "cancelaron", "ellos"))

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1943)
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


def aleteo(t0, veces=4, vol=0.25):
    for j in range(veces):
        d = int(0.16 * SR)
        a = np.arange(d) / SR
        s = pasabajos(rng.standard_normal(d), 30) * np.sin(np.pi * a / 0.16) ** 2
        mezclar(t0 + j * 0.24, s * 3, vol, rng.uniform(-0.4, 0.4))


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


def bajo(t0, f, vol=0.2):
    d = int(0.35 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * f * a) * np.exp(-a * 7), vol)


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


def chillido(t0, vol=0.05):
    """Chillidos cortos y agudos de murciélago."""
    for j in range(rng.integers(3, 6)):
        d = int(0.05 * SR)
        a = np.arange(d) / SR
        f = 6200 - 40000 * a + rng.uniform(-500, 500)
        mezclar(t0 + j * 0.085, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * a / 0.05), vol, rng.uniform(-0.6, 0.6))


def tictac(t0, t1, vol=0.12, paso=0.5):
    for j, x in enumerate(np.arange(t0, t1, paso)):
        d = int(0.05 * SR)
        a = np.arange(d) / SR
        mezclar(x, np.sin(2 * np.pi * (2100 if j % 2 else 1600) * a) * np.exp(-a * 120), vol)


def fuego(t0, t1, vol=0.2):
    """Rugido grave con chasquidos."""
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    m = i1 - i0
    a = np.arange(m) / SR
    s = pasabajos(rng.standard_normal(m), 50) * 2.2 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.9 * a))
    s *= np.clip(a / 0.6, 0, 1) * np.clip((t1 - t0 - a) / 0.6, 0, 1)
    out[i0:i1] += (s * vol)[:, None]
    for x in np.arange(t0 + 0.2, t1 - 0.3, 0.11):
        if rng.random() < 0.6:
            d = int(0.02 * SR)
            mezclar(x + rng.uniform(0, 0.08), rng.standard_normal(d) * np.exp(-np.arange(d) / SR * 300), vol * rng.uniform(0.3, 1), rng.uniform(-0.6, 0.6))


def sirena(t0, t1, vol=0.05):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    f = 620 + 220 * np.sin(2 * np.pi * 0.45 * a - np.pi / 2)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(a / 0.6, 0, 1) * np.clip((t1 - t0 - a) / 0.6, 0, 1)
    out[i0:i1] += (s * vol)[:, None]


def ini(esc):
    return E[esc]["inicio"]


fuego(0.0, M["bombita3"] - 0.4, 0.2)
aleteo(M["seis2"] - 0.2, 7, 0.16)
chillido(M["seis2"])
tictac(M["bombita3"] - 0.3, M["pelicula"] - 0.2)
zumbido(M["bombita3"] - 0.4, ini("dentista"), 48, 0.12)
zumbido(ini("dentista"), M["idea8"], 55, 0.08)
aleteo(M["cueva"], 8, 0.12)
chillido(M["cueva"] + 0.2)
corneta(M["idea8"], [523.3, 659.3, 784], 0.07, 0.22)
redoble(M["carta"], ini("plan"), 0.05)
zumbido(ini("plan"), ini("paso1"), 52, 0.1)
redoble(ini("paso1") + 0.2, M["gracioso"] - 1.0, 0.05)
tictac(M["reloj16"], M["pesaba"] - 0.2)
motor(ini("paso3"), M["paracaidas"], 0.12)
aleteo(M["despertaban"], 10, 0.16)
chillido(M["volando19"])
fuego(M["miles"] - 0.2, ini("prueba") - 0.2, 0.14)
zumbido(M["gracioso"] - 0.8, ini("prueba"), 41, 0.16)
redoble(ini("prueba") + 0.3, M["quince25"] - 0.6, 0.05)
tictac(M["quince25"] - 0.4, M["desperto"] - 0.3)
zumbido(M["calor"] - 0.4, M["desperto"], 60, 0.1)
chillido(M["desperto"] + 0.1, 0.07)
aleteo(M["desperto"] + 0.5, 12, 0.2)
tictac(ini("incendio") + 0.3, M["dormitorio"] - 0.4)
zumbido(ini("incendio"), M["dormitorio"], 46, 0.12)
fuego(M["dormitorio"] - 0.1, ini("despues") - 0.3, 0.2)
sirena(M["jefe"] - 0.2, M["ceniza"] - 0.6)
zumbido(M["ceniza"] - 0.5, ini("despues"), 44, 0.12)
redoble(ini("despues") + 0.4, M["cancelaron"] - 0.4, 0.05)
zumbido(M["cancelaron"], ini("final"), 42, 0.12)
redoble(ini("final") + 0.3, M["ellos"] - 0.8, 0.05)
fuego(M["quemaron"], M["culpa"] - 1.2, 0.14)
zumbido(M["siesta"], M["despiertes"], 50, 0.08)
chillido(M["despiertes"] + 1.0, 0.07)
tictac(M["despiertes"] + 1.5, duracion - 0.8, 0.1)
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
