# Reel: El telégrafo de Chappe, el primer hackeo (Remotion)

Reel vertical (1080×1920, 30 fps, 43,5 s) en estilo "Misterio" (como el de Mary Celeste) con etiqueta "HISTORIA".
Textos para publicar y fuentes: [descripcion.md](descripcion.md).

- Escena 1, torre (`public/imagenes/1-torre.jpg`): gancho con relámpago, "1834" gigante y glitch + sello "HACKEADO".
- Escena 2, mecanismo: ficha "SISTEMA CHAPPE" con un semáforo animado (98 posiciones), chip "PARÍS → LILLE · 230 KM · 9 MIN", niebla.
- Escena 3, mapa con vela (tres planos sobre la misma foto): expediente a máquina de los Blanc, sello "SOBORNO", línea París–Tours–Burdeos con la señal viajando, el "ERROR" falso en Tours y la corrección, cotización de la renta ▲▼, barras telégrafo vs. correo y sello "DÍAS DE VENTAJA".
- Escena 4, torres hasta el horizonte: no había imagen, está dibujada en SVG dentro de `src/Reel.tsx` (atardecer, colinas, 7 torres de Chappe copiándose la señal).
- Voz: Kokoro `ef_dora` (`npx hyperframes tts ... -v ef_dora -s 1.15`), texto fonético en `public/voz/lineas.txt`. Ambiente (viento, madera, poleas, reloj, glitch, colchón) sintetizado en `scripts/construir.py`.

## Cómo correrlo

```bash
cd remotion && npm install
npm run construir   # src/linea-de-tiempo.json + public/audio/ambiente.wav
npm run dev         # Remotion Studio
npm run render      # → out/telegrafo-chappe.mp4 (después: loudnorm a -15 LUFS con ffmpeg)
```

En la nube de Claude, agregar `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
