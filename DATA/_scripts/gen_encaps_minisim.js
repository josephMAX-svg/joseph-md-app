/**
 * gen_encaps_minisim.js — runner de preguntas ENCAPS (mantenimiento 2027-I e intensiva). Arma sets desde
 * DATA/ENCAPS/BANCO_PROPIO y emite un runner HTML autocontenido (temporizador, hoja de respuestas con confianza,
 * autocorrección por código/área/formato, export JSON en el esquema de ronda v3 + línea de cierre para
 * gen_encaps_semana.js --cerrar).
 *
 * Fuentes de ítems (pool): DATA/ENCAPS/BANCO_PROPIO/*.json que NO empiecen por `_` ni sean salidas del runner
 * (minisim_* · banco_* · eval_* · pretest_* · sim100_*): hoy banco_items_v1.json + set_<codigo>_1.json (8 críticos,
 * 25Q c/u) + set_reales_otros_1.json (178 ítems reales de cola larga/rebotes). Campos del banco propio: id, codigo,
 * area, formato, critico, sub_eje, subangulo, fallo_previo, reservado_para, enunciado, opciones, clave, respuesta,
 * explicacion, fuente, verificado_contra, molde. Los moldes/espejos son SOLO de 2024-2A→2026-1: el generador RECHAZA
 * todo ítem cuyo verificado_contra/molde/fuente mencione 2026-2 / 2026-II mientras no exista la ronda PRETEST_2026-II
 * en TRACKING_ERRORES/_registro_resoluciones.json (PROTOCOLO_GENERACION_PREGUNTAS.md §3-bis-LN).
 *
 * Un ítem se usa UNA sola vez: los ids que ya aparecen en cualquier minisim_*.json / banco_*.json / eval_*.json
 * de BANCO_PROPIO quedan excluidos de los sets nuevos (sin importar la fecha: los sets se pre-generan por adelantado).
 *
 * Receta del mini-sim (_encaps_ciclo_v3.js RECETA_MINISIM): 8 II · 7 I · 5 V · 3 III · 2 IV = 25 · 50/50 viñeta-directa
 * (tolerancia ±2) · ≥10Q de los 8 críticos v3 · ≥5Q de fallos previos del registro (re-test de las mismas preguntas reales; v6.10i)
 * · 5-6Q de los 2 códigos de cola larga del viernes (fila mini_sim de _encaps_mantenimiento_2027.sql; si no está,
 * rota COLA_LARGA por índice de viernes). v6.11 (ronda c44): un mini-sim de F1 no toma ítems citados por una fila de CIFRAS_CRITICAS_2027-I.md §3
 * (_meta.cifras_fuera; ver idsCitadosCifras).
 *
 * Uso:
 *   node DATA/_scripts/gen_encaps_minisim.js 2026-09-18                → BANCO_PROPIO/minisim_2026-09-18.json + .html (viernes)
 *   node DATA/_scripts/gen_encaps_minisim.js --banco 2026-09-15        → BANCO_PROPIO/banco_2026-09-15.json + .html: BANCO DEL DÍA
 *        (lun-jue): 16-20Q del código y SUB-EJE de la fila banqueo1h de ese día + 4-5Q del secundario de cola larga;
 *        corrección INMEDIATA pregunta a pregunta (Palmerton); ≥40 % recall directo cuando el stock lo permite.
 *   node DATA/_scripts/gen_encaps_minisim.js --eval 2026-09-15         → BANCO_PROPIO/eval_2026-09-15.json + .html: EVAL ANCLADA
 *        16:15 (5Q del código de AYER = 3 cifras + 2 viñetas, solución al final; lunes = 5Q de fallos previos; si NO hay sesión
 *        anterior en el SQL —D1 del régimen— cae en el mismo modo «fallos previos» en vez de fallar).
 *   node DATA/_scripts/gen_encaps_minisim.js --semana 2026-09-14       → --banco lun-jue + --eval mar-jue de esa semana (el viernes no
 *        lleva eval: el mini-sim ocupa las 16:15) + mini-sim del viernes si no existe. Con --dry solo informa. Es DETERMINISTA: las
 *        salidas banco_/eval_ de esa misma semana que ya existan se sobrescriben y sus ids viejos no cuentan como «usados» hasta
 *        que cada una se regenera (da lo mismo que existan o no de una corrida anterior).
 *   node DATA/_scripts/gen_encaps_minisim.js --realinear [--dry]       → tras un CORRIMIENTO del régimen (SQL regenerado con otro D1; v6.01: los 3 mini-sims
 *        ya armados se re-fecharon a mano por sesión —9/16/23 → 16/23/30-oct—, mismo resultado que este modo): cada
 *        minisim_<viernes>.json ya armado cuya cola larga ya no coincide con la fila mini_sim de su fecha se MUEVE al primer viernes
 *        ≥ su fecha con la misma cola larga y sin mini-sim (ítems intactos: no se regenera ni se pierde contenido; queda
 *        _meta.realineado y los reservado_para del pool se re-fechan). Si no encaja en ninguno: se borra (fecha sin sesión) o se
 *        regenera (fecha que sigue siendo viernes de mini-sim).
 *   node DATA/_scripts/gen_encaps_minisim.js --refrescar [--dry]       → (v6.02d) tras corregir el TEXTO de un ítem en su fuente (explicacion en
 *        banco_items_v1.json / set_*.json): lo propaga a las salidas ya armadas que lo contienen SIN re-seleccionar (ids, orden y claves
 *        intactos), migra la marca de lista negra a _meta.lista_negra_pretest (texto neutro: las salidas que ve Joseph no nombran el examen
 *        reservado como pre-test), deja _meta.refrescado y re-emite el HTML con html(). Aborta sin escribir si un ítem cambió de enunciado/
 *        opciones/clave/respuesta o si una salida VIGENTE sigue nombrando ese examen. Después: sync_encaps_bp_web.js + gen_encaps_guia.js.
 *   node DATA/_scripts/gen_encaps_minisim.js --inventario              → BANCO_PROPIO/_inventario_banco_por_codigo.json (oferta vs
 *        demanda por código v3: sets, reales etiquetados, banco_items_v1, claves.json, QX/Theomed, resueltas, déficit).
 *   node DATA/_scripts/gen_encaps_minisim.js 2026-09-18 --dry          → solo informe (no escribe)
 *   node DATA/_scripts/gen_encaps_minisim.js --pretest                 → BANCO_PROPIO/pretest_2026-II.html (100Q, examen real
 *                                                                        2026-II, PRETEST_2026-II.md). v6.00 (6-oct-2026): se rinde el VIE 8-ENE-2027
 *                                                                        (default = _fechas_v6.json encaps.pretest = viernes de la semana 1 de la intensiva
 *                                                                        lun 4-ene → ALINEADO con gen_encaps_intensivo_2027.js); generarlo antes del lun 4-ene.
 *                                                                        Hasta v5.20: generarlo el jue 18-feb-2027 (D94, última sesión de banco del Step 1) o antes (v5.19: mié 17-feb · v5.18: mar 16-feb · v5.17: vie 12-feb); se rinde el vie 26-feb (v5.20: default de fecha 2027-02-26 = primer viernes de la intensiva —día 100—, que arranca el mar 23-feb, día siguiente al examen Step 1 del lun 22-feb → ALINEADO con gen_encaps_intensivo_2027.js · v5.19: mismo vie 26-feb, con la intensiva desde el lun 22-feb tras el examen del vie 19-feb · v5.18: default vie 19-feb, día siguiente al examen del jue 18-feb).
 *   node DATA/_scripts/gen_encaps_minisim.js --sim100 2025-2 [fecha]   → simulacro 100Q con un examen real con CLAVE OFICIAL
 *                                                                        (2024-2A · 2025-1A · 2025-2; 2026-1 no tiene clave → se rechaza)
 *   (v6.10i: el modo «--sim100 propio» —100Q del banco propio— se RETIRÓ: base cero, solo preguntas reales)
 *   node DATA/_scripts/gen_encaps_minisim.js --pretest-arranque [D1 del SQL; v5.11: cualquier día hábil, ocupa D1 + D2]
 *        → PRE-TEST DE ARRANQUE (línea base ciega por crítico, gaps_v3b_encaps punto 8): 40Q = 5Q × 8 críticos v3 tomadas de los
 *          ítems REALES con clave oficial 2024-2A · 2025-1A · 2025-2 (nunca el examen de agosto-2026: lista negra), repartidas en
 *          BANCO_PROPIO/pretest_arranque_<D1>.{json,html} (parte 1: II-3 · I-3 · V-2 · III-5) y pretest_arranque_<siguiente banqueo1h>.{json,html}
 *          (parte 2: II-5 · I-4 · IV-1+IV-2 · II-4; v6.02: lun 19 + mar 20-oct · v6.01: lun 12 + mar 13-oct · v5.20: mié 7 + jue 8-oct · v5.19: mar 6 + mié 7-oct · v5.18: lun 5 + mar 6-oct · v5.17: jue 1-oct + lun 5-oct, el vie 2-oct = D2 era mini-sim). Modo examen (72 s/Q, solución al final), confianza 1-3 obligatoria, orden barajado.
 *          SUSTITUYEN EL CONTENIDO de los dos primeros bancos del día de la semana A (banco_<lunes> y banco_<martes> quedan marcados
 *          `_meta.sustituido_por` y su HTML muestra el aviso; el horario 16:15-17:15 no cambia). Regla de ids: no se reutiliza ningún id
 *          consumido por eval_/minisim_/banco_ vigentes; los ids que SOLO estaban en los dos bancos sustituidos vuelven a estar
 *          disponibles (esas sesiones no se resuelven) y se prefieren los reales libres → reales del banco sustituido → nuevos.
 *          Export del runner → `--registrar <export.json> --append`: ronda `pretest` con preguntas[] por código (gen_encaps_semana.js
 *          la reparte por código → n = 5 por crítico → el override de la semana siguiente al arranque —v6.02: la del lun 26-oct (cierre del vie 23-oct) · v6.01: la del lun 19-oct (cierre del vie 16-oct) · v5.20 (igual que v5.17-v5.19): la del lun 12-oct— ya se calcula con n ≥ 5).
 *   node DATA/_scripts/gen_encaps_minisim.js --check                   → (v6.10e) exit 1 si una salida vigente (eval/banco/mini-sim/pre-test) con fecha
 *        ≥ BASE_CERO_DESDE (mié 18-nov-2026) lleva algún ítem que no sea de EXAMEN REAL (ids N- = redacción propia · BP- = espejo v1), o si una eval
 *        anclada cuya sesión anterior fue el PRE-TEST DE ARRANQUE (sustituyó al banco) la declara como «banqueo1h». No escribe nada ni compara el HTML
 *        (v6.11: la plantilla del runner va por versiones, PLANTILLA_RUNNER; un runner ya publicado nunca sale «desfasado»).
 *   node DATA/_scripts/gen_encaps_minisim.js --sesion-pretest [--dry]  → (v6.10e) en las evals ancladas YA ARMADAS cuya sesión anterior fue el pre-test de
 *        arranque, corrige _meta.sesion_anterior (tipo «pretest_arranque» + el fichero + el banco que sustituyó) y su texto (modo, tema, instrucciones) SIN
 *        re-seleccionar (ids, orden y claves intactos) y re-emite su HTML. Después: sync_encaps_bp_web.js + gen_encaps_guia.js.
 *   node DATA/_scripts/gen_encaps_minisim.js --textos-reales [--dry]   → (v6.10i) en las salidas YA ARMADAS reescribe la redacción vieja del re-test («rehechas en
 *        otro orden», «re-test con otro enfoque», «del tema de AYER» en el D1, «el banco … que SUSTITUYÓ el pre-test») sin re-seleccionar y re-emite el HTML
 *        (rótulo «re-test (misma pregunta real)» y día REAL en la cabecera). --check vigila esa redacción. Después: sync_encaps_bp_web.js + gen_encaps_guia.js.
 *   node DATA/_scripts/gen_encaps_minisim.js --sustituir <salida> <idFuera>=<idEntra> [...] [--dry]
 *        → (v7.01k) en un runner YA ARMADO cambia un ítem EXPUESTO por un R- libre o, si no queda, por una GENERADA (G-, relleno fuera de n; ver esGenerada)
 *   node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> [--append]
 *        → guarda TRACKING_ERRORES/RONDAS/<id>.json y muestra la línea para `gen_encaps_semana.js --cerrar`;
 *          con --append apenda la ronda (con preguntas[]) a _registro_resoluciones.json (append-only).
 *
 *  FALLBACK (v5.14, 19-sep): una EVAL nunca sale con 0Q (ni un BANCO con <16Q principal). Cuando el pool LIBRE del código está a 0
 *  (o bajo el mínimo) se completa en cadena, con aviso en consola y constancia en `_meta.fallback` (motivo · cadena · n_fallback);
 *  los ítems repetidos llevan `retest: true` y `fallback: <paso>` (el runner los marca «re-test»):
 *    1) reales del MISMO código ya usados en salidas previas (re-test de las mismas preguntas reales) → 2) otros ítems del código ya usados (otros
 *    sub-ejes primero) → 3) banco_items_v1 del ÁREA (libres, luego usados) → 4) cola larga del ÁREA: set_cola_larga / set_reales_otros
 *    (libres, luego usados) → 5) último recurso: cualquier ítem del área, luego del pool. Las salidas ya completas NO cambian (la
 *    cadena solo corre por debajo del mínimo) y la regla «un ítem se usa una sola vez» sigue vigente para los sets nuevos: el re-test
 *    es la excepción explícita hasta que Joseph reponga stock (PENDIENTES: V-2 · I-3 · III-5).
 * Sin dependencias externas. No toca Supabase ni el Calendar.
 * v7.02e (sáb 12-dic-2026, chat ENCAPS: ninguno de los runners del 7 al 11-dic se hizo): el ESTADO REAL de DATA/ENCAPS/_runners_estado.json (encaps_guia_catalogo.js
 *   › ESTADO) manda sobre la fecha de plan y el alias. pendiente = sus ítems siguen usados y FUTUROS sin fecha (idsDesde: nunca re-test, ni patrón de una G-; --check
 *   vigila sus expuestos; --sustituir sí vale) · hecho = su fin real sustituye a la fecha de plan (idsDesde · fallosRecientes) · anulado = no se hará: sus ítems
 *   quedan CONSUMIDOS para siempre (usadosPrevios: nunca vuelven al pool ciego) y FUTUROS sin fecha (idsDesde: nunca re-test), porque sus gemelos de academia
 *   (encaps_retenidas.js) y sus filas de cifras (gen_encaps_manana.js) sí se liberan; --registrar y --sustituir lo rechazan y --check solo vigila que ninguna
 *   salida por hacer lleve sus ítems (revisión v7.02e, fuga 0) · sin estado = por fecha. Un runner con estado no se re-sortea (noResortear: --banco · --eval ·
 *   mini-sim · --pretest-arranque; --realinear lo conserva). Lun 14-dic: sin banco_ ni eval_ (FUERA_DE_FECHA + programados «… 16:15»: el dia 6 II-5 va a la
 *   reposición de F1 en la F2) · mar 15: la eval (ANCLA_FALLOS) re-testea los fallos de los dos pre-tests y solo se genera con los dos en «hechos» y sus rondas
 *   en el registro (--registrar … --append) · fila de reposición con «runner» (campo de _pendientes_f1.json) = ya armado: no se arma otro.
 * v6.01 (10-oct-2026, corrimiento RÍGIDO «todo empieza el lunes 12»): D1 = LUN 12-OCT-2026 · F1 = dia 1-57 → mié 30-dic (47 banqueo1h + 10 mini-sims
 *   vie 16-oct … vie 18-dic, el último = CHECKPOINT DEL AÑO) · pre-test de arranque lun 12 + mar 13-oct (= D1 + D2) · INTENSIVA dia 58-107 con las
 *   mismas fechas (lun 4-ene → vie 12-mar). Ficheros BANCO_PROPIO re-fechados POR SESIÓN (sesión k vieja → sesión k nueva; viernes k → viernes k;
 *   ítems intactos, _meta.realineado v6.01; reservado_para del pool re-fechados): pretest_arranque 7/8 → 12/13-oct · eval 7/8/12/13 → 12/13/14/15 ·
 *   banco 12/13 → 14/15 (fila_sql.dia 4/5 → 3/4) · minisim 9/16/23 → 16/23/30-oct. FUENTES DEL RUNNER: _encaps_mantenimiento_2027.sql es ya la F1
 *   v6.01 (57 filas) y las fechas del CARRIL B (filas 61-92 de v5.20 y las 2 reposiciones con pendiente F1 del mié 17 / jue 18-feb) se leen de
 *   _encaps_intensivo_2027.sql (filasRunner(): extra.carril_b / pendiente_f1; mini-sims absorbidos → 'mini_sim_absorbido', sin salida). El
 *   inventario cuenta la demanda F1 + carril B (sin los mini-sims absorbidos).
 *   · v6.01 (regla de Joseph: nada se descarta): el 11.º mini-sim de la F1 v6.00 (fila mant. 53, vie 18-dic, cola larga II-6 + II-10) ya NO
 *     se absorbe: es un PENDIENTE F1 tipo 'mini_sim' en la reposición del carril B del LUN 22-FEB-2027 (dia 93, extra.carril_b.pendiente_f1
 *     con la receta íntegra) → filasRunner() lo da como fila 'mini_sim' (no es viernes) → --semana 2027-02-22 arma minisim_2027-02-22 con
 *     esa cola larga, y cuenta como demanda en --inventario. Las 6 filas 'mini_sim_absorbido' del carril B (viernes 61-92 de v5.20 que
 *     absorbe el SIM 100Q, V6_ESPEC §C2) siguen igual. Reposición genérica: «filas del carril B dia 58-89 (dia_mant 61-92) sin ✓».
 * v6.02 (17-oct-2026, corrimiento RÍGIDO «todo corre a partir del 19»; no se estudió lun 12 → vie 16-oct): D1 = LUN 19-OCT-2026 · F1 = dia 1-52 →
 *   mié 30-dic (43 banqueo1h + 9 mini-sims vie 23-oct … vie 18-dic, el último = CHECKPOINT DEL AÑO) · pre-test de arranque lun 19 + mar 20-oct
 *   (= D1 + D2) · INTENSIVA dia 53-102 con las mismas fechas. Ficheros BANCO_PROPIO re-fechados POR SESIÓN, ítems intactos (_meta.realineado
 *   v6.02): el corrimiento es de 5 hábiles = 1 semana exacta → cada sesión cae 7 días después y en el mismo día de la semana: pretest_arranque
 *   12/13 → 19/20-oct · eval 12/13/14/15 → 19/20/21/22 · banco 14/15 → 21/22 (fila_sql.dia 3/4 sin cambio) · minisim 16/23/30-oct → 23/30-oct y
 *   6-nov · reservado_para del pool 16/23 → 23/30-oct. CARRIL B: 8 pendientes F1 en la reposición (lun-jue): mié 17 / jue 18-feb banqueo (v6.01) ·
 *   LUN 22-FEB MINI-SIM II-6 + II-10 (v6.01) · mar 23 / mié 24 / jue 25-feb / lun 1-mar banqueo III-8 · II-11 · IV-6 · V-7 (v6.02) · MAR 2-MAR
 *   MINI-SIM 25Q I-10 + V-6 (v6.02; el ex-CHECKPOINT de la F1 v6.01, sin ese rótulo) → --semana 2027-02-22 arma minisim_2027-02-22 y
 *   --semana 2027-03-01 arma minisim_2027-03-02 (filasRunner() los da como fila 'mini_sim' del carril B). La reposición genérica imprime la regla
 *   del SQL de la intensiva («filas del carril B dia 53-84 (dia_mant 61-92) sin ✓»).
 * v6.02d (18-oct-2026, F1 «semana 1 estructurada»): 3 explicaciones de banco_items_v1.json (BP-0010 · BP-0012 · BP-0017, mini-sim del vie 23-oct)
 *   aludían al examen reservado como pre-test → corregidas en la FUENTE y propagadas con el modo nuevo --refrescar; la marca de lista negra de
 *   las salidas pasa a `_meta.lista_negra_pretest` (texto neutro) y el motivo de rechazo / la cola de fuente_preguntas del pre-test de arranque
 *   ya no nombran ese examen (LN_VIGENTE · FP_LN_ARRANQUE · LN_MENCION). La regla de exclusión (enListaNegra) NO cambia.
 * v6.03 (20-oct-2026, corrimiento RÍGIDO «todo comienza mañana miércoles 21, corre dos días»; no se estudió lun 19 ni mar 20-oct): D1 = MIÉ
 *   21-OCT-2026 · F1 = dia 1-50 → mié 30-dic (41 banqueo1h + 9 mini-sims en los MISMOS viernes vie 23-oct … vie 18-dic; el vie 23-oct es D3) · pre-test
 *   de arranque mié 21 + jue 22-oct (= D1 + D2) · INTENSIVA dia 51-100 con las mismas fechas. Ficheros BANCO_PROPIO re-fechados POR SESIÓN lun-jue
 *   (sesión k vieja → sesión k nueva; los viernes NO se mueven), ítems intactos, _meta.realineado v6.03: pretest_arranque 19/20 → 21/22-oct · eval
 *   19/20/21/22 → 21/22/26/27 · banco 21/22 → 26/27 (fila_sql.dia 3/4 → 4/5) · minisim 23/30-oct y 6-nov SIN cambio (reservado_para intacto).
 *   La eval del lun 26 es la de I-3 (código de la fila dia 2, jue 22): tras el mini-sim del vie 23 conserva su nota «regla de lunes» (como en
 *   v5.20). CARRIL B: 10 pendientes F1 (los 8 de v6.02 con sus fechas + mié 3-mar I-3 #6 · jue 4-mar V-2 #6); regla genérica «filas del carril B
 *   dia 51-82 (dia_mant 61-92) sin ✓».
 * v6.05 (24-oct-2026, «todo inicia el lunes 26»; la semana del 19 no se estudió: ni el D1 del mié 21, ni su alias del jue 22, ni el mini-sim del
 *   vie 23): D1 = LUN 26-OCT-2026 · F1 = dia 1-47 → mié 30-dic (39 banqueo1h + 8 mini-sims vie 30-oct … vie 18-dic, el último = CHECKPOINT DEL AÑO)
 *   · pre-test de arranque lun 26 + mar 27-oct (= D1 + D2) · INTENSIVA dia 48-97 con las mismas fechas. Ficheros BANCO_PROPIO re-fechados POR SESIÓN
 *   (sesión lun-jue k → sesión k; viernes k → viernes k; esta vez también se mueven los viernes: el vie 23 no se hizo), ítems intactos,
 *   _meta.realineado v6.05: pretest_arranque 21/22 → 26/27-oct · eval 21/22/26/27 → 26/27/28/29 · banco 26/27 → 28/29 (fila_sql.dia 4/5 → 3/4)
 *   · minisim 23/30-oct y 6-nov → 30-oct y 6/13-nov · reservado_para del pool 23/30-oct → 30-oct/6-nov (una sola pasada). La eval del mié 28 es la
 *   de I-3 (código de la fila dia 2, mar 27): ya no hay mini-sim en medio (la nota «regla de lunes» de v6.03 queda como historial). HTML re-emitidos
 *   con --refrescar (html desfasado). CARRIL B: 13 pendientes F1 (los 10 de v6.03 con sus fechas + lun 8-mar II-4 #3 · mar 9-mar II-1 #3 · MIÉ
 *   10-MAR MINI-SIM 25Q I-1 + II-2 → --semana 2027-03-08 arma minisim_2027-03-10); regla genérica «filas del carril B dia 48-79 (dia_mant 61-92) sin ✓».
 * v6.06 (31-oct-2026, «reestructura todo a partir del 2 de noviembre … corre nada más»; la semana del lun 26 al vie 30-oct no se estudió): D1 = LUN
 *   2-NOV-2026 · F1 = dia 1-42 → mié 30-dic (35 banqueo1h + 7 mini-sims vie 6-nov … vie 18-dic = CHECKPOINT DEL AÑO) · pre-test de arranque lun 2 +
 *   mar 3-nov · INTENSIVA dia 43-92 con las mismas fechas. Runners re-fechados POR SESIÓN (+7 días; ítems intactos, _meta.realineado v6.06):
 *   pretest_arranque 26/27-oct → 2/3-nov · eval 26/27/28/29-oct → 2/3/4/5-nov · banco 28/29-oct → 4/5-nov (fila_sql.dia 3/4 sin cambio) · minisim
 *   30-oct / 6-nov / 13-nov → 6 / 13 / 20-nov · reservado_para del pool 30-oct / 6-nov → 6 / 13-nov (una sola pasada); HTML re-emitidos con
 *   --refrescar. NUEVO · CARRIL SÁBADO: filasRunner() lee extra.carril_sabado de la fila del viernes host del SQL de la intensiva y da el pendiente
 *   F1 como fila propia del SÁBADO (dia = el del viernes host, sabado {franja, host, sim_n}) → --semana <lunes> incluye el sábado de esa semana si
 *   tiene fila (v6.06: --semana 2027-01-04 arma eval_/banco_2027-01-09 III-5 … --semana 2027-02-01 arma minisim_2027-02-06 II-9 + II-7, título
 *   «REPOSICIÓN F1 (carril SÁBADO 09:30-10:30 …)») y --inventario lo cuenta como demanda (86 días: 42 F1 + 26 carril B + 13 reposición + 5 sábados).
 *   CARRIL B: 13 pendientes F1 con sus mismas fechas (dia − 5); regla genérica «filas del carril B dia 43-74 (dia_mant 61-92) sin ✓».
 * v6.07 (8-nov-2026, «empezamos mañana 9»; la semana del lun 2 al vie 6-nov no se estudió): D1 = LUN 9-NOV-2026 · F1 = dia 1-37 → mié 30-dic (31
 *   banqueo1h + 6 mini-sims vie 13-nov … vie 18-dic = CHECKPOINT DEL AÑO) · pre-test de arranque lun 9 + mar 10-nov · INTENSIVA dia 38-87 con las mismas
 *   fechas. Runners re-fechados POR SESIÓN (+7 días; ítems intactos, _meta.realineado v6.07): pretest_arranque 2/3 → 9/10-nov · eval 2-5 → 9-12-nov ·
 *   banco 4/5 → 11/12-nov (fila_sql.dia 3/4 sin cambio) · minisim 6 / 13 / 20 → 13 / 20 / 27-nov · reservado_para del pool 6 / 13-nov → 13 / 20-nov (una
 *   sola pasada); HTML re-emitidos con --refrescar. Sin cambio de código: filasRunner() ya lee por FECHA el carril B (también el nuevo CARRIL VIERNES
 *   16:15 del vie 5-mar, V-2 #5, que va en extra.carril_b de esa fila) y el carril SÁBADO (ahora 9 sábados: + 13, 20 y 27-feb y 6-mar, este último el
 *   MINI-SIM III-1 + III-9). Regla genérica «filas del carril B dia 38-69 (dia_mant 61-92) sin ✓».
 * v5.20 (6-oct, DEFINITIVA): D1 = mié 7-oct-2026 · 92 días → mar 16-feb-2027 (régimen v6.18, backup study_schedule_bk_1006) · pre-test de arranque mié 7 + jue 8-oct ·
 *   mini-sims en los MISMOS 17 viernes vie 9-oct → vie 12-feb · ficheros BANCO_PROPIO re-fechados (ítems intactos, _meta.realineado v5.20) · pre-test 2026-II vie 26-feb
 *   (= día 100, primer viernes de la intensiva mar 23-feb → mar 9-mar) · EXAMEN ENCAPS 2027-I FIJADO mié 10-mar-2027.
 * v5.19 (5-oct): D1 = mar 6-oct-2026 · 92 días → lun 15-feb-2027 (régimen v6.17, backup study_schedule_bk_1005) · pre-test de arranque mar 6 + mié 7-oct ·
 *   mini-sims en los MISMOS 17 viernes vie 9-oct → vie 12-feb · ficheros BANCO_PROPIO re-fechados (ítems intactos, _meta.realineado) · pre-test 2026-II vie 26-feb.
 * v5.18 (3-oct): D1 = lun 5-oct-2026 · 92 días → vie 12-feb-2027 (régimen v6.16, backup study_schedule_bk_1003) · pre-test de arranque lun 5 + mar 6-oct ·
 *   mini-sims todos los viernes vie 9-oct → vie 12-feb (minisim_2026-10-09/16/23 realineados; los del 2-oct se borraron) · pre-test 2026-II vie 19-feb.
 * v5.17 (30-sep): D1 = jue 1-oct-2026 · 92 días → mié 10-feb-2027 (régimen v6.15, backup study_schedule_bk_0930) · pre-test de arranque jue 1 + lun 5-oct ·
 *   mini-sims todos los viernes vie 2-oct → vie 5-feb (minisim_2026-10-02/09/16 se conservan) · pre-test 2026-II vie 19-feb.
 * v5.16 (26-sep): D1 = lun 28-sep-2026 · 92 días → vie 5-feb-2027 · cadena de fallback (eval/banco nunca a 0Q, v5.14).
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const ENCAPS = path.join(ROOT, 'DATA', 'ENCAPS');
const BANCO = path.join(ENCAPS, 'BANCO_PROPIO');
const REG = path.join(ENCAPS, 'TRACKING_ERRORES', '_registro_resoluciones.json');
const RONDAS = path.join(ENCAPS, 'TRACKING_ERRORES', 'RONDAS');
const SQL_MANT = path.join(__dirname, '_encaps_mantenimiento_2027.sql');
const PRETEST_DEF = require('./gen_fechas_v6').cargarFechasV6().encaps.pretest; // v6.00: vie 8-ene-2027 (antes 2027-02-26)
const { RECETA_MINISIM, COLA_LARGA, CRITICOS_V3, REBOTE_V3, VECTOR_V3, CICLO, SUB_EJES, areaDe } = require('./_encaps_ciclo_v3');
// v7.02e (sáb 12-dic-2026): estado REAL de los runners (DATA/ENCAPS/_runners_estado.json; lector único = encaps_guia_catalogo.js › ESTADO):
//   pendiente(f) · finReal(f) → { real: 'AAAA-MM-DD', fin: 'HH:MM' } | null · anulado(f) · programados()
const { ESTADO } = require('./encaps_guia_catalogo');
if (!ESTADO || ['pendiente', 'finReal', 'anulado', 'programados'].some((k) => typeof ESTADO[k] !== 'function')) throw new Error('encaps_guia_catalogo.js no exporta ESTADO (v7.02e): sin el estado real de los runners no se genera nada');

// ── argumentos ──
const argv = process.argv.slice(2);
const has = (k) => argv.includes(k);
const opt = (k, def) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] != null ? argv[i + 1] : def; };
const fechaArg = argv.find((a) => /^20\d\d-\d\d-\d\d$/.test(a));
const DRY = has('--dry');
const OUT_DIR = opt('--out', BANCO);

// ── utilidades ──
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const CONF_LABEL = { 1: 'adivinada', 2: 'dudosa', 3: 'segura' };
function rng(seed) { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esVineta = (it) => /vi[ñn]eta/i.test(it.formato || '');
const esCifra = (it) => /cifra/i.test(it.formato || '');
const esRecallDirecto = (it) => !esVineta(it); // directa | cifra
const WD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const dowDe = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay();
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// código de siembra (columna codigo de study_schedule) → código del pool (taxonomía v3 del banco)
const POOL_CODE = { 'IV-1': 'IV-1+IV-2', 'IV-2': 'IV-1+IV-2', 'IV-6': 'IV-6+IV-7', 'IV-7': 'IV-6+IV-7', 'V-7': 'V-MED', 'V-10': 'V-MED', 'V-7+V-10': 'V-MED', 'I-5': 'I-5+I-6', 'I-6': 'I-5+I-6', 'I-11': 'I-11+I-12', 'I-12': 'I-11+I-12', 'V-RRHH': 'V-3' };
const poolCode = (c) => POOL_CODE[c] || c;
const SALIDAS_RE = /^(minisim_\d{4}-|banco_\d{4}-|eval_\d{4}-|pretest_|sim100_)/; // salidas del runner (banco_items_v1.json NO es salida)
const USADOS_RE = /^(minisim|banco|eval|pretest_arranque)_\d{4}-\d\d-\d\d\.json$/;   // salidas cuyos ids quedan consumidos
// una salida SUSTITUIDA (banco_<fecha> reemplazado por el pre-test de arranque) no consume ids: esa sesión no se resuelve
const estaSustituida = (doc) => !!(doc && doc._meta && doc._meta.sustituido_por);
const pretestArranqueDe = (fecha) => (fs.existsSync(path.join(OUT_DIR, `pretest_arranque_${fecha}.json`)) ? `pretest_arranque_${fecha}` : null);
// v7.02e (sáb 12-dic-2026): el ESTADO manda sobre la fecha de plan y el alias. pendiente = no terminado: sus ítems siguen USADOS y FUTUROS (nunca re-test ni
//   patrón de una G-), sin fecha, hasta pasar a «hechos» · hecho = su fin real sustituye a la fecha de plan · anulado = no se hará: sus ítems quedan CONSUMIDOS
//   y FUTUROS sin fecha (ni ciegos ni re-test: sus gemelos de academia y sus filas de cifras se liberan; revisión v7.02e, fuga 0) · sin estado = la lógica por fecha de siempre. Un runner con estado no se re-sortea; --sustituir sí vale en un pendiente.
const estadoDe = (f) => (ESTADO.anulado(f) ? 'anulado' : ESTADO.pendiente(f) ? 'pendiente' : ESTADO.finReal(f) ? 'hecho' : ESTADO.hastaHecho(f) ? 'hasta_hecho' : null); // v7.02f: + hasta_hecho (no se re-sortea)
const noResortear = (base) => { const e = estadoDe(base); if (e) throw new Error(`${base}: está «${e}» en _runners_estado.json; un runner con estado no se re-sortea`); };
// v7.02e (chat ENCAPS, 12-dic): el lun 14-dic 16:15 = eval_2026-12-08 + corrección de los dos pre-tests → el dia 6 (banco II-5) no va en su fecha (reposición de F1
//   en la F2, fecha por fijar) y la eval anclada del mar 15 (dia 7) re-testea los fallos de los dos pre-tests, no el «código de ayer» II-5
const FUERA_DE_FECHA = { '2026-12-21': 'dia 1 (banco II-5) → reposición de F1 en la F2; el lun 21 16:15 es eval_2026-12-08 + corrección de los dos pre-tests' };
const ANCLA_FALLOS = { '2026-12-22': ['pretest_arranque_2026-12-07', 'pretest_arranque_2026-12-08'] };
// v7.02e: runners con estado cuyas 16:15 de <fecha> ya están programadas (_runners_estado.json › programados «<fecha> … 16:15») → ese día no se arma otro banco
const ocupan1615De = (fecha) => Object.entries(ESTADO.programados()).filter(([k, v]) => !k.startsWith('_') && String(v).startsWith(fecha) && /16:15/.test(String(v))).map(([k]) => k).sort();
// v7.02e: fila de reposición de F1 cuyo runner YA está armado (campo «runner» de su fila de _pendientes_f1.json, que el SQL de la intensiva copia tal cual) → no se arma otro
const runnerArmadoDe = (fila) => (fila && fila.carril_b && fila.carril_b.runner ? String(fila.carril_b.runner).replace(/\.json$/, '') : null);

// ── registro: fallos previos + lista negra ──
function leerRegistro() {
  let reg = { rondas: [], resumen_por_subtema: {} };
  try { reg = readJSON(REG); } catch (e) { console.warn('⚠ sin registro legible:', e.message); }
  const fallos = new Set();
  let pretestHecho = false;
  for (const r of reg.rondas || []) {
    // solo la ronda del examen real 2026-II levanta la lista negra; el PRE-TEST DE ARRANQUE (PRETEST_ARRANQUE_*, ítems 2024-2A→2025-2) nunca
    const esArranque = /^PRETEST_ARRANQUE/i.test(r.id || '');
    if (!esArranque && (/PRETEST_2026-II/i.test(r.id || '') || /PRETEST_2026-II/i.test(r.tema || '') || (r.tipoRonda === 'pretest' && /2026-2\b|2026-II/i.test(r.fuente_preguntas || r.tema || '')))) pretestHecho = true;
    for (const q of [...(r.preguntas || []), ...(r.preguntas_repaso || [])]) if (q.ok === false) { fallos.add(norm(q.tema || q.subangulo)); if (q.subangulo) fallos.add(norm(q.subangulo)); }
  }
  const debiles = new Set(Object.entries(reg.resumen_por_subtema || {}).filter(([, v]) => /debil/i.test(v.estado || '')).map(([c]) => c));
  return { fallos, debiles, pretestHecho, reg };
}
// P2 (propuesta F1, 18-oct-2026): fallos RECIENTES por código y código:sub-eje (rondas con preguntas[] de los 7 días previos a `fecha`;
// fallo = ok false o acierto NO ciego —confianza adivinada/dudosa—). Los exports del runner traen codigo + sub_eje por pregunta.
function fallosRecientes(reg, fecha) {
  const desde = addDays(fecha, -7); const porCod = new Map(), porSub = new Set();
  for (const r of reg.rondas || []) {
    const fin = ESTADO.finReal(String(r.id || '').toLowerCase()); // v7.02e: ronda de un runner en «hechos» → su día REAL de fin (el export trae la fecha de PLAN)
    for (const q of [...(r.preguntas || []), ...(r.preguntas_repaso || [])]) {
      const f = fin ? fin.real : (q.fecha || r.fecha); if (!f || f < desde || f >= fecha) continue;
      if (!(q.ok === false || q.acierto_por_suerte === true)) continue;
      const c = poolCode(q.codigo || ''); if (!c || c === 'MIX') continue;
      porCod.set(c, (porCod.get(c) || 0) + 1); if (q.sub_eje) porSub.add(c + ':' + q.sub_eje);
    }
  }
  return { porCod, porSub };
}
const enListaNegra = (it) => /2026-2\b|2026-II/i.test([it.verificado_contra, it.molde, it.fuente].join(' '));
// v6.02d (18-oct-2026, F1): lo que ve Joseph (runner HTML + su .json + public/encaps/bp) NO nombra el examen reservado como pre-test
// (ni su proceso ni lo que preguntó ese comité): las marcas de lista negra de las salidas usan la clave `_meta.lista_negra_pretest`
// (antes `lista_negra_2026_II`) con texto neutro, y --refrescar aborta si una salida conserva una mención mientras la lista negra sigue VIGENTE.
const LN_VIGENTE = 'VIGENTE: ningún ítem deriva del examen reservado como pre-test';
const FP_LN_ARRANQUE = 'el examen reservado como pre-test de la intensiva queda fuera (lista negra)'; // cola de fuente_preguntas del pre-test de arranque
const LN_MENCION = /2026[-_ ]?II(?![A-Za-z])|2026-2(?!\d)|examen de agosto(?: de)?[ -]?2026|comit[eé] (?:del? )?2026/i; // misma regla que sync_encaps_bp_web.js

// ── v6.10e (revisión del 18-nov · dias-1920-1) · BASE CERO, regla de Joseph del 18-nov-2026: «toda pregunta de evaluación es REAL, de un banco real con su
//   id/fuente; nada de preguntas generadas» ──
// Desde el mié 18-nov-2026 las salidas del runner (eval anclada · banco del día · mini-sim) solo llevan ítems de EXAMEN REAL con clave oficial (origen
// 'examen_real', ids R-…): ni N- (redacción propia a partir del Compendio López) ni BP- (espejos v1 sobre moldes reales). Si el stock real libre de un
// código no llega, la cadena de fallback solo re-testea REALES (ya usados, retest: true); nunca rellena con N- ni BP-. El stock real son los 300 ítems
// con clave de 2024-2A · 2025-1A · 2025-2 (2026-1 no tiene clave y 2026-II es el pre-test reservado): con los códigos críticos ya consumidos (II-3 y III-5
// sin reales libres), lo que falte se re-testea — decisión de Joseph si quiere otro banco real (QX / Theomed). --check lo vigila.
const BASE_CERO_DESDE = '2026-11-18';
const esPreguntaReal = (it) => it.origen === 'examen_real' && /^R-/.test(String(it.id || ''));
const poolBaseCero = (pool, fecha) => (fecha >= BASE_CERO_DESDE ? pool.filter(esPreguntaReal) : pool);
// ── v7.01k (lun 7-dic-2026 · política de preguntas GENERADAS del chat de plan; autorización de Joseph de las 08:32, vía el chat ENCAPS) ──
//   La MEDICIÓN sigue siendo solo real: n, % ciego, gates y pronóstico = ítems R-. Una GENERADA (id «G-<código>-<NNN>», origen «generada», con patron_de,
//   verificado {fuente, ref} y generada_el) NUNCA entra en la selección automática (poolBaseCero la deja fuera): solo como RELLENO del hueco de un ítem
//   EXPUESTO de un runner ya armado (--sustituir), cuando no queda real libre del código ni de un vecino del subtema. Va `fuera_de_n`: se ve igual al
//   responder; el resultado la marca «GENERADA · fuera del % ciego» y la exporta aparte (preguntas_generadas · generadas{n,ok,seguras} · «|gen=x/y»).
//   El repo es PÚBLICO: se rechaza la que cite Theomed / QX. Nunca en el 2026-II ni en un sim100 (exámenes enteros reservados).
const esGenerada = (it) => !!it && it.origen === 'generada' && /^G-/.test(String(it.id || ''));
const FUENTE_PRIVADA = /theo[\s_-]*med|(?<![a-z])qx(?![a-z])|qx[\s_-]*(?:med|banqueo)|campus\.academia|(?:drive|docs|sheets)(?:\.usercontent)?\.google/i; // revisión v7.01k: \bqx\b no veía «12_QX_Banqueo», «QX_MEDIC», «QxBanqueo», «Theo Med» ni enlaces de Drive
const TXT_GEN = 'GENERADA · fuera del % ciego';
// revisión v7.01k (hallazgo 2): ítems EXPUESTOS = vistos fuera de un runner (con su clave: un banco de academia, un post-test) → ninguna selección automática
//   los vuelve a dar, ni como ciegos ni como re-test: los de BANCO_PROPIO/_expuestos.json (los pasa el chat ENCAPS; el «_» lo deja fuera del pool) + los «fuera»
//   de _meta.sustituciones de toda salida. usadosPrevios e idsDesde los suman; --check avisa si uno sigue en una salida pendiente sin sustituir.
const EXPUESTOS_F = path.join(BANCO, '_expuestos.json');
function expuestosFichero() {
  if (!fs.existsSync(EXPUESTOS_F)) return [];
  const j = readJSON(EXPUESTOS_F);
  if (!Array.isArray(j.items)) throw new Error('_expuestos.json: «items» debe ser una lista');
  for (const x of j.items) if (!/^R-/.test(String(x.id || '')) || !/^\d{4}-\d\d-\d\d$/.test(String(x.desde || '')) || !x.via || FUENTE_URL.test(JSON.stringify(x))) throw new Error(`_expuestos.json: entrada no válida ${JSON.stringify(x)} (id R-, desde AAAA-MM-DD, via; sin enlaces)`);
  return j.items;
}
const FUENTE_URL = /https?:|drive\.google|docs\.google/i;
function expuestosIds() {
  const s = new Set(expuestosFichero().map((x) => x.id));
  for (const f of fs.readdirSync(BANCO)) { if (!USADOS_RE.test(f)) continue; try { for (const x of ((readJSON(path.join(BANCO, f))._meta || {}).sustituciones || [])) s.add(x.fuera); } catch (e) { /* ignorar */ } }
  return s;
}
function erroresGenerada(it, codigo) {
  const e = [], ABCD = ['A', 'B', 'C', 'D'], v = (it && it.verificado) || {};
  if (!esGenerada(it)) e.push('no es un G- con origen «generada»');
  if (codigo && it.codigo !== codigo) e.push(`código ${it.codigo} ≠ ${codigo} (el del ítem que sustituye)`);
  if (!/^R-/.test(String((it || {}).patron_de || ''))) e.push('sin patron_de (el R-id cuyo patrón imita)');
  if (!v.fuente || !v.ref) e.push('sin verificado {fuente, ref}');
  if (!/^\d{4}-\d\d-\d\d$/.test(String((it || {}).generada_el || ''))) e.push('sin generada_el');
  if (!it || !it.enunciado || !it.opciones || ABCD.some((k) => !it.opciones[k]) || Object.keys(it.opciones).length !== 4 || !ABCD.includes(it.clave)) e.push('enunciado / opciones A-D / clave incompletos');
  if (FUENTE_PRIVADA.test(JSON.stringify(it || {}))) e.push('cita Theomed / QX: no entra en el repo público');
  if (LN_MENCION.test(JSON.stringify(it || {}))) e.push('menciona el examen reservado como pre-test');
  return e;
}
const OVERRIDE_TXT = 'el override que propone el próximo mini-sim (gen_encaps_semana.js)'; // v6.10e (dias-1920-9): sin día fijo (con el alias de corrida_s1 el mini-sim del viernes de plan se hace el lunes)
// v6.10i (remate de la revisión del 18-nov · regla de Joseph: toda pregunta de evaluación es REAL): un ítem repetido es un RE-TEST de la MISMA pregunta
//   real (nunca «rehecha con otro enfoque» / «rehechas en otro orden»); los textos que ve Joseph en el runner lo dicen así. TEXTO_VETADO lo vigila --check.
const RETEST_TXT = 're-test de las mismas preguntas reales, sin la clave';
// v6.10z-d (lun 23-nov, chat ENCAPS): + la definición vieja del % CIEGO («% CIEGO = seguras/total»): es correctas Y seguras ÷ total (FASE_INTENSIVA_2027-I.md)
const TEXTO_VETADO = /otro enfoque|rehech|rehaz|del tema de AYER \((?:D1|lunes)|que SUSTITUYÓ el pre-test|\bpropio #|sim100 propio|% CIEGO = seguras/i;
// día REAL en que se hace una sesión con fecha de PLAN (alias de corrida_s1; gemelo node de fechasV6.fechaRealDe): el runner muestra el día real en su
//   cabecera (el fichero, el id y la fecha del export siguen en fecha de PLAN: el registro y gen_encaps_semana.js trabajan con ella)
const realDeEncaps = (plan) => { try { return require('./gen_fechas_v6').fechaRealDe(plan, undefined, 'encaps') || plan; } catch (e) { return plan; } };
const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fechaVis = (plan) => { const r = realDeEncaps(plan); return `${WD[dowDe(r)].toLowerCase()} ${Number(r.slice(8))}-${MESES_C[Number(r.slice(5, 7)) - 1]}`; };
// v6.10w (pendientes de la revisión): «de ayer» solo cuando la sesión anterior (fecha de PLAN) cae el día REAL anterior al de la eval; si no, «del <día real>»
//   (con el alias de corrida_s1 la sesión anterior de plan puede caer 2+ días reales antes, o en otro día que el que decía el runner)
const relSesionAnterior = (saPlan, fechaPlan) => (realDeEncaps(saPlan) === addDays(realDeEncaps(fechaPlan), -1) ? 'de ayer' : `del ${fechaVis(saPlan)}`);
const DIA_VIS_RE = '(?:de ayer|del (?:lun|mar|mié|jue|vie|sáb|dom) \\d{1,2}-(?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic))';
/** v6.10w: las fechas de la sesión anterior en el texto de una salida YA ARMADA, por día REAL (sin tocar ítems): «pre-test de arranque del X sustituyó
 *  (pretest_arranque_F» → fechaVis(F) · «pre-test de arranque de ayer (pretest_arranque_F;» y «código de ayer C» → relSesionAnterior. */
function textoFechasReales(t, doc) {
  let x = String(t);
  x = x.replace(/pre-test de arranque del ([^()]+?) sustituyó \((pretest_arranque_(\d{4}-\d\d-\d\d))/g, (m0, v, pa, f) => `pre-test de arranque del ${fechaVis(f)} sustituyó (${pa}`);
  const sa = ((doc && doc._meta) || {}).sesion_anterior || {};
  if (sa.fecha && doc.fecha) {
    const rel = relSesionAnterior(sa.fecha, doc.fecha);
    x = x.replace(new RegExp(`pre-test de arranque ${DIA_VIS_RE} \\((pretest_arranque_\\d{4}-\\d\\d-\\d\\d);`, 'g'), (m0, pa) => `pre-test de arranque ${rel} (${pa};`);
    x = x.replace(new RegExp(`código ${DIA_VIS_RE} (?=[IV]+-)`, 'g'), `código ${rel} `);
  }
  return x;
}
// instrucciones de la eval anclada: «del tema de AYER» solo cuando hay un código de la sesión anterior (no en el D1 ni tras el mini-sim)
const instrEval = (modo, paAyer) => (/fallos previos/i.test(modo) ? `5 preguntas ${modo.replace(/^[^:]*:\s*5Q /, '')} · ${modo.split(':')[0]}`
  : paAyer ? `5 preguntas · ${modo}` : `5 preguntas del código de la sesión anterior (${modo})`);
const WD_LARGO = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const tituloVis = (doc) => {
  const f = doc.fecha; const r = f ? ESTADO.diaProg(`${String(doc.id || '').toLowerCase()}.json`, realDeEncaps(f)) : f; const t = String(doc.titulo || ''); // v7.03c: un pendiente reprogramado, por su día de «programados»
  if (!r || r === f) return t;
  return t.replace(`${WD[dowDe(f)]} ${f}`, `${WD[dowDe(r)]} ${r}`).replace(`${WD_LARGO[dowDe(f)]} ${f}`, `${WD_LARGO[dowDe(r)]} ${r}`);
};

// ── pool del banco propio ──
function cargarPool(pretestHecho, conGeneradas = false) {
  const pool = []; const rechazados = []; const ids = new Set();
  for (const f of fs.readdirSync(BANCO)) {
    if (!f.endsWith('.json') || f.startsWith('_') || SALIDAS_RE.test(f)) continue;
    let j; try { j = readJSON(path.join(BANCO, f)); } catch (e) { console.warn('⚠ JSON ilegible', f); continue; }
    for (const it of j.items || []) {
      if (!conGeneradas && (esGenerada(it) || it.origen === 'generada' || /^G-/.test(String(it.id || '')))) continue; // revisión v7.01k (hallazgo 9): una G- nunca entra en la selección automática ni en el inventario (solo --sustituir y --check)
      if (!it.id || !it.codigo || !it.enunciado || !it.opciones || !it.clave) { rechazados.push([f, it.id || '?', 'campos incompletos']); continue; }
      if (ids.has(it.id)) { rechazados.push([f, it.id, 'id duplicado']); continue; }
      if (!pretestHecho && enListaNegra(it)) { rechazados.push([f, it.id, 'LISTA NEGRA (examen reservado como pre-test)']); continue; }
      ids.add(it.id);
      pool.push({ ...it, area: it.area || areaDe(it.codigo), _file: f });
    }
  }
  return { pool, rechazados };
}
// ids ya consumidos en CUALQUIER salida del runner (minisim_/banco_/eval_), salvo la que se está (re)generando
// y salvo las salidas de `ignorar` (ficheros de la misma semana que --semana va a sobrescribir después)
function usadosPrevios(base, ignorar = new Set()) {
  const usados = new Set();
  for (const f of fs.readdirSync(BANCO)) {
    if (!USADOS_RE.test(f) || f === `${base}.json` || (ignorar.has(f) && !estadoDe(f))) continue; // v7.02e: un runner con estado nunca se «ignora» · revisión v7.02e (fuga 0): un ANULADO no se salta: sus ítems quedan CONSUMIDOS (nunca vuelven al pool ciego), porque encaps_retenidas.js y gen_encaps_manana.js ya liberan sus gemelos de academia y sus filas de cifras
    try { const doc = readJSON(path.join(BANCO, f)); if (estaSustituida(doc)) continue; for (const it of doc.items || []) usados.add(it.id); } catch (e) { /* ignorar */ }
  }
  for (const x of expuestosIds()) usados.add(x); // revisión v7.01k (hallazgo 2)
  return usados;
}
// P1 (propuesta F1, 18-oct-2026): ids de las salidas con fecha >= `fecha` (salvo `base` y las de `ignorar`): el fallback NO los re-testea
// (serían spoiler del mini-sim / banco de los próximos días, ya armados).
// v7.02g (revisión): «soltar» = runners cuyos ítems NO cuentan como futuro aunque retengan (el banco de AYER que ancla una eval: la eval queda BLOQUEADA hasta su registro)
function idsDesde(fecha, base, ignorar = new Set(), soltar = new Set()) {
  const fut = new Set();
  for (const f of fs.readdirSync(BANCO)) {
    if (!USADOS_RE.test(f) || f === `${base}.json` || (ignorar.has(f) && !estadoDe(f)) || soltar.has(f)) continue;
    const fe = (f.match(/(\d{4}-\d\d-\d\d)\.json$/) || [])[1]; const fin = ESTADO.finReal(f);
    // v7.02e: PENDIENTE = futuro sin fecha (sus ítems nunca se re-testean) · HECHO = cuenta su día real de fin, no su fecha de plan
    // revisión v7.02e (fuga 0): ANULADO = también futuro sin fecha: sus ítems nunca se vieron y sus gemelos de academia se practicaron con clave, así que ni
    //   ciegos (usadosPrevios) ni como «re-test de las mismas preguntas reales» (pasos 1-2 de la cadena de fallback, ANCLA_FALLOS, pre-test de ayer)
    if (!fe || (!ESTADO.retiene(f) && !ESTADO.anulado(f) && (fin ? fin.real : fe) < fecha)) continue; // v7.02f: retiene = pendiente o hasta_hecho
    try { const doc = readJSON(path.join(BANCO, f)); if (estaSustituida(doc)) continue; for (const it of doc.items || []) fut.add(it.id); } catch (e) { /* ignorar */ }
  }
  for (const x of expuestosIds()) fut.add(x); // revisión v7.01k (hallazgo 2): tampoco re-test de un expuesto
  return fut;
}
// una línea de INSERT de study_schedule → {dia, fecha, weekday, tipo, codigo, subtema, secundarios[], extra}
function parseFilaSQL(line) {
  const m = line.match(/^\('ENCAPS',(\d+),'([\d-]+)','([^']+)','([^']+)',(NULL|'[^']*'),'((?:[^']|'')*)'/);
  if (!m) return null;
  const jsons = [...line.matchAll(/'((?:[^']|'')*)'::jsonb/g)].map((x) => { try { return JSON.parse(x[1].replace(/''/g, "'")); } catch (e) { return null; } });
  const extra = jsons.length ? jsons[jsons.length - 1] : {};
  const secs = jsons.length >= 2 && Array.isArray(jsons[jsons.length - 2]) ? jsons[jsons.length - 2] : [];
  return { dia: +m[1], fecha: m[2], weekday: m[3], tipo: m[4], codigo: m[5] === 'NULL' ? null : m[5].replace(/'/g, ''), subtema: m[6].replace(/''/g, "'"), secundarios: secs, extra: extra || {} };
}
// v6.01: filas que ve el runner (fecha → fila), en dos fuentes:
//   1) _encaps_mantenimiento_2027.sql = F1 (MANTENIMIENTO dia 1-52, lun 19-oct → mié 30-dic en v6.02; v6.01: dia 1-57 desde el lun 12-oct);
//   2) _encaps_intensivo_2027.sql = CARRIL B 16:15 de la intensiva: extra.carril_b banqueo1h (filas 61-92 de v5.20 en su fecha) y
//      reposición con extra.carril_b.pendiente_f1 (filas que el corrimiento v6.01 dejó fuera de la F1) → fila banqueo1h normal, o fila
//      'mini_sim' si el pendiente es un mini-sim (v6.01: lun 22-feb, cola larga II-6 + II-10 · v6.02: + mar 2-mar, I-10 + V-6; extra = su receta íntegra)
//      (dia = dia de la intensiva; carril_b = {origen, dia_mant}); mini-sim absorbido por el SIM 100Q → tipo 'mini_sim_absorbido' (sin
//      salida: no se hace); el resto de días de la intensiva (reposición genérica, SIM, pre-test, cola) → tipo 'reposicion' /
//      'sin_carril_b' con codigo null (la eval del día siguiente cae en «fallos previos»).
//   Hasta v6.00 el runner leía SOLO el SQL de mantenimiento, que guardaba las 92 filas de v5.20 (61-92 = fechas del carril B).
const SQL_INT = path.join(__dirname, '_encaps_intensivo_2027.sql');
let _filasRunner = null;
/** v6.06 · v7.02f (revisión 4): fila propia del SÁBADO del pendiente F1 que viaja en extra.carril_sabado de su fila host (SQL de F1 o de la intensiva) */
function filaSabado(map, r, sql) {
  const cs = r.extra.carril_sabado || null; const ps = cs && cs.pendiente_f1 ? cs.pendiente_f1 : null;
  if (!ps || !cs.fecha || map.has(cs.fecha)) return;
  const baseS = { dia: r.dia, fecha: cs.fecha, weekday: 'Sáb', origen: `${sql} (carril SÁBADO ${cs.franja || ''} · fila host ${r.fecha})`, sabado: { franja: cs.franja || null, host: r.fecha, sim_n: cs.sim_n ?? null } };
  const cbS = { origen: ps.origen, dia_mant: ps.dia_mant, pendiente_f1: ps.corrimiento, ...(ps.runner ? { runner: ps.runner } : {}), carril: `SÁB ${cs.franja || ''}`.trim() };
  if (ps.tipo === 'mini_sim') map.set(cs.fecha, { ...baseS, tipo: 'mini_sim', codigo: null, subtema: ps.subtema, secundarios: ps.temas_secundarios || [], extra: ps.extra || {}, carril_b: cbS });
  else map.set(cs.fecha, { ...baseS, tipo: 'banqueo1h', codigo: ps.codigo, subtema: ps.subtema, secundarios: ps.temas_secundarios || [], extra: ps.extra || {}, carril_b: cbS });
}
function filasRunner() {
  if (_filasRunner) return _filasRunner;
  const map = new Map();
  const lineas = (p) => { try { return fs.readFileSync(p, 'utf8').split('\n').filter((l) => l.startsWith(`('ENCAPS',`)); } catch (e) { return []; } };
  for (const l of lineas(SQL_MANT)) { const f = parseFilaSQL(l); if (f) map.set(f.fecha, { ...f, origen: '_encaps_mantenimiento_2027.sql' }); }
  for (const l of lineas(SQL_INT)) {
    const r = parseFilaSQL(l); if (!r || map.has(r.fecha)) continue;
    const cb = r.extra.carril_b || null; const p = cb && cb.tipo === 'reposicion' ? cb.pendiente_f1 : null;
    const base = { dia: r.dia, fecha: r.fecha, weekday: r.weekday, origen: '_encaps_intensivo_2027.sql (carril B 16:15)' };
    if (cb && cb.tipo === 'banqueo1h') map.set(r.fecha, { ...base, tipo: 'banqueo1h', codigo: cb.codigo, subtema: cb.subtema, secundarios: cb.temas_secundarios || [], extra: cb.extra || {}, carril_b: { origen: cb.origen, dia_mant: cb.dia_mant } });
    else if (p && p.tipo === 'mini_sim') map.set(r.fecha, { ...base, tipo: 'mini_sim', codigo: null, subtema: p.subtema, secundarios: p.temas_secundarios || [], extra: p.extra || {}, carril_b: { origen: p.origen, dia_mant: p.dia_mant, pendiente_f1: p.corrimiento, ...(p.runner ? { runner: p.runner } : {}) } }); // v6.01: mini-sim F1 repuesto
    else if (p) map.set(r.fecha, { ...base, tipo: 'banqueo1h', codigo: p.codigo, subtema: p.subtema, secundarios: p.temas_secundarios || [], extra: p.extra || {}, carril_b: { origen: p.origen, dia_mant: p.dia_mant, pendiente_f1: p.corrimiento, ...(p.runner ? { runner: p.runner } : {}) } });
    else if (r.extra.minisim_absorbido) { const m = r.extra.minisim_absorbido; map.set(r.fecha, { ...base, tipo: 'mini_sim_absorbido', codigo: null, subtema: m.subtema || '', secundarios: [], extra: m.extra || {} }); }
    else map.set(r.fecha, { ...base, tipo: cb ? 'reposicion' : 'sin_carril_b', codigo: null, subtema: cb ? 'carril B · reposición genérica' : `sin carril B (${r.tipo})`, secundarios: [], extra: {}, regla: cb && typeof cb.regla === 'string' ? cb.regla : null }); // v6.02: + regla (la del SQL, derivada por la intensiva)
    // v6.06: CARRIL SÁBADO — el pendiente F1 del sábado viaja en la fila del viernes host (extra.carril_sabado): el runner lo ve como fila
    // propia del SÁBADO (dia = el del viernes host; claves de la app D{dia}:s_*) → --semana <lunes> arma banco_/eval_/minisim_<sábado>
    filaSabado(map, r, '_encaps_intensivo_2027.sql');
    // v7.00 (corrector, 28-nov-2026): CARRIL DOMINGO (09:30-10:30, dom 10-ene → dom 28-feb) — el pendiente F1 viaja en extra.carril_domingo del viernes host, como el del
    //   sábado: fila propia del DOMINGO (dia = el del viernes host; claves de la app D{dia}:o_*) → --semana <lunes> arma banco_/minisim_<domingo>. Antes no se leía:
    //   banco_2027-01-10 … y el mini-sim del dom 28-feb quedaban «POR GENERAR» para siempre (y el mini-sim caía en la rotación de respaldo de la cola larga)
    const cdm = r.extra.carril_domingo || null; const pdm = cdm && cdm.pendiente_f1 ? cdm.pendiente_f1 : null;
    if (pdm && cdm.fecha && !map.has(cdm.fecha)) {
      const baseD = { dia: r.dia, fecha: cdm.fecha, weekday: 'Dom', origen: `_encaps_intensivo_2027.sql (carril DOMINGO ${cdm.franja || ''} · fila host ${r.fecha})`, domingo: { franja: cdm.franja || null, host: r.fecha, sim_n: cdm.sim_n ?? null } };
      const cbD = { origen: pdm.origen, dia_mant: pdm.dia_mant, pendiente_f1: pdm.corrimiento, ...(pdm.runner ? { runner: pdm.runner } : {}), carril: `DOM ${cdm.franja || ''}`.trim() };
      if (pdm.tipo === 'mini_sim') map.set(cdm.fecha, { ...baseD, tipo: 'mini_sim', codigo: null, subtema: pdm.subtema, secundarios: pdm.temas_secundarios || [], extra: pdm.extra || {}, carril_b: cbD });
      else map.set(cdm.fecha, { ...baseD, tipo: 'banqueo1h', codigo: pdm.codigo, subtema: pdm.subtema, secundarios: pdm.temas_secundarios || [], extra: pdm.extra || {}, carril_b: cbD });
    }
  }
  return (_filasRunner = map);
}
// fila del runner para una fecha → {tipo, codigo, subtema, secundarios[], extra} (v6.01: F1 + carril B; antes solo el SQL de mantenimiento)
function filaSQL(fecha) { return filasRunner().get(fecha) || null; }
// v7.02f (revisión 4 · 6): el CARRIL SÁBADO de F1 (v7.01: sáb 12 y 19-dic, sáb 26-dic y sáb 2-ene) viaja en extra.carril_sabado de su fila host del SQL de
//   MANTENIMIENTO. Solo lo ven --banco <sábado> (lo que pide la guía del sábado; antes abortaba «no hay fila»), --semana (arma el banco del sábado, como
//   dice la guía) y la reserva de los 7 días de modoBanco. filasRunner no lo lleva: la eval del lunes sigue anclada a la fila del viernes (guía y Calendar)
let _sabF1 = null;
function filaSabadoF1(fecha) {
  if (filasRunner().has(fecha)) return null;
  if (!_sabF1) { _sabF1 = new Map(); let ls = []; try { ls = fs.readFileSync(SQL_MANT, 'utf8').split('\n').filter((l) => l.startsWith(`('ENCAPS',`)); } catch (e) { ls = []; } for (const l of ls) { const r = parseFilaSQL(l); if (r) filaSabado(_sabF1, r, '_encaps_mantenimiento_2027.sql'); } }
  return _sabF1.get(fecha) || null;
}
// rango sembrado (D1 y cierre reales, sin fechas hardcodeadas): v6.01 = D1 de la F1 → último día de la intensiva
function rangoSQL() {
  const fechas = [...filasRunner().keys()].sort();
  return { d1: fechas[0] || null, cierre: fechas[fechas.length - 1] || null, fechas };
}
function colaLargaDe(fecha) {
  const fila = filaSQL(fecha);
  if (fila && fila.extra && Array.isArray(fila.extra.cola_larga) && fila.extra.cola_larga.length) return { codigos: fila.extra.cola_larga, origen: fila.carril_b ? `_encaps_intensivo_2027.sql (${fila.sabado ? 'carril SÁBADO' : fila.domingo ? 'carril DOMINGO' : 'carril B'} · pendiente F1, fila mant. ${fila.carril_b.dia_mant})` : '_encaps_mantenimiento_2027.sql' }; // v6.06: + carril SÁBADO
  // fallback: rota COLA_LARGA por índice de viernes desde el D1 del régimen
  const d1 = new Date((rangoSQL().d1 || fecha) + 'T12:00:00Z'), d = new Date(fecha + 'T12:00:00Z');
  const k = Math.max(0, Math.floor((d - d1) / (7 * 864e5)));
  return { codigos: [COLA_LARGA[(2 * k) % COLA_LARGA.length].codigo, COLA_LARGA[(2 * k + 1) % COLA_LARGA.length].codigo], origen: 'rotación COLA_LARGA (fallback)' };
}

// ── selección con la receta fija (mini-sim de viernes) ──
function armarSet(fecha, pool, usados, cola, fallosReg, debiles) {
  const R = RECETA_MINISIM;
  const avisos = [];
  const cuota = { ...R.receta };
  const cand = pool.filter((it) => !usados.has(it.id));
  const prio = (it) => (it.reservado_para === fecha ? 0 : !it.reservado_para ? 1 : 2);
  const esFalloPrevio = (it) => !!it.fallo_previo && (fallosReg.has(norm(it.fallo_previo)) || debiles.has(it.codigo));
  const esCritico = (it) => it.critico === true || CRITICOS_V3.includes(it.codigo);
  const r = rng(fecha);
  const set = []; const usedIds = new Set();
  const cabe = (it) => cuota[it.area] > 0 && !usedIds.has(it.id);
  const toma = (it, motivo) => { set.push({ ...it, _motivo: motivo }); usedIds.add(it.id); cuota[it.area]--; };
  const ordena = (arr) => arr.slice().sort((a, b) => prio(a) - prio(b) || (esCritico(b) - esCritico(a)) || (a.id < b.id ? -1 : 1));
  // (a) cola larga: 5-6Q entre los 2 códigos (máx 3 por código)
  const [minCL, maxCL] = String(R.cola_larga_q).split('-').map(Number);
  let nCL = 0;
  for (const c of cola.codigos) { let k = 0; for (const it of ordena(cand.filter((x) => poolCode(x.codigo) === poolCode(c)))) { if (k >= 3 || nCL >= (maxCL || 6) || !cabe(it)) break; toma(it, 'cola_larga'); k++; nCL++; } }
  if (nCL < (minCL || 5)) avisos.push(`cola larga: solo ${nCL}Q disponibles de ${cola.codigos.join('+')} (receta ${R.cola_larga_q})`);
  // (b) fallos previos ≥ fallos_previos_min
  let nFP = set.filter(esFalloPrevio).length;
  for (const it of ordena(cand.filter((x) => esFalloPrevio(x) && !usedIds.has(x.id)))) { if (nFP >= R.fallos_previos_min) break; if (cabe(it)) { toma(it, 'fallo_previo'); nFP++; } }
  if (nFP < R.fallos_previos_min) avisos.push(`fallos previos: ${nFP}/${R.fallos_previos_min} (el registro solo tiene fallos en ${[...fallosReg].slice(0, 6).join(', ')}…)`);
  // (c) críticos ≥ criticos_min
  let nCR = set.filter(esCritico).length;
  for (const it of ordena(cand.filter((x) => esCritico(x) && !usedIds.has(x.id)))) { if (nCR >= R.criticos_min) break; if (cabe(it)) { toma(it, 'critico'); nCR++; } }
  // (d) relleno por área: rebotes → críticos → resto (siempre prefiriendo los reservados para esta fecha); barajado por semilla
  const rank = (it) => prio(it) * 10 + (REBOTE_V3.includes(it.codigo) ? 0 : esCritico(it) ? 1 : 2);
  for (const it of shuffle(cand.filter((x) => !usedIds.has(x.id)), r).sort((a, b) => rank(a) - rank(b))) if (cabe(it)) toma(it, 'relleno');
  // (e) balance viñeta/directa 50/50 ±2 mediante swaps dentro de la misma área
  const objetivo = Math.round(set.length * R.vineta_pct / 100);
  for (let iter = 0; iter < 10; iter++) {
    const nV = set.filter(esVineta).length; const diff = nV - objetivo;
    if (Math.abs(diff) <= 2) break;
    const quitarVineta = diff > 0;
    const sal = set.slice().reverse().find((x) => esVineta(x) === quitarVineta && x._motivo === 'relleno');
    const ent = sal && cand.find((x) => !usedIds.has(x.id) && x.area === sal.area && esVineta(x) !== quitarVineta && prio(x) < 2);
    if (!sal || !ent) break;
    set.splice(set.indexOf(sal), 1); usedIds.delete(sal.id); set.push({ ...ent, _motivo: 'relleno' }); usedIds.add(ent.id);
  }
  // verificación
  const faltan = Object.entries(cuota).filter(([, v]) => v > 0);
  if (faltan.length) avisos.push('cuotas sin cubrir: ' + faltan.map(([a, v]) => `${a}:${v}`).join(' '));
  // ronda c44 (revisión): también los críticos y la viñeta (antes solo la cola larga y los fallos previos): con el filtro de CIFRAS del mini-sim de F1 el 5/5
  //   (CHECKPOINT DEL AÑO, cuyo GATE lee el % ciego ACUMULADO de los críticos del §8 de PLAN_PRIMER_PUESTO, no solo los críticos del 5/5) salía con 1 crítico sin que nada lo dijera. Solo afecta a las salidas nuevas
  const nCRf = set.filter(esCritico).length, nVf = set.filter(esVineta).length, objV = Math.round(set.length * R.vineta_pct / 100);
  if (nCRf < R.criticos_min) avisos.push(`críticos: ${nCRf}/${R.criticos_min} (receta ≥${R.criticos_min}Q de los 8 críticos v3)`);
  if (Math.abs(nVf - objV) > 2) avisos.push(`viñeta: ${nVf}/${set.length} (receta ${R.vineta_pct} % ±2 = ${objV - 2}-${objV + 2})`);
  const reservadosOtro = set.filter((x) => x.reservado_para && x.reservado_para !== fecha).map((x) => x.id);
  if (reservadosOtro.length) avisos.push(`usa ítems reservados para otra fecha: ${reservadosOtro.join(', ')}`);
  // orden final: barajado con semilla = fecha (el orden real del examen no agrupa por área)
  const final = shuffle(set, r).map((it, i) => ({ n: i + 1, ...it }));
  const conteos = {
    por_area: Object.fromEntries(['II', 'I', 'V', 'III', 'IV'].map((a) => [a, final.filter((x) => x.area === a).length])),
    por_codigo: final.reduce((acc, x) => ((acc[x.codigo] = (acc[x.codigo] || 0) + 1), acc), {}),
    vinetas: final.filter(esVineta).length, directas: final.filter((x) => !esVineta(x)).length,
    criticos: final.filter(esCritico).length, fallos_previos: final.filter(esFalloPrevio).length,
    cola_larga: final.filter((x) => cola.codigos.map(poolCode).includes(poolCode(x.codigo))).length,
    verificados_clave_oficial: final.filter((x) => /CLAVE OFICIAL/i.test(x.verificado_contra || '')).length,
    moldes_no_verificables: final.filter((x) => /no verificable/i.test((x.verificado_contra || '') + (x.molde || ''))).map((x) => x.id),
  };
  return { items: final, conteos, avisos };
}

// v6.11 (ítem 30, lun 23-nov · chat ENCAPS): PLANTILLA 2 del runner, solo para las salidas que se generan DESDE AHORA: escribir() la marca en _meta.plantilla
//   cuando su HTML aún no existe; una salida que ya existe conserva la suya (sin marca = la 1). Los runners ya publicados (pretest_arranque_2026-11-18/19,
//   minisim_2026-11-20/27 y 2026-12-04, banco_/eval_ del 18 al 24-nov: víspera de dos líneas base ciegas) se re-emiten con la 1 byte a byte (--refrescar ·
//   --textos-reales · --sesion-pretest no los cambian) y --check no mira el HTML. La 2: (a) el export pone primero «Descargar .json» (baja <ID>.json, el que lee
//   --registrar) y los textos lo nombran (antes «Generar JSON» → guardar); (b) el pre-test de arranque dice su hora entera, 16:15-17:15 (antes «16:30 pre-test ·
//   17:10 cierre»); (c) la eval anclada de un día con TEST CIEGO de la misma fecha (pre-test · mini-sim · simulacro → _meta.soluciones_tras) no tiene
//   «Terminar y corregir»: «Terminar» guarda sin enseñar nada y las soluciones salen con «Ver soluciones», después del test.
const PLANTILLA_RUNNER = 2;
const plantillaDe = (base) => {
  if (!fs.existsSync(path.join(OUT_DIR, base + '.html'))) return PLANTILLA_RUNNER;
  try { return (readJSON(path.join(OUT_DIR, base + '.json'))._meta || {}).plantilla || 1; } catch (e) { return 1; }
};
const TEST_CIEGO_TXT = { pretest: 'pre-test', mini_sim: 'mini-sim', simulacro: 'simulacro' };
/** el test ciego (no sustituido) con la misma fecha de plan → su nombre («pre-test» · «mini-sim» · «simulacro»); si no hay, null */
const testCiegoDe = (fecha) => {
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => /^(pretest_|minisim_|sim100_).*\.json$/.test(x)).sort()) {
    let j = null; try { j = readJSON(path.join(OUT_DIR, f)); } catch (e) { continue; }
    if (j && j.fecha === fecha && TEST_CIEGO_TXT[j.tipoRonda] && !estaSustituida(j) && !ESTADO.anulado(f)) return TEST_CIEGO_TXT[j.tipoRonda]; // v7.02e: un test ciego anulado no retiene las soluciones de la eval
  }
  return null;
};
/** plantilla 2: la eval anclada de un día con test ciego lo lleva en _meta.soluciones_tras y sus instrucciones lo dicen (la 1 no se toca) */
function ajustaEvalCiega(doc) {
  if (doc.tipoRonda !== 'eval_anclada' || ((doc._meta || {}).plantilla || 1) < 2) return;
  const t = testCiegoDe(doc.fecha);
  if (t) doc._meta.soluciones_tras = t; else delete doc._meta.soluciones_tras;
  doc.instrucciones = String(doc.instrucciones || '').replace(/; (?:solución al final|sin solución al terminar: «Ver soluciones», después del [a-z-]+)\./, t ? `; sin solución al terminar: «Ver soluciones», después del ${t}.` : '; solución al final.');
}
// ── v7.02g (sáb 12-dic-2026 · fuga de la cabecera): con mostrar_codigo (solo el banco del día, modoBanco) la cabecera de cada pregunta pintaba
//   «código · subangulo · formato» ANTES de responder, y en los ítems de cola larga (set_reales_otros_1.json: 103/178 con subangulo = su sub_eje) el
//   subangulo es la etiqueta de la RESPUESTA (banco_2026-12-15 #7 y #14 «autocuidado», #11 «estilos vida» · banco_2026-12-16 #15 «depresion», #16
//   «categorizacion»). Desde la v7.02g la cabecera pinta solo CABECERA_CAMPOS (nunca subangulo ni sub_eje) y fugaCabecera() vigila esos campos al emitir
//   (html), en --check y en sync. Sin mostrar_codigo o SUSTITUIDA (no se resuelve) se conserva el trozo viejo a propósito (código muerto: su HTML sale
//   byte a byte igual y --refrescar no las re-emite). NO borrar CAB_SUB_VIEJO: el mismo literal vive en sync_encaps_bp_web.js.
const CABECERA_CAMPOS = ['codigo', 'formato'];
const CAB_SUB_VIEJO = "(it.subangulo?' · '+esc(it.subangulo):'')+"; // = sync_encaps_bp_web.js
const cabeceraNueva = (doc) => !!doc.mostrar_codigo && !estaSustituida(doc);
const cabeceraJS = (doc) => (cabeceraNueva(doc) ? CABECERA_CAMPOS.map((k) => `' · '+esc(it.${k}||'')`).join('+') : `' · '+(it.codigo||'')+${CAB_SUB_VIEJO}' · '+(it.formato||'')`);
// ¿una etiqueta visible delata una opción? minúsculas, sin tildes ni puntuación ni «de/la/y/vs…»; misma palabra = igual, plural en -s o raíz de 7+ letras
const VACIAS_ETQ = new Set('de del la las el los y e o u en a al por para con sin un una unos unas se su sus que lo le les vs'.split(' '));
const palabrasEtq = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((w) => w && !VACIAS_ETQ.has(w));
const singEtq = (w) => (w.length > 4 ? w.replace(/s$/, '') : w);
const prefEtq = (a, b) => { let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++; return k; };
const mismaPalabra = (a, b) => a === b || singEtq(a) === singEtq(b) || (a.length >= 7 && b.length >= 7 && prefEtq(a, b) >= 7);
const dentroEtq = (A, B) => A.length > 0 && A.some((w) => w.length >= 5) && A.every((a) => B.some((b) => mismaPalabra(a, b)));
function chocaConOpcion(etq, opcion) {
  const E = palabrasEtq(etq), O = palabrasEtq(opcion);
  if (!E.length || !O.length) return null;
  if (E.join(' ') === O.join(' ')) return 'es igual a';
  if (dentroEtq(E, O)) return 'está contenida en';
  if (dentroEtq(O, E)) return 'contiene';
  return null;
}
/** v7.02g: preguntas cuya cabecera (lo que se ve ANTES de responder) delata una opción; formato no se vigila (vocabulario cerrado: cifra · viñeta · directa) */
function fugaCabecera(doc) {
  if (!doc.mostrar_codigo || estaSustituida(doc)) return [];
  const out = [];
  for (const it of doc.items || []) for (const campo of CABECERA_CAMPOS.filter((k) => k !== 'formato')) for (const [k, v] of Object.entries(it.opciones || {})) {
    const t = it[campo] ? chocaConOpcion(it[campo], v) : null;
    if (t) out.push({ n: it.n, id: it.id, campo, etiqueta: it[campo], tipo: t, opcion: k, texto: v, correcta: k === it.clave });
  }
  return out;
}
// v7.02g (punto 3): eval anclada que re-testea (o se ancla a) un runner que aún no está hecho → portada «⛔ Hazla solo con … registrado» + confirm() en «Empezar»
const soloTrasDe = (doc) => (doc && doc.tipoRonda === 'eval_anclada' && Array.isArray((doc._meta || {}).solo_tras) && doc._meta.solo_tras.length ? doc._meta.solo_tras : null);
const RUNNER_TXT = { banco: 'el banco', minisim: 'el mini-sim', pretest_arranque: 'el pre-test de arranque', eval: 'la eval' };
const soloTrasTxt = (st) => st.map((x) => `${RUNNER_TXT[(/^([a-z_]+)_\d{4}/.exec(x.runner) || [])[1]] || x.runner} del ${fechaVis(x.fecha)} (${x.runner})`).join(' y ');
function conSoloTras(h0, doc) {
  const st = soloTrasDe(doc), txt = soloTrasTxt(st), n = st.reduce((a, x) => a + (x.n || 0), 0);
  let h = h0; const r = (a, b, q) => { const k = h.split(a).length - 1; if (k !== 1) throw new Error(`html (solo_tras) · ${q}: ${k} apariciones en la plantilla`); h = h.replace(a, () => b); };
  const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  r('<div id="intro" class="q">', `<div class="q" style="border:2px solid var(--bad)"><p><b class="bad">⛔ Hazla solo con ${e(txt)} ya hecho y registrado.</b> ${n ? `${n} de estas ${doc.n} preguntas son re-test de ese runner: ` : 'Esta eval se ancla a esa sesión: '}si aún no lo hiciste, no pulses «Empezar» ni mires las soluciones; avisa al chat ENCAPS.</p></div>\n<div id="intro" class="q">`, 'portada');
  r("$('#start').addEventListener('click',start);", `$('#start').addEventListener('click',()=>{if(!state.started&&!confirm(${JSON.stringify(`¿Ya hiciste y registraste ${txt}? Si no, no empieces esta eval: avisa al chat ENCAPS.`).replace(/</g, '\\u003c')}))return;start();});`, 'Empezar');
  return h;
}
/** v7.02g (punto 3): runners anteriores a la eval, aún sin hacer (con estado y sin «hechos», o sin estado y aún en su fecha), de los que re-testea o a los que se ancla */
function soloTrasEval(fecha, items, anclaF = [], base = `eval_${fecha}`) {
  const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10); // Lima
  const re = new Set(items.filter((x) => x.retest).map((x) => x.id)), out = [];
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => USADOS_RE.test(x) && x !== `${base}.json`).sort()) {
    let d; try { d = readJSON(path.join(OUT_DIR, f)); } catch (e) { continue; }
    if (estaSustituida(d) || !d.fecha || d.fecha >= fecha || ESTADO.finReal(f) || ESTADO.anulado(f)) continue;
    if (!(ESTADO.retiene(f) || (!estadoDe(f) && realDeEncaps(d.fecha) >= hoy))) continue;
    const n = (d.items || []).filter((x) => re.has(x.id)).length;
    if (n || anclaF.includes(f)) out.push({ runner: f.replace(/\.json$/, ''), fecha: d.fecha, n });
  }
  return out;
}
// ── runner HTML (autocontenido, sin librerías; localStorage con prefijo jmd- y try/catch) ──
function html(doc) { // v7.01k
  const fug = fugaCabecera(doc); // v7.02g: antes de emitir nada
  if (fug.length) throw new Error(`${doc.id}: la cabecera de ${fug.length} pregunta(s) delata una opción (${fug.slice(0, 4).map((x) => `#${x.n} ${x.campo} «${x.etiqueta}» ${x.tipo} ${x.opcion}) «${x.texto}»`).join(' · ')}): no se emite`);
  let h = htmlBase(doc);
  if (cabeceraNueva(doc) && h.includes(CAB_SUB_VIEJO)) throw new Error(`${doc.id}: la plantilla aún pinta el subangulo en la cabecera (v7.02g)`);
  if ((doc.items || []).some((it) => it.fuera_de_n)) h = conGeneradas(h);
  // revisión v7.01k (hallazgo 4): con sustituciones, otra clave de progreso en el navegador (un progreso viejo no se aplica al ítem nuevo); sin ellas, byte a byte igual
  const ns = (((doc._meta || {}).sustituciones) || []).length;
  if (soloTrasDe(doc)) h = conSoloTras(h, doc); // v7.02g (punto 3): solo las evals con _meta.solo_tras; las demás, byte a byte iguales
  if (ns) { const a = "const KEY='jmd-encaps-runner-'+DOC.id;"; if (h.split(a).length !== 2) throw new Error('html: la clave de progreso no sale una vez en la plantilla'); h = h.replace(a, () => `const KEY='jmd-encaps-runner-'+DOC.id+'~s${ns}';`); }
  return h;
}
/** v7.01k: el runner con RELLENO generado (fuera_de_n): n, % ciego, tablas y preguntas[] solo con los reales; la generada, marcada en la revisión y aparte en el export */
function conGeneradas(h0) {
  let h = h0; const r = (a, b, q) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(`conGeneradas · ${q}: ${n} apariciones en la plantilla`); h = h.replace(a, () => b); };
  r("const rows=DOC.items.map((it)=>{const tu=state.ans[it.n]||null,ok=tu===it.clave,conf=state.conf[it.n]||1;return {it,tu,ok,conf,seg:state.seg[it.n]||0};});",
    "const all=DOC.items.map((it)=>{const tu=state.ans[it.n]||null,ok=tu===it.clave,conf=state.conf[it.n]||1;return {it,tu,ok,conf,seg:state.seg[it.n]||0};}),G=all.filter((r)=>r.it.fuera_de_n),rows=all.filter((r)=>!r.it.fuera_de_n),gOk=G.filter((r)=>r.ok).length,gSeg=G.filter((r)=>r.ok&&r.conf===3).length;", 'filas');
  r("const nota=DOC.n===25?'<b>NOTA '+ok+'/25</b>", "const nota=DOC.n===25?'<b>NOTA '+ok+'/'+n+' reales (≈ '+Math.round(ok*25/n)+'/25)</b>", 'nota');
  // revisión v7.01k (hallazgo 5): gen_encaps_semana lee la nota del mini-sim en /25 → se exporta escalada (y la de los reales, aparte)
  r("pct_ciego:pct(seg,n),nota:ok,puntaje:ok+'/'+n,", "pct_ciego:pct(seg,n),nota:(DOC.n===25?Math.round(ok*25/n):ok),nota_reales:ok,puntaje:ok+'/'+n,", 'nota export');
  r("' · fallos '+(n-ok)+')", "' · fallos '+(n-ok)+') · n = '+n+' reales · <b>" + TXT_GEN.replace('GENERADA', 'generadas') + ": '+gOk+'/'+G.length+'</b> (seguras '+gSeg+')", 'resultado');
  r("rows.map((r)=>{const it=r.it;return '<div class=\"q\" style=\"margin:8px 0\"><h3>'+it.n+' · '", "all.map((r)=>{const it=r.it;return '<div class=\"q\" style=\"margin:8px 0\"><h3>'+(it.fuera_de_n?'<span class=bad>" + TXT_GEN + "</span> · ':'')+it.n+' · '", 'revisión');
  r("por_formato:Object.fromEntries(Object.entries(fmts).map(([k,v])=>[k,{n:v.n,ok:v.ok,seguras:v.seg}])),preguntas};",
    "por_formato:Object.fromEntries(Object.entries(fmts).map(([k,v])=>[k,{n:v.n,ok:v.ok,seguras:v.seg}])),preguntas,generadas:{n:G.length,ok:gOk,seguras:gSeg},preguntas_generadas:G.map((r)=>{const rv=state.rev[r.it.n]||{};return {n:r.it.n,id:r.it.id||null,origen:'generada',codigo:r.it.codigo||null,patron_de:r.it.patron_de||null,fecha:DOC.fecha,bloque:DOC.tipoRonda,tu:r.tu,correcta:r.it.clave,ok:r.ok,confianza:({1:'adivinada',2:'dudosa',3:'segura'})[r.conf],seg:r.seg,error:r.ok?null:(rv.error||null),causa:rv.causa||null,ruta:rv.ruta||null};})};", 'export');
  r("+(DOC.n===25?'|nota='+ok:'');", "+(DOC.n===25?'|nota='+Math.round(ok*25/n):'')+'|gen='+gOk+'/'+G.length;", 'línea');
  return h;
}
function htmlBase(doc) {
  const data = JSON.stringify(doc).replace(/<\/script/gi, '<\\/script');
  // v6.11 (ítem 30): plantilla 2 (solo salidas nuevas: PLANTILLA_RUNNER) · tras = el test ciego del mismo día; hasta después de él, la eval no enseña soluciones
  const v2 = ((doc._meta || {}).plantilla || 1) >= 2, tras = v2 && (doc.tipoRonda === 'eval_anclada' || doc.tipoRonda === 'pretest') ? doc._meta.soluciones_tras || null : null;
  // v7.03c: el pre-test de arranque cuyas preguntas vuelven ciegas en la eval de ese mismo día tampoco enseña nada al terminar (soluciones_tras = 'eval de las 16:15')
  const fem = /^eval/.test(tras || ''), delTras = `${fem ? 'de la' : 'del'} ${tras}`, elTras = `${fem ? 'la' : 'el'} ${tras}`, ESTE = doc.tipoRonda === 'pretest' ? 'Este pre-test' : 'Esta eval';
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${tituloVis(doc)}</title>
<style>
:root{color-scheme:light dark;--bg:#f6f4ee;--fg:#1a1d29;--card:#fff;--line:#d9d4c7;--acc:#0b2a4a;--gold:#b8860b;--ok:#1b7f3b;--bad:#b3261e;--mut:#6b6f7b}
@media(prefers-color-scheme:dark){:root{--bg:#0f1420;--fg:#e8e6df;--card:#182033;--line:#2a3450;--acc:#8fb6ff;--gold:#e0b64a;--ok:#5ad27a;--bad:#ff7b72;--mut:#9aa0b3}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,Segoe UI,Roboto,sans-serif}
header{position:sticky;top:0;background:var(--card);border-bottom:1px solid var(--line);padding:10px 16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;z-index:5}
h1{font-size:16px;margin:0}.pill{border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:12px;color:var(--mut)}
#timer{font-variant-numeric:tabular-nums;font-weight:700;font-size:20px;color:var(--acc)}#timer.low{color:var(--bad)}
main{max-width:960px;margin:0 auto;padding:16px}.q{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:12px 0}
.q h3{margin:0 0 8px;font-size:14px;color:var(--mut)}.q p{margin:0 0 10px}.opts label{display:block;padding:6px 8px;border-radius:8px;cursor:pointer}
.opts label:hover{background:color-mix(in srgb,var(--acc) 8%,transparent)}.conf{display:flex;gap:10px;margin-top:8px;font-size:13px;color:var(--mut);flex-wrap:wrap}
button{background:var(--acc);color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:600;cursor:pointer}button.sec{background:transparent;color:var(--acc);border:1px solid var(--acc)}
button:disabled{opacity:.5;cursor:not-allowed}.ok{color:var(--ok);font-weight:700}.bad{color:var(--bad);font-weight:700}
table{border-collapse:collapse;width:100%;margin:8px 0;font-size:13px}th,td{border:1px solid var(--line);padding:4px 6px;text-align:left}th{background:color-mix(in srgb,var(--acc) 10%,transparent)}
textarea{width:100%;min-height:180px;font:12px/1.4 ui-monospace,Consolas,monospace;background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:8px}
.exp{font-size:13px;border-left:3px solid var(--gold);padding:6px 10px;margin-top:8px;background:color-mix(in srgb,var(--gold) 8%,transparent)}
.rev{margin-top:8px;display:grid;gap:6px;grid-template-columns:1fr 2fr 1fr}select,input[type=text]{width:100%;padding:5px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--fg)}
.hidden{display:none!important}.wrap{overflow-x:auto}.note{font-size:12px;color:var(--mut)}.q.locked .opts label{cursor:default;opacity:.85}.q.locked .opts label.right{outline:2px solid var(--ok)}.q.locked .opts label.wrong{outline:2px solid var(--bad)}
</style></head><body>
<header><h1>${tituloVis(doc)}</h1><span class="pill">${doc.n} preguntas · ${doc.seg_por_q} s/Q · ${Math.round(doc.n * doc.seg_por_q / 60)} min</span><span class="pill">${doc.correccion_inmediata ? 'corrección inmediata (Palmerton)' : tras ? `vector v3 · modo examen: soluciones después ${delTras}` : 'vector v3 · modo examen: solución al final'}</span>
<span id="timer">--:--</span><span id="prog" class="pill">0/${doc.n}</span><button id="start">Empezar</button><button id="finish" class="sec" disabled>${tras ? 'Terminar' : 'Terminar y corregir'}</button><button id="reset" class="sec">Reiniciar</button></header>
<main>
${estaSustituida(doc) ? `<div class="q" style="border:2px solid var(--bad)"><p><b class="bad">⛔ SESIÓN SUSTITUIDA — NO RESOLVER ESTE BANCO.</b> ${ESTADO.anulado(String(doc._meta.sustituido_por)) ? `El ${doc.fecha} pasó a ${doc._meta.sustituido_por} (${doc._meta.sustituido_motivo || 'pre-test de arranque'}), que está ANULADA: no se hace y no se publica` /* v7.02f (revisión de la v7.02e, punto 5): su enlace ya no existe en la app */ : `El ${doc.fecha} se resuelve <b>${doc._meta.sustituido_por}.html</b> (${doc._meta.sustituido_motivo || 'pre-test de arranque'})`}. Este fichero se conserva solo como registro; sus ítems no cuentan como usados.</p></div>` : ''}
<div id="intro" class="q"><p><b>Instrucciones.</b> ${doc.instrucciones}</p><p class="note">Regla Palmerton: marca la <b>confianza</b> en cada ítem. Un acierto con confianza «adivinada» o «dudosa» NO cuenta como conocimiento (% CIEGO = correctas Y seguras ÷ total). El reloj no se detiene. ${v2 ? `${tras ? `${ESTE} NO se corrige al terminar: «Terminar» guarda tus respuestas en este navegador, sin enseñar nada; las soluciones, con «Ver soluciones», después ${delTras}. ` : ''}Al terminar${tras ? ' la corrección' : ''}: «Descargar .json» (en Exportar; queda en Descargas) → avisa en el chat ENCAPS; el <code>--registrar</code> lo corro yo (lo guarda en <code>TRACKING_ERRORES/RONDAS/</code>).` : 'Al terminar, exporta el JSON y guárdalo en <code>TRACKING_ERRORES/RONDAS/</code>; la línea de cierre va a <code>gen_encaps_semana.js --cerrar</code>.'}</p></div>
<div id="qs" class="hidden"></div>
<div id="res" class="hidden"></div>
</main>
<script>
const DOC=${data};
const KEY='jmd-encaps-runner-'+DOC.id;
let state={started:false,done:false,ans:{},conf:{},seg:{},startAt:null,left:DOC.n*DOC.seg_por_q,active:null,rev:{}};
function load(){try{const s=localStorage.getItem(KEY);if(s){const o=JSON.parse(s);if(o&&o.ans)state={...state,...o};}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
const $=(s)=>document.querySelector(s);const fmt=(s)=>{s=Math.max(0,s|0);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
function revela(it,d){if(!DOC.correccion_inmediata||!state.ans[it.n]||!state.conf[it.n])return;d.classList.add('locked');d.querySelectorAll('input').forEach((i)=>i.disabled=true);
 d.querySelectorAll('.opts label').forEach((l)=>{const v=l.querySelector('input').value;if(v===it.clave)l.classList.add('right');else if(v===state.ans[it.n])l.classList.add('wrong');});
 if(!d.querySelector('.exp')){const ok=state.ans[it.n]===it.clave;const e=document.createElement('div');e.className='exp';e.innerHTML=(ok?'<span class=ok>CORRECTO</span>':'<span class=bad>FALLO</span>')+' · <b>'+it.clave+') '+esc(it.respuesta||it.opciones[it.clave])+'</b>'+${cabeceraNueva(doc) ? "(it.subangulo?'<br><span class=note>Sub-ángulo: '+esc(it.subangulo)+'</span>':'')+" : ''}(it.explicacion?'<br>'+esc(it.explicacion):'')+(it.fuente?'<br><span class=note>Fuente: '+esc(it.fuente)+'</span>':'')+(it.verificado_contra?'<br><span class=note>Verificado contra: '+esc(it.verificado_contra)+'</span>':'');d.appendChild(e);}}
function render(){const box=$('#qs');box.innerHTML='';DOC.items.forEach((it)=>{const d=document.createElement('div');d.className='q';d.dataset.n=it.n;
 d.innerHTML='<h3>Pregunta '+it.n+' de '+DOC.n+(DOC.mostrar_codigo?${cabeceraJS(doc)}:'')+(it.retest?' · <span style="opacity:.7;font-weight:normal">re-test (misma pregunta real)</span>':'')+'</h3><p>'+esc(it.enunciado)+'</p><div class="opts">'+
 Object.entries(it.opciones).map(([k,v])=>'<label><input type="radio" name="a'+it.n+'" value="'+k+'"'+(state.ans[it.n]===k?' checked':'')+'> <b>'+k+')</b> '+esc(v)+'</label>').join('')+'</div>'+
 '<div class="conf">Confianza: '+[1,2,3].map((c)=>'<label><input type="radio" name="c'+it.n+'" value="'+c+'"'+(state.conf[it.n]==c?' checked':'')+'> '+({1:'adivinada',2:'dudosa',3:'segura'})[c]+'</label>').join('')+'</div>';
 d.addEventListener('mouseenter',()=>state.active=it.n);d.addEventListener('focusin',()=>state.active=it.n);
 d.querySelectorAll('input[name=a'+it.n+']').forEach((r)=>r.addEventListener('change',()=>{state.ans[it.n]=r.value;save();prog();revela(it,d);}));
 d.querySelectorAll('input[name=c'+it.n+']').forEach((r)=>r.addEventListener('change',()=>{state.conf[it.n]=+r.value;save();revela(it,d);}));
 box.appendChild(d);if(state.ans[it.n]&&state.conf[it.n])revela(it,d);});}
function esc(s){return String(s).replace(/[&<>]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);}
function prog(){$('#prog').textContent=Object.keys(state.ans).length+'/'+DOC.n;}
let tick=null;function startTimer(){clearInterval(tick);tick=setInterval(()=>{if(state.done)return clearInterval(tick);state.left--;if(state.active)state.seg[state.active]=(state.seg[state.active]||0)+1;
 $('#timer').textContent=fmt(state.left);if(state.left<=120)$('#timer').classList.add('low');if(state.left%5===0)save();if(state.left<=0){finish(true);}},1000);}
function start(){state.started=true;state.startAt=state.startAt||new Date().toISOString();save();$('#intro').classList.add('hidden');$('#qs').classList.remove('hidden');$('#start').disabled=true;$('#finish').disabled=false;startTimer();}
function finish(auto){if(state.done)return;if(!auto){const sinConf=DOC.items.filter((it)=>state.ans[it.n]&&!state.conf[it.n]).length;if(sinConf){alert(sinConf+' pregunta(s) respondida(s) SIN confianza (adivinada / dudosa / segura). Es obligatoria: el % CIEGO se calcula con ella. Márcala y vuelve a Terminar.');return;}const sin=DOC.items.filter((it)=>!state.ans[it.n]).length;if(sin&&!confirm(sin+' preguntas sin responder. ¿Terminar igual? (quedan como fallo)'))return;}
 state.done=true;clearInterval(tick);save();$('#qs').classList.add('hidden');$('#finish').disabled=true;${tras ? 'fin();' : 'corregir();'}}
function corregir(){const res=$('#res');res.classList.remove('hidden');const rows=DOC.items.map((it)=>{const tu=state.ans[it.n]||null,ok=tu===it.clave,conf=state.conf[it.n]||1;return {it,tu,ok,conf,seg:state.seg[it.n]||0};});
 const n=rows.length,ok=rows.filter((r)=>r.ok).length,seg=rows.filter((r)=>r.ok&&r.conf===3).length,dud=ok-seg,pct=(a,b)=>b?Math.round(a/b*1000)/10:0;
 const grp=(f)=>{const m={};rows.forEach((r)=>{const k=f(r.it)||'—';(m[k]=m[k]||{n:0,ok:0,seg:0});m[k].n++;if(r.ok)m[k].ok++;if(r.ok&&r.conf===3)m[k].seg++;});return m;};
 const tabla=(t,m,orden)=>'<h3>'+t+'</h3><div class="wrap"><table><tr><th>'+t+'</th><th>n</th><th>ok</th><th>seguras</th><th>% bruto</th><th>% ciego</th><th>brecha = n×(1−ciego)</th></tr>'+
  (orden||Object.keys(m)).filter((k)=>m[k]).map((k)=>'<tr><td>'+k+'</td><td>'+m[k].n+'</td><td>'+m[k].ok+'</td><td>'+m[k].seg+'</td><td>'+pct(m[k].ok,m[k].n)+'</td><td>'+pct(m[k].seg,m[k].n)+'</td><td>'+(Math.round(m[k].n*(1-m[k].seg/m[k].n)*10)/10)+'</td></tr>').join('')+'</table></div>';
 const areas=grp((it)=>it.area),cods=grp((it)=>it.codigo),fmts=grp((it)=>it.formato_pretest||it.formato),subs=grp((it)=>it.sub_eje||it.subangulo);
 const nota=DOC.n===25?'<b>NOTA '+ok+'/25</b> (umbral ≥'+DOC.umbral+' · alerta <'+DOC.alerta+')':'<b>'+ok+'/'+n+'</b>'+(DOC.umbral?' (umbral '+DOC.umbral+'%)':'');
 let h='<div class="q"><h2 style="margin:0 0 6px">Resultado</h2><p>'+nota+' · % bruto <b>'+pct(ok,n)+'%</b> · <b>% CIEGO REAL '+pct(seg,n)+'%</b> (seguras '+seg+' · dudosas/adivinadas '+dud+' · fallos '+(n-ok)+') · tiempo usado '+fmt(DOC.n*DOC.seg_por_q-state.left)+'</p>'+
  tabla('Área',areas,['II','I','V','III','IV'])+tabla('Código',Object.fromEntries(Object.entries(cods).sort((a,b)=>b[1].n-a[1].n)))+(Object.keys(subs).length>1?tabla('Sub-eje',subs):'')+tabla('Formato',fmts)+'</div>';
 h+='<div class="q"><h2 style="margin:0 0 6px">Revisión ítem a ítem</h2><p class="note">Para cada fallo clasifica el tipo (knowledge: CONCEPTO · OLVIDO · CRONOLOGIA · transfer: CCSN · CONTEXTO · proceso: CAMBIO · TIEMPO · LECTURA), escribe la causa en una línea y la ruta (ANKI · OBSIDIAN · AMBOS). Se incluye en el export. Todo OLVIDO de cifra → tarjeta en ANKI_COLA/ENCAPS_Cifras_2027-I.csv esa misma tarde.</p>'+
  rows.map((r)=>{const it=r.it;return '<div class="q" style="margin:8px 0"><h3>'+it.n+' · '+(it.codigo||'')+(it.sub_eje?' · '+it.sub_eje:'')+' · '+(it.formato||'')+' · '+(r.ok?'<span class=ok>OK</span>':'<span class=bad>FALLO</span>')+' · tu: '+(r.tu||'—')+' · clave: <b>'+it.clave+'</b> · confianza: '+({1:'adivinada',2:'dudosa',3:'segura'})[r.conf]+' · '+r.seg+' s'+(r.ok&&r.conf<3?' · <span class=bad>acierto NO ciego</span>':'')+(r.seg>DOC.seg_por_q?' · <span class=bad>TIEMPO</span>':'')+'</h3><p>'+esc(it.enunciado)+'</p>'+
  '<div class="exp"><b>'+it.clave+') '+esc(it.respuesta||it.opciones[it.clave])+'</b>'+(it.explicacion?'<br>'+esc(it.explicacion):'')+(it.fuente?'<br><span class=note>Fuente: '+esc(it.fuente)+'</span>':'')+(it.verificado_contra?'<br><span class=note>Verificado contra: '+esc(it.verificado_contra)+'</span>':'')+'</div>'+
  (!r.ok||r.conf<3?'<div class="rev"><select data-n="'+it.n+'" data-k="error"><option value="">tipo de error…</option>'+['CONCEPTO','OLVIDO','CRONOLOGIA','CCSN','CONTEXTO','CAMBIO','TIEMPO','LECTURA'].map((e)=>'<option>'+e+'</option>').join('')+'</select><input type="text" data-n="'+it.n+'" data-k="causa" placeholder="causa en una línea (qué razonamiento te llevó ahí)"><select data-n="'+it.n+'" data-k="ruta"><option value="">ruta…</option><option>ANKI</option><option>OBSIDIAN</option><option>AMBOS</option></select></div>':'')+'</div>';}).join('')+'</div>';
 h+='<div class="q"><h2 style="margin:0 0 6px">Exportar</h2><p>${v2 ? '<button id="dl">Descargar .json</button> <button id="build" class="sec">Generar JSON de la ronda</button> <button id="copy" class="sec">Copiar</button>' : '<button id="build">Generar JSON de la ronda</button> <button id="copy" class="sec">Copiar</button> <button id="dl" class="sec">Descargar .json</button>'}</p><textarea id="out" readonly></textarea><p class="note" id="linea"></p></div>';
 res.innerHTML=h;
 res.querySelectorAll('[data-k]').forEach((el)=>el.addEventListener('change',()=>{const n=el.dataset.n;(state.rev[n]=state.rev[n]||{})[el.dataset.k]=el.value;save();}));
 const build=()=>{const fall={knowledge:{CONCEPTO:0,OLVIDO:0,CRONOLOGIA:0},transfer:{CCSN:0,CONTEXTO:0},proceso:{CAMBIO:0,TIEMPO:0,LECTURA:0}};const T={CONCEPTO:'knowledge',OLVIDO:'knowledge',CRONOLOGIA:'knowledge',CCSN:'transfer',CONTEXTO:'transfer',CAMBIO:'proceso',TIEMPO:'proceso',LECTURA:'proceso'};
  const preguntas=rows.map((r)=>{const rv=state.rev[r.it.n]||{};let err=r.ok?null:(rv.error||null);if(!r.ok&&!err&&r.seg>DOC.seg_por_q)err='TIEMPO';if(!r.ok){const e=err||'CONCEPTO';fall[T[e]][e]++;}
   return {n:r.it.n,id:r.it.id||null,codigo:r.it.codigo||null,sub_eje:r.it.sub_eje||null,subangulo:r.it.subangulo||r.it.subtema||null,formato:r.it.formato_pretest||r.it.formato||null,fecha:DOC.fecha,bloque:DOC.tipoRonda,tu:r.tu,correcta:r.it.clave,ok:r.ok,confianza:({1:'adivinada',2:'dudosa',3:'segura'})[r.conf],acierto_por_suerte:r.ok&&r.conf<3,seg:r.seg,error:err,causa:rv.causa||null,ruta:rv.ruta||null,fallo_previo:r.it.fallo_previo||null,retest:r.it.retest||null,fallback:r.it.fallback||null,citado_cifras:r.it.citado_cifras||null};});
  const tmed=Math.round(rows.reduce((a,r)=>a+r.seg,0)/n);
  const ronda={id:DOC.id,examen:'ENCAPS',tipoRonda:DOC.tipoRonda,fecha:DOC.fecha,inicio_lima:state.startAt?new Date(Date.parse(state.startAt)-18e6).toISOString().slice(0,16).replace('T',' '):null,codigo:DOC.codigo,tema:DOC.tema,sub_eje:DOC.sub_eje||null,fuente_preguntas:DOC.fuente_preguntas,vector_referencia:'v3 II30·I27·V21·III13·IV9',n:n,correctas_seguras:seg,correctas_dudosas:dud,fallos_por_tipo:fall,tiempo_medio_seg:tmed,tiempo_total_min:Math.round((DOC.n*DOC.seg_por_q-state.left)/60),pct_ciego:pct(seg,n),nota:ok,puntaje:ok+'/'+n,
   por_area:Object.fromEntries(Object.entries(areas).map(([k,v])=>[k,{n:v.n,ok:v.ok,seguras:v.seg}])),por_codigo:Object.fromEntries(Object.entries(cods).map(([k,v])=>[k,{n:v.n,ok:v.ok,seguras:v.seg,brecha:Math.round(v.n*(1-v.seg/v.n)*10)/10}])),por_formato:Object.fromEntries(Object.entries(fmts).map(([k,v])=>[k,{n:v.n,ok:v.ok,seguras:v.seg}])),preguntas};
  const fl=Object.values(fall).flatMap((g)=>Object.entries(g)).filter(([,v])=>v).map(([k,v])=>k+':'+v).join(',')||'CONCEPTO:0';
  const linea='ENCAPS|'+DOC.tipoRonda+'|'+DOC.fecha+'|'+DOC.codigo+'|n='+n+'|seg='+seg+'|dud='+dud+'|'+fl+'|t='+tmed+(DOC.sub_eje?'|sub='+DOC.sub_eje:'')+'|tema='+DOC.tema.replace(/\\|/g,'/')+(DOC.n===25?'|nota='+ok:'');
  $('#out').value=JSON.stringify(ronda,null,1);$('#linea').innerHTML=(['banco_dia','eval_anclada','carril_b'].includes(DOC.tipoRonda)?'Línea de cierre (NO la uses para registrar: no separa el REPASO de cifras; «Descargar .json» → avisa en el chat ENCAPS): ':'Línea de cierre (gen_encaps_semana.js --cerrar): ')+'<code>'+esc(linea)+'</code>';return ronda;};
 $('#build').addEventListener('click',build);$('#copy').addEventListener('click',()=>{build();$('#out').select();try{navigator.clipboard.writeText($('#out').value);}catch(e){document.execCommand('copy');}});
 $('#dl').addEventListener('click',()=>{const r=build();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(r,null,1)],{type:'application/json'}));a.download=DOC.id+'.json';a.click();});
 build();}
${tras ? `function fin(){if(state.verSol)return corregir();const res=$('#res');res.classList.remove('hidden');res.innerHTML='<div class="q"><h2 style="margin:0 0 6px">Respuestas guardadas</h2><p>${ESTE} se corrige <b>después ${delTras}</b>: no mires nada ahora. Al terminar ${elTras}, vuelve a abrir este runner en este mismo navegador y pulsa «Ver soluciones».</p><p><button id="versol">Ver soluciones</button></p></div>';
 $('#versol').addEventListener('click',()=>{if(!confirm('¿Ya terminaste ${elTras}? Las soluciones de ${ESTE.toLowerCase()} no se miran antes.'))return;state.verSol=true;save();corregir();});}
` : ''}load();render();prog();$('#timer').textContent=fmt(state.left);
if(DOC._meta&&DOC._meta.sustituido_por){$('#start').disabled=true;$('#finish').disabled=true;}
$('#start').addEventListener('click',start);$('#finish').addEventListener('click',()=>finish(false));
$('#reset').addEventListener('click',()=>{if(!confirm('¿Borrar respuestas y reiniciar el reloj?'))return;try{localStorage.removeItem(KEY);}catch(e){}location.reload();});
if(state.started&&!state.done){$('#intro').classList.add('hidden');$('#qs').classList.remove('hidden');$('#start').disabled=true;$('#finish').disabled=false;startTimer();}
if(state.done){$('#intro').classList.add('hidden');${tras ? 'fin();' : 'corregir();'}}
</script></body></html>`;
}

// v6.11 · ronda c44 (ítem 41, PROPUESTA del chat ENCAPS): un mini-sim de F1 (día REAL antes de la intensiva) no toma ningún ítem que una fila de
//   CIFRAS_CRITICAS_2027-I.md §3 cite en su «Fuente verificada» o le ligue CONCEPTOS_LIGADOS: mientras un mini-sim de F1 está solo programado (sin JSON) no
//   aparta filas de cifras (no tiene ítems) y esa fila pudo salir a las 18:00; descartado, el ítem sigue siendo ciego. Misma regla de ids que el filtro de
//   cifras de gen_encaps_manana.js (encaps_guia_catalogo.FUGA); los ítems del 2026-II no cuentan (su uso antes del pre-test es el permitido). Los mini-sims ya
//   armados no cambian (este filtro solo actúa al generar uno).
const FUGA = require('./encaps_guia_catalogo').FUGA;
// v7.00 (corrector, 28-nov-2026): + los mini-sims PENDIENTES de F1 que la v7.00 pasó a la intensiva (carril SÁBADO/DOMINGO: los antiguos 4/5 y 5/5 → dom 28-feb y
//   sáb 6-mar): sus filas de cifras ya salen en F1 (3, 7, 16 y 17-dic, dom 6-dic) y el cruce por concepto del chat ENCAPS (c46, CONCEPTOS_LIGADOS) los protegía a ellos
const esMinisimF1 = (fecha) => realDeEncaps(fecha) < require('./encaps_fechas').cargarF6E().encaps.intensiva_desde || (() => { const f = filaSQL(fecha); return !!(f && f.tipo === 'mini_sim' && f.carril_b && f.carril_b.pendiente_f1); })();
// ronda c44 (revisión): + los ids del CSV del mazo (la fuente única de la tabla, §4: una línea nueva del CSV cuenta antes de regenerar el .md; ahí el 2026-II se
//   escribe «fuente::2026-II-Qn» y la exclusión del 2026-II sí actúa)
function idsCitadosCifras() {
  const filas = FUGA.filasCifras(fs.readFileSync(path.join(ENCAPS, 'CIFRAS_CRITICAS_2027-I.md'), 'utf8'));
  const csv = FUGA.idsCSV(fs.readFileSync(path.join(ENCAPS, 'TRACKING_ERRORES', 'ANKI_COLA', 'ENCAPS_Cifras_2027-I.csv'), 'utf8'));
  return { filas, ids: new Set([...filas.flatMap((r) => r.items), ...csv].filter((id) => !/^2026-II-/.test(id))) };
}
// ronda c44 (revisión): «0 ítems citados» no es «ciego»: una fila SIN ítem real (normas, «Qn del 2026-II») puede responder un ítem por su concepto y el filtro
//   por id no la ve (lo cubre CONCEPTOS_LIGADOS, a mano). Al generar un mini-sim de F1, la consola lista, por cada ítem elegido, las filas sin ítem real de su
//   mismo código: la lista que el chat ENCAPS cruza (CONCEPTOS_LIGADOS en encaps_guia_catalogo.FUGA) antes de publicar
function cruceConcepto(items, filas) {
  const cods = (c) => String(c || '').replace(/[*★]/g, '').split('+').map((x) => x.trim()).filter(Boolean);
  return items.map((it) => ({ id: it.id, codigo: it.codigo, filas: filas.filter((r) => !r.items.length && cods(r.cod).some((c) => cods(it.codigo).includes(c))).map((r) => r.n) })).filter((x) => x.filas.length);
}

// ── modos ──
function modoMinisim(fecha) {
  const filaM = filaSQL(fecha);
  noResortear(`minisim_${fecha}`); if (runnerArmadoDe(filaM)) throw new Error(`${fecha}: es la reposición de F1 de ${runnerArmadoDe(filaM)} (ya armado): no se arma otro mini-sim`); // v7.02e
  const repuesto = !!(filaM && filaM.tipo === 'mini_sim' && filaM.carril_b); // v6.01: mini-sim F1 repuesto en el carril B 16:15 (no es viernes) · v6.06: o en el carril SÁBADO
  if (dowDe(fecha) !== 5 && !repuesto) console.warn(`⚠ ${fecha} no es viernes (${WD[dowDe(fecha)]})`);
  const { fallos, debiles, pretestHecho } = leerRegistro();
  const { pool: pool0, rechazados } = cargarPool(pretestHecho);
  const usados = usadosPrevios(`minisim_${fecha}`);
  let pool = poolBaseCero(pool0, fecha); // v6.10e: solo examen real desde el 18-nov
  let cifrasFuera = null, filasCif = null; const pool1 = pool; // ronda c44: mini-sim de F1 → fuera los ítems citados por una fila de CIFRAS_CRITICAS §3
  if (esMinisimF1(fecha)) {
    const { filas, ids: cit } = idsCitadosCifras(), fuera = pool.filter((it) => FUGA.itemsRealesDe(it.id).some((i) => cit.has(i)));
    filasCif = filas;
    const libres = fuera.filter((it) => !usados.has(it.id));
    pool = pool.filter((it) => !fuera.includes(it));
    cifrasFuera = { regla: 'ítems citados por una fila de CIFRAS_CRITICAS_2027-I.md §3 o por su CSV (ENCAPS_Cifras_2027-I.csv), o ligados por CONCEPTOS_LIGADOS: fuera del mini-sim de F1 (ronda c44)', candidatos_fuera: libres.length, ids: libres.map((x) => x.id).sort() };
    console.log(`mini-sim de F1: ${libres.length} ítem(s) candidato(s) fuera por estar citados en CIFRAS_CRITICAS §3 (${fuera.length - libres.length} más ya usados) · quedan ${pool.filter((x) => !usados.has(x.id)).length} candidatos`);
  }
  const cola = colaLargaDe(fecha);
  const { items, conteos, avisos } = armarSet(fecha, pool, usados, cola, fallos, debiles);
  const id = `MINISIM_${fecha}`;
  const doc = {
    id, titulo: repuesto ? `Mini-simulacro ENCAPS · ${WD[dowDe(fecha)]} ${fecha} · REPOSICIÓN F1 (${filaM.sabado ? `carril SÁBADO ${filaM.sabado.franja || ''}`.trim() : filaM.domingo ? `carril DOMINGO ${filaM.domingo.franja || ''}`.trim() : 'carril B 16:15'} · fila mant. ${filaM.carril_b.dia_mant} de la F1 ${String(filaM.carril_b.origen || '').replace('mantenimiento_', '')})` : `Mini-simulacro ENCAPS · viernes ${fecha}`, tipoRonda: 'mini_sim', fecha, codigo: 'MIX', tema: `mini-sim v3 · cola larga ${cola.codigos.join('+')}`,
    fuente_preguntas: `BANCO_PROPIO (${[...new Set(items.map((x) => x._file))].join(', ')}) · moldes 2024-2A→2026-1 · claves verificadas por ítem`,
    n: items.length, seg_por_q: RECETA_MINISIM.seg_por_q, umbral: RECETA_MINISIM.umbral_25, alerta: RECETA_MINISIM.alerta_25, mostrar_codigo: false,
    instrucciones: `25 preguntas mixtas (8 II · 7 I · 5 V · 3 III · 2 IV), 72 s por pregunta = 30 min. Cola larga de hoy: ${cola.codigos.join(' + ')}. Sin material, sin pausa; la corrección aparece solo al terminar.`,
    _meta: { generado: new Date().toISOString().slice(0, 10), receta: RECETA_MINISIM, cola_larga: cola, conteos, avisos, lista_negra_pretest: pretestHecho ? 'levantada (ronda del pre-test encontrada en el registro)' : LN_VIGENTE, rechazados: rechazados.slice(0, 20), pool_disponible: pool.filter((x) => !usados.has(x.id)).length, ...(cifrasFuera ? { cifras_fuera: cifrasFuera } : {}) },
    items: items.map(({ _file, _motivo, ...it }) => ({ ...it, motivo_seleccion: _motivo })),
  };
  console.log(`MINI-SIM ${fecha} · ${items.length}Q · áreas ${JSON.stringify(conteos.por_area)} · viñeta ${conteos.vinetas}/directa ${conteos.directas} · críticos ${conteos.criticos} · fallos previos ${conteos.fallos_previos} · cola larga ${conteos.cola_larga} (${cola.codigos.join('+')}, ${cola.origen}) · clave oficial ${conteos.verificados_clave_oficial}/${items.length}`);
  console.log('por código:', JSON.stringify(conteos.por_codigo));
  if (conteos.moldes_no_verificables.length) console.log('moldes no verificables contra clave oficial:', conteos.moldes_no_verificables.join(', '));
  if (rechazados.length) console.log('rechazados:', rechazados.length, rechazados.slice(0, 5).map((r) => r.join(' ')).join(' · '));
  for (const a of avisos) console.warn('⚠', a);
  if (filasCif) { // ronda c44 (revisión): cruce por concepto, antes de publicar (ver cruceConcepto)
    const cc = cruceConcepto(items, filasCif);
    if (cc.length) console.log(`cruce por concepto (CONCEPTOS_LIGADOS, a mano, antes de publicar): filas de CIFRAS_CRITICAS §3 sin ítem real del mismo código → ${cc.map((x) => `${x.id} (${x.codigo}): #${x.filas.join(', #')}`).join(' · ')}`);
  }
  if (items.length !== 25) {
    // ronda c44 (revisión): si el filtro de CIFRAS está activo, el ✗ dice cuánto pone él (antes, solo «cuotas sin cubrir»)
    const sin = cifrasFuera ? armarSet(fecha, pool1, usados, cola, fallos, debiles).items.length : null;
    console.error(`✗ el set no tiene 25 preguntas: no se escribe${cifrasFuera ? ` (el filtro de CIFRAS de la ronda c44 deja fuera ${cifrasFuera.candidatos_fuera} candidato(s); sin él saldrían ${sin}Q: genera el mini-sim antes que los bancos y evals que gastan esos ítems, o decide con el chat ENCAPS)` : ''}`);
    process.exit(1);
  }
  if (!DRY) { escribir(`minisim_${fecha}`, doc); }
}

// BANCO DEL DÍA (lun-jue 16:30-17:10): 16-20Q del código + sub-eje de la fila banqueo1h + 4-5Q del secundario
// ── v5.14 (19-sep): CADENA DE FALLBACK — una eval NUNCA sale con 0Q (ver cabecera). Devuelve la cadena usada; muta `items`. ──
const esReal = (it) => it.origen === 'examen_real' || /examen real/i.test(String(it.fuente || ''));
// v7.02f (revisión 3): las citadas por una fila de cifras (su clave se lee en un anexo; los banco_dia no retienen cifras) van al final de cada paso 3-5.
// v7.02g (punto 4, chat de plan): y además, en TODOS los pasos, solo entran si en toda la cascada no queda ninguna sin citar: completarConFallback({ citados,
//   conCitados: false }) las veta; fallbackEscalonado repite la cascada con ellas solo al final (y --registrar las separa como REPASO si su fila salió antes)
const CITADOS_DESDE_PASO = 1; // 1 = regla literal del chat de plan («en TODOS los pasos»): también el re-test de los pasos 1-2
const citadosEnPool = (pool) => { const cit = idsCitadosCifras().ids; return new Set(pool.filter((it) => FUGA.itemsRealesDe(it.id).some((i) => cit.has(i))).map((x) => x.id)); };
function completarConFallback(items, objetivo, { pool, usados, codigoPool, area, subEje, r, excluir = new Set(), futuro = new Set(), citados = new Set(), conCitados = true }) {
  const cadena = [];
  const tiene = new Set(items.map((x) => x.id));
  const usado = (x) => usados.has(x.id), libre = (x) => !usados.has(x.id);
  const otroSub = (l) => shuffle(l, r).sort((a, b) => ((a.sub_eje === subEje) - (b.sub_eje === subEje))); // otros sub-ejes primero (sort estable)
  const toma = (paso, fuente, lista) => {
    if (items.length >= objetivo) return;
    // v7.02f (revisión 3 · 4): dentro de cada paso, libres antes que usados (el paso 5 mezcla los dos) y, en cada grupo, las citadas por una fila de cifras al final
    const veta = (x) => !conCitados && paso >= CITADOS_DESDE_PASO && citados.has(x.id); // v7.02g
    const l0 = citados.size && paso >= 3 ? [...lista].sort((a, b) => (usado(a) - usado(b)) || (citados.has(a.id) - citados.has(b.id))) : lista;
    const l = l0.filter((x) => !tiene.has(x.id) && !excluir.has(x.id) && !futuro.has(x.id) && !veta(x)).slice(0, objetivo - items.length); // P1
    if (!l.length) return;
    for (const it of l) { items.push({ ...it, retest: usado(it) || undefined, fallback: paso, citado_cifras: citados.has(it.id) || undefined }); tiene.add(it.id); }
    const nc = l.filter((x) => citados.has(x.id)).length;
    cadena.push({ paso, fuente: nc ? `${fuente} · ${nc} citada(s) por cifras` : fuente, n: l.length });
  };
  const delCod = codigoPool ? pool.filter((x) => poolCode(x.codigo) === codigoPool) : [];
  toma(1, `reales de ${codigoPool} ya usados (${RETEST_TXT})`,otroSub(delCod.filter((x) => usado(x) && esReal(x))));
  toma(2, `otros sub-ejes de ${codigoPool} ya usados (re-test)`, otroSub(delCod.filter((x) => usado(x) && !esReal(x))));
  const delArea = area ? pool.filter((x) => x.area === area && poolCode(x.codigo) !== codigoPool) : [];
  const esV1 = (x) => x._file === 'banco_items_v1.json', esCL = (x) => /^set_(cola_larga|reales_otros)/.test(x._file || '');
  toma(3, `banco_items_v1 del área ${area} (libres)`, shuffle(delArea.filter((x) => esV1(x) && libre(x)), r));
  toma(3, `banco_items_v1 del área ${area} (ya usados, re-test)`, shuffle(delArea.filter((x) => esV1(x) && usado(x)), r));
  toma(4, `cola larga del área ${area} (libres)`, shuffle(delArea.filter((x) => esCL(x) && libre(x)), r));
  toma(4, `cola larga del área ${area} (ya usados, re-test)`, shuffle(delArea.filter((x) => esCL(x) && usado(x)), r));
  toma(5, `último recurso: cualquier ítem del área ${area || '?'} (libres primero)`, shuffle(delArea, r).sort((a, b) => usado(a) - usado(b)));
  toma(5, 'último recurso: cualquier ítem del pool (libres primero)', shuffle(pool, r).sort((a, b) => usado(a) - usado(b)));
  return cadena;
}
// v7.02g: escalones = [[excluir, conCitados, nota]]; cada uno recorre la cascada entera (pasos 1-5) solo si el anterior no llegó al objetivo
function fallbackEscalonado(items, objetivo, opts, escalones) {
  const cadena = [];
  for (const [excluir, conCitados, nota] of escalones) {
    if (items.length >= objetivo) break;
    const c = completarConFallback(items, objetivo, { ...opts, excluir, conCitados });
    cadena.push(...c.map((x) => (nota ? { ...x, fuente: `${x.fuente} (${nota})` } : x)));
  }
  return cadena;
}
const textoCadena = (c) => (c.length ? c.map((x) => `paso ${x.paso} ${x.fuente} (${x.n}Q)`).join(' · ') : 'sin ítems en toda la cadena');
function modoBanco(fecha, ignorar) {
  const fila = filaSQL(fecha) || filaSabadoF1(fecha); // v7.02f (revisión 6): + el carril sábado de F1
  if (!fila) throw new Error(`no hay fila para ${fecha} ni en _encaps_mantenimiento_2027.sql (F1) ni en el carril B de _encaps_intensivo_2027.sql (¿fin de semana/feriado o SQL no regenerado?)`);
  if (fila.tipo !== 'banqueo1h') throw new Error(`${fecha} es '${fila.tipo}', no banqueo1h (para viernes usar el mini-sim)`);
  noResortear(`banco_${fecha}`); // v7.02e
  if (FUERA_DE_FECHA[fecha]) throw new Error(`${fecha}: ${FUERA_DE_FECHA[fecha]} (v7.02e): banco_${fecha} no se genera`);
  { const oc = ocupan1615De(fecha); if (oc.length) throw new Error(`banco_${fecha}: las 16:15 de ese día son ${oc.join(' + ')} (_runners_estado.json › programados); el banco de su fila va a la reposición de F1 en la F2 (v7.02e)`); }
  if (runnerArmadoDe(fila)) throw new Error(`${fecha}: es la reposición de F1 de ${runnerArmadoDe(fila)} (ya armado): no se arma otro banco (v7.02e)`);
  const pa = pretestArranqueDe(fecha);
  if (pa && !has('--forzar')) throw new Error(`${fecha}: el contenido de esta sesión lo ocupa el PRE-TEST DE ARRANQUE (${pa}.html); banco_${fecha} queda sustituido y no se regenera (--forzar para ignorarlo)`);
  const { pretestHecho } = leerRegistro();
  const { pool: pool0, rechazados } = cargarPool(pretestHecho);
  const pool = poolBaseCero(pool0, fecha); // v6.10e: solo examen real desde el 18-nov
  const usados = usadosPrevios(`banco_${fecha}`, ignorar);
  const r = rng(fecha + 'banco');
  const codigoPool = poolCode(fila.codigo);
  const subEje = fila.extra.sub_eje || null;
  const secundario = (fila.secundarios.find((s) => s.rol === 'cola_larga') || {}).codigo || fila.extra.secundario || null;
  const cand = shuffle(pool.filter((it) => !usados.has(it.id)), r);
  const avisos = [];
  // principal: primero el sub-eje del día, luego otros sub-ejes del mismo código; 20Q máx, 16 mín; ≥40 % recall directo
  const delCodigo = cand.filter((it) => poolCode(it.codigo) === codigoPool);
  const delSub = delCodigo.filter((it) => subEje && it.sub_eje === subEje);
  const otrosSub = delCodigo.filter((it) => !(subEje && it.sub_eje === subEje));
  const principal = [];
  const objetivoP = Math.min(20, delCodigo.length);
  const tomaBalanceado = (lista, cupo) => {
    const dir = lista.filter(esRecallDirecto), vin = lista.filter((x) => !esRecallDirecto(x));
    while (principal.length < cupo && (dir.length || vin.length)) {
      const pctDir = principal.length ? principal.filter(esRecallDirecto).length / principal.length : 0;
      const it = (pctDir < 0.4 && dir.length) ? dir.shift() : (vin.length ? vin.shift() : dir.shift());
      principal.push(it);
    }
  };
  tomaBalanceado(delSub, objetivoP);
  if (principal.length < objetivoP) tomaBalanceado(otrosSub, objetivoP);
  let fallback = null;
  const n0 = principal.length; // v7.02f (revisión 3): las del código del día (para las instrucciones)
  if (principal.length < 16) {
    // v7.02f (revisión 3: banco_2026-12-16): el fallback no se queda las del código del SECUNDARIO (las 5 primeras libres, las que tomaría él): antes, el paso 5
    //   («cualquier ítem del pool») metió R-2025-2-Q16 (II-EMG) en el principal y el secundario II-EMG se quedó en 1Q
    const reservaSec = secundario && poolCode(secundario) !== codigoPool ? new Set(cand.filter((it) => poolCode(it.codigo) === poolCode(secundario)).slice(0, 5).map((x) => x.id)) : new Set();
    // v7.02f (revisión 3): tampoco se come los códigos de los bancos de los 7 días siguientes (las 20 primeras libres de su principal y las 5 de su secundario):
    //   antes, el paso 4 de banco_2026-12-15 (cola larga del área I) se llevó 2 de las 3 de I-OCC y el secundario I-OCC de banco_2026-12-17 se quedó en 1Q.
    //   Si con la reserva no llega a 16, segunda pasada sin ella (aviso). Y las citadas por una fila de cifras van al final de cada paso («despues»)
    const reservaProx = new Set(), codsProx = new Set();
    for (let k = 1; k <= 7; k++) {
      const y = filaSQL(addDays(fecha, k)) || filaSabadoF1(addDays(fecha, k)); // v7.02f (revisión 6): + el carril sábado de F1
      if (!y || y.tipo !== 'banqueo1h') continue;
      const s2 = (y.secundarios.find((x) => x.rol === 'cola_larga') || {}).codigo || y.extra.secundario || null;
      for (const [c, kk] of [[poolCode(y.codigo), 20], ...(s2 ? [[poolCode(s2), 5]] : [])]) {
        if (!c || c === codigoPool) continue;
        codsProx.add(c);
        for (const it of cand.filter((x) => poolCode(x.codigo) === c).slice(0, kk)) reservaProx.add(it.id);
      }
    }
    const citCif = citadosEnPool(pool);
    const optsFb = { pool, usados, codigoPool, area: areaDe(fila.codigo), subEje, r, citados: citCif, futuro: idsDesde(fecha, `banco_${fecha}`, ignorar) };
    const resTodo = new Set([...reservaSec, ...reservaProx]);
    const cadena = fallbackEscalonado(principal, 16, optsFb, [
      [resTodo, false, null],
      ...(reservaProx.size ? [[reservaSec, false, 'sin la reserva de los bancos siguientes']] : []),
      [resTodo, true, 'CON citadas por cifras: no quedaba ninguna sin citar'],
      ...(reservaProx.size ? [[reservaSec, true, 'CON citadas por cifras, sin la reserva de los bancos siguientes']] : []),
    ]); // P1 · v7.02g (punto 4): una sin citar reservada para otro banco va antes que una citada
    const nSinRes = cadena.filter((x) => /sin la reserva/.test(x.fuente)).reduce((a2, x) => a2 + x.n, 0);
    if (nSinRes) avisos.push(`principal: con la reserva de los bancos siguientes (${[...codsProx].join(' · ')}) no llegaba a 16 → ${nSinRes}Q sin ella`);
    const nCit = principal.filter((x) => x.fallback && x.citado_cifras).length;
    if (nCit) avisos.push(`principal: ${nCit}Q del fallback CITADAS por una fila de cifras (en toda la cascada no quedaba ninguna sin citar): --registrar las separa como REPASO si su fila salió antes de la sesión`);
    if (codsProx.size) avisos.push(`fallback: reservados los códigos de los bancos de los 7 días siguientes (${[...codsProx].join(' · ')})`);
    fallback = { motivo: `pool libre de ${codigoPool}: ${n0}Q principal (mínimo 16)`, cadena, n_fallback: principal.length - n0 };
    avisos.push(`principal: solo ${n0}Q libres de ${codigoPool} en el pool (receta 16-20) → FALLBACK ${principal.length - n0}Q: ${textoCadena(cadena)}`);
  }
  if (subEje && delSub.length + principal.filter((x) => x.sub_eje === subEje).length < 8) avisos.push(`sub-eje '${subEje}': solo ${principal.filter((x) => x.sub_eje === subEje).length}Q ciñéndose al sub-eje; el resto es del código`);
  // secundario: 4-5Q
  // v7.02f (revisión: banco_2026-12-16 llevaba R-2025-2-Q16 dos veces): completarConFallback mete COPIAS en principal → el secundario se filtra por id, no por referencia
  const idsP = new Set(principal.map((x) => x.id));
  // v7.02g (punto 4, «el secundario incluido»): primero las de su código SIN citar; una citada solo si en el pool libre no queda NINGUNA sin citar
  const citSec = citadosEnPool(pool);
  const delSec = secundario ? cand.filter((it) => poolCode(it.codigo) === poolCode(secundario) && !idsP.has(it.id)) : [];
  let sec = delSec.filter((it) => !citSec.has(it.id)).slice(0, 5);
  const secCit = delSec.filter((it) => citSec.has(it.id));
  if (secundario && sec.length < 4 && secCit.length) {
    if (cand.some((x) => !citSec.has(x.id) && !idsP.has(x.id) && !sec.includes(x))) avisos.push(`secundario ${secundario}: ${sec.length}Q sin citar; fuera ${secCit.length} citada(s) por una fila de cifras (${secCit.map((x) => x.id).join(', ')}): quedan ítems sin citar en el pool (v7.02g)`);
    else sec = [...sec, ...secCit.slice(0, 4 - sec.length).map((it) => ({ ...it, citado_cifras: true }))];
  }
  if (secundario && sec.length < 4) avisos.push(`secundario ${secundario}: solo ${sec.length}Q en el pool (receta 4-5)`);
  const items = [...principal, ...sec].map((it, i) => ({ n: i + 1, ...it, rol: principal.includes(it) ? 'principal' : 'secundario' }));
  if (!items.length) throw new Error('sin ítems');
  const conteos = { principal: principal.length, secundario: sec.length, recall_directo_pct: Math.round(100 * principal.filter(esRecallDirecto).length / Math.max(1, principal.length)), por_sub_eje: principal.reduce((a, x) => ((a[x.sub_eje || '?'] = (a[x.sub_eje || '?'] || 0) + 1), a), {}), reales: items.filter((x) => /CLAVE OFICIAL/i.test(x.verificado_contra || '')).length };
  const doc = {
    id: `BANCO_${fecha}`, titulo: `Banco del día ENCAPS · ${WD[dowDe(fecha)]} ${fecha} · ${fila.codigo}${subEje ? ' · ' + subEje : ''}`, tipoRonda: 'banco_dia', fecha, codigo: fila.codigo, sub_eje: subEje,
    tema: fila.subtema, fuente_preguntas: `BANCO_PROPIO (${[...new Set(items.map((x) => x._file))].join(', ')})`,
    n: items.length, seg_por_q: 90, umbral: 75, alerta: 60, mostrar_codigo: true, correccion_inmediata: true,
    instrucciones: `${principal.length}Q CIEGAS de ${fila.codigo}${subEje ? ' (sub-eje: ' + subEje + ')' : ''}${principal.length > n0 ? ` (${n0} del código; las otras ${principal.length - n0}, de otros códigos o en re-test porque su pool no llega: el código de cada una sale en la pregunta)` : ''} + ${sec.length}Q del secundario de cola larga ${secundario || ''}. Corrección INMEDIATA al marcar respuesta + confianza (Palmerton: intenta primero, luego lee la clave y recalibra). Meta crucero ≥75 % ciego. ${plantillaDe(`banco_${fecha}`) >= 2 ? `Al terminar: ${REG_CHAT} (el CIERRE DE SESIÓN de la app no vale aquí: no separa el REPASO de cifras).` : 'Al terminar: exporta el JSON → línea de cierre → gen_encaps_semana.js --cerrar.'}`,
    _meta: { generado: new Date().toISOString().slice(0, 10), fila_sql: { dia: fila.dia, tipo: fila.tipo, codigo: fila.codigo, sub_eje: subEje, secundario, instancia: fila.extra.instancia, de: fila.extra.de, ...(fila.carril_b ? { carril_b: fila.carril_b } : {}) }, conteos, avisos, lista_negra_pretest: pretestHecho ? 'levantada' : 'VIGENTE', rechazados: rechazados.slice(0, 10), pool_disponible_codigo: delCodigo.length - principal.length , ...(fallback ? { fallback } : {}) },
    items: items.map(({ _file, ...it }) => it),
  };
  console.log(`BANCO ${fecha} (${WD[dowDe(fecha)]}) · ${fila.codigo}${subEje ? ' · ' + subEje : ''} · ${principal.length}Q principal (${conteos.recall_directo_pct}% recall directo; sub-ejes ${JSON.stringify(conteos.por_sub_eje)}) + ${sec.length}Q secundario ${secundario || '—'} · reales ${conteos.reales}/${items.length} · quedan ${Math.max(0, delCodigo.length - principal.filter((x) => !x.fallback).length)}Q de ${codigoPool} en el pool`);
  for (const a of avisos) console.warn('⚠', a);
  if (!DRY) escribir(`banco_${fecha}`, doc);
}

// EVAL ANCLADA (mar-vie 16:15): 5Q del código de AYER = 3 cifras + 2 viñetas, solución al final; lunes = 5Q de fallos previos
function modoEval(fecha, ignorar) {
  const fila = filaSQL(fecha);
  if (!fila) throw new Error(`no hay fila para ${fecha} (F1 en _encaps_mantenimiento_2027.sql · carril B en _encaps_intensivo_2027.sql)`);
  noResortear(`eval_${fecha}`); // v7.02e
  if (FUERA_DE_FECHA[fecha]) throw new Error(`${fecha}: ${FUERA_DE_FECHA[fecha]} (v7.02e): eval_${fecha} no se genera`);
  let ayer = addDays(fecha, -1), filaAyer = filaSQL(ayer), back = 1;
  while (!filaAyer && back < 6) { back++; ayer = addDays(fecha, -back); filaAyer = filaSQL(ayer); }
  // D1 del régimen: no hay sesión anterior en el SQL → la eval anclada arranca en modo «fallos previos»
  if (!filaAyer) { ayer = null; filaAyer = { fecha: null, tipo: 'inicio_regimen', codigo: null, subtema: null, secundarios: [], extra: {} }; }
  // v7.02e: sesión anterior REAL = la corrección de esos runners (no la fila del SQL de la víspera) → modo «fallos previos» con su RE-TEST primero. Solo después
  //   de su corrección: los dos en «hechos» de _runners_estado.json y sus rondas en el registro (--registrar <export.json> --append); antes, no se genera
  const ancla = ANCLA_FALLOS[fecha] || null;
  if (ancla) {
    const sin = ancla.filter((b) => !ESTADO.finReal(b));
    if (sin.length) throw new Error(`eval ${fecha}: se ancla a los fallos de ${ancla.join(' + ')} y ${sin.join(', ')} aún no está(n) en «hechos» de _runners_estado.json: genérala después de su corrección (--registrar <export.json> --append de cada uno y su fin real en «hechos»)`);
    ayer = ancla.map((b) => ESTADO.finReal(b).real).sort().pop();
    if (ayer >= fecha) throw new Error(`eval ${fecha}: el fin real de ${ancla.join(' + ')} (${ayer}, «hechos» de _runners_estado.json) no es anterior a la eval`);
    filaAyer = { fecha: ayer, tipo: 'fallos_pretest', codigo: null, subtema: null, secundarios: [], extra: {} };
  }
  // v7.02g (punto 8): tras un MINI-SIM, la eval sale de SUS fallos registrados (rama «fallos previos»): sin él en «hechos» de _runners_estado.json no se genera
  //   (antes salía en silencio con fallos viejos del registro). Exentos: mini-sim ANULADO o sin salida (mini_sim_absorbido)
  if (!ancla && ayer && filaAyer.tipo === 'mini_sim') {
    const ra = runnerArmadoDe(filaAyer), ms = `${ra || `minisim_${ayer}`}.json`;
    if (fs.existsSync(path.join(OUT_DIR, ms)) && !ESTADO.anulado(ms)) {
      if (!ESTADO.finReal(ms)) throw new Error(`eval ${fecha}: re-testea los fallos de ${ms.replace(/\.json$/, '')}, que aún no está en «hechos» de _runners_estado.json: genérala tras el mini-sim REGISTRADO (--registrar <export.json> --append y su fin real en «hechos»)`);
      const idMs = readJSON(path.join(OUT_DIR, ms)).id, { reg: reg0 } = leerRegistro();
      if (!(reg0.rondas || []).some((x) => String(x.id || '').toUpperCase() === String(idMs).toUpperCase() && Array.isArray(x.preguntas) && x.preguntas.length)) console.warn(`⚠ eval ${fecha}: ${ms} está en «hechos» pero su ronda ${idMs} no tiene preguntas[] en _registro_resoluciones.json (--registrar <export.json> --append)`);
    }
  }
  const { fallos, debiles, pretestHecho, reg } = leerRegistro();
  const pool = poolBaseCero(cargarPool(pretestHecho).pool, fecha); // v6.10e: solo examen real desde el 18-nov
  const usados = usadosPrevios(`eval_${fecha}`, ignorar);
  // v6.10e (dias-1920-1): si el banco de la sesión anterior lo SUSTITUYÓ el pre-test de arranque, esa sesión fue el pre-test (no hubo banqueo1h)
  const paAyer = ayer ? pretestArranqueDe(ayer) : null;
  const itemsPA = paAyer ? (readJSON(path.join(OUT_DIR, `${paAyer}.json`)).items || []) : [];
  const rec = fallosRecientes(reg, fecha); // P2
  const r = rng(fecha + 'eval');
  const cand = shuffle(pool.filter((it) => !usados.has(it.id)), r);
  const esFalloPrevio = (it) => !!it.fallo_previo && (fallos.has(norm(it.fallo_previo)) || debiles.has(it.codigo));
  let items = []; let modo;
  if (filaAyer.tipo === 'mini_sim' || !filaAyer.codigo) {
    // v6.10i: «REALES (examen oficial con clave)» y sin «otro enfoque»; «tras el mini-sim» en vez de «lunes» (con el alias de corrida_s1 esa sesión no
    //   siempre cae en lunes). gen_encaps_guia.js reconoce el modo por «fallos previos»: no quitarlo.
    modo = filaAyer.tipo === 'inicio_regimen'
      ? 'D1 del régimen (sin sesión anterior): 5Q REALES (examen oficial con clave) de fallos previos del registro, críticos primero'
      : filaAyer.tipo === 'mini_sim' || filaAyer.tipo === 'mini_sim_absorbido' || filaAyer.tipo === 'sin_carril_b'
        ? 'tras el mini-sim: 5Q REALES (examen oficial con clave) de fallos previos del registro, críticos primero'
        : `sin código fijo en la sesión anterior (${filaAyer.tipo}): 5Q REALES (examen oficial con clave) de fallos previos del registro, críticos primero`; // v6.01: reposición genérica del carril B
    if (ancla) { // v7.02e: primero el RE-TEST (misma pregunta real, sin la clave) de lo fallado o acertado sin seguridad en esos pre-tests, ≤ 2 por código
      modo = `tras los pre-tests de arranque 1/2 y 2/2 (corregidos el ${fechaVis(ayer)}): 5Q REALES (examen oficial con clave) de fallos previos del registro: primero el RE-TEST de las que fallaste o acertaste sin seguridad en ellos, críticos primero`;
      const fut = idsDesde(fecha, `eval_${fecha}`, ignorar), exp = expuestosIds(), porC = {};
      const qs = ancla.flatMap((b) => {
        const id = b.toUpperCase(), ro = (reg.rondas || []).find((x) => x.id === id);
        if (!ro || !Array.isArray(ro.preguntas) || !ro.preguntas.length) throw new Error(`eval ${fecha}: falta la ronda ${id} con preguntas[] en _registro_resoluciones.json (node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> --append)`);
        return [...ro.preguntas, ...(ro.preguntas_repaso || [])]; // v7.02g: el REPASO de cifras también se re-testea
      });
      const malas = shuffle(qs.filter((q) => q.ok === false || q.acierto_por_suerte === true), r).sort((a, b) => (a.ok === false ? 0 : 1) - (b.ok === false ? 0 : 1));
      for (const q of malas) {
        if (items.length >= 5) break;
        const it0 = pool.find((y) => y.id === q.id), c = it0 ? poolCode(it0.codigo) : null;
        if (!it0 || exp.has(it0.id) || fut.has(it0.id) || items.some((y) => y.id === it0.id) || (porC[c] || 0) >= 2) continue;
        const { n: _n, ...it } = it0; void _n;
        items.push({ ...it, retest: true, motivo_seleccion: 're-test: fallo del pre-test de arranque' }); porC[c] = (porC[c] || 0) + 1; // sin «fallback»: gen_encaps_guia lo contaría como «sin usar del pool»
      }
    }
    const fp = cand.filter(esFalloPrevio).sort((a, b) => (CRITICOS_V3.includes(b.codigo) - CRITICOS_V3.includes(a.codigo)));
    items = items.concat(fp.filter((x) => !items.some((y) => y.id === x.id)).slice(0, Math.max(0, 5 - items.length))); // v7.02e (antes «items = fp.slice(0, 5)»; sin ancla, idéntico)
    // P2: después de los etiquetados, ítems libres del MISMO código + sub-eje que los fallos recientes, luego del mismo código
    //     (más fallos primero, críticos primero); como mucho 2 por código para que la eval cubra varios focos
    if (items.length < 5 && rec.porCod.size) {
      const peso = (it) => (rec.porSub.has(poolCode(it.codigo) + ':' + it.sub_eje) ? 1000 : 0) + (rec.porCod.get(poolCode(it.codigo)) || 0) * 10 + (CRITICOS_V3.includes(it.codigo) ? 1 : 0);
      const porCod = {}; for (const it of items) porCod[poolCode(it.codigo)] = (porCod[poolCode(it.codigo)] || 0) + 1;
      for (const it of cand.filter((x) => rec.porCod.has(poolCode(x.codigo)) && !items.some((y) => y.id === x.id)).sort((a, b) => peso(b) - peso(a))) {
        if (items.length >= 5) break; const c = poolCode(it.codigo); if ((porCod[c] || 0) >= 2) continue; items.push(it); porCod[c] = (porCod[c] || 0) + 1;
      }
      modo += ` · P2: ${[...rec.porCod.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => c + '×' + n).join(' ')} fallados en los 7 días previos`;
    }
    if (items.length < 5) items = items.concat(cand.filter((x) => CRITICOS_V3.includes(x.codigo) && !items.some((y) => y.id === x.id)).slice(0, 5 - items.length));
  } else {
    modo = `código ${relSesionAnterior(ayer, fecha)} ${filaAyer.codigo}: 3 cifras + 2 viñetas`; // v6.10w: «de ayer» por día REAL
    const delCod = cand.filter((it) => poolCode(it.codigo) === poolCode(filaAyer.codigo));
    const pref = (l) => l.sort((a, b) => ((b.sub_eje === filaAyer.extra.sub_eje) - (a.sub_eje === filaAyer.extra.sub_eje)));
    const cifras = pref(delCod.filter(esCifra)); const directas = pref(delCod.filter((x) => !esVineta(x) && !esCifra(x))); const vin = pref(delCod.filter((x) => esVineta(x) && !esCifra(x)));
    items = cifras.slice(0, 3);
    if (items.length < 3) items = items.concat(directas.slice(0, 3 - items.length));
    items = items.concat(vin.slice(0, 2));
    if (items.length < 5) items = items.concat(delCod.filter((x) => !items.some((y) => y.id === x.id)).slice(0, 5 - items.length)); // v7.02f: por id
    // v6.10e (dias-1920-1): sesión anterior = pre-test de arranque y sin reales libres del código → las del PRE-TEST de ese código, rehechas en otro orden
    //   (reales, retest) antes que la cadena de fallback
    if (paAyer) {
      const futPA = idsDesde(fecha, `eval_${fecha}`, ignorar); // v7.02e: un pre-test PENDIENTE no se re-testea (sus ítems siguen retenidos)
      const delPA = shuffle(itemsPA.filter((x) => poolCode(x.codigo) === poolCode(filaAyer.codigo) && !items.some((y) => y.id === x.id) && !futPA.has(x.id)), r);
      const n0 = items.length;
      if (n0 < 5 && delPA.length) {
        items = items.concat(delPA.slice(0, 5 - n0).map((x) => { const { n, ...it } = pool.find((y) => y.id === x.id) || x; void n; return { ...it, retest: true, fallback: 'pre-test de ayer' }; }));
        modo = `pre-test de arranque ${relSesionAnterior(ayer, fecha)} (${paAyer}; sustituyó al banco ${filaAyer.codigo}): ${n0 ? `${n0}Q reales nuevas de ${filaAyer.codigo} + ` : ''}${items.length - n0}Q de ${filaAyer.codigo} del pre-test en RE-TEST: las mismas preguntas reales, en otro orden (no quedan reales de ${filaAyer.codigo} sin usar)`;
      } else modo = `pre-test de arranque ${relSesionAnterior(ayer, fecha)} (${paAyer}; sustituyó al banco ${filaAyer.codigo}): 5Q reales de ${filaAyer.codigo}`;
    }
  }
  // v5.14 (19-sep): una eval NUNCA sale con 0Q → cadena de fallback (cabecera) cuando el pool libre no llega a 5Q
  let fallback = null;
  if (items.length < 5) {
    const n0 = items.length;
    // v7.02g (revisión P9-1): el banco de AYER que ancla esta eval no es «futuro» aunque sea «hasta_hecho» (por defecto desde el 14-dic): la eval queda BLOQUEADA
    //   hasta su registro (EVAL_BLOQUEADA de la guía + portada «solo tras»). Así sale igual con --semana (el banco recién escrito aún no estaba en el estado,
    //   que se lee una vez por proceso) que con --eval aparte (antes, 0Q del código y la cola larga del área)
    const fBA = ayer && filaAyer.tipo === 'banqueo1h' ? `${runnerArmadoDe(filaAyer) || `banco_${ayer}`}.json` : null;
    const soltar = new Set(fBA && fs.existsSync(path.join(BANCO, fBA)) && !ESTADO.pendiente(fBA) && !ESTADO.anulado(fBA) && ESTADO.hastaHecho(fBA) ? [fBA] : []);
    const cadena = fallbackEscalonado(items, 5, { citados: citadosEnPool(pool), futuro: idsDesde(fecha, `eval_${fecha}`, ignorar, soltar), pool, usados, codigoPool: filaAyer.codigo ? poolCode(filaAyer.codigo) : null, area: filaAyer.codigo ? areaDe(filaAyer.codigo) : null, subEje: filaAyer.extra.sub_eje || null, r }, [[new Set(), false, null], [new Set(), true, 'CON citadas por cifras: no quedaba ninguna sin citar']]); // v7.02g (punto 4)
    fallback = { motivo: `pool libre de ${filaAyer.codigo || 'fallos previos'}: ${n0}Q (mínimo 5)`, cadena, n_fallback: items.length - n0 };
    console.warn(`⚠ eval ${fecha}: solo ${n0}Q libres de ${filaAyer.codigo || 'fallos previos'} → FALLBACK ${items.length - n0}Q: ${textoCadena(cadena)}`);
    if (!items.length) throw new Error(`eval ${fecha}: 0Q incluso tras la cadena de fallback (¿pool vacío?)`);
    // v7.02g (punto 9a): la cabecera dice lo que hay (eval_2026-12-16/17 decían «3 cifras + 2 viñetas» y eran re-tests del banco anterior, sin cifras)
    if (filaAyer.codigo && !paAyer && !ancla) {
      const cod = poolCode(filaAyer.codigo), del = items.filter((x) => poolCode(x.codigo) === cod), ret = del.filter((x) => x.retest);
      const fB = path.join(OUT_DIR, `banco_${ayer}.json`), idsB = new Set(fs.existsSync(fB) ? (readJSON(fB).items || []).map((x) => x.id) : []);
      const deB = ret.length && ret.every((x) => idsB.has(x.id)) ? ` del banco del ${fechaVis(ayer)}` : ' ya vistas';
      const nC = items.filter(esCifra).length, nV = items.filter((x) => esVineta(x) && !esCifra(x)).length, nD = items.length - nC - nV;
      const comp = [nC && `${nC} cifra${nC > 1 ? 's' : ''}`, nV && `${nV} viñeta${nV > 1 ? 's' : ''}`, nD && `${nD} directa${nD > 1 ? 's' : ''}`].filter(Boolean).join(' + ');
      const otros = items.filter((x) => poolCode(x.codigo) !== cod), cOt = [...new Set(otros.map((x) => x.codigo))].join(', '); // revisión: + los de otro código, y nunca vacío
      modo = `código ${relSesionAnterior(ayer, fecha)} ${filaAyer.codigo}: ${[del.length > ret.length ? `${del.length - ret.length}Q nuevas de ${filaAyer.codigo}` : '', ret.length ? `${ret.length}Q en RE-TEST (las mismas preguntas reales${deB}, en otro orden: no quedan reales de ${filaAyer.codigo} sin usar)` : '', !del.length ? `ninguna de ${filaAyer.codigo} (no queda ninguna real suya libre ni re-testeable)` : '', otros.length ? `${otros.length}Q de ${cOt}` : ''].filter(Boolean).join(' + ')} · ${comp}`;
    }
  }
  items = items.map((it, i) => ({ n: i + 1, ...it }));
  const anclaF = ancla ? ancla.map((b) => `${String(b).replace(/\.json$/, '')}.json`) : paAyer ? [`${String(paAyer).replace(/\.json$/, '')}.json`]
    : ayer && ['mini_sim', 'banqueo1h'].includes(filaAyer.tipo) ? [`${runnerArmadoDe(filaAyer) || `${filaAyer.tipo === 'mini_sim' ? 'minisim' : 'banco'}_${ayer}`}.json`] : [];
  const soloTras = soloTrasEval(fecha, items, anclaF); // v7.02g (punto 3): portada «Hazla solo con … registrado»
  // (v7.02g: sin guarda general aquí: --semana arma las evals antes de que se haga su banco; la app las BLOQUEA hasta su registro, punto 3)
  const doc = {
    id: `EVAL_${fecha}`, titulo: `Eval anclada ENCAPS · ${WD[dowDe(fecha)]} ${fecha} · ${filaAyer.codigo || 'fallos previos'}`, tipoRonda: 'eval_anclada', fecha, codigo: filaAyer.codigo || 'MIX', sub_eje: filaAyer.extra.sub_eje || null,
    tema: `eval anclada · ${modo}`, fuente_preguntas: `BANCO_PROPIO (${[...new Set(items.map((x) => x._file))].join(', ')})`,
    n: items.length, seg_por_q: 72, umbral: 60, alerta: 60, mostrar_codigo: false,
    instrucciones: `${instrEval(modo, paAyer)}${(() => { const o = filaAyer.codigo ? items.filter((x) => poolCode(x.codigo) !== poolCode(filaAyer.codigo)) : []; return o.length ? ` (${o.length === 1 ? 'una' : o.length} de otro código, ${[...new Set(o.map((x) => x.codigo))].join(' · ')}, porque su pool no llega)` : ''; })()}, de memoria, sin material; solución al final. Si fallas ≥2 el código queda CALIENTE para ${OVERRIDE_TXT}.`, // v7.02f (revisión 4): + las de otro código
    _meta: { generado: new Date().toISOString().slice(0, 10), sesion_anterior: { fecha: ayer, tipo: paAyer ? 'pretest_arranque' : filaAyer.tipo, ...(ancla ? { anclada_a: ancla } : {}), ...(paAyer ? { archivo: paAyer, sustituyo: { tipo: filaAyer.tipo, codigo: filaAyer.codigo } } : {}), codigo: filaAyer.codigo, sub_eje: filaAyer.extra.sub_eje || null }, modo, ...(soloTras.length ? { solo_tras: soloTras } : {}), lista_negra_pretest: pretestHecho ? 'levantada' : 'VIGENTE', ...(fallback ? { fallback } : {}) },
    items: items.map(({ _file, ...it }) => it),
  };
  console.log(`EVAL ${fecha} · ${modo} · ${items.length}Q (${items.filter(esCifra).length} cifra · ${items.filter((x) => esVineta(x) && !esCifra(x)).length} viñeta · ${items.filter((x) => !esVineta(x) && !esCifra(x)).length} directa)${fallback ? ` · ${fallback.n_fallback}Q por fallback (${items.filter((x) => x.retest).length} re-test)` : ''}`);
  if (!DRY) escribir(`eval_${fecha}`, doc);
}
// por qué un día hábil no tiene fila en el SQL: antes del arranque del plan, después del cierre o feriado del régimen
function motivoSinSesion(fecha) {
  const { d1, cierre } = rangoSQL();
  if (d1 && fecha < d1) return `anterior al D1 del plan (${d1})`;
  if (cierre && fecha > cierre) return `posterior al cierre del plan (${cierre})`;
  return 'feriado del régimen';
}
function modoSemana(lunes) {
  if (dowDe(lunes) !== 1) throw new Error(`${lunes} no es lunes`);
  // salidas banco_/eval_ de ESTA semana que se van a sobrescribir: sus ids viejos no cuentan como «usados» hasta que cada una
  // se regenera → --semana es determinista (misma salida exista o no una corrida anterior) y no encadena exclusiones espurias
  const pendientes = new Set();
  // v6.06: + el SÁBADO (i = 5) solo si trae fila del carril SÁBADO (pendiente F1 de la intensiva); un sábado sin ella no se lista
  // v7.02f (revisión 7): + el sábado del carril SÁBADO de F1 (filaSabadoF1: fuera de filasRunner para no mover el ancla de modoEval de los lunes)
  const filaSem = (f) => filaSQL(f) || filaSabadoF1(f);
  const diasSemana = [0, 1, 2, 3, 4, ...(filaSem(addDays(lunes, 5)) ? [5] : []), ...(filaSQL(addDays(lunes, 6)) ? [6] : [])]; // v7.00 (corrector): + el DOMINGO (i = 6, carril DOMINGO)
  for (const i of diasSemana) { const f = addDays(lunes, i); const fila = filaSem(f); if (fila && fila.tipo === 'banqueo1h') { pendientes.add(`banco_${f}.json`); if (i > 0 && i < 5) pendientes.add(`eval_${f}.json`); } }
  // revisión v7.01k (2.ª, defecto 2): si una salida de la semana tiene sustituciones, --semana no corre (la conservaría y re-sortearía las demás contra ella → ítems repetidos)
  // v7.02f (revisión de la v7.02e, punto 2 · ciego): --semana NO corre (a) en una semana con un día FUERA_DE_FECHA o con una eval ANCLA_FALLOS (lun 14 / mar 15-dic:
  //   la eval del martes sale de la corrección del lunes y de su registro, no del SQL) ni (b) si ya hay ALGÚN banco_ / eval_ de esa semana en BANCO_PROPIO: los
  //   re-sortearía (aunque estén publicados y no tengan estado en _runners_estado.json) y la entrada eval_dia de una eval vieja ya no casaría con sus ítems.
  //   Día a día (--banco / --eval) solo los que falten; re-sortear uno ya armado = borrarlo a mano antes (si no está en hechos/pendientes/anulados ni escrito en «hasta_hecho»: el «hasta_hecho» por defecto, v7.02g, se va con el fichero) y avisar al chat ENCAPS
  { const dias7 = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(lunes, i));
    const fuera = dias7.filter((f) => FUERA_DE_FECHA[f] || ANCLA_FALLOS[f]).map((f) => `${f}: ${FUERA_DE_FECHA[f] || `eval anclada a los fallos de ${ANCLA_FALLOS[f].join(' + ')}`}`);
    if (fuera.length) throw new Error(`--semana ${lunes}: no en esta semana (${fuera.join(' · ')}). Genera día a día (--banco <fecha> / --eval <fecha>) en el orden de su guía (v7.02f)`);
    const ya = [...pendientes].filter((f) => fs.existsSync(path.join(OUT_DIR, f))).sort();
    if (ya.length) throw new Error(`--semana ${lunes}: ya están armados ${ya.join(', ')}; --semana los re-sortearía. Genera día a día (--banco <fecha> / --eval <fecha>) solo los que falten (v7.02f)`); }
  const conSust = [...pendientes].filter((f) => { try { return ((((readJSON(path.join(OUT_DIR, f))._meta) || {}).sustituciones) || []).length > 0; } catch (e) { return false; } });
  if (conSust.length) throw new Error(`--semana ${lunes}: ${conSust.join(', ')} tiene(n) _meta.sustituciones; genera día a día (--eval / --banco) solo las que no las tengan`);
  for (const i of diasSemana) {
    const f = addDays(lunes, i); const fila = filaSem(f);
    if (!fila) { console.log(`— ${f}: sin sesión (${motivoSinSesion(f)})`); continue; }
    if (FUERA_DE_FECHA[f]) { console.log(`— ${f}: ${FUERA_DE_FECHA[f]} (v7.02e): no se genera`); pendientes.delete(`banco_${f}.json`); pendientes.delete(`eval_${f}.json`); continue; }
    if (fila.tipo === 'banqueo1h') { // eval anclada mar-jue (el lunes la pide el protocolo pero hoy NO hay stock del código: ver README); el viernes (mini_sim) no lleva: el mini-sim ocupa las 16:15
      // v6.10i: el SÁBADO (carril SÁBADO, tras el SIM / pre-test del viernes) no lleva runner de eval: su eval es el re-test de 5 preguntas que falló en
      //   ese simulacro, en su runner o en su plataforma (= ENCAPS → Plan D{dia}:s_eval y la guía del sábado); un eval_<sábado> anclado al banco del
      //   CARRIL VIERNES decía otra cosa
      if (i >= 5) console.log(`— ${f}: sin eval_ (${i === 5 ? 'sábado' : 'domingo'}: re-test de los fallos del simulacro del viernes, sin runner propio)`);
      else if (i > 0) { try { modoEval(f, pendientes); } catch (e) { console.warn('⚠ eval', f, e.message); } pendientes.delete(`eval_${f}.json`); }
      const pa = pretestArranqueDe(f), ra = runnerArmadoDe(fila), oc = ocupan1615De(f);
      if (pa) console.log(`— ${f}: banco sustituido por ${pa} (pre-test de arranque): no se regenera`);
      else if (ra) console.log(`— ${f}: reposición de F1 = ${ra} (ya armado; «${estadoDe(ra) || 'sin estado'}» en _runners_estado.json): no se arma otro banco`); // v7.02e
      else if (oc.length) console.log(`— ${f}: sin banco_ (las 16:15 son ${oc.join(' + ')}: _runners_estado.json › programados)`); // v7.02e
      else { try { modoBanco(f, pendientes); } catch (e) { console.warn('⚠ banco', f, e.message); } }
      pendientes.delete(`banco_${f}.json`);
    }
    else if (fila.tipo === 'mini_sim') { const ra = runnerArmadoDe(fila); if (ra) console.log(`— ${f}: reposición de F1 = ${ra} (ya armado; «${estadoDe(ra) || 'sin estado'}» en _runners_estado.json): no se arma otro mini-sim`); else if (fs.existsSync(path.join(OUT_DIR, `minisim_${f}.json`))) console.log(`— ${f}: minisim ya existe`); else modoMinisim(f); } // v7.02e: + reposición ya armada
    // v6.01: días de la intensiva sin banco del carril B (el SIM 100Q absorbe el mini-sim; la reposición genérica depende de los ✓ del día)
    else console.log(`— ${f}: ${fila.tipo === 'mini_sim_absorbido' ? 'mini-sim ABSORBIDO por el SIM 100Q / pre-test (no se genera)' : fila.tipo === 'reposicion' ? `carril B · reposición genérica (${fila.regla || 'filas del carril B sin ✓ en D{dia}:b_* → temas calientes'}): no se pre-genera` : fila.subtema}`); // v6.02: la regla sale del SQL de la intensiva (v6.02: dia 53-84 · v6.01: dia 58-89)
  }
}
// REALINEAR (tras un corrimiento del régimen): los mini-sims ya armados NO se regeneran ni se pierden. Cada minisim_<viernes>.json
// cuya cola larga (_meta.cola_larga.codigos) ya no coincide con la fila mini_sim de su fecha se mueve al primer viernes ≥ su fecha
// del SQL nuevo con la MISMA cola larga y sin mini-sim: ítems intactos, cambian id/título/fecha, queda constancia en _meta.realineado
// y los reservado_para de ese viernes se re-fechan en el pool. Si no encaja en ningún viernes: se borra cuando su fecha ya no tiene
// sesión de mini-sim, o se regenera cuando la sigue teniendo. Con --dry solo informa.
function modoRealinear() {
  const hoy = new Date().toISOString().slice(0, 10);
  const { d1, fechas } = rangoSQL();
  const simsSQL = fechas.map(filaSQL).filter((f) => f && f.tipo === 'mini_sim').map((f) => ({ fecha: f.fecha, cola: f.extra.cola_larga || [] }));
  const clave = (codigos) => (codigos || []).map(poolCode).join('+');
  const docs = fs.readdirSync(OUT_DIR).filter((f) => /^minisim_\d{4}-\d\d-\d\d\.json$/.test(f)).sort()
    .map((f) => { const doc = readJSON(path.join(OUT_DIR, f)); return { fecha: f.slice(8, 18), doc, cola: clave(doc._meta && doc._meta.cola_larga && doc._meta.cola_larga.codigos), accion: null, destino: null, motivo: '' }; });
  if (!docs.length) { console.log('sin minisim_*.json en', OUT_DIR); return; }
  const ocupados = new Set();
  for (const d of docs) { const s = simsSQL.find((x) => x.fecha === d.fecha), e = estadoDe(`minisim_${d.fecha}`); if (e || (s && clave(s.cola) === d.cola)) { d.accion = 'conservar'; if (e) d.motivo = `«${e}» en _runners_estado.json: no se mueve, borra ni regenera`; ocupados.add(d.fecha); } } // v7.02e
  for (const d of docs.filter((x) => !x.accion)) {
    const destino = simsSQL.find((s) => s.fecha >= d.fecha && clave(s.cola) === d.cola && !ocupados.has(s.fecha));
    if (destino) { d.accion = 'mover'; d.destino = destino.fecha; ocupados.add(destino.fecha); continue; }
    const fila = filaSQL(d.fecha);
    if (fila && fila.tipo === 'mini_sim') { d.accion = 'regenerar'; d.motivo = `la fila mini_sim del ${d.fecha} pide ${clave(fila.extra.cola_larga)} y ningún viernes libre lleva ${d.cola}`; }
    else { d.accion = 'borrar'; d.motivo = fila ? `${d.fecha} ya no es viernes de mini-sim (${fila.tipo})` : motivoSinSesion(d.fecha); d.motivo += ' y ninguna fila mini_sim libre lleva esa cola larga'; }
  }
  for (const d of docs) console.log(`minisim_${d.fecha} (cola larga ${d.cola || '?'}) → ${d.accion}${d.destino ? ' → minisim_' + d.destino : ''}${d.motivo ? ' (' + d.motivo + ')' : ''}`);
  // revisión v7.01k (2.ª, defecto 3): borrar o regenerar perdería _meta.sustituciones (y sus expuestos volverían a estar libres); mover los conserva
  const perderian = docs.filter((d) => (d.accion === 'borrar' || d.accion === 'regenerar') && ((((d.doc._meta) || {}).sustituciones) || []).length);
  if (perderian.length) throw new Error(`--realinear: ${perderian.map((d) => 'minisim_' + d.fecha).join(', ')} tiene(n) sustituciones y se ${perderian.map((d) => d.accion).join('/')}ía(n): pasa sus «fuera» a _expuestos.json antes, o resuélvelo a mano`);
  if (DRY) return;
  // mover de la fecha más tardía a la más temprana: el destino de cada uno ya está libre cuando se escribe
  const mapa = {};
  for (const d of docs.filter((x) => x.accion === 'mover').sort((a, b) => (a.fecha < b.fecha ? 1 : -1))) {
    if (fs.existsSync(path.join(OUT_DIR, `minisim_${d.destino}.json`))) throw new Error(`minisim_${d.destino}.json ya existe: no se sobrescribe`);
    const { doc } = d; const de = d.fecha, a = d.destino;
    doc.id = `MINISIM_${a}`; doc.titulo = `Mini-simulacro ENCAPS · viernes ${a}`; doc.fecha = a;
    doc._meta = doc._meta || {};
    doc._meta.realineado = [...(doc._meta.realineado || []), { de, a, el: hoy, motivo: `corrimiento del régimen (D1 = ${d1}): la cola larga ${d.cola} pasó del vie ${de} al vie ${a}; ítems intactos, sin regenerar` }];
    for (const it of doc.items || []) if (it.reservado_para === de) it.reservado_para = a;
    escribir(`minisim_${a}`, doc);
    borrarSalida(`minisim_${de}`);
    mapa[de] = a;
  }
  for (const d of docs.filter((x) => x.accion === 'borrar')) borrarSalida(`minisim_${d.fecha}`);
  for (const d of docs.filter((x) => x.accion === 'regenerar')) { borrarSalida(`minisim_${d.fecha}`); modoMinisim(d.fecha); }
  if (Object.keys(mapa).length) realinearReservas(mapa);
}
// reservado_para en los ficheros del pool: la fecha del viernes movido pasa a la nueva (una sola pasada: no encadena 11→18→25)
function realinearReservas(mapa) {
  for (const f of fs.readdirSync(BANCO)) {
    if (!f.endsWith('.json') || f.startsWith('_') || SALIDAS_RE.test(f)) continue;
    const p = path.join(BANCO, f); const src = fs.readFileSync(p, 'utf8'); let n = 0;
    const out = src.replace(/("reservado_para":\s*")(\d{4}-\d\d-\d\d)(")/g, (m, a, fecha, b) => (mapa[fecha] ? (n++, a + mapa[fecha] + b) : m));
    if (n) { fs.writeFileSync(p, out, 'utf8'); console.log(`reservado_para re-fechado en ${f}: ${n} ítems (${Object.entries(mapa).map(([k, v]) => k + '→' + v).join(', ')})`); }
  }
}
function borrarSalida(base) { for (const ext of ['.json', '.html']) { const p = path.join(OUT_DIR, base + ext); if (fs.existsSync(p)) { fs.unlinkSync(p); console.log('borrado →', p); } } }
function modoPretest() {
  const src = readJSON(path.join(ENCAPS, '_examen_2026-2_items.json'));
  const items = src.items.map((it) => ({ n: it.numero, id: `2026-II-Q${it.numero}`, codigo: it.codigo, area: areaDe(it.codigo), formato: it.tipo, formato_pretest: it.formato_pretest, subangulo: it.subtema, enunciado: it.enunciado, opciones: it.opciones, clave: it.clave, respuesta: it.respuesta, fuente: 'ENCAPS/SERUMS 2026-II (clave oficial verificada 100/100)', verificado_contra: 'CLAVE OFICIAL 2026-II (resaltados del PDF, 27-ago-2026)' }));
  const doc = { id: 'PRETEST_2026-II', titulo: 'PRE-TEST DIAGNÓSTICO · examen real ENCAPS 2026-II (100Q)', tipoRonda: 'pretest', fecha: fechaArg || PRETEST_DEF, codigo: 'MIX', tema: 'pre-test 2026-II · arranque fase intensiva', fuente_preguntas: 'DATA/ENCAPS/_examen_2026-2_items.json (examen real 2026-II · clave oficial 100/100 · LISTA NEGRA levantada al cerrar esta ronda)', n: 100, seg_por_q: 72, umbral: 70, alerta: 60, mostrar_codigo: false, instrucciones: 'Examen real 2026-II en orden original, 100 preguntas, 72 s/Q = 120 min sin pausa. Sin material. Umbral de arranque ≥70/100. Protocolo: DATA/ENCAPS/PRETEST_2026-II.md.', items };
  escribir('pretest_2026-II', doc);
}
function modoSim100(proceso) {
  const fecha = fechaArg || new Date().toISOString().slice(0, 10);
  let items, fuente;
  // v6.10i (regla de Joseph del 18-nov: toda pregunta de evaluación es REAL): el modo «propio» (100Q del banco propio: espejos y redacción propia)
  //   se RETIRA. Un SIM 100Q sale de un examen oficial con clave (este modo) o de un simulacro de plataforma (QX / Theomed / DR LOPEZ, fila del SQL).
  if (proceso === 'propio') throw new Error('--sim100 propio está retirado (base cero: solo preguntas reales). Usa un examen oficial con clave (2024-2A · 2025-1A · 2025-2) o el simulacro de plataforma que nombra la fila del SQL');
  {
    const j = readJSON(path.join(BANCO, '_examenes_reales_2024-2A_2026-1.json'));
    const ex = j.examenes[proceso];
    if (!ex) throw new Error('proceso desconocido: ' + proceso + ' (usar 2024-2A · 2025-1A · 2025-2)');
    if (!ex.con_clave) throw new Error(`${proceso} no tiene clave oficial en disco: no se puede corregir (usar solo como molde)`);
    let etq = null; try { etq = readJSON(path.join(BANCO, '_etiquetas_examenes_reales_v3.json')).items[proceso] || null; } catch (e) { /* sin etiquetas */ }
    items = ex.items.map((it) => { const e = etq && etq[it.numero]; return { n: it.numero, id: `${proceso}-Q${it.numero}`, codigo: e ? e.codigo : 'sin clasificar', area: e ? areaDe(e.codigo) : '—', formato: e ? e.formato : '—', sub_eje: e ? e.sub_eje : null, enunciado: it.enunciado, opciones: it.opciones, clave: it.clave, respuesta: it.respuesta, fuente: `ENCAPS/SERUMS ${proceso} (clave oficial)`, verificado_contra: it.clave_verificacion }; });
    fuente = `exams_txt/${proceso}.txt + clave oficial (resaltados del PDF)${etq ? ' · códigos v3 de _etiquetas_examenes_reales_v3.json' : ''}`;
  }
  const doc = { id: `SIM100_${proceso}_${fecha}`, titulo: `Simulacro 100Q · ${proceso} · ${fecha}`, tipoRonda: 'simulacro', fecha, codigo: 'MIX', tema: `simulacro 100Q ${proceso}`, fuente_preguntas: fuente, n: items.length, seg_por_q: 72, umbral: 85, alerta: 70, mostrar_codigo: false, instrucciones: `${items.length} preguntas · 72 s/Q · sin pausa · corrección al final.`, items };
  escribir(`sim100_${proceso}_${fecha}`, doc);
}
// v7.02g (punto 4): REPASO de cifras POR ÍTEM. Una pregunta de banco_dia / eval_anclada / carril_b cuyo ítem real cita una fila de CIFRAS_CRITICAS
//   («Fuente verificada» o CONCEPTOS_LIGADOS) que salió en un anexo LEÍDO antes del inicio de la sesión sale de n y del % ciego (preguntas_repaso[]); sigue
//   alimentando la selección y el inventario. Lo leído vive en DATA/ENCAPS/_cifras_leidas.json (solo números de fila: repo público), que el chat ENCAPS
//   actualiza al publicar cada anexo; si falta un bloque «ANEXO cifras» del plan anterior a la sesión, --registrar se niega (nunca un REPASO de menos)
const LEIDAS = path.join(ENCAPS, '_cifras_leidas.json');
const TIPOS_REPASO = ['banco_dia', 'eval_anclada', 'carril_b'];
const T_FALLO = { CONCEPTO: 'knowledge', OLVIDO: 'knowledge', CRONOLOGIA: 'knowledge', CCSN: 'transfer', CONTEXTO: 'transfer', CAMBIO: 'proceso', TIEMPO: 'proceso', LECTURA: 'proceso' };
const RE_INI = /^\d{4}-\d\d-\d\d \d\d:\d\d$/;
function anexosLeidos(hasta) {
  if (!fs.existsSync(LEIDAS)) throw new Error(`falta ${path.relative(ROOT, LEIDAS)} (v7.02g): sin el registro de anexos leídos no se separa el REPASO de cifras`);
  const j = readJSON(LEIDAS), out = [];
  for (const [k, v] of Object.entries(j.anexos || {})) {
    if (!RE_INI.test(k)) throw new Error(`_cifras_leidas.json: clave «${k}» ≠ «AAAA-MM-DD HH:MM» (día REAL + inicio del bloque, Lima)`);
    if (/https?:|goodnotes|drive\.google/i.test(JSON.stringify(v))) throw new Error(`_cifras_leidas.json › ${k}: lleva un enlace (repo público: los enlaces van solo en el Calendar)`);
    if (!v || !Array.isArray(v.filas) || !v.filas.every(Number.isInteger)) throw new Error(`_cifras_leidas.json › ${k}: «filas» = lista de números de fila`);
    if (v.no_leido) continue;
    out.push({ ini: k, filas: new Set([...v.filas, ...(Array.isArray(v.condicionales_leidas) ? v.condicionales_leidas : v.condicionales || [])]) }); // condicionales sin dato = leídas (lado seguro)
  }
  const ts = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'encapsManana.ts'), 'utf8'), hay = new Set(Object.keys(j.anexos || {}));
  const MES = { dic: '12', ene: '01', feb: '02', mar: '03' };
  const plan = [...ts.matchAll(/«ANEXO cifras (\d\d:\d\d) · \S+ (\d+)-(dic|ene|feb|mar)»/g)].map((m) => `${m[3] === 'dic' ? 2026 : 2027}-${MES[m[3]]}-${m[2].padStart(2, '0')} ${m[1]}`);
  const faltan = [...new Set(plan)].filter((k) => k >= '2026-12-14' && k < hasta && !hay.has(k)).sort();
  if (faltan.length) throw new Error(`_cifras_leidas.json: faltan ${faltan.join(' · ')} (bloques «ANEXO cifras» del plan anteriores a la sesión, ${hasta}): añádelos con las filas PUBLICADAS, o con "no_leido": true`);
  return out;
}
function inicioSesion(ronda, base) {
  const a = opt('--inicio', null);
  if (a) { if (!RE_INI.test(a)) throw new Error('--inicio "AAAA-MM-DD HH:MM" (Lima)'); return { ini: a, de: '--inicio' }; }
  if (RE_INI.test(ronda.inicio_lima || '')) return { ini: ronda.inicio_lima, de: 'export del runner' };
  const pg = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d)\b/.exec(ESTADO.programado(base) || '');
  if (pg) return { ini: `${pg[1]} ${pg[2]}`, de: '«programados»' };
  // v7.02g (revisión P4): en banco / eval / carril B NO se supone (con la fecha de PLAN, los anexos leídos del 14-dic en adelante no contaban como REPASO)
  if (TIPOS_REPASO.includes(ronda.tipoRonda)) throw new Error(`${base}: el export no trae su hora de inicio (inicio_lima) y «programados» no da fecha y hora: repite con --inicio "AAAA-MM-DD HH:MM" (Lima: el día REAL y la hora en que empezaste)`);
  console.warn(`⚠ ${base}: el export no trae su hora de inicio → supongo ${ronda.fecha} 16:15. Si la hiciste otro día u otra hora (plan B 09:15), repite con --inicio "AAAA-MM-DD HH:MM"`);
  return { ini: `${ronda.fecha} 16:15`, de: 'supuesto 16:15' };
}
function marcarRepaso(ronda, base) {
  if (ronda.repaso) { console.log(`REPASO de cifras ya separado en este export (${ronda.repaso.n}Q): no se recalcula`); return ronda; }
  const qs = ronda.preguntas || [], porCifras = TIPOS_REPASO.includes(ronda.tipoRonda), idQ = (q) => String(q.id || '').toUpperCase();
  // v7.02g: --repaso "R-…,R-…" [--motivo-repaso "…"] = REPASO a mano, en cualquier tipo de ronda, del ítem cuyo gemelo ya vio antes de la sesión (post-test de
  //   Theomed cruzado a posteriori con su helper); los casi-gemelos entre runners por hacer van solos (REPASO PREVISTO, abajo)
  const manual = new Set(String(opt('--repaso', '') || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean));
  const noEsta = [...manual].filter((id) => !qs.some((q) => idQ(q) === id));
  if (noEsta.length) throw new Error(`--repaso: ${noEsta.join(', ')} no está(n) en preguntas[] de ${ronda.id}`);
  const motivoMan = opt('--motivo-repaso', 'gemelo visto antes de la sesión (chat ENCAPS)');
  const ses = inicioSesion(ronda, base), { filas } = idsCitadosCifras();
  // v7.02g (revisión P9-2): REPASO PREVISTO (_cifras_leidas.json › repaso_previsto, lo escribe el chat ENCAPS): casi-gemelos entre dos runners por hacer (p. ej.
  //   banco_2026-12-16 #8 y pretest_arranque_2026-12-08 #6, la misma fila de cifras): el que se haga DESPUÉS del otro (su fin real en «hechos» antes del inicio
  //   de esta sesión) lleva el suyo como REPASO, igual que con --repaso a mano y en cualquier tipo de ronda
  const motivoDe = new Map();
  for (const x of (() => { try { return (readJSON(LEIDAS).repaso_previsto || {})[`${String(base).replace(/\.json$/, '')}.json`] || []; } catch (e) { return []; } })()) {
    const fr = ESTADO.finReal(x.si_antes), id = String(x.id || '').toUpperCase();
    if (fr && `${fr.real} ${fr.fin}` < ses.ini && qs.some((q) => idQ(q) === id)) { manual.add(id); motivoDe.set(id, x.motivo || `casi-gemelo de ${x.si_antes}`); console.log(`REPASO previsto: ${id} (${motivoDe.get(id)}; ${x.si_antes} hecho el ${fr.real} ${fr.fin}, antes de esta sesión, ${ses.ini})`); }
  }
  let antes = [];
  try { antes = anexosLeidos(ses.ini).filter((x) => x.ini < ses.ini); } catch (e) { if (porCifras) throw e; console.warn(`⚠ ${e.message} (solo aviso: en ${ronda.tipoRonda} no se separa el REPASO de cifras)`); }
  const hitsDe = (q) => { const ids = FUGA.itemsRealesDe(q.id || ''); return filas.filter((f) => f.items.some((i) => ids.includes(i))).map((f) => ({ fila: f.n, anexos: antes.filter((x) => x.filas.has(f.n)).map((x) => x.ini) })).filter((h) => h.anexos.length); };
  if (!porCifras) {
    const fu = qs.map((q) => [q, hitsDe(q)]).filter(([q, h]) => h.length && !manual.has(idQ(q)));
    if (fu.length) console.warn(`⚠ FUGA en ${ronda.tipoRonda} ${ronda.id}: ${fu.map(([q, h]) => `#${q.n} ${q.id} (fila ${h.map((x) => '#' + x.fila).join(',')})`).join(' · ')}: no se separa (test ciego); avisa al chat ENCAPS (o --repaso)`);
    if (!manual.size) return ronda;
  }
  if (!qs.length) throw new Error(`${ronda.id}: el export no trae preguntas[] (¿cierre desde la app?): sin detalle por ítem no se separa el REPASO (v7.02g); registra el export del runner`);
  const repa = [], ciegas = [];
  for (const q of qs) {
    const h = porCifras ? hitsDe(q) : [], man = manual.has(idQ(q));
    if (h.length || man) repa.push({ ...q, ...(h.length ? { repaso_cifras: { filas: h.map((x) => x.fila), anexos: [...new Set(h.flatMap((x) => x.anexos))].sort() } } : {}), ...(man ? { repaso_manual: motivoDe.get(idQ(q)) || motivoMan } : {}) });
    else ciegas.push(q);
  }
  if (!repa.length) { console.log(`REPASO de cifras: 0/${qs.length} (inicio ${ses.ini}, ${ses.de})`); return ronda; }
  if (!ciegas.length) throw new Error(`${ronda.id}: las ${qs.length} preguntas son REPASO de cifras; no queda nada ciego que registrar (avisa al chat ENCAPS)`);
  const seg = (q) => q.ok === true && q.confianza === 'segura', pc = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  const n = ciegas.length, ok = ciegas.filter((q) => q.ok).length, s = ciegas.filter(seg).length;
  const fall = { knowledge: { CONCEPTO: 0, OLVIDO: 0, CRONOLOGIA: 0 }, transfer: { CCSN: 0, CONTEXTO: 0 }, proceso: { CAMBIO: 0, TIEMPO: 0, LECTURA: 0 } };
  for (const q of ciegas) if (!q.ok) { const e = T_FALLO[String(q.error || '').toUpperCase()] ? String(q.error).toUpperCase() : 'CONCEPTO'; fall[T_FALLO[e]][e]++; }
  const grp = (f) => ciegas.reduce((m, q) => { const g = (m[f(q) || '—'] ||= { n: 0, ok: 0, seguras: 0 }); g.n++; if (q.ok) g.ok++; if (seg(q)) g.seguras++; return m; }, {});
  const tq = ciegas.filter((q) => typeof q.seg === 'number');
  return { ...ronda, n, correctas_seguras: s, correctas_dudosas: ok - s, fallos_por_tipo: fall, pct_ciego: pc(s, n), nota: ok, puntaje: `${ok}/${n}`,
    tiempo_medio_seg: tq.length ? Math.round(tq.reduce((a, q) => a + q.seg, 0) / tq.length) : ronda.tiempo_medio_seg,
    por_area: grp((q) => areaDe(q.codigo)), por_codigo: Object.fromEntries(Object.entries(grp((q) => q.codigo)).map(([k, v]) => [k, { ...v, brecha: Math.round(v.n * (1 - v.seguras / v.n) * 10) / 10 }])), por_formato: grp((q) => q.formato),
    preguntas: ciegas, preguntas_repaso: repa,
    runner_original: { n: ronda.n, correctas_seguras: ronda.correctas_seguras, correctas_dudosas: ronda.correctas_dudosas, pct_ciego: ronda.pct_ciego, nota: ronda.nota, puntaje: ronda.puntaje },
    repaso: { regla: `v7.02g: ${porCifras ? 'fila de cifras leída en un anexo antes del inicio de la sesión' : ''}${porCifras && manual.size ? ' + ' : ''}${manual.size ? (motivoDe.size === manual.size ? `previsto (${[...new Set(motivoDe.values())].join(' · ')})` : `a mano (--repaso: ${motivoMan})${motivoDe.size ? ' + previsto' : ''}`) : ''}`, n: repa.length, ok: repa.filter((q) => q.ok).length, seguras: repa.filter(seg).length, inicio_sesion: ses.ini, inicio_de: ses.de, anexos: [...new Set(repa.flatMap((q) => (q.repaso_cifras ? q.repaso_cifras.anexos : [])))].sort(), ...(manual.size ? { manual: [...manual] } : {}) } };
}
function imprimeRepaso(r) {
  const o = r.runner_original, x = r.repaso;
  console.log(`REPASO (${x.regla}) · inicio ${x.inicio_sesion} (${x.inicio_de}) · ${x.n}Q fuera de n y del % ciego:`);
  for (const q of r.preguntas_repaso) console.log(`  #${q.n} ${q.id} ${q.codigo || ''} · ${q.repaso_cifras ? `fila ${q.repaso_cifras.filas.map((f) => '#' + f).join(', ')} · anexo ${q.repaso_cifras.anexos.join(' + ')}` : ''}${q.repaso_cifras && q.repaso_manual ? ' · ' : ''}${q.repaso_manual ? `a mano: ${q.repaso_manual}` : ''} · ${q.ok ? 'ok ' + (q.confianza || '') : 'fallo ' + (q.error || '')}`);
  console.log(`% ciego: runner ${o.pct_ciego} % (${o.correctas_seguras}/${o.n}) → registro ${r.pct_ciego} % (${r.correctas_seguras}/${r.n} ciegas) · REPASO ${x.ok}/${x.n} ok (${x.seguras} seguras), no cuenta`);
}
function modoRegistrar(file, append) {
  let ronda = readJSON(path.resolve(file));
  if (!ronda.id || !ronda.fecha || ronda.n == null) throw new Error('el JSON no parece un export del runner (faltan id/fecha/n)');
  { const g = (ronda.preguntas || []).filter((q) => /^G-/.test(String(q.id || ''))); if (g.length) throw new Error(`el export trae ${g.length} generada(s) dentro de preguntas[] (${g.map((q) => q.id).join(', ')}): contaría en n y en el % ciego; no se registra (v7.01k)`); }
  { const b = String(ronda.id).toLowerCase(); // v7.02e: --registrar nunca escribe _runners_estado.json (se edita a mano: el export no trae la hora de fin)
    if (ESTADO.anulado(b)) throw new Error(`${b} está ANULADO en _runners_estado.json: no se registra`);
    if (ESTADO.retiene(b)) console.warn(ESTADO.pendiente(b) ? `⚠ ${b} sigue en «pendientes» de _runners_estado.json: tras registrarlo, pásalo a «hechos» con su fin real «AAAA-MM-DD HH:MM» (Lima), conservando su línea de «programados»; hasta entonces sus ítems siguen retenidos`
      : (typeof ESTADO.hhImplicitos === 'function' && ESTADO.hhImplicitos().includes(ESTADO.norm(b))
        ? `⚠ ${b} es «hasta_hecho» por defecto (fecha ≥ ${ESTADO.HH_DESDE}, v7.02g): tras registrarlo, AÑÁDELO a «hechos» con su fin real «AAAA-MM-DD HH:MM» (Lima) (no necesita «programados») y regenera ese mismo día; hasta entonces sus ítems siguen retenidos`
        : `⚠ ${b} está en «hasta_hecho» de _runners_estado.json: tras registrarlo, AÑÁDELO a «hechos» con su fin real «AAAA-MM-DD HH:MM» (Lima) SIN quitarlo de «hasta_hecho» (se queda en las dos; no necesita «programados») y regenera ese mismo día; hasta entonces sus ítems siguen retenidos`)); } // v7.02f (revisión 4)
  { const r0 = ronda; ronda = marcarRepaso(ronda, String(ronda.id).toLowerCase()); if (ronda !== r0 && ronda.preguntas_repaso) imprimeRepaso(ronda); } // v7.02g (punto 4)
  fs.mkdirSync(RONDAS, { recursive: true });
  const dst = path.join(RONDAS, `${ronda.id}.json`);
  fs.writeFileSync(dst, JSON.stringify(ronda, null, 1) + '\n', 'utf8');
  console.log('guardado →', dst);
  const fl = Object.values(ronda.fallos_por_tipo || {}).flatMap((g) => Object.entries(g)).filter(([, v]) => v).map(([k, v]) => `${k}:${v}`).join(',') || 'CONCEPTO:0';
  const linea = `ENCAPS|${ronda.tipoRonda}|${ronda.fecha}|${ronda.codigo || 'MIX'}|n=${ronda.n}|seg=${ronda.correctas_seguras}|dud=${ronda.correctas_dudosas}|${fl}|t=${ronda.tiempo_medio_seg || 0}${ronda.sub_eje ? `|sub=${ronda.sub_eje}` : ''}|tema=${String(ronda.tema || '').replace(/\|/g, '/')}${ronda.tipoRonda === 'mini_sim' ? `|nota=${ronda.nota}` : ''}${ronda.generadas && ronda.generadas.n ? `|gen=${ronda.generadas.ok}/${ronda.generadas.n}` : ''}${ronda.repaso ? `|rep=${ronda.repaso.ok}/${ronda.repaso.n}` : TIPOS_REPASO.includes(ronda.tipoRonda) ? '|rep=0/0' : ''}`; // v7.01k: + |gen=
  if (append) {
    const reg = readJSON(REG);
    // v7.02g (revisión P4): repetir el registro con otro REPASO o con otro n (--inicio, --repaso, un anexo apuntado tarde) REEMPLAZA la ronda; si no cambia, no se duplica
    const iY = (reg.rondas || []).findIndex((r) => r.id === ronda.id), ya = iY >= 0 ? reg.rondas[iY] : null;
    const cambia = !!ya && (JSON.stringify(ya.repaso || null) !== JSON.stringify(ronda.repaso || null) || ya.n !== ronda.n);
    if (ya && !cambia) { console.warn('⚠ la ronda ya está en el registro: no se duplica'); }
    else { if (ya) { reg.rondas.splice(iY, 1); console.warn(`⚠ ${ronda.id} ya estaba en el registro con otro REPASO o n (${ya.n} → ${ronda.n}): se REEMPLAZA`); } reg.rondas.push(ronda); reg._meta = reg._meta || {}; reg._meta.actualizado = new Date().toISOString().slice(0, 10); fs.writeFileSync(REG, JSON.stringify(reg, null, 1) + '\n', 'utf8'); console.log('apendado a _registro_resoluciones.json (rondas[] =', reg.rondas.length, ')'); }
    console.log('→ recalcular resumen/semana: node DATA/_scripts/gen_encaps_semana.js');
  } else {
    console.log('→ cerrar con: node DATA/_scripts/gen_encaps_semana.js --cerrar "' + linea + '"');
    console.log('   (o --append aquí para apendar la ronda completa con preguntas[] al registro)');
    const otros = (ronda.preguntas || []).filter((q) => q.codigo && poolCode(q.codigo) !== poolCode(ronda.codigo || '')).length; // v7.02g (punto 5)
    if (ronda.codigo === 'MIX' || ronda.tipoRonda === 'pretest' || otros) console.log(`   ⚠ ronda ${otros ? `con ${otros} ítem(s) de otros códigos (fallback/secundario)` : 'MIXTA'}: usa --append (con preguntas[] gen_encaps_semana.js la reparte por el código de cada ítem; la línea de 1 renglón lo cargaría todo a ${ronda.codigo || 'MIX'})`);
  }
}

// INVENTARIO por código v3: oferta (sets, reales etiquetados, banco_items_v1, claves.json, plataformas) vs demanda sembrada → déficit
function modoInventario() {
  const { pretestHecho, reg } = leerRegistro();
  const { pool } = cargarPool(pretestHecho);
  const usados = usadosPrevios('__ninguno__');
  // demanda desde las filas del runner (v6.01: F1 + carril B de la intensiva)
  const demanda = {}; const D = (c, k, v = 1) => { const cc = poolCode(c); demanda[cc] = demanda[cc] || { sesiones_principal: 0, slots_secundario: 0, viernes_cola_larga: 0 }; demanda[cc][k] += v; };
  let filas = 0, minisims = 0; const fechasSQL = [];
  try {
    // v6.01: F1 (SQL de mantenimiento) + carril B de la intensiva (filas 61-92 de v5.20 + pendientes F1); los mini-sims ABSORBIDOS por el
    // SIM 100Q y los días sin banco no cuentan como demanda (antes: las 92 filas v5.20 del SQL de mantenimiento, con 17 mini-sims)
    for (const f of [...filasRunner().values()].sort((a, b) => (a.fecha < b.fecha ? -1 : 1))) {
      if (f.tipo !== 'banqueo1h' && f.tipo !== 'mini_sim') continue;
      filas++; fechasSQL.push(f.fecha);
      if (f.tipo === 'banqueo1h') { D(f.codigo, 'sesiones_principal'); for (const s of f.secundarios) if (s.rol === 'cola_larga') D(s.codigo, 'slots_secundario'); for (const s of f.secundarios) if (s.rol === 'paraguas') D(s.codigo, 'sesiones_principal', 0); }
      if (f.tipo === 'mini_sim') { minisims++; for (const c of f.extra.cola_larga || []) D(c, 'viernes_cola_larga'); }
    }
  } catch (e) { console.warn('⚠ filas del runner ilegibles (SQL de mantenimiento / intensiva):', e.message); }
  // oferta: pool por código y fichero
  const codigos = new Set([...Object.keys(demanda), ...pool.map((x) => poolCode(x.codigo)), ...CRITICOS_V3, ...REBOTE_V3, ...COLA_LARGA.map((c) => c.codigo)]);
  let etq = null; try { etq = readJSON(path.join(BANCO, '_etiquetas_examenes_reales_v3.json')); } catch (e) { /* */ }
  const realesPorCod = {}; if (etq) for (const [p, qs] of Object.entries(etq.items)) for (const [n, e] of Object.entries(qs)) { const c = poolCode(e.codigo); realesPorCod[c] = realesPorCod[c] || { total: 0, por_proceso: {} }; realesPorCod[c].total++; realesPorCod[c].por_proceso[p] = (realesPorCod[c].por_proceso[p] || 0) + 1; }
  // claves.json de julio/agosto (sets propios previos)
  const clavesJson = {}; const TR = path.join(ENCAPS, 'TRACKING_ERRORES');
  for (const f of fs.readdirSync(TR)) { if (!/claves\.json$/.test(f)) continue; try { const j = readJSON(path.join(TR, f)); const qs = j.preguntas || []; for (const q of qs) { const c = poolCode(q.cod || q.codigo || (j.area && /^[IV]+-\d/.test(j.area) ? j.area : null) || 'I-3'); clavesJson[c] = clavesJson[c] || {}; clavesJson[c][f] = (clavesJson[c][f] || 0) + 1; } } catch (e) { /* */ } }
  // resueltas: rondas del registro + ítems ya consumidos por el runner
  const resueltas = {}; for (const ro of reg.rondas || []) { if (ro.examen && ro.examen !== 'ENCAPS') continue; const qs = [...(ro.preguntas || []), ...(ro.preguntas_repaso || [])]; if (qs.length) for (const q of qs) { const c = poolCode(q.codigo || ro.codigo || 'I-3'); resueltas[c] = (resueltas[c] || 0) + 1; } else if (ro.codigo) resueltas[poolCode(ro.codigo)] = (resueltas[poolCode(ro.codigo)] || 0) + (ro.n || ro.total || 0); }
  const consumidos = {}; for (const it of pool) if (usados.has(it.id)) { const c = poolCode(it.codigo); consumidos[c] = (consumidos[c] || 0) + 1; }
  // plataformas (encapsResumenes.ts: postests Theomed por área + QX banqueo por área, scan 20-jul-2026)
  const AREA_LABEL = { I: 'Salud Pública', II: 'Cuidado Integral', III: 'Ética e Interculturalidad', IV: 'Investigación', V: 'Gestión de Servicios' };
  const QX_AREA = { I: 688, III: 255, II: 1109, IV: null, V: null }; // 'Investigación y Gestión pendientes' (encapsResumenes.ts barrido2007) — A VERIFICAR re-scan 7-sep
  let postests = {}; try { const src = fs.readFileSync(path.join(ROOT, 'src/lib/encapsResumenes.ts'), 'utf8'); const seg = src.slice(src.indexOf('ENCAPS_POSTESTS'), src.indexOf('ENCAPS_THEOMED_RESUMENES')); for (const [, area, body] of seg.matchAll(/'([^']+)':\s*\[([\s\S]*?)\n\s*\],?\n/g)) postests[area] = (body.match(/'\d{4,5}'/g) || []).length; } catch (e) { /* */ }
  const RECETA = { principal_q: 18, secundario_q: 4.5, viernes_q: 2.75 }; // 16-20 · 4-5 · 5-6 repartidas entre 2 códigos
  const inv = {};
  for (const c of [...codigos].sort()) {
    const area = areaDe(c);
    const enPool = pool.filter((x) => poolCode(x.codigo) === c);
    const d = demanda[c] || { sesiones_principal: 0, slots_secundario: 0, viernes_cola_larga: 0 };
    const demandaQ = Math.round(d.sesiones_principal * RECETA.principal_q + d.slots_secundario * RECETA.secundario_q + d.viernes_cola_larga * RECETA.viernes_q);
    const disponibles = enPool.filter((x) => !usados.has(x.id)).length;
    const porFichero = enPool.reduce((a, x) => ((a[x._file] = (a[x._file] || 0) + 1), a), {});
    const subEjes = enPool.reduce((a, x) => ((a[x.sub_eje || 'sin_sub_eje'] = (a[x.sub_eje || 'sin_sub_eje'] || 0) + 1), a), {});
    const deficit = demandaQ - disponibles;
    inv[c] = {
      area, critico: CRITICOS_V3.includes(c), rebote: REBOTE_V3.includes(c), cola_larga: COLA_LARGA.some((x) => x.codigo === c),
      demanda_sembrada: { ...d, q_estimadas_regimen: demandaQ, receta: '16-20Q principal · 4-5Q secundario · 5-6Q/viernes entre 2 códigos' },
      oferta: {
        banco_propio_pool: { total: enPool.length, disponibles_no_usados: disponibles, ya_consumidos_en_runner: enPool.length - disponibles, por_fichero: porFichero, por_sub_eje: subEjes, con_clave_oficial: enPool.filter((x) => /CLAVE OFICIAL/i.test(x.verificado_contra || '')).length },
        examenes_reales_etiquetados: realesPorCod[c] || { total: 0, por_proceso: {} },
        sets_claves_json_2026: clavesJson[c] || {},
        theomed_postests_area: postests[AREA_LABEL[area]] != null ? `${postests[AREA_LABEL[area]]} quizzes del área ${AREA_LABEL[area]} (por ÁREA, no filtrables por código)` : 'sin dato',
        qx_banqueo_area: QX_AREA[area] != null ? `${QX_AREA[area]}Q del área ${AREA_LABEL[area]} (scan 20-jul-2026, por ÁREA; acceso 2027-I A VERIFICAR)` : 'NO publicado al 20-jul-2026 (A VERIFICAR re-scan)',
      },
      resueltas: { rondas_registro: resueltas[c] || 0, consumidos_en_runner: consumidos[c] || 0 },
      deficit_vs_demanda: deficit, estado: deficit <= 0 ? 'cubierto' : deficit <= 40 ? 'déficit moderado (cubrir con QX/Theomed del área o 1 set nuevo)' : 'DÉFICIT (pre-generar sets nuevos)',
    };
  }
  // ventana del régimen leída del SQL (no se asume: D1 y cierre salen de las propias filas sembradas)
  const D1_SQL = fechasSQL[0] || '—', DFIN_SQL = fechasSQL[fechasSQL.length - 1] || '—';
  const rotacionTxt = Object.entries(demanda).filter(([, v]) => v.sesiones_principal > 0).sort((a, b) => b[1].sesiones_principal - a[1].sesiones_principal || (a[0] < b[0] ? -1 : 1)).map(([c, v]) => `${c} ${v.sesiones_principal}`).join(' · ');
  const totales = { pool_total: pool.length, pool_disponible: pool.filter((x) => !usados.has(x.id)).length, filas_sql: filas, minisims_sembrados: minisims, dias_sembrados: filas, d1: D1_SQL, cierre: DFIN_SQL, demanda_total_q: Object.values(inv).reduce((s, x) => s + x.demanda_sembrada.q_estimadas_regimen, 0), deficit_codigos: Object.entries(inv).filter(([, v]) => v.deficit_vs_demanda > 0).map(([k, v]) => `${k}:${v.deficit_vs_demanda}`) };
  const out = { _meta: { descripcion: `Inventario de preguntas por CÓDIGO v3: oferta (BANCO_PROPIO: sets + banco_items_v1 + set_reales_otros; exámenes reales etiquetados; claves.json de julio; QX/Theomed por área) vs demanda sembrada en study_schedule (desde v6.01; vigente ${require('./gen_fechas_v6').cargarFechasV6().version}: días con banco — banqueo1h o mini-sim — de la F1 en _encaps_mantenimiento_2027.sql + carril B 16:15 de _encaps_intensivo_2027.sql (filas 61-92 de v5.20 + pendientes F1; sin los mini-sims absorbidos) + carril SÁBADO 09:30 de la intensiva (pendientes F1 que no caben en el lun-jue, extra.carril_sabado; v6.06); hoy ${filas} días, D1 = ${D1_SQL}, cierre = ${DFIN_SQL}) y déficit. Regenerar: node DATA/_scripts/gen_encaps_minisim.js --inventario`, generado: new Date().toISOString().slice(0, 10), rotacion: `${rotacionTxt} (sesiones banqueo1h por código en el SQL vigente · CICLO de _encaps_ciclo_v3.js · siembra de ${filas} días desde el ${D1_SQL})`, lista_negra: 'el examen reservado como pre-test queda fuera de toda oferta hasta que se rinda', totales }, por_codigo: inv };
  fs.writeFileSync(path.join(BANCO, '_inventario_banco_por_codigo.json'), JSON.stringify(out, null, 1) + '\n', 'utf8');
  console.log('OK → _inventario_banco_por_codigo.json ·', JSON.stringify(totales));
  for (const [k, v] of Object.entries(inv)) console.log(`${k.padEnd(10)} demanda ${String(v.demanda_sembrada.q_estimadas_regimen).padStart(4)} · pool ${String(v.oferta.banco_propio_pool.disponibles_no_usados).padStart(3)} disp (${v.oferta.banco_propio_pool.total} tot) · reales ${String(v.oferta.examenes_reales_etiquetados.total).padStart(2)} · déficit ${String(v.deficit_vs_demanda).padStart(4)} · ${v.estado}`);
}
// PRE-TEST DE ARRANQUE (línea base ciega por crítico): 40Q = 5Q × 8 críticos v3, ítems REALES con clave oficial 2024-2A → 2025-2,
// en 2 partes de 20Q que SUSTITUYEN el contenido de los dos primeros bancos del día de la semana A (banco_<lunes>, banco_<martes>).
const PARTES_ARRANQUE = [
  { codigos: ['II-3', 'I-3', 'V-2', 'III-5'], etiqueta: 'parte 1 · críticos de la semana A del ciclo' },
  { codigos: ['II-5', 'I-4', 'IV-1+IV-2', 'II-4'], etiqueta: 'parte 2 · críticos de la semana B del ciclo' },
];
const Q_POR_CODIGO_ARRANQUE = 5;
// 5 ítems de un código: primero por rango (real libre → real del banco sustituido → nuevo libre → nuevo del banco sustituido),
// dentro del rango un sub-eje distinto por ítem mientras haya (la línea base no debe caer entera en un solo sub-eje); barajado con semilla.
function eligeArranque(cand, rango, r, k) {
  const orden = shuffle(cand, r).sort((a, b) => rango(a) - rango(b));
  const sel = []; const subs = new Set();
  // nivel a nivel: un rango solo se abandona cuando está agotado (un real repetido de sub-eje gana a un nuevo de sub-eje distinto)
  for (const nivel of [0, 1, 2, 3]) {
    const del = orden.filter((it) => rango(it) === nivel);
    for (const it of del) { if (sel.length >= k) break; const s = it.sub_eje || '—'; if (subs.has(s)) continue; sel.push(it); subs.add(s); }
    for (const it of del) { if (sel.length >= k) break; if (!sel.includes(it)) { sel.push(it); subs.add(it.sub_eje || '—'); } }
    if (sel.length >= k) break;
  }
  return sel;
}
function modoPretestArranque(lunesArg) {
  const { d1 } = rangoSQL();
  const lunes = lunesArg || d1;
  if (!lunes) throw new Error('sin D1 en _encaps_mantenimiento_2027.sql (regenerar la siembra)');
  // v5.11 (14-sep-2026): el pre-test ocupa D1 y D2 del régimen (dos primeros hábiles con fila banqueo1h), sea cual sea el
  // día de la semana del D1 (v5.10 exigía lunes; v5.11: mar 15 + mié 16; v5.12: mié 16 + jue 17; v5.13: jue 17 + lun 21-sep; v5.14: lun 21 + mar 22-sep; v5.15: mié 23 + jue 24-sep · v5.16: lun 28 + mar 29-sep · v5.17: jue 1 + lun 5-oct (el vie 2-oct = D2 era mini-sim) · v5.18: lun 5 + mar 6-oct · v5.19: mar 6 + mié 7-oct · v5.20: mié 7 + jue 8-oct — en v5.13 porque el
  // vie 18 = D2 es mini-sim y el pre-test sustituye BANCOS, así que la parte 2 salta al siguiente banqueo1h). Las variables conservan el nombre.
  if (dowDe(lunes) === 0 || dowDe(lunes) === 6) throw new Error(`${lunes} cae en fin de semana (${WD[dowDe(lunes)]}): el pre-test de arranque ocupa D1 + D2 del régimen`);
  let martes = addDays(lunes, 1); while (dowDe(martes) === 0 || dowDe(martes) === 6 || !filaSQL(martes) || filaSQL(martes).tipo !== 'banqueo1h') martes = addDays(martes, 1);
  const filas = [filaSQL(lunes), filaSQL(martes)];
  filas.forEach((f, i) => { const fe = i ? martes : lunes; if (!f || f.tipo !== 'banqueo1h') throw new Error(`${fe}: no hay fila banqueo1h en el SQL (${f ? f.tipo : 'sin sesión'}); el pre-test sustituye dos bancos del día consecutivos`); });
  for (const b of [`pretest_arranque_${lunes}`, `pretest_arranque_${martes}`, `banco_${lunes}`, `banco_${martes}`]) noResortear(b); // v7.02e: los del 7 y 8-dic son pendientes; ni se marca sustituido un banco con estado
  const { pretestHecho } = leerRegistro();
  const { pool, rechazados } = cargarPool(pretestHecho);
  const sustituidos = [`banco_${lunes}.json`, `banco_${martes}.json`];
  const propias = [`pretest_arranque_${lunes}.json`, `pretest_arranque_${martes}.json`];
  // ids consumidos por las salidas VIGENTES (eval_, minisim_, otros banco_) — nunca se reutilizan
  const usados = usadosPrevios('__pretest_arranque__', new Set([...sustituidos, ...propias]));
  // ids que estaban en los dos bancos sustituidos: disponibles (esas sesiones no se resuelven), con rango inferior a los libres
  const enSustituidos = new Set();
  for (const f of sustituidos) { try { for (const it of readJSON(path.join(OUT_DIR, f)).items || []) enSustituidos.add(it.id); } catch (e) { /* no existe: nada que sustituir */ } }
  const esReal = (it) => /^R-/.test(it.id) && /CLAVE OFICIAL/i.test(it.verificado_contra || '') && /2024-2A|2025-1A|2025-2/.test(`${it.verificado_contra || ''} ${it.fuente || ''}`);
  const rango = (it) => (esReal(it) ? 0 : 2) + (enSustituidos.has(it.id) ? 1 : 0);
  const MOTIVO = { 0: 'real con clave oficial (libre)', 1: 'real con clave oficial (estaba en el banco sustituido)', 2: 'nuevo verificado contra compendio/norma (sin real disponible)', 3: 'nuevo (estaba en el banco sustituido; sin real disponible)' };
  const tomados = new Set();
  const docs = [];
  PARTES_ARRANQUE.forEach((parte, i) => {
    const fecha = i ? martes : lunes; const fila = filas[i];
    const r = rng('pretest_arranque' + fecha);
    const avisos = []; const seleccion = {}; let items = [];
    for (const c of parte.codigos) {
      const cand = pool.filter((it) => poolCode(it.codigo) === c && !usados.has(it.id) && !tomados.has(it.id));
      const sel = eligeArranque(cand, rango, r, Q_POR_CODIGO_ARRANQUE);
      const reales = sel.filter(esReal).length;
      seleccion[c] = { candidatos: cand.length, reales_libres: cand.filter((x) => rango(x) === 0).length, reales_en_banco_sustituido: cand.filter((x) => rango(x) === 1).length, elegidos: sel.map((x) => `${x.id} · ${x.sub_eje || '—'} · ${x.formato} · ${MOTIVO[rango(x)]}`), reales, nuevos: sel.length - reales };
      if (sel.length < Q_POR_CODIGO_ARRANQUE) avisos.push(`${c}: solo ${sel.length}/${Q_POR_CODIGO_ARRANQUE} ítems disponibles`);
      if (reales < Q_POR_CODIGO_ARRANQUE) avisos.push(`${c}: ${reales} reales + ${sel.length - reales} nuevos (los reales restantes están consumidos por eval_/banco_/minisim_ vigentes)`);
      for (const it of sel) { tomados.add(it.id); items.push({ ...it, motivo_seleccion: MOTIVO[rango(it)], origen_pretest: esReal(it) ? 'examen_real' : 'nuevo' }); }
    }
    items = shuffle(items, r).map(({ _file, ...it }, k) => ({ n: k + 1, ...it }));
    const nReales = items.filter((x) => x.origen_pretest === 'examen_real').length;
    const conteos = {
      total: items.length, reales_clave_oficial: nReales, nuevos: items.length - nReales,
      por_codigo: items.reduce((a, x) => ((a[poolCode(x.codigo)] = (a[poolCode(x.codigo)] || 0) + 1), a), {}),
      por_sub_eje: items.reduce((a, x) => ((a[`${poolCode(x.codigo)}:${x.sub_eje || '—'}`] = (a[`${poolCode(x.codigo)}:${x.sub_eje || '—'}`] || 0) + 1), a), {}),
      por_formato: items.reduce((a, x) => ((a[x.formato || '—'] = (a[x.formato || '—'] || 0) + 1), a), {}),
      por_proceso: items.reduce((a, x) => { const m = (x.id || '').match(/^R-(\d{4}-\d[AB]?)-/); const k = m ? m[1] : 'nuevo'; a[k] = (a[k] || 0) + 1; return a; }, {}),
      ids_del_banco_sustituido: items.filter((x) => enSustituidos.has(x.id)).length,
    };
    const doc = {
      id: `PRETEST_ARRANQUE_${fecha}`, titulo: `Pre-test de arranque ENCAPS · ${WD[dowDe(fecha)]} ${fecha} · ${parte.etiqueta}`, tipoRonda: 'pretest', fecha, codigo: 'MIX',
      tema: `pre-test de arranque · 5Q × 4 críticos (${parte.codigos.join(' · ')}) · ${parte.etiqueta}`,
      fuente_preguntas: `ítems reales ENCAPS/SERUMS 2024-2A · 2025-1A · 2025-2 con clave oficial (BANCO_PROPIO: ${[...new Set(items.map((x) => x._file || 'set'))].join(', ')})${items.length - nReales ? ` + ${items.length - nReales} ítem(s) nuevos verificados contra compendio/norma` : ''} · ${FP_LN_ARRANQUE}`,
      n: items.length, seg_por_q: 72, umbral: 70, alerta: 60, mostrar_codigo: false, correccion_inmediata: false,
      instrucciones: `${items.length} preguntas CIEGAS (${Q_POR_CODIGO_ARRANQUE} por código: ${parte.codigos.join(' · ')}), 72 s/Q = ${Math.round(items.length * 72 / 60)} min, MODO EXAMEN: sin material, sin pausa, solución al final. Confianza 1-3 OBLIGATORIA en cada ítem: esta ronda es la LÍNEA BASE por crítico (% CIEGO = correctas Y seguras ÷ total). Sustituye el CONTENIDO del banco del día de hoy (${fila.codigo}${fila.extra.sub_eje ? ' · ' + fila.extra.sub_eje : ''}); ${plantillaDe(`pretest_arranque_${fecha}`) >= 2 ? 'el horario no cambia (16:15-17:15). Al terminar: «Descargar .json» (en Exportar) →' : 'el horario no cambia (16:15 eval anclada si toca · 16:30 pre-test · 17:10 cierre). Al terminar: «Generar JSON» → guardar →'} node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> --append (ronda 'pretest' repartida por código en el registro; NO usar la línea de 1 renglón: la dejaría como MIX).`,
      _meta: {
        generado: new Date().toISOString().slice(0, 10), parte: i + 1, de: PARTES_ARRANQUE.length, codigos: parte.codigos, q_por_codigo: Q_POR_CODIGO_ARRANQUE,
        sustituye: { fichero: `banco_${fecha}`, dia: fila.dia, codigo: fila.codigo, sub_eje: fila.extra.sub_eje || null, secundario: fila.extra.secundario || null, horario: 'sin cambio (16:15-17:15)' },
        regla_ids: 'no reutiliza ningún id de eval_/minisim_/banco_ vigentes de la semana; los ids que SOLO estaban en los dos bancos sustituidos vuelven a estar disponibles (esas sesiones no se resuelven) y se prefieren: real libre → real del banco sustituido → nuevo libre → nuevo del banco sustituido',
        seleccion, conteos, avisos, lista_negra_pretest: pretestHecho ? 'levantada' : LN_VIGENTE, rechazados: rechazados.slice(0, 10),
        registro: "export → --registrar <json> --append → ronda tipo 'pretest' con preguntas[] (codigo MIX) que gen_encaps_semana.js reparte por código: n = 5 por crítico para el override de la semana siguiente al arranque",
      },
      items,
    };
    docs.push(doc);
    console.log(`PRETEST ARRANQUE ${fecha} (${WD[dowDe(fecha)]}) · ${parte.etiqueta} · ${items.length}Q · reales ${nReales}/${items.length} · por código ${JSON.stringify(conteos.por_codigo)} · procesos ${JSON.stringify(conteos.por_proceso)} · formato ${JSON.stringify(conteos.por_formato)} · del banco sustituido ${conteos.ids_del_banco_sustituido}`);
    for (const [c, s] of Object.entries(seleccion)) console.log(`  ${c.padEnd(10)} cand ${String(s.candidatos).padStart(3)} (reales libres ${s.reales_libres} · reales en banco sustituido ${s.reales_en_banco_sustituido}) → ${s.reales}R + ${s.nuevos}N`);
    for (const a of avisos) console.warn('  ⚠', a);
    if (items.length !== parte.codigos.length * Q_POR_CODIGO_ARRANQUE) { console.error(`✗ ${fecha}: ${items.length}Q ≠ ${parte.codigos.length * Q_POR_CODIGO_ARRANQUE}: no se escribe`); process.exit(1); }
  });
  if (DRY) return;
  for (const doc of docs) escribir(`pretest_arranque_${doc.fecha}`, doc);
  // marcar los dos bancos sustituidos (JSON + HTML con aviso); sus ids dejan de contar como usados (usadosPrevios los salta)
  for (const f of sustituidos) {
    const p = path.join(OUT_DIR, f); if (!fs.existsSync(p)) continue;
    const doc = readJSON(p); const fecha = f.slice(6, 16);
    doc._meta = doc._meta || {};
    doc._meta.sustituido_por = `pretest_arranque_${fecha}`;
    doc._meta.sustituido_el = new Date().toISOString().slice(0, 10);
    doc._meta.sustituido_motivo = 'pre-test de arranque (línea base ciega por crítico, 5Q × 8 críticos v3): sustituye el CONTENIDO de esta sesión, no el horario';
    escribir(f.replace('.json', ''), doc);
    console.log(`sustituido → ${f} (_meta.sustituido_por = pretest_arranque_${fecha}; sus ids ya no cuentan como usados)`);
  }
}
// REFRESCAR (v6.02d, 18-oct-2026, F1): las salidas ya armadas (minisim_/banco_/eval_/pretest_arranque_<fecha>.json) llevan una COPIA de cada
// ítem del pool. Cuando se corrige el TEXTO de un ítem en su FUENTE (`explicacion` en banco_items_v1.json / set_*.json), este modo lo propaga
// a las salidas que ya lo contienen SIN re-seleccionar nada (mismos ids, mismo orden, misma clave: solo cambia `explicacion`), migra la marca
// de lista negra a `_meta.lista_negra_pretest` con texto neutro (y la cola de `fuente_preguntas` del pre-test de arranque), deja constancia en
// `_meta.refrescado` y re-emite el HTML con html() — el mismo render de siempre (escribir()). ABORTA sin escribir nada si un ítem difiere del
// pool en enunciado/opciones/clave/respuesta (eso no es un refresco de texto: regenerar a sabiendas) o si, tras refrescar, una salida con la
// lista negra VIGENTE sigue nombrando el examen reservado como pre-test (LN_MENCION). Con --dry solo informa.
// Después: node DATA/_scripts/sync_encaps_bp_web.js && node DATA/_scripts/gen_encaps_guia.js
function modoRefrescar() {
  const hoy = new Date().toISOString().slice(0, 10);
  const { pool } = cargarPool(true); // índice por id de TODO el pool (solo se copian textos de ids que la salida ya contiene)
  const porId = new Map(pool.map((it) => [it.id, it]));
  const FP_VIEJA = /el examen de agosto de 2026 queda fuera \(lista negra hasta el pre-test de febrero\)/;
  const plan = []; const errores = [];
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => USADOS_RE.test(x)).sort()) {
    const base = f.replace(/\.json$/, '');
    const doc = readJSON(path.join(OUT_DIR, f));
    const cambios = [];
    for (const it of doc.items || []) {
      const src = porId.get(it.id);
      if (!src) continue;
      for (const k of ['enunciado', 'opciones', 'clave', 'respuesta']) {
        if (JSON.stringify(src[k]) !== JSON.stringify(it[k])) errores.push(`${base} · ${it.id}: «${k}» difiere del pool (${src._file}) — no es un refresco de texto: regenerar esa salida a sabiendas`);
      }
      if ((src.explicacion ?? null) !== (it.explicacion ?? null)) { it.explicacion = src.explicacion ?? null; cambios.push(`${it.id}.explicacion ← ${src._file}`); }
    }
    let m = doc._meta || {};
    if (Object.prototype.hasOwnProperty.call(m, 'lista_negra_2026_II')) {
      const v = String(m.lista_negra_2026_II || '');
      const nuevo = v === 'VIGENTE' ? 'VIGENTE' : /^VIGENTE/.test(v) ? LN_VIGENTE : /^levantada/.test(v) ? 'levantada' : v;
      m = Object.fromEntries(Object.entries(m).map(([k, val]) => (k === 'lista_negra_2026_II' ? ['lista_negra_pretest', nuevo] : [k, val]))); // mismo orden de claves
      cambios.push(`marca de lista negra → _meta.lista_negra_pretest («${nuevo}»)`);
    }
    if (Array.isArray(m.rechazados)) {
      m.rechazados = m.rechazados.map((r) => (Array.isArray(r) && LN_MENCION.test(String(r[2] || '')) ? (cambios.push(`_meta.rechazados ${r[1]}: motivo neutro`), [r[0], r[1], 'LISTA NEGRA (examen reservado como pre-test)']) : r));
    }
    if (FP_VIEJA.test(doc.fuente_preguntas || '')) { doc.fuente_preguntas = doc.fuente_preguntas.replace(FP_VIEJA, FP_LN_ARRANQUE); cambios.push('fuente_preguntas: cola de lista negra con texto neutro'); }
    if (cambios.length) m.refrescado = [...(m.refrescado || []), { el: hoy, cambios, motivo: 'textos re-sincronizados desde la fuente del pool con gen_encaps_minisim.js --refrescar; ids, orden, claves y selección intactos' }];
    doc._meta = m;
    const h = html(doc);
    const hDisco = fs.existsSync(path.join(OUT_DIR, base + '.html')) ? fs.readFileSync(path.join(OUT_DIR, base + '.html'), 'utf8') : null;
    if (!cambios.length && hDisco === h) { console.log(`— ${base}: al día`); continue; }
    if (!cambios.length) cambios.push('html re-emitido desde su .json (estaba desfasado)');
    const vigente = /^VIGENTE/.test(String(m.lista_negra_pretest || 'VIGENTE'));
    const men = vigente && (JSON.stringify(doc).match(LN_MENCION) || h.match(LN_MENCION));
    if (men) errores.push(`${base}: con la lista negra VIGENTE sigue nombrando el examen reservado («${men[0]}») — corregir el texto en su FUENTE (pool) y volver a correr`);
    plan.push({ base, doc, cambios });
  }
  for (const p of plan) console.log(`${DRY ? '[dry] ' : ''}${p.base}: ${p.cambios.join(' · ')}`);
  if (errores.length) { for (const e of errores) console.error('✗', e); throw new Error(`--refrescar: ${errores.length} problema(s); no se escribió nada`); }
  if (DRY) { console.log(`[dry] ${plan.length} salida(s) por refrescar; nada escrito`); return; }
  for (const p of plan) escribir(p.base, p.doc);
  console.log(`OK — ${plan.length} salida(s) refrescadas. Siguiente: node DATA/_scripts/sync_encaps_bp_web.js && node DATA/_scripts/gen_encaps_guia.js`);
}
// v6.10e (revisión del 18-nov · dias-1920-1): --check = ninguna salida vigente con fecha ≥ BASE_CERO_DESDE lleva ítems que no sean de examen real, y ninguna
//   eval anclada cuya sesión anterior fue el pre-test de arranque la declara como banqueo1h. Solo lee.
function erroresBaseCero() {
  const errs = [];
  // revisión v7.02e (fuga 0): los ítems de un ANULADO quedan consumidos (sus gemelos de academia y sus filas de cifras ya se liberaron) → ninguna salida por hacer los lleva
  const deAnulados = new Map();
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => USADOS_RE.test(x) && ESTADO.anulado(x))) { const d = readJSON(path.join(OUT_DIR, f)); if (!estaSustituida(d)) for (const it of d.items || []) for (const y of FUGA.itemsRealesDe(String(it.id || ''))) deAnulados.set(y, f); }
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => USADOS_RE.test(x)).sort()) {
    const fe = (f.match(/(\d{4}-\d\d-\d\d)\.json$/) || [])[1]; if (!fe || fe < BASE_CERO_DESDE) continue;
    const doc = readJSON(path.join(OUT_DIR, f)); if (estaSustituida(doc) || ESTADO.anulado(f)) continue; // v7.02e: un anulado no se hará (como una sustituida): sin reglas propias; sus ítems los vigila deAnulados en las demás
    // v7.01k: excepción = el RELLENO generado de --sustituir (fuera_de_n, en _meta.sustituciones y válido); un R- nunca va fuera_de_n
    const susG = new Set((((doc._meta || {}).sustituciones) || []).filter((x) => x.origen === 'generada').map((x) => x.entra));
    const malos = (doc.items || []).filter((it) => !/^R-/.test(String(it.id || '')) && !(it.fuera_de_n && susG.has(it.id) && !erroresGenerada(it).length));
    for (const it of doc.items || []) if (it.fuera_de_n && !esGenerada(it)) errs.push(`${f}: ${it.id} va fuera_de_n sin ser una generada`);
    if ((((doc._meta || {}).sustituciones) || []).length || (doc.items || []).some((it) => it.fuera_de_n)) { // revisión v7.01k (hallazgo 10): el HTML lleva el MISMO DOC que el JSON
      const hf = path.join(OUT_DIR, f.replace(/\.json$/, '.html')); let d = null, ht = '';
      try { ht = fs.readFileSync(hf, 'utf8'); d = JSON.parse(/\r?\nconst DOC=(.*);\r?\nconst KEY=/.exec(ht)[1]); } catch (e) { d = null; }
      const firma = (x) => JSON.stringify((x.items || []).map((it) => [it.n, it.id, !!it.fuera_de_n]));
      if (!d || firma(d) !== firma(doc)) errs.push(`${f}: su HTML no lleva los mismos ítems que el JSON (re-emitir con --refrescar)`);
      else if ((doc.items || []).some((it) => it.fuera_de_n) && !ht.includes('preguntas_generadas')) errs.push(`${f}: lleva relleno generado y su HTML no lo separa (re-emitir con --refrescar)`);
    }
    // revisión v7.01k (hallazgo 2): un expuesto (_expuestos.json) en una salida que aún no se hizo → hay que sustituirlo (--sustituir)
    const hoyL = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10), rF = realDeEncaps(fe), pendR = ESTADO.retiene(f); // v7.02f
    const porHacer = !ESTADO.finReal(f) && (pendR || rF >= hoyL); // v7.02e: pendiente = por hacer, sin fecha · hecho = ya no
    if (porHacer) { // v7.02g (fuga de la cabecera): nada de lo que la cabecera pinta antes de responder delata una opción, y su HTML ya no pinta el subangulo
      for (const x of fugaCabecera(doc)) errs.push(`${f}: #${x.n} ${x.id}: la cabecera pinta ${x.campo} «${x.etiqueta}», que ${x.tipo} la opción ${x.opcion}) «${x.texto}»${x.correcta ? ' (la CORRECTA)' : ''}`);
      if (cabeceraNueva(doc)) { let ht = ''; try { ht = fs.readFileSync(path.join(OUT_DIR, f.replace(/\.json$/, '.html')), 'utf8'); } catch (e) { ht = ''; }
        if (!ht || ht.includes(CAB_SUB_VIEJO)) errs.push(`${f}: ${ht ? 'su HTML aún pinta el subangulo en la cabecera de cada pregunta (fuga: «autocuidado» → «Autocuidado»)' : 'sin HTML'}: re-emitir con node DATA/_scripts/gen_encaps_minisim.js --refrescar`); }
    }
    if (porHacer) for (const x of expuestosFichero()) if ((pendR || rF >= x.desde) && (doc.items || []).some((it) => FUGA.itemsRealesDe(String(it.id || '')).some((y) => FUGA.itemsRealesDe(x.id).includes(y)))) errs.push(`${f}: lleva ${x.id}, expuesto desde el ${x.desde} (${x.via}): sustitúyelo con --sustituir antes del runner`);
    if (porHacer) for (const it of doc.items || []) { const a = FUGA.itemsRealesDe(String(it.id || '')).map((y) => deAnulados.get(y)).find(Boolean); if (a) errs.push(`${f}: lleva ${it.id}, de ${a} (ANULADO: sus ítems quedan consumidos y sus gemelos de academia ya se liberaron): sustitúyelo con --sustituir antes del runner`); } // revisión v7.02e (fuga 0)
    { const vistosId = new Map(); for (const it of doc.items || []) for (const y of FUGA.itemsRealesDe(String(it.id || ''))) vistosId.set(y, (vistosId.get(y) || 0) + 1); // v7.02f (revisión): una pregunta, una vez por runner
      const dup = [...vistosId].filter(([, k]) => k > 1).map(([y]) => y); if (dup.length) errs.push(`${f}: la misma pregunta real sale más de una vez (${dup.join(', ')}): regenera ese runner (o --sustituir) antes de su sesión`); }
    if (malos.length) errs.push(`${f}: ${malos.length} ítem(s) que no son de examen real (${malos.slice(0, 6).map((x) => x.id).join(', ')}${malos.length > 6 ? '…' : ''})`);
    // v6.10i: ningún texto que ve Joseph (título, tema, instrucciones, avisos, cadena de fallback) con redacción vetada («otro enfoque», «rehechas», …)
    const vis = JSON.stringify([doc.titulo, doc.tema, doc.instrucciones, (doc._meta || {}).modo, (doc._meta || {}).avisos, ((doc._meta || {}).fallback || {}).cadena]);
    const vet = vis.match(TEXTO_VETADO); if (vet) errs.push(`${f}: texto vetado «${vet[0]}» (correr gen_encaps_minisim.js --textos-reales)`);
    const sa = (doc._meta || {}).sesion_anterior;
    if (sa && sa.fecha && pretestArranqueDe(sa.fecha) && sa.tipo !== 'pretest_arranque') errs.push(`${f}: su sesión anterior (${sa.fecha}) fue el pre-test de arranque y _meta.sesion_anterior dice «${sa.tipo}»`);
  }
  // revisión v7.01k (hallazgos 7 y 9): toda generada del pool, válida y sin Theomed / QX (el repo es público)
  for (const f of fs.readdirSync(BANCO).filter((x) => x.endsWith('.json') && !x.startsWith('_') && !SALIDAS_RE.test(x))) { // en crudo: también las que cargarPool rechaza (campos, id duplicado)
    let j = null; try { j = readJSON(path.join(BANCO, f)); } catch (e) { continue; }
    for (const it of (j && j.items) || []) if (it && (esGenerada(it) || it.origen === 'generada' || /^G-/.test(String(it.id || '')))) { const e = erroresGenerada(it); if (e.length) errs.push(`${f}: ${it.id || '?'}: ${e.join(' · ')}`); }
  }
  try { expuestosFichero(); } catch (e) { errs.push(e.message); }
  return errs;
}
function modoCheck() {
  const errs = erroresBaseCero();
  if (errs.length) { for (const e of errs) console.error('✗', e); console.error(`✗ gen_encaps_minisim --check: ${errs.length} salida(s) fuera de la regla de base cero (solo preguntas de examen real desde el ${BASE_CERO_DESDE})`); process.exit(1); }
  console.log(`✓ gen_encaps_minisim --check: salidas desde el ${BASE_CERO_DESDE} solo con ítems de examen real (R-) y sesión anterior bien declarada`);
}
// v6.10e (dias-1920-1): evals ancladas YA ARMADAS cuya sesión anterior fue el pre-test de arranque (el lun 23-nov de plan ancla al banco del jue 19, que
//   sustituyó el pre-test 2/2): se corrige el metadato y el texto sin re-seleccionar (como --refrescar)
/** v7.02g (punto 3): --solo-tras [--dry]: escribe _meta.solo_tras (portada «Hazla solo con … registrado») en las evals YA ARMADAS por hacer, sin re-sortear */
function modoSoloTras() {
  const plan = [];
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => /^eval_\d{4}-\d\d-\d\d\.json$/.test(x)).sort()) {
    if (ESTADO.finReal(f) || ESTADO.anulado(f) || ESTADO.pendiente(f)) continue;
    const doc = readJSON(path.join(OUT_DIR, f)); if (estaSustituida(doc)) continue;
    const sa = (doc._meta || {}).sesion_anterior || {};
    const anclaF = [...(sa.anclada_a || []), ...(sa.tipo === 'pretest_arranque' && sa.archivo ? [sa.archivo] : []), ...(sa.fecha && sa.tipo === 'mini_sim' ? [`minisim_${sa.fecha}`] : []), ...(sa.fecha && sa.tipo === 'banqueo1h' ? [`banco_${sa.fecha}`] : [])].map((x) => `${String(x).replace(/\.json$/, '')}.json`);
    const st = soloTrasEval(doc.fecha, doc.items || [], anclaF, f.replace(/\.json$/, ''));
    if (!st.length || JSON.stringify(st) === JSON.stringify((doc._meta || {}).solo_tras || [])) { console.log(`— ${f}: al día`); continue; }
    doc._meta = { ...(doc._meta || {}), solo_tras: st };
    plan.push({ base: f.replace(/\.json$/, ''), doc, st });
  }
  for (const p of plan) console.log(`${DRY ? '[dry] ' : ''}${p.base}: solo_tras ${p.st.map((x) => `${x.runner} (${x.n})`).join(' + ')}`);
  if (DRY) { console.log(`[dry] ${plan.length} eval(s); nada escrito`); return; }
  for (const p of plan) escribir(p.base, p.doc);
  console.log(`OK — ${plan.length} eval(s). Siguiente: node DATA/_scripts/gen_encaps_minisim.js --check → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy`);
}
function modoSesionPretest() {
  const hoy = new Date().toISOString().slice(0, 10); const plan = [];
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => /^eval_\d{4}-\d\d-\d\d\.json$/.test(x)).sort()) {
    const base = f.replace(/\.json$/, ''); const doc = readJSON(path.join(OUT_DIR, f)); const m = doc._meta || {}; const sa = m.sesion_anterior;
    if (!sa || !sa.fecha || sa.tipo === 'pretest_arranque') continue;
    const pa = pretestArranqueDe(sa.fecha); if (!pa) continue;
    const viejo = { tipo: sa.tipo, codigo: sa.codigo };
    m.sesion_anterior = { fecha: sa.fecha, tipo: 'pretest_arranque', archivo: pa, sustituyo: viejo, codigo: sa.codigo, sub_eje: sa.sub_eje ?? null };
    const pre = readJSON(path.join(OUT_DIR, `${pa}.json`)); const cods = ((pre._meta || {}).codigos || []).join(' · ');
    // v6.10i: el pre-test SUSTITUYÓ al banco (no al revés) y la fecha es la REAL (la que ve Joseph en el runner)
    const nota = `${sa.codigo} = el código del banco que el pre-test de arranque del ${fechaVis(sa.fecha)} sustituyó (${pa}: ${cods}); ningún ítem de esta eval salió en ese pre-test`;
    m.modo = String(m.modo || '').replace(/^código de la sesión anterior \([^)]*\) [^:]+:/, `${nota}:`);
    doc.tema = `eval anclada · ${m.modo}`;
    doc.instrucciones = String(doc.instrucciones || '').replace(/del tema de la sesión anterior, [^(]*\(código [^)]*\)/, `de ${sa.codigo} (${nota})`).replace(/para el override del viernes \(gen_encaps_semana\.js\)/, `para ${OVERRIDE_TXT}`);
    m.refrescado = [...(m.refrescado || []), { el: hoy, cambios: [`_meta.sesion_anterior: «${viejo.tipo}» → «pretest_arranque» (${pa})`, 'modo · tema · instrucciones'], motivo: 'v6.10e (revisión del 18-nov · dias-1920-1): esa sesión fue el pre-test de arranque, no un banqueo1h; ids, orden, claves y selección intactos' }];
    doc._meta = m; plan.push({ base, doc });
  }
  for (const p of plan) console.log(`${DRY ? '[dry] ' : ''}${p.base}: sesión anterior → pretest_arranque · ${p.doc._meta.modo.slice(0, 140)}`);
  if (DRY) { console.log(`[dry] ${plan.length} eval(s); nada escrito`); return; }
  for (const p of plan) escribir(p.base, p.doc);
  console.log(`OK — ${plan.length} eval(s). Siguiente: node DATA/_scripts/sync_encaps_bp_web.js && node DATA/_scripts/gen_encaps_guia.js`);
}
// v6.10i (remate de la revisión del 18-nov · regla de Joseph: toda pregunta de evaluación es REAL): las salidas YA ARMADAS conservaban la redacción
//   vieja del re-test («rehechas en otro orden», «re-test con otro enfoque», «5 preguntas del tema de AYER» en el D1, «el banco … que SUSTITUYÓ el
//   pre-test», «lunes tras el mini-sim … rehaz esos primero»). Este modo reescribe SOLO esos textos (tema · _meta.modo · instrucciones · _meta.avisos ·
//   _meta.fallback.cadena[].fuente) sin re-seleccionar nada (ids, orden y claves intactos), deja _meta.refrescado y re-emite el HTML (escribir()).
//   Las salidas cuyo texto ya está al día solo se re-emiten si su HTML quedó desfasado (p. ej. el rótulo «re-test (misma pregunta real)» del render).
//   Después: node DATA/_scripts/sync_encaps_bp_web.js && node DATA/_scripts/gen_encaps_guia.js
function textoReal(t) {
  let x = String(t);
  x = x.replace(/re-test con otro enfoque/g, RETEST_TXT);
  x = x.replace(/% CIEGO = seguras ?\/ ?total/g, '% CIEGO = correctas Y seguras ÷ total'); // v6.10z-d (chat ENCAPS)
  x = x.replace(/para el override del viernes \(gen_encaps_semana\.js\)/g, `para ${OVERRIDE_TXT}`);
  x = x.replace(/(\d+Q de \S+ del pre-test), rehechas en otro orden \(/g, '$1 en RE-TEST: las mismas preguntas reales, en otro orden (');
  x = x.replace(/(\S+) = el código del banco del (\d{4}-\d\d-\d\d), que SUSTITUYÓ el pre-test de arranque \(/g, (m0, c, f) => `${c} = el código del banco que el pre-test de arranque del ${fechaVis(f)} sustituyó (`);
  x = x.replace(/ · lunes tras el mini-sim: si ya registraste sus fallos, rehaz esos primero/g, ' · tras el mini-sim: si ya registraste sus fallos, primero re-test de esas mismas preguntas reales, sin la clave');
  x = x.replace(/^D1 del régimen \(sin sesión anterior\): 5Q de fallos previos del registro, críticos primero/, 'D1 del régimen (sin sesión anterior): 5Q REALES (examen oficial con clave) de fallos previos del registro, críticos primero');
  x = x.replace(/^lunes: 5Q de fallos previos del registro \(otro enfoque\), críticos primero/, 'tras el mini-sim: 5Q REALES (examen oficial con clave) de fallos previos del registro, críticos primero');
  return x;
}
function modoTextosReales() {
  const hoy = new Date().toISOString().slice(0, 10); const plan = [];
  for (const f of fs.readdirSync(OUT_DIR).filter((x) => USADOS_RE.test(x)).sort()) {
    const base = f.replace(/\.json$/, ''); const doc = readJSON(path.join(OUT_DIR, f)); const m = doc._meta || {}; const cambios = [];
    const set = (obj, k, etq) => { if (obj && typeof obj[k] === 'string') { const v = textoFechasReales(textoReal(obj[k]), doc); if (v !== obj[k]) { obj[k] = v; cambios.push(etq); } } }; // v6.10w: + fechas reales
    set(m, 'modo', '_meta.modo');
    if (/^eval_/.test(base) && typeof m.modo === 'string') {
      const tema = `eval anclada · ${m.modo}`; if (doc.tema !== tema) { doc.tema = tema; cambios.push('tema'); }
      const sa = m.sesion_anterior || {}; const paAyer = sa.tipo === 'pretest_arranque' ? sa.archivo || null : null;
      // instrucciones: la cola (CALIENTE / override) se conserva; la cabeza se rehace con instrEval (sin «del tema de AYER» en el D1 ni tras el mini-sim)
      const ins = String(doc.instrucciones || ''); const cola = ins.slice(ins.indexOf(', de memoria, sin material'));
      if (/^5 preguntas del tema de AYER \(/.test(ins) && cola.startsWith(', de memoria')) { const v = textoFechasReales(textoReal(`${instrEval(m.modo, paAyer)}${cola}`), doc); if (v !== ins) { doc.instrucciones = v; cambios.push('instrucciones'); } }
      else set(doc, 'instrucciones', 'instrucciones');
    } else {
      set(doc, 'tema', 'tema');
      // v6.10z-d (chat ENCAPS): en las instrucciones de las demás salidas (pre-test de arranque), SOLO la definición del % CIEGO (sin traducir fechas: su texto
      //   ya se escribió con las del día de la salida)
      if (typeof doc.instrucciones === 'string') { const v = doc.instrucciones.replace(/% CIEGO = seguras ?\/ ?total/g, '% CIEGO = correctas Y seguras ÷ total'); if (v !== doc.instrucciones) { doc.instrucciones = v; cambios.push('instrucciones (% CIEGO)'); } }
    }
    if (Array.isArray(m.avisos)) m.avisos = m.avisos.map((a) => { const v = textoFechasReales(textoReal(a), doc); if (v !== a) cambios.push('_meta.avisos'); return v; });
    if (m.fallback && Array.isArray(m.fallback.cadena)) for (const c of m.fallback.cadena) set(c, 'fuente', '_meta.fallback.cadena');
    const h = html(doc); const hDisco = fs.existsSync(path.join(OUT_DIR, base + '.html')) ? fs.readFileSync(path.join(OUT_DIR, base + '.html'), 'utf8') : null;
    if (!cambios.length && hDisco === h) { console.log(`— ${base}: al día`); continue; }
    const soloCiego = cambios.length && cambios.every((c) => c === 'instrucciones (% CIEGO)'); // v6.10z-d: el motivo de lo que de verdad cambió
    if (cambios.length) m.refrescado = [...(m.refrescado || []), { el: hoy, cambios: [...new Set(cambios)], motivo: soloCiego ? 'v6.10z-d (chat ENCAPS): % CIEGO = correctas Y seguras ÷ total (FASE_INTENSIVA_2027-I.md); ids, orden, claves y selección intactos' : 'v6.10i/v6.10w: el re-test es de las mismas preguntas reales y la sesión anterior se nombra por su día REAL (alias de corrida_s1); ids, orden, claves y selección intactos' }];
    else cambios.push('html re-emitido (render del runner: rótulo del re-test y fecha real en la cabecera)');
    doc._meta = m; plan.push({ base, doc, cambios });
  }
  for (const p of plan) console.log(`${DRY ? '[dry] ' : ''}${p.base}: ${[...new Set(p.cambios)].join(' · ')}`);
  const malos = plan.filter((p) => JSON.stringify([p.doc.titulo, p.doc.tema, p.doc.instrucciones, p.doc._meta.modo, p.doc._meta.avisos, (p.doc._meta.fallback || {}).cadena]).match(TEXTO_VETADO));
  if (malos.length) throw new Error(`--textos-reales: sigue habiendo texto vetado en ${malos.map((p) => p.base).join(', ')}; no se escribió nada`);
  if (DRY) { console.log(`[dry] ${plan.length} salida(s); nada escrito`); return; }
  for (const p of plan) escribir(p.base, p.doc);
  console.log(`OK — ${plan.length} salida(s). Siguiente: node DATA/_scripts/sync_encaps_bp_web.js && node DATA/_scripts/gen_encaps_guia.js`);
}
// v7.02h-A1 (lote A · chat de plan 13-dic): el registro de un runner, como instrucción que Joseph puede seguir (no el comando a secas): el texto acordado, el mismo
//   de la guía de la hora (gen_encaps_guia.js › REG_1 / REG_2) y del m_log de la app (encapsPlan.ts › REGISTRO_CHAT_1/2). instrRegistro pone al día el de unas
//   instrucciones ya escritas (--reemitir)
const REG_CHAT = '«Descargar .json» (en Exportar; queda en Descargas) → avisa en el chat ENCAPS; el --registrar lo corro yo';
const instrRegistro = (t) => String(t).replace('«Descargar .json» (en Exportar) → node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> --append', REG_CHAT)
  // revisión del lote A: la de los pre-tests de arranque (plantilla vieja: «Generar JSON» → guardar → node …)
  .replace("«Generar JSON» → guardar → node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> --append (ronda 'pretest' repartida por código en el registro; NO usar la línea de 1 renglón: la dejaría como MIX)", `${REG_CHAT} (ronda «pretest» repartida por código; NO uses la línea de 1 renglón: la dejaría como MIX)`);
// v7.02h-A1 · --reemitir <salida> [...] [--dry]: en runners YA ARMADOS y AÚN SIN HACER (ni en «hechos» ni anulados ni sustituidos) pone al día el registro de sus
//   instrucciones (instrRegistro) y re-emite el HTML con html() (la nota del registro de la plantilla), SIN re-seleccionar nada: mismos ids, orden, claves y
//   _meta. Aborta sin escribir si alguna no cumple. Antes de que Joseph abra el runner (su avance vive en el navegador, por id). Después: sync_encaps_bp_web.js
function modoReemitir(bases, dry) {
  if (!bases.length) throw new Error('--reemitir: falta la salida (p. ej. banco_2026-12-15)');
  const plan = [];
  for (const b0 of bases) {
    const base = String(b0).replace(/\.(json|html)$/, '').replace(/^.*[\\/]/, ''), f = base + '.json';
    if (!USADOS_RE.test(f)) throw new Error(`--reemitir: ${base} no es una salida eval_/banco_/minisim_/pretest_arranque_<fecha>`);
    const fj = path.join(OUT_DIR, f); if (!fs.existsSync(fj)) throw new Error('no existe ' + fj);
    if (ESTADO.finReal(f)) throw new Error(`--reemitir: ${base} ya está en «hechos» (_runners_estado.json): no se toca`);
    if (ESTADO.anulado(f)) throw new Error(`--reemitir: ${base} está ANULADA: no se toca`);
    const doc = readJSON(fj); if (estaSustituida(doc)) throw new Error(base + ' está sustituida: no se resuelve');
    const antes = JSON.stringify(doc);
    if (typeof doc.instrucciones === 'string') doc.instrucciones = instrRegistro(doc.instrucciones);
    const items0 = JSON.stringify(JSON.parse(antes).items), meta0 = JSON.stringify(JSON.parse(antes)._meta);
    if (JSON.stringify(doc.items) !== items0 || JSON.stringify(doc._meta) !== meta0) throw new Error(`--reemitir: ${base}: cambiarían los ítems o el _meta (no es un re-emitido)`);
    if (/\$\{/.test(String(doc.instrucciones || ''))) throw new Error(`--reemitir: ${base}: las instrucciones traen un «\${…}» sin rellenar`);
    const fh = path.join(OUT_DIR, base + '.html'), h = html(doc), hDisco = fs.existsSync(fh) ? fs.readFileSync(fh, 'utf8') : null;
    const cj = JSON.stringify(doc) !== antes, ch = h !== hDisco;
    plan.push({ base, doc, fj, fh, h, cj, ch });
  }
  for (const p of plan) {
    console.log(`${dry ? '[dry] ' : ''}${p.base}: ${p.cj || p.ch ? [p.cj && 'instrucciones', p.ch && 'html'].filter(Boolean).join(' + ') : 'al día'}`);
    if (dry) continue;
    if (p.cj) fs.writeFileSync(p.fj, JSON.stringify(p.doc, null, 1) + '\n', 'utf8');
    if (p.ch) fs.writeFileSync(p.fh, p.h, 'utf8');
  }
  if (!dry && plan.some((p) => p.cj || p.ch)) console.log('Después: node DATA/_scripts/sync_encaps_bp_web.js');
}
function escribir(base, doc) {
  // v7.02h (revisión del lote A): un «${…}» sin rellenar (texto entre comillas simples) no llega a un runner
  if (typeof doc.instrucciones === 'string') doc.instrucciones = instrRegistro(doc.instrucciones); // revisión del lote A: toda salida nueva, con el registro por el chat ENCAPS
  if (/\$\{/.test(String(doc.instrucciones || ''))) throw new Error(`${base}: las instrucciones traen un «\${…}» sin rellenar: ${String(doc.instrucciones).slice(0, 160)}`);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const j = path.join(OUT_DIR, base + '.json'), h = path.join(OUT_DIR, base + '.html');
  // revisión v7.01k (hallazgo 2): ninguna regeneración (--semana, --banco, --eval…) pisa una salida con sustituciones sin conservarlas
  if (fs.existsSync(j)) { let prev = null; try { prev = readJSON(j); } catch (e) { prev = null; } const ps = ((prev && prev._meta) || {}).sustituciones || [], ns = ((doc._meta || {}).sustituciones) || []; if (ps.length && (ns.length < ps.length || ps.some((x, k) => JSON.stringify(x) !== JSON.stringify(ns[k])))) throw new Error(`${base}: tiene ${ps.length} sustitución(es) en _meta.sustituciones y esta escritura las perdería: no se regenera`); }
  // v6.11 (ítem 30): la plantilla 2 solo para una salida NUEVA; la que ya existe conserva la suya (sin marca = la 1: su JSON y su HTML salen como siempre)
  if (!(doc._meta && doc._meta.plantilla)) { const p = plantillaDe(base); if (p >= 2) doc._meta = { ...(doc._meta || {}), plantilla: p }; }
  ajustaEvalCiega(doc);
  const hh = html(doc); // v7.02g: html() puede abortar (fugaCabecera): primero el HTML, luego se escribe
  fs.writeFileSync(j, JSON.stringify(doc, null, 1) + '\n', 'utf8');
  fs.writeFileSync(h, hh, 'utf8');
  console.log('OK →', j, '·', h);
  // un test ciego nuevo con una eval anclada de plantilla 2 del mismo día ya armada → esa eval pasa a «soluciones después del test»
  const ev = `eval_${doc.fecha}`;
  if (TEST_CIEGO_TXT[doc.tipoRonda] && !estaSustituida(doc) && fs.existsSync(path.join(OUT_DIR, ev + '.json')) && plantillaDe(ev) >= 2) escribir(ev, readJSON(path.join(OUT_DIR, ev + '.json')));
}

// v7.01k · --sustituir <salida> <idFuera>=<idEntra> [...] [--dry]: en un runner YA ARMADO (eval_/banco_/minisim_/pretest_arranque_) cambia un ítem EXPUESTO
//   por otro, en el mismo número de pregunta, sin re-seleccionar el resto. Entra un R- del pool que no esté en ninguna otra salida (en un mini-sim, tampoco
//   citado por una fila de cifras), o una GENERADA válida del mismo código como relleno fuera_de_n. Deja _meta.sustituciones y re-emite el HTML. Antes de
//   que Joseph abra el runner (su progreso vive en el navegador con la clave del id). Después: sync_encaps_bp_web.js + gen_encaps_guia.js.
function modoSustituir(base, pares, dry) {
  if (!base || !USADOS_RE.test(base + '.json')) throw new Error('--sustituir: la salida debe ser eval_/banco_/minisim_/pretest_arranque_<fecha> (nunca el 2026-II ni un sim100)');
  if (!pares.length) throw new Error('--sustituir: faltan pares <idFuera>=<idEntra>');
  const fj = path.join(OUT_DIR, base + '.json'); if (!fs.existsSync(fj)) throw new Error('no existe ' + fj);
  const doc = readJSON(fj); if (estaSustituida(doc)) throw new Error(base + ' está sustituida: no se resuelve');
  // revisión v7.01k (hallazgos 4 y 13): nunca en un runner ya hecho o registrado; «hoy» en Lima (UTC-5)
  const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10), real = realDeEncaps(doc.fecha);
  if (ESTADO.anulado(base)) throw new Error(`${base} está ANULADO en _runners_estado.json: no se hará; no se sustituye`); // v7.02e
  { const finR = ESTADO.finReal(base); if (finR) throw new Error(`${base} ya se hizo (fin real ${finR.real} ${finR.fin}, _runners_estado.json): no se sustituye`); }
  if (real < hoy && !ESTADO.retiene(base)) throw new Error(`${base} es del ${real} (día real), antes de hoy ${hoy}: ya se hizo; no se sustituye`); // v7.02e: un pendiente sigue por hacer
  if (fs.existsSync(path.join(RONDAS, `${doc.id}.json`))) throw new Error(`${base}: ya tiene su ronda en TRACKING_ERRORES/RONDAS (${doc.id}.json); no se sustituye`);
  let reg = null; try { reg = readJSON(REG); } catch (e) { reg = null; }
  if (reg && (reg.rondas || []).some((r) => r.id === doc.id)) throw new Error(`${base}: ya está en _registro_resoluciones.json; no se sustituye`);
  // revisión v7.01k (hallazgo 3): si _qx_f2_retenidas.json retiene el ítem que sale para ESTE runner, primero se quita de allí (si no, la mañana no se genera)
  let QXR = {}; try { QXR = JSON.parse(fs.readFileSync(path.join(ENCAPS, '_qx_f2_retenidas.json'), 'utf8')); } catch (e) { QXR = {}; }
  const RET = QXR.retenidas || [], CRZ = QXR.cruzados || {}; // v7.02g (punto 7): «cruzados» = { runner: huella de sus ítems }
  if (Array.isArray(CRZ)) throw new Error('--sustituir: _qx_f2_retenidas.json › cruzados es aún la lista de nombres (v7.02f): migra antes a { runner: huella } (v7.02g)');
  const { pretestHecho } = leerRegistro(); const porId = new Map(cargarPool(pretestHecho, true).pool.map((it) => [it.id, it]));
  const usados = usadosPrevios(base); // + los expuestos (revisión v7.01k)
  // revisión v7.01k (2.ª, defecto 6): ítems de las demás salidas pendientes por día REAL (hoy en adelante), SIN los expuestos (un expuesto sí vale de patrón)
  const pend = new Set();
  for (const f of fs.readdirSync(BANCO)) {
    if (!USADOS_RE.test(f) || f === `${base}.json`) continue;
    const fe = (f.match(/(\d{4}-\d\d-\d\d)\.json$/) || [])[1]; if (!fe || ESTADO.anulado(f) || ESTADO.finReal(f) || (realDeEncaps(fe) < hoy && !ESTADO.retiene(f))) continue; // v7.02e: pendiente = por hacer sin fecha; hecho / anulado = no
    try { const d = readJSON(path.join(BANCO, f)); if (!estaSustituida(d)) for (const it of d.items || []) pend.add(it.id); } catch (e) { /* ignorar */ }
  }
  const cit = doc.tipoRonda === 'mini_sim' ? idsCitadosCifras().ids : new Set();
  const forzarCod = has('--forzar-codigo'), forzarGen = has('--forzar-generada');
  // v7.02g (revisión, P7): la huella de «cruzados» tiene que ser la de sus ítems ANTES de este cambio; si no, una sustitución anterior sigue sin re-cruzar y el
  //   «Siguiente» (que pide el re-cruce de lo que entra hoy y la huella final) la daría por cruzada. Sin entrada en «cruzados»: el cruce es de TODOS sus ítems
  const hCrz0 = CRZ[`${base}.json`], h0 = require('./encaps_retenidas').huellaItems(doc);
  if (hCrz0 && hCrz0 !== h0) throw new Error(`${base}.json: «cruzados» tiene ${hCrz0} y sus ítems dan ${h0}: termina antes el re-cruce de lo que cambió desde su cruce (${((doc._meta || {}).sustituciones || []).map((z) => `${z.el}: ${z.fuera} → ${z.entra}`).join(' · ') || 'sin sustituciones: ¿re-sorteo?'})`);
  doc._meta = doc._meta || {}; doc._meta.sustituciones = doc._meta.sustituciones || [];
  const enDoc = (id) => doc.items.some((d) => d.id === id);
  for (const [fuera, entra] of pares) {
    const i = doc.items.findIndex((it) => it.id === fuera); if (i < 0) throw new Error(`${fuera} no está en ${base}`);
    if (enDoc(entra)) throw new Error(`${entra} ya está en ${base}`);
    const nuevo = porId.get(entra); if (!nuevo) throw new Error(`${entra} no está en el pool de BANCO_PROPIO`);
    const viejo = doc.items[i], rF = new Set(FUGA.itemsRealesDe(fuera));
    const ret = RET.filter((r) => String(r.runner || '').replace(/\.json$/, '') === base && FUGA.itemsRealesDe(String(r.item || '')).some((x) => rF.has(x)));
    if (ret.length) throw new Error(`${fuera}: _qx_f2_retenidas.json lo retiene para ${base} (${ret.map((r) => `${r.fichero || r.banco} Q${r.q != null ? r.q : r.pregunta}`).join(' · ')}): quita antes esas entradas y regenera la mañana`);
    { // v7.02g (punto 7): un ítem que otro runner por hacer RE-TESTEA no se cambia solo aquí (el re-test quedaría sin su original)
      //   (revisión: sin las SUSTITUIDAS ni las de día real pasado que ya no retienen, como «pend»: --sustituir no puede tocarlas y el aborto no tendría salida)
      const reT = fs.readdirSync(OUT_DIR).filter((f) => { if (!USADOS_RE.test(f) || f === `${base}.json`) return false; const fe = (f.match(/(\d{4}-\d\d-\d\d)\.json$/) || [])[1]; return !!fe && !ESTADO.anulado(f) && !ESTADO.finReal(f) && !(realDeEncaps(fe) < hoy && !ESTADO.retiene(f)); })
        .filter((f) => { try { const d = readJSON(path.join(OUT_DIR, f)); return !estaSustituida(d) && (d.items || []).some((y) => y.id === fuera && y.retest); } catch (e) { return false; } });
      if (reT.length) throw new Error(`${fuera}: ${reT.join(', ')} lo re-testea (retest): sustitúyelo también allí, o elige otro, antes`);
    }
    if (esPreguntaReal(nuevo)) {
      if (usados.has(entra)) throw new Error(`${entra} ya está en otra salida del runner o está expuesto`);
      if (cit.size && FUGA.itemsRealesDe(entra).some((x) => cit.has(x))) throw new Error(`${entra} lo cita una fila de cifras (mini-sim de F1)`);
      // revisión v7.01k (hallazgo 6): el mismo código que el que sale (la receta del mini-sim y el «código de ayer» de la eval dependen de él)
      if (nuevo.codigo !== viejo.codigo && !forzarCod) throw new Error(`${entra} es de ${nuevo.codigo} y ${fuera}, de ${viejo.codigo}: tiene que ser del mismo código (o --forzar-codigo)`);
    } else if (esGenerada(nuevo)) {
      const e = erroresGenerada(nuevo, viejo.codigo); if (e.length) throw new Error(`${entra}: ${e.join(' · ')}`);
      // revisión v7.01k (hallazgo 6): una generada solo si no queda ningún real libre del código
      const libres = [...porId.values()].filter((x) => esPreguntaReal(x) && x.codigo === viejo.codigo && !usados.has(x.id) && !enDoc(x.id) && !(cit.size && FUGA.itemsRealesDe(x.id).some((y) => cit.has(y))));
      if (libres.length && !forzarGen) throw new Error(`${entra}: aún quedan ${libres.length} real(es) libre(s) de ${viejo.codigo} (${libres.slice(0, 5).map((x) => x.id).join(', ')}): entra uno de ellos (o --forzar-generada)`);
      // revisión v7.01k (hallazgo 8): su patrón tiene que estar ya usado o expuesto, o ser el que sale; nunca un ítem de una salida pendiente (lo enseñaría)
      const p = nuevo.patron_de;
      if (p !== fuera && (!usados.has(p) || pend.has(p) || enDoc(p))) throw new Error(`${entra}: su patron_de ${p} no está ya usado ni expuesto, o está en una salida pendiente: la generada lo enseñaría`);
    } else throw new Error(`${entra}: solo entra un R- (examen real) o una G- (generada)`);
    const { _file, ...limpio } = nuevo;
    const it = { ...limpio, n: viejo.n };
    if (esGenerada(nuevo)) it.fuera_de_n = true;
    if ('rol' in viejo) it.rol = viejo.rol; // revisión v7.01k (hallazgo 12): principal / secundario del banco
    if ('motivo_seleccion' in viejo) it.motivo_seleccion = `sustituye a ${fuera} (expuesto)`;
    if ('origen_pretest' in viejo) it.origen_pretest = esGenerada(nuevo) ? 'generada' : 'examen_real';
    doc.items[i] = it;
    doc._meta.sustituciones.push({ el: hoy, fuera, entra, origen: nuevo.origen, motivo: 'ítem expuesto antes del runner' });
    usados.add(entra);
    console.log(`${base} · P${viejo.n}: ${fuera} → ${entra}${esGenerada(nuevo) ? ' (GENERADA, fuera de n)' : ''}`);
  }
  const hN = require('./encaps_retenidas').huellaItems(doc), entran = hCrz0 ? pares.map(([, e]) => e).join(' · ') : `TODOS sus ítems (no está en «cruzados»: ${doc.items.map((y) => y.id).join(' · ')})`;
  if (CRZ[`${base}.json`]) console.warn(`⚠ ${base}.json está en «cruzados» con la huella ${CRZ[`${base}.json`]}; con este cambio da ${hN}: hasta el re-cruce de ${entran}, gen_encaps_manana / gen_encaps_guia abortan`);
  if (dry) { console.log('--dry: no se escribe nada'); return; }
  escribir(base, doc);
  console.log(`Siguiente: node DATA/_scripts/gen_encaps_minisim.js --check → (chat ENCAPS) re-cruce de ${entran} con el mapa de gemelos de academia: sus entradas en _qx_f2_retenidas.json › retenidas y cruzados["${base}.json"] = "${hN}" (sin gemelos, también) → node DATA/_scripts/gen_encaps_manana.js → node DATA/_scripts/sync_encaps_bp_web.js → node DATA/_scripts/gen_encaps_guia.js → deploy`);
}

// ── main ──
try {
  if (has('--check')) modoCheck();
  else if (has('--sustituir')) { // v7.01k · revisión (hallazgo 11): todo token tras la salida, hasta el próximo --flag, es un par; uno mal escrito para todo
    const k0 = argv.indexOf('--sustituir'), kO = argv.indexOf('--out'), toks = []; // 2.ª revisión (defecto 4): todo posicional, delante o detrás de cualquier --flag
    for (let k = 0; k < argv.length; k++) if (!argv[k].startsWith('--') && k !== k0 + 1 && !(kO >= 0 && k === kO + 1)) toks.push(argv[k]);
    const malos = toks.filter((a) => !/^[A-Z]-[^=\s]+=[A-Z]-[^=\s]+$/.test(a));
    if (malos.length) throw new Error('--sustituir: par(es) mal escrito(s): ' + malos.join(' ') + ' (formato R-…=R-… o R-…=G-…)');
    modoSustituir(opt('--sustituir'), toks.map((a) => a.split('=')), has('--dry'));
  }
  else if (has('--sesion-pretest')) modoSesionPretest();
  else if (has('--solo-tras')) modoSoloTras(); // v7.02g (punto 3)
  else if (has('--textos-reales')) modoTextosReales();
  else if (has('--reemitir')) modoReemitir((() => { const r = argv.slice(argv.indexOf('--reemitir') + 1); const k = r.findIndex((a) => a.startsWith('--')); return k < 0 ? r : r.slice(0, k); })(), has('--dry')); // las salidas, hasta la siguiente opción // v7.02h-A1
  else if (has('--registrar')) modoRegistrar(opt('--registrar'), has('--append'));
  else if (has('--pretest-arranque')) modoPretestArranque(opt('--pretest-arranque', null) && /^20\d\d-\d\d-\d\d$/.test(opt('--pretest-arranque')) ? opt('--pretest-arranque') : null);
  else if (has('--pretest')) modoPretest();
  else if (has('--sim100')) modoSim100(opt('--sim100'));
  else if (has('--inventario')) modoInventario();
  else if (has('--realinear')) modoRealinear();
  else if (has('--refrescar')) modoRefrescar();
  else if (has('--banco')) modoBanco(opt('--banco'));
  else if (has('--eval')) modoEval(opt('--eval'));
  else if (has('--semana')) modoSemana(opt('--semana'));
  else if (fechaArg) modoMinisim(fechaArg);
  else { console.log('uso: node gen_encaps_minisim.js <viernes YYYY-MM-DD> [--dry] | --banco <fecha> [--forzar] | --eval <fecha> | --semana <lunes> | --pretest-arranque [lunes] [--dry] | --realinear [--dry] | --refrescar [--dry] | --inventario | --pretest | --sim100 <2024-2A|2025-1A|2025-2> [fecha] | --textos-reales [--dry] | --registrar <export.json> [--append]'); process.exit(1); }
} catch (e) { console.error('✗', e.message); process.exit(1); }
