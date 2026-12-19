/**
 * gen_encaps_intensivo_2027.js — FASE INTENSIVA ENCAPS 2027-I (F2: lun 4-ene → D-1 del examen) → SQL para Supabase (study_schedule).
 *
 * v6.00 (6-oct-2026, V6_ESPEC §C2-§C3 + Anexo B): REESTRUCTURACIÓN ANUAL. La intensiva ya no espera al Step 1 (que se pausa del 31-dic
 *   al lunes libre post-ENCAPS): arranca el LUN 4-ENE-2027 (dia 61, la numeración L-V sigue sin huecos desde el D1 del mantenimiento
 *   2026-10-07 saltando SKIP_V6) y llega al D-1 hábil del examen ENCAPS = DOM 14-MAR-2027 PROVISIONAL (50 hábiles, dia 61-110).
 *   Fechas: _fechas_v6.json vía gen_fechas_v6.js (nunca constantes locales). Esqueleto (escenario base, Anexo B):
 *   · S1 (lun 4 → vie 8-ene): lun `senales` (re-scan + convocatoria) · mar/mié/jue `loop` calentamiento I-3 / V-2 / II-3 ·
 *     vie 8-ene `pretest` = PRE-TEST 2026-II 100Q (clave oficial) — default alineado con gen_encaps_minisim.js --pretest.
 *   · NÚCLEO S2-S9 (lun 11-ene → vie 5-mar = encaps.nucleo_hasta): 32 slots `loop` de barrido lun-jue (--slots-barrido) con el reparto
 *     I-3 7 · V-2 5 · IV-1+IV-2 4 · I-4 4 · II-3 4 · III-5 3 · II-4 3 · II-5 2 en el ORDEN BASE r2 (S3/S5/S6/S7 permutados: ningún día
 *     repite el código del carril B) · último hábil de cada semana = `sim100` (8): #1 2025-II oficial · #4 2024-II oficial ·
 *     #7 2025-I oficial (ancla tardía) · #2/#3/#5/#6/#8 simulacros reales de Theomed (cursos 37/105) y QX (v6.10h: ya no «propios») · 2026-I reservado al dress.
 *   · MÓDULOS DE EXTENSIÓN (solo si el examen es posterior al 14-mar), semana a semana entre el núcleo y la cola: lun + mar pasada
 *     profunda #1/#2 · mié rebote cola larga (II-1 / II-11 / II-8 rotando) · jue lista de vigilancia · el ÚLTIMO hábil de la semana es
 *     SIEMPRE el `sim100` (regla del módulo parcial: Semana Santa 25-26-mar → SIM el mié 24-mar).
 *   · COLA ANCLADA = los 5 hábiles antes del examen: D-5 `loop` pasada profunda (extra.cola='profunda') · D-4/D-3 `repaso_final` ·
 *     D-2 `dress_rehearsal` 11:00-13:00 · D-1 `medio_dia` (día protegido con fila legítima, V3).
 *   · LOOP v6 (extra.loop, horas DEFINITIVAS F2; extra.nota_horas): 05:00 Anki cifras 15' · 07:15 repaso D-1/D-7/D-21 60' · 08:15
 *     PRE-TEST 10Q 45' · 09:00 DEEP PRIME 120' · 11:00 CONSOLIDACIÓN 30Q + cierre 60' · 12:00 registro 15' · 18:00 EVAL 20Q (10 + 10) 45'.
 *     El 16:15 CARRIL B NO va en extra.loop (lo añaden itemsForDay/HorarioView si existe extra.carril_b); sin «anclaje 17:15».
 *   · CARRIL B (16:15, --carril-b, OBLIGATORIO en TODAS las ejecuciones; default DATA/ENCAPS/_carril_b_v520_61-92.json): cada fila
 *     MANTENIMIENTO 61-92 de v5.20 se EMBEBE en la fila INTENSIVO de su misma fecha (= mismo dia; PK (examen, dia)):
 *     26 lun-jue → extra.carril_b = { origen:'mantenimiento_v5.20', dia_mant, fecha, tipo:'banqueo1h', codigo, subtema, prioridad, nts,
 *     temas_secundarios, extra } (copia literal) · 6 viernes → extra.minisim_absorbido = { dia_mant, subtema, extra } (receta guardada,
 *     el SIM 100Q la absorbe) · lun-jue desde el día siguiente a la última fila 61-92 hasta el D-3 de la cola → extra.carril_b =
 *     { tipo:'reposicion', regla } · sin carril B: viernes/SIM, D-2 y D-1.
 *   · SIN extra.dias_a_examen (era estático; la app lo calcula con diasAExamenDe(exam_date)). extra.sim.hora = '07:15' salvo #7, #8 y
 *     el dress = '11:00'. extra.repaso = { 'D-1', 'D-7', 'D-21' }.
 *   · SQL: DELETE SOLO modo='INTENSIVO' (con --desde: AND fecha >= <desde>) + INSERT; NO borra el MANTENIMIENTO (las filas 61-92 de v5.20
 *     las borra el orquestador en la siembra, Lote 4) · el UPDATE de study_metrics.extra (§C3) va dentro de la transacción, o en
 *     <out>.metrics.sql con --sin-tx. --bk ABORTA si la tabla de backup ya existe (antes: DROP TABLE IF EXISTS).
 *
 * Uso:
 *   node DATA/_scripts/gen_encaps_intensivo_2027.js [D1=2027-01-04] [EXAMEN=_fechas_v6.encaps.examen (2027-03-14)]
 *        [--base 2026-10-19 (= f1.inicio, ya por defecto; v6.01: 2026-10-12 · v6.00: 2026-10-07)] [--carril-b DATA/ENCAPS/_carril_b_v520_61-92.json] [--desde AAAA-MM-DD] [--sin-tx] [--out ruta.sql]
 *        [--nucleo-hasta 2027-02-26 (= encaps.nucleo_hasta; v6.00-v6.06: 2027-03-05)] [--slots-barrido N (v6.07: por defecto los lun-jue del núcleo = 28; antes 32)] [--reparto json|ruta] [--orden-base json|ruta] [--pretest export.json]
 *        [--sims ruta.json] [--bk study_schedule_bk_v602_int_AAAAMMDD] [--bk-base study_schedule_bk_v602_20261017]
 *        [--pendientes-f1 DATA/ENCAPS/_pendientes_f1.json | --sin-pendientes-f1]   (v6.02; v6.01: bk _v601_int_ / _v601_20261010 · v6.00: _v600_int_ / _v600_20261006)
 *   · Siembra v6.01 (10-oct): … 2027-01-04 2027-03-14 --carril-b DATA/ENCAPS/_carril_b_v520_61-92.json --sin-tx   (sin --base: default = f1.inicio
 *     = 2026-10-12; pasar otra --base exige --out) · v6.00: Siembra v6 (Lote 4): … 2027-01-04 2027-03-14 --base 2026-10-07 --carril-b … --sin-tx
 *   · Tras el PRE-TEST (vie 8-ene): --pretest <export.json> --desde 2027-01-11 (re-ordena los 32 slots por ÍNDICE DE BRECHA conservando
 *     32 slots, cada crítico ≥ 1 y la restricción «código del slot ≠ código del carril B de ese día»).
 *   · Tras la convocatoria: editar _fechas_v6.json (encaps.examen) y regenerar con --desde <primer hábil > nucleo_hasta> (módulos + cola).
 *   · Un escenario distinto del de _fechas_v6.json (D1 / EXAMEN / --base por argv) exige --out (prueba en seco: nunca pisa el SQL versionado).
 *   · --reparto {"I-3":7,…} (suma = slots) re-ordena por intercalado + restricción · --orden-base {"<lunes>":[c1,c2,c3,c4],…} sustituye la
 *     tabla S2-S9 (aborta si choca con el carril B) · --sims [{label, fuente, clave?, hora?}] sustituye la lista de SIM del núcleo.
 *
 * v6.01 (10-oct-2026, corrimiento RÍGIDO «todo empieza el lunes 12»: no se estudió mié 7, jue 8 ni vie 9-oct): D1 del mantenimiento
 *   = LUN 12-OCT-2026 (--base = _fechas_v6.json f1.inicio, ya por defecto) → la F1 son 57 hábiles (dia 1-57) y la intensiva se RENUMERA
 *   dia 58-107 con las MISMAS FECHAS (lun 4-ene → vie 12-mar), porque la app calcula el dia como índice de hábiles desde el d1
 *   (encapsPlan.ts diaActual). Nada más cambia: S1 / núcleo / 8 SIM 100Q / pre-test vie 8-ene / cola, y el CARRIL B sigue con las filas
 *   61-92 de v5.20 en su MISMA FECHA (extra.carril_b.dia_mant = etiqueta de ORIGEN, se queda 61-92). Cambios de código:
 *   · la guarda «dia del carril B = dia de la intensiva» pasa a «desfase constante = Σ hábiles perdidos de _fechas_v6.json corrimientos»
 *     (v6.01: 61 − 58 = 3) y la fila del carril B se sigue casando POR FECHA.
 *   · PENDIENTES F1 (--pendientes-f1, default DATA/ENCAPS/_pendientes_f1.json si existe; --sin-pendientes-f1 lo ignora): las filas que el
 *     corrimiento dejó fuera de la F1 van EXPLÍCITAS a los primeros días de REPOSICIÓN del carril B, en este orden: primero las banqueo1h por
 *     dia_mant (v6.01: fila mant. 59 II-8 paquetes_tamizaje #3 → mié 17-feb = dia 90 · fila mant. 60 II-3 cadena_frio #4 → jue 18-feb =
 *     dia 91) y después los mini-sims (v6.01: el 11.º mini-sim de v6.00, fila mant. 53, vie 18-dic, cola larga II-6 + II-10 → primer día de
 *     reposición libre = LUN 22-FEB-2027 = dia 93; el vie 19-feb es SIM 100Q). NADA se descarta ni se absorbe (regla de Joseph, 10-oct):
 *     aborta si _pendientes_f1.json trae `minisims_absorbidos`. extra.carril_b = { tipo:'reposicion', regla, pendiente_f1: <la fila del JSON,
 *     IDÉNTICA: origen, corrimiento, dia_mant, fecha_original, tipo ('banqueo1h' | 'mini_sim'), codigo, subtema, prioridad, temas_secundarios,
 *     extra, destino, reposicion> }; el mini-sim lleva su receta íntegra en extra (25Q · 72 s/Q · II 8 · I 7 · V 5 · III 3 · IV 2 · cola larga
 *     II-6 + II-10). Al colocarlas, este generador ESCRIBE en _pendientes_f1.json `destino` («REPUESTO dia N …») y `reposicion` {dia, fecha,
 *     carril} (solo en la siembra versionada: no con --out ni --no-persistir), así el JSON y la copia embebida son idénticos. La app
 *     (encapsPlan.ts carrilBDe) pinta la banqueo1h como un banqueo del carril B y el mini_sim como el MINI-SIMULACRO 25Q de las 16:15 con su
 *     corrección (rama mini_sim de itemsMantenimiento). Aborta si no caben.
 *   · Regla de la reposición genérica (desambiguada tras la renumeración): «1) filas del carril B dia 58-89 (dia_mant 61-92) sin ✓ en
 *     D{dia}:b_*, en orden; 2) si no hay: lista de vigilancia = temasCalientes() del día» — el rango se DERIVA de las filas con
 *     extra.carril_b.tipo 'banqueo1h' (antes: «instancias de 61-92 no hechas (study_checks sin ✓)», ambiguo con dia 58-107).
 *   · study_metrics.extra: d1 2026-10-12 · dias_ciclo 57 · regimen «MANTENIMIENTO_2027-1 v6.20 (57 d) + INTENSIVA v6.01 …» · intensiva.dias
 *     '58-107' · backup study_schedule_bk_v601_20261010 (--bk-base) · bloque `corrimiento` (de _fechas_v6.json + pendientes F1 con su
 *     reposición) · intensiva.carril_b.pendientes_f1 · intensiva.backup = --bk (study_schedule_bk_v601_int_<fecha>): con --sin-tx este
 *     generador NO crea esa tabla; la crea el orquestador en la transacción de siembra (como en v6.00).
 *   Siembra v6.01: node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx (todo por defecto) → el orquestador lo combina con la F1.
 *
 * v6.02 (17-oct-2026, corrimiento RÍGIDO «todo corre a partir del 19»: no se estudió lun 12 → vie 16-oct): D1 del mantenimiento = LUN 19-OCT-2026
 *   (--base = f1.inicio por defecto) → F1 = 52 hábiles (dia 1-52) y la intensiva se RENUMERA dia 53-102 con las MISMAS FECHAS (lun 4-ene → vie
 *   12-mar). Sin cambios de lógica: S1 / núcleo / 8 SIM 100Q / pre-test vie 8-ene / cola; CARRIL B = filas 61-92 de v5.20 en su misma fecha con
 *   desfase constante Σ perdidos = 3 + 5 = 8 (dia_mant 61 = dia 53); 6 minisim_absorbido (receta guardada). PENDIENTES F1 = los 3 de v6.01
 *   (se conservan) + los 5 de v6.02 (4 banqueo1h + 1 mini-sim) = 8 (6 banqueo1h + 2 mini-sims), TODOS EXPLÍCITOS en los primeros días de reposición del carril B (lun-jue;
 *   viernes = SIM 100Q), en orden corrimiento → banqueo1h → mini-sim → dia_mant: mié 17-feb dia 85 II-8 #3 · jue 18-feb dia 86 II-3 #4 · lun
 *   22-feb dia 88 MINI-SIM 25Q II-6 + II-10 (v6.01, mismas fechas que en v6.01) · mar 23-feb dia 89 III-8 · mié 24-feb dia 90 II-11 · jue 25-feb
 *   dia 91 IV-6 · lun 1-mar dia 93 V-7 · mar 2-mar dia 94 MINI-SIM 25Q I-10 + V-6 (v6.02). Regla genérica derivada: «filas del carril B dia
 *   53-84 (dia_mant 61-92) sin ✓». study_metrics.extra: d1 2026-10-19 · dias_ciclo 52 · regimen «MANTENIMIENTO_2027-1 v6.21 (52 d) + INTENSIVA
 *   v6.02 …» · intensiva.dias '53-102' · examen_target «PROVISIONAL v6.00-v6.02» · backup study_schedule_bk_v602_20261017 · intensiva.backup =
 *   study_schedule_bk_v602_int_<fecha> (--bk por defecto con la versión del último corrimiento; lo crea el orquestador en la transacción).
 *   Siembra v6.02: node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx (todo por defecto) → el orquestador lo combina con la F1.
 *   · v6.02 (17-oct): el UPDATE de study_metrics reescribe también 3 textos de horarios que la app pinta desde el lun 19-oct (EncapsPlanView
 *     HorarioView) y seguían con fechas de v6.00. Los reescribe POR RUTA (jsonb_set de pasos[0].d; el resto de cada objeto no se toca):
 *     weekday[0] 16:15 EVAL ANCLADA (D1 mié 7-oct · eval_2026-10-07 · jue 8 · lun 12-oct), weekday[1] 16:30 BANCO DEL DÍA («Mié 7 y jue 8-oct:
 *     PRE-TEST DE ARRANQUE …») y weekend[1] 16:45 corrección («gen_encaps_mantenimiento_2027.js 2026-10-07 --override …»). Los DERIVA de las
 *     filas F1 de _encaps_mantenimiento_2027.sql (D1 = f1.inicio · D2 = eval del código de la fila dia 1 · D3 = eval del código de la fila
 *     dia 2 · primer viernes = mini-sim) y del comando que imprime gen_encaps_semana.js («… <D1> --hasta <f1.fin> --override …»). El texto
 *     fijo va literal (HORARIO_*). Una guarda DO aborta la transacción si el texto vivo no es esa plantilla (md5 del prefijo/sufijo +
 *     hora/título). Avisa si faltan los ficheros BANCO_PROPIO eval_<D1|D2|D3> / pretest_arranque_<D1|D2> o si su código no cuadra con la
 *     fila. Las filas no cambian: solo cambia <out>.metrics.sql.
 *
 * v6.03 (20-oct-2026, corrimiento RÍGIDO de Joseph «todo comienza mañana miércoles 21, corre dos días»: no se estudió lun 19 ni mar 20-oct; la
 *   capa de alias v6.02d queda inerte): D1 del mantenimiento = MIÉ 21-OCT-2026 (--base = f1.inicio por defecto) → F1 = 50 hábiles (dia 1-50) y
 *   la intensiva se RENUMERA dia 51-100 con las MISMAS FECHAS (lun 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene = dia 55). Sin cambios de
 *   lógica. CARRIL B: desfase Σ perdidos = 3 + 5 + 2 = 10 (dia_mant 61 = dia 51). PENDIENTES F1 = 8 de v6.01/v6.02 (CONSERVAN sus fechas de
 *   reposición; solo cambia su dia) + 2 de v6.03 (fila mant. 51 I-3 brote_bloqueo #6 y 52 V-2 residuos_bioseguridad #6 de la F1 v6.02) = 10,
 *   explícitos en los primeros días de reposición: … · lun 1-mar V-7 · mar 2-mar MINI-SIM I-10 + V-6 · MIÉ 3-MAR I-3 #6 · JUE 4-MAR V-2 #6
 *   (v6.03; el vie 5-mar es SIM 100Q #8; reposición hasta el D-3 mié 10-mar). Regla genérica «filas del carril B dia 51-82 (dia_mant 61-92) sin
 *   ✓». study_metrics.extra: d1 2026-10-21 · dias_ciclo 50 · regimen «MANTENIMIENTO_2027-1 v6.22 (50 d) + INTENSIVA v6.03 …» · intensiva.dias
 *   '51-100' · examen_target «PROVISIONAL v6.00-v6.03» · backup study_schedule_bk_v603_20261020 (--bk-base por defecto) · intensiva.backup =
 *   study_schedule_bk_v603_int_<fecha>. Horarios por ruta: D1 mié 21 (eval_2026-10-21 + parte 1) · D2 jue 22 (eval del código de la fila dia 1
 *   + parte 2) · D3 = vie 23-oct = mini-sim (rama r3.tipo === 'mini_sim' de horarioTextos: sin eval ese día).
 *   Siembra v6.03: node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx (todo por defecto) → el orquestador lo combina con la F1.
 *
 * v6.05 (24-oct-2026, orden de Joseph «todo inicia el lunes 26; corre lo que falta, alarga plazos, no quites temas»: la semana del 19 no se
 *   estudió —ni el D1 del mié 21 ni su alias del jue 22 (la corrida por alias v6.04a queda sin efecto)—): D1 del mantenimiento = LUN 26-OCT-2026
 *   (--base = f1.inicio por defecto) → F1 = 47 hábiles (dia 1-47) y la intensiva se RENUMERA dia 48-97 con las MISMAS FECHAS (lun 4-ene → vie
 *   12-mar; pre-test 2026-II vie 8-ene = dia 52). Sin cambios de lógica. CARRIL B: desfase Σ perdidos = 3 + 5 + 2 + 3 = 13 (dia_mant 61 = dia 48).
 *   PENDIENTES F1 = 10 de v6.01-v6.03 (CONSERVAN sus fechas de reposición; solo cambia su dia: 80, 81, 83 mini-sim, 84, 85, 86, 88, 89 mini-sim,
 *   90, 91) + 3 de v6.05 (fila mant. 49 II-4 plan_multisectorial #3 · 50 II-1 prenatal_emergencias #3 · mini-sim de la fila mant. 43 —el
 *   CHECKPOINT de la F1 v6.03, cola larga I-1 + II-2, sin ese rótulo—) = 13 = TODOS los días de reposición lun-jue del carril B (mié 17-feb →
 *   mié 10-mar, el D-3): LUN 8-MAR dia 93 II-4 #3 · MAR 9-MAR dia 94 II-1 #3 · MIÉ 10-MAR dia 95 MINI-SIM 25Q I-1 + II-2. Caben exactos: la
 *   reposición genérica («filas del carril B dia 48-79 (dia_mant 61-92) sin ✓») ya no tiene día libre propio — un pendiente sin ✓ solo se
 *   recupera en la reposición de la tarde de un día con pendiente hecho o, si no, en la cola. study_metrics.extra: d1 2026-10-26 · dias_ciclo 47 ·
 *   regimen «MANTENIMIENTO_2027-1 v6.23 (47 d) + INTENSIVA v6.05 …» · intensiva.dias '48-97' · examen_target «PROVISIONAL v6.00-v6.05» ·
 *   backup study_schedule_bk_v605_20261024 (--bk-base por defecto) · intensiva.backup = study_schedule_bk_v605_int_<fecha>. Horarios por ruta:
 *   D1 lun 26 (eval_2026-10-26 + parte 1) · D2 mar 27 (eval del código de la fila dia 1 + parte 2) · D3 mié 28 = eval del código de la fila
 *   dia 2 · vie 30-oct (D5) = primer mini-sim.
 *   Siembra v6.05: node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx (todo por defecto) → se combina con la F1 en una transacción.
 *
 * v6.06 (31-oct-2026, orden de Joseph «reestructura todo a partir del 2 de noviembre … corre nada más, corre con una semana; para no perder
 *   materias, tan solamente corre»: la semana del lun 26 al vie 30-oct no se estudió): D1 del mantenimiento = LUN 2-NOV-2026 (--base = f1.inicio)
 *   → F1 = 42 hábiles (dia 1-42) y la intensiva se RENUMERA dia 43-92 con las MISMAS FECHAS (lun 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene
 *   = dia 47). CARRIL B: desfase Σ perdidos = 13 + 5 = 18 (dia_mant 61 = dia 43). PENDIENTES F1 = 13 de v6.01-v6.05 (CONSERVAN sus fechas de
 *   reposición lun-jue mié 17-feb → mié 10-mar; solo cambia su dia: 75, 76, 78 mini-sim, 79, 80, 81, 83, 84 mini-sim, 85, 86, 88, 89, 90 mini-sim)
 *   + 5 de v6.06 (fila mant. 44 III-5 inclusion_migrantes #3 · 45 II-5 nts_adolescente #3 · 46 I-4 epp_precauciones #3 · 47 IV-1 muestreo #3 ·
 *   mini-sim de la fila mant. 40 —el CHECKPOINT de la F1 v6.05, cola larga II-9 + II-7, sin ese rótulo—).
 *   · NUEVO · CARRIL SÁBADO: los 13 días de reposición lun-jue del carril B ya están ocupados y nada se descarta ni se comprime (dos pendientes
 *     en la misma tarde = comprimir) → los pendientes que no caben en el carril B pasan, EN ORDEN (corrimiento → banqueo1h → mini-sim → dia_mant),
 *     a los SÁBADOS de la intensiva a las 09:30-10:30 (--sabado-hora), tras la revisión semanal 07:15, el STEP 1 VIVO 07:45-09:15 y el cierre
 *     Business 09:15 de la plantilla F2-sáb, desde el primer sábado de la intensiva; nunca un sábado protegido (sáb 13-mar = D-1 ENCAPS) ni SKIP.
 *     v6.06: SÁB 9-ENE III-5 #3 · SÁB 16-ENE II-5 #3 · SÁB 23-ENE I-4 #3 · SÁB 30-ENE IV-1 #3 · SÁB 6-FEB MINI-SIM 25Q II-9 + II-7. El sábado no
 *     tiene dia propio (PK (examen, dia) = hábiles L-V; diaActual() da el sábado el dia del viernes): la fila INTENSIVO del VIERNES anterior lleva
 *     extra.carril_sabado = { tipo:'reposicion', fecha, franja, ini, fin, host:{dia, fecha}, regla, sim_n (solo mini-sim: 1000 + dia del viernes —el
 *     SIM 100Q / pre-test del viernes ya usa sim_n = dia—), pendiente_f1: <la fila del JSON, idéntica> } y la app lo pinta con claves
 *     D{dia del viernes}:s_* (encapsPlan.carrilSabadoDe / itemsCarrilSabado); _pendientes_f1.json → reposicion {dia (host), fecha (sábado), carril
 *     'SÁB 09:30-10:30', host}. Por qué el sábado y no otra opción: los viernes F2 son SIM 100Q (doctrina §C3: sin carril B), el D-2 y el D-1 son
 *     protegidos y la mañana L-J es el loop; el sábado F2 ya es día de plan (revisión + STEP 1 VIVO) con la franja 09:30-10:30 libre.
 *   study_metrics.extra: d1 2026-11-02 · dias_ciclo 42 · regimen «MANTENIMIENTO_2027-1 v6.24 (42 d) + INTENSIVA v6.06 …» · intensiva.dias '43-92'
 *   · intensiva.carril_sabado · examen_target «PROVISIONAL v6.00-v6.06» · backup study_schedule_bk_v606_20261031 (--bk-base por defecto) ·
 *   intensiva.backup = study_schedule_bk_v606_int_<fecha>. Horarios por ruta: D1 lun 2-nov (eval_2026-11-02 + parte 1) · D2 mar 3 (eval del
 *   código de la fila dia 1 + parte 2) · D3 mié 4 = eval del código de la fila dia 2 · vie 6-nov (D5) = primer mini-sim.
 *   Siembra v6.06: node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx (todo por defecto) → se combina con la F1 en una transacción.
 *
 * v6.07 (8-nov-2026, orden de Joseph «empezamos mañana 9; 2/3 del tiempo al ENCAPS; meta primer puesto»; la semana del lun 2-nov no se estudió y
 *   la corrida v6.06a-e queda sin efecto; plan: DATA/ENCAPS/PLAN_PRIMER_PUESTO_2027-I.md): D1 del mantenimiento = LUN 9-NOV-2026 (--base = f1.inicio)
 *   → F1 = 37 hábiles (dia 1-37) y la intensiva se RENUMERA dia 38-87 con las MISMAS fechas (lun 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene =
 *   dia 42). CARRIL B: desfase Σ perdidos = 18 + 5 (lun 2 → vie 6-nov) = 23 (dia_mant 61 = dia 38). Tres cambios de lógica:
 *   · CONTENIDO CERRADO EL VIE 26-FEB (_fechas_v6.json encaps.nucleo_hasta 2027-03-05 → 2027-02-26; «listo» el dom 28-feb): el núcleo S2-S8 tiene
 *     28 slots de barrido (antes 32; --slots-barrido por defecto = los lun-jue del núcleo) + 7 SIM 100Q de viernes (#1 … #7; #6 vie 19 y #7 vie 26-feb
 *     a las 11:00 = rutinaGuia.SIM_F2_11). Reparto RECORTADO (recortarReparto: una repetición menos por vuelta a los códigos más repetidos, ninguno sin
 *     slot): I-3 7→6 · V-2 5→4 · II-3 4→3 · I-4 4→3 (IV 4 · III-5 3 · II-4 3 · II-5 2). Orden = r2 de S2-S8 recortado: el código que sobra pierde su
 *     ÚLTIMA aparición (I-3 del lun 22-feb → IV-1+IV-2); el resto de S2-S8 igual que en v6.06 (S9 desaparece). El --pretest re-ordena los 28 igual.
 *   · QUINCENA FINAL (lun 1 → vie 12-mar = simulacros y repaso): los hábiles entre el núcleo y la cola que caen en los 14 días previos al examen (lun 1
 *     → vie 5-mar) ya no son módulo de extensión: lun · mié · vie = SIM 100Q 11:00-13:00 (#8 QX Simulacro Virtual lun 1 · #9 academia con clave mié 3 · #10
 *     Theomed vie 5; SIMS_QUINCENA) y mar · jue = REPASO (tipo repaso_final, extra.cola 'quincena'); extra.quincena en esas filas. La cola (lun 8 →
 *     vie 12-mar) no cambia: D-5 pasada profunda · D-4 / D-3 repaso final · jue 11 DRESS 2026-I 11:00 · vie 12 medio día. → 4 SIM 100Q en la última
 *     quincena (lun 1, mié 3, vie 5 y el dress) + 2 mini-sims 25Q del carril B (mar 2 y mié 10). Las horas de los SIM salen por FECHA (SIM_11).
 *   · Los SIM lun / mié de la quincena conservan el 16:15 del carril B (los pendientes F1 de lun 1 V-7 #3 y mié 3 I-3 #6 siguen en su fecha) y nace el
 *     CARRIL VIERNES: el 16:15 del VIERNES de la quincena (tras el SIM) entra en la lista de DESBORDE junto a los sábados, por fecha.
 *   PENDIENTES F1 = 18 de v6.01-v6.06 (CONSERVAN sus fechas: 13 lun-jue mié 17-feb → mié 10-mar + 5 sábados 9-ene → 6-feb) + 5 de v6.07 (fila mant. 39
 *   II-8 metas_hta_dm #2 · 40 II-3 esavi_kit #3 · 41 I-3 sala_situacional_asis #5 · 42 V-2 clima_calidad #5 · mini-sim de la fila mant. 35 —el
 *   CHECKPOINT de la F1 v6.06, cola larga III-1 + III-9, sin ese rótulo—) → desborde: SÁB 13-FEB II-8 · SÁB 20-FEB II-3 · SÁB 27-FEB I-3 · VIE 5-MAR
 *   16:15 V-2 (carril VIERNES, extra.carril_b de esa fila, claves D82:b_*) · SÁB 6-MAR MINI-SIM 25Q III-1 + III-9 (host D82, sim_n 1082). Ya no queda
 *   ningún sábado libre antes del examen (el sáb 13-mar es D-1, protegido): el próximo corrimiento necesita otra regla.
 *   study_metrics.extra: d1 2026-11-09 · dias_ciclo 37 · régimen «MANTENIMIENTO_2027-1 v6.25 (37 d) + INTENSIVA v6.07 …» · intensiva.dias '38-87' ·
 *   intensiva.nucleo (+ listo, reparto) · intensiva.quincena · intensiva.sims_11 · intensiva.carril_viernes · backup study_schedule_bk_v607_20261108
 *   (--bk-base por defecto) · intensiva.backup = study_schedule_bk_v607_int_20261108. Horarios por ruta: D1 lun 9-nov (eval_2026-11-09 + parte 1) ·
 *   D2 mar 10 · D3 mié 11 = eval del código de la fila dia 2 · vie 13-nov (D5) = primer mini-sim.
 *   Siembra v6.07: node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx (todo por defecto) → se combina con la F1 en una transacción.
 *   v6.07 (fix rev. e5fd4bd #2): un pendiente MINI-SIM nunca va a un SIM 100Q lun / mié de la quincena (REPO_FECHAS los incluye para los banqueo1h):
 *   cada día de reposición recibe el PRIMER pendiente de la cola que admite; el mini-sim espera al siguiente día sin SIM. Con el examen el 21-mar o el
 *   11-abr el mini-sim de la v6.05 caía en mié 10-mar (dia 85) / mié 31-mar (dia 98) y abortaba («sim_n repetidos»). Con el 14-mar: SQL idéntico.
 *
 * v6.08 (14-nov-2026, orden de Joseph «todo inicia el lunes 16; reestructura todo; alarga las fechas límite lo que amerite»; la semana del lun 9-nov no se
 *   estudió y las semanas corridas v6.07a-e quedan sin efecto): D1 del mantenimiento = LUN 16-NOV-2026 (--base = f1.inicio) → F1 = 32 hábiles (dia 1-32) y la
 *   intensiva se RENUMERA dia 33-82 con las MISMAS fechas (lun 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene = dia 37; DRESS jue 11-mar = dia 81). CARRIL B:
 *   desfase Σ perdidos = 23 + 5 (lun 9 → vie 13-nov) = 28 (dia_mant 61 = dia 33). PENDIENTES F1 = 23 de v6.01-v6.07 + 5 de v6.08 (fila mant. 34 III-8 #2 ·
 *   35 II-11 #2 · 36 IV-6 #2 · 37 V-7 #2 · mini-sim de la fila mant. 30 —el CHECKPOINT de la F1 v6.07, cola larga V-1 + V-3, sin ese rótulo—) = 28. Cambios:
 *   · CARRIL VIERNES DEL NÚCLEO: el 16:15 de los viernes con el SIM 100Q / PRE-TEST a las 07:15 (vie 8, 15, 22, 29-ene, 5 y 12-feb; tras su corrección de
 *     09:30-12:00; hasta la v6.07 esa franja quedaba vacía) entra en la lista de desborde con los sábados y el viernes de la quincena; solo banqueo1h.
 *   · RE-FLUJO POR FECHA del desborde (repartirDesborde): cada hueco, por fecha, recibe el PRIMER pendiente de la cola que admite (FIFO); un sábado toma
 *     un mini-sim cuando los sábados que quedan son justos; se usan los primeros K huecos (compactación). v6.08: vie 8 III-5 · sáb 9 II-5 · vie 15 I-4 ·
 *     sáb 16 IV-1 · vie 22 II-8 · sáb 23 MINI-SIM II-9 + II-7 · vie 29 II-3 · sáb 30 I-3 · vie 5-feb V-2 · sáb 6 MINI-SIM III-1 + III-9 · vie 12 III-8 ·
 *     sáb 13 II-11 · sáb 20 IV-6 · sáb 27 MINI-SIM V-1 + V-3 · vie 5-mar V-7 → 8 sábados (uno menos que en la v6.07: el sáb 6-mar queda libre). Los 13
 *     días lun-jue del carril B no cambian. Controles nuevos: FIFO por tipo en el desborde, mini-sims solo en sábado, ningún hueco libre antes del último
 *     usado salvo un viernes; el mini-sim va tras las banqueo1h de su corrimiento salvo las que caen en un viernes posterior.
 *   · CARRIL SÁBADO a las 14:00-15:00 por defecto (--sabado-hora; antes 09:30-10:30, dentro del gimnasio del sábado, 08:30-14:00).
 *   · MAÑANA DE F1 EN LA INTENSIVA (MANANA_F1, de src/lib/encapsManana.ts): el mar 5-ene (dia 34) es la mañana 21/21 de F1 (hoja de reglas del trimestre +
 *     60Q cronometradas) en lugar del CALENTAMIENTO I-3 (mié 6 V-2 y jue 7 II-3 igual; I-3 conserva sus 6 slots de barrido): tipo 'loop', sin código,
 *     extra.loop = Anki 05:00 + las franjas de su guía 07:15-12:00 (sin el segmento de las 18:00) y extra.manana_f1.
 *   study_metrics.extra: d1 2026-11-16 · dias_ciclo 32 · régimen «MANTENIMIENTO_2027-1 v6.26 (32 d) + INTENSIVA v6.08 …» · intensiva.dias '33-82' ·
 *   intensiva.manana_f1 · backup study_schedule_bk_v608_20261114 (--bk-base) · intensiva.backup = study_schedule_bk_v608_int_20261114.
 *   Siembra v6.08: node DATA/_scripts/gen_encaps_manana.js && node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx --bk-base study_schedule_bk_v608_20261114
 *     --bk study_schedule_bk_v608_int_20261114 --sabado-hora 14:00-15:00 --carril-b DATA/ENCAPS/_carril_b_v520_61-92.json --pendientes-f1 DATA/ENCAPS/_pendientes_f1.json
 *
 * Histórico (antes de v6.00):
 * v5.20 (6-oct-2026, DEFINITIVA): Joseph FIJA el examen ENCAPS 2027-I = MIÉ 10-MAR-2027 y la intensiva arranca el día siguiente al examen
 *   Step 1 (lun 22-feb) → D1 = mar 23-feb · 11 hábiles (días 97-107): mar 23 señales · mié 24 / jue 25 calentamiento · vie 26 PRE-TEST 2026-II ·
 *   lun 1 → jue 4-mar barrido (4 slots) · vie 5-mar SIM 100Q #1 · lun 8-mar D-2 dress rehearsal · mar 9-mar D-1 medio día (sembrado el 6-oct,
 *   backup study_schedule_bk_intensivo_1006; v6.00 lo sustituye: sus 11 filas quedan en study_schedule_bk_v600_int_<fecha> y su contenido
 *   re-fechado en la nueva intensiva, §C3). v5.19: examen Step 1 vie 19-feb, arranque lun 22-feb · v5.18: examen jue 18-feb, arranque
 *   vie 19-feb o lun 22-feb; v5.17: examen mar 16-feb, arranque mié 17-feb o lun 22-feb. Hasta v5.19 el examen era ASUMIDO (26/28-mar =
 *   Viernes Santo / Pascua) y el SQL no se aplicaba hasta la convocatoria.
 * v6.09 (16-nov-2026, «hoy no avancé, todo empieza mañana»): D1 del mantenimiento = MAR 17-NOV (--base = f1.inicio) y el JUE 31-DIC deja de ser SKIP
 *   (día de plan de la transición que recupera el lun 16) → el mantenimiento sigue en 32 filas (dia 1-32, mar 17-nov → jue 31-dic) y la intensiva
 *   sigue en el dia 33 con las MISMAS filas que la v6.08 (comprobado: 50/50 idénticas). Código: offset = f1.dias + HAB_TRANS_N (L-V hábiles de la
 *   transición) · DESFASE_CB = Σ perdidos − HAB_TRANS_N (29 − 1 = 28) · ULT_MANT (último día del mantenimiento) en vez de f1.fin en los textos de
 *   horarios y de corrimiento. Solo cambian la cabecera y el .metrics.sql (d1 2026-11-17 · régimen v6.27 + INTENSIVA v6.09 · corrimiento v6.09).
 *   Siembra v6.09: node DATA/_scripts/gen_encaps_intensivo_2027.js --sin-tx --bk-base study_schedule_bk_v609_20261116 --bk study_schedule_bk_v609_int_20261116
 * v6.10 (17-nov-2026, «todo inicia mañana, el 18»; el mar 17 tampoco se estudió): D1 del mantenimiento = MIÉ 18-NOV (--base = f1.inicio) y la ENCAPS
 *   16:15 recupera el día el DOM 29-NOV 07:15-08:15 (_fechas_v6.json corrida_s1.extra; _encaps_ciclo_v3.fechas() lo devuelve) → el mantenimiento sigue en
 *   32 filas (dia 1-32: 30 hábiles de F1 + dom 29-nov + jue 31-dic) y la intensiva en el dia 33, IDÉNTICA. Código: offset = hábiles + los fines de semana de
 *   corrida_s1.extra con ENCAPS (EXTRA_MANT) · DESFASE_CB = Σ perdidos − HAB_TRANS_N − EXTRA_MANT (30 − 1 − 1 = 28, como en la v6.09) · weekday[0] añade la
 *   frase del domingo que recupera («El dom 29-nov (D9, recupera el mar 17) lleva la eval de I-4 (código del jue 26).»). NO SE EJECUTÓ en la v6.10: el
 *   .metrics.sql se editó a mano con lo que este código produce (d1 2026-11-18 · régimen v6.28 · corrimiento v6.10 · weekday[0] desde el carácter 547).
 * v6.10c (17-nov-2026, decisión de Joseph de las 17:20: corrimiento LITERAL): el fin de semana que recupera pasa al SÁB 2-ENE (dia 32 = V-2 planeamiento,
 *   04:30-05:30) → EXTRA_MANT = [2027-01-02], offset 32, DESFASE_CB 28 (sin cambio) · f1 «dia 1-32 (2026-11-18 → 2027-01-02 = F1 + jue 31-dic + sáb 2-ene
 *   (recupera el mar 17))» · weekday[0] «El sáb 2-ene (D32, recupera el mar 17) lleva la eval de I-3 (código del jue 31).» · weekend[1] «--hasta
 *   2027-01-02». TAMPOCO SE EJECUTÓ: el .metrics.sql se editó a mano con esas 4 frases + la regla v6.10c; intensiva (dia 33-82) idéntica.
 * v6.10x (22-nov-2026, orden de Joseph «que se cumpla toda la programación, que no se omita nada»): la v6.10w puso la mañana 21/21 de F1 el mié 6-ene en
 *   lugar del CALENTAMIENTO V-2 y lo dejó sin sitio. Con _meta.dias_extra[].calentamiento_domingo (DATA/ENCAPS/_encaps_manana_v607.json) el calentamiento
 *   sustituido va ENTERO al domingo siguiente (dom 10-ene 07:15-13:30, almuerzo 12:00-12:30) en extra.manana_f1.calentamiento_domingo de la fila del día
 *   extra (gen_encaps_manana.js lo pinta como bloque fijo del domingo) y entra en los repasos: su repaso = el del hábil siguiente (D-1 II-3) y lo citan el
 *   D-1 del lun 11-ene, el D-7 del mar 19-ene y el D-21 del jue 4-feb (los dos primeros citaban el II-3, que conserva su D-1 en el propio domingo, su D-7 el
 *   lun 18-ene y su D-21 el lun 8-feb; regla: el domingo no quita ninguna cita de repaso y, si le quitaría a una sesión su única cita con una clave, él pasa
 *   a la fila anterior más cercana sin esa clave: remate, antes «D-21 II-3 + V-2» en el mismo tramo del lun 8-feb). Filas 56 y 58 = las de 54c4f43. Se ejecuta
 *   en una COPIA (--sin-tx --out) y se copia solo el .sql (el .metrics.sql versionado está editado a mano y no cambia).
 * v5.14 (19-sep): la app renderiza modo='INTENSIVO' (encapsPlan.ts: regimenDe() · itemsForDay · simDays con pretest/sim100/dress_rehearsal).
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const ciclo = require('./_encaps_ciclo_v3');
const { CRITICOS_V3, REBOTE_V3, COLA_LARGA, SUB_EJES, WD } = ciclo;
const V6 = require('./gen_fechas_v6');
const F6 = V6.cargarFechasV6(); // v6.00: fuente única de fechas (aborta si un valor guardado ≠ derivado)

// ── argumentos (v6.00: las fechas posicionales son las que NO son valor de una opción; antes «--desde 2027-03-08» sin posicionales
//    se habría leído como D1) ──
const argv = process.argv.slice(2);
const OPCIONES_CON_VALOR = new Set(['--base', '--bk', '--bk-base', '--pretest', '--sims', '--out', '--desde', '--nucleo-hasta', '--slots-barrido',
  '--reparto', '--carril-b', '--orden-base', '--pendientes-f1', '--sabado-hora', '--domingo-hora']); // v7.00: + --domingo-hora // v6.01: + --pendientes-f1 · v6.06: + --sabado-hora
const ISO_RE = /^20\d\d-\d\d-\d\d$/;
const fechasArg = argv.filter((a, i) => ISO_RE.test(a) && !OPCIONES_CON_VALOR.has(argv[i - 1]));
const opt = (k, def) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : def; };
const has = (k) => argv.includes(k);
const hoyLima = () => new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
const D1 = fechasArg[0] || F6.encaps.intensiva_desde;            // v6.00: lun 4-ene-2027 (dia 61)
// v7.03 (sáb 19-dic-2026): la PRIMERA PASADA de ENCAPS ocupa hasta el vie 15-ene (encaps_fechas.js) → se calcula con el calendario de siempre (D1 = lun 4-ene, la
//   plantilla F2: mismos slots, carril B y pendientes) y solo se EMITEN las filas desde INI_ENC (lun 18-ene). Las de antes (señales, calentamientos, 4 barridos,
//   el SIM del vie 15 y las 16:15 de esas fechas) las sustituye la primera pasada; no cuentan para los repasos ni consumen simulacros
const INI_ENC = fechasArg.length ? null : require('./encaps_fechas').cargarF6E().encaps.intensiva_desde;
const EXAMEN = fechasArg[1] || F6.encaps.examen;                  // v6.00: dom 14-mar-2027 PROVISIONAL (se fija con la convocatoria)
const BASE = opt('--base', F6.f1.inicio);                          // v6.02: D1 del mantenimiento = lun 19-oct-2026 (numeración `dia`) · v6.01: lun 12-oct · v6.00: mié 7-oct
const NUCLEO_HASTA = opt('--nucleo-hasta', F6.encaps.nucleo_hasta); // v6.00: vie 5-mar-2027 (fin del núcleo S2-S9)
const SLOTS_ARG = opt('--slots-barrido', null);                     // v6.00: sustituye al .slice(0, 16) fijo · v6.07: por defecto = los lun-jue de barrido del núcleo (v6.07: 28; v6.00-v6.06: 32)
// v6.10d (fix revisión 18-nov): solo los corrimientos que RE-FECHAN el plan (misma regla que gen_fechas_v6.corrimientoRefecha): uno que solo añade un
//   ALIAS de corrida_s1 (v6.10d: el plan del mié 18 lo hace el jue 19 … el del jue 31-dic, el vie 1-ene) no es un día perdido: con él, Σ perdidos = 31 y
//   DESFASE_CB = 29 ≠ los 28 reales del carril B (la guarda de abajo abortaba la regeneración tras el pre-test), VTAG/backup = v610d y f1 «recupera el mié 18».
//   La v6.02d y la v6.07a-e, también alias, nunca entraron en corrimientos[].
const _ALIAS_PLAN = new Set(Object.values((F6.corrida_s1 && F6.corrida_s1.alias) || {}));
const CORRIMIENTOS = (F6.corrimientos || []).filter((c) => !(c.perdidos || []).length || !c.perdidos.every((d) => _ALIAS_PLAN.has(d)));
// v6.02: versión del régimen = la del último corrimiento de _fechas_v6.json (v6.00 sin corrimientos) → nombre del backup de la intensiva · v6.10d: el último que re-fecha
const VTAG = (CORRIMIENTOS.at(-1) || {}).version || F6.version || 'v6.00';
const BK = opt('--bk', `study_schedule_bk_${VTAG.replace('.', '')}_int_${hoyLima().replace(/-/g, '')}`); // v6.02: study_schedule_bk_v602_int_<fecha> (v6.01: _v601_int_ · v6.00: _v600_int_)
const BK_BASE = opt('--bk-base', INI_ENC ? 'study_schedule_bk_v703_mant_20261219' : 'study_schedule_bk_v608_20261114'); // backup completo previo (study_metrics.extra.backup) · v6.08 (v6.07: study_schedule_bk_v607_20261108 · v6.06: study_schedule_bk_v606_20261031 · v6.05: study_schedule_bk_v605_20261024 · v6.03: study_schedule_bk_v603_20261020 · v6.02: study_schedule_bk_v602_20261017 · v6.01: study_schedule_bk_v601_20261010 · v6.00: study_schedule_bk_v600_20261006)
// v6.01: pendientes F1 (instancias banqueo1h que el corrimiento dejó fuera de la F1) → primeros días de reposición del carril B
const PENDIENTES_F1_DEF = path.join(ROOT, 'DATA', 'ENCAPS', '_pendientes_f1.json');
const PENDIENTES_F1 = has('--sin-pendientes-f1') ? null : (opt('--pendientes-f1', null) ? path.resolve(opt('--pendientes-f1')) : (fs.existsSync(PENDIENTES_F1_DEF) ? PENDIENTES_F1_DEF : null));
const PERDIDOS = CORRIMIENTOS.reduce((n, c) => n + (c.perdidos || []).length, 0); // v6.01: 3 (mié 7, jue 8, vie 9-oct) · v6.02: 3 + 5 (lun 12 → vie 16-oct) = 8 · v6.03: 8 + 2 (lun 19, mar 20-oct) = 10 · v6.05: 10 + 3 (mié 21, jue 22, vie 23-oct) = 13 · v6.06: 13 + 5 (lun 26 → vie 30-oct) = 18
// v6.06: franja del CARRIL SÁBADO (pendientes F1 que no caben en los días de reposición lun-jue del carril B)
// v6.08 (14-nov-2026): por defecto 14:00-15:00 (antes 09:30-10:30, que caía dentro del gimnasio del sábado, 08:30-14:00)
const SAB_FRANJA = opt('--sabado-hora', '14:00-15:00');
if (!/^\d\d:\d\d-\d\d:\d\d$/.test(SAB_FRANJA)) throw new Error('--sabado-hora inválido (HH:MM-HH:MM): ' + SAB_FRANJA);
const [SAB_INI, SAB_FIN] = SAB_FRANJA.split('-');
// v7.00 (28-nov-2026): franja del CARRIL DOMINGO (los pendientes F1 de la v7.00 que ya no caben en el lun-jue, los sábados ni los viernes): tras las clases en
//   diferido del domingo (07:15-09:15, gen_encaps_manana.js › _meta.diferidos_dom_f2) y 15′ de pausa
const DOM_FRANJA = opt('--domingo-hora', '09:30-10:30');
if (!/^\d\d:\d\d-\d\d:\d\d$/.test(DOM_FRANJA)) throw new Error('--domingo-hora inválido (HH:MM-HH:MM): ' + DOM_FRANJA);
const [DOM_INI, DOM_FIN] = DOM_FRANJA.split('-');
// dónde cae el carril SÁBADO dentro del sábado F2 (texto de la regla): a partir de las 14:00, al volver del gimnasio; antes, tras la revisión de las 07:15
const SAB_CUANDO = SAB_INI >= '14:00' ? 'al volver del gimnasio de 08:30-14:00, antes del SYNAPSE del sábado' : 'tras la revisión semanal, el STEP 1 VIVO y el cierre Business';
const PRETEST = opt('--pretest', null);
const SIMS_ARG = opt('--sims', null);
const REPARTO_ARG = opt('--reparto', null);
const ORDEN_ARG = opt('--orden-base', null);
const CARRIL_B = path.resolve(ROOT, opt('--carril-b', path.join('DATA', 'ENCAPS', '_carril_b_v520_61-92.json')));
const DESDE = opt('--desde', null);
const SIN_TX = has('--sin-tx');
const OUT_ARG = opt('--out', null);
const OUT = OUT_ARG ? path.resolve(OUT_ARG) : path.join(__dirname, '_encaps_intensivo_2027.sql');
const OUT_METRICS = OUT.replace(/\.sql$/i, '') + '.metrics.sql';
for (const [k, v] of [['D1', D1], ['EXAMEN', EXAMEN], ['--base', BASE], ['--nucleo-hasta', NUCLEO_HASTA]]) if (!ISO_RE.test(v)) throw new Error(`${k} inválido: ${v}`);
if (DESDE && !ISO_RE.test(DESDE)) throw new Error('--desde inválido: ' + DESDE);
const COPIA = INI_ENC && !process.argv.includes('--bk') ? 'sin tabla de copia (Joseph, 19-dic-2026) · las filas anteriores (v7.01) están en git 7e8cf96' : null; // v7.03
if (!/^[a-z_][a-z0-9_]*$/.test(BK) || !/^[a-z_][a-z0-9_]*$/.test(BK_BASE)) throw new Error('--bk / --bk-base inválido');
if (SLOTS_ARG != null && (!Number.isInteger(Number(SLOTS_ARG)) || Number(SLOTS_ARG) < 1)) throw new Error('--slots-barrido inválido: ' + SLOTS_ARG);
if (D1 >= EXAMEN) throw new Error(`D1 (${D1}) debe ser anterior al examen (${EXAMEN})`);
if (PRETEST && ORDEN_ARG) throw new Error('--pretest y --orden-base son excluyentes (el pre-test re-calcula el orden)');
// v6.00: un escenario que no es el de _fechas_v6.json solo se genera EN SECO (--out): nunca pisa el SQL versionado.
const ESCENARIO_JSON = D1 === F6.encaps.intensiva_desde && EXAMEN === F6.encaps.examen && BASE === F6.f1.inicio && NUCLEO_HASTA === F6.encaps.nucleo_hasta;
if (!ESCENARIO_JSON && !OUT_ARG) throw new Error(`escenario ≠ _fechas_v6.json (D1 ${D1} · EXAMEN ${EXAMEN} · base ${BASE} · núcleo ${NUCLEO_HASTA}): pásale --out <ruta> (prueba en seco) o edita _fechas_v6.json`);

// ── calendario: L-V sin SKIP_V6 (+ Jueves/Viernes Santo del año del examen) ──
function pascua(y) { // Meeus/Jones/Butcher
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31),
    da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(y, mo - 1, da));
}
const iso = (d) => d.toISOString().slice(0, 10);
const fromISO = (s) => new Date(s + 'T12:00:00Z');
const addDays = (s, n) => { const d = fromISO(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dowDe = (s) => fromISO(s).getUTCDay();
const lunesDe = (s) => addDays(s, dowDe(s) === 0 ? -6 : 1 - dowDe(s));
const SKIP_INT = new Set(F6.skip); // v6.00: SKIP_V6 (25-dic, 31-dic, 1-ene, Jueves y Viernes Santo 2027)
{ const p = pascua(fromISO(EXAMEN).getUTCFullYear()); SKIP_INT.add(addDays(iso(p), -3)); SKIP_INT.add(addDays(iso(p), -2)); }
const habiles = (desde, hasta) => V6.habLV(desde, hasta, SKIP_INT).map((fecha) => ({ fecha, dow: dowDe(fecha) }));
const fCorta = (s) => `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][dowDe(s)]} ${+s.slice(8)}-${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+s.slice(5, 7) - 1]}`;
const fDia = (s) => fCorta(s).split(' ')[1]; // «4-ene»

const plan = habiles(D1, addDays(EXAMEN, -1));
if (plan.length < 10) throw new Error('la intensiva necesita ≥ 10 hábiles entre D1 y D-1 (S1 + cola)');
const N = plan.length;
// v6.10 (17-nov-2026): + los días de FIN DE SEMANA en que la ENCAPS 16:15 recupera un día perdido (corrida_s1.extra con encaps; v6.10: dom 29-nov = dia 9)
const EXTRA_MANT = [...(ciclo.EXTRA_ENCAPS || [])].filter((f) => f >= BASE && f < D1).sort();
const offset = habiles(BASE, addDays(D1, -1)).length + EXTRA_MANT.length; // días ya numerados por el mantenimiento (v6.02: 52 = D1-D52 de F1 · v6.01: 57 · v6.00: 60 = D1-D60 · v6.10: 30 + jue 31-dic + dom 29-nov = 32)
// v6.09 (16-nov-2026): + los L-V HÁBILES de la transición (no SKIP; v6.09: jue 31-dic, que recupera el lun 16-nov) son también filas del mantenimiento
//   (dia 32) → la intensiva empieza en el dia f1.dias + HAB_TRANS_N + 1 (= 33, como en la v6.08) y el desfase del carril B es Σ perdidos − HAB_TRANS_N
const HAB_TRANS_N = habiles(F6.transicion.desde, F6.transicion.hasta).length;
const ULT_MANT = [habiles(BASE, addDays(D1, -1)).at(-1).fecha, ...EXTRA_MANT].sort().at(-1); // último día del mantenimiento (v6.10c: sáb 2-ene, el fin de semana que recupera · v6.09: jue 31-dic; hasta la v6.08 = f1.fin)
if (ESCENARIO_JSON && offset !== F6.f1.dias + HAB_TRANS_N + EXTRA_MANT.length) throw new Error(`offset ${offset} ≠ f1.dias ${F6.f1.dias} + ${HAB_TRANS_N} hábil(es) de la transición + ${EXTRA_MANT.length} fin(es) de semana de corrida_s1.extra: la intensiva debe empezar en el dia ${F6.f1.dias + HAB_TRANS_N + EXTRA_MANT.length + 1}`);
if (plan[N - 1].fecha !== V6.ultimoHabilAntes(EXAMEN, SKIP_INT)) throw new Error('el último hábil del plan no es el D-1 hábil del examen');
{
  const pas = iso(pascua(fromISO(EXAMEN).getUTCFullYear())), dowEx = dowDe(EXAMEN);
  if (SKIP_INT.has(EXAMEN) || EXAMEN === pas) throw new Error(`EXAMEN ${EXAMEN} cae en Semana Santa (Jue ${addDays(pas, -3)} · Vie ${addDays(pas, -2)} · Pascua ${pas}): fecha imposible`);
  if (dowEx !== 0) console.warn(`⚠ EXAMEN ${EXAMEN} no es domingo (${WD[dowEx]}): los 6/6 ENCAPS previos fueron en domingo → la cola (dress jue · medio día vie) se ancla igual a los 5 hábiles previos`);
  if (!F6.encaps.escenarios.includes(EXAMEN)) console.warn(`⚠ EXAMEN ${EXAMEN} no está entre los escenarios de §A5 (${F6.encaps.escenarios.join(', ')})`);
}

// ── labels desde encapsCobertura.ts (NO se inventan) ──
const cobSrc = fs.readFileSync(path.join(ROOT, 'src/lib/encapsCobertura.ts'), 'utf8');
function temaInfo(code) {
  let i = cobSrc.indexOf(`"${code}": {`);
  if (i < 0) i = cobSrc.indexOf(`"${code}+`);
  if (i < 0) { const m = cobSrc.match(new RegExp(`"[IV]+-\\d+\\+${code.replace(/[-+]/g, '\\$&')}": \\{`)); if (m) i = m.index; }
  if (i < 0) return { label: code, tier: 'MEDIA', found: false };
  const seg = cobSrc.slice(i, i + 4000);
  const tier = (seg.match(/"tier":\s*"([^"]+)"/) || [])[1] || 'MEDIA';
  const tem = (seg.match(/"temario":\s*\[\s*"([^"]+)"/) || [])[1] || code;
  let label = tem.split('(')[0].trim();
  if (label.length > 70) label = label.slice(0, 67) + '…';
  return { label, tier: tier.replace('Í', 'I'), found: true };
}
// código v3 (p.ej. 'IV-1+IV-2') → código de siembra (columna codigo) + paraguas
const SIEMBRA = { 'IV-1+IV-2': ['IV-1', ['IV-2']], 'IV-6+IV-7': ['IV-6', ['IV-7']], 'V-MED': ['V-7', ['V-10']], 'V-7+V-10': ['V-7', ['V-10']],
  'I-5+I-6': ['I-5', ['I-6']], 'I-11+I-12': ['I-11', ['I-12']], 'III-1/III-2': ['III-1', ['III-2']], 'V-RRHH': ['V-3', null] };
const siembraDe = (c) => SIEMBRA[c] || [c, null];
const normV3 = (c) => (c === 'IV' || c === 'IV-1+2' ? 'IV-1+IV-2' : c === 'IV-6+7' ? 'IV-6+IV-7' : c);
// ¿el slot (código v3) choca con el código del carril B de ese día? (mismo código de siembra o su paraguas: IV ↔ IV-1/IV-2, V-MED ↔ V-7…)
const choca = (cv3, cb) => { if (!cv3 || !cb) return false; const [cs, par] = siembraDe(normV3(cv3)); return cs === cb || (par || []).includes(cb); };

// ── LOOP v6 (horas definitivas F2; el 16:15 CARRIL B NO va aquí: lo añade la app si existe extra.carril_b) ──
const LOOP = [
  { h: '05:00', seg: 'Anki ENCAPS::Cifras', min: 15 },
  { h: '07:15', seg: 'Repaso espaciado D-1 / D-7 / D-21 (preguntas de los códigos de esos días)', min: 60 },
  { h: '08:15', seg: 'PRE-TEST 10Q CIEGAS del sub-eje del día (sin clave hasta responder)', min: 45 },
  { h: '09:00', seg: 'DEEP PRIME del sub-eje: norma/NTS + cifras', min: 120 },
  { h: '11:00', seg: 'CONSOLIDACIÓN 30Q (60 % hoy · 40 % previos, ≥40 % recall directo) + cierre', min: 60 },
  { h: '12:00', seg: 'Registro (cierre): _registro_resoluciones.json + fallos OLVIDO → tarjeta esa tarde', min: 15 },
  { h: '18:00', seg: 'EVALUACIÓN MODO EXAMEN 20Q · 72 s/Q = 10 del sub-eje del día + 10 de sub-ejes de hace 7-21 días · solución al final', min: 45 },
];
const NOTA_HORAS = 'v6.00: horas definitivas F2';
// v6.08 (14-nov-2026): MAÑANAS ENCAPS de F1 que no cupieron en F1 y van a la SEMANA 1 de la intensiva (src/lib/encapsManana.ts, con diaExtra; v6.08: el
//   mar 5-ene, la hoja de reglas del trimestre + 60Q cronometradas, en lugar del CALENTAMIENTO I-3 — I-3 conserva sus slots de barrido). La fila de ese
//   día lleva esa mañana en extra.loop (las franjas de su guía, 07:15-12:00, + el Anki de las 05:00), SIN el segmento de las 18:00: las 18:00 son las de la
//   mañana de F1 («cifras, normas y flashcards», solo en el Home). Requiere encapsManana.ts al día (node DATA/_scripts/gen_encaps_manana.js antes).
const { cargarModuloTS } = require('./usmle/cargar_ts');
const EMx = cargarModuloTS(path.join('src', 'lib', 'encapsManana.ts'));
const MANANA_F1 = {};
for (const f of EMx.ENCAPS_MANANA_FECHAS.filter((x) => x >= (INI_ENC || D1) && x <= addDays(EXAMEN, -1))) {
  const am = EMx.encapsMananaDe(f), gs = EMx.guiaEncapsMananaDe(f);
  if (!am || !am.diaExtra || !gs.length) throw new Error(`encapsManana.ts: la mañana ENCAPS del ${f} cae en la intensiva sin diaExtra o sin guía (regenera con gen_encaps_manana.js)`);
  let t = '07:15';
  const segs = gs.map((g) => {
    const [ini, fin] = String(g.franja).split('–');
    if (ini !== t) throw new Error(`encapsManana.ts ${f}: hueco o solape en ${g.franja}`);
    t = fin;
    const seg = g.titulo === 'Pausa' ? 'Pausa' : `MAÑANA ${am.n}/${am.de} DE F1 · ${g.titulo.replace(/^ENCAPS · mañana \d+\/\d+ · /, '')}${/^ENCAPS · mañana \d+\/\d+ · BANQUEO/.test(g.titulo) ? ' · evaluación modo examen (72 s/Q)' : ''}`;
    return { h: ini, seg, min: g.totalMin };
  });
  if (t !== '12:00') throw new Error(`encapsManana.ts ${f}: la mañana no termina a las 12:00 (${t})`);
  MANANA_F1[f] = { am, segs };
}
// v6.10x (dom 22-nov-2026 · orden de Joseph: «que se cumpla toda la programación, que no se omita nada»): el CALENTAMIENTO que sustituye una mañana de F1
//   con _meta.dias_extra[].calentamiento_domingo (DATA/ENCAPS/_encaps_manana_v607.json; v6.10x: el V-2 del mié 6-ene, que la v6.10w dejó sin sitio) va
//   ENTERO al DOMINGO SIGUIENTE (el primero de F2: sin ENCAPS de F1), a hora fija desde `inicio` (07:15, tras la rutina), con el almuerzo libre y nada
//   después de las 17:00: sus segmentos del LOOP (sin el Anki de las 05:00, que se queda en el bloque Anki de su día) seguidos; el que pisaría el almuerzo
//   empieza al acabar este. Va en la fila de ese día (extra.manana_f1.calentamiento_domingo: fecha · codigo · subtema · loop · repaso), que gen_encaps_manana.js
//   lee para el bloque fijo del domingo (encaps-dom). REPASOS: el domingo cuenta como la sesión justo anterior al hábil siguiente → su repaso es el de ese
//   hábil (repasoDe) y entra en el historial con el índice del hábil anterior (D-1 del lunes siguiente · D-7 · D-21 por la regla de siempre). Se lee el
//   JSON (no encapsManana.ts) para que el orden de generación no sea circular: este script → _encaps_intensivo_2027.sql → gen_encaps_manana.js.
const JM = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA', 'ENCAPS', '_encaps_manana_v607.json'), 'utf8'));
const CAL_DOM_CFG = Object.fromEntries(((JM._meta || {}).dias_extra || []).filter((x) => x.calentamiento_domingo).map((x) => [x.fecha, x.calentamiento_domingo]));
const aMinI = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const hhmmI = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
// v6.11 fase 2 (lun 23-nov): el primer domingo posterior SIN otro calentamiento (uno por domingo): la mañana 21/21 del jue 7-ene sustituye al II-3, que va al
//   dom 17-ene porque el dom 10 ya lleva el V-2 del mié 6
const domingoTras = (f) => { let d = addDays(f, 1); while (dowDe(d) !== 0 || CAL_DOM.some((c) => c.fecha === d)) d = addDays(d, 1); return d; };
function loopDomingo(f, cfg) {
  if (!/^\d\d:\d\d$/.test(cfg.inicio || '') || !Array.isArray(cfg.almuerzo) || cfg.almuerzo.length !== 2 || !cfg.almuerzo.every((h) => /^\d\d:\d\d$/.test(h))) throw new Error(`_encaps_manana_v607.json dias_extra ${f}: calentamiento_domingo sin inicio (HH:MM) o almuerzo [ini, fin]`);
  const [a0, a1] = cfg.almuerzo.map(aMinI);
  let t = aMinI(cfg.inicio);
  const out = LOOP.slice(1).map((s) => { if (t < a1 && t + s.min > a0) t = a1; const x = { h: hhmmI(t), seg: s.seg, min: s.min }; t += s.min; return x; });
  const ini = aMinI(out[0].h);
  if (ini < aMinI('05:00') || (ini < aMinI('07:15') && t > aMinI('05:45'))) throw new Error(`calentamiento al domingo (${f}): empieza a las ${out[0].h}: antes de las 05:00 o pisa la rutina de 05:45-07:15`);
  if (t > aMinI('17:00')) throw new Error(`calentamiento al domingo (${f}): termina a las ${hhmmI(t)}, después de las 17:00 (baile)`);
  return { loop: out, ini: out[0].h, fin: hhmmI(t), almuerzo: cfg.almuerzo };
}
const CAL_DOM = []; // { fecha (domingo), de (día extra), codigo, host (extra.manana_f1 de la fila), hecho }
const NOTA_PROFUNDA = 'pasada profunda solo para sub-ejes < 70 % en su D+21';

// ── simulacros 100Q del núcleo (v6.00: orden §C3 · #1 2025-II · #4 2024-II · #7 2025-I ancla tardía · 2026-I reservado al dress) ──
// v6.10h (mié 18-nov-2026 · regla de Joseph: TODA pregunta de evaluación es REAL, de un banco real con su fuente; nada «propio», «espejo» ni generado):
//   los SIM «propio #1/#2/#3» (y el fallback «--sim100 propio» de los SIM 2, 5, 9, 10, del dress y de los SIM de reserva) pasan a SIMULACROS REALES con
//   clave (DATA/ENCAPS_SIMULACROS_INVENTARIO.md + FASE_INTENSIVA_2027-I.md §4): Theomed curso 37 «SIMULACROS MEDICINA» (Examen TIPO A · TIPO A(2) ·
//   simulacros 15/05 · 29-MAY · 12-JUN), Theomed curso 105 «SIMULACROS MEDICINA 2027» (el ciclo en curso; los de F1 van los domingos), QX · Simulacros
//   Virtuales y DR LOPEZ / Villamedic (📝 Simulacros del Drive). El fallback es SIEMPRE otro simulacro real o, si no queda ninguno, un examen oficial ya
//   hecho en RE-TEST (runner --sim100 <proceso>). Los exámenes oficiales siguen: 2025-II = SIM 1 · 2024-II = SIM 4 · 2025-I = SIM 7 · 2026-I = dress ·
//   2026-II = pre-test del vie 8-ene (las formas B de 2024-II y 2025-I son el mismo examen barajado: no cuentan como simulacro nuevo).
let SIMS = [
  { label: 'SIM 100Q · examen real 2025-II (clave oficial extraída de los resaltados, BANCO_PROPIO/_examenes_reales_2024-2A_2026-1.json)', fuente: 'exams_txt/2025-2.txt · runner gen_encaps_minisim.js --sim100 2025-2', clave: 'oficial' },
  { label: 'SIM 100Q · Theomed curso 37 «SIMULACROS MEDICINA» · Examen TIPO A (quiz 7934); si no abre, el QX · Simulacro Virtual N°01', fuente: 'Theomed curso 37 · quiz 7934 · respaldo: QX · Simulacros Virtuales (N°01)', clave: 'plataforma' },
  { label: 'SIM 100Q · QX · Simulacro Virtual (el primero de la serie que no hayas hecho); si no abre, Theomed curso 37 · Simulacro 15/05 (quiz 20244)', fuente: 'QX · Simulacros Virtuales · respaldo: Theomed curso 37 · quiz 20244', clave: 'plataforma' },
  { label: 'SIM 100Q · examen real 2024-II (forma A; clave oficial)', fuente: 'exams_txt/2024-2A.txt · runner --sim100 2024-2A', clave: 'oficial' },
  { label: 'SIM 100Q · Theomed curso 37 · Examen TIPO A(2) (quiz 7937); si no abre, el siguiente QX · Simulacro Virtual que no hayas hecho', fuente: 'Theomed curso 37 · quiz 7937 · respaldo: QX · Simulacros Virtuales', clave: 'plataforma' },
  { label: 'SIM 100Q · Theomed curso 105: el simulacro con ranking más reciente que no hayas hecho; si no hay, Theomed curso 37 · Simulacro 29-MAY (quiz 4242)', fuente: 'Theomed curso 105 «SIMULACROS MEDICINA 2027» · respaldo: Theomed curso 37 · quiz 4242', clave: 'plataforma' },
  { label: 'SIM 100Q · examen real 2025-I (forma A; clave oficial) · ANCLA TARDÍA', fuente: 'exams_txt/2025-1A.txt · runner --sim100 2025-1A', clave: 'oficial' },
  { label: 'SIM 100Q · QX · Simulacro Virtual (el siguiente de la serie que no hayas hecho); si no abre, Theomed curso 37 · Simulacro 12-JUN (quiz 4442)', fuente: 'QX · Simulacros Virtuales · respaldo: Theomed curso 37 · quiz 4442', clave: 'plataforma' },
];
if (INI_ENC) SIMS = [0, 3, 1, 5, 6, 2, 4, 7].map((k) => SIMS[k]); // v7.03 (plan): 29-ene 2025-II · 5-feb 2024-II · 12-feb TIPO A · 19-feb Theomed 105 · 26-feb 2025-I · quincena: QX · TIPO A(2) · QX
if (SIMS_ARG) SIMS = JSON.parse(fs.readFileSync(path.resolve(SIMS_ARG), 'utf8'));
// v6.07: la QUINCENA FINAL suma SIM 100Q (lun · mié · vie 1-5 mar): primero los de SIMS que el núcleo de 7 semanas ya no usa (v6.07: #8)
// y después estos (#9, #10). Material de academias: se usa en su carpeta del Drive, nunca se copia al repo (repo público).
const SIMS_QUINCENA = [
  { label: 'SIM 100Q · DR LOPEZ · 📝 Simulacros (Drive): uno con clave que no hayas visto; si no queda, Villamedic (su carpeta del Drive) o un QX · Simulacro Virtual no hecho', fuente: 'Drive de academias (DR LOPEZ · Villamedic; no se copia al repo) · respaldo: QX · Simulacros Virtuales', clave: 'academia (verificar contra la norma vigente)' },
  { label: 'SIM 100Q · Theomed curso 105: el último simulacro publicado (o uno antiguo que no hayas hecho); si no hay ninguno, el examen real 2025-II en RE-TEST', fuente: 'Theomed curso 105 «SIMULACROS MEDICINA 2027» · respaldo: examen oficial 2025-II en re-test (runner --sim100 2025-2)', clave: 'plataforma' },
];
// v6.10h: SIM de RESERVA (solo si la convocatoria alarga la intensiva y faltan simulacros en las listas): uno real con clave que no hayas hecho; nunca «propio»
const simReserva = (cuando) => ({ label: `SIM 100Q · ${cuando} · simulacro real con clave que no hayas hecho (Theomed curso 105 · QX · Simulacros Virtuales · DR LOPEZ · Villamedic); si no queda ninguno, un examen oficial ya hecho, en RE-TEST`, fuente: 'Theomed curso 105 / curso 37 · QX · Simulacros Virtuales · Drive de academias · respaldo: examen oficial en re-test (runner --sim100 <proceso>)', clave: 'plataforma u oficial' });
// §C3: 07:15 salvo los SIM a la hora del examen = 11:00 (v6.00-v6.06: #7 y #8 = los 2 últimos viernes del núcleo · v6.07: por FECHA = SIM_11, los 2
// últimos del núcleo —vie 19 y vie 26-feb, = rutinaGuia.SIM_F2_11— + los de la quincena final); el dress siempre 11:00
const horaSim = (fecha, s) => (s && s.hora) || (SIM_11.has(fecha) ? '11:00' : '07:15');

// ── carril B: export de las filas MANTENIMIENTO 61-92 de v5.20 (OBLIGATORIO) ──
if (!fs.existsSync(CARRIL_B)) throw new Error(`--carril-b: no existe ${CARRIL_B} (es obligatorio en TODAS las ejecuciones: sin él el carril B desaparecería)`);
const cbJson = JSON.parse(fs.readFileSync(CARRIL_B, 'utf8'));
const cbFilas = Array.isArray(cbJson) ? cbJson : cbJson.filas;
if (!Array.isArray(cbFilas) || !cbFilas.length) throw new Error('--carril-b: sin filas');
const cbPorFecha = {};
for (const r of cbFilas) {
  if (r.examen !== 'ENCAPS' || r.modo !== 'MANTENIMIENTO' || !ISO_RE.test(r.fecha)) throw new Error(`--carril-b: fila inválida dia ${r.dia}`);
  if (cbPorFecha[r.fecha]) throw new Error(`--carril-b: fecha repetida ${r.fecha}`);
  cbPorFecha[r.fecha] = r;
}
const cbUltima = cbFilas.map((r) => r.fecha).sort().at(-1);
let cbCodigoDe = (fecha) => { const r = cbPorFecha[fecha]; return r && r.tipo === 'banqueo1h' ? r.codigo : null; }; // v6.01: let (se amplía con los pendientes F1)
// v6.01: desfase entre la etiqueta de origen (dia_mant 61-92 de v5.20) y el dia de la intensiva = Σ hábiles perdidos por corrimientos
// (v6.00: 0 → dia_mant = dia · v6.01: 3 → dia_mant 61 = dia 58 · v6.02: 8 → dia_mant 61 = dia 53). La fila se casa por FECHA; el desfase solo se comprueba.
const DESFASE_CB = ESCENARIO_JSON ? PERDIDOS - HAB_TRANS_N - EXTRA_MANT.length : null; // v6.09: − los hábiles de la transición que recuperan días perdidos (jue 31-dic) · v6.10: − los fines de semana que recuperan (dom 29-nov)

// ── v6.01: pendientes F1 (_pendientes_f1.json, lo escribe gen_encaps_mantenimiento_2027.js --pendientes-de) ──
// filas tipo 'banqueo1h' (instancia del ciclo) o 'mini_sim' (mini-sim 25Q con su receta en extra). NADA se descarta: ningún «absorbido».
let pendF1 = [], pendF1Meta = [], pendF1Doc = null;
if (PENDIENTES_F1) {
  pendF1Doc = JSON.parse(fs.readFileSync(PENDIENTES_F1, 'utf8'));
  pendF1 = (pendF1Doc.filas || []).slice();
  pendF1Meta = (pendF1Doc._meta && pendF1Doc._meta.corrimientos) || [];
  if ((pendF1Doc.minisims_absorbidos || []).length) throw new Error(`--pendientes-f1: ${pendF1Doc.minisims_absorbidos.length} mini-sim(s) en minisims_absorbidos: PROHIBIDO descartar (regla de Joseph, 10-oct) → regenera _pendientes_f1.json con gen_encaps_mantenimiento_2027.js --pendientes-de (el mini-sim va a filas con tipo 'mini_sim')`);
  for (const r of pendF1) {
    if (r.tipo === 'banqueo1h') { if (!r.codigo || !r.extra || r.extra.instancia == null) throw new Error(`--pendientes-f1: fila banqueo1h inválida (dia_mant ${r.dia_mant})`); }
    else if (r.tipo === 'mini_sim') { const e = r.extra || {}; if (r.codigo || e.tipo !== 'mini_sim' || !e.receta || !e.seg_por_q || !Array.isArray(e.cola_larga) || !e.cola_larga.length) throw new Error(`--pendientes-f1: mini-sim sin su receta íntegra (dia_mant ${r.dia_mant}: extra.receta / seg_por_q / cola_larga)`); }
    else throw new Error(`--pendientes-f1: tipo desconocido ${r.tipo} (dia_mant ${r.dia_mant})`);
  }
  // orden: por corrimiento; dentro, primero las banqueo1h y después los mini-sims (un mini-sim no desplaza a las instancias ya colocadas);
  // y por el dia de origen (lo más temprano se repone primero)
  const rangoTipo = (t) => (t === 'banqueo1h' ? 0 : 1);
  pendF1.sort((a, b) => String(a.corrimiento).localeCompare(String(b.corrimiento)) || rangoTipo(a.tipo) - rangoTipo(b.tipo) || a.dia_mant - b.dia_mant);
}
const pendF1Cola = pendF1.slice(); // se consumen en los primeros días de reposición

// ── estructura por fecha: S1 · núcleo · módulos · cola ──
const COLA = plan.slice(-5).map((p) => p.fecha);                         // D-5 … D-1
if (COLA[0] <= NUCLEO_HASTA) throw new Error(`la cola (${COLA[0]} → ${COLA[4]}) se solapa con el núcleo (→ ${NUCLEO_HASTA}): examen demasiado temprano para el esqueleto v6`);
const LUNES_D1 = lunesDe(D1);
const semana = (fecha) => Math.floor((fromISO(fecha) - fromISO(LUNES_D1)) / (7 * 864e5)); // 0 = S1
const S1 = plan.filter((p) => semana(p.fecha) === 0).map((p) => p.fecha);
const PRETEST_FECHA = INI_ENC ? F6.encaps.pretest : S1.find((s) => dowDe(s) === 5) || S1.at(-1); // v7.03: el vie de la 1.ª semana de ENCAPS (22-ene) ·          // vie de S1 (si no es hábil, último hábil de S1)
for (const f of Object.keys(MANANA_F1)) if (!S1.includes(f) || f === S1[0] || f === PRETEST_FECHA) throw new Error(`encapsManana.ts: la mañana de F1 del ${f} no cae en un día de calentamiento de la semana 1 de la intensiva (${S1.join(', ')})`); // v6.08
if (ESCENARIO_JSON && PRETEST_FECHA !== F6.encaps.pretest) throw new Error(`pre-test ${PRETEST_FECHA} ≠ encaps.pretest ${F6.encaps.pretest}`);
const NUCLEO = plan.filter((p) => semana(p.fecha) >= 1 && p.fecha <= NUCLEO_HASTA).map((p) => p.fecha);
const ultimoHabilSemana = (s, dentro) => dentro.filter((x) => lunesDe(x) === lunesDe(s)).at(-1);
const CIERRE_SEM = NUCLEO.filter((s) => s === ultimoHabilSemana(s, NUCLEO));
const SIM_NUCLEO = CIERRE_SEM.filter((s) => s !== PRETEST_FECHA);   // v7.03: el del pre-test no es SIM · §C3: último hábil de cada semana (= viernes)
const SLOTS_BARRIDO = NUCLEO.filter((s) => !CIERRE_SEM.includes(s));
const SLOTS = SLOTS_ARG != null ? Number(SLOTS_ARG) : SLOTS_BARRIDO.length; // v6.07: derivado del núcleo (antes '32' fijo)
if (SLOTS_BARRIDO.length !== SLOTS) throw new Error(`el núcleo (${NUCLEO[0]} → ${NUCLEO_HASTA}) tiene ${SLOTS_BARRIDO.length} slots lun-jue de barrido y se pidieron ${SLOTS} (--slots-barrido)`);
const MODULOS = plan.filter((p) => p.fecha > NUCLEO_HASTA && !COLA.includes(p.fecha)).map((p) => p.fecha);
// v6.07: QUINCENA FINAL = los hábiles entre el núcleo y la cola que caen en los 14 días previos al examen (v6.07: lun 1 → vie 5-mar; con la cola
// lun 8 → vie 12-mar = «1-12 mar: simulacros y repaso», PLAN_PRIMER_PUESTO_2027-I §1/§9). Sin material nuevo: lun · mié · vie (y el último hábil de
// la semana) = SIM 100Q a las 11:00 (la hora del examen) y mar · jue = REPASO (tipo repaso_final: corrección a fondo del SIM de ayer, errores del
// registro, cifras, mapas en blanco). El 16:15 de esos días sigue: lun-jue = días de reposición del carril B (los pendientes F1 conservan su fecha)
// y el viernes con SIM, si hace falta, es el CARRIL VIERNES (abajo). Los hábiles anteriores a la quincena (examen > 14-mar) son MÓDULOS DE EXTENSIÓN.
const QUINCENA_DESDE = addDays(EXAMEN, -13);
const QUINCENA = MODULOS.filter((f) => f >= QUINCENA_DESDE);
const QUINCENA_SIMS = QUINCENA.filter((f) => [1, 3, 5].includes(dowDe(f)) || f === ultimoHabilSemana(f, QUINCENA));
const MODULOS_EXT = MODULOS.filter((f) => !QUINCENA.includes(f));
const MOD_ROLES = ['profunda1', 'profunda2', 'rebote', 'vigilancia'];       // orden de llenado del módulo (parcial: el último hábil = sim100)
const semanasModulo = [...new Set(MODULOS_EXT.map(lunesDe))];
// v6.07: SIM 100Q a las 11:00 = los 2 últimos del núcleo (= rutinaGuia.SIM_F2_11: nucleo_hasta y nucleo_hasta − 7) + los de la quincena final
const SIM_11 = new Set([...SIM_NUCLEO.slice(-2), ...QUINCENA_SIMS]);
const REGLA_QUINCENA = `contenido cerrado el ${fCorta(NUCLEO_HASTA)} («listo» el ${fCorta(addDays(NUCLEO_HASTA, 2))}); del ${fCorta(QUINCENA[0] || COLA[0])} al ${fCorta(COLA[4])} solo simulacros 100Q (11:00-13:00, la hora del examen) y repaso: errores del registro, cifras y mapas en blanco; el 16:15 sigue con los pendientes F1 que tienen fecha`;
// v6.01: días de REPOSICIÓN del carril B (misma regla que el bucle de siembra: lun-jue tras la última fila 61-92 hasta el D-3, sin SIM /
// pre-test / dress / medio día) → los primeros reciben los PENDIENTES F1, en orden. Se calcula ANTES del orden del barrido para que la
// restricción «código del slot ≠ código del carril B» también vea el código del pendiente.
const esSimFecha = (f) => SIM_NUCLEO.includes(f) || QUINCENA_SIMS.includes(f) || (MODULOS_EXT.includes(f) && f === ultimoHabilSemana(f, MODULOS_EXT));
// v6.07: los SIM 100Q lun / mié de la QUINCENA FINAL (11:00-13:00) SÍ conservan el 16:15 del carril B: así los pendientes F1 de esos días
// (lun 1-mar V-7 #3 · mié 3-mar I-3 #6) siguen en su fecha (antes eran días de barrido)
const REPO_FECHAS = plan.filter((p) => p.fecha > cbUltima && p.fecha <= COLA[2] && p.dow >= 1 && p.dow <= 4 && !cbPorFecha[p.fecha]
  && (!esSimFecha(p.fecha) || QUINCENA_SIMS.includes(p.fecha)) && p.fecha !== PRETEST_FECHA && !COLA.slice(3).includes(p.fecha)).map((p) => p.fecha);
// v6.06: CARRIL SÁBADO = sábados de la intensiva (el del viernes de plan de cada semana; el sábado no puede ser protegido ni SKIP ni el del
// examen) → reciben, en orden, los pendientes F1 que ya no caben en REPO_FECHAS. La fila host es la del VIERNES anterior (PK (examen, dia)).
const PROTEGIDOS_V6 = new Set((F6.protegidos || []).map((p) => p.fecha));
const SAB_FECHAS = plan.filter((p) => p.dow === 5).map((p) => ({ fecha: addDays(p.fecha, 1), host: p.fecha }))
  .filter((s) => s.fecha < EXAMEN && !PROTEGIDOS_V6.has(s.fecha) && !SKIP_INT.has(s.fecha));
// v6.07: CARRIL VIERNES = el 16:15 del VIERNES de la quincena final (tras el SIM 100Q de las 11:00; en el núcleo el viernes sigue sin carril B).
// Con los 13 días lun-jue llenos, los pendientes que no caben van, EN ORDEN y por FECHA, a la lista de desborde = sábados + viernes de la quincena
// (v6.07: sáb 9-ene … sáb 27-feb · VIE 5-MAR 16:15 · sáb 6-mar): los de v6.06 conservan sus sábados; un mini-sim nunca va al viernes (el SIM 100Q
// del viernes ya usa sim_n = dia y serían 125Q en un día).
const VIE_QUINCENA = QUINCENA_SIMS.filter((f) => dowDe(f) === 5 && f > cbUltima && f <= COLA[2]);
// v6.08 (14-nov-2026): el CARRIL VIERNES se abre también en el NÚCLEO: el 16:15 de los viernes con el SIM 100Q a las 07:15 y del PRE-TEST 2026-II
// (vie 8, 15, 22, 29-ene, 5 y 12-feb), tras su corrección de 09:30-12:00 (hasta la v6.07 esas franjas quedaban vacías). Los SIM de las 11:00 del núcleo
// (vie 19 y 26-feb) no: su corrección va a las 16:15.
const VIE_NUCLEO = plan.filter((p) => p.dow === 5 && (p.fecha === PRETEST_FECHA || (INI_ENC && p.fecha < INI_ENC) || (SIM_NUCLEO.includes(p.fecha) && !SIM_11.has(p.fecha)))).map((p) => p.fecha);
const VIE_DESBORDE = [...new Set([...VIE_NUCLEO, ...VIE_QUINCENA])].sort();
const horaSimVie = (f) => (f === PRETEST_FECHA ? '07:15' : horaSim(f, null)); // hora del SIM / pre-test del viernes (textos del carril VIERNES)
const DESBORDE = [...SAB_FECHAS.map((x) => ({ ...x, carril: 'sab' })), ...VIE_DESBORDE.map((f) => ({ fecha: f, host: f, carril: 'vie' }))]
  .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
// v7.00 (28-nov-2026): CARRIL DOMINGO = los domingos de la intensiva (host = el viernes de plan anterior, como el sábado; nunca protegido, SKIP ni el del examen):
//   van DETRÁS de la lista de desborde (sábados + viernes, por fecha), así solo los usa lo que ya no cabe allí (v7.00: 7 de los 9 pendientes de la F1 v6.12)
//   y los pendientes de corrimientos anteriores conservan sus fechas. Admite banqueo1h y mini-sims (sim_n 2000 + dia del viernes host).
const DOM_FECHAS = plan.filter((p) => p.dow === 5).map((p) => ({ fecha: addDays(p.fecha, 2), host: p.fecha }))
  .filter((s) => s.fecha < EXAMEN && !PROTEGIDOS_V6.has(s.fecha) && !SKIP_INT.has(s.fecha));
const DESBORDE_DOM = DOM_FECHAS.map((x) => ({ ...x, carril: 'dom' }));
const DESBORDE_ALL = [...DESBORDE, ...DESBORDE_DOM];
// v6.07 (fix rev. e5fd4bd #2): un MINI-SIM pendiente nunca va a un SIM 100Q lun / mié de la QUINCENA (REPO_FECHAS los incluye para que sus
// banqueo1h sigan en fecha): serían 125Q en un día y sim_n repetido (el mini-sim usa sim_n = dia, como el SIM). Con el examen el 21-mar o el
// 11-abr el mini-sim de la v6.05 caía en mié 10-mar (dia 85) / mié 31-mar (dia 98) y el generador abortaba («sim_n repetidos»). Reparto por día
// de reposición, en orden: el PRIMER pendiente de la cola que ese día admite (un SIM de la quincena solo admite banqueo1h); el mini-sim espera al
// siguiente día de reposición sin SIM o, si no queda, al desborde (sábados). Si en un SIM solo quedan mini-sims, ese día se queda con la regla
// genérica (REPO_SIN_PEND). Con el examen 14-mar ningún mini-sim cae en un SIM: el reparto es el de antes (pendiente k → día k).
const admitePend = (f, p) => p.tipo !== 'mini_sim' || !QUINCENA_SIMS.includes(f);
const PEND_POR_FECHA = {}, REPO_SIN_PEND = [];
const colaPendLJ = pendF1Cola.slice();
for (const f of REPO_FECHAS) {
  if (!colaPendLJ.length) break;
  const k = colaPendLJ.findIndex((p) => admitePend(f, p));
  if (k < 0) { REPO_SIN_PEND.push(f); continue; }
  PEND_POR_FECHA[f] = colaPendLJ.splice(k, 1)[0];
}
const REPO_OCUPABLES = REPO_FECHAS.filter((f) => !REPO_SIN_PEND.includes(f)); // días de reposición lun-jue que pueden llevar un pendiente
const pendSab = colaPendLJ;
// v6.08 (14-nov-2026): RE-FLUJO POR FECHA del desborde (hasta la v6.07: pendiente k → hueco k de la lista, y un mini-sim que caía en viernes abortaba).
//   Los huecos se recorren por fecha y cada uno recibe el PRIMER pendiente de la cola (FIFO: corrimiento → banqueo1h → mini-sim → dia_mant) que admite:
//   un VIERNES solo admite banqueo1h (el SIM 100Q / pre-test ya usa sim_n = dia y serían 125Q en un día); un SÁBADO admite cualquiera, pero si los
//   sábados que quedan (ese incluido) son justos para los mini-sims que faltan, toma el primer mini-sim. Se usan los PRIMEROS huecos que hagan falta
//   (compactación: K = el menor prefijo de la lista en el que caben todos), así los que quedan libres son los últimos (v6.08: el sáb 6-mar).
function repartirDesborde(huecos, cola0) {
  const cola = cola0.slice(), out = [];
  huecos.forEach((h, k) => {
    if (!cola.length) return;
    const nMs = cola.filter((p) => p.tipo === 'mini_sim').length;
    const sabRestantes = huecos.slice(k).filter((x) => x.carril === 'sab').length;
    const j = h.carril === 'sab' && nMs && sabRestantes <= nMs ? cola.findIndex((p) => p.tipo === 'mini_sim') : cola.findIndex((p) => h.carril === 'sab' || h.carril === 'dom' || p.tipo !== 'mini_sim'); // v7.00: el domingo admite mini-sims
    if (j >= 0) out.push({ d: h, p: cola.splice(j, 1)[0] });
  });
  return cola.length ? null : out;
}
// v7.00 (28-nov-2026): DOS FASES. (1) la lista de desborde de siempre (sábados + viernes, por fecha) con el re-flujo de la v6.08 y la compactación, para el
//   PREFIJO más largo de la cola que cabe en ella (= los pendientes de los corrimientos anteriores: conservan sus fechas); (2) lo que queda, en los huecos
//   libres de esa lista + el CARRIL DOMINGO, por fecha y con el mismo re-flujo (v7.00: 7 banqueo1h en los domingos 10-ene → 21-feb, el mini-sim II-EMG + I-OCC
//   el dom 28-feb y el III-3 + I-11+I-12 el sáb 6-mar, el último sábado libre)
let ASIG_DESBORDE = null, K_DESBORDE = 0;
let ASIG_FASE2 = [];
// el corte de la fase 1: los pendientes de los corrimientos ANTERIORES al último (la cola va por corrimiento) conservan su re-flujo; si no caben, el prefijo más largo que quepa
const ULT_CORR = (pendSab.at(-1) || {}).corrimiento, M0 = pendSab.filter((x) => x.corrimiento !== ULT_CORR).length;
for (const m of [M0, ...Array.from({ length: pendSab.length + 1 }, (_, k) => pendSab.length - k).filter((k) => k !== M0)]) {
  if (ASIG_DESBORDE) break;
  const colaA = pendSab.slice(0, m);
  let a1 = null;
  for (let K = colaA.length; K <= DESBORDE.length && !a1; K++) { a1 = repartirDesborde(DESBORDE.slice(0, K), colaA); K_DESBORDE = K; }
  if (!a1) continue;
  const resto = pendSab.slice(m);
  if (!resto.length) { ASIG_DESBORDE = a1; break; }
  const huecos2 = [...DESBORDE.filter((h) => !a1.some((x) => x.d === h)), ...DESBORDE_DOM].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
  let a2 = null;
  for (let K = resto.length; K <= huecos2.length && !a2; K++) a2 = repartirDesborde(huecos2.slice(0, K), resto);
  if (a2) { ASIG_DESBORDE = a1; ASIG_FASE2 = a2; }
}
if (!ASIG_DESBORDE) throw new Error(`--pendientes-f1: ${pendF1Cola.length} pendientes F1 y solo ${REPO_FECHAS.length} días de reposición lun-jue en el carril B + ${SAB_FECHAS.length} sábados (carril SÁBADO ${SAB_FRANJA}) + ${VIE_DESBORDE.length} viernes (carril VIERNES 16:15: ${VIE_DESBORDE.join(', ')}) + ${DOM_FECHAS.length} domingos (carril DOMINGO ${DOM_FRANJA}); los mini-sims solo van en sábado o domingo`);
const ASIG_ALL = [...(ASIG_DESBORDE || []), ...ASIG_FASE2];
const DESBORDE_LIBRES = DESBORDE_ALL.filter((d) => !ASIG_ALL.some((x) => x.d === d)); // v7.00: con las dos fases
const PEND_SAB_POR_HOST = {}, PEND_VIE_POR_FECHA = {}, PEND_DOM_POR_HOST = {}; // v7.00: + domingo
for (const { d, p } of ASIG_ALL) { // v7.00: + la fase 2 (huecos libres + carril DOMINGO)
  if (d.carril === 'sab') PEND_SAB_POR_HOST[d.host] = { fecha: d.fecha, host: d.host, p };
  else if (d.carril === 'dom') PEND_DOM_POR_HOST[d.host] = { fecha: d.fecha, host: d.host, p };
  else if (p.tipo === 'mini_sim') throw new Error(`--pendientes-f1: el mini-sim pendiente (fila mant. ${p.dia_mant}, ${p.corrimiento}) caería en el carril VIERNES ${d.fecha} tras el SIM 100Q (125Q en un día y sim_n repetido)`);
  else PEND_VIE_POR_FECHA[d.fecha] = p;
}
const nSabUsados = Object.keys(PEND_SAB_POR_HOST).length;
{ const cbCod0 = cbCodigoDe; cbCodigoDe = (fecha) => cbCod0(fecha) || ((PEND_POR_FECHA[fecha] || PEND_VIE_POR_FECHA[fecha] || {}).codigo || null); }
const diaDeFecha = (fecha) => { const k = plan.findIndex((p) => p.fecha === fecha); return k < 0 ? null : offset + 1 + k; };
const SIM_N_SAB = (diaHost) => 1000 + diaHost;
const SIM_N_DOM = (diaHost) => 2000 + diaHost; // v7.00: mini-sim del carril DOMINGO → 2000 + dia del viernes host // v6.06: mini-sim del carril SÁBADO → sim_n 1000 + dia del viernes host (el SIM 100Q / pre-test del viernes usa sim_n = dia)
// v6.01: la fila del JSON queda marcada con dónde se repuso (destino + reposicion) y se embebe IDÉNTICA en extra.carril_b.pendiente_f1
// v6.02: + la F1 de origen (con 2 corrimientos, «fila mant. N» sola es ambigua: la 59 es de la F1 v6.00 y la 54 de la F1 v6.01)
const origenPend = (p) => String(p.origen || '').replace('mantenimiento_', 'F1 ');
const descPend = (p) => (p.tipo === 'mini_sim'
  ? `mini-sim 25Q (fila mant. ${p.dia_mant} de la ${origenPend(p)}, ${p.fecha_original}, cola larga ${(p.extra.cola_larga || []).join(' + ')})`
  : `${p.codigo} ${p.extra.sub_eje || ''} #${p.extra.instancia} (fila mant. ${p.dia_mant} de la ${origenPend(p)}, ${p.fecha_original})`.replace(/\s+#/, ' #'));
for (const [fecha, p] of Object.entries(PEND_POR_FECHA)) {
  const d = diaDeFecha(fecha);
  p.destino = `REPUESTO dia ${d} (${fCorta(fecha)}-${fecha.slice(0, 4)}) · carril B 16:15 de la intensiva (extra.carril_b.pendiente_f1)${p.tipo === 'mini_sim' ? ' · mini-simulacro 25Q cronometrado (72 s/Q) + corrección, receta íntegra en extra' : ''}`;
  p.reposicion = { dia: d, fecha, carril: 'B 16:15' };
}
// v6.06: los del carril SÁBADO → reposicion {dia = el del viernes host (claves D{dia}:s_*), fecha = el SÁBADO, carril, host}
for (const s of Object.values(PEND_SAB_POR_HOST)) {
  const d = diaDeFecha(s.host), p = s.p;
  p.destino = `REPUESTO ${fCorta(s.fecha)}-${s.fecha.slice(0, 4)} ${SAB_INI}-${SAB_FIN} · CARRIL SÁBADO de la intensiva (los ${REPO_FECHAS.length} días de reposición lun-jue del carril B ya están ocupados) · fila host dia ${d} (${fCorta(s.host)}, extra.carril_sabado.pendiente_f1; claves D${d}:s_*)${p.tipo === 'mini_sim' ? ` · mini-simulacro 25Q cronometrado (72 s/Q) + corrección, receta íntegra en extra · sim_n ${SIM_N_SAB(d)}` : ''}`;
  p.reposicion = { dia: d, fecha: s.fecha, carril: `SÁB ${SAB_INI}-${SAB_FIN}`, host: s.host };
}
// v7.00: los del CARRIL DOMINGO → reposicion {dia = el del viernes host (claves D{dia}:o_*), fecha = el DOMINGO, carril, host}
for (const s of Object.values(PEND_DOM_POR_HOST)) {
  const d = diaDeFecha(s.host), p = s.p;
  p.destino = `REPUESTO ${fCorta(s.fecha)}-${s.fecha.slice(0, 4)} ${DOM_INI}-${DOM_FIN} · CARRIL DOMINGO de la intensiva (v7.00: los ${REPO_FECHAS.length} días de reposición lun-jue del carril B, los sábados y los viernes del desborde ya están ocupados) · fila host dia ${d} (${fCorta(s.host)}, extra.carril_domingo.pendiente_f1; claves D${d}:o_*)${p.tipo === 'mini_sim' ? ` · mini-simulacro 25Q cronometrado (72 s/Q) + corrección, receta íntegra en extra · sim_n ${SIM_N_DOM(d)}` : ''}`;
  p.reposicion = { dia: d, fecha: s.fecha, carril: `DOM ${DOM_INI}-${DOM_FIN}`, host: s.host };
}
// v6.07: los del CARRIL VIERNES (16:15 del viernes de la quincena final, tras el SIM 100Q de las 11:00) → embebidos en extra.carril_b de ESA fila
// (claves D{dia}:b_*, como un día lun-jue de reposición) · reposicion {dia, fecha, carril 'VIE 16:15'}
for (const [fecha, p] of Object.entries(PEND_VIE_POR_FECHA)) {
  const d = diaDeFecha(fecha);
  p.destino = `REPUESTO dia ${d} (${fCorta(fecha)}-${fecha.slice(0, 4)}) · CARRIL VIERNES 16:15${QUINCENA.includes(fecha) ? ' de la quincena final' : ''}, tras el ${fecha === PRETEST_FECHA ? 'PRE-TEST 2026-II' : 'SIM 100Q'} de las ${horaSimVie(fecha)}${horaSimVie(fecha) === '07:15' ? ' y su corrección de 09:30-12:00' : ''} (los ${REPO_FECHAS.length} días de reposición lun-jue del carril B ya están ocupados; re-flujo por fecha con los sábados) · extra.carril_b.pendiente_f1 de esa fila (claves D${d}:b_*)`;
  p.reposicion = { dia: d, fecha, carril: 'VIE 16:15' };
}
// v7.03: los pendientes cuya reposición cae antes de INI_ENC los sustituye la primera pasada: no se emiten; quedan aquí con su motivo
if (INI_ENC) for (const p of [...Object.entries(PEND_POR_FECHA), ...Object.entries(PEND_VIE_POR_FECHA)].filter(([f]) => f < INI_ENC).map(([, p]) => p).concat([...Object.values(PEND_SAB_POR_HOST), ...Object.values(PEND_DOM_POR_HOST)].filter((s) => s.host < INI_ENC).map((s) => s.p)))
  p.destino = `RETIRADO (v7.03): su hueco, ${fCorta(p.reposicion.fecha)}, es de la primera pasada (21-dic → 15-ene)`;
// v6.01: regla de la reposición genérica, sin ambigüedad tras la renumeración (dia de la intensiva + dia_mant de origen), DERIVADA de
// las filas del carril B banqueo1h (antes: «instancias de 61-92 no hechas (study_checks sin ✓)», ambiguo con dia 58-107)
const cbBanqueoDias = cbFilas.filter((r) => r.tipo === 'banqueo1h').filter((r) => !INI_ENC || r.fecha >= INI_ENC).map((r) => ({ dia: diaDeFecha(r.fecha), mant: r.dia })).filter((x) => x.dia != null);
const REGLA_REPO = cbBanqueoDias.length
  ? `1) filas del carril B dia ${Math.min(...cbBanqueoDias.map((x) => x.dia))}-${Math.max(...cbBanqueoDias.map((x) => x.dia))} (dia_mant ${Math.min(...cbBanqueoDias.map((x) => x.mant))}-${Math.max(...cbBanqueoDias.map((x) => x.mant))}, extra.carril_b.tipo 'banqueo1h') sin ✓ en D{dia}:b_*, en orden; 2) si no hay: lista de vigilancia = temasCalientes() del día`
  : '1) filas del carril B (extra.carril_b.tipo \'banqueo1h\') sin ✓ en D{dia}:b_*, en orden; 2) si no hay: lista de vigilancia = temasCalientes() del día';

// ── reparto y orden del barrido (núcleo) ──
const REPARTO_DEF = { 'I-3': 7, 'V-2': 5, 'IV-1+IV-2': 4, 'I-4': 4, 'II-3': 4, 'III-5': 3, 'II-4': 3, 'II-5': 2 };
// orden base r2 (Anexo B): S3, S5, S6 y S7 permutados dentro de su semana → 0 días con el mismo código en la mañana y en el carril B
const ORDEN_BASE_R2 = {
  '2027-01-11': ['I-3', 'V-2', 'II-3', 'I-4'], '2027-01-18': ['IV', 'I-3', 'III-5', 'II-4'], '2027-01-25': ['I-3', 'V-2', 'II-5', 'I-4'],
  '2027-02-01': ['II-3', 'I-3', 'V-2', 'IV'], '2027-02-08': ['I-3', 'III-5', 'I-4', 'II-4'], '2027-02-15': ['II-3', 'I-3', 'V-2', 'IV'],
  '2027-02-22': ['I-3', 'III-5', 'II-4', 'II-5'], '2027-03-01': ['V-2', 'IV', 'II-3', 'I-4'],
};
// v6.07: RECORTE del reparto cuando el núcleo tiene menos slots que la suma del reparto (nucleo_hasta vie 26-feb → 28 slots en vez de 32): por
// vueltas, una repetición menos a cada código empezando por el MÁS repetido (en empate, el que va más atrás en el reparto) hasta cuadrar; ninguno
// baja de 1 (ningún código sin slot). 32 → 28: I-3 7→6 · V-2 5→4 · II-3 4→3 · I-4 4→3 (IV-1+IV-2 4, III-5 3, II-4 3 y II-5 2 sin cambio).
const sumaReparto = (rep) => Object.values(rep).reduce((a, b) => a + Number(b), 0);
function recortarReparto(rep, slots) {
  const orden = Object.keys(rep), out = { ...rep };
  let sobran = sumaReparto(out) - slots;
  if (sobran < 0) throw new Error(`el reparto por defecto suma ${sumaReparto(out)} y el núcleo tiene ${slots} slots: para AMPLIAR usa --reparto`);
  if (slots < orden.length) throw new Error(`${slots} slots no alcanzan para los ${orden.length} códigos del reparto (ninguno puede quedar sin slot)`);
  while (sobran > 0) {
    const vuelta = orden.filter((c) => out[c] > 1).sort((a, b) => out[b] - out[a] || orden.indexOf(b) - orden.indexOf(a));
    for (const c of vuelta) { if (sobran === 0) break; out[c]--; sobran--; }
  }
  return out;
}
const leerJSONArg = (a) => JSON.parse(a.trim().startsWith('{') || a.trim().startsWith('[') ? a : fs.readFileSync(path.resolve(a), 'utf8'));
const multiset = (arr) => arr.reduce((o, c) => ((o[c] = (o[c] || 0) + 1), o), {});
const mismoMultiset = (a, b) => { const ka = Object.keys(a).filter((k) => a[k]), kb = Object.keys(b).filter((k) => b[k]); return ka.length === kb.length && ka.every((k) => a[k] === b[k]); };
// intercala pasadas (todos los códigos una vez, luego la 2.ª…) y asigna cada slot al primer código de la cola que NO choque con el carril B
function ordenarConRestriccion(ordenCodigos, porCodigo) {
  const cola = []; const rest = { ...porCodigo }; let alguno = true;
  while (alguno) { alguno = false; for (const c of ordenCodigos) if (rest[c] > 0) { cola.push(c); rest[c]--; alguno = true; } }
  if (cola.length !== SLOTS) throw new Error(`reparto con ${cola.length} slots ≠ ${SLOTS}`);
  return SLOTS_BARRIDO.map((fecha) => {
    const j = cola.findIndex((c) => !choca(c, cbCodigoDe(fecha)));
    if (j < 0) throw new Error(`sin código posible para el slot ${fecha} sin chocar con el carril B (${cbCodigoDe(fecha)})`);
    return cola.splice(j, 1)[0];
  });
}
let ordenSlots, notaBrecha;
if (ORDEN_ARG) {
  const ob = leerJSONArg(ORDEN_ARG);
  ordenSlots = SLOTS_BARRIDO.map((fecha) => { const sem = ob[lunesDe(fecha)]; const c = sem && sem[dowDe(fecha) - 1]; if (!c) throw new Error(`--orden-base: falta el código del slot ${fecha}`); return normV3(c); });
  notaBrecha = 'orden explícito (--orden-base)';
} else if (PRETEST) {
  const pj = JSON.parse(fs.readFileSync(path.resolve(PRETEST), 'utf8'));
  const acc = {};
  for (const p of pj.preguntas || []) { const c = normV3(p.codigo); acc[c] = acc[c] || { n: 0, seguras: 0 }; acc[c].n++; if (p.ok && Number(p.confianza) === 3) acc[c].seguras++; }
  const brecha = Object.entries(acc).map(([c, v]) => ({ c, n: v.n, brecha: v.n * (1 - v.seguras / v.n), pct: v.seguras / v.n })).sort((a, b) => b.brecha - a.brecha);
  // v6.00: SLOTS slots (32): cada crítico ≥ 1 SIEMPRE (§C3); el resto por brecha (críticos y no críticos), tope 3 por cada 16 slots
  const porCodigo = {}; let libres = SLOTS; const tope = Math.ceil((3 * SLOTS) / 16);
  for (const c of CRITICOS_V3) { porCodigo[c] = 1; libres--; }
  for (const b of brecha) { while (libres > 0 && b.brecha > 0 && (porCodigo[b.c] || 0) < tope) { porCodigo[b.c] = (porCodigo[b.c] || 0) + 1; libres--; if (b.brecha < 1.5) break; } if (libres <= 0) break; }
  const orden = Object.keys(porCodigo).sort((a, b) => ((brecha.find((x) => x.c === b) || {}).brecha || 0) - ((brecha.find((x) => x.c === a) || {}).brecha || 0));
  for (let k = 0; libres > 0; k++) { porCodigo[orden[k % orden.length]]++; libres--; } // sobrantes: por orden de brecha
  ordenSlots = ordenarConRestriccion(orden, porCodigo);
  notaBrecha = `re-ordenado por índice de brecha del PRETEST_2026-II (${pj.puntaje || '?'}): ` + brecha.slice(0, 8).map((b) => `${b.c} ${b.brecha.toFixed(1)}`).join(' · ');
} else if (REPARTO_ARG) {
  const rp = leerJSONArg(REPARTO_ARG); const porCodigo = {};
  for (const [c, n] of Object.entries(rp)) porCodigo[normV3(c)] = Number(n);
  ordenSlots = ordenarConRestriccion(Object.keys(porCodigo), porCodigo);
  notaBrecha = 'reparto explícito (--reparto) intercalado por pasadas';
} else {
  const base = SLOTS_BARRIDO.map((fecha) => { const sem = ORDEN_BASE_R2[lunesDe(fecha)]; const c = sem && sem[dowDe(fecha) - 1]; if (!c) throw new Error(`orden base r2 sin el slot ${fecha} (cambió el núcleo: usa --reparto u --orden-base)`); return normV3(c); });
  if (SLOTS === sumaReparto(REPARTO_DEF)) {
    ordenSlots = base;
    if (!mismoMultiset(multiset(ordenSlots), REPARTO_DEF)) throw new Error('el orden base r2 no reproduce el reparto por defecto');
    notaBrecha = 'orden base r2 (reparto por defecto I-3 7 · V-2 5 · IV 4 · I-4 4 · II-3 4 · III-5 3 · II-4 3 · II-5 2; sin pre-test aún)';
  } else {
    // v6.07: núcleo más corto (nucleo_hasta vie 26-feb → 28 slots) → reparto RECORTADO (recortarReparto) sobre el orden base r2 de las semanas
    // que quedan: el código que sobra pierde sus ÚLTIMAS apariciones y esos slots pasan, por fecha, al que falta (orden del reparto), sin chocar
    // con el carril B. v6.07: r2 S2-S8 da I-3 7 · IV 3 y el objetivo es I-3 6 · IV 4 → solo cambia el lun 22-feb (I-3 → IV-1+IV-2).
    const objetivo = recortarReparto(REPARTO_DEF, SLOTS);
    const cuenta = multiset(base);
    for (const c of Object.keys(cuenta)) if (!(c in objetivo)) throw new Error(`orden base r2: el código ${c} no está en el reparto`);
    const exceso = {}, falta = [];
    for (const c of Object.keys(objetivo)) { const d = (cuenta[c] || 0) - objetivo[c]; if (d > 0) exceso[c] = d; else for (let k = 0; k < -d; k++) falta.push(c); }
    const r = base.slice();
    for (let k = r.length - 1; k >= 0; k--) if (exceso[r[k]] > 0) { exceso[r[k]]--; r[k] = null; }
    ordenSlots = r.map((c, k) => {
      if (c) return c;
      const j = falta.findIndex((x) => !choca(x, cbCodigoDe(SLOTS_BARRIDO[k])));
      if (j < 0) throw new Error(`r2 recortado: sin código para el slot ${SLOTS_BARRIDO[k]} sin chocar con el carril B (${cbCodigoDe(SLOTS_BARRIDO[k])})`);
      return falta.splice(j, 1)[0];
    });
    if (!mismoMultiset(multiset(ordenSlots), objetivo)) throw new Error('el orden base r2 recortado no reproduce el reparto recortado');
    const cortes = Object.keys(REPARTO_DEF).filter((c) => objetivo[c] < REPARTO_DEF[c]).map((c) => `${c === 'IV-1+IV-2' ? 'IV' : c} ${REPARTO_DEF[c]}→${objetivo[c]}`).join(' · ');
    const cambios = SLOTS_BARRIDO.filter((f, k) => ordenSlots[k] !== base[k]).map((f) => `${f} ${base[SLOTS_BARRIDO.indexOf(f)].replace('IV-1+IV-2', 'IV')}→${ordenSlots[SLOTS_BARRIDO.indexOf(f)].replace('IV-1+IV-2', 'IV')}`);
    notaBrecha = `orden base r2 RECORTADO a ${SLOTS} slots (núcleo hasta ${fCorta(NUCLEO_HASTA)}; reparto ${Object.keys(objetivo).map((c) => `${c === 'IV-1+IV-2' ? 'IV' : c} ${objetivo[c]}`).join(' · ')}; recorte de los más repetidos respecto a los 32 de v6.06: ${cortes}; ningún código sin slot; cambios sobre r2: ${cambios.join(', ') || 'ninguno'}; sin pre-test aún)`;
  }
}
const choques = SLOTS_BARRIDO.filter((fecha, k) => choca(ordenSlots[k], cbCodigoDe(fecha)));
if (choques.length) throw new Error(`orden del barrido: ${choques.length} día(s) con el mismo código en la mañana y en el carril B: ${choques.join(', ')}`);

// ── siembra ──
const esc = (s) => String(s).replace(/'/g, "''");
const J = (o) => `'${esc(JSON.stringify(o))}'::jsonb`;
const filas = [];
const subCount = {};
const historial = []; // {i, codigo} → repaso D-1 / D-7 / D-21
const repasoDe = (i) => {
  const out = {};
  for (const [k, back] of [['D-1', 1], ['D-7', 7], ['D-21', 21]]) { const h = historial.filter((x) => x.i <= i - back); if (h.length) out[k] = h[h.length - 1].codigo; }
  return out;
};
let simIdx = 0, colaIdx = 0, calIdx = 0;
const calent = ['I-3', 'V-2', 'II-3'];
const watchList = () => { const cl = [0, 1, 2].map((k) => COLA_LARGA[(colaIdx + k) % COLA_LARGA.length]); colaIdx += 3; return cl; };
const simExtra = (s, n, fecha) => ({ n: 100, seg_por_q: 72, ...s, hora: horaSim(fecha, s), num: n, correccion: 'por código v3 + formato (viñeta/cifra) · registro en _registro_resoluciones.json' });
plan.forEach(({ fecha, dow }, i) => {
  const dia = offset + i + 1;
  // v6.10x: el calentamiento que va a un domingo entra en la cadena de repasos al llegar al primer hábil POSTERIOR a ese domingo: su repaso = el de este
  //   hábil (antes de él no hay otra sesión) y en el historial cuenta con el índice del hábil anterior (i − 1) → este hábil lo cita como D-1 y los de
  //   i + 6 / i + 20 como D-7 / D-21, con la regla de siempre
  for (const c of CAL_DOM) if (!c.hecho && fecha > c.fecha) { c.hecho = true; c.host.repaso = repasoDe(i); c.h = { i: i - 1, codigo: c.codigo }; historial.push(c.h); }
  let tipo, codigo = null, subtema, prio = 'CRITICA', secs = null;
  const extra = { fase: 'INTENSIVA', semana: semana(fecha) + 1 }; // v6.00: sin dias_a_examen (la app lo calcula con exam_date)
  const kCola = COLA.indexOf(fecha);
  if (kCola === 4) {
    tipo = 'medio_dia'; subtema = 'D-1 · MEDIO DÍA: 30 min de cifras + hoja de errores del dress rehearsal · sin material nuevo · dormir 7 h';
    extra.regla = 'doctrina del sprint 2026-II: D-1 medio día, cero preguntas nuevas';
  } else if (kCola === 3) {
    tipo = 'dress_rehearsal'; subtema = 'D-2 · DRESS REHEARSAL 11:00-13:00: simulacro 100Q / 72 s/Q a la hora del examen, ropa, comida y traslado simulados · corrección por código';
    extra.sim = { n: 100, seg_por_q: 72, hora: '11:00', clave: 'oficial 2026-I por consenso QX + Theomed + norma (si no, la de la plataforma, o la oficial del examen en re-test)',
      fuente: 'examen real 2026-I (QX BanqueApp / Theomed) SOLO si hay clave por consenso QX + Theomed + norma; si no, el simulacro de Theomed curso 105 más reciente que no hayas hecho; y si no queda, el examen real 2025-I en RE-TEST (runner --sim100 2025-1A)' };
  } else if (kCola === 1 || kCola === 2) {
    tipo = 'repaso_final'; prio = 'ALTA';
    subtema = 'REPASO FINAL · sin material nuevo: errores del registro + cifras + mapas en blanco de los 8 críticos';
    extra.cola = 'repaso_final'; extra.repaso = repasoDe(i);
  } else if (kCola === 0) {
    tipo = 'loop';
    subtema = 'COLA · PASADA PROFUNDA del sub-eje peor (según los SIM 100Q y el registro) · sin material nuevo fuera del sub-eje';
    extra.cola = 'profunda'; extra.loop = LOOP; extra.nota_horas = NOTA_HORAS; extra.repaso = repasoDe(i); extra.regla = NOTA_PROFUNDA;
  } else if (fecha === PRETEST_FECHA) {
    tipo = 'pretest'; subtema = 'PRE-TEST 2026-II · 100Q / 72 s/Q · examen real 2026-II (clave oficial 100/100) · corrección por código vs vector v3 · umbral ≥70';
    extra.sim = { n: 100, seg_por_q: 72, hora: '07:15', fuente: '_examen_2026-2_items.json · runner gen_encaps_minisim.js --pretest', doc: 'PRETEST_2026-II.md', registro: 'ronda PRETEST_2026-II' };
  } else if (INI_ENC && fecha < INI_ENC && dow === 5) {
    tipo = 'sim100'; subtema = '(primera pasada)'; extra.sim = { hora: '07:15', num: 0 }; // v7.03: fila que no se emite
  } else if (S1.includes(fecha)) {
    if (fecha === S1[0]) {
      tipo = 'senales'; subtema = 'RE-SCAN DE SEÑALES: QX Tendencias 2027-I · boletín DGE/sala situacional · RM/NTS MINSA publicadas desde sep-2026 · convocatoria SERUMS 2027-I → actualizar SENALES_2027-I.md y pesos del v3';
      extra.doc = 'SENALES_2027-I.md'; prio = 'ALTA';
    } else if (MANANA_F1[fecha]) {
      // v6.08: la MAÑANA ENCAPS de F1 que no cupo (encapsManana.diaExtra) sustituye al calentamiento de ese día; los demás días conservan su código
      const { am, segs } = MANANA_F1[fecha];
      const sust = calent[calIdx % calent.length]; calIdx++;
      tipo = 'loop'; prio = 'ALTA';
      // v6.10x: con calentamiento_domingo, el calentamiento sustituido va ENTERO al domingo siguiente (a hora fija); sin él, como en la v6.08
      const cfgD = CAL_DOM_CFG[fecha] || null;
      const dD = cfgD ? domingoTras(fecha) : null, lD = cfgD ? loopDomingo(fecha, cfgD) : null;
      subtema = `MAÑANA ENCAPS ${am.n}/${am.de} DE F1 (no cupo en F1) · ${am.resumen} · sin material nuevo · en lugar del CALENTAMIENTO ${sust}${dD ? `, que pasa entero al ${fCorta(dD)} ${lD.ini}-${lD.fin}` : ''}`;
      extra.loop = [LOOP[0], ...segs]; extra.nota_horas = 'v6.08: la mañana de F1 (src/lib/encapsManana.ts, guiaEncapsMananaDe) con sus franjas; sin EVAL 18:00 (las 18:00 son «cifras, normas y flashcards» de esa mañana)';
      extra.manana_f1 = { n: am.n, de: am.de, fecha, sustituye: dD ? `CALENTAMIENTO ${sust} → ${fCorta(dD)} ${lD.ini}-${lD.fin}, a hora fija y entero (${sust} conserva además sus slots de barrido del núcleo)` : `CALENTAMIENTO ${sust} (${sust} conserva sus slots de barrido del núcleo)`, regla: am.diaExtra, guia: 'src/lib/encapsManana.ts (encapsMananaDe / guiaEncapsMananaDe)' };
      if (dD) {
        extra.manana_f1.calentamiento_domingo = { fecha: dD, codigo: sust, subtema: `CALENTAMIENTO (sin material nuevo) · ${temaInfo(sust).label}`, ini: lD.ini, fin: lD.fin, almuerzo: lD.almuerzo, loop: lD.loop, repaso: null,
          regla: cfgD.motivo || 'calentamiento sustituido por una mañana de F1: va entero al domingo siguiente, a hora fija', guia: 'src/lib/encapsManana.ts (encapsDomingoDe / guiaEncapsDomingoDe, modo calentamiento)' };
        if (CAL_DOM.some((c) => c.fecha === dD)) throw new Error(`calentamiento ${sust} (${fecha}) al ${dD}: ese domingo ya lleva otro calentamiento (uno por domingo)`);
        CAL_DOM.push({ fecha: dD, de: fecha, codigo: sust, host: extra.manana_f1.calentamiento_domingo, hecho: false });
      }
    } else {
      tipo = 'loop'; codigo = calent[calIdx % calent.length]; calIdx++;
      subtema = `CALENTAMIENTO (sin material nuevo) · ${temaInfo(codigo).label}`;
      extra.loop = LOOP; extra.nota_horas = NOTA_HORAS; extra.repaso = repasoDe(i); if (!INI_ENC || fecha >= INI_ENC) historial.push({ i, codigo });
    }
  } else if (QUINCENA.includes(fecha)) {
    // v6.07: QUINCENA FINAL (sin material nuevo): lun · mié · vie = SIM 100Q 11:00-13:00 + corrección · mar · jue = REPASO (tipo repaso_final)
    const q = { desde: QUINCENA[0], hasta: COLA[4], regla: REGLA_QUINCENA };
    if (QUINCENA_SIMS.includes(fecha)) {
      tipo = 'sim100'; simIdx++;
      const s = SIMS[simIdx - 1] || SIMS_QUINCENA[simIdx - 1 - SIMS.length] || simReserva('quincena final');
      subtema = `SIMULACRO ${simIdx} · QUINCENA FINAL · ${s.label}`;
      extra.sim = simExtra(s, simIdx, fecha); extra.quincena = { ...q, rol: 'sim100' };
    } else {
      tipo = 'repaso_final'; prio = 'ALTA';
      subtema = 'QUINCENA FINAL · REPASO sin material nuevo: corrección a fondo del SIM de ayer + errores del registro + cifras + mapas en blanco de los 8 críticos';
      extra.cola = 'quincena'; extra.repaso = repasoDe(i); extra.quincena = { ...q, rol: 'repaso' };
    }
  } else if (SIM_NUCLEO.includes(fecha) || (MODULOS_EXT.includes(fecha) && fecha === ultimoHabilSemana(fecha, MODULOS_EXT))) {
    tipo = 'sim100'; simIdx++;
    const enModulo = MODULOS_EXT.includes(fecha);
    const s = (!enModulo && SIMS[simIdx - 1]) || simReserva('módulo de extensión');
    subtema = `SIMULACRO ${simIdx} · ${s.label}`;
    extra.sim = simExtra(s, simIdx, fecha);
    if (enModulo) { extra.modulo = { semana: semanasModulo.indexOf(lunesDe(fecha)) + 1, rol: 'sim100' }; if (dow !== 5) extra.sim.nota = `en ${WD[dow]} por día sin sesión (regla del módulo parcial)`; }
  } else if (SLOTS_BARRIDO.includes(fecha)) {
    tipo = 'loop';
    const cv3 = ordenSlots[SLOTS_BARRIDO.indexOf(fecha)];
    const [cs, paraguas] = siembraDe(cv3); codigo = cs;
    const n = (subCount[cs] = (subCount[cs] || 0) + 1);
    const se = SUB_EJES[cs]; let eje = null;
    if (se) eje = se.ejes[(n - 1) % se.ejes.length];
    subtema = `BARRIDO CRÍTICO ${cv3} · pasada ${Math.ceil(n / (se ? Math.min(se.ejes.length, 2) : 1)) > 1 ? 2 : 1}${eje ? ' · ' + eje.label : ' · ' + temaInfo(cs).label}`;
    if (subtema.length > 240) subtema = subtema.slice(0, 237) + '…';
    secs = [];
    for (const p of paraguas || []) secs.push({ codigo: p, subtema: temaInfo(p).label, prioridad: 'CRITICA', rol: 'paraguas' });
    extra.loop = LOOP; extra.nota_horas = NOTA_HORAS; extra.critico_v3 = cv3; extra.instancia = n; extra.sub_eje = eje ? eje.key : null;
    extra.drill_cifras = 'CIFRAS_CRITICAS_2027-I.md · 10 min dentro del deep prime'; extra.repaso = repasoDe(i); extra.brecha = notaBrecha;
    if (!INI_ENC || fecha >= INI_ENC) historial.push({ i, codigo: cv3 });
  } else if (MODULOS_EXT.includes(fecha)) {
    const m = semanasModulo.indexOf(lunesDe(fecha));
    const k = MODULOS_EXT.filter((x) => lunesDe(x) === lunesDe(fecha) && x < fecha).length;
    const rol = MOD_ROLES[Math.min(k, 3)];
    tipo = 'loop'; extra.loop = LOOP; extra.nota_horas = NOTA_HORAS; extra.repaso = repasoDe(i); extra.modulo = { semana: m + 1, rol };
    if (rol === 'profunda1' || rol === 'profunda2') {
      subtema = `MÓDULO DE EXTENSIÓN · PASADA PROFUNDA #${rol === 'profunda1' ? 1 : 2} del sub-eje peor (según los SIM 100Q y el registro)`;
      extra.regla = NOTA_PROFUNDA;
    } else if (rol === 'rebote') {
      codigo = REBOTE_V3[m % REBOTE_V3.length]; prio = 'ALTA';
      const se = SUB_EJES[codigo]; const eje = se ? se.ejes[0] : null;
      subtema = `MÓDULO · REBOTE ${codigo} (cola larga, anti-persistente, lección L4) · ${eje ? eje.label : temaInfo(codigo).label}`;
      const cl = COLA_LARGA[colaIdx % COLA_LARGA.length]; colaIdx++;
      secs = [{ codigo: siembraDe(cl.codigo)[0], subtema: cl.label, prioridad: 'MEDIA', rol: 'cola_larga', q: '5-6' }];
      extra.secundario = cl.codigo; historial.push({ i, codigo });
    } else {
      const cl = watchList();
      codigo = siembraDe(cl[0].codigo)[0]; prio = 'MEDIA';
      subtema = `MÓDULO · LISTA DE VIGILANCIA (cola larga) · ${cl[0].codigo}: ${cl[0].label}`;
      if (subtema.length > 240) subtema = subtema.slice(0, 237) + '…';
      secs = cl.slice(1).map((c) => ({ codigo: siembraDe(c.codigo)[0], subtema: c.label, prioridad: 'MEDIA', rol: 'cola_larga', q: '8-10' }));
      extra.cola_larga = cl.map((c) => c.codigo); historial.push({ i, codigo });
    }
    extra.repaso_registro = 'repaso multi-temporal de TODO _registro_resoluciones.json (fallos CCSN/CONCEPTO/OLVIDO) en el segmento 07:15';
  } else {
    throw new Error(`fecha sin rol en el esqueleto: ${fecha}`);
  }
  // ── carril B (16:15): fila MANTENIMIENTO v5.20 de la misma fecha · mini-sim absorbido · reposición ──
  const cb = cbPorFecha[fecha];
  if (cb) {
    // v6.00: exigía cb.dia === dia · v6.01: desfase constante = Σ hábiles perdidos (dia_mant es la etiqueta de origen 61-92)
    if (DESFASE_CB != null && cb.dia - dia !== DESFASE_CB) throw new Error(`carril B: la fila mant. ${cb.dia} (${fecha}) cae en el dia ${dia} de la intensiva: desfase ${cb.dia - dia} ≠ ${DESFASE_CB} (Σ hábiles perdidos en _fechas_v6.json corrimientos)`);
    if (cb.tipo === 'banqueo1h') {
      if (['sim100', 'pretest', 'dress_rehearsal', 'medio_dia'].includes(tipo)) throw new Error(`carril B banqueo1h en un día ${tipo} (${fecha})`);
      extra.carril_b = { origen: 'mantenimiento_v5.20', dia_mant: cb.dia, fecha: cb.fecha, tipo: 'banqueo1h', codigo: cb.codigo, subtema: cb.subtema,
        prioridad: cb.prioridad, nts: cb.nts ?? null, temas_secundarios: cb.temas_secundarios, extra: cb.extra };
    } else if (cb.tipo === 'mini_sim') {
      if (!['sim100', 'pretest'].includes(tipo)) throw new Error(`mini-sim absorbido en un día ${tipo} (${fecha}): debe ser el SIM 100Q del viernes`);
      extra.minisim_absorbido = { dia_mant: cb.dia, subtema: cb.subtema, extra: cb.extra };
    } else throw new Error(`carril B: tipo desconocido ${cb.tipo} (${fecha})`);
  } else if (fecha > cbUltima && fecha <= COLA[2] && dow >= 1 && dow <= 4 && (!['sim100', 'pretest', 'dress_rehearsal', 'medio_dia'].includes(tipo) || QUINCENA_SIMS.includes(fecha))) {
    // v6.07: + los SIM lun / mié de la quincena final (el 16:15 sigue) · v6.08: el CARRIL VIERNES va aparte (abajo: núcleo y quincena)
    extra.carril_b = { tipo: 'reposicion', regla: REGLA_REPO };
    // v6.01: los PENDIENTES F1 (filas que el corrimiento dejó fuera de la F1: banqueo1h y mini-sims) van EXPLÍCITOS en los primeros días de
    // reposición; la copia embebida es la fila del JSON tal cual (con destino / reposicion), sin claves añadidas
    if (PEND_POR_FECHA[fecha]) {
      const p = PEND_POR_FECHA[fecha];
      extra.carril_b.pendiente_f1 = JSON.parse(JSON.stringify(p));
      const deF1 = `fila mant. ${p.dia_mant} de la F1 ${String(p.origen || '').replace('mantenimiento_', '')} (${p.fecha_original}) que no cupo en la F1 tras el corrimiento`;
      extra.carril_b.regla = p.tipo === 'mini_sim'
        ? `PENDIENTE F1 (${p.corrimiento}) · MINI-SIMULACRO: ${deF1} → se hace HOY a las 16:15 como mini-simulacro 25Q mixto cronometrado (${p.extra.seg_por_q} s/Q, receta íntegra en pendiente_f1.extra, cola larga ${(p.extra.cola_larga || []).join(' + ')}) + corrección y cierre tipo mini_sim; después, la regla general: ${REGLA_REPO}`
        : `PENDIENTE F1 (${p.corrimiento}): ${deF1} → se hace HOY a las 16:15; después, la regla general: ${REGLA_REPO}`;
    }
  }
  // v6.07: CARRIL VIERNES (quincena final) · v6.08: también los viernes del NÚCLEO con el SIM / PRE-TEST a las 07:15 (tras su corrección de 09:30-12:00;
  //   en el núcleo la fila del viernes ya trae extra.minisim_absorbido, que no cambia) — banqueo1h a las 16:15 en extra.carril_b de ESA fila (claves D{dia}:b_*)
  if (PEND_VIE_POR_FECHA[fecha]) {
    if (extra.carril_b) throw new Error(`carril VIERNES ${fecha}: la fila ya trae extra.carril_b`);
    const p = PEND_VIE_POR_FECHA[fecha], hv = horaSimVie(fecha);
    const que = `${fecha === PRETEST_FECHA ? 'PRE-TEST 2026-II' : 'SIM 100Q'} de las ${hv}${hv === '07:15' ? ' y su corrección de 09:30-12:00' : ' y su corrección'}`;
    const deF1 = `fila mant. ${p.dia_mant} de la F1 ${String(p.origen || '').replace('mantenimiento_', '')} (${p.fecha_original}) que no cupo en la F1 tras el corrimiento ni en los ${REPO_FECHAS.length} días de reposición lun-jue del carril B (ocupados)`;
    extra.carril_b = { tipo: 'reposicion', regla: `PENDIENTE F1 (${p.corrimiento}) · CARRIL VIERNES${QUINCENA.includes(fecha) ? ' (quincena final)' : ''}: ${deF1} → se hace HOY a las 16:15, tras el ${que}, como el banco del carril B (eval 5Q + banco 16-20Q + secundario + registro); después, la regla general: ${REGLA_REPO}`,
      pendiente_f1: JSON.parse(JSON.stringify(p)) };
  }
  // v6.06: CARRIL SÁBADO — el pendiente F1 del sábado siguiente va embebido en la fila de este viernes (el sábado no tiene dia propio)
  const sab = PEND_SAB_POR_HOST[fecha];
  if (sab) {
    const p = sab.p;
    const deF1 = `fila mant. ${p.dia_mant} de la F1 ${String(p.origen || '').replace('mantenimiento_', '')} (${p.fecha_original}) que no cupo en la F1 tras el corrimiento ni en los ${REPO_FECHAS.length} días de reposición lun-jue del carril B (ocupados)`;
    extra.carril_sabado = {
      tipo: 'reposicion', fecha: sab.fecha, franja: `${SAB_INI}-${SAB_FIN}`, ini: SAB_INI, fin: SAB_FIN, host: { dia, fecha },
      ...(p.tipo === 'mini_sim' ? { sim_n: SIM_N_SAB(dia) } : {}),
      regla: p.tipo === 'mini_sim'
        ? `PENDIENTE F1 (${p.corrimiento}) · MINI-SIMULACRO · CARRIL SÁBADO: ${deF1} → se hace el ${fCorta(sab.fecha)} ${SAB_INI}-${SAB_FIN} (${SAB_CUANDO}) como mini-simulacro 25Q mixto cronometrado (${p.extra.seg_por_q} s/Q, receta íntegra en pendiente_f1.extra, cola larga ${(p.extra.cola_larga || []).join(' + ')}) + corrección y cierre tipo mini_sim (nota /25 → study_sim_scores sim_n = ${SIM_N_SAB(dia)}); claves D${dia}:s_*`
        : `PENDIENTE F1 (${p.corrimiento}) · CARRIL SÁBADO: ${deF1} → se hace el ${fCorta(sab.fecha)} ${SAB_INI}-${SAB_FIN} (${SAB_CUANDO}) como el banco del carril B (eval 5Q + banco 16-20Q + secundario + registro); claves D${dia}:s_*`,
      pendiente_f1: JSON.parse(JSON.stringify(p)),
    };
  }
  // v7.00: CARRIL DOMINGO — el pendiente F1 del domingo siguiente va embebido en la fila de este viernes (como el del sábado)
  const dom = PEND_DOM_POR_HOST[fecha];
  if (dom) {
    const p = dom.p;
    const deF1 = `fila mant. ${p.dia_mant} de la F1 ${String(p.origen || '').replace('mantenimiento_', '')} (${p.fecha_original}) que no cupo en la F1 tras el corrimiento ni en los ${REPO_FECHAS.length} días de reposición lun-jue del carril B, los sábados ni los viernes del desborde (ocupados)`;
    extra.carril_domingo = {
      tipo: 'reposicion', fecha: dom.fecha, franja: `${DOM_INI}-${DOM_FIN}`, ini: DOM_INI, fin: DOM_FIN, host: { dia, fecha },
      ...(p.tipo === 'mini_sim' ? { sim_n: SIM_N_DOM(dia) } : {}),
      regla: p.tipo === 'mini_sim'
        ? `PENDIENTE F1 (${p.corrimiento}) · MINI-SIMULACRO · CARRIL DOMINGO: ${deF1} → se hace el ${fCorta(dom.fecha)} ${DOM_INI}-${DOM_FIN} (tras las clases en diferido del domingo, 07:15-09:15) como mini-simulacro 25Q mixto cronometrado (${p.extra.seg_por_q} s/Q, receta íntegra en pendiente_f1.extra, cola larga ${(p.extra.cola_larga || []).join(' + ')}) + corrección y cierre tipo mini_sim; sim_n ${SIM_N_DOM(dia)}; claves D${dia}:o_*`
        : `PENDIENTE F1 (${p.corrimiento}) · CARRIL DOMINGO: ${deF1} → se hace el ${fCorta(dom.fecha)} ${DOM_INI}-${DOM_FIN} (tras las clases en diferido del domingo, 07:15-09:15) como el banco del carril B (eval 5Q + banco 16-20Q + secundario + registro); claves D${dia}:o_*`,
      pendiente_f1: JSON.parse(JSON.stringify(p)),
    };
  }
  filas.push({ dia, fecha, dow, tipo, codigo, subtema, prio, secs, extra });
});
// v6.10x: el calentamiento del domingo NO quita ninguna cita de repaso. Entra en el historial con el índice del viernes anterior, justo donde caen las citas
//   que el viernes (SIM / PRE-TEST, sin repaso) pasa al lunes: si una fila, por él, deja de citar con una clave la sesión que citaría sin él, y esa sesión no
//   queda citada con esa clave en ninguna otra fila ni en el repaso del propio domingo, la fila cita las dos (así quedaba «D-21 II-3 + V-2» el lun 8-feb; desde el remate, ver abajo). Sin domingos, nada cambia.
//   v6.10x (remate · revisión «nada se omite», BAJA): antes de citar las dos en el mismo tramo, la sesión del domingo pasa a la fila anterior más cercana que
//   no tiene esa clave (posterior al domingo y como mucho 2 sesiones antes de su D-k) y la fila se queda con la que citaría sin él: D-21 V-2 el jue 4-feb y
//   D-21 II-3 el lun 8-feb, como antes de la v6.10w (cada D-21 con su tramo entero). Solo si no hay esa fila, «II-3 + V-2».
const MOV_REP = []; // { k, codigo, de (fecha que lo citaría), a (fecha que lo cita) }
if (CAL_DOM.length) {
  const KEYS = [['D-1', 1], ['D-7', 7], ['D-21', 21]];
  const domH = new Set(CAL_DOM.map((c) => c.h));
  const sinDom = historial.filter((x) => !domH.has(x));
  const ent = (hist, i, back) => hist.filter((x) => x.i <= i - back).at(-1) || null;
  const citadas = Object.fromEntries(KEYS.map(([k]) => [k, new Set()]));
  filas.forEach((r, ir) => { for (const [k, b] of KEYS) if (r.extra.repaso && k in r.extra.repaso) { const e = ent(historial, ir, b); if (e) citadas[k].add(e); } });
  for (const c of CAL_DOM) { const antes = historial.slice(0, historial.indexOf(c.h)); const iSig = c.h.i + 1; for (const [k, b] of KEYS) if (k in c.host.repaso) { const e = ent(antes, iSig, b); if (e) citadas[k].add(e); } }
  filas.forEach((r, ir) => {
    for (const [k, b] of KEYS) {
      if (!r.extra.repaso || !(k in r.extra.repaso)) continue;
      const con = ent(historial, ir, b), sin = ent(sinDom, ir, b);
      if (con && domH.has(con) && sin && sin !== con && !citadas[k].has(sin)) {
        let jP = -1;
        for (let j = ir - 1; j > con.i && j >= con.i + b - 2; j--) { const rp = filas[j].extra.repaso; if (rp && !(k in rp)) { jP = j; break; } }
        if (jP >= 0) { r.extra.repaso[k] = sin.codigo; filas[jP].extra.repaso[k] = con.codigo; MOV_REP.push({ k, codigo: con.codigo, de: r.fecha, a: filas[jP].fecha }); }
        else r.extra.repaso[k] = `${sin.codigo} + ${con.codigo}`;
        citadas[k].add(sin);
      }
    }
  });
}

const filasE = INI_ENC ? filas.filter((r) => r.fecha >= INI_ENC) : filas; // v7.03: las que se emiten
const N_MANT = INI_ENC ? filasE[0].dia - 1 : offset; // filas del mantenimiento (v7.03: 18 = las 16:15 de la primera pasada)
const fueraPend = (f) => INI_ENC && f < INI_ENC;
// ── verificación (aborta si algo no cuadra; no escribe nada) ──
const fallos = [];
const ok = (cond, msg) => { if (!cond) fallos.push(msg); };
ok(filas.every((r) => r.dow >= 1 && r.dow <= 5), 'hay filas en fin de semana');
ok(filas.every((r) => !SKIP_INT.has(r.fecha)), 'hay filas en SKIP');
ok(filas.every((r, k) => r.dia === offset + 1 + k), '`dia` no es contiguo');
ok(JSON.stringify(filas.slice(-5).map((r) => r.tipo)) === JSON.stringify(['loop', 'repaso_final', 'repaso_final', 'dress_rehearsal', 'medio_dia']), 'la cola no es loop · repaso_final ×2 · dress · medio_dia');
ok(filas.slice(-5).map((r) => r.fecha).join() === COLA.join(), 'la cola no son los 5 últimos hábiles');
ok(filas.filter((r) => r.extra.critico_v3).length === SLOTS, `slots de barrido ≠ ${SLOTS}`);
ok(filas.every((r) => !('dias_a_examen' in r.extra)), 'quedó extra.dias_a_examen');
const nCbB = filas.filter((r) => r.extra.carril_b && r.extra.carril_b.tipo === 'banqueo1h').length;
const nCbM = filas.filter((r) => r.extra.minisim_absorbido).length;
const nRepo = filas.filter((r) => r.extra.carril_b && r.extra.carril_b.tipo === 'reposicion').length;
ok(nCbB === cbFilas.filter((r) => r.tipo === 'banqueo1h').length, `carril B banqueo1h ${nCbB} ≠ JSON`);
ok(nCbM === cbFilas.filter((r) => r.tipo === 'mini_sim').length, `mini-sims absorbidos ${nCbM} ≠ JSON`);
ok(cbFilas.every((r) => filas.some((x) => x.fecha === r.fecha)), 'hay filas del carril B fuera de la intensiva');
ok(filas.every((r) => !['sim100', 'pretest'].includes(r.tipo) || !r.extra.carril_b || QUINCENA_SIMS.includes(r.fecha) || PEND_VIE_POR_FECHA[r.fecha]), 'carril B en un día de SIM / pre-test (fuera de la quincena final y del carril VIERNES)'); // v6.07: + quincena · v6.08: + carril VIERNES del núcleo
// v6.07: contenido cerrado en nucleo_hasta · quincena final = SIM 100Q 11:00 (lun · mié · vie) + repaso (mar · jue) · SIM 11:00 por fecha (SIM_11)
ok(filas.filter((r) => r.extra.critico_v3).every((r) => r.fecha <= NUCLEO_HASTA), `hay barrido (contenido) después del ${NUCLEO_HASTA}`);
ok(filas.filter((r) => QUINCENA.includes(r.fecha)).every((r) => (QUINCENA_SIMS.includes(r.fecha) ? r.tipo === 'sim100' && r.extra.sim.hora === '11:00' : r.tipo === 'repaso_final' && r.extra.cola === 'quincena') && r.extra.quincena), 'quincena final: lun · mié · vie SIM 100Q 11:00 y mar · jue repaso');
ok(filas.filter((r) => r.tipo === 'sim100').every((r) => r.extra.sim.hora === (SIM_11.has(r.fecha) ? '11:00' : '07:15')), 'hora de los SIM 100Q ≠ SIM_11 (los 2 últimos del núcleo y los de la quincena a las 11:00)');
for (const lun of semanasModulo) { const sem = MODULOS_EXT.filter((x) => lunesDe(x) === lun); const r = filas.find((x) => x.fecha === sem.at(-1)); ok(r && r.tipo === 'sim100', `módulo ${lun}: el último hábil no es el sim100`); }
ok(filas.filter((r) => r.tipo === 'pretest').length === 1 && filas.find((r) => r.tipo === 'pretest').fecha === PRETEST_FECHA, 'pre-test');
const cbCodigoFila = (r) => (r.extra.carril_b ? r.extra.carril_b.codigo || (r.extra.carril_b.pendiente_f1 || {}).codigo || null : null); // v6.01: + pendiente F1
const choquesFinal = filas.filter((r) => r.extra.critico_v3 && r.extra.carril_b && choca(r.extra.critico_v3, cbCodigoFila(r))).map((r) => r.fecha);
ok(!choquesFinal.length, `choques barrido = carril B: ${choquesFinal.join(', ')}`);
// v6.01: cada pendiente F1 está en un día de reposición, en orden, una sola vez
const nPendLJ = filas.filter((r) => r.extra.carril_b && r.extra.carril_b.pendiente_f1 && !PEND_VIE_POR_FECHA[r.fecha]).length;
const nPendSab = filas.filter((r) => r.extra.carril_sabado && r.extra.carril_sabado.pendiente_f1).length; // v6.06
const nPendVie = filas.filter((r) => r.extra.carril_b && r.extra.carril_b.pendiente_f1 && PEND_VIE_POR_FECHA[r.fecha]).length; // v6.07
const nPendDom = filas.filter((r) => r.extra.carril_domingo && r.extra.carril_domingo.pendiente_f1).length; // v7.00
const nPendF1 = nPendLJ + nPendSab + nPendVie + nPendDom;
ok(nPendF1 === pendF1.length, `pendientes F1 sembrados ${nPendF1} ≠ ${pendF1.length} del JSON`);
ok(filas.filter((r) => r.extra.carril_b && r.extra.carril_b.pendiente_f1 && !PEND_VIE_POR_FECHA[r.fecha]).every((r, k) => r.fecha === REPO_OCUPABLES[k] && r.extra.carril_b.tipo === 'reposicion'), 'pendientes F1 fuera de los primeros días de reposición'); // v6.07 (fix #2): REPO_OCUPABLES = REPO_FECHAS sin los SIM en los que solo quedaba un mini-sim
// v6.07: el CARRIL VIERNES solo con el lun-jue LLENO, en un viernes con SIM de la quincena final, banqueo1h (nunca mini-sim) y en orden de fecha con los sábados
ok(!nPendVie || nPendLJ === REPO_OCUPABLES.length, 'carril VIERNES usado con días de reposición lun-jue libres');
ok(filas.filter((r) => r.extra.carril_b && PEND_VIE_POR_FECHA[r.fecha]).every((r) => r.dow === 5 && VIE_DESBORDE.includes(r.fecha) && ['sim100', 'pretest'].includes(r.tipo) && (r.extra.sim || {}).hora === horaSimVie(r.fecha) && r.extra.carril_b.pendiente_f1.tipo === 'banqueo1h' && r.extra.carril_b.pendiente_f1.reposicion.carril === 'VIE 16:15'), 'carril VIERNES: día, tipo, hora del SIM o carril del pendiente F1 incorrectos'); // v6.08: + viernes del núcleo (SIM / pre-test 07:15)
// v6.08: RE-FLUJO POR FECHA del desborde (sábados + viernes): las banqueo1h en el orden de la cola por fecha y los mini-sims también (cada tipo FIFO);
//   un viernes nunca lleva un mini-sim; ningún hueco libre antes del último usado salvo un viernes (solo quedaban mini-sims) → los libres son los últimos
{
  const des = pendF1.filter((p) => /^(SÁB|VIE)/.test(String(p.reposicion && p.reposicion.carril)));
  for (const t of ['banqueo1h', 'mini_sim']) { const d = des.filter((p) => p.tipo === t); ok(d.every((p, k) => k === 0 || p.reposicion.fecha > d[k - 1].reposicion.fecha), `desborde: ${t} fuera de orden de fecha (FIFO por tipo)`); }
  ok(des.every((p) => p.tipo !== 'mini_sim' || p.reposicion.carril.startsWith('SÁB')), 'desborde: un mini-sim fuera de sábado');
  const ultima = des.map((p) => p.reposicion.fecha).sort().at(-1) || '';
  // v7.00: el carril DOMINGO va aparte (detrás de la lista: su propio orden de fecha) y solo se usa con el desborde lleno
  const desD = pendF1.filter((p) => /^DOM/.test(String(p.reposicion && p.reposicion.carril)));
  for (const t of ['banqueo1h', 'mini_sim']) { const d = desD.filter((p) => p.tipo === t); ok(d.every((p, k) => k === 0 || p.reposicion.fecha > d[k - 1].reposicion.fecha), `carril DOMINGO: ${t} fuera de orden de fecha`); }
  ok(!desD.length || DESBORDE.every((h) => h.carril === 'vie' || pendF1.some((p) => p.reposicion && p.reposicion.fecha === h.fecha && /^SÁB/.test(p.reposicion.carril))), 'carril DOMINGO usado con sábados libres en el desborde');
  ok(filas.filter((r) => r.extra.carril_domingo).every((r) => { const sD = r.extra.carril_domingo, q = PEND_DOM_POR_HOST[r.fecha] && PEND_DOM_POR_HOST[r.fecha].p; return r.dow === 5 && sD.fecha === addDays(r.fecha, 2) && sD.host.dia === r.dia && q && JSON.stringify(sD.pendiente_f1) === JSON.stringify(q) && q.reposicion.fecha === sD.fecha && q.reposicion.dia === r.dia && (q.tipo !== 'mini_sim' || sD.sim_n === SIM_N_DOM(r.dia)) && !PROTEGIDOS_V6.has(sD.fecha) && sD.fecha < EXAMEN; }), 'carril DOMINGO: fecha/host/copia del pendiente F1 incorrectos');
  ok(DESBORDE_LIBRES.filter((d) => d.carril !== 'dom').every((d) => d.fecha > ultima || d.carril === 'vie'), `desborde: hueco libre antes del último usado (${DESBORDE_LIBRES.filter((d) => d.fecha <= ultima).map((d) => d.fecha).join(', ')})`);
}
// v6.06: el carril SÁBADO solo se usa cuando el lun-jue está LLENO, en orden de sábados, con host = el viernes de plan anterior y copia idéntica
ok(!nPendSab || nPendLJ === REPO_OCUPABLES.length, 'carril SÁBADO usado con días de reposición lun-jue libres');
ok(filas.filter((r) => r.extra.carril_sabado).every((r, k, a) => { const s = r.extra.carril_sabado; const p = PEND_SAB_POR_HOST[r.fecha] && PEND_SAB_POR_HOST[r.fecha].p;
  return r.dow === 5 && s.fecha === addDays(r.fecha, 1) && SAB_FECHAS.some((x) => x.fecha === s.fecha) && (k === 0 || s.fecha > a[k - 1].extra.carril_sabado.fecha) && !PROTEGIDOS_V6.has(s.fecha) && !SKIP_INT.has(s.fecha) && s.fecha < EXAMEN
    && s.host.dia === r.dia && p && JSON.stringify(s.pendiente_f1) === JSON.stringify(p) && p.reposicion.dia === r.dia && p.reposicion.fecha === s.fecha
    && (p.tipo !== 'mini_sim' || (s.sim_n === SIM_N_SAB(r.dia) && p.extra.seg_por_q === 72)); }), 'carril SÁBADO: fecha/host/orden/copia del pendiente F1 incorrectos');
// v6.06: sim_n únicos en todo el régimen (F1 mini-sims = dia · sims de la intensiva = dia · mini-sims F1 repuestos lun-jue = dia · sábado = 1000 + dia)
{
  const simNs = [...filasF1Sims(), ...filasE.filter((r) => ['pretest', 'sim100', 'dress_rehearsal'].includes(r.tipo)).map((r) => r.dia),
    ...filasE.filter((r) => r.extra.carril_b && r.extra.carril_b.pendiente_f1 && r.extra.carril_b.pendiente_f1.tipo === 'mini_sim').map((r) => r.dia),
    ...filas.filter((r) => r.extra.carril_sabado && r.extra.carril_sabado.sim_n != null).map((r) => r.extra.carril_sabado.sim_n),
    ...filas.filter((r) => r.extra.carril_domingo && r.extra.carril_domingo.sim_n != null).map((r) => r.extra.carril_domingo.sim_n)]; // v7.00
  ok(new Set(simNs).size === simNs.length, `sim_n repetidos: ${simNs.filter((n, k) => simNs.indexOf(n) !== k).join(', ')}`);
}
// v6.01: copia embebida = fila del JSON (idéntica, incl. destino/reposicion) · el mini-sim pendiente cae en lun-jue sin SIM y conserva su receta
ok(filas.filter((r) => r.extra.carril_b && r.extra.carril_b.pendiente_f1).every((r) => { const p = PEND_POR_FECHA[r.fecha] || PEND_VIE_POR_FECHA[r.fecha]; return p && JSON.stringify(r.extra.carril_b.pendiente_f1) === JSON.stringify(p) && p.reposicion.dia === r.dia && p.reposicion.fecha === r.fecha; }), 'pendiente_f1 embebido ≠ fila de _pendientes_f1.json');
ok(filas.filter((r) => r.extra.carril_b && r.extra.carril_b.pendiente_f1 && r.extra.carril_b.pendiente_f1.tipo === 'mini_sim').every((r) => r.dow >= 1 && r.dow <= 4 && !['sim100', 'pretest', 'dress_rehearsal', 'medio_dia'].includes(r.tipo) && r.extra.carril_b.pendiente_f1.extra.seg_por_q === 72), 'mini-sim pendiente F1 en un día de SIM / viernes o sin su receta');
// v6.06: el orden se comprueba DENTRO de cada carril (lun-jue del carril B y sábados): el carril SÁBADO recibe los más nuevos y cae antes en el
// calendario (ene-feb) que el final del lun-jue (feb-mar), sin mover las fechas de los pendientes anteriores
const carrilDe = (p) => (String(p.reposicion.carril).startsWith('SÁB') ? 'sab' : String(p.reposicion.carril).startsWith('VIE') ? 'vie' : String(p.reposicion.carril).startsWith('DOM') ? 'dom' : 'lj'); // v6.07: + 'vie' · v7.00: + 'dom'
// v6.08: el mini-sim de un corrimiento va tras sus banqueo1h, salvo las que el re-flujo deja en un VIERNES posterior (un viernes no admite mini-sims y la
//   compactación libera el último sábado: v6.08, V-7 #2 el vie 5-mar tras el mini-sim V-1 + V-3 del sáb 27-feb)
ok(['lj', 'sab', 'vie', 'dom'].every((c) => pendF1.filter((p) => p.tipo === 'banqueo1h' && carrilDe(p) === c).every((p, k, a) => k === 0 || p.reposicion.fecha > a[k - 1].reposicion.fecha)) && pendF1.filter((p) => p.tipo === 'mini_sim').every((s) => pendF1.filter((p) => p.tipo === 'banqueo1h' && p.corrimiento === s.corrimiento && carrilDe(p) !== 'vie').every((p) => p.reposicion.fecha < s.reposicion.fecha)), 'orden de reposición: banqueo1h (por dia_mant) y después mini-sims');
function filasF1Sims(fechas) { // v6.06: dia de los mini-sims F1 (sim_n = dia) del SQL vigente del mantenimiento
  const f = path.join(__dirname, '_encaps_mantenimiento_2027.sql');
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, 'utf8').split('\n').map((l) => l.match(/^\('ENCAPS',(\d+),'([\d-]+)','[^']+','mini_sim',/)).filter(Boolean).map((m) => (fechas ? m[2] : +m[1]));
}
if (ESCENARIO_JSON) ok(filas[0].dia === F6.f1.dias + HAB_TRANS_N + EXTRA_MANT.length + 1, `la intensiva empieza en el dia ${filas[0].dia} y debe ser f1.dias + hábiles de la transición + fines de semana de corrida_s1.extra + 1 = ${F6.f1.dias + HAB_TRANS_N + EXTRA_MANT.length + 1}`);
// v6.10x: cada calentamiento que va a un domingo: domingo de F2 (sin ENCAPS de F1), después de su día y antes del último hábil, con su repaso y citado por el
//   D-1 del hábil siguiente (la regla de repasos lo hace sola: aquí solo se comprueba)
for (const c of CAL_DOM) {
  const sig = filas.find((r) => r.fecha > c.fecha);
  ok(c.hecho && c.host.repaso && sig && sig.extra.repaso && sig.extra.repaso['D-1'] === c.codigo, `calentamiento ${c.codigo} al ${c.fecha}: sin repaso propio o el hábil siguiente (${sig ? sig.fecha : '—'}) no lo cita como D-1`);
  ok(dowDe(c.fecha) === 0 && c.fecha > c.de && (!ESCENARIO_JSON || c.fecha > F6.transicion.hasta), `calentamiento ${c.codigo} al ${c.fecha}: no es un domingo de F2 posterior a su día (${c.de})`);
}
if (fallos.length) { console.error('⛔ verificación:\n  · ' + fallos.join('\n  · ')); process.exit(1); }

// ── SQL ──
const emitidas = DESDE ? filasE.filter((r) => r.fecha >= DESDE) : filasE;
if (!emitidas.length) throw new Error(`--desde ${DESDE}: no queda ninguna fila (la intensiva termina el ${plan[N - 1].fecha})`);
if (DESDE && !filas.some((r) => r.fecha === DESDE)) console.warn(`⚠ --desde ${DESDE} no es un día de la intensiva: se emiten las filas desde ${emitidas[0].fecha}`);
const values = emitidas.map((r) => `('ENCAPS',${r.dia},'${r.fecha}','${WD[r.dow]}','${r.tipo}',${r.codigo ? `'${r.codigo}'` : 'NULL'},'${esc(r.subtema)}','${r.prio}','INTENSIVO','[]'::jsonb,'[]'::jsonb,'[]'::jsonb,${r.secs ? J(r.secs) : 'NULL'},${J(r.extra)})`);
const delFiltro = `examen = 'ENCAPS' AND modo = 'INTENSIVO'${DESDE ? ` AND fecha >= '${DESDE}'` : ''}`;
const nSimNucleo = filasE.filter((r) => r.tipo === 'sim100' && !r.extra.modulo && !r.extra.quincena).length; // v6.07: sin los de la quincena final
const repoFechas = filasE.filter((r) => r.extra.carril_b && r.extra.carril_b.tipo === 'reposicion').map((r) => r.fecha);
const tope = V6.convocatoriaTopeDe(EXAMEN);
const provisional = ESCENARIO_JSON ? !!F6.encaps.provisional : true;
// v6.02: la etiqueta PROVISIONAL lleva el rango de versiones que la sostienen (v6.00 → v6.02: «PROVISIONAL v6.00-v6.02»; v6.01 decía «v6.00»)
const VRANGO = VTAG === 'v6.00' ? 'v6.00' : `v6.00-${VTAG}`;
const examenTarget = EXAMEN === '2027-03-14' && provisional
  ? `2027-03-14 (dom · PROVISIONAL ${VRANGO}: «más o menos el 14»; 6/6 ENCAPS previos en domingo; se fija con la convocatoria; regla convocatoria = examen − 25 d → sin convocatoria al mié 17-feb se descarta el 14-mar y se pasa al escenario siguiente)`
  : provisional
    ? `${EXAMEN} (${fCorta(EXAMEN).split(' ')[0]} · PROVISIONAL ${VRANGO}: escenario de §A5; se fija con la convocatoria; regla convocatoria = examen − 25 d → sin convocatoria al ${fCorta(tope)} se descarta el ${fDia(EXAMEN)} y se pasa al escenario siguiente)`
    : `${EXAMEN} (${fCorta(EXAMEN).split(' ')[0]} · CONFIRMADO por la convocatoria SERUMS 2027-I · v6.00)`;
const nucleoDesde = INI_ENC || NUCLEO[0], trasNucleo = plan.find((p) => p.fecha > NUCLEO_HASTA).fecha;
// v6.01: versión del régimen = la del último corrimiento de _fechas_v6.json (v6.00 sin corrimientos); el MANTENIMIENTO sube un número por régimen
const VERSION_V6 = VTAG; // v6.02: = VTAG (definido arriba para el nombre del backup)
const MANT_V = CORRIMIENTOS.length ? `v6.${19 + CORRIMIENTOS.length}` : 'v6.19'; // v6.00: v6.19 · v6.01: v6.20 · v6.02: v6.21 · v6.03: v6.22 · v6.05: v6.23 (la v6.04 no fue corrimiento) · v6.06: v6.24
const ultCorr = CORRIMIENTOS.at(-1) || null;
const ULT_E = INI_ENC ? addDays(INI_ENC, -3) : ULT_MANT; // v7.03: vie 15-ene
const metricsExtra = {
  d1: BASE, dias_ciclo: N_MANT,
  regimen: `MANTENIMIENTO_2027-1 ${MANT_V} (${N_MANT} d) + INTENSIVA ${VERSION_V6} (núcleo ${fDia(INI_ENC || D1)} → ${fDia(NUCLEO_HASTA)} + cola anclada)`,
  exam_date: EXAMEN, examen_target: examenTarget, backup: COPIA ? 'study_schedule_v703_20261219' : BK_BASE, /* v7.03: copia única de las filas NUEVAS (chat de plan) */
  // v6.01: la nota estática de días al examen decía «2027-03-10 (v5.20)»: la app y el daemon ya lo calculan con exam_date
  dias_a_examen_nota: `vivo: la app (diasAExamenDe) y el daemon calculan exam_date − hoy (Lima); study_metrics.dias_a_examen es solo el fallback estático. ${VERSION_V6} (${hoyLima()}): exam_date = ${EXAMEN}${provisional ? ' PROVISIONAL' : ''}.`,
  ...(ultCorr ? { corrimiento: {
    version: ultCorr.version, fecha: ultCorr.fecha, d1_previo: ultCorr.d1_previo, d1: ultCorr.d1, perdidos: ultCorr.perdidos, regla_fechas_v6: ultCorr.regla,
    regla_encaps: `${INI_ENC ? `v7.03: PRIMERA PASADA dia 1-${N_MANT} (${fCorta(BASE)} → ${fCorta(ULT_E)}) en lugar de las 10 filas INTENSIVO del 4 al 15-ene; las reposiciones de esos días (${pendF1.filter((p) => p.reposicion && fueraPend(p.reposicion.fecha)).length}) se RETIRAN (las sustituyen las 21 mañanas) · ` : ''}F1 ENCAPS rígida por slots (dia 1-${N_MANT}); ${pendF1.length} pendiente(s) F1 que no caben (${pendF1.filter((p) => p.tipo === 'banqueo1h').length} banqueo1h + ${pendF1.filter((p) => p.tipo === 'mini_sim').length} mini-sim${[...new Set(pendF1.map((p) => p.corrimiento))].length > 1 ? `; por corrimiento: ${[...new Set(pendF1.map((p) => p.corrimiento))].map((c) => `${c} ${pendF1.filter((p) => p.corrimiento === c).length}`).join(' + ')}` : ''}) → reposición EXPLÍCITA en el carril B 16:15 (lun-jue: ${nPendLJ})${nPendSab ? ` + carril SÁBADO ${SAB_INI}-${SAB_FIN} (${nPendSab}: los días de reposición lun-jue ya están ocupados)` : ''}${nPendVie ? ` + carril VIERNES 16:15 de la quincena final (${nPendVie})` : ''}${nPendDom ? ` + carril DOMINGO ${DOM_INI}-${DOM_FIN} (${nPendDom}: tras las clases en diferido del domingo; v7.00)` : ''}; nada se descarta, se comprime ni se absorbe (0 mini-sims F1 absorbidos); intensiva renumerada con las mismas fechas`,
    // v6.10: con fines de semana de corrida_s1.extra: «= F1 + dom 29-nov (recupera el mar 17) + jue 31-dic»
    f1: INI_ENC ? `dia 1-${N_MANT} (${BASE} → ${ULT_E}: las 16:15 de la primera pasada, 25-dic y 1-ene sin sesión)` : EXTRA_MANT.length
      // v6.10c: en orden de fecha (jue 31-dic + sáb 2-ene)
      ? `dia 1-${offset} (${BASE} → ${ULT_MANT} = F1${[...EXTRA_MANT.map((f) => ({ f, t: ` + ${fCorta(f)} (recupera el ${fCorta(ultCorr && ultCorr.perdidos[0] ? ultCorr.perdidos[0] : f).replace(/-[a-z]+$/, '')})` })), ...habiles(F6.transicion.desde, F6.transicion.hasta).map((h) => ({ f: h.fecha, t: ` + ${fCorta(h.fecha)}` }))].sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0)).map((x) => x.t).join('')}); la F1 no se alarga`
      : `dia 1-${offset} (${BASE} → ${ULT_MANT}${ULT_MANT !== F6.f1.fin ? ` = F1 hasta el ${F6.f1.fin} + ${HAB_TRANS_N} hábil(es) de la transición` : ''}); la F1 no se alarga`, intensiva_renumerada: `dia ${N_MANT + 1}-${offset + N} (mismas fechas ${filasE[0].fecha} → ${plan[N - 1].fecha})`,
    carril_b_dia_mant: 'etiqueta de ORIGEN 61-92 (v5.20), sin cambio', historial: CORRIMIENTOS.map((c) => `${c.version} ${c.fecha}: D1 ${c.d1_previo} → ${c.d1}`),
    pendientes_f1: pendF1.map((p) => ({ corrimiento: p.corrimiento, tipo: p.tipo, dia_mant: p.dia_mant, fecha_original: p.fecha_original, codigo: p.codigo || null, // v6.02: + corrimiento (dia_mant es de la F1 de origen)
      ...(p.tipo === 'mini_sim' ? { cola_larga: p.extra.cola_larga, n: 25, seg_por_q: p.extra.seg_por_q } : { sub_eje: p.extra.sub_eje || null, instancia: p.extra.instancia }),
      ...(p.reposicion && fueraPend(p.reposicion.fecha) ? { reposicion: null, dia: null, carril: null, retirado: 'v7.03: la primera pasada ocupa su día' } : { reposicion: p.reposicion ? p.reposicion.fecha : null, dia: p.reposicion ? p.reposicion.dia : null, carril: p.reposicion ? p.reposicion.carril : null }) })), // v6.06: + carril ('B 16:15' | 'SÁB 09:30-10:30')
    regla_reposicion: REGLA_REPO,
    fuente_pendientes: PENDIENTES_F1 ? path.relative(ROOT, PENDIENTES_F1).replace(/\\/g, '/') : null,
  } } : {}),
  intensiva: {
    desde: filasE[0].fecha, hasta: plan[N - 1].fecha, dias: `${N_MANT + 1}-${offset + N}`, pretest: PRETEST_FECHA,
    nucleo: { desde: nucleoDesde, hasta: NUCLEO_HASTA, slots_barrido: filasE.filter((r) => r.extra.critico_v3).length, sims: nSimNucleo, listo: addDays(NUCLEO_HASTA, 2), reparto: multiset(filasE.filter((r) => r.extra.critico_v3).map((r) => r.extra.critico_v3)) }, // v6.07: + listo (dom) + reparto del barrido
    // v6.07: QUINCENA FINAL (sin material nuevo): SIM 100Q 11:00 lun · mié · vie + repaso mar · jue; después la cola anclada
    ...(QUINCENA.length ? { quincena: { desde: QUINCENA[0], hasta: COLA[4], sims: filas.filter((r) => r.extra.quincena && r.tipo === 'sim100').map((r) => `${r.fecha} #${r.extra.sim.num} ${r.extra.sim.hora}`),
      repaso: filas.filter((r) => r.extra.quincena && r.tipo === 'repaso_final').map((r) => r.fecha), dress: COLA[3], regla: REGLA_QUINCENA } } : {}),
    sims_11: [...SIM_11].sort(),
    // v6.08: mañanas ENCAPS de F1 que no cupieron en F1 y van a la semana 1 de la intensiva (en lugar de un calentamiento)
    ...(Object.keys(MANANA_F1).length ? { manana_f1: Object.entries(MANANA_F1).map(([f, { am }]) => `${f} (dia ${diaDeFecha(f)}): mañana ${am.n}/${am.de} de F1 · ${am.resumen}`) } : {}),
    cola: { desde: COLA[0], hasta: COLA[4], regla: 'D-5…D-1 anclada al examen' },
    modulos: Math.round((MODULOS_EXT.length / 5) * 10) / 10, modulos_dias: MODULOS_EXT.length, // v6.07: sin la quincena final
    carril_b: { desde: filasE[0].fecha, hasta: cbUltima, filas_mant: `${Math.min(...cbFilas.filter((r) => !fueraPend(r.fecha)).map((r) => r.dia))}-${Math.max(...cbFilas.map((r) => r.dia))}`, campo: 'extra.carril_b',
      reposicion: repoFechas.length ? `${repoFechas[0]} → ${repoFechas.at(-1)}` : null,
      pendientes_f1: pendF1.length ? Object.entries(PEND_POR_FECHA).filter(([f]) => !fueraPend(f)).map(([f, p]) => `${f} (dia ${p.reposicion.dia}): ${descPend(p)}`) : [] },
    // v6.06: CARRIL SÁBADO (pendientes F1 que no caben en el lun-jue del carril B) · embebido en la fila del viernes host (extra.carril_sabado)
    ...(nPendSab ? { carril_sabado: { franja: `${SAB_INI}-${SAB_FIN}`, campo: 'extra.carril_sabado (fila del viernes host)', claves: 'D{dia del viernes}:s_*', sim_n: '1000 + dia del viernes (mini-sim)',
      regla: `pendientes F1 que no caben en los ${REPO_FECHAS.length} días de reposición lun-jue del carril B → re-flujo por fecha con los viernes (sábados de la intensiva ${SAB_INI}-${SAB_FIN}, ${SAB_CUANDO}); los mini-sims solo en sábado; nunca un sábado protegido ni SKIP`,
      pendientes_f1: Object.values(PEND_SAB_POR_HOST).filter((s) => !fueraPend(s.host)).map((s) => `${s.fecha} (host dia ${s.p.reposicion.dia}, ${s.host}): ${descPend(s.p)}`) } } : {}),
    // v6.07: CARRIL VIERNES (16:15 del viernes de la quincena final, tras el SIM 100Q) · embebido en extra.carril_b de esa fila (claves D{dia}:b_*)
    ...(nPendVie ? { carril_viernes: { franja: '16:15-17:15', campo: 'extra.carril_b.pendiente_f1 (reposicion.carril VIE 16:15)', claves: 'D{dia}:b_*',
      regla: `pendientes F1 que no caben en los ${REPO_FECHAS.length} días lun-jue del carril B: re-flujo por fecha en la lista de desborde (sábados ${SAB_INI}-${SAB_FIN} + viernes 16:15 tras el SIM / pre-test de las 07:15 del núcleo y tras el SIM de la quincena final); el viernes nunca recibe un mini-sim; se usan los primeros huecos (libres: ${DESBORDE_LIBRES.map((d) => fCorta(d.fecha)).join(', ') || 'ninguno'})`,
      pendientes_f1: Object.entries(PEND_VIE_POR_FECHA).filter(([f]) => !fueraPend(f)).map(([f, p]) => `${f} (dia ${p.reposicion.dia}): ${descPend(p)}`) } } : {}),
    backup: COPIA || BK,
    regenerar: `tras el PRE-TEST (${fCorta(PRETEST_FECHA)}): gen_encaps_intensivo_2027.js --pretest <export.json> --desde ${SLOTS_BARRIDO.find((f) => f > PRETEST_FECHA)}; tras la convocatoria: con la fecha real --desde ${trasNucleo} (filas > ${NUCLEO_HASTA}); --carril-b siempre`,
  },
};
// v6.01: horarios._nota (texto de la hora 16:15 del mantenimiento) se reescribe con las fechas vigentes (decía «v5.20 … D1 = mié 7-oct …»)
const f1Hab = habiles(BASE, ULT_E), f1Vie = f1Hab.filter((p) => p.dow === 5).map((p) => p.fecha), f1LJ = f1Hab.filter((p) => p.dow !== 5).map((p) => p.fecha);
const MS_E = filasF1Sims(true);
const notaHorarios = `${VERSION_V6} (${hoyLima()}; D1 = ${fCorta(BASE)}; PRIMERA PASADA = ${N_MANT} días hasta el ${fCorta(ULT_E)}; los 2 pre-tests de arranque, ${fCorta(BASE)}; mini-sims ${MS_E.map(fCorta).join(', ')}; INTENSIVA ${fCorta(filasE[0].fecha)} → ${fCorta(plan[N - 1].fecha)} = dia ${N_MANT + 1}-${offset + N} con CARRIL B 16:15 (reposición${nPendLJ ? ` con ${nPendLJ} pendiente(s) F1: ${Object.entries(PEND_POR_FECHA).map(([f, p]) => `${fCorta(f)} ${p.tipo === 'mini_sim' ? 'mini-sim 25Q' : p.codigo}`).join(', ')}` : ''}); ${nPendSab ? `CARRIL SÁBADO ${SAB_INI}-${SAB_FIN} con pendientes F1: ${Object.values(PEND_SAB_POR_HOST).filter((s) => !fueraPend(s.host)).map((s) => `${fCorta(s.fecha)} ${s.p.tipo === 'mini_sim' ? 'mini-sim 25Q' : s.p.codigo}`).join(', ')}; ` : ''}${nPendVie ? `CARRIL VIERNES 16:15 (tras el SIM / pre-test): ${Object.entries(PEND_VIE_POR_FECHA).filter(([f]) => !fueraPend(f)).map(([f, p]) => `${fCorta(f)} ${p.codigo}`).join(', ')}; ` : ''}${QUINCENA.length ? `contenido cerrado el ${fCorta(NUCLEO_HASTA)}; QUINCENA FINAL ${fCorta(QUINCENA[0])} → ${fCorta(COLA[4])}: SIM 100Q 11:00 ${QUINCENA_SIMS.map(fCorta).join(', ')} + repaso ${QUINCENA.filter((f) => !QUINCENA_SIMS.includes(f)).map(fCorta).join(', ')} + dress ${fCorta(COLA[3])}; ` : ''}examen ENCAPS ${fCorta(EXAMEN)}${provisional ? ' PROVISIONAL' : ''}): 1h/día 16:15-17:15 L-V según DATA/ENCAPS/PROTOCOLO_HORA_MANTENIMIENTO.md · weekday = lun-jue · weekend = plantilla del VIERNES mini-sim (la app la usa solo si today.simulacro está seteado) · sáb/dom libres${nPendSab ? ` (salvo el carril SÁBADO ${SAB_INI}-${SAB_FIN} de la intensiva)` : ''} · el horario deep-prime anterior quedó en horarios_legacy_deep_prime · regla REAL de la eval anclada (gen_encaps_semana.js): fallos ≥2 → código CALIENTE para el override del viernes (semana siguiente); NO desplaza al tema del día siguiente · ${fCorta(BASE)}: PRE-TEST DE ARRANQUE 40Q (5Q × 8 críticos, ítems reales 2024-2A→2025-2) a las 07:15 y su corrección a las 16:15, en vez del banco del día`;
// v6.02 (17-oct): 3 pasos de horarios que la app pinta (EncapsPlanView HorarioView) seguían con fechas de v6.00. Se reescriben POR RUTA
// (jsonb_set de pasos[0].d; hora, título, fuente y apex del objeto no se tocan) y se DERIVAN de las filas F1 vigentes (_encaps_mantenimiento_2027.sql):
//   · weekday[0] 16:15 EVAL ANCLADA: D1 = f1.inicio lleva eval_<D1> (5Q de fallos previos) antes de la parte 1 del pre-test · D2 = eval del
//     código de AYER (fila dia 1) antes de la parte 2 · D3 = eval del código de la fila dia 2 · primer viernes = mini-sim
//     (v6.00 decía mié 7 / jue 8 / lun 12-oct · eval_2026-10-07)
//   · weekday[1] 16:30 BANCO DEL DÍA: «<D1> y <D2>: PRE-TEST DE ARRANQUE 20Q + 20Q …» (v6.00: «Mié 7 y jue 8-oct»)
//   · weekend[1] 16:45 corrección del viernes: el comando que imprime gen_encaps_semana.js en «Cómo aplicar»:
//     gen_encaps_mantenimiento_2027.js <D1> --hasta <f1.fin> --override DATA/ENCAPS/TRACKING_ERRORES/SEMANAS/override_<lunes>.json
//     (v6.00: «… 2026-10-07 --override SEMANAS/override_<lunes>.json», sin --hasta)
// El resto de cada texto va LITERAL en HORARIO_* (copiado del texto vivo el 17-oct). Una guarda DO va antes del UPDATE y ABORTA la transacción si
// el texto vivo ya no tiene ese texto fijo (md5 del prefijo y del sufijo) o si el objeto de la ruta no es el de esa hora y título. Así nunca se pisa
// un texto que el generador no conoce. Es idempotente: tras aplicarlo, el texto fijo sigue igual y la guarda vuelve a pasar.
// v6.10i (remate de la revisión del 18-nov · regla de Joseph: toda pregunta de evaluación es REAL): sin «5Q rehechas con OTRO enfoque» ni «sets nuevos
//   (motor 4 factores)»: el lunes = 5Q REALES de los códigos fallados en el mini-sim; fuentes = runner (examen oficial) → Theomed → QX → DR LOPEZ. Aplicado
//   en Supabase con respaldo (study_metrics_bk_v610i_20261118) y llevado a mano al .metrics.sql (el texto vivo de weekend[0] también: no lo genera este script).
const HORARIO_EVAL_FIJO = '5Q del código de AYER, de memoria, sin material: 3 cifras + 2 viñetas, solución al final. Lunes = 5Q REALES de los códigos que fallaste en el mini-sim del viernes (examen oficial con clave; sin runner, re-test de las MISMAS preguntas, sin la clave); martes = código del lunes; miércoles = código del martes; jueves = código del miércoles (el viernes no lleva eval: el mini-sim ocupa las 16:15). Si fallas ≥2 → el código queda CALIENTE para el override del viernes (gen_encaps_semana.js: máx. 2 sustituciones/semana, I-3 y V-2 intocables, un crítico solo se cede si ya está ≥85 % con n ≥ 5). NO desplaza al tema del día siguiente.';
const HORARIO_BANCO_FIJO = '16-20Q del código ceñidas al sub-eje del día (◈ Sub-eje de hoy) + 4-5Q del secundario de cola larga, pregunta-por-pregunta con corrección inmediata (método Palmerton) y confianza 1-3 por ítem. Orden de fuentes, solo preguntas reales con su clave: runner del día (examen oficial) → postests Theomed → QX · App Banqueo (por área) → PosTest DR LOPEZ.';
const HORARIO_CIERRE_VIE_PRE = 'Corrección 1×1 por código → nota /25 en ▲ SIM (study_sim_scores, sim_n = día) + cierre con tipoRonda=mini_sim y nota=NN (umbral ≥18/25 hacia diciembre; <15/25 dos viernes seguidos → override obligatorio). Luego node DATA/_scripts/gen_encaps_semana.js --sql: % ciego semanal, temas calientes (n ≥ 5 por código) y override de la semana siguiente, que se ACUMULA en SEMANAS/overrides_acumulado.json → ';
const HORARIO_CIERRE_VIE_POST = ' → execute_sql (backup study_schedule_bk_<YYYYMMDD>, DELETE solo modo=MANTENIMIENTO).';
const SQL_MANT_F1 = path.join(__dirname, '_encaps_mantenimiento_2027.sql');
const filasF1 = (fs.existsSync(SQL_MANT_F1) ? fs.readFileSync(SQL_MANT_F1, 'utf8').split('\n') : [])
  .map((l) => l.match(/^\('ENCAPS',(\d+),'(20\d\d-\d\d-\d\d)','[^']+','([^']+)',(NULL|'[^']*'),/)).filter(Boolean)
  .map((m) => ({ dia: +m[1], fecha: m[2], tipo: m[3], codigo: m[4] === 'NULL' ? null : m[4].slice(1, -1) }));
const horarioTextos = (() => {
  const f1Dia = (n) => filasF1.find((r) => r.dia === n) || null;
  if (INI_ENC) { // v7.03: la primera pasada no sigue la rotación semanal: los 3 textos se escriben con sus fechas
    const BP = path.join(ROOT, 'DATA', 'ENCAPS', 'BANCO_PROPIO'), con = (k) => filasF1.filter((r) => fs.existsSync(path.join(BP, `${k}_${r.fecha}.json`))).map((r) => fCorta(r.fecha)).join(', ');
    const r1 = f1Dia(1), r2 = f1Dia(2), r3 = f1Dia(3);
    return { r1, r2, r3, vie1: filasF1.find((r) => r.tipo === 'mini_sim'), primera: true, rutas: [
      { ruta: ['weekday', 0], hora: '16:15-16:30', titulo: 'EVAL ANCLADA', ini: `${HORARIO_EVAL_FIJO} `, fin: '', d: `${HORARIO_EVAL_FIJO} PRIMERA PASADA (${fCorta(BASE)} → ${fCorta(ULT_E)}): el ${fCorta(BASE)}, los 2 pre-tests de arranque y la primera eval van a las 07:15 y a las 16:15 se corrigen; evals con runner: ${con('eval')}; los demás días, la guía del día.` },
      { ruta: ['weekday', 1], hora: '16:30-17:10', titulo: 'BANCO DEL DÍA', ini: `${HORARIO_BANCO_FIJO} `, fin: '', d: `${HORARIO_BANCO_FIJO} PRIMERA PASADA: bancos con runner, ${con('banco')}; mini-sims, ${con('minisim')}.` },
      { ruta: ['weekend', 1], hora: '16:45-17:15', titulo: 'Corrección', ini: HORARIO_CIERRE_VIE_PRE, fin: HORARIO_CIERRE_VIE_POST, d: `${HORARIO_CIERRE_VIE_PRE}(en la PRIMERA PASADA el orden de las 16:15 es fijo: sin override)${HORARIO_CIERRE_VIE_POST}` },
    ] };
  }
  const r1 = f1Dia(1), r2 = f1Dia(2), r3 = f1Dia(3), vie1 = filasF1.filter((r) => r.tipo === 'mini_sim').sort((a, b) => a.dia - b.dia)[0] || null;
  const errs = [];
  if (f1LJ[0] !== BASE) errs.push(`el D1 ${BASE} no es lun-jue`);
  if (!r1 || r1.fecha !== BASE || r1.tipo !== 'banqueo1h' || !r1.codigo) errs.push(`fila dia 1 ≠ banqueo1h del D1 ${BASE} (${r1 ? `${r1.fecha} ${r1.tipo}` : 'no existe'})`);
  if (!r2 || r2.fecha !== f1LJ[1] || r2.tipo !== 'banqueo1h' || !r2.codigo) errs.push(`fila dia 2 ≠ banqueo1h del ${f1LJ[1]} (parte 2 del pre-test)`);
  if (!r3) errs.push('sin fila dia 3');
  if (!vie1 || vie1.fecha !== f1Vie[0]) errs.push(`el primer mini-sim no es el primer viernes de la F1 (${f1Vie[0]})`);
  if (errs.length) {
    const msg = `horarios weekday/weekend: no se derivan de ${path.basename(SQL_MANT_F1)}: ${errs.join(' · ')}`;
    if (ESCENARIO_JSON) throw new Error(`${msg} → regenera antes la F1 con gen_encaps_mantenimiento_2027.js`);
    console.warn(`⚠ ${msg} (prueba en seco: el UPDATE no reescribe esos 3 textos)`);
    return null;
  }
  const sinMes = (s) => fCorta(s).replace(/-[a-z]+$/, ''); // «mar 20»
  const par = r1.fecha.slice(0, 7) === r2.fecha.slice(0, 7) ? `${sinMes(r1.fecha)} y ${fCorta(r2.fecha)}` : `${fCorta(r1.fecha)} y ${fCorta(r2.fecha)}`;
  const tramoD3 = r3.tipo === 'mini_sim'
    ? `el ${fCorta(r3.fecha)} (D${r3.dia}) es mini-sim.`
    : `el ${fCorta(r3.fecha)} (D${r3.dia}) la eval es la de ${r2.codigo} (código del ${sinMes(r2.fecha)}); el ${fCorta(vie1.fecha)} (D${vie1.dia}) es mini-sim.`;
  const cmdViernes = `node DATA/_scripts/gen_encaps_mantenimiento_2027.js ${BASE} --hasta ${ULT_MANT} --override DATA/ENCAPS/TRACKING_ERRORES/SEMANAS/override_<lunes>.json`;
  // v6.09 (fix revisión 16-nov, datos 6): EXCEPCIÓN explícita a la regla de los lunes (5Q rehechas del mini-sim del viernes): un lunes de la F1 cuya eval ya
  //   generada (BANCO_PROPIO/eval_<lunes>.json) es la del código de la sesión de banco anterior (_meta.sesion_anterior banqueo1h, con un mini-sim en medio);
  //   v6.09: lun 23-nov = V-2 del jue 19 (el fin de semana tras el mini-sim del vie 20 fue sin sesión: viaje). La app pinta este texto en ENCAPS → Plan
  //   (Horario) y la guía del día (gen_encaps_guia.js) dice lo mismo en su aviso.
  const SIN_SES = new Set((F6.corrida_s1 && F6.corrida_s1.sin_sesion) || []);
  const excLunes = filasF1.filter((r) => r.tipo === 'banqueo1h' && dowDe(r.fecha) === 1).map((r) => {
    let j = null; try { j = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA', 'ENCAPS', 'BANCO_PROPIO', `eval_${r.fecha}.json`), 'utf8')); } catch (e) { return null; }
    const sa = (j._meta && j._meta.sesion_anterior) || {};
    const ms = sa.fecha && sa.tipo === 'banqueo1h' ? filasF1.find((x) => x.tipo === 'mini_sim' && x.fecha > sa.fecha && x.fecha < r.fecha) : null;
    if (!ms || !j.codigo || j.codigo === 'MIX') return null;
    const d1 = new Date(ms.fecha + 'T12:00:00Z'); d1.setUTCDate(d1.getUTCDate() + 1);
    // v6.10d (fix revisión 18-nov): con el ALIAS de corrida_s1 el lunes de plan se hace el martes real y el mini-sim del viernes de plan, el lunes real: ya no
    //   hay fin de semana de por medio → el motivo es el real (el mini-sim fue el día anterior), no el viaje. Las fechas van de PLAN (la app las traduce).
    const _AL = (F6.corrida_s1 && F6.corrida_s1.alias) || {}, realDe = (f) => Object.keys(_AL).find((k) => _AL[k] === f) || f;
    const rR = realDe(r.fecha), diaAntes = rR !== r.fecha && addDays(rR, -1) === realDe(ms.fecha);
    return `Excepción: el ${fCorta(r.fecha)} (D${r.dia}) la eval es la de ${j.codigo} (código del ${fCorta(sa.fecha)}, la sesión de banco anterior), no las 5Q REALES de los códigos que fallaste en el mini-sim del ${fCorta(ms.fecha)}${diaAntes ? `: el mini-sim fue el día anterior y el runner de ${j.codigo} ya estaba hecho; sus fallos quedan en el registro de ese día` : SIN_SES.has(d1.toISOString().slice(0, 10)) ? ': el fin de semana siguiente fue sin sesión (viaje) y no hubo hueco para generarlas' : ''}.`;
  }).filter(Boolean);
  // v6.10 (17-nov-2026): un día de FIN DE SEMANA del mantenimiento (corrida_s1.extra: dom 29-nov = D9, recupera el mar 17) lleva la eval del código de la sesión
  //   de banco anterior (I-4 del jue 26), como un martes-jueves
  const excFinde = filasF1.filter((r) => r.tipo === 'banqueo1h' && [0, 6].includes(dowDe(r.fecha))).map((r) => {
    const prev = filasF1.filter((x) => x.tipo === 'banqueo1h' && x.fecha < r.fecha).at(-1);
    const perd = (CORRIMIENTOS.at(-1) || {}).perdidos || [];
    return prev ? `El ${fCorta(r.fecha)} (D${r.dia}${perd.length ? `, recupera el ${sinMes(perd[0])}` : ''}) lleva la eval de ${prev.codigo} (código del ${sinMes(prev.fecha)}).` : null;
  }).filter(Boolean);
  excLunes.push(...excFinde);
  return { r1, r2, r3, vie1, cmdViernes, rutas: [
    { ruta: ['weekday', 0], hora: '16:15-16:30', titulo: 'EVAL ANCLADA', ini: `${HORARIO_EVAL_FIJO} `, fin: '',
      d: `${HORARIO_EVAL_FIJO} D1 (${fCorta(r1.fecha)}, sin sesión anterior en el SQL): SÍ lleva eval — eval_${r1.fecha} = 5Q REALES de fallos previos del registro (examen oficial con clave, críticos primero) antes de la parte 1 del pre-test; el ${fCorta(r2.fecha)} (D2) la eval es la del código de AYER (${r1.codigo}), antes de la parte 2; ${tramoD3}${excLunes.length ? ` ${excLunes.join(' ')}` : ''}` },
    { ruta: ['weekday', 1], hora: '16:30-17:10', titulo: 'BANCO DEL DÍA', ini: `${HORARIO_BANCO_FIJO} `, fin: '',
      d: `${HORARIO_BANCO_FIJO} ${par.charAt(0).toUpperCase()}${par.slice(1)}: PRE-TEST DE ARRANQUE 20Q + 20Q (pretest_arranque_<fecha>.html, modo examen 72 s/Q, solución al final) en vez del banco del día.` },
    { ruta: ['weekend', 1], hora: '16:45-17:15', titulo: 'Corrección', ini: HORARIO_CIERRE_VIE_PRE, fin: HORARIO_CIERRE_VIE_POST,
      d: `${HORARIO_CIERRE_VIE_PRE}${cmdViernes}${HORARIO_CIERRE_VIE_POST}` },
  ] };
})();
// runner: los ficheros que citan esos textos existen y su código cuadra con la fila (solo avisa: el texto sale de las filas, no de los ficheros)
const avisosHorario = [];
if (horarioTextos && !horarioTextos.primera) {
  const { r1, r2, r3 } = horarioTextos;
  const BP = path.join(ROOT, 'DATA', 'ENCAPS', 'BANCO_PROPIO');
  const leerBP = (b) => { try { return JSON.parse(fs.readFileSync(path.join(BP, `${b}.json`), 'utf8')); } catch (e) { return null; } };
  const sust = (j) => (j._meta && j._meta.sustituye) || {};
  const esperados = [
    [`eval_${r1.fecha}`, (j) => j.codigo === 'MIX' && ((j._meta && j._meta.sesion_anterior) || {}).tipo === 'inicio_regimen', 'MIX · fallos previos (sin sesión anterior)'],
    [`eval_${r2.fecha}`, (j) => j.codigo === r1.codigo, `código de la fila dia 1 = ${r1.codigo}`],
    ...(r3.tipo === 'mini_sim' ? [] : [[`eval_${r3.fecha}`, (j) => j.codigo === r2.codigo, `código de la fila dia 2 = ${r2.codigo}`]]),
    [`pretest_arranque_${r1.fecha}`, (j) => sust(j).dia === 1 && sust(j).codigo === r1.codigo, `parte 1 · sustituye la fila dia 1 (${r1.codigo})`],
    [`pretest_arranque_${r2.fecha}`, (j) => sust(j).dia === 2 && sust(j).codigo === r2.codigo, `parte 2 · sustituye la fila dia 2 (${r2.codigo})`],
  ];
  for (const [b, cuadra, txt] of esperados) {
    const j = leerBP(b);
    if (!j || !fs.existsSync(path.join(BP, `${b}.html`))) avisosHorario.push(`falta BANCO_PROPIO/${b}.json o .html`);
    else if (!cuadra(j)) avisosHorario.push(`BANCO_PROPIO/${b}.json no cuadra: se esperaba ${txt} y trae ${j.codigo}`);
  }
  // el comando del viernes es el de gen_encaps_semana.js («Cómo aplicar»): si esa plantilla cambia, cambia aquí también
  const semSrc = fs.readFileSync(path.join(__dirname, 'gen_encaps_semana.js'), 'utf8');
  if (!semSrc.includes('node DATA/_scripts/gen_encaps_mantenimiento_2027.js ${D1} --hasta ${F1_FIN} --override DATA/ENCAPS/TRACKING_ERRORES/SEMANAS/override_${lunesSig}.json')) avisosHorario.push('gen_encaps_semana.js ya no imprime «gen_encaps_mantenimiento_2027.js ${D1} --hasta ${F1_FIN} --override DATA/ENCAPS/TRACKING_ERRORES/SEMANAS/override_<lunes>.json»: revisa cmdViernes');
  for (const a of avisosHorario) console.warn('⚠ horarios:', a);
}
const md5Hex = (s) => require('crypto').createHash('md5').update(s, 'utf8').digest('hex');
const nChars = (s) => [...s].length; // left()/right() de Postgres cuentan caracteres
const guardaHorarios = horarioTextos
  ? `DO $$ DECLARE h jsonb; BEGIN SELECT extra->'horarios' INTO h FROM study_metrics WHERE examen = 'ENCAPS';${horarioTextos.rutas.map((x) => {
    const o = `{${x.ruta.join(',')}`, p = `${o},pasos,0,d}`;
    const conds = [`h#>>'${o},hora}' = '${x.hora}'`, `h#>>'${o},titulo}' LIKE '${esc(x.titulo)}%'`, `md5(left(h#>>'${p}', ${nChars(x.ini)})) = '${md5Hex(x.ini)}'`,
      ...(x.fin ? [`md5(right(h#>>'${p}', ${nChars(x.fin)})) = '${md5Hex(x.fin)}'`] : [])];
    return ` IF NOT COALESCE(${conds.join(' AND ')}, false) THEN RAISE EXCEPTION 'horarios.${x.ruta.join('[')}] (${x.hora}): hora, título o texto fijo de pasos[0].d distintos de la plantilla de gen_encaps_intensivo_2027.js (HORARIO_*): no se pisa; revisa la plantilla'; END IF;`;
  }).join('')} END $$;`
  : null;
let extraExpr = `jsonb_set(COALESCE(extra, '{}'::jsonb) || ${J(metricsExtra)}, '{horarios}', COALESCE(extra->'horarios', '{}'::jsonb) || ${J({ intensiva: LOOP, _nota: notaHorarios })}, true)`;
if (horarioTextos) for (const x of horarioTextos.rutas) extraExpr = `jsonb_set(${extraExpr}, '{horarios,${x.ruta.join(',')},pasos,0,d}', ${J(x.d)}, false)`;
const sqlMetrics = `${guardaHorarios ? `${guardaHorarios}\n` : ''}UPDATE study_metrics SET extra = ${extraExpr} WHERE examen = 'ENCAPS';`;
const cabecera = `-- ENCAPS FASE INTENSIVA 2027-I · ${VERSION_V6} · generado por gen_encaps_intensivo_2027.js (${hoyLima()})
-- ${filasE.length} días L-V · ${filasE[0].fecha} → ${plan[N - 1].fecha} · dia ${N_MANT + 1}-${offset + N} (continúa la cuenta del mantenimiento desde ${BASE})${DESDE ? ` · --desde ${DESDE}: se emiten ${emitidas.length} filas (dia ${emitidas[0].dia}-${emitidas.at(-1).dia})` : ''}${ultCorr ? `
-- ${ultCorr.version}: corrimiento D1 ${ultCorr.d1_previo} → ${ultCorr.d1} (Σ perdidos ${PERDIDOS}) → intensiva renumerada, MISMAS fechas; carril B dia_mant 61-92 = etiqueta de origen (desfase ${DESFASE_CB})` : ''}${pendF1.length ? `
-- pendientes F1 (${path.relative(ROOT, PENDIENTES_F1).replace(/\\/g, '/')}): ${Object.entries(PEND_POR_FECHA).map(([f, p]) => `${f} (dia ${p.reposicion.dia}) ← ${descPend(p)}`).join(' · ')}${nPendSab ? ` · CARRIL SÁBADO ${SAB_INI}-${SAB_FIN}: ${Object.values(PEND_SAB_POR_HOST).map((s) => `${s.fecha} (host dia ${s.p.reposicion.dia}) ← ${descPend(s.p)}`).join(' · ')}` : ''}${nPendVie ? ` · CARRIL VIERNES 16:15: ${Object.entries(PEND_VIE_POR_FECHA).map(([f, p]) => `${f} (dia ${p.reposicion.dia}) ← ${descPend(p)}`).join(' · ')}` : ''} · 0 mini-sims absorbidos (nada se descarta)` : ''}
-- EXAMEN ${EXAMEN} (${WD[dowDe(EXAMEN)]}${provisional ? ' · PROVISIONAL' : ''}) · núcleo ${nucleoDesde} → ${NUCLEO_HASTA} (${SLOTS} slots + ${nSimNucleo} SIM) · quincena final ${QUINCENA.length ? `${QUINCENA[0]} → ${QUINCENA.at(-1)} (SIM ${QUINCENA_SIMS.join(', ')} · repaso ${QUINCENA.filter((f) => !QUINCENA_SIMS.includes(f)).join(', ')})` : 'ninguna'} · módulos ${MODULOS_EXT.length} d · cola ${COLA[0]} → ${COLA[4]} · SKIP dentro: ${[...SKIP_INT].filter((f) => f >= D1 && f <= plan[N - 1].fecha).join(', ') || 'ninguno'}
-- barrido: ${notaBrecha}
-- carril B (16:15) = ${path.relative(ROOT, CARRIL_B).replace(/\\/g, '/')}: ${nCbB} banqueo1h + ${nCbM} mini-sims absorbidos + ${nRepo} reposición · 0 choques de código con el barrido
-- Borra SOLO modo='INTENSIVO'${DESDE ? ` con fecha >= ${DESDE}` : ''}; NO toca el MANTENIMIENTO (las filas MANTENIMIENTO 61-92 de v5.20 las borra el orquestador antes, Lote 4).`;
const sql = SIN_TX
  ? `${cabecera}
-- --sin-tx: sin BEGIN/COMMIT ni backup (los pone el bloque del Lote 4) · el UPDATE de study_metrics.extra va en ${path.basename(OUT_METRICS)}
DELETE FROM study_schedule WHERE ${delFiltro};
INSERT INTO study_schedule (examen, dia, fecha, weekday, tipo, codigo, subtema, prioridad, modo, videos, theomed, material_comp, temas_secundarios, extra) VALUES
${values.join(',\n')};
`
  : `${cabecera}
BEGIN;
DO $$ BEGIN IF to_regclass('public.${BK}') IS NOT NULL THEN RAISE EXCEPTION 'el backup ${BK} YA EXISTE: no se pisa (pásale --bk ${BK}b)'; END IF; END $$;
CREATE TABLE ${BK} AS SELECT * FROM study_schedule WHERE examen = 'ENCAPS';
DO $$ BEGIN IF EXISTS (SELECT 1 FROM study_schedule WHERE examen = 'ENCAPS' AND modo <> 'INTENSIVO' AND dia BETWEEN ${emitidas[0].dia} AND ${emitidas.at(-1).dia}) THEN RAISE EXCEPTION 'hay filas no INTENSIVO en dia ${emitidas[0].dia}-${emitidas.at(-1).dia} (MANTENIMIENTO 61-92 de v5.20): bórralas antes (Lote 4)'; END IF; END $$;
DELETE FROM study_schedule WHERE ${delFiltro};
INSERT INTO study_schedule (examen, dia, fecha, weekday, tipo, codigo, subtema, prioridad, modo, videos, theomed, material_comp, temas_secundarios, extra) VALUES
${values.join(',\n')};
${sqlMetrics}
COMMIT;
`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, sql, 'utf8');
if (SIN_TX) fs.writeFileSync(OUT_METRICS, `-- study_metrics.extra (ENCAPS) · ${VERSION_V6} · gen_encaps_intensivo_2027.js (${hoyLima()}) · examen ${EXAMEN} · va DESPUÉS del INSERT de ${path.basename(OUT)} (Lote 4, misma transacción)\n${COPIA ? `-- backup: ${COPIA}` : `-- intensiva.backup = ${BK}: con --sin-tx este SQL NO crea esa tabla; la CREA el orquestador en la transacción de siembra (CREATE TABLE ${BK} AS SELECT * FROM study_schedule WHERE examen = 'ENCAPS', antes del DELETE), como en v6.00`}\n${horarioTextos ? `-- v6.02: + horarios ${horarioTextos.rutas.map((x) => `${x.ruta[0]}[${x.ruta[1]}]`).join(' · ')} pasos[0].d reescritos por ruta desde las filas F1 (D1 ${horarioTextos.r1.fecha} · D2 ${horarioTextos.r2.fecha} · D3 ${horarioTextos.r3.fecha} · 1.er mini-sim ${horarioTextos.vie1.fecha}); la guarda DO de antes del UPDATE aborta si el texto fijo vivo no es la plantilla HORARIO_*\n` : ''}${sqlMetrics}\n`, 'utf8');
// v6.01: _pendientes_f1.json registra dónde quedó repuesta cada fila (destino + reposicion), idéntico a la copia embebida en el SQL.
// Solo en la siembra versionada (escenario de _fechas_v6.json, sin --out): una prueba en seco no reescribe el JSON.
if (pendF1Doc && ESCENARIO_JSON && !OUT_ARG && !has('--no-persistir')) {
  const antes = fs.readFileSync(PENDIENTES_F1, 'utf8');
  const despues = JSON.stringify(pendF1Doc, null, 1) + '\n';
  if (antes !== despues) { fs.writeFileSync(PENDIENTES_F1, despues, 'utf8'); console.log('pendientes F1 (destino / reposicion) →', path.relative(ROOT, PENDIENTES_F1).replace(/\\/g, '/')); }
}

// ── informe ──
const tipos = {};
for (const r of filas) tipos[r.tipo] = (tipos[r.tipo] || 0) + 1;
console.log('OK →', OUT, SIN_TX ? `(+ ${OUT_METRICS})` : '', '·', emitidas.length, 'filas emitidas ·', plan[0].fecha, '→', plan[N - 1].fecha, '· dia', offset + 1, '-', offset + N, '· examen', EXAMEN);
console.log('tipos:', JSON.stringify(tipos), '· sim100 núcleo', nSimNucleo, '· sim100 quincena', filas.filter((r) => r.tipo === 'sim100' && r.extra.quincena).length, '· sim100 módulo', filas.filter((r) => r.tipo === 'sim100' && r.extra.modulo).length, '· módulos', MODULOS_EXT.length, 'd');
console.log('carril B: banqueo1h', nCbB, '· mini-sim absorbido', nCbM, '· reposición', nRepo, repoFechas.length ? `(${repoFechas[0]} → ${repoFechas.at(-1)})` : '', '· choques', choquesFinal.length, '· pendientes F1', nPendF1, nPendF1 ? `(${Object.keys(PEND_POR_FECHA).join(', ')}${nPendSab ? ` + sábados ${Object.values(PEND_SAB_POR_HOST).map((s) => s.fecha).join(', ')}` : ''}${nPendVie ? ` + viernes ${Object.keys(PEND_VIE_POR_FECHA).join(', ')}` : ''})` : '');
console.log('barrido (' + SLOTS + ' slots):', ordenSlots.map((c) => (c === 'IV-1+IV-2' ? 'IV' : c)).join(' · '));
console.log('SIM:', filas.filter((r) => r.tipo === 'sim100').map((r) => `${r.fecha} #${r.extra.sim.num} ${r.extra.sim.hora}`).join(' · '));
console.log('cola:', filas.slice(-5).map((r) => `${r.fecha} ${r.tipo}`).join(' · '));
// v6.10x: calentamientos que van a un domingo y las filas que los citan en sus repasos
for (const c of CAL_DOM) {
  const cita = filas.flatMap((r, ir) => Object.keys(r.extra.repaso || {}).filter((k) => historial.filter((x) => x.i <= ir - Number(k.slice(2))).at(-1) === c.h).map((k) => { const m = MOV_REP.find((x) => x.k === k && x.de === r.fecha && x.codigo === c.codigo); return `${k} ${m ? m.a : r.fecha}`; }));
  console.log(`calentamiento ${c.codigo} → ${c.fecha} ${c.host.ini}-${c.host.fin} (de la fila del ${c.de}) · su repaso ${JSON.stringify(c.host.repaso)} · lo citan: ${cita.join(' · ')}`);
}
if (horarioTextos) console.log('horarios (pasos[0].d por ruta):', horarioTextos.rutas.map((x) => `${x.ruta[0]}[${x.ruta[1]}] ${x.hora}`).join(' · '), `· D1 ${horarioTextos.r1.fecha} (${horarioTextos.r1.codigo}) · D2 ${horarioTextos.r2.fecha} (${horarioTextos.r2.codigo}) · D3 ${horarioTextos.r3.fecha} · 1.er mini-sim ${horarioTextos.vie1.fecha} · runner ${avisosHorario.length ? `${avisosHorario.length} aviso(s)` : 'OK'}`); // v6.02
