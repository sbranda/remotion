# Reel: El telégrafo de Chappe, el primer hackeo (Remotion)

Reel vertical (1080×1920, 30 fps, 103 s) en estilo "Misterio" con etiqueta "HISTORIA".
Versión 3, a pedido de Seba: centrada en entender la trampa, contada en 5 pasos y con voz más lenta. Arriba se ve el capítulo ("PASO 1 · EL PAQUETE"…) y una barra de 5 pasos.
Textos para publicar y fuentes: [descripcion.md](descripcion.md).

- Gancho (torre) → lo básico (torres que se copian) → los hermanos Blanc.
- Paso 1, el paquete: París → Tours en carruaje, ropa adentro = subió / bajó.
- Paso 2, el error a propósito: tarjeta con el semáforo de Tours, ERROR A = SUBIÓ, ERROR B = BAJÓ, CORRECCIÓN = BORRAR LO ANTERIOR.
- Paso 3, las torres copian todo: el error (magenta) y la corrección (azul) viajan hasta Burdeos, donde el error se descarta y el mensaje llega bien.
- Paso 4, el cómplice mira: vista de catalejo de una de las últimas torres, ERROR A = ▲ SUBIÓ.
- Paso 5, la ganancia: subía → compraban, bajaba → vendían.
- Final con torres hasta el horizonte dibujadas en SVG: descubiertos en 1836, libres porque no había ley.

Voz: Kokoro `ef_dora` (`npx hyperframes tts ... -v ef_dora -s 0.95`), texto fonético en `public/voz/lineas.txt`. Ambiente sintetizado en `scripts/construir.py`.

## Cómo correrlo

```bash
cd remotion && npm install
npm run construir   # src/linea-de-tiempo.json + public/audio/ambiente.wav
npm run dev         # Remotion Studio
npm run render      # → out/telegrafo-chappe.mp4 (después: loudnorm a -15 LUFS con ffmpeg)
```

En la nube de Claude, agregar `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
