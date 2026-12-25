// Reel de 90 s: el "brain freeze" del helado, por qué duele la cabeza con algo frío.
// Estilo minimalista, etiqueta SALUD, bilingüe (español con inglés debajo).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Ac, M, Pagina, ReelMinimal, SANS, Texto, Titulo, clamp, suave, useAcento } from "../salud/minimal";

const FPS = 30;
const FRUTILLA = "#d8336f";
const FRIO = "#1f7fd6";
const HIELO = "#bfe0f7";
const NERVIO = "#d99a00";
const ROJO = "#d63a2f";
const CREMA = "#f6b3c8";
const CONO = "#d9a05b";

const tramo = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: suave });

/** Entra subiendo, pero reserva su lugar desde el principio para que la página no salte */
const Aparece: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const p = tramo(useCurrentFrame(), desde, desde + 16);
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, ...style }}>{children}</div>;
};

// ─── Texto bilingüe para el estilo minimalista ──────────────────────────────
const Bi: React.FC<{ desde: number; es: React.ReactNode; en: string; size?: number; titulo?: boolean; tam2?: number; style?: React.CSSProperties }> = ({ desde, es, en, size = 44, titulo = false, tam2, style }) => (
  <Aparece desde={desde} style={{ display: "flex", flexDirection: "column", gap: titulo ? 14 : 4, ...style }}>
    {titulo ? <Titulo size={size}>{es}</Titulo> : <Texto size={size} peso={600}>{es}</Texto>}
    <Texto size={tam2 ?? Math.max(33, Math.round(size * (titulo ? 0.48 : 0.8)))} color={M.gris}>{en}</Texto>
  </Aparece>
);

/** Rótulo bilingüe dentro de un SVG */
const Rotulo: React.FC<{ x: number; y: number; es: string; en: string; color?: string; op?: number; ancla?: "start" | "middle" | "end"; size?: number }> = ({ x, y, es, en, color = M.tinta, op = 1, ancla = "start", size = 34 }) => (
  <g opacity={op} textAnchor={ancla} fontFamily={SANS}>
    <text x={x} y={y} fontWeight={800} fontSize={size} fill={color}>{es}</text>
    <text x={x} y={y + size * 1.08} fontWeight={400} fontSize={size * 0.9} fill={M.gris}>{en}</text>
  </g>
);

// ─── Dibujos ────────────────────────────────────────────────────────────────
const Cucurucho: React.FC<{ mordido?: boolean }> = ({ mordido = false }) => (
  <g strokeLinejoin="round">
    <path d="M-46 0 L0 150 L46 0 Z" fill={CONO} stroke={M.tinta} strokeWidth={6} />
    <path d="M-24 14 L14 104 M8 14 L26 60 M24 14 L-14 104 M-8 14 L-26 60" stroke={M.tinta} strokeWidth={3} opacity={0.5} />
    {mordido ? (
      <path d="M-56 0 C-70 -62 -34 -92 -20 -90 Q-14 -62 10 -66 Q20 -46 42 -56 C62 -36 60 -12 56 0 Q42 16 28 2 Q14 18 0 2 Q-14 18 -28 2 Q-42 16 -56 0 Z" fill={CREMA} stroke={M.tinta} strokeWidth={6} />
    ) : (
      <path d="M-56 0 C-72 -70 -30 -100 0 -100 C30 -100 72 -70 56 0 Q42 16 28 2 Q14 18 0 2 Q-14 18 -28 2 Q-42 16 -56 0 Z" fill={CREMA} stroke={M.tinta} strokeWidth={6} />
    )}
  </g>
);

const Rayo: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M6 -46 L-20 6 L-2 6 L-10 46 L20 -10 L2 -10 Z" fill={FRUTILLA} stroke={M.tinta} strokeWidth={4} strokeLinejoin="round" />
);

/** Cara de frente: come helado (0 a 1) y se le congela la frente (0 a 1) */
const CaraHelado: React.FC<{ come: number; hielo: number; alto?: number }> = ({ come, hielo, alto = 620 }) => {
  const frame = useCurrentFrame();
  const temblor = hielo > 0.05 ? Math.sin(frame * 2.1) * 5 * hielo : 0;
  const pulso = 1 + Math.sin(frame * 0.55) * 0.1;
  const dolor = hielo > 0.35;
  return (
    <svg width={(alto * 520) / 460} height={alto} viewBox="-60 -40 520 460" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="cabezaHelado"><ellipse cx={200} cy={210} rx={150} ry={175} /></clipPath>
      </defs>
      <g transform={`translate(${temblor} 0)`}>
        <ellipse cx={200} cy={210} rx={150} ry={175} fill="#fff" />
        <g clipPath="url(#cabezaHelado)">
          <path d={`M0 0 H400 V${20 + hielo * 120} L350 ${20 + hielo * 100} L322 ${20 + hielo * 160} L290 ${20 + hielo * 104} L252 ${20 + hielo * 148} L215 ${20 + hielo * 102} L176 ${20 + hielo * 164} L140 ${20 + hielo * 104} L104 ${20 + hielo * 144} L70 ${20 + hielo * 102} L40 ${20 + hielo * 150} L0 ${20 + hielo * 110} Z`} fill={HIELO} stroke={FRIO} strokeWidth={5} strokeLinejoin="round" />
        </g>
        <ellipse cx={200} cy={210} rx={150} ry={175} fill="none" stroke={M.tinta} strokeWidth={8} />
        {dolor ? (
          <g stroke={M.tinta} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M116 190 L158 212 L116 234" />
            <path d="M284 190 L242 212 L284 234" />
            <path d="M108 168 L160 184 M292 168 L240 184" strokeWidth={8} />
          </g>
        ) : (
          <g>
            <circle cx={138} cy={208} r={14} fill={M.tinta} />
            <circle cx={262} cy={208} r={14} fill={M.tinta} />
            <path d="M112 172 Q138 156 164 172 M236 172 Q262 156 288 172" stroke={M.tinta} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        )}
        {dolor ? (
          <path d="M146 306 Q160 286 173 306 T200 306 T227 306 T254 306" stroke={M.tinta} strokeWidth={9} fill="none" strokeLinecap="round" />
        ) : (
          <ellipse cx={200} cy={296} rx={34} ry={10 + 20 * come} fill={M.tinta} />
        )}
      </g>
      <g transform={`translate(${interpolate(come, [0, 1], [430, 262]) + hielo * 150} ${interpolate(come, [0, 1], [330, 318]) + hielo * 6}) rotate(${interpolate(come, [0, 1], [10, -38]) + hielo * 46}) scale(1.05)`}>
        <Cucurucho mordido={hielo > 0.02} />
      </g>
      {dolor && (
        <g opacity={tramo(hielo, 0.35, 0.7)}>
          <Rayo x={36} y={24} rot={-42} s={1.15 * pulso} />
          <Rayo x={200} y={-28} rot={0} s={1.3 * pulso} />
          <Rayo x={364} y={24} rot={42} s={1.15 * pulso} />
        </g>
      )}
    </svg>
  );
};

/** Cerebro de perfil (mira a la izquierda) */
const Cerebro: React.FC<{ fill?: string; stroke?: string }> = ({ fill = "#f3dfe2", stroke = M.tinta }) => (
  <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M150 222 C132 170 160 118 210 102 C240 70 310 62 350 82 C410 78 470 122 478 178 C500 220 478 268 436 272 C410 300 350 300 320 276 C280 292 230 284 214 262 C180 264 156 248 150 222 Z" fill={fill} strokeWidth={6} />
    <path d="M190 160 Q220 140 242 164 T292 150 M250 104 Q270 130 304 112 M340 116 Q366 146 402 126 M200 218 Q236 196 262 222 T330 206 M352 178 Q384 158 408 186 T456 190 M330 248 Q364 228 392 248" strokeWidth={5} opacity={0.65} />
  </g>
);

type PropsCabeza = {
  frio?: number; // helado contra el paladar
  vaso?: number; // grosor de los vasos del paladar: 1 normal, <1 cerrados, >1 abiertos
  senal?: number; // recorrido del aviso, 0 a 1
  dolor?: number;
  alto?: number;
  children?: React.ReactNode;
};
const RUTA = "M190 362 C225 340 262 330 300 326 C335 322 360 312 372 292";
const RUTA_FRENTE = "M126 196 C132 262 200 300 300 326";

/** Corte de perfil: boca, paladar, vasos, nervio trigémino y cerebro */
const Cabeza: React.FC<PropsCabeza> = ({ frio = 0, vaso = 0, senal = 0, dolor = 0, alto = 600, children }) => {
  const frame = useCurrentFrame();
  const late = 1 + Math.sin(frame * 0.4) * 0.08;
  return (
    <svg width={920} height={alto} viewBox={`${300 - (920 / alto) * 300} 10 ${(920 / alto) * 600} 600`} style={{ overflow: "visible" }}>
      <path d="M250 604 C248 572 240 548 225 536 C180 546 120 546 98 516 C84 496 100 472 100 460 C84 452 78 440 86 430 L120 424 L120 404 L80 402 C76 390 86 378 96 374 C70 376 50 366 54 352 C62 330 100 300 104 270 C92 240 96 190 120 150 C160 70 230 40 310 40 C440 40 530 130 530 240 C530 320 490 370 475 430 C468 480 478 550 490 604" fill="#fff" stroke={M.tinta} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <Cerebro />
      {/* boca abierta por dentro y lengua */}
      <path d="M100 404 C140 366 230 364 276 398 C296 420 290 450 268 462 C200 474 130 460 100 430 Z" fill="#5c2230" />
      <path d="M108 440 C140 420 220 424 262 442 C280 452 276 466 262 468 C200 478 136 468 108 440 Z" fill="#ec8c9c" />
      {/* helado contra el paladar */}
      {frio > 0 && (
        <g transform={`translate(${interpolate(frio, [0, 1], [20, 180])} ${interpolate(frio, [0, 1], [418, 404])})`}>
          <circle r={27} fill={CREMA} stroke={M.tinta} strokeWidth={5} />
          <circle r={12} cx={-6} cy={-8} fill="#fff" opacity={0.6} />
        </g>
      )}
      {/* vasos del paladar */}
      {vaso > 0 && (
        <g fill="none" strokeLinecap="round">
          <path d="M108 384 C150 346 232 344 282 380" stroke={M.tinta} strokeWidth={14 * vaso + 7} />
          <path d="M108 384 C150 346 232 344 282 380" stroke={vaso < 0.8 ? FRIO : ROJO} strokeWidth={14 * vaso} />
        </g>
      )}
      {/* nervio trigémino: rama del paladar y rama de la frente */}
      {senal > 0 && (
        <g fill="none" strokeLinecap="round">
          <path d={RUTA_FRENTE} stroke={NERVIO} strokeWidth={7} strokeDasharray="3 15" opacity={0.75} />
          <path d={RUTA} pathLength={1} stroke={NERVIO} strokeWidth={12} strokeDasharray={`${senal} 2`} />
          <circle cx={300} cy={326} r={12} fill={NERVIO} stroke={M.tinta} strokeWidth={4} />
          {senal >= 1 && <path d={RUTA} pathLength={1} stroke="#fff" strokeWidth={6} strokeDasharray="0.05 0.28" strokeDashoffset={-frame * 0.03} />}
        </g>
      )}
      {/* dolor en la frente */}
      {dolor > 0 && (
        <g opacity={dolor}>
          {[60, 40, 20].map((r, i) => <circle key={r} cx={122} cy={184} r={r * late} fill={FRUTILLA} opacity={0.22 + i * 0.25} />)}
          <Rayo x={52} y={120} rot={-50} s={late} />
          <Rayo x={30} y={200} rot={-90} s={0.9 * late} />
        </g>
      )}
      {children}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={30}>
      <Bi desde={-30} titulo size={100} es={<>El helado te toca el paladar…</>} en="Ice cream touches the roof of your mouth…" />
      <div style={{ width: 920, display: "flex", justifyContent: "center" }}>
        <CaraHelado come={tramo(frame, 6, 34)} hielo={tramo(frame, 46, 66)} alto={500} />
      </div>
      <Bi desde={66} titulo size={100} es={<>¿y te duele <Ac>la frente</Ac>?</>} en="…so why does your forehead hurt?" />
    </Pagina>
  );
};

// ─── 2. Le pasa a casi todos ────────────────────────────────────────────────
const Nombre: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={36}>
      <Bi desde={4} titulo size={92} es={<>Tiene nombre: <Ac>cefalea por estímulo frío</Ac></>} en="Doctors call it a cold-stimulus headache" />
      <svg width={920} height={420} viewBox="0 0 920 420">
        {Array.from({ length: 10 }, (_, i) => {
          const p = tramo(frame, 45 + i * 7, 60 + i * 7);
          return (
            <g key={i} transform={`translate(${92 + (i % 5) * 184} ${100 + Math.floor(i / 5) * 215}) scale(${0.72 * p})`} opacity={i < 8 ? 1 : 0.18}>
              <Cucurucho />
            </g>
          );
        })}
      </svg>
      <Bi desde={118} size={50} es={<>Casi <Ac>8 de cada 10</Ac> estudiantes de un estudio en Canadá lo habían sentido alguna vez</>} en="Almost 8 in 10 students in a Canadian study had felt it" />
    </Pagina>
  );
};

// ─── 3. No se congela nada ──────────────────────────────────────────────────
const Mito: React.FC = () => {
  const frame = useCurrentFrame();
  const tacha = tramo(frame, 62, 80);
  return (
    <Pagina gap={40} centro>
      <Bi desde={4} titulo size={104} es={<>Tranqui: tu cerebro <Ac>no se congela</Ac></>} en="Relax: your brain isn't freezing" />
      <svg width={920} height={430} viewBox="60 40 520 270" style={{ overflow: "visible" }}>
        <rect x={120} y={52} width={390} height={256} rx={22} fill={HIELO} stroke={FRIO} strokeWidth={6} opacity={1 - tacha * 0.55} />
        <path d="M146 110 L190 76 M146 146 L224 80" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
        <Cerebro />
        <path d="M110 300 L520 60" pathLength={1} strokeDasharray={`${tacha} 2`} stroke={FRUTILLA} strokeWidth={20} strokeLinecap="round" opacity={tacha > 0 ? 1 : 0} />
      </svg>
      <Bi desde={95} size={54} es="Todo empieza en el techo de tu boca" en="It all starts on the roof of your mouth" />
    </Pagina>
  );
};

// ─── 4. Mecanismo ───────────────────────────────────────────────────────────
const T1 = 30, T2 = 130, T3 = 235, T4 = 355;
const Paso: React.FC<{ desde: number; hasta: number; n: number; es: string; en: string }> = ({ desde, hasta, n, es, en }) => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  if (frame < desde || frame >= hasta) return null;
  return (
    <Aparece desde={desde} style={{ display: "flex", gap: 30, alignItems: "flex-start", width: 920 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 110, lineHeight: 0.95, color: acento, width: 76 }}>{n}</div>
      <div style={{ flex: 1 }}>
        <Texto size={52} peso={700}>{es}</Texto>
        <Texto size={41} color={M.gris}>{en}</Texto>
      </div>
    </Aparece>
  );
};

const Mecanismo: React.FC = () => {
  const frame = useCurrentFrame();
  const vaso = interpolate(frame, [T1 + 30, T1 + 50, T1 + 55, T1 + 70, T2 + 10, T2 + 45], [0, 1, 1, 0.35, 0.35, 1.9], clamp);
  return (
    <Pagina gap={30}>
      <Bi desde={2} titulo size={78} es="Lo que se cree que pasa en esos segundos" en="What is thought to happen in those seconds" />
      <Cabeza alto={640} frio={tramo(frame, T1 - 10, T1 + 25)} vaso={vaso} senal={interpolate(frame, [T3, T3 + 55], [0, 1], clamp)} dolor={tramo(frame, T4, T4 + 20)}>
        <Rotulo x={330} y={424} es="vasos" en="vessels" color={vaso < 0.8 ? FRIO : ROJO} op={tramo(frame, T1 + 45, T1 + 60) * (1 - tramo(frame, T3 - 10, T3))} />
        <g opacity={tramo(frame, T3 + 20, T3 + 35)} fontFamily={SANS} fontSize={34}>
          <text x={560} y={318} fontWeight={800} fill="#a87400">nervio</text>
          <text x={560} y={354} fontWeight={800} fill="#a87400">trigémino</text>
          <text x={560} y={394} fontSize={30} fill={M.gris}>trigeminal</text>
          <text x={560} y={426} fontSize={30} fill={M.gris}>nerve</text>
        </g>
      </Cabeza>
      <Paso desde={T1} hasta={T2} n={1} es="El frío enfría de golpe el paladar y sus vasos se achican" en="Sudden cold chills your palate and its vessels narrow" />
      <Paso desde={T2} hasta={T3} n={2} es="Enseguida se abren de más, para volver a dar calor" en="Then they widen fast to warm things up" />
      <Paso desde={T3} hasta={T4} n={3} es="Un nervio de la cara detecta el cambio y avisa al cerebro" en="A nerve in your face senses it and alerts your brain" />
      <Paso desde={T4} hasta={9999} n={4} es="Y el cerebro siente el dolor… en la frente" en="And your brain feels the pain… in your forehead" />
    </Pagina>
  );
};

// ─── 5. Dolor referido: dos cables, una sola línea ──────────────────────────
const Cables: React.FC = () => {
  const frame = useCurrentFrame();
  const viaje = ((frame - 70) % 60) / 60;
  const on = frame > 70;
  const falla = tramo(frame, 120, 140);
  // recorrido paladar → unión → cerebro
  const px = viaje < 0.55 ? 250 + (viaje / 0.55) * 230 : 480 + ((viaje - 0.55) / 0.45) * 150;
  const py = viaje < 0.55 ? 340 - (viaje / 0.55) * 130 : 210;
  return (
    <svg width={920} height={440} viewBox="0 0 920 440" style={{ overflow: "visible" }}>
      <path d="M250 80 L462 200" fill="none" stroke={falla > 0 ? FRUTILLA : M.linea} strokeWidth={14} strokeLinejoin="round" strokeDasharray={falla > 0 ? "4 24" : undefined} strokeLinecap="round" />
      <path d="M250 340 L480 210 L640 210" fill="none" stroke={NERVIO} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={480} cy={210} r={20} fill={NERVIO} stroke={M.tinta} strokeWidth={5} />
      {on && <circle cx={px} cy={py} r={17} fill={FRIO} stroke="#fff" strokeWidth={5} />}
      <g>
        <rect x={3} y={20} width={250} height={120} fill={M.fondo} stroke={falla > 0 ? FRUTILLA : M.tinta} strokeWidth={5 + falla * 4} />
        <Rotulo x={128} y={72} es="Frente" en="Forehead" ancla="middle" size={42} color={falla > 0 ? FRUTILLA : M.tinta} />
        <rect x={3} y={280} width={250} height={120} fill={M.fondo} stroke={FRIO} strokeWidth={5} />
        <Rotulo x={128} y={332} es="Paladar" en="Palate" ancla="middle" size={42} color={FRIO} />
      </g>
      <g transform="translate(525 60) scale(0.8)"><Cerebro /></g>
      <Rotulo x={775} y={345} es="Cerebro" en="Brain" ancla="middle" size={42} />
    </svg>
  );
};

const Referido: React.FC = () => (
  <Pagina gap={30}>
    <Bi desde={4} titulo size={92} es={<>Tu cerebro <Ac>se equivoca de lugar</Ac></>} en="Your brain gets the location wrong" />
    <Aparece desde={25}><Cables /></Aparece>
    <Bi desde={120} size={46} es="El paladar y la frente comparten el mismo nervio: por eso los confunde" en="Palate and forehead share the same nerve, so it mixes them up" />
    <Bi desde={205} size={42} es={<>Se llama <Ac>dolor referido</Ac>. Pasa también en un infarto, cuando duele el brazo</>} en="It's called referred pain, like arm pain in a heart attack" />
  </Pagina>
);

// ─── 6. El experimento del sorbete ──────────────────────────────────────────
const G0 = 60, G1 = 210;
const Arteria: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [G0, G1], [0, 1], clamp);
  const onda = (x: number, c: number) => Math.exp(-Math.pow((x - c) / 0.17, 2));
  const curva = (c: number, h: number) =>
    Array.from({ length: 61 }, (_, i) => i / 60).filter((x) => x <= t + 0.001).map((x, i) => `${i ? "L" : "M"}${400 + x * 490} ${318 - onda(x, c) * h}`).join(" ");
  const r = 62 + onda(t, 0.45) * 56;
  const duele = onda(t, 0.52);
  return (
    <svg width={920} height={410} viewBox="0 0 920 410" style={{ overflow: "visible" }}>
      <circle cx={160} cy={170} r={r + 17} fill="#f0a49d" stroke={M.tinta} strokeWidth={6} />
      <circle cx={160} cy={170} r={r} fill={ROJO} />
      <Rotulo x={160} y={352} es="arteria del cerebro" en="brain artery" ancla="middle" size={34} />
      <path d="M400 40 V320 H900" fill="none" stroke={M.tinta} strokeWidth={5} strokeLinecap="round" />
      <path d={curva(0.45, 215)} fill="none" stroke={ROJO} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      <path d={curva(0.52, 160)} fill="none" stroke={FRIO} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      <Rotulo x={425} y={48} es="flujo" en="flow" color={ROJO} size={36} />
      <Rotulo x={775} y={130} es="dolor" en="pain" color={FRIO} size={36} op={0.35 + 0.65 * Math.max(duele, tramo(frame, G1, G1 + 10))} />
      <text x={650} y={368} textAnchor="middle" fontFamily={SANS} fontSize={30} fill={M.gris}>esquema ilustrativo / illustrative</text>
    </svg>
  );
};

const Estudio: React.FC = () => (
  <Pagina gap={26}>
    <Bi desde={4} titulo size={80} es={<>Lo provocaron a propósito con <Ac>agua helada</Ac></>} en="Scientists triggered it on purpose with ice water" />
    <Aparece desde={35}><Arteria /></Aparece>
    <Bi desde={110} size={44} es="13 voluntarios: una arteria se abrió justo cuando dolía y se achicó al pasar" en="13 volunteers: an artery widened as it hurt, then narrowed as it faded" />
    <Bi desde={215} size={38} tam2={33} es="Es una pista de 2012, chica y preliminar: no todo está resuelto" en="A small, early 2012 study: it isn't settled yet" />
  </Pagina>
);

// ─── 7. Rápido vs. despacio ─────────────────────────────────────────────────
const Barra: React.FC<{ desde: number; v: number; es: string; en: string; color: string }> = ({ desde, v, es, en, color }) => {
  const frame = useCurrentFrame();
  const p = tramo(frame, desde, desde + 40);
  if (frame < desde - 10) return <div style={{ height: 232 }} />;
  return (
    <div style={{ width: 920, height: 232 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
        <Texto size={46} peso={800}>{es}</Texto>
        <Texto size={37} color={M.gris}>{en}</Texto>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 12 }}>
        <div style={{ height: 116, width: (v / 27) * 640 * p, background: color }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -4, color }}>{Math.round(v * p)}%</div>
      </div>
    </div>
  );
};

const Rapido: React.FC = () => (
  <Pagina gap={30}>
    <Bi desde={4} titulo size={96} es={<>Si lo comés rápido, es <Ac>el doble</Ac> de probable</>} en="Eating it fast makes it twice as likely" />
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10 }}>
      <Barra desde={45} v={27} es="En menos de 5 segundos" en="Under 5 seconds" color={FRUTILLA} />
      <Barra desde={95} v={13} es="En más de 30 segundos" en="Over 30 seconds" color={FRIO} />
    </div>
    <Bi desde={150} size={44} es="A cuántos les dolió la cabeza, entre 145 estudiantes con la misma porción" en="Share who got a headache, among 145 students given the same portion" />
  </Pagina>
);

// ─── 8. Cómo frenarlo ───────────────────────────────────────────────────────
const TRUCOS = [
  { es: "Sacá lo frío de la boca", en: "Get the cold out of your mouth" },
  { es: "Apoyá la lengua en el paladar", en: "Press your tongue to your palate" },
  { es: "Tomá un sorbo de agua tibia", en: "Sip some lukewarm water" },
  { es: "Seguí con cucharadas chicas", en: "Carry on with small spoonfuls" },
];

const Frenar: React.FC = () => (
  <Pagina gap={26}>
    <Bi desde={4} titulo size={96} es={<>¿Cómo <Ac>cortarlo</Ac>?</>} en="How do you stop it?" />
    <div style={{ width: 920 }}>
      {TRUCOS.map((t, i) => (
        <Aparece key={t.es} desde={30 + i * 32}>
          <div style={{ display: "flex", gap: 28, alignItems: "center", padding: "15px 0", borderTop: `2px solid ${M.linea}` }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, lineHeight: 1, color: FRIO, width: 56 }}>{i + 1}</div>
            <div>
              <Texto size={47} peso={700}>{t.es}</Texto>
              <Texto size={36} color={M.gris}>{t.en}</Texto>
            </div>
          </div>
        </Aparece>
      ))}
    </div>
    <Bi desde={170} size={42} es="Suele irse solo, en segundos o pocos minutos" en="It usually fades in seconds or a few minutes" />
    <Bi desde={225} size={36} tam2={33} es={<><Ac>Consultá</Ac> si el dolor es muy fuerte, no se va o aparece sin nada frío</>} en="See a doctor if it's severe, won't go away, or comes without cold" />
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  return (
    <Pagina gap={26}>
      <Bi desde={0} titulo size={86} es={<>No es tu cerebro: es tu paladar <Ac>pidiendo una pausa</Ac></>} en="It's not your brain: it's your palate asking for a break" />
      <div style={{ width: 920, display: "flex", justifyContent: "center", marginBottom: 34 }}>
        <CaraHelado come={0.15 + 0.12 * Math.sin(frame * 0.08)} hielo={0} alto={300} />
      </div>
      <Bi desde={55} size={46} es="¿Vos lo mordés o vas con cucharita? Contame" en="Do you bite it or use a spoon? Tell me" />
      <Aparece desde={95}>
        <div style={{ display: "flex", gap: 20, width: 920 }}>
          {[["Guardalo", "Save it"], ["Mandáselo al que lo muerde", "Send it to a biter"]].map(([es, en], i) => (
            <div key={es} style={{ fontFamily: SANS, padding: "14px 26px", border: `3px solid ${i ? M.tinta : acento}`, background: i ? "transparent" : acento, color: i ? M.tinta : "#fff" }}>
              <div style={{ fontWeight: 800, fontSize: 36 }}>{es}</div>
              <div style={{ fontWeight: 400, fontSize: 32 }}>{en}</div>
            </div>
          ))}
        </div>
      </Aparece>
      <Aparece desde={125}>
        <Texto size={31} color={M.gris}>Esto no reemplaza la consulta con tu médico.<br />This is not a substitute for medical advice.</Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "nombre", seg: 8, Escena: Nombre },
  { id: "mito", seg: 7, Escena: Mito },
  { id: "mecanismo", seg: 16, Escena: Mecanismo },
  { id: "referido", seg: 11, Escena: Referido },
  { id: "estudio", seg: 11, Escena: Estudio },
  { id: "rapido", seg: 10, Escena: Rapido },
  { id: "frenar", seg: 11, Escena: Frenar },
  { id: "cierre", seg: 9, Escena: Cierre },
];

export const DURACION_HELADO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const BrainFreeze: React.FC = () => (
  <ReelMinimal
    paginas={PAGINAS}
    fps={FPS}
    acento={FRUTILLA}
    etiqueta="Brain freeze"
    categoria="Salud"
    // Música original: scripts/musica_reel.py --paginas 7,8,7,16,11,11,10,11,9 --bpm 104 --transponer 4 --estilo suave
    musica={staticFile("audio/helado-musica.mp3")}
  />
);
