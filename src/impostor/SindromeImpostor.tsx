// Reel de 90 s: síndrome del impostor. Estilo revista / editorial.
import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Aparece, Bajada, Cita, Emoji, Pagina, R, ReelRevista, Regla, Rubrica, SANS, SERIF, Texto, Titular, clamp, suave } from "../salud/revista";

const FPS = 30;

// ─── 1. Portada ─────────────────────────────────────────────────────────────
const Portada: React.FC = () => {
  const frame = useCurrentFrame();
  const giro = interpolate(frame, [0, 30], [-20, -8], { ...clamp, easing: suave });
  return (
    <Pagina gap={26}>
      <Aparece desde={0}>
        <Rubrica>Informe especial</Rubrica>
      </Aparece>
      <Aparece desde={8}>
        <Titular size={150}>¿Y si se dan cuenta?</Titular>
      </Aparece>
      <div style={{ display: "flex", alignItems: "center", gap: 30, width: 920 }}>
        <div style={{ width: 330, height: 330, borderRadius: "50%", background: R.rojo, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${giro}deg)`, flexShrink: 0 }}>
          <Emoji e="🎭" size={190} />
        </div>
        <Aparece desde={40}>
          <Bajada size={44} color={R.tinta}>
            El síndrome del impostor: por qué tantas personas capaces se sienten <b style={{ fontStyle: "normal", color: R.rojo }}>un fraude</b>.
          </Bajada>
        </Aparece>
      </div>
      <Regla desde={70} />
    </Pagina>
  );
};

// ─── 2. Qué es ──────────────────────────────────────────────────────────────
const QueEs: React.FC = () => (
  <Pagina gap={30}>
    <Aparece desde={0}>
      <Rubrica>Qué es</Rubrica>
    </Aparece>
    <Aparece desde={8}>
      <Titular size={92}>Sentir que no merecés lo que lograste</Titular>
    </Aparece>
    <Aparece desde={40}>
      <Bajada>…y que en cualquier momento alguien va a “descubrirte”.</Bajada>
    </Aparece>
    <Regla desde={70} />
    <Aparece desde={90}>
      <Texto>
        No es una enfermedad ni un diagnóstico: es una <b>forma de pensar</b> sobre uno mismo. Lo describieron las psicólogas Pauline Clance y Suzanne Imes en 1978.
      </Texto>
    </Aparece>
  </Pagina>
);

// ─── 3. Lo que se dice por dentro ───────────────────────────────────────────
const FRASES = ["Tuve suerte.", "Los engañé a todos.", "Cualquiera podría haberlo hecho.", "Si supieran lo poco que sé…"];

const Frases: React.FC = () => (
  <Pagina gap={34}>
    <Aparece desde={0}>
      <Rubrica>Lo que se dice por dentro</Rubrica>
    </Aparece>
    {FRASES.map((f, i) => (
      <Aparece key={f} desde={20 + i * 70}>
        <Cita size={i % 2 ? 58 : 66} color={i % 2 ? R.gris : R.tinta}>
          {f}
        </Cita>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 4. Cuántos lo sienten ──────────────────────────────────────────────────
const Cuantos: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [20, 90], [0, 7], { ...clamp, easing: suave }));
  return (
    <Pagina gap={20}>
      <Aparece desde={0}>
        <Rubrica>En cifras</Rubrica>
      </Aparece>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 340, lineHeight: 0.85, color: R.rojo }}>{n}</div>
        <div style={{ fontFamily: SERIF, fontSize: 70, lineHeight: 1, paddingBottom: 20 }}>de cada 10</div>
      </div>
      <Aparece desde={60}>
        <Bajada color={R.tinta}>personas lo sintieron alguna vez, según se estima.</Bajada>
      </Aparece>
      <Regla desde={100} />
      <Aparece desde={120}>
        <Texto size={42}>Aparece más al empezar una carrera, en el primer trabajo, después de un ascenso, y en quienes son minoría en su ambiente.</Texto>
      </Aparece>
    </Pagina>
  );
};

// ─── 5. El ciclo ────────────────────────────────────────────────────────────
const PASOS = [
  { t: "Llega un desafío", d: "un examen, un proyecto, una presentación" },
  { t: "Ansiedad", d: "“esta vez sí se van a dar cuenta”" },
  { t: "Exceso de preparación… o postergar", d: "estudiar de más o dejar todo para último momento" },
  { t: "Sale bien", d: "pero no lo sentís propio" },
  { t: "“Fue suerte” o “fue el esfuerzo extra”", d: "y el próximo desafío da más miedo" },
];

const Ciclo: React.FC = () => (
  <Pagina gap={14}>
    <Aparece desde={0}>
      <Rubrica>El ciclo del impostor</Rubrica>
    </Aparece>
    {PASOS.map((p, i) => (
      <Aparece key={p.t} desde={20 + i * 60} style={{ width: 920 }}>
        <div style={{ display: "flex", gap: 24, alignItems: "baseline", borderTop: `1px solid ${R.linea}`, paddingTop: 12 }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: R.rojo, width: 60, lineHeight: 1 }}>{i + 1}</div>
          <div>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 44, lineHeight: 1.1 }}>{p.t}</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 36, color: R.gris }}>{p.d}</div>
          </div>
        </div>
      </Aparece>
    ))}
    <Aparece desde={340}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: R.rojo }}>↺ y vuelve a empezar.</div>
    </Aparece>
  </Pagina>
);

// ─── 6. La paradoja ─────────────────────────────────────────────────────────
const Paradoja: React.FC = () => (
  <Pagina gap={30} centro>
    <Aparece desde={0}>
      <Rubrica>La paradoja</Rubrica>
    </Aparece>
    <Aparece desde={10}>
      <Titular size={96}>
        Cuanto más sabés, más <span style={{ color: R.rojo }}>ves lo que te falta</span>.
      </Titular>
    </Aparece>
    <Regla desde={60} />
    <Aparece desde={80}>
      <Texto size={44}>Por eso suele afectar a personas capaces y exigentes. Dudar de vos no prueba que no sepas: muchas veces es señal de que entendés lo complejo que es.</Texto>
    </Aparece>
  </Pagina>
);

// ─── 7. Qué ayuda ───────────────────────────────────────────────────────────
const AYUDA = [
  { t: "Ponerle nombre", d: "saber que existe ya le quita fuerza" },
  { t: "Sentir no es ser", d: "“me siento un fraude” no es lo mismo que “soy un fraude”" },
  { t: "Juntar pruebas", d: "anotá logros, mensajes y devoluciones buenas" },
  { t: "Hablarlo", d: "vas a descubrir que muchos sienten lo mismo" },
  { t: "“Suficientemente bien”", d: "en lugar de perfecto" },
  { t: "Pedir ayuda", d: "no es fallar; y si te limita, la terapia ayuda mucho" },
];

const Ayuda: React.FC = () => (
  <Pagina gap={12}>
    <Aparece desde={0}>
      <Rubrica color={R.verde}>Qué ayuda</Rubrica>
    </Aparece>
    {AYUDA.map((a, i) => (
      <Aparece key={a.t} desde={20 + i * 50} style={{ width: 920 }}>
        <div style={{ borderTop: `1px solid ${R.linea}`, paddingTop: 10 }}>
          <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 42 }}>{a.t}. </span>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: R.gris }}>{a.d}</span>
        </div>
      </Aparece>
    ))}
  </Pagina>
);

// ─── 8. Cierre ──────────────────────────────────────────────────────────────
const Cierre: React.FC = () => (
  <Pagina gap={30} centro>
    <Aparece desde={0}>
      <Cita size={78}>Si te sentís un impostor, probablemente estás creciendo.</Cita>
    </Aparece>
    <Regla desde={50} />
    <Aparece desde={70}>
      <div style={{ display: "flex", gap: 24 }}>
        {["Guardalo", "Compartilo con quien lo necesite"].map((b, i) => (
          <div key={b} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 2, textTransform: "uppercase", padding: "14px 26px", border: `3px solid ${R.tinta}`, background: i ? "transparent" : R.tinta, color: i ? R.tinta : R.papel }}>
            {b}
          </div>
        ))}
      </div>
    </Aparece>
    <Aparece desde={95}>
      <Bajada size={28}>Esto no reemplaza la consulta con un profesional de salud mental.</Bajada>
    </Aparece>
  </Pagina>
);

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "portada", seg: 7, Escena: Portada },
  { id: "queEs", seg: 12, Escena: QueEs },
  { id: "frases", seg: 12, Escena: Frases },
  { id: "cuantos", seg: 10, Escena: Cuantos },
  { id: "ciclo", seg: 14, Escena: Ciclo },
  { id: "paradoja", seg: 10, Escena: Paradoja },
  { id: "ayuda", seg: 14, Escena: Ayuda },
  { id: "cierre", seg: 11, Escena: Cierre },
];

export const DURACION_IMPOSTOR = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const SindromeImpostor: React.FC = () => (
  <ReelRevista
    paginas={PAGINAS}
    fps={FPS}
    categoria="Mente"
    titulo="Síndrome del impostor"
    // Música original suave: scripts/musica_reel.py --paginas 7,12,12,10,14,10,14,11 --bpm 84 --transponer 7 --estilo suave
    musica={staticFile("audio/impostor-musica.mp3")}
  />
);
