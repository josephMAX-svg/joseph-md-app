/**
 * bloquesSueltos.ts — v7.06 (mar 22-dic-2026, orden de Joseph: «mañana va a ser como el primer día… en este mes trata de repartir… del 1 ya todo tiene que
 * estar igual»). Días CONCRETOS (23 al 31-dic y las 6 sesiones ENAM de ene-feb) cuyo ENCAPS no sale del plan generado: bloques con su hora y sus pasos exactos (reparto cerrado
 * con el chat ENCAPS). plantillasV6.plantillaDelDia los aplica al final: quita los ids de `quitar`, añade `bloques` y, si vienen, cambia título y notas.
 * Los enlaces (campus, GoodNotes, página del día) NO van aquí —repo público—: van en el Calendar. Módulo HOJA: solo importa el tipo de la guía.
 */
import type { GuiaBloque } from './guia';

export interface BloqueSuelto { id: string; ini: string; fin: string; nombre: string; hecho: string; aviso?: string; pasos: [min: number, que: string, como: string][] }
export interface DiaSuelto { quitar?: string[]; /** id del bloque → nombre de ese día */ renombrar?: Record<string, string>; titulo?: string; /** sustituyen a las notas de la plantilla (las de corrida_s1.notas siguen delante) */ notas?: string[]; bloques: BloqueSuelto[] }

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
  // v7.07 (mié 23-dic-2026, 10:24, orden de Joseph: «reorganiza el día de hoy a partir de las 10:45… ENCAPS tiene que terminar hoy lo planeado para hoy»): el día entero es ENCAPS, de 10:45 a
  // 18:45, con el almuerzo de las 12:00. Fuera de hoy: vibecoding, SYNAPSE, Business, AURUM, MIR y LIVIANO.
  '2026-12-23': {
    quitar: ['vibe', 'anki', 'encaps-am', 'encaps', 'syn', 'biz', 'rd', 'aurum', 'mir', 'encaps-pm', 'liv'],
    titulo: 'Solo ENCAPS, de 10:45 a 18:45 · Cuidado Integral S1-S5 completo',
    notas: [],
    bloques: [
      { id: 'encaps-x0', ini: '10:45', fin: '11:20', nombre: 'ENCAPS 1/8 · 25 preguntas a ciegas: vacunas 5Q + pre-test 2/2 20Q', hecho: 'las 25 respondidas con su seguridad, antes de leer nada de CI', aviso: PAG, pasos: [
        [3, 'ARRANQUE · la página del día, GoodNotes y Theomed abiertos', 'Escribe «listo» en el chat ENCAPS.'],
        [6, 'VACUNAS · 5 preguntas reales, otra vez', '72 s por pregunta, sin mirar nada.'],
        [24, 'PRE-TEST 2/2 · 20 preguntas reales', '72 s por pregunta. Sin buscar nada y con tu seguridad: segura, dudosa o adivinada.'],
        [2, 'MARGEN', 'Las que falles se ven a las 15:10.']] },
      { id: 'encaps-x1', ini: '11:20', fin: '12:00', nombre: 'ENCAPS 2/8 · re-test 5Q + CI S1 y su control', hecho: 'CI S1 leída y subrayada, y sus dos tests respondidos', aviso: PAG, pasos: [
        [7, 'RE-TEST · las 5 preguntas de la eval del lunes', 'Otra vez, sin mirar el solucionario.'],
        [18, 'LECTURA CI S1 · Theoesencial CI p. 8-9 → 4-5 → 7 → 32 → 34 → 35', 'Una pasada activa: subraya cifra, plazo y responsable.'],
        [10, 'CONTROL 3a · 7 preguntas cerradas de CI S1', 'Sin volver a las páginas.'],
        [5, 'MARGEN', 'Lo que se haya alargado.']] },
      { id: 'encaps-x2', ini: '12:30', fin: '14:00', nombre: 'ENCAPS 3/8 · CI S2 + S3 + S5, control 3b y post-test CI S5', hecho: 'S2, S3 y S5 leídas, el control respondido y el post-test terminado sin enviar', aviso: `${PAG} De 14:00 a 14:10, pausa. Los vídeos, solo para dudas.`, pasos: [
        [23, 'LECTURA CI S2 · Theoesencial CI p. 61 → 62-64 → 65-66', 'Una pasada activa.'],
        [10, 'CONTROL 3b · 5 preguntas cerradas de CI S2', 'Sin volver a las páginas.'],
        [22, 'LECTURA CI S3 · PPT p. 2-31 y Theoesencial CI p. 43-49 y 58-60', 'El texto primero; el PPT, para lo que no quede claro.'],
        [18, 'LECTURA CI S5 · PPT p. 1-26 y Theoesencial CI p. 125-126 y 67-70', 'TB va antes del banco de las 17:10.'],
        [2, 'MARGEN', 'Abre el campus.'],
        [15, 'POST-TEST de CI S5 (campus Theomed)', 'Termínalo, pero no lo envíes hasta las 15:05: al enviarlo, el campus enseña la revisión.']] },
      { id: 'encaps-x3', ini: '14:10', fin: '15:05', nombre: 'ENCAPS 4/8 · BANQUEO 29Q de Cuidado Integral', hecho: '29Q respondidas con su seguridad', aviso: PAG, pasos: [
        [35, 'BANQUEO · 29 preguntas de CI (DR LÓPEZ)', '72 s por pregunta. Las de adulto, adulto mayor, HTA y DM son tu pre-test de CI S4.'],
        [20, 'VUELTA a las dudosas', 'Sin mirar nada y con tu seguridad en cada una.']] },
      { id: 'encaps-x4', ini: '15:05', fin: '16:15', nombre: 'ENCAPS 5/8 · corrección + norma de vacunas', hecho: 'cada fallo con su tipo y su regla, y la norma leída', aviso: `${PAG} Las tarjetas y el registro los hace el chat ENCAPS mientras tú sigues.`, pasos: [
        [5, 'ENVIAR el post-test de CI S5', 'La captura de la nota, al chat ENCAPS.'],
        [35, 'CORRECCIÓN del banqueo, del post-test y del pre-test', 'Cada fallo y cada dudosa: tipo de error (concepto, cifra, lectura o confusión entre vecinos) y su regla de una línea, al chat ENCAPS.'],
        [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
        [20, 'NORMA · NTS 246 de vacunas 2026 y temperaturas de la NTS 242', 'Definiciones, calendario, intervalos, dosis de rescate y frascos abiertos.']] },
      { id: 'encaps-x5', ini: '16:15', fin: '17:00', nombre: 'ENCAPS 6/8 · CI S4 en texto + post-test', hecho: 'CI S4 leída y su post-test enviado: quedan vistas CI S1 a S5', aviso: `${PAG} De 17:00 a 17:10, pausa.`, pasos: [
        [20, 'LECTURA · Theoesencial CI p. 50-52 (adulto) → 53-57 (adulto mayor) → 89-93 (DM) → 94-95 (HTA)', 'Empieza por el tema donde más fallaste en el banqueo.'],
        [10, 'PPT de CI S4 · un solo bloque, el que más fallaste', 'Si vas con retraso, esto es lo primero que se quita.'],
        [15, 'POST-TEST de CI S4 (campus Theomed)', 'Envíalo al terminar y manda la captura de la nota.']] },
      { id: 'encaps-x6', ini: '17:10', fin: '18:00', nombre: 'ENCAPS 7/8 · BANCO III-5 pertinencia cultural + II-6 TB (25Q)', hecho: 'las 25 respondidas con su seguridad y la norma leída', aviso: `${PAG} Nada del 2026-II antes del vie 22-ene.`, pasos: [
        [30, '25 PREGUNTAS en un solo test cerrado (72 s cada una)', '21 reales (III-5, cola larga del área III y TB) + 4 de DR LÓPEZ de pertinencia cultural. El solucionario sale al final.'],
        [9, 'CORRECCIÓN de tus fallos y dudosas', 'También los del post-test de CI S4.'],
        [11, 'NORMA · Directiva 261-MINSA/2019, p. 15-17, 24, media 25 y 20 del PDF', 'Con tus fallos delante.']] },
      { id: 'encaps-x7', ini: '18:00', fin: '18:45', nombre: 'ENCAPS 8/8 · tarjetas, cifras y tabla de vacunas', hecho: 'tarjetas del día repasadas: el ENCAPS de hoy, terminado', aviso: `${PAG} Con retraso: primero Anki; las cifras y los anexos, si queda tiempo.`, pasos: [
        [25, 'ANKI · APEX::ENCAPS (las 5 del lunes y las de hoy) y ENCAPS::Cifras', 'En voz alta; Good o Again, nunca Hard ni Easy.'],
        [10, 'CIFRAS del día en voz alta', 'Desde el anexo que enlaza la página. Las que no salgan, con ★.'],
        [10, 'NORMA · NTS 246: Anexo 9 (p. 100) y Anexo 8 (p. 98-99)', 'Dile al chat ENCAPS la fila que no te salga.']] },
    ],
  },
  '2026-12-24': {
    renombrar: { syn: "SYNAPSE · sesión doble 30' (lecciones 4 a 7 de AI Fluency)", 'usmle-mant': 'USMLE · MANTENIMIENTO 1/12 + 2/12 (1Q a fondo + 1Q de validación)' },
    bloques: [
      { id: 'encaps-x1', ini: '13:00', fin: '13:25', nombre: 'ENCAPS · post-test CI S1 + 5 preguntas otra vez', hecho: 'post-test enviado y las 5 respondidas', aviso: `${PAG} Hoy no hay Business ni AURUM.`, pasos: [
        [17, 'POST-TEST de CI S1 (campus Theomed)', 'La nota y una captura, al chat ENCAPS.'],
        [8, 'EVAL ANCLADA · 5 reales que fallaste en el pre-test 2/2', 'Otra vez, sin la clave.']] },
      { id: 'encaps-x2', ini: '14:15', fin: '15:15', nombre: 'ENCAPS · cierre de CI: post-test CI S2, revisión, cifras, repaso y resumen MCI', hecho: 'los dos post-tests revisados y CI cerrada', aviso: PAG, pasos: [
        [17, 'POST-TEST de CI S2 (campus Theomed)', 'La nota y una captura, al chat ENCAPS.'],
        [10, 'REVISIÓN de los fallos de los dos post-tests', 'Relee esas páginas y las de vacunas p. 40-41.'],
        [8, 'CIFRAS de CI', 'Las filas que lista el evento del Calendar.'],
        [10, 'REPASO de tus fallos de CI del mié 23', 'Dentro de la página del día.'],
        [10, 'RESUMEN MCI de Theomed, de corrido', 'Una pasada, sin parar.'],
        [5, 'ANKI · tus tarjetas nuevas en APEX::ENCAPS', 'Las hace el chat ENCAPS. Escribe «listo».']] },
    ],
  },
  '2026-12-26': {
    quitar: ['encaps-sab'],
    renombrar: { aurum: "AURUM · closer de ventas (60': D3 + D4) · recupera el corte del mar 22-dic" },
    notas: ['A hora fija, lo que se cortó el lun 21 y hoy no tiene su día: 04:30 Business · 04:55 LIVIANO · 13:15 vibecoding 3/5 · 14:45 MIR D3 · 15:45 AURUM D3 + D4. SYNAPSE 07:15: la lectura (C) es opcional, porque los vídeos de la A duran 16′. El domingo se recupera lo que falta y el lun 28-dic cada plan vuelve a sus fechas (Derma, el mié 30).'],
    bloques: [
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
  '2026-12-27': { quitar: ['pc', 'feynman', 'anki-dom'], titulo: 'Domingo de plan · ENCAPS 04:15 + 07:15 · lo que faltaba de Business, LIVIANO, vibecoding y MIR', notas: ['Hoy no hay AVANCE de S1, ni SYNAPSE, ni Anki USMLE: sus huecos son del vibecoding 4/5 (15:30) y de MIR (16:15-17:00). El SHIP de S1 sigue el dom 3-ene. Nada de estudio después de las 17:00 (baile).'], bloques: [] },
  '2026-12-31': {
    quitar: ['rd'],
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
  '2026-12-23': {
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S1 · F0 — sesión doble (lun 21 + mar 22): auditoría y lecciones 1, 2 y 3 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 3, que: 'AUDITORÍA F0', como: 'Academy → Sign in → «Your journey»: apunta los 4 cursos de F0 como pendientes. Si sale «Import your Skilljar progress», NO lo pulses. A las 12:33 sigue, aunque no hayas terminado.', enlace: { t: 'Academy', url: 'https://academy.claude.com' } },
        { min: 5, que: 'Lección 1 · «Introduction to AI Fluency» (vídeo 4:22)', como: '1,0× con subtítulos en inglés. Anota los 4 adjetivos que definen trabajar bien con la IA.', enlace: { t: 'L1 ↗', url: `${AIF}/introduction-to-ai-fluency` } },
        { min: 8, que: 'Lección 2 · «Why do we need AI Fluency?» (vídeo 6:22)', como: 'Anota las 3 formas de trabajar con la IA (Automation · Augmentation · Agency), con un ejemplo tuyo de cada una.', enlace: { t: 'L2 ↗', url: `${AIF}/why-do-we-need-ai-fluency` } },
        { min: 7, que: 'Lección 3 · «The 4D Framework» (vídeo 5:20) · la que más vas a reutilizar', como: 'Anota una línea por cada D: Delegation · Description · Discernment · Diligence. Los ejercicios de la web no van hoy.', enlace: { t: 'L3 ↗', url: `${AIF}/the-4d-framework` } },
        { min: 7, que: 'CIERRE · recordar sin mirar', como: 'Las 5 preguntas de la página del chat SYNAPSE (enlace en el Calendar): en voz alta o con una línea; después compara y copia tus notas al chat.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '3 lecciones · 16:04 de vídeo' }],
      hecho: '3 lecciones vistas, 5 preguntas respondidas sin mirar y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 20′: salta la auditoría y la lección 1. Con 10′: solo la lección 3. Sin PC, los mismos vídeos están en YouTube (página del chat).',
      aviso: 'El audio y la lectura del lun 21 y el mar 22 quedan opcionales (el audio, en el viaje de las 18:55). El sáb 26 vuelve a una sesión por día, en sus fechas.',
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
        { min: 3, que: 'D2 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM.' },
      ],
      recursos: [{ t: 'Everything is Sales (Grant Cardone)', url: YT('PtPo5V-aBKI', 0) }, { t: 'Advice for Sales People (Grant Cardone)', url: YT('H7eevPm8WJo', 94) }, { t: '3 Rules to Master Sales (Grant Cardone)', url: YT('NY9_i7TzXLQ', 0) }, { t: 'I Trained Sales 2 Hours a Day (Grant Cardone)', url: YT('urZVPdf3brs', 188) }, { t: 'Opcional, viaje de las 18:55 · To Sell Is Human en audio, 0:00-17:40', url: YT('J6EjBwrdHgE', 0) }],
      hecho: 'los dos drills escritos y los dos ✓ en Empresa › AURUM', planB: 'Con menos tiempo: los dos drills nunca se saltan; los vídeos sí.',
      aviso: 'Dos lecciones en la hora: la D1 (corte del lun 21) y la D2 (corte del mar 22). La lectura L de las dos es opcional, en audio, en el viaje de las 18:55. La D3 y la D4 van el sáb 26.',
    },
  },
  '2026-12-24': {
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S1 · F0 — sesión doble (mié 23 + jue 24): lecciones 4 a 7 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 7, que: 'Lección 4 · «Generative AI fundamentals» (vídeo 6:21)', como: 'Pon el vídeo en cuanto te sientes: hoy no hay margen. Anota las 2 etapas del entrenamiento y qué es la ventana de contexto.', enlace: { t: 'L4 ↗', url: `${AIF}/generative-ai-fundamentals` } },
        { min: 8, que: 'Lección 5 · «Capabilities & limitations» (vídeo 7:20)', como: 'Anota 3 límites y qué error provoca cada uno.', enlace: { t: 'L5 ↗', url: `${AIF}/capabilities-limitations` } },
        { min: 7, que: 'Lección 6 · «A closer look at Delegation» (vídeo 5:49) · la clave de hoy', como: 'Anota las 3 partes (Problem Awareness · Platform Awareness · Task Delegation) con una tarea tuya de esta semana.', enlace: { t: 'L6 ↗', url: `${AIF}/a-closer-look-at-delegation` } },
        { min: 4, que: 'Lección 7 · «Project planning and Delegation» (sin vídeo)', como: 'Elige un proyecto real de 1 h y escribe 3-5 tareas: yo, juntos o IA. La conversación con Claude que pide la web no va hoy.', enlace: { t: 'L7 ↗', url: `${AIF}/project-planning-and-delegation` } },
        { min: 4, que: 'CIERRE · recordar sin mirar', como: 'Las 4 preguntas de la página del chat SYNAPSE (enlace en el Calendar).' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '4 lecciones · 19:30 de vídeo' }],
      hecho: '4 lecciones hechas, el proyecto elegido y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 25′: deja la lección 7 para antes del lun 28 a las 12:30. Con 10′: solo la lección 6.',
      aviso: 'El audio y la lectura del mié 23 y el jue 24 quedan opcionales. Desde el sáb 26, una sesión por día en sus fechas.',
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
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D3 + D4 · Vender es transferir certeza · Identidad de operador real', totalMin: 60,
      pasos: [
        { min: 1, que: 'D3 · ARRANQUE', como: 'Abre la página del día (enlace en el Calendar) y lee el drill.' },
        { min: 4, que: 'D3 · VER 1:56 en dos tramos: «Best Sales Book Ever: Sell or Be Sold» 1:03-2:33 → «Believe In What You\'re Selling» 0:48-1:14', como: '1,0× con subtítulos en inglés. Los otros dos vídeos del plan quedan fuera.', enlace: { t: '▶ vídeo 1', url: YT('-8W_BQai2aw', 63) } },
        { min: 2, que: 'D3 · TÉCNICA', como: 'La certeza se transfiere: di en una frase de dónde sale la tuya.' },
        { min: 20, que: 'D3 · DRILL · tu «declaración de convicción»', como: 'Por qué crees al 100 % en lo que vendes (terreno saneado, cachorro sano). Donde dudes tú, anota cómo cerrar esa brecha.' },
        { min: 3, que: 'D3 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM.' },
        { min: 1, que: 'D4 · ARRANQUE', como: 'Lee el drill.' },
        { min: 4, que: 'D4 · VER 2:18 en dos tramos: «Sell Anything To Anyone» 1:17-2:47 → «Giving Away Free Stuff Will Make You Rich» 1:28-2:16', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('JfbtySq6_B4', 77) } },
        { min: 2, que: 'D4 · TÉCNICA', como: 'Qué «regala» un operador en tu negocio, en una línea.' },
        { min: 21, que: 'D4 · DRILL · guion del PITCH v1 de 60 s (sin grabar)', como: 'Quién eres como operador real, a quién sirves y qué resultado entregas. Tono de servicio, cero hype. Lo grabas el lun 28, en la D5.' },
        { min: 2, que: 'D4 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM.' },
      ],
      recursos: [{ t: 'Sell or Be Sold (Grant Cardone)', url: YT('-8W_BQai2aw', 63) }, { t: "Believe In What You're Selling (Grant Cardone)", url: YT('YqT2Kb3jUIQ', 48) }, { t: 'Sell Anything To Anyone (Alex Hormozi)', url: YT('JfbtySq6_B4', 77) }, { t: 'Giving Away Free Stuff (Alex Hormozi)', url: YT('7NMH1oAkgLY', 88) }],
      hecho: 'la declaración de convicción y el guion del PITCH v1 escritos, con sus dos ✓', planB: 'Si solo da tiempo a una, haz la D4: la D5 del lun 28 graba su guion.',
      aviso: 'Dos lecciones a hora fija (15:45-16:45): la D3 (corte del jue 24) y la D4 de hoy. La lectura L de las dos es opcional, sin hora. El lun 28, la D5, en su fecha.',
    },
  },
  '2026-12-28': {
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S2 · F0 — Discernment y una vuelta del bucle (lecciones 10 y 11)', totalMin: 30,
      pasos: [
        { min: 6, que: 'Lección 10 · «A closer look at Discernment» (vídeo 5:23)', como: '1,0× con subtítulos en inglés. Las mismas tres partes de Description, para juzgar lo que recibes.', enlace: { t: 'L10 ↗', url: `${AIF}/a-closer-look-at-discernment` } },
        { min: 6, que: 'Lección 11 · «The Description-Discernment loop» · UNA sola tarea de tu proyecto', como: 'Una vuelta del bucle con Claude: pide (2′), juzga (2′) y corrige (2′). A las 12:42, para: el proyecto entero no va hoy.', enlace: { t: 'L11 ↗', url: `${AIF}/the-description-discernment-loop` } },
        { min: 3, que: 'CIERRE · recordar sin mirar', como: 'Las 3 preguntas de la página del chat SYNAPSE (enlace en el Calendar).' },
        { min: 10, que: 'AUDIO · No Priors, con Greg Brockman → minutos 0:00-10:00', como: 'Sigue el lun 4-ene: anota el minuto. Auriculares, 1,0×. Si ya los oíste el mié 23-dic, del 10:00 al 20:00.', enlace: { t: 'Audio ↗', url: 'https://podcasts.apple.com/us/podcast/the-changing-physics-of-cybersecurity-and/id1668002688?i=1000796472163' } },
        { min: 5, que: 'LECTURA · Pro Git › 1.1 «About Version Control»', como: 'Si no lo empezaste el mié 23-dic, desde el principio; si lo empezaste, desde «Centralized Version Control Systems», párrafo 2. Para a las 12:59: el último minuto es para copiar tus notas y el ✓.', enlace: { t: 'Lectura ↗', url: 'https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control' } },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '2 lecciones · 5:23 de vídeo + 1 tarea' }],
      hecho: 'el vídeo, la tarea y el recall, el audio y la lectura con su parada anotada, y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 25′: sin lectura. Con 15′: el vídeo, la tarea y el cierre. Con 10′: el vídeo y el cierre; la tarea queda pendiente (dilo en el chat SYNAPSE).',
      aviso: 'La tarea sale del proyecto que elegiste el jue 24-dic. Si no lo elegiste, pide un resumen de 150 palabras de un tema que domines.',
    },
  },
  '2026-12-30': {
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
