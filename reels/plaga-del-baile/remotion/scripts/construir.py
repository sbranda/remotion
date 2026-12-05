"""Arma la línea de tiempo del reel "La plaga del baile" (Estrasburgo, 1518) y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.9 -o public/voz/lN.wav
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
    ("mil quinientos dieciocho", "1518"), ("mil trescientos setenta y cuatro", "1374"), ("quinientos", "500"), ("catorce", "14"),
    ("treinta", "30"), ("cuatrocientas", "400"), ("quince", "15"), ("Trofea", "Troffea"), ("Savérn", "Saverne"),
]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = re.sub(dicho, visto, t, flags=re.I)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 2), 1.2), ("ciudad", L(3, 5), 0.6), ("mapa", L(6, 7), 0.8), ("troffea", L(8, 11), 0.8), ("dias", L(12, 14), 0.8),
    ("paso1", L(15, 16), 0.8), ("paso2", L(17, 18), 0.8), ("paso3", L(19, 20), 0.8), ("hambre", L(21, 24), 0.9), ("vito", L(25, 27), 0.8),
    ("medicos", L(28, 30), 0.8), ("escenario", L(31, 32), 0.5), ("musicos", L(33, 35), 0.8), ("silencio", L(36, 38), 0.8), ("viaje", L(39, 40), 0.9),
    ("zapatos", L(41, 43), 0.8), ("muertos", L(44, 46), 0.9), ("hongo", L(47, 50), 0.9), ("miedo", L(51, 53), 0.8), ("otras", L(54, 56), 0.9),
    ("final", L(57, 60), 1.0),
]
PAUSA = 0.85
PAUSAS_LARGAS = {"l2": 1.3, "l30": 1.1, "l34": 0.5, "l58": 1.0, "l59": 1.4}  # silencio extra antes de esta locución
EXTRA = {"medicos": 0.9, "viaje": 1.0, "gancho": 0.3, "ciudad": 0.6, "dias": 0.8, "paso3": 1.0, "vito": 0.8, "musicos": 0.6, "silencio": 0.8, "zapatos": 1.2, "muertos": 0.8, "hongo": 0.8, "miedo": 1.0, "otras": 0.8}
COLA_FINAL = 4.0
SILABAS_ESPECIALES = {"1518": 8, "1374": 10, "500": 3, "14": 3, "30": 2, "400": 5, "15": 2, "troffea": 3, "saverne": 2, "frau": 1}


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
        t += PAUSAS_LARGAS.get(vid, 0)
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
            for k2 in range(i0, i1):
                dd = (b - a) * pesos[k2] / tot
                palabras.append({"texto": ps[k2], "inicio": round(t + acc, 3), "fin": round(t + acc + dd, 3), "voz": vid})
                if re.search(r"[.:;?!…]$", ps[k2]) or k2 == i1 - 1:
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
        if p["voz"] == voz and p["texto"].lower().strip("¿?¡!.,…:").startswith(texto):
            n -= 1
            if n == 0:
                return p["inicio"]
    raise KeyError(f"{texto} en {voz}")


# momentos clave (nombre -> (palabra, locución, n-ésima))
CLAVES = {
    "pies": ("pies", "l1"), "solos": ("solos", "l1"), "parar": ("parar", "l2"),
    "noche": ("noche", "l3"), "verdad": ("verdad", "l4"), "500": ("500", "l4"), "persona": ("persona", "l5"), "ciudad": ("ciudad", "l5"),
    "francia": ("francia", "l6"), "1518": ("1518", "l7"), "murallas": ("murallas", "l7"), "catedral": ("catedral", "l7"),
    "14": ("14", "l8"), "mujer": ("mujer", "l8"), "frau": ("frau", "l9"), "señora": ("señora", "l9"), "angosta": ("angosta", "l10"), "bailar10": ("bailar", "l10"),
    "música11": ("música", "l11"), "nadie": ("nadie", "l11"), "solo": ("solo", "l11"),
    "mañana": ("mañana", "l12"), "tarde": ("tarde", "l12"), "dormida": ("dormida", "l13"), "sigue": ("sigue", "l13"), "semana": ("semana", "l14"),
    "paso1": ("paso", "l15"), "mirar": ("mirar", "l15"), "ríen": ("ríen", "l16"), "asustan": ("asustan", "l16"),
    "paso2": ("paso", "l17"), "otra1": ("otra", "l17", 1), "otra2": ("otra", "l17", 2), "otra3": ("otra", "l17", 3), "30": ("30", "l18"),
    "paso3": ("paso", "l19"), "escrito": ("escrito", "l19"), "400": ("400", "l19"), "hinchan": ("hinchan", "l20"), "desmayan": ("desmayan", "l20"),
    "vivían": ("vivían", "l21"), "cosechas": ("cosechas", "l22"), "hambre": ("hambre", "l22"), "enfermedades": ("enfermedades", "l23"), "asustada": ("asustada", "l24"), "cansada": ("cansada", "l24"),
    "raro": ("raro", "l25"), "santo": ("santo", "l26"), "vito": ("vito", "l26"), "castigar": ("castigar", "l26"), "bailar26": ("bailar", "l26"), "maldición": ("maldición", "l27"),
    "médicos": ("médicos", "l28"), "castigo": ("castigo", "l29"), "sangre": ("sangre", "l29"), "caliente": ("caliente", "l29"), "cura": ("cura", "l30"),
    "bailar31": ("bailar", "l31"), "escenarios": ("escenarios", "l32"), "plazas": ("plazas", "l32"), "salones": ("salones", "l32"),
    "músicos": ("músicos", "l33"), "tambores33": ("tambores", "l33"), "fuerte": ("fuerte", "l33"), "curaron": ("curaron", "l34"), "no34": ("no", "l34"), "todavía": ("todavía", "l35"),
    "cambió": ("cambió", "l36"), "desarmaron": ("desarmaron", "l37"), "prohibieron1": ("prohibieron", "l37"), "prohibieron2": ("prohibieron", "l38"), "bodas": ("bodas", "l38"), "sintambores": ("tambores", "l38"),
    "carretas": ("carretas", "l39"), "capilla": ("capilla", "l40"), "montañas": ("montañas", "l40"), "saverne": ("saverne", "l40"),
    "crucecita": ("crucecita", "l41"), "rojos": ("rojos", "l42"), "aceite": ("aceite", "l42"), "septiembre": ("septiembre", "l43"), "terminó": ("terminó", "l43"),
    "internet": ("internet", "l44"), "15": ("15", "l44"), "ojo": ("ojo", "l45"), "papeles": ("papeles", "l45"), "muertos": ("muertos", "l45"), "después": ("después", "l46"),
    "porqué": ("por", "l47"), "dos": ("dos", "l47"), "hongo": ("hongo", "l48"), "centeno": ("centeno", "l48"), "cornezuelo": ("cornezuelo", "l48"), "alucinaciones": ("alucinaciones", "l48"),
    "alucinar": ("alucinar", "l49"), "problema": ("problema", "l50"), "circulación": ("circulación", "l50"), "nadie50": ("nadie", "l50"),
    "segunda": ("segunda", "l51"), "historiadores": ("historiadores", "l51"), "histeria": ("histeria", "l51"), "miedo52": ("miedo", "l52"), "bostezo52": ("bostezo", "l52"),
    "hambre53": ("hambre", "l53"), "maldición53": ("maldición", "l53"), "creía": ("creía", "l53"),
    "única": ("única", "l54"), "epidemias": ("epidemias", "l55"), "1374": ("1374", "l55"), "rin": ("rin", "l55"), "1518b": ("1518", "l56"), "escrita": ("escrita", "l56"),
    "virus": ("virus", "l57"), "miedo58": ("miedo", "l58"), "bostezo59": ("bostezo", "l59"), "contagia": ("contagia", "l59"), "creés": ("creés", "l60"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("pies", "parar", "ciudad", "1518", "bailar10", "semana", "paso1", "paso2", "30", "paso3", "400", "hambre", "vito", "maldición", "caliente", "bailar31",
                         "no34", "prohibieron2", "rojos", "terminó", "15", "muertos", "cornezuelo", "problema", "histeria", "bostezo52", "única", "virus", "miedo58", "contagia")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1518)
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


def paso(t0, vol=0.3):
    """Pisada (zapato de cuero sobre empedrado)."""
    d = int(0.18 * SR)
    a = np.arange(d) / SR
    r = rng.standard_normal(d)
    s = (r - pasabajos(r, 6)) * np.exp(-a * 60) * 0.8 + pasabajos(r, 30) * np.exp(-a * 25) * 2.5
    mezclar(t0, s / np.abs(s).max(), vol, rng.uniform(-0.3, 0.3))


def tambor(t0, vol=0.4, grave=True):
    """Golpe de tambor medieval (cuero tenso + parche)."""
    d = int(0.6 * SR)
    a = np.arange(d) / SR
    f0 = 85 if grave else 160
    s = np.sin(2 * np.pi * np.cumsum(f0 + 50 * np.exp(-a * 40)) / SR) * np.exp(-a * (7 if grave else 12))
    s += pasabajos(rng.standard_normal(d), 3) * np.exp(-a * 35) * (0.25 if grave else 0.5)
    mezclar(t0, s, vol, rng.uniform(-0.15, 0.15))


def campana(t0, vol=0.25):
    d = int(5 * SR)
    a = np.arange(d) / SR
    s = sum(amp * np.sin(2 * np.pi * 220 * r * a) * np.exp(-a * dec) for r, amp, dec in ((0.5, 0.6, 0.6), (1, 1, 0.9), (1.19, 0.5, 1.2), (1.5, 0.35, 1.5), (2, 0.4, 1.8), (2.74, 0.2, 2.5)))
    mezclar(t0, s / np.abs(s).max(), vol)


def flauta(t0, f, dur, vol=0.16):
    """Nota de flauta/caramillo: senoide con armónicos, vibrato y un poco de aire."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * a) * np.clip(a / 0.25, 0, 1)
    fase = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(fase) + 0.35 * np.sin(2 * fase) + 0.12 * np.sin(3 * fase) + 0.05 * rng.standard_normal(d)
    s *= np.clip(a / 0.04, 0, 1) * np.clip((dur - a) / 0.08, 0, 1)
    mezclar(t0, s, vol, -0.2)


# colchón grave en re menor (modo dórico), un acorde por escena
RE = [[36.7, 55, 73.4], [43.7, 65.4, 87.3], [36.7, 55, 87.3], [49, 73.4, 98], [41.2, 61.7, 82.4], [36.7, 55, 73.4, 110]]
colchon = np.zeros(n)
for k, e in enumerate(escenas):
    t0 = e["inicio"]
    t1 = escenas[k + 1]["inicio"] if k + 1 < len(escenas) else duracion + 1
    en = env(t0 - 0.4, t1 + 0.4, 0.8, 0.8)
    for f in RE[k % len(RE)]:
        for det in (-0.25, 0.25):
            fase = rng.uniform(0, 2 * np.pi)
            colchon += en * (np.sin(2 * np.pi * (f + det) * tt + fase) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * tt + fase))
colchon /= np.abs(colchon).max()
# en la prohibición se apaga todo un momento
silencio = 1 - 0.85 * env(M["prohibieron2"], E["viaje"]["inicio"] + 0.5, 0.05, 0.8)
nivel = (0.12 + 0.18 * env(fin_voz - 0.3, duracion + 2, 1.0, 0.01)) * silencio
nivel *= np.clip((duracion - tt) / 1.6, 0, 1)
out += (colchon * nivel)[:, None]

# gancho: pisadas que se aceleran
x, iv = 0.5, 0.55
while x < E["mapa"]["inicio"]:
    paso(x, 0.35)
    x += iv
    iv = max(0.24, iv * 0.97)

# el tambor obsesivo: acelera mientras crece la multitud (desde la primera mujer hasta el paso 3)
def tamborileo(t0, t1, bpm0, bpm1, vol0, vol1):
    x = t0
    while x < t1:
        p = (x - t0) / max(0.01, t1 - t0)
        tambor(x, vol0 + (vol1 - vol0) * p)
        x += 60 / (bpm0 + (bpm1 - bpm0) * p)


tamborileo(M["bailar10"], E["paso3"]["inicio"] + E["paso3"]["duracion"] - 0.3, 62, 128, 0.18, 0.42)
# latido en hambre y maldición
for x in np.arange(M["maldición"] - 0.2, E["medicos"]["inicio"] - 0.2, 0.9):
    latido(x, 0.35)
# fiesta forzada: tambor + flauta desde "bailar más" hasta que prohiben la música
MELODIA = [(293.7, 1), (329.6, 0.5), (349.2, 0.5), (392, 1), (349.2, 0.5), (329.6, 0.5), (293.7, 1), (261.6, 1),
           (293.7, 0.5), (349.2, 0.5), (440, 1), (392, 0.5), (349.2, 0.5), (329.6, 1), (293.7, 2)]
t_fiesta, t_corte = M["bailar31"], M["prohibieron2"] + 0.05
negra = 60 / 112
x, k = t_fiesta, 0
while x < t_corte:
    f, d = MELODIA[k % len(MELODIA)]
    dd = min(d * negra, t_corte - x)
    if dd > 0.06:
        flauta(x, f, dd * 0.95, 0.13 if x < E["musicos"]["inicio"] else 0.17)
    x += d * negra
    k += 1
x = t_fiesta
while x < t_corte:
    tambor(x, 0.3)
    tambor(x + negra * 0.5, 0.16, grave=False)
    x += negra
boom(t_corte, 0.9)
# campanas de la capilla y del final del baile
campana(M["capilla"] - 0.1, 0.2)
campana(M["terminó"], 0.22)
campana(E["vito"]["inicio"] + 0.3, 0.12)
# dudas: latido
for x in np.arange(M["15"] - 0.1, M["ojo"] - 0.2, 0.9):
    latido(x, 0.3)
# cierre: el tambor solo, cada vez más bajo
for j, x in enumerate(np.arange(M["contagia"] + 0.4, duracion - 1.5, 1.1)):
    tambor(x, 0.35 * 0.85 ** j)

for g in golpes:
    boom(g, 0.38)
boom(0.0, 0.6)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.3)

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
