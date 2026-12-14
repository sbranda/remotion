"""Versión 3 (mismas imágenes que la 2, explicada como para un chico de 10 años). Arma la línea de tiempo del reel "Sangre de dinosaurio" (Aratasaurus museunacionali) y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.9 -o public/voz3/lN.wav
(lineas.txt tiene los números en palabras y algunos nombres escritos como suenan para que la voz
los lea bien; acá se vuelven a escribir como se ven en pantalla). Cada locución se parte donde la
voz hace pausa (silencedetect de ffmpeg) y, dentro de cada parte, las palabras se reparten según sus sílabas.

Uso: python3 scripts/construir.py   (escribe src/linea-de-tiempo-3.json y public/audio/ambiente-3.wav)
"""
import json
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
VOZ = RAIZ / "public/voz3"
FPS = 30

_TTS = dict(l.split("|", 1) for l in (VOZ / "lineas.txt").read_text().strip().splitlines())
_EN_PANTALLA = [
    ("ciento quince millones", "115 millones"), ("dos mil ocho", "2008"), ("dos mil dieciocho", "2018"),
    ("dos mil veinticuatro", "2024"), ("dos mil cinco", "2005"), ("tres metros", "3 metros"), ("diez años", "10 años"), ("museu nacionali", "museunacionali"), ("Seará", "Ceará"),
    ("Méri Shuáitser", "Mary Schweitzer"), ("tres metros", "3 metros"), ("cuatro años", "4 años"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = re.sub(dicho, visto, t, flags=re.I)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", ["l1", "l2", "l3"], 0.4),
    ("dino", ["l4", "l5", "l6", "l7"], 0.8),
    ("hallazgo", ["l8", "l9", "l10"], 0.8),
    ("entierro", ["l11", "l12", "l13", "l14", "l15", "l16"], 0.8),
    ("laboratorio", ["l17", "l18"], 0.8),
    ("canales", ["l19", "l20", "l21", "l22"], 0.8),
    ("quimica", ["l23", "l24", "l25"], 0.8),
    ("trampa", ["l26", "l27"], 0.8),
    ("diferencia", ["l28", "l29", "l30"], 0.8),
    ("tres", ["l31", "l32"], 0.8),
    ("dudas", ["l33", "l34"], 0.8),
    ("aclaracion", ["l35"], 0.8),
    ("final", ["l36", "l37"], 0.8),
]
PAUSA = 0.85
EXTRA = {"gancho": 0.4, "dino": 0.8, "hallazgo": 0.8, "entierro": 1.0, "laboratorio": 0.8, "canales": 1.0, "quimica": 1.0, "trampa": 1.0, "diferencia": 0.6, "tres": 1.2, "dudas": 1.0, "aclaracion": 0.8}
COLA_FINAL = 3.0
SILABAS_ESPECIALES = {"2024": 6, "2005": 3, "34": 5, "10": 2, "115": 6, "2008": 3, "2018": 5, "2020": 3, "3": 1, "4": 2, "adn": 3, "schweitzer": 3, "mary": 2, "museunacionali": 6}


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
        cortes = [i + 1 for i, p in enumerate(ps[:-1]) if re.search(r"[,.:;?!…]$", p)]
        sil = [s for s in silencios(wav) if 0.15 < s[0] < d - 0.25]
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
        tramos = []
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
        voces.append({"id": vid, "src": f"voz3/{vid}.wav", "inicio": round(t, 3), "duracion": round(d, 3)})
        t += d
    t += 0.25 + EXTRA.get(esc, 0)
    escenas.append({"id": esc, "inicio": round(inicio, 3), "duracion": round(t - inicio, 3)})
fin_voz = voces[-1]["inicio"] + voces[-1]["duracion"]
duracion = round(t + COLA_FINAL, 3)
escenas[-1]["duracion"] = round(duracion - escenas[-1]["inicio"], 3)


def marca(texto, voz, n=1):
    """Inicio de la n-ésima palabra de la locución que empieza con `texto` (ojo: compara por prefijo)."""
    for p in palabras:
        if p["voz"] == voz and p["texto"].lower().strip("¿?.,…:").startswith(texto):
            n -= 1
            if n == 0:
                return p["inicio"]
    raise KeyError(f"{texto} en {voz}")


# momentos clave (nombre -> (palabra, locución, n-ésima))
CLAVES = {
    "hueso": ("hueso", "l1"), "115": ("115", "l1"), "sangre": ("sangre", "l2"), "rastros": ("rastros", "l2"), "miles": ("miles", "l3"), "distinto": ("distinto", "l3"), "final": ("final", "l3"), "importa": ("importa", "l3"),
    "quién": ("quién", "l4"), "aratasaurus": ("aratasaurus", "l5"), "carnívoro": ("carne", "l5"), "patas": ("patas", "l5"), "brasil": ("brasil", "l5"),
    "metros": ("3", "l6"), "cola": ("cola", "l6"), "kilos": ("pesaba", "l6"), "chico": ("chico", "l6", 2), "plumas": ("plumas", "l7"), "joven": ("joven", "l7"), "años4": ("4", "l7"),
    "pata": ("pata", "l8"), "2008": ("2008", "l8"), "yeso": ("mina", "l8"), "resto": ("resto", "l8"), "museo": ("museo", "l9"), "incendió": ("fuego", "l9"), "salvó": ("salvó", "l9"),
    "nombre": ("nombre", "l10"), "tupí": ("quiere", "l10"), "nacido": ("nacido", "l10"),
    "pregunta": ("pregunta", "l11"), "durar": ("durar", "l11"), "pudre": ("pudre", "l11"), "tapado": ("tapado", "l12"), "agua": ("agua", "l12"), "barro": ("barro", "l12"),
    "microbios": ("microbios", "l13"), "chiquitos": ("chiquitos", "l13"), "alfombra": ("alfombra", "l13"), "oxígeno": ("oxígeno", "l14"), "lento": ("despacio", "l14"),
    "manganeso": ("mineral", "l15"), "cápsula": ("caja", "l15"), "fósil": ("fósil", "l16"), "piedra16": ("piedra", "l16"),
    "2024": ("2024", "l17"), "australia": ("australia", "l17"), "láminas": ("rebanadas", "l18"), "pelo": ("pelo", "l18"), "microscopio": ("microscopio", "l18"), "gigantes": ("gigantes", "l18"),
    "canales": ("tubitos", "l19"), "túneles": ("pasaba", "l19"), "vivo": ("vivo", "l19"),
    "muchísimas": ("muchísimas", "l20"), "glóbulo": ("glóbulo", "l20"),
    "pelotitas": ("pelotitas", "l21"), "millones": ("millones", "l21"), "aire": ("aire", "l21"),
    "ojo": ("ojo", "l22"), "recreación": ("dibujo", "l22"), "centésimas": ("chiquitas", "l22"), "cincuenta": ("cincuenta", "l22"),
    "forma": ("forma", "l23"), "minerales": ("piedras", "l23"), "química": ("adentro", "l24"), "hemo": ("hemo", "l24"),
    "hierro": ("hierro", "l25"), "roja": ("roja", "l25"), "oxígeno23": ("oxígeno", "l25"),
    "trampa": ("trampa", "l26"), "comparan": ("compararon", "l27"), "plantas": ("plantas", "l27"), "poquito": ("nada", "l27"), "hueso25": ("hueso", "l27"),
    "distinto26": ("distinto", "l28"), "2005": ("2005", "l29"), "tiranosaurio": ("tiranosaurio", "l29"), "flexibles": ("blanditos", "l29"),
    "bolitas28": ("bolitas", "l30"), "células": ("células", "l30"), "piedritas": ("piedritas", "l30"), "pirita": ("pirita", "l30"),
    "tres": ("tres", "l31"), "uno": ("uno", "l31"), "dos": ("dos", "l31"), "tres2": ("tres", "l31", 2),
    "autores": ("científicos", "l32"), "primera": ("primera", "l32"), "antiguos": ("antiguos", "l32"),
    "convencidos": ("seguros", "l33"), "schweitzer": ("schweitzer", "l33"), "todo": ("todo", "l33"), "forma31": ("tamaño", "l33"),
    "experta": ("experta", "l34"), "completo": ("hecho", "l34"), "cuidadosos": ("cuidado", "l34"),
    "líquida": ("líquida", "l35"), "adn": ("adn", "l35"), "manual": ("manual", "l35"), "películas": ("películas", "l35"),
    "confirma": ("confirma", "l36"), "piedra": ("piedra", "l36"), "química35": ("pistas", "l37"), "museos": ("museos", "l37"), "dentro": ("dentro", "l37"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("115", "sangre", "distinto", "aratasaurus", "pata", "salvó", "nacido", "tapado", "cápsula", "fósil", "microscopio", "glóbulo", "recreación", "hemo", "trampa", "hueso25", "pirita", "uno", "dos", "tres2", "antiguos", "convencidos", "adn", "piedra", "dentro")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo-3.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(115)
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


def boom(t0, vol=1.0):
    d = int(2.2 * SR)
    a = np.arange(d) / SR
    f = 36 + 60 * np.exp(-a * 8)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a * 2.2) + rng.standard_normal(d) * np.exp(-a * 16) * 0.35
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


def latido(t0, vol=0.5):
    for dd, v in ((0, 1.0), (0.22, 0.7)):
        d = int(0.25 * SR)
        a = np.arange(d) / SR
        s = np.sin(2 * np.pi * (55 + 30 * np.exp(-a * 30)) * a) * np.exp(-a * 18)
        mezclar(t0 + dd, s, vol * v)


def ping(t0, f0=1800, vol=0.18):
    """Sonido de laboratorio: un "bip" limpio con eco corto."""
    d = int(0.9 * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * f0 * a) * np.exp(-a * 7) + 0.5 * np.sin(2 * np.pi * f0 * 1.5 * a) * np.exp(-a * 11)
    mezclar(t0, s, vol, rng.uniform(-0.4, 0.4))


def corte(t0, vol=0.3):
    """Sierra de laboratorio cortando el hueso."""
    d = int(1.3 * SR)
    a = np.arange(d) / SR
    s = np.sin(2 * np.pi * 900 * a + 4 * np.sin(2 * np.pi * 50 * a)) * 0.5 + rng.standard_normal(d) * 0.4
    s = s - pasabajos(s, 8)
    s *= np.clip(a / 0.1, 0, 1) * np.clip((1.3 - a) / 0.3, 0, 1)
    mezclar(t0, s, vol)


def pala(t0, vol=0.3):
    d = int(0.4 * SR)
    a = np.arange(d) / SR
    s = pasabajos(rng.standard_normal(d), 5) * np.exp(-a * 14) + 0.6 * np.sin(2 * np.pi * 120 * a) * np.exp(-a * 25)
    mezclar(t0, s, vol, rng.uniform(-0.5, 0.5))


# colchón: acordes graves y misteriosos, uno por escena
BASES = [[41.2, 61.7, 98], [55, 82.4, 130.8], [49, 73.4, 116.5], [46.2, 69.3, 110], [55, 82.4, 138.6], [49, 73.4, 123.5], [41.2, 61.7, 98],
         [55, 82.4, 130.8], [58.3, 87.3, 138.6], [61.7, 92.5, 146.8], [43.7, 65.4, 103.8], [46.2, 69.3, 110], [41.2, 61.7, 98, 123.5]]
_VIEJO = [[55, 82.4, 130.8], [49, 73.4, 116.5], [46.2, 69.3, 110], [55, 82.4, 138.6], [49, 73.4, 123.5], [41.2, 61.7, 98],
         [55, 82.4, 130.8], [58.3, 87.3, 138.6], [61.7, 92.5, 146.8], [55, 82.4, 130.8], [49, 73.4, 116.5],
         [46.2, 69.3, 110], [43.7, 65.4, 103.8], [49, 73.4, 123.5], [41.2, 61.7, 98, 123.5]]
colchon = np.zeros(n)
for k, e in enumerate(escenas):
    t0 = e["inicio"]
    t1 = escenas[k + 1]["inicio"] if k + 1 < len(escenas) else duracion + 1
    en = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    for f in BASES[k]:
        for det in (-0.25, 0.25):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += en * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
nivel = 0.13 + 0.2 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)
nivel *= np.clip((duracion - tt) / 1.4, 0, 1)
out += (colchon * nivel)[:, None]

# latido de corazón en el gancho, cuando aparecen las bolitas y en el final
for x in np.arange(0.4, E["dino"]["inicio"] - 0.3, 0.95):
    latido(x, 0.5)
for x in np.arange(M["muchísimas"] - 0.1, M["ojo"] - 0.3, 0.9):
    latido(x, 0.3)
for x in np.arange(M["hemo"] - 0.1, E["trampa"]["inicio"] - 0.4, 0.9):
    latido(x, 0.3)
for x in np.arange(M["química35"], fin_voz, 0.95):
    latido(x, 0.35)
# agua y burbujas en el entierro
agua = pasabajos(rng.standard_normal(n), 60)
agua = agua / np.abs(agua).max()
nivel_agua = 0.3 * env(E["entierro"]["inicio"] + 0.2, E["laboratorio"]["inicio"] + 0.3, 1.0, 1.0)
out[:, 0] += agua * nivel_agua
out[:, 1] += np.roll(agua, 900) * nivel_agua
x = M["agua"]
while x < E["laboratorio"]["inicio"]:
    ping(x, 500 + rng.integers(0, 500), 0.08)
    x += 0.4 + rng.random() * 0.8
# incendio del museo
fuego = pasabajos(rng.standard_normal(n), 25)
fuego = fuego / np.abs(fuego).max() * (0.6 + 0.4 * pasabajos(rng.random(n), SR // 6))
nivel_fuego = 0.24 * env(M["museo"] - 0.2, M["nacido"] + 1.5, 0.5, 0.8)
out[:, 0] += fuego * nivel_fuego
out[:, 1] += np.roll(fuego, 700) * nivel_fuego
for k in range(5):
    pala(M["yeso"] + 0.45 * k, 0.25)
corte(M["láminas"], 0.28)
for k in ("microscopio", "canales", "muchísimas", "química", "hemo", "comparan", "hueso25", "uno", "dos", "tres2"):
    ping(M[k], 1600 + rng.integers(0, 600), 0.16)
boom(0.0, 0.8)
for g in golpes:
    boom(g, 0.42)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.34)
boom(fin_voz + 0.3, 0.9)

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente-3.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
