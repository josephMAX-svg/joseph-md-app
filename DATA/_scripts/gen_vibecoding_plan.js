// gen_vibecoding_plan.js — GENERA src/lib/vibecodingPlan.ts (motor día-a-día del VIBECODING 04:15-05:00)
// y DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md (doc legible con fechas).
//
// Fuente única: DATA/SYNAPSE/vibecoding_proyectos.json
//   · proyectos: 12 proyectos S1-S12 (backlog REAL, ordenados por riesgo para el Step 1) · 5 pasos (5 hábiles) cada uno.
//   · taper:     8 semanas S13-S20 (v5.10-b, 12-sep-2026): S13-S16 mantenimiento ≤15'/día (flag deload) ·
//                S17-S20 deload total (journal 5' + audio) · S20 = semana del examen (v5.20: mié 17 → vie 19-feb, D93-D95; finde libre y examen lun 22-feb · v5.19: mar 16 → jue 18-feb, D93-D95; examen vie 19-feb · v5.18: lun 15 → mié 17-feb · v5.17: jue 11 → lun 15-feb; v5.16: lun-mié).
//   · _meta:     freno 04:55 · convención de commit [S<n>] · verificación mecánica (verify_vibecoding.js).
// Calendario: START = argv[2] (YYYY-MM-DD, default 2026-11-02 = D1 v6.06; v6.05: 2026-10-26 · v6.03: 2026-10-21 · v6.02: 2026-10-19 · v6.01: 2026-10-12 · v6.00 = v5.20: 2026-10-07 · v5.19: 2026-10-06 · v5.18: 2026-10-05 · v5.17: 2026-10-01) · días HÁBILES L-V
// (salta sáb/dom y los SKIP de _fechas_v6.json: 25-dic/31-dic/1-ene en el rango, misma regla que remap_inicio.js; desde v6.06 también los
// días PROTEGIDOS de _fechas_v6.json —vie 12 y lun 15-mar—: el taper ya los alcanza).
//   · S1-S12: 5 días hábiles por proyecto (paso 1 definir · 2-3 construir · 4 verificar · 5 doc+commit; v5.20: bloques mié → mar, S12 mié 23 → mié 30-dic por el festivo del vie 25-dic; v5.19: bloques mar → lun, S12 mar 22 → mar 29-dic; v5.18: lun → vie, S12 lun 21 → lun 28-dic; v5.17: jue → mié) →
//     60 días · sábado PC (SYNAPSE 15:00-17:00) = SHIP del proyecto (sábado siguiente al 5º día) · domingo = Feynman.
//   · S13-S20: (hasta v5.10) semanas de CALENDARIO (lun→vie) desde el lunes siguiente al fin de S12, con los feriados fuera
//     (desde v5.11: bloques secuenciales de pasos.length hábiles; v5.20: el último termina el D95 del Step 1 = vie 19-feb-2027; finde libre; examen lun 22-feb · v5.19: jue 18-feb / vie 19-feb · v5.18: mié 17-feb / jue 18-feb · v5.17: lun 15-feb / mar 16-feb).
//     Con cualquier D1 (v5.20: mié 7-oct; v5.19: mar 6-oct; v5.18: lun 5-oct; v5.17: jue 1-oct), el día d del vibecoding coincide con el D# del Step 1 (95 días).
// Ship log: si existe DATA/SYNAPSE/_vibecoding_ship.json (escrito por verify_vibecoding.js) se hornea en el TS
// (VIBE_SHIP_LOG) para que la app muestre el último verify aunque no haya localStorage.
//
// v6.00 (6-oct-2026 · V6_ESPEC §E): el Step 1 ya NO es en febrero (examen objetivo lun 27-sep-2027; pausa del 31-dic al 15-mar por la
// intensiva ENCAPS). Las FECHAS del vibecoding no cambian (S1-S12 mié 7-oct → mié 30-dic + taper S13-S20 lun 4-ene → vie 19-feb): el
// fin del taper sigue siendo el 95.º hábil desde START (= vie 19-feb-2027; en v5.20 coincidía con el D95 del Step 1). Solo cambian los
// TEXTOS: taper S13-S20 «por el ENCAPS» (DATA/SYNAPSE/vibecoding_proyectos.json) y esta cabecera. SKIP desde _fechas_v6.json
// (jue 25 / vie 26-mar quedan fuera del rango, así que las fechas son idénticas).
// v6.01 (10-oct-2026 · corrimiento D1 = lun 12-oct; no se estudió mié 7 → vie 9-oct): START = 2026-10-12 → S1-S12 lun 12-oct → mié 6-ene-2027
// (bloques lun → vie; S11 lun 21 → lun 28-dic por el feriado del vie 25-dic; S12 mar 29-dic → mié 6-ene) · taper S13-S20 jue 7-ene → MIÉ
// 24-FEB-2027 (= 95.º hábil desde START: el fin se AMPLÍA +3 hábiles, nada se recorta). SHIP S1 sáb 17-oct … S11 sáb 2-ene · S12 sáb 9-ene;
// S15 y S16 cierran la misma semana (SHIP sáb 30-ene): el PC opcional de S15 va ese sábado y el de S16, PROPIO, el sáb 6-feb (gen_synapse_plan.js,
// PC_DESPLAZADOS; aquí `pcSab`, al principio solo para el .md y desde el ajuste de abajo también en el .ts · nada se fusiona). Textos con fecha del catálogo (taper y _meta) re-escritos a v6.01 en
// DATA/SYNAPSE/vibecoding_proyectos.json; `semanaStep1` del taper sin el prefijo «S<n> · …» duplicado (semanaStep1Txt).
// v6.01 (10-oct-2026 · card del vibecoding = bloque PC del SYNAPSE): `pcSab` (sábado del PC en el SYNAPSE) se EMITE en el .ts para proyectos
// (= ship) y taper (S16 → sáb 6-feb; `ship` NO cambia: sigue siendo el sábado tras su último hábil y marca la ventana de cada entrada) +
// vibePCSabado(fecha) = los bloques PC del SYNAPSE de ese sábado con el MISMO orden y la MISMA regla que gen_synapse_plan.js (desplazados del
// taper → la entrada que hace SHIP ese sábado → si ninguna, la que está en curso = «avance»). vibeProyectoEnFecha / vibeTaperEnFecha la usan en
// sábado y, en L-V, devuelven la entrada del DÍA (los bloques del taper ya no son lun → vie y las ventanas ini → ship+1 se solapaban: el jue
// 14-ene la card decía S13 con el paso de S14). Corrige la card frente al SYNAPSE en sáb 26-dic (avance S11, no SHIP), sáb 2-ene (SHIP S11, no
// S12), sáb 9-ene (SHIP S12, no taper S13) y sáb 6-feb (PC propio de S16 + PC de S17). gen_synapse_plan.js comprueba que su PC = pcSab.
// v6.02 (17-oct-2026 · corrimiento D1 = lun 19-oct; no se estudió lun 12 → vie 16-oct): START = 2026-10-19 (+5 hábiles = una semana exacta) →
// S1-S12 lun 19-oct → mié 13-ene-2027 (bloques lun → vie; S10 lun 21 → lun 28-dic por el feriado del vie 25-dic; S11 mar 29-dic → mié 6-ene;
// S12 jue 7 → mié 13-ene, dentro de la intensiva ENCAPS) · taper S13-S20 jue 14-ene → MIÉ 3-MAR-2027 (= 95.º hábil desde START: el fin se
// AMPLÍA +5 hábiles, nada se recorta). SHIP S1 sáb 24-oct … S9 sáb 19-dic · sáb 26-dic = avance de S10 · S10 sáb 2-ene · S11 sáb 9-ene · S12
// sáb 16-ene; S15 (jue 28-ene → mar 2-feb) y S16 (mié 3 → vie 5-feb) cierran la misma semana → PC de S15 el sáb 6-feb y el de S16, propio,
// el sáb 13-feb (pcSab; junto al PC 0' de S17). Textos con fecha del catálogo (taper, proyectos S4/S5/S7/S9 y _meta) re-escritos a v6.02 en
// DATA/SYNAPSE/vibecoding_proyectos.json (revisiones S04_2026-11-14 · S05_2026-11-21 · S13_2027-01-16, comprobadas con gen_revision_semanal.js --dry-run).
// v6.02 (17-oct): el comentario generado del .ts «Semana DELOAD (S7 = post-NBME 26)» era falso desde v6.01 (S7 = lun 30-nov → vie 4-dic en
// v6.02; la deload post-NBME 26 = lun 23 → vie 27-nov = S6). Ahora dice la verdad y sale del cálculo: el flag `deload` sigue en S7 por el
// orden v5.10-b, sin mover contenido ni minutos (precedente v6.01), con el rango de S7 de este START; las semanas deload del Step 1 las fija
// homeBriefing.DELOAD_SEMANAS (v6.02: lun 23-nov y lun 28-dic). Solo cambia ese comentario: datos idénticos.
// v6.02 (17-oct, verificación final): la cabecera del .md decía «S1-S12 · lun 19-oct → mié 13-ene 2026» (el año salía de la PRIMERA fecha:
// S12 cierra en 2027) y conservaba el texto v5.10-b «N días = los mismos 95 del Step 1 (d == D#)», falso desde v6.00 (el d del vibecoding es
// su propio día L-V; ya no es el D del Step 1). Ahora cada extremo lleva su año y el texto dice la regla vigente. Solo cambia el .md: datos idénticos.
// v6.03 (20-oct-2026 · corrimiento D1 = mié 21-oct; lun 19 y mar 20-oct sin estudio, orden de Joseph «simplemente corre, no comprimas»):
// START = 2026-10-21 (+2 hábiles) → S1-S12 mié 21-oct → vie 15-ene-2027 (bloques mié → mar hasta S9; S10 mié 23 → mié 30-dic por el feriado
// del vie 25-dic; S11 lun 4 → vie 8-ene y S12 lun 11 → vie 15-ene, ya dentro de la intensiva ENCAPS) · taper S13-S20 lun 18-ene → VIE 5-MAR-2027
// (= 95.º hábil desde START: el fin se AMPLÍA +2 hábiles, nada se recorta). S1 = mié 21 → mar 27-oct: NO cabe en la semana del D1 y NO se
// comprime → el sáb 24-oct es AVANCE de S1 (SYNAPSE: «Avance del proyecto S1 — SHIP el 2026-10-31») y el SHIP S1 es el sáb 31-oct; S2 sáb 7-nov …
// S9 sáb 26-dic · S10 sáb 2-ene · S11 sáb 9-ene · S12 sáb 16-ene. S15 (lun 1 → jue 4-feb) y S16 (vie 5 → mar 9-feb) ya no cierran la misma
// semana (PC sáb 6-feb y sáb 13-feb: nada se desplaza). S19 (mié 24-feb → mar 2-mar) y S20 (mié 3 → vie 5-mar) sí cierran la misma semana
// (SHIP sáb 6-mar), pero el sábado siguiente (13-mar) es día PROTEGIDO (D-1 del ENCAPS) → REGLA NUEVA: un PC no se desplaza a un día
// protegido; pcSab = ship (los dos van después del SYNAPSE, que cierra el lun 1-mar: «PC = no» en el catálogo, nada se pierde).
// Textos con fecha del catálogo (_meta, proyectos S4/S5/S7/S9 y taper) re-escritos a v6.03 en DATA/SYNAPSE/vibecoding_proyectos.json
// (revisiones S05_2026-11-21 · S06_2026-11-28 · S14_2027-01-23, mismo cálculo que gen_revision_semanal.js: S1 = semana del lun 19-oct).
// v6.05 (24-oct-2026 · corrimiento D1 = lun 26-oct; no se estudió del lun 19 al dom 25-oct —la semana corrida por alias v6.04a queda sin
// efecto—; orden de Joseph «todo inicia el lunes 26 … no quites temas, solamente corre lo que está faltando»): START = 2026-10-26 (+3 hábiles
// sobre v6.03 = +5 sobre v6.02: una semana exacta) → S1-S12 lun 26-oct → mié 20-ene-2027 (bloques lun → vie hasta S8; S9 lun 21 → lun 28-dic
// por el feriado del vie 25-dic —sáb 26-dic = AVANCE de S9—; S10 mar 29-dic → mié 6-ene; S11 jue 7 → mié 13-ene y S12 jue 14 → mié 20-ene, ya
// dentro de la intensiva ENCAPS) · taper S13-S20 jue 21-ene → MIÉ 10-MAR-2027 (= 95.º hábil desde START: el fin se AMPLÍA +3 hábiles, nada se
// recorta). SHIP S1 sáb 31-oct (S1 entera en la semana del D1: sin avance) … S8 sáb 19-dic · S9 sáb 2-ene · S10 sáb 9-ene · S11 sáb 16-ene · S12
// sáb 23-ene. S15 (jue 4 → mar 9-feb) y S16 (mié 10 → vie 12-feb) cierran la MISMA semana (SHIP sáb 13-feb) → PC de S15 el sáb 13-feb y el de S16,
// PROPIO, el sáb 20-feb (pcSab, junto al PC 0' de S17; el sáb 20-feb no es protegido), como en v6.02. S19 (lun 1 → vie 5-mar, SHIP sáb 6-mar) y
// S20 (lun 8 → mié 10-mar, SHIP sáb 13-mar = día PROTEGIDO, D-1 del ENCAPS) cierran después del SYNAPSE (vie 5-mar): «PC = no», nada que desplazar.
// Textos con fecha del catálogo (_meta, proyectos S4/S5/S7/S9 y taper) re-escritos a v6.05 en DATA/SYNAPSE/vibecoding_proyectos.json (revisiones
// S04_2026-11-21 · S05_2026-11-28 · S13_2027-01-23: S1 = semana del lun 26-oct, mismo cálculo que gen_revision_semanal.js).
// v6.05 (fix 24-oct, verificación adversarial): (1) S16 desplazada → `ship` = `pcSab` = sáb 20-feb (antes ship sáb 13-feb = el de S15 y pcSab sáb
// 20-feb: la card, la guía y el .md citaban sábados distintos); `shipNominal` (solo aquí) guarda el sábado tras su último hábil. (2) Un PC tampoco
// CAE en un día protegido: S20 → pcSab '' = SIN PC (su sábado, 13-mar, es D-1 del ENCAPS; el sáb 6-mar es el PC de S19, anterior a S20). Mismos
// pasos y días: nada se recorta. vibePCSabado() lee solo pcSab. Controles nuevos: pcSab = '' o sábado ≥ fin, no protegido y = ship.
// gen_synapse_plan.js deriva su sábado nominal del `fin` (no del ship) y exige pcSab = su PC (o 0 PC si pcSab = '').
// v6.06 (31-oct-2026 · corrimiento D1 = lun 2-nov; la semana del lun 26-oct tampoco se estudió; orden de Joseph «reestructura todo a partir
// del 2 de noviembre … corre nada más, corre también las fechas límite … lo que era la semana anterior, esta semana; para no perder materias,
// tan solamente corre»): START = 2026-11-02 (+5 hábiles sobre v6.05, una semana exacta) → S1-S12 lun 2-nov → mié 27-ene-2027 (bloques lun → vie
// hasta S7; S8 lun 21 → lun 28-dic por el feriado del vie 25-dic —sáb 26-dic = AVANCE de S8—; S9 mar 29-dic → mié 6-ene; S10 jue 7 → mié 13-ene;
// S11 jue 14 → mié 20-ene y S12 jue 21 → mié 27-ene, ya dentro de la intensiva ENCAPS). SHIP S1 sáb 7-nov … S7 sáb 19-dic · S8 sáb 2-ene · S9 sáb
// 9-ene · S10 sáb 16-ene · S11 sáb 23-ene · S12 sáb 30-ene. REGLA NUEVA v6.06: el taper ya llega a la semana del ENCAPS → los días PROTEGIDOS
// (vie 12-mar D-1 hábil · lun 15-mar libre post-ENCAPS) NO son hábiles del vibecoding (isHabil); lo que no cabe antes va DESPUÉS, desde el mar
// 16-mar (F3), nunca comprimido ni en un día protegido. Taper S13-S20 jue 28-ene → VIE 19-MAR-2027 (= 95.º hábil sin protegidos: el fin se
// AMPLÍA, nada se recorta): S13 jue 28-ene → mié 3-feb · S14 jue 4 → mié 10-feb · S15 jue 11 → mar 16-feb (4) · S16 mié 17 → vie 19-feb (3; S15
// y S16 cierran la MISMA semana → PC de S15 el sáb 20-feb y el de S16, PROPIO, el sáb 27-feb, junto al PC 0' de S17) · S17 lun 22 → vie 26-feb ·
// S18 lun 1 → vie 5-mar · S19 lun 8 → jue 11-mar + mar 16-mar (salta vie 12 y lun 15, PROTEGIDOS) · S20 mié 17 → vie 19-mar (F3: plantillasV6
// pinta el 04:15 en F3 mientras dure el taper). S19 y S20 cierran la misma semana (sáb 20-mar) → S20 lleva su sábado propio (sáb 27-mar), pero
// los dos van DESPUÉS del SYNAPSE (mar 16-mar) → «PC = no» en el catálogo, sin bloque PC en ningún plan. Textos con fecha del catálogo (_meta,
// proyectos S4/S5/S9 y taper) re-escritos a v6.06 en DATA/SYNAPSE/vibecoding_proyectos.json (revisiones S04_2026-11-28 · S05_2026-12-05: S1 =
// semana del lun 2-nov, mismo cálculo que gen_revision_semanal.js).
// v6.07 (8-nov-2026 · corrimiento D1 = lun 9-nov; la semana del lun 2-nov no se estudió; orden de Joseph del dom 8-nov: «empezamos mañana 9 … sábados
// 14-17 para el en vivo de Theomed; domingos flexibles») → DOS cambios: (1) START = 2026-11-09 (+5 hábiles sobre v6.06, una semana exacta; nada se
// recorta) y (2) REGLA NUEVA: el SHIP pasa del SÁBADO 15:00-17:00 al DOMINGO, flexible (sin hora fija, 2 h): el sábado 15:00-17:00 es la clase EN VIVO
// de Theomed. `ship` = DOMINGO siguiente al último hábil (antes el sábado) · `pcSab` (nombre histórico) = domingo del PC · vibePCDomingo(fecha) = bloques
// PC del SYNAPSE de ese domingo (vibePCSabado queda como alias deprecado, mismo resultado) · un PC no cae en un día protegido (dom 14-mar = ENCAPS).
// Fechas: ver la cabecera del .ts generado y DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md (calculadas; no se escriben aquí a mano).
// Uso:  node DATA/_scripts/gen_vibecoding_plan.js 2026-11-09   (v6.07)
// v6.08 (14-nov-2026 · corrimiento D1 = lun 16-nov; la semana del lun 9-nov no se estudió; Joseph: «todo inicia el lunes 16 … alarga las fechas
// límite»): START = 2026-11-16 (+5 hábiles sobre v6.07, una semana exacta; nada se recorta). S1-S12 lun 16-nov → mié 10-feb (la semana del 25-dic
// sigue el patrón de transición de la v6.07: S6 cruza el SKIP y su SHIP es el dom 3-ene; el dom 27-dic es AVANCE) · taper S13-S20 jue 11-feb → mar
// 6-abr (rangos en vibecoding_proyectos.json). REGLA NUEVA (desplazamiento del PC del taper): si el domingo +7 es PROTEGIDO se busca el primer
// domingo no protegido (S16 → dom 21-mar; ver taperSemanas). Uso:  node DATA/_scripts/gen_vibecoding_plan.js 2026-11-16   (v6.08)
// (v6.06) Uso:  node DATA/_scripts/gen_vibecoding_plan.js 2026-11-02   (v6.06; v6.05: 2026-10-26 · v6.03: 2026-10-21 · v6.02: 2026-10-19 · v6.01: 2026-10-12 · v6.00 = v5.20: 2026-10-07; v5.19: 2026-10-06 · v5.18: 2026-10-05)
// Pipeline de corrimiento: tras remap_inicio.js <fecha>, correr también este script con la misma fecha
// (igual que gen_synapse_plan.js / gen_aurum_plan.js). Determinista: sin Date.now() ni aleatoriedad.
// v6.09 (16-nov-2026 · D1 = mar 17-nov; el lun 16 no se estudió, el sáb 21 y el dom 22 son libres por viaje y el jue 31-dic deja de ser SKIP):
//   node DATA/_scripts/gen_vibecoding_plan.js 2026-11-17 → los 95 pasos corren UN hábil dentro de F1 (S1 mar 17 → lun 23-nov … S6 mar 22 → mar 29-dic ·
//   S7 mié 30-dic → mié 6-ene) y desde el lun 4-ene caen igual que en la v6.08. SHIP los domingos 29-nov · 6, 13, 20 y 27-dic · 3-ene (S1-S6; nada el dom
//   22) y desde S7 (dom 10-ene) los mismos de la v6.08. VIBE_SIN_SESION (corrida_s1): sin PC «avance» el dom 22. Revisiones de la víspera del SHIP en el
//   catálogo: S4 → S05_2026-12-19 · S5 → S06_2026-12-26 (verificación de verify_vibecoding.js).
// v6.10 (17-nov-2026 · D1 = mié 18-nov; el mar 17 tampoco se estudió; orden de Joseph: «todo inicia mañana, el 18 es el primer día; corre nomás un
//   día»): node DATA/_scripts/gen_vibecoding_plan.js 2026-11-18 → S1 mié 18 → mar 24-nov · S2 mié 25 → lun 30-nov con su k4 el SÁB 28-NOV 05:00-05:45
//   (hábil EXTRA de _fechas_v6.json › corrida_s1.extra[fecha].vibecoding: el sábado de F1 tras el viaje recupera el mar 17) → desde el lun 30-nov
//   (S2 k5) TODO idéntico a la v6.09 (mismo 95.º hábil, mismos SHIP: S1 dom 29-nov, S2 dom 6-dic …). isHabil acepta esas fechas.
// v6.10c (17-nov-2026, decisión de Joseph de las 17:20: corrimiento LITERAL, sin recuperación por partes): el hábil extra pasa al SÁB 2-ENE 04:15-04:30
//   (corrida_s1.extra['2027-01-02'].vibecoding): S1 mié 18 → mar 24-nov · S2 mié 25-nov → mar 1-dic · … · S6 mié 23 → mié 30-dic · S7 jue 31-dic → mié
//   6-ene con su k2 (deload 15′) el sáb 2-ene → desde el lun 4-ene (S7 k3) todo idéntico; los SHIP de los domingos no se mueven (29-nov … 3-ene).
// v7.00 (sáb 28-nov-2026 · REORGANIZACIÓN FINAL, orden de Joseph: «del mar 24 al dom 29 no estudié; todo arranca el lun 30-nov»): START = lun 30-nov con
//   _fechas_v6.json › corrida_s1 VACÍA (sin alias, alias_frente, en_ship ni hábiles extra) → los 95 pasos corren +8 hábiles: S1 lun 30-nov → vie 4-dic (semana
//   ISO 2026-W49) con SHIP el dom 6-dic … S12 mié 17 → mar 23-feb (SHIP dom 28-feb) · taper S13 mié 24-feb → S20 lun 19-abr-2027. S14 cierra el mar 9-mar y su
//   domingo es el ENCAPS (PROTEGIDO) → pcSab '' = SIN PC (antes solo pasaba con S20). Uso: node DATA/_scripts/gen_vibecoding_plan.js 2026-11-30   ·   --check
// v7.00 (28-nov, textos del taper): los pasos / objetivos / semana_step1 / ship de S13-S20 re-escritos con la fecha y el hecho REALES de cada día (cola y dress
//   rehearsal del ENCAPS, NBME 25 mar 23-mar, NBME 26 jue 15-abr, fin del vibecoding lun 19-abr, SYNAPSE hasta el vie 23-abr, revisión del sáb 24-abr) +
//   CONTROL de fechas escritas (bloque «FECHAS ESCRITAS», tras semanaStep1Txt): falla, también con --check, si una fecha del catálogo no casa con el plan.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
// v6.10 · fix 18-nov (revisión de los frentes): --check = genera en memoria y compara con src/lib/vibecodingPlan.ts y DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md
//   sin escribir (exit 1 si alguno no está al día; mismo contrato que gen_aurum_plan.js --check). Antes «--check» se leía como START y abortaba.
const ARGS = process.argv.slice(2);
const CHECK = ARGS.includes('--check');
const START = ARGS.find((a) => !a.startsWith('--')) || '2026-12-21'; // v7.03 (19-dic-2026, «reestructura o corre a partir del 21 todo… desde 0»; _fechas_v6.json › frentes.inicio): S1 lun 21 → lun 28-dic (vie 25 SKIP), SHIP S1 dom 3-ene · v7.02 (12-dic-2026, «todo inicia el 14»; _fechas_v6.json › frentes.inicio): S1 lun 14 → vie 18-dic, SHIP S1 dom 20-dic · v7.01 (5-dic-2026): S1 lun 7-dic · // v7.00 (28-nov-2026 · reorganización final: del mar 24 al dom 29-nov no se estudió; TODO arranca el lun 30-nov; corrida_s1 vacía): S1 lun 30-nov → vie 4-dic (W49), SHIP dom 6-dic · taper hasta el lun 19-abr-2027 · v6.10c: '2026-11-18' // v6.10c (17-nov-2026: el mar 17 tampoco se estudió; hábil extra el sáb 2-ene → desde el lun 4-ene igual que la v6.09; v6.10: sáb 28-nov) · v6.09: 2026-11-17 (16-nov-2026: el lun 16 no se estudió; el jue 31-dic deja de ser SKIP → desde el lun 4-ene igual que la v6.08) · v6.08: 2026-11-16 (v6.07: 2026-11-09 · v6.06: 2026-11-02 · v6.05: 2026-10-26 · v6.03: 2026-10-21 · v6.02: 2026-10-19 · v6.01: 2026-10-12 · v6.00 = v5.20: 2026-10-07 · v5.19: 2026-10-06 · v5.18: 2026-10-05 · v5.17: 2026-10-01)
if (!/^20\d\d-\d\d-\d\d$/.test(START)) throw new Error('START inválido (YYYY-MM-DD): ' + START);
// v6.00: último día del taper = 95.º hábil desde START (v6.06: vie 19-mar-2027 con START=2026-11-02, sin los PROTEGIDOS vie 12 / lun 15-mar · v6.05: mié 10-mar-2027 con START=2026-10-26 · v6.03: vie 5-mar-2027 con START=2026-10-21 · v6.02: mié 3-mar-2027 con START=2026-10-19 · v6.01: mié 24-feb-2027 con START=2026-10-12 · v6.00: vie 19-feb-2027 con START=2026-10-07); hasta v5.20 era el D95 del Step 1 (vie 19-feb-2027 con START=2026-10-07 · v5.19: jue 18-feb con START=2026-10-06 · v5.18: mié 17-feb con START=2026-10-05; v5.17: lun 15-feb con START=2026-10-01). Se calcula, no se fija a mano:
// 95 días hábiles desde START con la misma regla de feriados.
const DIAS_STEP1 = 95; // v6.00: nombre histórico — nº de hábiles del vibecoding (95), ya no coincide con el Step 1 (tramo 1 D1-D60 + tramo 2 T1-T158)

const CAT = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA/SYNAPSE/vibecoding_proyectos.json'), 'utf8'));
const P = CAT.proyectos;
const T = CAT.taper || [];
if (P.length !== 12) throw new Error('El catálogo debe tener 12 proyectos, hay ' + P.length);
P.forEach((p, i) => {
  if (p.s !== i + 1) throw new Error('Proyecto fuera de orden: ' + p.id);
  if (!Array.isArray(p.pasos) || p.pasos.length !== 5) throw new Error('Cada proyecto necesita 5 pasos (L-V): ' + p.id);
  if (!p.docs || !p.docs.length) throw new Error('Proyecto sin docs: ' + p.id);
  for (const d of p.docs) if (!/^https:\/\//.test(d.url)) throw new Error('URL no https en ' + p.id + ': ' + d.url);
  if (!Array.isArray(p.aceptacion) || p.aceptacion.length !== 4) throw new Error('Cada proyecto necesita 4 criterios de aceptación: ' + p.id);
  if (!Array.isArray(p.verificacion) || p.verificacion.length !== p.aceptacion.length) throw new Error('verificacion[] debe tener 1 comprobación por criterio: ' + p.id);
  for (const v of p.verificacion) if (!['git', 'test', 'url', 'supabase', 'fichero', 'manual'].includes(v.tipo)) throw new Error('tipo de verificación desconocido en ' + p.id + ': ' + v.tipo);
  if (!p.repo_git) throw new Error('Proyecto sin repo_git (para git log --grep [S<n>]): ' + p.id);
});
if (T.length !== 8) throw new Error('El taper debe tener 8 semanas (S13-S20), hay ' + T.length);
T.forEach((t, i) => {
  if (t.s !== 13 + i) throw new Error('Taper fuera de orden: ' + t.id);
  if (!['mantenimiento', 'deload'].includes(t.tipo)) throw new Error('tipo de taper desconocido: ' + t.id);
  if (!Array.isArray(t.pasos) || !t.pasos.length) throw new Error('Taper sin pasos: ' + t.id);
});

// ─── calendario (idéntico en espíritu a remap_inicio.js: L-V + feriados fijos fuera) ───
const WD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const iso = (d) => d.toISOString().slice(0, 10);
const fromISO = (s) => new Date(s + 'T12:00:00Z');
const addDays = (s, n) => { const d = fromISO(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dow = (s) => fromISO(s).getUTCDay();
const SKIP_FIJOS = new Set(require('./gen_fechas_v6').cargarFechasV6().skip); // v6.00: SKIP de _fechas_v6.json (v5.20: 25-dic/31-dic/1-ene)
// v6.06 (31-oct-2026): los días PROTEGIDOS de _fechas_v6.json tampoco son hábiles del vibecoding (con START = 2-nov el taper alcanza la semana del
//   ENCAPS: vie 12-mar = D-1 hábil y lun 15-mar = libre post-ENCAPS → lo que no cabe antes va al mar 16-mar y siguientes; antes no hacía falta: el
//   95.º hábil caía antes del vie 12-mar con cualquier START ≤ 26-oct, así que las fechas de v6.00-v6.05 se reproducen igual).
const PROT_HAB = new Set(require('./gen_fechas_v6').cargarFechasV6().protegidos.map((x) => x.fecha));
// v6.10 (17-nov-2026): hábiles EXTRA de fin de semana (_fechas_v6.json › corrida_s1.extra[fecha].vibecoding = franja; v6.10c: sáb 2-ene 04:15-04:30 · v6.10: sáb 28-nov 05:00-05:45: recupera
//   el mar 17). Solo cuentan desde el START; nunca un SKIP, un protegido ni un día sin sesión (se comprueba).
const EXTRA_VIBE = (() => {
  const F6 = require('./gen_fechas_v6').cargarFechasV6();
  const ex = (F6.corrida_s1 && F6.corrida_s1.extra) || {};
  const out = new Set(Object.keys(ex).filter((f) => ex[f] && ex[f].vibecoding && f >= START));
  for (const f of out) {
    if (dow(f) !== 0 && dow(f) !== 6) throw new Error(`corrida_s1.extra ${f}: el hábil extra del vibecoding debe ser sábado o domingo`);
    if (SKIP_FIJOS.has(f) || PROT_HAB.has(f) || (F6.corrida_s1.sin_sesion || []).includes(f)) throw new Error(`corrida_s1.extra ${f}: cae en SKIP / protegido / sin sesión`);
  }
  return out;
})();
// v7.05c (lun 21-dic-2026): días CORTADOS (_fechas_v6.json › frentes.cortes): sin paso del vibecoding, como un feriado; el paso corre al siguiente hábil y el que
//   falta lo recupera un hábil extra (corrida_s1.extra: dom 27-dic 15:30-16:15), así el plan vuelve a sus fechas sin alargarse
const CORTES_VIBE = require('./gen_fechas_v6').cortesDe('vibecoding', require('./gen_fechas_v6').cargarFechasV6());
const DOBLE_VIBE = new Map([...require('./gen_fechas_v6').recuperacionesDe('vibecoding', require('./gen_fechas_v6').cargarFechasV6())].map(([f, r]) => [f, r.sesiones + 1])); // v7.07 · v7.14: nº de pasos de ese día (dom 3-ene, los 5 de la S1)
const isHabil = (s) => !CORTES_VIBE.has(s) && (EXTRA_VIBE.has(s) || (dow(s) !== 0 && dow(s) !== 6 && !SKIP_FIJOS.has(s) && !PROT_HAB.has(s)));
// v6.09 (16-nov-2026): días SIN SESIÓN de corrida_s1 desde el START (sáb 21 y dom 22-nov, viaje) → sin PC del domingo (VIBE_SIN_SESION en el .ts);
//   ningún SHIP puede caer en uno (se comprueba abajo). Los L-V sin sesión anteriores al START no cuentan.
// v6.10d (18-nov-2026): sin los días cuyo plan hace otro día real por ALIAS (mié 18-nov → jue 19): gen_fechas_v6.sinSesionPlan
const SIN_SESION_VIBE = require('./gen_fechas_v6').sinSesionPlan(require('./gen_fechas_v6').cargarFechasV6()).filter((f) => f >= START).sort();
// v6.10q (19-nov-2026): semana ISO del journal de un proyecto que no va en la de cada fecha → VIBE_JOURNAL_SEMANA. S1 se anota entero en 2026-W47, como
//   manda el kit v5 de GoodNotes (S01_APEX), aunque sus días crucen de semana (v6.10u: paso 1 vie 20 → paso 5 jue 26-nov y SHIP el dom 29). v6.10u: la tabla vive
//   aquí (antes, en _fechas_v6.json › corrida_s1.alias_frente.vibecoding.journal, retirado con el alias propio del vibecoding); journal_hoy.js la lee del .ts
// v6.10w (dom 22-nov): S1 va del lun 23 al vie 27-nov (2026-W48) y S2 empieza el lun 30: la semana del journal sale del DÍA REAL (vibeJournalSemanaDe y
//   journal_hoy.js con fechaRealDe) y ya no hace falta fijar la de S1 (antes 2026-W47, con S1 en la semana del mié 18)
// v7.03 (chat VIBE): S1 cruza de semana (pasos 1-4 lun 21 → jue 24-dic = 2026-W52 · paso 5 lun 28-dic y SHIP dom 3-ene = 2026-W53), como S2-S12: 2 ficheros por
//   proyecto, cada entrada en el de SU día; el .md lleva el reparto (journalReparto)
const JOURNAL_SEM = {};
// 95.º hábil desde START (misma regla de hábiles): último día del taper (v5.20: = D95 del Step 1)
const finStep1 = (() => { let c = START, n = 0; while (true) { if (isHabil(c)) { n += DOBLE_VIBE.get(c) || 1; if (n >= DIAS_STEP1) return c; } c = addDays(c, 1); } })();

// v5.17 (30-sep-2026): el tipo va con el PASO (k), no con el día de la semana — con el D1 en jueves los bloques de 5 hábiles
// corren jue→mié y un tipo por weekday desalinearía el paso 1 («Inventario…») con «verificar». Con D1 en lunes es idéntico al anterior.
const TIPO_POR_K = ['definir', 'construir', 'construir', 'verificar', 'ship-prep'];
const TIPO_LABEL = {
  definir: "5' objetivo → spec del día", construir: 'construir con Claude Code', verificar: 'verificar en vivo (test/URL/dato)', 'ship-prep': 'doc + commit + preparar SHIP',
  sensores: "sensores verdes (≤15')", mejora: "1 mejora pequeña (≤15')", lectura: 'journal + lectura de docs', retro: 'retro semanal', journal: "journal 5' + audio (deload total)",
};
const tipoTaper = (paso) => {
  if (/^Sensores/i.test(paso)) return 'sensores';
  if (/^1 mejora/i.test(paso)) return 'mejora';
  if (/^Journal 5' \+ lectura/i.test(paso)) return 'lectura';
  if (/^Retro/i.test(paso)) return 'retro';
  if (/^Commit/i.test(paso)) return 'ship-prep';
  return 'journal';
};

// ─── S1-S12: 5 días hábiles por proyecto ───
const dias = [];
let cur = START, d = 0;
for (const p of P) {
  for (let k = 0; k < 5; k++) {
    while (!isHabil(cur)) cur = addDays(cur, 1);
    d++;
    const wd = WD[dow(cur)];
    const tipo = TIPO_POR_K[k];
    // deload: días 2 y 4 de la semana a 15' (el catálogo ya lo refleja en el texto del paso)
    const min = p.deload ? (k === 0 || k === 2 ? 45 : 15) : 45;
    // v7.07 (mié 23-dic-2026): día DOBLE (_fechas_v6.json › frentes.recuperaciones: sáb 26-dic = el paso 1/5, solo su respaldo, + el 2/5 · lun 28-dic = 4/5 + 5/5): dos filas con la misma fecha que
    //   suman los 45′ del bloque; la guía del día está escrita a mano (bloquesSueltos.ts)
    const doble = DOBLE_VIBE.has(cur), primera = doble && dias.filter((x) => x.fecha === cur).length < DOBLE_VIBE.get(cur) - 1;
    dias.push({ d, fecha: cur, wd, semana: p.s, proyecto: p.id, k: k + 1, tipo, min: DOBLE_VIBE.get(cur) === 5 ? [10, 9, 9, 11, 6][k] /* v7.14: dom 3-ene, la S1 entera en 45′ */ : doble ? [15, 30, 30, 30, 15][k] /* v7.09: sáb 26-dic, respaldo 15′ + redeploy 30′ · lun 28-dic, verificar 30′ + commit 15′ */ : min, paso: p.pasos[k], deload: !!p.deload });
    if (!primera) cur = addDays(cur, 1);
  }
}
if (dias.length !== 60) throw new Error('Deben salir 60 días S1-S12, salieron ' + dias.length);
// v6.10w (dom 22-nov-2026 · «todo inicia el 23»): un día del proyecto cuya fecha de PLAN no tiene día real (corrida_s1: el jue 31-dic real hace el plan del
//   mar 29 y nadie hace el del jue 31) no se pierde ni se compacta: los pasos del proyecto se reparten EN ORDEN por la capacidad de sus días restantes
//   (L-V = 45′ · hábil extra de fin de semana = su franja de corrida_s1.extra), con los MISMOS minutos (S7 deload: 135′ → sáb 2-ene 15′ «1/5, 1.ª parte»
//   · lun 4 45′ «1/5, 2.ª parte» + «2/5» · mar 5 45′ «3/5» · mié 6 30′ «4/5» + «5/5»). El d de cada día se conserva; el día sin real sale del plan.
// v6.11 (lun 23-nov-2026): con el alias PROPIO del vibecoding (corrida_s1.alias_frente.vibecoding: desde el lun 30 el de la v6.10w; S1 con su SHIP del dom 29)
//   las fechas de plan con día real son las de ese alias (manda sobre el global en este frente): el mié 30-dic, que el global deja sin día, lo hace el vie 1-ene
const SIN_DIA_REAL_VIBE = (() => {
  const c = require('./gen_fechas_v6').cargarFechasV6().corrida_s1 || {};
  const af = (c.alias_frente || {}).vibecoding || {};
  const ef = { ...(c.alias || {}), ...(af.alias || {}) };
  for (const r of af.sin_sesion || []) delete ef[r]; // v6.11 (mar 24-nov): el mar 24 real no hace ningún paso (sin sesión del vibecoding)
  const vals = new Set([...Object.values(ef), ...Object.values(af.en_ship || {}).flat(), // v6.11 (mar 24-nov): en_ship admite una lista
    // v7.00d (mar 1-dic-2026): + las fechas de plan cuyo paso hace un REPARTO del fin de semana (parte con el bloque 'vibe', no una pieza suelta: el paso 4/5 del
    //   jue 3 de plan, el dom 6-dic 13:30); antes solo el alias y el SHIP, y la fecha repartida salía «sin día real»
    ...Object.values(c.reparto || {}).flatMap((x) => (x.partes || []).filter((p) => !p.resto && Object.prototype.hasOwnProperty.call(p.bloques || {}, 'vibe')).map((p) => p.de))]);
  return new Set(Object.keys(ef).filter((r) => !vals.has(r)));
})();
const CAP_EXTRA_VIBE = (() => {
  const ex = (require('./gen_fechas_v6').cargarFechasV6().corrida_s1 || {}).extra || {};
  const out = new Map();
  for (const [f, x] of Object.entries(ex)) if (x && x.vibecoding) { const h = typeof x.vibecoding === 'string' ? x.vibecoding : x.vibecoding.hora; const [a, b] = h.split('-').map((t) => t.split(':').reduce((m, y) => m * 60 + Number(y), 0)); out.set(f, b - a); }
  return out;
})();
const REPARTIDOS_VIBE = [];
for (const p of P) {
  const ds = dias.filter((x) => x.semana === p.s);
  if (!ds.some((x) => SIN_DIA_REAL_VIBE.has(x.fecha))) continue;
  const quedan = ds.filter((x) => !SIN_DIA_REAL_VIBE.has(x.fecha));
  const total = ds.reduce((a, x) => a + x.min, 0);
  const cap = (x) => CAP_EXTRA_VIBE.get(x.fecha) ?? 45;
  if (quedan.reduce((a, x) => a + cap(x), 0) < total) throw new Error(`v6.10w · S${p.s}: sus ${total}′ no caben en sus días con día real (${quedan.map((x) => x.fecha).join(', ')})`);
  // cola de pasos (k, minutos pendientes) → se llena cada día por orden, sin pasarse de su capacidad
  const cola = ds.map((x) => ({ k: x.k, tipo: x.tipo, paso: x.paso, min: x.min, total: x.min }));
  const nuevos = [];
  for (const x of quedan) {
    let libre = cap(x); const trozos = [];
    while (libre > 0 && cola.length) {
      const q = cola[0]; const m = Math.min(libre, q.min);
      trozos.push({ k: q.k, tipo: q.tipo, paso: q.paso, min: m, parte: q.min === q.total && m === q.total ? null : q.min === q.total ? 1 : 2, de: q.total });
      q.min -= m; libre -= m; if (!q.min) cola.shift();
    }
    if (!trozos.length) continue;
    const min = trozos.reduce((a, t) => a + t.min, 0);
    const txt = (t) => `[${t.k}/5${t.parte ? `, ${t.parte === 1 ? '1.ª' : '2.ª'} parte: ${t.min}′ de ${t.de}′` : ` · ${t.min}′`}] ${t.parte === 1 ? 'objetivo y spec de este paso (lo que quede, en la 2.ª parte) — ' : t.parte === 2 ? 'termina este paso (lo que quedó de la 1.ª parte) — ' : ''}${t.paso}`;
    nuevos.push({ ...x, k: trozos[0].k, tipo: trozos[0].tipo, min, paso: trozos.length === 1 && !trozos[0].parte ? trozos[0].paso : trozos.map(txt).join(' + ') });
  }
  if (cola.length) throw new Error(`v6.10w · S${p.s}: quedan pasos sin día`);
  for (const x of ds) dias.splice(dias.indexOf(x), 1);
  const i0 = dias.findIndex((y) => y.fecha > nuevos[0].fecha);
  dias.splice(i0 < 0 ? dias.length : i0, 0, ...nuevos);
  REPARTIDOS_VIBE.push({ s: p.s, sin: ds.filter((x) => SIN_DIA_REAL_VIBE.has(x.fecha)).map((x) => x.fecha), dias: nuevos.map((x) => `${x.fecha} ${x.min}′`) });
}
if (REPARTIDOS_VIBE.length) console.log('v6.10w · repartidos por capacidad: ' + REPARTIDOS_VIBE.map((r) => `S${r.s} (sin día real ${r.sin.join(', ')}) → ${r.dias.join(' · ')}`).join(' | '));
const finS12 = dias[dias.length - 1].fecha;
// v6.07 (8-nov-2026): día de SHIP de cada semana = el DOMINGO siguiente al 5º día del proyecto (flexible, 2 h; el sábado 15:00-17:00 es la clase EN
//   VIVO de Theomed). Hasta v6.06: el sábado siguiente (PC SYNAPSE 15:00-17:00). El nombre sabadoShip se conserva (histórico) para no reescribir las reglas.
const DOW_SHIP = 0; // 0 = domingo (v6.07) · hasta v6.06: 6 = sábado
const sabadoShip = (fechaVie) => { let s = fechaVie; while (dow(s) !== DOW_SHIP) s = addDays(s, 1); return s; };
const semanas = P.map((p) => {
  const ds = dias.filter((x) => x.semana === p.s);
  return { s: p.s, id: p.id, ini: ds[0].fecha, fin: ds[ds.length - 1].fecha, ship: sabadoShip(ds[ds.length - 1].fecha) };
});
// v7.02 (sáb 12-dic-2026 · frentes D1 = lun 14-dic): S12 cierra el mar 9-mar y su domingo, 14-mar, es el examen ENCAPS (PROTEGIDO) → su SHIP va el PRIMER
//   domingo no protegido (dom 21-mar, F3), la misma regla que el PC desplazado del taper (v6.08); el taper que cierra ese domingo (S13) desplaza su PC al
//   siguiente (regla de abajo: «cierra la misma semana que S12»). Sin un domingo protegido el resultado es idéntico al de antes.
// v7.03 (sáb 19-dic-2026 · frentes D1 = lun 21-dic): ahora es S11 quien cierra el mar 9-mar (su domingo es el ENCAPS) → SHIP S11 el dom 21-mar, y S12 (mié 10 → jue
//   18-mar) cierra ese mismo domingo → dos proyectos no comparten SHIP: el de S12 va el siguiente domingo libre no protegido (dom 28-mar). Sin choque, idéntico.
//   Misma regla en gen_synapse_plan.js (VIBE_FECHAS).
semanas.forEach((w, i) => { for (let n = 0; n < 6 && (PROT_HAB.has(w.ship) || (i && w.ship <= semanas[i - 1].ship)); n++) w.ship = addDays(w.ship, 7); });

// v6.10 · BASE CERO: fases PRIMM del catálogo (_meta.fases_base_cero) con sus fechas (1.er hábil del primer proyecto → SHIP del último)
const FASES_BC = ((CAT._meta.fases_base_cero || {}).fases || []).map((f) => {
  const ws = f.proyectos.map((n) => semanas.find((w) => w.s === n));
  if (ws.some((w) => !w)) throw new Error(`v6.10 · base cero: la fase ${f.id} cita un proyecto que no existe`);
  return { id: f.id, nombre: f.nombre, proyectos: f.proyectos, desde: ws[0].ini, hasta: ws[ws.length - 1].ship, que: f.que, gate: f.gate };
});

// ─── S13-S20: bloques SECUENCIALES de pasos.length días hábiles a partir del hábil siguiente a S12, tope = D95 ───
// v5.11 (14-sep-2026): antes eran semanas de calendario (lun→vie); con D1 en martes las semanas de proyecto ya no
// coinciden con las de calendario, así que el taper sigue la misma regla que S1-S12: cada entrada del catálogo ocupa
// tantos hábiles consecutivos como pasos trae (5·5·4·3·5·5·5·3 = 35 = hábiles que quedan hasta D95). Nada se fusiona:
// todos los pasos corren +1 hábil respecto a la v5.10 y el último cae en el 95.º hábil (= último día del plan, vie 19-feb; v6.00: dentro de la intensiva ENCAPS).
let curT = addDays(finS12, 1);
const taperSemanas = [];
for (const t of T) {
  const ds = [];
  while (ds.length < t.pasos.length) { if (isHabil(curT) && curT <= finStep1) ds.push(curT); else if (curT > finStep1) break; curT = addDays(curT, 1); }
  if (ds.length !== t.pasos.length) throw new Error(`Taper ${t.id}: quedan ${ds.length} días hábiles hasta D95 (${finStep1}) pero el catálogo trae ${t.pasos.length} pasos`);
  ds.forEach((f, k) => {
    d++;
    dias.push({ d, fecha: f, wd: WD[dow(f)], semana: t.s, proyecto: t.id, k: k + 1, tipo: tipoTaper(t.pasos[k]), min: t.minDia, paso: t.pasos[k], deload: true });
  });
  taperSemanas.push({ s: t.s, id: t.id, ini: ds[0], fin: ds[ds.length - 1], ship: sabadoShip(ds[ds.length - 1]) });
}
const QUITADOS_VIBE = REPARTIDOS_VIBE.reduce((a, r) => a + r.sin.length, 0); // v6.10w: días de plan sin día real (sus pasos, repartidos en su semana)
if (dias.length !== DIAS_STEP1 - QUITADOS_VIBE) throw new Error(`Deben salir ${DIAS_STEP1 - QUITADOS_VIBE} días en total, salieron ${dias.length}`);
if (dias[dias.length - 1].fecha !== finStep1) throw new Error('El último día del taper debe ser el 95.º hábil desde START: ' + finStep1);

// v6.01 (10-oct-2026): sábado del PC opcional de cada semana del taper en el SYNAPSE (gen_synapse_plan.js, PC_DESPLAZADOS): el de su SHIP,
// salvo que la entrada anterior cierre el MISMO sábado (v6.05: S15 mar 9-feb y S16 vie 12-feb → SHIP sáb 13-feb → PC de S16 el sáb 20-feb · v6.03: ninguna dentro del SYNAPSE; S19 y S20 cierran el sáb 6-mar, ver abajo · v6.02: S15 mar 2-feb y S16 vie 5-feb → SHIP sáb 6-feb · v6.01: S15 mar 26-ene y S16 vie 29-ene → SHIP sáb 30-ene) → la 2.ª lleva su PC propio
// el sábado siguiente (S16 → sáb 13-feb en v6.02 · sáb 6-feb en v6.01). El campo `ship` del .ts NO cambia (vibeTaperEnFecha lo usa para la ventana L-V + finde de cada semana).
// v6.01 (10-oct): `pcSab` se emite también en el .ts (VibeProyecto/VibeTaper) y lo leen vibePCSabado() y la guarda de gen_synapse_plan.js.
// Proyectos S1-S12: pcSab = ship (dos proyectos no pueden compartir sábado de SHIP: solo el taper se desplaza, igual que en gen_synapse_plan.js).
semanas.forEach((w, i) => {
  if (i && semanas[i - 1].ship === w.ship) throw new Error(`S${w.s} comparte sábado de SHIP (${w.ship}) con S${semanas[i - 1].s}: solo el taper se desplaza`);
  w.pcSab = w.ship;
});
// v6.03 (20-oct-2026): un PC NO se desplaza a un día PROTEGIDO de _fechas_v6.json (S20 → sáb 13-mar = D-1 del ENCAPS): pcSab = ship. Hoy solo
// afecta a S20, que (como S19) cae después del SYNAPSE y no tiene PC («PC = no»): gen_synapse_plan.js no desplaza los SHIP > FIN_PLAN.
const PROTEGIDOS = new Set(require('./gen_fechas_v6').cargarFechasV6().protegidos.map((x) => x.fecha));
// v7.00 (corrector, 28-nov-2026): toda revisión citada en el catálogo (DATA/USMLE/REVISIONES/S<NN>_<sábado>.md) tiene el NN de gen_revision_semanal.js
//   (S1 = semana del D1 de _fechas_v6.json › f1.inicio) y es la ÚLTIMA revisión anterior al día del paso que la cita (o la víspera del SHIP); antes el
//   sensor del mié 3-mar citaba S13_2027-02-13 (numeración de la v6.08: S1 = semana del lun 16-nov)
{
  const F6r = require('./gen_fechas_v6').cargarFechasV6();
  const lunesD1 = (() => { const d = new Date(F6r.f1.inicio + 'T12:00:00Z'); const w = d.getUTCDay(); d.setUTCDate(d.getUTCDate() + (w === 0 ? -6 : 1 - w)); return d.toISOString().slice(0, 10); })();
  const nnDe = (sab) => Math.floor((new Date(sab + 'T12:00:00Z') - new Date(lunesD1 + 'T12:00:00Z')) / 86400000 / 7) + 1;
  const txt = JSON.stringify(require(path.join(__dirname, '..', 'SYNAPSE', 'vibecoding_proyectos.json')));
  for (const m of txt.matchAll(/REVISIONES\/S(\d{2})_(\d{4}-\d{2}-\d{2})\.md/g)) {
    const nn = Number(m[1]), sab = m[2];
    if (new Date(sab + 'T12:00:00Z').getUTCDay() !== 6) throw new Error(`v7.00 · revisión citada ${m[0]}: ${sab} no es sábado`);
    if (nn !== nnDe(sab)) throw new Error(`v7.00 · revisión citada ${m[0]}: con S1 = semana del ${lunesD1} es la S${String(nnDe(sab)).padStart(2, '0')}`);
  }
}
semanas.forEach((w) => { if (PROTEGIDOS.has(w.ship)) throw new Error(`S${w.s}: su SHIP (${w.ship}) cae en un día PROTEGIDO de _fechas_v6.json — resolverlo en el catálogo`); });
semanas.forEach((w) => { if (SIN_SESION_VIBE.includes(w.ship)) throw new Error(`S${w.s}: su SHIP (${w.ship}) cae en un día SIN SESIÓN de corrida_s1 (v6.09)`); });
taperSemanas.forEach((w, i) => {
  const prev = i ? taperSemanas[i - 1] : semanas[semanas.length - 1];
  const nominal = prev && prev.shipNominal ? prev.shipNominal : prev && prev.ship;
  // v6.08 (14-nov-2026): si el domingo siguiente es PROTEGIDO, el PC desplazado va al PRIMER domingo no protegido (S15 jue 25-feb → mar 2-mar y S16
  //   mié 3 → vie 5-mar cierran el dom 7-mar; el dom 14-mar es el ENCAPS → el PC / SHIP de S16 va el dom 21-mar, junto al de S17, que cierra ese
  //   domingo). Hasta la v6.07 el desplazamiento se anulaba (`!PROTEGIDOS.has(sig)`) y las dos entradas compartían el domingo, pero el SYNAPSE (que
  //   desplaza siempre +7) ponía el PC en el día protegido y lo perdía. Sin un +7 protegido el resultado es idéntico al de antes.
  let sig = addDays(w.ship, 7);
  for (let i = 0; i < 4 && PROTEGIDOS.has(sig); i++) sig = addDays(sig, 7);
  const desplaza = !!prev && nominal === w.ship && !PROTEGIDOS.has(sig);
  w.shipNominal = w.ship;                                  // sábado tras su último hábil (el md lo cita: «cierra la misma semana que S15»)
  w.pcSab = desplaza ? sig : w.ship;
  w.pcCon = desplaza ? prev.s : null;
  // v6.05 (fix 24-oct): `ship` = sábado REAL del cierre = pcSab (antes S16 decía ship sáb 13-feb y pcSab sáb 20-feb: la card, la guía y el md
  //   citaban sábados distintos para la misma entrada); `shipNominal` conserva el sábado tras el último hábil para la regla de arriba.
  if (desplaza) w.ship = w.pcSab;
  // v6.05 (fix): un PC tampoco CAE en un día protegido (S20: su sábado es el sáb 13-mar, D-1 del ENCAPS) → pcSab = '' = SIN PC (su catálogo ya
  //   dice «Sin PC»; el sáb 6-mar es el PC de S19, anterior al arranque de S20, así que no «cabe» ahí). `ship` queda en el sábado nominal.
  if (PROTEGIDOS.has(w.pcSab)) w.pcSab = '';
});
// v6.05 (fix): controles — cada pcSab es '' o un sábado ≥ su último día, no protegido; en el taper ship = pcSab salvo «sin PC»; ningún sábado
//   lleva el PC de dos entradas salvo las desplazadas (que van ANTES de la que cierra ese sábado).
for (const w of [...semanas, ...taperSemanas]) {
  if (w.pcSab === '') continue;
  if (dow(w.pcSab) !== DOW_SHIP || w.pcSab < w.fin) throw new Error(`S${w.s}: pcSab ${w.pcSab} no es el domingo (v6.07; hasta v6.06 el sábado) posterior a su último día (${w.fin})`);
  if (PROTEGIDOS.has(w.pcSab)) throw new Error(`S${w.s}: pcSab ${w.pcSab} es día PROTEGIDO`);
  if (w.ship !== w.pcSab) throw new Error(`S${w.s}: ship (${w.ship}) ≠ pcSab (${w.pcSab}) — desalineados`);
}

// v6.01: `semana_step1` del taper → `semanaStep1` del .ts. Cada corrimiento antepone «S<n> · <rango nuevo> (vX.YY: …)» al texto anterior,
// que ya empezaba por «S<n> · …» → el .ts salía con el prefijo duplicado («S13 · jue 7 → mié 13-ene (v6.01: …) · S13 · lun 4 → vie 8-ene
// (v6.00: …)»). Aquí el prefijo S<n> queda UNA vez (el vigente) y los anteriores pasan a historial «vX.YY: <rango> (…)», como v5.19/v5.18.
// Guarda: el rango vigente del texto debe ser el calculado (ini → fin); si no, el catálogo está desfasado y se aborta.
const MES_TXT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const rangoTxt = (a, b) => {
  const f = (s, conMes) => `${WD[dow(s)].toLowerCase()} ${Number(s.slice(8, 10))}${conMes ? '-' + MES_TXT[Number(s.slice(5, 7)) - 1] : ''}`;
  return `${f(a, a.slice(5, 7) !== b.slice(5, 7))} → ${f(b, true)}`;
};
const semanaStep1Txt = (t) => {
  const w = taperSemanas.find((x) => x.s === t.s);
  const pre = `S${t.s} · `;
  let txt = String(t.semana_step1 || '');
  if (!txt.startsWith(pre)) throw new Error(`taper S${t.s}: semana_step1 debe empezar por «${pre}»`);
  const vigente = rangoTxt(w.ini, w.fin);
  if (!txt.slice(pre.length).replace(/^cierre del plan: /, '').startsWith(vigente)) {
    throw new Error(`taper S${t.s}: semana_step1 dice «${txt.slice(0, 60)}…» pero el bloque calculado es ${vigente} (actualizar vibecoding_proyectos.json)`);
  }
  txt = txt.replace(new RegExp(` · S${t.s} · (?:cierre del plan: )?([^()]*?) \\((v\\d+\\.\\d+): `, 'g'), ' · $2: $1 (');
  if (txt.split(pre).length !== 2) throw new Error(`taper S${t.s}: prefijo «${pre}» repetido en semana_step1 con un formato no reconocido`);
  return txt;
};
T.forEach(semanaStep1Txt); // v7.00: la guarda del rango vigente de semana_step1 corre antes del control de fechas escritas (abajo)

// v7.00 (28-nov-2026 · FECHAS ESCRITAS a mano en los textos del catálogo): tras cada corrimiento, los textos del taper (S13-S20: semana_step1, objetivo,
//   pasos, ship) arrastraban fechas y hechos de la v6 que ninguna guarda miraba: «Retro de S13-S16 … (vie 5-mar, día de SIM …)» en el paso del lun 22-mar,
//   «fin del vibecoding (mar 6-abr)» con el fin en el lun 19-abr, «Journal 5' + audio B (jue 1-abr: último día con SYNAPSE)» en el mié 14-abr, «los tres
//   últimos días del plan (vie 2, lun 5 y mar 6-abr)», «revisión semanal del sáb 10-abr»… Control (falla también con --check): cada fecha «<dow> <d>-<mes>»
//   escrita se lee con su día de la semana (sin mes, «jue 25 / vie 26-mar», toma el de la siguiente fecha con mes; el año, el primero ≥ START − 90 días) y
//   (1) el día de la semana casa con la fecha (proyectos, taper, _meta.taper_regla, _meta.deload y la cabecera vigente de _meta.descripcion);
//   (2) en el taper: ninguna fecha sin mes deducible ni fuera del rango real del taper (1.er paso de S13 → 95.º hábil), salvo los domingos de PC / SHIP del
//       taper, el cierre del SYNAPSE (FIN_PLAN de gen_synapse_plan.js), la revisión del sábado tras el último paso y «S1 = semana del <lunes del D1>»;
//   (3) la primera «(<fecha>» de un PASO (o la fecha con la que empieza) = el día de ESE paso («hoy»); «<fecha>, último paso» = el último día de su entrada;
//   (4) «el bloque S<n> = <fechas>», «N días hábiles (<fechas>)» y «… días del plan (<fechas>)» = los días reales de esa entrada;
//   (5) anclas con su hecho: «fin del vibecoding» / «último día del plan | del vibecoding» = 95.º hábil · SYNAPSE «cierra el» / «hasta el» / «(…)» y
//       «último día con SYNAPSE» = FIN_PLAN · «NBME <n>» = su hito en src/lib/usmleStep1Daily.ts · «SIM» = un SIM 100Q de la intensiva ENCAPS
//       (DATA/_scripts/_encaps_intensivo_2027.sql; «SIM de las HH:MM» con esa hora) · «dress rehearsal» = su fila del mismo SQL · «se decide en la
//       revisión semanal del <f>» = 1.er sábado tras el 95.º hábil · «<a> → <b> (son) PROTEGIDOS» = un tramo entero de _fechas_v6.json › protegidos ·
//       «ENCAPS el | del <f>» / «<f>, es el (examen) ENCAPS» = encaps.examen;
//   (6) «S<n> <fecha> → <fecha>» de _meta.taper_regla y de la cabecera vigente de _meta.descripcion = ini → fin calculados («taper S13-S20 …» = 1.er paso de
//       S13 → 95.º hábil) · en el ship del taper, «Domingo <fecha> PC» y «nada (<fecha>)» = pcSab · «su domingo, <fecha>» = domingo tras su último día ·
//       «PC … de S<n> (<fecha>)» = pcSab de S<n> · y en todo el taper «S<n> cierra el <fecha>» = el último día de S<n>.
{
  const errs = [];
  const DOWS = { domingo: 0, lunes: 1, martes: 2, 'miércoles': 3, jueves: 4, viernes: 5, 'sábado': 6, dom: 0, lun: 1, mar: 2, 'mié': 3, jue: 4, vie: 5, 'sáb': 6 };
  const DOW_ALT = Object.keys(DOWS).join('|'), MES_ALT = MES_TXT.join('|');
  // fecha escrita: [dow[,] ]d[-mes[-aaaa]] con dow o mes — sin mes no vale «11:00», «15'», «D-2» ni el «02» de «2027-02-27»; un número suelto no es fecha
  const F_SRC = `(?:(?<![\\p{L}\\d])(?:${DOW_ALT}),?\\s+\\d{1,2}(?:-(?:${MES_ALT})(?:-\\d{4})?(?![\\p{L}\\d])|(?![\\p{L}\\d:'′-]))|(?<![\\p{L}\\d-])\\d{1,2}-(?:${MES_ALT})(?:-\\d{4})?(?![\\p{L}\\d]))`;
  const RE_F = new RegExp(`(?:(?<![\\p{L}\\d])(${DOW_ALT}),?\\s+)?(?<![\\p{L}\\d-])(\\d{1,2})(?:-(${MES_ALT})(?:-(\\d{4}))?(?![\\p{L}\\d])|(?![\\p{L}\\d:'′-]))`, 'giu');
  const desde90 = addDays(START, -90), y0 = Number(START.slice(0, 4));
  const fechasDe = (txt) => {
    const out = [];
    for (const m of String(txt).matchAll(RE_F)) {
      const dw = m[1] ? DOWS[m[1].toLowerCase()] : undefined;
      if (dw === undefined && !m[3]) continue; // un número suelto no es una fecha
      out.push({ ini: m.index, fin: m.index + m[0].length, raw: m[0], dow: dw, dia: Number(m[2]), mes: m[3] ? MES_TXT.indexOf(m[3].toLowerCase()) + 1 : 0, anio: m[4] ? Number(m[4]) : 0 });
    }
    for (let k = out.length - 1; k >= 0; k--) {
      const x = out[k];
      if (x.mes) continue;
      const sig = out.slice(k + 1).find((y) => y.mes); // «jue 25 / vie 26-mar» · «mié 10, jue 11, mar 16 y mié 17-mar» · «lun 21 → lun 28-dic»
      if (!sig) continue;
      x.mes = sig.mes; x.anio = sig.anio;
      if (x.dia > sig.dia) { x.mes = sig.mes === 1 ? 12 : sig.mes - 1; if (sig.mes === 1 && x.anio) x.anio -= 1; }
    }
    for (const x of out) {
      if (!x.mes) continue;
      const mmdd = `${String(x.mes).padStart(2, '0')}-${String(x.dia).padStart(2, '0')}`;
      x.iso = x.anio ? `${x.anio}-${mmdd}` : [y0 - 1, y0, y0 + 1].map((y) => `${y}-${mmdd}`).find((f) => f >= desde90);
      if (fromISO(x.iso).toISOString().slice(5, 10) !== mmdd) { x.invalida = true; continue; } // 30-feb, 31-abr…
    }
    return out;
  };
  const fTxt = (f) => `${WD[dow(f)].toLowerCase()} ${Number(f.slice(8, 10))}-${MES_TXT[Number(f.slice(5, 7)) - 1]}`;
  // fuentes de los hechos
  const FIN_SYN = (fs.readFileSync(path.join(__dirname, 'gen_synapse_plan.js'), 'utf8').match(/const FIN_PLAN = '(\d{4}-\d{2}-\d{2})'/) || [])[1];
  if (!FIN_SYN) throw new Error('v7.00 · control de fechas: no encuentro «const FIN_PLAN = \'YYYY-MM-DD\'» en gen_synapse_plan.js');
  const NBME = new Map();
  {
    const f = path.join(ROOT, 'src/lib/usmleStep1Daily.ts');
    const txt = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    for (const m of txt.matchAll(/fecha:"(\d{4}-\d{2}-\d{2})",fase:"[^"]*",tipo:"hito",[^{}]*?sub:"🎯 NBME (\d+)/g)) { if (!NBME.has(m[2])) NBME.set(m[2], []); NBME.get(m[2]).push(m[1]); }
    if (!NBME.size) throw new Error('v7.00 · control de fechas: src/lib/usmleStep1Daily.ts sin hitos «🎯 NBME <n>» (¿cambió el formato?)');
  }
  const SIM_HORA = new Map(); const DRESS = new Set();
  {
    const f = path.join(__dirname, '_encaps_intensivo_2027.sql');
    for (const l of (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '').split('\n')) {
      const m = l.match(/^\('ENCAPS',\d+,'(\d{4}-\d{2}-\d{2})','[^']*','(\w+)'/);
      if (!m) continue;
      if (m[2] === 'sim100') SIM_HORA.set(m[1], (l.match(/"sim":\{[^{}]*?"hora":"(\d\d:\d\d)"/) || [])[1] || '');
      if (m[2] === 'dress_rehearsal') DRESS.add(m[1]);
    }
    if (!SIM_HORA.size || !DRESS.size) throw new Error('v7.00 · control de fechas: _encaps_intensivo_2027.sql sin filas sim100 / dress_rehearsal (¿cambió el formato?)');
  }
  const F6c = require('./gen_fechas_v6').cargarFechasV6();
  const lunesD1c = (() => { const w = dow(F6c.f1.inicio); return addDays(F6c.f1.inicio, w === 0 ? -6 : 1 - w); })();
  // tramos PROTEGIDOS (días seguidos de _fechas_v6.json › protegidos): vie 12 → lun 15-mar · sáb 18 → lun 20-dic-2027
  const PROT_C = [...new Set(F6c.protegidos.map((x) => x.fecha))].sort();
  const tramosProt = PROT_C.reduce((acc, f) => { const u = acc[acc.length - 1]; if (u && addDays(u[1], 1) === f) u[1] = f; else acc.push([f, f]); return acc; }, []);
  const tramoProt = (a, b) => tramosProt.some(([x, y]) => x === a && y === b);
  const TODAS = [...semanas, ...taperSemanas];
  const diasDe = (s) => dias.filter((x) => x.semana === s).map((x) => x.fecha);
  const TAPER_INI = taperSemanas[0].ini;
  const sabTrasFin = (() => { let f = addDays(finStep1, 1); while (dow(f) !== 6) f = addDays(f, 1); return f; })();
  const FUERA_OK = new Set([FIN_SYN, sabTrasFin, ...taperSemanas.flatMap((w) => [w.ship, w.pcSab, w.shipNominal]).filter(Boolean)]);
  // la fecha que abre el grupo k de un match (misma lectura que fechasDe: con su mes deducido)
  const enG = (fx, m, k) => { const p = m.indices[k][0]; return fx.find((x) => x.ini <= p && p < x.fin); };
  const RX = (src) => new RegExp(src, 'giud');
  const igual = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  function revisar(donde, txt, ctx) {
    const fx = fechasDe(txt);
    const mal = (x, porque) => errs.push(`${donde}: «${x ? x.raw : '?'}» ${porque}`);
    // (1) día de la semana
    for (const x of fx) {
      if (x.invalida) mal(x, 'no es una fecha válida');
      else if (x.iso && x.dow !== undefined && x.dow !== dow(x.iso)) mal(x, `→ ${x.iso} es ${WD[dow(x.iso)].toLowerCase()}, no ${x.raw.split(/[\s,]/)[0].toLowerCase()}`);
    }
    const wDe = (s) => TODAS.find((w) => w.s === s);
    const ancla = (src, k, ok, que) => { for (const m of txt.matchAll(RX(src))) { const x = enG(fx, m, k); if (x && x.iso && !ok(x.iso, m)) mal(x, `${que(m)}`); } };
    // (6a) rangos «S<n> a → b» (_meta.taper_regla y cabecera vigente de _meta.descripcion)
    if (ctx.rangos) {
      for (const m of txt.matchAll(RX(`(?<![\\p{L}\\d-])S(\\d+)\\s+(${F_SRC})\\s*→\\s*(${F_SRC})`))) {
        const w = wDe(Number(m[1])), a = enG(fx, m, 2), b = enG(fx, m, 3);
        if (w && a && b && (a.iso !== w.ini || b.iso !== w.fin)) errs.push(`${donde}: «S${w.s} ${a.raw} → ${b.raw}» pero S${w.s} = ${fTxt(w.ini)} → ${fTxt(w.fin)}`);
      }
      for (const m of txt.matchAll(RX(`taper S13-S20 (${F_SRC})\\s*→\\s*(${F_SRC})`))) {
        const a = enG(fx, m, 1), b = enG(fx, m, 2);
        if (a && b && (a.iso !== TAPER_INI || b.iso !== finStep1)) errs.push(`${donde}: «taper S13-S20 ${a.raw} → ${b.raw}» pero el taper = ${fTxt(TAPER_INI)} → ${fTxt(finStep1)}`);
      }
    }
    if (!ctx.taper) return;
    // (2) sin mes / fuera del rango real del taper
    const d1 = [...txt.matchAll(RX(`S1 = semana del (${F_SRC})`))].map((m) => enG(fx, m, 1)).filter(Boolean);
    for (const x of d1) if (x.iso !== lunesD1c) mal(x, `: «S1 = semana del …» es el lunes del D1 (${fTxt(lunesD1c)})`);
    for (const x of fx) {
      if (!x.iso) { if (!x.invalida) mal(x, 'sin mes deducible: escribir el mes («<dow> <d>-<mes>»)'); continue; }
      if (d1.includes(x) || !ctx.rango) continue;
      if ((x.iso < TAPER_INI || x.iso > ctx.rango) && !FUERA_OK.has(x.iso)) mal(x, `→ ${x.iso} fuera del taper real (${fTxt(TAPER_INI)} → ${fTxt(ctx.rango)}) y no es un domingo de PC del taper, el cierre del SYNAPSE (${fTxt(FIN_SYN)}) ni la revisión del ${fTxt(sabTrasFin)}`);
    }
    // (3) la PRIMERA «(<fecha>» de un PASO (o la fecha con la que empieza) = el día de ese paso («hoy»); no cuenta el paréntesis de un ancla de (5)
    //   («fin del vibecoding (lun 19-abr)», «cierre del SYNAPSE (vie 23-abr)», «NBME 26 (…)»), que se comprueba allí
    if (ctx.hoy) {
      const m = [...txt.matchAll(RX(`(?:^|\\()\\s*(${F_SRC})`))].find((y) => !/(?:vibecoding|del plan|SYNAPSE|NBME\s+\d+)\s*$/u.test(txt.slice(0, y.index)));
      const x = m && enG(fx, m, 1);
      if (x && x.iso && x.iso !== ctx.hoy) mal(x, `abre el paso de S${ctx.s} k${ctx.k} («hoy») y ese paso es el ${fTxt(ctx.hoy)}`);
    }
    // (4) listas de días de una entrada
    for (const m of txt.matchAll(RX('el bloque S(\\d+) = ([^—:;()]*)'))) {
      const s = Number(m[1]), [a, b] = m.indices[2], got = [...new Set(fx.filter((x) => x.ini >= a && x.ini < b).map((x) => x.iso))].sort();
      if (!igual(got, diasDe(s))) errs.push(`${donde}: «el bloque S${s} = ${m[2].trim()}» pero S${s} = ${diasDe(s).map(fTxt).join(', ')}`);
    }
    for (const m of txt.matchAll(RX('(últimos )?días (?:hábiles|del plan) \\(([^()]*)\\)'))) {
      const [a, b] = m.indices[2], got = [...new Set(fx.filter((x) => x.ini >= a && x.ini < b).map((x) => x.iso))].sort();
      if (!got.length) continue;
      const exp = m[1] ? dias.slice(-got.length).map((x) => x.fecha) : diasDe(ctx.s);
      if (!igual(got, exp)) errs.push(`${donde}: «${m[0].slice(0, 70)}…» cita ${got.map(fTxt).join(', ')} pero ${m[1] ? 'los últimos días del plan' : `S${ctx.s}`} = ${exp.map(fTxt).join(', ')}`);
    }
    // (5) anclas con su hecho
    const FIN_V = '(?:fin del vibecoding|último día del (?:plan|vibecoding))';
    ancla(`${FIN_V}\\s*(?:=\\s*|\\(\\s*)?(${F_SRC})`, 1, (f) => f === finStep1, () => `: el último día del vibecoding es el ${fTxt(finStep1)}`);
    ancla(`(${F_SRC}),?\\s+(?:el\\s+)?${FIN_V}`, 1, (f) => f === finStep1, () => `: el último día del vibecoding es el ${fTxt(finStep1)}`);
    if (ctx.s) ancla(`(${F_SRC}),\\s+último paso(?: de este bloque)?`, 1, (f) => f === diasDe(ctx.s).slice(-1)[0], () => `: el último paso de S${ctx.s} es el ${fTxt(diasDe(ctx.s).slice(-1)[0])}`);
    ancla(`SYNAPSE[^.;·()]{0,40}?(?:cierra el|hasta el)\\s+(${F_SRC})`, 1, (f) => f === FIN_SYN, () => `: el SYNAPSE cierra el ${fTxt(FIN_SYN)} (FIN_PLAN)`);
    ancla(`SYNAPSE\\s*\\((?:hasta el\\s+)?(${F_SRC})`, 1, (f) => f === FIN_SYN, () => `: el SYNAPSE cierra el ${fTxt(FIN_SYN)} (FIN_PLAN)`);
    ancla(`(${F_SRC})[:,]?\\s+(?:—\\s*)?último día con SYNAPSE`, 1, (f) => f === FIN_SYN, () => `: el último día con SYNAPSE es el ${fTxt(FIN_SYN)}`);
    const okNBME = (nk) => (f, m) => (NBME.get(m[nk]) || []).includes(f);
    const queNBME = (nk) => (m) => `: el NBME ${m[nk]} del Step 1 es el ${(NBME.get(m[nk]) || []).map(fTxt).join(' / ') || '— (no está en usmleStep1Daily.ts)'}`;
    ancla(`(${F_SRC})[:,]?\\s+(?:—\\s*)?NBME\\s+(\\d+)`, 1, okNBME(2), queNBME(2));
    ancla(`(${F_SRC}),\\s+día del NBME\\s+(\\d+)`, 1, okNBME(2), queNBME(2));
    ancla(`NBME\\s+(\\d+)\\s+(?:del|el|es el)\\s+(${F_SRC})`, 2, okNBME(1), queNBME(1));
    ancla(`NBME\\s+(\\d+)\\s+del Step 1\\s*\\(\\s*(${F_SRC})`, 2, okNBME(1), queNBME(1)); // rev. adversarial: «NBME 29 del Step 1 (mié 17-mar, …)» (objetivo v6 de S18) pasaba
    const simTxt = () => `: los SIM 100Q de la intensiva ENCAPS son ${[...SIM_HORA].map(([f, h]) => `${fTxt(f)} ${h}`).join(' · ')}`;
    ancla(`(${F_SRC})\\s*(?:[=:,]\\s*)?[^·;()—]{0,30}?\\bSIM\\b(?:(?: 100Q)? de las (\\d\\d:\\d\\d))?`, 1, (f, m) => SIM_HORA.has(f) && (!m[2] || SIM_HORA.get(f) === m[2]), simTxt);
    for (const m of txt.matchAll(RX(`\\bSIM(?: 100Q)? de las (\\d\\d:\\d\\d) ([^·;()—]*)`))) {
      const [a, b] = m.indices[2];
      for (const x of fx.filter((y) => y.ini >= a && y.ini < b)) if (x.iso && SIM_HORA.get(x.iso) !== m[1]) mal(x, simTxt());
    }
    const dressTxt = () => `: el dress rehearsal del ENCAPS es el ${[...DRESS].map(fTxt).join(' / ')}`;
    ancla(`(${F_SRC}):?\\s*—?\\s*(?:D-2,?\\s+)?(?:ENCAPS,?\\s+)?dress rehearsal`, 1, (f) => DRESS.has(f), dressTxt);
    ancla(`dress rehearsal del (${F_SRC})`, 1, (f) => DRESS.has(f), dressTxt);
    // rev. adversarial (28-nov): «revisión semanal del sáb 10-abr» (la de la v6, la que cita la cabecera de este bloque) y los PROTEGIDOS / el ENCAPS pasaban
    //   sin ancla: «se decide en la revisión semanal del <f>» = 1.er sábado tras el 95.º hábil · «<a> → <b> (son) PROTEGIDOS» / «PROTEGIDOS <a> → <b>» = un
    //   tramo ENTERO de _fechas_v6.json › protegidos · «ENCAPS el | del <f>» / «<f>, es el (examen) ENCAPS» = encaps.examen
    ancla(`se decide en la revisión semanal del (${F_SRC})`, 1, (f) => f === sabTrasFin, () => `: la revisión semanal tras el último día del vibecoding (${fTxt(finStep1)}) es la del ${fTxt(sabTrasFin)}`);
    for (const src of [`(${F_SRC})\\s*→\\s*(${F_SRC})\\s+(?:son\\s+)?PROTEGIDOS`, `PROTEGIDOS\\s+(${F_SRC})\\s*→\\s*(${F_SRC})`]) for (const m of txt.matchAll(RX(src))) {
      const a = enG(fx, m, 1), b = enG(fx, m, 2);
      if (a && b && a.iso && b.iso && !tramoProt(a.iso, b.iso)) errs.push(`${donde}: «${a.raw} → ${b.raw}» PROTEGIDOS, pero los tramos PROTEGIDOS son ${tramosProt.map(([x, y]) => `${fTxt(x)} → ${fTxt(y)}`).join(' · ')}`);
    }
    const encTxt = () => `: el examen ENCAPS es el ${fTxt(F6c.encaps.examen)} (_fechas_v6.json)`;
    ancla(`ENCAPS (?:el|del)\\s+(${F_SRC})`, 1, (f) => f === F6c.encaps.examen, encTxt);
    ancla(`(${F_SRC}),?\\s+es el (?:examen )?ENCAPS`, 1, (f) => f === F6c.encaps.examen, encTxt);
    // (6b) domingos del ship y «S<n> cierra el …»
    if (ctx.ship) {
      const w = wDe(ctx.s);
      ancla(`^Domingo (${F_SRC}) PC`, 1, (f) => f === w.pcSab, () => `: el PC de S${ctx.s} es el ${w.pcSab ? fTxt(w.pcSab) : '— (sin PC)'}`);
      ancla(`nada \\((${F_SRC})`, 1, (f) => f === w.pcSab, () => `: el PC de S${ctx.s} es el ${w.pcSab ? fTxt(w.pcSab) : '— (sin PC)'}`);
      ancla(`su domingo,?\\s*\\(?(${F_SRC})`, 1, (f) => f === sabadoShip(w.fin), () => `: el domingo tras el último día de S${ctx.s} es el ${fTxt(sabadoShip(w.fin))}`);
      ancla(`PC (?:opcional )?de S(\\d+) \\((${F_SRC})\\)`, 2, (f, m) => { const v = wDe(Number(m[1])); return !!v && f === v.pcSab; }, (m) => { const v = wDe(Number(m[1])); return `: el PC de S${m[1]} es el ${v && v.pcSab ? fTxt(v.pcSab) : '— (sin PC)'}`; });
    }
    ancla(`(?<![\\p{L}\\d-])S(\\d+) cierra el (${F_SRC})`, 2, (f, m) => { const v = wDe(Number(m[1])); return !!v && f === v.fin; }, (m) => { const v = wDe(Number(m[1])); return `: S${m[1]} cierra el ${v ? fTxt(v.fin) : '?'}`; });
  }
  for (const p of P) for (const [k, v] of Object.entries(p)) {
    if (typeof v === 'string') revisar(`S${p.s}.${k}`, v, {});
    else if (Array.isArray(v)) v.forEach((x, i) => typeof x === 'string' && revisar(`S${p.s}.${k}[${i}]`, x, {}));
  }
  for (const t of T) {
    const w = taperSemanas.find((x) => x.s === t.s);
    const ds = dias.filter((x) => x.semana === t.s);
    revisar(`S${t.s}.semana_step1`, t.semana_step1, { taper: true, s: t.s, rango: finStep1 });
    revisar(`S${t.s}.objetivo`, t.objetivo, { taper: true, s: t.s, rango: finStep1 });
    t.pasos.forEach((x, i) => revisar(`S${t.s}.pasos[${i}] (${fTxt(ds[i].fecha)})`, x, { taper: true, s: t.s, k: i + 1, hoy: ds[i].fecha, rango: finStep1 }));
    revisar(`S${t.s}.ship`, t.ship, { taper: true, s: t.s, ship: true, rango: [w.ship, w.pcSab, finStep1].filter(Boolean).sort().pop() });
  }
  revisar('_meta.taper_regla', CAT._meta.taper_regla, { taper: true, rangos: true });
  revisar('_meta.deload', CAT._meta.deload, {});
  revisar('_meta.descripcion (cabecera vigente)', String(CAT._meta.descripcion).split(' — Historial anterior')[0], { rangos: true });
  if (errs.length) throw new Error(`v7.00 · fechas escritas en DATA/SYNAPSE/vibecoding_proyectos.json que no casan con el plan calculado (${errs.length}):\n  ` + errs.join('\n  '));
}

// ─── ship log (verify_vibecoding.js) → horneado en el TS ───
let SHIP_LOG = [];
try {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA/SYNAPSE/_vibecoding_ship.json'), 'utf8'));
  SHIP_LOG = (j.entradas || []).map((e) => ({ s: Number(e.s) || 0, id: String(e.id || ''), fecha: String(e.fecha || ''), hora: String(e.hora || ''), criterios_ok: Number(e.criterios_ok) || 0, total: Number(e.total) || 0, shipped: !!e.shipped, resumen: String(e.resumen || '') }));
} catch { /* aún sin verify: log vacío */ }

// ─── emitir TypeScript ───
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
const arrTs = (a) => '[' + a.map((x) => `"${esc(x)}"`).join(',') + ']';
const docsTs = (docs) => '[' + docs.map((x) => `{label:"${esc(x.label)}",url:"${esc(x.url)}"}`).join(',') + ']';
const verTs = (v) => '[' + v.map((x) => `{tipo:"${x.tipo}",resumen:"${esc(x.tipo === 'git' ? `commit ${x.grep} en ${x.repo}` : x.tipo === 'test' ? `${x.cmd}${x.expect ? ' → ' + x.expect : ''}` : x.tipo === 'url' ? x.url : x.tipo === 'supabase' ? `tabla ${x.tabla}${x.min_filas ? ' ≥' + x.min_filas + ' filas' : ''}` : x.tipo === 'fichero' ? x.path : x.como || 'manual')}"}`).join(',') + ']';
const proyTs = (p) => {
  const w = semanas.find((x) => x.s === p.s);
  return `{s:${p.s},id:"${esc(p.id)}",nombre:"${esc(p.nombre)}",rotacion:"${p.rotacion}",deload:${!!p.deload},ini:"${w.ini}",fin:"${w.fin}",ship:"${w.ship}",pcSab:"${w.pcSab}",sirveA:"${esc(p.sirveA)}",objetivo:"${esc(p.objetivo)}",entregable:"${esc(p.entregable)}",aceptacion:${arrTs(p.aceptacion)},verificacion:${verTs(p.verificacion)},repo:"${esc(p.repo)}",repoGit:"${esc(p.repo_git)}",docs:${docsTs(p.docs)},pasos:${arrTs(p.pasos)},shipTxt:"${esc(p.ship)}"}`;
};
const taperTs = (t) => {
  const w = taperSemanas.find((x) => x.s === t.s);
  return `{s:${t.s},id:"${esc(t.id)}",nombre:"${esc(t.nombre)}",tipo:"${t.tipo}",ini:"${w.ini}",fin:"${w.fin}",ship:"${w.ship}",pcSab:"${w.pcSab}",minDia:${t.minDia},semanaStep1:"${esc(semanaStep1Txt(t))}",objetivo:"${esc(t.objetivo)}",sensores:${arrTs(t.sensores || [])},pasos:${arrTs(t.pasos)},shipTxt:"${esc(t.ship)}"}`;
};
const diaTs = (x) => `{d:${x.d},fecha:"${x.fecha}",wd:"${x.wd}",semana:${x.semana},proyecto:"${x.proyecto}",k:${x.k},tipo:"${x.tipo}",min:${x.min},deload:${x.deload},paso:"${esc(x.paso)}"}`;
const shipTs = (e) => `{s:${e.s},id:"${esc(e.id)}",fecha:"${e.fecha}",hora:"${esc(e.hora)}",criterios_ok:${e.criterios_ok},total:${e.total},shipped:${e.shipped},resumen:"${esc(e.resumen)}"}`;

const nP = dias.filter((x) => x.semana <= 12).length;
// remate v6.10w (revisión textos · journal del S7): un proyecto que EMPIEZA en un fin de semana (corrida_s1: el S7 abre con 15′ el sáb 2-ene y sigue lun 4 → mié 6)
//   se anota entero en la semana ISO de sus días L-V (2027-W01), no la 1.ª parte en la del sábado (2026-W53, la del S6) y el resto en otra
{
  const V6j = require('./gen_fechas_v6'), F6j = V6j.cargarFechasV6();
  const isoW = (f) => { const d = new Date(f + 'T12:00:00Z'); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3); const fy = new Date(Date.UTC(d.getUTCFullYear(), 0, 4)); const w = 1 + Math.round(((d.getTime() - fy.getTime()) / 86400000 - 3 + ((fy.getUTCDay() + 6) % 7)) / 7); return d.getUTCFullYear() + '-W' + String(w).padStart(2, '0'); };
  for (const s of [...new Set(dias.map((x) => x.semana))]) {
    const reales = dias.filter((x) => x.semana === s).map((x) => V6j.fechaRealDe(x.fecha, F6j, 'vibecoding')).sort();
    const w0 = new Date(reales[0] + 'T12:00:00Z').getUTCDay(), lv = reales.find((r) => { const w = new Date(r + 'T12:00:00Z').getUTCDay(); return w >= 1 && w <= 5; });
    if ((w0 === 0 || w0 === 6) && lv && isoW(lv) !== isoW(reales[0]) && JOURNAL_SEM[s] === undefined) JOURNAL_SEM[s] = isoW(lv);
  }
}
const ts = `/**
 * vibecodingPlan.ts — Motor día-a-día del VIBECODING 04:15-05:00 (L-V) · 12 proyectos S1-S12 (${nP} días hábiles,
 * ${dias[0].fecha} → ${finS12}; DOMINGO = SHIP, flexible, 2 h —v6.07; hasta v6.06 el sábado 15:00-17:00—) + taper S13-S20 (${dias[nP].fecha} → ${dias[dias.length - 1].fecha}:
 * S13-S16 mantenimiento ≤15'/día con flag deload · S17-S20 deload total = journal 5' + audio · S20 = cierre del plan).
 * ${dias.length} días hábiles en total. v6.00 (6-oct-2026): el taper S13-S20 es «por el ENCAPS» (intensiva lun 4-ene → dom 14-mar-2027
 * PROVISIONAL; el Step 1 está en pausa del 31-dic al 15-mar y su examen es el lun 27-sep-2027) — solo texto, mismas fechas. Hasta v5.20
 * los 95 días coincidían con el D# del Step 1; desde la v6 el d del vibecoding ya NO es el D del Step 1.
 * v6.07 (8-nov-2026): el SHIP / PC es el DOMINGO (flexible, 2 h; el sábado 15:00-17:00 es la clase EN VIVO de Theomed) → \`ship\` y \`pcSab\` (nombre
 * histórico) son domingos y vibePCDomingo(fecha) da los bloques PC de ese domingo (vibePCSabado = alias deprecado, mismo resultado; pásale el domingo).
 * v6.01 (10-oct-2026): pcSab = sábado del PC en el SYNAPSE (= ship; en v6.06 S16 → sáb 27-feb (S15 y S16 cierran el sáb 20-feb; ship = pcSab), S19 sáb 20-mar y S20 sáb 27-mar —los dos después del SYNAPSE, sin PC— · en v6.05 S16 → sáb 20-feb (S15 y S16 cierran el sáb 13-feb; v6.05 fix: su ship también = sáb 20-feb, y S20 → pcSab '' = SIN PC: su sábado 13-mar es PROTEGIDO) · en v6.03 ninguno se desplaza —S20 no va al sáb 13-mar, PROTEGIDO— · S16 → sáb 13-feb en v6.02 · sáb 6-feb en v6.01) y vibePCSabado() = bloques PC del SYNAPSE de ese
 * sábado (SHIP · avance · taper, mismo orden): la card del vibecoding resuelve el sábado con ella y el L-V con la entrada del día.
 * GENERADO por DATA/_scripts/gen_vibecoding_plan.js desde DATA/SYNAPSE/vibecoding_proyectos.json.
 * NO editar a mano — regenerar: node DATA/_scripts/gen_vibecoding_plan.js YYYY-MM-DD
 *
 * Filosofía (CURSO_IA_04H_31AGO.md): builder, no estudiante. Cada semana termina 1 proyecto REAL con
 * entregable verificable y criterio de aceptación MECÁNICO — 'shipped' lo decide
 * node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js <n> (→ DATA/SYNAPSE/_vibecoding_ship.json, horneado aquí en VIBE_SHIP_LOG
 * y leído en vivo desde localStorage 'jmd-vibe-ship'); el ✓ manual (PlanKey 'vibecoding') solo cuenta días.
 * Ciclo diario: 5' objetivo → 35' construir → 5' commit + journal (D:/synapse-journal, node DATA/_scripts/journal_hoy.js).
 * FRENO 04:55: commit SELECTIVO de los ficheros del proyecto (nunca git add . ni git stash global) o, sin código, nota de estado; 05:00 Anki sin excepción; si el día se recorta pierde el proyecto, nunca el Anki.
 * Semana DELOAD del vibecoding: flag \`deload\` en ${P.filter((p) => p.deload).map((p) => { const w = semanas.find((x) => x.s === p.s); return `S${p.s} (${rangoTxt(w.ini, w.fin)})`; }).join(' · ') || '—'}, carga 50% (2 días de 45' + 3 de 15'),
 * fechas intactas. El flag sigue en S7 por el orden v5.10-b, sin mover contenido ni minutos (precedente v6.01; en v6.08 la semana post-NBME 25 —lun 14-dic— es S5 EXACTA
 * y S7 toca 2 de sus 5 días en la del lun 28-dic · en v6.06 —como en v6.05— la semana post-NBME 26 era S6 EXACTA y S7 no la tocaba —v6.03: S7 solapaba 3 de sus 5 días—).
 * Las semanas deload del Step 1 las fija homeBriefing.DELOAD_SEMANAS (v6.08 = v6.07: lun 14-dic y lun 28-dic · v6.06: lun 7-dic y lun 28-dic · v6.05 = v6.03: lun 30-nov y lun 28-dic).
 */
import { fechaRealDe } from './fechasV6'; // v6.10w: la semana del journal sale del día REAL
export type VibeRotacion = 'yocpmd' | 'preguntas' | 'bots' | 'contenido';
export type VibeTipo = 'definir' | 'construir' | 'verificar' | 'ship-prep' | 'sensores' | 'mejora' | 'lectura' | 'retro' | 'journal';
export type VibeVerifTipo = 'git' | 'test' | 'url' | 'supabase' | 'fichero' | 'manual';
export interface VibeDoc { label: string; url: string }
export interface VibeVerificacion { tipo: VibeVerifTipo; resumen: string }
export interface VibeProyecto {
  s: number; id: string; nombre: string; rotacion: VibeRotacion; deload: boolean;
  ini: string; fin: string; ship: string;            // L-V del proyecto + DOMINGO de SHIP (v6.07; hasta v6.06 el sábado del PC SYNAPSE)
  pcSab: string;                                      // v6.01: día de su PC en el SYNAPSE (= ship en S1-S12) · v6.07: es el DOMINGO (nombre histórico)
  sirveA: string; objetivo: string; entregable: string; aceptacion: string[]; verificacion: VibeVerificacion[];
  repo: string; repoGit: string; docs: VibeDoc[]; pasos: string[]; shipTxt: string;
}
export interface VibeTaper {
  s: number; id: string; nombre: string; tipo: 'mantenimiento' | 'deload';
  ini: string; fin: string; ship: string; minDia: number; semanaStep1: string; objetivo: string;
  sensores: string[]; pasos: string[]; shipTxt: string;
  pcSab: string;                                      // v6.01: día de su PC opcional en el SYNAPSE (v6.07: DOMINGO; nombre histórico) (= ship, o el siguiente si la anterior cierra el mismo y no es día protegido: v6.06 S16 → sáb 27-feb y S20 → sáb 27-mar (fuera del SYNAPSE) · v6.05 S16 → sáb 20-feb · v6.03 ninguno · S16 → sáb 13-feb en v6.02 · sáb 6-feb en v6.01) · v6.05 (fix): '' = SIN PC (su sábado es PROTEGIDO: S20 → sáb 13-mar) y ship = pcSab cuando se desplaza (S16)
}
/** v6.01: un bloque PC del SYNAPSE (vibePCDomingo; hasta v6.06 en sábado). 'ship' = SHIP del proyecto · 'avance' = el proyecto aún no terminó · 'taper' = PC opcional. */
export interface VibePCSabado { tipo: 'ship' | 'avance' | 'taper'; s: number; proyecto?: VibeProyecto; taper?: VibeTaper }
/** v6.07: mismo tipo con el nombre del día vigente (el PC va el DOMINGO). */
export type VibePCDomingo = VibePCSabado;
export interface DiaVibe {
  d: number; fecha: string; wd: string; semana: number; proyecto: string; k: number;
  tipo: VibeTipo; min: number; deload: boolean; paso: string;
}
/** Resultado de node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js <s> (una entrada por ejecución; s=0 = --sensores). */
export interface VibeShipEntry { s: number; id: string; fecha: string; hora: string; criterios_ok: number; total: number; shipped: boolean; resumen: string }

export const VIBE_META = {
  inicio: '${dias[0].fecha}', fin: '${finS12}', finTaper: '${dias[dias.length - 1].fecha}', totalDias: ${dias.length}, diasProyectos: ${nP}, semanas: 20, proyectos: 12,
  franja: "04:15–05:00 L-V (45') · DOMINGO = SHIP del proyecto (2 h, flexible, sin hora fija) + Feynman (10', opcional) · S13-S16 ≤15'/día · S17-S20 journal 5'",
  /** v6.07: día de la semana del SHIP (0 = domingo; hasta v6.06 era el sábado 15:00-17:00, hoy clase EN VIVO de Theomed). */
  diaShip: ${DOW_SHIP},
  ciclo: "5' objetivo → 35' construir con Claude Code → 5' commit + journal (D:/synapse-journal)",
  freno: "04:55 commit selectivo o nota de estado (nunca git stash) · 05:00 Anki sin excepción · si el día se recorta pierde el proyecto, nunca el Anki",
  freno0455: '04:55', ankiInicio: '05:00',
  commit: "[S<n>] … en el repo declarado (verify_vibecoding.js hace git log --grep)",
  journalRoot: 'D:/synapse-journal',
  shipKey: 'jmd-vibe-ship',
  rotacion: { yocpmd: 'Automatización YoCPMD', preguntas: 'Pipeline de preguntas ENCAPS/USMLE/MIR', bots: 'Bots CRM Pulso / LIVIANO', contenido: 'Contenido IA para las marcas' },
} as const;

/** v6.10 · BASE CERO (mié 18-nov-2026 · orden de Joseph «todos partimos de cero»; DATA/SYNAPSE/METODO_BASE_CERO.md): las 3 fases PRIMM del vibecoding
 *  (vibecoding_proyectos.json › _meta.fases_base_cero): 1 guiado (predice → corre → investiga, S1-S3) · 2 modificar (S4-S6) · 3 crear (S7-S12). desde = 1.er
 *  hábil de su primer proyecto · hasta = SHIP de su último proyecto (= el gate: verify 4/4, evidencia real, nunca preguntas). Mismas fechas y horas. */
export interface VibeFaseBC { id: string; nombre: string; proyectos: number[]; desde: string; hasta: string; que: string; gate: string }
export const VIBE_FASES_BC: VibeFaseBC[] = ${JSON.stringify(FASES_BC)};
/** fase del PROYECTO de ese día L-V (los rangos se solapan: el SHIP de un proyecto es el domingo, con el siguiente ya en curso) */
export function vibeFaseBCDe(fechaISO: string): VibeFaseBC | undefined { const d = vibeDiaDe(fechaISO); return d ? VIBE_FASES_BC.find((f) => f.proyectos.includes(d.semana)) : undefined; }

export const VIBE_PROYECTOS: VibeProyecto[] = [
${P.map(proyTs).join(',\n')}
];

export const VIBE_TAPER: VibeTaper[] = [
${T.map(taperTs).join(',\n')}
];

export const VIBE_DIAS: DiaVibe[] = [
${dias.map(diaTs).join(',\n')}
];

/** Ship log horneado en la última regeneración (fuente: DATA/SYNAPSE/_vibecoding_ship.json). */
export const VIBE_SHIP_LOG: VibeShipEntry[] = [
${SHIP_LOG.map(shipTs).join(',\n')}
];

export const VIBE_TIPO_LABEL: Record<VibeTipo, string> = ${JSON.stringify(TIPO_LABEL)};
export const VIBE_ROTACION_ICON: Record<VibeRotacion, string> = { yocpmd: '⚙️', preguntas: '❓', bots: '🤖', contenido: '🎬' };

export function vibeDiaDe(fechaISO: string): DiaVibe | undefined { return VIBE_DIAS.find((x) => x.fecha === fechaISO); }
export function vibeProyectoDe(s: number): VibeProyecto | undefined { return VIBE_PROYECTOS.find((x) => x.s === s); }
export function vibeTaperDe(s: number): VibeTaper | undefined { return VIBE_TAPER.find((x) => x.s === s); }
/** v6.01 (10-oct-2026): bloque(s) PC del SYNAPSE de un sábado, con el MISMO orden y la MISMA regla que gen_synapse_plan.js
 *  (PC_DESPLAZADOS + bloquePC): 1.º las entradas del taper cuyo PC propio se desplazó a ese sábado (S16 → sáb 27-feb en v6.06 · S16 → sáb 20-feb en v6.05 · ninguna en v6.03 · S16 → sáb 13-feb en v6.02 —sáb 6-feb en v6.01—, porque
 *  S15 y S16 cierran la misma semana), luego la entrada que hace SHIP ese sábado (proyecto → 'ship' · taper → 'taper') y, si ninguna cierra
 *  ese sábado, la que está en curso (proyecto → 'avance': aún no terminó; v6.06: sáb 26-dic = avance de S8, que termina el lun 28-dic y hace SHIP el sáb 2-ene · v6.05: sáb 26-dic = avance de S9, que termina el lun 28-dic y hace SHIP el sáb 2-ene · v6.03: sáb 24-oct = avance de S1, que termina el mar 27-oct y hace SHIP el sáb 31-oct · sáb 26-dic = avance de S10 en v6.02 —S11 en v6.01—, que termina el lun 28-dic y hace SHIP
 *  el sáb 2-ene). El ÚLTIMO elemento es el principal (cabecera de la card). [] si no es sábado o cae fuera del plan.
 *  v6.06: igual (S16 ship = pcSab = sáb 27-feb). v6.05 (fix 24-oct): la regla lee SOLO pcSab (= ship desde el fix: S16 ship = pcSab = sáb 20-feb) → el sábado lleva todas las entradas con
 *  pcSab = ese sábado, en orden de S (las desplazadas antes que la que cierra); pcSab '' = SIN PC (S20: su sábado, 13-mar, es PROTEGIDO) y
 *  tampoco cuenta como «en curso». */
/** v6.06 (31-oct-2026): días PROTEGIDOS de _fechas_v6.json — sin PC (vibePCDomingo) aunque haya una entrada en curso. */
const VIBE_PROTEGIDOS = new Set<string>(${JSON.stringify([...PROTEGIDOS].sort())});
/** v6.09 (16-nov-2026): días SIN SESIÓN de _fechas_v6.json › corrida_s1 dentro del plan (dom 22-nov, viaje) — sin PC aunque haya una entrada en curso
 *  (el SHIP S1 es el dom 29-nov). */
const VIBE_SIN_SESION = new Set<string>(${JSON.stringify(SIN_SESION_VIBE)});
/** v6.07 (8-nov-2026): el PC del SYNAPSE (SHIP · avance · taper) es el DOMINGO (flexible, 2 h); [] en cualquier otro día. Misma regla que antes en sábado. */
export function vibePCDomingo(fechaISO: string): VibePCSabado[] {
  // v6.06 (31-oct-2026): un día PROTEGIDO no tiene PC (ni la entrada «en curso»; v6.07: el dom 14-mar = ENCAPS)
  if (diaSemanaISO(fechaISO) !== VIBE_META.diaShip || VIBE_PROTEGIDOS.has(fechaISO) || VIBE_SIN_SESION.has(fechaISO)) return []; // v6.09: + sin sesión (dom 22-nov)
  const todos: Array<VibeProyecto | VibeTaper> = [...VIBE_PROYECTOS, ...VIBE_TAPER];
  const delSab = todos.filter((x) => x.pcSab === fechaISO);
  const enCurso = delSab.length ? undefined : todos.find((x) => x.pcSab !== '' && x.ini <= fechaISO && fechaISO <= x.ship);
  return [...delSab, ...(enCurso ? [enCurso] : [])].map((x): VibePCSabado => {
    const tp = vibeTaperDe(x.s);
    return tp ? { tipo: 'taper', s: x.s, taper: tp } : { tipo: delSab.includes(x) ? 'ship' : 'avance', s: x.s, proyecto: vibeProyectoDe(x.s) };
  });
}
/** @deprecated v6.07: nombre histórico (el PC iba el sábado). Desde la v6.07 el PC es el DOMINGO: devuelve lo mismo que vibePCDomingo (pasar el domingo). */
export const vibePCSabado = vibePCDomingo;
/** Entrada del taper vigente para una fecha. v6.01 (10-oct-2026): L-V = la del DÍA (los bloques del taper ya no son lun → vie y las ventanas
 *  ini → ship+1 se solapan: el mié 17-feb es S16, no S15, en v6.06 · el mié 10-feb es S16, no S15, en v6.05 · el jue 11-feb es S17, no S16, en v6.03 · el jue 21-ene es S14, no S13, en v6.02 —jue 14-ene en v6.01—) · sábado = la del PC del SYNAPSE (vibePCSabado; undefined si ese sábado es el SHIP
 *  de un proyecto: S12 el sáb 30-ene en v6.06 · sáb 23-ene en v6.05 · sáb 16-ene en v6.03 y v6.02 —sáb 9-ene en v6.01—) · domingo/feriado = la del último hábil anterior, hasta el domingo tras su SHIP. undefined fuera del taper. */
export function vibeTaperEnFecha(fechaISO: string): VibeTaper | undefined {
  const pc = vibePCDomingo(fechaISO); // v6.07: el PC es el domingo
  if (pc.length) return pc[pc.length - 1].taper;
  const dia = vibeDiaDe(fechaISO);
  if (dia) return vibeTaperDe(dia.semana);
  const prev = [...VIBE_DIAS].reverse().find((x) => x.fecha < fechaISO);
  const t = prev ? vibeTaperDe(prev.semana) : undefined;
  return t && fechaISO <= (VIBE_META.diaShip === 0 ? t.ship : addDiasISO(t.ship, 1)) ? t : undefined; // v6.07: el SHIP ya es el domingo (hasta v6.06: sábado + 1)
}
/** Proyecto vigente para una fecha: el de su semana L-V, o (sáb/dom) el de la semana que acaba de cerrar.
 *  A partir del taper (S13+) devuelve undefined: usar vibeTaperEnFecha.
 *  v6.01 (10-oct-2026): en sábado manda el PC del SYNAPSE (vibePCSabado): el proyecto que hace SHIP o AVANZA ese día (v6.06: sáb 26-dic = AVANCE de S8, sáb 2-ene = SHIP de S8, sáb 30-ene = SHIP de S12 con el taper desde el jue 28-ene · v6.05: sáb 26-dic = AVANCE de S9, sáb 2-ene = SHIP de S9, sáb 23-ene = SHIP de S12 con el taper desde el jue 21-ene · v6.03: sáb 24-oct = AVANCE de S1, sáb 2-ene = SHIP de S10, sáb 16-ene = SHIP de S12 con el taper desde el lun 18-ene · v6.02: sáb 2-ene = SHIP de S10,
 *  sáb 16-ene = SHIP de S12 aunque el taper ya empezó el jue 14-ene · v6.01: sáb 2-ene = S11, sáb 9-ene = SHIP de S12 con el taper desde el jue 7-ene); undefined si ese sábado el PC es del taper. */
export function vibeProyectoEnFecha(fechaISO: string): VibeProyecto | undefined {
  const pc = vibePCDomingo(fechaISO); // v6.07: el PC es el domingo
  if (pc.length) return pc[pc.length - 1].proyecto;
  if (VIBE_TAPER.length && fechaISO >= VIBE_TAPER[0].ini) return undefined;
  const dia = vibeDiaDe(fechaISO);
  if (dia && dia.semana <= 12) return vibeProyectoDe(dia.semana);
  const prev = [...VIBE_DIAS].filter((x) => x.semana <= 12).reverse().find((x) => x.fecha < fechaISO);
  if (prev) return vibeProyectoDe(prev.semana);
  return VIBE_PROYECTOS[0];
}
/** Nº de proyectos con sus 5 días marcados ✓ (PlanKey 'vibecoding') — auto-reporte, NO es 'shipped'. */
export function vibeShipped(done: Set<number>): number {
  return VIBE_PROYECTOS.filter((p) => VIBE_DIAS.filter((x) => x.semana === p.s).every((x) => done.has(x.d))).length;
}
/** Ship log vivo: horneado + localStorage 'jmd-vibe-ship' (lo escribe el one-liner de verify_vibecoding.js). try/catch. */
export function vibeShipLogLeer(): VibeShipEntry[] {
  let extra: VibeShipEntry[] = [];
  try {
    const raw = (globalThis as any).localStorage?.getItem(VIBE_META.shipKey);
    if (raw) { const j = JSON.parse(raw); extra = Array.isArray(j) ? j : j && typeof j === 'object' ? [j] : []; }
  } catch { extra = []; }
  const all = [...VIBE_SHIP_LOG, ...extra].filter((e) => e && typeof e.s === 'number' && typeof e.fecha === 'string');
  const seen = new Set<string>();
  return all.filter((e) => { const k = e.s + '|' + e.fecha + '|' + e.hora; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
}
/** Último verify del proyecto s (undefined si nunca se corrió). */
export function vibeUltimoVerify(s: number, log: VibeShipEntry[] = vibeShipLogLeer()): VibeShipEntry | undefined {
  const xs = log.filter((e) => e.s === s);
  return xs.length ? xs[xs.length - 1] : undefined;
}
/** Nº de proyectos S1-S12 cuyo ÚLTIMO verify dio shipped=true (el KPI real de 'shipped'). */
export function vibeShippedVerificado(log: VibeShipEntry[] = vibeShipLogLeer()): number {
  return VIBE_PROYECTOS.filter((p) => { const u = vibeUltimoVerify(p.s, log); return !!u && u.shipped; }).length;
}
/** Semana ISO (YYYY-Www) de una fecha: nombre del fichero del journal (D:/synapse-journal/journal/<semana>.md). */
export function vibeSemanaISO(fechaISO: string): string {
  try {
    const d = new Date(fechaISO + 'T12:00:00Z');
    const day = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - day + 3);
    const fy = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
    const w = 1 + Math.round(((d.getTime() - fy.getTime()) / 86400000 - 3 + ((fy.getUTCDay() + 6) % 7)) / 7);
    return d.getUTCFullYear() + '-W' + String(w).padStart(2, '0');
  } catch { return fechaISO.slice(0, 4) + '-W00'; }
}
/** v6.10q (19-nov-2026): semana del journal de un PROYECTO que no va en la de cada fecha (gen_vibecoding_plan.js › JOURNAL_SEM; v7.03: ninguno). */
const VIBE_JOURNAL_SEMANA: Record<number, string> = ${JSON.stringify(JOURNAL_SEM)};
/** v6.10q: semana del journal (fichero <semana>.md) de una fecha del vibecoding — la de PLAN de un día L-V o el domingo del SHIP / Feynman: la de su
 *  proyecto si VIBE_JOURNAL_SEMANA la fija (v7.03: ninguno, cada paso en la semana de su día: S1 = 2026-W52 y 2026-W53); si no, su semana ISO (vibeSemanaISO, que sigue siendo la semana ISO pura). */
export function vibeJournalSemanaDe(fechaISO: string): string {
  const pc = vibePCDomingo(fechaISO);
  const s = vibeDiaDe(fechaISO)?.semana ?? (pc.length ? pc[pc.length - 1].s : undefined);
  // v6.10w: la semana ISO del DÍA REAL en que se hace (la de plan, si ese día no corre)
  return (s !== undefined ? VIBE_JOURNAL_SEMANA[s] : undefined) ?? vibeSemanaISO(fechaRealDe(fechaISO, 'vibecoding'));
}
/** Ruta del journal de la semana y su URL vscode:// (VS Code instalado en el PC de Joseph; en móvil no abre). v6.10q: semana = vibeJournalSemanaDe. */
export function vibeJournalPath(fechaISO: string): string { return VIBE_META.journalRoot + '/journal/' + vibeJournalSemanaDe(fechaISO) + '.md'; }
export function vibeJournalUrl(fechaISO: string): string { return 'vscode://file/' + vibeJournalPath(fechaISO); }
function addDiasISO(fechaISO: string, n: number): string {
  try { const d = new Date(fechaISO + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); } catch { return fechaISO; }
}
/** 0 = domingo … 6 = sábado (UTC a mediodía, igual que addDiasISO); NaN si la fecha no es válida. */
function diaSemanaISO(fechaISO: string): number { return new Date(fechaISO + 'T12:00:00Z').getUTCDay(); }
`;
const desactualizados = [];
/** v6.10 · fix 18-nov: escribe, o con --check compara (sin CR) y apunta el fichero si no está al día. */
function salida(rel, txt) {
  const f = path.join(ROOT, rel); const sinCR = (x) => x.split('\r\n').join('\n');
  if (!CHECK) { fs.writeFileSync(f, txt, 'utf8'); return; }
  if (!fs.existsSync(f) || sinCR(fs.readFileSync(f, 'utf8')) !== sinCR(txt)) desactualizados.push(rel);
}
salida('src/lib/vibecodingPlan.ts', ts);
console.log((CHECK ? '(check) ' : 'OK ') + 'src/lib/vibecodingPlan.ts ·', dias.length, 'días ·', dias[0].fecha, '→', finS12, '(S1-S12) + taper', dias[nP].fecha, '→', dias[dias.length - 1].fecha, '· ship log', SHIP_LOG.length, 'entradas');

// ─── emitir DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md ───
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmt = (s) => `${WD[dow(s)].toLowerCase()} ${s.slice(8, 10)}-${MES[Number(s.slice(5, 7)) - 1]}`;
const md = [];
md.push(`# 🧠 VIBECODING — 12 proyectos semanales (S1-S12 · ${fmt(dias[0].fecha)}${dias[0].fecha.slice(0, 4) !== finS12.slice(0, 4) ? ' ' + dias[0].fecha.slice(0, 4) : ''} → ${fmt(finS12)} ${finS12.slice(0, 4)}) + taper S13-S20 (${fmt(dias[nP].fecha)} → ${fmt(dias[dias.length - 1].fecha)} ${dias[dias.length - 1].fecha.slice(0, 4)})`);
md.push('');
md.push(`> GENERADO por \`DATA/_scripts/gen_vibecoding_plan.js ${START}\` desde \`DATA/SYNAPSE/vibecoding_proyectos.json\` (editar el JSON, no este .md). Franja **04:15–05:00 L-V (45')** · **DOMINGO = SHIP** del proyecto (PC SYNAPSE, 2 h, flexible, sin hora fija; v6.07 —hasta v6.06 el sábado 15:00-17:00, hoy clase EN VIVO de Theomed—) + Feynman del proyecto (10', opcional). Progreso real en la app: pestaña ⚡ run de SYNAPSE (PlanKey \`vibecoding\`, ✓ por día) y bloque 04:15 de MISIÓN DE HOY. **v5.10-b (12-sep-2026)**: catálogo RE-SECUENCIADO por riesgo para el Step 1 con lo ya construido por agentes (parser APEX v2.5.1 + test, usmleScores.ts, anki_telemetria.js v1, gen_revision_semanal.js v1, plan_checks.sql, verify_vibecoding.js, journal_hoy.js): cada proyecto COMPLETA o pone en producción algo real. ${dias.length} días L-V propios del plan (desde v6.00 el d del vibecoding YA NO es el D del Step 1; ⏸ v5.10-b: los mismos ${DIAS_STEP1} del Step 1, d == D#).`);
md.push('');
md.push('## Reglas (Palmerton aplicado a construir)');
md.push('');
md.push(`- ${CAT._meta.regla}`);
md.push(`- **FRENO 04:55**: ${CAT._meta.freno_0455}`);
md.push(`- **Commits**: ${CAT._meta.commit_convencion}`);
md.push(`- **Verificación mecánica**: ${CAT._meta.verificacion}`);
md.push('- **Definition of done** = los 4 criterios de aceptación del proyecto verificados por `verify_vibecoding.js` (commit hash / test verde / URL o tabla viva / fichero de salida). Sin eso, el PC del domingo se usa para cerrar; nada se arrastra a la semana siguiente.');
md.push('- **Rotación** (repite subiendo nivel): ' + Object.entries(CAT._meta.rotacion).map(([k, v]) => `\`${k}\` = ${v}`).join(' · '));
md.push(`- **Deload**: ${CAT._meta.deload}`);
if (FASES_BC.length) md.push(`- **Base cero (v6.10, fases PRIMM)**: ${CAT._meta.fases_base_cero.regla} ` + FASES_BC.map((f) => `**Fase ${f.id} · ${f.nombre}** (S${f.proyectos[0]}-S${f.proyectos[f.proyectos.length - 1]}, ${f.desde} → SHIP ${f.hasta}): ${f.que} Gate: ${f.gate}`).join(' · '));
md.push(`- **Taper S13-S20**: ${CAT._meta.taper_regla}`);
md.push('- **Cero inventos**: ' + CAT._meta.urls_verificadas + ' Lo que exija credenciales o decisión de Joseph está marcado "A VERIFICAR".');
md.push('- Cada día cierra con la entrada del journal (`node DATA/_scripts/journal_hoy.js` → `D:/synapse-journal/journal/<semana ISO>.md`: objetivo · qué construí · commit/URL · qué aprendí · % del código que entiendo · bloqueo). El domingo de SHIP se corre `verify` ANTES de marcar el proyecto como shipped.');
// v7.03 (chat VIBE): la semana ISO es la del DÍA → un proyecto que cruza de semana se anota en más de un fichero
{
  const V6j = require('./gen_fechas_v6'), F6j = V6j.cargarFechasV6();
  const isoW = (f) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 3); const fy = new Date(Date.UTC(d.getUTCFullYear(), 0, 4)); const w = 1 + Math.round(((d.getTime() - fy.getTime()) / 86400000 - 3 + ((fy.getUTCDay() + 6) % 7)) / 7); return d.getUTCFullYear() + '-W' + String(w).padStart(2, '0'); };
  const semDe = (f, s) => JOURNAL_SEM[s] ?? isoW(V6j.fechaRealDe(f, F6j, 'vibecoding'));
  const journalReparto = [...new Set(dias.filter((x) => x.semana <= 12).map((x) => x.semana))].map((s) => {
    const g = new Map(); for (const x of dias.filter((y) => y.semana === s)) { const w = semDe(x.fecha, s); if (!g.has(w)) g.set(w, []); g.get(w).push(x.k); }
    const ship = semDe(semanas.find((w) => w.s === s).ship, s); if (!g.has(ship)) g.set(ship, []);
    return `S${s}: ` + [...g].map(([w, ks]) => `${[ks.length > 1 ? `pasos ${ks[0]}-${ks[ks.length - 1]}` : ks.length ? `paso ${ks[0]}` : '', w === ship ? 'SHIP' : ''].filter(Boolean).join(' y ')} → ${w}.md`).join(' · ');
  });
  md.push(`- **Fichero del journal** = la semana ISO del DÍA (nunca «todo el proyecto en uno»): ${journalReparto.join(' | ')}.`);
}
md.push('');
md.push('## Calendario');
md.push('');
md.push('| S | Proyecto | Rotación | L-V | SHIP (dom PC) | Deload |');
md.push('|---|---|---|---|---|---|');
for (const p of P) { const w = semanas.find((x) => x.s === p.s); md.push(`| S${p.s} | ${p.nombre} | ${p.rotacion} | ${fmt(w.ini)} → ${fmt(w.fin)} | ${fmt(w.ship)} | ${p.deload ? '**sí (50%)**' : '—'} |`); }
for (const t of T) { const w = taperSemanas.find((x) => x.s === t.s); md.push(`| S${t.s} | ${t.nombre} | taper · ${t.tipo} | ${fmt(w.ini)} → ${fmt(w.fin)} (${t.minDia}'/día) | ${t.tipo === 'mantenimiento' && !w.pcSab ? 'sin PC (su domingo es PROTEGIDO; v7.00)' : t.tipo === 'mantenimiento' ? fmt(w.pcSab) + ' (opcional 30\')' + (w.pcCon ? ` — cierra la misma semana que S${w.pcCon} (SHIP ${fmt(w.shipNominal)}): su PC propio va ${w.pcSab === addDays(w.shipNominal, 7) ? 'el domingo siguiente' : 'el ' + fmt(w.pcSab) + ', el primer domingo no protegido (v6.08)'}` : '') : 'opcional / no'} | **sí (${t.tipo})** |`); }
md.push('');
for (const p of P) {
  const w = semanas.find((x) => x.s === p.s);
  const ds = dias.filter((x) => x.semana === p.s);
  md.push(`## S${p.s} · ${p.nombre}${p.deload ? ' · DELOAD' : ''}`);
  md.push('');
  md.push(`- **Semana**: ${fmt(w.ini)} → ${fmt(w.fin)} · **SHIP**: domingo ${fmt(w.ship)} (PC SYNAPSE, 2 h, flexible) · rotación \`${p.rotacion}\` · commits \`[S${p.s}] …\` en \`${p.repo_git}\``);
  md.push(`- **A quién sirve**: ${p.sirveA}`);
  md.push(`- **Objetivo**: ${p.objetivo}`);
  md.push(`- **Entregable verificable**: ${p.entregable}`);
  md.push(`- **Dónde**: ${p.repo}`);
  md.push(`- **Criterio de aceptación (definition of done)** — \`node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js ${p.s}\`:`);
  p.aceptacion.forEach((a, i) => { const v = p.verificacion[i]; md.push(`  - [ ] ${a} _(verify: ${v.tipo}${v.tipo === 'manual' ? ' — ' + v.como : ''})_`); });
  md.push('- **Docs (verificadas 5-sep-2026)**: ' + p.docs.map((x) => `[${x.label}](${x.url})`).join(' · '));
  // v5.19: la etiqueta del deload sale de los días reales con 15' (antes fija en «mar/jue», solo cierta con bloques lun→vie)
  const dl15 = ds.filter((x) => x.min === 15).map((x) => x.wd.toLowerCase());
  md.push('- **Pasos diarios (45\' cada uno' + (p.deload ? `; deload: ${dl15.join('/') || '—'} 15'` : '') + ')**:');
  for (const x of ds) md.push(`  - **${x.wd} ${x.fecha.slice(8, 10)}-${x.fecha.slice(5, 7)} · ${TIPO_LABEL[x.tipo]}${x.min !== 45 ? ` (${x.min}')` : ''}**: ${x.paso}`);
  md.push(`- **SHIP**: ${p.ship}`);
  md.push('');
}
md.push('## Semanas 13-20 · TAPER por el ENCAPS (mantenimiento → deload total → cierre) · v6.00');
md.push('');
md.push(`> ${CAT._meta.taper_regla}`);
md.push('');
for (const t of T) {
  const w = taperSemanas.find((x) => x.s === t.s);
  const ds = dias.filter((x) => x.semana === t.s);
  md.push(`### S${t.s} · ${t.nombre} · ${t.tipo.toUpperCase()} (${t.minDia}'/día)`);
  md.push('');
  md.push(`- **Semana**: ${fmt(w.ini)} → ${fmt(w.fin)} (${ds.length} días hábiles) · contexto (intensiva ENCAPS): ${semanaStep1Txt(t)}`);
  md.push(`- **Objetivo**: ${t.objetivo}`);
  if (t.sensores && t.sensores.length) md.push('- **Sensores**: ' + t.sensores.map((s) => `\`${s}\``).join(' · '));
  md.push('- **Días**:');
  for (const x of ds) md.push(`  - **${x.wd} ${x.fecha.slice(8, 10)}-${x.fecha.slice(5, 7)} · ${TIPO_LABEL[x.tipo]}**: ${x.paso}`);
  md.push(`- **Sábado/domingo**: ${t.ship}`);
  md.push('');
}
md.push('## Retro (rellenar en S12 desde `DATA/SYNAPSE/_vibecoding_ship.json`)');
md.push('');
md.push('| S | Shipped (verify) | criterios_ok/total | Evidencia (commit/URL/test) | Lección |');
md.push('|---|---|---|---|---|');
for (const p of P) {
  const u = [...SHIP_LOG].reverse().find((e) => e.s === p.s);
  md.push(`| S${p.s} | ${u ? (u.shipped ? '✅' : '❌') + ' ' + u.fecha : '☐'} | ${u ? `${u.criterios_ok}/${u.total}` : ''} | | |`);
}
md.push('');
salida('DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md', md.join('\n'));
console.log((CHECK ? '(check) ' : 'OK ') + 'DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md · SHIP domingos:', semanas.map((w) => w.ship).join(', '), '· taper:', taperSemanas.map((w) => `S${w.s} ${w.ini}→${w.fin}`).join(' · '));
if (CHECK) {
  if (desactualizados.length) { console.error(`✗ gen_vibecoding_plan --check: ${desactualizados.join(' · ')} NO está(n) al día → node DATA/_scripts/gen_vibecoding_plan.js ${START}`); process.exit(1); }
  console.log(`✓ gen_vibecoding_plan --check: src/lib/vibecodingPlan.ts y DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md al día (START ${START})`);
}
