// EncapsPlanView — Opción B (nativa) del PROMPT_ULTRAMAESTRO_APP.
// v6.02c (18-oct-2026, E4): HOY → «🧭 GUÍA DE LA HORA 16:15-17:15» (GuiaBloqueCard con encapsGuia.guiaEncapsDe: eval · banco/pre-test ·
// secundario · material del Drive · registro · APEX, con minutos y enlace directo a los runners BANCO_PROPIO publicados) · ◆ Obsidian = nota
// del CÓDIGO del día (encapsGuia) · aviso de registro por --registrar --append los días de PRE-TEST DE ARRANQUE (D1 + D2: v6.05 lun 26 / mar 27-oct; v6.03 mié 21 / jue 22-oct; v6.02 lun 19 / mar 20).
// v5.14 (19-sep): sims de la FASE INTENSIVA (pretest · sim100 · dress_rehearsal, escala /100) en ▲ Sim + tipo de ronda del cierre por tipo de día.
// v6.06 (fix, 31-oct): CARRIL SÁBADO (fila del viernes host) → sus ítems D{dia}:s_* en un grupo propio «◈ CARRIL SÁBADO» con su contador aparte
// (el CHECKLIST DE MISIÓN · HOY no los cuenta salvo el propio sábado: plan.doneSab/totalSab, encapsPlan.itemsDelTotal) + «🧭 GUÍA DEL CARRIL
// SÁBADO 09:30–10:30» (encapsGuia.guiaEncapsSabadoDe, si la fila viva cuadra: sabadoEncapsCuadra).
// v6.05 (fix 24-oct): antes del D1 (sáb 24 / dom 25-oct) el Día 1 ya no sale «· HOY» sino «· empieza el lun 26-oct» (+ píldora en HOY y botón
// «↺ D1»), coherente con el Home («sin sesión»): encapsPlan.antesDelD1 / plan.antesD1.
// PE Perú → ENCAPS → "Plan diario": HOY · Camino a 17/20 · Simulacros · 7 días.
// Lee study_schedule/metrics/checks/sim_scores de Supabase; los checks se
// sincronizan a study_checks (dashboard ↔ app ↔ Supabase ↔ Telegram).
import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Linking, TextInput, Platform, ActivityIndicator,
} from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius, Elevation, Hairline, Motion, LineHeight } from '../theme/tokens';
import {
  useEncapsPlan, itemsForDay, vueltaLabel, repasoKey, vueltasHechasDe, subEjeDe, miniSimRecetaDe, miniSimRecetaTexto, miniSimOrdenF1,
  simIntensivoDe, encapsSim100Zone, tipoRondaDe,  // v5.14 (19-sep): sims de la FASE INTENSIVA (/100) + tipo de ronda del cierre
  loopDe, diasAExamenDe,                           // v5.20 (6-oct): Horario de la INTENSIVA desde el loop de la fila · cuenta atrás viva desde extra.exam_date
  carrilBDe, minisimAbsorbidoDe, examDateDe, examenProvisionalDe, examenRendidoDe, intensivaMetaDe, // v6.00: carril B 16:15 + examen PROVISIONAL / rendido
  pseudoCarrilB, esMiniSimRepuesto, CARRIL_B_REPOSICION_LABEL, CARRIL_B_REPOSICION_REGLA, // v6.01: mini-sim F1 repuesto en el carril B + regla de reposición desambiguada
  carrilSabadoDe, // v6.06: carril SÁBADO 09:30 de la intensiva (pendientes F1 que no caben en el carril B lun-jue)
  carrilFinDeHoy, // v7.00: el carril del fin de semana de HOY (el del domingo si hoy es su domingo; si no, el del sábado)
  esClaveSabado,  // v6.06 (fix): sus ítems (D{dia}:s_*) van en su propio grupo y con su propio contador (no cuentan en el total del viernes)
  type PlanItem, type StudyScheduleDay, type StudyMetrics, type ProximoVideo, type MiniSimPunto, type CiegoSemana,
  type CiegoCodigo, type TemaCaliente, type TendenciaCiego, type EvalAnclada,
} from '../lib/encapsPlan';
import {
  cerrarSesion, sincronizarPendientes, borrarCierreLocal, lineaCierre, exportCierreJSON, exportCierresJSON, copiarTexto,
  validarCierre, normalizarCierre, fallosDesdePlano, fallosAPlano, sumFallos, SUBTIPOS, SUBTIPO_INFO, TIPOS_RONDA, TIPO_RONDA_LABEL,
  type TipoRonda, type SubtipoFallo, type TipoFallo, type CierreSesion,
} from '../lib/encapsProgressSync';
import EncapsWebView from './EncapsWebView';
import { encapsObsByTitle, encapsMatch } from '../lib/obsidianEncaps';
import { ANKIWEB } from '../lib/ankiLinks';
import { ENCAPS_FICHAS_MINSA, ENCAPS_FICHAS_POR_TEMA, ENCAPS_ACADEMIAS_RESPALDO, ENCAPS_THEOMED_SIMULACROS, ENCAPS_QX_ACCESOS, ENCAPS_FUENTES_META, ENCAPS_THEOMED_AREA, ENCAPS_THEOMED_EXTRA, ENCAPS_THEOMED_VIDEOS } from '../lib/encapsFuentes';
import { CountdownCockpit, RentabilidadStrip, RetrievalRadarLegend, GoNoGoAltimeter, MiniSimTrend, CiegoSemanalStrip, TemasCalientesStrip } from './EncapsCockpit';
import { encapsGoZone, encapsGoColor, encapsMiniSimZone, encapsCiegoZone, ENCAPS_MINISIM_META } from '../lib/encapsRentabilidad';
import { ENCAPS_COBERTURA, CoberturaTema } from '../lib/encapsCobertura';
// v6.02c (18-oct-2026, E4): guía «qué · cuánto · cómo» de la hora 16:15 (formato común) + runners BANCO_PROPIO + nota Obsidian del CÓDIGO
import GuiaBloqueCard from './GuiaBloqueCard';
import { guiaEncapsDe, guiaEncapsSabadoDe, sabadoEncapsCuadra } from '../lib/encapsGuia'; // v6.06 (fix): + guía del carril SÁBADO
import { sesionGuiaDe, subtemaCiego } from '../lib/encapsPlan'; // v6.10p (auditoría c18 · #11): subtemaCiego = el sub-eje sin las cifras-respuesta del pre-test / banco ciego
import { esCorreccion } from '../lib/encapsPlan'; // v7.02e: la 16:15 que CORRIGE los pre-tests de arranque (sesión 'correccion' de encapsGuia.ts; tipo comparado como texto)
import { registroSoloPcEncaps, carrilFindeConRunner } from '../lib/encapsPlan'; // v7.02h-A3: banco con runner desde el 14-dic → registro SOLO por PC (sin el formulario CIERRE)
import { fechaPlanDe, fechaRealDe, extraDePlan } from '../lib/fechasV6';
import { fechasRealesEnTexto, reemplazosCorrida } from '../lib/corridaTexto'; // v6.10d: los textos del Horario (study_metrics.extra.horarios) citan fechas de PLAN → día real
import { franjaCorrSimDe, franjaCierreSemanalDe, ultimoHabilDeSemana } from '../lib/encapsFranjasF2'; // v6.07 (fix rev. e5fd4bd): corrección de TODO simulacro + cierre semanal = Home (plantillasV6.bloqueCorrSim / bloqueCierreSemanal) = ítems

// v6.02d: fecha real visible (semana corrida) — día de la semana a MOSTRAR de una fila: el guardado (weekday) si su fecha real es la de
// plan; si la fila se corrió, el de su fecha real. Recibe la fecha real ya calculada (fechaRealDe en la llamada).
const WD_CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
function wdVisible(real: string, plan: string, wdPlan?: string | null): string {
  if (real === plan) return wdPlan || '';
  try { return WD_CORTO[new Date(`${real}T12:00:00`).getDay()] ?? ''; } catch { return ''; }
}

const TIER_COLOR: Record<string, string> = { 'CRÍTICA': Colors.coral, 'ALTA': Colors.gold, 'MEDIA': Colors.blue, 'BAJA': Colors.muted };
const cvColor = (v: string) => (v === 'sí' ? Colors.green : v === 'parcial' ? Colors.gold : v === 'no' ? Colors.coral : Colors.muted);

// Pill clicable que abre un URL (compendio, Theomed, fuente de gap).
function LinkChip({ label, url, color }: { label: string; url: string; color: string }) {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={() => Linking.openURL(url).catch(() => {})}
      style={[{ borderWidth: 1, borderColor: color + '99', backgroundColor: color + '1A', borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 }, Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {}]}>
      <Text style={{ fontSize: 11, fontWeight: '800', color }}>{label}</Text>
    </TouchableOpacity>
  );
}

// Tarjeta de COBERTURA del tema: cuántos videos mirar (QX+Theomed), vueltas, minutos objetivo,
// y gaps (sub-temas del compendio sin video → leer). Basado en el barrido de compendios (03-jul).
function CoberturaCard({ codigo }: { codigo: string }) {
  const [open, setOpen] = useState(false);
  const c: CoberturaTema | undefined = ENCAPS_COBERTURA[codigo];
  if (!c) return null;
  const tc = TIER_COLOR[c.tier] || Colors.muted;
  // Total REAL de videos QX a mirar (los extras del mismo clúster cuentan) + normativas MINSA del tema.
  const vTotalQx = Math.max(c.qxN, c.videosExtra.length);
  const normN = (ENCAPS_FICHAS_POR_TEMA[codigo] || []).length;
  const bibliotecaUrl = ENCAPS_QX_ACCESOS[0]?.url || 'https://qxmedic-aulavirtual.com/mis-clases/biblioteca';
  return (
    <View style={{ backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, borderLeftWidth: 3, borderLeftColor: tc, padding: Spacing.md, marginBottom: Spacing.section, ...Elevation.sm }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 1.2, color: Colors.smallLabel }}>COBERTURA · {codigo}</Text>
        <Pill text={c.tier} color={tc} />
        <Pill text={`${c.vueltas} vueltas`} color={Colors.green} />
        <Pill text={`${c.min} min`} color={Colors.brass} />
        {c.extenso && <Pill text="EXTENSO" color={Colors.purple} />}
      </View>
      <Text style={{ fontSize: 12.5, color: Colors.onSurface, marginTop: 8, fontWeight: '700' }}>
        🎬 Mirar: {vTotalQx > 0
          ? <Text style={{ color: Colors.blue }}>{vTotalQx} video{vTotalQx !== 1 ? 's' : ''} QX</Text>
          : <Text style={{ color: Colors.coral }}>0 en QX → Videoclases Drive / Theomed ↓</Text>}
        {c.theomedN > 0 && <Text style={{ color: Colors.onSurfaceVariant }}>  +  {'≈'}{Math.min(c.theomedN, c.tier === 'CRÍTICA' ? 6 : c.tier === 'ALTA' ? 4 : 2)} Theomed</Text>}
        {normN > 0 && <Text style={{ color: Colors.brass }}>  ·  📋 {normN} normativa{normN !== 1 ? 's' : ''} MINSA</Text>}
      </Text>
      {/* Recursos clicables del tema: video dedicado (si no hay QX) + compendio + Theomed del área */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
        {!!c.videoFallback.url && <LinkChip label={`🎬 ${c.videoFallback.label}`} url={c.videoFallback.url} color={c.qxN === 0 ? Colors.coral : Colors.purple} />}
        {!!c.compendioUrl && <LinkChip label="📕 Compendio López" url={c.compendioUrl} color={Colors.gold} />}
        {!!c.theomedBookUrl && <LinkChip label="📗 Manual Theomed" url={c.theomedBookUrl} color={Colors.green} />}
        {!!c.theomedUrl && <LinkChip label={`🎥 Theomed área (${c.theomedN})`} url={c.theomedUrl} color={Colors.secondary} />}
        {normN > 0 && <LinkChip label={`📋 ${normN} normativas MINSA`} url={bibliotecaUrl} color={Colors.brass} />}
      </View>
      {/* Cobertura por libro base (López vs Theomed) */}
      {(c.bookCoverage.lopez !== '?' || c.bookCoverage.theomed !== '?') && (
        <Text style={{ fontSize: 11.5, color: Colors.onSurfaceVariant, marginTop: 6 }}>
          📚 Libros: <Text style={{ color: cvColor(c.bookCoverage.lopez), fontWeight: '700' }}>López {c.bookCoverage.lopez}</Text>
          {'  ·  '}<Text style={{ color: cvColor(c.bookCoverage.theomed), fontWeight: '700' }}>Theomed {c.bookCoverage.theomed}</Text>
        </Text>
      )}
      {!!c.gaps.length && (
        <View style={{ marginTop: 8 }}>
          <Text style={{ fontSize: 11.5, color: Colors.coral, fontWeight: '700' }}>
            {'⚠'} Sin video ({c.gaps.length}) → LEER: {open ? c.gaps.join(' · ') : c.gaps.slice(0, 1).join('') + (c.gaps.length > 1 ? '…' : '')}
          </Text>
          {!!c.gapSources.length && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 5 }}>
              {c.gapSources.map((s, i) => <LinkChip key={`gs-${i}`} label={`📖 ${s.label}`} url={s.url} color={Colors.coral} />)}
            </View>
          )}
        </View>
      )}
      <TouchableOpacity activeOpacity={0.8} onPress={() => setOpen(o => !o)} style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined}>
        <Text style={{ fontSize: 11, color: Colors.secondary, marginTop: 8, fontWeight: '700' }}>{open ? '▾ ocultar guía' : `▸ ver los ${c.videosExtra.length} videos exactos + temario del compendio`}</Text>
      </TouchableOpacity>
      {open && (
        <View style={{ marginTop: 6, gap: 6 }}>
          {!!c.videosExtra.length && (
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8, color: Colors.smallLabel }}>VIDEOS QX EXACTOS ({c.videosExtra.length}) — toca para abrir</Text>
              {c.videosExtra.map((v, i) => (
                <TouchableOpacity key={`ve-${i}`} activeOpacity={0.8} onPress={() => Linking.openURL(v.url).catch(() => {})} style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined}>
                  <Text style={{ fontSize: 11.5, color: Colors.blue, lineHeight: 17 }}>▸ {v.titulo}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <Text style={{ fontSize: 11.5, color: Colors.onSurfaceVariant, lineHeight: 17 }}>{c.guidance}</Text>
          {/* Rutas de video en el Drive por academia */}
          {!!c.driveVideos.length && (
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8, color: Colors.smallLabel }}>VIDEOS EN DRIVE (academias) — toca para abrir</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {c.driveVideos.map((v, i) => <LinkChip key={`dv-${i}`} label={`🎬 ${v.label}`} url={v.url} color={Colors.purple} />)}
              </View>
            </View>
          )}
          {!!c.bookCoverage.theomedManual && <Text style={{ fontSize: 11, color: Colors.green, lineHeight: 16 }}>📗 En Theomed: {c.bookCoverage.theomedManual}</Text>}
          {!!c.soloTheomed.length && <Text style={{ fontSize: 11, color: Colors.green, lineHeight: 16 }}>➕ Solo Theomed lo trae: {c.soloTheomed.join(' · ')}</Text>}
          {!!c.soloLopez.length && <Text style={{ fontSize: 11, color: Colors.gold, lineHeight: 16 }}>➕ Solo López lo trae: {c.soloLopez.join(' · ')}</Text>}
          {!!c.gapAmbos.length && <Text style={{ fontSize: 11, color: Colors.coral, lineHeight: 16 }}>⛔ Ningún libro lo desarrolla (→ normativa/video): {c.gapAmbos.join(' · ')}</Text>}
          {!!c.freq && <Text style={{ fontSize: 11, color: Colors.smallLabel, lineHeight: 16 }}>📊 {c.freq}</Text>}
          {!!c.temario.length && <Text style={{ fontSize: 11, color: Colors.smallLabel, lineHeight: 16 }}>📚 Temario López ({c.temario.length}): {c.temario.join(' · ')}</Text>}
        </View>
      )}
    </View>
  );
}

// Fuente monoespaciada táctica para numerales (motivo Bloomberg/cockpit).
const MONO_NUM = Platform.select({ web: "'SF Mono','JetBrains Mono','Roboto Mono',ui-monospace,monospace", default: 'monospace' }) as string;
const NUM = Platform.OS === 'web' ? ({ fontVariant: ['tabular-nums'] as any, fontFamily: MONO_NUM } as any) : { fontFamily: MONO_NUM };

// Google Calendar del usuario (día) embebido — sincronización minuto a minuto.
// Requiere sesión Google del navegador (calendario privado). ctz Lima.
const GCAL_EMBED_URL =
  'https://calendar.google.com/calendar/embed?src=josephsototocas%40gmail.com&ctz=America%2FLima&mode=DAY&showTitle=0&showPrint=0&showCalendars=0&showTabs=0';

type Sub = 'hoy' | 'meta' | 'sim' | 'sem' | 'horario' | 'material';

interface HorarioPaso { t: string; d: string }
interface HorarioFuente { label: string; url?: string | null }
interface HorarioBlock { hora: string; titulo: string; apex?: boolean; pasos?: HorarioPaso[]; fuente?: HorarioFuente | null }

// Glifos sobrios monocromáticos (cockpit) en vez de emojis chillones.
const KIND_ICON: Record<PlanItem['kind'], string> = {
  video: '▸', theomed: '◈', pulso: '◇', eval: '■', sim: '▲', material: '◆',
};

// Acento por tipo de ítem — joya apagada. sapphire=estructura, oro=misión/evaluación, jade/brass=semáforo.
const KIND_ACCENT: Record<PlanItem['kind'], string> = {
  video: Colors.blue, theomed: Colors.blue, pulso: Colors.green,
  eval: Colors.gold, sim: Colors.gold, material: Colors.blue,
};

// Transición web coherente con el resto del sistema (Motion tokens).
const webTransition = Platform.OS === 'web'
  ? ({ transition: `background-color ${Motion.base}, border-color ${Motion.base}, transform ${Motion.base}, box-shadow ${Motion.base}` } as any)
  : {};

// Hover local (self-contained) — mismo patrón que empresa/primitives, sin editarlos.
function useHover() {
  const [hovered, setHovered] = useState(false);
  const hoverProps = Platform.OS === 'web'
    ? { onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false) }
    : {};
  return { hovered, hoverProps };
}

// Estado QX del video → etiqueta/color (igual que el dashboard)
function estadoMeta(estado?: string): { label: string; color: string } | null {
  switch (estado) {
    case 'visto': return { label: 'visto', color: Colors.green };
    case 'en_progreso': return { label: 'en progreso', color: Colors.gold };
    case 'bloqueado': return { label: '⊘ no liberado', color: Colors.muted };
    case 'pendiente': return { label: 'pendiente', color: Colors.brass };
    default: return estado ? { label: estado, color: Colors.muted } : null;
  }
}

export default function EncapsPlanView() {
  const plan = useEncapsPlan('ENCAPS');
  const [sub, setSub] = useState<Sub>('hoy');
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jumpVal, setJumpVal] = useState('');
  const doJump = (raw: string) => {
    const n = parseInt(String(raw).replace(/[^0-9]/g, ''), 10);
    if (!isNaN(n)) plan.setDia(Math.max(1, Math.min(plan.total, n)));
    setJumpOpen(false); setJumpVal('');
  };

  const subTabs: { key: Sub; label: string }[] = [
    { key: 'hoy', label: 'HOY' },
    { key: 'horario', label: 'HORARIO' },
    { key: 'meta', label: '17/20' },
    { key: 'sim', label: 'SIM' },
    { key: 'sem', label: '7D' },
    { key: 'material', label: 'MATERIAL' },
  ];

  if (plan.loading) {
    return (
      <View style={{ paddingVertical: Spacing['4xl'], alignItems: 'center' }}>
        <ActivityIndicator color={Colors.gold} />
        <Text style={{ color: Colors.muted, marginTop: Spacing.md, fontSize: FontSize.labelMd, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' }}>
          Cargando plan ENCAPS…
        </Text>
      </View>
    );
  }

  const notasCount = Object.values(plan.simScores).filter(s => s.nota != null).length;

  return (
    <View>
      {/* HUD Cockpit — cuenta regresiva 20-ago + fase + altímetro Go/No-Go (reemplaza header genérico) */}
      {/* v6.00: chip del examen desde study_metrics.extra.exam_date (dom 14-mar PROVISIONAL) + rendido / modo del día */}
      <CountdownCockpit
        diasAExamen={diasAExamenDe(plan.metrics)}
        examDate={examDateDe(plan.metrics)}
        provisional={examenProvisionalDe(plan.metrics)}
        rendido={examenRendidoDe(plan.metrics)}
        modo={plan.today?.modo}
        tipo={plan.today?.tipo}
        promSim={plan.metrics?.prom_sim}
        coberturaPct={plan.metrics?.cobertura_pct}
        qxPct={plan.metrics?.qx_pct}
        notasCount={notasCount}
      />

      {/* Navegación por día — ver el plan completo de cualquier día (D1..71) */}
      <View style={styles.dayNav}>
        <TouchableOpacity onPress={() => plan.setDia(plan.dia - 1)} disabled={plan.dia <= 1} style={styles.dayNavBtn}>
          <Text style={[styles.dayNavArrow, plan.dia <= 1 && { opacity: 0.25 }]}>◀</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ flex: 1, alignItems: 'center' }} onPress={() => setJumpOpen(o => !o)} activeOpacity={0.7}>
          <Text style={styles.dayNavTitle}>
            {/* v6.05 (fix): antes del D1 (sáb 24 / dom 25-oct) el Día 1 no es «HOY» → «empieza el lun 26-oct» (el Home dice «sin sesión») */}
            Día {plan.dia}/{plan.total}{plan.dia === plan.hoyDia ? (plan.antesD1 ? ` · empieza el ${fechaCorta(fechaRealDe(plan.antesD1, 'encaps')).replace(/-\d{4}$/, '')}` : ' · HOY') : ''} {jumpOpen ? '▴' : '▾'}
          </Text>
          {!!plan.today?.fecha && (() => {
            // v6.02d: fecha real visible (semana corrida)
            const fp = String(plan.today.fecha).slice(0, 10), fr = fechaRealDe(fp, 'encaps');
            return <Text style={styles.dayNavSub}>{wdVisible(fr, fp, plan.today.weekday)} {fr.slice(5)}</Text>;
          })()}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => plan.setDia(plan.dia + 1)} disabled={plan.dia >= plan.total} style={styles.dayNavBtn}>
          <Text style={[styles.dayNavArrow, plan.dia >= plan.total && { opacity: 0.25 }]}>▶</Text>
        </TouchableOpacity>
        {plan.dia !== plan.hoyDia && (
          <TouchableOpacity onPress={() => plan.setDia(plan.hoyDia)} style={styles.dayNavHoy}>
            <Text style={styles.dayNavHoyText}>{plan.antesD1 ? '↺ D1' : '↺ Hoy'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Selector de día directo — saltar a cualquier día (v6.02: 1..102 · v6.01: 1..107 · v6.00: 1..110, 3 cifras) */}
      {jumpOpen && (
        <View style={styles.jumpRow}>
          <Text style={styles.jumpLabel}>Ir al día:</Text>
          <TextInput
            style={styles.jumpInput} value={jumpVal} onChangeText={setJumpVal}
            keyboardType="number-pad" placeholder={`1–${plan.total}`} placeholderTextColor={Colors.muted}
            onSubmitEditing={() => doJump(jumpVal)} autoFocus maxLength={3} returnKeyType="go"
          />
          <TouchableOpacity style={styles.jumpGo} onPress={() => doJump(jumpVal)} activeOpacity={0.7}>
            <Text style={styles.jumpGoText}>Ir ›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.jumpChip} onPress={() => doJump('1')}><Text style={styles.jumpChipText}>D1</Text></TouchableOpacity>
          <TouchableOpacity style={styles.jumpChip} onPress={() => doJump(String(plan.hoyDia))}><Text style={styles.jumpChipText}>{plan.antesD1 ? 'D1' : 'Hoy'}</Text></TouchableOpacity>
          <TouchableOpacity style={styles.jumpChip} onPress={() => doJump(String(plan.total))}><Text style={styles.jumpChipText}>D{plan.total}</Text></TouchableOpacity>
        </View>
      )}

      {/* Sub-tabs */}
      <View style={styles.subTabRow}>
        {subTabs.map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.subTab, sub === t.key && styles.subTabActive]}
            onPress={() => setSub(t.key)}
          >
            <Text style={[styles.subTabText, sub === t.key && styles.subTabTextActive]} numberOfLines={1}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {sub === 'hoy' && <HoyView plan={plan} />}
      {sub === 'horario' && <HorarioView plan={plan} />}
      {sub === 'meta' && <MetaView metrics={plan.metrics} simScores={plan.simScores} simDays={plan.simDays} miniSims={plan.miniSims} ciego={plan.ciego} tendencia={plan.tendencia} porCodigo={plan.porCodigo} calientes={plan.calientes} hayDatos={plan.progressAll.length > 0} />}
      {sub === 'sim' && <SimView plan={plan} />}
      {sub === 'sem' && <SemView days={plan.days} dia={plan.dia} proximos={plan.proximos} metrics={plan.metrics} onOpenDay={(dn) => { plan.setDia(dn); setSub('hoy'); }} />}
      {sub === 'material' && <MaterialView />}
    </View>
  );
}

// ─── MATERIAL — todo el material ENCAPS con link directo (verificado en vivo 19-jun) ───
function MaterialView() {
  const areas = [...new Set(ENCAPS_FICHAS_MINSA.map((f) => f.area))];
  const [openArea, setOpenArea] = useState<string | null>(null);
  const H = (t: string) => <Text style={{ fontSize: FontSize.bodyLg, fontWeight: '800', color: Colors.onSurface, marginTop: Spacing.lg, marginBottom: Spacing.sm }}>{t}</Text>;
  const Link = ({ n, url }: { n: string; url: string }) => (
    <TouchableOpacity onPress={() => Linking.openURL(url).catch(() => {})} activeOpacity={0.7} style={{ paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }}>
      <Text style={{ fontSize: FontSize.bodyMd, color: Colors.blue }} numberOfLines={2}>{n} ↗</Text>
    </TouchableOpacity>
  );
  return (
    <View>
      <Text style={{ fontSize: FontSize.labelMd, color: Colors.muted, lineHeight: 17, marginBottom: Spacing.sm }}>
        Material verificado EN VIVO (19-jun) con link directo — para no buscar. Cobertura 100% para ≥17/20: si falta un video en QxMedic, está en DR LOPEZ/GALENO; más simulacros en VILLAMEDIC/DR LOPEZ.
      </Text>
      {H('🔵 QxMedic — accesos')}
      {ENCAPS_QX_ACCESOS.map((x, i) => <Link key={'q' + i} n={x.n} url={x.url} />)}
      {H(`📄 Fichas técnicas del MINSA (${ENCAPS_FUENTES_META.fichasMinsa}) · QxMedic biblioteca`)}
      {areas.map((area) => {
        const fis = ENCAPS_FICHAS_MINSA.filter((f) => f.area === area);
        const open = openArea === area;
        return (
          <View key={area} style={{ marginBottom: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: BorderRadius.md, padding: Spacing.sm }}>
            <TouchableOpacity onPress={() => setOpenArea(open ? null : area)} activeOpacity={0.8} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: FontSize.bodyMd, fontWeight: '700', color: Colors.onSurface }}>{area} · {fis.length} fichas</Text>
              <Text style={{ color: Colors.blue, fontWeight: '800' }}>{open ? '−' : '+'}</Text>
            </TouchableOpacity>
            {open && fis.map((f, i) => <Link key={i} n={f.titulo} url={f.url} />)}
          </View>
        );
      })}
      {H(`📝 Simulacros Theomed (${ENCAPS_THEOMED_SIMULACROS.length}) — URL exacta del cuestionario`)}
      {ENCAPS_THEOMED_SIMULACROS.map((x, i) => <Link key={'t' + i} n={x.n} url={x.url} />)}

      {H('📂 Theomed por área (sesiones + PPTs + POSTESTS + repasos · incl. lo que libere por vueltas)')}
      {Object.entries(ENCAPS_THEOMED_AREA).map(([area, v], i) => <Link key={'ta' + i} n={`${area} (${v.n} recursos)`} url={v.url} />)}
      {ENCAPS_THEOMED_EXTRA.map((x, i) => <Link key={'te' + i} n={x.n} url={x.url} />)}

      {H('🎥 Clases grabadas Theomed (Vimeo) — por área · cada sesión con su PDF')}
      {Object.entries(ENCAPS_THEOMED_VIDEOS).map(([area, v]) => (
        <View key={'tv' + area} style={{ marginBottom: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: BorderRadius.md, padding: Spacing.sm }}>
          <Text style={{ fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.onSurface, marginBottom: 4 }}>{area} · {v.nVideos} videos</Text>
          {!!v.envivoUrl && <Link n="▶ Sesiones EN VIVO (grabadas)" url={v.envivoUrl} />}
          {!!v.asincUrl && <Link n="▶ Sesiones ASINCRÓNICAS (grabadas)" url={v.asincUrl} />}
          {v.sesiones.filter(s => s.vimeo).map((s, j) => (
            <View key={j} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 }}>
              <Text style={{ fontSize: FontSize.labelMd, color: Colors.muted, flex: 1 }} numberOfLines={1}>🎬 {s.label} {s.fecha ? `(${s.fecha})` : ''} · {s.tipo}</Text>
              {!!s.pdf && (
                <TouchableOpacity onPress={() => Linking.openURL(s.pdf).catch(() => {})} activeOpacity={0.7}>
                  <Text style={{ fontSize: FontSize.labelMd, color: Colors.blue, fontWeight: '700' }}>PDF ↗</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      ))}
      {H('🎒 Academias de respaldo (Drive) — si falta video/sim/ficha en QX/Theomed')}
      {ENCAPS_ACADEMIAS_RESPALDO.map((a, i) => (
        <View key={i} style={{ marginBottom: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: BorderRadius.md, padding: Spacing.sm }}>
          <TouchableOpacity onPress={() => Linking.openURL(a.url).catch(() => {})} activeOpacity={0.8}>
            <Text style={{ fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.onSurface }}>{a.nombre} — {a.tag} ↗</Text>
          </TouchableOpacity>
          {a.carpetas.map((c, j) => <Link key={j} n={c.n} url={c.url} />)}
        </View>
      ))}
    </View>
  );
}

// ─── HOY ───
function HoyView({ plan }: { plan: ReturnType<typeof useEncapsPlan> }) {
  const { today, dia, total, metrics, todayItems, doneToday, totalToday, doneSab, totalSab, checks, toggleCheck, repasos } = plan;
  // v6.09 (17-nov-2026, a pedido de Joseph: «si es 1 hora no puede tener material de un día entero»): en MANTENIMIENTO (1 h a las 16:15) la
  //   cobertura completa del tema y su NTS son REFERENCIA, no tarea de hoy → sección plegada (antes iban sueltas tras la guía de la hora)
  const [refOpen, setRefOpen] = useState(false);
  if (!today) {
    return <Text style={styles.empty}>Sin datos del cronograma para hoy. Corré el sync (encaps_supabase_sync.py).</Text>;
  }
  const pct = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;
  const tema = `${today.codigo || ''} ${subtemaCiego(today.subtema)}`.trim() || (today.extra?.theme as string) || '—';
  const vueltas = (today.extra as Record<string, unknown> | undefined)?.vueltas as string | undefined;
  // v6.5 MANTENIMIENTO: sub-eje de la sesión (rotación por instancia) + receta del mini-sim del viernes
  const subEje = subEjeDe(today);
  const receta = miniSimRecetaDe(today);
  const esMant = today.modo === 'MANTENIMIENTO';
  // v6.00: carril B 16:15 de la intensiva (fila MANTENIMIENTO 61-92 de v5.20 embebida / reposición) + mini-sim absorbido por el SIM 100Q
  const carrilB = carrilBDe(today);
  const absorbido = minisimAbsorbidoDe(today);
  // v6.01: mini-sim F1 REPUESTO en el carril B (pendiente_f1 tipo 'mini_sim'; v6.02: lun 22-feb = dia 88 y mar 2-mar = dia 94 · v6.01: dia 93) → su receta desde la pseudo-fila
  const recetaCB = carrilB?.tipo === 'mini_sim' ? miniSimRecetaDe(pseudoCarrilB(today)) : null;
  const carrilSab = carrilFinDeHoy(today); // v7.00: + carril DOMINGO // v6.06: carril SÁBADO 09:30-10:30 (pendiente F1 del sábado siguiente, en la fila de este viernes)
  // v6.06 (fix): su guía «qué · cuánto · cómo» (solo si la fila viva cuadra con la generada) · ¿hoy (Lima) es ese sábado? (entonces cuenta en el total)
  const guiaSab = carrilSab && sabadoEncapsCuadra(carrilSab.fecha, today.dia, carrilSab.cb.codigo) ? guiaEncapsSabadoDe(carrilSab.fecha) : null;
  const sabEsHoy = !!carrilSab && carrilSab.fecha === new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
  const hhmmMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  // v6.02c: sesión de la guía (solo si la fila viva cuadra con encapsGuia.ts: mismo dia y código) → guía de la hora + nota Obsidian del código
  const ses = sesionGuiaDe(today);
  const guia = ses ? guiaEncapsDe(String(today.fecha)) : null;
  // v6.09: día de PRE-TEST DE ARRANQUE → el título dice el pre-test (los 4 críticos), no el código de la fila (que el pre-test sustituye)
  const prePlan = ses?.tipo === 'pretest' && ses.pretest ? ses.pretest : null;
  const obsHref = ses?.obsidian || encapsObsByTitle(today.subtema || tema, today.codigo || undefined);
  const ahoraMin = (() => { try { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); } catch { return 0; } })();
  // v6.02d: semana 1 corrida → fila de la fecha de plan
  const esHoyLima = (() => { try { const d = new Date(); const z = (n: number) => String(n).padStart(2, '0'); return fechaPlanDe(`${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, 'encaps') === String(today.fecha).slice(0, 10); } catch { return false; } })();

  const fPlanHoy = String(today.fecha).slice(0, 10), fRealHoy = fechaRealDe(fPlanHoy, 'encaps'); // v6.02d: fecha real visible (semana corrida)
  // v7.02e (sáb 12-dic-2026 · stopgap, pendiente de decisión del chat de plan): día de CORRECCIÓN de los pre-tests de arranque (sesión 'correccion' de encapsGuia.ts,
  //   gen_encaps_guia.js › guiaCorreccion; el banco de la fila pasa a F2) → el título es el de su guía (no «II-5 …» de la fila de Supabase), sin la píldora ni la línea
  //   del sub-eje ni el secundario de cola larga del banco, y SIN el CIERRE DE SESIÓN (lo prellenaba como banco_dia del código de la fila): el registro son los JSON de
  //   los runners al chat ENCAPS (--registrar … --append). esCorreccion compara el tipo como texto: vale también con un encapsGuia.ts anterior a la v7.02e
  const esCorr = esCorreccion(ses);
  // v7.02h-A3 (lote A · chat de plan 13-dic): los días de BANCO con runner (desde el 14-dic) el CIERRE DE SESIÓN no se usa: preseleccionaba banco_dia y hacía upsert a
  //   study_progress sin las preguntas ni el REPASO de cifras (el Cockpit lo contaba como ciego). Banco y eval, solo por PC → chat ENCAPS; la tarjeta, en modo soloSync
  // revisión del lote A (ui-ts-2 · APP-R1): la fila anfitriona del carril de HOY (sáb/dom) → el CIERRE del carril, sí; cualquier otra fila con runner, solo por PC
  const soloPc = esMant && !esCorr && !sabEsHoy && registroSoloPcEncaps(today);
  const guiaCorr = esCorr && guia ? reemplazosCorrida(guia, fPlanHoy) : null;
  const corrJson: string[] = esCorreccion(ses) ? [...((ses as { corrige?: { f: string }[] }).corrige ?? []).map((r) => r.f), ...(ses.eval ? [ses.eval.f] : [])] : [];

  return (
    <View>
      <View style={styles.hoyHeader}>
        <Text style={styles.hoyDay}>D{dia}/{total} · {wdVisible(fRealHoy, fPlanHoy, today.weekday)} {fRealHoy.slice(5)}</Text>
        <Text style={styles.hoyTema}>{prePlan ? `🧪 PRE-TEST DE ARRANQUE ${prePlan.parte}/${prePlan.de} · ${prePlan.codigos.join(' · ')} (sustituye al banco de ${today.codigo || 'hoy'})` : esCorr ? (guiaCorr?.titulo || tema) : tema}</Text>
        <View style={styles.hoyMetaRow}>
          {/* v6.05 (fix): antes del D1 esta es la PRIMERA sesión, no la de hoy */}
          {!!plan.antesD1 && <Pill text={`aún sin sesión · empieza el ${fechaCorta(fechaRealDe(plan.antesD1, 'encaps')).replace(/-\d{4}$/, '')}`} color={Colors.gold} />}
          {!!today.prioridad && <Pill text={today.prioridad} color={today.prioridad.includes('CRÍT') ? Colors.gold : Colors.brass} />}
          {!!today.modo && <Pill text={`Modo ${today.modo}`} color={Colors.blue} />}
          {!!vueltas && <Pill text={`${vueltas} vueltas`} color={Colors.green} />}
          {!!subEje && !esCorr && <Pill text={`sub-eje ${subEje.n}/${subEje.total} · sesión ${subEje.instancia}/${subEje.de}`} color={Colors.teal} />}
          {/* v6.10i: el orden del mini-sim en F1 («1/5»), como el título de su guía; sim_n (= dia) sigue siendo la clave de la nota */}
          {!!receta && <Pill text={`mini-sim ${(() => { const o = miniSimOrdenF1(plan.days, today); return o ? `${o.n}/${o.de}` : `#${receta.simN}`; })()} · /25`} color={Colors.gold} />}
          {metrics?.qx_pct != null && <Pill text={`QX ${metrics.qx_pct}%`} color={Colors.blue} />}
          {diasAExamenDe(metrics) != null && <Pill text={`examen ${diasAExamenDe(metrics)}d`} color={Colors.muted} />}
          <TouchableOpacity activeOpacity={0.8}
            onPress={() => Linking.openURL(obsHref).catch(() => {})}
            style={{ borderWidth: 1, borderColor: Colors.purple + '99', backgroundColor: Colors.purple + '1F', borderRadius: 999, paddingVertical: 2, paddingHorizontal: 10 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: Colors.purple }}>◆ Obsidian</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.8}
            onPress={() => Linking.openURL(ANKIWEB).catch(() => {})}
            style={{ borderWidth: 1, borderColor: Colors.teal + '99', backgroundColor: Colors.teal + '1F', borderRadius: 999, paddingVertical: 2, paddingHorizontal: 10 }}>
            {/* v7.02e (revisión 2): el día de CORRECCIÓN, sin el mazo del banco de la fila (pasó a F2): «Anki» a secas (mismo enlace) */}
            <Text style={{ fontSize: 11, fontWeight: '800', color: Colors.teal }}>◈ {esCorr ? 'Anki' : (() => { const m = encapsMatch(today.subtema || tema, today.codigo || undefined); return m ? `Anki · ${m.id.slice(0, 2)}` : 'Anki'; })()}</Text>
          </TouchableOpacity>
        </View>
        {!!today.nts && !esMant && <Text style={styles.ntsLine}>▪ NTS Tier-1: {today.nts}</Text>}
        {!!today.temas_secundarios?.length && !receta && !prePlan && !esCorr && (
          <Text style={styles.secLine}>
            {esMant ? '▶ Secundario de cola larga (4-5Q dentro de la hora): ' : '+ Tema liviano extra: '}
            {today.temas_secundarios.map(s => `${s.codigo} ${subtemaCiego(s.subtema)}${(s as { q?: string }).q && (s as { q?: string }).q !== 'incluido' ? ` (${(s as { q?: string }).q})` : ''}`).join(' · ')}
          </Text>
        )}
        {/* Viernes de MANTENIMIENTO: receta fija del mini-sim (vector v3) + 2 códigos de cola larga */}
        {!!receta && (
          <View style={styles.recetaBox}>
            <Text style={styles.recetaTitle}>▲ RECETA DEL MINI-SIM · 25Q · {receta.segPorQ}s/Q · ≥{receta.umbral}/25</Text>
            <View style={styles.recetaRow}>
              {['II', 'I', 'V', 'III', 'IV'].map(a => (
                <View key={a} style={styles.recetaCell}>
                  <Text style={[styles.recetaN, NUM]}>{receta.receta[a] ?? '–'}</Text>
                  <Text style={styles.recetaA}>{a}</Text>
                </View>
              ))}
              <View style={[styles.recetaCell, { flex: 1.6 }]}>
                <Text style={[styles.recetaN, NUM, { color: Colors.teal }]}>{receta.vinetaPct}%</Text>
                <Text style={styles.recetaA}>viñeta</Text>
              </View>
              <View style={[styles.recetaCell, { flex: 1.6 }]}>
                <Text style={[styles.recetaN, NUM, { color: Colors.coral }]}>≥{receta.criticosMin}</Text>
                <Text style={styles.recetaA}>críticos</Text>
              </View>
              <View style={[styles.recetaCell, { flex: 1.6 }]}>
                <Text style={[styles.recetaN, NUM, { color: Colors.brass }]}>≥{receta.fallosPreviosMin}</Text>
                <Text style={styles.recetaA}>fallos prev.</Text>
              </View>
            </View>
            <Text style={styles.recetaLine}>
              Cola larga del mini-sim ({receta.colaLargaQ}Q): {(today.temas_secundarios || []).map(s => `${s.codigo} ${subtemaCiego(s.subtema)}`).join(' · ') || receta.colaLarga.join(' + ')}
            </Text>
            {/* v6.10l (auditoría c15 · diffs #33): ▲ SIM solo guarda la nota; la RONDA entra al registro por UNA vía: --registrar <JSON> --append en el PC (con las 25
                preguntas, preferida) o este CIERRE + --pull antes del cierre semanal (gen_encaps_semana.js). Antes: «también vale ▲ SIM», como si fueran equivalentes */}
            <Text style={styles.recetaHint}>{String(today.fecha).slice(0, 10) >= '2026-12-14' && ses?.principal ? 'Al terminar: nota /25 en ▲ SIM (solo guarda la nota) y la RONDA solo por PC: «Descargar .json» del runner (queda en Descargas) → avisa en el chat ENCAPS; el --registrar lo corro yo (guarda las 25 preguntas; el CIERRE mini_sim no).' : 'Al terminar: nota /25 en ▲ SIM (solo guarda la nota) y la RONDA por UNA vía: en el PC, «Descargar .json» del runner → node DATA/_scripts/gen_encaps_minisim.js --registrar <JSON> --append (preferida: guarda las 25 preguntas); o el CIERRE DE SESIÓN tipo mini_sim al final de la cola (nota /25 → study_sim_scores + % ciego → study_progress) y, en el PC, node DATA/_scripts/gen_encaps_semana.js --pull antes del cierre semanal.'} Alerta: &lt;{receta.alerta}/25 dos mini-sims seguidos → re-ponderar la semana siguiente.</Text>
          </View>
        )}
        {/* Lun-jue de MANTENIMIENTO: el sub-eje concreto de esta sesión (para no repetir POI/PEI/FODA 11 veces) */}
        {!!subEje && !esCorr && (
          <Text style={styles.subEjeLine}>◈ Sub-eje de hoy ({subEje.n}/{subEje.total}): {subtemaCiego(subEje.label)}</Text>
        )}
        {/* v6.00: CARRIL B 16:15-17:15 (sus ítems van en la checklist con claves D{dia}:b_*; cierre tipo «Carril B 16:15»)
            v6.01: reposición con pendiente F1 (fila de la F1 v6.00 que no cupo tras el corrimiento) → se pinta como banqueo «REPOSICIÓN F1»;
            si el pendiente es un mini-sim (v6.02: lun 22-feb = dia 88 y mar 2-mar = dia 94 · v6.01: dia 93) → MINI-SIMULACRO 25Q a las 16:15 con su receta y su corrección (cierre tipo mini_sim)
            v6.02: 8 pendientes F1 (3 de la F1 v6.00 + 5 de la F1 v6.01) en los 8 primeros días de reposición (17-feb → 2-mar) */}
        {!!carrilB && (
          <Text style={styles.subEjeLine}>
            ◈ 16:15 CARRIL B · {carrilB.tipo === 'mini_sim'
              ? `REPOSICIÓN F1 · 🔥 MINI-SIMULACRO 25Q · cola larga ${carrilB.colaLarga.join(' + ')}${carrilB.diaMant ? ' (sesión de F1 que no cupo → se REPONE hoy)' : ''}${recetaCB ? ` · receta ${miniSimRecetaTexto(recetaCB)} · 16:15-16:45 mini-sim + 16:45-17:15 corrección → CIERRE tipo mini_sim (nota /25 → study_sim_scores sim_n = ${recetaCB.simN})` : ''}`
              : carrilB.tipo === 'banqueo1h'
              ? carrilB.reposicionF1
                ? `REPOSICIÓN F1 · ${carrilB.codigo || ''} ${subtemaCiego(carrilB.subtema)}${carrilB.diaMant ? ' (sesión de F1 que no cupo)' : ''}`
                : `${carrilB.codigo || ''} ${subtemaCiego(carrilB.subtema)}`
              : CARRIL_B_REPOSICION_LABEL}
          </Text>
        )}
        {!!absorbido && (
          <Text style={styles.secLine}>
            ▲ Mini-sim del viernes (fila mant. {absorbido.diaMant ?? '—'}) ABSORBIDO por el {today.tipo === 'pretest' ? 'PRE-TEST' : 'SIM 100Q'} de hoy: no se hace; 16:15 libre.{absorbido.receta ? ` Receta guardada: ${miniSimRecetaTexto(absorbido.receta)}` : ''}
          </Text>
        )}
        {/* v6.06: CARRIL SÁBADO (pendiente F1 que ya no cabía en el lun-jue del carril B) — viaja en la fila de este viernes; ítems D{dia}:s_* */}
        {!!carrilSab && (
          <Text style={styles.subEjeLine}>
            ◈ SÁB {fechaCorta(carrilSab.fecha).replace(/-\d{4}$/, '')} {carrilSab.ini}-{carrilSab.fin} · CARRIL SÁBADO · REPOSICIÓN F1 · {carrilSab.cb.tipo === 'mini_sim'
              ? `🔥 MINI-SIMULACRO 25Q · cola larga ${carrilSab.cb.colaLarga.join(' + ')} · nota /25 → study_sim_scores sim_n = ${carrilSab.simN ?? today.dia}`
              : `${carrilSab.cb.codigo || ''} ${subtemaCiego(carrilSab.cb.subtema)}`}{carrilSab.cb.diaMant ? ' (sesión de F1 que no cupo en la F1 ni en el carril B lun-jue)' : ''}
          </Text>
        )}
        {!!today.primer_finde_estudio && (
          <Text style={styles.findeStudyLine}>◆ Fin de semana de ESTUDIO (aún no hay examen — tu 1er examen es el 2º finde)</Text>
        )}
      </View>

      {/* v6.02c · 🧭 GUÍA DE LA HORA 16:15-17:15: qué · cuánto · cómo, paso a paso con minutos y enlace directo (runner BANCO_PROPIO,
          material del Drive, nota Obsidian del código, proyecto de Claude del área); solo si la fila viva cuadra con la guía generada */}
      {!!guia && (
        <View style={{ marginBottom: Spacing.section }}>
          <Text style={styles.groupHdr}>🧭 GUÍA DE LA HORA · {guia.franja}</Text>
          <GuiaBloqueCard g={reemplazosCorrida(guia, fPlanHoy)} color={Colors.teal} ahora={esHoyLima && ahoraMin >= 16 * 60 + 15 && ahoraMin < 17 * 60 + 15} />
          {ses?.tipo === 'pretest' && (
            // v6.10o (auditoría c17 · dias-clave #1): el registro de hoy son 2 JSON, el del pre-test y el de la eval anclada (si no, sus fallos no cuentan como calientes)
            <Text style={styles.groupHint}>Hoy el registro son 2 JSON, el del pre-test y el de la eval (que se corrige después del pre-test): «Descargar .json» en cada runner → node DATA/_scripts/gen_encaps_minisim.js --registrar &lt;export.json&gt; --append, una vez por JSON. El formulario CIERRE DE SESIÓN de abajo guardaría el pre-test como una ronda MIX: no lo uses hoy.</Text>
          )}
          {esCorr && (
            // v7.02e (stopgap): el registro de la corrección son los JSON de los runners que corrige + el de la eval de las 16:15 (encapsGuia › corrige + eval), al chat ENCAPS
            <Text style={styles.groupHint}>Hoy el registro son {corrJson.length ? `los ${corrJson.length} JSON (${corrJson.join(' → ')})` : 'los JSON de los runners que corriges y el de la eval'} por PC: «Descargar .json» en cada runner (queda en Descargas) → avisa en el chat ENCAPS; el --registrar lo corro yo, uno por JSON. No el formulario CIERRE DE SESIÓN: guardaría los pre-tests como un «banco del día»{today.codigo ? ` ${today.codigo}` : ''} que hoy no hay (pasó a F2); por eso hoy no sale abajo.</Text>
          )}
        </View>
      )}

      {/* Cobertura del tema: cuántos videos mirar + vueltas + gaps (barrido de compendios)
          v6.09: en MANTENIMIENTO (1 h) es el mapa COMPLETO del tema a lo largo del plan, no la tarea de hoy → plegado bajo «REFERENCIA DEL TEMA» */}
      {esMant ? (
        <View style={{ marginBottom: Spacing.section }}>
          <TouchableOpacity onPress={() => setRefOpen(!refOpen)} activeOpacity={0.7}>
            {/* v7.02e (revisión 2): el día de CORRECCIÓN el tema de la fila es el del banco que pasó a F2 → se dice (sigue plegada) */}
            <Text style={styles.groupHdr}>{refOpen ? '▾' : '▸'} 📚 REFERENCIA DEL TEMA · {[today.codigo, ...(today.temas_secundarios || []).map((s) => s.codigo)].filter(Boolean).join(' · ')} · {esCorr ? '(banco movido a F2: no es tarea de hoy)' : 'no es tarea de hoy'}</Text>
          </TouchableOpacity>
          <Text style={styles.groupHint}>
            Hoy el ENCAPS de esta pantalla es SOLO la guía de la hora de arriba ({guia?.franja || '16:15–17:15'}, 60′). Lo de aquí es el mapa completo del tema
            (todos sus vídeos, normas y vueltas a lo largo del plan): la teoría va en las MAÑANAS ENCAPS (lun · mié · vie, en el Home) y en la intensiva de enero.
          </Text>
          {refOpen && (
            <>
              {!!today.codigo && <CoberturaCard codigo={today.codigo} />}
              {today.temas_secundarios?.map((s) => (s.codigo ? <CoberturaCard key={`cob-${s.codigo}`} codigo={s.codigo} /> : null))}
              {!!today.nts && (
                <View style={styles.refBox}>
                  <Text style={styles.refTitle}>▪ NTS Tier-1 del tema (referencia)</Text>
                  <Text style={styles.refBody}>{today.nts}</Text>
                  <Text style={styles.refWhere}>Dónde: Theomed → carpeta “NORMAS TÉCNICAS” + Material Drive</Text>
                </View>
              )}
            </>
          )}
        </View>
      ) : (
        <>
          {!!today.codigo && <CoberturaCard codigo={today.codigo} />}
          {today.temas_secundarios?.map((s) => (s.codigo ? <CoberturaCard key={`cob-${s.codigo}`} codigo={s.codigo} /> : null))}
        </>
      )}

      {/* Progreso de hoy — checklist de misión */}
      <View style={styles.progressCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
          <Text style={styles.progressLabel}>CHECKLIST DE MISIÓN · HOY</Text>
          <Text style={[styles.progressValue, NUM, { color: pct >= 80 ? Colors.green : pct > 0 ? Colors.gold : Colors.muted }]}>
            {doneToday}/{totalToday} · {pct}%
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: pct >= 80 ? Colors.green : Colors.gold }]} />
        </View>
        {/* v6.06 (fix): el carril SÁBADO (ítems s_*) lleva su contador aparte; el viernes no cuenta en el total, el sábado sí */}
        {!!carrilSab && totalSab > 0 && (
          <Text style={styles.groupHint}>
            ◈ Carril SÁBADO {fechaCorta(carrilSab.fecha).replace(/-\d{4}$/, '')} {carrilSab.ini}–{carrilSab.fin}: {doneSab}/{totalSab} · {sabEsHoy ? 'incluido en el total de hoy' : 'aparte: no cuenta en el total de este día'}
          </Text>
        )}
      </View>

      {/* Radar de repasos espaciados (Retrieval Radar) — vueltas por prioridad */}
      {repasos.length > 0 ? (
        <View style={styles.repasoBox}>
          <Text style={styles.repasoTitle}>◎ RADAR DE REPASOS ({repasos.length})</Text>
          <Text style={styles.repasoHint}>Bloque 07:15 — Anki + mapa en blanco (free recall). Tocá para marcar la vuelta hecha.</Text>
          <RetrievalRadarLegend />
          {repasos.map(r => {
            const key = repasoKey(r.codigo, r.vuelta);
            const done = !!checks[key];
            const vh = vueltasHechasDe(r.codigo, r.prioridad, r.focusDia, dia, checks);
            return (
              <TouchableOpacity key={r.codigo} style={styles.repasoRow} onPress={() => toggleCheck(key, !done)} activeOpacity={0.7}>
                <Text style={[styles.repasoCheck, done && styles.repasoCheckOn]}>{done ? '☑' : '☐'}</Text>
                <Text style={[styles.repasoVuelta, NUM]}>{vueltaLabel(r.vuelta)}/{r.totalVueltas}</Text>
                <Text style={styles.repasoTema} numberOfLines={1}>{r.codigo} {subtemaCiego(r.subtema)}</Text>
                <Text style={[styles.repasoAgo, NUM]}>✓{vh.hechas}/{vh.total} · {r.delta}d</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <Text style={styles.repasoEmpty}>◎ Sin repasos espaciados hoy (D{dia}). Los temas vistos reaparecen a D+1/3/7/14/28…</Text>
      )}

      {/* Aclaración tema vs cola */}
      {todayItems.some(i => i.kind === 'video' && !esClaveSabado(i.key)) && (
        <>
          <Text style={styles.groupHdr}>▸ COLA QX DE HOY</Text>
          <Text style={styles.groupHint}>
            Videos que QX ya liberó, en orden de prioridad (no todos son del tema de hoy: cada video
            pertenece a su propio tema/día-foco). El “tema de hoy” para crear APEX es <Text style={{ color: Colors.gold, fontWeight: '700' }}>{tema}</Text>.
          </Text>
          {todayItems.filter(i => i.kind === 'video' && !esClaveSabado(i.key)).map(it => (
            <CheckRow key={it.key} item={it} checked={!!checks[it.key]} onToggle={v => toggleCheck(it.key, v)} todayDia={dia} />
          ))}
        </>
      )}

      {todayItems.some(i => i.kind !== 'video' && !esClaveSabado(i.key)) && (
        <>
          <Text style={styles.groupHdr}>◆ MATERIAL DEL TEMA + PRÁCTICA</Text>
          {todayItems.filter(i => i.kind !== 'video' && !esClaveSabado(i.key)).map(it => (
            <CheckRow key={it.key} item={it} checked={!!checks[it.key]} onToggle={v => toggleCheck(it.key, v)} todayDia={dia} />
          ))}
        </>
      )}

      {/* v6.06 (fix): CARRIL SÁBADO (fila del viernes host, ítems D{dia}:s_*) — grupo propio con su guía de la hora; su contador va aparte */}
      {!!carrilSab && (todayItems.some(i => esClaveSabado(i.key)) || !!guiaSab) && (
        <>
          <Text style={styles.groupHdr}>◈ CARRIL SÁBADO · {fechaCorta(carrilSab.fecha).replace(/-\d{4}$/, '')} {carrilSab.ini}–{carrilSab.fin} · REPOSICIÓN F1 · {doneSab}/{totalSab}</Text>
          {!!guiaSab && (
            <View style={{ marginBottom: Spacing.sm }}>
              <Text style={styles.groupHint}>🧭 GUÍA DEL CARRIL SÁBADO · {guiaSab.franja}</Text>
              <GuiaBloqueCard g={reemplazosCorrida(guiaSab, carrilSab.fecha)} color={Colors.teal} ahora={sabEsHoy && ahoraMin >= hhmmMin(carrilSab.ini) && ahoraMin < hhmmMin(carrilSab.fin)} />
            </View>
          )}
          {todayItems.filter(i => esClaveSabado(i.key)).map(it => (
            <CheckRow key={it.key} item={it} checked={!!checks[it.key]} onToggle={v => toggleCheck(it.key, v)} todayDia={dia} />
          ))}
        </>
      )}

      {/* CIERRE DE SESIÓN al final de la cola (MANTENIMIENTO): % ciego real → study_progress (+ study_sim_scores el viernes) */}
      {/* v6.00: también en INTENSIVO (cierre del loop / SIM y, con el chip «Carril B 16:15», el del carril B → APP_CARRIL_B_…) */}
      {(esMant || today.modo === 'INTENSIVO') && !esCorr && !soloPc && <CierreSesionCard plan={plan} />}
      {soloPc && (
        <>
          <Text style={styles.groupHint}>{(sesionGuiaDe(today) as { tipo?: string } | null)?.tipo === 'minisim' ? '◈ CIERRE DE SESIÓN: hoy no se usa. La ronda del mini-sim, solo por PC: «Descargar .json» del runner (queda en Descargas) → avisa en el chat ENCAPS; el --registrar lo corro yo (ver «📊 Corrección + registro» arriba). El CIERRE mini_sim no guarda las 25 preguntas; la nota /25, en ▲ SIM.' : '◈ CIERRE DE SESIÓN: hoy no se usa. Lo que tiene runner se registra solo por PC: «Descargar .json» (queda en Descargas) → avisa en el chat ENCAPS; el --registrar lo corro yo (qué JSON, el 📝 REGISTRO de arriba). Este formulario no trae las preguntas ni separa el REPASO de cifras (lo contaría como ciego).'} Abajo, si los hay, solo sincronizar o exportar los cierres ya guardados.</Text>
          <CierreSesionCard plan={plan} soloSync motivo={(sesionGuiaDe(today) as { tipo?: string } | null)?.tipo === 'minisim' ? 'mini-sim con runner: la ronda es su JSON, por el chat ENCAPS; la nota /25, en ▲ SIM' : 'banco con runner: el registro es su JSON, por el chat ENCAPS'} />
        </>
      )}
      {/* v7.02e (stopgap): el día de CORRECCIÓN de los pre-tests de arranque no hay CIERRE (lo prellenaba como banco_dia del código de la fila, un banco que pasó a F2) */}
      {/* v7.02e (revisión 2): …pero «⟳ Sincronizar N pendientes» y «⎘ exportar todos» solo existen en esa tarjeta → en modo soloSync (sin formulario; nada si no hay cierres) */}
      {esCorr && (
        <>
          <Text style={styles.groupHint}>◈ CIERRE DE SESIÓN: hoy no se usa (corrección de los pre-tests de arranque; el banco{today.codigo ? ` ${today.codigo}` : ' del día'} pasó a F2). El registro de hoy son {corrJson.length ? `los ${corrJson.length} JSON` : 'los JSON de los runners'} por PC: «Descargar .json» (queda en Descargas) → avisa en el chat ENCAPS; el --registrar lo corro yo. No este formulario. Abajo, si los hay, solo sincronizar o exportar los cierres ya guardados.</Text>
          <CierreSesionCard plan={plan} soloSync />
        </>
      )}

      {/* NTS Tier-1 — qué normas y dónde estudiarlas (v6.09: en MANTENIMIENTO va dentro de «REFERENCIA DEL TEMA», plegada) */}
      {!!today.nts && !esMant && (
        <View style={styles.refBox}>
          <Text style={styles.refTitle}>▪ NTS Tier-1 (normas técnicas)</Text>
          <Text style={styles.refBody}>{today.nts}</Text>
          <Text style={styles.refWhere}>Dónde: Theomed → carpeta “NORMAS TÉCNICAS” + Material Drive ↓</Text>
        </View>
      )}

      {/* (Las fichas QX MINSA + carpetas Theomed + acceso por área + material Drive son ahora ítems
          chequeables con HORA y ◆ Obs dentro de "Material del tema + práctica" — ver itemsForDay) */}
    </View>
  );
}

function CheckRow({ item, checked, onToggle, todayDia }: { item: PlanItem; checked: boolean; onToggle: (v: boolean) => void; todayDia?: number }) {
  const m = item.kind === 'video' ? estadoMeta(item.estado) : null;
  const ownTheme = item.kind === 'video' && item.focusDia != null && item.focusDia === todayDia;
  const accent = KIND_ACCENT[item.kind] ?? Colors.blue;
  const { hovered, hoverProps } = useHover();
  return (
    <View
      style={[
        styles.checkRow,
        { borderLeftColor: checked ? Colors.green : accent },
        checked && styles.checkRowDone,
        webTransition,
        hovered && Platform.OS === 'web' ? ({ backgroundColor: Colors.surfaceContainer, borderColor: Hairline.medium, transform: [{ translateX: 2 }] } as any) : null,
      ]}
      {...hoverProps}
    >
      <TouchableOpacity onPress={() => onToggle(!checked)} style={styles.checkTouch} activeOpacity={0.7}>
        <View style={[styles.checkbox, webTransition, checked && styles.checkboxOn]}>
          {checked && <Text style={styles.checkMark}>✓</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.checkLabel, checked && styles.checkLabelDone]} numberOfLines={2}>
            {KIND_ICON[item.kind]} {item.label}
          </Text>
          <View style={styles.checkSubRow}>
            {!!item.hora && <Text style={[styles.horaTag, NUM]}>◷ {item.hora}</Text>}
            {!!item.source && <Text style={styles.srcTag}>{item.source}</Text>}
            {!!item.detail && <Text style={styles.checkDetail} numberOfLines={1}>{item.detail}</Text>}
            {m && <Text style={[styles.estadoBadge, { color: m.color, backgroundColor: m.color + '22' }]}>{m.label}</Text>}
            {item.kind === 'video' && item.code && (
              <Text style={[styles.themeTag, ownTheme ? styles.themeTagOwn : styles.themeTagOther]}>
                {ownTheme ? '★ tema de hoy' : `tema propio: D${item.focusDia ?? '?'}`}
              </Text>
            )}
            {item.kind === 'video' && <Text style={styles.vueltaTag}>1ª vuelta</Text>}
          </View>
          {/* Bloqueado en QX → dónde estudiarlo hoy */}
          {item.kind === 'video' && item.locked && !item.url && (
            <View>
              <Text style={styles.lockHint}>
                ⊘ QX libera {item.unlock ? item.unlock.slice(5) : 'pronto'} → hoy: Theomed equivalente
              </Text>
              {!!item.fallbackUrl && (
                <TouchableOpacity onPress={() => Linking.openURL(item.fallbackUrl as string).catch(() => {})} activeOpacity={0.7}>
                  <Text style={styles.fallbackLink}>{item.fallbackLabel || 'Drive 2026-1'} ↗</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
      <View style={styles.linkCol}>
        {item.url ? (
          <TouchableOpacity onPress={() => Linking.openURL(item.url as string).catch(() => {})} style={styles.openBtn}>
            <Text style={styles.openBtnText}>{item.kind === 'video' ? '▶ ver' : 'abrir ↗'}</Text>
          </TouchableOpacity>
        ) : null}
        {!!item.slides && (
          <TouchableOpacity onPress={() => Linking.openURL(item.slides as string).catch(() => {})} style={[styles.openBtn, styles.pdfBtn]}>
            <Text style={[styles.openBtnText, { color: Colors.blue }]}>PDF</Text>
          </TouchableOpacity>
        )}
        {(item.kind === 'video' || item.kind === 'theomed' || item.kind === 'material') && (
          <TouchableOpacity
            onPress={() => Linking.openURL(encapsObsByTitle(item.label, item.code)).catch(() => {})}
            style={[styles.openBtn, { borderColor: Colors.purple + '66', backgroundColor: Colors.purple + '14' }]}>
            <Text style={[styles.openBtnText, { color: Colors.purple }]}>◆ Obs</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ─── Camino a 17/20 ───
function MetaView({ metrics, simScores, simDays, miniSims, ciego, tendencia, porCodigo, calientes, hayDatos }: {
  metrics: StudyMetrics | null;
  simScores: Record<number, { nota?: number | null }>;
  simDays: StudyScheduleDay[];
  miniSims: MiniSimPunto[];
  ciego: CiegoSemana[];
  tendencia: TendenciaCiego;
  porCodigo: CiegoCodigo[];
  calientes: TemaCaliente[];
  hayDatos: boolean;
}) {
  const prom = metrics?.prom_sim ?? null;
  const notas = Object.values(simScores).map(s => s.nota).filter((n): n is number => n != null);

  const stats: { label: string; value: string; color: string }[] = [
    { label: 'QX vistos', value: metrics?.qx_pct != null ? `${metrics.qx_pct}%` : 's/d', color: Colors.blue },
    { label: 'Cobertura plan', value: metrics?.cobertura_pct != null ? `${metrics.cobertura_pct}%` : 's/d', color: Colors.blue },
    { label: 'Ritmo', value: metrics?.ritmo_min_dia != null ? `${metrics.ritmo_min_dia}min` : 's/d', color: Colors.gold },
    { label: 'Accionable', value: metrics?.accionable_videos != null ? `${metrics.accionable_videos} vids` : 's/d', color: Colors.green },
    { label: 'Examen en', value: diasAExamenDe(metrics) != null ? `${diasAExamenDe(metrics)}d` : 's/d', color: Colors.gold },
    { label: 'Pendiente', value: metrics?.pendiente_h != null ? `${metrics.pendiente_h}h` : 's/d', color: Colors.muted },
  ];

  return (
    <View>
      {/* Altímetro Go/No-Go >17/20 (instrumento de cabina) */}
      <View style={styles.metaCard}>
        <GoNoGoAltimeter promSim={prom} notasCount={notas.length} />
      </View>

      {/* Serie de mini-sims de viernes (/25 vs 18/25) + % ciego semanal (study_progress vs 85%) */}
      {miniSims.length > 0 && <MiniSimTrend serie={miniSims} />}
      <CiegoSemanalStrip semanas={ciego} tendencia={tendencia} porCodigo={porCodigo} />
      <TemasCalientesStrip calientes={calientes} hayDatos={hayDatos} />

      {/* Telemetría de rentabilidad por área (Bloomberg strip) + tickers críticos */}
      <RentabilidadStrip />

      {/* KPIs — numerales tabulares */}
      <View style={styles.statGrid}>
        {stats.map(s => (
          <View key={s.label} style={styles.statCell}>
            <Text style={[styles.statValue, NUM, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionSub}>{simDays.reduce((n, d) => n + (Array.isArray((d.extra as any)?.sims) ? (d.extra as any).sims.length : 1), 0)} simulacros programados · cargá las notas en la pestaña ▲ Sim.</Text>
    </View>
  );
}

// ─── Simulacros ───
function SimView({ plan }: { plan: ReturnType<typeof useEncapsPlan> }) {
  const { simDays, simScores, saveSim } = plan;
  // v6.00: fecha del examen e intensiva leídas de study_metrics.extra (exam_date / examen_target / intensiva), no escritas a mano
  const exFecha = examDateDe(plan.metrics), exProv = examenProvisionalDe(plan.metrics), exRendido = examenRendidoDe(plan.metrics), intM = intensivaMetaDe(plan.metrics);
  if (simDays.length === 0) return <Text style={styles.empty}>Sin simulacros en el cronograma.</Text>;
  // Cada día-sim agrupa 2-9 sub-simulacros REALES en extra.sims (n global 1..35, fuente QX/Theomed).
  // Iteramos las sub-sims (no los días) para que Joseph pueda cargar la nota de los 35, no solo de 10.
  // v6.5 (05-sep): los viernes de MANTENIMIENTO (tipo='mini_sim') entran como sims con escala /25 y sim_n = dia,
  // así la nota se guarda en study_sim_scores y el Cockpit la grafica contra 18/25.
  const rows = simDays.flatMap(d => {
    const arr = Array.isArray((d.extra as any)?.sims) ? (d.extra as any).sims as any[] : null;
    if (arr && arr.length) {
      return arr.map((ss: any) => ({ d, simN: ss.n as number, clave: ss.fuente || ss.label || `Sim ${ss.n}`, duracion: ss.duracion as string | undefined, url: ss.url as string | undefined, escala: 20 as 20 | 25 | 100 }));
    }
    if (d.tipo === 'mini_sim') {
      const rec = miniSimRecetaDe(d);
      const semana = simDays.filter(x => x.tipo === 'mini_sim' && x.dia <= d.dia).length;
      return [{
        d, simN: rec?.simN ?? d.dia,
        clave: `Mini-sim #${semana} · 25Q · cola larga ${rec ? rec.colaLarga.join(' + ') : ''}${esMiniSimRepuesto(d) ? ((d.extra as any)?.carril_sabado ? ' · REPOSICIÓN F1 (carril SÁBADO)' : (d.extra as any)?.carril_domingo ? ' · REPOSICIÓN F1 (carril DOMINGO)' : ' · REPOSICIÓN F1 (carril B 16:15)') : ''}`, // v6.01: mini-sim F1 repuesto · v6.06: o en el carril SÁBADO
        duracion: rec ? `${rec.segPorQ}s/Q · II ${rec.receta.II} I ${rec.receta.I} V ${rec.receta.V} III ${rec.receta.III} IV ${rec.receta.IV}` : '72s/Q',
        url: undefined as string | undefined, escala: 25 as 20 | 25 | 100,
      }];
    }
    // v5.14 (19-sep): FASE INTENSIVA (modo='INTENSIVO'): pretest / sim100 / dress_rehearsal → escala /100, sim_n = dia.
    const si = simIntensivoDe(d);
    if (si) {
      return [{
        d, simN: si.simN,
        clave: `${si.tipo === 'pretest' ? 'PRE-TEST 2026-II' : si.tipo === 'dress_rehearsal' ? 'DRESS REHEARSAL (D-2)' : 'SIMULACRO'} · ${si.label}`,
        duracion: `${si.n}Q · ${si.segPorQ}s/Q · umbral ≥${si.umbral} · alerta <${si.alerta}${si.clave ? ` · clave ${si.clave}` : ''}`,
        url: si.url, escala: 100 as 20 | 25 | 100, umbral: si.umbral, alerta: si.alerta,
      }];
    }
    if (!d.simulacro) return [];
    const s = d.simulacro;
    const simN = s.simulacro_n ?? d.dia;
    return [{ d, simN, clave: s.clave || s.label || `Sim ${simN}`, duracion: s.duracion, url: s.theomed_bank?.url, escala: 20 as 20 | 25 | 100 }];
  });
  const conNota = rows.filter(r => simScores[r.simN]?.nota != null).length;
  const nMini = rows.filter(r => r.escala === 25).length;
  const nCien = rows.filter(r => r.escala === 100).length;   // v5.14: sims /100 de la fase intensiva
  return (
    <View>
      <View style={styles.simHeaderBox}>
        <Text style={styles.simHeaderTitle}>▲ MODO SIMULACRO · {rows.length} sims{nMini ? ` (${nMini} mini-sims /25)` : ''}{nCien ? ` (${nCien} sims /100 intensiva)` : ''} · {conNota} con nota · meta ≥17/20</Text>
        <Text style={styles.simHeaderHint}>
          Régimen mantenimiento 2027-I: mini-simulacro de 25Q mixtas CADA SEMANA 16:15 ({ENCAPS_MINISIM_META.segPorQ}s/Q, receta v3 II {ENCAPS_MINISIM_META.receta.II} · I {ENCAPS_MINISIM_META.receta.I} · V {ENCAPS_MINISIM_META.receta.V} · III {ENCAPS_MINISIM_META.receta.III} · IV {ENCAPS_MINISIM_META.receta.IV}). Primer mini-sim: {simDays[0]?.fecha ? fechaRealDe(String(simDays[0].fecha).slice(0, 10), 'encaps').slice(5) : '—'}{/* v6.02d: fecha real visible (semana corrida) */}; examen ENCAPS 2027-I {exFecha ? fechaCorta(exFecha) : 'por confirmar'}{exProv ? ' PROVISIONAL' : ''}{exRendido ? ' · examen rendido' : ''}{intM.desde ? ` (fase intensiva ${fechaCorta(intM.desde)} → ${fechaCorta(intM.hasta)}: viernes = SIM 100Q, el mini-sim queda absorbido)` : ''}.
          Cargá la nota /25 al terminar cada uno (se guarda en study_sim_scores con sim_n = día y alimenta el gráfico de «17/20»). Umbral ≥{ENCAPS_MINISIM_META.umbral}/25 · alerta &lt;{ENCAPS_MINISIM_META.alerta}/25 dos mini-sims seguidos.
        </Text>
      </View>
      {rows.map(r => (
        <SimRow
          key={`${r.d.dia}:${r.simN}`}
          dia={r.d.dia}
          weekday={r.d.weekday}
          fecha={r.d.fecha}
          clave={r.clave}
          duracion={r.duracion}
          url={r.url}
          escala={r.escala}
          umbral={(r as { umbral?: number }).umbral}
          alerta={(r as { alerta?: number }).alerta}
          nota={simScores[r.simN]?.nota ?? null}
          onSave={(nota) => saveSim(r.simN, nota, r.d.fecha)}
        />
      ))}
    </View>
  );
}

function SimRow({ dia, weekday, fecha, clave, duracion, url, nota, onSave, escala = 20, umbral, alerta }: {
  dia: number; weekday?: string; fecha: string; clave: string; duracion?: string;
  url?: string; nota: number | null; onSave: (nota: number | null) => void; escala?: 20 | 25 | 100;
  umbral?: number; alerta?: number;   // v5.14: solo escala 100 (fase intensiva: umbral 85 / pre-test 70 · alerta 70)
}) {
  const [txt, setTxt] = useState(nota != null ? String(nota) : '');
  const commit = () => {
    const t = txt.trim();
    if (t === '') { onSave(null); return; }
    const n = Number(t.replace(',', '.'));
    if (!isNaN(n)) onSave(Math.max(0, Math.min(escala, n)));
  };
  const zone = escala === 100 ? encapsSim100Zone(nota, umbral, alerta) : escala === 25 ? encapsMiniSimZone(nota) : encapsGoZone(nota);
  const zoneColor = encapsGoColor(zone);
  const passed = zone === 'go';
  const fPlan = String(fecha).slice(0, 10), fReal = fechaRealDe(fPlan, 'encaps'); // v6.02d: fecha real visible (semana corrida)
  const goLabel = escala === 100 ? `✓ ≥${umbral ?? 85}/100` : escala === 25 ? `✓ ≥${ENCAPS_MINISIM_META.umbral}/25` : '✓ GO ≥17';
  const nogoLabel = escala === 100 ? `✕ <${alerta ?? 70} alerta` : escala === 25 ? `✕ <${ENCAPS_MINISIM_META.alerta} alerta` : '✕ NO-GO';
  return (
    <View style={[styles.simCard, { borderLeftColor: nota == null ? Colors.muted : zoneColor }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.simClave}>{clave}</Text>
        <Text style={[styles.simMeta, NUM]}>D{dia} · {wdVisible(fReal, fPlan, weekday)} {fReal.slice(5)}{duracion ? ` · ${duracion}` : ''}</Text>
        {!!url && (
          <TouchableOpacity onPress={() => Linking.openURL(url).catch(() => {})}>
            <Text style={styles.simLink}>banco ↗</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            style={[styles.simInput, NUM]}
            value={txt}
            onChangeText={setTxt}
            onEndEditing={commit}
            onBlur={commit}
            keyboardType="numeric"
            placeholder="–"
            placeholderTextColor={Colors.muted}
            returnKeyType="done"
          />
          <Text style={styles.simSlash}>/{escala}</Text>
        </View>
        {nota != null && (
          <Text style={[styles.simBadge, { color: zoneColor }]}>
            {passed ? goLabel : zone === 'warn' ? '▲ bajo meta' : nogoLabel}
          </Text>
        )}
      </View>
    </View>
  );
}

// ─── 7 días ───
interface TheomedVid { tipo: string; sesion: number; dur?: number; fecha?: string; titulo?: string; vimeo_id?: string }
interface TheomedBloque { bloque: string; section_async?: number; section_live?: number; videos: TheomedVid[] }

function TheomedBlockRow({ b, base }: { b: TheomedBloque; base: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.thBlock}>
      <TouchableOpacity onPress={() => setOpen(o => !o)} activeOpacity={0.7}>
        <Text style={styles.thBlockTitle}>{b.bloque} ({b.videos.length}) {open ? '▾' : '▸'}</Text>
      </TouchableOpacity>
      {open && b.videos.map((v, i) => {
        const sec = v.tipo === 'live' ? b.section_live : b.section_async;
        const url = `${base}${sec}`;
        return (
          <TouchableOpacity key={i} style={styles.thVideoRow} onPress={() => Linking.openURL(url)} activeOpacity={0.7}>
            <Text style={styles.thVideoLabel} numberOfLines={1}>
              ▸ {v.titulo || `${v.tipo === 'live' ? 'En vivo' : 'Async'} S${v.sesion}`}{v.dur ? ` · ${v.dur}min` : ''}{v.fecha ? ` · ${v.fecha.slice(5)}` : ''}
            </Text>
            <Text style={styles.thOpen}>abrir ↗</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// v7.02e (revisión 2): el día de CORRECCIÓN de los pre-tests de arranque (sesión 'correccion' de encapsGuia.ts; el banco de la fila de Supabase pasó a F2), para
//   SEMANA y HORARIO como ya hace HOY: el título de su guía (con reemplazosCorrida y sin el «D{n} · » que la fila ya dice) y los JSON que se registran (los runners
//   que corrige + la eval de las 16:15). null cualquier otro día o si la fila no cuadra con la guía (sesionGuiaDe)
function correccionDe(day: StudyScheduleDay | null | undefined): { titulo: string; json: string[] } | null {
  const ses = sesionGuiaDe(day);
  if (!day || !esCorreccion(ses)) return null;
  const f = String(day.fecha).slice(0, 10);
  const g = guiaEncapsDe(f);
  return {
    titulo: (g ? reemplazosCorrida(g, f).titulo.replace(/^D\d+\s*·\s*/, '') : '') || '🔁 CORRECCIÓN de los pre-tests de arranque',
    json: [...((ses as { corrige?: { f: string }[] }).corrige ?? []).map((r) => r.f), ...(ses.eval ? [ses.eval.f] : [])],
  };
}

function SemView({ days, dia, proximos, metrics, onOpenDay }: { days: StudyScheduleDay[]; dia: number; proximos: ProximoVideo[]; metrics: StudyMetrics | null; onOpenDay: (dia: number) => void }) {
  const next = days.filter(d => d.dia >= dia && d.dia < dia + 7);
  const ex = (metrics?.extra as Record<string, unknown> | undefined) || {};
  const thBloques = (ex.theomed_videos as TheomedBloque[] | undefined) || [];
  const thPend = (ex.theomed_pendientes as { bloque: string; tipo: string; sesion: number; nota?: string }[] | undefined) || [];
  const thBase = (ex.theomed_section_base as string | undefined) || 'https://campus.academiatheomed.com/course/view.php?id=73&section=';
  const thTotal = thBloques.reduce((n, b) => n + (b.videos?.length || 0), 0);
  return (
    <View>
      {next.length === 0 ? (
        <Text style={styles.empty}>Sin próximos días.</Text>
      ) : next.map(d => {
        const isToday = d.dia === dia;
        const corr = correccionDe(d); // v7.02e (revisión 2): día de CORRECCIÓN → su título, sin el sub-eje ni el secundario del banco que pasó a F2
        const tema = corr ? corr.titulo : `${d.codigo || ''} ${subtemaCiego(d.subtema)}`.trim() || (d.extra?.theme as string) || d.tipo || '—';
        const fPlan = String(d.fecha).slice(0, 10), fReal = fechaRealDe(fPlan, 'encaps'); // v6.02d: fecha real visible (semana corrida)
        return (
          <TouchableOpacity key={d.dia} style={[styles.semRow, isToday && styles.semRowToday]}
            onPress={() => onOpenDay(d.dia)} activeOpacity={0.6}>
            <View style={styles.semDayBox}>
              <Text style={[styles.semDayNum, NUM, isToday && { color: Colors.gold }]}>D{d.dia}</Text>
              <Text style={styles.semWeekday}>{wdVisible(fReal, fPlan, d.weekday).slice(0, 3)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.semTema} numberOfLines={1}>{tema}</Text>
              <Text style={[styles.semDetail, NUM]}>
                {fReal.slice(5)}
                {d.n_videos ? ` · ${d.n_videos} vids` : ''}
                {d.simulacro ? ' · ▲ simulacro' : d.tipo === 'mini_sim' ? ' · ▲ mini-sim 25Q' : ''}
                {!corr && (d.extra as Record<string, unknown> | undefined)?.sub_eje_n ? ` · sub-eje ${(d.extra as Record<string, unknown>).sub_eje_n}/${(d.extra as Record<string, unknown>).sub_ejes_total}` : ''}
                {!corr && (d.extra as Record<string, unknown> | undefined)?.secundario ? ` · +${(d.extra as Record<string, unknown>).secundario}` : ''}
                {corr && d.codigo ? ` · banco ${d.codigo} → F2` : ''}
              </Text>
            </View>
            {!!d.prioridad && d.prioridad.includes('CRÍT') && <Text style={styles.semCrit}>CRÍTICA</Text>}
            <Text style={styles.semChevron}>ver ›</Text>
          </TouchableOpacity>
        );
      })}

      {/* Predicción: próximos videos QX a liberar (drip semanal) */}
      {proximos.length > 0 && (
        <View style={styles.proxBox}>
          <Text style={styles.proxTitle}>◷ Próximos videos QX a liberar ({proximos.length})</Text>
          <Text style={styles.proxHint}>QX sube por goteo (semanal); se publican en su fecha. El link aparece al liberarse.</Text>
          {proximos.map((p, i) => (
            <View key={i} style={styles.proxRow}>
              <Text style={[styles.proxFecha, NUM]}>{String(p.unlock).slice(5)}</Text>
              <Text style={styles.proxTema} numberOfLines={1}>{p.code ? `[${p.code}] ` : ''}{p.titulo}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Videos Theomed (sesiones grabadas Vimeo) */}
      {thBloques.length > 0 && (
        <View style={styles.thBox}>
          <Text style={styles.thTitle}>◈ Videos Theomed ({thTotal})</Text>
          <Text style={styles.proxHint}>Sesiones grabadas (Vimeo). Tocá un bloque para ver y abrir en Theomed.</Text>
          {thPend.length > 0 && (
            <Text style={styles.thPend}>◷ Por subir: {thPend[0].bloque} · {thPend[0].tipo} S{thPend[0].sesion} (sube el día después de la clase)</Text>
          )}
          {thBloques.map((b, i) => <TheomedBlockRow key={i} b={b} base={thBase} />)}
        </View>
      )}
    </View>
  );
}

// ─── Horario (bloques del día, leídos de Google Calendar vía sync) ───
function HorarioBlockRow({ b, tema, evalHoy }: { b: HorarioBlock; tema?: string; evalHoy?: EvalAnclada | null }) {
  const [open, setOpen] = useState(!!b.apex); // deep-prime arranca abierto
  const hasDetail = (b.pasos && b.pasos.length > 0) || !!b.fuente;
  return (
    <View style={[styles.horarioRow, b.apex && styles.horarioRowApex]}>
      <TouchableOpacity
        style={{ flexDirection: 'row', flex: 1, alignItems: 'flex-start' }}
        onPress={() => hasDetail && setOpen(o => !o)}
        activeOpacity={hasDetail ? 0.7 : 1}
      >
        <Text style={[styles.horarioHora, NUM, b.apex && { color: Colors.gold }]}>{b.hora}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.horarioTitulo} numberOfLines={2}>
            {fechasRealesEnTexto(b.titulo, 'encaps')}{hasDetail ? (open ? '  ▾' : '  ▸') : ''}
          </Text>
          {b.apex && !!tema && <Text style={styles.horarioTema}>→ HOY: {tema}</Text>}
          {/* Eval anclada del día según la regla real (código de ayer / fallos del mini-sim / arranque) */}
          {!!evalHoy && /^EVAL ANCLADA/i.test(b.titulo) && <Text style={styles.horarioTema}>→ HOY: {evalHoy.bloqueada ? '⛔ ' : ''}{evalHoy.label.replace(/^🎯 /, '')}{evalHoy.bloqueada ? ` · BLOQUEADA hasta registrar ${evalHoy.bloqueada}` : ''}</Text>}
          {!!b.fuente && <Text style={styles.horarioFuente}>▪ {b.fuente.label}</Text>}
          {open && (b.pasos || []).map((p, i) => (
            <View key={i} style={styles.pasoRow}>
              <Text style={styles.pasoT}>{fechasRealesEnTexto(p.t, 'encaps')}</Text>
              <Text style={styles.pasoD}>{fechasRealesEnTexto(p.d, 'encaps')}</Text>
            </View>
          ))}
          {open && !!b.fuente?.url && (
            <TouchableOpacity onPress={() => Linking.openURL(b.fuente!.url as string)} activeOpacity={0.7}>
              <Text style={styles.fuenteLink}>Abrir {b.fuente.label} ↗</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

// v5.20 (6-oct): bloques del Horario en la FASE INTENSIVA, leídos de la fila que siembra gen_encaps_intensivo_2027.js
// (el simulacro va a las 08:00 por defecto: la hora real del examen la fija la convocatoria SERUMS 2027-I).
// v6.00 (6-oct): el SIM / pre-test / dress rehearsal empiezan a extra.sim.hora (07:15 por defecto; 11:00 en SIM #7, #8 y el D-2) y, si la
// fila trae extra.carril_b, se añade el bloque 16:15-17:15 «CARRIL B» (NO va dentro de extra.loop: saldría duplicado).
// v6.00: «dom 14-mar-2027» para los textos que antes llevaban la fecha escrita a mano (mié 10-mar / mar 23-feb → mar 9-mar)
const fechaCorta = (iso: string | null | undefined): string => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '—';
  const d = new Date(`${iso}T12:00:00Z`);
  return `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getUTCDay()]} ${d.getUTCDate()}-${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getUTCMonth()]}-${iso.slice(0, 4)}`;
};
const hhmmMas = (h: string, min: number) => {
  const [a, b] = h.split(':').map(n => parseInt(n, 10) || 0);
  const t = a * 60 + b + min;
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};
function bloquesIntensivo(day: StudyScheduleDay | null | undefined): HorarioBlock[] {
  if (!day) return [];
  // v6.06: el CARRIL SÁBADO (pendiente F1 del sábado siguiente, en la fila de este viernes) va al final, con su fecha y su franja
  const sab = carrilSabadoDe(day);
  const bloqueSab: HorarioBlock[] = sab ? [{
    hora: `SÁB ${sab.ini}-${sab.fin}`,
    titulo: `◈ ${fechaCorta(sab.fecha).replace(/-\d{4}$/, '')} · CARRIL SÁBADO · REPOSICIÓN F1 · ${sab.cb.tipo === 'mini_sim' ? `🔥 MINI-SIMULACRO 25Q · cola larga ${sab.cb.colaLarga.join(' + ')}` : `${sab.cb.codigo || ''} ${subtemaCiego(sab.cb.subtema)}`}`.replace(/\s+/g, ' '),
    pasos: sab.cb.tipo === 'mini_sim'
      ? [{ t: sab.ini, d: 'Mini-simulacro 25Q mixto cronometrado (72 s/Q), modo examen sin pausa' }, { t: hhmmMas(sab.ini, 30), d: `Corrección + CIERRE tipo mini_sim → nota /25 en study_sim_scores (sim_n = ${sab.simN ?? day.dia})` }]
      : [{ t: sab.ini, d: 'Eval 5Q (fallos del SIM 100Q / pre-test del viernes)' }, { t: hhmmMas(sab.ini, 15), d: `Banco ${sab.cb.codigo || ''} 16-20Q ciegas + secundario de cola larga` }, { t: hhmmMas(sab.ini, 55), d: 'Cierre tipo «Carril B 16:15» con la fecha del sábado + 1-3 APEX' }],
  }] : [];
  const base = [...bloquesIntensivoBase(day), ...bloqueSab];
  const cb = carrilBDe(day);
  if (!cb) return base;
  // v6.01: mini-sim F1 repuesto (pendiente_f1 tipo 'mini_sim'; v6.02: lun 22-feb = dia 88 y mar 2-mar = dia 94 · v6.01: dia 93) → bloque de mini-simulacro 25Q + corrección
  const recCB = cb.tipo === 'mini_sim' ? miniSimRecetaDe(pseudoCarrilB(day)) : null;
  const bloqueCB: HorarioBlock = {
    hora: '16:15-17:15',
    titulo: cb.tipo === 'mini_sim'
      ? `◈ CARRIL B · REPOSICIÓN F1 · 🔥 MINI-SIMULACRO 25Q (${recCB?.segPorQ ?? 72} s/Q) · cola larga ${cb.colaLarga.join(' + ')}${cb.diaMant ? ' · sesión de F1 que no cupo' : ''}`
      : cb.tipo === 'banqueo1h'
      ? `◈ CARRIL B · ${cb.reposicionF1 ? 'REPOSICIÓN F1 · ' : ''}${cb.codigo || ''} ${subtemaCiego(cb.subtema)}`.replace(/\s+/g, ' ') // v6.01: + reposición F1
      : `◈ CARRIL B · ${CARRIL_B_REPOSICION_LABEL}`,
    pasos: cb.tipo === 'mini_sim'
      ? [{ t: '16:15', d: `Mini-simulacro 25Q mixto cronometrado, modo examen sin pausa${recCB ? ` · receta ${miniSimRecetaTexto(recCB)}` : ''}` }, { t: '16:45', d: `Corrección (área · tipo de fallo) + CIERRE tipo mini_sim → nota /25 en study_sim_scores (sim_n = ${recCB?.simN ?? day.dia}) + % ciego en study_progress` }]
      : cb.tipo === 'banqueo1h'
      ? [{ t: '16:15', d: 'Eval anclada 5Q (código del carril B de ayer; tras un SIM 100Q, 5Q de sus fallos: el SIM de ayer o, el lunes, el del viernes)' }, { t: '16:30', d: `Banco del día ${cb.codigo || ''} 16-25Q ciegas + secundario de cola larga` }, { t: '17:10', d: 'Cierre tipo «Carril B 16:15» → study_progress' }]
      : [{ t: '16:15', d: cb.regla || CARRIL_B_REPOSICION_REGLA }],
  };
  // en orden de hora: el 16:15 va antes de los bloques que empiezan después (18:00 EVAL)
  const i = base.findIndex(b => b.hora.slice(0, 5) > '16:15');
  return i < 0 ? [...base, bloqueCB] : [...base.slice(0, i), bloqueCB, ...base.slice(i)];
}
function bloquesIntensivoBase(day: StudyScheduleDay): HorarioBlock[] {
  const sim = simIntensivoDe(day);
  if (sim) {
    const dur = Math.round(sim.n * sim.segPorQ / 60);
    const h0 = sim.hora; // v6.00: extra.sim.hora (antes 08:00 fijo)
    const corrTit = `📊 Corrección por código v3 + cierre (umbral ≥${sim.umbral}/100)`;
    // v6.07 (fix 3): SIM de las 11:00 (#6-#10 y dress rehearsal D-2) → la corrección va a la MISMA hora que en el Home; antes h0 + 2 h 15′ =
    //   13:15-14:15, donde el Home tiene SYNAPSE + R↔D. v6.07 (fix rev. e5fd4bd #3/#5): TODO simulacro con la franja de encapsFranjasF2 (= Home =
    //   hora y duración del ítem D{dia}:i_sim_corr): 07:15 (SIM y PRE-TEST) → 09:30-12:00 con sus 2 tramos (corrección + cierre 09:30-11:00 · 2 códigos
    //   peores 11:00-12:00; antes 09:30-10:30) · 11:00 → 16:15-17:15 o, con carril B, 18:00-18:45 · + el CIERRE SEMANAL (ítem D{dia}:i_semana) el día de
    //   SIM que cierra la semana (18:00-18:45, o 18:45-19:00 tras la corrección de las 18:00); antes no salía en el Horario.
    const cb = !!carrilBDe(day);
    const corr = franjaCorrSimDe(h0, cb);
    const semanal = !!day.fecha && /^\d{4}-\d{2}-\d{2}$/.test(day.fecha) && sim.tipo !== 'dress_rehearsal' && ultimoHabilDeSemana(day.fecha) ? franjaCierreSemanalDe(h0, cb) : null;
    return [
      { hora: `${h0}-${hhmmMas(h0, dur)}`, titulo: `🔥 ${sim.label} · ${sim.n}Q · ${sim.segPorQ} s/Q`, apex: true },
      { hora: `${corr.ini}-${corr.fin}`, titulo: sim.tipo === 'dress_rehearsal'
          ? `📊 Corrección del dress rehearsal por código v3 + cierre (umbral ≥${sim.umbral}/100) → hoja de errores que mañana (D-1) solo se lee`
          : `${corrTit} + 2 códigos peores`,
        ...(corr.peoresDesde ? { pasos: [
          { t: corr.ini, d: `Corrección por código v3 y por formato (viñeta / viñeta+cifra / directa / cifra) + CIERRE tipo ${sim.tipo === 'pretest' ? 'pretest' : 'simulacro'} → nota /${sim.n} en study_sim_scores (sim_n = ${sim.simN}) + % ciego en study_progress` },
          { t: corr.peoresDesde, d: `Los 2 códigos peores del ${sim.tipo === 'pretest' ? 'pre-test' : 'SIM'}: banco de esos 2 códigos (16-20Q ciegas, corrección inmediata)` },
        ] } : {}) },
      ...(semanal ? [{ hora: `${semanal.ini}-${semanal.fin}`, titulo: '📈 CIERRE SEMANAL: node DATA/_scripts/gen_encaps_semana.js --pull → node DATA/_scripts/gen_encaps_semana.js --semana (% ciego de la semana por código, temas calientes, alerta de mini-sims)' }] : []), // v6.10t (c19 · #14): las 2 órdenes enteras
    ];
  }
  const loop = loopDe(day);
  if (loop.length) return loop.map(s => ({ hora: `${s.h}-${hhmmMas(s.h, s.min)}`, titulo: s.seg, apex: /DEEP PRIME/i.test(s.seg) }));
  // v6.07 (fix 3): señales y repaso_final desde las 07:15 (el Home pinta su bloque ENCAPS 07:15-12:00) con los ítems de la fila en orden
  //   (encapsPlan.itemsBase: señales 120′ + cierre 15′ · repaso registro 90′ + cifras 30′ + mapas 60′ + cierre 10′); antes desde las 09:00 y, en el
  //   repaso, sin los mapas ni el cierre
  const enSerie = (segs: { min: number; titulo: string; apex?: boolean }[]): HorarioBlock[] => {
    let h = '07:15';
    return segs.map((s) => { const b: HorarioBlock = { hora: `${h}-${hhmmMas(h, s.min)}`, titulo: s.titulo, ...(s.apex ? { apex: true } : {}) }; h = hhmmMas(h, s.min); return b; });
  };
  if (day.tipo === 'senales') return enSerie([
    { min: 120, titulo: `📡 ${day.subtema || 'RE-SCAN DE SEÑALES 2027-I'}`, apex: true },
    { min: 15, titulo: '📝 Cierre: pesos v3 revisados + RM/NTS nuevas → Anki ENCAPS::Cifras' },
  ]);
  // v6.07 (fix rev. e5fd4bd #6): el D-1 (medio día) también en serie desde las 07:15, dentro de su bloque del Home (07:15-12:00; antes 09:00-10:00)
  if (day.tipo === 'medio_dia') return enSerie([
    { min: 30, titulo: '🧠 D-1 · 30 min de cifras (Anki ENCAPS::Cifras + CIFRAS_CRITICAS_2027-I.md)' },
    { min: 30, titulo: '📋 Hoja de errores del dress rehearsal (solo lectura) · logística del examen · dormir 7 h' },
  ]);
  if (day.tipo === 'repaso_final') {
    const quincena = !!(day.extra as Record<string, unknown> | undefined)?.quincena;
    return enSerie([
      { min: 90, titulo: quincena ? '🔁 REPASO · corrección a fondo del SIM de ayer + errores del registro rehechos con otro enfoque' : '🔁 REPASO FINAL · errores del registro rehechos con otro enfoque', apex: true },
      { min: 30, titulo: '🧠 Drill de cifras de los 8 críticos' },
      { min: 60, titulo: '🗺 Mapas en blanco de los 8 críticos v3 (uno por hoja, sin mirar)' },
      { min: 10, titulo: '📝 Cierre de sesión tipo repaso → study_progress' },
    ]);
  }
  return [];
}

function HorarioView({ plan }: { plan: ReturnType<typeof useEncapsPlan> }) {
  const { today, metrics } = plan;
  const horarios = (metrics?.extra as Record<string, unknown> | undefined)?.horarios as
    | { weekday?: HorarioBlock[]; weekend?: HorarioBlock[] }
    | undefined;
  // Plantilla por TIPO de día (no por día de semana): simulacro real o mini-sim de viernes (v6.2
  // MANTENIMIENTO, tipo='mini_sim') → weekend/sim; si no → plantilla lun-jue (eval anclada + banco).
  const dow = today?.fecha ? new Date(`${today.fecha}T12:00:00`).getDay() : 1;
  // v6.10 (17-nov-2026): un fin de semana con fila ENCAPS (corrida_s1.extra: v6.10c sáb 2-ene 04:30-05:30 = dia 32 · v6.10 dom 29-nov = dia 9; recuperan el mar 17) no es «libre»
  // v6.10w: por FECHA DE PLAN (la fila del jue 31-dic la hace el sáb 2-ene 04:30 · la del sáb 2-ene, el lun 4-ene 09:45): el día real y su franja
  const extraEnc = today?.fecha ? extraDePlan(String(today.fecha).slice(0, 10), 'encaps') : null;
  const dowExtra = extraEnc ? new Date(`${extraEnc.real}T12:00:00`).getDay() : dow;
  const isWeekendDay = (dow === 0 || dow === 6) && !extraEnc;
  const esIntensivo = today?.modo === 'INTENSIVO';   // v5.14: fase intensiva feb-mar 2027 · v6.02: lun 4-ene → vie 12-mar = dia 53-102 (v6.01: dia 58-107 · v6.00: dia 61-110), examen dom 14-mar PROVISIONAL · v5.20: mar 23-feb → mar 9-mar (días 97-107), horas = las del loop sembrado en la fila
  const useSimTemplate = !!today?.simulacro || today?.tipo === 'mini_sim' || !!simIntensivoDe(today);
  // v6.10d (18-nov-2026): con el alias de corrida_s1 el mini-sim del viernes de plan se hace el LUNES real siguiente → la cabecera dice el día real
  const fSim = today?.fecha ? String(today.fecha).slice(0, 10) : '', fSimR = fSim ? fechaRealDe(fSim, 'encaps') : '';
  const diaSimTxt = fSim && fSimR !== fSim ? `${['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date(`${fSimR}T12:00:00`).getDay()]} (el viernes de plan)` : 'Viernes';
  // v5.20 (6-oct): study_metrics.extra.horarios es la plantilla del MANTENIMIENTO (16:15-17:15). En la INTENSIVA (mar 23-feb →
  // mar 9-mar) los bloques salen de la propia fila: loop de 8 segmentos (extra.loop), simulacro 100Q (extra.sim) o día especial.
  const blocks = esIntensivo ? bloquesIntensivo(today) : (useSimTemplate ? horarios?.weekend : horarios?.weekday) ?? [];
  // v6.00: fechas del texto de cabecera leídas de study_metrics.extra (exam_date PROVISIONAL / intensiva), no escritas a mano
  const exFecha = examDateDe(metrics), exProv = examenProvisionalDe(metrics), exRendido = examenRendidoDe(metrics), intM = intensivaMetaDe(metrics);

  // v7.02e (revisión 2): el día de CORRECCIÓN de los pre-tests, «→ HOY:» del bloque apex = el título de su guía (no el banco de la fila, que pasó a F2)
  const corrH = correccionDe(today);
  const tema = corrH ? corrH.titulo : today ? `${today.codigo || ''} ${subtemaCiego(today.subtema)}`.trim() : '';

  // Micro-horario: reparte los videos del día dentro del bloque deep-prime, hora exacta.
  const apexBlock = blocks.find(b => b.apex);
  const micro: { time: string; label: string; dur: number; locked?: boolean }[] = [];
  if (apexBlock && plan.todayItems.length) {
    const start = apexBlock.hora.split('-')[0].trim();
    let h = parseInt(start.split(':')[0], 10) || 9;
    let mn = parseInt(start.split(':')[1], 10) || 0;
    for (const v of plan.todayItems.filter(i => i.kind === 'video')) {
      const dur = v.dur ?? 20;
      const s = `${String(h).padStart(2, '0')}:${String(mn).padStart(2, '0')}`;
      let em = mn + dur; let eh = h + Math.floor(em / 60); em %= 60;
      micro.push({ time: `${s}–${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`, label: v.label, dur, locked: v.locked });
      h = eh; mn = em;
    }
  }

  return (
    <View>
      <Text style={styles.horarioHint}>
        {esIntensivo
          ? (useSimTemplate ? `▲ Fase intensiva: simulacro 100Q (72s/Q) desde las ${simIntensivoDe(today)?.hora || '07:15'} + corrección por código v3` : `● Fase intensiva (${intM.desde ? `${fechaCorta(intM.desde)} → ${fechaCorta(intM.hasta)}` : 'feb-mar 2027'} · examen ${exFecha ? fechaCorta(exFecha) : 'por confirmar'}${exProv ? ' PROVISIONAL' : ''}): bloques sembrados en la fila del día — loop v6 (extra.loop, horas definitivas F2) o día especial (señales / D-1 medio día) + CARRIL B 16:15 si la fila lo trae`)
          // v7.02e (revisión 2): el día de CORRECCIÓN, su resumen (= HOY) en vez de la plantilla eval → banco → registro
          : corrH ? `● 16:15 corrección de los pre-tests de arranque → ${corrH.json.length ? `los ${corrH.json.length} JSON` : 'sus JSON'} al chat ENCAPS (--registrar … --append); el banco${today?.codigo ? ` ${today.codigo}` : ' del día'} pasó a F2: manda la 🧭 GUÍA DE LA HORA de HOY, no la plantilla lun-jue de abajo`
          : useSimTemplate ? `▲ ${diaSimTxt}: mini-simulacro 25Q mixtas (72s/Q) + corrección` : '● Mantenimiento 2027-I (lun-jue): eval anclada 5Q → banco 20-25Q → registro'}
      </Text>
      {exRendido && <Text style={styles.horarioWarn}>▪ Examen ENCAPS rendido ({fechaCorta(exFecha)}): el plan queda en su último día.</Text>}
      {extraEnc && (
        <Text style={styles.horarioWarn}>
          ▪ Hoy {['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][dowExtra]}, a hora fija ({extraEnc.ini}-{extraEnc.fin}): la sesión de las 16:15 que toca en orden (mismo protocolo de 60′; las horas de abajo son las de un día L-V).
        </Text>
      )}
      {isWeekendDay && !useSimTemplate && (
        <Text style={styles.horarioWarn}>
          ▪ Fin de semana LIBRE (régimen v5.4). La cola muestra el próximo día hábil del ciclo.
        </Text>
      )}
      {blocks.length === 0 ? (
        <Text style={styles.empty}>Sin bloques cargados. Corré el sync.</Text>
      ) : blocks.map((b, i) => (
        <HorarioBlockRow key={i} b={b} tema={tema} evalHoy={plan.evalHoy} />
      ))}
      <Text style={styles.horarioFoot}>● / ▲ = ventana donde se crean los APEX del día.</Text>

      {/* Micro-horario: cada video a su hora exacta dentro del DEEP PRIME */}
      {micro.length > 0 && (
        <View style={styles.microWrap}>
          <Text style={styles.microTitle}>◷ Minuto a minuto — NÚCLEO DEEP PRIME ({apexBlock?.hora})</Text>
          {micro.map((mm, i) => (
            <View key={i} style={styles.microRow}>
              <Text style={[styles.microTime, NUM]}>{mm.time}</Text>
              <Text style={styles.microLabel} numberOfLines={2}>
                ▸ {mm.label} ({mm.dur}'){mm.locked ? ' · ⊘ usar Theomed/Drive' : ''}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Google Calendar en vivo (minuto a minuto) */}
      <Text style={styles.calTitle}>▦ Tu Google Calendar (en vivo)</Text>
      <Text style={styles.calHint}>Sincronizado minuto a minuto. Si no carga, iniciá sesión en Google en este navegador.</Text>
      <EncapsWebView
        url={GCAL_EMBED_URL}
        title="📆 Google Calendar"
        subtitle="Tu agenda ENCAPS del día, minuto a minuto."
        height={620}
      />
    </View>
  );
}

// ─── CIERRE DE SESIÓN (final de la cola del día · régimen MANTENIMIENTO) ───
// n · correctas seguras · correctas dudosas · fallos por subtipo (knowledge / transfer / proceso) · t medio · código / sub-eje
// → encapsProgressSync.cerrarSesion(): localStorage 'jmd-encaps-cierres' SIEMPRE + upsert en study_progress (fuente app:cierre,
// porcentaje = seguras / n × 100, especialidad = código, misma fórmula que gen_encaps_semana.js) + espejo en study_sim_scores
// si la ronda lleva nota (mini_sim / simulacro / pretest). Export: línea para `gen_encaps_semana.js --cerrar` y JSON con la
// forma del runner (`gen_encaps_minisim.js --registrar <json> --append`), para que registro y Supabase converjan.
const FALLO_COLOR: Record<TipoFallo, string> = { knowledge: Colors.purple, transfer: Colors.blue, proceso: Colors.brass };
const toInt = (s: string): number => { const v = parseInt(String(s).replace(/[^0-9]/g, ''), 10); return isNaN(v) ? 0 : v; };
const SUBTIPOS_PLANO = (Object.keys(SUBTIPOS) as TipoFallo[]).flatMap(t => SUBTIPOS[t]);
const fallosVacios = (): Record<SubtipoFallo, string> => Object.fromEntries(SUBTIPOS_PLANO.map(s => [s, ''])) as Record<SubtipoFallo, string>;

function NumField({ label, value, onChange, width = 56, placeholder = '–', hint }: {
  label: string; value: string; onChange: (v: string) => void; width?: number; placeholder?: string; hint?: string;
}) {
  return (
    <View style={[styles.cField, { width }]}>
      <Text style={styles.cFieldLabel} numberOfLines={1}>{label}</Text>
      <TextInput
        style={[styles.cInput, NUM]} value={value} onChangeText={v => onChange(v.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad" placeholder={placeholder} placeholderTextColor={Colors.muted} maxLength={3}
      />
      {!!hint && <Text style={styles.cFieldHint} numberOfLines={1}>{hint}</Text>}
    </View>
  );
}

// v7.02e (revisión 2): soloSync = el día de CORRECCIÓN de los pre-tests (HoyView › esCorr): sin formulario, solo «⟳ Sincronizar N pendientes» y «⎘ exportar todos»
//   (no existen en otro sitio) con su estado; nada si no hay cierres. Los hooks, arriba y sin condición; sin soloSync, la tarjeta de siempre
function CierreSesionCard({ plan, soloSync = false, motivo = 'corrección de los pre-tests de arranque: el registro son los JSON en el chat ENCAPS' }: { plan: ReturnType<typeof useEncapsPlan>; soloSync?: boolean; motivo?: string }) {
  const { today, prevDay, evalHoy, cierres, refetch } = plan;
  const [open, setOpen] = useState(true);
  const [tipo, setTipo] = useState<TipoRonda>('banco_dia');
  const [n, setN] = useState('');
  const [seg, setSeg] = useState('');
  const [dud, setDud] = useState('');
  const [t, setT] = useState('');
  const [nota, setNota] = useState('');
  const [codigo, setCodigo] = useState('');
  const [subEje, setSubEje] = useState('');
  const [tema, setTema] = useState('');
  const [fallos, setFallos] = useState<Record<SubtipoFallo, string>>(fallosVacios());
  const [estado, setEstado] = useState<{ tipo: 'ok' | 'local' | 'error' | 'info'; msg: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [ultimo, setUltimo] = useState<CierreSesion | null>(null);
  const [verExport, setVerExport] = useState(false);

  // Prellenado desde la fila del día: tipo (mini_sim los viernes) · código · sub-eje · tema. Se rehace al cambiar de día o de tipo.
  // remate v6.10p (revisión «verdad» MEDIA): el «tema» prellenado, SIN las cifras-respuesta (subtemaCiego): el CIERRE se ve en HOY antes del banco ciego
  const prefill = (tp: TipoRonda) => {
    const se = today ? subEjeDe(today) : null;
    const sePrev = prevDay ? subEjeDe(prevDay) : null;
    if (tp === 'mini_sim') { const cbm = carrilBDe(today) ?? (today?.tipo !== 'mini_sim' ? carrilFinDeHoy(today)?.cb ?? null : null); setN('25'); setCodigo('MIX'); setSubEje(''); setTema(cbm?.tipo === 'mini_sim' ? `REPOSICIÓN F1 · ${subtemaCiego(cbm.subtema)}` : subtemaCiego(today?.subtema) || 'mini-sim v3'); } // v6.01: mini-sim F1 repuesto en el carril B
    else if (tp === 'eval_anclada') { setN('5'); setCodigo(evalHoy?.codigo || 'MIX'); setSubEje(evalHoy?.modo === 'ayer' && sePrev ? sePrev.key : ''); setTema(evalHoy ? subtemaCiego(evalHoy.label.replace(/^🎯 /, '')) : 'eval anclada'); }
    else if (tp === 'pretest' || tp === 'simulacro') { const si = simIntensivoDe(today); setN(si ? String(si.n) : ''); setCodigo('MIX'); setSubEje(''); setTema(si ? si.label : ''); }
    // v6.00: cierre del CARRIL B 16:15 (fila MANTENIMIENTO 61-92 de v5.20 embebida) → id APP_CARRIL_B_<fecha>_<codigo>
    // v6.06: o el carril SÁBADO (fila del viernes host, sin carril B)
    else if (tp === 'carril_b') { const cb = carrilBDe(today) ?? carrilFinDeHoy(today)?.cb ?? null; setN(''); setCodigo(cb?.codigo || 'MIX'); setSubEje(cb?.subEje || ''); setTema(cb ? subtemaCiego(cb.subEjeLabel || cb.subtema) : 'carril B'); }
    else { setN(''); setCodigo(today?.codigo || 'MIX'); setSubEje(se?.key || ''); setTema(subtemaCiego(se?.label || today?.subtema)); }
    setNota('');
  };
  const cambiarTipo = (tp: TipoRonda) => { setTipo(tp); prefill(tp); };
  useEffect(() => {
    // v6.06: el SÁBADO del carril SÁBADO (la vista abre la fila del viernes host) el cierre por defecto es el del sábado: carril_b o mini_sim
    const sabHoy = carrilFinDeHoy(today); // v7.00: + carril DOMINGO
    const hoyLimaSab = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
    // revisión del lote A (R2-3): con el banco del carril YA en runner, su registro es solo por PC → el formulario propone la eval del carril («Eval anclada»)
    const sabRun = !!sabHoy && sabHoy.fecha === hoyLimaSab && sabHoy.cb.tipo !== 'mini_sim' && carrilFindeConRunner(sabHoy.fecha);
    const tp: TipoRonda = sabHoy && sabHoy.fecha === hoyLimaSab ? (sabHoy.cb.tipo === 'mini_sim' ? 'mini_sim' : sabRun ? 'eval_anclada' : 'carril_b') : tipoRondaDe(today);   // v5.14: mini_sim · pretest · simulacro (sim100/dress) · repaso · banco_dia
    setTipo(tp); prefill(tp); if (sabRun && sabHoy) { setCodigo(sabHoy.cb.codigo || 'MIX'); setTema(`eval anclada · carril ${sabHoy.cb.codigo || ''}`.trim()); } setSeg(''); setDud(''); setT(''); setFallos(fallosVacios()); setEstado(null); setUltimo(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today?.dia]);

  if (!today) return null;
  // v6.06: cierre del CARRIL SÁBADO (fila del viernes host, sin carril B): fecha = el SÁBADO y, en el mini-sim, sim_n = 1000 + dia del viernes
  // (si no, la nota /25 se espejaría en study_sim_scores con sim_n = dia y pisaría la del SIM 100Q del viernes)
  // v7.02g (3.ª revisión): + la eval del carril (CIERRE «Eval anclada» hecho HOY, el día del carril: si no, salía con la fecha del jueves host y casaba con la eval
  //   de ese jueves) · el carril_b también con un viernes host de mini-sim (el sáb 19-dic salía con la fecha del viernes; el «no mini-sim» es solo para el propio mini-sim)
  const findeC = carrilFinDeHoy(today), hoyLimaC = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
  const sabCierre = (tipo === 'carril_b' || (tipo === 'mini_sim' && today.tipo !== 'mini_sim') || (tipo === 'eval_anclada' && !!findeC && findeC.fecha === hoyLimaC)) && !carrilBDe(today) ? findeC : null; // v7.00: + carril DOMINGO
  const fechaISO = sabCierre ? sabCierre.fecha : String(today.fecha).slice(0, 10);
  const nN = toInt(n), segN = toInt(seg), dudN = toInt(dud);
  const plano = Object.fromEntries(SUBTIPOS_PLANO.map(s => [s, toInt(fallos[s])])) as Record<SubtipoFallo, number>;
  const input = {
    tipoRonda: tipo, fecha: fechaISO, dia: today.dia, codigo: codigo.trim() || 'MIX', tema: tema.trim(), sub_eje: subEje.trim() || null,
    n: nN, correctas_seguras: segN, correctas_dudosas: dudN, fallos_por_tipo: fallosDesdePlano(plano),
    tiempo_medio_seg: t.trim() ? toInt(t) : null, nota: nota.trim() ? toInt(nota) : null,
    ...(sabCierre && tipo === 'mini_sim' && sabCierre.simN != null ? { sim_n: sabCierre.simN } : {}), // v6.06: carril SÁBADO
  };
  const draft = normalizarCierre(input);
  const { errores, avisos } = validarCierre(draft);
  const esperado = Math.max(0, nN - segN - dudN);
  const clasificados = sumFallos(draft.fallos_por_tipo);
  const pctColor = encapsGoColor(encapsCiegoZone(nN ? draft.pct_ciego : null));
  const conNota = tipo === 'mini_sim' || tipo === 'simulacro' || tipo === 'pretest';
  const delDia = cierres.filter(c => c.fecha === fechaISO);
  const pendientes = cierres.filter(c => !c.supabase);
  const base = ultimo ?? draft;
  const estadoColor = estado?.tipo === 'ok' ? Colors.green : estado?.tipo === 'local' ? Colors.brass : estado?.tipo === 'error' ? Colors.coral : Colors.muted;

  const guardar = async () => {
    if (errores.length || saving) return;
    setSaving(true); setEstado({ tipo: 'info', msg: 'Guardando…' });
    try {
      const { cierre, sync } = await cerrarSesion(input);
      setUltimo(cierre);
      if (sync.ok) {
        const sim = sync.simOk ? ` · nota ${cierre.nota}/${cierre.n} → study_sim_scores #${cierre.sim_n}` : sync.simOk === false ? ' · ⚠ study_sim_scores no respondió (cárgala en ▲ SIM)' : '';
        setEstado({ tipo: 'ok', msg: `Guardado en study_progress · % ciego ${cierre.pct_ciego}% (${cierre.correctas_seguras}/${cierre.n} seguras)${sim}` });
        refetch();
      } else {
        setEstado({ tipo: 'local', msg: `Guardado SOLO en este dispositivo (jmd-encaps-cierres): ${sync.error || 'Supabase no respondió'}. Reintenta con «Sincronizar pendientes».` });
      }
    } catch (e) {
      setEstado({ tipo: 'error', msg: e instanceof Error ? e.message : 'error inesperado al guardar' });
    }
    setSaving(false);
  };
  const sincronizar = async () => {
    if (saving) return;
    setSaving(true);
    const r = await sincronizarPendientes();
    setEstado({ tipo: r.ok === r.intentados ? 'ok' : 'local', msg: `Sincronizados ${r.ok}/${r.intentados} cierres pendientes` });
    if (r.ok) refetch();
    setSaving(false);
  };
  const copiar = async (txt: string, que: string) => {
    const ok = await copiarTexto(txt);
    setEstado({ tipo: ok ? 'ok' : 'info', msg: ok ? `${que} copiado al portapapeles` : 'Sin portapapeles en este entorno: selecciona el texto de abajo' });
    if (!ok) setVerExport(true);
  };
  const cargar = (c: CierreSesion) => {
    setTipo(c.tipoRonda); setN(String(c.n)); setSeg(String(c.correctas_seguras)); setDud(String(c.correctas_dudosas));
    setT(c.tiempo_medio_seg != null ? String(c.tiempo_medio_seg) : ''); setNota(c.nota != null ? String(c.nota) : '');
    setCodigo(c.codigo); setSubEje(c.sub_eje || ''); setTema(c.tema || '');
    const pl = fallosAPlano(c.fallos_por_tipo);
    setFallos(Object.fromEntries(SUBTIPOS_PLANO.map(s => [s, pl[s] ? String(pl[s]) : ''])) as Record<SubtipoFallo, string>);
    setUltimo(c); setEstado({ tipo: 'info', msg: `Cargado ${c.id}: «Guardar de nuevo» sobrescribe esa misma ronda` });
  };
  // v7.02e (revisión 2): la fila de sincronizar / exportar, la misma en la tarjeta completa y en el modo soloSync
  const botonesSync = (pendientes.length > 0 || cierres.length > 0) ? (
    <View style={styles.cBtnRow}>
      {pendientes.length > 0 && (
        <TouchableOpacity onPress={sincronizar} disabled={saving} activeOpacity={0.8} style={styles.cBtnGhost}>
          <Text style={[styles.cBtnGhostText, { color: Colors.brass }]}>⟳ Sincronizar {pendientes.length} pendiente{pendientes.length === 1 ? '' : 's'}</Text>
        </TouchableOpacity>
      )}
      {cierres.length > 0 && (
        <TouchableOpacity onPress={() => copiar(exportCierresJSON(cierres), `JSON de ${cierres.length} cierres`)} activeOpacity={0.8} style={styles.cBtnGhost}>
          <Text style={styles.cBtnGhostText}>⎘ exportar todos ({cierres.length})</Text>
        </TouchableOpacity>
      )}
    </View>
  ) : null;

  if (soloSync) {
    if (!botonesSync) return null;
    return (
      <View style={styles.cBox}>
        <Text style={styles.cTitle}>■ CIERRES GUARDADOS · solo sincronizar / exportar</Text>
        <Text style={styles.cHint}>Hoy sin formulario ({motivo}). Solo los cierres ya guardados: reintentar los que quedaron en este dispositivo (jmd-encaps-cierres) y exportarlos.</Text>
        {botonesSync}
        {!!estado && <Text style={[styles.cEstado, { color: estadoColor }]}>{estado.msg}</Text>}
        {/* sin portapapeles (copiar → verExport): el JSON de todos, para seleccionarlo a mano */}
        {verExport && (
          <View style={styles.cMono}>
            <Text selectable style={[styles.cMonoText, NUM]}>{exportCierresJSON(cierres)}</Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.cBox}>
      <TouchableOpacity onPress={() => setOpen(o => !o)} activeOpacity={0.8} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={styles.cTitle}>■ CIERRE DE SESIÓN · {fechaRealDe(fechaISO, 'encaps').slice(5)} {open ? '▾' : '▸'}</Text>{/* v6.02d: fecha real visible (semana corrida) */}
        <Text style={[styles.cPct, NUM, { color: pctColor }]}>{nN ? `${draft.pct_ciego}%` : '––'}<Text style={styles.cPctSub}> ciego</Text></Text>
      </TouchableOpacity>
      <Text style={styles.cHint}>% CIEGO = correctas SEGURAS / n (las dudosas no cuentan). Se guarda en study_progress (fuente app:cierre) y alimenta el Cockpit «17/20»; si Supabase no responde queda en este dispositivo y se reintenta.</Text>
      {open && (
        <>
          <View style={styles.cChipRow}>
            {TIPOS_RONDA.map(tp => (
              <TouchableOpacity key={tp} onPress={() => cambiarTipo(tp)} activeOpacity={0.8} style={[styles.cChip, tipo === tp && styles.cChipOn]}>
                <Text style={[styles.cChipText, tipo === tp && styles.cChipTextOn]}>{TIPO_RONDA_LABEL[tp]}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.cRow}>
            <NumField label="n" value={n} onChange={setN} hint={tipo === 'mini_sim' ? '25Q' : tipo === 'eval_anclada' ? '5Q' : '16-25Q'} />
            <NumField label="seguras" value={seg} onChange={setSeg} hint="cuentan" />
            <NumField label="dudosas" value={dud} onChange={setDud} hint="no cuentan" />
            <NumField label="t medio (s)" value={t} onChange={setT} width={74} hint="ritmo 72 s/Q" />
            {conNota && <NumField label={`nota /${nN || 25}`} value={nota} onChange={setNota} width={66} hint={`vacío = ${segN + dudN}`} />}
          </View>
          <View style={styles.cRow}>
            <View style={[styles.cField, { width: 88 }]}>
              <Text style={styles.cFieldLabel}>código</Text>
              <TextInput style={[styles.cInput, NUM, { textAlign: 'left' }]} value={codigo} onChangeText={setCodigo} placeholder="II-3 · MIX" placeholderTextColor={Colors.muted} autoCapitalize="characters" />
            </View>
            <View style={[styles.cField, { width: 156 }]}>
              <Text style={styles.cFieldLabel}>sub-eje (clave)</Text>
              <TextInput style={[styles.cInput, { textAlign: 'left' }]} value={subEje} onChangeText={setSubEje} placeholder="esquema_intervalos" placeholderTextColor={Colors.muted} autoCapitalize="none" />
            </View>
            <View style={[styles.cField, { flex: 1, minWidth: 160 }]}>
              <Text style={styles.cFieldLabel}>tema (texto libre)</Text>
              <TextInput style={[styles.cInput, { textAlign: 'left' }]} value={tema} onChangeText={setTema} placeholder="sub-eje del día" placeholderTextColor={Colors.muted} />
            </View>
          </View>
          <Text style={styles.cSubTitle}>
            FALLOS POR SUBTIPO · deben sumar n − seguras − dudosas = <Text style={[NUM, { color: clasificados === esperado ? Colors.green : Colors.brass }]}>{esperado}</Text> (clasificados {clasificados})
          </Text>
          {(Object.keys(SUBTIPOS) as TipoFallo[]).map(tf => (
            <View key={tf} style={styles.cGroup}>
              <Text style={[styles.cGroupName, { color: FALLO_COLOR[tf] }]}>{tf}</Text>
              <View style={styles.cGroupCells}>
                {SUBTIPOS[tf].map(s => (
                  <NumField key={s} label={s} value={fallos[s]} onChange={v => setFallos(f => ({ ...f, [s]: v }))} width={96} hint={SUBTIPO_INFO[s].label} />
                ))}
              </View>
            </View>
          ))}
          {errores.map((e, i) => <Text key={`e${i}`} style={styles.cErr}>✕ {e}</Text>)}
          {avisos.map((a, i) => <Text key={`a${i}`} style={styles.cWarn}>⚠ {a}</Text>)}
          <View style={styles.cBtnRow}>
            <TouchableOpacity onPress={guardar} disabled={!!errores.length || saving} activeOpacity={0.8} style={[styles.cBtn, (!!errores.length || saving) && { opacity: 0.45 }]}>
              <Text style={styles.cBtnText}>{saving ? '…' : ultimo && ultimo.id === draft.id ? '↻ Guardar de nuevo (corrige)' : '✓ Guardar cierre'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => copiar(lineaCierre(base), 'Línea de cierre')} activeOpacity={0.8} style={styles.cBtnGhost}>
              <Text style={styles.cBtnGhostText}>⎘ línea --cerrar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => copiar(exportCierreJSON(base), 'JSON de la ronda')} activeOpacity={0.8} style={styles.cBtnGhost}>
              <Text style={styles.cBtnGhostText}>⎘ JSON ronda</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setVerExport(v => !v)} activeOpacity={0.8} style={styles.cBtnGhost}>
              <Text style={styles.cBtnGhostText}>{verExport ? '▾ ocultar texto' : '▸ ver texto'}</Text>
            </TouchableOpacity>
          </View>
          {!!estado && <Text style={[styles.cEstado, { color: estadoColor }]}>{estado.msg}</Text>}
          {verExport && (
            <View style={styles.cMono}>
              <Text selectable style={[styles.cMonoText, NUM]}>{lineaCierre(base)}</Text>
              <Text style={styles.cFieldHint}>→ node DATA/_scripts/gen_encaps_semana.js --cerrar "&lt;línea&gt;" · JSON: gen_encaps_minisim.js --registrar &lt;ronda.json&gt; --append · con runner (banco, eval y carril B desde el 14-dic): solo su export (este cierre no separa el REPASO de cifras); sin runner (eval del carril, plan B, plataforma): este cierre + gen_encaps_semana.js --pull</Text>
            </View>
          )}
          {delDia.length > 0 && (
            <View style={{ marginTop: Spacing.sm }}>
              <Text style={styles.cSubTitle}>CIERRES DE ESTE DÍA ({delDia.length})</Text>
              {delDia.map(c => (
                <View key={c.id} style={styles.cListRow}>
                  <Text style={[styles.cListText, NUM]} numberOfLines={1}>
                    {TIPO_RONDA_LABEL[c.tipoRonda]} · {c.codigo} · {c.correctas_seguras}/{c.n} seg · {c.correctas_dudosas} dud · <Text style={{ color: encapsGoColor(encapsCiegoZone(c.pct_ciego)), fontWeight: '800' }}>{c.pct_ciego}%</Text>{c.nota != null ? ` · nota ${c.nota}` : ''}
                  </Text>
                  <Text style={[styles.cListBadge, { color: c.supabase ? Colors.green : Colors.brass }]}>{c.supabase ? '✓ supabase' : '⟳ local'}</Text>
                  <TouchableOpacity onPress={() => cargar(c)} activeOpacity={0.8}><Text style={styles.cListAction}>editar</Text></TouchableOpacity>
                  {!c.supabase && (
                    <TouchableOpacity onPress={() => borrarCierreLocal(c.id)} activeOpacity={0.8}><Text style={[styles.cListAction, { color: Colors.coral }]}>descartar</Text></TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          )}
          {botonesSync}
        </>
      )}
    </View>
  );
}

// ─── átomos ───
function Pill({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: color + '1F', borderColor: color + '3D' }]}>
      <Text style={[styles.pillText, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dayNav: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, marginBottom: Spacing.sm, ...Elevation.sm },
  dayNavBtn: { paddingHorizontal: Spacing.md, paddingVertical: 2 },
  dayNavArrow: { fontSize: 18, color: Colors.blue, fontWeight: '800' },
  dayNavTitle: { fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.onSurface, letterSpacing: 0.2 },
  dayNavSub: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 1, letterSpacing: 0.3 },
  dayNavHoy: { backgroundColor: Colors.gold + '1F', borderWidth: 1, borderColor: Hairline.accentSoft, borderRadius: BorderRadius.full, paddingVertical: 3, paddingHorizontal: 9, marginLeft: Spacing.sm },
  dayNavHoyText: { fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.gold },
  jumpRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, padding: Spacing.sm, marginBottom: Spacing.sm, ...Elevation.sm },
  jumpLabel: { fontSize: FontSize.labelMd, fontWeight: '700', color: Colors.onSurfaceVariant },
  jumpInput: { width: 56, backgroundColor: Colors.surfaceContainerHighest, borderRadius: BorderRadius.sm, paddingVertical: 6, paddingHorizontal: 10, color: Colors.onSurface, fontSize: FontSize.bodyMd, fontWeight: '800', textAlign: 'center' },
  jumpGo: { backgroundColor: Colors.blue, borderRadius: BorderRadius.sm, paddingVertical: 6, paddingHorizontal: 12 },
  jumpGoText: { fontSize: FontSize.labelMd, fontWeight: '800', color: '#04122A' },
  jumpChip: { backgroundColor: Colors.surfaceContainerHighest, borderRadius: BorderRadius.full, paddingVertical: 5, paddingHorizontal: 11 },
  jumpChipText: { fontSize: FontSize.labelSm, fontWeight: '700', color: Colors.onSurfaceVariant },

  subTabRow: { flexDirection: 'row', backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, padding: 3, marginBottom: Spacing.section },
  subTab: { flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', borderRadius: BorderRadius.md, ...webTransition },
  subTabActive: { backgroundColor: Colors.gold + '1A', borderWidth: 1, borderColor: Hairline.accentSoft, ...Elevation.sm },
  subTabText: { fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.muted, letterSpacing: 0.6 },
  subTabTextActive: { color: Colors.gold },

  empty: { fontSize: FontSize.bodyMd, color: Colors.muted, fontStyle: 'italic', paddingVertical: Spacing.lg, textAlign: 'center' },
  note: { fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant, marginTop: Spacing.sm, lineHeight: 16 },
  sectionSub: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: Spacing.md, fontStyle: 'italic' },

  // HOY header
  hoyHeader: { marginBottom: Spacing.md },
  hoyDay: { fontSize: FontSize.labelSm, color: Colors.muted, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  hoyTema: { fontSize: FontSize.titleLg, fontWeight: '800', color: Colors.onSurface, marginTop: 3, letterSpacing: -0.3, lineHeight: LineHeight.titleLg },
  hoyMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: Spacing.md },
  ntsLine: { fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant, marginTop: Spacing.sm, lineHeight: 16 },
  secLine: { fontSize: FontSize.labelSm, color: Colors.blue, marginTop: 4, lineHeight: 16 },
  findeStudyLine: { fontSize: FontSize.labelSm, color: Colors.gold, marginTop: 4, fontWeight: '700', lineHeight: 16 },
  subEjeLine: { fontSize: FontSize.labelSm, color: Colors.teal, marginTop: 4, fontWeight: '700', lineHeight: 16 },

  // Receta del mini-sim de viernes (MANTENIMIENTO)
  recetaBox: { backgroundColor: Colors.gold + '10', borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.sm, borderWidth: 1, borderColor: Hairline.accentSoft, borderLeftWidth: 3, borderLeftColor: Colors.gold, ...Elevation.sm },
  recetaTitle: { fontSize: FontSize.labelMd, fontWeight: '800', color: Colors.gold, letterSpacing: 0.6 },
  recetaRow: { flexDirection: 'row', marginTop: Spacing.sm, gap: 4 },
  recetaCell: { flex: 1, alignItems: 'center', backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.sm, paddingVertical: 5, borderWidth: 1, borderColor: Hairline.soft },
  recetaN: { fontSize: FontSize.bodyLg, fontWeight: '900', color: Colors.onSurface },
  recetaA: { fontSize: 8, color: Colors.muted, fontWeight: '700', letterSpacing: 0.5, marginTop: 1, textTransform: 'uppercase' },
  recetaLine: { fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant, marginTop: Spacing.sm, lineHeight: 16 },
  recetaHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 4, lineHeight: 15, fontStyle: 'italic' },

  pill: { borderRadius: BorderRadius.full, paddingVertical: 3, paddingHorizontal: 9, borderWidth: 1 },
  pillText: { fontSize: FontSize.labelSm, fontWeight: '800', letterSpacing: 0.2 },

  progressCard: { backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, padding: Spacing.lg, marginBottom: Spacing.md, ...Elevation.sm },
  progressLabel: { fontSize: FontSize.labelMd, color: Colors.smallLabel, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  progressValue: { fontSize: FontSize.titleMd, fontWeight: '800', letterSpacing: 0.2 },

  track: { height: 8, backgroundColor: Colors.surfaceContainerHighest, borderRadius: 4, overflow: 'hidden', flex: 1 },
  fill: { height: 8, borderRadius: 4 },

  checkRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, borderLeftWidth: 3, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  checkRowDone: { backgroundColor: Colors.surfaceContainerLowest, borderColor: 'transparent', opacity: 0.85 },
  checkTouch: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  checkbox: { width: 23, height: 23, borderRadius: 7, borderWidth: 2, borderColor: Colors.outline, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md, backgroundColor: Colors.surfaceContainerHighest + '55' },
  checkboxOn: { backgroundColor: Colors.green, borderColor: Colors.green, ...(Platform.OS === 'web' ? { boxShadow: `0 0 0 3px ${Colors.green}22` } as any : {}) },
  checkMark: { color: '#04140C', fontSize: 14, fontWeight: '900' },
  checkLabel: { fontSize: FontSize.bodyMd, color: Colors.onSurface, fontWeight: '600', lineHeight: LineHeight.bodyMd },
  checkLabelDone: { color: Colors.muted, textDecorationLine: 'line-through' },
  checkSubRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5, marginTop: 4 },
  checkDetail: { fontSize: FontSize.labelSm, color: Colors.muted },
  estadoBadge: { fontSize: 9, fontWeight: '800', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 999, overflow: 'hidden', letterSpacing: 0.2 },
  openBtn: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: BorderRadius.md, backgroundColor: Colors.surfaceContainerHighest, borderWidth: 1, borderColor: Hairline.soft, marginLeft: Spacing.sm, ...webTransition },
  openBtnText: { fontSize: FontSize.labelSm, color: Colors.blue, fontWeight: '800', letterSpacing: 0.2 },

  // Meta — contenedor del altímetro
  metaCard: { backgroundColor: '#0B1220', borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.accentSoft, padding: Spacing.lg, marginBottom: Spacing.md, ...Elevation.md },

  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  statCell: { width: '31%', backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm, alignItems: 'center', flexGrow: 1, ...Elevation.sm },
  statValue: { fontSize: FontSize.titleMd, fontWeight: '800', letterSpacing: 0.2 },
  statLabel: { fontSize: FontSize.labelSm, color: Colors.smallLabel, marginTop: 3, fontWeight: '600', letterSpacing: 0.3, textTransform: 'uppercase' },

  // Sim
  simHeaderBox: { backgroundColor: Colors.gold + '10', borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Hairline.accentSoft, borderLeftWidth: 3, borderLeftColor: Colors.gold, ...Elevation.sm },
  simHeaderTitle: { fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.gold, letterSpacing: 0.4 },
  simHeaderHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 3, lineHeight: 16 },
  simCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, padding: Spacing.md, marginBottom: Spacing.sm, borderLeftWidth: 4, ...Elevation.sm },
  simClave: { fontSize: FontSize.bodyMd, fontWeight: '700', color: Colors.onSurface },
  simMeta: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 2 },
  simLink: { fontSize: FontSize.labelSm, color: Colors.blue, fontWeight: '800', marginTop: 3 },
  simInput: { width: 48, height: 36, backgroundColor: Colors.surfaceContainerHighest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Hairline.medium, color: Colors.onSurface, textAlign: 'center', fontSize: FontSize.bodyMd, fontWeight: '800', paddingVertical: 0, ...(Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}) },
  simSlash: { fontSize: FontSize.labelSm, color: Colors.muted, marginLeft: 3 },
  simBadge: { fontSize: FontSize.labelSm, fontWeight: '800', marginTop: 3, letterSpacing: 0.2 },

  // 7 días
  semRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, padding: Spacing.md, marginBottom: Spacing.sm, ...Elevation.sm },
  semRowToday: { borderWidth: 1, borderColor: Colors.gold + '80', borderLeftWidth: 3, borderLeftColor: Colors.gold, backgroundColor: Colors.gold + '10' },
  semDayBox: { width: 44, alignItems: 'center', marginRight: Spacing.md },
  semDayNum: { fontSize: FontSize.bodyLg, fontWeight: '800', color: Colors.onSurface, letterSpacing: 0.2 },
  semWeekday: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 1, textTransform: 'uppercase', letterSpacing: 0.3 },
  semTema: { fontSize: FontSize.bodyMd, color: Colors.onSurface, fontWeight: '600' },
  semDetail: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 2 },
  semCrit: { fontSize: 9, fontWeight: '800', color: Colors.gold, backgroundColor: Colors.gold + '22', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 999, marginLeft: Spacing.sm, letterSpacing: 0.3 },
  semChevron: { fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.blue, marginLeft: Spacing.sm },

  // Próximos videos a liberar (predicción drip)
  proxBox: { backgroundColor: Colors.blue + '12', borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.md, borderWidth: 1, borderColor: Colors.blue + '2E', borderLeftWidth: 3, borderLeftColor: Colors.blue, ...Elevation.sm },
  proxTitle: { fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.blue, letterSpacing: 0.2 },
  proxHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 1, marginBottom: Spacing.xs },
  proxRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 3 },
  proxFecha: { width: 52, fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.blue },
  proxTema: { flex: 1, fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant },

  // Videos Theomed
  thBox: { backgroundColor: Colors.green + '12', borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.md, borderWidth: 1, borderColor: Colors.green + '2E', borderLeftWidth: 3, borderLeftColor: Colors.green, ...Elevation.sm },
  thTitle: { fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.green, letterSpacing: 0.2 },
  thPend: { fontSize: FontSize.labelSm, color: Colors.brass, marginTop: 2, marginBottom: 2, lineHeight: 15 },
  thBlock: { marginTop: Spacing.xs, borderTopWidth: 1, borderTopColor: 'rgba(143,144,151,0.12)', paddingTop: Spacing.xs },
  thBlockTitle: { fontSize: FontSize.labelMd, fontWeight: '700', color: Colors.onSurface },
  thVideoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 3, paddingLeft: Spacing.sm },
  thVideoLabel: { flex: 1, fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant },
  thOpen: { fontSize: FontSize.labelSm, color: Colors.blue, fontWeight: '700', marginLeft: Spacing.sm },

  // Horario
  horarioHint: { fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant, fontWeight: '600', marginBottom: Spacing.sm },
  horarioWarn: { fontSize: FontSize.labelSm, color: Colors.brass, marginBottom: Spacing.sm, lineHeight: 15 },
  horarioRow: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Hairline.soft, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, marginBottom: Spacing.sm, ...Elevation.sm },
  horarioRowApex: { borderLeftWidth: 3, borderLeftColor: Colors.gold, borderColor: Hairline.accentSoft, backgroundColor: Colors.gold + '0D' },
  horarioHora: { width: 92, fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.blue, letterSpacing: 0.2 },
  horarioTitulo: { flex: 1, fontSize: FontSize.labelMd, color: Colors.onSurface, lineHeight: 16 },
  horarioFoot: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: Spacing.sm, fontStyle: 'italic' },
  horarioTema: { fontSize: FontSize.labelSm, color: Colors.gold, fontWeight: '700', marginTop: 2 },
  horarioFuente: { fontSize: FontSize.labelSm, color: Colors.blue, fontWeight: '600', marginTop: 2 },
  pasoRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 4 },
  pasoT: { width: 92, fontSize: FontSize.labelSm, fontWeight: '700', color: Colors.onSurfaceVariant },
  pasoD: { flex: 1, fontSize: FontSize.labelSm, color: Colors.muted, lineHeight: 15 },
  fuenteLink: { fontSize: FontSize.labelSm, color: Colors.blue, fontWeight: '700', marginTop: 6 },
  calTitle: { fontSize: FontSize.titleMd, fontWeight: '800', color: Colors.onSurface, marginTop: Spacing.lg, marginBottom: 2 },
  calHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginBottom: Spacing.sm },

  // Grupos HOY (tema vs cola) + tags de tema/vuelta
  // Radar de repasos (tracker de vueltas por prioridad)
  repasoBox: { backgroundColor: Colors.blue + '10', borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.blue + '2E', borderLeftWidth: 3, borderLeftColor: Colors.blue, ...Elevation.sm },
  repasoTitle: { fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.blue, letterSpacing: 0.6 },
  repasoHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 1, marginBottom: Spacing.xs },
  repasoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  repasoCheck: { width: 22, fontSize: FontSize.bodyMd, color: Colors.muted },
  repasoCheckOn: { color: Colors.green },
  repasoVuelta: { width: 48, fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.blue },
  repasoTema: { flex: 1, fontSize: FontSize.labelMd, color: Colors.onSurface },
  repasoAgo: { fontSize: FontSize.labelSm, color: Colors.muted, marginLeft: Spacing.sm },
  repasoEmpty: { fontSize: FontSize.labelSm, color: Colors.muted, fontStyle: 'italic', marginBottom: Spacing.sm },

  groupHdr: { fontSize: FontSize.labelLg, fontWeight: '800', color: Colors.onSurface, marginTop: Spacing.lg, marginBottom: 3, letterSpacing: 0.8 },
  groupHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginBottom: Spacing.sm, lineHeight: 16 },
  themeTag: { fontSize: 9, fontWeight: '800', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 999, overflow: 'hidden', letterSpacing: 0.2 },
  themeTagOwn: { color: Colors.gold, backgroundColor: Colors.gold + '22' },
  themeTagOther: { color: Colors.muted, backgroundColor: Colors.muted + '22' },
  vueltaTag: { fontSize: 9, fontWeight: '800', color: Colors.blue, backgroundColor: Colors.blue + '22', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 999, overflow: 'hidden', letterSpacing: 0.2 },

  // Micro-horario (videos mapeados a horas exactas dentro del bloque deep-prime)
  microWrap: { backgroundColor: Colors.gold + '0D', borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.sm, borderWidth: 1, borderColor: Hairline.accentSoft, borderLeftWidth: 3, borderLeftColor: Colors.gold, ...Elevation.sm },
  microTitle: { fontSize: FontSize.labelMd, fontWeight: '800', color: Colors.onSurface, marginBottom: Spacing.sm, letterSpacing: 0.4 },
  microRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 4 },
  microTime: { width: 78, fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.gold, letterSpacing: 0.2 },
  microLabel: { flex: 1, fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, lineHeight: 16 },

  // CheckRow extras
  srcTag: { fontSize: 9, fontWeight: '800', color: Colors.blue, backgroundColor: Colors.blue + '1F', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 999, overflow: 'hidden', letterSpacing: 0.2 },
  horaTag: { fontSize: 9, fontWeight: '800', color: Colors.gold, backgroundColor: Colors.gold + '22', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 999, overflow: 'hidden', letterSpacing: 0.2 },
  lockHint: { fontSize: FontSize.labelSm, color: Colors.brass, marginTop: 5, lineHeight: 15 },
  fallbackLink: { fontSize: FontSize.labelSm, color: Colors.blue, fontWeight: '800', marginTop: 3 },
  linkCol: { alignItems: 'flex-end', marginLeft: Spacing.sm },
  pdfBtn: { marginTop: 5, backgroundColor: Colors.blue + '1F', borderColor: Colors.blue + '33' },

  // Cajas de referencia (NTS / Material)
  refBox: { backgroundColor: Colors.surfaceContainerLow, borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.sm, borderWidth: 1, borderColor: Colors.blue + '2E', borderLeftWidth: 3, borderLeftColor: Colors.blue, ...Elevation.sm },
  refTitle: { fontSize: FontSize.bodyMd, fontWeight: '800', color: Colors.onSurface, marginBottom: 4, letterSpacing: 0.2 },
  refBody: { fontSize: FontSize.labelMd, color: Colors.onSurfaceVariant, lineHeight: 17 },
  refWhere: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 4, fontStyle: 'italic' },
  matLink: { fontSize: FontSize.labelMd, color: Colors.blue, marginTop: 4, lineHeight: 17 },

  // Cierre de sesión (formulario al final de la cola · study_progress)
  cBox: { backgroundColor: Colors.gold + '0D', borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Hairline.accentSoft, borderLeftWidth: 3, borderLeftColor: Colors.gold, ...Elevation.sm },
  cTitle: { fontSize: FontSize.labelMd, fontWeight: '900', color: Colors.gold, letterSpacing: 0.8 },
  cPct: { fontSize: FontSize.titleMd, fontWeight: '900', letterSpacing: 0.3 },
  cPctSub: { fontSize: FontSize.labelSm, color: Colors.muted, fontWeight: '700' },
  cHint: { fontSize: FontSize.labelSm, color: Colors.muted, marginTop: 3, lineHeight: 15, fontStyle: 'italic' },
  cChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: Spacing.sm },
  cChip: { borderWidth: 1, borderColor: Hairline.soft, backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.full, paddingVertical: 4, paddingHorizontal: 10, ...webTransition },
  cChipOn: { borderColor: Colors.gold + '99', backgroundColor: Colors.gold + '22' },
  cChipText: { fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.muted, letterSpacing: 0.3 },
  cChipTextOn: { color: Colors.gold },
  cRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: Spacing.sm },
  cField: { gap: 3 },
  cFieldLabel: { fontSize: 9, fontWeight: '800', color: Colors.smallLabel, letterSpacing: 0.6, textTransform: 'uppercase' },
  cFieldHint: { fontSize: 8, color: Colors.muted },
  cInput: { height: 34, backgroundColor: Colors.surfaceContainerHighest, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Hairline.medium, color: Colors.onSurface, textAlign: 'center', fontSize: FontSize.bodyMd, fontWeight: '800', paddingVertical: 0, paddingHorizontal: 8, ...(Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}) },
  cSubTitle: { fontSize: 9, fontWeight: '900', color: Colors.brass, letterSpacing: 1, marginTop: Spacing.md, marginBottom: 4 },
  cGroup: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 4 },
  cGroupName: { width: 66, fontSize: FontSize.labelSm, fontWeight: '900', letterSpacing: 0.4, marginTop: 14 },
  cGroupCells: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cErr: { fontSize: FontSize.labelSm, color: Colors.coral, fontWeight: '700', marginTop: 6 },
  cWarn: { fontSize: FontSize.labelSm, color: Colors.brass, marginTop: 6, lineHeight: 15 },
  cBtnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: Spacing.md, alignItems: 'center' },
  cBtn: { backgroundColor: Colors.gold, borderRadius: BorderRadius.md, paddingVertical: 8, paddingHorizontal: 14 },
  cBtnText: { fontSize: FontSize.labelMd, fontWeight: '900', color: '#1A1408', letterSpacing: 0.3 },
  cBtnGhost: { borderWidth: 1, borderColor: Hairline.soft, backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.md, paddingVertical: 7, paddingHorizontal: 10 },
  cBtnGhostText: { fontSize: FontSize.labelSm, fontWeight: '800', color: Colors.blue, letterSpacing: 0.2 },
  cEstado: { fontSize: FontSize.labelSm, fontWeight: '700', marginTop: Spacing.sm, lineHeight: 16 },
  cMono: { backgroundColor: Colors.surfaceContainerLowest, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Hairline.soft, padding: Spacing.sm, marginTop: Spacing.sm, gap: 4 },
  cMonoText: { fontSize: 10.5, color: Colors.onSurfaceVariant, lineHeight: 15 },
  cListRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, borderTopWidth: 1, borderTopColor: Hairline.soft },
  cListText: { flex: 1, fontSize: FontSize.labelSm, color: Colors.onSurfaceVariant },
  cListBadge: { fontSize: 9, fontWeight: '800', letterSpacing: 0.3 },
  cListAction: { fontSize: 9, fontWeight: '800', color: Colors.blue, letterSpacing: 0.3 },
});
