"""Genera shared/audio/ambiente.wav: música de suspenso y efectos sintetizados.

Todo se sintetiza aquí (sin samples externos), así que no hay licencias.
Lee shared/linea-de-tiempo.json para sincronizar golpes, viento, reloj, radio,
etc. con las escenas, y baja el volumen cuando habla la voz.

Uso: python3 shared/scripts/generar_ambiente.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

RAIZ = Path(__file__).resolve().parents[1]
SR = 48000
rng = np.random.default_rng(1966)

SUFIJO = "-misterio" if "misterio" in sys.argv else ""
lt = json.loads((RAIZ / f"linea-de-tiempo{SUFIJO}.json").read_text())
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


def ventana(a, b, ataque=0.6, caida=0.6):
    """Envolvente que vale 1 entre a y b, con rampas suaves."""
    e = np.clip((T - a + ataque) / ataque, 0, 1) * np.clip((b + caida - T) / caida, 0, 1)
    return e


def db(x):
    return 10 ** (x / 20)


def pan(x, p):
    a = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def evento(t0, son):
    """Suma un sonido corto (array mono o estéreo) en el segundo t0."""
    i = int(t0 * SR)
    if i >= N:
        return
    son = son if son.ndim == 2 else pan(son, 0)
    j = min(N, i + len(son))
    mezcla[i:j] += son[: j - i]


def golpe(dur=3.0, f0=48, ganancia=-4):
    """Golpe cinematográfico grave: seno que cae + ruido filtrado."""
    t = np.arange(int(dur * SR)) / SR
    f = f0 * (1 + 1.5 * np.exp(-t * 18))
    tono = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    cuerpo = filtro(rng.standard_normal(len(t)), "low", 180) * np.exp(-t * 5) * 0.8
    return (tono + cuerpo) * db(ganancia)


def whoosh(dur=0.9, ganancia=-16):
    t = np.arange(int(dur * SR)) / SR
    x = rng.standard_normal(len(t))
    env = np.sin(np.pi * t / dur) ** 2
    x = filtro(x, "band", [400, 4000]) * env
    return pan(x * db(ganancia), np.linspace(-0.7, 0.7, len(t)))


def tic(ganancia=-20, f=3200):
    t = np.arange(int(0.03 * SR)) / SR
    return filtro(rng.standard_normal(len(t)), "band", [f * 0.7, f * 1.3]) * np.exp(-t * 300) * db(ganancia)


def latido(ganancia=-6):
    t = np.arange(int(0.5 * SR)) / SR
    def golpecito(d):
        tt = np.clip(t - d, 0, None)
        return np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 22) * (t >= d)
    return (golpecito(0) + 0.7 * golpecito(0.2)) * db(ganancia)


mezcla = np.zeros((N, 2))

# 1. Colchón de suspenso: dos senos graves desafinados + ruido oscuro, crece de a poco
tension = np.clip(T / DUR, 0, 1)
dron = (np.sin(2 * np.pi * 55 * T) + 0.7 * np.sin(2 * np.pi * 55.6 * T) + 0.35 * np.sin(2 * np.pi * 82.4 * T))
dron *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * T) ** 2
oscuro = filtro(ruido(), "low", 220, 4) * 0.6
colchon = (dron * 0.18 + oscuro * 0.12) * (0.5 + 0.6 * tension) * ventana(esc["gancho"][0] - 0.2, DUR - 3.2, 1.0, 0.3)
mezcla += pan(colchon, 0)
# Nota alta inquietante (tritono) desde la escena de las máscaras
agudo = (np.sin(2 * np.pi * 659 * T) + np.sin(2 * np.pi * 932 * T)) * 0.012
agudo *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * T)
mezcla += pan(agudo * ventana(esc["mascaras"][0], esc["cierre"][1] - 3.2, 2.0, 0.3), 0.2)

# 2. Viento en el cerro (barrilete y escena del hallazgo)
viento = filtro(ruido(), "band", [250, 1400])
viento *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * T + np.sin(2 * np.pi * 0.05 * T) * 3) ** 2
for a, b in [esc["barrilete"], esc["cerro"]]:
    mezcla += pan(viento * 0.10 * ventana(a, b, 0.8, 0.4), np.sin(2 * np.pi * 0.1 * T) * 0.6)

# 3. Ciudad de los 60 (técnicos y ruta): murmullo grave
ciudad = filtro(ruido(), "band", [120, 600]) * 0.07
mezcla += pan(ciudad * ventana(esc["tecnicos"][0], esc["ruta"][1], 0.5, 0.5), -0.2)
# Motor de colectivo en la ruta
motor = (np.sin(2 * np.pi * 38 * T) + 0.5 * np.sin(2 * np.pi * 76 * T)) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * T))
mezcla += pan(filtro(motor, "low", 200) * 0.06 * ventana(*esc["ruta"], 0.6, 0.6), 0)

# 4. Reloj en el bar
t = esc["bar"][0] + 0.2
while t < esc["bar"][1]:
    evento(t, pan(tic(-22 if int(t * 2) % 2 else -25), 0.4))
    t += 0.5
# Vasos y murmullo de bar
mezcla += pan(filtro(ruido(), "band", [300, 1200]) * 0.035 * ventana(*esc["bar"], 0.3, 0.3), -0.3)

# 5. Golpes en los momentos clave
evento(m["mascaras"] - 0.05, golpe(3.5, 44, -2))
for k in ["tecnicos", "ruta", "bar", "cerro", "mascaras", "objetos", "nota", "luz", "grupo", "cierre"]:
    evento(esc[k][0] - 0.45, whoosh())
evento(esc["mascaras"][0], golpe(2.5, 50, -9))
evento(m["herida"], golpe(1.6, 60, -14))
evento(m["pelea"], golpe(1.6, 56, -14))
for k in ["botella", "toallas", "libreta"]:
    evento(m[k], tic(-14, 1800))

# 6. La nota: lapicera, y un tono que sube
for k in ["n1", "n2", "n3", "n4", "n5"]:
    t = m[k]
    for i in range(14):
        evento(t + i * 0.06 + rng.uniform(0, 0.02), tic(-30, rng.uniform(2500, 5000)))
a, b = esc["nota"]
sube = np.sin(2 * np.pi * np.cumsum(220 + 220 * np.clip((T - a) / (b - a), 0, 1)) / SR) * 0.03
mezcla += pan(sube * ventana(a, b - 0.4, 1.0, 0.2), 0)
evento(m["n5"], golpe(2.2, 46, -6))

# 7. La luz: zumbido eléctrico y grillos
a, b = esc["luz"]
zumbido = (np.sin(2 * np.pi * 120 * T) + 0.4 * np.sin(2 * np.pi * 240 * T)) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.4 * T))
mezcla += pan(zumbido * 0.025 * ventana(m["luz"] - 1.0, b, 1.2, 0.5), 0)
grillo = np.sin(2 * np.pi * 4300 * T) * (np.sin(2 * np.pi * 30 * T) > 0.3) * (np.sin(2 * np.pi * 1.1 * T) > 0)
mezcla += pan(grillo * 0.008 * ventana(a, b, 0.6, 0.4), 0.5)

# 8. El taller: estática de radio
a, b = esc["grupo"]
estatica = filtro(ruido(), "band", [1500, 6000]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.6 * T))
mezcla += pan(estatica * 0.03 * ventana(a, b, 0.4, 0.4), -0.4)

# 9. Cierre: latidos que se aceleran y un golpe final; después, silencio
a, b = esc["cierre"]
t = a + 0.3
paso = 1.0
while t < m["nadie"] + 0.3:
    evento(t, latido(-8))
    t += paso
    paso = max(0.62, paso * 0.95)
evento(m["nadie"] + 1.3, golpe(3.5, 40, -3))

# Bajar el ambiente cuando habla la voz (ducking)
voz = np.zeros(N)
for v in lt["voces"]:
    voz[int(v["inicio"] * SR): int((v["inicio"] + v["duracion"]) * SR)] = 1
k = np.hanning(int(0.5 * SR))
voz = np.convolve(voz, k / k.sum(), mode="same")
mezcla *= (1 - 0.45 * voz)[:, None]

# Fundido final y normalización
mezcla *= np.clip((DUR - T) / 0.4, 0, 1)[:, None]
pico = np.abs(mezcla).max()
mezcla *= db(-3) / pico
(RAIZ / "audio").mkdir(exist_ok=True)
sf.write(RAIZ / "audio" / f"ambiente{SUFIJO}.wav", mezcla.astype(np.float32), SR)
print(f"ambiente.wav: {DUR:.2f} s, pico normalizado a -3 dBFS")
