/**
 * bloquesSueltos.ts — v7.06 (mar 22-dic-2026, orden de Joseph: «mañana va a ser como el primer día… en este mes trata de repartir… del 1 ya todo tiene que
 * estar igual»). Días CONCRETOS (23 al 31-dic y las 6 sesiones ENAM de ene-feb) cuyo ENCAPS no sale del plan generado: bloques con su hora y sus pasos exactos (reparto cerrado
 * con el chat ENCAPS). plantillasV6.plantillaDelDia los aplica al final: quita los ids de `quitar`, añade `bloques` y, si vienen, cambia título y notas.
 * Los enlaces (campus, GoodNotes, página del día) NO van aquí —repo público—: van en el Calendar. Módulo HOJA: solo importa el tipo de la guía.
 */
import type { GuiaBloque } from './guia';

export interface BloqueSuelto { id: string; ini: string; fin: string; nombre: string; hecho: string; aviso?: string; pasos: [min: number, que: string, como: string][] }
export interface DiaSuelto { /** línea de la portada ese día (sustituye a la compuesta con ENCAPS + MIR) */ portada?: string; quitar?: string[]; /** id del bloque → nombre de ese día */ renombrar?: Record<string, string>; titulo?: string; /** sustituyen a las notas de la plantilla (las de corrida_s1.notas siguen delante) */ notas?: string[]; bloques: BloqueSuelto[]; /** v7.07: otro bloque de un frente que NO es ENCAPS (su guía, en GUIAS_FIJAS con su id) */ otros?: { id: string; ini: string; fin: string; nombre: string; plan: 'synapse' | 'usmle' }[]; /** v7.09: bloque que ese día va a otra hora (su guía se mueve con él) */ mover?: Record<string, { ini: string; fin: string }> }

const PAG = 'La página del día (enlace en el Calendar) trae los enlaces y las preguntas dentro de su tramo; si difiere, manda la página.';

/** v7.06b (mar 22-dic-2026, decisión delegada por Joseph): 6 sesiones ENAM de 45′, una por semana del 6-ene al 11-feb, en días-Research (en suspenso) a las
 *  13:30. No mueven ni quitan nada del plan: ocupan un hueco libre. Cubren lo que el ENAM pregunta y el plan ENCAPS toca poco. */
const enam = (n: number, tema: string, foco: string): DiaSuelto => ({
  quitar: ['rd'],
  bloques: [{ id: 'encaps-x1', ini: '13:30', fin: '14:15', nombre: `ENCAPS · ENAM ${n}/6 · ${tema}`, hecho: '12Q respondidas con su seguridad, los fallos con su regla y la conducta inicial dicha de memoria',
    aviso: 'Va en el hueco de Research (en suspenso): no quita minutos a nada. Es lo primero que se cae: si esa semana vas atrasado en ENCAPS, el hueco es para el ENCAPS. Si la convocatoria sale solo ENCAPS, las que queden se anulan.',
    pasos: [
      [2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'],
      [20, '12 PREGUNTAS REALES a ciegas (100 s cada una)', `${foco}. Son de ENAM; si no hay bastantes con clave oficial, de MIR. Las pone el chat ENCAPS en la página del día.`],
      [15, 'CORRECCIÓN + LECTURA', 'Cada fallo y cada dudosa, con su regla de una línea; lees solo el apartado de lo que fallaste.'],
      [5, 'CONDUCTA INICIAL de memoria', 'En voz alta y sin mirar: qué haces primero, con qué dosis y cuándo refieres.'],
      [3, 'REGISTRO Y TARJETAS', 'Dictas los fallos; el registro y las tarjetas los hace el chat ENCAPS.']] }],
});

export const DIAS_SUELTOS: Record<string, DiaSuelto> = {
  // v7.09 (mié 23-dic-2026, 14:33, orden de Joseph: «reestructura para que todo inicie el 26… si avanzo, bien, y si no avanzo nada, también bien»): el mié 23 y el jue 24 son días libres
  '2026-12-23': {
    portada: 'día libre: todo empieza el sáb 26-dic, desde cero',
    quitar: ['vibe', 'anki', 'encaps-am', 'encaps', 'syn', 'biz', 'rd', 'aurum', 'mir', 'encaps-pm', 'liv'],
    titulo: 'Día libre · todo empieza el sáb 26-dic', notas: [], bloques: [],
  },
  '2026-12-24': {
    portada: 'día libre: todo empieza el sáb 26-dic, desde cero',
    quitar: ['vibe', 'anki', 'encaps-am', 'encaps', 'syn', 'biz', 'rd', 'aurum', 'mir', 'encaps-pm', 'liv', 'usmle-mant'],
    titulo: 'Día libre · todo empieza el sáb 26-dic', notas: [], bloques: [],
  },
  '2026-12-25': { portada: 'día libre: todo empieza mañana, sáb 26-dic, a las 04:30', titulo: 'Feriado · día libre · todo empieza mañana, sáb 26-dic', notas: ['Mañana empieza todo, desde cero: 04:30 LIVIANO · 07:15 SYNAPSE · 07:45-12:45 ENCAPS (sin gimnasio) · 13:15 vibecoding · 14:45-16:45 MIR.', 'El jue 31-dic sí es día de plan.'], bloques: [] },
  '2026-12-26': {
    portada: 'hoy empieza todo: ENCAPS de 07:45 a 12:45 · MIR D1 + D2 de 14:45 a 16:45',
    quitar: ['encaps-sab', 'revision'],
    titulo: 'Sábado · HOY EMPIEZA TODO · ENCAPS de 07:45 a 12:45 (sin gimnasio)',
    renombrar: { liv: "LIVIANO · Academia (70': D1 + D2)", syn: "SYNAPSE · auditoría + lecciones 1 a 3 de AI Fluency (30')", vibe: 'IA · VIBECODING · respaldo de n8n (15′) + redeploy (30′)', mir: 'MIR · dos sesiones: D1 (14:45) y D2 (15:45)', biz: 'BUSINESS · audio opcional en el almuerzo (Spark, las dos lecturas)' },
    notas: ['Hoy no hay AURUM ni revisión semanal. El lun 28-dic empiezan Derma, AURUM y USMLE.'],
    bloques: [
      { id: 'encaps-x1', ini: '07:45', fin: '12:45', nombre: 'ENCAPS · 6 tests + Cuidado Integral S1-S5 y S8', hecho: 'los 6 tests terminados (se guardan solos) y «listo» escrito en el chat ENCAPS', aviso: `Hoy sin gimnasio: solo ENCAPS hasta las 12:45. Si vas tarde, el botón «Empiezo ahora» de la página recoloca el bloque; lo que no quepa cae en este orden: CI S8, S5, S4, S3. ${PAG}`, pasos: [
        [3, 'ARRANQUE', 'Abre la página del día, entra en GoodNotes y escribe «listo» en el chat ENCAPS.'],
        [10, 'EVAL DE VACUNAS · 5 preguntas reales', 'A 72 s, con tu seguridad. No cuenta en el % ciego.'],
        [41, 'PRE-TEST 2/2 · 20 preguntas reales', '24′ a 72 s, sin buscar, y 17′ de corrección.'],
        [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
        [10, 'RE-TEST de la primera eval · 5 preguntas', 'Cerrado: la solución sale al final.'],
        [18, 'LECTURA CI S1', 'Theoesencial de Cuidado Integral, por las páginas exactas de la página del día.'],
        [10, 'CONTROL 3a · 7 preguntas de CI S1', 'Sin mirar el texto.'],
        [23, 'LECTURA CI S2 · tamizajes de cáncer y cáncer infantil', 'Una pasada activa, con enlace por página.'],
        [10, 'CONTROL 3b · 5 preguntas de CI S2', 'Sin mirar el texto.'],
        [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
        [22, 'LECTURA CI S3 · adolescente, joven y salud mental', 'Una pasada activa, con enlace por página.'],
        [20, 'LECTURA CI S4 · adulto, adulto mayor, diabetes e hipertensión', 'Una pasada activa, con enlace por página.'],
        [18, 'LECTURA CI S5 · climaterio y tuberculosis', 'Una pasada activa, con enlace por página.'],
        [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
        [40, 'BANCO III-5 · 25 preguntas', '30′ a 72 s y 10′ de corrección.'],
        [5, 'PAUSA', 'Corta.'],
        [35, 'LECTURA CI S8 · dengue y el resto de la sesión', 'Por las páginas exactas. Es lo primero que cae si vas tarde.'],
        [5, 'CIERRE', '«Listo» en el chat ENCAPS: registra los tests y hace las tarjetas.']] },
    ],
  },
  '2026-12-27': { quitar: ['pc', 'feynman', 'anki-dom'], titulo: 'Domingo de plan · ENCAPS 04:15 + mini-sim 04:32 + 07:15 · vibecoding, MIR y Business en audio', renombrar: { vibe: 'IA · VIBECODING · paso 3/5: ruteo por subtema (45′)', mir: 'MIR · D3 (45′)', biz: 'BUSINESS · audio opcional en el viaje de vuelta (In Defense of Food)' }, notas: ['Hoy no hay AVANCE de S1, ni SYNAPSE, ni LIVIANO, ni Anki USMLE: sus huecos son del mini-sim (04:32), del vibecoding 3/5 (15:30) y de MIR (16:15-17:00). El SHIP de S1 sigue el dom 3-ene. Después de las 17:00 no hay estudio (baile); el Business de las 19:30 es solo audio y opcional.'], bloques: [
    { id: 'encaps-x1', ini: '04:32', fin: '05:32', nombre: 'ENCAPS · MINI-SIM 1/3 · 25 preguntas a ciegas + corrección', hecho: 'las 25 terminadas y una regla por fallo, en el chat ENCAPS', aviso: PAG, pasos: [
      [2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'],
      [30, 'MINI-SIM 1/3 · 25 preguntas reales', 'A 72 s, sin pausa: en la 10 te quedan 18′; en la 20, 6′.'],
      [20, 'CORRECCIÓN', 'Primero los fallos que marcaste «segura»; después, las dudosas y los demás fallos.'],
      [8, 'REGLAS', 'Una por fallo, al chat ENCAPS; abre Anki y escribe «reactiva».']] },
  ] },
  '2026-12-28': { quitar: ['liv'], renombrar: { vibe: 'IA · VIBECODING · S1 4/5 verificar en vivo + 5/5 commit [S1] (45′)', syn: "SYNAPSE · lecciones 4 a 7 de AI Fluency (30')", aurum: "AURUM · closer de ventas (60': D1 + D2)", mir: 'MIR · D4: test de cierre + Deep Work (1 h)' }, otros: [{ id: 'usmle-mant', ini: '17:15', fin: '18:00', nombre: 'USMLE · MANTENIMIENTO 1/12 + 2/12 (1Q a fondo + 1Q de validación)', plan: 'usmle' }], bloques: [] },
  '2026-12-29': { renombrar: { syn: "SYNAPSE · lecciones 8 a 11 de AI Fluency (30')", aurum: "AURUM · closer de ventas (60': D3 + D4)", mir: 'MIR · D5: test de cierre + Deep Work (1 h)' }, bloques: [] },
  '2026-12-30': { renombrar: { syn: "SYNAPSE · lecciones 12 y 13 de AI Fluency + «Course quiz» (30')", aurum: "AURUM · closer de ventas (60': D5 + D6)" }, bloques: [] },
  '2026-12-31': {
    quitar: ['rd'], renombrar: { aurum: "AURUM · closer de ventas (60': D7 + D8)", 'usmle-mant': 'USMLE · MANTENIMIENTO 4/12 (free recall + 1 pregunta de S1 + First Aid)' },
    bloques: [
      { id: 'encaps-x1', ini: '13:25', fin: '14:15', nombre: 'ENCAPS · BANCO II-8 paquete ENT y tamizaje (HEARTS) + cola larga II-7', hecho: '20Q respondidas con su seguridad y los fallos con su regla', aviso: 'Va en el hueco del Research (en suspenso); antes estaba el sáb 26 a las 14:45. El test lo arma el chat ENCAPS antes de hoy, sin nada que destape el mini-sim de las 16:15.', pasos: [
        [2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'],
        [30, '20 PREGUNTAS a ciegas en un solo test (≈90 s cada una)', '15-16 de II-8 y 4-5 de II-7 (valoración del adulto mayor).'],
        [10, 'CORRECCIÓN', 'Cada fallo y cada dudosa, con su regla de una línea.'],
        [5, 'MATERIAL · solo si fallaste 2 o más de II-8', 'La página exacta la pone el chat ENCAPS.'],
        [3, 'REGISTRO Y TARJETAS', 'Los hace el chat ENCAPS.']] },
    ],
  },
  // v7.09: MIR D8 + D9 en su doble sesión; AURUM (D9, 30′) pasa al hueco del Research (en suspenso)
  '2027-01-04': { quitar: ['rd'], mover: { aurum: { ini: '13:30', fin: '14:00' }, mir: { ini: '14:15', fin: '16:15' } }, renombrar: { mir: 'MIR · dos sesiones: D8 (14:15) y D9 (15:15)' }, bloques: [] },
  '2027-01-06': enam(1, 'Obstetricia: hemorragias', 'Aborto, ectópico, placenta previa, desprendimiento y hemorragia posparto'),
  '2027-01-14': enam(2, 'Emergencias: RCP e intoxicaciones', 'RCP básica y avanzada; intoxicación por organofosforados, paracetamol y monóxido de carbono'),
  '2027-01-20': enam(3, 'Obstetricia: hipertensión, parto y puerperio', 'Preeclampsia y eclampsia, atención del parto y sepsis puerperal'),
  '2027-01-28': enam(4, 'Infecciosas y animales ponzoñosos', 'Dengue grave, malaria y leptospirosis; ofidismo y loxoscelismo'),
  '2027-02-03': enam(5, 'Trauma', 'ABCDE, shock, trauma craneoencefálico, de tórax y de abdomen'),
  '2027-02-11': enam(6, 'Cirugía: abdomen agudo y quemados', 'Apendicitis, colecistitis, obstrucción y perforación; quemados: extensión, fluidos y referencia'),
};

const YT = (id: string, s: number): string => `https://www.youtube.com/watch?v=${id}&t=${s}s`;
const AIF = 'https://academy.claude.com/courses/ai-fluency-framework-foundations';
/** Guías escritas a mano de un frente en un día concreto (clave = frente de la guía). La franja es la de PLAN de su bloque: plantillasV6 la lleva a su hora real. */
const GUIAS_FIJAS: Record<string, Record<string, GuiaBloque>> = {
  '2026-12-26': {
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S1 · APEX end-to-end — respaldo del n8n vivo (1/5) + redeploy (2/5)', totalMin: 45,
      pasos: [
        { min: 4, que: 'PREDICE · 4 preguntas en la página del día', como: 'Antes de leer lo demás: lo de abajo trae respuestas. La página, en el enlace del Calendar, abierta en el PC.' },
        { min: 12, que: 'RESPALDO del n8n vivo · 3 ficheros en backups\\: el JSON del workflow y el código de los 2 nodos ★ (live_*.js)', como: 'Desde el historial de versiones: anota fecha y hora de la que corre hoy. El JSON lleva la clave de Supabase: nunca a un repo. Sin respaldo no se pega ni se publica.', enlace: { t: 'nodo Code', url: 'https://docs.n8n.io/build/code-in-n8n/using-the-code-node' } },
        { min: 1, que: 'SEMÁFORO · un comando de la página: verde o rojo', como: 'Solo mira, no cambia nada. Rojo: dice qué falta. A las 04:34 sin verde, hoy no se pega.' },
        { min: 5, que: 'Redeploy: node_parsear_tarjeta_v2_3.js → ★ Parsear Tarjeta · node_crear_nota_v2_3.js → ★ Crear Nota Obsidian', como: 'NO es n8n_parser_v2_3.js, y los otros nodos no se tocan. Ctrl+A, Ctrl+C → doble clic en el nodo, clic en el código, Ctrl+A, Ctrl+V. Ctrl+F «v2.5.1» debe salir en los dos.', enlace: { t: 'nodo Code', url: 'https://docs.n8n.io/build/code-in-n8n/using-the-code-node' } },
        { min: 1, que: 'PUBLISH → Publish, como tarde a las 04:40', como: 'Si vas tarde, no publiques: queda en borrador y se publica el dom 27-dic, a las 15:30. Guardar no basta en n8n 2.x: el botón tiene que acabar en «Published».', enlace: { t: 'Publish', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' } },
        { min: 8, que: 'APEX [TEST S1] (Ctrl+Shift+A, una vez) → n8n › Executions → la 1.ª', como: 'Que salga en verde no basta: compara la salida de los 3 nodos con la tabla de la página y anota ejecución, ankiNoteId y filepath.' },
        { min: 5, que: 'SUSPENDER la [TEST S1] en Anki, o volver a la versión anterior si salió mal', como: 'Browse: "TEST S1" -is:suspended → Ctrl+J: así no sale en tus repasos. Si salió mal, primero la versión que anotaste; después apunta el nodo y el mensaje.' },
        { min: 4, que: 'COMPROBAR tus predicciones', como: 'En la página. Si falta tiempo, esto es lo que se salta.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal (S1: sin commit ni stash)', como: 'Dónde quedaste: paso, nodo y ejecución. En el SHIP del dom 3-ene va el test del parser (\`node D:\\agente_estudio\\scripts\\test_parser_multilinea.js\`). El bloque acaba a las 14:00; hasta las 14:45, descanso.' },
      ],
      recursos: [{ t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' }], hecho: 'el respaldo en backups\\ (JSON + 2 live_*.js) y el redeploy publicado y probado, o pendiente, con su nota',
      planB: 'Si el tiempo no da, el respaldo va primero y el redeploy pasa al dom 27-dic, a las 15:30.',
      aviso: 'Sáb 26-dic 13:15-14:00, a hora fija. Base cero · fase 1/3 (guiado: predice → corre → investiga). Hoy empieza S1, con dos pasos en la sesión. Si algo difiere, manda la página del día. El PC, encendido con Anki y n8n.',
    },
    synapse: {
      franja: '07:15–07:45', plan: 'synapse', titulo: 'SYNAPSE S1 · F0 — auditoría y lecciones 1, 2 y 3 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 3, que: 'AUDITORÍA F0', como: 'Academy → Sign in → «Your journey». No apuntes nada: los 4 cursos de F0 cuentan como pendientes. Si sale «Import your Skilljar progress», NO lo pulses. A las 07:18 sigue, aunque no hayas terminado.', enlace: { t: 'Academy', url: 'https://academy.claude.com' } },
        { min: 5, que: 'Lección 1 · «Introduction to AI Fluency» (vídeo 4:22)', como: '1,0× con subtítulos en inglés. Anota los 4 adjetivos que definen trabajar bien con la IA.', enlace: { t: 'L1 ↗', url: `${AIF}/introduction-to-ai-fluency` } },
        { min: 8, que: 'Lección 2 · «Why do we need AI Fluency?» (vídeo 6:22)', como: 'Anota las 3 formas de trabajar con la IA (Automation · Augmentation · Agency), con un ejemplo tuyo de cada una.', enlace: { t: 'L2 ↗', url: `${AIF}/why-do-we-need-ai-fluency` } },
        { min: 7, que: 'Lección 3 · «The 4D Framework» (vídeo 5:20) · la que más vas a reutilizar', como: 'Anota una línea por cada D: Delegation · Description · Discernment · Diligence. Los ejercicios de la web no van hoy.', enlace: { t: 'L3 ↗', url: `${AIF}/the-4d-framework` } },
        { min: 7, que: 'CIERRE · recordar sin mirar', como: 'Las 5 preguntas de la página del chat SYNAPSE (enlace en el Calendar): en voz alta o con una línea; después compara y copia tus notas al chat.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '3 lecciones · 16:04 de vídeo' }],
      hecho: '3 lecciones vistas, 5 preguntas respondidas sin mirar y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 20′: salta la auditoría y la lección 1. Con 10′: solo la lección 3. Sin PC, los mismos vídeos están en YouTube (página del chat).',
      aviso: 'El curso empieza hoy, desde cero. A las 07:45 empieza el ENCAPS. El lun 28-dic, las lecciones 4 a 7. El audio y la lectura son opcionales hasta el mié 30-dic.',
    },
    liviano: {
      franja: '17:15–18:25', plan: 'liviano', titulo: 'LIVIANO D1 + D2 · FISIOLOGÍA — La obesidad como enfermedad · Set point', totalMin: 70,
      pasos: [
        { min: 13, que: 'D1 · LECTURA · Schwartz 2017 › Abstract + Essential Points + Essential Points › Definition + Essential Points › Rationale… = 1231 palabras', como: 'A 100 palabras/min (inglés de arranque): una pasada activa subrayando causa → efecto, sin traducir palabra por palabra. Busca por qué la obesidad NO es acumulación pasiva de calorías, sino un fallo del sistema que regula el peso.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 6, que: 'D1 · TARJETAS de mecanismo (3)', como: 'De APEX::LIVIANO::fisiologia (Empresa › LIVIANO › Academia › HOY). Tu anverso, sin cloze.' },
        { min: 2, que: 'D1 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas; corrige en rojo.' },
        { min: 14, que: 'D1 · APLICACIÓN · 2 tomas en voz alta: «la obesidad es una enfermedad del sistema que regula el peso, no falta de voluntad»', como: 'Con 2 ejemplos cotidianos; nota de voz ≤60 s. Escucha la 2.ª y corrige una cosa. Persona con obesidad, sin culpa.' },
        { min: 16, que: 'D2 · LECTURA · Schwartz 2017 › Energy Homeostasis… › Background + Mechanisms… › Mechanisms for biological defense of elevated body-fat mass = 1547 palabras', como: 'A 100 palabras/min. Busca cómo el cerebro detecta y corrige las desviaciones del peso que «defiende».', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 5, que: 'D2 · TARJETAS de mecanismo (3)', como: 'En Academia, abre la D2 en la lista de próximas lecciones.' },
        { min: 2, que: 'D2 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas.' },
        { min: 12, que: 'D2 · APLICACIÓN · la metáfora del TERMOSTATO en 5 líneas', como: 'Escríbela y dila una vez en voz alta. Contársela a alguien de casa, cuando puedas.' },
      ],
      recursos: [{ t: 'Schwartz 2017 (Endocrine Society, acceso libre)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' }],
      hecho: 'las dos lecturas, 6 tarjetas en APEX::LIVIANO::fisiologia, la grabación de la D1 y el termostato escrito, con sus dos ✓',
      planB: 'Con 35′: la D1 entera; la D2 pasa al mar 29-dic y desde ahí se corre una. Fuente caída: las tarjetas y las dos aplicaciones.',
      aviso: 'Sáb 26-dic 04:30-05:40, a hora fija: dos temas seguidos (35′ + 35′). La D3, el mar 29-dic, a su hora de siempre; desde ahí, una por día.',
    },
    business: {
      franja: '13:00–13:25', plan: 'business', titulo: 'BUSINESS D6 · BIOLOGIA — Spark (Ratey), las dos lecturas en audio (opcional)', totalMin: 25,
      pasos: [
        { min: 24, que: 'ESCUCHAR · Talks at Google · «In Spark | Dr. John Ratey» (49:12) → 0:00-35:48 a 1,5×', como: 'Las dos lecturas seguidas: hasta 21:02, BDNF y por qué el ejercicio va ANTES del plan; desde ahí, atención, ansiedad y ánimo. Mientras almuerzas: solo audio.', enlace: { t: '▶ Tramo', url: 'https://www.youtube.com/watch?v=Bmc0ERKfjP0' } },
        { min: 1, que: 'NOTA · una línea', como: 'Qué cambia en tu mañana. Las 2 sesiones de fuerza de la semana ya están en tu calendario: solo confírmalas.' },
      ],
      recursos: [{ t: 'In Spark | Dr. John Ratey (Talks at Google)', url: 'https://www.youtube.com/watch?v=Bmc0ERKfjP0' }],
      hecho: 'el tramo escuchado y una línea escrita', planB: 'Es opcional: si no lo oyes, no se recupera; el lun 28 sigues con la D8.',
      aviso: 'Sáb 26-dic 12:50 (25′), a hora fija, con el almuerzo: las dos primeras lecturas, juntas.',
    },
  },
  '2026-12-27': {
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S1 · APEX end-to-end — construir (3/5): mazo, carpeta y ruteo por subtema', totalMin: 45,
      pasos: [
        { min: 5, que: 'OBJETIVO del día + la P3 del sáb 26-dic', como: '`node D:\\joseph-md-app\\DATA\\_scripts\\journal_hoy.js --abrir` y una línea con el objetivo. Abre la página del sáb 26 y mira qué marcaste en la P3: hoy se comprueba.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
        { min: 10, que: 'ANKI · ¿la [TEST S1] del sáb 26-dic cayó en APEX::USMLE::Cardiology?', como: 'En el submazo, no en el mazo raíz: Browse › deck:APEX::USMLE* › ordena por «Created» (amarilla = suspendida).' },
        { min: 10, que: 'OBSIDIAN · ¿la nota cayó en 01_USMLE\\UWorld\\Cardiology\\APEX_creados?', como: 'Búscala por «TEST S1»: va en su título, no en el nombre del fichero. Compara su carpeta con el filepath de la ejecución.', enlace: { t: '◆ Obsidian · 01_USMLE', url: 'obsidian://open?vault=Vault_Medicina%20MIR_Joseph&file=01_USMLE' } },
        { min: 15, que: 'Si cayó bien: LEE las líneas 321, 364 y 417-419 de node_parsear_tarjeta_v2_3.js · si cayó mal: CORRIGE el MAPPING de su línea 5', como: 'Claude Code en D:\\agente_estudio: «¿qué entrada del MAPPING y qué líneas deciden mazo y carpeta para Cardiology + UWorld?» Si cayó mal, el fallo está en ese fichero, no en _mapping_slim.json: test hasta «0 failed», pegar (04:34 como tarde), publicar (04:40 como tarde), otra prueba y suspenderla. Si no llegas, queda para la sesión de mañana.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal (S1: sin commit ni stash)', como: 'Dónde quedaste: paso, nodo y ejecución. Qué construí · qué aprendí · % del código que entiendo · bloqueo. A las 16:15 va MIR.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
      ],
      recursos: [{ t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' }, { t: 'n8n · publicar', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' }], hecho: 'mazo y carpeta comprobados, nota de estado y entrada del journal',
      planB: 'Sin PC: 3 líneas en el journal del móvil. El mazo y la carpeta los comprueba el comando de evidencia de mañana; leer las líneas del código pasa al mar 29-dic.',
      aviso: 'Hoy domingo, a hora fija (15:30-16:15). ¿El sáb 26-dic no se publicó? Hoy va eso primero, con su página: pegar a las 04:34 y publicar a las 04:40, como tarde. Si hoy tampoco, va mañana, y el 4/5 y el 5/5 pasan al mar 29-dic. Ese día, del 3/5 solo se miran el mazo y la carpeta. Base cero · fase 1/3 (guiado: predice → corre → investiga).',
    },
    business: {
      franja: '13:00–13:25', plan: 'business', titulo: 'BUSINESS D7 · BIOLOGIA — In Defense of Food (Pollan), partes 1-3 en audio (opcional)', totalMin: 25,
      pasos: [
        { min: 21, que: 'ESCUCHAR · Talks at Google · «In Defense of Food | Michael Pollan» (59:13) → 1:22-21:37 a 1,0×', como: 'Nutricionismo y dieta occidental; «come comida, no demasiada, sobre todo plantas». En el viaje: solo audio, sin mirar la pantalla.', enlace: { t: '▶ Tramo', url: 'https://www.youtube.com/watch?v=I-t-7lTw6mA&t=82s' } },
        { min: 4, que: 'NOTA DE VOZ · tus 3 reglas personales de comida', como: 'Dictadas. La lista de compras («comida real»: quinua, papa, huevos, palta, kiwicha), cuando vayas a comprar.' },
      ],
      recursos: [{ t: 'In Defense of Food | Michael Pollan (Talks at Google)', url: 'https://www.youtube.com/watch?v=I-t-7lTw6mA&t=82s' }],
      hecho: 'el tramo escuchado y las 3 reglas dictadas', planB: 'Es opcional: si no lo oyes, no se recupera; el lun 28 sigues con la D8.',
      aviso: 'Dom 27-dic 19:30-19:55, a hora fija, en el viaje de vuelta del baile. Desde el lun 28-dic, una por día.',
    },
  },
  '2026-12-28': {
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S1 · APEX end-to-end — verificar en vivo (4/5) + commit [S1] (5/5)', totalMin: 45,
      pasos: [
        { min: 5, que: 'OBJETIVO + PREDICE, antes de leer lo de abajo', como: '`node D:\\joseph-md-app\\DATA\\_scripts\\journal_hoy.js --abrir`. Escribe cuántos de los 4 criterios de la cabecera saldrán hoy en verde y, si alguno no, cuál y por qué.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
        { min: 7, que: 'MIRA con tus ojos la tarjeta y la nota [TEST S1]', como: 'Anki › Browse › "TEST S1" › Preview: el REVERSO acaba en «murmur LOUDER.)» y el CCSN, en «squatting/handgrip.» (sale seguido, sin saltos: es normal). Captura (Win+Mayús+S) y pégala en el journal: la pide el criterio 4. Obsidian: «Source clinical case» (5 líneas) y «Expanded pathophysiology» (4).', enlace: { t: '◆ Obsidian · 01_USMLE', url: 'obsidian://open?vault=Vault_Medicina%20MIR_Joseph&file=01_USMLE' } },
        { min: 4, que: 'BAJA de n8n la versión publicada (el JSON, a backups\\)', como: 'El botón de arriba a la derecha tiene que decir «Published»; si dice «Publish», no lo pulses: apúntalo y sigue. Historial de versiones › fila «Published» › ⋮ › Download. Lleva la clave de Supabase: nunca a un repo.', enlace: { t: 'n8n · publicar', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' } },
        { min: 4, que: 'EVIDENCIA · un comando lo comprueba todo y escribe DATA/USMLE/_apex_e2e_prueba.json', como: 'evidencia_s1.js --escribir (el comando entero, en el Calendar). No escribas el JSON a mano: se para. Copia su última línea en «qué construí». ROJO: hoy solo se arregla bajar el JSON o abrir Anki, y se repite; lo demás se apunta y va mañana, lo primero. Con ROJO no hay commit.' },
        { min: 5, que: 'Commit [S1], como tarde a las 04:45', como: 'Desde D:\\joseph-md-app: `git add DATA/USMLE/_apex_e2e_prueba.json` y `git commit -m "[S1] APEX end-to-end: redeploy de 2 nodos + evidencia" -- DATA/USMLE/_apex_e2e_prueba.json`. Sin `git add .` y sin push. Si dice «index.lock», espera 1 minuto y repite.' },
        { min: 3, que: 'VERIFY · node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 1', como: 'Lo esperado: 3 de 4; el 4.º, manual, se acepta en el SHIP del dom 3-ene. Compáralo con lo que predijiste.' },
        { min: 12, que: 'CIERRA lo que salga en rojo (el manual no cuenta)', como: 'Sin fichero, repite la evidencia. Sin commit, repite el commit. Test en rojo: corre `node D:\\agente_estudio\\scripts\\test_parser_multilinea.js` y apunta el caso que falla; hoy no se arregla. Sin rojos: las líneas del código que quedaran de ayer. Si no queda nada, acabas antes.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal', como: 'Con Ctrl+S. A las 04:55 paras: 05:00 = Anki sin excepción.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
      ],
      recursos: [{ t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' }, { t: 'n8n · publicar', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' }], hecho: 'la evidencia escrita, el commit [S1] hecho, el verify corrido y la entrada del journal',
      planB: 'Con 25′: baja el JSON, evidencia, commit, verify y cierre. Sin PC: 3 líneas en el journal del móvil y todo pasa al mar 29-dic a las 04:15, antes que la S2.',
      aviso: '¿Ayer no se publicó, o corregiste un fichero sin volver a publicarlo? Hoy va solo eso, con la página del sáb 26-dic: pegar a las 04:34 y publicar a las 04:40, como tarde. El 4/5 y el 5/5 pasan al mar 29-dic, antes que la S2. El PC, encendido con Anki y n8n antes de las 04:15.',
    },
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D1 + D2 · Todos vendemos · El nuevo ABC: sintonía, flotabilidad y claridad', totalMin: 60,
      pasos: [
        { min: 1, que: 'D1 · ARRANQUE', como: 'Abre la página del día (enlace en el Calendar) y lee el drill antes del vídeo.' },
        { min: 5, que: 'D1 · VER 3:32 en tres tramos: «Everything is Sales» 0:00-0:33 → «Advice for Sales People» 1:34-3:45 y 6:47-7:35', como: '1,0× con subtítulos en inglés. Solo esos tramos: enteros no caben.', enlace: { t: '▶ vídeo 1', url: YT('PtPo5V-aBKI', 0) } },
        { min: 2, que: 'D1 · TÉCNICA', como: 'La idea del día en una frase tuya.' },
        { min: 20, que: 'D1 · DRILL · «a quién sirvo y qué problema real le resuelvo», una frase para ALLPA y otra para Qori Golden', como: 'Sin precio ni metros: nombra el RESULTADO que busca quien compra. Pega las dos frases donde atiendes leads. Es la semilla del PITCH v1.' },
        { min: 2, que: 'D1 · CIERRE', como: 'Nota ◆ del día + ✓ en Empresa › AURUM.' },
        { min: 1, que: 'D2 · ARRANQUE', como: 'Lee el drill.' },
        { min: 4, que: 'D2 · VER 2:13 en dos tramos: «3 Rules to Master Sales» 0:00-0:42 → «I Trained Sales 2 Hours a Day for 5 Years» 3:08-4:39', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('NY9_i7TzXLQ', 0) } },
        { min: 2, que: 'D2 · TÉCNICA', como: 'Sintonía, flotabilidad y claridad: una palabra tuya para cada una.' },
        { min: 20, que: 'D2 · DRILL · tus 3 últimos chats reales de leads', como: 'Subraya cada vez que hablaste solo de características. Reescribe la apertura de uno para sintonizar primero: una pregunta sobre lo que el lead busca.' },
        { min: 3, que: 'D2 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM (pulsa ► para pasar a la D2).' },
      ],
      recursos: [{ t: 'Everything is Sales (Grant Cardone)', url: YT('PtPo5V-aBKI', 0) }, { t: 'Advice for Sales People (Grant Cardone)', url: YT('H7eevPm8WJo', 94) }, { t: '3 Rules to Master Sales (Grant Cardone)', url: YT('NY9_i7TzXLQ', 0) }, { t: 'I Trained Sales 2 Hours a Day (Grant Cardone)', url: YT('urZVPdf3brs', 188) }, { t: 'Opcional, viaje de las 18:55 · To Sell Is Human en audio, 0:00-17:40', url: YT('J6EjBwrdHgE', 0) }],
      hecho: 'los dos drills escritos y los dos ✓ en Empresa › AURUM', planB: 'Con menos tiempo: los dos drills nunca se saltan; los vídeos sí.',
      aviso: 'Dos lecciones en la hora. AURUM empieza hoy: del lun 28 al jue 31 van dos al día (D1 a D8) y desde el lun 4-ene, la D9 y una por día en sus fechas. La lectura L es opcional, en audio, en el viaje de las 18:55.',
    },
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S2 · F0 — lecciones 4 a 7 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 1, que: 'RECUERDO · las 4D del sáb 26-dic', como: 'En voz alta, sin mirar.' },
        { min: 7, que: 'Lección 4 · «Generative AI fundamentals» (vídeo 6:21)', como: 'Pon el vídeo en cuanto te sientes. Anota las 2 etapas del entrenamiento y qué es la ventana de contexto.', enlace: { t: 'L4 ↗', url: `${AIF}/generative-ai-fundamentals` } },
        { min: 8, que: 'Lección 5 · «Capabilities & limitations» (vídeo 7:20)', como: 'Anota 3 límites, con una o dos palabras cada uno; el error que provocan va en el cierre.', enlace: { t: 'L5 ↗', url: `${AIF}/capabilities-limitations` } },
        { min: 7, que: 'Lección 6 · «A closer look at Delegation» (vídeo 5:49) · la clave de hoy', como: 'Anota las 3 partes (Problem Awareness · Platform Awareness · Task Delegation) con una tarea tuya de esta semana.', enlace: { t: 'L6 ↗', url: `${AIF}/a-closer-look-at-delegation` } },
        { min: 3, que: 'Lección 7 · «Project planning and Delegation» (sin vídeo)', como: 'Elige un proyecto real de 1 h y escribe 3 tareas; al menos una, «juntos» o «IA»: es la que usas mañana. La conversación con Claude que pide la web no va hoy.', enlace: { t: 'L7 ↗', url: `${AIF}/project-planning-and-delegation` } },
        { min: 4, que: 'CIERRE · recordar sin mirar', como: 'Las preguntas de la página del chat SYNAPSE (enlace en el Calendar); copia tus notas al chat y pulsa el ✓.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '4 lecciones · 19:30 de vídeo' }],
      hecho: '4 lecciones hechas, el proyecto elegido y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 25′: sin el recuerdo y sin la lección 7, y 3′ de cierre (elige el proyecto antes de mañana a las 12:30). Con 10′: solo la lección 6. Si no hiciste la del sáb 26-dic, haz hoy esa y avisa al chat SYNAPSE.',
      aviso: 'Cuatro lecciones en los 30′. El audio y la lectura son opcionales hasta el mié 30-dic. Mañana, mar 29-dic, las lecciones 8 a 11.',
    },
    'usmle-mant': {
      franja: '17:15–18:00', plan: 'usmle', titulo: 'USMLE MANT 1/12 + 2/12 · S1 Lesión celular · 1Q a fondo + 1Q de validación', totalMin: 45,
      pasos: [
        { min: 1, que: 'Armar 2Q NUEVAS de Mehlman · «Pathology (General Principles) (Cellular pathology)» (37)', como: 'Question Bank Library › Mehlman - Step 1 QBank - 2026 › Select → «+ New Test» → Number of Questions: 2 (viene en 20) · Status: Unused · Tutor → BEGIN TEST.', enlace: { t: 'Qbankly ↗', url: 'https://qbankly.app/qbanks' } },
        { min: 19, que: 'Pregunta 1 · A FONDO', como: 'La viñeta una vez con las opciones tapadas → CCSN → SAQ → elige y anota tu seguridad → explicación entera → Educational Objective → auditoría.' },
        { min: 12, que: 'Pregunta 2 · de VALIDACIÓN', como: 'CCSN y SAQ antes de las opciones; explicación entera. A las 17:47, para.' },
        { min: 5, que: 'First Aid 2026 › Pathology › Cellular injury · 1 página', como: 'La de tu fallo o duda; sin ninguno, la de lesión reversible e irreversible.' },
        { min: 6, que: '1-2 tarjetas + ≤3 palabras', como: 'Dictadas al chat USMLE; hoy nace USMLE::Vocabulario.' },
        { min: 2, que: 'Bitácora', como: 'En la página del bloque (enlace en el Calendar).' },
      ],
      recursos: [], hecho: 'las 2 preguntas con su explicación leída, al menos 1 tarjeta dictada y la bitácora guardada',
      planB: 'Si vas tarde, recorta en este orden: First Aid → 2.ª tarjeta → palabras. Nunca la pregunta a fondo. Sin Unused: Status Incorrect del mismo System; nunca uWorld.',
      aviso: 'Hoy empieza el USMLE: la 1/12 y la 2/12 van juntas, en la hora de LIVIANO. La 3.ª pregunta de este subtema va en la 4/12, el jue 31-dic. Mañana, mar 29-dic a las 18:00, la 3/12.',
    },
  },
  '2026-12-29': {
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S2 · F0 — Description, Discernment y una vuelta del bucle (lecciones 8 a 11)', totalMin: 30,
      pasos: [
        { min: 5, que: 'Lección 8 · «A closer look at Description» (vídeo 4:21)', como: 'Las 3 partes: Product · Process · Performance. Anota en una palabra cuál sueles olvidar.', enlace: { t: 'L8 ↗', url: `${AIF}/a-closer-look-at-description` } },
        { min: 12, que: 'Lección 9 · «Effective prompting techniques» (vídeo 11:54) · la clave de hoy', como: 'Ponlo a las 12:35 en punto y no lo pauses. Sigue las 6 técnicas con la tabla de la página del chat SYNAPSE (enlace en el Calendar).', enlace: { t: 'L9 ↗', url: `${AIF}/effective-prompting-techniques` } },
        { min: 6, que: 'Lección 10 · «A closer look at Discernment» (vídeo 5:23)', como: 'Las mismas 3 partes, ahora para juzgar lo que recibes.', enlace: { t: 'L10 ↗', url: `${AIF}/a-closer-look-at-discernment` } },
        { min: 5, que: 'Lección 11 · «The Description-Discernment loop» (sin vídeo)', como: 'UNA tarea del proyecto de ayer y una vuelta corta con Claude: pide (2′, 100 palabras como mucho), juzga (1′) y corrige (2′). A las 12:58 paras.', enlace: { t: 'L11 ↗', url: `${AIF}/the-description-discernment-loop` } },
        { min: 2, que: 'CIERRE · recordar sin mirar', como: 'La pregunta de la página en voz alta; copia tus notas al chat SYNAPSE y pulsa el ✓.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '4 lecciones · 21:38 de vídeo' }],
      hecho: '3 vídeos vistos, una vuelta del bucle con su corrección y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 25′: sin la tarea de la 11. Con 20′: con la tarea, pero la 9 solo en sus «Key takeaways» (2′). Con 10′: las «Key takeaways» de la 8, la 9 y la 10, y el cierre. Lo que falte, al chat SYNAPSE.',
      aviso: '21:38 de vídeo, sin margen. Si aún no has hecho las lecciones 4 a 7, haz hoy la página de ayer. Mañana, mié 30-dic, las lecciones 12 y 13 y el quiz. Audio y lectura, opcionales.',
    },
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D3 + D4 · Vender es transferir certeza · Identidad de operador real', totalMin: 60,
      pasos: [
        { min: 1, que: 'D3 · ARRANQUE', como: 'Abre la página del día (enlace en el Calendar) y lee el drill.' },
        { min: 4, que: 'D3 · VER 1:56 en dos tramos: «Best Sales Book Ever: Sell or Be Sold» 1:03-2:33 → «Believe In What You\'re Selling» 0:48-1:14', como: '1,0× con subtítulos en inglés. Los otros dos vídeos del plan quedan fuera.', enlace: { t: '▶ vídeo 1', url: YT('-8W_BQai2aw', 63) } },
        { min: 2, que: 'D3 · TÉCNICA', como: 'La certeza se transfiere: di en una frase de dónde sale la tuya.' },
        { min: 20, que: 'D3 · DRILL · tu «declaración de convicción»', como: 'Tres motivos por negocio (ALLPA y Qori Golden), cada uno con su prueba. Donde dudes, la fecha en que lo resuelves.' },
        { min: 3, que: 'D3 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM.' },
        { min: 1, que: 'D4 · ARRANQUE', como: 'Lee el drill.' },
        { min: 4, que: 'D4 · VER 2:18 en dos tramos: «Sell Anything To Anyone» 1:17-2:47 → «Giving Away Free Stuff Will Make You Rich» 1:28-2:16', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('JfbtySq6_B4', 77) } },
        { min: 2, que: 'D4 · TÉCNICA', como: 'Qué «regala» un operador en tu negocio, en una línea.' },
        { min: 21, que: 'D4 · DRILL · guion del PITCH v1 de 60 s (sin grabar)', como: 'Lo grabas mañana, mié 30-dic, en la D5. Quién eres como operador real, a quién sirves y qué resultado entregas. Tono de servicio, cero hype.' },
        { min: 2, que: 'D4 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM (pulsa ► para pasar a la D4).' },
      ],
      recursos: [{ t: 'Sell or Be Sold (Grant Cardone)', url: YT('-8W_BQai2aw', 63) }, { t: "Believe In What You're Selling (Grant Cardone)", url: YT('YqT2Kb3jUIQ', 48) }, { t: 'Sell Anything To Anyone (Alex Hormozi)', url: YT('JfbtySq6_B4', 77) }, { t: 'Giving Away Free Stuff (Alex Hormozi)', url: YT('7NMH1oAkgLY', 88) }],
      hecho: 'la declaración de convicción y el guion del PITCH v1 escritos, con sus dos ✓', planB: 'Si solo da tiempo a una, haz la D4: la D5 del mié 30-dic graba su guion.',
      aviso: 'Dos lecciones en la hora. La lectura L de las dos es opcional, sin hora. Mañana, mié 30-dic, la D5 y la D6.',
    },
  },
  '2026-12-30': {
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D5 + D6 · Grabar el PITCH v1 y la regla 10X · El «no» es un dato: tu hoja de promedios', totalMin: 60,
      pasos: [
        { min: 1, que: 'D5 · ARRANQUE', como: 'Abre la página del día (enlace en el Calendar), con el guion de la D4 delante.' },
        { min: 3, que: 'D5 · VER 1:26 en dos tramos: «THE 10X RULE · Top 7 Lessons» 0:37-1:47 y 4:28-4:44', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo', url: YT('9hdptAKBUoI', 37) } },
        { min: 2, que: 'D5 · TÉCNICA', como: 'Se falla por calcular poco esfuerzo. El ×10 es una forma de calcular, no una promesa.' },
        { min: 22, que: 'D5 · DRILL · una toma del PITCH v1 en audio (60 s) y tu número de contactos de enero', como: 'Un acierto y un fallo de tono; cambia UNA frase. Después, tu meta de contactos de enero ×10 repartida entre los días de venta y, al lado, el número que sí cabe.' },
        { min: 2, que: 'D5 · CIERRE', como: 'Audio guardado como «PITCH v1 · toma 1» + ✓ en Empresa › AURUM.' },
        { min: 1, que: 'D6 · ARRANQUE', como: 'Tus chats de Marketplace de los últimos 30 días.' },
        { min: 3, que: 'D6 · VER 1:39 en dos tramos: «How to Handle Rejection» 0:32-1:49 → «The Secret of How to Get Over Rejection» 1:36-1:58', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('JwdQw6jCJ0I', 32) } },
        { min: 2, que: 'D6 · TÉCNICA · Bettger contó: 1.849 llamadas, 828 entrevistas y 65 ventas', como: 'El 93 % se cerró en la 1.ª o la 2.ª entrevista: por eso se cuenta.' },
        { min: 21, que: 'D6 · DRILL · tu hoja de promedios con números reales', como: 'Contactos, conversaciones, visitas y ventas; el promedio, o «0 de N» si no hay ventas; y el motivo de cada «no».' },
        { min: 3, que: 'D6 · CIERRE', como: 'Hasta 3 tarjetas en la nota ◆ + ✓ en Empresa › AURUM (pulsa ► para pasar a la D6).' },
      ],
      recursos: [{ t: 'THE 10X RULE · Top 7 Lessons (TopSevenLessons)', url: YT('9hdptAKBUoI', 37) }, { t: 'How to Handle Rejection (Grant Cardone)', url: YT('JwdQw6jCJ0I', 32) }, { t: 'The Secret of How to Get Over Rejection (Grant Cardone)', url: YT('jHa7B_Gc1p0', 96) }, { t: 'Opcional, viaje de las 18:55 · THE 10X RULE SUMMARY (12:26)', url: YT('vlF0CucyBv8', 0) }],
      hecho: 'la toma 1 guardada con su acierto y su fallo, y la hoja con números reales y su promedio (o «0 de N»)', planB: 'Si solo da tiempo a una, haz la D5: la D7 usa su audio.',
      aviso: 'Dos lecciones en la hora. Mañana, jue 31-dic, la D7 y la D8.',
    },
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S2 · F0 — Diligence, Conclusion y «Course quiz» oficial de AI Fluency (insignia)', totalMin: 30,
      pasos: [
        { min: 1, que: 'RECUERDO · las 6 técnicas de ayer', como: 'En voz alta, sin mirar. Antes, entra en la Academy con tu cuenta; si tardas, salta este paso.', enlace: { t: 'Academy', url: 'https://academy.claude.com' } },
        { min: 7, que: 'Lección 12 · «A closer look at Diligence» (vídeo 6:51)', como: 'Las 3 partes: Creation · Transparency · Deployment. A las 12:38 paras.', enlace: { t: 'L12 ↗', url: `${AIF}/a-closer-look-at-diligence` } },
        { min: 4, que: 'Tu declaración de uso de la IA', como: 'Cuatro líneas en la página del chat SYNAPSE (enlace en el Calendar), sobre la tarea que hiciste ayer con Claude.' },
        { min: 6, que: 'Lección 13 · «Conclusion» (vídeo 5:51)', como: 'Repasa las 4 D: di sus partes antes que el vídeo. A las 12:48 paras, aunque falte.', enlace: { t: 'L13 ↗', url: `${AIF}/conclusion` } },
        { min: 9, que: 'GATE de la fase 1 · «Course quiz» oficial · 10 preguntas (8′ + 1′ para apuntar tus aciertos)', como: 'Lo importante de hoy. Sin notas; apunta los temas en los que dudes. No lo partas: hasta «Submit» («Enviar») no se guarda nada.', enlace: { t: 'Quiz ↗', url: `${AIF}/certificate-of-completion` } },
        { min: 3, que: 'CIERRE · o margen del quiz', como: 'Mira tus dudas (2′); copia tus notas y pulsa el ✓ (1′).' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: 'las 2 últimas lecciones · 12:42 de vídeo + quiz de 10 preguntas' }],
      hecho: 'las lecciones 12 y 13, el quiz enviado con tus aciertos apuntados y ✓ en SYNAPSE › ⚡ run (también si no apruebas)',
      planB: 'Con 25′: sin recuerdo ni declaración. Con 20′: tampoco el vídeo de la 13. Con 10′: solo el vídeo de la 12; la 13 y el quiz pasan al jue 31-dic a las 12:30.',
      aviso: 'GATE 1/6: se aprueba con 8 de 10. Con menos, se repite el jue 31-dic a las 12:30 en lugar de la A de Claude 101, que corre a la sesión siguiente. Audio y lectura, opcionales.',
    },
  },
  '2026-12-31': {
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D7 + D8 · Entusiasmo que se nota y actividad medida · Quién eres cuando vendes, con pruebas', totalMin: 60,
      pasos: [
        { min: 1, que: 'D7 · ARRANQUE', como: 'Abre la página del día (enlace en el Calendar) y el audio «PITCH v1 · toma 1».' },
        { min: 3, que: 'D7 · VER 1:46 en dos tramos: «Frank Bettger\'s Enthusiasm» 0:46-2:17 → «How to Win in Anything» 1:07-1:22', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('8qoCoq62q2o', 46) } },
        { min: 2, que: 'D7 · TÉCNICA', como: 'Para sentir entusiasmo, actúa con entusiasmo: mismo guion, cambia la voz.' },
        { min: 21, que: 'D7 · DRILL · tomas 2 y 3 del PITCH v1', como: 'La 2 con un 20 % más de energía; compárala con la 1, corrige UNA cosa, graba la 3 y elige la mejor.' },
        { min: 3, que: 'D7 · CIERRE', como: 'Guarda «PITCH v1 · mejor» + ✓ en Empresa › AURUM.' },
        { min: 1, que: 'D8 · ARRANQUE', como: 'La hoja de promedios de la D6 delante.' },
        { min: 3, que: 'D8 · VER 1:01 en dos tramos: «5 Tips to Become the BEST Salesperson» 9:43-9:56 y 11:13-12:01', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo', url: YT('SBF0nZ_Kfag', 583) } },
        { min: 2, que: 'D8 · TÉCNICA', como: 'Vendes al nivel de la imagen que tienes de ti (Tracy), y esa imagen cambia con hechos.' },
        { min: 22, que: 'D8 · DRILL · 3 frases en presente sobre ti como vendedor, cada una con su prueba', como: 'Dilas sin leer; después ensaya un «no» de tu hoja. Si a una le falta la prueba, escribe el día en que la tendrás.' },
        { min: 2, que: 'D8 · CIERRE', como: 'Hasta 3 tarjetas + ✓ en Empresa › AURUM (pulsa ► para pasar a la D8).' },
      ],
      recursos: [{ t: "Frank Bettger's Enthusiasm (Applied Character Training)", url: YT('8qoCoq62q2o', 46) }, { t: 'How to Win in Anything (Grant Cardone)', url: YT('iUEzMXQeT0k', 67) }, { t: '5 Tips to Become the BEST Salesperson (Grant Cardone)', url: YT('SBF0nZ_Kfag', 583) }],
      hecho: 'dos tomas nuevas con la mejor elegida, y 3 frases con su prueba o con su fecha', planB: 'Si solo da tiempo a una, haz la D7: la D9 graba ese guion en vídeo.',
      aviso: 'Dos lecciones en la hora. Con esta sesión AURUM queda al día: la D9, el lun 4-ene, y desde ahí una por día en sus fechas.',
    },
    'usmle-mant': {
      franja: '18:00–18:45', plan: 'usmle', titulo: 'USMLE MANT 4/12 · S2 TB y micobacterias · free recall + 1Q de S1 + First Aid', totalMin: 45,
      pasos: [
        { min: 5, que: 'FREE RECALL del vídeo del martes', como: 'Sin mirar.' },
        { min: 1, que: 'Armar 1Q NUEVA de S1 · Mehlman «Pathology (General Principles) (Cellular pathology)» (37)', como: 'Number of Questions: 1 (viene en 20) · Status: Unused · Tutor → BEGIN TEST.', enlace: { t: 'Qbankly ↗', url: 'https://qbankly.app/qbanks' } },
        { min: 12, que: 'La 3.ª pregunta de S1, repaso a los 3 días', como: 'CCSN y SAQ antes de las opciones; explicación entera. A las 18:18, para.' },
        { min: 17, que: 'First Aid 2026 › Microbiology', como: 'Primero Antimicrobials (antimycobacterial therapy); después Clinical bacteriology (Mycobacteria). Marca dónde paras.' },
        { min: 7, que: '1-3 tarjetas + ≤3 palabras', como: 'Dictadas al chat USMLE.' },
        { min: 3, que: 'Bitácora', como: '📏 Medición, con la pregunta de S1: ✓/✗, seguridad y tipo de error.' },
      ],
      recursos: [], hecho: 'free recall, 1Q de S1 con su explicación leída, First Aid, ≤3 tarjetas y bitácora',
      planB: 'Sin Unused: Status Incorrect del mismo System; nunca uWorld.', aviso: 'La pregunta de S1 es la que faltaba de la 2/12 (lun 28-dic).',
    },
  },
};
export function guiaFijaDe(iso: string, clave: string): GuiaBloque | null { return GUIAS_FIJAS[iso]?.[clave] ?? null; }

export function sueltosDe(iso: string): DiaSuelto | undefined { return DIAS_SUELTOS[iso]; }
/** Guía «qué · cuánto · cómo» de un bloque suelto (ids encaps-x0, encaps-x1…). null si no es uno de ellos. */
export function guiaSueltaDe(iso: string, id: string): GuiaBloque | null {
  const b = DIAS_SUELTOS[iso]?.bloques.find((x) => x.id === id);
  if (!b) return null;
  return { franja: `${b.ini}–${b.fin}`, plan: 'encaps', titulo: b.nombre, totalMin: b.pasos.reduce((a, p) => a + p[0], 0), pasos: b.pasos.map(([min, que, como]) => ({ min, que, como })), recursos: [], hecho: b.hecho, planB: 'Sin PC: la página del día se abre en el móvil; los tests funcionan igual.', ...(b.aviso ? { aviso: b.aviso } : {}) };
}
