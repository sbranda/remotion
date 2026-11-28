#!/usr/bin/env python3
"""Música chiptune original (estilo consola de 8 bits) para los reels de estilo pixel.

Onda cuadrada para la melodía y los arpegios, triangular para el bajo y ruido para la percusión.
Cada página del reel tiene una variación de la melodía.

Uso:
  python3 scripts/chiptune.py --paginas 5,10,13 --bpm 132 --tono 0 --salida public/audio/x.wav
"""
import argparse
import math
import struct
import wave

SR = 44100


def nota(midi: int) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def cuadrada(f, t, duty=0.5):
    return 1.0 if (f * t) % 1.0 < duty else -1.0


def triangular(f, t):
    x = (f * t) % 1.0
    return 4 * x - 1 if x < 0.5 else 3 - 4 * x


class Ruido:
    def __init__(self, semilla=1):
        self.r = semilla

    def __call__(self):
        # LFSR de 15 bits, como en las consolas viejas
        bit = (self.r ^ (self.r >> 1)) & 1
        self.r = (self.r >> 1) | (bit << 14)
        return 1.0 if self.r & 1 else -1.0


def generar(paginas, bpm, tono, salida):
    total = sum(paginas)
    n = int(total * SR)
    buf = [0.0] * n
    beat = 60.0 / bpm
    semi = beat / 4
    # progresión I - V - vi - IV en el tono elegido (do mayor = 60)
    base = 60 + tono
    acordes = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
    escala = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]
    ruido = Ruido(0x4A3)

    inicios = []
    acum = 0
    for p in paginas:
        inicios.append(acum)
        acum += p

    def pagina_de(t):
        k = 0
        for i, s in enumerate(inicios):
            if t >= s:
                k = i
        return k

    num_semis = int(total / semi) + 1
    for s in range(num_semis):
        t0 = s * semi
        compas = int(t0 / (beat * 4))
        acorde = acordes[compas % 4]
        pag = pagina_de(t0)
        i0 = int(t0 * SR)
        i1 = min(n, int((t0 + semi) * SR))
        paso = s % 16

        # melodía: cambia según la página (semilla distinta)
        sem = (pag * 7 + compas * 3 + paso) % 11
        tocar_mel = paso % 2 == 0 and sem not in (3, 8)
        grado = escala[(sem + acorde[0] // 2) % len(escala)]
        f_mel = nota(base + 12 + grado)
        # arpegio rápido
        f_arp = nota(base + acorde[paso % 3])
        # bajo en corcheas
        f_bajo = nota(base - 24 + acorde[0])
        for i in range(i0, i1):
            t = i / SR
            u = (i - i0) / SR
            env = max(0.0, 1 - u / semi * 0.9)
            v = 0.0
            if tocar_mel:
                v += 0.16 * cuadrada(f_mel, t, 0.5) * env
            v += 0.06 * cuadrada(f_arp, t, 0.25)
            v += 0.22 * triangular(f_bajo, t) * (1 if paso % 2 == 0 else 0.7)
            # bombo en 1 y 3, platillo en contratiempos
            if paso in (0, 8) and u < 0.12:
                v += 0.45 * math.sin(2 * math.pi * (110 - 600 * u) * u) * (1 - u / 0.12)
            if paso in (4, 12) and u < 0.1:
                v += 0.18 * ruido() * (1 - u / 0.1)
            if paso % 4 == 2 and u < 0.03:
                v += 0.07 * ruido() * (1 - u / 0.03)
            buf[i] += v

    # fundidos
    fi = int(0.05 * SR)
    fo = int(2.0 * SR)
    for i in range(fi):
        buf[i] *= i / fi
    for i in range(fo):
        buf[n - 1 - i] *= i / fo

    pico = max(1e-6, max(abs(x) for x in buf))
    with wave.open(salida, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(32767 * 0.9 * x / pico)) for x in buf))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--paginas", required=True)
    ap.add_argument("--bpm", type=float, default=132)
    ap.add_argument("--tono", type=int, default=0)
    ap.add_argument("--salida", required=True)
    a = ap.parse_args()
    generar([float(x) for x in a.paginas.split(",")], a.bpm, a.tono, a.salida)
