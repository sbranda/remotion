"""Arma la línea de tiempo del reel "Sangre de dinosaurio" (Aratasaurus museunacionali) y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.95 -o public/voz/lN.wav
(lineas.txt tiene los números en palabras y algunos nombres escritos como suenan para que la voz
los lea bien; acá se vuelven a escribir como se ven en pantalla). Cada locución se parte donde la
voz hace pausa (silencedetect de ffmpeg) y, dentro de cada parte, las palabras se reparten según sus sílabas.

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

_TTS = dict(l.split("|", 1) for l in (VOZ / "lineas.txt").read_text().strip().splitlines())
_EN_PANTALLA = [
    ("ciento quince millones", "115 millones"), ("dos mil ocho", "2008"), ("dos mil dieciocho", "2018"),
    ("dos mil veinte", "2020"), ("museu nacionali", "museunacionali"), ("Seará", "Ceará"),
    ("Méri Shuáitser", "Mary Schweitzer"), ("tres metros", "3 metros"), ("cuatro años", "4 años"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = re.sub(dicho, visto, t, flags=re.I)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", ["l1", "l2", "l3"], 0.3),
    ("mina", ["l4", "l5"], 0.6),
    ("museo", ["l6", "l7", "l8"], 0.6),
    ("nombre", ["l9"], 0.6),
    ("animal", ["l10"], 0.6),
    ("estudio", ["l11"], 0.6),
    ("paso1", ["l12"], 0.6),
    ("paso2", ["l13", "l14"], 0.6),
    ("paso3", ["l15"], 0.6),
    ("paso4", ["l16", "l17"], 0.6),
    ("paso5", ["l18"], 0.6),
    ("aclaracion", ["l19"], 0.6),
    ("dudas", ["l20", "l21", "l22"], 0.6),
    ("balance", ["l23"], 0.6),
    ("final", ["l24"], 0.6),
]
PAUSA = 0.6
EXTRA = {"mina": 0.6, "museo": 0.6, "nombre": 1.0, "animal": 0.8, "estudio": 0.4, "paso1": 0.6, "paso2": 0.8, "paso3": 0.9, "paso4": 0.8, "paso5": 1.0, "aclaracion": 0.6, "dudas": 0.8, "balance": 0.8}
COLA_FINAL = 3.0
SILABAS_ESPECIALES = {"115": 6, "2008": 3, "2018": 5, "2020": 3, "3": 1, "4": 2, "adn": 3, "schweitzer": 3, "mary": 2, "museunacionali": 6}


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
        voces.append({"id": vid, "src": f"voz/{vid}.wav", "inicio": round(t, 3), "duracion": round(d, 3)})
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
    "sangre": ("sangre", "l1"), "115": ("115", "l2"), "película": ("película", "l3"), "real": ("real", "l3"), "noviembre": ("noviembre", "l3"),
    "2008": ("2008", "l4"), "yeso": ("yeso", "l4"), "brasil": ("brasil", "l4"),
    "pata": ("pata", "l5"), "solo": ("solo", "l5"), "resto": ("resto", "l5"), "mina": ("mina", "l5"),
    "viaja": ("viaja", "l6"), "museo": ("museo", "l6"), "estudiado": ("estudiado", "l6"),
    "2018": ("2018", "l7"), "incendia": ("incendia", "l7"), "colección": ("colección", "l7"),
    "salva": ("salva", "l8"),
    "2020": ("2020", "l9"), "aratasaurus": ("aratasaurus", "l9"), "tupí": ("tupí", "l9"), "nacido": ("nacido", "l9"), "museu2": ("museunacionali", "l9", 2),
    "carnívoro": ("carnívoro", "l10"), "patas": ("patas", "l10"), "metros": ("3", "l10"), "joven": ("joven", "l10"), "años4": ("4", "l10"),
    "ahora": ("ahora", "l11"), "australia": ("australia", "l11"), "huesos": ("huesos", "l11"), "cinco": ("cinco", "l11"),
    "cortan": ("cortan", "l12"), "láminas": ("láminas", "l12"), "microscopio": ("microscopio", "l12"),
    "canales": ("canales", "l13"), "pasaba": ("pasaba", "l13"), "vivo": ("vivo", "l13"),
    "muchísimas": ("muchísimas", "l14"), "ovaladas": ("ovaladas", "l14"), "tamaño": ("tamaño", "l14"), "glóbulo": ("glóbulo", "l14"),
    "química": ("química", "l15"), "hemo": ("hemo", "l15"), "hierro": ("hierro", "l15"), "oxígeno": ("oxígeno", "l15"),
    "trampa": ("trampa", "l16"), "enterrado": ("enterrado", "l16"), "microbios": ("microbios", "l16"), "rastros": ("rastros", "l16"),
    "comparan": ("comparan", "l17"), "pigmentos": ("pigmentos", "l17"), "fotosíntesis": ("fotosíntesis", "l17"), "hemo4": ("hemo", "l17"), "hueso4": ("hueso", "l17"),
    "duró": ("duró", "l18"), "rápido": ("rápido", "l18"), "sin": ("sin", "l18"), "convirtiendo": ("convirtiendo", "l18"), "mineral": ("mineral", "l18"), "molde": ("molde", "l18"), "guardada": ("guardada", "l18"),
    "ojo": ("ojo", "l19"), "líquida": ("líquida", "l19"), "adn": ("adn", "l19"), "buscaron": ("buscaron", "l19"), "apareció": ("apareció", "l19"),
    "convencidos": ("convencidos", "l20"), "schweitzer": ("schweitzer", "l20"), "pionera": ("pionera", "l20"), "chicas": ("chicas", "l20"),
    "aves": ("aves", "l21"), "núcleo": ("núcleo", "l21"), "bultito": ("bultito", "l21"), "estas": ("estas", "l21"),
    "acepta": ("acepta", "l22"), "hemo22": ("hemo", "l22"), "colágeno": ("colágeno", "l22"),
    "seguro": ("seguro", "l23"), "discute": ("discute", "l23"),
    "sobrevivió": ("sobrevivió", "l24"), "mina24": ("mina", "l24"), "incendio": ("incendio", "l24"), "115b": ("115", "l24"), "contar": ("contar", "l24"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("sangre", "115", "real", "pata", "incendia", "salva", "nacido", "cinco", "glóbulo", "hemo", "trampa", "hueso4", "mineral", "adn", "convencidos", "núcleo", "discute", "contar")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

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
BASES = [[55, 82.4, 130.8], [49, 73.4, 116.5], [46.2, 69.3, 110], [55, 82.4, 138.6], [49, 73.4, 123.5], [41.2, 61.7, 98],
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

# latido de corazón en el gancho y cuando aparece el hemo
for x in np.arange(0.3, E["mina"]["inicio"] - 0.3, 0.95):
    latido(x, 0.5)
for x in np.arange(M["hemo"] - 0.1, E["paso4"]["inicio"] - 0.4, 0.9):
    latido(x, 0.35)
# mina: palazos
for k in range(5):
    pala(M["yeso"] + 0.45 * k, 0.28)
# incendio
fuego = pasabajos(rng.standard_normal(n), 25)
fuego = fuego / np.abs(fuego).max() * (0.6 + 0.4 * pasabajos(rng.random(n), SR // 6))
nivel_fuego = 0.26 * env(M["incendia"] - 0.2, M["salva"], 0.4, 0.5)
out[:, 0] += fuego * nivel_fuego
out[:, 1] += np.roll(fuego, 700) * nivel_fuego
corte(M["cortan"], 0.28)
for k in ("microscopio", "canales", "ovaladas", "química", "hemo", "comparan", "hueso4", "mineral"):
    ping(M[k], 1600 + rng.integers(0, 600), 0.16)
boom(0.0, 0.8)
for g in golpes:
    boom(g, 0.45)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.36)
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
