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
    ("l1", "En 1834, dos hermanos banqueros hicieron trampa con el telégrafo de Francia. Te explico la trampa, paso a paso."),
    ("l2", "Primero, lo básico. El telégrafo eran torres en fila. Cada torre copiaba los brazos de la anterior. Así, un mensaje del gobierno iba de París a Burdeos."),
    ("l3", "Los hermanos Blanc vivían en Burdeos. Querían saber, antes que nadie, si la Bolsa de París había subido o bajado."),
    ("l4", "Paso uno. Un cómplice en París mandaba un paquete, en el carruaje más rápido, hasta la torre de Tours."),
    ("l5", "Adentro había ropa. Según qué prenda venía, el hombre de la torre sabía si la Bolsa subió, o bajó."),
    ("l6", "Paso dos. El hombre de Tours estaba sobornado. Metía un error, a propósito, en un mensaje del gobierno."),
    ("l7", "Un tipo de error quería decir: subió. Otro tipo de error: bajó. Y enseguida mandaba la señal de corrección, que significa: borrar lo anterior."),
    ("l8", "Paso tres. Las torres siguientes copiaban todo: el error, y también la corrección. Nadie sospechaba, porque los errores eran normales."),
    ("l9", "Al llegar a Burdeos, el error se descartaba. Y el mensaje oficial llegaba bien."),
    ("l10", "Paso cuatro. Cerca de Burdeos, un cómplice miraba una de las últimas torres. No le importaba el mensaje. Solo miraba si aparecía el error, y cuál era."),
    ("l11", "Paso cinco. Con eso, los Blanc sabían hacia dónde iba la Bolsa, días antes que todos. Si subía, compraban. Si bajaba, vendían. Y ganaban."),
    ("l12", "Lo hicieron dos años, hasta que los descubrieron, en 1836. Pero no había ninguna ley contra eso, y quedaron libres."),
]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("torre", ["l1"], 0.15),
    ("telegrafo", ["l2"], 0.5),
    ("blanc", ["l3"], 0.5),
    ("paquete", ["l4", "l5"], 0.6),
    ("error", ["l6", "l7"], 0.6),
    ("copias", ["l8", "l9"], 0.6),
    ("complice", ["l10"], 0.6),
    ("ganancia", ["l11"], 0.6),
    ("final", ["l12"], 0.5),
]
PAUSA = 0.6
EXTRA = {"paquete": 0.8, "error": 1.0, "copias": 1.0, "complice": 1.0, "ganancia": 1.0}  # segundos extra para leer cada paso
COLA_FINAL = 2.6
SILABAS_ESPECIALES = {"1834": 9, "1836": 9}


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


# momentos clave (para golpes, sellos, tarjetas y efectos)
M = {
    "trampa": marca("trampa", "l1"),
    "paso": marca("paso", "l1"),
    "torres": marca("torres", "l2"),
    "copiaba": marca("copiaba", "l2"),
    "burdeos0": marca("burdeos", "l2"),
    "blanc": marca("blanc", "l3"),
    "antes": marca("antes", "l3"),
    "subido0": marca("subido", "l3"),
    "paquete": marca("paquete", "l4"),
    "carruaje": marca("carruaje", "l4"),
    "tours0": marca("tours", "l4"),
    "ropa": marca("ropa", "l5"),
    "prenda": marca("prenda", "l5"),
    "subio5": marca("subió", "l5"),
    "bajo5": marca("bajó", "l5"),
    "sobornado": marca("sobornado", "l6"),
    "error6": marca("error", "l6"),
    "gobierno6": marca("gobierno", "l6"),
    "tipo": marca("tipo", "l7"),
    "subio": marca("subió", "l7"),
    "otro": marca("otro", "l7"),
    "bajo": marca("bajó", "l7"),
    "correccion": marca("corrección", "l7"),
    "borrar": marca("borrar", "l7"),
    "copiaban": marca("copiaban", "l8"),
    "error8": marca("error", "l8"),
    "tambien": marca("también", "l8"),
    "sospechaba": marca("sospechaba", "l8"),
    "normales": marca("normales", "l8"),
    "descartaba": marca("descartaba", "l9"),
    "oficial": marca("oficial", "l9"),
    "complice": marca("cómplice", "l10"),
    "ultimas": marca("últimas", "l10"),
    "importaba": marca("importaba", "l10"),
    "error10": marca("error", "l10"),
    "cual": marca("cuál", "l10"),
    "dias": marca("días", "l11"),
    "compraban": marca("compraban", "l11"),
    "vendian": marca("vendían", "l11"),
    "ganaban": marca("ganaban", "l11"),
    "descubrieron": marca("descubrieron", "l12"),
    "ley": marca("ley", "l12"),
    "libres": marca("libres", "l12"),
}
golpes = [M[k] for k in ("trampa", "paquete", "sobornado", "correccion", "descartaba", "cual", "ganaban", "ley")]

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
nivel_viento = 0.22 - 0.12 * env(escenas[3]["inicio"], escenas[8]["inicio"], 0.6, 0.6)
out[:, 0] += nivel_viento * marron * rafaga
out[:, 1] += nivel_viento * np.roll(marron, 1200) * rafaga

# colchón de suspenso: re menor con un pulso grave, sube en la conspiración
BASES = [[73.4, 110, 146.8, 174.6], [65.4, 98, 130.8, 155.6], [58.3, 87.3, 116.5, 138.6], [65.4, 98, 130.8, 164.8],
         [55, 82.4, 110, 130.8], [61.7, 92.5, 123.5, 146.8], [55, 82.4, 110, 138.6], [65.4, 98, 130.8, 164.8], [73.4, 110, 146.8, 185]]
ACORDES = [(e["inicio"], BASES[i]) for i, e in enumerate(escenas)]
colchon = np.zeros(n)
for k, (t0, notas) in enumerate(ACORDES):
    t1 = ACORDES[k + 1][0] if k + 1 < len(ACORDES) else duracion + 1
    e = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    for f in notas:
        for det in (-0.4, 0.4):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += e * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
nivel = 0.12 + 0.05 * env(escenas[3]["inicio"], escenas[8]["inicio"], 1, 1) + 0.22 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)
nivel *= np.clip((duracion - tt) / 1.4, 0, 1)
out += (colchon * nivel)[:, None]

# reloj (tic-tac) durante el plan de los Blanc: la carrera contra el tiempo
d_tic = int(0.03 * SR)
tic = rng.standard_normal(d_tic) * np.exp(-np.arange(d_tic) / SR * 220)
tic = np.convolve(tic, [1, -0.9], mode="same")
x = M["paquete"] - 0.4
k = 0
while x < escenas[8]["inicio"]:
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


# brazos que se mueven (telégrafo, las copias y la cadena del final)
for t0 in (M["torres"], M["copiaba"], M["copiaba"] + 0.5, M["copiaba"] + 1.0, M["copiaban"], M["copiaban"] + 0.5, M["copiaban"] + 1.0, M["error8"], M["tambien"]):
    clac(t0, 0.3)
    cuerda(t0 - 0.3)
for i in range(7):
    clac(escenas[8]["inicio"] + 0.4 + i * 0.55, 0.22 * (1 - i / 9))
boom(0.0, 0.9)
for g in golpes:
    boom(g, 0.45)
for k, v in (("error6", 0.3), ("subio", 0.22), ("bajo", 0.22), ("error10", 0.22)):
    glitch(M[k], 0.45, v)
glitch(M["correccion"] - 0.05, 0.2, 0.18)
for k, v in (("compraban", 0.18), ("vendian", 0.18), ("ganaban", 0.24)):
    campanita(M[k], v)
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
