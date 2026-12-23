/**
 * plantillasV6.ts — BLOQUES DEL DÍA por fase v6.00 (V6_ESPEC §A1 · §B2 · §B4.1 · §B5 · §C3 · §E · §F). Lo pinta el Home (TodayMission).
 *
 * v6.00 (6-oct-2026): nuevo. `bloquesDelDia(iso, turno?)` / `plantillaDelDia(iso, turno?)` devuelven la línea de tiempo del día:
 *  · F1 (lun 2-nov → mié 30-dic en v6.06; v6.05: lun 26-oct → mié 30-dic · v6.03: mié 21-oct → mié 30-dic · v6.02: lun 19-oct → mié 30-dic · v6.01: lun 12-oct → mié 30-dic · v6.00: mié 7-oct → mié 30-dic) = los bloques de hoy (v5.20): 04:15 vibecoding · 05:00 Anki USMLE · 07:15-12:00 Step 1 ·
 *    12:30 SYNAPSE · 13:30 R↔D 45' · 14:15 AURUM 60' · 15:15 MIR · 16:15 ENCAPS 1 h · 17:15 LIVIANO · 18:00 eval; sábado 07:15 revisión.
 *  · F2 (lun 4-ene → D-1 hábil del ENCAPS) = intensiva ENCAPS + Step 1 en PAUSA (mantenimiento): 05:00-05:45 Anki ENCAPS+USMLE ·
 *    07:15-12:00 loop · 13:30 R↔D (30' «Research mínimo» en los días-Research de la pausa de átomos) · 14:15-14:45 AURUM 30' ·
 *    15:15 MIR · 16:15 carril B (L-J hasta el D-3) · 17:15 LIVIANO (→ 12-feb) · 18:00 eval 20Q; viernes SIM 100Q; sábado 07:15
 *    revisión + 07:45 STEP 1 VIVO; jue D-2 dress rehearsal 11:00-13:00.
 *  · F3 (martes tras el ENCAPS → víspera del SERUMS) = F1 + 16:15 REENTRADA (7h15) con R↔D 45' · AURUM 30' (→ 15-abr) · MIR.
 *  · F4 (SERUMS, L-S) = plantilla por TURNO M/T/L/G (FRANJAS_F4 de usmleStep1Daily, §B4.1; variantes de hora del T) y, si ese día cae
 *    un hito tras ordenSemana (serumsTurnos), plantilla H (turno T o feriado sin turno) o H-sáb (fallback, condición degradada).
 *    Taper: solo bloque A (≤2 h; D95 ≤1 h). Domingo LIBRE.
 *  · Días protegidos / SKIP / transición / ritual / viaje / examen: plantillas propias.
 * Cada bloque lleva `frente` (para homeBriefing.minimoPorFrente) y `min` (minutos planificados). MIR siempre 1 h y R↔D siempre
 * ≥ 30' en toda plantilla de día de plan (DJ-4). Determinista salvo el turno (caché local de serumsTurnos).
 *
 * v6.02 (17-oct-2026 · corrimiento D1 = lun 19-oct): F1 = LUN 19-OCT → MIÉ 30-DIC (52 hábiles); F2, F3, F4 y el examen sin cambio. Fines de
 *  cada frente (de sus metas): LIVIANO → mié 24-feb · AURUM → mar 27-abr · SYNAPSE → vie 26-feb · vibecoding → mié 3-mar · MIR 1.ª vuelta → lun 8-feb.
 * v6.03 (20-oct-2026 · corrimiento D1 = mié 21-oct; lun 19 y mar 20 sin estudio): F1 = MIÉ 21-OCT → MIÉ 30-DIC (50 hábiles); F2, F3, F4 y el
 *  examen sin cambio. Fines de los frentes de rutina/Business (de sus metas, +2 hábiles): LIVIANO → vie 26-feb · AURUM → jue 29-abr · SYNAPSE →
 *  lun 1-mar · vibecoding → vie 5-mar · Business → jue 18-feb. Sáb 24 / dom 25-oct = fin de semana normal (revisión S01, Business 07:45, PC =
 *  AVANCE de S1 —su SHIP es el sáb 31-oct—, Feynman); `plantillaDelDia` solo marca CORRIDO el lun 19 y el mar 20 (corrida_s1 sin alias).
 * v6.05 (24-oct-2026 · corrimiento D1 = lun 26-oct; del lun 19 al dom 25-oct sin estudio, la semana corrida por alias v6.04a queda sin efecto):
 *  F1 = LUN 26-OCT → MIÉ 30-DIC (47 hábiles); F2, F3, F4 y el examen (lun 25-oct-2027, v6.04b) sin cambio. Fines de los frentes de rutina/Business
 *  (de sus metas, +3 hábiles sobre v6.03): LIVIANO → mié 3-mar · AURUM → mar 4-may · SYNAPSE → vie 5-mar · vibecoding → mié 10-mar · Business →
 *  mar 23-feb. `plantillaDelDia` marca CORRIDO del lun 19 al dom 25-oct (corrida_s1 solo con sin_sesion; alias y reparto vacíos: la capa
 *  v6.02d/v6.04a queda inerte, sin borrar) con la nota «… sin estudio · todo arranca el lun 26-oct» y el título que nombra el lun 26 como
 *  próximo día de plan. Desde el lun 26 = plantillaBase. Los NBME de F1 vuelven a caer en viernes (vie 6-nov · 27-nov · 18-dic): SYNAPSE 13:00
 *  y el OUTPUT de Business de ese viernes pasa entero al sábado 07:45-08:25 (rutinaGuia.bizFranjaDe).
 * v6.06 (31-oct-2026 · corrimiento D1 = lun 2-nov; la semana del lun 26-oct tampoco se estudió): F1 = LUN 2-NOV → MIÉ 30-DIC (42 hábiles); F2, F3,
 *  F4 y el examen (lun 25-oct-2027) sin cambio. Fines de los frentes de rutina/Business (de sus metas, +5 hábiles sobre v6.05): LIVIANO → mié 10-mar ·
 *  AURUM → mar 11-may (D124-D130 = lun 3 → mar 11-may, ya en el SERUMS: 30′ en tiempo muerto, conAurumF4) · SYNAPSE → mar 16-mar · vibecoding →
 *  vie 19-mar · Business → mar 2-mar. SYNAPSE y vibecoding ya no caben antes del ENCAPS ni en los PROTEGIDOS (vie 12 → lun 15-mar): lo que falta va
 *  DESPUÉS, en F3 (bloquesF3 pinta 04:15 vibecoding y 12:30 SYNAPSE mientras duren sus planes; nada se comprime). `plantillaDelDia` marca CORRIDO
 *  del lun 19-oct al dom 1-nov (corrida_s1 solo con sin_sesion; la capa de alias sigue inerte, sin borrar). NBME de F1 en viernes: vie 13-nov ·
 *  vie 4-dic · vie 18-dic → SYNAPSE 13:00 y el OUTPUT de Business de ese viernes entero el sábado 07:45-08:25; en F2 el SIM 100Q #7 de las 11:00
 *  (vie 26-feb) cae en viernes de OUTPUT → mismo trato: OUTPUT entero el sábado 09:15-09:55 (rutinaGuia.bizFranjaDe). Carril sábado ENCAPS
 *  09:30-10:30 (sáb 9, 16, 23, 30-ene y 6-feb): tras el cierre Business 09:15-09:30 de esos sábados, sin solape.
 * v6.05 (fix 24-oct, verificación adversarial · control: DATA/_scripts/check_rutina_guia.js, «simulación del día»): (a) F2: el SYNAPSE sale de
 *  rutinaGuia.synFranjaDe también en F2 → los días con el ENCAPS 11:00-13:00 (SIM 100Q #7/#8, vie 26-feb y vie 5-mar-2027 · D-2) va a 13:00-13:30
 *  (antes 12:30, solapado con el SIM); SIM_11 / D2_ENCAPS = rutinaGuia.SIM_F2_11 / D2_ENCAPS (fuente única). (b) F4: AURUM (lun 3 / mar 4-may-2027)
 *  ya no es «tiempo muerto» sin hora con la guía a 14:15: va en la ventana de tiempo muerto del turno tras los 30′ de R↔D (conAurumF4 ·
 *  rutinaGuia.ventanaAurumF4), también en día de hito. (f) Hitos largos (Free 120 + 4 bloques, vie 8-oct-2027 07:00-16:30): el R↔D fijo del día L
 *  pasa a 10′ después del hito (16:40-17:10) y el almuerzo a sus descansos (trasHito). (g) F5: el MIR 15:15 solo con sesión (mirSesionDe; sin ella
 *  desde el sáb 6-nov-2027 en v6.06, tras la última repuesta del vie 5-nov · v6.05: desde el sáb 30-oct-2027). + R↔D de F4 con su ciclo cerrado
 *  (v6.06: Derma c2 → mié 4-ago · Research c2 → sáb 11-sep-2027; v6.05: vie 30-jul · sáb 4-sep) con contenido de mantenimiento definido en vez de
 *  vacío (rdCicloCerrado).
 * v6.06 (fix 31-oct-2026 · control: check_rutina_guia.js, simulación del día hasta la última repuesta MIR): (1) F5 — la nota «el banqueo MIR … ya
 *  cerró» solo si no quedan filas de MIR_MANT_DIAS después de hoy (el sáb 30-oct-2027, sin fila, la daba con 5 repuestas pendientes del 1 al 5-nov);
 *  si quedan, dice cuándo sigue, y el bloque de una sesión repuesta se llama «MIR · banqueo 1 h (sesión repuesta…)», no «fase principal». (2) F3 —
 *  «SYNAPSE · 30' (cierre F2)» (la F2 de su currículo, leída como la F2 del régimen) → «(cierre del plan, tras el ENCAPS)». (3) Fechas v6.06 en los
 *  comentarios v6.05 de F4/F5 (Derma c2 · Research c2 · fin del MIR).
 * v6.02c (18-oct-2026, E5 · «todo estructurado y definido»): + PlanBloque 'business' (Estudio Pulso, que no tenía franja ni salía en el Home):
 *  L-V 13:00-13:25 en F1 y F2 hasta su fin (= «LECTURA DE LIBRO 13:00-13:15» del Calendar + 10′ del hueco 13:15-13:30; NBME → 12:30-12:55 en el
 *  almuerzo; el OUTPUT del viernes sigue el sábado tras la revisión) · sábado: + PC 15:00 = SHIP del vibecoding + SYNAPSE A/B/C (F1/F2, mientras
 *  haya PC o A/B/C) + Anki 19:00-19:30 (F1) · domingo (F1/F2): FEYNMAN 15:00-15:10 opcional + Anki 17:00-17:15 opcional (F1). La revisión del
 *  sábado lleva frente 'revision' (el Home la pinta con guía y botón). Franjas y textos de cada bloque = src/lib/rutinaGuia.ts.
 * v6.02d (lun 19-oct-2026 · SEMANA 1 CORRIDA, orden de Joseph): `plantillaDelDia` envuelve a `plantillaBase` con fechasV6.corridaS1De:
 *  lun 19 = CORRIDO (sin bloques) · mar 20 → vie 23 = la plantilla del día anterior a las mismas horas (cada bloque con `fechaPlan`) ·
 *  sáb 24 / dom 25 = REPARTO del vie 23 (bloques elegidos por id, con `desfaseMin` y su `fechaPlan`) + lo propio del fin de semana. Desde el
 *  lun 26 la salida es idéntica a la de antes (no hay corrida). Ningún plan cambia de fecha: el Home consulta cada frente con `fechaPlan`.
 * v6.01 (10-oct-2026 · corrimiento D1 = lun 12-oct): F1 = LUN 12-OCT → MIÉ 30-DIC (57 hábiles; v6.00: mié 7-oct → mié 30-dic); F2, F3,
 *  F4 y el examen sin cambio. Las fechas de fin de cada frente salen de sus metas (no de este texto): LIVIANO → mié 17-feb (LIV_META.fin;
 *  v6.00: vie 12-feb) · AURUM → mar 20-abr (AURUM_PLAN_META.fin; v6.00: jue 15-abr) · SYNAPSE → vie 19-feb · vibecoding → mié 24-feb.
 * v6.07 (dom 8-nov-2026 · D1 = lun 9-nov · orden de Joseph: ≈ 2/3 del tiempo del Step 1 hasta fin de año pasa al ENCAPS, meta primer puesto;
 *  plan: DATA/ENCAPS/PLAN_PRIMER_PUESTO_2027-I.md §3): F1 = LUN 9-NOV → MIÉ 30-DIC (37 hábiles). Plantilla de F1:
 *   · lun · mié · vie (días SIN Step: fechasV6.esDiaStepF1 = false) → 07:15-12:00 «ENCAPS · MAÑANA» (encaps-am; 7 franjas del protocolo, guía en
 *     encapsManana) en lugar del bloque USMLE principal y 18:00-18:45 «ENCAPS · cifras, normas y flashcards» (encaps-pm) en lugar de la evaluación USMLE;
 *   · mar · jue (step1.f1_dias_semana) → como antes: USMLE 07:15-12:00 con su fila (UWSA1 mar 10-nov y NBME con su lógica de hito, guía USMLE) y la
 *     evaluación de las 18:00;
 *   · todos los días: 05:00 Anki «USMLE 30′ + repasos ENCAPS 15′» (la guía ENCAPS de 05:30 sale de encapsManana) · 16:15 ENCAPS de siempre (fila de la
 *     rotación F1) · el resto sin cambio.
 *  Sábado de F1 y de la transición (rutinaGuia.sabadoTheomed): 13:30 SYNAPSE A/B/C · 14:00-14:30 revisión semanal · 14:30-14:45 cierre Business ·
 *   14:45-15:00 preparar la clase (theomed-prep) · 15:00-17:00 THEOMED EN VIVO (theomed-vivo, con la clase del día; sin clase ese sábado, sin bloque) ·
 *   19:00 Anki. Domingo (F1 · transición · F2; F3 si hay PC): bloques FLEXIBLES sin hora fija (ini/fin null, hora «flexible · …»): «ENCAPS · opcional 4 h»
 *   (encaps-dom, con el simulacro del día; F1 y transición) · SHIP del vibecoding (pc; antes el sábado 15:00) · Feynman · Anki 17:00 (F1). En F2/F3 el
 *   sábado conserva su revisión 07:15 (decisión abierta de Joseph para los sábados de 2027) y su SYNAPSE A/B/C va a las 15:00 (antes dentro del PC).
 * v6.07 (fix 8-nov-2026 · QUINCENA FINAL del ENCAPS, = _encaps_intensivo_2027.sql; control: check_rutina_guia.js): (a) lun 1 · mié 3-mar-2027 (SIM
 *  100Q #8 · #9, rutinaGuia.SIM_QUINCENA_F2) = «ENCAPS · QUINCENA FINAL · SIM 100Q» 11:00-13:00 en vez del LOOP 07:15-12:00 (07:15-11:00 sin bloque:
 *  mañana de examen; corrección después, como los viernes de SIM 11:00) + CARRIL B 16:15 (pendientes F1 V-7 #3 · I-3 #6) y sin EVAL 18:00 (la fila
 *  sim100 no la trae); SYNAPSE 13:00-13:30 y Business 14:45-15:10 (rutinaGuia.synFranjaDe / bizFranjaDe); (b) mar 2 · jue 4-mar (REPASO_QUINCENA_F2)
 *  = «ENCAPS · QUINCENA FINAL · REPASO» 07:15-12:00 + CARRIL B 16:15, sin EVAL 18:00; (c) vie 5-mar (SIM #10) = SIM 11:00-13:00 (antes 07:15-09:15 +
 *  corrección 09:30-12:00) + CARRIL VIERNES 16:15-17:15 (V-2 #5, mismo id 'carrilb' → ítems D82:b_* de ENCAPS → Plan); (d) F3: LIVIANO 17:15-18:00
 *  mientras dure su plan (mar 16 → lun 22-mar-2027), como en F2.
 * v6.07 (fix 2, 8-nov-2026 · revisión independiente): los bloques ENCAPS de F2 salen de la FILA SEMBRADA del día (encapsGuia.encapsF2De = índice
 *  generado de _encaps_intensivo_2027.sql = Supabase): (H2) CARRIL B 16:15 solo si la fila trae extra.carril_b, con título del dato (H8: «MINI-SIM
 *  25Q» lun 22-feb · mar 2 · mié 10-mar; «CARRIL VIERNES» vie 5-mar); (H3) todo L-J cuya fila es repaso_final sin loop = REPASO 07:15-12:00 con su
 *  texto y sin EVAL 18:00 (también mar 9 · mié 10-mar, D-4 / D-3; el D-5 lun 8 sigue LOOP + EVAL); (H4) la corrección + CIERRE del SIM 100Q de las
 *  11:00 (ítem D{dia}:i_sim_corr) tiene bloque propio 'encaps-corr': 16:15-17:15 si el 16:15 está libre (vie 19 · 26-feb, con su EVAL 18:00 de cierre
 *  semanal) y 18:00-18:45 si el 16:15 es del carril B (lun 1 · mié 3-mar; vie 5-mar en lugar de la EVAL); (H6) el CARRIL SÁBADO va SIEMPRE a la
 *  hora del SQL (09:30-10:30) y el OUTPUT entero de Business de los viernes de SIM 11:00 va tras él, 10:30-11:10 (sáb 20 · 27-feb · 6-mar), con
 *  aviso en las notas del viernes (rutinaGuia.bizAvisoOutputEnteroDe). La quincena y la cola salen de rutinaGuia.quincenaF2De (= regla del generador).
 * v6.07 (fix 3, 8-nov-2026 · 2.ª revisión): la franja de la corrección del simulacro de las 11:00 sale de rutinaGuia.franjaCorrSim11De (hoy encapsFranjasF2.franjaCorrSimDe; la misma que
 *  usa ENCAPS → Plan › Horario); el D-2 (jue 11-mar, dress rehearsal) lleva su corrección + CIERRE 16:15-17:15 (ítem D86:i_sim_corr; antes sin bloque)
 *  → hoja de errores del D-1; cuando la corrección de las 18:00 SUSTITUYE a la EVAL del viernes (vie 5-mar) el bloque lleva también el CIERRE SEMANAL
 *  (gen_encaps_semana.js --pull → --semana, V6_ESPEC: «viernes: --pull y cierre semanal»); en L-J la EVAL 18:00 solo si la fila trae el segmento de
 *  las 18:00 del loop (f2.eval18) y el día de señales (lun 4-ene, fila 38) = «ENCAPS · RE-SCAN DE SEÑALES» en vez del LOOP (antes LOOP + EVAL).
 * v6.07 (fix rev. e5fd4bd, 8-nov-2026 · revisión adversarial): (1) SIM 100Q / pre-test = lo que diga la fila en CUALQUIER L-V (antes un SIM de
 *  miércoles fuera de la quincena —módulo parcial de semana santa con el examen el 18 / 25-abr— se pintaba LOOP); (3)(4) la corrección de TODO
 *  simulacro sale de encapsFranjasF2.franjaCorrSimDe (= Horario = hora y duración del ítem D{dia}:i_sim_corr): 07:15 → 09:30-12:00, también el
 *  PRE-TEST del vie 8-ene (antes sin bloque) · 11:00 → 16:15-17:15 o 18:00-18:45 (ítem 45′); (5) CIERRE SEMANAL con bloque propio 'encaps-semana' e
 *  ítem D{dia}:i_semana en el día de SIM que cierra la semana: 18:00-18:45, o 18:45-19:00 tras la corrección de las 18:00 (vie 5-mar); antes «EVAL
 *  20Q (10 + 10) · cierre semanal» solo en el Home; (7) día de señales sin fila en el índice → la regla (encaps.intensiva_desde), sin LOOP ni EVAL.
 * v6.09 (lun 16-nov-2026 · orden de Joseph: «hoy no avancé, todo empieza mañana; el sábado 21 y el domingo 22 viajo, déjalos libres»): D1 = MAR 17-NOV
 *  (F1 31 hábiles → mié 30-dic). El Step 1 no cambia (mar · jue). ENCAPS y los secundarios corren un día hábil y el JUE 31-DIC deja de ser SKIP: es un
 *  día de plan de la transición sin Step 1 (case 'TRANSICION' → bloquesHabilTransicion: la plantilla de un día ENCAPS de F1, con la mañana 20/21 y
 *  SP 6/11 a las 18:00) → desde el lun 4-ene todo cae como en la v6.08. DOMINGO DE PLAN (encapsManana.domingoPlan; dom 27-dic): la mañana ENCAPS 17/21,
 *  que ya no cabía entre semana, 07:15-12:00 + sus cifras, normas y flashcards flexibles (a las 17:00 está el baile) + SHIP, Feynman y Anki. Sáb 21 y
 *  dom 22-nov = días sin sesión (corrida_s1.sin_sesion: viaje). La nota del 25-dic / 1-ene ya no nombra el 31-dic como sin sesión ni «solo ENCAPS».
 * v6.09 (fix revisión adversarial 16-nov): (joseph 3) el domingo de plan va a HORA FIJA (encapsManana.domingoPlanHoras): dom 27-dic mañana 06:00-10:45 +
 *  cifras, normas y flashcards 10:45-11:30 (30′ antes del compromiso personal de las 12:00; nada después del baile) · (joseph 4) dom 29-nov: bloque FIJO
 *  encaps-rec 06:30-08:00 (encapsManana.encapsRecuperaDe: grabación de la ET 2/3 + los PPT en diferido de la semana del viaje); el ENCAPS opcional, de
 *  ejemplo 08:15-12:15 · (joseph 7) la frase del 31-dic «día de plan» en la nota SKIP solo cuando ese 31-dic lo es (25-dic-2026 y 1-ene-2027); en 2027,
 *  el texto de la v6.08.
 * v6.09 (fix 2, lun 16-nov noche · la rutina de la mañana 05:45-07:15 —caminata, ducha y desayuno— no se toca ningún día): dom 27-dic = domingo de plan en
 *  DOS TRAMOS, un bloque por tramo: encaps-am 04:15-05:45 (arranque + teoría, 1.ª parte) + encaps-am2 07:15-10:30 (teoría, 2.ª parte → post-test →
 *  banqueo → corrección → tarjetas) + cifras, normas y flashcards 10:30-11:15 (45′ antes del compromiso de las 12:00); empieza a las 04:15 como entre
 *  semana · dom 29-nov: encaps-rec 07:15-08:45 (antes 06:30-08:00) y el ENCAPS opcional (simulacro con RANKING), de ejemplo 08:45-12:15 (3 h 30).
 * v6.09 (mar 17-nov · Joseph: «el 22 a partir de las 2 de la tarde se puede hacer»): dom 22-nov = DOMINGO DE LLEGADA. Sigue SIN SESIÓN en corrida_s1 (SYNAPSE,
 *  vibe, Business… no tienen nada ese día), pero plantillaDelDia pinta «mañana libre (viaje); desde las 14:00, de vuelta» con la RECUPERACIÓN FIJA del viaje
 *  (encaps-rec 15:00-16:30; encapsManana.encapsRecuperaDe(iso).llegada) y el Anki del domingo opcional (anki-dom 16:45-17:00: la cola USMLE ya tiene
 *  vencidas desde el día siguiente al D2 del Step 1). El dom 29-nov ya no lleva el bloque fijo: su ENCAPS opcional (simulacro con RANKING), de ejemplo
 *  07:15-11:15, empieza por el PPT de SP 2/11 (clase del lun 23, posterior al dom 22), que NO es opcional (EncapsDomingo.pptAviso en la nota del día).
 * v6.09b (mar 17-nov · auditoría tiempo ↔ material): (1) dom 22 de llegada = revisión S01 14:30 + recuperación ENCAPS 15:00-16:30 + SYNAPSE de recuperación
 *  16:30-17:00, sin Anki (plantillaDelDiaCorrida); (2) el Anki 05:00 de F1 reparte por tamaño de mazo: lun · mié · vie USMLE 20′ + ENCAPS 25′, mar · jue
 *  USMLE 30′ + ENCAPS 15′ (ankiNombreF1; jue 31-dic como lun · mié · vie).
 * v6.10 (mar 17-nov · Joseph: «todo inicia mañana, el 18 es el primer día; corre nomás un día»): (1) mar 17 = CORRIDO (sin sesión) · mié 18 = D1 de todo (mañana
 *  ENCAPS 1/21; el Anki 05:00 es la CONFIGURACIÓN entera, 45′) · jue 19 = D2 del Step en NIVEL 0 (v6.10b: decisión 4 de Joseph, el UWSA1 sale de F1 → tramo 2;
 *  D2-D13 en sus fechas v6.09; plantilla normal de Step); (2) MECANISMO GENÉRICO de corrida_s1.extra
 *  (bloquesExtraDe): un día de fin de semana recupera, a hora fija, el bloque L-V de cada frente que lo trae (sáb 28-nov vibecoding 05:00 + SYNAPSE 07:15 ·
 *  dom 29-nov Business 05:00 + ENCAPS 16:15 a las 07:15 + MIR 08:15 · dom 6-dic Research 05:00 + AURUM 07:15 + LIVIANO 08:15) con bloqueCorrido (fecha de plan
 *  = ese día; desfase = hora real − hora L-V: las guías se piden a su hora L-V y moverGuia las lleva a la real) y una nota automática; el SYNAPSE es un
 *  bloque propio (syn-rec, su guía trae la franja real). v6.10b: el sáb 2-ene ya no es mañana de Step (step1.f1_extra retirado: el D13 vuelve al mar
 *  29-dic) y la pausa del Step empieza el jue 31-dic, como en la v6.09.
 * v6.10c (mar 17-nov · decisión de Joseph de las 17:20: el día que sobra en los secundarios se recupera ENTERO el sáb 2-ene; corrimiento literal, sin
 *  recuperación por partes): corrida_s1.extra = { sáb 2-ene: 04:15 vibecoding · 04:30 ENCAPS 16:15 · 07:15 MIR · 14:30 AURUM · 15:30 Research · 16:15
 *  LIVIANO · 21:30 Business · dom 3-ene: 05:00 SYNAPSE de recuperación } (el mismo mecanismo genérico bloquesExtraDe, ahora también en el SÁBADO de la
 *  transición: case 'TRANSICION'); sáb 28-nov, dom 29-nov y dom 6-dic sin bloques de recuperación. extrasSabado no pinta el Business del sábado que
 *  ya trae bloquesExtraDe.
 * v7.00 (sáb 28-nov-2026 · reorganización final, orden de Joseph: todo arranca el LUN 30-NOV, objetivo absoluto el 1.er puesto del ENCAPS): REBASE NATIVO
 *  (corrida_s1 vacía: sin alias, extra, alias_frente ni sábado hábil; los mecanismos genéricos de abajo siguen, inertes). Plantilla de F1 y del hábil de la
 *  transición (jue 31-dic), de lunes a viernes:
 *   · 04:15 vibecoding · 05:00-05:45 Anki = USMLE ≤10′ (solo si hay vencidas o nuevas; el lun 30-nov, el preset «APEX USMLE» 10′, una vez) + ENCAPS el resto
 *     (ankiNombreF1) · 07:15-12:00 MAÑANA ENCAPS todos los días (el Step 1 sin mañanas en F1: fechasV6.esDiaStepF1 = false, step1.pausa_desde) · SYNAPSE ·
 *     Business · R↔D · AURUM · MIR · 16:15 ENCAPS · LIVIANO;
 *   · 18:00-18:45 = «USMLE · MANTENIMIENTO» (bloque nuevo «usmle-mant», fechasV6.usmleMantDe: mar · jue de F1 y la transición; su guía la da usmleGuia en esa
 *     franja) y «ENCAPS · cifras, normas y flashcards» (encaps-pm) los lun · mié · vie;
 *   · F2: el sábado 04:15-05:45 deja el «STEP 1 VIVO» y es la sesión USMLE de mantenimiento (usmle-mant) hasta el sáb 27-feb; el Anki L-V, USMLE ≤10′ + ENCAPS.
 *  Fines de semana de F1: sin el Anki USMLE del sábado a las 21:30 (regla de 0 pantallas desde las 20:30; el Anki del Step es de L-V); el del domingo, opcional.
 *  Se quitan las ramas con fechas de las capas viejas (CONFIGURACIÓN del 18/19-nov y config_anki; el 31-dic «que recupera un día perdido»).
 * v7.00b (lun 30-nov-2026, orden de Joseph «en esta semana se abarca lo que hoy no avanzamos»): un día del alias global (L-V de la semana corrida) pinta además
 *  sus bloques EXTRA a hora fija (corrida_s1.extra en un L-V: mié 2-dic 13:30 = LIVIANO del plan del mar 1; bloquesExtraDe, como los de fin de semana) y la nota
 *  del día los nombra con el hueco libre que les cede la franja (corrida_s1.alias_frente[fr].huecos: el Research en suspenso); el resto de la v7.00b son datos
 *  (_fechas_v6.json › corrida_s1: alias_frente de LIVIANO y de Research ↔ Derma, reparto del sáb 5 y del dom 6, recortes).
 * v7.00d (mar 1-dic-2026, orden de Joseph «todo inicia a partir de mañana; los temas que faltan, en este sábado y domingo y el siguiente»): el reparto pinta
 *  (1) los TRAMOS de un bloque repartido (corrida_s1.reparto[r].partes[].bloques[id] = [{ desde, hasta, desfase, que? }]: la mañana ENCAPS 4/21 entre el sáb 5 y el
 *  dom 6) como un bloque por tramo, con su trozo de la hora de plan llevado al día real y su número en el id (encaps-am · encaps-am2 · encaps-am3 · encaps-am4) y en
 *  el nombre («tramo k/n (qué lleva)»); (2) un día con lo SUYO más PIEZAS SUELTAS (reparto[r].de = r, partes con resto: sáb 12 y dom 13) = su plantilla nativa
 *  (título, notas y bloques) + esas piezas, con la nota de corrida_s1 arriba.
 */
import { FECHAS_V6, FRENTES_INICIO, DERIVADOS_V6, SKIP_V6, faseV6, motivoProtegido, esFeriado, corridaS1De, fechaRealDe, esDiaStepF1, extraCorridaDe, corteFrenteDe, corteRecuperadoPorDe, vuelveTrasDe, cortesRecuperadosDe, porCorteDe, fechaPlanDe, PRINCIPAL_POR_FRENTE, planSabadoHabilDe, esSabadoSinGimnasio, usmleMantDe, USMLE_MANT_SESIONES, shipHoraDe, tramosRepartoDe } from './fechasV6'; // v6.10: + extraCorridaDe · v6.10y: + fechaPlanDe, PRINCIPAL_POR_FRENTE (alias propio de un frente) · v7.00: + usmleMantDe (sesión USMLE de mantenimiento)
import type { FaseV6, Turno, CorridaS1 } from './fechasV6';
import { fechasRealesEnTexto, relativosReales } from './corridaTexto'; // v6.10d: títulos, notas y nombres de bloque con fechas de PLAN → su día real (como las guías)
import { FRANJAS_F4, FRANJA_F3_REENTRADA, estadoUSMLE, esHito, esFilaT2, DIAS_TODOS } from './usmleStep1Daily'; // v6.09b: sin diaPorD (el domingo de llegada ya no lleva Anki) · v6.10b: + DIAS_TODOS (nombres de los bloques de Step del nivel 0-1)
import type { DiaUSMLEPlan, DiaUSMLE_T2, FranjaF4, PlantillaF4 } from './usmleStep1Daily';
import { infoTurno, ordenSemanaDe, filaT2DelDia, filasEmpujadas, dowCorto } from './serumsTurnos';
import type { HitoAsignado } from './serumsTurnos';
import { diaEstudioTipo, researchSuspendidoEn } from './researchData'; // v7.00: + RESEARCH EN SUSPENSO
import { DAILY_META as RESEARCH_META } from './researchDailyPlan';
import { DAILY_META_2027 as RESEARCH_META_2027 } from './researchDailyPlan2027'; // v6.05 (fix): fin del ciclo 2 de Research (R↔D sin ciclo en F4)
import { DERMA_CICLO2_META } from './dermaCiclo2';                                 // v6.05 (fix): fin del ciclo 2 de Derma
import { AURUM_PLAN_META, aurumDiaDe } from './aurumDailyPlan';
import { LIV_META, livDiaDe } from './livianoStudyPlan';
import { SYN_PLAN_META, synColaDe, SYN_COLA_POST_STEP1, synRecsDe } from './synapseDailyPlan'; // v6.10w: + synRecsDe (dom 3-ene: dos sesiones a hora fija) // v6.09b lote 1-ter: + la cola del SYNAPSE de F1 con franja real
import { VIBE_META, vibePCDomingo, vibeDiaDe, VIBE_DIAS } from './vibecodingPlan';
import type { Frente } from './homeBriefing';
import { cortesPendientesDe, bizFranjaDe, bizOutputEnteroDomingoDe, synCadenaNombreDe, guiaShipDe, guiaFeynmanDe, feynmanDentroShipDe, guiaSynapseDe, synFranjaDe, SIM_F2_11, D2_ENCAPS, ventanaAurumF4, revisionIniDe, SIM_QUINCENA_F2, REPASO_QUINCENA_F2, COLA_F2, bizAvisoOutputEnteroDe, aurumLSabadoDe, guiaRevisionDe, revisionSabadoDe, revisionFicheroDe } from './rutinaGuia'; // v6.02c (E5): Business en el día + PC + Feynman del domingo · v6.05 (fix): SIM 11:00 y AURUM en F4 · v6.07: SYNAPSE del sábado y revisión 14:00 · v6.07 (fix): quincena final del ENCAPS · v6.07 (fix 3): franja de la corrección del SIM 11:00
import { sueltosDe } from './bloquesSueltos'; // v7.06
import { encapsMananaDe, theomedSabadoDe, encapsDomingoDe, encapsRecuperaDe, encapsRecuperasDe, ENCAPS_MANANA_FECHAS, cifrasAmFilasDe } from './encapsManana'; // v6.07: mañana ENCAPS (lun · mié · vie) + clase EN VIVO del sábado + ENCAPS opcional del domingo
import { mirSesionDe } from './mirDailyPlan'; // v6.05 (fix): F5 solo pinta el MIR si hay sesión
import { MIR_MANT_DIAS } from './mirMantenimiento'; // v6.06 (fix): F5 — «el banqueo ya cerró» solo sin filas posteriores (repuestas hasta el vie 5-nov-2027)
import { USMLE_FIJO, GUIA_USMLE_META } from './usmleGuia'; // bloque USMLE a hora fija de un sábado o domingo de F1 (vídeo FSRS + manual de una configuración que no se hizo: corrida_s1.config_anki)
import { encapsSabadoDe, encapsF2De, sesionEncapsDe } from './encapsGuia'; // v6.06: carril SÁBADO 09:30 de la intensiva ENCAPS (pendientes F1 que no caben en el carril B lun-jue) · v6.07 (fix): índice F2 (fila sembrada del día)
import type { EncapsF2Dia } from './encapsGuia';
import { franjaCorrSimDe, franjaCierreSemanalDe, ultimoHabilDeSemana } from './encapsFranjasF2'; // v6.07 (fix rev. e5fd4bd): corrección de los simulacros y cierre semanal de F2 = Horario = ítems (fuente única)

/** v6.10d (18-nov-2026): último corrimiento que RE-FECHA el plan (bitácora `corrimientos`, saltando los que solo añaden un alias: sus `perdidos` los hace
 *  otro día real). Lo que recupera el fin de semana de corrida_s1.extra (sáb 2-ene · dom 3-ene) es el mar 17 de la v6.10, no el mié 18 de la v6.10d. */
const _ALIAS_PLAN_PV = new Set<string>(Object.values(FECHAS_V6.corrida_s1.alias));
const CORR_REFECHA = [...FECHAS_V6.corrimientos].reverse().find((x) => !x.perdidos.length || !x.perdidos.every((d) => _ALIAS_PLAN_PV.has(d)));

export type PlanBloque = 'usmle' | 'encaps' | 'mir' | 'research-derma' | 'aurum' | 'liviano' | 'synapse' | 'vibecoding'
  | 'serums' | 'gimnasio' | 'vida' | 'revision' | 'business';
export interface BloqueV6 {
  /** clave estable (React) */
  id: string;
  /** 'HH:MM' · null = sin hora fija (tiempo muerto de la posta / guardia) */
  ini: string | null; fin: string | null;
  /** texto de la hora tal cual se muestra */
  hora: string;
  nombre: string;
  detalle?: string;
  plan: PlanBloque;
  /** frente del modo mínimo (VERDE/ÁMBAR/ROJO) · null = SERUMS, gimnasio, vida */
  frente: Frente | null;
  /** minutos planificados (de ini/fin o declarados en los bloques de tiempo muerto) */
  min: number | null;
  /** v6.02d (semana 1 corrida): fecha de PLAN cuyo contenido toca en este bloque · ausente = la del propio día */
  fechaPlan?: string;
  /** v6.02d: minutos que el bloque se movió respecto a su hora en la plantilla de su fecha de plan (sus guías se desplazan igual) */
  desfaseMin?: number;
}
export type PlantillaId = 'F1' | 'F1-sáb' | 'TRANSICION' | 'F2' | 'F2-vie' | 'F2-sáb' | 'F2-D2' | 'F3' | 'F3-sáb'
  | 'M' | 'T' | 'L' | 'G' | 'H' | 'H-sáb' | 'TAPER' | 'RITUAL' | 'VIAJE' | 'EXAMEN' | 'PROTEGIDO' | 'DOMINGO' | 'SKIP' | 'F5'
  | 'CORRIDO' | 'REPARTO'; // v6.02d: semana 1 corrida (lun 19 sin sesión · sáb 24 / dom 25 = reparto del vie 23)
export interface PlantillaDia {
  fecha: string;
  fase: FaseV6;
  plantilla: PlantillaId;
  titulo: string;
  /** F4: turno efectivo (marcado o default 'M') · null fuera del SERUMS */
  turno: Turno | null;
  turnoMarcado: boolean;
  horaInicio: string | null;
  protegido: string | null;
  feriado: boolean;
  /** fila del Step 1 que toca hoy (F4: tras el reorden de ordenSemana) · null en PAUSA / sin fila */
  usmle: DiaUSMLEPlan | null;
  /** F4: hito asignado HOY (ventana, plantilla H/H-sáb, motivo) */
  hito: HitoAsignado | null;
  /** F4: day-after empujado desde la semana anterior (se hace hoy además de la fila del día) */
  extra: DiaUSMLE_T2[];
  bloques: BloqueV6[];
  notas: string[];
  /** v6.02d: tipo de día de la semana 1 corrida ('sin_sesion' · 'alias' · 'reparto'); ausente fuera de ella */
  corrida?: CorridaS1['tipo'];
}

// ── utilidades de hora ──
const RANGO = /(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})/;
const PUNTO = /^(\d{2}:\d{2})$/;
const aMin = (h: string): number => { const [a, b] = h.split(':'); return Number(a) * 60 + Number(b); };
const aHHMM = (m: number): string => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const desplazar = (h: string | null, off: number): string | null => (h ? aHHMM(aMin(h) + off) : h);
function bloque(id: string, ini: string | null, fin: string | null, nombre: string, plan: PlanBloque, frente: Frente | null, detalle?: string, minDeclarado?: number, hora?: string): BloqueV6 {
  const min = ini && fin ? Math.max(0, aMin(fin) - aMin(ini)) : (minDeclarado ?? null);
  return { id, ini, fin, hora: hora ?? (ini && fin && ini !== fin ? `${ini}–${fin}` : ini ?? 'tiempo muerto'), nombre, plan, frente, min, ...(detalle ? { detalle } : {}) };
}
/** v7.00 (28-nov-2026): RESEARCH EN SUSPENSO (researchData.RESEARCH_SUSPENSO: el plan se rediseña con Joseph antes de retomarlo y no se re-fecha). El bloque
 *  Research ↔ Derma de un día-Research (paridad) queda como HUECO LIBRE, con sus horas, sin átomo ni tarea (nada inventado); los días-Derma no cambian. Se aplica
 *  a todas las plantillas (F1-F3 a las 13:30 · F4 en el tiempo muerto de la posta) desde `out`. */
export const RD_SUSPENSO_NOMBRE = 'RESEARCH EN SUSPENSO · hueco libre';
const RD_SUSPENSO_DETALLE = 'Research en suspenso: el plan se rediseña con Joseph antes de retomarlo. Hueco libre, sin átomo ni tarea.';
function suspenderResearch(iso: string, bs: BloqueV6[]): BloqueV6[] {
  if (!researchSuspendidoEn(iso) || diaEstudioTipo(isoADate(iso)) !== 'research') return bs;
  return bs.map((b) => (b.plan === 'research-derma' ? { ...b, nombre: `${RD_SUSPENSO_NOMBRE}${b.min ? ` (${b.min}′)` : ''}`, detalle: RD_SUSPENSO_DETALLE } : b));
}
const ordenar = (bs: BloqueV6[]): BloqueV6[] => bs.slice().sort((a, b) => (a.ini == null ? 1 : 0) - (b.ini == null ? 1 : 0) || (a.ini && b.ini ? aMin(a.ini) - aMin(b.ini) : 0));
const isoADate = (iso: string): Date => { const [y, m, d] = iso.split('-').map(Number); return new Date(y as number, (m as number) - 1, d as number); };
const _D = (s: string): Date => new Date(s + 'T12:00:00Z');
const dow = (iso: string): number => _D(iso).getUTCDay();
const addDias = (s: string, n: number): string => { const d = _D(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Pausa de átomos de Research (texto «AAAA-MM-DD → AAAA-MM-DD · …» de researchDailyPlan.DAILY_META.pausa). */
const PAUSA_RESEARCH = (() => { const m = /^(20\d\d-\d\d-\d\d) → (20\d\d-\d\d-\d\d)/.exec(String(RESEARCH_META.pausa || '')); return m ? { desde: m[1] as string, hasta: m[2] as string } : null; })();
/** ¿Día-Research dentro de la pausa de átomos (15-ene → 10-feb)? → 30' «Research mínimo (DJ-4)» sin átomo (§E). */
export function esResearchMinimo(iso: string): boolean {
  return !!PAUSA_RESEARCH && iso >= PAUSA_RESEARCH.desde && iso <= PAUSA_RESEARCH.hasta && diaEstudioTipo(isoADate(iso)) === 'research';
}
/** Bloque Research ↔ Derma del día (interdiario; 45' en F1-F3, 30' en la pausa de Research y en F4). */
/** v7.05d (corte del mar 22-dic): un día de paridad Derma CORTADO para Derma (frentes.cortes) no lleva bloque R↔D: su sesión sigue en el próximo día Derma
 *  (remap_inicio.js › slots salta el corte; la paridad R↔D no cambia) y la franja es de lo que el corte deja (mar 22-dic: la recuperación ENCAPS 13:00-15:15). */
const rdCortado = (iso: string): boolean => corteFrenteDe(iso, 'derma') && diaEstudioTipo(isoADate(iso)) === 'derma';
function bloqueRD(iso: string, ini: string, minutos: number): BloqueV6 {
  const tipo = diaEstudioTipo(isoADate(iso));
  if (esResearchMinimo(iso)) return bloque('rd', ini, aHHMM(aMin(ini) + 30), "RESEARCH · mínimo 30' (DJ-4) — pausa de átomos", 'research-derma', 'research-derma', 'inbox de revisores/editorial + 1 lectura de la cola del ciclo 2 + pendientes del case report para CR-3 (sin átomo nuevo)');
  const quien = tipo === 'research' ? 'RESEARCH (hoy)' : tipo === 'derma' ? 'DERMA (hoy)' : 'Research ↔ Derma';
  return bloque('rd', ini, aHHMM(aMin(ini) + minutos), `${quien} · interdiario ${minutos}'`, 'research-derma', 'research-derma');
}

// ── F1 / F2 / F3 (L-V) ──
const enRango = (iso: string, hasta: string): boolean => iso <= hasta;
/** v6.10b (17-nov-2026, decisión 4 de Joseph — F1 del Step en NIVEL 0-1, Tutor y sin reloj, sin eval cronometrada a las 18:00): nombres de los bloques de
 *  Step de un día de F1 según su fila (la guía de usmleGuia.ts trae el detalle por franja). Fuera del nivel 0-1 (hitos, tramo 2), los de siempre. */
function nombresStepF1(u: DiaUSMLEPlan | null): { am: string; pm: string } {
  const GEN = { am: 'USMLE · BLOQUE PRINCIPAL (Anki → Pre-test → Deep Prime → 30Q)', pm: 'USMLE · Evaluación acumulativa (modo examen)' };
  if (u && !esFilaT2(u) && esHito(u) && /NBME \d+/.test(u.sub)) return { am: GEN.am, pm: `USMLE · Day-After ${(/NBME \d+/.exec(u.sub) ?? ['NBME'])[0]} 1/6 (registro + trayectoria + auditoría)` };
  if (!u || esFilaT2(u) || esHito(u) || u.nivelUW !== 1) return GEN;
  const i = DIAS_TODOS.findIndex((x) => x.d === u.d);
  const prev = DIAS_TODOS.slice(Math.max(0, i - 4), i), h = [...prev].reverse().find((x) => esHito(x));
  const hNom = h ? (/NBME \d+|UWSA\d/.exec(h.sub) ?? ['hito'])[0] : '';
  const tras1 = !!h && DIAS_TODOS[i - 1] === h;
  const n0 = u.qDia <= 9; // nivel 0 (D2-D4: 3-4 preguntas a fondo + validación de 5)
  // remate v6.10r (revisión BAJA #3): «Tutor, sin tiempo por pregunta» (la v6.10r lo quitó de pasos y franjas: en Qbankly no hay casilla «sin reloj») y el
  //   Day-After 6/6 de F1 con «eval 10Q Tutor» como su guía (antes «timed»)
  return {
    am: n0 ? `USMLE · NIVEL 0 · ${u.qDia === 8 ? '3 preguntas a fondo' : 'revalidación + 4 preguntas a fondo'} + página completa + validación (Tutor, sin tiempo por pregunta)`
      : `USMLE · ${tras1 ? `Day-After ${hNom} 2/6 + ` : ''}NIVEL 1 · ${tras1 ? 'bloque de 5Q + deep prime + revalidación' : 'revalidación + 2 bloques de 5Q + deep prime'} + validación (Tutor, sin tiempo por pregunta)`,
    pm: h ? (() => { const n = i - DIAS_TODOS.indexOf(h); return `USMLE · Day-After ${hNom} ${n + 2}/6 (drill de cronología${n === 4 ? ' + eval 10Q Tutor' : ''})`; })() : 'USMLE · 1.ª pasada de Anki + vocabulario + nota del día',
  };
}
/** v7.00 · nombre del bloque de la MAÑANA ENCAPS (07:15-12:00) de un día de F1 o de la transición. HOOK del agente ENCAPS: si encapsManana añade otra fase (p. ej.
 *  el COLCHÓN = simulacro Theomed 100Q en modo examen + corrección, jue 24-dic y jue 31-dic), su nombre va aquí. */
function nombreMananaEncaps(am: ReturnType<typeof encapsMananaDe>): string {
  // v7.00 (D4): COLCHÓN k/N (jue 24 y jue 31-dic) = simulacro Theomed 100Q + corrección mientras no se gasta (si se perdió una mañana, ese día la recupera)
  if (am?.fase === 'colchon') return `ENCAPS · COLCHÓN ${am.colchon}/${am.colchones} · SIMULACRO THEOMED 100Q + corrección (o la mañana que se haya perdido)`;
  return `ENCAPS · MAÑANA${am ? ` ${am.n}/${am.de}` : ''} ${am?.fase === 'cierre' ? '· SIMULACRO DE CIERRE 100Q + corrección' : '(teoría Theomed → post-test → banqueo → corrección → tarjetas)'}`;
}
/** v7.00 · bloque «USMLE · MANTENIMIENTO» de un día con sesión (fechasV6.usmleMantDe: mar · jue 18:00-18:45 en F1 y la transición · sáb 04:15-05:45 en F2 hasta el
 *  sáb 27-feb) o null. HOOK del agente USMLE: el contenido (un subtema por semana: Mehlman en Tutor si su System está leído, si no B&B + First Aid; ≤ 3 tarjetas;
 *  uWorld reservado para marzo) es la guía de
 *  usmleGuia en esa franja (TodayMission › usmle › id 'usmle-mant' → guiaUsmleEnRango); `n` = nº de la sesión (USMLE_MANT_SESIONES). */
function bloqueUsmleMant(iso: string): BloqueV6 | null {
  const m = usmleMantDe(iso);
  if (!m) return null;
  // v7.02b (12-dic): la semana de la sesión (usmleGuia › mantenimientoSemanas). Las semanas «(sin Qs)» (System de Mehlman aún sin leer: S2-S4, S6, S7, S9, S10)
  //   son B&B + free recall + First Aid: ni «Mehlman» ni «preguntas REALES» en su nombre o detalle. Sin semana conocida, texto neutro (manda la guía).
  const sem = (GUIA_USMLE_META.mantenimientoSemanas as readonly { s: string; tema: string; conQs: boolean; fechas: readonly string[] }[]).find((w) => w.fechas.includes(iso)) || null;
  const corta = !!FECHAS_V6.step1.mantenimiento.f1.horas_dia?.[iso]; // v7.03: mar 22 y mar 29-dic, 30′ (el 29 sin First Aid: va el jueves)
  const modo = sem ? (sem.conQs ? 'Mehlman en Tutor, sin reloj · ' : `B&B + ${corta ? 'free recall' : 'First Aid'}, sin Qs · `) : '';
  const que = !sem ? 'el contenido lo da la guía de la sesión' : sem.conQs ? 'preguntas REALES con fuente (Mehlman)' : 'semana SIN preguntas (su System de Mehlman aún no está leído): vídeo B&B + free recall' + (corta ? ' (First Aid, el jueves)' : ' + First Aid');
  return bloque('usmle-mant', m.ini, m.fin, `USMLE · MANTENIMIENTO ${m.n}/${DERIVADOS_V6.sesionesMant} (${modo}1 subtema por semana)`, 'usmle', 'usmle-principal',
    `Step 1 en PAUSA hasta el ${fCorta(FECHAS_V6.step1.reinicio)}: sesión de mantenimiento ${m.n}/${DERIVADOS_V6.sesionesMant} (${m.tramo === 'f1' ? 'F1' : 'intensiva ENCAPS'})${sem ? ` · ${sem.s} ${sem.tema}` : ''} · ${que} · uWorld reservado para el reinicio · ≤ 3 tarjetas (APEX::USMLE + USMLE::Vocabulario)`);
}
/** v7.00 · ¿mañana de Step 1 este día? Solo dentro de F1 (fechasV6.esDiaStepF1 da true fuera de F1) y antes de step1.pausa_desde: v7.00, nunca. */
const stepMananaF1 = (iso: string): boolean => iso >= FECHAS_V6.f1.inicio && iso <= FECHAS_V6.f1.fin && esDiaStepF1(iso);
function bloquesF1(iso: string, usmle: DiaUSMLEPlan | null = null): BloqueV6[] {
  // v6.07: mañana del Step 1 solo en step1.f1_dias_semana (mar · jue); lun · mié · vie = MAÑANA ENCAPS (07:15-12:00) + ENCAPS 18:00
  // v7.00: sin mañanas de Step en F1 (step1.pausa_desde = el D1 → esDiaStepF1 = false): la mañana de lunes a viernes es ENCAPS; las 18:00, la sesión USMLE de
  //   mantenimiento los mar · jue (bloqueUsmleMant) y ENCAPS los lun · mié · vie. La rama del Step (step) queda para una pausa que empiece a mitad de F1.
  const step = stepMananaF1(iso);
  const am = encapsMananaDe(iso);
  const mant = bloqueUsmleMant(iso);
  // v7.00 (28-nov): mar · jue con sesión USMLE a las 18:00 y mañana ENCAPS → las cifras ENCAPS abren el Anki de las 05:00 (05:00-05:10; USMLE 05:10-05:13)
  const cifrasAm = !!(mant && am && !step);
  // v6.09b lote 1-quater FX1: un día de DELOAD del vibecoding de menos de 45′ lleva un bloque de esos minutos (04:15-04:xx), no 45′ con minutos vacíos
  const vMin = VIBE_DIAS.filter((x) => x.fecha === iso).reduce((t, x) => t + x.min, 0) || 45; // v7.07: un día con dos pasos (jue 24-dic: 15′ + 30′) suma los dos
  const bs: BloqueV6[] = [
    // v7.05c: sin bloque el día de su corte (frentes.cortes: el paso corre al siguiente hábil)
    ...(corteFrenteDe(iso, 'vibecoding') ? [] : [vMin < 45
      ? bloque('vibe', '04:15', `04:${String(15 + vMin).padStart(2, '0')}`, `IA · VIBECODING con Claude Code (deload, ${vMin}′)`, 'vibecoding', 'vibecoding')
      : bloque('vibe', '04:15', '05:00', 'IA · VIBECODING con Claude Code (1 proyecto real/semana)', 'vibecoding', 'vibecoding')]),
    bloque('anki', '05:00', '05:45', ankiNombreF1(iso), 'usmle', 'usmle-anki', step ? undefined : cifrasAm
      ? `Step 1 en PAUSA (mantenimiento) hasta el ${fCorta(FECHAS_V6.step1.reinicio)}: hoy (18:00 = USMLE) 05:00-05:10 CIFRAS ENCAPS (${cifrasFilasTxt(iso)}) · USMLE 05:10-05:13 solo si hay vencidas o nuevas (≤3′, Good / Again, FSRS 90 %) · el resto, Anki ENCAPS`
      : `Step 1 en PAUSA (mantenimiento) hasta el ${fCorta(FECHAS_V6.step1.reinicio)}: USMLE 05:00-05:10 solo si hay vencidas o nuevas (Good / Again, FSRS 90 %); el resto, ENCAPS`),
    step
      ? (() => { // v6.07: NBME de F1 (jue 10-dic) = su franja 07:00-12:30, como en F3 (sustituye al bloque de la mañana)
        const r = usmle && esHito(usmle) && /NBME/.test(usmle.sub ?? '') ? /\((\d{2}:\d{2})-(\d{2}:\d{2})\)/.exec(usmle.sub ?? '') : null;
        return r ? bloque('usmle', r[1] as string, r[2] as string, 'USMLE · HITO (sustituye al bloque de la mañana)', 'usmle', 'usmle-principal')
          : bloque('usmle', '07:15', '12:00', nombresStepF1(usmle).am, 'usmle', 'usmle-principal'); // v6.10b: nombre del nivel 0-1
      })()
      : bloque('encaps-am', '07:15', '12:00', nombreMananaEncaps(am), 'encaps', 'encaps', am?.diaExtra),
    // v6.02c (E5): en días de hito el SYNAPSE va donde lo pone la guía USMLE (UWSA1 → 07:25: v6.05 lun 26-oct · v6.03 mié 21-oct · v6.02 lun 19-oct · NBME → 13:00, en v6.05 los viernes 6-nov / 27-nov / 18-dic y el mié 30-dic · v6.03: martes 3-nov / 24-nov / 15-dic); Calendar alineado el 18-oct (CAL_V6 §12, re-fechar a v6.05)
    // v7.05b: sin bloque el día de su CORTE (frentes.cortes: el SYNAPSE corre en cadena hasta su sesión a hora fija; AURUM, al hábil extra)
    ...(corteFrenteDe(iso, 'synapse') ? [] : [(() => { const [si, sf] = synFranjaDe(iso).franja.split('–'); return bloque('syn', si ?? '12:30', sf ?? '13:00', "SYNAPSE · 30' (A pantalla · B audio · C lectura)", 'synapse', 'synapse'); })()]),
    ...(rdCortado(iso) ? [] : [bloqueRD(iso, '13:30', 45)]), // v7.05d: + el corte de Derma
    ...(corteFrenteDe(iso, 'aurum') ? [] : [bloque('aurum', '14:15', '15:15', "AURUM · closer de ventas (60')", 'aurum', 'aurum')]),
    ...(corteFrenteDe(iso, 'mir') ? [] : [bloque('mir', '15:15', '16:15', mirNombreF1(iso), 'mir', 'mir')]), // v7.05c: sin bloque el día de su corte
    bloque('encaps', '16:15', '17:15', 'ENCAPS · 1h banqueo (mantenimiento 2027-I)', 'encaps', 'encaps'),
    // v7.05a (lun 21-dic-2026): el día de su CORTE (frentes.cortes, orden de corte del 📌) LIVIANO no tiene bloque: su sesión sigue en la próxima
    ...(corteFrenteDe(iso, 'liviano') ? [] : [bloque('liv', '17:15', '18:00', 'LIVIANO · Academia (obesidad/GLP-1/nutrición)', 'liviano', 'liviano')]),
    // v7.00 (D3): con la sesión USMLE de mantenimiento a las 18:00 (mar · jue) las flashcards de la mañana ENCAPS van al Anki del día siguiente. v7.00 (decisión
    //   de Joseph, sáb 28-nov): sus cifras, a las 05:00-05:10 dentro del bloque Anki (encapsManana.guiaEncapsCifrasAmDe; antes, un bloque 12:00-12:20 que dejaba
    //   el almuerzo en 10′) y la norma ya va en la mañana → sin bloque a mediodía: almuerzo 12:00-12:30 entero
    mant ?? (step
      ? bloque('eval', '18:00', '18:45', nombresStepF1(usmle).pm, 'usmle', 'usmle-eval') // v6.10b: sin eval cronometrada en el nivel 0-1
      : bloque('encaps-pm', '18:00', '18:45', `ENCAPS · cifras, normas y flashcards${am?.pendiente18.length ? ` (+ ${am.pendiente18.join(' + ')} en diferido)` : ''}`, 'encaps', 'encaps')),
  ];
  const biz = bloqueBiz(iso);
  if (biz) bs.push(biz);
  return bs;
}
/** v6.11 (revisión c32): último día REAL que hace un plan de F1 (el mayor día real del alias cuya fecha de plan ≤ f1.fin; sin alias, f1.fin). Con la v6.11 el plan
 *  del mié 30-dic (f1.fin) se quedó sin día y fechaRealDe(f1.fin) devolvía el mié 30 real, que hace el plan del jue 24-dic: el último día de F1 es el vie 1-ene. */
function ultimoRealF1(): string {
  const fin = FECHAS_V6.f1.fin;
  const rs = Object.entries(FECHAS_V6.corrida_s1.alias).filter(([, de]) => de <= fin).map(([r]) => r).sort();
  const r = rs[rs.length - 1];
  return r && r > fin ? r : fechaRealDe(fin);
}
/** Nombre del Anki de las 05:00 en F1 y en el hábil de la transición. v7.00 (D3): el Step 1 en mantenimiento → la parte USMLE es de 0 a 10′ (05:00-05:10, solo si hay
 *  vencidas o nuevas: Good / Again, FSRS 90 %) y el resto (≥ 35′) es ENCAPS; el D1 (lun 30-nov) la parte USMLE es el preset «APEX USMLE» (10′, una vez, desde el
 *  engranaje de APEX::USMLE, nunca el de APEX; los vídeos de método van al reinicio de marzo). Las tarjetas ENCAPS van a APEX::ENCAPS (se estudia desde el padre)
 *  y a ENCAPS::Cifras. Las guías de cada parte las dan usmleGuia (05:00-05:10) y encapsManana.guiaEncapsAnkiDe (05:10-05:45). Sin fechas a mano de las capas
 *  viejas (v6.10-v6.11: la CONFIGURACIÓN del 18-nov, el D2 del 19-nov y corrida_s1.config_anki). Con mañana de Step (rama genérica), el reparto de la v6.09b. */
function ankiNombreF1(iso: string): string {
  if (stepMananaF1(iso)) return 'ANKI · USMLE 30′ + repasos ENCAPS 15′';
  if (iso === FECHAS_V6.step1.pausa_desde && iso === FECHAS_V6.f1.inicio) return 'ANKI · PRESET «APEX USMLE» 10′ (una vez, engranaje de APEX::USMLE) + ENCAPS 35′ (eval 5Q + pre-test 1/2 en ciego: aún no tienes tarjetas)'; // v7.04
  // v7.00 (28-nov): mar · jue con la sesión USMLE a las 18:00 y mañana ENCAPS (= encapsManana.guiaEncapsCifrasAmDe) → cifras ENCAPS 05:00-05:10, USMLE ≤3′, ENCAPS
  if (usmleMantDe(iso) && encapsMananaDe(iso)) return `ANKI · CIFRAS ENCAPS 10′ (${cifrasFilasTxt(iso)}) + USMLE ≤3′ (vencidas o nuevas) + ENCAPS 32′ (ENCAPS::Cifras + APEX::ENCAPS)`;
  return 'ANKI · USMLE ≤10′ (solo vencidas o nuevas) + ENCAPS 35′ (ENCAPS::Cifras + APEX::ENCAPS)';
}
/** v7.01d (5-dic-2026): las filas que se LEEN en las cifras ENCAPS de las 05:00 de un mar · jue (las 40 menos las retenidas por un test ciego: encapsManana.cifrasAmFilasDe,
 *  = las de su «ANEXO cifras 05:00 · <día>» de GoodNotes); antes «40 filas» fijo (el mar 8-dic se leen 34) */
function cifrasFilasTxt(iso: string): string { const n = cifrasAmFilasDe(iso); return n == null ? 'filas del anexo' : `${n} ${n === 1 ? 'fila' : 'filas'} del anexo`; }
/** v6.09 (16-nov-2026): el D1 del MIR (mar 17-nov) no tiene día anterior que evaluar → el bloque se llama «Arranque + Deep Work» ese día (la guía ya dice «ARRANQUE (D1 no tiene anclas)»). */
function mirNombreF1(iso: string): string { return mirSesionDe(iso)?.dia.d === 1 ? 'MIR · Arranque (D1) + Deep Work (1 h)' : 'MIR · Eval D-1 + Deep Work (1 h)'; }
/** v6.09 (16-nov-2026): DÍA HÁBIL DE LA TRANSICIÓN con mañana ENCAPS (v6.09: jue 31-dic, que dejó de ser SKIP para recuperar el lun 16-nov) = la plantilla de
 *  un día ENCAPS de F1 sin Step 1. v7.00 (28-nov-2026): el jue 31-dic es un hábil más (no recupera nada) y la plantilla es la de F1 (bloquesF1: Anki, mañana
 *  ENCAPS —la del día, o el colchón que diga encapsManana—, 16:15, planes de la tarde y las 18:00: el jueves, la sesión USMLE de mantenimiento); el Step 1 está en
 *  pausa desde el D1. El deload del vibecoding (menos de 45′) lo pinta bloquesF1. */
function bloquesHabilTransicion(iso: string): BloqueV6[] { return bloquesF1(iso); }
/** v6.02c (E5): Business del día (null si hoy no toca) — franja de rutinaGuia.bizFranjaDe. v6.07 (fix H5): el CIERRE semanal puede ir a un día hábil
 *  (sábado protegido: mié 10-mar 13:00-13:30) → mismo nombre que el del sábado (f.cierre). */
function bloqueBiz(iso: string): BloqueV6 | null {
  const f = bizFranjaDe(iso);
  if (!f) return null;
  const nombre = f.soloTracker ? 'BUSINESS · tracker semanal (Estudio Pulso)' : f.cierre ? 'BUSINESS · tracker semanal + cierre del OUTPUT (Estudio Pulso)' : f.ini === '12:30' ? 'BUSINESS · Estudio Pulso (audio en el almuerzo: hoy hay NBME)' : 'BUSINESS · Estudio Pulso (1 tramo del libro + acción)';
  return bloque('biz', f.ini, f.fin, nombre, 'business', 'business');
}
/** v6.07: PC del DOMINGO (SHIP del vibecoding · avance · PC del taper) = bloque FLEXIBLE sin hora fija (antes: sábado 15:00 con el SYNAPSE A/B/C,
 *  v6.02c). Los minutos salen de rutinaGuia.guiaShipDe (cuya franja es solo un ejemplo: v6.08 14:45-16:45, o 07:25 si el ENCAPS del domingo
 *  ocupa la tarde; antes 15:00-17:00, encima del Anki del domingo 16:45-17:00). */
function bloquePCDomingo(iso: string): BloqueV6 | null {
  const g = guiaShipDe(iso);
  if (!g) return null;
  // v7.00a (lun 30-nov-2026): el sufijo del título de la guía, «sin hora fija» o, el domingo a hora fija, «14:45-16:45, a hora fija», fuera del nombre del bloque
  const nombre = `IA · ${g.titulo.replace(/ · domingo(?:, sin hora fija| \d{2}:\d{2}-\d{2}:\d{2}, a hora fija)$/, '')} (PC del domingo)`;
  // v7.00a: el domingo cuyo SHIP va A HORA FIJA (_fechas_v6.json › corrida_s1.reparto[iso].ship_hora: dom 6-dic 14:45-16:45) → bloque CON HORA (antes
  //   «flexible · 2 h»; el Home pintaba «flexible» y la guía, su franja de ejemplo); los demás domingos, flexible como siempre
  const fija = shipHoraDe(iso);
  if (fija) return bloque('pc', fija.ini, fija.fin, nombre, 'vibecoding', 'vibecoding');
  return bloque('pc', null, null, nombre, 'vibecoding', 'vibecoding', undefined, g.totalMin, `flexible · ${fmtH(g.totalMin)}`);
}
/** «2 h» · «30′» · «4 h» (hora de los bloques flexibles) */
const fmtH = (m: number): string => (m % 60 === 0 ? `${m / 60} h` : m > 60 ? `${Math.floor(m / 60)} h ${m % 60}′` : `${m}′`);
/** v6.07: SYNAPSE A/B/C del SÁBADO (ya no va dentro del PC): 13:30 con la clase en vivo (F1 y transición) · 15:00 en F2/F3 (rutinaGuia.synFranjaDe). */
function bloqueSynSabado(iso: string): BloqueV6[] {
  const g = guiaSynapseDe(iso);
  const m = g ? /^(\d{2}:\d{2})–(\d{2}:\d{2})$/.exec(g.franja) : null;
  return g && m ? [bloque('syn', m[1] as string, m[2] as string, "SYNAPSE · 30' del sábado (A pantalla · B audio · C lectura)", 'synapse', 'synapse')] : [];
}
/** v6.09b lote 1-ter (S3 · hallazgo 1 de la revisión R): COLA del SYNAPSE de F1 con FRANJA REAL (synapseDailyPlan.synColaDe; guía: rutinaGuia.guiaSynapseColaDe)
 *  — sáb 26-dic 07:15-07:42 (el final del deep dive, que no cabe en los comodines de las 21:00) y 04:15-04:45 L-V de F5 (lun 13-dic-2027 → mié 2-feb-2028 desde el lote 1-quater:
 *  lo que no cupo en F1; antes solo vivía en los textos, sin bloque). */
function bloqueSynCola(iso: string): BloqueV6[] {
  const c = synColaDe(iso);
  if (!c) return [];
  const post = SYN_COLA_POST_STEP1.some((x) => x.fecha === iso);
  return [bloque('syn-cola', c.ini, c.fin, post ? `SYNAPSE · cola post-Step 1 (${c.min}′: lo que no cupo en su día, nov-2026 → ene-2027)` : `SYNAPSE · audio que no cupo en los comodines del sábado (${c.min}′)`, 'synapse', 'synapse')];
}
/** v6.11 (mar 24-nov-2026): una sesión de una CADENA del SYNAPSE se nombra por su fila: «la sesión del sáb 28-nov»; una fila de L-V (la cadena «semana 1» acaba en
 *  la sesión del sáb 28-nov 04:15 con la fila del vie 20), «plan del vie 20-nov» (corridaTexto no traduce «plan del …»; con el alias global, «la sesión del vie 20-nov» se
 *  leía «del jue 26-nov»). */
//   · remate r24: «plan del lun 23-nov», el plan que el alias propio del SYNAPSE deja sin día hábil y cuya sesión va ese día (rutinaGuia.synCadenaNombreDe); «plan del vie 20-nov»
//   repetía el nombre del vie 27
const sesionCadenaTxt = (r: { fecha: string; plan: string }): string => synCadenaNombreDe(r);
/** v6.10 (17-nov-2026): hora L-V de cada frente en F1 (la de su guía; Business la da rutinaGuia.bizFranjaDe) para el desfase de corrida_s1.extra. */
const EXTRA_INI_LV: Record<string, string> = { vibecoding: '04:15', 'research-derma': '13:30', aurum: '14:15', mir: '15:15', encaps: '16:15', liviano: '17:15' };
/** v6.10 (17-nov-2026): BLOQUES QUE UN FIN DE SEMANA RECUPERA A HORA FIJA (_fechas_v6.json › corrida_s1.extra: sáb 28-nov vibecoding 05:00 + SYNAPSE 07:15 ·
 *  dom 29-nov Business 05:00 + ENCAPS 16:15 a las 07:15 + MIR 08:15 · dom 6-dic Research 05:00 + AURUM 07:15 + LIVIANO 08:15). Cada uno = el bloque L-V de su
 *  frente llevado a la franja real con bloqueCorrido (fecha de plan = ese mismo día, donde el plan del frente ya tiene su fila; desfase = hora real − hora
 *  L-V): las guías se piden a su hora L-V y moverGuia las lleva a la real (v6.02d). El SYNAPSE es un bloque propio (syn-rec: rutinaGuia.guiaSynapseRecDe ya
 *  trae la franja real). [] si el día no trae nada. */
/** v7.05a (lun 21-dic-2026): el CORTE (frentes.cortes) que recupera un día con bloques a hora fija = el último corte anterior a `iso` que corta TODOS los frentes de
 *  su corrida_s1.extra (sáb 26-dic 04:30-05:40 Business + LIVIANO = el corte del lun 21-dic); null si no es eso (entonces, el día perdido de siempre). */
//  v7.05d (corte del mar 22-dic): cada frente recupera SU corte, en orden (fechasV6.corteRecuperadoPorDe): el sáb 2-ene, MIR el del lun 21 y Business el del
//  mar 22 → ya no hace falta un corte que corte todos los frentes del día; null si alguno de sus frentes no recupera un corte. Devuelve el más antiguo.
function cortesQueRecupera(iso: string): { frente: string; corte: string }[] | null {
  const xs = extraCorridaDe(iso);
  if (!xs.length) return null;
  const r = xs.map((x) => ({ frente: x.frente, corte: corteRecuperadoPorDe(iso, x.frente) }));
  return r.every((y) => !!y.corte) ? (r as { frente: string; corte: string }[]) : null;
}
function corteQueRecupera(iso: string): string | null {
  const r = cortesQueRecupera(iso);
  return r ? ([...new Set(r.map((y) => y.corte))].sort()[0] as string) : null;
}
const listaY = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0] ?? '');
/** v7.05d: «la sesión que se cortó el lun 21-dic (orden de corte del 📌: el día no dio)» · con cortes distintos, «las sesiones que se cortaron el lun 21-dic
 *  (MIR · orden de corte del 📌: el día no dio) y el mar 22-dic (Business · regla del 📌: tarde de recuperación ENCAPS)»; cada corte con SU regla
 *  (fechasV6.porCorteDe). conPor = false: sin la regla cuando hay un solo corte (la nota del viernes, que ya lleva su propio paréntesis). */
function cortesTxt(iso: string, conPor = true): string {
  const r = cortesQueRecupera(iso) ?? [];
  const cs = [...new Set(r.map((y) => y.corte))].sort();
  // v7.05e: un mismo corte puede llevar reglas distintas por frente (porFrente: el vibecoding del mar 22-dic) → un grupo por (corte, regla)
  const gs = cs.flatMap((c) => { const fr = r.filter((y) => y.corte === c).map((y) => y.frente); return [...new Set(fr.map((f) => porCorteDe(c, false, f)))].map((p) => ({ c, p, fr: fr.filter((f) => porCorteDe(c, false, f) === p) })); });
  if (gs.length <= 1) return `la sesión que se cortó el ${fCorta(cs[0] ?? iso)}${conPor ? ` (${gs[0]?.p ?? porCorteDe(cs[0] ?? iso)})` : ''}`;
  return `las sesiones que se cortaron ${listaY(gs.map((g) => `el ${fCorta(g.c)} (${listaY(g.fr.map((f) => ETQ_EXTRA[f] ?? f))} · ${g.p})`))}`;
}
/** v7.05d: «con esta, desde el lunes cada uno vuelve a sus fechas» solo si es verdad (fechasV6.vuelveTrasDe); si no, la excepción de cada frente */
function vuelveTxt(iso: string): string {
  const fr = [...new Set(extraCorridaDe(iso).map((x) => x.frente))];
  const v = fr.map((f) => ({ f, e: ETQ_EXTRA[f] ?? f, v: vuelveTrasDe(iso, f) }));
  if (v.every((y) => y.v === 'ya')) return 'con esta, desde el lunes cada uno vuelve a sus fechas';
  const ya = v.filter((y) => y.v === 'ya').map((y) => y.e);
  const partes = [
    ...(ya.length ? [`desde el lunes ${listaY(ya)} ${ya.length > 1 ? 'vuelven' : 'vuelve'} a sus fechas`] : []),
    ...v.filter((y) => y.v && y.v !== 'ya').map((y) => { const x = y.v as string, c = cortesRecuperadosDe(y.f).find((p) => p.extra === x)?.corte; return `${y.e} vuelve a sus fechas el ${fCorta(addDias(x, dow(x) === 6 ? 2 : 1))} (el ${fCorta(x)} recupera ${c ? `el corte del ${fCorta(c)}` : 'otro corte'})`; }),
    ...v.filter((y) => y.v === null).map((y) => { const pd = cortesPendientesDe(iso, y.f, corteRecuperadoPorDe(iso, y.f)); /* v7.05f (revisión): todos los cortes que faltan y el fin real */ return pd ? `${y.e} sigue ${pd.n} por detrás${pd.tramo} (${pd.detalle}${pd.fin ? `: cierra el ${fCorta(pd.fin)}` : ''})` : `${y.e} vuelve a sus fechas`; }),
  ];
  return `con esta, ${partes.join('; ')}`;
}
function bloquesExtraDe(iso: string): BloqueV6[] {
  const out: BloqueV6[] = [];
  const perd = (CORR_REFECHA?.perdidos ?? [])[0] /* v6.10d: el último que re-fecha */;
  const cRec = corteQueRecupera(iso); // v7.05a
  const recPerd0 = perd ? ` · recupera el ${fCorta(perd)}` : '';
  for (const x of extraCorridaDe(iso)) {
    // v7.05d: cada bloque nombra SU corte (sáb 2-ene: MIR el del lun 21-dic y Business el del mar 22-dic)
    const cF = cRec ? corteRecuperadoPorDe(iso, x.frente) : null;
    const recPerd = cF ? ` · recupera el corte del ${fCorta(cF)}` : recPerd0;
    // v6.10w (dom 22-nov): cada entrada hace la fila de SU fecha de plan (x.plan): sáb 2-ene = la del jue 31-dic (sin día propio) · dom 3-ene = la del
    //   sáb 2-ene · lun 4-ene ENCAPS = la del sáb 2-ene. El nombre dice de qué día es (fCorta del plan; corridaTexto no la traduce: no es fecha de alias)
    const p = x.plan;
    const rec = p !== iso ? ` · plan del ${fCorta(p)}` : recPerd; // «plan del …»: corridaTexto no lo traduce (es la fecha de plan misma)
    const min = aMin(x.fin) - aMin(x.ini);
    let iniLV = EXTRA_INI_LV[x.frente] ?? x.ini;
    const finLV = (): string => aHHMM(aMin(iniLV) + min);
    let b: BloqueV6 | null = null;
    switch (x.frente) {
      case 'synapse': {
        // v6.10w: TODAS las sesiones a hora fija de ese día (synapseDailyPlan.SYN_REC_F1): dom 29-nov 05:00 = la del sáb 28 (la semana 1 corrió una sesión) ·
        //   dom 3-ene 05:00 = la del sáb 2-ene + 11:30 la recuperación del mar 17; sin sesiones en el plan, la franja de corrida_s1.extra
        const rs = synRecsDe(iso);
        const nomRec = (r: { cadena?: string; fecha: string; plan: string }): string => r.cadena ? `SYNAPSE · 30' (A pantalla · B audio · C lectura) · ${sesionCadenaTxt(r)}` : `SYNAPSE · 30' de recuperación (A pantalla · B audio · C lectura)${recPerd}`;
        if (rs.length) rs.forEach((r, i) => out.push(bloque(i === 0 ? 'syn-rec' : 'syn-rec2', r.ini, r.fin, nomRec(r), 'synapse', 'synapse')));
        else out.push(bloque('syn-rec', x.ini, x.fin, `SYNAPSE · 30' de recuperación (A pantalla · B audio · C lectura)${recPerd}`, 'synapse', 'synapse'));
        continue;
      }
      case 'vibecoding': b = bloque('vibe', iniLV, finLV(), `IA · VIBECODING con Claude Code (1 proyecto real/semana)${p !== iso ? rec : vibeDiaDe(p)?.paso.startsWith('[') ? ' · semana deload repartida' : rec}`, 'vibecoding', 'vibecoding'); break;
      case 'business': iniLV = bizFranjaDe(p)?.ini ?? '13:00'; b = bloque('biz', iniLV, finLV(), `BUSINESS · ${bizOutputEnteroDomingoDe(p) ? 'OUTPUT entero (escribir + tracker + cerrar)' /* v6.11 (mar 24-nov): dom 29-nov 14:00, el OUTPUT S1 */ : 'Estudio Pulso (1 tramo del libro + acción)'}${rec}`, 'business', 'business'); break;
      case 'research-derma': { const r = bloqueRD(p, iniLV, min); b = { ...r, nombre: `${r.nombre}${rec}` }; break; }
      case 'aurum': b = bloque('aurum', iniLV, finLV(), `AURUM · closer de ventas (${min}')${rec}`, 'aurum', 'aurum'); break;
      case 'mir': b = bloque('mir', iniLV, finLV(), `${mirNombreF1(p)}${rec}`, 'mir', 'mir'); break;
      case 'encaps': b = bloque('encaps', iniLV, finLV(), `ENCAPS · 1h banqueo (mantenimiento 2027-I)${rec}`, 'encaps', 'encaps'); break;
      case 'liviano': b = bloque('liv', iniLV, finLV(), `LIVIANO · Academia (obesidad/GLP-1/nutrición)${rec}`, 'liviano', 'liviano'); break;
      default: continue;
    }
    if (b) out.push(bloqueCorrido(b, p, aMin(x.ini) - aMin(iniLV)));
  }
  return out;
}
/** v6.10: nota del día que recupera (la del Home, arriba): «Hoy, a hora fija, lo que recupera el mar 17-nov: 05:00 Business · 07:15 ENCAPS banqueo 1 h · 08:15 MIR.»
 *  (el ENCAPS de las 16:15 se nombra «banqueo 1 h»: «ENCAPS 16:15 07:15» se leía como dos horas) */
const ETQ_EXTRA: Record<string, string> = { vibecoding: 'vibecoding', synapse: 'SYNAPSE', business: 'Business', 'research-derma': 'Research ↔ Derma', aurum: 'AURUM', mir: 'MIR', encaps: 'ENCAPS banqueo 1 h', liviano: 'LIVIANO' };
function notaExtraDe(iso: string): string | null {
  const xs = extraCorridaDe(iso);
  if (!xs.length) return null;
  // v6.10w (dom 22-nov): con filas de OTRA fecha de plan (sáb 2-ene = el plan del jue 31-dic; dom 3-ene = lo del sáb 2-ene; lun 4-ene = el ENCAPS del sáb 2-ene)
  //   o con la semana 1 corrida (dom 29-nov 05:00 = el SYNAPSE del sáb 28), la nota dice qué hace cada bloque y por qué, sin «recupera el mar 17»
  if (xs.some((x) => x.plan !== iso) || synRecsDe(iso).some((r) => r.cadena)) {
    const lista = xs.flatMap((x) => (x.frente === 'synapse' && synRecsDe(iso).length
      ? synRecsDe(iso).map((r) => `${r.ini}-${r.fin} SYNAPSE (${r.cadena ? sesionCadenaTxt(r) : `recupera el ${fCorta(r.plan)}`})`)
      : [`${x.ini}-${x.fin} ${ETQ_EXTRA[x.frente] ?? x.frente}${x.plan !== iso ? ` (plan del ${fCorta(x.plan)})` : ''}`]))
      // v6.11 fase 2 (remate, revisión «textos» BAJA): el sábado de una cadena del SYNAPSE (sáb 28-nov · sáb 5-dic) su sesión de siempre lleva la que toca en orden y la
      //   suya va mañana a hora fija: se dice aquí (antes el sábado no lo nombraba y el domingo decía «la sesión del sáb …», que se leía como la de anoche)
      .concat((() => { if (dow(iso) !== 6) return []; const r = synRecsDe(addDias(iso, 1)).find((y) => y.cadena && y.plan === iso); const g = r ? guiaSynapseDe(iso) : null; const m = g ? /^(\d{2}:\d{2})–(\d{2}:\d{2})$/.exec(g.franja) : null;
        return r && m ? [`${m[1]}-${m[2]} SYNAPSE (la sesión que toca en orden: corre una; la de hoy, mañana a las ${r.ini})`] : []; })())
      .sort().join(' · ');
    // v6.10w (remate · revisión textos): los frentes del mismo plan que van mañana (Derma d17, dom 3-ene 10:45) se nombran: antes «cada plan lo hace hoy»
    // v6.11 fase 2 (lun 23-nov): las fechas de plan, de los datos (el sáb 2-ene hace dos: el ENCAPS del mié 30-dic y el resto del jue 31-dic), no escritas a mano
    const yL = (ps: string[]): string => (ps.length > 1 ? `${ps.slice(0, -1).join(', ')} y del ${ps[ps.length - 1]}` : ps[0] ?? '');
    const planesDe = (d: string): string[] => [...new Set(extraCorridaDe(d).filter((x) => x.plan !== d).map((x) => x.plan))].sort().map(fCorta);
    const planHoy = xs.find((x) => x.plan !== iso)?.plan;
    const manana = planHoy ? extraCorridaDe(addDias(iso, 1)).filter((x) => x.plan !== addDias(iso, 1) && planesDe(iso).includes(fCorta(x.plan))) : [];
    const trans = faseV6(iso) === 'TRANSICION';
    // v7.05c (lun 21-dic-2026): el domingo que además recupera un paso del vibecoding por el mismo corte (dom 27-dic 15:30-16:15: el 4/5 de S1) lo dice
    const vxD = dow(iso) === 0 ? xs.find((x) => x.frente === 'vibecoding' && x.plan === iso) : undefined, vdD = vxD ? vibeDiaDe(iso) : undefined;
    const vibeDomTxt = vxD ? ` El vibecoding de las ${vxD.ini} hace el paso ${vdD ? `${vdD.k}/5 de S${vdD.semana}` : 'que toca'} (corrió uno por ${(() => { const cv = corteRecuperadoPorDe(iso, 'vibecoding'), cs = corteQueRecupera(iso); return cv && cv !== cs ? `el corte del ${fCorta(cv)}` : 'el mismo corte'; })()}), dentro del IA del domingo.` : ''; // v7.05e: el dom 27-dic el vibecoding recupera el corte del mar 22 y el SYNAPSE, el del lun 21
    // v7.05f (mar 22-dic-2026): cortes del SYNAPSE que siguen corridos HOY (dom 27-dic: los del lun 21 y el mar 22) y el siguiente día que recupera uno (dom 3-ene)
    const synX = xs.find((x) => x.frente === 'synapse'), synPend = cortesRecuperadosDe('synapse').filter((p) => p.corte <= iso && (p.extra === null || p.extra >= iso)).map((p) => p.corte).sort();
    const synAntes = synX && synX.ini >= '07:15' ? 'después del ENCAPS de la mañana' : 'antes de la rutina', synSig = cortesRecuperadosDe('synapse').filter((p) => p.corte <= iso && !!p.extra && p.extra > iso).map((p) => p.extra as string).sort()[0];
    // v6.11 fase 2: cada fecha de plan con sus frentes (sáb 2-ene: el ENCAPS de las 16:15 del mié 30-dic y MIR, AURUM, LIVIANO y Business del jue 31-dic; los demás
    //   frentes hacen el plan del mié 30-dic el vie 1-ene)
    const yN = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0] ?? '');
    const porPlanTxt = [...new Set(xs.filter((x) => x.plan !== iso).map((x) => x.plan))].sort().map((p) => `${yN(xs.filter((x) => x.plan === p).map((x) => ETQ_EXTRA[x.frente] ?? x.frente))} del ${fCorta(p)}`);
    const porque = trans && dow(iso) === 6 ? `${yN(porPlanTxt).charAt(0).toUpperCase()}${yN(porPlanTxt).slice(1)} no ${porPlanTxt.length > 1 || xs.filter((x) => x.plan !== iso).length > 1 ? 'tienen' : 'tiene'} día propio (el jue 31 y el vie 1 hacen planes de días anteriores): cada uno va hoy, a hora fija, sin compactar${manana.length ? ` (${manana.map((x) => `${ETQ_EXTRA[x.frente] ?? x.frente}, mañana a las ${x.ini}`).join(' · ')})` : ''}; lo que este sábado tenía va mañana domingo.`
      : trans && dow(iso) === 0 && xs.some((x) => x.plan !== iso) ? `Es lo que ayer no tenía sitio (el sábado hizo a hora fija el plan del ${yL(planesDe(addDias(iso, -1)))}), a hora fija y antes del baile.`
      : dow(iso) === 0 && xs.some((x) => x.plan !== iso) && faseV6(iso) === 'F2' ? 'Es la última sesión de las 16:15 de F1 que quedaba, antes del resto del domingo.'
      : (dow(iso) === 6 || dow(iso) === 0) && xs.some((x) => x.plan !== iso) ? `Es la sesión que a cada uno le toca en orden, antes ${dow(iso) === 6 ? 'del gimnasio' : 'del baile'}.`
      : dow(iso) === 0 ? (corteQueRecupera(iso) ? `Es la sesión del SYNAPSE de esta semana que no tuvo sitio (corrió ${synPend.length > 1 ? (['', '', 'dos', 'tres'][synPend.length] ?? synPend.length) : 'una'} por ${synPend.length > 1 ? `los cortes del ${listaY(synPend.map((c, i) => (i ? `el ${fCorta(c)}` : fCorta(c))))}` : `el corte del ${fCorta(synPend[0] ?? (corteQueRecupera(iso) as string))}`}), ${synAntes}.${vibeDomTxt}` : `Es la sesión del SYNAPSE de esta semana que no tuvo sitio, ${synAntes}.`) // v7.05f: dos cortes seguidos (dom 27-dic: corrió dos) y la sesión de las 13:15 (dom 3-ene), tras el ENCAPS // v7.05b: + el corte // v6.11 (revisión c32): sin el porqué (bitácora)
      : `En la holgura de la mañana (el RE-SCAN usa 07:15-09:30)${(() => { const r = encapsRecuperaDe(iso); return r && !r.llegada ? `; detrás, ${r.ini}-${r.fin}, ${r.tema || r.nombre.replace(/^ENCAPS · /, '')} (fija)` : ''; })()}.`; // v6.10w (remate): + la clase en diferido fija del día (lun 4-ene: SP 6/11 10:45)
    // v6.11 (revisión c32): el domingo de la semana 1 (dom 29-nov) el alias sigue hasta el vie 1-ene: «desde el lunes, las fechas de siempre» se leía como si acabara
    const vibeHoy = xs.find((x) => x.frente === 'vibecoding' && x.plan === iso);
    const soloSyn = dow(iso) === 0 && !xs.some((x) => x.plan !== iso) && iso < FECHAS_V6.transicion.desde;
    // v6.11 fase 2: los fines de semana de F1 que recuperan (sáb 28-nov, sáb 5 y dom 6-dic) y el domingo de F2 (dom 24-ene): cada frente sigue en orden al día siguiente
    const f1o2 = !trans && dow(iso) !== 1 && xs.some((x) => x.plan !== iso);
    const f2Dom = f1o2 && faseV6(iso) === 'F2'; // dom 24-ene: la última sesión de las 16:15 de F1; la intensiva no cambia
    // la intensiva vuelve a sus fechas el día siguiente a la última mañana de F1 que va en ella (jue 7-ene → vie 8-ene)
    const finM = addDias([...ENCAPS_MANANA_FECHAS].sort().pop() ?? FECHAS_V6.encaps.intensiva_desde, 1);
    // v6.11 fase 2 (remate, revisión «textos» BAJA): el sábado de la transición hace el ENCAPS del mié 30-dic, pero el ENCAPS de F1 no vuelve a sus fechas el lunes
    //   (lun 4 09:45, las mañanas de F1 del mar 5 al jue 7 y el dom 24-ene): se dice con sus fechas, de los datos (antes «desde el lunes, las fechas de siempre»)
    const encSig = trans && dow(iso) === 6 && xs.some((x) => x.frente === 'encaps' && x.plan !== iso)
      ? [...Object.keys(FECHAS_V6.corrida_s1.extra ?? {}).filter((d) => d > iso).flatMap((d) => extraCorridaDe(d).filter((x) => x.frente === 'encaps' && x.plan !== d).map((x) => [d, `${fCorta(d)} ${x.ini} (plan del ${fCorta(x.plan)})`] as [string, string])),
        ...(() => { const ms = [...ENCAPS_MANANA_FECHAS].filter((m) => m > iso).sort(); return ms.length ? [[ms[0], `las mañanas de F1 del ${ms.map(fCorta).join(', ')}`] as [string, string]] : []; })()].sort((p, q) => p[0].localeCompare(q[0])).map((p) => p[1])
      : [];
    return `Hoy, a hora fija: ${lista}. ${porque} ${soloSyn ? `Desde mañana, el SYNAPSE vuelve a su hora (12:30${synSig ? `; va una sesión por detrás hasta el ${fCorta(synSig)}` : ''})${vibeHoy ? ' y el vibecoding, a las 04:15' : ''}.` : f2Dom ? 'El resto de la intensiva, sin cambios.' : f1o2 ? `Desde ${dow(iso) === 6 ? 'el lunes' : 'mañana'}, cada uno sigue en orden, una sesión por día.` : encSig.length ? `Desde el lunes, los planes de la tarde vuelven a sus fechas; lo que queda del ENCAPS de F1: ${encSig.join(' · ')}. Desde el ${fCorta(finM)}, la intensiva en sus fechas.` : `Desde el ${dow(iso) === 1 ? fCorta(finM) : dow(iso) === 0 && iso > FECHAS_V6.transicion.desde ? 'lunes 4-ene' : 'lunes'}, las fechas de siempre.`}`;
  }
  const perd = (CORR_REFECHA?.perdidos ?? [])[0] /* v6.10d: el último que re-fecha */;
  const lista = xs.map((x) => `${x.ini}-${x.fin} ${ETQ_EXTRA[x.frente] ?? x.frente}`).join(' · ');
  const pTxt = perd ? fCorta(perd) : 'día perdido';
  // v7.05a (lun 21-dic-2026): el día que recupera un CORTE (frentes.cortes): su plan ya siguió en la próxima sesión (el corte no la deja sin hacer) y esta la vuelve a poner en sus fechas
  const cRec = corteQueRecupera(iso);
  // v7.05b (revisión): el sábado de una CADENA del SYNAPSE por ese corte (sáb 26-dic) su sesión de siempre lleva la que toca en orden y la suya va mañana a hora fija
  const synSig = dow(iso) === 6 ? synRecsDe(addDias(iso, 1)).find((y) => y.cadena && y.plan === iso) : undefined;
  const gSyn = synSig ? guiaSynapseDe(iso) : null, mSyn = gSyn ? /^(\d{2}:\d{2})–(\d{2}:\d{2})$/.exec(gSyn.franja) : null;
  // v7.05d: el corte del SYNAPSE por su fecha (con dos cortes, «el mismo corte» se leía como el último nombrado, el del mar 22-dic, que no cortó el SYNAPSE)
  const cSyn = (FECHAS_V6.frentes?.cortes ?? []).filter((c) => c.fecha < iso && c.frentes.includes('synapse')).map((c) => c.fecha).sort().pop();
  const synTxt = synSig && mSyn ? ` El SYNAPSE de las ${mSyn[1]} hace la sesión que toca en orden (corrió una por ${cSyn ? `el corte del ${fCorta(cSyn)}` : 'el mismo corte'}) y la de hoy va mañana a las ${synSig.ini}.` : '';
  if (cRec) return `Hoy, a hora fija, ${cortesTxt(iso)}: ${lista}. Cada plan siguió en orden en su próxima sesión; ${vuelveTxt(iso)}.${synTxt}`; // v7.05d: cortesTxt y vuelveTxt
  // v6.10c: el SÁBADO de la transición (sáb 2-ene) = la última sesión de F1 de cada plan · el domingo siguiente (dom 3-ene) = lo que ese sábado no tenía sitio
  if (faseV6(iso) === 'TRANSICION' && dow(iso) === 6) return `Hoy, a hora fija, la ÚLTIMA sesión de F1 de cada plan: ${lista} (el ${pTxt} fue sin sesión: cada plan corrió un día hasta fin de año y hoy cierra su F1; desde el lunes, las fechas de siempre).`;
  if (dow(iso) === 0 && extraCorridaDe(addDias(iso, -1)).length) return `Hoy, a hora fija, lo que recupera el ${pTxt} y ayer no tenía sitio: ${lista} (antes de la rutina de la mañana; desde el lunes, las fechas de siempre).`;
  return `Hoy, a hora fija, lo que recupera el ${pTxt}: ${lista} (el ${pTxt} fue sin sesión: cada plan corrió un día y lo recupera aquí; desde el lunes, las fechas de siempre).`;
}
/**
 * v6.12 (mar 24-nov-2026, orden de Joseph: «comenzamos a partir de mañana… solamente corre un día en todo… rellena ese espacio»): SÁBADO HÁBIL
 * (corrida_s1.sabado_habil) = un día de estudio COMPLETO de F1, sin gimnasio ni baile:
 *  (1) los bloques de su fecha de PLAN (fechasV6.planSabadoHabilDe: el hábil que el alias global deja sin día) de los frentes SIN alias propio, a sus horas de
 *      L-V y con esa fecha de plan (Anki 05:00, la mañana 07:15-12:00, las 18:00; TodayMission y las guías piden el contenido con b.fechaPlan);
 *  (2) lo que corrida_s1.extra trae ese día (bloquesExtraDe: los frentes con alias propio que hacen ahí un plan, y el ENCAPS de las 16:15);
 *  (3) lo semanal del sábado que cabe sin gimnasio ni baile: revisión 14:00, cierre de Business, la L de AURUM (rutinaGuia la pone a las 12:30: el Anki es a las
 *      05:00), el hueco del SYNAPSE (04:15), SYNAPSE 21:00 y Anki 21:30, y la clase en vivo de Theomed solo si theomedSabadoDe la da.
 * Los frentes con alias propio (vibecoding, SYNAPSE, Business, R↔D, AURUM, MIR, LIVIANO) no repiten su bloque de L-V: ya van al día por su alias.
 */
const FRENTE_DE_ID: Record<string, string> = { vibe: 'vibecoding', syn: 'synapse', biz: 'business', rd: 'research-derma', aurum: 'aurum', mir: 'mir', liv: 'liviano' };
function bloquesSabadoHabil(iso: string, plan: string): BloqueV6[] {
  const xs = bloquesExtraDe(iso);
  const conAlias = new Set(Object.keys(FECHAS_V6.corrida_s1.alias_frente ?? {}));
  // v7.01n (lun 7-dic-2026): con el carril ENCAPS del sábado (04:45-05:45, hora del SQL) el Anki de las 05:00 del plan va al hueco libre del R↔D (13:30-14:15) y
  //   el hueco deja de pintarse; sin Anki de las 21:30 (el baile de las 20:00 sigue; nada tras las 20:30)
  const base = plantillaBase(plan).bloques, carril = bloqueEncapsSabado(iso);
  const hueco = carril.length ? base.find((b) => b.id === 'rd' && /hueco libre/i.test(b.nombre) && b.ini) : undefined;
  const anki = base.find((b) => b.id === 'anki' && b.ini);
  // v7.01n (revisión SYNAPSE, lun 7-dic): el SYNAPSE del plan (la sesión anterior de la cola) se adelanta a las 04:15; la fila propia del sábado va a las 12:30 (synFranjaDe)
  const desf = (b: BloqueV6): number => (hueco && anki && b.id === 'anki' ? aMin(hueco.ini as string) - aMin(anki.ini as string) : b.id === 'syn' && b.ini ? aMin('04:15') - aMin(b.ini) : 0);
  const delPlan = base.filter((b) => !conAlias.has(FRENTE_DE_ID[b.id] ?? '') && !xs.some((x) => x.id === b.id) && !(hueco && b === hueco)).map((b) => bloqueCorrido(b, plan, desf(b)));
  const auL = aurumLSabadoDe(iso), fxU = USMLE_FIJO[iso];
  return [...carril, ...delPlan, ...xs, SABADO_REVISION(iso), ...extrasSabado(iso, false), ...bloquesTheomedSabado(iso),
    ...(auL ? [bloque('aurum-l', auL.ini, auL.fin, `AURUM · L de la semana (${auL.min}′: lo que no cupo ${auL.cupo})`, 'aurum', 'aurum')] : []),
    ...(fxU ? [bloque('anki-fsrs', fxU.ini, fxU.fin, fxU.nombre, 'usmle', 'usmle-anki', fxU.detalle)] : []),
    ...encapsRecuperasDe(iso).map((r) => bloque('encaps-rec', r.ini, r.fin, r.nombre, 'encaps', 'encaps', r.tema))];
}
/** v6.12 · nota del SÁBADO HÁBIL, en días REALES (plantillaDelDiaCorrida la añade después de conFechasReales): por qué hoy es hábil y qué plan hace cada parte. */
function notaSabadoHabil(iso: string, bs: BloqueV6[]): string | null {
  const plan = planSabadoHabilDe(iso);
  if (!plan) return null;
  const C = FECHAS_V6.corrida_s1, ks = Object.keys(C.alias).sort(), sin = [...C.sin_sesion].filter((d) => d < iso).sort();
  const ultSin = sin[sin.length - 1], desde = ultSin ? ks.find((r) => r > ultSin) : undefined;
  const antes = ks.filter((r) => r < iso).pop(), despues = ks.find((r) => r > iso);
  const ETQ_H: Record<string, string> = { anki: 'Anki', 'encaps-am': 'mañana ENCAPS', usmle: 'mañana del Step 1', encaps: 'ENCAPS', 'encaps-pm': 'ENCAPS', eval: 'USMLE', mir: 'MIR', liv: 'LIVIANO',
    'syn-cola': 'el audio del SYNAPSE que no cupo', 'aurum-l': 'la L de AURUM', revision: 'la revisión semanal', biz: 'el cierre de Business', syn: 'SYNAPSE', 'anki-sab': 'Anki', 'theomed-vivo': 'Theomed en vivo' };
  const yL = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0] ?? '');
  const lst = (xs: BloqueV6[]): string => yL(xs.filter((b) => b.ini).map((b) => `${ETQ_H[b.id] ?? b.nombre.split(' · ')[0]} ${b.ini}`));
  const propios = bs.filter((b) => b.fechaPlan === plan);
  const otros = [...new Set(bs.filter((b) => b.fechaPlan && b.fechaPlan !== plan).map((b) => b.fechaPlan as string))].sort();
  const sab = bs.filter((b) => !b.fechaPlan);
  return `Sábado HÁBIL (corrida ${C.version}): ${ultSin ? `el ${fCorta(ultSin)} no se estudió y ` : ''}${desde && antes ? `del ${fCorta(desde)} al ${fCorta(antes)} cada hábil hizo el plan del hábil anterior; ` : ''}hoy, sin gimnasio (el baile de las 20:00 sigue), va el plan que quedó sin día, el del ${fCorta(plan)}: ${lst(propios)}`
    + otros.map((o) => `; ${lst(bs.filter((b) => b.fechaPlan === o))}, el del ${fCorta(o)} (su alias propio)`).join('')
    + (sab.length ? `; y lo del sábado: ${lst(sab)}` : '') + `.${despues ? ` Desde el ${fCorta(despues)}, todo igual que antes.` : ''}`;
}
/** v6.07: sábado con clase EN VIVO de Theomed: 14:45-15:00 preparar la clase + 15:00-17:00 en vivo (sin clase ese sábado → sin bloques).
 *  v6.08 (fix revisión 14-nov, est6): también los sábados de F2 (9-ene → 6-mar; encapsManana.theomedSabadoDe, títulos del calendario del campus).
 *  `ocupados`: los bloques ya puestos ese sábado — si alguno pisa 14:45-15:00 (en F2, el CARRIL SÁBADO ENCAPS 14:00-15:00), no hay «preparar la
 *  clase» y la guía de las 15:00 lo cubre al entrar (en v6.08 solo el sáb 6-mar lo lleva). */
function bloquesTheomedSabado(iso: string, ocupados: BloqueV6[] = []): BloqueV6[] {
  const s = theomedSabadoDe(iso);
  if (!s || !s.vivo) return [];
  const pisaPrep = ocupados.some((b) => b.ini && b.fin && aMin(b.ini) < aMin('15:00') && aMin('14:45') < aMin(b.fin));
  return [
    ...(pisaPrep ? [] : [bloque('theomed-prep', '14:45', '15:00', `ENCAPS · preparar la clase (${/banqueo/i.test(s.vivo) ? 'hoja de respuestas' : 'PPT'} + 3 preguntas) · ${s.vivo}`, 'encaps', 'encaps')]),
    bloque('theomed-vivo', '15:00', '17:00', `THEOMED EN VIVO · ${s.vivo} (el tramo 17:00-17:30, en la grabación)`, 'encaps', 'encaps'),
  ];
}
/** D-2 del ENCAPS (jue antes del D-1 hábil): dress rehearsal 11:00-13:00, sin loop, sin eval, sin carril B (§C3). v6.05 (fix): D2_ENCAPS sale de
 *  rutinaGuia (fuente única con el SYNAPSE de 13:00). v6.07 (fix 3): + su corrección + CIERRE 16:15-17:15 (bloqueCorrSim11, ítem D{dia}:i_sim_corr). */
/** Viernes del núcleo con SIM a las 11:00 (#7 y #8 = los dos últimos viernes del núcleo, §C3); el resto 07:15. v6.05 (fix): = rutinaGuia.SIM_F2_11.
 *  v6.07 (fix): + los 3 SIM de la quincena final (lun 1 · mié 3 · vie 5-mar-2027 = rutinaGuia.SIM_QUINCENA_F2). */
const SIM_11 = SIM_F2_11;
const SIM_QUINCENA = new Set(SIM_QUINCENA_F2);
const CARRIL_B_TIT = 'ENCAPS · CARRIL B (fila de mantenimiento 61-92 o reposición)';
/** v6.07 (fix H2/H8): CARRIL B 16:15 de la intensiva SOLO si la fila sembrada del día lo trae (encapsGuia.encapsF2De = _encaps_intensivo_2027.sql =
 *  Supabase: extra.carril_b); si no lo trae, no hay bloque. Sin índice para la fecha (no debería pasar en F2: lo controla check_rutina_guia), la regla
 *  de antes (lun-jue antes del D-2). Mismo id 'carrilb' y frente 'encaps': TodayMission lo pinta igual y ENCAPS → Plan sirve sus ítems desde la fila
 *  viva (encapsPlan.itemsCarrilB, claves D{dia}:b_*). El TÍTULO sale del dato: pendiente F1 mini_sim → «MINI-SIM 25Q» (v6.07: lun 22-feb · mar 2 ·
 *  mié 10-mar, claves b_msim / b_msim_corr) · viernes con carril B → «CARRIL VIERNES» (vie 5-mar, V-2 #5, D82:b_*) · el resto, el título de siempre. */
function bloqueCarrilBDe(iso: string, f2: EncapsF2Dia | null): BloqueV6 | null {
  const w = dow(iso);
  if (!f2) return w >= 1 && w <= 4 && iso < D2_ENCAPS ? bloque('carrilb', '16:15', '17:15', CARRIL_B_TIT, 'encaps', 'encaps', 'claves b_ · cierre APP_CARRIL_B_<fecha>_<código>') : null;
  const cb = f2.carrilB;
  if (!cb) return null;
  if (cb.pendiente === 'mini_sim') return bloque('carrilb', '16:15', '17:15', 'ENCAPS · CARRIL B · MINI-SIM 25Q (72 s/Q) + corrección · REPOSICIÓN F1', 'encaps', 'encaps',
    `MINI-SIMULACRO 25Q cronometrado (72 s/Q) 16:15-16:45 + corrección y cierre tipo mini_sim 16:45-17:15 (nota /25 → study_sim_scores sim_n = ${f2.dia}) · cola larga ${cb.colaLarga.join(' + ')} · mini-sim de la F1 que no cupo · ítems D${f2.dia}:b_msim y D${f2.dia}:b_msim_corr en ENCAPS → Plan`);
  // v6.08 (14-nov-2026): el CARRIL VIERNES ya no es solo de la quincena final: los pendientes F1 que no caben en el carril B lun-jue van también al
  //   16:15 de los viernes del núcleo con el SIM / PRE-TEST a las 07:15 (vie 8, 15, 22, 29-ene, 5 y 12-feb), tras su corrección de 09:30-12:00
  if (w === 5) {
    const pre = f2.tipo === 'pretest', h = f2.simHora ?? '07:15';
    return bloque('carrilb', '16:15', '17:15', `ENCAPS · CARRIL VIERNES · REPOSICIÓN F1 (${f2.quincena ? 'quincena final, ' : ''}tras el ${pre ? 'PRE-TEST' : 'SIM'} de las ${h})`, 'encaps', 'encaps',
      `banco ${cb.codigo ?? ''} del carril B (eval 5Q + banco 16-20Q + secundario + registro) tras el ${pre ? 'PRE-TEST 2026-II' : 'SIM 100Q'} de las ${h} y su corrección · ítems D${f2.dia}:b_* · cierre APP_CARRIL_B_<fecha>_<código>`);
  }
  return bloque('carrilb', '16:15', '17:15', CARRIL_B_TIT, 'encaps', 'encaps', 'claves b_ · cierre APP_CARRIL_B_<fecha>_<código>');
}
/** v6.07 (fix H4): CORRECCIÓN + CIERRE del simulacro con hora propia (en la fila es el ítem D{dia}:i_sim_corr de ENCAPS → Plan).
 *  v6.07 (fix rev. e5fd4bd #3/#4): la franja sale de encapsFranjasF2.franjaCorrSimDe, la MISMA que pinta ENCAPS → Plan › Horario con la fila viva
 *  y que da la hora y la duración del ítem: SIM / PRE-TEST de las 07:15 → 09:30-12:00 (corrección + CIERRE 09:30-11:00 + los 2 códigos peores
 *  11:00-12:00; antes el pre-test del vie 8-ene no tenía bloque y el Horario pintaba 09:30-10:30 con un ítem de 60′) · SIM / dress de las 11:00 →
 *  16:15-17:15 si ese 16:15 está libre (vie 19 · 26-feb; jue 11-mar, D-2: corrección del dress → hoja de errores del D-1) y 18:00-18:45 si el 16:15
 *  es del carril B (lun 1 · mié 3 · vie 5-mar), con el ítem en 45′ (antes 60′). El CIERRE SEMANAL ya no va dentro: tiene su bloque (bloqueCierreSemanal).
 *  Si mañana es REPASO de la quincena, la corrección A FONDO es ese repaso de las 07:15. */
function bloqueCorrSim(iso: string, f2: EncapsF2Dia | null, hora: string, conCarrilB: boolean, pretest = false): BloqueV6 {
  const c = franjaCorrSimDe(hora, conCarrilB);
  const it = `${f2 ? `ítem D${f2.dia}:i_sim_corr de ENCAPS → Plan` : 'ítem i_sim_corr del día en ENCAPS → Plan'} (${c.min}′)`;
  const cierre = `CIERRE tipo ${pretest ? 'pre-test' : 'simulacro'} (nota /100 → study_sim_scores sim_n = ${f2?.simN ?? f2?.dia ?? 'dia'} · % ciego → study_progress)`;
  if (iso === D2_ENCAPS || f2?.tipo === 'dress_rehearsal') return bloque('encaps-corr', c.ini, c.fin, 'ENCAPS · corrección del DRESS REHEARSAL (D-2) → hoja de errores', 'encaps', 'encaps',
    `📊 ${it}: corrección por código v3 y por formato + ${cierre} → la hoja de errores que mañana (D-1, medio día) solo se LEE · sin material nuevo ni banco`);
  if (c.peoresDesde) return bloque('encaps-corr', c.ini, c.fin, `ENCAPS · corrección${pretest ? ' del PRE-TEST' : ''} ${c.ini}-${c.peoresDesde} + 2 códigos peores ${c.peoresDesde}-${c.fin}`, 'encaps', 'encaps',
    `📊 ${it}: ${c.ini}-${c.peoresDesde} corrección por código v3 y por formato + ${cierre} · ${c.peoresDesde}-${c.fin} los 2 códigos peores del ${pretest ? 'pre-test' : 'SIM'} (banco de esos 2 códigos)${pretest ? ' · la regeneración por índice de brecha (--pretest) va el fin de semana, no hoy' : ''}`);
  return bloque('encaps-corr', c.ini, c.fin, 'ENCAPS · corrección del SIM 100Q + 2 códigos peores', 'encaps', 'encaps',
    `📊 ${it}: corrección por código v3 y por formato + ${cierre} + los 2 códigos peores${REPASO_QUINCENA_F2.has(addDias(iso, 1)) ? ' · la corrección A FONDO es mañana 07:15 (REPASO de la quincena)' : ''}`);
}
/** v6.07 (fix rev. e5fd4bd #5): CIERRE SEMANAL del ENCAPS (gen_encaps_semana.js --pull → --semana) en el día de SIM / pre-test que cierra la semana,
 *  con su ítem D{dia}:i_semana en ENCAPS → Plan y su bloque en el Horario (encapsFranjasF2.franjaCierreSemanalDe): 18:00-18:45 (la serie 18:00 del
 *  Calendar, «viernes: --pull y cierre semanal») · 18:45-19:00 tras la corrección de las 18:00 (vie 5-mar). Antes era «EVAL 20Q (10 + 10) · cierre
 *  semanal», solo en el Home: la fila no trae ese tramo (sin extra.loop), ENCAPS → Plan no tenía ítem ni el Horario bloque; y el viernes no lleva
 *  EVAL 20Q (la evaluación del día es el simulacro; el «10 del sub-eje del día» no existe un día de SIM). */
function bloqueCierreSemanal(f2: EncapsF2Dia | null, hora: string, conCarrilB: boolean): BloqueV6 {
  const s = franjaCierreSemanalDe(hora, conCarrilB);
  // v6.10u (auditoría c19 · vetadas #14): cada orden ENTERA (antes «… --pull (…) → --semana (…)» y el nombre «CIERRE SEMANAL (--pull → --semana)»:
  //   flags sueltos que, pegados tal cual, fallan)
  return bloque('encaps-semana', s.ini, s.fin, 'ENCAPS · CIERRE SEMANAL', 'encaps', 'encaps',
    `📈 ${f2 ? `ítem D${f2.dia}:i_semana` : 'ítem i_semana del día'} de ENCAPS → Plan (${s.min}′): node DATA/_scripts/gen_encaps_semana.js --pull (rondas de la semana desde la app → registro v3) → node DATA/_scripts/gen_encaps_semana.js --semana (% ciego por código vs vector v3, temas calientes, alerta de mini-sims → SEMANAS/semana_<lunes>.md, para la revisión del sábado)${s.ini === '18:00' ? '' : ' · al terminar la corrección de las 18:00 (el 16:15 es del carril B)'}`);
}
/** v6.07 (fix): SIM 100Q de las 11:00 (detalle común): 07:15-11:00 queda SIN bloque en la quincena (mañana de examen) y la corrección tiene su bloque. */
const detalleSim11 = (iso: string, conCarrilB: boolean): string => { const c = franjaCorrSimDe('11:00', conCarrilB); return `corrección + CIERRE en su bloque (${c.ini}-${c.fin}) + 2 códigos peores${SIM_QUINCENA.has(iso) ? ' · 07:15-11:00 sin bloque: mañana de examen (desayuno, traslado simulado), como el D-2' : ''}`; };
/** v6.07 (fix H3): «D-4» / «D-3» de una fecha de la cola (COLA_F2 = [D-5 … D-1]). */
const dColaDe = (iso: string): string => { const k = COLA_F2.indexOf(iso); return k >= 0 ? `D-${COLA_F2.length - k}` : ''; };
function bloquesF2(iso: string): { id: PlantillaId; bs: BloqueV6[]; titulo?: string; notas?: string[] } {
  const w = dow(iso);
  const f2 = encapsF2De(iso); // v6.07 (fix): fila sembrada del día (resumen del SQL = Supabase) · null fuera del índice
  const comunes = (): BloqueV6[] => {
    const bs: BloqueV6[] = [];
    if (enRango(iso, VIBE_META.finTaper) && !corteFrenteDe(iso, 'vibecoding')) bs.push(bloque('vibe', '04:15', '05:00', 'IA · VIBECODING (taper por el ENCAPS)', 'vibecoding', 'vibecoding')); // v7.05c: + el corte
    // v7.00 (D3): el Anki USMLE de la pausa es de 0 a 10′ (solo si hay vencidas o nuevas; FSRS 90 %) y el resto es ENCAPS; la sesión USMLE de mantenimiento es la del
    //   sábado 04:15-05:45 (usmle-mant, hasta el sáb 27-feb; antes el «STEP 1 VIVO» 20Q mezcladas y el Anki USMLE de 30′ con FSRS 85 %)
    bs.push(bloque('anki', '05:00', '05:45', 'ANKI · USMLE ≤10′ (solo vencidas o nuevas) + ENCAPS 35′ (ENCAPS::Cifras + APEX::ENCAPS)', 'usmle', 'usmle-anki',
      `Step 1 en PAUSA (mantenimiento) hasta el ${fCorta(FECHAS_V6.step1.reinicio)}: USMLE 05:00-05:10 solo si hay vencidas o nuevas (Good / Again, FSRS 90 %) · la sesión USMLE es la del sábado ${FECHAS_V6.step1.mantenimiento.f2.hora.split('-')[0]} (hasta el ${fCorta(FECHAS_V6.step1.mantenimiento.f2.hasta)})`));
    // v6.05 (fix 24-oct): la franja del SYNAPSE sale de rutinaGuia.synFranjaDe, como en F1 — los días con el ENCAPS a 11:00-13:00 (SIM 100Q #7/#8:
    //   vie 26-feb y vie 5-mar-2027 · D-2) va a 13:00-13:30; antes quedaba fija a 12:30-13:00, solapada 30′ con el SIM
    if (enRango(iso, SYN_PLAN_META.fin) && !corteFrenteDe(iso, 'synapse')) { const [si, sf] = synFranjaDe(iso).franja.split('–'); bs.push(bloque('syn', si ?? '12:30', sf ?? '13:00', "SYNAPSE · 30'", 'synapse', 'synapse')); } // v7.05b: + el corte
    if (!rdCortado(iso)) bs.push(bloqueRD(iso, '13:30', 45)); // v7.05d: + el corte de Derma
    if (enRango(iso, AURUM_PLAN_META.fin) && !corteFrenteDe(iso, 'aurum')) bs.push(bloque('aurum', '14:15', '14:45', "AURUM · 30' (núcleo · DJ-4)", 'aurum', 'aurum')); // v7.05b: + el corte
    if (!corteFrenteDe(iso, 'mir')) bs.push(bloque('mir', '15:15', '16:15', 'MIR · 1 h (DJ-4)', 'mir', 'mir')); // v7.05c: + el corte
    if (enRango(iso, LIV_META.fin) && !corteFrenteDe(iso, 'liviano')) bs.push(bloque('liv', '17:15', '18:00', 'LIVIANO · Academia', 'liviano', 'liviano')); // v7.05a: sin bloque el día de su corte (frentes.cortes)
    const biz = bloqueBiz(iso); // v6.02c (E5): Business hasta su fin (v6.05: mar 23-feb · v6.03: jue 18-feb · v6.02: mar 16-feb)
    if (biz) bs.push(biz);
    return bs;
  };
  if (iso === D2_ENCAPS) {
    const bs = comunes().filter((b) => b.id !== 'liv');
    const c = franjaCorrSimDe('11:00', false);
    bs.push(bloque('encaps', '11:00', '13:00', 'ENCAPS · DRESS REHEARSAL (D-2) 11:00-13:00 · examen completo a la hora real', 'encaps', 'encaps', `sin loop, sin eval 18:00 y sin carril B (§C3) · corrección + CIERRE en su bloque (${c.ini}-${c.fin})`));
    // v6.07 (fix 3): la corrección + CIERRE del dress (ítem D{dia}:i_sim_corr, 60′) no tenía hora en el Home → 16:15-17:15 (sin carril B ni LIVIANO)
    bs.push(bloqueCorrSim(iso, f2, '11:00', false));
    return { id: 'F2-D2', bs };
  }
  // v6.07 (fix rev. e5fd4bd #1): SIM 100Q / PRE-TEST = lo que diga la FILA, en CUALQUIER día L-V (con el examen el 18-abr o el 25-abr el módulo
  //   parcial de la semana santa pone un SIM 100Q a las 07:15 el mié 24-mar: antes se pintaba LOOP 07:15-12:00, sin SIM ni corrección) o, sin índice,
  //   la regla de antes (viernes · SIM de la quincena). Un mismo camino para el viernes y para el lunes / miércoles de la quincena final (lun 1 · mié 3-mar:
  //   SIM 11:00-13:00 en vez del LOOP, 07:15-11:00 sin bloque, CARRIL B 16:15 si la fila lo trae y la corrección del SIM a las 18:00):
  //   · SIM a la hora de la fila (07:15-09:15 · 11:00-13:00, extra.sim.hora) · su CORRECCIÓN (bloqueCorrSim) · CARRIL B / VIERNES si la fila lo trae;
  //   · CIERRE SEMANAL (bloqueCierreSemanal) si el día cierra la semana (encapsFranjasF2.ultimoHabilDeSemana: el viernes; el mié 24-mar en semana santa);
  //   · sin EVAL 18:00 (la fila del SIM no trae extra.loop).
  // v7.03 (sáb 19-dic-2026): del lun 4 al vie 15-ene van las mañanas 11-21 de la PRIMERA PASADA de ENCAPS (la intensiva empieza el lun 18): mañana de temas,
  //   16:15 de F1 y 18:00 de F1; también los viernes (sin SIM)
  const amF2 = encapsMananaDe(iso);
  const esSim = amF2 ? false : f2 ? f2.tipo === 'sim100' || f2.tipo === 'pretest' : w === 5 || SIM_QUINCENA.has(iso);
  if (esSim) {
    const pretest = f2 ? f2.tipo === 'pretest' : iso === FECHAS_V6.encaps.pretest;
    const hora = f2?.simHora ?? (SIM_11.has(iso) ? '11:00' : '07:15');
    const once = hora === '11:00';
    const quincena = f2 ? f2.quincena === 'sim100' : SIM_QUINCENA.has(iso);
    const cb = bloqueCarrilBDe(iso, f2); // v6.07 (fix H2): lun 1 · mié 3-mar = CARRIL B y vie 5-mar = CARRIL VIERNES porque sus filas traen extra.carril_b
    const fin = aHHMM(aMin(hora) + 120);
    const bs = comunes();
    bs.push(pretest
      ? bloque('encaps', hora, fin, 'ENCAPS · PRE-TEST 2026-II 100Q (clave oficial)', 'encaps', 'encaps', 'reordena el núcleo por índice de brecha (--pretest, el fin de semana)')
      : once
        ? bloque('encaps', '11:00', '13:00', quincena ? 'ENCAPS · QUINCENA FINAL · SIM 100Q (11:00-13:00, hora del examen)' : 'ENCAPS · SIM 100Q (11:00-13:00, hora del 2026-I)', 'encaps', 'encaps', detalleSim11(iso, !!cb))
        : bloque('encaps', hora, fin, `ENCAPS · SIM 100Q (${hora}-${fin})`, 'encaps', 'encaps'));
    bs.push(bloqueCorrSim(iso, f2, hora, !!cb, pretest));
    if (cb) bs.push(cb);
    if (ultimoHabilDeSemana(iso)) bs.push(bloqueCierreSemanal(f2, hora, !!cb));
    const aviso = bizAvisoOutputEnteroDe(iso); // v6.07 (fix H6): el OUTPUT de Business de este viernes va entero al sábado (tras el carril SÁBADO)
    return { id: w === 5 ? 'F2-vie' : 'F2', bs, ...(quincena ? { titulo: 'F2 · QUINCENA FINAL · SIM 100Q a la hora del examen (Step 1 en PAUSA)' } : {}), ...(aviso ? { notas: [aviso] } : {}) };
  }
  const cb = bloqueCarrilBDe(iso, f2);
  // v6.08 (14-nov-2026): una MAÑANA ENCAPS de F1 que no cupo en F1 (encapsManana, diaExtra: mar 5-ene, la hoja de reglas del trimestre) va en lugar
  //   del LOOP (la fila de la intensiva trae esa mañana en extra.loop, sin el segmento de las 18:00) y las 18:00 son las suyas («cifras, normas y
  //   flashcards», como en F1): sin EVAL 18:00. El carril B de la tarde sigue.
  if (amF2) {
    const bs = comunes();
    // v6.11 fase 2: la mañana 19/21 (fase «cierre», el plan del mié 30-dic) es el SIMULACRO DE CIERRE 100Q, sin banqueo aparte
    bs.push(bloque('encaps-am', '07:15', '12:00', amF2.fase === 'cierre' ? `ENCAPS · MAÑANA ${amF2.n}/${amF2.de} · SIMULACRO DE CIERRE 100Q + corrección` : `ENCAPS · MAÑANA ${amF2.n}/${amF2.de} (${amF2.resumen.split(' · ')[0].replace(/:.*$/, '')} + banqueo ${amF2.banqueo.n}Q)`, 'encaps', 'encaps', amF2.diaExtra));
    if (!f2 && sesionEncapsDe(iso)) bs.push(bloque('encaps', '16:15', '17:15', 'ENCAPS · 1h banqueo (mantenimiento 2027-I)', 'encaps', 'encaps'));
    else if (cb) bs.push(cb);
    bs.push(bloque('encaps-pm', '18:00', '18:45', `ENCAPS · cifras, normas y flashcards${amF2.pendiente18.length ? ` (+ ${amF2.pendiente18.join(' + ')} en diferido)` : ''}`, 'encaps', 'encaps'));
    return { id: 'F2', bs, titulo: `F2 · ENCAPS primera pasada, mañana ${amF2.n}/${amF2.de} + sesión de las 16:15 (Step 1 en PAUSA)` };
  }
  // v6.07 (fix H3): todo L-J cuya fila es repaso_final SIN loop (quincena: mar 2 · jue 4-mar · cola D-4 / D-3: mar 9 · mié 10-mar) = REPASO 07:15-12:00
  //   con el texto de la fila y sin EVAL 18:00 (el D-5 lun 8-mar, pasada profunda, trae loop y sigue como LOOP + EVAL). Sin índice: la regla (quincena +
  //   D-4 / D-3 de COLA_F2).
  const repaso = f2 ? f2.tipo === 'repaso_final' && !f2.loop : REPASO_QUINCENA_F2.has(iso) || ['D-4', 'D-3'].includes(dColaDe(iso));
  if (repaso) {
    const q = f2 ? f2.quincena === 'repaso' : REPASO_QUINCENA_F2.has(iso);
    const bs = comunes();
    bs.push(bloque('encaps', '07:15', '12:00', q ? 'ENCAPS · QUINCENA FINAL · REPASO (sin material nuevo)' : `ENCAPS · REPASO FINAL ${dColaDe(iso)} (sin material nuevo)`.replace('  ', ' '), 'encaps', 'encaps',
      `${f2?.subtema ?? (q ? 'corrección a fondo del SIM de ayer + errores del registro + cifras + mapas en blanco de los 8 críticos' : 'REPASO FINAL · sin material nuevo: errores del registro + cifras + mapas en blanco de los 8 críticos')} — ítems en ENCAPS → Plan (registro 90′ · cifras 30′ · mapas 60′ · cierre 10′)`));
    if (cb) bs.push(cb);
    return { id: 'F2', bs, titulo: q ? 'F2 · QUINCENA FINAL · repaso (Step 1 en PAUSA)' : `F2 · REPASO FINAL ${dColaDe(iso)} (Step 1 en PAUSA)`.replace('  ', ' ') };
  }
  const bs = comunes();
  // v6.07 (fix 3): el día de SEÑALES (lun 4-ene, fila 38: RE-SCAN 120′ + cierre 15′, sin extra.loop ni EVAL) ya no se pinta como LOOP + EVAL 18:00.
  //   v6.07 (fix rev. e5fd4bd #7): sin índice para la fecha, la regla (el primer día de la intensiva, encaps.intensiva_desde), como los demás tipos.
  const senales = f2 ? f2.tipo === 'senales' : iso === FECHAS_V6.encaps.intensiva_desde;
  // v6.10w (dom 22-nov): el RE-SCAN (120′ + cierre 15′ = 07:15-09:30) deja libre 09:45-12:00: ahí van, a hora fija, el ENCAPS 16:15 del sáb 2-ene
  //   (corrida_s1.extra › encaps, bloquesExtraDe) y la SP 6/11 en diferido (encapsManana.encapsRecuperaDe: el bloque fijo «encaps-rec» de un día L-V)
  const xRS = senales ? bloquesExtraDe(iso) : [];
  const recRS = senales ? encapsRecuperaDe(iso) : null;
  if (xRS.length || recRS) {
    bs.push(bloque('encaps', '07:15', '09:30', 'ENCAPS · RE-SCAN DE SEÑALES 2027-I (sin banco nuevo)', 'encaps', 'encaps',
      `${f2?.subtema ?? 'RE-SCAN DE SEÑALES 2027-I'} — ítems en ENCAPS → Plan (re-scan 120′ · cierre 15′: pesos v3 revisados + RM/NTS nuevas → Anki ENCAPS::Cifras)`));
    bs.push(...xRS);
    if (recRS) bs.push(bloque('encaps-rec', recRS.ini, recRS.fin, recRS.nombre, 'encaps', 'encaps', recRS.tema));
    if (cb) bs.push(cb);
    const nx = notaExtraDe(iso);
    return { id: 'F2', bs, titulo: `F2 · ENCAPS intensiva · RE-SCAN DE SEÑALES 07:15${xRS.length ? ` + ENCAPS ${xRS[0]!.ini} (la sesión del ${fCorta(xRS[0]!.fechaPlan ?? iso)})` : ''}${recRS ? ` + ${recRS.clases.join(' · ')} en diferido ${recRS.ini}` : ''} (Step 1 en PAUSA)`, ...(nx ? { notas: [nx] } : {}) };
  }
  bs.push(senales
    ? bloque('encaps', '07:15', '12:00', 'ENCAPS · RE-SCAN DE SEÑALES 2027-I (sin banco nuevo)', 'encaps', 'encaps',
      `${f2?.subtema ?? 'RE-SCAN DE SEÑALES 2027-I'} — ítems en ENCAPS → Plan (re-scan 120′ · cierre 15′: pesos v3 revisados + RM/NTS nuevas → Anki ENCAPS::Cifras)`)
    : bloque('encaps', '07:15', '12:00', 'ENCAPS · LOOP (repaso D-1/D-7/D-21 · pre-test 10Q · deep prime · 30Q)', 'encaps', 'encaps', '05:00 Anki cifras · 07:15 repaso espaciado (60\') · 08:15 PRE-TEST 10Q ciegas (45\') · 09:00 DEEP PRIME norma/NTS + cifras (120\') · 11:00 CONSOLIDACIÓN 30Q + cierre (60\') · 12:00 registro (15\') — el tipo del día (señales, calentamiento, barrido, repaso final…) está en ENCAPS → Plan'));
  if (cb) bs.push(cb);
  // v6.07 (fix 3): EVAL 18:00 solo si la fila trae el segmento de las 18:00 del loop (f2.eval18); sin índice para la fecha, la regla de antes (siempre,
  //   salvo el día de señales)
  if (f2 ? f2.eval18 : !senales) bs.push(bloque('eval', '18:00', '18:45', 'ENCAPS · EVAL modo examen 20Q a 72 s (10 del sub-eje + 10 de hace 7-21 días)', 'encaps', 'encaps'));
  return { id: 'F2', bs, ...(senales ? { titulo: 'F2 · ENCAPS intensiva · RE-SCAN DE SEÑALES (Step 1 en PAUSA)' } : {}) };
}
function bloquesF3(iso: string, usmle: DiaUSMLEPlan | null): BloqueV6[] {
  const hito = !!usmle && esHito(usmle);
  const r = /\((\d{2}:\d{2})-(\d{2}:\d{2})\)/.exec(usmle?.sub ?? '');
  const [ri, rf] = FRANJA_F3_REENTRADA.hora.split('–');
  const bs: BloqueV6[] = [
    // v6.06 (31-oct-2026): con el D1 en el lun 2-nov el vibecoding (taper S19-S20, deload 5′) y el SYNAPSE (última A-unit) ya no caben antes del
    //   ENCAPS ni en los PROTEGIDOS (vie 12 → lun 15-mar) → siguen en F3 hasta su fin (vibecoding vie 19-mar · SYNAPSE mar 16-mar), a su hora de F1
    //   (04:15 · 12:30, entre el bloque principal y el R↔D); sin plan, la franja queda libre como antes.
    // v6.06 (fix): el bloque se titulaba «SYNAPSE · 30' (cierre F2)» —la F2 de SU currículo— y en F3 se leía como la fase F2 del régimen (la intensiva
    //   ENCAPS, ya cerrada) → «(cierre del plan, tras el ENCAPS)», como el vibecoding de al lado (check_rutina_guia: ningún bloque nombra otra fase)
    ...(enRango(iso, VIBE_META.finTaper) && !corteFrenteDe(iso, 'vibecoding') ? [bloque('vibe', '04:15', '05:00', 'IA · VIBECODING (taper: cierre del plan)', 'vibecoding', 'vibecoding')] : []), // v7.05c: + el corte
    ...(enRango(iso, SYN_PLAN_META.fin) && !corteFrenteDe(iso, 'synapse') ? (() => { const [si, sf] = synFranjaDe(iso).franja.split('–'); return [bloque('syn', si ?? '12:30', sf ?? '13:00', "SYNAPSE · 30' (cierre del plan, tras el ENCAPS)", 'synapse', 'synapse')]; })() : []), // v7.05b (revisión): + el corte
    bloque('anki', '05:00', '05:45', 'USMLE · ANKI AM', 'usmle', 'usmle-anki'),
    hito
      ? bloque('usmle', r ? (r[1] as string) : '07:00', r ? (r[2] as string) : '12:30', 'USMLE · HITO (sustituye al bloque de la mañana)', 'usmle', 'usmle-principal')
      : bloque('usmle', '07:15', '12:00', 'USMLE · BLOQUE PRINCIPAL (Anki → Pre-test → Deep Prime → 30Q)', 'usmle', 'usmle-principal'),
    ...(rdCortado(iso) ? [] : [bloqueRD(iso, '13:30', 45)]), // v7.05d: + el corte de Derma
  ];
  if (enRango(iso, AURUM_PLAN_META.fin) && !corteFrenteDe(iso, 'aurum')) bs.push(bloque('aurum', '14:15', '14:45', "AURUM · 30' (núcleo · DJ-4)", 'aurum', 'aurum')); // v7.05b (revisión): + el corte (como F2)
  if (!corteFrenteDe(iso, 'mir')) bs.push(bloque('mir', '15:15', '16:15', 'MIR · 1 h (DJ-4)', 'mir', 'mir')); // v7.05c: + el corte (como F2)
  bs.push(bloque('reentrada', ri ?? '16:15', rf ?? '17:15', 'USMLE · 16:15 REENTRADA (20Q timed del sistema de la rotación)', 'usmle', 'usmle-principal', usmle?.franjaNota));
  // v6.07 (fix): LIVIANO llega a F3 (LIV_META.fin = lun 22-mar-2027: D86-D90 = mar 16 → lun 22-mar) → 17:15-18:00, su franja de F1/F2, entre la
  //   REENTRADA (16:15-17:15) y la evaluación de las 18:00; antes la plantilla F3 no lo pintaba y esas 5 sesiones no salían en el Home
  // v6.08 (14-nov-2026, lote B2): solo los días con sesión (livDiaDe): el plan se alarga hasta el viernes del caso 16 (vie 2-abr) y deja 2 hábiles SIN
  //   LIVIANO en F3 (mié 31-mar y jue 1-abr: ya se dio todo el temario; gen_liviano_plan.js) → sin bloque vacío esos días
  if (enRango(iso, LIV_META.fin) && livDiaDe(iso)) bs.push(bloque('liv', '17:15', '18:00', 'LIVIANO · Academia (cierre del plan, tras el ENCAPS)', 'liviano', 'liviano'));
  // v6.08 (14-nov-2026, lote B2): Business llega a F3 (sin los PROTEGIDOS ni el D-2 del ENCAPS acaba el vie 19-mar: COLCHÓN 3 mar 16 · OUTPUT S15 mié 17 ·
  //   S16 jue 18 · «extra» vie 19-mar) → 13:00-13:25 como en F1/F2 (rutinaGuia.bizFranjaDe); sin fila de Business, sin bloque
  const bizF3 = bloqueBiz(iso); if (bizF3) bs.push(bizF3);
  bs.push(bloque('eval', '18:00', '18:45', hito ? 'USMLE · registrar el % del hito + corrección' : 'USMLE · Evaluación acumulativa (modo examen)', 'usmle', 'usmle-eval'));
  return bs;
}
// v6.07: la revisión del sábado empieza a las 14:00 en F1 y la transición (antes de la clase en vivo de Theomed) y a las 07:15 en el resto (rutinaGuia.revisionIniDe)
const SABADO_REVISION = (iso: string): BloqueV6 => { const ini = revisionIniDe(iso); return bloque('revision', ini, aHHMM(aMin(ini) + 30), 'REVISIÓN SEMANAL (DATA/REVISION_SEMANAL.md)', 'revision', 'revision'); };
/**
 * v6.06 (31-oct-2026): CARRIL SÁBADO de la intensiva ENCAPS (09:30-10:30, gen_encaps_intensivo_2027.js → encapsGuia.encapsSabadoDe): los
 * pendientes F1 que ya no caben en los días de reposición lun-jue del carril B (v6.06: sáb 9, 16, 23, 30-ene y 6-feb). Va tras la revisión
 * 07:15, el STEP 1 VIVO 07:45-09:15 y el cierre Business 09:15. v6.07 (fix H6): MANDA EL SQL — el bloque va SIEMPRE a la hora de extra.carril_sabado
 * (09:30-10:30) y es Business el que se mueve tras el carril si no cabe antes (rutinaGuia.bizCierreDe: el OUTPUT entero de los viernes de SIM 11:00 →
 * sáb 20 · 27-feb · 6-mar 10:30-11:10); antes el carril se corría al terminar Business (09:55-10:55) y el Home no cuadraba con ENCAPS → Plan.
 * Los ítems (claves D{dia del viernes}:s_*) los pinta ENCAPS → Plan desde la fila viva del viernes host.
 * v6.08 (14-nov-2026): el carril pasa a 14:00-15:00 (gen_encaps_intensivo_2027.js --sabado-hora: 09:30-10:30 caía dentro del gimnasio de 08:30-14:00)
 * y, con el re-flujo por fecha de los pendientes, ocupa 8 sábados (9-ene → 27-feb; el sáb 6-mar queda libre). La hora sigue saliendo del SQL.
 */
function bloqueEncapsSabado(iso: string): BloqueV6[] {
  const s = encapsSabadoDe(iso);
  if (!s) return [];
  const dur = aMin(s.fin) - aMin(s.ini);
  const ini = s.ini; // v6.07 (fix H6): la hora del SQL (Business se mueve, no el carril)
  const que = s.tipo === 'mini_sim' ? `MINI-SIMULACRO 25Q (72 s/Q) + corrección · cola larga ${s.colaLarga.join(' + ')} · nota /25 sim_n ${s.simN ?? s.host.dia}`
    : `banco ${s.codigo}${s.subEje ? ` · ${s.subEje}` : ''} (eval 5Q + 16-20Q + secundario ${s.secundarios.join(' + ') || '—'} + registro)`;
  const dom = dow(iso) === 0; // v7.00: + el CARRIL DOMINGO (09:30-10:30 en F2, tras las clases en diferido), claves o_*
  return [bloque('encaps-sab', ini, aHHMM(aMin(ini) + dur), `ENCAPS · CARRIL ${dom ? 'DOMINGO' : 'SÁBADO'} · REPOSICIÓN F1 (${s.tipo === 'mini_sim' ? 'mini-sim 25Q' : s.codigo})`, 'encaps', 'encaps',
    // v6.10i (sin bitácora en los textos que lee Joseph): sin «(v6.0X)» ni «fila mant. N de la F1 v6.0X (fecha)»: es una sesión de F1 que no cupo
    `REPOSICIÓN F1 · ${que} — ${iso < FECHAS_V6.encaps.intensiva_desde ? 'sesión de las 16:15 de F1 que no cupo entre semana (v7.01: carril SÁBADO de F1)' : 'sesión de F1 que no cupo en la F1 ni en el carril B lun-jue'} · ítems en ENCAPS → Plan (D${s.host.dia}, claves ${dom ? 'o_*' : 's_*'})`)];
}
/** v6.02c (E5): extras del sábado (Business tras la revisión · Anki 19:00 en F1) y del domingo (Feynman · Anki opcional en F1).
 *  v6.07: el PC del sábado pasa al DOMINGO (bloquePCDomingo, flexible); el sábado conserva su SYNAPSE A/B/C (bloqueSynSabado). */
function extrasSabado(iso: string, conAnki: boolean): BloqueV6[] {
  const bs: BloqueV6[] = [];
  bs.push(...bloqueSynSabado(iso));
  bs.push(...bloqueSynCola(iso)); // v6.09b lote 1-ter: hueco de F1 con hora (sáb 26-dic 07:15)
  // v6.10c: un sábado con Business a hora fija (corrida_s1.extra; sáb 2-ene 21:30) lo pinta bloquesExtraDe (bloqueCorrido), no aquí
  // v6.11 fase 2: solo en la TRANSICIÓN (sáb 2-ene) el Business a hora fija quita el cierre del sábado; en F1 (sáb 28-nov: OUTPUT S1 1/2 a las 07:15) el cierre
  //   sigue (07:45), con un id propio («biz-cierre»: dos bloques de Business el mismo día)
  const bizX = extraCorridaDe(iso).some((x) => x.frente === 'business');
  // v7.05a (lun 21-dic-2026): …y solo si ese sábado tiene de verdad el cierre (sáb 26-dic: Business 04:30 recupera el corte del lun 21 y no hay cierre; sin
  //   esto bloqueBiz devolvía la franja L-V de plan, 13:00-13:25, dentro del gimnasio)
  const biz = bizX && (faseV6(iso) === 'TRANSICION' || !bizFranjaDe(iso)?.cierre) ? null : bloqueBiz(iso); if (biz) bs.push(bizX ? { ...biz, id: 'biz-cierre' } : biz);
  if (conAnki) bs.push(bloque('anki-sab', '21:30', '22:00', /* v6.07b: sáb gimnasio 08:30-14:00 + baile 17:00-20:00 */ 'USMLE · ANKI del sábado (cola FSRS)', 'usmle', 'usmle-anki', 'Solo vencidas de APEX::USMLE (nuevas = 0 el sábado) · telemetría al terminar'));
  return bs;
}
function extrasDomingo(iso: string): BloqueV6[] {
  const fase = faseV6(iso);
  // v6.07: en F3 el domingo solo trae el PC si el vibecoding lo tiene (el taper llega al dom 21-mar-2027; de 0′ = sin bloque, va en las notas)
  if (fase === 'F3') { const pc = bloquePCDomingo(iso); return pc ? [pc] : []; }
  if (fase !== 'F1' && fase !== 'F2' && fase !== 'TRANSICION') return [];
  const bs: BloqueV6[] = [];
  // v6.07: domingo FLEXIBLE (sin hora fija): ENCAPS opcional 4 h (F1 y transición, con el simulacro del día) · SHIP del vibecoding · Feynman
  const dom = encapsDomingoDe(iso);
  // v6.07d: nombre, hora y minutos salen de encapsManana (domingos de 2 h con banqueos o con el simulacro solo; por defecto, 4 h)
  // v6.10w: + a hora fija · v6.10x (remate): sus minutos son los de ESTUDIO (encapsManana.min: el calentamiento del dom 10-ene, 345′ sin el almuerzo de 12:00-12:30)
  // v7.01 (rev. chat de plan): a hora fija en TRAMOS (dom 3-ene 04:15-05:45 + 07:15-…) = un bloque por tramo (encaps-dom · encaps-dom2 · encaps-dom3), cada uno con su guía
  if (dom?.tramos && dom.tramos.length > 1) dom.tramos.forEach((t, i) => bs.push({ ...bloque(i === 0 ? 'encaps-dom' : `encaps-dom${i + 1}`, t.ini, t.fin, t.nombre, 'encaps', 'encaps', t.tema), min: t.min }));
  else if (dom) bs.push(dom.fija ? { ...bloque('encaps-dom', dom.fija[0], dom.fija[1], dom.nombre, 'encaps', 'encaps', dom.tema), min: dom.min } : bloque('encaps-dom', null, null, dom.nombre, 'encaps', 'encaps', dom.tema, dom.min, dom.hora));
  const pc = bloquePCDomingo(iso); if (pc) bs.push(pc);
  // v7.01g (sáb 5-dic-2026, chat VIBE → chat de plan, punto 2): el dom 13 y el 27-dic el Feynman va DENTRO del IA del domingo (feynmanDentroShipDe: al final del
  //   CERRAR del SHIP S1, solo con 3/4 · al empezar el AVANZAR) → sin bloque aparte; su guía va en el bloque PC (TodayMission)
  const g = feynmanDentroShipDe(iso) ? null : guiaFeynmanDe(iso);
  if (g) bs.push(bloque('feynman', null, null, 'IA · FEYNMAN del proyecto (opcional, 10′)', 'vibecoding', 'vibecoding', undefined, g.totalMin, `flexible · ${fmtH(g.totalMin)}`));
  // mar 24-nov-2026: + el bloque USMLE a hora fija del domingo (usmleGuia.USMLE_FIJO: dom 6-dic 10:10-10:52, «Anki Almost Broke Me…» entero + el manual FSRS de la
  //   configuración que no se hizo el mar 24; corrida_s1.config_anki); su guía es la de esa franja (TodayMission › usmle-anki)
  const fxU = fase === 'F1' ? USMLE_FIJO[iso] : undefined;
  if (fxU) bs.push(bloque('anki-fsrs', fxU.ini, fxU.fin, fxU.nombre, 'usmle', 'usmle-anki', fxU.detalle));
  if (fase === 'F1') bs.push(bloque('anki-dom', '16:45', '17:00', /* v6.07b: dom baile 17:00-20:00 */ "USMLE · ANKI del domingo (opcional, ≤15')", 'usmle', 'usmle-anki', 'Opcional y no se registra: solo vencidas (el lunes 05:00 lo absorbe)'));
  return bs;
}

// ── F4 (SERUMS): FRANJAS_F4 por turno ──
const FRENTE_F4: Record<string, PlanBloque> = { step1: 'usmle', hito: 'usmle', mir: 'mir', 'research-derma': 'research-derma', serums: 'serums', gimnasio: 'gimnasio', vida: 'vida' };
/** De una franja §B4.1 a bloque. `turnoH` elige la variante de las entradas mixtas de la plantilla H («(turno T)» / «(día L)»). */
function franjaABloque(f: FranjaF4, i: number, turnoH: 'T' | 'L' | null): BloqueV6 | null {
  let hora = f.hora;
  if (turnoH) {
    const marcaT = /\(turno T\)|\(T\)/, marcaL = /\(día L\)|\(L\)/;
    if (hora.includes(' · ') && marcaT.test(hora) && marcaL.test(hora)) {
      const seg = hora.split(' · ').find((s) => (turnoH === 'T' ? marcaT : marcaL).test(s));
      hora = (seg ?? hora).replace(/\s*\((turno T|día L|T|L)\)/, '').trim();
    } else if (marcaT.test(hora) && turnoH !== 'T') return null;
    else if (marcaL.test(hora) && turnoH !== 'L') return null;
    else hora = hora.replace(/\s*\((turno T|día L|T|L)\)/, '').trim();
  }
  const plan = FRENTE_F4[f.frente] ?? 'vida';
  const frente: Frente | null = f.frente === 'mir' ? 'mir' : f.frente === 'research-derma' ? 'research-derma'
    : f.frente === 'step1' || f.frente === 'hito' ? (/BLOQUE|HITO/.test(f.fase) || !/anki/i.test(f.fase) ? 'usmle-principal' : 'usmle-anki') : null;
  const r = RANGO.exec(hora), p = PUNTO.exec(hora);
  const ini = r ? (r[1] as string) : p ? (p[1] as string) : null;
  const fin = r ? (r[2] as string) : p ? (p[1] as string) : null;
  const tm = /tiempo muerto|guardia|cuando se pueda/i.test(hora);
  const minDecl = f.frente === 'mir' && !ini ? 60 : f.frente === 'research-derma' && (!ini || tm) ? 30 : /Anki USMLE 25'/.test(f.fase) && !ini ? 25 : undefined;
  const b = bloque(`f4-${i}`, ini, fin, f.fase, plan, frente, undefined, minDecl, hora);
  // franjas «07:00–13:00 (tiempo muerto)»: el R↔D va DENTRO del turno → 30' declarados, no las 6 h del rango
  if (tm && ini && f.frente === 'research-derma') return { ...b, min: 30 };
  return b;
}
/** Variante del turno T según la hora de inicio de la posta (§B4.1): 12:00-18:00 explícita · 14:00-20:00 = todo +30'. */
function varianteT(bs: BloqueV6[], horaInicio: string | null): { bs: BloqueV6[]; nota: string | null } {
  if (horaInicio === '14:00') {
    return { bs: bs.map((b) => ({ ...b, ini: desplazar(b.ini, 30), fin: desplazar(b.fin, 30), hora: b.ini ? b.hora.replace(/\d{2}:\d{2}/g, (h) => aHHMM(aMin(h) + 30)) : b.hora })), nota: "turno T 14:00-20:00 → todo +30' y dormir 21:30-04:30 (§B4.1)" };
  }
  if (horaInicio === '12:00') {
    const v: BloqueV6[] = [
      bloque('f4-v0', '04:00', '04:00', 'Despertar', 'vida', null),
      bloque('f4-v1', '04:05', '06:05', 'STEP 1 · BLOQUE A (2 h): contenido nuevo (la fila del día)', 'usmle', 'usmle-principal'),
      bloque('f4-v2', '06:10', '07:00', 'Ducha + desayuno (el gimnasio pasa a las 19:00)', 'vida', null),
      bloque('f4-v3', '07:00', '09:30', 'STEP 1 · BLOQUE B: 40Q timed + revisión (qDiaT: AMBOSS / incorrectas uWorld)', 'usmle', 'usmle-principal'),
      bloque('f4-v4', '09:30', '09:55', 'Anki USMLE', 'usmle', 'usmle-anki'),
      bloque('f4-v5', '09:55', '10:55', 'MIR 1 h (DJ-4)', 'mir', 'mir'),
      bloque('f4-v6', '10:55', '11:20', 'Almuerzo · salida 11:20', 'vida', null),
      bloque('f4-v7', '12:00', '18:00', 'SERUMS · turno TARDE (12:00-18:00)', 'serums', null),
      bloque('f4-v8', '12:00', '18:00', "Research ↔ Derma 30' en tiempo muerto de la posta (DJ-4)", 'research-derma', 'research-derma', undefined, 30, '12:00–18:00 (tiempo muerto)'),
      bloque('f4-v9', '19:00', '20:00', 'Gimnasio', 'gimnasio', null),
      bloque('f4-v10', '21:00', '21:00', 'Dormir', 'vida', null),
    ];
    v[8] = { ...(v[8] as BloqueV6), min: 30 };
    return { bs: v, nota: 'turno T 12:00-18:00 → bloque B 07:00-09:30 · Anki 09:30 · MIR 09:55-10:55 · salida 11:20 · gimnasio 19:00-20:00 (§B4.1)' };
  }
  return { bs, nota: null };
}
function bloquesDePlantilla(p: PlantillaF4, turnoH: 'T' | 'L' | null): BloqueV6[] {
  return (FRANJAS_F4[p] ?? []).map((f, i) => franjaABloque(f, i, turnoH)).filter((b): b is BloqueV6 => !!b);
}
/** v6.05 (fix 24-oct): AURUM en F4 (sus 2 últimas sesiones, lun 3 / mar 4-may-2027 con el D1 en el lun 26-oct; v6.06: las 7 últimas, D124-D130 = lun 3 → mar 11-may, con el D1 en el lun 2-nov) = 30′ en el tiempo muerto del
 *  turno tras los 30′ de R↔D (rutinaGuia.ventanaAurumF4): M → 07:30–13:00 (tiempo muerto) · T → 13:30–19:00 · L → 16:50–17:20 · G → sin hora.
 *  Solo si ese día hay sesión de AURUM (aurumDiaDe); también en los días de hito (plantilla H). Nada se recorta. */
function conAurumF4(iso: string, bs: BloqueV6[], notas: string[]): BloqueV6[] {
  if (!enRango(iso, AURUM_PLAN_META.fin) || !aurumDiaDe(iso)) return bs;
  const rd = bs.find((b) => b.plan === 'research-derma') ?? null;
  const v = ventanaAurumF4(rd);
  const b = v
    ? { ...bloque('aurum', v.ini, v.fin, `AURUM · 30' ${v.tm ? 'en tiempo muerto de la posta, tras el R↔D' : 'tras el R↔D'} (cierre del plan · DJ-4)`, 'aurum', 'aurum', undefined, 30, v.tm ? `${v.ini}–${v.fin} (tiempo muerto)` : undefined), min: 30 }
    : bloque('aurum', null, null, "AURUM · 30' en tiempo muerto de la guardia (cierre del plan · DJ-4)", 'aurum', 'aurum', undefined, 30, 'tiempo muerto');
  notas.push(`AURUM cierra el ${fCorta(AURUM_PLAN_META.fin)}: sus últimas sesiones van a 30′ ${v ? `desde las ${v.ini}` : 'en tiempo muerto'}, justo después del R↔D (nada se recorta).`); // v7.00: sin la etiqueta «corrimientos v6.05-v6.06»
  return [...bs, b];
}
/** v7.03 (sáb 19-dic-2026 · todo desde cero el lun 21-dic, sin comprimir): los CIERRES de SYNAPSE (→ vie 14-may-2027) y LIVIANO (D89 lun 3 y D90 vie 7-may) caen
 *  en las 2 primeras semanas del SERUMS. La misma solución que AURUM: SYNAPSE = 30′ en el tiempo muerto del turno, tras los 30′ de AURUM (turno M: 08:00–13:00,
 *  guía 08:00 = rutinaGuia.synFranjaDe; T · L · G: sin hora) · LIVIANO = su 17:15–18:00 de siempre si el turno la deja libre (M: entre el MIR y la cena); si no, sin hora. */
function conCierresF4(iso: string, bs: BloqueV6[], notas: string[]): BloqueV6[] {
  const extra: BloqueV6[] = [];
  if (enRango(iso, SYN_PLAN_META.fin) && guiaSynapseDe(iso)) {
    const ini = synFranjaDe(iso).franja.slice(0, 5); // 08:00 (turno M = PISO)
    const v = ventanaAurumF4(bs.find((b) => b.plan === 'research-derma') ?? null);
    const enM = !!v && v.tm && v.ini <= ini && aMin(v.fin) >= aMin(ini) + 30;
    extra.push(enM
      ? { ...bloque('syn', ini, v.fin, "SYNAPSE · 30' en tiempo muerto de la posta, tras el R↔D y el AURUM (cierre del plan)", 'synapse', 'synapse', undefined, 30, `${ini}–${v.fin} (tiempo muerto)`), min: 30 }
      : bloque('syn', null, null, "SYNAPSE · 30' en tiempo muerto del turno (cierre del plan)", 'synapse', 'synapse', undefined, 30, 'tiempo muerto'));
    notas.push(`SYNAPSE cierra el ${fCorta(SYN_PLAN_META.fin)}: sus últimas sesiones van a 30′ ${enM ? `desde las ${ini}` : 'en tiempo muerto del turno'} (nada se recorta).`);
  }
  if (enRango(iso, LIV_META.fin) && livDiaDe(iso)) {
    const libre = !bs.some((b) => b.ini && b.fin && !/tiempo muerto/i.test(b.hora) && aMin(b.ini) < aMin('18:00') && aMin(b.fin) > aMin('17:15'));
    extra.push(libre
      ? bloque('liv', '17:15', '18:00', 'LIVIANO · Academia (cierre del plan, tras el ENCAPS)', 'liviano', 'liviano')
      : bloque('liv', null, null, "LIVIANO · Academia 45' en tiempo muerto del turno (cierre del plan, tras el ENCAPS)", 'liviano', 'liviano', undefined, 45, 'tiempo muerto'));
  }
  return extra.length ? [...bs, ...extra] : bs;
}
/** v6.05 (fix 24-oct): R↔D de F4 en un día cuyo ciclo ya CERRÓ (v6.06: Derma c2 → mié 4-ago-2027 · Research c2 → sáb 11-sep-2027; v6.05: vie 30-jul ·
 *  sáb 4-sep; el examen pasó al lun 25-oct en la v6.04b y F4 llega al 22-oct; las fechas salen de DERMA_CICLO2_META / DAILY_META_2027, no de este
 *  texto): antes el bloque salía vacío («sin átomo hoy») ~50 días-plan. Ahora lleva un contenido DEFINIDO de
 *  mantenimiento, sin material nuevo (DJ-4: R↔D ≥ 30′): Derma = la «segunda pasada FSRS de fallos» con la que cierra su ciclo 2 (APEX::DERMA);
 *  Research = inbox editorial de lo enviado (SR-1, carta, tesis, case report). El ciclo 3 se planifica tras el Step 1 (decisión de Joseph). */
function rdCicloCerrado(iso: string, bs: BloqueV6[]): BloqueV6[] {
  const tipo = diaEstudioTipo(isoADate(iso));
  const fin = tipo === 'research' ? RESEARCH_META_2027.fin : tipo === 'derma' ? DERMA_CICLO2_META.fin : null;
  if (!fin || iso <= fin) return bs;
  const det = tipo === 'derma'
    ? `Derma: el ciclo 2 cerró el ${fCorta(fin)} → 30′ de mantenimiento sin material nuevo: vencidas de APEX::DERMA en Anki (2.ª pasada FSRS de los fallos, como el cierre del ciclo 2). El ciclo 3 se planifica tras el Step 1.`
    : `Research: el ciclo 2 cerró el ${fCorta(fin)} → 30′ de mantenimiento sin átomo nuevo: inbox de revisores/editorial de lo enviado (SR-1 · carta · research letter · case report: rebuttal o revisión en ≤ 7 días con la plantilla de X-2) + Mesa editorial al día. El ciclo 3 (SR-2) se planifica tras el Step 1.`;
  return bs.map((b) => (b.plan === 'research-derma' ? { ...b, nombre: `${tipo === 'derma' ? 'DERMA' : 'RESEARCH'} · 30' (DJ-4) — ciclo cerrado, mantenimiento`, detalle: det } : b));
}
/** v6.05 (fix 24-oct): en un hito largo (Free 120 + 4 bloques ≥ 280Q, vie 8-oct-2027 07:00–16:30) el R↔D fijo 16:20–16:50 del día L se solapaba
 *  con el hito → pasa a 10′ después de que termine (16:40–17:10); el de tiempo muerto (turno T) no cambia. Los bloques de vida que caen
 *  DENTRO del hito (almuerzo) pasan a «en los descansos del hito» (sin hora propia). */
function trasHito(bs: BloqueV6[], hitoFin: string | null, notas: string[]): BloqueV6[] {
  if (!hitoFin) return bs;
  const f = aMin(hitoFin);
  return bs.map((b) => {
    if (!b.ini || !b.fin || b.ini === b.fin || /tiempo muerto/i.test(b.hora) || (b.plan === 'usmle' && b.frente === 'usmle-principal')) return b;
    if (aMin(b.ini) >= f) return b;
    if (b.plan === 'research-derma') {
      const ini = aHHMM(f + 10), fin = aHHMM(f + 10 + (aMin(b.fin) - aMin(b.ini)));
      notas.push(`R↔D después del hito: ${ini}–${fin} (el hito termina a las ${hitoFin}).`);
      return { ...b, ini, fin, hora: `${ini}–${fin}` };
    }
    if (b.plan === 'vida' && aMin(b.ini) >= aMin('07:00')) return { ...b, ini: null, fin: null, hora: 'en los descansos del hito', min: null };
    return b;
  });
}

// ── API ──
/** Plantilla del día SIN la semana corrida (= la de siempre). La usa `plantillaDelDia`, que aplica la corrida del 19 al 25-oct. */
function plantillaBase(iso: string, turno?: Turno): PlantillaDia {
  const fase = faseV6(iso);
  const prot = motivoProtegido(iso);
  const feriado = esFeriado(iso);
  const enSerums = iso >= FECHAS_V6.serums.inicio;
  const it = infoTurno(iso);
  const turnoEf: Turno | null = enSerums ? (turno ?? it.turno) : null;
  const est = estadoUSMLE(iso);
  const usmleExacto = est.estado === 'PLAN' && est.exacto ? est.dia : null;
  const base: PlantillaDia = {
    fecha: iso, fase, plantilla: 'F1', titulo: '', turno: turnoEf, turnoMarcado: enSerums ? (turno != null || it.marcado) : false,
    horaInicio: enSerums ? it.horaInicio : null, protegido: prot, feriado, usmle: usmleExacto, hito: null, extra: [], bloques: [], notas: [],
  };
  const out = (plantilla: PlantillaId, titulo: string, bloques: BloqueV6[], extra: Partial<PlantillaDia> = {}): PlantillaDia =>
    ({ ...base, plantilla, titulo, bloques: ordenar(suspenderResearch(iso, bloques)), ...extra }); // v7.00: + RESEARCH EN SUSPENSO
  const w = dow(iso);

  // 1) días protegidos (A3): solo lo indicado
  if (prot) {
    if (iso === FECHAS_V6.step1.ritual) {
      const t = turnoEf ?? 'M';
      const posta = t === 'T' ? bloque('serums', '13:00', '19:00', 'SERUMS · turno TARDE', 'serums', null) : t === 'M' ? bloque('serums', '07:00', '13:00', 'SERUMS · turno MAÑANA', 'serums', null)
        : t === 'G' ? bloque('serums', null, null, 'SERUMS · GUARDIA', 'serums', null, undefined, undefined, 'guardia') : bloque('serums', null, null, 'sin posta hoy', 'vida', null, undefined, undefined, '—');
      return out('RITUAL', `RITUAL de test-day · ${prot}`, [posta, bloque('ritual', null, null, 'SIN ESTUDIO · ritual de test-day: permiso impreso + digital, 2 ID idénticas, Ziploc por break, pasaje, ruta y dormir', 'usmle', null, undefined, undefined, 'todo el día')],
        { notas: ['Día protegido: sin MIR, Research, Derma ni AURUM (§A3).'] });
    }
    if (iso === FECHAS_V6.step1.viaje_d1) return out('VIAJE', `D-1 · ${prot}`, [bloque('viaje', null, null, 'VIAJE Huancayo → Lima · sin estudio · dormir ≥7 h cerca del Prometric', 'vida', null, undefined, undefined, 'todo el día')]);
    if (iso === FECHAS_V6.step1.examen) return out('EXAMEN', `EXAMEN Step 1${FECHAS_V6.step1.provisional ? ' (PROVISIONAL)' : ''}`, [bloque('examen', '07:00', '16:00', 'EXAMEN USMLE STEP 1 · Prometric', 'usmle', null)]);
    if (iso === DERIVADOS_V6.d1HabilEncaps) {
      return out('PROTEGIDO', `${prot} · ENCAPS medio día`, [
        bloque('anki', '05:00', '05:45', 'ANKI · ENCAPS::Cifras + USMLE mantenimiento', 'usmle', 'usmle-anki'),
        bloque('encaps', '07:15', '12:00', 'ENCAPS · MEDIO DÍA (D-1 hábil): repaso ligero + logística · nada nuevo · tarde libre', 'encaps', 'encaps'),
      ], { notas: ['Día protegido: sin MIR, Research, Derma ni AURUM (§A3; si prefieres tu hora de MIR esta tarde, es decisión tuya, §I).'] });
    }
    if (iso === FECHAS_V6.encaps.examen) return out('PROTEGIDO', `EXAMEN ENCAPS${FECHAS_V6.encaps.provisional ? ' (PROVISIONAL)' : ''}`, [bloque('encaps', '11:00', '13:00', `EXAMEN ENCAPS / SERUMS 2027-I${FECHAS_V6.encaps.provisional ? ' · PROVISIONAL (se fija con la convocatoria)' : ''}`, 'encaps', null)]);
    return out('PROTEGIDO', `DÍA PROTEGIDO · ${prot}`, [], { notas: ['Sin sesión de ningún plan (§A3). Descanso.'] });
  }
  // 2) SKIP (sin sesión de ningún plan)
  // v6.07e: el 31-dic de 2026 es día de estudio (la semana corrida pone ahí el último día de F1) → la lista no lo nombra ese año
  // v6.08: sin semana corrida; el 31-dic de 2026 es el día extra SOLO ENCAPS (arriba) → la lista tampoco lo nombra
  // v6.08 (14-nov-2026): el jue 31-dic-2026 es un DÍA EXTRA SOLO ENCAPS (encapsManana, diaExtra: las 2 mañanas de F1 que no cupieron + SP 6/11 a las
  //   18:00): sigue siendo SKIP para el Step 1 y los planes secundarios, así que solo lleva la mañana ENCAPS 07:15-12:00 y su 18:00
  // v6.09 (16-nov-2026): el jue 31-dic-2026 deja de ser SKIP (recupera el lun 16-nov, que no se estudió) → es un DÍA DE PLAN completo de la transición
  //   (más abajo, case 'TRANSICION': bloquesHabilTransicion). Esta rama (SKIP con mañana ENCAPS) queda para un SKIP futuro con día extra solo-ENCAPS;
  //   la nota del 25-dic / 1-ene ya no nombra el 31-dic como sin sesión ni como «solo ENCAPS»
  if (SKIP_V6.has(iso)) {
    const amX = encapsMananaDe(iso);
    if (amX) return out('TRANSICION', `Día extra SOLO ENCAPS · mañana ${amX.n}/${amX.de}${amX.pendiente18.length ? ` + ${amX.pendiente18.join(' + ')} a las 18:00` : ''}`, [
      bloque('encaps-am', '07:15', '12:00', `ENCAPS · MAÑANA ${amX.n}/${amX.de} (teoría Theomed → post-test → banqueo → corrección → tarjetas)`, 'encaps', 'encaps', amX.diaExtra),
      bloque('encaps-pm', '18:00', '18:45', `ENCAPS · cifras, normas y flashcards${amX.pendiente18.length ? ` (+ ${amX.pendiente18.join(' + ')} en diferido)` : ''}`, 'encaps', 'encaps'),
    ], { notas: ['Día extra SOLO ENCAPS: sin Step 1 ni planes secundarios (sigue siendo SKIP v6 para ellos); solo la mañana ENCAPS y las 18:00.'] });
    const d31 = iso.slice(5, 7) === '01' ? `${Number(iso.slice(0, 4)) - 1}-12-31` : `${iso.slice(0, 4)}-12-31`;
    // v6.09 (fix revisión 16-nov, joseph 7 / datos 1): la frase del 31-dic «día de plan» SOLO si ese 31-dic es de verdad un día hábil de plan de la
    //   transición (no SKIP y con su mañana ENCAPS: jue 31-dic-2026) → solo el 25-dic-2026 («el jue 31-dic sí es día de plan») y el 1-ene-2027 («ayer, jue
    //   31-dic, fue día de plan»). En cualquier otro año (Jueves y Viernes Santo de 2027…) el texto de la v6.08 sin esa frase: antes decía que el
    //   31-dic-2027 «sí es día de plan», que es falso (nunca estuvo en SKIP ni tiene plan)
    const am31 = encapsMananaDe(d31);
    // v7.00: el 31-dic hábil de la transición es día de plan aunque encapsManana no le dé mañana (el colchón 2) y ya no «recupera un día perdido»
    const plan31 = !SKIP_V6.has(d31) && faseV6(d31) === 'TRANSICION' && dow(d31) >= 1 && dow(d31) <= 5;
    if (plan31) {
      const que31 = `mañana ENCAPS, 16:15, planes de la tarde y, a las 18:00, ${usmleMantDe(d31) ? 'la sesión USMLE de mantenimiento' : 'ENCAPS'}; el Step 1 sigue en pausa`;
      // v6.10c: si mañana es el sábado que recupera (corrida_s1.extra; vie 1-ene → sáb 2-ene), la nota lo anuncia con sus horas extremas
      const xMan = extraCorridaDe(addDias(iso, 1));
      // v7.05a (revisión): el sábado que recupera un CORTE (frentes.cortes; sáb 26-dic: Business y LIVIANO del lun 21-dic) no es «la última sesión de F1 de cada plan»
      //   (eso solo lo es el sábado de la TRANSICIÓN, sáb 2-ene de la v6.10c)
      const mSab = addDias(iso, 1), cMan = xMan.length ? corteQueRecupera(mSab) : null;
      const etqMan = ((xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0] ?? ''))(xMan.map((x) => ETQ_EXTRA[x.frente] ?? x.frente));
      // v7.05e (mar 22-dic-2026): el sábado SIN GIMNASIO (corrida_s1.sin_gimnasio: sáb 26-dic) tiene la mañana para ENCAPS
      const gymTxt = esSabadoSinGimnasio(mSab) ? 'sin gimnasio: la mañana es para ENCAPS; baile 17:00-20:00, como siempre' : 'gimnasio 08:30-14:00 y baile 17:00-20:00, como siempre';
      const manTxt = !xMan.length || dow(mSab) !== 6 ? ''
        : cMan ? ` Mañana, ${fCorta(mSab)}, a hora fija (${xMan[0]!.ini} → ${xMan[xMan.length - 1]!.fin}): ${etqMan}, ${cortesTxt(mSab, false)} (${gymTxt}).` // v7.05d: cortesTxt
        : faseV6(mSab) === 'TRANSICION' ? ` Mañana, ${fCorta(mSab)}: la última sesión de F1 de cada plan, a hora fija (${xMan[0]!.ini} → ${xMan[xMan.length - 1]!.fin}; ${gymTxt}).`
        : ` Mañana, ${fCorta(mSab)}, a hora fija (${xMan[0]!.ini} → ${xMan[xMan.length - 1]!.fin}): ${etqMan} (${gymTxt}).`;
      // v6.10d (18-nov-2026): con el alias de corrida_s1 el 1-ene hace el plan del 31-dic → ya no es «sin sesión» (la nota no lo lista; «el jue 31-dic» se pinta «el vie 1-ene»)
      const uno = `${d31.slice(0, 4) === iso.slice(0, 4) && iso.slice(5, 7) === '12' ? Number(iso.slice(0, 4)) + 1 : iso.slice(0, 4)}-01-01`;
      const unoTxt = corridaS1De(uno)?.tipo === 'alias' ? '' : ' · 1-ene';
      return out('SKIP', 'Sin sesión (feriado / SKIP v6)', [], { notas: [`Ningún plan tiene sesión hoy (25-dic${unoTxt} · Jueves y Viernes Santo).${iso < d31 ? ` El ${fCorta(d31)} sí es día de plan (${que31}).` : ` Ayer, ${fCorta(d31)}, fue día de plan (${que31.replace(/sigue en pausa$/, 'siguió en pausa')}).`}${manTxt}`] });
    }
    const extra31 = !!am31;
    const con31 = !corridaS1De(d31) && !extra31; // = la v6.08
    return out('SKIP', 'Sin sesión (feriado / SKIP v6)', [], { notas: [`Ningún plan tiene sesión hoy (25-dic${con31 ? ' · 31-dic' : ''} · 1-ene · Jueves y Viernes Santo).${con31 ? '' : extra31 ? ' El 31-dic de este año es un día extra SOLO ENCAPS (mañana + 18:00).' : ' El 31-dic de este año sí es día de estudio: la semana corrida pone ahí el último día de F1.'}`] });
  }
  // 3) domingo — v6.07: flexible (sin hora fija): ENCAPS opcional 4 h + SHIP del vibecoding + Feynman + Anki (F1 · transición · F2; F3 solo el PC)
  // v6.09 (16-nov-2026): DOMINGO DE PLAN (encapsManana.domingoPlan; v6.09: dom 27-dic) = la mañana ENCAPS que ya no cabía entre semana, OBLIGATORIA,
  //   07:15-12:00 (encaps-am, sus 7 franjas) + sus cifras, normas y flashcards FLEXIBLES (encaps-pm sin hora: a las 17:00 está el baile) + lo de siempre
  //   (SHIP del vibecoding, Feynman y Anki del domingo); ese domingo no lleva el ENCAPS opcional (encapsDomingoDe = null)
  // v6.09 (fix revisión 16-nov, joseph 3): el domingo de plan va a HORA FIJA (encapsManana.domingoPlanHoras; dom 27-dic: mañana 06:00-10:45 + cifras, normas y
  //   flashcards 10:45-11:30 → 30′ de margen antes del compromiso personal de las 12:00 y nada después de las 17:00, baile). Antes 07:15-12:00 + cifras flexibles
  //   (solo cabían después del baile). (joseph 4) DOMINGO CON RECUPERACIÓN FIJA (encapsManana.encapsRecuperaDe; dom 29-nov 06:30-08:00: grabación de la ET 2/3
  //   del sáb 21 + los PPT en diferido de la semana del viaje) = bloque encaps-rec con hora; el resto del domingo sigue flexible
  // v6.09 (fix 2, 16-nov noche · la rutina de la mañana 05:45-07:15 no se toca ningún día): el domingo de plan va en TRAMOS (domingoPlanHoras.manana; dom
  //   27-dic: 04:15-05:45 + 07:15-10:30, cifras 10:30-11:15) = UN BLOQUE POR TRAMO (encaps-am · encaps-am2; cada uno con las franjas que empiezan dentro:
  //   encapsManana.guiaEncapsMananaEnRango) y empieza a las 04:15 como entre semana · la recuperación fija del dom 29-nov, 07:15-08:45 (antes 06:30-08:00)
  if (w === 0) {
    const amD = encapsMananaDe(iso);
    const hD = amD?.domingoPlanHoras ?? null;
    const recD = encapsRecuperaDe(iso);
    const trD: [string, string][] = hD ? hD.manana : [['07:15', '12:00']];
    const bsD = [...(amD ? [
      ...trD.map(([a, z], i) => bloque(i === 0 ? 'encaps-am' : `encaps-am${i + 1}`, a, z, trD.length > 1
        ? `ENCAPS · MAÑANA ${amD.n}/${amD.de} · DOMINGO DE PLAN · tramo ${i + 1}/${trD.length} (${hD?.que[i] ?? ''})`
        : `ENCAPS · MAÑANA ${amD.n}/${amD.de} · DOMINGO DE PLAN (teoría Theomed → post-test → banqueo → corrección → tarjetas)`, 'encaps', 'encaps', i === 0 ? amD.domingoPlan : undefined)),
      // v7.01f (sáb 5-dic-2026, chat de plan): con un compromiso fijo entre la mañana y las cifras (domingoPlanHoras.fijo: dom 13 y 27-dic), a su hora, al terminarlo
      hD ? bloque('encaps-pm', hD.tarde[0], hD.tarde[1], `ENCAPS · cifras, normas y flashcards (hora fija: ${hD.fijo ? `al terminar el compromiso fijo de ${hD.fijo[0]}-${hD.fijo[1]}` : 'al terminar la mañana'})`, 'encaps', 'encaps')
        : bloque('encaps-pm', null, null, 'ENCAPS · cifras, normas y flashcards (flexible: a las 17:00 está el baile)', 'encaps', 'encaps', undefined, 45, 'flexible · 45′'),
    ] : []), ...(recD ? [bloque('encaps-rec', recD.ini, recD.fin, recD.nombre, 'encaps', 'encaps', recD.tema)] : []), ...bloqueEncapsSabado(iso) /* v7.00: carril DOMINGO */, ...bloquesExtraDe(iso) /* v6.10 */, ...extrasDomingo(iso),
      // v6.11 (mar 24-nov): la «L de la semana» de AURUM que el sábado no tuvo sitio para hacer, detrás de su sesión a hora fija del domingo (dom 29-nov 15:40)
      ...(() => { const l = aurumLSabadoDe(iso); return l ? [bloque('aurum-l', l.ini, l.fin, `AURUM · L de la semana (${l.min}′: lo que no cupo ${l.cupo})`, 'aurum', 'aurum')] : []; })()];
    const notasD = ["Anki ≤15' opcional (no se registra)."];
    const trTxt = trD.map(([a, z]) => `${a}-${z}`).join(' y ');
    // v7.01f: con el compromiso fijo antes de las cifras (dom 13 y 27-dic: 14:45-15:30), la nota dice por qué van a esa hora y que el IA del domingo y el Feynman
    //   (flexibles) van después, hasta el Anki del domingo
    const ankiD = bsD.find((b) => b.id === 'anki-dom');
    const iaD = bsD.some((b) => b.id === 'pc') ? `el IA del domingo${bsD.some((b) => b.id === 'feynman') ? ' y el Feynman' : feynmanDentroShipDe(iso) ? ' (con el Feynman dentro)' : ''}` : bsD.some((b) => b.id === 'feynman') ? 'el Feynman' : '';
    // v7.05c (revisión): con el paso del vibecoding a hora fija tras las cifras (dom 27-dic 15:30-16:15), el AVANCE flexible va después de ese paso: la nota lo separa
    const vxD2 = extraCorridaDe(iso).find((x) => x.frente === 'vibecoding' && x.ini === hD?.tarde[1]);
    const fijoTxtD = hD?.fijo ? ` Hoy van al terminar el compromiso fijo de ${hD.fijo[0]}-${hD.fijo[1]}${iaD ? `; ${iaD}, después (${vxD2 ? `${vxD2.ini}-${vxD2.fin}, a hora fija, el paso del vibecoding; ${vxD2.fin}-${ankiD?.ini ?? '17:00'}, el AVANCE` : `${hD.tarde[1]}-${ankiD?.ini ?? '17:00'}`})` : ''};` : '';
    // v6.09 (fix 2): la nota del domingo de plan va PRIMERA (empieza a las 04:15 como entre semana), antes de la de los bloques flexibles
    const notaPlanD = !amD ? null : (hD
      ? `Domingo de plan, a hora fija${trD.length > 1 ? `: empieza a las ${trD[0][0]}${trD[0][0] === '04:15' ? ' como entre semana' : ' (el sábado acaba a las 22:00)'} (la rutina de ${trD[0][1]}-${trD[1][0]} no se toca). La mañana ENCAPS ${amD.n}/${amD.de} va en ${trD.length} tramos (${trD.map(([a, z], i) => `${a}-${z}: ${hD.que[i] ?? ''}`).join(' · ')})` : `: la mañana ENCAPS ${amD.n}/${amD.de} (${trTxt})`} y sus cifras, normas y flashcards (${hD.tarde[0]}-${hD.tarde[1]}) son obligatorias; entre semana ya no cabían.${hD.compromiso ? (aMin(hD.compromiso) > aMin(hD.tarde[1]) ? ` Quedan ${aMin(hD.compromiso) - aMin(hD.tarde[1])}′ de margen antes del compromiso personal de las ${hD.compromiso};` : ` Termina justo antes del compromiso personal de las ${hD.compromiso};`) : fijoTxtD} nada de estudio después de las 17:00 (baile).`
      : `Domingo de plan: la mañana ENCAPS ${amD.n}/${amD.de} (07:15-12:00) es obligatoria; entre semana ya no cabía. Sus cifras, normas y flashcards (45′), cuando puedas: al volver del baile o en un hueco antes de las 17:00.`);
    // v7.00: el bloque fijo del domingo ya no es solo la recuperación del viaje (dom 6-dic: lo de los días sin sesión · domingos de F2: las clases en diferido) → su nombre
    if (recD) notasD.unshift(`Hoy ${recD.ini}-${recD.fin}, FIJO: ${recD.nombre.replace(/^ENCAPS · /, 'ENCAPS · ').replace(/ (fija)/, '')} (${recD.tema.charAt(0).toLowerCase()}${recD.tema.slice(1)}). El resto del domingo es flexible.`);
    const shipObligatorio = bsD.some((b) => b.id === 'pc') && vibePCDomingo(iso).some((x) => x.tipo === 'ship' || x.tipo === 'avance');
    // v6.09 (17-nov): el ENCAPS opcional que empieza por un PPT en diferido (dom 29-nov: SP 2/11) lo dice: ese primer paso NO es opcional
    const pptD = encapsDomingoDe(iso)?.pptAviso;
    // v6.09b lote 1-ter (revisión R, hallazgo 11): la duración del ENCAPS del domingo en el título y en la nota es la de ESTUDIO, sin la pausa de los compromisos
    //   personales (dom 13-dic: «5 h 41′ con 2 h 30′ de pausa (3 h 11′ de estudio)» → «3 h 11′ de estudio»)
    const durD = ((h: string) => { const m = / \(([^()]+) de estudio\)$/.exec(h); return m ? m[1] : h.replace(/^flexible · /, '').replace(/ con .*$/, ''); })(encapsDomingoDe(iso)?.hora ?? 'flexible · 4 h');
    const domFija = encapsDomingoDe(iso)?.fija ?? null; // v6.10w: ENCAPS del domingo a hora fija (dom 3-ene 12:30-14:09), no opcional
    // v6.10x: + el calentamiento de la intensiva a hora fija (dom 10-ene 07:15-13:30) con su propia nota (encapsManana.notaFija)
    if (domFija) notasD.unshift(encapsDomingoDe(iso)?.notaFija ?? `Hoy ${domFija[0]}-${domFija[1]}, a hora fija y NO opcional: ENCAPS (${(encapsDomingoDe(iso)?.ppt ?? []).join(' + ')}); hoy no hay simulacro opcional.`);
    if (bsD.some((b) => !b.ini)) notasD.unshift(`Domingo flexible: los bloques sin hora se hacen cuando puedas.${bsD.some((b) => b.id === 'encaps-dom' && !b.ini) ? ` El ENCAPS (${durD} de estudio) es opcional${pptD ? `, ${pptD}` : ''}.` : ''}${shipObligatorio ? ' El SHIP del vibecoding, no: cierra el proyecto de la semana.' : ''}`);
    if (notaPlanD) notasD.unshift(notaPlanD);
    // v6.07: un PC de 0′ (deload total del taper) no tiene guía ni bloque → se nombra aquí (nada se calla)
    if (!bsD.some((b) => b.id === 'pc')) for (const x of vibePCDomingo(iso)) if (x.taper) notasD.push(`Vibecoding S${x.taper.s} · ${x.taper.nombre} (deload total): PC de 0′ hoy — ${x.taper.shipTxt}`);
    const titD0 = amD ? `Domingo de plan · MAÑANA ENCAPS ${amD.n}/${amD.de} (${trTxt})${bsD.some((b) => b.id === 'pc') ? ' + SHIP del vibecoding' : ''}` : bsD.some((b) => b.id === 'encaps-dom' && !!b.ini) ? `Domingo · ENCAPS ${encapsDomingoDe(iso)?.tramos ? `en ${encapsDomingoDe(iso)!.tramos!.length} tramos (${encapsDomingoDe(iso)!.hora})` /* v7.01 (rev.): dom 3-ene */ : bsD.find((b) => b.id === 'encaps-dom')!.hora} a hora fija (NO opcional)${bsD.some((b) => b.id === 'pc') ? ' + SHIP del vibecoding (flexible)' : ''}` : bsD.some((b) => b.id === 'encaps-dom') ? `Domingo · flexible (ENCAPS ${pptD ? '' : 'opcional '}${durD} de estudio${pptD ? ((encapsDomingoDe(iso)?.ppt?.length ?? 0) > 1 ? ', sus primeros pasos NO opcionales' : ', su primer paso NO opcional') : ''} + SHIP del vibecoding)` : bsD.some((b) => b.id === 'pc') ? 'Domingo · flexible (SHIP del vibecoding)' : 'DOMINGO · libre'; // v6.09b lote 1-bis: varios primeros pasos no opcionales (encapsManana.EncapsDomingo.ppt)
    const titD1 = recD ? `Domingo · ENCAPS ${recD.ini} ${/clases en diferido/.test(recD.nombre) ? 'clases en diferido' : 'recuperación'} (fija) + ${titD0.replace(/^Domingo · /, '')}` : titD0;
    // v6.10: domingo que recupera el día perdido a hora fija (corrida_s1.extra) → título y nota (los bloques flexibles, después de los fijos)
    const xD = extraCorridaDe(iso), nxD = notaExtraDe(iso);
    if (nxD) notasD.unshift(nxD);
    // v6.10w: sin «lo del mar 17» cuando el domingo hace filas de otra fecha de plan (dom 3-ene) o la sesión del SYNAPSE de la semana 1 (dom 29-nov)
    const otroD = xD.some((x) => x.plan !== iso) || synRecsDe(iso).some((r) => r.cadena);
    const titD = xD.length ? `Domingo · a hora fija ${otroD ? '' : `lo del ${fCorta((CORR_REFECHA?.perdidos ?? [iso])[0] as string)} `}(${xD.map((x) => `${ETQ_EXTRA[x.frente] ?? x.frente} ${x.ini}`).join(' · ')}) + ${titD1.replace(/^Domingo · /, '')}` : titD1;
    return out('DOMINGO', titD, bsD, { notas: notasD });
  }

  switch (fase) {
    case 'TRANSICION': {
      // v6.09 (16-nov-2026): L-V HÁBIL de la transición (no SKIP; v6.09: jue 31-dic, recupera el lun 16-nov) con su mañana ENCAPS (encapsManana.diaExtra)
      //   = día de plan completo SIN Step 1 (ya en pausa): bloquesHabilTransicion
      // v7.00 (28-nov-2026): el hábil de la transición (jue 31-dic) es un día más con la plantilla de F1 (bloquesHabilTransicion = bloquesF1), con o sin mañana en
      //   encapsManana (el colchón 2); ya no «recupera un día perdido»; a las 18:00, la sesión USMLE de mantenimiento si es mar · jue (usmleMantDe)
      const amT = w >= 1 && w <= 5 ? encapsMananaDe(iso) : null;
      // v7.00 (corrector): el colchón (jue 31-dic) no es la «mañana 0/21»: se nombra como tal (simulacro Theomed)
      const etqAmT = amT ? (amT.fase === 'colchon' ? ` COLCHÓN ${amT.colchon ?? '?'}/${amT.colchones ?? 2} (simulacro Theomed)` : ` ${amT.n}/${amT.de}`) : '';
      if (w >= 1 && w <= 5) {
        const mT = usmleMantDe(iso);
        return out('TRANSICION', `Día de plan (transición) · mañana ENCAPS${etqAmT} + 16:15 + planes de la tarde + 18:00 ${mT ? 'USMLE mantenimiento' : 'ENCAPS'}`, bloquesHabilTransicion(iso), {
          notas: [`Día hábil de la transición, con la plantilla de F1: mañana ENCAPS${etqAmT}, ENCAPS 16:15, planes de la tarde y, a las 18:00, ${mT ? `la sesión USMLE de mantenimiento ${mT.n}/${DERIVADOS_V6.sesionesMant}` : 'ENCAPS (cifras, normas y flashcards)'}. Step 1 en PAUSA (mantenimiento) hasta el ${fCorta(FECHAS_V6.step1.reinicio)}; la intensiva ENCAPS arranca el ${fCorta(addDias(FECHAS_V6.transicion.hasta, 1))}.`] });
      }
      // v6.02c (E5): el sáb 2-ene sí tiene revisión semanal (S11) y PC (SHIP S10; también en v6.03 · v6.05: revisión S10 y SHIP S9) en el Calendar y en los planes → se muestran
      // v6.10c (17-nov-2026 · decisión de Joseph de las 17:20: el día que sobra se recupera ENTERO el sáb 2-ene, corrimiento literal): SÁBADO QUE RECUPERA
      //   (_fechas_v6.json › corrida_s1.extra['2027-01-02']) = la ÚLTIMA sesión de F1 de cada frente, a hora fija en las ventanas del sábado (bloquesExtraDe:
      //   04:15 vibecoding · 04:30 ENCAPS 16:15 · 07:15 MIR · 14:30 AURUM · 15:30 Research · 16:15 LIVIANO · 21:30 Business) + lo que ya tenía (revisión
      //   14:00 · SYNAPSE 21:00). Gimnasio 08:30-14:00, baile 17:00-20:00 y la rutina 05:45-07:15, intactos. Sin Anki (Step 1 en pausa).
      // v7.05c (lun 21-dic-2026): el sáb 2-ene que solo recupera un CORTE (frentes.cortes: el MIR D8 del corte del lun 21-dic, 15:45-16:45) no es el sábado que
      //   recupera ENTERO de la v6.10c: va con la plantilla del sábado de la transición de la v7.03 (L de AURUM, carril ENCAPS…) + su bloque a hora fija (abajo)
      if (w === 6 && extraCorridaDe(iso).length && !corteQueRecupera(iso)) {
        const nxT = notaExtraDe(iso);
        const otro = extraCorridaDe(iso).some((x) => x.plan !== iso); // v6.10w: el plan del jue 31-dic, sin día propio
        // v6.10w (remate · revisión textos): en el título, «el plan del jue 31-dic» solo con los bloques que lo hacen; el vibecoding y Research llevan su fila
        const xsT = extraCorridaDe(iso), dePlan = xsT.filter((x) => x.plan !== iso), propios = xsT.filter((x) => x.plan === iso);
        const lstT = (xs: typeof xsT): string => xs.map((x) => `${ETQ_EXTRA[x.frente] ?? x.frente} ${x.ini}`).join(' · ');
        // v6.11 fase 2: el sáb 2-ene hace DOS fechas de plan (el ENCAPS del mié 30-dic; MIR, AURUM, LIVIANO y Business del jue 31-dic): una por grupo
        const planesT = [...new Set(dePlan.map((x) => x.plan))].sort();
        const grT = planesT.map((pl, i) => `${i ? 'el' : 'el plan'} del ${fCorta(pl)} (${lstT(dePlan.filter((x) => x.plan === pl))})`).join(' + ');
        return out('TRANSICION', `Sábado${otro ? ` · a hora fija: ${grT}${propios.length ? ` + ${lstT(propios)}` : ''}` : ` que recupera (transición) · la última sesión de F1 de cada plan a hora fija (${lstT(xsT)})`} + revisión 14:00 · gimnasio 08:30-14:00 y baile 17:00-20:00 fijos`,
          [SABADO_REVISION(iso), ...extrasSabado(iso, false), ...bloquesTheomedSabado(iso), ...bloquesExtraDe(iso)],
          { notas: [...(nxT ? [nxT] : []), `Step 1 en PAUSA desde ${addDias(ultimoRealF1(), 1) === iso ? 'hoy' : `el ${fCorta(addDias(ultimoRealF1(), 1))}`} (el último día de F1 fue el ${fCorta(ultimoRealF1())}): hoy sin Anki ni Step; la intensiva ENCAPS arranca el ${fCorta(addDias(FECHAS_V6.transicion.hasta, 1))}.`] }); // v6.10w (remate): antes «desde el jue 31-dic», un plan sin día real · v6.11: ultimoRealF1 (el plan del mié 30-dic se quedó sin día: fechaRealDe(f1.fin) daba el mié 30 real)
      }
      // v7.00 (corrector, 28-nov-2026): la pausa del Step empieza el lun 30-nov (step1.pausa_desde, mantenimiento con Anki USMLE ≤10′ y sesiones de 18:00 /
      //   sábado), no el jue 31-dic (transicion.desde, la regla de la v6.08) · el sábado de la transición se titula con lo que tiene (revisión, SYNAPSE…)
      // v7.01 (rev. adversarial, 5-dic-2026): + el carril SÁBADO de F1 (sáb 2-ene 04:45-05:45, banco V-2, host jue 31-dic): estaba en el SQL y en encapsGuia
      //   pero el sábado de la transición no lo pintaba
      // v7.03 (chat AURUM, 19-dic-2026): + la «L de la semana» de AURUM (sáb 2-ene 04:15: lo que no cupo el 28 y el 29-dic), antes del carril ENCAPS de las 04:45
      const auLT = w === 6 ? aurumLSabadoDe(iso) : null;
      const bsTr = w === 6 ? [SABADO_REVISION(iso), ...extrasSabado(iso, false), ...bloquesTheomedSabado(iso), ...(auLT ? [bloque('aurum-l', auLT.ini, auLT.fin, `AURUM · L de la semana (${auLT.min}′: lo que no cupo ${auLT.cupo})`, 'aurum', 'aurum')] : []), ...bloqueEncapsSabado(iso), ...bloquesExtraDe(iso)] : []; // v7.05c: + lo que recupera un corte (sáb 2-ene: MIR 15:45)
      const nxTr = w === 6 ? notaExtraDe(iso) : null; // v7.05c
      const lstTr = bsTr.filter((b) => b.ini).sort((a, b) => aMin(a.ini!) - aMin(b.ini!)).map((b) => `${b.nombre.split(/ · | \(/)[0]} ${b.ini}`);
      const proxMant = USMLE_MANT_SESIONES.find((x) => x.fecha > iso);
      return out('TRANSICION', lstTr.length ? `TRANSICIÓN · sábado sin plan de día hábil: ${lstTr.join(' · ')}${w === 6 ? ' · gimnasio 08:30-14:00 y baile 17:00-20:00 fijos' : ''}` : 'TRANSICIÓN · sin sesión (Anki opcional)', bsTr,
        { notas: [...(nxTr ? [nxTr] : []), `Step 1 en mantenimiento desde el lun 28-dic: hoy sin sesión USMLE (Anki opcional)${proxMant ? `; la próxima, el ${fCorta(proxMant.fecha)} ${proxMant.ini}` : ''}; la intensiva ENCAPS arranca el ${fCorta(addDias(FECHAS_V6.transicion.hasta, 1))}.`] });
    }
    case 'LIBRE_POST_ENCAPS':
      return out('PROTEGIDO', 'LIBRE post-ENCAPS', []);
    case 'EXAMEN':
      return out('EXAMEN', 'EXAMEN Step 1', []);
    case 'F5': {
      // v6.05 (fix 24-oct): el bloque MIR 15:15 solo si ese día hay sesión MIR (mirSesionDe); antes salía también sin sesión y el Home lo pintaba
      //   vacío (v6.06: sin sesión desde el sáb 6-nov-2027, tras la última repuesta del vie 5-nov · v6.05: desde el sáb 30-oct-2027)
      // v6.06 (fix 31-oct): la nota «el banqueo MIR … ya cerró» solo si NO quedan filas de MIR_MANT_DIAS después de hoy — el sáb 30-oct-2027 (sin fila)
      //   la daba aunque quedaban 5 repuestas del lun 1 al vie 5-nov; ahora dice cuándo sigue. El bloque de una sesión del banqueo (repuestas 26-oct →
      //   5-nov) se nombra como tal, no «fase principal» (que se planifica tras el handoff de mirMantenimiento).
      const ses = mirSesionDe(iso);
      const sigMir = ses ? null : (MIR_MANT_DIAS.map((x) => x.fecha).filter((f) => f > iso).sort()[0] ?? null);
      const finMir = MIR_MANT_DIAS.map((x) => x.fecha).sort().pop() ?? iso;
      const nomMir = ses?.tipo === 'mantenimiento' ? `MIR · banqueo 1 h (${ses.dia.repuesta ? 'sesión repuesta tras el Step 1' : 'mantenimiento'})` : 'MIR · fase principal (oct-2027)';
      // v6.09b lote 1-ter (S3 · hallazgo 1 de R): + SYNAPSE 04:15-04:45 L-V del lun 13-dic-2027 al mié 2-feb-2028 (lote 1-quater) = la cola de F1 (bloqueSynCola)
      const synC = bloqueSynCola(iso);
      return out('F5', `F5 · post-Step 1 (esbozo)${synC.length ? ` + SYNAPSE ${synC[0]!.hora} (cola)` : ''}`, [...(ses ? [bloque('mir', '15:15', '16:15', nomMir, 'mir', 'mir')] : []), ...synC],
        { notas: [iso === addDias(FECHAS_V6.step1.examen, 1) ? 'Regreso a la posta (permiso 1 día; 2 si hoy tienes turno M).' : 'F5 es un esbozo: MIR principal hasta el fin del SERUMS; CURVA/DENSA y Derma c2+ se planifican después del Step 1.',
          ...(ses ? [] : sigMir
            ? [`Sin sesión MIR hoy (el banqueo no tiene fila este día): sigue el ${fCorta(sigMir)} y cierra el ${fCorta(finMir)} (sesiones repuestas tras el Step 1).`]
            : ['Sin sesión MIR hoy: el banqueo MIR (mantenimiento + extensión + repuestas) ya cerró; la fase principal MIR se planifica tras el Step 1 (handoff de mirMantenimiento).'])] });
    }
    case 'F1':
      // v6.07: sábado = 13:30 SYNAPSE · 14:00 revisión · 14:30 Business · 14:45 preparar la clase · 15:00-17:00 THEOMED EN VIVO · 19:00 Anki
      // v6.07b (mar 10-nov): con el horario real (gimnasio 08:30-14:00 · baile 17:00-20:00) → SYNAPSE 21:00 y Anki 21:30, al volver
      // v7.00 (28-nov): desde las 20:30, 0 pantallas → el SYNAPSE del sábado va a las 07:15 (rutinaGuia.synFranjaDe) y sin el Anki de las 21:30
      if (w === 6) {
        // v6.12 (mar 24-nov-2026): SÁBADO HÁBIL (corrida_s1.sabado_habil) = un día hábil completo de F1 con el plan que le toca (sabadoHabilF1)
        const pH = planSabadoHabilDe(iso);
        if (pH) return out('F1', `Sábado HÁBIL · día extra de la corrida: el plan del ${fCorta(pH)} + revisión semanal 18:45 (sin gimnasio; el baile de las 20:00 sigue)`, bloquesSabadoHabil(iso, pH),
          { usmle: plantillaBase(pH, turno).usmle });
        const viv = theomedSabadoDe(iso);
        // v6.09b (lote 1-bis S2): + AURUM · L de la semana 04:15 (la lectura L que no cupo a las 14:15; rutinaGuia.aurumLSabadoDe)
        const auL = aurumLSabadoDe(iso);
        // v6.10: + los bloques que el sábado recupera a hora fija (corrida_s1.extra: sáb 28-nov vibecoding 05:00 + SYNAPSE 07:15) y su nota
        const nxS = notaExtraDe(iso);
        // v6.10y-b (lun 23-nov): + el bloque USMLE a hora fija del sábado (usmleGuia.USMLE_FIJO_SAB: sáb 28-nov 04:45-05:30, el manual FSRS y «Anki Almost Broke
        //   Me…» entero de la configuración que no se hizo el lun 23); su guía es la de esa franja (TodayMission › usmle-anki)
        const fxU = USMLE_FIJO[iso];
        // v6.10z (lun 23-nov): + el bloque ENCAPS a hora fija del sábado (encapsManana.encapsRecuperaDe: sáb 28-nov 07:15-07:42, el Theoesencial de INV p. 1-27
        //   que no cupo en la mañana 1/21 del lun 23, que empezó a las 09:00 —v6.10z-b—); su guía, guiaEncapsRecuperaDe (TodayMission › encaps-rec)
        // v6.10z-d (lun 23-nov ≈09:45, la mañana fue 10:00-12:00, solo teoría y post-tests): VARIOS el mismo sábado (encapsRecuperasDe: sáb 28-nov 05:30 · 08:10 ·
        //   14:30 las tres tandas de 10Q del banqueo + 07:15 el Theoesencial) → un bloque «encaps-rec» por hora; TodayMission busca la guía de cada uno por su hora (guiaEncapsRecuperaDe(iso, ini))
        const recsS = encapsRecuperasDe(iso);
        return out('F1-sáb', viv?.vivo ? `Sábado · THEOMED EN VIVO 15:00 (${viv.vivo}) + revisión 14:00` : 'Sábado · revisión semanal 14:00 (hoy sin clase en vivo)',
          // v7.00 (D3): sin el Anki USMLE del sábado a las 21:30 (el del Step es de L-V y desde las 20:30, 0 pantallas): extrasSabado(iso, false)
          [SABADO_REVISION(iso), ...extrasSabado(iso, false), ...bloquesTheomedSabado(iso), ...(auL ? [bloque('aurum-l', auL.ini, auL.fin, `AURUM · L de la semana (${auL.min}′: lo que no cupo ${auL.cupo})`, 'aurum', 'aurum')] : []),
            ...(fxU ? [bloque('anki-fsrs', fxU.ini, fxU.fin, fxU.nombre, 'usmle', 'usmle-anki', fxU.detalle)] : []),
            ...recsS.map((r) => bloque('encaps-rec', r.ini, r.fin, r.nombre, 'encaps', 'encaps', r.tema)), ...bloquesExtraDe(iso), ...bloqueEncapsSabado(iso) /* v7.01: + carril SÁBADO de F1 (04:45-05:45) */],
          nxS ? { notas: [nxS] } : {});
      }
      // v7.00: la mañana de lunes a viernes es ENCAPS; las 18:00, USMLE mantenimiento (mar · jue) o ENCAPS (lun · mié · vie)
      return out('F1', stepMananaF1(iso) ? 'F1 · mañana Step 1 (mar · jue) + ENCAPS 16:15' : `F1 · mañana ENCAPS + ENCAPS 16:15 + 18:00 ${usmleMantDe(iso) ? 'USMLE mantenimiento' : 'ENCAPS'}`, bloquesF1(iso, usmleExacto));
    case 'F2': {
      // v6.08 (14-nov-2026, lote B2): sábado REAL de Joseph — gimnasio 08:30-14:00 · Theomed EN VIVO 15:00-17:00 (repasos de ene-mar) · baile 17:00-20:00;
      //   estudio solo 04:15-08:25 (caminata, ducha y desayuno 05:45-07:15) · 14:00-17:00 · 21:00-22:00 — → STEP 1 VIVO 04:15-05:45 (antes 07:45-09:15,
      //   dentro del gimnasio) · REVISIÓN 07:15-07:45 · cierre Business 07:45 (≤ 08:25; antes 09:15: rutinaGuia.bizSabIni) · carril SÁBADO ENCAPS
      //   14:00-15:00 (hora del SQL) · SYNAPSE A/B/C 21:00-21:30 (antes 15:00, encima de la clase en vivo: rutinaGuia.synFranjaDe). Mismo contenido y minutos.
      // v7.00 (D3): el sábado 04:15-05:45 deja el «STEP 1 VIVO» (20Q timed mezcladas) y es la sesión USMLE de MANTENIMIENTO (usmle-mant, fechasV6.usmleMantDe:
      //   del sáb 9-ene al sáb 27-feb; desde el 1-mar, solo el Anki de L-V → ese sábado, sin bloque USMLE)
      if (w === 6) {
        const mS = bloqueUsmleMant(iso);
        const bsS = [
          ...(mS ? [mS] : []),
          SABADO_REVISION(iso),
          ...extrasSabado(iso, false), ...bloqueEncapsSabado(iso)]; // v6.06: + carril SÁBADO ENCAPS (pendientes F1; v6.08: 14:00-15:00, la hora del SQL)
        // v6.08 (fix revisión 14-nov, est6): + la clase EN VIVO de Theomed 15:00-17:00 (antes la franja quedaba vacía aunque el plan la daba por hecha)
        const vivF2 = theomedSabadoDe(iso);
        return out('F2-sáb', `Sábado · revisión semanal${mS ? ' + USMLE mantenimiento 04:15' : ''}${vivF2?.vivo ? ` + THEOMED EN VIVO 15:00 · ${vivF2.vivo}` : ''}`, [...bsS, ...bloquesTheomedSabado(iso, bsS)]);
      }
      const { id, bs, titulo: titF2, notas: notasF2 } = bloquesF2(iso);
      return out(id, titF2 ?? 'F2 · ENCAPS intensiva (Step 1 en PAUSA)', bs, { usmle: null, ...(notasF2 ? { notas: notasF2 } : {}) });
    }
    case 'F3':
      if (w === 6) return out('F3-sáb', 'Sábado · libre (revisión semanal)', [SABADO_REVISION(iso), ...bloqueSynSabado(iso), // v6.07: + SYNAPSE A/B/C 15:00 (el plan llega al mar 23-mar)
        ...(() => { const b = bloqueBiz(iso); return b ? [b] : []; })()]); // v6.08 (lote B2): + cierre Business de la última semana del plan (sáb 20-mar, tras el gimnasio: 14:00-15:10 desde la rev. est5, con el OUTPUT S15 del NBME 29 entero; SYNAPSE detrás, 15:10)
      // v6.08 (rev. est5): día de NBME de F3 con OUTPUT de Business (mié 17-mar, NBME 29) → el OUTPUT va ENTERO al cierre del sábado: se avisa aquí
      { const avisoBiz = bizAvisoOutputEnteroDe(iso); return out('F3', 'F3 · Step 1 tiempo completo (7h15)', bloquesF3(iso, usmleExacto), avisoBiz ? { notas: [avisoBiz] } : {}); }
    case 'F4': {
      const t = turnoEf ?? 'M';
      const forzado = turno != null ? { [iso]: turno } : undefined;   // el turno del selector cuenta para el reorden del hito
      const orden = ordenSemanaDe(iso, forzado);
      const fila = filaT2DelDia(iso, forzado);
      const extra = filasEmpujadas(iso);
      const hitoHoy = orden.hitos.find((h) => h.real === iso) ?? null;
      const usmle: DiaUSMLEPlan | null = fila ?? null;
      const notas: string[] = [];
      if (!it.marcado && turno == null && !hitoHoy) notas.push('Turno sin marcar → se asume M (PISO). Marca tu turno (M · T · L · G).');
      if (feriado && !it.marcado) notas.push('Feriado: si la posta no programa turno → marca L (día doble).');
      if (fila === null) notas.push('Hueco liberado por el reorden del hito → haz una fila atrasada (o la del colchón).');
      if (extra.length) notas.push(`Además hoy: ${extra.map((x) => x.sub.split(':')[0]).join(' · ')} (empujado por el hito del sábado).`);
      if (orden.reordenada && !hitoHoy && fila) notas.push('Semana reordenada por el turno del hito (§B5): la fila de hoy no es la del plan original.');
      if (hitoHoy) {
        const sub = hitoHoy.fila.sub;
        const r = /\((\d{2}:\d{2})-(\d{2}:\d{2})\)/.exec(sub);
        if (hitoHoy.plantilla === 'H-sáb') {
          const bs = rdCicloCerrado(iso, bloquesDePlantilla('H-sáb', null)); // v6.05 (fix): R↔D con contenido si su ciclo ya cerró
          notas.push(hitoHoy.motivo);
          return out('H-sáb', `HITO · ${hitoHoy.fila.nombre ?? 'hito'} · CONDICIÓN DEGRADADA`, bs, { usmle, hito: hitoHoy, extra, notas, turno: 'M' });
        }
        const turnoH: 'T' | 'L' = it.marcado || turno != null ? (t === 'L' ? 'L' : 'T') : feriado ? 'L' : 'T';
        const bsH = bloquesDePlantilla('H', turnoH).map((b) => (b.plan === 'usmle' && b.frente === 'usmle-principal' && b.ini === '07:00' && r ? { ...b, fin: r[2] as string, hora: `07:00–${r[2]}`, min: aMin(r[2] as string) - aMin('07:00') } : b));
        // v6.05 (fix): hitos largos (Free 120 + 4 bloques, 07:00–16:30) → el R↔D del día L va después del hito y el almuerzo a sus descansos
        //   (antes R↔D 16:20–16:50 solapaba 10′ con el hito) · AURUM en F4 también en día de hito (si ese día hay sesión)
        const bs = rdCicloCerrado(iso, conAurumF4(iso, trasHito(bsH, r ? (r[2] as string) : null, notas), notas));
        notas.push(hitoHoy.motivo);
        if (hitoHoy.pendienteMarcar) notas.push('Marca el turno de hoy: si es M o guardia, el hito se mueve al primer día T/L de su ventana.');
        if (hitoHoy.ensayoPartido) notas.push(hitoHoy.ensayoPartido);
        if (t === 'T' && it.horaInicio === '12:00') notas.push('Turno T 12:00 → el hito empieza a las 06:00 (§B5).');
        return out('H', `HITO · ${hitoHoy.fila.nombre ?? 'hito'} · plantilla H (${turnoH === 'L' ? 'sin turno' : 'turno T'})`, bs, { usmle, hito: hitoHoy, extra, notas });
      }
      let bs = bloquesDePlantilla(t, null);
      let pl: PlantillaId = t;
      if (t === 'T') { const v = varianteT(bs, it.horaInicio); bs = v.bs; if (v.nota) notas.push(v.nota); }
      // v6.05 (24-oct-2026): con el D1 en el lun 26-oct AURUM termina el mar 4-may-2027 → D129 (lun 3-may) y D130 (mar 4-may, PITCH v7) caen en los
      //   2 primeros días del SERUMS: nada se recorta → 30' en tiempo muerto de la posta (DJ-4, como el R↔D); la guía (rutinaGuia) da el contenido.
      // v6.06 (31-oct-2026): con el D1 en el lun 2-nov AURUM termina el mar 11-may-2027 → D124-D130 (lun 3 → mar 11-may, PITCH v7 el mar 11) en el
      //   SERUMS: la misma solución (30' en tiempo muerto tras el R↔D), sin cambio de código.
      // v6.05 (fix): el bloque ya no es «tiempo muerto» sin hora con la guía a 14:15 (chocaba con el almuerzo y el bloque B del turno M): lleva la
      //   ventana del tiempo muerto del turno tras los 30′ de R↔D (rutinaGuia.ventanaAurumF4) y su guía arranca ahí.
      bs = conCierresF4(iso, conAurumF4(iso, bs, notas), notas); // v7.03: + SYNAPSE y LIVIANO (sus cierres, en las 2 primeras semanas del SERUMS)
      const taper = !!usmle && esFilaT2(usmle) && usmle.tipo === 'taper';
      if (taper) {
        const d95 = (usmle as DiaUSMLE_T2).dOrig === 95;
        bs = bs.filter((b) => b.plan !== 'usmle' || !/BLOQUE (B|LARGO)/.test(b.nombre))
          .map((b) => (b.plan === 'usmle' && /BLOQUE A/.test(b.nombre) ? { ...b, nombre: d95 ? 'TAPER · sesión MÍNIMA ≤1 h (solo bloque A)' : 'TAPER · solo bloque A (≤2 h): 20Q flagged + Anki maduro + FA esquemas', ...(d95 && b.ini ? { fin: aHHMM(aMin(b.ini) + 60), hora: `${b.ini}–${aHHMM(aMin(b.ini) + 60)}`, min: 60 } : {}) } : b));
        pl = 'TAPER';
        notas.push('Semana de taper (§B6): MIR sigue 1 h · cero preguntas y tarjetas nuevas.');
      }
      bs = rdCicloCerrado(iso, bs); // v6.05 (fix): R↔D con contenido definido cuando su ciclo ya cerró (ago-oct 2027)
      if (w === 6) notas.push("Revisión semanal: 20' dentro del bloque de Step 1 de hoy.");
      if (iso <= FECHAS_V6.serums.adaptacion_hasta) notas.push('Inducción del SERUMS (2 primeras semanas): carga al 50 %.');
      const titulo = `F4 · SERUMS turno ${t}${it.horaInicio && t === 'T' ? ` ${it.horaInicio}` : ''}${it.marcado || turno != null ? '' : ' (sin marcar → M)'}`;
      return out(pl, titulo, bs, { usmle, extra, notas });
    }
  }
  return out('F1', 'F1', bloquesF1(iso));
}

// ── v6.02d · SEMANA 1 CORRIDA (lun 19-oct-2026, orden de Joseph) ──
const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fCorta = (iso: string): string => `${dowCorto(iso)} ${Number(iso.slice(8))}-${MES_CORTO[Number(iso.slice(5, 7)) - 1] ?? ''}`;
/** Bloque de la plantilla de `de` llevado a otro día: hora + `desfase` minutos, con su fecha de plan (las guías se mueven igual en el Home). */
function bloqueCorrido(b: BloqueV6, de: string, desfase: number): BloqueV6 {
  if (!desfase) return { ...b, fechaPlan: de };
  return {
    ...b, ini: desplazar(b.ini, desfase), fin: desplazar(b.fin, desfase), fechaPlan: de, desfaseMin: desfase,
    hora: b.ini ? b.hora.replace(/\d{2}:\d{2}/g, (h) => aHHMM(aMin(h) + desfase)) : b.hora,
  };
}
// v6.03 (mar 20-oct): la corrida ya no es por alias: el plan entero se re-fechó con D1 = mié 21-oct; corrida_s1 solo marca los días sin sesión.
// v6.04 (mié 21-oct): la nota se arma con los datos de corrida_s1 (días sin sesión · alias · reparto); sin corrida activa no se muestra.
// v6.05 (sáb 24-oct): corrida_s1 solo trae sin_sesion (lun 19 → dom 25-oct; alias y reparto vacíos) → la nota ya no deja «… sin estudio · .»:
//   sin alias ni reparto dice «… sin estudio · todo arranca el <D1>» y una racha de ≥ 3 días seguidos se resume «lun 19-oct … dom 25-oct».
//   Con alias o reparto (v6.02d / v6.04a) la nota sale EXACTAMENTE como antes (lista de días, alias, reparto, «Lo demás… no cambia»).
const _C1 = FECHAS_V6.corrida_s1;
const _C1_ALIAS = Object.entries(_C1.alias);
const _C1_REPARTO = Object.keys(_C1.reparto);
const _C1_SIN = [..._C1.sin_sesion].sort();
const _C1_RACHA = _C1_SIN.length >= 3 && _C1_SIN.every((x, i) => i === 0 || addDias(_C1_SIN[i - 1], 1) === x);
// v6.06a: si corrida_s1 trae «resumen», esa es la nota (la semana de martes a sábado no encaja en el texto armado de la v6.04a)
const NOTA_CORRIDA = _C1.resumen ? _C1.resumen : _C1_ALIAS.length || _C1_REPARTO.length
  ? `SEMANA CORRIDA ${_C1.version} (orden del ${fCorta(_C1.decidido)}): ${_C1.sin_sesion.map(fCorta).join(', ')} sin estudio · `
    + _C1_ALIAS.map(([r, de]) => `${fCorta(r)} = plan del ${fCorta(de)}`).join(' · ')
    + (_C1_REPARTO.length ? ` · el ${fCorta(Object.values(_C1.reparto)[0]?.de ?? '')} se reparte entre ${_C1_REPARTO.map(fCorta).join(' (mañana) y ')} (tarde, desde las 07:15)` : '')
    + '. Lo demás, desde el lunes siguiente, no cambia.'
  : `SEMANA CORRIDA ${_C1.version} (orden del ${fCorta(_C1.decidido)}): ${_C1_RACHA ? `${fCorta(_C1_SIN[0])} … ${fCorta(_C1_SIN[_C1_SIN.length - 1])}` : _C1_SIN.map(fCorta).join(', ')} sin estudio · todo arranca el ${fCorta(fechaRealDe(FECHAS_V6.f1.inicio))}.`;
/**
 * Plantilla completa del día (bloques + contexto). `turno` = el del selector; si falta, el marcado (o 'M' por defecto).
 * v6.02d: aplica la semana 1 corrida (fechasV6.corridaS1De): lun 19 sin sesión · mar 20 → vie 23 = plantilla del día anterior ·
 * sáb 24 / dom 25 = reparto del vie 23 + lo propio del fin de semana. Fuera de esos días = plantillaBase (idéntica a la de antes).
 * v6.05: corrida_s1 solo con sin_sesion (lun 19 → dom 25-oct) → esos 7 días = CORRIDO (sin bloques); desde el lun 26-oct = plantillaBase.
 */
export function plantillaDelDia(iso: string, turno?: Turno): PlantillaDia {
  // v6.07a ronda 4 (mar 10-nov: «hoy empiezo a las 11»): notas del día de corrida_s1.notas, arriba de las demás
  const p = conSueltos(iso, sinFrentesAntesDelD1(iso, plantillaDelDiaCorrida(iso, turno)));
  const extra = FECHAS_V6.corrida_s1.notas?.[iso];
  return extra?.length ? { ...p, notas: [...extra, ...p.notas] } : p;
}
/** v7.06 (mar 22-dic-2026): los días del 23 al 31-dic con su ENCAPS a hora exacta (bloquesSueltos.ts): se quitan los bloques que sustituye y se añaden los suyos */
function conSueltos(iso: string, p: PlantillaDia): PlantillaDia {
  const s = sueltosDe(iso);
  if (!s) return p;
  const bs = p.bloques.filter((b) => !s.quitar?.includes(b.id)).map((b) => { const n = s.renombrar?.[b.id]; return n ? { ...b, nombre: n, ...(b.detalle ? { detalle: n } : {}) } : b; })
    .map((b) => { const m = s.mover?.[b.id]; if (!m || !b.ini) return b; /* v7.09: lun 4-ene, AURUM 13:30 y MIR 14:15-16:15 */ return { ...bloqueCorrido(b, iso, aMin(m.ini) - aMin(b.ini)), ini: m.ini, fin: m.fin, hora: `${m.ini}–${m.fin}`, min: aMin(m.fin) - aMin(m.ini) }; });
  return { ...p, titulo: s.titulo ?? p.titulo, notas: s.notas ?? p.notas, bloques: ordenar([...bs, ...s.bloques.map((b) => bloque(b.id, b.ini, b.fin, b.nombre, 'encaps', 'encaps')), ...(s.otros ?? []).map((b) => bloque(b.id, b.ini, b.fin, b.nombre, b.plan, b.plan === 'usmle' ? 'usmle-principal' : b.plan)) /* v7.07 · v7.09: + USMLE (lun 28-dic) */]) };
}
/** v7.03 (sáb 19-dic-2026): f1.inicio y frentes.inicio vuelven a ser el mismo día (lun 21-dic) → esta regla no quita nada; queda por si se separan otra vez.
 *  v7.02 (sáb 12-dic-2026, orden de Joseph: «todo inicia el 14»): los frentes de tarde (_fechas_v6.json › frentes: IA/vibecoding, SYNAPSE, Business, Derma,
 *  AURUM, MIR y LIVIANO) re-arrancan su D1 el FRENTES_INICIO (lun 14-dic) y ENCAPS sigue en f1.inicio (lun 7-dic). Del f1.inicio a la víspera del D1 de los
 *  frentes (la semana corrida de la v7.01n, que queda solo para ENCAPS) sus planes ya no tienen fila → sus bloques no se pintan (antes salían vacíos); el hueco
 *  libre del Research en suspenso, ENCAPS, USMLE, Anki y la revisión semanal siguen igual. Desde el D1 de los frentes, idéntica. */
const FRENTES_V702 = new Set<string>(['vibecoding', 'synapse', 'business', 'aurum', 'mir', 'liviano']);
function sinFrentesAntesDelD1(iso: string, p: PlantillaDia): PlantillaDia {
  if (iso >= FRENTES_INICIO || iso < FECHAS_V6.f1.inicio) return p;
  const fuera = (b: BloqueV6): boolean => (!!b.frente && FRENTES_V702.has(b.frente)) || (b.frente === 'research-derma' && !/hueco libre/i.test(b.nombre));
  if (!p.bloques.some(fuera)) return p;
  return { ...p, bloques: p.bloques.filter((b) => !fuera(b)),
    notas: [...p.notas, `v7.02 («todo inicia el 14»): IA, SYNAPSE, Business, Derma, AURUM, MIR y LIVIANO arrancan su D1 el ${fCorta(FRENTES_INICIO)}; hasta entonces, sin sus bloques (ENCAPS y lo demás, sin cambios).`] };
}
/**
 * v6.10d (18-nov-2026): título, notas y nombres/detalle de bloque de una plantilla de día (escritos con fechas de PLAN) con las fechas de la corrida
 * cambiadas por su día REAL (corridaTexto.fechasRealesEnTexto, como ya hacían las guías en GuiaBloqueCard): con el alias del jue 19-nov al vie 1-ene,
 * «Step 1 en PAUSA desde el jue 31-dic» se lee «desde el vie 1-ene» y «18 flashcards del mié 25-nov» (dom 29) «del jue 26-nov». Las notas de la corrida
 * (corrida_s1.notas, NOTA_CORRIDA, «Hoy toca el plan del …») ya están en días reales y no pasan por aquí. Fuera de la corrida (sin alias) = la misma.
 */
const _ALIAS_ACTIVO = Object.keys(FECHAS_V6.corrida_s1.alias).length > 0;
function conFechasReales(p: PlantillaDia, plan?: string, real?: string): PlantillaDia {
  if (!_ALIAS_ACTIVO) return p;
  // día de alias (plan ≠ real): primero las palabras relativas («ayer», «mañana a las …») → fecha de plan; después, todas las fechas de plan → día real
  const tx = (t: string, frente?: string): string => fechasRealesEnTexto(plan && real ? relativosReales(t, plan, real) : t, frente);
  return {
    ...p, titulo: tx(p.titulo), notas: p.notas.map((n) => tx(n)),
    bloques: p.bloques.map((b) => ({ ...b, nombre: tx(b.nombre, b.plan), ...(b.detalle ? { detalle: tx(b.detalle, b.plan) } : {}) })),
  };
}
function plantillaDelDiaCorrida(iso: string, turno?: Turno): PlantillaDia {
  const c = corridaS1De(iso);
  // v6.10d: solo hasta el examen ENCAPS (las notas del SERUMS de 2027 escriben «mar 29» de su propio mes y no son fechas de la corrida)
  // v6.12: un SÁBADO HÁBIL (corrida_s1.sabado_habil) lleva arriba la nota que lo explica (en días REALES: no pasa por conFechasReales) y la de la corrida
  if (!c && planSabadoHabilDe(iso)) { const pH = sinFrentesAntesDelD1(iso, conFechasReales(plantillaBase(iso, turno))); /* v7.02: la nota nombra solo lo que queda */ const nH = notaSabadoHabil(iso, pH.bloques); return { ...pH, notas: [...(nH ? [nH] : []), NOTA_CORRIDA, ...pH.notas] }; }
  if (!c) return iso <= FECHAS_V6.encaps.examen ? conFechasReales(plantillaBase(iso, turno)) : plantillaBase(iso, turno);
  const base = plantillaBase(iso, turno);
  // v6.06e (vie 6-nov): semana de domingo a viernes → los sábados de la corrida son LIBRES: ni plan ni revisión (lo suyo va los domingos)
  // v6.08 (rev. dia4/est8): solo si el DOMINGO siguiente trae plan de la corrida (alias o reparto): «lo de los sábados va los domingos». Con un
  //   domingo también sin sesión (v6.08: sáb 14 y dom 15-nov, todo arranca el lun 16) la nota era falsa → cae en la rama genérica de abajo (próximo
  //   día de plan) y las notas del día salen de corrida_s1.notas.
  const cDomSig = corridaS1De(addDias(iso, 1));
  if (c.tipo === 'sin_sesion' && dow(iso) === 6 && iso >= FECHAS_V6.corrida_s1.decidido && !!cDomSig && cDomSig.tipo !== 'sin_sesion') {
    return { ...base, plantilla: 'CORRIDO', titulo: 'Sábado libre · hoy no hay plan', usmle: null, bloques: [], corrida: 'sin_sesion', notas: ['Sábado libre: ni plan ni revisión; lo de los sábados va los domingos.', NOTA_CORRIDA] };
  }
  // v6.09 (mar 17-nov · Joseph: «el 22 a partir de las 2 de la tarde se puede hacer»): DOMINGO DE LLEGADA (encapsManana.encapsRecuperaDe(iso).llegada;
  //   dom 22-nov). Sigue SIN SESIÓN en corrida_s1 —vibe, Business… no tienen nada ese día—, pero la mañana es libre (viaje) y desde la llegada (14:00) se estudia.
  // v6.09b (17-nov · auditoría tiempo ↔ material, a1-12/a2-12/a2-14): 14:30-15:00 REVISIÓN SEMANAL S01 (la del sáb 21, sola: rutinaGuia.guiaRevisionDe) ·
  //   15:00-16:30 la RECUPERACIÓN FIJA del viaje (encaps-rec, de plantillaBase) · 16:30-17:00 el SYNAPSE que recupera el lun 16 y el sáb 21 (rutinaGuia.
  //   guiaSynapseDe; antes en el PC del dom 29). Sin el Anki opcional de las 16:45 (no cabe: el lunes 23 a las 05:00 empieza por los vencidos). Nada desde las 17:00.
  const recL = c.tipo === 'sin_sesion' && dow(iso) === 0 ? encapsRecuperaDe(iso) : null;
  if (recL?.llegada) {
    const rec = base.bloques.find((b) => b.id === 'encaps-rec');
    const gRev = guiaRevisionDe(iso), gSyn = guiaSynapseDe(iso);
    const fr2 = (g: { franja: string } | null): [string, string] | null => { const m = g ? RANGO.exec(g.franja) : null; return m ? [m[1] as string, m[2] as string] : null; };
    const hRev = fr2(gRev), hSyn = fr2(gSyn);
    const bsL = ordenar([
      ...(hRev ? [bloque('revision', hRev[0], hRev[1], `REVISIÓN SEMANAL S${revisionFicheroDe(revisionSabadoDe(iso)).slice(1, 3)} (la del ${fCorta(revisionSabadoDe(iso))}, sin sesión: viaje)`, 'revision', 'revision')] : []),
      ...(rec ? [rec] : []),
      ...(hSyn ? [bloque('syn', hSyn[0], hSyn[1], "SYNAPSE · 30' de recuperación (A/B/C del lun 16 + sáb 21)", 'synapse', 'synapse')] : []),
    ]);
    const que = [hRev ? `${hRev[0]}-${hRev[1]} la revisión semanal S${revisionFicheroDe(revisionSabadoDe(iso)).slice(1, 3)} (la del sábado, sola)` : '',
      `${recL.ini}-${recL.fin}, FIJO, la recuperación del viaje (${recL.tema.charAt(0).toLowerCase()}${recL.tema.slice(1)})`,
      hSyn ? `${hSyn[0]}-${hSyn[1]} el SYNAPSE que recupera el lun 16 y el sáb 21 (A/B/C)` : ''].filter(Boolean);
    const notaL = `Domingo de llegada: la mañana es libre (viaje). Desde las ${recL.llegada}, de vuelta: ${que.join(' · ')}. Nada de estudio desde las 17:00 (sin Anki hoy: el lunes, los vencidos de ENCAPS a las 05:30; a las 05:00, los vídeos de método del Step 1). Lo demás (vibecoding, Business…) no tiene sesión hoy.`;
    return {
      ...base, plantilla: 'DOMINGO', corrida: 'sin_sesion', usmle: null, bloques: bsL,
      titulo: `Domingo de llegada · mañana libre (viaje) · desde las ${recL.llegada}: ${hRev ? `revisión ${hRev[0]} + ` : ''}ENCAPS ${recL.ini} recuperación del viaje (fija)${hSyn ? ` + SYNAPSE ${hSyn[0]}` : ''}`,
      notas: [notaL, NOTA_CORRIDA],
    };
  }
  if (c.tipo === 'sin_sesion') {
    const alias = Object.entries(FECHAS_V6.corrida_s1.alias).find(([, de]) => de === iso)?.[0];
    const sig = alias ?? (iso <= FECHAS_V6.f1.inicio ? fechaRealDe(FECHAS_V6.f1.inicio) : undefined); // v6.04: el día real en que arranca el plan (D1 corrido)
    // v6.05: corrida_s1 sin alias ni reparto (solo sin_sesion) → el título nombra el D1 como próximo día de plan, no «tu plan de hoy»;
    //   con alias o reparto (v6.02d / v6.04a) el título sale exactamente como antes
    // v6.07d: sin alias pero repartido (el plan del mié 11 va el sáb 14 y el dom 15) → nombra esos días, no «el próximo día de plan»
    const rep = sig ? [] : Object.entries(FECHAS_V6.corrida_s1.reparto).filter(([, x]) => x.partes.some((pt) => pt.de === iso)).map(([r]) => r).sort();
    // v6.09 (16-nov-2026): un día SIN SESIÓN después del D1 sin alias ni reparto (sáb 21 y dom 22-nov, viaje) no tiene «plan de hoy» que se haga otro
    //   día: lo suyo ya está re-fechado en los planes → «<día> libre · hoy no hay plan» (antes: «Día corrido · tu plan de hoy se hace el próximo día de plan»)
    // v6.10d (18-nov): con alias (jue 19 → vie 1-ene) el sáb 21 sigue siendo «Sábado libre» (fin de semana sin plan propio que se haga otro día)
    const libre = !sig && !rep.length && ((!_C1_ALIAS.length && !_C1_REPARTO.length) || dow(iso) === 0 || dow(iso) === 6);
    // v6.10w (remate · revisión cobertura): un día SIN SESIÓN anterior al D1 (lun 16 y mar 17-nov) no tiene plan propio que se haga otro día (el D1 es el mié 18,
    //   que se hace el lun 23): antes decía «tu plan de hoy se hace el lun 23-nov», como el mié 18
    const titulo = !alias && sig && iso < FECHAS_V6.f1.inicio ? `Día corrido · sin sesión · todo arranca el ${fCorta(sig)}`
      : rep.length ? `Día corrido · tu plan de hoy se hace el ${rep.map(fCorta).join(' y el ')}`
      : libre ? `${['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][dow(iso)]} libre · hoy no hay plan`
      : _C1_ALIAS.length || _C1_REPARTO.length || !sig ? `Día corrido · tu plan de hoy se hace el ${sig ? fCorta(sig) : 'próximo día de plan'}` : `Día corrido · sin sesión · próximo día de plan: ${fCorta(sig)} (todo arranca ese día)`;
    return {
      ...base, plantilla: 'CORRIDO', titulo,
      usmle: null, bloques: [], corrida: 'sin_sesion', notas: [NOTA_CORRIDA, 'Hoy sin sesión de ningún plan: no hay nada atrasado que recuperar.'],
    };
  }
  if (c.tipo === 'alias') {
    const p = conFechasReales(plantillaBase(c.de, turno), c.de, iso); // v6.10d: sus textos citan fechas de plan → día real
    // v6.10q · v6.10y (lun 23-nov): un frente con alias PROPIO (corrida_s1.alias_frente: el vibecoding S1 corre una sesión, mar 24 = plan del mié 18 … vie 27 =
    //   plan del lun 23) hace ese día OTRA fecha de plan: su bloque principal sale de la plantilla de esa fecha, a la misma hora, con su fechaPlan (TodayMission y
    //   el export del Calendar piden la guía con ella); los demás bloques siguen el alias global
    const propio = new Map<string, { de: string; b: BloqueV6 }>();
    // v6.11 fase 2 (lun 23-nov): un frente con alias propio cuya plantilla de su fecha de plan NO trae su bloque ese día (p. ej. un OUTPUT de Business que va
    //   entero al sábado) tampoco lleva el del plan global: si no, ese día haría una fila de plan que su frente ya hizo otro día
    const quitar = new Set<string>();
    // v6.11 (mar 24-nov · vibecoding opción A): un día real SIN SESIÓN de un frente con alias propio (alias_frente[fr].sin_sesion: el mar 24, cuyo paso 1 de S1
    //   va el mié 25) no lleva su bloque principal (fechaPlanDe le da la fila del próximo día con sesión, que es la del plan global de hoy)
    const sinHoy: string[] = [];
    for (const fr of Object.keys(FECHAS_V6.corrida_s1.alias_frente ?? {})) {
      const afr = FECHAS_V6.corrida_s1.alias_frente?.[fr];
      if (afr?.sin_sesion?.includes(iso)) { for (const id of PRINCIPAL_POR_FRENTE[fr] ?? []) quitar.add(id); sinHoy.push(fr); continue; }
      const de = fechaPlanDe(iso, fr);
      if (de === c.de) continue;
      const ids = PRINCIPAL_POR_FRENTE[fr] ?? [];
      const bsDe = conFechasReales(plantillaBase(de, turno), de, iso).bloques.filter((b) => ids.includes(b.id));
      for (const id of ids) if (!bsDe.some((b) => b.id === id)) quitar.add(id);
      for (const b of bsDe) propio.set(b.id, { de, b });
    }
    // v6.11 fase 2: el bloque del frente con alias propio va a la HORA (y con el nombre) que su bloque tiene el DÍA REAL (= la plantilla del plan global): el día
    //   del NBME (Business en audio a las 12:30 · SYNAPSE a las 13:00) lo pone el plan global, no la fecha de plan del frente. Sin desfase: las guías de esos
    //   frentes ya salen con el formato del día real (rutinaGuia › planDelDiaReal: synFranjaDe / bizFranjaDe)
    const alReal = (x: { de: string; b: BloqueV6 }, pb: BloqueV6): BloqueV6 => {
      if (!pb.ini || !x.b.ini || pb.ini === x.b.ini) return bloqueCorrido(x.b, x.de, 0);
      const fin = x.b.fin ? aHHMM(aMin(pb.ini) + aMin(x.b.fin) - aMin(x.b.ini)) : x.b.fin;
      return { ...bloqueCorrido(x.b, x.de, 0), ini: pb.ini, fin, hora: fin ? `${pb.ini}–${fin}` : pb.hora, nombre: pb.nombre };
    };
    const bsA: BloqueV6[] = p.bloques.filter((b) => propio.has(b.id) || !quitar.has(b.id)).map((b) => { const x = propio.get(b.id); return x ? alReal(x, b) : bloqueCorrido(b, c.de, 0); });
    for (const [id, x] of propio) if (!p.bloques.some((b) => b.id === id)) bsA.push(bloqueCorrido(x.b, x.de, 0));
    // v7.00b (lun 30-nov-2026): + los bloques EXTRA a hora fija de este L-V de la semana corrida (corrida_s1.extra en un día del alias global: mié 2-dic 13:30 =
    //   LIVIANO, la fila del plan del mar 1, en el hueco del Research en suspenso, que ese día no va: alias_frente['research-derma'].sin_sesion); cada uno con
    //   su fecha de plan y su desfase (bloquesExtraDe), como los de fin de semana
    const xsA = extraCorridaDe(iso);
    bsA.push(...bloquesExtraDe(iso));
    // v6.11 fase 2: la nota resume en UNA línea qué fecha de plan hace cada parte del día («… salvo las 04:15 y la tarde, que hacen el plan del mar 1-dic»); fechas de
    //   PLAN, como la del alias global de la misma frase (la nota no pasa por conFechasReales)
    const ETQ_P: Record<string, string> = { vibe: 'las 04:15', syn: 'SYNAPSE', biz: 'Business', rd: 'Research ↔ Derma', aurum: 'AURUM', mir: 'MIR', liv: 'LIVIANO' };
    const TARDE_P = ['syn', 'biz', 'rd', 'aurum', 'mir', 'liv'];
    const yLista = (xs: string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0] ?? '');
    const porDe = new Map<string, string[]>();
    // v7.00b: solo el bloque del alias propio (un bloque extra del mismo frente, con otra fecha de plan, se nombra aparte: xTxt)
    for (const b of ordenar(bsA)) { const x = propio.get(b.id); if (x && b.fechaPlan === x.de && !(porDe.get(x.de) ?? []).includes(b.id)) porDe.set(x.de, [...(porDe.get(x.de) ?? []), b.id]); }
    // v7.00b: un frente con alias propio cuyo plan de hoy en el alias global es un HUECO LIBRE (alias_frente[fr].huecos: el Research en suspenso del jue 3-dic,
    //   vie 4 real) lo dice: ese día su franja hace otra fecha de plan (la Derma d3 del vie 4)
    const enHueco = (id: string): boolean => (FECHAS_V6.corrida_s1.alias_frente?.[FRENTE_DE_ID[id] ?? '']?.huecos ?? []).includes(c.de);
    const salvo = [...porDe].map(([de, ids]) => {
      const tarde = TARDE_P.filter((t) => bsA.some((b) => b.id === t));
      const todaLaTarde = tarde.length > 1 && tarde.every((t) => ids.includes(t));
      // v6.11 fase 2 (remate, revisiones «cobertura»/«textos» BAJA): «la tarde» se leía también como las 16:15 y las 18:00 (que siguen el plan del día): se nombran
      //   los planes de la tarde y, al final, qué sigue el plan del día
      const ns = todaLaTarde ? [...ids.filter((i) => !TARDE_P.includes(i)).map((i) => ETQ_P[i] ?? i), `los planes de la tarde (${yLista(tarde.map((t) => ETQ_P[t] ?? t))})`] : ids.map((i) => `${ETQ_P[i] ?? i}${enHueco(i) ? ' (en su hueco libre: Research en suspenso)' : ''}`);
      return `${yLista(ns)}, que ${ns.length > 1 ? 'hacen' : 'hace'} el plan del ${fCorta(de)}${todaLaTarde ? `; la mañana, las 16:15, las 18:00 y el Anki, el del ${fCorta(c.de)}` : ''}`;
    }).join('; ');
    // v6.11 (mar 24-nov): el frente sin sesión hoy lo dice en la misma nota, con el día REAL en que se hace su fila (la del plan de hoy)
    const ETQ_F: Record<string, string> = { vibecoding: 'el vibecoding de las 04:15', synapse: 'el SYNAPSE', business: 'Business', 'research-derma': 'Research ↔ Derma', aurum: 'AURUM', mir: 'MIR', liviano: 'LIVIANO' };
    // v6.11 (mar 24-nov · orden «hoy solo ENCAPS»): los frentes sin sesión que la hacen el mismo día van juntos, en el orden del día (04:15 · 12:30 · 13:00 · 13:30 · 14:15)
    const ORDEN_F = ['vibecoding', 'synapse', 'business', 'research-derma', 'aurum', 'mir', 'liviano'];
    const sinG = new Map<string, string[]>();
    // v7.00b: el frente sin sesión hoy cuyo plan de hoy es un HUECO LIBRE que cede su franja (alias_frente[fr].huecos) no «va» otro día: se nombra aparte (huecoTxt)
    const huecoHoy = (fr: string): boolean => (FECHAS_V6.corrida_s1.alias_frente?.[fr]?.huecos ?? []).includes(c.de);
    for (const fr of [...sinHoy].filter((x) => !huecoHoy(x)).sort((a, b) => ORDEN_F.indexOf(a) - ORDEN_F.indexOf(b))) { const d = fCorta(fechaRealDe(fechaPlanDe(iso, fr), fr)); sinG.set(d, [...(sinG.get(d) ?? []), ETQ_F[fr] ?? fr]); }
    const sinTxt = [...sinG].map(([d, ns]) => `${yLista(ns)}, que hoy no ${ns.length > 1 ? 'tienen sesión (sus sesiones van' : 'tiene sesión (su sesión va'} el ${d})`).join('; ');
    const salvoT = [salvo, sinTxt].filter(Boolean).join('; ');
    // v7.00b: los bloques extra a hora fija de hoy (corrida_s1.extra) y el hueco libre que hoy no va y les cede la franja
    const huecos = sinHoy.filter(huecoHoy).map((fr) => `el hueco libre de ${ETQ_F[fr] ?? fr} (Research en suspenso), que hoy no va`);
    const xTxt = xsA.length ? `; además, a hora fija: ${xsA.map((x) => `${x.ini}-${x.fin} ${ETQ_EXTRA[x.frente] ?? x.frente} (plan del ${fCorta(x.plan)})`).join(' · ')}${huecos.length ? `, en ${yLista(huecos)}` : ''}` : huecos.length ? `; ${yLista(huecos)}` : '';
    return {
      ...p, fecha: iso, corrida: 'alias', bloques: ordenar(bsA),
      titulo: `${p.titulo} · plan del ${fCorta(c.de)}`, // v6.07a: un martes con «mañana ENCAPS (lun · mié · vie)» tiene que decir de qué día es
      notas: [`Hoy toca el plan del ${fCorta(c.de)}, a sus mismas horas${salvoT ? `, salvo ${salvoT}` : ''}${xTxt} (las fechas que citan las guías ya salen con su día real).`, NOTA_CORRIDA, ...p.notas],
    };
  }
  const bs: BloqueV6[] = [];
  for (const parte of c.partes) {
    for (const b of plantillaBase(parte.de).bloques) {
      const d = parte.bloques[b.id];
      if (d === undefined) continue;
      if (typeof d === 'number') { bs.push(bloqueCorrido(b, parte.de, d)); continue; }
      // v7.00d (mar 1-dic-2026): TRAMOS de un bloque repartido (corrida_s1.reparto: la mañana ENCAPS 4/21 entre el sáb 5 y el dom 6-dic) → un bloque por tramo, con
      //   su trozo de la hora de PLAN llevado al día real (desfase) y su número de tramo en el id (encaps-am · encaps-am2 · … como el domingo de plan) y en el nombre;
      //   las guías salen de la hora de plan del tramo (encapsManana.guiaEncapsMananaEnRango: las franjas que empiezan dentro)
      const ts = tramosRepartoDe(parte.de, b.id);
      for (const t of d) {
        const x = ts.find((y) => y.real === iso && y.desde === t.desde);
        if (!x || !b.ini) continue;
        const ini = aHHMM(aMin(t.desde) + t.desfase), fin = aHHMM(aMin(t.hasta) + t.desfase);
        const nom = `${b.nombre.replace(/\s*\([^()]*\)\s*$/, '')} · tramo ${x.k}/${x.n}${t.que ? ` (${t.que})` : ''}`;
        bs.push({ ...b, id: x.k === 1 ? b.id : `${b.id}${x.k}`, ini, fin, hora: `${ini}–${fin}`, min: aMin(t.hasta) - aMin(t.desde), nombre: nom, fechaPlan: parte.de, desfaseMin: t.desfase });
      }
    }
  }
  // v7.00d (mar 1-dic-2026): un día con lo SUYO de siempre más PIEZAS SUELTAS de otras fechas de plan (corrida_s1.reparto[iso].de = iso, partes con resto: sáb 12 y
  //   dom 13-dic) = su plantilla nativa (título, notas y bloques) + esas piezas, con la nota de corrida_s1 arriba
  if (c.de === iso) {
    const pN = conFechasReales(plantillaBase(iso, turno));
    const bsN = _ALIAS_ACTIVO ? bs.map((b) => ({ ...b, nombre: fechasRealesEnTexto(b.nombre, b.plan), ...(b.detalle ? { detalle: fechasRealesEnTexto(b.detalle, b.plan) } : {}) })) : bs;
    return { ...pN, corrida: 'reparto', bloques: ordenar([...pN.bloques, ...bsN]), titulo: c.titulo ?? pN.titulo, notas: [...(c.nota ? [c.nota] : []), NOTA_CORRIDA, ...pN.notas] };
  }
  const pDe = plantillaBase(c.de, turno);
  const sab = dow(iso) === 6;
  // v7.00a (lun 30-nov-2026): con el alias activo, el nombre y el detalle de cada bloque con sus fechas de PLAN → su día REAL (como las guías y como los días de
  //   alias: conFechasReales); el título y la nota del reparto los escribe corrida_s1 y no se tocan («la mañana del vie 4» = el plan del viernes)
  const bsR = _ALIAS_ACTIVO ? bs.map((b) => ({ ...b, nombre: fechasRealesEnTexto(b.nombre, b.plan), ...(b.detalle ? { detalle: fechasRealesEnTexto(b.detalle, b.plan) } : {}) })) : bs;
  return {
    ...base, plantilla: 'REPARTO', usmle: pDe.usmle, corrida: 'reparto', bloques: ordenar(bsR),
    titulo: c.titulo ?? (sab ? `Sábado · MAÑANA del ${fCorta(c.de)} (semana corrida)` : `Domingo · TARDE del ${fCorta(c.de)} desde las 07:15 (semana corrida)`),
    notas: [c.nota ?? (sab
      ? `Hoy: la mañana del ${fCorta(c.de)} a sus horas (04:15 · 05:00 · 07:15-12:00 · 12:30 · 13:00) + su evaluación USMLE a las 13:30 (a las 18:00 está el YouTube). Lo del sábado sigue igual (PC 15:00 · Anki 19:00); la revisión semanal pasa a mañana 11:45.`
      : `Hoy: la tarde del ${fCorta(c.de)} adelantada 6 h 15′ (R↔D 07:15 · AURUM 08:00 · MIR 09:00 · ENCAPS 10:00 · LIVIANO 11:00) + la revisión semanal 11:45 y el cierre del OUTPUT 12:15 (del sábado). Lo del domingo sigue igual.`),
    NOTA_CORRIDA],
  };
}
/** Bloques del día (V6_ESPEC §F): F1 · F2 · F3 · F4 por turno M/T/L/G · H / H-sáb en día de hito. */
export function bloquesDelDia(iso: string, turno?: Turno): BloqueV6[] { return plantillaDelDia(iso, turno).bloques; }
/** DJ-4: ¿la plantilla trae MIR ≥ 60' y R↔D ≥ 30'? (lo usa la verificación; días sin plan → true). */
export function cumpleDJ4(p: PlantillaDia): { mir: boolean; rd: boolean } {
  const suma = (plan: PlanBloque) => p.bloques.filter((b) => b.plan === plan).reduce((a, b) => a + (b.min ?? 0), 0);
  return { mir: suma('mir') >= 60, rd: suma('research-derma') >= 30 };
}
export { dowCorto };
