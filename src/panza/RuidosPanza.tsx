// Reel de 90 s: los ruidos de la panza (borborigmos): suenan aunque no tengas hambre. Estilo cómic, bilingüe (español + inglés).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Boton, COMIC, Emoji, K, Pagina, ReelComic, SANS, Sticker, TituloComic, clamp, useRebote } from "../salud/comic";

const FPS = 30;
const AZUL_EN = "#1f3fbf";
const PIEL = "#f0c9a6";
const ROSA_TRIPA = "#ff9fb0";
const LIQUIDO = "#ffd76b";

// ─── Ayudantes ──────────────────────────────────────────────────────────────
/** Aparece con rebote pero reserva su lugar: la página no se corre */
const Ap: React.FC<{ desde: number; children: React.ReactNode; giro?: number; style?: React.CSSProperties }> = ({ desde, children, giro = 0, style }) => {
  const frame = useCurrentFrame();
  const p = useRebote(desde, 11);
  return <div style={{ ...style, transform: `scale(${p}) rotate(${giro}deg)`, visibility: frame < desde ? "hidden" : "visible" }}>{children}</div>;
};

const En: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 30 }) => (
  <div style={{ fontFamily: SANS, fontWeight: 700, fontStyle: "italic", fontSize: size, lineHeight: 1.15, color: AZUL_EN, textWrap: "balance" }}>{children}</div>
);

const Bi: React.FC<{ desde: number; es: React.ReactNode; en: React.ReactNode; color?: string; size?: number; giro?: number; ancho?: number }> = ({
  desde, es, en, color = K.blanco, size = 40, giro = 0, ancho = 920,
}) => (
  <Ap desde={desde} giro={giro}>
    <Sticker color={color} style={{ width: ancho, padding: "16px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.2, textWrap: "balance" }}>{es}</div>
      <En size={Math.max(30, Math.round(size * 0.76))}>{en}</En>
    </Sticker>
  </Ap>
);

const Fila: React.FC<{ desde: number; emoji: string; es: string; en: string; color: string; giro?: number }> = ({ desde, emoji, es, en, color, giro = 0 }) => (
  <Ap desde={desde} giro={giro}>
    <Sticker color={color} style={{ width: 920, padding: "18px 28px", display: "flex", alignItems: "center", gap: 26 }}>
      <Emoji e={emoji} size={92} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.15, textWrap: "balance" }}>{es}</div>
        <En size={32}>{en}</En>
      </div>
    </Sticker>
  </Ap>
);

const Titulo: React.FC<{ desde?: number; es: React.ReactNode; en: React.ReactNode; size?: number }> = ({ desde = 0, es, en, size = 88 }) => (
  <Ap desde={desde}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <TituloComic size={size}>{es}</TituloComic>
      <div style={{ background: K.blanco, border: `4px solid ${K.negro}`, borderRadius: 14, padding: "2px 16px", textAlign: "center" }}>
        <En size={36}>{en}</En>
      </div>
    </div>
  </Ap>
);

const Letrero: React.FC<{ x: number; y: number; size: number; giro?: number; color?: string; escala?: number; children: string }> = ({ x, y, size, giro = 0, color = K.rojo, escala = 1, children }) => (
  <text
    transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}
    textAnchor="middle" fontFamily={COMIC} fontSize={size} letterSpacing={3} fill={color} stroke={K.negro} strokeWidth={size / 9} strokeLinejoin="round" paintOrder="stroke"
  >
    {children}
  </text>
);

// ─── Dibujo 1: persona de frente; la panza vibra ────────────────────────────
const Persona: React.FC<{ x: number; y: number; s?: number; remera: string; pelo: string; mirada?: number; susto?: number; vibra?: number }> = ({
  x, y, s = 1, remera, pelo, mirada = 0, susto = 0, vibra = 0,
}) => {
  const frame = useCurrentFrame();
  const dx = Math.sin(frame * 2.1) * 7 * vibra;
  const g = 1 + Math.sin(frame * 1.3) * 0.05 * vibra;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K.negro} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-120 420 L-118 210 Q-115 130 -45 122 L45 122 Q115 130 118 210 L120 420 Z" fill={remera} />
      <rect x={-26} y={84} width={52} height={50} fill={PIEL} />
      {/* panza */}
      <g transform={`translate(${dx} 300) scale(${g})`}>
        <ellipse rx={92} ry={82} fill={remera} />
        <path d="M-10 12 Q0 26 10 12" fill="none" strokeWidth={6} />
      </g>
      <circle cy={20} r={82} fill={PIEL} />
      <path d="M-84 14 Q-92 -78 0 -80 Q92 -78 84 14 Q58 -34 0 -32 Q-58 -34 -84 14 Z" fill={pelo} />
      {susto > 0 && (
        <g stroke="none" fill={K.rojo} opacity={0.4 * susto}>
          <circle cx={-50} cy={50} r={16} />
          <circle cx={50} cy={50} r={16} />
        </g>
      )}
      {[-30, 30].map((ox) => (
        <g key={ox}>
          <circle cx={ox} cy={22} r={15 + susto * 7} fill={K.blanco} strokeWidth={5} />
          <circle cx={ox + mirada * 8} cy={22} r={7} fill={K.negro} stroke="none" />
        </g>
      ))}
      {susto > 0.5 ? <ellipse cy={68} rx={11} ry={13} fill={K.negro} /> : <path d="M-18 66 L18 66" strokeWidth={6} />}
    </g>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const GRUNIDO = 66; // frame del gruñido (2,2 s): coincide con el sonido
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const susto = interpolate(frame, [GRUNIDO, GRUNIDO + 6], [0, 1], clamp);
  const vibra = interpolate(frame, [GRUNIDO - 2, GRUNIDO + 2, GRUNIDO + 50, GRUNIDO + 66], [0, 1, 1, 0], clamp);
  const golpe = useRebote(GRUNIDO, 7);
  return (
    <Pagina gap={26}>
      <Titulo es="Silencio total… y tu panza:" en="Total silence… and then your belly:" size={96} />
      <svg width={960} height={650} viewBox="0 0 960 650" style={{ overflow: "visible" }}>
        <Persona x={150} y={190} remera={K.celeste} pelo="#5b3a21" mirada={susto} />
        <Persona x={810} y={190} remera={K.lima} pelo="#22222e" mirada={-susto} />
        {[0, 1, 2].map((i) => {
          const r = (frame - GRUNIDO + i * 10) % 30;
          return vibra > 0 ? <circle key={i} cx={480} cy={455} r={110 + r * 7} fill="none" stroke={K.rojo} strokeWidth={9} opacity={(1 - r / 30) * vibra} /> : null;
        })}
        <Persona x={480} y={110} s={1.15} remera={K.naranja} pelo="#a3441f" susto={susto} vibra={vibra} />
        {frame >= GRUNIDO && (
          <Letrero x={480 + Math.sin(frame * 1.9) * 6 * vibra} y={640} size={165} giro={-5} escala={golpe} color={K.amarillo}>¡GRRRUUU!</Letrero>
        )}
      </svg>
      <Bi desde={118} es="Y ni siquiera tenés hambre 🤨" en="And you're not even hungry" size={52} giro={-1.5} color={K.blanco} />
    </Pagina>
  );
};

// ─── 2. El nombre ───────────────────────────────────────────────────────────
const Nombre: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={44} centro>
      <Titulo es="Ese ruido tiene nombre" en="That noise has a name" size={88} />
      <Ap desde={35}>
        <Sticker color={K.amarillo} style={{ padding: "24px 34px", display: "flex" }}>
          {"BORBORIGMO".split("").map((l, i) => (
            <span key={i} style={{ fontFamily: COMIC, fontSize: 146, lineHeight: 1, display: "inline-block", transform: `translateY(${Math.sin(frame / 4 + i * 0.9) * 14}px) rotate(${Math.sin(frame / 5 + i) * 5}deg)` }}>{l}</span>
          ))}
        </Sticker>
      </Ap>
      <Bi desde={65} es={<>Los griegos imitaron el sonido:<br />“bor… bor… bor…” 🏛️</>} en="Borborygmus: the ancient Greeks copied the sound" size={46} giro={-1} />
      <Bi desde={125} es="Es normal: tu tubo digestivo está trabajando" en="It's normal: your gut is at work" color={K.lima} size={46} giro={1} />
    </Pagina>
  );
};

// ─── Dibujo 2: el tubo digestivo ────────────────────────────────────────────
const TRIPA = "M330 392 H590 Q636 392 636 424 Q636 456 590 456 H350 Q304 456 304 488 Q304 520 350 520 H590 Q636 520 636 552 Q636 584 590 584 H350 Q312 584 312 612 Q312 640 350 640 H480";
const Origen: React.FC = () => {
  const frame = useCurrentFrame();
  const activo = interpolate(frame, [95, 110], [0, 1], clamp);
  const o = (d: number) => interpolate(frame, [d, d + 8], [0, 1], clamp);
  const tx = Math.sin(frame * 1.8) * 4 * activo;
  return (
    <Pagina gap={18}>
      <Titulo es="No siempre es el estómago" en="It's not always your stomach" size={82} />
      <svg width={960} height={720} viewBox="0 0 960 720" style={{ overflow: "visible" }}>
        <path d="M250 20 Q210 30 214 110 Q236 330 206 700 L734 700 Q704 330 726 110 Q730 30 690 20 Z" fill={PIEL} stroke={K.negro} strokeWidth={8} strokeLinejoin="round" />
        {/* colon */}
        {[[62, K.negro], [48, "#d98a6a"]].map(([w, c]) => (
          <path key={String(w)} d="M262 650 V390 Q262 334 316 334 H624 Q684 334 684 390 V650" fill="none" stroke={c as string} strokeWidth={w as number} strokeLinejoin="round" />
        ))}
        {/* estómago */}
        <path d="M452 30 V104 Q470 72 540 84 Q640 108 622 208 Q604 292 500 290 Q430 290 398 262 L380 232 Q440 240 446 190 Q428 150 416 110 V30 Z" fill="#ff7f8f" stroke={K.negro} strokeWidth={8} strokeLinejoin="round" />
        {/* intestino delgado */}
        <g transform={`translate(${tx} 0)`}>
          <path d={TRIPA} fill="none" stroke={K.negro} strokeWidth={54} strokeLinecap="round" />
          <path d={TRIPA} fill="none" stroke={activo > 0.5 && frame % 16 < 8 ? K.amarillo : ROSA_TRIPA} strokeWidth={40} strokeLinecap="round" />
        </g>
        <g opacity={o(35)} fontFamily={SANS} fontWeight={800} fontSize={34}>
          <path d="M770 180 H640" stroke={K.negro} strokeWidth={7} />
          <text x={780} y={176} fill={K.negro}>Estómago</text>
          <text x={780} y={214} fill={AZUL_EN} fontStyle="italic" fontSize={30}>stomach</text>
        </g>
        <g opacity={o(95)} fontFamily={SANS} fontWeight={800} fontSize={34} textAnchor="end">
          <path d="M184 488 H300" stroke={K.negro} strokeWidth={7} />
          <text x={176} y={462} fill={K.negro}>Intestino</text>
          <text x={176} y={500} fill={K.negro}>delgado</text>
          <text x={176} y={538} fill={AZUL_EN} fontStyle="italic" fontSize={30}>small</text>
          <text x={176} y={570} fill={AZUL_EN} fontStyle="italic" fontSize={30}>intestine</text>
        </g>
        {activo > 0 && <Letrero x={830} y={530} size={96} giro={8} escala={activo}>¡BLUP!</Letrero>}
      </svg>
      <Bi desde={120} es="Muchas veces el ruido sale del intestino delgado" en="Just as often, it comes from the small intestine" color={K.amarillo} size={42} giro={-1} />
    </Pagina>
  );
};

// ─── Dibujo 3: tubo cortado al medio; una contracción empuja gas y líquido ──
const Tubo: React.FC<{ xc: number; fuerza: number; restos?: boolean; gas?: boolean }> = ({ xc, fuerza, restos = false, gas = true }) => {
  const frame = useCurrentFrame();
  const alto = (x: number) => 118 - 88 * fuerza * Math.exp(-Math.pow((x - xc) / 95, 2));
  const xs = Array.from({ length: 65 }).map((_, i) => i * 15);
  const arriba = xs.map((x) => `${x} ${(190 - alto(x)).toFixed(1)}`);
  const abajo = xs.map((x) => `${x} ${(190 + alto(x)).toFixed(1)}`);
  const luz = `M${arriba.join(" L")} L${[...abajo].reverse().join(" L")} Z`;
  const nivel = xs.map((x) => `${x} ${(212 + Math.sin(x / 45 + frame / 5) * 9 - 26 * fuerza * Math.exp(-Math.pow((x - xc - 150) / 90, 2))).toFixed(1)}`);
  return (
    <svg width={960} height={380} viewBox="0 0 960 380" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="luz-tubo"><path d={luz} /></clipPath>
        <clipPath id="marco-tubo"><rect x={0} y={-60} width={960} height={500} /></clipPath>
      </defs>
      <g clipPath="url(#marco-tubo)">
        <path d={luz} fill="#fff4f0" stroke={K.negro} strokeWidth={64} strokeLinejoin="round" />
        <path d={luz} fill="#fff4f0" stroke={ROSA_TRIPA} strokeWidth={48} strokeLinejoin="round" />
        <path d={luz} fill="#fff4f0" stroke={K.negro} strokeWidth={6} strokeLinejoin="round" />
        <g clipPath="url(#luz-tubo)">
          {gas && <path d={`M${nivel.join(" L")} L960 400 L0 400 Z`} fill={LIQUIDO} stroke={K.negro} strokeWidth={5} />}
          {gas &&
            Array.from({ length: 9 }).map((_, i) => {
              // las burbujas viajan delante de la contracción y se achican al pasar por el cuello
              const x = (i * 113 + frame * 2.2) % 1000 - 20;
              const cerca = Math.exp(-Math.pow((x - xc) / 80, 2)) * fuerza;
              const r = (20 + (i % 3) * 11) * (1 - cerca * 0.62);
              const y = 146 + (i % 4) * 22 + Math.sin(frame / 6 + i * 2) * 7 + cerca * (190 - 160);
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r={r} fill={K.celeste} stroke={K.negro} strokeWidth={5} />
                  <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill={K.blanco} />
                </g>
              );
            })}
          {restos &&
            Array.from({ length: 16 }).map((_, i) => {
              const base = 40 + i * 58;
              const x = Math.max(base, xc + 85 + (i % 5) * 22);
              const rueda = x > base ? frame * 9 : 0;
              return (
                <g key={i} transform={`translate(${x} ${292 - (i % 3) * 16 - (x > base ? (i % 4) * 16 : 0)}) rotate(${rueda + i * 40})`}>
                  <rect x={-13} y={-11} width={26} height={22} rx={6} fill={["#a8703a", K.verde, K.naranja][i % 3]} stroke={K.negro} strokeWidth={4} />
                </g>
              );
            })}
        </g>
        {fuerza > 0.2 &&
          [-1, 1].map((l) => (
            <path key={l} transform={`translate(${xc} ${190 + l * (alto(xc) + 62)}) scale(1 ${-l})`} d="M-18 -78 H18 V-34 H40 L0 0 L-40 -34 H-18 Z" fill={K.rojo} stroke={K.negro} strokeWidth={6} strokeLinejoin="round" opacity={fuerza} />
          ))}
      </g>
    </svg>
  );
};

// ─── 4. Mecanismo ───────────────────────────────────────────────────────────
const Mecanismo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - 95);
  const ciclo = 98;
  const p = (t % ciclo) / ciclo;
  const xc = -120 + p * 1200;
  const fuerza = frame < 95 ? 0 : interpolate(p, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  return (
    <Pagina gap={16}>
      <Titulo es="¿Qué suena ahí adentro?" en="What's making the noise?" size={84} />
      <Bi desde={18} es="Tu intestino es un tubo con líquido y burbujas de gas" en="Your gut is a tube of fluid and gas bubbles" size={42} />
      <div style={{ position: "relative", margin: 0 }}>
        <Tubo xc={xc} fuerza={fuerza} />
        {p > 0.3 && p < 0.75 && (
          <svg width={960} height={380} viewBox="0 0 960 380" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <Letrero x={xc < 540 ? xc + 215 : xc - 215} y={60} size={90} giro={-8} escala={interpolate(p, [0.3, 0.38], [0, 1], clamp)} color={K.amarillo}>¡BLOP!</Letrero>
          </svg>
        )}
      </div>
      <Bi desde={105} es="Los músculos lo aprietan y empujan todo para adelante" en="Muscles squeeze it and push everything along" color={K.lima} size={42} giro={-1} />
      <Bi desde={215} es="El gas y el líquido se mueven… y eso hace ruido 🔊" en="Gas and fluid move… and that makes noise" color={K.amarillo} size={42} giro={1} />
    </Pagina>
  );
};

// ─── 5. Llena vs. vacía ─────────────────────────────────────────────────────
const Bolsa: React.FC<{ llena: boolean }> = ({ llena }) => {
  const frame = useCurrentFrame();
  const n = llena ? 0 : 4;
  return (
    <svg width={440} height={400} viewBox="0 0 440 400" style={{ overflow: "visible" }}>
      {Array.from({ length: n }).map((_, i) => {
        const r = (frame * 2.4 + i * 28) % 112;
        return <ellipse key={i} cx={220} cy={215} rx={140 + r * 0.62} ry={130 + r * 0.62} fill="none" stroke={K.rojo} strokeWidth={10} opacity={1 - r / 112} />;
      })}
      <path d="M190 20 V84 Q214 58 288 72 Q382 100 362 220 Q340 340 214 338 Q120 336 82 292 L62 252 Q142 270 160 204 Q144 150 146 100 V20 Z" fill={llena ? "#ff7f8f" : "#ffd3da"} stroke={K.negro} strokeWidth={9} strokeLinejoin="round" />
      {llena
        ? [["🍞", 205, 300], ["🥕", 290, 300], ["🍝", 215, 215], ["🍗", 305, 210], ["🥔", 255, 145]].map(([e, x, y]) => (
            <text key={e as string} x={x as number} y={y as number} fontSize={80} textAnchor="middle" fontFamily="'Noto Color Emoji'">{e}</text>
          ))
        : [[230, 180, 26], [290, 230, 36], [215, 270, 30], [285, 140, 18]].map(([x, y, r], i) => (
            <circle key={i} cx={x + Math.sin(frame / 5 + i) * 8} cy={y + Math.cos(frame / 6 + i * 2) * 8} r={r} fill={K.celeste} stroke={K.negro} strokeWidth={6} />
          ))}
    </svg>
  );
};

const Volumen: React.FC<{ v: number }> = ({ v }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 90 }}>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ width: 34, height: Math.max(12, 90 * v * (0.65 + 0.35 * Math.sin(frame / 2.5 + i * 1.7))), background: v > 0.5 ? K.rojo : K.verde, border: `4px solid ${K.negro}`, borderRadius: 6 }} />
      ))}
    </div>
  );
};

const Vacia: React.FC = () => (
  <Pagina gap={30}>
    <Titulo es="Vacía suena más fuerte" en="Empty sounds louder" size={90} />
    <div style={{ display: "flex", gap: 40, marginTop: 16 }}>
      {[true, false].map((llena, i) => (
        <Ap key={i} desde={25 + i * 55}>
          <div style={{ width: 440, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Bolsa llena={llena} />
            <Volumen v={llena ? 0.25 : 1} />
            <Sticker color={llena ? K.lima : K.amarillo} style={{ padding: "8px 30px", textAlign: "center" }}>
              <div style={{ fontFamily: COMIC, fontSize: 62, letterSpacing: 2 }}>{llena ? "LLENA" : "VACÍA"}</div>
              <En size={32}>{llena ? "full" : "empty"}</En>
            </Sticker>
          </div>
        </Ap>
      ))}
    </div>
    <Bi desde={140} es={<>La comida amortigua el ruido. Sin ella, retumba. Por eso lo asociamos con el hambre.</>} en="Food muffles the noise. That's why we link it to hunger." size={42} giro={-1} />
  </Pagina>
);

// ─── 6. El servicio de limpieza ─────────────────────────────────────────────
const Limpieza: React.FC = () => {
  const frame = useCurrentFrame();
  const xc = interpolate(frame, [115, 285], [-150, 1080], clamp);
  const fuerza = frame > 113 ? 1 : 0;
  return (
    <Pagina gap={16}>
      <Titulo es="El turno de limpieza" en="The cleaning shift" size={96} />
      <Bi desde={18} es="Entre comidas, tu intestino se barre solo" en="Between meals, your gut sweeps itself clean" size={44} />
      <div style={{ position: "relative", margin: 0 }}>
        <Tubo xc={xc} fuerza={fuerza} restos gas={false} />
        <div style={{ position: "absolute", left: xc - 95, top: 95, opacity: xc > 0 && xc < 900 ? 1 : 0, transform: `rotate(${Math.sin(frame / 3) * 14}deg)` }}>
          <Emoji e="🧹" size={170} />
        </div>
        {[[180, 130], [450, 170], [720, 120]].map(([x, y], i) => (
          <Ap key={i} desde={288 + i * 7} style={{ position: "absolute", left: x, top: y }}>
            <Emoji e="✨" size={110} />
          </Ap>
        ))}
      </div>
      <Bi desde={125} es="Es una onda que lleva los restos hacia el colon, cada 1½ a 4 horas ⏱️" en="A wave moves leftovers to the colon, every 1½ to 4 hours or so" color={K.celeste} size={42} giro={-1} />
      <Bi desde={235} es="Cuando comés, la limpieza se frena" en="When you eat, the cleaning stops" color={K.amarillo} size={42} giro={1} />
    </Pagina>
  );
};

// ─── 7. Sin hambre ──────────────────────────────────────────────────────────
const SinHambre: React.FC = () => (
  <Pagina gap={30}>
    <Titulo es="¿Y si recién comiste?" en="What if you just ate?" size={94} />
    <Fila desde={22} emoji="⚙️" es="Estás digiriendo: el tubo no para" en="You're digesting: the tube keeps moving" color={K.blanco} giro={-1} />
    <Fila desde={62} emoji="🥤" es="Tragaste aire o tomaste algo con gas" en="You swallowed air or had a fizzy drink" color={K.celeste} giro={1} />
    <Fila desde={102} emoji="🫘" es="Comiste porotos, repollo o brócoli" en="You ate beans, cabbage or broccoli" color={K.lima} giro={-1} />
    <Bi desde={150} es="Ruido no es igual a hambre: hambre es sentir hambre" en="Noise isn't hunger. Feeling hungry is." color={K.amarillo} size={46} giro={1} />
  </Pagina>
);

// ─── 8. Bajarle el volumen ──────────────────────────────────────────────────
const Bajar: React.FC = () => (
  <Pagina gap={50} centro>
    <Titulo es="Para bajarle el volumen" en="To turn the volume down" size={92} />
    <Fila desde={20} emoji="🐢" es="Comé despacio: tragás menos aire" en="Eat slowly: you swallow less air" color={K.blanco} giro={-1} />
    <Fila desde={55} emoji="🥤" es="Menos bebidas con gas" en="Fewer fizzy drinks" color={K.rosa} giro={1} />
    <Fila desde={90} emoji="📝" es="Fijate qué comidas te dan más gases" en="Notice which foods give you more gas" color={K.lima} giro={-1} />
  </Pagina>
);

// ─── 9. Cuándo consultar ────────────────────────────────────────────────────
const Alarma: React.FC = () => (
  <Pagina gap={32}>
    <Titulo es="Consultá si el ruido viene con…" en="See a doctor if it comes with…" size={82} />
    <Fila desde={18} emoji="🤕" es="Dolor o hinchazón que no se va" en="Pain or bloating that won't go away" color={K.blanco} giro={-1} />
    <Fila desde={48} emoji="🚽" es="Diarrea o constipación que siguen, o sangre" en="Ongoing diarrhea, constipation, or blood" color={K.amarillo} giro={1} />
    <Bi desde={85} es={<>Dolor fuerte con vómitos, sin poder ir al baño ni largar gases: <b>a la guardia</b> 🚑</>} en="Severe pain, vomiting, can't pass stool or gas: go to the ER" color="#ff8a8a" size={42} />
  </Pagina>
);

// ─── 10. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const vibra = interpolate(frame, [58, 62, 110, 124], [0, 1, 1, 0], clamp);
  return (
    <Pagina gap={28}>
      <Titulo es="Tu panza no se queja: está trabajando" en="Your belly isn't complaining: it's working" size={84} />
      <svg width={960} height={400} viewBox="0 0 960 400" style={{ overflow: "visible" }}>
        <Persona x={480} y={85} s={0.75} remera={K.naranja} pelo="#a3441f" vibra={vibra} />
        {frame >= 58 && <Letrero x={210} y={280} size={110} giro={-10} escala={interpolate(frame, [58, 66], [0, 1], clamp)} color={K.amarillo}>¡GRRR!</Letrero>}
        {frame >= 70 && <text x={760} y={270} fontSize={150} textAnchor="middle" fontFamily="'Noto Color Emoji'">🧹</text>}
      </svg>
      <Bi desde={28} es="¿Cuál fue el peor momento en que te sonó? 👇" en="When was the worst time yours growled?" size={46} color={K.blanco} giro={-1} />
      <div style={{ display: "flex", gap: 24 }}>
        <Boton desde={70} emoji="🔖" texto="GUARDALO" color={K.lima} />
        <Boton desde={80} emoji="📲" texto="COMPARTILO" color={K.celeste} />
      </div>
      <Ap desde={90}>
        <Sticker style={{ padding: "8px 22px", fontSize: 32, fontWeight: 700, textAlign: "center" }}>Esto no reemplaza la consulta con tu médico.</Sticker>
      </Ap>
    </Pagina>
  );
};

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, color: K.violeta, Escena: Gancho },
  { id: "nombre", seg: 8, color: K.celeste, Escena: Nombre },
  { id: "origen", seg: 9, color: K.lima, Escena: Origen },
  { id: "mecanismo", seg: 13, color: K.violeta, Escena: Mecanismo },
  { id: "vacia", seg: 10, color: K.celeste, Escena: Vacia },
  { id: "limpieza", seg: 13, color: K.verde, Escena: Limpieza },
  { id: "sinHambre", seg: 9, color: K.rosa, Escena: SinHambre },
  { id: "bajar", seg: 7, color: K.celeste, Escena: Bajar },
  { id: "alarma", seg: 7, color: K.naranja, Escena: Alarma },
  { id: "cierre", seg: 7, color: K.violeta, Escena: Cierre },
];

export const DURACION_PANZA = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const RuidosPanza: React.FC = () => (
  <ReelComic
    paginas={PAGINAS}
    fps={FPS}
    onomatopeyas={["¡GLUP!", "¡BLUP!", "¡GRRR!", "¡BLOP!", "¡ZAS!", "¡BURP!", "¡SHHH!", "¡OJO!", "¡GRRR!"]}
    // Música original: scripts/musica_reel.py --paginas 7,8,9,13,10,13,9,7,7,7 --bpm 108 --transponer 5 --estilo energico
    // + gruñido sintetizado: scripts/grunido.py --momentos 2.2,18.2,28.1,85
    musica={staticFile("audio/panza-musica.mp3")}
  />
);
