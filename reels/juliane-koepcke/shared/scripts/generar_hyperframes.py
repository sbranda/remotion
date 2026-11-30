"""Escribe el proyecto HyperFrames (hyperframes/) a partir de shared/linea-de-tiempo.json.

Formato "Historia única" (el mismo del reel de Punta Tombo): letra Fredoka, barra de
capítulos arriba con "HISTORIA ÚNICA", tarjetas informativas con borde de color,
subtítulos abajo y "@sebranda" en la esquina inferior derecha.

Genera HTML estático: cada escena se puede editar a mano o en el editor de
HyperFrames. Volver a correr el script sobrescribe esos cambios.

Uso: python3 shared/scripts/generar_hyperframes.py
"""
import json
import shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SHARED = RAIZ / "shared"
HF = RAIZ / "hyperframes"
lt = json.loads((SHARED / "linea-de-tiempo.json").read_text())
fmt = json.loads((SHARED / "formato.json").read_text())
DUR = lt["duracion"]
M = lt["marcas"]
ESC = {e["id"]: e for e in lt["escenas"]}
COL = fmt["colores"]
ACENTO = fmt["acento"]

# ---------- Copiar recursos ----------
for sub in ["imagenes", "voz", "audio", "fuentes"]:
    destino = HF / "assets" / sub
    if destino.exists():
        shutil.rmtree(destino)
    shutil.copytree(SHARED / sub, destino)
comp = HF / "compositions"
if comp.exists():
    shutil.rmtree(comp)
comp.mkdir(parents=True)

FUENTES = """
@font-face { font-family: "Reel Fredoka"; src: url("assets/fuentes/fredoka-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "Reel Fredoka"; src: url("assets/fuentes/fredoka-latin-600-normal.woff2") format("woff2"); font-weight: 600; }
@font-face { font-family: "Reel Fredoka"; src: url("assets/fuentes/fredoka-latin-700-normal.woff2") format("woff2"); font-weight: 700; }
"""

COMUN = f"""
#root {{ position: absolute; inset: 0; overflow: hidden; background: #000; color: #fff; font-family: "Reel Fredoka", sans-serif; }}
.foto {{ position: absolute; left: -60px; top: -100px; width: 1200px; height: 2120px; }}
.foto img {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
.velo-sup {{ position: absolute; left: 0; top: 0; width: 1080px; height: 864px; background: linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 100%); }}
.velo-inf {{ position: absolute; left: 0; bottom: 0; width: 1080px; height: 1000px; background: linear-gradient(0deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.45) 50%, rgba(0,0,0,0) 100%); }}
.negro {{ position: absolute; inset: 0; background: #000; }}
.tarjeta {{ position: absolute; left: 60px; top: 230px; width: 960px; background: rgba(14,20,30,.72); border-radius: 30px; border-left: 12px solid var(--c); padding: 30px 38px; box-shadow: 0 16px 40px rgba(0,0,0,.35); color: #fff; }}
.tag {{ display: inline-block; background: var(--c); font-size: 28px; font-weight: 700; letter-spacing: 2px; padding: 6px 16px; border-radius: 10px; line-height: 1.2; }}
.titulo {{ font-size: 54px; font-weight: 700; margin: 16px 0 8px; line-height: 1.1; }}
.cuerpo {{ font-size: 40px; font-weight: 500; line-height: 1.3; opacity: .95; }}
.cifra {{ font-size: 110px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }}
"""


def escena(eid, cuerpo, js):
    d = ESC[eid]["duracion"]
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


def foto(eid, opacidad=1):
    return f"""    <div id="{eid}-foto" class="foto" style="opacity:{opacidad}"><img id="{eid}-img" src="assets/{ESC[eid]['imagen']}" alt="" /></div>
    <div class="velo-sup"></div>
    <div class="velo-inf"></div>"""


def tarjeta(id_, color, tag, titulo, cuerpo="", estilo="", tag_id=None, titulo_id=None):
    tid = f' id="{tag_id}"' if tag_id else ""
    tit = f' id="{titulo_id}"' if titulo_id else ""
    cuerpo_html = f'<div class="cuerpo">{cuerpo}</div>' if cuerpo else ""
    return f"""    <div id="{id_}" class="tarjeta" style="--c:{color}; {estilo}">
      <span{tid} class="tag">{tag}</span>
      <div{tit} class="titulo">{titulo}</div>
      {cuerpo_html}
    </div>"""


def entra_sale(sel, desde, hasta=None):
    """Como el InfoCard de Punta Tombo: entra desde arriba con rebote, sale con un fundido."""
    js = f'    tl.fromTo("{sel}", {{ opacity: 0, y: -40 }}, {{ opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.4)" }}, {desde:.3f});\n'
    if hasta is not None:
        js += f'    tl.to("{sel}", {{ opacity: 0, duration: 0.4, ease: "power1.in" }}, {hasta:.3f});\n'
    return js


def kb(eid, s0, s1, x0=0, x1=0, y0=0, y1=0, ease="sine.inOut"):
    return f'    tl.fromTo("#{eid}-foto", {{ scale: {s0}, x: {x0}, y: {y0} }}, {{ scale: {s1}, x: {x1}, y: {y1}, duration: D, ease: "{ease}" }}, 0);\n'


def fundido(eid, entrada=0.5, salida=0.5):
    js = f'    tl.fromTo("#{eid}-negro", {{ opacity: 1 }}, {{ opacity: 0, duration: {entrada}, ease: "power1.out" }}, 0);\n'
    if salida:
        js += f'    tl.to("#{eid}-negro", {{ opacity: 1, duration: {salida}, ease: "power1.in" }}, D - {salida} - 0.02);\n'
    return js


def loc(t, eid):
    return round(t - ESC[eid]["inicio"], 3)


# ---------- 1. La caída ----------
e = "caida"
cuerpo = foto(e) + f"""
    <div id="caida-intro" style="position:absolute; left:70px; top:560px; width:940px; text-align:center;">
      <div style="font-size:34px; font-weight:700; letter-spacing:6px; color:{ACENTO};">PERÚ · 24 DE DICIEMBRE DE 1971</div>
      <div id="caida-intro-t" style="font-size:112px; font-weight:700; line-height:1.02; margin-top:24px; text-shadow:0 6px 30px rgba(0,0,0,.6);">La chica que cayó del cielo</div>
    </div>
{tarjeta("caida-alt", COL[e], "ALTITUD", '<span id="caida-num" class="cifra">3.000</span> <span style="font-size:60px; color:' + ACENTO + ';">m</span>', "Vuelo LANSA 508, de Lima a Pucallpa. 92 personas a bordo.")}
    <div id="caida-negro" class="negro" style="opacity:0"></div>"""
t_alt = 3.3
js = kb(e, 1.18, 1.04, 0, 0, -60, 40, "power1.out")
js += '    tl.fromTo("#caida-img", { rotation: -1.2 }, { rotation: 1.0, duration: D, ease: "sine.inOut" }, 0);\n'
js += '    tl.fromTo("#caida-intro", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);\n'
js += '    tl.fromTo("#caida-intro-t", { scale: 0.6 }, { scale: 1, duration: 0.7, ease: "back.out(1.6)" }, 0.1);\n'
js += f'    tl.to("#caida-intro", {{ opacity: 0, y: 40, duration: 0.35, ease: "power1.in" }}, {t_alt - 0.35});\n'
js += entra_sale("#caida-alt", t_alt)
js += f"""    const alt = {{ v: 3000 }};
    const fmt = (n) => Math.round(n).toLocaleString("es-AR");
    tl.fromTo(alt, {{ v: 3000 }}, {{ v: 0, duration: D - {t_alt} - 0.6, ease: "power2.in", onUpdate: () => {{
      document.querySelector("#caida-num").textContent = fmt(Math.max(0, Math.round(alt.v / 10) * 10));
    }} }}, {t_alt});
    tl.to("#caida-num", {{ color: "#e63946", duration: 0.3 }}, D - 1.6);
"""
js += '    tl.to("#caida-negro", { opacity: 1, duration: 0.3, ease: "power2.in" }, D - 0.32);\n'
(comp / "caida.html").write_text(escena(e, cuerpo, js))

# ---------- 2. El rayo ----------
e = "rayo"
t_rayo = loc(M["rayo"], e)
t_partio = loc(M["partio"], e)
ruta = f"""<div style="position:relative; height:46px; margin-top:22px;">
        <div style="position:absolute; left:0; top:20px; width:884px; height:6px; border-radius:3px; background:rgba(255,255,255,.3);"></div>
        <div id="rayo-trazo" style="position:absolute; left:0; top:20px; width:884px; height:6px; border-radius:3px; background:{ACENTO}; transform-origin:0 50%;"></div>
        <div id="rayo-punto" style="position:absolute; left:-12px; top:11px; width:24px; height:24px; border-radius:50%; background:{ACENTO}; box-shadow:0 0 18px {ACENTO};"></div>
      </div>"""
cuerpo = foto(e) + f"""
{tarjeta("rayo-ruta", COL["rayo-ruta"], "LA RUTA", "Lima → Pucallpa", "Juliane viajaba con su madre para pasar la Navidad con su padre." + ruta)}
{tarjeta("rayo-alerta", "#e63946", "ALERTA", "Contacto perdido", "El avión se partió en el aire.")}
    <div id="rayo-flash" style="position:absolute; inset:0; background:#E9F1FF; opacity:0;"></div>
    <div id="rayo-negro" class="negro"></div>"""
js = kb(e, 1.05, 1.22, 30, -40, 40, -30)
js += '    tl.fromTo("#rayo-negro", { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.out" }, 0);\n'
js += entra_sale("#rayo-ruta", 0.4, t_partio - 0.45)
js += f'    tl.fromTo("#rayo-trazo", {{ scaleX: 0 }}, {{ scaleX: 0.62, duration: {t_rayo - 0.8:.3f}, ease: "none" }}, 0.6);\n'
js += f'    tl.fromTo("#rayo-punto", {{ x: 0 }}, {{ x: {884 * 0.62:.0f}, duration: {t_rayo - 0.8:.3f}, ease: "none" }}, 0.6);\n'
js += f'    tl.to(["#rayo-trazo", "#rayo-punto"], {{ backgroundColor: "#e63946", duration: 0.1 }}, {t_rayo:.3f});\n'
js += entra_sale("#rayo-alerta", t_partio)
js += f"""    [[{t_rayo - 0.12:.3f}, 0.85], [{t_rayo + 0.14:.3f}, 0.55], [{t_partio - 0.05:.3f}, 0.7]].forEach(([t, o]) => {{
      tl.fromTo("#rayo-flash", {{ opacity: 0 }}, {{ opacity: o, duration: 0.04, ease: "none" }}, t);
      tl.to("#rayo-flash", {{ opacity: 0, duration: 0.22, ease: "power2.out" }}, t + 0.05);
    }});
    tl.fromTo("#rayo-img", {{ x: 0, y: 0 }}, {{ keyframes: [{{ x: 14, y: -8 }}, {{ x: -12, y: 10 }}, {{ x: 9, y: -6 }}, {{ x: -6, y: 4 }}, {{ x: 0, y: 0 }}], duration: 0.6, ease: "none" }}, {t_rayo:.3f});
    tl.fromTo("#rayo-img", {{ x: 0, y: 0 }}, {{ keyframes: [{{ x: -16, y: 12 }}, {{ x: 14, y: -10 }}, {{ x: -10, y: 8 }}, {{ x: 6, y: -4 }}, {{ x: 0, y: 0 }}], duration: 0.7, ease: "none", immediateRender: false }}, {t_partio:.3f});
    tl.to("#rayo-negro", {{ opacity: 1, duration: 0.08, ease: "none" }}, D - 0.1);
"""
(comp / "rayo.html").write_text(escena(e, cuerpo, js))

# ---------- 3. Los asientos ----------
e = "asientos"
heridas = [("clavicula", "Clavícula rota"), ("corte", "Corte profundo en el brazo"), ("sola", "Conmoción cerebral")]
lista = "".join(
    f'<div id="asientos-h{i}" style="display:flex; align-items:center; gap:18px; margin-top:10px;"><span style="width:18px; height:18px; border-radius:50%; background:#e63946;"></span>{txt}</div>'
    for i, (_, txt) in enumerate(heridas)
)
cuerpo = foto(e) + f"""
{tarjeta("asientos-t", COL[e], "DÍA 1 · 25 DE DICIEMBRE", "Despertó sola en la selva", lista)}
    <div id="asientos-negro" class="negro"></div>"""
js = kb(e, 1.0, 1.16, 0, 0, 60, -20, "power1.inOut")
js += '    tl.fromTo("#asientos-negro", { opacity: 1 }, { opacity: 0, duration: 1.8, ease: "power1.inOut" }, 0.6);\n'
js += entra_sale("#asientos-t", 1.4)
for i, (k, _) in enumerate(heridas):
    js += f'    tl.fromTo("#asientos-h{i}", {{ opacity: 0, x: -24 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }}, {loc(M[k], e) - 0.1:.3f});\n'
js += '    tl.to("#asientos-negro", { opacity: 1, duration: 0.35, ease: "power2.in" }, D - 0.37);\n'
(comp / "asientos.html").write_text(escena(e, cuerpo, js))

# ---------- 4. El arroyo ----------
e = "arroyo"
t_regla = loc(M["regla"], e)
t_camino = loc(M["camino"], e)
cuerpo = foto(e) + f"""
{tarjeta("arroyo-regla", COL[e], "LA REGLA", "«Si te perdés en la selva, seguí el agua.»", "Se lo habían enseñado sus padres, biólogos: el agua lleva hasta la gente.")}
{tarjeta("arroyo-dias", COL[e], 'DÍA <span id="arroyo-num">1</span>', "Sola, herida y sin comida", "Caminó y nadó por el arroyo, siempre a favor de la corriente.")}
    <div id="arroyo-negro" class="negro"></div>"""
js = kb(e, 1.2, 1.04, 0, 0, -40, 50)
js += fundido(e)
js += entra_sale("#arroyo-regla", 0.5, t_camino - 0.45)
js += entra_sale("#arroyo-dias", t_camino)
js += f"""    const dia = {{ v: 1 }};
    tl.fromTo(dia, {{ v: 1 }}, {{ v: 9, duration: D - {t_camino:.3f} - 0.6, ease: "power1.in", onUpdate: () => {{
      document.querySelector("#arroyo-num").textContent = Math.floor(dia.v);
    }} }}, {t_camino:.3f});
"""
(comp / "arroyo.html").write_text(escena(e, cuerpo, js))

# ---------- 5. Los madereros ----------
e = "madereros"
pasos = [("noveno", "Día 9", "Un refugio de madereros"), ("encontraron", "Día 10", "La encuentran"), ("pueblo", "Día 11", "A salvo, en canoa hasta un pueblo")]
filas = "".join(
    f'<div id="madereros-p{i}" style="display:flex; gap:22px; margin-top:12px;"><span style="font-weight:700; color:{ACENTO if i == 2 else "#fff"}; min-width:150px;">{d}</span><span>{t}</span></div>'
    for i, (_, d, t) in enumerate(pasos)
)
cuerpo = foto(e) + f"""
{tarjeta("madereros-t", COL[e], "EL RESCATE", "La encontraron unos madereros", filas)}
    <div id="madereros-negro" class="negro"></div>"""
js = kb(e, 1.04, 1.18, -20, 30, 20, -20)
js += fundido(e, 0.5, 0.6)
js += entra_sale("#madereros-t", 0.3)
for i, (k, _, _) in enumerate(pasos):
    js += f'    tl.fromTo("#madereros-p{i}", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }}, {loc(M[k], e) - 0.15:.3f});\n'
    if i < 2:
        js += f'    tl.to("#madereros-p{i}", {{ opacity: 0.5, duration: 0.3 }}, {loc(M[pasos[i + 1][0]], e) - 0.15:.3f});\n'
(comp / "madereros.html").write_text(escena(e, cuerpo, js))

# ---------- 6. Cierre ----------
e = "cierre"
t92 = loc(M["noventaydos"], e)
tuna = loc(M["una"], e)
tbio = loc(M["biologa"], e)
puntos = "".join(
    f'<span id="cierre-d{i}" style="position:absolute; left:{(i % 10) * 54}px; top:{(i // 10) * 54}px; width:32px; height:32px; border-radius:50%; background:{ACENTO if i == 46 else "#fff"};"></span>'
    for i in range(92)
)
lineas = fmt["cierre"]["lineas"]
filas = "".join(
    f'<div id="cierre-l{i}" style="font-size:46px; font-weight:500; line-height:1.3; margin:16px 0; padding-left:26px; border-left:10px solid {c};">{t}</div>'
    for i, (t, c) in enumerate(zip(lineas, fmt["cierre"]["colores"]))
)
cuerpo = f"""    <div id="cierre-foto" class="foto" style="opacity:.45;"><img id="cierre-img" src="assets/{ESC[e]['imagen']}" alt="" /></div>
{tarjeta("cierre-t", COL[e], "A BORDO", '<span id="cierre-uno" style="color:' + ACENTO + ';">1 de </span>92 personas', "")}
    <div id="cierre-puntos" style="position:absolute; left:271px; top:470px; width:518px; height:518px;">{puntos}</div>
    <div id="cierre-final" style="position:absolute; left:80px; top:300px; width:920px;">
      <div style="font-size:80px; font-weight:700; line-height:1.05; margin-bottom:40px;">{fmt["cierre"]["titulo"]}</div>
      {filas}
    </div>
    <div id="cierre-fuentes" style="position:absolute; left:80px; bottom:130px; width:700px; font-size:28px; line-height:1.4; opacity:0;">{fmt["cierre"]["fuentes"]}</div>
    <div id="cierre-negro" class="negro"></div>"""
js = kb(e, 1.12, 1.0)
js += '    tl.fromTo("#cierre-negro", { opacity: 1 }, { opacity: 0, duration: 0.7, ease: "power2.out" }, 0);\n'
js += entra_sale("#cierre-t", t92 - 0.2, tbio - 0.6)
js += f'    tl.fromTo("#cierre-uno", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {tuna:.3f});\n'
js += f'    tl.fromTo("#cierre-puntos span", {{ opacity: 0, scale: 0.2 }}, {{ opacity: 0.9, scale: 1, duration: 0.25, ease: "back.out(2)", stagger: {{ each: 0.012, from: "random" }} }}, {t92 - 0.1:.3f});\n'
js += f'    tl.to("#cierre-puntos span:not(#cierre-d46)", {{ opacity: 0.12, duration: 0.5, ease: "power2.inOut", stagger: {{ each: 0.004, from: "random" }} }}, {tuna - 0.05:.3f});\n'
js += f'    tl.fromTo("#cierre-d46", {{ boxShadow: "0 0 0px {ACENTO}" }}, {{ scale: 1.5, boxShadow: "0 0 40px {ACENTO}", duration: 0.5, ease: "back.out(3)" }}, {tuna:.3f});\n'
js += f'    tl.to("#cierre-puntos", {{ opacity: 0, duration: 0.4, ease: "power1.in" }}, {tbio - 0.6:.3f});\n'
js += f'    tl.to("#cierre-foto", {{ opacity: 0.3, duration: 0.6 }}, {tbio - 0.6:.3f});\n'
js += f'    tl.fromTo("#cierre-final > div:first-child", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.4)" }}, {tbio - 0.2:.3f});\n'
for i in range(len(lineas)):
    js += f'    tl.fromTo("#cierre-l{i}", {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.5, ease: "back.out(1.4)" }}, {tbio + 0.4 + i * 0.6:.3f});\n'
js += f'    tl.to("#cierre-fuentes", {{ opacity: 0.85, duration: 0.6 }}, {tbio + 2.2:.3f});\n'
js += '    tl.to("#cierre-negro", { opacity: 1, duration: 0.8, ease: "power1.in" }, D - 0.85);\n'
(comp / "cierre.html").write_text(escena(e, cuerpo, js))

# ---------- Marco: HISTORIA ÚNICA arriba, capítulos y @sebranda ----------
segs = "".join(
    f'<div style="flex:1; height:8px; border-radius:4px; background:rgba(255,255,255,.35); overflow:hidden;"><div id="marco-s{i}" style="width:100%; height:8px; background:{ACENTO}; transform-origin:0 50%; transform:scaleX(0);"></div></div>'
    for i in range(len(lt["escenas"]))
)
caps = "\n".join(
    f'      <div id="marco-c{i}" class="clip cap" data-start="{e["inicio"]:.3f}" data-duration="{e["duracion"]:.3f}" data-track-index="0"><span id="marco-c{i}-in">{fmt["capitulos"][e["id"]]}</span></div>'
    for i, e in enumerate(lt["escenas"])
)
js = ""
for i, e in enumerate(lt["escenas"]):
    js += f'    tl.fromTo("#marco-s{i}", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {e["duracion"]:.3f}, ease: "none" }}, {e["inicio"]:.3f});\n'
    js += f'    tl.fromTo("#marco-c{i}-in", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, {e["inicio"] + 0.15:.3f});\n'
marco = f"""<template>
  <style>
{FUENTES}
    #root {{ position: absolute; inset: 0; font-family: "Reel Fredoka", sans-serif; }}
    .cap {{ position: absolute; left: 60px; top: 150px; width: 960px; color: #fff; font-size: 32px; font-weight: 600; text-shadow: 0 2px 8px rgba(0,0,0,.6); }}
  </style>
  <div id="root" data-composition-id="marco" data-width="1080" data-height="1920">
    <div id="marco-titulo" style="position:absolute; left:60px; top:52px; width:960px; font-size:34px; font-weight:700; letter-spacing:6px; color:{ACENTO}; text-shadow:0 2px 8px rgba(0,0,0,.6);">{fmt["cabecera"]}</div>
    <div id="marco-barra" style="position:absolute; left:60px; top:112px; width:960px; display:flex; gap:10px;">{segs}</div>
{caps}
    <div id="marco-firma" style="position:absolute; right:48px; bottom:60px; font-size:40px; font-weight:600; color:rgba(255,255,255,.7); text-shadow:0 2px 6px rgba(0,0,0,.6); letter-spacing:1px;" data-layout-allow-caption-zone>{fmt["firma"]}</div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{js}    window.__timelines["marco"] = tl;
  </script>
</template>
"""
(comp / "marco.html").write_text(marco)

# ---------- Subtítulos ----------
grupos, js = [], ""
for s in lt["subtitulos"]:
    palabras = " ".join(f'<span id="{s["id"]}-w{j}" class="pal">{p["texto"]}</span>' for j, p in enumerate(s["palabras"]))
    grupos.append(
        f'    <div id="{s["id"]}" class="clip grupo" data-start="{s["inicio"] - 0.05:.3f}" data-duration="{s["fin"] - s["inicio"] + 0.05:.3f}" data-track-index="0">'
        f'<div id="{s["id"]}-in" class="caja"><span class="txt">{palabras}</span></div></div>'
    )
    js += f'    tl.fromTo("#{s["id"]}-in", {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }}, {s["inicio"] - 0.05:.3f});\n'
    for j, p in enumerate(s["palabras"]):
        js += f'    tl.fromTo("#{s["id"]}-w{j}", {{ color: "rgba(255,255,255,0.6)" }}, {{ color: "{ACENTO}", duration: 0.06, ease: "none" }}, {p["inicio"]:.3f});\n'
        js += f'    tl.to("#{s["id"]}-w{j}", {{ color: "#ffffff", duration: 0.12, ease: "none" }}, {p["fin"]:.3f});\n'
subs = f"""<template>
  <style>
{FUENTES}
    #root {{ position: absolute; inset: 0; }}
    .grupo {{ position: absolute; left: 120px; top: 1080px; width: 768px; height: 168px; display: flex; align-items: flex-end; justify-content: center; text-align: center; }}
    .caja {{ max-width: 768px; }}
    .txt {{ font: 600 56px/1.25 "Reel Fredoka", sans-serif; color: #fff; background: rgba(14,20,30,.6); padding: 6px 22px 10px; border-radius: 18px; -webkit-box-decoration-break: clone; box-decoration-break: clone; text-shadow: 0 2px 8px rgba(0,0,0,.5); }}
    .pal {{ color: rgba(255,255,255,0.6); }}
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
(comp / "subtitulos.html").write_text(subs)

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
    .amb {{ position: absolute; left: 120px; top: 1004px; width: 768px; height: 56px; text-align: center; }}
    .pill {{ display: inline-block; font: 500 36px/1 "Reel Fredoka", sans-serif; letter-spacing: 1px; color: rgba(255,255,255,.85); text-shadow: 0 2px 10px rgba(0,0,0,.9); }}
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
(comp / "ambiente.html").write_text(amb)

# ---------- index.html ----------
hosts = "\n".join(
    f'      <div id="{e["id"]}" data-composition-id="{e["id"]}" data-composition-src="compositions/{e["id"]}.html" data-start="{e["inicio"]:.3f}" data-duration="{e["duracion"]:.3f}" data-track-index="0" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>'
    for e in lt["escenas"]
)
voces = "\n".join(
    f'      <audio id="voz-{v["id"]}" class="clip" src="assets/{v["src"]}" data-start="{v["inicio"]:.3f}" data-duration="{v["duracion"]:.3f}" data-track-index="5" data-volume="1"></audio>'
    for v in lt["voces"]
)
overlay = lambda cid, idx, z, kind="graphics": f'      <div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="{idx}" data-track-kind="{kind}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
index = f"""<!doctype html>
<html lang="es" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR:.3f}" data-width="1080" data-height="1920">
{hosts}
{overlay("ambiente", 1, 2)}
{overlay("subtitulos", 2, 3, "captions")}
{overlay("marco", 3, 4)}
      <audio id="musica-ambiente" class="clip" src="assets/audio/ambiente.wav" data-start="0" data-duration="{DUR:.3f}" data-track-index="4" data-volume="1"></audio>
{voces}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
(HF / "index.html").write_text(index)
print("Proyecto HyperFrames generado en", HF)
