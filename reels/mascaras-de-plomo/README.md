# Reel: Las máscaras de plomo (Remotion)

Reel vertical (1080×1920, 30 fps, 70,6 s) en formato "Historia única": 12 escenas, 6 capítulos.
Historia y fuentes: [historia-y-guion.md](historia-y-guion.md) · Escenas: [escenas.md](escenas.md) · Textos para publicar: [descripcion.md](descripcion.md).

## Estructura

- `shared/imagenes/`: las 8 imágenes generadas con IA.
- `shared/voz/`: la narración (Kokoro, voz `ef_dora`, `npx hyperframes tts -s 1.1`). El texto fonético está en `voz/lineas.txt`.
- `shared/fuentes/`: Fredoka (la de la casa), Anton (títulos), Special Elite (máquina de escribir) y Caveat (la nota a mano). Todas con licencia libre (OFL / Apache).
- `shared/scripts/construir_linea_de_tiempo.py`: escenas, capítulos, subtítulos palabra por palabra y momentos clave.
- `shared/scripts/generar_ambiente.py`: música de suspenso y efectos sintetizados (viento, reloj, golpes, lapicera, zumbido, radio, latidos).
- `remotion/`: el proyecto Remotion.

## Cómo correrlo

```bash
python3 shared/scripts/construir_linea_de_tiempo.py
python3 shared/scripts/generar_ambiente.py
cd remotion && npm install && npm run preparar
npm run dev      # Remotion Studio
npm run render   # → out/mascaras-de-plomo.mp4 (estilo Historia única)
npm run render:misterio   # → out/mascaras-de-plomo-misterio.mp4 (estilo Misterio, como el de Mary Celeste)
```

La versión Misterio arranca con otro gancho y tiene su propia línea de tiempo y su propio ambiente:

```bash
python3 shared/scripts/construir_linea_de_tiempo.py misterio
python3 shared/scripts/generar_ambiente.py misterio
```

En la nube de Claude, agregá `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` al render.
