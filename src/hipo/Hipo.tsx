// Reel de 90 s: el hipo, ¿para qué sirve un reflejo "inútil"? Estilo pizarrón, bilingüe (español + inglés).
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Aparece, Emoji, Escribe, FiltroTiza, MANUSCRITA, Pagina, Recuadro, ReelPizarron, Subraya, T, Texto, Trazo, clamp } from "../salud/pizarron";

const FPS = 30;

// ─── Texto en inglés (debajo del español, en celeste) ───────────────────────
const En: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 36, color = T.celeste }) => (
  <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: size, lineHeight: 1.12, color, textAlign: "center", textWrap: "balance", opacity: 0.95 }}>{children}</div>
);

/** Bloque español + inglés que aparece junto */
const Bi: React.FC<{ desde: number; es: React.ReactNode; en: React.ReactNode; size?: number; color?: string; enSize?: number }> = ({ desde, es, en, size = 50, color = T.tiza, enSize }) => (
  <Aparece desde={desde} style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
    <Texto size={size} color={color}>
      {es}
    </Texto>
    <En size={enSize ?? Math.max(34, Math.round(size * 0.7))}>{en}</En>
  </Aparece>
);

/** "HIC!" que salta */
const Hic: React.FC<{ desde: number; size?: number; color?: string }> = ({ desde, size = 120, color = T.amarillo }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const p = interpolate(frame, [desde, desde + 6, desde + 12], [0.4, 1.25, 1], clamp);
  return (
    <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: size, color, transform: `scale(${p}) rotate(-6deg)`, textShadow: `0 0 4px ${color}` }}>HIC!</div>
  );
};

// ─── Dibujo 1: el mecanismo (diafragma + glotis) ────────────────────────────
const PERIODO = 75; // un hipo cada 2,5 s
const Mecanismo: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const t = f < 90 ? -1 : (f - 90) % PERIODO; // los espasmos empiezan cuando terminó de dibujarse
  // diafragma: baja de golpe (0–5) y vuelve despacio (20–60)
  const baja = t < 0 ? 0 : interpolate(t, [0, 5, 22, 60], [0, 1, 1, 0], clamp);
  // glotis: se cierra a los ~35 ms (1 frame) del espasmo
  const cierra = t < 0 ? 0 : interpolate(t, [1, 4, 24, 34], [0, 1, 1, 0], clamp);
  const yDomo = 395 + baja * 85;
  const infla = 1 + baja * 0.07;
  const ang = 35 - cierra * 35;
  return (
    <svg width={760} height={640} viewBox="0 0 760 640" style={{ overflow: "visible" }}>
      <FiltroTiza />
      {/* tráquea */}
      <Trazo d="M350 40 L350 190 M410 40 L410 190" desde={desde} dur={20} ancho={6} />
      {/* glotis (dos cuerdas que se cierran) */}
      {f > 20 && (
        <g filter="url(#tiza)" stroke={T.rosa} strokeWidth={9} strokeLinecap="round">
          <line x1={350} y1={100} x2={350 + 30 * Math.cos((ang * Math.PI) / 180)} y2={100 - 30 * Math.sin((ang * Math.PI) / 180)} />
          <line x1={410} y1={100} x2={410 - 30 * Math.cos((ang * Math.PI) / 180)} y2={100 - 30 * Math.sin((ang * Math.PI) / 180)} />
        </g>
      )}
      {/* pulmones */}
      <g transform={`translate(380 300) scale(${infla}) translate(-380 -300)`}>
        <Trazo d="M350 190 Q300 170 250 210 Q170 270 175 360 Q178 400 230 395 Q300 390 340 370 Q352 290 350 190 Z" desde={desde + 15} dur={30} color={T.rosa} ancho={7} />
        <Trazo d="M410 190 Q460 170 510 210 Q590 270 585 360 Q582 400 530 395 Q460 390 420 370 Q408 290 410 190 Z" desde={desde + 25} dur={30} color={T.rosa} ancho={7} />
      </g>
      {/* diafragma */}
      {f > 55 && (
        <path d={`M120 480 Q380 ${yDomo - 100} 640 480`} stroke={T.amarillo} strokeWidth={14} fill="none" strokeLinecap="round" filter="url(#tiza)" opacity={interpolate(f, [55, 70], [0, 1], clamp)} />
      )}
      {/* flecha de aire entrando */}
      {baja > 0.2 && (
        <g opacity={baja}>
          <path d="M380 -20 L380 60 M362 40 L380 62 L398 40" stroke={T.celeste} strokeWidth={6} fill="none" strokeLinecap="round" filter="url(#tiza)" />
        </g>
      )}
      {f > 60 && (
        <>
          <text x={655} y={470} fontFamily={MANUSCRITA} fontWeight={700} fontSize={36} fill={T.amarillo}>diafragma</text>
          <text x={655} y={508} fontFamily={MANUSCRITA} fontWeight={700} fontSize={30} fill={T.celeste}>diaphragm</text>
          <text x={450} y={92} fontFamily={MANUSCRITA} fontWeight={700} fontSize={36} fill={T.rosa}>glotis</text>
          <text x={450} y={128} fontFamily={MANUSCRITA} fontWeight={700} fontSize={30} fill={T.celeste}>glottis</text>
        </>
      )}
      {cierra > 0.6 && (
        <text x={60} y={110} fontFamily={MANUSCRITA} fontWeight={700} fontSize={84} fill={T.amarillo} transform="rotate(-8 60 110)">HIC!</text>
      )}
    </svg>
  );
};

// ─── Dibujo 2: el circuito del reflejo ──────────────────────────────────────
const Circuito: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  // punto que recorre estómago → tronco → diafragma
  const RUTA: [number, number][] = [[170, 470], [170, 280], [380, 90], [590, 280], [590, 470]];
  const t = f < 70 ? -1 : ((f - 70) % 60) / 60;
  let punto: [number, number] | null = null;
  if (t >= 0) {
    const seg = Math.min(3, Math.floor(t * 4));
    const u = t * 4 - seg;
    const [a, b] = [RUTA[seg], RUTA[seg + 1]];
    punto = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  }
  const etiqueta = (x: number, y: number, es: string, en: string, color: string, d: number) =>
    f > d && (
      <g opacity={interpolate(f, [d, d + 12], [0, 1], clamp)}>
        <text x={x} y={y} textAnchor="middle" fontFamily={MANUSCRITA} fontWeight={700} fontSize={40} fill={color}>{es}</text>
        <text x={x} y={y + 36} textAnchor="middle" fontFamily={MANUSCRITA} fontWeight={700} fontSize={30} fill={T.celeste}>{en}</text>
      </g>
    );
  return (
    <svg width={760} height={660} viewBox="0 0 760 640" style={{ overflow: "visible" }}>
      <FiltroTiza />
      {/* tronco cerebral */}
      <Trazo d="M330 40 Q380 0 430 40 Q450 90 410 120 L350 120 Q310 90 330 40 Z" desde={desde} dur={24} color={T.rosa} ancho={7} />
      {/* estómago */}
      <Trazo d="M120 470 Q110 430 150 420 Q200 410 220 450 Q240 520 180 540 Q120 545 120 470 Z" desde={desde + 10} dur={24} color={T.naranja} ancho={7} />
      {/* diafragma */}
      <Trazo d="M500 500 Q590 420 680 500" desde={desde + 20} dur={20} color={T.amarillo} ancho={12} />
      {/* nervios */}
      <Trazo d="M170 420 L170 280 L330 110" desde={desde + 35} dur={24} color={T.tiza} ancho={5} />
      <Trazo d="M430 110 L590 280 L590 460" desde={desde + 50} dur={24} color={T.tiza} ancho={5} />
      {punto && <circle cx={punto[0]} cy={punto[1]} r={16} fill={T.amarillo} filter="url(#tiza)" />}
      {etiqueta(600, 50, "tronco cerebral", "brainstem", T.rosa, 20)}
      {etiqueta(170, 590, "estómago", "stomach", T.naranja, 30)}
      {etiqueta(590, 590, "diafragma", "diaphragm", T.amarillo, 40)}
      {etiqueta(95, 300, "vago", "vagus", T.tiza, 60)}
      {etiqueta(670, 300, "frénico", "phrenic", T.tiza, 66)}
    </svg>
  );
};

// ─── Dibujo 3: renacuajo respirando por branquias ───────────────────────────
const Renacuajo: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const ola = Math.sin(f / 5) * 26;
  const burbujas = [0, 1, 2].map((i) => {
    if (f < 60) return null;
    const t = ((f - 60 + i * 20) % 60) / 60;
    return <circle key={i} cx={130 - t * 110} cy={250 + Math.sin(t * 6 + i) * 10} r={10 - t * 4} fill="none" stroke={T.celeste} strokeWidth={4} filter="url(#tiza)" opacity={1 - t} />;
  });
  const sale = [0, 1, 2].map((i) => {
    if (f < 60) return null;
    const t = ((f - 60 + i * 20) % 60) / 60;
    return <circle key={i} cx={330 + t * 40} cy={300 + t * 90} r={8} fill="none" stroke={T.celeste} strokeWidth={4} filter="url(#tiza)" opacity={1 - t} />;
  });
  return (
    <svg width={760} height={460} viewBox="0 0 760 460" style={{ overflow: "visible" }}>
      <FiltroTiza />
      {/* cuerpo */}
      <Trazo d="M140 250 Q140 140 280 140 Q420 150 430 250 Q420 350 280 360 Q140 360 140 250 Z" desde={desde} dur={30} color={T.verde} ancho={8} />
      {/* cola que ondula */}
      {f > 20 && <path d={`M425 230 Q520 ${230 + ola} 600 ${235 - ola} Q660 ${240 + ola * 0.6} 720 ${245} M425 270 Q520 ${270 + ola} 600 ${255 - ola} Q660 ${248 + ola * 0.6} 720 ${245}`} stroke={T.verde} strokeWidth={7} fill="none" strokeLinecap="round" filter="url(#tiza)" />}
      {/* ojo y boca */}
      <Trazo d="M215 205 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0" desde={desde + 25} dur={10} color={T.tiza} ancho={6} relleno={T.tiza} />
      <Trazo d="M150 255 Q165 268 180 255" desde={desde + 30} dur={10} color={T.tiza} ancho={6} />
      {/* branquias */}
      <Trazo d="M320 280 Q335 300 320 320 M345 275 Q360 300 345 325 M370 280 Q385 300 370 320" desde={desde + 40} dur={20} color={T.rosa} ancho={6} />
      {burbujas}
      {sale}
      {f > 70 && (
        <g opacity={interpolate(f, [70, 85], [0, 1], clamp)}>
          <text x={40} y={130} fontFamily={MANUSCRITA} fontWeight={700} fontSize={38} fill={T.celeste}>agua entra</text>
          <text x={40} y={166} fontFamily={MANUSCRITA} fontWeight={700} fontSize={30} fill={T.celeste} opacity={0.8}>water in</text>
          <text x={420} y={410} fontFamily={MANUSCRITA} fontWeight={700} fontSize={38} fill={T.rosa}>sale por branquias</text>
          <text x={420} y={446} fontFamily={MANUSCRITA} fontWeight={700} fontSize={30} fill={T.celeste}>out through gills</text>
        </g>
      )}
    </svg>
  );
};

// ─── Dibujo 4: burbuja de aire que sube del estómago del bebé ───────────────
const Eructo: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const t = f < 60 ? 0 : ((f - 60) % 90) / 90;
  const y = 420 - interpolate(t, [0, 0.75], [0, 340], clamp);
  const burp = t > 0.72;
  return (
    <svg width={760} height={520} viewBox="0 0 760 520" style={{ overflow: "visible" }}>
      <FiltroTiza />
      {/* esófago */}
      <Trazo d="M360 40 L360 330 M400 40 L400 330" desde={desde} dur={24} color={T.tiza} ancho={6} />
      {/* estómago lleno de leche */}
      <Trazo d="M360 330 Q300 330 300 400 Q300 500 420 500 Q540 500 540 410 Q540 330 400 330" desde={desde + 15} dur={30} color={T.naranja} ancho={8} />
      {f > 45 && <path d="M310 440 Q420 425 532 440 Q530 495 420 497 Q312 495 310 440 Z" fill={T.tiza} opacity={0.35} filter="url(#tiza)" />}
      {f > 45 && <text x={420} y={485} textAnchor="middle" fontFamily={MANUSCRITA} fontWeight={700} fontSize={32} fill={T.tiza}>leche · milk</text>}
      {/* burbuja de aire */}
      {f > 60 && !burp && <circle cx={380} cy={y} r={30} fill="none" stroke={T.celeste} strokeWidth={6} filter="url(#tiza)" />}
      {/* el diafragma tira hacia abajo y hace vacío */}
      {f > 50 && (
        <g opacity={interpolate(f, [50, 64], [0, 1], clamp)}>
          <path d="M600 220 L600 320 M582 300 L600 322 L618 300" stroke={T.amarillo} strokeWidth={6} fill="none" strokeLinecap="round" filter="url(#tiza)" />
          <text x={560} y={190} fontFamily={MANUSCRITA} fontWeight={700} fontSize={34} fill={T.amarillo}>succión</text>
          <text x={560} y={364} fontFamily={MANUSCRITA} fontWeight={700} fontSize={30} fill={T.celeste}>suction</text>
        </g>
      )}
      {burp && (
        <text x={430} y={60} fontFamily={MANUSCRITA} fontWeight={700} fontSize={74} fill={T.celeste} transform="rotate(-8 430 60)">burp!</text>
      )}
    </svg>
  );
};

// ─── Dibujo 5: onda cerebral después de cada hipo ───────────────────────────
const Ondas: React.FC<{ desde: number }> = ({ desde }) => {
  const frame = useCurrentFrame();
  const f = frame - desde;
  const ancho = 680;
  const avance = interpolate(f, [30, 230], [0, 1], clamp);
  const HIPOS = [0.18, 0.5, 0.82];
  const puntos: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const x = i / 200;
    if (x > avance) break;
    let y = Math.sin(i * 1.7) * 4;
    for (const h of HIPOS) {
      const d = x - h;
      if (d > 0 && d < 0.12) {
        // tres ondas grandes, como en el estudio
        y += Math.sin((d / 0.12) * Math.PI * 3) * 70 * (1 - d / 0.12);
      }
    }
    puntos.push(`${40 + x * ancho},${300 - y}`);
  }
  return (
    <svg width={760} height={420} viewBox="0 0 760 420" style={{ overflow: "visible" }}>
      <FiltroTiza />
      <Trazo d="M40 400 L40 180 M40 300 L730 300" desde={desde} dur={20} color={T.gris} ancho={4} />
      {puntos.length > 1 && <polyline points={puntos.join(" ")} fill="none" stroke={T.rosa} strokeWidth={6} strokeLinejoin="round" filter="url(#tiza)" />}
      {HIPOS.map((h, i) =>
        avance > h ? (
          <text key={i} x={40 + h * ancho} y={120} textAnchor="middle" fontFamily={MANUSCRITA} fontWeight={700} fontSize={46} fill={T.amarillo}>hic!</text>
        ) : null,
      )}
      {f > 20 && (
        <>
          <text x={60} y={395} fontFamily={MANUSCRITA} fontWeight={700} fontSize={32} fill={T.gris}>actividad cerebral</text>
          <text x={430} y={395} fontFamily={MANUSCRITA} fontWeight={700} fontSize={30} fill={T.celeste}>brain activity</text>
        </>
      )}
    </svg>
  );
};

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={26} centro>
    <Hic desde={0} size={150} />
    <Escribe desde={14} size={74} dur={34}>
      Tu cuerpo hace esto desde <Subraya desde={50}>antes de nacer</Subraya>…
    </Escribe>
    <Aparece desde={30}>
      <En size={46}>Your body has done this since before you were born…</En>
    </Aparece>
    <Escribe desde={95} size={80} color={T.amarillo}>
      ¿Y para qué sirve?
    </Escribe>
    <Aparece desde={110}>
      <En size={50}>So what is it for?</En>
    </Aparece>
  </Pagina>
);

// ─── 2. Qué pasa en un hipo ─────────────────────────────────────────────────
const QuePasa: React.FC = () => (
  <Pagina gap={18}>
    <Escribe desde={0} size={76}>
      ¿Qué pasa en un hipo?
    </Escribe>
    <Aparece desde={10}>
      <En size={44}>What happens in a hiccup?</En>
    </Aparece>
    <Mecanismo desde={20} />
    <Bi desde={140} size={48} es="El diafragma se contrae de golpe y la glotis se cierra: ¡hic!" en="The diaphragm spasms and the glottis snaps shut: hic!" />
  </Pagina>
);

// ─── 3. El circuito ─────────────────────────────────────────────────────────
const Disparadores: React.FC = () => (
  <Pagina gap={16}>
    <Escribe desde={0} size={70}>
      Un reflejo con <Subraya desde={24}>circuito propio</Subraya>
    </Escribe>
    <Aparece desde={10}>
      <En size={42}>A reflex with its own circuit</En>
    </Aparece>
    <Circuito desde={20} />
    <Bi desde={170} size={48} es="Lo disparan: comer rápido, gaseosa, risa, nervios" en="Triggers: eating fast, fizzy drinks, laughing, stress" />
  </Pagina>
);

// ─── 4. ¿Inútil? ────────────────────────────────────────────────────────────
const Inutil: React.FC = () => (
  <Pagina gap={30} centro>
    <Escribe desde={0} size={84}>
      ¿Un reflejo <Subraya desde={26} color={T.rosa}>inútil</Subraya>?
    </Escribe>
    <Aparece desde={14}>
      <En size={52}>A useless reflex?</En>
    </Aparece>
    <Bi desde={50} size={50} es="En adultos, parece que no sirve para nada." en="In adults, it seems pointless." />
    <Aparece desde={110}>
      <Recuadro color={T.amarillo} ancho={880}>
        <Texto size={50} color={T.amarillo}>
          Pero los fetos tienen hipo desde la semana 9 de embarazo 🤰
        </Texto>
        <En size={36}>But fetuses hiccup from about week 9 of pregnancy</En>
      </Recuadro>
    </Aparece>
    <Bi desde={170} size={40} color={T.gris} es="Y los bebés prematuros, unos 15 minutos por día." en="Preterm babies: about 15 minutes a day." />
  </Pagina>
);

// ─── 5. Hipótesis 1: el renacuajo ───────────────────────────────────────────
const HipotesisRenacuajo: React.FC = () => (
  <Pagina gap={18}>
    <Aparece desde={0}>
      <Texto size={40} color={T.gris}>
        Hipótesis 1 · Hypothesis 1
      </Texto>
    </Aparece>
    <Escribe desde={6} size={76} color={T.verde}>
      Un eco de los anfibios 🐸
    </Escribe>
    <Aparece desde={16}>
      <En size={44}>An echo of amphibians</En>
    </Aparece>
    <Renacuajo desde={30} />
    <Bi desde={160} size={48} es="El renacuajo toma agua con la glotis cerrada para no mojar sus pulmones. El hipo se le parece mucho." en="Tadpoles gulp water with the glottis shut to keep their lungs dry. A hiccup looks a lot like that." />
  </Pagina>
);

// ─── 6. Hipótesis 2: sacar el aire de la panza ──────────────────────────────
const HipotesisEructo: React.FC = () => (
  <Pagina gap={18}>
    <Aparece desde={0}>
      <Texto size={40} color={T.gris}>
        Hipótesis 2 · Hypothesis 2
      </Texto>
    </Aparece>
    <Escribe desde={6} size={70} color={T.naranja}>
      Sacar el aire al tomar la teta 🍼
    </Escribe>
    <Aparece desde={16}>
      <En size={42}>Getting air out while nursing</En>
    </Aparece>
    <Eructo desde={30} />
    <Bi desde={160} size={48} es="El tirón del diafragma ayudaría a que suba la burbuja y quede lugar para más leche." en="The diaphragm's tug may pull the air bubble up, making room for more milk." />
  </Pagina>
);

// ─── 7. Hipótesis 3: entrenar al cerebro ────────────────────────────────────
const HipotesisCerebro: React.FC = () => (
  <Pagina gap={18}>
    <Aparece desde={0}>
      <Texto size={40} color={T.gris}>
        Hipótesis 3 · Hypothesis 3
      </Texto>
    </Aparece>
    <Escribe desde={6} size={72} color={T.rosa}>
      Un entrenamiento para el cerebro 🧠
    </Escribe>
    <Aparece desde={16}>
      <En size={42}>Training for the brain</En>
    </Aparece>
    <Ondas desde={30} />
    <Bi desde={200} size={48} es="En recién nacidos, cada hipo dispara ondas en el cerebro: así aprendería a manejar la respiración." en="In newborns, each hiccup sparks brain waves that may help it learn to control breathing." />
    <Aparece desde={250}>
      <Texto size={32} color={T.gris}>
        UCL, 2019 · estudio chico (13 bebés) / small study
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 8. Trucos y cuándo consultar ───────────────────────────────────────────
const Trucos: React.FC = () => (
  <Pagina gap={20}>
    <Escribe desde={0} size={70}>
      ¿Y los trucos? 🥄💧😱
    </Escribe>
    <Aparece desde={10}>
      <En size={42}>What about the tricks?</En>
    </Aparece>
    <Bi desde={36} size={48} es="Aguantar la respiración, agua fría, azúcar, un susto: poca evidencia." en="Holding your breath, cold water, sugar, a scare: little evidence." />
    <Bi desde={100} size={48} color={T.verde} es="Casi siempre se va solo en minutos." en="It almost always goes away on its own within minutes." />
    <Aparece desde={160}>
      <Recuadro color={T.rosa} ancho={880}>
        <Texto size={46} color={T.rosa}>
          ⚠️ ¿Dura más de 48 horas? Consultá al médico.
        </Texto>
        <En size={36}>Lasting over 48 hours? See a doctor.</En>
      </Recuadro>
    </Aparece>
  </Pagina>
);

// ─── 9. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={24} centro>
    <Escribe desde={0} size={66} dur={34}>
      Quizás el hipo es un <Subraya desde={30}>recuerdo</Subraya> de cuando eras renacuajo… y bebé.
    </Escribe>
    <Aparece desde={24}>
      <En size={42}>Maybe hiccups are a memory of when you were a tadpole… and a baby.</En>
    </Aparece>
    <Bi desde={90} size={50} color={T.amarillo} es="¿Cuál es tu truco infalible? 👇" en="What's your foolproof trick?" />
    <Aparece desde={140}>
      <Texto size={44}>🔖 Guardalo · 📲 Compartilo</Texto>
      <En size={34}>Save it · Share it</En>
    </Aparece>
    <Aparece desde={180}>
      <Texto size={32} color={T.gris}>
        Esto no reemplaza la consulta con tu médico.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 7, Escena: Gancho },
  { id: "quePasa", seg: 11, Escena: QuePasa },
  { id: "circuito", seg: 10, Escena: Disparadores },
  { id: "inutil", seg: 9, Escena: Inutil },
  { id: "renacuajo", seg: 11, Escena: HipotesisRenacuajo },
  { id: "eructo", seg: 11, Escena: HipotesisEructo },
  { id: "cerebro", seg: 11, Escena: HipotesisCerebro },
  { id: "trucos", seg: 10, Escena: Trucos },
  { id: "cierre", seg: 10, Escena: Cierre },
];

export const DURACION_HIPO_REFLEJO = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const Hipo: React.FC = () => (
  <ReelPizarron
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 7,11,10,9,11,11,11,10,10 --bpm 100 --transponer 5 --estilo suave
    musica={staticFile("audio/hipo-musica.mp3")}
  />
);
