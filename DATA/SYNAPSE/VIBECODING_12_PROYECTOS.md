# 🧠 VIBECODING — 12 proyectos semanales (S1-S12 · dom 27-dic 2026 → jue 18-mar 2027) + taper S13-S20 (vie 19-mar → lun 10-may 2027)

> GENERADO por `DATA/_scripts/gen_vibecoding_plan.js 2026-12-21` desde `DATA/SYNAPSE/vibecoding_proyectos.json` (editar el JSON, no este .md). Franja **04:15–05:00 L-V (45')** · **DOMINGO = SHIP** del proyecto (PC SYNAPSE, 2 h, flexible, sin hora fija; v6.07 —hasta v6.06 el sábado 15:00-17:00, hoy clase EN VIVO de Theomed—) + Feynman del proyecto (10', opcional). Progreso real en la app: pestaña ⚡ run de SYNAPSE (PlanKey `vibecoding`, ✓ por día) y bloque 04:15 de MISIÓN DE HOY. **v5.10-b (12-sep-2026)**: catálogo RE-SECUENCIADO por riesgo para el Step 1 con lo ya construido por agentes (parser APEX v2.5.1 + test, usmleScores.ts, anki_telemetria.js v1, gen_revision_semanal.js v1, plan_checks.sql, verify_vibecoding.js, journal_hoy.js): cada proyecto COMPLETA o pone en producción algo real. 95 días L-V propios del plan (desde v6.00 el d del vibecoding YA NO es el D del Step 1; ⏸ v5.10-b: los mismos 95 del Step 1, d == D#).

## Reglas (Palmerton aplicado a construir)

- Se mide por OUTPUT verificable (commit/URL viva/test verde/fichero de salida), nunca por tiempo sentado (Palmerton: medir por resultado, no por material consumido). Ciclo diario 5' objetivo → 35' construir con Claude Code → 5' commit + entrada en el journal (D:/synapse-journal, node DATA/_scripts/journal_hoy.js). 'Shipped' NO es auto-reporte: lo decide node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js <n> (criterios mecánicos del proyecto → DATA/SYNAPSE/_vibecoding_ship.json); el ✓ manual de la app solo cuenta días.
- **FRENO 04:55**: 04:55 commit SELECTIVO si hubo código (git add <ficheros del proyecto> + git commit [Sn]; a medias, «WIP» en el mensaje) y, sin código, nota de estado en el journal; nunca git add . ni git stash global (en joseph-md-app hay cambios sin commit de otros chats); 05:00 Anki sin excepción (recomendación #1 de Palmerton: Anki a primera hora con la mente fresca). Si el día se recorta, pierde el proyecto, NUNCA el Anki. KPI: hora de la 1ª review de Anki del día (anki_telemetria.js → primeraReview; > 05:10 = ámbar; sin review L-V = rojo). La app muestra la cuenta atrás hasta las 04:55 en la tarjeta 04:15 de MISIÓN DE HOY.
- **Commits**: Todo commit del proyecto n lleva el prefijo '[S<n>] …' en el repo declarado en `repo_git` (p. ej. '[S3] plan_checks: upsert desde saveDone'). verify_vibecoding.js lo comprueba con git log --all --grep '\[S<n>\]'.
- **Verificación mecánica**: Cada criterio de `aceptacion[i]` tiene su comprobación mecánica en `verificacion[i]`: tipo git (commit [S<n>] en repo_git) · test (comando + texto esperado) · url (200) · supabase (tabla legible vía REST con la anon key, filas mínimas) · fichero (existe / contiene / entradas mínimas) · manual (no verificable por script: cuenta en el total y solo se acepta con --ok-manual i). Domingo PC (SHIP, v6.07; hasta v6.06 el sábado) = correr verify ANTES de marcar el proyecto como shipped.
- **Definition of done** = los 4 criterios de aceptación del proyecto verificados por `verify_vibecoding.js` (commit hash / test verde / URL o tabla viva / fichero de salida). Sin eso, el PC del domingo se usa para cerrar; nada se arrastra a la semana siguiente.
- **Rotación** (repite subiendo nivel): `yocpmd` = Automatización YoCPMD (sensores, sync, generadores, skills, hooks) · `preguntas` = Pipeline de preguntas ENCAPS/USMLE/MIR · `bots` = Bots CRM Pulso / LIVIANO · `contenido` = Contenido IA para las marcas
- **Deload**: v7.03 (19-dic-2026 · D1 = lun 21-dic): el Step 1 está en PAUSA (las mañanas L-V de F1 son ENCAPS), así que en F1 no hay semanas deload del Step 1 (homeBriefing.DELOAD_SEMANAS vacío). El flag `deload` sigue en S7 (mié 3 → mar 9-feb, intensiva ENCAPS) por el orden v5.10-b: 2 días de 45′ + 3 de 15′, sin mover contenido ni minutos. Historial de versiones anteriores: git.
- **Base cero (v6.10, fases PRIMM)**: v6.10 · BASE CERO (mié 18-nov-2026 · orden de Joseph: «todos estamos partiendo de cero»; DATA/SYNAPSE/METODO_BASE_CERO.md): el vibecoding progresa por 3 fases de PRIMM (Sentance, Waite y Kallia 2019: Predict → Run → Investigate → Modify → Make; versión aplicada a Claude Code en el cuaderno NotebookLM «IA · desde cero»). Mismas fechas, horas y proyectos; cambia el andamiaje de los pasos. Gate de cada fase = el SHIP de su último proyecto con verify_vibecoding.js 4/4 (evidencia real: test, commit, fichero, dato), nunca preguntas. Regla de Willison: no se hace commit de código que no sabes explicar. **Fase 1 · Guiado: predice → corre → investiga** (S1-S3, 2026-12-27 → SHIP 2027-01-17): Claude Code y los scripts YA escritos hacen el trabajo; tú PREDICES antes de correr (lo escribes), CORRES el comando exacto y lees la salida, e INVESTIGAS con Claude Code la línea que lo explica. No se escribe código de cero (S1 redeploy guiado · S2 telemetría Anki ya construida · S3 espejo plan_checks ya aplicado). Gate: SHIP S3 con verify 3 → 4/4 y, en el journal, la predicción de cada paso escrita antes de correrlo. · **Fase 2 · Modificar: cambios pequeños sobre código que ya entiendes** (S4-S6, 2027-01-13 → SHIP 2027-02-07): Cambios acotados a ficheros existentes (gen_revision_semanal.js, CockpitStatusBar, TodayMission, migración RLS) con Claude Code en modo plan: explorar → planificar → codificar → commit; cada diff explicado en 2 líneas en el journal antes del commit. Gate: SHIP S6 con verify 6 → 4/4 y «% del código que entiendo» ≥ 70 % en el journal de las 3 semanas. · **Fase 3 · Crear: proyectos nuevos desde una SPEC** (S7-S12, 2027-02-03 → SHIP 2027-03-28): Proyectos nuevos (skill, pool MIR, overlays, bot, pipeline, capstone): Claude te entrevista → SPEC.md → construir con un test que Claude pueda correr (best practices de Claude Code). Gate: SHIP S12 (capstone) con verify 12 → 4/4 y la demo de 5′ explicada sin mirar el código.
- **Taper S13-S20**: v7.03 (19-dic-2026 · D1 = lun 21-dic, +5 hábiles sobre la v7.02; nada se recorta): S11 cierra el mar 9-mar y su domingo, 14-mar, es el ENCAPS —PROTEGIDO— → su SHIP va el dom 21-mar · S12 cierra el jue 18-mar y su domingo ya lleva el SHIP S11 → su SHIP va el dom 28-mar · S13 vie 19 → lun 29-mar (5: salta jue 25 / vie 26, Semana Santa) · S14 mar 30-mar → lun 5-abr (5) · S15 mar 6 → vie 9-abr (4; cierra la misma semana que S14 → PC el dom 18-abr) · S16 lun 12 → mié 14-abr (3) · S17 jue 15 → mié 21-abr · S18 jue 22 → mié 28-abr · S19 jue 29-abr → mié 5-may · S20 jue 6 → lun 10-may (3; último día del vibecoding). S13-S16 = mantenimiento ≤15′/día con PC opcional de 30′ el domingo siguiente · S17-S20 = deload total (journal 5′ + audio), PC opcional y sin bloque mientras dure el SYNAPSE (hasta el vie 14-may); S20 cierra el lun 10-may, pero su domingo (dom 16-may) cae después → sin PC. El taper va entero en F3 y F4 (reinicio del Step 1 el mar 16-mar; F4 desde el lun 3-may): plantillasV6 pinta el 04:15 mientras dure.
- **Cero inventos**: Todas las URLs de 'docs' respondieron 200 el 5-sep-2026 (check_links.js) y su contenido se extrajo con WebFetch a curricula/_extracted.json; las que se reutilizan aquí son exactamente esas (cero inventos, ninguna URL nueva el 12-sep). Lo que exija credenciales o decisión de Joseph está marcado "A VERIFICAR".
- Cada día cierra con la entrada del journal (`node DATA/_scripts/journal_hoy.js` → `D:/synapse-journal/journal/<semana ISO>.md`: objetivo · qué construí · commit/URL · qué aprendí · % del código que entiendo · bloqueo). El domingo de SHIP se corre `verify` ANTES de marcar el proyecto como shipped.
- **Fichero del journal** = la semana ISO del DÍA (nunca «todo el proyecto en uno»): S1: pasos 1-5 y SHIP → 2026-W53.md | S2: pasos 1-3 → 2026-W53.md · pasos 4-5 y SHIP → 2027-W01.md | S3: pasos 1-3 → 2027-W01.md · pasos 4-5 y SHIP → 2027-W02.md | S4: pasos 1-3 → 2027-W02.md · pasos 4-5 y SHIP → 2027-W03.md | S5: pasos 1-3 → 2027-W03.md · pasos 4-5 y SHIP → 2027-W04.md | S6: pasos 1-3 → 2027-W04.md · pasos 4-5 y SHIP → 2027-W05.md | S7: pasos 1-3 → 2027-W05.md · pasos 4-5 y SHIP → 2027-W06.md | S8: pasos 1-3 → 2027-W06.md · pasos 4-5 y SHIP → 2027-W07.md | S9: pasos 1-3 → 2027-W07.md · pasos 4-5 y SHIP → 2027-W08.md | S10: pasos 1-3 → 2027-W08.md · pasos 4-5 y SHIP → 2027-W09.md | S11: pasos 1-3 → 2027-W09.md · pasos 4-5 → 2027-W10.md · SHIP → 2027-W11.md | S12: pasos 1-2 → 2027-W10.md · pasos 3-5 → 2027-W11.md · SHIP → 2027-W12.md.

## Calendario

| S | Proyecto | Rotación | L-V | SHIP (dom PC) | Deload |
|---|---|---|---|---|---|
| S1 | APEX end-to-end: redeploy n8n + 1 APEX USMLE íntegro en Anki y vault + ruteo por subtema | yocpmd | dom 27-dic → mar 29-dic | dom 03-ene | — |
| S2 | Anki: sync + KPI '1ª review del día' — telemetría v2 en producción | yocpmd | mié 30-dic → mar 05-ene | dom 10-ene | — |
| S3 | Espejo Supabase del progreso (plan_checks) + exportar/importar | yocpmd | mié 06-ene → mar 12-ene | dom 17-ene | — |
| S4 | verify_vibecoding + revisión semanal cerrada (10 métricas con dato real) | yocpmd | mié 13-ene → mar 19-ene | dom 24-ene | — |
| S5 | Puente VITALS → revisión (sueño y agua cruzados con % eval) | yocpmd | mié 20-ene → mar 26-ene | dom 31-ene | — |
| S6 | RLS en datos_tesis y kappa_piloto + auditoría de tablas sin RLS | yocpmd | mié 27-ene → mar 02-feb | dom 07-feb | — |
| S7 | Motor de selección y registro de preguntas REALES ENCAPS (examen oficial · Theomed · QX, con id y clave) — semana DELOAD | preguntas | mié 03-feb → mar 09-feb | dom 14-feb | **sí (50%)** |
| S8 | Pool MIR: clasificación verificada de los cuadernillos 2022-2026 + UI de 10Q | preguntas | mié 10-feb → mar 16-feb | dom 21-feb | — |
| S9 | Migrador de overlays de hitos del Calendar (USMLE + Research) tras cada corrimiento | yocpmd | mié 17-feb → mar 23-feb | dom 28-feb | — |
| S10 | Bot WhatsApp → OCR → ficha LIVIANO (n8n Webhook + visión) | bots | mié 24-feb → mar 02-mar | dom 07-mar | — |
| S11 | Pipeline de contenido de marcas (brief → 3 guiones + títulos + thumbnail) con la API de Claude | contenido | mié 03-mar → mar 09-mar | dom 21-mar | — |
| S12 | Capstone: README del sistema YoCPMD + demo 5' + retro de 12 semanas | yocpmd | mié 10-mar → jue 18-mar | dom 28-mar | — |
| S13 | Mantenimiento 1: sensores verdes tras el último proyecto (S12) | taper · mantenimiento | vie 19-mar → lun 29-mar (15'/día) | dom 04-abr (opcional 30') | **sí (mantenimiento)** |
| S14 | Mantenimiento 2: revisión semanal automática y export | taper · mantenimiento | mar 30-mar → lun 05-abr (15'/día) | dom 11-abr (opcional 30') | **sí (mantenimiento)** |
| S15 | Mantenimiento 3: sensores verdes (4 hábiles) | taper · mantenimiento | mar 06-abr → vie 09-abr (15'/día) | dom 18-abr (opcional 30') — cierra la misma semana que S14 (SHIP dom 11-abr): su PC propio va el domingo siguiente | **sí (mantenimiento)** |
| S16 | Mantenimiento 4: sensores verdes + retro S13-S16 (3 hábiles) | taper · mantenimiento | lun 12-abr → mié 14-abr (15'/día) | dom 18-abr (opcional 30') | **sí (mantenimiento)** |
| S17 | Deload total 1: journal 5' + audio | taper · deload | jue 15-abr → mié 21-abr (5'/día) | opcional / no | **sí (deload)** |
| S18 | Deload total 2: journal 5' + audio | taper · deload | jue 22-abr → mié 28-abr (5'/día) | opcional / no | **sí (deload)** |
| S19 | Deload total 3: journal 5' + audio | taper · deload | jue 29-abr → mié 05-may (5'/día) | opcional / no | **sí (deload)** |
| S20 | Cierre del plan: journal 5' (los 3 últimos hábiles) · fin del vibecoding | taper · deload | jue 06-may → lun 10-may (5'/día) | opcional / no | **sí (deload)** |

## S1 · APEX end-to-end: redeploy n8n + 1 APEX USMLE íntegro en Anki y vault + ruteo por subtema

- **Semana**: dom 27-dic → mar 29-dic · **SHIP**: domingo dom 03-ene (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S1] …` en `D:/joseph-md-app`
- **A quién sirve**: USMLE — el plan se apoya en ≤10 tarjetas de MECANISMO/día vía APEX. El parser versión 2.5.1 (P0-2/P0-3) YA está corregido y scripts/test_parser_multilinea.js YA está verde (13/13 el 12-sep), pero n8n sigue ejecutando el parser viejo: hasta el redeploy ninguna tarjeta multilínea llega íntegra, y nadie ha comprobado en vivo que el ruteo por subtema (subdeck APEX::USMLE::<sistema> + nota madre de 01_USMLE) funciona con un APEX real. D:/agente_estudio NO es repo git (verificado 12-sep): la evidencia y el commit [S1] van a joseph-md-app.
- **Objetivo**: Que un APEX multilínea de USMLE enviado desde el atajo llegue ÍNTEGRO a Anki (subdeck correcto) y a Obsidian (nota con caso_clinico + fisio_expandida), con evidencia guardada.
- **Entregable verificable**: Redeploy en n8n de node_parsear_tarjeta_v2_3.js (nodo «Parsear Tarjeta») y node_crear_nota_v2_3.js (nodo «Crear Nota Obsidian») + Publish (n8n 2.x) + DATA/USMLE/_apex_e2e_prueba.json (noteId, subdeck, ruta de la nota, hash de los 2 ficheros) + commit [S1] en joseph-md-app.
- **Dónde**: D:/agente_estudio/scripts (n8n_parser_v2_3.js · node_parsear_tarjeta_v2_3.js · node_crear_nota_v2_3.js · _mapping_slim.json · ensure_anki_subdecks.py · n8n_flow_4_destinos.json) · n8n (instancia propia) · DATA/USMLE/_apex_e2e_prueba.json
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 1`:
  - [ ] node D:/agente_estudio/scripts/test_parser_multilinea.js → "0 failed" (13/13 passed: REVERSO, CASO_CLINICO, FISIO_EXPANDIDA íntegros; test ya existente, debe seguir verde) _(verify: test)_
  - [ ] Commit [S1] en joseph-md-app con la evidencia + doc del redeploy (fecha + hash de los 2 ficheros pegados en n8n) _(verify: git)_
  - [ ] DATA/USMLE/_apex_e2e_prueba.json con la evidencia del APEX de prueba ([TEST S1], is_test: true en el JSON): noteId de Anki, subdeck APEX::USMLE::<sistema>, ruta de la nota en 01_USMLE, hash de los 2 ficheros _(verify: fichero)_
  - [ ] Comprobado en vivo que los 2 nodos Code publicados en n8n corren los ficheros actuales (iguales ignorando finales de línea) y que la tarjeta muestra el REVERSO completo en Anki — captura pegada en el journal _(verify: manual — abrir Anki y n8n con lo anotado en el paso 4: allí salió «idéntico» en los 2 nodos · n8n dice «Published», sin publicaciones posteriores en Version History · certutil de los 2 ficheros = SHA256 de _apex_e2e_prueba.json · la tarjeta muestra el REVERSO completo; si algo no cuadra, comparar entero el código PUBLICADO de los 2 nodos con sus ficheros; pegar captura en el journal del SHIP)_
- **Docs (verificadas 5-sep-2026)**: [Claude Code — Best practices (verificar con un test que Claude pueda correr)](https://code.claude.com/docs/en/best-practices) · [Claude Code — Automate actions with hooks](https://code.claude.com/docs/en/hooks-guide) · [n8n — Save and publish workflows (2.x: guardar ≠ publicar)](https://docs.n8n.io/build/understand-workflows/save-and-publish-workflows)
- **Pasos diarios (45' cada uno)**:
  - **Dom 27-12 · 5' objetivo → spec del día (15')**: Definir: correr node D:\agente_estudio\scripts\test_parser_multilinea.js (predecir antes qué protege) y ubicar en el n8n VIVO los 2 nodos Code que se reemplazan (Parsear Tarjeta ← node_parsear_tarjeta_v2_3.js · Crear Nota Obsidian ← node_crear_nota_v2_3.js; n8n_parser_v2_3.js NO va a n8n: usa require('fs')) + backup del workflow y del código vivo + hash de referencia. Nada de reescribir el parser.
  - **Dom 27-12 · construir con Claude Code (30')**: Redeploy: pegar node_parsear_tarjeta_v2_3.js en «Parsear Tarjeta» y node_crear_nota_v2_3.js en «Crear Nota Obsidian» (copiar el fichero, no editar en la UI) y Publish → Publish (en n8n 2.x guardar no basta); disparar 1 APEX de prueba de USMLE ([TEST S1], Ctrl+Shift+A), comprobarlo en Executions (anki-ok + success; el verde solo no basta) y suspender la tarjeta de prueba.
  - **Lun 28-12 · construir con Claude Code**: Ruteo por subtema: comprobar que la tarjeta cayó en APEX::USMLE::<sistema> y la nota en 01_USMLE/<fuente>/<sistema>/APEX_creados; si no, corregir el MAPPING embebido de node_parsear_tarjeta_v2_3.js (no _mapping_slim.json, que no lo lee nadie), test «0 failed», repegar + Publish y repetir el envío.
  - **Mar 29-12 · verificar en vivo (test/URL/dato) (30')**: Verificar en vivo: Anki (REVERSO + CCSN completos) y vault (caso clínico y fisiopatología expandida); lo publicado en n8n = los 2 ficheros; escribir DATA/USMLE/_apex_e2e_prueba.json con noteId, subdeck, ruta relativa de la nota, SHA256 de los 2 ficheros e is_test: true.
  - **Mar 29-12 · doc + commit + preparar SHIP (15')**: Commit [S1] en joseph-md-app (evidencia + doc del redeploy con fecha y hash; opcional: git init LOCAL en D:/agente_estudio con .gitignore — decisión de Joseph) + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 1 + entrada del journal (node DATA/_scripts/journal_hoy.js). Lo que quede (T1/T2/T3 Palmerton = P1-6) NO entra: es otra semana.
- **SHIP**: SHIP S1: verify 1 → 4/4 (test verde · commit [S1] · fichero de evidencia · redeploy confirmado). Lo que quede sin cerrar tras el paso 5 va PRIMERO en la 1.ª sesión de S2 (S2 espera) y, si no, en el SHIP; después, no shipped.

## S2 · Anki: sync + KPI '1ª review del día' — telemetría v2 en producción

- **Semana**: mié 30-dic → mar 05-ene · **SHIP**: domingo dom 10-ene (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S2] …` en `D:/joseph-md-app`
- **A quién sirve**: USMLE — anki_telemetria.js v1 YA existe (due/backlog/retención/minFinde, tolerante a Anki cerrado) y desde el 12-sep hace `sync` antes de leer (la app abre AnkiWeb) y calcula primeraReview (freno 04:55: 1ª review > 05:10 = ámbar; sin review L-V = rojo). Falta ponerlo en PRODUCCIÓN: 5 días seguidos sin intervención, validado contra Stats de Anki y con el KPI de hora visible en el Home.
- **Objetivo**: Un JSON diario automático (due, backlog, revisadas, % Again, retención FSRS, hora de la 1ª review) + KPI en CockpitStatusBar con el semáforo de la 1ª review.
- **Entregable verificable**: DATA/USMLE/_anki_telemetria.json con ≥5 entradas consecutivas (estado ok, campo primeraReview) + tarea programada activa + CockpitStatusBar mostrando 1ª review con color + commit [S2].
- **Dónde**: DATA/_scripts/anki_telemetria.js (v2 desde 12-sep: --sync/--no-sync · primeraReview) · src/components/home/CockpitStatusBar.tsx · src/lib/homeBriefing.ts (AnkiKpi) · DATA/USMLE/_anki_telemetria.json
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 2`:
  - [ ] DATA/USMLE/_anki_telemetria.json tiene ≥5 entradas con estado ok y el campo primeraReview (generadas por la tarea programada, no a mano) _(verify: fichero)_
  - [ ] La tarea programada existe y responde: schtasks /query /tn "JMD Anki telemetria" (21:05 L-D, con Anki abierto; alternativa documentada: hook SessionEnd) _(verify: test)_
  - [ ] CockpitStatusBar muestra due/backlog/retención Y la hora de la 1ª review con su color (verde ≤05:10 · ámbar >05:10 · rojo sin review) leyendo localStorage 'jmd-anki-telemetria' _(verify: manual — abrir la app con el one-liner pegado y ver el instrumento ANKI con la hora de la 1ª review)_
  - [ ] Commit [S2] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [AnkiConnect — repositorio oficial (API JSON en localhost:8765)](https://git.sr.ht/~foosoft/anki-connect) · [AnkiConnect — add-on en AnkiWeb (2055492159)](https://ankiweb.net/shared/info/2055492159) · [Claude Code — Run prompts on a schedule](https://code.claude.com/docs/en/scheduled-tasks)
- **Pasos diarios (45' cada uno)**:
  - **Mié 30-12 · 5' objetivo → spec del día (15')**: Correr node DATA/_scripts/anki_telemetria.js con Anki abierto (hace sync antes de leer) y comparar due/backlog/revisadas/primeraReview con la pantalla Stats de Anki; anotar discrepancias (patrón APEX::USMLE* vs AnKing). Objetivo del día: números que cuadran ±5%.
  - **Mié 30-12 · construir con Claude Code (30')**: Retención y config: validar retencion30 (review-level, getReviewsOfCards) y que getDeckConfig del padre APEX::USMLE devuelve el preset «APEX USMLE» con 20 nuevas/día y desired retention 90 % (0.9 en la respuesta de AnkiConnect), y que ningún submazo queda en Default (si no, corregir en Anki, no en el script).
  - **Jue 31-12 · construir con Claude Code**: Automatizar: schtasks /create /tn "JMD Anki telemetria" /tr "node D:\joseph-md-app\DATA\_scripts\anki_telemetria.js --registrar-cerrado" /sc daily /st 21:05 (o hook SessionEnd de Claude Code); comprobar que escribe sin ventana abierta y que deja huella si Anki está cerrado.
  - **Lun 04-01 · verificar en vivo (test/URL/dato)**: KPI en Home: CockpitStatusBar lee primeraReview / primeraReviewEstado de jmd-anki-telemetria y colorea el instrumento ANKI (verde/ámbar/rojo); verificar en vivo con el one-liner que imprime el script.
  - **Mar 05-01 · doc + commit + preparar SHIP**: Commit [S2] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 2 + journal. Regla 'Anki finde = due × 20 s' ya está en DATA/SYNC_ANKI_OBSIDIAN_APP.md: enlazarla desde el KPI.
- **SHIP**: SHIP S2: 5 días de JSON automáticos + KPI de 1ª review en el Home + tarea programada activa (verify 2 → 4/4).

## S3 · Espejo Supabase del progreso (plan_checks) + exportar/importar

- **Semana**: mié 06-ene → mar 12-ene · **SHIP**: domingo dom 17-ene (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S3] …` en `D:/joseph-md-app`
- **A quién sirve**: TODOS los frentes — los ✓ de los 10 PlanKeys vivían SOLO en localStorage jmd-study-progress-v1. El 12-sep ya existen la migración DATA/_scripts/_migrations/plan_checks.sql (RLS + policy calcada de study_sim_scores) y src/lib/studyProgressSync.ts (diff push/pull a plan_checks, migración única, export/import por portapapeles). La migración YA está APLICADA (12-sep-2026, cabecera de plan_checks.sql) y el panel Exportar/Importar ya existe (exportProgresoJSON en CockpitStatusBar.tsx): falta VERIFICARLO en vivo, en solo lectura (filas y policy), el sync en 2 navegadores, el export/import y que gen_revision_semanal.js lea plan_checks.
- **Objetivo**: Que cada ✓ se refleje de verdad en la tabla plan_checks (plan_key, dia, checked_at, device) con localStorage como caché offline, probado entre dispositivos, y que el progreso pueda exportarse/importarse en 1 clic desde la app.
- **Entregable verificable**: Migración (aplicada el 12-sep) comprobada viva en solo lectura + studyProgressSync.ts verificado en vivo (2 navegadores) + Exportar/Importar (ya existe) probado entre 2 navegadores + gen_revision_semanal.js leyendo plan_checks + commit [S3].
- **Dónde**: DATA/_scripts/_migrations/plan_checks.sql (ya escrita) · src/lib/studyProgressSync.ts (ya existe, 12-sep) · src/lib/studyProgress.ts · src/components/home/CockpitStatusBar.tsx (botón export/import) · DATA/_scripts/gen_revision_semanal.js
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 3`:
  - [ ] La tabla plan_checks responde por REST con la anon key (RLS activo + policy) y tiene ≥5 filas reales _(verify: supabase)_
  - [ ] Marcar un ✓ en la app crea la fila (plan_key, dia) y desmarcarlo la borra, comprobado desde un segundo navegador (misma cuenta de progreso) _(verify: manual — marcar/desmarcar un día en la app y consultar select * from plan_checks (execute_sql) desde otro navegador)_
  - [ ] Botón Exportar/Importar progreso: el JSON de jmd-* copiado al portapapeles y pegado en otro navegador reproduce los mismos % _(verify: manual — exportar en el navegador A, importar en el B y comparar el % de un plan)_
  - [ ] Commit [S3] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Supabase — JavaScript select (Getting your data · Querying with count)](https://supabase.com/docs/reference/javascript/select) · [Supabase — Row Level Security (Secure a table with RLS · Write a policy for each operation)](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Claude Code — How Claude remembers your project (CLAUDE.md)](https://code.claude.com/docs/en/memory)
- **Pasos diarios (45' cada uno)**:
  - **Mié 06-01 · 5' objetivo → spec del día**: Leer plan_checks.sql y studyProgressSync.ts (push del diff en saveDone, pull en el primer loadDone, migración única, export/import) y COMPROBAR en solo lectura que la migración del 12-sep sigue viva (filas por plan + policy en pg_policies); nada de apply_migration.
  - **Jue 07-01 · construir con Claude Code**: Probar el sync en vivo: marcar/desmarcar 3 días en la app → select * from plan_checks (execute_sql) refleja altas y bajas; revisar el log de errores del cliente (nunca debe lanzar).
  - **Vie 08-01 · construir con Claude Code**: Segundo navegador (o móvil): el pull fusiona remoto + local; la migración única sube el JSON existente una sola vez (jmd-study-progress-migrated-v1). Corregir lo que no cuadre en studyProgressSync.ts.
  - **Lun 11-01 · verificar en vivo (test/URL/dato)**: Exportar/Importar ya existe (exportProgresoJSON): probarlo en 2 navegadores + node DATA/_scripts/gen_revision_semanal.js --dry-run (métricas 6, 7 y 9; ¿leen plan_checks?).
  - **Mar 12-01 · doc + commit + preparar SHIP**: Commit [S3] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 3 + journal.
- **SHIP**: SHIP S3: plan_checks con filas reales desde la app + export/import probado en 2 navegadores (verify 3 → 4/4).

## S4 · verify_vibecoding + revisión semanal cerrada (10 métricas con dato real)

- **Semana**: mié 13-ene → mar 19-ene · **SHIP**: domingo dom 24-ene (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S4] …` en `D:/joseph-md-app`
- **A quién sirve**: TODOS — verify_vibecoding.js (12-sep) ya mide 'shipped' mecánicamente y gen_revision_semanal.js v1 ya pre-rellena, pero la revisión sigue diciendo 'sin dato' en varias métricas y la 7 (vibecoding) se decide por el ✓ manual: hay que cerrar el circuito (scores USMLE de usmleScores.ts, telemetría v2, plan_checks, _vibecoding_ship.json) para que en la revisión del sábado (14:00 en F1) Joseph solo DECIDA.
- **Objetivo**: Que la revisión semanal del sábado 23-ene (S05, víspera del SHIP S4 del dom 24-ene) salga con ≥8/10 métricas reales y que la métrica 7 lea el último verify del proyecto de la semana, no el auto-reporte.
- **Entregable verificable**: DATA/USMLE/REVISIONES/S05_2027-01-23.md (revisión del sáb 23-ene, víspera del SHIP S4 del dom 24-ene) con ≥8/10 métricas reales + _vibecoding_ship.json con S1-S4 + gen_revision_semanal.js leyendo verify/scores/plan_checks + commit [S4].
- **Dónde**: DATA/_scripts/verify_vibecoding.js (ya existe) · DATA/_scripts/gen_revision_semanal.js (v1 ya existe) · DATA/REVISION_SEMANAL.md · DATA/USMLE/REVISIONES/ · src/lib/usmleScores.ts (solo lectura)
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 4`:
  - [ ] node DATA/_scripts/gen_revision_semanal.js genera DATA/USMLE/REVISIONES/S05_2027-01-23.md (sáb 23-ene, víspera del SHIP S4) con ≤2 métricas 'sin dato' _(verify: fichero)_
  - [ ] DATA/SYNAPSE/_vibecoding_ship.json tiene ≥4 entradas (S1-S4) con criterios_ok/total, escritas por verify_vibecoding.js en cada SHIP (domingo) _(verify: fichero)_
  - [ ] La métrica 7 de S05 muestra los criterios del verify (texto 'criterios' presente), no '5/5 días = shipped' _(verify: fichero)_
  - [ ] Commit [S4] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Claude Code — Extend Claude with skills (Create your first skill)](https://code.claude.com/docs/en/skills) · [Claude Code — Run Claude Code programmatically (claude -p · --output-format json)](https://code.claude.com/docs/en/headless) · [Supabase — Data REST API](https://supabase.com/docs/guides/api)
- **Pasos diarios (45' cada uno)**:
  - **Mié 13-01 · 5' objetivo → spec del día**: Correr node DATA/_scripts/gen_revision_semanal.js y listar cada métrica 'sin dato'; correr node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 1, 2 y 3 y leer _vibecoding_ship.json. Objetivo del día: lista de las 3 conexiones más baratas.
  - **Jue 14-01 · construir con Claude Code**: gen_revision_semanal.js: métrica 7 = último verify del proyecto de la semana (criterios_ok/total + shipped) en lugar de '5/5 días = shipped'; métrica 1 desde usmle_daily_scores / jmd-usmle-scores (usmleScores.ts).
  - **Vie 15-01 · construir con Claude Code**: Métricas 6 y 9 desde plan_checks (S3) con fallback al export de localStorage; métrica 3 desde la telemetría v2 (primeraReview incluido).
  - **Lun 18-01 · verificar en vivo (test/URL/dato)**: Generar la revisión en seco (--dry-run dice el fichero: S05_2027-01-23.md, la revisión del sáb 23-ene, víspera del SHIP S4), leerla completa y corregir la plantilla (DATA/REVISION_SEMANAL.md) donde no ayude a decidir; contar métricas reales (≥8/10).
  - **Mar 19-01 · doc + commit + preparar SHIP**: Automatizar el pre-relleno (viernes 21:00, schtasks o /schedule) + commit [S4] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 4 + journal.
- **SHIP**: SHIP S4: domingo 24-ene · revisión S05 (S05_2027-01-23.md, la del sábado anterior al SHIP) con ≥8/10 métricas reales y métrica 7 verificada por script (verify 4 → 4/4).

## S5 · Puente VITALS → revisión (sueño y agua cruzados con % eval)

- **Semana**: mié 20-ene → mar 26-ene · **SHIP**: domingo dom 31-ene (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S5] …` en `D:/joseph-md-app`
- **A quién sirve**: USMLE + salud — VITALS ya registra mv_wellness_logs (tipo agua|sueno, misma Supabase) y usmleScores.ts ya guarda eval %; la doctrina 'si fallas <70% 3 días → bajar carga + dormir' y el disparador ÁMBAR 'sueño <6 h' del PROTOCOLO_MODO_MINIMO no tienen datos con los que dispararse.
- **Objetivo**: Tabla 'sueño × % eval' (7 noches) y contador de noches <7 h / <6 h en la revisión semanal + 'Sueño anoche: X h' en el Home + sugerencia automática de modo ÁMBAR si sueño <6 h (Joseph decide).
- **Entregable verificable**: gen_revision_semanal.js con la tabla sueño×eval real + CockpitStatusBar con sueño de anoche + TodayMission sugiriendo ÁMBAR + commit [S5].
- **Dónde**: VITALS/web (quick-log.tsx ya existe) · DATA/_scripts/gen_revision_semanal.js · src/components/home/CockpitStatusBar.tsx · src/components/home/TodayMission.tsx · src/lib/usmleScores.ts (solo lectura)
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 5`:
  - [ ] La revisión S06 muestra la tabla sueño×eval con 7 noches reales (texto 'sueño' y horas por fecha): S06_2027-01-30.md, sáb 30-ene, víspera del SHIP S5 del dom 31-ene _(verify: fichero)_
  - [ ] El Home muestra 'Sueño anoche: X h' (lectura de mv_wellness_logs con la policy del usuario médico o del JSON de la revisión) _(verify: manual — abrir el Home tras un quick-log de sueño y ver el instrumento)_
  - [ ] Con sueño <6 h el selector de modo de TodayMission propone ÁMBAR (chip 'sugerido: ÁMBAR'), sin forzarlo _(verify: manual — registrar 5 h en VITALS y ver el chip 'sugerido: ÁMBAR' en MISIÓN DE HOY)_
  - [ ] Commit [S5] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Supabase — Row Level Security (auth.uid() · Helper functions)](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Supabase — Build a User Management App with Expo React Native (Get API details · Account page)](https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native)
- **Pasos diarios (45' cada uno)**:
  - **Mié 20-01 · 5' objetivo → spec del día**: Consultar mv_wellness_logs (tipo sueno/agua) con la anon key: si RLS bloquea, definir la policy de lectura para el usuario médico o usar el JSON de la revisión como puente. Objetivo del día: 7 noches leídas por script.
  - **Jue 21-01 · construir con Claude Code**: gen_revision_semanal.js: tabla sueño×eval por fecha (join con usmle_daily_scores de usmleScores.ts) + contador de noches <7 h y <6 h.
  - **Vie 22-01 · construir con Claude Code**: CockpitStatusBar: 'Sueño anoche: X h' (último log o JSON) con try/catch y '—' si no hay dato.
  - **Lun 25-01 · verificar en vivo (test/URL/dato)**: TodayMission: si el sueño de anoche <6 h → chip 'sugerido: ÁMBAR' junto al selector de modo (PROTOCOLO_MODO_MINIMO); Joseph decide.
  - **Mar 26-01 · doc + commit + preparar SHIP**: Fuente de datos documentada en PROTOCOLO_MODO_MINIMO.md (sección Fuentes) + commit [S5] + verify 5 + journal.
- **SHIP**: SHIP S5: domingo 31-ene · revisión S06 (S06_2027-01-30.md, la del sábado anterior al SHIP) con 7 noches reales + sueño en el Home + sugerencia ÁMBAR funcionando (verify 5 → 4/4).

## S6 · RLS en datos_tesis y kappa_piloto + auditoría de tablas sin RLS

- **Semana**: mié 27-ene → mar 02-feb · **SHIP**: domingo dom 07-feb (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S6] …` en `D:/joseph-md-app`
- **A quién sirve**: Research + seguridad — datos de menores (14-18 años) en tablas con RLS OFF y la anon key en un repo con remoto GitHub PÚBLICO (verificado 5-sep: datos_tesis 55 filas RLS false, kappa_piloto RLS false). Es 1 sentencia SQL + prueba del pipeline: si Joseph lo aprueba antes de S6, se aplica en D1-D2 y esta semana queda para el test anon + la auditoría de TODAS las tablas sin RLS.
- **Objetivo**: Que la anon key NO pueda leer datos_tesis ni kappa_piloto (el pipeline usa service_role desde .env local) y que no quede ninguna tabla con datos sensibles sin RLS.
- **Entregable verificable**: Migración aplicada con Joseph + DATA/_scripts/test_rls_anon.js verde + DATA/_scripts/_migrations/_auditoria_rls.md (inventario de tablas sin RLS, decisión por tabla) + commit [S6] en joseph-md-app (D:/agente_estudio no es repo git).
- **Dónde**: D:/agente_estudio (SECURITY_AUDIT.md · SECURITY_AUDIT_PHASE_A_C.sql; sin git) · Supabase qacynpqdrorpuegsmtcy · DATA/_scripts/test_rls_anon.js (nuevo) · DATA/_scripts/_migrations/_auditoria_rls.md (nuevo)
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 6`:
  - [ ] node DATA/_scripts/test_rls_anon.js imprime "OK": la anon key no lee datos_tesis ni kappa_piloto (su SELECT devuelve 0 filas o 401; se corre en joseph-md-app) _(verify: test)_
  - [ ] DATA/_scripts/_migrations/_auditoria_rls.md existe con el inventario de pg_class (relrowsecurity) y 0 tablas de datos sensibles pendientes; get_advisors (security) ya no lista datos_tesis ni kappa_piloto _(verify: fichero)_
  - [ ] El pipeline Python de agente_estudio sigue escribiendo (SUPABASE_SERVICE_ROLE_KEY en .env, gitignored; nunca en el repo) _(verify: manual — correr el pipeline con service_role y ver la fila nueva en datos_tesis)_
  - [ ] Commit [S6] en joseph-md-app (SECURITY_AUDIT.md de agente_estudio actualizado con fecha y hash de la migración) _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Supabase — Row Level Security (Enable RLS and set the grants · Policy tests · Bypassing RLS)](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Supabase — Data REST API](https://supabase.com/docs/guides/api)
- **Pasos diarios (45' cada uno)**:
  - **Mié 27-01 · 5' objetivo → spec del día**: Inventario: quién lee/escribe datos_tesis y kappa_piloto (grep en agente_estudio + SECURITY_AUDIT_PHASE_A_C.sql) y listado de TODAS las tablas con relrowsecurity=false (execute_sql sobre pg_class); decidir política por tabla. Objetivo del día: _auditoria_rls.md borrador.
  - **Jue 28-01 · construir con Claude Code**: Escribir la migración: alter table … enable row level security + policies (solo service_role + rol médico); probar en rama de Supabase (create_branch) o en seco. Si Joseph ya la aprobó en D1-D2, saltar a la prueba.
  - **Vie 29-01 · construir con Claude Code**: Mover el acceso del pipeline a SUPABASE_SERVICE_ROLE_KEY en .env (gitignored); comprobar que el pipeline sigue insertando.
  - **Lun 01-02 · verificar en vivo (test/URL/dato)**: DATA/_scripts/test_rls_anon.js: con la anon key de src/lib/supabase.ts, SELECT sobre datos_tesis y kappa_piloto → espera 0 filas/401 e imprime "OK"; correr get_advisors (security) y pegar la salida en _auditoria_rls.md.
  - **Mar 02-02 · doc + commit + preparar SHIP**: Aplicar con Joseph (apply_migration, backup previo) + SECURITY_AUDIT.md + commit [S6] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 6 + journal.
- **SHIP**: SHIP S6: RLS activo en producción + test anon verde + auditoría con 0 pendientes sensibles (verify 6 → 4/4).

## S7 · Motor de selección y registro de preguntas REALES ENCAPS (examen oficial · Theomed · QX, con id y clave) — semana DELOAD · DELOAD

- **Semana**: mié 03-feb → mar 09-feb · **SHIP**: domingo dom 14-feb (PC SYNAPSE, 2 h, flexible) · rotación `preguntas` · commits `[S7] …` en `D:/joseph-md-app`
- **A quién sirve**: ENCAPS — la hora de banqueo 16:15 y las evals sirven SOLO preguntas REALES con fuente (regla de Joseph del 18-nov: «las preguntas tienen que ser preguntas reales»): exámenes oficiales con clave (BANCO_PROPIO/_examenes_reales_2024-2A_2026-1.json, etiquetados por código v3 en _etiquetas_examenes_reales_v3.json; nunca el examen reservado como pre-test) y los banqueos de Theomed y de QX con su id y su clave. Falta un sitio único que diga qué pregunta real toca por subtema, cuál ya salió y con qué resultado: el motor SELECCIONA del stock real (no genera, no reescribe y no usa espejos ni ítems «nuevos») y REGISTRA la ronda. Sin stock real del subtema → lo dice y sirve del subtema más cercano con stock (o recall en blanco contrastado con la fuente). Semana DELOAD del vibecoding (flag `deload`): 2 días de 45' + 3 de ≤15'.
- **Objetivo**: Una skill /pregunta-encaps que lea el mapa del examen + el perfil de errores, SELECCIONE 5 preguntas REALES ciegas del subtema del día (examen oficial con clave · banqueo de Theomed · banqueo de QX; cada una con su fuente, su id y su clave; sin repetir las ya usadas; nunca generadas, espejo ni reescritas) y REGISTRE la ronda en _registro_resoluciones.json.
- **Entregable verificable**: .claude/skills/pregunta-encaps/SKILL.md + DATA/ENCAPS/TRACKING_ERRORES/_stock_usado.json (control de repetición: id, fuente y clave de cada pregunta servida) + 1 ronda real de 5Q registrada con confianza/error/ruta + commit [S7].
- **Dónde**: .claude/skills/pregunta-encaps/ (nuevo) · DATA/ENCAPS/BANCO_PROPIO/_examenes_reales_2024-2A_2026-1.json + _etiquetas_examenes_reales_v3.json · DATA/ENCAPS/TRACKING_ERRORES/ · DATA/ENCAPS/PROTOCOLO_HORA_MANTENIMIENTO.md
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 7`:
  - [ ] .claude/skills/pregunta-encaps/SKILL.md existe, cita PRONOSTICO_WALKFORWARD_2027-1_v3 + PERFIL_CONOCIMIENTO + las rutas reales del stock (exámenes oficiales; Theomed y QX con su id) y solo SELECCIONA preguntas reales con fuente, id y clave (ninguna generada, espejo ni reescrita) _(verify: fichero)_
  - [ ] DATA/ENCAPS/TRACKING_ERRORES/_stock_usado.json registra los ids servidos (≥5) con su fuente y su clave, para no repetir ninguna _(verify: fichero)_
  - [ ] La ronda se APENDA a _registro_resoluciones.json con el esquema del README (tu/correcta/ok/confianza/error/ruta) y PERFIL_CONOCIMIENTO.md se actualiza con el % ciego real _(verify: manual — abrir _registro_resoluciones.json y PERFIL_CONOCIMIENTO.md: la ronda de la semana está y el % ciego cambió)_
  - [ ] Commit [S7] en joseph-md-app · deload respetado (2 días de 45' + 3 de ≤15') _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Anthropic Academy — Introduction to agent skills](https://academy.claude.com/courses/introduction-to-agent-skills) · [Claude Code — Extend Claude with skills (Inject dynamic context · Run skills in a subagent)](https://code.claude.com/docs/en/skills)
- **Pasos diarios (45' cada uno; deload: jue/lun/mar 15')**:
  - **Mié 03-02 · 5' objetivo → spec del día**: (45') Escribir SKILL.md: lee PRONOSTICO v3 + rotación del día + PERFIL_CONOCIMIENTO → SELECCIONA 5 preguntas REALES del subtema del día (examen oficial con clave: BANCO_PROPIO/_examenes_reales_2024-2A_2026-1.json etiquetado en _etiquetas_examenes_reales_v3.json; banqueos de Theomed y de QX con su id y su clave; nunca generadas, espejo ni reescritas; nunca el examen reservado como pre-test) en formato pregunta→solución interactiva, sin clave hasta que Joseph responda; sin stock real del subtema → lo dice y sirve del más cercano con stock.
  - **Jue 04-02 · construir con Claude Code (15')**: (15' deload) Revisar el formato de salida con 1 pregunta REAL (su fuente y su id: examen oficial, Theomed o QX); nada más.
  - **Vie 05-02 · construir con Claude Code**: (45') Registro: la skill apenda la ronda a _registro_resoluciones.json (esquema README), vuelca RONDAS/<codigo>_<fecha>.json y anota en _stock_usado.json el id, la fuente y la clave de cada pregunta servida.
  - **Lun 08-02 · verificar en vivo (test/URL/dato) (15')**: (15' deload) Descanso activo: leer 1 ronda anterior y anotar 1 mejora.
  - **Mar 09-02 · doc + commit + preparar SHIP (15')**: (15') 1 ronda real de 5Q en la hora ENCAPS (16:15) registrada + commit [S7] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 7 + journal.
- **SHIP**: SHIP S7 (deload): la skill selecciona del stock real y registra + 1 ronda registrada. Sin ampliar alcance (verify 7 → 4/4).

## S8 · Pool MIR: clasificación verificada de los cuadernillos 2022-2026 + UI de 10Q

- **Semana**: mié 10-feb → mar 16-feb · **SHIP**: domingo dom 21-feb (PC SYNAPSE, 2 h, flexible) · rotación `preguntas` · commits `[S8] …` en `D:/joseph-md-app`
- **A quién sirve**: MIR — DATA/_scripts/gen_mir_pool.js (12-sep) ya descarga los cuadernos oficiales 2022-2026 + las hojas de respuestas DEFINITIVAS del Ministerio (DATA/MIR/pool/raw/*.pdf + plantillas) y los parsea a DATA/MIR/pool/AAAA.json con clave oficial; NO clasifica por asignatura/tema (paso 2 pendiente) y la eval D-1 de las 15:15 sigue sirviéndose a mano. Sin clasificación verificada se repite el error de las claves inventadas de ENCAPS.
- **Objetivo**: Paso 2 del pipeline: clasificar el pool (asignatura + tema del temario de mirDailyPlan.ts) con verificación por muestreo contra el PDF, y una UI que sirva 10Q ciegas del tema del día en el hub MIR.
- **Entregable verificable**: DATA/MIR/pool/_clasificacion.json (id → asignatura/tema, ≥200 preguntas) + DATA/MIR/pool/_verificacion.md (muestra de 30 comprobada a mano, ≥95%) + 10Q del tema del día en MirTodayPlan + commit [S8].
- **Dónde**: DATA/_scripts/gen_mir_pool.js (ya existe: --descargar/--parse/--stats) · DATA/MIR/pool/ (raw/*.pdf ya descargados · AAAA.json · _clasificacion.json y _verificacion.md nuevos) · DATA/_scripts/mir_pool_clasificar.js (nuevo) · src/components/study/MirTodayPlan.tsx · src/lib/mirDailyPlan.ts (solo lectura)
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 8`:
  - [ ] DATA/MIR/pool/_clasificacion.json contiene ≥200 preguntas con asignatura y tema (la clave viene de la plantilla DEFINITIVA parseada por gen_mir_pool.js: 0 claves inventadas) _(verify: fichero)_
  - [ ] DATA/MIR/pool/_verificacion.md registra la muestra de 30 preguntas comprobadas a mano contra el PDF con ≥95% de clasificación correcta y 100% de claves correctas _(verify: fichero)_
  - [ ] MirTodayPlan sirve 10Q ciegas del tema del día desde el pool (clave solo después de responder) y registra la ronda en jmd-mir-eval-log _(verify: manual — abrir el hub MIR → 10Q del día; responder 1 y ver la clave oficial + registro)_
  - [ ] Commit [S8] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Automate the Boring Stuff (3ª ed.) — cap. 17: PDF and Word Documents](https://automatetheboringstuff.com/3e/chapter17.html) · [Claude Code — Run Claude Code programmatically (claude -p con --json-schema)](https://code.claude.com/docs/en/headless) · [Claude Code — Extend Claude with skills (Pass arguments to skills)](https://code.claude.com/docs/en/skills)
- **Pasos diarios (45' cada uno)**:
  - **Mié 10-02 · 5' objetivo → spec del día**: Correr node DATA/_scripts/gen_mir_pool.js --parse (si aún no) y leer _parse_errores.json + _stats.json; comprobar en 10 preguntas que la clave del JSON coincide con la plantilla definitiva del PDF. Objetivo del día: pool parseado y fiable.
  - **Jue 11-02 · construir con Claude Code**: mir_pool_clasificar.js: clasificar por asignatura/tema (claude -p --json-schema con el temario de mirDailyPlan.ts como lista cerrada) → _clasificacion.json; empezar por 2026 y extender a 2022-2025.
  - **Vie 12-02 · construir con Claude Code**: Verificación: muestra aleatoria de 30 preguntas comprobada A MANO contra el PDF (enunciado, clave, asignatura) → _verificacion.md con % y las correcciones aplicadas.
  - **Lun 15-02 · verificar en vivo (test/URL/dato)**: UI: MirTodayPlan sirve 10Q ciegas del tema del día desde el pool (sin clave hasta responder) y registra la ronda en jmd-mir-eval-log; verificar en vivo.
  - **Mar 16-02 · doc + commit + preparar SHIP**: Commit [S8] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 8 + journal.
- **SHIP**: SHIP S8: pool ≥200 preguntas con clave oficial + muestra verificada ≥95% + 10Q del día en el hub (verify 8 → 4/4).

## S9 · Migrador de overlays de hitos del Calendar (USMLE + Research) tras cada corrimiento

- **Semana**: mié 17-feb → mar 23-feb · **SHIP**: domingo dom 28-feb (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S9] …` en `D:/joseph-md-app`
- **A quién sirve**: USMLE + Research — los 12 hitos del Step 1 (UWSA1-2 · NBME 25-33 · Free 120) son overlays del Calendar que cada corrimiento desalinea del .ts y hoy se recrean a mano (recurrenceData del MCP está roto para UPDATE → delete + create). Para Research YA existe el patrón (12-sep): DATA/_scripts/gen_research_calendar.js + DATA/RESEARCH/_calendar_overlays.json (ids + hash, acción crear/recrear/nada). Falta el equivalente USMLE y un diff único.
- **Objetivo**: gen_hitos_overlays.js con el mismo contrato que gen_research_calendar.js: lee usmleStep1Daily.ts, calcula las fechas de los 12 hitos, emite el JSON de acciones (crear/recrear/nada por hash) con la descripción del protocolo test-day, y un diff en seco contra el Calendar vivo.
- **Entregable verificable**: DATA/_scripts/gen_hitos_overlays.js <START> → DATA/USMLE/_hitos_overlays.json + diff en seco (list_events) sin falsos positivos + commit [S9].
- **Dónde**: src/lib/usmleStep1Daily.ts (solo lectura) · DATA/_scripts/gen_research_calendar.js + DATA/RESEARCH/_calendar_overlays.json (patrón ya hecho, 12-sep) · DATA/USMLE/CALENDARIO_5_MESES.md · DATA/_scripts/gen_hitos_overlays.js (nuevo) · MCP Google Calendar
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 9`:
  - [ ] node DATA/_scripts/gen_hitos_overlays.js 2026-12-07 imprime '12 hitos' y escribe DATA/USMLE/_hitos_overlays.json con fecha = la del .ts para cada uno _(verify: test)_
  - [ ] La descripción de cada overlay incluye el protocolo test-day (breaks, Ziploc Break 1/2/3, almuerzo dentro del sim, sin carbohidratos simples) tomado de PALMERTON_POR_MATERIA §F (texto 'Ziploc' presente) _(verify: fichero)_
  - [ ] Un diff en seco contra el Calendar (search_events 'NBME'|'UWSA') lista solo los overlays que cambian; nada se ejecuta sin confirmación explícita de Joseph _(verify: manual — correr el diff con el MCP del Calendar y comprobar que solo lista cambios reales)_
  - [ ] Commit [S9] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Claude Code — Connect Claude Code to tools via MCP (Installing MCP servers · Practical examples)](https://code.claude.com/docs/en/mcp) · [Claude Code — Connect to MCP servers (quickstart)](https://code.claude.com/docs/en/mcp-quickstart)
- **Pasos diarios (45' cada uno)**:
  - **Mié 17-02 · 5' objetivo → spec del día**: Leer gen_research_calendar.js (--print/--check/--set, hash por (fecha, título, descripción)) y listar los hitos y su D# desde usmleStep1Daily.ts (DIAS con 🎯); tabla esperada para START=2026-12-07 comparada con CALENDARIO_5_MESES.md. Objetivo del día: tabla de hitos + contrato del script.
  - **Jue 18-02 · construir con Claude Code**: gen_hitos_overlays.js: mismo esquema que el de Research (DATA/USMLE/_hitos_overlays.json con ids + hash + accion); lee el .ts, calcula fechas, sin llamadas al Calendar.
  - **Vie 19-02 · construir con Claude Code**: Descripción del overlay = protocolo test-day generado desde PALMERTON_POR_MATERIA §F (texto fijo + hora de cada break).
  - **Lun 22-02 · verificar en vivo (test/URL/dato)**: Diff en seco: con el MCP (list_events/search_events 'NBME'|'UWSA') comparar fechas y listar solo cambios; corregir falsos positivos.
  - **Mar 23-02 · doc + commit + preparar SHIP**: Doc + commit [S9] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 9 + journal. Ejecutar delete/create solo tras confirmación de Joseph (y solo si hubo corrimiento).
- **SHIP**: SHIP S9: JSON de overlays + diff en seco limpio; ejecución real solo con OK de Joseph (verify 9 → 4/4).

## S10 · Bot WhatsApp → OCR → ficha LIVIANO (n8n Webhook + visión)

- **Semana**: mié 24-feb → mar 02-mar · **SHIP**: domingo dom 07-mar (PC SYNAPSE, 2 h, flexible) · rotación `bots` · commits `[S10] …` en `D:/joseph-md-app`
- **A quién sirve**: LIVIANO / Pulso — el paciente manda foto (análisis, balanza, receta) por WhatsApp y hoy se transcribe a mano al CRM.
- **Objetivo**: Webhook de n8n que recibe la imagen de WhatsApp, la pasa por OCR/visión (Claude o Gemini), valida un JSON de ficha y lo guarda en Supabase con respuesta automática al paciente.
- **Entregable verificable**: Workflow n8n exportado (DATA/BUSINESS/n8n_liviano_ocr.json) + tabla liviano_fichas en Supabase (RLS) con ≥3 fichas reales + 3 pruebas en < 60 s con ≥5 campos correctos + commit [S10].
- **Dónde**: n8n (instancia propia) · Supabase (tabla nueva liviano_fichas con RLS; DDL en DATA/_scripts/_migrations/) · CRM Pulso (solo lectura, copiar nunca borrar) · DATA/BUSINESS/n8n_liviano_ocr.json
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 10`:
  - [ ] La tabla liviano_fichas responde por REST (RLS + policy) y tiene ≥3 filas de las pruebas reales _(verify: supabase)_
  - [ ] DATA/BUSINESS/n8n_liviano_ocr.json es el export del workflow (nodo Webhook con verificación de firma; credenciales solo en n8n, nunca en el repo) _(verify: fichero)_
  - [ ] 3/3 pruebas: foto por WhatsApp → fila en < 60 s con ≥5 campos correctos + respuesta automática al paciente con aviso de revisión médica _(verify: manual — enviar 3 fotos reales y cronometrar; contar campos correctos por ficha)_
  - [ ] Commit [S10] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [n8n — Build your first workflow (trigger · If · test)](https://docs.n8n.io/build-your-first-workflow/) · [n8n — Webhook node (Webhook URLs · HTTP Method · Respond)](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/) · [n8n — AI Agent node](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/) · [Supabase — Edge Functions quickstart (alternativa serverless)](https://supabase.com/docs/guides/functions/quickstart)
- **Pasos diarios (45' cada uno)**:
  - **Mié 24-02 · 5' objetivo → spec del día**: Diseño: WhatsApp Cloud API → Webhook n8n → descarga de media → visión (prompt de extracción a JSON) → validación → Supabase → respuesta. Credenciales de WhatsApp: A VERIFICAR con Joseph (cuenta Meta Business). Objetivo del día: diagrama + esquema de la ficha.
  - **Jue 25-02 · construir con Claude Code**: n8n: Webhook node (POST, path propio) + verificación de firma + descarga de la imagen; probar con curl y una imagen local.
  - **Vie 26-02 · construir con Claude Code**: OCR/visión: prompt de extracción con esquema JSON fijo (campos de la ficha) + 2 ejemplos; validar con un nodo Code (campos obligatorios, unidades).
  - **Lun 01-03 · verificar en vivo (test/URL/dato)**: Guardar en Supabase (tabla liviano_fichas, RLS; migración aplicada con Joseph) + respuesta automática; 3 pruebas con imágenes reales y medir latencia.
  - **Mar 02-03 · doc + commit + preparar SHIP**: Exportar el workflow a DATA/BUSINESS/n8n_liviano_ocr.json + doc + commit [S10] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 10 + journal.
- **SHIP**: SHIP S10: 3/3 pruebas reales en < 60 s con ≥5 campos correctos (verify 10 → 4/4).

## S11 · Pipeline de contenido de marcas (brief → 3 guiones + títulos + thumbnail) con la API de Claude

- **Semana**: mié 03-mar → mar 09-mar · **SHIP**: domingo dom 21-mar (PC SYNAPSE, 2 h, flexible) · rotación `contenido` · commits `[S11] …` en `D:/joseph-md-app`
- **A quién sirve**: Marcas (LIVIANO primero; CURVA/DENSA arrancan tras el Step 1, lun 20-dic-2027 (provisional)) — hoy el contenido se improvisa; la academia LIVIANO (curriculum.json + gen_liviano_plan.js) produce conocimiento que no se convierte en piezas.
- **Objetivo**: Un script que, dado marca + tema, produzca 3 guiones de 45 s (hook-cuerpo-CTA), 5 títulos, marcadores de corte y un prompt de thumbnail; 1 pieza publicada.
- **Entregable verificable**: DATA/_scripts/gen_contenido.js <marca> <tema> → DATA/BUSINESS/CONTENIDO/<marca>/<fecha>/ + 1 pieza publicada con alcance a 48 h anotado + commit [S11].
- **Dónde**: DATA/_scripts/gen_contenido.js (nuevo) · DATA/BUSINESS/CONTENIDO/ (nuevo) · academia LIVIANO (DATA/BUSINESS/LIVIANO/curriculum.json + src/lib/livianoStudyPlan.ts como banco de temas)
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 11`:
  - [ ] node DATA/_scripts/gen_contenido.js liviano "tema" --dry-run imprime la estructura (3 guiones · 5 títulos · thumbnail) sin llamar a la API _(verify: test)_
  - [ ] Existe DATA/BUSINESS/CONTENIDO/liviano/ con ≥1 carpeta de pieza (guiones.md + titulos + prompt de thumbnail) _(verify: fichero)_
  - [ ] 1 pieza publicada (LIVIANO) con guion generado y revisado por Joseph; alcance a 48 h anotado en el .md; cada claim clínico cita fuente (academia LIVIANO) _(verify: manual — abrir la pieza publicada y el .md con el alcance a 48 h)_
  - [ ] Commit [S11] en joseph-md-app _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Anthropic Academy — Building with the Claude API (Prompt engineering techniques · Structured data · Prompt evaluation)](https://academy.claude.com/courses/building-with-the-claude-api) · [Claude Code — Run Claude Code programmatically (claude -p con --json-schema)](https://code.claude.com/docs/en/headless)
- **Pasos diarios (45' cada uno)**:
  - **Mié 03-03 · 5' objetivo → spec del día**: Brief por marca (LIVIANO): 3 pilares + tono + 3 temas de la academia; escribir gen_contenido.js que arma el prompt y llama a la API (o claude -p --json-schema) con salida JSON y modo --dry-run. Objetivo del día: dry-run imprimiendo la estructura.
  - **Jue 04-03 · construir con Claude Code**: Guiones: 3 guiones de 45 s (hook-cuerpo-CTA) + 5 títulos; guardar en DATA/BUSINESS/CONTENIDO/liviano/<fecha>/guiones.md.
  - **Vie 05-03 · construir con Claude Code**: Thumbnail: prompt de imagen + 1 imagen generada con la herramienta disponible; marcadores de corte para clips.
  - **Lun 08-03 · verificar en vivo (test/URL/dato)**: Revisión humana (claims clínicos con fuente de la academia) + publicar 1 pieza.
  - **Mar 09-03 · doc + commit + preparar SHIP**: Anotar alcance a 48 h + commit [S11] + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 11 + journal.
- **SHIP**: SHIP S11: 1 pieza publicada con guion generado + carpeta de la pieza completa (verify 11 → 4/4).

## S12 · Capstone: README del sistema YoCPMD + demo 5' + retro de 12 semanas

- **Semana**: mié 10-mar → jue 18-mar · **SHIP**: domingo dom 28-mar (PC SYNAPSE, 2 h, flexible) · rotación `yocpmd` · commits `[S12] …` en `D:/joseph-md-app`
- **A quién sirve**: Joseph futuro y cualquier agente nuevo — hoy el conocimiento del sistema vive en la memoria de Claude y en 60+ scripts sin mapa; y la retro de S1-S11 debe salir de _vibecoding_ship.json (verify), no de la memoria.
- **Objetivo**: Un README que permita a un agente/persona nueva operar el sistema (scripts, hooks, skills, pipeline de corrimiento, revisión semanal, verify) + demo grabada + retro honesta de los 12 entregables + decisión CCA-F.
- **Entregable verificable**: DATA/README_SISTEMA.md + demo de 5' + retro (tabla en VIBECODING_12_PROYECTOS.md rellenada desde _vibecoding_ship.json) + decisión CCA-F escrita + commit [S12] + tag vibecoding-s12.
- **Dónde**: DATA/README_SISTEMA.md (nuevo) · DATA/SYNAPSE/VIBECODING_12_PROYECTOS.md (retro) · DATA/SYNAPSE/_vibecoding_ship.json · D:/synapse-journal
- **Criterio de aceptación (definition of done)** — `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 12`:
  - [ ] DATA/README_SISTEMA.md existe con el mapa de DATA/_scripts (qué genera cada uno y en qué orden), hooks, skills y los 3 rituales (diario, viernes, sábado); menciona remap_inicio.js y verify_vibecoding.js _(verify: fichero)_
  - [ ] DATA/SYNAPSE/_vibecoding_ship.json tiene ≥12 entradas (verify corrido para S1-S12) y la retro lista los 12 con estado (shipped / parcial / no) + 1 lección por proyecto _(verify: fichero)_
  - [ ] Demo de 5' grabada recorriendo Home → Estudio → revisión semanal (enlace en el README) y decisión escrita: examen CCA-F (fecha post-Step 1) o no, y plan de la fase siguiente _(verify: manual — abrir el enlace de la demo y leer la decisión CCA-F en el README)_
  - [ ] Commit [S12] en joseph-md-app (+ tag vibecoding-s12) _(verify: git)_
- **Docs (verificadas 5-sep-2026)**: [Anthropic Academy — Claude Code in Action (Verify and Share · Plugins)](https://academy.claude.com/courses/claude-code-in-action) · [Claude Code — Create plugins (empaquetar skills/hooks propios)](https://code.claude.com/docs/en/plugins) · [Anthropic Academy — catálogo (22 cursos, prep CCA-F)](https://academy.claude.com)
- **Pasos diarios (45' cada uno)**:
  - **Mié 10-03 · 5' objetivo → spec del día**: README_SISTEMA.md: inventario de DATA/_scripts (generadores, remap, telemetría, revisión, verify), hooks y skills; orden del pipeline de corrimiento. Objetivo del día: índice completo, sin prosa.
  - **Jue 11-03 · construir con Claude Code**: Demo 5': grabar (OBS/Loom) Home → Estudio → revisión semanal; subir y enlazar desde el README.
  - **Mar 16-03 · construir con Claude Code**: Retro: correr node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js para S1-S11 y rellenar la tabla de VIBECODING_12_PROYECTOS.md con estado + 1 lección cada uno; qué se automatiza en el taper.
  - **Mié 17-03 · verificar en vivo (test/URL/dato)**: Decisión CCA-F: revisar los 5 dominios (Agentic Architecture 27% · Claude Code 20% · Tool Design & MCP 18% · Prompt Engineering 20% · Context Management 15%, según CALIDAD/Synapse.md) contra lo hecho; fijar fecha post-Step 1 (después del lun 20-dic-2027, provisional) o no.
  - **Jue 18-03 · doc + commit + preparar SHIP**: Commit final [S12] + tag vibecoding-s12 + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js 12 + journal (cierre).
- **SHIP**: SHIP S12: README + demo + retro desde verify + decisión CCA-F publicados (verify 12 → 4/4).

## Semanas 13-20 · TAPER por el ENCAPS (mantenimiento → deload total → cierre) · v6.00

> v7.03 (19-dic-2026 · D1 = lun 21-dic, +5 hábiles sobre la v7.02; nada se recorta): S11 cierra el mar 9-mar y su domingo, 14-mar, es el ENCAPS —PROTEGIDO— → su SHIP va el dom 21-mar · S12 cierra el jue 18-mar y su domingo ya lleva el SHIP S11 → su SHIP va el dom 28-mar · S13 vie 19 → lun 29-mar (5: salta jue 25 / vie 26, Semana Santa) · S14 mar 30-mar → lun 5-abr (5) · S15 mar 6 → vie 9-abr (4; cierra la misma semana que S14 → PC el dom 18-abr) · S16 lun 12 → mié 14-abr (3) · S17 jue 15 → mié 21-abr · S18 jue 22 → mié 28-abr · S19 jue 29-abr → mié 5-may · S20 jue 6 → lun 10-may (3; último día del vibecoding). S13-S16 = mantenimiento ≤15′/día con PC opcional de 30′ el domingo siguiente · S17-S20 = deload total (journal 5′ + audio), PC opcional y sin bloque mientras dure el SYNAPSE (hasta el vie 14-may); S20 cierra el lun 10-may, pero su domingo (dom 16-may) cae después → sin PC. El taper va entero en F3 y F4 (reinicio del Step 1 el mar 16-mar; F4 desde el lun 3-may): plantillasV6 pinta el 04:15 mientras dure.

### S13 · Mantenimiento 1: sensores verdes tras el último proyecto (S12) · MANTENIMIENTO (15'/día)

- **Semana**: vie 19-mar → lun 29-mar (5 días hábiles) · contexto (intensiva ENCAPS): S13 · vie 19 → lun 29-mar (F3, tramo 2 del Step 1 · mar 23-mar NBME 25, hito del Step 1 · jue 25 / vie 26-mar Semana Santa (SKIP); 5 hábiles)
- **Objetivo**: Que telemetría Anki, verify, revisión semanal y plan_checks sigan verdes sin construir nada nuevo, con 5 días hábiles (vie 19, lun 22, mar 23 —NBME 25 del Step 1—, mié 24 y lun 29-mar, en F3; la Semana Santa, sin vibecoding). El resto del bloque 04:15 = journal + lectura de docs.
- **Sensores**: `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js --sensores` · `node DATA/_scripts/anki_telemetria.js` · `node DATA/_scripts/gen_revision_semanal.js`
- **Días**:
  - **Vie 19-03 · sensores verdes (≤15')**: Sensores (≤15'): node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js --sensores → todo verde o anotar el rojo; nada más de teclado. Resto: journal 5' + lectura de docs.
  - **Lun 22-03 · 1 mejora pequeña (≤15')**: 1 mejora pequeña (≤15') al sensor que dio rojo en el paso 1 (o ninguna si todo verde); commit [S13].
  - **Mar 23-03 · journal + lectura de docs**: Journal 5' + lectura de docs (15'): 1 página de Claude Code docs pendiente del F1/F2 de las 12:30; sin construir.
  - **Mié 24-03 · retro semanal**: Retro semanal (≤15'): qué se rompió, qué sensor mintió, 1 línea por frente en el journal.
  - **Lun 29-03 · doc + commit + preparar SHIP**: Commit [S13] de lo que haya + journal + node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js --sensores (deja constancia en _vibecoding_ship.json).
- **Sábado/domingo**: domingo 4-abr PC (opcional, 30'): verify --sensores + retro de la semana; si descansas, marca ✓ igual.

### S14 · Mantenimiento 2: revisión semanal automática y export · MANTENIMIENTO (15'/día)

- **Semana**: mar 30-mar → lun 05-abr (5 días hábiles) · contexto (intensiva ENCAPS): S14 · mar 30-mar → lun 5-abr (F3, tramo 2 del Step 1; 5 hábiles)
- **Objetivo**: Sensores verdes con 5 días hábiles (mar 30, mié 31-mar, jue 1, vie 2 y lun 5-abr, en F3, tramo 2 del Step 1). Que la revisión del sábado se pre-genere sola (viernes 21:00) y que el export de progreso no dependa del navegador.
- **Sensores**: `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js --sensores` · `node DATA/_scripts/gen_revision_semanal.js`
- **Días**:
  - **Mar 30-03 · sensores verdes (≤15')**: Sensores (≤15'): verify --sensores; comprobar que la tarea programada del viernes 21:00 dejó la última revisión (DATA/USMLE/REVISIONES/S14_2027-03-27.md —S1 = semana del lun 21-dic—).
  - **Mié 31-03 · 1 mejora pequeña (≤15')**: 1 mejora pequeña (≤15'): la métrica que peor se lea en la revisión; commit [S14].
  - **Jue 01-04 · journal + lectura de docs**: Journal 5' + lectura de docs (15'); sin construir.
  - **Vie 02-04 · retro semanal**: Retro semanal (≤15') en el journal.
  - **Lun 05-04 · doc + commit + preparar SHIP**: Commit [S14] + journal + verify --sensores.
- **Sábado/domingo**: domingo 11-abr PC (opcional, 30'): verify --sensores + retro de la semana; si descansas, marca ✓ igual.

### S15 · Mantenimiento 3: sensores verdes (4 hábiles) · MANTENIMIENTO (15'/día)

- **Semana**: mar 06-abr → vie 09-abr (4 días hábiles) · contexto (intensiva ENCAPS): S15 · mar 6 → vie 9-abr (F3, tramo 2 del Step 1; 4 hábiles; cierra la misma semana que S14 → su PC, el dom 18-abr)
- **Objetivo**: Sensores verdes con 4 días hábiles (mar 6, mié 7, jue 8 y vie 9-abr, en F3, tramo 2 del Step 1): mantenimiento ≤15′, nada nuevo.
- **Sensores**: `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js --sensores`
- **Días**:
  - **Mar 06-04 · sensores verdes (≤15')**: Sensores (≤15'): verify --sensores; journal 5'.
  - **Mié 07-04 · 1 mejora pequeña (≤15')**: 1 mejora pequeña (≤15') o ninguna; commit [S15].
  - **Jue 08-04 · journal + lectura de docs**: Journal 5' + lectura de docs (15').
  - **Vie 09-04 · retro semanal**: Retro semanal (≤15') + commit [S15] + verify --sensores (el bloque S15 = mar 6, mié 7, jue 8 y vie 9-abr —F3, tramo 2 del Step 1—; el journal solo anota sueño y modo).
- **Sábado/domingo**: domingo 18-abr PC (opcional, 30'): verify --sensores + retro de la semana; S15 cierra la misma semana que S14 (su PC, el dom 11-abr) → su PC va el domingo siguiente, junto al de S16; si descansas, marca ✓ igual.

### S16 · Mantenimiento 4: sensores verdes + retro S13-S16 (3 hábiles) · MANTENIMIENTO (15'/día)

- **Semana**: lun 12-abr → mié 14-abr (3 días hábiles) · contexto (intensiva ENCAPS): S16 · lun 12 → mié 14-abr (F3, tramo 2 del Step 1; 3 hábiles)
- **Objetivo**: Llegar al deload total de S17 (desde el jue 15-abr) con todos los sensores verdes y el journal al día; 3 días hábiles (lun 12, mar 13 y mié 14-abr, en F3, tramo 2 del Step 1).
- **Sensores**: `node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js --sensores` · `node DATA/_scripts/anki_telemetria.js`
- **Días**:
  - **Lun 12-04 · sensores verdes (≤15')**: Sensores (≤15'): verify --sensores + telemetría Anki (backlog = 0 antes del deload total de S17); journal 5'.
  - **Mar 13-04 · 1 mejora pequeña (≤15')**: 1 mejora pequeña (≤15') o ninguna; commit [S16].
  - **Mié 14-04 · retro semanal**: Retro de S13-S16 (≤15') en el journal (mié 14-abr, último paso de este bloque, en F3): qué se mantiene en deload total, qué se apaga hasta el fin del vibecoding (lun 10-may, en F4). Commit [S16] + verify --sensores.
- **Sábado/domingo**: domingo 18-abr PC (opcional, 30'): verify --sensores + retro de S13-S16; el deload total arranca el jue 15-abr (S17).

### S17 · Deload total 1: journal 5' + audio · DELOAD (5'/día)

- **Semana**: jue 15-abr → mié 21-abr (5 días hábiles) · contexto (intensiva ENCAPS): S17 · jue 15 → mié 21-abr (F3 · jue 15-abr NBME 26, hito del Step 1; 5 hábiles)
- **Objetivo**: El 04:15 se reduce a 5' de journal + el audio B del SYNAPSE; el resto de la franja es dormir o Anki si hay backlog. Ningún teclado.
- **Días**:
  - **Jue 15-04 · journal 5' + audio (deload total)**: Journal 5' (objetivo del día del Step 1 · sueño · modo) + audio B (jue 15-abr: NBME 26 del Step 1, 07:00-12:30, F3). Nada más.
  - **Vie 16-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (vie 16-abr: tramo 2 del Step 1, F3).
  - **Lun 19-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (lun 19-abr: tramo 2 del Step 1, F3).
  - **Mar 20-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (mar 20-abr: tramo 2 del Step 1, F3).
  - **Mié 21-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (mié 21-abr: tramo 2 del Step 1, F3; el journal solo registra sueño y modo, sin juicios).
- **Sábado/domingo**: Opcional y sin bloque: solo si es día VERDE, hasta 30′ de verify --sensores; si no, nada (dom 25-abr).

### S18 · Deload total 2: journal 5' + audio · DELOAD (5'/día)

- **Semana**: jue 22-abr → mié 28-abr (5 días hábiles) · contexto (intensiva ENCAPS): S18 · jue 22 → mié 28-abr (F3, tramo 2 del Step 1; 5 hábiles)
- **Objetivo**: Igual que S17: tramo 2 del Step 1 (F3); el journal solo registra sueño y modo, sin juicios.
- **Días**:
  - **Jue 22-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (jue 22-abr: tramo 2 del Step 1, F3) · sueño · modo. Nada más.
  - **Vie 23-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (vie 23-abr: tramo 2 del Step 1, F3).
  - **Lun 26-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (lun 26-abr: tramo 2 del Step 1, F3).
  - **Mar 27-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (mar 27-abr: tramo 2 del Step 1, F3).
  - **Mié 28-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (mié 28-abr: tramo 2 del Step 1, F3; el journal solo registra sueño y modo).
- **Sábado/domingo**: Opcional y sin bloque: solo si es día VERDE, hasta 30′ de verify --sensores; si no, nada (dom 2-may).

### S19 · Deload total 3: journal 5' + audio · DELOAD (5'/día)

- **Semana**: jue 29-abr → mié 05-may (5 días hábiles) · contexto (intensiva ENCAPS): S19 · jue 29-abr → mié 5-may (F3 → F4 desde el lun 3-may, tramo 2 del Step 1; 5 hábiles)
- **Objetivo**: Igual que S17-S18. El SYNAPSE sigue con su audio B hasta el vie 14-may (última A-unit = cierre F2, en F4), después del último día del vibecoding (lun 10-may).
- **Días**:
  - **Jue 29-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (jue 29-abr: tramo 2 del Step 1, F3) · sueño · modo. Nada más.
  - **Vie 30-04 · journal 5' + audio (deload total)**: Journal 5' + audio B (vie 30-abr: tramo 2 del Step 1, F3).
  - **Lun 03-05 · journal 5' + audio (deload total)**: Journal 5' + audio B (lun 3-may: tramo 2 del Step 1, F4).
  - **Mar 04-05 · journal 5' + audio (deload total)**: Journal 5' + audio B (mar 4-may: tramo 2 del Step 1, F4).
  - **Mié 05-05 · journal 5' + audio (deload total)**: Journal 5' + audio B (mié 5-may: tramo 2 del Step 1, F4; el journal solo registra sueño y modo) · cierre del journal S13-S19: 3 líneas para la fase post-ENCAPS (qué vuelve a la franja 04:15 tras el lun 10-may, fin del vibecoding).
- **Sábado/domingo**: Opcional y sin bloque: solo si es día VERDE, hasta 30′ de verify --sensores; si no, nada (dom 9-may, último PC dentro del SYNAPSE, que cierra el vie 14-may).

### S20 · Cierre del plan: journal 5' (los 3 últimos hábiles) · fin del vibecoding · DELOAD (5'/día)

- **Semana**: jue 06-may → lun 10-may (3 días hábiles) · contexto (intensiva ENCAPS): S20 · cierre del plan: jue 6 → lun 10-may (F4, tramo 2 del Step 1; 3 hábiles; último día del vibecoding = lun 10-may)
- **Objetivo**: Solo 5' de journal a las 04:15 los tres últimos días del plan (jue 6, vie 7 y lun 10-may, en F4). Cero IA.
- **Días**:
  - **Jue 06-05 · journal 5' + audio (deload total)**: Journal 5' (jue 6-may: tramo 2 del Step 1, F4) · sueño · modo · 1 frase de identidad. Nada más.
  - **Vie 07-05 · journal 5' + audio (deload total)**: Journal 5'.
  - **Lun 10-05 · journal 5' + audio (deload total)**: Journal 5' (lun 10-may, último día del plan, en F4): cierre del journal del ciclo · nada de IA · qué vuelve a la franja 04:15 se decide en la revisión semanal del sáb 15-may.
- **Sábado/domingo**: Sin PC: S20 cierra el lun 10-may y su domingo, 16-may, cae después del cierre del SYNAPSE (vie 14-may) → PC = no, nada que desplazar. Qué vuelve a la franja 04:15 después se decide en la revisión semanal del sáb 15-may.

## Retro (rellenar en S12 desde `DATA/SYNAPSE/_vibecoding_ship.json`)

| S | Shipped (verify) | criterios_ok/total | Evidencia (commit/URL/test) | Lección |
|---|---|---|---|---|
| S1 | ☐ |  | | |
| S2 | ☐ |  | | |
| S3 | ☐ |  | | |
| S4 | ☐ |  | | |
| S5 | ☐ |  | | |
| S6 | ☐ |  | | |
| S7 | ☐ |  | | |
| S8 | ☐ |  | | |
| S9 | ☐ |  | | |
| S10 | ☐ |  | | |
| S11 | ☐ |  | | |
| S12 | ☐ |  | | |
