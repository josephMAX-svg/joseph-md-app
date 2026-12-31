/**
 * horarioFinal.ts — v8.0 (jue 31-dic-2026, orden de Joseph: «haz el último horario definitivo a partir del 3 de enero… muy militarizado, pero sostenible…
 * vamos a dormir de 10:30 a 4:30… reduce AURUM, SYNAPSE y vibecoding a media hora… los Anki no pueden ser de inicio… estructura con la fecha más anterior, 14 de marzo»).
 * Un solo sitio para todos los días del dom 3-ene al jue 11-mar-2027: qué bloques se quitan (ámbitos en pausa hasta el mar 16-mar), qué bloques ENCAPS se añaden y
 * qué toca en cada uno. bloquesSueltos.ts lo aplica ANTES que sus días a mano. Lo generado (07:15-12:00, 16:15 y 18:00 del ENCAPS, sábados y domingos) no se toca.
 * Módulo HOJA (solo tipos). Sin enlaces privados: van en el Calendar.
 */
import type { GuiaBloque } from './guia';
import type { BloqueSuelto, DiaSuelto } from './bloquesSueltos';

export const FINAL_INICIO = '2027-01-03', FINAL_FIN = '2027-03-11';
export const enHorarioFinal = (iso: string): boolean => iso >= FINAL_INICIO && iso <= FINAL_FIN;
const LIBRE_DESDE = '2026-12-23', LIBRE_HASTA = '2027-01-02';

type Paso = [min: number, que: string, como: string];
const dow = (iso: string): number => new Date(`${iso}T12:00:00Z`).getUTCDay();
const x = (id: string, ini: string, fin: string, nombre: string, hecho: string, pasos: Paso[], aviso?: string): BloqueSuelto => ({ id, ini, fin, nombre, hecho, pasos, ...(aviso ? { aviso } : {}) });

/** Lo que está en pausa hasta el mar 16-mar o se recoloca aquí. */
const FUERA = ['vibe', 'anki', 'syn', 'syn-2', 'syn-rec', 'biz', 'rd', 'aurum', 'liv', 'usmle-mant', 'mir', 'syn-cola', 'anki-sab', 'anki-dom', 'pc', 'feynman'];
/** Simulacro a la hora del examen (11:00-13:00): la mañana prepara y la tarde corrige; ese día no hay media hora. */
const SIM_11 = new Set(['2027-02-19', '2027-02-26', '2027-03-01', '2027-03-03', '2027-03-05', '2027-03-11']);
/** Domingos ligeros (solo la mañana) y domingos con un simulacro más. */
const DOM_LIGERO = new Set(['2027-01-24', '2027-02-14', '2027-03-07']);
const DOM_SIM = new Set(['2027-01-31', '2027-02-07', '2027-02-21', '2027-02-28']);

const NOTAS = [
  'Día cumplido = la mañana 07:15-12:00 + el banco de las 16:15. Si no da, se corta en este orden: la media hora de las 13:00 → 17:30 → MIR → 04:45. Nunca el sueño.',
  'Día perdido: lo de ayer entra en las tardes (13:30) de los dos días siguientes; el plan no se corre. En pausa hasta el mar 16-mar: Derma, USMLE, Business, LIVIANO y Research.',
];

// ——— 04:45 · recuerdo en frío ———
const RECUERDO: Paso[] = [
  [30, 'ANKI', 'Primero las vencidas (ENCAPS::Cifras y APEX::ENCAPS); nuevas, hasta 20.'],
  [12, 'RE-TEST · 8 preguntas que fallaste', 'En blanco y a 72 s.'],
  [15, 'HOJA EN BLANCO · los dos temas de ayer', 'Todo lo que recuerdes sin mirar; después comparas y marcas lo que faltó.'],
  [3, 'Lo que faltó', 'Al chat ENCAPS, que hace las tarjetas.'],
];
const M0445: Record<string, [string, Paso[]]> = {
  '2027-01-04': ['ENCAPS · MINI-SIM 2/3 + corrección', [
    [30, 'MINI-SIM 2/3 · 25 preguntas reales', 'A ciegas, 72 s cada una, con tu seguridad. Antes de mirar nada.'],
    [20, 'CORRECCIÓN', 'Tipo de error y regla de una línea en cada fallo.'],
    [10, 'Las reglas de los fallos de ayer', 'Sin mirar.']]],
  '2027-01-05': ['ENCAPS · hoja en blanco + CI S3 y S4 en texto', [
    [15, 'HOJA EN BLANCO · investigación y gestión de ayer', 'Sin mirar; después comparas.'],
    [22, 'LECTURA CI S3 · adolescente, joven y salud mental', 'Texto primero; el vídeo, solo para dudas.'],
    [20, 'LECTURA CI S4 · adulto, adulto mayor, diabetes e hipertensión', 'Texto primero; el vídeo, solo para dudas.'],
    [3, 'Tres preguntas tuyas de lo leído', 'Escritas, sin copiar el texto.']]],
  '2027-01-06': ['ENCAPS · BANCO III-5 (interculturalidad y tuberculosis) a ciegas', [
    [30, 'BANCO III-5 · 25 preguntas', 'A 72 s, con tu seguridad. Va antes de las clases de Ética de esta tarde.'],
    [22, 'CORRECCIÓN', 'Cada fallo y cada dudosa, con su regla.'],
    [8, 'Las reglas de ayer', 'Sin mirar.']]],
  '2027-01-07': ['ENCAPS · BANCO II-8 (no transmisibles y tamizaje) + hoja en blanco', [
    [24, 'BANCO II-8 · 20 preguntas', 'A ciegas, a 72 s.'],
    [14, 'CORRECCIÓN', 'Cada fallo con su regla.'],
    [18, 'HOJA EN BLANCO · Ética S1 a S3 y Gestión S3-S4', 'Sin mirar; después comparas.'],
    [4, 'Lo que faltó', 'Al chat ENCAPS, que hace las tarjetas.']]],
  '2027-01-08': ['ENCAPS · los fallos de la semana, otra vez en blanco', [
    [36, 'RE-TEST · 30 de tus fallos del dom 3 al jue 7', 'En blanco, a 72 s.'],
    [14, 'Los que volvieron a fallar', 'A la norma, y su regla de una línea.'],
    [10, 'HOJA EN BLANCO · Salud Pública 3/11', 'La clase de ayer, sin mirar.']]],
};

/** Lunes después de un simulacro de domingo: las 04:45 son su corrección (el domingo no hay hueco: acaba a las 16:45). Ese día el Anki se salta. */
const CORRIGE_DOM: [string, Paso[]] = ['ENCAPS · corrección del simulacro de ayer', [
  [45, 'CORRECCIÓN · cada fallo y cada dudosa', 'Primero los fallos «seguros»: no lo sabía · cifra · leí mal · confundí dos parecidos; y una regla de una línea.'],
  [10, 'Los 2 temas peores', 'A la hoja de errores; entran en el re-test de mañana.'],
  [5, 'REGISTRO', 'Nota y fallos, al chat ENCAPS.']]];
for (const lunes of ['2027-02-01', '2027-02-08', '2027-02-22', '2027-03-01']) M0445[lunes] = CORRIGE_DOM;

// ——— 13:30 · segundo tema del día ———
const tema = (t: string): [string, Paso[]] => [`ENCAPS · TARDE · ${t}`, [
  [10, 'PRUEBA A CIEGAS del tema', '8 preguntas antes de leer nada, con tu seguridad.'],
  [40, `TEXTO · ${t}`, 'Definiciones, tablas, plazos y cifras; notas solo en forma de pregunta. Si es el tema de esta mañana, cámbialo por el de la tarde de mañana.'],
  [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
  [30, '25 PREGUNTAS', 'A 72 s, con tu seguridad en cada una.'],
  [15, 'CORRECCIÓN', 'Primero los fallos «seguros»; tipo de error y regla de una línea.']]];
const enamMas = (n: number, foco: string, t: string): [string, Paso[]] => [`ENCAPS · TARDE · ENAM ${n}/6 (${foco}) + ${t}`, [
  [20, `ENAM ${n}/6 · 12 PREGUNTAS REALES a ciegas · ${foco}`, 'A 100 s cada una; las pone el chat ENCAPS en la página del día. Si la convocatoria sale solo ENCAPS, se anula y todo el bloque es del segundo tema.'],
  [20, 'CORRECCIÓN + CONDUCTA INICIAL', 'Lees solo lo que fallaste; después, en voz alta: qué haces primero, con qué dosis y cuándo refieres.'],
  [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
  [25, `TEXTO · ${t}`, 'Definiciones, tablas, plazos y cifras.'],
  [18, '15 PREGUNTAS del tema', 'A 72 s, con tu seguridad.'],
  [12, 'CORRECCIÓN', 'Cada fallo con su regla.']]];
const clase = (t: string, tras: string): [string, Paso[]] => [`ENCAPS · TARDE · ${t} (clase en diferido) + ${tras}`, [
  [45, `${t} · grabación a 2×`, 'Solo los tramos útiles; para solo donde falles la pregunta.'],
  [15, `POST-TEST de ${t}`, 'Hasta 12 preguntas a 72 s.'],
  [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
  [20, `15 PREGUNTAS · ${tras}`, 'A ciegas, a 72 s.'],
  [15, 'CORRECCIÓN', 'Cada fallo con su regla.']]];
const FLOJOS = (n: number): [string, Paso[]] => [`ENCAPS · TARDE · VELOCIDAD · tus temas más flojos, ${n}`, [
  [5, 'ELIGE el tema', `El ${n} de tu lista de peor % a ciegas (la da el chat ENCAPS). Que no sea el de esta mañana.`],
  [40, '40 PREGUNTAS a 60 s', 'Más rápido que el examen, con tu seguridad.'],
  [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
  [30, 'CORRECCIÓN', 'Primero los fallos «seguros»; la norma, solo donde falles.'],
  [20, 'LAS CIFRAS del tema', 'Por escrito y de memoria; después comparas.']]];
const PICO: [string, Paso[]] = ['ENCAPS · TARDE · repaso de la hoja de errores (nada nuevo)', [
  [35, 'HOJA DE ERRORES', 'Tapas la regla y la dices; marcas las que no salen.'],
  [30, '25 PREGUNTAS ya falladas', 'En blanco, a 72 s.'],
  [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
  [30, 'CIFRAS Y PLAZOS de los 8 temas críticos', 'De memoria y por escrito.']]];
const VIERNES: [string, Paso[]] = ['ENCAPS · TARDE · los 2 temas peores del simulacro de hoy', [
  [40, 'TEXTO de los 2 temas en que más fallaste hoy', 'La norma, no el resumen.'],
  [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
  [36, '30 PREGUNTAS de esos 2 temas', 'A 72 s, con tu seguridad.'],
  [19, 'CORRECCIÓN', 'Cada fallo con su regla; las que se repiten, a la hoja de errores.']]];
const TARDE: Record<string, [string, Paso[]]> = {
  '2027-01-04': ['ENCAPS · TARDE · CI S2 (tamizajes de cáncer) + BANCO I-4 (dengue)', [
    [23, 'LECTURA CI S2 · tamizajes de cáncer y cáncer infantil', 'Texto primero; el vídeo, solo para dudas.'],
    [7, 'CONTROL · 5 preguntas de la CI S2', 'Sin mirar el texto.'],
    [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
    [30, 'BANCO I-4 · 25 preguntas a ciegas', 'Dengue, I-5 e I-6, a 72 s.'],
    [20, 'CORRECCIÓN', 'Primero los fallos «seguros».'],
    [15, 'LECTURA · dengue', 'Definiciones de caso y signos de alarma.']]],
  '2027-01-05': ['ENCAPS · TARDE · BANCO II-4 (anemia y suplementación) + controles', [
    [30, 'BANCO II-4 · 25 preguntas a ciegas', 'Anemia y salud ocupacional, a 72 s.'],
    [25, 'CORRECCIÓN', 'Cada fallo con su regla.'],
    [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
    [15, 'CONTROL de la CI S1 (7) y RE-TEST de vacunas (5)', 'Sin mirar el texto.'],
    [14, 'Theoesencial de CI, p. 113-114, 118-124 y 134-135', 'Una pasada activa.'],
    [11, 'Las cifras que fallaste', 'Por escrito y de memoria.']]],
  '2027-01-06': ['ENCAPS · TARDE · ENAM 1/6 (hemorragias obstétricas) + ÉTICA S1 a S3', [
    [20, 'ENAM 1/6 · 12 PREGUNTAS REALES a ciegas', 'Aborto, ectópico, placenta previa, desprendimiento y hemorragia posparto.'],
    [25, 'CORRECCIÓN + CONDUCTA INICIAL', 'Lees solo lo que fallaste; después, qué haces primero, con qué dosis y cuándo refieres.'],
    [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
    [50, 'ET S1, S2 y S3 · texto primero', '16′ cada una: PPT 10′ + Theoesencial 6′.']]],
  '2027-01-07': ['ENCAPS · TARDE · BANCO V-2 (planeamiento) + telesalud + Ética + Directiva 261', [
    [32, 'BANCO V-2 · 21 preguntas reales a ciegas', 'A 90 s cada una.'],
    [14, 'Telesalud (4) y Ética (5)', 'A 90 s y 72 s.'],
    [8, 'PAUSA', 'De pie, agua, sin pantalla.'],
    [30, 'CORRECCIÓN', 'Primero los fallos «seguros».'],
    [21, 'NORMA DEL DÍA · Directiva 261-MINSA/2019', 'Pertinencia cultural: definiciones, plazos y tabla de calificación.']]],
  '2027-01-08': ['ENCAPS · TARDE · 30Q de Ética e interculturalidad + las cifras de la semana', [
    [36, '30 PREGUNTAS de Ética e interculturalidad', 'Modo examen; las prepara el chat ENCAPS.'],
    [24, 'CORRECCIÓN', 'Cada fallo con su regla.'],
    [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
    [25, 'LAS CIFRAS DE LA SEMANA', 'Por escrito y de memoria: plazos, dosis y coberturas; después comparas.'],
    [10, 'Repaso en voz alta de lo que faltó', 'A las 16:15, el mini-sim 3/3.']]],
  '2027-01-11': clase('SP 6/11', 'Salud Pública'),
  '2027-01-12': clase('ET 3/3', 'Ética e interculturalidad'),
  '2027-01-13': clase('SP 7/11', 'Salud Pública'),
  '2027-01-14': ['ENCAPS · TARDE · ENAM 2/6 (infecciones frecuentes en atención primaria) + GES 3/6', [
    [20, 'ENAM 2/6 · 12 PREGUNTAS REALES a ciegas', 'Las pone el chat ENCAPS en la página del día.'],
    [20, 'CORRECCIÓN + CONDUCTA INICIAL', 'Lees solo lo que fallaste.'],
    [8, 'PAUSA', 'De pie, agua, sin pantalla.'],
    [45, 'GES 3/6 · grabación a 2×', 'Solo los tramos útiles.'],
    [12, 'POST-TEST de GES 3/6', 'Hasta 10 preguntas a 72 s.']]],
  '2027-01-15': clase('GES 4/6', 'Gestión'),
  '2027-01-18': tema('vacunas: esquema, cadena de frío y ESAVI (II-3)'),
  '2027-01-19': tema('adolescente y Modelo de Cuidado Integral (II-5)'),
  '2027-01-20': enamMas(3, 'hipertensión, parto y puerperio', 'planeamiento (V-2)'),
  '2027-01-21': tema('dengue, rabia y malaria (I-4)'),
  '2027-01-25': tema('control prenatal y emergencias obstétricas (II-1)'),
  '2027-01-26': tema('no transmisibles y tamizaje (II-8)'),
  '2027-01-27': tema('tipos de estudio y método científico (IV-1 e IV-2)'),
  '2027-01-28': enamMas(4, 'la página del día', 'interculturalidad (III-5)'),
  '2027-02-01': tema('clima organizacional, calidad y telesalud (V-2 y V-6)'),
  '2027-02-02': tema('crecimiento y desarrollo, CRED (II-2)'),
  '2027-02-03': enamMas(5, 'la página del día', 'anemia y suplementación (II-4)'),
  '2027-02-04': tema('VIH, sífilis y transmisión materno-infantil (II-11)'),
  '2027-02-08': tema('tuberculosis: diagnóstico, esquemas y contactos (II-6)'),
  '2027-02-09': tema('vacunas de la gestante y novedades del esquema (II-3)'),
  '2027-02-10': tema('categorías, redes y referencia (Gestión)'),
  '2027-02-11': enamMas(6, 'la página del día', 'método científico (IV-1)'),
  '2027-02-15': FLOJOS(1), '2027-02-16': FLOJOS(2), '2027-02-17': FLOJOS(3), '2027-02-18': FLOJOS(4),
  '2027-02-22': FLOJOS(1), '2027-02-23': FLOJOS(2), '2027-02-24': FLOJOS(3), '2027-02-25': FLOJOS(4),
  '2027-03-02': PICO, '2027-03-04': PICO, '2027-03-08': PICO, '2027-03-09': PICO, '2027-03-10': PICO,
};

// ——— 17:30 · corrección y reglas ———
const M1730: Record<string, [string, Paso[]]> = {
  '2027-01-04': ['ENCAPS · CI S7 en texto (anemia, embarazo y emergencias obstétricas)', [
    [27, 'LECTURA CI S7', 'Texto primero; el vídeo, solo para dudas.'], [3, 'Los fallos del banco de las 16:15', 'Al chat ENCAPS.']]],
  '2027-01-06': ['ENCAPS · post-tests de Ética S1 a S3 + corrección', [
    [15, 'Post-tests de ET S1, S2 y S3', 'Hasta 12 preguntas a 72 s.'], [15, 'CORRECCIÓN', 'De esos y del banco de las 16:15.']]],
};
const CORRECCION: [string, Paso[]] = ['ENCAPS · corrección del banco y reglas', [
  [20, 'Cada fallo y cada dudosa del banco de las 16:15', 'Por qué fallaste (no lo sabía · cifra · leí mal · confundí dos parecidos) y una regla de una línea.'],
  [10, 'Los fallos «seguros»', 'Contra la norma.']]];
const trasExamen = (que: string): [string, Paso[]] => [`ENCAPS · los fallos del ${que}, contra la norma`, [
  [20, `Cada fallo y cada dudosa del ${que} que falte`, 'Por qué fallaste (no lo sabía · cifra · leí mal · confundí dos parecidos) y una regla de una línea.'],
  [10, 'Los fallos «seguros»', 'Contra la norma, y a la hoja de errores.']]];
M1730['2027-01-08'] = trasExamen('mini-sim 3/3'); M1730['2027-01-15'] = trasExamen('simulacro de cierre');
for (const d of ['2027-02-19', '2027-02-26', '2027-03-11']) M1730[d] = trasExamen('simulacro de hoy');

// ——— 13:00 · la única media hora que no es examen, y el MIR: sesiones en orden ———
const HABILES: string[] = [];
for (let t = Date.parse(`${FINAL_INICIO}T12:00:00Z`); t <= Date.parse(`${FINAL_FIN}T12:00:00Z`); t += 864e5) { const d = new Date(t).toISOString().slice(0, 10); const w = dow(d); if (w > 0 && w < 6) HABILES.push(d); }
const MEDIA: Record<number, 'aurum' | 'synapse' | 'vibecoding'> = { 1: 'aurum', 2: 'synapse', 3: 'vibecoding', 4: 'aurum', 5: 'synapse' };
const mediaDe = (iso: string): 'aurum' | 'synapse' | 'vibecoding' | null => (HABILES.includes(iso) && !SIM_11.has(iso) ? MEDIA[dow(iso)] : null);
const ordinal = (iso: string, clave: string): number => HABILES.filter((d) => d <= iso && mediaDe(d) === clave).length;
/** El MIR va los días hábiles salvo los de simulacro a las 11:00 y la última semana. D1 + D2, el dom 3-ene. */
const mirDe = (iso: string): number | null => (HABILES.includes(iso) && !SIM_11.has(iso) && iso < '2027-03-08' ? 2 + HABILES.filter((d) => d <= iso && !SIM_11.has(d)).length : null);
const MIR_TEMA: Record<number, string> = { 3: 'Evaluación de pruebas diagnósticas', 4: 'test de cierre + pre-test + lectura', 5: 'Infecciones tropicales', 6: 'Tuberculosis', 7: 'VIH', 8: 'Infecciones de transmisión sexual', 9: 'Neumonía aguda', 10: 'Antibacterianos', 11: 'Meningitis e infecciones del sistema nervioso' };
const SYN: Record<number, string> = { 1: 'lecciones 1 a 7 de AI Fluency, a 1,5×', 2: 'lecciones 8 a 11 de AI Fluency', 3: 'lecciones 12 y 13 de AI Fluency + quiz', 4: 'Claude 101, primera parte' };

const guia = (plan: string, ini: string, fin: string, titulo: string, hecho: string, pasos: Paso[], aviso?: string): GuiaBloque => ({
  franja: `${ini}–${fin}`, plan, titulo, totalMin: pasos.reduce((a, p) => a + p[0], 0), pasos: pasos.map(([min, que, como]) => ({ min, que, como })), recursos: [], hecho, ...(aviso ? { aviso } : {}) });
/** Guía de los frentes que siguen vivos (aurum · synapse · vibecoding · mir) en el horario final. null = ese día no va. */
export function guiaFinalDe(iso: string, clave: string): GuiaBloque | null {
  if (!enHorarioFinal(iso)) return null;
  if (clave === 'mir') {
    if (iso === FINAL_INICIO) return guia('mir', '14:45', '15:45', 'MIR D1 + D2', 'las dos sesiones, con sus preguntas', [[30, 'D1', 'Pre-test, lectura y preguntas; la página está en el Calendar.'], [30, 'D2', 'Igual. Hoy sin Anki ni tarjetas.']]);
    const n = mirDe(iso); if (!n) return null;
    return guia('mir', '15:15', '16:15', `MIR D${n}/78${MIR_TEMA[n] ? ` · ${MIR_TEMA[n]}` : ' · la sesión que sigue'}`, 'las preguntas respondidas y los fallos registrados', [
      [10, 'EVAL ANCLADA + registro', 'Preguntas de las sesiones anteriores, a 77 s.'], [7, 'PRE-TEST a ciegas del capítulo', 'Antes de leer.'], [16, 'LECTURA', 'Solo el tramo de la página (enlace en el Calendar).'],
      [12, '6 PREGUNTAS', 'A 77 s; en blanco si no descartas dos.'], [15, 'FALLOS Y TARJETAS', 'Hasta 4 tarjetas desde la D6; antes, solo dudas.']]);
  }
  if (mediaDe(iso) !== clave) return null;
  const n = ordinal(iso, clave), corte = 'A las 13:30 se corta, esté como esté. Es lo primero que se cae si el día va atrasado.';
  if (clave === 'aurum') return guia('aurum', '13:00', '13:30', `AURUM D${n}`, `la D${n} vista y su drill hecho`, [[10, `D${n} · el vídeo, a 1,5×`, 'Empresa › AURUM: pulsa ► hasta esa lección.'], [18, 'DRILL', 'En voz alta o por escrito; es lo que nunca se salta.'], [2, 'CIERRE', 'Marca el ✓.']], corte);
  if (clave === 'synapse') return guia('synapse', '13:00', '13:30', `SYNAPSE · ${SYN[n] ?? `sesión ${n}`}`, 'la sesión vista y una línea escrita', [[27, SYN[n] ?? 'La sesión que sigue', 'En orden, sin saltar. Página de las primeras lecciones, en el Calendar.'], [3, 'CIERRE sin mirar', 'Una línea: qué cambia mañana en cómo usas la IA.']], corte);
  return guia('vibecoding', '13:00', '13:30', `VIBECODING · paso ${n}`, 'un solo paso, funcionando', [[4, 'ABRE donde lo dejaste', 'Un solo objetivo para hoy, escrito en una línea.'], [22, 'EL PASO', n === 1 ? 'S1, desde el principio: la página está en el Calendar.' : 'El siguiente de la página.'], [4, 'GUARDA y anota', 'Qué quedó hecho y cuál es el siguiente paso.']], corte);
}

const faseDe = (iso: string): string => (iso < '2027-01-18' ? 'BASE' : iso < '2027-02-08' ? 'LOS 8 CRÍTICOS' : iso < '2027-03-01' ? 'VELOCIDAD' : 'PICO');
const OTRO = { aurum: ['aurum', 'aurum'], synapse: ['syn', 'synapse'], vibecoding: ['vibe', 'vibecoding'] } as const;
const NOMBRE = { aurum: 'AURUM · media hora', synapse: 'SYNAPSE · media hora', vibecoding: 'VIBECODING · media hora' } as const;

function habil(iso: string, base?: DiaSuelto): DiaSuelto {
  const sim = SIM_11.has(iso), m = mediaDe(iso), mir = mirDe(iso), t = TARDE[iso] ?? VIERNES, a = M0445[iso], c = M1730[iso] ?? CORRECCION;
  const bloques: BloqueSuelto[] = [...(base?.bloques ?? []).filter((b) => b.ini >= '18:00')];
  bloques.push(a ? x('encaps-x5', '04:45', '05:45', a[0], 'todo respondido y los fallos con su regla', a[1], iso < '2027-01-11' ? 'Hoy sin Anki: las tarjetas salen de tus fallos y empiezan el lun 11-ene.' : 'Hoy el Anki se salta: mañana salen juntas las de los dos días.') : x('encaps-x5', '04:45', '05:45', 'ENCAPS · recuerdo en frío: Anki + re-test + hoja en blanco', 'las vencidas a cero y la hoja comparada', RECUERDO));
  if (sim) {
    if (iso !== '2027-03-11') bloques.push(x('encaps-x2', '07:15', '10:15', 'ENCAPS · repaso antes del simulacro', 'la hoja de errores entera, sin mirar', [
      [45, 'HOJA DE ERRORES', 'Tapas la regla y la dices.'], [40, 'CIFRAS Y PLAZOS de los 8 temas críticos', 'Por escrito y de memoria.'], [15, 'PAUSA', 'De pie, agua, sin pantalla.'],
      [48, '40 PREGUNTAS ya falladas', 'En blanco, a 72 s.'], [32, 'CORRECCIÓN', 'La norma, solo donde vuelvas a fallar.']], 'De 10:15 a 11:00, nada: comes algo, caminas y te sientas a las 10:55, como el día del examen.'));
    bloques.push(x('encaps-x6', '14:00', '15:15', 'ENCAPS · TARDE · corrección del simulacro de las 11:00', 'cada fallo clasificado y con su regla', [
      [45, 'CORRECCIÓN', 'Primero los fallos «seguros»: no lo sabía · cifra · leí mal · confundí dos parecidos.'], [10, 'PAUSA', 'De pie, agua, sin pantalla.'], [20, 'Los 2 temas peores', 'A la norma; van a la hoja de errores.']], 'De 13:00 a 14:00: almuerzo y siesta.'));
  } else bloques.push(x('encaps-x6', '13:30', '15:15', t[0], 'las preguntas respondidas y los fallos con su regla', t[1]));
  bloques.push(x('encaps-x7', '17:30', '18:00', c[0], 'cada fallo con su tipo y su regla', c[1]));
  const otros: NonNullable<DiaSuelto['otros']> = [];
  if (m) otros.push({ id: OTRO[m][0], ini: '13:00', fin: '13:30', nombre: NOMBRE[m], plan: OTRO[m][1] });
  if (mir) otros.push({ id: 'mir', ini: '15:15', fin: '16:15', nombre: `MIR D${mir}/78`, plan: 'mir' });
  return {
    ...(base?.renombrar ? { renombrar: base.renombrar } : {}), quitar: [...FUERA, ...(base?.quitar ?? []), 'encaps-x1'], bloques, otros, notas: NOTAS, titulo: `${faseDe(iso)} · ENCAPS 04:45 · 07:15 · ${sim ? 'SIMULACRO 11:00 · 14:00' : '13:30 · 16:15'} · 18:00`,
    portada: `${faseDe(iso).toLowerCase()}: ENCAPS 04:45, 07:15, ${sim ? 'simulacro 11:00 y corrección 14:00' : '13:30 y 16:15'}${mir ? ` · MIR D${mir}` : ''} · a las 22:30, a dormir`,
  };
}
function sabado(iso: string, base?: DiaSuelto): DiaSuelto {
  const anki = iso >= '2027-01-16';
  return { ...(base?.renombrar ? { renombrar: base.renombrar } : {}), quitar: FUERA, notas: NOTAS, titulo: `${faseDe(iso)} · sábado · ENCAPS 04:45, 07:45 y 14:00-17:00`, portada: 'sábado: ENCAPS 04:45, 07:45 y 14:00-17:00 (Theomed en vivo)', bloques: [
    x('encaps-x5', '04:45', '05:45', 'ENCAPS · los fallos de la semana, otra vez en blanco', 'todo repetido y los que vuelven a fallar, con su regla', anki
      ? [[25, 'ANKI', 'Las vencidas.'], [25, 'RE-TEST · 20 fallos de la semana', 'En blanco, a 72 s.'], [10, 'Lo que volvió a fallar', 'A la norma, y su regla.']]
      : [[40, 'RE-TEST · los fallos de lunes a viernes', 'En blanco, a 72 s.'], [20, 'Lo que volvió a fallar', 'A la norma, y su regla.']]),
    x('encaps-x6', '07:45', '08:25', 'ENCAPS · cifras de la semana + PPT de la clase de las 15:00', 'las cifras escritas y tres preguntas para la clase', [[20, 'CIFRAS Y PLAZOS de la semana', 'De memoria y por escrito.'], [20, 'PPT de la clase en vivo de las 15:00', 'Para llegar con preguntas.']])] };
}
const HOJA8 = x('encaps-x0', '05:15', '05:45', 'ENCAPS · hoja en blanco: dos de los 8 temas críticos', 'los dos escritos y comparados', [[20, 'DOS TEMAS CRÍTICOS, de memoria', 'Rotan: vigilancia · planeamiento · vacunas · interculturalidad · dengue y rabia · adolescente y MCI · anemia · método.'], [10, 'COMPARAS con la norma', 'Marcas lo que faltó.']]);
const CIERRE = x('encaps-x4', '14:45', '16:45', 'ENCAPS · cierre de la semana', 'los fallos de la semana, a cero', [[60, 'SEGUNDA PASADA de los fallos de la semana', 'En blanco.'], [40, 'CIFRAS Y NORMAS que volvieron a fallar', 'Por escrito.'], [20, 'LA SEMANA QUE EMPIEZA', 'Material y páginas, listos.']], 'De 12:00 a 14:15 descansas de verdad: almuerzo y siesta.');
function domingo(iso: string): DiaSuelto {
  const comun = { notas: NOTAS, portada: 'domingo: ENCAPS 05:15, 07:15-12:00 y 14:45 · tarde libre desde las 17:00' };
  if (iso === FINAL_INICIO) return { quitar: [...FUERA, 'encaps-am', 'encaps-am2', 'encaps', 'encaps-pm', 'encaps-dom', 'encaps-dom2', 'encaps-dom3', 'encaps-rec', 'encaps-sab'], notas: NOTAS,
    titulo: 'HOY EMPIEZA TODO · ENCAPS 05:15 (mini-sim 1/3) · 07:15-12:00 · 13:00 · MIR 14:45 · cierre 15:45', portada: 'hoy empieza todo, desde cero: ENCAPS 05:15 (mini-sim 1/3), 07:15, 09:45, 11:00 y 13:00 · MIR 14:45 · cierre 15:45',
    otros: [{ id: 'mir', ini: '14:45', fin: '15:45', nombre: 'MIR D1 + D2', plan: 'mir' }],
    bloques: [
      x('encaps-x0', '05:15', '05:45', 'ENCAPS · EMPIEZA AQUÍ · mini-sim 1/3', 'las 25 respondidas, con su seguridad', [[30, 'MINI-SIM 1/3 · 25 preguntas reales', 'A ciegas, 72 s cada una. Es la línea base, no una nota. Se corrige a las 07:15.']]),
      x('encaps-x1', '07:15', '09:30', 'ENCAPS · corrección → pre-test 2/2 + vacunas → SALUD PÚBLICA S1 a S5', 'pre-test, eval y post-tests entregados', [
        [13, 'CORRECCIÓN del mini-sim 1/3', 'Cada fallo, con su regla de una línea.'], [30, 'PRE-TEST 2/2 · 20 preguntas reales', 'A ciegas.'], [10, 'EVAL DE VACUNAS · 5 preguntas', 'A ciegas.'],
        [16, 'SP S1 · medidas, causalidad y riesgo', 'Texto primero; el vídeo, solo para dudas.'], [14, 'SP S2 · demografía, prevención y pruebas diagnósticas', 'Igual.'], [10, 'SP S3 · brotes y vigilancia', 'Igual.'], [14, 'SP S4 · ASIS, definiciones de caso y notificación', 'Igual.'],
        [15, 'Post-tests de SP S1 a S4', 'Hasta 12 preguntas a 72 s.'], [13, 'SP S5 · determinantes, participación y sectorización', 'Texto primero.']]),
      x('encaps-x2', '09:45', '11:00', 'ENCAPS · SALUD PÚBLICA S6 a S8 + CUIDADO INTEGRAL S1', 'post-tests entregados y la hoja escrita', [
        [8, 'SP S6 · plan de salud local e inocuidad', 'Texto primero.'], [12, 'SP S7 · vectores, residuos y salud ocupacional', 'Texto primero.'], [12, 'SP S8 · promoción, bioseguridad y desastres', 'Texto primero.'],
        [15, 'Post-tests de SP S5 a S8', 'Hasta 12 preguntas a 72 s.'], [16, 'CI S1 · niveles de prevención y Modelo de Cuidado Integral', 'Texto primero.'], [12, 'HOJA EN BLANCO · SP S1 a S8', 'Todo lo que recuerdes, sin mirar.']]),
      x('encaps-x3', '11:00', '12:00', 'ENCAPS · 30Q de Salud Pública + corrección', 'las 30 respondidas', [[36, '30 PREGUNTAS de Salud Pública', 'Modo examen, 72 s cada una, con tu seguridad.'], [24, 'CORRECCIÓN', 'Primero los fallos «seguros».']]),
      x('encaps-x4', '13:00', '14:15', 'ENCAPS · BANCO IV-1 (método científico) + Directiva 046', 'el banco corregido y la norma leída', [
        [25, 'BANCO IV-1 · 21 preguntas', 'A ciegas.'], [20, 'SOLUCIONARIO', 'Y la regla de tus fallos.'], [10, 'Lo que faltó corregir de la mañana', 'De las 30Q.'], [7, 'NORMA DEL DÍA · Directiva 046', 'Qué se notifica, a quién y en qué plazo.'], [13, 'Theoesencial de CI, p. 71-78 y 83-88', 'ESAVI, cadena de frío, esquema e ITS.']]),
      x('encaps-x5', '15:45', '16:45', 'ENCAPS · segunda vuelta a tus fallos + cierre', 'los fallos repetidos y el registro cerrado', [[25, 'TODOS LOS FALLOS DE HOY', 'Otra vez en blanco.'], [20, 'HOJA EN BLANCO', 'De los tres temas en que peor saliste.'], [15, 'REGISTRO', 'Con el chat ENCAPS; deja abierta la página del lunes.']], 'A las 16:45 se acaba el estudio.')] };
  if (iso === '2027-01-10') return { ...comun, quitar: [...FUERA, 'encaps-dom', 'encaps-pm'], titulo: 'BASE · domingo · ENCAPS 05:15 · mañana 14/19 · 14:45', bloques: [HOJA8,
    x('encaps-x4', '14:45', '16:45', 'ENCAPS · PPT SP 2/11 y GES 2/6 + Theoesencial INV + fallos de la semana', 'lo pendiente leído y los fallos repetidos', [[10, 'PPT de SP 2/11', 'Títulos y diapositivas de concepto.'], [21, 'Theoesencial de Investigación, p. 28-48', '1′ por página.'], [10, 'PPT de GES 2/6', 'Igual.'], [10, 'PAUSA', 'De pie, agua, sin pantalla.'], [10, 'CIFRAS Y PLAZOS de SP', '22 filas a 15 s.'], [44, 'SEGUNDA PASADA de los fallos de la semana', 'En blanco.'], [15, 'LA SEMANA QUE EMPIEZA', 'Material y páginas, listos. Mañana empieza el Anki.']])] };
  if (iso === '2027-01-17') return { ...comun, quitar: [...FUERA, 'encaps-dom', 'encaps-dom2', 'encaps-dom3'], titulo: 'BASE · domingo · CI 5/8 + los 2 temas peores del simulacro de cierre', bloques: [HOJA8,
    x('encaps-x1', '07:15', '08:15', 'ENCAPS · CI 5/8 (clase en diferido)', 'el post-test entregado', [[45, 'CI 5/8 · grabación a 2×', 'Solo los tramos útiles.'], [15, 'POST-TEST de CI 5/8', 'Hasta 12 preguntas a 72 s.']]),
    x('encaps-x2', '08:30', '12:00', 'ENCAPS · los temas peores del simulacro de cierre', 'los dos temas releídos y medidos otra vez', [[50, 'TEMA PEOR 1 · la norma', 'Definiciones, plazos y cifras.'], [36, '30 PREGUNTAS del tema 1', 'A 72 s.'], [20, 'CORRECCIÓN', 'Con su regla.'], [14, 'PAUSA', 'De pie, agua, sin pantalla.'], [45, 'TEMA PEOR 2 · la norma', 'Igual.'], [30, '25 PREGUNTAS del tema 2', 'A 72 s.'], [15, 'CORRECCIÓN', 'Con su regla.']]), CIERRE] };
  const mixtas = x('encaps-x3', '10:45', '12:00', 'ENCAPS · 40Q mezcladas de las 5 áreas + corrección', 'las 40 respondidas y corregidas', [[48, '40 PREGUNTAS mezcladas', 'Modo examen, a 72 s.'], [27, 'CORRECCIÓN', 'Primero los fallos «seguros».']]);
  if (DOM_LIGERO.has(iso)) return { ...comun, portada: 'domingo ligero: ENCAPS 05:15 y 07:15-12:00 · tarde libre', quitar: FUERA, titulo: `${faseDe(iso)} · domingo LIGERO · solo la mañana`, bloques: [HOJA8, mixtas] };
  if (DOM_SIM.has(iso)) return { ...comun, portada: 'domingo: ENCAPS 05:15, 07:15-12:00 y SIMULACRO 14:45', quitar: FUERA, titulo: `${faseDe(iso)} · domingo · SIMULACRO 14:45-16:45`, bloques: [HOJA8, mixtas,
    x('encaps-x4', '14:45', '16:45', 'ENCAPS · SIMULACRO 100Q', 'las 100 respondidas, sin pausa', [[120, 'SIMULACRO · 100 preguntas', 'Dos horas seguidas, sin material, con tu seguridad. Lo pone el chat ENCAPS. Se corrige mañana a las 04:45.']])] };
  return { ...comun, quitar: FUERA, titulo: `${faseDe(iso)} · domingo · ENCAPS 05:15 · 07:15-12:00 · 14:45`, bloques: [HOJA8, mixtas, CIERRE] };
}

const LIBRE: DiaSuelto = { portada: 'día libre: todo empieza el dom 3-ene, desde cero', titulo: 'Día libre · todo empieza el dom 3-ene, a las 04:30', notas: [], bloques: [],
  quitar: [...FUERA, 'encaps-am', 'encaps', 'encaps-pm', 'encaps-dom', 'encaps-sab', 'encaps-corr', 'encaps-semana', 'carrilb', 'eval', 'revision', 'theomed-vivo'] };
/** Vie 12 y sáb 13-mar: el último día de estudio (hasta las 12:00) y la víspera, sin estudio. */
const ULTIMOS: Record<string, DiaSuelto> = {
  '2027-03-12': { quitar: FUERA, notas: ['Hoy se estudia solo hasta las 12:00. Nada nuevo.'], titulo: 'PICO · último día de estudio · ENCAPS 04:45 y 07:15-12:00', portada: 'último día de estudio: ENCAPS 04:45 y 07:15-12:00 · tarde libre', bloques: [
    x('encaps-x5', '04:45', '05:45', 'ENCAPS · la hoja de errores, por última vez', 'la hoja entera, sin mirar', [[30, 'HOJA DE ERRORES', 'Tapas la regla y la dices.'], [30, 'CIFRAS Y PLAZOS de los 8 temas críticos', 'De memoria.']])] },
  '2027-03-13': { quitar: FUERA, notas: ['Sin estudio. Documento de identidad, constancia y lapiceros, listos; la ruta al local, comprobada.'], titulo: 'VÍSPERA DEL EXAMEN · sin estudio', portada: 'víspera del examen: documentos listos, descanso y a dormir temprano', bloques: [] },
};
const CACHE: Record<string, DiaSuelto> = {};
/** El día según el horario final (o el día libre de antes); undefined = fuera de su rango. `base` = la entrada a mano de bloquesSueltos, si la hay. */
export function diaFinalDe(iso: string, base?: DiaSuelto): DiaSuelto | undefined {
  if (iso >= LIBRE_DESDE && iso <= LIBRE_HASTA) return LIBRE;
  if (ULTIMOS[iso]) return ULTIMOS[iso];
  if (!enHorarioFinal(iso)) return undefined;
  const w = dow(iso);
  return (CACHE[iso] ??= w === 0 ? domingo(iso) : w === 6 ? sabado(iso, base) : habil(iso, base));
}

/** Frases de las guías ENCAPS generadas (7:15, 16:15, 18:00) que citan el reparto anterior → el de este horario. El chat ENCAPS las corrige en su generador cuando regenere. */
const TEXTOS: [RegExp, string][] = [
  [/Las tarjetas de las 11:40 del dom 3-ene, de memoria/g, 'Las reglas de tus fallos del dom 3-ene, de memoria'],
  [/Las tarjetas de las 11:40 del (lun 4|mar 5|mié 6|jue 7|vie 8)-ene, de memoria/g, 'Las reglas de tus fallos del $1-ene, de memoria'],
  [/dom 10-ene \(04:15\)|dom 10-ene 04:15/g, 'dom 10-ene 14:45'],
  [/[Mm]ientras no hagas la eval anclada del mié 30-dic/g, 'mientras no repitas tus fallos del mini-sim 1/3 (dom 3-ene, 15:45)'],
  [/mientras no hagas el banco del dom 3-ene/g, 'mientras no hagas los bancos III-5 y V-2 (mié 6-ene 04:45 y jue 7-ene 13:30)'],
  [/[Mm]ientras no hagas el banco del mié 30-dic/g, 'mientras no hagas el banco II-4 (mar 5-ene, 13:30)'],
  [/del mié 30-dic al vie 8-ene/g, 'del dom 3 al vie 8-ene'],
  [/GES 3\/6 y GES 4\/6 → dom 17-ene/g, 'GES 3/6 y GES 4/6 → jue 14 y vie 15-ene, 13:30'],
  [/la GES 3\/6 y la 4\/6, dom 17-ene/g, 'la GES 3/6 y la 4/6, jue 14 y vie 15-ene, 13:30'],
  [/la ENCAPS de las 12:30 del dom 10-ene/g, 'la ENCAPS de las 14:45 del dom 10-ene'],
  [/para las flashcards del domingo a las 04:15/g, 'para el Anki del lunes a las 04:45'],
  [/DOMINGO DE PLAN: 04:15 PPT de la SP 2\/11, Theoesencial de INV y tarjetas · /g, 'DOMINGO: 14:45 PPT de la SP 2/11 y de la GES 2/6 y Theoesencial de INV · '],
  [/ · 12:30 flashcards, cifras y el PPT de la GES 2\/6/g, ''],
  [/el ENCAPS del dom (10|17)-ene va lleno y a hora fija/g, 'el ENCAPS del dom $1-ene va a hora fija'],
];
export function textosFinales(iso: string, gs: GuiaBloque[]): GuiaBloque[] {
  if (!enHorarioFinal(iso)) return gs;
  const tx = (t: string): string => TEXTOS.reduce((a, [de, a2]) => a.replace(de, a2), t);
  return gs.map((g) => ({ ...g, titulo: tx(g.titulo), pasos: g.pasos.map((p) => ({ ...p, que: tx(p.que), como: tx(p.como) })), ...(g.aviso ? { aviso: tx(g.aviso) } : {}), ...(g.planB ? { planB: tx(g.planB) } : {}) }));
}
