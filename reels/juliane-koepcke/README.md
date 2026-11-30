# Reel: Juliane Koepcke (HyperFrames vs. Remotion)

El mismo reel vertical (1080×1920, 30 fps, 57,7 s) hecho con dos herramientas, para compararlas.
Guion, historia y descripción para Instagram: [historia-y-descripcion.md](historia-y-descripcion.md).

## Estructura

- Formato "Historia única" (igual al reel de Punta Tombo): letra Fredoka, "HISTORIA ÚNICA" y barra de capítulos arriba, tarjetas con borde de color y "@sebranda" abajo a la derecha. Textos, colores y firma en `shared/formato.json`.
- `shared/`: todo lo que comparten las dos versiones.
  - `imagenes/`: las 5 imágenes generadas con IA.
  - `voz/`: la narración, una frase por archivo (Kokoro, voz `ef_dora`, generada con `npx hyperframes tts`).
  - `audio/ambiente.wav`: música y sonido ambiente sintetizados (viento, lluvia, truenos, selva, agua, remos).
  - `linea-de-tiempo.json`: escenas, subtítulos palabra por palabra, momentos clave y descripciones ambientales.
  - `scripts/`: generan la línea de tiempo, el audio ambiente y el proyecto HyperFrames.
- `hyperframes/`: versión HyperFrames (HTML + GSAP).
- `remotion/`: versión Remotion (React).

## Cómo correrlo

```bash
# HyperFrames
cd hyperframes && npm run dev       # editor en el navegador
npm run render                      # → renders/juliane-koepcke-hyperframes.mp4

# Remotion
cd remotion && npm install
npm run dev                         # Remotion Studio
npm run render                      # → out/juliane-koepcke-remotion.mp4
```

Para cambiar el guion: editá las frases en `shared/voz/` (o regeneralas con `npx hyperframes tts`), y después:

```bash
python3 shared/scripts/construir_linea_de_tiempo.py
python3 shared/scripts/generar_ambiente.py
python3 shared/scripts/generar_hyperframes.py   # reescribe hyperframes/
cd remotion && npm run preparar                 # copia shared/ a public/ y src/
```
