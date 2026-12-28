/**
 * gen_fechas_v6.js — FUENTE ÚNICA DE FECHAS v6.00 (V6_ESPEC §A4/§F) → escribe src/lib/fechasV6.ts (GENERADO).
 *
 *   Uso:  node DATA/_scripts/gen_fechas_v6.js            valida _fechas_v6.json (guardado = derivado) y escribe src/lib/fechasV6.ts
 *         node DATA/_scripts/gen_fechas_v6.js --check    solo valida y comprueba que src/lib/fechasV6.ts está al día (no escribe; exit 1 si no)
 *         node DATA/_scripts/gen_fechas_v6.js --calculo  además comprueba la reserva por la REGLA DE CÁLCULO de §B4.4 (colchón PISO ≥ 0
 *                                                         y déficit 0 del tramo 2, con usmle/ref_v6/gen_tramo2_ref.js); si difiere de la
 *                                                         tabla literal DJ-1 manda la MÁS TARDÍA de las dos (y se avisa a Joseph)
 *                                                         v6.08 (fix): el tramo 2 de la regla se genera con los slots REALES del Step en
 *                                                         F1 (--f1-filas = mañanas de step1.f1_dias_semana dentro de f1: v6.08 = 13) y su
 *                                                         semana de plan (--semana-plan); antes la referencia usaba su --f1-filas por
 *                                                         defecto y la tabla daba déficits (y «AVISAR A JOSEPH») que no eran los del plan
 *
 *   Como librería (TODOS los generadores node leen las fechas de aquí; nunca constantes locales):
 *         const V6 = require('./gen_fechas_v6');          // desde DATA/_scripts/usmle/: require('../gen_fechas_v6')
 *         const F = V6.cargarFechasV6();                  // lee el JSON y LANZA Error si un valor guardado ≠ derivado
 *         V6.reinicioDe(F.encaps.examen) · V6.ritualDe(E, S, skip) · V6.protegidosDe({…}) · V6.esDiaPlan(iso, 'mir')
 *         V6.faseV6(iso) · V6.semanaStep1(iso) · V6.reservaDJ1(encaps) · V6.fasesV6(F) · V6.derivar(F)
 *
 * v6.00 (6-oct-2026): reestructuración anual decidida por Joseph (DJ-1…DJ-5): Step 1 objetivo lun 27-sep-2027 (ventana 31-ago /
 *   27-sep / 25-oct por escenario del ENCAPS), reinicio el MARTES siguiente al ENCAPS (lunes libre), SERUMS L-S con domingo libre,
 *   ENCAPS dom 14-mar PROVISIONAL. Fin del corrimiento diario (§B7): las fechas solo cambian por los disparadores de §I, editando
 *   _fechas_v6.json y regenerando. Derivaciones (código, no a mano, §A4):
 *     reinicio = primer martes > encaps.examen (vale para examen en sábado o domingo) · lunes libre = primer lunes > encaps.examen
 *     f3.fin = día hábil anterior a serums.inicio · adaptacion_hasta = serums.inicio + 13 d · gonogo = step1.examen − 49 d
 *     convocatoria_tope = encaps.examen − 25 d · viaje_d1 = step1.examen − 1 · ritual = último día de plan < step1.examen − 1
 *     protegidos (A3) = {último hábil antes del ENCAPS, D-1, ENCAPS, lunes siguiente} ∪ {ritual, E−1, E} ∪ {adjudicación}
 *     reserva_por_encaps = tabla literal DJ-1 (ENCAPS ≤ 21-mar → 31-ago · ≤ 11-abr → 27-sep · después → 25-oct)
 *   «hábil» = L-V salvo SKIP · «día de plan» = L-V; L-S desde serums.inicio (DJ-3); nunca domingo ni SKIP.
 *   La {adjudicación} no se deriva: es dato de entrada → las filas de `protegidos` cuyo motivo diga adjudicación/inducción/
 *   documentos se conservan tal cual (y no cuentan como días de plan para el ritual).
 *   Antes de escribir el .ts, el generador lo transpila en memoria (typescript del repo) y comprueba que sus funciones dan lo
 *   mismo que las de este fichero en todos los días 2026-09-01 → 2028-01-31 y en los 6 escenarios × 3 exámenes × 2 SERUMS.
 * v6.04 (mié 21-oct-2026): EXAMEN STEP 1 → LUN 25-OCT-2027 por decisión de Joseph («llevo 37 días hábiles perdidos; ¿por qué no alargas la
 *   fecha del examen? si iba a ser septiembre, que sea octubre; simplemente alarga las fechas, en lo que nos falta»). Nada antes del reinicio
 *   (mar 16-mar-2027) cambia: se derivan otra vez gonogo (E-49 = lun 6-sep), viaje (dom 24-oct), ritual (sáb 23-oct) y los protegidos del
 *   examen; la tabla DJ-1 pasa a «DJ-1 v6.04: examen 25-oct en todos los escenarios ENCAPS» (adelanto = base = plan B; la de v6.00-v6.03
 *   queda en DJ1_V600, solo histórico y fechas de prueba). Bitácora nueva `step1.cambios` (fecha, versión, examen previo → nuevo, motivo).
 * v6.07 (dom 8-nov-2026): CAMPO NUEVO `step1.f1_dias_semana` (días de la semana con mañana de Step 1 en F1; 1 = lun … 5 = vie). Orden de
 *   Joseph: la mañana 07:15-12:00 de F1 es ENCAPS lun · mié · vie y Step 1 mar · jue → [2, 4]. F1 sigue siendo la fase L-V de TODOS los planes
 *   (f1.dias = sus hábiles); el Step 1 solo tiene fila los días de f1_dias_semana: diasStepF1De(F) / DERIVADOS_V6.diasStepF1 (v6.07: 15) y
 *   esDiaPlan(iso, 'usmle') es falso en F1 los demás días. Validación: lista no vacía de enteros 1-5, sin repetir y en orden. Con [1, 2, 3, 4, 5]
 *   todo queda como en la v6.06 (F1 L-V).
 * v6.10 (mar 17-nov-2026): DERIVADOS ultimoStepF1 = última mañana de Step 1 de F1 (la pausa del Step empieza al día siguiente). v6.10b (mar 17-nov,
 *   decisión 4 de Joseph: el UWSA1 sale de F1 y el Step vuelve a sus fechas v6.09): el campo `step1.f1_extra` (sáb 2-ene = D13) del diseño B se
 *   RETIRA → diasStepF1De = mar · jue de F1 (12: jue 19-nov → mar 29-dic), ultimoStepF1 = f1.fin y la pausa empieza el jue 31-dic, como en la v6.09.
 *   Además `corrida_s1.extra` (opcional) = { día de fin de semana:
 *   { frente: 'HH:MM-HH:MM' } } — el día que cada plan recupera, a hora fija, el día perdido (v6.10: sáb 28-nov, dom 29-nov y dom 6-dic · v6.10c, decisión de Joseph del 17-nov 17:20: sáb 2-ene, la última sesión de F1 de cada frente, + dom 3-ene 05:00 el SYNAPSE de recuperación);
 *   validación: sábado o domingo, sin SKIP, protegidos ni sin_sesion; frente de BLOQUES_POR_FRENTE; franja dentro de las ventanas fijas del
 *   fin de semana (sáb 04:15-05:45 · 07:15-08:25 · 14:00-17:00 · 21:00-22:00; dom 05:00-05:45 · 07:15-17:00) y sin solapes en el día.
 * v7.00 (sáb 28-nov-2026 · reorganización final, orden de Joseph: «reestructura, corre días, modifica fechas; ya tenemos toda la data»; objetivo absoluto,
 *   el 1.er puesto del ENCAPS): REBASE NATIVO. D1 de todo = lun 30-nov (f1.inicio; F1 22 hábiles → mié 30-dic); corrida_s1 VACÍA (solo los días sin sesión,
 *   hasta el dom 29-nov: sin alias, reparto, extra, alias_frente, sabado_habil, reemplazos ni notas; los mecanismos genéricos siguen, inertes) y
 *   FILAS_FUERA_CORRIDA vacío; corrimiento nuevo jue 19-nov → lun 30-nov (el mié 18 ya lo cuenta el v6.10d: sin doble conteo). Dos CAMPOS NUEVOS en step1:
 *   · `pausa_desde` = primer día de la PAUSA del Step 1 (sin mañanas de Step; mantenimiento) — v7.00: lun 30-nov (= f1.inicio → F1 sin mañanas de Step:
 *     diasStepF1 = 0, esDiaStepF1 = false, esDiaPlan(·, 'usmle') = false y enPausaStep1 = true desde el D1 hasta el reinicio; las semanas del Step en F1
 *     = 0, así que la del reinicio es la S1). Validación: f1.inicio ≤ pausa_desde ≤ transicion.desde (= el día siguiente a f1.fin, que es lo de la v6.12).
 *     `f1_dias_semana` solo cuenta antes de pausa_desde (v7.00: ningún día).
 *   · `mantenimiento` = sesiones USMLE de mantenimiento durante la pausa: { f1: { dias_semana, hora, horas_dia? }, f2: { dias_semana, hora, hasta } } — f1 = hábiles
 *     (L-V sin SKIP ni protegidos) de pausa_desde → transicion.hasta en esos días (v7.00: mar · jue 18:00-18:45, 10 sesiones: mar 1-dic → jue 31-dic) · f2 =
 *     días de encaps.intensiva_desde → f2.hasta en esos días, sin SKIP ni protegidos (v7.00: sábados 04:15-05:45, la franja del antiguo «STEP 1 VIVO»: 8
 *     sesiones, sáb 9-ene → sáb 27-feb; desde el 1-mar, solo Anki). usmleMantDe(iso) / USMLE_MANT_SESIONES (con su nº de sesión) = el HOOK de la guía del
 *     agente USMLE (bloque «usmle-mant» de plantillasV6). Validación: listas 1-6 en orden sin repetir, franja HH:MM-HH:MM, f2.hasta dentro de la intensiva y
 *     una franja de sábado dentro de las ventanas fijas del sábado.
 * v7.00a (lun 30-nov-2026 ≈16:30, orden de Joseph: «hoy no avanzamos; corre nada más esta semana: lo de hoy para el martes … lo del viernes para el sábado y
 *   el domingo; no modifiques otras fechas»): SEMANA CORRIDA por ALIAS en la consulta (patrón v6.02d / v6.04a / v6.07a; nada se re-fecha: planes, Supabase,
 *   runners y guías conservan su fecha de plan): lun 30 sin sesión · mar 1 → vie 4 = plan del hábil anterior · el plan del vie 4 se REPARTE en el sáb 5 y el
 *   dom 6 (corrida_s1.reparto) además de lo suyo · desde el lun 7-dic, todo igual. CLAVE NUEVA `corrida_s1.recortes` (comprobarRecortes): los frentes del vie 4
 *   cuyo bloque no cabe en las ventanas del fin de semana (nada pasa a después del dom 6) → su fila no tiene día real (fechaRealDe la devuelve tal cual) y
 *   comprobarPorFrente no la pide. planesHechosDe cuenta el reparto (antes solo alias, extra y SHIP: con un reparto, la fecha repartida salía «sin día»).
 * v7.00b (lun 30-nov-2026 ≈19:10, orden de Joseph: «en esta semana se abarca lo que hoy no avanzamos; todo inicia desde mañana»): lo que la v7.00a recortó
 *   del vie 4 se recupera DENTRO de la semana (mar 1 → dom 6), sin tocar ninguna fecha fuera de ella. Tres extensiones genéricas y mínimas:
 *   · `corrida_s1.alias_frente[fr].alias` admite día real = fecha de plan (antes solo hacia atrás): ese día el frente NO corre (hace su propia fecha de plan)
 *     aunque el alias global corra a los demás (LIVIANO mié 2 → vie 4 · Derma vie 4).
 *   · `corrida_s1.alias_frente[fr].huecos` (clave nueva) = fechas de plan del frente cuyo bloque es un HUECO LIBRE sin contenido (Research en suspenso) y que
 *     ceden su franja: se quedan sin día real a propósito (planesSinDia no las pide; fechaRealDe las devuelve tal cual). Cada una tiene que ser la fecha de
 *     plan del alias global de un día real en que el frente no la hace (sin_sesion o alias propio a otra fecha); sim_plantilla_dia comprueba que su bloque es
 *     de verdad un hueco libre.
 *   · `corrida_s1.extra` admite un L-V de la semana corrida (un día del alias global), solo con { hora, plan } (plan anterior) y dentro de VENTANA_LV_CORRIDA:
 *     un bloque más a hora fija ese día (mié 2-dic 13:30 = LIVIANO d2, plan del mar 1, en el hueco del Research); plantillasV6 lo pinta en la rama del alias.
 * v7.00d (mar 1-dic-2026 ≈09:40, orden de Joseph: «todo inicia a partir de mañana; los temas que faltan, en este sábado y domingo y el siguiente; que solo corramos
 *   este sábado y domingo»): lun 30 y mar 1 sin sesión · mié 2 → vie 4 = días 1-3 (alias) · los días 4 y 5 (planes del jue 3 y del vie 4) en el sáb 5 y el dom 6 ·
 *   lo que no depende del orden, en el sáb 12 y el dom 13. Cuatro extensiones genéricas:
 *   · TRAMOS de un bloque repartido: `reparto[r].partes[].bloques[id]` = número (desfase, como siempre) o [{ desde, hasta, desfase, que? }] (trozos de su hora de
 *     PLAN; comprobarTramos: todos los tramos de esa fecha de plan y ese bloque, en todos los días, sin huecos ni solapes y en orden de día real y hora). La mañana
 *     ENCAPS 4/21 va en 4 tramos (sáb 5 04:15 · 07:15 · 14:00 · dom 6 04:15); plantillasV6 pinta un bloque por tramo (encaps-am · encaps-am2 · …: tramosRepartoDe)
 *     y sim_plantilla_dia comprueba que cubren la mañana entera.
 *   · PIEZAS SUELTAS: una parte con `resto: true` = un bloque de esa fecha de plan cuyo día real es otro (fechaRealDe, fechaPlanDe y planesHechosDe no la miran):
 *     sáb 12 el ENCAPS de las 16:15 del jue 3 y la revisión S01 · dom 13 la recuperación fija del dom 6. Y `reparto[r].de = r` = el día con lo suyo de siempre
 *     (su plantilla nativa) más esas piezas (todas sus partes, resto).
 *   · `alias_frente[fr].huecos` admite la fecha de plan de una parte de un reparto que no lleva ningún bloque del frente (el Research del jue 3 de plan).
 *   · `recortes[fecha].frentes` admite 'usmle' (la sesión de mantenimiento 2/18 y el Anki de las 05:00 de los días repartidos), fuera del orden por frente.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const JSON_FILE = path.join(__dirname, '_fechas_v6.json');
const OUT = path.join(ROOT, 'src/lib/fechasV6.ts');
const REF_TRAMO2 = path.join(__dirname, 'usmle', 'ref_v6', 'gen_tramo2_ref.js'); // solo para --calculo (regla de cálculo §B4.4)

// ── calendario (UTC-noon, sin zonas horarias; mismo criterio que usmle/ref_v6/cal.js) ──
const D = (s) => new Date(s + 'T12:00:00Z');
const isoDe = (d) => d.toISOString().slice(0, 10);
const add = (s, n) => { const d = D(s); if (isNaN(d.getTime())) return s; d.setUTCDate(d.getUTCDate() + n); return isoDe(d); };
const wd = (s) => D(s).getUTCDay();
const diff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const lunesDe = (s) => { const w = wd(s); return add(s, w === 0 ? -6 : 1 - w); };
const rango = (a, b) => { const o = []; for (let s = a; s <= b; s = add(s, 1)) o.push(s); return o; };
const DN = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const f = (s) => (s ? DN[wd(s)] + ' ' + (+s.slice(8)) + '-' + MN[+s.slice(5, 7) - 1] : '—');
const fy = (s) => (s ? f(s) + '-' + s.slice(0, 4) : '—');
const esISO = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(D(s).getTime()) && isoDe(D(s)) === s;
const comoSet = (x) => (x instanceof Set ? x : new Set(x || []));
/** v7.00 · lista de fechas en texto con las rachas de ≥ 3 días seguidos resumidas («lun 19-oct → dom 29-nov · mar 1-dic»). */
const rachasTxt = (xs) => {
  const s = [...xs].sort(), out = [];
  for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && add(s[j], 1) === s[j + 1]) j++; out.push(j - i >= 2 ? `${f(s[i])} → ${f(s[j])}` : s.slice(i, j + 1).map(f).join(' · ')); i = j + 1; }
  return out.join(' · ');
};
/** v7.00 · fecha de la reestructuración anual v6.00 (DJ-1…DJ-5): desde la v7.00 el «decidido» del JSON es el de la versión vigente. */
const V600_DECIDIDO = '2026-10-06';
const MAX_PASOS = 400; // guarda anti-bucle (fecha inválida)

// ── días hábiles / días de plan ──
const esHabil = (s, skip) => { const w = wd(s); return w >= 1 && w <= 5 && !comoSet(skip).has(s); };
const habLV = (a, b, skip) => rango(a, b).filter((s) => esHabil(s, skip));
/** Día de plan «de calendario» (sin protegidos): L-V; L-S desde el inicio del SERUMS (DJ-3); nunca domingo ni SKIP. */
const esDiaPlanBase = (s, serumsInicio, skip) => { const w = wd(s); if (!(w >= 0) || w === 0 || comoSet(skip).has(s)) return false; return w <= 5 || s >= serumsInicio; };
const primerDowTras = (s, dow) => { let x = add(s, 1); for (let i = 0; i < MAX_PASOS; i++, x = add(x, 1)) if (wd(x) === dow) return x; throw new Error('fecha inválida: ' + s); };

// ── DERIVACIONES §A4 (exportadas; mismas firmas que en src/lib/fechasV6.ts) ──
/** Reinicio del Step 1 = primer MARTES posterior al ENCAPS (DJ-2: el lunes siguiente es libre). */
const reinicioDe = (encaps) => primerDowTras(encaps, 2);
/** Lunes libre post-ENCAPS = primer lunes posterior al ENCAPS (protegido). */
const lunesLibreDe = (encaps) => primerDowTras(encaps, 1);
/** Último día hábil (L-V sin SKIP) estrictamente anterior a `s`. */
const ultimoHabilAntes = (s, skip) => { let x = add(s, -1); for (let i = 0; i < MAX_PASOS; i++, x = add(x, -1)) if (esHabil(x, skip)) return x; throw new Error('fecha inválida: ' + s); };
/** Fin de F3 = día hábil anterior al inicio del SERUMS. */
const f3FinDe = (serumsInicio, skip) => ultimoHabilAntes(serumsInicio, skip);
/** Fin de la inducción = serums.inicio + 13 d (dos semanas naturales). */
const adaptacionHastaDe = (serumsInicio) => add(serumsInicio, 13);
/** GO/NO-GO = examen − 49 d (E-49). */
const gonogoDe = (examen) => add(examen, -49);
/** Sin convocatoria a esta fecha el ENCAPS queda descartado (regla de los 25 días, §I). */
const convocatoriaTopeDe = (encaps) => add(encaps, -25);
/** D-1 = viaje a Lima. */
const viajeD1De = (examen) => add(examen, -1);
/** Ritual de test-day = último día de plan anterior a E−1 (r2 · N7: nunca {E−2}). `extra` = protegidos de entrada (adjudicación). */
const ritualDe = (examen, serumsInicio, skip, extra) => {
  const ex = comoSet(extra);
  let x = add(examen, -2);
  for (let i = 0; i < MAX_PASOS; i++, x = add(x, -1)) if (esDiaPlanBase(x, serumsInicio, skip) && !ex.has(x)) return x;
  throw new Error('fecha inválida: ' + examen);
};
/** ¿La fila de `protegidos` es la {adjudicación} de A3 (dato de entrada, no derivable)? */
const RX_ADJUDICACION = /adjudicaci|inducci|documentos/i;
const ordenFecha = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
/** Días protegidos (A3): {último hábil antes del ENCAPS, D-1, ENCAPS, lunes siguiente} ∪ {ritual, E−1, E} ∪ {adjudicación}. Ordenados por fecha, sin duplicados. */
function protegidosDe({ encaps, encapsProvisional, examen, serumsInicio, skip, adjudicacion = [] }) {
  const adj = adjudicacion.map((p) => p.fecha);
  const lista = [
    { fecha: ultimoHabilAntes(encaps, skip), motivo: 'D-1 hábil ENCAPS' },
    { fecha: add(encaps, -1), motivo: 'D-1 ENCAPS' },
    { fecha: encaps, motivo: encapsProvisional ? 'ENCAPS (provisional)' : 'ENCAPS' },
    { fecha: lunesLibreDe(encaps), motivo: 'lunes libre post-ENCAPS' },
    { fecha: ritualDe(examen, serumsInicio, skip, adj), motivo: 'ritual test-day' },
    { fecha: viajeD1De(examen), motivo: 'viaje D-1' },
    { fecha: examen, motivo: 'EXAMEN Step 1' },
    ...adjudicacion.map((p) => ({ fecha: p.fecha, motivo: p.motivo })),
  ];
  const vistos = new Set();
  return lista.filter((p) => !vistos.has(p.fecha) && vistos.add(p.fecha)).sort(ordenFecha);
}
/**
 * DJ-1 — tabla literal de la fecha a RESERVAR por fecha del ENCAPS (§B4.4).
 * v7.00 (sáb 28-nov-2026) · DJ-1 v7.00: examen LUN 20-DIC-2027 con el ENCAPS del dom 14-mar (fijo) · plan B LUN 27-DIC-2027 para un ENCAPS posterior,
 * un NO-GO del lun 1-nov o si el sáb 27-feb-2027 D2-D4 (Fundamentos + Inmunología) no están cerrados en el mantenimiento. Orden de Joseph (28-nov):
 * las mañanas de F1 son todas ENCAPS y el Step 1 se pausa hasta el mar 16-mar → las 12 mañanas de Step de F1 pasan al tramo 2 y el 6-dic ya no cabe
 * (gen_tramo2: con el 6-dic, déficit; con el 20-dic y D2-D4 hechos en el mantenimiento, colchón 6 filas ≈ 16 h; con el 27-dic, 12 filas ≈ 32 h, o
 * 6 filas ≈ 16 h si D2-D4 vuelven a la cola). La elegibilidad (aún sin inscribir) sigue siendo oct-nov-dic 2027.
 * v6.07 (dom 8-nov-2026) · DJ-1 v6.07: examen LUN 6-DIC-2027 (orden de Joseph: «la mitad o más del Step pasa al ENCAPS … el Step 1 puede
 * correrse, pero no más allá de 2027»; con el Step solo mar · jue en F1 el 25-oct deja un déficit de 11 u → 6-dic = colchón 14 filas ≈ 37 h y
 * 3 lunes de margen dentro de 2027). La elegibilidad se elige al inscribirse (oct-nov-dic 2027).
 * v6.04 (mié 21-oct-2026) · DJ-1 v6.04: examen lun 25-oct-2027 por decisión de Joseph («si iba a ser septiembre, que sea octubre; simplemente
 * alarga las fechas»), la MISMA fecha en todos los escenarios del ENCAPS: sin adelanto (una fecha anterior volvería a comprimir lo que se
 * alarga) y el plan B coincide con la base (25-oct es el último mes de la elegibilidad ago-sep-oct: un NO-GO ya no tiene fecha posterior
 * gratuita → extensión de la elegibilidad, §B5). Las semanas extra van al COLCHÓN del tramo 2.
 */
const DJ1 = [
  { encapsHasta: '2027-03-14', examen: '2027-12-20' }, // v7.00: ENCAPS dom 14-mar → lun 20-dic-2027 (base = adelanto)
  { encapsHasta: null, examen: '2027-12-27' },         // v7.00: ENCAPS posterior → lun 27-dic-2027 (plan B; v6.07-v6.12: lun 6-dic en todos)
];
/** DJ-1 de Joseph del 6-oct-2026 (v6.00-v6.03), SUSTITUIDA por DJ-1 v6.04 · solo histórico y fechas de prueba de compararTS. */
const DJ1_V600 = [
  { encapsHasta: '2027-03-21', examen: '2027-08-31' }, // ENCAPS 14 o 21-mar → mar 31-ago (adelanto)
  { encapsHasta: '2027-04-11', examen: '2027-09-27' }, // 4 u 11-abr → lun 27-sep (base)
  { encapsHasta: null, examen: '2027-10-25' },         // 18 o 25-abr (o después) → lun 25-oct (plan B)
];
const reservaDJ1 = (encaps) => DJ1.find((x) => x.encapsHasta === null || encaps <= x.encapsHasta).examen;
/** Exámenes de prueba de la comprobación TS = node (los de la DJ-1 vigente ∪ los de la v6.00, ordenados y sin repetir). */
const EXAMENES_PRUEBA = [...new Set([...DJ1, ...DJ1_V600].map((x) => x.examen))].sort();
/** Texto de una tabla DJ-1 («≤ 21-mar → mar 31-ago · … · después → lun 25-oct» o «todos los escenarios ENCAPS → lun 25-oct-2027»). */
const dj1Texto = (tabla) => (tabla.length === 1 ? `todos los escenarios ENCAPS → ${fy(tabla[0].examen)}`
  : tabla.map((x) => `${x.encapsHasta ? '≤ ' + f(x.encapsHasta).slice(4) : 'después'} → ${f(x.examen)}`).join(' · '));
/** Nº de semanas del Step 1: semanas de F1 (semanasF1De = lunes del f1.inicio → lunes del f1.fin, DERIVADO: v6.01 = 12 · v6.00 = 13)
 *  + semanas(lunes del reinicio → lunes del examen) (§F; tabla A5: base 41 en v6.00 · 40 en v6.01). */
const semanasF1De = (f1Inicio, f1Fin) => 1 + diff(lunesDe(f1Inicio), lunesDe(f1Fin)) / 7;
// v7.00: el 3.er argumento es el nº de semanas del Step DENTRO de F1 (semanasStepF1De: las de F1 si la pausa empieza tras f1.fin · v7.00: 0)
const step1SemanasDe = (reinicio, examen, semStepF1) => semStepF1 + diff(lunesDe(reinicio), lunesDe(examen)) / 7;

// ── regla de CÁLCULO de la reserva (§B4.4; port de v600/espec/b_horas.js r2 + déficit de gen_tramo2_ref.js) — solo con --calculo ──
const H_PISO = 110 / 60 + 25 / 60 + (90 / 60) * 0.25; // F4 todo turno M: A 04:05-05:55 + Anki 25' + bloque B al 25 % = 2,625 h
const H_F3 = 5.5, META_H = 399;
function horasDiaPiso(s, R, E, ctx) {
  if (s < R || s >= E) return 0;
  if (s === add(E, -1)) return 0;                          // D-1 = viaje (r2 · N9)
  const w = wd(s);
  if (ctx.skip.has(s)) return 0;
  if (s >= lunesDe(add(E, -7))) return w >= 1 && w <= 4 ? 2 : w === 5 ? 1 : 0; // taper: semana previa al examen
  if (s < ctx.serumsInicio) return w >= 1 && w <= 5 ? H_F3 : 0;               // F3 tiempo completo L-V
  if (w === 0) return 0;                                    // domingo LIBRE (DJ-3)
  let h = H_PISO;
  if (ctx.feriados.has(s)) h += 2;                          // feriado sin turno: +2 h (conservador)
  if (s <= adaptacionHastaDe(ctx.serumsInicio)) h *= 0.5;   // inducción
  return h;
}
const colchonPiso = (R, E, ctx) => rango(R, add(E, -1)).reduce((c, s) => c + horasDiaPiso(s, R, E, ctx), 0) - META_H;
function deficitTramo2(encaps, E, ctx) {
  const { execFileSync } = require('child_process');
  const args = [REF_TRAMO2, encaps, E, ctx.serumsInicio, '--permitir-deficit'];
  // v6.08 (fix): los slots reales del Step en F1 y su semana de plan (sin ellos, la referencia usaba sus valores por defecto)
  // v7.00: también 0 (F1 sin mañanas de Step: step1.pausa_desde = el D1); antes un 0 caía en el valor por defecto de la referencia (13). gen_tramo2_ref.js
  //   tiene que aceptar --f1-filas 0 (hoy exige 1-58 y --calculo aborta: lo adapta el lote USMLE con la fecha nueva del examen)
  if (ctx.f1Filas != null) args.push('--f1-filas', String(ctx.f1Filas));
  if (ctx.semanaPlan) args.push('--semana-plan', String(ctx.semanaPlan));
  // v7.00 (D3): con 0 mañanas de Step en F1 el tramo 2 parte de cero: UWSA1 al hueco del UWSA3 y D2-D4 hechos en el mantenimiento (fuera de la cola),
  //   sin REENTRADA en T1 y con los NBME 29-30 en la cola (gen_tramo2.EXCLUIR_F1_V700, la misma lista que usa gen_usmle_v5.js)
  if (ctx.f1Filas === 0) args.push('--excluir-f1', require('./usmle/gen_tramo2').EXCLUIR_F1_V700.join(','), '--partir-de-cero');
  if (ctx.adjudicacion.length) args.push('--proteg', ctx.adjudicacion.map((p) => p.fecha).join(','));
  const o = execFileSync(process.execPath, args, { cwd: path.dirname(REF_TRAMO2) }).toString();
  const m = o.match(/déficit cola-adelante (\d+) u · déficit cola-atrás (\d+) u/);
  if (!m) throw new Error('salida inesperada de gen_tramo2_ref.js:\n' + o.slice(0, 400));
  return +m[1] + +m[2];
}
/** Fecha más temprana de DJ-1 con colchón PISO ≥ 0 (redondeado, como a_tabla.js) y déficit 0 del tramo 2; null = ninguna (extensión). */
function reservaCalculo(encaps, ctx) {
  const R = reinicioDe(encaps), detalle = [];
  for (const { examen: E } of DJ1) {
    const piso = Math.round(colchonPiso(R, E, ctx)), def = deficitTramo2(encaps, E, ctx);
    detalle.push({ E, piso, def });
    if (piso >= 0 && def === 0) return { reserva: E, detalle };
  }
  return { reserva: null, detalle };
}

// ── carga, derivación y validación del JSON ──
const CLAVES = {
  '': ['version', 'decidido', 'f1', 'transicion', 'encaps', 'step1', 'serums', 'skip', 'protegidos', 'feriados', 'corrimientos', 'corrida_s1', 'frentes'], // v6.01: + corrimientos (bitácora) · v6.02d: + corrida_s1 (semana 1 corrida) · v7.02: + frentes (D1 propio de los frentes de tarde)
  f1: ['inicio', 'fin', 'dias'],
  transicion: ['desde', 'hasta'],
  encaps: ['examen', 'provisional', 'intensiva_desde', 'pretest', 'nucleo_hasta', 'convocatoria_tope', 'escenarios'],
  step1: ['reinicio', 'examen', 'adelanto', 'planB', 'gonogo', 'eligibility', 'viaje_d1', 'ritual', 'provisional', 'reserva_por_encaps', 'cambios', 'f1_dias_semana', 'pausa_desde', 'mantenimiento'], // v6.04: + cambios (bitácora del examen) · v6.07: + f1_dias_semana · v6.10b: sin f1_extra (retirado) · v7.00: + pausa_desde, mantenimiento
  serums: ['inicio', 'supuesto', 'dias_plan', 'domingo', 'adaptacion_hasta'],
};
const FECHAS_SUELTAS = ['decidido', 'f1.inicio', 'f1.fin', 'transicion.desde', 'transicion.hasta', 'encaps.examen', 'encaps.intensiva_desde', 'encaps.pretest',
  'encaps.nucleo_hasta', 'encaps.convocatoria_tope', 'step1.reinicio', 'step1.examen', 'step1.adelanto', 'step1.planB', 'step1.gonogo', 'step1.viaje_d1',
  'step1.ritual', 'step1.pausa_desde', 'serums.inicio', 'serums.adaptacion_hasta'];
const get = (o, p) => p.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
/** Forma del JSON: las claves de CLAVES (ni una más: el interfaz FechasV6 del .ts es exacto) y fechas AAAA-MM-DD válidas. */
function comprobarForma(F) {
  const err = [];
  for (const [p, ks] of Object.entries(CLAVES)) {
    const o = p ? F[p] : F;
    if (!o || typeof o !== 'object') { err.push(`falta el objeto «${p}»`); continue; }
    for (const k of ks) if (!(k in o)) err.push(`falta «${p ? p + '.' : ''}${k}»`);
    for (const k of Object.keys(o)) if (!ks.includes(k)) err.push(`clave no prevista «${p ? p + '.' : ''}${k}» (añádela a CLAVES y al interfaz FechasV6 de gen_fechas_v6.js)`);
  }
  if (err.length) return err;
  for (const p of FECHAS_SUELTAS) if (!esISO(get(F, p))) err.push(`«${p}» no es una fecha AAAA-MM-DD válida: ${JSON.stringify(get(F, p))}`);
  for (const p of ['skip', 'feriados', 'encaps.escenarios']) { const a = get(F, p); if (!Array.isArray(a) || !a.every(esISO)) err.push(`«${p}» debe ser una lista de fechas AAAA-MM-DD`); }
  if (!Array.isArray(F.protegidos) || !F.protegidos.every((p) => p && esISO(p.fecha) && typeof p.motivo === 'string' && Object.keys(p).length === 2)) err.push('«protegidos» debe ser una lista de { fecha, motivo }');
  for (const [k, v] of Object.entries(F.step1.reserva_por_encaps || {})) if (!esISO(k) || !esISO(v)) err.push(`«step1.reserva_por_encaps» ${k} → ${v}: fechas inválidas`);
  if (typeof F.f1.dias !== 'number') err.push('«f1.dias» debe ser un número');
  // v6.01 (10-oct-2026): bitácora de corrimientos del D1 (solo informativa; no deriva nada).
  if (!Array.isArray(F.corrimientos) || !F.corrimientos.every((c) => c && esISO(c.fecha) && esISO(c.d1_previo) && esISO(c.d1) && Array.isArray(c.perdidos) && c.perdidos.every(esISO))) err.push('«corrimientos» debe ser una lista de { fecha, version, d1_previo, d1, perdidos[], regla }');
  for (const p of ['encaps.provisional', 'step1.provisional', 'serums.supuesto']) if (typeof get(F, p) !== 'boolean') err.push(`«${p}» debe ser true/false`);
  // v6.04 (21-oct-2026): bitácora de cambios de la fecha del examen Step 1 (informativa; el último = step1.examen vigente).
  const cam = F.step1.cambios;
  if (!Array.isArray(cam) || !cam.every((c) => c && Object.keys(c).length === 5 && esISO(c.fecha) && typeof c.version === 'string' && esISO(c.examen_previo) && esISO(c.examen) && typeof c.motivo === 'string')) err.push('«step1.cambios» debe ser una lista de { fecha, version, examen_previo, examen, motivo }');
  else if (cam.length && cam[cam.length - 1].examen !== F.step1.examen) err.push(`«step1.cambios»: el último cambio (${cam[cam.length - 1].examen}) ≠ step1.examen (${F.step1.examen})`);
  // v6.07 (8-nov-2026): días de la semana con mañana de Step 1 en F1 (1 = lun … 5 = vie), sin repetir y en orden
  const ds = F.step1.f1_dias_semana;
  if (!Array.isArray(ds) || !ds.length || !ds.every((x, i) => Number.isInteger(x) && x >= 1 && x <= 5 && (i === 0 || x > ds[i - 1]))) err.push('«step1.f1_dias_semana» debe ser una lista no vacía de días 1-5 (1 = lun … 5 = vie), sin repetir y en orden');
  // v7.00 (28-nov-2026): primer día de la PAUSA del Step 1 (sin mañanas de Step) — entre el D1 (F1 sin mañanas de Step) y el día siguiente a f1.fin (la regla de la v6.12)
  if (!(F.step1.pausa_desde >= F.f1.inicio && F.step1.pausa_desde <= add(F.f1.fin, 1))) err.push(`«step1.pausa_desde» (${F.step1.pausa_desde}) debe ir de f1.inicio (${F.f1.inicio}) al día siguiente a f1.fin (${add(F.f1.fin, 1)})`);
  err.push(...comprobarMantenimiento(F));
  err.push(...comprobarCorridaS1(F.corrida_s1, F));
  err.push(...comprobarFrentes(F));
  return err;
}
/** v7.02 (sáb 12-dic-2026, orden de Joseph «todo inicia el 14»): `frentes` = { decidido, version, motivo, inicio, perdidos[], frentes[] } → D1 PROPIO de los
 *  frentes de tarde (vibecoding · SYNAPSE · Business · Derma · AURUM · MIR · LIVIANO), re-fechados de forma nativa por sus generadores con START = inicio.
 *  ENCAPS y el USMLE siguen en f1.inicio (no se re-fechan). No entra en `corrimientos` a propósito: los generadores de ENCAPS cuentan los hábiles perdidos de
 *  esa bitácora (gen_encaps_intensivo_2027 / gen_encaps_mantenimiento_2027) y toman de su último elemento la versión de su META (gen_encaps_guia).
 *  v7.03 (sáb 19-dic-2026, rebase nativo): frentes.inicio = f1.inicio = lun 21-dic (todo arranca el mismo día) → perdidos = [] y el corrimiento sí va en la bitácora. */
function comprobarFrentes(F) {
  const err = [], x = F.frentes, q = '«frentes»';
  if (!x || typeof x !== 'object' || Array.isArray(x)) return [`${q} debe ser un objeto { decidido, version, motivo, inicio, perdidos[], frentes[] }`];
  const ks = ['decidido', 'version', 'motivo', 'inicio', 'perdidos', 'frentes'];
  for (const k of ks) if (!(k in x)) err.push(`falta «frentes.${k}»`);
  for (const k of Object.keys(x)) if (!ks.includes(k) && k !== 'cortes' && k !== 'recuperaciones') err.push(`${q}: clave no prevista «${k}»`); // v7.05a: + cortes (opcional)
  if (!esISO(x.decidido) || typeof x.version !== 'string' || typeof x.motivo !== 'string') err.push(`${q}: decidido (fecha), version y motivo (texto)`);
  if (!esISO(x.inicio) || wd(x.inicio) !== 1) err.push(`${q}.inicio (${x.inicio}) debe ser un lunes AAAA-MM-DD`);
  else if (!(x.inicio >= F.f1.inicio && x.inicio <= F.f1.fin)) err.push(`${q}.inicio (${x.inicio}) debe caer dentro de F1 (${F.f1.inicio} → ${F.f1.fin})`);
  if (!Array.isArray(x.perdidos) || !x.perdidos.every(esISO) || x.perdidos.some((d) => !(d >= F.f1.inicio && d < x.inicio))) err.push(`${q}.perdidos: fechas de f1.inicio (${F.f1.inicio}) al día anterior a frentes.inicio`);
  if (!Array.isArray(x.frentes) || !x.frentes.length || !x.frentes.every((s) => typeof s === 'string' && s)) err.push(`${q}.frentes: lista no vacía de frentes`);
  if ('cortes' in x) err.push(...comprobarCortes(F));
  if ('recuperaciones' in x) err.push(...comprobarRecuperaciones(F)); // v7.06
  return err;
}
/** v7.06 (mar 22-dic-2026, orden de Joseph: «trata de repartir para que encajen lo que no se avanzó… antes de terminar este mes; del 1 ya todo tiene que estar igual»):
 *  `frentes.recuperaciones` = [{ fecha, frente, sesiones, modo, planes? }] → sesiones cortadas que se recuperan SIN un día extra nuevo:
 *   · modo «doble»: ese día el frente hace su sesión y `sesiones` más dentro de su mismo bloque (AURUM 2 × 30′ · Business dos lecturas del mismo libro en una ·
 *     SYNAPSE las lecciones A de los `planes`, que son sus fechas de plan, la propia incluida);
 *   · modo «hueco»: ese día el frente no tenía sesión y usa el hueco de otro (Derma en el de Research, EN SUSPENSO: researchData.TIPO_RD_FORZADO).
 *  Cada una cuenta como un día extra al emparejar los cortes (cortesRecuperadosDe). Solo para los frentes cuyo generador lo lee.
 *  v7.07 (mié 23-dic-2026, orden de Joseph: «reorganiza el día de hoy a partir de las 10:45… solo ENCAPS»): + MIR, LIVIANO y vibecoding (dos sesiones el mismo
 *  día) y, en el SYNAPSE, hasta 4 `planes` en un día (jue 24-dic: dos bloques de 30′, 12:30 y 17:15; sesiones = planes − 1). */
const RECUPERA_MODO = { synapse: ['doble'], aurum: ['doble'], business: ['doble'], mir: ['doble'], liviano: ['doble'], vibecoding: ['doble'], derma: ['hueco', 'doble'] }; // v7.14: Derma, d1 + d2 el mié 30-dic
function comprobarRecuperaciones(F) {
  const err = [], xs = F.frentes.recuperaciones, q = '«frentes.recuperaciones»', visto = new Set();
  if (!Array.isArray(xs)) return [`${q} debe ser una lista de { fecha, frente, sesiones, modo, planes? }`];
  const cort = (fr) => ((F.frentes.cortes || []).filter((c) => (c.frentes || []).includes(fr)).map((c) => c.fecha));
  for (const r of xs) {
    if (!r || typeof r !== 'object' || Array.isArray(r)) { err.push(`${q}: cada elemento es un objeto`); continue; }
    for (const k of Object.keys(r)) if (!['fecha', 'frente', 'sesiones', 'modo', 'planes'].includes(k)) err.push(`${q} ${r.fecha}: clave no prevista «${k}»`);
    if (!esISO(r.fecha)) { err.push(`${q}: fecha «${r.fecha}» inválida`); continue; }
    if (!(RECUPERA_MODO[r.frente] || []).includes(r.modo)) err.push(`${q} ${r.fecha}: «${r.frente}» no admite el modo «${r.modo}»`);
    if (!Number.isInteger(r.sesiones) || (r.frente === 'synapse' ? !(Array.isArray(r.planes) && r.sesiones === r.planes.length - 1) : !(r.sesiones === 1 || (['aurum', 'vibecoding'].includes(r.frente) && r.sesiones >= 1 && r.sesiones <= 4)) /* v7.14: dom 3-ene, AURUM D1-D4 y la S1 entera */)) err.push(`${q} ${r.fecha} ${r.frente}: sesiones = 1 (la que se recupera; los generadores doblan, no triplican) · SYNAPSE: sus planes menos uno`);
    if ((F.skip || []).includes(r.fecha) || (F.protegidos || []).some((p) => p.fecha === r.fecha)) err.push(`${q} ${r.fecha}: es SKIP o protegido`);
    if (cort(r.frente).includes(r.fecha)) err.push(`${q} ${r.fecha}: «${r.frente}» está cortado ese día`);
    if (!cort(r.frente).some((c) => c < r.fecha)) err.push(`${q} ${r.fecha}: «${r.frente}» no tiene un corte anterior que recuperar`);
    const finde = wd(r.fecha) === 0 || wd(r.fecha) === 6;
    if (r.modo === 'doble' && finde && !(r.frente === 'synapse' && wd(r.fecha) === 6) /* v7.09: el sábado ya es día de SYNAPSE (07:15) */ && !(((F.corrida_s1 || {}).extra || {})[r.fecha] || {})[r.frente]) err.push(`${q} ${r.fecha}: en fin de semana la sesión doble va dentro de su día extra (corrida_s1.extra › ${r.frente})`);
    if (r.frente === 'synapse' && !(Array.isArray(r.planes) && [2, 4].includes(r.planes.length) && r.planes.every((p, i) => esISO(p) && (i === 0 || r.planes[i - 1] < p)))) err.push(`${q} ${r.fecha}: SYNAPSE lleva \`planes\` = las 2 fechas de plan que hace (4 si ese día tiene dos bloques), en orden`);
    if (r.frente !== 'synapse' && 'planes' in r) err.push(`${q} ${r.fecha}: \`planes\` solo lo usa el SYNAPSE`);
    if (visto.has(`${r.fecha}|${r.frente}`)) err.push(`${q} ${r.fecha}: «${r.frente}» repetido`);
    visto.add(`${r.fecha}|${r.frente}`);
  }
  return err;
}
/** v7.06 · recuperaciones de `frente` (frentes.recuperaciones): Map fecha → { sesiones, modo, planes? }. */
const recuperacionesDe = (frente, F = fechasPorDefecto()) => new Map(((F.frentes && F.frentes.recuperaciones) || []).filter((r) => r.frente === frente).map((r) => [r.fecha, r]));
/** v7.05a (lun 21-dic-2026, orden de corte del 📌 «si un día no da»): `frentes.cortes` = [{ fecha, frentes[], motivo }] → ese día real esos frentes NO tienen
 *  sesión y su fila pasa a su próxima sesión: el generador de cada frente salta la fecha como un día sin plan y el plan entero se corre una sesión (solo se
 *  alarga su fecha de fin). Solo para los frentes cuyo generador lo lee (FRENTES_CON_CORTES): otro frente aquí sería un corte que nadie aplica. */
const FRENTES_CON_CORTES = ['business', 'liviano', 'aurum', 'synapse', 'vibecoding', 'mir', 'derma']; // v7.05d: + derma (remap_inicio.js › slots('derma') salta el día: el ciclo corre un hueco de su paridad R↔D, que no cambia; plantillasV6 no pinta su bloque ese día) · v7.05c: + vibecoding (gen_vibecoding_plan lo salta: el paso corre al siguiente hábil y el que falta lo hace un hábil extra) y mir (STUDY_HUB/_scrape/gen_mir_daily.js, ídem) · v7.05b: + aurum (gen_aurum_plan lo salta y su sesión se recupera en un hábil extra) y synapse (gen_synapse_plan abre una CADENA hasta su sesión a hora fija)
function comprobarCortes(F) {
  const err = [], x = F.frentes, q = '«frentes.cortes»', skip = new Set(F.skip || []), prot = new Set((F.protegidos || []).map((p) => p.fecha)), visto = new Set();
  if (!Array.isArray(x.cortes)) return [`${q} debe ser una lista de { fecha, frentes[], motivo }`];
  for (const c of x.cortes) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) { err.push(`${q}: cada corte es un objeto { fecha, frentes[], motivo }`); continue; }
    for (const k of Object.keys(c)) if (!['fecha', 'frentes', 'motivo', 'por', 'porFrente'].includes(k)) err.push(`${q} ${c.fecha}: clave no prevista «${k}»`);
    // v7.05d: `por` (opcional) = rótulo corto de la regla que cortó, para los textos («… se cortó el mar 22-dic (regla del 📌: tarde de recuperación ENCAPS)»);
    //   sin él, «orden de corte del 📌: el día no dio» (los cortes del lun 21-dic)
    if ('por' in c && (typeof c.por !== 'string' || !c.por || c.por.length > 60 || /[()]/.test(c.por))) err.push(`${q} ${c.fecha}: por = texto de ≤ 60 caracteres sin paréntesis`);
    // v7.05e (mar 22-dic): `porFrente` (opcional) = { frente: rótulo } cuando un frente del mismo día se cortó por OTRA regla (el vibecoding del mar 22: la mañana
    //   perdida, no la tarde de recuperación ENCAPS); manda sobre `por` para ese frente. Mismas reglas que `por`, y sin horas: el reemplazo de horas de los avisos las pisa
    if ('porFrente' in c) {
      if (!c.porFrente || typeof c.porFrente !== 'object' || Array.isArray(c.porFrente) || !Object.keys(c.porFrente).length) err.push(`${q} ${c.fecha}: porFrente = objeto { frente: rótulo } no vacío`);
      else for (const [fr, p] of Object.entries(c.porFrente)) {
        if (!Array.isArray(c.frentes) || !c.frentes.includes(fr)) err.push(`${q} ${c.fecha}: porFrente «${fr}» no está en los frentes de ese corte`);
        if (typeof p !== 'string' || !p || p.length > 60 || /[()]/.test(p) || /\d{1,2}:\d{2}/.test(p)) err.push(`${q} ${c.fecha}: porFrente «${fr}» = texto de ≤ 60 caracteres, sin paréntesis ni horas`);
      }
    }
    if (!esISO(c.fecha) || wd(c.fecha) === 0 || wd(c.fecha) === 6) err.push(`${q} ${c.fecha}: debe ser un L-V AAAA-MM-DD`);
    else if (c.fecha < x.inicio) err.push(`${q} ${c.fecha}: anterior a frentes.inicio (${x.inicio})`);
    if (skip.has(c.fecha) || prot.has(c.fecha)) err.push(`${q} ${c.fecha}: es SKIP o protegido (ese día ya no hay plan)`);
    // v7.05a (revisión): el D-2 del ENCAPS tampoco tiene Business ni LIVIANO (sus generadores lo saltan): un corte ahí diría que se perdió una sesión que no había
    else if (esISO(c.fecha)) { let d2 = null; try { d2 = ultimoHabilAntes(derivar(F).d1HabilEncaps, F.skip || []); } catch (e) { /* lo avisa otra comprobación */ } const sinD2 = (c.frentes || []).filter((fr) => fr === 'business' || fr === 'liviano'); if (c.fecha === d2 && sinD2.length) err.push(`${q} ${c.fecha}: es el D-2 del ENCAPS (ese día no hay ${sinD2.join(' ni ')}: AURUM y SYNAPSE sí tienen sesión y se pueden cortar)`); } // v7.05b (revisión): la regla es solo de Business y LIVIANO
    if (typeof c.motivo !== 'string' || !c.motivo) err.push(`${q} ${c.fecha}: motivo (texto)`);
    if (!Array.isArray(c.frentes) || !c.frentes.length) { err.push(`${q} ${c.fecha}: frentes, lista no vacía`); continue; }
    for (const fr of c.frentes) {
      if (!FRENTES_CON_CORTES.includes(fr)) err.push(`${q} ${c.fecha}: «${fr}» no admite cortes (solo ${FRENTES_CON_CORTES.join(' · ')}: su generador es el que lo aplica)`);
      if (Array.isArray(x.frentes) && !x.frentes.includes(fr)) err.push(`${q} ${c.fecha}: «${fr}» no está en frentes.frentes`);
      if (visto.has(`${c.fecha}|${fr}`)) err.push(`${q} ${c.fecha}: «${fr}» repetido`);
      visto.add(`${c.fecha}|${fr}`);
    }
  }
  return err;
}
/** v7.05a · días reales en que `frente` se cortó (frentes.cortes): su generador no les pone fila de trabajo. */
const cortesDe = (frente, F = fechasPorDefecto()) => new Set(((F.frentes && F.frentes.cortes) || []).filter((c) => (c.frentes || []).includes(frente)).map((c) => c.fecha));
/** v7.02: D1 de los frentes de tarde (frentes.inicio; sin la capa, f1.inicio). ENCAPS y el USMLE siguen leyendo f1.inicio. */
const frentesInicioDe = (F = fechasPorDefecto()) => (F.frentes && F.frentes.inicio) || F.f1.inicio;
/** v7.00 · `step1.mantenimiento` = { f1: { dias_semana, hora }, f2: { dias_semana, hora, hasta } }: sesiones USMLE de mantenimiento durante la pausa del Step 1. */
function comprobarMantenimiento(F) {
  const err = [], m = F.step1.mantenimiento, q = '«step1.mantenimiento»';
  if (!m || typeof m !== 'object' || Array.isArray(m)) return [`${q} debe ser un objeto { f1: { dias_semana, hora }, f2: { dias_semana, hora, hasta } }`];
  for (const k of Object.keys(m)) if (!['f1', 'f2'].includes(k)) err.push(`${q}: clave no prevista «${k}» (solo f1 y f2)`);
  for (const k of ['f1', 'f2']) {
    const t = m[k], qq = `${q}.${k}`;
    if (!t || typeof t !== 'object' || Array.isArray(t)) { err.push(`${qq} debe ser un objeto`); continue; }
    const ks = k === 'f1' ? ['dias_semana', 'hora'] : ['dias_semana', 'hora', 'hasta'];
    for (const kk of ks) if (!(kk in t)) err.push(`falta «step1.mantenimiento.${k}.${kk}»`);
    for (const kk of Object.keys(t)) if (!ks.includes(kk) && !(k === 'f1' && kk === 'horas_dia')) err.push(`${qq}: clave no prevista «${kk}»`);
    const ds2 = t.dias_semana;
    if (!Array.isArray(ds2) || !ds2.length || !ds2.every((x, i) => Number.isInteger(x) && x >= 1 && x <= 6 && (i === 0 || x > ds2[i - 1]))) err.push(`${qq}.dias_semana: lista no vacía de días 1-6 (1 = lun … 6 = sáb), sin repetir y en orden`);
    const mm = typeof t.hora === 'string' ? /^(\d{2}:\d{2})-(\d{2}:\d{2})$/.exec(t.hora) : null;
    if (!mm || !(hm(mm[1]) < hm(mm[2]))) { err.push(`${qq}.hora «${t.hora}» inválida (HH:MM-HH:MM)`); continue; }
    // v7.03 (19-dic-2026): f1.horas_dia = { fecha: 'HH:MM-HH:MM' } = sesiones sueltas más cortas (mar 22 y mar 29-dic, 30′); la regla general sigue en `hora`
    if (t.horas_dia !== undefined) {
      if (!t.horas_dia || typeof t.horas_dia !== 'object' || Array.isArray(t.horas_dia)) err.push(`${qq}.horas_dia debe ser un objeto { fecha: franja }`);
      else for (const [f0, h0] of Object.entries(t.horas_dia)) {
        const m0 = /^(\d{2}:\d{2})-(\d{2}:\d{2})$/.exec(h0);
        if (!esISO(f0) || f0 < F.step1.pausa_desde || f0 > F.transicion.hasta || !Array.isArray(ds2) || !ds2.includes(wd(f0))) err.push(`${qq}.horas_dia: ${f0} no es un día de sesión de ${k}`);
        if (!m0 || m0[1] !== mm[1] || !(hm(m0[1]) < hm(m0[2]) && hm(m0[2]) < hm(mm[2]))) err.push(`${qq}.horas_dia[${f0}] «${h0}»: debe empezar como ${t.hora} y acabar antes`);
      }
    }
    // un sábado de mantenimiento va dentro de las ventanas fijas del sábado (gimnasio 08:30-14:00, baile 17:00-20:00, rutina 05:45-07:15)
    if (Array.isArray(ds2) && ds2.includes(6) && !VENTANAS_FINDE[6].some(([i, f2]) => hm(mm[1]) >= hm(i) && hm(mm[2]) <= hm(f2))) err.push(`${qq}.hora ${t.hora}: fuera de las ventanas fijas del sábado (${VENTANAS_FINDE[6].map((y) => y.join('-')).join(' · ')})`);
  }
  if (m.f2 && !(esISO(m.f2.hasta) && m.f2.hasta >= F.encaps.intensiva_desde && m.f2.hasta < F.encaps.examen)) err.push(`${q}.f2.hasta (${m.f2 && m.f2.hasta}): una fecha de la intensiva (${F.encaps.intensiva_desde} → antes del ${F.encaps.examen})`);
  return err;
}
/**
 * v6.02d (lun 19-oct-2026): forma de `corrida_s1` (semana 1 corrida por orden de Joseph). Alias EN LA CONSULTA: ningún plan cambia de fecha;
 * la app traduce el día real a la fecha de plan. `sin_sesion` = día perdido · `alias` real → plan (siempre hacia atrás) · `reparto` = un día
 * real que recibe bloques de la plantilla de otras fechas de plan con un desfase en minutos (id de bloque de plantillasV6 → desfase).
 */
function comprobarCorridaS1(c, F) {
  const err = [];
  if (!c || typeof c !== 'object') return ['falta «corrida_s1»'];
  const ks = ['decidido', 'version', 'motivo', 'sin_sesion', 'alias', 'reparto'];
  for (const k of ks) if (!(k in c)) err.push(`falta «corrida_s1.${k}»`);
  // v6.06a: «resumen» opcional (texto de la nota de la semana corrida; si falta, la arma plantillasV6 con los datos) · v6.10: + «extra»
  // v6.10y: + «alias_frente» (alias PROPIO de un frente; vuelve el mecanismo de la v6.10q)
  // v6.11 (mar 24-nov): + «config_anki» (la CONFIGURACIÓN del Anki USMLE que no se hizo y adónde va cada parte; la aplica gen_usmle_guia.js) · v7.00: retirada
  // v7.00a (lun 30-nov-2026): + «recortes» (frentes cuyo bloque de una fecha de plan repartida no cabe en el reparto; ver comprobarRecortes)
  for (const k of Object.keys(c)) if (![...ks, 'resumen', 'reemplazos', 'notas', 'extra', 'alias_frente', 'sabado_habil', 'sin_gimnasio', 'recortes'].includes(k)) err.push(`clave no prevista «corrida_s1.${k}»`);
  // v6.12 (mar 24-nov, orden de Joseph «comenzamos a partir de mañana… solo corre un día… rellena un día libre»): + «sabado_habil» = sábados que pasan a ser
  //   un DÍA DE ESTUDIO COMPLETO (sin gimnasio ni baile, decisión de Joseph): sus extras pueden ir de 04:15 a 20:30 (VENTANA_SABADO_HABIL)
  // v7.05e (mar 22-dic-2026, Joseph: «el día 26 he visto que la mañana está en blanco… vamos a usar ese día»): + «sin_gimnasio» = sábados SIN el gimnasio de
  //   08:30-14:00 (el baile sigue): sus extras pueden ir de 07:15 a 17:00 (VENTANA_SABADO_SIN_GYM). No cambia el plan de ningún frente (no es un sábado hábil)
  if ('sin_gimnasio' in c) {
    const sg = c.sin_gimnasio; if (!Array.isArray(sg) || sg.some((d) => !esISO(d) || wd(d) !== 6)) err.push('«corrida_s1.sin_gimnasio» debe ser una lista de sábados (AAAA-MM-DD)');
    else for (const s of sg) if ((c.sabado_habil || []).includes(s)) err.push(`«corrida_s1.sin_gimnasio» ${s}: ya es sábado hábil (ese día ya no hay gimnasio)`);
  }
  if ('sabado_habil' in c) {
    const sh = c.sabado_habil; if (!Array.isArray(sh) || sh.some((d) => !esISO(d) || wd(d) !== 6)) err.push('«corrida_s1.sabado_habil» debe ser una lista de sábados (AAAA-MM-DD)');
    // v6.12: cada sábado hábil hace el plan que el alias GLOBAL deja sin día entre el hábil anterior y el siguiente (planSabadoHabilDe); si corrida_s1.extra le da
    //   el ENCAPS de las 16:15, es el de ese mismo plan
    else for (const s of sh) {
      const p = planSabadoHabilDe(s, { ...F, corrida_s1: c });
      if (!p) err.push(`«corrida_s1.sabado_habil» ${s}: el alias global no deja ningún hábil de plan sin día entre el hábil anterior y el siguiente`);
      const xe = ((c.extra || {})[s] || {}).encaps;
      if (p && xe && typeof xe === 'object' && xe.plan !== p) err.push(`«corrida_s1.sabado_habil» ${s}: el ENCAPS de corrida_s1.extra hace el plan del ${xe.plan} y el sábado hábil, el del ${p}`);
    }
  }
  if ('extra' in c) err.push(...comprobarExtra(c, F));
  if ('alias_frente' in c) err.push(...comprobarAliasFrente(c));
  if ('recortes' in c) err.push(...comprobarRecortes(c)); // v7.00a
  if (!err.length && F) err.push(...comprobarPorFrente(F)); // v6.11 fase 2: cada fecha de plan, una vez por frente y en orden de día real
  if ('resumen' in c && typeof c.resumen !== 'string') err.push('«corrida_s1.resumen» debe ser texto');
  // v6.07a: «reemplazos» opcional = { fechaPlan: [{ frente?, a, por }] } → textos de la guía de ese día de plan que no valen en el día real
  //   (p. ej. «Hoy 16:00 Theomed abre simulacro» del vie 13 pintado el sáb 14); los aplica corridaTexto.reemplazosCorrida en TodayMission
  // v6.07a ronda 4: «notas» opcional = { día real: [textos] } → notas que el Home pinta arriba ese día (plantillasV6.plantillaDelDia)
  if ('notas' in c) {
    if (!c.notas || typeof c.notas !== 'object' || Array.isArray(c.notas)) err.push('«corrida_s1.notas» debe ser un objeto { día: [textos] }');
    else for (const [d, xs] of Object.entries(c.notas)) if (!esISO(d) || !Array.isArray(xs) || !xs.every((x) => typeof x === 'string' && x)) err.push(`«corrida_s1.notas» ${d}: fecha y lista de textos`);
  }
  if ('reemplazos' in c) {
    if (!c.reemplazos || typeof c.reemplazos !== 'object' || Array.isArray(c.reemplazos)) err.push('«corrida_s1.reemplazos» debe ser un objeto { fechaPlan: [...] }');
    else for (const [d, xs] of Object.entries(c.reemplazos)) {
      if (!esISO(d) || !Array.isArray(xs)) { err.push(`«corrida_s1.reemplazos» ${d}: fecha y lista`); continue; }
      for (const x of xs) if (!x || typeof x.a !== 'string' || !x.a || typeof x.por !== 'string' || ('frente' in x && typeof x.frente !== 'string')) err.push(`«corrida_s1.reemplazos» ${d}: entrada inválida ${JSON.stringify(x)}`);
    }
  }
  if (err.length) return err;
  if (!esISO(c.decidido) || typeof c.version !== 'string' || typeof c.motivo !== 'string') err.push('«corrida_s1»: decidido (fecha), version y motivo (texto)');
  if (!Array.isArray(c.sin_sesion) || !c.sin_sesion.every(esISO)) err.push('«corrida_s1.sin_sesion» debe ser una lista de fechas');
  const reales = new Set();
  const nuevo = (s, que) => { if (reales.has(s)) err.push(`«corrida_s1»: ${s} aparece dos veces (${que})`); reales.add(s); };
  (c.sin_sesion || []).forEach((s) => nuevo(s, 'sin_sesion'));
  for (const [r, de] of Object.entries(c.alias || {})) {
    nuevo(r, 'alias');
    if (!esISO(r) || !esISO(de) || !(de < r)) err.push(`«corrida_s1.alias» ${r} → ${de}: fechas inválidas o no hacia atrás`);
  }
  const desfOk = (m) => Number.isInteger(m) && m % 5 === 0 && Math.abs(m) <= 15 * 60;
  for (const [r, x] of Object.entries(c.reparto || {})) {
    nuevo(r, 'reparto');
    // v7.00d (mar 1-dic-2026): `de` = el propio día real (`r`) = un día con lo suyo de siempre (su plantilla nativa) más PIEZAS SUELTAS de otras fechas de plan
    //   (todas sus partes con resto: true; sáb 12 y dom 13-dic)
    const propio = !!x && x.de === r;
    if (!esISO(r) || !x || !esISO(x.de) || !(x.de < r || propio) || !Array.isArray(x.partes) || !x.partes.length) { err.push(`«corrida_s1.reparto» ${r}: { de, partes[] } inválido`); continue; }
    for (const pt of x.partes) {
      if (!pt || !esISO(pt.de) || pt.de > r || !pt.bloques || typeof pt.bloques !== 'object') { err.push(`«corrida_s1.reparto» ${r}: parte inválida ${JSON.stringify(pt)}`); continue; }
      for (const k of Object.keys(pt)) if (!['de', 'bloques', 'resto'].includes(k)) err.push(`«corrida_s1.reparto» ${r} ${pt.de}: clave no prevista «${k}»`);
      // v7.00d: «resto» = PIEZA SUELTA de esa fecha de plan, cuyo día real es otro (fechaRealDe, fechaPlanDe y planesHechosDe no la miran); anterior al día
      if ('resto' in pt && (pt.resto !== true || !(pt.de < r))) err.push(`«corrida_s1.reparto» ${r} ${pt.de}: «resto» solo true y en una parte de una fecha de plan anterior al día`);
      if (propio && pt.resto !== true) err.push(`«corrida_s1.reparto» ${r}: con de = el propio día, todas sus partes son piezas sueltas (resto: true; lo suyo sale de su plantilla nativa)`);
      for (const [id, m] of Object.entries(pt.bloques)) {
        if (!/^[a-z][a-z0-9-]*$/.test(id)) { err.push(`«corrida_s1.reparto» ${r} ${pt.de}: id de bloque «${id}» no válido`); continue; }
        // v7.00d (mar 1-dic-2026): TRAMOS = el bloque partido en trozos de su hora de PLAN, cada uno con su desfase: [{ desde, hasta, desfase }] (la mañana ENCAPS
        //   4/21, 285′, entre el sáb 5 y el dom 6-dic); la cobertura entera y el orden, en comprobarTramos
        if (Array.isArray(m)) {
          if (!m.length) err.push(`«corrida_s1.reparto» ${r} ${pt.de}: bloque «${id}» con una lista de tramos vacía`);
          for (const t of m) {
            const ok = t && typeof t === 'object' && /^\d\d:\d\d$/.test(t.desde) && /^\d\d:\d\d$/.test(t.hasta) && hm(t.desde) < hm(t.hasta) && hm(t.desde) % 5 === 0 && hm(t.hasta) % 5 === 0 && desfOk(t.desfase)
              && Object.keys(t).every((k) => ['desde', 'hasta', 'desfase', 'que'].includes(k)) && (!('que' in t) || (typeof t.que === 'string' && t.que));
            if (!ok) err.push(`«corrida_s1.reparto» ${r} ${pt.de}: bloque «${id}», tramo ${JSON.stringify(t)} inválido ({ desde, hasta: HH:MM de PLAN múltiplos de 5, desde < hasta; desfase múltiplo de 5, |·| ≤ 15 h; que opcional })`);
            else if (hm(t.desde) + t.desfase < 0 || hm(t.hasta) + t.desfase > 24 * 60) err.push(`«corrida_s1.reparto» ${r} ${pt.de}: bloque «${id}», el tramo ${t.desde}-${t.hasta} con desfase ${t.desfase} sale del día`);
          }
        } else if (!desfOk(m)) err.push(`«corrida_s1.reparto» ${r} ${pt.de}: bloque «${id}» con desfase ${m} (minutos enteros, múltiplo de 5, |·| ≤ 15 h; o una lista de tramos)`);
      }
    }
    if (!propio && !x.partes.some((pt) => pt.de === x.de)) err.push(`«corrida_s1.reparto» ${r}: ninguna parte es del día repartido ${x.de}`);
    // v6.06a: título y nota opcionales del día de reparto (si faltan, plantillasV6 usa los textos de la v6.04a)
    for (const k of ['titulo', 'nota']) if (k in x && typeof x[k] !== 'string') err.push(`«corrida_s1.reparto» ${r}: «${k}» debe ser texto`);
    // v7.00a (lun 30-nov-2026, chat de plan): «ship_hora» opcional = el SHIP del vibecoding de ESE domingo va A HORA FIJA («HH:MM-HH:MM»; shipHoraDe), no flexible
    //   (dom 6-dic: 14:45-16:45, la mañana es la ENCAPS 5/21 del vie 4 y a las 14:15 hay un compromiso). Solo un domingo cuyo reparto lleva el bloque 'pc', dentro
    //   de la ventana fija del domingo. Lo leen rutinaGuia (guías del SHIP y textos que lo nombran), plantillasV6 (bloque PC con hora) y journal_hoy.js (cabecera).
    if ('ship_hora' in x) {
      const mm = typeof x.ship_hora === 'string' ? /^((?:[01]\d|2[0-3]):[0-5]\d)-((?:[01]\d|2[0-3]):[0-5]\d)$/.exec(x.ship_hora) : null;
      if (!mm || !(hm(mm[1]) < hm(mm[2]))) err.push(`«corrida_s1.reparto» ${r}: «ship_hora» ${JSON.stringify(x.ship_hora)} debe ser «HH:MM-HH:MM» (inicio < fin)`);
      else if (wd(r) !== 0) err.push(`«corrida_s1.reparto» ${r}: «ship_hora» solo en un domingo (el SHIP del vibecoding es el domingo)`);
      else if (!x.partes.some((pt) => pt && pt.bloques && Object.prototype.hasOwnProperty.call(pt.bloques, 'pc'))) err.push(`«corrida_s1.reparto» ${r}: «ship_hora» sin el bloque 'pc' en ninguna de sus partes`);
      else if (!VENTANAS_FINDE[0].some(([i, f2]) => hm(mm[1]) >= hm(i) && hm(mm[2]) <= hm(f2))) err.push(`«corrida_s1.reparto» ${r}: «ship_hora» ${x.ship_hora} fuera de las ventanas fijas del domingo (${VENTANAS_FINDE[0].map((y) => y.join('-')).join(' · ')})`);
    }
  }
  if (!err.length) err.push(...comprobarTramos(c));
  return err;
}
/**
 * v7.00d (mar 1-dic-2026, orden de Joseph «todo inicia a partir de mañana; los temas que faltan, en este sábado y domingo»): TRAMOS de un bloque repartido
 * (corrida_s1.reparto[r].partes[].bloques[id] = [{ desde, hasta, desfase, que? }], horas de PLAN). Todos los tramos de la misma fecha de plan y el mismo bloque,
 * en todos los días del reparto, forman UNA lista: en orden de hora de plan, sin huecos ni solapes (la mañana ENCAPS entera, 285′: la cobertura de punta a punta
 * la comprueba sim_plantilla_dia contra la plantilla de esa fecha de plan) y en orden de hora REAL (el tramo k va antes que el k+1). Un bloque con tramos no
 * puede ir además entero (desfase de número) en otro día. Devuelve la lista de errores.
 */
function comprobarTramos(c) {
  const err = [], porBloque = new Map(), enteros = new Set();
  for (const [r, x] of Object.entries(c.reparto || {})) for (const pt of x.partes || []) for (const [id, m] of Object.entries(pt.bloques || {})) {
    const k = `${pt.de}|${id}`;
    if (Array.isArray(m)) { if (!porBloque.has(k)) porBloque.set(k, []); for (const t of m) porBloque.get(k).push({ r, ...t }); } else enteros.add(k);
  }
  for (const [k, ts] of porBloque) {
    const [de, id] = k.split('|');
    if (enteros.has(k)) err.push(`«corrida_s1.reparto»: el bloque «${id}» del ${de} va entero en un día y en tramos en otro`);
    const s = [...ts].sort((a, b) => hm(a.desde) - hm(b.desde));
    for (let i = 1; i < s.length; i++) {
      if (s[i].desde !== s[i - 1].hasta) err.push(`«corrida_s1.reparto»: el bloque «${id}» del ${de} tiene un hueco o un solape entre sus tramos ${s[i - 1].desde}-${s[i - 1].hasta} y ${s[i].desde}-${s[i].hasta}`);
      const a = `${s[i - 1].r} ${String(hm(s[i - 1].desde) + s[i - 1].desfase).padStart(4, '0')}`, b = `${s[i].r} ${String(hm(s[i].desde) + s[i].desfase).padStart(4, '0')}`;
      if (!(a < b)) err.push(`«corrida_s1.reparto»: el bloque «${id}» del ${de}: el tramo ${s[i].desde}-${s[i].hasta} va antes (día real y hora) que el ${s[i - 1].desde}-${s[i - 1].hasta}`);
    }
  }
  return err;
}
/** v7.00d · tramos de un bloque repartido (fecha de plan `de`, id de bloque `id`) en todos los días del reparto, en orden: [{ real, desde, hasta, desfase, que, k, n }]. */
const tramosRepartoDe = (de, id, F = fechasPorDefecto()) => {
  const out = [];
  for (const [r, x] of Object.entries(((F.corrida_s1 || {}).reparto) || {})) for (const pt of x.partes || []) if (pt.de === de && Array.isArray((pt.bloques || {})[id])) for (const t of pt.bloques[id]) out.push({ real: r, ...t });
  out.sort((a, b) => hm(a.desde) - hm(b.desde));
  return out.map((t, i) => ({ ...t, k: i + 1, n: out.length }));
};
/** v6.10 · ventanas fijas de estudio del fin de semana: sáb (gimnasio 08:30-14:00 y baile 17:00-20:00) y dom (baile desde las 17:00; el día
 *  empieza a las 05:00 porque el sábado acaba a las 22:00). La rutina personal 05:45-07:15 queda fuera de ambas. */
const VENTANAS_FINDE = { 6: [['04:15', '05:45'], ['07:15', '08:25'], ['14:00', '17:00'], ['21:00', '22:00']], 0: [['04:15', '05:45'], ['07:15', '17:15']] }; // v7.06: el domingo, desde las 04:15 (dom 27-dic, Joseph ya está en pie con el ENCAPS de las 04:15) y hasta las 17:15 (el MIR de las 16:15; la práctica de baile empieza a las 17:15)
/** v7.07 (mié 23-dic-2026) · Business del dom 27-dic en AUDIO y opcional, en el viaje de vuelta del baile (19:30-19:55): sin pantalla, así que no es una ventana de estudio. */
const VENTANA_AUDIO_DOM = { business: [['18:55', '20:30']] };
const hm = (t) => { const m = /^(\d{2}):(\d{2})$/.exec(t); return m ? +m[1] * 60 + +m[2] : NaN; };
/** v6.10w · franja «HH:MM-HH:MM» y fecha de PLAN de una entrada de corrida_s1.extra (texto = la propia fecha; { hora, plan } = la fecha de plan que hace). */
const extraNorm = (v, dia) => (typeof v === 'string' ? { hora: v, plan: dia } : v && typeof v === 'object' && !Array.isArray(v) ? { hora: v.hora, plan: v.plan || dia } : { hora: null, plan: dia });
/** v6.10w · gemelo node de extraCorridaDe del .ts: [{ frente, ini, fin, plan }] por hora. */
const extraListaDe = (s, F = fechasPorDefecto()) => Object.entries(((F.corrida_s1 || {}).extra || {})[s] || {})
  .map(([frente, v]) => { const n = extraNorm(v, s); const [ini, fin] = String(n.hora).split('-'); return { frente, ini, fin, plan: n.plan }; })
  .sort((a, b) => (a.ini < b.ini ? -1 : a.ini > b.ini ? 1 : 0));
/** v6.10w · HÁBILES EXTRA de fin de semana de un frente para los GENERADORES (trabajan con fechas de plan): Map(fecha de plan de fin de semana → franja
 *  real «HH:MM-HH:MM») de las entradas de corrida_s1.extra de ese frente. Una entrada de texto hace la fila de su propia fecha; { hora, plan } la de `plan`
 *  (el sáb 2-ene sigue siendo hábil extra de MIR, AURUM, LIVIANO, Business y ENCAPS porque el dom 3-ene / lun 4-ene hacen su fila; la entrada del sáb 2-ene
 *  con plan jue 31-dic no añade nada: el 31-dic ya es hábil). */
const extraHabilesDe = (frente, F = fechasPorDefecto()) => {
  const out = new Map();
  for (const d of Object.keys(((F.corrida_s1 || {}).extra) || {}).sort()) for (const x of extraListaDe(d, F)) if (x.frente === frente && [0, 6].includes(wd(x.plan))) out.set(x.plan, `${x.ini}-${x.fin}`);
  return new Map([...out].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
};
/** v6.10w · ventana del lunes del RE-SCAN (1.er día de la intensiva ENCAPS: bloque de 285′ con 135′ de contenido, 07:15-09:30): la holgura que el plan
 *  del jue 31-dic usa entre semana (corrida_s1.extra en un L-V solo ese día y dentro de esta ventana). */
const VENTANA_RESCAN = [['09:45', '12:00']];
/** v6.12 · ventana de un SÁBADO HÁBIL (corrida_s1.sabado_habil): el día entero, como un L-V (04:15-20:30; sin gimnasio ni baile ese día). */
const VENTANA_SABADO_HABIL = [['04:15', '20:30']];
/** v7.05e · ventanas de un SÁBADO SIN GIMNASIO (corrida_s1.sin_gimnasio: sáb 26-dic-2026): las del sábado con la mañana libre (07:15-17:00); el baile y la
 *  rutina 05:45-07:15 siguen. */
const VENTANA_SABADO_SIN_GYM = [['04:15', '05:45'], ['07:15', '17:00'], ['21:00', '22:00']];
/** v7.00b · ventana de un L-V de la SEMANA CORRIDA (día del alias global) para un bloque extra a hora fija: el día de estudio sin la rutina de la mañana
 *  (05:45-07:15) y nada después de las 20:30 (0 pantallas); que no pise otro bloque con hora lo comprueba sim_plantilla_dia (controlExtra). */
const VENTANA_LV_CORRIDA = [['04:15', '05:45'], ['07:15', '20:30']];
/** v6.10 · `corrida_s1.extra` = { día de fin de semana: { frente: 'HH:MM-HH:MM' } }: el día que cada plan recupera, a hora fija, el día perdido.
 *  v6.10w (dom 22-nov): el valor también puede ser { hora: 'HH:MM-HH:MM', plan: fecha de PLAN } = ese día real hace, a esa hora, la fila de ese frente
 *  de otra fecha de plan (sáb 2-ene = el plan del jue 31-dic, que no tiene día real; dom 3-ene = el del sáb 2-ene); fechaPlanDe / fechaRealDe lo
 *  traducen por frente. Un L-V solo vale el lunes del RE-SCAN (encaps.intensiva_desde) dentro de VENTANA_RESCAN · v7.00b: o un L-V de la semana corrida
 *  (día del alias global), solo con { hora, plan } y dentro de VENTANA_LV_CORRIDA. */
function comprobarExtra(c, F) {
  const err = [];
  const x = c.extra;
  if (!x || typeof x !== 'object' || Array.isArray(x)) return ['«corrida_s1.extra» debe ser un objeto { día: { frente: «HH:MM-HH:MM» } }'];
  const sin = new Set(c.sin_sesion || []), skip = new Set((F && F.skip) || []), prot = new Set(((F && F.protegidos) || []).map((p) => p.fecha));
  const planesExtra = new Map(); // v6.10w: «frente|fecha de plan» → día real (ninguna fecha de plan de un frente se hace dos veces)
  for (const [d, fr] of Object.entries(x)) {
    if (!esISO(d)) { err.push(`«corrida_s1.extra» ${d}: fecha inválida`); continue; }
    const w = wd(d);
    const rescan = !!(F && F.encaps && d === F.encaps.intensiva_desde && w >= 1 && w <= 5); // v6.10w
    // v7.00b (lun 30-nov): un L-V de la SEMANA CORRIDA (día del alias global: mié 2-dic) admite un bloque extra a hora fija, solo con { hora, plan }
    const lvCorr = w >= 1 && w <= 5 && !rescan && !!(c.alias || {})[d];
    if (w !== 0 && w !== 6 && !rescan && !lvCorr) err.push(`«corrida_s1.extra» ${d}: no es sábado ni domingo (ni el lunes del RE-SCAN ni un L-V del alias global)`);
    if (skip.has(d) || prot.has(d)) err.push(`«corrida_s1.extra» ${d}: es SKIP o protegido`);
    if (sin.has(d)) err.push(`«corrida_s1.extra» ${d}: es un día sin sesión`);
    if (!fr || typeof fr !== 'object' || Array.isArray(fr) || !Object.keys(fr).length) { err.push(`«corrida_s1.extra» ${d}: { frente: franja } vacío o inválido`); continue; }
    const tramos = [];
    for (const [k, v] of Object.entries(fr)) {
      if (!(k in BLOQUES_POR_FRENTE)) err.push(`«corrida_s1.extra» ${d}: frente «${k}» no está en BLOQUES_POR_FRENTE`);
      // v7.00b: en un L-V, la fila de OTRA fecha de plan (anterior): su propia fila ya la hace el bloque del día
      if (lvCorr && !(v && typeof v === 'object' && !Array.isArray(v))) err.push(`«corrida_s1.extra» ${d} ${k}: en un L-V de la semana corrida solo { hora, plan } (la fila de otra fecha de plan)`);
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const kk of Object.keys(v)) if (!['hora', 'plan'].includes(kk)) err.push(`«corrida_s1.extra» ${d} ${k}: clave no prevista «${kk}» (solo hora y plan)`);
        if (!esISO(v.plan) || !(v.plan < d)) err.push(`«corrida_s1.extra» ${d} ${k}: plan «${v.plan}» inválido (fecha de plan anterior al día)`);
        const ya = planesExtra.get(`${k}|${v.plan}`);
        if (ya) err.push(`«corrida_s1.extra» ${d} ${k}: la fecha de plan ${v.plan} ya la hace el ${ya}`);
        planesExtra.set(`${k}|${v.plan}`, d);
      }
      const hv = extraNorm(v, d).hora;
      const m = typeof hv === 'string' ? /^(\d{2}:\d{2})-(\d{2}:\d{2})$/.exec(hv) : null;
      const a = m ? hm(m[1]) : NaN, b = m ? hm(m[2]) : NaN;
      if (!m || !(a < b)) { err.push(`«corrida_s1.extra» ${d} ${k}: franja «${hv}» inválida (HH:MM-HH:MM)`); continue; }
      const habil = Array.isArray(c.sabado_habil) && c.sabado_habil.includes(d); // v6.12
      const sinGym = Array.isArray(c.sin_gimnasio) && c.sin_gimnasio.includes(d); // v7.05e
      const ven = rescan ? VENTANA_RESCAN : lvCorr ? VENTANA_LV_CORRIDA : habil ? VENTANA_SABADO_HABIL : sinGym ? VENTANA_SABADO_SIN_GYM : [...(VENTANAS_FINDE[w] || []), ...(w === 0 ? VENTANA_AUDIO_DOM[k] || [] : [])];
      if (!ven.some(([i, f2]) => a >= hm(i) && b <= hm(f2))) err.push(`«corrida_s1.extra» ${d} ${k}: ${hv} fuera de las ventanas fijas del ${rescan ? 'lunes del RE-SCAN' : lvCorr ? 'L-V de la semana corrida' : w === 6 ? 'sábado' : 'domingo'} (${ven.map((y) => y.join('-')).join(' · ')})`);
      tramos.push([a, b, k]);
    }
    tramos.sort((p, q) => p[0] - q[0]);
    for (let i = 1; i < tramos.length; i++) if (tramos[i][0] < tramos[i - 1][1]) err.push(`«corrida_s1.extra» ${d}: ${tramos[i - 1][2]} y ${tramos[i][2]} se solapan`);
  }
  return err;
}
/**
 * v6.10q (jue 19-nov-2026) · v6.10y (lun 23-nov-2026, vuelve): `corrida_s1.alias_frente` = { frente: { decidido, motivo, alias, en_ship? } } → un alias
 * PROPIO de un frente que manda sobre el alias global en la consulta de ESE frente (fechaPlanDe / fechaRealDe con `frente`); los demás frentes siguen con el
 * global. `alias` = día real L-V (un día del alias global) → fecha de plan (hacia atrás) · `en_ship` = domingo → fecha de plan (o lista de fechas de plan, en
 * orden) de los pasos que absorbe el SHIP de ese domingo (van PRIMERO dentro de él, en ese orden; solo vibecoding) · `sin_sesion` (opcional) = días reales L-V
 * del alias global en que ESE frente no tiene sesión (su fecha de plan la hace otro día real del alias propio; los demás frentes siguen ese día). Ninguna fecha
 * de plan se repite dentro del alias propio.
 * v7.00b (lun 30-nov-2026): `alias` admite día real = fecha de plan (ese día el frente no corre: hace su propia fila, aunque el alias global corra a los demás) ·
 * `huecos` (opcional) = fechas de plan del frente cuyo bloque es un HUECO LIBRE sin contenido (Research en suspenso) que cede su franja: se quedan sin día real a
 * propósito. Cada una es la fecha de plan del alias global de un día real en que ESTE frente no la hace (sin_sesion, o alias propio a otra fecha) y nada más la
 * hace (en_ship, corrida_s1.extra); sim_plantilla_dia comprueba que su bloque, en la plantilla de esa fecha de plan, es de verdad un hueco libre.
 */
// v7.00 (28-nov-2026): sin `corrida_s1.config_anki` (v6.11: la configuración del Anki USMLE que no se hizo su día real y adónde iba cada parte; con el rebase
//   nativo la configuración es el preset «APEX USMLE» del lun 30-nov 05:00, en su día; la clave ya no se admite).
/** en_ship normalizado: la fecha de plan o la lista de fechas de plan de un domingo → lista (en su orden). */
const enShipLista = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
function comprobarAliasFrente(c) {
  const err = [];
  const x = c.alias_frente;
  if (!x || typeof x !== 'object' || Array.isArray(x)) return ['«corrida_s1.alias_frente» debe ser un objeto { frente: { decidido, motivo, alias, en_ship?, sin_sesion?, huecos? } }'];
  const sin = new Set(c.sin_sesion || []);
  for (const [fr, a] of Object.entries(x)) {
    const q = `«corrida_s1.alias_frente.${fr}»`;
    if (!(fr in BLOQUES_POR_FRENTE)) err.push(`${q}: frente no está en BLOQUES_POR_FRENTE`);
    if (!a || typeof a !== 'object' || Array.isArray(a)) { err.push(`${q}: debe ser un objeto`); continue; }
    for (const k of Object.keys(a)) if (!['decidido', 'motivo', 'alias', 'en_ship', 'sin_sesion', 'huecos'].includes(k)) err.push(`${q}: clave no prevista «${k}»`); // v7.00b: + huecos
    if (!esISO(a.decidido) || typeof a.motivo !== 'string' || !a.motivo) err.push(`${q}: decidido (fecha) y motivo (texto)`);
    if (!a.alias || typeof a.alias !== 'object' || Array.isArray(a.alias)) { err.push(`${q}.alias: { día real: fecha de plan }`); continue; }
    // v6.11 (mar 24-nov): días reales del alias global sin sesión de ESTE frente (el vibecoding del mar 24: el paso 1 de S1 va el mié 25)
    if ('sin_sesion' in a) {
      if (!Array.isArray(a.sin_sesion) || !a.sin_sesion.every(esISO)) err.push(`${q}.sin_sesion: lista de fechas`);
      else for (const r of a.sin_sesion) {
        if (wd(r) === 0 || wd(r) === 6) err.push(`${q}.sin_sesion ${r}: el día real debe ser L-V`);
        if (!((c.alias || {})[r])) err.push(`${q}.sin_sesion ${r}: debe ser un día del alias global (corrida_s1.alias): plantillasV6 solo lo aplica ahí`);
        if (a.alias[r]) err.push(`${q}.sin_sesion ${r}: también está en su alias`);
      }
    }
    const planes = new Set();
    for (const [r, de] of Object.entries(a.alias)) {
      // v7.00b: = r vale (ese día el frente no corre: hace su propia fila); hacia adelante, no
      if (!esISO(r) || !esISO(de) || !(de <= r)) err.push(`${q}.alias ${r} → ${de}: fechas inválidas o hacia adelante`);
      if (de === ((c.alias || {})[r])) err.push(`${q}.alias ${r} → ${de}: es la misma fecha de plan del alias global (sobra)`);
      if (wd(r) === 0 || wd(r) === 6) err.push(`${q}.alias ${r}: el día real debe ser L-V (un domingo va en en_ship)`);
      if (sin.has(r)) err.push(`${q}.alias ${r}: es un día sin sesión`);
      // plantillasV6 (Home y export del Calendar) aplica el alias propio SOLO en un día de alias global (rama c.tipo === 'alias'); fechaPlanDe / fechaRealDe
      //   (journal, hub, corridaTexto) en cualquier día → fuera de ahí se desincronizarían
      if (!((c.alias || {})[r])) err.push(`${q}.alias ${r}: debe ser un día del alias global (corrida_s1.alias): plantillasV6 solo lo aplica ahí`);
      if (planes.has(de)) err.push(`${q}.alias: la fecha de plan ${de} se repite`);
      planes.add(de);
    }
    if ('en_ship' in a) {
      if (fr !== 'vibecoding') err.push(`${q}.en_ship: solo el vibecoding tiene SHIP`);
      if (!a.en_ship || typeof a.en_ship !== 'object' || Array.isArray(a.en_ship)) err.push(`${q}.en_ship: { domingo: fecha de plan o [fechas de plan] }`);
      else for (const [dom, v] of Object.entries(a.en_ship)) {
        const ds = enShipLista(v);
        if (!ds.length) err.push(`${q}.en_ship ${dom}: lista vacía`);
        if (sin.has(dom)) err.push(`${q}.en_ship ${dom}: es un día sin sesión`);
        ds.forEach((de, i) => {
          if (!esISO(dom) || wd(dom) !== 0 || !esISO(de) || !(de < dom)) err.push(`${q}.en_ship ${dom} → ${de}: el día real debe ser un domingo posterior a la fecha de plan`);
          if (i && !(de > ds[i - 1])) err.push(`${q}.en_ship ${dom}: las fechas de plan van en orden (${ds[i - 1]} → ${de})`);
          if (planes.has(de)) err.push(`${q}.en_ship: la fecha de plan ${de} ya está en el alias`);
          planes.add(de);
        });
      }
    }
    // v7.00b (lun 30-nov-2026): HUECOS LIBRES que ceden su franja (Research en suspenso: mar 1 y jue 3-dic de plan) → sin día real a propósito
    if ('huecos' in a) {
      if (!Array.isArray(a.huecos) || !a.huecos.length || !a.huecos.every(esISO) || new Set(a.huecos).size !== a.huecos.length) err.push(`${q}.huecos: lista no vacía de fechas, sin repetir`);
      else for (const h of a.huecos) {
        const r = Object.keys(c.alias || {}).find((k) => c.alias[k] === h);
        // v7.00d (mar 1-dic-2026): o la fecha de plan REPARTIDA de un fin de semana (una parte que no es pieza suelta) cuyo reparto no lleva ningún bloque de este frente
        //   (el Research en suspenso del jue 3-dic de plan: sus días van al sáb 5 y al dom 6 sin su hueco)
        const partesH = Object.values(c.reparto || {}).flatMap((x) => (x.partes || []).filter((p) => p && p.de === h && !p.resto));
        if (!r && partesH.length) {
          const ids = BLOQUES_POR_FRENTE[fr] || [];
          if (Object.values(c.reparto || {}).some((x) => (x.partes || []).some((p) => p && p.de === h && Object.keys(p.bloques || {}).some((id) => ids.includes(id))))) err.push(`${q}.huecos ${h}: el reparto de esa fecha de plan lleva un bloque de este frente`);
        } else if (!r) { err.push(`${q}.huecos ${h}: debe ser la fecha de plan del alias global de algún día real (o la de una parte de un reparto)`); continue; }
        else if (!(a.sin_sesion || []).includes(r) && !(a.alias[r] && a.alias[r] !== h)) err.push(`${q}.huecos ${h}: el ${r} (alias global → ${h}) aún la hace este frente: ponlo en su sin_sesion o dale otra fecha en su alias propio`);
        if (planes.has(h)) err.push(`${q}.huecos ${h}: la hace el alias propio o un SHIP`);
        for (const [d, xs] of Object.entries(c.extra || {})) { const v = (xs || {})[fr]; if (v && extraNorm(v, d).plan === h) err.push(`${q}.huecos ${h}: la hace corrida_s1.extra del ${d}`); }
      }
    }
  }
  return err;
}
/** v7.00b · ¿es `plan` un HUECO LIBRE de `frente` que cede su franja (corrida_s1.alias_frente[frente].huecos)? → sin día real a propósito. */
const huecoDe = (plan, F, frente) => !!(frente && F.corrida_s1 && F.corrida_s1.alias_frente && F.corrida_s1.alias_frente[frente] && (F.corrida_s1.alias_frente[frente].huecos || []).includes(plan));
/**
 * v7.00a (lun 30-nov-2026, orden de Joseph «lo del viernes para el sábado y el domingo … no modifiques otras fechas»): `corrida_s1.recortes` =
 * { fecha de PLAN repartida: { frentes, motivo } } → los frentes cuyo bloque de esa fecha de plan NO cabe en ninguna parte del reparto del fin de semana y
 * tampoco puede ir después (nada se re-fecha). Esa fila no tiene día real: fechaRealDe la devuelve tal cual (no el sábado o el domingo del reparto) y
 * comprobarPorFrente no la pide. Validación: la fecha es la `de` de un reparto o de una de sus partes (lo propio del sábado o el domingo que ese día deja
 * fuera: el SYNAPSE del sáb 5) · frentes de FRENTES_CORRIDA, sin repetir · ningún frente recortado tiene su
 * bloque PRINCIPAL en una parte de esa fecha (ni, el vibecoding, un SHIP que absorba ese paso) · motivo de texto.
 */
function comprobarRecortes(c) {
  const err = [], x = c.recortes;
  if (!x || typeof x !== 'object' || Array.isArray(x)) return ['«corrida_s1.recortes» debe ser un objeto { fecha de plan: { frentes, motivo } }'];
  // la fecha repartida (vie 4) o la de una parte de un día de reparto (el propio sábado o domingo: lo suyo que ese día deja fuera, p. ej. el SYNAPSE del sáb 5)
  const des = new Set(Object.values(c.reparto || {}).flatMap((r) => [r && r.de, ...((r && r.partes) || []).map((p) => p && p.de)]));
  for (const [d, v] of Object.entries(x)) {
    const q = `«corrida_s1.recortes» ${d}`;
    if (!esISO(d) || !des.has(d)) err.push(`${q}: debe ser la fecha de plan de una parte de un día de corrida_s1.reparto`);
    if (!v || typeof v !== 'object' || Array.isArray(v)) { err.push(`${q}: { frentes, motivo }`); continue; }
    for (const k of Object.keys(v)) if (!['frentes', 'motivo'].includes(k)) err.push(`${q}: clave no prevista «${k}»`);
    if (typeof v.motivo !== 'string' || !v.motivo) err.push(`${q}: motivo (texto)`);
    if (!Array.isArray(v.frentes) || !v.frentes.length || new Set(v.frentes).size !== v.frentes.length) { err.push(`${q}: frentes = lista no vacía y sin repetir`); continue; }
    for (const fr of v.frentes) {
      // v7.00d (mar 1-dic-2026): + 'usmle' (la sesión de mantenimiento 2/18 del jue 3 de plan y el Anki de las 05:00 de los días repartidos, que no caben en el fin de
      //   semana): no entra en el orden por frente (comprobarPorFrente), pero su fila recortada no tiene día real (fechaRealDe la devuelve tal cual)
      if (!FRENTES_CORRIDA.includes(fr) && fr !== 'usmle') err.push(`${q}: frente «${fr}» no está en FRENTES_CORRIDA (ni es usmle)`);
      const pri = PRINCIPAL_POR_FRENTE[fr] || [];
      for (const [r, rp] of Object.entries(c.reparto || {})) for (const p of rp.partes || []) if (p.de === d && Object.keys(p.bloques || {}).some((id) => pri.includes(id))) err.push(`${q}: ${fr} está recortado y el ${r} lleva su bloque de esa fecha de plan`);
      if (enShipLista(Object.values(((c.alias_frente || {})[fr] || {}).en_ship || {}).flat()).includes(d)) err.push(`${q}: ${fr} está recortado y un SHIP absorbe ese paso (alias_frente.${fr}.en_ship)`);
      // v7.00b: ni lo hace su alias propio (alias_frente[fr].alias: LIVIANO vie 4 = su plan del vie 4) ni un bloque extra (corrida_s1.extra)
      for (const [r, de] of Object.entries((((c.alias_frente || {})[fr] || {}).alias) || {})) if (de === d) err.push(`${q}: ${fr} está recortado y su alias propio lo hace el ${r} (alias_frente.${fr}.alias)`);
      for (const [dd, xs] of Object.entries(c.extra || {})) { const v = (xs || {})[fr]; if (v && extraNorm(v, dd).plan === d) err.push(`${q}: ${fr} está recortado y corrida_s1.extra lo hace el ${dd}`); }
    }
  }
  return err;
}
/** v7.00a · ¿está recortada la fila de `frente` con fecha de plan `plan` (corrida_s1.recortes)? */
const recortadaDe = (plan, F, frente) => !!(frente && F.corrida_s1 && F.corrida_s1.recortes && F.corrida_s1.recortes[plan] && (F.corrida_s1.recortes[plan].frentes || []).includes(frente));
/**
 * v6.10d (mié 18-nov-2026): días SIN SESIÓN cuyo PLAN se pierde, para los GENERADORES (trabajan con fechas de PLAN): corrida_s1.sin_sesion menos
 * las fechas de plan que un alias o un reparto hace otro día real. Con la v6.10d el mié 18-nov es sin sesión para la app (día real) pero su plan
 * se hace el jue 19 (alias) → no es un día perdido del plan: los generadores no lo tratan como SKIP ni como descanso (si no, todo correría dos días).
 */
function sinSesionPlan(F = fechasPorDefecto()) {
  const c = F.corrida_s1 || {};
  const llevadas = new Set([...Object.values(c.alias || {}), ...Object.values(c.reparto || {}).flatMap((x) => ((x && x.partes) || []).map((p) => p.de))]);
  return (c.sin_sesion || []).filter((d) => !llevadas.has(d));
}
/**
 * v6.10d: último corrimiento que RE-FECHA el plan (bitácora `corrimientos`): se saltan los que solo añaden un alias (sus `perdidos` son fechas de plan
 * que otro día real hace). Lo que recupera el sáb 2-ene (corrida_s1.extra) sigue siendo el mar 17 de la v6.10, no el mié 18 de la v6.10d.
 */
function corrimientoRefecha(F = fechasPorDefecto()) {
  const llevadas = new Set(Object.values((F.corrida_s1 && F.corrida_s1.alias) || {}));
  return [...(F.corrimientos || [])].reverse().find((x) => !(x.perdidos || []).length || !x.perdidos.every((d) => llevadas.has(d))) || null;
}
/** v6.11 fase 2 (lun 23-nov-2026) · frentes cuyas filas de plan mueve corrida_s1 (alias global, alias_frente y extra { hora, plan }). */
const FRENTES_CORRIDA = ['encaps', 'synapse', 'vibecoding', 'business', 'research-derma', 'mir', 'aurum', 'liviano'];
/** v6.11 fase 2 · filas de plan que el PROPIO generador del frente hace otro día (fuera de corrida_s1): las CADENAS del SYNAPSE (gen_synapse_plan.js ›
 *  CADENAS_V610W: la 1.ª fila de una cadena no tiene día real y su contenido lo hace la fila siguiente) y la semana deload S7 del vibecoding (gen_vibecoding_plan.js
 *  la reparte por capacidad desde el sáb 2-ene). { frente: { fecha de plan: { real (el día en que empieza), como } } }; gen_synapse_plan.js comprueba que sus
 *  cadenas son estas. */
// v6.11 (mar 24-nov-2026, orden de Joseph «hoy solo ENCAPS»): + la fila del lun 23-nov del SYNAPSE (el mar 24 no tuvo SYNAPSE y su alias propio corre un día:
//   mié 25 = mié 18 … vie 27 = vie 20) = cadena «mar 24»: su contenido lo hace la sesión del sáb 28-nov 21:00 (y la del sáb 28, el dom 29 05:00; gen_synapse_plan.js)
// v7.00 (28-nov-2026, rebase nativo): VACÍO — sin alias ni días extra no hay cadenas del SYNAPSE ni semana deload del vibecoding repartida fuera de su día
//   (las de la v6.11: synapse 23-nov · 1-dic · 31-dic y vibecoding 31-dic). El mecanismo sigue (gen_synapse_plan.js comprueba que sus cadenas son estas).
const FILAS_FUERA_CORRIDA = {};
/** v6.11 fase 2 · fechas de PLAN que hace cada día real para un `frente`: Map(fecha de plan → [{ real, mueve }]) con el alias global (o el alias_frente de ese
 *  día real), el SHIP que absorbe un paso (en_ship), los días extra de ese frente y FILAS_FUERA_CORRIDA. `mueve` = la fila va a un día que no es el suyo (las
 *  entradas de texto de corrida_s1.extra hacen la fila de su propio fin de semana). */
function planesHechosDe(F, frente) {
  const c = F.corrida_s1 || {}, al = c.alias || {}, af = (c.alias_frente || {})[frente];
  const out = new Map();
  const put = (p, real, mueve) => { if (!out.has(p)) out.set(p, []); out.get(p).push({ real, mueve }); };
  const sinF = new Set((af && af.sin_sesion) || []); // v6.11 (mar 24-nov): ese día real no hace ninguna fila de este frente
  for (const [r, de] of Object.entries(al)) if (!sinF.has(r)) put((af && af.alias[r]) || de, r, true);
  if (af) for (const [r, v] of Object.entries(af.en_ship || {})) for (const de of enShipLista(v)) put(de, r, true);
  for (const d of Object.keys(c.extra || {})) for (const x of extraListaDe(d, F)) if (x.frente === frente) put(x.plan, d, x.plan !== d);
  for (const [p, x] of Object.entries(FILAS_FUERA_CORRIDA[frente] || {})) put(p, x.real, true);
  // v7.01n (lun 7-dic-2026): un SÁBADO HÁBIL hace el plan que el alias global deja sin día en los frentes SIN alias propio (bloquesSabadoHabil de plantillasV6)
  if (!af) for (const s of c.sabado_habil || []) { const p = planSabadoHabilDe(s, F); if (p && !(out.get(p) || []).some((y) => y.real === s)) put(p, s, true); }
  // v7.00a (lun 30-nov-2026): el REPARTO del fin de semana hace la fecha de plan repartida de los frentes con un bloque suyo en una parte de otro día; una vez por
  //   frente, en su día real (fechaRealDe: el del bloque PRINCIPAL si lo hay; el ENCAPS del vie 4 va el sáb 5 —mini-sim y 18:00— y el dom 6 —la mañana—)
  const ids = BLOQUES_POR_FRENTE[frente] || [];
  for (const [r, x] of Object.entries(c.reparto || {})) for (const p of x.partes || []) {
    // v7.00d: una PIEZA SUELTA (resto) no hace la fecha de plan: su día real es otro
    if (p.resto || p.de === r || !Object.keys(p.bloques || {}).some((id) => ids.includes(id))) continue;
    if (fechaRealDe(p.de, F, frente) === r && !(out.get(p.de) || []).some((y) => y.real === r)) put(p.de, r, true);
  }
  return out;
}
/**
 * v6.11 (lun 23-nov-2026): fechas de PLAN que se quedan SIN DÍA REAL (ningún día real las hace): hábiles L-V de plan (sin SKIP ni feriado) entre la 1.ª fecha de
 * plan del alias y su último día real que nadie hace. v6.11 fase 2: por FRENTE (`frente`: alias global o alias_frente, en_ship, extra de ese frente y
 * FILAS_FUERA_CORRIDA); sin frente, la unión de los de FRENTES_CORRIDA. Con la v6.11 fase 2: ninguna (el plan del mié 30-dic tiene día en cada frente).
 */
function planesSinDia(F = fechasPorDefecto(), frente) {
  if (!frente) return [...new Set(FRENTES_CORRIDA.flatMap((fr) => planesSinDia(F, fr)))].sort();
  const c = F.corrida_s1 || {}; const al = c.alias || {};
  const vals = Object.values(al).sort(), keys = Object.keys(al).sort();
  if (!vals.length) return [];
  const hechas = planesHechosDe(F, frente), skip = new Set(F.skip || []), fer = new Set(F.feriados || []);
  const out = [];
  // v7.00a: sin las filas RECORTADAS de ese frente (corrida_s1.recortes): no se quedan «por fijar», no tienen día
  // v7.00b: ni sus HUECOS LIBRES que ceden la franja (alias_frente[frente].huecos: el Research en suspenso del mar 1 y del jue 3-dic)
  for (let d = vals[0]; d <= keys[keys.length - 1]; d = add(d, 1)) if (wd(d) >= 1 && wd(d) <= 5 && !skip.has(d) && !fer.has(d) && !hechas.has(d) && !recortadaDe(d, F, frente) && !huecoDe(d, F, frente)) out.push(d);
  return out;
}
/** v6.11 fase 2 · comprobación por FRENTE (FRENTES_CORRIDA): con el alias global, el alias_frente, el SHIP, los días extra y FILAS_FUERA_CORRIDA, (1) ninguna fecha
 *  de plan se hace dos veces, (2) las filas que van a otro día se hacen en el orden de su fecha de plan (día real creciente) y (3) ninguna se queda sin día. */
function comprobarPorFrente(F) {
  const err = [];
  for (const fr of FRENTES_CORRIDA) {
    const h = planesHechosDe(F, fr);
    for (const [p, xs] of h) if (xs.length > 1) err.push(`«corrida_s1» ${fr}: la fecha de plan ${p} se hace ${xs.length} veces (${xs.map((x) => x.real).join(', ')})`);
    // v6.11 (mar 24-nov): mismo día real (un SHIP que absorbe varios pasos) → por fecha de plan
    const mov = [...h].flatMap(([p, xs]) => xs.filter((x) => x.mueve).map((x) => ({ p, real: x.real }))).sort((a, b) => (a.real < b.real ? -1 : a.real > b.real ? 1 : a.p < b.p ? -1 : a.p > b.p ? 1 : 0));
    for (let i = 1; i < mov.length; i++) if (!(mov[i].p > mov[i - 1].p)) err.push(`«corrida_s1» ${fr}: fuera de orden: el ${mov[i - 1].real} hace el plan del ${mov[i - 1].p} y el ${mov[i].real}, el del ${mov[i].p}`);
    const sd = planesSinDia(F, fr);
    if (sd.length) err.push(`«corrida_s1» ${fr}: fechas de plan sin día real: ${sd.join(', ')}`);
  }
  return err;
}
/** v6.11 · clave de ORDEN por día real de una fecha de plan: su día real (alias inverso; con `frente`, el de fechaRealDe de ese frente) o, si se quedó sin día
 *  (planesSinDia), justo detrás del último día real del alias («AAAA-MM-DD~», mayor que ese día y menor que el siguiente). Solo para ordenar; nunca se pinta. */
function ordenRealDe(plan, F = fechasPorDefecto(), frente) {
  const al = (F.corrida_s1 || {}).alias || {};
  if (frente) { const r = fechaRealDe(plan, F, frente); if (r !== plan) return r; }
  else {
    for (const [r, de] of Object.entries(al)) if (de === plan) return r;
    for (const s of (F.corrida_s1 || {}).sabado_habil || []) if (planSabadoHabilDe(s, F) === plan) return s; // v6.12: el plan que hace un sábado hábil
    // v7.00a: + la fecha de plan REPARTIDA (corrida_s1.reparto: el vie 4-dic → sáb 5), como el ordenRealDe del .ts (que usa fechaRealDe)
    const r = fechaRealDe(plan, F); if (r !== plan) return r;
  }
  if (planesSinDia(F, frente).includes(plan)) { const ks = Object.keys(al).sort(); return ks[ks.length - 1] + '~'; }
  return plan;
}
/** Semana corrida (gemelo node de corridaS1De del .ts): null fuera de ella. */
function corridaS1De(s, F = fechasPorDefecto()) {
  const c = F.corrida_s1;
  if (!c) return null;
  if (c.sin_sesion.includes(s)) return { tipo: 'sin_sesion' };
  if (c.alias[s]) return { tipo: 'alias', de: c.alias[s] };
  const r = c.reparto[s];
  return r ? { tipo: 'reparto', de: r.de, partes: r.partes, ...(r.titulo ? { titulo: r.titulo } : {}), ...(r.nota ? { nota: r.nota } : {}) } : null;
}
/** Ids de bloque de plantillasV6 de cada frente (para elegir la parte del reparto que le toca a una vista). Mismo literal que el .ts. */
const BLOQUES_POR_FRENTE = {
  usmle: ['anki', 'usmle', 'eval', 'anki-sab', 'anki-dom', 'usmle-mant'], mir: ['mir'], encaps: ['encaps', 'encaps-am', 'encaps-am2', 'encaps-am3', 'encaps-am4', 'encaps-pm', 'encaps-dom', 'encaps-dom2', 'encaps-dom3', 'encaps-rec', 'theomed-prep', 'theomed-vivo'], 'research-derma': ['rd'], aurum: ['aurum'],
  liviano: ['liv'], synapse: ['syn', 'syn-rec', 'syn-rec2', 'pc', 'feynman'], vibecoding: ['vibe', 'pc', 'feynman'], business: ['biz'], revision: ['revision'],
};
/** v6.07a: bloque PRINCIPAL de cada frente (en un reparto con varias partes del mismo frente, manda la que lo lleva). Mismo literal que el .ts. */
const PRINCIPAL_POR_FRENTE = {
  encaps: ['encaps'], synapse: ['syn'], vibecoding: ['vibe'], business: ['biz'], 'research-derma': ['rd'], mir: ['mir'], aurum: ['aurum'], liviano: ['liv'], revision: ['revision'],
};
/** v6.10q · v6.10y: alias PROPIO de un frente (corrida_s1.alias_frente[frente]) o null. */
const aliasFrenteDe = (F, frente) => (frente && F.corrida_s1 && F.corrida_s1.alias_frente && F.corrida_s1.alias_frente[frente]) || null;
/** v6.10q · v6.10y · gemelo node de enShipDe del .ts: fechas de PLAN de los pasos del `frente` que el SHIP del domingo `dom` absorbe, en el orden en que van
 *  (primero, dentro de él); [] si ninguno. v6.11 (mar 24-nov): lista (dom 29-nov = los pasos 4 y 5 de S1). */
const enShipDe = (dom, F = fechasPorDefecto(), frente = 'vibecoding') => { const a = aliasFrenteDe(F, frente); return enShipLista(a && a.en_ship ? a.en_ship[dom] : null); };
/** v7.00a · gemelo node de shipHoraDe del .ts: franja FIJA del SHIP del domingo `dom` (día real; corrida_s1.reparto[dom].ship_hora) o null (flexible). */
const shipHoraDe = (dom, F = fechasPorDefecto()) => {
  const h = (((F.corrida_s1 || {}).reparto || {})[dom] || {}).ship_hora;
  if (typeof h !== 'string' || !h) return null;
  const [ini, fin] = h.split('-');
  return ini && fin ? { ini, fin } : null;
};
/** Fecha de PLAN de un día real (gemelo node de fechaPlanDe del .ts). Con `frente`, en un día de reparto = la parte con un bloque de ese frente. */
const fechaPlanDe = (s, F = fechasPorDefecto(), frente) => {
  // v6.10y: el alias propio del frente manda sobre el global (vibecoding S1: mié 25 = plan del mié 18 … vie 27 = plan del vie 20)
  const af = aliasFrenteDe(F, frente);
  if (af && af.alias[s]) return af.alias[s];
  // v6.11 (mar 24-nov): día real sin sesión de ESE frente (alias_frente.sin_sesion) → la fila del próximo día real con sesión de ese frente (como un día sin
  //   sesión global, v6.06e): el mar 24 del vibecoding = el plan del mié 18, que hace el mié 25
  if (af && (af.sin_sesion || []).includes(s)) {
    const c1 = F.corrida_s1, sinF = new Set(af.sin_sesion);
    const sig = [...new Set([...Object.keys(af.alias), ...Object.keys(c1.alias), ...Object.keys(c1.reparto)])].filter((r) => r > s && !sinF.has(r)).sort()[0];
    return sig ? fechaPlanDe(sig, F, frente) : s;
  }
  // v6.10w: el día extra que hace la fila de otra fecha de plan de ese frente (sáb 2-ene → jue 31-dic · dom 3-ene → sáb 2-ene · lun 4-ene ENCAPS → sáb 2-ene)
  //   solo en fin de semana: el lun 4-ene (RE-SCAN) tiene su propia fila ENCAPS (dia 33) y el D32 del sáb 2-ene es un bloque más de ese día
  if (frente && [0, 6].includes(wd(s))) { const x = extraListaDe(s, F).find((y) => y.frente === frente); if (x && x.plan !== s) return x.plan; }
  const c = corridaS1De(s, F);
  if (!c) return s;
  // v6.06e: día sin sesión → la fila del próximo día con sesión (sin esto los hubs marcaban como «hoy» una fila ya repartida a otro día)
  if (c.tipo === 'sin_sesion') {
    const sig = [...Object.keys(F.corrida_s1.alias), ...Object.keys(F.corrida_s1.reparto)].filter((r) => r > s).sort()[0];
    return sig ? fechaPlanDe(sig, F, frente) : s;
  }
  if (c.tipo === 'alias' || !frente) return c.de;
  // v6.07a: la parte con el bloque PRINCIPAL del frente; entre varias vigentes, la más antigua (lo que se recupera ese día)
  // v7.00d: sin las PIEZAS SUELTAS (resto): su fecha de plan se hace otro día
  const pri = PRINCIPAL_POR_FRENTE[frente] || [];
  const partes = c.partes.filter((p) => !p.resto);
  const dp = partes.filter((p) => Object.keys(p.bloques).some((id) => pri.includes(id))).map((p) => p.de).filter((d) => d >= c.de).sort();
  if (dp.length) return dp[0];
  const ids = BLOQUES_POR_FRENTE[frente] || [];
  const ds = partes.filter((p) => Object.keys(p.bloques).some((id) => ids.includes(id))).map((p) => p.de).sort();
  // v6.06e: entre varias partes del frente, la vigente; lo atrasado (SHIP de semanas pasadas) no mueve la posición del frente, salvo la revisión
  const vig = ds.filter((d) => d >= c.de);
  if (vig.length) return vig[vig.length - 1];
  return frente === 'revision' && ds.length ? ds[ds.length - 1] : s;
};
/** v6.12 (mar 24-nov-2026) · fecha de PLAN que hace un SÁBADO HÁBIL (corrida_s1.sabado_habil; gemelo node de planSabadoHabilDe del .ts): el 1.er hábil de plan
 *  (L-V, sin SKIP ni feriado) que el alias GLOBAL deja sin día entre el hábil real anterior al sábado y el siguiente (sáb 26-dic: vie 25 = plan del vie 18 y
 *  lun 28 = plan del mar 22 → el lun 21-dic). null si `s` no es sábado hábil o no queda ningún plan sin día. */
function planSabadoHabilDe(s, F = fechasPorDefecto()) {
  const c = F.corrida_s1 || {};
  if (!(c.sabado_habil || []).includes(s)) return null;
  const al = c.alias || {}, ks = Object.keys(al).sort();
  const prev = ks.filter((r) => r < s).pop(), next = ks.find((r) => r > s);
  // v7.01n (lun 7-dic-2026): sin alias después del sábado, el lunes siguiente hace su propio plan (sáb 12-dic = el plan del vie 11, que nadie hace)
  if (!prev) return null;
  const hasta = next ? al[next] : add(s, 2);
  const skip = new Set(F.skip || []), fer = new Set(F.feriados || []);
  for (let d = add(al[prev], 1); d < hasta; d = add(d, 1)) if (wd(d) >= 1 && wd(d) <= 5 && !skip.has(d) && !fer.has(d)) return d;
  return null;
}
/** Inversa para MOSTRAR (gemelo node de fechaRealDe del .ts): día real en que se hace la fila con fecha de plan `plan`. */
const fechaRealDe = (plan, F = fechasPorDefecto(), frente) => {
  const c = F.corrida_s1;
  if (!c) return plan;
  // v6.10y: el alias propio del frente (y el domingo cuyo SHIP absorbe ese paso) manda sobre el global
  const af = aliasFrenteDe(F, frente);
  if (af) {
    for (const [r, de] of Object.entries(af.alias)) if (de === plan) return r;
    for (const [r, v] of Object.entries(af.en_ship || {})) if (enShipLista(v).includes(plan)) return r;
  }
  // v6.10w: con `frente`, la fecha de plan que un día extra hace de ese frente (corrida_s1.extra { hora, plan })
  if (frente) for (const r of Object.keys(c.extra || {}).sort()) { const x = extraListaDe(r, F).find((y) => y.frente === frente && y.plan === plan); if (x && r !== plan) return r; }
  // v7.00b: el HUECO LIBRE de ese frente que cede su franja (alias_frente[frente].huecos) no tiene día real: la propia fecha de plan (no el día del alias global)
  if (huecoDe(plan, F, frente)) return plan;
  for (const [r, de] of Object.entries(c.alias)) if (de === plan) return r;
  // v6.12: el plan que el alias global deja sin día y hace un SÁBADO HÁBIL (corrida_s1.sabado_habil: sáb 26-dic = el plan del lun 21-dic)
  for (const s of c.sabado_habil || []) if (planSabadoHabilDe(s, F) === plan) return s;
  // v7.00a: la fila RECORTADA de ese frente (corrida_s1.recortes: MIR, AURUM, Derma, LIVIANO y SYNAPSE del vie 4-dic) no tiene día real: la propia fecha de plan
  if (recortadaDe(plan, F, frente)) return plan;
  const ids = frente ? (BLOQUES_POR_FRENTE[frente] || []) : null;
  // v6.07a: primero la parte que lleva el bloque PRINCIPAL del frente (vie 13 ENCAPS → el dom 15 de la sesión de las 16:15, no el sáb 14 de la mañana)
  const pri = frente ? (PRINCIPAL_POR_FRENTE[frente] || []) : [];
  // v7.00d: sin las PIEZAS SUELTAS (resto: el banco III-5 del jue 3 el sáb 12 · la revisión S01 el sáb 12 · la recuperación del dom 6 el dom 13): su día real es otro
  if (pri.length) for (const [r, x] of Object.entries(c.reparto)) for (const p of x.partes) if (!p.resto && p.de === plan && Object.keys(p.bloques).some((id) => pri.includes(id))) return r;
  for (const [r, x] of Object.entries(c.reparto)) for (const p of x.partes) if (!p.resto && p.de === plan && (!ids || Object.keys(p.bloques).some((id) => ids.includes(id)))) return r;
  // v6.06e: la guía de un frente que cita un sábado cuyo bloque es de otro frente (p. ej. la revisión desde USMLE): vale cualquier parte de esa fecha
  if (ids) for (const [r, x] of Object.entries(c.reparto)) if (x.partes.some((p) => !p.resto && p.de === plan)) return r;
  return plan;
};
/** v6.07 · días de Step 1 de F1 = hábiles de F1 cuyo día de la semana está en step1.f1_dias_semana (v6.07: mar · jue → 15; L-V = f1.dias).
 *  v7.00: solo los anteriores a step1.pausa_desde (v7.00: ninguno, la pausa empieza el D1 → 0 filas de Step en F1). */
const diasStepF1De = (F) => habLV(F.f1.inicio, F.f1.fin, new Set(F.skip)).filter((s) => s < F.step1.pausa_desde && F.step1.f1_dias_semana.includes(wd(s)));
/** v6.10 · última mañana de Step 1 de F1 (la pausa empieza al día siguiente) · v6.10b: = f1.fin (sin mañanas de Step en la transición: f1_extra retirado).
 *  v7.00: = el día anterior a step1.pausa_desde (con la pausa el día siguiente a f1.fin, = f1.fin como antes; v7.00: dom 29-nov, la víspera del D1). */
const ultimoStepF1De = (F) => add(F.step1.pausa_desde, -1);
/** v7.00 · semanas del Step 1 DENTRO de F1 (antes de la pausa): las de F1 si la pausa empieza tras f1.fin (v6.00-v6.12) · 0 si empieza el D1 (v7.00: la
 *  semana del reinicio es la S1) · si empieza a mitad de F1, del lunes del D1 al lunes del último día anterior a la pausa. */
const semanasStepF1De = (F) => (F.step1.pausa_desde <= F.f1.inicio ? 0 : semanasF1De(F.f1.inicio, F.step1.pausa_desde > F.f1.fin ? F.f1.fin : add(F.step1.pausa_desde, -1)));
/** v7.00 · sesión USMLE de MANTENIMIENTO de un día (step1.mantenimiento) o null: tramo 'f1' = hábiles (L-V sin SKIP ni protegidos) de pausa_desde →
 *  transicion.hasta en f1.dias_semana · tramo 'f2' = días de encaps.intensiva_desde → f2.hasta en f2.dias_semana, sin SKIP ni protegidos. */
function usmleMantBase(s, F) {
  const m = F.step1.mantenimiento, skip = new Set(F.skip), w = wd(s);
  if (F.protegidos.some((p) => p.fecha === s) || skip.has(s)) return null;
  if (s >= F.step1.pausa_desde && s <= F.transicion.hasta && w >= 1 && w <= 5 && m.f1.dias_semana.includes(w)) { const [a, b] = ((m.f1.horas_dia || {})[s] || m.f1.hora).split('-'); return { tramo: 'f1', ini: a, fin: b }; } // v7.03: horas_dia = sesión suelta más corta
  if (s >= F.encaps.intensiva_desde && s <= m.f2.hasta && m.f2.dias_semana.includes(w)) { const [a, b] = m.f2.hora.split('-'); return { tramo: 'f2', ini: a, fin: b }; }
  return null;
}
/** v7.00 · todas las sesiones de mantenimiento, en orden, con su nº (n = 1… en el conjunto; nTramo = 1… dentro de su tramo): el HOOK de la guía USMLE. */
function sesionesUsmleMant(F = fechasPorDefecto()) {
  const out = [], cuenta = { f1: 0, f2: 0 };
  for (const s of rango(F.step1.pausa_desde, F.encaps.examen)) { const x = usmleMantBase(s, F); if (x) out.push({ fecha: s, ...x, n: out.length + 1, nTramo: ++cuenta[x.tramo] }); }
  return out;
}
/** v7.00 · gemelo node de usmleMantDe del .ts: la sesión de mantenimiento de `s` (con su nº) o null. */
const usmleMantDe = (s, F = fechasPorDefecto()) => sesionesUsmleMant(F).find((x) => x.fecha === s) || null;
/** v7.00 · ¿tiene el Step 1 mañana de plan en F1 este día? (gemelo node de esDiaStepF1 del .ts; fuera de F1, siempre true) */
const esDiaStepF1 = (s, F = fechasPorDefecto()) => s < F.f1.inicio || s > F.f1.fin || (s < F.step1.pausa_desde && F.step1.f1_dias_semana.includes(wd(s)));
/** v6.07 · texto corto de step1.f1_dias_semana («mar · jue»; «L-V» si son los 5). */
const diasSemanaTxt = (ds) => (ds.length === 5 ? 'L-V' : ds.map((w) => DN[w]).join(' · '));
/** Contexto de derivación a partir del JSON. */
function ctxDe(F) {
  return {
    encaps: F.encaps.examen, encapsProvisional: F.encaps.provisional, examen: F.step1.examen, serumsInicio: F.serums.inicio,
    skip: new Set(F.skip), feriados: new Set(F.feriados), adjudicacion: F.protegidos.filter((p) => RX_ADJUDICACION.test(p.motivo)),
  };
}
/** Todos los valores derivados (los guardados en el JSON y los que solo usa el .ts). `opts.calculo` = aplicar también la regla de cálculo. */
function derivar(F, opts = {}) {
  const c = ctxDe(F);
  const adj = c.adjudicacion.map((p) => p.fecha);
  const reinicio = reinicioDe(c.encaps);
  const ritual = ritualDe(c.examen, c.serumsInicio, c.skip, adj);
  const protegidos = protegidosDe(c);
  const prot = new Set(protegidos.map((p) => p.fecha));
  const d1HabilEncaps = ultimoHabilAntes(c.encaps, c.skip);
  const f3Fin = f3FinDe(c.serumsInicio, c.skip);
  const diasF1 = habLV(F.f1.inicio, F.f1.fin, c.skip);
  const diasF2 = habLV(F.encaps.intensiva_desde, d1HabilEncaps, c.skip);          // incluye el medio día (D-1 hábil, protegido)
  const diasF3 = habLV(reinicio, f3Fin, c.skip).filter((s) => !prot.has(s));
  const diasF4 = rango(c.serumsInicio, ritual).filter((s) => esDiaPlanBase(s, c.serumsInicio, c.skip) && (!prot.has(s) || s === ritual)); // el ritual es fila USMLE (T final)
  let ultimoDiaEstudio = add(ritual, -1);
  while (!esDiaPlanBase(ultimoDiaEstudio, c.serumsInicio, c.skip) || prot.has(ultimoDiaEstudio)) ultimoDiaEstudio = add(ultimoDiaEstudio, -1);
  // reserva por escenario: DJ-1 literal (y, con --calculo, la más tardía de DJ-1 y la regla de cálculo)
  const escenarios = [...new Set([...F.encaps.escenarios, c.encaps])];
  const reserva = {}, calculo = {};
  // v6.08 (fix del --calculo): slots del Step en F1 (mañanas de step1.f1_dias_semana dentro de f1; tope 58 = temario v5.20 de F1) + semana de plan
  const ctxCalc = { ...c, f1Filas: Math.min(diasStepF1De(F).length, 58), semanaPlan: F.step1.f1_dias_semana.length };
  for (const e of escenarios) {
    reserva[e] = reservaDJ1(e);
    if (opts.calculo) {
      calculo[e] = reservaCalculo(e, ctxCalc);
      if (calculo[e].reserva === null || calculo[e].reserva > reserva[e]) reserva[e] = calculo[e].reserva || DJ1[DJ1.length - 1].examen;
    }
  }
  return {
    reinicio, lunesLibre: lunesLibreDe(c.encaps), d1HabilEncaps, f3Fin, adaptacionHasta: adaptacionHastaDe(c.serumsInicio),
    ritual, ultimoDiaEstudio, viajeD1: viajeD1De(c.examen), gonogo: gonogoDe(c.examen), convocatoriaTope: convocatoriaTopeDe(c.encaps),
    protegidos, reserva, calculo, reservaActual: reserva[c.encaps],
    semanasF1: semanasF1De(F.f1.inicio, F.f1.fin), step1Semanas: step1SemanasDe(reinicio, c.examen, semanasStepF1De(F)),
    semanasStepF1: semanasStepF1De(F), // v7.00: semanas del Step dentro de F1 (antes de la pausa; v7.00: 0)
    diasF1: diasF1.length, diasF2: diasF2.length, diasF3: diasF3.length, diasF4: diasF4.length,
    ultimoDiaF1: diasF1[diasF1.length - 1], ultimoDiaF3: diasF3[diasF3.length - 1],
    diasStepF1: diasStepF1De(F).length, // v6.07: filas del tramo 1 del Step (mañanas de step1.f1_dias_semana) · v7.00: solo antes de step1.pausa_desde (0)
    ultimoStepF1: ultimoStepF1De(F), // v6.10: última mañana de Step de F1 (la pausa empieza al día siguiente) · v7.00: el día anterior a step1.pausa_desde
    sesionesMant: sesionesUsmleMant(F).length, // v7.00: sesiones USMLE de mantenimiento (step1.mantenimiento)
  };
}
/** Compara cada valor GUARDADO con su derivado. Devuelve la lista de diferencias (vacía = todo cuadra). */
function validar(F, opts = {}) {
  const forma = comprobarForma(F);
  if (forma.length) return forma.map((m) => ({ campo: 'forma', guardado: m, derivado: '—' }));
  const d = derivar(F, opts);
  const dif = [];
  const chk = (campo, guardado, derivado) => { if (JSON.stringify(guardado) !== JSON.stringify(derivado)) dif.push({ campo, guardado, derivado }); };
  // los de §A4
  chk('step1.reinicio', F.step1.reinicio, d.reinicio);
  chk('step1.gonogo', F.step1.gonogo, d.gonogo);
  chk('step1.ritual', F.step1.ritual, d.ritual);
  chk('step1.viaje_d1', F.step1.viaje_d1, d.viajeD1);
  chk('protegidos', [...F.protegidos].sort(ordenFecha), d.protegidos);
  chk('serums.adaptacion_hasta', F.serums.adaptacion_hasta, d.adaptacionHasta);
  chk('encaps.convocatoria_tope', F.encaps.convocatoria_tope, d.convocatoriaTope);
  for (const e of Object.keys(d.reserva)) chk(`step1.reserva_por_encaps[${e}]`, F.step1.reserva_por_encaps[e], d.reserva[e]);
  // v6.00: además, los otros valores guardados que también son derivables (invariantes de la tabla A1 / DJ-1)
  chk('f1.dias', F.f1.dias, d.diasF1);
  chk('f1.fin (último hábil de F1)', F.f1.fin, d.ultimoDiaF1);
  chk('transicion.desde', F.transicion.desde, add(F.f1.fin, 1));
  chk('transicion.hasta', F.transicion.hasta, add(F.encaps.intensiva_desde, -1));
  chk('step1.adelanto (DJ-1)', F.step1.adelanto, DJ1[0].examen);
  chk('step1.planB (DJ-1)', F.step1.planB, DJ1[DJ1.length - 1].examen);
  // orden de las fases (A1): F1 < transición < F2 ≤ ENCAPS < reinicio < SERUMS ≤ ritual < viaje < examen
  const orden = [['f1.inicio', F.f1.inicio], ['f1.fin', F.f1.fin], ['encaps.intensiva_desde', F.encaps.intensiva_desde], ['encaps.examen', F.encaps.examen],
    ['step1.reinicio', d.reinicio], ['serums.inicio', F.serums.inicio], ['step1.ritual', d.ritual], ['step1.viaje_d1', d.viajeD1], ['step1.examen', F.step1.examen]];
  for (let i = 1; i < orden.length; i++) if (!(orden[i - 1][1] < orden[i][1])) dif.push({ campo: `orden ${orden[i - 1][0]} < ${orden[i][0]}`, guardado: `${orden[i - 1][1]} / ${orden[i][1]}`, derivado: 'creciente' });
  // v6.07 (8-nov-2026): encaps.nucleo_hasta = cierre del CONTENIDO de la intensiva (v6.07: vie 26-feb; «listo» el dom 28-feb; lo que queda hasta el
  //   examen es la quincena final de simulacros y repaso, gen_encaps_intensivo_2027.js). Debe ser un viernes entre el pre-test y el D-1 hábil del examen.
  if (wd(F.encaps.nucleo_hasta) !== 5 || !(F.encaps.pretest < F.encaps.nucleo_hasta && F.encaps.nucleo_hasta < d.d1HabilEncaps))
    dif.push({ campo: 'encaps.nucleo_hasta (viernes entre el pre-test y el D-1 hábil del examen)', guardado: F.encaps.nucleo_hasta, derivado: `vie > ${F.encaps.pretest} y < ${d.d1HabilEncaps}` });
  return dif;
}
let _F = null;
/** Lee _fechas_v6.json y lo VALIDA (guardado = derivado). Lanza Error con las diferencias (los generadores abortan). */
function cargarFechasV6(file = JSON_FILE, opts = {}) {
  const F = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
  const dif = validar(F, opts);
  if (dif.length) throw new Error(`_fechas_v6.json: ${dif.length} valor(es) guardado(s) ≠ derivado(s) (V6_ESPEC §A4):\n` + dif.map((x) => `  · ${x.campo}: guardado ${JSON.stringify(x.guardado)} · derivado ${JSON.stringify(x.derivado)}`).join('\n'));
  return F;
}
const fechasPorDefecto = () => _F || (_F = cargarFechasV6());

// ── fases (tabla A1 resuelta) y predicados por fecha (mismas reglas que src/lib/fechasV6.ts) ──
function fasesV6(F = fechasPorDefecto(), d = derivar(F)) {
  const enc = F.encaps.examen, provEnc = F.encaps.provisional, provSer = F.serums.supuesto, provS1 = F.step1.provisional;
  const mF1 = F.step1.mantenimiento.f1, mF2 = F.step1.mantenimiento.f2; // v7.00
  return [
    // v6.07: con step1.f1_dias_semana distinto de L-V el Step 1 solo tiene las mañanas de esos días (D1-D<diasStepF1>); con L-V, el texto de siempre
    // v7.00: sin mañanas de Step en F1 (step1.pausa_desde = el D1) → F1 es de ENCAPS de lunes a viernes y el Step 1, en mantenimiento (antes «F1 · STEP 1 TRAMO 1 (D1-D0, )»)
    d.diasStepF1 === 0
      ? { id: 'F1', nombre: `ENCAPS: mañana L-V 07:15-12:00 + 16:15 + 18:00 · Step 1 en PAUSA desde el D1 (mantenimiento: Anki 05:00 + sesión USMLE los ${diasSemanaTxt(mF1.dias_semana)} ${mF1.hora}; reinicio ${f(d.reinicio)})`,
        etiqueta: 'F1 · MAÑANAS ENCAPS L-V (Step 1 en mantenimiento)',
        desde: F.f1.inicio, hasta: F.f1.fin, ultimoDiaPlan: d.ultimoDiaF1, diasPlan: d.diasF1, diasSemana: 'L-V', provisional: false }
      : { id: 'F1', nombre: F.step1.f1_dias_semana.length === 5 ? 'Step 1 tramo 1 (6h15: 05:00 · 07:15-12:00 · 18:00) + ENCAPS lento 1 h (16:15)'
      : `Step 1 tramo 1 los ${diasSemanaTxt(F.step1.f1_dias_semana)} (07:15-12:00 + 18:00; Anki 05:00 todos los días) + ENCAPS las demás mañanas y la 16:15`,
    etiqueta: F.step1.f1_dias_semana.length === 5 ? `F1 · STEP 1 TRAMO 1 (D1-D${d.diasF1})` : `F1 · STEP 1 TRAMO 1 (D1-D${d.diasStepF1}, ${diasSemanaTxt(F.step1.f1_dias_semana)})`,
      desde: F.f1.inicio, hasta: F.f1.fin, ultimoDiaPlan: d.ultimoDiaF1, diasPlan: d.diasF1, diasSemana: 'L-V', provisional: false },
    // v6.09 (16-nov-2026): un L-V de la transición que NO es SKIP (jue 31-dic-2026) es día de plan sin Step 1 (recupera el lun 16-nov) → nombre y diasPlan lo cuentan
    { id: 'TRANSICION', nombre: habLV(add(F.f1.fin, 1), add(F.encaps.intensiva_desde, -1), new Set(F.skip)).length ? `Transición: ${habLV(add(F.f1.fin, 1), add(F.encaps.intensiva_desde, -1), new Set(F.skip)).map((s) => f(s)).join(' · ')} día de plan sin Step 1; el resto sin sesión (Anki opcional)` : 'Transición sin sesión (Anki opcional)', etiqueta: 'TRANSICIÓN',
      desde: add(F.f1.fin, 1), hasta: add(F.encaps.intensiva_desde, -1), ultimoDiaPlan: habLV(add(F.f1.fin, 1), add(F.encaps.intensiva_desde, -1), new Set(F.skip)).slice(-1)[0] ?? null, diasPlan: habLV(add(F.f1.fin, 1), add(F.encaps.intensiva_desde, -1), new Set(F.skip)).length, diasSemana: null, provisional: false },
    // v7.00: el mantenimiento del Step sale de step1.mantenimiento (antes «Anki 30' L-V + sáb 07:45 20Q», el STEP 1 VIVO)
    { id: 'F2', nombre: `ENCAPS intensiva (≈32 h/sem) + Step 1 en mantenimiento (Anki ≤10′ L-V + sesión USMLE ${diasSemanaTxt(mF2.dias_semana)} ${mF2.hora} hasta el ${f(mF2.hasta)})`, etiqueta: `F2 · ENCAPS INTENSIVA (examen ${f(enc)}${provEnc ? ' PROVISIONAL' : ''})`,
      desde: F.encaps.intensiva_desde, hasta: enc, ultimoDiaPlan: d.d1HabilEncaps, diasPlan: d.diasF2, diasSemana: 'L-V', provisional: provEnc },
    { id: 'LIBRE_POST_ENCAPS', nombre: 'Lunes libre post-ENCAPS (protegido, DJ-2)', etiqueta: 'LIBRE post-ENCAPS',
      desde: add(enc, 1), hasta: add(d.reinicio, -1), ultimoDiaPlan: null, diasPlan: 0, diasSemana: null, provisional: provEnc },
    { id: 'F3', nombre: 'Step 1 tiempo completo 7h15 (F1 + 16:15 REENTRADA)', etiqueta: 'F3 · STEP 1 TIEMPO COMPLETO',
      desde: d.reinicio, hasta: add(F.serums.inicio, -1), ultimoDiaPlan: d.ultimoDiaF3, diasPlan: d.diasF3, diasSemana: 'L-V', provisional: provEnc || provSer },
    { id: 'F4', nombre: 'SERUMS 6 h (turno M/T variable) + Step 1 por plantilla de turno · L-S, domingo libre', etiqueta: 'F4 · STEP 1 + SERUMS',
      desde: F.serums.inicio, hasta: add(d.viajeD1, -1), ultimoDiaPlan: d.ritual, diasPlan: d.diasF4, diasSemana: 'L-S', provisional: provSer || provS1 },
    { id: 'EXAMEN', nombre: 'D-1 viaje a Lima + EXAMEN Step 1', etiqueta: 'EXAMEN STEP 1',
      desde: d.viajeD1, hasta: F.step1.examen, ultimoDiaPlan: null, diasPlan: 0, diasSemana: null, provisional: provS1 },
    { id: 'F5', nombre: 'Post-Step 1 (esbozo): MIR principal hasta el fin del SERUMS (~abr-2028)', etiqueta: 'F5 · post-Step 1',
      desde: add(F.step1.examen, 1), hasta: null, ultimoDiaPlan: null, diasPlan: 0, diasSemana: null, provisional: provS1 },
  ];
}
function comprobarFases(fases) {
  const err = [];
  for (let i = 1; i < fases.length; i++) if (fases[i].desde !== add(fases[i - 1].hasta, 1)) err.push(`fases no contiguas: ${fases[i - 1].id} hasta ${fases[i - 1].hasta} · ${fases[i].id} desde ${fases[i].desde}`);
  for (const x of fases) if (x.hasta !== null && x.hasta < x.desde) err.push(`fase ${x.id} vacía: ${x.desde} → ${x.hasta}`);
  return err;
}
const _cacheFases = new WeakMap();
const fasesDe = (F) => { if (!_cacheFases.has(F)) _cacheFases.set(F, fasesV6(F)); return _cacheFases.get(F); };
/** Fase v6 de una fecha. Antes del D1 (s < f1.inicio: v6.01 ≤ dom 11-oct-2026 · v6.00 ≤ mar 6-oct) devuelve 'F1' (la app ya muestra F1 la víspera). */
function faseV6(s, F = fechasPorDefecto()) {
  const fases = fasesDe(F);
  if (s < fases[0].desde) return 'F1';
  for (const x of fases) if (s >= x.desde && (x.hasta === null || s <= x.hasta)) return x.id;
  return 'F5';
}
const esProtegido = (s, F = fechasPorDefecto()) => F.protegidos.some((p) => p.fecha === s);
// v7.00: desde step1.pausa_desde (v7.00: lun 30-nov, el D1; hasta la v6.12, el día siguiente a f1.fin) hasta la víspera del reinicio
const enPausaStep1 = (s, F = fechasPorDefecto()) => s >= F.step1.pausa_desde && s < F.step1.reinicio;
/**
 * ¿Es `s` día de plan? Sin `plan`: L-V (L-S desde serums.inicio), desde el D1, sin SKIP ni protegidos.
 * Con `plan`: 'usmle' añade el ritual (fila T final) y quita la PAUSA (31-dic → lunes libre) y lo posterior al ritual;
 * 'encaps' añade el D-1 hábil (medio día) y quita lo posterior al ENCAPS. (Excepciones de V3, §H.) Resto de planes = genérico.
 */
function esDiaPlan(s, plan, F = fechasPorDefecto()) {
  if (s < F.f1.inicio) return false;
  if (!esDiaPlanBase(s, F.serums.inicio, new Set(F.skip))) return false;
  if (esProtegido(s, F)) {
    if (plan === 'usmle') return s === F.step1.ritual;
    if (plan === 'encaps') return s === ultimoHabilAntes(F.encaps.examen, new Set(F.skip));
    return false;
  }
  // v6.07: en F1 el Step 1 solo tiene fila los días de step1.f1_dias_semana
  if (plan === 'usmle') return !enPausaStep1(s, F) && s <= F.step1.ritual && (s > F.f1.fin || F.step1.f1_dias_semana.includes(wd(s)));
  if (plan === 'encaps') return s < F.encaps.examen;
  return true;
}
/**
 * Semana del Step 1 (§F): S1-S<sF1> = semanas de F1 (sF1 = semanasF1De, DERIVADO: v6.01 S1-S12 = lun 12-oct → lun 28-dic ·
 * v6.00: S1-S13 = lun 5-oct → lun 28-dic) · semanas de la pausa (lun 4-ene → semana del ENCAPS) → pausa:true (n se queda en sF1:
 * 12 en v6.01, 13 en v6.00) · desde la semana del reinicio sF1 + k (k = 1…) · semana del examen → examen:true
 * (n = total + 1). Días anteriores al D1 → n = 0 (pre-D1). `extras` = hitos/deloads del plan (homeBriefing) para `hito`/`deload`.
 * v7.00: sF1 = semanasStepF1De (las semanas de F1 ANTES de step1.pausa_desde; v7.00: 0) → desde el D1 hasta la semana anterior al reinicio, pausa:true con
 * n = 0, y la semana del reinicio es la S1. Con la pausa el día siguiente a f1.fin (v6.00-v6.12), lo de siempre.
 */
function semanaStep1(s, extras = {}, F = fechasPorDefecto()) {
  const sF1 = semanasStepF1De(F);
  const total = step1SemanasDe(F.step1.reinicio, F.step1.examen, sF1);
  const lunes = lunesDe(s), lunRein = lunesDe(F.step1.reinicio);
  const lunFinStep = sF1 > 0 ? lunesDe(F.step1.pausa_desde > F.f1.fin ? F.f1.fin : add(F.step1.pausa_desde, -1)) : null;
  let n, pausa = false;
  if (s < F.f1.inicio) n = 0;
  else if (lunFinStep && lunes <= lunFinStep) n = 1 + diff(lunesDe(F.f1.inicio), lunes) / 7;
  else if (lunes < lunRein) { n = sF1; pausa = true; }
  else n = sF1 + 1 + diff(lunRein, lunes) / 7;
  const examen = lunes === lunesDe(F.step1.examen);
  const domingo = add(lunes, 6);
  const dl = (extras.deloads || []).find((x) => x.lunes === lunes);
  const hito = (extras.hitos || []).filter((h) => h.fecha >= lunes && h.fecha <= domingo).map((h) => h.nombre).join(' + ') || undefined;
  return { n, total, lunes, viernes: add(lunes, 4), sabado: add(lunes, 5), pausa, examen, deload: !!dl, deloadMotivo: dl ? dl.motivo : undefined, hito, fueraDeRango: !pausa && (n < 1 || n > total) };
}

// ═══ emisión de src/lib/fechasV6.ts ═══
const L = (x) => JSON.stringify(x);
function emitirTS(F, d) {
  const fases = fasesV6(F, d);
  const adjTxt = ctxDe(F).adjudicacion.length ? '' : ' · la adjudicación SERUMS se añadirá al conocerse (motivo «adjudicación …»)';
  const cab = [
    '/**',
    ' * fechasV6.ts — FUENTE ÚNICA DE FECHAS v6.00 · GENERADO por DATA/_scripts/gen_fechas_v6.js desde DATA/_scripts/_fechas_v6.json',
    ' * — NO editar a mano (V6_ESPEC §A4/§F). Para mover una fecha: editar el JSON (disparadores de §I) y volver a correr',
    ' * `node DATA/_scripts/gen_fechas_v6.js` (aborta si un valor guardado ≠ derivado) y después los generadores de cada plan.',
    ' *',
    // v6.01 (10-oct-2026): antes `${F.version} (decidido …): reestructuración anual` → con el JSON en v6.01 salía «v6.01 (decidido mar 6-oct)»,
    // una bitácora v6.00 con la etiqueta v6.01. Ahora: v6.00 literal + una línea por corrimiento de `corrimientos` (sus propios literales).
    // v7.00: la fecha de la v6.00 es literal (V600_DECIDIDO); «decidido» del JSON = el de la versión vigente (v7.00: sáb 28-nov-2026)
    ` * v6.00 (decidido ${fy(V600_DECIDIDO)}): reestructuración anual (DJ-1…DJ-5) — sustituye a v5.20 (Step 1 lun 22-feb · ENCAPS mié 10-mar).`,
    // v6.04: + una línea por cambio de la fecha del examen Step 1 (step1.cambios; el motivo completo está en el JSON) · v6.05: todo por fecha
    ...[
      // v6.10d (fix revisión 18-nov): un corrimiento que solo añade un ALIAS (sus perdidos los hace otro día real; corrimientoRefecha lo salta) no es «rígido»
      ...(F.corrimientos || []).map((c) => [c.fecha, corrimientoRefecha({ ...F, corrimientos: [c] }) === c
        ? ` * ${c.version} (${fy(c.fecha)}): corrimiento rígido del D1 ${fy(c.d1_previo)} → ${fy(c.d1)} (perdidos: ${c.perdidos.map(f).join(' · ')}).`
        : ` * ${c.version} (${fy(c.fecha)}): SIN re-fecha — alias de corrida_s1 (el plan del ${c.perdidos.map(f).join(' · ')} lo hace el ${f(c.d1)} y cada hábil hasta el ${f(Object.keys(F.corrida_s1.alias).sort().at(-1))} hace el del anterior; las filas conservan su fecha de plan).`]),
      ...(F.step1.cambios || []).map((c) => [c.fecha, ` * ${c.version} (${fy(c.fecha)}): examen Step 1 ${fy(c.examen_previo)} → ${fy(c.examen)} (decisión de Joseph; step1.cambios).`]),
    ].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map((x) => x[1]),
    // v7.00: sin alias ni reparto, la capa solo marca los días sin sesión (no hay «semana corrida en la consulta»)
    ` * ${F.corrida_s1.version} (${fy(F.corrida_s1.decidido)}): ${Object.keys(F.corrida_s1.alias).length || Object.keys(F.corrida_s1.reparto).length ? 'semana 1 corrida SOLO en la consulta (corridaS1De / fechaPlanDe)' : 'corrida_s1 sin alias ni reparto (corridaS1De / fechaPlanDe dan la propia fecha)'} — ` +
      [`sin sesión ${rachasTxt(F.corrida_s1.sin_sesion)}`, // v7.00: rachas resumidas (42 días seguidos)
        ...Object.entries(F.corrida_s1.alias).map(([r, de]) => `${f(r)} = plan del ${f(de)}`),
        ...Object.entries(F.corrida_s1.reparto).map(([r, x]) => `${f(r)} = parte del ${f(x.de)}`)].join(' · ') +
      (Object.keys(F.corrida_s1.alias).length || Object.keys(F.corrida_s1.reparto).length
        ? '; ningún plan cambia de fecha.' : ' (solo días sin sesión: los planes ya están re-fechados por el corrimiento).'),
    // v6.10q · v6.10y: + una línea por alias PROPIO de un frente (corrida_s1.alias_frente)
    ...Object.entries(F.corrida_s1.alias_frente || {}).map(([fr, a]) => ` * ${fy(a.decidido)} · alias propio de «${fr}» (manda sobre el global en su consulta): ` +
      [...(a.sin_sesion || []).map((r) => `${f(r)} sin sesión`), ...Object.entries(a.alias).map(([r, de]) => `${f(r)} = plan del ${f(de)}`),
        ...Object.entries(a.en_ship || {}).map(([r, v]) => `${f(r)} = ${enShipLista(v).map((de) => `el plan del ${f(de)}`).join(' y ')} dentro del SHIP`)].join(' · ') + '.'),
    ...(F.frentes ? [` * ${F.frentes.version} (${fy(F.frentes.decidido)}): los frentes de tarde (${F.frentes.frentes.join(' · ')}) re-arrancan su D1 el ${fy(F.frentes.inicio)} ${F.frentes.inicio === F.f1.inicio ? '(frentes.inicio = f1.inicio: el mismo D1 para todo, también ENCAPS y el mantenimiento USMLE; los días perdidos, en corrimientos).' : `(frentes.inicio; perdidos: ${F.frentes.perdidos.map(f).join(' · ')}); ENCAPS y el USMLE siguen por fecha (f1.inicio ${fy(F.f1.inicio)}).`}`] : []), // v7.02 · v7.03: frentes.inicio = f1.inicio (rebase nativo)
    ` * Versión vigente del JSON: ${F.version} (decidida el ${fy(F.decidido)}).`,
    // v7.00: sin mañanas de Step en F1 (step1.pausa_desde) y sesiones USMLE de mantenimiento (step1.mantenimiento)
    ` * Step 1 en PAUSA desde el ${fy(F.step1.pausa_desde)} (step1.pausa_desde; ${d.diasStepF1} mañanas de Step en F1) hasta el reinicio · mantenimiento: ${d.sesionesMant} sesiones USMLE (${diasSemanaTxt(F.step1.mantenimiento.f1.dias_semana)} ${F.step1.mantenimiento.f1.hora} de F1 y la transición · ${diasSemanaTxt(F.step1.mantenimiento.f2.dias_semana)} ${F.step1.mantenimiento.f2.hora} de la intensiva hasta el ${f(F.step1.mantenimiento.f2.hasta)}).`,
    ' * Módulo HOJA: no importa nada de src/ (r2 · I7: corta el ciclo usmleStep1Daily ↔ homeBriefing; STEP1_SEMANAS, semanaStep1 y',
    ' * Turno viven aquí y homeBriefing los re-exporta).',
    ' *',
    ' * Fases (tabla A1 resuelta):',
    ...fases.map((x) => ` *   ${x.id.padEnd(17)} ${fy(x.desde)} → ${x.hasta ? fy(x.hasta) : 'abierta'}${x.diasPlan ? ` · ${x.diasPlan} días de plan ${x.diasSemana} (último ${f(x.ultimoDiaPlan)})` : ''}${x.provisional ? ' · PROVISIONAL' : ''}`),
    ` * ENCAPS ${fy(F.encaps.examen)}${F.encaps.provisional ? ' PROVISIONAL' : ''} (sin convocatoria al ${f(d.convocatoriaTope)} → descartado) · reinicio Step 1 ${fy(d.reinicio)}`,
    ` * SERUMS ${fy(F.serums.inicio)}${F.serums.supuesto ? ' [supuesto]' : ''} (inducción → ${f(d.adaptacionHasta)}) · GO/NO-GO ${fy(d.gonogo)} (E-49) · ritual ${f(d.ritual)} · viaje ${f(d.viajeD1)}`,
    ` * EXAMEN Step 1 ${fy(F.step1.examen)}${F.step1.provisional ? ' PROVISIONAL' : ''} · fecha a RESERVAR con ENCAPS ${f(F.encaps.examen)} = ${fy(d.reservaActual)} (DJ-1) · STEP1_SEMANAS = ${d.step1Semanas}`,
    ` * Protegidos: ${d.protegidos.map((p) => `${f(p.fecha)} (${p.motivo})`).join(' · ')}${adjTxt}.`,
    ` * SKIP (sin sesión de ningún plan): ${F.skip.map(f).join(' · ')}.`,
    ' */',
  ].join('\n');
  return `${cab}

// ── el JSON (tal cual) ──
export interface ProtegidoV6 { fecha: string; motivo: string }
export interface FechasV6 {
  version: string; decidido: string;
  f1: { inicio: string; fin: string; dias: number };
  transicion: { desde: string; hasta: string };
  encaps: { examen: string; provisional: boolean; intensiva_desde: string; pretest: string; nucleo_hasta: string; convocatoria_tope: string; escenarios: string[] };
  step1: {
    reinicio: string; examen: string; adelanto: string; planB: string; gonogo: string; eligibility: string;
    viaje_d1: string; ritual: string; provisional: boolean; reserva_por_encaps: Record<string, string>;
    /** v6.04: bitácora de cambios de la fecha del examen (el último = examen vigente) */
    cambios: { fecha: string; version: string; examen_previo: string; examen: string; motivo: string }[];
    /** v6.07: días de la semana con mañana de Step 1 en F1 (1 = lun … 5 = vie; v6.07: [2, 4] = mar · jue) · v7.00: solo cuenta antes de pausa_desde */
    f1_dias_semana: number[];
    /** v7.00: primer día de la PAUSA del Step 1 (sin mañanas de Step; mantenimiento) — v7.00: el D1 (F1 sin mañanas de Step); hasta la v6.12, el día siguiente a f1.fin */
    pausa_desde: string;
    /** v7.00: sesiones USMLE de MANTENIMIENTO durante la pausa (usmleMantDe / USMLE_MANT_SESIONES): f1 = hábiles de pausa_desde → transicion.hasta en esos días ·
     *  f2 = días de la intensiva (encaps.intensiva_desde → hasta) en esos días; 1 = lun … 6 = sáb */
    mantenimiento: { f1: { dias_semana: number[]; hora: string; horas_dia?: Record<string, string> }; f2: { dias_semana: number[]; hora: string; hasta: string } };
  };
  serums: { inicio: string; supuesto: boolean; dias_plan: string; domingo: string; adaptacion_hasta: string };
  skip: string[];
  protegidos: ProtegidoV6[];
  feriados: string[];
  /** v6.01: bitácora de corrimientos del D1 (informativa) */
  corrimientos: { fecha: string; version: string; d1_previo: string; d1: string; perdidos: string[]; regla: string }[];
  /** v6.02d: semana 1 corrida (alias en la consulta; ver corridaS1De / fechaPlanDe) */
  corrida_s1: {
    decidido: string; version: string; motivo: string;
    sin_sesion: string[];
    alias: Record<string, string>;
    /** v7.00a: + ship_hora («HH:MM-HH:MM») = ese domingo el SHIP del vibecoding va a hora fija, no flexible (shipHoraDe) */
    reparto: Record<string, { de: string; partes: { de: string; bloques: Record<string, number | TramoCorridaS1[]>; resto?: boolean }[]; titulo?: string; nota?: string; ship_hora?: string }>;
    /** v6.06a: texto de la nota de la semana corrida (opcional; si falta, plantillasV6 la arma con los datos) */
    resumen?: string;
    /** v6.07a: textos de la guía de un día de PLAN que no valen el día real en que se pinta (corridaTexto.reemplazosCorrida) */
    reemplazos?: Record<string, { frente?: string; a: string; por: string }[]>;
    /** v6.07a ronda 4: notas del Home por día real (las pinta plantillaDelDia arriba de las demás) */
    notas?: Record<string, string[]>;
    /** v6.10: día de fin de semana → { frente (clave de BLOQUES_POR_FRENTE): 'HH:MM-HH:MM' } = el bloque L-V de ese frente que recupera, a hora fija,
     *  el día perdido (plantillasV6 lo pinta con bloqueCorrido; cada generador tiene su fila ese día) · v7.00b: también un L-V del alias global, con
     *  { hora, plan } (un bloque más ese día: mié 2-dic 13:30 = LIVIANO del plan del mar 1) */
    extra?: Record<string, Record<string, string | { hora: string; plan?: string }>>;
    /** v6.10q · v6.10y: alias PROPIO de un frente que manda sobre el global en su consulta (fechaPlanDe / fechaRealDe con \`frente\`): alias = día real L-V →
     *  plan · en_ship = domingo → fecha(s) de plan de los pasos que su SHIP absorbe (primero, en ese orden) · sin_sesion = días reales del alias global sin
     *  sesión de ese frente · v7.00b: alias admite día real = fecha de plan (ese día el frente no corre) · huecos = fechas de plan del frente cuyo bloque es un
     *  HUECO LIBRE sin contenido (Research en suspenso) que cede su franja: sin día real (fechaRealDe la devuelve tal cual) */
    alias_frente?: Record<string, { decidido: string; motivo: string; alias: Record<string, string>; en_ship?: Record<string, string | string[]>; sin_sesion?: string[]; huecos?: string[] }>;
    /** v6.12 (mar 24-nov): sábados que pasan a ser un día de estudio completo (sin gimnasio ni baile): sus extras, de 04:15 a 20:30 */
    sabado_habil?: string[];
    /** v7.05e (mar 22-dic): sábados sin el gimnasio de 08:30-14:00 (sáb 26-dic): sus extras, de 07:15 a 17:00; el plan no cambia */
    sin_gimnasio?: string[];
    /** v7.00a (lun 30-nov): fecha de plan repartida → frentes cuyo bloque no cabe en el reparto del fin de semana (sin día real; fechaRealDe la devuelve tal cual) */
    recortes?: Record<string, { frentes: string[]; motivo: string }>;
  };
  /** v7.02 (sáb 12-dic-2026): D1 PROPIO de los frentes de tarde (vibecoding · SYNAPSE · Business · Derma · AURUM · MIR · LIVIANO); ENCAPS y el USMLE siguen en f1.inicio */
  frentes?: { decidido: string; version: string; motivo: string; inicio: string; perdidos: string[]; frentes: string[]; cortes?: { fecha: string; frentes: string[]; motivo: string; por?: string; porFrente?: Record<string, string> }[]; recuperaciones?: { fecha: string; frente: string; sesiones: number; modo: string; planes?: string[] }[] };
}
export const FECHAS_V6: FechasV6 = ${JSON.stringify(F, null, 2)};
/** v7.02: D1 de los frentes de tarde (FECHAS_V6.frentes.inicio; sin la capa, f1.inicio). ENCAPS y el USMLE siguen leyendo FECHAS_V6.f1.inicio. */
export const FRENTES_INICIO: string = FECHAS_V6.frentes?.inicio ?? FECHAS_V6.f1.inicio;

/** Valores derivados por gen_fechas_v6.js (los mismos que dan las funciones de abajo con FECHAS_V6). */
export const DERIVADOS_V6 = {
  /** último hábil antes del ENCAPS (medio día ENCAPS · protegido para los demás planes) */
  d1HabilEncaps: ${L(d.d1HabilEncaps)},
  /** lunes libre post-ENCAPS (protegido, DJ-2) */
  lunesLibre: ${L(d.lunesLibre)},
  /** reinicio del Step 1 = primer martes > ENCAPS */
  reinicio: ${L(d.reinicio)},
  /** fin de F3 = día hábil anterior al SERUMS */
  f3Fin: ${L(d.f3Fin)},
  /** fin de la inducción SERUMS (inicio + 13 d) */
  adaptacionHasta: ${L(d.adaptacionHasta)},
  /** último día con estudio (D95: sesión mínima) = día de plan anterior al ritual */
  ultimoDiaEstudio: ${L(d.ultimoDiaEstudio)},
  /** ritual de test-day = último día de plan < E−1 */
  ritual: ${L(d.ritual)},
  viajeD1: ${L(d.viajeD1)},
  gonogo: ${L(d.gonogo)},
  convocatoriaTope: ${L(d.convocatoriaTope)},
  /** fecha a RESERVAR (FSMB/Prometric) con el ENCAPS vigente — DJ-1 */
  reserva: ${L(d.reservaActual)},
  semanasF1: ${d.semanasF1},
  /** v7.00: semanas del Step 1 DENTRO de F1 (antes de step1.pausa_desde; v7.00: 0 → la semana del reinicio es la S1) */
  semanasStepF1: ${d.semanasStepF1},
  step1Semanas: ${d.step1Semanas},
  diasF1: ${d.diasF1}, diasF2: ${d.diasF2}, diasF3: ${d.diasF3}, diasF4: ${d.diasF4},
  /** v6.07: filas del tramo 1 del Step 1 = hábiles de F1 en step1.f1_dias_semana (${diasSemanaTxt(F.step1.f1_dias_semana)}) */
  diasStepF1: ${d.diasStepF1},
  /** v6.10: última mañana de Step 1 de F1 (= f1.fin desde la v6.10b); la pausa del Step empieza al día siguiente · v7.00: el día anterior a step1.pausa_desde */
  ultimoStepF1: ${L(d.ultimoStepF1)},
  /** v7.00: nº de sesiones USMLE de mantenimiento (USMLE_MANT_SESIONES) */
  sesionesMant: ${d.sesionesMant},
} as const;

// ── fases (tabla A1 resuelta) ──
export type FaseV6 = 'F1' | 'TRANSICION' | 'F2' | 'LIBRE_POST_ENCAPS' | 'F3' | 'F4' | 'EXAMEN' | 'F5';
export interface FaseV6Info {
  id: FaseV6;
  /** qué se hace (tabla A1) */
  nombre: string;
  /** etiqueta corta para el Home (TodayMission.faseActual, §F) */
  etiqueta: string;
  /** rango de CALENDARIO (inclusive; contiguo con la fase siguiente) · hasta null = abierta */
  desde: string; hasta: string | null;
  /** último día de plan de la fase (F2: medio día del D-1 hábil · F4: ritual) */
  ultimoDiaPlan: string | null;
  diasPlan: number;
  diasSemana: 'L-V' | 'L-S' | null;
  /** depende del ENCAPS / SERUMS / examen provisionales */
  provisional: boolean;
}
export const FASES_V6: FaseV6Info[] = [
${fases.map((x) => '  ' + JSON.stringify(x)).join(',\n')},
];

// ── conjuntos de días ──
/** Días SIN SESIÓN de ningún plan (25-dic, 31-dic, 1-ene, Jueves y Viernes Santo 2027). */
export const SKIP_V6: Set<string> = new Set(FECHAS_V6.skip);
/** Feriados nacionales (gob.pe). En F1 son sesión; en F4, si la posta no programa turno → plantilla L (día doble). */
export const FERIADOS_V6: Set<string> = new Set(FECHAS_V6.feriados);
/** Días protegidos (A3): sin MIR, Research, Derma ni AURUM; solo el ritual (USMLE) y el medio día (ENCAPS) tienen fila. */
export const DIAS_PROTEGIDOS: Set<string> = new Set(FECHAS_V6.protegidos.map((p) => p.fecha));

/** Turno de la posta SERUMS (§B4.1): M mañana 07-13 · T tarde 13-19 · L feriado/sin turno · G guardia. */
export type Turno = 'M' | 'T' | 'L' | 'G';
export const TURNOS: Turno[] = ['M', 'T', 'L', 'G'];
/** Planes con excepciones en esDiaPlan (V3); el resto usa la regla genérica. */
export type PlanV6 = 'usmle' | 'encaps' | 'mir' | 'research' | 'derma' | 'aurum';

// ── calendario (UTC-noon, sin zonas horarias; mismo criterio que los generadores node) ──
const MAX_PASOS = 400; // guarda anti-bucle (fecha inválida)
const _D = (s: string): Date => new Date(s + 'T12:00:00Z');
const _add = (s: string, n: number): string => { const d = _D(s); if (isNaN(d.getTime())) return s; d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const _wd = (s: string): number => _D(s).getUTCDay();
const _diff = (a: string, b: string): number => Math.round((_D(b).getTime() - _D(a).getTime()) / 864e5);
const _lunesDe = (s: string): string => { const w = _wd(s); return _add(s, w === 0 ? -6 : 1 - w); };
const _esHabil = (s: string, skip: Set<string>): boolean => { const w = _wd(s); return w >= 1 && w <= 5 && !skip.has(s); };
const _primerDowTras = (s: string, dow: number): string => {
  let x = _add(s, 1);
  for (let i = 0; i < MAX_PASOS; i++, x = _add(x, 1)) if (_wd(x) === dow) return x;
  throw new Error('fecha inválida: ' + s);
};
const ADJUDICACION_V6: ProtegidoV6[] = FECHAS_V6.protegidos.filter((p) => /adjudicaci|inducci|documentos/i.test(p.motivo));

/** Día de plan «de calendario» (sin protegidos): L-V; L-S desde el inicio del SERUMS (DJ-3); nunca domingo ni SKIP. */
export function esDiaPlanBase(iso: string, serumsInicio: string = FECHAS_V6.serums.inicio, skip: Set<string> = SKIP_V6): boolean {
  const w = _wd(iso);
  if (!(w >= 0) || w === 0 || skip.has(iso)) return false;
  return w <= 5 || iso >= serumsInicio;
}

// ── derivaciones §A4 (mismas reglas y firmas que DATA/_scripts/gen_fechas_v6.js) ──
/** Reinicio del Step 1 = primer MARTES posterior al ENCAPS (DJ-2; vale para examen en sábado o domingo). */
export function reinicioDe(encaps: string = FECHAS_V6.encaps.examen): string { return _primerDowTras(encaps, 2); }
/** Lunes libre post-ENCAPS = primer lunes posterior al ENCAPS. */
export function lunesLibreDe(encaps: string = FECHAS_V6.encaps.examen): string { return _primerDowTras(encaps, 1); }
/** Último día hábil (L-V sin SKIP) estrictamente anterior a \`iso\`. */
export function ultimoHabilAntes(iso: string, skip: Set<string> = SKIP_V6): string {
  let x = _add(iso, -1);
  for (let i = 0; i < MAX_PASOS; i++, x = _add(x, -1)) if (_esHabil(x, skip)) return x;
  throw new Error('fecha inválida: ' + iso);
}
/** Fin de F3 = día hábil anterior al inicio del SERUMS. */
export function f3FinDe(serumsInicio: string = FECHAS_V6.serums.inicio, skip: Set<string> = SKIP_V6): string { return ultimoHabilAntes(serumsInicio, skip); }
/** Fin de la inducción = serums.inicio + 13 d (dos semanas naturales). */
export function adaptacionHastaDe(serumsInicio: string = FECHAS_V6.serums.inicio): string { return _add(serumsInicio, 13); }
/** GO/NO-GO = examen − 49 d (E-49). */
export function gonogoDe(examen: string = FECHAS_V6.step1.examen): string { return _add(examen, -49); }
/** Sin convocatoria a esta fecha, ese ENCAPS queda descartado (regla de los 25 días). */
export function convocatoriaTopeDe(encaps: string = FECHAS_V6.encaps.examen): string { return _add(encaps, -25); }
/** D-1 = viaje a Lima. */
export function viajeD1De(examen: string = FECHAS_V6.step1.examen): string { return _add(examen, -1); }
/** Ritual de test-day = último día de plan anterior a E−1 (nunca la fórmula {E−2}). \`extra\` = protegidos de entrada (adjudicación). */
export function ritualDe(examen: string = FECHAS_V6.step1.examen, serumsInicio: string = FECHAS_V6.serums.inicio, skip: Set<string> = SKIP_V6,
  extra: string[] = ADJUDICACION_V6.map((p) => p.fecha)): string {
  let x = _add(examen, -2);
  for (let i = 0; i < MAX_PASOS; i++, x = _add(x, -1)) if (esDiaPlanBase(x, serumsInicio, skip) && !extra.includes(x)) return x;
  throw new Error('fecha inválida: ' + examen);
}
/** Días protegidos (A3) para un escenario: {último hábil antes del ENCAPS, D-1, ENCAPS, lunes siguiente} ∪ {ritual, E−1, E} ∪ {adjudicación}. */
export function protegidosDe(p: { encaps?: string; encapsProvisional?: boolean; examen?: string; serumsInicio?: string; skip?: Set<string>; adjudicacion?: ProtegidoV6[] } = {}): ProtegidoV6[] {
  const encaps = p.encaps ?? FECHAS_V6.encaps.examen, examen = p.examen ?? FECHAS_V6.step1.examen;
  const serumsInicio = p.serumsInicio ?? FECHAS_V6.serums.inicio, skip = p.skip ?? SKIP_V6, adjudicacion = p.adjudicacion ?? ADJUDICACION_V6;
  const provisional = p.encapsProvisional ?? FECHAS_V6.encaps.provisional;
  const lista: ProtegidoV6[] = [
    { fecha: ultimoHabilAntes(encaps, skip), motivo: 'D-1 hábil ENCAPS' },
    { fecha: _add(encaps, -1), motivo: 'D-1 ENCAPS' },
    { fecha: encaps, motivo: provisional ? 'ENCAPS (provisional)' : 'ENCAPS' },
    { fecha: lunesLibreDe(encaps), motivo: 'lunes libre post-ENCAPS' },
    { fecha: ritualDe(examen, serumsInicio, skip, adjudicacion.map((a) => a.fecha)), motivo: 'ritual test-day' },
    { fecha: viajeD1De(examen), motivo: 'viaje D-1' },
    { fecha: examen, motivo: 'EXAMEN Step 1' },
    ...adjudicacion.map((a) => ({ fecha: a.fecha, motivo: a.motivo })),
  ];
  const vistos = new Set<string>();
  return lista.filter((x) => !vistos.has(x.fecha) && !!vistos.add(x.fecha)).sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
}
/** DJ-1 (Joseph): fecha a RESERVAR por fecha del ENCAPS — ${dj1Texto(DJ1)}${DJ1.length === 1 ? ` (DJ-1 v6.04: examen ${f(DJ1[0].examen)} por decisión de Joseph; v6.00-v6.03: ${dj1Texto(DJ1_V600)})` : ''}. */
export const DJ1_V6: { encapsHasta: string | null; examen: string }[] = ${L(DJ1)};
export function reservaDJ1(encaps: string = FECHAS_V6.encaps.examen): string {
  for (const x of DJ1_V6) if (x.encapsHasta === null || encaps <= x.encapsHasta) return x.examen;
  return FECHAS_V6.step1.planB; // inalcanzable: la última fila de DJ-1 no tiene tope
}
/** Fecha a RESERVAR guardada en el JSON (validada = DJ-1, o la regla de cálculo si fue más tardía) o, si el escenario no está, DJ-1. */
export function reservaStep1(encaps: string = FECHAS_V6.encaps.examen): string { return FECHAS_V6.step1.reserva_por_encaps[encaps] ?? reservaDJ1(encaps); }
/** STEP1_SEMANAS de un escenario = SEMANAS_STEP_F1 (${d.semanasStepF1}: las semanas de F1 antes de step1.pausa_desde; hasta la v6.12, las de F1) + semanas(lunes del reinicio → lunes del examen). */
export function step1SemanasDe(reinicio: string = FECHAS_V6.step1.reinicio, examen: string = FECHAS_V6.step1.examen): number {
  return SEMANAS_STEP_F1 + _diff(_lunesDe(reinicio), _lunesDe(examen)) / 7;
}
/** Reinicio vigente del Step 1 (martes tras el lunes libre post-ENCAPS). */
export function reinicioStep1(): string { return FECHAS_V6.step1.reinicio; }

// ── predicados por fecha ──
export function esProtegido(iso: string): boolean { return DIAS_PROTEGIDOS.has(iso); }
export function motivoProtegido(iso: string): string | null { return FECHAS_V6.protegidos.find((p) => p.fecha === iso)?.motivo ?? null; }
export function esFeriado(iso: string): boolean { return FERIADOS_V6.has(iso); }
/** Step 1 en PAUSA (v7.00: desde step1.pausa_desde = ${f(F.step1.pausa_desde)} —F1, transición, F2 ENCAPS y lunes libre— hasta la víspera del reinicio): estado PAUSA en la app,
 *  sin fila «hoy» (§B2, §F); solo mantenimiento (Anki + usmleMantDe). Hasta la v6.12 empezaba el día siguiente a f1.fin. */
export function enPausaStep1(iso: string): boolean { return iso >= FECHAS_V6.step1.pausa_desde && iso < FECHAS_V6.step1.reinicio; }
/**
 * ¿Es \`iso\` día de plan? Sin \`plan\`: L-V (L-S desde serums.inicio), desde el D1, sin SKIP ni protegidos.
 * Con \`plan\`: 'usmle' añade el ritual (fila T final) y quita la PAUSA y lo posterior al ritual; 'encaps' añade el D-1 hábil
 * (medio día) y quita lo posterior al ENCAPS (excepciones de V3, §H). Los demás planes usan la regla genérica.
 */
export function esDiaPlan(iso: string, plan?: PlanV6): boolean {
  if (iso < FECHAS_V6.f1.inicio) return false;
  if (!esDiaPlanBase(iso)) return false;
  if (DIAS_PROTEGIDOS.has(iso)) {
    if (plan === 'usmle') return iso === FECHAS_V6.step1.ritual;
    if (plan === 'encaps') return iso === DERIVADOS_V6.d1HabilEncaps;
    return false;
  }
  // v6.07: en F1 el Step 1 solo tiene fila los días de step1.f1_dias_semana (${diasSemanaTxt(F.step1.f1_dias_semana)})
  if (plan === 'usmle') return !enPausaStep1(iso) && iso <= FECHAS_V6.step1.ritual && (iso > FECHAS_V6.f1.fin || FECHAS_V6.step1.f1_dias_semana.includes(_wd(iso)));
  if (plan === 'encaps') return iso < FECHAS_V6.encaps.examen;
  return true;
}
/** v6.07 · ¿tiene el Step 1 mañana de plan en F1 este día de la semana? (step1.f1_dias_semana; fuera de F1, siempre true) · v7.00: solo antes de
 *  step1.pausa_desde (v7.00: false en toda F1, la mañana L-V es ENCAPS) */
export function esDiaStepF1(iso: string): boolean { return iso < FECHAS_V6.f1.inicio || iso > FECHAS_V6.f1.fin || (iso < FECHAS_V6.step1.pausa_desde && FECHAS_V6.step1.f1_dias_semana.includes(_wd(iso))); }
/** v7.00 · sesión USMLE de MANTENIMIENTO durante la pausa del Step 1 (step1.mantenimiento): fecha, franja, tramo ('f1' = F1 y la transición · 'f2' = la intensiva),
 *  n (1… en el conjunto) y nTramo (1… dentro de su tramo). HOOK de la guía USMLE: plantillasV6 pinta el bloque «usmle-mant» con esta franja y TodayMission le pide
 *  la guía a usmleGuia (guiaUsmleEnRango) en ella. ${d.sesionesMant} sesiones: ${sesionesUsmleMant(F).filter((x) => x.tramo === 'f1').length} de F1 y la transición (${f(sesionesUsmleMant(F).find((x) => x.tramo === 'f1')?.fecha)} → ${f(sesionesUsmleMant(F).filter((x) => x.tramo === 'f1').at(-1)?.fecha)}) · ${sesionesUsmleMant(F).filter((x) => x.tramo === 'f2').length} de la intensiva (${f(sesionesUsmleMant(F).find((x) => x.tramo === 'f2')?.fecha)} → ${f(sesionesUsmleMant(F).filter((x) => x.tramo === 'f2').at(-1)?.fecha)}). */
export interface SesionUsmleMant { fecha: string; tramo: 'f1' | 'f2'; ini: string; fin: string; n: number; nTramo: number }
export const USMLE_MANT_SESIONES: SesionUsmleMant[] = ${JSON.stringify(sesionesUsmleMant(F))};
const _MANT = new Map<string, SesionUsmleMant>(USMLE_MANT_SESIONES.map((x) => [x.fecha, x]));
/** v7.00 · la sesión USMLE de mantenimiento de \`iso\` o null (gemelo de gen_fechas_v6.usmleMantDe). */
export function usmleMantDe(iso: string): SesionUsmleMant | null { return _MANT.get(iso) ?? null; }
/** Fase v6 de una fecha. Antes del D1 (≤ ${fy(add(F.f1.inicio, -1))}) devuelve 'F1' (la app ya muestra F1 la víspera). */
export function faseV6(iso: string): FaseV6 {
  if (iso < FECHAS_V6.f1.inicio) return 'F1';
  for (const x of FASES_V6) if (iso >= x.desde && (x.hasta === null || iso <= x.hasta)) return x.id;
  return 'F5';
}
export function faseV6Info(iso: string): FaseV6Info { const id = faseV6(iso); return FASES_V6.find((x) => x.id === id) ?? (FASES_V6[0] as FaseV6Info); }

// ── semana del Step 1 (definición única; antes en homeBriefing — §F, r2 · I7) ──
/** Semanas de F1 (calendario: la del ${f(lunesDe(F.f1.inicio))} → la del ${f(lunesDe(F.f1.fin))}). */
export const SEMANAS_F1 = ${d.semanasF1};
/** v7.00 · semanas del Step 1 DENTRO de F1 (las de antes de step1.pausa_desde; ${d.semanasStepF1 ? `S1-S${d.semanasStepF1}` : 'v7.00: ninguna, F1 es pausa → la semana del reinicio es la S1'}). */
export const SEMANAS_STEP_F1 = ${d.semanasStepF1};
/** ${d.step1Semanas} = ${d.semanasStepF1} (Step en F1) + semanas(lunes del reinicio ${f(lunesDe(d.reinicio))} → lunes del examen ${f(lunesDe(F.step1.examen))}); la semana del examen queda fuera (etiqueta 'examen'). */
export const STEP1_SEMANAS = ${d.step1Semanas};
export interface SemanaStep1 {
  /** 0 = antes del D1 · ${d.semanasStepF1 ? `1-${d.semanasStepF1} = F1 · ` : ''}${d.semanasStepF1} durante la PAUSA (no avanza) · ${d.semanasStepF1 + 1}-STEP1_SEMANAS = tramo 2 · STEP1_SEMANAS + 1 = semana del examen */
  n: number;
  /** STEP1_SEMANAS */
  total: number;
  lunes: string; viernes: string; sabado: string;
  /** semanas de la pausa (${d.semanasStepF1 ? f(add(lunesDe(F.f1.fin), 7)) : `el D1, ${f(F.f1.inicio)}`} → la semana anterior al reinicio): semanaLabel = 'PAUSA · ENCAPS' */
  pausa: boolean;
  /** semana del examen Step 1: semanaLabel = 'examen' */
  examen: boolean;
  deload: boolean; deloadMotivo?: string | undefined;
  /** hito(s) del plan en esa semana (si se pasan en \`extras.hitos\`) */
  hito?: string | undefined;
  /** n < 1 o n > total, salvo en la pausa (el chip PAUSA se muestra) */
  fueraDeRango: boolean;
}
/** Datos del plan que la hoja no puede importar (hitosStep1(), DELOAD_SEMANAS de homeBriefing): se pasan aquí. */
export interface SemanaStep1Extras {
  hitos?: { fecha: string; nombre: string }[];
  deloads?: { lunes: string; motivo: string }[];
}
/**
 * Semana del Step 1 (lunes→domingo; determinista, sin reloj): ${d.semanasStepF1 ? `S1-S${d.semanasStepF1} = F1 · pausa (${f(add(lunesDe(F.f1.fin), 7))} → semana del ENCAPS)` : `pausa desde el D1 (${f(F.f1.inicio)}; v7.00: F1 sin mañanas de Step) hasta la semana anterior al reinicio`} →
 * { pausa: true } · desde la semana del reinicio ${d.semanasStepF1} + k · semana del examen → { examen: true }.
 */
export function semanaStep1(iso: string, extras: SemanaStep1Extras = {}): SemanaStep1 {
  const lunes = _lunesDe(iso), lunRein = _lunesDe(FECHAS_V6.step1.reinicio);
  // v7.00: semanas del Step dentro de F1 = las de antes de step1.pausa_desde (SEMANAS_STEP_F1; v7.00: 0)
  const p = FECHAS_V6.step1.pausa_desde, lunFinStep = SEMANAS_STEP_F1 > 0 ? _lunesDe(p > FECHAS_V6.f1.fin ? FECHAS_V6.f1.fin : _add(p, -1)) : null;
  let n: number, pausa = false;
  if (iso < FECHAS_V6.f1.inicio) n = 0;                                   // pre-D1 (días de la semana 1 anteriores al D1)
  else if (lunFinStep && lunes <= lunFinStep) n = 1 + _diff(_lunesDe(FECHAS_V6.f1.inicio), lunes) / 7;
  else if (lunes < lunRein) { n = SEMANAS_STEP_F1; pausa = true; }         // PAUSA · ENCAPS
  else n = SEMANAS_STEP_F1 + 1 + _diff(lunRein, lunes) / 7;               // tramo 2
  const examen = lunes === _lunesDe(FECHAS_V6.step1.examen);
  const domingo = _add(lunes, 6);
  const dl = (extras.deloads ?? []).find((x) => x.lunes === lunes);
  const hito = (extras.hitos ?? []).filter((h) => h.fecha >= lunes && h.fecha <= domingo).map((h) => h.nombre).join(' + ') || undefined;
  return {
    n, total: STEP1_SEMANAS, lunes, viernes: _add(lunes, 4), sabado: _add(lunes, 5), pausa, examen,
    deload: !!dl, deloadMotivo: dl ? dl.motivo : undefined, hito, fueraDeRango: !pausa && (n < 1 || n > STEP1_SEMANAS),
  };
}

// ── ${F.corrida_s1.version}: semana 1 corrida (orden de Joseph del ${fy(F.corrida_s1.decidido)}) ──
/** Parte de un día de reparto: bloques de la plantilla de la fecha de plan «de» (id de bloque de plantillasV6 → desfase en minutos). */
/** v7.00d (mar 1-dic-2026): TRAMO de un bloque repartido = un trozo de su hora de PLAN (desde-hasta) llevado al día real con su desfase (la mañana ENCAPS 4/21 entre
 *  el sáb 5 y el dom 6-dic); «que» = qué lleva ese tramo (para el nombre del bloque). */
export interface TramoCorridaS1 { desde: string; hasta: string; desfase: number; que?: string }
/** v7.00d: «resto» = PIEZA SUELTA de esa fecha de plan, cuyo día real es otro (fechaPlanDe, fechaRealDe y el orden por frente no la miran). */
export interface ParteCorridaS1 { de: string; bloques: Record<string, number | TramoCorridaS1[]>; resto?: boolean }
export type CorridaS1 =
  | { tipo: 'sin_sesion' }
  | { tipo: 'alias'; de: string }
  | { tipo: 'reparto'; de: string; partes: ParteCorridaS1[]; titulo?: string; nota?: string };
/**
 * Semana corrida: ${[`${F.corrida_s1.sin_sesion.map(f).join(' · ')} sin sesión`,
    ...Object.entries(F.corrida_s1.alias).map(([r, de]) => `${f(r)} = plan del ${f(de)}`),
    ...Object.entries(F.corrida_s1.reparto).map(([r, x]) => `${f(r)} = ${x.partes.map((p) => `${Object.keys(p.bloques).join('+')} del ${f(p.de)}`).join(' / ')}`)].join(' · ')}.
 * null fuera de esos días${Object.keys(F.corrida_s1.alias).length || Object.keys(F.corrida_s1.reparto).length
    ? ': el resto del calendario es idéntico (los planes, Supabase, runners y guías conservan su fecha de plan).'
    : ' (sin alias ni reparto: los planes, Supabase, runners y guías ya están re-fechados por el corrimiento).'}
 */
export function corridaS1De(iso: string): CorridaS1 | null {
  const c = FECHAS_V6.corrida_s1;
  if (c.sin_sesion.includes(iso)) return { tipo: 'sin_sesion' };
  const a = c.alias[iso];
  if (a) return { tipo: 'alias', de: a };
  const r = c.reparto[iso];
  return r ? { tipo: 'reparto', de: r.de, partes: r.partes, ...(r.titulo ? { titulo: r.titulo } : {}), ...(r.nota ? { nota: r.nota } : {}) } : null;
}
/** Ids de bloque de plantillasV6 de cada frente (en un día de reparto, la vista de un frente sigue a la parte que tiene su bloque). */
export const BLOQUES_POR_FRENTE: Record<string, string[]> = {
  usmle: ['anki', 'usmle', 'eval', 'anki-sab', 'anki-dom', 'usmle-mant'], mir: ['mir'], encaps: ['encaps', 'encaps-am', 'encaps-am2', 'encaps-am3', 'encaps-am4', 'encaps-pm', 'encaps-dom', 'encaps-dom2', 'encaps-dom3', 'encaps-rec', 'theomed-prep', 'theomed-vivo'], 'research-derma': ['rd'], aurum: ['aurum'],
  liviano: ['liv'], synapse: ['syn', 'syn-rec', 'syn-rec2', 'pc', 'feynman'], vibecoding: ['vibe', 'pc', 'feynman'], business: ['biz'], revision: ['revision'],
};
/** v6.07a: bloque PRINCIPAL de cada frente (en un reparto con varias partes del mismo frente, manda la que lo lleva). */
export const PRINCIPAL_POR_FRENTE: Record<string, string[]> = {
  encaps: ['encaps'], synapse: ['syn'], vibecoding: ['vibe'], business: ['biz'], 'research-derma': ['rd'], mir: ['mir'], aurum: ['aurum'], liviano: ['liv'], revision: ['revision'],
};
/**
 * Fecha de PLAN que toca un día real (vistas por frente): alias → el plan del día anterior · reparto (sáb/dom) → con \`frente\`, la fecha
 * de plan de la parte que lleva un bloque de ese frente ese día (p. ej. dom 25 USMLE → el Anki del propio domingo; sáb 24 USMLE → vie 23);
 * si ese día no tiene bloque del frente, la propia fecha (v6.06d) · día sin sesión → la fila del próximo día con sesión (v6.06e) · resto → la propia.
 */
export function fechaPlanDe(iso: string, frente?: string): string {
  // v6.10y: el alias propio del frente manda sobre el global (corrida_s1.alias_frente)
  const af = frente ? FECHAS_V6.corrida_s1.alias_frente?.[frente] : undefined;
  if (af && af.alias[iso]) return af.alias[iso] as string;
  // v6.11 (mar 24-nov): día real sin sesión de ESE frente (alias_frente.sin_sesion) → la fila del próximo día real con sesión de ese frente
  if (af && (af.sin_sesion ?? []).includes(iso)) {
    const s1 = FECHAS_V6.corrida_s1, sinF = new Set(af.sin_sesion);
    const sig = [...new Set([...Object.keys(af.alias), ...Object.keys(s1.alias), ...Object.keys(s1.reparto)])].filter((r) => r > iso && !sinF.has(r)).sort()[0];
    return sig ? fechaPlanDe(sig, frente) : iso;
  }
  // v6.10w: el día extra que hace la fila de otra fecha de plan de ese frente (sáb 2-ene → jue 31-dic · dom 3-ene → sáb 2-ene · lun 4-ene ENCAPS → sáb 2-ene)
  //   solo en fin de semana: el lun 4-ene (RE-SCAN) tiene su propia fila ENCAPS (dia 33) y el D32 del sáb 2-ene es un bloque más de ese día
  if (frente && [0, 6].includes(new Date(iso + 'T12:00:00Z').getUTCDay())) { const x = extraCorridaDe(iso).find((y) => y.frente === frente); if (x && x.plan !== iso) return x.plan; }
  const c = corridaS1De(iso);
  if (!c) return iso;
  // v6.06e: día sin sesión → la fila del próximo día con sesión (sin esto los hubs marcaban como «hoy» una fila ya repartida a otro día)
  if (c.tipo === 'sin_sesion') {
    const s1 = FECHAS_V6.corrida_s1;
    const sig = [...Object.keys(s1.alias), ...Object.keys(s1.reparto)].filter((r) => r > iso).sort()[0];
    return sig ? fechaPlanDe(sig, frente) : iso;
  }
  if (c.tipo === 'alias' || !frente) return c.de;
  // v6.07a: la parte con el bloque PRINCIPAL del frente; entre varias vigentes, la más antigua (lo que se recupera ese día: sáb 14 SYNAPSE/Business =
  //   el d5 del vie 13; dom 15 ENCAPS = la sesión de las 16:15 del vie 13)
  // v7.00d: sin las PIEZAS SUELTAS (resto): su fecha de plan se hace otro día
  const pri = PRINCIPAL_POR_FRENTE[frente] ?? [];
  const partes = c.partes.filter((p) => !p.resto);
  const dp = partes.filter((p) => Object.keys(p.bloques).some((id) => pri.includes(id))).map((p) => p.de).filter((d) => d >= c.de).sort();
  if (dp.length) return dp[0] as string;
  const ids = BLOQUES_POR_FRENTE[frente] ?? [];
  const ds = partes.filter((p) => Object.keys(p.bloques).some((id) => ids.includes(id))).map((p) => p.de).sort();
  // v6.06e: entre varias partes del frente, la vigente; lo atrasado (SHIP de semanas pasadas) no mueve la posición del frente, salvo la revisión
  const vig = ds.filter((d) => d >= c.de);
  if (vig.length) return vig[vig.length - 1] as string;
  return frente === 'revision' && ds.length ? ds[ds.length - 1] as string : iso;
}
/**
 * Inversa de fechaPlanDe para MOSTRAR fechas (mar 20-oct-2026, a pedido de Joseph: «dice que empieza el 19 y estamos empezando el 20»):
 * día REAL en que se hace la fila cuya fecha de plan es \`plan\` (19 → mar 20 … 22 → vie 23; 23 → sáb 24 o dom 25 según el \`frente\`;
 * sábado nativo 24 → sáb 24 o dom 25 según el frente). Fuera de la semana corrida = la propia. Solo para etiquetas: las filas, el
 * progreso y Supabase siguen con la fecha de plan.
 */
export function fechaRealDe(plan: string, frente?: string): string {
  const c = FECHAS_V6.corrida_s1;
  // v6.10y: el alias propio del frente (y el domingo cuyo SHIP absorbe ese paso) manda sobre el global
  const af = frente ? c.alias_frente?.[frente] : undefined;
  if (af) {
    for (const [r, de] of Object.entries(af.alias)) if (de === plan) return r;
    for (const [r, v] of Object.entries(af.en_ship ?? {})) if ((Array.isArray(v) ? v : [v]).includes(plan)) return r;
  }
  // v6.10w: con \`frente\`, la fecha de plan que un día extra hace de ese frente (corrida_s1.extra { hora, plan })
  if (frente) { const x = extraDePlan(plan, frente); if (x && x.real !== plan) return x.real; }
  // v7.00b: el HUECO LIBRE de ese frente que cede su franja (alias_frente[frente].huecos: Research en suspenso) no tiene día real: la propia fecha de plan
  if (af && (af.huecos ?? []).includes(plan)) return plan;
  for (const [r, de] of Object.entries(c.alias)) if (de === plan) return r;
  // v6.12: el plan que el alias global deja sin día y hace un SÁBADO HÁBIL (corrida_s1.sabado_habil: sáb 26-dic = el plan del lun 21-dic)
  for (const s of c.sabado_habil ?? []) if (planSabadoHabilDe(s) === plan) return s;
  // v7.00a: la fila RECORTADA de ese frente (corrida_s1.recortes) no tiene día real: la propia fecha de plan (no el sábado o el domingo del reparto)
  if (frente && (c.recortes?.[plan]?.frentes ?? []).includes(frente)) return plan;
  const ids = frente ? (BLOQUES_POR_FRENTE[frente] ?? []) : null;
  // v6.07a: primero la parte que lleva el bloque PRINCIPAL del frente (vie 13 ENCAPS → el dom 15 de la sesión de las 16:15, no el sáb 14 de la mañana)
  const pri = frente ? (PRINCIPAL_POR_FRENTE[frente] ?? []) : [];
  // v7.00d: sin las PIEZAS SUELTAS (resto): su día real es otro
  if (pri.length) for (const [r, x] of Object.entries(c.reparto)) for (const p of x.partes) if (!p.resto && p.de === plan && Object.keys(p.bloques).some((id) => pri.includes(id))) return r;
  for (const [r, x] of Object.entries(c.reparto)) for (const p of x.partes) if (!p.resto && p.de === plan && (!ids || Object.keys(p.bloques).some((id) => ids.includes(id)))) return r;
  // v6.06e: la guía de un frente que cita un sábado cuyo bloque es de otro frente (p. ej. la revisión desde USMLE): vale cualquier parte de esa fecha
  if (ids) for (const [r, x] of Object.entries(c.reparto)) if (x.partes.some((p) => !p.resto && p.de === plan)) return r;
  return plan;
}
/** v7.00d (mar 1-dic-2026) · TRAMOS de un bloque repartido (fecha de plan «de», id de bloque «id») en todos los días del reparto, en orden de hora de plan, con
 *  su número (k de n) y su día real: [{ real, desde, hasta, desfase, que?, k, n }] ([] si ese bloque no va en tramos). Lo usa plantillasV6 (id y nombre de cada tramo). */
export function tramosRepartoDe(de: string, id: string): (TramoCorridaS1 & { real: string; k: number; n: number })[] {
  const out: (TramoCorridaS1 & { real: string })[] = [];
  for (const [r, x] of Object.entries(FECHAS_V6.corrida_s1.reparto)) for (const p of x.partes) { const v = p.de === de ? p.bloques[id] : undefined; if (Array.isArray(v)) for (const t of v) out.push({ real: r, ...t }); }
  out.sort((a, b) => (a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : 0));
  return out.map((t, i) => ({ ...t, k: i + 1, n: out.length }));
}
/** v6.12 (mar 24-nov-2026) · ¿es \`iso\` un SÁBADO HÁBIL (corrida_s1.sabado_habil: un día de estudio completo, sin gimnasio ni baile)? */
export function esSabadoHabil(iso: string): boolean { return (FECHAS_V6.corrida_s1.sabado_habil ?? []).includes(iso); }
/** v7.05e (mar 22-dic-2026) · ¿es \`iso\` un SÁBADO SIN GIMNASIO (corrida_s1.sin_gimnasio: la mañana libre del sáb 26-dic)? Sus extras van de 07:15 a 17:00. */
export function esSabadoSinGimnasio(iso: string): boolean { return (FECHAS_V6.corrida_s1.sin_gimnasio ?? []).includes(iso); }
/** v6.12 · fecha de PLAN que hace un SÁBADO HÁBIL (gemelo de gen_fechas_v6.planSabadoHabilDe): el 1.er hábil de plan (L-V, sin SKIP ni feriado) que el alias
 *  GLOBAL deja sin día entre el hábil real anterior al sábado y el siguiente (sáb 26-dic: vie 25 = plan del vie 18 y lun 28 = plan del mar 22 → el lun 21-dic).
 *  null si \`iso\` no es sábado hábil. Sus frentes con alias propio (corrida_s1.alias_frente) hacen ese día lo que diga corrida_s1.extra. */
export function planSabadoHabilDe(iso: string): string | null {
  const c = FECHAS_V6.corrida_s1;
  if (!esSabadoHabil(iso)) return null;
  const ks = Object.keys(c.alias).sort();
  const prev = ks.filter((r) => r < iso).pop(), next = ks.find((r) => r > iso);
  if (!prev) return null; // v7.01n: sin alias después del sábado, el lunes siguiente hace su propio plan
  const hasta = next ? (c.alias[next] as string) : _add(iso, 2);
  for (let d = _add(c.alias[prev] as string, 1); d < hasta; d = _add(d, 1)) { const w = _wd(d); if (w >= 1 && w <= 5 && !SKIP_V6.has(d) && !FERIADOS_V6.has(d)) return d; }
  return null;
}
/** v7.05a (lun 21-dic-2026) · ¿está CORTADO \`frente\` el día \`iso\`? (frentes.cortes: el orden de corte del 📌 de un día que no dio; ese día el frente no tiene
 *  sesión y su plan sigue en la próxima: lo hacen los generadores de Business y LIVIANO). Gemelo de cortesDe de gen_fechas_v6.js. */
export function corteFrenteDe(iso: string, frente: string): boolean {
  return (FECHAS_V6.frentes?.cortes ?? []).some((c) => c.fecha === iso && c.frentes.includes(frente));
}
/** v7.05d (lun 21-dic-2026) · cada CORTE de \`frente\` (frentes.cortes, en orden) con el día extra que lo recupera: el 1.er día de corrida_s1.extra de ese
 *  frente posterior al corte que no recupera ya otro (sáb 26-dic Business = el lun 21-dic · sáb 2-ene Business = el mar 22-dic). extra null = ese corte no se
 *  recupera: el plan del frente queda una sesión por detrás hasta el final (AURUM, mar 22-dic: no hay otro hueco de 60′ hasta el 3-ene). */
/** v7.05d · rótulo de la regla que cortó el día «fecha» (frentes.cortes › por): «regla del 📌: tarde de recuperación ENCAPS» · sin «por», el de los
 *  cortes del lun 21-dic: «orden de corte del 📌: el día no dio» (corto = «orden de corte del 📌», el de los avisos de las guías) */
//   v7.05e: con \`frente\`, su rótulo propio si lo tiene (frentes.cortes › porFrente: el vibecoding del mar 22-dic, «mañana perdida: el día arrancó tarde»)
export function porCorteDe(fecha: string, corto = false, frente?: string): string {
  const c = (FECHAS_V6.frentes?.cortes ?? []).find((x) => x.fecha === fecha);
  return (frente ? c?.porFrente?.[frente] : undefined) ?? c?.por ?? (corto ? 'orden de corte del 📌' : 'orden de corte del 📌: el día no dio');
}
export function cortesRecuperadosDe(frente: string): { corte: string; extra: string | null }[] {
  const cs = (FECHAS_V6.frentes?.cortes ?? []).filter((c) => c.frentes.includes(frente)).map((c) => c.fecha).sort();
  if (!cs.length) return [];
  //   v7.06: + las recuperaciones (frentes.recuperaciones): una sesión doble o en el hueco de otro frente cuenta como un día extra más de esa fecha
  const xs = [...Object.keys(FECHAS_V6.corrida_s1.extra ?? {}).filter((d) => extraCorridaDe(d).some((x) => x.frente === frente)),
    ...(FECHAS_V6.frentes?.recuperaciones ?? []).filter((r) => r.frente === frente).flatMap((r) => Array.from({ length: r.sesiones }, () => r.fecha))].filter((d) => d > (cs[0] as string)).sort();
  return cs.map((c) => { const i = xs.findIndex((d) => d > c); const e = i < 0 ? null : (xs.splice(i, 1)[0] as string); return { corte: c, extra: e }; });
}
/** v7.06 (mar 22-dic-2026) · ¿lleva \`frente\` una sesión DOBLE el día \`iso\`? (frentes.recuperaciones › modo «doble»). */
export function dobleDe(iso: string, frente: string): boolean {
  return (FECHAS_V6.frentes?.recuperaciones ?? []).some((r) => r.fecha === iso && r.frente === frente && r.modo === 'doble');
}
/** v7.06 · los cortes de \`frente\` que se recuperan el día \`iso\` (uno, o dos si ese día extra lleva además una sesión doble). */
export function cortesRecuperadosPorDe(iso: string, frente: string): string[] {
  return cortesRecuperadosDe(frente).filter((p) => p.extra === iso).map((p) => p.corte);
}
/** v7.05d · el corte que recupera el día extra \`iso\` de \`frente\` (cortesRecuperadosDe), o null si ese extra no recupera un corte. */
export function corteRecuperadoPorDe(iso: string, frente: string): string | null {
  return cortesRecuperadosDe(frente).find((p) => p.extra === iso)?.corte ?? null;
}
/** v7.05d · después del día \`iso\`, ¿cuándo vuelve \`frente\` a sus fechas? 'ya' (no le queda ningún corte sin recuperar) · la fecha del último extra que aún
 *  falta (vuelve al hábil siguiente) · null (un corte sin recuperar: su plan queda una sesión por detrás y su fin se corre). */
export function vuelveTrasDe(iso: string, frente: string): 'ya' | string | null {
  const pend = cortesRecuperadosDe(frente).filter((p) => p.corte <= iso && (p.extra === null || p.extra > iso));
  if (!pend.length) return 'ya';
  if (pend.some((p) => p.extra === null)) return null;
  return pend.map((p) => p.extra as string).sort().pop() as string;
}
/** v6.10 · bloques que un día de fin de semana recupera a hora fija (corrida_s1.extra): [{ frente, ini, fin, plan }] por hora; [] si ninguno.
 *  v6.10w: \`plan\` = la fecha de PLAN cuya fila de ese frente se hace a esa hora (la propia fecha si la entrada es solo la franja). */
export function extraCorridaDe(iso: string): { frente: string; ini: string; fin: string; plan: string }[] {
  const x = FECHAS_V6.corrida_s1.extra?.[iso];
  if (!x) return [];
  return Object.entries(x).map(([frente, v]) => {
    const hora = typeof v === 'string' ? v : v.hora, plan = typeof v === 'string' ? iso : (v.plan ?? iso);
    const [ini, fin] = hora.split('-') as [string, string]; return { frente, ini, fin, plan };
  }).sort((a, b) => (a.ini < b.ini ? -1 : a.ini > b.ini ? 1 : 0));
}
/** v6.10w · día REAL y franja en que se hace la fila de \`frente\` con fecha de plan \`plan\` por corrida_s1.extra (o null): sáb 2-ene 07:15 = MIR del jue
 *  31-dic · dom 3-ene 07:15 = MIR del sáb 2-ene. Las guías lo usan para decir «hoy sábado / domingo, a hora fija» con el día de verdad. */
export function extraDePlan(plan: string, frente: string): { real: string; ini: string; fin: string } | null {
  for (const r of Object.keys(FECHAS_V6.corrida_s1.extra ?? {}).sort()) {
    const x = extraCorridaDe(r).find((y) => y.frente === frente && y.plan === plan);
    if (x) return { real: r, ini: x.ini, fin: x.fin };
  }
  return null;
}
/** v6.10q · v6.10y: fechas de PLAN de los pasos del \`frente\` que el SHIP del domingo \`dom\` absorbe y hace PRIMERO, en ese orden (corrida_s1.alias_frente[frente].en_ship);
 *  [] si ninguno. v6.11 (mar 24-nov): lista (dom 29-nov = los pasos 4 y 5 de S1, y después el SHIP). */
export function enShipDe(dom: string, frente: string = 'vibecoding'): string[] {
  const v = FECHAS_V6.corrida_s1.alias_frente?.[frente]?.en_ship?.[dom];
  return v == null ? [] : Array.isArray(v) ? [...v] : [v];
}
/** v7.00a (lun 30-nov-2026): franja FIJA del SHIP del vibecoding del domingo \`dom\` (día real) cuando una semana corrida lo pone a hora fija
 *  (corrida_s1.reparto[dom].ship_hora${Object.entries(F.corrida_s1.reparto).filter(([, x]) => x.ship_hora).map(([r, x]) => `: ${f(r)} ${x.ship_hora}`).join('')}); null = el SHIP de siempre, flexible y sin hora. */
export function shipHoraDe(dom: string): { ini: string; fin: string } | null {
  const h = FECHAS_V6.corrida_s1.reparto[dom]?.ship_hora;
  if (!h) return null;
  const [ini, fin] = h.split('-');
  return ini && fin ? { ini, fin } : null;
}
/** v6.11 (lun 23-nov-2026) · fechas de PLAN que se quedan SIN DÍA REAL con el alias (gen_fechas_v6.planesSinDia, calculado al generar; v6.11 fase 2: por frente y unidos): ninguna (el plan del mié 30-dic tiene día en cada frente).
 *  corridaTexto las pinta «(día por fijar)» (no un día real que hace otro plan) y los repartos por día real las ordenan tras el último día del alias. */
export const PLANES_SIN_DIA: string[] = ${L(planesSinDia(F))};
/** v6.11 · clave de ORDEN por día real de una fecha de plan (gemelo de gen_fechas_v6.ordenRealDe, con el \`frente\` de fechaRealDe): su día real o, si se quedó
 *  sin día (PLANES_SIN_DIA) y ningún día extra la hace para ese frente, justo detrás del último día real del alias («AAAA-MM-DD~»). Solo para ordenar; nunca se pinta. */
export function ordenRealDe(plan: string, frente?: string): string {
  const r = fechaRealDe(plan, frente);
  if (r !== plan || !PLANES_SIN_DIA.includes(plan)) return r;
  const ks = Object.keys(FECHAS_V6.corrida_s1.alias).sort();
  return ks.length ? \`\${ks[ks.length - 1]}~\` : plan;
}
`;
}

// ═══ comprobación: el .ts transpilado da lo mismo que este fichero ═══
function cargarTS(src) {
  let ts;
  try { ts = require(path.join(ROOT, 'node_modules', 'typescript')); } catch { return null; }
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('exports', 'module', 'require', js)(m.exports, m, () => { throw new Error('fechasV6.ts no debe importar nada'); });
  return m.exports;
}
function compararTS(T, F, d) {
  const err = [];
  const eq = (que, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) err.push(`${que}: ts ${JSON.stringify(a)} · node ${JSON.stringify(b)}`); };
  eq('FECHAS_V6', T.FECHAS_V6, F);
  eq('FASES_V6', T.FASES_V6, fasesV6(F, d));
  eq('STEP1_SEMANAS', T.STEP1_SEMANAS, d.step1Semanas);
  eq('SEMANAS_F1', T.SEMANAS_F1, d.semanasF1);
  eq('SEMANAS_STEP_F1', T.SEMANAS_STEP_F1, d.semanasStepF1); // v7.00
  eq('USMLE_MANT_SESIONES', T.USMLE_MANT_SESIONES, sesionesUsmleMant(F)); // v7.00
  eq('PLANES_SIN_DIA', T.PLANES_SIN_DIA, planesSinDia(F)); // v6.11
  eq('DIAS_PROTEGIDOS', [...T.DIAS_PROTEGIDOS], F.protegidos.map((p) => p.fecha));
  eq('BLOQUES_POR_FRENTE', T.BLOQUES_POR_FRENTE, BLOQUES_POR_FRENTE);
  eq('PRINCIPAL_POR_FRENTE', T.PRINCIPAL_POR_FRENTE, PRINCIPAL_POR_FRENTE);
  eq('reinicioStep1()', T.reinicioStep1(), d.reinicio);
  eq('protegidosDe()', T.protegidosDe(), d.protegidos);
  eq('ritualDe()', T.ritualDe(), d.ritual);
  eq('reservaStep1()', T.reservaStep1(), d.reservaActual);
  for (const [k, v] of Object.entries({ d1HabilEncaps: d.d1HabilEncaps, lunesLibre: d.lunesLibre, reinicio: d.reinicio, f3Fin: d.f3Fin, adaptacionHasta: d.adaptacionHasta,
    ultimoDiaEstudio: d.ultimoDiaEstudio, ritual: d.ritual, viajeD1: d.viajeD1, gonogo: d.gonogo, convocatoriaTope: d.convocatoriaTope, reserva: d.reservaActual,
    semanasF1: d.semanasF1, step1Semanas: d.step1Semanas, diasF1: d.diasF1, diasF2: d.diasF2, diasF3: d.diasF3, diasF4: d.diasF4, diasStepF1: d.diasStepF1, ultimoStepF1: d.ultimoStepF1, semanasStepF1: d.semanasStepF1, sesionesMant: d.sesionesMant })) eq('DERIVADOS_V6.' + k, T.DERIVADOS_V6[k], v);
  // predicados, día a día
  const extras = { hitos: [{ fecha: '2026-12-22', nombre: 'NBME 28' }, { fecha: '2027-08-09', nombre: 'GO/NO-GO' }], deloads: [{ lunes: '2026-11-16', motivo: 'x' }] };
  for (const s of rango('2026-09-01', '2028-01-31')) {
    eq('faseV6 ' + s, T.faseV6(s), faseV6(s, F));
    eq('esProtegido ' + s, T.esProtegido(s), esProtegido(s, F));
    eq('enPausaStep1 ' + s, T.enPausaStep1(s), enPausaStep1(s, F));
    eq('esDiaStepF1 ' + s, T.esDiaStepF1(s), esDiaStepF1(s, F)); // v6.07 · v7.00: con step1.pausa_desde
    eq('usmleMantDe ' + s, T.usmleMantDe(s), usmleMantDe(s, F)); // v7.00
    for (const p of [undefined, 'usmle', 'encaps', 'mir', 'research', 'derma', 'aurum']) eq(`esDiaPlan ${s} ${p}`, T.esDiaPlan(s, p), esDiaPlan(s, p, F));
    eq('semanaStep1 ' + s, T.semanaStep1(s, extras), semanaStep1(s, extras, F));
    eq('corridaS1De ' + s, T.corridaS1De(s), corridaS1De(s, F));
    eq('extraCorridaDe ' + s, T.extraCorridaDe(s), extraListaDe(s, F)); // v6.10 · v6.10w: + plan
    eq('fechaPlanDe ' + s, T.fechaPlanDe(s), fechaPlanDe(s, F));
    for (const fr of [...Object.keys(BLOQUES_POR_FRENTE), 'otro']) eq(`fechaPlanDe ${s} ${fr}`, T.fechaPlanDe(s, fr), fechaPlanDe(s, F, fr));
    eq('fechaRealDe ' + s, T.fechaRealDe(s), fechaRealDe(s, F));
    for (const fr of [...Object.keys(BLOQUES_POR_FRENTE), 'otro']) eq(`fechaRealDe ${s} ${fr}`, T.fechaRealDe(s, fr), fechaRealDe(s, F, fr));
    for (const fr of [...Object.keys(BLOQUES_POR_FRENTE), 'otro']) eq(`enShipDe ${s} ${fr}`, T.enShipDe(s, fr), enShipDe(s, F, fr)); // v6.10y
    eq('enShipDe ' + s, T.enShipDe(s), enShipDe(s, F));
    eq('shipHoraDe ' + s, T.shipHoraDe(s), shipHoraDe(s, F)); // v7.00a
    eq('planSabadoHabilDe ' + s, T.planSabadoHabilDe(s), planSabadoHabilDe(s, F)); // v6.12
    for (const fr of [undefined, 'encaps']) eq(`ordenRealDe ${s} ${fr}`, T.ordenRealDe(s, fr), ordenRealDe(s, F, fr)); // v6.12
    if (err.length > 20) break;
  }
  // derivaciones en los escenarios (A5) × los exámenes de prueba (DJ-1 vigente ∪ DJ-1 v6.00: 31-ago · 27-sep · 25-oct) × SERUMS 3-may / 6-may
  // (sensibilidad §B4.3) + un ENCAPS en sábado
  const skip = new Set(F.skip);
  for (const enc of [...F.encaps.escenarios, '2027-03-13', '2027-03-28']) {
    for (const S of ['2027-05-03', '2027-05-06']) {
      for (const E of EXAMENES_PRUEBA) {
        const R = reinicioDe(enc), c = { encaps: enc, encapsProvisional: true, examen: E, serumsInicio: S, skip, adjudicacion: [] };
        eq(`reinicioDe ${enc}`, T.reinicioDe(enc), R);
        eq(`lunesLibreDe ${enc}`, T.lunesLibreDe(enc), lunesLibreDe(enc));
        eq(`ultimoHabilAntes ${enc}`, T.ultimoHabilAntes(enc, skip), ultimoHabilAntes(enc, skip));
        eq(`convocatoriaTopeDe ${enc}`, T.convocatoriaTopeDe(enc), convocatoriaTopeDe(enc));
        eq(`reservaDJ1 ${enc}`, T.reservaDJ1(enc), reservaDJ1(enc));
        eq(`f3FinDe ${S}`, T.f3FinDe(S, skip), f3FinDe(S, skip));
        eq(`adaptacionHastaDe ${S}`, T.adaptacionHastaDe(S), adaptacionHastaDe(S));
        eq(`gonogoDe ${E}`, T.gonogoDe(E), gonogoDe(E));
        eq(`viajeD1De ${E}`, T.viajeD1De(E), viajeD1De(E));
        eq(`ritualDe ${E} ${S}`, T.ritualDe(E, S, skip, []), ritualDe(E, S, skip, []));
        eq(`protegidosDe ${enc} ${E} ${S}`, T.protegidosDe(c), protegidosDe(c));
        eq(`step1SemanasDe ${R} ${E}`, T.step1SemanasDe(R, E), step1SemanasDe(R, E, semanasStepF1De(F)));
      }
    }
  }
  return err;
}

// ═══ main ═══
function main() {
  const argv = process.argv.slice(2);
  const soloCheck = argv.includes('--check'), calculo = argv.includes('--calculo');
  const F = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8').replace(/^﻿/, ''));
  const dif = validar(F, { calculo });
  if (dif.length) {
    console.error(`✗ _fechas_v6.json: ${dif.length} valor(es) guardado(s) ≠ derivado(s) — ABORTO (V6_ESPEC §A4), no se escribe nada:`);
    for (const x of dif) console.error(`  · ${x.campo}: guardado ${JSON.stringify(x.guardado)} · derivado ${JSON.stringify(x.derivado)}`);
    process.exit(1);
  }
  const d = derivar(F, { calculo });
  const errFases = comprobarFases(fasesV6(F, d));
  if (errFases.length) { console.error('✗ ' + errFases.join('\n✗ ')); process.exit(1); }
  console.log(`✓ _fechas_v6.json ${F.version}: guardado = derivado (reinicio ${fy(d.reinicio)} · gonogo ${fy(d.gonogo)} · ritual ${f(d.ritual)} · viaje ${f(d.viajeD1)} · ` +
    `inducción → ${f(d.adaptacionHasta)} · convocatoria tope ${f(d.convocatoriaTope)} · ${d.protegidos.length} protegidos · reserva ${f(F.encaps.examen)} → ${fy(d.reservaActual)})`);
  console.log(`  reserva por escenario (DJ-1): ${Object.entries(d.reserva).map(([e, r]) => `${f(e)} → ${f(r)}`).join(' · ')}`);
  if (calculo) {
    for (const [e, c] of Object.entries(d.calculo)) {
      const dj = reservaDJ1(e);
      console.log(`  cálculo ${f(e)} (reinicio ${f(reinicioDe(e))}): ${c.detalle.map((x) => `${f(x.E)} piso ${x.piso >= 0 ? '+' : ''}${x.piso} h · déficit ${x.def} u`).join(' | ')} → ${c.reserva ? f(c.reserva) : 'NINGUNA (extensión)'}` +
        (c.reserva === dj ? ' = DJ-1 ✓' : ` ≠ DJ-1 ${f(dj)} → manda la más tardía · AVISAR A JOSEPH`));
    }
  }
  console.log('  fases: ' + fasesV6(F, d).map((x) => `${x.id} ${f(x.desde)}→${x.hasta ? f(x.hasta) : '…'}${x.diasPlan ? ' (' + x.diasPlan + ')' : ''}`).join(' · '));
  console.log(`  STEP1_SEMANAS ${d.step1Semanas} (semanas del Step en F1: ${d.semanasStepF1}; F1: ${d.semanasF1} semanas) · último día con estudio ${f(d.ultimoDiaEstudio)} · F3 fin ${f(d.f3Fin)} · Step 1 en F1: ${d.diasStepF1} mañanas (${diasSemanaTxt(F.step1.f1_dias_semana)} antes de la pausa; pausa desde el ${f(F.step1.pausa_desde)}, semanas del Step en F1 ${d.semanasStepF1}) · mantenimiento: ${d.sesionesMant} sesiones USMLE (${sesionesUsmleMant(F).map((x) => f(x.fecha)).join(' · ')})`);
  if (Object.keys(F.corrida_s1.extra || {}).length) console.log('  corrida_s1.extra (v6.10): ' + Object.entries(F.corrida_s1.extra).map(([dd, x]) => `${f(dd)} ${Object.entries(x).map(([k, v]) => `${k} ${typeof v === 'string' ? v : `${v.hora} (plan ${f(v.plan)})`}`).join(', ')}`).join(' · '));
  const ts = emitirTS(F, d);
  const T = cargarTS(ts);
  if (!T) console.warn('⚠ typescript no disponible en node_modules: no se pudo comprobar el .ts contra node');
  else {
    const err = compararTS(T, F, d);
    if (err.length) { console.error(`✗ fechasV6.ts ≠ gen_fechas_v6.js (${err.length}+ diferencias) — ABORTO, no se escribe:\n  ` + err.slice(0, 20).join('\n  ')); process.exit(1); }
    console.log(`✓ fechasV6.ts (transpilado en memoria) = gen_fechas_v6.js: 0 diferencias (2026-09-01 → 2028-01-31 · ${F.encaps.escenarios.length + 2} ENCAPS × 2 SERUMS × ${EXAMENES_PRUEBA.length} exámenes)`);
  }
  if (soloCheck) {
    const actual = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
    if (actual !== ts) { console.error(`✗ ${path.relative(ROOT, OUT)} no está al día (correr sin --check)`); process.exit(1); }
    console.log(`✓ ${path.relative(ROOT, OUT)} al día`);
    return;
  }
  fs.writeFileSync(OUT, ts, 'utf8');
  console.log(`→ ${path.relative(ROOT, OUT)} (${ts.length} chars)`);
}

module.exports = {
  // rutas
  JSON_FILE, OUT,
  // calendario
  add, wd, diff, lunesDe, rango, f, fy, esISO, esHabil, habLV, esDiaPlanBase, diasStepF1De, ultimoStepF1De, diasSemanaTxt, VENTANAS_FINDE, // v6.10: + ultimoStepF1De, VENTANAS_FINDE
  // v7.00: pausa del Step 1 desde step1.pausa_desde y sesiones USMLE de mantenimiento (step1.mantenimiento)
  esDiaStepF1, semanasStepF1De, usmleMantDe, sesionesUsmleMant, comprobarMantenimiento, rachasTxt,
  // derivaciones §A4
  reinicioDe, lunesLibreDe, ultimoHabilAntes, f3FinDe, adaptacionHastaDe, gonogoDe, convocatoriaTopeDe, viajeD1De, ritualDe, protegidosDe,
  DJ1, DJ1_V600, EXAMENES_PRUEBA, dj1Texto, reservaDJ1, reservaCalculo, colchonPiso, semanasF1De, step1SemanasDe, RX_ADJUDICACION,
  // JSON
  cargarFechasV6, validar, derivar, ctxDe, comprobarForma,
  // fases y predicados (F opcional = el JSON validado)
  fasesV6, faseV6, esProtegido, enPausaStep1, esDiaPlan, semanaStep1, extraListaDe, extraNorm, extraHabilesDe, cortesDe, recuperacionesDe, FRENTES_CON_CORTES, // v6.10w: + extraListaDe, extraNorm, extraHabilesDe · v7.05a: + cortesDe, FRENTES_CON_CORTES
  // v6.02d: semana 1 corrida (alias en la consulta)
  comprobarCorridaS1, corridaS1De, fechaPlanDe, fechaRealDe, BLOQUES_POR_FRENTE,
  // v7.02: D1 propio de los frentes de tarde (frentes.inicio)
  comprobarFrentes, frentesInicioDe,
  // v7.00d: tramos de un bloque repartido · piezas sueltas (resto) · día propio con piezas
  comprobarTramos, tramosRepartoDe,
  // v6.12: el plan que hace un sábado hábil (corrida_s1.sabado_habil)
  planSabadoHabilDe,
  // v6.10y: alias propio de un frente (corrida_s1.alias_frente) · el paso que absorbe un SHIP del domingo
  comprobarAliasFrente, aliasFrenteDe, enShipDe, enShipLista,
  // v7.00a: el SHIP de un domingo a hora fija (corrida_s1.reparto[dom].ship_hora)
  shipHoraDe,
  // v6.10d: alias → los generadores no cuentan como perdido el día cuyo plan hace otro día real
  sinSesionPlan, corrimientoRefecha,
  // v6.11: planes que se quedan sin día real (el mié 30-dic) y su clave de orden
  planesSinDia, ordenRealDe,
  // v6.11 fase 2: por frente
  FRENTES_CORRIDA, FILAS_FUERA_CORRIDA, planesHechosDe, comprobarPorFrente,
  // v7.00a: filas recortadas del reparto del fin de semana (corrida_s1.recortes)
  comprobarRecortes, recortadaDe,
  // v7.00b: huecos libres que ceden su franja (alias_frente[fr].huecos) · ventana de un bloque extra en un L-V de la semana corrida
  huecoDe, VENTANA_LV_CORRIDA,
};

if (require.main === module) main();
