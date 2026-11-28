// Reel de 3 min: colon irritable y el eje intestino–cerebro. Estilo pizarrón.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Aparece, Emoji, Escribe, FiltroTiza, Lista, MANUSCRITA, Pagina, Recuadro, ReelPizarron, Subraya, T, Texto, Trazo, clamp } from "../salud/pizarron";

const FPS = 30;

// ─── Dibujos de tiza ────────────────────────────────────────────────────────
const CEREBRO = "M60 80 C40 40 90 10 130 30 C150 5 210 5 230 30 C270 10 320 40 300 80 C330 110 300 160 260 150 C240 175 190 175 170 155 C140 175 90 170 80 145 C40 150 30 100 60 80 Z";
const SURCOS = ["M110 60 Q130 80 115 105", "M180 40 Q170 80 195 110", "M250 60 Q235 90 255 120", "M140 130 Q170 115 200 135"];
const COLON = "M80 300 L80 90 Q80 55 115 55 L285 55 Q320 55 320 90 L320 290 Q320 320 290 320 L230 320 Q205 320 205 345";
const DELGADO = "M120 110 Q150 95 180 115 T240 112 Q275 125 245 150 T180 155 Q140 150 130 180 T175 210 Q230 205 255 225 T230 268 Q180 280 150 262 T125 230";

const Cerebro: React.FC<{ desde: number; color?: string }> = ({ desde, color = T.rosa }) => (
  <g>
    <Trazo d={CEREBRO} desde={desde} dur={36} color={color} ancho={7} />
    {SURCOS.map((d, i) => (
      <Trazo key={i} d={d} desde={desde + 30 + i * 6} dur={14} color={color} ancho={5} />
    ))}
  </g>
);

const Intestino: React.FC<{ desde: number; color?: string }> = ({ desde, color = T.naranja }) => (
  <g>
    <Trazo d={COLON} desde={desde} dur={40} color={color} ancho={16} />
    <Trazo d={DELGADO} desde={desde + 20} dur={50} color={T.amarillo} ancho={9} />
  </g>
);

// ─── El eje: cerebro arriba, intestino abajo y el nervio vago en el medio ─
const Eje: React.FC = () => {
  const frame = useCurrentFrame();
  const mensajes = (dir: 1 | -1, color: string, desde: number) =>
    Array.from({ length: 4 }).map((_, i) => {
      if (frame < desde) return null;
      const t = ((frame - desde + i * 18) % 72) / 72;
      const y = dir === 1 ? 250 + t * 330 : 580 - t * 330;
      const x = 450 + Math.sin(y / 30) * 18 + (dir === 1 ? -26 : 26);
      return <circle key={`${dir}${i}`} cx={x} cy={y} r={12} fill={color} opacity={0.95} filter="url(#tiza)" />;
    });
  return (
    <svg width={900} height={900} viewBox="0 0 900 900" style={{ overflow: "visible" }}>
      <FiltroTiza />
      <g transform="translate(290 20)">
        <Cerebro desde={10} />
      </g>
      <g transform="translate(250 560) scale(1)">
        <Intestino desde={50} />
      </g>
      {/* nervio vago */}
      <Trazo d="M450 200 Q480 250 450 300 T450 400 T450 500 T450 590" desde={110} dur={40} color={T.tiza} ancho={6} />
      {mensajes(1, T.rosa, 170)}
      {mensajes(-1, T.celeste, 210)}
      {frame > 140 && (
        <text x={500} y={410} fontFamily={MANUSCRITA} fontWeight={700} fontSize={40} fill={T.tiza} opacity={interpolate(frame, [140, 160], [0, 1], clamp)}>
          nervio vago
        </text>
      )}
      {frame > 170 && (
        <text x={60} y={330} fontFamily={MANUSCRITA} fontWeight={700} fontSize={40} fill={T.rosa}>
          ↓ cerebro → intestino
        </text>
      )}
      {frame > 210 && (
        <text x={560} y={520} fontFamily={MANUSCRITA} fontWeight={700} fontSize={40} fill={T.celeste}>
          intestino → cerebro ↑
        </text>
      )}
    </svg>
  );
};

// ─── Medidor de sensibilidad ────────────────────────────────────────────────
const Medidor: React.FC<{ titulo: string; valor: number; color: string; cara: string; lectura: string }> = ({ titulo, valor, color, cara, lectura }) => (
  <Recuadro color={color} ancho={430} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <Texto size={42} color={color}>
      {titulo}
    </Texto>
    <svg width={360} height={60}>
      <FiltroTiza />
      <rect x={6} y={14} width={348} height={34} rx={14} fill="none" stroke={T.tiza} strokeWidth={4} filter="url(#tiza)" />
      <rect x={12} y={20} width={336 * valor} height={22} rx={10} fill={color} opacity={0.85} filter="url(#tiza)" />
    </svg>
    <Emoji e={cara} size={70} />
    <Texto size={38}>{lectura}</Texto>
  </Recuadro>
);

// ─── 1. Gancho ──────────────────────────────────────────────────────────────
const Gancho: React.FC = () => (
  <Pagina gap={30} centro>
    <Aparece desde={0}>
      <Emoji e="😬" size={130} />
    </Aparece>
    <Escribe desde={8} size={86} dur={36}>
      ¿Un examen, una entrevista… y salís corriendo al baño?
    </Escribe>
    <Escribe desde={70} size={70} color={T.amarillo}>
      No es casualidad.
    </Escribe>
  </Pagina>
);

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={30}>
    <Escribe desde={0} size={90}>
      ¿Qué es el <Subraya desde={26}>colon irritable</Subraya>?
    </Escribe>
    <Aparece desde={40}>
      <Texto size={40} color={T.gris}>
        (síndrome de intestino irritable)
      </Texto>
    </Aparece>
    <Aparece desde={80}>
      <Recuadro color={T.celeste}>
        <Texto size={48}>
          Un problema de <Subraya desde={100} color={T.celeste}>comunicación</Subraya> entre el intestino y el cerebro.
        </Texto>
      </Recuadro>
    </Aparece>
    <Aparece desde={190}>
      <Texto size={46}>
        En los estudios el intestino se ve <span style={{ color: T.verde }}>sano</span>… pero <span style={{ color: T.rosa }}>funciona distinto</span>.
      </Texto>
    </Aparece>
    <Aparece desde={300}>
      <Texto size={44} color={T.amarillo}>
        Lo tiene 1 de cada 10 personas, más las mujeres.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 3. Síntomas ────────────────────────────────────────────────────────────
const Sintomas: React.FC = () => (
  <Pagina gap={22}>
    <Escribe desde={0} size={90}>
      Cómo se <Subraya desde={22} color={T.rosa}>siente</Subraya>
    </Escribe>
    <Lista
      items={[
        { marca: "✗", texto: "Dolor o retorcijones que mejoran al ir al baño" },
        { marca: "✗", texto: "Panza hinchada, sobre todo a la tarde" },
        { marca: "✗", texto: "Diarrea, constipación… o las dos, alternando" },
        { marca: "✗", texto: "Gases y sensación de no haber terminado" },
      ]}
      desde={30}
      paso={70}
      color={T.rosa}
      size={46}
    />
    <Aparece desde={330}>
      <Texto size={40} color={T.gris}>
        Va y viene, por épocas.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 4. El eje intestino–cerebro ────────────────────────────────────────────
const EjeEscena: React.FC = () => (
  <Pagina gap={8}>
    <Escribe desde={0} size={82}>
      El eje <Subraya desde={24}>intestino–cerebro</Subraya>
    </Escribe>
    <div style={{ transform: "scale(0.82)", transformOrigin: "top center", height: 740 }}>
      <Eje />
    </div>
    <Aparece desde={280}>
      <Texto size={42}>
        Están conectados por una “autopista” que va y viene: el <span style={{ color: T.amarillo }}>nervio vago</span>.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 5. Doble vía ───────────────────────────────────────────────────────────
const DobleVia: React.FC = () => (
  <Pagina gap={28}>
    <Escribe desde={0} size={84}>
      Una calle de <Subraya desde={22}>doble mano</Subraya>
    </Escribe>
    <Aparece desde={40}>
      <Recuadro color={T.rosa}>
        <Texto size={44} alinear="left">
          🧠 ➜ 🌀 <span style={{ color: T.rosa }}>Del cerebro al intestino:</span> el estrés o los nervios aceleran o frenan el intestino.
        </Texto>
      </Recuadro>
    </Aparece>
    <Aparece desde={170}>
      <Recuadro color={T.celeste}>
        <Texto size={44} alinear="left">
          🌀 ➜ 🧠 <span style={{ color: T.celeste }}>Del intestino al cerebro:</span> lo que pasa en la panza influye en el ánimo y la ansiedad.
        </Texto>
      </Recuadro>
    </Aparece>
    <Aparece desde={320}>
      <Texto size={42} color={T.amarillo}>
        Dato: tu intestino tiene cientos de millones de neuronas. ¡Lo llaman el “segundo cerebro”!
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 6. Intestino hipersensible ─────────────────────────────────────────────
const Sensible: React.FC = () => {
  const frame = useCurrentFrame();
  const v1 = interpolate(frame, [80, 140], [0, 0.3], clamp);
  const v2 = interpolate(frame, [80, 140], [0, 0.9], clamp);
  return (
    <Pagina gap={26}>
      <Escribe desde={0} size={84}>
        Un intestino <Subraya desde={22} color={T.rosa}>hipersensible</Subraya>
      </Escribe>
      <Aparece desde={30}>
        <Texto size={44}>Los mismos gases, la misma comida…</Texto>
      </Aparece>
      <div style={{ display: "flex", gap: 24 }}>
        <Aparece desde={60}>
          <Medidor titulo="Sin colon irritable" valor={v1} color={T.verde} cara="🙂" lectura="“Algo de gases”" />
        </Aparece>
        <Aparece desde={80}>
          <Medidor titulo="Con colon irritable" valor={v2} color={T.rosa} cara="😣" lectura="“¡Me duele!”" />
        </Aparece>
      </div>
      <Aparece desde={200}>
        <Texto size={44}>
          Los nervios del intestino mandan la señal <Subraya desde={220} color={T.rosa}>con el volumen al máximo</Subraya>, y el cerebro la siente como dolor.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 7. Microbiota ──────────────────────────────────────────────────────────
const BACTERIAS = Array.from({ length: 26 }).map((_, i) => ({ x: 110 + ((i * 53) % 200), y: 90 + ((i * 37) % 210), r: (i * 29) % 180, c: [T.verde, T.celeste, T.amarillo, T.rosa][i % 4] }));

const Microbiota: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={20}>
      <Escribe desde={0} size={84}>
        Y tus <Subraya desde={22} color={T.verde}>bacterias</Subraya> también opinan
      </Escribe>
      <svg width={420} height={400} viewBox="0 0 400 380" style={{ overflow: "visible" }}>
        <FiltroTiza />
        <Intestino desde={10} />
        {BACTERIAS.map((b, i) => {
          const op = interpolate(frame, [60 + i * 4, 70 + i * 4], [0, 1], clamp);
          return <rect key={i} x={b.x - 10} y={b.y - 5} width={20} height={10} rx={5} fill={b.c} opacity={op} transform={`rotate(${b.r} ${b.x} ${b.y})`} filter="url(#tiza)" />;
        })}
      </svg>
      <Aparece desde={180}>
        <Texto size={44}>
          Billones de bacterias (la <span style={{ color: T.verde }}>microbiota</span>) ayudan a digerir y “hablan” con el cerebro.
        </Texto>
      </Aparece>
      <Aparece desde={290}>
        <Texto size={40} color={T.amarillo}>
          A veces el colon irritable empieza después de una gastroenteritis.
        </Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 8. El círculo del estrés ───────────────────────────────────────────────
const Circulo: React.FC = () => {
  const frame = useCurrentFrame();
  const pasos = [
    { t: "Estrés 😰", x: 450, y: 70, c: T.rosa },
    { t: "Síntomas 🌀", x: 760, y: 330, c: T.naranja },
    { t: "Preocupación 😟", x: 450, y: 590, c: T.amarillo },
    { t: "Más estrés 😫", x: 140, y: 330, c: T.rosa },
  ];
  return (
    <Pagina gap={10}>
      <Escribe desde={0} size={84}>
        El <Subraya desde={22} color={T.rosa}>círculo</Subraya> que se arma
      </Escribe>
      <svg width={900} height={660} viewBox="0 0 900 660" style={{ overflow: "visible" }}>
        <FiltroTiza />
        <Trazo d="M560 110 Q720 160 740 270" desde={60} dur={20} />
        <Trazo d="M740 390 Q710 520 580 570" desde={130} dur={20} />
        <Trazo d="M320 570 Q180 520 160 390" desde={200} dur={20} />
        <Trazo d="M160 270 Q190 150 340 110" desde={270} dur={20} />
        {[
          [740, 270, 90],
          [580, 570, 160],
          [160, 390, 270],
          [340, 110, 340],
        ].map(([x, y, d], i) =>
          frame > (d as number) ? <circle key={i} cx={x} cy={y} r={9} fill={T.tiza} /> : null,
        )}
        {pasos.map((p, i) => {
          const op = interpolate(frame, [20 + i * 70, 34 + i * 70], [0, 1], clamp);
          return (
            <text key={p.t} x={p.x} y={p.y} textAnchor="middle" fontFamily={MANUSCRITA} fontWeight={700} fontSize={56} fill={p.c} opacity={op}>
              {p.t}
            </text>
          );
        })}
      </svg>
      <Aparece desde={330}>
        <Texto size={42}>Por eso cuidar la cabeza también es tratar la panza.</Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 9. Diagnóstico y señales de alarma ─────────────────────────────────────
const Diagnostico: React.FC = () => (
  <Pagina gap={20}>
    <Escribe desde={0} size={80}>
      ¿Cómo se <Subraya desde={22}>diagnostica</Subraya>?
    </Escribe>
    <Aparece desde={30}>
      <Texto size={44}>Por los síntomas, y descartando otras enfermedades (como la celiaquía).</Texto>
    </Aparece>
    <Aparece desde={110}>
      <Texto size={50} color={T.rosa}>
        ⚠️ Consultá pronto si hay:
      </Texto>
    </Aparece>
    <Lista
      items={[
        { marca: "!", texto: "Sangre en la materia fecal" },
        { marca: "!", texto: "Bajar de peso sin querer, o anemia" },
        { marca: "!", texto: "Fiebre, o diarrea que te despierta de noche" },
        { marca: "!", texto: "Síntomas que empiezan después de los 50" },
        { marca: "!", texto: "Familiares con cáncer de colon o enfermedad inflamatoria" },
      ]}
      desde={140}
      paso={45}
      color={T.rosa}
      size={42}
    />
  </Pagina>
);

// ─── 10. Qué ayuda ──────────────────────────────────────────────────────────
const Ayuda: React.FC = () => (
  <Pagina gap={20}>
    <Escribe desde={0} size={86}>
      Qué <Subraya desde={22} color={T.verde}>ayuda</Subraya>
    </Escribe>
    <Lista
      items={[
        { marca: "✓", texto: "Comer a horario, despacio y sin saltear comidas" },
        { marca: "✓", texto: "Un diario de comidas y síntomas para ver qué te cae mal" },
        { marca: "✓", texto: "Dieta baja en FODMAP, guiada por nutricionista" },
        { marca: "✓", texto: "Fibra soluble (avena, psyllium) de a poco" },
        { marca: "✓", texto: "Moverte: caminar ayuda al intestino" },
        { marca: "✓", texto: "Manejar el estrés: respiración, terapia, hipnosis dirigida al intestino" },
        { marca: "✓", texto: "Medicación según tus síntomas, si tu médico la indica" },
      ]}
      desde={30}
      paso={70}
      color={T.verde}
      size={40}
    />
  </Pagina>
);

// ─── 11. Mitos ──────────────────────────────────────────────────────────────
const MITOS = [
  { m: "“Es todo psicológico”", r: "Es real: el intestino y el cerebro se afectan mutuamente." },
  { m: "“Es por algo que comiste”", r: "La comida puede gatillar síntomas, pero no es la única causa." },
  { m: "“No tiene tratamiento”", r: "No se cura del todo, pero sí mejora mucho." },
];

const Mitos: React.FC = () => (
  <Pagina gap={26}>
    <Escribe desde={0} size={90}>
      <Subraya desde={20} color={T.rosa}>Mitos</Subraya> ✗
    </Escribe>
    {MITOS.map((x, i) => (
      <Aparece key={x.m} desde={30 + i * 140}>
        <Recuadro color={i % 2 ? T.celeste : T.amarillo}>
          <Texto size={44} color={T.gris}>
            <span style={{ textDecoration: "line-through", textDecorationColor: T.rosa, textDecorationThickness: 4 }}>{x.m}</span>
          </Texto>
          <Texto size={44} color={T.verde}>
            ✓ {x.r}
          </Texto>
        </Recuadro>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 12. Cierre ─────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={30} centro>
    <Escribe desde={0} size={88} dur={30}>
      Tu panza y tu cabeza hablan todo el tiempo.
    </Escribe>
    <Escribe desde={50} size={84} color={T.amarillo}>
      Aprendé a escucharlas. 🧠🌀
    </Escribe>
    <Aparece desde={110}>
      <Texto size={46}>🔖 Guardalo · 📲 Compartilo</Texto>
    </Aparece>
    <Aparece desde={140}>
      <Texto size={34} color={T.gris}>
        Esto no reemplaza la consulta con tu médico.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "queEs", seg: 14, Escena: QueEs },
  { id: "sintomas", seg: 16, Escena: Sintomas },
  { id: "eje", seg: 18, Escena: EjeEscena },
  { id: "dobleVia", seg: 16, Escena: DobleVia },
  { id: "sensible", seg: 16, Escena: Sensible },
  { id: "microbiota", seg: 14, Escena: Microbiota },
  { id: "circulo", seg: 14, Escena: Circulo },
  { id: "diagnostico", seg: 16, Escena: Diagnostico },
  { id: "ayuda", seg: 20, Escena: Ayuda },
  { id: "mitos", seg: 16, Escena: Mitos },
  { id: "cierre", seg: 14, Escena: Cierre },
];

export const DURACION_COLON = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const ColonIrritable: React.FC = () => (
  <ReelPizarron
    paginas={PAGINAS}
    fps={FPS}
    // Música original suave: scripts/musica_reel.py --paginas 6,14,16,18,16,16,14,14,16,20,16,14 --bpm 86 --transponer 0 --estilo suave
    musica={staticFile("audio/colon-musica.mp3")}
  />
);
