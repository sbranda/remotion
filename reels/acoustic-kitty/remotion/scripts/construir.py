"""Arma la línea de tiempo del reel "Acoustic Kitty, el gato espía de la CIA" y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.9 -o public/voz/lN.wav
(lineas.txt tiene algunos nombres escritos como suenan para que la voz los lea bien; acá se vuelven a
escribir como se ven en pantalla). Cada locución se parte donde la voz hace pausa (silencedetect de ffmpeg)
y, dentro de cada parte, las palabras se reparten según sus sílabas.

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
_EN_PANTALLA = [("Sía", "CIA"), ("Acústic Kíti", "Acoustic Kitty"), ("Marqueti", "Marchetti"), ("Uáshinton", "Washington"), ("Víctor", "Victor")]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = re.sub(dicho, visto, t, flags=re.I)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 4), 1.0), ("guerra", L(5, 7), 0.7), ("cia", L(8, 10), 0.7), ("idea", L(11, 14), 0.7), ("paso1", L(15, 17), 0.8),
    ("paso2", L(18, 21), 0.8), ("paso3", L(22, 25), 0.8), ("plata", L(26, 28), 0.8), ("mision", L(29, 31), 0.8), ("taxi", L(32, 34), 0.6),
    ("dudas", L(35, 37), 1.4), ("otra", L(38, 40), 0.8), ("papel", L(41, 44), 0.8), ("final", L(45, 48), 0.9),
]
PAUSA = 0.85
PAUSAS_LARGAS = {"l3": 0.2, "l4": 0.4, "l46": 0.5, "l12": 0.3, "l21": 0.3, "l33": 0.5, "l34": 0.6, "l47": 0.4, "l48": 0.9}  # silencio extra antes de esta locución
EXTRA = {"gancho": 0.5, "idea": 1.0, "paso2": 0.6, "paso3": 0.5, "plata": 0.6, "taxi": 0.6, "dudas": 0.6, "otra": 0.8, "papel": 0.8}
COLA_FINAL = 4.0
SILABAS_ESPECIALES = {"cia": 3, "acoustic": 3, "kitty": 2, "marchetti": 3, "washington": 3}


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
        voces.append({"id": vid, "src": f"voz/{vid}.wav", "inicio": round(t, 3), "duracion": round(d, 3)})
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
    "gato": ("gato", "l1"), "común": ("común", "l2"), "micrófono": ("micrófono", "l3"), "cia3": ("cia", "l3"), "segundos": ("segundos", "l4"), "dicen": ("dicen", "l4"),
    "sesenta": ("sesenta", "l5"), "armas": ("armas", "l6"), "espiaban": ("espiaban", "l7"), "fría": ("fría", "l7"),
    "grupo": ("grupo", "l8"), "escuchar": ("escuchar", "l9"), "problema9": ("problema", "l10"), "atención": ("atención", "l10"),
    "rarísima": ("rarísima", "l11"), "gato11": ("gato", "l12"), "nadie": ("nadie", "l13"), "acoustic": ("acoustic", "l14"), "escucha": ("escucha", "l14"),
    "paso1": ("paso", "l15"), "veterinario": ("veterinario", "l16"), "anestesia": ("anestesia", "l16"), "micrófono16": ("micrófono", "l17"), "oreja16": ("oreja", "l17"),
    "paso2": ("paso", "l18"), "cabeza": ("cabeza", "l19"), "radio": ("radio", "l19"), "cable": ("cable", "l20"), "cola19": ("cola", "l20"), "antena": ("antena", "l21"),
    "paso3": ("paso", "l22"), "problema22": ("problema", "l23"), "perro": ("perro", "l24"), "quiere": ("quiere", "l24"), "aburría": ("aburría", "l25"), "hambre24": ("hambre", "l25"),
    "operaron": ("operaron", "l26"), "hambre25": ("hambre", "l26"), "años": ("años", "l27"), "plata": ("plata", "l28"),
    "misión": ("misión", "l29"), "parque": ("parque", "l30"), "embajada": ("embajada", "l30"), "banco": ("banco", "l30"), "camioneta": ("camioneta", "l31"), "soltaron": ("soltaron", "l31"),
    "cruzó": ("cruzó", "l32"), "taxi": ("taxi", "l33"), "fin": ("fin", "l34"), "espía33": ("espía", "l34"),
    "menos": ("menos", "l35"), "marchetti": ("marchetti", "l36"), "otros": ("otros", "l37"), "no36": ("no", "l37"),
    "exjefe": ("exjefe", "l38"), "sacaron": ("sacaron", "l39"), "cosieron": ("cosieron", "l39"), "feliz": ("feliz", "l39"), "lastimado": ("lastimado", "l40"), "broma": ("broma", "l40"),
    "seguro": ("seguro", "l41"), "papel": ("papel", "l41"), "después": ("después", "l41"), "entrenar": ("entrenar", "l42"), "cortas": ("cortas", "l42"),
    "espiar": ("espiar", "l43"), "servía": ("servía", "l43"), "cerró": ("cerró", "l44"),
    "siempre": ("siempre", "l45"), "ungato": ("gato", "l45", 2), "próxima": ("próxima", "l46"), "fijo": ("fijo", "l46"), "tranquilo": ("tranquilo", "l47"), "espiando": ("espiando", "l47"), "probablemente": ("probablemente", "l48"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("micrófono", "cia3", "segundos", "ungato", "fría", "atención", "gato11", "acoustic", "paso1", "oreja16", "paso2", "antena", "paso3", "quiere",
                         "plata", "misión", "soltaron", "fin", "marchetti", "no36", "feliz", "broma", "papel", "servía", "cerró", "espiando")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1967)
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


def contrabajo(t0, f, dur, vol=0.5):
    """Nota de contrabajo pizzicato (jazz de espías)."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    fase = 2 * np.pi * f * a
    s = (np.sin(fase) + 0.5 * np.sin(2 * fase) + 0.2 * np.sin(3 * fase)) * np.exp(-a * 3.2) * np.clip(a / 0.006, 0, 1)
    s += pasabajos(rng.standard_normal(d), 8) * np.exp(-a * 60) * 0.4
    mezclar(t0, s * np.clip((dur - a) / 0.05, 0, 1), vol, -0.1)


def escobilla(t0, vol=0.08, largo=0.12):
    d = int(largo * SR)
    a = np.arange(d) / SR
    r = rng.standard_normal(d)
    s = (r - pasabajos(r, 4)) * np.exp(-a * 30)
    mezclar(t0, s, vol, 0.25)


def estatica(t0, dur, vol=0.18):
    """Estática de radio con chasquidos."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    r = rng.standard_normal(d)
    s = (r - pasabajos(r, 3)) * (0.5 + 0.5 * (rng.random(d) > 0.997)) * np.clip(a / 0.05, 0, 1) * np.clip((dur - a) / 0.15, 0, 1)
    s *= 0.6 + 0.4 * np.sin(2 * np.pi * 7 * a)
    mezclar(t0, s, vol)


def bip(t0, f=1800, dur=0.09, vol=0.12):
    d = int(dur * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * f * a) * np.clip(a / 0.004, 0, 1) * np.clip((dur - a) / 0.01, 0, 1), vol, 0.3)


def frenada(t_fin, dur=1.0, vol=0.35):
    """Chirrido de gomas: ruido filtrado alrededor de 2-3 kHz con modulación."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    fase = 2 * np.pi * np.cumsum(2600 + 300 * np.sin(2 * np.pi * 13 * a) - 500 * a / dur) / SR
    s = (np.sin(fase) + 0.4 * np.sin(1.51 * fase)) * (0.7 + 0.3 * rng.standard_normal(d)) * np.clip(a / 0.08, 0, 1) * np.clip((dur - a) / 0.05, 0, 1)
    mezclar(t_fin - dur, s, vol)


def bocina(t0, dur=0.5, vol=0.2):
    d = int(dur * SR)
    a = np.arange(d) / SR
    s = sum(np.sign(np.sin(2 * np.pi * f * a)) * 0.5 for f in (370, 466)) * np.clip(a / 0.02, 0, 1) * np.clip((dur - a) / 0.03, 0, 1)
    mezclar(t0, pasabajos(s, 6), vol)


def maullido(t0, vol=0.35):
    """Miau corto: fundamental que sube y baja con armónicos y una vocal ("i-a-u")."""
    dur = 0.75
    d = int(dur * SR)
    a = np.arange(d) / SR
    q = a / dur
    f0 = 520 + 380 * np.sin(np.pi * np.clip(q * 1.3, 0, 1)) - 180 * q
    fase = 2 * np.pi * np.cumsum(f0) / SR
    brillo = np.interp(q, [0, 0.35, 1], [0.9, 0.6, 0.15])
    s = sum((brillo ** (k - 1)) * np.sin(k * fase) / k ** 0.5 for k in range(1, 9))
    s *= np.clip(q / 0.08, 0, 1) * np.clip((1 - q) / 0.3, 0, 1)
    mezclar(t0, s / np.abs(s).max(), vol)


# jazz de espías: contrabajo caminando en mi menor + escobilla, con cortes dramáticos
negra = 60 / 116
LINEA = [82.4, 98.0, 110.0, 116.5, 123.5, 116.5, 110.0, 98.0, 82.4, 98.0, 110.0, 130.8, 123.5, 110.0, 98.0, 92.5]


def tramo_jazz(t0, t1, vol=0.42, linea=LINEA):
    x, k = t0, 0
    while x < t1 - 0.05:
        contrabajo(x, linea[k % len(linea)], min(negra * 0.95, t1 - x), vol)
        escobilla(x + negra * 0.5, 0.05)
        if k % 2 == 1:
            escobilla(x, 0.09, 0.25)
        x += negra
        k += 1


tramo_jazz(0.3, M["taxi"] - 1.0)
# el taxi: frenada, golpe y silencio
frenada(M["taxi"] + 0.05, 1.0, 0.4)
bocina(M["taxi"] + 0.05, 0.45, 0.14)
boom(M["taxi"] + 0.08, 1.0)
# las dudas: pulso grave lento
for x in np.arange(E["dudas"]["inicio"] + 0.4, E["otra"]["inicio"], negra * 2):
    contrabajo(x, 82.4, negra * 1.8, 0.38)
# la otra versión: la línea en mayor, más alegre
tramo_jazz(E["otra"]["inicio"] + 0.2, E["papel"]["inicio"], 0.32, [98.0, 123.5, 146.8, 164.8, 146.8, 123.5, 110.0, 130.8])
# el papel secreto: tecleo de máquina de escribir + pulso
for x in np.arange(M["seguro"], E["final"]["inicio"] - 0.4, negra * 2):
    contrabajo(x, 82.4 if (x // (negra * 2)) % 2 else 73.4, negra * 1.8, 0.33)
for x in np.arange(M["papel"], M["papel"] + 1.6, 0.11):
    escobilla(x + rng.uniform(0, 0.04), 0.14, 0.04)
# cierre: vuelve el jazz y termina con un maullido
tramo_jazz(E["final"]["inicio"] + 0.2, M["probablemente"] + 1.2, 0.4)
maullido(fin_voz + 0.35, 0.4)
# micrófono y radio: estática y bips
for k in ("micrófono", "micrófono16", "radio"):
    estatica(M[k] - 0.05, 1.0, 0.13)
for k in ("cabeza", "antena", "escucha"):
    for j in range(3):
        bip(M[k] + 0.12 * j, 1800 + 200 * j)

for g in golpes:
    boom(g, 0.32)
boom(0.0, 0.6)
for e in escenas[1:]:
    if e["id"] != "dudas":
        whoosh(e["inicio"] + 0.15, 0.9, 0.3)
# después del taxi, silencio total hasta las dudas
silencio = 1 - 0.95 * env(M["taxi"] + 1.0, E["dudas"]["inicio"] + 0.2, 0.4, 0.3)
out *= silencio[:, None]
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
