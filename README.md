# remotion

## HyperFrames

Este repo tiene [HyperFrames](https://github.com/heygen-com/hyperframes) (v0.10.0) listo para hacer reels en HTML → MP4.

- Skills para Claude Code en `.claude/skills/` (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`). Para actualizarlas: `npx hyperframes skills update`.
- Proyecto base vertical 1080x1920 en `reel-starter/`:
  - `npm run dev` para la vista previa en el navegador
  - `npm run check` para revisar la composición
  - `npm run render` para exportar el MP4 (queda en `renders/`)

Requisitos: Node.js 22+ y FFmpeg.
