// Reel de 90 s: por qué se arrugan los dedos en el agua. Estilo acuarela, bilingüe (español + inglés).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { A, Aparece, Defs, Lavado, Mancha, Pagina, Pincel, ReelAcuarela, SANS, SERIF, Texto, Titulo, clamp, suave } from "../salud/acuarela";

const FPS = 30;
const AZUL = "#2f6da8";
const PIEL = "#f3c3a2";
const PIEL_OSCURA = "#b8755a";

const avance = (frame: number, desde: number, dur: number) => interpolate(frame, [desde, desde + dur], [0, 1], { ...clamp, easing: suave });

// ─── Texto bilingüe ─────────────────────────────────────────────────────────
const En: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 36 }) => (
  <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: size, lineHeight: 1.2, color: AZUL, textAlign: "center", textWrap: "balance" }}>{children}</div>
);

const Bi: React.FC<{ desde: number; es: React.ReactNode; en: React.ReactNode; size?: number; titulo?: boolean; color?: string }> = ({ desde, es, en, size = 46, titulo = false, color }) => (
  <Aparece desde={desde} style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
    {titulo ? <Titulo size={size} color={color}>{es}</Titulo> : <Texto size={size} peso={600} color={color}>{es}</Texto>}
    <En size={Math.max(34, Math.round(size * (titulo ? 0.56 : 0.76)))}>{en}</En>
  </Aparece>
);

const Rotulo: React.FC<{ x: number; y: number; es: string; en: string; color: string; op?: number; ancla?: "start" | "middle" | "end" }> = ({ x, y, es, en, color, op = 1, ancla = "middle" }) => (
  <g opacity={op} textAnchor={ancla}>
    <text x={x} y={y} fontFamily={SANS} fontWeight={800} fontSize={34} fill={color}>{es}</text>
    <text x={x} y={y + 36} fontFamily={SERIF} fontStyle="italic" fontSize={31} fill={AZUL}>{en}</text>
  </g>
);

// ─── Dibujo 1: yema que se arruga dentro del agua ───────────────────────────
const YEMA_SURCOS = [
  "M-128 -92 C-104 -40 -138 20 -112 92 S-128 190 -116 236",
  "M-78 -146 C-52 -84 -88 -20 -58 48 S-82 156 -62 226",
  "M-22 -172 C4 -110 -30 -44 -2 22 S-26 136 -4 236",
  "M38 -164 C62 -102 26 -36 54 32 S34 146 52 222",
  "M92 -128 C112 -70 82 -8 106 58 S90 160 104 232",
];
const contornoYema = (p: number) => {
  const pts: string[] = [];
  const R = 175;
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI + (i / N) * Math.PI;
    const r = R - p * 15 * Math.pow(Math.abs(Math.sin(i * 0.21)), 6);
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 1.12).toFixed(1)}`);
  }
  for (let y = 0; y <= 420; y += 10) pts.push(`${(R - p * 13 * Math.pow(Math.abs(Math.sin(y * 0.03)), 6)).toFixed(1)},${y}`);
  for (let y = 420; y >= 0; y -= 10) pts.push(`${(-R + p * 13 * Math.pow(Math.abs(Math.sin(y * 0.03 + 0.6)), 6)).toFixed(1)},${y}`);
  return `M${pts.join(" L")} Z`;
};
const Yema: React.FC<{ p: number }> = ({ p }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d={contornoYema(p)} fill={PIEL} stroke={PIEL_OSCURA} strokeWidth={7} />
    <ellipse cx={-60} cy={-70} rx={70} ry={90} fill="#fff" opacity={0.22 * (1 - p * 0.5)} />
    <path d="M-120 330 Q0 356 120 330" fill="none" stroke={PIEL_OSCURA} strokeWidth={6} opacity={0.7} />
    {YEMA_SURCOS.map((d, i) => {
      const q = interpolate(p, [i * 0.1, i * 0.1 + 0.6], [0, 1], clamp);
      return (
        <g key={i} fill="none">
          <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q} stroke={PIEL_OSCURA} strokeWidth={10} opacity={q > 0 ? 0.75 : 0} />
          <path d={d} transform="translate(11 2)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q} stroke="#fff" strokeWidth={8} opacity={q > 0 ? 0.4 : 0} />
        </g>
      );
    })}
  </g>
);

const ola = (y: number, amp: number, fase: number) => {
  const pts: string[] = [];
  for (let x = 0; x <= 860; x += 20) pts.push(`${x},${(y + Math.sin(x / 70 + fase) * amp).toFixed(1)}`);
  return `M${pts.join(" L")} L860,640 L0,640 Z`;
};
const DedoEnAgua: React.FC<{ desde: number; dur: number; alto: number }> = ({ desde, dur, alto }) => {
  const frame = useCurrentFrame();
  const p = avance(frame, desde, dur);
  return (
    <svg width={(alto * 860) / 560} height={alto} viewBox="0 0 860 560" style={{ overflow: "visible", flexShrink: 0 }}>
      <Defs />
      <defs>
        <clipPath id="pileta-dedos"><ellipse cx={430} cy={290} rx={410} ry={270} /></clipPath>
      </defs>
      <Mancha cx={430} cy={330} r={280} rx={420} color={A.celeste} opacidad={0.4} semilla={3} dur={1} />
      <g clipPath="url(#pileta-dedos)">
        <rect y={410} width={860} height={150} fill={A.celeste} opacity={0.35} />
      </g>
      <clipPath id="corte-yema"><path d="M0 -60 H860 V400 H784 Q640 560 430 560 Q220 560 76 400 H0 Z" /></clipPath>
      <g clipPath="url(#corte-yema)"><g transform="translate(430 215)"><Yema p={p} /></g></g>
      <g clipPath="url(#pileta-dedos)">
      <path d={ola(420, 14, frame / 14)} fill={A.azul} opacity={0.35} />
      <path d={ola(470, 12, -frame / 18 + 2)} fill={A.celeste} opacity={0.5} />
      {[0, 1, 2, 3].map((i) => {
        const t = ((frame + i * 23) % 90) / 90;
        return <circle key={i} cx={[150, 235, 640, 720][i]} cy={550 - t * 110} r={9 + i * 2} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - t} />;
      })}
      </g>
    </svg>
  );
};

// ─── Dibujo 2: esponja que se hincha (el mito) ──────────────────────────────
const Esponja: React.FC = () => {
  const frame = useCurrentFrame();
  const p = avance(frame, 25, 60);
  const sello = avance(frame, 125, 10);
  return (
    <svg width={860} height={520} viewBox="0 0 860 520" style={{ overflow: "visible" }}>
      <Defs />
      <Mancha cx={430} cy={270} r={210} rx={380} color={A.celeste} opacidad={0.35} semilla={2} />
      <g transform={`translate(430 280) scale(${0.8 + p * 0.25})`}>
        <rect x={-220} y={-120} width={440} height={240} rx={46} fill={A.amarillo} stroke="#b98a1e" strokeWidth={7} />
        {[[-150, -60, 22], [-80, 30, 28], [-20, -70, 18], [40, 20, 24], [110, -50, 28], [160, 50, 20], [-160, 60, 17], [-10, 80, 15], [90, 85, 14]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#c79526" opacity={0.75} />
        ))}
      </g>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((frame + i * 13) % 45) / 45;
        const x = 210 + i * 110;
        return frame < 110 ? <path key={i} d={`M${x} ${-10 + t * 130} q-16 26 0 36 q16 -10 0 -36`} fill={A.azul} opacity={1 - t * 0.7} /> : null;
      })}
      {sello > 0 && (
        <g transform={`translate(430 280) rotate(-10) scale(${2 - sello})`} opacity={sello}>
          <rect x={-230} y={-82} width={460} height={164} rx={22} fill={A.papel} opacity={0.93} stroke={A.rojo} strokeWidth={12} />
          <text x={0} y={18} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={104} letterSpacing={10} fill={A.rojo}>MITO</text>
          <text x={0} y={62} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={42} fill={A.rojo}>myth</text>
        </g>
      )}
    </svg>
  );
};

// ─── Dibujo 3: mano con el nervio mediano ───────────────────────────────────
type Dedo = { de: [number, number]; a: [number, number]; w: number; mediano: boolean };
const DEDOS: Dedo[] = [
  { de: [235, 380], a: [165, 225], w: 74, mediano: false },
  { de: [315, 350], a: [285, 125], w: 84, mediano: false },
  { de: [402, 340], a: [405, 85], w: 88, mediano: true },
  { de: [490, 355], a: [525, 130], w: 84, mediano: true },
  { de: [510, 520], a: [680, 365], w: 90, mediano: true },
];
const PALMA = "M205 375 Q220 335 300 335 L480 335 Q540 340 545 410 Q550 500 500 560 Q480 590 480 680 L265 680 Q265 600 235 540 Q200 470 205 375 Z";
const Mano: React.FC = () => {
  const frame = useCurrentFrame();
  const corta = avance(frame, 75, 20);
  const arruga = avance(frame, 120, 60);
  const rot = avance(frame, 175, 15);
  return (
    <svg width={820} height={660} viewBox="0 0 860 700" style={{ overflow: "visible" }}>
      <Defs />
      <Mancha cx={430} cy={370} r={310} rx={400} color={A.celeste} opacidad={0.33} semilla={5} />
      <g strokeLinecap="round" strokeLinejoin="round">
        {DEDOS.map((d, i) => <line key={i} x1={d.de[0]} y1={d.de[1]} x2={d.a[0]} y2={d.a[1]} stroke={PIEL_OSCURA} strokeWidth={d.w + 12} />)}
        <path d={PALMA} fill={PIEL} stroke={PIEL_OSCURA} strokeWidth={12} />
        {DEDOS.map((d, i) => <line key={i} x1={d.de[0]} y1={d.de[1]} x2={d.a[0]} y2={d.a[1]} stroke={PIEL} strokeWidth={d.w} />)}
        <path d={PALMA} fill={PIEL} />
        {/* nervio mediano: amarillo cuando funciona, gris cuando está dañado */}
        {DEDOS.filter((d) => d.mediano).map((d, i) => (
          <path key={i} d={`M375 675 L380 560 Q${(380 + d.de[0]) / 2} 470 ${d.de[0]} ${d.de[1]} L${d.a[0]} ${d.a[1]}`} fill="none" stroke={corta > 0.5 ? "#8d8791" : "#e0a100"} strokeWidth={9} strokeDasharray={corta > 0.5 ? "4 18" : undefined} />
        ))}
        {/* arrugas solo en los dedos con el nervio sano */}
        {DEDOS.filter((d) => !d.mediano).map((d, i) => {
          const ang = (Math.atan2(d.a[1] - d.de[1], d.a[0] - d.de[0]) * 180) / Math.PI + 90;
          return (
            <g key={i} transform={`translate(${d.a[0]} ${d.a[1]}) rotate(${ang})`} fill="none" stroke={PIEL_OSCURA} strokeWidth={5}>
              {[-22, -8, 7, 21].map((x, j) => (
                <path key={j} d={`M${x} ${-24 + Math.abs(x) * 0.5} q8 16 0 32 q-8 16 1 34`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arruga} opacity={arruga > 0 ? 1 : 0} />
              ))}
            </g>
          );
        })}
      </g>
      {corta > 0 && (
        <g transform={`translate(380 575) scale(${2 - corta})`} opacity={corta} stroke={A.rojo} strokeWidth={14} strokeLinecap="round">
          <path d="M-28 -28 L28 28 M28 -28 L-28 28" />
        </g>
      )}
      <Rotulo x={720} y={560} es="nervio dañado" en="damaged nerve" color={A.rojo} op={corta} />
      <Rotulo x={120} y={95} es="se arrugan" en="wrinkled" color={PIEL_OSCURA} op={rot} />
      <Rotulo x={715} y={215} es="quedan lisos" en="stay smooth" color="#5f5965" op={rot} />
    </svg>
  );
};

// ─── Dibujo 4: corte de la piel (poros → nervio → vasos → pliegues) ─────────
const T_AGUA = 20;
const T_NERVIO = 120;
const T_VASOS = 215;
const T_PLIEGUE = 305;
const POROS = [170, 430, 690];
const Corte: React.FC = () => {
  const frame = useCurrentFrame();
  const vaso = avance(frame, T_VASOS, 60);
  const pl = avance(frame, T_PLIEGUE, 60);
  const sup = (x: number) => 190 + pl * (28 + 40 * Math.pow(Math.sin((x * Math.PI) / 172), 2));
  const linea = (dy: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= 860; x += 8) pts.push(`${x},${(sup(x) + dy).toFixed(1)}`);
    return pts.join(" L");
  };
  const anchoVaso = 46 - vaso * 30;
  const nervioOn = frame >= T_NERVIO;
  return (
    <svg width={900} height={620} viewBox="0 0 860 600" style={{ overflow: "visible" }}>
      <Defs />
      <defs>
        <clipPath id="corte-dedos"><rect x={0} y={0} width={860} height={590} rx={34} /></clipPath>
      </defs>
      <g clipPath="url(#corte-dedos)">
        <rect width={860} height={590} fill="#cfe5f4" />
        <path d={`M0,${50 + Math.sin(frame / 14) * 5} Q215,${30 - Math.sin(frame / 14) * 8} 430,50 T860,50 L860,320 L0,320 Z`} fill={A.celeste} opacity={0.55} />
        {/* piel */}
        <path d={`M${linea(0)} L860,600 L0,600 Z`} fill="#f8d9c4" />
        <path d={`M${linea(0)} L${linea(58).split(" L").reverse().join(" L")} Z`} fill={PIEL} />
        <path d={`M${linea(0)}`} fill="none" stroke={PIEL_OSCURA} strokeWidth={8} />
        {/* poros del sudor */}
        {POROS.map((x) => (
          <path key={x} d={`M${x} ${sup(x)} q16 26 0 50 q-16 26 0 50 q16 26 0 46`} fill="none" stroke="#7fb6dd" strokeWidth={13} strokeLinecap="round" />
        ))}
        {/* agua que entra por los poros */}
        {frame > T_AGUA && frame < T_VASOS + 40 && POROS.map((x, i) =>
          [0, 1].map((k) => {
            const t = ((frame - T_AGUA + i * 11 + k * 25) % 50) / 50;
            return <circle key={`${i}-${k}`} cx={x} cy={90 + t * 230} r={12} fill={A.azul} opacity={t > 0.85 ? (1 - t) / 0.15 : 0.9} />;
          }),
        )}
        {/* nervio */}
        <path d="M-20 535 L880 535" stroke={nervioOn ? "#e0a100" : "#c9b98e"} strokeWidth={14} />
        {POROS.map((x, i) => <path key={x} d={`M${x} 535 L${x} ${[415, 430, 446][i]}`} stroke={nervioOn ? "#e0a100" : "#c9b98e"} strokeWidth={9} />)}
        {nervioOn && [0, 1, 2, 3].map((i) => {
          const t = ((frame - T_NERVIO + i * 12) % 48) / 48;
          return <circle key={i} cx={880 - t * 900} cy={535} r={15} fill="#fff3b0" stroke="#e0a100" strokeWidth={6} />;
        })}
        {/* vaso sanguíneo */}
        <path d="M-20 430 Q110 390 215 430 T430 430 T645 430 T880 430" fill="none" stroke="#a92f2c" strokeWidth={anchoVaso + 10} />
        <path d="M-20 430 Q110 390 215 430 T430 430 T645 430 T880 430" fill="none" stroke={A.rojo} strokeWidth={anchoVaso} />
        {/* flechas: la piel se hunde */}
        {pl > 0.1 && [86, 258, 602, 774].map((x) => (
          <path key={x} d={`M${x} 105 l0 70 m-18 -20 l18 22 l18 -22`} fill="none" stroke={A.violeta} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={pl} />
        ))}
      </g>
      <rect width={860} height={590} rx={34} fill="none" stroke={PIEL_OSCURA} strokeWidth={5} />
    </svg>
  );
};

const Paso: React.FC<{ desde: number; hasta: number; n: number; es: React.ReactNode; en: string; color: string }> = ({ desde, hasta, n, es, en, color }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  return (
    <Aparece desde={desde}>
      <Lavado color={color} style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 120, lineHeight: 1, color }}>{n}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          <Texto size={44} peso={700} alinear="left">{es}</Texto>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 35, lineHeight: 1.2, color: AZUL }}>{en}</div>
        </div>
      </Lavado>
    </Aparece>
  );
};

// ─── Dibujo 5: dos fotos, el mismo patrón ───────────────────────────────────
const MismoPatron: React.FC = () => {
  const frame = useCurrentFrame();
  const foto = (x: number, giro: number, desde: number, es: string, en: string) => {
    const p = avance(frame, desde, 16);
    return (
      <g transform={`translate(${x} 270) rotate(${giro}) translate(0 ${(1 - p) * 60})`} opacity={p}>
        <rect x={-185} y={-240} width={370} height={500} rx={10} fill="#fff" stroke="#d8d0c4" strokeWidth={4} />
        <svg x={-160} y={-215} width={320} height={350} viewBox="-230 -240 460 503">
          <rect x={-230} y={-240} width={460} height={503} fill="#cfe5f4" />
          <Yema p={avance(frame, desde + 14, 30)} />
        </svg>
        <Rotulo x={0} y={185} es={es} en={en} color={A.tinta} />
      </g>
    );
  };
  return (
    <svg width={900} height={560} viewBox="0 0 900 560" style={{ overflow: "visible" }}>
      {foto(230, -4, 20, "un día", "one day")}
      {foto(670, 4, 55, "otro día", "another day")}
      <text x={450} y={300} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={110} fill={A.verde} opacity={avance(frame, 105, 14)}>=</text>
    </svg>
  );
};

// ─── Dibujo 6: canaletas del dedo y de la cubierta ──────────────────────────
const CANALES = ["M0 -10 C-50 -60 -70 -110 -120 -150", "M0 -10 C10 -70 -10 -120 5 -205", "M0 -10 C50 -60 70 -110 120 -150", "M0 30 C-60 30 -110 40 -172 20", "M0 30 C60 30 110 40 172 20", "M0 60 C-40 110 -70 140 -115 175", "M0 60 C10 110 -8 150 0 218", "M0 60 C40 110 70 140 115 175"];
const FINES: [number, number][] = [[-120, -150], [5, -205], [120, -150], [-172, 20], [172, 20], [-115, 175], [0, 218], [115, 175]];
const Canaletas: React.FC = () => {
  const frame = useCurrentFrame();
  const goma = avance(frame, 110, 20);
  return (
    <svg width={900} height={560} viewBox="0 0 900 560" style={{ overflow: "visible" }}>
      <Defs />
      <Mancha cx={450} cy={260} r={230} rx={430} color={A.celeste} opacidad={0.38} semilla={6} />
      <g transform="translate(230 255)">
        <ellipse rx={175} ry={215} fill={PIEL} stroke={PIEL_OSCURA} strokeWidth={7} />
        {CANALES.map((d, i) => <path key={i} d={d} fill="none" stroke={A.azul} strokeWidth={17} strokeLinecap="round" opacity={0.75} />)}
        {FINES.map(([x, y], i) => {
          const t = ((frame + i * 9) % 36) / 36;
          return <circle key={i} cx={x * (0.15 + t * 1.2)} cy={20 + (y - 20) * (0.15 + t * 1.2)} r={13} fill="#fff" stroke={A.azul} strokeWidth={6} opacity={t > 0.8 ? (1 - t) / 0.2 : 1} />;
        })}
      </g>
      <g transform="translate(670 255)" opacity={goma}>
        <clipPath id="cubierta-dedos"><rect x={-150} y={-215} width={300} height={430} rx={56} /></clipPath>
        <rect x={-150} y={-215} width={300} height={430} rx={56} fill="#474350" />
        <g clipPath="url(#cubierta-dedos)" fill="none" stroke="#9fcbe8" strokeWidth={16}>
          <path d="M-45 -230 V230 M45 -230 V230" />
          {Array.from({ length: 9 }, (_, i) => {
            const y = -290 + i * 72 + ((frame * 3) % 72);
            return <path key={i} d={`M-45 ${y} L-160 ${y + 46} M45 ${y} L160 ${y + 46}`} />;
          })}
        </g>
      </g>
      <Rotulo x={230} y={520} es="dedo arrugado" en="wrinkled finger" color={PIEL_OSCURA} />
      <Rotulo x={670} y={520} es="cubierta de lluvia" en="rain tyre" color={A.tinta} op={goma} />
    </svg>
  );
};

// ─── Dibujo 7: cuánta fuerza hace falta (esquema, sin escala) ───────────────
const Fuerza: React.FC = () => {
  const barras = [
    { es: "Mojados y lisos", en: "wet, smooth", v: 0.95, c: A.rojo, d: 125 },
    { es: "Mojados y arrugados", en: "wet, wrinkled", v: 0.66, c: A.verde, d: 145 },
    { es: "Secos", en: "dry", v: 0.55, c: A.celeste, d: 165 },
  ];
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 880 }}>
      {barras.map((b) => (
        <Aparece key={b.es} desde={b.d}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: A.tinta }}>{b.es}</span>
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 34, color: AZUL }}>{b.en}</span>
          </div>
          <div style={{ marginTop: 6, height: 44, width: 880 * b.v * avance(frame, b.d + 8, 35), background: b.c, opacity: 0.85, borderRadius: "10px 26px 20px 8px" }} />
        </Aparece>
      ))}
    </div>
  );
};

// ─── Escenas ────────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={32}>
    <Bi desde={-20} titulo size={92} es={<>Tus dedos <Pincel color={A.coral}>no</Pincel> se arrugan por absorber agua</>} en="Your fingers don't wrinkle because they soak up water" />
    <DedoEnAgua desde={5} dur={85} alto={470} />
    <Bi desde={75} titulo size={76} color={A.violeta} es="Los arruga tu sistema nervioso" en="Your nervous system does it" />
  </Pagina>
);

const Mito: React.FC = () => (
  <Pagina gap={40} centro>
    <Bi desde={8} titulo size={82} es="Nos dijeron que la piel se hincha como una esponja" en="We were told skin swells up like a sponge" />
    <Esponja />
    <Bi desde={145} size={50} es="Suena lógico. Pero hay una pista que no cierra…" en="Sounds logical. But one clue doesn't fit…" />
  </Pagina>
);

const Pista: React.FC = () => (
  <Pagina gap={22}>
    <Bi desde={8} titulo size={80} es="La pista estaba en los nervios" en="The clue was in the nerves" />
    <Mano />
    <Bi desde={200} size={46} es={<>Los médicos lo saben desde los años 30: <b>sin nervio sano, no hay arrugas</b></>} en="Doctors have known since the 1930s: no healthy nerve, no wrinkles" />
  </Pagina>
);

const Mecanismo: React.FC = () => (
  <Pagina gap={34}>
    <Bi desde={4} titulo size={80} es="Lo que pasa bajo la piel" en="What happens under your skin" />
    <Corte />
    <Paso desde={T_AGUA} hasta={T_NERVIO} n={1} color={A.azul} es="El agua entra por los poros del sudor" en="Water enters through your sweat pores" />
    <Paso desde={T_NERVIO} hasta={T_VASOS} n={2} color="#c78f00" es="Los nervios dan la orden, sin que lo decidas" en="Nerves give the order, without you deciding" />
    <Paso desde={T_VASOS} hasta={T_PLIEGUE} n={3} color={A.rojo} es="Los vasos sanguíneos se achican" en="Blood vessels narrow" />
    <Paso desde={T_PLIEGUE} hasta={9999} n={4} color={A.violeta} es="La yema pierde volumen y la piel se hunde en pliegues" en="The fingertip loses volume and the skin folds inward" />
  </Pagina>
);

const Patron: React.FC = () => (
  <Pagina gap={36} centro>
    <Bi desde={6} titulo size={82} es="Y se arrugan siempre con el mismo dibujo" en="And they wrinkle in the same pattern every time" />
    <MismoPatron />
    <Bi desde={115} size={42} es="Lo compararon con fotos en un estudio de 2025" en="Compared with photos in a 2025 study" />
  </Pagina>
);

const ParaQue: React.FC = () => (
  <Pagina gap={34} centro>
    <Bi desde={6} titulo size={92} es="¿Y para qué sirve?" en="So what is it for?" />
    <Canaletas />
    <Bi desde={60} titulo size={70} color={A.violeta} es="Para agarrar mejor lo mojado" en="To grip wet things better" />
    <Bi desde={150} size={44} es="La idea: los surcos sacan el agua, como el dibujo de una cubierta" en="The idea: grooves drain water, like tyre treads" />
  </Pagina>
);

const Pruebas: React.FC = () => (
  <Pagina gap={30} centro>
    <Bi desde={6} titulo size={82} es="Lo pusieron a prueba" en="They put it to the test" />
    <Aparece desde={30}>
      <Lavado color={A.celeste}>
        <Texto size={42}><b>2013:</b> con dedos arrugados movieron más rápido las bolitas mojadas. Con las secas, dio igual.</Texto>
        <div style={{ height: 8 }} />
        <En size={35}>Wrinkled fingers moved wet marbles faster. Dry ones: no difference.</En>
      </Lavado>
    </Aparece>
    <Bi desde={105} size={44} es={<><b>2021, unas 500 personas:</b> ¿cuánta fuerza necesitás para agarrar?</>} en="2021, about 500 people: how much grip force do you need?" />
    <Fuerza />
    <Aparece desde={185}><Texto size={31} color={A.gris}>Esquema ilustrativo · Illustrative, not to scale</Texto></Aparece>
  </Pagina>
);

const Duda: React.FC = () => (
  <Pagina gap={44} centro>
    <Bi desde={6} titulo size={88} es="Ojo: no está todo dicho" en="It's not fully settled" />
    <Aparece desde={35}>
      <Lavado color={A.amarillo}>
        <Texto size={46}>Otro estudio, de 2014, con 40 personas, <b>no encontró esa ventaja</b></Texto>
        <div style={{ height: 10 }} />
        <En size={37}>A 2014 study of 40 people found no such advantage</En>
      </Lavado>
    </Aparece>
    <Bi desde={90} size={48} es={<>Que lo hacen los nervios está bien probado. Que sea <i>para</i> agarrar mejor es la hipótesis más fuerte.</>} en="That nerves do it is well established. Better grip as the reason is the leading hypothesis." />
  </Pagina>
);

const Medico: React.FC = () => (
  <Pagina gap={38} centro>
    <Bi desde={6} titulo size={80} es="Tus arrugas también hablan de tus nervios" en="Your wrinkles say something about your nerves" />
    <Bi desde={35} size={44} es="Hay médicos que usan esta prueba para ver cómo funcionan los nervios de la mano" en="Some doctors use this as a test of hand nerve function" />
    <Aparece desde={75}>
      <Lavado color={A.coral}>
        <Texto size={43} peso={700}>¿Un dedo ya no se arruga y además lo sentís dormido o sin fuerza? Consultá.</Texto>
        <div style={{ height: 10 }} />
        <En size={36}>One finger no longer wrinkles and feels numb or weak? See a doctor.</En>
      </Lavado>
    </Aparece>
    <Aparece desde={105}><Texto size={32} color={A.gris}>Esto no reemplaza la consulta con tu médico.</Texto></Aparece>
  </Pagina>
);

const Cierre: React.FC = () => (
  <Pagina gap={38}>
    <Bi desde={4} titulo size={74} es={<>No es que te pasaste de ducha: tu cuerpo te puso <Pincel color={A.celeste}>cubiertas de lluvia</Pincel></>} en="You didn't stay in too long: your body put on rain tyres" />
    <DedoEnAgua desde={0} dur={50} alto={440} />
    <Bi desde={60} size={48} es="¿Sos de los que salen de la pileta hechos una pasa?" en="Do you leave the pool looking like a raisin?" />
    <Aparece desde={95}><Texto size={40} peso={800} color={A.violeta}>Mandáselo a quien vive en la ducha</Texto></Aparece>
  </Pagina>
);

const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "mito", seg: 8, Escena: Mito },
  { id: "pista", seg: 11, Escena: Pista },
  { id: "mecanismo", seg: 15, Escena: Mecanismo },
  { id: "patron", seg: 7, Escena: Patron },
  { id: "para-que", seg: 10, Escena: ParaQue },
  { id: "pruebas", seg: 11, Escena: Pruebas },
  { id: "duda", seg: 8, Escena: Duda },
  { id: "medico", seg: 7, Escena: Medico },
  { id: "cierre", seg: 7, Escena: Cierre },
];

export const DURACION_DEDOS = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const DedosArrugados: React.FC = () => (
  <ReelAcuarela
    paginas={PAGINAS}
    fps={FPS}
    categoria="Salud"
    color={A.azul}
    // Música original: scripts/musica_reel.py --paginas 6,8,11,15,7,10,11,8,7,7 --bpm 100 --transponer 5 --estilo suave
    musica={staticFile("audio/dedos-musica.mp3")}
  />
);
