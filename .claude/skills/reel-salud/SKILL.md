---
name: reel-salud
description: Armar un reel vertical de salud, mente o curiosidades para @sebranda en este repo de Remotion (1080×1920, 90 s o 3 min), igual que los anteriores — estilo, música original, render, verificación, README, commit y envío. Usar cada vez que el usuario pida un reel nuevo sobre un tema ("X de 90 segundos", "un reel sobre…"), un gancho o cierre, o cambiar el estilo de uno existente. Antes de empezar, revisar el catálogo para no repetir temas.
---

# Reel de salud para @sebranda

Reels verticales para Instagram/TikTok hechos con Remotion en este repo. El usuario escribe en español rioplatense (voseo) y es de Argentina. Respondé siempre en ese registro.

## 0. Antes de empezar: ¿ya existe?

Revisá `catalogo.md` (en esta misma carpeta). Si el tema ya se hizo:
- avisá cuál es, su estilo y su duración, y proponé un **ángulo nuevo** (otro enfoque, una parte 2, otro estilo o la otra duración);
- no lo rehagas igual sin preguntar.

Si el usuario no dice la duración, hacelo de **90 s** y aclaralo.

## 1. Reglas fijas de contenido

- **Duración exacta**: 90 s o 180 s. Las páginas (`seg`) tienen que sumar justo eso. Verificá con
  `grep -oE 'seg: [0-9]+' src/<tema>/<Comp>.tsx | awk '{s+=$2} END{print s}'`.
- **Firma @sebranda** al pie: la ponen sola los marcos (`Reel…`). No la agregues a mano.
- **Etiqueta arriba** (categoría): `SALUD` (enfermedades, síntomas, cuerpo), `SALUD MENTAL` (trastornos: TOC, TEPT, depresión), `MENTE` (psicología y curiosidades del cerebro que no son enfermedad). Ver qué estilos la soportan en la tabla. Siempre ponerla en los estilos que la soportan.
- **Aviso** al final: "Esto no reemplaza la consulta con tu médico." (en salud mental: "…con un profesional de salud mental"; en curiosidades sin tema médico puede omitirse).
- **Argentina**: emergencias 107 / 911, voseo, ejemplos locales (mate, ojotas, sal yodada, alfajor). Para crisis emocional: 135 (CABA y GBA) o (011) 5275-1135, y recomendá verificar vigencia.
- **Cierre** con "Guardalo / Compartilo" y, si encaja, una pregunta para comentarios.
- **Datos**: cifras redondeadas y con prudencia ("alrededor de", "se estima"). Si algo es hipótesis, decirlo. Señales de alarma cuando corresponda. Temas sensibles (trauma, suicidio, abuso): aviso amable de que se puede pausar y líneas de ayuda.
- **No** usar imágenes, logos, música ni videos de terceros (ej.: el video real del gorila). Todo dibujado en SVG/CSS y música propia.

## 2. Gancho y cierre

El usuario valora mucho un **buen gancho**. Usá en los primeros 5–7 s algo que frene el scroll:
- una **situación cotidiana** reconocible ("Se cae un vaso en la cocina…", "Abrís la heladera… y no te acordás qué ibas a buscar");
- una **pregunta directa** o un **desafío** ("Subí el volumen 🔊… ¿lo escuchás?");
- un **dato que sorprende** o un **mito** con sello.

Cierre: pregunta para comentarios ("¿El tuyo es pitido, zumbido o chicharra?"), mensaje de esperanza o "mandáselo a…". Si el usuario pide "un buen gancho/cierre", proponé 4–5 opciones con una recomendación y aplicá la que elija (re-render). Al final de cada reel, sugerí un **texto de portada** para la grilla.

## 3. Elegir estilo

Los marcos viven en `src/salud/`. Elegí según el tema y **variá** respecto de los últimos reels (ver catálogo). Decí en una línea por qué elegiste ese estilo.

| Estilo | Archivo / marco | Ideal para | Categoría arriba |
|---|---|---|---|
| Neón | `pop.tsx` → `ReelPop` | análisis, ciencia, curiosidades, serie tiroides | `categoria="Salud"` (+ `colorCategoria`) |
| Calma | `calma.tsx` → `ReelCalma` | ansiedad, dolor crónico, temas delicados | — |
| Noche | `noche.tsx` → `ReelNoche` | sueño, temas nocturnos | — |
| Cuaderno | `cuaderno.tsx` → `ReelCuaderno` | explicar paso a paso, "clase" | — |
| Cómic | `comic.tsx` → `ReelComic` (cada página lleva `color`) | huesos/articulaciones, temas virales, "VS" | — |
| Pizarrón | `pizarron.tsx` → `ReelPizarron` | procesos y mecanismos (eje intestino–cerebro) | — |
| Pixel retro | `pixel.tsx` → `ReelPixel` | público joven, "jefe final" (bacterias, virus) | — |
| Minimalista | `minimal.tsx` → `ReelMinimal` (`etiqueta`, `acento`) | desarmar mitos, salud mental | `categoria="Salud"` |
| Revista | `revista.tsx` → `ReelRevista` (`titulo`) | psicología, profesionales, temas de mujeres | `categoria="Mente"` |
| Acuarela | `acuarela.tsx` → `ReelAcuarela` (`color`) | temas íntimos o sensibles | `categoria="Salud mental"` |
| 3D | `three` + `@remotion/three` (render con `--gl=swangle`) o HyperFrames (`hyperframes/`) | órganos que giran | — |

Antes de usar un estilo, leé su archivo para ver los componentes exportados (ej. neón: `Golpe`, `Grande`, `Chico`, `Marcador`, `Vidrio`, `Fila`, `Boton`, `Emoji`, `Pagina`, `useSacudida`).
Reutilizables extra: `Sintoma` y `Hormona` (`src/hipertiroidismo/Hipertiroidismo.tsx`), `Mariposa` (tiroides), `Articulacion` (`src/artrosis/ArtrosisArtritis.tsx`), `Personaje` (`src/salud/personajes.tsx`, 10 tipos y 6 expresiones).
Si el usuario pide un estilo nuevo, crealo como marco reutilizable en `src/salud/<estilo>.tsx` (mismo patrón: `Pagina` con zona útil top 200 / bottom 500, transición entre páginas, barra de progreso, firma, `Html5Audio`) y agregalo a esta tabla.

## 4. Escribir el reel

Archivo `src/<tema>/<Componente>.tsx`:

```tsx
// Reel de 90 s: <tema>. Estilo <estilo>.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { /* componentes del estilo */ } from "../salud/<estilo>";

const FPS = 30;
// … dibujos SVG animados con useCurrentFrame + interpolate (sin Math.random) …
const Gancho: React.FC = () => (/* … */);
// … una escena por página …
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  // …
];
export const DURACION_<TEMA> = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;
export const <Componente>: React.FC = () => (
  <Reel<Estilo> paginas={PAGINAS} fps={FPS} categoria="Salud"
    // Música original: scripts/musica_reel.py --paginas 6,… --bpm … --transponer … --estilo …
    musica={staticFile("audio/<tema>-musica.mp3")} />
);
```

Pautas: 8–13 páginas; al menos **2 animaciones propias** (dibujos SVG que explican el mecanismo); tiempos `desde` en frames relativos a la página y que terminen antes del final de la página; textos grandes (mín. ~30 px; títulos 70–100 px); todo dentro de la zona útil.

## 5. Registrar, música y comprobar

```bash
# Registrar en Root y package.json
python3 - <<'EOF'
p='src/Root.tsx'; s=open(p).read()
s=s.replace('import React from "react";','import React from "react";\nimport { DURACION_X, X } from "./tema/X";',1)
s=s.replace('''  </>
);''','''    {/* Reel de 90 segundos: tema, estilo … */}
    <Composition id="X" component={X} durationInFrames={DURACION_X} fps={30} width={1080} height={1920} />
  </>
);''')
open(p,'w').write(s)
import json; p='package.json'; d=json.load(open(p))
d['scripts']['tema']='remotion render X out/tema.mp4 --crf=24'
json.dump(d,open(p,'w'),indent=2,ensure_ascii=False); open(p,'a').write('\n')
EOF

# Música original (mismas duraciones de página). Estilos: suave | energico; --menor para tono melancólico.
python3 scripts/musica_reel.py --paginas 6,10,… --bpm 96 --transponer 3 --estilo suave --salida /tmp/m.wav
ffmpeg -y -i /tmp/m.wav -af loudnorm=I=-18:TP=-2:LRA=11 -ar 44100 -codec:a libmp3lame -b:a 160k public/audio/tema-musica.mp3
#   enérgico: loudnorm=I=-14:TP=-1.5:LRA=11 · pixel: scripts/chiptune.py --paginas … --bpm 132 --tono 2

npx tsc   # sin errores
```

Si `node_modules` no está: `npm install --no-audit --no-fund`.

## 6. Revisar antes de renderizar (obligatorio)

Navegador: `B="--browser-executable=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)"` (la descarga de Chrome de Remotion falla en este entorno).

1. Capturas cerca del final de cada página (inicio + seg·30 − 20) con `npx remotion still X <scratchpad>/fN.png --frame=N $B --log=error`, y armá hojas de contacto con PIL (5 por hoja, 360×640).
2. Miralas y corregí: textos superpuestos, cosas que se cortan o pisan el título/la firma, emojis que no se entienden, letra chica, dibujos poco claros.
3. Re-capturá solo lo corregido (`--scale=0.4`).

## 7. Render, verificación y entrega

```bash
npx remotion render X out/tema.mp4 --crf=24 $B --log=error
ffprobe -v error -show_entries stream=codec_type,duration -of compact out/tema.mp4   # video y audio = 90 o 180 s
```

Luego:
1. Agregá una sección al `README.md` (qué contiene y `npm run tema`).
2. Agregá una fila a `catalogo.md` (esta carpeta).
3. `git add -A && git commit` con las líneas de atribución indicadas por el sistema, y `git push -u origin <rama>`.
4. Enviá el MP4 con `SendUserFile` (ruta absoluta, `status: normal`).
5. Resumen en castellano: estilo y por qué, recorrido página por página con tiempos, aclaraciones de contenido, peso del archivo, `npm run tema`, y una sugerencia de texto de portada.

## Problemas conocidos

- No desactivar TLS ni usar CDNs: las fuentes son locales (`src/fuente.ts`: Inter, Bangers, Caveat) y en HyperFrames las librerías van en `assets/lib/`.
- Un componente que no acepta `style` rompe `tsc`: envolvelo en un `<div>`.
- Emojis chicos (≤ 40 px) se ven como manchas: agrandalos o sacalos.
- Para cambiar un reel ya hecho (gancho, estilo, categoría), editá el mismo archivo, regenerá la música si cambian los `seg`, re-renderizá a la misma salida y actualizá README y catálogo.
