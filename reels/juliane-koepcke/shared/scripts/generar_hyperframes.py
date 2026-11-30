"""Escribe el proyecto HyperFrames (hyperframes/) a partir de shared/linea-de-tiempo.json.

Genera HTML estático: una vez generado, cada escena se puede editar a mano o en
el editor de HyperFrames. Volver a correr el script sobrescribe esos cambios.

Uso: python3 shared/scripts/generar_hyperframes.py
"""
import json
import shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SHARED = RAIZ / "shared"
HF = RAIZ / "hyperframes"
lt = json.loads((SHARED / "linea-de-tiempo.json").read_text())
DUR = lt["duracion"]
M = lt["marcas"]
ESC = {e["id"]: e for e in lt["escenas"]}

# ---------- Copiar recursos ----------
for sub in ["imagenes", "voz", "audio", "fuentes"]:
    destino = HF / "assets" / sub
    if destino.exists():
        shutil.rmtree(destino)
    shutil.copytree(SHARED / sub, destino)
(HF / "compositions").mkdir(parents=True, exist_ok=True)

FUENTES = """
@font-face { font-family: "Reel Titular"; src: url("assets/fuentes/oswald-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "Reel Titular"; src: url("assets/fuentes/oswald-latin-700-normal.woff2") format("woff2"); font-weight: 700; }
@font-face { font-family: "Reel Texto"; src: url("assets/fuentes/inter-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "Reel Texto"; src: url("assets/fuentes/inter-latin-800-normal.woff2") format("woff2"); font-weight: 800; }
@font-face { font-family: "Reel Cita"; src: url("assets/fuentes/eb-garamond-latin-400-italic.woff2") format("woff2"); font-weight: 400; font-style: italic; }
@font-face { font-family: "Reel Cita"; src: url("assets/fuentes/eb-garamond-latin-500-italic.woff2") format("woff2"); font-weight: 500; font-style: italic; }
"""

COMUN = """
#root { position: absolute; inset: 0; overflow: hidden; background: #050607; color: #F4EFE6; font-family: "Reel Texto", sans-serif; }
.foto { position: absolute; left: -60px; top: -100px; width: 1200px; height: 2120px; }
.foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
.velo-sup { position: absolute; left: 0; top: 0; width: 1080px; height: 760px; background: linear-gradient(180deg, rgba(5,6,7,.78) 0%, rgba(5,6,7,.35) 55%, rgba(5,6,7,0) 100%); }
.velo-inf { position: absolute; left: 0; bottom: 0; width: 1080px; height: 1100px; background: linear-gradient(0deg, rgba(5,6,7,.92) 0%, rgba(5,6,7,.6) 45%, rgba(5,6,7,0) 100%); }
.vineta { position: absolute; inset: 0; background: radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%); }
.negro { position: absolute; inset: 0; background: #000; }
.kicker { position: absolute; left: 120px; top: 300px; width: 760px; font: 500 30px/1.2 "Reel Titular", sans-serif; letter-spacing: .18em; text-transform: uppercase; color: rgba(244,239,230,.85); }
.kicker b { color: #FFC94A; font-weight: 700; }
.etiqueta { font: 500 28px/1 "Reel Titular", sans-serif; letter-spacing: .2em; text-transform: uppercase; color: rgba(244,239,230,.7); }
.cifra { font: 700 150px/1 "Reel Titular", sans-serif; letter-spacing: -.01em; color: #F4EFE6; font-variant-numeric: tabular-nums; text-shadow: 0 6px 30px rgba(0,0,0,.6); }
"""


def escena(eid, cuerpo, js, variables=""):
    e = ESC[eid]
    d = e["duracion"]
    return f"""<template>
  <style>
{FUENTES}
{COMUN}
  </style>
  <div id="root" data-composition-id="{eid}" data-width="1080" data-height="1920">
{cuerpo}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    const D = {d};
{js}
    window.__timelines["{eid}"] = tl;
  </script>
</template>
"""


def foto(eid, img, extra=""):
    return f"""    <div id="{eid}-foto" class="foto"><img id="{eid}-img" src="assets/{img}" alt="" /></div>
    <div class="velo-sup"></div>
    <div class="velo-inf"></div>
    <div class="vineta"></div>{extra}"""


def kb(eid, s0, s1, x0, x1, y0, y1, ease="sine.inOut"):
    return f'    tl.fromTo("#{eid}-foto", {{ scale: {s0}, x: {x0}, y: {y0} }}, {{ scale: {s1}, x: {x1}, y: {y1}, duration: D, ease: "{ease}" }}, 0);\n'


def fundidos(eid, entrada=0.45, salida=0.35):
    js = f'    tl.fromTo("#{eid}-negro", {{ opacity: 1 }}, {{ opacity: 0, duration: {entrada}, ease: "power2.out" }}, 0);\n'
    js += f'    tl.to("#{eid}-negro", {{ opacity: 1, duration: {salida}, ease: "power2.in" }}, D - {salida} - 0.02);\n'
    return js


def loc(t, eid):
    return round(t - ESC[eid]["inicio"], 3)


# ---------- Escena 1: la caída ----------
e = "caida"
cuerpo = foto(e, ESC[e]["imagen"]) + f"""
    <div id="caida-kicker" class="kicker">24 de diciembre de 1971 · <b>Vuelo LANSA 508</b></div>
    <div id="caida-alt" style="position:absolute; left:120px; top:380px; width:620px;">
      <div class="etiqueta">Altitud</div>
      <div style="display:flex; align-items:baseline; gap:18px; margin-top:12px;">
        <span id="caida-num" class="cifra">3.000</span><span style="font:500 54px 'Reel Titular'; color:#FFC94A;">m</span>
      </div>
    </div>
    <div id="caida-barra" style="position:absolute; left:120px; top:600px; width:8px; height:320px; background:rgba(244,239,230,.18); border-radius:4px;">
      <div id="caida-relleno" style="position:absolute; left:0; bottom:0; width:8px; height:320px; background:#FFC94A; border-radius:4px; transform-origin:50% 100%;"></div>
    </div>
    <div id="caida-negro" class="negro" style="opacity:0"></div>"""
js = kb(e, 1.18, 1.04, 0, 0, -60, 40, "power1.out")
js += '    tl.fromTo("#caida-img", { rotation: -1.2 }, { rotation: 1.0, duration: D, ease: "sine.inOut" }, 0);\n'
js += '    tl.fromTo("#caida-kicker", { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.15);\n'
js += '    tl.fromTo("#caida-alt", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0.3);\n'
js += '    tl.fromTo("#caida-barra", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.4);\n'
js += """    const alt = { v: 3000 };
    const fmt = (n) => Math.round(n).toLocaleString("es-AR");
    tl.fromTo(alt, { v: 3000 }, { v: 0, duration: D - 0.9, ease: "power2.in", onUpdate: () => {
      document.querySelector("#caida-num").textContent = fmt(Math.max(0, Math.round(alt.v / 10) * 10));
    } }, 0.3);
    tl.fromTo("#caida-relleno", { scaleY: 1 }, { scaleY: 0, duration: D - 0.9, ease: "power2.in" }, 0.3);
    tl.to("#caida-num", { color: "#FF4B3E", duration: 0.3 }, D - 1.6);
"""
js += '    tl.to("#caida-negro", { opacity: 1, duration: 0.3, ease: "power2.in" }, D - 0.32);\n'
(HF / "compositions" / "caida.html").write_text(escena(e, cuerpo, js))

# ---------- Escena 2: el rayo ----------
e = "rayo"
t_rayo = loc(M["rayo"], e)
t_partio = loc(M["partio"], e)
cuerpo = foto(e, ESC[e]["imagen"]) + f"""
    <div id="rayo-ruta" style="position:absolute; left:120px; top:300px; width:760px;">
      <div class="etiqueta">Ruta</div>
      <div style="position:relative; height:120px; margin-top:14px;">
        <div style="position:absolute; left:0; top:0; font:700 58px/1 'Reel Titular'; letter-spacing:.02em;">LIMA</div>
        <div style="position:absolute; right:0; top:0; font:700 58px/1 'Reel Titular'; letter-spacing:.02em;">PUCALLPA</div>
        <div style="position:absolute; left:0; top:88px; width:760px; height:4px; background:rgba(244,239,230,.25);"></div>
        <div id="rayo-trazo" style="position:absolute; left:0; top:88px; width:760px; height:4px; background:#FFC94A; transform-origin:0 50%;"></div>
        <div id="rayo-punto" style="position:absolute; left:-9px; top:81px; width:18px; height:18px; border-radius:50%; background:#FFC94A; box-shadow:0 0 18px #FFC94A;"></div>
      </div>
    </div>
    <div id="rayo-alerta" style="position:absolute; left:120px; top:470px; width:760px; font:700 40px/1.2 'Reel Titular'; letter-spacing:.12em; color:#FF4B3E; text-transform:uppercase;">● Contacto perdido</div>
    <div id="rayo-flash" style="position:absolute; inset:0; background:#E9F1FF; opacity:0;"></div>
    <div id="rayo-negro" class="negro"></div>"""
js = kb(e, 1.05, 1.22, 30, -40, 40, -30)
js += '    tl.fromTo("#rayo-negro", { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power2.out" }, 0);\n'
js += '    tl.fromTo("#rayo-ruta", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.4);\n'
js += f'    tl.fromTo("#rayo-trazo", {{ scaleX: 0 }}, {{ scaleX: 0.62, duration: {t_rayo - 0.8:.3f}, ease: "none" }}, 0.6);\n'
js += f'    tl.fromTo("#rayo-punto", {{ x: 0 }}, {{ x: {760 * 0.62:.0f}, duration: {t_rayo - 0.8:.3f}, ease: "none" }}, 0.6);\n'
# relámpagos
js += f"""    [[{t_rayo - 0.12:.3f}, 0.85], [{t_rayo + 0.14:.3f}, 0.55], [{t_partio - 0.05:.3f}, 0.7]].forEach(([t, o]) => {{
      tl.fromTo("#rayo-flash", {{ opacity: 0 }}, {{ opacity: o, duration: 0.04, ease: "none" }}, t);
      tl.to("#rayo-flash", {{ opacity: 0, duration: 0.22, ease: "power2.out" }}, t + 0.05);
    }});
    // temblor de cámara tras el impacto
    tl.fromTo("#rayo-img", {{ x: 0, y: 0 }}, {{ keyframes: [{{ x: 14, y: -8 }}, {{ x: -12, y: 10 }}, {{ x: 9, y: -6 }}, {{ x: -6, y: 4 }}, {{ x: 0, y: 0 }}], duration: 0.6, ease: "none" }}, {t_rayo:.3f});
    tl.fromTo("#rayo-img", {{ x: 0, y: 0 }}, {{ keyframes: [{{ x: -16, y: 12 }}, {{ x: 14, y: -10 }}, {{ x: -10, y: 8 }}, {{ x: 6, y: -4 }}, {{ x: 0, y: 0 }}], duration: 0.7, ease: "none", immediateRender: false }}, {t_partio:.3f});
    tl.to("#rayo-trazo", {{ backgroundColor: "#FF4B3E", duration: 0.1 }}, {t_rayo:.3f});
    tl.to("#rayo-punto", {{ backgroundColor: "#FF4B3E", boxShadow: "0 0 24px #FF4B3E", duration: 0.1 }}, {t_rayo:.3f});
    tl.fromTo("#rayo-alerta", {{ opacity: 0 }}, {{ keyframes: [{{ opacity: 1 }}, {{ opacity: 0.35 }}, {{ opacity: 1 }}], duration: 0.5, ease: "none" }}, {t_partio:.3f});
    // corte seco a negro: el impacto
    tl.to("#rayo-negro", {{ opacity: 1, duration: 0.08, ease: "none" }}, D - 0.1);
"""
(HF / "compositions" / "rayo.html").write_text(escena(e, cuerpo, js))

# ---------- Escena 3: los asientos ----------
e = "asientos"
heridas = [("clavicula", "Clavícula rota"), ("corte", "Corte profundo en el brazo"), ("sola", "Conmoción cerebral")]
tags = "".join(
    f'\n      <div id="asientos-h{i}" style="display:flex; align-items:center; gap:16px; margin-top:18px;"><span style="width:14px; height:14px; border-radius:50%; background:#FF4B3E; box-shadow:0 0 12px #FF4B3E;"></span><span style="font:500 40px/1.15 \'Reel Titular\'; letter-spacing:.04em; text-transform:uppercase;">{txt}</span></div>'
    for i, (_, txt) in enumerate(heridas)
)
cuerpo = foto(e, ESC[e]["imagen"]) + f"""
    <div id="asientos-dia" style="position:absolute; left:120px; top:300px; width:600px;">
      <div class="etiqueta">25 de diciembre</div>
      <div class="cifra" style="font-size:120px; margin-top:10px;">DÍA 1</div>
    </div>
    <div id="asientos-heridas" style="position:absolute; left:120px; top:520px; width:760px;">{tags}
    </div>
    <div id="asientos-negro" class="negro"></div>"""
js = kb(e, 1.0, 1.16, 0, 0, 60, -20, "power1.inOut")
js += '    tl.fromTo("#asientos-negro", { opacity: 1 }, { opacity: 0, duration: 1.8, ease: "power1.inOut" }, 0.6);\n'
js += '    tl.fromTo("#asientos-dia", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 1.4);\n'
for i, (k, _) in enumerate(heridas):
    t = loc(M[k], e) - 0.1
    js += f'    tl.fromTo("#asientos-h{i}", {{ opacity: 0, x: -24 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }}, {t:.3f});\n'
js += '    tl.to("#asientos-negro", { opacity: 1, duration: 0.35, ease: "power2.in" }, D - 0.37);\n'
(HF / "compositions" / "asientos.html").write_text(escena(e, cuerpo, js))

# ---------- Escena 4: el arroyo ----------
e = "arroyo"
t_regla = loc(M["regla"], e)
t_camino = loc(M["camino"], e)
cuerpo = foto(e, ESC[e]["imagen"]) + f"""
    <div id="arroyo-dia" style="position:absolute; left:120px; top:300px; width:600px;">
      <div class="etiqueta">Sola en la selva</div>
      <div class="cifra" style="font-size:120px; margin-top:10px;">DÍA <span id="arroyo-num">1</span></div>
    </div>
    <div id="arroyo-cita" style="position:absolute; left:120px; top:560px; width:780px; font:500 italic 76px/1.12 'Reel Cita', serif; color:#F4EFE6; text-shadow:0 4px 24px rgba(0,0,0,.7);">
      <span style="color:#FFC94A;">«</span>Si te perdés en la selva, seguí el agua.<span style="color:#FFC94A;">»</span>
    </div>
    <div id="arroyo-negro" class="negro"></div>"""
js = kb(e, 1.2, 1.04, 0, 0, -40, 50, "sine.inOut")
js += fundidos(e)
js += '    tl.fromTo("#arroyo-dia", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.4);\n'
js += f'    tl.fromTo("#arroyo-cita", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }}, {t_regla - 0.15:.3f});\n'
js += f'    tl.to("#arroyo-cita", {{ opacity: 0, y: -20, duration: 0.5, ease: "power2.in" }}, {t_camino - 0.3:.3f});\n'
js += f"""    const dia = {{ v: 1 }};
    tl.fromTo(dia, {{ v: 1 }}, {{ v: 9, duration: D - {t_camino:.3f} - 0.5, ease: "power1.in", onUpdate: () => {{
      document.querySelector("#arroyo-num").textContent = Math.floor(dia.v);
    }} }}, {t_camino:.3f});
"""
(HF / "compositions" / "arroyo.html").write_text(escena(e, cuerpo, js))

# ---------- Escena 5: los madereros ----------
e = "madereros"
pasos = [("noveno", "DÍA 9", "Un refugio de madereros"), ("encontraron", "DÍA 10", "La encuentran"), ("pueblo", "DÍA 11", "A salvo")]
cuerpo = foto(e, ESC[e]["imagen"]) + "\n    <div id=\"madereros-dias\" style=\"position:absolute; left:120px; top:340px; width:760px;\">" + "".join(
    f"""
      <div id="madereros-p{i}" style="display:flex; align-items:baseline; gap:22px; margin-bottom:14px;">
        <span class="cifra" style="font-size:{96 if i == 2 else 64}px; color:{'#FFC94A' if i == 2 else '#F4EFE6'};">{d}</span>
        <span style="font:500 34px/1.1 'Reel Titular'; letter-spacing:.08em; text-transform:uppercase; color:rgba(244,239,230,.85);">{t}</span>
      </div>"""
    for i, (_, d, t) in enumerate(pasos)
) + """
    </div>
    <div id="madereros-negro" class="negro"></div>"""
js = kb(e, 1.04, 1.18, -20, 30, 20, -20)
js += fundidos(e, 0.45, 0.6)
for i, (k, _, _) in enumerate(pasos):
    t = loc(M[k], e) - 0.15
    js += f'    tl.fromTo("#madereros-p{i}", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }}, {t:.3f});\n'
    if i < 2:
        js += f'    tl.to("#madereros-p{i}", {{ opacity: 0.45, duration: 0.3 }}, {loc(M[pasos[i + 1][0]], e) - 0.15:.3f});\n'
(HF / "compositions" / "madereros.html").write_text(escena(e, cuerpo, js))

# ---------- Escena 6: cierre, 1 de 92 ----------
e = "cierre"
t92 = loc(M["noventaydos"], e)
tuna = loc(M["una"], e)
tbio = loc(M["biologa"], e)
puntos = "".join(
    f'<span id="cierre-d{i}" style="position:absolute; left:{(i % 10) * 54}px; top:{(i // 10) * 54}px; width:32px; height:32px; border-radius:50%; background:{"#FFC94A" if i == 46 else "#F4EFE6"};"></span>'
    for i in range(92)
)
cuerpo = f"""    <div id="cierre-foto" class="foto" style="opacity:.28;"><img id="cierre-img" src="assets/{ESC[e]['imagen']}" alt="" /></div>
    <div class="vineta"></div>
    <div id="cierre-cifra" style="position:absolute; left:120px; top:300px; width:840px;">
      <div class="etiqueta">A bordo</div>
      <div class="cifra" style="margin-top:10px;"><span id="cierre-uno" style="color:#FFC94A;">1</span> <span id="cierre-de" style="font-size:90px; color:rgba(244,239,230,.75);">de</span> <span id="cierre-total">92</span></div>
    </div>
    <div id="cierre-puntos" style="position:absolute; left:250px; top:520px; width:518px; height:518px;">{puntos}</div>
    <div id="cierre-final" style="position:absolute; left:120px; top:560px; width:740px;">
      <div style="font:500 italic 96px/1.05 'Reel Cita', serif;">Juliane Koepcke</div>
      <div style="margin-top:26px; font:500 34px/1.35 'Reel Texto'; color:rgba(244,239,230,.85);">Hoy es bióloga y dirige Panguana, la estación de investigación que fundaron sus padres en la selva peruana.</div>
      <div style="margin-top:34px; font:500 28px/1.3 'Reel Texto'; letter-spacing:.05em; color:rgba(244,239,230,.55); text-transform:uppercase;">Imágenes recreadas con IA · Historia real</div>
    </div>
    <div id="cierre-negro" class="negro"></div>"""
js = kb(e, 1.12, 1.0, 0, 0, 0, 0)
js += '    tl.fromTo("#cierre-negro", { opacity: 1 }, { opacity: 0, duration: 0.7, ease: "power2.out" }, 0);\n'
js += f'    tl.fromTo("#cierre-cifra", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, {t92 - 0.2:.3f});\n'
js += f'    tl.fromTo(["#cierre-uno", "#cierre-de"], {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {tuna:.3f});\n'
js += f'    tl.fromTo("#cierre-puntos span", {{ opacity: 0, scale: 0.2 }}, {{ opacity: 0.9, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: {{ each: 0.012, from: "random" }} }}, {t92 - 0.1:.3f});\n'
js += f'    tl.to("#cierre-puntos span:not(#cierre-d46)", {{ opacity: 0.12, duration: 0.5, ease: "power2.inOut", stagger: {{ each: 0.004, from: "random" }} }}, {tuna - 0.05:.3f});\n'
js += f'    tl.fromTo("#cierre-d46", {{ boxShadow: "0 0 0px #FFC94A" }}, {{ scale: 1.5, boxShadow: "0 0 40px #FFC94A", duration: 0.5, ease: "back.out(3)" }}, {tuna:.3f});\n'
js += f'    tl.to(["#cierre-puntos", "#cierre-cifra"], {{ opacity: 0, y: -30, duration: 0.5, ease: "power2.in" }}, {tbio - 0.6:.3f});\n'
js += f'    tl.fromTo("#cierre-final", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }}, {tbio - 0.1:.3f});\n'
js += '    tl.to("#cierre-negro", { opacity: 1, duration: 1.0, ease: "power1.in" }, D - 1.05);\n'
(HF / "compositions" / "cierre.html").write_text(escena(e, cuerpo, js))

# ---------- Subtítulos ----------
grupos, js = [], ""
for s in lt["subtitulos"]:
    palabras = "".join(
        f'<span id="{s["id"]}-w{j}" class="pal">{p["texto"]}</span> ' for j, p in enumerate(s["palabras"])
    )
    grupos.append(
        f'    <div id="{s["id"]}" class="clip grupo" data-start="{s["inicio"] - 0.05:.3f}" data-duration="{s["fin"] - s["inicio"] + 0.05:.3f}" data-track-index="0">'
        f'<div id="{s["id"]}-in" class="caja"><span class="txt">{palabras.strip()}</span></div></div>'
    )
    js += f'    tl.fromTo("#{s["id"]}-in", {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }}, {s["inicio"] - 0.05:.3f});\n'
    for j, p in enumerate(s["palabras"]):
        js += f'    tl.fromTo("#{s["id"]}-w{j}", {{ color: "rgba(244,239,230,0.55)" }}, {{ color: "#FFC94A", duration: 0.06, ease: "none" }}, {p["inicio"]:.3f});\n'
        js += f'    tl.to("#{s["id"]}-w{j}", {{ color: "#F4EFE6", duration: 0.12, ease: "none" }}, {p["fin"]:.3f});\n'
subs = f"""<template>
  <style>
{FUENTES}
    #root {{ position: absolute; inset: 0; }}
    .grupo {{ position: absolute; left: 120px; top: 1080px; width: 768px; height: 168px; display: flex; align-items: flex-end; justify-content: center; text-align: center; }}
    .caja {{ max-width: 768px; }}
    .txt {{ font: 800 54px/1.24 "Reel Texto", sans-serif; letter-spacing: -0.01em; color: #F4EFE6; background: rgba(5,6,7,.55); padding: 6px 20px 10px; border-radius: 16px; -webkit-box-decoration-break: clone; box-decoration-break: clone; text-shadow: 0 2px 10px rgba(0,0,0,.6); }}
    .pal {{ color: rgba(244,239,230,0.55); }}
  </style>
  <div id="root" data-composition-id="subtitulos" data-width="1080" data-height="1920">
{chr(10).join(grupos)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{js}    window.__timelines["subtitulos"] = tl;
  </script>
</template>
"""
(HF / "compositions" / "subtitulos.html").write_text(subs)

# ---------- Descripciones ambientales ----------
items, js = [], ""
for i, a in enumerate(lt["ambiente"]):
    items.append(
        f'    <div id="amb{i}" class="clip amb" data-start="{a["inicio"]:.3f}" data-duration="{a["duracion"]:.3f}" data-track-index="0">'
        f'<span id="amb{i}-in" class="pill">[ {a["texto"]} ]</span></div>'
    )
    js += f'    tl.fromTo("#amb{i}-in", {{ opacity: 0, y: 8 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }}, {a["inicio"]:.3f});\n'
    js += f'    tl.to("#amb{i}-in", {{ opacity: 0, duration: 0.3, ease: "power2.in" }}, {a["inicio"] + a["duracion"] - 0.32:.3f});\n'
amb = f"""<template>
  <style>
{FUENTES}
    #root {{ position: absolute; inset: 0; }}
    .amb {{ position: absolute; left: 120px; top: 1000px; width: 768px; height: 60px; text-align: center; }}
    .pill {{ display: inline-block; font: 400 italic 42px/1 "Reel Cita", serif; letter-spacing: .02em; color: rgba(244,239,230,.82); text-shadow: 0 2px 12px rgba(0,0,0,.85); }}
  </style>
  <div id="root" data-composition-id="ambiente" data-width="1080" data-height="1920">
{chr(10).join(items)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{js}    window.__timelines["ambiente"] = tl;
  </script>
</template>
"""
(HF / "compositions" / "ambiente.html").write_text(amb)

# ---------- index.html ----------
hosts = "\n".join(
    f'      <div id="{e["id"]}" data-composition-id="{e["id"]}" data-composition-src="compositions/{e["id"]}.html" data-start="{e["inicio"]:.3f}" data-duration="{e["duracion"]:.3f}" data-track-index="0" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>'
    for e in lt["escenas"]
)
voces = "\n".join(
    f'      <audio id="voz-{v["id"]}" class="clip" src="assets/{v["src"]}" data-start="{v["inicio"]:.3f}" data-duration="{v["duracion"]:.3f}" data-track-index="4" data-volume="1"></audio>'
    for v in lt["voces"]
)
index = f"""<!doctype html>
<html lang="es" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #050607; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
      #progreso {{ position: absolute; left: 0; top: 0; width: 1080px; height: 6px; background: #FFC94A; transform-origin: 0 50%; z-index: 5; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR:.3f}" data-width="1080" data-height="1920">
{hosts}
      <div id="ambiente" data-composition-id="ambiente" data-composition-src="compositions/ambiente.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:2"></div>
      <div id="subtitulos" data-composition-id="subtitulos" data-composition-src="compositions/subtitulos.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:3"></div>
      <div id="progreso" class="clip" data-start="0" data-duration="{DUR:.3f}" data-track-index="5" data-layout-ignore></div>
      <audio id="musica-ambiente" class="clip" src="assets/audio/ambiente.wav" data-start="0" data-duration="{DUR:.3f}" data-track-index="3" data-volume="1"></audio>
{voces}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      tl.fromTo("#progreso", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {DUR:.3f}, ease: "none" }}, 0);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
(HF / "index.html").write_text(index)
print("Proyecto HyperFrames generado en", HF)
