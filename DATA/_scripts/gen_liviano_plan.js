// gen_liviano_plan.js — GENERA el motor día-a-día de LIVIANO Academia (90 días L-V):
//
//   src/lib/livianoStudyPlan.ts               (LIV_DIAS · LIV_META · LIV_FRANJAS · colores)
//   src/lib/livianoCasos.ts                   (LIV_CASOS · LIV_RUBRICA · LIV_DRILLS · LIV_ANKI_CARDS · decks)
//   DATA/BUSINESS/ANKI_COLA/LIVIANO_mecanismo.csv   (CSV importable en Anki: deck APEX::LIVIANO::<modulo>)
//
// Fuente ÚNICA: DATA/BUSINESS/liviano_curriculum.json (módulos → temas → estudio/aplicación/fuente/min,
// tarjetas Anki de MECANISMO por tema, drills de cifras ancla, 16 casos únicos + rúbrica).
// NO editar los .ts generados a mano: editar el JSON y regenerar.
//
// Reglas de calendario (idénticas a remap_inicio.js / gen_aurum_plan.js):
//  · INICIO = argv[2] (YYYY-MM-DD; default = inicioDefault del JSON = lun 2026-11-02 desde v6.06 —v6.05: lun 2026-10-26 · hasta v6.03: lun 2026-09-07, v5.6—; el pipeline pasa siempre la fecha:
//    v5.20 = v6.00 = mié 2026-10-07 → 90 días hasta el vie 12-feb-2027 · v6.01 = lun 2026-10-12 → mié 17-feb-2027 · v6.02 = lun 2026-10-19 → mié 24-feb-2027 · v6.03 = mié 2026-10-21 → vie 26-feb-2027 · v6.05 = lun 2026-10-26 → mié 3-mar-2027 · v6.06 = lun 2026-11-02 → mié 10-mar-2027).
//  · 90 días HÁBILES L-V consecutivos; salta SÁB/DOM y los feriados fijos del JSON (25-dic · 31-dic · 1-ene).
//  · Los 16 CASOS caen en VIERNES reales (invariante que antes garantizaba liviano_reslot_viernes.js).
//    Si hay más viernes que casos (v5.20: 17 viernes), los casos van en los PRIMEROS viernes con ≥2 días de contenido delante y el
//    viernes sobrante es el ÚLTIMO (vie 12-feb, contenido) → caso 16 = vie 5-feb, antes del capstone (jue 11-feb). Hasta v5.19 se
//    saltaban los PRIMEROS viernes (semana parcial de arranque).
//  · pretest:true en cada LUNES con semana previa (v6.10e: RECALL EN BLANCO de D-7 —1 línea por lección—; hasta la v6.10d, «pre-test ciego 5Q»; dentro de los 25' de estudio).
//  · drill:true en los temas marcados en el JSON (drill de cifras ancla ciego cada ~20 días).
//  · casoId en las filas de viernes; el detalle clínico + rúbrica vive en livianoCasos.ts.
//
// Formato de fila (remap_inicio.js bloque 7 lo parsea con regex "fecha":"YYYY-MM-DD","wd":"..."):
//   {"d":..,"fecha":"..","wd":"..","modulo":..,"tema":..,"estudio":..,"aplicacion":..,"fuente":..,"min":..,
//    "casoId"?:n,"pretest"?:true,"drill"?:true}
// LIV_META mantiene EXACTAMENTE  inicio: 'YYYY-MM-DD', fin: 'YYYY-MM-DD', totalDias: 90  (regex del remap).
//
// v6.01 (10-oct-2026 · corrimiento D1 = lun 12-oct): 90 hábiles lun 12-oct → mié 17-feb-2027 (+3 hábiles; el fin se AMPLÍA, nada se recorta).
//    Con D1 en lunes hay EXACTAMENTE 16 viernes → los 16 casos van uno por viernes (vie 16-oct … caso 16 = vie 12-feb, D87) y ningún viernes
//    sobra; el caso 16 sigue ANTES del capstone (D89 mar 16-feb) y la revisión trimestral II + cierre es el D90 mié 17-feb. Revisión
//    trimestral I = D46 lun 14-dic. Módulo 7 (Acceso en Perú) = D39 + D41-D44 (jue 3 → jue 10-dic) con el caso 8 el D40 vie 4-dic y el caso 9
//    el D45 vie 11-dic → src/lib/empresaData.ts (planDia / planDias / fechaPlan) re-sincronizado a mano con estas filas.
// v6.02 (17-oct-2026 · corrimiento D1 = lun 19-oct): 90 hábiles lun 19-oct → mié 24-feb-2027 (+5 hábiles; el fin se AMPLÍA, nada se recorta).
//    Siguen saliendo EXACTAMENTE 16 viernes (9 hasta el vie 18-dic + 7 desde el vie 8-ene; los vie 25-dic y 1-ene son SKIP) → un caso por viernes;
//    D1-D49 conservan su D# (una semana después); el caso 10 pasa del D50 vie 18-dic (v6.01) al D57 vie 8-ene y la síntesis M3 + drill del D57 al
//    D56 jue 7-ene (drills D37 · D56 · D75 · D88 = mar 8-dic · jue 7-ene · mié 3-feb · lun 22-feb). Caso 16 = D87 vie 19-feb, capstone D89 mar
//    23-feb, revisión trimestral I D46 lun 21-dic · II D90 mié 24-feb. Módulo 7 = D39 + D41-D44 (jue 10 → jue 17-dic), caso 8 D40 vie 11-dic,
//    caso 9 D45 vie 18-dic → src/lib/empresaData.ts re-sincronizado (fechas, revisiones D46/D90 y planDias de la síntesis M3: [56, 66]).
// v6.03 (20-oct-2026 · corrimiento D1 = mié 21-oct; lun 19 y mar 20-oct sin estudio): 90 hábiles mié 21-oct → VIE 26-FEB-2027 (+2 hábiles; el fin se
//    AMPLÍA, nada se recorta: mismo contenido en el mismo orden, mismos 16 casos, 18 pre-tests y 4 drills). Con D1 en miércoles hay 17 viernes →
//    los 16 casos van en los PRIMEROS viernes con ≥2 días de contenido delante (regla v5.20) y el viernes que sobra es el ÚLTIMO (vie 26-feb =
//    D90, REVISIÓN TRIMESTRAL II + cierre). Los D# vuelven al patrón de v6.00 = v5.20 (D1 también en miércoles): caso 1 = D3 vie 23-oct … caso 8
//    D38 vie 11-dic · caso 9 D43 vie 18-dic · caso 10 D55 vie 8-ene · caso 15 D80 vie 12-feb · caso 16 (integral) D85 vie 19-feb, ANTES del repaso
//    integral D88 mié 24-feb y del capstone D89 jue 25-feb. Drills D37 · D57 · D76 · D88 = jue 10-dic · mar 12-ene · lun 8-feb · mié 24-feb.
//    Módulo 7 (Acceso en Perú) = D40-D42 + D44-D45 (mar 15 → mar 22-dic) con el caso 9 el D43 vie 18-dic en medio; revisión trimestral I = D46 mié
//    23-dic. Síntesis M1 D20 · M2 D39 · M3 D57 (+ drill) · M4 D67 · M6 D76 (+ drill) · M5 D87 → src/lib/empresaData.ts re-sincronizado a mano.
//    CSV Anki: importar el D16 mié 11-nov-2026 (10 tarjetas de MECANISMO del módulo 1).
// v6.05 (24-oct-2026 · corrimiento D1 = lun 26-oct; no se estudió del lun 19 al dom 25-oct; orden de Joseph «todo inicia el lunes 26 … no quites
//    temas, solamente corre lo que está faltando»): 90 hábiles lun 26-oct → MIÉ 3-MAR-2027 (+3 hábiles sobre v6.03 = +5 sobre v6.02; el fin se AMPLÍA,
//    nada se recorta: mismo contenido en el mismo orden, mismos 16 casos, 18 pre-tests y 4 drills). Con D1 en lunes vuelve a haber EXACTAMENTE 16
//    viernes (8 hasta el vie 18-dic + 8 desde el vie 8-ene; los vie 25-dic y 1-ene son SKIP) → un caso por viernes y ningún viernes sobra: caso 1 =
//    D5 vie 30-oct … caso 8 D40 vie 18-dic · caso 9 D52 vie 8-ene (el 1.er viernes tras los feriados) · caso 10 D57 vie 15-ene … caso 15 D82 vie
//    19-feb · caso 16 (integral) D87 vie 26-feb, ANTES del repaso integral D88 lun 1-mar y del capstone D89 mar 2-mar; revisión trimestral II + cierre
//    D90 mié 3-mar. Módulo 7 (Acceso en Perú) = D39 + D41-D44 (jue 17 → jue 24-dic) con el caso 8 el D40 vie 18-dic en medio; revisión trimestral
//    I = D45 lun 28-dic (v6.03: D46). Drills D37 · D56 · D75 · D88 = mar 15-dic · jue 14-ene · mié 10-feb · lun 1-mar. Síntesis M1 D19 · M2 D38 ·
//    M3 D56 (+ drill) · M4 D66 · M6 D75 (+ drill) · M5 D86 → src/lib/empresaData.ts re-sincronizado a mano. CSV Anki: importar el D16 lun 16-nov-2026
//    (10 tarjetas de MECANISMO del módulo 1).
// v6.06 (31-oct-2026 · corrimiento D1 = lun 2-nov; la semana del lun 26-oct tampoco se estudió; orden de Joseph «reestructura todo a partir del
//    2 de noviembre … corre nada más, corre también las fechas límite … para no perder materias, tan solamente corre»): 90 hábiles lun 2-nov →
//    MIÉ 10-MAR-2027 (+5 hábiles sobre v6.05, una semana exacta; el fin se AMPLÍA, nada se recorta: mismo contenido en el mismo orden, mismos 16
//    casos, 18 pre-tests y 4 drills; antes de los PROTEGIDOS vie 12 → lun 15-mar, así que no hace falta saltarlos). Con D1 en lunes hay EXACTAMENTE
//    16 viernes (7 hasta el vie 18-dic + 9 desde el vie 8-ene; los vie 25-dic y 1-ene son SKIP) → un caso por viernes: caso 1 = D5 vie 6-nov …
//    caso 7 D35 vie 18-dic · caso 8 D47 vie 8-ene (el 1.er viernes tras los feriados; v6.05: D40 vie 18-dic) · caso 9 (acceso) D52 vie 15-ene …
//    caso 15 D82 vie 26-feb · caso 16 (integral) D87 vie 5-mar, ANTES del repaso integral D88 lun 8-mar y del capstone D89 mar 9-mar; revisión
//    trimestral II + cierre D90 mié 10-mar (semana del ENCAPS: LIVIANO 17:15 en F2; el jue 11-mar, D-2, ya no hay LIVIANO). Módulo 7 (Acceso en
//    Perú) = D39-D43 SEGUIDOS (jue 24-dic → lun 4-ene: registro jue 24 · condición lun 28 · precio mar 29 · magistral mié 30-dic · cadena de frío
//    lun 4-ene; sin caso en medio); revisión trimestral I = D44 mar 5-ene (v6.05: D45 lun 28-dic). Drills D37 · D56 · D75 · D88 = mar 22-dic · jue
//    21-ene · mié 17-feb · lun 8-mar. Síntesis M1 D19 · M2 D38 · M3 D56 (+ drill) · M4 D66 · M6 D75 (+ drill) · M5 D86 → src/lib/empresaData.ts
//    re-sincronizado a mano. CSV Anki: importar el D16 lun 23-nov-2026 (10 tarjetas de MECANISMO del módulo 1).
// v6.07 (8-nov-2026 · corrimiento D1 = lun 9-nov; la semana del lun 2-nov no se estudió; orden de Joseph del dom 8-nov; secundarios +5 hábiles):
//    90 hábiles lun 9-nov → el fin se AMPLÍA (mismo contenido en el mismo orden, mismos 16 casos, pre-tests y drills; nada se recorta). REGLA NUEVA:
//    el plan ya cruza la semana del ENCAPS → no son días de plan los SKIP y los PROTEGIDOS de _fechas_v6.json (vie 12 y lun 15-mar; jue 25 / vie
//    26-mar, Semana Santa) ni el D-2 del ENCAPS (jue 11-mar, dress rehearsal: plantillasV6 no pinta LIVIANO ese día). Lo que no cabe antes va
//    después, en F3 (mar 16-mar →). Con START ≤ 2-nov el plan terminaba antes del jue 11-mar: las fechas de v6.00-v6.06 se reproducen igual.
//    Resultado: lun 9-nov → LUN 22-MAR-2027 (90). Siguen saliendo EXACTAMENTE 16 viernes (6 hasta el vie 18-dic + 10 desde el vie 8-ene; el vie 12-mar
//    es PROTEGIDO) → un caso por viernes: caso 1 = D5 vie 13-nov … caso 6 D30 vie 18-dic · caso 7 D42 vie 8-ene (en medio del módulo 7) · caso 8 D47
//    vie 15-ene · caso 9 (acceso) D52 vie 22-ene … caso 15 D82 vie 5-mar · caso 16 (integral) D89 vie 19-mar, ya en F3 y DESPUÉS del repaso integral
//    D87 mié 17-mar y del capstone D88 jue 18-mar (el 16.º viernes cae ahí; antes de la revisión trimestral II + cierre D90 lun 22-mar). Módulo 7
//    (Acceso en Perú) = D38-D41 + D43 (lun 4 → lun 11-ene). Revisión trimestral I = D44 mar 12-ene. Drills D36 · D56 · D75 · D87 = mar 29-dic ·
//    jue 28-ene · mié 24-feb · mié 17-mar. Síntesis M1 D19 · M2 D37 · M3 D56 (+ drill) · M4 D66 · M6 D75 (+ drill) · M5 D86 · capstone D88 →
//    src/lib/empresaData.ts re-sincronizado a mano. CSV Anki: importar el D16 lun 30-nov-2026 (10 tarjetas de MECANISMO del módulo 1).
// v6.08 (14-nov-2026 · corrimiento D1 = lun 16-nov; la semana del lun 9-nov tampoco se estudió; Joseph: «todo inicia el lunes 16 … alarga las fechas
//    límite»): 90 hábiles desde el lun 16-nov acaban el mié 31-mar y solo traen 15 viernes (5 hasta el vie 18-dic + 10 desde el vie 8-ene; el vie
//    12-mar es PROTEGIDO y el vie 26-mar Viernes Santo) → REGLA NUEVA: el calendario se ALARGA hasta el viernes del último caso (el 16.º viernes
//    disponible: vie 2-abr, +2 hábiles); contenido y casos intactos, mismas 90 filas D1-D90; los 2 hábiles no-viernes que sobran tras el último tema
//    (mié 31-mar y jue 1-abr) quedan SIN LIVIANO (huecos, sin fila; plantillasV6 no pinta el bloque esos días). Resultado: lun 16-nov → VIE 2-ABR-2027:
//    caso 1 = D5 vie 20-nov … caso 5 D25 vie 18-dic · caso 6 D37 vie 8-ene · caso 7 D42 vie 15-ene (en medio del módulo 7) · caso 8 D47 vie 22-ene ·
//    caso 9 (acceso) D52 vie 29-ene … caso 14 D77 vie 5-mar · caso 15 D84 vie 19-mar (F3) · caso 16 (integral) D90 vie 2-abr, DESPUÉS del repaso
//    integral I (D87 mié 24-mar), del capstone (D88 lun 29-mar) y de la revisión trimestral II + cierre (D89 mar 30-mar). Módulo 7 = D38-D41 + D43
//    (lun 11 → lun 18-ene); revisión trimestral I = D44 mar 19-ene. Drills D35 · D56 · D75 · D87 = mié 6-ene · jue 4-feb · mié 3-mar · mié 24-mar.
//    Síntesis M1 D19 · M2 D36 · M3 D56 (+ drill) · M4 D66 · M6 D75 (+ drill) · M5 D86 · capstone D88 → src/lib/empresaData.ts re-sincronizado a mano
//    (revisión trimestral II = D89). CSV Anki: importar el D16 lun 7-dic-2026 (10 tarjetas de MECANISMO del módulo 1). Con 16 viernes o más (v6.00-
//    v6.07) la regla no entra: las fechas de antes se reproducen igual.
// v6.09 (16-nov-2026 · D1 = mar 17-nov; el lun 16 no se estudió y el jue 31-dic deja de ser SKIP —también en DATA/BUSINESS/liviano_curriculum.json
//   skipFijos e inicioDefault—): las 90 filas corren UN hábil dentro de F1 y el jue 31-dic recupera el día → desde el lun 4-ene todo cae igual que en la
//   v6.08 (misma D, mismos casos, fin vie 2-abr con los huecos mié 31-mar y jue 1-abr).
//   v6.09 (rev. joseph 10): en F1 ningún CASO antes de la lección que lo prepara. Con el D1 en martes, cada viernes de F1 llegaba con 3 de sus 4 lecciones
//   (la 4.ª corría al lunes: CASO 4 «El escéptico» antes de «Síntesis módulo 1»; CASO 5 antes de SELECT). REGLA (= Business, gen_business_plan.py): hasta
//   transicion.hasta, el caso k exige LECC_POR_CASO·k = 4·k lecciones dadas (las de un D1 en lunes); si su viernes llega corto, el viernes lleva la lección
//   que falta y el caso va el LUNES siguiente («LUNES CASO k/16», con el pre-test del lunes): vie 20 Resistencia leptínica · lun 23 CASO 1 … vie 18-dic
//   SELECT · lun 21-dic CASO 5 → los casos de F1 vuelven a D5, D10, D15, D20, D25 (= v6.08). Desde el 4-ene la regla no entra (2027 idéntico). Con un D1
//   en lunes, nada cambia.
// v6.10 (17-nov-2026 · D1 = mié 18-nov; el mar 17 tampoco se estudió; Joseph: «todo inicia mañana, el 18 es el primer día; corre nomás un día»):
//   node DATA/_scripts/gen_liviano_plan.js 2026-11-18 → d1-d13 corren UN hábil (mié 18-nov … vie 4-dic) y el d14 va el DOM 6-DIC 08:15-09:00 (hábil EXTRA
//   de _fechas_v6.json › corrida_s1.extra[fecha].liviano) → el d15 = LUNES CASO 3/16 sigue el lun 7-dic y desde ahí TODO idéntico a la v6.09 (fin vie
//   2-abr). Con el D1 en miércoles, los CASOS 1 y 2 de F1 se difieren al MARTES (24-nov y 1-dic: «MARTES CASO k/16», tras sus 4 lecciones; la regla del
//   caso diferido admite cualquier día L-V de F1) y el pre-test ciego 5Q sigue el LUNES (lun 23 y lun 30-nov, dentro de la lección). inicioDefault del JSON
//   = 2026-11-18. Un día extra nunca es SKIP, protegido, D-2 del ENCAPS ni día sin sesión, y su franja tiene los minutos de la fila (ABORTA si no).
// v6.10c (17-nov-2026, decisión de Joseph de las 17:20: corrimiento LITERAL, sin recuperación por partes): el hábil extra pasa al SÁB 2-ENE 16:15-17:00
//   (corrida_s1.extra['2027-01-02'].liviano) → d1-d31 corren UN hábil (mié 18-nov … jue 31-dic: CASOS 1-5 en MARTES 24-nov, 1, 8, 15 y 22-dic; pre-test
//   ciego los lunes) y el d32 va el sáb 2-ene; desde el d33 (lun 4-ene, pre-test) todo idéntico (fin vie 2-abr).
// v6.10e (18-nov-2026 · BASE CERO y PREGUNTAS REALES, orden de Joseph «las preguntas tienen que ser REALES; todos partimos de cero»): mismas filas, fechas y
//   minutos; cambia el CONTENIDO de dos evaluaciones: (1) el «pre-test ciego 5Q» del lunes (5 tarjetas escritas por Claude) → RECALL EN BLANCO (LIV_RECALL:
//   1 ítem por fila de D-5…D-1, pista = título, respuesta = tarjeta / decisiones del caso + fuente); (2) el drill de cifras ancla → TABLA EN BLANCO con la
//   fuente primaria en cada respuesta (FUENTES_DRILL; «A VERIFICAR» si el plan no la fija). Sin banco real propio: ver DATA/BUSINESS/METODO_BASE_CERO.md.
// Determinista (sin Date.now()/Math.random). Regenerar:  node DATA/_scripts/gen_liviano_plan.js 2026-11-18   (v6.10; v6.09: 2026-11-17 · v6.08: 2026-11-16 · v6.07: 2026-11-09 · v6.06: 2026-11-02 · v6.05: 2026-10-26 · v6.03: 2026-10-21 · v6.02: 2026-10-19 · v6.01: 2026-10-12 · v6.00 = v5.20: 2026-10-07; v5.6: 2026-09-07)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const CUR_PATH = path.join(ROOT, 'DATA', 'BUSINESS', 'liviano_curriculum.json');
const OUT_PLAN = path.join(ROOT, 'src', 'lib', 'livianoStudyPlan.ts');
const OUT_CASOS = path.join(ROOT, 'src', 'lib', 'livianoCasos.ts');
const OUT_CSV = path.join(ROOT, 'DATA', 'BUSINESS', 'ANKI_COLA', 'LIVIANO_mecanismo.csv');

const CUR = JSON.parse(fs.readFileSync(CUR_PATH, 'utf8'));
// v6.09b (S1, 17-nov-2026): `--check` = genera en memoria y compara con los 3 ficheros en disco sin escribir (la batería lo llama así; antes abortaba
//   como START inválido). START = el 1.er argumento que no es un flag (default: inicioDefault del JSON).
const CHECK = process.argv.includes('--check');
const DIFIERE = [];
const sinCR = (x) => x.split('\r\n').join('\n');
const escribe = (f, txt) => { if (!CHECK) { fs.writeFileSync(f, txt, 'utf8'); return; } if (!fs.existsSync(f) || sinCR(fs.readFileSync(f, 'utf8')) !== sinCR(txt)) DIFIERE.push(path.relative(ROOT, f)); };
const START = process.argv.slice(2).find((a) => !a.startsWith('--')) || CUR.inicioDefault;
if (!/^20\d\d-\d\d-\d\d$/.test(START)) throw new Error('START inválido (YYYY-MM-DD): ' + START);
const TOTAL = CUR.totalDias || 90;
// v6.07: + SKIP y PROTEGIDOS de _fechas_v6.json + el D-2 del ENCAPS (ver cabecera)
const V6 = require('./gen_fechas_v6'); const F6 = V6.cargarFechasV6();
const D2_ENCAPS = V6.ultimoHabilAntes(V6.derivar(F6).d1HabilEncaps, F6.skip);
// v7.05a (lun 21-dic-2026): + los CORTES de LIVIANO (_fechas_v6.json › frentes.cortes, orden de corte del 📌): ese día no hay fila y el plan se corre una sesión
const CORTES_LIV = V6.cortesDe('liviano', F6);
const SKIP = new Set([...(CUR.skipFijos || []), ...F6.skip, ...F6.protegidos.map((x) => x.fecha), D2_ENCAPS, ...CORTES_LIV]);
// v6.09 (rev. joseph 10): hasta aquí rige «el caso nunca antes de su lección» (ver cabecera); LECC_POR_CASO = lecciones por caso con un D1 en lunes
const TRANS_HASTA = F6.transicion.hasta;
const LECC_POR_CASO = 4;

// ─── calendario (UTC, sin DST) ───
const WD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const iso = (d) => d.toISOString().slice(0, 10);
const fromISO = (s) => new Date(s + 'T12:00:00Z');
const addDays = (s, n) => { const d = fromISO(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dow = (s) => fromISO(s).getUTCDay();
const wdOf = (s) => WD[dow(s)];
const isWeekend = (s) => { const w = dow(s); return w === 0 || w === 6; };
// v6.10 (17-nov-2026): hábiles EXTRA de fin de semana (corrida_s1.extra[fecha].liviano = franja; v6.10c: sáb 2-ene 16:15-17:00 · v6.10: dom 6-dic 08:15-09:00: recupera el mar 17) desde el START
const EXTRA_LIV = new Map([...require('./gen_fechas_v6').extraHabilesDe('liviano', F6)].filter(([f]) => f >= START)); // v6.10w: por fecha de plan (el sáb 2-ene lo hace el dom 3-ene 09:15)
for (const f of EXTRA_LIV.keys()) {
  if (!isWeekend(f)) throw new Error(`corrida_s1.extra ${f}: el hábil extra de LIVIANO debe ser sábado o domingo`);
  if (SKIP.has(f) || F6.corrida_s1.sin_sesion.includes(f)) throw new Error(`corrida_s1.extra ${f}: cae en SKIP / protegido / D-2 / sin sesión`);
}
// v7.07 (mié 23-dic-2026): días con DOS temas (_fechas_v6.json › frentes.recuperaciones, modo «doble»: sáb 26 y dom 27-dic, 35′ + 35′): su fecha entra dos veces
const DOBLE_LIV = new Set(V6.recuperacionesDe('liviano', F6).keys());
function calNoWeekend(start, n) { const o = []; let c = start; while (o.length < n) { if (EXTRA_LIV.has(c) || (!isWeekend(c) && !SKIP.has(c))) { o.push(c); if (DOBLE_LIV.has(c) && o.length < n) o.push(c); } c = addDays(c, 1); } return o; } // v6.10: + extras

const fechas = calNoWeekend(START, TOTAL);
// v6.08 (14-nov-2026): si los TOTAL hábiles no traen un viernes por caso (con START = lun 16-nov acaban el mié 31-mar y solo hay 15 viernes:
//   el vie 12-mar es PROTEGIDO y el vie 26-mar Viernes Santo), el calendario se ALARGA hasta el viernes del último caso (el 16.º viernes
//   disponible: vie 2-abr, +2 hábiles). El contenido y los casos no se tocan: los hábiles no-viernes que sobran tras el último tema (aquí mié 31-mar
//   y jue 1-abr) quedan SIN LIVIANO (HUECOS, sin fila) y las filas siguen siendo TOTAL, numeradas D1-D90 sin saltos. Con 16 viernes o más
//   (v6.00-v6.07) no entra: las fechas de antes se reproducen igual.
const nCasosCur = (CUR.casos || []).length;
const HUECOS = [];
if (fechas.filter((f) => dow(f) === 5).length < nCasosCur) {
  let c = addDays(fechas[fechas.length - 1], 1);
  while (fechas.filter((f) => dow(f) === 5).length < nCasosCur) {
    if (EXTRA_LIV.has(c) || (!isWeekend(c) && !SKIP.has(c))) fechas.push(c);
    c = addDays(c, 1);
    if (c > addDays(START, 400)) throw new Error('LIVIANO: no encuentro ' + nCasosCur + ' viernes');
  }
}

// ─── aplanar contenido (no-viernes) en el orden del JSON ───
const contenido = [];
for (const m of CUR.modulos) {
  for (const t of m.temas) contenido.push({ modulo: m.id, slug: m.slug, ...t });
}
const casos = CUR.casos.slice().sort((a, b) => a.id - b.id);
const viernes = fechas.filter((f) => dow(f) === 5);
if (viernes.length < casos.length) throw new Error(`viernes disponibles ${viernes.length} < casos ${casos.length}`);
// v5.20 (6-oct-2026): los casos van en los PRIMEROS viernes que tengan ≥2 días de contenido delante (antes: se saltaban los
// primeros viernes sobrantes). Con D1 en miércoles hay 17 viernes y el salto del primero mandaba el CASO 16 (integral) al
// vie 12-feb, DESPUÉS del capstone y de la revisión trimestral II; así el viernes que sobra es el ÚLTIMO (contenido) y el
// caso 16 queda el vie 5-feb, antes del capstone, como en v5.19.
const viernesOk = viernes.filter((f) => fechas.indexOf(f) >= 2);
const viernesUsables = viernesOk.length >= casos.length ? viernesOk : viernes;
const viernesConCaso = new Set(viernesUsables.slice(0, casos.length));
const viernesSinCaso = viernes.filter((f) => !viernesConCaso.has(f));
const skipFirst = viernesSinCaso.length;
const esperadoContenido = TOTAL - casos.length;
const nHuecos = fechas.length - TOTAL; // v6.08: hábiles no-viernes sin contenido (0 salvo con el calendario alargado)
if (contenido.length !== esperadoContenido) throw new Error(`contenido ${contenido.length} ≠ ${esperadoContenido} (= ${TOTAL} − ${casos.length} casos)`);

// v6.10e (18-nov-2026 · PREGUNTAS REALES, orden de Joseph): el drill de cifras ancla pasa a TABLA EN BLANCO de cifras de ensayos y guías REALES → cada
//   respuesta lleva su fuente primaria (la misma lista verificada de rutinaGuia.LIV_FUENTES / LIV_LECT_F1); lo que no tiene fuente fijada sale «A VERIFICAR»
//   (regla antiAlucinacion del JSON). Solo se añade texto a la respuesta: cifras, ítems y fechas del drill, sin cambio.
const FUENTES_DRILL = [
  [/STEP 1/, 'STEP 1 · Wilding 2021 NEJM (PubMed 33567185)'],
  [/suspender|Suspensi|recupera/i, 'STEP 1 extensión · Wilding 2022 Diabetes Obes Metab (PMC9542252)'],
  [/SELECT/, 'SELECT · Lincoff 2023 NEJM (PubMed 37952131)'],
  [/prediabetes|progresi[oó]n a diabetes/i, 'SURMOUNT-1 a 3 años · Jastreboff 2025 NEJM (PubMed 39536238)'],
  [/SURMOUNT-1(?![^]*prediabetes)|SURMOUNT-1[^]*(dosis|placebo)/, 'SURMOUNT-1 · Jastreboff 2022 NEJM (PubMed 35658024)'],
  [/SURMOUNT-5/, 'SURMOUNT-5 · Aronne 2025 NEJM (PubMed 40353578)'],
  [/AI vs restricci|Meta-análisis AI|Adherencia > 80/i, 'meta-análisis ADF / 5:2 / TRE · Obesity 2023 (PMC10098946)'],
  [/DIETFITS/, 'DIETFITS · Gardner 2018 JAMA (PMC5839290)'],
  [/NWCR/, 'NWCR · Thomas 2014 Am J Prev Med (PubMed 24355667)'],
  [/ASMBS\/IFSO/, 'ASMBS/IFSO 2022 (PMC9834364)'],
  [/\bDPP\b/, 'DPP · Knowler 2002 NEJM (PMC1370926)'],
  [/Cadena de frío/i, 'ficha técnica WEGOVY (FDA, DailyMed) › 16 How Supplied/Storage'],
];
function conFuenteDrill(x) {
  const fs_ = FUENTES_DRILL.filter(([re]) => re.test(x.q)).map(([, f]) => f);
  return { q: x.q, a: `${x.a} — fuente: ${fs_.length ? fs_.join(' + ') : 'A VERIFICAR (sin fuente primaria fijada en el plan)'}` };
}

// ─── construir las filas ───
const rows = [];
let ci = 0, ki = 0;
let casoDiferido = null; // v6.09: viernes de F1 cuyo caso va al lunes siguiente (le faltaba su lección)
const casosDiferidos = new Map(); // v6.09: d → viernes original
const drillsPorD = [];      // [{d, modulo, titulo, qs}]
const casosPorD = {};       // casoId → {d, fecha}
for (let idx = 0; idx < fechas.length; idx++) {
  const fecha = fechas[idx];
  const wd = wdOf(fecha);
  const d = rows.length + 1; // v6.08: = idx + 1 salvo tras un HUECO (calendario alargado)
  // v6.08: hábil no-viernes sin contenido (ya se dio todo el temario) antes del viernes del último caso → HUECO, sin fila
  if (!viernesConCaso.has(fecha) && ci >= contenido.length && ki < casos.length) { HUECOS.push(fecha); continue; }
  // v6.09: en F1 / transición, el caso k solo si ya se dieron sus LECC_POR_CASO·k lecciones; si no, su viernes lleva la lección y el caso va al lunes
  const listoCaso = ki < casos.length && ci >= LECC_POR_CASO * (ki + 1);
  if (viernesConCaso.has(fecha) && !listoCaso && fecha <= TRANS_HASTA && ci < contenido.length) casoDiferido = fecha;
  const tocaCaso = (viernesConCaso.has(fecha) && casoDiferido !== fecha) || (!!casoDiferido && casoDiferido !== fecha && listoCaso && fecha <= TRANS_HASTA);
  if (tocaCaso) {
    const c = casos[ki++];
    const dif = casoDiferido && casoDiferido !== fecha ? casoDiferido : null;
    if (dif) { casosDiferidos.set(d, dif); casoDiferido = null; }
    casosPorD[c.id] = { d, fecha };
    const row = {
      d, fecha, wd, modulo: c.modulo,
      tema: `${dif ? `${({ Lun: 'LUNES', Mar: 'MARTES', 'Mié': 'MIÉRCOLES', Jue: 'JUEVES' })[wd] || wd.toUpperCase()} CASO` : 'VIERNES CASO'} ${c.id}/${casos.length} · ${c.titulo}`,
      estudio: `Repaso Anki de la semana + montar el caso: ${c.paciente}`,
      // v6.09 · lote 1 (17-nov-2026, auditoría a2-15): el paso de la guía da 15′ (2 tomas de ≤5 min + corrección); antes el texto decía «20 min»
      aplicacion: `Role-play 15 min (2 tomas de ≤5 min + corrección): ${c.consigna} → puntúa la rúbrica 0-2 × 4 (mecanismo · metáfora · people-first · plan)`,
      fuente: c.fuente, min: 45, casoId: c.id,
    };
    if (dif && wd === 'Lun' && idx > 0) row.pretest = true; // v6.09: el lunes conserva su pre-test ciego 5Q
    rows.push(row);
  } else {
    const t = contenido[ci++];
    if (!t) throw new Error('sin contenido para ' + fecha);
    const row = {
      d, fecha, wd, modulo: t.modulo, tema: t.tema, estudio: t.estudio, aplicacion: t.aplicacion,
      fuente: t.fuente || CUR.modulos.find((m) => m.id === t.modulo && m.slug === t.slug).fuente, min: t.min || 45,
    };
    // v6.10i (auditoría del volcado c12 · LIVIANO D19): días SIN lectura nueva (síntesis, repasos, metáforas, revisión trimestral): lo que deja hecho su ESTUDIO,
    //   para el «Hecho» de la guía (rutinaGuia › guiaLivianoDe), que antes pedía «lectura hecha + N tarjetas» aunque ningún paso las tuviera
    if (t.hechoEstudio) row.hechoEstudio = t.hechoEstudio;
    if (wd === 'Lun' && idx > 0) row.pretest = true;
    if (t.drill) { row.drill = true; drillsPorD.push({ d, fecha, modulo: t.modulo, titulo: t.tema, qs: (t.drillQs || []).map(conFuenteDrill) }); }
    rows.push(row);
    t._d = d; t._fecha = fecha; // para las tarjetas Anki
  }
}
if (ci !== contenido.length || ki !== casos.length) throw new Error(`sobran filas: contenido ${contenido.length - ci}, casos ${casos.length - ki}`);
if (casoDiferido) throw new Error('v6.09: el caso del ' + casoDiferido + ' quedó sin colocar');
// v6.09: ningún caso de F1 / transición antes de sus LECC_POR_CASO·k lecciones
for (const r of rows) if (r.casoId && r.fecha <= TRANS_HASTA && rows.filter((x) => !x.casoId && x.d < r.d).length < LECC_POR_CASO * r.casoId) throw new Error(`v6.09: CASO ${r.casoId} (D${r.d} ${r.fecha}) antes de su lección`);
if (rows.length !== TOTAL) throw new Error('rows ' + rows.length);
if (HUECOS.length !== nHuecos) throw new Error(`huecos ${HUECOS.length} ≠ ${nHuecos} (hábiles de más del calendario alargado)`);
if (rows[rows.length - 1].fecha !== fechas[fechas.length - 1]) throw new Error('el plan no acaba en el último hábil del calendario');

// ─── verificaciones duras ───
for (const r of rows) {
  if (isWeekend(r.fecha) && !EXTRA_LIV.has(r.fecha)) throw new Error('fin de semana: ' + r.fecha);
  const MIN_EXTRA = EXTRA_LIV.has(r.fecha) ? EXTRA_LIV.get(r.fecha).split('-').map((h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3))).reduce((a, b) => b - a) : 0; // v7.13: el dom 3-ene, dos temas en 45′ (22′ + 22′), como entre semana
  if (DOBLE_LIV.has(r.fecha)) r.min = MIN_EXTRA === 70 ? 35 : MIN_EXTRA === 17 ? (r.d === 1 ? 9 : 8) /* v7.15: dom 3-ene, dos temas en 17′ */ : 22; // v7.07: dos temas en los 70′ del día · v7.10: entre semana, en los 45′ (22′ + 22′: sin la práctica en voz alta)
  if (EXTRA_LIV.has(r.fecha)) { const [a, b] = EXTRA_LIV.get(r.fecha).split('-').map((h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3))); if (r.casoId || (b - a !== r.min * (DOBLE_LIV.has(r.fecha) ? 2 : 1) && !(DOBLE_LIV.has(r.fecha) && (b - a === 45 || b - a === 17)))) throw new Error(`v6.10: el día extra ${r.fecha} (${EXTRA_LIV.get(r.fecha)}) recibe ${r.casoId ? 'un CASO' : `una lección de ${r.min}′`}`); }
  if (SKIP.has(r.fecha)) throw new Error('feriado: ' + r.fecha);
  if (r.casoId && r.wd !== 'Vie' && !(casosDiferidos.has(r.d) && r.fecha <= TRANS_HASTA)) throw new Error('caso fuera de viernes: D' + r.d); // v6.09: salvo el diferido de F1 (lunes)
  if (r.pretest && r.wd !== 'Lun') throw new Error('pretest fuera de lunes: D' + r.d);
}
const finISO = rows[rows.length - 1].fecha;

// ─── colores por módulo ───
const colores = {};
for (const m of CUR.modulos) colores[m.id] = m.color;

// ─── tarjetas Anki (deck APEX::LIVIANO::<slug>) ───
const deckRoot = CUR.ankiDeckRoot || 'APEX::LIVIANO';
const decks = {};
for (const m of CUR.modulos) decks[m.id] = `${deckRoot}::${m.slug}`;
const cards = [];
for (const t of contenido) {
  for (const c of t.anki || []) cards.push({ d: t._d, fecha: t._fecha, modulo: t.modulo, deck: decks[t.modulo], q: c.q, a: c.a });
}
// ~10 tarjetas/semana: informe por semana del plan (5 filas hábiles = 1 semana)
const semanaDe = (d) => Math.ceil(d / 5);
const cardsPorSemana = {};
for (const c of cards) cardsPorSemana[semanaDe(c.d)] = (cardsPorSemana[semanaDe(c.d)] || 0) + 1;

// ─── v6.10e (18-nov-2026 · PREGUNTAS REALES): RECALL EN BLANCO del lunes (sustituye al «pre-test ciego 5Q») ───
// Antes: livPretest = 5 tarjetas de mecanismo del JSON (Q/A escritas por Claude) servidas como «5 preguntas ciegas» con % ciego. LIVIANO no tiene banco
// real de preguntas propio (pool MIR oficial 2022-2026: 0 preguntas de leptina / grelina / arcuato; las de fármacos y cirugía de la obesidad son del plan MIR,
// que consume cada pregunta oficial una sola vez; OMA / StatPearls / Rosh Review son de pago → decisión de Joseph). Ahora: 1 ítem por FILA de la semana
// anterior (D-5…D-1) cuya única pista es el TÍTULO de la lección (o del caso) y cuya «respuesta» para corregir es la tarjeta de ese día (o las decisiones del
// caso) + su fuente primaria. Mismos lunes, mismos 6′, mismo registro x/n en la UI.
// v6.10e (revisión del 18-nov · regresiones-4): la «respuesta» de cada lección se corrige contra lo que se LEYÓ ese día (rutinaGuia.livFuenteLeidaDe: la fuente
//   libre de su paso LECTURA; la misma función que pinta el paso del lunes), no contra la fuente del plan (que en GLP-1 es el Obesity Algorithm de la OMA, de
//   pago, y no se lee); un día sin lectura se corrige con su tarjeta. Antes «la sección que leíste: <fuente del plan>».
const { livFuenteLeidaDe } = require('./usmle/cargar_ts').cargarModuloTS(path.join('src', 'lib', 'rutinaGuia.ts'), new Map());
const recallDe = {};
for (const r of rows.filter((x) => x.pretest)) {
  recallDe[r.d] = rows.filter((x) => x.d >= r.d - 5 && x.d < r.d).map((x) => {
    if (x.casoId) {
      const c = casos.find((k) => k.id === x.casoId);
      return { d: x.d, fecha: x.fecha, modulo: x.modulo, deck: decks[x.modulo], q: `RECALL · D${x.d} · CASO ${c.id}/${casos.length} «${c.titulo}»: mecanismo · metáfora · plan del caso, en 3 líneas y sin mirar`, a: `${(c.decisiones || []).join(' · ')} — corrige PRIMERO con el caso y su fuente (${c.fuente}); estas decisiones, solo como resumen` };
    }
    const cs = cards.filter((k) => k.d === x.d);
    const leido = livFuenteLeidaDe(x);
    return { d: x.d, fecha: x.fecha, modulo: x.modulo, deck: decks[x.modulo], q: `RECALL · D${x.d} · «${x.tema}»: el mecanismo (causa → efecto) en 1 línea, sin mirar`, a: `${leido ? `Corrige PRIMERO con lo que leíste ese día: ${leido}` : 'Ese día no hubo lectura nueva: corrige con su tarjeta'} · la tarjeta, solo como resumen (la escribió el generador del plan): ${cs.length ? cs.map((k) => k.a).join(' · ') : x.estudio}` };
  });
}

// ─── salida 1: livianoStudyPlan.ts ───
const modulosResumen = CUR.modulos.map((m) => `${m.id} ${rows.filter((r) => r.modulo === m.id && !r.casoId).length}`).join(' · ');
const planTS = `/**
 * livianoStudyPlan.ts — Plan DÍA A DÍA "LIVIANO Academia" (${TOTAL} días L-V, medicina de la
 * obesidad). GENERADO por DATA/_scripts/gen_liviano_plan.js desde DATA/BUSINESS/liviano_curriculum.json
 * (${CUR.version}). NO editar a mano — editar el JSON y regenerar:
 *     node DATA/_scripts/gen_liviano_plan.js ${START}
 *
 * Bloque diario de 45 min (17:15–18:00 L-V): 25' estudio del módulo (tarjetas de MECANISMO,
 * estilo Palmerton) + 20' APLICACIÓN = explicárselo a un paciente (metáforas: termostato,
 * ruido de comida, ladrillo, GPS). Cada VIERNES real: 1 caso del banco LIV_CASOS (casoId) con
 * rúbrica 0-2 × 4. Cada LUNES (desde la semana 2): RECALL EN BLANCO de la semana D-7 (pretest:true; v6.10e: sustituye al
 * «pre-test ciego 5Q», que eran tarjetas escritas por Claude — LIV_RECALL en livianoCasos.ts). Tabla en blanco de cifras ancla de
 * ensayos reales (con su fuente) cada ~20 días (drill:true). Módulos (días de contenido):
 * ${modulosResumen}. Sin sesión: fines de semana + ${[...SKIP].filter((x) => x >= rows[0].fecha && x <= finISO).sort().join(' / ')} (feriados, días protegidos y D-2 del ENCAPS dentro del plan).${HUECOS.length ? `
 * v6.08: calendario ALARGADO hasta el viernes del caso ${casos.length} (${finISO}): ${HUECOS.join(' / ')} quedan sin LIVIANO (hueco: ya se dio todo el temario; sin fila).` : ''}
 * Inicio ${rows[0].fecha} → fin ${finISO}. Casos en viernes: ${casos.length}/${casos.length}.
 */
export interface DiaLiviano {
  d: number; fecha: string; wd: string; modulo: string;
  tema: string; estudio: string; aplicacion: string; fuente: string; min: number;
  /** viernes: id del caso clínico en LIV_CASOS (livianoCasos.ts) */
  casoId?: number;
  /** lunes: RECALL EN BLANCO de la semana anterior, 1 línea por lección (v6.10e: antes «pre-test ciego 5Q»; dentro de los 25' de estudio) */
  pretest?: boolean;
  /** tabla en blanco de cifras ancla de ensayos reales, cada respuesta con su fuente (LIV_DRILLS por d) */
  drill?: boolean;
  /** día SIN lectura nueva (síntesis, repasos, metáforas, revisión trimestral): lo que deja hecho su ESTUDIO (va al «Hecho» de la guía) */
  hechoEstudio?: string;
}

export const LIV_META = {
  inicio: '${rows[0].fecha}', fin: '${finISO}', totalDias: ${TOTAL},
  franja: '${CUR.franja}',
  casos: ${casos.length}, pretests: ${rows.filter((r) => r.pretest).length}, drills: ${drillsPorD.length},
  metaCiegoPct: ${CUR.metaCiegoPct || 80}, generadoDesde: 'DATA/BUSINESS/liviano_curriculum.json',
};

export const LIV_FRANJAS = [
  { hora: '17:15–17:40', fase: 'ESTUDIO · 25 min: mecanismo del día (Palmerton — tarjetas de ¿por qué?, no datos sueltos). Lunes: los primeros 6 min son el RECALL EN BLANCO de la semana anterior (1 línea por lección; no es un test: LIVIANO no tiene banco real de preguntas)', tipo: 'estudio' },
  { hora: '17:40–18:00', fase: 'APLICACIÓN · 20 min: explicárselo al paciente — metáfora en voz alta / role-play / caso (viernes: rúbrica 0-2 × 4)', tipo: 'aplicacion' },
];

export const LIV_DIAS: DiaLiviano[] = ${JSON.stringify(rows)};

export function livDiaDe(fechaISO: string): DiaLiviano | undefined { return LIV_DIAS.find(x => x.fecha === fechaISO); }
/** Los próximos N días del plan a partir de un día d (exclusivo). */
export function livProximos(fromD: number, n = 5): DiaLiviano[] { return LIV_DIAS.filter(x => x.d > fromD && x.d <= fromD + n); }
/** Las 5 filas anteriores a d (la "semana D-7" del pre-test del lunes). */
export function livSemanaPrevia(d: number): DiaLiviano[] { return LIV_DIAS.filter(x => x.d >= d - 5 && x.d < d); }

/** color por módulo (paleta LIVIANO: salvia + acentos del design system) — viene del JSON */
export const LIV_MODULO_COLOR: Record<string, string> = ${JSON.stringify(colores, null, 2).replace(/"([^"]+)":/g, "'$1':").replace(/"/g, "'")};
export const livColor = (m: string) => LIV_MODULO_COLOR[m] || '#9DB07F';
`;
escribe(OUT_PLAN, planTS);

// ─── salida 2: livianoCasos.ts ───
const casosOut = casos.map((c) => ({
  id: c.id, d: casosPorD[c.id].d, fecha: casosPorD[c.id].fecha, semana: c.semana, bloque: c.bloque, modulo: c.modulo,
  titulo: c.titulo, paciente: c.paciente, datos: c.datos, redFlags: c.redFlags, consigna: c.consigna,
  decisiones: c.decisiones, cierre: c.cierre, pistas: c.pistas, fuente: c.fuente,
}));
const j = (v) => JSON.stringify(v, null, 2);
const casosTS = `/**
 * livianoCasos.ts — Banco de CASOS de viernes, rúbrica, drills de cifras ancla y tarjetas Anki de
 * MECANISMO de LIVIANO Academia. GENERADO por DATA/_scripts/gen_liviano_plan.js desde
 * DATA/BUSINESS/liviano_curriculum.json (${CUR.version}). NO editar a mano — editar el JSON y regenerar.
 *
 * · LIV_CASOS: ${casos.length} casos ÚNICOS con progresión por competencia (sem 1-4 mecanismo sin culpa ·
 *   5-8 elegir fármaco y titular · 9-12 EA/estancamiento/proteína · 13-15 límite de competencia y
 *   derivación · 16 integral con cierre de programa). Cada caso: datos clínicos, red flags, 3 decisiones
 *   esperadas, frase de cierre, pistas por ítem de la rúbrica. Cifras clínicas solo si están en las
 *   fuentes de LIVIANO_ACADEMIA.md; lo demás lleva "A VERIFICAR".
 * · LIV_RUBRICA: 4 ítems 0-2 (mecanismo · metáfora · people-first/sin estigma · plan pactado y medible).
 * · LIV_DRILLS: tablas en blanco de cifras ancla de ensayos y guías reales (por d del plan); v6.10e: cada respuesta trae su fuente primaria
 *   (o «A VERIFICAR» si el plan no la fija).
 * · LIV_RECALL: v6.10e — RECALL EN BLANCO del lunes (sustituye al «pre-test ciego 5Q»): 1 ítem por fila de la semana anterior, con el título
 *   de la lección como pista y la tarjeta / decisiones del caso + la fuente como respuesta para corregir. No hay preguntas inventadas.
 * · LIV_ANKI_CARDS: ${cards.length} tarjetas de mecanismo generadas del campo "estudio" (~10/semana);
 *   deck APEX::LIVIANO::<modulo>. CSV importable: DATA/BUSINESS/ANKI_COLA/LIVIANO_mecanismo.csv.
 * Los campos d/fecha se recalculan en cada regeneración (mismo calendario que LIV_DIAS).
 */
export interface LivRubricaItem { id: string; item: string; desc: string; n0: string; n1: string; n2: string; }
export interface LivCaso {
  id: number; d: number; fecha: string; semana: number; bloque: string; modulo: string;
  titulo: string; paciente: string; datos: string[]; redFlags: string[]; consigna: string;
  decisiones: string[]; cierre: string; pistas: Record<string, string>; fuente: string;
}
export interface LivDrillQ { q: string; a: string; }
export interface LivDrill { d: number; fecha: string; modulo: string; titulo: string; qs: LivDrillQ[]; }
export interface LivAnkiCard { d: number; fecha: string; modulo: string; deck: string; q: string; a: string; }

export const LIV_RUBRICA: LivRubricaItem[] = ${j(CUR.rubrica)};
/** meta por caso (sobre 8) y media del bloque (%) — Palmerton: mastery ≥ 80 % */
export const LIV_META_RUBRICA = ${j(CUR.metaRubrica)};
export const LIV_META_CIEGO_PCT = ${CUR.metaCiegoPct || 80};

export const LIV_CASOS: LivCaso[] = ${j(casosOut)};

export const LIV_DRILLS: LivDrill[] = ${j(drillsPorD)};

/** Deck raíz + sub-deck por módulo (convención APEX::<sección>::<slug>, ver ankiLinks.ts / SYNC_ANKI). */
export const LIV_ANKI_DECK_ROOT = '${deckRoot}';
export const LIV_ANKI_DECK: Record<string, string> = ${j(decks)};
export const livAnkiDeck = (modulo: string) => LIV_ANKI_DECK[modulo] || LIV_ANKI_DECK_ROOT;

export const LIV_ANKI_CARDS: LivAnkiCard[] = ${JSON.stringify(cards)};

export function livCasoDe(casoId: number): LivCaso | undefined { return LIV_CASOS.find(c => c.id === casoId); }
export function livCasoDeDia(d: number): LivCaso | undefined { return LIV_CASOS.find(c => c.d === d); }
export function livDrillDe(d: number): LivDrill | undefined { return LIV_DRILLS.find(x => x.d === d); }
export function livCardsDeDia(d: number): LivAnkiCard[] { return LIV_ANKI_CARDS.filter(c => c.d === d); }
/** Tarjetas de las 5 filas previas a d (la semana D-7). */
export function livCardsSemanaPrevia(d: number): LivAnkiCard[] { return LIV_ANKI_CARDS.filter(c => c.d >= d - 5 && c.d < d); }
/** v6.10e (18-nov-2026 · preguntas reales): RECALL EN BLANCO de cada lunes con pretest (clave = d del lunes): 1 ítem por fila de D-5…D-1. */
export const LIV_RECALL: Record<number, LivAnkiCard[]> = ${j(recallDe)};
/**
 * Lunes: RECALL EN BLANCO de la semana anterior (v6.10e; antes «pre-test ciego 5Q» = 5 tarjetas escritas por Claude). Mismo nombre y forma
 * para la UI: 1 ítem por lección / caso de D-5…D-1 (pista = título; respuesta = tarjeta o decisiones del caso + fuente). [] si ese día no toca.
 */
export function livPretest(d: number): LivAnkiCard[] {
  return LIV_RECALL[d] || [];
}
`;
escribe(OUT_CASOS, casosTS);

// ─── salida 3: CSV Anki (tab-separado, cabeceras de importación de Anki) ───
fs.mkdirSync(path.dirname(OUT_CSV), { recursive: true });
const clean = (s) => String(s).replace(/[\t\r\n]+/g, ' ').trim();
const csvLines = [
  '#separator:tab',
  '#html:false',
  '#deck column:3',
  '#tags column:4',
  '#columns:Front\tBack\tDeck\tTags',
];
for (const c of cards) {
  const slug = c.deck.split('::').pop();
  csvLines.push([clean(c.q), clean(c.a), c.deck, `liviano::${slug} d${String(c.d).padStart(2, '0')} mecanismo`].join('\t'));
}
escribe(OUT_CSV, csvLines.join('\n') + '\n');

// ─── informe ───
const porModulo = {};
for (const r of rows) porModulo[r.modulo] = (porModulo[r.modulo] || 0) + 1;
console.log(`LIVIANO gen ✓ ${rows.length} filas · ${rows[0].fecha} (${rows[0].wd}) → ${finISO} (${rows[rows.length - 1].wd})`);
console.log(`  casos en viernes: ${rows.filter((r) => r.casoId && r.wd === 'Vie').length}/${casos.length} · viernes sin caso: ${skipFirst} (${viernesSinCaso.join(', ') || '—'})`);
if (casosDiferidos.size) console.log(`  v6.09 · casos de F1 al lunes, tras su lección: ${[...casosDiferidos].map(([d, v]) => `D${d} ${rows.find((r) => r.d === d).fecha} (vie ${v})`).join(' · ')}`);
if (HUECOS.length) console.log(`  v6.08 · calendario alargado hasta el viernes del caso ${casos.length} (${finISO}, ${fechas.length} hábiles): huecos sin LIVIANO ${HUECOS.join(', ')}`);
console.log(`  pre-tests (lunes): ${rows.filter((r) => r.pretest).length} · drills: ${drillsPorD.map((x) => 'D' + x.d).join(', ')} · revisión trimestral: ${rows.filter((r) => /REVISIÓN TRIMESTRAL/.test(r.tema)).map((r) => 'D' + r.d + ' ' + r.fecha).join(', ')}`);
console.log(`  filas por módulo (incl. casos): ${Object.entries(porModulo).map(([k, v]) => k + ' ' + v).join(' · ')}`);
console.log(`  síntesis→protocolo: ${rows.filter((r) => /Síntesis módulo|Capstone/.test(r.tema)).map((r) => 'D' + r.d).join(', ')}`);
console.log(`  Anki: ${cards.length} tarjetas · por semana: ${Object.entries(cardsPorSemana).map(([k, v]) => 'S' + k + ':' + v).join(' ')}`);
if (CHECK) {
  if (DIFIERE.length) { console.error(`✗ gen_liviano_plan --check: NO están al día: ${DIFIERE.join(' · ')} (regenerar: node DATA/_scripts/gen_liviano_plan.js ${START})`); process.exit(1); }
  console.log(`✓ gen_liviano_plan --check: ${path.relative(ROOT, OUT_PLAN)} · ${path.relative(ROOT, OUT_CASOS)} · ${path.relative(ROOT, OUT_CSV)} al día (START ${START})`);
} else console.log(`  escritos: ${path.relative(ROOT, OUT_PLAN)} · ${path.relative(ROOT, OUT_CASOS)} · ${path.relative(ROOT, OUT_CSV)}`);
