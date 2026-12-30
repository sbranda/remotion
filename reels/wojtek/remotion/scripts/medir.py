"""Mide la mezcla (voz 1, música 0.32, efectos 0.42): cuánto queda la música por debajo de la voz y si algo satura."""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
R = Path(__file__).resolve().parent.parent
lt = json.loads((R / "src/linea-de-tiempo.json").read_text())
vm, vf = (float(x) for x in (sys.argv[1:3] or (0.32, 0.42)))
m, sr = sf.read(R / "public/audio/musica.wav"); f, _ = sf.read(R / "public/audio/ambiente.wav")
v = np.zeros(len(m)); hay = np.zeros(len(m), bool)
for l in lt["voces"]:
    a, s = sf.read(R / "public" / l["src"]); x = np.interp(np.arange(int(len(a) * sr / s)) * s / sr, np.arange(len(a)), a)
    i = int(l["inicio"] * sr); v[i:i + len(x)] += x; hay[i:i + len(x)] = True
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
mus, fx = m.mean(1) * vm, f.mean(1) * vf
print("voz", db(v[hay]), "| música con voz", db(mus[hay]), "| música en pausas", db(mus[~hay]), "| efectos", db(fx))
for e in lt["escenas"]:
    a, b = int(e["inicio"] * sr), int((e["inicio"] + e["duracion"]) * sr); h = hay[a:b]
    print(e["id"], "voz", db(v[a:b][h]), "música", db(mus[a:b][h]), "efectos", db(fx[a:b][h]))
mix = v[:, None] + m * vm + f * vf
print("pico de la mezcla", round(20 * np.log10(np.abs(mix).max()), 1), "dBFS")
if len(sys.argv) > 3:  # carpeta de salida: pistas en flotante para la mezcla final (scripts/entregar.sh)
    o = Path(sys.argv[3]); sf.write(o / "voz.wav", v, sr, "FLOAT"); sf.write(o / "fondo.wav", m * vm + f * vf, sr, "FLOAT")
