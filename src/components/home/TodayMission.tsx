import React, { useRef, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Animated, Platform } from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius } from '../../theme/tokens';
import { DesktopColors } from '../../theme/desktopStyles';
import { MIR_DIAS, mirSesionDe, capUrl } from '../../lib/mirDailyPlan';
import { MIR_MANT_META } from '../../lib/mirMantenimiento';
import { QBQ, DIAS, DIAS_T2, estadoUSMLE, etiquetaDiaUSMLE, esFilaT2, TIPO_FILA_T2_LABEL, esHito } from '../../lib/usmleStep1Daily';
import { guiaUsmleDe, guiaUsmleEnRango } from '../../lib/usmleGuia';
import type { GuiaBloque } from '../../lib/guia';
import { fmtMin, partesFranja, aMinutos, moverGuia } from '../../lib/guia';
import GuiaBloqueCard from '../GuiaBloqueCard';
import { fechasRealesEnTexto, reemplazosCorrida } from '../../lib/corridaTexto';
import { mirObsUrl, usmleObsUrl, encapsObsUrl, OBS_MAPA_URL } from '../../lib/obsidianMap';
import { vibeDiaDe, vibeProyectoEnFecha, vibeTaperEnFecha, vibeJournalUrl, VIBE_TIPO_LABEL, VIBE_ROTACION_ICON, VIBE_META } from '../../lib/vibecodingPlan';
import {
  semanaStep1, semanaLabel, leerModo, guardarModo, minimoPorFrente, MODO_INFO, ModoNivel, Frente,
} from '../../lib/homeBriefing';
import { FECHAS_V6, faseV6, faseV6Info, fechaPlanDe, corridaS1De } from '../../lib/fechasV6';
import type { Turno } from '../../lib/fechasV6';
import { plantillaDelDia } from '../../lib/plantillasV6';
import type { BloqueV6, PlanBloque, PlantillaDia } from '../../lib/plantillasV6';
import {
  infoTurno, guardarTurno, desmarcarTurno, onTurnosChange, pullTurnos, semanaLS, addDiasISO, dowCorto,
  TURNO_INFO, TURNOS_V6, VARIANTES_HORA, aplicaTurno,
} from '../../lib/serumsTurnos';
import { DIAS as RESEARCH_DIAS } from '../../lib/researchDailyPlan';
import { DIAS_2027 as RESEARCH_DIAS_2027 } from '../../lib/researchDailyPlan2027';
import { dermaDiaDeConCiclo2 } from '../../lib/dermaCiclo2';
import { mirGuiasDe } from '../../lib/mirGuia';
import { dermaGuiaPar, accessDermaOK, dermaCasoUrl } from '../../lib/dermaGuia';
import { aurumDiaDe } from '../../lib/aurumDailyPlan';
import { livDiaDe } from '../../lib/livianoStudyPlan';
import { synDiaDe } from '../../lib/synapseDailyPlan';
// v6.02c (E4 · ENCAPS 16:15 + Research): guías «qué · cuánto · cómo» + botones directos (runner BANCO_PROPIO · recurso del átomo · Obsidian)
import { guiaEncapsDe, sesionEncapsDe, encapsSabadoDe, guiaEncapsSabadoDe, sesionEncapsSabadoDe, estadoRunnerEncaps, evalBloqueadaEncaps, ENCAPS_F2_FECHAS } from '../../lib/encapsGuia'; // v6.06: + carril SÁBADO de la intensiva · v6.06 (fix): + su guía y sus runners
import {
  encapsMananaDe, guiaEncapsMananaEnRango, guiaEncapsTardeDe, guiaEncapsAnkiDe, guiaEncapsCifrasAmDe, theomedSabadoDe, guiaTheomedPrepDe, guiaTheomedVivoDe, encapsDomingoDe,
  guiaEncapsDomingoDe, ENCAPS_MANANA_META, ENCAPS_MINIMO, encapsRecuperaDe, guiaEncapsRecuperaDe, encapsRecuperasDe,
} from '../../lib/encapsManana'; // v6.07: mañana ENCAPS (lun · mié · vie) + 18:00 + Anki 05:30 + clase EN VIVO del sábado + ENCAPS opcional del domingo · v6.09 (fix): + recuperación fija del domingo
import { guiaFijaDe, guiaSueltaDe, retocarMananaDe } from '../../lib/bloquesSueltos'; // v7.06
import { enHorarioFinal, textosFinales } from '../../lib/horarioFinal'; // v8.0
import { guiaResearchDe, GUIA_RESEARCH_MINIMO } from '../../lib/researchGuia';
import { REC as RESEARCH_REC } from '../../lib/researchDailyPlan';
import { researchObsUrlDay } from '../../lib/obsidianResearchMap';
// v6.02c (E5 · resto del día): guías «qué · cuánto · cómo» de vibecoding · SYNAPSE · Business · AURUM · LIVIANO · revisión · SHIP · Feynman
import { guiaVibeDe, guiaSynapseDe, guiaSynapseColaDe, guiaSynapseRecDe, guiaShipDe, guiaFeynmanDe, feynmanDentroShipDe, guiaAurumDe, guiaAurumSabadoDe, guiaLivianoDe, guiaBusinessDe, guiaRevisionDe, revisionFicheroDe, revisionSabadoDe } from '../../lib/rutinaGuia';
import { aurumObsUrl } from '../../lib/aurumDailyPlan';
import { bizDiaDe } from '../../lib/businessStudyPlan';
import { useHoyReal, useSelDeHoy } from '../../lib/useHoyReal'; // c45: con la pestaña abierta de un día para otro, la misión y el modo pasan al día nuevo
import { TIPO_RD_FORZADO } from '../../lib/researchData'; // v7.06
/** v6.02c (E4): átomo de Research de una fecha ISO (ciclo 1 + ciclo 2), o undefined. */
const researchAtomoDe = (iso: string) => (TIPO_RD_FORZADO[iso] === 'derma' ? undefined : [...RESEARCH_DIAS, ...RESEARCH_DIAS_2027].find((x) => x.fecha === iso)); // v7.06: mar 29-dic = Derma d3
/** v6.02c (E5): 1.er enlace https de una guía (paso o recurso) — botón directo «al recurso de hoy». */
const primerEnlace = (g: GuiaBloque | null | undefined, re: RegExp = /^https?:/): string | null =>
  !g ? null : (g.pasos.find((p) => p.enlace && re.test(p.enlace.url))?.enlace?.url ?? g.recursos.find((r) => re.test(r.url))?.url ?? null);
/** v7.01d (5-dic-2026): enlace del «ANEXO cifras HH:MM · <día>» de GoodNotes del paso de cifras ENCAPS (encapsManana; solo si el chat ENCAPS ya lo publicó y está en
 *  DATA/ENCAPS/_cifras_anexo_f1.json): las cifras se leen de ahí, no de la tabla CIFRAS_CRITICAS ni del Explorador de Anki */
const anexoCifrasDe = (gs: (GuiaBloque | null | undefined)[]): string | null => gs.map((g) => primerEnlace(g, /^https:\/\/web\.goodnotes\.com\/s\//)).find(Boolean) ?? null;
/** v7.01d: ¿la guía lleva un paso de cifras ENCAPS (las del día o las de otro día en la pizarra)? */
const conCifrasEncaps = (g: GuiaBloque | null | undefined): boolean => !!g && g.pasos.some((p) => /^Cifras y plazos de |^Pizarra del mes · hoy con las cifras/.test(p.que));
const ANKIWEB = 'https://ankiweb.net/decks';
const vsRevision = (iso: string) => `vscode://file/D:/joseph-md-app/DATA/USMLE/REVISIONES/${revisionFicheroDe(revisionSabadoDe(iso))}`; // v6.09b: el domingo de llegada (dom 22-nov) abre la del sábado sin sesión de la víspera
/**
 * v6.02c F2 (E6) · CABECERA de un bloque con guía = «la guía manda»: la franja real (unión de las franjas de la guía) y sus títulos, en vez
 * del texto genérico de la plantilla, que la contradecía (lun 19-oct: 05:00 decía «pasada FSRS… stress set» el día que se CONFIGURA el mazo
 * vacío; 07:15-12:00 decía «UWSA1 (160Q, 09:00-13:00)» con la guía empezando a las 08:50 y terminando a las 13:00; 18:00 decía «bloque timed
 * mixto» el día del Day-After del UWSA1).
 */
function spanGuias(gs: GuiaBloque[]): { ini: string; fin: string } | null {
  const ps = gs.map((g) => partesFranja(g.franja)).filter((x): x is { ini: string; fin: string } => !!x);
  if (!ps.length) return null;
  const ini = ps.reduce((a, x) => (aMinutos(x.ini) < aMinutos(a) ? x.ini : a), ps[0]!.ini);
  const fin = ps.reduce((a, x) => (aMinutos(x.fin) > aMinutos(a) ? x.fin : a), ps[0]!.fin);
  return { ini, fin };
}
/** Título de una guía sin el subtítulo (lo que va tras « — ») y sin el paréntesis final, recortado para la cabecera. */
const tituloCorto = (t: string, n = 46): string => {
  const x = (t.split(' — ')[0] ?? t).replace(/\s*\([^()]*\)\s*$/, '');
  return x.length > n ? x.slice(0, n - 1).trimEnd() + '…' : x;
};
/** Nombre del bloque sin la descripción genérica de la plantilla: «USMLE · BLOQUE PRINCIPAL (Anki → Pre-test…)» → «USMLE». */
const nombreBase = (n: string): string => {
  const i = n.indexOf(' · ');
  const base = (i > 0 ? n.slice(0, i) : n).replace(/\s*\([^()]*\)\s*$/, '') || n;
  return base === 'IA' ? 'IA · VIBECODING' : base;
};

/**
 * TodayMission — "MISIÓN DE HOY" del cockpit (Home). Línea de tiempo REAL del Google
 * Calendar v5.5 (IA 04:15 · USMLE Anki AM 05:00 · USMLE 07:15-12:00 principal · MIR 15:15 · ENCAPS 16:15 1h · LIVIANO 17:15 · USMLE eval 18:00)
 * con el tema del día de cada plan (mirDailyPlan / usmleStep1Daily) y accesos
 * directos: ProMIR ↗ · Qbankly (◆ Edge) · ◆ Obsidian (nota madre donde caen los APEX).
 * El bloque en curso se resalta con "AHORA". Fase = detect_phase del orquestador.
 *
 * v5.7 (5-sep-2026):
 *  · bloque 04:15 enlazado al PROYECTO DE LA SEMANA del vibecoding (src/lib/vibecodingPlan.ts, S1-S12):
 *    paso del día + docs ↗; el ✓ diario vive en SYNAPSE → ⚡ run (PlanKey 'vibecoding').
 *  · selector de MODO del día (VERDE / ÁMBAR / ROJO, localStorage 'jmd-modo', default VERDE) según
 *    DATA/PROTOCOLO_MODO_MINIMO.md: cada bloque muestra su mínimo cuando el nivel no es VERDE.
 *  · chip "S N/STEP1_SEMANAS" (semana del Step 1) y "DELOAD" en las semanas post-NBME 26 / post-NBME 28.
 * v5.10-b (12-sep-2026, gaps_v3b_synapse 2/4/5):
 *  · FRENO 04:55: cuenta atrás en la tarjeta 04:15 (solo mientras la hora está dentro del bloque): "commit selectivo / nota de estado en
 *    m:ss" y, desde las 04:55, "COMMIT SELECTIVO · Anki 05:00 en m:ss". Regla: si el día se recorta pierde el proyecto, nunca el Anki.
 *  · botón "📓 journal" → D:/synapse-journal/journal/<semana ISO>.md (vscode://; node DATA/_scripts/journal_hoy.js lo crea).
 *  · S13-S20 (taper: mantenimiento ≤15' / deload total) se muestran desde VIBE_TAPER cuando ya no hay proyecto.
 * v6.00 (6-oct-2026 · V6_ESPEC §F):
 *  · faseActual(iso) = etiqueta de fechasV6.faseV6 (F1 · TRANSICIÓN · F2 · LIBRE post-ENCAPS · F3 · F4 · EXAMEN · F5).
 *  · los bloques salen de plantillasV6.plantillaDelDia(iso, turno) (adiós a los bloques fijos de F1 escritos a mano): F1 = los de hoy
 *    (+ SYNAPSE 12:30, R↔D 13:30 y AURUM 14:15, que ya estaban en el Calendar) · F2 intensiva ENCAPS · F3 + 16:15 REENTRADA · F4 por turno.
 *  · desde serums.inicio: selector de TURNO del día (M · T · L · G + variante de hora del T) que re-renderiza la plantilla y se guarda
 *    con serumsTurnos.guardarTurno, + vista semanal (L-S) para pre-cargar el rol del mes.
 *  · banner 🛡 DÍA PROTEGIDO (fechasV6.esProtegido) · en F2 tarjeta «Step 1 en PAUSA» · chip semanaLabel (S n/41 · PAUSA · ENCAPS).
 *  · modo ÁMBAR: secundarios a 30' (mínimo DJ-4), MIR Anki + 25Q (1 h) · ROJO: la fila no hecha va al COLCHÓN (ya no hay remap).
 * v6.01 (10-oct-2026): corrimiento del D1 al lun 12-oct (F1 = D1-D57; STEP1_SEMANAS = 40 → chip S n/40): F1 ya no tiene C1/C2, así que
 *  el texto ROJO dice que el día perdido de F1 pasa al tramo 2 el 31-dic (disparador (f)); faseActual: antes del D1 = ≤ dom 11-oct.
 * v6.02 (17-oct-2026): corrimiento del D1 al lun 19-oct (F1 = D1-D52, D52 = NBME 28 mié 30-dic; STEP1_SEMANAS = 39 → chip S n/39): sin
 *  cambio de lógica (todo sale de fechasV6 / usmleStep1Daily); faseActual: antes del D1 = ≤ dom 18-oct.
 * v6.03 (20-oct-2026): corrimiento del D1 al mié 21-oct (lun 19 y mar 20 sin estudio; F1 = D1-D50, D1 = UWSA1, D50 = NBME 28 mié 30-dic;
 *  STEP1_SEMANAS = 39 → chip S n/39, S1 = semana del lun 19-oct): sin cambio de lógica; faseActual: antes del D1 = ≤ mar 20-oct (lun 19 y
 *  mar 20 = CORRIDO por fechasV6.corridaS1De, sin alias ni reparto). Las guías del resto del día (rutinaGuia) siguen al plan: el SYNAPSE
 *  del día del UWSA1 (mié 21) va a las 07:25 y el de los NBME (martes) a las 13:00.
 * v6.05 (24-oct-2026): del lun 19 al dom 25-oct sin estudio → D1 = lun 26-oct (UWSA1; F1 = D1-D47, D47 = NBME 28 mié 30-dic; STEP1_SEMANAS
 *  = 42 → chip S n/42, S1 = semana del lun 26-oct): sin cambio de lógica; faseActual: antes del D1 = ≤ dom 25-oct (lun 19 → dom 25 = CORRIDO
 *  por fechasV6.corridaS1De; la capa de alias/reparto v6.04a queda inerte, sin borrar). Las guías del resto del día (rutinaGuia) siguen al
 *  plan: el SYNAPSE del día del UWSA1 (lun 26) va a las 07:25 y el de los NBME (vie 6-nov · vie 27-nov · vie 18-dic · mié 30-dic) a las
 *  13:00; el OUTPUT de Business de esos viernes de NBME pasa entero al sábado 07:45-08:25.
 * v6.06 (31-oct-2026): la semana del lun 26-oct tampoco se estudió → D1 = lun 2-nov (UWSA1; F1 = D1-D42, D42 = NBME 28 mié 30-dic;
 *  STEP1_SEMANAS = 41 → chip S n/41, S1 = semana del lun 2-nov): sin cambio de lógica en el ámbito de la rutina; faseActual: antes del D1 =
 *  ≤ dom 1-nov (lun 19-oct → dom 1-nov = CORRIDO). Las guías del resto del día (rutinaGuia) siguen al plan: SYNAPSE del UWSA1 (lun 2-nov) a
 *  las 07:25 y de los NBME (vie 13-nov · vie 4-dic · vie 18-dic · mié 30-dic) y del SIM 100Q #7/#8 (vie 26-feb / vie 5-mar) a las 13:00; el
 *  OUTPUT de Business de un viernes de NBME o de SIM 11:00 pasa entero al sábado; SYNAPSE y vibecoding siguen en F3 tras el ENCAPS (mar 16 /
 *  vie 19-mar) y AURUM cierra en el SERUMS (D124-D130 = lun 3 → mar 11-may, 30′ en tiempo muerto).
 * v6.02c (18-oct-2026, E1 · SOLO USMLE + el hueco común): `contenidoBloque` puede devolver `guias: GuiaBloque[]` (formato común de
 *  src/lib/guia.ts) y el render las pinta debajo del bloque con <GuiaBloqueCard compacto> — cada plan rellena las suyas en su `case`.
 *  USMLE: 05:00 / 07:00-12:00 / 18:00 = usmleGuia.guiaUsmleEnRango; botón Qbankly en https (cualquier navegador: «UWSA1 ↗» el D1,
 *  «NBME n ↗» los hitos, «uWorld ↗» el resto) con «◆ Edge» como alternativa; las franjas USMLE sin bloque en la plantilla del día
 *  (Anki del sábado/domingo) salen al final como «🇺🇸 USMLE fuera de los bloques».
 *
 * v6.02c (18-oct-2026, E3 · SOLO MIR + R↔D/Derma): MIR → `guias` = mirGuia.mirGuiaDe(iso, b.ini) (D1-D10 medidos · D11+ y banqueo por
 *  regla; desplazada a la hora del turno en el SERUMS) + botón «Tier C ↗» / «MIR Q ↗» en el banqueo · Derma → `guias` = dermaGuia (plan A
 *  AccessDerma o PLAN B con el acceso remoto caducado, según la preferencia «AccessDerma renovado» de Derma › HOY; por defecto plan B) +
 *  botón directo «Caso #n ↗» (plan A) o «Plan B ↗» + «AccessDerma ↗» y el aviso de renovación en el sub.
 * v6.02c (18-oct-2026, E4 · SOLO ENCAPS 16:15 + Research): ENCAPS F1 → sesión de encapsGuia (PRE-TEST DE ARRANQUE lun 26 / mar 27-oct en v6.05, mié 21 / jue 22-oct en v6.03, lun 19 / mar 20-oct en v6.02 ·
 *  BANCO · MINI-SIM) con botones «Pre-test/Banco/Mini-sim ↗» (runner BANCO_PROPIO publicado en /encaps/bp) · «Eval ↗» · ◆ Obsidian del CÓDIGO
 *  · «Claude ↗» (proyecto del área) + `guias` = guía de la hora · Research → `guias` = researchGuia.guiaResearchDe (átomo del día) + botón
 *  al recurso 1 + ◆ Obsidian; en la pausa de átomos, la guía de 30′ «Research mínimo».
 * v6.02c (18-oct-2026, E5 · RESTO del día + Home completo): cada bloque lleva su guía (src/lib/rutinaGuia.ts) y un botón directo:
 *  vibecoding (docs ↗ · 📓 journal + guía del día; sáb = SHIP + SYNAPSE A/B/C con «SYNAPSE A ↗»; dom = Feynman opcional) · Anki (AnkiWeb ↗ +
 *  el vídeo pendiente de la guía USMLE si lo hay) · SYNAPSE (A/B/C ↗; lun 19 = 07:25 por el UWSA1, NBME = 13:00) · Business NUEVO (13:00-13:25;
 *  ▶ tramo del día · ◆ 01_PULSO) · AURUM (▶ vídeo CONCRETO · ◆ nota del día) · LIVIANO (lectura ↗ · ◆ concepto madre) · revisión del sábado
 *  (abre S<NN>_<sábado>.md · método ↗). El sábado el Home muestra también el SHIP/PC 15:00, el Business del tracker y el Anki 19:00; el domingo,
 *  el Feynman y el Anki opcionales (plantillasV6).
 * v6.02c F2 (18-oct-2026, pulido de las guías · hallazgos E6): la CABECERA de un bloque con guía la manda la guía — hora = unión de sus
 *  franjas (lun 19: USMLE 07:15 → 13:00), nombre sin la descripción genérica de la plantilla, tema = título(s) de la guía con su hora y la
 *  línea «🧭 la guía manda» (AHORA/✓ por las franjas de la guía) · MIR D1: botón «5Q extra ↗» (1.ª de las 5 preguntas ciegas de las 15:23) ·
 *  el SYNAPSE del lun 19 (07:25) sale una sola vez: la guía USMLE parte la preparación del UWSA1 en 07:15-07:25 y 07:55-08:50.
 * v6.07 (dom 8-nov-2026 · D1 = lun 9-nov · PLAN_PRIMER_PUESTO_2027-I): bloques ENCAPS nuevos de plantillasV6 con su guía (src/lib/encapsManana.ts,
 *  GENERADO por gen_encaps_manana.js): encaps-am (lun · mié · vie 07:15-12:00, las 7 franjas del protocolo) · encaps-pm (18:00 «cifras, normas y
 *  flashcards») · theomed-prep + theomed-vivo (sáb 14:45 / 15:00-17:00) · encaps-dom (domingo, opcional 4 h, FLEXIBLE) + los 15′ de repasos ENCAPS
 *  dentro del Anki 05:00 (v6.09b: 05:20-05:45 lun · mié · vie y jue 31-dic · 05:30-05:45 mar · jue; si la guía USMLE no ocupa ya esa franja) · botones solo al campus de Theomed. Bloques FLEXIBLES sin hora fija
 *  (encaps-dom · PC y Feynman del domingo): la cabecera muestra su hora «flexible · …» (sin AHORA/✓ por reloj) y sus guías la misma etiqueta en vez
 *  de la franja de ejemplo. Mínimo del modo (ÁMBAR/ROJO) de los bloques ENCAPS nuevos = encapsManana.ENCAPS_MINIMO (la mañana ENCAPS es el bloque
 *  PRINCIPAL de lun · mié · vie: en ROJO conserva su mínimo); el ENCAPS del domingo es opcional (sin mínimo). Pie: revisión del sábado a las 14:00.
 * Colores por-segmento en JOYA APAGADA (mapeo cognitivo NASA), tokens v4:
 * ENCAPS→teal · MIR→gold(amber) · USMLE→jade(green) · Obsidian→amethyst(purple) · Edge→sapphire(blue)
 */
const AMBER = Colors.amber;   // MIR — champagne (gold)
const GREEN = Colors.green;   // USMLE — jade
const TEAL = Colors.teal;     // ENCAPS — muted teal
const EDGE = Colors.blue;     // Edge/Qbankly — sapphire
const OBS = Colors.purple;    // Obsidian — amethyst
const CORAL = Colors.coral;   // SERUMS / protegido

const MONO = Platform.OS === 'web' ? "'JetBrains Mono', 'SF Mono', monospace" : undefined;
const MODO_COLOR: Record<ModoNivel, string> = { VERDE: Colors.green, AMBAR: Colors.amber, ROJO: Colors.coral };
/** v6.00: color por plan del bloque (plantillasV6.PlanBloque). */
const PLAN_COLOR: Record<PlanBloque, string> = {
  usmle: GREEN, encaps: TEAL, mir: AMBER, 'research-derma': EDGE, aurum: Colors.gold, liviano: AMBER, synapse: OBS, vibecoding: OBS,
  serums: CORAL, gimnasio: Colors.muted, vida: Colors.muted, revision: Colors.champagne, business: Colors.brass,
};
const PLAN_FLAG: Record<PlanBloque, string> = {
  usmle: '🇺🇸', encaps: '🇵🇪', mir: '🇪🇸', 'research-derma': '🔬', aurum: '🪙', liviano: '⚖️', synapse: '🧠', vibecoding: '🧠',
  serums: '🏥', gimnasio: '🏋️', vida: '·', revision: '📋', business: '📈',
};
const TURNO_COLOR: Record<Turno, string> = { M: AMBER, T: EDGE, L: GREEN, G: CORAL };

function openUrl(u: string) { Linking.openURL(u).catch(() => {}); }
export function todayISO(): string {
  try { const d = new Date(); const z = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }
  catch { return '2026-06-10'; }
}
/**
 * Fase del plan (V6_ESPEC §A1/§F) para el chip y la Cockpit Status Bar. Exportada.
 * v6.00: etiqueta de fechasV6.faseV6 — antes FASE 4…9 del orquestador (v5.20: FASE 7 = Step 1 principal hasta el 22-feb).
 */
export function faseActual(iso: string): string {
  return faseV6Info(iso).etiqueta; // antes del D1 (v6.06: ≤ dom 1-nov · v6.05: ≤ dom 25-oct · v6.03: ≤ mar 20-oct · v6.02: ≤ dom 18-oct · v6.01: ≤ 11-oct · v6.00: ≤ 6-oct) faseV6 ya devuelve F1
}
function nowMin(): number { try { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); } catch { return 0; } }
const hm = (s: string) => { const [h, m] = s.split(':').map(Number); return (h as number) * 60 + (m as number); };
/** v6.02c · ¿la franja 'HH:MM–HH:MM' de una guía está en curso a `ahora` (minutos)? */
const enFranja = (franja: string, ahora: number): boolean => { const m = /^(\d{2}:\d{2})–(\d{2}:\d{2})$/.exec(franja); return !!m && ahora >= hm(m[1] as string) && ahora < hm(m[2] as string); };

/** Etiqueta corta MIR del día (para el briefing/status bar). null si no hay sesión MIR (v6.00: incluye mantenimiento y extensión). */
export function mirLabelDe(iso: string): string | null {
  if (corridaS1De(iso)?.tipo === 'sin_sesion') return null; // v6.02d: día corrido (lun 19) → sin sesión
  const s = mirSesionDe(fechaPlanDe(iso, 'mir')); // v6.02d: semana 1 corrida → la sesión de la fecha de plan
  if (!s) return null;
  if (s.tipo === 'plan') return `MIR ${MIR_DIAS.filter((x) => x.fecha === s.dia.fecha).map((x) => `D${x.d}`).join(' + ')} · ${s.dia.asignatura}`; // v7.09: el lun 4-ene son dos (D8 + D9)
  return `MIR M${s.dia.d}/${MIR_MANT_META.totalDias} · ${s.dia.asignatura}`;
}
/**
 * Etiqueta corta ENCAPS del día (para el briefing). F1 = la sesión de las 16:15 (encapsGuia) · F2 = la intensiva · null sin sesión.
 * v6.05: antes el briefing ponía el texto fijo «ENCAPS · tema del cronograma» también los días sin sesión (sáb 24 / dom 25).
 */
export function encapsLabelDe(iso: string): string | null {
  // v6.09 (17-nov): un domingo de llegada (dom 22-nov) sigue sin sesión en corrida_s1 pero lleva la recuperación fija del viaje → su etiqueta (más abajo)
  if (corridaS1De(iso)?.tipo === 'sin_sesion' && !encapsRecuperaDe(iso)?.llegada) return null;
  // v6.07: lun · mié · vie de F1 = MAÑANA ENCAPS (07:15-12:00) además de la sesión de las 16:15 · sábado = clase EN VIVO · domingo = opcional
  // v6.07a (lun 9-nov, revisión): en la semana corrida la mañana y la sesión de las 16:15 salen de los BLOQUES del día (su fecha de plan): antes la
  //   mañana iba con la fecha real (el mié 11 del UWSA1 decía «mañana 2/22») y el reparto tomaba la parte del propio fin de semana
  // v6.10w (remate): también un día con bloques EXTRA de corrida_s1 entre semana (lun 4-ene: el ENCAPS de las 09:45 hace la sesión del sáb 2-ene)
  const pc = corridaS1De(iso) || FECHAS_V6.corrida_s1.extra?.[iso] ? plantillaDelDia(iso) : null;
  // v6.10w (remate · revisión cobertura): un día con DOS bloques «encaps» (lun 4-ene: el RE-SCAN de la intensiva, sin fecha de plan, y el ENCAPS de las 09:45 que
  //   hace la sesión del sáb 2-ene) → la sesión es la del bloque con fecha de plan; el otro y la clase en diferido fija del día (encaps-rec) van delante y detrás.
  //   Antes cogía el primero (el RE-SCAN), no encontraba sesión y la etiqueta decía «ENCAPS 10:45 recuperación del viaje (fija)»
  const bAm = pc?.bloques.find((b) => b.id === 'encaps-am');
  const bEs = pc?.bloques.filter((b) => b.id === 'encaps') ?? [];
  const b16 = bEs.find((b) => b.fechaPlan && b.fechaPlan !== iso) ?? bEs[0];
  const bOtro = bEs.length > 1 ? bEs.find((b) => b !== b16) : undefined;
  const recDia = encapsRecuperaDe(iso);
  const bRec = recDia && !recDia.llegada && new Date(iso + 'T12:00:00Z').getUTCDay() !== 0 ? pc?.bloques.find((b) => b.id === 'encaps-rec') : undefined;
  const corto = (n: string): string => n.replace(/^ENCAPS · /, '').replace(/\s*\(.*$/, '').replace(/:.*$/, '');
  const am = pc ? (bAm ? encapsMananaDe(bAm.fechaPlan ?? iso) : null) : encapsMananaDe(iso);
  // v7.00 (corrector): el colchón (jue 24 y jue 31-dic) no es la «mañana 0/21»
  const pre = am ? (am.fase === 'colchon' ? `ENCAPS COLCHÓN ${am.colchon ?? '?'}/${am.colchones ?? 2} · simulacro Theomed` : `ENCAPS mañana ${am.n}/${am.de} · ${am.resumen.split(' · ')[0]}`) : null;
  const s = pc ? (b16 ? sesionEncapsDe(b16.fechaPlan ?? iso) : null) : sesionEncapsDe(fechaPlanDe(iso, 'encaps')); // v6.06a: semana corrida → la sesión de la fecha de plan (como mirLabelDe)
  if (s) {
    // v7.02e (stopgap): la 16:15 que CORRIGE los pre-tests de arranque (gen_encaps_guia.js › guiaCorreccion) no es «banco II-5» (tipo como texto: vale también con
    //   un encapsGuia.ts generado antes de la v7.02e)
    const tarde = (s.tipo as string) === 'correccion' ? `D${s.dia} · corrección de los pre-tests`
      : s.tipo === 'pretest' ? `D${s.dia} · pre-test ${s.pretest?.parte ?? 1}/${s.pretest?.de ?? 2}` : s.tipo === 'minisim' ? `D${s.dia} · mini-sim 25Q` : `D${s.dia} · banco ${s.codigo ?? ''}`.trim();
    // v6.07d: la hora real del bloque (los domingos de plan va a las 16:00 o a las 15:00), no «16:15» fijo
    // v7.00b (revisión): en orden de hora (sáb 5-dic: la recuperación 1/2 de las 04:15 iba antes del mini-sim de las 04:45; antes salía detrás) · v7.00c: el
    //   mini-sim va primero (04:15) y la recuperación 1/2 detrás (05:15): «ENCAPS 04:15 D5 · mini-sim 25Q + 05:15 recuperación 1/2»
    if (bOtro || bRec) return `ENCAPS ${[bOtro ? `${bOtro.ini} ${corto(bOtro.nombre)}` : null, `${b16?.ini ?? '16:15'} ${tarde}`, bRec ? `${bRec.ini} ${corto(bRec.nombre)}` : null].filter((x): x is string => !!x).sort((a, b) => a.slice(0, 5).localeCompare(b.slice(0, 5))).join(' + ')}`;
    // v7.00d (mar 1-dic-2026): un sábado con la clase en vivo y una pieza suelta de las 16:15 de otra fecha de plan (sáb 12-dic 04:45: el banco III-5 del jue 3) nombra las dos
    const vivS = !pre && pc?.bloques.some((b) => b.id === 'theomed-vivo') ? theomedSabadoDe(iso) : null;
    if (vivS?.vivo) return `ENCAPS ${b16?.ini ?? '16:15'} ${tarde} + 15:00 Theomed EN VIVO · ${vivS.vivo}`;
    return pre ? `${pre} + ${b16?.ini ?? '16:15'} ${tarde}` : `ENCAPS ${tarde}`;
  }
  // v6.07a ronda 3: sáb 14 de la corrida = mañana del vie 13 + la clase EN VIVO de Theomed del propio sábado
  const vivPc = pc?.bloques.some((b) => b.id === 'theomed-vivo') ? theomedSabadoDe(iso) : null;
  if (pre && vivPc?.vivo) return `${pre} + 15:00 Theomed EN VIVO · ${vivPc.vivo}`;
  if (pre) return pre;
  const viv = theomedSabadoDe(iso);
  // v6.06: carril SÁBADO de la intensiva (v6.08: 14:00-15:00, pendiente F1 que no cupo en el carril B lun-jue); v6.08: si además hay
  // clase en vivo de Theomed (sábados de F2), la etiqueta nombra las dos cosas
  const sab = encapsSabadoDe(iso);
  const repo = sab ? `reposición F1 ${sab.tipo === 'mini_sim' ? 'mini-sim 25Q' : sab.codigo ?? ''}`.trim() : null;
  if (repo && viv?.vivo) return `ENCAPS · sáb ${sab!.ini} ${repo} + 15:00 Theomed EN VIVO · ${viv.vivo}`;
  // v6.10z: un sábado con bloque ENCAPS fijo (sáb 28-nov 07:15: el Theoesencial que no cupo el lun 23) lo nombra delante de la clase en vivo
  // v6.10z-d: todos los del sábado, por hora (sáb 28-nov: 05:30 · 08:10 · 14:30 las tres tandas de 10Q del banqueo + 07:15 el Theoesencial)
  const recSab = new Date(iso + 'T12:00:00Z').getUTCDay() === 6 ? encapsRecuperasDe(iso).map((r) => `${r.ini} ${corto(r.nombre)}`).join(' + ') : '';
  if (viv?.vivo) return `ENCAPS · sáb ${recSab ? `${recSab} + ` : ''}15:00 Theomed EN VIVO · ${viv.vivo}`;
  if (recSab) return `ENCAPS · sáb ${recSab}${repo ? ` + ${sab!.ini} ${repo}` : ''}`;
  const domE = encapsDomingoDe(iso); // v6.07d: la etiqueta sale de encapsManana (domingos de 2 h con banqueos o con el simulacro solo)
  // v6.09 (fix revisión 16-nov, joseph 4): domingo con recuperación FIJA (v6.09, 17-nov: dom 22-nov 15:00, domingo de llegada; antes dom 29-nov 07:15): va primero en la etiqueta
  const recE = encapsRecuperaDe(iso);
  // v7.00d (mar 1-dic-2026): la recuperación fija de otro domingo pintada hoy como pieza suelta (dom 13-dic 04:15: la del dom 6) va primero, como la propia
  const bRecPz = pc?.bloques.find((b) => b.id === 'encaps-rec' && !!b.fechaPlan && b.fechaPlan !== iso);
  if (bRecPz && !recE) return `ENCAPS ${bRecPz.ini} recuperación (fija)${domE ? ` + ${domE.etiqueta.replace(/^ENCAPS · /, '')}` : ''}`;
  if (recE) return `ENCAPS ${recE.ini} ${/clases en diferido/.test(recE.nombre) ? 'clases en diferido' : 'recuperación'} (fija)${domE ? ` + ${domE.etiqueta.replace(/^ENCAPS · /, '')}` : ''}`; // v7.00: + las clases en diferido de los domingos de F2
  if (domE) return domE.etiqueta;
  if (repo) return `ENCAPS · sáb ${sab!.ini} · ${repo}`;
  return plantillaDelDia(iso).bloques.some((b) => b.plan === 'encaps') ? 'ENCAPS · intensiva (ver plan)' : null;
}
/** Etiqueta corta USMLE del día (para el briefing/status bar). null si no hay fila hoy · v6.00: «PAUSA» entre el 31-dic y el reinicio. */
export function usmleLabelDe(iso: string): string | null {
  if (corridaS1De(iso)?.tipo === 'sin_sesion') return null; // v6.02d: día corrido (lun 19) → sin sesión
  const e = estadoUSMLE(fechaPlanDe(iso, 'usmle')); // v6.02d: semana 1 corrida → la fila de la fecha de plan
  if (e.estado === 'PAUSA') return 'USMLE · PAUSA (ENCAPS)';
  if (e.estado !== 'PLAN' || !e.exacto) return null;
  return `USMLE ${etiquetaDiaUSMLE(e.dia)} · ${e.dia.system}`;
}

interface Accion { lbl: string; color: string; url: string; fill?: boolean }

/** chip AHORA con pulso animado (élite, sutil) */
function AhoraChip({ color }: { color: string }) {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.55, duration: 800, useNativeDriver: false }),
      Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View style={[st.ahoraChip, { backgroundColor: color, opacity: pulse }]}>
      <Text style={st.ahoraTxt}>AHORA</Text>
    </Animated.View>
  );
}

function segundosDia(): number { try { const d = new Date(); return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); } catch { return 0; } }
/** FRENO 04:55 (vacío 4 · gaps_v3b_synapse): cuenta atrás hasta el commit selectivo (o la nota de estado) y hasta el Anki de las 05:00.
 *  Tick de 1 s propio (como EncapsCockpit/ApexManualModal); fuera del bloque 04:15-05:00 no renderiza nada. */
function Freno0455() {
  const [seg, setSeg] = useState<number>(() => segundosDia());
  useEffect(() => {
    const id = setInterval(() => setSeg(segundosDia()), 1000);
    return () => clearInterval(id);
  }, []);
  const ini = hm('04:15') * 60, freno = hm(VIBE_META.freno0455) * 60, anki = hm(VIBE_META.ankiInicio) * 60;
  if (seg < ini || seg >= anki) return null;
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if (seg < freno) {
    const falta = freno - seg; const urgente = falta <= 5 * 60; const c = urgente ? Colors.amber : OBS;
    return (
      <View style={[st.frenoChip, { borderColor: c + '88', backgroundColor: c + '18' }]}>
        <Text style={[st.frenoTxt, { color: c }]}>⏱ commit selectivo / nota de estado en {mmss(falta)} · Anki {VIBE_META.ankiInicio}</Text>
      </View>
    );
  }
  return (
    <View style={[st.frenoChip, { borderColor: Colors.coral + 'AA', backgroundColor: Colors.coral + '22' }]}>
      <Text style={[st.frenoTxt, { color: Colors.coral }]}>COMMIT SELECTIVO (nunca git stash) · Anki {VIBE_META.ankiInicio} en {mmss(anki - seg)}</Text>
    </View>
  );
}

/** Selector VERDE / ÁMBAR / ROJO del día (PROTOCOLO_MODO_MINIMO). Persistente por día en localStorage 'jmd-modo'. */
function ModoSelector({ nivel, onChange }: { nivel: ModoNivel; onChange: (n: ModoNivel) => void }) {
  return (
    <View style={st.modoRow}>
      <Text style={st.modoLbl}>MODO</Text>
      {(['VERDE', 'AMBAR', 'ROJO'] as ModoNivel[]).map((n) => {
        const on = n === nivel; const c = MODO_COLOR[n];
        return (
          <TouchableOpacity key={n} activeOpacity={0.8} onPress={() => onChange(n)} hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
            style={[st.modoChip, { borderColor: c + (on ? 'AA' : '44') }, on && { backgroundColor: c + '22' }]}>
            <View style={[st.modoDot, { backgroundColor: c, opacity: on ? 1 : 0.45 }]} />
            <Text style={[st.modoTxt, { color: on ? c : Colors.muted }]}>{MODO_INFO[n].label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/** v6.00 · selector de TURNO del día (F4: M · T · L · G + variante de hora del T). Se guarda con serumsTurnos.guardarTurno. */
function TurnoSelector({ iso }: { iso: string }) {
  const it = infoTurno(iso);
  const variantes = VARIANTES_HORA[it.turno] ?? [];
  return (
    <View style={[st.modoCard, { borderColor: TURNO_COLOR[it.turno] + '66' }]}>
      <View style={st.modoRow}>
        <Text style={st.modoLbl}>TURNO HOY</Text>
        {TURNOS_V6.map((t) => {
          const on = it.marcado && it.turno === t; const c = TURNO_COLOR[t];
          return (
            <TouchableOpacity key={t} activeOpacity={0.8} onPress={() => guardarTurno(iso, t, t === it.turno ? it.horaInicio : null)} hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
              style={[st.modoChip, { borderColor: c + (on ? 'AA' : '44') }, on && { backgroundColor: c + '22' }]}>
              <Text style={[st.modoTxt, { color: on ? c : Colors.muted }]}>{t} · {TURNO_INFO[t].label}</Text>
            </TouchableOpacity>
          );
        })}
        {it.marcado && (
          <TouchableOpacity activeOpacity={0.8} onPress={() => desmarcarTurno(iso)} style={[st.modoChip, { borderColor: Colors.muted + '44' }]}>
            <Text style={[st.modoTxt, { color: Colors.muted }]}>✕ desmarcar</Text>
          </TouchableOpacity>
        )}
      </View>
      {it.marcado && variantes.length > 0 && (
        <View style={[st.modoRow, { marginTop: 6 }]}>
          <Text style={st.modoLbl}>HORA {it.turno}</Text>
          {variantes.map((h) => {
            const on = (it.horaInicio ?? '13:00') === h;
            return (
              <TouchableOpacity key={h} activeOpacity={0.8} onPress={() => guardarTurno(iso, it.turno, h === '13:00' ? null : h)}
                style={[st.modoChip, { borderColor: TURNO_COLOR[it.turno] + (on ? 'AA' : '44') }, on && { backgroundColor: TURNO_COLOR[it.turno] + '22' }]}>
                <Text style={[st.modoTxt, { color: on ? TURNO_COLOR[it.turno] : Colors.muted }]}>{h}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      <Text style={st.modoInfo}>
        {it.marcado
          ? `${TURNO_INFO[it.turno].label} (${it.horaInicio ? `${it.horaInicio} · ` : ''}${TURNO_INFO[it.turno].horario}) · la plantilla de abajo se ajusta sola · MIR siempre 1 h · R↔D 30' en tiempo muerto.`
          : '⚠ Marca tu turno: sin marcar se asume M (PISO de horas). Un turno sin marcar nunca mueve un hito.'}
      </Text>
    </View>
  );
}
const CICLO_TURNO: (Turno | null)[] = [null, 'M', 'T', 'L', 'G'];
/** v6.00 · rol semanal (L-S) para pre-cargar los turnos del mes: tocar un día rota sin marcar → M → T → L → G. */
function RolSemanal({ iso }: { iso: string }) {
  // v6.00: el domingo (libre) abre la semana SIGUIENTE (la que hay que pre-cargar); semanaLS(dom) sería la que acaba de terminar
  const [off, setOff] = useSelDeHoy(iso, () => (dowCorto(iso) === 'dom' ? 1 : 0)); // c45: vuelve a la semana de hoy cuando cambia el día
  const dias = semanaLS(addDiasISO(iso, off * 7));
  const hitoDe = (f: string) => DIAS_T2.find((x) => x.fecha === f && x.tipo === 'hito');
  const rotar = (f: string) => {
    const it = infoTurno(f);
    const i = CICLO_TURNO.indexOf(it.marcado ? it.turno : null);
    const sig = CICLO_TURNO[(i + 1) % CICLO_TURNO.length] ?? null;
    if (sig) guardarTurno(f, sig); else desmarcarTurno(f);
  };
  return (
    <View style={st.rolCard}>
      <View style={st.modoRow}>
        <Text style={st.modoLbl}>ROL L-S</Text>
        <TouchableOpacity onPress={() => setOff((o) => Math.max(0, o - 1))} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}><Text style={st.rolNav}>◄</Text></TouchableOpacity>
        <Text style={st.rolSem}>{dias[0]?.slice(5)} → {dias[5]?.slice(5)}</Text>
        <TouchableOpacity onPress={() => setOff((o) => Math.min(8, o + 1))} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}><Text style={st.rolNav}>►</Text></TouchableOpacity>
      </View>
      <View style={[st.modoRow, { marginTop: 6 }]}>
        {dias.map((f) => {
          const it = infoTurno(f); const c = it.marcado ? TURNO_COLOR[it.turno] : Colors.muted; const h = hitoDe(f);
          return (
            <TouchableOpacity key={f} activeOpacity={0.8} disabled={!aplicaTurno(f)} onPress={() => rotar(f)}
              style={[st.rolDia, { borderColor: c + (it.marcado ? 'AA' : '44') }, f === iso && { backgroundColor: c + '22' }]}>
              <Text style={st.rolDow}>{dowCorto(f)} {f.slice(8)}{h ? ' 🎯' : ''}</Text>
              <Text style={[st.rolTurno, { color: c }]}>{it.marcado ? it.turno : '·'}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={st.modoInfo}>Toca un día para rotar sin marcar → M → T → L → G. 🎯 = hito con fecha preferente ese día (se mueve al primer día T/L de su ventana si lo marcas M o G).</Text>
    </View>
  );
}

/**
 * Tema / sub / acciones de un bloque de la plantilla · `guias` = qué · cuánto · cómo (v6.02c).
 * v6.02d (semana 1 corrida): el contenido se consulta con la FECHA DE PLAN del bloque (`b.fechaPlan`, p. ej. el mar 20 = plan del lun 19)
 * y a la HORA DE PLAN (hora real − `b.desfaseMin`); después las guías se mueven a la hora real del bloque (moverGuia). Sin corrida = igual que antes.
 */
function contenidoBloque(b: BloqueV6, p: PlantillaDia, iso: string): { tema: string; sub: string; acciones: Accion[]; guias?: GuiaBloque[] } {
  const f = b.fechaPlan ?? iso;
  const d = b.desfaseMin ?? 0;
  const desplazar = (h: string | null): string | null => (h && d ? `${String(Math.floor((hm(h) - d) / 60)).padStart(2, '0')}:${String((hm(h) - d) % 60).padStart(2, '0')}` : h);
  const bPlan: BloqueV6 = d ? { ...b, ini: desplazar(b.ini), fin: desplazar(b.fin) } : b;
  const c0 = contenidoBloquePlan(bPlan, p, f);
  // v6.07a: la guía de un día de plan pintada otro día real → los textos de corrida_s1.reemplazos de esa fecha de plan («Hoy 19:30 en vivo…»)
  //   ronda 3: también fuera de la corrida (f = el propio día: el lun 16 cita la mañana del vie 13, que se hizo el sáb 14)
  const c = c0.guias ? { ...c0, guias: textosFinales(iso, c0.guias.map((g) => reemplazosCorrida(g, f))) /* v8.0 */ } : c0;
  // v6.07: bloque FLEXIBLE sin hora fija (domingo: ENCAPS opcional · PC · Feynman) → sus guías muestran «flexible · …» en vez de la franja de
  //   ejemplo (así la cabecera no pinta una hora ni AHORA/✓ por reloj; los minutos y los pasos no cambian)
  if (esFlexible(b) && c.guias) return { ...c, guias: c.guias.map((g) => ({ ...g, franja: b.hora })) };
  return d && c.guias ? { ...c, guias: c.guias.map((g) => moverGuia(g, d)) } : c;
}
/** v6.07: bloque sin hora fija cuya hora es «flexible · …» (plantillasV6: domingo). */
/** v7.00 · «27-feb» de una fecha ISO (banner del Step 1 en PAUSA). */
const diaMesCorto = (iso: string): string => `${Number(iso.slice(8))}-${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(iso.slice(5, 7)) - 1] ?? ''}`;
const esFlexible = (b: BloqueV6): boolean => !b.ini && /^flexible/.test(b.hora);
/** Contenido de un bloque en su fecha y hora de PLAN (lo que era contenidoBloque hasta v6.02c). */
function contenidoBloquePlan(b: BloqueV6, p: PlantillaDia, iso: string): { tema: string; sub: string; acciones: Accion[]; guias?: GuiaBloque[] } {
  const us = p.usmle && (p.corrida !== 'reparto' || p.usmle.fecha === iso) ? p.usmle : null; // v6.02d: en el reparto, el Anki sáb/dom no es del D5
  // v8.0: horario definitivo → la media hora de las 13:00 y el MIR llevan su guía propia, en orden desde la primera sesión
  const gH = enHorarioFinal(iso) && ['aurum', 'syn', 'vibe', 'mir'].includes(b.id) ? guiaFijaDe(iso, b.plan ?? '') : null;
  if (gH) return { tema: gH.titulo, sub: b.id === 'mir' ? 'la página de la sesión, en el Calendar' : 'la única media hora que no es examen', acciones: [], guias: [gH] };
  switch (b.plan) {
    case 'vibecoding': {
      const vibeDia = vibeDiaDe(iso), vibeP = vibeProyectoEnFecha(iso), vibeT = vibeTaperEnFecha(iso);
      const fijaV = guiaFijaDe(iso, 'vibecoding'); // v7.07
      const tema = fijaV ? fijaV.titulo : vibeP
        ? (vibeDia
          ? `S${vibeP.s} · ${vibeP.nombre} — hoy (${VIBE_TIPO_LABEL[vibeDia.tipo]}${vibeDia.min !== 45 ? ` ${vibeDia.min}'` : ''}): ${vibeDia.paso}`
          : `S${vibeP.s} · ${vibeP.nombre} — fuera de L-V · SHIP dom ${vibeP.ship.slice(8)}-${vibeP.ship.slice(5, 7)} (PC del domingo, 2 h, flexible · node D:/joseph-md-app/DATA/_scripts/verify_vibecoding.js ${vibeP.s}) + Feynman`) // v6.01 (10-oct): la fecha real del SHIP (sáb 26-dic = avance de S11, su SHIP es el sáb 2-ene; ver vibePCSabado) · v6.07: el SHIP es el DOMINGO (vibePCDomingo; el sábado 15:00-17:00 es la clase EN VIVO de Theomed)
        : vibeT
          ? (vibeDia ? `S${vibeT.s} · ${vibeT.nombre} — hoy (${VIBE_TIPO_LABEL[vibeDia.tipo]} ${vibeDia.min}'): ${vibeDia.paso}` : `S${vibeT.s} · ${vibeT.nombre} — ${vibeT.shipTxt}`)
          : `fuera del rango del plan (${VIBE_META.inicio.slice(8)}-${VIBE_META.inicio.slice(5, 7)} → ${VIBE_META.finTaper.slice(8)}-${VIBE_META.finTaper.slice(5, 7)})`;
      const sub = vibeP
        ? `${VIBE_ROTACION_ICON[vibeP.rotacion]} ${vibeP.rotacion} · entregable: ${vibeP.entregable}${vibeP.deload ? ' · DELOAD 50%' : ''} · ✓ diario en SYNAPSE → ⚡ run · ${VIBE_META.freno}`
        : vibeT ? `taper · ${vibeT.tipo} · ${vibeT.semanaStep1} · ${VIBE_META.freno}` : `5' objetivo → 35' construir → 5' journal · ${VIBE_META.freno}`;
      const acciones: Accion[] = [...(vibeP && vibeP.docs[0] ? [{ lbl: 'docs ↗', color: OBS, url: vibeP.docs[0].url, fill: true }] : []), { lbl: '📓 journal', color: OBS, url: vibeJournalUrl(iso) }];
      // v6.02c (E5): guía del bloque — sáb 'pc' = SHIP/avance/taper + SYNAPSE A/B/C · dom 'feynman' (opcional) · L-V = paso del día con comandos
      if (b.id === 'pc') {
        const g = guiaShipDe(iso);
        const synA = primerEnlace(g, /skilljar|academy|anthropic/);
        // v7.01g: el dom 13 y el 27-dic el Feynman va DENTRO del IA del domingo (sin bloque aparte): su guía, detrás de la del SHIP / avance
        const gF = g && feynmanDentroShipDe(iso) ? guiaFeynmanDe(iso) : null;
        return { tema: g ? g.titulo : tema, sub: `PC · ${sub}`, acciones: [...acciones, ...(synA ? [{ lbl: 'SYNAPSE A ↗', color: OBS, url: synA }] : [])], ...(g ? { guias: gF ? [g, gF] : [g] } : {}) };
      }
      if (b.id === 'feynman') {
        const g = guiaFeynmanDe(iso);
        return { tema: g ? g.titulo : 'Feynman del proyecto (opcional)', sub: '10′ opcionales', acciones: [{ lbl: '📓 journal', color: OBS, url: vibeJournalUrl(iso), fill: true }], ...(g ? { guias: [g] } : {}) };
      }
      const gV = guiaVibeDe(iso);
      return { tema, sub, acciones, ...(gV ? { guias: [gV] } : {}) };
    }
    case 'usmle': {
      // v6.02c: guía qué · cuánto · cómo de las franjas que caen dentro del bloque (usmleGuia; F1 + fines de semana · v6.05: + las filas
      //   desplazadas de F1 al tramo 2 con el NBME 29 y los días de cola de vídeo, mar 17-mar → lun 12-abr, plantilla F3)
      const guiasEn = (ini: string, fin: string): GuiaBloque[] => guiaUsmleEnRango(iso, ini, fin);
      if (b.frente === 'usmle-anki') {
        // v6.02c (E5): botón directo también en el Anki (AnkiWeb en cualquier navegador + el vídeo/recurso pendiente de la guía si lo hay)
        const gU = guiasEn(b.ini ?? '05:00', b.fin ?? '05:45');
        // v6.07: los 15′ de repasos ENCAPS (05:30-05:45, encapsManana) van en este bloque si la guía USMLE no ocupa ya esa franja
        // v6.09b (a1-11): la franja de ENCAPS depende del día (05:20-05:45 lun · mié · vie y jue 31-dic · 05:30-05:45 mar · jue) → se compara con su inicio
        const gEA = guiaEncapsAnkiDe(iso);
        const iniEA = gEA ? (partesFranja(gEA.franja)?.ini ?? '05:30') : '05:30';
        const gA0 = gEA && !gU.some((g) => { const q = partesFranja(g.franja); return !!q && aMinutos(q.fin) > aMinutos(iniEA); }) ? [...gU, gEA] : gU;
        // v7.00 (28-nov, decisión de Joseph): los mar · jue con la sesión USMLE a las 18:00, las CIFRAS ENCAPS de ese día abren el bloque (05:00-05:10; antes, un
        //   bloque 12:00-12:20) y el USMLE va 05:10-05:13 → delante, si ninguna guía USMLE la pisa
        const gC = guiaEncapsCifrasAmDe(iso);
        const finC = gC ? (partesFranja(gC.franja)?.fin ?? '05:10') : '05:10';
        const gA = gC && !gU.some((g) => { const q = partesFranja(g.franja); return !!q && aMinutos(q.ini) < aMinutos(finC); }) ? [gC, ...gA0] : gA0;
        const vidA = gA.map((g) => primerEnlace(g, /youtube|qbankly/)).find(Boolean);
        const anxA = anexoCifrasDe(gA); // v7.01d: las cifras de las 05:00, desde su ANEXO de GoodNotes
        return { tema: b.detalle ?? 'Pasada principal FSRS del deck USMLE · Fases B-C: + stress set 10Q/12min', sub: us ? `Step 1 · ${etiquetaDiaUSMLE(us)}` : 'Step 1',
          acciones: [{ lbl: 'AnkiWeb ↗', color: GREEN, url: ANKIWEB, fill: true }, ...(vidA ? [{ lbl: 'Vídeo ↗', color: EDGE, url: vidA }] : []), ...(anxA ? [{ lbl: 'Anexo cifras ↗', color: TEAL, url: anxA }] : [])], guias: gA };
      }
      if (b.frente === 'usmle-eval') return { tema: b.nombre.includes('hito') ? 'Registra el % del hito en 📏 Medición (Cola de hoy)' : 'Bloque timed mixto de temas vistos + corrección + APEX', sub: 'termómetro diario del Step 1 · anchoring pre-sueño · registra las horas netas del día (GO/NO-GO por horas)', acciones: [{ lbl: '◆ Obsidian', color: OBS, url: OBS_MAPA_URL }], guias: guiasEn(b.ini ?? '18:00', b.fin ?? '18:45') };
      // v7.00: sesión USMLE de MANTENIMIENTO (plantillasV6 › bloqueUsmleMant, fechasV6.usmleMantDe: mar · jue 18:00 en F1 y la transición · sáb 04:15 en la intensiva):
      //   su guía es la de usmleGuia en esa franja (la escribe gen_usmle_guia.js); sin guía, el detalle del bloque
      if (b.id === 'usmle-mant') { const gF = guiaFijaDe(iso, 'usmle-mant'); if (gF) return { tema: gF.titulo, sub: 'Step 1 en PAUSA · mantenimiento · Mehlman en Tutor, sin reloj', acciones: [{ lbl: 'Qbankly ↗', color: EDGE, url: QBQ, fill: true }], guias: [gF] }; } // v7.06
      if (b.id === 'usmle-mant') return { tema: b.detalle ?? b.nombre, sub: 'Step 1 en PAUSA · mantenimiento · Mehlman en Tutor, sin reloj (uWorld, reservado para el reinicio)', acciones: [{ lbl: 'Qbankly ↗', color: EDGE, url: QBQ, fill: true }], guias: guiasEn(b.ini ?? '18:00', b.fin ?? '18:45') };
      // v6.05 (24-oct): las filas desplazadas de F1 al tramo 2 (T3-T13, F3) traen guía también de la 16:15 REENTRADA (usmleGuia)
      if (b.id === 'reentrada') return { tema: us?.franjaNota ?? 'REENTRADA: 20Q timed del sistema de la rotación', sub: 'F3 · 16:15 · ≥80 % → el sistema sigue vivo', acciones: [], guias: guiasEn(b.ini ?? '16:15', b.fin ?? '17:15') };
      if (!us || b.frente == null) return { tema: b.detalle ?? '', sub: '', acciones: [] };
      const tipo = esFilaT2(us) ? ` · ${TIPO_FILA_T2_LABEL[us.tipo]}${us.parte ? ` ${us.parte}` : ''}` : '';
      const q = esFilaT2(us) && us.qDiaT != null && p.turno === 'T' ? `${us.qDiaT}Q (turno T)` : `${us.qDia}Q`;
      // botón directo (https, cualquier navegador): el UWSA1 / el NBME del día / uWorld; «◆ Edge» queda como alternativa
      const hoyHito = us.fecha === iso && esHito(us);
      const lblQb = hoyHito ? (/Self-Assessment 1|UWSA1/.test(us.uw) ? 'UWSA1 ↗' : `${us.uw.replace('NBME CBS Form', 'NBME')} ↗`) : 'uWorld ↗';
      const ruta = hoyHito && /Self-Assessment 1|UWSA1/.test(us.uw)
        // v6.11 (remate · ítem 24 del chat USMLE, en vivo el 23-nov): «QBanks» → «Question Bank Library»; el banco con su Select y el test en «+ New Test» (como la guía)
        ? 'Qbankly › Question Bank Library › USMLE High Yield › «uWorld - Step 1 Self Assessment Simulation 1» › Select → «+ New Test» → Subject «Block - #1» · Timed'
        : hoyHito ? `Qbankly › Question Bank Library › NBME - Comprehensive Basic Science (Step 1) › «Self-Assessment - Form ${(/Form (\d+)/.exec(us.uw) || [])[1] ?? ''}» › Select → «+ New Test» → Subject «Block 1» · Timed`
          : `${us.bbCh}: ${us.bbVid} · ${us.mat} · nivel UW ${us.nivelUW} · ${q} · todo en inglés`;
      return {
        tema: `${etiquetaDiaUSMLE(us)}${tipo} · ${us.system} — ${us.sub}`,
        sub: ruta,
        acciones: [
          { lbl: lblQb, color: EDGE, url: QBQ, fill: true },
          ...(usmleObsUrl(us.d) ? [{ lbl: '◆ Obsidian', color: OBS, url: usmleObsUrl(us.d) as string }] : []),
          { lbl: '◆ Edge', color: EDGE, url: 'microsoft-edge:' + QBQ },
        ],
        guias: guiasEn('07:00', b.fin ?? '12:00'), // v6.10b: sin mañanas de Step en sábado (step1.f1_extra retirado): desde las 07:00, como antes
      };
    }
    case 'mir': {
      const s = mirSesionDe(iso);
      if (!s) return { tema: p.protegido ? 'día protegido: sin MIR' : 'sin sesión MIR hoy', sub: '1 h/día (DJ-4)', acciones: [] };
      // v6.02c (E3): guía qué · cuánto · cómo del bloque (D1-D10 medidos por E2 · D11+ y banqueo por regla) a la hora real del bloque
      const gsMir = mirGuiasDe(iso, b.ini), gMir = gsMir[0]; // v7.07: dos sesiones el sáb 26-dic
      const guiasMir = gsMir.length ? gsMir : undefined;
      // v6.02c F2 (E6): D1 (lun 19) 15:23 «5Q CIEGAS extra» → botón directo a la 1.ª pregunta (las 5 están en la tarjeta de la guía)
      const extraQ = gMir?.pasos.find((x) => /5Q CIEGAS extra/.test(x.que) && x.enlace)?.enlace;
      if (s.tipo === 'plan') {
        const mir = s.dia;
        return {
          tema: MIR_DIAS.filter((x) => x.fecha === iso).map((x) => `D${x.d}/${MIR_DIAS.length} · ${x.asignatura} — ${x.tema}`).join(' + '),
          sub: mir.peso != null ? `Peso MIR ${mir.peso}% · ${mir.vuelta}ª vuelta` : '1ª vuelta',
          acciones: [
            { lbl: 'ProMIR ↗', color: AMBER, url: capUrl(mir.capId), fill: true },
            ...(extraQ ? [{ lbl: '5Q extra ↗', color: AMBER, url: extraQ.url }] : []),
            ...(mirObsUrl(mir.capId) ? [{ lbl: '◆ Obsidian', color: OBS, url: mirObsUrl(mir.capId) as string }] : []),
          ],
          guias: guiasMir,
        };
      }
      const m = s.dia;
      return {
        tema: `M${m.d}/${MIR_MANT_META.totalDias} · ${m.tipo === 'sabado' ? 'SÁBADO · mini-simulacro 30Q mixtas' : m.tipo === 'viernes' ? 'viernes · asignatura peor del log' : m.asignatura} — ${m.nQ}Q`,
        sub: `${m.repuesta ? `repuesta ${m.repuesta} · ` : ''}${m.fase === 'extension' ? 'extensión' : 'mantenimiento'} · banqueo puro (Anki APEX::MIR + preguntas reales) · franja según el turno`,
        acciones: [m.tierC ? { lbl: 'Tier C ↗', color: AMBER, url: capUrl(m.tierC.capId), fill: true } : { lbl: 'MIR Q ↗', color: AMBER, url: 'https://www.examenesmir.com/examenes-mir', fill: true }],
        guias: guiasMir,
      };
    }
    case 'encaps': {
      // v6.07: bloques ENCAPS nuevos de F1 (encapsManana, GENERADO): mañana 07:15-12:00 (lun · mié · vie) · 18:00 · sábado en vivo · domingo opcional
      const campus = (lbl: string, url: string, fill = false): Accion => ({ lbl, color: TEAL, url, fill });
      // v6.09 (fix 2, 16-nov): el domingo de plan en tramos (dom 27-dic 04:15-05:45 + 07:15-10:30) trae un bloque por tramo (encaps-am · encaps-am2):
      //   cada uno, las franjas que empiezan dentro (guiaEncapsMananaEnRango; un día normal 07:15-12:00 = todas)
      if (/^encaps-x\d$/.test(b.id)) { // v7.06: ENCAPS a hora exacta del 23 al 31-dic (bloquesSueltos.ts)
        const g = guiaSueltaDe(iso, b.id);
        if (g) return { tema: g.titulo.replace(/^ENCAPS · /, ''), sub: 'enlaces y preguntas: la página del día, en el Calendar', acciones: [campus('Campus ↗', ENCAPS_MANANA_META.campus.curso)], guias: [g] };
      }
      if (/^encaps-am\d*$/.test(b.id)) { // v7.00d: + los tramos de un bloque repartido (encaps-am3 · encaps-am4: la mañana 4/21 entre el sáb 5 y el dom 6-dic)
        const am = encapsMananaDe(iso);
        const gs = retocarMananaDe(iso, guiaEncapsMananaEnRango(iso, b.ini, b.fin)); // v7.10
        if (am && gs.length) return {
          // v6.08: jue 31-dic (día extra SOLO ENCAPS) y mar 5-ene (en la intensiva) = mañanas de F1 que no cupieron en F1 (am.diaExtra)
          // v7.00: + el COLCHÓN (simulacro Theomed 100Q + corrección mientras no se gasta)
          tema: am.fase === 'colchon' ? am.resumen : `Mañana ${am.n}/${am.de} · ${am.diaExtra ? 'mañana de F1 fuera de F1 (no cupo)' : am.fase === 'recuperacion' ? 'recuperación del atraso de Theomed' : am.fase === 'cierre' ? 'cierre del año' : 'ciclo semanal'} · ${iso === '2026-12-28' ? am.resumen.replace('SP S5-S7 + CI S7', 'SP S4-S7') : am.resumen}`, // v7.10
          sub: am.fase === 'cierre' || am.fase === 'colchon' ? 'simulacro 100Q en 2 h → corrección → reglas → tarjetas' : 'teoría (texto primero o vídeo 1,75×) → post-test ciego → banqueo 72 s/Q → corrección + norma → tarjetas',
          acciones: [campus('Campus ↗', ENCAPS_MANANA_META.campus.curso, true),
            ...(am.teoria.some((t) => /^Banqueo|^Revisión normativa/.test(t.item)) ? [campus('Adicionales ↗', ENCAPS_MANANA_META.campus.adicionales)] : [])],
          guias: gs,
        };
      }
      if (b.id === 'encaps-pm') {
        const g = guiaEncapsTardeDe(iso);
        // v7.01d: las cifras, desde su «ANEXO cifras 18:00 · <día>» de GoodNotes (no desde ENCAPS::Cifras ni la tabla); su botón si ya está publicado
        const anx = anexoCifrasDe([g]);
        if (g) return { tema: g.titulo, sub: conCifrasEncaps(g) ? 'cifras desde su ANEXO de GoodNotes · flashcards APEX::ENCAPS · la norma del día' : 'Anki APEX::ENCAPS + ENCAPS::Cifras · la norma del día', acciones: [campus('Campus ↗', ENCAPS_MANANA_META.campus.curso), ...(anx ? [campus('Anexo cifras ↗', anx)] : [])], guias: [g] };
      }
      if (b.id === 'theomed-prep' || b.id === 'theomed-vivo') {
        const viv = theomedSabadoDe(iso);
        const g = b.id === 'theomed-prep' ? guiaTheomedPrepDe(iso) : guiaTheomedVivoDe(iso);
        if (viv?.vivo && g) return { tema: `${viv.vivo} · ${viv.area ?? ''}`.replace(/ · $/, ''), sub: b.id === 'theomed-prep' ? 'PPT de la clase + 3 preguntas' : 'en vivo, participando · notas en forma de pregunta · el tramo 17:00-17:30 en la grabación', acciones: [campus('Campus ↗', ENCAPS_MANANA_META.campus.curso, true)], guias: [g] };
      }
      // v6.09 (fix revisión 16-nov, joseph 4): bloque FIJO de recuperación del domingo (v6.09, 17-nov: dom 22-nov 15:00-16:30, domingo de llegada —antes dom 29-nov 07:15-08:45—: grabación de la ET 2/3 + PPT en diferido)
      // v6.10z-d: un sábado con VARIOS bloques fijos (sáb 28-nov 05:30 · 07:15 · 08:10 · 14:30) → el de la hora de este bloque
      if (b.id === 'encaps-rec') {
        const rec = encapsRecuperaDe(iso, b.ini);
        const g = guiaEncapsRecuperaDe(iso, b.ini);
        // v6.10z: lo que no cupo de una mañana (sáb 28-nov 07:15, Theoesencial) trae su propia línea (rec.sub); sin ella, la de la recuperación con PPT y grabación
        if (rec && g) return { tema: rec.tema, sub: rec.sub ?? 'fijo, no opcional · primero el PPT; la grabación a 2× solo en los tramos que el PPT no explica · notas en forma de pregunta', acciones: [campus('Campus ↗', ENCAPS_MANANA_META.campus.curso, true)], guias: [g] };
      }
      if (/^encaps-dom\d*$/.test(b.id)) { // v7.01 (rev. chat de plan): + los tramos de un domingo a hora fija (encaps-dom2 · encaps-dom3: la guía de la hora del bloque)
        const dom0 = encapsDomingoDe(iso);
        const trB = dom0?.tramos?.find((t) => t.ini === b.ini) ?? null;
        const dom = dom0 && trB ? { ...dom0, tema: trB.tema } : dom0;
        const g = guiaEncapsDomingoDe(iso, dom0?.tramos ? b.ini : undefined);
        // v6.07d: tema, sub y botón del campus salen de encapsManana (curso 105 = simulacros · curso 116 = banqueos grabados)
        const anxD = anexoCifrasDe([g]); // v7.01d: las cifras que no cupieron, desde su ANEXO de GoodNotes (si ya está publicado)
        if (dom && g) return { tema: dom.tema, sub: dom.sub, acciones: [...(dom.campus === 'simulacros' ? [campus('Simulacros ↗', ENCAPS_MANANA_META.campus.simulacros, true)] : dom.campus === 'adicionales' ? [campus('Banqueos ↗', ENCAPS_MANANA_META.campus.adicionales, true)] : []), ...(anxD ? [campus('Anexo cifras ↗', anxD)] : [])], guias: [g] };
      }
      // v6.06 (fix): CARRIL SÁBADO de la intensiva (bloque encaps-sab de plantillasV6, sáb 9/16/23/30-ene y 6-feb 09:30) → guía «qué · cuánto ·
      // cómo» de encapsGuia (guiaEncapsSabadoDe: la receta de 60′ de F1 + nota de reposición; movida a la hora real del bloque si Business lo
      // empuja) + runners del sábado (sesionEncapsSabadoDe). Antes el bloque solo traía su detalle de texto (sin guía).
      if (b.id === 'encaps-sab') {
        const sab = encapsSabadoDe(iso);
        const gS = guiaEncapsSabadoDe(iso);
        if (sab && gS) {
          const sS = sesionEncapsSabadoDe(iso);
          const desf = b.ini ? hm(b.ini) - hm(sab.ini) : 0;
          const run = (r: { url: string | null; local: string } | null | undefined) => (r ? r.url || r.local : null);
          const pri = run(sS?.principal), ev = sS?.eval && evalBloqueadaEncaps(sS.eval.f) ? null : run(sS?.eval); // v7.02g (punto 3)
          return {
            tema: sab.tipo === 'mini_sim' ? `🔁 REPOSICIÓN F1 · 🔥 MINI-SIM 25Q · cola larga ${sab.colaLarga.join(' + ')} · sim_n ${sab.simN ?? sab.host.dia}`
              : `🔁 REPOSICIÓN F1 · 🎯 BANCO ${sab.codigo ?? ''} · ${sab.subEje ?? ''}${sab.secundarios.length ? ` + ${sab.secundarios.join(' + ')}` : ''}`,
            sub: `carril ${new Date(iso + 'T12:00:00Z').getUTCDay() === 0 ? 'DOMINGO' : 'SÁBADO'} · sesión de F1 que no cupo · ${sab.tipo === 'mini_sim' ? `72 s/Q → corrección → nota /25 (cierre mini_sim del ${new Date(iso + 'T12:00:00Z').getUTCDay() === 0 ? 'domingo' : 'sábado'})` : `eval 5Q → banco ${sS?.principal ? `${sS.principal.n}Q` : '(test por generar)'} → registro (cierre «Carril B» del sábado)`} · ítems D${sab.host.dia}:s_*`,
            acciones: [
              // v7.05 (21-dic): desde el 22-dic el test lo manda el chat ENCAPS → «Claude» es el botón principal y los runners, el plan B
              ...(pri ? [{ lbl: iso >= '2026-12-22' ? `Plan B · ${sab.tipo === 'mini_sim' ? 'mini-sim' : 'banco'} ↗` : sab.tipo === 'mini_sim' ? 'Mini-sim ↗' : 'Banco ↗', color: TEAL, url: pri, fill: iso < '2026-12-22' }] : []),
              ...(ev ? [{ lbl: iso >= '2026-12-22' ? 'Plan B · eval ↗' : 'Eval ↗', color: TEAL, url: ev }] : []),
              ...(sS?.obsidian ? [{ lbl: '◆ Obsidian', color: OBS, url: sS.obsidian }] : []),
              ...(sS ? [{ lbl: iso >= '2026-12-22' ? 'Claude · test ↗' : 'Claude ↗', color: EDGE, url: sS.proyecto.url, fill: iso >= '2026-12-22' }] : []),
            ],
            guias: [desf ? moverGuia(gS, desf) : gS],
          };
        }
      }
      // v6.02c (E4): F1 16:15 → sesión de encapsGuia (= SQL vigente = Supabase): PRE-TEST DE ARRANQUE (lun 19 / mar 20-oct) · BANCO · MINI-SIM,
      // con el runner BANCO_PROPIO publicado (https), la eval, la nota Obsidian del CÓDIGO y el proyecto de Claude del área + la guía de la hora
      const ses = b.ini === '16:15' ? sesionEncapsDe(iso) : null;
      const gE = ses ? guiaEncapsDe(iso) : null;
      if (ses && gE) {
        const run = (r: { url: string | null; local: string } | null) => (r ? r.url || r.local : null);
        const evB = ses.eval ? evalBloqueadaEncaps(ses.eval.f) : null; // v7.02g (punto 3): eval BLOQUEADA hasta registrar su runner previo
        const pri = run(ses.principal), ev = evB ? null : run(ses.eval);
        // v7.02e (stopgap, pendiente de decisión del chat de plan): la 16:15 que CORRIGE los pre-tests de arranque (gen_encaps_guia.js › guiaCorreccion; su banco
        //   pasa a F2): título de su guía, el orden de la hora y un botón por runner (la eval de las 16:15 primero: va ciega antes de corregir nada). Tipo y
        //   «corrige» leídos como texto/opcional: vale también con un encapsGuia.ts generado antes de la v7.02e
        if ((ses.tipo as string) === 'correccion') {
          const corrige = (ses as { corrige?: { f: string; url: string | null; local: string }[] }).corrige ?? [];
          const nPre = corrige.filter((r) => r.f.startsWith('pretest_')).length;
          let kPre = 0;
          return {
            tema: gE.titulo,
            sub: `eval ${ses.eval?.n ?? 5}Q ciega → corrección (eval de la mañana → pre-test 1/2 → eval → pre-test 2/2) → los ${corrige.length + (ses.eval ? 1 : 0)} JSON al chat ENCAPS (no el formulario) → APEX · NO es «banco del día»`,
            acciones: [
              ...(ev ? [{ lbl: 'Eval 16:15 ↗', color: TEAL, url: ev, fill: true }] : []),
              ...corrige.map((r) => ({ lbl: r.f.startsWith('pretest_') ? `Pre-test ${++kPre}/${nPre} ↗` : 'Eval mañana ↗', color: TEAL, url: r.url || r.local })),
              ...(ses.obsidian ? [{ lbl: '◆ Obsidian', color: OBS, url: ses.obsidian }] : []),
              { lbl: 'Claude ↗', color: EDGE, url: ses.proyecto.url },
            ],
            guias: [gE],
          };
        }
        const tema = ses.tipo === 'pretest' && ses.pretest
          ? `D${ses.dia} · 🧪 PRE-TEST DE ARRANQUE ${ses.pretest.parte}/${ses.pretest.de} · ${ses.pretest.n}Q (${ses.pretest.codigos.join(' · ')}) · modo examen 72 s/Q`
          : ses.tipo === 'minisim' ? `D${ses.dia} · 🔥 MINI-SIM 25Q · cola larga ${ses.secundarios.join(' + ')}` : `D${ses.dia} · 🎯 BANCO ${ses.codigo} · ${ses.subEje ?? ''}${ses.secundarios.length ? ` + ${ses.secundarios.join(' + ')}` : ''}`;
        const sub = ses.tipo === 'pretest' ? 'eval 5Q → pre-test 24′ → corrección → --registrar --append (no el formulario) · NO es «banco del día»'
          : ses.tipo === 'minisim' ? '72 s/Q · umbral 18/25 → corrección → nota /25 + cierre semanal' : `${estadoRunnerEncaps(`eval_${ses.fecha}`)?.estado === 'anulado' ? '' : evB ? `eval 5Q ⛔ BLOQUEADA (falta ${evB.previo.join(' + ')} en «hechos») → ` : 'eval 5Q → '}banco ${ses.principal ? `${ses.principal.n}Q` : '(test por generar)'} → material solo si ≥2 fallos → registro`; // v7.02f: sin la eval ANULADA
        return {
          tema, sub,
          acciones: [
            // v7.05 (21-dic): desde el 22-dic el test lo manda el chat ENCAPS → «Claude» es el botón principal y los runners, el plan B
            ...(pri ? [{ lbl: ses.fecha >= '2026-12-22' ? `Plan B · ${ses.tipo === 'pretest' ? 'pre-test' : ses.tipo === 'minisim' ? 'mini-sim' : 'banco'} ↗` : ses.tipo === 'pretest' ? 'Pre-test ↗' : ses.tipo === 'minisim' ? 'Mini-sim ↗' : 'Banco ↗', color: TEAL, url: pri, fill: ses.fecha < '2026-12-22' }] : []),
            ...(ev ? [{ lbl: ses.fecha >= '2026-12-22' ? 'Plan B · eval ↗' : 'Eval ↗', color: TEAL, url: ev }] : []),
            ...(ses.obsidian ? [{ lbl: '◆ Obsidian', color: OBS, url: ses.obsidian }] : []),
            { lbl: ses.fecha >= '2026-12-22' ? 'Claude · test ↗' : 'Claude ↗', color: EDGE, url: ses.proyecto.url, fill: ses.fecha >= '2026-12-22' },
          ],
          guias: [gE],
        };
      }
      return {
        tema: b.detalle ?? (faseV6(iso) === 'F1' ? 'Banco del día según pronóstico v3 (rotación II·I·V·III·IV) · viernes = mini-simulacro 25Q' : 'tipo del día en ENCAPS → Plan (Supabase)'),
        sub: `registro de errores en TRACKING_ERRORES · intensiva ${([...ENCAPS_F2_FECHAS].sort()[0] ?? FECHAS_V6.encaps.intensiva_desde).slice(8)}-ene → D-1 · examen ${FECHAS_V6.encaps.examen}${FECHAS_V6.encaps.provisional ? ' PROVISIONAL' : ''}`,
        acciones: [{ lbl: '◆ Obsidian', color: OBS, url: encapsObsUrl('salud_publica') || OBS_MAPA_URL }],
      };
    }
    case 'research-derma': {
      // v6.02c (E4 · Research): pausa de átomos → guía de 30′ «Research mínimo» con la franja real del bloque
      // v7.00: RESEARCH EN SUSPENSO (plantillasV6.suspenderResearch) → hueco libre, sin guía ni botones
      if (b.detalle && /^RESEARCH EN SUSPENSO/.test(b.nombre)) return { tema: b.detalle, sub: 'hueco libre · sin átomo ni tarea', acciones: [] };
      if (b.detalle) return { tema: b.detalle, sub: "30' (DJ-4) · sin átomo nuevo", acciones: [], ...(/RESEARCH · mínimo/.test(b.nombre) && b.ini && b.fin && hm(b.fin) - hm(b.ini) === GUIA_RESEARCH_MINIMO.totalMin ? { guias: [{ ...GUIA_RESEARCH_MINIMO, franja: `${b.ini}–${b.fin}` }] } : {}) };
      const r = [...RESEARCH_DIAS, ...RESEARCH_DIAS_2027].find((x) => x.fecha === iso);
      // v6.02c (E4 · Research): día-Research → guía del átomo (qué · cuánto · cómo) + botón al recurso 1 + ◆ Obsidian de la carpeta del entregable
      const rG = researchAtomoDe(iso);
      if (rG) {
        const r0 = RESEARCH_REC[rG.recs[0] ?? ''];
        const obsR = researchObsUrlDay(rG.d);
        // v6.03 (verificación total, 20-oct): en F4 la guía trae la franja NOMINAL 13:30–14:00 (30′ en tiempo muerto); si el bloque del turno tiene
        // hora (M 07:00–13:00 · L 16:20–16:50 · T 13:00–19:00) se mueve a su inicio, como la de Derma (dermaGuiaPar con ini = b.ini). Antes la guía
        // quedaba fuera del bloque en los turnos M y L (106 bloques F4 en la simulación 3-may → 24-sep-2027). F1-F3 sin cambio.
        const gR0 = guiaResearchDe(rG);
        const pR = partesFranja(gR0.franja);
        const gR = faseV6(iso) === 'F4' && b.ini && b.fin && pR && pR.ini !== b.ini ? moverGuia(gR0, hm(b.ini) - hm(pR.ini)) : gR0;
        return {
          tema: `Research ${rG.code} · ${rG.objetivo}`,
          sub: `${faseV6(iso) === 'F4' ? "30' en tiempo muerto (posta): núcleo del átomo" : 'interdiario Research ↔ Derma'} · entregable: ${rG.entregable}`,
          acciones: [...(r0 ? [{ lbl: `${rG.recs[0]} ↗`, color: EDGE, url: r0.url, fill: true }] : []), ...(obsR ? [{ lbl: '◆ Obsidian', color: OBS, url: obsR }] : [])],
          guias: [gR],
        };
      }
      const d = dermaDiaDeConCiclo2(iso);
      const tema = d ? `Derma d${d.d} · ${d.sub}` : 'sin átomo hoy (interdiario)';
      const subRD = faseV6(iso) === 'F4' ? "30' en tiempo muerto (posta): núcleo del átomo" : 'interdiario Research ↔ Derma';
      if (d) {
        // v6.02c (E3): Derma = guía de 45′ (30′ en el SERUMS) · plan A (AccessDerma) o PLAN B (acceso remoto caducado; por defecto)
        const ok = accessDermaOK();
        const par = dermaGuiaPar(d, { ini: b.ini ?? '13:30', minutos: faseV6(iso) === 'F4' ? 30 : 45 });
        const fijaD = guiaFijaDe(iso, 'derma'); // v7.14: mié 30-dic, d1 + d2 en una sesión
        const g = fijaD ?? (ok ? par.planA : par.planB);
        const primerCaso = d.casoIds[0];
        const directo = ok
          ? (primerCaso ? { lbl: `Caso #${primerCaso} ↗`, color: EDGE, url: dermaCasoUrl(primerCaso) ?? d.access.url, fill: true } : { lbl: 'AccessDerma ↗', color: EDGE, url: d.access.url, fill: true })
          : { lbl: 'Plan B ↗', color: EDGE, url: g.pasos.find((x) => x.enlace)?.enlace?.url ?? 'https://dermnetnz.org/', fill: true };
        return {
          tema: fijaD ? fijaD.titulo : tema, sub: ok ? subRD : `PLAN B (AccessDerma caducado: renuévalo desde la red de tu institución) · ${subRD}`,
          acciones: [directo, ...(ok ? [] : [{ lbl: 'AccessDerma ↗', color: CORAL, url: 'https://dermatology.mhmedical.com/' }])],
          guias: [g],
        };
      }
      return { tema, sub: subRD, acciones: [] };
    }
    case 'aurum': {
      // v6.09b (lote 1-bis S2): sábado de F1 04:15 · la lectura L de AURUM que no cupo a las 14:15 de la semana (rutinaGuia.guiaAurumSabadoDe)
      if (b.id === 'aurum-l') {
        const gS = guiaAurumSabadoDe(iso);
        const urlS = primerEnlace(gS);
        return {
          tema: 'L de la semana · lo que no cupo a las 14:15',
          sub: gS ? `${gS.totalMin}′ · ${gS.pasos.length} tramo(s) con su marca` : '',
          acciones: urlS ? [{ lbl: 'Tramo ↗', color: Colors.gold, url: urlS, fill: true }] : [],
          ...(gS ? { guias: [gS] } : {}),
        };
      }
      const a = aurumDiaDe(iso);
      // v6.02c (E5): vídeo CONCRETO (semana 1) o regla fija de elección + drill + lectura L en los minutos libres de la hora
      // v6.05 (fix): en F4 (SERUMS) la guía arranca en la ventana del bloque (tiempo muerto del turno tras el R↔D), no a las 14:15 nominales
      const gAu = guiaAurumDe(iso, faseV6(iso) === 'F4' ? b.ini : undefined);
      const vid = primerEnlace(gAu, /youtube\.com\/(watch|@|user|c\/)/);
      const obsA = a ? aurumObsUrl(a.obs) : null;
      return {
        tema: a ? (guiaFijaDe(iso, 'aurum')?.titulo ?? `D${a.d} · ${a.titulo}`) : 'sin lección hoy',
        sub: a ? (guiaFijaDe(iso, 'aurum') ? `${iso === '2027-01-03' ? "4 lecciones · 20' · vídeos a 1,5×" : "2 lecciones · 30' + 30'"}${a.pitch ? ` · 🎙 PITCH v${a.pitch}` : ''} · la lectura L es opcional` : a.min30 ? `30' (núcleo)${faseV6(iso) === 'F4' ? ' en tiempo muerto de la posta, tras el R↔D' : ''}${a.pitch ? ` · 🎙 PITCH v${a.pitch}` : ''} · bloques extra opcionales` : `${a.min}' núcleo (ver + practicar)${a.pitch ? ` · 🎙 PITCH v${a.pitch}` : ''} + lectura L en los minutos libres`) : '',
        acciones: [...(vid ? [{ lbl: /watch/.test(vid) ? '▶ Vídeo ↗' : 'Canal ↗', color: Colors.gold, url: vid, fill: true }] : []), ...(obsA ? [{ lbl: '◆ Obsidian', color: OBS, url: obsA }] : [])],
        ...(gAu ? { guias: [gAu] } : {}),
      };
    }
    case 'liviano': {
      const l = livDiaDe(iso);
      // v6.02c (E5): lectura con sección y nº de palabras (Schwartz 2017 en FISIOLOGÍA) · tarjetas del día · aplicación 20′ · viernes = caso + rúbrica
      const gL = guiaLivianoDe(iso);
      const lect = primerEnlace(gL);
      const obsL = primerEnlace(gL, /^obsidian:/);
      return {
        tema: l ? (guiaFijaDe(iso, 'liviano')?.titulo ?? `${l.modulo} — ${l.tema}`) : 'Módulo del día — ver Business → LIVIANO → Academia',
        sub: guiaFijaDe(iso, 'liviano') ? iso === '2027-01-03' ? "2 temas en 17' (lo esencial: las dos lecturas)" : "2 temas · 22' + 22' (lectura y tarjetas; la práctica en voz alta, en los viajes)" : l?.casoId ? `VIERNES · caso ${l.casoId}/16 + rúbrica 0-2 × 4` : '25 min estudio + 20 min aplicación (explicárselo a un paciente)',
        acciones: [...(lect ? [{ lbl: 'Lectura ↗', color: AMBER, url: lect, fill: true }] : []), ...(obsL ? [{ lbl: '◆ Obsidian', color: OBS, url: obsL }] : [])],
        ...(gL ? { guias: [gL] } : {}),
      };
    }
    case 'synapse': {
      // v6.09b lote 1-ter: bloque «syn-cola» = la cola del SYNAPSE de F1 con franja real (sáb 26-dic 07:15 · F5 04:15 L-V) → su propia guía
      // v6.10 (17-nov-2026): bloque «syn-rec» = la sesión del SYNAPSE que recupera el mar 17 a hora fija (v6.10c: dom 3-ene 05:00 · v6.10: sáb 28-nov 07:15; su guía trae la franja real)
      // v6.10w: + «syn-rec2» (dom 3-ene: dos sesiones a hora fija) · la guía de la sesión de ESA hora
      if (b.id === 'syn-rec' || b.id === 'syn-rec2') {
        const gR = guiaSynapseRecDe(iso, b.ini);
        const url = gR?.pasos.find((p) => p.enlace)?.enlace?.url;
        return { tema: gR ? gR.titulo : 'SYNAPSE · recuperación', sub: "A 15' pantalla · B 10' audio · C 5' lectura (la sesión del día perdido)", acciones: url ? [{ lbl: '▶ abrir', color: OBS, url, fill: true }] : [], ...(gR ? { guias: [gR] } : {}) };
      }
      if (b.id === 'syn-cola') {
        const gC = guiaSynapseColaDe(iso);
        const url = gC?.pasos.find((p) => p.enlace)?.enlace?.url;
        return { tema: gC ? gC.titulo : 'SYNAPSE · cola', sub: 'audio que no cupo en su día (tramo exacto)', acciones: url ? [{ lbl: '▶ abrir', color: OBS, url, fill: true }] : [], ...(gC ? { guias: [gC] } : {}) };
      }
      const s2 = b.id === 'syn-2' ? guiaFijaDe(iso, 'syn-2') : null; // v7.07: jue 24-dic 17:15, la 2.ª sesión del día
      if (s2) { const url = s2.pasos.find((p) => p.enlace)?.enlace?.url; return { tema: s2.titulo, sub: 'La 2.ª sesión de hoy: un solo ✓, al terminar', acciones: url ? [{ lbl: '▶ abrir', color: OBS, url, fill: true }] : [], guias: [s2] }; }
      const s = synDiaDe(iso);
      // v6.02c (E5): A/B/C con qué y cuánto exactos; el día del UWSA1 (v6.06: lun 2-nov · v6.05: lun 26-oct · v6.03: mié 21-oct · v6.02: lun 19-oct) se hace a las 07:25 · días de NBME a las 13:00
      const gS = guiaSynapseDe(iso);
      const movida = gS && !gS.franja.startsWith(b.ini ?? '12:30') ? ` · HOY a las ${gS.franja.slice(0, 5)} (hito USMLE)` : '';
      const tagUrl = (tag: string) => s?.bloques.find((x) => x.tag === tag && x.url)?.url;
      const btn = (['A', 'B', 'C'] as const).map((tag) => ({ tag, url: gS?.pasos.find((p) => p.que.startsWith(`${tag} `))?.enlace?.url ?? tagUrl(tag) })).filter((x) => !!x.url);
      return {
        tema: s ? `S${s.semana} · ${s.fase}${movida}` : 'SYNAPSE',
        sub: "A 15' pantalla · B 10' audio · C 5' lectura",
        acciones: btn.map((x, i) => ({ lbl: `${x.tag} ↗`, color: OBS, url: x.url as string, fill: i === 0 })),
        ...(gS ? { guias: [gS] } : {}),
      };
    }
    case 'business': {
      // v6.02c (E5): Estudio Pulso con franja propia (13:00-13:25 · NBME 12:30 · sábado = tracker del OUTPUT)
      const r = bizDiaDe(iso);
      const gB = guiaBusinessDe(iso);
      const tramo = primerEnlace(gB, /youtube|spotify/);
      const obsB = primerEnlace(gB, /^obsidian:/);
      return {
        tema: gB ? gB.titulo : r ? `${r.materia} · ${r.lectura}` : 'Business',
        sub: r && r.accion ? `acción: ${r.accion}` : gB && /tracker/.test(gB.titulo) ? 'tracker semanal + cierre de la página del OUTPUT' : 'Estudio Pulso',
        acciones: [...(tramo ? [{ lbl: '▶ Tramo ↗', color: Colors.brass, url: tramo, fill: true }] : []), ...(obsB ? [{ lbl: '◆ 01_PULSO', color: OBS, url: obsB, fill: !tramo }] : [])],
        ...(gB ? { guias: [gB] } : {}),
      };
    }
    case 'revision': {
      // v6.02c (E5): la revisión del sábado con su fichero S<NN>_<sábado>.md (lo crea gen_revision_semanal.js) y los 30′ partidos
      const gR = guiaRevisionDe(iso);
      // v6.09b: el domingo de llegada (dom 22-nov) hace la revisión del sábado sin sesión de la víspera (S01_2026-11-21, con --forzar)
      const sabR = revisionSabadoDe(iso);
      return {
        tema: `${revisionFicheroDe(sabR)} · 10 métricas + checklist G + 4 decisiones`,
        sub: `node DATA/_scripts/gen_revision_semanal.js ${sabR}${sabR !== iso ? ' --forzar' : ''} → abre el fichero · método: DATA/REVISION_SEMANAL.md`,
        acciones: [{ lbl: `${revisionFicheroDe(sabR).slice(0, 3)} ↗`, color: Colors.champagne, url: vsRevision(iso), fill: true }, { lbl: 'Método ↗', color: Colors.champagne, url: 'https://github.com/josephMAX-svg/joseph-md-app/blob/master/DATA/REVISION_SEMANAL.md' }],
        ...(gR ? { guias: [gR] } : {}),
      };
    }
    default:
      return { tema: b.detalle ?? '', sub: '', acciones: [] };
  }
}

/**
 * v6.02c F2 (E6) · CABECERA de un bloque (hora · AHORA/✓ · nombre · tema · sub). Sin guía = la de la plantilla. Con guía = «la guía manda»:
 * hora = unión de sus franjas, AHORA solo dentro de una franja de la guía (los huecos —p. ej. el SYNAPSE del lun 19 entre 07:25 y 07:55— no
 * cuentan), nombre sin la descripción genérica, tema = título(s) de la guía con su hora, sub = «🧭 la guía manda» (+ el sub del plan si no es
 * USMLE, cuyo sub genérico es el que contradecía).
 */
function cabeceraBloque(b: BloqueV6, c: { tema: string; sub: string; guias?: GuiaBloque[] }, ahora: number): {
  ini?: string | null; fin?: string | null; enCurso: boolean; pasado: boolean; nombre: string; tema: string; sub: string; varias: boolean; conGuia: boolean;
} {
  const gs = c.guias ?? [];
  const span = spanGuias(gs);
  if (!span) {
    return {
      ini: b.ini, fin: b.fin, enCurso: !!b.ini && !!b.fin && ahora >= hm(b.ini) && ahora < hm(b.fin),
      pasado: !!b.fin && ahora >= hm(b.fin) && b.ini !== b.fin, nombre: b.nombre, tema: c.tema, sub: c.sub, varias: false, conGuia: false,
    };
  }
  const tema = fechasRealesEnTexto(gs.length === 1 ? (gs[0] as GuiaBloque).titulo : gs.map((g) => `${g.franja.slice(0, 5)} ${tituloCorto(g.titulo)}`).join(' → '), b.plan); // v6.02d: fechas reales visibles
  // v7.01g (sáb 5-dic-2026, revisión): una guía DENTRO de la franja de otra más larga del mismo bloque (el Feynman del dom 13 y 27-dic, dentro del IA del domingo:
  //   feynmanDentroShipDe) no suma sus minutos ni cuenta como franja aparte: ya van en los de la de fuera (sin esto, «1 h 25′ en 2 franjas» en la ventana de 75′)
  const largo = (f: { ini: string; fin: string }): number => aMinutos(f.fin) - aMinutos(f.ini);
  const gsMin = gs.filter((g) => { const a = partesFranja(g.franja); return !a || !gs.some((h) => { const q = h === g ? null : partesFranja(h.franja); return !!q && aMinutos(q.ini) <= aMinutos(a.ini) && aMinutos(a.fin) <= aMinutos(q.fin) && largo(q) > largo(a); }); });
  const sub = `🧭 la guía manda · ${span.ini}–${span.fin} · ${fmtMin(gsMin.reduce((a, g) => a + g.totalMin, 0))}${gsMin.length > 1 ? ` en ${gsMin.length} franjas` : ''} · pasos en la tarjeta de abajo${b.plan !== 'usmle' && c.sub ? ` · ${c.sub}` : ''}`;
  return {
    ini: span.ini, fin: span.fin, enCurso: gs.some((g) => enFranja(g.franja, ahora)), pasado: ahora >= hm(span.fin),
    nombre: nombreBase(b.nombre), tema, sub, varias: gs.length > 1, conGuia: true,
  };
}

export default function TodayMission({ onGo }: { onGo?: (screen: string) => void }) {
  const iso = useHoyReal(); // c45 (A): = todayISO(); repinta a medianoche / al volver a la pestaña (antes, con el reloj de 30 s del Home)
  const ahora = nowMin();
  const sem = semanaStep1(iso);
  const [modo, setModo] = useSelDeHoy<ModoNivel>(iso, () => leerModo(iso)); // c45: el nivel guardado del día nuevo
  const cambiarModo = (n: ModoNivel) => { setModo(n); guardarModo(iso, n); };
  const [, setTick] = useState(0);
  // v6.00: el turno re-renderiza la plantilla; en F4 se trae el rol de Supabase (serums_turnos; tolerante a que no exista)
  useEffect(() => onTurnosChange(() => setTick((t) => t + 1)), []);
  useEffect(() => { if (aplicaTurno(iso)) void pullTurnos(addDiasISO(iso, -7), addDiasISO(iso, 63)); }, [iso]);
  const p = plantillaDelDia(iso);
  const fase = faseV6(iso);
  const enF4 = fase === 'F4' && aplicaTurno(iso);
  // v6.02c · guía USMLE que no cae en ningún bloque USMLE de la plantilla (p. ej. Anki del sábado/domingo)
  const cubiertasUsmle = new Set(p.bloques.filter((b) => b.plan === 'usmle').flatMap((b) => contenidoBloque(b, p, iso).guias ?? []).map((g) => g.franja));
  const usmleFuera = p.corrida ? [] : guiaUsmleDe(iso).filter((g) => !cubiertasUsmle.has(g.franja)); // v6.02d: semana corrida → todo va en sus bloques

  return (
    <View style={st.wrap}>
      <View style={st.head}>
        <View style={st.titleRail} />
        <Text style={st.title}>MISIÓN DE HOY</Text>
        <View style={st.faseChip}><Text style={st.faseTxt}>{faseActual(iso)}</Text></View>
        {(!sem.fueraDeRango || sem.pausa || sem.examen) && ( /* v6.00: la semana del examen (fuera de rango, n = 42) muestra el chip «examen» */
          <View style={[st.faseChip, (sem.deload || sem.pausa) && { borderColor: Colors.amber + '66', backgroundColor: Colors.amber + '1A' }]}>
            <Text style={[st.faseTxt, (sem.deload || sem.pausa) && { color: Colors.amber }]}>{semanaLabel(sem)}{sem.hito ? ` · ${sem.hito}` : ''}{sem.deload ? " · DELOAD secundarios −50 % (piso 30' · MIR 1 h)" : ''}</Text>
          </View>
        )}
        <Text style={st.fecha}>{iso}</Text>
      </View>
      {/* v6.00 · banner de día protegido (§A3) */}
      {p.protegido && (
        <View style={[st.banner, { borderColor: CORAL + '88', backgroundColor: CORAL + '14' }]}>
          <Text style={[st.bannerTxt, { color: CORAL }]}>🛡 DÍA PROTEGIDO · {p.protegido}</Text>
          <Text style={st.modoInfo}>Sin MIR, Research, Derma ni AURUM. {p.titulo}</Text>
        </View>
      )}
      {/* v6.00 · F2: el Step 1 está en PAUSA (§B2) · v7.00: la pausa empieza el D1 (step1.pausa_desde) → también en F1 y la transición, con el mantenimiento de step1.mantenimiento */}
      {(fase === 'F1' || fase === 'TRANSICION' || fase === 'F2') && iso >= FECHAS_V6.step1.pausa_desde && iso < FECHAS_V6.step1.reinicio && (
        <View style={[st.banner, { borderColor: GREEN + '66', backgroundColor: GREEN + '10' }]}>
          <Text style={[st.bannerTxt, { color: GREEN }]}>🇺🇸 Step 1 en PAUSA — mantenimiento (Anki ≤10′ L-V + sesión USMLE)</Text>
          <Text style={st.modoInfo}>Anki USMLE 05:00-05:10 L-V (solo vencidas o nuevas; FSRS 90 %; los mar · jue con sesión, 05:10-05:13 y ≤3′: su 05:00 es de las cifras ENCAPS) · sesión USMLE de mantenimiento {FECHAS_V6.step1.mantenimiento.f1.hora} los mar · jue de diciembre y {FECHAS_V6.step1.mantenimiento.f2.hora} los sábados de la intensiva (hasta el {diaMesCorto(FECHAS_V6.step1.mantenimiento.f2.hasta)}) · reinicio {dowCorto(FECHAS_V6.step1.reinicio)} {diaMesCorto(FECHAS_V6.step1.reinicio)}.</Text>
        </View>
      )}
      {/* v6.00 · F4: turno del día + rol semanal */}
      {enF4 && p.plantilla !== 'DOMINGO' && <TurnoSelector iso={iso} />}{/* v6.00: el domingo es libre (sin turno que marcar); el rol semanal sigue visible */}
      {enF4 && <RolSemanal iso={iso} />}
      {/* v5.7 · modo del día (PROTOCOLO_MODO_MINIMO): VERDE todo · ÁMBAR secundarios al mínimo · ROJO Anki + 10Q + dormir */}
      <View style={[st.modoCard, { borderColor: MODO_COLOR[modo] + '55' }]}>
        <ModoSelector nivel={modo} onChange={cambiarModo} />
        <Text style={st.modoInfo}>
          {modo === 'VERDE'
            ? `VERDE · ${MODO_INFO.VERDE.resumen} Pasa a ÁMBAR si: ${MODO_INFO.AMBAR.disparador}. ROJO si: ${MODO_INFO.ROJO.disparador}.`
            : `${MODO_INFO[modo].label} · ${MODO_INFO[modo].resumen} (disparador: ${MODO_INFO[modo].disparador})${modo === 'ROJO' ? ' · el día perdido NO mueve el examen: su fila se hace en la próxima fila COLCHÓN (F1: sin colchón → pasa al tramo 2 el jue 31-dic)' : ''}`}
        </Text>
      </View>
      {p.notas.length > 0 && (
        <View style={st.notasBox}>
          {p.notas.map((n, i) => <Text key={i} style={st.modoInfo}>• {n}</Text>)}
        </View>
      )}
      {p.bloques.length === 0 && (
        <View style={[st.bloque, { borderLeftColor: Colors.muted }]}>
          <View style={{ flex: 1 }}>
            <Text style={st.bloqueNombre}>{p.titulo}</Text>
            <Text style={st.bloqueSub}>Sin bloques de estudio hoy.</Text>
          </View>
        </View>
      )}
      {p.bloques.map((b) => {
        const color = PLAN_COLOR[b.plan];
        const enCurso = !!b.ini && !!b.fin && ahora >= hm(b.ini) && ahora < hm(b.fin);
        const pasado = !!b.fin && ahora >= hm(b.fin) && b.ini !== b.fin;
        // v6.02c (E5): los opcionales del domingo no tienen «mínimo» · v6.07: + el ENCAPS opcional del domingo; los bloques ENCAPS nuevos usan
        //   encapsManana.ENCAPS_MINIMO (la mañana ENCAPS es el bloque PRINCIPAL de lun · mié · vie: en ROJO conserva su mínimo, no «Omitido»)
        // v6.10z: + el encaps-rec de lo que no cupo de una mañana (sinMinimo: 27′ de lectura sin versión reducida; el mínimo ROJO de encaps-rec habla de PPT)
        const minimo = !b.frente || /^(feynman|anki-dom|encaps-dom\d*)$/.test(b.id) || (b.id === 'encaps-rec' && !!encapsRecuperaDe(iso, b.ini)?.sinMinimo) ? null
          : ENCAPS_MINIMO[b.id] ? (modo === 'VERDE' ? null : ENCAPS_MINIMO[b.id]![modo === 'AMBAR' ? 'AMBAR' : 'ROJO'])
            : minimoPorFrente(b.frente as Frente, modo, iso);
        const omitido = !!minimo && /^Omitid/.test(minimo);
        if (!b.frente && b.plan !== 'usmle' && b.plan !== 'encaps') {
          // SERUMS · gimnasio · vida · revisión: fila compacta
          return (
            <View key={`${b.fechaPlan ?? iso}:${b.id}:${b.ini ?? ''}`} style={[st.compacta, { borderLeftColor: color }, enCurso && { backgroundColor: color + '14' }]}>
              <Text style={[st.compactaHora, { color }]}>{b.hora}</Text>
              <Text style={st.compactaTxt} numberOfLines={2}>{PLAN_FLAG[b.plan]} {b.nombre}</Text>
              {enCurso && <AhoraChip color={color} />}
            </View>
          );
        }
        const c = contenidoBloque(b, p, iso);
        // v6.02c F2 (E6): con guía, la cabecera la manda la guía (franja real + títulos), no el texto genérico de la plantilla
        const { ini, fin, enCurso: enCursoG, pasado: pasadoG, nombre: nombreH, tema: temaH, sub: subH, varias, conGuia } = cabeceraBloque(b, c, ahora);
        return (
          <React.Fragment key={`${b.fechaPlan ?? iso}:${b.id}:${b.ini ?? ''}`}>
          <TouchableOpacity activeOpacity={onGo ? 0.8 : 1} onPress={() => onGo?.('Estudio')}
            style={[st.bloque, { borderLeftColor: color }, enCursoG && { backgroundColor: color + '14', borderColor: color + '66' }, (pasadoG || omitido) && { opacity: 0.5 }]}>
            <View style={st.horaCol}>
              <Text style={[st.hora, { color }]}>{ini ?? '—'}</Text>
              <Text style={st.horaFin}>{ini && fin && ini !== fin ? fin : ini ? '' : b.hora}</Text>
              {enCursoG && <AhoraChip color={color} />}
              {pasadoG && <Text style={st.checkTxt}>✓</Text>}
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={st.bloqueNombre}>{PLAN_FLAG[b.plan]} {nombreH}</Text>
              {minimo ? (
                <Text style={[st.bloqueTema, { color: MODO_COLOR[modo] }]} numberOfLines={2}>{MODO_INFO[modo].label} → {minimo}</Text>
              ) : null}
              {temaH ? <Text style={st.bloqueTema} numberOfLines={varias ? 3 : 2}>{temaH}</Text> : null}
              {subH ? <Text style={st.bloqueSub} numberOfLines={conGuia ? 2 : 1}>{subH}</Text> : null}
              {b.plan === 'vibecoding' ? <Freno0455 /> : null}
            </View>
            <View style={st.btnCol}>
              {c.acciones.map((a, j) => (
                <TouchableOpacity key={j} activeOpacity={0.85} onPress={() => openUrl(a.url)}
                  style={[st.btn, { borderColor: a.color + '88' }, a.fill && { backgroundColor: a.color + '22' }]}>
                  <Text style={[st.btnTxt, { color: a.color }]}>{a.lbl}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
          {/* v6.02c · qué · cuánto · cómo de las franjas del bloque (formato común GuiaBloque; cada plan las da en su `case`) */}
          {c.guias && c.guias.length > 0 ? (
            <View style={st.guias}>
              {c.guias.map((g, k) => <GuiaBloqueCard key={k} g={g} color={color} compacto ahora={enFranja(g.franja, ahora)} />)}
            </View>
          ) : null}
          </React.Fragment>
        );
      })}
      {/* v6.02c · USMLE: franjas de la guía sin bloque en la plantilla de hoy (Anki del sábado 19:00 / domingo 17:00) */}
      {usmleFuera.length > 0 && p.bloques.length > 0 && ( /* v7.09: en un día libre no se enseña */
        <View style={st.guias}>
          <Text style={st.bloqueSub}>🇺🇸 USMLE · fuera de los bloques de hoy</Text>
          {usmleFuera.map((g, k) => <GuiaBloqueCard key={k} g={g} color={GREEN} compacto={!enFranja(g.franja, ahora)} ahora={enFranja(g.franja, ahora)} />)}
        </View>
      )}
      <Text style={st.nota}>Plantilla {p.plantilla} (plantillasV6 · V6_ESPEC §A1/§B4.1) · toca un bloque → abre Estudio · ◆ Obsidian = nota madre donde caen los APEX · 04:55 commit selectivo o nota de estado (nunca git stash) → 05:00 Anki sin excepción · 📓 journal = D:/synapse-journal (node DATA/_scripts/journal_hoy.js) · revisión semanal = sáb 14:00-14:30 hasta el 2-ene (antes de la clase EN VIVO de Theomed 15:00-17:00; desde el 9-ene, sáb 07:15; DATA/REVISION_SEMANAL.md; en el SERUMS, 20' dentro del Step 1 del sábado) · el SHIP del vibecoding (PC) es el DOMINGO, flexible · ENCAPS: mañana lun · mié · vie 07:15-12:00 (Step 1: mar · jue) · 13:00-13:25 = Business (Estudio Pulso) · cada bloque trae su guía «qué · cuánto · cómo» (toca la tarjeta para ver los pasos) · Step 1: {DIAS.length} días en F1 + {DIAS_T2.length} en el tramo 2</Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { marginBottom: Spacing.section ?? Spacing.xl },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' },
  titleRail: { width: 3, height: 13, borderRadius: 2, backgroundColor: Colors.gold },
  title: { fontSize: 12, fontWeight: '800', color: Colors.smallLabel, letterSpacing: 1.4, fontFamily: MONO },
  faseChip: { backgroundColor: TEAL + '1A', borderWidth: 1, borderColor: TEAL + '55', borderRadius: BorderRadius.full, paddingVertical: 2, paddingHorizontal: 10 },
  faseTxt: { fontSize: 10, fontWeight: '800', color: TEAL, letterSpacing: 0.4, fontFamily: MONO },
  fecha: { fontSize: 11, color: Colors.muted, marginLeft: 'auto', fontVariant: ['tabular-nums'], fontFamily: MONO },

  modoCard: {
    backgroundColor: DesktopColors.glass, borderRadius: BorderRadius.lg, borderWidth: 1,
    paddingVertical: 8, paddingHorizontal: 12, marginBottom: 8,
  },
  modoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  modoLbl: { fontSize: 9, fontWeight: '800', color: Colors.smallLabel, letterSpacing: 1.2, fontFamily: MONO, marginRight: 4 },
  modoChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: BorderRadius.full, paddingVertical: 3, paddingHorizontal: 9 },
  modoDot: { width: 7, height: 7, borderRadius: 4 },
  modoTxt: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5, fontFamily: MONO },
  modoInfo: { fontSize: 9, color: Colors.muted, marginTop: 5, lineHeight: 13 },

  // v6.00 · banner protegido / PAUSA · rol semanal · notas de la plantilla
  banner: { borderWidth: 1, borderRadius: BorderRadius.lg, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 8 },
  bannerTxt: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6, fontFamily: MONO },
  rolCard: { backgroundColor: DesktopColors.glass, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: DesktopColors.glassBorder, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 8 },
  rolNav: { fontSize: 12, color: Colors.onSurfaceVariant, fontWeight: '800', paddingHorizontal: 4 },
  rolSem: { fontSize: 10, color: Colors.onSurfaceVariant, fontFamily: MONO, fontVariant: ['tabular-nums'] },
  rolDia: { borderWidth: 1, borderRadius: BorderRadius.md, paddingVertical: 4, paddingHorizontal: 8, alignItems: 'center', minWidth: 54 },
  rolDow: { fontSize: 9, color: Colors.muted, fontFamily: MONO },
  rolTurno: { fontSize: 13, fontWeight: '900', fontFamily: MONO },
  notasBox: { marginBottom: 8, paddingHorizontal: 4 },
  compacta: { flexDirection: 'row', alignItems: 'center', gap: 10, borderLeftWidth: 2, paddingVertical: 4, paddingHorizontal: 10, marginBottom: 3, borderRadius: BorderRadius.sm },
  compactaHora: { fontSize: 10, fontWeight: '800', fontFamily: MONO, fontVariant: ['tabular-nums'], minWidth: 96 },
  compactaTxt: { fontSize: 10, color: Colors.onSurfaceVariant, flex: 1 },

  bloque: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: DesktopColors.glass, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: DesktopColors.glassBorder, borderLeftWidth: 4,
    paddingVertical: 10, paddingHorizontal: 12, marginBottom: 6,
  },
  horaCol: { alignItems: 'center', width: 52 },
  hora: { fontSize: FontSize.labelMd, fontWeight: '800', fontVariant: ['tabular-nums'], fontFamily: MONO },
  horaFin: { fontSize: 9, color: Colors.muted, marginTop: 1, fontVariant: ['tabular-nums'], fontFamily: MONO },
  ahoraChip: { borderRadius: BorderRadius.sm, paddingVertical: 1, paddingHorizontal: 6, marginTop: 3 },
  ahoraTxt: { fontSize: 8, fontWeight: '900', color: '#081325', letterSpacing: 0.5 },
  checkTxt: { fontSize: 11, color: Colors.muted, marginTop: 2 },

  frenoChip: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: BorderRadius.full, paddingVertical: 2, paddingHorizontal: 9, marginTop: 5 },
  frenoTxt: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5, fontVariant: ['tabular-nums'], fontFamily: MONO },

  bloqueNombre: { fontSize: FontSize.labelMd, fontWeight: '800', color: Colors.onSurface },
  bloqueTema: { fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, marginTop: 2, lineHeight: 16 },
  bloqueSub: { fontSize: 9, color: Colors.muted, marginTop: 2 },

  btnCol: { gap: 5, alignItems: 'stretch', minWidth: 86 },
  btn: { borderWidth: 1, borderRadius: BorderRadius.md, paddingVertical: 5, paddingHorizontal: 10, alignItems: 'center' },
  btnTxt: { fontSize: FontSize.labelSm, fontWeight: '800' },
  nota: { fontSize: 9, color: Colors.muted, marginTop: 4 },
  guias: { marginLeft: 16, marginTop: -2, marginBottom: 6 },
});
