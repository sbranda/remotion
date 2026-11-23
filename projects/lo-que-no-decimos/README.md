# Lo que no decimos

Cortometraje de ~2 minutos (1920×1080, 30 fps) en 10 escenas sobre la **comunicación en pareja**.
Clara y Marcos se quieren, pero dejan de decirse lo que sienten: ella espera que él lo adivine,
él evita preguntar para no discutir. Un muro de ladrillos crece entre ellos hasta que aprenden
a hablar de verdad.

## Escenas

| # | Escena | Qué pasa |
|---|--------|----------|
| 1 | Título | "Lo que no decimos" – un muro empieza a levantarse entre los dos |
| 2 | Mañana | Quedan para cenar juntos a las nueve |
| 3 | La espera | Él cancela por mensaje; ella solo responde «Vale» |
| 4 | Él llega | «¿Qué tal?» – «Bien.» Ninguno dice lo que piensa |
| 5 | El muro | Pasan los días y el muro crece |
| 6 | La discusión | «¡No son los platos! ¡Es que nunca estás!» |
| 7 | Cada uno solo | Pantalla dividida: lo que cada uno piensa de verdad |
| 8 | Hablar de verdad | Se dicen lo que sienten y el muro se derrumba |
| 9 | Del reproche a la petición | Tres ejemplos de cómo decirlo mejor |
| 10 | Jueves | Cena juntos + mensaje final |

## Estructura

- `src/scenes.tsx` – diálogos, poses y tiempos
- `src/Story.tsx` – orden y duración de las escenas
- `src/backgrounds.tsx` – salón, cocina, mesa con vela, muro de ladrillos
- `src/overlays.tsx` – móvil con chat, semana, tarjeta «del reproche a la petición»
- `src/components.tsx` – personajes, caminata, globos, narración

## Comandos

```bash
npm install
npm run dev     # Remotion Studio
npm run build   # renderiza out/lo-que-no-decimos.mp4
```
