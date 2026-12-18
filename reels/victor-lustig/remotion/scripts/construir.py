"""Arma la línea de tiempo del reel "El hombre que vendió la Torre Eiffel" (Victor Lustig, 1925) y su ambiente sonoro.

Voz: Kokoro (ef_dora) generada con
    npx hyperframes tts "<texto de public/voz/lineas.txt>" -v ef_dora -s 0.9 -o public/voz/lN.wav
(lineas.txt tiene algunos nombres escritos como suenan para que la voz los lea bien; acá se vuelven a
escribir como se ven en pantalla). Cada locución se parte donde la voz hace pausa (silencedetect de ffmpeg)
y, dentro de cada parte, las palabras se reparten según sus sílabas.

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
_EN_PANTALLA = [("Lústig", "Lustig"), ("Puasón", "Poisson"), ("Éifel", "Eiffel"), ("Capóne", "Capone"), ("Alcatrás", "Alcatraz")]


def en_pantalla(t):
    for dicho, visto in _EN_PANTALLA:
        t = re.sub(dicho, visto, t, flags=re.I)
    return t


LOCUCIONES = [(k, en_pantalla(v)) for k, v in _TTS.items()]
L = lambda a, b: [f"l{i}" for i in range(a, b + 1)]
# escena, locuciones, silencio antes de la primera voz
ESCENAS = [
    ("gancho", L(1, 4), 1.0), ("quien", L(5, 8), 0.7), ("torre", L(9, 12), 0.7), ("paso1", L(13, 15), 0.6), ("paso2", L(16, 20), 0.6),
    ("paso3", L(21, 24), 0.6), ("paso4", L(25, 30), 0.6), ("paso5", L(31, 34), 0.6), ("otravez", L(35, 38), 0.8), ("usa", L(39, 44), 0.7),
    ("final", L(45, 48), 0.8),
]
PAUSA = 0.7
PAUSAS_LARGAS = {"l2": 0.2, "l3": 0.3, "l4": 0.4, "l8": 0.2, "l12": 0.2, "l20": 0.3, "l24": 0.2, "l29": 0.3, "l30": 0.2, "l34": 0.4, "l36": 0.2, "l44": 0.3, "l46": 0.3, "l47": 0.2, "l48": 0.5}
EXTRA = {"gancho": 0.6, "quien": 0.3, "torre": 0.4, "paso2": 0.5, "paso3": 0.4, "paso4": 0.6, "paso5": 0.7, "otravez": 0.5, "usa": 0.8}
COLA_FINAL = 4.0
SILABAS_ESPECIALES = {"lustig": 2, "poisson": 2, "eiffel": 2, "capone": 3, "alcatraz": 3}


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
    "señor": ("señor", "l1"), "torre1": ("torre", "l1"), "desarmarla": ("desarmarla", "l2"), "chatarra": ("chatarra", "l2"), "chiste": ("chiste", "l3"), "verdad4": ("verdad", "l4"), "dos4": ("dos", "l4"),
    "llamaba": ("llamaba", "l5"), "lustig5": ("lustig", "l5"), "idiomas": ("idiomas", "l6"), "millonario": ("millonario", "l6"), "conde": ("conde", "l6"), "estafadores": ("estafadores", "l7"), "estafador8": ("estafador", "l8"), "plata8": ("plata", "l8"),
    "cien": ("cien", "l9"), "parís": ("parís", "l9"), "feria": ("feria", "l10"), "siempre": ("siempre", "l10"), "oxidada": ("oxidada", "l11"), "plata11": ("plata", "l11"), "diario": ("diario", "l12"), "idea": ("idea", "l12"),
    "paso1": ("paso", "l13"), "disfrazarse": ("disfrazarse", "l13"), "jefe": ("jefe", "l14"), "papeles": ("papeles", "l15"), "sellos": ("sellos", "l15"), "firmas": ("firmas", "l15"),
    "paso2": ("paso", "l16"), "reunión": ("reunión", "l16"), "vendedores": ("vendedores", "l17"), "hotel": ("hotel", "l17"), "gobierno18": ("gobierno", "l18"), "hierro": ("hierro", "l18"),
    "secreto19": ("secreto", "l19"), "enojar": ("enojar", "l19"), "trampa": ("trampa", "l20"), "preguntar": ("preguntar", "l20"),
    "paso3": ("paso", "l21"), "víctima": ("víctima", "l21"), "torre22": ("torre", "l22"), "ellos": ("ellos", "l22"), "miró": ("miró", "l23"), "eligió": ("eligió", "l24"), "poisson24": ("poisson", "l24"), "nuevo": ("nuevo", "l24"), "importante": ("importante", "l24"),
    "paso4": ("paso", "l25"), "coima25": ("coima", "l25"), "coima26": ("coima", "l26"), "escondidas": ("escondidas", "l26"), "favor": ("favor", "l26"), "sospechar": ("sospechar", "l27"), "cerraba": ("cerraba", "l27"),
    "baja": ("baja", "l28"), "poco": ("poco", "l28"), "ayudita": ("ayudita", "l28"), "tranquilo": ("tranquilo", "l29"), "pensó": ("pensó", "l30"), "verdad30": ("verdad", "l30"),
    "paso5": ("paso", "l31"), "escapar": ("escapar", "l31"), "coima32": ("coima", "l32"), "torre32": ("torre", "l32"), "valija": ("valija", "l33"), "tren": ("tren", "l33"), "austria": ("austria", "l33"), "nunca34": ("nunca", "l34"), "nadie34": ("nadie", "l34"),
    "loco": ("loco", "l35"), "denuncia": ("denuncia", "l36"), "vergüenza": ("vergüenza", "l36"), "volvió": ("volvió", "l37"), "otra": ("otra", "l37"), "policía": ("policía", "l38"), "estados": ("estados", "l38"),
    "estafando": ("estafando", "l39"), "caja": ("caja", "l39"), "billetes39": ("billetes", "l39"), "capone": ("capone", "l40"), "prestada": ("prestada", "l40"), "entera": ("entera", "l40"), "honestidad": ("honestidad", "l40"), "más40": ("más", "l40"),
    "falsos": ("falsos", "l41"), "atraparon": ("atraparon", "l41"), "escapó42": ("escapó", "l42"), "sábanas": ("sábanas", "l42"), "agarrar": ("agarrar", "l43"), "alcatraz": ("alcatraz", "l43"), "isla": ("isla", "l43"), "murió": ("murió", "l44"),
    "torre45": ("torre", "l45"), "sigue": ("sigue", "l46"), "nadie46": ("nadie", "l46"), "vendió46": ("vendió", "l46"), "dos46": ("dos", "l46"), "increíble": ("increíble", "l47"), "secreto47": ("secreto", "l47"), "apuro": ("apuro", "l47"),
    "acordate": ("acordate", "l48"), "torre48": ("torre", "l48"),
}
M = {k: marca(*v) for k, v in CLAVES.items()}
golpes = [M[k] for k in ("chatarra", "dos4", "conde", "estafadores", "oxidada", "idea", "paso1", "sellos", "paso2", "secreto19", "trampa", "paso3", "poisson24", "paso4",
                         "tranquilo", "verdad30", "paso5", "austria", "loco", "otra", "honestidad", "atraparon", "alcatraz", "dos46", "acordate")]

lt = {
    "fps": FPS, "ancho": 1080, "alto": 1920, "duracion": duracion, "finVoz": round(fin_voz, 3),
    "escenas": escenas, "voces": voces, "palabras": palabras, "marcas": M, "golpes": golpes,
}
(RAIZ / "src/linea-de-tiempo.json").write_text(json.dumps(lt, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- ambiente sonoro
SR = 48000
n = int(duracion * SR)
rng = np.random.default_rng(1925)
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


def cuerda(t0, f, dur=0.6, vol=0.3, pan=0.0, brillo=0.5):
    """Cuerda punteada con armónicos que se apagan rápido, suena a banjo."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    s = sum((brillo ** (h - 1)) * np.sin(2 * np.pi * f * h * a) * np.exp(-a * (5 + 4 * h)) for h in range(1, 7))
    s += pasabajos(rng.standard_normal(d), 3) * np.exp(-a * 200) * 0.3
    s *= np.clip(a / 0.002, 0, 1) * np.clip((dur - a) / 0.04, 0, 1)
    mezclar(t0, s, vol, pan)


def chapoteo(t0, vol=0.25):
    """Pedazo de carne que cae al pasto: golpe húmedo."""
    d = int(0.18 * SR)
    a = np.arange(d) / SR
    s = pasabajos(rng.standard_normal(d), 18) * np.exp(-a * 35) * 3 + np.sin(2 * np.pi * (180 - 400 * a) * a) * np.exp(-a * 40)
    mezclar(t0, s, vol, rng.uniform(-0.6, 0.6))


def pajaro(t0, vol=0.08):
    for j in range(rng.integers(2, 4)):
        d = int(0.09 * SR)
        a = np.arange(d) / SR
        f = 3200 + 1400 * np.sin(np.pi * a / 0.09) + rng.uniform(-300, 300)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * a / 0.09)
        mezclar(t0 + j * 0.13, s, vol, 0.5)


def aleteo(t0, veces=4, vol=0.25):
    for j in range(veces):
        d = int(0.16 * SR)
        a = np.arange(d) / SR
        s = pasabajos(rng.standard_normal(d), 30) * np.sin(np.pi * a / 0.16) ** 2
        mezclar(t0 + j * 0.24, s * 3, vol, rng.uniform(-0.4, 0.4))


def arcada(t0, vol=0.35):
    """Sonido de vómito: gorgoteo grave con ruido."""
    dur = 0.9
    d = int(dur * SR)
    a = np.arange(d) / SR
    f = 110 + 40 * np.sin(2 * np.pi * 9 * a)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + pasabajos(rng.standard_normal(d), 6) * 0.8
    s *= (0.6 + 0.4 * np.sin(2 * np.pi * 13 * a)) * np.clip(a / 0.05, 0, 1) * np.clip((dur - a) / 0.3, 0, 1)
    mezclar(t0, pasabajos(s, 10), vol)


def motor(t0, t1, vol=0.12):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    s = np.sign(np.sin(2 * np.pi * 62 * a)) * 0.4 + np.sin(2 * np.pi * 124 * a) * 0.5
    s = pasabajos(s + rng.standard_normal(len(a)) * 0.3, 12) * np.clip(a / 1.5, 0, 1) * np.clip((t1 - t0 - a) / 1.5, 0, 1)
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += s * vol


def zumbido(t0, t1, f=55, vol=0.2):
    """Pulso grave de misterio."""
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR))
    a = np.arange(i1 - i0) / SR
    s = (np.sin(2 * np.pi * f * a) + 0.5 * np.sin(2 * np.pi * f * 1.5 * a)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * a))
    s *= np.clip(a / 1.0, 0, 1) * np.clip((t1 - t0 - a) / 0.8, 0, 1)
    out[i0:i1, 0] += s * vol
    out[i0:i1, 1] += s * vol



def acordeon(t0, f, dur, vol=0.12, pan=0.0):
    """Nota de acordeón: dos lengüetas apenas desafinadas (el 'musette' francés)."""
    d = int(dur * SR)
    a = np.arange(d) / SR
    s = 0
    for det in (1.0, 1.006):
        fase = 2 * np.pi * f * det * a
        s = s + np.sin(fase) + 0.5 * np.sin(2 * fase) + 0.3 * np.sin(3 * fase) + 0.15 * np.sin(4 * fase)
    s *= np.clip(a / 0.04, 0, 1) * np.clip((dur - a) / 0.08, 0, 1) * 0.35
    mezclar(t0, s, vol, pan)


def bajo(t0, f, vol=0.2):
    d = int(0.35 * SR)
    a = np.arange(d) / SR
    mezclar(t0, np.sin(2 * np.pi * f * a) * np.exp(-a * 7), vol)


# vals musette en 3/4, re menor / la mayor
compas = 60 / 150 * 3
VALS = [(146.8, [293.7, 349.2, 440.0], [587.3, 523.3, 440.0, 349.2, 440.0, 587.3]),
        (110.0, [277.2, 329.6, 440.0], [554.4, 440.0, 329.6, 440.0, 554.4, 659.3]),
        (146.8, [293.7, 349.2, 440.0], [587.3, 698.5, 587.3, 440.0, 349.2, 293.7]),
        (110.0, [277.2, 329.6, 392.0], [329.6, 440.0, 554.4, 440.0, 329.6, 277.2])]


def vals(t0, t1, vol=0.12, melodia=True):
    x, k = t0, 0
    negra = compas / 3
    while x < t1 - compas:
        raiz, acorde, mel = VALS[k % 4]
        bajo(x, raiz, vol * 1.6)
        for j in (1, 2):
            for nota in acorde:
                acordeon(x + j * negra, nota, negra * 0.6, vol * 0.35, -0.2)
        if melodia:
            for j, nota in enumerate(mel):
                acordeon(x + j * negra / 2, nota, negra / 2 * 0.95, vol * 0.8, 0.2)
        x += compas
        k += 1


def sello_golpe(t0, vol=0.5):
    d = int(0.25 * SR)
    a = np.arange(d) / SR
    mezclar(t0, (np.sin(2 * np.pi * 90 * a) + pasabajos(rng.standard_normal(d), 8) * 0.8) * np.exp(-a * 30), vol)


def chuchu(t0, t1, vol=0.18):
    for x in np.arange(t0, t1, 0.32):
        d = int(0.2 * SR)
        a = np.arange(d) / SR
        mezclar(x, pasabajos(rng.standard_normal(d), 10) * np.exp(-a * 18) * 2, vol)


def silbato(t0, vol=0.2):
    d = int(1.1 * SR)
    a = np.arange(d) / SR
    f = 2400 + 120 * np.sign(np.sin(2 * np.pi * 22 * a))
    mezclar(t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(a / 0.02, 0, 1) * np.clip((1.1 - a) / 0.1, 0, 1), vol)


def monedas(t0, vol=0.15):
    for j in range(6):
        d = int(0.4 * SR)
        a = np.arange(d) / SR
        f = 2600 + rng.uniform(-500, 900)
        mezclar(t0 + j * 0.07, (np.sin(2 * np.pi * f * a) + 0.5 * np.sin(2 * np.pi * f * 2.7 * a)) * np.exp(-a * 12), vol, rng.uniform(-0.5, 0.5))


E2 = E
vals(0.4, M["chatarra"] - 0.1, 0.13)
boom(M["chatarra"], 0.6)
vals(E2["quien"]["inicio"] + 0.2, E2["torre"]["inicio"] + 0.2, 0.11)
zumbido(M["oxidada"], E2["paso1"]["inicio"], 52, 0.12)
vals(E2["paso1"]["inicio"] + 0.2, E2["paso2"]["inicio"], 0.09, melodia=False)
zumbido(E2["paso2"]["inicio"], E2["paso4"]["inicio"], 55, 0.15)
zumbido(E2["paso4"]["inicio"], M["tranquilo"], 46, 0.2)
vals(M["tranquilo"] + 0.2, E2["paso5"]["inicio"], 0.1)
vals(E2["paso5"]["inicio"] + 0.2, E2["otravez"]["inicio"], 0.12)
zumbido(E2["otravez"]["inicio"], E2["usa"]["inicio"], 50, 0.16)
zumbido(E2["usa"]["inicio"], E2["final"]["inicio"], 44, 0.14)
vals(E2["final"]["inicio"] + 0.3, duracion - 0.3, 0.13)
for k in ("sellos", "firmas"):
    sello_golpe(M[k] + 0.1)
chuchu(M["tren"] - 0.3, E2["paso5"]["inicio"] + E2["paso5"]["duracion"] - 1.5)
silbato(M["tren"], 0.12)
silbato(M["policía"], 0.18)
for k in ("ayudita", "coima32", "billetes39", "más40"):
    monedas(M[k])


for g in golpes:
    boom(g, 0.3)
boom(0.0, 0.6)
for e in escenas[1:]:
    whoosh(e["inicio"] + 0.15, 0.9, 0.3)
out *= np.clip((duracion - tt) / 1.2, 0, 1)[:, None]

out = np.tanh(out * 1.1) * 0.85
pcm = (out * 32767).astype(np.int16)
(RAIZ / "public/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(RAIZ / "public/audio/ambiente.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"{len(palabras)} palabras, {duracion:.2f} s, escenas {[(e['id'], e['inicio']) for e in escenas]}")
