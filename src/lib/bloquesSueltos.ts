/**
 * bloquesSueltos.ts — v7.06 (mar 22-dic-2026, orden de Joseph: «mañana va a ser como el primer día… en este mes trata de repartir… del 1 ya todo tiene que
 * estar igual»). Días CONCRETOS (23-dic al 9-ene —v7.11— y las 6 sesiones ENAM de ene-feb) cuyo ENCAPS no sale del plan generado: bloques con su hora y sus pasos exactos (reparto cerrado
 * con el chat ENCAPS). plantillasV6.plantillaDelDia los aplica al final: quita los ids de `quitar`, añade `bloques` y, si vienen, cambia título y notas.
 * Los enlaces (campus, GoodNotes, página del día) NO van aquí —repo público—: van en el Calendar. Módulo HOJA: solo importa el tipo de la guía.
 */
import type { GuiaBloque } from './guia';

export interface BloqueSuelto { id: string; ini: string; fin: string; nombre: string; hecho: string; aviso?: string; pasos: [min: number, que: string, como: string][] }
export interface DiaSuelto { /** línea de la portada ese día (sustituye a la compuesta con ENCAPS + MIR) */ portada?: string; quitar?: string[]; /** id del bloque → nombre de ese día */ renombrar?: Record<string, string>; titulo?: string; /** sustituyen a las notas de la plantilla (las de corrida_s1.notas siguen delante) */ notas?: string[]; bloques: BloqueSuelto[]; /** v7.07: otro bloque de un frente que NO es ENCAPS (su guía, en GUIAS_FIJAS con su id) */ otros?: { id: string; ini: string; fin: string; nombre: string; plan: 'synapse' | 'usmle' | 'vibecoding' }[]; /** v7.09: bloque que ese día va a otra hora (su guía se mueve con él) */ mover?: Record<string, { ini: string; fin: string }> }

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
  // v7.11 (dom 27-dic-2026, orden de Joseph: «Todo inicia el 28… Y considera el 31, el 1 y el 2 libres. Días libres… Para todos. Todo desde cero»):
  //   23 a 27-dic y 31-dic a 2-ene, días libres. Lo que se corre se absorbe entre el lun 28-dic y el dom 10-ene; desde el lun 11-ene no cambia nada. Las mañanas ENCAPS heredan la del día
  //   anterior (la del jue 31 va el lun 4-ene). El mini-sim 1/3 y el pre-test 2/2 abren el lun 28 (04:15), antes de toda clase, y por eso el vibecoding empieza el mar 29.
  '2026-12-23': {
    portada: 'día libre: todo empieza el lun 28-dic, desde cero',
    quitar: ['vibe', 'anki', 'encaps-am', 'encaps', 'syn', 'biz', 'rd', 'aurum', 'mir', 'encaps-pm', 'liv'],
    titulo: 'Día libre · todo empieza el lun 28-dic', notas: [], bloques: [],
  },
  '2026-12-24': {
    portada: 'día libre: todo empieza el lun 28-dic, desde cero',
    quitar: ['vibe', 'anki', 'encaps-am', 'encaps', 'syn', 'biz', 'rd', 'aurum', 'mir', 'encaps-pm', 'liv', 'usmle-mant'],
    titulo: 'Día libre · todo empieza el lun 28-dic', notas: [], bloques: [],
  },
  '2026-12-25': { portada: 'día libre: todo empieza el lun 28-dic, desde cero', titulo: 'Feriado · día libre · todo empieza el lun 28-dic', notas: [], bloques: [] },
  '2026-12-26': {
    portada: 'día libre: todo empieza el lun 28-dic, desde cero',
    quitar: ['encaps-sab', 'revision', 'biz', 'liv', 'syn', 'vibe', 'mir', 'aurum', 'syn-cola', 'anki-sab', 'pc', 'feynman'],
    titulo: 'Sábado · día libre · todo empieza el lun 28-dic', notas: [], bloques: [],
  },
  '2026-12-27': {
    portada: 'día libre: todo empieza mañana, lun 28-dic, a las 04:15',
    quitar: ['encaps-dom', 'encaps-am', 'encaps-pm', 'encaps', 'vibe', 'mir', 'biz', 'syn', 'syn-cola', 'aurum', 'liv', 'pc', 'feynman', 'anki-dom'],
    titulo: 'Domingo · día libre · todo empieza mañana, lun 28-dic', notas: [], bloques: [],
  },
  // v7.13 (lun 28-dic-2026, 10:42, orden de Joseph: «Estructúralo para iniciar a las 12:30 hoy… corre dentro de semana, junta temas… que en esta semana ya se acople»): hoy van ENCAPS
  //   (mini-sim, SP S1-S3, post-tests, banco, pre-test y vacunas), MIR D1 y USMLE. SYNAPSE, Derma y AURUM empiezan el mar 29. El banqueo de SP, el re-test y el Theoesencial de CI van el
  //   mié 30; LIVIANO empieza el dom 3. Desde el lun 11-ene no cambia ninguna fecha. (Sustituye a la v7.12: arranque a las 08:00.)
  '2026-12-28': { portada: 'hoy empieza todo, a las 12:30: ENCAPS (mini-sim 1/3), 16:15 y 18:00 · MIR D1 15:15 · USMLE 17:15', titulo: 'HOY EMPIEZA TODO · ENCAPS 12:30 (mini-sim 1/3) + 16:15 + 18:00 · MIR 15:15 · USMLE 17:15', notas: ['El banqueo de SP, el re-test y el Theoesencial de Cuidado Integral van el mié 30-dic; LIVIANO empieza el dom 3-ene.'],
    quitar: ['vibe', 'liv', 'biz', 'anki', 'encaps-pm', 'encaps-am', 'syn', 'rd', 'aurum'], renombrar: { mir: 'MIR · D1: empieza aquí (1 h)' }, otros: [{ id: 'usmle-mant', ini: '17:15', fin: '18:00', nombre: 'USMLE · MANTENIMIENTO 1/12 + 2/12 (1Q a fondo + 1Q de validación)', plan: 'usmle' }], bloques: [
      { id: 'encaps-x1', ini: '12:30', fin: '13:15', nombre: 'ENCAPS · EMPIEZA AQUÍ · mini-sim 1/3', hecho: 'el test terminado (se guarda solo) y «listo» escrito en el chat ENCAPS', aviso: `Va antes de cualquier clase: las clases enseñan respuestas del mini-sim. ${PAG}`, pasos: [
        [2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'],
        [30, 'MINI-SIM 1/3 · 25 preguntas reales', 'A 72 s, sin pausa: en la 10 te quedan 18′; en la 20, 6′.'],
        [13, 'CORRECCIÓN', 'Primero los fallos que marcaste «segura»; después, las dudosas.']] },
      { id: 'encaps-x2', ini: '13:15', fin: '15:15', nombre: 'ENCAPS · teoría SP S1, S2 y S3 → post-tests → pausa → corrección', hecho: 'los tres vídeos vistos, con notas solo en forma de pregunta, y cada fallo de los post-tests con su regla', aviso: `${PAG} Pizarra tapada entera hasta que termine el mini-sim 3/3 del vie 8-ene.`, pasos: [
        [30, 'SP S1 · vídeo a 2×', 'Con el PPT abierto: pausa antes de cada diapositiva de concepto e intenta explicarla.'],
        [23, 'SP S2 · vídeo a 2×', 'Igual.'],
        [27, 'SP S3 · vídeo a 2×', 'Igual.'],
        [15, 'POST-TESTS de Theomed · SP S1, S2 y S3', 'Hasta 12 preguntas a 72 s.'],
        [10, 'PAUSA', 'De pie, agua, sin pantalla.'],
        [15, 'CORRECCIÓN', 'Envía los post-tests. Cada fallo, con su regla de una línea, dicha al chat ENCAPS; las tarjetas las hace él y tú las revisas mañana a las 11:40.']] },
      { id: 'encaps-x3', ini: '18:00', fin: '18:45', nombre: 'ENCAPS · pre-test 2/2 + eval de vacunas', hecho: 'los 2 tests terminados y «listo» en el chat ENCAPS', aviso: `${PAG} El re-test y el Theoesencial de Cuidado Integral van el mié 30-dic a las 05:00.`, pasos: [
        [24, 'PRE-TEST 2/2 · 20 preguntas reales', 'A ciegas, 72 s cada una, con tu seguridad.'],
        [6, 'CORRECCIÓN', 'Solo los fallos.'],
        [10, 'EVAL DE VACUNAS · 5 preguntas reales', 'Con tu seguridad. No cuenta en el % ciego.'],
        [5, 'CIERRE', 'El registro y las tarjetas los hace el chat ENCAPS.']] },
  ] },
  '2026-12-29': { quitar: ['biz', 'anki', 'liv'], renombrar: { 'encaps-am': 'ENCAPS · MAÑANA · teoría SP S4, S5, S6 y S7 → post-test → banqueo → corrección → tarjetas', vibe: 'IA · VIBECODING · empieza aquí: respaldo de n8n (1/5) + redeploy (2/5) (45′)', syn: "SYNAPSE · empieza aquí: auditoría + lecciones 1 a 3 de AI Fluency (30')", aurum: "AURUM · closer de ventas (60': empieza hoy, D1 + D2)", mir: 'MIR · D2: eval + Deep Work (1 h)' }, bloques: [
      { id: 'encaps-x1', ini: '05:00', fin: '05:45', nombre: 'ENCAPS · BANCO III-5 · 25 preguntas a ciegas (+ preset de Anki, 3′)', hecho: 'el banco terminado (se guarda solo) y el preset puesto', aviso: `${PAG} Tiene que estar hecho antes de la ET S1-S3 del dom 3-ene.`, pasos: [
        [3, 'PRESET «APEX USMLE» en Anki, una sola vez', '⚙ de APEX::USMLE (nunca el de APEX): New cards/day 20, Maximum reviews/day 9999 → Save to All Subdecks: «used by 9 decks».'],
        [30, 'BANCO III-5 · 25 preguntas', 'A 72 s, a ciegas, con tu seguridad.'],
        [12, 'CORRECCIÓN', 'Primero los fallos que marcaste «segura»; después, las dudosas.']] },
      { id: 'encaps-x2', ini: '13:00', fin: '13:30', nombre: 'ENCAPS · CI S1 en texto + control de 7 preguntas', hecho: 'el texto leído y el control terminado', aviso: PAG, pasos: [
        [18, 'LECTURA CI S1', 'Theoesencial de Cuidado Integral, por las páginas exactas de la página.'],
        [12, 'CONTROL 3a · 7 preguntas de CI S1', 'Sin mirar el texto, y su corrección.']] },
      { id: 'encaps-x3', ini: '17:15', fin: '18:00', nombre: 'ENCAPS · SP S8 en vídeo + Theoesencial de SP (1.ª parte)', hecho: 'el vídeo de la S8 visto y las 12 páginas leídas', aviso: `${PAG} Hoy esta hora es de ENCAPS; LIVIANO empieza el dom 3-ene.`, pasos: [
        [31, 'SP S8, vídeo a 2×', 'Con el PPT abierto; pausa antes de cada diapositiva de concepto e intenta explicarla. Con ella termina la teoría asíncrona de Salud Pública. Su post-test, mañana por la mañana, si sobra tiempo.'],
        [14, 'LECTURA · Theoesencial de SP, p. 9 a 20', 'Una pasada activa: marca solo lo que no sabías.']] },
  ] },
  '2026-12-30': { quitar: ['biz', 'encaps-pm', 'anki', 'liv'], renombrar: { 'encaps-am': 'ENCAPS · MAÑANA · GES S1, S2 y S5 a S7 + MCI + CI S6 (1.ª parte) → banqueo → corrección → tarjetas', vibe: 'IA · VIBECODING · S1 3/5: mazo, carpeta y ruteo (45′)', syn: "SYNAPSE · lecciones 4 a 7 de AI Fluency (30')", aurum: "AURUM · closer de ventas (60': D3 + D4)", mir: 'MIR · D3: eval + Deep Work (1 h)' }, bloques: [
      { id: 'encaps-x0', ini: '05:00', fin: '05:45', nombre: 'ANKI (USMLE + ENCAPS) → ENCAPS · re-test + Theoesencial de Cuidado Integral', hecho: '0 vencidas, el re-test terminado y las páginas leídas', aviso: `${PAG} El Theoesencial va justo antes de la CI S6 de esta mañana: es su mismo tema.`, pasos: [
        [5, 'ANKI · APEX::USMLE', 'Vencidas y, después, las nuevas del lun 28 y del mar 29. También USMLE::Vocabulario. Solo Good / Again.'],
        [13, 'ANKI · ENCAPS::Cifras + APEX::ENCAPS', 'Vencidas primero; después, las nuevas. Las que no quepan esperan al lun 4-ene.'],
        [10, 'RE-TEST de la primera eval · 5 preguntas', 'Cerrado: la solución sale al final.'],
        [17, 'THEOESENCIAL de Cuidado Integral', 'ESAVI, cadena de frío y esquema; ITS, PrEP y PPE. Las páginas exactas, en la página del día.']] },
      { id: 'encaps-x3', ini: '17:15', fin: '18:00', nombre: 'ENCAPS · banqueo 30Q de SP + corrección', hecho: 'las 30 respondidas con su seguridad y los fallos «segura» con su regla', aviso: `${PAG} Es el banqueo del lun 28. Hoy esta hora es de ENCAPS; LIVIANO empieza el dom 3-ene. Cuarentena: nada del 2026-II antes del vie 22-ene, ni del 2026-I antes del jue 11-mar.`, pasos: [
        [36, '30 PREGUNTAS de Salud Pública en modo examen', '72 s cada una, sin mirar nada y con tu seguridad en cada una.'],
        [9, 'CORRECCIÓN', 'Primero los fallos que marcaste «segura». Los demás, el dom 3-ene en el arranque en frío de las 07:15.']] },
      { id: 'encaps-x1', ini: '13:00', fin: '13:30', nombre: 'ENCAPS · CI S2 en texto + control de 5 preguntas', hecho: 'el texto leído y las 5 respondidas', aviso: PAG, pasos: [
        [23, 'LECTURA CI S2 · tamizajes de cáncer y cáncer infantil', 'Una pasada activa, con enlace por página.'],
        [7, 'CONTROL 3b · 5 preguntas de CI S2', 'Sin mirar el texto. La corrección, si no cabe, a las 18:42.']] },
      { id: 'encaps-x2', ini: '18:00', fin: '18:45', nombre: 'ENCAPS · CI S3 + CI S4 en texto', hecho: 'los dos textos leídos', aviso: `${PAG} Mañana, jue 31-dic, vie 1 y sáb 2-ene son libres: se vuelve el dom 3-ene a las 04:15.`, pasos: [
        [22, 'LECTURA CI S3 · adolescente, joven y salud mental', 'Una pasada activa, con enlace por página.'],
        [20, 'LECTURA CI S4 · adulto, adulto mayor, diabetes e hipertensión', 'Una pasada activa, con enlace por página.'],
        [3, 'CIERRE', 'Lo que no te salga, al chat ENCAPS: la tarjeta la hace él.']] },
  ] },
  '2026-12-31': {
    portada: 'día libre · se vuelve el dom 3-ene, a las 04:15',
    quitar: ['vibe', 'anki', 'encaps-am', 'encaps', 'syn', 'biz', 'rd', 'aurum', 'mir', 'encaps-pm', 'liv', 'usmle-mant'],
    titulo: 'Día libre · se vuelve el dom 3-ene', notas: [], bloques: [],
  },
  '2027-01-01': { portada: 'día libre · se vuelve el dom 3-ene, a las 04:15', titulo: 'Feriado · día libre · se vuelve el dom 3-ene', notas: [], bloques: [] },
  '2027-01-02': {
    portada: 'día libre · se vuelve mañana, dom 3-ene, a las 04:15',
    quitar: ['encaps-sab', 'revision', 'biz', 'liv', 'syn', 'vibe', 'mir', 'aurum', 'syn-cola', 'anki-sab', 'pc', 'feynman', 'usmle-mant'],
    titulo: 'Sábado · día libre · se vuelve mañana, dom 3-ene', notas: [], bloques: [],
  },
  '2027-01-03': { portada: 'hoy se vuelve: ENCAPS 04:15 (mini-sim 2/3), 07:15 y 12:30 · empieza LIVIANO 13:30 · vibecoding 14:45 · MIR D4 16:15', titulo: 'Domingo · ENCAPS 04:15 (mini-sim 2/3) + mañana + 12:30 · vibecoding 14:45 y SHIP S1 · MIR 16:15',
    notas: ['A las 13:30 empieza LIVIANO (D1 y D2); si el domingo no da, es lo primero que se cae. A las 14:15 tienes tu revisión de Pulso y la homologación. El SHIP de S1 va de 15:30 a 16:15, justo después del vibecoding: son 45′ y lo que no cierre se escribe como «no shipped». Después de las 17:00 no hay estudio (baile).'],
    quitar: ['encaps-dom', 'encaps-pm', 'feynman', 'anki-dom', 'pc'], otros: [{ id: 'pc', ini: '15:30', fin: '16:15', nombre: 'IA · SHIP S1 · cierre de la semana (45′)', plan: 'vibecoding' }], renombrar: { 'encaps-am': 'ENCAPS · MAÑANA · banco V-2 + V-6 + ET S1, S2 y S3 → post-test → banqueo → corrección → tarjetas', vibe: 'IA · VIBECODING · S1 4/5 verificar en vivo + 5/5 commit [S1] (45′)', mir: 'MIR · D4 (45′)', liv: 'LIVIANO · Academia (empieza hoy: D1 + D2)' }, bloques: [
      { id: 'encaps-x1', ini: '04:15', fin: '05:45', nombre: 'ENCAPS · MINI-SIM 2/3 + CI S7 en texto', hecho: 'el mini-sim terminado y corregido, y la CI S7 leída', aviso: `${PAG} El mini-sim va primero: la eval de mañana sale de sus fallos.`, pasos: [
        [2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'],
        [30, 'MINI-SIM 2/3 · 25 preguntas reales', 'A 72 s, sin pausa: en la 10 te quedan 18′; en la 20, 6′.'],
        [20, 'CORRECCIÓN', 'Primero los fallos que marcaste «segura»; después, el resto de fallos y las dudosas.'],
        [6, 'CIERRE', 'Tu nota de 25 y los errores, al chat ENCAPS: el registro y las tarjetas los hace él.'],
        [27, 'LECTURA CI S7 · anemia, embarazo y emergencias obstétricas', 'Las tablas de anemia, de la NTS 213: algunas cifras del PPT no coinciden con la norma.'],
        [5, 'MARGEN', 'Acabas a las 05:40 si vas a tiempo.']] },
      { id: 'encaps-x2', ini: '12:30', fin: '13:25', nombre: 'ENCAPS · BANCO II-8 paquete ENT y tamizaje (HEARTS) + cola larga II-7 + Theoesencial de SP', hecho: '20Q respondidas con su seguridad, los fallos con su regla y las 10 páginas leídas', aviso: PAG, pasos: [
        [2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'],
        [30, '20 PREGUNTAS a ciegas en un solo test (≈90 s cada una)', '15-16 de II-8 y 4-5 de II-7 (valoración del adulto mayor).'],
        [10, 'CORRECCIÓN', 'Cada fallo y cada dudosa, con su regla de una línea.'],
        [3, 'REGISTRO Y TARJETAS', 'Los hace el chat ENCAPS.'],
        [10, 'LECTURA · Theoesencial de SP, p. 3 a 8 y 21 a 24', 'Una pasada activa: con esto queda leído todo el que faltaba del lun 28.']] },
  ] },
  // v7.11: MIR D5 + D6 en su doble sesión; la 2.ª sesión de SYNAPSE, en el hueco de Business · v7.13: Derma d3 en el del Research (en suspenso); sin AURUM
  '2027-01-04': { quitar: ['aurum', 'biz', 'encaps-pm'], mover: { mir: { ini: '14:15', fin: '16:15' } }, renombrar: { 'encaps-am': 'ENCAPS · MAÑANA · teoría INV S1, S2 y S3 → post-test → banqueo → corrección → tarjetas', vibe: 'IA · VIBECODING · S2 1/5 + 2/5: telemetría de Anki (45′)', syn: "SYNAPSE · lecciones 8 a 11 de AI Fluency (30')", mir: 'MIR · dos sesiones: D5 (14:15) y D6 (15:15)', liv: 'LIVIANO · Academia (D3 + D4)' },
    otros: [{ id: 'syn-2', ini: '13:00', fin: '13:30', nombre: 'SYNAPSE · lecciones 12 y 13 de AI Fluency + «Course quiz»', plan: 'synapse' }], bloques: [
      { id: 'encaps-x1', ini: '18:00', fin: '18:45', nombre: 'ENCAPS · CI S5 en texto + PPT de CI 1/8 y 2/8 + tarjetas', hecho: 'la CI S5 leída, los dos PPT vistos y las tarjetas hechas', aviso: `${PAG} De las clases CI 1/8 y 2/8 va solo el PPT: la grabación queda fuera.`, pasos: [
        [18, 'LECTURA CI S5', 'Una pasada activa, con enlace por página.'],
        [20, 'PPT de CI 1/8 y CI 2/8', '10′ cada uno: solo las diapositivas de concepto y las de preguntas.'],
        [7, 'TARJETAS', 'Vencidas primero; después, nuevas hasta donde lleguen.']] },
  ] },
  '2027-01-05': { quitar: ['biz'], mover: { syn: { ini: '12:30', fin: '12:55' }, aurum: { ini: '14:15', fin: '15:15' } }, renombrar: { vibe: 'IA · VIBECODING · S2 3/5: automatizar la telemetría (45′)', syn: "SYNAPSE · Claude 101: lecciones 1 y 2 (25')", aurum: "AURUM · closer de ventas (60': D5 + D6)", mir: 'MIR · D7: eval + Deep Work (1 h)', liv: 'LIVIANO · Academia (D5 + D6)' },
    otros: [{ id: 'syn-2', ini: '13:00', fin: '13:30', nombre: 'SYNAPSE · Claude 101: lecciones 3 a 6', plan: 'synapse' }], bloques: [] },
  '2027-01-06': { ...enam(1, 'Obstetricia: hemorragias', 'Aborto, ectópico, placenta previa, desprendimiento y hemorragia posparto'), quitar: ['rd', 'biz'], otros: [{ id: 'syn-2', ini: '13:00', fin: '13:30', nombre: 'SYNAPSE · Claude Code 101 + Lex #452 + Python', plan: 'synapse' }], mover: { syn: { ini: '12:30', fin: '12:55' }, aurum: { ini: '14:15', fin: '15:15' } }, renombrar: { syn: "SYNAPSE · Claude 101: lecciones 7 a 9 + quiz (25')", vibe: 'IA · VIBECODING · S2 4/5 KPI en Home + 5/5 commit [S2] (45′)', aurum: "AURUM · closer de ventas (60': D7 + D8)", liv: 'LIVIANO · Academia (D7 + D8)' } },
  '2027-01-07': { mover: { aurum: { ini: '14:15', fin: '15:15' } }, renombrar: { vibe: 'IA · VIBECODING · S3 1/5 spec + 2/5 probar el sync (45′)', aurum: "AURUM · closer de ventas (60': D9 + D10)" }, bloques: [] },
  '2027-01-08': { mover: { aurum: { ini: '14:15', fin: '15:15' } }, renombrar: { aurum: "AURUM · closer de ventas (60': D11 + D12)" }, bloques: [] },
  '2027-01-10': { notas: ['A hora fija: 05:10-05:40 AURUM D13 · 16:15-17:00 MIR D11. Desde mañana, lun 11-ene, todo va en sus fechas de siempre.', 'La mañana ENCAPS 14/19 (07:15-12:00) y sus cifras, normas y flashcards (12:30-13:15) son obligatorias. Después de las 17:00 no hay estudio (baile).', 'El SHIP de S2 cierra el proyecto de la semana: lo que no cierre se escribe como «no shipped».'], renombrar: { mir: 'MIR · D11 (45′)', aurum: "AURUM · closer de ventas (30': D13)" }, bloques: [] },
  '2027-01-09': { renombrar: { 'usmle-mant': 'USMLE · MANTENIMIENTO 4/12 (TB) + 5/12 (VIH) (90′)' }, bloques: [] },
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
  '2026-12-28': {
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
      aviso: 'Hoy empieza el USMLE: la 1/12 y la 2/12 van juntas, en la hora de LIVIANO. La 3.ª pregunta de este subtema va en la 4/12, el sáb 9-ene. Mañana, mar 29-dic a las 18:00, la 3/12.',
    },
  },
  '2026-12-29': {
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
      recursos: [{ t: 'Everything is Sales (Grant Cardone)', url: YT('PtPo5V-aBKI', 0) }, { t: 'Advice for Sales People (Grant Cardone)', url: YT('H7eevPm8WJo', 94) }, { t: '3 Rules to Master Sales (Grant Cardone)', url: YT('NY9_i7TzXLQ', 0) }, { t: 'I Trained Sales 2 Hours a Day (Grant Cardone)', url: YT('urZVPdf3brs', 188) }],
      hecho: 'los dos drills escritos y los dos ✓ en Empresa › AURUM', planB: 'Con menos tiempo: los dos drills nunca se saltan; los vídeos sí.',
      aviso: 'AURUM empieza hoy, con dos lecciones en la hora. La lectura L de las dos es opcional, sin hora. Mañana, mié 30-dic, la D3 y la D4.',
    },
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S1 · F0 — auditoría y lecciones 1, 2 y 3 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 3, que: 'AUDITORÍA F0', como: 'Academy → Sign in → «Your journey». No apuntes nada: los 4 cursos de F0 cuentan como pendientes. Si sale «Import your Skilljar progress», NO lo pulses. A las 12:33 sigue, aunque no hayas terminado.', enlace: { t: 'Academy', url: 'https://academy.claude.com' } },
        { min: 5, que: 'Lección 1 · «Introduction to AI Fluency» (vídeo 4:22)', como: '1,0× con subtítulos en inglés. Anota los 4 adjetivos que definen trabajar bien con la IA.', enlace: { t: 'L1 ↗', url: `${AIF}/introduction-to-ai-fluency` } },
        { min: 8, que: 'Lección 2 · «Why do we need AI Fluency?» (vídeo 6:22)', como: 'Anota las 3 formas de trabajar con la IA (Automation · Augmentation · Agency), con un ejemplo tuyo de cada una.', enlace: { t: 'L2 ↗', url: `${AIF}/why-do-we-need-ai-fluency` } },
        { min: 7, que: 'Lección 3 · «The 4D Framework» (vídeo 5:20) · la que más vas a reutilizar', como: 'Anota una línea por cada D: Delegation · Description · Discernment · Diligence. Los ejercicios de la web no van hoy.', enlace: { t: 'L3 ↗', url: `${AIF}/the-4d-framework` } },
        { min: 7, que: 'CIERRE · recordar sin mirar', como: 'Las 5 preguntas de la página del chat SYNAPSE (enlace en el Calendar): en voz alta o con una línea; después compara y copia tus notas al chat.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '3 lecciones · 16:04 de vídeo' }],
      hecho: '3 lecciones vistas, 5 preguntas respondidas sin mirar y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 20′: salta la auditoría y la lección 1. Con 10′: solo la lección 3. Sin PC, los mismos vídeos están en YouTube (página del chat).',
      aviso: 'El curso empieza hoy, desde cero. A las 13:00 va ENCAPS (CI S1). Mañana, mié 30-dic, las lecciones 4 a 7. El audio y la lectura son opcionales hasta el mié 6-ene.',
    },
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S1 · APEX end-to-end — respaldo del n8n vivo (1/5) + redeploy (2/5)', totalMin: 45,
      pasos: [
        { min: 4, que: 'PREDICE · 4 preguntas en la página del día', como: 'Antes de leer lo demás: lo de abajo trae respuestas. La página, en el enlace del Calendar, abierta en el PC.' },
        { min: 12, que: 'RESPALDO del n8n vivo · 3 ficheros en backups\\: el JSON del workflow y el código de los 2 nodos ★ (live_*.js)', como: 'Desde el historial de versiones: anota fecha y hora de la que corre hoy. El JSON lleva la clave de Supabase: nunca a un repo. Sin respaldo no se pega ni se publica.', enlace: { t: 'nodo Code', url: 'https://docs.n8n.io/build/code-in-n8n/using-the-code-node' } },
        { min: 1, que: 'SEMÁFORO · un comando de la página: verde o rojo', como: 'Solo mira, no cambia nada. Rojo: dice qué falta. A las 04:34 sin verde, hoy no se pega.' },
        { min: 5, que: 'Redeploy: node_parsear_tarjeta_v2_3.js → ★ Parsear Tarjeta · node_crear_nota_v2_3.js → ★ Crear Nota Obsidian', como: 'NO es n8n_parser_v2_3.js, y los otros nodos no se tocan. Ctrl+A, Ctrl+C → doble clic en el nodo, clic en el código, Ctrl+A, Ctrl+V. Ctrl+F «v2.5.1» debe salir en los dos.', enlace: { t: 'nodo Code', url: 'https://docs.n8n.io/build/code-in-n8n/using-the-code-node' } },
        { min: 1, que: 'PUBLISH → Publish, como tarde a las 04:40', como: 'Si vas tarde, no publiques: queda en borrador y se publica el mié 30-dic 04:15. Guardar no basta en n8n 2.x: el botón tiene que acabar en «Published».', enlace: { t: 'Publish', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' } },
        { min: 8, que: 'APEX [TEST S1] (Ctrl+Shift+A, una vez) → n8n › Executions → la 1.ª', como: 'Que salga en verde no basta: compara la salida de los 3 nodos con la tabla de la página y anota ejecución, ankiNoteId y filepath.' },
        { min: 5, que: 'SUSPENDER la [TEST S1] en Anki, o volver a la versión anterior si salió mal', como: 'Browse: "TEST S1" -is:suspended → Ctrl+J: así no sale en tus repasos. Si salió mal, primero la versión que anotaste; después apunta el nodo y el mensaje.' },
        { min: 4, que: 'COMPROBAR tus predicciones', como: 'En la página. Si falta tiempo, esto es lo que se salta.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal (S1: sin commit ni stash)', como: 'Dónde quedaste: paso, nodo y ejecución. En el SHIP del dom 3-ene va el test del parser (\`node D:\\agente_estudio\\scripts\\test_parser_multilinea.js\`). 05:00 = ENCAPS, banco III-5.' },
      ],
      recursos: [{ t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' }], hecho: 'el respaldo en backups\\ (JSON + 2 live_*.js) y el redeploy publicado y probado, o pendiente, con su nota',
      planB: 'Si el tiempo no da, el respaldo va primero y el redeploy pasa al mié 30-dic, a las 04:15.',
      aviso: 'Base cero · fase 1/3 (guiado: predice → corre → investiga). Hoy empieza S1, con dos pasos en la sesión. Si algo difiere, manda la página del día. El PC, encendido con Anki y n8n.',
    },
  },
  '2026-12-30': {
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
        { min: 21, que: 'D4 · DRILL · guion del PITCH v1 de 60 s (sin grabar)', como: 'Lo grabas el mar 5-ene, en la D5. Quién eres como operador real, a quién sirves y qué resultado entregas. Tono de servicio, cero hype.' },
        { min: 2, que: 'D4 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM (pulsa ► para pasar a la D4).' },
      ],
      recursos: [{ t: 'Sell or Be Sold (Grant Cardone)', url: YT('-8W_BQai2aw', 63) }, { t: "Believe In What You're Selling (Grant Cardone)", url: YT('YqT2Kb3jUIQ', 48) }, { t: 'Sell Anything To Anyone (Alex Hormozi)', url: YT('JfbtySq6_B4', 77) }, { t: 'Giving Away Free Stuff (Alex Hormozi)', url: YT('7NMH1oAkgLY', 88) }, { t: 'Opcional, viaje de las 18:55 · To Sell Is Human en audio, 0:00-17:40', url: YT('J6EjBwrdHgE', 0) }],
      hecho: 'la declaración de convicción y el guion del PITCH v1 escritos, con sus dos ✓', planB: 'Si solo da tiempo a una, haz la D4: la D5 del mar 5-ene graba su guion.',
      aviso: 'Dos lecciones en la hora. La lectura L de las dos es opcional, sin hora. La D5 y la D6, el mar 5-ene.',
    },
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S2 · F0 — lecciones 4 a 7 de AI Fluency', totalMin: 30,
      pasos: [
        { min: 1, que: 'RECUERDO · las 4D de ayer', como: 'En voz alta, sin mirar.' },
        { min: 7, que: 'Lección 4 · «Generative AI fundamentals» (vídeo 6:21)', como: 'Pon el vídeo en cuanto te sientes. Anota las 2 etapas del entrenamiento y qué es la ventana de contexto.', enlace: { t: 'L4 ↗', url: `${AIF}/generative-ai-fundamentals` } },
        { min: 8, que: 'Lección 5 · «Capabilities & limitations» (vídeo 7:20)', como: 'Anota 3 límites, con una o dos palabras cada uno; el error que provocan va en el cierre.', enlace: { t: 'L5 ↗', url: `${AIF}/capabilities-limitations` } },
        { min: 7, que: 'Lección 6 · «A closer look at Delegation» (vídeo 5:49) · la clave de hoy', como: 'Anota las 3 partes (Problem Awareness · Platform Awareness · Task Delegation) con una tarea tuya de esta semana.', enlace: { t: 'L6 ↗', url: `${AIF}/a-closer-look-at-delegation` } },
        { min: 3, que: 'Lección 7 · «Project planning and Delegation» (sin vídeo)', como: 'Elige un proyecto real de 1 h y escribe 3 tareas; al menos una, «juntos» o «IA»: es la que usas en la próxima sesión, el lun 4-ene. La conversación con Claude que pide la web no va hoy.', enlace: { t: 'L7 ↗', url: `${AIF}/project-planning-and-delegation` } },
        { min: 4, que: 'CIERRE · recordar sin mirar', como: 'Las preguntas de la página del chat SYNAPSE (enlace en el Calendar); copia tus notas al chat y pulsa el ✓.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '4 lecciones · 19:30 de vídeo' }],
      hecho: '4 lecciones hechas, el proyecto elegido y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 25′: sin el recuerdo y sin la lección 7, y 3′ de cierre (elige el proyecto antes del lun 4-ene). Con 10′: solo la lección 6. Si no hiciste la de ayer, haz hoy esa y avisa al chat SYNAPSE.',
      aviso: 'Cuatro lecciones en los 30′. El audio y la lectura son opcionales hasta el mié 6-ene. La próxima sesión, el lun 4-ene: las lecciones 8 a 11 y, a las 13:00, la 12, la 13 y el quiz.',
    },
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S1 · APEX end-to-end — construir (3/5): mazo, carpeta y ruteo por subtema', totalMin: 45,
      pasos: [
        { min: 5, que: 'OBJETIVO del día + la P3 de ayer', como: '`node D:\\joseph-md-app\\DATA\\_scripts\\journal_hoy.js --abrir` y una línea con el objetivo. Abre la página de ayer y mira qué marcaste en la P3: hoy se comprueba.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
        { min: 10, que: 'ANKI · ¿la [TEST S1] de ayer cayó en APEX::USMLE::Cardiology?', como: 'En el submazo, no en el mazo raíz: Browse › deck:APEX::USMLE* › ordena por «Created» (amarilla = suspendida).' },
        { min: 10, que: 'OBSIDIAN · ¿la nota cayó en 01_USMLE\\UWorld\\Cardiology\\APEX_creados?', como: 'Búscala por «TEST S1»: va en su título, no en el nombre del fichero. Compara su carpeta con el filepath de la ejecución.', enlace: { t: '◆ Obsidian · 01_USMLE', url: 'obsidian://open?vault=Vault_Medicina%20MIR_Joseph&file=01_USMLE' } },
        { min: 15, que: 'Si cayó bien: LEE las líneas 321, 364 y 417-419 de node_parsear_tarjeta_v2_3.js · si cayó mal: CORRIGE el MAPPING de su línea 5', como: 'Claude Code en D:\\agente_estudio: «¿qué entrada del MAPPING y qué líneas deciden mazo y carpeta para Cardiology + UWorld?» Si cayó mal, el fallo está en ese fichero, no en _mapping_slim.json: test hasta «0 failed», pegar (04:34 como tarde), publicar (04:40 como tarde), otra prueba y suspenderla. Si no llegas, queda para el dom 3-ene, a las 14:45.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal (S1: sin commit ni stash)', como: 'Dónde quedaste: paso, nodo y ejecución. Qué construí · qué aprendí · % del código que entiendo · bloqueo. 05:00 = Anki sin excepción.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
      ],
      recursos: [{ t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' }, { t: 'n8n · publicar', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' }], hecho: 'mazo y carpeta comprobados, nota de estado y entrada del journal',
      planB: 'Sin PC: 3 líneas en el journal del móvil. El mazo y la carpeta los comprueba el comando de evidencia del dom 3-ene; leer las líneas del código pasa a su SHIP.',
      aviso: '¿Ayer, mar 29-dic, no se publicó? Hoy va eso primero, con su página: pegar a las 04:34 y publicar a las 04:40, como tarde. Si hoy tampoco, va el dom 3-ene 14:45, y el 4/5 y el 5/5 pasan al SHIP de ese día. Ese día, del 3/5 solo se miran el mazo y la carpeta. Base cero · fase 1/3 (guiado: predice → corre → investiga).',
    },
  },
  '2027-01-03': {
    liviano: {
      franja: '17:15–18:00', plan: 'liviano', titulo: 'LIVIANO D1 + D2 · FISIOLOGÍA — La obesidad como enfermedad · Set point', totalMin: 45,
      pasos: [
        { min: 13, que: 'D1 · LECTURA · Schwartz 2017 › Abstract + Essential Points + Essential Points › Definition + Essential Points › Rationale… = 1231 palabras', como: 'A 100 palabras/min (inglés de arranque): una pasada activa subrayando causa → efecto, sin traducir palabra por palabra. Busca por qué la obesidad NO es acumulación pasiva de calorías, sino un fallo del sistema que regula el peso.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 6, que: 'D1 · TARJETAS de mecanismo (3)', como: 'De APEX::LIVIANO::fisiologia (Empresa › LIVIANO › Academia › HOY). Tu anverso, sin cloze.' },
        { min: 2, que: 'D1 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas; corrige en rojo.' },
        { min: 16, que: 'D2 · LECTURA · Schwartz 2017 › Energy Homeostasis… › Background + Mechanisms… › Mechanisms for biological defense of elevated body-fat mass = 1547 palabras', como: 'A 100 palabras/min. Busca cómo el cerebro detecta y corrige las desviaciones del peso que «defiende».', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 6, que: 'D2 · TARJETAS de mecanismo (3)', como: 'En Academia, abre la D2 en la lista de próximas lecciones.' },
        { min: 2, que: 'D2 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas.' },
      ],
      recursos: [{ t: 'Schwartz 2017 (Endocrine Society, acceso libre)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' }],
      hecho: 'las dos lecturas y 6 tarjetas en APEX::LIVIANO::fisiologia, con sus dos ✓',
      planB: 'Si solo cabe una: la D1 entera; la D2, mañana, por delante de la D3. Fuente caída: las tarjetas y los dos recalls.',
      aviso: 'Hoy, domingo, a hora fija: 17:15–18:00. LIVIANO empieza hoy, con dos temas en los 45′. Mañana, lun 4-ene, la D3 y la D4; el mar 5, la D5 y la D6; el mié 6, la D7 y la D8; desde el jue 7-ene, una por día. Solo lectura y tarjetas: la práctica en voz alta, en los viajes. Si el domingo no da, es lo primero que se cae.',
    },
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S1 · APEX end-to-end — verificar en vivo (4/5) + commit [S1] (5/5)', totalMin: 45,
      pasos: [
        { min: 5, que: 'OBJETIVO + PREDICE, antes de leer lo de abajo', como: '`node D:\\joseph-md-app\\DATA\\_scripts\\journal_hoy.js --abrir`. Escribe cuántos de los 4 criterios de la cabecera saldrán hoy en verde y, si alguno no, cuál y por qué.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
        { min: 7, que: 'MIRA con tus ojos la tarjeta y la nota [TEST S1]', como: 'Anki › Browse › "TEST S1" › Preview: el REVERSO acaba en «murmur LOUDER.)» y el CCSN, en «squatting/handgrip.» (sale seguido, sin saltos: es normal). Captura (Win+Mayús+S) y pégala en el journal: la pide el criterio 4. Obsidian: «Source clinical case» (5 líneas) y «Expanded pathophysiology» (4).', enlace: { t: '◆ Obsidian · 01_USMLE', url: 'obsidian://open?vault=Vault_Medicina%20MIR_Joseph&file=01_USMLE' } },
        { min: 4, que: 'BAJA de n8n la versión publicada (el JSON, a backups\\)', como: 'El botón de arriba a la derecha tiene que decir «Published»; si dice «Publish», no lo pulses: apúntalo y sigue. Historial de versiones › fila «Published» › ⋮ › Download. Lleva la clave de Supabase: nunca a un repo.', enlace: { t: 'n8n · publicar', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' } },
        { min: 4, que: 'EVIDENCIA · un comando lo comprueba todo y escribe DATA/USMLE/_apex_e2e_prueba.json', como: 'evidencia_s1.js --escribir (el comando entero, en el Calendar). No escribas el JSON a mano: se para. Copia su última línea en «qué construí». ROJO: hoy solo se arregla bajar el JSON o abrir Anki, y se repite; lo demás se apunta y va en el SHIP, lo primero. Con ROJO no hay commit.' },
        { min: 5, que: 'Commit [S1], como tarde a las 04:45', como: 'Desde D:\\joseph-md-app: `git add DATA/USMLE/_apex_e2e_prueba.json` y `git commit -m "[S1] APEX end-to-end: redeploy de 2 nodos + evidencia" -- DATA/USMLE/_apex_e2e_prueba.json`. Sin `git add .` y sin push. Si dice «index.lock», espera 1 minuto y repite.' },
        { min: 3, que: 'VERIFY · node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 1', como: 'Lo esperado: 3 de 4; el 4.º, manual, se acepta en el SHIP de hoy. Compáralo con lo que predijiste.' },
        { min: 12, que: 'CIERRA lo que salga en rojo (el manual no cuenta)', como: 'Sin fichero, repite la evidencia. Sin commit, repite el commit. Test en rojo: corre `node D:\\agente_estudio\\scripts\\test_parser_multilinea.js` y apunta el caso que falla; hoy no se arregla. Sin rojos: las líneas del código que quedaran del mié 30-dic. Si no queda nada, acabas antes.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal', como: 'Con Ctrl+S. A las 04:55 paras: 05:00 = SHIP de S1.', enlace: { t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
      ],
      recursos: [{ t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' }, { t: 'n8n · publicar', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' }], hecho: 'la evidencia escrita, el commit [S1] hecho, el verify corrido y la entrada del journal',
      planB: 'Con 25′: baja el JSON, evidencia, commit, verify y cierre. Sin PC: 3 líneas en el journal del móvil y todo pasa al lun 4-ene 04:15, antes que la S2.',
      aviso: 'Sesión a hora fija (dom 3-ene 14:45-15:30). ¿El mié 30-dic no quedó publicado, o corregiste un fichero sin volver a publicarlo? Hoy va solo eso, con la página del mar 29-dic, y el 4/5 y el 5/5 pasan al SHIP de las 15:30. El PC, encendido con Anki y n8n.',
    },
    ship: {
      franja: '15:30–16:15', plan: 'vibecoding', titulo: 'SHIP S1 · APEX end-to-end · cierre de la semana', totalMin: 45,
      pasos: [
        { min: 5, que: 'ABRIR el journal 2026-W53 + leer los 4 criterios de aceptación', como: 'El verify de hace un momento ya dice cuáles faltan.', enlace: { t: '📓 journal', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
        { min: 15, que: 'CERRAR lo que el verify marcó en rojo + el criterio 4, a ojo', como: 'El 4 está visto si los 2 nodos publicados son idénticos a sus ficheros, el botón dice «Published» y la captura del REVERSO está en el journal. Lo que no se cierre en 15′, se escribe y no se arrastra.' },
        { min: 10, que: 'VERIFY definitivo · node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 1 --ok-manual 4', como: 'Con el 4 visto → SHIPPED 4/4; sin verlo, el mismo comando sin --ok-manual. Pega en la consola de la app la línea que imprime.' },
        { min: 5, que: '[TEST S1] → is_test (con tu OK) + la predicción «segura» que falló → 1 tarjeta', como: 'Claude Code, primero solo lectura: las filas de la tarjeta de prueba en apex_blocks y apex_reports; te enseña cuántas son. Con tu OK, is_test = true SOLO en esas filas; nada se borra.' },
        { min: 10, que: 'JOURNAL · «Cierre de semana»', como: 'Shipped sí o no · criterios x/4 · evidencia (commit o test) · lección de la semana, en 1 línea. Lo que no cerró no pasa a S2.', enlace: { t: '📓 journal', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' } },
      ],
      recursos: [{ t: '📓 journal 2026-W53', url: 'vscode://file/D:/synapse-journal/journal/2026-W53.md' }, { t: 'n8n · publicar', url: 'https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows' }],
      hecho: 'verify_vibecoding.js 1 con SHIPPED 4/4 (o el fallo escrito en el journal)', planB: 'Sin PC: el proyecto queda escrito como no shipped en el journal, con lo que falte. No se arrastra a S2.',
      aviso: 'A hora fija (dom 3-ene 15:30-16:15). A las 16:15, MIR D4.',
    },
  },
  '2027-01-04': {
    synapse: {
      franja: '12:30–13:00', plan: 'synapse', titulo: 'SYNAPSE S3 · F0 — Description, Discernment y una vuelta del bucle (lecciones 8 a 11)', totalMin: 30,
      pasos: [
        { min: 5, que: 'Lección 8 · «A closer look at Description» (vídeo 4:21)', como: 'Las 3 partes: Product · Process · Performance. Anota en una palabra cuál sueles olvidar.', enlace: { t: 'L8 ↗', url: `${AIF}/a-closer-look-at-description` } },
        { min: 12, que: 'Lección 9 · «Effective prompting techniques» (vídeo 11:54) · la clave de hoy', como: 'Ponlo a las 12:35 en punto y no lo pauses. Sigue las 6 técnicas con la tabla de la página del chat SYNAPSE (enlace en el Calendar).', enlace: { t: 'L9 ↗', url: `${AIF}/effective-prompting-techniques` } },
        { min: 6, que: 'Lección 10 · «A closer look at Discernment» (vídeo 5:23)', como: 'Las mismas 3 partes, ahora para juzgar lo que recibes.', enlace: { t: 'L10 ↗', url: `${AIF}/a-closer-look-at-discernment` } },
        { min: 5, que: 'Lección 11 · «The Description-Discernment loop» (sin vídeo)', como: 'UNA tarea del proyecto que elegiste el mié 30-dic y una vuelta corta con Claude: pide (2′, 100 palabras como mucho), juzga (1′) y corrige (2′). A las 12:58 paras.', enlace: { t: 'L11 ↗', url: `${AIF}/the-description-discernment-loop` } },
        { min: 2, que: 'CIERRE · recordar sin mirar', como: 'La pregunta de la página en voz alta; copia tus notas al chat SYNAPSE. El ✓, al terminar la sesión de las 13:00.' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: '4 lecciones · 21:38 de vídeo' }],
      hecho: '3 vídeos vistos y una vuelta del bucle con su corrección (✓ en SYNAPSE › ⚡ run, al terminar la sesión de las 13:00)',
      planB: 'Con 25′: sin la tarea de la 11. Con 20′: con la tarea, pero la 9 solo en sus «Key takeaways» (2′). Con 10′: las «Key takeaways» de la 8, la 9 y la 10, y el cierre. Lo que falte, al chat SYNAPSE.',
      aviso: '21:38 de vídeo, sin margen. Si aún no has hecho las lecciones 4 a 7, haz hoy esas y avisa al chat SYNAPSE. A las 13:00, las lecciones 12 y 13 y el quiz. Audio y lectura, opcionales.',
    },
    'syn-2': {
      franja: '13:00–13:30', plan: 'synapse', titulo: 'SYNAPSE S3 · F0 — Diligence, Conclusion y «Course quiz» oficial de AI Fluency (insignia)', totalMin: 30,
      pasos: [
        { min: 1, que: 'RECUERDO · las 6 técnicas de la lección 9', como: 'En voz alta, sin mirar. Antes, entra en la Academy con tu cuenta; si tardas, salta este paso.', enlace: { t: 'Academy', url: 'https://academy.claude.com' } },
        { min: 7, que: 'Lección 12 · «A closer look at Diligence» (vídeo 6:51)', como: 'Las 3 partes: Creation · Transparency · Deployment. A las 13:08 paras.', enlace: { t: 'L12 ↗', url: `${AIF}/a-closer-look-at-diligence` } },
        { min: 4, que: 'Tu declaración de uso de la IA', como: 'Cuatro líneas en la página del chat SYNAPSE (enlace en el Calendar), sobre la tarea que acabas de hacer con Claude.' },
        { min: 6, que: 'Lección 13 · «Conclusion» (vídeo 5:51)', como: 'Repasa las 4 D: di sus partes antes que el vídeo. A las 13:18 paras, aunque falte.', enlace: { t: 'L13 ↗', url: `${AIF}/conclusion` } },
        { min: 9, que: 'GATE de la fase 1 · «Course quiz» oficial · 10 preguntas (8′ + 1′ para apuntar tus aciertos)', como: 'Lo importante de hoy. Sin notas; apunta los temas en los que dudes. No lo partas: hasta «Submit» («Enviar») no se guarda nada.', enlace: { t: 'Quiz ↗', url: `${AIF}/certificate-of-completion` } },
        { min: 3, que: 'CIERRE · o margen del quiz', como: 'Mira tus dudas (2′); copia tus notas y pulsa el ✓ (1′).' },
      ],
      recursos: [{ t: 'AI Fluency: Framework & Foundations', url: AIF, cantidad: 'las 2 últimas lecciones · 12:42 de vídeo + quiz de 10 preguntas' }],
      hecho: 'las lecciones 12 y 13, el quiz enviado con tus aciertos apuntados y ✓ en SYNAPSE › ⚡ run (también si no apruebas)',
      planB: 'Con 25′: sin recuerdo ni declaración. Con 20′: tampoco el vídeo de la 13. Con 10′: solo el vídeo de la 12; la 13 y el quiz pasan a mañana a las 12:30.',
      aviso: 'GATE 1/6: se aprueba con 8 de 10. Con menos, se repite mañana a las 12:30 y Claude 101 se corre una sesión. A las 13:30, Derma. Audio y lectura, opcionales.',
    },
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S2 · Anki: sync + KPI «1.ª review del día» — definir (1/5) + construir (2/5)', totalMin: 45,
      pasos: [
        { min: 5, que: 'OBJETIVO del día', como: '`node D:\\joseph-md-app\\DATA\\_scripts\\journal_hoy.js --abrir` y una línea con el objetivo. Con Anki abierto.' },
        { min: 8, que: 'PREDICE, antes de correr nada', como: 'De APEX::USMLE: due, backlog, revisadas hoy y hora de la 1.ª review. De su ⚙ › Options: nombre del preset, nuevas/día y Desired retention.' },
        { min: 8, que: 'CORRE · node DATA/_scripts/anki_telemetria.js, y después con --json', como: 'Desde D:/joseph-md-app. En el JSON busca configDeck, desiredRetention y retencion30. Copia los números al journal.' },
        { min: 19, que: 'INVESTIGA cada número que no cuadre', como: 'Claude Code: «¿de qué línea de anki_telemetria.js sale <número> y qué consulta de AnkiConnect usa?». Después, en Anki (no en el script): ningún submazo de APEX::USMLE en «Default»; si alguno lo usa, pásalo a «APEX USMLE».' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal', como: 'Hoy no se cambia código: ni commit ni stash. A las 04:55 paras: 05:00 = Anki.' },
      ],
      recursos: [{ t: '📓 journal 2027-W01', url: 'vscode://file/D:/synapse-journal/journal/2027-W01.md' }], hecho: 'la predicción comparada con la salida, los submazos en «APEX USMLE» y la entrada del journal',
      planB: 'Sin PC: 3 líneas en el journal del móvil y los dos pasos van mañana, antes del 3/5.',
      aviso: 'Si algo de la S1 quedó pendiente, ciérralo primero: la S2 espera. Van juntos porque el mazo está casi vacío y hay pocos números que mirar. Mañana, mar 5-ene, el 3/5.',
    },
    liviano: {
      franja: '17:15–18:00', plan: 'liviano', titulo: 'LIVIANO D3 + D4 · FISIOLOGÍA — Leptina · Resistencia leptínica', totalMin: 45,
      pasos: [
        { min: 9, que: 'D3 · LECTURA · Schwartz 2017 › Neurobiology of energy homeostasis › Background + Leptin and energy homeostasis + Lessons learned from the weight-reduced state', como: 'A 100 palabras/min: una pasada activa subrayando causa → efecto.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 9, que: 'D3 · TARJETAS de mecanismo (3)', como: 'De APEX::LIVIANO::fisiologia (Empresa › LIVIANO › Academia › HOY). Tu anverso, sin cloze.' },
        { min: 3, que: 'D3 · FREE RECALL a papel', como: 'La cadena causal en 5 líneas; corrige en rojo.' },
        { min: 10, que: 'D4 · LECTURA · Schwartz 2017 › Leptin and energy homeostasis (2.ª pasada: «leptin resistance» y el umbral) + The two distinct components of obesity pathogenesis', como: 'Busca por qué hay mucha señal y poca respuesta.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 11, que: 'D4 · TARJETAS de mecanismo (3) + 1 propia', como: 'En Academia, abre la D4 en la lista de próximas lecciones.' },
        { min: 3, que: 'D4 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas.' },
      ],
      recursos: [{ t: 'Schwartz 2017 (Endocrine Society, acceso libre)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' }],
      hecho: 'las dos lecturas y las tarjetas, con sus dos ✓',
      planB: 'Si solo cabe una: la D3; la D4, mañana, por delante de la D5. Fuente caída: las tarjetas y los dos recalls.',
      aviso: 'Mañana, la D5 y la D6; el mié 6-ene, la D7 y la D8; desde el jue 7, una por día en sus fechas. Solo lectura y tarjetas: la práctica en voz alta (por qué el cerebro «cree» que hay hambruna, y «el timbre suena, pero nadie abre»), en los viajes.',
    },
  },
  '2027-01-05': {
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
      recursos: [{ t: 'THE 10X RULE · Top 7 Lessons (TopSevenLessons)', url: YT('9hdptAKBUoI', 37) }, { t: 'How to Handle Rejection (Grant Cardone)', url: YT('JwdQw6jCJ0I', 32) }, { t: 'The Secret of How to Get Over Rejection (Grant Cardone)', url: YT('jHa7B_Gc1p0', 96) }],
      hecho: 'la toma 1 guardada con su acierto y su fallo, y la hoja con números reales y su promedio (o «0 de N»)', planB: 'Si solo da tiempo a una, haz la D5: la D7 usa su audio.',
      aviso: 'Dos lecciones en la hora. Mañana, mié 6-ene, la D7 y la D8.',
    },
    synapse: {
      franja: '12:30–12:55', plan: 'synapse', titulo: 'SYNAPSE S3 · F0 — Claude 101, lecciones 1 y 2: «Collaborate with Claude effectively»', totalMin: 25,
      pasos: [
        { min: 2, que: 'OBJETIVO', como: 'Una línea: qué tarea tuya de esta semana quieres hacer hoy con Claude.' },
        { min: 6, que: 'Lección 1 · «What is Claude?»', como: 'Con subtítulos en inglés. Anota una idea, solo lo que no sabías.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 5, que: 'Lección 2 · «Start your first conversation»', como: 'Anota cómo se plantea una petición: objetivo y contexto.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 8, que: 'PRÁCTICA · tu tarea, con Claude', como: 'Di el objetivo, da el contexto, afina el borrador y comprueba el resultado.' },
        { min: 4, que: 'CIERRE · recordar sin mirar', como: 'Tres ideas en voz alta; copia tus notas al chat SYNAPSE. El ✓, al terminar la sesión de las 13:00.' },
      ],
      recursos: [{ t: 'Claude 101', url: 'https://academy.claude.com/courses/claude-101' }],
      hecho: 'las dos lecciones y una tarea tuya hecha con Claude (✓ en SYNAPSE › ⚡ run, al terminar la sesión de las 13:00)',
      planB: 'Sin PC: la app de Claude en el móvil, solo la práctica.',
      aviso: 'Si en el «Course quiz» de ayer sacaste menos de 8 de 10 o no te dio tiempo, ahora va eso y Claude 101 se corre una sesión. A las 13:00, las lecciones 3 a 6.',
    },
    'syn-2': {
      franja: '13:00–13:30', plan: 'synapse', titulo: 'SYNAPSE S3 · F0 — Claude 101, lecciones 3 a 6: «Extend Claude\'s capabilities»', totalMin: 30,
      pasos: [
        { min: 1, que: 'RECUERDO · lecciones 1 y 2', como: 'En voz alta, sin mirar: cómo planteas una petición a Claude.' },
        { min: 6, que: 'Lección 3 · «Connect Claude to your apps»', como: 'Anota qué app tuya conectarías y para qué.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 5, que: 'Lección 4 · «Create artifacts with Claude»', como: 'Una línea con un uso tuyo.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 6, que: 'Lección 5 · «Reach your goals with projects»', como: 'Una línea: qué meterías en un proyecto tuyo.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 5, que: 'Lección 6 · «Do tasks your way with skills»', como: 'Una línea: qué tarea repites y podría ser una skill.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 3, que: 'EJERCICIO', como: 'El de la página del día (enlace en el Calendar).' },
        { min: 4, que: 'CIERRE · recordar sin mirar', como: 'Una idea por lección en voz alta; copia tus notas al chat SYNAPSE y pulsa el ✓.' },
      ],
      recursos: [{ t: 'Claude 101', url: 'https://academy.claude.com/courses/claude-101' }],
      hecho: 'las 4 lecciones con una línea cada una y ✓ en SYNAPSE › ⚡ run',
      planB: 'Con 20′: las 4 lecciones sin recuerdo ni ejercicio. Con 10′: solo la 3 y la 4; la 5 y la 6, mañana a las 12:30 en lugar del quiz.',
      aviso: 'A las 13:30, Derma. Mañana a las 12:30, las lecciones 7 a 9 y el quiz de Claude 101.',
    },
    liviano: {
      franja: '17:15–18:00', plan: 'liviano', titulo: 'LIVIANO D5 + D6 · FISIOLOGÍA — Circuito arcuato: el acelerador (AgRP/NPY) y el freno (POMC)', totalMin: 45,
      pasos: [
        { min: 4, que: 'RECALL EN BLANCO · D1 a D4', como: 'Con solo el título de cada lección a la vista: su mecanismo en una línea (causa → efecto).' },
        { min: 9, que: 'D5 · LECTURA · Schwartz 2017 › Neurobiology › Hypothalamic neurons controlling energy balance = 849 palabras', como: 'A 100 palabras/min: una pasada activa. Busca las neuronas AgRP: cuándo se activan y qué conducta disparan.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 8, que: 'D5 · TARJETAS de mecanismo (3)', como: 'De APEX::LIVIANO::fisiologia (Empresa › LIVIANO › Academia › HOY). Tu anverso, sin cloze.' },
        { min: 3, que: 'D5 · FREE RECALL a papel', como: 'La cadena causal en 5 líneas; corrige en rojo.' },
        { min: 9, que: 'D6 · LECTURA · el mismo apartado, 2.ª pasada: POMC/α-MSH', como: 'Busca el freno de saciedad y su equilibrio con AgRP.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 8, que: 'D6 · TARJETAS de mecanismo (3)', como: 'En Academia, abre la D6 en la lista de próximas lecciones.' },
        { min: 4, que: 'D6 · DIBUJO del circuito acelerador/freno', como: 'En una hoja, como se lo dibujarías a un paciente.' },
      ],
      recursos: [{ t: 'Schwartz 2017 (Endocrine Society, acceso libre)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' }],
      hecho: 'las dos lecturas, las tarjetas y el dibujo, con sus dos ✓',
      planB: 'Si solo cabe una: la D5; la D6, mañana, por delante de la D7. Fuente caída: las tarjetas y el dibujo.',
      aviso: 'Mañana, mié 6-ene, la D7 y la D8, última sesión de dos temas; desde el jue 7, uno por día. La práctica en voz alta (hambre hormonal y hambre real, a quien come de noche), en los viajes.',
    },
  },
  '2027-01-06': {
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D7 + D8 · Entusiasmo que se nota · Quién eres cuando vendes, con pruebas', totalMin: 60,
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
      recursos: [{ t: "Frank Bettger's Enthusiasm (Applied Character Training)", url: YT('8qoCoq62q2o', 46) }, { t: 'How to Win in Anything (Grant Cardone)', url: YT('iUEzMXQeT0k', 67) }, { t: '5 Tips to Become the BEST Salesperson (Grant Cardone)', url: YT('SBF0nZ_Kfag', 583) }, { t: 'Opcional, viaje de las 18:55 · THE 10X RULE SUMMARY (12:26)', url: YT('vlF0CucyBv8', 0) }],
      hecho: 'la mejor toma del PITCH v1 elegida y 3 frases con su prueba o con su fecha, con sus dos ✓', planB: 'Si solo da tiempo a una, haz la D7: la D9 de mañana usa su toma.',
      aviso: 'Dos lecciones en la hora. Mañana, jue 7-ene, la D9 y la D10: la D9 graba en vídeo la toma que elijas hoy.',
    },
    'syn-2': {
      franja: '13:00–13:30', plan: 'synapse', titulo: 'SYNAPSE S3 · F0 — Claude Code 101 · Lex #452 · The Python Tutorial', totalMin: 30,
      pasos: [
        { min: 15, que: 'A (pantalla) · Claude Code 101 › «What is Claude Code?» + «How Claude Code works»', como: 'Desde el inicio del curso, a 1,0× con subtítulos en inglés. Para en el minuto 15, aunque la lección siga, y anota dónde: la próxima A sigue desde ahí. Una idea en el journal.', enlace: { t: 'A ↗', url: 'https://academy.claude.com/courses/claude-code-101' } },
        { min: 10, que: 'B (audio) · Lex #452 · cap. 3 «Limits of LLM scaling», de 19:25 a 27:51', como: 'A 1,0×, solo el cap. 3; el cap. 4 va el mié 13-ene.', enlace: { t: 'B ↗', url: 'https://lexfridman.com/dario-amodei' } },
        { min: 5, que: 'C (lectura) · The Python Tutorial › 3 «An Informal Introduction to Python», hasta el párrafo 10 de «3.1.1. Numbers»', como: 'Unas 490 palabras.', enlace: { t: 'C ↗', url: 'https://docs.python.org/3/tutorial/introduction.html' } },
      ],
      recursos: [{ t: 'A · Claude Code 101', url: 'https://academy.claude.com/courses/claude-code-101' }, { t: 'B · Lex #452', url: 'https://lexfridman.com/dario-amodei' }, { t: 'C · The Python Tutorial', url: 'https://docs.python.org/3/tutorial/introduction.html' }],
      hecho: 'A, B y C con su parada anotada + ✓ en SYNAPSE › ⚡ run',
      planB: 'Sin PC: B y C en el móvil; la A, en la próxima sesión.',
      aviso: 'El audio y la lectura vuelven hoy. A las 13:30, ENAM 1/6. Business vuelve mañana.',
    },
    synapse: {
      franja: '12:30–12:55', plan: 'synapse', titulo: 'SYNAPSE S3 · F0 — Claude 101, lecciones 7 a 9 + «Course quiz» oficial (insignia)', totalMin: 25,
      pasos: [
        { min: 6, que: 'Lección 7 · «Getting better results»', como: 'Anota qué cambiar cuando una respuesta no te sirve.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 5, que: 'Lección 8 · «Use Claude wherever you work»', como: 'Quédate con un sitio donde lo usarás esta semana.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 2, que: 'REPASO · lección 9, «What\'s next»', como: 'Por encima, y al quiz.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 9, que: '«Course quiz» oficial · 10 preguntas', como: 'Sin notas; se aprueba con 8. Apunta los temas en los que dudes y tus aciertos. No lo partas: hasta «Submit» no se guarda nada.', enlace: { t: 'Claude 101 ↗', url: 'https://academy.claude.com/courses/claude-101' } },
        { min: 3, que: 'CIERRE', como: 'Mira tus dudas, copia tus notas al chat SYNAPSE. El ✓, al terminar la sesión de las 13:00.' },
      ],
      recursos: [{ t: 'Claude 101', url: 'https://academy.claude.com/courses/claude-101' }],
      hecho: 'las 3 lecciones y el quiz enviado, apruebes o no (✓ en SYNAPSE › ⚡ run, al terminar la sesión de las 13:00)',
      planB: 'Con 15′: solo el quiz. Si no llegas, el quiz va a las 13:00, antes de Claude Code 101.',
      aviso: 'Con esta sesión SYNAPSE queda al día: a las 13:00 empieza Claude Code 101. Business vuelve mañana, jue 7-ene.',
    },
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S2 · Anki: sync + KPI «1.ª review del día» — verificar en vivo (4/5) + commit [S2] (5/5)', totalMin: 45,
      pasos: [
        { min: 4, que: 'OBJETIVO del día', como: '`node D:\\joseph-md-app\\DATA\\_scripts\\journal_hoy.js --abrir` y una línea con el objetivo.' },
        { min: 20, que: 'VERIFICAR · el KPI de la portada', como: 'La barra de la portada lee la 1.ª review de la telemetría y colorea el instrumento ANKI: verde, ámbar o rojo. Compruébalo en vivo con la línea que imprime el script y guarda una captura en el journal.' },
        { min: 8, que: 'ENLAZAR la regla «Anki finde = due × 20 s»', como: 'Ya está escrita en DATA/SYNC_ANKI_OBSIDIAN_APP.md: enlázala desde el KPI.' },
        { min: 5, que: 'Commit [S2], como tarde a las 04:52', como: '`git add <ficheros>` y `git commit -m "[S2] <qué>" -- <ficheros>`. Nunca `git add .` ni `git stash`: hay cambios de otros chats.' },
        { min: 3, que: 'VERIFY · node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 2', como: 'Añade --ok-manual 3 solo si ya viste el criterio manual. Lo que falle va al SHIP del dom 10-ene.' },
        { min: 5, que: 'CIERRE · 04:55 journal', como: 'Qué construí · commit · qué aprendí · % del código que entiendo · bloqueo. 05:00 = Anki sin excepción.' },
      ],
      recursos: [{ t: '📓 journal 2027-W01', url: 'vscode://file/D:/synapse-journal/journal/2027-W01.md' }],
      hecho: 'el KPI visto en vivo, el commit [S2] y la entrada del journal',
      planB: 'Sin PC: 3 líneas en el journal del móvil y los dos pasos van al SHIP del dom 10-ene.',
      aviso: 'Dos pasos en la sesión: con esto la S2 queda lista para su SHIP. Mañana, jue 7-ene, empieza la S3.',
    },
    liviano: {
      franja: '17:15–18:00', plan: 'liviano', titulo: 'LIVIANO D7 + D8 · FISIOLOGÍA — Grelina · Señales de saciedad intestinal (GLP-1, PYY y CCK)', totalMin: 45,
      pasos: [
        { min: 12, que: 'D7 · LECTURA · Schwartz 2017 › Integrative physiology › Determinants of feeding behavior + GI factors › Insights from bariatric surgery = 1130 palabras', como: 'A 100 palabras/min: una pasada activa. Busca la grelina: de dónde sale, su pico antes de comer y por qué sube y se queda alta tras la dieta.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 8, que: 'D7 · TARJETAS de mecanismo (3)', como: 'De APEX::LIVIANO::fisiologia (Empresa › LIVIANO › Academia › HOY). Tu anverso, sin cloze.' },
        { min: 3, que: 'D7 · FREE RECALL a papel', como: 'La cadena causal en 5 líneas; corrige en rojo.' },
        { min: 7, que: 'D8 · LECTURA · Schwartz 2017 › Neurobiology › Hindbrain circuits and the parabrachial nucleus + Concluding Remarks › The gut–brain axis = 620 palabras', como: 'Busca cómo el intestino avisa al cerebro de que ya comiste: es la base de los fármacos del módulo 2.', enlace: { t: 'Schwartz 2017 ↗', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' } },
        { min: 12, que: 'D8 · TARJETAS de mecanismo (3)', como: 'En Academia, abre la D8 en la lista de próximas lecciones.' },
        { min: 3, que: 'D8 · FREE RECALL a papel', como: 'La cadena causal en 4-5 líneas.' },
      ],
      recursos: [{ t: 'Schwartz 2017 (Endocrine Society, acceso libre)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5546881/' }],
      hecho: 'las dos lecturas y 6 tarjetas, con sus dos ✓',
      planB: 'Si solo cabe una: la D7; la D8, mañana, por delante de la D9. Fuente caída: las tarjetas y los dos recalls.',
      aviso: 'Última sesión de dos temas: desde mañana, jue 7-ene, uno por día. La práctica en voz alta («doctor, ¿por qué tengo más hambre desde que hago dieta?» y cómo el intestino le avisa al cerebro), en los viajes.',
    },
  },
  '2027-01-07': {
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D9 + D10 · PITCH v1 a cámara · Tu tablero de actividad diaria', totalMin: 60,
      pasos: [
        { min: 1, que: 'D9 · ARRANQUE', como: 'La mejor toma de ayer, a mano.' },
        { min: 3, que: 'D9 · VER 0:46 en dos tramos: «How to sell a product» (Alex Hormozi) 2:16-2:43 y 5:24-5:43', como: '1,0× con subtítulos en inglés. Cuenta un pitch que le salió mal: anota qué hizo mal.', enlace: { t: '▶ vídeo', url: YT('ThSFgC_4NVA', 136) } },
        { min: 2, que: 'D9 · TÉCNICA', como: 'Di el guion entero y sin correr, y acaba pidiendo una sola cosa, con claridad.' },
        { min: 22, que: 'D9 · DRILL · el PITCH v1 de 60 s en VÍDEO, 3 tomas', como: 'Una corrección por toma: 1, el guion completo; 2, más despacio y con una pausa antes de la última frase; 3, mirando a cámara. Marca la mejor.' },
        { min: 2, que: 'D9 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM.' },
        { min: 1, que: 'D10 · ARRANQUE', como: 'La hoja de promedios de la D6 delante.' },
        { min: 3, que: 'D10 · VER 1:18: «Sales Was Hard Until I Understood These 9 Concepts» (Alex Hormozi) 45:02-46:20', como: '1,0× con subtítulos en inglés. Anota los números que medirá tu tablero.', enlace: { t: '▶ vídeo', url: YT('cy2k1GdA-9o', 2702) } },
        { min: 2, que: 'D10 · TÉCNICA', como: 'La venta es el final; lo que controlas cada día son los pasos de antes: contactos, conversaciones, visitas y seguimientos.' },
        { min: 21, que: 'D10 · DRILL · tu tablero de actividad diaria (hoja simple)', como: 'Contactos nuevos, visitas o llamadas, seguimientos y cierres por día, con tus números reales de ALLPA y Qori Golden. Fija tu meta diaria de ACTIVIDAD, no de resultados.' },
        { min: 3, que: 'D10 · CIERRE', como: '✓ en Empresa › AURUM (pulsa ► para pasar a la D10).' },
      ],
      recursos: [{ t: 'How to sell a product (Alex Hormozi)', url: YT('ThSFgC_4NVA', 136) }, { t: 'Sales Was Hard Until I Understood These 9 Concepts (Alex Hormozi)', url: YT('cy2k1GdA-9o', 2702) }],
      hecho: '3 tomas en vídeo con la mejor marcada y el tablero con números reales, con sus dos ✓', planB: 'Si solo da tiempo a una, haz la D10.',
      aviso: 'Dos lecciones en la hora. Mañana, vie 8-ene, la D11 y la D12.',
    },
    vibecoding: {
      franja: '04:15–05:00', plan: 'vibecoding', titulo: 'S3 · Espejo Supabase del progreso (plan_checks) — spec (1/5) + probar el sync (2/5)', totalMin: 45,
      pasos: [
        { min: 4, que: 'OBJETIVO del día', como: '`node D:\\joseph-md-app\\DATA\\_scripts\\journal_hoy.js --abrir` y una línea con el objetivo.' },
        { min: 13, que: 'SPEC del día · plan_checks.sql y studyProgressSync.ts', como: 'Claude Code lee los dos ficheros y te devuelve qué hace cada parte y qué lo demuestra. Comprueba en SOLO LECTURA que la migración sigue viva; nada de apply_migration.' },
        { min: 23, que: 'PROBAR el sync en vivo', como: 'Marca y desmarca 3 días en la app: `select * from plan_checks` tiene que reflejar las altas y las bajas. Mira el log de errores del cliente: nunca debe lanzar.' },
        { min: 5, que: 'CIERRE · 04:55 nota de estado + journal', como: 'Si no hubo código, solo la nota. 05:00 = Anki sin excepción.' },
      ],
      recursos: [{ t: '📓 journal 2027-W01', url: 'vscode://file/D:/synapse-journal/journal/2027-W01.md' }],
      hecho: 'el sync probado con 3 días y la evidencia en el journal',
      planB: 'Sin PC: 3 líneas en el journal del móvil y los dos pasos van mañana, antes del 3/5.',
      aviso: 'Dos pasos en la sesión; mañana, vie 8-ene, el 3/5, y desde ahí las fechas de siempre.',
    },
  },
  '2027-01-08': {
    aurum: {
      franja: '14:15–15:15', plan: 'aurum', titulo: 'AURUM D11 + D12 · Diagnosticar antes de ofrecer · El pitch en 6 formatos', totalMin: 60,
      pasos: [
        { min: 1, que: 'D11 · ARRANQUE', como: 'Lee el drill.' },
        { min: 3, que: 'D11 · VER 1:05 en dos tramos: «The New ABCs of Selling» (entrevista a Dan Pink) 6:54-7:42 → «3 Simple Steps To Close Any Sale» (Alex Hormozi) 4:32-4:49', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('-GWatCOVDCk', 414) } },
        { min: 2, que: 'D11 · TÉCNICA', como: 'Claridad (Pink): encuentra el problema que el cliente no sabía que tenía, antes de ofrecer.' },
        { min: 22, que: 'D11 · DRILL · 5 preguntas de diagnóstico para un lead de terreno, ANTES de hablar de precio', como: 'Por ejemplo: «¿para qué piensas usar el terreno: construir, invertir, heredar?». Úsalas en tu próximo chat real y anota cuál te dio más claridad.' },
        { min: 2, que: 'D11 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM.' },
        { min: 1, que: 'D12 · ARRANQUE', como: 'Tu PITCH v1 delante.' },
        { min: 3, que: 'D12 · VER 1:52 en dos tramos: «To Sell Is Human, A Visual Summary» 11:08-11:29 → «The New ABCs of Selling» (entrevista a Dan Pink) 27:58-29:29', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('fduhoQwkoys', 668) } },
        { min: 2, que: 'D12 · TÉCNICA', como: 'El pitch como pregunta (Pink): úsalo solo si la respuesta sincera te da la razón y tienes con qué probarlo.' },
        { min: 22, que: 'D12 · DRILL · dos versiones cortas del PITCH v1, de unos 15 s', como: 'Una con pregunta; otra con una sola palabra y su prueba. Dilas en voz alta y elige la que mejor le llega a tu comprador a distancia.' },
        { min: 2, que: 'D12 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM (pulsa ► para pasar a la D12).' },
      ],
      recursos: [{ t: 'The New ABCs of Selling (Dan Pink)', url: YT('-GWatCOVDCk', 414) }, { t: '3 Simple Steps To Close Any Sale (Alex Hormozi)', url: YT('CojS0DwflXc', 272) }, { t: 'To Sell Is Human, A Visual Summary (Verbal to Visual)', url: YT('fduhoQwkoys', 668) }],
      hecho: 'las 5 preguntas escritas y las dos versiones cortas dichas en voz alta, con sus dos ✓', planB: 'Con menos tiempo: los dos drills nunca se saltan; los vídeos sí.',
      aviso: 'Última sesión de dos lecciones. La D13, el dom 10-ene a las 05:10; la D14, el lun 11.',
    },
  },
  '2027-01-09': {
    'usmle-mant': {
      franja: '04:15–05:45', plan: 'usmle', titulo: 'USMLE MANT 4/12 + 5/12 · S2 TB (30′) · S3 VIH + antirretrovirales (60′)', totalMin: 90,
      pasos: [
        { min: 1, que: '4/12 · armar 1Q NUEVA de S1 · Mehlman «Pathology (General Principles) (Cellular pathology)» (37)', como: 'Number of Questions: 1 (viene en 20) · Status: Unused · Tutor → BEGIN TEST.', enlace: { t: 'Qbankly ↗', url: 'https://qbankly.app/qbanks' } },
        { min: 12, que: '4/12 · la 3.ª pregunta de S1, repaso a los 12 días', como: 'CCSN y SAQ antes de las opciones; explicación entera.' },
        { min: 4, que: '4/12 · FREE RECALL del vídeo de micobacterias (mar 29-dic)', como: 'Sin mirar, en una hoja.' },
        { min: 9, que: '4/12 · First Aid 2026 › Microbiology › Antimicrobials (antimycobacterial therapy)', como: 'La página entera; marca dónde paras.' },
        { min: 4, que: '4/12 · 1-2 tarjetas + ≤3 palabras', como: 'Dictadas al chat USMLE.' },
        { min: 23, que: '5/12 · B&B Step 1 › Infectious Disease › Viruses › 06 - HIV (18:51)', como: '1,0× con subtítulos en inglés: pausa y anota cada idea en una línea (mecanismo → cómo se presenta).', enlace: { t: 'Vídeos ↗', url: 'https://qbankly.app/videos' } },
        { min: 4, que: '5/12 · FREE RECALL del vídeo', como: 'La cadena causal en 3 ideas; lo que faltó, a la shopping list.' },
        { min: 20, que: '5/12 · B&B Step 1 › Infectious Disease › Viruses › 07 - HIV Drugs (16:09)', como: 'Igual: cada fármaco con su diana y su efecto adverso.', enlace: { t: 'Vídeos ↗', url: 'https://qbankly.app/videos' } },
        { min: 7, que: '5/12 · First Aid 2026 › Microbiology › Virology (HIV) + HIV therapy', como: 'La página entera de cada tema; lo que no llegue, a la próxima sesión.' },
        { min: 4, que: '5/12 · 1-3 tarjetas + ≤3 palabras', como: 'Solo de lo que no salió en el free recall.' },
        { min: 2, que: 'Bitácora de las dos', como: '📏 Medición, con la pregunta de S1: ✓/✗, seguridad y tipo de error.' },
      ],
      recursos: [], hecho: '1Q de S1 con su explicación leída, los dos vídeos de VIH, First Aid, las tarjetas y la bitácora',
      planB: 'Si vas tarde, recorta First Aid; nunca la pregunta ni los vídeos. Sin Unused: Status Incorrect del mismo System; nunca uWorld.',
      aviso: 'Dos sesiones en una: la 4/12 era del jue 31-dic (día libre). La próxima, la 6/12, en su fecha de siempre.',
    },
  },
  '2027-01-10': {
    aurum: {
      franja: '14:15–14:45', plan: 'aurum', titulo: 'AURUM D13 · Vender el resultado: la ecuación de valor', totalMin: 30,
      pasos: [
        { min: 1, que: 'D13 · ARRANQUE', como: 'Tu oferta de ALLPA o de Qori delante.' },
        { min: 3, que: 'D13 · VER 1:18 en dos tramos: «The New ABCs of Selling» (entrevista a Dan Pink) 32:13-32:34 → «This ONE Equation Will Make You RICH» (Alex Hormozi) 1:45-2:42', como: '1,0× con subtítulos en inglés.', enlace: { t: '▶ vídeo 1', url: YT('-GWatCOVDCk', 1933) } },
        { min: 2, que: 'D13 · TÉCNICA', como: 'Valor = (resultado que quiere × cuánto se lo cree) ÷ (tiempo que espera × esfuerzo que le pide). El precio no entra.' },
        { min: 22, que: 'D13 · DRILL · tu oferta de ALLPA o Qori, por la ecuación de valor', como: 'Escribe las cuatro partes; una palanca para subir lo de arriba (por ejemplo, enseñar el título saneado) y otra para bajar lo de abajo (acompañar el trámite). Después, escribe la oferta de nuevo.' },
        { min: 2, que: 'D13 · CIERRE', como: 'Nota ◆ + ✓ en Empresa › AURUM.' },
      ],
      recursos: [{ t: 'The New ABCs of Selling (Dan Pink)', url: YT('-GWatCOVDCk', 1933) }, { t: 'This ONE Equation Will Make You RICH (Alex Hormozi)', url: YT('5MHQr-Z17Hc', 105) }],
      hecho: 'las cuatro partes, las dos palancas y la oferta escrita de nuevo, con su ✓', planB: 'Con menos tiempo: el drill nunca se salta; el vídeo sí.',
      aviso: 'Hoy, domingo, a hora fija: 14:15–14:45. La D14, mañana, lun 11-ene.',
    },
  },
};
export function guiaFijaDe(iso: string, clave: string): GuiaBloque | null { return GUIAS_FIJAS[iso]?.[clave] ?? null; }

/** v7.11 (dom 27-dic-2026): los retoques de la v7.10 a las mañanas ENCAPS generadas sobran: el chat ENCAPS regeneró encapsManana.ts con las fechas nuevas.
 *  Se deja la función (la usa TodayMission) y la tabla vacía, por si hace falta otro retoque de un día suelto. */
const RETOQUES_AM: Record<string, [string, string][]> = {};
export function retocarMananaDe(iso: string, gs: GuiaBloque[]): GuiaBloque[] {
  const R = RETOQUES_AM[iso];
  if (!R) return gs;
  const tx = (s: string): string => R.reduce((a, [x, y]) => a.replace(x, () => y), s);
  return gs.map((g) => ({ ...g, titulo: tx(g.titulo), pasos: g.pasos.map((p) => ({ ...p, que: tx(p.que), como: tx(p.como) })), ...(g.aviso ? { aviso: tx(g.aviso) } : {}) }));
}

export function sueltosDe(iso: string): DiaSuelto | undefined { return DIAS_SUELTOS[iso]; }
/** Guía «qué · cuánto · cómo» de un bloque suelto (ids encaps-x0, encaps-x1…). null si no es uno de ellos. */
export function guiaSueltaDe(iso: string, id: string): GuiaBloque | null {
  const b = DIAS_SUELTOS[iso]?.bloques.find((x) => x.id === id);
  if (!b) return null;
  return { franja: `${b.ini}–${b.fin}`, plan: 'encaps', titulo: b.nombre, totalMin: b.pasos.reduce((a, p) => a + p[0], 0), pasos: b.pasos.map(([min, que, como]) => ({ min, que, como })), recursos: [], hecho: b.hecho, planB: 'Sin PC: la página del día se abre en el móvil; los tests funcionan igual.', ...(b.aviso ? { aviso: b.aviso } : {}) };
}
