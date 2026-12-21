#!/usr/bin/env python3
"""Mezcla un "crac" de nudillos sintetizado (sin grabaciones) en una pista WAV mono de 16 bits.

Antes de cada crac la música baja para que el golpe se escuche.

Uso:
  python3 scripts/crac.py --entrada m.wav --momentos 0.9,31 --salida m2.wav
"""
import argparse
import wave

import numpy as np


def crac(sr):
    rng = np.random.default_rng(7)
    n = int(0.35 * sr)
    t = np.arange(n) / sr
    y = np.zeros(n)
    # chasquidos muy seguidos, uno principal y varios chicos
    for ini, amp in [(0.0, 1.0), (0.012, 0.6), (0.031, 0.8), (0.055, 0.35), (0.09, 0.2)]:
        u = t - ini
        m = u >= 0
        ruido = np.convolve(rng.standard_normal(n), np.ones(5) / 5, "same")
        y[m] += amp * (1.6 * ruido[m] * np.exp(-u[m] / 0.009) + 0.5 * np.sin(2 * np.pi * 1300 * u[m]) * np.exp(-u[m] / 0.012))
    y += 0.7 * np.sin(2 * np.pi * 130 * t) * np.exp(-t / 0.03)
    y = np.tanh(3 * y / np.abs(y).max())  # satura para que pegue más fuerte
    return y / np.abs(y).max()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--entrada", required=True)
    ap.add_argument("--momentos", required=True)
    ap.add_argument("--salida", required=True)
    a = ap.parse_args()
    with wave.open(a.entrada, "rb") as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
    t = np.arange(len(x)) / sr
    golpe = crac(sr)
    for m in (float(v) for v in a.momentos.split(",")):
        x = x * np.interp(t, [m - 0.9, m - 0.5, m + 0.3, m + 0.8], [1, 0.12, 0.12, 1])
        i = int(m * sr)
        x[i : i + len(golpe)] += 0.95 * golpe
    x = np.clip(x, -0.98, 0.98)
    with wave.open(a.salida, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((x * 32767).astype("<i2").tobytes())
