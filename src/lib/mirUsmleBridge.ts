/**
 * mirUsmleBridge.ts — puente de SOLO LECTURA entre el bloque MIR (15:15) y el Step 1 (mañana).
 *
 * v7.02b (12-dic-2026): el orden MIR es ENAM-primero (Infecciosas → Pediatría → GO → Gastro → Cardio …) y ya NO se alinea con el
 * Step 1: este puente solo informa del homólogo. (Hasta la v7.02 el plan MIR v3 estaba permutado para que cada asignatura
 * PRECEDIERA ~1 semana a su sistema Step 1: clínica en español como prime → mecanismo en inglés 7 días después.)
 * Este módulo hace explícito ese puente para que Joseph no lo tenga que recordar de memoria a las
 * 15:15 tras 6 h de Step 1:
 *  · mirUsmleBridge(fecha) → qué sistema(s) Step 1 tocan ESA semana (DIAS reales de usmleStep1Daily)
 *    + el rango completo del sistema homólogo de la asignatura MIR del día.
 *  · usmleMirParalelo(fecha) → para la UI USMLE: "MIR en paralelo: Enfermedades Infecciosas (D5-D12)".
 * No escribe nada. Otro agente lo integra en UsmleTodayPlan.
 * v6.00 (6-oct-2026 · V6_ESPEC §F r2 · I12): lee los 2 tramos (DIAS → DIAS_TODOS: D1-D60 + T1-T158); los rangos del tramo 2 se
 *   etiquetan «T<n>» (d = 100 + t) y los hitos se detectan con esHito (en el tramo 2 hay hitos con system 'Sprint final').
 * v6.01 (10-oct-2026): sin cambio de lógica (lee DIAS_TODOS): F1 = D1-D57 desde el lun 12-oct; la bioestadística (Psiq) vive en el tramo 2.
 * v6.02 (17-oct-2026): sin cambio de lógica: F1 = D1-D52 desde el lun 19-oct (D52 = NBME 28); Heme/Onco arranca en el D51 (mar 29-dic) y
 *   sigue en el tramo 2 (T3-T7) con la bioestadística (T8): su rango sale de DIAS_TODOS como siempre (D51-T…).
 * v6.03 (20-oct-2026): sin cambio de lógica: F1 = D1-D50 desde el mié 21-oct (D50 = NBME 28); Neuro va de D43 a T3 (su última fila,
 *   EM + meningitis + UNM + tumores SNC, pasó al tramo 2) y Heme/Onco empieza en el tramo 2 (T4-T9): sus rangos salen de DIAS_TODOS.
 * v6.05 (24-oct-2026): sin cambio de lógica: F1 = D1-D47 desde el lun 26-oct (D47 = NBME 28); Neuro va de D43 a T6 (sus 4 últimas filas
 *   pasaron al tramo 2, T3-T6) y Heme/Onco empieza en el tramo 2 (T7-T12): sus rangos salen de DIAS_TODOS. Los rangos MIR los da mirDailyPlan.
 * v6.06 (31-oct-2026): sin cambio de lógica: F1 = D1-D42 desde el lun 2-nov (D35 = NBME 27 · D42 = NBME 28); Endocrino va de D38 a T3 (su
 *   última fila pasó al tramo 2) y Neuro y Heme/Onco viven enteros en el tramo 2 (T4-T11 · T12-T17): sus rangos salen de DIAS_TODOS.
 */
import { DIAS_TODOS, DiaUSMLE, esHito } from './usmleStep1Daily';
import { MIR_DIAS, DiaMIR, mirDiaDe, mirBloques, MIR_TEMAS_TOTAL } from './mirDailyPlan';

export interface SistemaSemana { system: string; dIni: number; dFin: number; fechaIni: string; fechaFin: string; }
export interface RangoSistema { system: string; dIni: number; dFin: number; fechaIni: string; fechaFin: string; }
export interface MirUsmleBridge {
  fecha: string;
  /** asignatura MIR del día (plan D1-D76) o null (colchón, mantenimiento, día libre) */
  mir: { asignatura: string; d: number; dIni: number; dFin: number; usmleSystem: string } | null;
  /** semana L-V de `fecha`: sistemas Step 1 que se estudian (sin los días Assessment) + hitos */
  semana: { lunes: string; viernes: string; sistemas: SistemaSemana[]; hitos: string[] };
  /** rango completo del sistema homólogo en usmleStep1Daily (null si '—' o no existe) */
  homologo: RangoSistema | null;
  /** chip HOY: "Step 1 esta semana: Cardiovascular D6-D10" */
  texto: string;
  /** "Homólogo Step 1 de Cardiología: Cardiovascular D6-D16 (9-nov→23-nov)" (v6.06; v6.05: 2-nov→16-nov · v6.03: 28-oct→11-nov · v6.02: 26-oct→9-nov · v6.01: 19-oct→2-nov · v6.00 y v5.20: 14-oct→28-oct · v5.19: 13-oct→27-oct · v5.18: 12-oct→26-oct) */
  textoHomologo: string;
  /** para UsmleTodayPlan: "MIR en paralelo: Enfermedades Infecciosas (D5-D12)" (v7.02b; antes «Cardiología (D5-D11)») */
  textoUsmle: string;
}

const fmtCorto = (iso: string) => {
  const m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${parseInt(iso.slice(8, 10), 10)}-${m[parseInt(iso.slice(5, 7), 10) - 1] || '?'}`;
};
function lunesDe(iso: string): string {
  try { const d = new Date(iso + 'T12:00:00Z'); const w = d.getUTCDay(); d.setUTCDate(d.getUTCDate() - ((w + 6) % 7)); return d.toISOString().slice(0, 10); } catch { return iso; }
}
function addDias(iso: string, n: number): string {
  try { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); } catch { return iso; }
}
/** Agrupa días USMLE consecutivos por sistema (sin los hitos). */
function agrupar(dias: DiaUSMLE[]): SistemaSemana[] {
  const out: SistemaSemana[] = [];
  for (const x of dias) {
    if (x.system === 'Assessment' || esHito(x)) continue;
    const last = out[out.length - 1];
    if (last && last.system === x.system) { last.dFin = x.d; last.fechaFin = x.fecha; }
    else out.push({ system: x.system, dIni: x.d, dFin: x.d, fechaIni: x.fecha, fechaFin: x.fecha });
  }
  return out;
}
/** Rango completo (primer→último día) de un sistema Step 1; acepta `system` o `bbCh` (p. ej. 'Biostats/Epi'). */
export function usmleRangoSistema(system: string): RangoSistema | null {
  if (!system || system === '—') return null;
  const ds = DIAS_TODOS.filter((x) => x.system === system || x.bbCh === system);
  if (!ds.length) return null;
  return { system, dIni: ds[0].d, dFin: ds[ds.length - 1].d, fechaIni: ds[0].fecha, fechaFin: ds[ds.length - 1].fecha };
}
/** v6.00: etiqueta del día del plan (F1 «D<d>» · tramo 2 «T<t>», t = d − 100). */
const etD = (d: number): string => (d > 100 ? `T${d - 100}` : `D${d}`);
const rangoTxt = (r: { dIni: number; dFin: number }) => (r.dIni === r.dFin ? etD(r.dIni) : `${etD(r.dIni)}-${etD(r.dFin)}`);

export function mirUsmleBridge(fecha: string): MirUsmleBridge {
  const lunes = lunesDe(fecha), viernes = addDias(lunes, 4);
  const sabado = addDias(lunes, 5); // v6.00: en el SERUMS el sábado también es día de plan
  const semanaDias = DIAS_TODOS.filter((x) => x.fecha >= lunes && x.fecha <= sabado);
  const sistemas = agrupar(semanaDias);
  const hitos = semanaDias.filter((x) => esHito(x)).map((x) => `${x.uw} (${fmtCorto(x.fecha)})`);
  const dia: DiaMIR | undefined = mirDiaDe(fecha);
  const bloque = dia && dia.d <= MIR_TEMAS_TOTAL ? mirBloques().find((b) => b.num === dia.num && dia.d >= b.dIni && dia.d <= b.dFin) : undefined;
  const mir = dia && bloque ? { asignatura: dia.asignatura, d: dia.d, dIni: bloque.dIni, dFin: bloque.dFin, usmleSystem: dia.usmleSystem } : null;
  const homologo = mir ? usmleRangoSistema(mir.usmleSystem) : null;
  const texto = sistemas.length
    ? `Step 1 esta semana: ${sistemas.map((s) => `${s.system} ${rangoTxt(s)}`).join(' · ')}${hitos.length ? ` · 🎯 ${hitos.join(', ')}` : ''}`
    : hitos.length ? `Step 1 esta semana: 🎯 ${hitos.join(', ')}` : 'Step 1: sin días de plan esta semana';
  const textoHomologo = mir
    ? homologo
      ? `Homólogo Step 1 de ${mir.asignatura}: ${homologo.system} ${rangoTxt(homologo)} (${fmtCorto(homologo.fechaIni)}→${fmtCorto(homologo.fechaFin)})`
      : `${mir.asignatura}: sin homólogo directo en el Step 1`
    : '';
  const textoUsmle = mir ? `MIR en paralelo: ${mir.asignatura} (D${mir.dIni}-D${mir.dFin})` : '';
  return { fecha, mir, semana: { lunes, viernes, sistemas, hitos }, homologo, texto, textoHomologo, textoUsmle };
}

/** Para la UI USMLE: asignatura MIR que corre en paralelo esa semana (aunque el día concreto sea libre). */
export function usmleMirParalelo(fecha: string): { asignatura: string; dIni: number; dFin: number; usmleSystem: string; texto: string } | null {
  const lunes = lunesDe(fecha), viernes = addDias(lunes, 4);
  const semana = MIR_DIAS.filter((x) => x.fecha >= lunes && x.fecha <= viernes && x.d <= MIR_TEMAS_TOTAL);
  if (!semana.length) return null;
  const counts = new Map<string, number>();
  for (const x of semana) counts.set(x.asignatura, (counts.get(x.asignatura) || 0) + 1);
  const asignatura = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0][0];
  const b = mirBloques().find((bl) => bl.asignatura === asignatura);
  if (!b) return null;
  return { asignatura, dIni: b.dIni, dFin: b.dFin, usmleSystem: b.usmleSystem, texto: `MIR en paralelo: ${asignatura} (D${b.dIni}-D${b.dFin})` };
}
