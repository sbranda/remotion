// Reel de 90 s: por qué no podemos hacernos cosquillas (el cerebro predice el movimiento). Estilo pizarrón, bilingüe (español + inglés).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Escribe, FiltroTiza, MANUSCRITA, Pagina, Recuadro, ReelPizarron, Subraya, T, Texto, Trazo, clamp, suave } from "../salud/pizarron";

const FPS = 30;

// ─── Textos ─────────────────────────────────────────────────────────────────
/** Aparece despacio pero reserva su lugar (la página no se corre) */
const Ap: React.FC<{ desde: number; hasta?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, hasta, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 12], [0, 1], { ...clamp, easing: suave });
  const s = hasta === undefined ? 1 : interpolate(frame, [hasta - 8, hasta], [1, 0], clamp);
  return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: p * s, transform: `translateY(${(1 - p) * 16}px)`, ...style }}>{children}</div>;
};

const En: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 38 }) => (
  <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: T.celeste, textAlign: "center", textWrap: "balance" }}>{children}</div>
);

const Bi: React.FC<{ desde: number; hasta?: number; es: React.ReactNode; en: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ desde, hasta, es, en, size = 50, color, style }) => (
  <Ap desde={desde} hasta={hasta} style={style}>
    <Texto size={size} color={color}>
      {es}
    </Texto>
    <En size={Math.max(34, Math.round(size * 0.74))}>{en}</En>
  </Ap>
);

/** Rótulo bilingüe dentro de un <svg> */
const Rotulo: React.FC<{ x: number; y: number; es: string; en?: string; color?: string; size?: number; desde?: number; ancla?: "start" | "middle" | "end" }> = ({ x, y, es, en, color = T.tiza, size = 40, desde = 0, ancla = "middle" }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={interpolate(frame, [desde, desde + 12], [0, 1], clamp)} fontFamily={MANUSCRITA} fontWeight={700} textAnchor={ancla}>
      <text x={x} y={y} fontSize={size} fill={color}>
        {es}
      </text>
      {en && (
        <text x={x} y={y + size * 0.9} fontSize={Math.max(32, size * 0.8)} fill={T.celeste}>
          {en}
        </text>
      )}
    </g>
  );
};

// ─── Dibujos ────────────────────────────────────────────────────────────────
/** Mano que baja con los dedos moviéndose. Origen = centro de la palma, dedos hacia abajo. */
const Mano: React.FC<{ x: number; y: number; giro?: number; escala?: number; mueve?: number; color?: string }> = ({ x, y, giro = 0, escala = 1, mueve = 1, color = T.amarillo }) => {
  const frame = useCurrentFrame();
  const dedos = [
    { x: -48, l: 92 },
    { x: -16, l: 112 },
    { x: 16, l: 108 },
    { x: 48, l: 82 },
  ];
  const trazos = dedos.map((d, i) => {
    const w = Math.sin(frame * 0.75 + i * 1.5) * 15 * mueve;
    return `M${d.x} 30 Q${d.x + w * 0.2} ${30 + d.l * 0.55} ${d.x + w} ${30 + d.l + Math.cos(frame * 0.75 + i * 1.5) * 8 * mueve}`;
  });
  const pulgar = "M-52 -10 Q-92 14 -98 58";
  const palma = "M-62 -50 Q-66 45 -48 48 L48 48 Q66 45 62 -50 L44 -120 L-44 -120 Z";
  // contorno: trazo ancho de tiza y, encima, uno más fino del color del fondo
  const pieza = (c: string, extra: number) => (
    <g stroke={c} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {[...trazos, pulgar].map((d, i) => (
        <path key={i} d={d} strokeWidth={22 + extra} />
      ))}
      <path d={palma} fill={c} strokeWidth={extra} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`} filter="url(#tiza)">
      {pieza(color, 12)}
      {pieza("#35503f", 0)}
    </g>
  );
};

/** Planta del pie, con dedos que se encogen si le da risa */
const Pie: React.FC<{ x: number; y: number; escala?: number; desde?: number }> = ({ x, y, escala = 1, desde = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <Trazo d="M-88 -90 Q-100 10 -50 90 Q-70 210 -10 240 Q60 250 66 160 Q70 80 92 0 Q110 -90 60 -120 Q-20 -150 -88 -90 Z" desde={desde} dur={14} color={T.rosa} ancho={8} />
    {[
      [-84, -146, 34],
      [-24, -178, 25],
      [24, -180, 23],
      [66, -164, 21],
      [100, -134, 19],
    ].map(([cx, cy, r], i) => (
      <Trazo key={i} d={`M${cx - r} ${cy} a${r} ${r * 1.15} 0 1 0 ${r * 2} 0 a${r} ${r * 1.15} 0 1 0 ${-r * 2} 0`} desde={desde + 4 + i * 2} dur={8} color={T.rosa} ancho={7} />
    ))}
  </g>
);

/** Cara de tiza: "nada" (aburrida) o "risa" */
const Cara: React.FC<{ x: number; y: number; tipo: "nada" | "risa"; escala?: number; desde?: number }> = ({ x, y, tipo, escala = 1, desde = 0 }) => {
  const frame = useCurrentFrame();
  const risa = tipo === "risa";
  const c = risa ? T.amarillo : T.tiza;
  const salto = risa && frame > desde + 20 ? Math.abs(Math.sin(frame * 0.5)) * -12 : 0;
  const giro = risa && frame > desde + 20 ? Math.sin(frame * 0.5) * 6 : 0;
  const parpadea = frame % 70 < 4;
  return (
    <g transform={`translate(${x} ${y + salto}) rotate(${giro}) scale(${escala})`}>
      <Trazo d="M-100 0 a100 100 0 1 0 200 0 a100 100 0 1 0 -200 0" desde={desde} dur={16} color={c} ancho={8} />
      {risa ? (
        <>
          <Trazo d="M-62 -14 Q-42 -44 -20 -14 M20 -14 Q42 -44 62 -14" desde={desde + 10} dur={8} color={c} ancho={8} />
          <Trazo d="M-56 18 Q0 36 56 18 Q44 78 0 78 Q-44 78 -56 18 Z" desde={desde + 14} dur={10} color={c} ancho={7} relleno={`${T.rosa}66`} />
          {frame > desde + 24 && (
            <g fill={T.celeste} filter="url(#tiza)">
              <ellipse cx={-92 - (frame % 16)} cy={4 + (frame % 16) * 2} rx={9} ry={13} />
              <ellipse cx={92 + (frame % 16)} cy={4 + (frame % 16) * 2} rx={9} ry={13} />
            </g>
          )}
        </>
      ) : (
        <>
          <Trazo d="M-66 -38 L-24 -36 M24 -36 L66 -38" desde={desde + 8} dur={8} color={c} ancho={7} />
          {frame > desde + 12 && (
            <g fill={c}>
              <ellipse cx={-44} cy={-12} rx={10} ry={parpadea ? 2 : 11} />
              <ellipse cx={44} cy={-12} rx={10} ry={parpadea ? 2 : 11} />
            </g>
          )}
          <Trazo d="M-36 42 L38 40" desde={desde + 14} dur={8} color={c} ancho={8} />
        </>
      )}
    </g>
  );
};

/** "Cosquillómetro": barra vertical con nivel */
const Medidor: React.FC<{ x: number; y: number; nivel: number; color: string }> = ({ x, y, nivel, color }) => {
  const frame = useCurrentFrame();
  const h = Math.max(6, 280 * nivel * (1 + (nivel > 0.3 ? 0.05 * Math.sin(frame * 0.6) : 0)));
  return (
    <g filter="url(#tiza)">
      <rect x={x - 34} y={y} width={68} height={300} rx={20} fill="none" stroke={T.tiza} strokeWidth={6} />
      <rect x={x - 22} y={y + 290 - h} width={44} height={h} rx={12} fill={color} />
    </g>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const NADA = 112;
  const golpe = interpolate(frame, [NADA, NADA + 5, NADA + 11], [0.5, 1.15, 1], clamp);
  const llega = interpolate(frame, [4, 22], [0, 1], { ...clamp, easing: suave });
  return (
    <Pagina gap={18}>
      <Escribe desde={-30} size={112} color={T.amarillo} dur={18}>
        Hacete cosquillas.
      </Escribe>
      <Escribe desde={5} size={92} dur={14}>
        Ahora. Dale, te espero…
      </Escribe>
      <Ap desde={12}>
        <En size={48}>Tickle yourself. Right now. I'll wait…</En>
      </Ap>
      <svg width={900} height={500} viewBox="0 0 900 500" style={{ overflow: "visible" }}>
        <FiltroTiza />
        <Pie x={300} y={255} desde={-40} />
        <Mano x={330 + 190 + (1 - llega) * 260} y={255 - (1 - llega) * 80} giro={80} escala={1.15} mueve={frame < NADA ? 1 : 0.15} />
        {frame >= NADA - 10 && <Cara x={755} y={400} tipo="nada" escala={0.85} desde={NADA - 10} />}
      </svg>
      <div style={{ opacity: frame >= NADA ? 1 : 0, transform: `scale(${golpe}) rotate(-3deg)` }}>
        <Texto size={130} color={T.rosa}>
          ¿Nada?
        </Texto>
      </div>
      <Bi desde={136} size={62} es="Tu cerebro te arruinó la sorpresa." en="Your brain spoiled the surprise." />
    </Pagina>
  );
};

// ─── 2. Misma piel, mismos dedos ────────────────────────────────────────────
const Contraste: React.FC = () => {
  const frame = useCurrentFrame();
  const sube = interpolate(frame, [70, 100], [0, 1], { ...clamp, easing: suave });
  return (
    <Pagina gap={18}>
      <Escribe desde={4} size={82}>
        Misma piel. Mismas cosquillas.
      </Escribe>
      <Ap desde={16}>
        <En size={46}>Same skin. Same tickle.</En>
      </Ap>
      <svg width={920} height={620} viewBox="0 0 920 620" style={{ overflow: "visible" }}>
        <FiltroTiza />
        <Trazo d="M458 20 Q464 300 456 600" desde={16} dur={20} color={T.gris} ancho={4} />
        <Rotulo x={215} y={50} es="Te las hace otro" en="Someone else does it" size={54} color={T.amarillo} desde={20} />
        <Rotulo x={695} y={50} es="Te las hacés vos" en="You do it" size={54} color={T.tiza} desde={36} />
        <Cara x={160} y={340} tipo="risa" escala={1.15} desde={28} />
        <Cara x={640} y={340} tipo="nada" escala={1.15} desde={44} />
        {frame > 50 && (
          <>
            <Medidor x={360} y={180} nivel={0.93 * sube} color={T.amarillo} />
            <Medidor x={840} y={180} nivel={0.1 * sube} color={T.gris} />
          </>
        )}
        <Rotulo x={160} y={560} es="¡JA JA JA!" size={64} color={T.amarillo} desde={80} />
        <Rotulo x={640} y={560} es="…" size={80} desde={90} />
      </svg>
      <Bi desde={130} size={64} color={T.amarillo} es={<>¿Qué cambia? Que vos <Subraya desde={160} color={T.rosa}>ya sabés</Subraya> lo que viene.</>} en="What's different? You already know what's coming." />
    </Pagina>
  );
};

// ─── 3. El mecanismo ────────────────────────────────────────────────────────
type Pt = [number, number];
const bez = (a: Pt, b: Pt, c: Pt, p: number): Pt => {
  const u = 1 - p;
  return [u * u * a[0] + 2 * u * p * b[0] + p * p * c[0], u * u * a[1] + 2 * u * p * b[1] + p * p * c[1]];
};
const PASOS = [34, 120, 205, 300];

const Senal: React.FC<{ a: Pt; b: Pt; c: Pt; desde: number; color: string; dash?: boolean; apaga?: boolean }> = ({ a, b, c, desde, color, dash, apaga }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const p = interpolate((frame - desde) % 45, [0, 38], [0, 1], clamp);
  const [x, y] = bez(a, b, c, p);
  const op = interpolate(frame, [desde, desde + 14], [0, 1], clamp);
  return (
    <g opacity={op}>
      <path d={`M${a} Q${b} ${c}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={dash ? "4 18" : undefined} filter="url(#tiza)" />
      <circle cx={x} cy={y} r={apaga ? 24 - 19 * p : 17} fill={color} filter="url(#tiza)" />
    </g>
  );
};

const Mecanismo: React.FC = () => {
  const frame = useCurrentFrame();
  const [p1, p2, p3, p4] = PASOS;
  const prediccion = interpolate(frame, [p3, p3 + 16], [0, 1], { ...clamp, easing: suave });
  const pulso = frame > p2 ? 0.18 + 0.12 * Math.sin(frame / 5) : 0;
  const pasos = [
    { es: <>1. Tu cerebro da la orden: “mové los dedos”</>, en: "Your brain gives the order: “move those fingers”", c: T.rosa },
    { es: <>2. Y le manda una copia al cerebelo</>, en: "And it sends a copy to the cerebellum", c: T.amarillo },
    { es: <>3. El cerebelo predice el toque antes de sentirlo</>, en: "The cerebellum predicts the touch before you feel it", c: T.naranja },
    { es: <>4. Llega el toque… y tu cerebro le baja el volumen</>, en: "The touch arrives… and your brain turns it down", c: T.verde },
  ];
  return (
    <Pagina gap={14}>
      <Escribe desde={4} size={88}>
        Tu cerebro <Subraya desde={26}>predice</Subraya> tus movimientos
      </Escribe>
      <Ap desde={14}>
        <En size={44}>Your brain predicts your own movements</En>
      </Ap>
      <svg width={920} height={650} viewBox="0 0 920 650" style={{ overflow: "visible" }}>
        <FiltroTiza />
        {/* cerebro de perfil, mirando a la izquierda */}
        <Trazo d="M250 235 Q205 190 245 135 Q265 65 350 60 Q420 15 500 45 Q590 40 630 105 Q695 145 672 215 Q665 265 610 270 Q540 262 500 290 Q430 325 370 285 Q290 300 250 235 Z" desde={10} dur={28} color={T.rosa} ancho={8} />
        <Trazo d="M300 130 Q350 105 370 150 M420 85 Q405 140 450 160 M340 215 Q395 190 440 225 M530 90 Q510 135 560 155 M500 210 Q550 185 610 210" desde={26} dur={24} color={`${T.rosa}99`} ancho={5} />
        {/* tronco y cerebelo */}
        <Trazo d="M478 300 Q488 360 470 410 M530 285 Q540 350 522 410" desde={30} dur={16} color={`${T.rosa}99`} ancho={6} />
        <path d="M545 290 Q620 262 668 300 Q690 350 640 378 Q570 392 545 345 Z" fill={T.amarillo} opacity={pulso} />
        <Trazo d="M545 290 Q620 262 668 300 Q690 350 640 378 Q570 392 545 345 Z M562 312 Q620 296 670 322 M560 340 Q620 330 668 350" desde={34} dur={20} color={T.amarillo} ancho={7} />
        <Rotulo x={700} y={350} es="cerebelo" en="cerebellum" color={T.amarillo} size={48} ancla="start" desde={p2 - 10} />
        {/* piel y mano */}
        <Trazo d="M20 612 Q130 590 250 612 T470 606" desde={30} dur={20} color={T.tiza} ancho={8} />
        <Mano x={150} y={478} escala={0.8} mueve={frame > p1 + 25 ? 1 : 0.1} />
        {/* señales */}
        <Senal a={[300, 170]} b={[90, 230]} c={[140, 370]} desde={p1} color={T.rosa} />
        <Senal a={[345, 165]} b={[480, 190]} c={[600, 330]} desde={p2} color={T.amarillo} dash />
        {frame >= p4 && <Senal a={[230, 585]} b={[420, 540]} c={[440, 240]} desde={p4} color={T.verde} apaga />}
        {/* globo con la predicción */}
        {frame >= p3 && (
          <g transform={`translate(700 520) scale(${prediccion})`}>
            <path d="M-170 -62 Q-180 72 -150 74 L160 70 Q184 60 176 -58 Q170 -74 0 -70 L-40 -112 L-60 -70 Q-160 -76 -170 -62 Z" stroke={T.naranja} strokeWidth={6} fill="#35503f" filter="url(#tiza)" />
            <text textAnchor="middle" y={-10} fontFamily={MANUSCRITA} fontWeight={700} fontSize={46} fill={T.naranja}>
              “Van a tocar acá”
            </text>
            <text textAnchor="middle" y={38} fontFamily={MANUSCRITA} fontWeight={700} fontSize={36} fill={T.celeste}>
              “Touch coming here”
            </text>
          </g>
        )}
      </svg>
      <div style={{ position: "relative", width: 920, height: 190 }}>
        {pasos.map((s, i) => (
          <Bi key={i} desde={PASOS[i]} hasta={PASOS[i + 1]} size={58} color={s.c} es={s.es} en={s.en} style={{ position: "absolute", left: 0, right: 0, top: 0 }} />
        ))}
      </div>
    </Pagina>
  );
};

// ─── 4. La resta ────────────────────────────────────────────────────────────
const Onda: React.FC<{ x: number; y: number; amp: number; desde: number; color: string }> = ({ x, y, amp, desde, color }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const n = Math.round(interpolate(frame, [desde, desde + 25], [2, 70], clamp));
  const pts = Array.from({ length: n }).map((_, i) => {
    const u = i / 69;
    return `${x - 165 + u * 330},${y + Math.sin(u * 22 - frame * 0.25) * amp * Math.sin(u * Math.PI) + Math.sin(i * 2.1) * 1.5}`;
  });
  return <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" filter="url(#tiza)" />;
};

const Resta: React.FC = () => {
  const filas = [
    { y: 215, es: "lo que toca la piel", en: "the actual touch", a: 46, b: 46, c: T.verde, d: 34 },
    { y: 400, es: "lo que predijo tu cerebro", en: "what your brain predicted", a: 46, b: 2, c: T.naranja, d: 80 },
    { y: 610, es: "lo que sentís", en: "what you feel", a: 5, b: 50, c: T.amarillo, d: 135 },
  ];
  return (
    <Pagina gap={14}>
      <Escribe desde={4} size={92}>
        Es una resta
      </Escribe>
      <Ap desde={14}>
        <En size={46}>It's a subtraction</En>
      </Ap>
      <svg width={920} height={740} viewBox="0 0 920 740" style={{ overflow: "visible" }}>
        <FiltroTiza />
        <Rotulo x={230} y={60} es="Vos" en="You" size={64} desde={18} />
        <Rotulo x={690} y={60} es="Otra persona" en="Someone else" size={64} color={T.amarillo} desde={18} />
        <Trazo d="M458 20 Q464 380 456 720" desde={16} dur={20} color={T.gris} ancho={4} />
        {filas.map((f, i) => (
          <React.Fragment key={i}>
            <Onda x={240} y={f.y} amp={f.a} desde={f.d} color={f.c} />
            <Onda x={700} y={f.y} amp={f.b} desde={f.d + 8} color={f.c} />
            <g>
              <Rotulo x={240} y={f.y + 82} es={f.es} en={f.en} color={f.c} size={40} desde={f.d} />
              <Rotulo x={700} y={f.y + 82} es={i === 1 ? "¡ni idea!" : f.es} en={i === 1 ? "no clue!" : f.en} color={f.c} size={40} desde={f.d + 8} />
            </g>
          </React.Fragment>
        ))}
        <Rotulo x={30} y={420} es="−" size={90} desde={80} />
        <Rotulo x={490} y={420} es="−" size={90} desde={88} />
        <Rotulo x={30} y={630} es="=" size={90} desde={130} />
        <Rotulo x={490} y={630} es="=" size={90} desde={138} />
      </svg>
      <Bi desde={185} size={62} es={<>Sin sorpresa, <Subraya desde={205} color={T.rosa}>no hay cosquillas</Subraya>.</>} en="No surprise, no tickle." />
    </Pagina>
  );
};

// ─── 5. El experimento del robot ────────────────────────────────────────────
const Robot: React.FC = () => {
  const frame = useCurrentFrame();
  const conRetraso = frame > 165;
  const retraso = conRetraso ? 14 : 0; // exagerado a propósito para que se vea
  const mov = (f: number) => Math.sin(f / 9) * 34;
  const izq = frame > 40 ? mov(frame) : 0;
  const der = frame > 40 ? mov(frame - retraso) : 0;
  const barras = [
    { ms: "0", h: 26, d: 90 },
    { ms: "0,1", h: 95, d: 175 },
    { ms: "0,2", h: 165, d: 205 },
  ];
  return (
    <Pagina gap={12}>
      <Escribe desde={4} size={84}>
        Lo probaron con un robot
      </Escribe>
      <Ap desde={14}>
        <En size={44}>Scientists tested it with a robot</En>
      </Ap>
      <svg width={920} height={420} viewBox="0 0 920 420" style={{ overflow: "visible" }}>
        <FiltroTiza />
        {/* robot */}
        <Trazo d="M330 130 Q328 300 335 305 L585 302 Q592 300 588 128 Q460 120 330 130 Z M458 122 L462 70" desde={14} dur={24} color={T.celeste} ancho={8} />
        <Trazo d="M446 58 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0" desde={26} dur={8} color={T.celeste} ancho={6} relleno={conRetraso && frame % 20 < 10 ? T.rosa : "none"} />
        {frame > 30 && (
          <g fill={T.celeste}>
            <circle cx={410} cy={190} r={17} />
            <circle cx={510} cy={190} r={17} />
          </g>
        )}
        <Trazo d="M405 248 Q460 272 515 246" desde={32} dur={10} color={T.celeste} ancho={7} />
        <Mano x={755} y={355} giro={90} escala={0.8} mueve={0} color={T.rosa} />
        {/* palanca izquierda: tu mano mueve */}
        {frame > 34 && (
          <g filter="url(#tiza)" stroke={T.celeste} strokeWidth={9} strokeLinecap="round" fill="none">
            <path d={`M330 220 L${190} ${222 + izq}`} />
            <path d={`M590 220 L${735} ${222 + der} L740 ${262 + der}`} />
            <rect x={715} y={264 + der} width={50} height={26} rx={8} fill={T.naranja} stroke={T.naranja} strokeWidth={3} />
          </g>
        )}
        <Mano x={140} y={150 + izq} escala={0.72} mueve={0.05} />
                <Rotulo x={140} y={345} es="una mano mueve" en="one hand moves" size={42} color={T.amarillo} desde={44} />
        <Rotulo x={745} y={130} es="la otra lo siente" en="the other feels it" size={42} color={T.rosa} desde={58} />
      </svg>
      <div style={{ position: "relative", width: 920, height: 140 }}>
        <Bi desde={85} hasta={165} size={54} es="Sin retraso: casi no hace cosquillas." en="No delay: it barely tickles." style={{ position: "absolute", left: 0, right: 0 }} />
        <Bi desde={165} size={54} color={T.amarillo} es="Con un retraso mínimo: ¡vuelven las cosquillas!" en="With a tiny delay: the tickle comes back!" style={{ position: "absolute", left: 0, right: 0 }} />
      </div>
      <svg width={920} height={330} viewBox="0 0 920 330" style={{ overflow: "visible" }}>
        <FiltroTiza />
        <Trazo d="M250 232 Q500 236 860 231" desde={84} dur={16} color={T.gris} ancho={5} />
        <Rotulo x={118} y={130} es="cosquillas" en="tickle" size={46} desde={84} />
        <Rotulo x={118} y={280} es="retraso" en="delay" size={42} color={T.gris} desde={84} />
        {barras.map((b, i) => {
          const h = b.h * interpolate(frame, [b.d, b.d + 16], [0, 1], { ...clamp, easing: suave });
          return (
            <g key={i}>
              {h > 0 && <rect x={320 + i * 200} y={228 - h} width={110} height={h} rx={8} fill={i === 0 ? T.gris : T.amarillo} filter="url(#tiza)" />}
              <Rotulo x={375 + i * 200} y={282} es={`${b.ms} s`} size={48} desde={b.d} />
            </g>
          );
        })}
      </svg>
      <Ap desde={225}>
        <Texto size={36} color={T.gris}>
          Blakemore, Frith y Wolpert, 1999 · barras ilustrativas / illustrative
        </Texto>
      </Ap>
    </Pagina>
  );
};

// ─── 6. ¿Para qué sirve? ────────────────────────────────────────────────────
const Volumen: React.FC<{ desde: number; nivel: number; color: string }> = ({ desde, nivel, color }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={250} height={150} viewBox="0 0 250 150">
      <FiltroTiza />
      {Array.from({ length: 7 }).map((_, i) => {
        const prende = i < nivel && frame > desde + 14 + i * 4;
        const h = 30 + i * 17;
        return <rect key={i} x={6 + i * 35} y={144 - h} width={24} height={h} rx={6} fill={prende ? color : "none"} stroke={prende ? color : `${T.gris}88`} strokeWidth={4} filter="url(#tiza)" />;
      })}
    </svg>
  );
};

/** Araña de tiza que mueve las patas */
const Arania: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={170} height={150} viewBox="-85 -75 170 150">
      <FiltroTiza />
      <g filter="url(#tiza)" stroke={T.rosa} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[-1, 1].map((l) =>
          [0, 1, 2, 3].map((i) => {
            const w = Math.sin(frame * 0.6 + i * 1.7 + l) * 6;
            const y = -21 + i * 14;
            return <path key={`${l}${i}`} d={`M${l * 22} ${y * 0.6} L${l * 48} ${y - 18 + w} L${l * 72} ${y + 16 + w}`} />;
          }),
        )}
        <circle r={27} fill="#35503f" />
      </g>
      <circle cx={-9} cy={-5} r={5} fill={T.tiza} />
      <circle cx={9} cy={-5} r={5} fill={T.tiza} />
    </svg>
  );
};

const ParaQue: React.FC = () => (
  <Pagina gap={26}>
    <Escribe desde={4} size={92}>
      ¿Y para qué sirve?
    </Escribe>
    <Ap desde={14}>
      <En size={46}>What's the point?</En>
    </Ap>
    <Bi desde={30} size={56} es="Para que lo tuyo no tape lo que viene de afuera." en="So your own touch doesn't drown out the outside world." />
    <Ap desde={85}>
      <Recuadro color={T.gris} ancho={910} style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width={170} height={170} viewBox="-95 -100 190 215">
          <FiltroTiza />
          <Mano x={8} y={0} escala={0.72} mueve={0.4} />
        </svg>
        <div style={{ flex: 1 }}>
          <Texto size={50}>Tu propia mano en el cuello</Texto>
          <En size={38}>Your own hand on your neck</En>
        </div>
        <Volumen desde={85} nivel={1} color={T.gris} />
      </Recuadro>
    </Ap>
    <Ap desde={135}>
      <Recuadro color={T.rosa} ancho={910} style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Arania />
        <div style={{ flex: 1 }}>
          <Texto size={50} color={T.rosa}>
            Algo que camina por tu cuello
          </Texto>
          <En size={38}>Something crawling on your neck</En>
        </div>
        <Volumen desde={135} nivel={7} color={T.rosa} />
      </Recuadro>
    </Ap>
    <Bi desde={195} size={60} color={T.amarillo} es="Lo inesperado se siente más fuerte." en="The unexpected feels stronger." />
  </Pagina>
);

// ─── 7. Dos tipos de cosquillas ─────────────────────────────────────────────
const Pluma: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={190} height={210} viewBox="0 0 190 210" style={{ transform: `rotate(${Math.sin(frame / 8) * 9}deg)`, overflow: "visible" }}>
      <FiltroTiza />
      <Trazo d="M14 206 Q60 130 172 8 M46 158 Q40 130 58 106 L66 118 Q66 86 92 60 L98 74 Q120 26 172 8 Q176 52 150 84 L138 80 Q134 112 104 130 L96 120 Q84 150 46 158 M70 128 L66 118 M100 92 L98 74 M84 112 L98 120 M112 78 L138 80" desde={34} dur={24} color={T.tiza} ancho={6} />
    </svg>
  );
};

const DosTipos: React.FC = () => (
  <Pagina gap={26}>
    <Escribe desde={4} size={84}>
      Ojo: hay dos tipos de cosquillas
    </Escribe>
    <Ap desde={14}>
      <En size={46}>There are two kinds of tickle</En>
    </Ap>
    <Ap desde={34}>
      <Recuadro color={T.verde} ancho={910} style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Pluma />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <Texto size={56} color={T.verde}>
            El cosquilleo suave
          </Texto>
          <Texto size={46}>Como una pluma. Ese sí te lo podés hacer.</Texto>
          <En size={38}>Light, feather-like: you can do it to yourself</En>
        </div>
      </Recuadro>
    </Ap>
    <Ap desde={125}>
      <Recuadro color={T.rosa} ancho={910} style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <svg width={190} height={210} viewBox="0 0 190 210" style={{ overflow: "visible" }}>
          <FiltroTiza />
          <Cara x={95} y={108} tipo="risa" escala={0.78} desde={125} />
        </svg>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <Texto size={56} color={T.rosa}>
            Las de carcajada
          </Texto>
          <Texto size={46}>Panza, axilas, pies. Casi nadie puede solo.</Texto>
          <En size={38}>The laughing kind: almost nobody can</En>
        </div>
      </Recuadro>
    </Ap>
    <Bi desde={205} size={42} color={T.gris} es="Se llaman knismesis y gargalesis (en serio)." en="They're called knismesis and gargalesis (really)." />
  </Pagina>
);

// ─── 8. El truco ────────────────────────────────────────────────────────────
const Truco: React.FC = () => {
  const frame = useCurrentFrame();
  const barra = (v: number, d: number, color: string, es: string, en: string) => {
    const p = interpolate(frame, [d, d + 24], [0, 1], { ...clamp, easing: suave });
    return (
      <Ap desde={d} style={{ width: 900, alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
          <Texto size={46}>{es}</Texto>
          <En size={36}>{en}</En>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width={740} height={64} viewBox="0 0 740 64">
            <FiltroTiza />
            <rect x={4} y={6} width={730} height={52} rx={14} fill="none" stroke={`${T.gris}99`} strokeWidth={4} filter="url(#tiza)" />
            <rect x={10} y={12} width={Math.max(4, 718 * (v / 10) * p)} height={40} rx={10} fill={color} filter="url(#tiza)" />
          </svg>
          <Texto size={64} color={color}>
            {(v * p).toFixed(1).replace(".", ",")}
          </Texto>
        </div>
      </Ap>
    );
  };
  return (
    <Pagina gap={22}>
      <Escribe desde={4} size={88} color={T.amarillo}>
        Truco para defenderte 😈
      </Escribe>
      <Ap desde={14}>
        <En size={46}>A trick to defend yourself</En>
      </Ap>
      <Bi desde={28} size={58} es="¿Te atacan a cosquillas? Hacete cosquillas vos al mismo tiempo." en="Under tickle attack? Tickle yourself at the same time." />
      <div style={{ height: 4 }} />
      {barra(5, 95, T.rosa, "Solo te las hace otro", "Someone tickles you")}
      {barra(3.8, 130, T.verde, "Y te tocás vos también", "You join in")}
      <Ap desde={150}>
        <Texto size={34} color={T.gris}>
          Cosquillas del 0 al 10 · Berlín, 2022 · estudio chico (11 personas) / small study
        </Texto>
      </Ap>
      <Bi desde={185} size={50} es="Por eso hoy se discute si, además de predecir, el cerebro pone un freno general cuando te tocás." en="So scientists still debate: is it only prediction, or a general brake too?" />
    </Pagina>
  );
};

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={24}>
    <Escribe desde={4} size={84} dur={26}>
      A tu cerebro no lo podés sorprender.
    </Escribe>
    <Ap desde={14}>
      <En size={44}>You can't surprise your own brain.</En>
    </Ap>
    <svg width={900} height={290} viewBox="0 0 900 290" style={{ overflow: "visible" }}>
      <FiltroTiza />
      <Cara x={290} y={150} tipo="risa" escala={1.15} desde={34} />
      <Cara x={610} y={150} tipo="risa" escala={1.15} desde={44} />
    </svg>
    <Escribe desde={56} size={88} color={T.amarillo} dur={26}>
      Para reírte así, hace falta <Subraya desde={84} color={T.rosa}>alguien más</Subraya>.
    </Escribe>
    <Ap desde={70}>
      <En size={48}>To laugh like that, you need someone else.</En>
    </Ap>
    <Bi desde={118} size={56} es="Mandáselo a quien te hace más cosquillas 👇" en="Send it to whoever tickles you the most" />
    <Ap desde={150}>
      <Texto size={46} color={T.verde}>
        🔖 Guardalo · 📲 Compartilo
      </Texto>
    </Ap>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "contraste", seg: 8, Escena: Contraste },
  { id: "mecanismo", seg: 13, Escena: Mecanismo },
  { id: "resta", seg: 10, Escena: Resta },
  { id: "robot", seg: 12, Escena: Robot },
  { id: "paraQue", seg: 10, Escena: ParaQue },
  { id: "dosTipos", seg: 10, Escena: DosTipos },
  { id: "truco", seg: 11, Escena: Truco },
  { id: "cierre", seg: 9, Escena: Cierre },
];

export const DURACION_COSQUILLAS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Cosquillas: React.FC = () => (
  <ReelPizarron
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 7,8,13,10,12,10,10,11,9 --bpm 112 --transponer 2 --estilo suave
    // (loudnorm I=-15, TP=-3: con el volumen 0.8 del marco queda en unos -17 LUFS, sin saturar)
    musica={staticFile("audio/cosquillas-musica.mp3")}
  />
);
