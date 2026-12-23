/**
 * bloquesSueltos.ts — v7.06 (mar 22-dic-2026, orden de Joseph: «mañana va a ser como el primer día… en este mes trata de repartir… del 1 ya todo tiene que
 * estar igual»). Días CONCRETOS (23 al 31-dic y las 6 sesiones ENAM de ene-feb) cuyo ENCAPS no sale del plan generado: bloques con su hora y sus pasos exactos (reparto cerrado
 * con el chat ENCAPS). plantillasV6.plantillaDelDia los aplica al final: quita los ids de `quitar`, añade `bloques` y, si vienen, cambia título y notas.
 * Los enlaces (campus, GoodNotes, página del día) NO van aquí —repo público—: van en el Calendar. Módulo HOJA: solo importa el tipo de la guía.
 */
import type { GuiaBloque } from './guia';

export interface BloqueSuelto { id: string; ini: string; fin: string; nombre: string; hecho: string; aviso?: string; pasos: [min: number, que: string, como: string][] }
export interface DiaSuelto { quitar?: string[]; /** id del bloque → nombre de ese día */ renombrar?: Record<string, string>; titulo?: string; /** sustituyen a las notas de la plantilla (las de corrida_s1.notas siguen delante) */ notas?: string[]; bloques: BloqueSuelto[]; /** v7.07: otro bloque de un frente que NO es ENCAPS (su guía, en GUIAS_FIJAS con su id) */ otros?: { id: string; ini: string; fin: string; nombre: string; plan: 'synapse' }[] }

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
  // v7.07 y v7.08 (mié 23-dic-2026, órdenes de Joseph): el día entero es ENCAPS. A las 10:24 pidió empezar a las 10:45 y a las 12:15, a la 1 de la tarde: de 13:00 a 18:45. Fuera de hoy:
  // vibecoding, SYNAPSE, Business, AURUM, MIR y LIVIANO; y, desde la v7.08, el PPT de CI S4, la segunda vuelta del banqueo y las normas, que coloca el chat ENCAPS.
  '2026-12-23': {
    quitar: ['vibe', 'anki', 'encaps-am', 'encaps', 'syn', 'biz', 'rd', 'aurum', 'mir', 'encaps-pm', 'liv'],
    titulo: 'Solo ENCAPS, de 13:00 a 18:45 · Cuidado Integral S1-S5 completo',
    notas: [],
    bloques: [
      { id: 'encaps-x0', ini: '13:00', fin: '13:35', nombre: 'ENCAPS 1/8 · 25 preguntas a ciegas: vacunas 5Q + pre-test 2/2 20Q', hecho: 'las 25 respondidas con su seguridad, antes de leer nada de CI', aviso: PAG, pasos: [
        [3, 'ARRANQUE · la página del día, GoodNotes y Theomed abiertos', 'Escribe «listo» en el chat ENCAPS.'],
        [6, 'VACUNAS · 5 preguntas reales, otra vez', '72 s por pregunta, sin mirar nada.'],
        [24, 'PRE-TEST 2/2 · 20 preguntas reales', '72 s por pregunta. Sin buscar nada y con tu seguridad: segura, dudosa o adivinada.'],
        [2, 'MARGEN', 'Las que falles se ven a las 16:32.']] },
      { id: 'encaps-x1', ini: '13:35', fin: '14:40', nombre: 'ENCAPS 2/8 · CI S1 + CI S2, con sus dos controles', hecho: 'CI S1 y S2 leídas y subrayadas, y los dos controles respondidos', aviso: `${PAG} De 14:40 a 14:50, pausa.`, pasos: [
        [18, 'LECTURA CI S1 · Theoesencial CI p. 8-9 → 4-5 → 7 → 32 → 34 → 35', 'Una pasada activa: subraya cifra, plazo y responsable.'],
        [10, 'CONTROL 3a · 7 preguntas cerradas de CI S1', 'Sin volver a las páginas.'],
        [23, 'LECTURA CI S2 · Theoesencial CI p. 61 → 62-64 → 65-66', 'Una pasada activa.'],
        [10, 'CONTROL 3b · 5 preguntas cerradas de CI S2', 'Sin volver a las páginas.'],
        [4, 'MARGEN', 'Lo que se haya alargado.']] },
      { id: 'encaps-x2', ini: '14:50', fin: '15:45', nombre: 'ENCAPS 3/8 · CI S3 + S5 y post-test CI S5', hecho: 'S3 y S5 leídas, y el post-test terminado sin enviar', aviso: `${PAG} Los vídeos, solo para dudas.`, pasos: [
        [22, 'LECTURA CI S3 · PPT p. 2-31 y Theoesencial CI p. 43-49 y 58-60', 'El texto primero; el PPT, para lo que no quede claro.'],
        [18, 'LECTURA CI S5 · PPT p. 1-26 y Theoesencial CI p. 125-126 y 67-70', 'TB va antes del banco de las 17:45.'],
        [15, 'POST-TEST de CI S5 (campus Theomed)', 'Termínalo, pero no lo envíes hasta las 16:30: al enviarlo, el campus enseña la revisión.']] },
      { id: 'encaps-x3', ini: '15:45', fin: '16:20', nombre: 'ENCAPS 4/8 · BANQUEO 29Q de Cuidado Integral', hecho: '29Q respondidas con su seguridad', aviso: `${PAG} De 16:20 a 16:30, pausa.`, pasos: [
        [35, 'BANQUEO · 29 preguntas de CI (DR LÓPEZ)', '72 s por pregunta, sin segunda vuelta. Las de adulto, adulto mayor, HTA y DM son tu pre-test de CI S4.']] },
      { id: 'encaps-x4', ini: '16:30', fin: '17:05', nombre: 'ENCAPS 5/8 · corrección del banqueo, del post-test S5 y del pre-test', hecho: 'cada fallo con su tipo y su regla', aviso: `${PAG} Las tarjetas y el registro los hace el chat ENCAPS mientras tú sigues.`, pasos: [
        [2, 'ENVIAR el post-test de CI S5', 'La captura de la nota, al chat ENCAPS.'],
        [33, 'CORRECCIÓN del banqueo, del post-test y del pre-test', 'Primero los fallos seguros; luego, el resto y las dudosas. De cada uno: tipo de error (concepto, cifra, lectura o confusión entre vecinos) y su regla de una línea, al chat ENCAPS.']] },
      { id: 'encaps-x5', ini: '17:05', fin: '17:40', nombre: 'ENCAPS 6/8 · CI S4 en texto + post-test', hecho: 'CI S4 leída y su post-test enviado: quedan vistas CI S1 a S5', aviso: `${PAG} De 17:40 a 17:45, pausa.`, pasos: [
        [20, 'LECTURA · Theoesencial CI p. 50-52 (adulto) → 53-57 (adulto mayor) → 89-93 (DM) → 94-95 (HTA)', 'Empieza por el tema donde más fallaste en el banqueo.'],
        [15, 'POST-TEST de CI S4 (campus Theomed)', 'Envíalo al terminar y manda la captura de la nota.']] },
      { id: 'encaps-x6', ini: '17:45', fin: '18:25', nombre: 'ENCAPS 7/8 · BANCO III-5 pertinencia cultural + II-6 TB (25Q)', hecho: 'las 25 respondidas con su seguridad y los fallos corregidos', aviso: `${PAG} Nada del 2026-II antes del vie 22-ene.`, pasos: [
        [30, '25 PREGUNTAS en un solo test cerrado (72 s cada una)', '21 reales (III-5, cola larga del área III y TB) + 4 de DR LÓPEZ de pertinencia cultural. El solucionario sale al final.'],
        [10, 'CORRECCIÓN de tus fallos y dudosas', 'También los del post-test de CI S4.']] },
      { id: 'encaps-x7', ini: '18:25', fin: '18:45', nombre: 'ENCAPS 8/8 · Anki: tus tarjetas de hoy', hecho: 'tarjetas del día repasadas: el ENCAPS de hoy, terminado', aviso: `${PAG} Las cifras del día, opcionales y en voz alta, en el viaje de las 18:55, solo si no conduces.`, pasos: [
        [20, 'ANKI · APEX::ENCAPS (primero las de hoy, luego las 5 del lunes) y, si sobra tiempo, ENCAPS::Cifras', 'En voz alta; Good o Again, nunca Hard ni Easy.']] },
    ],
  },
  '2026-12-24': {
    renombrar: { syn: "SYNAPSE 1/2 · auditoría + lecciones 1 a 3 de AI Fluency (30')", vibe: 'IA · VIBECODING · respaldo de n8n (15′) + redeploy (30′)', 'usmle-mant': 'USMLE · MANTENIMIENTO 1/12 + 2/12 (1Q a fondo + 1Q de validación)' },
    otros: [{ id: 'syn-2', ini: '17:15', fin: '17:45', nombre: "SYNAPSE 2/2 · lecciones 4 a 7 de AI Fluency (30')", plan: 'synapse' }],
    bloques: [
      { id: 'encaps-x1', ini: '13:00', fin: '13:30', nombre: 'ENCAPS · post-test CI S1 + 5 preguntas otra vez + norma de vacunas', hecho: 'post-test enviado, las 5 respondidas y las definiciones leídas', aviso: `${PAG} Hoy no hay Business ni AURUM.`, pasos: [
        [17, 'POST-TEST de CI S1 (campus Theomed)', 'La nota y una captura, al chat ENCAPS.'],
        [8, 'EVAL ANCLADA · 5 reales que fallaste en el pre-test 2/2', 'Otra vez, sin la clave.'],
        [5, 'NORMA · NTS 246 p. 5-6 (definiciones) y NTS 242, Cuadro 03 (temperaturas)', 'Si vas tarde, sáltala: la lees el sáb 26 a las 16:56.']] },
      { id: 'encaps-x2', ini: '14:15', fin: '15:15', nombre: 'ENCAPS · cierre de CI: post-test CI S2, revisión, vacunas, repaso y resumen MCI', hecho: 'los dos post-tests revisados y CI cerrada', aviso: PAG, pasos: [
        [17, 'POST-TEST de CI S2 (campus Theomed)', 'La nota y una captura, al chat ENCAPS.'],
        [10, 'REVISIÓN de los fallos de los dos post-tests', 'Relee esas páginas y las de vacunas p. 40-41.'],
        [8, 'NORMA · NTS 246: Anexo 9 (p. 100) y Anexo 8 (p. 98-99)', 'Dile al chat ENCAPS la fila que no te salga.'],
        [10, 'REPASO de tus fallos de CI del mié 23', 'Dentro de la página del día.'],
        [10, 'RESUMEN MCI de Theomed, de corrido', 'Una pasada, sin parar.'],
        [5, 'ANKI · tus tarjetas nuevas en APEX::ENCAPS', 'Las hace el chat ENCAPS. Escribe «listo».']] },
    ],
  },
  '2026-12-26': {
    quitar: ['encaps-sab'],
    renombrar: { liv: "LIVIANO · Academia (70': D1 + D2)", mir: "MIR · dos sesiones: D2 (14:45) y D3 (15:45)", biz: "BUSINESS · audio opcional en el almuerzo (Spark, las dos lecturas)" },
    notas: ['A hora fija, lo que se cortó del lun 21 al jue 24: 04:30 LIVIANO D1 + D2 · 12:50 Business en audio, opcional · 13:15 vibecoding 3/5 · 14:45 MIR D2 y 15:45 MIR D3. Hoy no hay AURUM. SYNAPSE 07:15: la lectura (C) es opcional, porque los vídeos de la A duran 16′. El lun 28-dic cada plan vuelve a sus fechas; AURUM hace dos lecciones al día del lun 28 al jue 31 y Derma vuelve a las suyas el mié 30.'],
    bloques: [
      { id: 'encaps-x0', ini: '04:15', fin: '04:30', nombre: 'ENCAPS · norma de vacunas (NTS 246): calendario, intervalos, rescate y frascos abiertos', hecho: 'las cuatro tablas dichas en voz alta', aviso: `Salió del mié 23. ${PAG}`, pasos: [
        [6, 'CALENDARIO nacional de vacunación 2026', 'Tapa la columna de la edad y dila.'],
        [4, 'ANEXO 1 · intervalos entre dosis', 'Mínimo y recomendado.'],
        [3, 'ANEXO 2 · dosis de rescate', 'Hasta qué edad en cada vacuna.'],
        [2, 'ANEXO 3 · frascos abiertos', 'Cuánto dura cada uno.']] },
      { id: 'encaps-x2', ini: '16:45', fin: '17:00', nombre: 'ENCAPS · Directiva 261 de pertinencia cultural', hecho: 'leída con tus fallos del banco III-5 delante', aviso: `Salió del mié 23. ${PAG}`, pasos: [
        [11, 'NORMA · Directiva 261-MINSA/2019, p. 15-17, 24, media 25 y 20 del PDF', 'Con tus fallos de III-5 delante.'],
        [4, 'MARGEN', 'Si el jue 24 te saltaste NTS 246 p. 5-6 y NTS 242, Cuadro 03, léelas ahora.']] },
      { id: 'encaps-x1', ini: '07:45', fin: '12:45', nombre: 'ENCAPS · la mañana de Gestión que no cupo (GES S1-S4 + banqueo 35Q + banco V-2)', hecho: 'GES S1-S4 vistas, 35Q + 21Q + 4Q respondidas con su seguridad y los fallos con su regla', aviso: `Hoy sin gimnasio. ${PAG}`, pasos: [
        [10, 'CIFRAS GES · 38 filas (V-2, V-1, V-3, V-7 + V-10)', 'En voz alta.'],
        [30, 'VÍDEO GES S1 (22′) y GES S2 (8′) a 2×', 'Con su PPT delante.'],
        [29, 'GES S3 y S4 en texto · PPT + Theoesencial p. 7-12, 14 y 16-19', 'No abras la p. 16 del PPT de GES S3 hasta el banco del mar 29-dic.'],
        [11, 'THEOESENCIAL GES · p. 2-6', 'Una pasada activa.'],
        [20, 'GUÍA CEPLAN 2024 · p. 18 · 19-21 · 32-33 · 46-49 · 55-56', 'Solo esos cinco tramos.'],
        [15, 'POST-TESTS GES S1-S4 (campus Theomed)', 'Sin enviarlos todavía.'],
        [10, 'PAUSA', 'De pie, agua.'],
        [50, 'BANQUEO · 35 preguntas de DR LÓPEZ (Gestión)', 'Con tu seguridad en cada una.'],
        [5, 'ENVIAR los post-tests GES', 'Las capturas, al chat ENCAPS.'],
        [44, 'CORRECCIÓN del banqueo + verificación en la guía CEPLAN', 'Cada fallo con su regla de una línea.'],
        [15, 'TARJETAS de tus fallos', 'Las hace el chat ENCAPS; tú las revisas.'],
        [10, 'PAUSA', 'De pie, agua.'],
        [32, 'BANCO V-2 · 21 preguntas reales, en un solo test cerrado', '≈90 s cada una.'],
        [8, 'V-6 TELESALUD · 4 preguntas', 'De memoria.'],
        [11, 'LECTURA de los fallos en CEPLAN + registro', 'El registro lo hace el chat ENCAPS.']] },
    ],
  },
  '2026-12-27': { quitar: ['pc', 'feynman', 'anki-dom'], titulo: 'Domingo de plan · ENCAPS 04:15 + 07:15 · LIVIANO, vibecoding, MIR y Business en audio', renombrar: { liv: "LIVIANO · Academia (70': D3 + D4)", biz: 'BUSINESS · audio opcional en el viaje de vuelta (In Defense of Food)' }, notas: ['Hoy no hay AVANCE de S1, ni SYNAPSE, ni Anki USMLE: sus huecos son del vibecoding 4/5 (15:30) y de MIR (16:15-17:00). El SHIP de S1 sigue el dom 3-ene. Después de las 17:00 no hay estudio (baile); el Business de las 19:30 es solo audio y opcional.'], bloques: [] },
  '2026-12-28': { renombrar: { aurum: "AURUM · closer de ventas (60': D1 + D2)" }, bloques: [] },
  '2026-12-29': { renombrar: { aurum: "AURUM · closer de ventas (60': D3 + D4)" }, bloques: [] },
  '2026-12-30': { renombrar: { aurum: "AURUM · closer de ventas (60': D5 + D6)" }, bloques: [] },
  '2026-12-31': {
    quitar: ['rd'], renombrar: { aurum: "AURUM · closer de ventas (60': D7 + D8)" },
    bloques: [
      { id: 'encaps-x1', ini: '13:25', fin: '14:15', nombre: 'ENCAPS · BANCO II-8 paquete ENT y tamizaje (HEARTS) + cola larga II-7', hecho: '20Q respondidas con su seguridad y los fallos con su regla', aviso: 'Va en el hueco del Research (en suspenso); antes estaba el sáb 26 a las 14:45. El test lo arma el chat ENCAPS antes de hoy, sin nada que destape el mini-sim de las 16:15.', pasos: [
        [2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'],
        [30, '20 PREGUNTAS a ciegas en un solo test (≈90 s cada una)', '15-16 de II-8 y 4-5 de II-7 (valoración del adulto mayor).'],
        [10, 'CORRECCIÓN', 'Cada fallo y cada dudosa, con su regla de una línea.'],
        [5, 'MATERIAL · solo si fallaste 2 o más de II-8', 'La página exacta la pone el chat ENCAPS.'],
        [3, 'REGISTRO Y TARJETAS', 'Los hace el chat ENCAPS.']] },
    ],
  },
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
  '2026-12-24': {
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S1 · APEX end-to-end — respaldo del n8n vivo (1/5) + redeploy (2/5)', totalMin: 45,
      pasos: [
        { min: 4, que: 'PREDICE · 4 preguntas en la página del día', como: 'Antes de leer lo demás: lo de abajo trae respuestas. La página, en el enlace del Calendar, abierta en el PC.' },
        { min: 12, que: 'RESPALDO del n8n vivo · 3 ficheros en backups\\: el JSON del workflow y el código de los 2 nodos ★ (live_*.js)', como: 'Desde el historial de versiones: anota fecha y hora de la que corre hoy. El JSON lleva la clave de Supabase: nunca a un repo. Sin respaldo no se pega ni se publica.', enlace: { t: 'nodo Code', url: 'https://docs.n8n.io/build/code-in-n8n/using-the-code-node' } },
        { min: 1, que: 'SEMÁFORO · un comando de la página: verde o rojo', como: 'Solo mira, no cambia nada. Rojo: dice qué falta. A las 04:34 sin verde, hoy no se pega.' },
        { min: 5, que: 'Redeploy: node_parsear_tarjeta_v2_3.js → ★ Parsear Tarjeta · node_crear_nota_v2_3.js → ★ Crear Nota Obsidian', como: 'NO es n8n_parser_v2_3.js, y los otros nodos no se tocan. Ctrl+A, Ctrl+C → doble clic en el nodo, clic en el código, Ctrl+A, Ctrl+V. Ctrl+F «v2.5.1» debe salir en los dos.', enlace: { t: 'nodo Code', url: 'https://docs.n8n.io/build/code-in-n8n/using-the-code-node' } },
        { min: 1, que: 'PUBLISH → Publish, como tarde a las 04:40', como: 'Si vas tarde, no publiques: queda en borrador y se publica el sáb 26-dic. Guardar no basta en n8n 2.x: el botón tiene que acabar en «Published».', enlace: { t: 'Publish', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' } },
        { min: 8, que: 'APEX [TEST S1] (Ctrl+Shift+A, una vez) → n8n › Executions → la 1.ª', como: 'Que salga en verde no basta: compara la salida de los 3 nodos con la tabla de la página y anota ejecución, ankiNoteId y filepath.' },
        { min: 5, que: 'SUSPENDER la [TEST S1] en Anki, o volver a la versión anterior si salió mal', como: 'Browse: "TEST S1" -is:suspended → Ctrl+J: así el Anki de las 05:00 no la ve como nueva. Si salió mal, primero la versión que anotaste; después apunta el nodo y el mensaje.' },
        { min: 4, que: 'COMPROBAR tus predicciones', como: 'En la página. Si falta tiempo, esto es lo que se salta.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal (S1: sin commit ni stash)', como: 'Dónde quedaste: paso, nodo y ejecución. En el SHIP del dom 3-ene va el test del parser (\`node D:\\agente_estudio\\scripts\\test_parser_multilinea.js\`). 05:00 = Anki sin excepción.' },
      ],
      recursos: [{ t: '📓 journal 2026-W52', url: 'vscode://file/D:/synapse-journal/journal/2026-W52.md' }], hecho: 'el respaldo en backups\\ (JSON + 2 live_*.js) y el redeploy publicado y probado, o pendiente, con su nota',
      planB: 'Si el tiempo no da, el respaldo va primero y el redeploy pasa al sáb 26-dic. Nunca se pierde el Anki de las 05:00.',
      aviso: 'Base cero · fase 1/3 (guiado: predice → corre → investiga). Dos pasos en una sesión porque el mié 23-dic fue solo ENCAPS. Si algo difiere, manda la página del día. El PC, encendido con Anki y n8n.',
    },
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S1 · F0 — sesión 1 de 2: auditoría y lecciones 1, 2 y 3 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 3, que: 'AUDITORÍA F0', como: 'Academy → Sign in → «Your journey»: apunta los 4 cursos de F0 como pendientes. Si sale «Import your Skilljar progress», NO lo pulses. A las 12:33 sigue, aunque no hayas terminado.', enlace: { t: 'Academy', url: 'https://academy.claude.com' } },
        { min: 5, que: 'Lección 1 · «Introduction to AI Fluency» (vídeo 4:22)', como: '1,0× con subtítulos en inglés. Anota los 4 adjetivos que definen trabajar bien con la IA.', enlace: { t: 'L1 ↗', url: `${AIF}/introduction-to-ai-fluency` } },
        { min: 8, que: 'Lección 2 · «Why do we need AI Fluency?» (vídeo 6:22)', como: 'Anota las 3 formas de trabajar con la IA (Automation · Augmentation · Agency), con un ejemplo tuyo de cada una.', enlace: { t: 'L2 ↗', url: `${AIF}/why-do-we-need-ai-fluency` } },
        { min: 7, que: 'Lección 3 · «The 4D Framework» (vídeo 5:20) · la que más vas a reutilizar', como: 'Anota una línea por cada D: Delegation · Description · Discernment · Diligence. Los ejercicios de la web no van hoy.', enlace: { t: 'L3 ↗', url: `${AIF}/the-4d-framework` } },
        { min: 7, que: 'CIERRE · recordar sin mirar', como: 'Las 5 preguntas de la página del chat SYNAPSE (enlace en el Calendar): en voz alta o con una línea; después compara y copia tus notas al chat.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '3 lecciones · 16:04 de vídeo' }],
      hecho: '3 lecciones vistas, 5 preguntas respondidas sin mirar (el ✓ en SYNAPSE › ⚡ run, uno solo, al acabar la sesión 2 de 2)',
      planB: 'Con 20′: salta la auditoría y la lección 1. Con 10′: solo la lección 3. Sin PC, los mismos vídeos están en YouTube (página del chat).',
      aviso: 'Hoy van dos sesiones, porque el mié 23 fue solo ENCAPS: esta y la de las 17:15 (lecciones 4 a 7). El audio y la lectura de los días cortados quedan opcionales. El sáb 26-dic vuelve a una sesión por día, en sus fechas.',
    },
    'syn-2': {
      franja: '17:15–17:45', plan: 'synapse', titulo: 'SYNAPSE S1 · F0 — sesión 2 de 2: lecciones 4 a 7 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 1, que: 'RECUERDO · las 4D de las 12:30', como: 'En voz alta, sin mirar.' },
        { min: 7, que: 'Lección 4 · «Generative AI fundamentals» (vídeo 6:21)', como: 'Pon el vídeo en cuanto te sientes. Anota las 2 etapas del entrenamiento y qué es la ventana de contexto.', enlace: { t: 'L4 ↗', url: `${AIF}/generative-ai-fundamentals` } },
        { min: 8, que: 'Lección 5 · «Capabilities & limitations» (vídeo 7:20)', como: 'Anota 3 límites y qué error provoca cada uno.', enlace: { t: 'L5 ↗', url: `${AIF}/capabilities-limitations` } },
        { min: 7, que: 'Lección 6 · «A closer look at Delegation» (vídeo 5:49) · la clave de hoy', como: 'Anota las 3 partes (Problem Awareness · Platform Awareness · Task Delegation) con una tarea tuya de esta semana.', enlace: { t: 'L6 ↗', url: `${AIF}/a-closer-look-at-delegation` } },
        { min: 3, que: 'Lección 7 · «Project planning and Delegation» (sin vídeo)', como: 'Elige un proyecto real de 1 h y escribe 3 tareas; al menos una, «juntos» o «IA»: es la que usas el lun 28. La conversación con Claude que pide la web no va hoy.', enlace: { t: 'L7 ↗', url: `${AIF}/project-planning-and-delegation` } },
        { min: 4, que: 'CIERRE · recordar sin mirar', como: 'Las preguntas de la página del chat SYNAPSE (enlace en el Calendar); copia tus notas al chat y pulsa el ✓.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '4 lecciones · 19:30 de vídeo' }],
      hecho: '4 lecciones hechas, el proyecto elegido y ✓ en SYNAPSE › ⚡ run (uno solo por las dos sesiones de hoy)',
      planB: 'Con 25′: sin el recuerdo y sin la lección 7, y 3′ de cierre. Con 10′: solo la lección 6. Si no hiciste la sesión 1 de 2, haz ahora esa: sus lecciones van antes.',
      aviso: 'Va en la hora de LIVIANO, que hoy no tiene sesión. El audio y la lectura quedan opcionales.',
    },
    'usmle-mant': {
      franja: '18:00–18:45', plan: 'usmle', titulo: 'USMLE MANT 1/12 + 2/12 · S1 Lesión celular · 1Q a fondo + 1Q de validación', totalMin: 45,
      pasos: [
        { min: 1, que: 'Armar 2Q NUEVAS de Mehlman · «Pathology (General Principles) (Cellular pathology)» (37)', como: 'Question Bank Library › Mehlman - Step 1 QBank - 2026 › Select → «+ New Test» → Number of Questions: 2 (viene en 20) · Status: Unused · Tutor → BEGIN TEST.', enlace: { t: 'Qbankly ↗', url: 'https://qbankly.app/qbanks' } },
        { min: 19, que: 'Pregunta 1 · A FONDO', como: 'La viñeta una vez con las opciones tapadas → CCSN → SAQ → elige y anota tu seguridad → explicación entera → Educational Objective → auditoría.' },
        { min: 12, que: 'Pregunta 2 · de VALIDACIÓN', como: 'CCSN y SAQ antes de las opciones; explicación entera. A las 18:32, para.' },
        { min: 5, que: 'First Aid 2026 › Pathology › Cellular injury · 1 página', como: 'La de tu fallo o duda; sin ninguno, la de lesión reversible e irreversible.' },
        { min: 6, que: '1-2 tarjetas + ≤3 palabras', como: 'Dictadas al chat USMLE; hoy nace USMLE::Vocabulario.' },
        { min: 2, que: 'Bitácora', como: 'En la página del bloque (enlace en el Calendar).' },
      ],
      recursos: [], hecho: 'las 2 preguntas con su explicación leída, al menos 1 tarjeta dictada y la bitácora guardada',
      planB: 'Si vas tarde, recorta en este orden: First Aid → 2.ª tarjeta → palabras. Nunca la pregunta a fondo. Sin Unused: Status Incorrect del mismo System; nunca uWorld.',
      aviso: 'Junta la 1/12 (que se cortó el mar 22) y la 2/12. La 3.ª pregunta de este subtema pasa a la 4/12, el jue 31-dic.',
    },
  },
  '2026-12-26': {
    synapse: {
      franja: '07:15–07:45', plan: 'synapse', titulo: 'SYNAPSE S1 · F0 — Description y las 6 técnicas de prompting (lecciones 8 y 9)', totalMin: 30,
      pasos: [
        { min: 5, que: 'Lección 8 · «A closer look at Description» (vídeo 4:21)', como: '1,0× con subtítulos en inglés. Anota cuál de las tres partes (Product · Process · Performance) sueles olvidar.', enlace: { t: 'L8 ↗', url: `${AIF}/a-closer-look-at-description` } },
        { min: 12, que: 'Lección 9 · «Effective prompting techniques» (vídeo 11:54) · la clave de hoy', como: 'Entera, sin cortarla: seis técnicas. Sigue la lista de la página del chat SYNAPSE (enlace en el Calendar).', enlace: { t: 'L9 ↗', url: `${AIF}/effective-prompting-techniques` } },
        { min: 3, que: 'CIERRE · recordar sin mirar', como: 'Las preguntas de la página, en voz alta o con una línea.' },
        { min: 10, que: 'AUDIO · Canal Anthropic · «AI prompt engineering: A deep dive» → minutos 0:00-10:00', como: '1,0× con subtítulos en inglés. Anota dónde paras: sigue el sáb 2-ene. A las 07:45 empieza el ENCAPS. La lectura (C), «The lethal trifecta for AI agents», es opcional: otro día.', enlace: { t: 'Audio ↗', url: YT('T9aRN5JkmL8', 0) } },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '2 lecciones · 16:15 de vídeo' }, { t: 'Opcional, otro día · The lethal trifecta for AI agents (Simon Willison)', url: 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/' }],
      hecho: 'los 2 vídeos con su recall, el audio con la parada anotada y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 20′: sin audio. Con 12′: solo la lección 9. Sin PC, los mismos vídeos están en YouTube (página del chat).',
      aviso: 'Los vídeos de hoy duran 16′, así que la lectura (C) es opcional. Con esta sesión, SYNAPSE ya va en sus fechas de siempre.',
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
      planB: 'Con 35′: la D1 entera; la D2 pasa al dom 27 y desde ahí se corre una. Fuente caída: las tarjetas y las dos aplicaciones.',
      aviso: 'Sáb 26-dic 04:30-05:40, a hora fija: dos temas seguidos (35′ + 35′), los que se cortaron el lun 21 y el mar 22. Mañana, la D3 y la D4; el lun 28-dic, la D5 en su fecha.',
    },
    business: {
      franja: '13:00–13:25', plan: 'business', titulo: 'BUSINESS D6 · BIOLOGIA — Spark (Ratey), las dos lecturas en audio (opcional)', totalMin: 25,
      pasos: [
        { min: 24, que: 'ESCUCHAR · Talks at Google · «In Spark | Dr. John Ratey» (49:12) → 0:00-35:48 a 1,5×', como: 'Las dos lecturas seguidas: hasta 21:02, BDNF y por qué el ejercicio va ANTES del plan; desde ahí, atención, ansiedad y ánimo. Mientras almuerzas: solo audio.', enlace: { t: '▶ Tramo', url: 'https://www.youtube.com/watch?v=Bmc0ERKfjP0' } },
        { min: 1, que: 'NOTA · una línea', como: 'Qué cambia en tu mañana. Las 2 sesiones de fuerza de la semana ya están en tu calendario: solo confírmalas.' },
      ],
      recursos: [{ t: 'In Spark | Dr. John Ratey (Talks at Google)', url: 'https://www.youtube.com/watch?v=Bmc0ERKfjP0' }],
      hecho: 'el tramo escuchado y una línea escrita', planB: 'Es opcional: si no lo oyes, no se recupera; el lun 28 sigues con la D8.',
      aviso: 'Sáb 26-dic 12:50 (25′), a hora fija, con el almuerzo. Junta lo que se cortó el lun 21 y el mar 22.',
    },
  },
  '2026-12-27': {
    liviano: {
      franja: '17:15–18:25', plan: 'liviano', titulo: 'LIVIANO D3 + D4 · FISIOLOGÍA — Leptina · Resistencia leptínica', totalMin: 70,
      pasos: [
        { min: 9, que: 'D3 · LECTURA · Schwartz 2017 › Neurobiology of energy homeostasis › Background + Leptin and energy homeostasis + Lessons learned from the weight-reduced state = 897 palabras', como: 'A 100 palabras/min. Qué informa la leptina, qué pasa con ella al bajar de peso y cómo lo lee el hipotálamo.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 3, que: 'D3 · 2.ª PASADA, solo lo subrayado', como: 'Lo más subrayado primero.' },
        { min: 6, que: 'D3 · TARJETAS de mecanismo (3)', como: 'De APEX::LIVIANO::fisiologia (Empresa › LIVIANO › Academia › HOY). Tu anverso, sin cloze.' },
        { min: 2, que: 'D3 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas.' },
        { min: 15, que: 'D3 · APLICACIÓN · qué le pasa a la leptina cuando bajas de peso y por qué el cerebro «cree» que hay hambruna', como: 'Sin tecnicismos: 2 tomas de voz ≤60 s; escucha la 2.ª y corrige una cosa.' },
        { min: 7, que: 'D4 · LECTURA · Schwartz 2017 › Leptin and energy homeostasis (2.ª pasada: los párrafos de «leptin resistance» y del umbral) + The two distinct components of obesity pathogenesis = 651 palabras', como: 'Por qué la leptina alta no frena el hambre y por qué dar leptina no funcionó.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 3, que: 'D4 · 2.ª PASADA, solo lo subrayado', como: 'Con eso escribe tu tarjeta del «¿por qué?».' },
        { min: 6, que: 'D4 · TARJETAS de mecanismo (3)', como: 'En Academia, abre la D4 en la lista de próximas lecciones.' },
        { min: 2, que: 'D4 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas.' },
        { min: 17, que: 'D4 · APLICACIÓN · «el timbre suena pero nadie abre»', como: 'Ensáyala en voz alta y grábala (≤60 s) hasta que salga natural: 3 tomas.' },
      ],
      recursos: [{ t: 'Schwartz 2017 (Endocrine Society, acceso libre)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' }],
      hecho: 'las dos lecturas, 6 tarjetas en APEX::LIVIANO::fisiologia y las dos grabaciones, con sus dos ✓',
      planB: 'Con 35′: la D3 entera y de la D4 solo la lectura y las tarjetas. Fuente caída: las tarjetas y las dos aplicaciones.',
      aviso: 'Dom 27-dic 04:32-05:42, a hora fija, detrás del ENCAPS de las 04:15: dos temas seguidos (35′ + 35′), los que se cortaron el mié 23 y el jue 24. Desde el lun 28-dic, uno por día en sus fechas.',
    },
    business: {
      franja: '13:00–13:25', plan: 'business', titulo: 'BUSINESS D7 · BIOLOGIA — In Defense of Food (Pollan), partes 1-3 en audio (opcional)', totalMin: 25,
      pasos: [
        { min: 21, que: 'ESCUCHAR · Talks at Google · «In Defense of Food | Michael Pollan» (59:13) → 1:22-21:37 a 1,0×', como: 'Nutricionismo y dieta occidental; «come comida, no demasiada, sobre todo plantas». En el viaje: solo audio, sin mirar la pantalla.', enlace: { t: '▶ Tramo', url: 'https://www.youtube.com/watch?v=I-t-7lTw6mA&t=82s' } },
        { min: 4, que: 'NOTA DE VOZ · tus 3 reglas personales de comida', como: 'Dictadas. La lista de compras («comida real»: quinua, papa, huevos, palta, kiwicha), cuando vayas a comprar.' },
      ],
      recursos: [{ t: 'In Defense of Food | Michael Pollan (Talks at Google)', url: 'https://www.youtube.com/watch?v=I-t-7lTw6mA&t=82s' }],
      hecho: 'el tramo escuchado y las 3 reglas dictadas', planB: 'Es opcional: si no lo oyes, no se recupera; el lun 28 sigues con la D8.',
      aviso: 'Dom 27-dic 19:30-19:55, a hora fija, en el viaje de vuelta del baile. Junta lo que se cortó el mié 23 y el jue 24; desde el lun 28-dic, en sus fechas.',
    },
  },
  '2026-12-28': {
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
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S2 · F0 — Discernment y una vuelta del bucle (lecciones 10 y 11)', totalMin: 30,
      pasos: [
        { min: 6, que: 'Lección 10 · «A closer look at Discernment» (vídeo 5:23)', como: '1,0× con subtítulos en inglés. Las mismas tres partes de Description, para juzgar lo que recibes.', enlace: { t: 'L10 ↗', url: `${AIF}/a-closer-look-at-discernment` } },
        { min: 6, que: 'Lección 11 · «The Description-Discernment loop» · UNA sola tarea de tu proyecto', como: 'Una vuelta del bucle con Claude: pide (2′), juzga (2′) y corrige (2′). A las 12:42, para: el proyecto entero no va hoy.', enlace: { t: 'L11 ↗', url: `${AIF}/the-description-discernment-loop` } },
        { min: 3, que: 'CIERRE · recordar sin mirar', como: 'Las 3 preguntas de la página del chat SYNAPSE (enlace en el Calendar).' },
        { min: 10, que: 'AUDIO · No Priors, con Greg Brockman → minutos 0:00-10:00', como: 'Sigue el lun 4-ene: anota el minuto. Auriculares, 1,0×. Si ya los oíste el jue 24-dic, del 10:00 al 20:00.', enlace: { t: 'Audio ↗', url: 'https://podcasts.apple.com/us/podcast/the-changing-physics-of-cybersecurity-and/id1668002688?i=1000796472163' } },
        { min: 5, que: 'LECTURA · Pro Git › 1.1 «About Version Control»', como: 'Si no lo empezaste el jue 24-dic, desde el principio; si lo empezaste, desde «Centralized Version Control Systems», párrafo 2. Para a las 12:59: el último minuto es para copiar tus notas y el ✓.', enlace: { t: 'Lectura ↗', url: 'https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control' } },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '2 lecciones · 5:23 de vídeo + 1 tarea' }],
      hecho: 'el vídeo, la tarea y el recall, el audio y la lectura con su parada anotada, y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 25′: sin lectura. Con 15′: el vídeo, la tarea y el cierre. Con 10′: el vídeo y el cierre; la tarea queda pendiente (dilo en el chat SYNAPSE).',
      aviso: 'La tarea sale del proyecto que elegiste el jue 24-dic. Si no lo elegiste, pide un resumen de 150 palabras de un tema que domines.',
    },
  },
  '2026-12-29': {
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
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S2 · F0 — Conclusion y «Course quiz» oficial de AI Fluency (insignia)', totalMin: 30,
      pasos: [
        { min: 6, que: 'Lección 13 · «Conclusion» (vídeo 5:51)', como: '1,0× con subtítulos en inglés. Es el repaso de las 4D antes del quiz.', enlace: { t: 'L13 ↗', url: `${AIF}/conclusion` } },
        { min: 9, que: 'GATE de la fase 1 · «Course quiz» oficial de la Academy: 10 preguntas, 8′ + 1′ para apuntar tus aciertos', como: 'Con tu sesión iniciada y sin mirar notas: hoy el quiz hace de recall. Apunta los temas en los que dudes: al final solo dice cuántas aciertas, no cuáles. Se aprueba con 8 de 10 y da la insignia. No cierres a medias, que se pierde: si a las 12:45 te falta, acábalo y recorta la lectura.', enlace: { t: 'Quiz ↗', url: `${AIF}/certificate-of-completion` } },
        { min: 10, que: 'AUDIO · Lex #452 con Dario Amodei · cap. 2 «Scaling laws» → desde 10:19 hasta 19:25', como: 'El cap. 3 va el mié 6-ene. Auriculares, 1,0×. Esos minutos son los del podcast; en YouTube el mismo capítulo va de 3:14 a 12:20.', enlace: { t: 'Audio ↗', url: 'https://lexfridman.com/dario-amodei' } },
        { min: 5, que: 'LECTURA · The Python Tutorial › 2 «Using the Python Interpreter» → hasta justo antes de «2.1.1. Argument Passing»', como: 'Es lo primero que se recorta si el quiz se alarga. Anota dónde paras.', enlace: { t: 'Lectura ↗', url: 'https://docs.python.org/3/tutorial/interpreter.html' } },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: 'última lección · 5:51 de vídeo + quiz de 10 preguntas' }],
      hecho: 'el quiz hecho, con tus aciertos y tus dudas apuntados, el audio y la lectura con su parada anotada, y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 15′: el vídeo y el quiz. Sin PC, el audio y la lectura en el móvil; el vídeo y el quiz pasan a la siguiente A.',
      aviso: 'GATE 1/6. Si sacas menos de 8 de 10, repasa los temas en los que dudaste y repites el quiz el jue 31-dic a las 12:30, no hoy. Página del chat SYNAPSE: enlace en el Calendar.',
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
        { min: 12, que: 'La 3.ª pregunta de S1, repaso a los 7 días', como: 'CCSN y SAQ antes de las opciones; explicación entera. A las 18:18, para.' },
        { min: 17, que: 'First Aid 2026 › Microbiology', como: 'Primero Antimicrobials (antimycobacterial therapy); después Clinical bacteriology (Mycobacteria). Marca dónde paras.' },
        { min: 7, que: '1-3 tarjetas + ≤3 palabras', como: 'Dictadas al chat USMLE.' },
        { min: 3, que: 'Bitácora', como: '📏 Medición, con la pregunta de S1: ✓/✗, seguridad y tipo de error.' },
      ],
      recursos: [], hecho: 'free recall, 1Q de S1 con su explicación leída, First Aid, ≤3 tarjetas y bitácora',
      planB: 'Sin Unused: Status Incorrect del mismo System; nunca uWorld.', aviso: 'La pregunta de S1 es la que faltaba de la 2/12 (jue 24-dic).',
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
