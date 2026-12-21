import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet, Linking } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import { setNavIntent } from '../../lib/navIntent';
import {
  AURUM_PLAN_META, AURUM_DIAS, DiaAurum, AurumBloque, aurumDiaDe, aurum7d,
  AURUM_FORMATO_ICON, AURUM_TAG_LABEL, aurumObsUrl, AURUM_LIVIANO_CASO,
} from '../../lib/aurumDailyPlan';
import {
  AurumRubricaStore, AurumRubricaScore, aurumRubricaKey, loadAurumRubrica, saveAurumRubrica,
} from '../../lib/aurumData';
import { agruparProgreso, planHoyD, progresoGlobal, GrupoProgreso, claveGrupoDeHoy } from '../../lib/studyProgress';
import { fechaPlanDe, fechaRealDe } from '../../lib/fechasV6';
import { aurumRacha, aurumHoyReal } from '../../lib/aurumProgreso'; // racha por día REAL (como synapseProgreso)
import { useHoyReal, useSelDeHoy } from '../../lib/useHoyReal'; // c45: la pestaña abierta de un día para otro vuelve a la fila de hoy
import {
  AurumColors as C, AurumRadius as R, AurumSpacing as S, AurumType as T, withAlpha,
} from '../../theme/aurumTheme';
import { Elevation, Motion, Hairline } from '../../theme/tokens';
import { AurumChip, AurumLabel, AurumPanel, AurumProgressBar, AurumButton, AurumRise, useAurumHover, AurumRubricaPitch } from './aurumVisuals';
import GuiaBloqueCard from '../GuiaBloqueCard';
import { moverGuia, aMinutos } from '../../lib/guia'; // v7.05b (revisión): la sesión a hora fija (sáb 26-dic 15:45) a su hora real, como el Home
import { reemplazosCorrida } from '../../lib/corridaTexto'; // v6.10g: la guía de un día de plan pintada en su día real («mañana», «ayer», corrida_s1.reemplazos), como el Home y el hub MIR
import { guiaAurumDe, franjaExtraDe } from '../../lib/rutinaGuia'; // v6.02c (E5): vídeo CONCRETO + drill + lectura L en los minutos libres, con minutos

/**
 * AurumTodayPlan — motor día a día (130 días · 26 semanas, L-V), rediseño PREMIUM.
 * Misión destacada con anillo/tiempo, núcleo audaz (A=ver, PRAC=la caja negra del
 * closer), lectura distinta para huecos, completar satisfactorio y vistas 7 días /
 * 26 semanas elegantes. Todo el look sale de src/theme/aurumTheme.ts. Data/wiring
 * intactos: PlanKey 'aurum', AURUM_* y studyProgress sin tocar.
 * v6.00 (6-oct-2026 · V6_ESPEC §E · DJ-4): desde el lun 4-ene-2027 (AURUM_PLAN_META.min30Desde, campo `min30` de la fila) la sesión es
 * 30' (14:15-14:45) = núcleo; los bloques extra quedan opcionales · fin jue 15-abr-2027 (130 lecciones, sin recortar).
 * v6.05 (24-oct-2026 · D1 = lun 26-oct): fin mar 4-may-2027 (AURUM_PLAN_META.fin; D129-D130 = lun 3 / mar 4-may, ya en el SERUMS), mismas 130 lecciones; min30 sigue desde el lun 4-ene.
 * v6.07 (8-nov-2026 · D1 = lun 9-nov): fin mar 18-may-2027 (AURUM_PLAN_META.fin; D119-D130 = lun 3 → mar 18-may, ya en el SERUMS: 30′ en tiempo muerto tras el R↔D), mismas 130 lecciones; min30 sigue desde el lun 4-ene.
 * v6.06 (31-oct-2026 · D1 = lun 2-nov): fin mar 11-may-2027 (AURUM_PLAN_META.fin; D124-D130 = lun 3 → mar 11-may, ya en el SERUMS: 30′ en tiempo muerto tras el R↔D), mismas 130 lecciones; min30 sigue desde el lun 4-ene.
 * v6.03 (20-oct-2026 · D1 = mié 21-oct): fin jue 29-abr-2027 (AURUM_PLAN_META.fin), mismas 130 lecciones; min30 sigue desde el lun 4-ene.
 * v6.02 (17-oct-2026 · D1 = lun 19-oct): fin mar 27-abr-2027 (AURUM_PLAN_META.fin), mismas 130 lecciones; min30 sigue desde el lun 4-ene.
 * v6.02c (18-oct-2026, E5): «🧭 Guía de la hora» (src/lib/rutinaGuia.ts) bajo la misión: vídeo concreto (semana 1) o regla fija de elección,
 *  drill, lectura L dentro de los minutos libres de la hora y cierre, con minutos que suman la franja.
 * v6.01 (10-oct-2026 · D1 = lun 12-oct): fin mar 20-abr-2027 (AURUM_PLAN_META.fin), mismas 130 lecciones; min30 sigue desde el lun 4-ene.
 */
/** v6.00: ventana y duración de la sesión de una fila (min30 → 30' núcleo, 14:15-14:45). */
export function aurumVentanaDe(dia: { min30?: boolean; fecha?: string }): string {
  // v7.05b (revisión): una sesión a hora fija de fin de semana (corrida_s1.extra › aurum: sáb 26-dic 15:45-16:45) va a SU hora, no a la de entre semana
  const fx = dia.fecha ? franjaExtraDe(dia.fecha, 'aurum') : null;
  if (fx) return `${fx.ini}–${fx.fin}`;
  return dia.min30 ? '14:15–14:45' : AURUM_PLAN_META.ventana;
}
/** v7.05b (revisión): la guía de AURUM la escribe rutinaGuia a la hora de PLAN (14:15) y el Home la mueve a la del bloque; el hub, igual en un día a hora fija. */
function guiaAurumHubDe(fecha: string) {
  const g = guiaAurumDe(fecha), fx = franjaExtraDe(fecha, 'aurum');
  if (!g || !fx) return g;
  const d = aMinutos(fx.ini) - aMinutos(g.franja.split('–')[0] ?? fx.ini);
  return d ? moverGuia(g, d) : g;
}
export function aurumMinTxt(dia: { min: number; min30?: boolean }): string { return dia.min30 ? "30' (núcleo)" : `${dia.min} min`; }
const isWeb = Platform.OS === 'web';
function openUrl(u: string) { Linking.openURL(u).catch(() => {}); }
/** «Hoy» para ELEGIR LA FILA del plan (AurumTodayPlan · AurumHub): la fecha de plan, no la del reloj. */
export function aurumTodayISO(): string {
  // v6.02d: semana 1 corrida → fila de la fecha de plan
  try { const d = new Date(); const z = (n: number) => String(n).padStart(2, '0'); return fechaPlanDe(`${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, 'aurum'); }
  catch { return AURUM_PLAN_META.inicio; }
}
function fmtFecha(iso: string): string {
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  try { const d = new Date(iso + 'T12:00:00'); return `${dias[d.getDay()]} ${iso.slice(8, 10)}-${iso.slice(5, 7)}`; } catch { return iso; }
}
// Acento por tag de bloque (desde tokens)
function tagAccent(tag: AurumBloque['tag']): string {
  return tag === 'A' ? C.coreAccent : tag === 'PRAC' ? C.pracAccent : C.lecturaAccent;
}

// ── Bloque (A=ver / PRAC=drill / L=lectura) — tarjeta audaz ──────────────────
function BloqueRow({ b, obsNota }: { b: AurumBloque; obsNota?: string }) {
  const accent = tagAccent(b.tag);
  const isPrac = b.tag === 'PRAC';
  const obs = isPrac ? aurumObsUrl(obsNota) : null;
  const { hovered, hoverProps } = useAurumHover();
  const inner = (
    <>
      <View style={[st.blkIconWrap, { backgroundColor: withAlpha(accent, 0.14), borderColor: withAlpha(accent, 0.4) }]}>
        <Text style={st.blkIcon}>{AURUM_FORMATO_ICON[b.formato]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={st.blkTagRow}>
          <Text style={[st.blkTag, { color: accent }]}>{AURUM_TAG_LABEL[b.tag]}</Text>
          {b.real ? <AurumChip label="link verificado" color={C.success} size="sm" /> : <AurumChip label="verifica el link" color={C.warn} size="sm" />}
          {obs ? (
            <TouchableOpacity activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }} onPress={() => openUrl(obs)}>
              <AurumChip label="◆ Obsidian" color={C.obsidian} size="sm" />
            </TouchableOpacity>
          ) : null}
        </View>
        <Text style={st.blkMat}>{b.material}</Text>
        <Text style={st.blkLec}>{b.leccion}</Text>
        {b.dur ? <Text style={st.blkDur}>⏱ {b.dur}</Text> : null}
      </View>
      {b.url ? (
        <View style={[st.verBtn, { borderColor: withAlpha(accent, 0.6), backgroundColor: withAlpha(accent, 0.1) }]}>
          <Text style={[st.verTxt, { color: accent }]}>abrir ↗</Text>
        </View>
      ) : null}
    </>
  );
  const cardStyle = [
    st.blk,
    { borderLeftColor: accent },
    isPrac ? { backgroundColor: withAlpha(C.pracAccent, 0.07), borderColor: withAlpha(C.pracAccent, 0.3) } : null,
    hovered && isWeb ? ({ borderColor: withAlpha(accent, 0.5), transform: [{ translateX: 2 }], ...Elevation.md } as any) : null,
    isWeb ? ({ transition: `all ${Motion.base}` } as any) : null,
  ];
  if (isPrac) {
    return (
      <View>
        <View style={st.pracBanner}><Text style={st.pracBannerTxt}>◆ LA CAJA NEGRA DEL CLOSER — graba, role-play, revisa</Text></View>
        {!b.url
          ? <View style={cardStyle}>{inner}</View>
          : <TouchableOpacity activeOpacity={0.85} {...(hoverProps as any)} onPress={() => openUrl(b.url!)} style={cardStyle}>{inner}</TouchableOpacity>}
      </View>
    );
  }
  if (!b.url) return <View style={cardStyle}>{inner}</View>;
  return <TouchableOpacity activeOpacity={0.85} {...(hoverProps as any)} onPress={() => openUrl(b.url!)} style={[cardStyle, isWeb ? ({ cursor: 'pointer' } as any) : null]}>{inner}</TouchableOpacity>;
}

// ── LIVIANO — variante del drill (1 de cada 5, F3-F6): venta ÉTICA de un programa médico ──
// Mismo paciente que el caso de la Academia (livianoCasos.ts LIV_CASOS 15/16); cifras de LIVIANO_OFERTA.
function LivianoCard({ dia }: { dia: DiaAurum }) {
  const [verPaciente, setVerPaciente] = useState(false);
  const lv = dia.liviano!;
  const acc = C.lecturaAccent;
  return (
    <View style={[st.livBox, { borderColor: withAlpha(acc, 0.5) }]}>
      <View style={st.livHead}>
        <Text style={[st.livKicker, { color: acc }]}>◆ VARIANTE LIVIANO · 1 de cada 5 drills · venta ética de un programa médico</Text>
        <AurumChip label={`${lv.min}'`} color={acc} size="sm" />
      </View>
      <Text style={st.livTxt}>{lv.texto}</Text>
      {lv.pitch ? (
        <View style={[st.livPitch, { borderColor: withAlpha(C.gold, 0.45), backgroundColor: withAlpha(C.gold, 0.08) }]}>
          <Text style={st.livPitchTxt}>🎙 {lv.pitch}</Text>
        </View>
      ) : null}
      <TouchableOpacity activeOpacity={0.8} onPress={() => setVerPaciente((v) => !v)} style={isWeb ? ({ cursor: 'pointer' } as any) : null}>
        <Text style={[st.livMeta, { color: acc }]}>{verPaciente ? '▾' : '▸'} paciente · KPI · límite ético</Text>
      </TouchableOpacity>
      {verPaciente ? (
        <View style={{ marginTop: 6, gap: 5 }}>
          <Text style={st.livMeta}><Text style={{ color: C.text, fontWeight: T.weight.bold }}>Paciente: </Text>{AURUM_LIVIANO_CASO.paciente}</Text>
          <Text style={st.livMeta}><Text style={{ color: C.text, fontWeight: T.weight.bold }}>KPI: </Text>{AURUM_LIVIANO_CASO.kpi}</Text>
          <Text style={st.livMeta}><Text style={{ color: C.text, fontWeight: T.weight.bold }}>Cifras: </Text>{AURUM_LIVIANO_CASO.valueStack} · {AURUM_LIVIANO_CASO.ancla}</Text>
          <Text style={st.livMeta}><Text style={{ color: C.warn, fontWeight: T.weight.bold }}>Límite ético: </Text>{AURUM_LIVIANO_CASO.limiteEtico}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ── HOY — misión destacada + núcleo + lectura ───────────────────────────────
function HoyView({ dia, hoyD, done, onToggle, onGoBiblioteca, rubrica, onSaveRubrica }: {
  dia: DiaAurum; hoyD: number; done: Set<number>; onToggle: (d: number) => void; onGoBiblioteca: () => void;
  rubrica: AurumRubricaStore; onSaveRubrica: (s: AurumRubricaScore) => void;
}) {
  const hecho = done.has(dia.d);
  const diaReal = fechaRealDe(dia.fecha, 'aurum');
  const futura = !hecho && diaReal > aurumHoyReal(); // sesión de un día real que aún no llega (lun 23-nov pinta la del mar 24): su ✓ va ese día
  const faseDias = AURUM_DIAS.filter((x) => x.faseId === dia.faseId);
  const fasePct = Math.round((faseDias.filter((x) => done.has(x.d)).length / faseDias.length) * 100);
  const semDias = AURUM_DIAS.filter((x) => x.semana === dia.semana);
  const semHechos = semDias.filter((x) => done.has(x.d)).length;
  const racha = aurumRacha(done); // días REALES seguidos con ✓ en su sesión (con el alias las filas no van día a día)
  const obsUrl = aurumObsUrl(dia.obs);
  const coreBloques = dia.bloques.filter((b) => b.slot === 'core');
  const lecturaBloques = dia.bloques.filter((b) => b.slot === 'lectura');
  return (
    <View>
      {/* mini-stats reales */}
      <View style={st.statsRow}>
        <View style={st.statCard}><Text style={[st.statVal, { color: racha > 0 ? C.pracAccent : C.textMute }]}>{racha > 0 ? `🔥 ${racha}` : '—'}</Text><Text style={st.statLbl}>racha (días ✓)</Text></View>
        <View style={st.statCard}><Text style={[st.statVal, { color: C.text }]}>{semHechos}/{semDias.length}</Text><Text style={st.statLbl}>semana {dia.semana}/{AURUM_PLAN_META.semanas}</Text></View>
        <View style={st.statCard}><Text style={[st.statVal, { color: fasePct > 0 ? C.success : C.textMute }]}>{fasePct}%</Text><Text style={st.statLbl}>{dia.faseId.toUpperCase()} real</Text></View>
      </View>

      {/* MISIÓN DEL DÍA — tarjeta destacada */}
      <AurumRise>
        <AurumPanel accent={C.gold} glow={!hecho} style={[st.misionCard, hecho ? { borderColor: withAlpha(C.success, 0.5) } : null]}>
          <View style={st.misionTop}>
            <AurumChip label={dia.fase.split('·')[0].trim()} color={C.gold} size="sm" />
            <AurumChip label={`Semana ${dia.semana}`} color={C.textMute} size="sm" />
            {obsUrl ? (
              <TouchableOpacity activeOpacity={0.7} hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }} onPress={() => openUrl(obsUrl)}>
                <AurumChip label="◆ Obsidian" color={C.obsidian} size="sm" />
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={[st.timeBadge, hecho ? { borderColor: withAlpha(C.success, 0.5), backgroundColor: withAlpha(C.success, 0.12) } : null]}>
            <Text style={[st.timeBadgeTxt, hecho && { color: C.success }]}>⏱️ {aurumMinTxt(dia)} · {aurumVentanaDe(dia)}</Text>
          </View>
          <Text style={st.misionKicker}>Misión del día {dia.d}</Text>
          <Text style={st.misionTitle}>{dia.titulo}</Text>

          {/* barra de progreso de la fase */}
          <View style={{ marginTop: S.md }}>
            <View style={st.misionBarHead}>
              <Text style={st.misionBarLbl}>{dia.faseId.toUpperCase()} · progreso real</Text>
              <Text style={[st.misionBarPct, { color: fasePct > 0 ? C.gold : C.textMute }]}>{fasePct}%</Text>
            </View>
            <AurumProgressBar pct={fasePct} />
          </View>

          {futura ? (
            <View style={st.futuraBox}><Text style={st.futuraTxt}>es la sesión del {fmtFecha(diaReal)}: el ✓ se marca ese día</Text></View>
          ) : (
            <AurumButton
              label={hecho ? '✓ Misión completada' : '○ Marcar misión como completada'}
              onPress={() => onToggle(dia.d)}
              accent={hecho ? C.success : C.gold}
              full
              style={{ marginTop: S.md }}
            />
          )}
        </AurumPanel>
      </AurumRise>

      {/* v6.02c (E5) · guía de la hora: qué ver (vídeo concreto) · cuánto (minutos) · cómo (drill, lectura, cierre) */}
      {(() => { const g = guiaAurumHubDe(dia.fecha); return g ? <AurumRise delay={20}><View style={{ marginTop: S.lg }}><GuiaBloqueCard g={reemplazosCorrida(g, dia.fecha)} color={C.gold} /></View></AurumRise> : null; })()}

      {/* NÚCLEO */}
      <AurumLabel style={{ marginTop: S.lg }}>Núcleo de hoy · {aurumMinTxt(dia)} en {aurumVentanaDe(dia)} (ver + practicar tu pitch){dia.min30 ? ' · lo que exceda los 30\' es opcional (DJ-4)' : ''}</AurumLabel>
      {coreBloques.map((b, i) => <AurumRise key={`c${i}`} delay={40 + i * 30}><BloqueRow b={b} obsNota={dia.obs} /></AurumRise>)}

      {/* VARIANTE LIVIANO (viernes de F3-F6 · 1 de cada 5 drills) */}
      {dia.liviano ? <AurumRise delay={90}><LivianoCard dia={dia} /></AurumRise> : null}

      {/* CIERRE DE FASE → PITCH vN: rúbrica de 6 ítems (score /12 persistido en 'jmd-aurum-rubrica') */}
      {dia.pitch ? (
        <AurumRise delay={110}>
          <View>
            <AurumLabel style={{ marginTop: S.lg }}>🎙 Cierre de fase · graba tu PITCH v{dia.pitch} y puntúalo con la rúbrica (no vale "grabé": vale el score)</AurumLabel>
            <AurumRubricaPitch
              pitch={dia.pitch} variante="base"
              titulo={`PITCH v${dia.pitch} · ${dia.titulo}`}
              initial={rubrica[aurumRubricaKey(dia.pitch, 'base')]}
              onSave={onSaveRubrica}
            />
            {dia.liviano?.pitch ? (
              <AurumRubricaPitch
                pitch={dia.pitch} variante="liviano"
                titulo={dia.liviano.pitch}
                initial={rubrica[aurumRubricaKey(dia.pitch, 'liviano')]}
                onSave={onSaveRubrica}
              />
            ) : null}
          </View>
        </AurumRise>
      ) : null}

      {/* LECTURA — visualmente distinto */}
      {lecturaBloques.length ? (
        <View style={st.lecturaBox}>
          <Text style={st.lecturaHead}>📚 Para tus huecos (viaje / lectura) · fuera de la hora del núcleo</Text>
          {lecturaBloques.map((b, i) => <AurumRise key={`l${i}`} delay={40 + i * 30}><BloqueRow b={b} obsNota={dia.obs} /></AurumRise>)}
          <TouchableOpacity activeOpacity={0.85} onPress={onGoBiblioteca}
            style={[st.bibBtn, isWeb ? ({ cursor: 'pointer', transition: `all ${Motion.base}` } as any) : null]}>
            <Text style={st.bibBtnTxt}>📚 ver en Biblioteca</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

// ── 7 DÍAS ───────────────────────────────────────────────────────────────────
function SieteView({ fromD, hoyD, done, onPick }: { fromD: number; hoyD: number; done: Set<number>; onPick: (d: number) => void }) {
  const win = aurum7d(fromD);
  return (
    <View>
      <AurumLabel>📆 Próximos 7 días · toca un día para abrirlo</AurumLabel>
      {win.map((x, i) => {
        const a = x.bloques[0];
        const hecho = done.has(x.d);
        const now = x.d === hoyD;
        const acc = hecho ? C.success : now ? C.gold : C.textMute;
        return (
          <AurumRise key={x.d} delay={i * 28}>
            <TouchableOpacity activeOpacity={0.85} onPress={() => onPick(x.d)}
              style={[st.d7, { borderLeftColor: acc }, now && { backgroundColor: withAlpha(C.gold, 0.06) }, isWeb ? ({ cursor: 'pointer' } as any) : null]}>
              <View style={[st.d7Day, { borderColor: withAlpha(acc, 0.5), backgroundColor: withAlpha(acc, 0.12) }]}>
                <Text style={[st.d7DayTxt, { color: acc }]}>{hecho ? '✓' : `D${x.d}`}</Text>
              </View>
              <Text style={st.d7fecha}>{fmtFecha(fechaRealDe(x.fecha, 'aurum'))}</Text>{/* v6.02d: fecha real visible (semana corrida) */}
              <View style={{ flex: 1 }}>
                <Text style={st.d7sub} numberOfLines={1}>{x.titulo}</Text>
                <Text style={st.d7sys} numberOfLines={1}>{a.material} — {a.leccion}</Text>
              </View>
              <Text style={[st.d7go, { color: acc }]}>→</Text>
            </TouchableOpacity>
          </AurumRise>
        );
      })}
    </View>
  );
}

// ── 26 SEMANAS ────────────────────────────────────────────────────────────────
function SemanaCard({ g, hoyD, onPick, done, onToggle }: { g: GrupoProgreso<DiaAurum>; hoyD: number; onPick: (d: number) => void; done: Set<number>; onToggle: (d: number) => void }) {
  const [open, setOpen] = useState(g.estado === 'en-curso');
  const estadoTxt = g.estado === 'completado' ? '✓ completada' : g.estado === 'en-curso' ? `en curso · ${g.pct}%` : 'pendiente';
  const estadoColor = g.estado === 'completado' ? C.success : g.estado === 'en-curso' ? C.gold : C.textMute;
  const hoyReal = aurumHoyReal();
  return (
    <AurumPanel style={[st.semCard, { borderColor: withAlpha(C.gold, g.estado === 'en-curso' ? 0.5 : 0.18) }]}>
      <TouchableOpacity activeOpacity={0.85} onPress={() => setOpen((o) => !o)} style={isWeb ? ({ cursor: 'pointer' } as any) : null}>
        <View style={st.semHead}>
          <Text style={st.semTitle} numberOfLines={1}>{open ? '▾' : '▸'} {g.clave}</Text>
          <Text style={[st.semCount, { color: estadoColor }]}>{g.hechos}/{g.total}</Text>
        </View>
        <AurumProgressBar pct={g.pct} height={7} />
        <Text style={[st.semEstado, { color: estadoColor }]}>{estadoTxt}</Text>
      </TouchableOpacity>
      {open && (
        <View style={{ marginTop: S.sm }}>
          {g.dias.map((x) => {
            const hecho = done.has(x.d), now = x.d === hoyD;
            const futura = !hecho && fechaRealDe(x.fecha, 'aurum') > hoyReal; // sesión de un día real que aún no llega: su ✓ va ese día (desmarcar sí se puede)
            return (
              <View key={x.d} style={[st.diaRow, now && { backgroundColor: withAlpha(C.gold, 0.08) }]}>
                <TouchableOpacity activeOpacity={0.7} disabled={futura} onPress={() => onToggle(x.d)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}>
                  <Text style={[st.diaChk, { color: hecho ? C.success : withAlpha('#FFFFFF', futura ? 0.1 : 0.25) }]}>{hecho ? '☑' : '☐'}</Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.85} onPress={() => onPick(x.d)} style={st.diaRowMain}>
                  <Text style={[st.diaRowD, { color: hecho ? C.success : now ? C.gold : C.textMute }]}>{now ? '▶' : ''} D{x.d}</Text>
                  <Text style={st.diaRowTxt} numberOfLines={1}>{x.titulo}</Text>
                  <Text style={st.diaRowGo}>→</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}
    </AurumPanel>
  );
}

function TemarioView({ hoyD, onPick, done, onToggle }: { hoyD: number; onPick: (d: number) => void; done: Set<number>; onToggle: (d: number) => void }) {
  const grupos = agruparProgreso(AURUM_DIAS, (x) => `Semana ${x.semana} · ${x.faseId.toUpperCase()}`, hoyD, done);
  const glob = progresoGlobal(AURUM_DIAS, done);
  return (
    <View>
      <AurumPanel accent={C.gold} style={st.globCard}>
        <View style={st.globHead}>
          <Text style={st.globTitle}>🗺️ {AURUM_PLAN_META.semanas} semanas · progreso real</Text>
          <Text style={[st.globPct, { color: C.gold }]}>{glob.pct}%</Text>
        </View>
        <AurumProgressBar pct={glob.pct} height={9} />
        <Text style={st.globSub}>{glob.hechos}/{glob.total} misiones · 7 fases · L-V · empieza en 0% (avance manual real)</Text>
      </AurumPanel>
      {grupos.map((g) => <SemanaCard key={claveGrupoDeHoy(g, hoyD)} g={g} hoyD={hoyD} onPick={onPick} done={done} onToggle={onToggle} />)}
      <Text style={st.note}>☑ marca una misión como completada (se guarda en este dispositivo y se sincroniza con Supabase, tabla plan_checks: lo ves en tus otros dispositivos). ▶ = día de hoy. ☐ tenue = sesión de un día que aún no llega: se marca ese día. Regenerar el plan: node DATA/_scripts/gen_aurum_plan.js.</Text>
    </View>
  );
}

// ── Sub-tab del motor (HOY / 7d / 26 sem) ───────────────────────────────────
function ViewTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}
      style={[st.subTab, active && { backgroundColor: withAlpha(C.gold, 0.14), borderColor: withAlpha(C.gold, 0.5) }, isWeb ? ({ cursor: 'pointer' } as any) : null]}>
      <Text style={[st.subTabTxt, active && { color: C.gold }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function AurumTodayPlan({ done, onToggle, isDesktop = false, rubrica, onSaveRubrica }: {
  done: Set<number>; onToggle: (d: number) => void; isDesktop?: boolean;
  /** store de rúbrica compartido con AurumHub (gráfica v1→v7); si no llega, se gestiona aquí desde localStorage */
  rubrica?: AurumRubricaStore; onSaveRubrica?: (s: AurumRubricaScore) => void;
}) {
  // En desktop el árbol NO tiene NavigationContainer (DesktopLayout usa estado propio);
  // leer el contexto con useContext NO lanza (devuelve undefined) → en desktop es no-op,
  // en móvil/tablet sigue navegando. Antes usábamos useNavigation() que CRASHEABA en desktop.
  const navigation = React.useContext(NavigationContext) as any;
  // rúbrica: usa el store del padre si existe; si no, uno local persistido ('jmd-aurum-rubrica')
  const [rubLocal, setRubLocal] = useState<AurumRubricaStore>(() => loadAurumRubrica());
  const rubStore = rubrica ?? rubLocal;
  const saveRub = onSaveRubrica ?? ((s: AurumRubricaScore) => setRubLocal((prev) => {
    const n = { ...prev, [aurumRubricaKey(s.pitch, s.variante)]: s }; saveAurumRubrica(n); return n;
  }));
  const hoyReal = useHoyReal(); // c45 (A): repinta al cambiar el día real (medianoche, focus, visibilitychange)
  const iso = fechaPlanDe(hoyReal, 'aurum'); // = aurumTodayISO() del mismo día
  const hoyD = planHoyD(AURUM_DIAS, iso, 'aurum');
  const todayDia = aurumDiaDe(iso) || AURUM_DIAS.find((x) => x.d === hoyD) || AURUM_DIAS[0];
  const [sel, setSel] = useSelDeHoy(hoyReal, todayDia.d); // vuelve a la fila de hoy cuando cambia el día
  const [view, setView] = useState<'hoy' | '7d' | 'temario'>('hoy');
  const dia = AURUM_DIAS.find((x) => x.d === sel) || AURUM_DIAS[0];
  const esHoy = dia.fecha === iso;
  const pickDay = (d: number) => { setSel(d); setView('hoy'); };
  // deep-link AURUM (lectura) → Home/Biblioteca: marca la intención y salta a la pestaña Home
  const goBiblioteca = () => { setNavIntent('biblioteca'); navigation?.navigate?.('Home'); };

  return (
    <View>
      {/* navegador de día */}
      <View style={st.navRow}>
        <TouchableOpacity activeOpacity={0.7} onPress={() => setSel((s) => Math.max(1, s - 1))} style={st.navArrow}><Text style={st.navArrowTxt}>◄</Text></TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={st.navDay}>Día {dia.d}/{AURUM_PLAN_META.totalDias}{esHoy ? ' · HOY' : ''}</Text>
          {/* v6.02d: fecha real visible (semana corrida) */}
          <Text style={st.navFecha}>{fmtFecha(fechaRealDe(dia.fecha, 'aurum'))} · {fechaRealDe(dia.fecha, 'aurum')}</Text>
        </View>
        <TouchableOpacity activeOpacity={0.7} onPress={() => setSel((s) => Math.min(AURUM_PLAN_META.totalDias, s + 1))} style={st.navArrow}><Text style={st.navArrowTxt}>►</Text></TouchableOpacity>
      </View>
      {!esHoy && <TouchableOpacity activeOpacity={0.8} onPress={() => setSel(todayDia.d)} style={st.hoyBtn}><Text style={st.hoyBtnTxt}>↩ volver a HOY</Text></TouchableOpacity>}

      <View style={st.subTabs}>
        <ViewTab label="⚡ HOY" active={view === 'hoy'} onPress={() => setView('hoy')} />
        <ViewTab label="📆 7 días" active={view === '7d'} onPress={() => setView('7d')} />
        <ViewTab label="🗺️ 26 semanas" active={view === 'temario'} onPress={() => setView('temario')} />
      </View>

      <AurumPanel style={[st.motorBox, isDesktop && { padding: S.xl }]}>
        {view === 'hoy' ? <HoyView dia={dia} hoyD={hoyD} done={done} onToggle={onToggle} onGoBiblioteca={goBiblioteca} rubrica={rubStore} onSaveRubrica={saveRub} />
          : view === '7d' ? <SieteView fromD={dia.d} hoyD={hoyD} done={done} onPick={pickDay} />
            : <TemarioView hoyD={hoyD} onPick={pickDay} done={done} onToggle={onToggle} />}
      </AurumPanel>
    </View>
  );
}

const st = StyleSheet.create({
  // navegador
  navRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border, padding: S.sm, marginBottom: S.xs },
  navArrow: { width: 42, height: 42, borderRadius: R.sm, backgroundColor: withAlpha('#FFFFFF', 0.05), alignItems: 'center', justifyContent: 'center' },
  navArrowTxt: { fontSize: 16, color: C.gold, fontWeight: T.weight.extrabold },
  navDay: { fontSize: T.size.subtitle, fontWeight: T.weight.extrabold, color: C.text },
  navFecha: { fontSize: T.size.micro, color: C.textMute, marginTop: 1 },
  hoyBtn: { alignSelf: 'center', marginBottom: S.sm },
  hoyBtnTxt: { fontSize: T.size.micro, color: C.gold, fontWeight: T.weight.bold },

  // sub-tabs
  subTabs: { flexDirection: 'row', gap: 7, marginBottom: S.sm, flexWrap: 'wrap' },
  subTab: { flexGrow: 1, paddingVertical: 9, paddingHorizontal: 10, borderRadius: R.sm, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
  subTabTxt: { fontSize: T.size.caption, fontWeight: T.weight.bold, color: C.textMute },

  motorBox: { marginBottom: S.xl, padding: S.lg },

  // mini-stats
  statsRow: { flexDirection: 'row', gap: 7, marginBottom: S.md },
  statCard: { flex: 1, backgroundColor: C.surfaceAlt, borderRadius: R.sm, borderWidth: 1, borderColor: C.border, paddingVertical: 9, paddingHorizontal: 6, alignItems: 'center' },
  statVal: { fontSize: T.size.subtitle, fontWeight: T.weight.black },
  statLbl: { fontSize: T.size.nano, color: C.textMute, marginTop: 2, textAlign: 'center' },

  // misión
  misionCard: { padding: S.lg, marginBottom: S.sm },
  futuraBox: { marginTop: S.md, paddingVertical: 10, paddingHorizontal: S.md, borderRadius: R.md, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
  futuraTxt: { fontSize: T.size.micro, color: C.textMute, fontWeight: T.weight.bold, textAlign: 'center' },
  misionTop: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  timeBadge: { alignSelf: 'flex-start', marginTop: S.md, borderWidth: 1, borderColor: withAlpha(C.gold, 0.5), backgroundColor: withAlpha(C.gold, 0.12), borderRadius: R.sm, paddingVertical: 5, paddingHorizontal: 11 },
  timeBadgeTxt: { fontSize: T.size.caption, fontWeight: T.weight.extrabold, color: C.goldSoft, letterSpacing: 0.3 },
  misionKicker: { fontSize: T.size.micro, fontWeight: T.weight.extrabold, color: C.textMute, letterSpacing: 1, marginTop: S.md },
  misionTitle: { fontSize: T.size.titleXl, fontWeight: T.weight.black, color: C.text, marginTop: 4, lineHeight: 30 },
  misionBarHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  misionBarLbl: { fontSize: T.size.nano, fontWeight: T.weight.bold, color: C.textMute, letterSpacing: 0.6 },
  misionBarPct: { fontSize: T.size.caption, fontWeight: T.weight.black },

  // bloques
  pracBanner: { alignSelf: 'flex-start', backgroundColor: withAlpha(C.pracAccent, 0.14), borderRadius: R.xs, paddingVertical: 3, paddingHorizontal: 9, marginTop: 6, marginBottom: 5 },
  pracBannerTxt: { fontSize: T.size.nano, fontWeight: T.weight.black, color: C.pracAccent, letterSpacing: 0.5 },
  blk: { backgroundColor: C.surfaceAlt, borderRadius: R.sm, borderWidth: 1, borderColor: C.border, borderLeftWidth: 3, flexDirection: 'row', alignItems: 'center', gap: 11, padding: S.md, marginBottom: 7 },
  blkIconWrap: { width: 38, height: 38, borderRadius: R.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  blkIcon: { fontSize: 18 },
  blkTagRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  blkTag: { fontSize: T.size.nano, fontWeight: T.weight.black, letterSpacing: 0.3 },
  blkMat: { fontSize: T.size.caption, color: C.text, fontWeight: T.weight.bold, marginTop: 3 },
  blkLec: { fontSize: T.size.caption, color: C.textDim, marginTop: 2, lineHeight: 17 },
  blkDur: { fontSize: T.size.nano, color: C.textMute, marginTop: 3 },
  verBtn: { borderWidth: 1, borderRadius: R.sm, paddingVertical: 6, paddingHorizontal: 11, alignItems: 'center' },
  verTxt: { fontSize: T.size.micro, fontWeight: T.weight.extrabold },

  // variante LIVIANO
  livBox: { backgroundColor: withAlpha(C.lecturaAccent, 0.08), borderRadius: R.md, borderWidth: 1, padding: S.md, marginTop: S.sm, marginBottom: 7 },
  livHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 },
  livKicker: { fontSize: T.size.nano, fontWeight: T.weight.black, letterSpacing: 0.5, flex: 1 },
  livTxt: { fontSize: T.size.caption, color: C.textDim, lineHeight: 18 },
  livPitch: { borderWidth: 1, borderRadius: R.sm, paddingVertical: 6, paddingHorizontal: 10, marginTop: S.sm },
  livPitchTxt: { fontSize: T.size.caption, color: C.goldSoft, fontWeight: T.weight.bold, lineHeight: 17 },
  livMeta: { fontSize: T.size.nano, color: C.textMute, marginTop: 6, lineHeight: 14 },

  // lectura
  lecturaBox: { backgroundColor: withAlpha(C.lecturaAccent, 0.06), borderRadius: R.md, borderWidth: 1, borderStyle: 'dashed', borderColor: withAlpha(C.lecturaAccent, 0.4), padding: S.lg, marginTop: S.md },
  lecturaHead: { fontSize: T.size.nano, fontWeight: T.weight.extrabold, color: C.lecturaAccent, letterSpacing: 0.6, marginBottom: S.sm },
  bibBtn: { alignSelf: 'flex-start', marginTop: S.sm, borderWidth: 1, borderColor: withAlpha(C.lecturaAccent, 0.6), backgroundColor: withAlpha(C.lecturaAccent, 0.12), borderRadius: R.sm, paddingVertical: 7, paddingHorizontal: 13 },
  bibBtnTxt: { fontSize: T.size.caption, fontWeight: T.weight.extrabold, color: C.lecturaAccent, letterSpacing: 0.3 },

  // 7 días
  d7: { backgroundColor: C.surfaceAlt, borderRadius: R.sm, borderWidth: 1, borderColor: C.border, borderLeftWidth: 3, flexDirection: 'row', alignItems: 'center', gap: 10, padding: S.sm, marginBottom: 6 },
  d7Day: { minWidth: 42, height: 30, borderRadius: R.xs, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  d7DayTxt: { fontSize: T.size.caption, fontWeight: T.weight.black },
  d7fecha: { fontSize: T.size.micro, color: C.textMute, width: 56 },
  d7sub: { fontSize: T.size.caption, color: C.text, fontWeight: T.weight.semibold },
  d7sys: { fontSize: T.size.nano, color: C.textMute, marginTop: 1 },
  d7go: { fontSize: 17, fontWeight: T.weight.extrabold, width: 18, textAlign: 'center' },

  // 26 semanas
  globCard: { marginBottom: S.sm, padding: S.lg },
  globHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  globTitle: { fontSize: T.size.body, fontWeight: T.weight.extrabold, color: C.text },
  globPct: { fontSize: T.size.subtitle, fontWeight: T.weight.black },
  globSub: { fontSize: T.size.micro, color: C.textMute, marginTop: 6 },
  semCard: { padding: S.md, marginBottom: 7 },
  semHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 },
  semTitle: { fontSize: T.size.bodySm, fontWeight: T.weight.extrabold, color: C.text, flex: 1 },
  semCount: { fontSize: T.size.caption, fontWeight: T.weight.extrabold, marginLeft: 8 },
  semEstado: { fontSize: T.size.micro, fontWeight: T.weight.bold, marginTop: 6 },
  diaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 6, borderRadius: R.xs, borderTopWidth: 1, borderTopColor: C.borderSoft },
  diaRowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  diaChk: { fontSize: 16, width: 22, textAlign: 'center' },
  diaRowD: { fontSize: T.size.micro, fontWeight: T.weight.extrabold, width: 44 },
  diaRowTxt: { flex: 1, fontSize: T.size.caption, color: C.textDim },
  diaRowGo: { fontSize: 14, color: C.textMute, width: 16, textAlign: 'center' },
  note: { fontSize: T.size.micro, color: C.textMute, marginTop: S.sm, lineHeight: 15 },
});
