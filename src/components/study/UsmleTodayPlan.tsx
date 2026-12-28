import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Platform, TextInput, Share } from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius, Elevation, Hairline, Motion, LineHeight } from '../../theme/tokens';
import { DesktopColors } from '../../theme/desktopStyles';
import { Chip, GlassPanel } from '../empresa/primitives';
import { FadeUp } from '../empresa/visuals';
import {
  DAILY_META, FRANJAS, FRANJAS_REGLAS, DIAS, DIAS_T2, DIAS_TODOS, DiaUSMLE, DiaUSMLEPlan, DiaUSMLE_T2, diaDe, diaPrevio, diaAnterior, ventana7d, TIER_INFO,
  QBV, QBQ, QBF, QBL, yt, nivelInfo, esHito, faseDe, USMLE_GATE,
  semanaDe, esViernesNivel4, esDiaTaper, esDiaDermaStep1, USMLE_TAPER, PROTOCOLO_BLOQUE, DAY_AFTER,
  esFilaT2, etiquetaDiaUSMLE, TIPO_FILA_T2_LABEL, esDiaRitual, enPausaStep1, FRANJA_F3_REENTRADA, FRANJAS_F4_HORAS, FRANJAS_F4_NOTAS,
} from '../../lib/usmleStep1Daily';
import {
  UsmleScore, TipoErrorUW, TIPOS_ERROR, TIPO_ERROR_INFO, loadScores, scoreDe, upsertScore, gateDelDia, exportScoresJSON,
  subtemasValidados, alarmaAbogado, alarmaRelectura, reglaDelTercio, plantillaPorSistema, esParcial, marcarParcial, PISO_AMBAR, semaforoPct,
  evaluarGoNoGo, horasDesde, GONOGO_HORAS,
} from '../../lib/usmleScores';

/** v6.06: sistemas que F1 estudia de verdad (filas de contenido, sin Assessment) — el «STEP 1 VIVO» de F2 mezcla solo esos (antes el texto decía «9 sistemas + bioestadística»). */
import { FECHAS_V6, faseV6, fechaPlanDe, fechaRealDe, USMLE_MANT_SESIONES } from '../../lib/fechasV6';
// v7.00 (D3): texto del MANTENIMIENTO de la pausa (Anki 05:00-05:10 + sesiones USMLE de step1.mantenimiento) y del reinicio (partiendo de cero)
const MANT_F1 = USMLE_MANT_SESIONES.filter((x) => x.tramo === 'f1'), MANT_F2 = USMLE_MANT_SESIONES.filter((x) => x.tramo === 'f2');
const NBME25_T2 = DIAS_T2.find((x) => x.tipo === 'hito' && /NBME 25/.test(x.sub));
import { infoTurno, ordenSemanaDe, onTurnosChange, filaT2DelDia, dowCorto, guardarTurno, desmarcarTurno, TURNOS_V6, TURNO_INFO } from '../../lib/serumsTurnos';
import { plantillaDelDia } from '../../lib/plantillasV6';
import { usmleMirParalelo } from '../../lib/mirUsmleBridge';
import { mirBloques } from '../../lib/mirDailyPlan';
import * as dermaPlan from '../../lib/dermaDailyPlan';
import { agruparProgreso, planHoyD, progresoGlobal, GrupoProgreso } from '../../lib/studyProgress';
import { useDone } from '../../lib/useDone';
import { useHoyReal, useSelDeHoy } from '../../lib/useHoyReal'; // c45: la pestaña abierta de un día para otro vuelve a hoy
import { usmleObsUrl } from '../../lib/obsidianMap';
import { usmleAnkiDeck, ANKIWEB, sysTag, DERMA_STEP1_QUERY } from '../../lib/ankiLinks';
import { guiaUsmleDe, GUIA_USMLE_META } from '../../lib/usmleGuia';
import { guiaFijaDe } from '../../lib/bloquesSueltos';
import { fasePalmertonDe, faseInfo, metodoSistemaDe, ajustesDe, notaDe } from '../../lib/usmlePalmertonFases';
/** semana 1 estructurada (18-oct): en días de hito la hora del texto de la fila (p. ej. «UWSA1 … 09:00-13:00») cede a la de la guía (08:50-13:00). */
function subConGuia(sub: string, fecha: string): string {
  const hito = guiaUsmleDe(fecha).find((g) => /^HITO ·/.test(g.titulo)); // el bloque del hito, no «PREPARACIÓN DEL HITO 1/2» (fix 19-oct)
  if (!hito) return sub;
  return sub.replace(/\d{2}:\d{2}-\d{2}:\d{2}/, `${hito.franja.replace('–', '-')} · la guía manda`);
}
import GuiaBloqueCard from '../GuiaBloqueCard';
import { fechasRealesEnTexto, reemplazosCorrida } from '../../lib/corridaTexto'; // v6.10g: la guía de un día de plan pintada en su día real («mañana», «ayer», corrida_s1.reemplazos), como el Home y el hub MIR

/**
 * UsmleTodayPlan — Plan Step 1 día-a-día, estilo Perú/ENCAPS pero mejor.
 * Botones Step 1/2/3 · navegación Día X/95 (◄►) · sub-pestañas HOY/Horario/7d/Temario.
 * Qbankly: el enlace principal es https («Abrir ↗», cualquier navegador; v6.02c) y «◆ Edge» (microsoft-edge:) queda como alternativa.
 * además del de Chrome. 7 días y temario son clicables → saltan al día. El badge de
 * sistema lleva al Temario con el progreso real del plan por sistema.
 * Palmerton (5-sep-2026): chip de NIVEL UWorld del día (DIAS[].nivelUW) + chip "MIR en paralelo" +
 * tarjeta 📏 MEDICIÓN (pre-test /10 · consolidación % · eval % · tipo de error · gate ✓ subir / ✗ repetir ·
 * export JSON) → usmleScores.ts (localStorage 'jmd-usmle-scores' + Supabase usmle_daily_scores).
 * 2.ª capa Palmerton (19-sep-2026): repaso anclado sobre el último día de CONTENIDO (#6, salta hitos) · shopping list de ayer
 * arrastrada al 07:15 (#28) · kit anti-pánico los días de hito (#26) · Day-After Protocol el día siguiente (#5) · temporizador
 * 2:00/12:00/60:00 (#10) · cambiadas/relecturas (#11) · regla del tercio (#8) · % por bloque + plantilla por sistema en hitos (#27)
 * · chip "x/3 subtemas validados" y gate N3 solo sobre el bloque timed (#13) · reglas por franja en Horario (#16 #17) · toggle de
 * día parcial (§12.6-10). Las HORAS, el temario y las fechas no cambian.
 * v6.00 (6-oct-2026 · V6_ESPEC §F): DOS TRAMOS (DIAS = D1-D60 · DIAS_T2 = T1-T158, d 101-258). Estado PAUSA entre el jue 31-dic y el
 * reinicio (enPausaStep1: nunca muestra T1 como «hoy»). Navegación por ÍNDICE en DIAS_TODOS (D60 → T1 … T158; antes `Día d/95`
 * con totalDias saltaba al d inexistente 61) y etiqueta «Día d/60» · «Tt/158». Bloque D-1/EXAMEN solo en el ritual (esDiaRitual).
 * Filas T: chips tipo · = Dn v5.20 · parte · fase; F4 = plantilla del turno del día (qDia con M/L/G · qDiaT con T; día de hito →
 * plantilla H / H-sáb según ordenSemana); colchón = lista de filas atrasadas «hazla hoy»; hitos = ventana + día real; fila con gate →
 * tarjeta GO/NO-GO (horas acumuladas vs umbral B4.5 + NBME 31/32). Medición: + horas netas del día (extra.horas). Progreso por
 * clave `tramo:system` (no fusiona Psiquiatría ni Colchón de F1 con los del tramo 2). TIER_INFO con fallback CORE.
 * v6.01 (10-oct-2026): corrimiento del D1 al lun 12-oct → F1 = D1-D57 («Día d/57», D57 → T1), sin C1/C2; la bioestadística (v5.20 D79)
 * es una fila del tramo 2 (T3) con chip «DE F1 → tramo 2». El tramo de una fila sale de esFilaT2 (no de «d ≤ 60»).
 * v6.02 (17-oct-2026): corrimiento del D1 al lun 19-oct → F1 = D1-D52 («Día d/52», D52 = NBME 28 mié 30-dic → T1). Sin cambio de lógica:
 * las 6 desplazadas (v5.20 D52-D54, D56, D57 Heme/Onco + D79) son T3-T8 y llevan el mismo chip «DE F1 → tramo 2» (sub «DE F1 → TRAMO 2…»).
 * v6.03 (20-oct-2026): corrimiento del D1 al mié 21-oct → F1 = D1-D50 («Día d/50», D50 = NBME 28 mié 30-dic → T1). Sin cambio de lógica:
 * las filas desplazadas al tramo 2 siguen con el chip «DE F1 → tramo 2» (208 filas en total).
 * v6.05 (24-oct-2026): corrimiento del D1 al lun 26-oct → F1 = D1-D47 («Día d/47», D47 = NBME 28 mié 30-dic → T1). Sin cambio de lógica:
 * las 11 filas desplazadas (T3-T13) llevan el chip «DE F1 → tramo 2» (229 filas en total: 47 de F1 + T1-T182).
 * v6.05b (24-oct-2026): sin cambio de código — la 🧭 Guía del día (guiaUsmleDe por fecha) cubre también las filas desplazadas T3-T13 (7 franjas
 *   F3, con la 16:15 REENTRADA), el NBME 29 (T2, Day-After 1/6) y los días de cola de vídeo T14-T18 (07:15-07:45).
 * v6.06 (31-oct-2026): corrimiento del D1 al lun 2-nov → F1 = D1-D42 («Día d/42», D35 = NBME 27 vie 18-dic · D42 = NBME 28 mié 30-dic → T1).
 *   Sin cambio de código: las 16 filas desplazadas (T3-T18) llevan el chip «DE F1 → tramo 2» y su 🧭 Guía (cola de vídeo T19-T23); 224 filas.
 * v6.02c (18-oct-2026, E1): 🧭 GUÍA DEL DÍA en 📋 HOY = qué · cuánto · cómo de CADA franja (usmleGuia.ts, GENERADO por
 *   DATA/_scripts/usmle/gen_usmle_guia.js; formato común GuiaBloque + GuiaBloqueCard): vídeos B&B exactos con minutos y su reparto,
 *   filtros reales del Test Composer (System + nº de preguntas), Library con su doc, respaldo Mehlman y AVISO cuando el mapeo no es
 *   exacto. Fin de semana (sin fila del plan): arriba, la guía de HOY (Anki del Calendar). Qbankly ya no depende de Edge:
 *   «Abrir ↗» = https en cualquier navegador; «◆ Edge» queda como alternativa. Fechas, D#, niveles y contenido del plan: sin cambio.
 */
/** Ficha de tier con fallback (las filas nuevas del tramo 2 traen tier, pero nunca romper la UI). */
const tierDe = (t: string) => TIER_INFO[t] ?? (TIER_INFO.CORE as { c: string; t: string });
/** Etiqueta corta del día (D10 · T51). */
const etq = (x: DiaUSMLE): string => (esFilaT2(x) ? `T${x.t}` : `D${x.d}`);
/**
 * v6.10r (jue 19-nov · hallazgo 7 del chat USMLE): F1 en BASE CERO = fila de F1, sin hito, con fase Palmerton N0 o N1 y con 🧭 Guía del día.
 * Esos días manda la guía (la misma que copia el Calendar): los widgets de la plantilla clásica (pre-test 10Q 08:15, consolidación 20-30Q,
 * eval cronometrada 18:00, temporizador de 2′, «mañana a las 07:15») se adaptan al nivel 0-1 (Tutor, sin tiempo por pregunta) o se ocultan.
 * aFondo (nivel 0) = nº de «PREGUNTA k/N a fondo» de la guía (respaldo: qDia − 5 de validación).
 */
interface BaseCero { nivel: 0 | 1; aFondo: number }
function baseCeroDe(dia: DiaUSMLE): BaseCero | null {
  if (esFilaT2(dia) || esHito(dia)) return null;
  const fp = fasePalmertonDe(dia.d);
  if (!fp || (fp.fase !== 'N0' && fp.fase !== 'N1')) return null;
  const guia = guiaUsmleDe(dia.fecha);
  if (!guia.length) return null;
  if (fp.fase === 'N1') return { nivel: 1, aFondo: 0 };
  const m = guia.map((g) => /PREGUNTA \d+\/(\d+) a fondo/i.exec(g.titulo)).find((x): x is RegExpExecArray => !!x);
  return { nivel: 0, aFondo: m ? Number(m[1]) : Math.max(1, dia.qDia - 5) };
}
/** Franja de la guía con la revalidación del subtema anterior (07:15; tras el NBME 25, la que diga la guía). */
const bloqueRevalidacion = (fecha: string) => guiaUsmleDe(fecha).find((g) => /REVALIDACI[ÓO]N|VALIDACI[ÓO]N (DE )?48 H/i.test(g.titulo));
/** Tipos del tramo 2 que NO son «atrasables»: anclas (hitos, day-after, taper, ritual) y el propio colchón (§B7.1). */
const NO_ATRASABLE = new Set(['colchon', 'hito', 'day_after', 'taper', 'ritual']);
const GREEN = Colors.green;   // jade (US console) — migrado de #3FB984 fosforescente
const RED = Colors.coral;     // terracotta — migrado de #E5484D
const EDGE = '#5B86B8';       // sapphire apagado (marca MS Edge, sin neón) — de #3DA5E0
const OBS = Colors.purple;    // amethyst — migrado de #A78BFA
const READ = Colors.blue;     // sapphire (active reading) — migrado de #7BB1FF
const APEX = Colors.gold;     // oro-firma para el APEX transversal — migrado de #F5A623
function openUrl(u: string) { Linking.openURL(u).catch(() => {}); }
function openEdge(u: string) { Linking.openURL('microsoft-edge:' + u).catch(() => openUrl(u)); }
function fmtFecha(iso: string): string {
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  try { const d = new Date(iso + 'T12:00:00'); return `${dias[d.getDay()]} ${iso.slice(8, 10)}-${iso.slice(5, 7)}`; } catch { return iso; }
}
function addDiasISO(iso: string, n: number): string {
  try { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); } catch { return iso; }
}

/**
 * Puente MIR → Step 1 (gaps v3b mir #9). v7.02b (12-dic-2026): el MIR ya no va ~1 semana por delante de su sistema Step 1 (reordenado: Infecciosas →
 * Pediatría → GO → Gastro → Cardio, y el Step en pausa hasta el reinicio), así que no se anuncia como «prime en español»: solo el dato real, la asignatura
 * MIR de la semana pasada y el homólogo MIR del sistema de hoy (con su D#), para el repaso anclado de las 07:15.
 */
function mirPrecedio(dia: DiaUSMLE): { texto: string; tag: string } | null {
  const prev = usmleMirParalelo(addDiasISO(dia.fecha, -7)) || usmleMirParalelo(dia.fecha);
  let homologo: { asignatura: string; dIni: number; dFin: number } | null = null;
  try { homologo = mirBloques().find((b) => b.usmleSystem === dia.system) || null; } catch { homologo = null; }
  if (!prev && !homologo) return null;
  const partes: string[] = [];
  if (prev) partes.push(`MIR de la semana pasada: ${prev.asignatura} (D${prev.dIni}-D${prev.dFin})`);
  if (homologo && (!prev || homologo.asignatura !== prev.asignatura)) partes.push(`homólogo MIR de ${dia.system}: ${homologo.asignatura} (D${homologo.dIni}-D${homologo.dFin})`);
  return { texto: partes.join(' · '), tag: sysTag(dia.system) };
}

/**
 * Puente Derma → Step 1 (gaps v3b derma #6): los átomos Derma que cuentan doble el día de "dermato Step 1".
 * `DERMA_STEP1_DIAS` lo exporta otro agente en dermaDailyPlan.ts (import defensivo); si aún no existe, la lista fija del gap.
 */
const DERMA_STEP1_FALLBACK = [7, 8, 10, 12, 14, 16, 23, 24];
function dermaStep1Atomos(): { d: number; sub: string; fecha: string }[] {
  const mod: any = dermaPlan;
  const ids: number[] = Array.isArray(mod.DERMA_STEP1_DIAS) && mod.DERMA_STEP1_DIAS.length ? mod.DERMA_STEP1_DIAS : DERMA_STEP1_FALLBACK;
  const dias: any[] = Array.isArray(mod.DERMA_DIAS) ? mod.DERMA_DIAS : [];
  return ids.map((d) => { const x = dias.find((y) => y && y.d === d); return { d, sub: x ? String(x.sub) : `átomo d${d}`, fecha: x ? String(x.fecha) : '' }; });
}

/** Cola de hoy: ítem con link https («Abrir ↗», cualquier navegador). `edge` añade «◆ Edge» como alternativa (Qbankly). */
function ColaItem({ icon, lbl, val, sub, color, url, edge }: { icon: string; lbl: string; val: string; sub: string; color: string; url: string; edge?: boolean }) {
  return (
    <View style={[st.cola, { borderLeftColor: color }]}>
      <Text style={st.colaIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={st.colaLbl}>{lbl}</Text>
        <Text style={st.colaVal} numberOfLines={2}>{val}</Text>
        <Text style={st.colaSub}>{sub}</Text>
      </View>
      <View style={{ gap: 5, minWidth: 64 }}>
        <TouchableOpacity activeOpacity={0.85} onPress={() => openUrl(url)} style={[st.verBtn, { borderColor: color + '88' }]}>
          <Text style={[st.verTxt, { color }]}>{edge ? 'Abrir ↗' : 'ver ↗'}</Text>
        </TouchableOpacity>
        {edge && (
          <TouchableOpacity activeOpacity={0.85} onPress={() => openEdge(url)} style={st.edgeBtn}>
            <Text style={st.edgeTxt}>◆ Edge</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function HoyView({ dia, onOpenTemario, hecho, onToggle, done, onPick, hoy }: { dia: DiaUSMLEPlan; onOpenTemario: () => void; hecho: boolean; onToggle: (d: number) => void; done: Set<number>; onPick: (d: number) => void; hoy: string }) {
  const prev = diaPrevio(dia);            // #6: último día de CONTENIDO (salta los hitos 🎯)
  const ayer = diaAnterior(dia);          // D-1 literal (puede ser un hito)
  const postHito = !!ayer && esHito(ayer); // #5: hoy toca el Day-After Protocol además del subtema
  const scoresHoy = loadScores();
  const sPrev = prev ? scoreDe(scoresHoy, prev.fecha) : undefined;      // #28: shopping list de ayer (notas)
  const sAyer = ayer && ayer !== prev ? scoreDe(scoresHoy, ayer.fecha) : undefined;
  const sv = subtemasValidados(scoresHoy, dia);                          // #13
  const [parcial, setParcial] = useState<boolean>(() => esParcial(dia.fecha)); // §12.6-10
  useEffect(() => { setParcial(esParcial(dia.fecha)); }, [dia.fecha]);
  const toggleParcial = () => { const n = !parcial; marcarParcial(dia.fecha, n); setParcial(n); };
  const tier = tierDe(dia.tier);
  const niv = nivelInfo(dia.nivelUW);
  const mir = usmleMirParalelo(dia.fecha);
  const t2 = esFilaT2(dia) ? dia : null;                  // v6.00: fila del tramo 2
  const ritual = esDiaRitual(dia);
  const enF4 = !!t2 && t2.fase === 'F4';
  const pl = enF4 ? plantillaDelDia(dia.fecha) : null;    // F4: plantilla del turno (H / H-sáb si cae el hito)
  const turnoDia = enF4 ? infoTurno(dia.fecha) : null;
  const qHoy = t2 && t2.qDiaT != null && turnoDia?.turno === 'T' ? t2.qDiaT : dia.qDia;
  const hitoAsig = t2 && t2.tipo === 'hito' ? ordenSemanaDe(dia.fecha).hitos.find((h) => h.fila.d === t2.d) ?? null : null;
  const atrasadas = t2 && t2.tipo === 'colchon' ? DIAS_T2.filter((x) => x.fecha < hoy && x.fecha < dia.fecha && !done.has(x.d) && !NO_ATRASABLE.has(x.tipo)) : [];
  const gng = t2 && t2.gate ? evaluarGoNoGo(loadScores(), hoy, t2.gate) : null;
  const mirPrev = mirPrecedio(dia);
  const viernesN4 = esViernesNivel4(dia);
  const taper = esDiaTaper(dia);
  const hitoHoy = esHito(dia); // día de UWSA/NBME/Free 120: no hay pre-test de nivel 1, la mañana es el sim
  const derma = esDiaDermaStep1(dia);
  const atomos = derma ? dermaStep1Atomos() : [];
  const notaColor = taper ? RED : Colors.gold;
  // v6.10r: F1 en base cero (nivel 0-1) → la guía manda; fi0 = la ficha de la fase N0 (preguntas · criterio para pasar a nivel 1)
  const bc = baseCeroDe(dia);
  const fi0 = bc?.nivel === 0 ? faseInfo('N0') : undefined;
  const rv = bc && prev ? bloqueRevalidacion(dia.fecha) : undefined;
  // v6.02c · 🧭 guía «qué · cuánto · cómo» de cada franja (usmleGuia.ts). Fin de semana: la de HOY (no hay fila del plan ese día).
  const guia = guiaUsmleDe(dia.fecha);
  // v7.09: la guía fija del día (bloquesSueltos: lun 28 = 1/12 + 2/12 · jue 31 = 4/12) sustituye a la de usmleGuia, igual que en la portada
  const fijaHoy = guiaFijaDe(hoy, 'usmle-mant');
  const guiaHoyFuera = hoy !== dia.fecha && !DIAS_TODOS.some((x) => x.fecha === hoy) ? (fijaHoy ? [...guiaUsmleDe(hoy).filter((g) => !/^USMLE MANT /.test(g.titulo)), fijaHoy] : guiaUsmleDe(hoy)) : [];
  const ahoraMin = (() => { try { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); } catch { return -1; } })();
  const enCurso = (franja: string): boolean => {
    const m = /^(\d{2}):(\d{2})–(\d{2}):(\d{2})$/.exec(franja); if (!m) return false;
    const a = Number(m[1]) * 60 + Number(m[2]), b = Number(m[3]) * 60 + Number(m[4]); return ahoraMin >= a && ahoraMin < b;
  };
  return (
    <View>
      {/* v6.02c · fin de semana / día sin fila: la guía de HOY va primero (Anki del Calendar) */}
      {guiaHoyFuera.length > 0 && (
        <FadeUp>
          {/* v6.02d: fecha real visible (semana corrida) */}
          <Text style={st.secLbl}>🧭 Hoy {fmtFecha(fechaRealDe(hoy, 'usmle'))} · sin fila del plan · qué · cuánto · cómo</Text>
          {guiaHoyFuera.map((g, i) => <GuiaBloqueCard key={`h${i}`} g={reemplazosCorrida(g, hoy)} color={GREEN} ahora={enCurso(g.franja)} />)}
        </FadeUp>
      )}
      {/* Tema del día — el badge de sistema lleva al Temario */}
      <FadeUp>
        <View style={[st.temaCard, { borderColor: tier.c + '55' }]}>
          <View style={st.temaTop}>
            <TouchableOpacity activeOpacity={0.8} onPress={onOpenTemario} style={[st.sysBadge, { backgroundColor: tier.c + '1F', borderColor: tier.c + '66' }]}>
              <Text style={[st.sysBadgeTxt, { color: tier.c }]}>{dia.system} ›</Text>
            </TouchableOpacity>
            <Chip label={tier.t} color={tier.c} small />
            <Chip label={t2 ? `TRAMO 2 · ${t2.fase}` : '1ª vuelta · F1'} color={GREEN} small />
            {t2 && <Chip label={`${TIPO_FILA_T2_LABEL[t2.tipo]}${t2.parte ? ` · parte ${t2.parte}` : ''}`} color={t2.tipo === 'colchon' ? Colors.gold : t2.tipo === 'hito' ? Colors.gold : Colors.muted} small />}
            {t2 && t2.dOrig != null && <Chip label={`= D${t2.dOrig} v5.20`} color={Colors.muted} small />}
            {t2 && t2.dF1 != null && <Chip label={`RECUPERACIÓN F1 · D${t2.dF1}`} color={RED} small />}
            {t2 && t2.dF1 == null && /^DE F1 → TRAMO 2/.test(t2.sub) && <Chip label="DE F1 → tramo 2 (corrimiento)" color={Colors.gold} small />}
            {t2 && t2.adapt && <Chip label="inducción SERUMS (50 %)" color={Colors.muted} small />}
            <Chip label={`Fase ${faseDe(dia.d)}`} color={Colors.muted} small />
            <Chip label={bc?.nivel === 0 ? `NIVEL 0 · ${bc.aFondo} a fondo + 5 de validación · Tutor` : `Nivel UW ${dia.nivelUW} · ${qHoy}Q${t2 && t2.qDiaT != null ? ` (M/L/G ${t2.qDia} · T ${t2.qDiaT})` : ''}`} color={niv.color} small />
            {viernesN4 && <Chip label={`N4 semanal · S${semanaDe(dia.fecha)}`} color={Colors.gold} small />}
            {taper && <Chip label={t2?.dOrig === 95 ? 'TAPER · D95 sesión MÍNIMA (≤1 h)' : t2?.dOrig === 94 ? 'TAPER · D94 · última sesión de banco' : 'TAPER · semana previa (≤2 h, solo bloque A)'} color={RED} small />}
            {ritual && <Chip label="RITUAL · sin estudio" color={RED} small />}
            {!hitoHoy && faseDe(dia.d) === 'A' && (dia.nivelUW === 2 || dia.nivelUW === 3) && sv.total > 0 && <Chip label={`${sv.n}/${sv.objetivo} subtemas validados · ${dia.system}`} color={sv.n >= sv.objetivo ? GREEN : Colors.gold} small />}
            {parcial && <Chip label="🚦 DÍA PARCIAL (ROJO)" color={RED} small />}
            {derma && <Chip label="cuenta doble Derma ↔ Step 1" color={Colors.gold} small />}
            {mir && <Chip label={mir.texto} color={Colors.gold} small />}
            {usmleObsUrl(dia.d) && (
              <TouchableOpacity activeOpacity={0.8} onPress={() => openUrl(usmleObsUrl(dia.d)!)}
                style={[st.sysBadge, { backgroundColor: OBS + '1F', borderColor: OBS + '77' }]}>
                <Text style={[st.sysBadgeTxt, { color: OBS }]}>◆ Obsidian</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={st.temaTitle}>{subConGuia(dia.sub, dia.fecha)}</Text>
          <Text style={st.temaSub}>{t2 ? `${etiquetaDiaUSMLE(dia)} · ${t2.fase} · fase UWorld ${t2.faseUW} · ${t2.h} h al piso · toca el sistema para ver el temario y tu avance ›` : 'Subtema atómico del día · 1/día · toca el sistema para ver todo el temario y tu avance ›'}</Text>
          {fi0
            ? <Text style={[st.temaSub, { color: niv.color }]}>Nivel 0 · arranque desde cero — {fi0.preguntas} · Tutor (sin tiempo por pregunta) + 5 de validación. Pasa a nivel 1 con: {fi0.pasa}.</Text>
            : <Text style={[st.temaSub, { color: niv.color }]}>Nivel {niv.nivel} · {niv.nombre} — {niv.formato}. Gate: {niv.umbral}.</Text>}
          <TouchableOpacity activeOpacity={0.85} onPress={() => onToggle(dia.d)} style={[st.doneBtn, hecho ? st.doneBtnOn : st.doneBtnOff]}>
            <Text style={[st.doneBtnTxt, { color: hecho ? '#0A1A12' : GREEN }]}>{hecho ? '✓ Completado hoy' : '○ Marcar como completado'}</Text>
          </TouchableOpacity>
          {/* §12.6-10 · día PARCIAL = modo ROJO de PROTOCOLO_MODO_MINIMO (solo Anki AM + 10Q pre-test): no es "completado", cuenta como perdido para el corrimiento */}
          <TouchableOpacity activeOpacity={0.85} onPress={toggleParcial} style={[st.parcialBtn, parcial && { backgroundColor: RED + '22', borderColor: RED + '99' }]}>
            {/* v6.10r: en base cero no hay pre-test de 10Q ni filas COLCHÓN en F1 (el día perdido lo recoloca el chat de plan) */}
            <Text style={[st.parcialTxt, { color: parcial ? RED : Colors.muted }]}>{bc
              ? (parcial ? '🚦 DÍA PARCIAL marcado · solo Anki AM + las preguntas de la 1.ª franja de la guía (ROJO) · cuenta como día perdido: lo recoloca el chat de plan (aquí no se mueve nada)' : '🚦 Marcar como día PARCIAL (ROJO: solo Anki AM + las preguntas de la 1.ª franja de la guía; el resto del bloque = dormir)')
              : (parcial ? '🚦 DÍA PARCIAL marcado · solo Anki AM + 10Q (ROJO) · cuenta como día perdido: la fila se hace en la próxima fila COLCHÓN (v6.00, sin corrimiento)' : '🚦 Marcar como día PARCIAL (ROJO: solo Anki AM + 10Q pre-test; el resto del bloque = dormir)')}</Text>
          </TouchableOpacity>
        </View>
      </FadeUp>

      {/* v6.02c · 🧭 GUÍA DEL DÍA: cada franja con qué · cuánto · cómo · enlace directo (la franja en curso, desplegada) */}
      {guia.length > 0 && (
        <FadeUp delay={6}>
          <Text style={st.secLbl}>🧭 Guía del día · qué · cuánto · cómo · {guia.length} franjas · {guia.reduce((a, g) => a + g.totalMin, 0)}′ (toca una franja para ver sus pasos)</Text>
          {guia.map((g, i) => <GuiaBloqueCard key={`${dia.fecha}-${g.franja}-${i}`} g={reemplazosCorrida(g, dia.fecha)} color={GREEN} compacto={!(dia.fecha === hoy && enCurso(g.franja))} ahora={dia.fecha === hoy && enCurso(g.franja)} />)}
          {/* v6.10r: el texto se generó con fechas de PLAN («configuración (mié 18-nov)», «D2 (jue 19-nov)») → se pintan las REALES (una sola vez) */}
          <Text style={st.note}>{fechasRealesEnTexto(`Velocidad: ${GUIA_USMLE_META.velocidad}. ${GUIA_USMLE_META.reglaVideo}`, 'usmle')}</Text>
        </FadeUp>
      )}
      {/* v6.00 · F4: plantilla del turno del día (bloques A/B, MIR por turno; día de hito → H / H-sáb) */}
      {pl && (
        <FadeUp delay={8}>
          <View style={[st.anchor, { borderLeftColor: GREEN }]}>
            <Text style={[st.anchorLbl, { color: GREEN }]}>🏥 F4 · {pl.titulo} · {turnoDia?.marcado ? `turno ${turnoDia.turno}${turnoDia.horaInicio ? ` ${turnoDia.horaInicio}` : ''}` : 'turno sin marcar (→ M, piso)'}</Text>
            {/* v6.00 · selector de TURNO de ESTE día (cambia la plantilla; mismo almacén que el Home: serumsTurnos) */}
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {TURNOS_V6.map((tt) => {
                const on = !!turnoDia?.marcado && turnoDia.turno === tt;
                return (
                  <TouchableOpacity key={tt} activeOpacity={0.8} onPress={() => guardarTurno(dia.fecha, tt)} style={[st.tipoChip, { borderColor: on ? GREEN + 'CC' : Hairline.medium, backgroundColor: on ? GREEN + '22' : 'transparent' }]}>
                    <Text style={[st.tipoChipTxt, { color: on ? GREEN : Colors.muted }]}>{tt} · {TURNO_INFO[tt].label}</Text>
                  </TouchableOpacity>
                );
              })}
              {turnoDia?.marcado && (
                <TouchableOpacity activeOpacity={0.8} onPress={() => desmarcarTurno(dia.fecha)} style={[st.tipoChip, { borderColor: Hairline.medium }]}>
                  <Text style={[st.tipoChipTxt, { color: Colors.muted }]}>✕ desmarcar</Text>
                </TouchableOpacity>
              )}
            </View>
            {pl.bloques.filter((b) => b.plan === 'usmle' || b.plan === 'mir' || b.plan === 'research-derma' || b.plan === 'serums').map((b) => (
              <Text key={b.id} style={st.anchorSub}>{b.hora} · {b.nombre}</Text>
            ))}
            <Text style={st.anchorSub}>Preguntas hoy: {qHoy}Q{t2 && t2.qDiaT != null ? ` (turno M/L/G = ${t2.qDia}Q · turno T = ${t2.qDiaT}Q: +40 en el bloque B 07:40-10:10, AMBOSS/incorrectas, nunca uWorld fresco)` : ''} · {FRANJAS_F4_HORAS[(pl.plantilla === 'H' || pl.plantilla === 'H-sáb' ? pl.plantilla : (turnoDia?.turno ?? 'M')) as keyof typeof FRANJAS_F4_HORAS] ?? ''}</Text>
            {pl.notas.map((n, i) => <Text key={i} style={[st.anchorSub, { color: Colors.gold }]}>• {n}</Text>)}
          </View>
        </FadeUp>
      )}
      {/* v6.00 · hito del tramo 2: ventana lun-sáb + día real según los turnos marcados (ordenSemana, §B5) */}
      {t2 && t2.tipo === 'hito' && (
        <FadeUp delay={10}>
          <View style={[st.anchor, { borderLeftColor: Colors.gold }]}>
            <Text style={[st.anchorLbl, { color: Colors.gold }]}>🎯 {t2.nombre ?? dia.uw}{t2.ventana ? ` · ventana ${dowCorto(t2.ventana[0])} ${fmtFecha(t2.ventana[0]).slice(4)} → ${dowCorto(t2.ventana[1])} ${fmtFecha(t2.ventana[1]).slice(4)}` : ' · F3 (sin ventana: 07:00-12:30)'}</Text>
            {hitoAsig ? <Text style={st.anchorSub}>Preferente {fmtFecha(hitoAsig.preferente)} → día real {fmtFecha(hitoAsig.real)} · plantilla {hitoAsig.plantilla}{hitoAsig.degradada ? ' · CONDICIÓN DEGRADADA' : ''} · {hitoAsig.motivo}</Text> : null}
            {hitoAsig?.ensayoPartido ? <Text style={[st.anchorSub, { color: Colors.gold }]}>{hitoAsig.ensayoPartido}</Text> : null}
            <Text style={st.anchorSub}>Regla §B5: si en la preferente tienes turno M o guardia, el hito va al primer día de la ventana (L→S) con turno T o feriado sin turno (plantilla H: MIR 04:05 + gimnasio 05:10); si la semana no tiene ningún T/L → sábado por la tarde (H-sáb). El day-after va al día de plan siguiente al hito real.</Text>
          </View>
        </FadeUp>
      )}
      {/* v6.00 · colchón: filas atrasadas del tramo 2 (sin ✓) → «hazla hoy» (regla anti-replan §B7.1) */}
      {t2 && t2.tipo === 'colchon' && (
        <FadeUp delay={12}>
          <View style={[st.anchor, { borderLeftColor: atrasadas.length ? RED : GREEN }]}>
            <Text style={[st.anchorLbl, { color: atrasadas.length ? RED : GREEN }]}>{atrasadas.length ? `🧷 COLCHÓN · ${atrasadas.length} fila(s) atrasada(s): haz HOY la más antigua` : '🧷 COLCHÓN · sin filas atrasadas → sistema más débil del último NBME (o, tras el Free 120, solo incorrectas/flagged + Anki maduro)'}</Text>
            {atrasadas.slice(0, 8).map((x) => (
              <TouchableOpacity key={x.d} activeOpacity={0.8} onPress={() => onPick(x.d)} style={st.atrasadaRow}>
                {/* v6.02d: fecha real visible (semana corrida) */}
                <Text style={[st.anchorSub, { color: Colors.onSurface, flex: 1 }]}>T{x.t} · {fmtFecha(fechaRealDe(x.fecha, 'usmle'))} · {TIPO_FILA_T2_LABEL[x.tipo]}{x.parte ? ` ${x.parte}` : ''} · {x.sub.slice(0, 90)}</Text>
                <Text style={[st.verTxt, { color: RED }]}>hazla hoy →</Text>
              </TouchableOpacity>
            ))}
            {atrasadas.length > 8 && <Text style={st.anchorSub}>… y {atrasadas.length - 8} más (si el colchón futuro no alcanza → regeneración con congelado, §B7.2e)</Text>}
          </View>
        </FadeUp>
      )}
      {/* v6.00 · GO/NO-GO (E-49): horas reales acumuladas vs umbral B4.5 + NBME 31/32 (o el criterio del GO/NO-GO #2) */}
      {gng && (
        <FadeUp delay={14}>
          <View style={[st.anchor, { borderLeftColor: gng.estado === 'GO' ? GREEN : gng.estado === 'NO-GO' ? RED : Colors.gold }]}>
            <Text style={[st.anchorLbl, { color: gng.estado === 'GO' ? GREEN : gng.estado === 'NO-GO' ? RED : Colors.gold }]}>🚦 {gng.tipo} · {fmtFecha(gng.gonogo)} · examen {gng.examen} → {gng.estado}</Text>
            <Text style={st.anchorSub}>Horas netas de Step 1 desde el reinicio ({FECHAS_V6.step1.reinicio}): {gng.horas} / {gng.umbral} h {gng.horasOk ? '✓' : '✗'} (se registran en 📏 Medición → «horas netas»)</Text>
            {gng.criterios.map((c, i) => <Text key={i} style={st.anchorSub}>{c.ok == null ? '·' : c.ok ? '✓' : '✗'} {c.texto}</Text>)}
            {gng.checkpoints.map((c) => <Text key={c.fecha} style={st.anchorSub}>{c.ok == null ? '·' : c.ok ? '✓' : '✗'} checkpoint {c.fecha.slice(5)}: ≥ {c.requerido} h{c.real != null ? ` (real ${c.real} h)` : ''}</Text>)}
            <Text style={[st.anchorSub, { color: Colors.muted }]}>NO-GO = la fecha siguiente de la ventana DJ-1 (gratis antes del E-46): se regenera el tramo 2 congelando las filas hasta hoy (§B7.5). Un checkpoint mensual incumplido no replanifica: obliga a usar los días T/L del mes siguiente para filas de cola.</Text>
          </View>
        </FadeUp>
      )}

      {/* #26 · Kit anti-pánico del bloque: días de hito (vale para cualquier bloque timed) */}
      {hitoHoy && (
        <FadeUp delay={15}>
          <View style={[st.anchor, { borderLeftColor: Colors.gold }]}>
            <Text style={[st.anchorLbl, { color: Colors.gold }]}>🧯 {PROTOCOLO_BLOQUE.titulo}</Text>
            {PROTOCOLO_BLOQUE.pasos.map((p, i) => <Text key={i} style={st.anchorSub}>{i + 1}. {p}</Text>)}
            <Text style={[st.anchorSub, { color: Colors.onSurfaceVariant, marginTop: 6 }]}>📝 {PROTOCOLO_BLOQUE.worstCase}</Text>
            <Text style={[st.anchorSub, { color: Colors.muted }]}>Fuente: {PROTOCOLO_BLOQUE.fuente}</Text>
          </View>
        </FadeUp>
      )}
      {/* #5 · Day-After Protocol: mañana (si hoy es hito) · hoy (si ayer fue hito; el subtema de hoy NO cambia) */}
      {(hitoHoy || postHito) && (
        <FadeUp delay={18}>
          <View style={[st.anchor, { borderLeftColor: postHito ? RED : Colors.gold }]}>
            <Text style={[st.anchorLbl, { color: postHito ? RED : Colors.gold }]}>{postHito ? `🔍 HOY · ${DAY_AFTER.titulo} del ${ayer!.uw} (${etq(ayer!)})${t2 && t2.tipo === 'day_after' ? ' — es la fila de hoy (F4: bloques A + B, sin preguntas nuevas)' : ' — además del subtema de hoy'}` : `🔍 MAÑANA · ${DAY_AFTER.titulo}`}</Text>
            <Text style={st.anchorSub}>{DAY_AFTER.cuando}</Text>
            {postHito && DAY_AFTER.pasos.map((p, i) => <Text key={i} style={st.anchorSub}>{i + 1}. {p}</Text>)}
            {postHito && sAyer?.bloquesPct && sAyer.bloquesPct.some((b) => b != null) && <Text style={[st.anchorSub, { color: Colors.gold }]}>Bloques del hito: {sAyer.bloquesPct.map((b, i) => `B${i + 1} ${b != null ? b + '%' : '—'}`).join(' · ')}</Text>}
            {postHito && sAyer?.notas ? <Text style={[st.anchorSub, { color: Colors.onSurfaceVariant }]}>Notas del hito (reporte por sistema): {sAyer.notas}</Text> : null}
            <Text style={[st.anchorSub, { color: Colors.muted }]}>{DAY_AFTER.reglaDeOro}</Text>
          </View>
        </FadeUp>
      )}

      {/* Nota de franja 11:00 (viernes de nivel 4 desde S11 · taper D94-D95) — NO es contenido: el subtema sigue siendo `sub` */}
      {dia.franjaNota ? (
        <FadeUp delay={20}>
          <View style={[st.anchor, { borderLeftColor: notaColor }]}>
            <Text style={[st.anchorLbl, { color: notaColor }]}>{taper ? '🧘 TAPER · cierre pre-examen (Palmerton §8.3)' : /REENTRADA/.test(dia.franjaNota) ? `🔁 ${FRANJA_F3_REENTRADA.hora} · REENTRADA (F3)` : viernesN4 ? '🎚️ 11:00 · VIERNES DE NIVEL 4 (mixto de sistemas dominados)' : '📝 Nota de franja'}</Text>
            <Text style={st.anchorSub}>{dia.franjaNota}</Text>
          </View>
        </FadeUp>
      ) : null}
      {/* v6.10 · estructura base cero (18-nov): FASE Palmerton + MÉTODO del día/sistema de la fila (usmlePalmertonFases.ts, generado) y, si la fila
          contradecía su fase, el AJUSTE de modo (mismas preguntas, mismos minutos). Fuente: DATA/USMLE/PALMERTON_ESTRUCTURA_BASE_CERO.md */}
      {(() => {
        const fp = fasePalmertonDe(dia.d); if (!fp) return null;
        const fi = faseInfo(fp.fase); const ms = metodoSistemaDe(fp.metodo); const ms2 = metodoSistemaDe(fp.metodo2); const aj = ajustesDe(dia.d); const nota = notaDe(dia.d);
        return (
          <FadeUp delay={22}>
            <View style={[st.anchor, { borderLeftColor: aj.length ? RED : Colors.gold }]}>
              <Text style={[st.anchorLbl, { color: Colors.gold }]}>🧭 {fi ? fi.nombre : fp.fase} · método Palmerton</Text>
              {fi ? <Text style={st.anchorSub}>{fi.preguntas} · {fi.modo} · pasa con: {fi.pasa}</Text> : null}
              {nota ? <Text style={st.anchorSub}>{nota}</Text> : null}
              {aj.map((a, i) => <Text key={i} style={[st.anchorSub, { color: RED }]}>⚠ AJUSTE DE FASE: {a}</Text>)}
              {fp.dia ? <Text style={st.anchorSub}>⚓ Ancla del día: {fp.dia.ancla}</Text> : null}
              {fp.dia ? <Text style={st.anchorSub}>📖 Orden de lectura: {fp.dia.leer}</Text> : null}
              {/* v6.10 (fix revisión 18-nov · «preguntas primero, libro después»): el método al responder (con sus trampas) se lee DESPUÉS del pre-test ciego */}
              {fp.dia ? <Text style={st.anchorSub}>🎯 Al responder (léelo después del pre-test ciego, no antes): {fp.dia.pregunta}</Text> : null}
              {fp.dia ? <Text style={st.anchorSub}>🃏 Tarjetas: {fp.dia.tarjetas}</Text> : null}
              {[ms, ms2].filter((x): x is NonNullable<typeof x> => !!x).map((m, i) => (
                <View key={i} style={{ marginTop: 6 }}>
                  <Text style={[st.anchorSub, { color: Colors.gold }]}>{m.nombre} · prioridad {m.prioridad} · {m.oficial}</Text>
                  {!fp.dia || i > 0 ? <Text style={st.anchorSub}>⚓ {m.ancla}</Text> : null}
                  <Text style={st.anchorSub}>🧱 Orden: {m.orden}</Text>
                  <Text style={st.anchorSub}>🪤 Trampas (después del pre-test ciego): {m.trampas}</Text>
                  <Text style={st.anchorSub}>⭐ Lo más preguntado: {m.top}</Text>
                  <Text style={[st.anchorSub, { color: Colors.muted }]}>Fuente: {m.fuente}</Text>
                </View>
              ))}
            </View>
          </FadeUp>
        );
      })()}
      {/* v6.00: el bloque D-1/EXAMEN va SOLO en el ritual (sáb 25-sep, T158 · esDiaRitual) — antes `dia.d === DAILY_META.totalDias`, que en v6 pintaría el examen en d 218 (= UWSA2) */}
      {ritual && (
        <FadeUp delay={25}>
          <View style={[st.anchor, { borderLeftColor: RED }]}>
            <Text style={[st.anchorLbl, { color: RED }]}>🎒 {fmtFecha(USMLE_TAPER.ritual.fecha)} · {USMLE_TAPER.ritual.rol}</Text>
            <Text style={[st.anchorLbl, { color: RED, marginTop: 8 }]}>📅 {fmtFecha(USMLE_TAPER.dMenos1.fecha)} · {USMLE_TAPER.dMenos1.rol}</Text>
            {USMLE_TAPER.dMenos1.pasos.map((p, i) => <Text key={i} style={st.anchorSub}>• {p}</Text>)}
            <Text style={[st.anchorLbl, { color: GREEN, marginTop: 8 }]}>🏁 {fmtFecha(USMLE_TAPER.examen.fecha)} · {USMLE_TAPER.examen.rol}</Text>
            {USMLE_TAPER.examen.pasos.map((p, i) => <Text key={i} style={st.anchorSub}>• {p}</Text>)}
            <Text style={st.anchorSub}>↩ {fmtFecha(USMLE_TAPER.regreso.fecha)} · {USMLE_TAPER.regreso.rol} · {USMLE_TAPER.permiso}</Text>
            <Text style={[st.anchorSub, { color: Colors.muted }]}>Fuente: {USMLE_TAPER.fuente}</Text>
          </View>
        </FadeUp>
      )}

      {/* Medición Palmerton del día (gate 80%) */}
      <FadeUp delay={30}><MedicionCard dia={dia} bc={bc} hayPrevio={!!prev} /></FadeUp>

      {/* Puente Derma ↔ Step 1: el día de "dermato Step 1" cuenta doble con los átomos Derma ya estudiados */}
      {derma && (
        <FadeUp delay={35}>
          <View style={[st.anchor, { borderLeftColor: Colors.gold }]}>
            <Text style={[st.anchorLbl, { color: Colors.gold }]}>🧬 Cuenta doble Step 1 ↔ Derma · átomos Derma ya estudiados (oct-dic, v5.20)</Text>
            <Text style={st.anchorSub}>Hoy el pre-test 08:15 y el repaso anclado 07:15 apuntan a <Text style={{ color: Colors.onSurface, fontWeight: '700' }}>{DERMA_STEP1_QUERY}</Text> + fallos del ledger derma de estos {atomos.length} átomos (mismo motor FSRS; la derma de Step 1 no se estudia dos veces). El contenido USMLE del día no cambia.</Text>
            {atomos.map((a) => (
              // v6.02d: fecha real visible (semana corrida) · átomo Derma → frente research-derma
              <Text key={a.d} style={st.anchorSub}>• d{a.d}{a.fecha ? ` · ${fmtFecha(fechaRealDe(a.fecha, 'research-derma'))}` : ''} · {a.sub}</Text>
            ))}
          </View>
        </FadeUp>
      )}

      {/* Anchored eval (tema previo) */}
      {prev && (
        <FadeUp delay={40}>
          <View style={st.anchor}>
            {/* v6.10r: en base cero la revalidación es en Tutor y su franja la da la guía (07:15; tras el NBME 25, otra) */}
            <Text style={st.anchorLbl}>{bc ? (rv ? `🎯 ${rv.franja} · ${reemplazosCorrida(rv, dia.fecha).titulo}` : '🎯 Subtema de la sesión anterior') : '🎯 07:15 · Repaso anclado (tema de AYER + D-3/D-7)'}</Text>
            <Text style={st.anchorVal}>{prev.system} → {prev.sub}</Text>
            {bc
              ? <Text style={st.anchorSub}>{rv ? '5Q NUEVAS en Tutor (sin tiempo por pregunta) del subtema anterior · con las 5 de su validación = 10 consecutivas: ≥8/10 → subtema VALIDADO · <8/10 → sigue en su nivel y se revalida en la próxima sesión. Banco, filtros y pasos: esta franja en la 🧭 Guía del día.' : 'Hoy la guía no trae revalidación: lee la shopping list de abajo antes de la primera pregunta.'}</Text>
              : <Text style={st.anchorSub}>{derma ? `HOY: ${DERMA_STEP1_QUERY} + fallos del ledger derma (cuenta doble) antes de las 5Q del subtema de ayer · ` : ''}Anki FSRS deck USMLE + 5Q uWorld TIMED del subtema de ayer (1ª mitad del gate de 10Q; la 2ª mitad va en la consolidación) · si free recall &lt;60% → re-encolar</Text>}
            {mirPrev && <Text style={[st.anchorSub, { color: Colors.gold }]}>🇪🇸 {mirPrev.texto} · Anki: tag compartido {mirPrev.tag} (APEX::MIR + APEX::USMLE)</Text>}
            {/* #28 · shopping list arrastrada (§3.5.B / §6.5): las notas de ayer se leen ANTES de las 5Q de validación */}
            <View style={st.shopBox}>
              {/* v6.02d: fecha real visible (semana corrida) */}
              <Text style={[st.anchorLbl, { color: APEX }]}>🛒 Shopping list {bc ? 'de la sesión anterior' : 'de ayer'} · {etq(prev)} ({fmtFecha(fechaRealDe(prev.fecha, 'usmle'))})</Text>
              {sPrev?.notas ? <Text style={[st.anchorSub, { color: Colors.onSurfaceVariant }]}>{sPrev.notas}</Text> : <Text style={st.anchorSub}>sin notas registradas en {etq(prev)} → hoy anota en 📏 Medición cada duda (también en las correctas): {bc ? 'es lo que se revalida en la próxima sesión de Step 1' : 'es lo que se valida mañana a las 07:15'}</Text>}
              {sPrev && (sPrev.tipoError || sPrev.consol30pct != null) ? <Text style={st.anchorSub}>{bc ? 'sesión anterior: validación' : 'ayer: consolidación'} {sPrev.consol30pct != null ? `${sPrev.consol30pct}%` : '—'}{sPrev.tipoError ? ` · error dominante ${TIPO_ERROR_INFO[sPrev.tipoError].corto} → ${TIPO_ERROR_INFO[sPrev.tipoError].tarjeta.split(' · ')[0]}` : ''}</Text> : null}
              {postHito && ayer && ayer.d !== prev.d ? <Text style={[st.anchorSub, { color: Colors.gold }]}>{etq(ayer)} fue un hito ({ayer.uw}): el subtema que se valida hoy es el de {etq(prev)}; la auditoría del hito va en el Day-After de arriba</Text> : null}
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
              <TouchableOpacity activeOpacity={0.85} onPress={() => openUrl(QBQ)} style={[st.verBtn, { flex: 1, borderColor: READ + '88' }]}><Text style={[st.verTxt, { color: READ }]}>Abrir Qbankly › Question Bank Library ↗</Text></TouchableOpacity>
              <TouchableOpacity activeOpacity={0.85} onPress={() => openEdge(QBQ)} style={st.edgeBtn}><Text style={st.edgeTxt}>◆ Edge</Text></TouchableOpacity>
            </View>
          </View>
        </FadeUp>
      )}

      {/* Cola de materiales de hoy · v6.10r: en base cero (nivel 0-1) la cola clásica contradice la guía → se oculta y remite a ella */}
      {bc ? (
        <FadeUp delay={60}>
          <Text style={st.secLbl}>📋 Cola de hoy · nivel {bc.nivel} · la 🧭 Guía del día manda</Text>
          <View style={[st.anchor, { borderLeftColor: GREEN }]}>
            <Text style={[st.anchorLbl, { color: GREEN }]}>Hoy la cola es la de la 🧭 Guía del día (arriba): cada franja con su banco, sus preguntas, sus vídeos y sus enlaces, en orden.</Text>
            <Text style={st.anchorSub}>{bc.nivel === 0 ? `Nivel 0: ${bc.aFondo} preguntas a fondo (≤45′ cada una) + la página completa + 5Q NUEVAS de validación, todo en Tutor (sin tiempo por pregunta).` : 'Nivel 1: bloques de 5Q del subtema (pre-test ciego, bloque 2 y validación), todo en Tutor (sin tiempo por pregunta).'} La plantilla clásica (pre-test 10Q 08:15 · consolidación 20-30Q · eval cronometrada 18:00) no aplica en el nivel 0-1; las 18:00 son la 1.ª pasada de Anki + vocabulario + nota del día (o el Day-After del NBME 25).</Text>
            <Text style={[st.anchorSub, { color: Colors.muted }]}>Lo que cada franja pide registrar va en 📏 Medición (arriba).</Text>
          </View>
        </FadeUp>
      ) : (<>
      <Text style={st.secLbl}>{enF4 ? `📋 Cola de hoy · F4 SERUMS · ${pl?.titulo ?? ''} (en orden) · Qbankly: «Abrir ↗» en cualquier navegador (◆ Edge opcional)` : t2 ? '📋 Cola de hoy · F3 · 05:00 Anki AM · 07:15–12:00 + 16:15 REENTRADA + 18:00–18:45 (en orden) · Qbankly: «Abrir ↗» en cualquier navegador (◆ Edge opcional)' : '📋 Cola de hoy · 05:00 Anki AM · 07:15–12:00 + 18:00–18:45 (en orden) · Qbankly: «Abrir ↗» en cualquier navegador (◆ Edge opcional)'}</Text>
      <FadeUp delay={60}><ColaItem icon="🅠" lbl={hitoHoy ? `HITO · ${dia.uw} (${dia.qDia}Q · nivel 5 · timed)` : "PRE-TEST 08:15 · uWorld (modo tutor · SIN tiempo · nivel 1)"} val={hitoHoy ? `${dia.sub} · protocolo test-day (Ziploc BREAK 1/2/3, sit-in breaks, sin cambiar respuestas)` : derma ? `${DERMA_STEP1_QUERY} + fallos del ledger derma → luego ${dia.uw} · 10 preguntas ciegas` : `${dia.system} → ${dia.uw} · 10 preguntas ciegas + free recall 90s`} sub={derma ? 'Cuenta doble Derma ↔ Step 1: 15 min de tarjetas step1 + casos fallados del ledger, después las 10Q ciegas de uWorld (Qbankly)' : 'Qbankly → Question Bank Library → uWorld Step 1 · UWorld primero para diagnosticar, First Aid después'} color={GREEN} url={QBQ} edge /></FadeUp>
      <FadeUp delay={90}><ColaItem icon="🎬" lbl="VÍDEO · Boards & Beyond Step 1" val={`${dia.bbCh} → ${dia.bbVid}`} sub="Qbankly → Video Library → B&B Step 1" color={RED} url={QBV} edge /></FadeUp>
      <FadeUp delay={120}><ColaItem icon="📖" lbl="ACTIVE READING · material primario" val={dia.mat} sub="Qbankly → Library (uWorld/AMBOSS) · 25 min · 3-5 puntos high-yield" color={READ} url={QBL} edge /></FadeUp>
      <FadeUp delay={150}><ColaItem icon="🗂️" lbl="FLASHCARDS · uWorld Step 1" val={`Deck: ${dia.system}`} sub="Qbankly → Flashcards · Anki SRS" color={Colors.teal} url={QBF} edge /></FadeUp>
      {usmleObsUrl(dia.d) && (
        <FadeUp delay={165}><ColaItem icon="◆" lbl="OBSIDIAN · nota madre del subtema" val={`${dia.system} → ${dia.sub}`} sub="Vault_Medicina MIR_Joseph · aquí caen los APEX de hoy (motor APEX)" color={OBS} url={usmleObsUrl(dia.d)!} /></FadeUp>
      )}
      <FadeUp delay={180}><ColaItem icon="🃏" lbl="ANKI · deck del sistema (SRS diario)" val={usmleAnkiDeck(dia.system, dia.matType)} sub="abre AnkiWeb ↗ · en Anki escritorio busca este deck exacto" color={Colors.teal} url={ANKIWEB} /></FadeUp>
      {dia.palm && (
        <FadeUp delay={180}><ColaItem icon="🧠" lbl="PALMERTON · al empezar el sistema" val={dia.palm.t} sub="YouTube · método + visión del sistema (abre en Chrome)" color={GREEN} url={yt(dia.palm.id)} /></FadeUp>
      )}
      <FadeUp delay={210}>
        <View style={[st.cola, { borderLeftColor: APEX }]}>
          <Text style={st.colaIcon}>🃏</Text>
          <View style={{ flex: 1 }}>
            <Text style={st.colaLbl}>APEX · 10:45–11:00 (cierre del DEEP PRIME) + CONSOLIDACIÓN 11:00 · nivel {dia.nivelUW}</Text>
            <Text style={st.colaVal}>{taper ? 'CERO tarjetas nuevas (taper) · solo Anki MADURO · luego ' : 'Crea ≤10 tarjetas de MECANISMO (patogenia→presentación) · luego '}{taper ? `${dia.qDia}Q flagged/incorrects ya vistos, sin bloque timed (nivel 5, taper${t2?.dOrig === 95 ? ' D95 · sesión mínima' : t2?.dOrig === 94 ? ' D94 · última sesión de banco' : ''})` : dia.nivelUW === 1 ? '20Q en bloques de 5Q tutor del subtema (nivel 1)' : dia.nivelUW === 3 ? '20Q del sistema completo TIMED + 10Q tutor (nivel 3, viernes)' : viernesN4 ? '20-30Q TIMED MIXTOS de los sistemas ya dominados + 10Q tutor del subtema (nivel 4, viernes desde S11)' : dia.nivelUW === 2 ? '30Q en bloques de 5Q TIMED de subtemas validados (nivel 2)' : `${dia.qDia}Q en bloques timed mixtos (nivel ${dia.nivelUW})`}</Text>
            <Text style={st.colaSub}>Gate: ≥{USMLE_GATE.pct}% → mañana sube de nivel · &lt;{USMLE_GATE.pct}% → repetir 5Q del subtema fallado · 18:00 eval 10Q mixta timed (dosis de nivel 4) · registra todo en 📏 Medición</Text>
          </View>
        </View>
      </FadeUp>
      </>)}
    </View>
  );
}

/** 📏 Medición Palmerton del día: 3 números + tipo de error + gate ✓/✗ + export JSON (usmleScores). */
function MedicionCard({ dia, bc = null, hayPrevio = false }: { dia: DiaUSMLEPlan; bc?: BaseCero | null; hayPrevio?: boolean }) {
  const hito = esHito(dia);
  const fase = faseDe(dia.d);
  const niv = nivelInfo(dia.nivelUW);
  // v6.10r: base cero (nivel 0-1) → campos de la guía: preguntas a fondo /N (N0) o bloque 1 /5 (N1) · validación 5Q (%) · sin eval de las 18:00
  const maxPre = bc ? (bc.nivel === 0 ? bc.aFondo : 5) : 10;
  const [pre, setPre] = useState('');
  const [con, setCon] = useState('');
  const [ev, setEv] = useState('');
  const [tipo, setTipo] = useState<TipoErrorUW | null>(null);
  const [notas, setNotas] = useState('');
  const [cam, setCam] = useState('');   // #11 respuestas cambiadas
  const [rel, setRel] = useState('');   // #11 relecturas
  const [nf, setNf] = useState('');     // #8 fallos totales
  const [nc, setNc] = useState('');     // #8 fallos en temas ya estudiados
  const [blq, setBlq] = useState<string[]>(['', '', '', '']); // #27 % por bloque del hito
  const [hrs, setHrs] = useState('');   // v6.00 · horas netas de Step 1 del día (extra.horas → GO/NO-GO por horas, §B4.5)
  const [estado, setEstado] = useState<'idle' | 'saving' | 'ok' | 'local'>('idle');
  const [exp, setExp] = useState('');
  const str = (v: number | null | undefined) => (v != null ? String(v) : '');
  useEffect(() => {
    const s = scoreDe(loadScores(), dia.fecha);
    // v6.10r: en base cero el campo se escribe en aciertos /N y se guarda como nota sobre 10 (pretest10: la media 7d lo lee ×10 como %)
    setPre(bc && s?.pretest10 != null ? str(Math.round((s.pretest10 * maxPre) / 10)) : str(s?.pretest10)); setCon(str(s?.consol30pct)); setEv(str(s?.evalPct));
    setTipo(s?.tipoError ?? null);
    setNotas(s?.notas ?? '');
    setCam(str(s?.cambiadas)); setRel(str(s?.relecturas)); setNf(str(s?.nFallos)); setNc(str(s?.nConocidos));
    setBlq([0, 1, 2, 3].map((i) => str(s?.bloquesPct?.[i])));
    setHrs(str(s?.horas));
    setEstado('idle'); setExp('');
  }, [dia.fecha]);
  const num = (t: string, max: number): number | null => {
    const v = t.trim(); if (!v) return null;
    const n = Number(v.replace(',', '.'));
    return isNaN(n) ? null : Math.max(0, Math.min(max, n));
  };
  const sobre10 = (v: number | null): number | null => (v == null ? null : Math.round((v / maxPre) * 10));
  const bloques = blq.map((b) => num(b, 100));
  const score: UsmleScore = {
    fecha: dia.fecha, d: dia.d, pretest10: bc ? sobre10(num(pre, maxPre)) : num(pre, 10), consol30pct: num(con, 100), evalPct: num(ev, 100), tipoError: tipo, nivelUW: dia.nivelUW, notas, updatedAt: '',
    cambiadas: num(cam, 200), relecturas: num(rel, 200), nFallos: num(nf, 400), nConocidos: num(nc, 400), bloquesPct: bloques.some((b) => b != null) ? bloques : null,
    horas: num(hrs, 16),
  };
  const horasAcum = esFilaT2(dia) ? horasDesde(loadScores().filter((x) => x.fecha !== dia.fecha).concat([score])) : null;
  // v6.00: umbral de horas de la fecha de examen VIGENTE (tabla B4.5: 31-ago ≥ 290 · 27-sep / 25-oct ≥ 294), no el 294 escrito a mano
  const umbralGNG = GONOGO_HORAS.find((x) => x.examen === DAILY_META.examenTarget);
  const gate0 = gateDelDia(score, dia);
  // v6.10r: en base cero el gate es de 10 consecutivas en 2 sesiones (validación de hoy + revalidación el próximo día de Step): nunca «SUBIR de nivel» con 5Q
  const pv = score.consol30pct;
  const gate = !bc ? gate0
    : pv == null ? { ...gate0, estado: 'sin-dato' as const, label: '— sin registrar', detalle: '' }
    : pv >= USMLE_GATE.pct ? { ...gate0, estado: 'sube' as const, label: `✓ 1.ª mitad del gate · validación ${pv}% ≥ ${USMLE_GATE.pct}%`, detalle: 'la 2.ª mitad: la revalidación (5Q nuevas) del próximo día de Step 1 → con estas 5, 10 consecutivas: ≥8/10 = subtema VALIDADO' }
    : { ...gate0, estado: 'repite' as const, label: `✗ el subtema sigue en nivel ${bc.nivel} · validación ${pv}% < ${USMLE_GATE.pct}%`, detalle: 'la página de cada fallo vuelve a la shopping list' };
  const gateColor = gate.estado === 'sube' ? GREEN : gate.estado === 'repite' ? RED : gate.estado === 'lectura' ? Colors.gold : Colors.muted;
  // #8 regla del tercio sobre la semana (registros guardados + lo que hay en pantalla)
  const tercio = reglaDelTercio(loadScores().filter((x) => x.fecha !== dia.fecha).concat([score]), dia.fecha);
  const abogado = alarmaAbogado(score), circular = alarmaRelectura(score);
  const semCon = semaforoPct(score.consol30pct, 'consol'), semEv = semaforoPct(score.evalPct, 'eval');
  const semColor = (x: string) => x === 'verde' ? GREEN : x === 'ambar' ? Colors.gold : x === 'rojo' ? RED : Colors.muted;
  const pegarPlantilla = () => { const t = plantillaPorSistema(dia); if (!notas.includes('Reporte por sistema')) setNotas((n) => (n ? n + '\n\n' : '') + t); };
  const guardar = async () => {
    setEstado('saving');
    try { const r = await upsertScore(score); setEstado(r.supabase ? 'ok' : 'local'); } catch { setEstado('local'); }
  };
  const exportar = async () => {
    const json = exportScoresJSON();
    try {
      const nav = (globalThis as any).navigator;
      if (Platform.OS === 'web' && nav && nav.clipboard && nav.clipboard.writeText) { await nav.clipboard.writeText(json); setExp('✓ JSON copiado al portapapeles'); return; }
    } catch { /* cae al Share */ }
    try { await Share.share({ message: json, title: 'usmle-scores.json' }); setExp('✓ JSON compartido'); } catch { setExp('no se pudo exportar en este dispositivo'); }
  };
  const lblPre = bc ? (bc.nivel === 0 ? `Preguntas a fondo (aciertos /${bc.aFondo})` : 'Bloque 1 · pre-test 5Q ciegas (aciertos /5)') : fase === 'A' ? 'Pre-test 08:15 (aciertos /10)' : 'Stress set 05:00 (aciertos /10)';
  // #13: los viernes de nivel 3 el gate se mide SOLO sobre el bloque de 20Q del sistema timed (no sobre las 10Q tutor)
  const lblCon = bc ? 'Validación · 5Q nuevas (%) · 4/5 = 80' : hito ? 'Bloque timed extra (%) · opcional' : fase === 'A' ? (dia.nivelUW === 3 ? '20Q sistema TIMED (%) · solo ese bloque' : 'Consolidación 11:00 (%)') : 'Bloques timed del día (%)';
  const lblEv = hito ? `% del ${dia.uw}` : 'Eval 18:00 timed mixta (%)';
  return (
    <View style={[st.medCard, { borderColor: niv.color + '66' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <Text style={st.medTitle}>📏 MEDICIÓN DEL DÍA</Text>
        <Chip label={bc ? `nivel ${bc.nivel} · ${bc.nivel === 0 ? 'arranque desde cero' : niv.nombre}` : `nivel ${dia.nivelUW} · ${niv.nombre}`} color={niv.color} small />
        <Chip label={bc?.nivel === 0 ? `${bc.aFondo} a fondo + 5 de validación` : `${dia.qDia}Q objetivo${esFilaT2(dia) && dia.qDiaT != null ? ` · turno T ${dia.qDiaT}Q` : ''}`} color={Colors.muted} small />
        {hito && <Chip label="HITO" color={Colors.gold} small />}
      </View>
      <Text style={st.medHint}>{bc ? `Nivel ${bc.nivel} · Tutor (sin tiempo por pregunta). Gate = 10 consecutivas al ${USMLE_GATE.pct} % de un subtema: la validación de hoy (5Q nuevas, ≥4/5) es la 1.ª mitad; la 2.ª, su revalidación el próximo día de Step 1. El % de UWorld es gate de proceso, no predicción (solo el NBME predice).` : hito ? `Día de hito: registra el % del ${dia.uw} en el campo eval. ${gate.detalle}.` : `Gate del día = ${gate.metrica} ≥ ${USMLE_GATE.pct}%. El % de UWorld es gate de proceso, no predicción (solo el NBME predice).`}</Text>
      <View style={st.medRow}>
        <View style={st.medField}><Text style={st.medLbl}>{lblPre}</Text><TextInput style={st.medInput} value={pre} onChangeText={setPre} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
        <View style={st.medField}><Text style={st.medLbl}>{lblCon}</Text><TextInput style={st.medInput} value={con} onChangeText={setCon} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
        {!bc && <View style={st.medField}><Text style={st.medLbl}>{lblEv}</Text><TextInput style={st.medInput} value={ev} onChangeText={setEv} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>}
        <View style={st.medField}><Text style={st.medLbl}>Horas netas Step 1 hoy (0-16)</Text><TextInput style={st.medInput} value={hrs} onChangeText={setHrs} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
      </View>
      {bc && (hayPrevio || bc.nivel === 1) && <Text style={st.medHint}>Sin casilla propia (van en Notas): {[hayPrevio ? 'la revalidación del subtema anterior (x/5 y sus 10 consecutivas, p. ej. «reval 4/5 · 10 consec 8/10»)' : '', bc.nivel === 1 ? 'el % del bloque 2' : ''].filter(Boolean).join(' · ')}.</Text>}
      {horasAcum != null && <Text style={st.medHint}>⏱ Horas acumuladas desde el reinicio ({FECHAS_V6.step1.reinicio}): {horasAcum} h · umbral GO/NO-GO {umbralGNG?.gonogo ?? DAILY_META.gonogo}: ≥ {umbralGNG?.umbral ?? '—'} h (§B4.5, examen {DAILY_META.examenTarget}) · se guardan en usmle_daily_scores.extra.horas</Text>}
      <Text style={st.medLbl}>Tipo de error dominante (knowledge / transfer / proceso)</Text>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
        {TIPOS_ERROR.map((t) => {
          const info = TIPO_ERROR_INFO[t]; const on = tipo === t;
          return (
            <TouchableOpacity key={t} activeOpacity={0.8} onPress={() => setTipo(on ? null : t)} style={[st.tipoChip, { borderColor: info.color + (on ? 'CC' : '55'), backgroundColor: on ? info.color + '26' : 'transparent' }]}>
              <Text style={[st.tipoChipTxt, { color: on ? info.color : Colors.muted }]}>{info.corto}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {tipo && <Text style={[st.medHint, { color: TIPO_ERROR_INFO[tipo].color }]}>{TIPO_ERROR_INFO[tipo].label}: {TIPO_ERROR_INFO[tipo].fix}</Text>}
      {tipo && <Text style={st.medHint}>🃏 Tarjeta (§4.4 · §6.2): {TIPO_ERROR_INFO[tipo].tarjeta}</Text>}
      {/* #11 §7.3-7.4 + #8 §6.1 · métricas del bloque */}
      <Text style={[st.medLbl, { marginTop: 8 }]}>Métricas del bloque (§7.3-7.4 · §6.1)</Text>
      <View style={st.medRow}>
        <View style={st.medField}><Text style={st.medLbl}>Resp. cambiadas</Text><TextInput style={[st.medInput, abogado && { borderColor: RED + 'AA' }]} value={cam} onChangeText={setCam} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
        <View style={st.medField}><Text style={st.medLbl}>Relecturas (máx./Q)</Text><TextInput style={[st.medInput, circular && { borderColor: RED + 'AA' }]} value={rel} onChangeText={setRel} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
        <View style={st.medField}><Text style={st.medLbl}>Fallos del día</Text><TextInput style={st.medInput} value={nf} onChangeText={setNf} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
        <View style={st.medField}><Text style={st.medLbl}>…en temas YA estudiados</Text><TextInput style={[st.medInput, tercio.estado === 'ALARMA' && { borderColor: RED + 'AA' }]} value={nc} onChangeText={setNc} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
      </View>
      {abogado && <Text style={[st.medHint, { color: RED }]}>⚖ ABOGADO: {score.cambiadas} respuestas cambiadas (≥2). Regla única §7.4: solo se cambia por error de lectura innegable; 60-70 % de los cambios van de correcta a incorrecta{bc ? '.' : ' → mañana 18:00 stress set (sin tiempo para cambiar).'}</Text>}
      {circular && <Text style={[st.medHint, { color: RED }]}>🔁 LECTURA CIRCULAR: {score.relecturas} relecturas de una pregunta (§7.3). Causa nº1 = no dominar el material la 1ª vez; CCSN automático → diagnóstico en la primera lectura (&lt;60 s).</Text>}
      <Text style={[st.medHint, { color: tercio.estado === 'ALARMA' ? RED : tercio.estado === 'ok' ? GREEN : Colors.muted }]}>{tercio.label}{tercio.estado !== 'sin-dato' ? ` — ${tercio.detalle}` : ` (${tercio.detalle})`}</Text>
      {!bc && (score.consol30pct != null || score.evalPct != null) && <Text style={st.medHint}>Pisos ámbar (#21): consolidación <Text style={{ color: semColor(semCon), fontWeight: '800' }}>{semCon}</Text> (≥{PISO_AMBAR.consol} %) · eval <Text style={{ color: semColor(semEv), fontWeight: '800' }}>{semEv}</Text> (≥{PISO_AMBAR.eval} %) · gate de progresión = {USMLE_GATE.pct} %</Text>}
      {/* #27 · hito: % por bloque + plantilla del reporte por sistema */}
      {hito && (
        <View style={{ marginTop: 8 }}>
          <Text style={st.medLbl}>% por bloque del {dia.uw} (B1-B4 · §8.5 / §9.1)</Text>
          <View style={st.medRow}>
            {blq.map((b, i) => (
              <View key={i} style={[st.medField, { minWidth: 70 }]}><Text style={st.medLbl}>B{i + 1}</Text><TextInput style={st.medInput} value={b} onChangeText={(t) => setBlq((arr) => arr.map((x, k) => (k === i ? t : x)))} keyboardType="numeric" placeholder="–" placeholderTextColor={Colors.muted} returnKeyType="done" /></View>
            ))}
          </View>
          <TouchableOpacity activeOpacity={0.85} onPress={pegarPlantilla} style={[st.verBtn, { borderColor: Colors.gold + '88', alignSelf: 'flex-start' }]}><Text style={[st.verTxt, { color: Colors.gold }]}>📋 Pegar plantilla del reporte POR SISTEMA en notas</Text></TouchableOpacity>
          <Text style={st.medHint}>Lectura por sistema (§9.1): ≥80 % en lo ya estudiado; B1→B4 cayendo = fatiga/pánico (kit anti-pánico), no conocimiento. Qbankly = % bruto sin curva (A VERIFICAR · #24).</Text>
        </View>
      )}
      <TextInput style={st.medNotas} value={notas} onChangeText={setNotas} placeholder={bc ? 'Notas · bitácora: minutos por pregunta · seguridad (seguro / dudo / adivino) · shopping list (cada duda, también en aciertos)… se leen en la próxima sesión de Step 1' : 'Notas: shopping list (cada duda, también en aciertos), subtema a repetir, sensación del bloque… mañana se leen a las 07:15'} placeholderTextColor={Colors.muted} multiline />
      {!bc ? <Temporizador /> : bc.nivel === 0 ? <Temporizador presets={[[2700, '45:00 pregunta a fondo']]} nota="tope de 45′ por pregunta a fondo (en Tutor, Qbankly no pone tiempo por pregunta): si suena, lo que falte pasa a la shopping list de la próxima sesión" fin="⏰ 45′: cierra la pregunta; lo que falte, a la shopping list" /> : null}
      <View style={[st.gateBox, { borderColor: gateColor + '77', backgroundColor: gateColor + '14' }]}>
        <Text style={[st.gateTxt, { color: gateColor }]}>{gate.label}</Text>
        {gate.estado !== 'sin-dato' && <Text style={st.gateDet}>{gate.detalle}</Text>}
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <TouchableOpacity activeOpacity={0.85} onPress={guardar} style={[st.doneBtn, st.doneBtnOff, { flex: 1, marginTop: 0, minWidth: 160 }]}>
          <Text style={[st.doneBtnTxt, { color: GREEN }]}>{estado === 'saving' ? 'guardando…' : estado === 'ok' ? '✓ guardado (local + Supabase)' : estado === 'local' ? '✓ guardado en este dispositivo (Supabase sin respuesta)' : '💾 Guardar medición'}</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} onPress={exportar} style={[st.verBtn, { borderColor: Colors.gold + '88' }]}>
          <Text style={[st.verTxt, { color: Colors.gold }]}>⇪ Export JSON</Text>
        </TouchableOpacity>
      </View>
      {exp ? <Text style={st.medHint}>{exp}</Text> : null}
    </View>
  );
}

/** #10 · Temporizador §7.1/§7.5: 2:00 por pregunta (reiniciar en cada una) · 12:00 stress set 10Q · 60:00 bloque 40Q. setInterval, sin persistencia. */
function Temporizador({ presets: pr, nota, fin }: { presets?: [number, string][]; nota?: string; fin?: string } = {}) {
  const ini = pr?.[0]?.[0] ?? 120;
  const [total, setTotal] = useState(ini);
  const [seg, setSeg] = useState(ini);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setSeg((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [on]);
  useEffect(() => { if (seg === 0 && on) setOn(false); }, [seg, on]);
  const preset = (n: number) => { setTotal(n); setSeg(n); setOn(false); };
  const mm = String(Math.floor(seg / 60)).padStart(2, '0'), ss = String(seg % 60).padStart(2, '0');
  const color = seg === 0 ? RED : seg <= 15 ? Colors.gold : GREEN;
  const presets: [number, string][] = pr ?? [[120, '2:00 pregunta'], [720, '12:00 stress set'], [3600, '60:00 bloque 40Q']];
  return (
    <View style={st.timerBox}>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <Text style={st.medLbl}>{pr ? '⏱ Temporizador' : '⏱ Temporizador (§7.1 · §7.5)'}</Text>
        {presets.map(([n, l]) => (
          <TouchableOpacity key={n} activeOpacity={0.8} onPress={() => preset(n)} style={[st.tipoChip, { borderColor: total === n ? GREEN + 'CC' : Hairline.medium, backgroundColor: total === n ? GREEN + '22' : 'transparent' }]}>
            <Text style={[st.tipoChipTxt, { color: total === n ? GREEN : Colors.muted }]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
        <Text style={[st.timerTxt, { color }]}>{mm}:{ss}</Text>
        <TouchableOpacity activeOpacity={0.85} onPress={() => { if (seg === 0) setSeg(total); setOn((o) => !o); }} style={[st.verBtn, { borderColor: GREEN + '88' }]}><Text style={[st.verTxt, { color: GREEN }]}>{on ? '❚❚ pausa' : '▶ iniciar'}</Text></TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} onPress={() => preset(total)} style={[st.verBtn, { borderColor: Hairline.medium }]}><Text style={[st.verTxt, { color: Colors.muted }]}>↺ reiniciar</Text></TouchableOpacity>
        <Text style={[st.colaSub, { flex: 1 }]}>{seg === 0 ? (fin ?? '⏰ se acabó: adivina, marca (flag) y avanza — nunca >2 min en una pregunta') : (nota ?? 'reinicia en cada pregunta (90 s + 30 % = tope de 2 min)')}</Text>
      </View>
    </View>
  );
}

function HorarioView({ dia }: { dia: DiaUSMLEPlan }) {
  const prev = diaPrevio(dia); // #6: último día de contenido (salta hitos)
  const t2 = esFilaT2(dia) ? dia : null;
  // v7.02b (12-dic): REENTRADA CIEGA (sistema con vídeos del mantenimiento aún en la cola del reinicio): sin gate, el % se registra como «ciego»
  const reentCiega = (GUIA_USMLE_META.reentradasCiegas as readonly { fecha: string; sis: string; fin: string; validaEl: string }[]).find((x) => x.fecha === dia.fecha) || null;
  // v6.00 · F4 (SERUMS): el horario es la plantilla del turno del día (plantillasV6 · §B4.1), no las franjas fijas de F1/F3
  if (t2 && t2.fase === 'F4') {
    const pl = plantillaDelDia(dia.fecha);
    return (
      <View>
        {/* v6.02d: fecha real visible (semana corrida) */}
        <Text style={st.secLbl}>🕓 {pl.titulo} · {etiquetaDiaUSMLE(dia)} ({fmtFecha(fechaRealDe(dia.fecha, 'usmle'))}) · hora Lima</Text>
        {pl.bloques.map((b, i) => (
          <FadeUp key={b.id} delay={i * 20}>
            <View style={st.franja}>
              <View style={st.franjaHora}><Text style={st.franjaHoraTxt}>{b.hora}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={st.franjaFase}>{b.nombre}</Text>
                {b.plan === 'usmle' && b.frente === 'usmle-principal' ? <Text style={st.franjaDet}>↳ {dia.system} → {dia.sub}</Text> : null}
              </View>
            </View>
          </FadeUp>
        ))}
        {pl.notas.map((n, i) => <Text key={i} style={st.franjaRegla}>⚙ {n}</Text>)}
        {FRANJAS_F4_NOTAS.map((n, i) => <Text key={`n${i}`} style={st.note}>{n}</Text>)}
      </View>
    );
  }
  // v6.10r: F1 en base cero (nivel 0-1) → el horario son las franjas de la 🧭 Guía del día (las del Calendar), no las FRANJAS fijas clásicas
  const bc = baseCeroDe(dia);
  if (bc) {
    const guia = guiaUsmleDe(dia.fecha).map((g) => reemplazosCorrida(g, dia.fecha));
    return (
      <View>
        <Text style={st.secLbl}>🕓 Bloque USMLE · {etiquetaDiaUSMLE(dia)} ({fmtFecha(fechaRealDe(dia.fecha, 'usmle'))}) · hora Lima · la 🧭 Guía del día manda</Text>
        {guia.map((g, i) => (
          <FadeUp key={`${g.franja}-${i}`} delay={i * 25}>
            <View style={st.franja}>
              <View style={st.franjaHora}><Text style={st.franjaHoraTxt}>{g.franja}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={st.franjaFase}>{g.titulo}</Text>
                <Text style={st.franjaRegla}>⚙ {g.totalMin}′ · hecho = {g.hecho}</Text>
              </View>
            </View>
          </FadeUp>
        ))}
        <Text style={st.note}>Nivel {bc.nivel} (F1 v6.10, base cero): todo en Tutor (sin tiempo por pregunta). La plantilla clásica (pre-test 10Q 08:15 · consolidación 20-30Q · eval cronometrada 18:00) no aplica: estas son las franjas de la guía, las mismas del Calendar. Los pasos de cada franja, en 📋 HOY → 🧭 Guía del día.</Text>
      </View>
    );
  }
  const detalle = (tipo: string): string => {
    if (tipo === 'eval') return prev ? `${prev.system} → ${prev.sub}` : 'no hay día previo';
    if (tipo === 'pretest') return `${dia.system} → ${dia.uw}`;
    if (tipo === 'read') return `${dia.bbCh}: ${dia.bbVid} · ${dia.mat}`;
    return '';
  };
  return (
    <View>
      {/* v6.02d: fecha real visible (semana corrida) */}
      <Text style={st.secLbl}>🕓 Bloque USMLE · {etiquetaDiaUSMLE(dia)} ({fmtFecha(fechaRealDe(dia.fecha, 'usmle'))}) · hora Lima</Text>
      {FRANJAS.map((f, i) => {
        const det = detalle(f.tipo);
        return (
          <FadeUp key={i} delay={i * 25}>
            <View style={st.franja}>
              <View style={st.franjaHora}><Text style={st.franjaHoraTxt}>{f.hora}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={st.franjaFase}>{fechasRealesEnTexto(f.fase, 'usmle') /* v6.02d: fecha real visible (semana corrida) */}</Text>
                {det ? <Text style={st.franjaDet}>↳ {fechasRealesEnTexto(det, 'usmle')}</Text> : null}
                {f.nivel && f.nivel !== '—' ? <Text style={st.franjaNivel}>🎚️ nivel UW {f.nivel}{f.gate && f.gate !== '—' ? ` · gate: ${fechasRealesEnTexto(f.gate, 'usmle')}` : ''}</Text> : null}
                {f.hora.startsWith('11:00') && dia.franjaNota ? <Text style={[st.franjaDet, { color: esDiaTaper(dia) ? RED : Colors.gold }]}>↳ HOY: {fechasRealesEnTexto(dia.franjaNota, 'usmle')}</Text> : null}
                {f.hora.startsWith('07:15') && esDiaDermaStep1(dia) ? <Text style={[st.franjaDet, { color: Colors.gold }]}>↳ HOY (cuenta doble Derma): {DERMA_STEP1_QUERY} + fallos del ledger derma</Text> : null}
                {(FRANJAS_REGLAS[i] || []).map((r, k) => <Text key={k} style={st.franjaRegla}>⚙ {fechasRealesEnTexto(r, 'usmle')}</Text>)}
              </View>
            </View>
          </FadeUp>
        );
      })}
      {t2 && (
        <View style={st.franja}>
          <View style={st.franjaHora}><Text style={st.franjaHoraTxt}>{FRANJA_F3_REENTRADA.hora}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={st.franjaFase}>{FRANJA_F3_REENTRADA.fase}</Text>
            {dia.franjaNota ? <Text style={st.franjaDet}>↳ HOY: {fechasRealesEnTexto(dia.franjaNota, 'usmle')}</Text> : null}
            <Text style={st.franjaNivel}>🎚️ nivel UW {FRANJA_F3_REENTRADA.nivel} · gate: {reentCiega ? `CIEGA, sin gate: el % se registra como «ciego» (${reentCiega.fin > dia.fecha ? `sus vídeos del reinicio acaban el ${fmtFecha(reentCiega.fin)}` : 'su último vídeo del reinicio fue esta mañana'})${reentCiega.validaEl ? `; la valida la REENTRADA del ${fmtFecha(reentCiega.validaEl)}` : ''}` : FRANJA_F3_REENTRADA.gate}</Text>
          </View>
        </View>
      )}
      <Text style={st.note}>05:00 Anki AM · 07:15 repaso anclado · 08:15 pre-test 10Q · 09:00 DEEP PRIME 2h · 11:00 consolidación por nivel · 18:00 eval modo examen ({t2 ? '7h15/día en F3 con la REENTRADA de las 16:15' : '6h15/día'}). Todo en inglés. Sáb/dom libres (hasta el SERUMS). Hoy: nivel UW {dia.nivelUW} ({nivelInfo(dia.nivelUW).nombre}) · {dia.qDia}Q objetivo. {DAILY_META.metodo}</Text>
    </View>
  );
}

function SieteView({ fromD, onPick }: { fromD: number; onPick: (d: number) => void }) {
  const win = ventana7d(fromD);
  return (
    <View>
      <Text style={st.secLbl}>📆 Próximos 7 días · toca un día para abrirlo</Text>
      {win.map((x, i) => {
        const tier = tierDe(x.tier);
        return (
          <FadeUp key={x.d} delay={i * 30}>
            <TouchableOpacity activeOpacity={0.8} onPress={() => onPick(x.d)} style={[st.d7, { borderLeftColor: tier.c }]}>
              <Text style={[st.d7day, { color: tier.c }]}>{etq(x)}</Text>
              {/* v6.02d: fecha real visible (semana corrida) */}
              <Text style={st.d7fecha}>{fmtFecha(fechaRealDe(x.fecha, 'usmle'))}</Text>
              <View style={{ flex: 1 }}>
                <Text style={st.d7sub} numberOfLines={1}>{x.sub}</Text>
                <Text style={st.d7sys}>{x.system}{esFilaT2(x) ? ` · ${TIPO_FILA_T2_LABEL[x.tipo]}${x.parte ? ` ${x.parte}` : ''}` : ''}</Text>
              </View>
              <Text style={st.d7go}>→</Text>
            </TouchableOpacity>
          </FadeUp>
        );
      })}
    </View>
  );
}

/** Barra de progreso simple (track + fill por %). */
function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <View style={st.barTrack}>
      <View style={[st.barFill, { width: (`${Math.max(0, Math.min(100, pct))}%` as any), backgroundColor: color }]} />
    </View>
  );
}

function SistemaCard({ g, hoyD, onPick, done, onToggle }: { g: GrupoProgreso<DiaUSMLEPlan>; hoyD: number; onPick: (d: number) => void; done: Set<number>; onToggle: (d: number) => void }) {
  const [open, setOpen] = useState(g.estado === 'en-curso');
  const tier = tierDe(g.dias[0]?.tier ?? 'CORE');
  const primero = g.dias[0];
  const estadoTxt = g.estado === 'completado' ? '✓ completado' : g.estado === 'en-curso' ? `en curso · ${g.pct}%` : `pendiente · empieza ${primero ? etq(primero) : g.primerD}`;
  const estadoColor = g.estado === 'completado' ? GREEN : g.estado === 'en-curso' ? tier.c : Colors.muted;
  return (
    <View style={[st.sysCard, { borderColor: tier.c + (g.estado === 'en-curso' ? '88' : '2E') }]}>
      <TouchableOpacity activeOpacity={0.8} onPress={() => setOpen((o) => !o)}>
        <View style={st.sysHead}>
          <Text style={st.sysTitle} numberOfLines={1}>{open ? '▾' : '▸'} {g.clave.replace(/^F1:/, 'F1 · ').replace(/^T2:/, 'Tramo 2 · ')}</Text>
          <Text style={[st.sysCount, { color: estadoColor }]}>{g.hechos}/{g.total}</Text>
        </View>
        <ProgressBar pct={g.pct} color={tier.c} />
        <Text style={[st.sysEstado, { color: estadoColor }]}>
          {estadoTxt}{g.diaActual ? ` · hoy: ${g.diaActual.sub}` : ''}
        </Text>
      </TouchableOpacity>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
        <TouchableOpacity activeOpacity={0.85} onPress={() => openUrl(QBQ)} style={st.edgeBtnWide}><Text style={st.edgeTxt}>Temario en Qbankly ↗</Text></TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} onPress={() => openUrl(QBQ)} style={[st.verBtn, { borderColor: tier.c + '88' }]}><Text style={[st.verTxt, { color: tier.c }]}>Chrome ↗</Text></TouchableOpacity>
      </View>
      {open && (
        <View style={{ marginTop: 8 }}>
          {g.dias.map((x) => {
            const hecho = done.has(x.d), now = x.d === hoyD;
            return (
              <View key={x.d} style={[st.temaRow, now && st.temaRowOn]}>
                <TouchableOpacity activeOpacity={0.7} onPress={() => onToggle(x.d)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}>
                  <Text style={[st.temaChk, { color: hecho ? GREEN : 'rgba(255,255,255,0.25)' }]}>{hecho ? '☑' : '☐'}</Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.8} onPress={() => onPick(x.d)} style={st.temaRowMain}>
                  <Text style={[st.temaRowD, { color: hecho ? GREEN : now ? tier.c : Colors.muted }]}>{now ? '▶' : ''} {etq(x)}</Text>
                  <Text style={st.temaRowTxt} numberOfLines={1}>{x.sub}</Text>
                  <Text style={st.temaRowGo}>→</Text>
                </TouchableOpacity>
                {usmleObsUrl(x.d) && (
                  <TouchableOpacity activeOpacity={0.7} onPress={() => openUrl(usmleObsUrl(x.d)!)} hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}>
                    <Text style={{ fontSize: 13, color: OBS, width: 18, textAlign: 'center' }}>◆</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

function TemarioView({ hoyD, onPick, done, onToggle }: { hoyD: number; onPick: (d: number) => void; done: Set<number>; onToggle: (d: number) => void }) {
  // v6.00: clave `tramo:system` (no fusiona Psiquiatría D58 + T ni el Colchón C1/C2 + T en un grupo «en curso» todo el año)
  // v6.01: el tramo sale de esFilaT2 (v6.05: F1 = D1-D47 · v6.03: D1-D50 · v6.02: D1-D52 · v6.01: D1-D57; antes «d ≤ 60»)
  const grupos = agruparProgreso(DIAS_TODOS, (x) => (esFilaT2(x) ? 'T2' : 'F1') + ':' + x.system, hoyD, done);
  const glob = progresoGlobal(DIAS_TODOS, done);
  const hoyRow = DIAS_TODOS.find((x) => x.d === hoyD);
  return (
    <View>
      <View style={st.globCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <Text style={st.globTitle}>🗂️ Temario Step 1 · progreso del plan</Text>
          <Text style={[st.globPct, { color: GREEN }]}>{glob.pct}%</Text>
        </View>
        <ProgressBar pct={glob.pct} color={GREEN} />
        <Text style={st.globSub}>{glob.hechos}/{glob.total} filas ({DIAS.length} F1 + {DIAS_T2.length} tramo 2) · hoy = {hoyRow ? etiquetaDiaUSMLE(hoyRow) : 'PAUSA del Step 1'} · {grupos.length} grupos tramo:sistema</Text>
      </View>
      {grupos.map((g) => <SistemaCard key={g.clave} g={g} hoyD={hoyD} onPick={onPick} done={done} onToggle={onToggle} />)}
      <Text style={st.note}>Progreso REAL: empezamos en 0%. ☑ marca un subtema como completado (se guarda en este dispositivo y se sincroniza con Supabase, tabla plan_checks: lo ves en tus otros dispositivos). ▶ = día de hoy. Toca el título de un subtema para ir a ese día.</Text>
    </View>
  );
}

export default function UsmleTodayPlan() {
  const hoyReal = useHoyReal(); // c45 (A): repinta al cambiar el día real (medianoche, focus, visibilitychange)
  const iso = fechaPlanDe(hoyReal, 'usmle'); // v6.02d: semana 1 corrida → fila de la fecha de plan
  // v6.00: PAUSA (jue 31-dic → lun 15-mar) → sin «hoy» (planHoyD mostraría T1); si no, planHoyD sobre los 2 tramos.
  const pausa = enPausaStep1(iso);
  // v7.02b: semana del mantenimiento (S1-S10) que toca esta semana (lun-dom de hoy; si no hay, la próxima) + el bloque MIR de la semana
  const lunIso = addDiasISO(iso, -((new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7)), domIso = addDiasISO(lunIso, 6);
  const semsMant = GUIA_USMLE_META.mantenimientoSemanas.map((w) => (w.s === 'S1' ? { ...w, fechas: ['2026-12-29'] } : w.s === 'S2' ? { ...w, fechas: ['2026-12-30', '2027-01-09'] } : w)); // v7.14: la S1 va el mar 29-dic; la S2, el mié 30-dic y el sáb 9-ene
  const deEstaSemana = semsMant.filter((w) => w.fechas.some((f) => f >= lunIso && f <= domIso)), proxima = semsMant.find((w) => w.fechas.some((f) => f > iso));
  const mantSems = !pausa ? [] : deEstaSemana.length ? deEstaSemana : proxima ? [proxima] : [];
  const mirSem = pausa ? usmleMirParalelo(iso) : null;
  const hoyD = pausa ? -1 : planHoyD(DIAS_TODOS, iso);
  // F4: la fila de hoy es la del reorden de la semana (ordenSemana con los turnos marcados)
  const filaF4 = !pausa && iso >= FECHAS_V6.serums.inicio ? filaT2DelDia(iso) : undefined;
  const todayDia: DiaUSMLEPlan = (filaF4 || diaDe(iso) || DIAS_TODOS.find((x) => x.d === hoyD) || (pausa ? DIAS_T2[0] : undefined) || DIAS_TODOS[0]) as DiaUSMLEPlan;
  const idxDe = (d: number) => Math.max(0, DIAS_TODOS.findIndex((x) => x.d === d));
  const [sel, setSel] = useSelDeHoy(hoyReal, () => idxDe(todayDia.d)); // ÍNDICE en DIAS_TODOS (los d no son contiguos) · vuelve a hoy cuando cambia el día
  const [view, setView] = useState<'hoy' | 'horario' | '7d' | 'temario'>('hoy');
  const [done, toggleDone] = useDone('usmle');
  const [, setTick] = useState(0);
  useEffect(() => onTurnosChange(() => setTick((t) => t + 1)), []); // el turno cambia la plantilla F4
  const dia = (DIAS_TODOS[sel] ?? DIAS_TODOS[0]) as DiaUSMLEPlan;
  const esHoy = !pausa && dia.d === todayDia.d && (dia.fecha === iso || dia === filaF4);
  const fechaVis = fechaRealDe(dia.fecha, 'usmle'); // v6.02d: fecha real visible (semana corrida)
  const pickDay = (d: number) => { setSel(idxDe(d)); setView('hoy'); };

  return (
    <View>
      {/* Botones grandes Step 1 / 2 / 3 */}
      <View style={st.stepRow}>
        <View style={[st.stepBtn, st.stepActive]}>
          <Text style={st.stepBig}>STEP 1</Text>
          <Text style={st.stepSub}>BLOQUE PRINCIPAL · {DAILY_META.version} · examen {fmtFecha(DAILY_META.examenTarget)}-{DAILY_META.examenTarget.slice(0, 4)} PROVISIONAL · GO/NO-GO {fmtFecha(DAILY_META.gonogo)}</Text>
        </View>
        <View style={[st.stepBtn, st.stepStep2]}>
          <Text style={[st.stepBig, { color: Colors.champagne }]}>STEP 2 CK</Text>
          <Text style={st.stepSub}>bancos + HY en pestaña ◈ Readiness</Text>
        </View>
        <View style={[st.stepBtn, st.stepSoon]}>
          <Text style={[st.stepBig, { color: Colors.muted }]}>STEP 3</Text>
          <Text style={st.stepSub}>próximamente</Text>
        </View>
      </View>

      {/* Navegación de día */}
      <View style={st.navRow}>
        <TouchableOpacity activeOpacity={0.7} onPress={() => setSel((s) => Math.max(0, s - 1))} style={st.navArrow}><Text style={st.navArrowTxt}>◄</Text></TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={st.navDay}>{etiquetaDiaUSMLE(dia)}{esHoy ? ' · HOY' : ''}{pausa && dia.d === todayDia.d ? ' · próxima fila (reinicio)' : ''}</Text>
          {/* v6.02d: fecha real visible (semana corrida) */}
          <Text style={st.navFecha}>{fmtFecha(fechaVis)} · {fechaVis}{esFilaT2(dia) ? ` · ${dia.fase}` : ' · F1'}{esHoy && dia.fecha !== iso ? ` · ↻ reordenada por el hito: se hace HOY (${fmtFecha(fechaRealDe(iso, 'usmle'))})` : ''}</Text>
        </View>
        <TouchableOpacity activeOpacity={0.7} onPress={() => setSel((s) => Math.min(DIAS_TODOS.length - 1, s + 1))} style={st.navArrow}><Text style={st.navArrowTxt}>►</Text></TouchableOpacity>
      </View>
      {!esHoy && <TouchableOpacity activeOpacity={0.8} onPress={() => setSel(idxDe(todayDia.d))} style={st.hoyBtn}><Text style={st.hoyBtnTxt}>{pausa ? '↩ volver a la próxima fila (T1, reinicio)' : '↩ volver a HOY'}</Text></TouchableOpacity>}
      {/* v6.00 · estado PAUSA del Step 1 (§B2): transición + ENCAPS intensiva + lunes libre */}
      {pausa && (
        <View style={[st.anchor, { borderLeftColor: Colors.gold, marginBottom: Spacing.sm }]}>
          <Text style={[st.anchorLbl, { color: Colors.gold }]}>⏸ Step 1 en PAUSA · {fmtFecha(DAILY_META.pausa.desde)} → {fmtFecha(DAILY_META.pausa.hasta)} · {DAILY_META.pausa.motivo}</Text>
          <Text style={st.anchorSub}>{`Mantenimiento (${faseV6(iso)}): Anki USMLE 05:00-05:10 L-V solo si hay vencidas o nuevas (Good / Again, FSRS 90 %; los mar · jue con sesión, 05:10-05:13 y ≤3′: su 05:00 es de las cifras ENCAPS) + sesión USMLE, 1 subtema por semana elegido por su solape con ENAM · ENCAPS y el bloque MIR de esas fechas (Mehlman en Tutor y sin reloj si su System ya está leído; si no, B&B + First Aid sin Qs; uWorld reservado para el reinicio): ${MANT_F1.length ? 'mar 29-dic 18:00-18:30 (1/12 + 2/12), mié 30-dic 12:30-13:00 (3/12) y sáb 9-ene 04:15-05:45 (4/12 + 5/12)' /* v7.09 */ : ''}${MANT_F2.length ? ` · sáb 04:15-05:45 del ${fmtFecha(MANT_F2[0]!.fecha)} al ${fmtFecha(MANT_F2[MANT_F2.length - 1]!.fecha)}` : ''}. Sin NBME/UWSA.`}</Text>
          {mantSems.length > 0 && <Text style={[st.anchorSub, { color: Colors.gold }]}>{`${deEstaSemana.length ? 'Esta semana' : 'Lo próximo'}: USMLE MANT ${mantSems.map((w) => `${w.s} · ${w.tema}${w.conQs ? '' : ' (sin Qs nuevas)'} (${w.fechas.map(fmtFecha).join(' · ')})`).join(' + ')}${mirSem ? ` · 🇪🇸 MIR: ${mirSem.asignatura} (D${mirSem.dIni}-D${mirSem.dFin})` : ''}`}</Text>}
          <Text style={st.anchorSub}>Reinicio: {fmtFecha(FECHAS_V6.step1.reinicio)} (T1, partiendo de cero) · línea base = NBME 25{NBME25_T2 ? ` (T${NBME25_T2.t}, ${fmtFecha(NBME25_T2.fecha)})` : ''} · FSRS a 90 % todo el tiempo. Abajo puedes navegar el plan; ninguna fila es «hoy» durante la pausa.</Text>
        </View>
      )}

      {/* Sub-pestañas */}
      <View style={st.subTabs}>
        {([['hoy', '📋 HOY'], ['horario', '🕓 Horario'], ['7d', '📆 7 días'], ['temario', '🗂️ Temario']] as const).map(([k, lbl]) => (
          <TouchableOpacity key={k} activeOpacity={0.8} onPress={() => setView(k)} style={[st.subTab, view === k && st.subTabOn]}>
            <Text style={[st.subTabTxt, view === k && { color: GREEN }]}>{lbl}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <GlassPanel style={{ marginBottom: Spacing.xl, padding: Spacing.md }}>
        {view === 'hoy' ? <HoyView dia={dia} onOpenTemario={() => setView('temario')} hecho={done.has(dia.d)} onToggle={toggleDone} done={done} onPick={pickDay} hoy={iso} />
          : view === 'horario' ? <HorarioView dia={dia} />
          : view === '7d' ? <SieteView fromD={dia.d} onPick={pickDay} />
          : <TemarioView hoyD={hoyD} onPick={pickDay} done={done} onToggle={toggleDone} />}
      </GlassPanel>
    </View>
  );
}

const cardBase = { backgroundColor: DesktopColors.glass, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, ...Elevation.sm };
const WEB_LINK = { cursor: 'pointer', transition: Motion.base } as any;
const st = StyleSheet.create({
  stepRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  stepBtn: { flex: 1, borderRadius: BorderRadius.lg, borderWidth: 1, paddingVertical: Spacing.md, alignItems: 'center' },
  stepActive: { backgroundColor: GREEN + '1A', borderColor: GREEN + '88', ...Elevation.glow(GREEN) },
  stepSoon: { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: Hairline.medium },
  stepStep2: { backgroundColor: Colors.gold + '12', borderColor: Colors.gold + '3A' },
  stepBig: { fontSize: FontSize.titleMd, fontWeight: '900', color: GREEN, letterSpacing: 0.4 },
  stepSub: { fontSize: 9, color: Colors.muted, marginTop: 3, letterSpacing: 0.2 },

  navRow: { flexDirection: 'row', alignItems: 'center', ...cardBase, padding: Spacing.sm, marginBottom: Spacing.xs },
  navArrow: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: Hairline.soft, alignItems: 'center', justifyContent: 'center', ...WEB_LINK },
  navArrowTxt: { fontSize: 16, color: GREEN, fontWeight: '800' },
  navDay: { fontSize: FontSize.bodyLg, fontWeight: '800', color: Colors.onSurface, letterSpacing: -0.3 },
  navFecha: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 2, letterSpacing: 0.2 },
  hoyBtn: { alignSelf: 'center', marginBottom: Spacing.sm, ...WEB_LINK },
  hoyBtnTxt: { fontSize: FontSize.labelSm, color: GREEN, fontWeight: '700', letterSpacing: 0.2 },

  subTabs: { flexDirection: 'row', gap: 6, marginBottom: Spacing.sm },
  subTab: { flex: 1, paddingVertical: 8, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Hairline.medium, alignItems: 'center', ...WEB_LINK },
  subTabOn: { backgroundColor: GREEN + '14', borderColor: GREEN + '55' },
  subTabTxt: { fontSize: FontSize.labelMd, fontWeight: '700', color: Colors.muted, letterSpacing: 0.2 },

  temaCard: { ...cardBase, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm, ...Elevation.md },
  temaTop: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  sysBadge: { borderRadius: BorderRadius.full, borderWidth: 1, paddingVertical: 3, paddingHorizontal: 11, ...WEB_LINK },
  sysBadgeTxt: { fontSize: FontSize.labelMd, fontWeight: '800', letterSpacing: 0.2 },
  temaTitle: { fontSize: FontSize.bodyLg, fontWeight: '800', color: Colors.onSurface, marginTop: 9, lineHeight: 22, letterSpacing: -0.3 },
  temaSub: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 4, lineHeight: LineHeight.labelSm },
  doneBtn: { marginTop: 11, paddingVertical: 10, borderRadius: BorderRadius.md, borderWidth: 1, alignItems: 'center', ...WEB_LINK },
  doneBtnOff: { backgroundColor: GREEN + '14', borderColor: GREEN + '66' },
  doneBtnOn: { backgroundColor: GREEN, borderColor: GREEN, ...Elevation.glow(GREEN) },
  doneBtnTxt: { fontSize: FontSize.labelMd, fontWeight: '800', letterSpacing: 0.2 },

  anchor: { ...cardBase, borderLeftWidth: 3, borderLeftColor: READ, padding: Spacing.md, marginBottom: Spacing.sm },
  anchorLbl: { fontSize: FontSize.labelMd, fontWeight: '800', color: READ, letterSpacing: 0.2 },
  anchorVal: { fontSize: FontSize.labelLg, fontWeight: '700', color: Colors.onSurface, marginTop: 4, letterSpacing: -0.2 },
  anchorSub: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 3, lineHeight: LineHeight.labelSm },

  secLbl: { fontSize: 10, fontWeight: '800', color: Colors.smallLabel, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 9, marginTop: Spacing.sm },
  cola: { ...cardBase, borderLeftWidth: 3, flexDirection: 'row', alignItems: 'center', gap: 10, padding: Spacing.md, marginBottom: 6 },
  colaIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  colaLbl: { fontSize: 9, fontWeight: '800', color: Colors.smallLabel, letterSpacing: 0.4, textTransform: 'uppercase' },
  colaVal: { fontSize: FontSize.labelMd, color: Colors.onSurface, fontWeight: '600', marginTop: 3, lineHeight: 16 },
  colaSub: { fontSize: 9, color: Colors.muted, marginTop: 3, lineHeight: 13 },
  verBtn: { borderWidth: 1, borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 11, alignItems: 'center', ...WEB_LINK },
  verTxt: { fontSize: FontSize.labelSm, fontWeight: '800', letterSpacing: 0.2 },
  edgeBtn: { backgroundColor: EDGE + '22', borderWidth: 1, borderColor: EDGE + '99', borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 11, alignItems: 'center', ...WEB_LINK },
  edgeBtnWide: { flex: 1, backgroundColor: EDGE + '22', borderWidth: 1, borderColor: EDGE + '99', borderRadius: BorderRadius.md, paddingVertical: 8, paddingHorizontal: 11, alignItems: 'center', ...WEB_LINK },
  edgeTxt: { fontSize: FontSize.labelSm, fontWeight: '800', color: EDGE, letterSpacing: 0.2 },

  franja: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: Hairline.soft },
  franjaHora: { backgroundColor: GREEN + '14', borderRadius: BorderRadius.sm, paddingVertical: 4, paddingHorizontal: 8, minWidth: 96, alignItems: 'center' },
  franjaHoraTxt: { fontSize: FontSize.labelSm, fontWeight: '800', color: GREEN, letterSpacing: 0.2 },
  franjaFase: { fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, lineHeight: 17 },
  franjaDet: { fontSize: FontSize.labelSm, color: GREEN, marginTop: 3, fontWeight: '600' },
  franjaNivel: { fontSize: 10, color: Colors.champagne, marginTop: 3, lineHeight: 14 },
  franjaRegla: { fontSize: 10, color: Colors.muted, marginTop: 3, lineHeight: 14 },
  parcialBtn: { marginTop: 6, paddingVertical: 7, paddingHorizontal: 10, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Hairline.medium, alignItems: 'center', ...WEB_LINK },
  parcialTxt: { fontSize: 10, fontWeight: '700', letterSpacing: 0.2, textAlign: 'center' },
  shopBox: { marginTop: 8, borderWidth: 1, borderColor: APEX + '44', backgroundColor: APEX + '0D', borderRadius: BorderRadius.md, padding: Spacing.sm },
  timerBox: { marginTop: 8, borderWidth: 1, borderColor: Hairline.soft, borderRadius: BorderRadius.md, padding: Spacing.sm },
  timerTxt: { fontSize: 22, fontWeight: '900', letterSpacing: 1, minWidth: 70 },
  atrasadaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, borderTopWidth: 1, borderTopColor: Hairline.soft, ...WEB_LINK },

  // 📏 Medición Palmerton
  medCard: { ...cardBase, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  medTitle: { fontSize: FontSize.labelMd, fontWeight: '800', color: Colors.onSurface, letterSpacing: 0.4 },
  medHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 5, lineHeight: LineHeight.labelSm },
  medRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 8, marginBottom: 8 },
  medField: { flex: 1, minWidth: 120 },
  medLbl: { fontSize: 9, fontWeight: '800', color: Colors.smallLabel, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 4 },
  medInput: { height: 36, backgroundColor: Colors.surfaceContainerHighest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Hairline.medium, color: Colors.onSurface, textAlign: 'center', fontSize: FontSize.bodyMd, fontWeight: '800', paddingVertical: 0, ...(Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}) },
  medNotas: { marginTop: 8, minHeight: 40, backgroundColor: Colors.surfaceContainerHighest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Hairline.medium, color: Colors.onSurface, fontSize: FontSize.labelMd, paddingHorizontal: 10, paddingVertical: 8, ...(Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}) },
  tipoChip: { borderWidth: 1, borderRadius: BorderRadius.full, paddingVertical: 4, paddingHorizontal: 11, ...WEB_LINK },
  tipoChipTxt: { fontSize: FontSize.labelSm, fontWeight: '800', letterSpacing: 0.2 },
  gateBox: { marginTop: 10, borderWidth: 1, borderRadius: BorderRadius.md, padding: Spacing.sm },
  gateTxt: { fontSize: FontSize.labelLg, fontWeight: '800', letterSpacing: 0.2 },
  gateDet: { fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant, marginTop: 3, lineHeight: LineHeight.labelSm },
  note: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: Spacing.sm, lineHeight: LineHeight.labelSm },

  d7: { ...cardBase, borderLeftWidth: 3, flexDirection: 'row', alignItems: 'center', gap: 10, padding: Spacing.sm, marginBottom: 5, ...WEB_LINK },
  d7day: { fontSize: FontSize.labelLg, fontWeight: '800', width: 36, letterSpacing: -0.2 },
  d7fecha: { fontSize: FontSize.labelSm, color: Colors.muted, width: 56 },
  d7sub: { fontSize: FontSize.labelMd, color: Colors.onSurface, fontWeight: '600' },
  d7sys: { fontSize: 9, color: Colors.muted, marginTop: 2 },
  d7go: { fontSize: 16, color: GREEN, fontWeight: '800', width: 18, textAlign: 'center' },

  // Temario
  globCard: { ...cardBase, padding: Spacing.md, marginBottom: Spacing.sm },
  globTitle: { fontSize: FontSize.labelLg, fontWeight: '800', color: Colors.onSurface, letterSpacing: -0.2 },
  globPct: { fontSize: FontSize.bodyLg, fontWeight: '900', letterSpacing: -0.3 },
  globSub: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 6, lineHeight: LineHeight.labelSm },
  barTrack: { height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  barFill: { height: 7, borderRadius: 4, ...(Platform.OS === 'web' ? { transition: Motion.spring } as any : {}) },
  sysCard: { ...cardBase, padding: Spacing.md, marginBottom: 6 },
  sysHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 },
  sysTitle: { fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.onSurface, flex: 1, letterSpacing: -0.2 },
  sysCount: { fontSize: FontSize.labelMd, fontWeight: '800', marginLeft: 8 },
  sysEstado: { fontSize: FontSize.labelSm, fontWeight: '700', marginTop: 6, letterSpacing: 0.2 },
  temaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 6, borderRadius: BorderRadius.sm, borderTopWidth: 1, borderTopColor: Hairline.soft, ...WEB_LINK },
  temaRowOn: { backgroundColor: GREEN + '12' },
  temaRowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  temaChk: { fontSize: 16, width: 22, textAlign: 'center' },
  temaRowD: { fontSize: FontSize.labelSm, fontWeight: '800', width: 40 },
  temaRowTxt: { flex: 1, fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },
  temaRowGo: { fontSize: 14, color: Colors.muted, width: 16, textAlign: 'center' },
});
