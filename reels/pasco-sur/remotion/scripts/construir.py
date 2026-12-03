"""Arma la línea de tiempo del reel de Pasco Sur (la estación fantasma de la línea A) y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 1.0 -o public/voz/lN.wav
(lineas.txt tiene los años escritos en palabras para que la voz los lea bien; acá van en números
porque es lo que se ve en pantalla). Cada locución se parte donde la voz hace pausa (silencedetect
de ffmpeg) y, dentro de cada parte, las palabras se reparten según sus sílabas.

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

# texto en pantalla de cada locución (mismo orden de palabras que lineas.txt)
_TTS = dict(l.split("|", 1) for l in (VOZ / "lineas.txt").read_text().strip().splitlines())
_NUMEROS = [
    ("mil novecientos cincuenta y uno", "1951"), ("mil novecientos cincuenta y tres", "1953"),
    ("mil novecientos trece", "1913"), ("setenta", "70"),
]


def en_pantalla(t):
    for palabras, num in _NUMEROS:
        t = t.replace(palabras, num)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", ["l1", "l2"], 0.2),
    ("inicio", ["l3"], 0.5),
    ("andenes", ["l4", "l5"], 0.5),
    ("cierre", ["l6", "l7"], 0.5),
    ("teoria1", ["l8"], 0.6),
    ("teoria2", ["l9", "l10"], 0.6),
    ("adentro", ["l11", "l12"], 0.6),
    ("leyendas", ["l13"], 0.6),
    ("final", ["l14"], 0.5),
]
PAUSA = 0.5
EXTRA = {"andenes": 0.8, "cierre": 0.6, "teoria1": 0.6, "teoria2": 0.6, "adentro": 0.4}
COLA_FINAL = 2.8
SILABAS_ESPECIALES = {"1913": 7, "1951": 11, "1953": 10, "70": 3}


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
        ps = textos[vid].replace("|", " ").split()
        pesos = [silabas(p) + 0.6 for p in ps]
        acum = np.cumsum([0] + pesos) / sum(pesos)
        # cortes posibles: después de una palabra con puntuación
        cortes = [i + 1 for i, p in enumerate(ps[:-1]) if re.search(r"[,.:;?!…]$", p)]
        sil = [s for s in silencios(wav) if 0.15 < s[0] < d - 0.25]
        # cada pausa de la voz se asigna a la puntuación más cercana (en proporción), en orden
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
        tramos = []  # (palabra desde, palabra hasta, tiempo desde, tiempo hasta)
        i0, t0 = 0, 0.02
        for c, s0, s1 in pares:
            tramos.append((i0, c, t0, s0))
            i0, t0 = c, s1
        tramos.append((i0, len(ps), t0, d - 0.05))
        for i0, i1, a, b in tramos:
            tot = sum(pesos[i0:i1])
            acc = a
            for k in range(i0, i1):
                dd = (b - a) * pesos[k] / tot
                palabras.append({"texto": ps[k], "inicio": round(t + acc, 3), "fin": round(t + acc + dd, 3), "voz": vid})
                if re.search(r"[.:;?!…]$", ps[k]) or k == i1 - 1:
                    palabras[-1]["finFrase"] = True
                acc += dd
        voces.append({"id": vid, "src": f"voz/{vid}.wav", "inicio": round(t, 3), "duracion": round(d, 3)})
        t += d
    t += 0.25 + EXTRA.get(esc, 0)
    escenas.append({"id": esc, "inicio": round(inicio, 3), "duracion": round(t - inicio, 3)})
fin_voz = voces[-1]["inicio"] + voces[-1]["duracion"]
duracion = round(t + COLA_FINAL, 3)
escenas[-1]["duracion"] = round(duracion - escenas[-1]["inicio"], 3)


def marca(texto, voz):
    for p in palabras:
        if p["voz"] == voz and p["texto"].lower().strip(".,…:").startswith(texto):
            return p["inicio"]
    raise KeyError(texto)




def marca(texto, voz, n=1):
    for p in palabras:
        if p["voz"] == voz and p["texto"].lower().strip("¿?.,…:").startswith(texto):
            n -= 1
            if n == 0:
                return p["inicio"]
    raise KeyError(texto)


# momentos clave (para golpes, sellos, tarjetas y efectos)
M = {
    "estacion": marca("estación", "l1"), "setenta": marca("70", "l1"),
    "pasco2": marca("pasco", "l2"), "paso": marca("paso", "l2"), "verdad": marca("verdad", "l2"), "leyenda2": marca("leyenda", "l2"),
    "1913": marca("1913", "l3"), "primer": marca("primer", "l3"),
    "rivadavia": marca("rivadavia", "l4"), "enfrentados": marca("enfrentados", "l4"), "separadas": marca("separadas", "l4"), "sentido": marca("sentido", "l4"),
    "plaza": marca("plaza", "l5"), "sur5": marca("sur", "l5"), "otro": marca("otro", "l5"), "alberti5": marca("alberti", "l5"),
    "comprobado": marca("comprobado", "l6"), "misterio": marca("misterio", "l6"),
    "cerraron": marca("cerraron", "l7"), "alberti7": marca("alberti", "l7"), "oficial": marca("oficial", "l7"),
    "fecha": marca("fecha", "l7"), "1951": marca("1951", "l7"), "1953": marca("1953", "l7"),
    "probable": marca("probable", "l8"), "frenaba": marca("frenaba", "l8"), "cerrando": marca("cerrando", "l8"), "rapido": marca("rápido", "l8"),
    "teoria": marca("teoría", "l9"), "arriba": marca("arriba", "l9"), "casa": marca("casa", "l9"), "abril": marca("abril", "l9"),
    "incendiaron": marca("incendiaron", "l9"), "meses": marca("meses", "l9"),
    "problema": marca("problema", "l10"), "alberti10": marca("alberti", "l10"),
    "adentro": marca("adentro", "l11"), "azulejos": marca("azulejos", "l11"), "molinetes": marca("molinetes", "l11"),
    "boleterias": marca("boleterías", "l11"), "carteles": marca("carteles", "l11"), "escondido": marca("escondido", "l11"), "pared": marca("pared", "l11"),
    "primera": marca("primera", "l12"), "ventanilla": marca("ventanilla", "l12"), "segundos": marca("segundos", "l12"), "ve": marca("ve", "l12", 2),
    "leyendas": marca("leyendas", "l13"), "novia": marca("novia", "l13"), "cruz": marca("cruz", "l13"), "eso": marca("eso", "l13"), "prueba": marca("prueba", "l13"),
    "monumento": marca("monumento", "l14"), "museo": marca("museo", "l14"), "ahora": marca("ahora", "l14"), "oscuras": marca("oscuras", "l14"), "esperando": marca("esperando", "l14"),
}
golpes = [M[k] for k in ("setenta", "misterio", "oficial", "incendiaron", "problema", "pared", "prueba", "esperando")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1913)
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


# rumor de túnel: ruido marrón grave, todo el reel
marron = np.cumsum(rng.standard_normal(n))
marron -= pasabajos(marron, SR // 4)
marron /= np.abs(marron).max()
nivel_tunel = 0.16 + 0.06 * env(E["leyendas"]["inicio"], duracion + 1, 1.0, 0.1)
out[:, 0] += nivel_tunel * marron
out[:, 1] += nivel_tunel * np.roll(marron, 900)


def tren(t0, dur=4.0, vol=0.5):
    """Un tren que pasa: rumor que crece y se va, con el traqueteo de las ruedas en las juntas."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    forma = np.sin(np.pi * np.clip(a / dur, 0, 1)) ** 1.5
    r = pasabajos(rng.standard_normal(d), 30)
    r /= np.abs(r).max()
    s = r * forma
    # traqueteo: pares de golpes cada ~0.55 s
    for k in np.arange(0.1, dur, 0.55):
        for dd in (0.0, 0.12):
            i = int((k + dd) * SR)
            m = int(0.06 * SR)
            if i + m < d:
                s[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 70) * 1.6 * forma[i]
    pan = np.linspace(-0.8, 0.8, d)
    i0 = int(t0 * SR)
    fin = min(n, i0 + d)
    out[i0:fin, 0] += (s * vol * (1 - pan))[: fin - i0]
    out[i0:fin, 1] += (s * vol * (1 + pan))[: fin - i0]


def chispa(t0, vol=0.25):
    d = int(0.18 * SR)
    a = np.arange(d) / SR
    s = rng.standard_normal(d) * np.exp(-a * 40)
    s = s - pasabajos(s, 6)
    mezclar(t0, s, vol, rng.uniform(-0.6, 0.6))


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
    s = (pasabajos(r, 40) * (1 - a) + r * 0.3 * a) * np.sin(np.pi * np.clip(a / 0.7, 0, 1) * 0.5) ** 2 * np.clip((1 - a) / 0.3, 0, 1)
    s *= vol / np.abs(s).max()
    i0 = int((t_pico - dur * 0.7) * SR)
    pan = np.linspace(-1, 1, d)
    fin = min(n, i0 + d)
    out[i0:fin, 0] += (s * (1 - pan) / 2)[: fin - i0]
    out[i0:fin, 1] += (s * (1 + pan) / 2)[: fin - i0]


def ladrillo(t0, vol=0.3):
    d = int(0.22 * SR)
    a = np.arange(d) / SR
    s = (np.sin(2 * np.pi * 140 * a) * 0.7 + rng.standard_normal(d) * 0.5) * np.exp(-a * 30)
    mezclar(t0, pasabajos(s, 8), vol, rng.uniform(-0.3, 0.3))


def clic(t0, vol=0.25):
    """Molinete de metal: clic y giro."""
    d = int(0.35 * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * 1800 * a) * np.exp(-a * 60) + 0.5 * np.sin(2 * np.pi * 900 * a) * np.exp(-a * 25) * (a > 0.12)
    mezclar(t0, s, vol)


def gota(t0, vol=0.2):
    d = int(0.25 * SR)
    a = np.arange(d) / SR
    f = 1400 + 1600 * np.exp(-a * 25)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a * 22)
    mezclar(t0, s, vol, rng.uniform(-0.7, 0.7))


def susurro(t0, dur=2.5, vol=0.12):
    d = int(dur * SR)
    a = np.linspace(0, 1, d)
    r = pasabajos(rng.standard_normal(d), 12) - pasabajos(rng.standard_normal(d), 60)
    s = r * np.sin(np.pi * a) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * a * dur))
    mezclar(t0, s / np.abs(s).max(), vol, rng.uniform(-0.8, 0.8))


# colchón de suspenso: acordes menores graves por escena
BASES = [[55, 82.4, 110, 130.8], [65.4, 98, 130.8, 164.8], [61.7, 92.5, 123.5, 146.8], [55, 82.4, 110, 130.8],
         [58.3, 87.3, 116.5, 138.6], [51.9, 77.8, 103.8, 123.5], [65.4, 98, 130.8, 155.6], [49, 73.4, 98, 116.5], [55, 82.4, 110, 130.8]]
ACORDES = [(e["inicio"], BASES[i]) for i, e in enumerate(escenas)]
colchon = np.zeros(n)
for k, (t0, notas) in enumerate(ACORDES):
    t1 = ACORDES[k + 1][0] if k + 1 < len(ACORDES) else duracion + 1
    e = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    for f in notas:
        for det in (-0.35, 0.35):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += e * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
nivel = 0.11 + 0.05 * env(E["cierre"]["inicio"], E["adentro"]["inicio"], 1, 1) + 0.22 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)
nivel *= np.clip((duracion - tt) / 1.4, 0, 1)
out += (colchon * nivel)[:, None]

# trenes: el del gancho (pasa frente a la estación cerrada) y el de la ventanilla
tren(0.0, 5.5, 0.45)
tren(M["primera"] - 0.8, 6.0, 0.45)
tren(E["inicio"]["inicio"] + 1.0, 3.5, 0.18)
tren(M["frenaba"] - 0.3, 4.5, 0.22)
# fuego de la Casa del Pueblo
fuego = pasabajos(rng.standard_normal(n), 25)
fuego = fuego / np.abs(fuego).max() * (0.6 + 0.4 * pasabajos(rng.random(n), SR // 6))
nivel_fuego = 0.22 * env(M["incendiaron"] - 0.3, M["problema"] - 0.3, 0.4, 1.0)
out[:, 0] += fuego * nivel_fuego
out[:, 1] += np.roll(fuego, 700) * nivel_fuego
x = M["incendiaron"] - 0.2
while x < M["problema"] - 0.5:
    chispa(x, 0.2 + 0.15 * rng.random())
    x += 0.08 + rng.random() * 0.25
# molinetes, ladrillos
for k in ("molinetes",):
    clic(M[k], 0.28)
    clic(M[k] + 0.4, 0.2)
for i in range(8):
    ladrillo(M["pared"] - 0.5 + i * 0.13, 0.32)
# gotas y susurros en las leyendas y el final
x = E["leyendas"]["inicio"] + 0.3
while x < duracion - 1:
    gota(x, 0.14 + 0.08 * rng.random())
    x += 0.9 + rng.random() * 1.6
susurro(M["novia"] - 0.3, 2.8, 0.1)
susurro(M["cruz"] - 0.2, 2.2, 0.08)
boom(0.0, 0.8)
for g in golpes:
    boom(g, 0.45)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.4)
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
