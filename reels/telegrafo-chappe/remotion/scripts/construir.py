"""Arma la línea de tiempo del reel del telégrafo de Chappe y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 1.15 -o public/voz/lN.wav
Cada locución se parte donde la voz hace pausa (silencedetect de ffmpeg) y, dentro de
cada parte, las palabras se reparten según sus sílabas.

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

# id, texto en pantalla, partes separadas por "|" (una por pausa de la voz)
LOCUCIONES = [
    ("l1", "Antes de internet,|las noticias cruzaban Francia en torres con brazos de madera.|Y en 1834, alguien las hackeó."),
    ("l2", "Cada torre copiaba, con catalejo, la señal de la anterior.|De París a Lille, en nueve minutos.|Pero solo de día…|y sin niebla."),
    ("l3", "Los hermanos Blanc,|banqueros de Burdeos, sobornaron al operador de la torre de Tours."),
    ("l4", "Cuando la renta subía o bajaba en la Bolsa de París,|él metía un error falso en los mensajes del gobierno…|y enseguida lo corregía."),
    ("l5", "Cerca de Burdeos, un cómplice con catalejo leía ese error.|Y ellos sabían el precio días antes que el correo."),
    ("l6", "Los descubrieron dos años después, pero no había ley que lo prohibiera.|Cambió la tecnología.|La carrera por tener el dato antes, sigue igual."),
]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("torre", ["l1"], 0.15),
    ("mecanismo", ["l2"], 0.35),
    ("mapa", ["l3", "l4", "l5"], 0.35),
    ("horizonte", ["l6"], 0.4),
]
PAUSA = 0.3
COLA_FINAL = 2.6
SILABAS_ESPECIALES = {"1834": 9}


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
        wav = VOZ / f"{vid}.wav"
        d = dur(wav)
        partes = textos[vid].split("|")
        sil = [s for s in silencios(wav) if 0.15 < s[0] < d - 0.25]
        sil = sorted(sorted(sil, key=lambda s: s[0] - s[1])[: len(partes) - 1])
        assert len(sil) == len(partes) - 1, (vid, sil)
        bordes = [0.02] + [x for s in sil for x in s] + [d - 0.05]
        for i, parte in enumerate(partes):
            a, b = bordes[2 * i], bordes[2 * i + 1]
            ps = parte.split()
            pesos = [silabas(p) + 0.6 for p in ps]
            acc = a
            for p, w in zip(ps, pesos):
                dd = (b - a) * w / sum(pesos)
                palabras.append({"texto": p, "inicio": round(t + acc, 3), "fin": round(t + acc + dd, 3), "voz": vid})
                acc += dd
            palabras[-1]["finFrase"] = True
        voces.append({"id": vid, "src": f"voz/{vid}.wav", "inicio": round(t, 3), "duracion": round(d, 3)})
        t += d
    t += 0.25
    escenas.append({"id": esc, "inicio": round(inicio, 3), "duracion": round(t - inicio, 3)})
fin_voz = voces[-1]["inicio"] + voces[-1]["duracion"]
duracion = round(t + COLA_FINAL, 3)
escenas[-1]["duracion"] = round(duracion - escenas[-1]["inicio"], 3)


def marca(texto, voz):
    for p in palabras:
        if p["voz"] == voz and p["texto"].lower().strip(".,…:").startswith(texto):
            return p["inicio"]
    raise KeyError(texto)


# momentos clave (para golpes, sellos, tarjetas y efectos)
M = {
    "internet": marca("internet", "l1"),
    "torres": marca("torres", "l1"),
    "brazos": marca("brazos", "l1"),
    "y1834": marca("1834", "l1"),
    "hackeo": marca("hackeó", "l1"),
    "copiaba": marca("copiaba", "l2"),
    "paris": marca("parís", "l2"),
    "nueve": marca("nueve", "l2"),
    "dia": marca("día", "l2"),
    "niebla": marca("niebla", "l2"),
    "blanc": marca("blanc", "l3"),
    "burdeos": marca("burdeos", "l3"),
    "sobornaron": marca("sobornaron", "l3"),
    "tours": marca("tours", "l3"),
    "renta": marca("renta", "l4"),
    "subia": marca("subía", "l4"),
    "bajaba": marca("bajaba", "l4"),
    "error": marca("error", "l4"),
    "gobierno": marca("gobierno", "l4"),
    "corregia": marca("corregía", "l4"),
    "complice": marca("cómplice", "l5"),
    "leia": marca("leía", "l5"),
    "sabian": marca("sabían", "l5"),
    "dias": marca("días", "l5"),
    "correo": marca("correo", "l5"),
    "descubrieron": marca("descubrieron", "l6"),
    "ley": marca("ley", "l6"),
    "tecnologia": marca("tecnología", "l6"),
    "dato": marca("dato", "l6"),
    "igual": marca("igual", "l6"),
}
golpes = [M[k] for k in ("y1834", "hackeo", "nueve", "sobornaron", "error", "dias", "ley")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1834)
tt = np.arange(n) / SR
out = np.zeros((n, 2))


def env(t0, t1, ataque=0.5, caida=0.5):
    return np.clip((tt - t0) / ataque, 0, 1) * np.clip((t1 - tt) / caida, 0, 1)


def mezclar(t0, s, vol=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= n:
        return
    fin = min(n, i0 + len(s))
    out[i0:fin, 0] += s[: fin - i0] * vol * (1 - pan) / 2 * 2
    out[i0:fin, 1] += s[: fin - i0] * vol * (1 + pan) / 2 * 2


# viento de colina: ruido marrón con ráfagas
marron = np.cumsum(rng.standard_normal(n))
marron -= np.convolve(marron, np.ones(SR // 4) / (SR // 4), mode="same")
marron /= np.abs(marron).max()
rafaga = 0.5 + 0.5 * np.sin(2 * np.pi * tt / 6.3) ** 2
nivel_viento = 0.22 - 0.12 * env(escenas[2]["inicio"], escenas[3]["inicio"], 0.6, 0.6)
out[:, 0] += nivel_viento * marron * rafaga
out[:, 1] += nivel_viento * np.roll(marron, 1200) * rafaga

# colchón de suspenso: re menor con un pulso grave, sube en la conspiración
ACORDES = [(0, [73.4, 110, 146.8, 174.6]), (escenas[1]["inicio"], [65.4, 98, 130.8, 155.6]),
           (escenas[2]["inicio"], [58.3, 87.3, 116.5, 138.6]), (marca("cuando", "l4"), [55, 82.4, 110, 130.8]),
           (escenas[3]["inicio"], [73.4, 110, 146.8, 185])]
colchon = np.zeros(n)
for k, (t0, notas) in enumerate(ACORDES):
    t1 = ACORDES[k + 1][0] if k + 1 < len(ACORDES) else duracion + 1
    e = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    for f in notas:
        for det in (-0.4, 0.4):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += e * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
nivel = 0.12 + 0.06 * env(escenas[2]["inicio"], escenas[3]["inicio"], 1, 1) + 0.22 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)
nivel *= np.clip((duracion - tt) / 1.4, 0, 1)
out += (colchon * nivel)[:, None]

# reloj (tic-tac) durante el plan de los Blanc: la carrera contra el tiempo
d_tic = int(0.03 * SR)
tic = rng.standard_normal(d_tic) * np.exp(-np.arange(d_tic) / SR * 220)
tic = np.convolve(tic, [1, -0.9], mode="same")
x = marca("blanc", "l3") - 0.4
k = 0
while x < escenas[3]["inicio"]:
    mezclar(x, tic * (1.0 if k % 2 else 0.7), 0.16, -0.3 if k % 2 else 0.3)
    x += 0.5
    k += 1


def clac(t0, vol=0.35):
    """Brazo de madera que encastra: golpe seco con resonancia de madera."""
    d = int(0.25 * SR)
    a = np.arange(d) / SR
    s = (np.sin(2 * np.pi * 420 * a) * 0.6 + np.sin(2 * np.pi * 950 * a) * 0.3) * np.exp(-a * 38)
    s += rng.standard_normal(d) * np.exp(-a * 90) * 0.6
    mezclar(t0, s, vol, rng.uniform(-0.5, 0.5))


def cuerda(t0, dur=0.35, vol=0.18):
    """Polea con soga que roza."""
    d = int(dur * SR)
    a = np.linspace(0, 1, d)
    r = np.convolve(rng.standard_normal(d), np.ones(25) / 25, mode="same")
    s = r * np.sin(np.pi * a) * (1 + 0.5 * np.sin(2 * np.pi * 30 * a))
    mezclar(t0, s / np.abs(s).max(), vol)


def boom(t0, vol=1.0):
    d = int(1.6 * SR)
    a = np.arange(d) / SR
    f = 40 + 55 * np.exp(-a * 9)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a * 3) + rng.standard_normal(d) * np.exp(-a * 18) * 0.3
    mezclar(t0, s, vol)


def whoosh(t_pico, dur=0.7, vol=0.4):
    d = int(dur * SR)
    a = np.linspace(0, 1, d)
    r = rng.standard_normal(d)
    s = (np.convolve(r, np.ones(40) / 40, mode="same") * (1 - a) + r * 0.3 * a) * np.sin(np.pi * np.clip(a / 0.7, 0, 1) * 0.5) ** 2 * np.clip((1 - a) / 0.3, 0, 1)
    s *= vol / np.abs(s).max()
    i0 = int((t_pico - dur * 0.7) * SR)
    pan = np.linspace(-1, 1, d)
    fin = min(n, i0 + d)
    out[i0:fin, 0] += (s * (1 - pan) / 2)[: fin - i0]
    out[i0:fin, 1] += (s * (1 + pan) / 2)[: fin - i0]


def glitch(t0, dur=0.45, vol=0.3):
    """Ruido digital entrecortado para el "error"."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    cuadrada = np.sign(np.sin(2 * np.pi * (300 + 900 * rng.random()) * a))
    corte = (np.floor(a * 28) % 2 == 0).astype(float)
    s = (cuadrada * 0.5 + rng.standard_normal(d) * 0.5) * corte * np.exp(-a * 3)
    mezclar(t0, s, vol)


def campanita(t0, vol=0.25):
    d = int(1.2 * SR)
    a = np.arange(d) / SR
    s = sum(np.sin(2 * np.pi * f * a) * w for f, w in ((1318, 1), (1976, 0.5), (2637, 0.25))) * np.exp(-a * 4)
    mezclar(t0, s, vol)


# brazos que se mueven (escena 1 y 2, y la cadena del horizonte)
for t0 in (M["torres"], M["brazos"], M["copiaba"], M["copiaba"] + 0.6, M["paris"], M["paris"] + 0.45, M["nueve"]):
    clac(t0, 0.32)
    cuerda(t0 - 0.3)
for i in range(7):
    clac(escenas[3]["inicio"] + 0.4 + i * 0.55, 0.22 * (1 - i / 9))
boom(0.0, 0.9)
for g in golpes:
    boom(g, 0.55)
glitch(M["error"], 0.5, 0.32)
glitch(M["corregia"] - 0.05, 0.2, 0.18)
campanita(M["subia"], 0.18)
campanita(M["bajaba"], 0.14)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.42)
boom(fin_voz + 0.3, 0.9)

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
