# Reel: El desembarco galés (Mimosa, 28/07/1865)

Reel vertical (1080×1920, 30 fps, 35 s) en estilo "Misterio" (como el de Mary Celeste), con etiqueta "HISTORIA".
Usa los tres clips de Gemini (`remotion/public/clips/`), que ya traen la voz del presentador; su audio está normalizado a -16 LUFS.

- Gancho (0–3,2 s): zoom desde el Mimosa hacia el plano del presentador, con "153 GALESES / BUSCANDO EL PARAÍSO / Y LLEGARON ACÁ", golpes graves y flash al primer clip.
- Clips con subtítulos palabra por palabra (la palabra que suena en caja magenta). El zoom desde arriba deja afuera los subtítulos quemados de Gemini.
- Transiciones: fundido con desenfoque y leve zoom, más un whoosh.
- Cierre: "28 DE JULIO DE 1865 / NACE LA PATAGONIA GALESA / ¿LA CONOCÍAS? COMENTÁ ↓" sobre el último cuadro congelado.
- Textos para publicar: [descripcion.md](descripcion.md).

## Cómo correrlo

```bash
cd remotion && npm install
npm run construir   # línea de tiempo (src/linea-de-tiempo.json) + ambiente (public/audio/ambiente.wav)
npm run dev         # Remotion Studio
npm run render      # → out/desembarco-gales.mp4
```

En la nube de Claude, agregar `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
Los tiempos de cada frase están a mano en `scripts/construir.py` (sacados de las pausas del audio y de los subtítulos de los clips).
