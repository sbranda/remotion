# Reel: El telégrafo de Chappe, el primer hackeo (Remotion)

Reel vertical (1080×1920, 30 fps, 70,7 s) en estilo "Misterio" (como el de Mary Celeste) con etiqueta "HISTORIA".
Versión 2: guion más simple y paso a paso (cómo funcionaba el telégrafo y cómo fue la trampa), a pedido de Seba.
Textos para publicar y fuentes: [descripcion.md](descripcion.md).

1. Torre (`1-torre.jpg`): gancho con relámpago, "1834" y glitch + sello "TRAMPA".
2. Mecanismo (`2-mecanismo.jpg`): ficha con el semáforo animado ("cada posición = una letra"), cadena de torres que se miran con catalejo y copian la señal, chip "PARÍS → LILLE · 230 KM · 9 MIN".
3. Mapa con vela (`3-mapa.jpg`): ficha de los hermanos Blanc, "BOLSA DE PARÍS ? ▲ ▼", barras correo a caballo (días) vs. telégrafo (minutos), sello "SOLO PARA EL GOBIERNO".
4. Torre de Tours (`1-torre.jpg`, de noche): sello "SOBORNO", línea París–Tours–Burdeos con la señal, el "ERROR" y la corrección, "EL GOBIERNO NO NOTA NADA", el cómplice que mira, sello "ERROR = SEÑAL SECRETA".
5. Torres hasta el horizonte (dibujadas en SVG en `src/Reel.tsx`): "DÍAS DE VENTAJA", "DESCUBIERTOS 1836", "LIBRES: NO HABÍA LEY" y cierre "EL PRIMER HACKEO".

Voz: Kokoro `ef_dora` (`npx hyperframes tts ... -v ef_dora -s 1.05`), texto fonético en `public/voz/lineas.txt`. Ambiente sintetizado en `scripts/construir.py`.

## Cómo correrlo

```bash
cd remotion && npm install
npm run construir   # src/linea-de-tiempo.json + public/audio/ambiente.wav
npm run dev         # Remotion Studio
npm run render      # → out/telegrafo-chappe.mp4 (después: loudnorm a -15 LUFS con ffmpeg)
```

En la nube de Claude, agregar `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
