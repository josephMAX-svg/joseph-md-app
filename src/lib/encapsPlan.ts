// ENCAPS Plan diario — capa de datos nativa (Opción B del PROMPT_ULTRAMAESTRO_APP)
// Lee study_schedule / study_metrics / study_checks / study_sim_scores de Supabase
// (regla #11: la app SOLO lee/escribe Supabase, nunca Claude).
// Escalable: examen = 'ENCAPS' | 'MIR' | 'USMLE'. Hoy sólo ENCAPS (regla #7).
// v5.14 (19-sep-2026): D1 y total de días ya NO son fijos — se leen de study_metrics.extra (d1 · dias_ciclo) con fallback
// a las constantes de abajo, y el total crece solo con max(dia) de study_schedule (así la FASE INTENSIVA feb-mar 2027,
// modo='INTENSIVO', extiende el plan sin tocar código). Rama INTENSIVO en itemsForDay (extra.loop · sim · repaso ·
// drill_cifras) y simDays con los tipos pretest / sim100 / dress_rehearsal (nota /100, sim_n = dia).
// v5.14 (19-sep) · cableado en esta pasada: useEncapsPlan → regimenDe() (hoyDia/total vivos + `regimen` expuesto), rama INTENSIVO en
// itemsForDay (loop de 8 segmentos · senales · repaso_final · medio_dia · sims /100), simDays + simIntensivoDe()/encapsSim100Zone()
// y tipoRondaDe() para el CIERRE DE SESIÓN. ⚠ Horas del loop intensivo = extra.nota_horas (heredadas, A CONFIRMAR en febrero).
// v5.20 (6-oct): la INTENSIVA YA ESTÁ SEMBRADA (días 97-107 = mar 23-feb → mar 9-mar-2027, backup study_schedule_bk_intensivo_1006) →
// el total vivo pasa a max(dia) = 107; examen ENCAPS 2027-I FIJADO = mié 10-mar-2027 (study_metrics.extra.exam_date). Las franjas del
// Calendar de la intensiva (v5.20) son 05:00 Anki cifras · 07:15-12:15 loop · 17:15-18:45 anclaje + eval; extra.nota_horas sigue diciendo «heredadas».
// v6.00 (6-oct-2026, V6_ESPEC §C2-§C3/§F): MANTENIMIENTO = dia 1-60 (mié 7-oct → mié 30-dic-2026, sin cambio en Supabase) + INTENSIVA
// dia 61-110 (lun 4-ene → vie 12-mar-2027, núcleo + cola anclada; examen ENCAPS dom 14-mar PROVISIONAL en study_metrics.extra.exam_date)
// → regimenDe() da { d1:'2026-10-07', total: max(60, 110) = 110 } sin tocar código. Cambios: STUDY_SKIP_DATES.ENCAPS = SKIP_V6 (+ Jueves y
// Viernes Santo 2027: sin eso diaActual iría +2 tras Semana Santa en los escenarios ≥ 4-abr) · STUDY_TOTAL_DAYS = 60 (fallback) ·
// repasoIntensivoDe lee las claves de extra.repaso en su orden (D-1 / D-7 / D-21) · la fila ya no trae extra.dias_a_examen: itemsForDay
// lo calcula con diasAExamenDe(metrics, fecha) · CARRIL B 16:15 (extra.carril_b = fila MANTENIMIENTO 61-92 de v5.20 o reposición) como
// ENVOLTORIO de itemsForDay (claves D{dia}:b_*, TipoRonda 'carril_b') · extra.sim.hora (07:15 / 11:00) en simIntensivoDe.
// v6.01 (10-oct-2026, corrimiento RÍGIDO «todo empieza el lunes 12»; no se estudió mié 7, jue 8 ni vie 9-oct): D1 = LUN 12-OCT-2026 →
// MANTENIMIENTO = dia 1-57 (lun 12-oct → mié 30-dic; la F1 no se alarga) + INTENSIVA dia 58-107 con las MISMAS fechas (lun 4-ene → vie 12-mar),
// porque diaActual() numera hábiles desde el d1 → regimenDe() da { d1:'2026-10-12', total: max(57, 107) = 107 } (study_metrics.extra.d1 /
// dias_ciclo los escribe gen_encaps_intensivo_2027.js). Fallbacks: STUDY_D1 '2026-10-12' · STUDY_TOTAL_DAYS 57. El carril B conserva su
// etiqueta de origen (dia_mant 61-92 de v5.20). NUEVO: las 2 instancias banqueo1h que no cupieron en la F1 (fila mant. 59 II-8 · 60 II-3 de
// v6.00) van como extra.carril_b.pendiente_f1 en los primeros días de reposición (mié 17 / jue 18-feb): carrilBDe() las devuelve como un
// banqueo del carril B (reposicionF1 = true) → misma rama del 16:15, claves D{dia}:b_* y cierre «Carril B 16:15». Y el 11.º mini-sim de la
// F1 v6.00 (fila mant. 53, vie 18-dic, cola larga II-6 + II-10) NO se descarta (regla de Joseph): pendiente_f1 tipo 'mini_sim' en el lun
// 22-feb (dia 93) → carrilBDe() lo da como tipo 'mini_sim' y pseudoCarrilB/itemsMantenimiento lo pintan con la rama del mini-sim (25Q · 72 s/Q
// a las 16:15 + corrección; claves D93:b_msim / D93:b_msim_corr; nota /25 con sim_n = dia 93, como todo sim). Entra en simDays y miniSimSerie.
// Reposición genérica (desambiguada): «filas del carril B dia 58-89 (dia_mant 61-92) sin ✓ en D{dia}:b_*» (la regla viaja en extra.carril_b.regla).
// v6.02 (17-oct-2026, corrimiento RÍGIDO «todo corre a partir del 19»; no se estudió lun 12 → vie 16-oct): D1 = LUN 19-OCT-2026 → MANTENIMIENTO
// = dia 1-52 (lun 19-oct → mié 30-dic; 43 banqueo1h + 9 mini-sims, el del vie 18-dic = dia 45 = CHECKPOINT DEL AÑO) + INTENSIVA dia 53-102 (MISMAS
// fechas lun 4-ene → vie 12-mar) → regimenDe() da { d1:'2026-10-19', total: max(52, 102) = 102 }. Fallbacks: STUDY_D1 '2026-10-19' ·
// STUDY_TOTAL_DAYS 52. Sin cambio de lógica: la reposición del carril B lleva ahora 8 PENDIENTES F1 (3 de v6.01 + 5 de v6.02) en sus 8 primeros
// días lun-jue: mié 17-feb dia 85 II-8 · jue 18-feb dia 86 II-3 · lun 22-feb dia 88 MINI-SIM 25Q II-6 + II-10 (D88:b_msim / D88:b_msim_corr,
// sim_n 88) · mar 23-feb dia 89 III-8 · mié 24-feb dia 90 II-11 · jue 25-feb dia 91 IV-6 · lun 1-mar dia 93 V-7 · mar 2-mar dia 94 MINI-SIM 25Q
// I-10 + V-6 (D94:b_msim*, sim_n 94; fila 50 de la F1 v6.01, sin el rótulo de checkpoint). carrilBDe / pseudoCarrilB / itemsCarrilB / simDays /
// miniSimSerie ya eran genéricos (sirven para N pendientes de cualquier F1 de origen: el texto dice «fila mant. N de la F1 <origen>»). La reposición
// genérica pasa a «filas del carril B dia 53-84 (dia_mant 61-92) sin ✓» (CARRIL_B_REPOSICION_*). sim_n únicos: mini-sims F1 5…45 + 88 + 94;
// intensiva 57 (pre-test) · 62 … 97 (SIM 100Q) · 101 (dress).
// v6.03 (20-oct-2026, corrimiento RÍGIDO de Joseph «todo comienza mañana miércoles 21, corre dos días»; no se estudió lun 19 ni mar 20-oct):
// D1 = MIÉ 21-OCT-2026 → MANTENIMIENTO = dia 1-50 (mié 21-oct → mié 30-dic; 41 banqueo1h + 9 mini-sims en los MISMOS viernes vie 23-oct …
// vie 18-dic, el del vie 18-dic = dia 43 = CHECKPOINT DEL AÑO; pre-test de arranque mié 21 + jue 22-oct = D1 + D2; el vie 23-oct = D3 = primer
// mini-sim) + INTENSIVA dia 51-100 (MISMAS fechas lun 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene = dia 55) → regimenDe() da
// { d1:'2026-10-21', total: 100 }. Fallbacks: STUDY_D1 '2026-10-21' · STUDY_TOTAL_DAYS 50. Sin cambio de lógica: 10 PENDIENTES F1 en la
// reposición del carril B (los 8 de v6.01/v6.02 con sus mismas fechas, ahora dia 83, 84, 86 (mini-sim, sim_n 86), 87, 88, 89, 91, 92 (mini-sim,
// sim_n 92) + 2 de v6.03: mié 3-mar dia 93 I-3 brote_bloqueo #6 · jue 4-mar dia 94 V-2 residuos_bioseguridad #6). Reposición genérica
// «filas del carril B dia 51-82 (dia_mant 61-92) sin ✓». sim_n únicos: mini-sims F1 3…43 + 86 + 92; intensiva 55 (pre-test) · 60 … 95 (SIM
// 100Q) · 99 (dress). La capa v6.02d (fechaPlanDe) elige la fila cuando corrida_s1 trae alias o reparto (v6.06a → v6.06e).
// v6.05 (24-oct-2026, orden de Joseph «todo inicia el lunes 26»; la semana del 19 no se estudió — ni el D1 del mié 21 ni su alias del jue 22: la
// corrida por alias v6.04a queda sin efecto, corrida_s1 solo marca sin_sesion 19-25-oct): D1 = LUN 26-OCT-2026 → MANTENIMIENTO = dia 1-47 (lun
// 26-oct → mié 30-dic; 39 banqueo1h + 8 mini-sims vie 30-oct … vie 18-dic, el del vie 18-dic = dia 40 = CHECKPOINT DEL AÑO; pre-test de arranque
// lun 26 + mar 27-oct = D1 + D2; mié 28 / jue 29 = banco V-2 / III-5; vie 30-oct = D5 = primer mini-sim) + INTENSIVA dia 48-97 (MISMAS fechas lun
// 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene = dia 52) → regimenDe() da { d1:'2026-10-26', total: 97 }. Fallbacks: STUDY_D1 '2026-10-26' ·
// STUDY_TOTAL_DAYS 47. Sin cambio de lógica: 13 PENDIENTES F1 = TODOS los días de reposición lun-jue del carril B (los 10 de v6.01-v6.03 con sus
// mismas fechas, ahora dia 80, 81, 83 (mini-sim, sim_n 83), 84, 85, 86, 88, 89 (mini-sim, sim_n 89), 90, 91 + 3 de v6.05: lun 8-mar dia 93 II-4
// plan_multisectorial #3 · mar 9-mar dia 94 II-1 prenatal_emergencias #3 · mié 10-mar dia 95 MINI-SIM 25Q I-1 + II-2, el ex-CHECKPOINT de la F1
// v6.03 sin ese rótulo). Reposición genérica «filas del carril B dia 48-79 (dia_mant 61-92) sin ✓» (ya sin día propio: los 13 días los ocupan los
// pendientes). sim_n únicos: mini-sims F1 5…40 + 83 + 89 + 95; intensiva 52 (pre-test) · 57 … 92 (SIM 100Q) · 96 (dress).
// v6.06 (31-oct-2026, orden de Joseph «reestructura todo a partir del 2 de noviembre … corre nada más, corre con una semana»; la semana del
// lun 26 al vie 30-oct no se estudió): D1 = LUN 2-NOV-2026 → MANTENIMIENTO = dia 1-42 (lun 2-nov → mié 30-dic; 35 banqueo1h + 7 mini-sims vie
// 6-nov … vie 18-dic, el del vie 18-dic = dia 35 = CHECKPOINT DEL AÑO; pre-test de arranque lun 2 + mar 3-nov = D1 + D2; mié 4 / jue 5 = banco
// V-2 / III-5; vie 6-nov = D5 = primer mini-sim) + INTENSIVA dia 43-92 (MISMAS fechas lun 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene = dia
// 47) → regimenDe() da { d1:'2026-11-02', total: 92 }. Fallbacks: STUDY_D1 '2026-11-02' · STUDY_TOTAL_DAYS 42. Los 13 PENDIENTES F1 de v6.01-v6.05
// conservan sus fechas de reposición lun-jue del carril B (dia 75, 76, 78 mini-sim, 79, 80, 81, 83, 84 mini-sim, 85, 86, 88, 89, 90 mini-sim) y los
// 5 de v6.06 (que ya no caben: el carril B no tiene más días) van al NUEVO CARRIL SÁBADO 09:30-10:30 de la intensiva, embebidos en la fila del
// VIERNES host (extra.carril_sabado; el sábado no tiene dia propio y diaActual() da el sábado el dia del viernes): sáb 9-ene III-5 #3 (host D47) ·
// sáb 16-ene II-5 #3 (D52) · sáb 23-ene I-4 #3 (D57) · sáb 30-ene IV-1 #3 (D62) · sáb 6-feb MINI-SIM 25Q II-9 + II-7 (D67, sim_n 1067 para no chocar
// con el SIM 100Q del viernes). carrilSabadoDe / pseudoCarrilSabado / itemsCarrilSabado (claves D{dia}:s_*) lo pintan; miniSimDias y simDays
// incluyen el mini-sim del sábado. Reposición genérica «filas del carril B dia 43-74 (dia_mant 61-92) sin ✓». sim_n únicos: mini-sims F1 5…35 +
// 78 + 84 + 90 (carril B) + 1067 (sábado); intensiva 47 (pre-test) · 52 … 87 (SIM 100Q) · 91 (dress).
// v6.06 (fix, 31-oct-2026): las tareas del carril SÁBADO (D{dia}:s_*) entraban en el total del VIERNES host (el viernes nunca llegaba al 100 %).
// itemsDelTotal / esClaveSabado: el total del día (doneToday/totalToday) las excluye salvo que hoy (Lima) sea el sábado del carril, y van
// aparte con su contador (doneSab/totalSab; EncapsPlanView las pinta en su propio grupo). itemsForDay (la enumeración) no cambia.
// v6.07 (8-nov-2026, orden de Joseph «empezamos mañana 9; 2/3 del tiempo al ENCAPS»; la semana del lun 2-nov no se estudió y la corrida v6.06a-e
// queda sin efecto): D1 = LUN 9-NOV-2026 → MANTENIMIENTO = dia 1-37 (lun 9-nov → mié 30-dic; 31 banqueo1h + 6 mini-sims vie 13-nov … vie 18-dic,
// el del vie 18-dic = dia 30 = CHECKPOINT DEL AÑO; pre-test de arranque lun 9 + mar 10-nov = D1 + D2) + INTENSIVA dia 38-87 (MISMAS fechas lun
// 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene = dia 42) → regimenDe() da { d1:'2026-11-09', total: 87 }. Fallbacks: STUDY_D1 '2026-11-09' ·
// STUDY_TOTAL_DAYS 37. Contenido cerrado el vie 26-feb (núcleo de 28 slots + 7 SIM 100Q de viernes) y QUINCENA FINAL lun 1 → vie 5-mar: SIM 100Q
// 11:00 lun 1 · mié 3 · vie 5 (tipo sim100 + extra.quincena) y repaso mar 2 · jue 4 (tipo repaso_final, extra.cola 'quincena'); esos SIM conservan
// el 16:15 del carril B (pendientes F1 lun 1 V-7 · mié 3 I-3 y, NUEVO, el CARRIL VIERNES vie 5-mar V-2 #5 en extra.carril_b de esa fila: itemsCarrilB
// ya lo pinta en cualquier día, sin cambio de código). Pendientes F1 = 23: 13 lun-jue (mismas fechas) + 9 sábados (los 5 de v6.06 + sáb 13, 20 y
// 27-feb y el MINI-SIM III-1 + III-9 del sáb 6-mar, sim_n 1082) + 1 viernes. Reposición genérica «filas del carril B dia 38-69 (dia_mant 61-92)
// sin ✓». sim_n únicos: mini-sims F1 5…30 + 73 + 79 + 85 (carril B) + 1062 y 1082 (sábados); intensiva 42 (pre-test) · 47 … 82 (SIM 100Q) · 86 (dress).
// v6.08 (14-nov-2026, orden de Joseph «todo inicia el lunes 16; reestructura todo»; la semana del lun 9-nov no se estudió y las semanas corridas
// v6.07a-e quedan sin efecto): D1 = LUN 16-NOV-2026 → MANTENIMIENTO = dia 1-32 (lun 16-nov → mié 30-dic; 27 banqueo1h + 5 mini-sims vie 20-nov …
// vie 18-dic, el del vie 18-dic = dia 25 = CHECKPOINT DEL AÑO; pre-test de arranque lun 16 + mar 17-nov = D1 + D2) + INTENSIVA dia 33-82 (MISMAS
// fechas lun 4-ene → vie 12-mar; pre-test 2026-II vie 8-ene = dia 37; dress jue 11-mar = dia 81) → regimenDe() da { d1:'2026-11-16', total: 82 }.
// Fallbacks: STUDY_D1 '2026-11-16' · STUDY_TOTAL_DAYS 32. Pendientes F1 = 28: 13 lun-jue (mismas fechas) + re-flujo por fecha del desborde en 8
// sábados 14:00-15:00 (9-ene → 27-feb; el sáb 6-mar queda libre) y 7 viernes 16:15 = CARRIL VIERNES (vie 8, 15, 22, 29-ene, 5 y 12-feb tras el SIM /
// pre-test de las 07:15 y el vie 5-mar tras el SIM de las 11:00; extra.carril_b de esa fila: itemsCarrilB ya lo pinta en cualquier día, sin cambio
// de código). La fila del mar 5-ene (dia 34) es la MAÑANA 21/21 de F1 (hoja de reglas del trimestre + 60Q) en extra.loop, en lugar del calentamiento
// I-3 (la rama del loop la pinta como siempre; sin segmento 18:00). Reposición genérica «filas del carril B dia 33-64 (dia_mant 61-92) sin ✓».
// v6.09 (16-nov-2026, orden de Joseph «hoy no avancé, todo empieza mañana; el sábado 21 y el domingo 22 viajo»): D1 = MAR 17-NOV-2026 → MANTENIMIENTO =
// dia 1-32 (mar 17-nov → JUE 31-DIC, que deja de ser SKIP: SKIP_V6 ya no lo trae y diaActual lo cuenta; 27 banqueo1h + 5 mini-sims en los MISMOS viernes
// vie 20-nov … vie 18-dic, el del vie 18-dic = dia 24 = CHECKPOINT DEL AÑO; pre-test de arranque mar 17 + mié 18-nov = D1 + D2) + INTENSIVA dia 33-82
// SIN CAMBIO (filas idénticas a la v6.08) → regimenDe() da { d1:'2026-11-17', total: 82 }. Fallbacks: STUDY_D1 '2026-11-17' · STUDY_TOTAL_DAYS 32.
// v6.10 (17-nov-2026, orden de Joseph «todo inicia mañana, el 18 es el primer día; corre nomás un día»): D1 = MIÉ 18-NOV-2026 y la 16:15 recupera el mar 17
// el DOM 29-NOV a las 07:15 (_fechas_v6.json corrida_s1.extra › encaps) → MANTENIMIENTO dia 1-32: mié 18 = 1 · jue 19 = 2 · vie 20 = 3 (mini-sim #3) · lun 23
// = 4 … vie 27 = 8 (mini-sim #8) · DOM 29 = 9 (IV-1) · lun 30 = 10 y desde ahí IDÉNTICO a la v6.09 (jue 31-dic = 32; INTENSIVA 33-82 sin cambio).
// diaActual() SUMA esos días de fin de semana (extraEncapsEntre): dom 29 → 9 · lun 30 → 10 · lun 4-ene → 33. Fallbacks: STUDY_D1 '2026-11-18' · 32.
// v6.10c (17-nov-2026, decisión de Joseph de las 17:20: corrimiento LITERAL): el fin de semana que recupera pasa al SÁB 2-ENE 04:30-05:30 → lun 30 = 9 (IV-1)
// … vie 4-dic = 13 (mini-sim #13) · vie 11 = 18 · vie 18-dic = 23 (CHECKPOINT DEL AÑO) · jue 31-dic = 31 · SÁB 2-ENE = 32 (V-2) · lun 4-ene = 33 (intensiva igual).
// v7.00 (28-nov-2026, orden de Joseph «todo arranca el lun 30-nov», reorganización final): REBASE NATIVO, D1 = LUN 30-NOV-2026 (corrida_s1 vacía: sin
// alias ni fines de semana que recuperan → extraEncapsEntre = 0) → MANTENIMIENTO dia 1-23: lun 30-nov = 1 (pre-test 1/2) · mar 1-dic = 2 (pre-test 2/2) · vie 4 = 5
// (mini-sim) · vie 11 = 10 · vie 18-dic = 15 (CHECKPOINT DEL AÑO) · jue 31-dic = 23; INTENSIVA dia 24-73 (lun 4-ene → vie 12-mar, mismas fechas; pre-test 2026-II
// vie 8-ene = dia 28; dress jue 11-mar = dia 72). + el CARRIL DOMINGO (extra.carril_domingo de la fila del viernes host, claves o_*, sim_n 2000 + dia: los
// pendientes F1 de la v7.00 que no caben en el lun-jue, los sábados ni los viernes; 09:30-10:30, tras las clases en diferido del domingo). Fallbacks:
// STUDY_D1 '2026-11-30' · STUDY_TOTAL_DAYS 23. · v7.01 (5-dic-2026): STUDY_D1 '2026-12-07' · STUDY_TOTAL_DAYS 18 · intensiva dia 19-68.
// v6.02c (18-oct-2026, E4 · «qué · cuánto · cómo»): itemsMantenimiento lee la sesión de src/lib/encapsGuia.ts (GENERADO por
// DATA/_scripts/gen_encaps_guia.js) cuando la fila viva cuadra (mismo dia y código): los ítems enlazan los RUNNERS de BANCO_PROPIO publicados
// en la app (https://joseph-md-app.vercel.app/encaps/bp/…, sync_encaps_bp_web.js) en vez del banco genérico de QX (que queda de plan B), con las
// horas de la guía; el lun 19 / mar 20-oct el ítem m_banco es el PRE-TEST DE ARRANQUE parte 1/2 · 2/2 (20Q, modo examen 72 s/Q; sin secundario
// ni postest; registro por --registrar --append) y tipoRondaDe da 'pretest'. Claves D{dia}:m_* sin cambio.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from './supabase';
import { SKIP_V6, FECHAS_V6, fechaPlanDe, fechaRealDe, esSabadoHabil } from './fechasV6';
import { sueltosDe } from './bloquesSueltos'; // v7.09: un carril del sábado que ese día no va
import { ENCAPS_FICHAS_POR_TEMA, ENCAPS_VIDEO_DRIVE, ENCAPS_THEOMED_AREA, ENCAPS_THEOMED_VIDEOS, ENCAPS_COMPENDIO, ENCAPS_AREA_PREFIJO, ENCAPS_THEOMED_TEMA_SESION } from './encapsFuentes';
import { ENCAPS_VIDEOS_POR_TEMA } from './encapsVideosPorTema';
import { ENCAPS_THEOMED_RESUMENES, ENCAPS_BANCOS, ENCAPS_MAPAS_PDF, ENCAPS_POSTESTS, ENCAPS_BIBLIOTECA_QX, ENCAPS_MANUALES_THEOMED } from './encapsResumenes';
import { PRACTICA_DEEP_PRIME, PRACTICA_REPASO } from './encapsPracticaExtra';
import { ENCAPS_AREA_FORECAST, ENCAPS_CRITICAL_TOPICS, ENCAPS_REBOTE_TOPICS, ENCAPS_CIEGO_META_PCT, ENCAPS_CIEGO_CRUCERO_PCT } from './encapsRentabilidad';
import { loadCierres, onCierresChange, cierreARow, fallosDeErrores, sumTipo, type CierreSesion, type TipoRonda } from './encapsProgressSync';
import { franjaCorrSimDe, franjaCierreSemanalDe, ultimoHabilDeSemana } from './encapsFranjasF2'; // v6.07 (fix rev. e5fd4bd): hora y duración de la corrección de los simulacros y del cierre semanal de F2 (= Home = Horario)
import { sesionEncapsDe, sesionEncapsCuadra, sesionEncapsSabadoDe, guiaEncapsDe, estadoRunnerEncaps, evalBloqueadaEncaps, type EncapsSesionGuia, type EncapsRunnerRef } from './encapsGuia'; // v6.02c (18-oct): runners BANCO_PROPIO + pre-test de arranque · v6.09b: + minutos del pre-test desde su guía
import { ENCAPS_COBERTURA } from './encapsCobertura'; // v6.10i: etiqueta ENTERA del subtema que el SQL de la intensiva trae cortada (subtemaCompleto)
import { subtemaCiego } from './encapsCiego'; // v6.10p (auditoría c18 · vetadas-cortes #11): rótulo del sub-eje SIN las cifras que pregunta el pre-test / banco CIEGO
export { subtemaCiego };

// ── D1 por examen (para calcular el día actual) ──
// v5.14 (19-sep): SOLO FALLBACK. El valor vivo es study_metrics.extra.d1 (lo escribe gen_encaps_mantenimiento_2027.js en cada
// corrimiento); la app lo lee en useEncapsPlan → regimenDe(). Si Supabase no responde, se usa esta constante.
export const STUDY_D1: Record<string, string> = {
  ENCAPS: '2026-12-21',   // v7.03 (19-dic): D1 = lun 21-dic (primera pasada 21-dic → 15-ene) · v7.01 (5-dic): D1 = lun 7-dic (rebase nativo «todo empieza desde cero el lunes 7»; MANTENIMIENTO dia 1-18 = lun 7 → jue 31-dic, con el carril SÁBADO de F1 en las filas del vie 11, vie 18, jue 24 y jue 31; INTENSIVA dia 19-68, mismas fechas) · v7.00 (28-nov): D1 = lun 30-nov (rebase nativo «todo arranca el lun 30-nov»; MANTENIMIENTO dia 1-23 = lun 30-nov → jue 31-dic; INTENSIVA dia 24-73, mismas fechas) · v6.10c (17-nov): D1 = mié 18-nov (el mar 17 tampoco se estudió; la 16:15 corre una ranura y su dia 32 va el sáb 2-ene 04:30; desde el dia 33, lun 4-ene, todo · v6.10: dom 29-nov 07:15 = dia 9, sin efecto igual) · v6.09 (16-nov): D1 = mar 17-nov (el lun 16 no se estudió; el jue 31-dic deja de ser SKIP y recupera el día) · MANTENIMIENTO 1-32 → jue 31-dic + INTENSIVA 33-82 sin cambio · v6.08 (14-nov): D1 = lun 16-nov (la semana del lun 9-nov no se estudió; semanas corridas v6.07a-e sin efecto) · MANTENIMIENTO 1-32 → mié 30-dic + INTENSIVA 33-82 (mismas fechas lun 4-ene → vie 12-mar) · v6.07 (8-nov): D1 = lun 9-nov (la semana del lun 2-nov no se estudió; corrida v6.06a-e sin efecto) · MANTENIMIENTO 1-37 → mié 30-dic + INTENSIVA 38-87 (mismas fechas lun 4-ene → vie 12-mar; contenido cerrado vie 26-feb + quincena final de SIM 100Q) + carril SÁBADO 09:30 (9) + carril VIERNES 16:15 (vie 5-mar) · (histórico) v6.06 (31-oct): D1 = lun 2-nov (corrimiento rígido; la semana del lun 26 al vie 30-oct no se estudió) · MANTENIMIENTO 1-42 → mié 30-dic + INTENSIVA 43-92 (mismas fechas lun 4-ene → vie 12-mar) + carril SÁBADO 09:30 (5 pendientes F1, 9-ene → 6-feb) · (histórico) v6.05 (24-oct): D1 = lun 26-oct (corrimiento rígido; la semana del 19 —mié 21, jue 22 y vie 23-oct— no se estudió; la corrida por alias v6.04a queda sin efecto) · MANTENIMIENTO 1-47 → mié 30-dic + INTENSIVA 48-97 (mismas fechas lun 4-ene → vie 12-mar) · (histórico) v6.03 (20-oct): D1 = mié 21-oct (corrimiento rígido; lun 19 y mar 20-oct no estudiados; la capa de alias v6.02d queda inerte) · MANTENIMIENTO 1-50 → mié 30-dic + INTENSIVA 51-100 (mismas fechas lun 4-ene → vie 12-mar) · (histórico) v6.02 (17-oct): D1 = lun 19-oct (corrimiento rígido; lun 12 → vie 16-oct no estudiados) · MANTENIMIENTO 1-52 → mié 30-dic + INTENSIVA 53-102 (mismas fechas lun 4-ene → vie 12-mar) · (histórico) v6.01 (10-oct): D1 = lun 12-oct (corrimiento rígido; mié 7, jue 8 y vie 9-oct no estudiados) · MANTENIMIENTO 1-57 → mié 30-dic + INTENSIVA 58-107 (mismas fechas lun 4-ene → vie 12-mar) · (histórico) v6.00 (6-oct): D1 sin cambio (mié 7-oct); MANTENIMIENTO 1-60 → mié 30-dic + INTENSIVA 61-110 lun 4-ene → vie 12-mar · examen dom 14-mar-2027 PROVISIONAL · (histórico) v6.18 MANTENIMIENTO 2027-I (D1=mié 7-oct; 31-ago→6-oct no estudiados; examen ENCAPS mié 10-mar-2027, intensiva mar 23-feb → mar 9-mar): examen 2026-II rendido el 9-ago (Joseph NO lo dio; análisis real en DATA/ENCAPS/ANALISIS_EXAMEN_2026-2_REAL.md). Meta: examen ENCAPS 2027-I = MIÉ 10-MAR-2027 (FIJADO por Joseph el 6-oct; antes «fines de marzo»). 1h/día (16:15-17:15 L-V): banqueo puro guiado por el PRONÓSTICO v3 (II 30 · I 27 · V 21 · III 13 · IV 9 · 8 críticos: I-3 V-2 II-3 III-5 I-4 II-5 II-4 IV-1/2). Feb-mar 2027: vuelve a bloque principal (fase intensiva mar 23-feb → mar 9-mar, días 97-107, YA sembrada el 6-oct; se regenera con --pretest tras el pre-test del vie 26-feb). Ciclo sembrado por gen_encaps_mantenimiento_2027.js (05-sep: sub-ejes por instancia + cola larga como secundario + receta del mini-sim en extra) · backup study_schedule_bk_1006 (v5.20 · régimen v6.18; v5.19: bk_1005 · v6.17 · v5.18: bk_1003 · v6.16 · v5.17: bk_0930 · v6.15).
  // MIR / USMLE se agregan cuando se construyan sus cronogramas.
};
// Fechas SIN actividad (bloqueadas por Joseph) — no cuentan como día de plan.
export const STUDY_SKIP_DATES: Record<string, string[]> = {
  // v6.00: = SKIP_V6 de fechasV6 (_fechas_v6.json): 25-dic, 31-dic, 1-ene + Jueves/Viernes Santo 2027-03-25/26 (v5.20: solo los tres primeros).
  // v6.09: el 31-dic-2026 ya NO es SKIP (día de plan que recupera el lun 16-nov: dia 32 del mantenimiento).
  // Los fines de semana se saltan por STUDY_SKIP_WEEKENDS.
  ENCAPS: [...SKIP_V6].sort(),
};
// v6 (27-ago): SÁBADOS Y DOMINGOS LIBRES en el régimen de mantenimiento — no cuentan como día de plan.
export const STUDY_SKIP_WEEKENDS: Record<string, boolean> = { ENCAPS: true };
// v5.14 (19-sep): SOLO FALLBACK (antes fijo: 102 → 95 → 94 → 92). El valor vivo es study_metrics.extra.dias_ciclo (92 = mié 7-oct-2026
// → mar 16-feb-2027 en v5.20; v5.19: mar 6-oct → lun 15-feb · v5.18: lun 5-oct → vie 12-feb · v5.17: jue 1-oct → mié 10-feb; desde v5.15 el corrimiento es RÍGIDO: el fin del ciclo SÍ se mueve y se amplía por detrás para no perder sesiones) y
// crece solo con max(dia) de study_schedule cuando se siembre la FASE INTENSIVA (modo='INTENSIVO' · gen_encaps_intensivo_2027.js; v5.20: ya sembrada → max(dia) = 107).
export const STUDY_TOTAL_DAYS: Record<string, number> = { ENCAPS: 18 }; // v7.01: 18 = D1-D18 (lun 7 → jue 31-dic; con la intensiva sembrada el total vivo es max(dia) = 68) · v7.00: 23 = D1-D23 (lun 30-nov → jue 31-dic; con la intensiva sembrada el total vivo es max(dia) = 73) · v6.09: 32 = D1-D32 (mar 17-nov → jue 31-dic) · v6.08: 32 = D1-D32 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 82) · v6.07: 37 = D1-D37 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 87) · v6.06: 42 = D1-D42 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 92) · v6.05: 47 = D1-D47 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 97) · v6.03: 50 = D1-D50 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 100) · v6.02: 52 = D1-D52 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 102) · v6.01: 57 = D1-D57 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 107) · v6.00: 60 = D1-D60 del mantenimiento F1 (fallback; con la intensiva sembrada el total vivo es max(dia) = 110 en el escenario 14-mar) · v5.20: siguen 92 de mantenimiento (el fin se alargó al mar 16-feb para NO perder sesiones; con la intensiva sembrada el total vivo es 107) · v5.19: lun 15-feb · v5.18: vie 12-feb · v5.17: mié 10-feb · v5.16: vie 5-feb)
// Régimen vigente resuelto en runtime: study_metrics.extra.d1 / dias_ciclo → fila dia=1 de study_schedule → constantes.
export interface StudyRegimen { d1: string; total: number; origenD1: 'study_metrics' | 'study_schedule' | 'fallback'; origenTotal: 'study_metrics' | 'study_schedule' | 'fallback' }
const ISO_RE = /^20\d\d-\d\d-\d\d$/;
export function regimenDe(examen: string, metrics: StudyMetrics | null | undefined, days: StudyScheduleDay[] = []): StudyRegimen {
  const ex = (metrics?.extra || {}) as Record<string, unknown>;
  const d1Metrics = typeof ex.d1 === 'string' && ISO_RE.test(ex.d1) ? ex.d1 : null;
  const filaD1 = days.find(d => d.dia === 1)?.fecha;
  const d1Sched = typeof filaD1 === 'string' && ISO_RE.test(filaD1.slice(0, 10)) ? filaD1.slice(0, 10) : null;
  const d1 = d1Metrics || d1Sched || STUDY_D1[examen] || '';
  const totalMetrics = Number(ex.dias_ciclo);
  const base = Number.isFinite(totalMetrics) && totalMetrics > 0 ? Math.round(totalMetrics) : (STUDY_TOTAL_DAYS[examen] ?? 71);
  const maxDia = days.reduce((m, d) => Math.max(m, Number(d.dia) || 0), 0);
  const total = Math.max(base, maxDia);
  return {
    d1, total,
    origenD1: d1Metrics ? 'study_metrics' : d1Sched ? 'study_schedule' : 'fallback',
    origenTotal: maxDia > base ? 'study_schedule' : (Number.isFinite(totalMetrics) && totalMetrics > 0 ? 'study_metrics' : 'fallback'),
  };
}

// ── Tipos (espejo de las columnas study_*) ──
export interface StudyVideo {
  titulo: string; bloque?: string; release?: string;
  dur?: number; duracion_min?: number;          // data.js usa duracion_min
  prio?: string; code?: string; slides?: string | null; url?: string | null;
  unlock?: string | null; estado?: string;       // pendiente | en_progreso | bloqueado | visto
  available?: boolean;                            // release <= fecha
}
export interface StudyTheomed { subtema?: string; n_files?: number; url?: string; tipo?: string; [k: string]: unknown }
export interface StudyMaterial { label?: string; url?: string; [k: string]: unknown }
export interface StudySim {
  clave?: string; label?: string; fecha?: string; simulacro_n?: number; duracion?: string;
  theomed_bank?: { cmid?: string; label?: string; url?: string };
}
export interface StudyScheduleDay {
  examen: string; dia: number; fecha: string; weekday?: string; tipo?: string;
  codigo?: string; subtema?: string; prioridad?: string; modo?: string; nts?: string | null;
  videos: StudyVideo[]; theomed: StudyTheomed[]; material_comp: StudyMaterial[];
  simulacro?: StudySim | null; pulso?: string | null; video_min?: number; n_videos?: number;
  temas_secundarios?: { codigo: string; subtema: string; prioridad: string }[];
  primer_finde_estudio?: boolean;
  sim_cap?: number; sim_libre?: boolean;
  simulacros?: { n: number; actividad?: string; banco?: string }[];
  extra?: Record<string, unknown>;
}
export interface StudyMetrics {
  examen: string; fecha?: string; qx_pct?: number | null; ritmo_min_dia?: number | null;
  accionable_videos?: number | null; cobertura_pct?: number | null; dias_a_examen?: number | null;
  pendiente_h?: number | null; total_h?: number | null; prom_sim?: number | null;
  extra?: Record<string, unknown>;
}
export interface StudySimScore { examen: string; sim_n: number; nota?: number | null; fecha?: string }
// study_progress (cierre de sesión): porcentaje = % CIEGO REAL (correctas seguras / total), especialidad = código del tema.
export interface StudyProgressRow {
  fecha?: string | null; especialidad: string; examen?: string | null; porcentaje?: number | null; fuente?: string | null;
  preguntas_resueltas?: number | null; errores_por_tipo?: Record<string, unknown> | null; tiempo_promedio_pregunta?: string | null;
}

// ── MANTENIMIENTO 2027-I: sub-eje del día, secundario de cola larga y receta del mini-sim (leídos de study_schedule.extra) ──
export interface SubEjeHoy { key: string; label: string; n: number; total: number; instancia: number; de: number }
export function subEjeDe(day: StudyScheduleDay | null | undefined): SubEjeHoy | null {
  const ex = (day?.extra || {}) as Record<string, unknown>;
  if (!ex.sub_eje) return null;
  return {
    key: String(ex.sub_eje), label: String(ex.sub_eje_label || ''),
    n: Number(ex.sub_eje_n || 0), total: Number(ex.sub_ejes_total || 0),
    instancia: Number(ex.instancia || 0), de: Number(ex.de || 0),
  };
}
export interface MiniSimReceta {
  receta: Record<string, number>; vinetaPct: number; criticosMin: number; fallosPreviosMin: number;
  colaLarga: string[]; colaLargaQ: string; segPorQ: number; umbral: number; alerta: number; simN: number;
}
export function miniSimRecetaDe(day: StudyScheduleDay | null | undefined): MiniSimReceta | null {
  if (!day || day.tipo !== 'mini_sim') return null;
  const ex = (day.extra || {}) as Record<string, unknown>;
  const rec = (ex.receta && typeof ex.receta === 'object') ? ex.receta as Record<string, number> : { II: 8, I: 7, V: 5, III: 3, IV: 2 };
  const cl = Array.isArray(ex.cola_larga) ? (ex.cola_larga as string[]) : (day.temas_secundarios || []).map(s => s.codigo);
  return {
    receta: rec, vinetaPct: Number(ex.vineta_pct ?? 50), criticosMin: Number(ex.criticos_min ?? 10), fallosPreviosMin: Number(ex.fallos_previos_min ?? 5),
    colaLarga: cl, colaLargaQ: String(ex.cola_larga_q ?? '5-6'), segPorQ: Number(ex.seg_por_q ?? 72),
    umbral: Number(ex.umbral_25 ?? 18), alerta: Number(ex.alerta_25 ?? 15), simN: Number(ex.sim_n ?? day.dia),
  };
}
export function miniSimRecetaTexto(r: MiniSimReceta): string {
  const areas = ['II', 'I', 'V', 'III', 'IV'].filter(a => r.receta[a] != null).map(a => `${a} ${r.receta[a]}`).join(' · ');
  return `${areas} · ${r.vinetaPct}% viñeta · ≥${r.criticosMin}Q críticos · ≥${r.fallosPreviosMin}Q fallos previos · cola larga ${r.colaLarga.join(' + ')} (${r.colaLargaQ}Q) · ${r.segPorQ}s/Q · umbral ${r.umbral}/25 · alerta <${r.alerta}/25 ×2`;
}
// Serie de mini-sims (viernes) con su nota /25 si existe en study_sim_scores (sim_n = dia).
// v6.01: + los mini-sims F1 REPUESTOS en el carril B de la intensiva (pseudo-fila de pendiente_f1 tipo 'mini_sim'; reposicion = true).
export interface MiniSimPunto { dia: number; fecha: string; simN: number; nota: number | null; semana: number; reposicion?: boolean }
/**
 * v6.10i (auditoría del volcado c12, hallazgo 1): ORDEN del mini-sim de F1 (filas MANTENIMIENTO tipo mini_sim por dia: el 1.º = lun 23-nov real · el 5.º = el
 * CHECKPOINT) → «MINI-SIM 1/5», como el título de su guía (gen_encaps_guia.js). sim_n (= dia) sigue siendo la clave de study_sim_scores. null si no es de F1.
 */
export function miniSimOrdenF1(days: StudyScheduleDay[], day: StudyScheduleDay | null | undefined): { n: number; de: number } | null {
  if (!day || day.tipo !== 'mini_sim' || day.modo !== 'MANTENIMIENTO') return null;
  const f1 = days.filter(d => d.tipo === 'mini_sim' && d.modo === 'MANTENIMIENTO').map(d => d.dia).sort((a, b) => a - b);
  const i = f1.indexOf(day.dia);
  return i < 0 ? null : { n: i + 1, de: f1.length };
}
export function miniSimDias(days: StudyScheduleDay[]): StudyScheduleDay[] {
  return days.flatMap(d => {
    if (d.tipo === 'mini_sim') return [d];
    const ps = carrilBDe(d)?.tipo === 'mini_sim' ? pseudoCarrilB(d) : null;
    const pSab = carrilSabadoDe(d)?.cb.tipo === 'mini_sim' ? pseudoCarrilSabado(d) : null; // v6.06: mini-sim F1 del carril SÁBADO (sim_n 1000 + dia)
    const pDom = carrilDomingoDe(d)?.cb.tipo === 'mini_sim' ? pseudoCarrilDomingo(d) : null; // v7.00: + el del carril DOMINGO (sim_n 2000 + dia)
    return [...(ps ? [ps] : []), ...(pSab ? [pSab] : []), ...(pDom ? [pDom] : [])];
  });
}
export function miniSimSerie(days: StudyScheduleDay[], simScores: Record<number, StudySimScore>): MiniSimPunto[] {
  return miniSimDias(days).map((d, i) => {
    const simN = miniSimRecetaDe(d)?.simN ?? d.dia;
    const nota = simScores[simN]?.nota;
    return { dia: d.dia, fecha: d.fecha, simN, nota: nota == null ? null : Number(nota), semana: i + 1, ...(esMiniSimRepuesto(d) ? { reposicion: true } : {}) };
  });
}
// ── FASE INTENSIVA 2027-I (modo='INTENSIVO'; v6.02: dia 53-102 · v6.01: dia 58-107 · v6.00: dia 61-110 = lun 4-ene → vie 12-mar-2027 sin huecos, núcleo + cola anclada al examen dom 14-mar
// PROVISIONAL; módulos de extensión si la convocatoria lo retrasa · histórico: dia 97+ en v5.20 —días 93-96 = mié 17 → lun 22-feb, cierre + examen Step 1, sin fila— · sembrada por gen_encaps_intensivo_2027.js; v5.14 19-sep) ──
// Tipos de día que emite el generador: senales · loop (lun-jue, extra.loop = 7 segmentos v6; 8 hasta v5.20) · pretest · sim100 · dress_rehearsal ·
// repaso_final · medio_dia. Los 3 tipos de simulacro son días-sim con escala /100 y sim_n = dia (study_sim_scores), igual que el mini_sim /25.
export const ENCAPS_INTENSIVO_SIM_TIPOS = ['pretest', 'sim100', 'dress_rehearsal'] as const;
export type IntensivoSimTipo = typeof ENCAPS_INTENSIVO_SIM_TIPOS[number];
// FASE_INTENSIVA_2027-I.md §4: umbral del runner 85 % · alerta <70 % (el pre-test 2026-II usa umbral ≥70 en su fila: extra.sim.umbral manda).
export const ENCAPS_SIM100_META = { n: 100, segPorQ: 72, umbral: ENCAPS_CIEGO_META_PCT, alerta: 70 } as const;
export function esSimIntensivo(day: StudyScheduleDay | null | undefined): boolean {
  return !!day && day.modo === 'INTENSIVO' && (ENCAPS_INTENSIVO_SIM_TIPOS as readonly string[]).includes(String(day.tipo));
}
export interface SimIntensivo {
  tipo: IntensivoSimTipo; simN: number; n: number; segPorQ: number; label: string; fuente: string; clave: string;
  url?: string; doc?: string; registro?: string; correccion?: string; umbral: number; alerta: number;
  hora: string;   // v6.00: extra.sim.hora — '07:15' (07:15-09:15) salvo SIM #7, #8 y el dress rehearsal = '11:00' (hora del 2026-I)
}
export function simIntensivoDe(day: StudyScheduleDay | null | undefined): SimIntensivo | null {
  if (!day || !esSimIntensivo(day)) return null;
  const ex = (day.extra || {}) as Record<string, unknown>;
  const s = (ex.sim && typeof ex.sim === 'object' ? ex.sim : {}) as Record<string, unknown>;
  const tipo = day.tipo as IntensivoSimTipo;
  const labelDef = tipo === 'pretest' ? 'PRE-TEST 2026-II · 100Q' : tipo === 'dress_rehearsal' ? 'DRESS REHEARSAL · 100Q' : 'SIMULACRO 100Q';
  const str = (k: string) => (typeof s[k] === 'string' ? (s[k] as string) : undefined);
  return {
    tipo, simN: Number(s.sim_n ?? day.dia), n: Number(s.n ?? ENCAPS_SIM100_META.n), segPorQ: Number(s.seg_por_q ?? ENCAPS_SIM100_META.segPorQ),
    label: str('label') || day.subtema || labelDef, fuente: str('fuente') || '', clave: str('clave') || (tipo === 'pretest' ? 'oficial' : ''),
    url: str('url'), doc: str('doc'), registro: str('registro'), correccion: str('correccion'),
    umbral: Number(s.umbral ?? (tipo === 'pretest' ? 70 : ENCAPS_SIM100_META.umbral)), alerta: Number(s.alerta ?? ENCAPS_SIM100_META.alerta),
    hora: /^\d{1,2}:\d{2}$/.test(String(s.hora ?? '')) ? String(s.hora) : (tipo === 'dress_rehearsal' ? '11:00' : '07:15'),
  };
}
// nota /100 → zona: verde ≥85 (umbral del runner) · ámbar 70-84 · rojo <70 (alerta). `umbral` opcional por fila (pre-test = 70).
export function encapsSim100Zone(nota: number | null | undefined, umbral: number = ENCAPS_SIM100_META.umbral, alerta: number = ENCAPS_SIM100_META.alerta): 'go' | 'warn' | 'nogo' | 'none' {
  if (nota == null) return 'none';
  if (nota >= umbral) return 'go';
  if (nota >= alerta) return 'warn';
  return 'nogo';
}
export interface LoopSegmento { h: string; seg: string; min: number }
export function loopDe(day: StudyScheduleDay | null | undefined): LoopSegmento[] {
  const ex = (day?.extra || {}) as Record<string, unknown>;
  if (!Array.isArray(ex.loop)) return [];
  return (ex.loop as unknown[]).filter(x => x && typeof x === 'object').map(x => {
    const o = x as Record<string, unknown>;
    return { h: String(o.h || ''), seg: String(o.seg || ''), min: Number(o.min || 0) };
  });
}
// Repaso multi-temporal de la fila (extra.repaso = { 'D-1': código, 'D-7': código, 'D-21': código } en v6.00; v5.x: D-1/D-3/D-7) → lista
// corta. v6.00: lee TODAS las claves en el orden en que vienen (antes filtraba ['D-1','D-3','D-7'] y con D-21 lo perdía; jsonb las devuelve
// por longitud y orden → D-1, D-7, D-21).
export function repasoIntensivoDe(day: StudyScheduleDay | null | undefined): { key: string; codigo: string }[] {
  const ex = (day?.extra || {}) as Record<string, unknown>;
  const r = (ex.repaso && typeof ex.repaso === 'object' ? ex.repaso : {}) as Record<string, unknown>;
  return Object.keys(r).filter(k => typeof r[k] === 'string' && r[k]).map(k => ({ key: k, codigo: String(r[k]) }));
}
// ── v6.00 · CARRIL B 16:15 de la intensiva (V6_ESPEC §C2): la fila MANTENIMIENTO 61-92 de v5.20 vive EMBEBIDA en la fila INTENSIVO de su
// misma fecha (PK (examen, dia)): extra.carril_b = { origen, dia_mant, fecha, tipo:'banqueo1h', codigo, subtema, prioridad, nts,
// temas_secundarios, extra } · lun-jue del mié 17-feb al D-3 de la cola: extra.carril_b = { tipo:'reposicion', regla } · viernes:
// extra.minisim_absorbido = { dia_mant, subtema, extra } (receta del mini-sim que absorbe el SIM 100Q; solo nota).
// v6.01: reposición con extra.carril_b.pendiente_f1 (fila banqueo1h de la F1 v6.00 que no cupo tras el corrimiento) → se devuelve como un
// banqueo del carril B (tipo 'banqueo1h', reposicionF1 = true, raw = la fila pendiente) para reutilizar la misma rama del 16:15.
// v6.01: pendiente_f1 tipo 'mini_sim' (el 11.º mini-sim de la F1 v6.00; receta íntegra en pendiente_f1.extra) → tipo 'mini_sim'
// (reposicionF1 = true, colaLarga) → pseudoCarrilB da una pseudo-fila mini_sim y itemsMantenimiento la pinta con la rama del mini-sim.
export interface CarrilB {
  tipo: 'banqueo1h' | 'reposicion' | 'mini_sim'; diaMant: number | null; codigo: string | null; subtema: string; prioridad: string;
  subEje: string | null; subEjeLabel: string | null; regla: string | null; raw: Record<string, unknown>;
  reposicionF1: boolean; origen: string | null; // v6.01
  colaLarga: string[]; fechaOriginal: string | null; // v6.01: mini-sim F1 repuesto (cola larga de su receta; fecha de la F1 de origen)
}
export function carrilBDe(day: StudyScheduleDay | null | undefined): CarrilB | null {
  if (!day || day.modo !== 'INTENSIVO') return null;
  const cb = (day.extra as Record<string, unknown> | undefined)?.carril_b;
  if (!cb || typeof cb !== 'object') return null;
  const o = cb as Record<string, unknown>;
  const pf1 = o.tipo === 'reposicion' && o.pendiente_f1 && typeof o.pendiente_f1 === 'object' ? o.pendiente_f1 as Record<string, unknown> : null;
  const fechaOriginal = pf1 && typeof pf1.fecha_original === 'string' ? pf1.fecha_original : null;
  if (pf1 && pf1.tipo === 'mini_sim') {
    const exP = (pf1.extra && typeof pf1.extra === 'object' ? pf1.extra : {}) as Record<string, unknown>;
    const cl = Array.isArray(exP.cola_larga) ? (exP.cola_larga as unknown[]).map(String) : [];
    return {
      tipo: 'mini_sim', reposicionF1: true, origen: typeof pf1.origen === 'string' ? pf1.origen : null,
      diaMant: pf1.dia_mant == null ? null : Number(pf1.dia_mant), codigo: null,
      subtema: String(pf1.subtema || `Mini-simulacro 25Q mixto (vector v3) · cola larga: ${cl.join(' + ')}`), prioridad: String(pf1.prioridad || 'CRITICA'),
      subEje: null, subEjeLabel: null, regla: typeof o.regla === 'string' ? o.regla : null, raw: pf1, colaLarga: cl, fechaOriginal,
    };
  }
  if (pf1 && typeof pf1.codigo === 'string' && pf1.codigo) {
    const exP = (pf1.extra && typeof pf1.extra === 'object' ? pf1.extra : {}) as Record<string, unknown>;
    return {
      tipo: 'banqueo1h', reposicionF1: true, origen: typeof pf1.origen === 'string' ? pf1.origen : null,
      diaMant: pf1.dia_mant == null ? null : Number(pf1.dia_mant), codigo: pf1.codigo, subtema: String(pf1.subtema || ''),
      prioridad: String(pf1.prioridad || 'MEDIA'), subEje: typeof exP.sub_eje === 'string' ? exP.sub_eje : null,
      subEjeLabel: typeof exP.sub_eje_label === 'string' ? exP.sub_eje_label : null, regla: typeof o.regla === 'string' ? o.regla : null, raw: pf1,
      colaLarga: [], fechaOriginal,
    };
  }
  const tipo = o.tipo === 'reposicion' ? 'reposicion' : o.tipo === 'banqueo1h' ? 'banqueo1h' : null;
  if (!tipo) return null;
  const ex = (o.extra && typeof o.extra === 'object' ? o.extra : {}) as Record<string, unknown>;
  return {
    tipo, diaMant: o.dia_mant == null ? null : Number(o.dia_mant), codigo: typeof o.codigo === 'string' ? o.codigo : null,
    subtema: String(o.subtema || (tipo === 'reposicion' ? CARRIL_B_REPOSICION_LABEL : '')),
    prioridad: String(o.prioridad || 'MEDIA'), subEje: typeof ex.sub_eje === 'string' ? ex.sub_eje : null,
    subEjeLabel: typeof ex.sub_eje_label === 'string' ? ex.sub_eje_label : null, regla: typeof o.regla === 'string' ? o.regla : null, raw: o,
    reposicionF1: false, origen: typeof o.origen === 'string' ? o.origen : null, colaLarga: [], fechaOriginal: null,
  };
}
// v6.01: textos de la reposición GENÉRICA del carril B, sin la ambigüedad «61-92» tras la renumeración (dia de la intensiva 58-89 = dia_mant
// 61-92 de v5.20). La regla exacta viaja en extra.carril_b.regla (gen_encaps_intensivo_2027.js la deriva de las filas carril_b.tipo 'banqueo1h').
// v6.02: dia de la intensiva 53-84 = dia_mant 61-92 (desfase 8 = Σ hábiles perdidos en v6.01 + v6.02). Solo es el texto de respaldo: la app pinta
// cb.regla (la de la fila) cuando existe.
export const CARRIL_B_REPOSICION_LABEL = 'reposición: filas del carril B dia 33-64 (dia_mant 61-92) sin ✓ → lista de vigilancia'; // v6.08: dia 33-64 (v6.07: 38-69 · v6.06: 43-74 · v6.05: 48-79 · v6.03: 51-82 · v6.02: 53-84 · v6.01: 58-89)
export const CARRIL_B_REPOSICION_REGLA = '1) filas del carril B dia 33-64 (dia_mant 61-92, extra.carril_b.tipo \'banqueo1h\') sin ✓ en D{dia}:b_*, en orden; 2) si no hay: lista de vigilancia = temas calientes del día';
// Pseudo-fila MANTENIMIENTO del carril B ({ ...extra.carril_b, dia: day.dia, modo:'MANTENIMIENTO' }) para reutilizar la rama del 16:15.
// v6.01: también para el mini-sim F1 repuesto (tipo 'mini_sim'): extra = su receta íntegra con sim_n = day.dia (la nota /25 se guarda en
// study_sim_scores con sim_n = dia del plan, como todo sim y como el cierre de sesión; el sim_n de origen queda en extra.sim_n_origen)
// y extra.reposicion_f1 = { origen, corrimiento, dia_mant, fecha_original } (solo en la pseudo-fila; el dato de Supabase no cambia).
export function pseudoCarrilB(day: StudyScheduleDay | null | undefined): StudyScheduleDay | null {
  const cb = carrilBDe(day);
  if (!day || !cb || (cb.tipo !== 'banqueo1h' && cb.tipo !== 'mini_sim')) return null;
  const exRaw = (cb.raw.extra && typeof cb.raw.extra === 'object' ? cb.raw.extra : {}) as Record<string, unknown>;
  const extra = cb.tipo === 'mini_sim'
    ? { ...exRaw, sim_n: day.dia, sim_n_origen: exRaw.sim_n ?? null, reposicion_f1: { origen: cb.origen, corrimiento: cb.raw.corrimiento ?? null, dia_mant: cb.diaMant, fecha_original: cb.fechaOriginal } }
    : exRaw;
  return {
    ...(cb.raw as Partial<StudyScheduleDay>), examen: day.examen, dia: day.dia, fecha: day.fecha, weekday: day.weekday, tipo: cb.tipo, modo: 'MANTENIMIENTO',
    codigo: cb.codigo || undefined, subtema: cb.subtema, prioridad: cb.prioridad, videos: [], theomed: [], material_comp: [],
    temas_secundarios: Array.isArray(cb.raw.temas_secundarios) ? cb.raw.temas_secundarios as StudyScheduleDay['temas_secundarios'] : [],
    extra,
  };
}
// v6.01: ¿la (pseudo-)fila es un mini-sim F1 repuesto en el carril B? (pseudoCarrilB marca extra.reposicion_f1)
export function esMiniSimRepuesto(day: StudyScheduleDay | null | undefined): boolean {
  const r = (day?.extra as Record<string, unknown> | undefined)?.reposicion_f1;
  return !!day && day.tipo === 'mini_sim' && !!r && typeof r === 'object';
}
// ── v6.06 · CARRIL SÁBADO 09:30-10:30 de la intensiva (gen_encaps_intensivo_2027.js) ──
// Los pendientes F1 que ya no caben en los días de reposición lun-jue del carril B van a los SÁBADOS de la intensiva. El sábado no tiene dia
// propio (PK (examen, dia) = hábiles L-V; diaActual() da el sábado el dia del viernes): viajan en extra.carril_sabado de la fila INTENSIVO del
// VIERNES host = { tipo:'reposicion', fecha (sábado), franja, ini, fin, host:{dia, fecha}, regla, sim_n (mini-sim: 1000 + dia del viernes),
// pendiente_f1 }. Se reutiliza el carril B (carrilBDe / pseudoCarrilB / itemsCarrilB) sobre una copia de la fila con carril_b = carril_sabado
// y la fecha del sábado; claves D{dia del viernes}:s_* (sin colisión con las del SIM del viernes ni con las b_* del carril B).
export interface CarrilSabado { fecha: string; ini: string; fin: string; hostDia: number; hostFecha: string; simN: number | null; cb: CarrilB }
// v7.00 (28-nov-2026): + el CARRIL DOMINGO (extra.carril_domingo de la fila del viernes host; los pendientes F1 de la v7.00 que ya no caben en el lun-jue, los
//   sábados ni los viernes; 09:30-10:30, tras las clases en diferido del domingo): mismo mecanismo con claves D{dia del viernes}:o_* y sim_n 2000 + dia
type CarrilFinde = 'carril_sabado' | 'carril_domingo';
function filaCarrilFinde(day: StudyScheduleDay | null | undefined, k: CarrilFinde): StudyScheduleDay | null {
  const cs = (day?.extra as Record<string, unknown> | undefined)?.[k];
  // v7.01 (5-dic-2026): + el CARRIL SÁBADO DE F1 (extra.carril_sabado de una fila MANTENIMIENTO: sáb 12, 19, 26-dic y 2-ene 04:45-05:45); la pseudo-fila va como
  //   INTENSIVO para que carrilBDe la lea igual que la de la intensiva (claves D{dia del host}:s_*)
  const f1 = k === 'carril_sabado' && day?.modo === 'MANTENIMIENTO';
  if (!day || (day.modo !== 'INTENSIVO' && !f1) || !cs || typeof cs !== 'object') return null;
  const fecha = String((cs as Record<string, unknown>).fecha || '');
  if (!ISO_RE.test(fecha)) return null;
  return { ...day, ...(f1 ? { modo: 'INTENSIVO' } : {}), fecha, weekday: k === 'carril_domingo' ? 'Dom' : 'Sáb', extra: { ...(day.extra || {}), carril_b: cs } };
}
const filaCarrilSabado = (day: StudyScheduleDay | null | undefined): StudyScheduleDay | null => filaCarrilFinde(day, 'carril_sabado');
export function carrilSabadoDe(day: StudyScheduleDay | null | undefined): CarrilSabado | null { return carrilFindeDe(day, 'carril_sabado'); }
/** v7.00: el CARRIL DOMINGO de la fila del viernes host (null si no lo trae). */
export function carrilDomingoDe(day: StudyScheduleDay | null | undefined): CarrilSabado | null { return carrilFindeDe(day, 'carril_domingo'); }
/** v7.00: el carril del fin de semana que toca HOY en la fila del viernes host: el del domingo si hoy es su domingo; si no, el del sábado. */
export function carrilFinDeHoy(day: StudyScheduleDay | null | undefined, hoyISO: string = todayLimaISO()): CarrilSabado | null {
  const d = carrilDomingoDe(day);
  return d && d.fecha === hoyISO ? d : carrilSabadoDe(day);
}
function carrilFindeDe(day: StudyScheduleDay | null | undefined, k: CarrilFinde): CarrilSabado | null {
  const f = filaCarrilFinde(day, k);
  const cb = carrilBDe(f);
  if (!day || !f || !cb) return null;
  const cs = (day.extra as Record<string, unknown>)[k] as Record<string, unknown>;
  const hhmm = (v: unknown, def: string) => (/^\d{2}:\d{2}$/.test(String(v ?? '')) ? String(v) : def);
  return { fecha: f.fecha, ini: hhmm(cs.ini, '09:30'), fin: hhmm(cs.fin, '10:30'), hostDia: day.dia, hostFecha: String(day.fecha).slice(0, 10),
    simN: cs.sim_n == null ? null : Number(cs.sim_n), cb };
}
/** Pseudo-fila MANTENIMIENTO del carril SÁBADO (fecha = el sábado; el mini-sim con sim_n = extra.carril_sabado.sim_n, no el dia del viernes). */
export function pseudoCarrilSabado(day: StudyScheduleDay | null | undefined): StudyScheduleDay | null { return pseudoCarrilFinde(day, 'carril_sabado'); }
/** v7.00: pseudo-fila del carril DOMINGO (fecha = el domingo; el mini-sim con sim_n = extra.carril_domingo.sim_n). */
export function pseudoCarrilDomingo(day: StudyScheduleDay | null | undefined): StudyScheduleDay | null { return pseudoCarrilFinde(day, 'carril_domingo'); }
function pseudoCarrilFinde(day: StudyScheduleDay | null | undefined, k: CarrilFinde): StudyScheduleDay | null {
  const s = carrilFindeDe(day, k);
  const ps = pseudoCarrilB(filaCarrilFinde(day, k));
  if (!s || !ps) return null;
  const extra = { ...(ps.extra || {}), [k]: { fecha: s.fecha, ini: s.ini, fin: s.fin, host_dia: s.hostDia, host_fecha: s.hostFecha } } as Record<string, unknown>;
  if (s.cb.tipo === 'mini_sim' && s.simN != null) extra.sim_n = s.simN;
  return { ...ps, extra };
}
const MES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fechaSabTxt = (iso: string) => `${new Date(iso + 'T12:00:00Z').getUTCDay() === 0 ? 'dom' : 'sáb'} ${Number(iso.slice(8, 10))}-${MES_C[Number(iso.slice(5, 7)) - 1]}`; // v7.00: + el domingo
/** «16:15–16:30» → la misma franja desplazada a la hora del carril SÁBADO (09:30 → «09:30–09:45»). */
function horaASabado(txt: string | undefined, ini: string): string | undefined {
  if (!txt) return txt;
  const m = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  const delta = m(ini) - m('16:15');
  return txt.replace(/\b(1[67]):(\d{2})\b/g, (_, hh: string, mm: string) => { const t = Number(hh) * 60 + Number(mm) + delta; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; })
    .replace(/«Carril B \d{2}:\d{2}»/g, '«Carril B 16:15»'); // el NOMBRE del tipo de cierre (TipoRonda 'carril_b') no es una hora: no se desplaza
}
/** Ítems del carril SÁBADO (claves D{dia del viernes}:s_*): la rama del carril B con la hora, la fecha y el sim_n del sábado. */
function itemsCarrilSabado(day: StudyScheduleDay): PlanItem[] { return itemsCarrilFinde(day, 'carril_sabado'); }
/** v7.00: ítems del carril DOMINGO (claves D{dia del viernes}:o_*). */
function itemsCarrilDomingo(day: StudyScheduleDay): PlanItem[] { return itemsCarrilFinde(day, 'carril_domingo'); }
function itemsCarrilFinde(day: StudyScheduleDay, k: CarrilFinde): PlanItem[] {
  const s = carrilFindeDe(day, k);
  const f = filaCarrilFinde(day, k);
  if (!s || !f) return [];
  const dom = k === 'carril_domingo', nom = dom ? 'DOMINGO' : 'SÁBADO', dia = dom ? 'domingo' : 'sábado';
  const pre = `${fechaSabTxt(s.fecha)} ${s.ini} CARRIL ${nom} · `;
  // v7.02g (3.ª revisión): con el banco del carril YA en runner (sesionEncapsSabadoDe › principal), su registro es solo por PC; la eval del carril, sin runner, por CIERRE
  const conRun = carrilFindeConRunner(s.fecha);
  return itemsCarrilB(f, esSimIntensivo(day) ? day : null).map((it) => conRun && /:b_log$/.test(it.key) ? {
    ...it,
    key: it.key.replace(/^D(\d+):b_/, dom ? 'D$1:o_' : 'D$1:s_'),
    label: `${pre}📝 REGISTRO: banco · ${REGISTRO_CHAT_1} · eval por CIERRE «Eval anclada», uno por código fallado, con los números que te da el chat ENCAPS al corregirla · tarjetas: las saca el chat ENCAPS de tus fallos`, // v7.02h-A1
    detail: `El CIERRE «Carril B 16:15» del banco no separa el REPASO de cifras (el --pull semanal lo rechaza si el test está generado) · la eval del carril sí va por CIERRE «Eval anclada», con la fecha del ${dia} (${s.fecha})`,
    hora: horaASabado(it.hora, s.ini),
  } : ({
    ...it,
    key: it.key.replace(/^D(\d+):b_/, dom ? 'D$1:o_' : 'D$1:s_'),
    label: horaASabado(it.label.replace(/^16:15 CARRIL B · /, pre).replace('EVAL ANCLADA (lunes)', `EVAL ANCLADA (${dia})`)
      .replace(`sim_n = ${day.dia}`, `sim_n = ${s.simN ?? day.dia}`), s.ini) ?? it.label,
    detail: horaASabado(it.detail?.replace('se hace HOY en la hora del carril B (no es viernes)', `se hace el ${fechaSabTxt(s.fecha)} a las ${s.ini} (carril ${nom}: los días de reposición lun-jue del carril B ya están ocupados${dom ? ', y los sábados y viernes del desborde también' : ''})`)
      .replace('cierre tipo «Carril B 16:15»', `cierre tipo «Carril B 16:15» con la fecha del ${dia} (${s.fecha})`), s.ini),
    hora: horaASabado(it.hora, s.ini),
  }));
}
export interface MiniSimAbsorbido { diaMant: number | null; subtema: string; receta: MiniSimReceta | null }
export function minisimAbsorbidoDe(day: StudyScheduleDay | null | undefined): MiniSimAbsorbido | null {
  const m = (day?.extra as Record<string, unknown> | undefined)?.minisim_absorbido;
  if (!day || !m || typeof m !== 'object') return null;
  const o = m as Record<string, unknown>;
  const ex = (o.extra && typeof o.extra === 'object' ? o.extra : {}) as Record<string, unknown>;
  const receta = miniSimRecetaDe({ ...day, tipo: 'mini_sim', extra: ex, temas_secundarios: [] });
  return { diaMant: o.dia_mant == null ? null : Number(o.dia_mant), subtema: String(o.subtema || ''), receta };
}
// Tipo de ronda del CIERRE DE SESIÓN según el tipo de día (MANTENIMIENTO + INTENSIVO) — lo usa el formulario al final de la cola.
// v6.00: `carrilB = true` → 'carril_b' (cierre de la hora 16:15 de la intensiva; id APP_CARRIL_B_<fecha>_<codigo>).
export function tipoRondaDe(day: StudyScheduleDay | null | undefined, carrilB = false): TipoRonda {
  if (carrilB) return 'carril_b';
  if (sesionGuiaDe(day)?.tipo === 'pretest') return 'pretest'; // v6.02c: D1 + D2 (v6.06: lun 2 / mar 3-nov; v6.05: lun 26 / mar 27-oct; v6.03: mié 21 / jue 22-oct; v6.02: lun 19 / mar 20) = PRE-TEST DE ARRANQUE (ronda MIX), no «banco del día»
  const t = String(day?.tipo || '');
  if (t === 'mini_sim') return 'mini_sim';
  if (t === 'pretest') return 'pretest';
  if (t === 'sim100' || t === 'dress_rehearsal') return 'simulacro';
  if (t === 'repaso_final' || t === 'medio_dia' || t === 'senales') return 'repaso';
  return 'banco_dia';
}
// % ciego SEMANAL (lunes ISO) ponderado por preguntas, a partir de study_progress examen='ENCAPS'.
export interface CiegoSemana { lunes: string; pct: number; n: number; rondas: number; porArea: Record<string, { pct: number; n: number }> }
function lunesISO(iso: string): string {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  const dow = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - (dow - 1));
  return d.toISOString().slice(0, 10);
}
export function ciegoSemanal(rows: StudyProgressRow[]): CiegoSemana[] {
  const acc: Record<string, { sum: number; n: number; rondas: number; area: Record<string, { sum: number; n: number }> }> = {};
  for (const r of rows) {
    if (!r.fecha || r.porcentaje == null) continue;
    const n = Number(r.preguntas_resueltas || 0) || 1;
    const k = lunesISO(String(r.fecha));
    const a = (acc[k] ||= { sum: 0, n: 0, rondas: 0, area: {} });
    a.sum += Number(r.porcentaje) * n; a.n += n; a.rondas++;
    const area = ((r.especialidad || '').match(/^[IVX]+/) || [''])[0] || '?';
    const aa = (a.area[area] ||= { sum: 0, n: 0 });
    aa.sum += Number(r.porcentaje) * n; aa.n += n;
  }
  return Object.keys(acc).sort().map(k => {
    const a = acc[k];
    const porArea: Record<string, { pct: number; n: number }> = {};
    for (const ar of Object.keys(a.area)) porArea[ar] = { pct: Math.round(a.area[ar].sum / a.area[ar].n), n: a.area[ar].n };
    return { lunes: k, pct: Math.round(a.sum / a.n), n: a.n, rondas: a.rondas, porArea };
  });
}

// ── % CIEGO por CÓDIGO · temas calientes · tendencia hacia 85% (v5.10 · 12-sep) ──
// Espejo en la app de las reglas de DATA/_scripts/gen_encaps_semana.js (cierre semanal), leídas de
// study_progress (+ cierres locales aún no sincronizados). La app NO decide el override: lo propone el
// script del viernes; aquí solo se ve venir (temas calientes = candidatos al override).
function addDaysISO(iso: string, n: number): string {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const areaDeCodigo = (code: string | null | undefined): string => ((code || '').match(/^[IVX]+/) || [''])[0];
const VECTOR_V3_PCT: Record<string, number> = Object.fromEntries(ENCAPS_AREA_FORECAST.map(a => [a.code, a.pct]));
// 'IV-1/2' (ticker agregado del strip) → ['IV-1', 'IV-2']; el resto tal cual.
function expandirCodigo(code: string): string[] {
  const m = code.match(/^([IVX]+)-(\d+)\/(\d+)$/);
  return m ? [`${m[1]}-${m[2]}`, `${m[1]}-${m[3]}`] : [code];
}
const CRITICOS_V3_SET = new Set(ENCAPS_CRITICAL_TOPICS.flatMap(t => expandirCodigo(t.code)));
const REBOTE_V3_SET = new Set(ENCAPS_REBOTE_TOPICS.map(t => t.code));
export const esCriticoV3 = (code: string): boolean => CRITICOS_V3_SET.has(code);

export interface CiegoCodigo {
  codigo: string; area: string; peso: number;          // peso = % del área en el vector v3 (0 si el código no tiene área v3, p.ej. MIX)
  n: number; seg: number; dud: number; fallos: number; rondas: number;
  pct: number;                                          // % ciego = correctas Y seguras / n (1 decimal, como el script)
  evalFallos: number;                                   // fallos acumulados en rondas eval_anclada
  knowledge: number; transfer: number; proceso: number; // fallos por tipo (taxonomía v3)
  esCrit: boolean; rebote: boolean; ultima: string;
  zona: 'go' | 'warn' | 'nogo';
}
// Lee una fila de study_progress con tolerancia: filas de la app/script traen errores_por_tipo.{seguras,dudosas,fallos,tipoRonda};
// una fila ajena (sin seguras) se aproxima con porcentaje × n y 0 dudosas.
function leerRondaProgress(r: StudyProgressRow) {
  const n = Math.max(0, Math.round(Number(r.preguntas_resueltas || 0)));
  const e = (r.errores_por_tipo || {}) as Record<string, unknown>;
  const pct = Number(r.porcentaje || 0);
  const seg = typeof e.seguras === 'number' ? e.seguras : Math.round((pct / 100) * n);
  const dud = typeof e.dudosas === 'number' ? e.dudosas : 0;
  const tipoRonda = typeof e.tipoRonda === 'string' ? e.tipoRonda : (String(r.fuente || '').split(':')[1] || '');
  return { n, seg, dud, pct, fallos: fallosDeErrores(e), tipoRonda, codigo: String(r.especialidad || '?'), fecha: String(r.fecha || '').slice(0, 10) };
}
export function ciegoPorCodigo(rows: StudyProgressRow[], desde?: string, hasta?: string): CiegoCodigo[] {
  const acc: Record<string, CiegoCodigo> = {};
  for (const r of rows) {
    if (!r.fecha || r.porcentaje == null) continue;
    const x = leerRondaProgress(r);
    if (desde && x.fecha < desde) continue;
    if (hasta && x.fecha > hasta) continue;
    const area = areaDeCodigo(x.codigo);
    const a = (acc[x.codigo] ||= {
      codigo: x.codigo, area, peso: VECTOR_V3_PCT[area] || 0, n: 0, seg: 0, dud: 0, fallos: 0, rondas: 0, pct: 0, evalFallos: 0,
      knowledge: 0, transfer: 0, proceso: 0, esCrit: CRITICOS_V3_SET.has(x.codigo), rebote: REBOTE_V3_SET.has(x.codigo), ultima: '', zona: 'nogo',
    });
    const fallosRonda = Math.max(0, x.n - x.seg - x.dud);
    a.n += x.n; a.seg += x.seg; a.dud += x.dud; a.fallos += fallosRonda; a.rondas++;
    if (x.fecha > a.ultima) a.ultima = x.fecha;
    if (x.tipoRonda === 'eval_anclada') a.evalFallos += fallosRonda;
    a.knowledge += sumTipo(x.fallos, 'knowledge'); a.transfer += sumTipo(x.fallos, 'transfer'); a.proceso += sumTipo(x.fallos, 'proceso');
  }
  return Object.values(acc).map(a => {
    const pct = a.n ? Math.round((a.seg / a.n) * 1000) / 10 : 0;
    const zona: CiegoCodigo['zona'] = pct >= ENCAPS_CIEGO_META_PCT ? 'go' : pct >= ENCAPS_CIEGO_CRUCERO_PCT ? 'warn' : 'nogo';
    return { ...a, pct, zona };
  }).sort((p, q) => p.pct - q.pct || q.n - p.n);
}
// Temas CALIENTES (últimas 2 semanas ISO, misma ventana y misma regla que gen_encaps_semana.js):
// % ciego < 75 con n ≥ 5 · eval anclada con ≥ 2 fallos · ≥ 3 fallos knowledge; score = peso v3 × brecha a 85 (×1.5 crítico, ×1.2 rebote).
// Los códigos sin área v3 (MIX de mini-sim / pretest) no son "tema": su señal es la nota /25.
export interface TemaCaliente { codigo: string; area: string; peso: number; pct: number; n: number; motivos: string[]; score: number; esCrit: boolean; evalFallos: number }
export function temasCalientes(rows: StudyProgressRow[], hoyISO: string): TemaCaliente[] {
  const lunes = lunesISO(hoyISO);
  return ciegoPorCodigo(rows, addDaysISO(lunes, -7), addDaysISO(lunes, 6))
    .filter(c => !!VECTOR_V3_PCT[c.area])
    .map(c => {
      const motivos: string[] = [];
      if (c.n >= 5 && c.pct < ENCAPS_CIEGO_CRUCERO_PCT) motivos.push(`% ciego ${c.pct}% < ${ENCAPS_CIEGO_CRUCERO_PCT}%`);
      if (c.evalFallos >= 2) motivos.push(`eval anclada ${c.evalFallos} fallos`);
      if (c.knowledge >= 3) motivos.push(`${c.knowledge} fallos knowledge`);
      const score = Math.round(c.peso * Math.max(0, ENCAPS_CIEGO_META_PCT - c.pct) * (c.esCrit ? 1.5 : 1) * (c.rebote ? 1.2 : 1));
      return { codigo: c.codigo, area: c.area, peso: c.peso, pct: c.pct, n: c.n, motivos, score, esCrit: c.esCrit, evalFallos: c.evalFallos };
    })
    .filter(x => x.motivos.length)
    .sort((a, b) => b.score - a.score);
}
// Tendencia del % ciego semanal hacia la meta 85%: pendiente (pp/semana) por regresión lineal ponderada por Q
// sobre las últimas ≤6 semanas con datos, y semanas estimadas para llegar a 85 si la pendiente es positiva.
export interface TendenciaCiego { simbolo: '▲' | '▼' | '►' | '–'; deltaPP: number | null; ultimo: number | null; brecha: number | null; semanasA85: number | null; texto: string }
export function tendenciaCiego(semanas: CiegoSemana[]): TendenciaCiego {
  const s = semanas.filter(x => x.n > 0);
  const ultimo = s.length ? s[s.length - 1].pct : null;
  const brecha = ultimo == null ? null : Math.max(0, ENCAPS_CIEGO_META_PCT - ultimo);
  if (s.length < 2) {
    return { simbolo: '–', deltaPP: null, ultimo, brecha, semanasA85: null, texto: ultimo == null ? 'sin cierres todavía' : `1 semana con datos · brecha a ${ENCAPS_CIEGO_META_PCT}%: ${brecha} pp (la tendencia aparece con 2 semanas)` };
  }
  const w = s.slice(-6);
  const ws = w.map(x => x.n), ys = w.map(x => x.pct), xs = w.map((_, i) => i);
  const W = ws.reduce((a, b) => a + b, 0);
  const mx = xs.reduce((a, x, i) => a + x * ws[i], 0) / W, my = ys.reduce((a, y, i) => a + y * ws[i], 0) / W;
  let num = 0, den = 0;
  xs.forEach((x, i) => { num += ws[i] * (x - mx) * (ys[i] - my); den += ws[i] * (x - mx) * (x - mx); });
  const slope = den ? num / den : 0;
  const deltaPP = Math.round(slope * 10) / 10;
  const simbolo: TendenciaCiego['simbolo'] = deltaPP >= 1 ? '▲' : deltaPP <= -1 ? '▼' : '►';
  const semanasA85 = ultimo != null && ultimo < ENCAPS_CIEGO_META_PCT && slope > 0.05 ? Math.ceil((ENCAPS_CIEGO_META_PCT - ultimo) / slope) : null;
  const signo = deltaPP >= 0 ? '+' : '';
  const texto = ultimo != null && ultimo >= ENCAPS_CIEGO_META_PCT
    ? `en meta (${ultimo}% ≥ ${ENCAPS_CIEGO_META_PCT}%) · ${simbolo} ${signo}${deltaPP} pp/sem`
    : `${simbolo} ${signo}${deltaPP} pp/sem · brecha ${brecha} pp` + (semanasA85 != null ? ` → a este ritmo, 85% en ~${semanasA85} sem` : ' · sin ritmo hacia 85%');
  return { simbolo, deltaPP, ultimo, brecha, semanasA85, texto };
}

// ── EVAL ANCLADA del día (16:15-16:30): regla REAL (gen_encaps_semana.js + gen_encaps_minisim.js --eval) ──
// fallos ≥2 → el código queda CALIENTE para el override del VIERNES (semana siguiente; máx. 2 sustituciones; I-3/V-2 nunca
// se ceden; un crítico solo se cede si ya está ≥85% con n ≥ 5). NO desplaza al tema de mañana.
// lunes = 5Q REALES de los códigos que fallaste en el mini-sim del viernes · mar-jue = código de AYER (3 cifras + 2 viñetas)
// · D1 (sin sesión anterior) = 5Q REALES de fallos previos del registro, críticos primero · viernes = sin eval (la trae el mini-sim).
// v6.10h (revisión del 18-nov · regla de Joseph: toda pregunta de evaluación es REAL, de un banco real con su fuente): el runner (gen_encaps_minisim.js
//   --eval) solo trae ítems de EXAMEN OFICIAL con clave (R-…); sin runner, re-test de las MISMAS preguntas reales falladas (sin la clave a la vista) o recall
//   en blanco de la regla contrastado con la norma. Nada «rehecho con otro enfoque». «De AYER» solo si la sesión anterior fue el día REAL anterior.
/** v6.10h (c11 · lun 4-ene): «del código de AYER» solo si la sesión anterior fue el día REAL anterior (alias de corrida_s1 incluido); si no, «del código de la
 *  última sesión (sáb 2-ene)»: el lun 4-ene la anterior es el sáb 2-ene (D32, recuperación) y el dom 3-ene no tiene banco. */
function deAyerTxt(day: StudyScheduleDay, prev: StudyScheduleDay): string {
  const iso = (f: unknown) => (typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : null);
  const a = iso(prev.fecha), b = iso(day.fecha);
  if (!a || !b) return 'del código de AYER';
  const ra = fechaRealDe(a, 'encaps'), rb = fechaRealDe(b, 'encaps');
  if (Math.round((Date.parse(`${rb}T12:00:00Z`) - Date.parse(`${ra}T12:00:00Z`)) / 864e5) === 1) return 'del código de AYER';
  const d = new Date(`${ra}T12:00:00Z`);
  return `del código de la última sesión (${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getUTCDay()]} ${d.getUTCDate()}-${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getUTCMonth()]})`;
}
/** v6.10h: fuente REAL de los bancos de F2 sin runner (pre-test 10Q · consolidación · eval 20Q · banco del día del carril B) */
// revisión del lote A (APP-R7): la App Banqueo de QX está vetada para todas las áreas (v7.01l, sin fin: sin auditar frente a los runners ciegos) → fuera de la fuente
export const FUENTE_REAL_F2 = 'el runner del día si trae ítems de examen oficial; si no, DR LOPEZ · PosTest del área → tema del sub-eje (preguntas reales con su clave; primero las que no hayas visto, con su «sáltate» de la guía; la App Banqueo de QX, no)';
const FUENTE_SIN_RUNNER = 'DR LOPEZ · PosTest del área'; // revisión del lote A (APP-R7): fuente/etiqueta sin runner (sin botón a la App Banqueo)
// revisión del lote A (R2-2): el «banco» por defecto de la intensiva / reposiciones, sin la App (antes ENCAPS_BANCOS[0] = App BANQUEO QX): sin botón
const BANCO_SIN_APP: { url: string | null; fuente: string } = { url: null, fuente: FUENTE_SIN_RUNNER };
const esAppBanqueo = (b: { url?: string | null }) => /banqueapp/.test(b.url || '');
const SIM_VIRTUAL = ENCAPS_BANCOS.find((b) => /Simulacros Virtuales/.test(b.label));
/** v6.10h: la eval anclada tras un simulacro = re-test de las MISMAS preguntas reales que fallaste (nada «rehecho con otro enfoque») */
export const RETEST_SIM = 're-test de 5 de las MISMAS preguntas que fallaste (las de su corrección), sin la clave a la vista, y la regla de cada una en 1 línea, contrastada con la norma · de memoria, sin material';
export const EVAL_ANCLADA_REGLA = 'si fallas ≥2 → el código queda CALIENTE para el override del viernes (no desplaza al tema de mañana)';
/** v6.10i: dónde se hace el re-test de los fallos de un SIM 100Q / pre-test: el examen oficial, en su runner; un simulacro de plataforma (QX · Theomed ·
 *  DR LOPEZ), en esa plataforma (revisión del simulacro, sin mirar la clave). Lo mismo dice la guía del carril SÁBADO (gen_encaps_guia.js). */
export function fuenteRetestSim(sim: StudyScheduleDay | null | undefined): string {
  const ex = (sim?.extra || {}) as Record<string, unknown>;
  const s = (ex.sim && typeof ex.sim === 'object' ? ex.sim : null) as Record<string, unknown> | null;
  if (sim?.tipo === 'pretest' || String(s?.clave ?? '') === 'oficial') return ' · en su test del chat (examen oficial con clave)';
  const lbl = String(s?.label ?? '').replace(/^SIM 100Q · /, '').split(/[;:(]/)[0].replace(/«[^»]*»\s*/g, '').replace(/\s+·\s*$/, '').trim();
  return s ? ` · en la plataforma del simulacro${lbl ? ` (${lbl})` : ''}` : '';
}
export interface EvalAnclada { modo: 'inicio' | 'lunes' | 'ayer' | 'ninguna'; codigo: string; label: string; detail: string; regla: string; /** v7.02g (punto 3): runner(es) previos sin registrar: la eval está BLOQUEADA */ bloqueada?: string }
/** v6.10j: «lun 23-nov» = el día REAL (alias de corrida_s1) de la fila de plan `d` · «viernes» si la fecha no es legible. */
function diaRealTxt(d: StudyScheduleDay): string {
  const f = typeof d.fecha === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d.fecha) ? fechaRealDe(d.fecha.slice(0, 10), 'encaps') : null;
  return f ? `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][new Date(`${f}T12:00:00Z`).getUTCDay()]} ${Number(f.slice(8, 10))}-${MES_C[Number(f.slice(5, 7)) - 1]}` : 'viernes';
}
/** v6.10j: «lunes» solo si hoy es lunes y el mini-sim fue el viernes (días REALES); si no, «tras el mini-sim». */
function trasMiniSimTxt(day: StudyScheduleDay, prev: StudyScheduleDay): string {
  const r = (d: StudyScheduleDay) => (typeof d.fecha === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d.fecha) ? new Date(`${fechaRealDe(d.fecha.slice(0, 10), 'encaps')}T12:00:00Z`).getUTCDay() : -1);
  return r(day) === 1 && r(prev) === 5 ? 'lunes' : 'tras el mini-sim';
}
export function evalAncladaDe(day: StudyScheduleDay, prev: StudyScheduleDay | null | undefined): EvalAnclada {
  const regla = EVAL_ANCLADA_REGLA;
  if (day.tipo === 'mini_sim') {
    // v6.10j (auditoría c14, dias-clave #8): «Hoy mini-sim» y no «Viernes»: con el alias de corrida_s1 (19-nov → 1-ene) el mini-sim de F1 se hace en lunes
    return { modo: 'ninguna', codigo: 'MIX', label: 'Hoy mini-sim: sin eval anclada (el mini-sim ya incluye ≥5Q de fallos previos)', detail: regla, regla };
  }
  // v7.02e (sáb 12-dic-2026 · stopgap, pendiente de decisión del chat de plan): la 16:15 que CORRIGE los pre-tests de arranque (sesión 'correccion' de
  //   encapsGuia.ts, gen_encaps_guia.js › guiaCorreccion) no es «código de AYER» ni «fallos del mini-sim» (el mini-sim no se hizo): su eval es la de su guía;
  //   y la del día siguiente re-testea los fallos de esos pre-tests (antes: «5Q del código de AYER II-5 (D6)», un banco que no hubo)
  const sesC = sesionGuiaDe(day);
  if (esCorreccion(sesC)) {
    const pEv = guiaEncapsDe(String(day.fecha).slice(0, 10))?.pasos.find((p) => p.que.startsWith('EVAL ANCLADA'));
    return {
      modo: 'lunes', codigo: sesC.eval?.codigo || 'MIX',
      label: `🎯 ${pEv ? pEv.que : `EVAL ANCLADA · ${sesC.eval?.n ?? 5}Q CIEGA, antes de corregir nada${sesC.eval ? ` — ${sesC.eval.f}` : ''}`}`,
      detail: `sin «Ver soluciones»: se corrige en esta misma hora, después del pre-test · 72 s/Q, confianza 1-3 · de memoria, sin material · ${regla}`, regla,
    };
  }
  if (prev && esCorreccion(sesionGuiaDe(prev))) {
    return {
      modo: 'lunes', codigo: 'MIX',
      label: `🎯 EVAL ANCLADA: 5Q REALES de tus fallos de los pre-tests de arranque (corregidos el ${diaRealTxt(prev)}, D${prev.dia}) en RE-TEST`,
      // revisión del lote A (ui-ts-1 · A2): desde el 14-dic, con el banco por runner, la eval va SOLO por su runner (sin él, no se hace: ni CIERRE ni re-test a mano)
      detail: `preguntas reales: las de tu test de hoy (sale de los fallos que registró la corrección; examen oficial con clave; te lo manda el chat ENCAPS); ${registroSoloPcEncaps(day) ? 'si el test no está generado, la eval no se hace (sale tras registrar la corrección; te la manda el chat ENCAPS cuando esté)' : `si el test no está generado, ${RETEST_SIM}`} · ${regla}`, regla,
    };
  }
  if (!prev) {
    return {
      modo: 'inicio', codigo: 'MIX',
      label: `🎯 EVAL ANCLADA D${day.dia}: 5Q REALES de tus fallos previos del registro, críticos v3 primero (sin sesión anterior)`,
      detail: `Arranque del régimen: no hay tema de ayer → 5Q de examen oficial con clave, elegidas por el registro de errores · de memoria, sin material · ${regla}`, regla,
    };
  }
  // v6.10p (auditoría c18 · dias-clave #0): tras un mini-sim la eval puede ser la EXCEPCIÓN de UN código (mar 24-nov: la de I-3, cuyo runner ya estaba hecho):
  //   manda el código del runner de la sesión (encapsGuia), no la posición; así el CIERRE «Eval anclada» lleva ese código (antes proponía MIX)
  const evRun = prev.tipo === 'mini_sim' && typeof day.fecha === 'string' ? sesionEncapsDe(day.fecha.slice(0, 10))?.eval ?? null : null;
  if (evRun && evRun.codigo && evRun.codigo !== 'MIX') {
    return {
      modo: 'ayer', codigo: evRun.codigo,
      label: `🎯 EVAL ANCLADA: 5Q reales de ${evRun.codigo} (EXCEPCIÓN: no los fallos del mini-sim del ${diaRealTxt(prev)}; su test ya estaba hecho)`,
      detail: `preguntas reales: las del test ${evRun.f} (examen oficial con clave) · de memoria, sin material, recall + corrección · ${regla}`, regla,
    };
  }
  if (prev.tipo === 'mini_sim' || !prev.codigo) {
    return {
      modo: 'lunes', codigo: 'MIX',
      // v6.10j (auditoría c14, dias-clave #8): el día REAL del mini-sim (alias de corrida_s1: hasta el 1-ene los mini-sims de F1 caen en lunes y esta eval, en
      //   martes); «(lunes) … del viernes» solo si de verdad fue así
      label: `🎯 EVAL ANCLADA (${trasMiniSimTxt(day, prev)}): 5Q REALES de los códigos que fallaste en el mini-sim del ${diaRealTxt(prev)} (D${prev.dia})`,
      detail: `Examen oficial con clave (test del chat); si el test no está generado, re-test de 5 de las MISMAS preguntas que fallaste en el mini-sim, sin la clave a la vista · de memoria, sin material · ${regla}`, regla,
    };
  }
  // v7.02g (punto 9b): con el runner de la eval armado, la etiqueta de HOY es la de SU guía (gen_encaps_guia.js cuenta el runner: código real, RE-TEST, otro
  //   código, formatos), no la receta «3 cifras + 2 viñetas» de la fila de Supabase (mié 16-dic: 4 de I-4 en re-test + 1 de I-11+I-12; jue 17-dic: 5 de IV-1
  //   en re-test). Sin runner o sin guía que cuadre (sesionGuiaDe = null), lo de siempre. El «⛔ BLOQUEADA» lo pone m_eval (evalBloqueadaEncaps)
  const sesH = sesionGuiaDe(day);
  const pEvH = sesH?.eval ? guiaEncapsDe(String(day.fecha).slice(0, 10))?.pasos.find((p) => p.que.startsWith('EVAL ANCLADA')) : undefined;
  if (sesH?.eval && pEvH) {
    const cH = sesH.eval.codigo && sesH.eval.codigo !== 'MIX' ? sesH.eval.codigo : prev.codigo;
    return {
      modo: 'ayer', codigo: cH,
      label: `🎯 ${pEvH.que.replace(/ ⛔ BLOQUEADA hasta registrar [a-z_]+_\d{4}-\d\d-\d\d(?:\.json)?(?: \+ [a-z_]+_\d{4}-\d\d-\d\d(?:\.json)?)*/, '')}`,
      ...(evalBloqueadaEncaps(sesH.eval.f) ? { bloqueada: evalBloqueadaEncaps(sesH.eval.f)!.previo.join(' + ') } : {}), // el Horario la marca igual que m_eval
      detail: `preguntas reales: las del test ${sesH.eval.f} (examen oficial con clave)${/RE-TEST/.test(pEvH.que) ? ' · las de RE-TEST, solo con la sesión anterior hecha y registrada (si no, el chat ENCAPS no te la manda: díselo)' : ''} · de memoria, sin material, recall + corrección · ${regla}`, regla,
    };
  }
  // v6.11 fase 2 (remate): la fila anterior por número puede hacerse DESPUÉS en orden real (D32, plan del sáb 2-ene → dom 24-ene: el carril B del lun 4-ene la
  //   anclaba a ella): la eval va al código de la última sesión de F1 hecha antes de hoy en orden real (D31 · I-3, el mismo lun 4-ene a las 09:45)
  const realE = (f: unknown): string | null => (typeof f === 'string' && /^\d{4}-\d{2}-\d{2}/.test(f) ? fechaRealDe(f.slice(0, 10), 'encaps') : null);
  const rDay = realE(day.fecha), rPrev = realE(prev.fecha);
  if (rDay && rPrev && rPrev > rDay) {
    for (let k = 1; k <= 14; k++) {
      const d0 = new Date(`${String(prev.fecha).slice(0, 10)}T12:00:00Z`); d0.setUTCDate(d0.getUTCDate() - k);
      const p = d0.toISOString().slice(0, 10), s = sesionEncapsDe(p), r = fechaRealDe(p, 'encaps');
      if (!s || !s.codigo || r > rDay) continue;
      const dr = new Date(`${r}T12:00:00Z`), dp = new Date(`${rPrev}T12:00:00Z`);
      const fc = (x: Date) => `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][x.getUTCDay()]} ${x.getUTCDate()}-${MES_C[x.getUTCMonth()]}`;
      return {
        modo: 'ayer', codigo: s.codigo,
        label: `🎯 EVAL ANCLADA: 5Q del código de la última sesión (${r === rDay ? `hoy, ${fc(dr)}` : fc(dr)}) ${s.codigo} (D${s.dia}) · 3 cifras + 2 viñetas`,
        detail: `preguntas reales: las del test del chat (examen oficial con clave); si el test no está generado, re-test de tus fallos de ese código, sin la clave a la vista · de memoria, sin material, recall + corrección · ${regla} · la D${prev.dia} (${prev.codigo ?? 'MIX'}) va el ${fc(dp)}`, regla,
      };
    }
  }
  const se = subEjeDe(prev);
  return {
    modo: 'ayer', codigo: prev.codigo,
    label: `🎯 EVAL ANCLADA: 5Q ${deAyerTxt(day, prev)} ${prev.codigo} (D${prev.dia}) · 3 cifras + 2 viñetas`,
    // v6.10o (auditoría c17 · vetadas-cortes #11): la fuente de las 5Q delante (el Calendar corta el detalle a 160 y dejaba «· preguntas reales: …» sin decir
    //   cuáles); el subtema largo y el sub-eje, al final
    detail: `preguntas reales: las del test del chat (examen oficial con clave); si el test no está generado, re-test de tus fallos de ese código, sin la clave a la vista · de memoria, sin material, recall + corrección · ${regla} · ${subtemaCiego(prev.subtema) || prev.codigo}${se ? ` · sub-eje ${se.n}/${se.total}` : ''}`, regla,
  };
}

// Item chequeable del día (mismo esquema item_key que encaps_telegram_daemon.py)
export interface PlanItem {
  key: string;            // 'D{dia}:video:{i}' | 'D{dia}:theomed:{i}' | 'D{dia}:material:{i}' | 'D{dia}:pulso' | 'D{dia}:eval' | 'D{dia}:sim'
  kind: 'video' | 'theomed' | 'material' | 'pulso' | 'eval' | 'sim';
  label: string;
  detail?: string;
  url?: string | null;    // link principal (QX videoclase | Theomed | banco sim)
  slides?: string | null; // PDF de diapositivas (Dropbox) para videos QX
  source?: string;        // fuente legible: 'QX videoclase' | 'Theomed' | …
  locked?: boolean;       // video QX aún no liberado / sin url en QX
  unlock?: string | null; // fecha en que QX libera el video
  estado?: string;        // estado QX del video (pendiente|en_progreso|bloqueado|visto)
  code?: string;          // código del tema al que pertenece el video (p.ej. II-4)
  focusDia?: number;      // día-foco deep-prime de ese código (anemia=D3, VIH=D10)
  dur?: number;           // duración en minutos (para el micro-horario)
  hora?: string;          // franja exacta dentro del NÚCLEO DEEP PRIME (09:00–09:14)
  fallbackUrl?: string;   // respaldo Drive 2026-1 si QX no liberó el video
  fallbackLabel?: string;
}

// Respaldo Google Drive 2026-1 (ciclo anterior, QxMedic) para temas que QX 2026-II
// libera por goteo y aún no publica. Para usar si QX se atrasa. (verificado en Drive)
export const DRIVE_FALLBACK_2026_1: Record<string, { label: string; url: string }> = {
  'II-4': { label: '📁 Anemia — QxMedic 2026-1', url: 'https://drive.google.com/file/d/1vFuqUuGNHKyknAvaV2SR7pK1bMXJHulK/view' },
  'II-11': { label: '📁 VIH — QxMedic 2026-1', url: 'https://drive.google.com/file/d/1vtn1-za86do_axvPTGJ9VpaSBqv2QBRm/view' },
};

// Día-foco (deep-prime) por código de tema: busca el día donde theme.codigo == code.
export function focusDayByCode(days: StudyScheduleDay[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const d of days) {
    if (d.codigo && map[d.codigo] === undefined) map[d.codigo] = d.dia;
    // multi-tema: los temas secundarios del día también tienen su día-foco = el día que caen
    for (const s of d.temas_secundarios || []) {
      if (s.codigo && map[s.codigo] === undefined) map[s.codigo] = d.dia;
    }
  }
  return map;
}

// ── Repetición espaciada por tema, DIFERENCIADA POR PRIORIDAD ───────────────
// Cada subtema recibe sus vueltas según importancia (Joseph: "algunos 5, algunos
// 4, algunos 3"). Cada array = días desde la 1ª exposición (video). Todos incluyen
// un toque temprano + uno tardío. Cepeda 2008/2006: gap óptimo ≈10-20% del tiempo
// al examen. Más prioridad = más toques intermedios.
// v5 (13-jun): plan de 58 días (examen d55=17-ago) → el intervalo máximo baja de 63 a 50
// para que la ÚLTIMA vuelta de los temas tempranos caiga ANTES del examen (mismo nº de
// vueltas). Los temas tardíos cierran con los simulacros MEGA-FINAL de los últimos sábados.
export const SPACED_INTERVALS = [1, 3, 7, 14, 28, 50]; // superset de referencia
export const REPASO_POR_PRIORIDAD: Record<string, number[]> = {
  CRITICA: [1, 3, 7, 28, 50], // 5 repasos (1ª video + 5 = 6 vueltas) · máximo refuerzo
  ALTA: [1, 7, 28, 50],       // 4 repasos (= 5 vueltas)
  MEDIA: [3, 28, 50],         // 3 repasos (= 4 vueltas)
  BAJA: [7, 50],              // 2 repasos (= 3 vueltas · mapa+PDF+banco, ligero)
};
export function normPrio(p?: string): string {
  const s = (p || '').toUpperCase();
  if (s.includes('CRÍT') || s.includes('CRIT')) return 'CRITICA';
  if (s.includes('ALTA')) return 'ALTA';
  if (s.includes('BAJA')) return 'BAJA';
  return 'MEDIA';
}
export function intervalosDe(prioridad?: string): number[] {
  return REPASO_POR_PRIORIDAD[normPrio(prioridad)] || REPASO_POR_PRIORIDAD.MEDIA;
}
export function totalVueltas(prioridad?: string): number {
  return intervalosDe(prioridad).length + 1; // +1 por la 1ª exposición (video)
}
// Comprime los intervalos para que TODAS las vueltas caigan ANTES del examen (día `examen`).
// Mantiene los que entran con holgura y redistribuye los que se pasan en la ventana restante
// [díaFoco .. examen-1]. Resuelve el fallo de los temas sembrados tarde (regla gap≈compresión
// recta-final del plan data-driven 2026-2). Mismo nº de vueltas cuando hay margen.
export function intervalosComprimidos(prioridad: string | undefined, focusDia: number, examen: number): number[] {
  const base = intervalosDe(prioridad);
  if (!focusDia || !examen || examen <= focusDia + 1) return base;
  const limit = examen - focusDia - 1; // la última vuelta cae como muy tarde la víspera del examen
  if (base[base.length - 1] <= limit) return base; // ya entran todas
  const n = base.length;
  const fit: number[] = [];
  for (const i of base) { if (i <= limit - (n - 1 - fit.length)) fit.push(i); else break; }
  const start = fit.length ? fit[fit.length - 1] : 0;
  const rem = n - fit.length;
  for (let k = 1; k <= rem; k++) fit.push(start + Math.round(((limit - start) * k) / rem));
  const res: number[] = [];
  for (const v of fit) {
    const x = Math.min(limit, Math.max(res.length ? res[res.length - 1] + 1 : 1, v));
    if (x <= limit && (!res.length || x > res[res.length - 1])) res.push(x);
  }
  return res;
}

export interface RepasoHoy {
  codigo: string; subtema: string; focusDia: number; delta: number; vuelta: number;
  prioridad: string; totalVueltas: number;
}

// Temas cuyo repaso espaciado cae HOY (su día-foco + intervalo-según-prioridad == hoy).
export function repasosDeHoy(days: StudyScheduleDay[], dia: number): RepasoHoy[] {
  const out: RepasoHoy[] = [];
  const examenDia = days.reduce((m, d) => Math.max(m, d.dia), 0); // día del examen = tope del plan
  // multi-tema: aplanar TODOS los temas sembrados (principal + secundarios) con su día-foco
  const seeded: { codigo: string; subtema: string; prioridad?: string; focusDia: number }[] = [];
  const vistos = new Set<string>();
  for (const d of days) {
    if (d.codigo && !vistos.has(d.codigo)) {
      vistos.add(d.codigo);
      seeded.push({ codigo: d.codigo, subtema: d.subtema || d.codigo, prioridad: d.prioridad, focusDia: d.dia });
    }
    for (const s of d.temas_secundarios || []) {
      if (s.codigo && !vistos.has(s.codigo)) {
        vistos.add(s.codigo);
        seeded.push({ codigo: s.codigo, subtema: s.subtema || s.codigo, prioridad: s.prioridad, focusDia: d.dia });
      }
    }
  }
  for (const t of seeded) {
    if (t.focusDia >= dia) continue;
    const delta = dia - t.focusDia;
    const intervalos = intervalosComprimidos(t.prioridad, t.focusDia, examenDia); // comprimidos → caen antes del examen
    const idx = intervalos.indexOf(delta);
    if (idx >= 0) {
      out.push({
        codigo: t.codigo, subtema: t.subtema, focusDia: t.focusDia, delta,
        vuelta: idx + 2, prioridad: normPrio(t.prioridad), totalVueltas: intervalos.length + 1,
      });
    }
  }
  out.sort((a, b) => a.delta - b.delta);
  return out;
}

const ORDINAL = ['', '1ª', '2ª', '3ª', '4ª', '5ª', '6ª', '7ª'];
export function vueltaLabel(n: number): string { return ORDINAL[n] || `${n}ª`; }

// item_key de una vuelta de repaso (chequeable, por subtema+nº de vuelta).
export function repasoKey(codigo: string, vuelta: number): string { return `repaso:${codigo}:v${vuelta}`; }

// Cuántas vueltas YA hicimos de un subtema: la 1ª (ver el video del día-foco, si pasó)
// + las vueltas de repaso marcadas como hechas. Devuelve {hechas, total}.
export function vueltasHechasDe(
  codigo: string, prioridad: string | undefined, focusDia: number, diaActual: number,
  checks: Record<string, boolean>,
): { hechas: number; total: number } {
  const total = totalVueltas(prioridad);
  let hechas = focusDia <= diaActual ? 1 : 0; // 1ª = video del día-foco ya pasado
  for (let v = 2; v <= total; v++) if (checks[repasoKey(codigo, v)]) hechas++;
  return { hechas: Math.min(hechas, total), total };
}

// ── Predicción de próximos videos QX a liberar (drip semanal) ───────────────
// QX sube por goteo; cada video tiene su fecha de liberación (unlock). Listamos
// los que aún no salieron, deduplicados por título, ordenados por fecha.
export interface ProximoVideo { titulo: string; unlock: string; code?: string; bloque?: string; url?: string | null }

export function proximosVideos(days: StudyScheduleDay[], todayISO: string, limit = 14): ProximoVideo[] {
  const seen = new Set<string>();
  const out: ProximoVideo[] = [];
  for (const d of days) {
    for (const v of d.videos || []) {
      const t = v.titulo;
      const u = v.unlock || v.release;
      if (t && u && u > todayISO && !seen.has(t)) {
        seen.add(t);
        out.push({ titulo: t, unlock: u, code: v.code, bloque: v.bloque, url: v.url });
      }
    }
  }
  out.sort((a, b) => (a.unlock < b.unlock ? -1 : a.unlock > b.unlock ? 1 : 0));
  return out.slice(0, limit);
}

// ── Helpers de fecha (Lima UTC-5) ──
function todayLimaISO(): string {
  const now = new Date();
  const lima = new Date(now.getTime() - 5 * 60 * 60 * 1000);
  return lima.toISOString().slice(0, 10);
}
/**
 * v5.20 (6-oct-2026): días que faltan al examen, VIVOS. study_metrics.dias_a_examen es un número estático (se escribe a mano y
 * no baja solo); si study_metrics.extra.exam_date existe (v6.00: 2027-03-14 PROVISIONAL, de DATA/_scripts/_fechas_v6.json; v5.20 decía 2027-03-10), se calcula
 * contra hoy (Lima). Sin exam_date → el valor estático. Nunca negativo.
 */
export function diasAExamenDe(metrics: StudyMetrics | null | undefined, desde?: string): number | null {
  // v6.00: `desde` opcional (fecha de la fila que se mira; por defecto hoy en Lima) → la fila ya no trae extra.dias_a_examen.
  const f = examDateDe(metrics);
  if (f) return Math.max(0, Math.round((Date.parse(f) - Date.parse(desde && ISO_RE.test(desde.slice(0, 10)) ? desde.slice(0, 10) : todayLimaISO())) / 86_400_000));
  return metrics?.dias_a_examen ?? null;
}
// v6.00: fecha del examen (study_metrics.extra.exam_date; 2027-03-14 PROVISIONAL), si es PROVISIONAL (examen_target lo dice), si ya se rindió
// (hoy > exam_date → la vista muestra «examen rendido») y el bloque extra.intensiva que escribe gen_encaps_intensivo_2027.js.
export function examDateDe(metrics: StudyMetrics | null | undefined): string | null {
  const f = (metrics?.extra as Record<string, unknown> | undefined)?.exam_date;
  return typeof f === 'string' && ISO_RE.test(f) ? f : null;
}
export function examenProvisionalDe(metrics: StudyMetrics | null | undefined): boolean {
  const t = (metrics?.extra as Record<string, unknown> | undefined)?.examen_target;
  return typeof t === 'string' && /PROVISIONAL/i.test(t);
}
export function examenRendidoDe(metrics: StudyMetrics | null | undefined, hoy: string = todayLimaISO()): boolean {
  const f = examDateDe(metrics);
  return !!f && hoy > f;
}
export interface IntensivaMeta { desde: string | null; hasta: string | null; dias: string | null; pretest: string | null; colaDesde: string | null; carrilBHasta: string | null; reposicion: string | null }
export function intensivaMetaDe(metrics: StudyMetrics | null | undefined): IntensivaMeta {
  const it = ((metrics?.extra as Record<string, unknown> | undefined)?.intensiva || {}) as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === 'string' && v ? v : null);
  const cola = (it.cola || {}) as Record<string, unknown>, cb = (it.carril_b || {}) as Record<string, unknown>;
  return { desde: s(it.desde), hasta: s(it.hasta), dias: s(it.dias), pretest: s(it.pretest), colaDesde: s(cola.desde), carrilBHasta: s(cb.hasta), reposicion: s(cb.reposicion) };
}
// v5.14: `d1Override` / `totalOverride` vienen de regimenDe() (study_metrics.extra); sin ellos, las constantes de fallback.
// v6.00: `hoyOverride` (ISO) solo para verificar escenarios (p.ej. 2027-03-29 con Semana Santa); por defecto hoy en Lima.
export function diaActual(examen: string, d1Override?: string, totalOverride?: number, hoyOverride?: string): number {
  const d1 = d1Override || STUDY_D1[examen];
  const total = totalOverride ?? (STUDY_TOTAL_DAYS[examen] ?? 71);
  if (!d1) return 1;
  // v6.02d: semana 1 corrida → fila de la fecha de plan (también con hoyOverride)
  const hoy = fechaPlanDe(hoyOverride && ISO_RE.test(hoyOverride) ? hoyOverride : todayLimaISO(), 'encaps');
  let diff = Math.floor((Date.parse(hoy) - Date.parse(d1)) / 86_400_000) + 1;
  // Las fechas libres no son días de plan: réstalas si ya pasaron.
  for (const s of STUDY_SKIP_DATES[examen] ?? []) {
    if (s >= d1 && s <= hoy) diff--;
  }
  // v6: si el examen salta fines de semana, los sáb/dom entre d1 y hoy no cuentan.
  if (STUDY_SKIP_WEEKENDS[examen]) {
    for (let t = Date.parse(d1); t <= Date.parse(hoy); t += 86_400_000) {
      const dow = new Date(t).getUTCDay();
      if (dow === 0 || dow === 6) diff--;
    }
    // v6.10: … salvo los de corrida_s1.extra con ENCAPS (v6.10c: sáb 2-ene = dia 32 · v6.10: dom 29-nov = dia 9; recuperan el mar 17): son fila del mantenimiento
    if (examen === 'ENCAPS') diff += extraEncapsEntre(d1, hoy);
  }
  return Math.max(1, Math.min(total, diff));
}
/** v6.10 (17-nov-2026): días de FIN DE SEMANA con fila ENCAPS (corrida_s1.extra[fecha].encaps; v6.10c: sáb 2-ene = dia 32 · v6.10: dom 29-nov) entre `d1` y `hoy`, ambos incluidos. */
// v6.12 (mar 24-nov-2026): sin los SÁBADOS HÁBILES (corrida_s1.sabado_habil: sáb 26-dic): su ENCAPS de las 16:15 es la fila de un hábil de plan (el lun 21-dic), que
//   ya cuenta como L-V; sumarla otra vez corría un día el dia de todo lo posterior (31-dic, 1-ene, 2-ene y 4-ene: 34 en lugar de 33)
export function extraEncapsEntre(d1: string, hoy: string): number {
  return Object.entries(FECHAS_V6.corrida_s1.extra ?? {}).filter(([f, x]) => !!x.encaps && f >= d1 && f <= hoy && [0, 6].includes(new Date(f + 'T12:00:00Z').getUTCDay()) && !esSabadoHabil(f)).length;
}
/**
 * v6.05 (fix 24-oct-2026): fecha del D1 si HOY (Lima, fecha de plan) es ANTERIOR al D1, si no null. diaActual() sigue devolviendo 1 antes del
 * D1 (es el día que la vista enseña por defecto), pero la vista ya no lo marca «· HOY»: dice «empieza el lun 26-oct» (antes, el sáb 24 y el
 * dom 25-oct la vista decía «Día 1/97 · HOY» mientras el Home decía «sin sesión»). Mismos overrides que diaActual.
 */
export function antesDelD1(examen: string, d1Override?: string, hoyOverride?: string): string | null {
  const d1 = d1Override || STUDY_D1[examen];
  if (!d1) return null;
  // v6.06e: se compara el día REAL con el día real del D1 (fechaPlanDe ya no sirve: en un día sin sesión da la fila del próximo día con sesión)
  const hoy = hoyOverride && ISO_RE.test(hoyOverride) ? hoyOverride : todayLimaISO();
  return hoy < fechaRealDe(d1, 'encaps') ? d1 : null;
}

// v6.02c (18-oct-2026, E4): sesión de la guía (encapsGuia.ts, GENERADO por gen_encaps_guia.js) SOLO si la fila viva cuadra con ella (mismo dia y
// código) → runners de BANCO_PROPIO publicados en la app (public/encaps/bp) en vez del banco genérico de QX, y el PRE-TEST DE ARRANQUE del
// D1 + D2 (v6.06: lun 2 / mar 3-nov; v6.05: lun 26 / mar 27-oct; v6.03: mié 21 / jue 22-oct; v6.02: lun 19 / mar 20) (sustituye el banco del día: el horario no cambia). Las claves D{dia}:m_* no cambian (el daemon solo cuenta D{dia}:*).
export function sesionGuiaDe(day: StudyScheduleDay | null | undefined): EncapsSesionGuia | null {
  if (!day || day.modo !== 'MANTENIMIENTO') return null;
  const f = String(day.fecha || '').slice(0, 10);
  return sesionEncapsCuadra(f, day.dia, day.codigo ?? null) ? sesionEncapsDe(f) : null;
}
// v7.02h-A1 (lote A · chat de plan 13-dic): el registro de lo que tiene runner, como instrucción que Joseph puede seguir (el texto acordado; el mismo que la
//   guía de la hora, gen_encaps_guia.js › REG_1 / REG_2, y la nota del runner, gen_encaps_minisim.js › html)
const REGISTRO_CHAT_1 = 'el registro lo hace el chat ENCAPS con tus respuestas del chat; tú no descargas nada';
const REGISTRO_CHAT_2 = 'el registro (uno por test) lo hace el chat ENCAPS con tus respuestas del chat; tú no descargas nada';
// v7.02h-A4: ¿los post-tests de Theomed ya se auditaron contra los runners? Mientras no, HOY no ofrece el «Postest alternativo» (itemsMantenimiento)
const ENCAPS_POSTEST_THEOMED_AUDITADO: boolean = false;
/** v7.02h-A3 (lote A · chat de plan 13-dic): ¿la 16:15 de esta fila es un BANCO con runner, desde el 14-dic? Entonces banco y eval se registran SOLO por PC
 *  («Descargar .json» → chat ENCAPS → --registrar): el CIERRE DE SESIÓN no trae preguntas[] ni separa el REPASO de cifras, y el Cockpit contaría ese REPASO
 *  como ciego. Mismo criterio que el ítem m_log de itemsMantenimiento; la vista (EncapsPlanView) deja la tarjeta solo para sincronizar o exportar. */
/** revisión del lote A (R2-3): ¿el banco del carril del fin de semana de esa fecha ya tiene runner vivo? (su registro, solo por PC; la eval del carril, por CIERRE) */
export function carrilFindeConRunner(fecha: string): boolean {
  const ssP = sesionEncapsSabadoDe(fecha)?.principal;
  return !!ssP && estadoRunnerEncaps(ssP.f)?.estado !== 'anulado';
}
export function registroSoloPcEncaps(day: StudyScheduleDay | null | undefined): boolean {
  const ses = sesionGuiaDe(day);
  // revisión del lote A (APP-R1): + el MINI-SIM con runner (el CIERRE mini_sim no guarda las 25 preguntas; la guía y su runner ya dicen «solo por PC»)
  return !!day && (ses?.tipo === 'banco' || ses?.tipo === 'minisim') && !!ses.principal && String(day.fecha).slice(0, 10) >= '2026-12-14' && estadoRunnerEncaps(ses.principal.f)?.estado !== 'anulado';
}
/** v7.02e: ¿es la 16:15 que CORRIGE los pre-tests de arranque (gen_encaps_guia.js › guiaCorreccion)? Compara como texto: vale también con un encapsGuia.ts
 *  generado antes de la v7.02e (sin 'correccion' en el tipo) */
export function esCorreccion(s: EncapsSesionGuia | null | undefined): s is EncapsSesionGuia {
  return (s?.tipo as string | undefined) === 'correccion';
}
const runnerUrl = (r: EncapsRunnerRef | null | undefined): string | null => (r ? r.url || r.local : null);

// v6.00: rama MANTENIMIENTO (16:15-17:15) extraída de itemsForDay para reutilizarla en el CARRIL B de la intensiva (pseudo-fila).
function itemsMantenimiento(day: StudyScheduleDay, prev: StudyScheduleDay | null): PlanItem[] {
  const N = day.dia;
  const items: PlanItem[] = [];
  const area = ENCAPS_AREA_PREFIJO[((day.codigo || '').match(/^[IVX]+/) || [''])[0]];
  const ses = sesionGuiaDe(day); // v6.02c: runners del día (null fuera de F1 o si la fila no cuadra con la guía)
  // v7.02e (sáb 12-dic-2026 · stopgap, pendiente de decisión del chat de plan): la CORRECCIÓN de los pre-tests de arranque (sesión 'correccion', gen_encaps_guia.js
  //   › guiaCorreccion) sustituye al banco del día (que pasa a F2): los ítems son los pasos de su guía, en su orden y con sus minutos desde las 16:15 (eval ciega →
  //   correcciones → los JSON al chat ENCAPS → APEX). Sin esto, la vista HOY pintaba «BANCO DEL DÍA … runner por generar»
  if (esCorreccion(ses)) {
    const gC = guiaEncapsDe(String(day.fecha).slice(0, 10));
    if (gC) {
      const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      let t = 16 * 60 + 15;
      gC.pasos.forEach((p, i) => {
        const esEval = p.que.startsWith('EVAL ANCLADA');
        items.push({
          key: esEval ? `D${N}:m_eval` : `D${N}:m_corr:${i}`, kind: esEval ? 'eval' : 'material',
          label: esEval ? `🎯 ${p.que}` : p.que, detail: p.como,
          ...(p.enlace ? { url: p.enlace.url, source: /^obsidian:/.test(p.enlace.url) ? 'Obsidian' : 'Plan B · runner (BANCO_PROPIO)' } : {}),
          ...(esEval && ses.eval?.codigo && ses.eval.codigo !== 'MIX' ? { code: ses.eval.codigo } : {}),
          dur: p.min, hora: `${hh(t)}–${hh(t + p.min)}`,
        });
        t += p.min;
      });
      return items;
    }
  }
  if (day.tipo === 'mini_sim') {
    const rec = miniSimRecetaDe(day);
    const run = runnerUrl(ses?.principal);
    items.push({
      key: `D${N}:msim`, kind: 'sim',
      label: `🔥 MINI-SIMULACRO SEMANAL: 25Q mixtas cronometradas (${rec?.segPorQ ?? 72}s/Q)`,
      detail: `${rec ? `Receta v3: ${miniSimRecetaTexto(rec)} · modo examen estricto, sin pausa` : 'Mezcla de las 5 áreas ponderada por el pronóstico v3 · modo examen estricto, sin pausa'}${run ? ` · test ${ses?.principal?.f} (BANCO_PROPIO, clave verificada): te lo manda el chat ENCAPS como widget; al terminar, envía el mensaje que se escribe solo; la corrección, en el chat · plan B: el enlace del runner` : ''}`,
      url: run ?? SIM_VIRTUAL?.url, source: run ? 'Plan B · runner (BANCO_PROPIO)' : (SIM_VIRTUAL?.fuente || 'Simulacro'), dur: 30, hora: ses ? '16:17–16:47' : '16:15–16:45', // revisión del lote A (R2-2): sin runner, QX · Simulacros Virtuales (lo que dice la guía), no la App
    });
    items.push({
      key: `D${N}:msim_corr`, kind: 'eval',
      label: registroSoloPcEncaps(day) ? '📊 Corrección + registro: nota /25 en ▲ SIM; la ronda la registra el chat ENCAPS con tus respuestas del chat; tú no descargas nada' : '📊 Corrección + CIERRE DE SESIÓN tipo mini_sim (nota /25 → study_sim_scores + % ciego → study_progress)', // revisión del lote A: con runner, solo por PC
      detail: `Cada fallo: ¿área? ¿tipo knowledge/transfer/proceso (CONCEPTO·OLVIDO·CRONOLOGIA / CCSN·CONTEXTO / CAMBIO·TIEMPO·LECTURA)? → ${registroSoloPcEncaps(day) ? 'en su registro (lo hace el chat ENCAPS; el formulario CIERRE, hoy no)' : 'formulario al final de la cola (o gen_encaps_semana.js --cerrar)'} → override de la semana siguiente${rec ? ` · umbral ${rec.umbral}/25 · alerta <${rec.alerta}/25 dos mini-sims seguidos` : ''}`,
      dur: ses ? 28 : 30, hora: ses ? '16:47–17:15' : '16:45–17:15',
    });
    return items;
  }
  const se = subEjeDe(day);
  const secCL = (day.temas_secundarios || []).find(s => (s as { rol?: string }).rol === 'cola_larga') || (day.temas_secundarios || [])[0];
  const ev = evalAncladaDe(day, prev);
  const pre = ses?.tipo === 'pretest' ? ses.pretest : null;
  // v6.09b (lote 1-bis G): minutos de la eval y de la corrección del pre-test = los de su guía (mié 18-nov: 8′ + 17′; el mar 17, ya en curso, 10′ + 15′)
  const gPre = pre ? guiaEncapsDe(String(day.fecha).slice(0, 10)) : null;
  const minEvalPre = gPre?.pasos.find((p) => p.que.startsWith('EVAL ANCLADA'))?.min ?? 10;
  const minCorrPre = gPre?.pasos.find((p) => p.que.startsWith('Corrección del pre-test'))?.min ?? 15;
  const hhPre = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const iniPre = 16 * 60 + 17 + minEvalPre; // fin de la eval = inicio del pre-test (16:17 + eval)
  const evBloq = ses?.eval ? evalBloqueadaEncaps(ses.eval.f) : null; // v7.02g (punto 3): BLOQUEADA hasta registrar su runner previo
  const runEval = evBloq ? null : runnerUrl(ses?.eval);
  // v7.02f (revisión 2): una eval ANULADA en DATA/ENCAPS/_runners_estado.json (eval_2026-12-09 · eval_2026-12-10) no se hace: sin ítem m_eval (su guía dice «ANULADA»)
  const evAnulada = estadoRunnerEncaps(`eval_${String(day.fecha).slice(0, 10)}`)?.estado === 'anulado';
  if (!evAnulada) items.push({
    key: `D${N}:m_eval`, kind: 'eval',
    label: evBloq ? `⛔ ${ev.label} · BLOQUEADA` : ev.label,
    // v6.11 (lun 23-nov, chat ENCAPS · pendiente 23.2): con el pre-test detrás, la eval va SIN «Terminar y corregir» ni soluciones y se corrige después del
    //   pre-test (la guía de la hora: eval 6′ · corrección 19′ con la de la eval)
    detail: `${evBloq ? `BLOQUEADA hasta que ${evBloq.previo.join(' + ')} esté registrado y en «hechos»${evBloq.n ? ` (re-testea ${evBloq.n} de sus preguntas)` : ''}: el chat ENCAPS no te la manda antes; no mires su solución · ` : ''}${pre ? 'Hoy hay pre-test: respóndela sin mirar soluciones y pasa al pre-test; el chat ENCAPS la corrige después de él · ' : ''}${pre ? ev.detail.replace(' + corrección', '') : ev.detail}${runEval ? ` · test ${ses?.eval?.f} (5Q, 72 s/Q): te lo manda el chat ENCAPS como widget; al terminar, envía el mensaje que se escribe solo; la corrección, en el chat · plan B: el enlace del runner` : ''}`,
    code: ev.codigo !== 'MIX' ? ev.codigo : undefined,
    ...(runEval ? { url: runEval, source: 'Plan B · runner (BANCO_PROPIO)' } : {}),
    dur: ses ? (pre ? minEvalPre : 8) : 15, hora: ses ? (pre ? `16:17–${hhPre(iniPre)}` : '16:17–16:25') : '16:15–16:30',
  });
  if (pre && ses) {
    // v6.02c: el pre-test de arranque SUSTITUYE el banco del día (y su secundario de cola larga, que entra en el mini-sim del viernes)
    items.push({
      key: `D${N}:m_banco`, kind: 'sim',
      label: `🧪 PRE-TEST DE ARRANQUE parte ${pre.parte}/${pre.de}: ${pre.n}Q CIEGAS (${pre.codigos.join(' · ')}) · modo examen 72 s/Q`,
      detail: `Sustituye el banco del día (${day.codigo} · ${se?.key || ''}); ítems REALES con clave oficial 2024-2A / 2025-1A / 2025-2 · sin material ni pausa · te lo manda el chat ENCAPS como widget, sin claves; al terminar, envía el mensaje que se escribe solo · confianza 1-3 obligatoria = LÍNEA BASE ciega por crítico · pídeselo al chat solo al salir de la eval · luego ${minCorrPre}′ de corrección, en el chat (también la de la eval) · plan B: el enlace del runner`,
      url: runnerUrl(ses.principal), source: 'BANCO_PROPIO · pre-test de arranque', code: day.codigo, dur: 24, hora: `${hhPre(iniPre)}–${hhPre(iniPre + 24)}`,
    });
  } else {
    const runBanco = runnerUrl(ses?.principal);
    // v7.01j (revisión): App Banqueo de QX vetada para el área del principal (guía de la hora: ses.vetoApp) → el relleno y el plan B salen de su sustituto, que es
    //   REPASO (fuera de n y del % ciego); nunca la App ni el «Postest alternativo» de Theomed (sin auditar)
    const veto = ses?.vetoApp;
    // v7.02h (chat de plan 13-dic, decisión (a)): con el sustituto aún reservado (sus PosTest van a ciegas en su banqueo: guía › vetoApp.sinRelleno), SIN relleno
    const sinRel = !!(veto as { sinRelleno?: boolean } | undefined)?.sinRelleno;
    items.push({
      key: `D${N}:m_banco`, kind: 'theomed',
      label: `🎯 BANCO DEL DÍA: ${day.codigo} — ${subtemaCiego(day.subtema)} (${ses?.principal ? `${ses.principal.n}Q con el secundario` : secCL ? '16-20Q' : '20-25Q'} ${veto ? (sinRel ? 'ciegas, sin relleno' : 'ciegas; el relleno, REPASO') : 'ciegas'})`,
      detail: `Prioridad ${day.prioridad || 'MEDIA'}${se ? ` · sub-eje ${se.n}/${se.total} (sesión ${se.instancia}/${se.de} del código)` : ''} · ~50% viñeta / 50% recall de cifras · ${runBanco ? 'confianza en cada ítem; la corrección, en el chat al enviar' : 'pregunta-por-pregunta con corrección inmediata'} · pronóstico v3${runBanco ? ` · test ${ses?.principal?.f}: te lo manda el chat ENCAPS como widget; al terminar, envía el mensaje que se escribe solo; la corrección, en el chat (plan B: el enlace del runner)` : veto ? ` · test por generar (plan B: ${veto.sustituto} = REPASO, fuera de n; la App Banqueo de QX, no para ${veto.area})` : ses ? ' · test por generar (plan B: DR LOPEZ · PosTest del área, con el «sáltate» de la guía de la hora; la App Banqueo de QX, no)' : ` · fuente: ${FUENTE_REAL_F2}`}${veto && sinRel ? ` · hoy SIN relleno: las del test y para (${veto.sustituto.replace(/,.*$/, '')}: reservados para su banqueo a ciegas); los minutos que sobran, al material / a releer tus dudosas; la App Banqueo de QX, no para ${veto.area}: ${veto.motivo}` : veto ? ` · 20Q en 30′ (90 s/Q): las que el test no traiga, de ${veto.sustituto}, mismo tema = REPASO, fuera de n (la guía de la hora dice cuántas); la App Banqueo de QX, no para ${veto.area}: ${veto.motivo}` : ses ? ' · 20Q en 30′ (90 s/Q): las que el test no traiga, de DR LOPEZ · PosTest del área, mismo tema, con su «sáltate» (la guía de la hora dice cuántas; la App Banqueo de QX, no)' : ''}`,
      url: runBanco ?? (veto ? veto.url : null), source: runBanco ? 'Plan B · runner (BANCO_PROPIO)' : veto ? `${veto.sustituto} (REPASO)` : FUENTE_SIN_RUNNER, code: day.codigo, // revisión del lote A (APP-R7): sin botón a la App
      dur: ses ? (sinRel ? 24 : 30) : (secCL ? 32 : 40), hora: ses ? (sinRel ? '16:25–16:49' : '16:25–16:55') : (secCL ? '16:30–17:02' : '16:30–17:10'), // revisión del lote A: sin relleno, 16Q = 24′
    });
    if (secCL) {
      items.push({
        key: `D${N}:m_sec`, kind: 'theomed',
        label: `▶ SECUNDARIO (cola larga): ${secCL.codigo} — ${subtemaCiego(secCL.subtema)} (${(secCL as { q?: string }).q || '4-5Q'})`,
        detail: `Código fuera de la rotación principal (≈30 pp del vector v3 repartidos en 17 códigos) · ${ses ? '5Q ciegas en 8′ (90 s/Q)' : '4-5Q ciegas'} dentro de la misma hora${runBanco ? ' · las últimas del mismo test' : ''}${ses ? ' · si trae menos de 5, las que falten de DR LOPEZ · PosTest del área, con su «sáltate» (la guía de la hora dice cuántas)' : ' · fuente: DR LOPEZ · PosTest del área, mismo tema, con su «sáltate» (la App Banqueo de QX, no)'}`,
        url: runBanco ?? (veto ? veto.url : null), source: runBanco ? 'Plan B · runner (BANCO_PROPIO)' : FUENTE_SIN_RUNNER, code: secCL.codigo, dur: 8, hora: ses ? (sinRel ? '16:49–16:57' : '16:55–17:03') : '17:02–17:10', // revisión del lote A (APP-R7): sin botón a la App
      });
    }
  }
  // v7.02h-A4 (lote A · chat de plan 13-dic): los post-tests de Theomed NO están auditados contra los runners de BANCO_PROPIO (los de las mañanas se cruzan a
  //   posteriori, tras enviarlos): hasta que lo estén, HOY no ofrece el «Postest alternativo» (ENCAPS_POSTEST_THEOMED_AUDITADO, arriba)
  if (ENCAPS_POSTEST_THEOMED_AUDITADO && !pre && !ses?.vetoApp) (area ? (ENCAPS_POSTESTS[area] || []).slice(0, 1) : []).forEach((q, i) => { // v7.01j: con la App vetada, tampoco el Postest de Theomed (sin auditar)
    items.push({
      key: `D${N}:m_postest:${i}`, kind: 'theomed',
      label: `🎯 Postest alternativo: ${q.label}`,
      detail: 'Si el banco principal se agota para este tema (preguntas reales de academia, con su clave)',
      url: q.url, source: q.fuente, code: day.codigo,
    });
  });
  items.push(pre ? {
    key: `D${N}:m_log`, kind: 'material',
    label: '📝 REGISTRO del pre-test y de la eval: el registro (uno por test) lo hace el chat ENCAPS con tus respuestas del chat; tú no descargas nada · tarjetas: las saca el chat ENCAPS de tus fallos',
    detail: 'Las 2 rondas se reparten por código (pre-test: n = 5 por crítico; eval: ≥2 fallos de un código = CALIENTE). Hoy NO uses el formulario CIERRE DE SESIÓN: guardaría las 20Q como MIX · las tarjetas (APEX) y la nota Obsidian del código fallado, las saca el chat ENCAPS de tus fallos',
    dur: 9, hora: '17:06–17:15',
  } : ses?.principal && String(day.fecha).slice(0, 10) >= '2026-12-14' && estadoRunnerEncaps(ses.principal.f)?.estado !== 'anulado' ? {
    // v7.02g (3.ª revisión): con runner, desde el 14-dic, SOLO por PC: el CIERRE no trae las preguntas y no separa el REPASO de cifras (gen_encaps_semana --pull lo rechaza)
    // v7.02h (lote A · chat de plan 13-dic) · A1: la instrucción que Joseph puede seguir (no el comando a secas) · A2: la eval sin runner todavía, por PC cuando
    //   salga (nunca por CIERRE: no trae preguntas[] y la vista lo oculta los días con runner, A3) · B1: con la eval BLOQUEADA, solo el banco y el aviso DELANTE.
    //   Empieza siempre por «📝 REGISTRO: banco» (el carril B 16:15 lo conserva así, itemsCarrilB)
    key: `D${N}:m_log`, kind: 'material',
    label: evBloq
      ? `📝 REGISTRO: banco, y la eval NO (sigue BLOQUEADA) · ${REGISTRO_CHAT_1} · tarjetas: las saca el chat ENCAPS de tus fallos`
      : `📝 REGISTRO: banco${ses.eval && !evAnulada ? ' y eval' : ''} · ${ses.eval && !evAnulada ? REGISTRO_CHAT_2 : REGISTRO_CHAT_1}${ses.eval || evAnulada ? '' : ' · la eval, cuando salga, la registra igual el chat ENCAPS'} · tarjetas: las saca el chat ENCAPS de tus fallos`,
    detail: `${evBloq && ses.eval ? `La eval ${ses.eval.f} sigue BLOQUEADA hasta registrar ${evBloq.previo.join(' + ')}: ni su registro ni el CIERRE · ` : ''}El CIERRE DE SESIÓN no trae las preguntas y no separa el REPASO de cifras: hoy no se usa (abajo solo sincroniza o exporta) · el chat ENCAPS corre node DATA/_scripts/gen_encaps_minisim.js --registrar "<export.json>" --append, uno por JSON · las tarjetas (APEX) y la nota Obsidian del código fallado, las saca el chat ENCAPS de tus fallos`,
    dur: 5, hora: '17:10–17:15',
  } : {
    key: `D${N}:m_log`, kind: 'material',
    label: '📝 CIERRE DE SESIÓN (formulario al final de la cola → study_progress) · tarjetas: las saca el chat ENCAPS de tus fallos',
    detail: `n · seguras · dudosas · fallos por subtipo · t medio → % ciego = correctas Y seguras ÷ n (fuente app:cierre) · equivale a ENCAPS|banco_dia|${day.fecha}|${day.codigo}|n=..|seg=..|dud=..|CONCEPTO:..|t=.. · las tarjetas (APEX) y la nota Obsidian ENCAPS, las saca el chat ENCAPS de tus fallos${ses?.principal ? ' · o, si el test fue en el chat, el registro lo hace el chat ENCAPS con tus respuestas del chat (UNA sola vía, nunca las dos)' : ''}`,
    dur: 5, hora: '17:10–17:15',
  });
  return items;
}

// ── Enumera los items chequeables de un día (debe coincidir con el daemon) ──
// `prev` = sesión anterior del plan (dia − 1): define la EVAL ANCLADA del día (código de ayer / fallos del mini-sim / arranque).
function itemsBase(day: StudyScheduleDay, focusByCode: Record<string, number>, prev: StudyScheduleDay | null, metrics: StudyMetrics | null): PlanItem[] {
  const N = day.dia;
  const items: PlanItem[] = [];
  const pad = (n: number) => String(n).padStart(2, '0');

  // ── v5.14 (19-sep) · FASE INTENSIVA 2027-I (modo='INTENSIVO', feb-2027 → D-1): ENCAPS vuelve a bloque principal ──
  // Renderiza lo que siembra gen_encaps_intensivo_2027.js: extra.loop (8 segmentos lun-jue) · extra.sim (viernes, /100) ·
  // extra.repaso (D-1/D-3/D-7) · extra.drill_cifras · extra.sub_eje / critico_v3 / instancia · temas_secundarios (paraguas / cola larga).
  // ⚠ Las horas de extra.loop son las heredadas del loop USMLE v5.6 (extra.nota_horas); se confirman en la reestructuración de febrero.
  if (day.modo === 'INTENSIVO') {
    const ex = (day.extra || {}) as Record<string, unknown>;
    const sim = simIntensivoDe(day);
    const rep = repasoIntensivoDe(day);
    const repTxt = rep.length ? rep.map(r => `${r.key} ${r.codigo}`).join(' · ') : 'sin códigos previos aún';
    // v6.00: la fila ya no trae extra.dias_a_examen (era estático): se calcula contra study_metrics.extra.exam_date desde la fecha de la fila
    const diasAExamen = metrics ? diasAExamenDe(metrics, day.fecha) : (Number.isFinite(Number(ex.dias_a_examen)) ? Number(ex.dias_a_examen) : null);
    const sufijo = diasAExamen != null ? ` · faltan ${diasAExamen} d` : '';
    const banco = BANCO_SIN_APP; // revisión del lote A (R2-2): antes ENCAPS_BANCOS[0] (App Banqueo, vetada)
    if (sim) {
      const titulo = sim.tipo === 'pretest' ? '🔥 PRE-TEST 2026-II' : sim.tipo === 'dress_rehearsal' ? '🔥 DRESS REHEARSAL (D-2)' : '🔥 SIMULACRO COMPLETO';
      items.push({
        key: `D${N}:i_sim`, kind: 'sim',
        label: `${titulo}: ${sim.n}Q cronometradas (${sim.segPorQ}s/Q) · ${sim.label}`,
        detail: [
          sim.fuente ? `Fuente: ${sim.fuente}` : null, sim.clave ? `clave ${sim.clave}` : null, sim.doc ? `doc ${sim.doc}` : null,
          'modo examen estricto: sin pausa, sin material, confianza 1-3 por ítem',
          sim.tipo === 'dress_rehearsal' ? 'a la hora real del examen · ropa, comida y traslado simulados' : null,
        ].filter(Boolean).join(' · ') + sufijo,
        url: sim.url || banco?.url, source: sim.fuente ? sim.fuente.split(' · ')[0] : (banco?.fuente || 'Banco'),
        dur: Math.round(sim.n * sim.segPorQ / 60),
      });
      // v6.07 (fix rev. e5fd4bd #3/#4): hora y duración = la franja de la corrección en el Home y en el Horario (encapsFranjasF2.franjaCorrSimDe):
      //   07:15 → 09:30-12:00 (150′: corrección + cierre 09:30-11:00 + los 2 códigos peores 11:00-12:00) · 11:00 → 16:15-17:15 (60′) o, con el 16:15
      //   del carril B, 18:00-18:45 (45′); antes 60′ siempre y sin hora
      const cb = !!carrilBDe(day);
      const fc = franjaCorrSimDe(sim.hora, cb);
      items.push({
        key: `D${N}:i_sim_corr`, kind: 'eval',
        label: `📊 Corrección + CIERRE tipo ${tipoRondaDe(day)} (nota /${sim.n} → study_sim_scores sim_n = ${sim.simN} · % ciego → study_progress)`,
        detail: `${sim.correccion || 'corrección por código v3 y por formato (viñeta / viñeta+cifra / directa / cifra)'} · umbral ≥${sim.umbral}/100 · alerta <${sim.alerta}/100${sim.registro ? ` · ${sim.registro}` : ''} · cada fallo → subtipo (knowledge/transfer/proceso) → _registro_resoluciones.json${sim.tipo === 'dress_rehearsal' ? ' → hoja de errores del D-1' : fc.peoresDesde ? ` · ${fc.peoresDesde}-${fc.fin}: los 2 códigos peores (banco de esos 2 códigos)` : ' + los 2 códigos peores'}`,
        dur: fc.min, hora: `${fc.ini}–${fc.fin}`,
      });
      // v6.07 (fix rev. e5fd4bd #5): CIERRE SEMANAL el día de SIM / pre-test que cierra la semana (el viernes), con la hora del Home y del Horario
      //   (encapsFranjasF2.franjaCierreSemanalDe: 18:00-18:45 · 18:45-19:00 tras la corrección de las 18:00); antes solo existía en el Home
      if (sim.tipo !== 'dress_rehearsal' && day.fecha && /^\d{4}-\d{2}-\d{2}$/.test(day.fecha) && ultimoHabilDeSemana(day.fecha)) {
        const fcs = franjaCierreSemanalDe(sim.hora, cb);
        items.push({
          key: `D${N}:i_semana`, kind: 'eval',
          // v6.10t (auditoría c19 · vetadas-cortes #14): las 2 órdenes enteras (gen_encaps_semana.js con --pull solo hace el pull: --semana va en otra llamada;
          //   sin fecha, la semana de hoy); antes «--pull → --semana», que tal como se veía no se podía pegar
          label: '📈 CIERRE SEMANAL del ENCAPS: node DATA/_scripts/gen_encaps_semana.js --pull → node DATA/_scripts/gen_encaps_semana.js --semana',
          detail: '--pull trae las rondas de la semana de la app (study_progress, fuente app:cierre) al registro v3 sin duplicar; --semana: % ciego por código vs vector v3, temas calientes y alerta de mini-sims → TRACKING_ERRORES/SEMANAS/semana_<lunes>.md, para la revisión del sábado · hoy no hay EVAL 20Q: la evaluación del día es el simulacro',
          dur: fcs.min, hora: `${fcs.ini}–${fcs.fin}`,
        });
      }
      return items;
    }
    if (day.tipo === 'senales') {
      items.push({
        key: `D${N}:i_senales`, kind: 'material',
        label: `📡 ${day.subtema || 'RE-SCAN DE SEÑALES 2027-I'}`,
        detail: `Actualizar ${String(ex.doc || 'SENALES_2027-I.md')} y los pesos del vector v3 (y el condicional de IV) antes del pre-test del viernes${sufijo}`,
        dur: 120,
      });
      items.push({
        key: `D${N}:i_log`, kind: 'eval',
        label: '📝 CIERRE: pesos v3 revisados + lista de RM/NTS nuevas → Anki ENCAPS::Cifras',
        detail: 'Sin banco nuevo hoy; las señales alimentan el núcleo S2-S9 (barrido de críticos; tras el pre-test, por índice de brecha)', dur: 15, // v6.00: S2-S9 (antes semanas 2-5)
      });
      return items;
    }
    if (day.tipo === 'medio_dia') {
      items.push({
        key: `D${N}:i_cifras`, kind: 'material',
        label: '🧠 D-1 · MEDIO DÍA: 30 min de cifras (Anki ENCAPS::Cifras + CIFRAS_CRITICAS_2027-I.md)',
        detail: String(ex.regla || 'doctrina del sprint 2026-II: D-1 medio día, cero preguntas nuevas'), dur: 30,
      });
      items.push({
        key: `D${N}:i_hoja`, kind: 'eval',
        label: '📋 Hoja de errores del dress rehearsal (solo lectura) · logística del examen · dormir 7 h',
        detail: `Sin material nuevo · sin banco${sufijo}`, dur: 30,
      });
      return items;
    }
    if (day.tipo === 'repaso_final') {
      items.push({
        key: `D${N}:i_registro`, kind: 'eval',
        label: '🔁 REPASO FINAL · re-test de las MISMAS preguntas reales que fallaste (registro: CCSN · CONCEPTO · OLVIDO), sin la clave a la vista',
        detail: `Repaso multi-temporal: ${repTxt} · las preguntas salen del registro (_registro_resoluciones.json) y de los tests y simulacros ya hechos; lo que no recuerdes, recall en blanco de la regla contrastado con la norma · sin material nuevo${sufijo}`, dur: 90,
      });
      items.push({
        key: `D${N}:i_cifras`, kind: 'material',
        label: '🧠 Drill de cifras: CIFRAS_CRITICAS_2027-I.md + Anki ENCAPS::Cifras',
        detail: 'Recall directo de cifras de los 8 críticos v3 (I-3 · V-2 · II-3 · III-5 · I-4 · II-5 · II-4 · IV-1/2)', dur: 30,
      });
      items.push({
        key: `D${N}:i_mapas`, kind: 'material',
        label: '🗺 Mapas en blanco de los 8 críticos v3 (uno por hoja, sin mirar)',
        detail: 'Cada hueco del mapa → tarjeta esa tarde', dur: 60,
      });
      items.push({
        key: `D${N}:i_log`, kind: 'eval',
        label: '📝 CIERRE DE SESIÓN tipo repaso (formulario al final de la cola → study_progress)',
        detail: 'n · seguras · dudosas · fallos por subtipo · t medio → % ciego (fuente app:cierre)', dur: 10,
      });
      return items;
    }
    // ── loop de 8 segmentos (lun-jue): calentamiento · barrido de críticos · rebotes / watch-list ──
    const loop = loopDe(day);
    const se = typeof ex.sub_eje === 'string' && ex.sub_eje ? String(ex.sub_eje) : '';
    const cv3 = typeof ex.critico_v3 === 'string' ? String(ex.critico_v3) : '';
    const inst = Number(ex.instancia || 0);
    const drill = typeof ex.drill_cifras === 'string' ? String(ex.drill_cifras) : '';
    const secs = (day.temas_secundarios || []) as { codigo: string; subtema?: string; rol?: string; q?: string }[];
    const paraguas = secs.filter(x => x.rol === 'paraguas');
    const colaLarga = secs.filter(x => x.rol !== 'paraguas');
    const temaTxt = `${day.codigo || ''} — ${subtemaCiego(day.subtema)}`.trim(); // v6.10p (c18 #11): PRE-TEST 10Q CIEGAS y DEEP PRIME van en el mismo evento: sin las cifras-respuesta
    const horaDe = (h: string, min: number) => {
      const m = /^(\d{1,2}):(\d{2})$/.exec(h);
      if (!m) return undefined;
      let hh = Number(m[1]), mm = Number(m[2]) + min; hh += Math.floor(mm / 60); mm %= 60;
      return `${h}–${pad(hh)}:${pad(mm)}`;
    };
    const kindDe = (seg: string): PlanItem['kind'] => {
      const t = seg.toLowerCase();
      if (/deep prime|consolidaci/.test(t)) return 'theomed';
      if (/pre-test|evaluaci|repaso/.test(t)) return 'eval';
      return 'material';
    };
    if (!loop.length) {
      items.push({
        key: `D${N}:i_banco`, kind: 'theomed', label: `🎯 ${temaTxt} (loop intensivo sin segmentos en extra.loop)`,
        detail: `Prioridad ${day.prioridad || 'CRITICA'}${sufijo}`, url: banco?.url, source: banco?.fuente || 'Banco', code: day.codigo, dur: 60,
      });
    }
    loop.forEach((sg, i) => {
      const kind = kindDe(sg.seg);
      const t = sg.seg.toLowerCase();
      let label = sg.seg, detail: string | undefined;
      if (/repaso/.test(t)) { detail = `Códigos: ${repTxt}${typeof ex.repaso_registro === 'string' ? ` · ${ex.repaso_registro}` : ''} · re-test de las MISMAS preguntas reales que fallaste esos días (registro y tests), sin la clave a la vista; lo que no recuerdes, recall en blanco de la regla contrastado con la norma`; }
      else if (/pre-test/.test(t)) { label = `🎯 ${sg.seg} · ${day.codigo || ''}`; detail = `10Q ciegas de ${temaTxt} · sin clave hasta responder · registro como pretest del día · fuente: ${FUENTE_REAL_F2}`; }
      else if (/deep prime/.test(t)) {
        label = `🔥 DEEP PRIME: ${temaTxt}`;
        detail = [
          `Prioridad ${day.prioridad || 'CRITICA'}`, cv3 ? `crítico v3 ${cv3}` : null, se ? `sub-eje ${se}` : null, inst ? `pasada/instancia ${inst}` : null,
          drill || null, paraguas.length ? `paraguas: ${paraguas.map(p => p.codigo).join(' + ')}` : null,
        ].filter(Boolean).join(' · ') + sufijo;
      }
      else if (/consolidaci/.test(t)) { label = `🎯 ${sg.seg} · ${day.codigo || ''}`; detail = `60 % ${day.codigo || 'hoy'} · 40 % previos (${repTxt}) · pregunta-por-pregunta con corrección inmediata · fuente: ${FUENTE_REAL_F2}`; }
      // v6.10i: el BANQUEO de la mañana 21/21 (mar 5-ene: «BANQUEO 50Q · mezcla del vector … evaluación modo examen») no es la EVALUACIÓN 20Q del loop:
      //   detalle propio con sus fuentes (las de la guía del Home)
      else if (/banqueo \d+q/.test(t)) { const nq = (/banqueo (\d+)q/.exec(t) || [])[1]; detail = `${nq}Q de mezcla del vector (los 8 críticos primero) · 72 s/Q, modo examen, confianza en cada una · fuentes: DR LOPEZ post-tests y QX banqueo F2 de varias áreas (preguntas reales, con su clave) · CIERRE DE SESIÓN al final de la cola → study_progress`; }
      // v6.10i: la regla corta primero (10 nuevas + 10 en re-test) y la fuente larga al final (el Calendar corta el texto)
      else if (/evaluaci/.test(t)) { detail = `Eval modo examen (${day.codigo || 'MIX'}) · 72 s/Q · 10 nuevas del sub-eje del día + 10 de hace 7-21 días en re-test (las MISMAS preguntas reales que fallaste, sin la clave) · CIERRE DE SESIÓN al final de la cola → study_progress · fuente de las 10 nuevas: ${FUENTE_REAL_F2}`; }
      else if (/cierre/.test(t)) { detail = 'Cada fallo: ¿área? ¿tipo knowledge/transfer/proceso (CONCEPTO·OLVIDO·CRONOLOGIA / CCSN·CONTEXTO / CAMBIO·TIEMPO·LECTURA)?'; }
      items.push({
        key: `D${N}:i_loop:${i}`, kind, label, detail,
        url: kind === 'theomed' ? banco?.url : undefined, source: kind === 'theomed' ? (banco?.fuente || 'Banco') : undefined,
        code: kind === 'theomed' || /pre-test|evaluaci/.test(t) ? day.codigo : undefined,
        dur: sg.min || undefined, hora: horaDe(sg.h, sg.min),
      });
      // Los secundarios (cola larga / watch-list) van dentro de la consolidación 30Q.
      if (/consolidaci/.test(t)) {
        colaLarga.forEach((c, j) => items.push({
          key: `D${N}:i_sec:${j}`, kind: 'theomed',
          label: `▶ SECUNDARIO (${c.rol || 'cola_larga'}): ${c.codigo} — ${subtemaCiego(c.subtema)} (${c.q || '5-6Q'})`,
          detail: 'Código fuera de la rotación principal · ciegas dentro del bloque de consolidación',
          url: banco?.url, source: banco?.fuente || 'Banco', code: c.codigo, dur: 8,
        }));
      }
    });
    return items;
  }

  // ── v6 · RÉGIMEN MANTENIMIENTO 2027-I (v5.20: mié 7-oct-2026 → mar 16-feb-2027, 92 días): 1h/día 16:15-17:15 ──
  // Cola COMPACTA de banqueo puro; nada de videos/theomed/fichas largas. El deep work de la
  // mañana ahora es del USMLE Step 1. v6.00: el mantenimiento termina el mié 30-dic (dia 60); del lun 4-ene la intensiva lleva estas filas
  // 61-92 (v5.20) en su CARRIL B 16:15 (itemsCarrilB reutiliza esta rama). Histórico v5.20: intensiva mar 23-feb → mar 9-mar, examen mié 10-mar.
  if (day.modo === 'MANTENIMIENTO') return itemsMantenimiento(day, prev); // v6.00: rama extraída (la reutiliza el carril B 16:15)

  let ph = 9, pm = 0; // NÚCLEO DEEP PRIME arranca 09:00 (los videos se reparten ahí)
  (day.videos || []).forEach((v, i) => {
    const dur = v.duracion_min ?? v.dur;
    const live = !!v.url;
    const locked = !live || v.estado === 'bloqueado' || v.available === false
      || !!(v.unlock && day.fecha && v.unlock > day.fecha);
    const s = `${pad(ph)}:${pad(pm)}`;
    let em = pm + (dur ?? 20), eh = ph + Math.floor(em / 60); em %= 60;
    const hora = `${s}–${pad(eh)}:${pad(em)}`;
    ph = eh; pm = em;
    items.push({
      key: `D${N}:video:${i}`, kind: 'video',
      label: v.titulo || `Video ${i + 1}`,
      detail: [v.code, dur ? `${dur}min` : null, v.prio].filter(Boolean).join(' · '),
      url: v.url, slides: v.slides, locked, unlock: v.unlock, estado: v.estado,
      source: live ? 'QX videoclase' : 'QX — no liberado',
      code: v.code, focusDia: v.code ? focusByCode[v.code] : undefined, dur, hora,
      fallbackUrl: (locked && v.code) ? DRIVE_FALLBACK_2026_1[v.code]?.url : undefined,
      fallbackLabel: (locked && v.code) ? DRIVE_FALLBACK_2026_1[v.code]?.label : undefined,
    });
  });
  // helper: asigna franja horaria continuando el reloj donde terminaron los videos
  const slot = (mins: number) => {
    const s = `${pad(ph)}:${pad(pm)}`;
    let em = pm + mins, eh = ph + Math.floor(em / 60); em %= 60;
    const h = `${s}–${pad(eh)}:${pad(em)}`;
    ph = eh; pm = em;
    return h;
  };
  // VIDEO alternativo Google Drive (DR LOPEZ áreas I/II/III · GALENO áreas IV/V) → "Cola QX de hoy":
  // 2ª opción a QX para CADA tema (y respaldo principal en los temas sin video QX). Theomed NO aloja
  // videos de clase por tema (verificado: carpetas=PDF, sesiones=PPT/PDF + post-tests, sin Vimeo/YouTube).
  if (day.codigo && day.tipo === 'deep_prime') {
    // ── ⚡ ENFOQUE PREGUNTAS-PRIMERO (Joseph 16-jul · recta final 17-jul→5-ago) ──
    // El método vira a RESOLVER PREGUNTAS + mapas conceptuales. Los videos LARGOS pasan a OPCIONAL
    // (solo si sobra tiempo tras las preguntas). Se mide por % ciego, no por videos vistos.
    items.push({
      key: `D${N}:metodo`, kind: 'material',
      label: '⚡ MÉTODO: BANQUEO + MAPAS CONCEPTUALES (los videos generales quedan FUERA del plan diario)',
      detail: 'Recta final (Palmerton): resuelve PREGUNTAS ciegas primero (motor diario + postests/Kahoots Theomed + banco QX), luego revisa el MAPA CONCEPTUAL + resumen del tema. NO ver videos largos de inicio — están de referencia en la tarjeta de cobertura por si un tema no te cierra. Mídete por % ciego, no por videos vistos.',
      source: 'Método · banqueo + mapas',
    });
    const _areaBanco = ENCAPS_AREA_PREFIJO[(day.codigo.match(/^[IVX]+/) || [''])[0]];
    // 🎯 BANCOS DE PREGUNTAS — el centro del método: se banquea PRIMERO, el mapa se revisa después.
    ENCAPS_BANCOS.forEach((b, i) => {
      if (esAppBanqueo(b)) return; // revisión del lote A (R2-2): la App Banqueo de QX, vetada en todas las áreas (el índice de las claves no cambia)
      items.push({
        key: `D${N}:banco:${i}`, kind: 'theomed',
        label: `🎯 BANQUEO: ${b.label}`,
        detail: 'Resuelve preguntas CIEGAS del tema de hoy · luego revisa el mapa conceptual y recalibra (Palmerton)',
        url: b.url, source: b.fuente, dur: i === 0 ? 45 : 15, hora: slot(i === 0 ? 45 : 15),
      });
    });
    // POSTESTS del área con LINK DIRECTO (50 quizzes verificados 19-jul) = banco por tema
    (_areaBanco ? (ENCAPS_POSTESTS[_areaBanco] || []) : []).forEach((q, i) => {
      items.push({
        key: `D${N}:postest:${i}`, kind: 'theomed',
        label: `🎯 ${q.label}`,
        detail: 'Postest Theomed con link directo · banquea a ciegas y recalibra',
        url: q.url, source: q.fuente, dur: 12, hora: slot(12),
      });
    });
    // índice del área en Theomed (por si quiere navegar a la sesión completa)
    const _thBanco = _areaBanco ? ENCAPS_THEOMED_AREA[_areaBanco] : undefined;
    if (_thBanco) items.push({
      key: `D${N}:banco:area`, kind: 'theomed',
      label: `📂 Theomed ${_areaBanco} — índice del área (${_thBanco.n} recursos)`,
      detail: 'Sesiones, PPTs, postests y normas técnicas del área',
      url: _thBanco.url, source: 'Theomed área', dur: 10, hora: slot(10),
    });
    // 🗺️ PDF de mapas conceptuales del área + biblioteca QX de mapas (repaso de un vistazo)
    const _pdfMapas = _areaBanco ? ENCAPS_MAPAS_PDF[_areaBanco] : undefined;
    if (_pdfMapas) items.push({
      key: `D${N}:mapaspdf`, kind: 'material',
      label: `🗺️ ${_pdfMapas.label}`,
      detail: 'Compilado QX de mapas conceptuales del área — repasa el área entera de un vistazo tras banquear',
      url: _pdfMapas.url, source: _pdfMapas.fuente, dur: 15, hora: slot(15),
    });
    items.push({
      key: `D${N}:bibliotecaqx`, kind: 'material',
      label: `🗺️ ${ENCAPS_BIBLIOTECA_QX.label}`,
      detail: 'Biblioteca QX: sección de Mapas Conceptuales + fichas MINSA de Fundamentos Teóricos',
      url: ENCAPS_BIBLIOTECA_QX.url, source: ENCAPS_BIBLIOTECA_QX.fuente, dur: 10, hora: slot(10),
    });
    // Manual del área (consulta puntual, NO lectura lineal)
    const _man = _areaBanco ? ENCAPS_MANUALES_THEOMED[_areaBanco] : undefined;
    if (_man) items.push({
      key: `D${N}:manual`, kind: 'material',
      label: `📕 ${_man.label} (consulta puntual)`,
      detail: 'Solo para resolver una duda concreta tras banquear — NO leer lineal',
      url: _man.url, source: _man.fuente, dur: 5, hora: slot(5),
    });
    // ── FASE 2 · RESÚMENES/THEOPEPAS Theomed — PRIORIDAD sobre las sesiones en vivo (Joseph 10-jul) ──
    // Material ya digerido → agiliza incorporar conocimiento. Van ANTES del video largo/sesión en vivo;
    // el video grande queda de respaldo si sobra tiempo ese día. (La cola QX ya prioriza mapas conceptuales.)
    const _codesHoy = [day.codigo, ...((day.temas_secundarios || []).map(s => s.codigo))].filter(Boolean);
    _codesHoy.forEach(cod => {
      (ENCAPS_THEOMED_RESUMENES[cod] || []).forEach((r, i) => {
        items.push({
          key: `D${N}:resumen:${cod}:${i}`, kind: 'material',
          label: `⭐ RESUMEN Fase 2: ${r.label}`,
          detail: `${r.fuente} · ya digerido → VELO PRIMERO; la sesión en vivo es respaldo si te alcanza el tiempo`,
          url: r.url, source: r.fuente, dur: 10, hora: slot(10),
        });
      });
    });
    const areaV = ENCAPS_AREA_PREFIJO[(day.codigo.match(/^[IVX]+/) || [''])[0]];
    const vd = areaV ? ENCAPS_VIDEO_DRIVE[areaV] : undefined;
    if (vd) {
      const sinQX = (day.videos || []).filter(v => v.url).length === 0;
      items.push({
        key: `D${N}:vdrive`, kind: 'video', label: vd.label,
        detail: sinQX ? 'QX no tiene video de este tema → usa este' : `2ª opción · alternativa a QX (${vd.acad})`,
        url: vd.url, source: `Video Drive · ${vd.acad}`, dur: vd.min, hora: slot(vd.min),
      });
    }
    // 3ª opción: CLASES GRABADAS de Theomed por área (Vimeo: en vivo + asincrónicas, cada una con PDF)
    const tv = areaV ? ENCAPS_THEOMED_VIDEOS[areaV] : undefined;
    if (tv && tv.nVideos > 0) {
      items.push({
        key: `D${N}:thvideo`, kind: 'video',
        label: `🎥 Clases grabadas Theomed ${areaV} (${tv.nVideos} videos)`,
        detail: 'En vivo + asincrónicas (Vimeo) · cada una con su PDF · lista completa en 📚 Material',
        url: tv.envivoUrl || tv.asincUrl, source: 'Theomed grabado', dur: 30, hora: slot(30),
      });
    }
    // UBICACIÓN EXACTA del tema en el video grabado de Theomed: sesión + diapositiva → ~% del video.
    // Mapeado leyendo el "TEMARIO DE HOY" de los 29 PDFs asincrónicos (HOJA DE RUTA + PDF de sesión).
    const ts = ENCAPS_THEOMED_TEMA_SESION[day.codigo];
    if (ts) {
      const secUrl = ENCAPS_THEOMED_VIDEOS[ts.area]?.asincUrl || ts.slidesUrl;
      const otras = ts.otras && ts.otras.length ? ` · también en Ses ${ts.otras.map(o => o.sesion).join(', ')}` : '';
      items.push({
        key: `D${N}:thtema`, kind: 'video',
        label: `🎯 Theomed: este tema en Sesión ${ts.sesion} (${ts.area}) · ≈ diap. ${ts.slide}/${ts.nSlides} (~${ts.pct}% del video)`,
        detail: `Ubicación por índice de diapositivas (TEMARIO DE HOY del PDF de sesión)${otras} · slides: ${ts.slidesUrl}`,
        url: secUrl, source: 'Theomed grabado · ubicación exacta', dur: 25, hora: slot(25),
      });
    } else if (areaV && (ENCAPS_THEOMED_VIDEOS[areaV]?.nVideos ?? 0) > 0) {
      // Sub-tema no aislado en el índice del temario Theomed → está integrado en las clases del área.
      const tv = ENCAPS_THEOMED_VIDEOS[areaV];
      items.push({
        key: `D${N}:thtema`, kind: 'video',
        label: `🎯 Theomed ${areaV}: repásalo dentro de las clases grabadas del área`,
        detail: 'Este sub-tema no aparece aislado en el índice del temario — está integrado en las sesiones del área',
        url: tv.asincUrl || tv.envivoUrl, source: 'Theomed grabado · por área', dur: 25, hora: slot(25),
      });
    }
  }
  // Fichas técnicas MINSA de QxMedic (Biblioteca Fundamentos Teóricos) — MATERIAL QX, con hora
  const _fichas = day.codigo ? (ENCAPS_FICHAS_POR_TEMA[day.codigo] || []) : [];
  _fichas.forEach((f, i) => {
    items.push({
      key: `D${N}:qxficha:${i}`, kind: 'material',
      label: `📄 MINSA: ${f.titulo}`, detail: `Ficha QxMedic · ${f.min}min`,
      url: f.url, source: 'QX · Ficha MINSA', dur: f.min, hora: slot(f.min),
    });
  });
  // Carpetas Theomed del tema (PDFs/normas) — con hora
  (day.theomed || []).forEach((t, i) => {
    items.push({
      key: `D${N}:theomed:${i}`, kind: 'theomed',
      label: `Theomed: ${t.subtema || `bloque ${i + 1}`}`,
      detail: t.n_files ? `${t.n_files} archivos` : (t.tipo || undefined),
      url: t.url, source: 'Theomed', dur: 8, hora: slot(8),
    });
  });
  // Acceso Theomed por ÁREA (sesiones + PPTs + POSTESTS + repasos · incl. lo que libere por vueltas)
  const _area = day.codigo ? ENCAPS_AREA_PREFIJO[(day.codigo.match(/^[IVX]+/) || [''])[0]] : undefined;
  const _tarea = _area ? ENCAPS_THEOMED_AREA[_area] : undefined;
  if (_tarea) {
    items.push({
      key: `D${N}:tharea`, kind: 'theomed',
      label: `📂 Theomed ${_area} — sesiones + PPTs + POSTESTS + repasos`,
      detail: `${_tarea.n} recursos · incl. lo que libere por vueltas`,
      url: _tarea.url, source: 'Theomed área', dur: 20, hora: slot(20),
    });
  }
  // COMPENDIO DR LOPEZ del área (Google Drive · resumen completo) — material clave de repaso
  const _comp = _area ? ENCAPS_COMPENDIO[_area] : undefined;
  if (_comp) {
    items.push({
      key: `D${N}:compendio`, kind: 'material',
      label: `🎯 Compendio ${_area} (DR LOPEZ · resumen del área)`,
      detail: 'Google Drive · resumen completo del área para repaso', url: _comp,
      source: 'Compendio DR LOPEZ', dur: 20, hora: slot(20),
    });
  }
  // ── TEMAS SECUNDARIOS del día (front-load multi-tema: TODO el temario en ≤20 días, Pareto) ──
  // Cada tema adicional rinde su propio bloque: videos QX (ENCAPS_VIDEOS_POR_TEMA), ubicación Theomed,
  // fichas MINSA y compendio/Drive si es un área nueva. Su día-foco = este día → arranca su cadena de vueltas.
  const _areasHechas = new Set<string>();
  if (_area) _areasHechas.add(_area);
  (day.temas_secundarios || []).forEach((sec, si) => {
    const cod = sec.codigo;
    const areaS = ENCAPS_AREA_PREFIJO[(cod.match(/^[IVX]+/) || [''])[0]];
    items.push({
      key: `D${N}:sec${si}`, kind: 'material',
      label: `▶ TEMA ${cod} · ${subtemaCiego(sec.subtema)}`,
      detail: `Tema adicional del día (${sec.prioridad}) · cobertura Fase 1 · inicia su cadena de vueltas hoy`,
      source: 'Tema del día',
    });
    (ENCAPS_VIDEOS_POR_TEMA[cod] || []).forEach((v, i) => {
      const locked = !v.url;
      const vdur = v.dur ?? 20;
      items.push({
        key: `D${N}:sec${si}:video:${i}`, kind: 'video',
        label: v.titulo, detail: [v.code, v.dur ? `${v.dur}min` : null].filter(Boolean).join(' · '),
        url: v.url, slides: v.slides, locked,
        source: locked ? 'QX — no liberado' : 'QX videoclase',
        code: v.code, focusDia: focusByCode[cod], dur: vdur, hora: slot(vdur),
      });
    });
    const tss = ENCAPS_THEOMED_TEMA_SESION[cod];
    if (tss) {
      const secUrl = ENCAPS_THEOMED_VIDEOS[tss.area]?.asincUrl || tss.slidesUrl;
      items.push({
        key: `D${N}:sec${si}:thtema`, kind: 'video',
        label: `🎯 Theomed ${cod}: Sesión ${tss.sesion} · ≈ diap. ${tss.slide}/${tss.nSlides} (~${tss.pct}%)`,
        detail: 'Ubicación exacta en la clase grabada', url: secUrl,
        source: 'Theomed grabado · ubicación', dur: 20, hora: slot(20),
      });
    }
    (ENCAPS_FICHAS_POR_TEMA[cod] || []).forEach((f, i) => {
      items.push({
        key: `D${N}:sec${si}:ficha:${i}`, kind: 'material',
        label: `📄 MINSA: ${f.titulo}`, detail: `Ficha QxMedic · ${f.min}min`,
        url: f.url, source: 'QX · Ficha MINSA', dur: f.min, hora: slot(f.min),
      });
    });
    if (areaS && !_areasHechas.has(areaS)) {
      _areasHechas.add(areaS);
      const comp = ENCAPS_COMPENDIO[areaS];
      if (comp) items.push({
        key: `D${N}:sec${si}:comp`, kind: 'material',
        label: `🎯 Compendio ${areaS} (DR LOPEZ)`, detail: 'Resumen del área para repaso',
        url: comp, source: 'Compendio DR LOPEZ', dur: 20, hora: slot(20),
      });
      const vd2 = ENCAPS_VIDEO_DRIVE[areaS];
      if (vd2) items.push({
        key: `D${N}:sec${si}:vdrive`, kind: 'video',
        label: vd2.label, detail: `2ª opción de video (${vd2.acad})`,
        url: vd2.url, source: `Video Drive · ${vd2.acad}`, dur: vd2.min, hora: slot(vd2.min),
      });
    }
  });
  // ── DÍA DE REPASO (Fase 2/3: tras cubrir todo el temario, solo vueltas + preguntas + mapas) ──
  if (day.tipo === 'repaso') {
    items.push({
      key: `D${N}:banco`, kind: 'eval',
      label: '🎯 Banco de preguntas del día (retrieval activo)',
      detail: 'QX BanqueApp + Eval del Tema + simulacros cortos · prioriza lo más rentable y tus fallos',
      dur: 90, hora: slot(90),
    });
    items.push({
      key: `D${N}:mapas`, kind: 'material',
      label: '🧠 Mapas conceptuales + repaso espaciado',
      detail: 'Construye/repasa los mapas de los temas que caen hoy (ver "Repasos de hoy") · 2ª fase Theomed',
      dur: 60, hora: slot(60),
    });
    // 🎯 PRÁCTICA EXTRA (días de preguntas): arsenal completo Theomed + DR LOPEZ (más preguntas/día)
    PRACTICA_REPASO.forEach((pe, i) => {
      items.push({
        key: `D${N}:practica:${i}`, kind: pe.tipo === 'normativa' ? 'material' : 'eval',
        label: `🎯 ${pe.label}`, detail: 'Práctica extra · banco de preguntas / simulacros / kahoot',
        url: pe.url, source: 'Práctica extra', dur: pe.min, hora: slot(pe.min),
      });
    });
  }
  // Material complementario (norma/guía + banco + Drive) — clave para temas normativa; con hora
  (day.material_comp || []).forEach((m, i) => {
    const mm = m as { label?: string; url?: string | null; tipo?: string; min?: number };
    const mins = mm.min ?? 12;
    items.push({
      key: `D${N}:material:${i}`, kind: 'material',
      label: mm.label || `Material ${i + 1}`,
      detail: mm.tipo, url: mm.url ?? null,
      source: 'Material complementario', dur: mins,
      hora: mm.url ? slot(mins) : undefined,
    });
  });
  if (day.pulso) {
    items.push({ key: `D${N}:pulso`, kind: 'pulso', label: 'PULSO', detail: String(day.pulso) });
  }
  if (day.tipo === 'deep_prime') {
    items.push({ key: `D${N}:eval`, kind: 'eval', label: 'Evaluación', detail: 'QX Eval del Tema + BanqueApp + POSTEST Theomed', dur: 30, hora: slot(30) });
    // 🎯 PRÁCTICA EXTRA (día de tema): banco/kahoot ligero del día (Theomed + DR LOPEZ)
    PRACTICA_DEEP_PRIME.forEach((pe, i) => {
      items.push({
        key: `D${N}:practica:${i}`, kind: 'eval',
        label: `🎯 ${pe.label}`, detail: 'Práctica extra del tema · preguntas / kahoot / simulacros',
        url: pe.url, source: 'Práctica extra', dur: pe.min, hora: slot(pe.min),
      });
    });
  }
  // v6 (13-jun): un día-examen puede tener 2-4 simulacros (extra.sims) → cada uno es un
  // item chequeable propio (key D{N}:sim:{i}). Fallback al simulacro singular (legacy).
  const simList = (day.extra && Array.isArray((day.extra as { sims?: unknown }).sims))
    ? (day.extra as { sims: Array<{ label?: string; fuente?: string; duracion?: string; url?: string }> }).sims
    : null;
  if (simList && simList.length) {
    simList.forEach((s, i) => {
      items.push({
        key: `D${N}:sim:${i}`, kind: 'sim',
        label: s.label || `Simulacro ${i + 1}`,
        detail: [s.fuente, s.duracion].filter(Boolean).join(' · ') || undefined,
        url: s.url || null,
      });
    });
  } else if (day.simulacro) {
    const s = day.simulacro;
    items.push({
      key: `D${N}:sim`, kind: 'sim',
      label: `Simulacro ${s.clave || s.label || ''}`.trim(),
      detail: s.duracion, url: s.theomed_bank?.url,
    });
  }
  return items;
}

// ── v6.00 · CARRIL B 16:15 de la intensiva (V6_ESPEC §C2/§F): ENVOLTORIO de itemsForDay, porque las ramas sim / senales / medio_dia /
// repaso_final de itemsBase hacen `return` antes de tiempo. Sale en cualquier día INTENSIVO que traiga extra.carril_b (el generador no lo
// pone en sim100, dress_rehearsal ni medio_dia):
//   · banqueo1h → la rama MANTENIMIENTO sobre la pseudo-fila { ...extra.carril_b, dia, modo:'MANTENIMIENTO' }; claves D{dia}:b_<resto>
//     (v6.02: D53:b_eval, D53:b_banco… —v6.01: D58:b_*; v6.00: D61:b_*—; study_checks PK (examen,item_key) → sin colisión con el loop) y etiqueta «16:15 CARRIL B · ».
//     Eval anclada: sobre el carril B del día de plan anterior (o la fila MANTENIMIENTO D52 —v6.02; D57 en v6.01; D60 en v6.00— el lun 4-ene); si el día anterior fue el
//     SIM 100Q / PRE-TEST del viernes (lunes) → «5Q rehechas de los fallos del SIM 100Q del viernes» (el mini-sim absorbido no se hizo).
//   · reposicion → 1 ítem D{dia}:b_repo (regla: filas del carril B dia 53-84 = dia_mant 61-92 sin ✓ en D{dia}:b_* → lista de vigilancia; v6.01: dia 58-89).
//   · v6.01: reposicion con pendiente_f1 → carrilBDe la da como banqueo1h (reposicionF1) → misma rama que el banqueo, etiqueta
//     «16:15 CARRIL B · REPOSICIÓN F1 · …» (mié 17-feb II-8 paquetes_tamizaje #3 · jue 18-feb II-3 cadena_frio #4).
//   · v6.01: pendiente_f1 tipo 'mini_sim' (lun 22-feb = dia 93: el 11.º mini-sim de la F1 v6.00, cola larga II-6 + II-10) → la rama mini_sim de
//     itemsMantenimiento sobre la pseudo-fila: D93:b_msim (MINI-SIMULACRO 25Q · 72 s/Q, 16:15-16:45) + D93:b_msim_corr (corrección + cierre
//     tipo mini_sim, nota /25 → study_sim_scores sim_n = 93, 16:45-17:15).
//   · v6.02: los mismos casos, ahora con 8 pendientes F1 (6 banqueo1h + 2 mini-sims): D88:b_msim* (lun 22-feb, II-6 + II-10, fila 53 de la F1 v6.00)
//     y D94:b_msim* (mar 2-mar, I-10 + V-6, fila 50 de la F1 v6.01); banqueo F1 en dia 85, 86, 89, 90, 91 y 93; genérica desde el dia 95.
//   · extra.minisim_absorbido NO genera ítem (solo nota en la vista).
function itemsCarrilB(day: StudyScheduleDay, prev: StudyScheduleDay | null): PlanItem[] {
  const cb = carrilBDe(day);
  if (!cb) return [];
  const N = day.dia;
  const banco = BANCO_SIN_APP; // revisión del lote A (R2-2): antes ENCAPS_BANCOS[0] (App Banqueo, vetada)
  if (cb.tipo === 'reposicion') {
    return [{
      key: `D${N}:b_repo`, kind: 'theomed',
      label: `16:15 CARRIL B · ${CARRIL_B_REPOSICION_LABEL}`,
      detail: `${cb.regla || CARRIL_B_REPOSICION_REGLA} · cierre tipo «Carril B 16:15»`,
      url: banco?.url, source: banco?.fuente || 'Banco', dur: 60, hora: '16:15–17:15',
    }];
  }
  const pseudo = pseudoCarrilB(day);
  if (!pseudo) return [];
  if (cb.tipo === 'mini_sim') {
    // v6.01: mini-sim F1 repuesto → rama mini_sim (msim / msim_corr) con claves del carril B (D{dia}:b_msim, D{dia}:b_msim_corr)
    // v6.10h (revisión del 18-nov · sin bitácora en los textos que lee Joseph): sin «fila mant. N de la F1 v6.0X, vie 18-dic» (la fila y la fecha de una
    //   versión anterior del plan): es un mini-sim de F1 que no cupo en F1; la cola larga lo identifica
    const deF1 = `cola larga ${cb.colaLarga.join(' + ')}`;
    return itemsMantenimiento(pseudo, null).map((it) => {
      const label = it.key.endsWith(':msim')
        ? it.label.replace('MINI-SIMULACRO SEMANAL', `MINI-SIMULACRO 25Q (mini-sim F1 que no cupo: ${deF1})`)
        : it.label.replace('nota /25 → study_sim_scores', `nota /25 → study_sim_scores sim_n = ${N}`);
      const detail = it.key.endsWith(':msim')
        ? `${it.detail || ''} · cola larga ${cb.colaLarga.join(' + ')} · se hace HOY en la hora del carril B (no es viernes)`
        : it.detail;
      return { ...it, key: it.key.replace(/^D(\d+):msim/, 'D$1:b_msim'), label: `16:15 CARRIL B · REPOSICIÓN F1 · ${label}`, detail };
    });
  }
  const prevEsSim = !!prev && esSimIntensivo(prev);
  const prevPseudo = !prev || prevEsSim ? null : prev.modo === 'MANTENIMIENTO' ? prev : pseudoCarrilB(prev);
  return itemsMantenimiento(pseudo, prevPseudo).map((it) => {
    let { label, detail, code } = it;
    if (/:m_eval$/.test(it.key) && prevEsSim && prev) {
      const que = prev.tipo === 'pretest' ? 'PRE-TEST 2026-II' : 'SIM 100Q';
      // v6.07 (fix H7): el SIM de ayer puede ser de LUNES o MIÉRCOLES (quincena final: lun 1 · mié 3-mar → carril B del mar 2 · jue 4-mar); el rótulo
      //   «(lunes) … del viernes · el mini-sim de ese viernes quedó absorbido» solo vale tras un SIM de VIERNES (el de siempre: lo usa también el carril
      //   SÁBADO, que lo cambia a «(sábado)»). Tras un SIM de otro día → rótulo genérico con el día real del SIM.
      const fp = ISO_RE.test(String(prev.fecha || '')) ? new Date(`${prev.fecha}T12:00:00Z`) : null;
      const wdPrev = fp ? fp.getUTCDay() : 5;
      if (wdPrev === 5) {
        // v6.10i (remate de la revisión del 18-nov): si el SIM del viernes tuvo CARRIL SÁBADO, el sábado ya re-testeó 5 de sus fallos → el lunes, OTRAS 5
        //   (no las del sábado); y la fuente del re-test sale del SIM (examen oficial en su runner · simulacro de plataforma en su plataforma)
        const csPrev = carrilSabadoDe(prev);
        const tras = !!csPrev && ISO_RE.test(String(day.fecha || '')) && String(day.fecha) > csPrev.fecha;
        const retest = tras ? RETEST_SIM.replace('re-test de 5 de las MISMAS preguntas que fallaste', 're-test de OTRAS 5 (no las del sábado) de las MISMAS preguntas que fallaste') : RETEST_SIM;
        label = `🎯 EVAL ANCLADA (lunes): re-test de ${tras ? 'otras 5 preguntas' : '5 preguntas'} del ${que} del ${String(prev.weekday || 'viernes').toLowerCase()} que fallaste (D${prev.dia})${tras ? ' · no las del sábado' : ''}`;
        // v6.07 (fix 3): «el mini-sim de ese viernes quedó absorbido» solo si la fila del viernes lo dice (extra.minisim_absorbido: vie 8-ene → 12-feb);
        //   desde el vie 19-feb (filas 72 · 77 · 82) no hay mini-sim que absorber —y el vie 5-mar sí hubo sesión a las 16:15, el CARRIL VIERNES—
        detail = minisimAbsorbidoDe(prev)
          ? `El mini-sim de ese viernes quedó absorbido por el ${que} (no se hizo) → ${retest}${fuenteRetestSim(prev)} · ${EVAL_ANCLADA_REGLA}`
          : `El viernes fue día de ${que} (D${prev.dia}${prev.extra && (prev.extra as Record<string, unknown>).quincena ? ' · quincena final' : ''}) → ${retest}${fuenteRetestSim(prev)} · ${EVAL_ANCLADA_REGLA}`;
      } else {
        const wdTxt = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][wdPrev];
        const fd = ISO_RE.test(String(day.fecha || '')) ? new Date(`${day.fecha}T12:00:00Z`) : null;
        const ayer = !!fp && !!fd && Math.round((fd.getTime() - fp.getTime()) / 864e5) === 1;
        const cuando = ayer ? `de ayer (${wdTxt} · D${prev.dia})` : `del ${wdTxt} (D${prev.dia})`;
        label = `🎯 EVAL ANCLADA: re-test de 5 preguntas del ${que} ${cuando} que fallaste`;
        detail = `${ayer ? 'Ayer' : `El ${wdTxt}`} fue día de ${que}${prev.extra && (prev.extra as Record<string, unknown>).quincena ? ' de la quincena final' : ''} → ${RETEST_SIM}${fuenteRetestSim(prev)} · ${EVAL_ANCLADA_REGLA}`;
      }
      code = undefined;
    } else if (/:m_eval$/.test(it.key) && prev && prevPseudo && esMiniSimRepuesto(prevPseudo)) {
      // v6.02: ayer fue un MINI-SIM F1 repuesto (no es viernes: p.ej. mar 23-feb tras el mini-sim del lun 22-feb) → misma eval que tras un
      // mini-sim de viernes, con el texto del día real (antes diría «lunes» / «viernes»); la clave D{dia}:b_eval no cambia
      label = `🎯 EVAL ANCLADA: re-test de 5 preguntas del MINI-SIM 25Q repuesto de ayer que fallaste (${String(prev.weekday || '').toLowerCase()} · D${prev.dia})`;
      detail = `${RETEST_SIM} · ${EVAL_ANCLADA_REGLA}`;
      code = undefined;
    }
    if (/:m_log$/.test(it.key) && !/^📝 REGISTRO: banco/.test(label)) { // v7.02g (3.ª revisión): con runner, el registro solo por PC se queda
      label = '📝 CIERRE DE SESIÓN tipo «Carril B 16:15» (formulario al final de la cola → study_progress) · tarjetas: las saca el chat ENCAPS de tus fallos';
      detail = (detail || '').replace('ENCAPS|banco_dia|', 'ENCAPS|carril_b|');
    }
    return { ...it, key: it.key.replace(/^D(\d+):m_/, 'D$1:b_'), label: `16:15 CARRIL B · ${cb.reposicionF1 ? 'REPOSICIÓN F1 · ' : ''}${label}`, detail, code };
  });
}
// Enumera los items chequeables de un día (debe coincidir con el daemon): base del día + carril B 16:15 (v6.00).
// `metrics` (v6.00, opcional) → «faltan N d» calculado con study_metrics.extra.exam_date desde la fecha de la fila.
// v6.06: + el CARRIL SÁBADO (09:30, claves D{dia}:s_*) en la fila del viernes host: el sábado la vista abre ese mismo dia (diaActual).
export function itemsForDay(day0: StudyScheduleDay, focusByCode: Record<string, number> = {}, prev0: StudyScheduleDay | null = null, metrics: StudyMetrics | null = null): PlanItem[] {
  // v6.10i: con el subtema ENTERO (el SQL de la intensiva lo trae cortado: «… hasta lo…»); solo cambia el texto, nunca las claves
  const day = conSubtemaCompleto(day0), prev = prev0 ? conSubtemaCompleto(prev0) : null;
  return [...itemsBase(day, focusByCode, prev, metrics), ...itemsCarrilB(day, prev), ...itemsCarrilSabado(day), ...itemsCarrilDomingo(day)]; // v7.00: + carril DOMINGO
}
/**
 * v6.10i (auditoría del volcado c13, hallazgo 4): el subtema de una fila de la intensiva sale del SQL sembrado (= Supabase), donde
 * gen_encaps_intensivo_2027.js corta la etiqueta del temario a 70 caracteres (67 + «…»: «Esquema nacional: 18 vacunas / 28 enfermedades; 15 vacunas hasta lo…»).
 * La app la pinta ENTERA: la etiqueta de encapsCobertura.ts (temario, sin su paréntesis) cuyo corte coincide con el final del subtema, solo si es una. La fila
 * no cambia (ni Supabase ni el SQL); sin coincidencia única, el texto tal cual.
 * v6.10p (auditoría c18 · vetadas-cortes #11 / diffs #20): y SIN las cifras-respuesta del sub-eje (encapsCiego.subtemaCiego: «Suplementación por grupo (cifras:
 * dosis, frecuencia y duración) en MEF, escolar y lactante», no «MEF 60 mg + 400 µg 2×/sem × 3 m …»): el subtema del día va en el título del LOOP, en el
 * PRE-TEST 10Q CIEGAS y en el DEEP PRIME del mismo evento, todos a la vista antes de responder. Los valores siguen en el material y en la corrección.
 */
const TEMARIO_LARGO: string[] = [...new Set(Object.values(ENCAPS_COBERTURA).flatMap(t => (t.temario || []).map(x => x.split('(')[0].trim()).filter(x => x.length > 70)))];
export function subtemaCompleto(s: string | null | undefined): string {
  const x = String(s ?? '');
  if (!x.endsWith('…')) return subtemaCiego(x);
  const c = TEMARIO_LARGO.filter(l => x.endsWith(l.slice(0, 67) + '…'));
  return subtemaCiego(c.length === 1 ? x.slice(0, x.length - 68) + c[0] : x);
}
function conSubtemaCompleto(d: StudyScheduleDay): StudyScheduleDay {
  if (!d || typeof d.subtema !== 'string') return d;
  const s = subtemaCompleto(d.subtema);
  return s === d.subtema ? d : { ...d, subtema: s };
}
/** v6.06 (fix): ¿la clave es del CARRIL SÁBADO (D{dia del viernes host}:s_*)? */
export const esClaveSabado = (key: string): boolean => /^D\d+:s_/.test(key);
/** v7.00: ¿la clave es del CARRIL DOMINGO (D{dia del viernes host}:o_*)? */
export const esClaveDomingo = (key: string): boolean => /^D\d+:o_/.test(key);
/**
 * v6.06 (fix): ítems que cuentan en el TOTAL del día (checklist de misión · %). Las tareas del CARRIL SÁBADO (D{dia}:s_*) viajan en la fila
 * del VIERNES host, así que entraban en el total del viernes y el viernes nunca llegaba al 100 %: ahora NO cuentan salvo que hoy (Lima) sea
 * el sábado del carril (extra.carril_sabado.fecha), cuando la vista abre esa misma fila. Aparte llevan su propio contador (doneSab/totalSab).
 * itemsForDay no cambia (es la enumeración que comparte con el daemon, que tampoco las cuenta en el reporte del viernes).
 */
export function itemsDelTotal(day: StudyScheduleDay | null | undefined, items: PlanItem[], hoyISO: string = todayLimaISO()): PlanItem[] {
  // v7.00: igual con el CARRIL DOMINGO (claves o_*: cuentan solo el propio domingo)
  const s = carrilSabadoDe(day), d = carrilDomingoDe(day);
  return items.filter((it) => (!esClaveSabado(it.key) || (!!s && s.fecha === hoyISO)) && (!esClaveDomingo(it.key) || (!!d && d.fecha === hoyISO)));
}

// ── Queries Supabase ──
/** v7.09: la fila D4 conserva en Supabase el carril del sáb 26-dic (banco II-8, 14:45), que va el jue 31 a las 13:25: si ese sábado quita «encaps-sab», la app no lo lee. */
function sinCarrilQuitado(d: StudyScheduleDay): StudyScheduleDay {
  const cs = (d.extra as Record<string, unknown> | undefined)?.carril_sabado as { fecha?: string } | undefined;
  if (!cs?.fecha || !sueltosDe(String(cs.fecha).slice(0, 10))?.quitar?.includes('encaps-sab')) return d;
  const { carril_sabado: _fuera, ...extra } = d.extra as Record<string, unknown>;
  return { ...d, extra };
}
async function fetchSchedule(examen: string): Promise<StudyScheduleDay[]> {
  const { data, error } = await supabase
    .from('study_schedule')
    .select('*')
    .eq('examen', examen)
    .order('dia', { ascending: true });
  if (error || !data) return [];
  return (data as StudyScheduleDay[]).map(conSubtemaCompleto).map(sinCarrilQuitado); // v6.10i: subtema ENTERO en toda la vista (HOY, semana); solo lectura, no se escribe
}
async function fetchMetrics(examen: string): Promise<StudyMetrics | null> {
  const { data, error } = await supabase
    .from('study_metrics').select('*').eq('examen', examen).limit(1);
  if (error || !data || data.length === 0) return null;
  return data[0] as StudyMetrics;
}
async function fetchChecks(examen: string): Promise<Record<string, boolean>> {
  const { data, error } = await supabase
    .from('study_checks').select('item_key, checked').eq('examen', examen);
  const map: Record<string, boolean> = {};
  if (!error && data) for (const r of data as { item_key: string; checked: boolean }[]) map[r.item_key] = !!r.checked;
  return map;
}
async function fetchSimScores(examen: string): Promise<StudySimScore[]> {
  const { data, error } = await supabase
    .from('study_sim_scores').select('*').eq('examen', examen).order('sim_n', { ascending: true });
  if (error || !data) return [];
  return data as StudySimScore[];
}
// study_progress del examen (cierres de sesión: % ciego real por código y fecha). Vacío si aún no hay cierres.
async function fetchProgress(examen: string): Promise<StudyProgressRow[]> {
  try {
    const { data, error } = await supabase
      .from('study_progress')
      .select('fecha, especialidad, examen, porcentaje, fuente, preguntas_resueltas, errores_por_tipo, tiempo_promedio_pregunta')
      .eq('examen', examen).order('fecha', { ascending: true }).limit(500);
    if (error || !data) return [];
    return data as StudyProgressRow[];
  } catch {
    return [];
  }
}

export async function setStudyCheck(examen: string, itemKey: string, checked: boolean): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('study_checks')
      .upsert({ examen, item_key: itemKey, checked, ts: new Date().toISOString() }, { onConflict: 'examen,item_key' });
    return !error;
  } catch {
    return false;
  }
}
export async function setStudySimScore(examen: string, simN: number, nota: number | null, fecha?: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('study_sim_scores')
      .upsert({ examen, sim_n: simN, nota, fecha, updated_at: new Date().toISOString() }, { onConflict: 'examen,sim_n' });
    return !error;
  } catch {
    return false;
  }
}

// ── Hook principal ──
export interface UseEncapsPlan {
  loading: boolean;
  dia: number;
  total: number;
  today: StudyScheduleDay | null;
  days: StudyScheduleDay[];
  metrics: StudyMetrics | null;
  checks: Record<string, boolean>;
  simScores: Record<number, StudySimScore>;
  simDays: StudyScheduleDay[];          // simulacros reales + mini_sim (/25) + sims de la INTENSIVA (/100) + v6.01: mini-sim F1 repuesto en el carril B (pseudo-fila)
  regimen: StudyRegimen;                // v5.14: D1/total vivos y su origen (study_metrics · study_schedule · fallback)
  miniSims: MiniSimPunto[];             // serie de viernes (nota /25, sim_n = dia) para el Cockpit · v6.01: + el mini-sim F1 repuesto (reposicion: true)
  progress: StudyProgressRow[];         // cierres de sesión (study_progress examen='ENCAPS')
  progressAll: StudyProgressRow[];      // progress + cierres locales aún no sincronizados (localStorage jmd-encaps-cierres)
  ciego: CiegoSemana[];                 // % ciego semanal derivado de progressAll
  porCodigo: CiegoCodigo[];             // % ciego por código (últimas 2 semanas ISO) vs vector v3
  calientes: TemaCaliente[];            // temas calientes = candidatos al override del viernes (regla de gen_encaps_semana.js)
  tendencia: TendenciaCiego;            // tendencia semanal hacia 85%
  cierres: CierreSesion[];              // cierres guardados en este dispositivo (sincronizados o pendientes)
  prevDay: StudyScheduleDay | null;     // sesión anterior del plan (dia − 1) → eval anclada
  evalHoy: EvalAnclada | null;          // eval anclada del día visible (solo MANTENIMIENTO)
  todayItems: PlanItem[];
  doneToday: number;
  totalToday: number;                   // v6.06 (fix): sin las tareas del carril SÁBADO (s_*) salvo el propio sábado (itemsDelTotal)
  doneSab: number;                      // v6.06 (fix): contador APARTE del carril SÁBADO de la fila (D{dia}:s_*; 0/0 si no hay)
  totalSab: number;
  repasos: RepasoHoy[];
  proximos: ProximoVideo[];
  hoyDia: number;                       // día real de hoy (para el botón "Hoy")
  antesD1: string | null;               // v6.05 (fix): fecha del D1 si hoy es anterior (la vista no marca «HOY»: «empieza el …») · null desde el D1
  setDia: (d: number) => void;          // navegar a otro día (ver plan completo)
  toggleCheck: (itemKey: string, value: boolean) => void;
  saveSim: (simN: number, nota: number | null, fecha?: string) => void;
  refetch: () => void;
}

export function useEncapsPlan(examen: string = 'ENCAPS'): UseEncapsPlan {
  const [days, setDays] = useState<StudyScheduleDay[]>([]);
  const [metrics, setMetrics] = useState<StudyMetrics | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [simScores, setSimScores] = useState<Record<number, StudySimScore>>({});
  const [progress, setProgress] = useState<StudyProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  // Cierres de sesión guardados en el dispositivo (encapsProgressSync): se mezclan con study_progress hasta que sincronizan.
  const [cierres, setCierres] = useState<CierreSesion[]>(() => loadCierres());
  useEffect(() => onCierresChange(setCierres), []);

  // v5.14 (19-sep): D1 y total VIVOS — study_metrics.extra.d1 / dias_ciclo (hoy 2026-11-09 / 37, v6.07; v6.06: 2026-11-02 / 42; v6.05: 2026-10-26 / 47; v6.03: 2026-10-21 / 50; v6.02: 2026-10-19 / 52; v6.01: 2026-10-12 / 57; v6.00: 2026-10-07 / 60; v5.20: 2026-10-07 / 92; v5.19: 2026-10-06 · v5.18: 2026-10-05) → fila dia=1 y max(dia) de
  // study_schedule (la INTENSIVA feb-mar extiende el total sin tocar código) → constantes STUDY_D1 / STUDY_TOTAL_DAYS como fallback.
  const regimen = useMemo(() => regimenDe(examen, metrics, days), [examen, metrics, days]);
  const hoyDia = diaActual(examen, regimen.d1 || undefined, regimen.total);
  const antesD1 = antesDelD1(examen, regimen.d1 || undefined); // v6.05 (fix): sáb 24 / dom 25-oct → «empieza el lun 26», no «HOY»
  const total = regimen.total;
  const [dia, setDiaRaw] = useState(hoyDia);
  const navegado = useRef(false);   // true cuando Joseph navegó a otro día: no lo pisamos al resolver el régimen
  const setDia = useCallback((d: number) => { navegado.current = true; setDiaRaw(Math.max(1, Math.min(total, d))); }, [total]);
  // Cuando llega el régimen vivo (o cambia el día en Lima), re-sincroniza el día visible si no se navegó a mano.
  useEffect(() => { if (!navegado.current) setDiaRaw(hoyDia); }, [hoyDia]);

  const load = useCallback(async () => {
    const [sched, met, chk, sims, prog] = await Promise.all([
      fetchSchedule(examen), fetchMetrics(examen), fetchChecks(examen), fetchSimScores(examen), fetchProgress(examen),
    ]);
    setDays(sched);
    setMetrics(met);
    setChecks(chk);
    setProgress(prog);
    const sm: Record<number, StudySimScore> = {};
    for (const s of sims) sm[s.sim_n] = s;
    setSimScores(sm);
    setLoading(false);
  }, [examen]);

  useEffect(() => {
    load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [load]);

  const today = useMemo(() => days.find(d => d.dia === dia) ?? null, [days, dia]);
  // v6.5 (05-sep): los viernes de MANTENIMIENTO (tipo='mini_sim', simulacro NULL) también son días-sim:
  // su nota /25 se guarda en study_sim_scores con sim_n = dia (SimView) y el Cockpit grafica la serie contra 18/25.
  // v5.14 (19-sep): + los viernes / D-2 de la INTENSIVA (tipo pretest · sim100 · dress_rehearsal, escala /100, sim_n = dia).
  // v6.01: + el mini-sim F1 REPUESTO en el carril B (pseudo-fila mini_sim del lun 22-feb = dia 93, escala /25, sim_n = 93), en su orden.
  // v6.02: + los DOS mini-sims F1 repuestos (lun 22-feb = dia 88 y mar 2-mar = dia 94; sim_n = dia), en su orden.
  // v6.06: + el mini-sim F1 del CARRIL SÁBADO (sáb 6-feb, pseudo-fila con fecha del sábado y sim_n 1000 + dia del viernes host), tras su viernes.
  const simDays = useMemo(() => days.flatMap(d => {
    const pSab = carrilSabadoDe(d)?.cb.tipo === 'mini_sim' ? pseudoCarrilSabado(d) : null;
    const pDom = carrilDomingoDe(d)?.cb.tipo === 'mini_sim' ? pseudoCarrilDomingo(d) : null; // v7.00: + el mini-sim del carril DOMINGO
    const fin = [...(pSab ? [pSab] : []), ...(pDom ? [pDom] : [])];
    if (d.simulacro || d.tipo === 'mini_sim' || esSimIntensivo(d)) return [d, ...fin];
    const ps = carrilBDe(d)?.tipo === 'mini_sim' ? pseudoCarrilB(d) : null;
    return [...(ps ? [ps] : []), ...fin];
  }), [days]);
  const miniSims = useMemo(() => miniSimSerie(days, simScores), [days, simScores]);
  // study_progress + cierres locales que aún no llegaron (o que Supabase todavía no devolvió tras el refetch), sin duplicar por id.
  const progressAll = useMemo(() => {
    const remotos = new Set(progress.map(r => String((r.errores_por_tipo as Record<string, unknown> | null)?.id || '')));
    const locales = cierres.filter(c => c.examen === examen && !remotos.has(c.id)).map(cierreARow);
    return [...progress, ...locales].sort((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
  }, [progress, cierres, examen]);
  const ciego = useMemo(() => ciegoSemanal(progressAll), [progressAll]);
  const hoyISO = todayLimaISO();
  const porCodigo = useMemo(() => {
    const lunes = lunesISO(fechaPlanDe(hoyISO, 'encaps')); // v6.06e: los cierres van con fecha de plan
    return ciegoPorCodigo(progressAll, addDaysISO(lunes, -7), addDaysISO(lunes, 6));
  }, [progressAll, hoyISO]);
  const calientes = useMemo(() => temasCalientes(progressAll, fechaPlanDe(hoyISO, 'encaps')), [progressAll, hoyISO]);
  const tendencia = useMemo(() => tendenciaCiego(ciego), [ciego]);
  const prevDay = useMemo(() => days.find(d => d.dia === dia - 1) ?? null, [days, dia]);
  const evalHoy = useMemo(() => (today && today.modo === 'MANTENIMIENTO' ? evalAncladaDe(today, prevDay) : null), [today, prevDay]);
  const focusByCode = useMemo(() => focusDayByCode(days), [days]);
  const todayItems = useMemo(() => (today ? itemsForDay(today, focusByCode, prevDay, metrics) : []), [today, focusByCode, prevDay, metrics]); // v6.00: + metrics (días al examen) · + carril B
  const repasos = useMemo(() => repasosDeHoy(days, dia), [days, dia]);
  const proximos = useMemo(() => proximosVideos(days, todayLimaISO()), [days]);
  // v6.06 (fix): el total del día NO cuenta las tareas del carril SÁBADO (D{dia}:s_*) salvo el propio sábado; van aparte (doneSab/totalSab)
  const itemsTotal = useMemo(() => itemsDelTotal(today, todayItems, hoyISO), [today, todayItems, hoyISO]);
  const totalToday = itemsTotal.length;
  const doneToday = itemsTotal.reduce((n, it) => n + (checks[it.key] ? 1 : 0), 0);
  const itemsSab = useMemo(() => todayItems.filter((it) => esClaveSabado(it.key)), [todayItems]);
  const totalSab = itemsSab.length;
  const doneSab = itemsSab.reduce((n, it) => n + (checks[it.key] ? 1 : 0), 0);

  const toggleCheck = useCallback((itemKey: string, value: boolean) => {
    setChecks(prev => ({ ...prev, [itemKey]: value }));  // optimista
    setStudyCheck(examen, itemKey, value);
  }, [examen]);

  const saveSim = useCallback((simN: number, nota: number | null, fecha?: string) => {
    setSimScores(prev => ({ ...prev, [simN]: { examen, sim_n: simN, nota, fecha } }));
    setStudySimScore(examen, simN, nota, fecha);
  }, [examen]);

  return {
    loading, dia, total, today, days, metrics, checks, simScores, simDays, regimen, miniSims, progress, progressAll, ciego,
    porCodigo, calientes, tendencia, cierres, prevDay, evalHoy,
    todayItems, doneToday, totalToday, doneSab, totalSab, repasos, proximos, hoyDia, antesD1, setDia, toggleCheck, saveSim, refetch: load,
  };
}
