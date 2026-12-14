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
    ("mil novecientos trece", "1913"), ("setenta", "70"), ("quince", "15"), ("doscientos", "200"), ("Yusepe", "Giuseppe"),
]


def en_pantalla(t):
    for palabras, num in _NUMEROS:
        t = re.sub(palabras, num, t, flags=re.I)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", ["l1", "l2", "l3"], 0.2),
    ("inicio", ["l4"], 0.6),
    ("esquema", ["l5", "l6", "l7", "l8", "l9", "l10"], 0.6),
    ("cerradas", ["l11"], 0.6),
    ("cierre", ["l12"], 0.6),
    ("teoria", ["l13"], 0.6),
    ("fuego", ["l14", "l15"], 0.6),
    ("adentro", ["l16"], 0.6),
    ("leyendas", ["l17"], 0.7),
    ("obreros", ["l18", "l19"], 0.6),
    ("novia", ["l20", "l21"], 0.6),
    ("hombre", ["l22"], 0.6),
    ("cruz", ["l23", "l24"], 0.6),
    ("ventanilla", ["l25"], 0.6),
    ("final", ["l26", "l27"], 0.6),
]
PAUSA = 0.85
EXTRA = {"inicio": 0.6, "esquema": 1.2, "cerradas": 1.0, "cierre": 0.8, "teoria": 1.0, "fuego": 0.8, "adentro": 0.8, "leyendas": 0.4, "obreros": 0.8, "novia": 0.8, "hombre": 0.8, "cruz": 0.4}
COLA_FINAL = 2.8
SILABAS_ESPECIALES = {"1913": 7, "1951": 11, "1953": 10, "70": 3, "15": 2, "200": 3, "giuseppe": 3}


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
CLAVES = {
    "l1": ["70"], "l2": ["luces", "nadie", "parece"], "l3": ["pasco", "historia", "fantasma"],
    "l4": ["1913", "primer"], "l5": ["entender", "cómo"],
    "l6": ["casi", "enfrentados", "lado"], "l7": ["angosta", "lugar", "frente"],
    "l8": ["separaron", "primero", "plaza"], "l9": ["adelante", "otro", "primera", "sur"],
    "l10": ["partida", "sentido", "alberti"],
    "l11": ["cierran", "pasco", "alberti"],
    "l12": ["oficial", "fecha", "1951", "1953"],
    "l13": ["probable", "cerca", "200", "frenaba", "cerrando", "rápido"],
    "l14": ["inquietante", "15", "casa", "ardió"], "l15": ["1953", "apagó", "casualidad", "sabe"],
    "l16": ["intacta", "azulejos", "boleterías", "molinetes", "carteles", "escaleras", "tapiadas"],
    "l17": ["leyendas", "cuatro"],
    "l18": ["uno", "obreros", "derrumbe", "giuseppe"], "l19": ["último", "apagan", "sentados", "oscuridad"],
    "l20": ["dos", "novia", "altar", "balvanera", "desesperada", "vías"],
    "l21": ["camina", "túnel", "miserere", "trabajador", "evita"],
    "l22": ["tres", "hombre", "alto", "siguió", "curva", "desapareció"],
    "l23": ["cuatro", "cruz"], "l24": ["ojo", "prueba", "real", "podés"],
    "l25": ["primera", "ventanilla", "segundos", "aparece"],
    "l26": ["monumento", "museo", "oscuras", "esperando"], "l27": ["próxima", "bien"],
}
M = {}
for voz, claves in CLAVES.items():
    for c in claves:
        k = c if c not in M else f"{c}_{voz}"
        M[k] = marca(c, voz)
golpes = [M[k] for k in ("70", "parece", "fantasma", "cierran", "oficial", "ardió", "casualidad", "tapiadas", "apagan", "vías", "desapareció", "cruz", "prueba", "aparece", "bien")]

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
nivel_tunel = 0.18 + 0.08 * env(E["leyendas"]["inicio"], E["ventanilla"]["inicio"], 1.0, 1.0)
out[:, 0] += nivel_tunel * marron
out[:, 1] += nivel_tunel * np.roll(marron, 900)


def tren(t0, dur=4.0, vol=0.5, chirrido=False):
    """Un tren que pasa: rumor que crece y se va, con el traqueteo de las ruedas en las juntas."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    forma = np.sin(np.pi * np.clip(a / dur, 0, 1)) ** 1.5
    r = pasabajos(rng.standard_normal(d), 30)
    r /= np.abs(r).max()
    s = r * forma
    for k in np.arange(0.1, dur, 0.55):
        for dd in (0.0, 0.12):
            i = int((k + dd) * SR)
            m = int(0.06 * SR)
            if i + m < d:
                s[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 70) * 1.6 * forma[i]
    if chirrido:  # frenada metálica
        f = 2400 + 300 * np.sin(2 * np.pi * 3 * a)
        s += 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip((a - dur * 0.35) / 0.3, 0, 1) * np.clip((dur * 0.8 - a) / 0.4, 0, 1)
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
    d = int(2.2 * SR)
    a = np.arange(d) / SR
    f = 36 + 60 * np.exp(-a * 8)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a * 2.2) + rng.standard_normal(d) * np.exp(-a * 16) * 0.35
    mezclar(t0, s, vol)


def estocada(t0, vol=0.25):
    """Golpe de terror: cluster agudo disonante que se corta."""
    d = int(1.4 * SR)
    a = np.arange(d) / SR
    s = sum(np.sin(2 * np.pi * f * a + rng.uniform(0, 6)) for f in (1180, 1250, 1323, 1405)) / 4
    s *= np.exp(-a * 3) * (1 + 0.6 * np.sin(2 * np.pi * 13 * a))
    mezclar(t0, s, vol, rng.uniform(-0.3, 0.3))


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


def latido(t0, vol=0.5):
    for dd, v in ((0, 1.0), (0.22, 0.7)):
        d = int(0.25 * SR)
        a = np.arange(d) / SR
        s = np.sin(2 * np.pi * (55 + 30 * np.exp(-a * 30)) * a) * np.exp(-a * 18)
        mezclar(t0 + dd, s, vol * v)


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


def zumbido(t0, t1, vol=0.05):
    """Tubo fluorescente que zumba y titila."""
    e = env(t0, t1, 0.3, 0.3)
    s = (np.sin(2 * np.pi * 100 * tt) + 0.4 * np.sin(2 * np.pi * 200 * tt)) * e
    corte = (pasabajos(rng.random(n), 2000) > 0.47).astype(float)
    out[:, 0] += s * vol * (0.4 + 0.6 * corte)
    out[:, 1] += s * vol * (0.4 + 0.6 * corte)


# colchón de terror: drones graves con segundas menores (disonancia)
BASES = [[55, 58.3, 82.4], [65.4, 98, 130.8], [41.2, 43.7, 61.7], [46.2, 49, 69.3], [43.7, 46.2, 65.4], [61.7, 92.5, 123.5], [49, 73.4, 77.8], [46.2, 49, 69.3], [55, 82.4, 87.3], [43.7, 46.2, 65.4],
         [49, 51.9, 73.4], [41.2, 43.7, 61.7], [41.2, 43.7, 61.7, 65.4], [55, 58.3, 82.4], [41.2, 43.7, 61.7]]
ACORDES = [(e["inicio"], BASES[i]) for i, e in enumerate(escenas)]
colchon = np.zeros(n)
for k, (t0, notas) in enumerate(ACORDES):
    t1 = ACORDES[k + 1][0] if k + 1 < len(ACORDES) else duracion + 1
    e = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    for f in notas:
        for det in (-0.3, 0.3):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += e * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.35 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase) + 0.15 * np.sin(2 * np.pi * 3 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
nivel = 0.14 + 0.06 * env(E["leyendas"]["inicio"], E["ventanilla"]["inicio"], 1, 1) + 0.2 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)
nivel *= np.clip((duracion - tt) / 1.4, 0, 1)
out += (colchon * nivel)[:, None]

tren(0.0, 6.0, 0.4, chirrido=True)
tren(M["primera_l25"] - 0.6, 7.0, 0.42, chirrido=True)
tren(M["plaza"] - 0.2, 3.0, 0.2)
tren(M["primera"] - 0.2, 3.0, 0.2)
tren(M["frenaba"] - 0.4, 4.0, 0.2)
zumbido(0.0, E["inicio"]["inicio"], 0.035)
zumbido(E["final"]["inicio"], M["oscuras"], 0.035)
# fuego de la Casa del Pueblo
fuego = pasabajos(rng.standard_normal(n), 25)
fuego = fuego / np.abs(fuego).max() * (0.6 + 0.4 * pasabajos(rng.random(n), SR // 6))
nivel_fuego = 0.24 * env(M["ardió"] - 0.3, M["apagó"], 0.4, 0.3)
out[:, 0] += fuego * nivel_fuego
out[:, 1] += np.roll(fuego, 700) * nivel_fuego
x = M["ardió"] - 0.2
while x < M["apagó"] - 0.2:
    chispa(x, 0.2 + 0.15 * rng.random())
    x += 0.08 + rng.random() * 0.25
# latidos en las leyendas, cada vez más rápidos
x = E["leyendas"]["inicio"] + 0.3
while x < M["ojo"] - 0.3:
    p = (x - E["leyendas"]["inicio"]) / (M["ojo"] - E["leyendas"]["inicio"])
    latido(x, 0.45)
    x += 1.05 - 0.4 * p
# gotas, susurros
x = E["adentro"]["inicio"] + 0.3
while x < duracion - 1:
    gota(x, 0.12 + 0.08 * rng.random())
    x += 1.0 + rng.random() * 1.8
for k, dd, v in (("nadie", 2.6, 0.12), ("fantasma", 2.4, 0.14), ("sentados", 2.6, 0.12), ("novia", 3.0, 0.13), ("camina", 2.6, 0.12), ("alto", 2.4, 0.12), ("cruz", 2.4, 0.12), ("bien", 2.6, 0.14)):
    susurro(M[k] - 0.3, dd, v)
boom(0.0, 0.8)
for g in golpes:
    boom(g, 0.5)
for k in ("parece", "fantasma", "apagan", "vías", "desapareció", "cruz", "aparece", "bien"):
    estocada(M[k], 0.2)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.38)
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
