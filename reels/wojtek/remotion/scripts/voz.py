"""Graba cada línea de public/voz/lineas.txt con Kokoro (ef_dora, velocidad 0.9).
Uso: python3 scripts/voz.py CARPETA_DEL_MODELO [l1 l2 ...]"""
import sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
V = Path(__file__).resolve().parent.parent / "public/voz"
m = Path(sys.argv[1])
k = Kokoro(str(m / "kokoro-v1.0.onnx"), str(m / "voices-v1.0.bin"))
for l in (V / "lineas.txt").read_text().strip().splitlines():
    i, t = l.split("|", 1)
    if len(sys.argv) > 2 and i not in sys.argv[2:]:
        continue
    a, sr = k.create(t, voice="ef_dora", speed=0.9, lang="es")
    sf.write(V / f"{i}.wav", a, sr)
    print(i, round(len(a) / sr, 2))
