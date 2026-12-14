"""Arma la línea de tiempo del reel (subtítulos palabra por palabra) y el ambiente sonoro.

Los tres clips de Gemini ya traen la voz. Los tiempos de cada frase salen de mirar la
energía del audio (pausas de 50 ms) y de los subtítulos quemados en los clips; dentro de
cada frase, las palabras se reparten según la cantidad de sílabas.

Uso: python3 scripts/construir.py   (escribe src/linea-de-tiempo.json y public/audio/ambiente.wav)
"""
import json
import re
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
FPS = 30

# ---------------------------------------------------------------- montaje (segundos del reel)
GANCHO = 3.2
CLIPS = [
    # id, archivo, inicio en el reel, desde (segundo del clip), hasta (segundo del clip)
    {"id": "punta-cuevas", "src": "clips/1-punta-cuevas.mp4", "inicio": 3.0, "desde": 0.0, "hasta": 10.0},
    {"id": "mimosa", "src": "clips/2-mimosa.mp4", "inicio": 12.6, "desde": 0.0, "hasta": 10.0},
    {"id": "ilusion", "src": "clips/3-ilusion.mp4", "inicio": 21.9, "desde": 0.55, "hasta": 10.0},
]
FIN_VOZ = 21.9 - 0.55 + 9.0  # el presentador termina de hablar
DURACION = FIN_VOZ + 4.6

# frases: (clip, inicio y fin en segundos del clip, texto)
FRASES = [
    (0, 0.20, 1.60, "Estoy parado en Punta Cuevas,"),
    (0, 1.80, 3.05, "mirando el Golfo Nuevo."),
    (0, 3.25, 4.95, "Antes de que asomara cualquier barco"),
    (0, 5.00, 6.55, "en julio de 1865,"),
    (0, 6.90, 9.75, "este lugar era solo viento, marea y silencio patagónico."),
    (1, 0.20, 3.35, "Ahí, sobre estas aguas, asomó el velero Mimosa"),
    (1, 3.55, 6.10, "el 28 de julio de 1865,"),
    (1, 6.15, 7.75, "la tierra firme estaba"),
    (1, 8.05, 9.75, "por fin a la vista."),
    (2, 1.20, 3.60, "Y así, en este rincón de la Patagonia,"),
    (2, 4.05, 5.85, "donde la historia y el mar se encuentran,"),
    (2, 6.45, 9.00, "todavía se respira aquella valiente ilusión."),
]
SILABAS_ESPECIALES = {"1865": 11, "28": 4}


def silabas(palabra: str) -> int:
    limpia = re.sub(r"[^\wáéíóúüñ]", "", palabra.lower())
    if limpia in SILABAS_ESPECIALES:
        return SILABAS_ESPECIALES[limpia]
    return max(1, len(re.findall(r"[aeiouáéíóúü]+", limpia)))


def reel(clip: int, t: float) -> float:
    c = CLIPS[clip]
    return round(c["inicio"] + t - c["desde"], 3)


palabras = []
for clip, ini, fin, texto in FRASES:
    ps = texto.split()
    pesos = [silabas(p) + 0.6 for p in ps]
    total = sum(pesos)
    t = ini
    for p, w in zip(ps, pesos):
        d = (fin - ini) * w / total
        palabras.append({"texto": p, "inicio": reel(clip, t), "fin": reel(clip, t + d)})
        t += d
    palabras[-1]["finFrase"] = True

# golpes de cámara (zoom rápido + destello) en palabras clave
CLAVES = {"1865,": "1865", "Mimosa": "Mimosa", "28": "28", "ilusión.": "ilusión"}
golpes = [p["inicio"] for p in palabras if p["texto"] in CLAVES]

lt = {
    "fps": FPS,
    "ancho": 1080,
    "alto": 1920,
    "duracion": round(DURACION, 3),
    "gancho": GANCHO,
    "finVoz": round(FIN_VOZ, 3),
    "clips": CLIPS,
    "palabras": palabras,
    "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(DURACION * SR)
rng = np.random.default_rng(1865)
t = np.arange(n) / SR
out = np.zeros((n, 2))


def env(t0, t1, ataque=0.5, caida=0.5):
    e = np.clip((t - t0) / ataque, 0, 1) * np.clip((t1 - t) / caida, 0, 1)
    return e


# viento y mar: ruido marrón con oleaje lento
blanco = rng.standard_normal(n)
marron = np.cumsum(blanco)
marron -= np.convolve(marron, np.ones(SR // 4) / (SR // 4), mode="same")
marron /= np.abs(marron).max()
ola = 0.55 + 0.45 * np.sin(2 * np.pi * t / 7.5) ** 2
viento = marron * ola
out[:, 0] += 0.20 * viento
out[:, 1] += 0.20 * np.roll(viento, 900)

# colchón épico: acordes de La menor → Fa → Do → Sol, cuerdas sintéticas suaves
ACORDES = [(0, [110, 164.8, 220, 261.6]), (8, [87.3, 174.6, 220, 261.6]), (16, [130.8, 196, 261.6, 329.6]), (24, [98, 196, 246.9, 293.7])]
colchon = np.zeros(n)
for k, (t0, notas) in enumerate(ACORDES):
    t1 = ACORDES[k + 1][0] if k + 1 < len(ACORDES) else DURACION + 1
    e = env(t0 - 0.8, t1 + 0.8, 1.6, 1.6)
    for f in notas:
        for det in (-0.35, 0.35):
            fase = rng.uniform(0, 2 * np.pi)
            s = np.sin(2 * np.pi * (f + det) * t + fase) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * t + fase)
            colchon += e * s
colchon *= 0.8 + 0.2 * np.sin(2 * np.pi * t * 0.25)
colchon /= np.abs(colchon).max()
# más presente en el gancho y el cierre, abajo mientras habla el presentador
nivel = 0.10 + 0.14 * env(-1, GANCHO, 0.01, 0.6) + 0.32 * env(FIN_VOZ - 0.2, DURACION + 2, 1.2, 0.01)
nivel *= np.clip((DURACION - t) / 1.2, 0, 1)
out += (colchon * nivel)[:, None]


def boom(t0, vol=1.0):
    i0 = int(t0 * SR)
    d = int(1.8 * SR)
    tt = np.arange(d) / SR
    f = 42 + 50 * np.exp(-tt * 9)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.8)
    ruido = rng.standard_normal(d) * np.exp(-tt * 18) * 0.35
    s = (s + ruido) * vol
    fin = min(n, i0 + d)
    out[i0:fin] += s[: fin - i0, None]


def whoosh(t_pico, dur=0.7, vol=0.5):
    d = int(dur * SR)
    i0 = int((t_pico - dur * 0.7) * SR)
    tt = np.linspace(0, 1, d)
    ruido = rng.standard_normal(d)
    # barrido: mezcla de ruido filtrado cada vez más brillante
    suave = np.convolve(ruido, np.ones(40) / 40, mode="same")
    s = (suave * (1 - tt) + ruido * 0.35 * tt) * np.sin(np.pi * np.clip(tt / 0.7, 0, 1) * 0.5) ** 2 * np.clip((1 - tt) / 0.3, 0, 1)
    s *= vol / np.abs(s).max()
    pan = np.linspace(-1, 1, d)
    fin = min(n, i0 + d)
    out[i0:fin, 0] += (s * (1 - pan) / 2)[: fin - i0]
    out[i0:fin, 1] += (s * (1 + pan) / 2)[: fin - i0]


boom(0.0, 1.0)
boom(1.05, 0.8)
boom(2.15, 0.9)
whoosh(3.05, 0.8, 0.7)
for c in CLIPS[1:]:
    whoosh(c["inicio"] + 0.3, 1.0, 0.35)
for g in golpes:
    boom(g, 0.35)
boom(FIN_VOZ + 0.35, 0.9)

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {DURACION:.2f} s, golpes en {golpes}")
