"""Genera shared/audio/ambiente.wav: música de fondo y sonido ambiente sintetizados.

Todo se sintetiza aquí (sin samples externos), así que no hay licencias que
pagar ni créditos que dar. Lee shared/linea-de-tiempo.json para sincronizar
truenos, agua, remos, etc. con las escenas y baja el volumen cuando habla la voz.

Uso: python3 shared/scripts/generar_ambiente.py
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

RAIZ = Path(__file__).resolve().parents[1]
SR = 48000
rng = np.random.default_rng(1971)

lt = json.loads((RAIZ / "linea-de-tiempo.json").read_text())
DUR = lt["duracion"]
N = int(DUR * SR)
T = np.arange(N) / SR
esc = {e["id"]: (e["inicio"], e["inicio"] + e["duracion"]) for e in lt["escenas"]}
m = lt["marcas"]


def ruido(n=N):
    return rng.standard_normal(n)


def filtro(x, tipo, f, orden=2):
    sos = signal.butter(orden, f, btype=tipo, fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def envolvente(puntos):
    """puntos: [(tiempo, ganancia)] interpolados linealmente."""
    ts, gs = zip(*puntos)
    return np.interp(T, ts, gs)


def suave(x, seg=0.4):
    n = int(seg * SR)
    k = np.hanning(n)
    return np.convolve(x, k / k.sum(), mode="same")


def pan(x, p):
    """p en [-1, 1] (constante o array)."""
    a = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def db(x):
    return 10 ** (x / 20)


mezcla = np.zeros((N, 2))

# ---------- Viento: ruido filtrado con ráfagas lentas ----------
lfo = suave(rng.standard_normal(N // 2400 + 2).repeat(2400)[:N], 1.5)
lfo = (lfo - lfo.min()) / (np.ptp(lfo) + 1e-9)
viento = filtro(ruido(), "bandpass", [180, 1400]) * (0.4 + 0.8 * lfo)
viento2 = filtro(ruido(), "bandpass", [250, 1800]) * (0.4 + 0.8 * lfo[::-1])
g_viento = envolvente([
    (0, 0), (0.4, 1), (esc["caida"][1], 0.9), (esc["rayo"][0] + 1, 0.45), (esc["rayo"][1] - 0.4, 0.5),
    (esc["rayo"][1], 0), (esc["cierre"][0], 0), (esc["cierre"][0] + 1, 0.25), (DUR, 0.15),
])
mezcla += np.stack([viento, viento2], 1) * g_viento[:, None] * db(-20)

# ---------- Lluvia: crepitar de alta frecuencia ----------
gotas = (rng.random(N) < 0.012) * rng.standard_normal(N)
lluvia = filtro(ruido() * 0.5 + gotas * 4, "highpass", 2500)
g_lluvia = envolvente([
    (0, 0.25), (esc["caida"][1] - 1, 0.35), (esc["rayo"][0] + 0.5, 1), (esc["rayo"][1] - 0.3, 1), (esc["rayo"][1], 0), (DUR, 0),
])
mezcla += pan(lluvia, 0) * g_lluvia[:, None] * db(-30)
lluvia_r = filtro(ruido() * 0.5 + (rng.random(N) < 0.012) * rng.standard_normal(N) * 4, "highpass", 2500)
mezcla[:, 1] += lluvia_r * g_lluvia * db(-31)


# ---------- Truenos ----------
def trueno(t0, fuerza=1.0, chasquido=False, largo=4.0):
    n = int(largo * SR)
    i0 = int(t0 * SR)
    if i0 >= N:
        return
    n = min(n, N - i0)
    tt = np.arange(n) / SR
    retumbo = filtro(ruido(n), "lowpass", 160, 4)
    pulsos = suave(np.abs(rng.standard_normal(n // 1200 + 2)).repeat(1200)[:n], 0.15)
    env = np.exp(-tt / (largo / 3.5)) * (1 - np.exp(-tt / 0.08)) * (0.6 + pulsos)
    x = retumbo * env * 3.0
    if chasquido:
        crack = filtro(ruido(n), "highpass", 900) * np.exp(-tt / 0.12) * 1.6
        x += crack
    x *= fuerza
    mezcla[i0:i0 + n] += pan(x, rng.uniform(-0.4, 0.4)) * db(-8)


trueno(1.4, 0.5, largo=3.5)
trueno(4.1, 0.7, largo=4.5)
trueno(esc["rayo"][0] + 2.2, 0.5, largo=4)
trueno(m["rayo"] - 0.05, 1.3, chasquido=True, largo=5)
trueno(m["partio"] - 0.1, 0.9, chasquido=True, largo=3)

# Golpe y silencio al cortar a la selva
i0 = int(esc["asientos"][0] * SR)
n = int(1.6 * SR)
tt = np.arange(n) / SR
golpe = np.sin(2 * np.pi * 48 * tt * (1 - tt * 0.3)) * np.exp(-tt / 0.35) * 0.8
golpe += filtro(ruido(n), "lowpass", 300) * np.exp(-tt / 0.15) * 0.6
mezcla[i0:i0 + n] += pan(golpe, 0) * db(-6)

# Silbido de caída (whoosh) en el gancho, sube y baja
whoosh = filtro(ruido(), "bandpass", [400, 3000])
g_w = envolvente([(0, 0), (0.6, 0.6), (2.5, 0.2), (5.8, 0.5), (esc["caida"][1], 0.1), (esc["caida"][1] + 0.5, 0), (DUR, 0)])
mezcla += pan(whoosh, np.sin(T * 1.3) * 0.5) * g_w[:, None] * db(-26)

# ---------- Selva: insectos y aves ----------
selva_ini, selva_fin = esc["asientos"][0] + 1.8, esc["madereros"][1]
insecto = np.zeros(N)
for f, rate, ph in [(4200, 18, 0), (5100, 23, 1.0), (3700, 13, 2.0)]:
    trem = (np.sin(2 * np.pi * rate * T + ph) > 0.2).astype(float)
    trem = suave(trem, 0.01)
    lento = 0.5 + 0.5 * np.sin(2 * np.pi * 0.21 * T + ph * 2)
    insecto += np.sin(2 * np.pi * f * T) * trem * lento
g_insecto = envolvente([(0, 0), (selva_ini, 0), (selva_ini + 2, 1), (esc["arroyo"][1], 0.6), (esc["madereros"][0], 0.3), (selva_fin, 0.8), (selva_fin + 0.5, 0), (DUR, 0)])
mezcla += pan(insecto, 0.3) * g_insecto[:, None] * db(-31)

# Aves: silbidos con barrido de frecuencia
for k in range(26):
    t0 = rng.uniform(selva_ini, selva_fin - 1)
    d = rng.uniform(0.12, 0.35)
    n = int(d * SR)
    i0 = int(t0 * SR)
    tt = np.arange(n) / SR
    f0, f1 = rng.uniform(1800, 3200), rng.uniform(2500, 4500)
    fase = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR
    canto = np.sin(fase) * np.sin(np.pi * tt / d) ** 2
    reps = rng.integers(1, 4)
    for r in range(reps):
        j = i0 + int(r * d * 1.4 * SR)
        if j + n < N:
            mezcla[j:j + n] += pan(canto, rng.uniform(-0.8, 0.8)) * db(-23)

# ---------- Agua que corre (arroyo) ----------
agua = filtro(ruido(), "bandpass", [500, 4000])
burbujas = filtro((rng.random(N) < 0.004) * rng.standard_normal(N), "bandpass", [800, 2200]) * 6
mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.37 * T) * np.sin(2 * np.pi * 0.13 * T)
g_agua = envolvente([(0, 0), (esc["arroyo"][0] - 0.3, 0), (esc["arroyo"][0] + 0.8, 1), (esc["arroyo"][1], 0.8), (esc["madereros"][0] + 1.5, 0.35), (esc["madereros"][1], 0.3), (esc["madereros"][1] + 0.6, 0), (DUR, 0)])
mezcla += np.stack([agua * mod + burbujas, filtro(ruido(), "bandpass", [500, 4000]) * mod[::-1] + burbujas]) .T * g_agua[:, None] * db(-21)

# Pasos en el agua
t0 = m["camino"]
while t0 < esc["arroyo"][1] - 0.3:
    n = int(0.25 * SR)
    i0 = int(t0 * SR)
    tt = np.arange(n) / SR
    paso = filtro(ruido(n), "bandpass", [300, 1800]) * np.exp(-tt / 0.06)
    mezcla[i0:i0 + n] += pan(paso, rng.uniform(-0.2, 0.2)) * db(-13)
    t0 += rng.uniform(0.55, 0.7)

# ---------- Remos ----------
t0 = esc["madereros"][0] + 0.4
while t0 < esc["madereros"][1] - 0.4:
    n = int(0.6 * SR)
    i0 = int(t0 * SR)
    tt = np.arange(n) / SR
    remo = filtro(ruido(n), "bandpass", [250, 1500]) * np.exp(-tt / 0.18) * (1 - np.exp(-tt / 0.03))
    gota = filtro(ruido(n), "highpass", 2500) * np.exp(-((tt - 0.35) ** 2) / 0.004) * 0.4
    mezcla[i0:i0 + n] += pan(remo + gota, -0.3) * db(-10)
    t0 += 1.7

# ---------- Música: colchón de acordes ----------
NOTAS = {"A1": 55.0, "A2": 110.0, "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0,
         "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0, "C5": 523.25, "E5": 659.25,
         "F2": 87.31, "C2": 65.41, "D2": 73.42, "G2": 98.0}
ACORDES = [
    (0.0, esc["rayo"][1], ["A1", "A2", "E3", "C4", "E4"], 1.0),
    (esc["asientos"][0] + 1.2, esc["asientos"][1], ["D2", "A2", "F3", "D4"], 0.7),
    (esc["arroyo"][0], esc["arroyo"][1], ["A1", "A2", "E3", "C4", "G4"], 0.8),
    (esc["madereros"][0], esc["madereros"][1], ["C2", "G2", "E3", "C4", "E4"], 0.9),
    (esc["cierre"][0], m["biologa"], ["F2", "C3", "A3", "C4", "F4"], 0.9),
    (m["biologa"], DUR, ["C2", "G2", "E3", "C4", "G4", "C5"], 1.0),
]
pad = np.zeros((N, 2))
for ini, fin, notas, vol in ACORDES:
    i0, i1 = int(ini * SR), min(N, int((fin + 1.5) * SR))
    tt = T[i0:i1] - ini
    d = fin - ini
    env = np.clip(tt / 1.8, 0, 1) * np.clip((d + 1.5 - tt) / 1.5, 0, 1)
    for nombre in notas:
        f = NOTAS[nombre]
        for det, lado in [(-0.18, 0), (0.18, 1)]:
            x = np.sin(2 * np.pi * (f + det) * tt) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt)
            x *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * tt + f)
            pad[i0:i1, lado] += x * env * vol / len(notas)
pad = np.stack([filtro(pad[:, 0], "lowpass", 1800), filtro(pad[:, 1], "lowpass", 1800)], 1)
# El pad desaparece durante el impacto y el silencio inicial de la selva
g_pad = envolvente([(0, 0), (1.0, 0.8), (m["rayo"], 1.0), (esc["rayo"][1] - 0.2, 1), (esc["rayo"][1], 0), (esc["asientos"][0] + 1.4, 0), (esc["asientos"][0] + 3, 0.8), (DUR - 2.5, 1), (DUR, 0)])
mezcla += pad * g_pad[:, None] * db(-11)

# Latido grave bajo el gancho
for t0 in np.arange(0.2, esc["rayo"][1] - 0.5, 0.92):
    n = int(0.3 * SR)
    i0 = int(t0 * SR)
    tt = np.arange(n) / SR
    lat = np.sin(2 * np.pi * 52 * tt) * np.exp(-tt / 0.08)
    mezcla[i0:i0 + n] += pan(lat, 0) * db(-16) * (0.5 if t0 < esc["caida"][1] else 0.8)

# Campana en "una" (la única sobreviviente) y en "bióloga"
for t0, f in [(m["una"], 880.0), (m["biologa"], 659.25), (m["biologa"] + 0.45, 987.77)]:
    n = int(3.5 * SR)
    i0 = int(t0 * SR)
    n = min(n, N - i0)
    tt = np.arange(n) / SR
    campana = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / (1.4 / r)) for r, a in [(1, 1), (2.76, 0.4), (5.4, 0.15)])
    mezcla[i0:i0 + n] += pan(campana, 0.1) * db(-22)

# ---------- Ducking bajo la voz ----------
habla = np.zeros(N)
for v in lt["voces"]:
    habla[int(v["inicio"] * SR):int((v["inicio"] + v["duracion"]) * SR)] = 1
habla = suave(habla, 0.5)
mezcla *= (1 - 0.45 * habla)[:, None]

# Fundido de entrada/salida y normalización
mezcla *= envolvente([(0, 0), (0.05, 1), (DUR - 1.2, 1), (DUR, 0)])[:, None]
pico = np.abs(mezcla).max()
mezcla *= db(-3) / pico
(RAIZ / "audio").mkdir(exist_ok=True)
sf.write(RAIZ / "audio" / "ambiente.wav", mezcla.astype(np.float32), SR, subtype="PCM_16")
# Limitador y normalización a -25 LUFS para que se mezcle con la voz (a -16 LUFS) a volumen 1
import subprocess
crudo = RAIZ / "audio" / "ambiente.wav"
tmp = RAIZ / "audio" / "_tmp.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(crudo), "-af",
                "alimiter=limit=0.5:level=false,loudnorm=I=-25:TP=-2:LRA=14", "-ar", str(SR), str(tmp)], check=True)
tmp.replace(crudo)
print(f"ambiente.wav {DUR:.2f} s, normalizado a -25 LUFS")
