/**
 * verificar_v6.js — verificaciones del Lote 1A (V6_ESPEC §H) sobre el usmleStep1Daily.ts GENERADO (cargado con cargar_ts.js, es decir,
 * las funciones y arrays REALES del .ts) y sobre los generadores.
 *   node verificar_v6.js [--out dias_t2.json] [--sin-matriz]
 *     --out         dónde exportar DIAS_T2 a JSON para V1 (por defecto, el directorio temporal del sistema)
 *     --sin-matriz  no compara el port con la referencia en los escenarios de §B3 (más rápido)
 *     --regen <dir> además compara el port con las salidas guardadas por la espec (v600/espec/regen/*.json)
 * Comprueba:
 *   V1   node ref_v6/v1_check.js <DIAS_T2 exportado> → exit 0 (multiset de contenido v5.20 = 0 · sub ⊇ subV520 · 8 campos DiaUSMLE)
 *   V2   DIAS_T2 = salida de ref_v6/gen_tramo2_ref.js con el MISMO escenario (incl. --f1-filas) y, en el escenario base, = la
 *        referencia guardada (v6.01: tramo2_14mar_27sep_v601.json · v6.00: tramo2_14mar_27sep.json) en TODAS las claves (las dos direcciones)
 *   V2+  matriz port (gen_tramo2.js) vs referencia en los escenarios de §B3 + las pruebas de congelado/NO-GO/pendientes de espec/regen
 *        (misma salida y mismo código de salida: déficit = exit 2 en los dos)
 *   V2b  uWorld FRESCO planificado ≤ 3.659 y ninguna fila de reactivación/colchón/reentrada declara uWorld fresco
 *   V3   fechas USMLE fuera de SKIP_V6 y de protegidos (salvo el ritual) · sábados solo ≥ serums.inicio · 0 domingos · D1 = f1.inicio ·
 *        conjunto de fechas = esDiaPlan(iso, 'usmle') de fechasV6.ts
 *   F1   v6.01: cada fila de F1 = el contenido v5.20 de su posición en el orden D1-D57 · D79 · C1 · C2 (sub igual salvo la hora de
 *        D10/D25/D40/D55) con fecha = hábil de F1 de su posición y nivelUW/qDia/franjaNota = la regla de gen_usmle_v5.js re-derivada aquí;
 *        lo que no cabe: C1/C2 consumidos y el temario (D79) en el tramo 2 con dOrig (T3, N1 · 30Q) · hitos F1 en su D# con su hora
 *   API  faseDe / esViernesNivel4 / esDiaTaper / esDiaRitual / semanaDe / diaDe / diaAnterior / diaPrevio / ventana7d / hitosDelPlan /
 *        DAILY_META / USMLE_TAPER / FRANJAS / FRANJAS_F4 · obsidianMap y diaInicio apuntan a d existentes · 0 textos de la v5.20
 * v6.00 (6-oct-2026): nuevo. Sale con exit 1 si algo falla.
 * v6.01 (10-oct-2026): corrimiento D1 mié 7-oct → lun 12-oct (F1 = 57 hábiles: D1-D57; C1/C2 consumidos; v5.20 D79 desplazada al tramo 2).
 *   V2 pasa --f1-filas (escenario.f1Filas) a la referencia y el escenario base se compara con tramo2_14mar_27sep_v601.json · V2+ corre la
 *   matriz con --f1-filas del JSON y, aparte, la COMPATIBILIDAD v6.00 (--f1-filas 58 = tramo2_14mar_27sep.json, y las salidas guardadas
 *   de la espec con --regen) · F1 = contenido v5.20 con las fechas NUEVAS y la regla de niveles · ESPERADO de DAILY_META v6.01 ·
 *   API con los rangos reales (D1-D57) · textos: 0 restos de la v6.00 de F1 («mié 7-oct», «D1-D60», «D59-D60»…) fuera de bitácora.
 * v6.02 (17-oct-2026): corrimiento D1 lun 12-oct → lun 19-oct (F1 = 52 hábiles) con HITOS ANCLADOS (gen_tramo2.colocarF1): F1 = v5.20
 *   D1-D51 + D55 (NBME 28 en el slot 52, mié 30-dic) y van al tramo 2 D52, D53, D54, D56, D57, D79 (T3-T8). V2 base =
 *   tramo2_14mar_27sep_v602.json (la referencia base se elige por --f1-filas: 58 → v6.00 · 57 → v6.01 · 52 → v6.02) · V2+ = matriz con
 *   --f1-filas 52 + COMPATIBILIDAD v6.00 (58) y v6.01 (57, base = tramo2_14mar_27sep_v601.json) · F1: el contenido de cada d = el de su
 *   origen en la colocación (escenario.origenF1 = colocarF1), hitos de F1 TODOS en F1 (en su D# o en los últimos slots), desplazadas con
 *   su nivel por la regla (posición entre las desplazadas del sistema; viernes N4) · estadoUSMLE con fechas derivadas de F1 · ESPERADO v6.02
 *   · textos: 0 restos de la F1 v6.00 NI de la v6.01 («lun 12-oct», D1-D57, Día n/57, hitos/gates/deload v6.01) fuera de bitácora.
 * v6.02 (17-oct): control nuevo «F1 · etiqueta de las desplazadas»: con hitos anclados el sub empieza por «DE F1 → TRAMO 2 (…; era v5.20
 *   D#) · » (antes «era la fila 52…58 de F1», ambiguo); sin hitos re-ubicados, la etiqueta vieja (las referencias v6.00/v6.01 de la matriz
 *   de compatibilidad siguen saliendo byte a byte con ella).
 * v6.03 (20-oct-2026): corrimiento D1 lun 19-oct → mié 21-oct (F1 = 50 hábiles, misma regla de hitos anclados): F1 = v5.20 D1-D49 + D55
 *   (NBME 28 en el slot 50, mié 30-dic) y van al tramo 2 D50-D54, D56, D57, D79 (T3-T10). V2 base = tramo2_14mar_27sep_v603.json
 *   (--f1-filas 50) · V2+ = matriz con --f1-filas 50 (el caso «último d de F1 + uno fuera» se deriva de --f1-filas) + COMPATIBILIDAD
 *   v6.00 (58), v6.01 (57) y v6.02 (52, base = tramo2_14mar_27sep_v602.json, byte a byte desde gen_tramo2_ref.js --f1-filas 52; la
 *   colocación esperada de cada versión se declara aparte porque la v6.02 ya tenía un hito fuera de su D#) · hitos F1 v6.03 · estadoUSMLE
 *   con el lun 19 y el mar 20 (perdidos) → D1 mié 21 no exacta · ESPERADO v6.03 · textos: 0 restos de la F1 v6.02 («lun 19-oct», D1-D52,
 *   Día n/52, NBME 28 = D52, hitos en viernes vie 30-oct / vie 20-nov / vie 11-dic, gates mié 11-nov / mié 9-dic, deload lun 23-nov,
 *   colchón «28 filas ≈ 73,5 h») en los ficheros USMLE de src/lib (los de otros ámbitos —homeBriefing, componentes— solo AVISAN, ⚠).
 * v6.04 (21-oct-2026): EXAMEN Step 1 lun 27-sep → lun 25-oct-2027 (decisión de Joseph; F1 sin cambio). La referencia del escenario base se
 *   elige por (--f1-filas, examen): 50|2027-10-25 → tramo2_14mar_25oct_v604.json (= gen_tramo2_ref.js 2027-03-14 2027-10-25 --f1-filas 50) ·
 *   la matriz usa el examen base vigente (EX) en los escenarios que congelan sobre la base y conserva 14-mar → 27-sep como escenario más ·
 *   el NO-GO 27-sep → 25-oct congela sobre la base 27-sep de las mismas filas de F1 (v6.03) · COMPATIBILIDAD v6.03 (--f1-filas 50, examen
 *   27-sep, base = tramo2_14mar_27sep_v603.json) · ESPERADO / USMLE_TAPER / estadoUSMLE v6.04 · textos v6.04: 0 restos del examen v6.03
 *   (examen 27-sep, GO/NO-GO 9-ago, ritual sáb 25-sep, viaje dom 26-sep, T158, colchón 24 filas ≈ 63 h, ventana 31-ago → 27-sep).
 * v6.05b (24-oct-2026, verificación adversarial): + «F4 · inducción» (filas partidas a 1,3125 h en la inducción / 2,625 h en el resto de F4,
 *   unidad = 5,25 h, contenido en 4 = 2 de pre-test + deep prime + 2 de consolidación) · + «guía USMLE» sobre src/lib/usmleGuia.ts: la cola
 *   de vídeo al cierre de F1 tiene que verse entera en pasos de fechas del tramo 2 (FALLA si la cola no está vacía y ninguna fila la
 *   referencia), colaAlCierreTramo2 = [], cada desplazada de F1 con su guía en su fecha T (7 franjas de F3, Σ pasos = franja), 0 fechas huérfanas.
 * v6.05 (24-oct-2026): corrimiento D1 mié 21-oct → lun 26-oct (la semana del 19 sin estudio; examen lun 25-oct-2027 sin cambio). F1 = 47 hábiles
 *   con la misma regla de hitos anclados: F1 = v5.20 D1-D46 + D55 (NBME 28 en el slot 47, mié 30-dic) y van al tramo 2 D47-D54, D56, D57, D79
 *   (T3-T13). V2 base = tramo2_14mar_25oct_v605.json (47|2027-10-25 = gen_tramo2_ref.js 2027-03-14 2027-10-25 --f1-filas 47) · V2+ = matriz con
 *   --f1-filas 47 (el previo del NO-GO 27-sep → 25-oct, si no hay referencia 27-sep guardada con esas filas de F1, se genera con la referencia
 *   en el temporal) + COMPATIBILIDAD v6.04 (--f1-filas 50, examen 25-oct, base = tramo2_14mar_25oct_v604.json byte a byte; sus escenarios usan
 *   el examen de su versión y su NO-GO congela sobre la base v6.03) · hitos F1 v6.05 · estadoUSMLE con el 21-25 oct (sin sesión) → D1 lun 26
 *   no exacta · ESPERADO v6.05 · textos v6.05: 0 restos de la F1 v6.03/v6.04 (D1 mié 21-oct, UWSA1/D2 jue 22-oct, D1-D50, Día n/50, NBME 28 =
 *   D50, NBME 25-27 en martes mar 3-nov / mar 24-nov / mar 15-dic, gates vie 13-nov / vie 11-dic, colchón «48 filas ≈ 126 h», T3-T10, «S n/43»)
 *   en los ficheros USMLE de src/lib (los de otros ámbitos solo AVISAN, ⚠).
 * v6.06 (31-oct-2026): corrimiento D1 lun 26-oct → lun 2-nov (la semana del 26-oct sin estudio; examen lun 25-oct-2027 sin cambio). F1 = 42
 *   hábiles con la regla de hitos anclados + REGLA NUEVA del DAY-AFTER COMPLETO (gen_tramo2.slotsHitosF1): el NBME 27 (v5.20 D40) se adelanta
 *   una semana de plan, slot 40 → 35 (vie 18-dic), porque su Day-After (4 filas) chocaba con el NBME 28 del slot 42. F1 = v5.20 D1-D34 ·
 *   NBME 27 · D35-D39 · D41 · NBME 28 y van al tramo 2 D42-D54, D56, D57, D79 (16, T3-T18). V2 base = tramo2_14mar_25oct_v606.json
 *   (42|2027-10-25 = gen_tramo2_ref.js 2027-03-14 2027-10-25 --f1-filas 42) · V2+ = matriz con --f1-filas 42 + COMPATIBILIDAD v6.05 (47, examen
 *   25-oct, base = tramo2_14mar_25oct_v605.json byte a byte; su NO-GO congela sobre la base 27-sep con 47 filas, generada con la referencia) ·
 *   control NUEVO «F1 · Day-After completo» (re-deriva la regla: base min(D#, N − (H − 1 − k)), adelantos de 5 filas, ningún Day-After pisa
 *   el hito siguiente, y el hito no se adelanta más de lo necesario) · hitos F1 v6.06 · estadoUSMLE con el 26-oct → 1-nov (sin sesión) → D1
 *   lun 2-nov no exacta · ESPERADO v6.06 · textos v6.06: 0 restos de la F1 v6.05 (D1 lun 26-oct, D1-D47, Día n/47, NBME 28 = D47, NBME 25
 *   vie 6-nov, NBME 26 vie 27-nov, NBME 27 = D40, gates mié 18-nov / mié 16-dic, colchón «42 filas ≈ 110 h», T3-T13, d 103-113, «S n/42»)
 *   en los ficheros USMLE de src/lib (los de otros ámbitos solo AVISAN, ⚠). Ojo: la v6.06 vuelve a usar fechas de hitos de versiones
 *   anteriores (vie 13-nov = NBME 25 · vie 4-dic = NBME 26, como NBME 26/27 de la v6.01): hoy solo aparecen en bitácora o calculadas en
 *   tiempo de ejecución; si un texto USMLE las escribe a mano fuera de bitácora, «textos v6.02» lo marcará (escribirlas con hitoTxt/fF1).
 * v6.06 (fix, 31-oct-2026): control NUEVO «F3 · 16:15 REENTRADA» (la 16:15 no rota a un sistema aún no estudiado: F1 + cada desplazado tras
 *   su última fila T; orden de la familia SISTEMAS_ROT_16; T1 con el nº real de sistemas de F1) — re-derivado de las filas. Las
 *   COMPATIBILIDADES v6.03 / v6.04 / v6.05 (sin Heme/Onco en F1, rotación fija de 9) corren con --rotacion-9 (rot9: escenarios, refArgs y
 *   previo del NO-GO) y siguen saliendo byte a byte; v6.00-v6.02 sin él. V2 base = tramo2_14mar_25oct_v606.json regenerada (T1 + T8-T32).
 * v6.07 (8-nov-2026): F1 del Step = solo las mañanas de step1.f1_dias_semana (mar · jue → 15 filas, mar 10-nov → mar 29-dic) y REGLA NUEVA de
 *   la colocación: «un hito de F1 que no cabe con su Day-After completo pasa al tramo 2» (gen_tramo2.slotsHitosF1: prefijo de hitos; si el NBME
 *   28 no queda, el último hito que queda también lleva su Day-After dentro de F1). Controles: F1 = V6.diasStepF1De (no los hábiles L-V) ·
 *   hitos F1 = el PREFIJO (UWSA1 D1 mar 10-nov · NBME 25 D10 jue 10-dic) y el siguiente hito NO cabría (re-derivado) · «Day-After completo»
 *   con la regla v6.07 (el último hito, si no es el NBME 28, también con su Day-After dentro de F1) · hitos desplazados al tramo 2 = fila
 *   'hito' (uid H<D>, sub con «DE F1 → TRAMO 2 …») y Day-After en franjas si cae en F3 (sin fila; las 4 filas siguientes no son hito) o fila
 *   'day_after' (uid DA<D>) en la fila siguiente si cae en F4 · V2 base por (filas, examen) o, si no está en REFS_BASE, el fichero
 *   ref_v6/tramo2_14mar_<examen>_<versión>.json (v6.07: se guarda cuando Joseph decida la fecha: con el 25-oct hay DÉFICIT) · COMPATIBILIDAD
 *   v6.06 (42 L-V, examen 25-oct, base tramo2_14mar_25oct_v606.json byte a byte) · estadoUSMLE: un día de F1 sin Step → la siguiente fila (no
 *   exacta) · DAILY_META / USMLE_TAPER con las fechas del JSON y de las filas (no literales de un examen) · guía: desplazadas de F3 con guía
 *   por franja; las de F4 sin guía (plantilla por turno) · días de F1 sin Step (Anki 05:00) y días de cola de F4 (bloque A 04:05-04:35) no
 *   son huérfanos · textos v6.07: 0 restos de la F1 v6.06.
 * v6.08 (14-nov-2026): re-fecha real, D1 de todo = lun 16-nov (F1 32 hábiles; Step 1 mar · jue = 13 filas, mar 17-nov → mar 29-dic). La semana
 *   de plan de la regla del Day-After completo = mañanas de Step por semana (gen_tramo2.SEMANA_PLAN = step1.f1_dias_semana.length = 2): UWSA1
 *   D1 mar 17-nov · NBME 25 v5.20 D10 → D8 jue 10-dic (Day-After D9-D12) · 45 desplazadas. V2 base = tramo2_14mar_2027-12-06_v608.json
 *   (13|2027-12-06 = gen_tramo2_ref.js 2027-03-14 2027-12-06 --f1-filas 13 --semana-plan 2) · V2/V2+ pasan --semana-plan explícito (port y
 *   referencia) · COMPATIBILIDAD v6.07 (15 filas mar · jue, examen 6-dic, base tramo2_14mar_2027-12-06_v607.json byte a byte, generada con la
 *   semana de 5 filas fija de entonces) y las v6.00-v6.06 (L-V) con --semana-plan 5 · hitos F1 v6.08 · ESPERADO v6.08 (ESP_V608) · control
 *   NUEVO «Day-After de un hito desplazado a F3: sus 4 filas siguientes, en F3» (si alguna cae en F4 —plantilla por turno, sin 18:00— el
 *   trozo no tiene franja: avisa ⚠ y lo lista; la guía lo marca como DECISIÓN DE JOSEPH) · textos v6.08: 0 restos de la F1 v6.07 (UWSA1 mar
 *   10-nov, D1-D15, Día n/15, NBME 25 = D10, Day-After D11-D14, colchón «14 filas ≈ 37 h», 43 desplazadas, NBME 26/27/28 vie 2-abr / vie
 *   23-abr / jue 3-jun, gates lun 22-mar / mié 21-abr, «S n/46») ni de la corrida v6.07e (UWSA1 dom 15 · vie 13 · jue 12 · mié 11-nov).
 *   Fix revisión 14-nov (est2): un hito desplazado de F1 que cae en F4 lleva la ventana L-S de su semana (NBME 28 → lun 7 → sáb 12-jun) para
 *   que serumsTurnos.ordenSemana lo trate como a los NBME 30-33; la v6.07 (y v6.00-v6.06, sin efecto) se reproducen con --hito-f4-sin-ventana.
 * v7.00 (sáb 28-nov-2026 · DISEÑO D2-D3): Step 1 en PAUSA desde el D1 de F1 → DIAS = [] (CERO) y el tramo 2 PARTE DE CERO (escenario.partirDeCero:
 *   sin REENTRADA, NBME 29 y 30 en la cola, orden 25 → 30) sin el UWSA1 (hueco del UWSA3) ni D2-D4 (escenario.mantF1: el mantenimiento). V2/V2+ pasan
 *   --excluir-f1 / --partir-de-cero a port y referencia (base = ref_v6/tramo2_14mar_2027-12-20_v700.json) + COMPATIBILIDAD v6.08 · F1: controles de CERO
 *   (desplazadas = D5-D57 + D79 en orden, etiqueta «Step 1 en pausa en F1», NBME en orden 25 → 33, NBME 25 = línea base, T1 sin reentrada) · API con
 *   las fechas v7.00 (pausa desde el 30-nov, examen 20-dic-2027) · guía: Anki 05:00-05:10 de la pausa (el D1, preset) + las 18 sesiones de mantenimiento
 *   (Mehlman, 1 subtema por semana, Σ pasos = franja, dentro de su franja).
 * v6.10b (mar 17-nov-2026, decisión 4 de Joseph — PALMERTON_NIVEL0_ARRANQUE §8.2 A1-A6): el UWSA1 (v5.20 D1) SALE DE F1 y toma el hueco del UWSA3
 *   opcional en el tramo 2 (escenario.uwsa1Tramo2: T82 mar 29-jun-2027 + su Day-After T83). F1 = D2-D13 (12 mañanas mar · jue, jue 19-nov → mar 29-dic,
 *   las fechas v6.09) con la colocación de 13 ranuras (la 1.ª, la del UWSA1, sin fecha: OFF = 1) y nivelUW/qDia por la regla del NIVEL 0-1. V2: el
 *   tramo 2 = la referencia salvo T82/T83 (las claves del cambio declarado, comprobadas aparte) · V1 (v1_check.js): el UWSA1 del tramo 2 ya no es baseline.
 *   Guía: el Anki de las 05:00 del D2 lleva los vídeos de MÉTODO (mazo vacío; regla del chat USMLE) y F1 ya no tiene la consolidación N1/N2 de la v6.09.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const V6 = require('../gen_fechas_v6');
const { ROOT, cargarUsmleDaily, cargarFechasV6TS, cargarModuloTS } = require('./cargar_ts');
const { ORIGEN_F1_TEMARIO, F1_FILAS_V600, colocarF1, DAY_AFTER_FILAS, SEMANA_PLAN, SISTEMAS_ROT_16, RX_ROT_16 } = require('./gen_tramo2');

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const REF = path.join(__dirname, 'ref_v6');
const fallos = [];
const ok = (cond, que, detalle = '') => { console.log(`${cond ? '✓' : '✗'} ${que}${detalle ? ' · ' + detalle : ''}`); if (!cond) fallos.push(que); return cond; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const normSub = (s) => s.replace(/\d{2}:\d{2}-\d{2}:\d{2}/g, '');

const F = V6.cargarFechasV6();
const U = cargarUsmleDaily();
const FV = cargarFechasV6TS();
const { DIAS, DIAS_T2, DIAS_TODOS } = U;
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'usmle_dias_v6.json'), 'utf8'));
const V520 = JSON.parse(fs.readFileSync(path.join(REF, 'dias_v520.json'), 'utf8'));
const byD = Object.fromEntries(V520.map((x) => [x.d, x]));
const ESC = J.escenario;
const F1F = ESC.f1Filas != null ? ESC.f1Filas : F1_FILAS_V600; // v6.01: filas de temario de F1 (57 · v6.02: 52 · v6.03/v6.04: 50 · v6.05: 47 · v6.06: 42) → --f1-filas de la referencia
const DESPL = ESC.desplazadasF1 || [];
// referencia guardada del escenario base por (nº de filas de temario de F1 | examen) (v6.00 58 · v6.01 57 · v6.02 52 · v6.03 50 con examen
// 27-sep · v6.04: 50 con examen 25-oct · v6.05: 47 con examen 25-oct · v6.06: 42 con examen 25-oct)
const REFS_BASE = { '58|2027-09-27': 'tramo2_14mar_27sep.json', '57|2027-09-27': 'tramo2_14mar_27sep_v601.json', '52|2027-09-27': 'tramo2_14mar_27sep_v602.json',
  '50|2027-09-27': 'tramo2_14mar_27sep_v603.json', '50|2027-10-25': 'tramo2_14mar_25oct_v604.json', '47|2027-10-25': 'tramo2_14mar_25oct_v605.json',
  '42|2027-10-25': 'tramo2_14mar_25oct_v606.json', '15|2027-12-06': 'tramo2_14mar_2027-12-06_v607.json', '13|2027-12-06': 'tramo2_14mar_2027-12-06_v608.json' };
// v6.07: si (filas, examen) no está en REFS_BASE, vale el fichero ref_v6/tramo2_14mar_<examen>_<versión>.json (se guarda al decidir la fecha)
const REF_BASE = REFS_BASE[`${F1F}|${ESC.examen}`] || (fs.existsSync(path.join(REF, `tramo2_14mar_${ESC.examen}_${F.version.replace('.', '')}.json`)) ? `tramo2_14mar_${ESC.examen}_${F.version.replace('.', '')}.json` : null);
const EX = ESC.examen; // v6.04: examen del escenario base vigente (25-oct; v6.00-v6.03: 27-sep)
const REF_BASE_27SEP = REFS_BASE[`${F1F}|2027-09-27`] || null; // base 27-sep con las mismas filas de F1 (previo del NO-GO 27-sep → 25-oct)
// v6.10b: el UWSA1 (ranura 1) salió de F1 al tramo 2 → F1 = D2-D13 y la colocación es la de 13 ranuras (OFF = 1; NSLOT = d de la última fila)
// v7.00: CERO = F1 sin mañanas de Step (pausa desde el D1) y tramo 2 partiendo de cero → sin ranuras (NSLOT 0) ni desfase
const CERO = DIAS.length === 0 && !!ESC.partirDeCero;
const UW1 = ESC.uwsa1Tramo2 || null, OFF = UW1 && !CERO ? 1 : 0, NSLOT = CERO ? 0 : DIAS.length + OFF;
// v7.00: opciones del tramo 2 «partiendo de cero» (gen_tramo2 / gen_tramo2_ref: --excluir-f1 · --partir-de-cero), también en la matriz
const V7A = [...((ESC.excluirF1 || []).length ? ['--excluir-f1', ESC.excluirF1.join(',')] : []), ...(ESC.partirDeCero ? ['--partir-de-cero'] : [])];
const filaF1 = (d) => DIAS.find((x) => x.d === d);
const COLOC = colocarF1(NSLOT, byD); // v6.02: colocación de F1 (hitos anclados) = la que usó gen_usmle_v5.js
console.log(`USMLE ${U.DAILY_META.version} · DIAS ${DIAS.length} · DIAS_T2 ${DIAS_T2.length} · escenario ENCAPS ${ESC.encaps} · examen ${ESC.examen} · SERUMS ${ESC.serums}${ESC.congelarHasta ? ' · congelado ≤ ' + ESC.congelarHasta : ''}`);
ok(eq(DIAS, J.DIAS) && eq(DIAS_T2, J.DIAS_T2), 'el .ts contiene exactamente la salida de gen_usmle_v5.js (usmle_dias_v6.json)');

// ── V1 ──
{
  const out = path.resolve(opt('--out') || path.join(os.tmpdir(), 'usmle_dias_t2_v6.json'));
  fs.writeFileSync(out, JSON.stringify(DIAS_T2, null, 1));
  const r = spawnSync(process.execPath, [path.join(REF, 'v1_check.js'), out], { cwd: REF, encoding: 'utf8' });
  ok(r.status === 0, 'V1 · node ref_v6/v1_check.js <DIAS_T2 exportado> → exit ' + r.status, (r.stdout || '').trim().split('\n').pop() + ' · ' + out);
}

// ── V2 ──
// v6.10b: claves del cambio DECLARADO del tramo 2 (el UWSA1 en el hueco del UWSA3 opcional: su fila y la de su Day-After); el resto, byte a byte
const EXC_T2 = UW1 ? { [UW1.t]: new Set(['dOrig', 'forma', 'nombre', 'sub', 'subV520', 'system', 'tier', 'bbCh', 'bbVid', 'uw', 'mat', 'matType', 'palm']), [UW1.t + 1]: new Set(['sub']) } : {};
function difFilas(a, b, exc = EXC_T2) {
  const d = [];
  if (a.length !== b.length) d.push(`nº de filas ${a.length} ≠ ${b.length}`);
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const ex = exc[i + 1] || new Set();
    const ka = Object.keys(a[i]).filter((k) => !ex.has(k)).sort(), kb = Object.keys(b[i]).filter((k) => !ex.has(k)).sort();
    if (!eq(ka, kb)) d.push(`T${i + 1} claves ${ka.filter((k) => !kb.includes(k)).join(',')} | ${kb.filter((k) => !ka.includes(k)).join(',')}`);
    for (const k of new Set([...ka, ...kb])) if (!eq(a[i][k], b[i][k])) d.push(`T${i + 1}.${k}`);
  }
  return d;
}
function argsEscenario(e) {
  const a = [e.encaps, e.examen, e.serums];
  if (e.congelarHasta) a.push('--congelar-hasta', e.congelarHasta, '--previo', path.resolve(__dirname, e.previo), ...(e.examenPrevio ? ['--examen-previo', e.examenPrevio] : []));
  if (e.pendientes && e.pendientes.length) a.push('--pendientes', e.pendientes.join(','));
  if (e.pendientesF1 && e.pendientesF1.length) a.push('--pendientes-f1', e.pendientesF1.join(','));
  a.push('--f1-filas', String(e.f1Filas != null ? e.f1Filas : F1_FILAS_V600));
  a.push('--semana-plan', String(SEMANA_PLAN)); // v6.08: semana de plan de F1 explícita (port y referencia leen el mismo JSON, pero no se supone)
  if ((e.excluirF1 || []).length) a.push('--excluir-f1', e.excluirF1.join(',')); // v7.00
  if (e.partirDeCero) a.push('--partir-de-cero'); // v7.00
  const proteg = [...V6.ctxDe(F).adjudicacion.map((p) => p.fecha), ...(e.protegExtra || [])];
  if (proteg.length) a.push('--proteg', proteg.join(','));
  return a;
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'v6_t2_'));
function correr(script, args, tag) {
  const json = path.join(TMP, tag + '.json');
  const r = spawnSync(process.execPath, [script, ...args, '--json', json], { cwd: path.dirname(script), encoding: 'utf8' });
  return { status: r.status, out: fs.existsSync(json) ? JSON.parse(fs.readFileSync(json, 'utf8')) : null, stderr: r.stderr };
}
{
  if (ESC.congelarHasta && ESC.previo && !fs.existsSync(path.resolve(__dirname, ESC.previo))) console.log('⚠ V2: el --previo de la última corrida ya no existe; se compara solo con la regeneración actual');
  const ref = correr(path.join(REF, 'gen_tramo2_ref.js'), argsEscenario(ESC), 'v2_ref');
  const d = ref.out ? difFilas(DIAS_T2, ref.out) : ['la referencia no generó salida: ' + ref.stderr];
  ok(ref.status === 0 && d.length === 0, 'V2 · DIAS_T2 = ref_v6/gen_tramo2_ref.js con el mismo escenario, en todas las claves', d.length ? d.slice(0, 8).join(' · ') : `${DIAS_T2.length} filas · 0 diferencias`);
  // escenario base = sin congelado, sin recuperaciones F1 (v6.02: pendientesF1 = solo recuperaciones; un d > f1Filas se ignora), sin protegidos extra, fechas base
  const base = !ESC.congelarHasta && ESC.pendientesF1.every((d) => d > F1F) && !ESC.protegExtra.length && ESC.encaps === '2027-03-14' && ESC.examen === F.step1.examen && ESC.serums === '2027-05-03';
  if (base && !REF_BASE) ok(false, `V2 · no hay referencia guardada para --f1-filas ${F1F} y examen ${ESC.examen} (REFS_BASE)`);
  else if (base) {
    const d2 = difFilas(DIAS_T2, JSON.parse(fs.readFileSync(path.join(REF, REF_BASE), 'utf8')));
    ok(d2.length === 0, `V2 · DIAS_T2 = ref_v6/${REF_BASE} (escenario base, --f1-filas ${F1F}, examen ${ESC.examen}) en todas las claves`, d2.length ? d2.slice(0, 8).join(' · ') : '0 diferencias');
  } else console.log('⚠ V2: escenario no base (congelado / recuperaciones F1 / protegidos extra): solo se compara con la regeneración de la referencia');
  // v6.10b · el cambio declarado: el UWSA1 (v5.20 D1, prueba de resistencia) en la fila del UWSA3 opcional (misma fecha, ventana, hora, 160Q, h, nivel)
  //   y su Day-After en la fila siguiente; ningún otro hito ni fila se mueve
  if (UW1 && ref.out) {
    const h = DIAS_T2[UW1.t - 1], r0 = ref.out[UW1.t - 1], da = DIAS_T2[UW1.t], da0 = ref.out[UW1.t], v = byD[1];
    const mal = [];
    if (!(r0 && r0.tipo === 'hito' && r0.forma === 'UWSA3')) mal.push(`la referencia no tiene el UWSA3 opcional en T${UW1.t}`);
    if (!(h && h.tipo === 'hito' && h.dOrig === 1 && h.forma === 1 && h.fecha === UW1.fecha && eq(h.ventana, r0 && r0.ventana) && h.qDia === 160 && h.nivelUW === 5 && h.h === (r0 && r0.h))) mal.push(`T${UW1.t} no es el UWSA1 con la fecha, ventana, 160Q y horas del hueco`);
    if (!(h && /^🎯 UWSA1 — PRUEBA DE RESISTENCIA \(07:00-11:15\)/.test(h.sub) && h.subV520 === v.sub && ['system', 'tier', 'bbCh', 'bbVid', 'uw', 'mat', 'matType', 'palm'].every((k) => eq(h[k], v[k])))) mal.push(`T${UW1.t}: campos ≠ v5.20 D1 o sub sin «UWSA1 — PRUEBA DE RESISTENCIA (07:00-11:15)»`);
    if (!(da && da0 && da.tipo === 'day_after' && da.sub === da0.sub.replace(`DAY-AFTER del ${r0.nombre}`, `DAY-AFTER del ${h.nombre}`))) mal.push(`T${UW1.t + 1}: no es el Day-After del UWSA1`);
    ok(mal.length === 0, `V2 · cambio declarado (v6.10b): el UWSA1 (v5.20 D1) sale de F1 y toma el hueco del UWSA3 opcional en T${UW1.t} (${V6.f(UW1.fecha)}) con su Day-After en T${UW1.t + 1}`, mal.join(' · ') || `${h.sub.slice(0, 90)}… · ${da.sub.slice(0, 50)}…`);
  }
}

// ── V2+ · matriz port vs referencia (§B3 «Otros escenarios» + pruebas de regen) ──
if (!argv.includes('--sin-matriz')) {
  const base = path.join(REF, REF_BASE || 'tramo2_14mar_25oct_v606.json');
  const fEX = V6.f(EX).slice(4); // «25-oct» (v6.00-v6.03: «27-sep»)
  const F1A = ['--f1-filas', String(F1F), '--semana-plan', String(SEMANA_PLAN), ...V7A]; // v7.00: + --excluir-f1 / --partir-de-cero // v6.01: todos los escenarios con las filas de F1 vigentes (port y referencia) · v6.08: + la semana de plan
  // v6.04: previo del NO-GO 27-sep → 25-oct = la base 27-sep con las MISMAS filas de F1 (v6.04: la referencia guardada v6.03) · v6.05: no hay
  //   referencia 27-sep guardada con 47 filas de F1 → se genera con la referencia (gen_tramo2_ref.js 2027-03-14 2027-09-27 --f1-filas 47)
  const base27 = REF_BASE_27SEP ? path.join(REF, REF_BASE_27SEP) : (correr(path.join(REF, 'gen_tramo2_ref.js'), ['2027-03-14', '2027-09-27', ...F1A], 'base27'), path.join(TMP, 'base27.json'));
  if (!fs.existsSync(base27)) ok(false, 'V2+ · no se pudo generar la base 27-sep (previo del NO-GO) con --f1-filas ' + F1F);
  const MATRIZ = [
    [`14-mar → ${fEX} (base)`, ['2027-03-14', EX]],
    ...(EX !== '2027-09-27' ? [['14-mar → 27-sep', ['2027-03-14', '2027-09-27']]] : []), // v6.04: la base de v6.00-v6.03, como escenario más
    ['14-mar → 31-ago', ['2027-03-14', '2027-08-31']],
    ['21-mar → 31-ago', ['2027-03-21', '2027-08-31']],
    ['21-mar → 27-sep', ['2027-03-21', '2027-09-27']],
    ['4-abr → 27-sep', ['2027-04-04', '2027-09-27']],
    ['11-abr → 27-sep', ['2027-04-11', '2027-09-27']],
    ['18-abr → 27-sep (déficit 3 u)', ['2027-04-18', '2027-09-27']],
    ['18-abr → 27-sep --permitir-deficit', ['2027-04-18', '2027-09-27', '--permitir-deficit']],
    ['18-abr → 25-oct', ['2027-04-18', '2027-10-25']],
    ['25-abr → 25-oct', ['2027-04-25', '2027-10-25']],
    ['25-abr → 27-sep (déficit 8 u)', ['2027-04-25', '2027-09-27']],
    [`SERUMS jue 6-may (14-mar → ${fEX})`, ['2027-03-14', EX, '2027-05-06']],
    ['--proteg 2027-05-10 (adjudicación)', ['2027-03-14', EX, '--proteg', '2027-05-10']],
    ['--pendientes-f1 17,58', ['2027-03-14', EX, '--pendientes-f1', '17,58']],
    ['--pendientes-f1 17,23 (recuperaciones + la desplazada)', ['2027-03-14', EX, '--pendientes-f1', '17,23']],
    // v6.03: derivado de --f1-filas (v6.02: 51,53 · v6.03: 49,51): el último d de temario de F1 (el d F1F es el NBME 28) + un d fuera de F1
    // v7.00: sin filas de temario en F1 (F1F = 0) no hay «último d de F1»: el caso no existe
    ...(F1F > 0 ? [[`--pendientes-f1 ${F1F - 1},${F1F + 1} (último d de temario de F1 + un d fuera de F1, que se ignora)`, ['2027-03-14', EX, '--pendientes-f1', `${F1F - 1},${F1F + 1}`]]] : []),
    // v7.00: el plan B del 27-dic y el NO-GO del lun 1-nov (base 20-dic → 27-dic, congelado ≤ 1-nov sobre la base)
    ...(EX === '2027-12-20' ? [['14-mar → 27-dic (plan B)', ['2027-03-14', '2027-12-27']], ['NO-GO base 20-dic → 27-dic (≤ 1-nov)', ['2027-03-14', '2027-12-27', '--congelar-hasta', '2027-11-01', '--previo', base, '--examen-previo', '2027-12-20']]] : []),
    ['NO-GO base 27-sep → 25-oct (≤ 9-ago)', ['2027-03-14', '2027-10-25', '--congelar-hasta', '2027-08-09', '--previo', base27, '--examen-previo', '2027-09-27']],
    ['SERUMS 3 → 6-may con congelado ≤ 2-may', ['2027-03-14', EX, '2027-05-06', '--congelar-hasta', '2027-05-02', '--previo', base]],
    ['colchón agotado --pendientes UR84,C80 (≤ 11-ago)', ['2027-03-14', EX, '--congelar-hasta', '2027-08-11', '--previo', base, '--pendientes', 'UR84,C80']],
    // v6.06 (fix): congelado a MITAD de F3, en la fila de la desplazada central, con esa desplazada SIN ✓ → el puntero de la 16:15 sigue tras
    //   la última fila congelada y su sistema entra tras la fila repuesta (v6.06: ≤ jue 1-abr, --pendientes C50 → Nervous System entra en T15)
    ...((() => { const dm = DESPL[Math.floor(DESPL.length / 2)]; const x = dm != null && DIAS_T2.find((y) => y.dOrig === dm && y.fase === 'F3');
      return x ? [[`congelado ≤ ${V6.f(x.fecha).slice(4)} (mitad de F3) --pendientes C${dm}`, ['2027-03-14', EX, '--congelar-hasta', x.fecha, '--previo', base, '--pendientes', 'C' + dm]]] : []; })()),
  ];
  const REGEN = { // salidas guardadas en v600/espec/regen (se comparan con --regen <dir>) para los casos que la espec probó
    '14-mar → 31-ago': 't2_0831.json', '--pendientes-f1 17,58': 't2_f1.json', 'NO-GO base 27-sep → 25-oct (≤ 9-ago)': 't2_nogo_0927_1025.json',
    'SERUMS 3 → 6-may con congelado ≤ 2-may': 't2_serums0506.json', 'colchón agotado --pendientes UR84,C80 (≤ 11-ago)': 't2_pendientes.json',
  };
  let n = 0, mal = [];
  for (const [nombre, args0] of MATRIZ) {
    const tag = 'm' + (n++);
    const args = [...args0, ...F1A];
    const p = correr(path.join(__dirname, 'gen_tramo2.js'), args, tag + '_port'), r = correr(path.join(REF, 'gen_tramo2_ref.js'), args, tag + '_ref');
    const d = p.out && r.out ? difFilas(p.out, r.out) : ['sin salida'];
    if (p.status !== r.status || d.length) mal.push(`${nombre}: exit ${p.status}/${r.status} · ${d.slice(0, 3).join(' · ')}`);
    else console.log(`  · ${nombre}: ${p.out.length} filas · exit ${p.status} · port = referencia`);
  }
  // NO-GO del adelanto (31-ago → 27-sep, congelado ≤ 13-jul) sobre la salida del adelanto
  {
    const prev = correr(path.join(REF, 'gen_tramo2_ref.js'), ['2027-03-14', '2027-08-31', ...F1A], 'adelanto');
    const prevFile = path.join(TMP, 'adelanto.json');
    const args = ['2027-03-14', '2027-09-27', '--congelar-hasta', '2027-07-13', '--previo', prevFile, '--examen-previo', '2027-08-31', ...F1A];
    const p = correr(path.join(__dirname, 'gen_tramo2.js'), args, 'nogo_ad_port'), r = correr(path.join(REF, 'gen_tramo2_ref.js'), args, 'nogo_ad_ref');
    const d = p.out && r.out && prev.out ? difFilas(p.out, r.out) : ['sin salida'];
    if (p.status !== r.status || d.length) mal.push(`NO-GO adelanto: exit ${p.status}/${r.status} · ${d.slice(0, 3).join(' · ')}`);
    else console.log(`  · NO-GO adelanto 31-ago → 27-sep (≤ 13-jul): ${p.out.length} filas · port = referencia`);
    REGEN['NO-GO adelanto'] = 't2_0831_nogo.json';
    MATRIZ.push(['NO-GO adelanto', null]);
  }
  ok(mal.length === 0, `V2+ · port gen_tramo2.js = referencia en ${MATRIZ.length} escenarios con --f1-filas ${F1F} (salida y exit)`, mal.join(' | '));
  // v6.01 · COMPATIBILIDAD v6.00 (--f1-filas 58): port = referencia = tramo2_14mar_27sep.json en el base, y los casos que la espec
  //   guardó (v600/espec/regen, con --regen <dir>) se corren con la semántica v6.00 (D79 en F1) y la base v6.00 como --previo.
  // v6.02 · + COMPATIBILIDAD v6.01 (--f1-filas 57, --pendientes-f1 58 como en su referencia): base = tramo2_14mar_27sep_v601.json (byte a
  //   byte también desde la referencia) y la colocación de F1 con 60/58/57 slots = la de cada versión (hitos en su D#). Se salta la versión
  //   vigente (ya la cubre la matriz de arriba).
  // v6.03 · + COMPATIBILIDAD v6.02 (--f1-filas 52): base = tramo2_14mar_27sep_v602.json (byte a byte desde gen_tramo2_ref.js --f1-filas 52)
  //   y colocación esperada DECLARADA (enF1: d 1-51 = v5.20 D1-D51 · d 52 = v5.20 D55), porque en la v6.02 ya había un hito fuera de su D#.
  // v6.04 · + COMPATIBILIDAD v6.03 (--f1-filas 50 con examen 27-sep): base = tramo2_14mar_27sep_v603.json (byte a byte desde gen_tramo2_ref.js
  //   --f1-filas 50, examen por defecto 27-sep) y colocación declarada (enF1: d 1-49 = v5.20 D1-D49 · d 50 = v5.20 D55). Se salta la versión
  //   vigente por (f1, examen), no solo por f1 (la v6.04 tiene las mismas 50 filas de F1 que la v6.03).
  // v6.05 · + COMPATIBILIDAD v6.04 (--f1-filas 50 con examen 25-oct): base = tramo2_14mar_25oct_v604.json (byte a byte desde gen_tramo2_ref.js
  //   2027-03-14 2027-10-25 --f1-filas 50). Los escenarios de cada versión usan SU examen (CV.examen; v6.00-v6.03 = 27-sep, igual que antes)
  //   y el NO-GO 27-sep → 25-oct congela sobre la base 27-sep de esas filas de F1 (CV.previoNogo; v6.00-v6.03 = su propia base).
  const COMPAT_VERS = [
    { v: 'v6.00', f1: F1_FILAS_V600, examen: '2027-09-27', baseFile: 'tramo2_14mar_27sep.json', refArgs: ['--f1-filas', '58'] },
    { v: 'v6.01', f1: 57, examen: '2027-09-27', baseFile: 'tramo2_14mar_27sep_v601.json', refArgs: ['--pendientes-f1', '58', '--f1-filas', '57'] },
    { v: 'v6.02', f1: 52, examen: '2027-09-27', baseFile: 'tramo2_14mar_27sep_v602.json', refArgs: ['--f1-filas', '52'], enF1: [...Array.from({ length: 51 }, (_, i) => i + 1), 55] },
    // v6.06 (fix): v6.03-v6.05 no tenían Hematology & Oncology en F1 → su 16:15 rotaba por 9 sistemas fijos; con la rotación real cambian →
    //   se reproducen con --rotacion-9 (rot9: también en sus escenarios y en el previo del NO-GO). v6.00-v6.02 (9 sistemas en F1) salen iguales sin él.
    { v: 'v6.03', f1: 50, examen: '2027-09-27', baseFile: 'tramo2_14mar_27sep_v603.json', rot9: true, refArgs: ['--f1-filas', '50', '--rotacion-9'], enF1: [...Array.from({ length: 49 }, (_, i) => i + 1), 55] },
    { v: 'v6.04', f1: 50, examen: '2027-10-25', baseFile: 'tramo2_14mar_25oct_v604.json', rot9: true, refArgs: ['2027-03-14', '2027-10-25', '--f1-filas', '50', '--rotacion-9'], enF1: [...Array.from({ length: 49 }, (_, i) => i + 1), 55], previoNogo: 'tramo2_14mar_27sep_v603.json' },
    // v6.06 · + COMPATIBILIDAD v6.05 (--f1-filas 47 con examen 25-oct): base = tramo2_14mar_25oct_v605.json; su previo del NO-GO (base 27-sep con 47
    //   filas de F1) no está guardado → se genera con la referencia (previoNogoRef), como hacía la v6.05 en su propia matriz
    { v: 'v6.05', f1: 47, examen: '2027-10-25', baseFile: 'tramo2_14mar_25oct_v605.json', rot9: true, refArgs: ['2027-03-14', '2027-10-25', '--f1-filas', '47', '--rotacion-9'], enF1: [...Array.from({ length: 46 }, (_, i) => i + 1), 55], previoNogoRef: ['2027-03-14', '2027-09-27', '--f1-filas', '47', '--rotacion-9'] },
    // v6.07 · + COMPATIBILIDAD v6.06 (--f1-filas 42 L-V con examen 25-oct, Day-After completo: NBME 27 en el slot 35): con la regla v6.07 sale igual
    { v: 'v6.06', f1: 42, examen: '2027-10-25', baseFile: 'tramo2_14mar_25oct_v606.json', refArgs: ['2027-03-14', '2027-10-25', '--f1-filas', '42'], enF1: [...Array.from({ length: 34 }, (_, i) => i + 1), 40, 35, 36, 37, 38, 39, 41, 55], previoNogoRef: ['2027-03-14', '2027-09-27', '--f1-filas', '42'] },
    // v6.08 · + COMPATIBILIDAD v6.07 (--f1-filas 15 mar · jue con examen lun 6-dic-2027): base = tramo2_14mar_2027-12-06_v607.json (byte a byte); se
    //   generó con la semana de plan de 5 filas fija (con la de 2 su F1 tendría NBME 25 en el D6 y NBME 26 en el D11) → semana 5, como las L-V
    // v7.00 · + COMPATIBILIDAD v6.08 (13 filas mar · jue, examen 6-dic, semana de plan de 2 filas, ventana L-S del hito en F4): base
    //   tramo2_14mar_2027-12-06_v608.json byte a byte (la de la v6.08-v6.12, sin --excluir-f1 / --partir-de-cero)
    { v: 'v6.08', f1: 13, examen: '2027-12-06', semana: 2, sinVentanaF4: false, baseFile: 'tramo2_14mar_2027-12-06_v608.json', refArgs: ['2027-03-14', '2027-12-06', '--f1-filas', '13'], enF1: [1, 2, 3, 4, 5, 6, 7, 10, 8, 9, 11, 12, 13], previoNogoRef: ['2027-03-14', '2027-09-27', '--f1-filas', '13'] },
    { v: 'v6.07', f1: 15, examen: '2027-12-06', baseFile: 'tramo2_14mar_2027-12-06_v607.json', refArgs: ['2027-03-14', '2027-12-06', '--f1-filas', '15'], previoNogoRef: ['2027-03-14', '2027-09-27', '--f1-filas', '15'] },
  // v6.08: v6.00-v6.06 (L-V) y v6.07 se generaron con la semana de plan de 5 filas → todas con --semana-plan 5 (escenarios, refArgs, previo del NO-GO
  //   y colocarF1); con N ≥ 45 (v6.00-v6.05) el valor no cambia nada, pero se pasa igual
  // v6.08 (fix revisión 14-nov, est2): v6.00-v6.07 = hito desplazado en F4 SIN ventana (--hito-f4-sin-ventana; solo la v6.07 tiene uno, el
  //   NBME 28 del jue 3-jun: v6.00-v6.06 salen igual con o sin el flag, pero se pasa a todas, como --semana-plan 5)
  ].map((c) => ({ semana: 5, sinVentanaF4: true, ...c })).filter((c) => !(c.f1 === F1F && c.examen === ESC.examen));
  for (const CV of COMPAT_VERS) {
    const VX = ['--f1-filas', String(CV.f1), '--semana-plan', String(CV.semana), ...(CV.rot9 ? ['--rotacion-9'] : []), ...(CV.sinVentanaF4 ? ['--hito-f4-sin-ventana'] : [])], baseX = path.join(REF, CV.baseFile), tag = CV.v.replace('.', '');
    const SEMX = ['--semana-plan', String(CV.semana), ...(CV.sinVentanaF4 ? ['--hito-f4-sin-ventana'] : [])]; // v6.08: la semana de plan de esa versión (y la regla de ventana), también en refArgs y en el previo del NO-GO
    const EXc = CV.examen; // v6.05: examen y previo del NO-GO de esa versión · v6.06: o generado con la referencia (previoNogoRef)
    const nogoX = CV.previoNogo ? path.join(REF, CV.previoNogo) : CV.previoNogoRef ? (correr(path.join(REF, 'gen_tramo2_ref.js'), [...CV.previoNogoRef, ...SEMX], tag + '_nogoprev'), path.join(TMP, tag + '_nogoprev.json')) : baseX;
    const COMPAT = [
      [`base ${CV.v}`, ['2027-03-14', EXc]],
      ['14-mar → 31-ago', ['2027-03-14', '2027-08-31']],
      ['--pendientes-f1 17,58', ['2027-03-14', EXc, '--pendientes-f1', '17,58']],
      ['NO-GO base 27-sep → 25-oct (≤ 9-ago)', ['2027-03-14', '2027-10-25', '--congelar-hasta', '2027-08-09', '--previo', nogoX, '--examen-previo', '2027-09-27']],
      ['SERUMS 3 → 6-may con congelado ≤ 2-may', ['2027-03-14', EXc, '2027-05-06', '--congelar-hasta', '2027-05-02', '--previo', baseX]],
      ['colchón agotado --pendientes UR84,C80 (≤ 11-ago)', ['2027-03-14', EXc, '--congelar-hasta', '2027-08-11', '--previo', baseX, '--pendientes', 'UR84,C80']],
    ];
    const malC = [];
    COMPAT.forEach(([nombre, args0], i) => {
      const args = [...args0, ...VX];
      const p = correr(path.join(__dirname, 'gen_tramo2.js'), args, tag + 'c' + i + '_port'), r = correr(path.join(REF, 'gen_tramo2_ref.js'), args, tag + 'c' + i + '_ref');
      const d = p.out && r.out ? difFilas(p.out, r.out) : ['sin salida'];
      if (p.status !== r.status || d.length) malC.push(`${nombre}: exit ${p.status}/${r.status} · ${d.slice(0, 3).join(' · ')}`);
    });
    const p0 = path.join(TMP, tag + 'c0_port.json');
    const dBase = fs.existsSync(p0) ? difFilas(JSON.parse(fs.readFileSync(p0, 'utf8')), JSON.parse(fs.readFileSync(baseX, 'utf8'))) : ['sin salida'];
    // la referencia con los parámetros con los que se guardó su fichero base → byte a byte
    const rb = path.join(TMP, tag + '_refbase.json');
    spawnSync(process.execPath, [path.join(REF, 'gen_tramo2_ref.js'), ...CV.refArgs, ...SEMX, '--json', rb], { cwd: REF, encoding: 'utf8' });
    const bytes = fs.existsSync(rb) && fs.readFileSync(rb, 'utf8') === fs.readFileSync(baseX, 'utf8');
    // colocación de F1 de esa versión: hitos en su D#, desplazadas = las de su referencia
    const colX = colocarF1(CV.v === 'v6.00' ? 60 : CV.f1, byD, CV.semana);
    // v6.08: sin repetidos (con F1 de 15 filas —v6.07— hay desplazadas en F4, partidas en 2 o 4 filas con el mismo dOrig)
    const desplRef = [...new Set(JSON.parse(fs.readFileSync(baseX, 'utf8')).filter((x) => x.dOrig != null && ORIGEN_F1_TEMARIO.includes(x.dOrig)).map((x) => x.dOrig))];
    const okCol = (CV.enF1 ? eq(colX.enF1, CV.enF1) : colX.enF1.every((o, i) => (typeof o === 'number' && o !== 79 ? o === i + 1 : true))) && eq(colX.desplazadas, desplRef);
    ok(malC.length === 0 && dBase.length === 0 && bytes && okCol, `V2+ · compatibilidad ${CV.v} (--f1-filas ${CV.f1}): port = referencia en ${COMPAT.length} escenarios · base = ${CV.baseFile} (y byte a byte desde gen_tramo2_ref.js ${[...CV.refArgs, ...SEMX].join(' ')}) · colocarF1 = F1 ${CV.v}`,
      [...malC, ...dBase.slice(0, 3), bytes ? '' : 'referencia ≠ fichero base (bytes)', okCol ? '' : `colocación ≠ ${CV.v}: desplazadas ${colX.desplazadas} vs ${desplRef}`].filter(Boolean).join(' | ') || `0 diferencias · desplazadas [${desplRef.map((d) => 'D' + d).join(', ') || '—'}]`);
    if (CV.v !== 'v6.00') continue;
    // contraste con las salidas guardadas por la espec (v600/espec/regen), si se pasa --regen <dir>
    const dirRegen = opt('--regen');
    if (dirRegen && fs.existsSync(dirRegen)) {
      let iguales = 0, total = 0; const md = [];
      COMPAT.forEach(([nombre], i) => {
        if (!REGEN[nombre]) return;
        const file = path.join(dirRegen, REGEN[nombre]); if (!fs.existsSync(file)) return;
        const mine = path.join(TMP, tag + 'c' + i + '_port.json');
        total++; if (fs.existsSync(mine) && eq(JSON.parse(fs.readFileSync(mine, 'utf8')), JSON.parse(fs.readFileSync(file, 'utf8')))) iguales++; else md.push(nombre);
      });
      ok(total > 0 && iguales === total, `V2+ · port (v6.00) = salidas guardadas de la espec (--regen) ${iguales}/${total}`, md.join(', '));
    }
  }
}

// ── V2b · presupuesto uWorld FRESCO ──
{
  const esHito = (x) => /🎯/.test(x.sub);
  const f1 = DIAS.filter((x) => !esHito(x) && x.bbCh !== 'Colchón').reduce((a, x) => a + x.qDia, 0);
  const t2 = DIAS_T2.filter((x) => ['contenido', 'refuerzo', 'uw_random'].includes(x.tipo)).reduce((a, x) => a + x.qDia, 0);
  const declaran = DIAS_T2.filter((x) => ['reactivacion', 'colchon', 'reentrada'].includes(x.tipo) && /FRESCO|timed random/i.test(x.uw));
  ok(f1 + t2 <= 3659 && declaran.length === 0, 'V2b · uWorld FRESCO planificado ≤ 3.659', `F1 ${f1} + tramo 2 ${t2} = ${f1 + t2} (margen ${3659 - f1 - t2}) · filas de reactivación/colchón/reentrada con uWorld fresco: ${declaran.length}`);
}

// ── V3 · fechas ──
{
  const SKIP = new Set(F.skip), PROT = new Set(F.protegidos.map((p) => p.fecha));
  const malas = [];
  for (const x of DIAS_TODOS) {
    const w = new Date(x.fecha + 'T12:00:00Z').getUTCDay();
    if (SKIP.has(x.fecha)) malas.push(`${x.fecha} SKIP`);
    if (PROT.has(x.fecha) && !(x.tipo === 'ritual')) malas.push(`${x.fecha} protegido`);
    if (w === 0) malas.push(`${x.fecha} domingo`);
    if (w === 6 && x.fecha < F.serums.inicio) malas.push(`${x.fecha} sábado antes del SERUMS`);
  }
  const fechas = DIAS_TODOS.map((x) => x.fecha);
  const crec = fechas.every((s, i) => i === 0 || s > fechas[i - 1]);
  const dUnicos = new Set(DIAS_TODOS.map((x) => x.d)).size === DIAS_TODOS.length;
  const contiguoT = DIAS_T2.every((x, i) => x.t === i + 1 && x.d === 101 + i) && DIAS.every((x, i) => x.d === i + 1 + OFF); // v6.10b: F1 = D2-D13
  const esperadas = V6.rango(F.f1.inicio, F.step1.examen).filter((s) => FV.esDiaPlan(s, 'usmle'));
  const set = new Set(fechas);
  const faltan = esperadas.filter((s) => !set.has(s)), sobran = fechas.filter((s) => !esperadas.includes(s));
  const rit = DIAS_TODOS[DIAS_TODOS.length - 1];
  ok(malas.length === 0 && crec && dUnicos && contiguoT && faltan.length === 0 && sobran.length === 0 && (DIAS.length ? DIAS[0].fecha === V6.diasStepF1De(F)[0] : V6.diasStepF1De(F).length === 0) && rit.tipo === 'ritual' && rit.fecha === F.step1.ritual,
    'V3 · fechas USMLE', `${malas.length} en SKIP/protegidos/domingo/sábado pre-SERUMS${malas.length ? ' (' + malas.slice(0, 5).join(', ') + ')' : ''} · ${DIAS.length ? 'D1 ' + DIAS[0].fecha : 'F1 sin filas de Step (v7.00)'} · ritual ${rit.fecha} (única fila en protegido) · ${fechas.length} fechas = esDiaPlan(iso,'usmle') (faltan ${faltan.length} · sobran ${sobran.length}) · sábados ${DIAS_TODOS.filter((x) => new Date(x.fecha + 'T12:00:00Z').getUTCDay() === 6).length} (todos ≥ ${F.serums.inicio})`);
}

const fS0 = (sl) => (filaF1(sl) || { fecha: 'sin fecha' }).fecha;
// ── F1 = v5.20 (v6.01: contenido por posición en el orden de F1 · v6.02: por su origen en la colocación con hitos anclados ·
//    fechas = hábiles de F1 · niveles por la regla) ──
// v7.00 (CERO): F1 sin filas de Step → controles propios (escenario, desplazadas D5-D57 + D79 en orden a la cabeza de la cola, etiqueta, NBME en orden)
if (CERO) {
  const EXCL = ESC.excluirF1 || [], MANT = ESC.mantF1 || [];
  const desplEsp = ORIGEN_F1_TEMARIO.filter((d) => !EXCL.includes(d));
  ok(ESC.f1Filas === 0 && eq(ESC.origenF1, []) && eq(EXCL, [1, ...MANT]) && eq(MANT, [2, 3, 4]) && V6.diasStepF1De(F).length === 0 && F.step1.pausa_desde === F.f1.inicio,
    'F1 · v7.00: sin mañanas de Step (pausa desde el D1) · fuera de la cola: el UWSA1 (hueco del UWSA3) y D2-D4 (mantenimiento)', `excluirF1 [${EXCL.join(', ')}] · mantF1 [${MANT.join(', ')}] · pausa desde ${F.step1.pausa_desde}`);
  const filas = desplEsp.map((d) => DIAS_T2.filter((x) => x.dOrig === d));
  const esH = (d) => /^🎯/.test(byD[d].sub);
  const malD = [];
  filas.forEach((xs, k) => { const d = desplEsp[k]; if (!xs.length) malD.push(`D${d} sin fila`); for (const x of xs) {
    const etqE = `DE F1 → TRAMO 2 (Step 1 en pausa en F1; era v5.20 D${d})`;
    if (esH(d) ? !(x.tipo === 'hito' && x.uid === 'H' + d && x.sub.startsWith('🎯') && x.sub.includes(etqE)) : !(x.tipo === 'contenido' && x.uid === 'C' + d && x.sub.startsWith(etqE + ' · '))) malD.push(`T${x.t} (D${d}) tipo/uid/etiqueta`);
    if (x.subV520 !== byD[d].sub || !['system', 'tier', 'bbCh', 'bbVid', 'uw', 'mat', 'matType', 'palm'].every((c) => eq(x[c], byD[d][c]))) malD.push(`T${x.t} (D${d}) ≠ v5.20`); } });
  const orden = [...new Set(DIAS_T2.filter((x) => x.dOrig != null && desplEsp.includes(x.dOrig)).map((x) => x.dOrig))];
  const t1 = DIAS_T2[0];
  ok(malD.length === 0 && eq(orden, desplEsp) && eq(DESPL, desplEsp) && t1.tipo === 'contenido' && t1.dOrig === desplEsp[0] && !DIAS_T2.some((x) => x.tipo === 'reentrada'),
    'F1 → tramo 2 · v7.00: el temario de F1 (v5.20 D5-D57 + D79, con los NBME 25-28) en orden a la cabeza de la cola, desde T1 (sin REENTRADA), con «DE F1 → TRAMO 2 (Step 1 en pausa en F1; era v5.20 D#)»',
    malD.slice(0, 8).join(' · ') || `${desplEsp.length} filas v5.20 · T1 = D${t1.dOrig} ${t1.fecha}`);
  // NBME en orden (Palmerton: la forma activa de número más bajo primero) · NBME 25 = línea base · el 29 y el 30, en la cola (sin ventana anclada antes del 25)
  const nb = DIAS_T2.filter((x) => x.tipo === 'hito' && /NBME \d+/.test(x.nombre || '')).map((x) => ({ n: Number(/NBME (\d+)/.exec(x.nombre)[1]), x }));
  const n25 = nb.find((y) => y.n === 25);
  ok(eq(nb.map((y) => y.n), [...nb.map((y) => y.n)].sort((a, b) => a - b)) && nb.length === 9 && n25 && n25.x.sub.includes('LÍNEA BASE') && !nb.some((y) => /NUEVA LÍNEA BASE tras la pausa/.test(y.x.sub)),
    'tramo 2 · v7.00: NBME en orden 25 → 33 (el 25 = LÍNEA BASE; sin «línea base tras la pausa»)', nb.map((y) => `${y.n} T${y.x.t} ${y.x.fecha}`).join(' · '));
  // Day-After de los hitos de la cola (NBME 25-30): F3 = en franjas (sin fila; las 4 siguientes no son hito) · F4 = fila day_after siguiente
  const malDA = [];
  for (const { x: h } of nb.filter((y) => y.n <= 30)) {
    const da = DIAS_T2.filter((x) => x.uid === 'DA' + h.dOrig);
    if (h.fase === 'F3') { if (da.length || DIAS_T2.slice(h.t, h.t + DAY_AFTER_FILAS).some((x) => x.tipo === 'hito')) malDA.push(`${h.nombre} T${h.t} (F3)`); }
    else { const sig = DIAS_T2[h.t]; if (da.length !== 1 || !sig || sig.uid !== 'DA' + h.dOrig || !sig.sub.startsWith(`DAY-AFTER del ${h.nombre} `)) malDA.push(`${h.nombre} T${h.t} (F4)`); }
  }
  ok(malDA.length === 0, 'tramo 2 · v7.00: NBME 25-30 de la cola con su Day-After (F3: en franjas · F4: fila propia, la siguiente)', malDA.join(' · ') || nb.filter((y) => y.n <= 30).map((y) => `NBME ${y.n} ${y.x.fase}`).join(' · '));
} else {
  const CAMPOS_CONT = ['system', 'tier', 'sub', 'bbCh', 'bbVid', 'uw', 'mat', 'matType', 'palm'];
  const HORA = new Set([10, 25, 40, 55]);
  const ORIGEN_F1 = COLOC.enF1; // v6.02: D# v5.20 (o 'C1'/'C2') de cada d de F1 (v6.00/v6.01: el orden D1-D57 · D79 · C1 · C2)
  ok(eq(ESC.origenF1 || null, ORIGEN_F1), 'F1 · escenario.origenF1 (gen_usmle_v5.js) = colocarF1(nº de hábiles de F1)', (ESC.origenF1 || []).map((o, i) => (o === i + 1 ? null : `D${i + 1} ← ${typeof o === 'number' ? 'v5.20 D' + o : o}`)).filter(Boolean).join(' · ') || 'd = D# en todo F1');
  // v6.07: los días de Step de F1 = hábiles de F1 en step1.f1_dias_semana (mar · jue → 15; L-V = f1.dias)
  const habF1 = V6.diasStepF1De(F);
  const dif = [];
  if (DIAS.length !== habF1.length || DIAS.length !== FV.DERIVADOS_V6.diasStepF1 || (F.step1.f1_dias_semana.length === 5 && DIAS.length !== F.f1.dias)) dif.push(`nº de filas ${DIAS.length} · hábiles F1 ${habF1.length} · f1.dias ${F.f1.dias}`);
  // regla de niveles de gen_usmle_v5.js, re-derivada aquí (posición en el sistema · viernes · semana desde el D1 · excepción C1/C2)
  const sem1 = new Date(DIAS[0].fecha + 'T12:00:00Z');
  const semanaDeF1 = (fe) => Math.floor((new Date(fe + 'T12:00:00Z') - sem1) / (7 * 864e5)) + 1;
  const posSis = {};
  const esperadoNivel = (x) => {
    if (/🎯/.test(x.sub)) return [5, /UWSA/.test(x.sub) ? 160 : /FREE 120/i.test(x.sub) ? 120 : 200, undefined];
    if (x.bbCh === 'Colchón') return [4, 40, undefined];
    const pos = (posSis[x.system] = (posSis[x.system] || 0) + 1), vie = new Date(x.fecha + 'T12:00:00Z').getUTCDay() === 5;
    // v6.10b (decisión 4 · A3/A4): F1 en NIVEL 0-1 → N1 y qDia = nuevas del subtema de hoy (D2 3 + 5 · D3-D4 4 + 5 · tras un hito 5 + 5 · resto 10 + 5)
    if (OFF) return [1, x.d === 2 ? 8 : x.d <= 4 ? 9 : DIAS.some((h) => /🎯/.test(h.sub) && h.d === x.d - 1) ? 10 : 15, undefined];
    if (pos <= 2) return [1, 30, undefined];
    if (vie && U.DAILY_META.viernesN4DesdeSemana > 0 && semanaDeF1(x.fecha) >= U.DAILY_META.viernesN4DesdeSemana) return [4, 40, 'franja'];
    return vie ? [3, 40, undefined] : [2, 40, undefined];
  };
  const cambian = [];
  DIAS.forEach((x, i) => {
    const o = ORIGEN_F1[i + OFF];
    if (x.d !== i + 1 + OFF || x.fecha !== habF1[i]) dif.push(`D${x.d}.d/fecha ${x.fecha} ≠ ${habF1[i]}`);
    const [nv, q, fr] = esperadoNivel(x);
    if (x.nivelUW !== nv || x.qDia !== q || (fr ? !/^VIERNES NIVEL 4/.test(x.franjaNota || '') : x.franjaNota !== undefined)) dif.push(`D${x.d}.nivel N${x.nivelUW}·${x.qDia} ≠ regla N${nv}·${q}`);
    if (typeof o === 'string') { if (x.bbCh !== 'Colchón' || !x.sub.startsWith(o + ' · COLCHÓN F1')) dif.push(`D${x.d} ≠ ${o}`); return; }
    const v = byD[o];
    for (const k of CAMPOS_CONT) {
      // v6.10l: el sub de F1 sale sin «· setup Anki FSRS» (gen_usmle_v5.js › SUB_F1: el D3 ya no configura nada; la v5.20 congelada no cambia)
      const a = k === 'sub' && HORA.has(o) ? normSub(x[k]) : x[k], b = k === 'sub' ? (HORA.has(o) ? normSub(v[k]) : v[k]).replace(/ · setup Anki FSRS$/, '') : v[k];
      if (!eq(a, b)) dif.push(`D${x.d}.${k} ≠ v5.20 D${o}`);
    }
    const kx = Object.keys(x).filter((k) => k !== 'franjaNota').sort().join(), kv = Object.keys(v).filter((k) => k !== 'franjaNota').sort().join();
    if (kx !== kv) dif.push(`D${x.d}.claves`);
    if (x.nivelUW !== v.nivelUW || x.qDia !== v.qDia) cambian.push(`D${x.d}`);
  });
  const horas = [...HORA].filter((o) => ORIGEN_F1.includes(o)).map((o) => { const x = filaF1(ORIGEN_F1.indexOf(o) + 1); return x.sub.includes('(07:00-12:30)') && byD[o].sub.replace('(07:15-11:00)', '(07:00-12:30)') === x.sub; });
  // v6.10b: el UWSA1 ya no está en F1: es la fila T del hueco (escenario.uwsa1Tramo2) · antes: D1 09:00-13:00
  const uwsa1 = UW1 ? !DIAS.some((x) => /UWSA1/.test(x.sub)) && DIAS_T2.some((x) => x.t === UW1.t && x.dOrig === 1) : /UWSA1/.test(DIAS[0].sub) && DIAS[0].sub.includes('09:00-13:00');
  const noId = ORIGEN_F1.map((o, i) => (typeof o === 'number' && o !== i + 1 ? `D${i + 1} = v5.20 D${o}` : null)).filter(Boolean);
  ok(dif.length === 0 && horas.length === [...HORA].filter((o) => COLOC.hitosEnF1.includes(o)).length && horas.every(Boolean) && uwsa1, // v6.07: solo los NBME que quedan en F1
    `F1 · D${DIAS[0].d}-D${DIAS[DIAS.length - 1].d} = contenido v5.20 de su origen con fechas = hábiles de F1 (${habF1[0]} → ${habF1[habF1.length - 1]}) y niveles por la regla`,
    dif.length ? dif.slice(0, 8).join(', ') : `${DIAS.length}/${DIAS.length}${noId.length ? ' (' + noId.join(' · ') + ')' : ''} · sub igual salvo (07:15-11:00) → (07:00-12:30) en los NBME 25-28 · ${UW1 ? `UWSA1 fuera de F1 (T${UW1.t}) · nivelUW/qDia por la regla del nivel 0-1` : 'UWSA1 D1 09:00-13:00 · nivelUW/qDia ≠ v5.20 por el día de la semana'} en ${cambian.length} filas (${cambian.join(' ')})`);
  // hitos F1: TODOS en F1 (v6.02: un hito de F1 nunca sale de F1) · en su D# si cabe (UWSA1 D1 · NBME 25 D10 · 26 D25 · 27 D40) y el que no
  //   cabe en los últimos slots (v6.02: NBME 28 = v5.20 D55 → D52 mié 30-dic) · fechas del corrimiento vigente
  const hitosF1 = DIAS.filter((x) => /🎯/.test(x.sub)).map((x) => `D${x.d} ${x.fecha}`);
  // v6.06: NBME 27 adelantado al slot 35 (vie 18-dic) por la regla del Day-After completo (su slot base 40 = lun 28-dic chocaba con el NBME 28)
  // v6.07: solo UWSA1 (D1 mar 10-nov) y NBME 25 (D10 jue 10-dic, con su Day-After D11-D14); NBME 26-28 al tramo 2
  // v6.08: UWSA1 D1 mar 17-nov · NBME 25 D8 jue 10-dic (adelantado una semana de plan de 2 filas; Day-After D9-D12)
  // v6.10b: el UWSA1 salió de F1 (T82) → en F1 solo el NBME 25 (D8 jue 10-dic, la fecha de la v6.08-v6.09)
  const HITOS_F1_ESP = UW1 && F.version === 'v6.10' ? ['D8 2026-12-10'] : F.version === 'v6.08' ? ['D1 2026-11-17', 'D8 2026-12-10'] : F.version === 'v6.07' ? ['D1 2026-11-10', 'D10 2026-12-10'] : F.version === 'v6.06' ? ['D1 2026-11-02', 'D10 2026-11-13', 'D25 2026-12-04', 'D35 2026-12-18', 'D42 2026-12-30']
    : F.version === 'v6.05' ? ['D1 2026-10-26', 'D10 2026-11-06', 'D25 2026-11-27', 'D40 2026-12-18', 'D47 2026-12-30']
    : F.version === 'v6.03' || F.version === 'v6.04' ? ['D1 2026-10-21', 'D10 2026-11-03', 'D25 2026-11-24', 'D40 2026-12-15', 'D50 2026-12-30']
    : F.version === 'v6.02' ? ['D1 2026-10-19', 'D10 2026-10-30', 'D25 2026-11-20', 'D40 2026-12-11', 'D52 2026-12-30']
    : F.version === 'v6.01' ? ['D1 2026-10-12', 'D10 2026-10-23', 'D25 2026-11-13', 'D40 2026-12-04', 'D55 2026-12-28'] : hitosF1;
  const nombresF1 = DIAS.filter((x) => /🎯/.test(x.sub)).map((x) => (/UWSA1|NBME \d+/.exec(x.sub) || ['?'])[0]);
  // v6.07: los hitos que quedan en F1 = un PREFIJO de UWSA1 · NBME 25 · 26 · 27 · 28 (los demás, al tramo 2 como fila 'hito' con su dOrig)
  const NOMBRES_H = ['UWSA1', 'NBME 25', 'NBME 26', 'NBME 27', 'NBME 28'];
  const hitosFueraT2 = COLOC.hitosFuera.map((o) => DIAS_T2.filter((x) => x.tipo === 'hito' && x.dOrig === o));
  ok(eq(hitosF1, HITOS_F1_ESP) && eq(nombresF1, NOMBRES_H.slice(OFF, OFF + nombresF1.length)) && eq(COLOC.hitos.filter((o) => ORIGEN_F1.includes(o)), COLOC.hitosEnF1)
    && eq([...COLOC.hitosEnF1, ...COLOC.hitosFuera], COLOC.hitos) && hitosFueraT2.every((xs) => xs.length === 1),
    `F1 · hitos de F1: ${COLOC.hitosFuera.length ? `el prefijo que cabe con su Day-After (${nombresF1.join(' · ')}) y ${NOMBRES_H.slice(OFF + nombresF1.length).join(' · ')} en el tramo 2 (v6.07${UW1 ? `; el UWSA1, en el hueco del UWSA3 opcional: T${UW1.t}` : ''})` : 'los 5 en F1 (en su D# o en los últimos slots): UWSA1 · NBME 25 · 26 · 27 · 28'}`,
    hitosF1.map((h, i) => nombresF1[i] + ' ' + h).join(' · ') + (COLOC.hitosFuera.length ? ' · tramo 2: ' + hitosFueraT2.map((xs, k) => `${NOMBRES_H[OFF + nombresF1.length + k]} T${xs[0] ? xs[0].t + ' ' + xs[0].fecha + ' ' + xs[0].fase : '—'}`).join(' · ') : ''));
  // v6.06 · DAY-AFTER COMPLETO (regla nueva de la colocación, re-derivada aquí sin usar slotsHitosF1): cada hito de F1 salvo el último está
  //   en su slot base min(D#, N − (H − 1 − k)) o adelantado un múltiplo de SEMANA_PLAN filas; sus DAY_AFTER_FILAS filas siguientes no tocan
  //   el hito siguiente; y si está adelantado, una semana de plan más tarde su Day-After SÍ pisaría el hito siguiente (adelanto mínimo).
  {
    // v6.07: H = hitos que QUEDAN en F1; el último va sin Day-After solo si es el NBME 28 (todos en F1); si no, su Day-After termina dentro de F1
    // v6.10b: el UWSA1 conserva su ranura 1 (sin fecha) en la colocación → cuenta como hito de F1 en esta regla (N = 13 ranuras)
    const hs = [...(OFF ? [{ d: 1, fecha: 'sin fecha', sub: '🎯 UWSA1 (ranura 1, fuera de F1)' }] : []), ...DIAS.filter((x) => /🎯/.test(x.sub))], H = hs.length, N = NSLOT, todos = H === COLOC.hitos.length;
    const fS = (sl) => (filaF1(sl) || { fecha: 'sin fecha' }).fecha;
    const malDA = [], adelantos = [];
    hs.forEach((x, k) => {
      const o = COLOC.enF1[x.d - 1], base = Math.min(o, N - (H - 1 - k));
      if (k === H - 1 && todos) { if (x.d !== base) malDA.push(`último hito D${x.d} ≠ base ${base}`); return; }
      const sig = k + 1 < H ? hs[k + 1].d : N + 1;
      if (x.d > base || (base - x.d) % SEMANA_PLAN) malDA.push(`D${x.d} (v5.20 D${o}) no es base ${base} − ${SEMANA_PLAN}·j`);
      if (x.d + DAY_AFTER_FILAS >= sig) malDA.push(`Day-After de D${x.d} (D${x.d + 1}-D${x.d + DAY_AFTER_FILAS}) pisa el hito D${sig}`);
      if (x.d < base && x.d + SEMANA_PLAN + DAY_AFTER_FILAS < sig) malDA.push(`D${x.d} adelantado de más (D${x.d + SEMANA_PLAN} ya cabía)`);
      if (x.d < base) adelantos.push(`${(/NBME \d+|UWSA1/.exec(x.sub) || ['?'])[0]} v5.20 D${o}: slot ${base} (${fS(base)}) → D${x.d} ${x.fecha} · Day-After D${x.d + 1}-D${x.d + DAY_AFTER_FILAS} (${fS(x.d + 1)} → ${fS(x.d + DAY_AFTER_FILAS)}) antes del D${sig}`);
    });
    // v6.07: el PREFIJO es el más largo posible: con un hito más (el primero que salió), la misma regla no cabría (re-derivado sin slotsHitosF1)
    if (!todos) {
      const m = H + 1, hsM = COLOC.hitos.slice(0, m), conDA = m === COLOC.hitos.length ? m - 1 : m;
      const pos = hsM.map((o, k) => Math.min(o, N - (m - 1 - k)));
      let cabe = pos[0] >= 1;
      for (let k = conDA - 1; k >= 0 && cabe; k--) { const lim = (k + 1 < m ? pos[k + 1] : N + 1) - DAY_AFTER_FILAS - 1; while (pos[k] > lim) pos[k] -= SEMANA_PLAN; if (pos[k] < 1 || (k > 0 && pos[k] <= pos[k - 1])) cabe = false; }
      if (cabe) malDA.push(`el hito v5.20 D${COLOC.hitos[H]} cabía en F1 con su Day-After (slots ${pos.join(', ')}) y salió al tramo 2`);
    }
    ok(malDA.length === 0, `F1 · Day-After completo: ningún Day-After de hito (${DAY_AFTER_FILAS} filas) pisa el hito siguiente${todos ? '' : ' ni el fin de F1'}; adelantos por semanas de plan (${SEMANA_PLAN} filas), los mínimos${todos ? '' : '; el hito siguiente no cabría (prefijo máximo, v6.07)'}`,
      malDA.length ? malDA.join(' · ') : adelantos.join(' · ') || 'ningún hito adelantado (todos en su slot base)');
  }
  // gates F1 (B1): D18 y D38 → fechas (informativo; los usan homeBriefing/usmleScores por D#)
  const gates = [18, 38].filter((d) => d <= NSLOT).map((d) => `D${d} ${fS0(d)}`);
  // v6.07: los gates de núcleo van con su contenido (v5.20 D18 / D38): si su fila salió al tramo 2, el gate va en esa fila T
  const gatesT2 = [18, 38].filter((d) => d > NSLOT).map((d) => { const x = DIAS_T2.find((y) => y.dOrig === d); return x ? `v5.20 D${d} → T${x.t} ${x.fecha}` : `v5.20 D${d} → —`; });
  console.log(`  · gates F1 de cumplimiento del núcleo: ${[...gates, ...gatesT2].join(' · ')}`);
  // lo que no cabe en F1: colchón consumido · temario desplazado al tramo 2 (con dOrig, una vez, antes del contenido de CONT)
  const enF1 = ORIGEN_F1, desplEsp = COLOC.desplazadas, consEsp = COLOC.consumido;
  const filasDespl = desplEsp.map((d) => DIAS_T2.filter((x) => x.dOrig === d));
  const primerCont = DIAS_T2.find((x) => x.tipo === 'contenido');
  // v6.07: los hitos desplazados (COLOC.hitosFuera) van como fila 'hito' (uid H<D>); el resto, como contenido
  const esHF = (d) => COLOC.hitosFuera.includes(d);
  const desplCont = desplEsp.filter((d) => !esHF(d));
  const okDespl = eq(DESPL, desplEsp) && eq(ESC.colchonF1Consumido || [], consEsp) && eq(ESC.f1Filas, enF1.filter((o) => typeof o === 'number').length)
    && filasDespl.every((fs1, k) => fs1.length >= 1 && fs1.every((x) => (esHF(desplEsp[k]) ? x.tipo === 'hito' && x.uid === 'H' + desplEsp[k] && x.subV520 === byD[desplEsp[k]].sub && normSub(x.sub).includes(normSub(byD[desplEsp[k]].sub))
      : x.tipo === 'contenido' && x.uid === 'C' + desplEsp[k] && x.subV520 === byD[desplEsp[k]].sub && x.sub.includes(byD[desplEsp[k]].sub)) && x.dF1 === undefined
      && ['system', 'tier', 'bbCh', 'bbVid', 'uw', 'mat', 'matType', 'palm'].every((c) => eq(x[c], byD[desplEsp[k]][c]))))
    && (!desplEsp.length || primerCont.dOrig === desplEsp[0])
    // v6.02: en orden v5.20, contiguas en la cola (sin filas de contenido entre ellas) y nivel por la regla: posición entre las desplazadas
    //   del mismo sistema ≤ 2 → N1 · 30Q; si no, viernes → N4 · 40Q; si no → N2 · 40Q (sin partes: caen en F3)
    && eq([...new Set(DIAS_T2.filter((x) => x.tipo === 'contenido').map((x) => x.dOrig))].slice(0, desplCont.length), desplCont)
    && filasDespl.every((fs1, k) => { const x = fs1[0]; if (x.parte || esHF(desplEsp[k])) return true; const pos = desplEsp.filter((d) => byD[d].system === byD[desplEsp[k]].system).indexOf(desplEsp[k]) + 1;
      const vie = new Date(x.fecha + 'T12:00:00Z').getUTCDay() === 5; return pos <= 2 ? x.nivelUW === 1 && x.qDia === 30 : vie ? x.nivelUW === 4 && x.qDia === 40 : x.nivelUW === 2 && x.qDia === 40; });
  const d79F1 = DIAS.find((x) => x.sub === byD[79].sub);
  ok(okDespl, `F1 · lo que no cabe: colchón consumido [${consEsp.join(', ') || '—'}] · temario desplazado al tramo 2 [${desplEsp.map((d) => 'D' + d).join(', ') || '—'}] (las últimas no-hito, en orden, a la cabeza de la cola, con su dOrig y su nivel por la regla)`,
    desplEsp.length ? filasDespl.map((fs1, k) => `D${desplEsp[k]} → T${fs1[0].t} ${fs1[0].fecha} (d ${fs1[0].d}, ${fs1[0].uid}, N${fs1[0].nivelUW}·${fs1[0].qDia}Q)`).join(' · ') : d79F1 ? `v5.20 D79 en F1 = D${d79F1.d} ${d79F1.fecha}` : '');
  // v6.02 (17-oct): etiqueta de origen de las desplazadas. Con hitos ANCLADOS (algún hito de F1 fuera de su D#) = «era v5.20 D#»;
  //   si no (v6.00/v6.01) = «era la fila <posición> de F1» (la de sus referencias congeladas)
  const anclados = COLOC.hitos.some((h) => ORIGEN_F1[ORIGEN_F1_TEMARIO.indexOf(h)] !== h);
  const etq = (d) => `DE F1 → TRAMO 2 (no cupo en F1 antes de la pausa ENCAPS; ${anclados ? 'era v5.20 D' + d : 'era la fila ' + (ORIGEN_F1_TEMARIO.indexOf(d) + 1) + ' de F1'}) · `;
  // v6.07: el hito desplazado lleva su etiqueta al final del sub (el sub de un hito empieza siempre por 🎯)
  const etqH = (d) => `DE F1 → TRAMO 2 (no cupo en F1 con su Day-After antes de la pausa ENCAPS; ${anclados ? 'era v5.20 D' + d : 'era la fila ' + (ORIGEN_F1_TEMARIO.indexOf(d) + 1) + ' de F1'})`;
  const malEtq = filasDespl.flatMap((fs1, k) => fs1.filter((x) => (esHF(desplEsp[k]) ? !(x.sub.startsWith('🎯') && x.sub.includes(etqH(desplEsp[k]))) : !x.sub.startsWith(etq(desplEsp[k])))).map((x) => `T${x.t}`));
  ok(malEtq.length === 0, `F1 · etiqueta de las desplazadas = ${anclados ? '«era v5.20 D#» (hitos anclados)' : '«era la fila N de F1» (hitos en su D#)'}`, malEtq.length ? 'mal en ' + malEtq.join(', ') : desplEsp.map((d) => 'D' + d).join(', ') || '—');
  // v6.07 · Day-After de los hitos DESPLAZADOS: en F3 va en franjas (como en F1 y el NBME 29: sin fila day_after y las 4 filas siguientes no son
  //   hito); en F4, fila 'day_after' propia (uid DA<D>, «DAY-AFTER del <hito>») en la fila de plan siguiente, sin otra unidad de cola en medio
  {
    const mal = [], ok1 = [];
    for (const d of COLOC.hitosFuera) {
      const h = DIAS_T2.find((x) => x.tipo === 'hito' && x.dOrig === d); if (!h) { mal.push(`v5.20 D${d} sin fila`); continue; }
      const da = DIAS_T2.filter((x) => x.uid === 'DA' + d);
      if (h.fase === 'F3') {
        const sig4 = DIAS_T2.slice(h.t, h.t + DAY_AFTER_FILAS);
        if (da.length || sig4.some((x) => x.tipo === 'hito') || !/18:00 de hoy \+ las 4 filas siguientes/.test(h.sub)) mal.push(`${h.nombre} T${h.t} (F3): Day-After con fila o pisado por otro hito`);
        else ok1.push(`${h.nombre} T${h.t} ${h.fecha} (F3, Day-After en franjas T${h.t}-T${h.t + DAY_AFTER_FILAS})`);
      } else {
        const sig = DIAS_T2[h.t]; // fila siguiente
        if (da.length !== 1 || !sig || sig.uid !== 'DA' + d || sig.tipo !== 'day_after' || !sig.sub.startsWith(`DAY-AFTER del ${h.nombre} `)) mal.push(`${h.nombre} T${h.t} (F4): su Day-After no es la fila siguiente`);
        else ok1.push(`${h.nombre} T${h.t} ${h.fecha} (F4) + Day-After T${sig.t} ${sig.fecha}`);
      }
    }
    if (COLOC.hitosFuera.length) ok(mal.length === 0, 'F1 → tramo 2 · hitos desplazados con su Day-After detrás (F3: en franjas · F4: fila propia en la fila siguiente)', mal.join(' · ') || ok1.join(' · '));
  }
  // C1/C2 (solo si caben): campos de §B1
  const C = (n) => ({ system: 'Colchón', tier: 'CORE', sub: `C${n} · COLCHÓN F1: si se perdió un día de D1-D${enF1.filter((o) => typeof o === 'number').length} → hacerlo hoy (el más antiguo); si no → 2.ª pasada de incorrectas de los 9 sistemas (40Q timed) + cerrar Anki antes de la pausa`, bbCh: 'Colchón', bbVid: '—', uw: 'uWorld incorrects (9 sistemas F1)', mat: 'uWorld + Anki', matType: 'clin', palm: null, nivelUW: 4, qDia: 40 });
  const colF1 = DIAS.filter((x) => x.bbCh === 'Colchón');
  const okC = colF1.every((x) => { const { d, fecha, ...resto } = x; const n = Number(x.sub[1]); return eq(resto, C(n)); }) && colF1.length === enF1.filter((o) => typeof o === 'string').length;
  ok(okC, `F1 · colchón F1: ${colF1.length ? colF1.map((x) => 'D' + x.d).join('/') + ' = C1/C2 con los campos de §B1' : 'ninguno (C1/C2 consumidos por el corrimiento)'}`);
} // v7.00: fin de la rama con filas de F1

// ── v6.06 (fix) · F3 · 16:15 REENTRADA: la rotación no llega a un sistema aún no estudiado ──
//   Re-derivado de las filas (sin sistemasRotacionF1 ni el puntero de gen_tramo2; de allí solo la familia SISTEMAS_ROT_16 y el regex del texto):
//   un sistema está ESTUDIADO en la fila T si F1 tiene una fila de temario suya (no hito, no colchón, no pendiente de escenario.pendientesF1)
//   o si su ÚLTIMA fila T de contenido de F1 (desplazada = dOrig de escenario.desplazadasF1, o recuperación con dF1) es anterior. Además:
//   cada fila F3 que no es hito ni reentrada lleva rotación · solo sistemas de la familia · orden = el siguiente ESTUDIADO de la familia tras
//   el de la fila anterior · T1 (sub y uw) dice el nº real de sistemas de F1. Antes de la corrección: T8 mar 29-mar Nervous System y T9 mar
//   30-mar «20Q timed de Hematology & Oncology» (última fila de neuro T11, de hematología T17) y T1 «de los 9 sistemas de F1» → ✗.
{
  const pendF1 = new Set(ESC.pendientesF1 || []);
  // v7.00: + los sistemas de las filas de F1 hechas en el mantenimiento (escenario.mantF1: D2-D4 = Fundamentos e Immunology)
  const sisF1 = new Set([...DIAS.filter((x) => !/🎯/.test(x.sub) && x.bbCh !== 'Colchón' && !pendF1.has(x.d)).map((x) => x.system), ...(ESC.mantF1 || []).map((d) => byD[d].system)]);
  const ultT = {}; // sistema → t de su última fila T de contenido de F1 (DIAS_T2 va en orden de t)
  for (const x of DIAS_T2) if (x.tipo === 'contenido' && (x.dF1 != null || DESPL.includes(x.dOrig))) ultT[x.system] = x.t;
  const estudiadoEn = (sis, t) => sisF1.has(sis) || (ultT[sis] != null && t > ultT[sis]);
  const rot = DIAS_T2.filter((x) => x.fase === 'F3' && RX_ROT_16.test(x.franjaNota || '')).map((x) => ({ t: x.t, fecha: x.fecha, sis: RX_ROT_16.exec(x.franjaNota)[1] }));
  const sinRot = DIAS_T2.filter((x) => x.fase === 'F3' && !['hito', 'reentrada'].includes(x.tipo) && !RX_ROT_16.test(x.franjaNota || ''));
  const prematuras = rot.filter((r) => !estudiadoEn(r.sis, r.t));
  const ajenos = rot.filter((r) => !SISTEMAS_ROT_16.includes(r.sis));
  const malOrden = [];
  rot.forEach((r, i) => {
    if (!i) return;
    const prev = SISTEMAS_ROT_16.indexOf(rot[i - 1].sis);
    for (let k = 1; k <= SISTEMAS_ROT_16.length; k++) { const c = SISTEMAS_ROT_16[(prev + k) % SISTEMAS_ROT_16.length]; if (estudiadoEn(c, r.t)) { if (c !== r.sis) malOrden.push(`T${r.t} ${r.sis} (tocaba ${c})`); break; } }
  });
  const enF1 = SISTEMAS_ROT_16.filter((x) => sisF1.has(x));
  const t1 = DIAS_T2[0];
  // v7.00: partiendo de cero, T1 es la primera unidad de la cola (sin REENTRADA)
  const okT1 = ESC.partirDeCero ? t1.tipo !== 'reentrada' && !DIAS_T2.some((x) => x.tipo === 'reentrada') : t1.tipo === 'reentrada' && t1.sub.includes(`de los ${enF1.length} sistemas de F1`) && t1.uw.includes(`(${enF1.length} sistemas F1)`);
  const entradas = SISTEMAS_ROT_16.filter((x) => !sisF1.has(x)).map((x) => { const p = rot.find((r) => r.sis === x); return `${x}: última fila T${ultT[x] ?? '—'} → entra ${p ? `T${p.t} ${p.fecha}` : '(no entra en F3)'}`; });
  ok(prematuras.length === 0 && ajenos.length === 0 && malOrden.length === 0 && sinRot.length === 0 && okT1,
    `F3 · 16:15 REENTRADA: la 16:15 no rota a un sistema aún no estudiado (F1 + cada desplazado tras su última fila T), orden de siempre, T1 = ${enF1.length} sistemas de F1`,
    [...prematuras.map((r) => `T${r.t} ${r.fecha} rota a ${r.sis} sin estudiarlo (última fila T${ultT[r.sis] ?? '—'})`), ...ajenos.map((r) => `T${r.t} ${r.sis} fuera de la familia`), ...malOrden,
      ...sinRot.map((x) => `T${x.t} sin 16:15 REENTRADA`), okT1 ? '' : `T1 «${t1.sub.slice(0, 80)}…» · uw «${t1.uw}» ≠ ${enF1.length} sistemas de F1`].filter(Boolean).slice(0, 8).join(' · ')
      || `${rot.length} filas F3 · ${enF1.length} sistemas de F1 (${enF1.join(', ')}) · ${entradas.join(' · ') || 'ningún sistema desplazado entero'}`);
}

// ── API del .ts ──
{
  const T = (t) => DIAS_T2[t - 1];
  // faseDe
  const fdMal = DIAS_TODOS.filter((x) => U.faseDe(x.d) !== (x.d <= 100 ? 'A' : x.faseUW));
  const guarda = [NSLOT + 1, 75, 100].every((d) => U.faseDe(d) === 'A');
  ok(fdMal.length === 0 && guarda, `API · faseDe(d): F1 = A · tramo 2 = faseUW · ${NSLOT + 1}-100 = A (guarda)`, `A ${DIAS_TODOS.filter((x) => U.faseDe(x.d) === 'A').length} · B ${DIAS_TODOS.filter((x) => U.faseDe(x.d) === 'B').length} · C ${DIAS_TODOS.filter((x) => U.faseDe(x.d) === 'C').length}`);
  // esViernesNivel4
  const vn4 = DIAS_TODOS.filter(U.esViernesNivel4);
  const vn4NoVie = vn4.filter((x) => new Date(x.fecha + 'T12:00:00Z').getUTCDay() !== 5);
  const colchonVN4 = DIAS_TODOS.filter((x) => (x.tipo === 'colchon' || x.bbCh === 'Colchón') && U.esViernesNivel4(x));
  ok(vn4NoVie.length === 0 && colchonVN4.length === 0 && !U.esViernesNivel4(T(1)), 'API · esViernesNivel4: solo viernes de contenido N4; falso en T1 y en todo colchón', vn4.map((x) => (x.t ? 'T' + x.t : 'D' + x.d) + ' ' + x.fecha).join(' · '));
  // taper / ritual
  const tap = DIAS_TODOS.filter(U.esDiaTaper);
  ok(eq(tap.map((x) => x.t), DIAS_T2.filter((x) => x.tipo === 'taper').map((x) => x.t)) && tap.length === 5, 'API · esDiaTaper: las 5 filas taper', tap.map((x) => 'T' + x.t + ' ' + x.fecha).join(' · '));
  const rit = DIAS_TODOS.filter(U.esDiaRitual);
  ok(rit.length === 1 && rit[0].tipo === 'ritual', 'API · esDiaRitual: solo la última fila (ritual)', rit.map((x) => 'T' + x.t + ' ' + x.fecha).join());
  // semanaDe
  const smMal = DIAS_TODOS.filter((x) => U.semanaDe(x.fecha) !== FV.semanaStep1(x.fecha).n);
  ok(smMal.length === 0, 'API · semanaDe(iso) = semanaStep1(iso).n (fechasV6)', `${DIAS.length ? `D1 S${U.semanaDe(DIAS[0].fecha)} · D${DIAS.length} S${U.semanaDe(DIAS[DIAS.length - 1].fecha)}` : 'F1 sin filas'} · pausa ${U.semanaDe('2027-02-10')} · T1 S${U.semanaDe(T(1).fecha)} · ritual S${U.semanaDe(DIAS_T2[DIAS_T2.length - 1].fecha)}`);
  // navegación
  const diaDeOk = DIAS_TODOS.every((x) => U.diaDe(x.fecha) === x) && U.diaDe('2027-01-15') === undefined;
  const ant = U.diaAnterior(T(1)), prev3 = U.diaPrevio(T(3)), prevT1 = U.diaPrevio(T(1)), prevD2 = DIAS.length ? U.diaPrevio(DIAS[1 - OFF]) : undefined; // v6.10b: la 1.ª fila de F1 (D2) no tiene fila previa de contenido
  const nF1 = NSLOT, v7 = U.ventana7d(nF1 - 2).map((x) => x.d);
  // v6.02: diaPrevio(T1) = la última fila de F1 que NO es hito (D52 = NBME 28 → D51); v6.01: D57
  const ultContF1 = [...DIAS].reverse().find((x) => !/🎯/.test(x.sub));
  // v7.00 (CERO): T1 es la 1.ª fila del plan (sin anterior ni previa de contenido) · diaPrevio(T3) = T2 · ventana7d(101) = T1-T7
  if (CERO) ok(diaDeOk && !ant && !prevT1 && prev3 && prev3.d === 102 && eq(U.ventana7d(101).map((x) => x.d), [101, 102, 103, 104, 105, 106, 107]), 'API · diaDe / diaAnterior / diaPrevio / ventana7d por índice en DIAS_TODOS (v7.00: F1 sin filas, T1 = 1.ª fila)', `diaPrevio(T3)=d${prev3 && prev3.d}`);
  else ok(diaDeOk && ant && ant.d === nF1 && prev3 && prev3.d === 101 && prevT1 && prevT1.d === ultContF1.d && prevD2 === undefined && eq(v7, [nF1 - 2, nF1 - 1, nF1, 101, 102, 103, 104]),
    'API · diaDe / diaAnterior / diaPrevio / ventana7d por índice en DIAS_TODOS', `diaAnterior(T1)=D${ant && ant.d} · diaPrevio(T1)=D${prevT1 && prevT1.d} (salta el NBME 28 si es la última fila de F1) · diaPrevio(T3)=d${prev3 && prev3.d} (salta el NBME 29) · ventana7d(${nF1 - 2})=${v7.join(',')}`);
  ok((DIAS.length ? U.etiquetaDiaUSMLE(DIAS[0]) === `Día ${DIAS[0].d}/` + nF1 : true) && U.etiquetaDiaUSMLE(T(1)) === 'T1/' + DIAS_T2.length, 'API · etiquetaDiaUSMLE', `${DIAS.length ? U.etiquetaDiaUSMLE(DIAS[0]) : 'F1 sin filas'} · ${U.etiquetaDiaUSMLE(T(158) || T(1))}`);
  // estado PAUSA (§B2 · §F): T1 nunca es «hoy» durante la pausa
  const est = (iso) => { const e = U.estadoUSMLE(iso); return e.estado + (e.dia ? ':' + (e.dia.t ? 'T' + e.dia.t : 'D' + e.dia.d) + (e.exacto ? '' : '~') : ''); };
  // v6.01: hoy sáb 10-oct → la siguiente fila es el D1 lun 12-oct (no exacta) · vie 25-dic (SKIP) → D55 lun 28-dic · mié 30-dic = D57
  // v6.02: derivado de F1 — hoy sáb 17-oct y el lun 12-oct (perdido) → D1 lun 19-oct (no exacta) · vie 25-dic (SKIP) → D50 lun 28-dic ·
  //   mié 30-dic = D52 (NBME 28)
  // v6.03: el lun 19 y el mar 20-oct (perdidos, sin sesión) → D1 mié 21-oct (no exacta) · mié 30-dic = D50 (NBME 28)
  // v6.05: del mié 21 al dom 25-oct (sin sesión; la corrida v6.04a por alias queda sin efecto) → D1 lun 26-oct (no exacta) · mié 30-dic = D47
  // v6.06: del lun 26-oct al dom 1-nov (sin sesión) → D1 lun 2-nov (no exacta) · mié 30-dic = D42 (NBME 28)
  const sigF1 = (iso) => DIAS.find((x) => x.fecha > iso);
  const planF1 = (iso) => { const x = DIAS.find((y) => y.fecha >= iso); return 'PLAN:D' + x.d + (x.fecha === iso ? '' : '~'); }; // fila exacta o la siguiente
  // v6.10b: la 1.ª fila de F1 es el D2 (el UWSA1 salió de F1): antes de ella, la siguiente fila es el D2 (no exacta)
  const P0 = DIAS.length ? `PLAN:D${DIAS[0].d}` : 'PLAN:T1';
  // v7.00 (CERO): pausa desde el D1 (lun 30-nov) → antes del D1, la siguiente fila es T1 (no exacta); del 30-nov al 15-mar, PAUSA; el resto, por las filas T
  const tSig = (iso) => { const x = DIAS_T2.find((y) => y.fecha >= iso); return x ? `PLAN:T${x.t}${x.fecha === iso ? '' : '~'}` : 'FIN'; };
  const casos = CERO ? { '2026-11-27': 'PLAN:T1~', '2026-11-29': 'PLAN:T1~', [F.step1.pausa_desde]: 'PAUSA', [F.version === 'v7.01' ? '2026-12-22' : '2026-12-01']: 'PAUSA', ...(F.version === 'v7.01' ? { '2026-12-01': 'PLAN:T1~', '2026-12-18': 'PLAN:T1~' } : {}), '2026-12-25': 'PAUSA', '2026-12-31': 'PAUSA', '2027-02-10': 'PAUSA', '2027-03-15': 'PAUSA', '2027-03-16': 'PLAN:T1',
    '2027-05-09': tSig('2027-05-09'), '2027-09-27': tSig('2027-09-27'), '2027-12-06': tSig('2027-12-06'), [F.step1.ritual]: `PLAN:T${DIAS_T2.length}`, [F.step1.viaje_d1]: 'FIN', [F.step1.examen]: 'FIN' } : { '2026-10-06': P0 + '~', '2026-10-10': P0 + '~', '2026-10-12': DIAS[0].fecha === '2026-10-12' ? P0 : P0 + '~', '2026-10-17': P0 + '~',
    '2026-10-19': DIAS[0].fecha === '2026-10-19' ? P0 : P0 + '~', '2026-10-20': DIAS[0].fecha === '2026-10-20' ? P0 : DIAS[0].fecha < '2026-10-20' ? 'PLAN:D2' : P0 + '~', [DIAS[0].fecha]: P0,
    ...Object.fromEntries(['2026-10-21', '2026-10-22', '2026-10-23', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27', '2026-10-28', '2026-10-29', '2026-10-30', '2026-10-31', '2026-11-01', '2026-11-03'].map((iso) => [iso, planF1(iso)])),
    // v6.07: el último día de F1 (mié 30-dic) ya no es día de Step → la siguiente fila es T1 (no exacta)
    '2026-12-25': `PLAN:D${sigF1('2026-12-25').d}~`, [F.f1.fin]: DIAS[DIAS.length - 1].fecha === F.f1.fin ? `PLAN:D${DIAS.length}` : 'PLAN:T1~',
    // v6.07: un lun · mié · vie de F1 (mañana ENCAPS) → la siguiente fila de Step, no exacta
    ...(F.step1.f1_dias_semana.length < 5 ? Object.fromEntries(['2026-11-11', '2026-11-13', '2026-12-14'].filter((iso) => iso > DIAS[0].fecha).map((iso) => [iso, `PLAN:D${sigF1(iso).d}~`])) : {}), '2026-12-31': 'PAUSA', '2027-02-10': 'PAUSA', '2027-03-15': 'PAUSA', '2027-03-16': 'PLAN:T1', '2027-05-09': 'PLAN:T39~',
    // v6.04: ritual / viaje / examen del JSON (v6.00-v6.03: sáb 25-sep = T158 · dom 26 · lun 27-sep) · el antiguo examen ya es un día de plan
    [F.step1.ritual]: `PLAN:T${DIAS_T2.length}`, [F.step1.viaje_d1]: 'FIN', [F.step1.examen]: 'FIN', ...(F.step1.examen !== '2027-09-27' ? { '2027-09-27': 'PLAN:T159' } : {}) };
  const estMal = Object.entries(casos).filter(([iso, e]) => est(iso) !== e);
  const pausaSinFila = V6.rango(CERO ? F.step1.pausa_desde : '2026-12-31', '2027-03-15').every((iso) => U.estadoUSMLE(iso).estado === 'PAUSA' && U.diaDe(iso) === undefined);
  ok(estMal.length === 0 && pausaSinFila && U.enPausaStep1('2027-01-04') === true, `API · estadoUSMLE: PAUSA ${CERO ? V6.f(F.step1.pausa_desde).slice(4) : '31-dic'} → 15-mar sin fila «hoy» · PLAN (exacta o la siguiente) · FIN tras el ritual`, estMal.length ? estMal.map(([i, e]) => `${i}: ${est(i)} ≠ ${e}`).join(' · ') : Object.entries(casos).map(([i]) => `${i.slice(5)} ${est(i)}`).join(' · '));
  const hitos = U.hitosDelPlan();
  ok(hitos.length === DIAS.filter((x) => /🎯/.test(x.sub)).length + DIAS_T2.filter((x) => x.tipo === 'hito').length && hitos.length === 13 - (UW1 ? 1 : 0), 'API · hitosDelPlan() sobre los 2 tramos', hitos.map((x) => (x.t ? 'T' + x.t : 'D' + x.d)).join(' '));
  // DAILY_META (literal de §F para el escenario base)
  const M = U.DAILY_META;
  // v6.01 (10-oct-2026): D1 lun 12-oct · tramo 1 de 57 días · totalDias 57 + 158 = 215 (v6.00: 2026-10-07 · 60 · 218)
  // v6.02 (17-oct-2026): D1 lun 19-oct · tramo 1 de 52 días · totalDias 52 + 158 = 210
  // v6.03 (20-oct-2026): D1 mié 21-oct · tramo 1 de 50 días · totalDias 50 + 158 = 208
  // v6.04 (21-oct-2026): examen lun 25-oct · tramo 2 de 182 días (mar 16-mar → sáb 23-oct) · totalDias 50 + 182 = 232 · GO/NO-GO lun 6-sep
  // v6.05 (24-oct-2026): D1 lun 26-oct · tramo 1 de 47 días · totalDias 47 + 182 = 229 (examen, GO/NO-GO y tramo 2 = v6.04)
  // v6.06 (31-oct-2026): D1 lun 2-nov · tramo 1 de 42 días · totalDias 42 + 182 = 224 (examen, GO/NO-GO y fechas del tramo 2 = v6.04)
  // v6.07 (8-nov-2026): D1 mar 10-nov (UWSA1) · tramo 1 de 15 mañanas (mar · jue) → mar 29-dic · examen, GO/NO-GO, ritual y viaje = los del JSON
  //   (con el 25-oct hay déficit: la fecha la decide Joseph) · tramo 2 desde el mar 16-mar hasta el ritual
  const ESP_V607 = { step: 1, version: 'v6.07', inicio: '2026-11-10', fin: F.step1.ritual, totalDias: 15 + DIAS_T2.length, tramos: [{ n: 1, inicio: '2026-11-10', fin: '2026-12-29', dias: 15 }, { n: 2, inicio: '2027-03-16', fin: F.step1.ritual, dias: DIAS_T2.length, provisional: true }], pausa: { desde: '2026-12-31', hasta: '2027-03-15', motivo: 'ENCAPS intensiva + lunes libre' }, examenTarget: F.step1.examen, examenVentana: `eligibility ${(() => { const M = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']; const m = /^(\d{4})-(\d{2})\.\.(\d{4})-(\d{2})$/.exec(F.step1.eligibility); return m && m[1] === m[3] ? M.slice(+m[2] - 1, +m[4]).join('-') + ' ' + m[1] : F.step1.eligibility; })()} · examen ${F.step1.examen} en todos los escenarios ENCAPS (DJ-1 ${((F.step1.cambios || []).at(-1) || {}).version}: sin adelanto; plan B = base → un NO-GO pasa a la extensión de la elegibilidad)`, gonogo: F.step1.gonogo, descansoD1: F.step1.viaje_d1, serumsInicio: '2027-05-03', viernesN4DesdeSemana: 11 };
  // v6.08 (14-nov-2026): D1 mar 17-nov (UWSA1) · tramo 1 de 13 mañanas (mar · jue) → mar 29-dic · tramo 2 de 218 filas (mar 16-mar → ritual sáb
  //   4-dic-2027) · totalDias 13 + 218 = 231 · examen lun 6-dic-2027, GO/NO-GO lun 18-oct, viaje dom 5-dic (sin cambio desde la v6.07) — literales
  const ESP_V608 = { ...ESP_V607, version: 'v6.08', inicio: '2026-11-17', fin: '2027-12-04', totalDias: 231, tramos: [{ n: 1, inicio: '2026-11-17', fin: '2026-12-29', dias: 13 }, { n: 2, inicio: '2027-03-16', fin: '2027-12-04', dias: 218, provisional: true }], examenTarget: '2027-12-06', gonogo: '2027-10-18', descansoD1: '2027-12-05' };
  // v6.09 (16-nov-2026): la v6.09 NO cambia el Step 1 (el lun 16 no era día de Step: UWSA1 mar 17-nov, 13 filas mar · jue) → se espera el plan v6.08 tal cual
  // v6.10b (17-nov-2026, decisión 4 de Joseph): el UWSA1 sale de F1 → 1.ª fila D2 jue 19-nov · tramo 1 de 12 mañanas (jue 19-nov → mar 29-dic) · totalDias
  //   12 + 218 = 230 · la pausa, examen, GO/NO-GO, ritual y viaje como en la v6.08-v6.09 — literales
  const ESP_V610 = { ...ESP_V608, version: 'v6.10', inicio: '2026-11-19', totalDias: 230, tramos: [{ n: 1, inicio: '2026-11-19', fin: '2026-12-29', dias: 12 }, { n: 2, inicio: '2027-03-16', fin: '2027-12-04', dias: 218, provisional: true }] };
  // v7.00 (28-nov-2026): F1 sin mañanas de Step (tramo 1 de 0 filas en la ventana de F1) · tramo 2 de 230 filas (mar 16-mar → ritual sáb 18-dic-2027) ·
  //   pausa lun 30-nov → lun 15-mar · examen lun 20-dic-2027, GO/NO-GO lun 1-nov, viaje dom 19-dic · ventana con adelanto/base 20-dic y plan B 27-dic — literales
  const ESP_V700 = { step: 1, version: 'v7.00', inicio: '2027-03-16', fin: '2027-12-18', totalDias: 230, tramos: [{ n: 1, inicio: '2026-11-30', fin: '2026-12-30', dias: 0 }, { n: 2, inicio: '2027-03-16', fin: '2027-12-18', dias: 230, provisional: true }],
    pausa: { desde: '2026-11-30', hasta: '2027-03-15', motivo: 'ENCAPS primero (F1 + transición + intensiva) + lunes libre · mantenimiento: Anki ≤10′ L-V + sesión USMLE' }, examenTarget: '2027-12-20',
    examenVentana: 'eligibility oct-nov-dic 2027 · adelanto 2027-12-20 · base 2027-12-20 · plan B 2027-12-27', gonogo: '2027-11-01', descansoD1: '2027-12-19', serumsInicio: '2027-05-03', viernesN4DesdeSemana: 11 };
  // v7.01 (5-dic-2026): lo mismo con el D1 (y la pausa) en el lun 7-dic · v7.03 (19-dic-2026; la version del JSON sigue en v7.01): en el lun 21-dic
  const ESP_V701 = { ...ESP_V700, version: 'v7.01', tramos: [{ n: 1, inicio: '2026-12-21', fin: '2026-12-30', dias: 0 }, ESP_V700.tramos[1]], pausa: { ...ESP_V700.pausa, desde: '2026-12-21' } };
  const ESPERADO = F.version === 'v7.01' ? ESP_V701 : F.version === 'v7.00' ? ESP_V700 : F.version === 'v6.10' ? ESP_V610 : F.version === 'v6.08' || F.version === 'v6.09' ? ESP_V608 : F.version === 'v6.07' ? ESP_V607 : { step: 1, version: 'v6.06', inicio: '2026-11-02', fin: '2027-10-23', totalDias: 224, tramos: [{ n: 1, inicio: '2026-11-02', fin: '2026-12-30', dias: 42 }, { n: 2, inicio: '2027-03-16', fin: '2027-10-23', dias: 182, provisional: true }], pausa: { desde: '2026-12-31', hasta: '2027-03-15', motivo: 'ENCAPS intensiva + lunes libre' }, examenTarget: '2027-10-25', examenVentana: 'eligibility ago-sep-oct 2027 · examen 2027-10-25 en todos los escenarios ENCAPS (DJ-1 v6.04: sin adelanto; plan B = base → un NO-GO pasa a la extensión de la elegibilidad)', gonogo: '2027-09-06', descansoD1: '2027-10-24', serumsInicio: '2027-05-03', viernesN4DesdeSemana: 11 };
  const mMal = Object.keys(ESPERADO).filter((k) => !eq(M[k], ESPERADO[k]));
  ok(mMal.length === 0 && typeof M.bloque === 'string' && typeof M.metodo === 'string', `API · DAILY_META = literal de §F (escenario base, ${F.version})`, mMal.length ? 'distinto: ' + mMal.join(', ') : `version ${M.version} · inicio ${M.inicio} · tramo 1 ${M.tramos[0].dias} días · examenTarget ${M.examenTarget} · totalDias ${M.totalDias} (informativo)`);
  // USMLE_TAPER (§B6)
  const TP = U.USMLE_TAPER;
  // v6.04: examen lun 25-oct → D94 T180 jue 21-oct · D95 T181 vie 22-oct · ritual T182 sáb 23-oct · viaje dom 24 · regreso mar 26-oct · Free 120 vie 8-oct
  // v6.07: D94 / D95 / ritual = las filas taper del tramo 2 · D-1 / examen / regreso = el JSON (antes literales del examen 25-oct; siguen siendo esos con él)
  const T94 = DIAS_T2.find((x) => x.tipo === 'taper' && x.dOrig === 94), T95 = DIAS_T2.find((x) => x.tipo === 'taper' && x.dOrig === 95), TRI = DIAS_T2[DIAS_T2.length - 1];
  const F120 = DIAS_T2.find((x) => x.tipo === 'hito' && /Free 120/.test(x.nombre || ''));
  const okTP = eq([TP.d94.t, TP.d94.d, TP.d94.fecha], [T94.t, T94.d, T94.fecha]) && eq([TP.d95.t, TP.d95.d, TP.d95.fecha], [T95.t, T95.d, T95.fecha]) && eq([TP.ritual.t, TP.ritual.d, TP.ritual.fecha], [TRI.t, TRI.d, F.step1.ritual])
    && TP.dMenos1.fecha === F.step1.viaje_d1 && TP.examen.fecha === F.step1.examen && TP.regreso.fecha === V6.add(F.step1.examen, 1) && TP.cierre.includes(`Free 120 (${V6.f(F120.fecha)})`)
    && (F.step1.examen !== '2027-10-25' || eq([TP.d94.t, TP.d94.d, TP.d94.fecha], [180, 280, '2027-10-21']))
    && TP.dMenos1.pasos.length === 6 && TP.examen.pasos.length === 6 && TP.fuente === 'PALMERTON_METODO_COMPLETO.md §8.3-§8.4 · ' + (F.version === 'v6.09' ? 'v6.08' : F.version) /* v6.09: el Step 1 sigue siendo el de la v6.08 */ && /COLCHÓN/.test(TP.burnout) && typeof TP.d94.resumen === 'string';
  ok(okTP, 'API · USMLE_TAPER (§B6)', `D94 T${TP.d94.t} ${TP.d94.fecha} · D95 T${TP.d95.t} ${TP.d95.fecha} · ritual T${TP.ritual.t} · D-1 ${TP.dMenos1.fecha} · examen ${TP.examen.fecha} · regreso ${TP.regreso.fecha}`);
  // FRANJAS (horas sin cambio) + FRANJAS_F4
  ok(eq(U.FRANJAS.map((x) => x.hora), ['05:00–05:45', '07:15–08:15', '08:15–09:00', '09:00–11:00', '11:00–12:00', '18:00–18:45']) && U.FRANJA_F3_REENTRADA.hora === '16:15–17:15', 'API · FRANJAS F1/F3 con las horas de siempre + FRANJA_F3_REENTRADA 16:15-17:15');
  const PL = ['M', 'T', 'L', 'G', 'H', 'H-sáb'];
  const f4Mal = PL.filter((p) => !U.FRANJAS_F4[p] || !U.FRANJAS_F4[p].some((x) => x.frente === 'mir' && /1 h/.test(x.fase)) || !U.FRANJAS_F4[p].some((x) => x.frente === 'research-derma' && /30'/.test(x.fase)));
  ok(eq(Object.keys(U.FRANJAS_F4), PL) && f4Mal.length === 0, 'API · FRANJAS_F4 M/T/L/G/H/H-sáb: MIR 1 h y R↔D 30\' en todas (DJ-4)', f4Mal.length ? 'faltan en ' + f4Mal.join(',') : PL.map((p) => `${p} ${U.FRANJAS_F4[p].length}`).join(' · '));
}

// ── v6.05b (24-oct, verificación adversarial) · F4: inducción del SERUMS (¼ de unidad por fila) ──
//   Toda fila PARTIDA declara la fracción de unidad que cabe: 1,3125 h en la inducción (adapt) y 2,625 h en el resto de F4; cada unidad
//   partida suma 5,25 h y Σ 1/n = 1 (antes refuerzo/uw_random/incorrectas/consolidación ponían 2,625 h también en la inducción: REF0/REF1 =
//   26,25 h en 2 semanas «al 50 %»). Un contenido partido en 4 = partes 1-2 «PRE-TEST + DEEP PRIME» y 3-4 «CONSOLIDACIÓN» con rótulo
//   «PARTE k/4» (antes 1/4 deep prime y 3 × «PARTE 2 · CONSOLIDACIÓN»: el material nuevo se quedaba en 79′ de 157,5′).
{
  const mal = [];
  const porUid = {};
  for (const x of DIAS_T2.filter((y) => y.parte)) {
    const [k, n] = x.parte.split('/').map(Number);
    const hEsp = x.adapt ? 1.3125 : 2.625;
    if (x.h !== hEsp) mal.push(`T${x.t} ${x.tipo} ${x.parte}${x.adapt ? ' (inducción)' : ''}: h ${x.h} ≠ ${hEsp}`);
    if (x.adapt && n !== 4) mal.push(`T${x.t}: parte ${x.parte} en la inducción (esperado k/4)`);
    if (x.tipo === 'contenido' && !x.dF1 && n === 4) {
      const ok4 = k <= 2 ? x.sub.includes(`PARTE ${k}/4 · `) && /DEEP PRIME/.test(x.sub) && x.qDia === (k === 1 ? 10 : 0) : x.sub.includes(`PARTE ${k}/4 · CONSOLIDACIÓN`) && x.qDia === 20;
      if (!ok4) mal.push(`T${x.t} ${x.uid} ${x.parte}: reparto del contenido en 4 ≠ 1-2 pre-test + deep prime · 3-4 consolidación`);
    }
    if (x.uid) (porUid[x.uid] = porUid[x.uid] || []).push(x);
  }
  for (const [uid, xs] of Object.entries(porUid)) {
    const frac = xs.reduce((a, x) => a + 1 / Number(x.parte.split('/')[1]), 0), h = xs.reduce((a, x) => a + x.h, 0);
    if (Math.abs(frac - 1) > 1e-9 || Math.abs(h - 5.25) > 1e-9) mal.push(`${uid}: Σ partes ${frac.toFixed(3)} u · Σ h ${h} (esperado 1 u · 5,25 h)`);
  }
  const ind = DIAS_T2.filter((x) => x.adapt);
  ok(mal.length === 0, 'F4 · inducción del SERUMS: filas partidas a 1,3125 h (inducción) / 2,625 h (resto de F4), cada unidad = 5,25 h, contenido en 4 = 2 de pre-test + deep prime + 2 de consolidación',
    mal.length ? mal.slice(0, 8).join(' · ') : `${ind.length} filas de inducción (${ind[0] ? ind[0].fecha : '—'} → ${ind.length ? ind[ind.length - 1].fecha : '—'}) = ${ind.reduce((a, x) => a + x.h, 0)} h · ${Object.keys(porUid).length} unidades partidas`);
}

// ── v6.05 (24-oct, verificación adversarial) · guía USMLE (src/lib/usmleGuia.ts, generada por gen_usmle_guia.js) ──
//   (a) la cola de vídeo al cierre de F1 (META.colaAlCierreF1) NO se queda sin día: cada tramo tiene que verse, entero, en pasos de la guía
//       de fechas del TRAMO 2 (filas de DIAS_T2) — FALLA si la cola no está vacía y ninguna fila la referencia (v6.05 antes del fix: 82′ de
//       B&B + 61′ de Palmerton citados solo en un aviso «→ TRAMO 2») · y la cola al cierre de la guía (colaAlCierreTramo2) es [];
//   (b) cada fila desplazada de F1 al tramo 2 tiene su guía en su fecha T con las 7 franjas USMLE de F3 y Σ pasos = franja (antes: las
//       guías de los v6.04 D47-D49 desaparecieron con el corrimiento); (c) ninguna fecha de la guía queda huérfana (sin fila del plan ni fin
//       de semana de F1) y todo bloque del tramo 2 cae en una franja USMLE de F3.
{
  const G = cargarModuloTS(path.join('src', 'lib', 'usmleGuia.ts'));
  const M = G.GUIA_USMLE_META;
  const seg = (t) => t.split(':').map(Number).reduce((a, x) => a * 60 + x, 0);
  const minF = (fr) => { const m = /^(\d\d):(\d\d)–(\d\d):(\d\d)$/.exec(fr); return m ? (+m[3] * 60 + +m[4]) - (+m[1] * 60 + +m[2]) : NaN; };
  const fechasT = new Set(DIAS_T2.map((x) => x.fecha));
  const tramosT = [];
  for (const f of G.GUIA_USMLE_FECHAS.filter((x) => fechasT.has(x))) for (const g of G.guiaUsmleDe(f)) for (const p of g.pasos) {
    let tipo = 'bb', m = /^B&B Step 1 › (.+?) (?:\((\d+:\d\d)\)$|de (\d+:\d\d) a (\d+:\d\d) \(dura)/.exec(p.que);
    if (!m) { tipo = 'palm'; m = /^Palmerton · «(.+?)»(?: \(en la app: «[^»]*»\))? (?:\(([\d:]+)\)$|de ([\d:]+) a ([\d:]+) \(dura)/.exec(p.que); } // v7.00: + «(en la app: «…»)» (el vídeo FSRS va ahora al tramo 2)
    if (!m) continue;
    const de = (/PENDIENTE del ([DT]\d+)|visión del sistema \(([DT]\d+)\)/.exec(p.como) || []).slice(1).find(Boolean) || null;
    tramosT.push({ tipo, titulo: m[1], ini: m[2] ? 0 : seg(m[3]), fin: m[2] ? seg(m[2]) : seg(m[4]), de, donde: `${f} ${g.franja}`, fila: 'T' + ((DIAS_T2.find((x) => x.fecha === f) || {}).t) });
  }
  const cola = (M.colaAlCierreF1 || []).map((s0) => {
    const b = /^B&B Step 1 › (.+) (\d+:\d\d)→(\d+:\d\d) \(([DT]\d+)\)$/.exec(s0), pl = /^Palmerton «(.+)» ([\d:]+)→([\d:]+) \(([DT]\d+)\)$/.exec(s0), m = b || pl;
    return m ? { s0, tipo: b ? 'bb' : 'palm', titulo: m[1], ini: seg(m[2]), fin: seg(m[3]), de: m[4] } : { s0, malFormado: true };
  });
  const sinDia = [], dondes = [];
  for (const it of cola) {
    if (it.malFormado) { sinDia.push(`${it.s0} (formato)`); continue; }
    // v7.00 (CERO): los vídeos de MÉTODO del reinicio tienen como origen T1 y se empiezan en T1 (sin «PENDIENTE del T1»)
    const xs = tramosT.filter((t) => t.tipo === it.tipo && t.titulo === it.titulo && (t.de === it.de || (!t.de && t.fila === it.de)) && t.fin > it.ini && t.ini < it.fin).sort((a, b) => a.ini - b.ini);
    let cur = it.ini; for (const t of xs) if (t.ini <= cur && t.fin > cur) cur = t.fin;
    if (cur < it.fin) sinDia.push(`${it.s0} (cubierto hasta ${cur}s de ${it.fin}s)`); else dondes.push(`${it.titulo.split(' › ').pop()} → ${[...new Set(xs.map((t) => t.donde))].join(' + ')}`);
  }
  ok(sinDia.length === 0 && Array.isArray(M.colaAlCierreTramo2) && M.colaAlCierreTramo2.length === 0,
    'guía USMLE · la cola de vídeo al cierre de F1 se ve ENTERA en fechas del tramo 2 (pasos de la guía) y la cola al cierre de la guía está vacía',
    sinDia.length ? 'SIN DÍA: ' + sinDia.join(' · ') : !Array.isArray(M.colaAlCierreTramo2) ? 'falta META.colaAlCierreTramo2' : M.colaAlCierreTramo2.length ? 'queda: ' + M.colaAlCierreTramo2.join(' · ') : cola.length ? dondes.join(' · ') : 'cola vacía');
  // (b) desplazadas con guía en su fecha T (plantilla F3)
  const FR_F3 = ['05:00–05:45', '07:15–08:15', '08:15–09:00', '09:00–11:00', '11:00–12:00', U.FRANJA_F3_REENTRADA.hora, '18:00–18:45'];
  // v6.07: guía por franja solo para las desplazadas que caen enteras en F3; las de F4 (partidas, plantilla por turno) no la llevan
  const desplTodas = DIAS_T2.filter((x) => x.tipo === 'contenido' && /^DE F1 → TRAMO 2/.test(x.sub));
  const despl = desplTodas.filter((x) => x.fase === 'F3' && !x.parte);
  const malG = [];
  for (const x of despl) {
    const gs = G.guiaUsmleDe(x.fecha);
    const faltan = FR_F3.filter((fr) => !gs.some((g) => g.franja === fr));
    if (faltan.length) malG.push(`T${x.t} ${x.fecha}: faltan ${faltan.join(', ')}`);
    for (const g of gs) if (g.pasos.reduce((a, q) => a + q.min, 0) !== g.totalMin || g.totalMin !== minF(g.franja)) malG.push(`T${x.t} ${g.franja}: Σ pasos ≠ franja`);
    const dp = gs.find((g) => g.franja === '09:00–11:00');
    if (dp && !dp.titulo.includes(x.subV520.slice(0, 30))) malG.push(`T${x.t}: el deep prime no es el subtema v5.20 D${x.dOrig}`);
  }
  // (c) fechas huérfanas y franjas del tramo 2 fuera de F3
  const F1F = new Set(DIAS.map((x) => x.fecha));
  // v6.07: «sin Step» dentro de F1 = fines de semana y, con Step solo mar · jue, también lun · mié · vie (guía = Anki 05:00-05:30)
  //   (fix lote 1b: el rango es f1.inicio → f1.fin, no la 1.ª → última fila de Step: el lun 9-nov, antes del D1, y el mié 30-dic, tras el D15, llevan su Anki)
  // v6.09 · lote 1 (17-nov-2026): + los L-V hábiles de la TRANSICIÓN (jue 31-dic, día de plan): guía = Anki AM USMLE 05:00-05:20 (Step 1 en pausa)
  const habTrans = (iso) => !!F.transicion && iso >= F.transicion.desde && iso <= F.transicion.hasta && iso < F.encaps.intensiva_desde && !F.skip.includes(iso) && [1, 2, 3, 4, 5].includes(new Date(iso + 'T12:00:00Z').getUTCDay());
  const finde = (iso) => habTrans(iso) || (iso >= F.f1.inicio && iso <= F.f1.fin && !F.skip.includes(iso) && ([0, 6].includes(new Date(iso + 'T12:00:00Z').getUTCDay()) || !F.step1.f1_dias_semana.includes(new Date(iso + 'T12:00:00Z').getUTCDay())));
  const filaT = Object.fromEntries(DIAS_T2.map((x) => [x.fecha, x]));
  const enPausa = (iso) => CERO && iso >= F.step1.pausa_desde && iso < F.step1.reinicio; // v7.00: la guía del mantenimiento (Anki · sesiones · domingos de F1)
  const huerf = G.GUIA_USMLE_FECHAS.filter((f) => !F1F.has(f) && !finde(f) && !filaT[f] && !enPausa(f)); // v6.07: + días de cola de F4 (bloque A)
  const fuera = [];
  for (const f of G.GUIA_USMLE_FECHAS.filter((x) => filaT[x])) for (const g of G.guiaUsmleDe(f)) {
    const h = /\((\d\d:\d\d)-(\d\d:\d\d)\)/.exec(filaT[f].tipo === 'hito' ? filaT[f].sub : '');
    const val = filaT[f].fase === 'F4' ? ['04:05–04:35'] : [...FR_F3, '07:15–07:45', ...(h ? [`${h[1]}–${h[2]}`] : [])]; // v6.07: F4 = solo días de cola (bloque A)
    if (!val.includes(g.franja)) fuera.push(`${f} ${g.franja}`);
  }
  const desplCont = DESPL.filter((d) => !/^🎯/.test(byD[d].sub));
  ok(malG.length === 0 && new Set(desplTodas.map((x) => x.dOrig)).size === desplCont.length && huerf.length === 0 && fuera.length === 0,
    `guía USMLE · las ${despl.length} filas desplazadas de F1 que caen en F3 tienen guía en su fecha T (7 franjas USMLE de F3, Σ pasos = franja)${desplTodas.length > despl.length ? ` (${desplTodas.length - despl.length} filas de F4 sin guía por franja: plantilla por turno)` : ''} · 0 fechas huérfanas · franjas del tramo 2 dentro de F3 (F4: bloque A 04:05-04:35 de los días de cola)`,
    [...malG, ...huerf.map((f) => `huérfana ${f}`), ...fuera.map((f) => `fuera de F3 ${f}`)].slice(0, 8).join(' · ') || `${G.GUIA_USMLE_FECHAS.length} fechas (${G.GUIA_USMLE_FECHAS.filter((f) => filaT[f]).length} del tramo 2: ${(M.guiaTramo2 || []).map((t) => t.split(' ')[0]).join(', ')}${(M.colaTramo2 || []).length ? ` + cola ${M.colaTramo2.map((t) => t.split(' ')[0]).join(', ')}` : ''})`);
  // v6.09 · lote 1 (17-nov-2026, auditoría tiempo ↔ material) · CONTRATO del Anki 05:00 con encapsManana en F1 + transición: el bloque USMLE de las 05:00
  //   empieza a las 05:00 y acaba a las 05:30 los días de Step (mar · jue) y a las 05:20 los demás L-V (lun · mié · vie + los hábiles de la transición),
  //   salvo el D1 (configuración 05:00-05:45); ningún paso de vídeo a las 05:00 · consolidación de F1: N1 = 15Q y N2 = 25Q, y cada una dice adónde van
  //   sus 5Q y ese destino las tiene (eval de las 18:00 con 15Q o 07:15 del siguiente día de Step con el paso «5Q TIMED que quedaron…»)
  // v7.00 (CERO) · MANTENIMIENTO: Anki 05:00-05:10 cada L-V de la pausa (sin SKIP ni protegidos; el D1 = el preset «APEX USMLE»), sin vídeo · cada sesión de
  //   step1.mantenimiento con su guía DENTRO de su franja (F1: 1 bloque · sábado: 2 de 45′), Σ pasos = franja, solo Mehlman (System real del TSV, Status Unused,
  //   nunca uWorld) y ≤3 tarjetas · 13 semanas (1 subtema por semana) · domingos de F1, Anki opcional 16:45-17:00
  if (CERO) {
    const malM = []; let nA = 0, nS = 0;
    const prot = new Set(F.protegidos.map((x) => x.fecha));
    // v7.00 (28-nov, decisión de Joseph): los mar · jue con sesión a las 18:00 (tramo f1) el 05:00-05:10 es de las cifras ENCAPS → su Anki USMLE va 05:10-05:13 (≤3′)
    const CORTO = new Set(FV.USMLE_MANT_SESIONES.filter((x) => x.tramo === 'f1').map((x) => x.fecha));
    const frAnki = (iso) => (CORTO.has(iso) ? '05:10–05:13' : '05:00–05:10');
    const MHN = new Set(fs.readFileSync(path.join(ROOT, 'DATA', 'USMLE', 'qbankly_mehlman_step1_sistemas.tsv'), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#')).map((l) => l.split('|')[1]));
    for (const iso of V6.rango(F.step1.pausa_desde, V6.add(F.step1.reinicio, -1))) {
      const w = new Date(iso + 'T12:00:00Z').getUTCDay(); const gs = G.guiaUsmleDe(iso);
      const a = gs.filter((g) => g.franja === frAnki(iso)), a05 = gs.filter((g) => g.franja.startsWith('05:'));
      if (w >= 1 && w <= 5 && !F.skip.includes(iso) && !prot.has(iso)) { nA++; if (a.length !== 1 || a05.length !== 1) malM.push(`${iso}: sin Anki ${frAnki(iso).replace('–', '-')} (o con otra franja a las 05:xx)`); else if (iso === F.step1.pausa_desde && !/PRESET «APEX USMLE»/.test(a[0].titulo)) malM.push(`${iso}: el D1 no es el preset`); }
      for (const g of gs) { if (g.pasos.reduce((x, q) => x + q.min, 0) !== g.totalMin || g.totalMin !== minF(g.franja)) malM.push(`${iso} ${g.franja}: Σ pasos ≠ franja`); if (g.franja === frAnki(iso) && g.pasos.some((q) => /^(B&B Step 1 ›|Palmerton ·)/.test(q.que))) malM.push(`${iso}: vídeo en el Anki`); }
    }
    const SES = FV.USMLE_MANT_SESIONES;
    const semanas = new Set();
    // v7.02b (12-dic, chat de plan): lista INDEPENDIENTE del generador (rejilla S1-S12 aprobada) de las semanas que DEBEN llevar Mehlman y sus Systems del TSV.
    //   Si el generador o el catálogo pierden un System, esas semanas no pueden pasar a «(sin Qs)» en silencio. Cuando se lean en Qbankly los Systems de
    //   Micro/ID, Pharm, Biostat y Repro, las semanas que ganen Qs se AÑADEN aquí (las que no están en la lista pueden ir con o sin Qs).
    //   v7.03 (19-dic): rejilla S1-S10 con el D1 en el lun 21-dic; la S12 (anemia) y la S11 (bioestadística) van a su día del tramo 2 (GUIA_USMLE_META.mantenimientoReinicio).
    const MANT_CON_MEHLMAN = {
      1: ['Pathology (General Principles) (Cellular pathology)'],
      5: ['Immunology (General Cell function)', 'Immunology (Cell-mediated immunity and disorders)', 'Immunology (Humoral immunity and disorders)'],
      8: ['Gastroenterology (Hepatic disorders)'],
    };
    const conMh = new Set();
    for (const [k, ns] of Object.entries(MANT_CON_MEHLMAN)) for (const n of ns) if (!MHN.has(n)) malM.push(`S${k}: el System «${n}» ya no está en el catálogo (qbankly_mehlman_step1_sistemas.tsv)`);
    for (const x of SES) {
      const gs = G.guiaUsmleDe(x.fecha).filter((g) => /^USMLE MANT /.test(g.titulo)); nS++;
      const fuera = gs.filter((g) => { const m = /^(\d\d:\d\d)–(\d\d:\d\d)$/.exec(g.franja); return !m || m[1] < x.ini || m[2] > x.fin; });
      const cubre = gs.reduce((a, g) => a + g.totalMin, 0) === minF(`${x.ini}–${x.fin}`);
      if (!gs.length || fuera.length || !cubre) malM.push(`${x.fecha} ${x.ini}: guía fuera de su franja o sin cubrirla`);
      for (const g of gs) {
        if (!g.titulo.startsWith(`USMLE MANT ${x.n}/${SES.length} · S`)) malM.push(`${x.fecha}: título «${g.titulo.slice(0, 40)}»`);
        const sem = (/· S(\d+) /.exec(g.titulo) || [])[1]; if (sem) semanas.add(sem);
        const arm = g.pasos.find((q) => /^Armar \d+Q NUEVAS? de Mehlman/.test(q.que));
        const sys = arm ? [...arm.como.matchAll(/«([^»]+)» \(\d+\)/g)].map((m) => m[1]) : [];
        // v7.02b: semana cuyo System de Mehlman aún no está leído → «(sin Qs)»: ni un paso de Mehlman y con su aviso; las demás, Mehlman real y Unused
        if (/ \(sin Qs\)$/.test(g.titulo)) { if (arm || g.pasos.some((q) => /Mehlman - Step 1 QBank/.test(`${q.que} ${q.como}`)) || !String(g.aviso || '').includes('Semana SIN preguntas')) malM.push(`${x.fecha} ${g.franja}: semana sin Qs con pasos de Mehlman o sin su aviso`); }
        else if (!arm || !arm.como.includes('Mehlman - Step 1 QBank - 2026') || !arm.como.includes('Status: Unused') || !sys.length || sys.some((n) => !MHN.has(n))) malM.push(`${x.fecha} ${g.franja}: armar sin System real de Mehlman (Status Unused)`);
        const exp = sem && MANT_CON_MEHLMAN[Number(sem)];
        if (exp) { conMh.add(String(Number(sem))); if (/ \(sin Qs\)$/.test(g.titulo) || exp.some((n) => !sys.includes(n))) malM.push(`${x.fecha} ${g.franja}: S${sem} debe llevar Mehlman (${exp.join(' + ')}) y no lo arma`); }
        if (g.pasos.some((q) => /uWorld - USMLE Step 1/.test(`${q.que} ${q.como}`))) malM.push(`${x.fecha} ${g.franja}: usa uWorld (reservado para el reinicio)`);
        if (!g.pasos.some((q) => (x.fecha === '2026-12-22' ? /^1-2 tarjetas/ : /^1-3 tarjetas/).test(q.que))) malM.push(`${x.fecha} ${g.franja}: sin el paso de ≤3 tarjetas`);
      }
    }
    // v7.03: rejilla INDEPENDIENTE (orden de Joseph «reestructura a partir del 21… desde 0»): fecha → semana, la última con el CHECK, y los 2 subtemas que salen
    const REJILLA_V703 = { '2026-12-22': 1, '2026-12-24': 1, '2026-12-29': 2, '2026-12-31': 2, '2027-01-09': 3, '2027-01-16': 4, '2027-01-23': 5, '2027-01-30': 6, '2027-02-06': 7, '2027-02-13': 8, '2027-02-20': 9, '2027-02-27': 10 };
    if (F.version === 'v7.01') {
      const tit = (iso) => G.guiaUsmleDe(iso).filter((g) => /^USMLE MANT /.test(g.titulo));
      if (SES.map((x) => x.fecha).join() !== Object.keys(REJILLA_V703).join()) malM.push(`fechas de las sesiones ≠ rejilla v7.03: ${SES.map((x) => x.fecha).join(' ')}`);
      for (const [iso, s] of Object.entries(REJILLA_V703)) if (!tit(iso).length || tit(iso).some((g) => !g.titulo.includes(` · S${s} `))) malM.push(`${iso}: no es la S${s}`);
      if (!tit('2027-02-27').some((g) => g.pasos.some((q) => /CHECK del mantenimiento/.test(q.que)))) malM.push('sáb 27-feb: sin el CHECK del mantenimiento');
      // v7.03 (chat USMLE): los 2 martes de F1 son de 30′ (18:00-18:30), con sus pasos literales; los jueves siguen en 18:00-18:45
      const CORTAS = { '2026-12-22': ['USMLE MANT 1/12 · S1 Lesión celular · 1Q a fondo', [1, 19, 7, 3], /^$/], '2026-12-29': ['USMLE MANT 3/12 · S2 TB y micobacterias · B&B + free recall (sin Qs)', [14, 5, 8, 3], /^B&B Step 1 › Infectious Disease › Bacteria › 08 - Mycobacteria/] };
      for (const x of SES.filter((y) => y.tramo === 'f1')) {
        const c = CORTAS[x.fecha], g = tit(x.fecha)[0], fr = c ? '18:00–18:30' : '18:00–18:45';
        if (`${x.ini}–${x.fin}` !== fr || !g || g.franja !== fr) { malM.push(`${x.fecha}: la sesión no es ${fr}`); continue; }
        const vid = g.pasos.filter((q) => /^B&B /.test(q.que)).map((q) => q.que);
        if (c && (g.titulo !== c[0] || !eq(g.pasos.map((q) => q.min), c[1]) || vid.length !== (c[2].test('') ? 0 : 1) || !c[2].test(vid[0] || '') || g.pasos.some((q) => /^First Aid/.test(q.que)))) malM.push(`${x.fecha}: título o pasos ≠ la sesión de 30′`);
      }
      // el B&B que sale del mar 22 (02 - Cell Injury) está en la cola del reinicio, que sigue acabando el jue 1-abr y valida Fundamentos el vie 2-abr
      if (!(M.mantenimientoPendientes || []).some((t) => /02 - Cell Injury entero → T11 jue 1-abr 07:15$/.test(t))) malM.push('02 - Cell Injury: no está en la cola del reinicio (jue 1-abr 07:15)');
      if (!(M.reentradasCiegas || []).length || M.reentradasCiegas.some((r) => r.sis === 'Fundamentos' && (r.fin !== '2027-04-01' || r.validaEl !== '2027-04-02'))) malM.push('la cola de Fundamentos no acaba el 1-abr o no se valida el 2-abr');
      const REI = M.mantenimientoReinicio || [];
      if (REI.length !== 2 || !/^Bioestadística.* D79 .*T84-T85, jue 1-jul → vie 2-jul/.test(REI[0]) || !/^Anemia.* D51 .*T68-T69, sáb 12-jun → lun 14-jun .*D52 .*T70-T71, mar 15-jun → mié 16-jun/.test(REI[1])) malM.push('mantenimientoReinicio: faltan la bioestadística (D79) o la anemia (D51 + D52) con sus fechas');
      // ningún texto de la pausa promete la bioestadística ni la anemia en el mantenimiento (solo la línea de la última sesión que dice su día del tramo 2)
      for (const iso of V6.rango(F.step1.pausa_desde, V6.add(F.step1.reinicio, 0))) for (const g of G.guiaUsmleDe(iso)) { const tx = JSON.stringify(g).replace(/Fuera del mantenimiento, en su día del tramo 2: [^"]*/, ''); if (/bioestad|anemia|\bS1[12]\b/i.test(tx)) malM.push(`${iso} ${g.franja}: promete bioestadística / anemia / S11-S12`); }
    }
    for (const k of Object.keys(MANT_CON_MEHLMAN)) if (!conMh.has(k)) malM.push(`S${k}: ninguna sesión de esa semana (debía llevar Mehlman)`);
    const domF1 = V6.rango(F.f1.inicio, F.f1.fin).filter((iso) => new Date(iso + 'T12:00:00Z').getUTCDay() === 0 && SES[0] && iso > SES[0].fecha);
    const sinDom = domF1.filter((iso) => !G.guiaUsmleDe(iso).some((g) => g.franja === '16:45–17:00'));
    ok(malM.length === 0 && sinDom.length === 0 && semanas.size === (F.version === 'v7.01' ? 10 : 13), 'guía USMLE (v7.00) · mantenimiento: Anki 05:00-05:10 L-V de la pausa (el D1 = preset; los mar · jue con sesión, 05:10-05:13), sin vídeo · las sesiones de step1.mantenimiento dentro de su franja, solo Mehlman (System real, Unused; nunca uWorld; v7.02b: «(sin Qs)» sin Mehlman y con su aviso; S1 · S5 · S8 con sus Systems de la lista independiente), ≤3 tarjetas · 13 semanas (v7.01 con el D1 del lun 21-dic: 10) · domingos de F1 con Anki opcional',
      [...malM, ...sinDom.map((d) => `domingo ${d} sin Anki opcional`)].slice(0, 8).join(' · ') || `${nA} Anki AM · ${nS} sesiones · ${semanas.size} semanas · ${domF1.length} domingos`);
    // v7.00 (fix, 28-nov) · (1) USMLE::Vocabulario es un mazo APARTE (el Study Now de APEX::USMLE no lo trae): cada Anki AM desde el día siguiente a la 1.ª sesión de
    //   mantenimiento le da su propio Study Now (pausa 05:00-05:10: vencidas o nuevas; tramo 2 05:00-05:45: vencidas) · (2) el 1.er «Optimize» FSRS de reglaAnki es
    //   una fecha REAL ≥ 28 días tras el reinicio con su paso en el Anki AM de ese día · (3) ningún texto de META con «undefined» / «NaN»
    {
      const sinVoc = [];
      for (const f of G.GUIA_USMLE_FECHAS.filter((x) => SES[0] && x > SES[0].fecha)) for (const g of G.guiaUsmleDe(f)) {
        if ((g.franja === '05:00–05:10' && /^ANKI USMLE · solo si/.test(g.titulo) || g.franja === '05:10–05:13' && /^ANKI USMLE · ≤3′/.test(g.titulo)) && !g.pasos.some((q) => q.como.includes('USMLE::Vocabulario › Study Now si tiene vencidas o nuevas'))) sinVoc.push(`${f} ${g.franja.replace('–', '-')}`);
        if (g.franja === '05:00–05:45' && /^ANKI AM/.test(g.titulo) && !g.pasos.some((q) => q.como.includes('USMLE::Vocabulario › Study Now si tiene vencidas'))) sinVoc.push(`${f} 05:00-05:45`);
      }
      const MESv = { ene: '01', feb: '02', mar: '03', abr: '04', may: '05', jun: '06', jul: '07', ago: '08', sep: '09', oct: '10', nov: '11', dic: '12' };
      const mO = /1\.er «Optimize» FSRS del preset el (?:lun|mar|mié|jue|vie|sáb|dom) (\d{1,2})-([a-z]{3})-(\d{4})/.exec(M.reglaAnki || '');
      const fO = mO && MESv[mO[2]] ? `${mO[3]}-${MESv[mO[2]]}-${mO[1].padStart(2, '0')}` : null;
      const pasoO = fO && G.guiaUsmleDe(fO).some((g) => g.franja === '05:00–05:45' && g.pasos.some((q) => /FSRS › «Optimize» del preset «APEX USMLE» \(1\.ª vez\)/.test(q.que)));
      const okO = !!fO && fO >= V6.add(F.step1.reinicio, 28) && pasoO;
      const rotosM = Object.entries(M).filter(([, v]) => v === undefined || /\bundefined\b|\bNaN\b/.test(JSON.stringify(v))).map(([k]) => k);
      ok(sinVoc.length === 0 && okO && rotosM.length === 0, 'guía USMLE (v7.00, fix 28-nov) · USMLE::Vocabulario con su propio Study Now en cada Anki AM tras la 1.ª sesión (mazo aparte) · el 1.er «Optimize» FSRS de reglaAnki = fecha real ≥ 28 días tras el reinicio, con su paso en el Anki AM · META sin «undefined»/«NaN»',
        [...sinVoc.slice(0, 5).map((x) => `sin vocabulario ${x}`), ...(okO ? [] : [`Optimize: ${fO || 'sin fecha en reglaAnki'}${fO && !pasoO ? ' (sin paso en el Anki AM)' : ''}`]), ...rotosM.map((k) => `META.${k} roto`)].join(' · ') || `Optimize ${fO} · ${G.GUIA_USMLE_FECHAS.filter((x) => SES[0] && x > SES[0].fecha).length} fechas de la guía revisadas`);
    }
  } else {
    const malA = [], malC = []; let nA = 0, nC = 0;
    const stepF = new Set(DIAS.map((x) => x.fecha)); const d1 = DIAS[0].fecha;
    for (const f of G.GUIA_USMLE_FECHAS.filter((x) => x >= F.f1.inicio && x < F.encaps.intensiva_desde)) {
      const w = new Date(f + 'T12:00:00Z').getUTCDay(); if (w === 0 || w === 6) continue;
      const a = G.guiaUsmleDe(f).filter((g) => g.franja.startsWith('05:'));
      if (!a.length) continue; nA++;
      // v6.10b: la CONFIGURACIÓN (05:00-05:45) va el 1.er día de F1 si es anterior a la 1.ª fila de Step (mié 18-nov; el D2 = jue 19-nov, 05:00-05:30)
      const conf = (() => { const s0 = F.f1.inicio, w0 = new Date(s0 + 'T12:00:00Z').getUTCDay(); return s0 < d1 && w0 >= 1 && w0 <= 5 && !F.skip.includes(s0) ? s0 : d1; })();
      const fin = f === conf ? '05:45' : stepF.has(f) ? '05:30' : '05:20';
      for (const g of a) {
        if (g.franja !== `05:00–${fin}`) malA.push(`${f} ${g.franja} (esperado 05:00–${fin})`);
        // v6.10b: vídeo solo en la configuración (FSRS) y el D2 (mazo vacío → vídeos de MÉTODO de Palmerton, regla del chat USMLE del 17-nov)
        if (f !== conf && f !== d1 && g.pasos.some((p) => /^(B&B Step 1 ›|Palmerton ·)/.test(p.que))) malA.push(`${f}: vídeo en el Anki de las 05:00`);
        if (f === d1 && UW1 && g.pasos.some((p) => /^B&B Step 1 ›/.test(p.que))) malA.push(`${f}: B&B en el Anki de las 05:00 (solo método)`);
      }
    }
    for (const r of DIAS) {
      const gs = G.guiaUsmleDe(r.fecha); const c = gs.find((g) => g.franja === '11:00–12:00' && /nivel [12] ·/.test(g.titulo));
      if (!c) continue; nC++;
      const n = /nivel 1/.test(c.titulo) ? 15 : 25;
      if (!c.titulo.includes(` ${n}Q `)) { malC.push(`${r.fecha}: consolidación «${c.titulo}» (esperado ${n}Q)`); continue; }
      const ev = gs.find((g) => g.franja === '18:00–18:45');
      if (/EVALUACIÓN ACUMULATIVA de las 18:00 de hoy/.test(c.aviso || '')) { if (!ev || !/\+ 5Q del subtema/.test(ev.titulo)) malC.push(`${r.fecha}: las 5Q van a la eval de las 18:00 y esa eval no las tiene`); }
      else {
        const m = /van a las 07:15 del \S+ (\d+)-(\w+) \(D(\d+)\)/.exec(c.aviso || ''); const sig = m && DIAS.find((x) => x.d === Number(m[3]));
        const g7 = sig && G.guiaUsmleDe(sig.fecha).find((g) => g.franja === '07:15–08:15');
        if (!g7 || !g7.pasos.some((p) => p.que.startsWith('5Q TIMED que quedaron de la consolidación'))) malC.push(`${r.fecha}: las 5Q de la consolidación no aparecen en las 07:15 de su destino (${m ? 'D' + m[3] : 'sin destino en el aviso'})`);
      }
    }
    ok(malA.length === 0 && malC.length === 0, 'guía USMLE (v6.09 · lote 1) · Anki 05:00 de F1 y la transición = 05:00-05:30 los días de Step, 05:00-05:20 los demás L-V (D1: 05:00-05:45), sin vídeo · consolidación de F1 N1 15Q / N2 25Q con sus 5Q en la eval de las 18:00 o en las 07:15 siguientes',
      [...malA, ...malC].slice(0, 8).join(' · ') || `${nA} Anki AM · ${nC} consolidaciones N1/N2`);
  }
  // v6.09b · lote 1-bis (17-nov-2026, auditoría tiempo ↔ material, reglas de _encaps_manana_v607.json _meta.reglas_tiempo): en los días de Step de F1
  //   (1) cada corrección de preguntas TIMED de las 18:00 tiene entre 0,74 y 1 minuto por pregunta (0,85′/Q ∈ [0,85; 1,15] del tiempo del paso), con N =
  //   el «NQ TIMED» del paso anterior · (2) cada pre-test de las 08:15 tiene ≥ 1 pregunta ciega por cada 3′ de sus pasos «NQ ciegas» (Tutor ~3′/Q) ·
  //   (3) la validación «5Q TIMED del subtema» de las 07:15 declara su revisión y tiene 11′ (5 × 90 s + 5 × 0,85′).
  {
    const malT = []; let nE = 0, nP = 0, nV = 0;
    for (const r of DIAS) {
      for (const g of G.guiaUsmleDe(r.fecha)) {
        g.pasos.forEach((p, i) => {
          const prev = g.pasos[i - 1];
          if (g.franja === '18:00–18:45' && /^Corrección: Educational Objective/.test(p.que)) {
            const m = prev && /^(\d+)Q TIMED/.exec(prev.que); if (!m) return; nE++;
            const n = Number(m[1]), rat = (n * 0.85) / p.min;
            if (rat < 0.85 || rat > 1.15) malT.push(`${r.fecha} 18:00: corrección de ${n}Q en ${p.min}′ (${rat.toFixed(2)})`);
          }
          const c = /^(\d+)Q ciegas/.exec(p.que);
          // v6.09b lote 1-quater FX1 (revisión V1): el Tutor = 90 s + 0,85′ = 2,35′/Q (la regla fija; antes ×3) en TODO paso «NQ … Tutor» / «NQ ciegas» de F1, sin «~3′»
          const tq = (q, cm) => { if (/TIMED|Timed/.test(q) || !/tutor|ciegas/i.test(`${q} ${cm}`)) return null; let m = /bloques de \d+Q[^(]*\((\d+)Q\)/.exec(q); if (m) return Number(m[1]); m = /^(?:Bloque \d: |Bloque extra de )?(\d+)Q\b/.exec(q); return m ? Number(m[1]) : null; };
          const nT = tq(p.que, p.como);
          if (nT) {
            nP++; const arm = /^Armar/.test(p.que) ? 3 : 0, rat = (nT * 2.35 + arm) / p.min;
            if (rat < 0.85 || rat > 1.15) malT.push(`${r.fecha} ${g.franja.slice(0, 5)}: ${nT}Q Tutor en ${p.min}′ (${rat.toFixed(2)} a 2,35′/Q)`);
          }
          if (/[~≈]3′ por pregunta|3′\/Q/.test(`${p.que} ${p.como}`)) malT.push(`${r.fecha} ${g.franja.slice(0, 5)}: «~3′ por pregunta» (el Tutor es 2,35′/Q) · «${p.que.slice(0, 50)}»`);
          if (/Lectura activa/.test(p.que) && !/acotado a \d+′/.test(p.que)) malT.push(`${r.fecha} ${g.franja.slice(0, 5)}: Lectura activa sin acotar («acotado a N′»: PassMedicine/Library piden sesión)`);
          if (g.franja === '07:15–08:15' && /^5Q TIMED del subtema/.test(p.que)) { nV++; if (p.min !== 11 || !/revisión/.test(p.como)) malT.push(`${r.fecha} 07:15: validación de 5Q TIMED en ${p.min}′${/revisión/.test(p.como) ? '' : ' sin revisión'} (esperado 11′ con revisión)`); }
        });
      }
    }
    ok(malT.length === 0, 'guía USMLE (v6.09b · lote 1-quater FX1) · F1: correcciones de las 18:00 a 0,85′/Q (± 15 %), todo paso en Tutor a 2,35′/Q (90 s + 0,85′; sin «~3′»), Lectura activa acotada y validación de 5Q TIMED con su revisión (11′)',
      malT.slice(0, 8).join(' · ') || `${nE} correcciones · ${nP} pasos en Tutor · ${nV} validaciones`);
  }
  // v6.08 · DAY-AFTER de los hitos del tramo 2 en F3 (NBME 29 y los hitos de F1 desplazados): cada trozo 2/6-6/6 tiene su franja en la guía en
  //   la fila que le toca (n = 1: 07:15 2/6 + 18:00 3/6 · n = 2-4: 18:00 (n + 2)/6) o, si esa fila ya es F4 (plantilla por turno, sin 18:00),
  //   está listado en META.dayAfterSinFranja (DECISIÓN DE JOSEPH, avisado en el hito). Antes de este control, el 6/6 del NBME 27 (T33, F4) se
  //   perdía sin aviso.
  {
    const malDA = [], sinFranja = [], conFranja = [];
    const listados = new Set(M.dayAfterSinFranja || []);
    for (const h of DIAS_T2.filter((x) => x.tipo === 'hito' && x.fase === 'F3' && /NBME/.test(x.nombre || ''))) {
      const nom = h.nombre;
      DIAS_T2.slice(h.t, h.t + DAY_AFTER_FILAS).forEach((x, i) => {
        const n = i + 1, partes = n === 1 ? [['07:15–08:15', 2], ['18:00–18:45', 3]] : [['18:00–18:45', n + 2]];
        if (x.fase === 'F4') {
          const k = `${nom} ${n === 1 ? '2/6' : `${n + 2}/6`} → T${x.t} ${V6.f(x.fecha)} (F4)`;
          if (listados.has(k)) sinFranja.push(k); else malDA.push(`${nom}: el trozo de T${x.t} (F4) no tiene franja ni está en META.dayAfterSinFranja`);
          return;
        }
        const gs = G.guiaUsmleDe(x.fecha);
        for (const [fr, k] of partes) if (gs.some((g) => g.franja === fr && g.titulo.startsWith(`DAY-AFTER ${nom} · ${k}/6`))) conFranja.push(`${nom} ${k}/6`); else malDA.push(`${nom} ${k}/6 sin franja ${fr} en T${x.t} ${x.fecha}`);
      });
    }
    const sobran = [...listados].filter((k) => !sinFranja.includes(k));
    ok(malDA.length === 0 && sobran.length === 0, `guía USMLE · Day-After de los NBME del tramo 2 en F3: cada trozo 2/6-6/6 en su franja o, si su fila ya es F4, listado en META.dayAfterSinFranja (DECISIÓN DE JOSEPH)`,
      [...malDA, ...sobran.map((k) => `listado de más: ${k}`)].slice(0, 8).join(' · ') || `${conFranja.length} trozos con franja${sinFranja.length ? ` · ⚠ sin franja (F4): ${sinFranja.join(' · ')}` : ''}`);
    if (sinFranja.length) console.log(`⚠ guía USMLE · trozos de Day-After sin franja (fila ya en F4, plantilla por turno): ${sinFranja.join(' · ')} → DECISIÓN DE JOSEPH (avisado en el hito y en el último trozo con franja)`);
  }
}

// ── obsidianMap / diaInicio / textos ──
{
  const obs = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'obsidianMap.ts'), 'utf8');
  const map = JSON.parse(obs.match(/export const USMLE_OBS_DAY: Record<number, string> = (\{.*?\});/s)[1]);
  const ds = new Set(DIAS_TODOS.map((x) => x.d));
  const huerfanas = Object.keys(map).filter((k) => !ds.has(Number(k)));
  const old = JSON.parse(fs.readFileSync(path.join(__dirname, 'obs_day_v520.json'), 'utf8')).USMLE_OBS_DAY;
  const faltan = DIAS_T2.filter((x) => x.dOrig && old[x.dOrig] && map[x.d] !== old[x.dOrig]).map((x) => 'T' + x.t);
  // v6.01: cada fila de F1 hereda la nota de su origen (posición en el orden de F1); la bioestadística desplazada, por su dOrig 79
  // v6.02: el origen es el de la colocación (D52 = v5.20 D55, hito: sin nota); las desplazadas heredan por su dOrig (filas T)
  const origen = (x) => (typeof COLOC.enF1[x.d - 1] === 'number' ? COLOC.enF1[x.d - 1] : null);
  const f1 = DIAS.filter((x) => (origen(x) ? old[origen(x)] : undefined) !== map[x.d]).map((x) => 'D' + x.d);
  const t79 = DIAS_T2.find((x) => x.dOrig === 79), f79 = DIAS.find((x) => origen(x) === 79);
  const ok79 = (t79 ? map[t79.d] === old[79] : true) && (f79 ? map[f79.d] === old[79] : true) && (t79 || f79);
  ok(huerfanas.length === 0 && faltan.length === 0 && f1.length === 0 && ok79, `obsidianMap · USMLE_OBS_DAY: claves = d existentes · D1-D${DIAS.length} = nota de su origen v5.20 · bioestadística (v5.20 D79) = ${t79 ? 'T' + t79.t + ' d ' + t79.d : f79 ? 'D' + f79.d : '—'} · filas T con dOrig = nota de su D`, `${Object.keys(map).length} claves`);
  const plan = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'usmleStep1Plan.ts'), 'utf8');
  const di = [...plan.matchAll(/sistema: '([^']+)'[^\n]*?diaInicio: (\d+)/g)].map((m) => [m[1], Number(m[2])]);
  const diMal = di.filter(([, d]) => !ds.has(d));
  ok(di.length === 14 && diMal.length === 0, 'usmleStep1Plan · los 14 diaInicio apuntan a un d de DIAS_TODOS', di.map(([s, d]) => `${s.split(' ')[0]} ${d}`).join(' · '));
  const restos = [];
  for (const rel of ['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts']) {
    const t = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n').filter((l) => !/v5\.\d\d:/.test(l)).join('\n');
    for (const re of [/examen lun 22-feb/, /22-feb/, /D9[0-5][^\n]{0,60}\bfeb\b/]) if (re.test(t)) restos.push(`${rel} ${re}`);
  }
  ok(restos.length === 0, 'textos · 0 apariciones de «examen lun 22-feb», «22-feb» ni «D9x … feb» fuera de bitácora v5.xx:', restos.join(' · '));
  // v6.01: 0 restos de la F1 v6.00 (D1 mié 7-oct, 60 filas, D58-D60, C1/C2 vivos) en los ficheros de USMLE/Home fuera de las líneas de
  //   bitácora («v5.xx:», «v6.00 (…»/«v6.00:», «v6.01», «corrimiento») y de los datos LEGADOS sin uso (UNIDADES de usmleStep1Plan).
  const FICHEROS_TXT = ['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts', 'src/lib/obsidianMap.ts', 'src/lib/homeBriefing.ts', 'src/lib/usmleScores.ts', 'src/lib/usmleData.ts', 'src/lib/mirUsmleBridge.ts',
    'src/components/study/UsmleTodayPlan.tsx', 'src/components/study/UsmleHub.tsx', ...fs.readdirSync(path.join(ROOT, 'src', 'components', 'home')).filter((x) => /\.tsx?$/.test(x)).map((x) => 'src/components/home/' + x)];
  const RX_V600 = [/mié 7-oct/, /'2026-10-07'/, /D1-D60\b/, /D59-D60/, /\bD60\b/, /Día \d+\/60\b/, /1-60 ·/, /C1\/C2 COLCHÓN F1 \(D59/,
    // v6.02: «mar 20-oct» / «mar 10-nov» / «mar 1-dic» / «mar 22-dic» son hoy días normales de F1 (D2 = mar 20-oct): solo cuentan junto a un NBME
    /NBME 2[5-8][^\n]{0,20}(mar 20-oct|mar 10-nov|mar 1-dic|mar 22-dic)|(mar 20-oct|mar 10-nov|mar 1-dic|mar 22-dic)\)?[^\n]{0,6}NBME/];
  const restos6 = [];
  for (const rel of FICHEROS_TXT) {
    const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
    // bitácora = líneas de comentario con marcador de versión (v5.xx, v6.0x, «corrimiento», LEGADO) y sus líneas de continuación hasta
    // una línea de comentario vacía o el fin/inicio del bloque; en las líneas de código se mira el código y el comentario final aparte
    const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
    let enBitacora = false;
    lineas.forEach((l0, i) => {
      let l = l0.replace(/\r$/, ''); // v6.02: el worktree es CRLF (core.autocrlf): sin esto el comentario final con marca no se separaba
      const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
      if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
      else if (MARCA.test(l)) enBitacora = true;
      else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
      if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l)) return;
      for (const re of RX_V600) if (re.test(l)) { restos6.push(`${rel}:${i + 1} ${re}`); break; }
    });
  }
  ok(restos6.length === 0, 'textos v6.01 · 0 restos de la F1 v6.00 («mié 7-oct», D1-D60, D59-D60, D60, Día n/60, hitos en martes) fuera de bitácora', restos6.slice(0, 10).join(' · '));
  // v6.02: 0 restos de la F1 v6.01 (D1 lun 12-oct, D1-D57, Día n/57, hitos vie 23-oct / vie 13-nov / vie 4-dic, NBME 28 lun 28-dic, gates mié
  //   4-nov / mié 2-dic, deload lun 16-nov, «S n/40», 38 filas de colchón ≈100 h) con la MISMA regla de bitácora
  //   v6.08: «lun 16-nov» / '2026-11-16' (el deload de la v6.01) sale del patrón: desde la v6.08 es el D1 de todo
  const RX_V601 = [/lun 12-oct/, /'2026-10-12'/, /D1-D57\b/, /\bD57\b/, /Día \d+\/57\b/, /NBME 25[^\n]{0,20}vie 23-oct|NBME 26[^\n]{0,20}vie 13-nov|NBME 27[^\n]{0,20}vie 4-dic|vie (23-oct|13-nov|4-dic)\)?[^\n]{0,6}NBME/, /NBME 28[^\n]{0,20}lun 28-dic|lun 28-dic\)?[^\n]{0,6}NBME 28/, /mié 4-nov|mié 2-dic/, /\/40\b(?!%)/, /\b38 filas (COLCHÓN|de colchón)|colchón[^\n]{0,12}\b38 filas|≈ ?100 h\b/];
  const restos7 = [];
  for (const rel of FICHEROS_TXT) {
    const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
    const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
    let enBitacora = false;
    lineas.forEach((l0, i) => {
      let l = l0.replace(/\r$/, ''); // v6.02: el worktree es CRLF (core.autocrlf): sin esto el comentario final con marca no se separaba
      const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
      if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
      else if (MARCA.test(l)) enBitacora = true;
      else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
      if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l) || /^export const DIAS(_T2)?: /.test(l)) return;
      for (const re of RX_V601) if (re.test(l)) { restos7.push(`${rel}:${i + 1} ${re}`); break; }
    });
  }
  ok(restos7.length === 0, 'textos v6.02 · 0 restos de la F1 v6.01 («lun 12-oct», D1-D57, D57, Día n/57, hitos/gates/deload v6.01, «/40», colchón «38 filas ≈100 h») fuera de bitácora', restos7.slice(0, 10).join(' · '));
  // v6.03: 0 restos de la F1 v6.02 (D1 lun 19-oct, D1-D52, Día n/52, NBME 28 = D52, NBME 25-27 en viernes vie 30-oct / vie 20-nov /
  //   vie 11-dic, gates D18 mié 11-nov / D38 mié 9-dic, deload lun 23-nov, colchón «28 filas ≈ 73,5 h», D2 «mar 20-oct») con la MISMA
  //   regla de bitácora. FALLA en los ficheros USMLE de src/lib (ámbito de este verificador: los generados + los de texto USMLE) y solo
  //   AVISA (⚠, sin fallar) en homeBriefing y los componentes, que mantiene otro frente.
  if (F.version !== 'v6.02') {
    const RX_V602 = [/lun 19-oct/, /'2026-10-19'/, /D1-D52\b/, /Día \d+\/52\b/, /F1 1-52\b/, /NBME 28[^\n]{0,24}\bD52\b|\bD52\b[^\n]{0,12}NBME 28|D52 = NBME/,
      /NBME 25[^\n]{0,20}vie 30-oct|NBME 26[^\n]{0,20}vie 20-nov|NBME 27[^\n]{0,20}vie 11-dic|vie (30-oct|20-nov|11-dic)\)?[^\n]{0,6}NBME/,
      // deload v6.02 = lun 23-nov SOLO en contexto de deload (en la v6.03 el lun 23-nov es un día normal de F1: D24)
      /D18 mié 11-nov|D38 mié 9-dic|gates?[^\n]{0,40}(mié 11-nov|mié 9-dic)/i, /'2026-11-23'|deload[^\n]{0,40}lun 23-nov|lun 23-nov[^\n]{0,30}(post-NBME|deload)/i,
      /\b28 filas (COLCHÓN|de colchón)|colchón[^\n]{0,12}\b28 filas|≈ ?73,5 h\b/, /D2 mar 20-oct|mar 20-oct \(D2\)/];
    const PROPIOS = new Set(['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts', 'src/lib/obsidianMap.ts', 'src/lib/usmleScores.ts', 'src/lib/usmleData.ts', 'src/lib/mirUsmleBridge.ts', 'src/lib/usmleGuia.ts']);
    const restos8 = [], avisos8 = [];
    for (const rel of [...FICHEROS_TXT, 'src/lib/usmleGuia.ts']) {
      const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
      let enBitacora = false;
      lineas.forEach((l0, i) => {
        let l = l0.replace(/\r$/, '');
        const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
        if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
        else if (MARCA.test(l)) enBitacora = true;
        else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
        if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l) || /^export const DIAS(_T2)?: /.test(l)) return;
        for (const re of RX_V602) if (re.test(l)) { (PROPIOS.has(rel) ? restos8 : avisos8).push(`${rel}:${i + 1} ${re}`); break; }
      });
    }
    ok(restos8.length === 0, 'textos v6.03 · 0 restos de la F1 v6.02 («lun 19-oct», D1-D52, Día n/52, NBME 28 = D52, NBME en viernes, gates mié 11-nov / mié 9-dic, deload lun 23-nov, colchón «28 filas ≈ 73,5 h») fuera de bitácora en los ficheros USMLE de src/lib', restos8.slice(0, 10).join(' · '));
    if (avisos8.length) console.log(`⚠ textos v6.03 · restos de la F1 v6.02 en ficheros de OTRO frente (no falla; avisar al orquestador): ${avisos8.join(' · ')}`);
  }
  // v6.04: 0 restos del EXAMEN v6.03 (lun 27-sep como examen, GO/NO-GO lun 9-ago, ritual sáb 25-sep, viaje dom 26-sep, T158/«/158», d 101-258,
  //   colchón «24 filas ≈ 63 h», ventana «31-ago → 27-sep», «S n/39») fuera de bitácora; el lun 27-sep sigue siendo un día de plan (NBME 33) →
  //   solo cuenta junto a «examen». Misma regla: FALLA en los ficheros USMLE de src/lib y AVISA (⚠) en homeBriefing y los componentes.
  if (F.step1.examen !== '2027-09-27') {
    // «examen» pegado a la fecha (el permiso de examen «lun 27-sep a más tardar» = E-28 de la v6.04 es legítimo) + textos del NBME 28 / GO/NO-GO
    const RX_V603 = [/\bexamen( Step 1| USMLE)?( target| objetivo)?:? (el )?(lun )?27-sep|\b27-sep(-2027)?\)?[^\n]{0,4}\bexamen\b|EN RUTA 27-sep|27-sep con GATE|h al 27-sep/i,/GO\/NO-GO[^\n]{0,30}\b9-ago|\b9-ago[^\n]{0,15}GO\/NO-GO/, /ritual[^\n]{0,25}sáb 25-sep|sáb 25-sep[^\n]{0,25}ritual/,
      /viaje[^\n]{0,25}dom 26-sep|dom 26-sep[^\n]{0,25}viaje/, /\bT1-T158\b|\bT158\b|\/158\b|d 101-258|101-258\b/, /\b24 filas (COLCHÓN|de colchón)|colchón[^\n]{0,12}\b24 filas|≈ ?63 h\b/,
      /31-ago → 27-sep|adelanto 2027-08-31|base 2027-09-27/, /\bS\d+\/39\b|n\/39\b/];
    const PROPIOS9 = new Set(['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts', 'src/lib/obsidianMap.ts', 'src/lib/usmleScores.ts', 'src/lib/usmleData.ts', 'src/lib/mirUsmleBridge.ts', 'src/lib/usmleGuia.ts']);
    const restos9 = [], avisos9 = [];
    for (const rel of [...FICHEROS_TXT, 'src/lib/usmleGuia.ts']) {
      const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
      let enBitacora = false;
      lineas.forEach((l0, i) => {
        let l = l0.replace(/\r$/, '');
        const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
        if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
        else if (MARCA.test(l)) enBitacora = true;
        else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
        if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l) || /^export const DIAS(_T2)?: /.test(l)) return;
        for (const re of RX_V603) if (re.test(l)) { (PROPIOS9.has(rel) ? restos9 : avisos9).push(`${rel}:${i + 1} ${re}`); break; }
      });
    }
    ok(restos9.length === 0, 'textos v6.04 · 0 restos del examen v6.03 (examen lun 27-sep, GO/NO-GO lun 9-ago, ritual sáb 25-sep, viaje dom 26-sep, T158, colchón «24 filas ≈ 63 h», ventana 31-ago → 27-sep, «/39») fuera de bitácora en los ficheros USMLE de src/lib', restos9.slice(0, 12).join(' · '));
    if (avisos9.length) console.log(`⚠ textos v6.04 · restos del examen v6.03 en ficheros de OTRO frente (no falla; avisar al orquestador): ${avisos9.join(' · ')}`);
  }
  // v6.05: 0 restos de la F1 v6.03/v6.04 (D1 mié 21-oct, UWSA1 alias / D2 jue 22-oct, D1-D50, Día n/50, F1 1-50, NBME 28 = D50, NBME 25-27 en
  //   martes mar 3-nov / mar 24-nov / mar 15-dic, gates D18 vie 13-nov / D38 vie 11-dic, colchón «48 filas ≈ 126 h», desplazadas T3-T10 /
  //   d 103-110, «S n/43») fuera de bitácora. Misma regla: FALLA en los ficheros USMLE de src/lib y AVISA (⚠) en homeBriefing y los componentes.
  if (F.f1.inicio !== '2026-10-21') {
    const RX_V604 = [/mié 21-oct/, /'2026-10-21'/, /D2 jue 22-oct|jue 22-oct \(D2\)|UWSA1[^\n]{0,30}jue 22-oct|jue 22-oct[^\n]{0,30}UWSA1/, /D1-D50\b/, /Día \d+\/50\b/, /F1 1-50\b/,
      /NBME 28[^\n]{0,24}\bD50\b|\bD50\b[^\n]{0,12}NBME 28|D50 = NBME/, /NBME 25[^\n]{0,20}mar 3-nov|NBME 26[^\n]{0,20}mar 24-nov|NBME 27[^\n]{0,20}mar 15-dic|mar (3-nov|24-nov|15-dic)\)?[^\n]{0,6}NBME/,
      /D18 vie 13-nov|D38 vie 11-dic|gates?[^\n]{0,40}(vie 13-nov|vie 11-dic)/i, /\b48 filas (COLCHÓN|de colchón)|colchón[^\n]{0,12}\b48 filas|≈ ?126 h\b/, /\bT3-T10\b|\bd 103-110\b/, /\bS\d+\/43\b|n\/43\b/];
    const PROPIOS10 = new Set(['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts', 'src/lib/obsidianMap.ts', 'src/lib/usmleScores.ts', 'src/lib/usmleData.ts', 'src/lib/mirUsmleBridge.ts', 'src/lib/usmleGuia.ts']);
    const restos10 = [], avisos10 = [];
    for (const rel of [...FICHEROS_TXT, 'src/lib/usmleGuia.ts']) {
      const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
      let enBitacora = false;
      lineas.forEach((l0, i) => {
        let l = l0.replace(/\r$/, '');
        const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
        if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
        else if (MARCA.test(l)) enBitacora = true;
        else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
        if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l) || /^export const DIAS(_T2)?: /.test(l)) return;
        for (const re of RX_V604) if (re.test(l)) { (PROPIOS10.has(rel) ? restos10 : avisos10).push(`${rel}:${i + 1} ${re}`); break; }
      });
    }
    ok(restos10.length === 0, 'textos v6.05 · 0 restos de la F1 v6.03/v6.04 (D1 mié 21-oct, jue 22-oct = D2/UWSA1, D1-D50, Día n/50, NBME 28 = D50, NBME en martes, gates vie 13-nov / vie 11-dic, colchón «48 filas ≈ 126 h», T3-T10, «/43») fuera de bitácora en los ficheros USMLE de src/lib', restos10.slice(0, 12).join(' · '));
    if (avisos10.length) console.log(`⚠ textos v6.05 · restos de la F1 v6.03/v6.04 en ficheros de OTRO frente (no falla; avisar al orquestador): ${avisos10.join(' · ')}`);
  }
  // v6.06: 0 restos de la F1 v6.05 (D1 lun 26-oct, D1-D47, Día n/47, F1 1-47, NBME 28 = D47, NBME 25 vie 6-nov, NBME 26 vie 27-nov, NBME 27 =
  //   D40 (hoy D35), gates D18 mié 18-nov / D38 mié 16-dic, colchón «42 filas ≈ 110 h», desplazadas T3-T13 / d 103-113, «S n/42») fuera de
  //   bitácora. El vie 18-dic sigue siendo el NBME 27 (misma fecha) y no cuenta. Misma regla: FALLA en los ficheros USMLE de src/lib y AVISA
  //   (⚠) en homeBriefing y los componentes, que mantiene otro frente.
  if (F.f1.inicio !== '2026-10-26') {
    const RX_V605 = [/lun 26-oct(?!-2027)/, /'2026-10-26'/, /D1-D47\b/, /Día \d+\/47\b/, /F1 1-47\b/, /NBME 28[^\n]{0,24}\bD47\b|\bD47\b[^\n]{0,12}NBME 28|D47 = NBME/,
      /NBME 25[^\n]{0,20}vie 6-nov|NBME 26[^\n]{0,20}vie 27-nov|vie (6-nov|27-nov)\)?[^\n]{0,6}NBME/, /NBME 27[^\n]{0,12}\bD40\b|\bD40\b[^\n]{0,12}NBME 27/,
      /D18 mié 18-nov|D38 mié 16-dic|gates?[^\n]{0,40}(mié 18-nov|mié 16-dic)/i, /\b42 filas (COLCHÓN|de colchón)|colchón[^\n]{0,12}\b42 filas|≈ ?110 h\b/, /\bT3-T13\b|\bd 103-113\b/, /\bS\d+\/42\b/];
    const PROPIOS11 = new Set(['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts', 'src/lib/obsidianMap.ts', 'src/lib/usmleScores.ts', 'src/lib/usmleData.ts', 'src/lib/mirUsmleBridge.ts', 'src/lib/usmleGuia.ts']);
    const restos11 = [], avisos11 = [];
    for (const rel of [...FICHEROS_TXT, 'src/lib/usmleGuia.ts']) {
      const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
      let enBitacora = false;
      lineas.forEach((l0, i) => {
        let l = l0.replace(/\r$/, '');
        const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
        if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
        else if (MARCA.test(l)) enBitacora = true;
        else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
        if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l) || /^export const DIAS(_T2)?: /.test(l)) return;
        for (const re of RX_V605) if (re.test(l)) { (PROPIOS11.has(rel) ? restos11 : avisos11).push(`${rel}:${i + 1} ${re}`); break; }
      });
    }
    ok(restos11.length === 0, 'textos v6.06 · 0 restos de la F1 v6.05 (D1 lun 26-oct, D1-D47, Día n/47, NBME 28 = D47, NBME 25 vie 6-nov / 26 vie 27-nov, NBME 27 = D40, gates mié 18-nov / mié 16-dic, colchón «42 filas ≈ 110 h», T3-T13, «S n/42») fuera de bitácora en los ficheros USMLE de src/lib', restos11.slice(0, 12).join(' · '));
    if (avisos11.length) console.log(`⚠ textos v6.06 · restos de la F1 v6.05 en ficheros de OTRO frente (no falla; avisar al orquestador): ${avisos11.join(' · ')}`);
  }
  // v6.07: 0 restos de la F1 v6.06 (D1 lun 2-nov, D1-D42, Día n/42, F1 1-42, NBME 28 = D42, NBME 25 vie 13-nov, NBME 26 vie 4-dic, NBME 27 = D35 /
  //   vie 18-dic, gates D18 mié 25-nov / D38 mié 23-dic, colchón «32 filas ≈ 84 h», desplazadas T3-T18 / d 103-118, «S n/41») fuera de bitácora.
  //   Misma regla: FALLA en los ficheros USMLE de src/lib (+ homeBriefing, que este lote corrige) y AVISA (⚠) en los de otro frente.
  if (F.f1.inicio !== '2026-11-02') {
    const RX_V606 = [/lun 2-nov(?!-2027)/, /'2026-11-02'/, /D1-D42\b/, /Día \d+\/42\b/, /F1 1-42\b/, /NBME 28[^\n]{0,24}\bD42\b|\bD42\b[^\n]{0,12}NBME 28|D42 = NBME/,
      /NBME 25[^\n]{0,20}vie 13-nov|NBME 26[^\n]{0,20}vie 4-dic|vie (13-nov|4-dic)\)?[^\n]{0,6}NBME/, /NBME 27[^\n]{0,12}\bD35\b|\bD35\b[^\n]{0,12}NBME 27|NBME 27[^\n]{0,20}vie 18-dic/,
      /D18 mié 25-nov|D38 mié 23-dic|gates?[^\n]{0,40}(mié 25-nov|mié 23-dic)/i, /\b32 filas (COLCHÓN|de colchón)|colchón[^\n]{0,12}\b32 filas|≈ ?84 h\b/, /\bT3-T18\b|\bd 103-118\b/, /\bS\d+\/41\b/];
    const PROPIOS12 = new Set(['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts', 'src/lib/obsidianMap.ts', 'src/lib/usmleScores.ts', 'src/lib/usmleData.ts', 'src/lib/mirUsmleBridge.ts', 'src/lib/usmleGuia.ts', 'src/lib/homeBriefing.ts']);
    const restos12 = [], avisos12 = [];
    for (const rel of [...FICHEROS_TXT, 'src/lib/usmleGuia.ts']) {
      const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
      let enBitacora = false;
      lineas.forEach((l0, i) => {
        let l = l0.replace(/\r$/, '');
        const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
        if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
        else if (MARCA.test(l)) enBitacora = true;
        else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
        if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l) || /^export const DIAS(_T2)?: /.test(l)) return;
        for (const re of RX_V606) if (re.test(l)) { (PROPIOS12.has(rel) ? restos12 : avisos12).push(`${rel}:${i + 1} ${re}`); break; }
      });
    }
    ok(restos12.length === 0, 'textos v6.07 · 0 restos de la F1 v6.06 (D1 lun 2-nov, D1-D42, Día n/42, NBME 28 = D42, NBME 25 vie 13-nov / 26 vie 4-dic / 27 = D35, gates mié 25-nov / mié 23-dic, colchón «32 filas ≈ 84 h», T3-T18, «S n/41») fuera de bitácora en los ficheros USMLE de src/lib (+ homeBriefing)', restos12.slice(0, 12).join(' · '));
    if (avisos12.length) console.log(`⚠ textos v6.07 · restos de la F1 v6.06 en ficheros de OTRO frente (no falla; avisar al orquestador): ${avisos12.join(' · ')}`);
  }
  // v6.08: 0 restos de la F1 v6.07 (UWSA1 mar 10-nov, D2 jue 12-nov, D1-D15, Día n/15, F1 1-15, NBME 25 = D10, Day-After D11-D14, colchón «14 filas
  //   ≈ 37 h», 43 desplazadas, NBME 26 vie 2-abr / 27 vie 23-abr / 28 jue 3-jun, gates D18 → T5 lun 22-mar / D38 → T25 mié 21-abr, «S n/46») ni de
  //   la corrida v6.07e (UWSA1 dom 15 / vie 13 / jue 12 / mié 11-nov) fuera de bitácora. vie 2-abr, vie 23-abr, lun 22-mar y mié 21-abr son hoy
  //   días normales del tramo 2 (T12, T27, T5, T25): solo cuentan junto al hito o al gate. Misma regla: FALLA en los ficheros USMLE de src/lib
  //   (+ homeBriefing) y AVISA (⚠) en los de otro frente.
  if (F.f1.inicio !== '2026-11-09') {
    const DV7 = '(mar 10-nov|dom 15-nov|vie 13-nov|jue 12-nov|mié 11-nov)';
    const RX_V607 = [new RegExp(`UWSA1[^\\n]{0,40}${DV7}|${DV7}[^\\n]{0,40}UWSA1`), /'2026-11-10'/, /\bmar 10-nov(?!-2027)|\bjue 12-nov(?!-2027)/, /\bD1-D15\b/, /Día \d+\/15\b/, /F1 1-15\b/,
      /NBME 25[^\n]{0,20}\bD10\b|\bD10\b[^\n]{0,12}NBME 25|D10 = NBME/, /\bD11-D14\b/, /\b14 filas (COLCHÓN|de colchón)|colchón[^\n]{0,12}\b14 filas|≈ ?3[67](,\d+)? h\b/,
      /\b43 (filas |unidades )?desplazadas|desplazadas[^\n]{0,8}\(43\)/, /NBME 26[^\n]{0,20}vie 2-abr|NBME 27[^\n]{0,20}vie 23-abr|NBME 28[^\n]{0,20}jue 3-jun|(vie 2-abr|vie 23-abr|jue 3-jun)\)?[^\n]{0,6}NBME/,
      /D18 → T5\b|D38 → T25\b|gates?[^\n]{0,40}(lun 22-mar|mié 21-abr)/i, /\bS\d+\/46\b/];
    const PROPIOS13 = new Set(['src/lib/usmleStep1Daily.ts', 'src/lib/usmleStep1Plan.ts', 'src/lib/obsidianMap.ts', 'src/lib/usmleScores.ts', 'src/lib/usmleData.ts', 'src/lib/mirUsmleBridge.ts', 'src/lib/usmleGuia.ts', 'src/lib/homeBriefing.ts']);
    const restos13 = [], avisos13 = [];
    for (const rel of [...FICHEROS_TXT, 'src/lib/usmleGuia.ts']) {
      const lineas = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      const MARCA = /v5\.\d\d|v6\.0\d|corrimiento|bitácora|LEGADO/;
      let enBitacora = false;
      lineas.forEach((l0, i) => {
        let l = l0.replace(/\r$/, '');
        const comentario = /^\s*(\/\/|\*|\/\*\*|\{\/\*)/.test(l);
        if (!comentario) { enBitacora = false; const m = l.match(/^(.*?)(\s\/\/\s.*)$/); if (m && MARCA.test(m[2])) l = m[1]; }
        else if (MARCA.test(l)) enBitacora = true;
        else if (/^\s*(\*|\/\/)\s*$/.test(l) || /^\s*\*\/|^\s*\/\*\*/.test(l)) enBitacora = false;
        if ((comentario && enBitacora) || /^\s*\{ dia: \d/.test(l) || /^export const DIAS(_T2)?: /.test(l)) return;
        for (const re of RX_V607) if (re.test(l)) { (PROPIOS13.has(rel) ? restos13 : avisos13).push(`${rel}:${i + 1} ${re}`); break; }
      });
    }
    ok(restos13.length === 0, 'textos v6.08 · 0 restos de la F1 v6.07 (UWSA1 mar 10-nov, D2 jue 12-nov, D1-D15, Día n/15, NBME 25 = D10, Day-After D11-D14, colchón «14 filas ≈ 37 h», 43 desplazadas, NBME 26/27/28 vie 2-abr / vie 23-abr / jue 3-jun, gates lun 22-mar / mié 21-abr, «S n/46») ni de la corrida v6.07e (UWSA1 dom 15 · vie 13 · jue 12 · mié 11-nov) fuera de bitácora en los ficheros USMLE de src/lib (+ homeBriefing)', restos13.slice(0, 12).join(' · '));
    if (avisos13.length) console.log(`⚠ textos v6.08 · restos de la F1 v6.07 en ficheros de OTRO frente (no falla; avisar al orquestador): ${avisos13.join(' · ')}`);
  }
}

// ── v6.10 · ESTRUCTURA BASE CERO (18-nov-2026): fase Palmerton + método por sistema (DATA/USMLE/PALMERTON_ESTRUCTURA_BASE_CERO.md) ──
//   (1) src/lib/usmlePalmertonFases.ts = gen_palmerton_fases.js (una fase y, si la fila tiene sistema, un método por cada una de las filas; ajustes solo de modo)
//   (2) F1 (nivel 0-1 hasta el gate del 80 %): ningún paso cronometrado fuera del día del NBME 25 · (3) cada mañana de contenido de F1 lleva su MÉTODO DEL DÍA
{
  const rp = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'gen_palmerton_fases.js'), '--check'], { encoding: 'utf8' });
  ok(rp.status === 0, 'v6.10 · usmlePalmertonFases.ts = gen_palmerton_fases.js --check (fase Palmerton + método por fila; ajustes de modo sin tocar fechas, qDia ni nivelUW)', `${(rp.stdout || '').trim()}${(rp.stderr || '').trim()}`.split('\n').pop());
  const G10 = cargarModuloTS(path.join('src', 'lib', 'usmleGuia.ts'));
  const timed = [], sinMetodo = [];
  for (const r of DIAS) {
    if (/🎯/.test(r.sub)) continue;
    const gs = G10.guiaUsmleDe(r.fecha);
    for (const g of gs) for (const p of g.pasos) if (/\btimed\b/i.test(p.que)) timed.push(`${r.fecha} ${g.franja.slice(0, 5)} «${p.que.slice(0, 40)}»`);
    if (!gs.some((g) => g.pasos.some((p) => /MÉTODO DEL DÍA (?:\(|— )Palmerton/.test(p.como || '')))) sinMetodo.push(`D${r.d} ${r.fecha}`);
  }
  ok(timed.length === 0 && sinMetodo.length === 0, 'v6.10 · F1 en nivel 0-1: 0 pasos cronometrados fuera del NBME 25 y el MÉTODO DEL DÍA (Palmerton) en cada mañana de contenido',
    [...timed, ...sinMetodo.map((x) => `sin método: ${x}`)].slice(0, 8).join(' · ') || `${DIAS.filter((r) => !/🎯/.test(r.sub)).length} mañanas`);
}
// v6.10 (fix revisión 18-nov): (4) «preguntas primero»: el MÉTODO AL RESPONDER del día (sus trampas) no va en el paso de responder ni antes, en las preguntas a
//   fondo del nivel 0 ni en el pre-test ciego (va en el Educational Objective / la bitácora), y sin la etiqueta doble «Trampa del día: trampas:» · (5) la capa
//   pone eval18F3 SOLO en las filas de F3 cuyas 18:00 son una evaluación (EVALUACIÓN ACUMULATIVA o el 6/6 comprimido; la T1, sin guía, por la plantilla) y esas
//   18:00 llevan el texto del ajuste · (6) la rama Tutor existe en el paso de ARMAR de la 16:15 REENTRADA y de la eval de F3, y el título de la 16:15 lo dice
{
  const G11 = cargarModuloTS(path.join('src', 'lib', 'usmleGuia.ts'));
  const FP = cargarModuloTS(path.join('src', 'lib', 'usmlePalmertonFases.ts'));
  const malT = [], malE = [], malR = []; let nT = 0, nE = 0, nR = 0;
  for (const r of DIAS) {
    if (/🎯/.test(r.sub)) continue;
    for (const g of G11.guiaUsmleDe(r.fecha)) {
      if (/Trampa del día: trampas?:/.test(g.pasos.map((p) => p.como || '').join(' '))) malT.push(`${r.fecha} ${g.franja.slice(0, 5)}: etiqueta doble «Trampa del día: trampas:»`);
      if (!/PREGUNTA \d+\/\d+ a fondo|PRE-TEST/.test(g.titulo)) continue;
      const iResp = g.pasos.findIndex((p) => /^Leer con las opciones tapadas|\d+Q ciegas/.test(p.que));
      const iMet = g.pasos.findIndex((p) => /MÉTODO AL RESPONDER|Trampa del día/.test(p.como || ''));
      if (iResp < 0) { malT.push(`${r.fecha} ${g.franja.slice(0, 5)}: no encuentro el paso de responder`); continue; }
      nT++;
      if (iMet < 0) malT.push(`${r.fecha} ${g.franja.slice(0, 5)}: sin el método al responder del día (después de responder)`);
      else if (iMet <= iResp) malT.push(`${r.fecha} ${g.franja.slice(0, 5)}: el método al responder va ANTES de responder (paso ${iMet + 1} ≤ ${iResp + 1})`);
    }
  }
  let nC = 0; // v7.02b: REENTRADAS ciegas comprobadas
  const AJ_EVAL = FP.AJUSTES_PALMERTON.eval18F3;
  for (const r of DIAS_T2.filter((x) => x.fase === 'F3')) {
    const fp = FP.fasePalmertonDe(r.d); const tiene = !!(fp && fp.ajustes.includes('eval18F3'));
    const gs = G11.guiaUsmleDe(r.fecha); const g18 = gs.find((g) => g.franja === '18:00–18:45');
    const esEval = !!(g18 && (/^EVALUACIÓN ACUMULATIVA/.test(g18.titulo) || / \+ eval 10Q/.test(g18.titulo)));
    const conTxt = !!(g18 && g18.pasos.some((p) => (p.como || '').includes(AJ_EVAL)));
    if (gs.length) { nE++; if (tiene !== esEval || esEval !== conTxt) malE.push(`T${r.t} ${r.fecha}: capa ${tiene ? 'con' : 'sin'} eval18F3 · 18:00 «${g18 ? g18.titulo.slice(0, 45) : '—'}» ${conTxt ? 'con' : 'sin'} el texto del ajuste`); }
    else if (tiene && r.tipo !== 'reentrada') malE.push(`T${r.t} ${r.fecha}: eval18F3 en una fila sin guía que no es la REENTRADA (T1)`);
    const g16 = gs.find((g) => g.franja === U.FRANJA_F3_REENTRADA.hora);
    const armaTutor = (g) => g.pasos.some((p) => /^Armar/.test(p.que) && /si no, Tutor/.test(p.como || ''));
    if (g16) { nR++; if (!/timed solo con gate/.test(g16.titulo) || !armaTutor(g16)) malR.push(`T${r.t} ${r.fecha} 16:15: sin la rama Tutor en el título o en el paso de armar`); }
    // v7.02b (12-dic): REENTRADA CIEGA ⇔ META.reentradasCiegas: título «CIEGA», paso «Registro CIEGO» y sin gate; su validaEl es una REENTRADA NO ciega del mismo sistema
    if (g16) { const rc = (G11.GUIA_USMLE_META.reentradasCiegas || []).find((x) => x.fecha === r.fecha); const tieneGate = g16.pasos.some((p) => /^Gate de la reentrada/.test(p.que)); const tieneReg = g16.pasos.some((p) => /^Registro CIEGO/.test(p.que));
      if (!!rc !== /REENTRADA CIEGA/.test(g16.titulo) || (rc ? (tieneGate || !tieneReg) : (!tieneGate || tieneReg))) malR.push(`T${r.t} ${r.fecha} 16:15: ciega ${rc ? 'sí' : 'no'} en META pero título/paso no cuadran`);
      if (rc) { nC++; const gv = rc.validaEl && G11.guiaUsmleDe(rc.validaEl).find((g) => g.franja === U.FRANJA_F3_REENTRADA.hora); if (!gv || /CIEGA/.test(gv.titulo) || !gv.titulo.includes(`20Q de ${rc.sis} `)) malR.push(`T${r.t} ${r.fecha} 16:15: su validación (${rc.validaEl || '—'}) no es una REENTRADA no ciega de ${rc.sis}`); } }
    if (esEval) { nR++; if (!armaTutor(g18)) malR.push(`T${r.t} ${r.fecha} 18:00: sin la rama Tutor en el paso de armar`); }
  }
  // v7.02b (12-dic, revisión adversarial): el conjunto de REENTRADAS CIEGAS se deriva de los DATOS, no del META (que sale del mismo código del generador):
  //   último vídeo del mantenimiento en la cola del reinicio por sistema (pasos «(vídeo de FUNDAMENTOS D2-D3» / «(vídeo del MANTENIMIENTO S#:»; B&B › Pathology →
  //   Fundamentos · › Immunology → Immunology) + días de contenido del tramo 2 (un sistema ya enseñado no tiene REENTRADA ciega) → ciegas, su validación y las fechas que citan los textos
  const malQ = [], ultQ = {};
  for (const r of DIAS_T2) for (const g of G11.guiaUsmleDe(r.fecha)) for (const p of g.pasos) {
    if (!/\(vídeo de FUNDAMENTOS D2-D3|\(vídeo del MANTENIMIENTO S\d+:/.test(`${p.que} ${p.como || ''}`)) continue;
    const sp = /› Pathology ›/.test(p.que) ? 'Fundamentos' : /› Immunology ›/.test(p.que) ? 'Immunology' : null;
    if (!sp) { malQ.push(`${r.fecha}: vídeo del mantenimiento en cola sin sistema reconocible («${p.que.slice(0, 50)}»)`); continue; }
    if (!ultQ[sp] || r.fecha > ultQ[sp]) ultQ[sp] = r.fecha;
  }
  const reentDe = (r) => (/16:15 REENTRADA: 20Q timed de (.+?) \+ revisión/.exec(r.franjaNota || '') || [])[1];
  const reents = DIAS_T2.filter((r) => r.fase === 'F3' && reentDe(r) && G11.guiaUsmleDe(r.fecha).some((g) => g.franja === U.FRANJA_F3_REENTRADA.hora));
  const contAntes = (sp, f) => DIAS_T2.some((x) => x.tipo === 'contenido' && x.system === sp && x.fecha <= f);
  const esperadas = reents.filter((r) => ultQ[reentDe(r)] && r.fecha <= ultQ[reentDe(r)] && !contAntes(reentDe(r), r.fecha));
  const META_C = G11.GUIA_USMLE_META.reentradasCiegas || [];
  const fechasDe = (xs) => xs.map((x) => x.fecha).join(',');
  if (fechasDe(esperadas) !== fechasDe(META_C)) malQ.push(`ciegas por los datos ${fechasDe(esperadas) || '—'} ≠ META ${fechasDe(META_C) || '—'}`);
  if (nC !== esperadas.length) malQ.push(`${nC} bloques 16:15 ciegos ≠ ${esperadas.length} esperados`);
  if (ultQ.Fundamentos && !esperadas.length) malQ.push('hay vídeos de Fundamentos en la cola del reinicio y ninguna REENTRADA ciega');
  for (const x of META_C) {
    const r = reents.find((y) => y.fecha === x.fecha), sp = r && reentDe(r);
    if (!r || sp !== x.sis) { malQ.push(`${x.fecha}: META dice ${x.sis}, la fila dice ${sp || 'sin REENTRADA'}`); continue; }
    const g16 = G11.guiaUsmleDe(x.fecha).find((g) => g.franja === U.FRANJA_F3_REENTRADA.hora);
    if (!g16.titulo.includes(`20Q de ${sp} `)) malQ.push(`${x.fecha}: el título no es de ${sp}`);
    const val = reents.find((y) => reentDe(y) === sp && y.fecha > ultQ[sp]);
    if ((val ? val.fecha : '') !== x.validaEl) malQ.push(`${x.fecha}: validaEl ${x.validaEl || '—'} ≠ 1.ª REENTRADA de ${sp} tras su último vídeo (${ultQ[sp]}) = ${val ? val.fecha : '—'}`);
    if (x.fin !== ultQ[sp]) malQ.push(`${x.fecha}: fin ${x.fin} ≠ último vídeo en cola ${ultQ[sp]}`);
  }
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const dm = (iso) => `${Number(iso.slice(8, 10))}-${MES[Number(iso.slice(5, 7)) - 1]}`;
  const valF = META_C.find((x) => x.sis === 'Fundamentos');
  if (valF && valF.validaEl) {
    const citas = new Map();
    for (const f of G11.GUIA_USMLE_FECHAS) for (const g of G11.guiaUsmleDe(f)) for (const t of [g.aviso || '', ...g.pasos.map((p) => `${p.que} ${p.como || ''}`)])
      for (const m of t.matchAll(/(?:lo valida la (?:REENTRADA de Fundamentos )?del|La validación real de Fundamentos es la REENTRADA del) \S+ (\d{1,2}-[a-z]{3})/g)) citas.set(m[1], f);
    const malas = [...citas].filter(([dmx]) => dmx !== dm(valF.validaEl));
    if (!citas.size) malQ.push('ningún texto cita la validación de Fundamentos');
    if (malas.length) malQ.push(`textos que citan otra validación de Fundamentos: ${malas.map(([dmx, f]) => `${dmx} (${f})`).join(' · ')} ≠ ${dm(valF.validaEl)}`);
  }
  ok(malQ.length === 0, 'v7.02b (12-dic) · REENTRADAS CIEGAS derivadas de los datos (último vídeo del mantenimiento en cola por sistema, sin día de contenido) = META · su validación = la 1.ª REENTRADA tras ese vídeo · los textos citan esa fecha',
    malQ.slice(0, 6).join(' · ') || `${esperadas.length} ciegas (${Object.entries(ultQ).map(([k, v]) => `${k} hasta ${v}`).join(' · ')}) · validación ${META_C.map((x) => `${x.sis} ${x.validaEl}`).filter((v, i, a) => a.indexOf(v) === i).join(' · ')}`);
  ok(malT.length === 0 && malE.length === 0 && malR.length === 0, 'v6.10 (fix revisión 18-nov) · el método al responder del día DESPUÉS de responder (nivel 0 y pre-test) · eval18F3 de la capa = las 18:00 de F3 que son evaluación, con su texto · rama Tutor en el paso de armar de la 16:15 y de la eval de F3 · v7.02b: REENTRADA CIEGA ⇔ META (sin gate, con su validación)',
    [...malT, ...malE, ...malR].slice(0, 8).join(' · ') || `${nT} bloques de responder · ${nE} filas de F3 con guía (eval18F3 en ${Object.values(FP.FASE_FILA).filter((x) => x.ajustes.includes('eval18F3')).length}) · ${nR} pasos de armar · ${nC} REENTRADAS ciegas`);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log(fallos.length ? `\n✗ ${fallos.length} verificación(es) FALLAN: ${fallos.join(' | ')}` : '\n✓ todas las verificaciones del Lote 1A pasan');
process.exit(fallos.length ? 1 : 0);
