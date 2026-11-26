# Punta Tombo – reel vertical

Une los cuatro clips de `public/clips/` (vertical 9:16) con fundidos suaves de imagen y sonido,
una intro, un cierre con fuentes y tarjetas informativas en la parte superior (para no tapar
los subtítulos que ya traen los clips). Resultado: 1080×1920, ~50 s.

- `src/Reel.tsx` – orden de los clips, textos de las tarjetas (`CLIPS`), intro y cierre
- Para cambiar un clip, reemplaza el archivo en `public/clips/` con el mismo nombre.

```bash
npm install
npm run dev     # Remotion Studio
npm run build   # renderiza out/punta-tombo-reel.mp4
```
