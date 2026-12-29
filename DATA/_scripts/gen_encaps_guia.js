#!/usr/bin/env node
/**
 * gen_encaps_guia.js — genera src/lib/encapsGuia.ts: la GUÍA «qué · cuánto · cómo» de la hora ENCAPS 16:15-17:15 de CADA sesión del
 * mantenimiento F1 (v6.06: dia 1-42, lun 2-nov → mié 30-dic-2026; v6.05: dia 1-47 desde el lun 26-oct · v6.03: dia 1-50 desde el mié 21-oct · v6.02: dia 1-52 desde el lun 19-oct) en el formato común `GuiaBloque` (src/lib/guia.ts).
 *   node DATA/_scripts/gen_encaps_guia.js                  → escribe src/lib/encapsGuia.ts (aborta si un bloque no cuadra)
 *   node DATA/_scripts/gen_encaps_guia.js --check          → regenera en memoria y compara con el fichero (exit 1 si difiere)
 *   node DATA/_scripts/gen_encaps_guia.js --informe <md>   → además escribe la tabla de las semanas 1-2
 * Entradas (nada a mano en el .ts):
 *   · las f1.dias filas (_fechas_v6.json; v6.06: 42 · v6.05: 47 · v6.03: 50) del SQL vigente DATA/_scripts/_encaps_mantenimiento_2027.sql (= Supabase study_schedule
 *     MANTENIMIENTO; NO cambia fechas, dia, códigos ni sub-ejes del régimen vigente);
 *   · los runners de DATA/ENCAPS/BANCO_PROPIO (eval_ · pretest_arranque_ · banco_ · minisim_ <fecha>.json/.html): nº de preguntas, códigos,
 *     sub-ejes y modo salen del propio .json; la URL web solo se pone si el runner ya está publicado en public/encaps/bp
 *     (node DATA/_scripts/sync_encaps_bp_web.js) — si no, enlace local file:/// en el plan B y AVISO visible;
 *   · encaps_guia_catalogo.js (material del Drive por código del 18-oct · compendio y videoclases por área · proyecto de Claude del área ·
 *     nota Obsidian del CÓDIGO) + ENCAPS_FICHAS_POR_TEMA de src/lib/encapsFuentes.ts (fichas MINSA, respaldo de los códigos sin inventario).
 * Reparto de los 60′ (decisión E4 del 18-oct; Σ pasos = 60 en todos, el script aborta si no):
 *   · PRE-TEST DE ARRANQUE (D1 + D2; v6.06: lun 2 + mar 3-nov · v6.05: lun 26 + mar 27-oct · v6.03: mié 21 + jue 22-oct): 2 arranque · 10 eval 5Q · 24 pre-test 20Q (72 s/Q, modo examen) · 15 corrección · 5 registro
 *     (--registrar --append; el formulario de la app NO: dejaría la ronda como MIX) · 4 APEX.
 *   · BANCO (lun-jue): 2 arranque · 8 eval 5Q (72 s/Q + solución) · 30 banco principal 20Q (≈90 s/Q con corrección inmediata) · 8 secundario de
 *     cola larga · 7 material del Drive SOLO si fallaste ≥2 del principal (si no: relee tus «dudosas») · 3 registro · 2 APEX.
 *   · MINI-SIM (viernes): 2 arranque · 30 mini-sim 25Q a 72 s/Q · 18 corrección · 5 registro + cierre semanal · 5 APEX + material de los calientes.
 * v6.02c (18-oct-2026, E4): nuevo.
 * v6.03 (20-oct-2026, corrimiento «todo comienza mañana miércoles 21»): nº de filas = _fechas_v6.json f1.dias (antes 52 fijo) · la eval se
 *   describe con su _meta.sesion_anterior («del código de AYER» solo si la sesión anterior fue ayer; el lun 26 es la de I-3 del jue 22, tras
 *   el mini-sim del vie 23) · el aviso «runners por generar» manda --semana SOLO si esa semana no tiene runners ya armados (si los tiene,
 *   --eval/--banco del día: --semana re-sortearía los bancos re-fechados) · override del arranque y cabecera del .ts derivados de las filas.
 * v6.03b (20-oct-2026 · técnica de simulacro, DATA/ENCAPS/METODO_SIMULACRO_ENCAPS.md): los pasos del MINI-SIM (30′ · 18′ · 5′ · 5′) y el bloque
 *   cronometrado del PRE-TEST DE ARRANQUE (24′) llevan la técnica de RaviMedTest adaptada a ENCAPS (catálogo: TECNICA_SIM): reloj del runner cada
 *   10Q con los hitos de tiempo restante, orden 1→n con atención extra al arranque, una sola decisión por pregunta, revisión FORMAL final sin
 *   cambiar contenido · corrección en el orden de Ravi (falsa certeza → fallos → aciertos no ciegos → forma) · la nota solo se compara con la
 *   misma receta · tarjetas solo de fallos «tontos»/discriminativos. Mismos minutos, misma franja.
 * v6.05 (24-oct-2026, «todo inicia el lunes 26»): sin cambio de lógica. META.version / generado y la nota de corrimiento de la cabecera del .ts
 *   salen del último corrimiento de _fechas_v6.json (antes texto fijo 'v6.03' / '2026-10-20') · el texto «previsto» de un banco sin runner cita
 *   CAT.PREVISTO_ORIGEN (antes «--dry del 18-oct») · el --informe toma las semanas 1-2 desde el lunes del D1 (antes ≤ 2026-10-30 fijo).
 * v6.05 (fix 24-oct, verificación adversarial): (1) el aviso «Runners por generar ANTES del lunes … (regla: el …)» cita el ÚLTIMO DÍA DE PLAN antes
 *   del lunes (ultimoDiaPlanAntes: L-V sin SKIP ni protegidos) y no lunes − 3 (el lun 28-dic decía «el vie 25-dic», que es SKIP → jue 24-dic);
 *   (2) ENCAPS_GUIA_META.version = _fechas_v6.json version y generado = fecha REAL de generación (Lima); --check y la escritura ignoran esa fecha
 *   (regenerar sin cambios no reescribe). Controles: el script aborta si un aviso cita un día que no es de plan o si version ≠ la del JSON.
 * v6.06 (31-oct-2026, «reestructura todo a partir del 2 de noviembre … corre nada más»): F1 dia 1-42 desde el lun 2-nov (runners re-fechados por
 *   sesión) · NUEVO: export ENCAPS_SABADO_F2 / encapsSabadoDe(fecha) = el CARRIL SÁBADO 09:30-10:30 de la intensiva (pendientes F1 que no caben en
 *   los días de reposición lun-jue del carril B: extra.carril_sabado de la fila del viernes host en _encaps_intensivo_2027.sql = Supabase). Lo usa
 *   plantillasV6 (bloque ENCAPS del sábado F2 en el Home) — la app pinta los ítems desde la fila viva (encapsPlan.carrilSabadoDe). Controles: el
 *   sábado es sábado, su host es el viernes anterior con el mismo dia, no es protegido ni SKIP, y cada pendiente trae su código (banco) o su receta
 *   (mini-sim) y sim_n = 1000 + dia del host.
 * v6.06 (fix, 31-oct-2026): las 5 sesiones F1 del CARRIL SÁBADO (sáb 9, 16, 23, 30-ene y 6-feb; fila mant. 44/45/46/47 y 40 de la v6.05) habían
 *   perdido su guía «qué · cuánto · cómo» (en la v6.05 tenían GuiaBloque de 60′ con 5-7 pasos). El cuerpo del bucle de F1 pasa a
 *   construirGuia(fila, sab) y genera también su GuiaBloque (franja 09:30–10:30, rótulo «🔁 REPOSICIÓN F1 · mant. N», nota de reposición,
 *   eval de fallos previos si no hay runner, cierre «Carril B 16:15» con la fecha del sábado / mini-sim con sim_n 1000 + dia, runner
 *   eval_/banco_/minisim_<sábado> si existe) → export guiaEncapsSabadoDe / sesionEncapsSabadoDe / sabadoEncapsCuadra; TodayMission la devuelve
 *   como guías del bloque encaps-sab. Controles: cada sábado tiene guía (franja, rótulo, nota, tipo/código/sim_n) · Σ pasos = minutos de la
 *   franja · TodayMission usa guiaEncapsSabadoDe en el bloque encaps-sab · control de la APP (encapsPlan.ts cargado con stubs, cargar_ts.js):
 *   las tareas D{dia}:s_* no cuentan en el total del viernes host y sí el sábado (itemsDelTotal; useEncapsPlan lo usa) · los ejemplos --banco /
 *   --eval de la tabla de BANCO_PROPIO/README.md son sesiones válidas del régimen (decían 2026-10-28 → 2026-11-09 / 2026-11-10). Las guías F1
 *   no cambian (decodificadas, idénticas).
 * v6.07 (8-nov-2026, «empezamos mañana 9»): sin cambio de lógica. F1 dia 1-37 desde el lun 9-nov (runners re-fechados por sesión, +7 días) y
 *   carril SÁBADO con 9 guías (las 5 de v6.06 + sáb 13, 20 y 27-feb y sáb 6-mar de los pendientes v6.07; el V-2 #5 del vie 5-mar va en el CARRIL
 *   VIERNES 16:15 de la quincena final, extra.carril_b de esa fila, y la app lo pinta como un banco del carril B). El ejemplo `--banco` del README
 *   de BANCO_PROPIO pasa a 2026-11-16 (el lun 9-nov es pre-test de arranque).
 * v6.09 (16-nov-2026, «hoy no avancé, todo empieza mañana»): F1 dia 1-32 del mar 17-nov al jue 31-dic (el 31-dic deja de ser SKIP) → nº de filas =
 *   f1.dias + los L-V hábiles de la transición (31 + 1); runners re-fechados POR SESIÓN (−1 slot lun-jue; los mini-sims no se mueven) y
 *   CAT.PREVISTO_SEMANA2 re-simulado para mar 24, mié 25, jue 26 y lun 30-nov.
 * v6.09b (17-nov-2026, lote 1-bis G · «no puede haber poco tiempo con mucho material ni mucho tiempo con poco material»): reparto medido de la hora
 *   en F1 desde el mié 18-nov (CAT.RECETA_F1; el mar 17, en curso, y el carril SÁBADO de 2027 quedan como estaban). BANCO = 20Q (30′) + 5Q (8′) a
 *   90 s/Q siempre: lo que el runner no traiga (16-20 + 0-5) sale de QX · App Banqueo, mismo tema, y el rótulo, el «cómo», el registro y el «hecho»
 *   lo dicen con números (antes «2Q en 8′» = 0,38 · «16Q en 30′» = 0,80 · «4-5Q» en el rótulo y «completa hasta 5» en el «cómo») · MATERIAL ≤3 p a
 *   2′/p · PRE-TEST del 18: eval 8′ (6′ + 2′) y corrección 17′ (20Q × 0,85′; antes 10′ + 15′) · MINI-SIM: corrección 20′ (25Q a ≈0,8′; antes 18′ =
 *   1,18) + registro 4′ + APEX 4′. Control nuevo: en F1 cada paso con cantidad cuadra con su tiempo (0,85-1,15) o el script aborta.
 * v6.08 (14-nov-2026, «todo inicia el lunes 16»): sin cambio de lógica. F1 dia 1-32 desde el lun 16-nov (runners re-fechados por sesión, +7 días;
 *   CAT.PREVISTO_SEMANA2 re-simulado para lun 23 → jue 26-nov) · carril SÁBADO con 8 guías a las 14:00-15:00 (la hora del SQL: sáb 9-ene → 27-feb;
 *   re-flujo por fecha de los pendientes con el nuevo CARRIL VIERNES del núcleo) · la eval sin runner del sábado nombra el banco del CARRIL VIERNES si
 *   el viernes host lo trae · el índice F2 lleva el carril B de los viernes 8, 15, 22, 29-ene, 5 y 12-feb y la fila del mar 5-ene (mañana 21/21 de F1,
 *   tipo loop sin EVAL 18:00). Los ejemplos --banco / --eval del README de BANCO_PROPIO pasan a 2026-11-23 / 2026-11-17.
 * v6.07 (fix 8-nov-2026): NUEVO export ENCAPS_F2_FECHAS / encapsF2De(fecha) = ÍNDICE F2 de la intensiva (las 50 filas INTENSIVO del SQL resumidas:
 *   tipo · hora del SIM y sim_n · loop y EVAL 18:00 · cola / quincena · carril B con su pendiente F1 y la cola larga del mini-sim · subtema de los
 *   repaso_final). Lo usa plantillasV6 (síncrona, sin la fila viva) para decidir los bloques ENCAPS de F2: carril B 16:15 solo si la fila lo trae,
 *   REPASO sin EVAL en los repaso_final sin loop, corrección del SIM 100Q con su sim_n. Controles: modo INTENSIVO, fecha única, tipo del carril B,
 *   pendiente con código / cola larga y SIM de la quincena a las 11:00. v6.07 (fix 3): el índice lleva también el subtema del día de SEÑALES (lun
 *   4-ene, fila 38: la plantilla lo pinta como «ENCAPS · RE-SCAN DE SEÑALES», sin LOOP ni EVAL 18:00).
 * v6.10j (18-nov-2026, auditoría del volcado c14): solo texto. (1) La EVAL ANCLADA cuyo código ya no tiene reales sin usar dice que es RE-TEST de las mismas
 *   preguntas reales del banco de ayer (con runner: ítems retest + ids en banco_<ayer>; sin runner: CAT.PREVISTO_SEMANA2.eval_retest, re-simulado el 18-nov
 *   con base cero) y la de un runner normal dice su composición REAL (antes «3 cifras + 2 viñetas» = la receta). (2) Una sola regla para los runners que
 *   prepara la revisión del domingo de llegada (reglaRunnersLlegada), igual en el «Ojo» del mini-sim y de los bancos de esa semana, con «NO --semana».
 *   (3) El registro del mini-sim abre con el comando del cierre semanal. (4) «dos mini-sims seguidos» (no «viernes»: hasta el 1-ene van en lunes). (5) El
 *   carril SÁBADO sin «o --semana <lunes>». (6) La eval de fallos previos dice cuántas salieron del pool si el registro no traía 5.
 * v6.10l (19-nov-2026, auditoría del volcado c15): solo texto. (1) Registro del mini-sim: delante del corte, la NOTA (▲ SIM, solo la nota) y la RONDA por una
 *   vía (PC: --registrar "<JSON>" --append · móvil: CIERRE DE SESIÓN mini_sim + --pull) y DESPUÉS el cierre semanal. (2) Si la semana siguiente ya tiene sus
 *   runners, el cierre lo dice (su override no se aplica) y nombra el mini-sim cuyo override sí cuenta. (3) «NO gen_encaps_minisim.js --semana …» (el cierre
 *   semanal, gen_encaps_semana.js --semana, sigue permitido). (4) «(composición prevista)» sin fecha. (5) Runner POR GENERAR (F1): el plan B corto al principio
 *   del «cómo» del arranque. (6) Carril SÁBADO: la cadena «--semana → sync → guía → deploy» seguida y el paréntesis detrás.
 * v6.10o (19-nov-2026, auditoría del volcado c17 · dias-clave #1/#2): solo texto (mismos pasos y minutos). En F1 el Registro (pre-test y banco) registra los
 *   2 JSON, el de la sesión y el de la eval anclada (su runner EVAL_<fecha>, tipoRonda eval_anclada: gen_encaps_semana.js solo cuenta sus fallos si la ronda
 *   está registrada): «qué» con los 2 JSON y «cómo» con los 2 comandos --registrar en cadena (admite una ruta por llamada); vía (b) del móvil, solo el banco
 *   («la eval, siempre por PC»). La eval anclada lo dice sin condición. El carril SÁBADO (eval sin runner) no cambia.
 *   Remate: la eval de un código también por el móvil (su CIERRE lleva el código; solo la MIX va siempre por PC) · rutas de --registrar entre comillas · el
 *   sáb 2-ene (F1 en sábado: --semana no arma su eval) añade «+ --eval 2027-01-02» a la receta de runners.
 * v6.10p (19-nov-2026, auditoría del volcado c18): solo texto (mismos pasos y minutos). (1) dias-clave #0: la eval es MIX o de UN código por los códigos de su
 *   runner (rEval.j.codigo; sin runner, la regla de gen_encaps_minisim.js --eval: tras un mini-sim o sin código = MIX), no por ir tras un mini-sim: el mar 24-nov
 *   (EXCEPCIÓN de I-3) también vale por el CIERRE «Eval anclada» con su código. (2) vetadas-cortes #9: el Registro de F1 dice DELANTE del corte del Calendar lo que
 *   no puede faltar: «qué» con las 2 rondas, «cada uno por UNA vía» y qué hacer con las de QX; «cómo» con la vía (b) del móvil (CIERRE del banco + CIERRE «Eval
 *   anclada» con el código, o «la eval MIX, solo por PC») y DESPUÉS los 2 comandos --registrar enteros (la cadena se ve entera). (3) diffs #16: la receta de runners
 *   ya no junta «--semana X + --eval Y» (gen_encaps_minisim.js despacha --eval antes que --semana: pegada en una línea solo corría --eval): 2 comandos con «→».
 *   (4) diffs #15: el CARRIL SÁBADO registra 2 rondas, banco y eval (RE-TEST de un simulacro ya registrado: su runner no se puede volver a registrar —mismo id—,
 *   así que la eval va por CIERRE tipo «Eval anclada», uno por código fallado) y el «Hecho» lo pide. (5) vetadas-cortes #11 / diffs #20: el sub-eje y la cola larga
 *   del título, del BANCO DEL DÍA (ciego), del SECUNDARIO y del plan B van SIN las cifras-respuesta (src/lib/encapsCiego.ts: «Suplementación por grupo (cifras:
 *   dosis, frecuencia y duración) en MEF, escolar y lactante»); QX se busca por el nombre del tema, que no las lleva.
 * v6.10t (19-nov-2026, auditoría del volcado c19): solo texto (mismos pasos y minutos). (1) dias-clave #1 / vetadas-cortes #14: la receta de los runners
 *   que faltan (cmdRunnersDias) escribe CADA orden entera («node DATA/_scripts/gen_encaps_minisim.js --eval F → node DATA/_scripts/gen_encaps_minisim.js --banco F
 *   → … → sync → guía → deploy»: el script despacha UNA sola de --banco / --eval por llamada, comprobado con --dry); antes «--eval F → --banco F (y lo mismo el
 *   26)», que tal como se veía no se podía pegar. La regla del domingo de llegada (reglaRunnersLlegada) abre con la condición y el plazo, en ≤ 76 caracteres, y
 *   sigue con la cadena: así el Calendar la protege entera dentro del «Ojo» (240 + 200 de un comando); quién los arma y el «NO --semana» van detrás (en la
 *   app, enteros). Cada día dice lo suyo: antes de la 1.ª sesión pendiente, «los de hoy y …, antes de esta sesión» el día de la 1.ª, y el último solo el suyo
 *   (antes el jue 26 y el vie 27 decían «si no, antes del jue 26-nov»). (2) cambios-c19 #7 / vetadas-cortes #15 / diffs #21: encapsCiego.ts tapa también las
 *   LISTAS que se preguntan (Ley 30421, tipos de vigilancia, muestreo, precauciones, instrumentos, factores de riesgo ocupacional, claves obstétricas): la
 *   GUARDA de abajo las vigila igual que las cifras.
 * v7.01e (sáb 5-dic-2026, chat ENCAPS): REACTIVAR — las sesiones de las 16:15 de los runners de DATA/ENCAPS/_cifras_anexo_f1.json › reactivar (principal o eval
 *   de una sesión de F1 a las 16:15 de su día real; si no, aborta) llevan en su aviso «Al terminar (con Anki abierto): escribe «reactiva» en el chat ENCAPS.»
 *   (al final si cabe en los 240 del «Ojo» del Calendar; si no, al principio, detrás de la línea de la pizarra). Mismos pasos y minutos.
 * v7.01j (lun 7-dic-2026, 07:40, chat ENCAPS): la App Banqueo de QX no se usa para INV en las 16:15 hasta el mar 29-dic (sin auditar frente a los mini-sims
 *   ciegos pendientes): en su lugar, «DR LOPEZ INV PosTest 1-2, 2.ª pasada», que cuenta como REPASO, no como medición (fuera de n y del % ciego). Hoy solo toca
 *   el banco IV-1 del mié 16-dic (arranque sin runner, relleno del principal, registro, «hecho» y plan B). Dato: _qx_f2_retenidas.json › app_banqueo_vetada (APP_VETO).
 * v7.02e (sáb 12-dic-2026, chat ENCAPS + chat de plan: ninguno de los runners del 7 al 11-dic se hizo): el estado REAL de los runners ciegos manda sobre la fecha de
 *   plan y el alias (DATA/ENCAPS/_runners_estado.json, leído por CAT.ESTADO: pendiente · hecho { real, fin } · anulado · programado). (1) CORR16 / guiaCorreccion: la
 *   16:15 cuyos «programados» corrigen runners de la mañana (lun 14-dic: eval_2026-12-08 CIEGA primero · eval_2026-12-07 → pre-test 1/2 → eval_2026-12-08 → pre-test
 *   2/2 · los 4 JSON al chat ENCAPS · APEX) sustituye al banco de su fila (II-5 → F2), sesión tipo 'correccion'; sus fechas no cuentan como banco (proximaDe,
 *   bancosSinRunner, overrideTrasMS). (2) La eval del día siguiente re-testea los fallos de los pre-tests (MIX; su runner, solo tras el registro de la corrección) y
 *   los avisos de esa semana dicen «NO --semana» sin «(regla: el …)». (3) Un mini-sim pendiente o anulado no da EXCEPCIÓN ni «fallos del mini-sim» (msHecho) y una
 *   ronda pendiente o anulada no es una «ronda anterior» (rondasPreviasDe). (4) REACTIVAR: anulado → sin sesión · pendiente sin corrección → sin sesión (se anotan) ·
 *   varios runners de una sesión → una línea · hora real fuera de las 16:15 → aviso, no aborto. (5) Revisión adversarial: CORR16 solo con los «(corrección 16:15)»
 *   y la 16:15 de su día (otro «programados» de F1 → aviso, no aborto) · REACTIVAR: hecho en F2 → aviso, sin línea en su guía de F1 · la eval tras la corrección
 *   pide su eval_dia + gen_encaps_manana.js antes del sync · ENCAPS_GUIA_META.runnersEstado + estadoRunnerEncaps() (el estado real, para la app).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, cargarModuloTS } = require('./usmle/cargar_ts');
const CAT = require('./encaps_guia_catalogo');
// v6.10p (auditoría c18 · vetadas-cortes #11): el rótulo del sub-eje SIN las cifras-respuesta, el mismo que pinta la app (src/lib/encapsCiego.ts)
const { subtemaCiego, ENCAPS_SUBEJE_CIEGO } = cargarModuloTS(path.join('src', 'lib', 'encapsCiego.ts'));
const RF1 = CAT.RECETA_F1; // v6.09b (lote 1-bis G): reparto medido de la hora 16:15 en F1 (desde el mié 18-nov; el carril SÁBADO de 2027, sin cambio)

const argv = process.argv.slice(2);
const CHECK = argv.includes('--check');
const iInf = argv.indexOf('--informe');
const INFORME = iInf >= 0 ? argv[iInf + 1] : null;
const OUT = path.join(ROOT, 'src', 'lib', 'encapsGuia.ts');
const SQL = path.join(ROOT, 'DATA', '_scripts', '_encaps_mantenimiento_2027.sql');
const BP = path.join(ROOT, 'DATA', 'ENCAPS', 'BANCO_PROPIO');
const PUB = path.join(ROOT, 'public', 'encaps', 'bp');
const WEB = 'https://joseph-md-app.vercel.app/encaps/bp/';
const LOCAL = 'file:///D:/joseph-md-app/DATA/ENCAPS/BANCO_PROPIO/';
const VAULT_DIR = 'D:/JOSEPH/Vault_Medicina MIR_Joseph';
const OBS_VAULT = 'Vault_Medicina MIR_Joseph';
const FRANJA = '16:15–17:15';
const aborta = (m) => { console.error('✗ ' + m + ' — ABORTO, no se escribe src/lib/encapsGuia.ts'); process.exit(1); };
const avisos = [];

// ── SQL vigente (filas MANTENIMIENTO) ─────────────────────────────────────────────────────────────────────────
function tupla(line) {
  const out = []; let i = line.indexOf('(') + 1;
  while (i < line.length) {
    while (line[i] === ' ' || line[i] === ',') i++;
    if (line[i] === ')') break;
    if (line[i] === "'") {
      let s = ''; i++;
      for (;;) { if (line[i] === "'") { if (line[i + 1] === "'") { s += "'"; i += 2; continue; } i++; break; } s += line[i++]; }
      if (line.startsWith('::jsonb', i)) { i += 7; out.push(JSON.parse(s)); } else out.push(s);
    } else if (line.startsWith('NULL', i)) { out.push(null); i += 4; }
    else { let s = ''; while (line[i] !== ',' && line[i] !== ')') s += line[i++]; out.push(Number(s)); }
  }
  return out;
}
const COLS = ['examen', 'dia', 'fecha', 'weekday', 'tipo', 'codigo', 'subtema', 'prioridad', 'modo', 'videos', 'theomed', 'material_comp', 'temas_secundarios', 'extra'];
const FILAS = fs.readFileSync(SQL, 'utf8').split(/\r?\n/).filter((l) => l.startsWith("('ENCAPS',")).map((l) => {
  const t = tupla(l); const o = {}; COLS.forEach((c, k) => { o[c] = t[k]; }); return o;
});
const F6 = require('./encaps_fechas').cargarF6E(); // v7.03: las fechas de ENCAPS (primera pasada 21-dic → 15-ene)
// v6.09 (16-nov-2026): + los L-V HÁBILES de la transición (no SKIP; v6.09: jue 31-dic, que recupera el lun 16-nov) = filas del mantenimiento (dia 32)
const HAB_TRANS = []; for (let d = F6.transicion.desde; d <= F6.transicion.hasta; ) { const w = new Date(d + 'T12:00:00Z').getUTCDay(); if (w >= 1 && w <= 5 && !(F6.skip || []).includes(d)) HAB_TRANS.push(d); const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); d = x.toISOString().slice(0, 10); }
// v6.10 (17-nov-2026): + los fines de semana de corrida_s1.extra con ENCAPS (v6.10c: sáb 2-ene 04:30 = dia 32 · v6.10: dom 29-nov 07:15 = dia 9; recuperan el mar 17): también son fila del mantenimiento
const EXTRA_ENC = [...require('./gen_fechas_v6').extraHabilesDe('encaps', F6).keys()].filter((f) => f >= F6.f1.inicio && f <= F6.transicion.hasta); // v6.10w: por fecha de plan
const F1_DIAS = F6.f1.dias + HAB_TRANS.length + EXTRA_ENC.length; // v6.10: 30 + 1 + 1 = 32 · v6.09: 31 + 1 = 32 · v6.08: 32 · v6.06: 42 · v6.05: 47 (v6.03: 50 · v6.02: 52) — antes constante
const CORR = (F6.corrimientos || []).at(-1) || null; // v6.05: versión y fecha del régimen vigente (META, cabecera del .ts)
// v6.10d (18-nov-2026): con alias en corrida_s1 (jue 19-nov → vie 1-ene hacen el plan del hábil anterior) NO hay re-fecha: el SQL, Supabase y los
//   runners siguen con la fecha de PLAN y la app pinta cada sesión en su día real (fechasV6.fechaPlanDe / fechaRealDe). Solo cambia la cabecera.
const ALIAS_S1 = Object.keys((F6.corrida_s1 && F6.corrida_s1.alias) || {}).sort();
// v6.10d (fix revisión 18-nov): día REAL en que se hace una fecha de PLAN (alias de corrida_s1: el plan del vie 20-nov se hace el lun 23; sin alias = la propia).
//   Los textos siguen citando fechas de PLAN (la app las traduce), pero lo que depende del orden REAL (qué hubo entre dos sesiones, «hoy lunes») se mira aquí.
const _AL6 = (F6.corrida_s1 && F6.corrida_s1.alias) || {};
// v6.12 (mar 24-nov-2026): + el plan que hace un SÁBADO HÁBIL (corrida_s1.sabado_habil: sáb 26-dic = el plan del lun 21-dic; gen_fechas_v6.planSabadoHabilDe)
const _PSH = new Map(((F6.corrida_s1 && F6.corrida_s1.sabado_habil) || []).map((s) => [require('./gen_fechas_v6').planSabadoHabilDe(s, F6), s]).filter(([p]) => p));
const realDe = (f) => Object.keys(_AL6).find((k) => _AL6[k] === f) || _PSH.get(f) || f;
const conAlias = (f) => realDe(f) !== f;
// v6.11 fase 2 (lun 23-nov): con un día EXTRA de ENCAPS (corrida_s1.extra { hora, plan }: el D30 del mié 30-dic el sáb 2-ene, el D31 del jue 31-dic el lun 4-ene)
//   la sesión de la fecha de plan anterior NO es la de ayer aunque las fechas de plan sean seguidas (sáb 2 → lun 4). Solo cuando entra un día extra; el resto,
//   como siempre (la app traduce «ayer» con el alias global: corridaTexto.relativosReales)
const realE = (f) => require('./gen_fechas_v6').fechaRealDe(f, F6, 'encaps');
// v7.01j (lun 7-dic-2026, 07:40, chat ENCAPS): la App Banqueo de QX VETADA por área hasta un día real (DATA/ENCAPS/_qx_f2_retenidas.json › app_banqueo_vetada):
//   está sin auditar frente a los mini-sims ciegos pendientes. Lo que saldría de ella para un código de esa área sale de «sustituto», que Joseph ya hizo el día
//   «visto» → REPASO, no medición: fuera de n del registro y del % ciego, y el rótulo lo separa de las CIEGAS
const SIGLA_AREA = { I: 'SP', II: 'CI', III: 'ET', IV: 'INV', V: 'GES' };
// v7.01l (lun 7-dic, chat ENCAPS): _qx_f2_retenidas.json se lee y valida en DATA/_scripts/encaps_retenidas.js (el mismo módulo que gen_encaps_manana.js).
//   app_banqueo_vetada va SIN fecha de fin: la entrada de un área con «visto» (INV: DR LOPEZ INV PosTest 1-2, 2.ª pasada) sigue siendo REPASO (APP_VETO, como en la
//   v7.01j); la de «todas» cambia la App por el PosTest de DR LOPEZ del área (1.ª pasada, preguntas reales con su clave) en TODO el plan: CAT.PLAN_B_QX pasa a ser
//   ese banco (el rótulo, el «cómo», el registro y el plan B lo nombran) y el paso que lo usa lleva las preguntas retenidas de ese área («sáltate sin leerlas …»).
const RETM = require('./encaps_retenidas').cargar({ ROOT, F6, FUGA: CAT.FUGA, aborta, corta: (x) => corta(x) });
const APP_VETO = RETM.APP.filter((v) => v.area !== 'todas').map((v) => {
  if (!Object.values(SIGLA_AREA).includes(v.area) || !v.visto) aborta(`_qx_f2_retenidas.json: app_banqueo_vetada «${JSON.stringify(v)}» de un área necesita «visto» (su sustituto es REPASO)`);
  return { ...v, hasta: v.hasta || '9999-12-31' };
});
const APP_TODAS = RETM.APP.find((v) => v.area === 'todas') || null;
if (APP_TODAS) CAT.PLAN_B_QX = { t: 'DR LOPEZ · PosTest del área (banco de respaldo)', url: CAT.POSTEST_DRLOPEZ.url };
const DRL_PASO = /DR LOPEZ · PosTest del área → área ([^→]+?) → tema/;
const ayerReal = (prevF, filaF) => (realE(prevF) === realDe(prevF) && realE(filaF) === realDe(filaF)) || addD(realE(filaF), -1) === realE(prevF);
if (FILAS.length !== F1_DIAS) aborta(`el SQL tiene ${FILAS.length} filas MANTENIMIENTO (se esperan f1.dias ${F6.f1.dias} + ${HAB_TRANS.length} hábil(es) de la transición + ${EXTRA_ENC.length} fin(es) de semana de corrida_s1.extra = ${F1_DIAS})`);
const cabSql = (fs.readFileSync(SQL, 'utf8').split(/\r?\n/)[0] || '').replace(/^--\s*/, '');
// v6.06: CARRIL SÁBADO de la intensiva (extra.carril_sabado de la fila del viernes host) → ENCAPS_SABADO_F2 (clave = el sábado)
const SQL_INT = path.join(ROOT, 'DATA', '_scripts', '_encaps_intensivo_2027.sql');
const SABADOS = {};
const SAB_CTX = {}; // v6.06 (fix): fecha del sábado → { p: pendiente_f1 completo, hostTipo, host: fila del viernes host } (guía + control de la app)
// v6.07 (fix 8-nov-2026): ÍNDICE F2 = las filas INTENSIVO del SQL (= Supabase) resumidas para la PLANTILLA del día (plantillasV6 es síncrona y no
//   tiene la fila viva): tipo · hora del SIM y sim_n · loop (y si trae la EVAL de las 18:00) · cola / quincena · carril B (extra.carril_b: banqueo1h
//   de la fila 61-92, reposición genérica o pendiente F1 banqueo1h / mini-sim con su cola larga) · subtema de los repaso_final. Decide QUÉ bloques
//   ENCAPS lleva el Home en F2 (carril B 16:15 solo si la fila lo trae · REPASO sin EVAL · corrección del SIM · título del mini-sim); los ÍTEMS los
//   sigue pintando ENCAPS → Plan desde la fila viva (encapsPlan.itemsForDay, claves D{dia}:i_* / b_*).
const F2_DIAS = {};
for (const l of (fs.existsSync(SQL_INT) ? fs.readFileSync(SQL_INT, 'utf8') : '').split(/\r?\n/)) {
  if (!l.startsWith("('ENCAPS',")) continue;
  const t = tupla(l); const r = {}; COLS.forEach((c, k) => { r[c] = t[k]; });
  {
    const e = r.extra || {}; const cb = e.carril_b || null; const p = (cb && cb.pendiente_f1) || null;
    if (r.modo !== 'INTENSIVO' || !/^\d{4}-\d\d-\d\d$/.test(r.fecha) || F2_DIAS[r.fecha]) aborta(`índice F2: fila ${r.dia} (${r.fecha}) no es INTENSIVO, sin fecha o repetida`);
    if (cb && !['banqueo1h', 'reposicion'].includes(cb.tipo)) aborta(`índice F2 ${r.fecha}: extra.carril_b.tipo desconocido (${cb.tipo})`);
    if (p && !(p.tipo === 'banqueo1h' ? p.codigo : p.tipo === 'mini_sim' ? Array.isArray((p.extra || {}).cola_larga) && p.extra.cola_larga.length : false)) aborta(`índice F2 ${r.fecha}: pendiente F1 del carril B sin código / cola larga`);
    if (e.quincena && r.tipo === 'sim100' && (e.sim || {}).hora !== '11:00') aborta(`índice F2 ${r.fecha}: SIM de la quincena final que no es a las 11:00`);
    F2_DIAS[r.fecha] = {
      fecha: r.fecha, dia: r.dia, tipo: r.tipo, simHora: e.sim ? (e.sim.hora || null) : null, simN: e.sim ? Number(e.sim.sim_n ?? r.dia) : null,
      loop: Array.isArray(e.loop), eval18: Array.isArray(e.loop) && e.loop.some((s) => s.h === '18:00'), cola: e.cola || null, quincena: e.quincena ? e.quincena.rol : null,
      carrilB: cb ? { tipo: cb.tipo, pendiente: p ? p.tipo : null, codigo: cb.codigo || (p && p.codigo) || null, colaLarga: p && p.tipo === 'mini_sim' ? p.extra.cola_larga : [] } : null,
      ...(['repaso_final', 'senales'].includes(r.tipo) ? { subtema: r.subtema } : {}), // v6.07 (fix 3): + el día de SEÑALES (bloque «RE-SCAN DE SEÑALES»)
    };
  }
  // v7.00 (28-nov-2026): + el CARRIL DOMINGO (extra.carril_domingo: el domingo siguiente al viernes host, sim_n 2000 + dia, claves o_*), con la misma guía
  for (const [k, w, desf, base] of [['carril_sabado', 6, 1, 1000], ['carril_domingo', 0, 2, 2000]]) {
    const cs = r.extra && r.extra[k]; if (!cs) continue;
    const nom = k === 'carril_domingo' ? 'DOMINGO' : 'SÁBADO';
    const p = cs.pendiente_f1 || {}; const ex = p.extra || {};
    const hostEsperado = new Date(cs.fecha + 'T12:00:00Z'); hostEsperado.setUTCDate(hostEsperado.getUTCDate() - desf);
    if (new Date(cs.fecha + 'T12:00:00Z').getUTCDay() !== w || hostEsperado.toISOString().slice(0, 10) !== r.fecha || !cs.host || cs.host.dia !== r.dia || cs.host.fecha !== r.fecha) aborta(`carril ${nom}: ${cs.fecha} no es el ${nom.toLowerCase()} siguiente a su fila host ${r.fecha} (dia ${r.dia})`);
    if ((F6.protegidos || []).some((x) => x.fecha === cs.fecha) || (F6.skip || []).includes(cs.fecha)) aborta(`carril ${nom}: ${cs.fecha} es protegido o SKIP`);
    if (p.tipo === 'banqueo1h' ? !p.codigo : p.tipo === 'mini_sim' ? (!Array.isArray(ex.cola_larga) || cs.sim_n !== base + r.dia) : true) aborta(`carril ${nom} ${cs.fecha}: pendiente F1 sin código / receta / sim_n`);
    if (SABADOS[cs.fecha]) aborta(`carril ${nom} ${cs.fecha}: fecha repetida`);
    SABADOS[cs.fecha] = { fecha: cs.fecha, carril: k === 'carril_domingo' ? 'dom' : 'sab', host: { dia: r.dia, fecha: r.fecha }, ini: cs.ini, fin: cs.fin, tipo: p.tipo, codigo: p.codigo || null, subEje: ex.sub_eje || null,
      subtema: p.subtema, secundarios: (p.temas_secundarios || []).filter((x) => x.rol === 'cola_larga').map((x) => x.codigo), colaLarga: ex.cola_larga || [],
      simN: cs.sim_n ?? null, corrimiento: p.corrimiento, diaMant: p.dia_mant, fechaOriginal: p.fecha_original, origen: String(p.origen || '').replace('mantenimiento_', 'F1 ') };
    SAB_CTX[cs.fecha] = { p, hostTipo: r.tipo, host: r };
  }
}
// v7.01 (5-dic-2026): + el CARRIL SÁBADO DE F1 (extra.carril_sabado de una fila del MANTENIMIENTO: los pendientes de la v7.01 repuestos en F1, sáb 12, 19, 26-dic
//   y 2-ene 04:45-05:45; gen_encaps_mantenimiento_2027.js --carril-sabado-f1). Host = la última fila del mantenimiento antes del sábado (vie 11 · vie 18 · jue 24 ·
//   jue 31: el 25-dic y el 1-ene son SKIP); misma guía y claves s_* que el de la intensiva
for (const r of FILAS) {
  const cs = r.extra && r.extra.carril_sabado; if (!cs) continue;
  const p = cs.pendiente_f1 || {}; const ex = p.extra || {};
  const hostEsp = FILAS.filter((x) => x.fecha < cs.fecha).map((x) => x.fecha).sort().at(-1);
  if (new Date(cs.fecha + 'T12:00:00Z').getUTCDay() !== 6 || hostEsp !== r.fecha || !cs.host || cs.host.dia !== r.dia || cs.host.fecha !== r.fecha) aborta(`carril SÁBADO de F1: ${cs.fecha} no es el sábado siguiente a su fila host ${r.fecha} (dia ${r.dia})`);
  if ((F6.protegidos || []).some((x) => x.fecha === cs.fecha) || (F6.skip || []).includes(cs.fecha) || cs.fecha < F6.f1.inicio || cs.fecha > F6.transicion.hasta) aborta(`carril SÁBADO de F1: ${cs.fecha} fuera de F1 / transición, protegido o SKIP`);
  if (p.tipo === 'banqueo1h' ? !p.codigo : p.tipo === 'mini_sim' ? (!Array.isArray(ex.cola_larga) || cs.sim_n !== 1000 + r.dia) : true) aborta(`carril SÁBADO de F1 ${cs.fecha}: pendiente sin código / receta / sim_n`);
  if (SABADOS[cs.fecha]) aborta(`carril SÁBADO de F1 ${cs.fecha}: fecha repetida`);
  SABADOS[cs.fecha] = { fecha: cs.fecha, carril: 'sab', host: { dia: r.dia, fecha: r.fecha }, ini: cs.ini, fin: cs.fin, tipo: p.tipo, codigo: p.codigo || null, subEje: ex.sub_eje || null,
    subtema: p.subtema, secundarios: (p.temas_secundarios || []).filter((x) => x.rol === 'cola_larga').map((x) => x.codigo), colaLarga: ex.cola_larga || [],
    simN: cs.sim_n ?? null, corrimiento: p.corrimiento, diaMant: p.dia_mant, fechaOriginal: p.fecha_original, origen: String(p.origen || '').replace('mantenimiento_', 'F1 ') };
  SAB_CTX[cs.fecha] = { p, hostTipo: r.tipo, host: r };
}

// ── fichas MINSA por código (encapsFuentes.ts) ────────────────────────────────────────────────────────────────
const FUENTES = cargarModuloTS(path.join('src', 'lib', 'encapsFuentes.ts'));
const FICHAS = FUENTES.ENCAPS_FICHAS_POR_TEMA || {};

// ── helpers ───────────────────────────────────────────────────────────────────────────────────────────────────
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const WD = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const corta = (iso) => { const d = new Date(iso + 'T12:00:00Z'); return `${WD[d.getUTCDay()]} ${Number(iso.slice(8, 10))}-${MES[Number(iso.slice(5, 7)) - 1]}`; };
// v6.11 (lun 23-nov, chat ENCAPS · pendiente 21.2): CUARENTENA de los exámenes reservados (CAT.RESERVA: la MISMA frase que las mañanas de gen_encaps_manana.js)
//   al principio del «cómo» de todo paso de las 16:15 que saque preguntas de QX · App Banqueo · DR LOPEZ · Theomed (banco o secundario que completa con QX, banco
//   o mini-sim sin runner) y en los planes B que los nombran; los runners no la necesitan (solo examen oficial 2024-2A / 2025-1A / 2025-2). Por el día REAL de la
//   sesión (CAT.reservaDe): entera antes del pre-test 2026-II; desde ese día y hasta el ensayo general, solo la reserva del 2026-I. Las fechas que cita la frase
//   tienen que ser las del plan (_fechas_v6.json encaps.pretest · fila dress_rehearsal del SQL de la intensiva) o el script aborta.
{
  const dress = Object.values(F2_DIAS).find((x) => x.tipo === 'dress_rehearsal');
  if (F6.encaps.pretest !== CAT.RESERVA_FECHAS.pretest || !dress || dress.fecha !== CAT.RESERVA_FECHAS.ensayo
    || ![CAT.RESERVA_FECHAS.pretest, CAT.RESERVA_FECHAS.ensayo].every((f) => CAT.RESERVA.includes(corta(f))) || !CAT.RESERVA_2026_I.includes(corta(CAT.RESERVA_FECHAS.ensayo))) {
    aborta(`CAT.RESERVA: pre-test ${CAT.RESERVA_FECHAS.pretest} / ensayo ${CAT.RESERVA_FECHAS.ensayo} ≠ _fechas_v6.json (${F6.encaps.pretest}) / dress_rehearsal del SQL (${dress ? dress.fecha : '—'}), o la frase no los cita`);
  }
}
const reservaDe = (fila) => CAT.reservaDe(realE(fila.fecha));
/** v6.05 (fix): último día de plan ESTRICTAMENTE anterior a `iso` (L-V, ni SKIP ni protegido de _fechas_v6.json): vie 25-dic (SKIP) → jue 24-dic. */
const NO_PLAN = new Set([...(F6.skip || []), ...(F6.protegidos || []).map((x) => x.fecha)]);
function ultimoDiaPlanAntes(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  do d.setUTCDate(d.getUTCDate() - 1); while (d.getUTCDay() === 0 || d.getUTCDay() === 6 || NO_PLAN.has(d.toISOString().slice(0, 10)));
  return d.toISOString().slice(0, 10);
}
const romano = (c) => ((c || '').match(/^[IVX]+/) || [''])[0];
// remate v6.10j: los códigos que el runner agrupa en un solo pool (copia de POOL_CODE de gen_encaps_minisim.js), para nombrar la composición del banco
const POOL_CODE_RUNNER = { 'IV-1': 'IV-1+IV-2', 'IV-2': 'IV-1+IV-2', 'IV-6': 'IV-6+IV-7', 'IV-7': 'IV-6+IV-7', 'V-7': 'V-MED', 'V-10': 'V-MED', 'V-7+V-10': 'V-MED', 'I-5': 'I-5+I-6', 'I-6': 'I-5+I-6', 'I-11': 'I-11+I-12', 'I-12': 'I-11+I-12', 'V-RRHH': 'V-3' };
const obsUrl = (file) => 'obsidian://open?vault=' + encodeURIComponent(OBS_VAULT) + '&file=' + encodeURIComponent(file);
let vaultMontado = fs.existsSync(VAULT_DIR);
function obsidianDe(codigo, subEje) {
  const e = CAT.OBSIDIAN[codigo];
  if (!e) { avisos.push(`sin nota Obsidian mapeada para ${codigo}`); return null; }
  const rel = typeof e === 'string' ? e : ((subEje && e.sub && e.sub[subEje]) || e.def);
  const file = `${CAT.OBS_BASE}/${rel}/_concepto_madre`;
  if (vaultMontado && !fs.existsSync(path.join(VAULT_DIR, file + '.md'))) aborta(`la nota Obsidian «${file}.md» de ${codigo} no existe en el vault`);
  return { t: `◆ Obsidian · ${codigo} · ${rel.split('/').pop().replace(/^\d+_/, '').replace(/_/g, ' ')}`, url: obsUrl(file) };
}
/** Ficha MINSA por [clave de ENCAPS_FICHAS_POR_TEMA, título exacto] (aborta si no existe: nada inventado). */
function ficha([clave, titulo]) {
  const f = (FICHAS[clave] || []).find((x) => x.titulo === titulo);
  if (!f) aborta(`FICHA_SUBEJE: no existe la ficha «${titulo}» en ENCAPS_FICHAS_POR_TEMA['${clave}']`);
  return f;
}
/**
 * Material del código para el sub-eje del día: (1) ficheros del Drive inventariados (S2) que valen para ese sub-eje; (2) si no hay, las
 * fichas MINSA de FICHA_SUBEJE para ese código + sub-eje (elegidas a mano por título; nunca una ficha de otro sub-eje: V-2 «clima» ≠ ficha
 * «FODA»); (3) sin sub-eje (cola larga / mini-sim): las 2 primeras fichas del código; (4) si nada encaja: compendio + videoclases del área.
 */
function materialDe(codigo, subEje) {
  const area = CAT.AREA[romano(codigo)];
  const todos = CAT.DRIVE_POR_CODIGO[codigo] || [];
  const drive = todos.filter((m) => !m.sub || !subEje || m.sub.includes(subEje));
  if (drive.length) return { fuente: 'drive', items: drive.map((m) => ({ t: m.t, url: m.url, tipo: m.tipo })) };
  const fichas = FICHAS[CAT.ALIAS_FICHAS[codigo] || codigo] || [];
  const over = subEje ? CAT.FICHA_SUBEJE[`${codigo}:${subEje}`] : null;
  const elegidas = over ? over.map(ficha) : (!subEje ? fichas.slice(0, 2) : []);
  const items = elegidas.map((f) => ({ t: `Ficha MINSA (Dropbox) «${f.titulo}»`, url: f.url, tipo: 'pdf', min: f.min }));
  if (area) items.push({ t: area.compendio.t, url: area.compendio.url, tipo: 'pdf' });
  if (!elegidas.length && area) items.push({ t: area.videoclases.t, url: area.videoclases.url, tipo: 'carpeta' });
  return { fuente: elegidas.length ? 'fichas' : 'compendio', items };
}
function runner(f) {
  const json = path.join(BP, f + '.json');
  if (!fs.existsSync(json)) return null;
  const j = JSON.parse(fs.readFileSync(json, 'utf8'));
  const publicado = fs.existsSync(path.join(PUB, f + '.html'));
  // v7.02e (revisión 2): un runner ANULADO (_runners_estado.json) no se publica (sync_encaps_bp_web.js lo retira): sin aviso, y su url queda null
  if (!publicado && !CAT.ESTADO.anulado(f)) avisos.push(`${f}: existe en BANCO_PROPIO pero no está publicado (node DATA/_scripts/sync_encaps_bp_web.js)`);
  const porCod = {}; for (const it of j.items || []) porCod[it.codigo] = (porCod[it.codigo] || 0) + 1;
  return { f, url: publicado ? WEB + f + '.html' : null, local: LOCAL + f + '.html', n: (j.items || []).length, seg: j.seg_por_q || null, umbral: j.umbral ?? null, porCod, meta: j._meta || {}, j };
}
const enlaceRunner = (r, t) => (r ? { t, url: r.url || r.local } : undefined);
// v6.09 (fix revisión 16-nov, joseph 6): fin de semana SIN SESIÓN (corrida_s1.sin_sesion; v6.09: sáb 21 y dom 22-nov, viaje) → no hay revisión del sábado que
//   «prepare la semana siguiente»: los runners que falten se generan el viernes tras el mini-sim (o el lunes) y la guía lo dice dónde Joseph lo ve:
//   en el paso de registro del mini-sim del viernes y como aviso del lunes (si ese lunes ya tiene runners). Antes la orden solo salía en la guía del mar 24.
const SIN_SESION_S1 = new Set((F6.corrida_s1 && F6.corrida_s1.sin_sesion) || []);
const addD = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// v6.09b lote 1-quater FX1 (revisión V2): DOMINGO DE LLEGADA (fin de semana sin sesión con «llegada»: dom 22-nov) → su revisión semanal (30′ antes de la recuperación
//   fija) prepara la semana siguiente (paso 5: runners ENCAPS): el viernes anterior lo dice al principio (antes «no hay revisión … antes del mar 24-nov», sin franja)
const DOM_LLEGADA = (JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ENCAPS', '_encaps_manana_v607.json'), 'utf8')).domingos || [])
  .filter((x) => x.llegada && x.recupera && Array.isArray(x.recupera.franja))
  .map((x) => { const [h, m] = x.recupera.franja[0].split(':').map(Number), t = h * 60 + m - 30; return { fecha: x.fecha, rev: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }; });
/** Bancos de F1 (lun-jue) en [desde, hasta] sin su eval o sin su banco generados (los mini-sims, aparte). */
const bancosSinRunner = (desde, hasta) => FILAS.filter((r) => r.fecha >= desde && r.fecha <= hasta && r.tipo === 'banqueo1h' && !PRETEST_FECHAS.has(r.fecha) && !CORR16.has(r.fecha) // v7.02e: la CORRECCIÓN de los pre-tests no es un banco
  && (!fs.existsSync(path.join(BP, `eval_${r.fecha}.json`)) || !fs.existsSync(path.join(BP, `banco_${r.fecha}.json`)))).map((r) => r.fecha);
/** «node … --eval 2026-11-24 → --banco 2026-11-24 (y lo mismo el 25 y el 26) → sync → guía → deploy (o pídeselo a Claude); --eval y --banco: …»
 *  remate v6.10p (revisión «verdad» BAJA): «→ --banco …» no se puede pegar tal cual en la consola → detrás de la cadena, que son DOS órdenes del mismo script
 *  (la cadena entera en órdenes separadas pasaba de 440 y el corte del «Ojo» la escondía entera del Calendar del lun 23-nov; así la cadena se ve como antes) */
//  v6.10t (auditoría c19 · dias-clave #1, vetadas-cortes #14): CADA orden entera, una por fecha y runner que falte (gen_encaps_minisim.js despacha UNA sola de
//  --banco / --eval por llamada: con las dos solo corre --banco, comprobado con --dry), en cadena con «→» hasta sync → guía → deploy. Sin el «(o pídeselo a
//  Claude)»: lo añade quien la usa, detrás (pegado a la cadena, el Calendar lo contaría como parte del comando)
//  v7.02e (revisión 2): + el paso de la eval_dia (pasoEvalDia) pegado al último comando de runners si alguna de sus --eval lo pide
// v7.02g (revisión P3-P8): sin la --eval de un día que va tras un MINI-SIM aún fuera de «hechos» (modoEval la rechaza y cortaría la cadena): va aparte (su guía)
const msAntesDe = (f) => { const r = [...FILAS].reverse().find((x) => x.fecha < f && ![0, 6].includes(new Date(x.fecha + 'T12:00:00Z').getUTCDay())); return r && r.tipo === 'mini_sim' ? r.fecha : null; };
const cmdRunnersDias = (fechas) => {
  const evMsSin = fechas.filter((f) => !fs.existsSync(path.join(BP, `eval_${f}.json`)) && msAntesDe(f) && !CAT.ESTADO.finReal(`minisim_${msAntesDe(f)}.json`) && !CAT.ESTADO.anulado(`minisim_${msAntesDe(f)}.json`)); // v7.02g (2.ª revisión): un mini-sim ANULADO no aparta la eval (modoEval lo exime)
  const evs = fechas.filter((f) => !fs.existsSync(path.join(BP, `eval_${f}.json`)) && !evMsSin.includes(f));
  const gen = fechas.flatMap((f) => [evs.includes(f) ? `--eval ${f}` : null, !fs.existsSync(path.join(BP, `banco_${f}.json`)) ? `--banco ${f}` : null].filter(Boolean)).map((x) => `node DATA/_scripts/gen_encaps_minisim.js ${x}`);
  // v7.02f (revisión 7 · 8): + el cruce de gemelos («cruzados») y gen_encaps_manana (sus listas «sáltate» y la huella de encapsManana.ts): sin eval_dia,
  //   «(+ gemelos «cruzados» + gen_encaps_manana)» pegado al último comando; con ella, el cruce dentro de su paréntesis y gen_encaps_manana.js detrás
  return [...(gen.length ? [`${gen.join(' → ')}${pasoEvalDia(evs) || ' (+ gemelos «cruzados» + gen_encaps_manana)'}`] : []), 'node DATA/_scripts/sync_encaps_bp_web.js', 'node DATA/_scripts/gen_encaps_guia.js', 'deploy'].join(' → ') + (evMsSin.length ? ` (la eval del ${evMsSin.map((f) => corta(f)).join(' y del ')}: aparte, tras su mini-sim REGISTRADO; lo dice su guía)` : '');
};
/** v6.10j (auditoría c14, dias-clave #1): lunes de la semana de una fecha de plan. */
const lunesDe = (iso) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
/** v6.10j: el DOMINGO DE LLEGADA (DOM_LLEGADA: dom 22-nov) que prepara los runners de `pend` (bancos de plan sin runner de la semana siguiente) · null si no hay. */
const llegadaDe = (pend) => (pend.length ? DOM_LLEGADA.find((x) => x.fecha < pend[0] && x.fecha >= addD(pend[0], -7)) || null : null);
/** v6.10j (auditoría c14, dias-clave #1): UNA sola regla, con las mismas palabras, para los runners que prepara la revisión del domingo de llegada (jue 26 y
 *  vie 27-nov reales = plan 25 y 26): la dicen en el «Ojo» (aviso) el mini-sim, los bancos con runner de esa semana y los bancos sin runner. Antes cada día decía otra cosa: el mini-sim «los genera la revisión del dom 22», el mar 24 «si la revisión del domingo no los generó», el jue 26 y
 *  el vie 27 «(regla: el lun 23-nov, tras el mini-sim)», y el «NO --semana» solo salía en los dos últimos. */
// v6.10l (auditoría c15 · diffs #40): el «NO» nombra el script (gen_encaps_minisim.js): gen_encaps_semana.js --semana (el cierre semanal) sigue permitido y
//   el registro del mini-sim lo manda correr con la misma fecha
// v6.10t (auditoría c19 · dias-clave #1, vetadas-cortes #14): (a) la cadena con CADA orden entera (cmdRunnersDias) va justo detrás de una cabeza corta (≤ 76
//   caracteres: condición + plazo) → el Calendar corta el «Ojo» a 240 y alarga hasta 200 para no partir un comando: así la cadena entera (335 con 2 días) entra;
//   con la cabeza de antes (≈ 215: quién, plazo y «NO --semana») la escondía o se veía «→ --banco …», que no se puede pegar. Quién los arma y el «NO --semana»
//   van detrás (en la app, enteros). (b) Cada día, lo suyo (hoy = fecha de plan de la sesión): los runners de sesiones ya pasadas no se piden; el día de la
//   1.ª pendiente, «los de hoy …, antes de esta sesión» (antes el jue 26 y el vie 27 decían «si no, antes del jue 26-nov», ya pasado)
const reglaRunnersLlegada = (pend0, ll, hoy) => {
  const pend = pend0.filter((f) => !hoy || f >= hoy);
  if (!pend.length) return '';
  const deHoy = pend[0] === hoy, mas = pend.slice(deHoy ? 1 : 0);
  const cuales = deHoy ? `de hoy${mas.length ? ` y ${mas.length > 1 ? `los siguientes hasta el ${corta(mas.at(-1))}` : `del ${corta(mas[0])}`}` : ''}`
    : `del ${corta(pend[0])}${pend.length > 1 ? ` ${pend.length > 2 ? 'al' : 'y'} ${corta(pend.at(-1))}` : ''}`;
  return `Si faltan los runners ${cuales}, antes ${deHoy ? 'de esta sesión' : `del ${corta(pend[0])}`}: ${cmdRunnersDias(pend)} (o pídeselo a Claude). Los arma la revisión del ${corta(ll.fecha)} ${ll.rev} (paso 5). NO gen_encaps_minisim.js --semana ${lunesDe(pend[0])}: re-sortearía los runners ya armados de la semana.`;
};
/** v6.10m (auditoría c16 · dias-clave #0/#2): ¿el override que propone el cierre semanal del mini-sim `fila` llega a alguna sesión? Antes esta cuenta vivía
 *  dentro del mini-sim de construirGuia; ahora la usan el mini-sim (su registro) y el pre-test de arranque (a qué override va su ronda: antes decía «para el
 *  override del mar 24-nov», el que el mini-sim 1/5 deja sin efecto).
 *  · pendMS / llMS (v6.10j, dias-clave #1): runners de la semana siguiente que prepara el domingo de LLEGADA (dom 22-nov) → la regla única va en el «Ojo»
 *  · armadoSig (v6.10l, dias-clave #11): la semana siguiente ya tiene TODOS sus bancos con runner (o los prepara el domingo de llegada, antes de este mini-sim)
 *    → el override de este cierre (gen_encaps_semana.js: override_<lunes siguiente>.json) no llega a ninguna sesión: vale el del mini-sim siguiente (msSig),
 *    desde la sesión que lo sigue (trasMsSig); su ventana es de 2 semanas, así que ya cuenta los fallos de hoy
 *  · pendSig (remate v6.10l): los runners de esa semana que aún no existen (los arma la revisión del domingo de llegada) */
function overrideTrasMS(fila, sab = null) {
  const conRunner = (f) => fs.existsSync(path.join(BP, `eval_${f}.json`)) && fs.existsSync(path.join(BP, `banco_${f}.json`));
  const siguiente = FILAS.find((x) => x.dia > fila.dia);
  const pendMS = !sab && SIN_SESION_S1.has(addD(fila.fecha, 1)) ? bancosSinRunner(addD(fila.fecha, 1), addD(fila.fecha, 9)) : [];
  const llMS = llegadaDe(pendMS);
  const lunSig = siguiente ? lunesDe(siguiente.fecha) : null;
  const bancosSig = lunSig ? FILAS.filter((x) => x.tipo === 'banqueo1h' && x.fecha >= lunSig && x.fecha <= addD(lunSig, 4) && !PRETEST_FECHAS.has(x.fecha) && !CORR16.has(x.fecha)).map((x) => x.fecha) : []; // v7.02e: sin la CORRECCIÓN
  const armadoSig = !sab && bancosSig.length > 0 && bancosSig.every((f) => conRunner(f) || (llMS && pendMS.includes(f)));
  const msSig = armadoSig ? FILAS.find((x) => x.tipo === 'mini_sim' && x.dia > fila.dia) || null : null;
  const trasMsSig = msSig ? FILAS.find((x) => x.dia > msSig.dia) || null : null;
  const pendSig = armadoSig ? bancosSig.filter((f) => !conRunner(f)) : [];
  return { siguiente, pendMS, llMS, bancosSig, armadoSig, msSig, trasMsSig, pendSig };
}
/** v6.09 (fix revisión 16-nov, datos 6): lunes cuya eval es la del código de la sesión de banco anterior y no la «regla de los lunes» (5Q rehechas del mini-sim
 *  del viernes) porque el fin de semana siguiente al mini-sim fue SIN SESIÓN (viaje: no había hueco para generarlas) → { ms, sa } · null si no aplica. */
const excepcionLunes = (fila, rEval) => {
  if (!rEval || new Date(fila.fecha + 'T12:00:00Z').getUTCDay() !== 1) return null;
  const sa = rEval.meta.sesion_anterior || {};
  const ms = sa.fecha ? FILAS.find((x) => x.tipo === 'mini_sim' && x.fecha > sa.fecha && x.fecha < fila.fecha && msHecho(x.fecha)) : null; // v7.02e: sin EXCEPCIÓN que nombre un mini-sim no hecho
  // v6.10e (dias-1920-1): esa sesión anterior pudo ser el pre-test de arranque que sustituyó al banco (jue 19-nov de plan): la excepción vale igual
  return ms && (sa.tipo === 'banqueo1h' || sa.tipo === 'pretest_arranque') && SIN_SESION_S1.has(addD(ms.fecha, 1)) ? { ms, sa } : null;
};
/** v6.10i (hallazgos 0/18): la EXCEPCIÓN del lunes en una frase corta (va al principio del paso de la eval: el Calendar corta el «qué» a 150). El mini-sim se
 *  nombra por su fecha de PLAN (la app la traduce a su día real; «ayer» no: en un texto de plan, «ayer» es el día de plan anterior). Con el alias, el mini-sim
 *  fue el día REAL anterior y el runner de la eval ya estaba hecho; sin alias, el fin de semana sin sesión no dejaba generarla. */
function excepcionCorta(fila, exc, cod) {
  const diaAntes = conAlias(fila.fecha) && addD(realDe(fila.fecha), -1) === realDe(exc.ms.fecha);
  // v6.12 (mar 24-nov-2026): con el alias de la v6.12 el fin de semana REAL entre el mini-sim (vie 27-nov) y esta sesión (lun 30-nov) sí tiene sesión: el motivo es
  //   que el runner ya estaba hecho (publicado), no «el fin de semana fue sin sesión» (eso era el del plan, sáb 21 y dom 22-nov)
  const finSin = SIN_SESION_S1.has(addD(realDe(exc.ms.fecha), 1));
  return `no los fallos del mini-sim del ${corta(exc.ms.fecha)} (EXCEPCIÓN de ${conAlias(fila.fecha) ? 'hoy' : 'este lunes'}: ${diaAntes || !finSin ? `el runner de ${cod} ya estaba hecho` : 'el fin de semana fue sin sesión'})`;
}
/** v6.10i (hallazgos 0/18): ¿alguna pregunta del runner `r` salió ya en una ronda anterior? Por ids de BANCO_PROPIO: las rondas anteriores a `fila` (fecha de
 *  plan) con preguntas de `cod` (pre-test de arranque · evals · mini-sims · bancos) → { txt: «ninguna de estas 5 salió en el pre-test de arranque ni en la eval
 *  del …» | «2 de estas 5 ya salieron en …», rondas, repetidas }. `msExc` = el mini-sim que ya nombra la excepción (se cita sin fecha). Nada inventado: si no
 *  hay ronda anterior con ese código, txt = ''. */
function rondasPreviasDe(r, fila, cod, msExc = null) {
  const ids = new Set((r.j.items || []).map((x) => x.id));
  const ROTULO = { eval: 'la eval', minisim: 'el mini-sim', banco: 'el banco' };
  let pre = false; const otras = []; const rep = new Set();
  // v7.02e (_runners_estado.json): una ronda PENDIENTE o ANULADA no es una ronda anterior que Joseph viera; una HECHA cuenta solo si su fin real es anterior al
  //   día real de esta sesión (CAT.ESTADO.finReal → { real, fin })
  const fs0 = fs.readdirSync(BP).map((f) => /^(pretest_arranque|eval|minisim|banco)_(\d{4}-\d\d-\d\d)\.json$/.exec(f)).filter((m) => m && m[2] < fila.fecha
    && !CAT.ESTADO.pendiente(m[0]) && !CAT.ESTADO.anulado(m[0]) && (!CAT.ESTADO.finReal(m[0]) || CAT.ESTADO.finReal(m[0]).real < realE(fila.fecha)))
    .sort((a, b) => a[2].localeCompare(b[2]) || a[1].localeCompare(b[1]));
  for (const m of fs0) {
    let j; try { j = JSON.parse(fs.readFileSync(path.join(BP, m[0]), 'utf8')); } catch (e) { aborta(`rondasPreviasDe: ${m[0]} no es JSON`); }
    if (j._meta && j._meta.sustituido_por) continue; // v7.00: una salida SUSTITUIDA (re-fechada a otra sesión: no se resolvió) no es una ronda anterior
    const its = (Array.isArray(j.items) ? j.items : []).filter((x) => String(x.codigo) === cod);
    if (!its.length) continue;
    for (const x of its) if (ids.has(x.id)) rep.add(x.id);
    if (m[1] === 'pretest_arranque') pre = true;
    else otras.push(m[1] === 'minisim' && m[2] === msExc ? 'el mini-sim' : `${ROTULO[m[1]]} del ${corta(m[2])}`);
  }
  const rondas = [...(pre ? ['el pre-test de arranque'] : []), ...otras], repetidas = rep.size;
  if (!rondas.length) return { txt: '', rondas, repetidas };
  const enLista = rondas[0] + rondas.slice(1).map((x) => ` ni en ${x}`).join('');
  const n = ids.size;
  return { txt: repetidas ? `${repetidas} de estas ${n} ya salieron antes (${rondas.join(', ')}): re-test sin la clave` : `ninguna de estas ${n} salió en ${enLista}`, rondas, repetidas };
}
/** v6.10h (c10 · mar 24-nov): «La última» con n = 1 (antes «Las 1 últimas») */
const ultimasDe = (n) => (n === 1 ? 'La última' : `Las ${n} últimas`);
const recursoRunner = (r, t) => (r ? [{ t, url: r.url || r.local, cantidad: `${r.n}Q` }] : []);
const proyectoDe = (codigo) => CAT.PROYECTO[romano(codigo)] || CAT.PROYECTO.LOPEZ;

// próxima sesión de banco de un código (las de pre-test no cuentan: su banco se sustituye)
const PRETEST_FECHAS = new Set(FILAS.filter((r) => fs.existsSync(path.join(BP, `pretest_arranque_${r.fecha}.json`))).map((r) => r.fecha));
const proximaDe = (codigo, desdeDia) => FILAS.find((r) => r.dia > desdeDia && r.tipo === 'banqueo1h' && r.codigo === codigo && !PRETEST_FECHAS.has(r.fecha) && !CORR16.has(r.fecha));
// v7.02e (revisión 3): + el banco del CARRIL SÁBADO de F1 (SABADOS, carril «sab», antes de la intensiva) si llega antes: «II-3 sáb 19-dic (carril sábado)»; antes
//   decía «(sin banco en F1)» para un código con banco el sábado siguiente
const proxTxt = (c, fila) => {
  const cod = String(c).split('+')[0], p = proximaDe(cod, fila.dia);
  const s = Object.values(SABADOS).filter((x) => x.carril === 'sab' && x.tipo === 'banqueo1h' && x.codigo === cod && x.fecha > fila.fecha && x.fecha < F6.encaps.intensiva_desde).sort((a, b) => (a.fecha < b.fecha ? -1 : 1))[0];
  if (s && (!p || realE(s.fecha) < realE(p.fecha))) return `${c} ${corta(s.fecha)} (carril sábado)`;
  return p ? `${c} ${corta(p.fecha)}` : `${c} (sin banco en F1)`;
};
// v7.02e (sáb 12-dic-2026, chat de plan + chat ENCAPS): sesión de las 16:15 que CORRIGE los runners ciegos hechos esa mañana. Dato: DATA/ENCAPS/_runners_estado.json
//   › programados (CAT.ESTADO.programados(), sin las claves «_»): «AAAA-MM-DD HH:MM (corrección 16:15)» = runner de la mañana que se corrige a las 16:15 de ese día
//   real · «AAAA-MM-DD 16:15» = la eval que se hace a esa hora. CORR16 = fecha de PLAN de F1 → [{ f, ini, manana }]. Esa fila deja de ser banco (su banco va a la
//   reposición de F1 en F2, fecha por fijar) y su guía es guiaCorreccion(). Vale también con los runners ya en «hechos» (no borres sus «programados»: la guía de ese
//   día volvería a ser el banco). Los «programados» de F2 (sin fecha o desde la intensiva) y los anulados no cuentan.
//   v7.02e (revisión robustez[5]): entran SOLO los «… (corrección 16:15)» y, sin él, el «AAAA-MM-DD 16:15» de un día que ya tiene alguno (así entra la eval de las
//   16:15: eval_2026-12-08 «2026-12-14 16:15»). Cualquier otro «programados» con fecha de F1 (p. ej. un banco o un mini-sim pendiente reprogramado a mano a una
//   16:15 de F1) se ignora aquí con un aviso: antes abortaba con «no corrige nada de la mañana», que no decía qué pasaba
const CORR16 = new Map();
// la 1.ª lectura de CAT.ESTADO en este script: si _runners_estado.json no vale, ESTADO lanza y aquí se aborta (después ya está leído y guardado)
const PROG16 = (() => { try { return CAT.ESTADO.programados(); } catch (e) { return aborta(e.message); } })();
const RX16 = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d)(?: \(corrección (\d\d:\d\d)\))?$/;
// días reales de F1 con algún «… (corrección 16:15)» (su 16:15 es la de la corrección)
const DIAS_CORR16 = new Set(Object.entries(PROG16).filter(([f]) => !CAT.ESTADO.anulado(f)).map(([, h]) => RX16.exec(String(h))).filter((m) => m && m[3] === '16:15' && m[1] < F6.encaps.intensiva_desde).map((m) => m[1]));
// v7.09 (mié 23-dic-2026): la 16:15 del lun 21-dic queda como estaba programada (es historia: ese día ya pasó). De sus 4 runners, 2 se hicieron ese día y los otros 2 pasan
//   al sáb 26-dic (_runners_estado.json › programados): sin esta línea, esa guía volvería a ser el banco del día.
const CORR16_HISTORIA = { '2026-12-21': [['pretest_arranque_2026-12-07', '12:12', true], ['eval_2026-12-07', '10:40', true], ['pretest_arranque_2026-12-08', '07:17', true], ['eval_2026-12-08', '16:15', false]] };
for (const [d, L] of Object.entries(CORR16_HISTORIA)) {
  const fila = FILAS.find((r) => realE(r.fecha) === d);
  if (!fila || fila.tipo !== 'banqueo1h') aborta(`CORR16_HISTORIA: el ${d} no es una sesión de banco de F1`);
  DIAS_CORR16.add(d);
  CORR16.set(fila.fecha, L.map(([f, ini, manana]) => ({ f, ini, manana })));
}
for (const [f, h] of Object.entries(PROG16)) {
  if (CAT.ESTADO.anulado(f)) continue;
  if (CORR16_HISTORIA[String(h).slice(0, 10)]) continue; // v7.09: ya está en su día (arriba)
  const m = RX16.exec(String(h)), d0 = /^(\d{4}-\d\d-\d\d)\b/.exec(String(h));
  if (!m && d0 && d0[1] < F6.encaps.intensiva_desde) aborta(`_runners_estado.json › programados de ${f}: «${h}» empieza por una fecha de F1 pero no es «AAAA-MM-DD HH:MM» ni «AAAA-MM-DD HH:MM (corrección HH:MM)»: corrígelo (si no, la sesión de corrección de las 16:15 volvería en silencio al plan viejo)`);
  const esCorr = !!m && m[1] < F6.encaps.intensiva_desde && (m[3] ? m[3] === '16:15' : m[2] === '16:15' && DIAS_CORR16.has(m[1]));
  if (!esCorr) {
    if (d0 && d0[1] < F6.encaps.intensiva_desde) avisos.push(`_runners_estado.json › programados de ${f} (${h}) no es una corrección: se ignora para la sesión de las 16:15 (reprogramar un banco/mini-sim en F1 no está soportado: ponlo en F2)`);
    continue;
  }
  const fila = FILAS.find((r) => realE(r.fecha) === m[1]);
  if (!fila || fila.tipo !== 'banqueo1h' || PRETEST_FECHAS.has(fila.fecha)) aborta(`_runners_estado.json › programados: «${f}» se corrige el ${m[1]} a las 16:15, que no es una sesión de banco de F1`);
  CORR16.set(fila.fecha, [...(CORR16.get(fila.fecha) || []), { f: String(f).replace(/\.json$/, ''), ini: m[2], manana: !!m[3] }]);
}
for (const [d, l] of CORR16) if (!l.some((x) => x.manana)) aborta(`_runners_estado.json › programados: el ${d} a las 16:15 no corrige nada de la mañana («… (corrección 16:15)»)`);
// v7.02e: un mini-sim PENDIENTE o ANULADO (_runners_estado.json) no tiene fallos que re-testear ni EXCEPCIÓN que lo nombre (`f` = su fecha de plan)
const msHecho = (f) => !CAT.ESTADO.pendiente(`minisim_${f}`) && !CAT.ESTADO.anulado(`minisim_${f}`);
// v7.02e (revisión 2): EVAL_DIA = DATA/ENCAPS/_cifras_anexo_f1.json › hasta + eval_dia. gen_encaps_manana.js ABORTA (también con --check) si una eval anclada vigente
//   de BANCO_PROPIO desde el 7-dic (no sustituida, no anulada) con día real hasta «hasta» no tiene su entrada en eval_dia; la cadena de runners documentada en las
//   guías («--eval / --banco / --semana → sync → gen_encaps_guia → deploy») no lo hacía, así que sus filas de cifras salían el día de la eval y el aborto llegaba
//   el día que alguien corría gen_encaps_manana.js. Ahora: (1) las cadenas que generan una eval así llevan, delante del sync, su paso (pasoEvalDia); (2) este
//   script hace la misma comprobación sin abortar (EVAL_DIA_FALTA: ✗ y código 1 al final, también con --check, como MANANA_DESFASADA); (3) META.evalDiaHasta
//   = «hasta» (la app decide con él cuándo enseña el mismo paso)
const EVAL_DIA = (() => {
  let j = null;
  try { j = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA', 'ENCAPS', '_cifras_anexo_f1.json'), 'utf8')); } catch (e) { return aborta(`DATA/ENCAPS/_cifras_anexo_f1.json ilegible (${e.message}): sin él, no se sabe qué evals ancladas necesitan su entrada eval_dia`); }
  if (!/^\d{4}-\d\d-\d\d$/.test((j && j.hasta) || '') || !Array.isArray(j.eval_dia)) aborta('_cifras_anexo_f1.json: «hasta» no es una fecha AAAA-MM-DD o «eval_dia» no es una lista');
  // v7.02f (revisión): + filas de cada entrada, para cotejarlas por Fuente con los ítems actuales de su eval (el mismo control que faltanPorFuente de gen_encaps_manana.js)
  return { hasta: j.hasta, con: new Set(j.eval_dia.map((r) => CAT.ESTADO.norm(r && r.eval))), filas: new Map(j.eval_dia.map((r) => [CAT.ESTADO.norm(r && r.eval), Array.isArray(r && r.filas) ? r.filas : []])) };
})();
const EVAL_DIA_DESDE = '2026-12-07'; // el mismo límite que el aborto de gen_encaps_manana.js (las evals de antes, sin entrada, son historia)
/** día real de la eval anclada de la fecha de plan `f`: su fin real si está en «hechos» (_runners_estado.json); si no, el del alias (gen_encaps_manana.js, igual) */
const realEval = (f) => { const h = CAT.ESTADO.finReal(`eval_${f}`); return h ? h.real : require('./gen_fechas_v6').ordenRealDe(f, F6, 'encaps'); };
/** ¿la eval anclada de la fecha de plan `f` (por generar con --eval / --semana) pedirá su entrada en eval_dia? (la condición del aborto de gen_encaps_manana.js) */
const evalPideEvalDia = (f) => f >= EVAL_DIA_DESDE && !CAT.ESTADO.anulado(`eval_${f}`) && realEval(f) <= EVAL_DIA.hasta;
/** evals ancladas que arma gen_encaps_minisim.js --semana <lunes>: mar-jue con fila de banco de F1 (modoSemana; las de más no estorban: el paso solo pide mirar) */
/** v7.02g (punto 8): ¿la sesión hábil anterior de F1 a `f` es un mini-sim? (su eval sale de sus fallos: modoEval la rechaza sin él en «hechos» y --semana la salta) */
const trasMiniSim = (f) => { const r = [...FILAS].reverse().find((x) => x.fecha < f && ![0, 6].includes(new Date(x.fecha + 'T12:00:00Z').getUTCDay())); return !!r && r.tipo === 'mini_sim'; };
const evalsDeSemana = (lunes) => [1, 2, 3].map((k) => addD(lunes, k)).filter((f) => FILAS.some((r) => r.fecha === f && r.tipo === 'banqueo1h') && !trasMiniSim(f));
/** el paso de la eval_dia de una cadena de runners (va pegado al último comando de runners, delante de «→ node … sync_encaps_bp_web.js») si alguna de las evals
 *  `fechas` lo pide · '' si ninguna. Las palabras de evCorr («su entrada eval_dia en _cifras_anexo_f1.json → node … gen_encaps_manana.js», sin su «(las filas
 *  de sus ítems)»: 91 caracteres, lo justo para que eval + banco + paso quepan en el «Ojo» del Calendar) con el primer tramo dentro de un PARÉNTESIS: el Calendar
 *  (corte.js de la v7.02, GAP_RE) solo protege la cadena «cmd → cmd → … → deploy» como un solo tramo si entre dos comandos no hay más que «→» y, como mucho, un
 *  paréntesis (sin paréntesis dentro); con «→ su entrada … →» suelto la partiría y podría enseñar solo «--eval … → --banco …» (los runners sin el paso ni el
 *  sync). Sin fechas «d-mes»: no mueve ninguna fecha de destino del aviso */
const pasoEvalDia = (fechas) => {
  const n = [...new Set(fechas)].filter(evalPideEvalDia).length;
  return n ? ` (→ ${n > 1 ? 'sus entradas' : 'su entrada'} eval_dia en _cifras_anexo_f1.json + gemelos «cruzados») → node DATA/_scripts/gen_encaps_manana.js` : '';
};

// v6.10l (auditoría c15 · dias-clave #12): `sinRunner` = el plan B corto de la app cuando el runner del día está POR GENERAR (el Calendar no copia el plan B):
//   va al principio del «cómo» del arranque, delante del corte del Calendar («Sin runner: 20Q del tema en QX · App Banqueo (reales, con clave); eval = …»)
const PASO_ARRANQUE = (runners, sinRunner = '') => ({
  min: 2,
  que: `Arranque: abre ${runners.filter(Boolean).map((r) => r.f).join(' + ') || 'el banco del día'}, móvil en silencio y NADA de material abierto`,
  // remate v6.10l (revisión adversarial · visibilidad): sin NINGÚN runner, el plan B corto no va seguido de «Los runners abren en cualquier navegador…»
  //   (se contradecía y el corte del Calendar lo dejaba en «… en cualquier …»)
  como: `${sinRunner ? sinRunner + ' ' : ''}${sinRunner && !runners.some(Boolean) ? '' : 'Los runners abren en cualquier navegador (también el del móvil) y guardan el avance en ese navegador. '}Confianza 1-3 OBLIGATORIA en cada ítem (3 = segura · 2 = dudosa · 1 = adivinada): el % CIEGO = correctas Y seguras ÷ total.`, // v6.10z-d (chat ENCAPS): antes «seguras / total» (como FASE_INTENSIVA_2027-I.md)
  ...(runners[0] ? { enlace: enlaceRunner(runners[0], `${runners[0].f}`) } : {}),
});
// v6.11 (lun 23-nov, chat ENCAPS · pendiente 23.2): la EVAL ANCLADA de un día con TEST CIEGO detrás (pre-test de arranque; en F1 el mini-sim no lleva eval) se
//   responde SIN «Terminar y corregir» ni soluciones y se corrige DESPUÉS del test, en su paso de corrección (que absorbe sus 2′ de solución); el «Empezar» del
//   test, solo al salir de la eval. Botones = los del runner de esa eval (public/encaps/bp/eval_*.html antes de un test ciego, v7.00e · aviso del chat ENCAPS 1-dic: «Empezar» · «Terminar» (guarda sin enseñar nada) · «Ver soluciones» (después del test) · «Descargar .json»; los demás runners: «Terminar y corregir»), y este último solo
//   aparece tras corregir). El runner guarda el avance en el navegador: la eval cerrada a medias se reabre igual, con su reloj donde quedó (con la pestaña
//   abierta, al llegar a 0 se corregiría sola: por eso se cierra).
const EVAL_ANTES_CIEGO = {
  arranque: (test) => `«Empezar» primero en la eval; el «Empezar» del ${test}, solo al salir de la eval.`,
  como: (test, conRunner) => (conRunner
    ? `Sin «Ver soluciones»: la eval se corrige después del ${test}. De memoria y sin material: 72 s/Q (6′), cada una con su confianza; al responder la 5.ª pulsa «Terminar» (guarda tus respuestas en este navegador sin enseñar nada) y pasa al ${test}.`
    : `Sin mirar la clave: la eval se corrige después del ${test}. De memoria y sin material: 72 s/Q (6′), cada una con su confianza; anota tu respuesta y pasa al ${test}.`),
  correccion: (conRunner) => (conRunner
    ? 'Primero la eval: reábrela en el mismo navegador y pulsa «Ver soluciones»; lee la solución de cada fallo con su regla en 1 línea.'
    : 'Primero la eval: la solución de cada fallo y su regla en 1 línea.'),
};
// v6.10m (auditoría c16 · cambios-c16 #9): en el CARRIL SÁBADO la vía (b) nombra la fila del viernes host y, en la MISMA cláusula, su --pull (la fecha alarga el
//   corte del Calendar hasta el final de esa cláusula: el «.» tras «registro»); antes el corte quedaba en «… y el cierre sale con la fecha del sábado) …» y la
//   vía móvil parecía completa sin su --pull. Sin alargar lo visible (el cuerpo del carril sábado va al límite de 2400 del Calendar)
// v6.10o (auditoría c17 · dias-clave #1/#2): en F1 el Registro de un banco registra los DOS JSON, el del banco y el de la eval anclada (runner propio EVAL_<fecha>,
//   tipoRonda eval_anclada: gen_encaps_semana.js solo suma los fallos de la eval —el «≥2 = CALIENTE»— de las rondas eval_anclada REGISTRADAS). --registrar admite
//   UNA ruta: un comando por JSON (los 2 en cadena, delante del corte del Calendar). La vía (b) del móvil solo vale para el banco: el CIERRE de una eval sin
//   código (la de tras un mini-sim, MIX) no se reparte por código → «la eval, siempre por PC». Mismos minutos del paso. El carril SÁBADO (su eval no tiene
//   runner) no cambia
//   Remate v6.10o (revisión «verdad» #3/#7): conEval = 'mix' (eval tras un mini-sim o sin código: su CIERRE es MIX → la eval solo por PC) o true (eval del código
//   de la sesión anterior: su CIERRE tipo «Eval anclada» lleva ese código y gen_encaps_semana la cuenta → también vale por el móvil). Las rutas, entre comillas:
//   la carpeta de descargas lleva espacios y --registrar solo toma el argumento siguiente
// v6.10p (auditoría c18 · dias-clave #0 / vetadas-cortes #9): en F1 `evalCod` = el código de la eval (string) o null = MIX, por los códigos de su runner
//   (evalCodigoDe), no por ir tras un mini-sim · el «cómo» abre con la vía (b) del móvil (lo que el Calendar escondía tras los 2 comandos) y sigue con la vía (a)
//   y sus 2 comandos --registrar en cadena (el corte del Calendar alarga hasta el final de la cadena: se ven enteros). Las de QX, en el «qué» y, enteras, al final.
//   (diffs #15) En el CARRIL SÁBADO, «Banco» por una vía y «Eval» por CIERRE «Eval anclada», uno por código fallado: es un RE-TEST de un simulacro ya registrado
//   (su runner exporta el mismo id y --registrar no lo duplica) o de un simulacro de plataforma (sin JSON)
// v6.11 (lun 23-nov, chat ENCAPS · pendiente 23.2): el botón es «Descargar .json» (el nombre real del runner, public/encaps/bp/*.html): baja <ID>.json y --registrar
//   lee ESE fichero; «Generar JSON de la ronda» solo lo enseña en pantalla (antes los textos decían «Generar JSON» → --registrar "<ruta del JSON>")
const CMD_REG2 = 'node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON del banco>" --append → node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON de la eval>" --append';
const EVAL_SAB_CIERRE = 'un CIERRE tipo «Eval anclada» por código fallado (n = sus preguntas de las 5; el código, a mano: el formulario propone MIX), y el mismo --pull lo trae al registro; su JSON no: el runner del simulacro ya está registrado con ese id (--registrar no lo duplica) y el de plataforma no lo tiene';
//   El cuerpo del sábado en el Calendar va al límite (2400): lo que va DETRÁS de la vía (b) del banco («--registrar guarda …», «el del cierre semanal») sale de su
//   cláusula visible para que la eval quepa sin que el corte esconda esa vía
// v7.02g (2.ª revisión): un banco o una eval CON RUNNER que no se hizo antes del 14-dic se registran SOLO por PC (--registrar): el CIERRE de la app no trae
//   preguntas[] y no separa el REPASO de cifras (gen_encaps_semana --pull y --cerrar lo rechazan). Sin runner, el CIERRE sigue (eval del carril sábado, plan B)
const conRepasoR = (r) => { if (!r || !r.f) return false; const f = /\.json$/.test(r.f) ? r.f : `${r.f}.json`, h = CAT.ESTADO.finReal(f); return !CAT.ESTADO.anulado(f) && !(h && h.real < CAT.ESTADO.HH_DESDE); };
const SOLO_PC = 'el CIERRE de la app no separa el REPASO de cifras';
// v7.02h-A1 (lote A · chat de plan 13-dic): con runner, la instrucción que Joseph puede seguir, no el comando a secas (el texto acordado; el mismo que el m_log
//   de la app, encapsPlan.ts › REGISTRO_CHAT_1/2, y que la nota del runner, gen_encaps_minisim.js › html). El comando queda detrás, para el chat ENCAPS
const AVISO_REG = '(queda en Descargas) → avisa en el chat ENCAPS; el --registrar lo corro yo';
// revisión del lote A (gen-guia-3): la instrucción va PRIMERO («Solo por PC: «Descargar .json» … → avisa en el chat ENCAPS» cabe en los 110 del corte del Calendar);
//   el porqué (SOLO_PC) y el comando, detrás, en el paréntesis
const REG_1 = `«Descargar .json» del runner ${AVISO_REG} (${SOLO_PC}; node DATA/_scripts/gen_encaps_minisim.js --registrar "<ruta del JSON>" --append guarda las preguntas en TRACKING_ERRORES)`;
const REG_2 = `«Descargar .json» en cada runner ${AVISO_REG} (${SOLO_PC}; ${CMD_REG2} guardan las preguntas en TRACKING_ERRORES)`;
const EVAL_SOLO_RUNNER = 'Su runner sale tras registrar la sesión anterior (el chat ENCAPS la genera de tus fallos y se despliega): ábrelo aquí cuando esté. Sin él, la eval no se hace (nada de eval sin runner) y estos 8′ quedan libres. De memoria y sin material: 72 s/Q (6′) + 2′ para leer la solución de cada fallo.';
const EVAL_SOLO_RUNNER_PB = ' Eval sin runner: no se hace (su runner sale tras registrar la sesión anterior).';
const QXN = APP_TODAS ? 'DR LOPEZ' : 'QX'; // revisión del lote A (texts-9): con la App vetada para todas, el relleno del secundario es DR LOPEZ, no QX
// sin runner todavía y desde el 14-dic: las dos vías siguen, pero la (b) solo vale si al final no hay runner (plan B)
const REGISTRO_RUNNER = (r, tipo, sab = null, evalCod, rEv = null, fecha = null) => {
  // 3.ª revisión: entre semana, la vía (a) PRIMERO (el corte del Calendar enseña así los dos comandos; con la (b) delante, la escondía)
  if (!r && fecha && fecha >= CAT.ESTADO.HH_DESDE && !sab && evalCod !== undefined) return `(a) PC, la única con runner: «Descargar .json» en cada runner ${AVISO_REG} · (b) solo sin runner (plan B), móvil: ${evalCod ? `CIERRE tipo ${tipo} + CIERRE «Eval anclada» con el código ${evalCod}` : `solo el banco (CIERRE tipo ${tipo}); la eval MIX, solo por PC`}. Nunca las dos vías para la misma ronda. Con (b), ${evalCod ? 'cada CIERRE' : 'el CIERRE'} (ENCAPS → Plan → HOY → CIERRE DE SESIÓN) lleva n · seguras · dudosas · fallos por subtipo · t medio y el --pull del cierre semanal lo trae al registro${evalCod ? '' : '; la eval MIX no va por CIERRE: no se reparte por código'}.`;
  const t = REGISTRO_RUNNER0(r, tipo, sab, evalCod, rEv); return !r && fecha && fecha >= CAT.ESTADO.HH_DESDE
  ? t.replace(/«Descargar \.json» del runner → node DATA\/_scripts\/gen_encaps_minisim\.js --registrar "<ruta del JSON>" --append/g, `«Descargar .json» del runner ${AVISO_REG}`).replace(`«Descargar .json» en los 2 runners → ${CMD_REG2}`, `«Descargar .json» en cada runner ${AVISO_REG}`) // revisión del lote A (gen-guia-5)
    .replace('— preferida; o (b) en el móvil,', '— la única con runner; o (b), solo sin runner (plan B), en el móvil,').replace('(b) móvil: ', '(b) solo sin runner (plan B), móvil: ').replace('(a) PC, preferida:', '(a) PC, la única con runner:')
  : t; };
const REGISTRO_RUNNER0 = (r, tipo, sab = null, evalCod, rEv = null) => sab && conRepasoR(r)
  ? `Banco, solo por PC: ${REG_1}. Eval: ${EVAL_SAB_CIERRE.replace('y el mismo --pull lo trae', 'y en el PC node DATA/_scripts/gen_encaps_semana.js --pull lo trae')}. ${sab.filaCierre}; el cierre guarda n · seguras · dudosas · fallos por subtipo · t medio.`
  : !sab && evalCod !== undefined && conRepasoR(r)
    ? (rEv && CAT.ESTADO.anulado(rEv.f) // eval ANULADA: solo el banco (el post-pass de las anuladas no deja nada que la pida)
      ? `Solo por PC: ${REG_1}.`
      : conRepasoR(rEv) || !evalCod
      ? `Solo por PC: ${REG_2}.${rEv ? '' : ' El runner de la eval sale tras registrar la sesión anterior; sin él, la eval no se hace.'}`
      : `Banco, solo por PC: ${REG_1}. La eval de ${evalCod}: su runner sale tras registrar la sesión anterior y va igual, por PC; sin él, la eval no se hace.`)
    : !sab && evalCod === undefined && conRepasoR(r)
      ? `Solo por PC: botón ${REG_1}.`
  : sab
  ? `Banco, una vía (nunca las dos): (a) en el PC, «Descargar .json» del runner → node DATA/_scripts/gen_encaps_minisim.js --registrar "<ruta del JSON>" --append — preferida; o (b) en el móvil, CIERRE DE SESIÓN ${tipo} desde la fila D${sab.host.dia} del ${corta(sab.host.fecha)} + en el PC node DATA/_scripts/gen_encaps_semana.js --pull, que la trae al registro. --registrar guarda las preguntas en TRACKING_ERRORES; el --pull es el del cierre semanal. Eval: ${EVAL_SAB_CIERRE}. ${sab.filaCierre}; el cierre guarda n · seguras · dudosas · fallos por subtipo · t medio.`
  : evalCod !== undefined
    ? `${evalCod ? `(b) móvil: CIERRE tipo ${tipo} + CIERRE «Eval anclada» con el código ${evalCod}` : `(b) móvil: solo el banco (CIERRE tipo ${tipo}); la eval MIX, solo por PC`} · (a) PC, preferida: «Descargar .json» en los 2 runners → ${CMD_REG2} (guardan las preguntas en TRACKING_ERRORES). Nunca las dos vías para la misma ronda. Con (b), ${evalCod ? 'cada CIERRE' : 'el CIERRE'} (ENCAPS → Plan → HOY → CIERRE DE SESIÓN) lleva n · seguras · dudosas · fallos por subtipo · t medio y el --pull del cierre semanal lo trae al registro${evalCod ? '' : '; la eval MIX no va por CIERRE: no se reparte por código'}.`
    : `Una sola vía (nunca las dos): (a) en el PC, botón «Descargar .json» del runner → node DATA/_scripts/gen_encaps_minisim.js --registrar "<ruta del JSON>" --append (guarda las preguntas en TRACKING_ERRORES) — preferida; o (b) en el móvil, ENCAPS → Plan → HOY → CIERRE DE SESIÓN tipo ${tipo} con n · seguras · dudosas · fallos por subtipo · t medio (el --pull del cierre semanal la trae al registro).`;
/** v6.10p (auditoría c18 · dias-clave #0): código de la eval anclada de una sesión de banco de F1 (string) o null = MIX. Con runner, el suyo (su JSON lleva
 *  `codigo`: un código o «MIX»); sin runner, la regla de gen_encaps_minisim.js --eval (la sesión anterior es un mini-sim o no tiene código → MIX). Antes se
 *  decidía por la posición (tras un mini-sim = MIX) y el mar 24-nov (EXCEPCIÓN: la eval es de I-3) salía como MIX. */
const evalCodigoDe = (rEval, prev) => (rEval ? (rEval.j.codigo && rEval.j.codigo !== 'MIX' ? rEval.j.codigo : null) : (!prev || prev.tipo === 'mini_sim' || !prev.codigo ? null : prev.codigo));
const evalDesc = (r, fila, prev) => {
  if (!r) return null;
  const modo = String(r.meta.modo || r.j.tema || '');
  // v6.10h (revisión del 18-nov · regla de Joseph: toda pregunta de evaluación es REAL): el runner elige ítems de EXAMEN OFICIAL (R-…) por los fallos previos
  //   del registro (antes «5Q de FALLOS PREVIOS del registro», que podía leerse como preguntas propias)
  // v6.10j (auditoría c14): si el registro no trae 5 fallos previos, el runner completa con ítems reales LIBRES del pool (fallback, «último recurso») → se dice
  //   cuántos (simulación del 18-nov de la eval del día siguiente al mini-sim del 27-nov de plan: 1 de fallos previos + 4 del pool, con el registro de hoy)
  // v7.02e: la sesión anterior fue la CORRECCIÓN de los pre-tests (CORR16): el runner de la eval sale de sus fallos registrados (gen_encaps_minisim.js --eval, tras el
  //   registro de esa sesión); lo que trae se cuenta por ids de los pre-tests corregidos (nada se supone)
  if (prev && prev.tipo === 'correccion') {
    const idsPre = new Set((prev.corr || []).map((x) => runner(x.f)).filter((x) => x && x.j.tipoRonda === 'pretest').flatMap((x) => (x.j.items || []).map((it) => it.id)));
    const nPre = (r.j.items || []).filter((x) => idsPre.has(x.id)).length;
    const cuando = addD(fila.fecha, -1) === prev.fecha && ayerReal(prev.fecha, fila.fecha) ? 'ayer' : `el ${corta(prev.fecha)}`;
    const hoyCods = `examen oficial con clave · hoy: ${Object.entries(r.porCod).map(([c, n]) => `${n} × ${c}`).join(' + ')}`;
    return nPre === r.n ? `${r.n}Q REALES de tus fallos de los pre-tests de arranque (corregidos ${cuando}) en RE-TEST: las mismas, sin la clave (${hoyCods})`
      : nPre ? `${r.n}Q REALES: ${nPre} de tus fallos de los pre-tests de arranque (corregidos ${cuando}) en RE-TEST + ${r.n - nPre} de otras rondas (${hoyCods})`
      : `${r.n}Q REALES (${hoyCods}); ninguna de los pre-tests de arranque corregidos ${cuando}`;
  }
  if (/fallos previos/i.test(modo)) {
    const nFb = (r.j.items || []).filter((x) => x.fallback != null).length, nFp = r.n - nFb;
    return `${nFb ? `${r.n}Q REALES: ${nFp} de tus fallos previos del registro + ${nFb} sin usar del pool (el registro no traía más)` : `${r.n}Q REALES de tus fallos previos del registro`} (examen oficial con clave · hoy: ${Object.entries(r.porCod).map(([c, n]) => `${n} × ${c}`).join(' + ')})`;
  }
  // v6.03: el código y la sesión anterior salen del propio runner (_meta.sesion_anterior); «AYER» solo si fue el día anterior
  const sa = r.meta.sesion_anterior || {}; const cod = r.j.codigo && r.j.codigo !== 'MIX' ? r.j.codigo : (prev ? prev.codigo : '');
  const ayer = (() => { const d = new Date(fila.fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
  // v6.10e (revisión del 18-nov · dias-1920-1): la sesión anterior fue el PRE-TEST DE ARRANQUE (sustituyó al banco): sin «código de AYER» ni banqueo inventado
  if (sa.tipo === 'pretest_arranque') {
    const nPre = (r.j.items || []).filter((x) => x.fallback === 'pre-test de ayer').length;
    if (nPre) return `${r.n}Q de ${cod} del PRE-TEST de ${sa.fecha === ayer ? 'ayer' : corta(sa.fecha)} en RE-TEST: las mismas preguntas reales, en otro orden (no quedan reales de ${cod} sin usar)`;
    const parte = (() => { try { return JSON.parse(fs.readFileSync(path.join(BP, `${sa.archivo}.json`), 'utf8'))._meta.parte; } catch (e) { return null; } })();
    // v6.10i (auditoría del volcado c12, hallazgos 0/18): «(ninguna de I-3 salió en el pre-test)» era falso (el pre-test 1/2 y la eval del D1 traían 5 × I-3):
    //   lo cierto sale de los ids de BANCO_PROPIO (rondasPreviasDe) · y la EXCEPCIÓN se explica en una frase corta al principio del paso (el Calendar corta el
    //   «qué» a 150 y el Ojo a 240: antes quedaba «EXCEPCIÓN …» sin explicar)
    const exc = excepcionLunes(fila, r);
    const pv = rondasPreviasDe(r, fila, cod, exc ? exc.ms.fecha : null);
    return `${r.n}Q reales de ${cod}${exc ? `, ${excepcionCorta(fila, exc, cod)}` : ''}${pv.txt ? ` · ${pv.txt}` : ''} · ${cod} = el código del banco que el pre-test ${parte ? `${parte}/2` : 'de arranque'} del ${corta(sa.fecha)} sustituyó`;
  }
  if (sa.fecha && (sa.fecha !== ayer || !ayerReal(sa.fecha, fila.fecha))) {
    // v6.07 (fix lote 1b): «tras el mini-sim» solo si hubo una fila mini-sim entre la sesión anterior y hoy; si lo que hubo es un SKIP, se nombra
    const ms = FILAS.find((x) => x.tipo === 'mini_sim' && x.fecha > sa.fecha && x.fecha < fila.fecha && msHecho(x.fecha)); // v7.02e: un mini-sim no hecho no tiene fallos
    const sk = saltadosEntre(sa.fecha, fila.fecha);
    { const exc = excepcionLunes(fila, r); if (exc) return `5Q de ${cod}, ${excepcionCorta(fila, exc, cod)} · ${cod} = código de la sesión anterior (${corta(sa.fecha)}) (${formatoEval(r)})`; } // v6.09 (fix revisión, datos 6) · v6.10i: la excepción, explicada al principio
    return `5Q de ${cod} = código de la sesión anterior (${corta(sa.fecha)}${ms ? `; tras el mini-sim del ${corta(ms.fecha)}: si ya registraste sus fallos, primero re-test de esas mismas preguntas reales, sin la clave` : sk.length ? `; ${sk.map((x) => 'el ' + corta(x)).join(' y ')} ${sk.length > 1 ? 'fueron' : 'fue'} SKIP` : ''}) (${formatoEval(r)})`;
  }
  // v6.10j (auditoría c14, dias-clave #0): el runner de AYER cuyo código ya no tiene reales sin usar trae sus 5Q en RE-TEST (gen_encaps_minisim.js, fallback
  //   paso 1: las mismas preguntas reales de su banco) → la eval lo dice, como la del vie 20 (antes «(3 cifras + 2 viñetas)», que sugería preguntas nuevas)
  const nRe = (r.j.items || []).filter((x) => x.retest).length;
  if (nRe && nRe === r.n) return retestAyerTxt(r.n, cod, retestDelBanco(r, sa.fecha));
  // v7.02f (revisión 4): las del fallback de OTRO código (su pool no llega) se dicen: no cuentan para el CALIENTE de ${cod}
  //   (revisión 6: por el pool del runner, POOL_CODE_RUNNER; el registro las cuenta con el código de ayer: no se promete otra cosa)
  const pcR = (c) => POOL_CODE_RUNNER[c] || c, mismo = (a, b) => pcR(a) === pcR(b) || String(a).split('+').includes(b) || String(b).split('+').includes(a);
  const otras = (r.j.items || []).filter((x) => x.codigo && !mismo(x.codigo, cod));
  return `${r.n}Q ${otras.length ? `(${r.n - otras.length} del código de AYER ${cod} + ${otras.length} de ${[...new Set(otras.map((x) => x.codigo))].join(' · ')}, porque su pool no llega)` : `del código de AYER ${cod}`} (${formatoEval(r)}${nRe ? `; ${nRe} en RE-TEST: las mismas preguntas reales ya vistas` : ''})`;
};
/** v7.02f (revisión 4): la eval que re-testea ítems de un banco que aún retiene (pendiente o «hasta_hecho» sin hacer) solo se abre con ese banco hecho: si no,
 *  su solución destapa preguntas que el banco todavía tiene que medir a ciegas. Va al principio del «cómo» (el Calendar lo corta a los 100). */
function evalTrasBanco(rEval) {
  if (!rEval || !rEval.j) return '';
  const sa = (rEval.j._meta && rEval.j._meta.sesion_anterior) || {}, b = sa.fecha ? `banco_${sa.fecha}.json` : null;
  if (!b || !CAT.ESTADO.retiene(b)) return '';
  let ids = new Set(); try { ids = new Set((JSON.parse(fs.readFileSync(path.join(BP, b), 'utf8')).items || []).map((x) => x.id)); } catch (e) { return ''; }
  const n = (rEval.j.items || []).filter((x) => x.retest && ids.has(x.id)).length;
  return n ? `Solo con el banco del ${corta(sa.fecha)} hecho (${n} de estas son re-test de ese banco): si no lo hiciste, no la abras, ni su solución, y avisa al chat ENCAPS. ` : '';
}
/** v6.10j (auditoría c14): composición REAL de una eval con runner (antes «3 cifras + 2 viñetas» = la receta, aunque el runner trajera 3 directas). */
function formatoEval(r) {
  const its = r.j.items || [];
  const c = its.filter((x) => /cifra/i.test(x.formato || '')).length, v = its.filter((x) => /vi[ñn]eta/i.test(x.formato || '') && !/cifra/i.test(x.formato || '')).length, d = its.length - c - v;
  return [c ? `${c} cifra${c > 1 ? 's' : ''}` : '', v ? `${v} viñeta${v > 1 ? 's' : ''}` : '', d ? `${d} directa${d > 1 ? 's' : ''}` : ''].filter(Boolean).join(' + ');
}
/** v6.10j: ¿las preguntas de la eval `r` son todas del banco de la sesión anterior (`fecha`, de plan)? Por ids de BANCO_PROPIO. */
function retestDelBanco(r, fecha) {
  try { const ids = new Set((JSON.parse(fs.readFileSync(path.join(BP, `banco_${fecha}.json`), 'utf8')).items || []).map((x) => x.id)); return (r.j.items || []).every((x) => ids.has(x.id)); } catch (e) { return false; }
}
/** v6.10j (auditoría c14, dias-clave #0): eval anclada del código de AYER en RE-TEST (el pool real del código está agotado). `delBanco` = sus 5Q salieron
 *  todas en el banco de ayer (comprobado por ids; sin runner, por la simulación de CAT.PREVISTO_SEMANA2). */
//   Corto a propósito: con «— runner POR GENERAR» / «— eval_<fecha>» cabe en los 150 del «qué» del Calendar (el orden distinto lo hace el runner).
const retestAyerTxt = (n, cod, delBanco) => `${n}Q de ${cod} de AYER en RE-TEST: las mismas preguntas reales ${delBanco ? 'del banco de ayer' : 'que ya hiciste'} (no quedan de ${cod} sin usar)`;
/** v6.07 (fix lote 1b): días L-V SKIP / protegidos estrictamente entre dos fechas (vie 25-dic entre el jue 24 y el lun 28-dic). */
// v6.10d (fix revisión 18-nov): entre los días REALES de las dos sesiones (alias de corrida_s1) y sin las claves del alias (días de plan): antes el sáb 2-ene decía
//   «(jue 31-dic; el vie 1-ene fue SKIP)» → visible «(vie 1-ene; el vie 1-ene fue SKIP)», y el mar 29-dic «(lun 28-dic; el vie 25-dic fue SKIP)»
const saltadosEntre = (a0, b0) => { const a = realDe(a0), b = realDe(b0); const out = []; for (let d = new Date(a + 'T12:00:00Z'); ; ) { d.setUTCDate(d.getUTCDate() + 1); const iso = d.toISOString().slice(0, 10); if (iso >= b) break; if (d.getUTCDay() >= 1 && d.getUTCDay() <= 5 && NO_PLAN.has(iso) && !_AL6[iso]) out.push(iso); } return out; };
/** v6.07 (fix lote 1b): EVAL ANCLADA de un banco SIN runner = la regla de gen_encaps_minisim.js (modoEval): la sesión anterior es un mini-sim o
 *  no tiene código → 5Q de fallos previos con otro enfoque · si no → 5Q de su código, «de AYER» solo si fue el día anterior. Antes: «lunes» =
 *  fallos del mini-sim del viernes, y el lun 28-dic (sesión anterior jue 24-dic, banco III-8; vie 25-dic SKIP, sin mini-sim) lo decía mal. */
function evalSinRunner(fila, prev) {
  // v7.02e (D5 del chat de plan): tras la CORRECCIÓN de los pre-tests (CORR16) la eval re-testea sus fallos; su runner sale de ellos (gen_encaps_minisim.js --eval, solo
  //   después del registro de esa sesión y con los pre-tests en «hechos»), nunca del código de la fila de esa sesión
  if (prev && prev.tipo === 'correccion') return `5Q REALES de tus fallos de los pre-tests de arranque (corregidos ${addD(fila.fecha, -1) === prev.fecha && ayerReal(prev.fecha, fila.fecha) ? 'ayer' : `el ${corta(prev.fecha)}`}) en RE-TEST: las mismas, sin la clave`;
  if (!prev || prev.tipo === 'mini_sim' || !prev.codigo) {
    const de = !prev || prev.tipo !== 'mini_sim' || !msHecho(prev.fecha) ? 'del registro' : (() => { const d = new Date(fila.fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 3); return d.getUTCDay() === 5 && d.toISOString().slice(0, 10) === prev.fecha && !conAlias(fila.fecha) ? 'del mini-sim del viernes' : `del mini-sim del ${corta(prev.fecha)}`; })(); // v6.10d: con alias, la fecha de plan (la app la pinta con su día real)
    // v6.10h (regla de Joseph del 18-nov): el runner de esa eval (gen_encaps_minisim.js --eval, modo fallos previos) solo trae ítems de EXAMEN OFICIAL (R-…) de
    //   los códigos fallados; nada «rehecho con otro enfoque» (antes «5Q REHECHAS con otro enfoque de los fallos …»)
    return /^del mini-sim/.test(de) ? `5Q REALES de los códigos que fallaste en el mini-sim${de.replace(/^del mini-sim/, '')} (examen oficial con clave)` : `5Q REALES de tus fallos previos ${de} (examen oficial con clave)`;
  }
  const ayer = (() => { const d = new Date(fila.fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
  // v6.10j (auditoría c14, dias-clave #0): sin runner, la simulación (CAT.PREVISTO_SEMANA2, eval_retest) dice si el código de ayer ya no tiene reales sin usar
  const pv = PREVISTO(fila.fecha);
  if (prev.fecha === ayer && ayerReal(prev.fecha, fila.fecha) && pv && pv.eval_retest) return retestAyerTxt(5, prev.codigo, pv.eval_retest === 'banco');
  if (prev.fecha === ayer && ayerReal(prev.fecha, fila.fecha)) return `5Q del código de AYER ${prev.codigo} (3 cifras + 2 viñetas)`;
  const sk = saltadosEntre(prev.fecha, fila.fecha);
  return `5Q de ${prev.codigo} = código de la sesión anterior (${corta(prev.fecha)}${sk.length ? `; ${sk.map((x) => 'el ' + corta(x)).join(' y ')} ${sk.length > 1 ? 'fueron' : 'fue'} SKIP` : ''}) (3 cifras + 2 viñetas)`;
}

/** v6.10h (revisión del 18-nov · regla de Joseph: toda pregunta de evaluación es REAL): plan B de la eval anclada SIN runner = re-test de las MISMAS preguntas
 *  reales que fallaste (sin la clave a la vista) o recall en blanco de la regla de cada fallo, contrastado con la norma. Antes pedía a un proyecto de Claude
 *  «5 preguntas nuevas … con otro escenario» (preguntas generadas). */
function evalSinRunnerPB(fila, prev, sab, lunes) {
  const reTest = 'sin la clave a la vista; si tienes menos de 5, recall en blanco de la regla de cada fallo, contrastado con la norma';
  if (sab) return ` Eval sin runner: re-test de 5 preguntas reales que ya fallaste (las del registro), ${reTest}.`;
  if (prev && prev.tipo === 'correccion') return ` Eval sin runner: re-test de 5 de las preguntas reales que fallaste en los pre-tests de arranque (corregidos el ${corta(prev.fecha)}; las guardan sus runners), ${reTest}.`; // v7.02e
  if (prev && prev.tipo === 'mini_sim' && !msHecho(prev.fecha)) return ` Eval sin runner: re-test de 5 preguntas reales que ya fallaste (las del registro), ${reTest}.`; // v7.02e: el mini-sim no se hizo (sin fallos suyos)
  if (lunes && prev && prev.tipo === 'mini_sim' && msHecho(prev.fecha)) return ` Eval ${conAlias(fila.fecha) ? 'de hoy' : 'del lunes'} sin runner: re-test de 5 de las preguntas reales que fallaste en el mini-sim del ${conAlias(fila.fecha) ? corta(prev.fecha) : 'viernes'} (las guarda su runner), ${reTest}.`;
  return ` Eval sin runner: re-test de las preguntas reales de ${prev && prev.codigo ? prev.codigo : 'la sesión anterior'} que fallaste el ${prev ? corta(prev.fecha) : 'último día'} (las guarda su runner), ${reTest}.`;
}

/** v6.10l (auditoría c15 · dias-clave #12): la eval SIN runner de evalSinRunnerPB en corto (va en el «cómo» del arranque, delante del corte del Calendar). La
 *  fecha es de PLAN (la app la pinta con su día real). */
function evalPBCorto(fila, prev, lunes) {
  if (prev && prev.tipo === 'correccion') return `re-test de 5 de tus fallos de los pre-tests del ${corta(prev.fecha)}`; // v7.02e
  if (lunes && prev && prev.tipo === 'mini_sim' && msHecho(prev.fecha)) return `re-test de 5 de tus fallos del mini-sim del ${corta(prev.fecha)}`;
  return prev && prev.codigo ? `re-test de tus fallos de ${prev.codigo} del ${corta(prev.fecha)}` : 're-test de 5 fallos del registro';
}

// v6.10i (auditoría del volcado c12, hallazgo 1): el título del mini-sim de F1 dice su ORDEN en F1 («MINI-SIM 1/5» = el 1.º, lun 23-nov real · «5/5» = el
//   CHECKPOINT); antes «MINI-SIM #3» = el dia del mantenimiento, que hacía buscar un #1 y un #2 que no existen. sim_n (= dia: la clave de study_sim_scores),
//   los runners minisim_<fecha> y los ids no cambian
const MS_F1 = FILAS.filter((r) => r.tipo === 'mini_sim').map((r) => r.dia).sort((a, b) => a - b);
// ── construcción por sesión ───────────────────────────────────────────────────────────────────────────────────
const SES = {}; const GUIA = {}; const TABLA = [];
/** v7.02e (sáb 12-dic-2026, D4 del chat de plan): la sesión de las 16:15 que CORRIGE los runners ciegos de esa mañana (CORR16: los 2 pre-tests de arranque + la eval
 *  de la mañana) y hace ANTES la eval que queda, CIEGA (sus preguntas salen de un pre-test de la mañana: va antes de corregir nada). Orden y minutos de la D4: eval
 *  ciega 6′ (72 s/Q, sin solución) · eval de la mañana 2′ · pre-test 1/2 17′ · eval de las 16:15 + pre-test 2/2 (2 + 17) · los 4 JSON al chat ENCAPS 10′ · APEX
 *  6′ = 60 (16:15-16:21 · 16:21-16:59 · 16:59-17:09 · 17:09-17:15); la eval de la mañana va en su paso para que su enlace (el MISMO de esta mañana) esté a mano.
 *  El validador la trata como un día de test ciego (la eval sin solución y la corrección «… y de la eval»). Fila, dia y código = los del SQL (la app la casa con
 *  sesionEncapsCuadra); tipo 'correccion' (ses.eval = la eval de las 16:15 · ses.corrige = el resto). */
function guiaCorreccion(fila, cx, sec) {
  const R = cx.map((x) => { const r = runner(x.f); if (!r) aborta(`_runners_estado.json › programados: «${x.f}» no está en BANCO_PROPIO`); return { ...x, r }; });
  const pre = R.filter((x) => x.manana && x.r.j.tipoRonda === 'pretest').sort((a, b) => (a.r.meta.parte || 0) - (b.r.meta.parte || 0));
  const evM = R.filter((x) => x.manana && x.r.j.tipoRonda === 'eval_anclada'), ev = R.filter((x) => !x.manana && x.r.j.tipoRonda === 'eval_anclada');
  if (R.length !== 4 || pre.length !== 2 || evM.length !== 1 || ev.length !== 1) aborta(`D${fila.dia} ${fila.fecha}: la corrección de las 16:15 espera 2 pre-tests + 1 eval de la mañana («… (corrección 16:15)») + 1 eval a las 16:15 en _runners_estado.json › programados (hay ${R.map((x) => x.f).join(', ')})`);
  const e = ev[0], m = evM[0], [p1, p2] = pre, orden = [m, p1, p2, e]; // orden en que se hicieron (mañana: eval → pre-test 1/2 → pre-test 2/2; 16:15: la eval)
  // de qué pre-test de la mañana salen las preguntas de la eval de las 16:15 (por ids de BANCO_PROPIO; nada se supone)
  const enE = (p) => { const ids = new Set((p.r.j.items || []).map((it) => it.id)); return (e.r.j.items || []).filter((it) => ids.has(it.id)).length; };
  const src = enE(p1) >= enE(p2) ? p1 : p2, nSrc = enE(src);
  const parte = (p) => `${p.r.meta.parte || '?'}/${p.r.meta.de || 2}`;
  const cods = [...new Set(pre.flatMap((p) => p.r.meta.codigos || Object.keys(p.r.porCod)))];
  const prox = cods.map((c) => proxTxt(c, fila)); // v7.02e (revisión 3): con el carril sábado
  const obsCods = cods.map((c) => obsidianDe(c.split('+')[0], null)).filter(Boolean);
  const ref = (x) => ({ f: x.r.f, url: x.r.url, local: x.r.local, n: x.r.n, codigo: x.r.j.codigo || null });
  const CLASIF = 'clasifica (knowledge: CONCEPTO · OLVIDO · CRONOLOGIA / transfer: CCSN · CONTEXTO / proceso: CAMBIO · TIEMPO · LECTURA) y escribe la regla en 1 línea';
  const REABRE = 'reábrelo por el MISMO enlace y en el MISMO navegador que esta mañana y pulsa «Ver soluciones»';
  const codE = e.r.j.codigo && e.r.j.codigo !== 'MIX' ? e.r.j.codigo : 'MIX';
  const minEv = Math.round(e.r.n * 1.2), minM = Math.round(m.r.n * 0.4), minP1 = Math.round(p1.r.n * 0.85), minC2 = Math.round(e.r.n * 0.4) + Math.round(p2.r.n * 0.85), minReg = 10;
  const minApex = 60 - minEv - minM - minP1 - minC2 - minReg;
  if (minApex < 4) aborta(`D${fila.dia} ${fila.fecha}: la corrección de las 16:15 no cabe en 60′ (eval ${minEv}′ + correcciones ${minM}′ + ${minP1}′ + ${minC2}′ + JSON ${minReg}′ deja ${minApex}′ de APEX)`);
  const codigo = fila.codigo, secCods = sec.map((s) => s.codigo);
  const sig = FILAS.find((x) => x.dia > fila.dia) || null;
  const g = {
    franja: FRANJA, plan: 'encaps',
    titulo: `D${fila.dia} · 🔁 CORRECCIÓN de los pre-tests ${parte(p1)} y ${parte(p2)} y de la eval de esta mañana + eval ${e.r.n}Q ciega de ${codE}`,
    totalMin: 60,
    pasos: [
      { min: minEv, que: `EVAL ANCLADA · ${e.r.n}Q de ${codE}${nSrc === e.r.n ? ` del pre-test ${parte(src)} de esta mañana en RE-TEST, CIEGA (las mismas, en otro orden)` : ', CIEGA'} — ${e.r.f}`,
        como: `PRIMERO, antes de corregir nada${nSrc ? `: ${nSrc === e.r.n ? 'sus' : `${nSrc} de sus`} ${e.r.n} preguntas salen del pre-test ${parte(src)}` : ''}. Ábrela en el MISMO navegador de esta mañana (ahí viven tus respuestas de ${orden.slice(0, 3).map((x) => x.r.f).join(' · ')}: se reabren después), móvil en silencio y NADA de material. Sin «Ver soluciones»: la eval se corrige después del pre-test ${parte(p1)}. De memoria: 72 s/Q (${minEv}′), confianza 1-3 OBLIGATORIA en cada una (3 = segura · 2 = dudosa · 1 = adivinada; el % CIEGO = correctas Y seguras ÷ total); al responder la ${e.r.n}.ª pulsa «Terminar» (guarda tus respuestas sin enseñar nada). Si esta mañana viste la corrección del pre-test ${parte(src)}, díselo al chat ENCAPS: esta eval ya no es ciega. Si fallas ≥2, ${codE} queda CALIENTE.`,
        enlace: enlaceRunner(e.r, `Eval ${e.r.n}Q`) },
      { min: minM, que: `Corrección de la eval de esta mañana (${m.r.f}): cada fallo y cada «dudosa»`,
        como: `${m.r.n}Q × 0,4′ ≈ ${minM}′. Reábrela por el MISMO enlace y en el MISMO navegador que esta mañana y pulsa «Ver soluciones»; la regla de cada fallo en 1 línea.`,
        enlace: enlaceRunner(m.r, 'Eval de la mañana') },
      { min: minP1, que: `Corrección del pre-test ${parte(p1)}: cada fallo y cada «dudosa»`,
        como: `${p1.r.n}Q × 0,85′ ≈ ${minP1}′ (${p1.r.f}): ${REABRE}; lee la clave y la fuente (si una clave no te cuadra, pregúntame en el chat ENCAPS), ${CLASIF}. Hoy NO abres material del Drive.`,
        enlace: enlaceRunner(p1.r, `Pre-test ${parte(p1)}`) },
      { min: minC2, que: `Corrección del pre-test ${parte(p2)} y de la eval de las 16:15 (${e.r.f}): cada fallo y cada «dudosa»`,
        como: `${e.r.n}Q × 0,4′ ≈ ${Math.round(e.r.n * 0.4)}′ + ${p2.r.n}Q × 0,85′ ≈ ${Math.round(p2.r.n * 0.85)}′. Primero ${e.r.f}: reábrela y pulsa «Ver soluciones»${src === p1 && nSrc ? ` (${nSrc === e.r.n ? 'sus preguntas son' : `${nSrc} de sus preguntas son`} del pre-test ${parte(p1)}, que ya corregiste: mira si repetiste el fallo)` : ''}. Después el pre-test ${parte(p2)} (${p2.r.f}): ${REABRE}; clave y fuente, ${CLASIF}. Cada código se trabaja en su propia sesión de banco (${prox.join(' · ')}).`,
        enlace: enlaceRunner(p2.r, `Pre-test ${parte(p2)}`) },
      // revisión del lote A (texts-3): el texto acordado (A1) también el día de la corrección
      { min: minReg, que: `Los ${orden.length} JSON, solo por PC: «Descargar .json» en cada runner (queda en Descargas) → avisa en el chat ENCAPS (NO el CIERRE: los guardaría como MIX)`,
        como: `Con los ${orden.length} en Descargas y Anki ABIERTO, escribe «importa» en el chat ENCAPS: los registro y cargo el mazo ENCAPS::Cifras antes de las 18:00. En el orden en que los hiciste: ${orden.map((x) => x.r.f).join(' → ')}. El --registrar lo corro yo (node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON>" --append, uno por JSON) y los paso a «hechos» en DATA/ENCAPS/_runners_estado.json con su hora de fin: hasta entonces siguen retenidos. Pre-tests: n = 5 por crítico, tu LÍNEA BASE ciega; evals: ≥2 fallos de un código = CALIENTE.${sig && sig.tipo === 'banqueo1h' ? ` La eval del ${corta(sig.fecha)} sale de los fallos que se registren aquí.` : ''}` },
      { min: minApex, que: '1-3 APEX de los errores de CONOCIMIENTO (CONCEPTO / OLVIDO)', como: 'Cada APEX a la nota Obsidian del código fallado (las notas en recursos) y a Anki APEX::ENCAPS: la regla corregida + la cifra exacta, en una frase.', ...(obsCods[0] ? { enlace: obsCods[0] } : {}) },
    ],
    recursos: [...recursoRunner(e.r, `Eval ${e.r.f}`), ...[m, p1, p2].flatMap((x) => recursoRunner(x.r, `${x.r.j.tipoRonda === 'pretest' ? `Pre-test ${parte(x)}` : 'Eval de la mañana'} ${x.r.f}`)), ...obsCods],
    hecho: `Eval ${e.r.n}/${e.r.n} ciega antes de corregir nada · ${m.r.f}, pre-test ${parte(p1)}, ${e.r.f} y pre-test ${parte(p2)} corregidos en ese orden · ${orden.length} JSON en el chat ENCAPS · 1-3 APEX creados.`,
    planB: `Si un enlace no abre, reintenta en el MISMO navegador: tus respuestas de esta mañana se guardan en ese navegador y para ese enlace (el fichero local del PC, ${orden.map((x) => x.r.local).join(' · ')}, es el mismo runner pero no las ve). Sin ellas, no vuelvas a responder un runner (ya no sería ciego): díselo al chat ENCAPS.`,
    // ≤ 168 caracteres: así la línea «reactiva» (REACTIVAR, abajo) cabe al final dentro de los 240 del «Ojo» del Calendar
    aviso: `Hoy NO hay «banco ${codigo}${secCods.length ? ` + ${secCods.join(' + ')}` : ''}»: la hora corrige los runners ciegos de esta mañana y hace ${e.r.f}; el banco ${codigo} va a la reposición de F2 (fecha por fijar).`,
  };
  const ses = { fecha: fila.fecha, dia: fila.dia, tipo: 'correccion', codigo, subEje: (fila.extra || {}).sub_eje || null, secundarios: secCods, eval: ref(e), principal: null, pretest: null, obsidian: obsCods[0] ? obsCods[0].url : null, proyecto: proyectoDe(codigo), corrige: [m, p1, p2].map(ref) };
  TABLA.push({ fecha: fila.fecha, dia: fila.dia, tipo: 'CORRECCIÓN', principal: `corrección de los pre-tests ${parte(p1)} y ${parte(p2)} + ${m.r.f} (sustituye ${codigo})`, eval: `${e.r.n}Q ${codE} ciega${nSrc === e.r.n ? ` (RE-TEST del pre-test ${parte(src)})` : ''}`, runners: orden.map((x) => x.r.f).join(' + '), material: '—', obs: obsCods.map((o) => o.t).join(' · '), proyecto: '—' });
  return { g, ses };
}
/**
 * Guía «qué · cuánto · cómo» de una sesión (banco · pre-test · mini-sim). v6.06 (fix): función (antes el cuerpo del bucle de F1) para
 * reutilizarla en el CARRIL SÁBADO de la intensiva: `sab` = null en F1 · en el sábado { franja, etq, simN, host, hostTxt, lunesSem, evalSin,
 * filaCierre, nota } (misma receta de 60′; cambian la franja, el rótulo, la eval sin runner, el cierre, el aviso de runners y la nota de reposición).
 */
function construirGuia(fila, sab = null) {
  // v6.10 (17-nov-2026): la sesión «anterior» de la eval salta los días de FIN DE SEMANA que recuperan un día perdido (dom 29-nov = D9): el lun 30 sigue con
  //   la regla de los lunes (5Q rehechas del mini-sim del vie 27, como en la v6.09) y el propio dom 29 lleva la eval de la última sesión de BANCO (I-4 del jue 26)
  const finde = (r) => !!r && [0, 6].includes(new Date(r.fecha + 'T12:00:00Z').getUTCDay());
  const prev0 = sab ? null : finde(fila) ? [...FILAS].reverse().find((r) => r.dia < fila.dia && r.tipo === 'banqueo1h') || null
    : [...FILAS].reverse().find((r) => r.dia < fila.dia && !finde(r)) || null;
  // v7.02e: si la sesión anterior es la CORRECCIÓN de los pre-tests (CORR16), la eval de hoy sale de sus fallos: sin código (MIX) ni «banco de ayer»
  const prev = prev0 && CORR16.has(prev0.fecha) ? { ...prev0, tipo: 'correccion', codigo: null, corr: CORR16.get(prev0.fecha) } : prev0;
  const e = fila.extra || {};
  const sec = (fila.temas_secundarios || []).filter((s) => s.rol === 'cola_larga');
  const rEval = runner(`eval_${fila.fecha}`);
  const lunes = new Date(fila.fecha + 'T12:00:00Z').getUTCDay() === 1;
  let g; let ses;

  const cx = sab ? null : CORR16.get(fila.fecha) || null; // v7.02e: la CORRECCIÓN de los pre-tests sustituye al banco de la fila (que pasa a F2)
  if (cx) ({ g, ses } = guiaCorreccion(fila, cx, sec));
  else if (fila.tipo === 'mini_sim') {
    const r = runner(`minisim_${fila.fecha}`);
    const cola = e.cola_larga || sec.map((s) => s.codigo);
    const receta = e.receta || {};
    const recTxt = ['II', 'I', 'V', 'III', 'IV'].map((a) => `${receta[a]} ${a}`).join(' · ');
    const obsCola = cola.map((c) => obsidianDe(c, null)).filter(Boolean);
    const matCola = cola.flatMap((c) => materialDe(c, null).items.slice(0, 1).map((m) => ({ ...m, t: `${c} · ${m.t}` })));
    const lunesSem = e.semana || fila.fecha;
    // v6.10m: siguiente · pendMS/llMS (runners que prepara el domingo de llegada) · armadoSig/msSig/trasMsSig/pendSig (¿su override llega a alguna sesión?)
    //   salen de overrideTrasMS (la misma cuenta la usa el pre-test de arranque para decir a qué override va su ronda)
    const { siguiente, pendMS, llMS, bancosSig, armadoSig, msSig, trasMsSig, pendSig } = overrideTrasMS(fila, sab);
    // v6.09b (lote 1-bis G): en F1 la corrección = 25Q × 0,85′ ≈ 21′ → 20′ (antes 18′: 1,18); registro + cierre 4′ y APEX + 1 cifra por código caliente 4′
    const rcM = !sab && fila.fecha >= RF1.desde ? RF1.minisim : null;
    const msSoloPc = !sab && conRepasoR(r) && fila.fecha >= CAT.ESTADO.HH_DESDE; // revisión del lote A: el mini-sim con runner, solo por PC
    if (armadoSig && (!msSig || !trasMsSig)) aborta(`${fila.fecha}: semana siguiente ya armada y sin mini-sim / sesión siguientes para nombrar el override que sí se aplica`);
    g = {
      franja: sab ? sab.franja : FRANJA, plan: 'encaps',
      titulo: sab ? `${sab.etq} · 🔥 MINI-SIM 25Q (${recTxt}) · cola larga ${cola.join(' + ')} · sim_n ${sab.simN}`
        : `D${fila.dia} · 🔥 MINI-SIM ${MS_F1.includes(fila.dia) ? `${MS_F1.indexOf(fila.dia) + 1}/${MS_F1.length}` : `#${e.sim_n || fila.dia}`} · 25Q (${recTxt}) · cola larga ${cola.join(' + ')}${e.checkpoint ? ' · CHECKPOINT DE LA PRIMERA PASADA' : ''}`,
      totalMin: 60,
      pasos: [
        PASO_ARRANQUE([r], !sab && !r ? 'Sin runner: QX · Simulacros Virtuales, 25Q mixtas a 72 s/Q (nota /25).' : ''), // v6.10l: el plan B corto (= planB), delante del corte del Calendar
        // v6.10e (revisión del 18-nov · dias-1920-1): con runner, lo que TRAE (desde el 18-nov solo examen real: con el stock real no siempre llega a la receta
        //   de fallos previos y cola larga); sin runner, la receta del SQL
        { min: 30, que: `MINI-SIMULACRO 25Q mixtas (${recTxt}; ${r && r.meta.conteos ? `${r.meta.conteos.criticos} de los 8 críticos · ${r.meta.conteos.fallos_previos} de fallos previos · ${r.meta.conteos.cola_larga}Q de ${cola.join(' + ')}${(r.j.items || []).every((x) => /^R-/.test(x.id)) ? ' · todas de examen real' : ''}` : `≥${e.criticos_min || 10} de los 8 críticos · ≥${e.fallos_previos_min || 5} de fallos previos · ${e.cola_larga_q || '5-6'}Q de ${cola.join(' + ')}`})${r ? ` — ${r.f}` : ' — runner POR GENERAR'}`,
          // v6.11 (pendiente 21.2): sin runner, el mini-sim sale de QX · Theomed (plan B) → la cuarentena delante
          como: `${!r && reservaDe(fila) ? `${reservaDe(fila)} ` : ''}${e.seg_por_q || 72} s/Q = 30′ ESTRICTOS, sin pausa y sin material; la corrección aparece solo al terminar. ${CAT.TECNICA_SIM.como(25, 30, 3, e.seg_por_q || 72)} Umbral ${e.umbral_25 || 18}/25; alerta si <${e.alerta_25 || 15}/25 dos mini-sims seguidos.`,
          ...(r ? { enlace: enlaceRunner(r, 'Mini-sim') } : {}) },
        { min: rcM ? rcM.correccion : 18, que: 'Corrección: cada fallo y cada «dudosa» (orden de Ravi)', como: rcM ? `${rcM.correccion}′ para las 25Q (≈0,8′ por pregunta: los aciertos «seguros» solo se leen; el tiempo va a fallos y dudosas). ${CAT.TECNICA_SIM.CORRECCION}` : CAT.TECNICA_SIM.CORRECCION },
        // remate v6.10l (revisión adversarial · visibilidad): la nota (CIERRE DE SESIÓN, con su sim_n) y la ronda (--registrar, con las 25 preguntas) en el «qué»,
        //   delante del corte del Calendar; antes solo «nota /25» y la ronda quedaba oculta
        sab ? { min: 5, que: `Registro: nota /25 (sim_n ${sab.simN}) por CIERRE DE SESIÓN + ronda por --registrar`, como: `ENCAPS → Plan → CIERRE DE SESIÓN tipo mini_sim (el ${sab.diaTxt || 'sábado'} la vista abre la fila del ${corta(sab.host.fecha)}, D${sab.host.dia}; el cierre sale con la fecha del ${sab.diaTxt || 'sábado'} y la nota va a study_sim_scores con sim_n = ${sab.simN}: no pisa el ${sab.hostTxt} del viernes; guarda también n · seguras · dudosas · fallos por subtipo · t medio). Ronda con sus 25 preguntas: en el PC, «Descargar .json» del runner → node DATA/_scripts/gen_encaps_minisim.js --registrar "<ruta del JSON>" --append (las guarda en TRACKING_ERRORES). Sin cierre semanal ni override: es una reposición dentro de la intensiva. ${CAT.TECNICA_SIM.COMPARA}` }
          // v6.10j (auditoría c14, dias-clave #2): el «Hecho» exige el cierre semanal y el Calendar corta el «cómo» a 110 → su comando va PRIMERO (con «Al final»:
          //   se corre tras registrar la nota y la ronda); la regla de los runners de la semana siguiente va en el «Ojo», con las mismas palabras que los
          //   bancos (reglaRunnersLlegada). Antes el «cómo» abría con «Runners del jue 26-nov al vie 27-nov: los genera la revisión del dom 22-nov…» (un parche de
          //   corrida_s1.reemplazos) y el comando del cierre quedaba oculto en el Calendar.
          //   Remate v6.10j (revisión adversarial, visibilidad #1): con el cierre primero, el corte escondía la vía de la nota /25 (▲ SIM / --registrar …
          //   --append) → la nota va delante, en una frase, con su comando entero, y el cierre detrás: la fecha del override alarga el corte hasta ahí.
          // v6.10l (auditoría c15 · diffs #33): la frase de cabeza dice, delante del corte, cómo entra la NOTA (▲ SIM solo guarda la nota en study_sim_scores) y
          //   cómo entra la RONDA al registro (PC: --registrar "<JSON>" --append, con las 25 preguntas · móvil: CIERRE DE SESIÓN mini_sim + --pull, que la trae
          //   de study_progress), y DESPUÉS el cierre semanal (gen_encaps_semana.js: «ANTES del cierre semanal: --pull y luego --semana»). Antes ofrecía
          //   «▲ SIM (o … --registrar …)» como equivalentes y el --pull quedaba tras el corte: con solo ▲ SIM el mini-sim no entraba en el registro.
          //   (dias-clave #11) Si la semana siguiente ya está armada (armadoSig), su override no llega a ninguna sesión: lo dice y nombra el que sí.
          : { min: rcM ? rcM.registro : 5, que: `Registro: nota /25 + ronda${msSoloPc ? ' (solo por PC: .json → chat ENCAPS)' : ''} + cierre semanal${armadoSig ? ` (esta vez su override no se aplica: los runners hasta el ${corta(bancosSig.at(-1))} ya están${pendSig.length && llMS ? ` o los arma la revisión del ${corta(llMS.fecha)}` : ''})` : ''}`,
            // revisión del lote A (gen-guia-4 · C1 en lo que es texto): con runner y desde el 14-dic, la RONDA solo por PC con el texto acordado (A1); el CIERRE mini_sim
            //   del móvil no guarda las preguntas y deja la ronda fuera del registro
            como: `${msSoloPc ? `RONDA solo por PC: «Descargar .json» del runner ${AVISO_REG} (node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON>" --append; el CIERRE mini_sim del móvil, no: no guarda las preguntas). Nota /25 en ENCAPS → Plan → ▲ SIM (solo la nota). Luego, el cierre semanal (lo corro yo): node DATA/_scripts/gen_encaps_semana.js --semana ${lunesSem}` : `Nota /25 en ENCAPS → Plan → ▲ SIM (solo la nota). RONDA por UNA vía: PC, «Descargar .json» → node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON>" --append (preferida); o móvil, CIERRE mini_sim + en el PC node DATA/_scripts/gen_encaps_semana.js --pull. Luego, cierre semanal: node DATA/_scripts/gen_encaps_semana.js --semana ${lunesSem}`}${armadoSig
              ? ` (su override no se aplica: bórralo de SEMANAS/overrides_acumulado.json; vale el del ${MS_F1.indexOf(msSig.dia) + 1}/${MS_F1.length}, desde el ${corta(trasMsSig.fecha)}).`
              : '. El orden de las 16:15 no cambia en la primera pasada (v7.03): a los códigos calientes les sumo preguntas.'} ${msSoloPc ? '--registrar guarda las 25 preguntas en TRACKING_ERRORES y reparte los fallos por código.' : '--registrar guarda las 25 preguntas en TRACKING_ERRORES y reparte los fallos por código; el CIERRE del móvil guarda nota y totales (n · seguras · dudosas · fallos por subtipo · t medio), sin preguntas.'} ${CAT.TECNICA_SIM.COMPARA}${(() => {
            // v6.09 (fix revisión 16-nov, joseph 6): si el fin de semana que sigue es SIN SESIÓN (viaje: no hay revisión del sábado que prepare la semana), aquí la orden
            // v6.11 (revisión c32): «este fin de semana» = el del día REAL (alias: el mini-sim del vie 20 de plan se hace el jue 26 y su sábado, el 28, sí tiene
            //   revisión, que genera esos runners); antes miraba el sábado de la fecha de PLAN (sáb 21, viaje) y decía «no hay revisión»
            const r0 = realDe(fila.fecha), sabR = addD(r0, (6 - new Date(r0 + 'T12:00:00Z').getUTCDay() + 7) % 7);
            const pend = SIN_SESION_S1.has(sabR) ? bancosSinRunner(addD(fila.fecha, 1), addD(fila.fecha, 9)) : [];
            const ll = llegadaDe(pend);
            return !pend.length || ll ? '' : ` Este fin de semana no hay revisión (sin sesión): antes del ${corta(pend[0])}: ${cmdRunnersDias(pend)} (o pídeselo a Claude).`; // v6.10j: con domingo de llegada, la regla va en el «Ojo»
          })()}` },
        // remate c42 (revisión): «díctaselas al chat ENCAPS» también en el «qué» (el Calendar corta el «cómo» a 110 y TECNICA_SIM.ENVIO va al final)
        { min: rcM ? rcM.apex : 5, que: '1-3 APEX de los errores de CONOCIMIENTO + material SOLO de los códigos calientes · díctaselas al chat ENCAPS', como: `${CAT.TECNICA_SIM.TARJETAS} Cada APEX a la nota Obsidian del código fallado (cola larga: enlaces abajo) y a Anki APEX::ENCAPS; si un código quedó caliente, abre su PDF (recursos) y copia la cifra exacta a la nota${rcM ? ' (1 cifra por código, ≤1 p; el resto del código, en su próxima sesión de banco)' : ''}. ${CAT.TECNICA_SIM.ENVIO}`, ...(obsCola[0] ? { enlace: obsCola[0] } : {}) },
      ],
      recursos: [...recursoRunner(r, `Runner ${r ? r.f : ''}`), ...matCola, ...obsCola, CAT.PROYECTO.LOPEZ],
      hecho: sab ? `25/25 respondidas en ≤30′ con la revisión formal hecha · nota /25 con sim_n ${sab.simN} (CIERRE DE SESIÓN) y ronda en el registro (--registrar) · 1-3 APEX creados.`
        // v6.10l (auditoría c15 · diffs #33): la nota (▲ SIM) y la ronda (--registrar o CIERRE + --pull) son dos cosas; antes «nota /25 registrada (▲ SIM o --registrar)»
        : `25/25 respondidas en ≤30′ con la revisión formal hecha · nota en ▲ SIM y ronda en el registro (${msSoloPc ? '.json → chat ENCAPS' : '--registrar o CIERRE + --pull'}) · cierre semanal corrido · 1-3 APEX creados.`,
      planB: (r ? `Si el enlace web no abre: en el PC ${r.local} (es el mismo fichero). Sin runner: Theomed · SIMULACROS MEDICINA o QX · Simulacros Virtuales (25Q mixtas a 72 s/Q), anotando la nota como /25.` : 'Runner sin generar: node DATA/_scripts/gen_encaps_minisim.js ' + fila.fecha + ' (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy. Si no llega: QX · Simulacros Virtuales (25Q a 72 s/Q, nota /25).')
        + (reservaDe(fila) ? ` ${reservaDe(fila)}` : ''), // v6.11 (pendiente 21.2)
      // v6.10j (auditoría c14, diffs #4): solo el comando del sábado (antes «…, o --semana <lunes>», que contradice el «NO --semana» de los bancos: con la
      //   semana del carril B ya armada, --semana re-sortearía sus banco_/eval_)
      // remate v6.10l (revisión adversarial · visibilidad): la cadena entera del runner (como los bancos del carril) y DELANTE de la nota, que repite la cabecera
      ...(sab ? { aviso: [!r ? `Runner minisim_${fila.fecha} por generar ANTES del ${corta(fila.fecha)}: node DATA/_scripts/gen_encaps_minisim.js ${fila.fecha} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy` : null, sab.nota].filter(Boolean).join(' · ') }
        : e.checkpoint || !r || llMS ? { aviso: [llMS ? reglaRunnersLlegada(pendMS, llMS, fila.fecha) : null, e.checkpoint, !r ? `runner minisim_${fila.fecha} por generar` : null].filter(Boolean).join(' · ') } : {}),
    };
    ses = { fecha: fila.fecha, dia: fila.dia, tipo: 'minisim', codigo: null, subEje: null, secundarios: cola, eval: null, principal: r ? { f: r.f, url: r.url, local: r.local, n: r.n } : null, pretest: null, obsidian: obsCola[0] ? obsCola[0].url : null, proyecto: CAT.PROYECTO.LOPEZ };
    if (!sab) TABLA.push({ fecha: fila.fecha, dia: fila.dia, tipo: 'MINI-SIM', principal: `25Q (${recTxt}) · cola ${cola.join(' + ')}`, eval: '—', runners: r ? r.f : 'POR GENERAR', material: matCola.map((m) => m.t).join(' · '), obs: obsCola.map((o) => o.t).join(' · '), proyecto: CAT.PROYECTO.LOPEZ.t });
  } else {
    const codigo = fila.codigo; const subEje = e.sub_eje || null; const subLblRaw = e.sub_eje_label || fila.subtema;
    // v6.10p (auditoría c18 · vetadas-cortes #11): el sub-eje del título, del BANCO DEL DÍA (ciego) y del plan B, SIN las cifras-respuesta (subtemaCiego); QX
    //   se sigue buscando por el nombre del tema de la etiqueta original (temaCorto: lo que va antes de «:» o «(», sin cifras)
    const subLbl = subtemaCiego(subLblRaw);
    const area = CAT.AREA[romano(codigo)];
    const obs = obsidianDe(codigo, subEje);
    const proyecto = proyectoDe(codigo);
    const ePrev = rEval ? evalDesc(rEval, fila, prev) : null;
    const rPre = runner(`pretest_arranque_${fila.fecha}`);

    if (rPre) {
      const pm = rPre.meta; const cods = pm.codigos || Object.keys(rPre.porCod);
      // v6.09b (lote 1-bis G): desde el mié 18-nov la eval 5Q = 6′ + 2′ de solución (8′) y la corrección del pre-test = 20Q × 0,85′ (17′); el mar 17 (en curso), 10′ + 15′
      const rcP = !sab && fila.fecha >= RF1.desde ? RF1.pretest : null;
      // v6.10m (auditoría c16 · dias-clave #0/#2 · cambios-c16 #7): a qué override va la ronda del pre-test (y el código CALIENTE de la eval). Si el override
      //   del primer mini-sim tras el pre-test no se aplica (overrideTrasMS: la semana siguiente ya está armada; el 1/5, lun 23-nov real), vale el del mini-sim
      //   siguiente, cuyo cierre aún cuenta el pre-test (ventana de 2 semanas de gen_encaps_semana.js: del lunes anterior al domingo) → el texto lo dice, como el
      //   registro del 1/5. Antes: «(n = 5 por crítico para el override del mar 24-nov)», el que el 1/5 manda borrar. Fechas de PLAN (la app las pinta en real).
      const msA = sab ? null : FILAS.find((x) => x.tipo === 'mini_sim' && x.dia > fila.dia) || null;
      const ovA = msA ? overrideTrasMS(msA) : null;
      const nMS = (m) => `${MS_F1.indexOf(m.dia) + 1}/${MS_F1.length}`;
      const cuentaEn = (m) => fila.fecha >= addD(lunesDe((m.extra || {}).semana || m.fecha), -7) && fila.fecha <= addD(lunesDe((m.extra || {}).semana || m.fecha), 6);
      // v6.10o (auditoría c17 · dias-clave #1): + `regs`, lo mismo en plural para las 2 rondas del Registro (pre-test y eval)
      const ovPre = !ovA ? null : !ovA.armadoSig ? { reg: `entra en el override del ${corta(ovA.siguiente.fecha)}`, regs: `entran en el override del ${corta(ovA.siguiente.fecha)}`, ev: null }
        : ovA.msSig && ovA.trasMsSig && cuentaEn(ovA.msSig) ? { reg: `cuenta en los temas calientes del cierre del mini-sim ${nMS(ovA.msSig)}, cuyo override vale desde el ${corta(ovA.trasMsSig.fecha)} (el del ${nMS(msA)} no se aplica)`, regs: `las 2 cuentan en los temas calientes del cierre del mini-sim ${nMS(ovA.msSig)}, cuyo override vale desde el ${corta(ovA.trasMsSig.fecha)} (el del ${nMS(msA)} no se aplica)`, ev: `cuenta en el cierre del mini-sim ${nMS(ovA.msSig)}` }
        : { reg: `el override del mini-sim ${nMS(msA)} no se aplica`, regs: `el override del mini-sim ${nMS(msA)} no se aplica`, ev: null };
      const prox = cods.map((c) => proxTxt(c, fila)); // v7.02e (revisión 3): con el carril sábado
      const obsCods = cods.map((c) => obsidianDe(c.split('+')[0], null)).filter(Boolean);
      const matCods = cods.flatMap((c) => materialDe(c.split('+')[0], null).items.slice(0, 1).map((m) => ({ ...m, t: `${c} · ${m.t}` })));
      g = {
        franja: sab ? sab.franja : FRANJA, plan: 'encaps',
        titulo: `D${fila.dia} · 🧪 PRE-TEST DE ARRANQUE parte ${pm.parte}/${pm.de} · 20Q (${cods.join(' · ')}) a 72 s/Q + eval 5Q`,
        totalMin: 60,
        pasos: [
          // v6.11 (lun 23-nov, chat ENCAPS · pendiente 23.2): día de TEST CIEGO tras la eval (EVAL_ANTES_CIEGO): la eval sin «Terminar y corregir» ni soluciones,
          //   corregida DESPUÉS del pre-test en su paso de corrección (que absorbe sus 2′: RF1.pretest 6′ + 19′, antes 8′ + 17′; mismos 60′); el «Empezar» del
          //   pre-test, solo al salir de la eval
          ((a) => (rEval ? { ...a, como: `${EVAL_ANTES_CIEGO.arranque('pre-test')} ${a.como}` } : a))(PASO_ARRANQUE([rEval, rPre])),
          { min: rcP ? rcP.eval : 6, que: `EVAL ANCLADA · ${ePrev || '5Q'} — ${rEval ? rEval.f : 'sin runner'}`, como: `${EVAL_ANTES_CIEGO.como('pre-test', !!rEval)} Si fallas ≥2, ese código queda CALIENTE${rEval ? ' (su JSON va en el Registro, con el del pre-test)' : ''}${ovPre && ovPre.ev ? `: ${ovPre.ev}; no cambia el tema de la próxima sesión` : ' para el override que propone el próximo mini-sim (no cambia el tema de la próxima sesión)'}.`, ...(rEval ? { enlace: enlaceRunner(rEval, 'Eval 5Q') } : {}) },
          // v6.10o (auditoría c17 · dias-clave #1): el Registro registra los 2 JSON (pre-test y eval; --registrar admite UNA ruta: 2 comandos en cadena) en sus
          //   mismos 5′, y la eval lo dice sin condición (antes «queda CALIENTE si registras también el JSON de la eval», que el corte del Calendar escondía y que
          //   ningún paso visible mandaba hacer). La prohibición del CIERRE DE SESIÓN sigue en el «qué», delante del corte
          { min: 24, que: `PRE-TEST DE ARRANQUE parte ${pm.parte}/${pm.de} · ${rPre.n}Q CIEGAS (${cods.map((c) => `${rPre.porCod[c] || 5} × ${c}`).join(' · ')}) · ítems REALES con clave oficial 2024-2A / 2025-1A / 2025-2 — ${rPre.f}`,
            como: `${rEval ? '«Empezar» solo ahora, con la eval ya cerrada. ' : ''}MODO EXAMEN: 72 s/Q = 24′ sin pausa y sin material; la solución sale solo al final. Es tu LÍNEA BASE ciega por crítico: marca la confianza real (no «para quedar bien»). ${CAT.TECNICA_SIM.como(rPre.n, 24, 2, rPre.seg || 72)}`, enlace: enlaceRunner(rPre, 'Pre-test') },
          // v6.11 (pendiente 23.2): + la corrección de la eval (primero, 2′: su JSON solo se puede descargar tras «Terminar y corregir»)
          { min: rcP ? rcP.correccion : 19, que: 'Corrección del pre-test y de la eval: cada fallo y cada «dudosa»', como: `${rPre.n}Q × 0,85′ ≈ ${Math.round(rPre.n * 0.85)}′ + ${(rcP ? rcP.correccion : 19) - Math.round(rPre.n * 0.85)}′ de la eval. ${EVAL_ANTES_CIEGO.correccion(!!rEval)} Después, el pre-test: lee la explicación y la fuente del runner; clasifica (knowledge: CONCEPTO · OLVIDO · CRONOLOGIA / transfer: CCSN · CONTEXTO / proceso: CAMBIO · TIEMPO · LECTURA) y escribe la regla en 1 línea. Hoy NO abres material del Drive: cada código se trabaja en su propia sesión de banco (${prox.join(' · ')}).` },
          // v6.10m (auditoría c16 · dias-clave #0): la prohibición del CIERRE DE SESIÓN va en el «qué», delante del corte del Calendar (del lun 23 al vie 27 el
          //   Calendar sí ofrece el CIERRE como vía de registro; antes el corte del «cómo» la escondía)
          rEval
            ? { min: 5, que: `Registro de los 2 JSON, pre-test y eval: «Descargar .json» en cada runner → --registrar --append (NO el CIERRE DE SESIÓN: guardaría las ${rPre.n}Q como MIX)`,
              como: `En el PC: node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON del pre-test>" --append → node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON de la eval>" --append → las 2 rondas se reparten por código (pre-test: n = 5 por crítico, tu LÍNEA BASE ciega; eval: ≥2 fallos de un código = CALIENTE)${ovPre ? `; ${ovPre.regs}` : ''}.` }
            : { min: 5, que: `Registro del pre-test: «Descargar .json» → --registrar --append (NO el CIERRE DE SESIÓN de la app: guardaría las ${rPre.n}Q como MIX)`, como: `En el PC: node DATA/_scripts/gen_encaps_minisim.js --registrar "<ruta del JSON descargado>" --append → la ronda «pretest» se reparte por código: n = 5 por crítico, tu LÍNEA BASE ciega${ovPre ? `; ${ovPre.reg}` : ''}.` },
          { min: 4, que: '1-3 APEX de los errores de CONOCIMIENTO (CONCEPTO / OLVIDO)', como: 'Cada APEX a la nota Obsidian del código fallado (las 4 notas en recursos) y a Anki APEX::ENCAPS: la regla corregida + la cifra exacta, en una frase.', ...(obsCods[0] ? { enlace: obsCods[0] } : {}) },
        ],
        recursos: [...recursoRunner(rEval, `Eval ${rEval ? rEval.f : ''}`), ...recursoRunner(rPre, `Pre-test ${rPre.f}`), ...obsCods, ...matCods],
        hecho: `Eval 5/5 y pre-test ${rPre.n}/${rPre.n} respondidos con confianza (la eval, tras el pre-test) · ${rEval ? 'los 2 JSON (pre-test y eval) registrados' : 'JSON del pre-test registrado'} con --registrar --append · 1-3 APEX creados.`,
        planB: `Si el enlace web no abre: en el PC ${rPre.local}${rEval ? ` y ${rEval.local}` : ''} (son los mismos ficheros). El pre-test NO se sustituye por QX: es la línea base con clave oficial.`,
        aviso: `Hoy NO hay «banco ${codigo} + ${sec.map((s) => s.codigo).join(' + ')}»: el pre-test de arranque SUSTITUYE el banco del día (BANCO_PROPIO, _meta.sustituye; el horario no cambia). ${sec.map((s) => s.codigo).join(' + ')} (cola larga) entra en el mini-sim del ${corta((FILAS.find((x) => x.dia > fila.dia && x.tipo === 'mini_sim') || fila).fecha)}.`,
      };
      ses = { fecha: fila.fecha, dia: fila.dia, tipo: 'pretest', codigo, subEje, secundarios: sec.map((s) => s.codigo), eval: rEval ? { f: rEval.f, url: rEval.url, local: rEval.local, n: rEval.n, codigo: rEval.j.codigo || null } : null, principal: { f: rPre.f, url: rPre.url, local: rPre.local, n: rPre.n }, pretest: { parte: pm.parte, de: pm.de, codigos: cods, n: rPre.n }, obsidian: obsCods[0] ? obsCods[0].url : null, proyecto };
      if (!sab) TABLA.push({ fecha: fila.fecha, dia: fila.dia, tipo: `PRE-TEST ${pm.parte}/${pm.de}`, principal: `${rPre.n}Q ${cods.join(' · ')} (sustituye ${codigo} · ${subEje})`, eval: ePrev || '—', runners: [rEval && rEval.f, rPre.f].filter(Boolean).join(' + '), material: matCods.map((m) => m.t).join(' · '), obs: obsCods.map((o) => o.t).join(' · '), proyecto: '—' });
    } else {
      const rBan = runner(`banco_${fila.fecha}`);
      const secCods = sec.map((s) => s.codigo);
      // v6.07 (fix 11-nov): la composición PREVISTA (CAT.PREVISTO_SEMANA2) solo vale si el día aún no tiene runner (con runner manda su _meta) y
      //   solo si es la del MISMO banco: tras el re-fechado v6.07 la tabla seguía con las claves de la v6.06 (lun 9 → jue 12-nov) y el aviso de
      //   pool del IV-1 / II-4 salía en los bancos V-2 / III-5 del 11 y el 12-nov (antes, prev2.nota se añadía aunque existiera el runner).
      const prev2 = rBan ? null : PREVISTO(fila.fecha);
      if (prev2 && (prev2.codigo !== codigo || prev2.secundario !== secCods.join(' + '))) {
        aborta(`${fila.fecha}: CAT.PREVISTO_SEMANA2 es de ${prev2.codigo} + ${prev2.secundario}, pero la fila del día es ${codigo} + ${secCods.join(' + ') || '—'} (¿re-fechado sin re-simular? → copia aislada con --semana <lunes> + --eval <lunes>)`);
      }
      const nPri = rBan ? (rBan.meta.conteos || {}).principal ?? rBan.porCod[codigo] : (prev2 ? prev2.principal : null);
      const nSec = rBan ? (rBan.meta.conteos || {}).secundario ?? 0 : (prev2 ? prev2.secundario_n : null);
      const porSub = rBan ? (rBan.meta.conteos || {}).por_sub_eje || {} : {};
      const mat = materialDe(codigo, subEje);
      const mat1 = mat.items[0];
      const matSec = secCods.flatMap((c) => materialDe(c, null).items.slice(0, 1).map((m) => ({ ...m, t: `${c} · ${m.t}` })));
      const obsSec = secCods.map((c) => obsidianDe(c, null)).filter(Boolean);
      const evalTxt = ePrev || (sab ? sab.evalSin : evalSinRunner(fila, prev));
      // v6.09b (lote 1-bis G): en F1 (desde el 18-nov) la hora pide SIEMPRE 20Q del principal (30′) + 5Q del secundario (8′) a 90 s/Q; el runner trae
      //   16-20 + 0-5 (pool del código) y lo que falte sale de QX · App Banqueo, mismo tema: el rótulo, el «cómo», el registro y el «hecho» lo dicen con
      //   números (antes «2Q en 8′» = 0,38 · «16Q en 30′» = 0,80 y un «cómo» que mandaba completar hasta 5 sin que el rótulo lo dijera). Sábado: sin cambio.
      const rcB = !sab && fila.fecha >= RF1.desde ? RF1.banco : null;
      if (rcB && ((nPri != null && nPri > rcB.principal) || (nSec != null && nSec > rcB.secundario))) aborta(`${fila.fecha}: el banco trae ${nPri}Q + ${nSec}Q (> ${rcB.principal} + ${rcB.secundario}: no caben en 30′ + 8′ a 90 s/Q)`);
      const qxP0 = rcB && nPri != null ? rcB.principal - nPri : null; // null = runner sin generar ni previsto (cantidad aún desconocida) · v7.02h: qxP, tras el veto
      const qxS = rcB && secCods.length && nSec != null ? rcB.secundario - nSec : null;
      const QXC = CAT.PLAN_B_QX.t.replace(/ \(.*\)$/, ''); // «QX · App Banqueo»
      const temaCorto = (t) => String(t || '').split(/[:(]/)[0].trim();
      const qxDe = (cod, tema) => `${QXC} → área ${(CAT.AREA[romano(cod)] || {}).nombre || '—'} → tema «${temaCorto(tema)}»`;
      // v7.01j: App Banqueo de QX vetada para el área del principal (APP_VETO, por el día real) → su sustituto, que es REPASO (fuera de n y del % ciego)
      const vetoDe = (cod) => (cod ? APP_VETO.find((v) => v.area === SIGLA_AREA[romano(cod)] && realE(fila.fecha) <= v.hasta) || null : null);
      const vP = vetoDe(codigo);
      // v7.02h (chat de plan 13-dic, decisión (a)): el sustituto de la App vetada es la 2.ª pasada (REPASO) de unos PosTest cuya 1.ª pasada aún no se hizo (su
      //   «visto» = el día de su banqueo a ciegas: DR LOPEZ INV 1-2 el dom 20-dic, reservados hasta entonces · encaps_retenidas › reservaDrl) → SIN relleno: el banco
      //   queda en las del runner, CIEGAS, y los minutos que sobran van al MATERIAL / a releer las dudosas. Ni REPASO de relleno ni otra fuente
      const sinSus = !!vP && !!rcB && realE(fila.fecha) <= vP.visto;
      if (sinSus && (!rBan || nPri == null)) aborta(`${fila.fecha}: la App Banqueo de QX está vetada para ${vP.area} y su sustituto (${vP.sustituto}) aún no vale (1.ª pasada el ${vP.visto}): sin runner no hay banco; ese caso no tiene texto`);
      const qxP = sinSus ? 0 : qxP0;
      const minB = sinSus ? Math.round(nPri * 1.5) : 30, minExtra = 30 - minB; // v7.02h: 16Q × 90 s = 24′ → +6′ al MATERIAL
      const sinSusTxt = sinSus ? `hoy sin relleno (${vP.sustituto.replace(/,.*$/, '')}: reservados para su banqueo a ciegas)` : ''; // = susCorto(vP), que se define más abajo
      if (secCods.length && vetoDe(secCods[0]) && (!rBan || !rcB || qxS !== 0)) aborta(`${fila.fecha}: la App Banqueo de QX está vetada para el secundario ${secCods[0]} (_qx_f2_retenidas.json › app_banqueo_vetada) y el secundario saca preguntas de ella: ese caso no tiene texto (añádelo antes de generar)`);
      const repCorta = (v) => `la 1.ª pasada fue el ${corta(v.visto)}: hoy es REPASO, no medición (fuera de n y del % ciego)`;
      // revisión del lote A (B3): el Calendar corta el «qué» a 150 → si pasa, fuera la coletilla « · QX/DR LOPEZ: fallos → …» (la repite el «cómo»)
      const corta150 = (t) => (t.length > 150 ? t.replace(/ · (QX|DR LOPEZ): fallos → [^·]*$/, '') : t);
      const noApp = (v) => APP_TODAS ? `la App Banqueo de QX, no (vetada en todas las áreas): ${v.motivo}` : `la App Banqueo de QX, no para ${v.area}: ${v.motivo}`; // revisión del lote A (B4) // revisión v7.01j: «no para INV» (en el secundario de otra área, sí)
      const susCorto = (v) => v.sustituto.replace(/,.*$/, ''); // «DR LOPEZ INV PosTest 1-2» (rótulos que el Calendar corta)
      const nRep = vP && rcB && qxP ? qxP : 0; // las del sustituto en el principal: REPASO
      const qPri = rcB ? (sinSus ? `${nPri}Q` : `${rcB.principal}Q`) : nPri != null ? `${nPri}Q` : '16-20Q'; // v7.02h: sin relleno, las del runner
      const qSec = rcB ? `${rcB.secundario}Q` : nSec != null ? `${nSec}Q` : '4-5Q';
      // v7.02g (fuga de la cabecera, 2.ª vía): el reparto nombraba los sub-ejes de los ítems de cola larga, que en set_reales_otros_1.json son la etiqueta de su
      //   RESPUESTA («2 autocuidado · 1 estilos_vida» → «Autocuidado» · «Estilo de vida»): solo el número del sub-eje del día y el del resto
      const nSubDia = porSub[subEje] || 0, nSubOtros = Object.entries(porSub).filter(([k]) => k !== subEje).reduce((a, [, v]) => a + v, 0);
      const subTxt = Object.keys(porSub).length ? ` (${nSubDia} del sub-eje${nSubOtros ? ` + ${nSubOtros} de otros sub-ejes` : ''})` : '';
      const pendiente = !rBan;
      const runTxt = rBan ? rBan.f : `banco_${fila.fecha} POR GENERAR${prev2 ? ` (${CAT.PREVISTO_ORIGEN})` : ''}`; // v6.10l: «(composición prevista)»
      const priReparto = !rcB || qxP === 0 ? '' : vP ? (qxP == null ? ` (las del runner, 16-20; las que falten hasta ${rcB.principal}, de ${susCorto(vP)})` : ` (${nPri} del runner + ${qxP} de ${susCorto(vP)})`) // v7.01j (el «de REPASO» va en ciegasP)
        : qxP == null ? ` (las del runner, 16-20; las que falten hasta ${rcB.principal}, de ${QXC})` : ` (${nPri} del runner + ${qxP} de ${QXC})`; // antes del sub-eje: el Calendar corta el rótulo a 150 car.
      // remate v6.10j (revisión adversarial, verdad #1): la composición REAL del principal (sin usar del código · del código en RE-TEST · cola larga del área)
      //   va en el «qué» del BANCO DEL DÍA y en el «hecho»: con «16 del runner + 4 de QX» solo el aviso (que el Calendar corta) decía que la mitad o más eran
      //   RE-TEST o de otros códigos. Con runner, de sus ítems (fallback null = sin usar del código · 1-2 = del código en RE-TEST · 3-5 = cola larga del
      //   área: gen_encaps_minisim.js completarConFallback); sin runner, CAT.PREVISTO_SEMANA2.comp (la misma simulación que su nota)
      const compPri = rBan ? (() => { const it = (rBan.j.items || []).filter((x) => x.rol !== 'secundario'); const fb = (x) => (x.fallback == null ? 0 : Number(x.fallback) || 5);
        // v7.02f (revisión 3: banco_2026-12-16): las del paso 5 de OTRA área (último recurso) van aparte; antes contaban como «cola larga del área»
        const otra = (x) => fb(x) >= 3 && String(x.codigo || '').split('-')[0] !== romano(codigo);
        return [it.filter((x) => fb(x) === 0).length, it.filter((x) => fb(x) === 1 || fb(x) === 2).length, it.filter((x) => fb(x) >= 3 && !otra(x)).length, it.filter(otra).length]; })()
        : prev2 && Array.isArray(prev2.comp) ? prev2.comp : null;
      const mixto = !!compPri && (compPri[1] > 0 || compPri[2] > 0 || compPri[3] > 0);
      const codPool = POOL_CODE_RUNNER[codigo] || codigo; // el runner toma el pool del código agrupado («IV-1+IV-2»), como su nota
      const compTxt = (qx, qxLbl) => [compPri[0] ? `${compPri[0]} de ${codPool} sin usar` : '', compPri[1] ? `${compPri[1]} de ${codPool} en RE-TEST` : '',
        compPri[2] ? `${compPri[2]} de la cola larga del área ${romano(codigo)}` : '', compPri[3] ? `${compPri[3]} de otras áreas (último recurso: el pool del área no llega)` : '', qx ? `${qx} de ${qxLbl}` : ''].filter(Boolean).join(' + ');
      // v7.01j: con la App vetada, las del sustituto no son CIEGAS: «20Q (16 CIEGAS + 4 de REPASO: … + 4 de DR LOPEZ INV PosTest 1-2)»; el validador de
      //   minutos de abajo lee «BANCO DEL DÍA · 20Q (16 CIEGAS + 4 de REPASO» igual que «20Q CIEGAS»
      const ciegasP = !vP || !rcB || qxP === 0 ? `${qPri} CIEGAS` : qxP == null ? `${qPri} (CIEGAS + REPASO)` : `${qPri} (${nPri} CIEGAS + ${qxP} de REPASO)`;
      const priLbl = mixto ? (nRep ? `${ciegasP.replace(/\)$/, '')}: ${compTxt(qxP, susCorto(vP))})` : `${ciegasP} (${compTxt(qxP, QXC)})`) : `${ciegasP} de ${codigo}${priReparto}`;
      const secFuente = !rcB || qxS === 0 ? '' : qxS == null ? ` (las del runner; las que falten hasta ${rcB.secundario}, de ${QXC})` : nSec === 0 ? ` (las ${rcB.secundario} de ${QXC}: el runner no trae ninguna)` : ` (${nSec} del runner + ${qxS} de ${QXC})`;
      const nRun = nPri != null && nSec != null ? nPri + nSec : null;
      const nQx = rcB ? (qxP == null || (secCods.length && qxS == null) ? null : qxP + (qxS || 0)) : 0;
      const cmdSemana = (() => { const d = new Date(fila.fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); })();
      // v6.05 (fix 24-oct): el día de la regla = el ÚLTIMO DÍA DE PLAN antes del lunes (antes lunes − 3 fijo: para el lun 28-dic decía «el vie
      //   25-dic», que es SKIP → ahora jue 24-dic)
      const vieAnt = ultimoDiaPlanAntes(cmdSemana);
      // v6.10p (auditoría c18 · dias-clave #0): la eval es MIX o de un código por su runner (evalCodigoDe), no por ir tras un mini-sim · n del Registro
      const evalCod = sab ? null : evalCodigoDe(rEval, prev);
      // v7.01j: las del sustituto de la App vetada (nRep) son REPASO → fuera de n
      const nQxMed = nQx == null ? null : nQx - nRep;
      // revisión v7.01j: ¿hay alguna de QX (medición) en n? con la App vetada y la cantidad aún desconocida, solo si el secundario saca de QX
      const qxAlguna = !!rcB && (nQxMed == null ? (!vP || (secCods.length > 0 && qxS !== 0)) : nQxMed !== 0);
      const nTxtReg = !rcB ? (nRun != null ? nRun : 'las del runner') : nQxMed == null ? (vP ? `las del runner${qxAlguna ? ` + las de ${QXN}` : ''} (sin las de REPASO)` : `${rcB.principal + (secCods.length ? rcB.secundario : 0)}: las del runner + las de ${QXN}`) : nQxMed ? `${nRun} del runner + ${nQxMed} de ${QXN}` : nRun;
      // v6.11 (pendiente 21.2): la cuarentena (CAT.RESERVA, por el día real) en el paso que saca preguntas de QX / DR LOPEZ: el principal si el runner está por
      //   generar o no trae las 20 · el secundario si el runner no trae las 5 o, en el carril SÁBADO, si se completa con el banco de respaldo
      // revisión del lote A (A2 · gen-guia-1/2): con el runner del banco y desde el 14-dic, la eval va SOLO por su runner (sale tras registrar la sesión anterior); sin
      //   él no se hace: ni el plan B ni el paso EVAL ni el «hecho» la piden sin runner (la vía CIERRE «Eval anclada» queda para los días sin runner)
      const evalSoloRunner = !sab && !rEval && conRepasoR(rBan) && fila.fecha >= CAT.ESTADO.HH_DESDE;
      const resPri = pendiente || (!!rcB && qxP !== 0) ? reservaDe(fila) : '';
      const resSec = secCods.length && (pendiente || !rcB || qxS !== 0) ? reservaDe(fila) : '';
      g = {
        franja: sab ? sab.franja : FRANJA, plan: 'encaps',
        titulo: `${sab ? sab.etq : `D${fila.dia}`} · 🎯 BANCO ${codigo} · ${subLbl}${secCods.length ? ` + cola larga ${secCods.join(' + ')}` : ''}`,
        totalMin: 60,
        pasos: [
          // v6.10l (auditoría c15 · dias-clave #12): banco POR GENERAR → el plan B corto de la app (planB: QX · App Banqueo, preguntas reales con su clave; eval sin
          //   runner = re-test de tus fallos) en el «cómo» del arranque, delante del corte del Calendar (el Calendar no copia el plan B)
          // remate v6.10m (rev. c16 · visibilidad #7 = cambios-c16 #10/#21): también en el CARRIL SÁBADO con el banco POR GENERAR (su eval no lleva runner: la
          //   dice su propio paso) va su (1) y su (2) del plan B en corto; su cuerpo del Calendar va al límite de 2400 y el plan B entero no cabe: este «cómo»
          //   sustituye al de «Los runners abren …» (y así el corte no cae en «(3 = segura …»)
          // v7.01j: con la App vetada, el sustituto (REPASO) y «la App Banqueo de QX, no»
          PASO_ARRANQUE([rEval, rBan], pendiente ? `Sin runner: ${vP ? `hasta ${qPri} del tema en ${vP.sustituto} (REPASO, no medición; la App Banqueo de QX, no${APP_TODAS ? '' : ` para ${vP.area}`})` : `${qPri} del tema en ${QXC} (reales, con clave)`}${sab ? (vP ? '' : '; si no lo trae, el PosTest de DR LOPEZ') : !rEval ? `; eval = ${evalPBCorto(fila, prev, lunes)}` : ''}.` : ''),
          { min: 8, que: `EVAL ANCLADA · ${evalTxt}${rEval ? ` — ${rEval.f}` : sab ? '' : ' — runner POR GENERAR'}`, como: evalSoloRunner ? EVAL_SOLO_RUNNER : evalTrasBanco(rEval) + (sab ? 'De memoria y sin material: 72 s/Q (6′) + 2′ para leer la solución de cada fallo. Si fallas ≥2 de un código, queda CALIENTE en el registro (temas calientes de ENCAPS → Plan): no cambia el banco de hoy.'
            // v6.10o (auditoría c17 · dias-clave #2): lo mismo que el Registro (que siempre registra el JSON de la eval): sin condición
            : 'De memoria y sin material: 72 s/Q (6′) + 2′ para leer la solución de cada fallo. Si fallas ≥2, ese código queda CALIENTE (su JSON va en el Registro) y le sumo preguntas en las sesiones siguientes (no cambia el tema de la próxima).'), ...(rEval ? { enlace: enlaceRunner(rEval, 'Eval 5Q') } : {}) },
          // remate v6.10m (rev. c16 · visibilidad #5 = cambios-c16 #6): sin runner y con la composición PREVISTA, el aviso va DELANTE del reparto («20Q CIEGAS,
          //   composición prevista (8 de …) — banco_… POR GENERAR · sub-eje …»): el Calendar corta el «qué» a 150 y se llevaba «— banco_… POR GENERAR (composición
          //   prevista)»; el sub-eje, detrás (ya está en el título)
          { min: minB, que: pendiente && prev2 && mixto ? `BANCO DEL DÍA · ${ciegasP}, ${CAT.PREVISTO_ORIGEN} (${compTxt(qxP, vP ? susCorto(vP) : QXC)}) — banco_${fila.fecha} POR GENERAR · sub-eje «${subLbl}»${subTxt}`
            : `BANCO DEL DÍA · ${priLbl} · sub-eje «${subLbl}»${subTxt} — ${runTxt}`,
            // v6.11 (pendiente 21.2): si este paso saca preguntas de QX / DR LOPEZ (runner por generar o que no trae las 20), la cuarentena delante
            como: `${resPri ? `${resPri} ` : ''}Pregunta a pregunta con corrección INMEDIATA (≈90 s/Q con la explicación): primero respondes y marcas confianza, después lees la clave y la fuente y recalibras (Palmerton). Meta crucero ≥75 % ciego.${!rcB ? ''
              // v7.01j: App vetada → el sustituto (REPASO) y por qué no la App
              : vP && qxP == null ? ` ${rcB.principal}Q × 90 s = 30′: si el runner trae menos de ${rcB.principal}, completa hasta ${rcB.principal} con las del tema «${temaCorto(subLblRaw)}» de ${vP.sustituto}; ${repCorta(vP)}; si no trae bastantes, para ahí. Mismo método; ${noApp(vP)}.`
              : vP && qxP > 0 ? ` ${rcB.principal}Q × 90 s = 30′: al acabar las ${nPri} del runner, ${qxP} del tema «${temaCorto(subLblRaw)}» de ${vP.sustituto}; ${repCorta(vP)}; si no trae ${qxP}, para ahí. Mismo método; ${noApp(vP)}.`
              : qxP == null ? ` ${rcB.principal}Q × 90 s = 30′: si el runner trae menos de ${rcB.principal}, completa con ${qxDe(codigo, subLblRaw)} hasta ${rcB.principal}, mismo método.`
              : qxP > 0 ? ` ${rcB.principal}Q × 90 s = 30′: al acabar las ${nPri} del runner, ${qxP} de ${qxDe(codigo, subLblRaw)} (las primeras que no hayas visto), mismo método; ${APP_TODAS ? 'si ese tema no sale, otras del área (con el mismo «sáltate»)' : `si QX no trae el tema, ${CAT.POSTEST_DRLOPEZ.t}`}.`
              : sinSus ? ` ${nPri}Q × 90 s = ${minB}′: las ${nPri} del principal del runner y para (${sinSusTxt.replace(/^hoy /, '')}); ${noApp(vP)}. Los ${minExtra}′ que sobran, al MATERIAL (abajo).`
              : ` ${rcB.principal}Q × 90 s = 30′.`}`, ...(rBan ? { enlace: enlaceRunner(rBan, 'Banco') } : vP ? { enlace: { t: susCorto(vP), url: CAT.POSTEST_DRLOPEZ.url } } : {}) },
          { min: 8, que: secCods.length ? `SECUNDARIO de cola larga · ${qSec} de ${secCods.join(' + ')}${secFuente} — ${sec.map((s) => subtemaCiego(s.subtema)).join(' / ').slice(0, 160)}` : 'Sin secundario: 8′ más del banco principal (sub-ejes distintos)',
            como: !secCods.length ? 'Mismo método.' : `${resSec ? `${resSec} ` : ''}${!rcB ? 'Las últimas preguntas del mismo runner, mismo método (corrección inmediata + confianza). Si el runner trae menos de 4, completa con el banco de respaldo (plan B) hasta 5.'
              : `${qxS == null ? `Las últimas del mismo runner; si trae menos de ${rcB.secundario}, completa con ${qxDe(secCods[0], sec[0].subtema)} hasta ${rcB.secundario}.`
                : qxS === 0 ? `${ultimasDe(rcB.secundario)} del mismo runner.`
                : nSec === 0 ? `El runner no trae ninguna: las ${rcB.secundario} de ${qxDe(secCods[0], sec[0].subtema)}.`
                : `${ultimasDe(nSec)} del mismo runner y, al acabar, ${qxS} de ${qxDe(secCods[0], sec[0].subtema)} (las primeras que no hayas visto).`} ${rcB.secundario}Q × 90 s ≈ 8′, mismo método (corrección inmediata + confianza).`}` },
          { min: 7 + minExtra, que: minExtra ? `MATERIAL (+${minExtra}′: primero tus «dudosas»; el PDF, SOLO si fallaste ≥2 del principal): ${mat1 ? mat1.t : 'compendio del área'}` : mat1 ? `MATERIAL — SOLO si fallaste ≥2 del principal: ${mat1.t}` : 'MATERIAL — solo si fallaste ≥2: compendio del área',
            como: rcB ? `${minExtra ? `+${minExtra}′ (el banco de hoy va sin relleno): primero repasa tus «dudosas» del banco (di en voz alta por qué es esa clave). ` : ''}Busca en el PDF SOLO la sección de tus fallos, ≤${rcB.material.paginas} p a 2′/p (empieza por los que marcaste «segura»), y copia la cifra o la definición exacta a la nota Obsidian del código. Si fallaste <2: usa estos ${7 + minExtra}′ para repasar tus «dudosas» (di en voz alta por qué es esa clave). Banco primero, material después (nunca al revés).`
              : 'Busca en el PDF SOLO la sección de tus fallos y copia la cifra o la definición exacta a la nota Obsidian del código. Si fallaste <2: usa estos 7′ para repasar tus «dudosas» (di en voz alta por qué es esa clave). Banco primero, material después (nunca al revés).', ...(mat1 ? { enlace: { t: `${mat1.tipo === 'mp4' ? 'Vídeo' : mat1.tipo === 'carpeta' ? 'Carpeta' : 'PDF'}`, url: mat1.url } } : {}) },
          // v6.10o (auditoría c17 · dias-clave #2): en F1, los 2 JSON (banco y eval) en el «qué», delante del corte del Calendar; el carril SÁBADO, como estaba
          // v6.10p (auditoría c18 · vetadas-cortes #9 · diffs #15): delante del corte del Calendar, las 2 rondas, «cada uno por UNA vía» y las de QX (F1) o el CIERRE
          //   «Eval anclada» de la eval (carril SÁBADO); en el «cómo», la vía (b) del móvil y después los comandos --registrar enteros
          { min: 3, que: sab ? `Registro: banco (n = ${nTxtReg}) y eval (CIERRE «Eval anclada», uno por código, a mano: no MIX)` // remate v6.10p (revisión «visibilidad» BAJA): el formulario del sábado propone MIX
            : corta150(`Registro: banco (n = ${nTxtReg}) y eval${evalCod ? '' : ' MIX'} (5Q)${conRepasoR(rBan) ? `, solo por PC: .json → chat ENCAPS${qxAlguna ? ` · ${QXN}: fallos → nota del código` : ''}` : `, cada uno por UNA vía${qxAlguna ? ` · ${QXN}: fallos → nota (PC) o a n (móvil)` : ''}`}`), // v7.02g (2.ª revisión): con runner, solo PC · revisión del lote A: «.json → chat ENCAPS» en el «qué» (lo ve el Calendar)
            // v7.01j: las del sustituto de la App vetada (REPASO) no van a n por ninguna vía
            como: `${REGISTRO_RUNNER(rBan, sab ? '«Carril B 16:15»' : 'banco del día', sab, evalCod, rEval, fila.fecha)}${qxAlguna ? ` Las${nQxMed ? ` ${nQxMed}` : ''} de ${QXN} no están en el runner: ${conRepasoR(rBan) ? 'anota sus fallos en la nota del código.' : 'con (a), anota sus fallos en la nota del código; con (b), súmalas a n.'}` : ''}${vP && rcB && qxP !== 0 ? ` Las${nRep ? ` ${nRep}` : ''} de ${susCorto(vP)} son REPASO: no van a n por ninguna vía; sus fallos, a la nota del código.` : ''}${vP && pendiente ? ' Sin runner (plan B): todo el principal es REPASO, fuera de n; registra la eval y, con (b), solo las del secundario.' : ''}` },
          { min: 2, que: '1-3 APEX de los errores de CONOCIMIENTO', como: `A la nota Obsidian del código (${codigo}) y a Anki APEX::ENCAPS: la regla corregida + la cifra exacta, en una frase.`, ...(obs ? { enlace: obs } : {}) },
        ],
        recursos: [...recursoRunner(rEval, `Eval ${rEval ? rEval.f : ''}`), ...recursoRunner(rBan, `Banco ${rBan ? rBan.f : ''}`), ...(vP && !sinSus ? [{ t: `${vP.sustituto} (REPASO)`, url: CAT.POSTEST_DRLOPEZ.url }] : []), ...mat.items.slice(0, 4), ...matSec, ...(obs ? [obs] : []), ...obsSec, proyecto, ...(area ? [area.videoclases] : [])],
        hecho: `Eval 5/5${evalSoloRunner ? ' (si salió su runner)' : ''} + ${mixto ? `las ${qPri} del banco${nRep ? ` (${nRep} de REPASO${pendiente ? '; todas, si fue el plan B' : ''})` : vP && pendiente ? ' (todas de REPASO si fue el plan B)' : ''}` /* remate v6.10j: su composición va en el «qué» (con ella el «hecho» pasaba de 180 y el Calendar escondía «1-3 APEX creados») */ : `${qPri} de ${codigo}${qxP ? ` (${nPri} del runner + ${qxP} de ${nRep ? 'REPASO' : QXN})` : ''}`}${secCods.length ? ` + ${qSec} de ${secCods.join(' + ')}${qxS ? (nSec ? ` (${nSec} + ${qxS} de ${QXN})` : ` (de ${QXN})`) : ''}` : ''} respondidas con confianza · ${conRepasoR(rBan) ? (sab ? 'banco (--registrar) y eval (CIERRE «Eval anclada») registrados' : evalSoloRunner ? 'banco y eval (si salió su runner) registrados (--registrar, por el chat ENCAPS)' : !evalCod || conRepasoR(rEval) || (rEval && CAT.ESTADO.anulado(rEval.f)) ? 'banco y eval registrados (--registrar)' : 'banco (--registrar) y eval (CIERRE «Eval anclada») registrados') : (sab ? 'banco (--registrar o CIERRE) y eval (CIERRE «Eval anclada») registrados' : !evalCod ? 'banco (UNA vía: --registrar o CIERRE) y eval MIX (--registrar) registrados' : 'banco y eval registrados (cada uno por UNA vía: --registrar o CIERRE)').replace('--registrar o CIERRE', fila.fecha >= CAT.ESTADO.HH_DESDE ? '--registrar; CIERRE solo sin runner' : '--registrar o CIERRE')} · 1-3 APEX creados.`, // v6.10p (c18 #0/#15): por el código de la eval, no por ir tras un mini-sim · sábado: + la eval
        // v7.01j: con la App vetada para el área del principal, su sustituto (REPASO) y «la App Banqueo de QX, no»
        planB: pendiente && vP
          ? `Runner sin generar al empezar: (1) ${vP.sustituto} → ${CAT.POSTEST_DRLOPEZ.url} → hasta ${qPri} del tema «${subLbl}» en modo estudio; ${repCorta(vP)}; (2) si no trae bastantes, para ahí y pasa al MATERIAL. ${noApp(vP).replace(/^l/, 'L')}. Nada de preguntas generadas: solo bancos reales.${reservaDe(fila) ? ` ${reservaDe(fila)}` : ''}${!rEval ? (sab && sab.evalPB ? sab.evalPB : evalSinRunnerPB(fila, prev, sab, lunes)) : ''}`
          : vP ? `Si el enlace web no abre: en el PC ${rBan.local}${rEval ? ` y ${rEval.local}` : ''}. Si el runner se queda corto: en ${codigo}, ${sinSus ? `para ahí: ${sinSusTxt}` : `${vP.sustituto} → ${CAT.POSTEST_DRLOPEZ.url} (mismo tema; ${repCorta(vP)}; si no trae bastantes, para ahí)`}, nunca la App Banqueo de QX (${vP.motivo})${secCods.length ? `; en ${secCods.join(' + ')}, ${CAT.PLAN_B_QX.t} (mismo tema) o ${CAT.POSTEST_DRLOPEZ.t}` : ''}.${reservaDe(fila) ? ` ${reservaDe(fila)}` : ''}${!rEval && !sab ? (evalSoloRunner ? EVAL_SOLO_RUNNER_PB : evalSinRunnerPB(fila, prev, sab, lunes)) : ''}`
          : pendiente
          ? `Runner sin generar al empezar: (1) ${CAT.PLAN_B_QX.t} → área ${area ? area.nombre : ''} → ${qPri} del tema «${subLbl}» en modo estudio (preguntas reales, con su clave); (2) ${APP_TODAS ? 'si ese tema no sale, otras del área (con el mismo «sáltate»)' : `si QX no trae el tema, ${CAT.POSTEST_DRLOPEZ.t} → ${CAT.POSTEST_DRLOPEZ.url}`}. Nada de preguntas generadas: solo bancos reales.${reservaDe(fila) ? ` ${reservaDe(fila)}` : ''}${!rEval ? (sab && sab.evalPB ? sab.evalPB : evalSinRunnerPB(fila, prev, sab, lunes)) : ''}`
          : `Si el enlace web no abre: en el PC ${rBan.local}${rEval ? ` y ${rEval.local}` : ''}. Si el runner se queda corto: ${CAT.PLAN_B_QX.t} (mismo tema) o ${CAT.POSTEST_DRLOPEZ.t} (preguntas reales, con su clave).${reservaDe(fila) ? ` ${reservaDe(fila)}` : ''}${!rEval && !sab ? (evalSoloRunner ? EVAL_SOLO_RUNNER_PB : evalSinRunnerPB(fila, prev, sab, lunes)) : ''}`, // v6.11 (pendiente 21.2): la cuarentena
        ...((() => {
          const av = [];
          // v7.02e: semana con la CORRECCIÓN de los pre-tests a las 16:15 (CORR16): --semana armaría el banco de esa fila (que pasa a F2) y re-sortearía. La eval de la
          //   sesión siguiente a la corrección sale de sus fallos: se genera DESPUÉS del registro de esa sesión, con los pre-tests en «hechos» (D5), nunca antes
          //   v7.02e (revisión fuga[1]): y antes del sync, su entrada eval_dia en _cifras_anexo_f1.json (lista a mano: sin ella, las filas de cifras de sus ítems se
          //   leen esa misma mañana) + gen_encaps_manana.js, que la aplica
          const corrSem = sab ? null : [...CORR16.keys()].find((d) => d >= cmdSemana && d <= addD(cmdSemana, 4) && d !== fila.fecha) || null;
          // v7.02e (revisión 2): el SÁBADO de esa semana tampoco usa --semana (armaría la eval del día siguiente a la corrección antes de su registro y re-sortearía
          //   los runners del día que las guías lun-jue mandan generar uno a uno): solo su --banco, como las guías lun-jue de esa semana
          const corrSab = sab ? [...CORR16.keys()].find((d) => d >= cmdSemana && d <= addD(cmdSemana, 4)) || null : null;
          const trasCorr = !!(prev && prev.tipo === 'correccion');
          // v7.02g (revisión P3-P8): tras un MINI-SIM, la --eval de hoy va SIEMPRE aparte, con el mini-sim registrado y en «hechos» (modoEval la rechaza antes),
          //   en TODAS las ramas: antes solo la decía la rama «--semana sin armar», y en cuanto --semana armaba el banco de hoy ninguna guía la volvía a pedir
          const trasMsE = !sab && !rEval && !trasCorr && !!prev && prev.tipo === 'mini_sim' && !CAT.ESTADO.anulado(`minisim_${prev.fecha}.json`); // 2.ª revisión: mini-sim ANULADO → no
          const evMs = trasMsE ? ` La eval de hoy, con minisim_${prev.fecha}.json ya REGISTRADO y en «hechos» de _runners_estado.json (--registrar <export.json> --append + su fin real en «hechos»): node DATA/_scripts/gen_encaps_minisim.js --eval ${fila.fecha}${pasoEvalDia([fila.fecha])} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy.` : '';
          // v7.02f (revisión 6): + el cruce de gemelos de academia del chat ENCAPS («cruzados» de _qx_f2_retenidas.json): sin él, encaps_retenidas aborta
          const SYNC_GUIA0 = 'node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy', SYNC_GUIA = ` (+ gemelos «cruzados» + gen_encaps_manana) → ${SYNC_GUIA0}`;
          const evCorr = trasCorr && !rEval ? ` La eval de hoy sale de tus fallos de los pre-tests: después del registro del ${corta(prev.fecha)} y con ellos en «hechos» (_runners_estado.json), node DATA/_scripts/gen_encaps_minisim.js --eval ${fila.fecha} → su entrada eval_dia en _cifras_anexo_f1.json (las filas de sus ítems) + eval_${fila.fecha}.json en su «reactivar» y su lista de tarjetas en anki_ciegos.json (chat ENCAPS: reactivar_al_terminar + suspender_en_import) + sus gemelos de academia en _qx_f2_retenidas.json (y en «cruzados») + la eval en «hasta_hecho» → node DATA/_scripts/gen_encaps_manana.js → ${SYNC_GUIA0}.` : ''; // v7.02f (revisión 3): + reactivar y Anki · revisión 4: + gemelos y hasta_hecho
          // v6.03: si la semana ya tiene runners armados (p.ej. los re-fechados del lun 26 / mar 27-oct), --semana los re-sortearía → comandos del día
          const semanaArmada = [0, 1, 2, 3].map((k) => { const d = new Date(cmdSemana + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); })
            .some((f) => f !== fila.fecha && (fs.existsSync(path.join(BP, `banco_${f}.json`)) || fs.existsSync(path.join(BP, `eval_${f}.json`))));
          // v7.02e (revisión 2): + pasoDia = su entrada eval_dia y gen_encaps_manana.js si su --eval la pide (evCorr ya la lleva). Con él, las dos ramas «NO --semana»
          //   de abajo abrevian su cabeza («NO --semana …» sin el nombre del script; la semana armada, con su «(regla: …)» detrás de «→ deploy»): si no, la cadena
          //   eval + banco + paso pasaba de 440 en el «Ojo» del Calendar (corte.js de la v7.02: corte a 240 + 200 de un comando) y el corte la escondía entera
          //   (mié 16 y jue 17-dic, comprobado con corte.js)
          const pasoDia = pasoEvalDia(!rEval && !trasCorr && !trasMsE ? [fila.fecha] : []);
          const cmdDia = [!rEval && !trasCorr && !trasMsE && !lunes ? `--eval ${fila.fecha}` : null, `--banco ${fila.fecha}`, !rEval && !trasCorr && !trasMsE && lunes ? `--eval ${fila.fecha}` : null].filter(Boolean).map((x) => `node DATA/_scripts/gen_encaps_minisim.js ${x}`).join(' → ') + pasoDia; // v7.02e: tras la corrección, su --eval va aparte (evCorr)
          const noSem = `NO ${pasoDia ? '' : 'gen_encaps_minisim.js '}--semana ${cmdSemana}`; // v7.02e (revisión 2): ver pasoDia
          // v7.02e (revisión 2): lo mismo tras --semana (sus evals mar-jue) y tras la --eval aparte de un lunes / fin de semana
          const pasoSem = (masEval) => pasoEvalDia([...evalsDeSemana(cmdSemana), ...(masEval ? [fila.fecha] : [])]);
          if (sab) av.push(sab.nota); // v6.06 (fix): nota de reposición del carril SÁBADO
          // v6.09 (fix revisión 16-nov, datos 6): la excepción de la eval de este lunes, explícita
          const exc = !sab && excepcionLunes(fila, rEval);
          // v6.10d (fix revisión 18-nov): con el alias el lunes de plan se hace el martes real y el mini-sim del viernes de plan, el lunes real: ya no hubo fin de
          //   semana entre los dos → «de hoy» y el motivo real (antes: «de este lunes» y «generarlas exigía el fin de semana, que fue sin sesión»)
          // v6.10e (dias-1920-1): si esa «última sesión de banco» fue en realidad el pre-test de arranque que la sustituyó, el aviso lo dice
          const excDe = exc && exc.sa.tipo === 'pretest_arranque' ? `del código del banco que el pre-test de arranque del ${corta(exc.sa.fecha)} sustituyó (5Q reales que no salieron en él)` : exc ? `del ${corta(exc.sa.fecha)} (la última sesión de banco)` : '';
          if (exc) av.push(conAlias(fila.fecha) && addD(realDe(fila.fecha), -1) === realDe(exc.ms.fecha)
            ? `EXCEPCIÓN de hoy: la eval es la de ${rEval.j.codigo} ${excDe}, no las 5Q reales de los códigos que fallaste en el mini-sim del ${corta(exc.ms.fecha)} que pide la regla del día siguiente al mini-sim: el mini-sim fue el día anterior y el runner de ${rEval.j.codigo} ya estaba hecho; sus fallos quedan en el registro de ese día.`
            // v6.12: si el fin de semana REAL tras el mini-sim tuvo sesión, el motivo es solo que el runner ya estaba hecho (publicado)
            : !SIN_SESION_S1.has(addD(realDe(exc.ms.fecha), 1))
              ? `EXCEPCIÓN de ${conAlias(fila.fecha) ? 'hoy' : 'este lunes'}: la eval es la de ${rEval.j.codigo} ${excDe} (su runner ya está hecho y publicado), no las 5Q reales de los códigos que fallaste en el mini-sim del ${corta(exc.ms.fecha)} que pide la regla de los lunes. Los fallos del mini-sim ya quedaron con su regla en el registro del viernes.`
            : `EXCEPCIÓN de este lunes: la eval es la de ${rEval.j.codigo} ${excDe} (su runner ya está hecho), no las 5Q reales de los códigos que fallaste en el mini-sim del ${corta(exc.ms.fecha)} que pide la regla de los lunes: generarlas exigía el fin de semana, que fue sin sesión (viaje). Los fallos del mini-sim ya quedaron con su regla en el registro del viernes.`);
          // v6.09 (fix revisión 16-nov, joseph 6): sesión con runners y, en la misma semana, bancos sin runner → la orden de generarlos, hoy (lun 23-nov)
          if (!pendiente && !sab) {
            const pendSem = bancosSinRunner(addD(fila.fecha, 1), addD(cmdSemana, 6)); // v6.10: hasta el domingo (dom 29-nov = D9, recupera el mar 17)
            // v6.09b lote 1-quater FX1 (revisión V2): el plazo va al PRINCIPIO del aviso (el Calendar corta el aviso a 240: tras la excepción del lunes quedaba en la pos. 371)
            // v6.10j (auditoría c14, dias-clave #1): la semana del domingo de LLEGADA (dom 22-nov) dice la regla única (reglaRunnersLlegada), con su «NO --semana»
            const llS = llegadaDe(pendSem);
            // remate v6.10w (revisión cobertura): la revisión que los genera es la del SÁBADO real anterior al primero (sáb 28-nov para los del lun 30 y mar 1), no «la del domingo»
            const revRun = !pendSem.length ? null : (() => { let r = addD(realDe(pendSem[0]), -1); while (new Date(r + 'T12:00:00Z').getUTCDay() !== 6) r = addD(r, -1); return r; })();
            if (pendSem.length) av.unshift(llS ? reglaRunnersLlegada(pendSem, llS, fila.fecha) || null : `Runners del ${corta(pendSem[0])}${pendSem.length > 1 ? ` al ${corta(pendSem.at(-1))}` : ''}: si la revisión del ${corta(revRun)} no los generó, antes del ${corta(pendSem[0])}: ${cmdRunnersDias(pendSem)} (o pídeselo a Claude).`);
          }
          const pendArm = bancosSinRunner(cmdSemana, addD(cmdSemana, 4));
          const primeraPend = pendArm[0] || fila.fecha; // v6.09 (fix): con la semana armada, el plazo es la 1.ª sesión sin runner
          const llArm = pendiente && !sab && semanaArmada ? llegadaDe(pendArm) : null; // v6.10j: semana del domingo de LLEGADA (dom 22-nov)
          if (pendiente && sab) av.push(corrSab
            ? `NO --semana ${cmdSemana}: el ${corta(corrSab)} es la corrección de los pre-tests (su banco pasa a F2). Runners ANTES del ${corta(fila.fecha)}: node DATA/_scripts/gen_encaps_minisim.js --banco ${fila.fecha}${SYNC_GUIA} (la eval del sábado es el re-test de los fallos del mini-sim, sin runner propio).`
            : semanaArmada // v6.06 (fix): el sábado se arma con su semana del carril B (--semana) o solo (--eval / --banco del sábado)
            ? `NO gen_encaps_minisim.js --semana ${cmdSemana}: la semana del carril B ya tiene runners armados y los re-sortearía. Runners por generar ANTES del ${corta(fila.fecha)}: node DATA/_scripts/gen_encaps_minisim.js --banco ${fila.fecha} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy.`
            // v6.10l (auditoría c15 · vetadas-cortes #24): la cadena «--semana → sync → guía → deploy» va SEGUIDA (el Calendar la protege entera como un solo comando) y el
            //   paréntesis, detrás de «→ deploy» (antes, en medio: más de 60 caracteres entre dos comandos rompían la cadena y solo se veía el primer comando)
            : `Runners ANTES del ${corta(fila.fecha)}: node DATA/_scripts/gen_encaps_minisim.js --semana ${cmdSemana}${pasoSem(false)} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy (con el carril B lun-jue, --semana arma también el banco del sábado: banco_${fila.fecha}; la eval del sábado es el re-test de 5 fallos de la sesión anterior, sin runner propio).`);
          // v7.02e: semana de la CORRECCIÓN de los pre-tests → NO --semana (armaría el banco de esa fila, que pasa a F2, y re-sortearía): los runners del día, y la eval del
          //   día siguiente a la corrección, tras su registro. Va antes que la regla de la semana armada y sin «(regla: el …)» (el sáb 12-dic no es día de plan)
          else if (pendiente && corrSem) av.push(`${noSem}: el ${corta(corrSem)} es la corrección de los pre-tests (su banco pasa a F2). Runners ANTES del ${corta(fila.fecha)}: ${cmdDia}${SYNC_GUIA}.${evCorr}${evMs}`);
          // v6.10j (auditoría c14, dias-clave #1): banco sin runner de la semana del domingo de LLEGADA → la misma regla que el mini-sim y los bancos con runner
          //   (antes «(regla: el lun 23-nov, tras el mini-sim)», que contradecía al mini-sim y al mar 24)
          else if (llArm) av.push(reglaRunnersLlegada(pendArm, llArm, fila.fecha) || null);
          else if (pendiente) av.push(semanaArmada
            // v6.10i (remate, revisión adversarial del 18-nov): «NO --semana» va DELANTE de la receta (el Calendar corta el aviso a 240 y, detrás de la cadena
            //   de comandos, se perdía el aviso que impide re-sortear los runners de la semana)
            ? (pasoDia // v7.02e (revisión 2): con el paso de la eval_dia, la cabeza abreviada y la regla detrás de «→ deploy» (ver pasoDia)
              ? `${noSem}: la semana ya tiene runners armados y los re-sortearía. Runners por generar ANTES del ${corta(primeraPend)}: ${cmdDia} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy (regla: el ${corta(vieAnt)}, tras el mini-sim).${evMs}`
              : `${noSem}: la semana ya tiene runners armados y los re-sortearía. Runners por generar ANTES del ${corta(primeraPend)} (regla: el ${corta(vieAnt)}, tras el mini-sim): ${cmdDia} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy.${evMs}`)
            // v6.11 fase 2 (remate, revisión «textos» BAJA): la eval de un lunes / fin de semana (fallos previos) depende del registro de la sesión anterior; si esa
            //   sesión se hace DESPUÉS del plazo de --semana (D32 dom 24-ene: su anterior, el D31, es el lun 4-ene), su --eval va aparte, tras ese registro
            : (() => { const evT = (lunes || finde(fila)) && !trasCorr; // v7.02e: tras la corrección, evCorr
              // v7.02g (punto 8): tras un MINI-SIM, su --eval NUNCA en la cadena de --semana (modoEval la rechaza sin el mini-sim en «hechos»): frase aparte, y el aviso lo dice dentro del corte de 240 del Calendar
              const trasMs = !rEval && !trasCorr && !!prev && prev.tipo === 'mini_sim', msF = trasMs ? `minisim_${prev.fecha}` : null;
              const evTarde = (evT && prev && realE(prev.fecha) > realE(cmdSemana)) || trasMs;
              const cuando = trasMs ? `con ${msF}.json ya REGISTRADO y en «hechos» de _runners_estado.json (--registrar <export.json> --append + su fin real en «hechos»)` : `después del registro del ${corta(prev.fecha)} y antes de hoy`;
              return `Runners por generar ANTES del ${corta(cmdSemana)} (regla: el ${corta(vieAnt)}, ≥5 sesiones de stock${trasMs ? `; la eval de hoy NO: va aparte, tras el mini-sim del ${corta(prev.fecha)} REGISTRADO` : ''}): node DATA/_scripts/gen_encaps_minisim.js --semana ${cmdSemana}${evT && !evTarde && !rEval ? ` → node DATA/_scripts/gen_encaps_minisim.js --eval ${fila.fecha}` : ''}${pasoSem(evT && !evTarde && !rEval)} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy.${evTarde && !rEval ? ` La eval de hoy, ${cuando}: node DATA/_scripts/gen_encaps_minisim.js --eval ${fila.fecha}${pasoEvalDia([fila.fecha])} (+ gemelos «cruzados» + gen_encaps_manana) → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy.` : ''}`; })()); // v7.02e (revisión 2): + pasoSem / pasoEvalDia
          if (evCorr && !(pendiente && corrSem)) av.push(evCorr.trim()); // v7.02e: banco ya generado (u otra rama): la eval del día siguiente a la corrección, aún no
          if (evMs && !pendiente) av.unshift(evMs.trim()); // v7.02g (revisión P3-P8): banco ya armado y la eval tras el mini-sim aún no
          if (prev2 && prev2.nota) av.push(prev2.nota);
          if (rBan && (rBan.meta.avisos || []).length) av.push(...rBan.meta.avisos.map((x) => String(x).replace(/re-test con otro enfoque/g, 're-test de las mismas preguntas reales, sin la clave'))); // v6.10h: el re-test es de las MISMAS preguntas
          for (const c of [codigo, ...secCods]) if (CAT.AVISO_CODIGO[c]) av.push(CAT.AVISO_CODIGO[c]);
          if (mat.fuente !== 'drive') av.push(`${codigo} · ${subEje}: sin fichero del Drive inventariado para este sub-eje → material = ${mat.fuente === 'fichas' ? 'fichas MINSA del sub-eje + compendio del área' : 'compendio + videoclases del área (ninguna ficha MINSA del código trata este sub-eje)'}.`);
          return av.filter(Boolean).length ? { aviso: av.filter(Boolean).join(' · ') } : {};
        })()),
      };
      ses = { fecha: fila.fecha, dia: fila.dia, tipo: 'banco', codigo, subEje, secundarios: secCods, eval: rEval ? { f: rEval.f, url: rEval.url, local: rEval.local, n: rEval.n, codigo: rEval.j.codigo || null } : null, principal: rBan ? { f: rBan.f, url: rBan.url, local: rBan.local, n: rBan.n } : null, pretest: null, obsidian: obs ? obs.url : null, proyecto, ...(vP ? { vetoApp: { area: vP.area, sustituto: vP.sustituto, visto: vP.visto, motivo: vP.motivo, url: CAT.POSTEST_DRLOPEZ.url, ...(sinSus ? { sinRelleno: true } : {}) } } : {}) }; // v7.02h: + sinRelleno // revisión v7.01j: para encapsPlan.ts (vista HOY)
      if (!sab) TABLA.push({ fecha: fila.fecha, dia: fila.dia, tipo: 'BANCO', principal: `${qPri} ${codigo} · ${subEje} + ${qSec} ${secCods.join(' + ')}`, eval: evalTxt, runners: [rEval ? rEval.f : 'eval POR GENERAR', rBan ? rBan.f : 'banco POR GENERAR'].join(' + '), material: [mat1 && mat1.t, ...matSec.map((m) => m.t)].filter(Boolean).join(' · '), obs: obs ? obs.t : '—', proyecto: proyecto.t });
    }
  }
  // recursos: solo los campos de GuiaRecurso y sin URLs repetidas
  const vistos = new Set();
  g.recursos = g.recursos.filter((r) => r && !vistos.has(r.url) && vistos.add(r.url)).map((r) => ({ t: r.t, url: r.url, ...(r.min != null ? { min: r.min } : {}), ...(r.cantidad ? { cantidad: r.cantidad } : {}) }));
  // validación (misma regla que src/lib/guia.ts validarGuia) · v6.06 (fix): + la FRANJA dura 60′ (16:15–17:15 · sáb 09:30–10:30)
  const sum = g.pasos.reduce((a, p) => a + p.min, 0);
  // v6.09b (lote 1-bis G): en F1 (desde RF1.desde) cada paso con cantidad cuadra con su tiempo (reglas de la auditoría: 72 s/Q · 90 s/Q con corrección
  //   inmediata · corrección 0,85′/Q; OK si necesario / asignado ∈ [0,85; 1,15]) y el rótulo dice la cantidad que el paso pide
  // v6.11 (pendiente 23.2): con un TEST CIEGO detrás de la eval (pre-test · mini-sim) la eval no lleva solución (1,2′/Q) y la corrección del test suma la de la
  //   eval (0,4′/Q); y los pasos lo dicen: «Empezar» del test al salir de la eval · eval sin «Terminar y corregir» · corrección «… y de la eval»
  const pEv = g.pasos.find((p) => /^EVAL ANCLADA · /.test(p.que));
  // v7.02e: la CORRECCIÓN de los pre-tests (guiaCorreccion) también: su eval va ciega y sin solución (6′) y se corrige en un paso «Corrección del pre-test … y de la eval»
  const ciego = !!pEv && (g.pasos.some((p) => /^(PRE-TEST DE ARRANQUE parte|MINI-SIMULACRO)/.test(p.que)) || ses.tipo === 'correccion');
  const nEv = pEv && /^EVAL ANCLADA · (\d+)Q/.test(pEv.que) ? +/^EVAL ANCLADA · (\d+)Q/.exec(pEv.que)[1] : 5;
  if (ciego && (!/se corrige después del/.test(pEv.como) || !g.pasos.some((p) => /^Corrección .* y de la eval/.test(p.que))
    || (/Terminar y corregir/.test(pEv.como) && !/«Empezar» del /.test(g.pasos[0].como)))) aborta(`D${fila.dia} ${fila.fecha}: día de test ciego sin la regla de la eval (sin corregir hasta después del test · «Empezar» del test al salir de ella · corrección «… y de la eval»)`);
  if (!sab && fila.fecha >= RF1.desde) {
    for (const p of g.pasos) {
      let m, need = null;
      if ((m = /^EVAL ANCLADA · (\d+)Q/.exec(p.que))) need = +m[1] * 1.2 + (ciego ? 0 : +m[1] * 0.4);
      else if ((m = /^BANCO DEL DÍA · (\d+)Q (?:CIEGAS|\((?:\d+ )?CIEGAS \+ (?:\d+ de )?REPASO[:)])/.exec(p.que))) need = +m[1] * 1.5; // v7.01j: + «20Q (16 CIEGAS + 4 de REPASO»
      else if ((m = /^SECUNDARIO de cola larga · (\d+)Q/.exec(p.que))) need = +m[1] * 1.5;
      else if ((m = /^(?:MINI-SIMULACRO|PRE-TEST DE ARRANQUE parte \d\/\d ·) (\d+)Q/.exec(p.que))) need = +m[1] * 1.2;
      else if (/^Corrección: cada fallo y cada «dudosa»/.test(p.que)) need = 25 * 0.85;
      else if (/^Corrección del pre-test/.test(p.que)) need = 20 * 0.85 + (/ y de la eval/.test(p.que) ? nEv * 0.4 : 0);
      else if (/^(BANCO DEL DÍA|SECUNDARIO de cola larga)/.test(p.que)) aborta(`D${fila.dia} ${fila.fecha}: «${p.que.slice(0, 60)}…» sin una cantidad fija de preguntas (16-20Q / 4-5Q)`);
      if (need != null && (need / p.min < 0.85 || need / p.min > 1.15)) aborta(`D${fila.dia} ${fila.fecha}: «${p.que.slice(0, 60)}…» pide ${need.toFixed(1)}′ en ${p.min}′ (ratio ${(need / p.min).toFixed(2)} fuera de 0,85-1,15)`);
    }
  }
  const mf = (/^(\d{2}):(\d{2})–(\d{2}):(\d{2})$/.exec(g.franja) || []).slice(1).map(Number);
  const durFranja = mf.length === 4 ? (mf[2] * 60 + mf[3]) - (mf[0] * 60 + mf[1]) : NaN;
  if (sum !== 60 || g.totalMin !== 60 || durFranja !== 60) aborta(`D${fila.dia} ${fila.fecha}: Σ pasos ${sum} · totalMin ${g.totalMin} · franja «${g.franja}» (${durFranja}′) ≠ 60`);
  g.pasos.forEach((p, i) => { if (!Number.isInteger(p.min) || p.min < 1 || !p.que || !p.como) aborta(`D${fila.dia} paso ${i + 1} incompleto`); if (p.enlace && !/^(https?:|file:|obsidian:)/.test(p.enlace.url)) aborta(`D${fila.dia} paso ${i + 1}: enlace no válido`); });
  g.recursos.forEach((r, i) => { if (!/^(https?:|file:|obsidian:)/.test(r.url)) aborta(`D${fila.dia} recurso ${i + 1}: URL no válida`); });
  return { g, ses };
}
for (const fila of FILAS) { const { g, ses } = construirGuia(fila); GUIA[fila.fecha] = g; SES[fila.fecha] = ses; }
let MANANA_DESFASADA = null; // ronda c40 (remate): encapsManana.ts generado con otros runners ciegos que los de BANCO_PROPIO
let PIZ_L = new Map(); // v7.02e (revisión 2): líneas de la pizarra por bloque (CAT.PIZARRA.lineas) → las del carril sábado se ponen tras construir GUIA_SAB
const PIZ16 = new Map(); // v7.01e: fecha → línea de la pizarra al principio del aviso de su 16:15 (la línea «reactiva» va detrás)
// v6.11 · ronda c40 (ítem 36a, chat ENCAPS · PIZARRA FÍSICA = fuga): la hora de las 16:15 que es el PRIMER bloque ENCAPS de su día real (ese día no hay mañana
//   ENCAPS) lleva al principio de su aviso la línea de la pizarra (encaps_guia_catalogo.PIZARRA): «Pizarra tapada entera hasta …» con un runner ciego pendiente
//   (ese día o en los 2 días reales siguientes); «Pizarra: ya puedes destaparla.» si es el primer bloque tras un runner y ya no queda ninguno. Los demás bloques
//   del día salen de _encaps_manana_v607.json (mañana 07:15 y 18:00 · sábado en vivo · domingo); gen_encaps_manana.js lo comprueba con todos los bloques reales.
//   Ronda c42 (ítem 39): en F1, sin ventana (PIZARRA.hasta) y con el número y la franja del runner (PIZARRA.tapa).
//   Ronda c44 (ítem 41): + los mini-sims de F1 programados sin runner (PIZARRA.conProgramados): tapada hasta el último de F1 aunque aún no tenga JSON.
{
  const FRV = require('./gen_fechas_v6');
  const JM = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA', 'ENCAPS', '_encaps_manana_v607.json'), 'utf8'));
  const realO = (f) => FRV.ordenRealDe(f, F6, 'encaps');
  const bloques = [
    ...JM.mananas.flatMap((m) => [{ key: `am ${m.fecha}`, real: realO(m.fecha), ini: '07:15' }, { key: `18 ${m.fecha}`, real: realO(m.fecha), ini: '18:00' }]),
    ...JM.sabados.filter((s) => s.vivo && !s.sin_sesion).map((s) => ({ key: `sab ${s.fecha}`, real: s.fecha, ini: '14:45' })),
    ...JM.domingos.filter((d) => d.modo !== 'sin_sesion').map((d) => ({ key: `dom ${d.fecha}`, real: d.fecha, ini: '07:15' })),
    // v7.00c (lun 30-nov-2026): la hora real de las 16:15 = PIZARRA.ini16De (bloque movido de corrida_s1.extra o, desde la v7.00c, del REPARTO del fin de semana:
    //   el mini-sim 1/3 del vie 4 va el sáb 5 a las 04:15, el primer bloque ENCAPS de ese día, y lleva la línea de la pizarra)
    ...FILAS.map((r) => { const real = realO(r.fecha); return { key: `16 ${r.fecha}`, real, ini: CAT.PIZARRA.ini16De(r.fecha, real, F6, FRV) }; }),
    // v7.02e (revisión 2): + el CARRIL SÁBADO de F1 (GS: sáb 12, 19, 26-dic y 2-ene; los de la intensiva, después del pre-test, los quita PIZARRA.cubre) por su día
    //   real y la hora de inicio de su franja (SABADOS: la de su guía). El sáb 26-dic (14:45) y el sáb 2-ene (04:45) es el único bloque ENCAPS del día y no llevaba
    //   la línea. La línea se le pone a su guía cuando existe (GUIA_SAB, más abajo: PIZ_L) · gen_encaps_manana.js mete los mismos bloques con la misma clave
    ...Object.values(SABADOS).map((s) => ({ key: `gs ${s.fecha}`, real: realO(s.fecha), ini: s.ini })),
  ].filter((b) => CAT.PIZARRA.cubre(b.real, F6)); // F1 + transición + semana 1 de la intensiva hasta el pre-test (después manda el SQL de la intensiva)
  const RUN = CAT.PIZARRA.runners(BP, F6, FRV);
  const L = CAT.PIZARRA.lineas(CAT.PIZARRA.conProgramados(RUN, F6, FRV), bloques, corta); // remate c42: + el pre-test 2026-II aunque aún no tenga JSON · ronda c44: + los mini-sims de F1 programados sin runner
  PIZ_L = L; // v7.02e (revisión 2): las del carril sábado (claves «gs <fecha>») se ponen cuando existe GUIA_SAB
  // ronda c40 (remate): las líneas de las mañanas y de las 18:00, el filtro de cifras y el «HOY NO» los pone gen_encaps_manana.js con los mismos runners
  //   (ENCAPS_MANANA_META.runnersCiegos): si encapsManana.ts se generó con otros (un runner ciego nuevo), se avisa al final y sale con código 1
  const mm = /"runnersCiegos": (\[[^\]]*\])/.exec(fs.readFileSync(path.join(ROOT, 'src', 'lib', 'encapsManana.ts'), 'utf8'));
  const ya = mm ? JSON.stringify(JSON.parse(mm[1]).sort()) : null, ahora = JSON.stringify(RUN.map((x) => x.f).sort());
  if (ya !== ahora) MANANA_DESFASADA = `src/lib/encapsManana.ts se generó con otros runners ciegos (${ya || 'sin lista'} → ${ahora}): corre ahora node DATA/_scripts/gen_encaps_manana.js (pizarra de las mañanas y de las 18:00, filtro de cifras, «HOY NO»)`;
  // v7.02f (revisión 7): + la huella de _qx_f2_retenidas.json (las listas «sáltate» de DR LOPEZ / Qx F2 y los ⛔ de Theomed de las mañanas): un cruce de gemelos
  //   hecho después de gen_encaps_manana.js dejaba las mañanas con la lista vieja. Revisión 8: la huella solo cuenta lo que cambia esas listas (sin «cruzados»
  //   ni _doc / _meta) y las cadenas de runners dicen «(+ gemelos «cruzados» + gen_encaps_manana)», así que seguidas al pie de la letra no dan ✗
  else { const mh = /"retenidasHuella": "([0-9a-f]+)"/.exec(fs.readFileSync(path.join(ROOT, 'src', 'lib', 'encapsManana.ts'), 'utf8')), hu = RETM.huella;
    if (!mh || mh[1] !== hu) MANANA_DESFASADA = `src/lib/encapsManana.ts se generó con otro _qx_f2_retenidas.json o _runners_estado.json (huella ${mh ? mh[1] : 'sin huella'} → ${hu}: ¿cruce de gemelos nuevo?): corre ahora node DATA/_scripts/gen_encaps_manana.js (listas «sáltate» de DR LOPEZ / Qx F2 y ⛔ de Theomed de las mañanas) y después esta guía`; }
  for (const fila of FILAS) { const l = L.get(`16 ${fila.fecha}`), g = GUIA[fila.fecha]; if (l) { g.aviso = `${l.texto}${g.aviso ? ` ${g.aviso}` : ''}`; PIZ16.set(fila.fecha, l.texto); } } // v7.01e: + PIZ16 (la línea «reactiva» va detrás)
}
// ── v7.02f (revisión de la v7.02e, punto 5): una eval ANULADA (_runners_estado.json) de un día de plan ya no se presenta como por hacer: su paso lo dice y
//    pierde el enlace, y el arranque, el plan B y los recursos ya no la abren (eval_2026-12-09 y eval_2026-12-10, días de plan ya pasados)
// v7.14 (lun 28-dic-2026, orden de Joseph: todo empieza el mar 29): la eval del mar 29-dic repasaba el banco I-4, que ahora va el mié 30-dic → pasa a más adelante
//    (_runners_estado.json › programados) y su paso lleva 5 fallos del mini-sim 1/3 de esa madrugada
const EVAL_CAMBIADA = { '2026-12-29': { que: 'EVAL ANCLADA · 5Q que fallaste en el mini-sim 1/3 de las 13:00, otra vez', como: 'El chat ENCAPS las carga en la página del día en cuanto registra tu mini-sim. De memoria y sin material: 72 s/Q (6′) + 2′ para leer la solución de cada fallo. No cuentan en el % ciego. Si a las 16:17 no están, empieza ya el pre-test.' } };
for (const fila of FILAS) {
  const s0 = SES[fila.fecha], g = GUIA[fila.fecha], mov = EVAL_CAMBIADA[fila.fecha];
  if (!s0 || !g || !s0.eval || !(mov || CAT.ESTADO.anulado(s0.eval.f))) continue;
  const f = s0.eval.f, p = g.pasos.find((x) => typeof x.que === 'string' && /^EVAL ANCLADA · /.test(x.que));
  if (!p) aborta(`${fila.fecha}: la eval ${f} está ANULADA y su guía no tiene paso «EVAL ANCLADA»`);
  p.que = mov ? mov.que : `${p.que} · ANULADA`;
  p.como = mov ? mov.como : `Esta eval está ANULADA en DATA/ENCAPS/_runners_estado.json (no se hace ni se publica): no la abras; estos ${p.min}′ quedan libres.`;
  delete p.enlace;
  for (const x of g.pasos) if (typeof x.que === 'string') x.que = x.que.replace(`abre ${f} + `, 'abre ');
  if (typeof g.planB === 'string') g.planB = g.planB.replace(` y ${s0.eval.local}`, '');
  if (Array.isArray(g.recursos)) g.recursos = g.recursos.filter((r) => r.t !== `Eval ${f}`);
  // v7.02f (revisión 2): ni el enlace del arranque, ni el registro, ni el «hecho», ni el botón «Eval ↗» / el ítem m_eval de la app (SES.eval) la piden ya
  const pr = s0.principal;
  for (const x of g.pasos) if (x.enlace && x.enlace.t === f) { if (pr && (pr.url || pr.local)) x.enlace = { t: pr.f, url: pr.url || pr.local }; else delete x.enlace; }
  // v7.02f (revisión 3): el «qué» del registro («banco (…) y eval (5Q), cada uno por UNA vía») y los plurales que quedan con un solo runner
  for (const x of g.pasos) if (typeof x.que === 'string') x.que = x.que.replace(/ y eval \(\d+Q\), cada uno por UNA vía/, ', por UNA vía').replace(/ y eval( MIX)? \(\d+Q\), solo por PC/, ', solo por PC'); // revisión del lote A: + el «qué» nuevo con runner
  for (const x of g.pasos) if (typeof x.como === 'string') x.como = x.como.replace(REG_2, REG_1).replace('Con (b), cada CIERRE', 'Con (b), el CIERRE').replace('(guardan las preguntas', '(guarda las preguntas').replace(/ \+ CIERRE «Eval anclada» con el código [^ ·]+/, '').replace(' → node DATA/_scripts/gen_encaps_minisim.js --registrar "<JSON de la eval>" --append', '').replace('«Descargar .json» en los 2 runners', '«Descargar .json» en el runner');
  if (typeof g.hecho === 'string') g.hecho = g.hecho.replace(/^Eval \d+\/\d+ \+ /, '').replace('banco y eval registrados', 'banco registrado').replace('(cada uno por UNA vía', '(por UNA vía');
  const resto = [...g.pasos.flatMap((x) => [x.que, x.como, x.enlace && x.enlace.t]), g.hecho, g.planB].filter((t) => typeof t === 'string' && t !== p.que && t !== p.como && (t.includes(f) || /«Eval anclada»|JSON de la eval|^Eval \d|\by eval \(\d+Q\)|cada uno por UNA vía|los 2 runners|en cada runner|cada CIERRE/.test(t)));
  if (resto.length) aborta(`${fila.fecha}: la eval ${f} está ANULADA y su guía aún la pide: «${resto[0].slice(0, 160)}…» (ajusta el post-pass de las evals anuladas)`);
  s0.eval = null;
}
// ── v7.02g (punto 3): una eval anclada que RE-TESTEA (o se ancla a) un runner aún sin «hechos» (_runners_estado.json: pendiente o «hasta_hecho» sin hacer)
//    queda BLOQUEADA: su paso lo dice al principio, pierde el enlace y el arranque / plan B / recursos no la abren; la app (evalBloqueadaEncaps) quita
//    «Eval ↗» y la url de m_eval. Sale sola: registrar ese runner + AÑADIRLO a «hechos» → gen_encaps_guia.js → deploy. Fuera: las PENDIENTES (eval_07/08:
//    las ordena la corrección CORR16, y la eval_08 re-testea el pre-test 1/2 a propósito antes de corregirlo), las anuladas, las hechas y las sustituidas
// v7.14: el banco de las 16:15 del lun 28-dic va el mié 30-dic, de 14:15 a 15:15 (el lun 28 no se avanzó)
{
  const g = GUIA['2026-12-28'];
  if (g) { g.titulo = 'D5 · BANCO I-4 → mié 30-dic, 14:15'; g.aviso = 'El lun 28-dic no se avanzó: este banco va el mié 30-dic, de 14:15 a 15:15, en la página de ese día. Hoy no hagas nada de esta sesión.'; }
}
// v7.15 (mar 29-dic, orden de Joseph: el día empieza a las 13:00): a las 16:15 van el pre-test 2/2 y la eval de vacunas (el banco IV-1 comparte tema con 5 de sus
//    preguntas → mié 30-dic, 04:15, detrás) y la Directiva 046
{
  const g = GUIA['2026-12-29'], s = SES['2026-12-29'], BPW = 'https://joseph-md-app.vercel.app/encaps/bp/';
  if (g && s) {
    const ev = g.pasos.find((x) => /^EVAL ANCLADA · /.test(x.que)); if (!ev) aborta('v7.15: el mar 29-dic no tenía «EVAL ANCLADA»');
    g.titulo = 'D6 · PRE-TEST 2/2 + EVAL DE VACUNAS + Directiva 046 (el BANCO IV-1 → mié 30-dic, 04:15)';
    g.pasos = [{ min: 2, que: 'Arranque: móvil en silencio y nada de material abierto', como: 'Los tests están en la página del día (su enlace, en el evento del Calendar); se guardan solos.' }, ev,
      { min: 30, que: 'PRE-TEST 2/2 · 20 preguntas reales a ciegas (pretest_arranque_2026-12-08)', como: '24′ a 72 s/Q, sin buscar y con tu seguridad en cada una. Los 6′ finales, para leer solo las que fallaste.', enlace: { t: 'Plan B · Pre-test 2/2', url: `${BPW}pretest_arranque_2026-12-08.html` } },
      { min: 10, que: 'EVAL DE VACUNAS · 5 preguntas reales (eval_2026-12-08)', como: '72 s/Q (6′) + 4′ para leer el solucionario. No cuentan en el % ciego: son del pre-test que ya hiciste.', enlace: { t: 'Plan B · Eval', url: `${BPW}eval_2026-12-08.html` } },
      { min: 7, que: 'NORMA DEL DÍA · Directiva 046: qué se notifica, a quién y en qué plazo', como: 'Theoesencial de SP, p. 57-61 (enlaces en la página del día). Tapa la columna y di el tipo de notificación de cada evento.' },
      { min: 3, que: 'Cierre: escribe «listo» en el chat ENCAPS', como: 'Él registra los tests, hace las tarjetas y prepara el repaso de mañana.' }];
    g.aviso = 'El banco IV-1 va el mié 30-dic a las 04:15, después del pre-test: comparten tema.'; g.hecho = 'el pre-test 2/2 y la eval de vacunas terminados, y la Directiva 046 leída';
    g.recursos = [{ t: 'Plan B · Pre-test 2/2', url: `${BPW}pretest_arranque_2026-12-08.html`, cantidad: '20Q' }]; delete g.planB;
    s.principal = { f: 'pretest_arranque_2026-12-08', url: `${BPW}pretest_arranque_2026-12-08.html`, local: 'file:///D:/joseph-md-app/DATA/ENCAPS/BANCO_PROPIO/pretest_arranque_2026-12-08.html', n: 20 }; delete s.vetoApp;
  }
}
const RUN_RE_EB = /^(banco|minisim|pretest_arranque|eval)_\d{4}-\d\d-\d\d\.json$/;
function previosDeEval(j, fEval) {
  const sa = (j._meta && j._meta.sesion_anterior) || {};
  const ancla = [...(Array.isArray(sa.anclada_a) ? sa.anclada_a : []), ...(sa.tipo === 'pretest_arranque' && sa.archivo ? [sa.archivo] : []),
    ...(sa.fecha && sa.tipo === 'mini_sim' ? [`minisim_${sa.fecha}`] : []), ...(sa.fecha && sa.tipo === 'banqueo1h' ? [`banco_${sa.fecha}`] : [])].map((f) => CAT.ESTADO.norm(f));
  const re = new Set((j.items || []).filter((x) => x.retest).map((x) => x.id)), out = [];
  for (const f of fs.readdirSync(BP).filter((x) => RUN_RE_EB.test(x) && x !== CAT.ESTADO.norm(fEval)).sort()) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(BP, f), 'utf8')); } catch (e) { continue; }
    if ((d._meta && d._meta.sustituido_por) || !d.fecha || d.fecha >= j.fecha) continue;
    const n = (d.items || []).filter((x) => re.has(x.id)).length;
    if (n || ancla.includes(f)) out.push({ f, n, plan: d.fecha });
  }
  return out;
}
const EVAL_BLOQUEADA = (() => {
  const o = {};
  for (const n of fs.readdirSync(BP).filter((x) => /^eval_\d{4}-\d\d-\d\d\.json$/.test(x)).sort()) {
    if (CAT.ESTADO.anulado(n) || CAT.ESTADO.finReal(n) || CAT.ESTADO.pendiente(n)) continue;
    let j; try { j = JSON.parse(fs.readFileSync(path.join(BP, n), 'utf8')); } catch (e) { continue; }
    if (j._meta && j._meta.sustituido_por) continue;
    const falta = previosDeEval(j, n).filter((p) => CAT.ESTADO.retiene(p.f));
    if (!falta.length) continue;
    const k = n.replace(/\.json$/, '');
    o[k] = { fecha: j.fecha, eval: k, previo: falta.map((p) => p.f.replace(/\.json$/, '')), previoPlan: falta.map((p) => p.plan), n: falta.reduce((a, p) => a + p.n, 0) };
  }
  return o;
})();
for (const fila of FILAS) {
  const s0 = SES[fila.fecha], g = GUIA[fila.fecha];
  if (!s0 || !g || !s0.eval || s0.tipo === 'correccion') continue;
  const b = EVAL_BLOQUEADA[s0.eval.f]; if (!b) continue;
  const f = s0.eval.f, p = g.pasos.find((x) => typeof x.que === 'string' && /^EVAL ANCLADA · /.test(x.que));
  if (!p) aborta(`${fila.fecha}: la eval ${f} está BLOQUEADA y su guía no tiene paso «EVAL ANCLADA»`);
  const prevTxt = b.previo.map((x, i) => `${x} (${corta(b.previoPlan[i])})`).join(' + ');
  p.que = p.que.replace(/^EVAL ANCLADA · (\d+Q)/, (m0, nq) => `EVAL ANCLADA · ${nq} ⛔ BLOQUEADA hasta registrar ${b.previo.join(' + ')}`); // dentro de los 150 del Calendar; «^EVAL ANCLADA · (\d+)Q» sigue valiendo
  p.como = `BLOQUEADA hasta que ${prevTxt} esté en «hechos» de DATA/ENCAPS/_runners_estado.json${b.n ? ` (re-testea ${b.n} de sus preguntas)` : ''}: no la abras ni mires su solución. Sale aquí cuando ese runner esté registrado (--registrar … --append), en «hechos» y desplegado; si no se hizo, avisa al chat ENCAPS y estos ${p.min}′ quedan libres.`;
  delete p.enlace;
  const a0 = g.pasos[0];
  if (a0 && typeof a0.que === 'string' && a0.que.includes(`abre ${f} + `)) a0.que = a0.que.replace(`abre ${f} + `, 'abre ').replace(', móvil en silencio', ` (${f} BLOQUEADA hasta registrar ${b.previo.join(' + ')}), móvil en silencio`);
  const pr = s0.principal;
  for (const x of g.pasos) if (x.enlace && x.enlace.t === f) { if (pr && (pr.url || pr.local)) x.enlace = { t: pr.f, url: pr.url || pr.local }; else delete x.enlace; }
  if (typeof g.planB === 'string') g.planB = g.planB.replace(` y ${s0.eval.local}`, '');
  if (Array.isArray(g.recursos)) g.recursos = g.recursos.filter((r) => r.t !== `Eval ${f}`);
  // v7.02g (revisión P3-P8): el «hecho» y el paso Registro no exigen la eval BLOQUEADA (como el post-pass de las ANULADAS)
  if (typeof g.hecho === 'string') g.hecho = g.hecho.replace(/^Eval (\d+\/\d+) \+ /, 'Eval $1 (solo si salió desbloqueada) + ').replace('banco y eval registrados', 'banco y eval (si salió desbloqueada) registrados'); // 3.ª revisión: + la cola
  const pRg = g.pasos.find((x) => typeof x.que === 'string' && /^Registro/.test(x.que));
  // v7.02h-B1 (chat de plan 13-dic): con la eval BLOQUEADA el registro es SOLO el banco y el aviso va DELANTE (al final quedaba a ~600 caracteres, fuera del corte
  //   de 110): el «qué» dice solo «banco» y el «cómo» arranca por el aviso, con la instrucción de un solo runner (REG_1)
  // revisión del lote A: el aviso corto («… BLOQUEADA: solo el banco.») delante y la instrucción enseguida (los 110 del Calendar); el detalle, al final y condicional
  //   (la eval puede salir desbloqueada en el día: el «hecho» lo dice). Guarda: nada de la eval en el «cómo» (2 runners, su JSON, su CIERRE con código)
  if (pRg && typeof pRg.que === 'string') pRg.que = pRg.que.replace(/^Registro: banco \(([^)]*)\) y eval( MIX)? \(\d+Q\)(, cada uno por UNA vía)?/, `Registro: SOLO el banco ($1; ${f} BLOQUEADA)`).replace(/ · (QX|DR LOPEZ): fallos → nota del código$/, ''); // ≤150: esa nota ya la dice el «cómo»
  if (pRg && typeof pRg.como === 'string') pRg.como = `Solo el banco (eval BLOQUEADA): ${pRg.como.replace(/^Solo por PC: /, '').replace(REG_2, REG_1).replace(' El runner de la eval sale tras registrar la sesión anterior; sin él, la eval no se hace.', '')} Mientras la eval siga BLOQUEADA, ni su JSON ni su CIERRE; si sale desbloqueada hoy, su JSON va igual, al chat ENCAPS.`;
  if (pRg && (!/^Registro: SOLO el banco/.test(pRg.que) || pRg.que.length > 150 || !(pRg.como.indexOf('avisa en el chat ENCAPS') >= 0 && pRg.como.indexOf('avisa en el chat ENCAPS') + 23 <= 110) || pRg.como.includes(REG_2) || /en los 2 runners|<JSON de la eval>|CIERRE «Eval anclada» con el código/.test(pRg.como))) aborta(`${fila.fecha}: la eval ${f} está BLOQUEADA y su paso Registro aún pide la eval (o su «qué» pasa de 150): «${pRg.que.slice(0, 160)}»`);
  const resto = [...g.pasos.flatMap((x) => [x.enlace && x.enlace.url, x.que]), g.planB, ...(g.recursos || []).map((r) => r.url)].filter((t) => typeof t === 'string' && (t.includes(`${f}.html`) || t.includes(`abre ${f}`)));
  if (resto.length) aborta(`${fila.fecha}: la eval ${f} está BLOQUEADA y su guía aún la abre: «${resto[0].slice(0, 120)}»`);
  // s0.eval se CONSERVA (la app pinta el bloqueo con evalBloqueadaEncaps)
}

// ── v7.01e (sáb 5-dic-2026, chat ENCAPS): REACTIVAR. Las tarjetas de ENCAPS::Cifras que dan pista de un runner ciego están suspendidas en Anki; las de cada runner las
//   reactiva el chat ENCAPS cuando Joseph termina la sesión de las 16:15 de ese runner y le escribe «reactiva». Dato: DATA/ENCAPS/_cifras_anexo_f1.json › reactivar
//   (ficheros de BANCO_PROPIO). Cada uno tiene que ser el principal o la eval de una sesión de F1 (FILAS) que va a las 16:15 de su día real (PIZARRA.ini16De; no
//   una sesión movida a otra hora ni al carril del sábado), o el script aborta. La guía de esa sesión lleva en su AVISO (el «Ojo» del Calendar, que lo corta a
//   240) la línea REACTIVA: al final si el aviso con ella cabe en 240; si no, al principio (detrás de la línea de la pizarra, que va siempre primera): nunca cortada.
const REACTIVA = 'Al terminar (con Anki abierto): escribe «reactiva» en el chat ENCAPS.', OJO_MAX = 240, REACT_RES = [], REACT_LISTA = [];
{
  let j = null;
  try { j = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA', 'ENCAPS', '_cifras_anexo_f1.json'), 'utf8')); } catch (e) { aborta(`DATA/ENCAPS/_cifras_anexo_f1.json ilegible (${e.message}): sin él, las sesiones de las 16:15 no dicen cuándo reactivar las tarjetas suspendidas`); }
  const lista0 = j.reactivar == null ? [] : j.reactivar;
  if (!Array.isArray(lista0)) aborta('_cifras_anexo_f1.json: «reactivar» no es una lista de runners de BANCO_PROPIO');
  // v7.02g: «reactivar» EFECTIVO = la lista ∪ toda eval de eval_dia con filas (no anulada, no sustituida). Sin filtrar por «hechos» (como la lista: la línea
  //   «reactiva» no desaparece de la guía de su día al apuntar su fin real). Las implícitas no abortan (⚠); su lista de Anki la sigue poniendo el chat ENCAPS
  const sust = (f) => { try { const x = JSON.parse(fs.readFileSync(path.join(BP, f), 'utf8')); return !!(x && x._meta && x._meta.sustituido_por); } catch (e) { return true; } };
  const IMPL = [...EVAL_DIA.filas].filter(([f, fl]) => fl.length && /^eval_\d{4}-\d\d-\d\d\.json$/.test(f) && !lista0.includes(f) && !CAT.ESTADO.anulado(f) && !sust(f)).map(([f]) => f).sort();
  const lista = [...lista0, ...IMPL];
  REACT_LISTA.push(...lista);
  const FRV = require('./gen_fechas_v6'), vistas = new Map();
  for (const r of lista) {
    const impl = IMPL.includes(r);
    if (typeof r !== 'string' || !/^[a-z_]+_\d{4}-\d\d-\d\d\.json$/.test(r)) aborta(`_cifras_anexo_f1.json › reactivar: «${r}» no es el fichero de un runner (<tipo>_AAAA-MM-DD.json)`);
    let x = null;
    try { x = JSON.parse(fs.readFileSync(path.join(BP, r), 'utf8')); } catch (e) { aborta(`_cifras_anexo_f1.json › reactivar: el runner «${r}» no existe en DATA/ENCAPS/BANCO_PROPIO o es ilegible (${e.message})`); }
    if (x && x._meta && x._meta.sustituido_por) aborta(`_cifras_anexo_f1.json › reactivar: el runner «${r}» está sustituido (por ${x._meta.sustituido_por})`);
    const f0 = r.replace(/\.json$/, '');
    // v7.02e (_runners_estado.json · D11 del chat ENCAPS): ANULADO → ninguna sesión (se anota) · manda la sesión de CORRECCIÓN que lo lleva (su eval o ses.corrige) ·
    //   PENDIENTE sin ella → ninguna sesión (se anota; sus tarjetas siguen suspendidas) · fuera de las listas (o hecho sin corrección), la regla de siempre
    if (CAT.ESTADO.anulado(r)) { REACT_RES.push(`${r}: ANULADO, sin sesión de las 16:15 (no lleva línea «reactiva»; v7.02f: si un import ya suspendió sus tarjetas, «node reactivar_v701.js ${f0}» reactiva las que ningún otro runner retenga)`); continue; }
    // v7.02e (revisión robustez[3]): HECHO en F2 (fin real desde la intensiva) → su sesión de F1 (la de su fecha de plan) ya pasó y no es donde se hizo: no se le pega
    //   la línea; aviso (sin abortar): va en su fila del SQL de la intensiva, que no tiene guía local
    const hF2 = CAT.ESTADO.finReal(r);
    if (hF2 && hF2.real >= F6.encaps.intensiva_desde) { REACT_RES.push(`⚠ ${r}: hecho el ${hF2.real} ${hF2.fin} en F2 → su fila del SQL de la intensiva debe llevar «reactiva» (no hay guía local)`); continue; }
    const fila = FILAS.find((y) => SES[y.fecha] && SES[y.fecha].tipo === 'correccion' && [SES[y.fecha].eval, ...(SES[y.fecha].corrige || [])].some((z) => z && z.f === f0))
      || (CAT.ESTADO.pendiente(r) ? null : FILAS.find((y) => SES[y.fecha] && [SES[y.fecha].principal, SES[y.fecha].eval].some((z) => z && z.f === f0)));
    if (!fila && CAT.ESTADO.pendiente(r)) { REACT_RES.push(`${r}: PENDIENTE sin sesión de las 16:15 (${CAT.ESTADO.programado(r) || 'sin programar'}): sus tarjetas siguen suspendidas`); continue; }
    if (!fila && impl) { REACT_RES.push(`⚠ ${r} (reactivar implícito, eval_dia con filas): no es el principal ni la eval de ninguna sesión de F1: sin línea «reactiva»`); continue; }
    if (!fila) aborta(`_cifras_anexo_f1.json › reactivar: «${r}» no es el principal ni la eval de ninguna sesión de F1 (encapsGuia.ts)`);
    const g = GUIA[fila.fecha], real = FRV.ordenRealDe(fila.fecha, F6, 'encaps'), ini = CAT.PIZARRA.ini16De(fila.fecha, real, F6, FRV);
    // v7.02e (D11): una hora real fuera de las 16:15 (bloque movido, reparto del fin de semana) ya no aborta: se avisa y la línea va igual en el aviso de su sesión
    if (ini !== '16:15' || !/^16:15–/.test(g.franja)) REACT_RES.push(`⚠ ${r} (D${fila.dia} ${fila.fecha}): su sesión no va a las 16:15 (día real ${real} a las ${ini}; franja ${g.franja}); la línea «reactiva» va igual en su aviso`);
    // v7.02e (D11): varios runners de la misma sesión (la corrección de las 16:15) → UNA línea «reactiva»; el resumen los nombra uno a uno (antes abortaba)
    if (vistas.has(fila.fecha)) { REACT_RES.push(`D${fila.dia} ${fila.fecha} ${g.franja} (${r}: la misma línea que ${vistas.get(fila.fecha)})`); continue; }
    vistas.set(fila.fecha, r);
    const av = g.aviso || '', piz = PIZ16.get(fila.fecha) || '';
    if (av.includes(REACTIVA)) aborta(`D${fila.dia} ${fila.fecha}: el aviso ya lleva la línea «reactiva»`);
    if (piz && !av.startsWith(piz)) aborta(`D${fila.dia} ${fila.fecha}: el aviso no empieza por la línea de la pizarra («${piz}»)`);
    const alFinal = av ? `${av}${/[.!?»]$/.test(av) ? ' ' : ' · '}${REACTIVA}` : REACTIVA;
    g.aviso = alFinal.length <= OJO_MAX ? alFinal : [piz, REACTIVA, av.slice(piz.length).trim()].filter(Boolean).join(' ');
    const i = g.aviso.indexOf(REACTIVA);
    if (i < 0 || i + REACTIVA.length > OJO_MAX) aborta(`D${fila.dia} ${fila.fecha}: la línea «reactiva» queda más allá de los ${OJO_MAX} del «Ojo» del Calendar`);
    REACT_RES.push(`D${fila.dia} ${fila.fecha} ${g.franja} (${r}: ${alFinal.length <= OJO_MAX ? 'al final' : 'al principio'} del aviso)`);
    if (impl) REACT_RES.push(`⚠ ${r}: entró sola en «reactivar» (v7.02g): su lista de tarjetas en anki_ciegos.json › plan_v701.reactivar_al_terminar + suspender_en_import la pone el chat ENCAPS (si no, sus tarjetas de ENCAPS::Cifras no están suspendidas)`);
  }
}

// ── v6.06 (fix) · GUÍA DEL CARRIL SÁBADO (09:30–10:30): las 5 sesiones F1 que pasaron al carril SÁBADO de la intensiva (sáb 9, 16, 23, 30-ene
//    y 6-feb = fila mant. 44, 45, 46, 47 y 40 de la F1 v6.05) habían perdido su guía «qué · cuánto · cómo» (en la v6.05 tenían su GuiaBloque de
//    60′ con 5-7 pasos). Misma receta que en F1 (construirGuia) con la franja, el rótulo, la eval y el cierre del sábado + nota de reposición +
//    runner del SÁBADO si existe (eval_/banco_/minisim_<sábado>: gen_encaps_minisim.js --semana <lunes>). Clave = el sábado.
const GUIA_SAB = {}; const SES_SAB = {};
const HOST_TXT = { pretest: 'PRE-TEST 2026-II 100Q', sim100: 'SIM 100Q', dress_rehearsal: 'DRESS REHEARSAL', mini_sim: 'mini-sim 25Q', banqueo1h: 'banco de las 16:15' }; // v7.01: + hosts del carril SÁBADO de F1
// v6.10i: gemelo de encapsPlan.fuenteRetestSim (dónde se re-testean los fallos de un SIM 100Q / pre-test): examen oficial → en su runner; plataforma → en ella
const fuenteRetestSim = (sim) => {
  const ex = (sim && sim.extra) || {}; const sm = ex.sim && typeof ex.sim === 'object' ? ex.sim : null;
  if ((sim && sim.tipo === 'pretest') || String((sm && sm.clave) || '') === 'oficial') return ' · en su runner (examen oficial con clave)';
  const lbl = String((sm && sm.label) || '').replace(/^SIM 100Q · /, '').split(/[;:(]/)[0].replace(/«[^»]*»\s*/g, '').replace(/\s+·\s*$/, '').trim();
  return sm ? ` · en la plataforma del simulacro${lbl ? ` (${lbl})` : ''}` : '';
};
for (const [fecha, s] of Object.entries(SABADOS)) {
  const { p, hostTipo } = SAB_CTX[fecha];
  const lunesSem = (() => { const d = new Date(fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 5); return d.toISOString().slice(0, 10); })();
  const hostTxt = HOST_TXT[hostTipo] || hostTipo;
  const esDom = s.carril === 'dom', NOMC = esDom ? 'DOMINGO' : 'SÁBADO', CLV = esDom ? 'o_*' : 's_*', ayerH = (() => { const d = new Date(fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10) === s.host.fecha; })(), AYER = esDom ? `el viernes (${corta(s.host.fecha)})` : ayerH ? 'ayer' : `el ${corta(s.host.fecha)}`; // v7.00: + carril DOMINGO · v7.01: host que no es la víspera (carril SÁBADO de F1: jue 24 → sáb 26)
  const sab = { diaTxt: esDom ? 'domingo' : 'sábado',
    franja: `${s.ini}–${s.fin}`, simN: s.simN, host: s.host, hostTxt, lunesSem,
    // v6.10h (revisión del 18-nov · sin bitácora en los textos que lee Joseph): sin «mant. N de la F1 v6.0X» ni «(v6.0X)»: es una sesión de F1 que no cupo
    etq: `🔁 REPOSICIÓN F1`,
    // v6.08: el viernes host puede traer también el CARRIL VIERNES 16:15 (banco de un pendiente F1) tras el SIM / pre-test de las 07:15; la eval del
    //   sábado sigue siendo la de los fallos del simulacro (la de la app: EVAL ANCLADA (sábado), ver encapsPlan.itemsCarrilSabado)
    // v6.10i (remate de la revisión del 18-nov): = ENCAPS → Plan (D{dia}:s_eval, «re-test de 5 preguntas del SIM … que fallaste») y con la fuente del SIM
    //   del viernes: examen oficial → en su runner; simulacro de plataforma (QX · Theomed · DR LOPEZ) → en esa plataforma (encapsPlan.fuenteRetestSim).
    //   Antes «5Q REALES de tus fallos previos del registro (examen oficial con clave …)» aunque el SIM fuera de QX o Theomed. Sin runner propio: el re-test
    //   es de las preguntas del simulacro (gen_encaps_minisim.js --semana ya no arma eval_<sábado>).
    evalSin: `RE-TEST de 5 preguntas que fallaste ${esDom ? 'el viernes' : ayerH ? 'ayer' : 'el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(s.host.fecha + 'T12:00:00Z').getUTCDay()]} en el ${hostTxt} (${corta(s.host.fecha)}): las mismas, sin la clave${fuenteRetestSim(SAB_CTX[fecha].host)}`,
    evalPB: ` Eval: re-test de 5 de las preguntas que fallaste ${AYER} en el ${hostTxt}${fuenteRetestSim(SAB_CTX[fecha].host)}; si fallaste menos de 5, recall en blanco de la regla de cada fallo, contrastado con la norma.`,
    filaCierre: `El ${esDom ? 'domingo' : 'sábado'} ENCAPS → Plan → HOY abre esa fila y el cierre sale con la fecha del ${esDom ? 'domingo' : 'sábado'}`, // v6.10m: antes tipoCierre («Carril B 16:15» + la fila del viernes host, que ahora va en REGISTRO_RUNNER, delante del --pull)
    // v6.10l (auditoría c15 · vetadas-cortes #24): nota más corta (la cabecera del Calendar ya dice que es reposición de F1 y qué fila abre): con la cadena de
    //   runners entera en el «Ojo», el cuerpo del evento pasaba de su máximo y el Calendar recortaba el registro de la sesión
    nota: `REPOSICIÓN F1 · CARRIL ${NOMC} ${s.ini}-${s.fin}: ítems en ENCAPS → Plan, fila del ${corta(s.host.fecha)} (D${s.host.dia}, claves ${CLV})`,
  };
  const fila = { dia: s.host.dia, fecha, tipo: p.tipo, codigo: p.codigo || null, subtema: p.subtema, temas_secundarios: p.temas_secundarios || [], extra: p.extra || {} };
  const { g, ses } = construirGuia(fila, sab);
  GUIA_SAB[fecha] = g; SES_SAB[fecha] = ses;
}
// v7.02e (revisión 2): la línea de la pizarra del CARRIL SÁBADO de F1 (PIZ_L, clave «gs <fecha>»: la regla del primer bloque ENCAPS de su día real) al principio de
//   su aviso, como la de las 16:15 (gen_encaps_manana.js lo comprueba con todos los bloques del día y con el corte del Calendar)
for (const [fecha, g] of Object.entries(GUIA_SAB)) { const l = PIZ_L.get(`gs ${fecha}`); if (l) g.aviso = `${l.texto}${g.aviso ? ` ${g.aviso}` : ''}`; }
// controles del carril SÁBADO: cada sábado de SABADOS tiene su guía (franja = la del carril, rótulo y nota de reposición) y su sesión (dia del
//   viernes host, tipo y código = los del pendiente; el mini-sim con su sim_n) · y TodayMission la devuelve en el bloque encaps-sab
for (const [fecha, s] of Object.entries(SABADOS)) {
  const g = GUIA_SAB[fecha], ses = SES_SAB[fecha];
  if (!g || !ses) aborta(`carril SÁBADO ${fecha}: sin guía «qué · cuánto · cómo»`);
  if (g.franja !== `${s.ini}–${s.fin}` || !g.titulo.startsWith('🔁 REPOSICIÓN F1') || !String(g.aviso || '').includes(`REPOSICIÓN F1 · CARRIL ${s.carril === 'dom' ? 'DOMINGO' : 'SÁBADO'} ${s.ini}-${s.fin}`)) aborta(`carril SÁBADO ${fecha}: franja «${g.franja}» / rótulo / nota de reposición`);
  if (ses.dia !== s.host.dia || ses.tipo !== (s.tipo === 'mini_sim' ? 'minisim' : 'banco') || (s.tipo === 'mini_sim' ? !g.titulo.includes(`sim_n ${s.simN}`) : ses.codigo !== s.codigo)) aborta(`carril SÁBADO ${fecha}: sesión ≠ pendiente (dia ${ses.dia}/${s.host.dia} · tipo ${ses.tipo}/${s.tipo} · código ${ses.codigo}/${s.codigo})`);
  if (GUIA[fecha]) aborta(`carril SÁBADO ${fecha}: choca con una sesión de F1`);
}
// control de la APP (src/lib/encapsPlan.ts cargado en node con react / ./supabase de stub): en la fila de cada viernes host, las tareas del carril
//   SÁBADO (D{dia}:s_*) existen, NO cuentan en el total del viernes y SÍ el propio sábado (itemsDelTotal) · y useEncapsPlan calcula
//   totalToday/doneToday con itemsDelTotal (antes todayItems.length: el viernes host nunca llegaba al 100 %)
if (Object.keys(SABADOS).length) {
  const EP = cargarModuloTS(path.join('src', 'lib', 'encapsPlan.ts'), new Map(), { react: {}, './supabase': { supabase: {} } });
  for (const [fecha, s] of Object.entries(SABADOS)) {
    const day = SAB_CTX[fecha].host;
    const items = EP.itemsForDay(day, {}, null, null);
    // v7.00: + el carril DOMINGO (claves o_*): las del carril de ESTE día cuentan solo ese día; el viernes host no cuenta ninguna de las dos
    const esCl = s.carril === 'dom' ? EP.esClaveDomingo : EP.esClaveSabado, otra = s.carril === 'dom' ? EP.esClaveSabado : EP.esClaveDomingo;
    const nSab = items.filter((it) => esCl(it.key)).length, nOtra = items.filter((it) => otra(it.key)).length;
    const tVie = EP.itemsDelTotal(day, items, s.host.fecha), tSab = EP.itemsDelTotal(day, items, fecha);
    if (!nSab || tVie.some((it) => esCl(it.key) || otra(it.key)) || tVie.length !== items.length - nSab - nOtra || tSab.length !== items.length - nOtra) aborta(`app · carril SÁBADO ${fecha}: total del viernes host D${s.host.dia} ${tVie.length}/${items.length} (s_* ${nSab}) · el sábado ${tSab.length}/${items.length}`);
  }
  const src = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'encapsPlan.ts'), 'utf8');
  if (!/itemsDelTotal\(today, todayItems, hoyISO\)/.test(src) || !/const totalToday = itemsTotal\.length;/.test(src)) aborta('app · encapsPlan.useEncapsPlan: totalToday / doneToday no salen de itemsDelTotal (las tareas del sábado volverían al total del viernes)');
}
{
  const tm = fs.readFileSync(path.join(ROOT, 'src', 'components', 'home', 'TodayMission.tsx'), 'utf8');
  if (Object.keys(SABADOS).length && !/b\.id === 'encaps-sab'[\s\S]{0,600}guiaEncapsSabadoDe\(/.test(tm)) aborta('TodayMission.tsx: el bloque encaps-sab no devuelve guiaEncapsSabadoDe(iso) como guías (carril SÁBADO sin «qué · cuánto · cómo» en el Home)');
}
function PREVISTO(fecha) { return CAT.PREVISTO_SEMANA2[fecha] || null; }
// v7.02e (revisión 2): la MISMA comprobación que el aborto «eval_dia» de gen_encaps_manana.js (eval anclada de BANCO_PROPIO desde el 7-dic, no sustituida, no
//   anulada, con día real —su fin real si está en «hechos»; si no, el del alias— hasta «hasta», sin entrada en eval_dia y con alguna fila de CIFRAS_CRITICAS por su
//   Fuente: sin ninguna, allí solo es un aviso, porque una entrada sin filas no vale), pero sin abortar: se escribe igual y sale con ✗ y código 1 al final (también
//   con --check), como MANANA_DESFASADA. Así la cadena documentada «… → sync → gen_encaps_guia → deploy» se para donde se pararía gen_encaps_manana.js. JSON
//   ilegible de una eval de antes del 7-dic = se ignora (igual que allí); desde el 7-dic, o sin fecha en el nombre, también es ✗
const EVAL_DIA_FALTA = [];
{
  let CIF = null; // CIFRAS_CRITICAS_2027-I.md §3 (CAT.FUGA.filasCifras): solo se lee si alguna eval no tiene entrada
  const cif = () => { if (!CIF) { try { CIF = CAT.FUGA.filasCifras(fs.readFileSync(path.join(ROOT, 'DATA', 'ENCAPS', 'CIFRAS_CRITICAS_2027-I.md'), 'utf8')); } catch (e) { CIF = { error: e.message }; } } return CIF; };
  for (const f of fs.readdirSync(BP).filter((x) => /^eval_.*\.json$/.test(x)).sort()) {
    if (CAT.ESTADO.anulado(f)) continue;
    // v7.02f (revisión): una eval CON entrada también se coteja (antes se saltaba: un --sustituir o un --eval re-sorteado dejaba la entrada vieja y la cadena
    //   «--check → sync → gen_encaps_guia» salía con 0); hecha → su entrada es historia (igual que gen_encaps_manana.js)
    const conE = EVAL_DIA.con.has(f);
    if (conE && CAT.ESTADO.finReal(f)) continue;
    let e = null;
    try { e = JSON.parse(fs.readFileSync(path.join(BP, f), 'utf8')); } catch (err) {
      const d = (/^eval_(\d{4}-\d\d-\d\d)/.exec(f) || [])[1];
      if (d && d < EVAL_DIA_DESDE) continue;
      EVAL_DIA_FALTA.push(`BANCO_PROPIO/${f}: eval con JSON ilegible (${err.message}): no se puede comprobar su entrada en _cifras_anexo_f1.json › eval_dia (gen_encaps_manana.js aborta)`);
      continue;
    }
    if (!e || e.tipoRonda !== 'eval_anclada' || (e._meta && e._meta.sustituido_por)) continue;
    if (!/^\d{4}-\d\d-\d\d$/.test(e.fecha || '') || !Array.isArray(e.items)) { EVAL_DIA_FALTA.push(`BANCO_PROPIO/${f}: eval anclada sin fecha o sin items: no se puede comprobar su entrada en _cifras_anexo_f1.json › eval_dia (gen_encaps_manana.js aborta)`); continue; }
    // v7.02f (revisión 3): una eval con filas en eval_dia retiene también sus tarjetas de Anki (anki_ciegos.json, fuera del repo) → tiene que estar en «reactivar»,
    //   o su sesión no lleva la línea «reactiva» y nadie las suelta (eval_2026-12-16/17 se quedaron fuera en la v7.02f)
    if (conE && (EVAL_DIA.filas.get(f) || []).length && !REACT_LISTA.includes(f) && !CAT.ESTADO.finReal(f)) EVAL_DIA_FALTA.push(`_cifras_anexo_f1.json › reactivar: falta ${f} (tiene filas en eval_dia, así que sus tarjetas de ENCAPS::Cifras van suspendidas): añádela, con su lista en anki_ciegos.json › plan_v701.reactivar_al_terminar + suspender_en_import (chat ENCAPS), y vuelve a correr este script`);
    if (conE) {
      const c0 = cif();
      if (c0.error) { EVAL_DIA_FALTA.push(`DATA/ENCAPS/CIFRAS_CRITICAS_2027-I.md ilegible (${c0.error}): no se puede cotejar la entrada eval_dia de ${f}`); continue; }
      const its0 = new Set(e.items.flatMap((it) => CAT.FUGA.itemsRealesDe(it.id))), fil = EVAL_DIA.filas.get(f) || [];
      const faltan = c0.filter((r) => r.items.some((i) => its0.has(i))).map((r) => r.n).filter((n) => !fil.includes(n));
      if (faltan.length) EVAL_DIA_FALTA.push(`_cifras_anexo_f1.json › eval_dia › ${f}: le faltan las filas #${faltan.join(', #')} (su Fuente es un ítem actual de la eval: ¿se re-sorteó o se sustituyó un ítem, o se añadió una fila con esa Fuente?): añádelas y vuelve a correr gen_encaps_manana.js y este script`);
      continue;
    }
    if (e.fecha < EVAL_DIA_DESDE) continue;
    const h = CAT.ESTADO.finReal(f), real = h ? h.real : require('./gen_fechas_v6').ordenRealDe(e.fecha, F6, 'encaps');
    if (real > EVAL_DIA.hasta) continue; // después de «hasta»: fuera de _cifras_anexo_f1.json
    const c = cif();
    if (c.error) { EVAL_DIA_FALTA.push(`DATA/ENCAPS/CIFRAS_CRITICAS_2027-I.md ilegible (${c.error}): no se puede comprobar la entrada eval_dia de ${f}`); continue; }
    const its = new Set(e.items.flatMap((it) => CAT.FUGA.itemsRealesDe(it.id)));
    if (!c.some((r) => r.items.some((i) => its.has(i)))) continue; // ninguna fila por su Fuente: gen_encaps_manana.js solo avisa
    EVAL_DIA_FALTA.push(`_cifras_anexo_f1.json › eval_dia: falta la entrada de ${f} (eval anclada del ${corta(e.fecha)}, día real ${real}): corre node DATA/_scripts/gen_encaps_manana.js (te da las filas por su Fuente), pon su entrada y vuelve a correr gen_encaps_manana.js y este script`);
  }
}

// ── v7.15 (mar 29-dic): la eval del mié 30-dic (16:17) repasa el banco IV-1, que ese día va a las 04:15 (era del mar 29): ni «de AYER» ni «mar 29-dic»
{
  const p = GUIA['2026-12-30'] && GUIA['2026-12-30'].pasos.find((x) => /^EVAL ANCLADA · /.test(x.que));
  if (!p) aborta('v7.15: el mié 30-dic no tiene «EVAL ANCLADA»');
  const c = (k, de, a) => { if (typeof p[k] !== 'string') return; if (!p[k].includes(de)) aborta(`v7.15: la eval del mié 30-dic ya no dice «${de}»: quita este ajuste`); p[k] = p[k].split(de).join(a); };
  c('que', 'de IV-1 de AYER en RE-TEST', 'de IV-1 de HOY (04:15) en RE-TEST'); c('que', 'del banco de ayer', 'del banco de las 04:15');
  if (/\(mar 29-dic\)/.test(p.como)) c('como', '(mar 29-dic)', '(hoy, 04:15)');
}

// ── emisión ───────────────────────────────────────────────────────────────────────────────────────────────────
const conRunner = Object.values(SES).filter((s) => s.principal && s.principal.url).length;
// v6.05 (fix 24-oct): version = la del JSON de fechas (_fechas_v6.json · version) y generado = la fecha REAL de generación en Lima (UTC−5),
//   no las del último corrimiento. El --check y la escritura comparan SIN esa fecha (como gen_research_plan.js): regenerar sin cambios de
//   contenido no reescribe el fichero y conserva su fecha.
const HOY_LIMA = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
// v7.02e (para la app: estadoRunnerEncaps() del .ts, que lee src/lib/rutinaGuia.ts): estado REAL de cada runner de las listas de _runners_estado.json (hechos · pendientes ·
//   anulados), leído por CAT.ESTADO (el lector único): los ficheros de BANCO_PROPIO que están en alguna (ESTADO exige que todos existan ahí). Clave = el runner sin
//   «.json», ordenada · { estado, real?, fin? (su fin real, si está en «hechos»), programado? (su texto de «programados», informativo) }
const RUNNERS_ESTADO = (() => {
  const o = {};
  for (const n of fs.readdirSync(BP).filter((x) => /\.json$/i.test(x))) {
    const h = CAT.ESTADO.finReal(n), pg = CAT.ESTADO.programado(n);
    const estado = CAT.ESTADO.pendiente(n) ? 'pendiente' : h ? 'hecho' : CAT.ESTADO.anulado(n) ? 'anulado' : null;
    if (estado) o[n.replace(/\.json$/i, '')] = { estado, ...(h ? { real: h.real, fin: h.fin } : {}), ...(pg ? { programado: pg } : {}) };
  }
  return Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
})();
const META = {
  version: F6.version, generado: HOY_LIMA, fuente: 'DATA/_scripts/gen_encaps_guia.js + encaps_guia_catalogo.js · ' + cabSql.slice(0, 120),
  sesiones: FILAS.length, conRunnerPublicado: conRunner, web: WEB, carrilSabado: Object.keys(GUIA_SAB).length, intensivaF2: Object.keys(F2_DIAS).length,
  reparto: { pretest: '2 arranque · 10 eval 5Q · 24 pre-test 20Q · 15 corrección · 5 registro · 4 APEX', banco: '2 arranque · 8 eval 5Q · 30 banco principal · 8 secundario · 7 material (solo si ≥2 fallos) · 3 registro · 2 APEX', minisim: '2 arranque · 30 mini-sim 25Q · 18 corrección · 5 registro + cierre semanal · 5 APEX + material de los calientes',
    // v6.09b (lote 1-bis G): F1 desde el mié 18-nov (el carril SÁBADO de 2027 sigue con el reparto de arriba)
    f1: { desde: RF1.desde, pretest: `2 arranque · ${RF1.pretest.eval} eval 5Q · 24 pre-test 20Q · ${RF1.pretest.correccion} corrección · 5 registro · 4 APEX`, banco: `2 arranque · 8 eval 5Q · 30 banco ${RF1.banco.principal}Q · 8 secundario ${RF1.banco.secundario}Q (lo que falte del runner, de QX) · 7 material (≤${RF1.banco.material.paginas} p, solo si ≥2 fallos) · 3 registro · 2 APEX`, minisim: `2 arranque · 30 mini-sim 25Q · ${RF1.minisim.correccion} corrección · ${RF1.minisim.registro} registro + cierre semanal · ${RF1.minisim.apex} APEX + 1 cifra por código caliente` } },
  tecnicaSimulacro: CAT.TECNICA_SIM.doc,
  runnersEstado: RUNNERS_ESTADO, // v7.02e: estado REAL de los runners ciegos (estadoRunnerEncaps)
  evalBloqueada: EVAL_BLOQUEADA, // v7.02g (punto 3): eval anclada → runner(es) que re-testea y aún no están en «hechos» (evalBloqueadaEncaps)
  evalDiaHasta: EVAL_DIA.hasta, // v7.02e (revisión 2): «hasta» de _cifras_anexo_f1.json (AAAA-MM-DD): una eval anclada nueva con día real hasta ahí pide su entrada eval_dia
  retenidasHuella: RETM.huella, // v7.02g: la huella (retenidas + _runners_estado + «hasta_hecho» implícitos) con la que se hizo esta guía: gen_encaps_manana.js la compara para saber si la guía es de otro estado
};
// remate v6.10p (revisión «verdad» ALTA): GUARDA — ningún texto VISIBLE de la guía (título, pasos, aviso, plan B, hecho, rótulos) trae un fragmento-respuesta
//   de encapsCiego.ts ni los tiempos del triaje: el aviso de II-EMG los daba ENCIMA de las 5Q ciegas de su secundario (la app pinta el aviso sobre los pasos)
{ const RESP = [...ENCAPS_SUBEJE_CIEGO.map(([a]) => a), 'P-II ≤10 min', 'P-III ≤30 min'], VIS = new Set(['titulo', 'que', 'como', 'aviso', 'planB', 'hecho', 't']), fugas = [];
  const vis = (v, k, ruta) => { if (typeof v === 'string') { if (VIS.has(k)) for (const a of RESP) if (v.includes(a)) fugas.push(`${ruta}: «${a}»`); } else if (Array.isArray(v)) v.forEach((x) => vis(x, k, ruta)); else if (v && typeof v === 'object') for (const [kk, x] of Object.entries(v)) vis(x, kk, `${ruta}.${kk}`); };
  vis(GUIA, '', 'GUIA'); vis(GUIA_SAB, '', 'GUIA_SAB');
  if (fugas.length) aborta(`cifras o listas-respuesta a la vista en la guía (encapsCiego.ts): ${fugas.slice(0, 5).join(' · ')}${fugas.length > 5 ? ` (+${fugas.length - 5})` : ''}`); }
// v7.01l: el paso que saca preguntas del PosTest de DR LOPEZ del área (sustituto de la App) lleva al final las retenidas de ese área por el día real
let N_DRL = 0;
const _drlRet = (o, real) => {
  if (Array.isArray(o)) { for (const x of o) _drlRet(x, real); return; }
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o.pasos)) for (const p of o.pasos) {
    const m = DRL_PASO.exec(`${p.que || ''} ${p.como || ''}`);
    const sig = m && Object.entries(SIGLA_AREA).find(([r]) => (CAT.AREA[r] || {}).nombre === m[1].trim());
    if (m && !sig) aborta(`DR LOPEZ · PosTest del área: no sé qué sigla es el área «${m[1]}»`);
    const t = sig ? RETM.drlRetDe(sig[1], real) : '';
    if (t && !String(p.como || '').includes(t.trim())) { p.como = `${p.como || ''}${t}`; N_DRL++; }
  }
  for (const [k, v] of Object.entries(o)) if (k !== 'pasos' && v && typeof v === 'object') _drlRet(v, real);
};
for (const G of [GUIA, GUIA_SAB]) for (const [f, g] of Object.entries(G)) if (/^\d{4}-\d\d-\d\d$/.test(f)) _drlRet(g, realE(f));
// v7.02f (revisión 6): material de Theomed retenido (theomed_retenidos) → el paso que lo nombra lleva DELANTE del «cómo» su «⛔ …», como en gen_encaps_manana
//   (avisoTheo): antes solo las guías de la app de gen_encaps_manana lo llevaban, y una guía de este script que abriera esos PPT salía sin aviso
let N_THEO = 0;
const _theoRet = (o, real) => {
  if (Array.isArray(o)) { for (const x of o) _theoRet(x, real); return; }
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o.pasos)) for (const p of o.pasos) {
    const av = RETM.theoRetDe(`${p.que || ''} ${p.como || ''}`, real);
    if (av && !String(p.como || '').startsWith('⛔')) { p.como = `${av} ${p.como || ''}`.trim(); N_THEO++; }
  }
  for (const [k, v] of Object.entries(o)) if (k !== 'pasos' && v && typeof v === 'object') _theoRet(v, real);
};
for (const G of [GUIA, GUIA_SAB]) for (const [f, g] of Object.entries(G)) if (/^\d{4}-\d\d-\d\d$/.test(f)) _theoRet(g, realE(f));
// v7.02f (revisión 6): si la cadena de runners lleva gen_encaps_manana.js, el cruce de gemelos va delante de él (pasoEvalDia): fuera el «(+ …)» de detrás
const CRUCE_DOBLE = 'node DATA/_scripts/gen_encaps_manana.js (+ gemelos «cruzados» + gen_encaps_manana) → ';
const _sinCruceDoble = (o) => { if (Array.isArray(o)) return o.forEach((x, i) => { if (typeof x === 'string') o[i] = x.split(CRUCE_DOBLE).join('node DATA/_scripts/gen_encaps_manana.js → '); else _sinCruceDoble(x); });
  if (!o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'string') o[k] = v.split(CRUCE_DOBLE).join('node DATA/_scripts/gen_encaps_manana.js → '); else _sinCruceDoble(v); } };
_sinCruceDoble(GUIA); _sinCruceDoble(GUIA_SAB);
// v7.02e (revisión 3 · ciego): el CARRIL SÁBADO («Sin runner: … en DR LOPEZ · PosTest del área (reales, con clave) …» y «completa con el banco de respaldo
//   (plan B)») y el «plan B» de toda guía mandan al PosTest de DR LOPEZ del área SIN «→ área X → tema»: DRL_PASO no los ve y salían sin su «sáltate sin leerlas»
//   (preguntas de los mini-sims del 18 y del 29-dic, de los runners PENDIENTES y las reservadas de los exámenes). Su lista de retenidas del área (RETM.drlRetDe,
//   por el día real) va al final de ese paso (el principal en el arranque, el secundario en la cola larga) y del plan B (principal + secundarios), como en lun-jue
const drlAreasDe = (cods) => [...new Set(cods.filter(Boolean).flatMap((c) => String(c).split('+')).map((c) => SIGLA_AREA[romano(c)]).filter(Boolean))];
const drlListaDe = (cods, real) => drlAreasDe(cods).map((a) => RETM.drlRetDe(a, real)).filter(Boolean).join('');
const pegaDrl = (txt, t) => { const falta = String(t || '').split(/(?= DR LOPEZ)/).filter((x) => x.trim() && !String(txt || '').includes(x.trim())).join(''); return falta ? `${txt || ''}${falta}` : txt; };
let N_DRL2 = 0;
for (const [G, SS] of [[GUIA, SES], [GUIA_SAB, SES_SAB]]) for (const [f, g] of Object.entries(G)) {
  const ses = SS[f]; if (!/^\d{4}-\d\d-\d\d$/.test(f) || !ses || !g || typeof g !== 'object') continue;
  const real = realE(f), pri = [ses.codigo], sec = ses.secundarios || [];
  for (const p of g.pasos || []) {
    const tx = `${p.que || ''} ${p.como || ''}`;
    const cods = /banco de respaldo \(plan B\)/.test(p.como || '') && /^SECUNDARIO/.test(p.que || '') ? sec : /^Sin runner: [^.]*DR LOPEZ/.test(p.como || '') ? pri : null;
    if (!cods || DRL_PASO.test(tx)) continue;
    const n = pegaDrl(p.como, drlListaDe(cods, real)); if (n !== p.como) { p.como = n; N_DRL2++; }
  }
  if (typeof g.planB === 'string' && /DR LOPEZ/.test(g.planB)) { const n = pegaDrl(g.planB, drlListaDe([...pri, ...sec], real)); if (n !== g.planB) { g.planB = n; N_DRL2++; } }
}
// v7.02e (revisión 4 · ciego): el Calendar corta el «cómo» de cada paso a ~110 caracteres (lib_txt del volcado) y la lista «sáltate» va al FINAL: en un paso
//   que la lleva más allá de ese corte, un aviso corto DELANTE («DR LOPEZ: salta las de la lista del final (app).»), para que quien lea el evento sepa que hay
//   preguntas que no puede leer aunque el evento no traiga la lista (la lista entera solo cabe en la app)
const DRL_LISTA_RX = / DR LOPEZ de [A-Z]+: sáltate sin leerlas| DR LOPEZ: hoy solo estos PosTest/;
const DRL_PTR = 'DR LOPEZ: salta las de la lista del final (app). ';
let N_DRL_PTR = 0;
for (const G of [GUIA, GUIA_SAB]) for (const [f, g] of Object.entries(G)) {
  if (!/^\d{4}-\d\d-\d\d$/.test(f) || !g || !Array.isArray(g.pasos)) continue;
  for (const p of g.pasos) { const m = DRL_LISTA_RX.exec(p.como || ''); if (m && m.index > 100 && !String(p.como).startsWith(DRL_PTR)) { p.como = DRL_PTR + p.como; N_DRL_PTR++; } }
}
// v7.05 (lun 21-dic-2026, Joseph en el chat ENCAPS): MÉTODO «TODO EN EL CHAT ENCAPS» desde el mar 22-dic (fecha de plan) — última pasada sobre los textos:
//   tests como widget del chat (el runner, plan B) · registro y tarjetas, los hace el chat · post-tests: la nota en captura (reglas en encaps_metodo_chat.js)
const MC = require('./encaps_metodo_chat.js');
let N_MC = 0; const MC_RESTOS = [];
for (const G of [GUIA, GUIA_SAB]) for (const [f, g] of Object.entries(G)) {
  if (!/^\d{4}-\d\d-\d\d$/.test(f) || f < MC.DESDE || !g || typeof g !== 'object') continue;
  N_MC += MC.aplica(g);
  for (const x of MC.restos(g)) MC_RESTOS.push(`${f} · ${x.campo}: «${x.frase.slice(0, 160)}»`);
}
// las tablas de sesiones también llevan texto que ve Joseph (vetoApp.motivo lo muestra ENCAPS → Plan)
for (const SS of [SES, SES_SAB]) for (const [f, s] of Object.entries(SS)) {
  if (!/^\d{4}-\d\d-\d\d$/.test(f) || f < MC.DESDE || !s || !s.vetoApp || typeof s.vetoApp.motivo !== 'string') continue;
  const r = MC.reescribe(s.vetoApp.motivo); if (r !== s.vetoApp.motivo) { s.vetoApp.motivo = r; N_MC++; }
  for (const x of MC.restos({ que: s.vetoApp.motivo })) MC_RESTOS.push(`${f} · vetoApp.motivo: «${x.frase.slice(0, 160)}»`);
}
// la reescritura alarga frases: el aviso delante de la lista «sáltate» (pasada DRL_PTR de arriba) se vuelve a comprobar con el texto final
for (const G of [GUIA, GUIA_SAB]) for (const [f, g] of Object.entries(G)) {
  if (!/^\d{4}-\d\d-\d\d$/.test(f) || !g || !Array.isArray(g.pasos)) continue;
  for (const p of g.pasos) { const m = DRL_LISTA_RX.exec(p.como || ''); if (m && m.index > 100 && !String(p.como).startsWith(DRL_PTR)) { p.como = DRL_PTR + p.como; N_DRL_PTR++; } }
}
if (MC_RESTOS.length) aborta(`queda el método viejo en ${MC_RESTOS.length} frase(s) (añade sus reglas a encaps_metodo_chat.js):\n  ${[...new Set(MC_RESTOS)].slice(0, 60).join('\n  ')}`);
// v7.11 (dom 27-dic-2026, orden de Joseph): el jue 31-dic es libre → su mini-sim 2/3 va el dom 3-ene (04:15, _runners_estado.json) y el último día de plan de esa semana es el mié 30
if (String((JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA', 'ENCAPS', '_runners_estado.json'), 'utf8')).programados || {})['minisim_2026-12-31.json'] || '').startsWith('2027-01-03')) for (const g of Object.values(GUIA)) if (g && typeof g.aviso === 'string') g.aviso = g.aviso.split('mini-sim del jue 31-dic').join('mini-sim del dom 3-ene').split('(regla: el jue 31-dic,').join('(regla: el mié 30-dic,');
// tabla de textos repetidos (≥24 caracteres y ≥2 apariciones) → el .ts pesa la mitad
const _cnt = new Map();
const _walk = (v) => { if (typeof v === 'string') { if (v.length >= 24) _cnt.set(v, (_cnt.get(v) || 0) + 1); } else if (Array.isArray(v)) v.forEach(_walk); else if (v && typeof v === 'object') Object.values(v).forEach(_walk); };
_walk(GUIA); _walk(GUIA_SAB);
const TABLA_TXT = [..._cnt].filter(([, n]) => n >= 2).map(([t]) => t);
const _idx = new Map(TABLA_TXT.map((t, i) => [t, i]));
const _rep = (v) => (typeof v === 'string' ? (_idx.has(v) ? { $: _idx.get(v) } : v) : Array.isArray(v) ? v.map(_rep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, _rep(x)])) : v);
const GUIA_COMPRIMIDA = _rep(GUIA);
const GUIA_SAB_COMPRIMIDA = _rep(GUIA_SAB);
const ts = `/**
 * encapsGuia.ts — GUÍA «qué · cuánto · cómo» de la hora ENCAPS ${FRANJA} de CADA sesión del mantenimiento F1 (dia 1-${FILAS.length}, ${FILAS[0].fecha} →
 * ${FILAS[FILAS.length - 1].fecha}), en el formato común \`GuiaBloque\` (src/lib/guia.ts). Lo pintan EncapsPlanView (HOY → 🧭 Guía de la hora) y la
 * tarjeta ENCAPS del Home; encapsPlan.itemsMantenimiento toma de aquí los runners del día (y el PRE-TEST DE ARRANQUE del ${[...PRETEST_FECHAS].sort().map(corta).join(' / ')}).
 * GENERADO por DATA/_scripts/gen_encaps_guia.js (catálogo: encaps_guia_catalogo.js) — NO editar a mano:
 *   node DATA/_scripts/sync_encaps_bp_web.js && node DATA/_scripts/gen_encaps_guia.js   (· --check compara)
 * Fuentes: filas del SQL vigente (_encaps_mantenimiento_2027.sql = Supabase; no cambia fechas, dia ni códigos del régimen ${META.version}) · runners de
 * DATA/ENCAPS/BANCO_PROPIO publicados en ${WEB} (public/encaps/bp) · material del Drive del 18-oct por código · nota Obsidian del CÓDIGO ·
 * proyecto de Claude del área. Una sesión cuya fila de Supabase no cuadre (dia/código) con la de aquí NO usa la guía (sesionEncapsCuadra).
 * v6.02c (18-oct-2026, E4): nuevo. · ${META.version} (generado ${META.generado}): F1 dia 1-${FILAS.length} desde el ${corta(FILAS[0].fecha)}${ALIAS_S1.length ? ` (${CORR ? CORR.version : 'corrida_s1'}: SIN re-fecha — alias de corrida_s1: cada sesión se hace en su día real (fechaRealDe), ${corta(ALIAS_S1[0])} → ${corta(ALIAS_S1[ALIAS_S1.length - 1])}; las fechas de aquí, las de Supabase y las de los runners son de PLAN y la app las muestra con su día real)` : CORR ? ` (corrimiento D1 ${corta(CORR.d1_previo)} → ${corta(CORR.d1)}: ${CORR.perdidos.length} hábiles sin estudio; runners re-fechados por sesión)` : ''}.
 */
import type { GuiaBloque } from './guia';

// v6.10p (auditoría c18 · dias-clave #0): + codigo de la eval (el de su runner: un código o «MIX»), para que ENCAPS → Plan y el CIERRE «Eval anclada» no la
//   deduzcan de la posición (tras un mini-sim = MIX) cuando es la EXCEPCIÓN de un código
export interface EncapsRunnerRef { f: string; url: string | null; local: string; n: number; codigo?: string | null }
export interface EncapsSesionGuia {
  fecha: string; dia: number; tipo: 'pretest' | 'banco' | 'minisim' | 'correccion'; codigo: string | null; subEje: string | null; secundarios: string[];
  eval: EncapsRunnerRef | null; principal: EncapsRunnerRef | null;
  pretest: { parte: number; de: number; codigos: string[]; n: number } | null;
  obsidian: string | null; proyecto: { t: string; url: string };
  /** v7.01j: App Banqueo de QX vetada para el área del principal (_qx_f2_retenidas.json › app_banqueo_vetada): su sustituto es REPASO (fuera de n) */
  vetoApp?: { area: string; sustituto: string; visto: string; motivo: string; url: string; sinRelleno?: boolean };
  /** v7.02e: tipo 'correccion' (la 16:15 que corrige los runners ciegos de esa mañana; _runners_estado.json › programados): los runners que CORRIGE (la eval que se
   *  hace a esa hora va en \`eval\`; principal y pretest, null) */
  corrige?: EncapsRunnerRef[];
}

export const ENCAPS_GUIA_META = ${JSON.stringify(META, null, 2)};

/** v7.02e: estado REAL de un runner ciego de BANCO_PROPIO (DATA/ENCAPS/_runners_estado.json › hechos · pendientes · anulados = ENCAPS_GUIA_META.runnersEstado):
 *  real / fin = su fin real (Lima) si está en «hechos» · programado = su texto de «programados» (informativo). */
export interface EncapsRunnerEstado { estado: 'pendiente' | 'hecho' | 'anulado'; real?: string; fin?: string; programado?: string }
const RUNNERS_ESTADO = ENCAPS_GUIA_META.runnersEstado as unknown as Record<string, EncapsRunnerEstado>;
/** Estado REAL del runner \`f\` (con o sin «.json»), o null si no está en ninguna lista de _runners_estado.json (sigue la lógica por fecha). */
export function estadoRunnerEncaps(f: string): EncapsRunnerEstado | null {
  const k = String(f).replace(/\\.json$/, '');
  const r = Object.prototype.hasOwnProperty.call(RUNNERS_ESTADO, k) ? RUNNERS_ESTADO[k] : undefined;
  return r ? { ...r } : null;
}
/** v7.02g: eval anclada BLOQUEADA = re-testea preguntas (o se ancla a la sesión) de un runner que aún no está en «hechos» de DATA/ENCAPS/_runners_estado.json:
 *  sin «Eval ↗» ni url hasta que ese runner se registre, entre en «hechos» y se despliegue. */
export interface EncapsEvalBloqueada { fecha: string; eval: string; previo: string[]; previoPlan: string[]; n: number }
const EVAL_BLOQUEADA = ENCAPS_GUIA_META.evalBloqueada as unknown as Record<string, EncapsEvalBloqueada>;
export function evalBloqueadaEncaps(f: string | null | undefined): EncapsEvalBloqueada | null {
  if (!f) return null;
  const k = String(f).replace(/\\.json$/, '');
  const r = Object.prototype.hasOwnProperty.call(EVAL_BLOQUEADA, k) ? EVAL_BLOQUEADA[k] : undefined;
  return r ? { ...r, previo: [...r.previo], previoPlan: [...r.previoPlan] } : null;
}

const S: Record<string, EncapsSesionGuia> = ${JSON.stringify(SES)};

// Tabla de textos repetidos (los pasos se repiten en ${FILAS.length} sesiones): un {"$": i} en RAW es T[i]. Se decodifica una vez al cargar.
const T: string[] = ${JSON.stringify(TABLA_TXT)};
const RAW: unknown = ${JSON.stringify(GUIA_COMPRIMIDA)};
const dec = (v: unknown): unknown => {
  if (Array.isArray(v)) return v.map(dec);
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    const ks = Object.keys(o);
    if (ks.length === 1 && ks[0] === '$' && typeof o.$ === 'number') return T[o.$];
    return Object.fromEntries(ks.map((k) => [k, dec(o[k])]));
  }
  return v;
};
const G = dec(RAW) as Record<string, GuiaBloque>;

/**
 * v6.06: CARRIL SÁBADO de la intensiva (${Object.values(SABADOS).length ? `${Object.values(SABADOS)[0].ini}-${Object.values(SABADOS)[0].fin}, ${Object.keys(SABADOS).map(corta).join(' · ')}` : 'sin filas'}) = pendientes F1 que no caben en
 * los días de reposición lun-jue del carril B. Viaja en extra.carril_sabado de la fila INTENSIVO del VIERNES host (el sábado no tiene dia
 * propio; claves de la app D{dia del viernes}:s_*). Clave = el SÁBADO. Lo usa plantillasV6 (bloque ENCAPS del sábado F2); los ítems salen de la
 * fila viva (encapsPlan.carrilSabadoDe).
 */
export interface EncapsSabadoF2 {
  /** v7.00: carril del fin de semana: sab (extra.carril_sabado, claves s_*) o dom (extra.carril_domingo, claves o_*); la clave del mapa es su fecha */
  fecha: string; carril: 'sab' | 'dom'; host: { dia: number; fecha: string }; ini: string; fin: string; tipo: 'banqueo1h' | 'mini_sim'; codigo: string | null; subEje: string | null;
  subtema: string; secundarios: string[]; colaLarga: string[]; simN: number | null; corrimiento: string; diaMant: number; fechaOriginal: string; origen: string;
}
const SAB: Record<string, EncapsSabadoF2> = ${JSON.stringify(SABADOS)};
/** Pendiente F1 del carril SÁBADO (v6.06-v6.07: 09:30-10:30 · v6.08: 14:00-15:00, la hora del SQL) de una fecha ISO, o null. */
export function encapsSabadoDe(fecha: string): EncapsSabadoF2 | null { return SAB[fecha.slice(0, 10)] ?? null; }
export const ENCAPS_SABADO_FECHAS: string[] = Object.keys(SAB);
// v6.06 (fix): GUÍA «qué · cuánto · cómo» del CARRIL SÁBADO (la receta de 60′ de F1 en la franja del sábado, con nota de reposición y el runner
// del sábado si existe) y su sesión (dia = el del viernes host; runners eval_/banco_/minisim_<sábado>). La devuelve TodayMission (encaps-sab).
const SS: Record<string, EncapsSesionGuia> = ${JSON.stringify(SES_SAB)};
const GS = dec(${JSON.stringify(GUIA_SAB_COMPRIMIDA)}) as Record<string, GuiaBloque>;
/** Guía del CARRIL SÁBADO de una fecha ISO (el sábado), o null. */
export function guiaEncapsSabadoDe(fecha: string): GuiaBloque | null { return GS[fecha.slice(0, 10)] ?? null; }
/** Sesión (runners · Obsidian · proyecto) del CARRIL SÁBADO de una fecha ISO (el sábado), o null. */
export function sesionEncapsSabadoDe(fecha: string): EncapsSesionGuia | null { return SS[fecha.slice(0, 10)] ?? null; }
/** ¿La fila viva del VIERNES host (Supabase) es la del carril SÁBADO de la guía? (mismo dia del host y mismo código; mini-sim sin código). */
export function sabadoEncapsCuadra(fecha: string, hostDia: number, codigo: string | null | undefined): boolean {
  const s = SAB[String(fecha).slice(0, 10)];
  return !!s && s.host.dia === hostDia && (s.tipo === 'mini_sim' ? !codigo : s.codigo === (codigo || null));
}

/**
 * v6.07 (fix): ÍNDICE F2 de la intensiva (${Object.keys(F2_DIAS).length} filas INTENSIVO de _encaps_intensivo_2027.sql = Supabase, ${Object.keys(F2_DIAS)[0] || '—'} → ${Object.keys(F2_DIAS).at(-1) || '—'}) para la PLANTILLA
 * del día (plantillasV6 es síncrona y no tiene la fila viva): el carril B 16:15 solo si la fila trae extra.carril_b (título del mini-sim 25Q incluido),
 * REPASO 07:15-12:00 sin EVAL en los repaso_final sin loop, EVAL 18:00 solo con el segmento de las 18:00 del loop y la corrección del SIM con su sim_n.
 * Los ítems siguen saliendo de la fila viva (encapsPlan.itemsForDay, claves D{dia}:i_* / b_*). Clave = la fecha de la fila.
 */
export interface EncapsF2CarrilB { tipo: 'banqueo1h' | 'reposicion'; pendiente: 'banqueo1h' | 'mini_sim' | null; codigo: string | null; colaLarga: string[] }
export interface EncapsF2Dia {
  fecha: string; dia: number; tipo: string; simHora: string | null; simN: number | null; loop: boolean; eval18: boolean; cola: string | null;
  quincena: 'sim100' | 'repaso' | null; carrilB: EncapsF2CarrilB | null; subtema?: string;
}
const F2: Record<string, EncapsF2Dia> = ${JSON.stringify(F2_DIAS)};
/** Fila de la intensiva ENCAPS (resumen para la plantilla) de una fecha ISO, o null (fuera de F2 o fin de semana). */
export function encapsF2De(fecha: string): EncapsF2Dia | null { return F2[fecha.slice(0, 10)] ?? null; }
export const ENCAPS_F2_FECHAS: string[] = Object.keys(F2);

/** Sesión ENCAPS (16:15) de una fecha ISO, o null. */
export function sesionEncapsDe(fecha: string): EncapsSesionGuia | null { return S[fecha.slice(0, 10)] ?? null; }
/** ¿La fila viva (Supabase) es la misma sesión que la guía? (mismo dia y código; un corrimiento futuro la invalida hasta regenerar). */
export function sesionEncapsCuadra(fecha: string, dia: number, codigo: string | null | undefined): boolean {
  const s = S[String(fecha).slice(0, 10)];
  return !!s && s.dia === dia && (s.tipo === 'minisim' ? !codigo : s.codigo === (codigo || null));
}
/** Guía de la hora ENCAPS de una fecha ISO, o null (fuera de F1, fin de semana o día sin sesión). */
export function guiaEncapsDe(fecha: string): GuiaBloque | null { return G[fecha.slice(0, 10)] ?? null; }
export const GUIA_ENCAPS_FECHAS: string[] = Object.keys(G);
`;

// v6.05 (fix): controles nuevos — (1) ningún aviso de runners cita un día SKIP / protegido / fin de semana como «día de la regla»;
//   (2) META.version = _fechas_v6.json version. Antes el aviso del lun 28-dic decía «el vie 25-dic» (SKIP).
for (const [f, g] of Object.entries(GUIA)) {
  for (const m of String(g.aviso || '').matchAll(/\(regla: el (\S+ \d+-\w+),/g)) {
    const [, dm] = m[1].split(' '); const [dd, mm] = dm.split('-');
    const y = Number(f.slice(0, 4)) - (MES.indexOf(mm) > Number(f.slice(5, 7)) - 1 ? 1 : 0); // la regla cae antes de la sesión (dic → ene)
    const fecha = `${y}-${String(MES.indexOf(mm) + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    if (corta(fecha) !== m[1]) aborta(`${f}: el aviso de runners cita «el ${m[1]}», que no cuadra con el calendario (${fecha})`);
    if (NO_PLAN.has(fecha) || [0, 6].includes(new Date(fecha + 'T12:00:00Z').getUTCDay())) aborta(`${f}: el aviso de runners cita «el ${m[1]}» (${fecha}), que no es día de plan`);
  }
}
if (META.version !== F6.version) aborta(`ENCAPS_GUIA_META.version ${META.version} ≠ _fechas_v6.json ${F6.version}`);
// v6.06 (fix): los EJEMPLOS de la tabla «Cómo se consumen» de DATA/ENCAPS/BANCO_PROPIO/README.md (filas «| … | `--banco F` |» y «| … | `--eval F` |»)
//   son sesiones válidas del régimen vigente: --banco = banqueo1h de F1 sin pre-test de arranque · --eval = banqueo1h de mar-jue (antes decían
//   2026-10-28, que en la v6.06 ya no es día de plan). La bitácora del README (fechas de versiones anteriores) no se mira.
{
  const RM = path.join(BP, 'README.md');
  const malos = [];
  for (const [, op, f] of (fs.existsSync(RM) ? fs.readFileSync(RM, 'utf8') : '').matchAll(/^\| [^|\n]+ \| `--(banco|eval) (\d{4}-\d\d-\d\d)` \|/gm)) {
    const r = FILAS.find((x) => x.fecha === f), wd = new Date(f + 'T12:00:00Z').getUTCDay();
    if (!r || r.tipo !== 'banqueo1h' || (op === 'banco' ? PRETEST_FECHAS.has(f) : wd < 2 || wd > 4)) malos.push(`--${op} ${f}`);
  }
  if (malos.length) aborta(`BANCO_PROPIO/README.md: ejemplos que no son sesiones válidas de la ${F6.version}: ${malos.join(' · ')}`);
}
const sinGen = (s) => s.replace(/("generado": ")20\d\d-\d\d-\d\d(")/g, '$1$2').replace(/(\(generado )20\d\d-\d\d-\d\d(\))/g, '$1$2');
if (CHECK) {
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (sinGen(old) !== sinGen(ts)) { console.error('✗ src/lib/encapsGuia.ts no coincide con lo que genera gen_encaps_guia.js'); process.exit(1); }
  console.log(`OK — src/lib/encapsGuia.ts al día (${FILAS.length} sesiones · ${conRunner} con runner publicado · carril SÁBADO ${Object.keys(GUIA_SAB).length} guías · índice F2 ${Object.keys(F2_DIAS).length} filas)`);
} else {
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (old && sinGen(old) === sinGen(ts)) console.log(`= src/lib/encapsGuia.ts (sin cambios de contenido; conserva su fecha de generación)`);
  else { fs.writeFileSync(OUT, ts); console.log(`✓ src/lib/encapsGuia.ts (${FILAS.length} sesiones · ${conRunner} con runner publicado · carril SÁBADO ${Object.keys(GUIA_SAB).length} guías · índice F2 ${Object.keys(F2_DIAS).length} filas · ${Math.round(ts.length / 1024)} KB · DR LOPEZ «sáltate» en ${N_DRL} pasos lun-jue + ${N_DRL2} del carril sábado / plan B, ${N_DRL_PTR} con aviso delante)`); }
}
if (REACT_RES.length) console.log(`  «reactiva» (v7.01e, _cifras_anexo_f1.json › reactivar): ${REACT_RES.join(' · ')}`);
if (avisos.length) console.warn([...new Set(avisos)].map((a) => '⚠ ' + a).join('\n'));
if (!vaultMontado) console.warn('⚠ vault de Obsidian no montado: no se comprobó que las notas existan');
if (MANANA_DESFASADA) { console.error(`✗ ${MANANA_DESFASADA}`); process.exitCode = 1; }
for (const m of EVAL_DIA_FALTA) { console.error(`✗ ${m}`); process.exitCode = 1; } // v7.02e (revisión 2): la eval_dia que falta (no aborta: el .ts ya está escrito)

if (INFORME) {
  const L = ['| Fecha | D | Tipo | Qué (principal) | Eval 16:15 | Runner(s) | Material del Drive / fichas | Obsidian | Proyecto Claude |', '|---|---|---|---|---|---|---|---|---|'];
  const finSem2 = (() => { const d = new Date(FILAS[0].fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 11); return d.toISOString().slice(0, 10); })(); // v6.05: viernes de la semana 2
  for (const t of TABLA.filter((x) => x.fecha <= finSem2)) L.push(`| ${corta(t.fecha)} | ${t.dia} | ${t.tipo} | ${t.principal} | ${t.eval} | ${t.runners} | ${t.material} | ${t.obs} | ${t.proyecto} |`);
  fs.writeFileSync(INFORME, L.join('\n') + '\n');
  console.log('✓ informe ' + INFORME);
}
