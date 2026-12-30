# Reel: choque de trenes en Toledo (28 de octubre de 2026)

Video vertical para Instagram Reels (1080×1920, 30 fps, **3:00 exactos**) hecho con [Remotion](https://www.remotion.dev/).
Explica con motion graphics el choque entre un AVE de Renfe y un tren de Iryo cerca de Urda (Toledo).

## Estructura

| Tiempo | Bloque | Qué se ve |
|---|---|---|
| 0:00–0:06 | Gancho | Fecha y titular |
| 0:06–0:30 | Qué y dónde | Mapa de la línea Madrid–Andalucía con zoom a Urda y los dos trenes |
| 0:30–1:05 | Cómo ocurrió | Recreación esquemática: señales en rojo, trenes detenidos, colisión, vagones por el terraplén |
| 1:05–1:30 | Las cifras | Contadores de fallecidos y heridos, con fecha y fuentes |
| 1:30–2:05 | ¿Por qué? | Las versiones (ministro de Transportes, Bloomberg) y el sello "En investigación" |
| 2:05–2:35 | La respuesta | Emergencias, campaña electoral, protestas |
| 2:35–2:52 | Contexto | El más grave en más de una década; segundo gran choque del año |
| 2:52–3:00 | Cierre | Lazo negro, mensaje a las víctimas y fuentes |

## Uso

```bash
npm install
npm run dev                     # Remotion Studio para previsualizar
npm run render                  # out/accidente-trenes.mp4
npm run render:sin-subtitulos   # out/accidente-trenes-sin-subtitulos.mp4
npm run portada                 # out/portada.png
npm run subtitulos              # out/accidente.srt y out/guion-con-tiempos.txt
```

## Antes de publicar

- **Actualiza las cifras** en `src/accidente/datos.ts` (`fallecidos`, `heridos`, `actualizado`, `fuenteCifras`).
  Las cifras cambiaron mucho durante las primeras horas; el texto de la narración y los subtítulos se actualizan solos.
- **Revisa la causa**: el video la presenta como "en investigación" y atribuye cada versión a quien la dijo.
  Si la investigación oficial publica conclusiones, cambia el bloque `porque` en `src/accidente/guion.ts`.
- La animación del choque es una recreación esquemática (lo dice en pantalla): no representa la posición real de los trenes.

## Editar

- Datos y fuentes: `src/accidente/datos.ts`
- Guion de la voz en off y duración de cada bloque: `src/accidente/guion.ts` (los bloques deben sumar 180 s)
- Escenas: `src/accidente/escenas.tsx` · Mapa: `src/accidente/mapa.tsx` · Estilos y trenes: `src/accidente/graficos.tsx`

El video no lleva audio. Graba la voz en off siguiendo `out/guion-con-tiempos.txt` o el `.srt` (ritmo de unas 140 palabras por minuto) y agrégala con música suave en el editor.
La fuente Inter va incluida en `public/fonts` (licencia SIL OFL), así que no hace falta internet para renderizar.

---

# Reel: Triglicéridos (90 s)

Video vertical (1080×1920, 30 fps, **1:30 exactos**) para público argentino, con el mismo contenido y estilo que el diseño de Canva "Reel 90 s – Triglicéridos".

| Página | Duración | Contenido |
|---|---|---|
| 1. Gancho | 4 s | "En tu análisis dice: Triglicéridos 210. ¿Es mucho?" + análisis de ejemplo |
| 2. Qué son | 10 s | Gota de sangre con grasa |
| 3. Valores | 12 s | Semáforo de rangos, marca "tu 210" en Alto |
| 4. Por qué importan | 12 s | Sin síntomas, corazón, páncreas |
| 5. Qué los sube | 17 s | 5 causas con íconos |
| 6. Cómo bajarlos | 23 s | 5 consejos + "bajar 5–10 % del peso ≈ 20 % menos" |
| 7. Cómo se miden | 7 s | Perfil lipídico, ayuno |
| 8. Cierre | 5 s | "Guardalo para tu próximo análisis" + aviso médico |

```bash
npm run trigliceridos           # out/trigliceridos.mp4
npm run trigliceridos:portada   # out/trigliceridos-portada.png
```

Textos, rangos y duraciones: `src/trigliceridos/datos.ts` · Escenas: `src/trigliceridos/Trigliceridos.tsx` · Íconos: `src/trigliceridos/iconos.tsx`.
**Música:** pista original sintetizada con `scripts/musica_trigliceridos.py` (sin derechos de terceros): acordes F–C–Dm–Bb a 96 BPM, arpegio suave y una campanita en cada cambio de página.
Para regenerarla (por ejemplo, si cambiás las duraciones): `python3 scripts/musica_reel.py` y después
`ffmpeg -i public/audio/trigliceridos-musica.wav -b:a 160k public/audio/trigliceridos-musica.mp3`.
Si preferís música de Instagram, renderizá sin la línea `<Html5Audio>` de `Trigliceridos.tsx`.

---

# Reel: Colesterol (90 s)

Segundo Reel de la serie de salud, para público argentino, en versión **llamativa**: fondo oscuro con manchas de color en movimiento, neón rojo (LDL) y verde (HDL), palabras clave resaltadas, entradas con rebote, destello en cada cambio de página y emojis. Contenido igual al diseño de Canva "Reel 90 s – Colesterol".

| Página | Duración | Contenido |
|---|---|---|
| 1. Gancho | 4 s | "¿Colesterol bueno y colesterol malo? ¿Cuál es cuál?" con LDL/HDL |
| 2. Qué es | 10 s | Arteria animada que se va tapando |
| 3. Bueno vs. malo | 12 s | LDL (malo) y HDL (bueno) |
| 4. Valores | 14 s | Total < 200 · LDL < 100 · HDL > 40 / 50 |
| 5. Por qué importa | 12 s | Sin síntomas, placas, infarto o ACV |
| 6. Qué lo sube | 13 s | 5 causas con íconos |
| 7. Cómo bajarlo | 17 s | 5 consejos + no dejar la medicación |
| 8. Cierre | 8 s | Perfil lipídico, guardar y compartir, aviso médico |

```bash
npm run colesterol            # out/colesterol.mp4
npm run colesterol:portada    # out/colesterol-portada.png
```

Textos y duraciones: `src/colesterol/datos.ts` · Escenas: `src/colesterol/Colesterol.tsx`.
Paleta y emojis: `src/colesterol/datos.ts` (objeto `P`). Los emojis se ven con la fuente de emojis del sistema donde se renderiza.
Música enérgica (118 BPM, bombo, palmas y "whoosh" + golpe en cada cambio de página):

```bash
python3 scripts/musica_reel.py --paginas 4,10,12,14,12,13,17,8 --transponer 2 --bpm 118 --estilo energico \
  --salida public/audio/colesterol-musica.wav
ffmpeg -i public/audio/colesterol-musica.wav -af loudnorm=I=-14:TP=-1.5 -b:a 160k public/audio/colesterol-musica.mp3
```

---

# Reel: Triglicéridos · ¿Mito o verdad? (90 s)

Tercer Reel de la serie, con el estilo llamativo (componentes en `src/salud/pop.tsx`) y **@sebranda** al pie.
Formato de juego: aparece una frase, cuenta regresiva de 3 segundos ("¿Vos qué decís?"), cae el sello ❌ MITO o ✅ VERDAD y la explicación.

| Página | Duración |
|---|---|
| Gancho "¿MITO o VERDAD?" | 4 s |
| Intro "Respondé antes de que aparezca la respuesta" | 6 s |
| 6 frases (flaco, grasa, jugos, síntomas, alcohol, ejercicio) | 12 s cada una |
| Cierre "¿Cuántas acertaste? Contalo en los comentarios" | 8 s |

```bash
npm run mitos            # out/trigliceridos-mitos.mp4
npm run mitos:portada    # out/trigliceridos-mitos-portada.png
```

Frases, veredictos y explicaciones: `src/mitos/datos.ts`. El usuario del pie se cambia en `FIRMA` (`src/salud/pop.tsx`), y vale para este Reel y el del colesterol.
Música: `python3 scripts/musica_reel.py --paginas 4,6,12,12,12,12,12,12,8 --transponer -3 --bpm 122 --estilo energico --salida public/audio/mitos-musica.wav` y convertir con `loudnorm` como el del colesterol.

---

# Reel: Anemia (90 s)

Cuarto Reel de la serie, estilo llamativo y **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| 1. Gancho | 4 s | "¿Siempre cansado? Podría ser anemia" con batería que se descarga |
| 2. Qué es | 10 s | Glóbulos rojos con oxígeno; con anemia desaparece la mitad |
| 3. Síntomas | 14 s | Cansancio, palidez, falta de aire, mareos, manos y pies fríos, corazón acelerado |
| 4. Valores | 12 s | Hemoglobina < 13 (hombres), < 12 (mujeres), < 11 g/dL (embarazadas), criterio OMS · hemograma |
| 5. Causas | 13 s | Poco hierro, sangrados, embarazo, celiaquía, falta de B12 o ácido fólico |
| 6. Hierro | 12 s | Carne roja, hígado y morcilla · pollo y pescado · legumbres · acelga y espinaca |
| 7. Trucos | 17 s | Vitamina C · el mate lejos de las comidas · no tomar hierro por cuenta propia |
| 8. Cierre | 8 s | "Si te sentís así, pedí un hemograma" |

```bash
npm run anemia            # out/anemia.mp4
npm run anemia:portada    # out/anemia-portada.png
```

Textos: `src/anemia/datos.ts` · Escenas: `src/anemia/Anemia.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,10,14,12,13,12,17,8 --transponer 5 --bpm 116 --estilo energico --salida public/audio/anemia-musica.wav` y convertir con `loudnorm`.

---

# Reel: TDAH (3 minutos, estilo cómic)

Quinto Reel de la serie, con un estilo nuevo **cómic / pop art** (`src/salud/comic.tsx`): fondos de color con rayos y trama de puntos, bordes negros gruesos, sombras duras, stickers torcidos, globos de diálogo, sellos "MITO" y una onomatopeya (¡ZAS!, ¡PUM!, ¡BOOM!…) en cada cambio de página. Tipografía Bangers (OFL) en `public/fonts`. **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 5 s | "¿Empezás 10 cosas y no terminás ninguna?" con pendientes "¡A medias!" |
| Qué es | 15 s | Sigla T-D-A-H, "una forma diferente en que funciona el cerebro", "no es falta de ganas" |
| ¿Es común? | 12 s | Grilla de 100: 5 de cada 100 chicos, 2 a 3 de cada 100 adultos |
| 3 formas | 18 s | Inatento · hiperactivo-impulsivo · combinado |
| Distracción | 18 s | 5 señales de inatención |
| Hiperactividad e impulsividad | 18 s | 4 señales |
| En adultos | 18 s | 4 señales + "en mujeres suele pasar desapercibido" |
| Mitos | 22 s | Falta de voluntad · crianza · solo chicos · disciplina |
| Diagnóstico | 15 s | Profesional, entrevistas, desde la infancia, sin análisis de sangre |
| Tratamiento | 17 s | Entenderlo · terapia · apoyo · medicación si se indica |
| Tips | 14 s | Pasos chicos · alarmas · listas · moverse y dormir bien |
| Cierre | 8 s | "¿Te identificaste? Consultá con un profesional" |

```bash
npm run tdah             # out/tdah.mp4 (con --crf=24 para que pese ~45 MB)
npm run tdah:portada     # out/tdah-portada.png
```

Textos: `src/tdah/datos.ts` · Escenas: `src/tdah/Tdah.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 5,15,12,18,18,18,18,22,15,17,14,8 --transponer 7 --bpm 126 --estilo energico --salida public/audio/tdah-musica.wav` y convertir con `loudnorm`.

## TDAH en 90 segundos (versión corta)

Composición `Tdah90` (`src/tdah/Tdah90.tsx`): mismo estilo cómic y escenas del Reel de 3 minutos, resumido en 8 páginas:
gancho (5 s) · qué es (12 s) · ¿es común? (8 s) · señales (16 s) · en adultos (12 s) · mitos (14 s) · diagnóstico y tratamiento (15 s) · cierre (8 s).

```bash
npm run tdah90           # out/tdah-90s.mp4
```

Música: `python3 scripts/musica_reel.py --paginas 5,12,8,16,12,14,15,8 --transponer 4 --bpm 128 --estilo energico --salida public/audio/tdah90-musica.wav` y convertir con `loudnorm`.

---

# Reel: Hipertiroidismo (90 s, estilo neón)

Estilo neón de la serie (`src/salud/pop.tsx`) y **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | Velocímetro que se va al rojo: "¿Corazón a mil, nervios y bajás de peso sin hacer dieta? Podría ser la tiroides" |
| Qué es | 12 s | La "mariposa" del cuello que regula el motor del cuerpo; en el hiper fabrica hormonas de más |
| Síntomas | 16 s | 9 tarjetas: palpitaciones, peso, nervios, temblor, calor, sueño, baño, debilidad, ojos saltones |
| Hiper vs. hipo | 12 s | Todo se acelera vs. todo se enlentece |
| Causas | 12 s | Graves, nódulos, tiroiditis, exceso de medicación · más frecuente en mujeres |
| Diagnóstico | 12 s | Análisis de sangre: TSH baja, T4 libre alta · por qué la TSH baja · ecografía u otros estudios |
| Tratamiento | 14 s | Medicamentos, yodo radiactivo, cirugía · lo decide el endocrinólogo · sin tratar: arritmias y huesos frágiles |
| Cierre | 8 s | "Si te sentís así, pedí un análisis de tiroides" |

```bash
npm run hipertiroidismo     # out/hipertiroidismo.mp4
```

Textos: `src/hipertiroidismo/datos.ts` · Escenas: `src/hipertiroidismo/Hipertiroidismo.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,16,12,12,12,14,8 --transponer -5 --bpm 120 --estilo energico --salida public/audio/hipertiroidismo-musica.wav` y convertir con `loudnorm`.

---

# Reel: Hipotiroidismo (90 s, estilo neón)

Contracara del Reel de hipertiroidismo; reutiliza sus piezas (mariposa, tarjetas de síntomas, "hiper vs. hipo" y hormonas), exportadas desde `src/hipertiroidismo/Hipertiroidismo.tsx`. **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | 🐢 + barra de carga que no avanza: "¿Cansancio, frío y subís de peso sin explicación? Podría ser la tiroides" |
| Qué es | 12 s | La mariposa del cuello se apaga y late lento (💤): fabrica hormonas de menos |
| Síntomas | 16 s | 9 tarjetas: cansancio, peso, frío, piel seca, pelo, constipación, ánimo, memoria, corazón lento |
| Hipo vs. hiper | 12 s | Todo se enlentece vs. todo se acelera |
| Causas | 12 s | Hashimoto, cirugía o yodo radiactivo, medicamentos, posparto · más frecuente en mujeres · pesquisa neonatal |
| Diagnóstico | 12 s | TSH alta, T4 libre baja |
| Tratamiento | 14 s | Levotiroxina una vez por día, en ayunas, lejos del mate y el café · controles · no dejarla sin consultar |
| Cierre | 8 s | "Si te sentís así, pedí un análisis de tiroides" |

```bash
npm run hipotiroidismo     # out/hipotiroidismo.mp4
```

Textos: `src/hipotiroidismo/datos.ts` · Escenas: `src/hipotiroidismo/Hipotiroidismo.tsx`.
Música (más lenta, 104 BPM): `python3 scripts/musica_reel.py --paginas 4,12,16,12,12,12,14,8 --transponer 0 --bpm 104 --estilo energico --salida public/audio/hipotiroidismo-musica.wav` y convertir con `loudnorm`.

---

# Reel: Arritmia (90 s, estilo neón)

Estilo neón de la serie y **@sebranda** al pie. Incluye un electrocardiograma animado (`Ecg` en `src/arritmia/Arritmia.tsx`) con ritmos normal, rápido, lento, irregular y fibrilación.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | Corazón que salta + electro irregular: "¿Sentiste que el corazón se salta un latido?" |
| Qué es | 14 s | 4 electros: normal (60 a 100 lpm), muy rápido, muy lento, irregular |
| Síntomas | 12 s | Palpitaciones, mareos, falta de aire, cansancio, dolor de pecho, desmayos · algunas no dan síntomas |
| Fibrilación auricular | 12 s | La más común, más frecuente después de los 60 · riesgo de coágulos y ACV |
| Causas | 14 s | Presión alta y corazón, tiroides, café o energizantes, alcohol y tabaco, estrés y dormir poco |
| Tomate el pulso | 12 s | Dos dedos en la muñeca, contar 30 s, multiplicar por 2 |
| Diagnóstico y tratamiento | 12 s | Electrocardiograma, Holter · hábitos, medicamentos, procedimientos o marcapasos |
| Cierre | 10 s | "Llamá al 107 o al 911 si…", "si notás el pulso raro, consultá" |

```bash
npm run arritmia     # out/arritmia.mp4
```

Textos: `src/arritmia/datos.ts` · Escenas: `src/arritmia/Arritmia.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,14,12,12,14,12,12,10 --transponer 3 --bpm 112 --estilo energico --salida public/audio/arritmia-musica.wav` y convertir con `loudnorm`.

---

# Reel: Jesús de Miguel (3 minutos, estilo sobrio)

Homenaje e información sobre la muerte del delantero del CD Tenerife tras un choque en el partido contra el FC Andorra (Segunda División, jornada 12). Estilo sobrio propio (`src/tenerife/JesusDeMiguel.tsx`): fondo oscuro con azul y blanco, crespón negro, fundidos lentos, sin destellos. Música suave en tono menor. **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Portada | 8 s | Crespón, nombre, 1996–2026, delantero del CD Tenerife |
| Qué pasó | 25 s | Cronología del partido hasta el traslado al Hospital de La Candelaria |
| En el hospital | 18 s | UCI, partes del club, fallecimiento el martes 3 de noviembre |
| Quién era | 30 s | Nacimiento, Castellón (88 partidos, 25 goles), llegada al Tenerife y ascenso |
| Lo que se sabe y lo que no | 25 s | Hechos confirmados vs. causa exacta y diagnóstico sin confirmar |
| Homenajes | 30 s | Minuto de silencio, Real Madrid, UEFA, mensajes |
| Por qué importa saber RCP | 30 s | Llamar a emergencias, RCP, desfibrilador |
| Cierre | 14 s | "Descansá en paz, Jesús", fuentes y fecha de los datos |

**Antes de publicar:** revisá los datos en `src/tenerife/datos.ts` contra la información oficial más reciente (la causa de la muerte no estaba confirmada al 4 de noviembre de 2026). No afirmes una causa hasta que la confirme una fuente oficial.

```bash
npm run tenerife     # out/jesus-de-miguel.mp4
```

Música: `python3 scripts/musica_reel.py --paginas 8,25,18,30,25,30,30,14 --bpm 72 --transponer -2 --menor --estilo suave --salida public/audio/tenerife-musica.wav` y convertir con `loudnorm=I=-18`.

---

# Reel: Pies hinchados (90 s, estilo neón)

Estilo neón de la serie y **@sebranda** al pie. Incluye un pie que se hincha y la animación de la "prueba del dedo" (fóvea).

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | Pie que se infla: "¿Llegás a la noche con los pies como globos?" |
| Por qué se hinchan | 12 s | Líquido que baja por la gravedad: edema |
| La prueba del dedo | 12 s | Apretar 5 segundos y ver si queda un hoyito |
| Lo más común | 14 s | Horas de pie o sentado, viajes, calor, sal, embarazo |
| Algo más | 14 s | Corazón, riñones, hígado, várices, tiroides, medicamentos |
| Urgente si | 14 s | Una pierna con dolor/calor/rojo (trombosis), falta de aire (107/911), embarazada con dolor de cabeza |
| Qué ayuda | 12 s | Piernas en alto, moverse, menos sal, agua, medias si las indica el médico |
| Cierre | 8 s | "Si se repite seguido, consultá a tu médico" |

```bash
npm run pies     # out/pies-hinchados.mp4
```

Textos: `src/pies/datos.ts` · Escenas: `src/pies/Pies.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,12,14,14,14,12,8 --transponer 1 --bpm 108 --estilo energico --salida public/audio/pies-musica.wav` y convertir con `loudnorm`.

---

# Reel: Presión arterial (90 s, estilo neón)

Estilo neón de la serie y **@sebranda** al pie, con un tensiómetro digital animado.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | Tensiómetro con "¿?": "No duele. No avisa. ¿Sabés cuánto tenés de presión?" |
| Los dos números | 12 s | 120/80: máxima (cuando late) y mínima (cuando descansa) |
| Valores | 14 s | Normal < 120/80 · vigilar 120/80–139/89 · alta ≥ 140/90 · la meta la define el médico |
| Enemiga silenciosa | 10 s | 1 de cada 3 adultos en el mundo (OMS) · sin síntomas · infarto, ACV, riñones |
| Cómo medirla bien | 16 s | 6 pasos: reposo, sin café ni cigarrillo, postura, brazo, no hablar, 2 mediciones |
| Qué ayuda | 14 s | Menos sal, moverse, peso, alcohol y cigarrillo, no dejar la medicación |
| Urgencias | 12 s | Presión muy alta + síntomas de alarma: 107 o 911 |
| Cierre | 8 s | "Medite la presión aunque te sientas bien" |

```bash
npm run presion     # out/presion-arterial.mp4
```

Textos y valores: `src/presion/datos.ts` (umbral de 140/90 según OMS y guías europeas y argentinas; algunas guías usan 130/80).
Música: `python3 scripts/musica_reel.py --paginas 4,12,14,10,16,14,12,8 --transponer -1 --bpm 114 --estilo energico --salida public/audio/presion-musica.wav` y convertir con `loudnorm`.

---

# Reel: Ansiedad (3 minutos, estilo calma)

Estilo nuevo **calma** (`src/salud/calma.tsx`): fondo pastel que cambia de color despacio, burbujas suaves, tarjetas blancas redondeadas, fundidos lentos y sin destellos. Música tranquila. **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 6 s | Pensamientos que dan vueltas: "¿Tu cabeza no para nunca?" |
| Qué es | 20 s | La alarma natural del cuerpo; el problema es cuando queda prendida |
| Cuándo es un problema | 16 s | Intensa, duradera, sin motivo, te frena · los trastornos de ansiedad son los más frecuentes (OMS) |
| En el cuerpo | 18 s | 8 síntomas físicos |
| En la mente | 16 s | 5 síntomas mentales |
| Ataque de pánico | 22 s | Qué se siente · curva "pico en minutos y pasa" · consultar la primera vez, 107/911 con dolor de pecho |
| Respirá conmigo | 28 s | Respiración guiada: inhalar 4, exhalar 6, dos ciclos con círculo que crece y se achica |
| 5-4-3-2-1 | 18 s | Técnica para volver al presente |
| Día a día | 16 s | Moverse, dormir, menos café y alcohol, límite a pantallas, hablar con alguien |
| Pedir ayuda | 12 s | Terapia; medicación si la indica un profesional |
| Cierre | 8 s | "No estás solo ni sola" + línea de ayuda 135 / (011) 5275-1135 |

```bash
npm run ansiedad     # out/ansiedad.mp4
```

Textos y línea de ayuda: `src/ansiedad/datos.ts` · Escenas: `src/ansiedad/Ansiedad.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 6,20,16,18,16,22,28,18,16,12,8 --bpm 72 --transponer 2 --estilo suave --salida public/audio/ansiedad-musica.wav` y convertir con `loudnorm=I=-18`.

---

# Reel: El papel que llega a la Luna (90 s, estilo cuaderno)

Curiosidad matemática con un estilo nuevo **cuaderno**: hoja rayada con margen rojo, letra manuscrita Caveat (OFL, en `public/fonts`), resaltado con fibrón y notas pegadas. **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 5 s | "¿Cuántas veces tenés que doblar un papel para llegar a la Luna?" |
| La hoja | 6 s | 0,1 mm, como un pelo |
| ¿Qué es un doblez? | 8 s | Hoja que se dobla por la mitad dos veces: 1 → 2 → 4 capas |
| Duplica | 12 s | Pila de capas: 1 → 2 → 4 → 8 → 16 |
| Escalada | 30 s | Contador de dobleces y grosor; el fondo pasa del cuaderno al cielo y al espacio; hitos: libro, casa, edificio, rascacielos, aviones, espacio, Luna |
| La Luna | 8 s | 42 dobleces ≈ 439.805 km; la Luna está a unos 384.400 km |
| En la vida real | 10 s | 7 u 8 dobleces; récord de 12 (Britney Gallivan, 2002) |
| La idea | 6 s | Crecimiento exponencial |
| Cierre | 5 s | "¿Lo sabías? Mandáselo a alguien que no lo crea" |

```bash
npm run papel     # out/papel-luna.mp4
```

Datos e hitos: `src/papel/datos.ts` (grosor de la hoja, distancia a la Luna, comparaciones) · Escenas: `src/papel/Papel.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 5,6,8,12,30,8,10,6,5 --transponer 5 --bpm 104 --estilo energico --salida public/audio/papel-musica.wav` y convertir con `loudnorm=I=-15`.

---

# Reel: ¿Qué es un ataque de pánico? (3 minutos, estilo calma)

Hermano del Reel de ansiedad: mismo estilo **calma** y reutiliza la curva de la "ola" y la respiración guiada (exportadas desde `src/ansiedad/Ansiedad.tsx`). **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 6 s | Corazón que late cada vez más rápido (72 → 150 latidos/min) |
| Qué es | 18 s | Miedo intenso de golpe, a veces sin aviso; le puede pasar a cualquiera |
| Qué se siente | 20 s | 10 síntomas del cuerpo y la mente |
| La ola | 16 s | Pico en unos 10 minutos y baja; el ataque en sí no hace daño |
| Por qué pasa | 16 s | La alarma del cuerpo se dispara sin peligro real; adrenalina; desencadenantes |
| Círculo del miedo | 18 s | Síntoma → pensamiento catastrófico → más miedo → más síntomas |
| Qué hacer | 26 s | 5 pasos para el momento |
| Respirá conmigo | 24 s | Respiración guiada: inhalar 4, exhalar 6 |
| Si le pasa a alguien | 16 s | Cómo acompañar |
| Tratamiento | 10 s | Terapia, medicación si la indica un profesional |
| Cierre | 10 s | 107/911 si es la primera vez o hay dolor de pecho · "Va a pasar" |

```bash
npm run panico     # out/ataque-de-panico.mp4
```

Textos: `src/panico/datos.ts` · Escenas: `src/panico/Panico.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 6,18,20,16,16,18,26,24,16,10,10 --bpm 70 --transponer -3 --estilo suave --salida public/audio/panico-musica.wav` y convertir con `loudnorm=I=-18`.

---

# Reel: Migraña (90 s, estilo calma)

Estilo **calma** (colores suaves y sin destellos) y **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | Cabeza que late despacio: "¿Te duele tanto la cabeza que hasta la luz te molesta?" |
| Qué es | 12 s | Enfermedad neurológica, no un dolor común · crisis de 4 a 72 h · 3 veces más en mujeres |
| Síntomas | 12 s | Dolor que late de un lado, náuseas, luz, ruidos, olores, empeora al moverse |
| El aura | 12 s | Zigzag animado: luces, zigzags o manchas antes del dolor |
| Qué la dispara | 14 s | Estrés, sueño, saltear comidas, menstruación, alcohol, poca agua |
| Qué ayuda | 14 s | Oscuridad y silencio, frío, medicación temprana, diario de crisis · ojo con el exceso de analgésicos |
| Urgente si | 14 s | Peor dolor de golpe, fiebre y nuca rígida, problemas para hablar o debilidad, golpe en la cabeza · 107/911 |
| Cierre | 8 s | "La migraña tiene tratamiento: consultá a un neurólogo" |

```bash
npm run migrana     # out/migrana.mp4
```

Textos: `src/migrana/datos.ts` · Escenas: `src/migrana/Migrana.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,12,12,14,14,14,8 --bpm 74 --transponer 6 --estilo suave --salida public/audio/migrana-musica.wav` y convertir con `loudnorm=I=-18`.

---

# Reel: Diabetes y glucosa (3 minutos, estilo neón)

Estilo neón de la serie de análisis y **@sebranda** al pie. Animación central: la insulina como **llave** que abre la célula para que entre la glucosa; en la diabetes la llave falla y la glucosa se acumula en la sangre.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 6 s | 🥤🚽😴 "¿Mucha sed, vas al baño a cada rato y estás siempre cansado?" |
| Glucosa | 16 s | El azúcar de la sangre, combustible del cuerpo; comidas que se convierten en glucosa |
| Insulina | 18 s | La llave que abre la célula (animación) |
| Diabetes | 16 s | La llave falla y la glucosa se acumula (animación) |
| Tipos | 20 s | Tipo 1, tipo 2 (9 de cada 10), gestacional |
| Valores | 18 s | Ayunas: < 100 normal · 100–125 prediabetes · ≥ 126 diabetes · HbA1c ≥ 6,5 % |
| Señales | 18 s | 8 síntomas + "o ningún síntoma" |
| Prediabetes | 14 s | Alarma que se puede frenar con movimiento y bajar de peso |
| Complicaciones | 14 s | Corazón, riñones, ojos, pies, nervios, ACV |
| Quién debería medirse | 10 s | +45 años, sobrepeso, familiares, presión o colesterol alto |
| Qué ayuda | 22 s | 6 consejos |
| Cierre | 8 s | "Un análisis de glucosa puede cambiarte la vida" |

```bash
npm run diabetes     # out/diabetes.mp4
```

Textos y valores: `src/diabetes/datos.ts` · Escenas: `src/diabetes/Diabetes.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 6,16,18,16,20,18,18,14,14,10,22,8 --transponer 2 --bpm 110 --estilo energico --salida public/audio/diabetes-musica.wav` y convertir con `loudnorm`.

---

# Reel: Insomnio (90 s, estilo calma)

Estilo **calma** y **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | Reloj a las 03:00 y ovejas que saltan: "¿Son las 3 de la mañana y seguís mirando el techo?" |
| Qué es | 12 s | Cuesta dormirse, despertarse a la noche o muy temprano + cansancio al día |
| Cuántas horas | 8 s | 7 a 9 h para la mayoría de los adultos |
| Qué lo empeora | 14 s | Estrés, pantallas, mate o café a la tarde, alcohol, horarios, siestas largas |
| Hábitos | 22 s | 6 hábitos para dormir mejor |
| Regla de los 20 minutos | 10 s | Si no te dormís, levantate, algo tranquilo y volvé con sueño (animación) |
| Cuándo consultar | 12 s | Más de un mes, afecta el día, ronquidos o pausas al respirar · terapia · no automedicarse |
| Cierre | 8 s | "Dormir bien también es salud" |

```bash
npm run insomnio     # out/insomnio.mp4
```

Textos: `src/insomnio/datos.ts` · Escenas: `src/insomnio/Insomnio.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,8,14,22,10,12,8 --bpm 66 --transponer -4 --estilo suave --salida public/audio/insomnio-musica.wav` y convertir con `loudnorm=I=-18`.

## Insomnio, versión estilo noche

Composición `InsomnioNoche` (`src/insomnio/InsomnioNoche.tsx`): mismas escenas, textos y música que el Reel de insomnio, con un estilo nuevo **noche** (`src/salud/noche.tsx`): cielo azul oscuro con estrellas que titilan, estrellas fugaces, luna creciente con brillo, tarjetas translúcidas que flotan y fundidos lentos. Tiene la misma interfaz que el estilo calma, así que cualquier Reel en calma se puede pasar a noche cambiando el import.

```bash
npm run insomnio:noche     # out/insomnio-noche.mp4
```

---

# Reel: Hígado graso (90 s, estilo neón)

Estilo neón de la serie de análisis y **@sebranda** al pie. Animación de un hígado que se llena de gotitas de grasa y de las etapas (sano → graso → inflamado → cicatrices).

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | "Tu hígado se puede llenar de grasa… y no te avisa" |
| Qué es | 12 s | Grasa de más dentro del hígado (nuevo nombre: asociada a disfunción metabólica) |
| Es común | 8 s | 1 de cada 3 adultos · casi sin síntomas |
| Qué lo favorece | 14 s | Sobrepeso, glucosa, triglicéridos y colesterol, presión, azúcar, alcohol · también en flacos |
| Etapas | 16 s | Sano → graso → inflamado → cicatrices · en las primeras se puede revertir |
| Diagnóstico | 10 s | Ecografía y análisis de sangre del hígado |
| Qué ayuda | 18 s | 5 consejos + bajar 7–10 % del peso |
| Cierre | 8 s | "Cuidá tu hígado: pedí un chequeo" |

```bash
npm run higado     # out/higado-graso.mp4
```

Textos: `src/higado/datos.ts` · Escenas: `src/higado/Higado.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,8,14,16,10,18,8 --transponer 4 --bpm 112 --estilo energico --salida public/audio/higado-musica.wav` y convertir con `loudnorm`.

---

# Reel: Ácido úrico y gota (90 s, estilo neón)

Estilo neón de la serie de análisis y **@sebranda** al pie. Animaciones: recorrido del ácido úrico (comida → sangre → riñones → orina) y cristales como agujitas que se juntan en el dedo gordo del pie (reutiliza el pie del Reel de pies hinchados).

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | "Un dolor tan fuerte en el dedo gordo que no soportás ni la sábana" |
| Ácido úrico | 12 s | Desecho que eliminan los riñones; el problema es cuando se acumula |
| Valores | 10 s | Alto: > 7 mg/dL hombres, > 6 mujeres (orientativo) |
| La gota | 14 s | Cristales en la articulación → inflamación |
| Síntomas | 12 s | Dolor de golpe, de noche, rojo, calor, hinchazón · qué hacer en una crisis |
| Qué lo sube | 14 s | Achuras, carne roja, mariscos, cerveza, gaseosas, sobrepeso |
| Qué ayuda | 16 s | Agua, menos achuras y alcohol, bajar de peso de a poco, no dejar la medicación |
| Cierre | 8 s | "En tu próximo análisis, pedí el ácido úrico" |

```bash
npm run gota     # out/acido-urico-gota.mp4
```

Textos y valores: `src/gota/datos.ts` · Escenas: `src/gota/Gota.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,10,14,12,14,16,8 --transponer -2 --bpm 108 --estilo energico --salida public/audio/gota-musica.wav` y convertir con `loudnorm`.

---

# Reel: Cómo reconocer un ACV (90 s, estilo neón)

Estilo neón y **@sebranda** al pie. Animaciones: vaso que se tapa o se rompe, contador de neuronas por minuto, y la prueba de 3 pasos (cara que se cae, brazo que baja, frase trabada).

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | "Esto puede salvar una vida: cómo reconocer un ACV en 3 pasos" |
| Qué es | 12 s | Un vaso del cerebro se tapa o se rompe |
| El tiempo | 8 s | ~1,9 millones de neuronas por minuto |
| 1. Sonreír | 8 s | ¿Se cae un lado de la cara? |
| 2. Brazos | 8 s | ¿Uno se cae? |
| 3. Hablar | 8 s | ¿Habla raro o trabado? |
| Otras señales | 12 s | Mareo, visión, dolor de cabeza fuerte, confusión |
| Qué hacer | 14 s | Llamar YA al 107/911, anotar la hora, nada por boca, aunque se pase |
| Prevenir | 8 s | Presión, cigarrillo, diabetes, colesterol, arritmias, sedentarismo |
| Cierre | 8 s | "Sonreír, brazos, hablar… y llamar YA" |

```bash
npm run acv     # out/acv.mp4
```

Textos: `src/acv/datos.ts` · Escenas: `src/acv/Acv.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,8,8,8,8,12,14,8,8 --transponer 1 --bpm 116 --estilo energico --salida public/audio/acv-musica.wav` y convertir con `loudnorm`.

---

# Reel: ¿Qué es el autismo? (3 minutos, estilo calma)

Estilo **calma** (sin destellos ni movimientos bruscos) y **@sebranda** al pie. Lenguaje respetuoso: no se presenta como enfermedad ni como algo para "curar". Símbolo del infinito multicolor de la neurodiversidad.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 6 s | Infinito multicolor: "No es una enfermedad. Es otra forma de percibir el mundo" |
| Qué es | 20 s | Condición del neurodesarrollo, desde el nacimiento, para toda la vida · TEA |
| Espectro | 18 s | Cada persona autista es distinta; distintas necesidades de apoyo |
| ¿Es común? | 10 s | ~1 de cada 100 chicos (OMS) · en mujeres pasa desapercibido |
| Comunicación | 18 s | Mirada, sentido literal, reglas sociales, comunicación sin palabras |
| Intereses y rutinas | 18 s | Intereses intensos, rutinas, movimientos repetitivos, ordenar objetos |
| Sentidos | 18 s | Ruidos, luces, texturas, olores, roces |
| Señales tempranas | 18 s | Nombre, señalar, palabras, juego, pérdida de habilidades |
| Mitos | 20 s | Vacunas, crianza, emociones, "cosa de chicos" |
| Cómo acompañar | 22 s | 5 consejos + diagnóstico y terapias |
| Cierre | 12 s | "Comprender y acompañar" · 2 de abril |

```bash
npm run autismo     # out/autismo.mp4
```

Textos: `src/autismo/datos.ts` · Escenas: `src/autismo/Autismo.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 6,20,18,10,18,18,18,18,20,22,12 --bpm 76 --transponer 3 --estilo suave --salida public/audio/autismo-musica.wav` y convertir con `loudnorm=I=-18`.

---

# Reel: ¿Qué es la depresión? (3 minutos, estilo calma)

Estilo **calma** y **@sebranda** al pie. Una nube gris llueve sobre una persona al principio y, en el cierre, se corre y sale el sol.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 6 s | Nube con lluvia: "¿Hace semanas que nada te da ganas?" |
| Qué es | 18 s | Enfermedad, no falta de voluntad; tiene tratamiento |
| Tristeza vs. depresión | 18 s | Motivo, duración (2 semanas o más), impacto |
| Es común | 10 s | 280 millones de personas (OMS) |
| Síntomas | 20 s | 8 síntomas |
| En el cuerpo | 12 s | Cansancio, dolores, lentitud |
| Causas | 14 s | Genética, química del cerebro, situaciones difíciles, enfermedades · no es culpa de nadie |
| Señales de alarma | 16 s | Ideas de muerte o daño · línea 135 / (011) 5275-1135 · 911 |
| Tratamiento | 20 s | Terapia, medicación o ambas · los antidepresivos no se dejan de golpe |
| Cómo ayudar | 22 s | Escuchar, no juzgar, acompañar, preguntar directo, seguir presente |
| Pasitos | 14 s | 5 hábitos que suman (no reemplazan el tratamiento) |
| Cierre | 10 s | Sale el sol: "No estás solo ni sola. Pedir ayuda es el primer paso" |

```bash
npm run depresion     # out/depresion.mp4
```

Textos y línea de ayuda: `src/depresion/datos.ts` (verificar que la línea siga vigente) · Escenas: `src/depresion/Depresion.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 6,18,18,10,20,12,14,16,20,22,14,10 --bpm 70 --transponer 0 --estilo suave --salida public/audio/depresion-musica.wav` y convertir con `loudnorm=I=-18`.

---

# three.js (3D)

Instalados `three` 0.187.0, `@react-three/fiber` 8.18.0 y `@remotion/three` 4.0.539. Prueba: composición `Prueba3D` (`src/tres/Prueba3D.tsx`), glóbulos rojos 3D que giran y flotan, 10 s.

```bash
npm run prueba3d     # out/prueba-3d.mp4
```

Al renderizar algo con 3D hay que usar **`--gl=swangle`** (dibuja por software). En este entorno de la nube `--gl=angle`, `swiftshader`, `egl` y `angle-egl` fallan con "Error creating WebGL context". En una computadora con placa de video también suele andar `--gl=angle`, más rápido.

---

# Reel: Fibromialgia (90 s, estilo calma)

Estilo **calma** y **@sebranda** al pie. Animaciones: cuerpo con puntos de dolor que laten y perilla de "volumen del dolor".

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | "¿Te duele todo el cuerpo… y los análisis dan bien?" |
| Qué es | 12 s | Dolor crónico generalizado con cansancio · es real |
| El volumen | 10 s | El sistema nervioso amplifica las señales de dolor |
| Síntomas | 14 s | Dolor, cansancio, sueño no reparador, niebla mental, rigidez, sensibilidad |
| A quién | 8 s | 2 a 4 de cada 100 personas, sobre todo mujeres |
| Diagnóstico | 12 s | Sin análisis específico; por síntomas y descartando otras causas |
| Qué ayuda | 22 s | Ejercicio suave, sueño, terapia, medicación indicada |
| Cierre | 8 s | "Que no se vea no significa que no exista" |

```bash
npm run fibromialgia     # out/fibromialgia.mp4
```

Textos: `src/fibromialgia/datos.ts` · Escenas: `src/fibromialgia/Fibromialgia.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,12,10,14,8,12,22,8 --bpm 74 --transponer -1 --estilo suave --salida public/audio/fibromialgia-musica.wav` y convertir con `loudnorm=I=-18`.

---

# Personajes ilustrados

Componente `<Personaje />` en `src/salud/personajes.tsx`, para usar en cualquier Reel:

```tsx
<Personaje tipo="doctora" expresion="feliz" saluda size={400} />
```

- **tipo:** `doctora`, `doctor`, `chica` (Sofi), `chico` (Tomi), `abuelo`
- **expresion:** `feliz`, `triste`, `dolor`, `sorpresa`, `pensando`
- Respiran y parpadean solos; `saluda` mueve la mano; `fase` desfasa la animación entre varios personajes.

Muestrario: composición `Personajes` (`src/salud/MuestrarioPersonajes.tsx`), 16 s.

```bash
npm run personajes     # out/personajes.mp4
```

---

# Reel: Celiaquía y sensibilidad al gluten no celíaca (90 s, estilo neón)

Estilo neón y **@sebranda** al pie. Animaciones: vellosidades del intestino que se aplanan con el gluten y sello "Sin TACC" genérico (no es el logo oficial).

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | "¿Comés pan o pizza y se te hincha la panza?" |
| Gluten | 8 s | Proteína de trigo, avena, cebada y centeno (TACC) |
| Celiaquía | 12 s | Autoinmune; vellosidades aplanadas; ~1 de cada 100 |
| Señales | 12 s | 8 síntomas + "o ningún síntoma" |
| Sensibilidad no celíaca | 12 s | Síntomas parecidos, sin daño intestinal ni anticuerpos |
| Comparación | 12 s | Tabla celiaquía vs. sensibilidad |
| Diagnóstico | 12 s | Anticuerpos y biopsia · no dejar el gluten antes |
| Sin TACC | 12 s | Dieta sin TACC y contaminación cruzada |
| Cierre | 6 s | "Si tenés síntomas, consultá antes de sacar el gluten" |

```bash
npm run celiaquia     # out/celiaquia.mp4
```

Textos: `src/celiaquia/datos.ts` · Escenas: `src/celiaquia/Celiaquia.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,8,12,12,12,12,12,12,6 --transponer 3 --bpm 110 --estilo energico --salida public/audio/celiaquia-musica.wav` y convertir con `loudnorm`.

---

# Historia: "Ladrillo a ladrillo" (5 minutos)

Historia ilustrada **ficticia**, inspirada en muchas historias reales: Lucía y su familia pasan de la pobreza a la clase media gracias a la educación, el trabajo y la ayuda (escuela pública, una maestra, una beca). Usa los personajes ilustrados (`src/salud/personajes.tsx`, ahora con mamá, papá, abuela y maestra, y colores personalizables con `piel`, `pelo` y `ropa`).

| Escena | Duración | Qué pasa |
|---|---|---|
| Título | 8 s | "Ladrillo a ladrillo · La historia de Lucía" |
| La familia | 24 s | Lucía, 8 años, y su familia en el barrio |
| El papá | 22 s | Juan hace changas de albañil |
| La mamá | 22 s | Rosa limpia casas y cose de noche |
| La abuela | 22 s | "Lo que aprendés, nadie te lo puede quitar" |
| La escuela | 26 s | Comedor escolar y la maestra Marta |
| La crisis | 24 s | Lucía piensa dejar la escuela; la mamá dice que no |
| El esfuerzo | 24 s | Termina la secundaria; Mateo aprende electricidad |
| La facultad | 28 s | Primera universitaria de la familia, con beca |
| La graduación | 22 s | Licenciada en Enfermería |
| Hoy | 24 s | Lucía en el hospital; Mateo y el papá en el taller |
| La casa | 28 s | Construyen una casa nueva, ladrillo a ladrillo |
| Reflexión | 18 s | "Nadie lo logra solo" |
| Cierre | 8 s | "¿Conocés una historia así?" |

```bash
npm run historia     # out/ladrillo-a-ladrillo.mp4
```

Textos, diálogos y duraciones: `src/historia/datos.ts` · Escenarios: `src/historia/escenarios.tsx` · Animación: `src/historia/Historia.tsx`.
Música en dos partes (menor y después mayor), concatenadas:

```bash
python3 scripts/musica_reel.py --paginas 8,24,22,22,22,26,24 --bpm 72 --transponer -2 --menor --estilo suave --salida /tmp/hA.wav
python3 scripts/musica_reel.py --paginas 24,28,22,24,28,18,8 --bpm 84 --transponer 0 --estilo suave --salida /tmp/hB.wav
ffmpeg -i /tmp/hA.wav -i /tmp/hB.wav -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1[a];[a]loudnorm=I=-18:TP=-2[b]" -map "[b]" -b:a 160k public/audio/historia-musica.mp3
```

---

# Reel: Fatiga crónica y burnout (90 s, estilo calma)

Estilo **calma** y **@sebranda** al pie. Animaciones: batería que no se llena (fatiga crónica), vela que se consume (burnout) y batería que se recarga en el cierre.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 4 s | Batería que se descarga: "¿Estás cansado siempre, aunque duermas?" |
| Son distintos | 6 s | 🪫 vs. 🕯️ |
| Fatiga crónica | 14 s | 6 meses o más, no mejora descansando, empeora después del esfuerzo, niebla mental |
| Burnout | 14 s | Estrés laboral crónico (fenómeno laboral para la OMS): agotamiento, distancia, menor rendimiento |
| Comparación | 14 s | Qué es, de dónde viene, si mejora descansando, señal clave |
| Descartar | 10 s | Anemia, tiroides, depresión, apnea, diabetes, medicamentos |
| Qué ayuda (fatiga) | 10 s | Dosificar la energía, no forzar el ejercicio, seguimiento médico |
| Qué ayuda (burnout) | 12 s | Límites, pausas, hablarlo, licencia si hace falta |
| Cierre | 6 s | "Descansar no es de vagos" |

```bash
npm run fatiga     # out/fatiga-burnout.mp4
```

Textos: `src/fatiga/datos.ts` · Escenas: `src/fatiga/Fatiga.tsx`.
Música: `python3 scripts/musica_reel.py --paginas 4,6,14,14,14,10,10,12,6 --bpm 74 --transponer 2 --estilo suave --salida public/audio/fatiga-musica.wav` y convertir con `loudnorm=I=-18`.

---

# Relato: "La arquitectura del vacío" (5 minutos)

Relato ilustrado con el texto que pasó el usuario: Julián Varela, un arquitecto que no acepta errores, pierde un concurso y se enfrenta a su propio ego. Escenario: su oficina en Puerto Madero (de día, de noche y al amanecer, con el Puente de la Mujer). Nuevo personaje `ejecutivo` (traje y corbata) y expresión `enojado` en `src/salud/personajes.tsx`.

Momentos animados: maquetas bajo luces cenitales, la notificación del concurso, la comparación de maquetas, el reflejo en el vidrio que se convierte en un niño asustado, el pánico (viñeta roja que late), el vaso que cae y la mancha que se desparrama, la luz del alivio y el amanecer.

```bash
npm run relato     # out/arquitectura-del-vacio.mp4
```

Texto y duraciones: `src/relato/datos.ts` · Animación y escenarios: `src/relato/Relato.tsx`.
Música en dos partes (menor y lenta hasta el vaso; mayor desde el alivio), concatenadas:

```bash
python3 scripts/musica_reel.py --paginas 8,26,24,22,24,22,24,28,24,22 --bpm 62 --transponer -3 --menor --estilo suave --salida /tmp/rA.wav
python3 scripts/musica_reel.py --paginas 24,24,20,8 --bpm 70 --transponer -3 --estilo suave --salida /tmp/rB.wav
ffmpeg -i /tmp/rA.wav -i /tmp/rB.wav -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1[a];[a]loudnorm=I=-19:TP=-2[b]" -map "[b]" -b:a 160k public/audio/relato-musica.mp3
```

---

# Reel: ¿Qué es la fatiga crónica? — teoría de las cucharas (90 s, estilo cuaderno)

El estilo **cuaderno** ahora es reutilizable: `src/salud/cuaderno.tsx` (`ReelCuaderno`, `Escribe`, `Fibron`, `Nota`, `Tilde`, `Pop`…). Este Reel (`src/cucharas/Cucharas.tsx`) explica la fatiga crónica con la "teoría de las cucharas" (idea de Christine Miserandino): 12 cucharas de energía por día que se gastan en tareas, y lo que pasa al gastar de más. **@sebranda** al pie.

| Página | Duración | Contenido |
|---|---|---|
| Gancho | 5 s | "¿Dormís 10 horas y te levantás como si no hubieras dormido?" |
| Qué es | 12 s | Enfermedad, 6 meses o más, no se va descansando |
| Las cucharas | 14 s | 12 cucharas de energía por día |
| Un día | 20 s | Bañarte −2, vestirte −1, viajar −3, trabajar −4, cocinar −2 → 0 |
| Gastar de más | 12 s | Prestado del día siguiente; empeora después del esfuerzo |
| Síntomas | 12 s | Lista tildada |
| Qué ayuda | 10 s | Dosificar, no forzar el ejercicio, consultar |
| Cierre | 5 s | "No es pereza. Es una enfermedad." |

```bash
npm run cucharas     # out/fatiga-cucharas.mp4
```

Música: `python3 scripts/musica_reel.py --paginas 5,12,14,20,12,12,10,5 --bpm 92 --transponer 5 --estilo suave --salida public/audio/cucharas-musica.wav` y convertir con `loudnorm=I=-16`.

## Fatiga crónica (cucharas), versión neón

Composición `FatigaCucharasNeon` (`src/cucharas/CucharasNeon.tsx`): mismo contenido que la versión cuaderno, con el estilo neón y música enérgica.

```bash
npm run cucharas:neon     # out/fatiga-cucharas-neon.mp4
```

Música: `python3 scripts/musica_reel.py --paginas 5,12,14,20,12,12,10,5 --bpm 110 --transponer 5 --estilo energico --salida public/audio/cucharas-neon-musica.wav` y convertir con `loudnorm`.

## Fatiga crónica y burnout, versión noche

Composición `FatigaBurnoutNoche` (`src/fatiga/FatigaNoche.tsx`): mismas escenas, textos y música que la versión calma, con el estilo noche (cielo estrellado, luna, tarjetas translúcidas).

```bash
npm run fatiga:noche     # out/fatiga-burnout-noche.mp4
```

## Bruxismo (90 s, estilo noche)

Reel `Bruxismo` (`src/bruxismo/Bruxismo.tsx`): qué es el bruxismo, por qué apretamos los dientes al dormir (estrés, microdespertares, café/alcohol, apnea), dientes animados que aprietan y rechinan, persona con puntos de dolor (sienes, mandíbula, cuello, hombros), señales, qué ayuda y cierre "labios juntos, dientes separados". Música original suave.

```bash
npm run bruxismo   # → out/bruxismo.mp4
```

## SOP: síndrome de ovario poliquístico (3 min, estilo neón)

Reel `Sop` (`src/sop/Sop.tsx`): qué es, "poliquístico pero no son quistes" (ovario animado con folículos), efecto dominó insulina → andrógenos → sin ovulación, síntomas visibles, iceberg de síntomas invisibles (fatiga, ánimo, sueño, autoestima), cambios en la piel, diagnóstico (2 de 3 criterios), mitos, qué ayuda y cierre "No es tu culpa. No estás exagerando." Música original enérgica.

```bash
npm run sop   # → out/sop.mp4
```

## Parálisis del sueño (90 s, estilo noche)

Reel `ParalisisSueno` (`src/paralisis/Paralisis.tsx`): qué es, el "interruptor" del REM que bloquea los músculos (atonía), el desfase cerebro despierto / cuerpo en REM, por qué se siente presión en el pecho y aparecen sombras o presencias (habitación animada), qué la favorece, qué hacer y cierre. Música original suave en tono menor.

```bash
npm run paralisis   # → out/paralisis-sueno.mp4
```

## Síndrome de piernas inquietas (90 s, estilo cuaderno)

Reel `PiernasInquietas` (`src/piernas/PiernasInquietas.tsx`): la sensación (piernas dibujadas con el cosquilleo por dentro que se calma al moverlas), el nombre médico (Willis-Ekbom), las 4 claves, por qué pasa (dopamina, hierro, herencia, embarazo, riñón, medicamentos), gráfico de cómo empeora a la noche y roba el sueño, qué ayuda y cierre. Música original suave.

```bash
npm run piernas   # → out/piernas-inquietas.mp4
```

## Apnea del sueño (90 s, estilo neón)

Reel `ApneaSueno` (`src/apnea/Apnea.tsx`): qué es (onda de respiración con pausa y jadeo), qué pasa en la garganta (corte animado: la lengua tapa la vía aérea y se frena el aire), el ciclo oxígeno ↓ → alarma → microdespertar, señales, riesgos, factores, diagnóstico y tratamiento (polisomnografía, CPAP) y cierre. Música original enérgica.

```bash
npm run apnea   # → out/apnea-sueno.mp4
```

## Endometriosis (3 min, estilo calma)

Reel `Endometriosis` (`src/endometriosis/Endometriosis.tsx`): qué es (útero animado con tejido que aparece fuera de lugar), por qué duele (inflamación cíclica y adherencias), la demora de 7 a 10 años en el diagnóstico (línea de tiempo con “es normal”, “es estrés”…), síntomas, lo que no se ve, causas, cuándo consultar, diagnóstico, tratamiento, mitos y cierre. Música original suave.

```bash
npm run endometriosis   # → out/endometriosis.mp4
```

## Déjà vu y jamais vu (90 s, estilo neón)

Reel `DejaVuJamaisVu` (`src/dejavu/DejaVu.tsx`): los dos sistemas de memoria del lóbulo temporal (familiaridad y recuerdo/hipocampo) como redes de neuronas animadas; el déjà vu como señal de familiaridad sin recuerdo y el lóbulo frontal que detecta el error; el jamais vu con la palabra repetida hasta perder sentido y la señal sináptica que se apaga (adaptación neuronal); el lugar conocido que se ve nuevo; cuándo consultar y cierre. Música original en tono menor.

```bash
npm run dejavu   # → out/dejavu-jamaisvu.mp4
```

## Enfermedad celíaca (90 s, estilo cómic)

Reel `CeliaquiaComic` (`src/celiaquia/CeliaquiaComic.tsx`), centrado solo en la celiaquía: enfermedad autoinmune, vellosidades del intestino que se aplastan con el gluten y nutrientes que rebotan, síntomas dentro y fuera de la panza, 1 de cada 100 (y la mayoría no lo sabe), diagnóstico (análisis y biopsia, sin dejar el gluten antes), dieta sin TACC y contaminación cruzada, y cierre. Música original enérgica.

```bash
npm run celiaquia:comic   # → out/celiaquia-comic.mp4
```

## Alzheimer y reserva cognitiva (3 min, estilo cuaderno)

Reel `AlzheimerReserva` (`src/alzheimer/Alzheimer.tsx`): qué es, red de neuronas con placas de amiloide y ovillos de tau que corta conexiones, primeras señales, olvido normal vs alerta, el estudio de las monjas, la reserva cognitiva (la señal que se corta con poca reserva y encuentra otro camino con mucha), cómo construirla, neuroplasticidad, cuándo consultar, mitos y cierre. Música original suave.

```bash
npm run alzheimer   # → out/alzheimer-reserva.mp4
```

## Niebla mental / brain fog (90 s, estilo calma)

Reel `NieblaMental` (`src/niebla/NieblaMental.tsx`): niebla animada que tapa el texto y se despeja al final; qué es; la memoria de trabajo como una "mesa chica" donde lo que sobra se cae; el estrés (cortisol y corteza prefrontal), la falta de sueño (batería que se vacía) y las pantallas (barra de concentración que se corta con cada notificación); otras causas; cómo despejarla y cierre. Música original suave.

```bash
npm run niebla   # → out/niebla-mental.mp4
```

## Sinestesia (90 s, estilo neón)

Reel `Sinestesia` (`src/sinestesia/Sinestesia.tsx`): números que se encienden con su color, qué es, tipos (grafema-color, música que se ve, palabras con sabor, meses en el espacio, tacto espejo), música convertida en formas de colores, el cerebro con "cables cruzados" que no se podaron, 1 de cada 25, el test de encontrar los 2 entre los 5 (dígitos de reloj digital que se colorean) y cierre "¿de qué color es tu 7?" para invitar a comentar. Música original enérgica.

```bash
npm run sinestesia   # → out/sinestesia.mp4
```

## Resistencia a la insulina (90 s, estilo cómic)

Reel `ResistenciaInsulina` (`src/insulina/ResistenciaInsulina.tsx`): la insulina como llave que abre la célula a la glucosa; la cerradura que se traba y el páncreas que manda más y más llaves (glucosa normal con insulina alta); la montaña rusa de energía (pico, bajón, hambre); signos tempranos más allá del peso (lo que se ve, lo que se siente y el análisis); qué la favorece; cómo estudiarla (HOMA, hemoglobina glicosilada, lípidos); qué ayuda y cierre. Música original enérgica.

```bash
npm run insulina   # → out/resistencia-insulina.mp4
```

## Fibromialgia y el "dolor invisible" (90 s, estilo noche)

Reel `DolorInvisible` (`src/fibromialgia/DolorInvisible.tsx`), enfocado en neurología y empatía: dolor que no aparece en estudios pero es real; la alarma de incendio demasiado sensible (una tostada la hace sonar) y el amplificador del sistema nervioso (sensibilización central); el cerebro que se activa más ante el mismo toque; lo que tampoco se ve; frases que duelen que se transforman en frases que ayudan; qué ayuda y cierre. Música original suave en tono menor.

```bash
npm run dolor-invisible   # → out/dolor-invisible.mp4
```

## Alopecia areata y vitiligo (90 s, estilo calma)

Reel `AlopeciaVitiligo` (`src/autoinmune/AlopeciaVitiligo.tsx`): la respuesta autoinmune (defensas que dejan al virus y atacan una célula propia); vitiligo (piel donde los melanocitos se apagan y aparece la mancha); alopecia areata (calva redonda donde después vuelve a crecer el pelo); lo que no es; el estigma (con Winnie Harlow como ejemplo); opciones de tratamiento y cierre "La diferencia no es un defecto". Música original suave.

```bash
npm run alopecia-vitiligo   # → out/alopecia-vitiligo.mp4
```

## Hipertensión silenciosa (90 s, hecho con HyperFrames)

Primer reel hecho con [HyperFrames](https://hyperframes.heygen.com) (HTML + GSAP → MP4) en lugar de Remotion. El proyecto está en `hyperframes/hipertension/` (`index.html`), con estilo "monitor médico": electrocardiograma, arteria con presión sobre las paredes, tensiómetro digital (12/8 → 14,5/9,5), por qué es silenciosa (1 de cada 3 adultos en Argentina, 4 de cada 10 no lo saben), órganos que daña, síntomas que no avisan, cómo medirla bien en casa, qué ayuda y cierre. Fuentes locales (Inter y Noto Color Emoji) y música original.

```bash
npm install -g hyperframes          # una vez (ya está en el script de inicio del entorno)
npm run hipertension:hf             # → out/hipertension-silenciosa.mp4
cd hyperframes/hipertension && hyperframes check   # validar la composición
```

## El corazón por dentro, en 3D (90 s, HyperFrames + three.js)

Reel en `hyperframes/corazon/` con un corazón 3D hecho con three.js dentro de HyperFrames: gira y late a 72 lpm (el mismo ritmo de la música), se vuelve transparente para mostrar las 4 cámaras con etiquetas, la sangre azul recorre el lado derecho hacia los pulmones y la roja sale por la aorta, las 4 válvulas destellan con el "PUM-PUM", y el nodo sinusal manda la chispa eléctrica. La escena 3D se dibuja desde la línea de tiempo de GSAP, cuadro por cuadro, así que el render es exacto.

Las librerías (GSAP y three.js) están copiadas en `assets/lib/` de cada proyecto, para no depender de internet al renderizar (el CDN puede estar bloqueado).

```bash
npm run corazon:hf   # → out/corazon-3d.mp4 (unos 8 minutos: el 3D se dibuja por software)
```

## La sacudida al dormir: mioclonía hípnica (90 s, Remotion, estilo noche)

Reel `SacudidaHipnica` (`src/sacudida/SacudidaHipnica.tsx`): el susto de "caer al vacío" con sacudida de pantalla; qué es (mioclonía hípnica, 7 de cada 10 personas); la transición despierto → dormido como un interruptor que tironea; la persona que cae, el cerebro que grita "¡nos caemos!" y la sacudida "¡ZAS!" que prueba los músculos; el mini-sueño de caerse y la teoría de los antepasados en los árboles; qué la hace más frecuente; cómo dormirse más suave; cuándo consultar y cierre. Música original suave.

```bash
npm run sacudida   # → out/sacudida-al-dormir.mp4
```

## Ceguera por inatención: el gorila invisible (90 s, Remotion, estilo neón)

Reel `CegueraInatencion` (`src/gorila/CegueraInatencion.tsx`) con una prueba propia (animación original inspirada en el experimento de Simons y Chabris, 1999): consigna "contá los pases de los de blanco", cancha con dos equipos y dos pelotas mientras un gorila cruza y se queda en el medio, respuesta (11 pases) y repetición con el gorila marcado; el experimento original; la atención como linterna (el elefante en la oscuridad); ejemplos de la vida real (manejar con el celular, el gorila en la tomografía, los magos) y cierre que invita a comentar. Música original enérgica.

```bash
npm run gorila   # → out/gorila-invisible.mp4
```

## Artrosis vs. Artritis (3 min, Remotion, estilo cómic)

Reel `ArtrosisArtritis` (`src/artrosis/ArtrosisArtritis.tsx`), formato "VS" con código de color fijo (naranja 🔧 artrosis, rosa 🔥 artritis): gancho VS, "todo el mundo los confunde", articulación sana animada (huesos, cartílago, membrana), artrosis = desgaste (cartílago que se gasta y agrieta, roce "¡CRIC!" y picos de loro), artritis = inflamación (membrana hinchada y caliente, defensas que atacan), tablas VS (dolor, rigidez, dónde, a quién), diagnóstico, tratamiento ("moverse ayuda a las dos"), mitos y cierre. Música original enérgica.

```bash
npm run artrosis     # → out/artrosis-vs-artritis.mp4 (3 min)
npm run artrosis90   # → out/artrosis-vs-artritis-90.mp4 (90 s)
```

La versión de 90 s (`ArtrosisArtritis90`) reutiliza las mismas escenas, aceleradas con un "ritmo" proporcional a su nueva duración: gancho, confusión, articulación sana, artrosis, artritis, VS del dolor, VS de dónde, tratamiento y cierre.

## Mitos sobre la artrosis (90 s, Remotion, estilo cómic) — parte 2 de la serie

Reel `MitosArtrosis` (`src/artrosis/MitosArtrosis.tsx`), con el naranja 🔧 de la serie: gancho "creías que tus rodillas crujen por la edad…", el mito "es vejez y hay que aguantarse", el cartílago sin vasos sanguíneos (el hueso recibe sangre, el cartílago no), el cartílago como esponja (aprieta y saca desechos, suelta y absorbe nutrientes: moverte = alimentarlo), el círculo vicioso del miedo al movimiento, los extremos (sedentarismo y sobrecarga; cada kilo pesa unas 4 veces en la rodilla), qué sí hacer y cierre. Reutiliza la articulación animada de `ArtrosisArtritis.tsx`.

```bash
npm run mitos-artrosis   # → out/mitos-artrosis.mp4
```

## Golpe de calor (90 s, Remotion, estilo neón)

Reel `GolpeCalor` (`src/calor/GolpeCalor.tsx`): el "aire acondicionado" del cuerpo (termómetro que sube a 41°), el termostato del hipotálamo y sus dos herramientas (sudor que se evapora y sangre a la piel como radiador, sobre una silueta animada), por qué deja de enfriarse (humedad, deshidratación, esfuerzo al sol), primeras señales de agotamiento por calor, el golpe de calor como emergencia (107 / 911), quiénes tienen más riesgo (y el auto cerrado), qué hacer mientras llega la ayuda y cierre con consejos para el verano. Música original enérgica.

```bash
npm run calor   # → out/golpe-de-calor.mp4
```

## Dengue (3 min, Remotion, estilo cuaderno)

Reel `Dengue` (`src/dengue/Dengue.tsx`): "¿será una gripe fuerte? ¡No!", qué es, el mosquito Aedes aegypti dibujado (rayas blancas, pica de día, solo la hembra), el ciclo de contagio (mosquito que va de una persona enferma a una sana), criaderos y huevos que aguantan secos casi un año, síntomas (sin mocos ni tos), la "trampa" de los días 3 a 7 en la curva de fiebre, señales de alarma, por qué el segundo dengue puede ser más grave (4 serotipos y anticuerpos que funcionan como caballo de Troya), qué hacer con fiebre (sin aspirina ni ibuprofeno), prevención (descacharrado, repelente, vacuna) y cierre. Música original suave.

```bash
npm run dengue   # → out/dengue.mp4
```

## Lunares y melanoma: la regla ABCDE (3 min, Remotion, estilo neón)

Reel `Lunares` (`src/lunares/Lunares.tsx`): gancho "Mirá tu espalda hoy." con una espalda llena de lunares, lunar vs. melanoma, factores de riesgo, la regla ABCDE (cada letra con un lunar "tranquilo" y uno "para revisar" dibujados: asimetría con línea de doblez, bordes, color, diámetro de 6 mm y evolución animada mes a mes), el signo del patito feo, cómo revisarse, cuidado del sol y cierre. Música original enérgica.

```bash
npm run lunares   # → out/lunares-abcde.mp4
```

## Osteoporosis: el ladrón silencioso (90 s, Remotion, estilo cómic)

Reel `Osteoporosis` (`src/osteoporosis/Osteoporosis.tsx`): un ladrón 🦹 que roba hueso sin hacer ruido; el hueso por dentro como panal que se agujerea; por qué es silenciosa (el primer aviso suele ser una fractura de cadera, muñeca o columna); la obra en construcción (balanza de constructores y demoledores a los 15, 35 y 60 años); el "banco de hueso" (curvas de vida: hasta los 30 se ahorra, y con menos ahorro se entra antes a la zona de fracturas); factores de riesgo; qué hacer y cierre "el hueso de tu vejez se construye hoy". Música original enérgica en tono menor.

```bash
npm run osteoporosis   # → out/osteoporosis.mp4
```

## Hernia de disco y dolor lumbar: el mito del reposo (90 s, Remotion, estilo cómic)

Reel `HerniaDisco` (`src/hernia/HerniaDisco.tsx`): "¡reposo en cama!" con sello de MITO, la columna de costado con el disco como un "alfajor" (relleno como dulce de leche), la hernia que se sale y aprieta el nervio (¡AY!, ciática), las buenas noticias (8 de cada 10 tendrán dolor lumbar y la mayoría mejora; muchas hernias se achican solas, animado semana a semana), cama vs. movimiento con barras de recuperación día a día, qué ayuda, señales de alarma para ir a la guardia y cierre. Música original enérgica.

```bash
npm run hernia   # → out/hernia-de-disco.mp4
```

## Túnel carpiano y "dedo del celular" (3 min, Remotion, estilo neón)

Reel `TunelCarpiano` (`src/tunel/TunelCarpiano.tsx`): gancho con un celular que scrollea, el contador de 2.600 toques por día, los dos problemas, el corte de la muñeca (huesos, ligamento, 9 tendones y nervio mediano) y cómo se aprieta, el mapa de los dedos que se duermen, el "dedo del celular" (De Quervain y dedo en gatillo), muñeca neutra vs. doblada, pausas activas, qué hacer, mitos (incluido que la evidencia de que la computadora lo cause es débil), cuándo consultar y cierre. Música original enérgica.

```bash
npm run tunel   # → out/tunel-carpiano.mp4
```

## Fascitis plantar: el dolor de talón al levantarte (90 s, Remotion, estilo cómic)

Reel `FascitisPlantar` (`src/fascitis/FascitisPlantar.tsx`): "¿el primer paso es como pisar un vidrio?", el pie de costado con la fascia como la cuerda de un arco y el punto de dolor en el talón, por qué duele a la mañana (de noche el pie en punta acorta la fascia; el primer paso la estira de golpe, con medidor de dolor que baja paso a paso), causas, el mito del espolón, 3 ejercicios animados (botella fría, gemelos, toalla), qué más ayuda y cierre. Música original enérgica.

```bash
npm run fascitis   # → out/fascitis-plantar.mp4
```

## Estilo nuevo: pizarrón (`src/salud/pizarron.tsx`)

Pizarra verde con marco de madera y bandeja de tizas, letra de tiza (Caveat) que se escribe sola, subrayados y dibujos que se trazan con textura de tiza (filtro SVG `FiltroTiza` + `Trazo`), recuadros de tiza y un borrador que pasa entre página y página. Exporta `ReelPizarron`, `Escribe`, `Texto`, `Subraya`, `Recuadro`, `Trazo`, `Lista`, `Aparece`, `Pagina` y la paleta `T`.

## Colon irritable y el eje intestino–cerebro (3 min, Remotion, estilo pizarrón)

Reel `ColonIrritable` (`src/colon/ColonIrritable.tsx`): gancho "¿un examen y salís corriendo al baño?", qué es, síntomas, el eje intestino–cerebro dibujado en tiza (cerebro, intestino y nervio vago con mensajes que viajan en los dos sentidos), la doble mano, el intestino hipersensible (medidores), la microbiota, el círculo del estrés, diagnóstico y señales de alarma, qué ayuda (incluye dieta baja en FODMAP y fibra soluble), mitos y cierre. Música original suave.

```bash
npm run colon   # → out/colon-irritable.mp4
```

## Estilo nuevo: pixel art retro (`src/salud/pixel.tsx`)

Videojuego de 8 bits: fuente pixelada propia de 5×7 (con acentos, Ñ y @) dibujada con rectángulos SVG, paleta retro de 16 colores, estrellas que titilan, líneas de TV, HUD con nivel, vidas y progreso en bloques, y transición que disuelve la pantalla en cuadraditos. Exporta `ReelPixel`, `PixelTexto`, `Tipea`, `Texto`, `Caja`, `Sprite`, `Rejilla`, `BarraVida`, `Aparece`, `Parpadea`, `Pagina` y la paleta `X`. Música chiptune original con `scripts/chiptune.py` (onda cuadrada, triangular y ruido).

## Reflujo, gastritis y Helicobacter pylori (90 s, Remotion, estilo pixel)

Reel `ReflujoGastritis` (`src/reflujo/ReflujoGastritis.tsx`): "NIVEL 1: TU ESTÓMAGO / PRESS START", el estómago en píxeles con ácido y capa de moco, reflujo (la puerta se abre y el ácido sube por el esófago), gastritis (pared inflamada), el jefe final Helicobacter pylori con barra de vida y sus "estadísticas", cómo se vence (detección, combo de antibióticos y K.O.), power-ups contra el reflujo, alerta y "¿CONTINUE?". Música chiptune original.

```bash
python3 scripts/chiptune.py --paginas 5,10,13,11,15,10,12,8,6 --bpm 132 --tono 2 --salida public/audio/reflujo-chiptune.wav
npm run reflujo   # → out/reflujo-gastritis.mp4
```

## Estilo nuevo: minimalista (`src/salud/minimal.tsx`)

Fondo blanco roto, tipografía negra (Inter), líneas finas y un único color de acento configurable (`acento`), categoría resaltada opcional arriba a la izquierda (`categoria="Salud"`), cabecera con etiqueta y número de página ("03 / 09"), barra de progreso de 2 px y entradas limpias que suben. Exporta `ReelMinimal`, `Titulo`, `Texto`, `Ac`, `Etiqueta`, `Linea`, `Lista`, `Aparece`, `Pagina`, `useAcento` y la paleta `M`.

## TOC: no es "ser ordenado" (90 s, Remotion, estilo minimalista)

Reel `Toc` (`src/toc/Toc.tsx`): lápices perfectamente alineados que se tachan ("Esto no es TOC."), qué es (obsesiones y compulsiones), el ciclo obsesión → ansiedad → compulsión → alivio, obsesiones reales como pensamientos intrusivos que interrumpen la pantalla, compulsiones (incluidas las invisibles), tabla "ser ordenado vs. TOC", por qué el mito daña, tratamiento (TCC con exposición y prevención de respuesta) y cierre. Música original suave en tono menor.

```bash
npm run toc   # → out/toc.mp4
```

## Estilo nuevo: revista / editorial (`src/salud/revista.tsx`)

Papel crema, titulares grandes con serifa (Liberation Serif) y bajadas en cursiva, rúbricas en mayúsculas, doble línea editorial, citas destacadas con comillas rojas, cabecera con la sección resaltada ("SALUD"), título del artículo y número de página, firma "por @sebranda" y transición de página que se da vuelta. Exporta `ReelRevista`, `Titular`, `Bajada`, `Texto`, `Rubrica`, `Regla`, `Cita`, `Aparece`, `Pagina` y la paleta `R`.

## Síndrome del impostor (90 s, Remotion, estilo revista)

Reel `SindromeImpostor` (`src/impostor/SindromeImpostor.tsx`), con la sección "MENTE" arriba: portada "¿Y si se dan cuenta?", qué es (no es un diagnóstico; Clance e Imes, 1978), las frases que se dicen por dentro como citas, "7 de cada 10" en cifras, el ciclo del impostor en 5 pasos, la paradoja, qué ayuda y cierre "si te sentís un impostor, probablemente estás creciendo". Música original suave.

```bash
npm run impostor   # → out/sindrome-impostor.mp4
```

## Estilo nuevo: acuarela (`src/salud/acuarela.tsx`)

Papel con grano, manchas de color que se expanden con bordes irregulares (filtros SVG `Defs` + `Mancha`), títulos con serifa en cursiva, pinceladas detrás de palabras (`Pincel`), tarjetas con lavado de color (`Lavado`), entradas que se asientan con desenfoque, categoría resaltada arriba y puntos de progreso. Exporta `ReelAcuarela`, `Titulo`, `Texto`, `Pincel`, `Lavado`, `Mancha`, `Defs`, `Aparece`, `Pagina` y la paleta `A`.

## Estrés postraumático: por qué el cerebro queda "en alerta" (90 s, Remotion, estilo acuarela)

Reel `EstresPostraumatico` (`src/tept/EstresPostraumatico.tsx`), con "SALUD MENTAL" arriba: gancho cotidiano (se cae un vaso y el corazón se dispara), qué es con un aviso amable, el cerebro en acuarela (alarma/amígdala, archivo/hipocampo y freno/corteza prefrontal, antes y después del trauma), el recuerdo "sin fecha" y sus disparadores, cómo se manifiesta, cuándo consultar, tratamiento y cierre con líneas de ayuda de Argentina. Música original suave en tono menor.

```bash
npm run tept   # → out/estres-postraumatico.mp4
```

## Menopausia: lo que nadie te cuenta (3 min, Remotion, estilo acuarela)

Reel `Menopausia` (`src/menopausia/Menopausia.tsx`), con "SALUD" arriba: gancho de la heladera ("abrís la heladera… y no te acordás qué ibas a buscar. Otra vez."), qué es (12 meses sin período; perimenopausia de 4 a 10 años), la curva del estrógeno animada (estable, zigzag en la perimenopausia y baja), dónde actúa el estrógeno, cuatro síntomas con su porqué (sofocos, insomnio, niebla mental, ánimo), lo que casi nadie dice, huesos y corazón, qué ayuda (incluida la terapia hormonal evaluada caso a caso), mitos y cierre. Música original suave.

```bash
npm run menopausia   # → out/menopausia.mp4
```

## Hashimoto (90 s, Remotion, estilo neón) — serie de tiroides

Reel `Hashimoto` (`src/hashimoto/Hashimoto.tsx`), con "SALUD" arriba (nueva opción `categoria` de `ReelPop`), complemento de hipertiroidismo e hipotiroidismo: gancho "tus propias defensas pueden estar atacando tu tiroides… y no te enterás por años" con la mariposa rodeada de defensas, qué es (autoinmune; causa más común de hipotiroidismo con sal yodada), el ataque en cámara lenta (contador de años), el análisis (TSH alta, T4 baja, anticuerpos anti-TPO), a quién le pasa, síntomas, tratamiento con levotiroxina, mitos y cierre. Reutiliza `Hormona` y `Sintoma` del reel de hipertiroidismo. Música original enérgica en tono menor.

```bash
npm run hashimoto   # → out/hashimoto.mp4
```

## Acúfenos (tinnitus): el pitido que no se va (90 s, Remotion, estilo neón)

Reel `Acufenos` (`src/acufenos/Acufenos.tsx`), con "SALUD" arriba. Arranca en silencio con un pitido suave de 6 kHz (la música entra a los 4 s): "Subí el volumen 🔊… ¿Lo escuchás? Ahora imaginá oírlo las 24 horas." Sigue con qué es, de dónde sale (células ciliadas que se dañan con el ruido y el cerebro que "sube el volumen"), causas, el círculo del estrés, cuándo consultar pronto, qué ayuda y cierre "¿El tuyo es pitido, zumbido o chicharra? Contame en los comentarios".

```bash
python3 scripts/musica_reel.py --paginas 7,10,16,12,10,10,14,11 --bpm 96 --transponer 4 --estilo suave --salida m.wav
ffmpeg -i m.wav -f lavfi -i "sine=frequency=6000:duration=4.2" -filter_complex "[0]afade=t=in:st=3.8:d=1.2,loudnorm=I=-18:TP=-2:LRA=11[m];[1]afade=t=in:d=0.4,afade=t=out:st=3.2:d=1,volume=0.25,adelay=500|500[t];[m][t]amix=inputs=2:duration=first:normalize=0" -b:a 160k public/audio/acufenos-musica.mp3
npm run acufenos   # → out/acufenos.mp4
```

## Vértigo posicional: los cristalitos del oído (90 s, Remotion + three.js, oído interno en 3D)

Reel `VertigoPosicional` (`src/vertigo/VertigoPosicional.tsx`), con "SALUD" arriba y el marco neón. El oído interno está modelado en three.js (`@remotion/three`): vestíbulo, cóclea en espiral, tres canales semicirculares con su ampolla y las otoconias. Gancho "Te das vuelta en la cama… ¡y TODO gira!" con una habitación 3D que da vueltas; después qué es el VPPB, anatomía con etiquetas que siguen al modelo, los cristales en el utrículo, cómo se sueltan y caen al canal posterior, por qué gira (cristales que arrastran el líquido y doblan la cúpula), síntomas, la maniobra de Epley con una persona 3D y cabeza transparente donde se ven los cristales volviendo a su lugar, señales de alarma (107 / 911) y cierre "¿Te pasó alguna vez?".

```bash
python3 scripts/musica_reel.py --paginas 7,8,11,9,9,10,8,11,6,6,5 --bpm 92 --transponer 5 --estilo suave --salida m.wav
ffmpeg -i m.wav -af loudnorm=I=-18:TP=-2:LRA=11 -ar 44100 -codec:a libmp3lame -b:a 160k public/audio/vertigo-musica.mp3
npm run vertigo   # → out/vertigo.mp4 (usa --gl=swangle)
```

## Skill del proyecto: `reel-salud`

En `.claude/skills/reel-salud/` está el procedimiento para armar reels nuevos como los anteriores (reglas de contenido, gancho y cierre, tabla de estilos, plantilla de código, registro, música, revisión con capturas, render, verificación y entrega) y `catalogo.md` con todos los temas hechos, para no repetirlos. Claude Code lo carga solo en las sesiones de este repo.

## Ojo seco y pantallas: la regla 20-20-20 (90 s, estilo cuaderno)

Reel `OjoSeco` (`src/ojoseco/OjoSeco.tsx`): gancho "Mientras mirás esto… ¿cuántas veces parpadeaste?", contador de parpadeos charlando vs. frente a la pantalla (ojos dibujados que parpadean), las 3 capas de la lágrima que se evaporan y se reponen con cada parpadeo, síntomas de fatiga visual digital, la regla 20-20-20 (reloj, 6 metros, cuenta regresiva de 20 s), "probalo ahora" con 5 parpadeos guiados, más trucos, señales de alarma y cierre. Música original suave.

```bash
npm run ojo-seco   # → out/ojo-seco.mp4
```

## Bostezos: por qué se contagian (90 s, Remotion, estilo minimalista)

Reel `Bostezos` (`src/bostezos/Bostezos.tsx`), con la etiqueta "MENTE" arriba y acento naranja: gancho "¿Bostezaste leyendo esto?" con una cara que bosteza, alcanza con ver, oír, leer o pensar un bostezo, un bostezo dura unos 6 s (y ya bostezamos en la panza), la hipótesis de enfriar el cerebro (con termómetro animado) y el mito del oxígeno, la cadena de contagio (zonas motoras que se activan; neuronas espejo como idea discutida), más contagio con familia y amigos (Norscia y Palagi, 2011), datos curiosos (desde los 4–5 años, menos con la edad, chimpancés, perros), cómo frenarlo (respirar por la nariz, algo frío en la frente) y cierre "Confesá: ¿cuántas veces bostezaste?". Música original suave.

```bash
npm run bostezos   # → out/bostezos.mp4
```

## Efecto placebo y nocebo (90 s, Remotion, estilo revista)

Reel `PlaceboNocebo` (`src/placebo/PlaceboNocebo.tsx`), con la sección "MENTE" arriba y el título "El poder de lo que esperás": gancho "Esta pastilla no tiene nada adentro" (cápsula animada que se abre y deja caer azúcar), qué es el placebo, el cerebro liberando endorfinas mientras baja un medidor de dolor, los detalles que cambian el efecto (dos pastillas, inyección, precio), el placebo "a cara descubierta", el nocebo con un prospecto que se despliega, "9 de cada 10" molestias con estatinas que aparecían también con placebo (estudio de 2021), los límites (alivia síntomas, no cura enfermedades) y cierre "Lo que esperás también es parte del tratamiento". Música original suave.

```bash
npm run placebo   # → out/placebo-nocebo.mp4
```

## Por qué olvidamos los sueños al despertar (90 s, Remotion, estilo noche, bilingüe)

Reel `OlvidarSuenos` (`src/suenos/OlvidarSuenos.tsx`), con todo el texto en español y su traducción al inglés debajo: gancho del sueño que se desarma en partículas al abrir los ojos; todos soñamos varias veces por noche y olvidamos la mayoría en minutos; 4 razones: el hipocampo ("grabador") se despierta último, en REM falta noradrenalina, hacen falta ~2 minutos despierto para guardarlo, y un borrado activo (neuronas en ratones, 2019) con una goma que borra el sueño; qué sueños sí se recuerdan; "sí soñás"; 5 trucos para recordarlos y cierre con pregunta para comentarios. Música original suave.

```bash
npm run suenos   # → out/olvidar-suenos.mp4
```

## El hipo: ¿para qué sirve un reflejo "inútil"? (90 s, Remotion, estilo pizarrón, bilingüe)

Reel `Hipo` (`src/hipo/Hipo.tsx`), con todo el texto en español y su traducción al inglés debajo (en celeste): gancho "HIC! Tu cuerpo hace esto desde antes de nacer… ¿Y para qué sirve?", el mecanismo animado (el diafragma baja de golpe y la glotis se cierra: "hic"), el circuito del reflejo (estómago → nervio vago → tronco cerebral → nervio frénico → diafragma) y sus disparadores, "¿inútil?" (hipo fetal desde la semana 9, prematuros unos 15 min por día), tres hipótesis con dibujo propio (eco de la respiración por branquias del renacuajo, sacar el aire de la panza al mamar, entrenar al cerebro: ondas cerebrales tras cada hipo en recién nacidos, UCL 2019), los trucos caseros (poca evidencia; más de 48 h → consultar) y cierre "Quizás el hipo es un recuerdo de cuando eras renacuajo… y bebé" con pregunta para comentarios. Música original suave.

```bash
npm run hipo   # → out/hipo.mp4
```

## Por qué se "duerme" la pierna (90 s, Remotion, estilo cómic, bilingüe ES/EN)

Reel `PiernaDormida` (`src/pierna/PiernaDormida.tsx`): gancho "te parás… y tu pierna es de gelatina", el mito de que la pierna "duerme" (sello ¡NO DUERME!), la pierna con el nervio como cable de mensajes y un peso que lo aplasta, zoom al nervio con su vasito de sangre (pinza que lo cierra, glóbulos que se frenan, medidor de oxígeno que baja y el nervio que se apaga), qué sentís (adormecida, pesada, hormigueo: parestesia), por qué hormiguea al soltar (vuelve la sangre y el nervio dispara señales desordenadas: chispas), qué hacer, señales de alarma (107 / 911 si es de golpe en un lado del cuerpo) y cierre con pregunta. Texto en español con traducción al inglés. Música original enérgica.

```bash
npm run pierna   # → out/pierna-dormida.mp4
```

## Reel: el estornudo fótico (90 s, neón, bilingüe)

`src/estornudo/EstornudoFotico.tsx`. Por qué hay gente que estornuda al mirar el sol: gancho con cara que estornuda, 1 de cada 4 personas, el nombre ACHOO, herencia dominante (árbol familiar), nervio óptico y trigémino (animación), Aristóteles y Bacon, precauciones y cierre con pregunta. Texto en español con traducción al inglés. Música original en `public/audio/estornudo-musica.mp3`.

```bash
npm run estornudo
```

## Por qué se arrugan los dedos en el agua (90 s, Remotion, estilo acuarela, bilingüe)

Reel `DedosArrugados` (`src/dedos/DedosArrugados.tsx`), con la sección "SALUD" arriba y el texto en español con su traducción al inglés: gancho "Tus dedos no se arrugan por absorber agua: los arruga tu sistema nervioso" (yema que se arruga en el agua), el mito de la esponja, la pista de los años 30 (si el nervio mediano está dañado, esos dedos quedan lisos), el mecanismo animado en 4 pasos (poros, nervios, vasos que se achican, piel que se hunde), el mismo patrón cada vez (2025), los surcos como cubierta de lluvia, los estudios de agarre de 2013 y 2021, el de 2014 que no encontró ventaja, cuándo consultar y cierre "tu cuerpo te puso cubiertas de lluvia" con pregunta. Música original suave.

Fuentes: Kareklas 2013 (Biology Letters), Haseleu 2014 (PLOS ONE), Davis 2021 (PLOS ONE), German y Laytin 2025 (Binghamton).

```bash
npm run dedos   # → out/dedos-arrugados.mp4
```

## El crujido de los nudillos (90 s, Remotion, estilo pixel retro, bilingüe)

Reel `CrujidoNudillos` (`src/nudillos/CrujidoNudillos.tsx`), en español con traducción al inglés: gancho "SUBÍ EL VOLUMEN… ¡CRAC! Eso no fue un hueso" (con el crac en el audio), la abuela y "te va a dar artritis", la articulación por dentro, la burbuja de gas animada (se separan los huesos, baja la presión, aparece la burbuja), el debate 2015/2018 sobre qué suena exactamente, la recarga de unos 20 minutos, el jefe final "El mito" con barra de vida (estudios de 1990 y 2011), el K.O. del Dr. Unger (50 años crujiéndose una sola mano), cuándo consultar y cierre "No se gastan tus huesos: son burbujas". Chiptune original más un efecto "crac" sintetizado con `scripts/crac.py`.

Fuentes: Castellanos y Axelrod 1990, Unger 1998, deWeber 2011 (JABFM), Kawchuk 2015 (PLOS ONE), Chandran Suja y Barakat 2018 (Scientific Reports).

```bash
npm run nudillos   # → out/crujido-nudillos.mp4
```

## La piel de gallina (90 s, Remotion, estilo cuaderno, bilingüe)

Reel `PielDeGallina` (`src/gallina/PielDeGallina.tsx`), en español con traducción al inglés: gancho "Tu cuerpo todavía intenta inflar un pelaje… que ya no tenés" (antebrazo que se eriza y pelaje fantasma), los disparadores (frío, susto, una canción), el mecanismo animado en 3 pasos (nervio, músculo erector, granito), para qué servía (aire atrapado como campera y gato que se infla), la línea de tiempo del pelaje, por qué pasa con la música, el hallazgo de 2020 en ratones (nervio y músculo ayudan a que crezca pelo), cuándo consultar y cierre "es tu pelaje fantasma" con pregunta. Música original suave.

Fuentes: Shwartz 2020 (Cell; resumen de NIH y Harvard), McPhetres 2024 (PLOS ONE), Rogers 2004 (Current Anthropology), Harvard Health 2020.

```bash
npm run gallina   # → out/piel-de-gallina.mp4
```

## El "brain freeze" del helado (90 s, Remotion, estilo minimalista, bilingüe)

Reel `BrainFreeze` (`src/helado/BrainFreeze.tsx`), en español con traducción al inglés: gancho "El helado te toca el paladar… ¿y te duele la frente?" (cara que muerde un cucurucho y se le congela la frente), el nombre médico (cefalea por estímulo frío) y qué tan común es, "tu cerebro no se congela", el mecanismo animado en 4 pasos (paladar, vasos, nervio trigémino, frente), el dolor referido como dos cables que comparten línea, el experimento de 2012 con agua helada, rápido vs. despacio (27 % y 13 %), cómo cortarlo, cuándo consultar y cierre con pregunta. Música original suave.

Fuentes: Kaczorowski 2002 (BMJ, 145 estudiantes), Serrador 2012 (resumen de congreso, Experimental Biology, 13 voluntarios), "Cold-stimulus headache" (Wikipedia). El mecanismo se presenta como hipótesis.

```bash
npm run helado   # → out/brain-freeze.mp4
```

## Por qué no podemos hacernos cosquillas (90 s, Remotion, estilo pizarrón, bilingüe)

Reel `Cosquillas` (`src/cosquillas/Cosquillas.tsx`), en español con traducción al inglés: gancho "Hacete cosquillas. Ahora… ¿Nada? Tu cerebro te arruinó la sorpresa", la misma cosquilla hecha por otro o por vos, el mecanismo animado en 4 pasos (orden, copia al cerebelo, predicción, volumen bajo), la resta entre lo que toca y lo que se predijo, el experimento del robot con retraso, para qué sirve, los dos tipos de cosquillas, el truco para defenderte (con el debate actual sobre el mecanismo) y cierre "Para reírte así, hace falta alguien más". Música original suave a unos -17 LUFS.

Fuentes: Blakemore, Wolpert y Frith 1998 (Nature Neuroscience) y 1999 (NeuroImage), Blakemore en Scientific American, Proelss 2022 (Phil. Trans. R. Soc. B, 11 personas), "Knismesis and gargalesis" (Wikipedia). Las barras del robot son ilustrativas.

```bash
npm run cosquillas   # → out/cosquillas-propias.mp4
```

## Los ruidos de la panza (90 s, Remotion, estilo cómic, bilingüe)

Reel `RuidosPanza` (`src/panza/RuidosPanza.tsx`), en español con traducción al inglés: gancho "Silencio total… y tu panza: ¡GRRRUUU! Y ni siquiera tenés hambre" (con el gruñido en el audio), el nombre "borborigmo", el intestino delgado como origen frecuente, el mecanismo animado (una contracción empuja líquido y gas), por qué vacía suena más fuerte, el "turno de limpieza" (complejo motor migratorio) animado, qué pasa si recién comiste, cómo bajarle el volumen, cuándo consultar y cierre "Tu panza no se queja: está trabajando" con pregunta. Música original más un gruñido sintetizado con `scripts/grunido.py`.

Fuentes: Scientific American ("Why does your stomach growl when you are hungry?"), Harvard Health ("Stomach growling and other digestive noise"), MedlinePlus ("Abdominal sounds"), Henry Ford Health, "Migrating motor complex" (Wikipedia). Las barras de volumen son ilustrativas.

```bash
npm run panza   # → out/ruidos-panza.mp4
```
