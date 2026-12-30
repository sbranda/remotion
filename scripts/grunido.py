#!/usr/bin/env python3
"""Mezcla un gruñido de panza sintetizado (sin grabaciones) en una pista WAV de 16 bits (sale en mono).

La música baja mientras suena cada gruñido.

Uso:
  python3 scripts/grunido.py --entrada m.wav --momentos 2.2,28.8 --salida m2.wav
"""
import argparse
import wave

import numpy as np

DUR = 1.8


def grunido(sr, semilla):
    rng = np.random.default_rng(semilla)
    n = int(DUR * sr)
    t = np.arange(n) / sr
    # tono grave que sube y baja, con temblor irregular
    nodos = np.linspace(0, DUR, 9)
    f0 = np.interp(t, nodos, [70, 95, 80, 120, 90, 135, 100, 80, 60] * rng.uniform(0.9, 1.12, 9))
    fase = 2 * np.pi * np.cumsum(f0) / sr
    y = sum(np.sin(k * fase + rng.uniform(0, 6)) * a for k, a in [(1, 0.7), (2, 1.0), (3, 0.9), (4, 0.6), (5, 0.4), (6, 0.25)])
    pulso = np.interp(t, nodos, rng.uniform(13, 24, 9))
    y *= 0.35 + 0.65 * np.clip(np.sin(2 * np.pi * np.cumsum(pulso) / sr), 0, 1) ** 0.7
    # burbujas: "blups" cortos cuyo tono sube
    for ini in np.sort(rng.uniform(0.1, DUR - 0.25, 11)):
        u = t - ini
        m = (u >= 0) & (u < 0.12)
        f = rng.uniform(180, 380)
        y[m] += 1.5 * np.sin(2 * np.pi * (f * u[m] + f * 3.5 * u[m] ** 2)) * np.sin(np.pi * u[m] / 0.12) ** 2
    y *= np.interp(t, [0, 0.12, 0.7, 1.3, DUR], [0, 1, 0.8, 1, 0])
    y = np.tanh(1.6 * y / np.abs(y).max())
    return y / np.abs(y).max()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--entrada", required=True)
    ap.add_argument("--momentos", required=True)
    ap.add_argument("--salida", required=True)
    a = ap.parse_args()
    with wave.open(a.entrada, "rb") as w:
        canales = w.getnchannels()
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
    x = x.reshape(-1, canales).mean(axis=1)  # si viene en estéreo, pasa a mono
    t = np.arange(len(x)) / sr
    for j, m in enumerate(float(v) for v in a.momentos.split(",")):
        x = x * np.interp(t, [m - 0.5, m - 0.1, m + DUR - 0.2, m + DUR + 0.4], [1, 0.15, 0.15, 1])
        g = grunido(sr, 3 + j)
        i = int(m * sr)
        g = g[: len(x) - i]
        x[i : i + len(g)] += 0.7 * g
    x = np.clip(x, -0.98, 0.98)
    with wave.open(a.salida, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((x * 32767).astype("<i2").tobytes())
