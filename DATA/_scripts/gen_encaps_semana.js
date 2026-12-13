/**
 * gen_encaps_semana.js — cierre de sesión (1 línea) + cierre SEMANAL ENCAPS (viernes 17:00) + perfil generado.
 *
 * La métrica que manda es el % CIEGO REAL = correctas SEGURAS / total (README_SISTEMA_TRACKING.md).
 * Este script es el único punto de entrada de datos del régimen MANTENIMIENTO 2027-I:
 *
 *  1) CIERRE DE SESIÓN (1 línea, 17:10-17:15 lun-jue · 16:45-17:15 vie):
 *     node DATA/_scripts/gen_encaps_semana.js --cerrar "ENCAPS|banco_dia|2026-09-14|II-3|n=22|seg=15|dud=3|CONCEPTO:1,OLVIDO:2,CCSN:1|t=68|sub=esquema_intervalos"
 *        formato: EXAMEN|tipoRonda|fecha|codigo|n=NN|seg=NN|dud=NN|<fallos SUBTIPO:k,…>|t=SS[|sub=…][|tema=…][|delta=±x][|nota=NN]
 *        EXAMEN = ENCAPS | USMLE | MIR | DERMA · tipoRonda = banco_dia | eval_anclada | mini_sim | pretest | simulacro | repaso | warmup | carril_b
 *        (v6.00: carril_b = la hora 16:15 de la intensiva F2 con la fila MANTENIMIENTO 61-92 de v5.20; id de la app APP_CARRIL_B_<fecha>_<codigo>)
 *        subtipos: knowledge CONCEPTO OLVIDO CRONOLOGIA · transfer CCSN CONTEXTO · proceso CAMBIO TIEMPO LECTURA
 *     → apenda la ronda v3 a DATA/ENCAPS/TRACKING_ERRORES/_registro_resoluciones.json (append-only)
 *     → recalcula resumen_por_subtema y regenera PERFIL_CONOCIMIENTO.md
 *     → con --sql, además emite DATA/_scripts/_encaps_progress_upsert.sql (INSERT en study_progress; aplicar por MCP execute_sql)
 *     (las rondas con preguntas[] —export del runner gen_encaps_minisim.js— se apendan con `gen_encaps_minisim.js --registrar <export> --append`)
 *
 *  2) CIERRE SEMANAL (viernes):
 *     node DATA/_scripts/gen_encaps_semana.js [--semana 2026-09-14] [--sql] [--d1 2026-10-19 (default: _fechas_v6.json f1.inicio; v6.01: 2026-10-12)]
 *     → % ciego semanal por área/código vs vector v3, tabla de brecha, temas calientes (últimas 2 semanas),
 *       alerta de mini-sims (<15/25 dos viernes) y PROPUESTA DE OVERRIDE del CICLO para la semana siguiente:
 *       DATA/ENCAPS/TRACKING_ERRORES/SEMANAS/override_<lunes siguiente>.json
 *       + merge en SEMANAS/overrides_acumulado.json (TODAS las semanas: el generador de mantenimiento lo lee por defecto,
 *         así aplicar la semana N nunca borra los overrides de las semanas 1..N-1)
 *       → aplicar con: node DATA/_scripts/gen_encaps_mantenimiento_2027.js <D1> --override <ese json>  → execute_sql
 *     → informe legible en DATA/ENCAPS/TRACKING_ERRORES/SEMANAS/semana_<lunes>.md (y por stdout)
 *
 *  3) PERFIL: node DATA/_scripts/gen_encaps_semana.js --perfil
 *     → regenera DATA/ENCAPS/TRACKING_ERRORES/PERFIL_CONOCIMIENTO.md desde resumen_por_subtema + rondas (GENERADO, no editar a mano).
 *       También se regenera solo tras cada --cerrar y en cada cierre semanal.
 *
 *  4) PULL DESDE LA APP (v5.14, 19-sep): node DATA/_scripts/gen_encaps_semana.js --pull [--dry] [--desde 2026-10-19] [--hasta 2027-03-14]
 *     (v6.02, 17-oct: ejemplo con el D1 lun 19-oct · v6.01, 10-oct: --desde 2026-10-12 y el examen ENCAPS dom 14-mar PROVISIONAL · v6.00: el ejemplo seguía con
 *      --desde 2026-10-07 --hasta 2027-03-10 = D1 y examen ENCAPS de v5.20)
 *     → lee study_progress (examen='ENCAPS', fuente='app:cierre') por REST de Supabase con la MISMA anon key que usa la app
 *       (se parsea de src/lib/supabase.ts; override con SUPABASE_URL / SUPABASE_ANON_KEY en el entorno; solo lectura, RLS anon),
 *       reconstruye cada fila como ronda v3 (errores_por_tipo trae tipoRonda · fallos · seguras · dudosas · sub_eje · nota · id ·
 *       dia · tema · tiempo_medio_seg; porcentaje = % ciego) y la apenda a _registro_resoluciones.json SIN duplicar:
 *       clave fecha+codigo+tipoRonda (también salta si ya existe por _app_id o _supabase_id). Marca _fuente:'app:cierre'.
 *     → --dry SOLO informa (nuevas / duplicadas / inválidas), no escribe nada. Sin --dry: apenda + recalcula resumen + PERFIL.
 *     → Flujo: el CIERRE DE SESIÓN de la app escribe study_progress; el viernes, ANTES del cierre semanal: `--pull` y luego `--semana`.
 *       Si una ronda mixta (mini_sim / pretest) viene sin preguntas[] no puede explotarse por código (igual que --cerrar en 1 línea).
 *
 *  RONDAS MIXTAS (codigo = MIX: pretest de arranque, mini-sim, simulacro) con preguntas[] por ítem: se EXPLOTAN por el
 *  código de cada pregunta para el resumen por código, el % por área y los temas calientes (así el pre-test de arranque
 *  de 40Q da n = 5 por crítico y el override de la semana del 12-oct ya se calcula con n ≥ 5 en los 8 críticos; v5.20: parte 1 mié 7-oct +
 *  parte 2 jue 8-oct → primer cierre semanal con los 8 críticos medidos = vie 9-oct; v5.19: mar 6 + mié 7-oct; v5.18: lun 5 + mar 6-oct; v5.17: jue 1 + lun 5-oct).
 *  La nota /25 del mini-sim y el % ciego semanal se calculan sobre la ronda entera (no se cuenta dos veces).
 *
 * Sin dependencias externas. No ESCRIBE Supabase (regla: la app y el MCP escriben Supabase, no los scripts); --pull solo LEE por REST.
 * v6.02 (17-oct-2026, corrimiento RÍGIDO «todo corre a partir del 19»): D1 por defecto = f1.inicio = LUN 19-OCT-2026 · F1 = dia 1-52 → mié 30-dic ·
 *   pre-test de arranque lun 19 + mar 20-oct (D1 + D2) → primer override con n ≥ 5 en los 8 críticos = semana del 26-oct (cierre del vie 23-oct) ·
 *   INTENSIVA dia 53-102 (mismas fechas). El PERFIL ya no lleva esas fechas escritas a mano: ARRANQUE las deriva del D1 (pretest_arranque_<D1/D2>).
 * v6.01 (10-oct-2026, corrimiento RÍGIDO «todo empieza el lunes 12»): D1 por defecto = _fechas_v6.json f1.inicio = LUN 12-OCT-2026 (antes la
 *   constante 2026-10-07) · F1 = dia 1-57 → mié 30-dic · pre-test de arranque lun 12 + mar 13-oct (D1 + D2) → primer override con n ≥ 5 en los
 *   8 críticos = semana del 19-oct (cierre del vie 16-oct) · INTENSIVA dia 58-107 (mismas fechas) · la línea de override sigue con --hasta f1.fin
 *   (el generador de mantenimiento cuenta extra.de con --de-hasta 2027-02-18 por defecto).
 * v6.00 (6-oct-2026, V6_ESPEC §C1-§C3): el mantenimiento queda en F1 = dia 1-60 (mié 7-oct → mié 30-dic); del lun 4-ene al D-1 del ENCAPS
 *   (dom 14-mar PROVISIONAL) va la INTENSIVA con el CARRIL B 16:15 (filas 61-92 de v5.20 embebidas, tipoRonda carril_b). La línea de
 *   override que imprime el cierre semanal lleva --hasta <f1.fin> (2026-12-30) y avisa si la semana siguiente ya es F2 (no hay
 *   mantenimiento que sobrescribir: el carril B está congelado y el barrido de la intensiva se re-ordena con --pretest).
 * v5.20 (6-oct, DEFINITIVA): D1 = mié 7-oct-2026 · 92 días → mar 16-feb-2027 (el fin se amplió +1 hábil, no se perdieron sesiones; régimen v6.18, backup study_schedule_bk_1006) · pre-test de arranque mié 7 + jue 8-oct · examen ENCAPS 2027-I FIJADO mié 10-mar-2027 (intensiva mar 23-feb → mar 9-mar, días 97-107, ya sembrada).
 * v5.19 (5-oct): D1 = mar 6-oct-2026 · 92 días → lun 15-feb-2027 (el fin se amplió +1 hábil, no se perdieron sesiones; régimen v6.17, backup study_schedule_bk_1005) · pre-test de arranque mar 6 + mié 7-oct.
 * v5.18 (3-oct): D1 = lun 5-oct-2026 · 92 días → vie 12-feb-2027 (el fin se amplió otra vez, no se perdieron sesiones; régimen v6.16, backup study_schedule_bk_1003) · pre-test de arranque lun 5 + mar 6-oct.
 * v5.17 (30-sep): D1 = jue 1-oct-2026 · 92 días → mié 10-feb-2027 (el fin se amplió otra vez, no se perdieron sesiones; régimen v6.15, backup study_schedule_bk_0930) · pre-test de arranque jue 1 + lun 5-oct.
 * v5.16 (26-sep): D1 = lun 28-sep-2026 · 92 días → vie 5-feb-2027 (el fin se amplió otra vez, no se perdieron sesiones) · modo --pull (study_progress app:cierre → registro v3).
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { VECTOR_V3, CRITICOS_V3, REBOTE_V3, CICLO, COLA_LARGA, RECETA_MINISIM, fechas, lunesDe, areaDe } = require('./_encaps_ciclo_v3');

const TR = path.join(ROOT, 'DATA', 'ENCAPS', 'TRACKING_ERRORES');
const REG = path.join(TR, '_registro_resoluciones.json');
const SEMANAS_DIR = path.join(TR, 'SEMANAS');
const ACUMULADO = path.join(SEMANAS_DIR, 'overrides_acumulado.json');
const PERFIL = path.join(TR, 'PERFIL_CONOCIMIENTO.md');
const SQL_OUT = path.join(__dirname, '_encaps_progress_upsert.sql');

const META_PCT = 85, CRUCERO_PCT = 75, N_MIN = 5; // N_MIN: mínimo de preguntas por código para que cuente en calientes/override
const SUBTIPOS = {
  knowledge: ['CONCEPTO', 'OLVIDO', 'CRONOLOGIA'],
  transfer: ['CCSN', 'CONTEXTO'],
  proceso: ['CAMBIO', 'TIEMPO', 'LECTURA'],
};
const TIPO_DE = {}; for (const [t, arr] of Object.entries(SUBTIPOS)) for (const s of arr) TIPO_DE[s] = t;
const EXAMENES = ['ENCAPS', 'USMLE', 'MIR', 'DERMA'];
const TIPOS_RONDA = ['banco_dia', 'eval_anclada', 'mini_sim', 'pretest', 'simulacro', 'repaso', 'warmup', 'carril_b']; // v6.00: + carril_b (16:15 de la intensiva F2)
const F6S = require('./gen_fechas_v6').cargarFechasV6(); // v6.01: D1 por defecto = f1.inicio (antes constante)
const F1_FIN = F6S.f1.fin; // v6.00: fin del mantenimiento (2026-12-30) para la línea de override
// código del pool/registro (taxonomía v3 del banco) → código del CICLO sembrado (columna codigo de study_schedule)
const CICLO_CODE = { 'IV-1+IV-2': 'IV-1', 'IV-2': 'IV-1', 'IV-6+IV-7': 'IV-6', 'IV-7': 'IV-6', 'V-MED': 'V-7', 'V-7+V-10': 'V-7', 'V-10': 'V-7' };
const cicloCodeDe = (c) => CICLO_CODE[c] || c;
const esCritico = (c) => CRITICOS_V3.includes(c) || c === 'IV-1' || c === 'IV-2';

// ── argumentos ──
const argv = process.argv.slice(2);
const opt = (k, def) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] != null ? argv[i + 1] : def; };
const has = (k) => argv.includes(k);
const D1 = opt('--d1', F6S.f1.inicio); // v6.06: lun 2-nov (_fechas_v6.json f1.inicio; pre-test lun 2 + mar 3, 1.er cierre vie 6, override lun 9-nov) · v6.05: lun 26-oct (_fechas_v6.json f1.inicio; pre-test lun 26 + mar 27, 1.er cierre vie 30, override lun 2-nov) · v6.03: mié 21-oct (_fechas_v6.json f1.inicio; pre-test mié 21 + jue 22, 1.er cierre vie 23, override lun 26) · v6.02: lun 19-oct · v6.01: lun 12-oct · v6.00/v5.20: 2026-10-07 (v5.19: 2026-10-06 · v5.18: 2026-10-05 · v5.17: 2026-10-01)
const hoyISO = () => new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10); // Lima
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// v6.02: fechas del PRE-TEST DE ARRANQUE y del primer override DERIVADAS del D1 (antes texto fijo «lun 12-oct = D1 + mar 13-oct = D2», v6.01):
// parte 1 = D1 · parte 2 = siguiente lun-jue de plan · primer cierre semanal = primer viernes de plan ≥ D1 · su override = el lunes siguiente
const ARRANQUE = (() => {
  const SK = new Set(F6S.skip || []), dw = (x) => new Date(x + 'T12:00:00Z').getUTCDay();
  const lj = []; let vie = null;
  for (let x = D1; (lj.length < 2 || !vie) && x <= addDays(D1, 40); x = addDays(x, 1)) {
    if (SK.has(x)) continue;
    if (dw(x) >= 1 && dw(x) <= 4 && lj.length < 2) lj.push(x);
    if (dw(x) === 5 && !vie && lj.length === 2) vie = x; // primer viernes con las 2 partes ya hechas
  }
  const corta = (x) => `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][dw(x)]} ${+x.slice(8)}-${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+x.slice(5, 7) - 1]}`;
  return { p1: lj[0], p2: lj[1], vie, lunesOverride: vie ? addDays(vie, 3) : null, corta };
})();

// ── registro ──
function loadReg() { return JSON.parse(fs.readFileSync(REG, 'utf8')); }
function saveReg(j) { fs.writeFileSync(REG, JSON.stringify(j, null, 1) + '\n', 'utf8'); }
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const emptyFallos = () => ({ knowledge: { CONCEPTO: 0, OLVIDO: 0, CRONOLOGIA: 0 }, transfer: { CCSN: 0, CONTEXTO: 0 }, proceso: { CAMBIO: 0, TIEMPO: 0, LECTURA: 0 } });
const sumFallos = (f) => Object.values(f || {}).reduce((n, g) => n + Object.values(g || {}).reduce((m, v) => m + (Number(v) || 0), 0), 0);
const addFallos = (acc, f) => { for (const [t, g] of Object.entries(f || {})) for (const [s, v] of Object.entries(g || {})) if (acc[t] && acc[t][s] != null) acc[t][s] += Number(v) || 0; return acc; };
const esSegura = (q) => q.confianza === 'segura' || q.eval === 'conocimiento';
const esSuerte = (q) => q.acierto_por_suerte === true || q.eval === 'suerte' || q.confianza === 'adivinada' || q.confianza === 'dudosa';
const subtipoDe = (q) => { const e = String(q.error || '').toUpperCase().replace('Í', 'I'); return TIPO_DE[e] ? e : 'CONCEPTO'; };

// Normaliza CUALQUIER ronda (v1 jul-2026 warmup, v2 jul-2026 set, v3) al esquema v3 mínimo.
function normaliza(r) {
  if (r.examen && r.n != null && r.correctas_seguras != null) {
    return { ...r, fallos_por_tipo: r.fallos_por_tipo || emptyFallos(), pct_ciego: r.pct_ciego ?? pct(r.correctas_seguras, r.n) };
  }
  const preguntas = Array.isArray(r.preguntas) ? r.preguntas : [];
  const n = r.total || r.n || preguntas.length || 0;
  let seg = 0, dud = 0; const fallos = emptyFallos();
  for (const q of preguntas) {
    if (q.ok) { if (esSegura(q) && !esSuerte(q)) seg++; else dud++; }
    else { const e = subtipoDe(q); fallos[TIPO_DE[e]][e]++; }
  }
  if (!preguntas.length && r.correctas != null) { seg = (r.correctas || 0) - (r.adivinadas || 0); dud = r.adivinadas || 0; }
  const codigo = r.codigo || r.subtema || '?';
  return {
    examen: r.examen || 'ENCAPS', tipoRonda: r.tipoRonda || r.bloque || 'warmup', fecha: r.fecha, codigo,
    tema: r.tema || r.set || r.id || '', n, correctas_seguras: seg, correctas_dudosas: dud,
    fallos_por_tipo: fallos, tiempo_medio_seg: r.tiempo_medio_seg ?? null, pct_ciego: pct(seg, n), _legacy: true, preguntas,
  };
}
// Una ronda MIXTA (codigo MIX / pretest / mini_sim / simulacro) con preguntas[] etiquetadas por código se parte en
// una ronda-fragmento por código (para resumen_por_subtema, % por área y temas calientes). El resto pasa entero.
// v7.02g (punto 5): también banco_dia / eval_anclada / carril_b con preguntas[] se reparten por el código de CADA ítem (el fallback y el secundario meten
//   otros códigos: banco_2026-12-17, codigo II-4, no lleva ningún II-4). El del código de la ronda conserva r.codigo ('IV-1+IV-2' en un banco 'IV-1' → 'IV-1').
//   El REPASO de cifras (preguntas_repaso[], v7.02g) no entra
const POR_ITEM = ['banco_dia', 'eval_anclada', 'carril_b'];
function explota(raw) {
  const r = normaliza(raw);
  const qs = Array.isArray(raw.preguntas) ? raw.preguntas : [];
  const mixta = r.codigo === 'MIX' || ['pretest', 'mini_sim', 'simulacro'].includes(r.tipoRonda);
  const porItem = !mixta && POR_ITEM.includes(r.tipoRonda);
  if (!(mixta || porItem) || !qs.length || !qs.every((q) => q.codigo)) return [r];
  const codDe = (q) => (porItem && cicloCodeDe(q.codigo) === cicloCodeDe(r.codigo) ? r.codigo : q.codigo);
  const por = {};
  for (const q of qs) {
    const c = codDe(q);
    const f = (por[c] ||= { n: 0, seg: 0, dud: 0, fallos: emptyFallos(), t: 0, tn: 0 });
    f.n++;
    if (q.ok) { if (esSegura(q) && !esSuerte(q)) f.seg++; else f.dud++; }
    else { const e = subtipoDe(q); f.fallos[TIPO_DE[e]][e]++; }
    if (typeof q.seg === 'number') { f.t += q.seg; f.tn++; }
  }
  return Object.entries(por).map(([codigo, f]) => ({
    examen: r.examen, tipoRonda: r.tipoRonda, fecha: r.fecha, codigo, tema: r.tema, n: f.n, correctas_seguras: f.seg, correctas_dudosas: f.dud,
    fallos_por_tipo: f.fallos, tiempo_medio_seg: f.tn ? Math.round(f.t / f.tn) : r.tiempo_medio_seg ?? null, pct_ciego: pct(f.seg, f.n),
    _fragmento_de: raw.id || `${r.tipoRonda}_${r.fecha}`, _legacy: !!r._legacy,
  }));
}

// ── 1) cierre de 1 línea ──
function parseLinea(linea) {
  const tk = linea.split('|').map((s) => s.trim()).filter(Boolean);
  if (tk.length < 4) throw new Error('línea incompleta: EXAMEN|tipoRonda|fecha|codigo|n=..|seg=..|dud=..|fallos|t=..');
  const [examen, tipoRonda, fecha, codigo] = tk;
  if (!EXAMENES.includes(examen)) throw new Error('examen inválido ' + examen + ' (' + EXAMENES.join('|') + ')');
  if (!TIPOS_RONDA.includes(tipoRonda)) throw new Error('tipoRonda inválido ' + tipoRonda + ' (' + TIPOS_RONDA.join('|') + ')');
  if (!/^20\d\d-\d\d-\d\d$/.test(fecha)) throw new Error('fecha inválida ' + fecha);
  const ronda = { examen, tipoRonda, fecha, codigo, tema: '', n: 0, correctas_seguras: 0, correctas_dudosas: 0, fallos_por_tipo: emptyFallos(), delta_es: null, tiempo_medio_seg: null };
  for (const t of tk.slice(4)) {
    const m = t.match(/^([a-z_]+)=(.*)$/i);
    if (m) {
      const k = m[1].toLowerCase(), v = m[2];
      if (k === 'n') ronda.n = +v; else if (k === 'seg') ronda.correctas_seguras = +v; else if (k === 'dud') ronda.correctas_dudosas = +v;
      else if (k === 't') ronda.tiempo_medio_seg = +v; else if (k === 'sub') ronda.sub_eje = v; else if (k === 'tema') ronda.tema = v;
      else if (k === 'delta') ronda.delta_es = +v; else if (k === 'nota') ronda.nota = +v; else ronda[k] = v;
    } else if (t.includes(':')) {
      for (const par of t.split(',')) {
        const [s, c] = par.split(':').map((x) => x.trim());
        const S = s.toUpperCase().replace('Í', 'I');
        const tipo = TIPO_DE[S];
        if (!tipo) throw new Error('subtipo de fallo desconocido: ' + s + ' (válidos: ' + Object.keys(TIPO_DE).join(' ') + ')');
        ronda.fallos_por_tipo[tipo][S] += +c || 0;
      }
    } else throw new Error('token no reconocido: ' + t);
  }
  if (!ronda.n) throw new Error('falta n=');
  const fallos = sumFallos(ronda.fallos_por_tipo);
  const esperado = ronda.n - ronda.correctas_seguras - ronda.correctas_dudosas;
  if (esperado < 0) throw new Error('seg+dud > n');
  if (fallos !== esperado) console.warn(`⚠ fallos clasificados ${fallos} ≠ n−seg−dud = ${esperado} (se guarda igual; corrige la línea si es error)`);
  ronda.pct_ciego = pct(ronda.correctas_seguras, ronda.n);
  if (ronda.tipoRonda === 'mini_sim' && ronda.nota == null) ronda.nota = ronda.correctas_seguras + ronda.correctas_dudosas; // /25 bruto
  if (ronda.tipoRonda === 'pretest' && ronda.codigo === 'MIX') console.warn('⚠ pretest cerrado en 1 línea con codigo=MIX: sin preguntas[] no puede repartirse por código. Mejor: gen_encaps_minisim.js --registrar <export.json> --append');
  return ronda;
}
function recalculaResumen(j) {
  const acc = {};
  for (const raw of j.rondas) {
    for (const r of explota(raw)) {
      if (r.examen !== 'ENCAPS') continue;
      const a = (acc[r.codigo] ||= { resueltas: 0, seguras: 0, dudosas: 0, fallos: 0, fallos_por_tipo: emptyFallos(), ultima: '', rondas: 0, tipos: {} });
      a.resueltas += r.n; a.seguras += r.correctas_seguras; a.dudosas += r.correctas_dudosas; a.fallos += r.n - r.correctas_seguras - r.correctas_dudosas;
      addFallos(a.fallos_por_tipo, r.fallos_por_tipo);
      a.rondas++; a.tipos[r.tipoRonda] = (a.tipos[r.tipoRonda] || 0) + 1; if (r.fecha > a.ultima) a.ultima = r.fecha;
    }
  }
  const out = {};
  for (const [c, a] of Object.entries(acc)) {
    const p = pct(a.seguras, a.resueltas);
    out[c] = { ...a, pct_ciego: p, estado: p >= META_PCT ? 'DOMINADO' : p >= CRUCERO_PCT ? 'crucero' : esCritico(c) ? 'CRITICO-debil' : 'debil', nota: (j.resumen_por_subtema || {})[c]?.nota || '' };
  }
  j.resumen_por_subtema = out;
}
function sqlProgress(rondas) {
  const esc = (s) => String(s).replace(/'/g, "''");
  const lines = rondas.map((r) => {
    const err = JSON.stringify({ tipoRonda: r.tipoRonda, fallos: r.fallos_por_tipo, seguras: r.correctas_seguras, dudosas: r.correctas_dudosas, sub_eje: r.sub_eje || null, nota: r.nota ?? null });
    const t = r.tiempo_medio_seg != null ? `make_interval(secs => ${Number(r.tiempo_medio_seg)})` : 'NULL';
    const fuente = `gen_encaps_semana:${r.tipoRonda}`;
    return `INSERT INTO study_progress (id, fecha, especialidad, examen, porcentaje, fuente, preguntas_resueltas, errores_por_tipo, tiempo_promedio_pregunta, created_at)
SELECT gen_random_uuid(), '${r.fecha}', '${esc(r.codigo)}', '${esc(r.examen)}', ${r.pct_ciego}, '${esc(fuente)}', ${r.n}, '${esc(err)}'::jsonb, ${t}, now()
WHERE NOT EXISTS (SELECT 1 FROM study_progress WHERE examen='${esc(r.examen)}' AND fecha='${r.fecha}' AND especialidad='${esc(r.codigo)}' AND fuente='${esc(fuente)}');`;
  });
  return `-- study_progress · cierres de sesión generados por gen_encaps_semana.js (${new Date().toISOString().slice(0, 10)}) · porcentaje = % CIEGO REAL\n${lines.join('\n')}\n`;
}

// ── 3) PERFIL_CONOCIMIENTO.md generado desde resumen_por_subtema + rondas ──
function generarPerfil(j) {
  const res = j.resumen_por_subtema || {};
  const enc = j.rondas.map(normaliza).filter((r) => r.examen === 'ENCAPS' && r.fecha);
  const frag = j.rondas.flatMap(explota).filter((r) => r.examen === 'ENCAPS' && r.fecha);
  const totN = enc.reduce((a, r) => a + r.n, 0), totSeg = enc.reduce((a, r) => a + r.correctas_seguras, 0);
  const ultima = enc.map((r) => r.fecha).sort().slice(-1)[0] || '—';
  const rol = (c) => (esCritico(c) ? 'CRÍTICO ★' : REBOTE_V3.includes(c) ? 'rebote ↩' : COLA_LARGA.some((x) => x.codigo === c) ? 'cola larga' : CICLO.some((x) => x[0] === cicloCodeDe(c)) ? 'ciclo' : '—');
  const emoji = (e) => (e === 'DOMINADO' ? '🟢' : e === 'crucero' ? '🟡' : '🔴');
  const fmtF = (f) => { const k = Object.values(f.knowledge).reduce((a, b) => a + b, 0), t = Object.values(f.transfer).reduce((a, b) => a + b, 0), p = Object.values(f.proceso).reduce((a, b) => a + b, 0); return `${k} / ${t} / ${p}`; };
  const L = [];
  L.push(`# 👤 PERFIL DE CONOCIMIENTO — Joseph (ENCAPS 2027-I) · GENERADO ${hoyISO()}`);
  L.push('');
  L.push(`> **GENERADO por \`DATA/_scripts/gen_encaps_semana.js --perfil\` desde \`_registro_resoluciones.json\` (resumen_por_subtema + rondas). NO editar a mano:** se reescribe tras cada \`--cerrar\`, cada cierre semanal y cada \`--perfil\`. Base de datos SOBRE JOSEPH (separada de la doctrina de métodos: \`../CONOCIMIENTO/METODO_PALMERTON_Y_MEMORIA.md\`). Métrica que manda: **% CIEGO REAL = correctas SEGURAS / total** (dudosas y adivinadas NO cuentan). Metas: ≥${META_PCT} % (≈17/20) · crucero ≥${CRUCERO_PCT} % · mini-sim ≥${RECETA_MINISIM.umbral_25}/25.`);
  L.push('');
  L.push('## Estado global');
  L.push(`- Rondas ENCAPS registradas: **${enc.length}** (${Object.entries(enc.reduce((a, r) => ((a[r.tipoRonda] = (a[r.tipoRonda] || 0) + 1), a), {})).map(([k, v]) => `${k} ${v}`).join(' · ') || '—'}) · última: ${ultima}.`);
  L.push(`- Preguntas resueltas: **${totN}** · seguras ${totSeg} · **% ciego global ${pct(totSeg, totN)} %**.`);
  L.push(`- Códigos con medición ciega: **${Object.keys(res).length}** de ${CICLO.length} del ciclo + ${COLA_LARGA.length} de cola larga · críticos v3 medidos: ${CRITICOS_V3.filter((c) => res[c] || res[cicloCodeDe(c)]).length}/8 · con n ≥ ${N_MIN} (cuentan para el override): ${Object.entries(res).filter(([, v]) => v.resueltas >= N_MIN).length}.`);
  L.push(`- Regla del override semanal (gen_encaps_semana.js): un código solo entra en «calientes» con **n ≥ ${N_MIN}**. El **pre-test de arranque** (${ARRANQUE.corta(ARRANQUE.p1)}-${ARRANQUE.p1.slice(0, 4)} = D1 + ${ARRANQUE.corta(ARRANQUE.p2)} = D2, 5Q × 8 críticos, ítems reales 2024-2A→2025-2; D1 = ${D1}) es la línea base ciega por crítico: el **primer override calculado con n ≥ ${N_MIN} en los 8 críticos es el de la semana del ${ARRANQUE.corta(ARRANQUE.lunesOverride).split(' ')[1]}-${ARRANQUE.lunesOverride.slice(0, 4)}** (cierre semanal del ${ARRANQUE.corta(ARRANQUE.vie)}).`); // v6.02: fechas derivadas del D1
  L.push('');
  L.push('## Mapa de dominio por código (resumen_por_subtema)');
  L.push('| Código | Rol v3 | Rondas | Q | Seguras | Dudosas | Fallos | % ciego | Estado | k / t / p | Última | Nota |');
  L.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
  const orden = Object.entries(res).sort((a, b) => (esCritico(b[0]) - esCritico(a[0])) || (a[1].pct_ciego ?? a[1].pct ?? 0) - (b[1].pct_ciego ?? b[1].pct ?? 0));
  for (const [c, v] of orden) {
    const p = v.pct_ciego ?? v.pct ?? 0;
    const est = v.estado || '';
    L.push(`| ${c} | ${rol(c)} | ${v.rondas ?? '—'} | ${v.resueltas ?? '—'} | ${v.seguras ?? v.aciertos ?? '—'} | ${v.dudosas ?? '—'} | ${v.fallos ?? '—'} | **${p} %** | ${emoji(est)} ${est} | ${v.fallos_por_tipo ? fmtF(v.fallos_por_tipo) : '—'} | ${v.ultima || '—'} | ${v.nota || ''} |`);
  }
  if (!orden.length) L.push('| — | — | — | — | — | — | — | — | sin rondas | — | — | — |');
  L.push('');
  L.push('k / t / p = fallos knowledge / transfer / proceso. Estado: 🟢 DOMINADO ≥85 · 🟡 crucero ≥75 · 🔴 débil (CRITICO-debil si es crítico v3).');
  L.push('');
  // línea base del pre-test de arranque
  const pre = frag.filter((r) => r.tipoRonda === 'pretest' && !/2026-II|2026-2\b/.test(r.tema || ''));
  L.push('## Línea base ciega por crítico (pre-test de arranque, ronda `pretest`)');
  if (pre.length) {
    L.push('| Código | Q | Seguras | Dudosas | Fallos | % ciego | k / t / p | Fecha |');
    L.push('|---|---|---|---|---|---|---|---|');
    for (const r of pre.sort((a, b) => (esCritico(b.codigo) - esCritico(a.codigo)) || a.pct_ciego - b.pct_ciego)) L.push(`| ${r.codigo}${esCritico(r.codigo) ? ' ★' : ''} | ${r.n} | ${r.correctas_seguras} | ${r.correctas_dudosas} | ${r.n - r.correctas_seguras - r.correctas_dudosas} | **${r.pct_ciego} %** | ${fmtF(r.fallos_por_tipo)} | ${r.fecha} |`);
  } else {
    L.push('- Pendiente: resolver `BANCO_PROPIO/pretest_arranque_' + ARRANQUE.p1 + '.html` (' + ARRANQUE.corta(ARRANQUE.p1) + ' = D1, parte 1: II-3 · I-3 · V-2 · III-5) y `pretest_arranque_' + ARRANQUE.p2 + '.html` (' + ARRANQUE.corta(ARRANQUE.p2) + ' = D2, parte 2: II-5 · I-4 · IV-1+IV-2 · II-4), exportar el JSON y apendar con `node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> --append`. Esta tabla se llena sola.'); // v6.02: ficheros y fechas derivados del D1
  }
  L.push('');
  // mapa por sub-ángulo desde preguntas[]
  const subs = {};
  for (const raw of j.rondas) {
    const r = normaliza(raw); if (r.examen !== 'ENCAPS') continue;
    for (const q of r.preguntas || []) {
      const c = q.codigo || r.codigo; const s = q.sub_eje || q.subangulo || q.tema || '—';
      const k = `${c} · ${s}`; const o = (subs[k] ||= { codigo: c, sub: s, n: 0, ok: 0, seg: 0, errores: {}, ultima: '' });
      o.n++; if (q.ok) { o.ok++; if (esSegura(q) && !esSuerte(q)) o.seg++; } else { const e = subtipoDe(q); o.errores[e] = (o.errores[e] || 0) + 1; }
      if (r.fecha > o.ultima) o.ultima = r.fecha;
    }
  }
  L.push('## Mapa por sub-ángulo (solo rondas guardadas ítem a ítem: RONDAS/ y exports del runner)');
  const subsArr = Object.values(subs).sort((a, b) => pct(a.seg, a.n) - pct(b.seg, b.n) || b.n - a.n);
  if (subsArr.length) {
    L.push('| Código | Sub-ángulo | Q | ok | seguras | % ciego | Errores | Última |');
    L.push('|---|---|---|---|---|---|---|---|');
    for (const o of subsArr) { const p = pct(o.seg, o.n); L.push(`| ${o.codigo} | ${o.sub} | ${o.n} | ${o.ok} | ${o.seg} | ${p >= META_PCT ? '🟢' : p >= CRUCERO_PCT ? '🟡' : '🔴'} ${p} % | ${Object.entries(o.errores).map(([k, v]) => `${k} ${v}`).join(', ') || '—'} | ${o.ultima} |`); }
  } else L.push('- sin rondas con detalle por pregunta.');
  L.push('');
  // patrón de error dominante
  const tot = emptyFallos(); for (const r of enc) addFallos(tot, r.fallos_por_tipo);
  const flat = Object.entries(tot).flatMap(([t, g]) => Object.entries(g).map(([s, v]) => ({ t, s, v }))).filter((x) => x.v).sort((a, b) => b.v - a.v);
  const nF = flat.reduce((a, x) => a + x.v, 0);
  L.push('## Patrón de error dominante (todas las rondas ENCAPS)');
  if (nF) {
    L.push(`- **${flat[0].s} (${flat[0].t}) = ${flat[0].v}/${nF} fallos** · distribución: ${flat.map((x) => `${x.s} ${x.v}`).join(' · ')}.`);
    const kn = Object.values(tot.knowledge).reduce((a, b) => a + b, 0), tr = Object.values(tot.transfer).reduce((a, b) => a + b, 0), pr = Object.values(tot.proceso).reduce((a, b) => a + b, 0);
    L.push(`- knowledge ${kn} · transfer ${tr} · proceso ${pr}. Cura por tipo (README_SISTEMA_TRACKING.md): CONCEPTO/CCSN → nota Obsidian + tabla comparativa · OLVIDO/CRONOLOGIA → tarjeta Anki (ANKI_COLA/ENCAPS_Cifras_2027-I.csv) esa misma tarde · proceso → regla de examen, sin tarjeta.`);
  } else L.push('- sin fallos clasificados todavía.');
  L.push('');
  L.push('## Registro por ronda');
  L.push('| Fecha | Tipo | Código | Tema | n | seg | dud | % ciego | nota |');
  L.push('|---|---|---|---|---|---|---|---|---|');
  for (const r of enc.slice().sort((a, b) => (a.fecha < b.fecha ? -1 : 1))) L.push(`| ${r.fecha} | ${r.tipoRonda} | ${r.codigo} | ${String(r.tema || '').slice(0, 60)} | ${r.n} | ${r.correctas_seguras} | ${r.correctas_dudosas} | ${r.pct_ciego} % | ${r.nota != null ? r.nota : ''} |`);
  L.push('');
  L.push('## Histórico (jul-2026, antes del régimen de mantenimiento)');
  L.push('- 02-jul-2026 · I-3 pre-test ciego set A: **4/20 (20 %)**, por debajo del azar → modelos invertidos (activa↔pasiva, letalidad↔mortalidad, EESS/DIRESA, VPP/oportunidad); patrón CCSN 7/16. 28-jul-2026 · I-3 SET2: 16/20 bruto. Ambas rondas están en `rondas[]` (esquema v1/v2, normalizadas por el script) y en `RONDAS/`.');
  L.push('- Desde el 14-sep-2026 el estado por código vive en `resumen_por_subtema` (este fichero) y la serie semanal en `SEMANAS/`.');
  fs.writeFileSync(PERFIL, L.join('\n') + '\n', 'utf8');
  return PERFIL;
}

// ── 4) PULL: study_progress (fuente app:cierre) → rondas v3 del registro, sin duplicar (v5.14, 19-sep) ──
function credencialesSupabase() {
  let url = process.env.SUPABASE_URL || '', key = process.env.SUPABASE_ANON_KEY || '';
  if (!url || !key) {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'supabase.ts'), 'utf8');
    url = url || (src.match(/SUPABASE_URL\s*=\s*'([^']+)'/) || [])[1] || '';
    key = key || (src.match(/SUPABASE_ANON_KEY\s*=\s*'([^']+)'/) || [])[1] || '';
  }
  if (!url || !key) throw new Error('no encuentro SUPABASE_URL / SUPABASE_ANON_KEY (src/lib/supabase.ts o entorno)');
  return { url: url.replace(/\/$/, ''), key };
}
// interval de PostgREST ('00:01:08', '68 seconds', '1 min 8 secs') → segundos
function segundosDeIntervalo(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return v;
  const t = String(v).trim();
  let m = t.match(/^(\d+):(\d{2}):(\d{2})(?:\.\d+)?$/); if (m) return +m[1] * 3600 + +m[2] * 60 + +m[3];
  m = t.match(/^([\d.]+)\s*sec/); if (m) return Math.round(+m[1]);
  m = t.match(/^(\d+)\s*min(?:s|utes?)?\s*(\d+)?\s*(?:sec|secs|seconds)?$/); if (m) return +m[1] * 60 + (+m[2] || 0);
  const n = Number(t); return Number.isFinite(n) ? n : null;
}
// fallos de errores_por_tipo: forma v3 anidada ({knowledge:{CONCEPTO..}}) o plana ({CONCEPTO: 1, CCSN: 2})
function fallosDeApp(f) {
  const acc = emptyFallos();
  if (!f || typeof f !== 'object') return acc;
  const plano = Object.keys(f).some((k) => TIPO_DE[String(k).toUpperCase()]);
  if (plano) { for (const [k, v] of Object.entries(f)) { const S = String(k).toUpperCase(); if (TIPO_DE[S]) acc[TIPO_DE[S]][S] += Number(v) || 0; } return acc; }
  return addFallos(acc, f);
}
// v7.02g (revisión P4): banco / eval anclada / carril B desde el 14-dic: el REPASO de cifras se separa por ítem en gen_encaps_minisim.js --registrar; el cierre de la
//   app (--pull) y la línea del runner (--cerrar) no traen preguntas[] y lo contarían como ciego
const REPASO_TIPOS = ['banco_dia', 'eval_anclada', 'carril_b'], REPASO_DESDE = '2026-12-14';
// v7.02g (2.ª revisión): la regla va por RUNNER, no por tipo + fecha. Una ronda banco / eval / carril B necesita --registrar <export.json> si tiene RUNNER en
//   BANCO_PROPIO (el de su fecha de plan, o el que «programados» pone ese día: reposiciones de F2) que no se hizo antes del 14-dic. Sin runner (la eval del
//   carril sábado por CIERRE «Eval anclada», el carril B de plataforma, un plan B sin runner) el CIERRE de la app sigue siendo SU vía: no hay ítems que separar.
//   El CIERRE «Carril B 16:15» del sábado registra el banco de ese día (banco_<sábado>.json, tipoRonda banco_dia)
const RUNNER_TIPOS = { banco_dia: ['banco_dia'], carril_b: ['banco_dia', 'carril_b'], eval_anclada: ['eval_anclada'] };
let ESTADO_ = null;
const runnerConRepaso = (r) => {
  if (!RUNNER_TIPOS[r.tipoRonda] || !/^\d{4}-\d\d-\d\d$/.test(r.fecha || '')) return null;
  if ((r.examen || 'ENCAPS') !== 'ENCAPS') return null; // 3.ª revisión: --cerrar admite USMLE · MIR · DERMA
  // 3.ª revisión: por su fecha de plan solo en F1 y en el carril del fin de semana (la app enlaza esos runners); de lunes a viernes en F2 el carril B va por QX
  //   en la app y un banco_/eval_ que --semana armó solo cuenta si «programados» lo pone ese día
  const wR = new Date(`${r.fecha}T12:00:00Z`).getUTCDay(), porFecha = r.fecha < F6S.encaps.intensiva_desde || wR === 0 || wR === 6;
  const codsR = String(r.codigo || '').split('+').filter((c) => c && c !== 'MIX');
  if (!ESTADO_) ESTADO_ = require('./encaps_guia_catalogo.js').ESTADO;
  const BPd = path.join(__dirname, '..', 'ENCAPS', 'BANCO_PROPIO');
  for (const f of fs.readdirSync(BPd).filter((x) => /_\d{4}-\d\d-\d\d\.json$/.test(x)).sort()) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(BPd, f), 'utf8')); } catch (e) { continue; }
    if (!d || !RUNNER_TIPOS[r.tipoRonda].includes(d.tipoRonda) || (d._meta && d._meta.sustituido_por) || ESTADO_.anulado(f)) continue;
    if (!((porFecha && d.fecha === r.fecha) || String(ESTADO_.programado(f) || '').startsWith(r.fecha))) continue;
    // 3.ª revisión: una eval de OTRO código no es la de ese runner (la eval del carril sábado por código fallado, con la fecha del jueves host)
    if (r.tipoRonda === 'eval_anclada' && codsR.length) { const cods = new Set([d.codigo, ...(d.items || []).map((it) => it.codigo)].filter((c) => c && c !== 'MIX').flatMap((c) => String(c).split('+'))); if (cods.size && !codsR.some((c) => cods.has(c))) continue; }
    const h = ESTADO_.finReal(f);
    if (h && h.real < REPASO_DESDE) continue; // hecho antes del 14-dic: lo de siempre
    return { f, id: d.id };
  }
  return null;
};
function rondaDesdeFila(row) {
  const e = (row.errores_por_tipo && typeof row.errores_por_tipo === 'object') ? row.errores_por_tipo : {};
  const tipoRonda = TIPOS_RONDA.includes(e.tipoRonda) ? e.tipoRonda : 'banco_dia';
  const fecha = String(row.fecha || '').slice(0, 10);
  const codigo = String(row.especialidad || '').trim();
  const n = Number(row.preguntas_resueltas) || 0;
  const seg = Number(e.seguras) || 0, dud = Number(e.dudosas) || 0;
  if (!/^20\d\d-\d\d-\d\d$/.test(fecha) || !codigo || !n) return { error: `fila ${row.id || '?'} inválida (fecha=${fecha} codigo=${codigo} n=${n})` };
  const t = e.tiempo_medio_seg != null ? Number(e.tiempo_medio_seg) : segundosDeIntervalo(row.tiempo_promedio_pregunta);
  const ronda = {
    examen: row.examen || 'ENCAPS', tipoRonda, fecha, codigo, tema: e.tema || '', n,
    correctas_seguras: Math.min(seg, n), correctas_dudosas: Math.min(dud, Math.max(0, n - seg)),
    fallos_por_tipo: fallosDeApp(e.fallos), delta_es: null, tiempo_medio_seg: Number.isFinite(t) ? t : null,
  };
  if (e.sub_eje) ronda.sub_eje = String(e.sub_eje);
  if (e.nota != null && e.nota !== '') ronda.nota = Number(e.nota);
  if (e.dia != null) ronda.dia = Number(e.dia);
  ronda.pct_ciego = row.porcentaje != null ? Number(row.porcentaje) : pct(ronda.correctas_seguras, n);
  ronda._fuente = String(row.fuente || 'app:cierre'); ronda._app_id = e.id || null; ronda._supabase_id = row.id || null; ronda._pull = hoyISO();
  return { ronda };
}
const claveRonda = (r) => `${String(r.fecha || '').slice(0, 10)}|${r.codigo || r.subtema || ''}|${r.tipoRonda || r.bloque || ''}`;
async function pullDesdeApp() {
  const dry = has('--dry');
  const desde = opt('--desde', null), hasta = opt('--hasta', null);
  const { url, key } = credencialesSupabase();
  const q = new URLSearchParams({
    select: 'id,fecha,especialidad,examen,porcentaje,fuente,preguntas_resueltas,errores_por_tipo,tiempo_promedio_pregunta,created_at',
    examen: 'eq.ENCAPS', fuente: 'eq.app:cierre', order: 'fecha.asc,created_at.asc', limit: '2000',
  });
  if (desde) q.append('fecha', `gte.${desde}`);
  if (hasta) q.append('fecha', `lte.${hasta}`);
  const res = await fetch(`${url}/rest/v1/study_progress?${q}`, { headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Supabase REST ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const filas = await res.json();
  const j = loadReg();
  const claves = new Set(j.rondas.map(claveRonda));
  const appIds = new Set(j.rondas.map((r) => r._app_id).filter(Boolean));
  const sbIds = new Set(j.rondas.map((r) => r._supabase_id).filter(Boolean));
  const nuevas = [], dup = [], inval = [];
  for (const row of filas) {
    const { ronda, error } = rondaDesdeFila(row);
    if (error) { inval.push(error); continue; }
    const k = claveRonda(ronda);
    if (claves.has(k) || (ronda._app_id && appIds.has(ronda._app_id)) || (ronda._supabase_id && sbIds.has(ronda._supabase_id))) { dup.push(k); continue; }
    const rn = runnerConRepaso(ronda); // v7.02g (revisión P4 + 2.ª revisión)
    if (rn && j.rondas.some((x) => x.id === rn.id)) { dup.push(`${k} (ya registrada desde su runner ${rn.f})`); continue; }
    if (rn && !has('--sin-repaso')) { inval.push(`${k}: tiene runner (${rn.f}) y el CIERRE de la app no separa el REPASO de cifras → regístrala con su export: node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> --append (o --sin-repaso, a sabiendas)`); continue; }
    claves.add(k); if (ronda._app_id) appIds.add(ronda._app_id); if (ronda._supabase_id) sbIds.add(ronda._supabase_id);
    nuevas.push(ronda);
  }
  console.log(`PULL study_progress (app:cierre${desde ? ` desde ${desde}` : ''}${hasta ? ` hasta ${hasta}` : ''}): ${filas.length} filas · ${nuevas.length} nuevas · ${dup.length} ya en el registro · ${inval.length} inválidas${dry ? ' · DRY (no se escribe nada)' : ''}`);
  for (const r of nuevas) console.log(`  + ${r.fecha} ${r.tipoRonda} ${r.codigo}${r.sub_eje ? ' [' + r.sub_eje + ']' : ''} · n=${r.n} seg=${r.correctas_seguras} dud=${r.correctas_dudosas} · ${r.pct_ciego}% ciego${r.nota != null ? ` · nota ${r.nota}` : ''}${r.dia != null ? ` · D${r.dia}` : ''}`);
  for (const k of dup) console.log(`  = ${k} (duplicada, se salta)`);
  for (const e of inval) console.log(`  ! ${e}`);
  if (dry || !nuevas.length) { if (!dry && !nuevas.length) console.log('nada que apendar'); return; }
  j.rondas.push(...nuevas);
  if (!j._meta) j._meta = {};
  j._meta.actualizado = hoyISO(); j._meta.ultimo_pull = { fecha: hoyISO(), filas: filas.length, nuevas: nuevas.length };
  recalculaResumen(j);
  saveReg(j);
  console.log(`OK ${nuevas.length} ronda(s) apendada(s) → ${REG} (total ${j.rondas.length}) · perfil → ${generarPerfil(j)}`);
}
if (has('--pull')) {
  // sin process.exit(): en Node 24/Windows salir justo tras fetch dispara un assert de libuv; el proceso termina solo.
  pullDesdeApp().then(() => { process.exitCode = 0; }).catch((e) => { console.error('✗ --pull:', e.message); process.exitCode = 1; });
} else {
  main();
}
function main() {
if (has('--perfil')) {
  const j = loadReg();
  recalculaResumen(j);
  saveReg(j);
  console.log('perfil →', generarPerfil(j));
  process.exit(0);
}

if (has('--cerrar')) {
  const linea = opt('--cerrar', '');
  const ronda = parseLinea(linea);
  // v7.02g (revisión P4): en banco / eval anclada / carril B desde el lun 14-dic, la línea del runner (calculada en el navegador) cuenta en el % ciego las preguntas
  //   REPASO de cifras: solo vale la línea que imprime gen_encaps_minisim.js --registrar (lleva |rep=) o, a sabiendas, --sin-repaso
  const rnC = ronda.rep == null && !has('--sin-repaso') ? runnerConRepaso(ronda) : null; // v7.02g (2.ª revisión): por runner (también banco_09/10, reposición de F2)
  if (rnC) { console.error(`✗ --cerrar: ${ronda.tipoRonda} del ${ronda.fecha} tiene runner (${rnC.f}) y esta línea no trae |rep=: no separa el REPASO de cifras. Registra el export del runner: node DATA/_scripts/gen_encaps_minisim.js --registrar <export.json> --append (--inicio "AAAA-MM-DD HH:MM" si lo pide), o --sin-repaso si de verdad no hubo anexos leídos antes`); process.exit(1); }
  const j = loadReg();
  j.rondas.push(ronda);
  if (!j._meta) j._meta = {};
  j._meta.actualizado = hoyISO();
  recalculaResumen(j);
  saveReg(j);
  console.log(`OK ronda #${j.rondas.length} apendada: ${ronda.examen} ${ronda.tipoRonda} ${ronda.fecha} ${ronda.codigo} · n=${ronda.n} seg=${ronda.correctas_seguras} dud=${ronda.correctas_dudosas} · % ciego ${ronda.pct_ciego}%${ronda.nota != null ? (ronda.rep != null && ronda.n && ronda.n !== 25 ? ` · nota ${Math.round((ronda.nota * 25 / ronda.n) * 10) / 10}/25 (${ronda.nota}/${ronda.n} ciegas)` : ` · nota ${ronda.nota}/25`) : ''}`);
  console.log('perfil →', generarPerfil(j));
  if (has('--sql')) { fs.writeFileSync(SQL_OUT, sqlProgress([ronda]), 'utf8'); console.log('SQL →', SQL_OUT, '(aplicar por MCP execute_sql, proyecto qacynpqdrorpuegsmtcy)'); }
  process.exit(0);
}

// ── 2) cierre semanal ──
const semana = opt('--semana', lunesDe(hoyISO()));
if (!/^20\d\d-\d\d-\d\d$/.test(semana)) throw new Error('--semana inválida');
const lunes = lunesDe(semana), domingo = addDays(lunes, 6), lunesSig = addDays(lunes, 7), lunesPrev = addDays(lunes, -7);
const j = loadReg();
recalculaResumen(j);
const todas = j.rondas.map(normaliza).filter((r) => r.examen === 'ENCAPS' && r.fecha);          // rondas enteras (nota /25, % semanal)
const fragmentos = j.rondas.flatMap(explota).filter((r) => r.examen === 'ENCAPS' && r.fecha);   // por código (MIX explotado)
const enRango = (r, a, b) => r.fecha >= a && r.fecha <= b;
const sem = todas.filter((r) => enRango(r, lunes, domingo));
const semF = fragmentos.filter((r) => enRango(r, lunes, domingo));
const dosSemF = fragmentos.filter((r) => enRango(r, lunesPrev, domingo));

function agrega(rondas) {
  const porCodigo = {}, porArea = {};
  for (const r of rondas) {
    const c = (porCodigo[r.codigo] ||= { n: 0, seg: 0, dud: 0, fallos: emptyFallos(), rondas: 0, evalFallos: 0, tipos: new Set() });
    c.n += r.n; c.seg += r.correctas_seguras; c.dud += r.correctas_dudosas; c.rondas++; c.tipos.add(r.tipoRonda);
    addFallos(c.fallos, r.fallos_por_tipo);
    if (r.tipoRonda === 'eval_anclada') c.evalFallos += r.n - r.correctas_seguras - r.correctas_dudosas;
    // por área: solo códigos con área v3 (una ronda MIX sin preguntas[] no puede atribuirse a un área)
    const ar = areaDe(r.codigo);
    if (!VECTOR_V3[ar]) continue;
    const a = (porArea[ar] ||= { n: 0, seg: 0, dud: 0 });
    a.n += r.n; a.seg += r.correctas_seguras; a.dud += r.correctas_dudosas;
  }
  for (const c of Object.values(porCodigo)) { c.pct = pct(c.seg, c.n); c.fallosTot = sumFallos(c.fallos); c.tipos = [...c.tipos]; }
  for (const a of Object.values(porArea)) a.pct = pct(a.seg, a.n);
  return { porCodigo, porArea };
}
const S = agrega(semF), S2 = agrega(dosSemF);
const totalSem = sem.reduce((n, r) => n + r.n, 0), segSem = sem.reduce((n, r) => n + r.correctas_seguras, 0);
const pctSem = pct(segSem, totalSem);

// mini-sims (nota /25) — últimos 2 viernes del registro (ronda entera, nunca los fragmentos)
const minis = todas.filter((r) => r.tipoRonda === 'mini_sim').sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
// v7.02g (revisión P4): con --repaso (REPASO fuera de n), la nota es sobre las que quedan ciegas → a la escala /25 para el umbral y la alerta
const notasMini = minis.map((r) => { const x = r.nota ?? r.correctas_seguras + r.correctas_dudosas; return r.n && r.n !== 25 && (r.repaso || r.rep) ? Math.round((x * 25 / r.n) * 10) / 10 : x; });
const alertaMini = notasMini.length >= 2 && notasMini.slice(-2).every((x) => x < RECETA_MINISIM.alerta_25);

// temas calientes (últimas 2 semanas): % ciego < 75 con n ≥ 5 · eval anclada con ≥2 fallos · ≥3 fallos knowledge
// (los códigos sin área v3 — MIX sin detalle por pregunta — no son "tema": se excluyen; su señal es la nota /25)
const calientes = Object.entries(S2.porCodigo).filter(([codigo]) => !!VECTOR_V3[areaDe(codigo)]).map(([codigo, c]) => {
  const area = areaDe(codigo);
  const peso = VECTOR_V3[area].pct;
  const esCrit = esCritico(codigo);
  const kn = Object.values(c.fallos.knowledge).reduce((a, b) => a + b, 0);
  const motivos = [];
  if (c.n >= N_MIN && c.pct < CRUCERO_PCT) motivos.push(`% ciego ${c.pct}% < ${CRUCERO_PCT}%`);
  if (c.evalFallos >= 2) motivos.push(`eval anclada ${c.evalFallos} fallos`);
  if (kn >= 3) motivos.push(`${kn} fallos knowledge`);
  const score = Math.round(peso * Math.max(0, META_PCT - c.pct) * (esCrit ? 1.5 : 1) * (REBOTE_V3.includes(codigo) ? 1.2 : 1));
  return { codigo, area, peso, pct: c.pct, n: c.n, motivos, score, esCrit };
}).filter((x) => x.motivos.length).sort((a, b) => b.score - a.score);

// override propuesto para la semana siguiente
const slotsBase = [];
{
  let s = 0;
  for (const { fecha, dow } of fechas(D1, addDays(lunesSig, 3))) {
    if (dow === 5) continue;
    if (fecha >= lunesSig) slotsBase.push({ fecha, dow, code: CICLO[s % CICLO.length][0], prio: CICLO[s % CICLO.length][1] });
    s++;
  }
}
const principal = slotsBase.map((x) => x.code);
const cambios = [];
if (slotsBase.length === 4 && calientes.length) {
  const yaEnSemana = new Set(principal);
  // candidatos: calientes que existen en el CICLO (IV-1+IV-2 → IV-1, V-MED → V-7, IV-6+IV-7 → IV-6) y no caen ya esa semana
  const candidatos = calientes.filter((c) => !yaEnSemana.has(cicloCodeDe(c.codigo)) && CICLO.some((x) => x[0] === cicloCodeDe(c.codigo)));
  // slots sustituibles: nunca I-3 / V-2 (top-2); primero MEDIA/ALTA, luego CRÍTICA cuyo % ciego reciente ≥ 85
  const recDe = (code) => S2.porCodigo[code] || S2.porCodigo[Object.keys(CICLO_CODE).find((k) => CICLO_CODE[k] === code && S2.porCodigo[k]) || ''];
  const orden = slotsBase.map((x, i) => ({ i, ...x, rec: recDe(x.code) })).filter((x) => x.code !== 'I-3' && x.code !== 'V-2')
    .sort((a, b) => (a.prio === 'CRITICA') - (b.prio === 'CRITICA') || ((b.rec?.pct ?? 0) - (a.rec?.pct ?? 0)));
  let k = 0;
  for (const slot of orden) {
    if (cambios.length >= 2 || k >= candidatos.length) break;
    if (slot.prio === 'CRITICA' && !(slot.rec && slot.rec.n >= N_MIN && slot.rec.pct >= META_PCT)) continue; // un crítico solo se cede si ya está dominado
    const cand = candidatos[k++];
    principal[slot.i] = cicloCodeDe(cand.codigo);
    cambios.push(`${slot.fecha} ${slot.code} → ${principal[slot.i]} (${cand.motivos.join('; ')})`);
  }
}
// secundarios: códigos de cola larga con fallos en las 2 semanas van primero
const colaFallos = COLA_LARGA.map((c) => c.codigo).filter((c) => S2.porCodigo[c] && S2.porCodigo[c].pct < META_PCT);
const secundarios = colaFallos.length ? [0, 1, 2, 3].map((i) => colaFallos[i % colaFallos.length]) : null;
const override = { generado: hoyISO(), semana: lunesSig, base: slotsBase.map((x) => x.code), principal, ...(secundarios ? { secundarios } : {}), motivo: cambios.length ? `gen_encaps_semana ${lunes}: ${cambios.join(' · ')}` : `gen_encaps_semana ${lunes}: sin cambios (rotación base)`, calientes: calientes.slice(0, 8).map((c) => c.codigo), pct_ciego_semana: pctSem, alerta_minisim: alertaMini, n_min_por_codigo: N_MIN, codigos_con_n_min: Object.entries(S2.porCodigo).filter(([, v]) => v.n >= N_MIN).map(([c]) => c) };

// informe
const L = [];
L.push(`# Cierre semanal ENCAPS · semana del ${lunes} (generado ${hoyISO()})`);
L.push('');
L.push(`**% CIEGO semanal: ${totalSem ? pctSem + '%' : 'sin rondas'}** (${segSem}/${totalSem} seguras · ${sem.length} rondas) · meta ${META_PCT}% · crucero ${CRUCERO_PCT}%`);
L.push('');
L.push('## Por área vs vector v3');
L.push('| Área | v3 % | Q | % ciego | brecha a 85 | zona |');
L.push('|---|---|---|---|---|---|');
for (const a of ['II', 'I', 'V', 'III', 'IV']) {
  const x = S.porArea[a];
  const z = !x ? 'sin datos' : x.pct >= META_PCT ? 'GO' : x.pct >= CRUCERO_PCT ? 'crucero' : 'BRECHA';
  L.push(`| ${a} ${VECTOR_V3[a].label} | ${VECTOR_V3[a].pct} (${VECTOR_V3[a].lo}-${VECTOR_V3[a].hi}) | ${x ? x.n : 0} | ${x ? x.pct + '%' : '–'} | ${x ? Math.round(Math.max(0, META_PCT - x.pct) * 10) / 10 + ' pp' : '–'} | ${z} |`);
}
L.push('');
L.push('## Por código (esta semana; las rondas MIX, banco_dia, eval_anclada y carril_b con preguntas[] van repartidas por el código de cada ítem; el REPASO de cifras no cuenta)');
L.push('| Código | rondas | Q | seguras | dudosas | fallos | % ciego | knowledge / transfer / proceso |');
L.push('|---|---|---|---|---|---|---|---|');
for (const [c, x] of Object.entries(S.porCodigo).sort((a, b) => a[1].pct - b[1].pct)) {
  const f = x.fallos;
  const fk = Object.values(f.knowledge).reduce((p, q) => p + q, 0), ft = Object.values(f.transfer).reduce((p, q) => p + q, 0), fp = Object.values(f.proceso).reduce((p, q) => p + q, 0);
  L.push(`| ${c}${esCritico(c) ? ' ★' : REBOTE_V3.includes(c) ? ' ↩' : ''} | ${x.rondas} | ${x.n} | ${x.seg} | ${x.dud} | ${x.n - x.seg - x.dud} | ${x.pct}% | ${fk} / ${ft} / ${fp} |`);
}
L.push('');
L.push(`## Mini-sims (/25) · umbral ${RECETA_MINISIM.umbral_25} · alerta <${RECETA_MINISIM.alerta_25} ×2`);
L.push(minis.length ? minis.map((r, i) => `- ${r.fecha}: **${notasMini[i]}/25**${(r.repaso || r.rep) && r.n && r.n !== 25 ? ` (${r.nota ?? r.correctas_seguras + r.correctas_dudosas}/${r.n} ciegas; el REPASO, fuera)` : ''} (seguras ${r.correctas_seguras}, % ciego ${r.pct_ciego}%)`).join('\n') : '- sin mini-sims registrados (cierra el viernes con tipoRonda=mini_sim y nota=NN)');
if (alertaMini) L.push('\n**⚠ ALERTA: dos mini-sims seguidos <15/25 → re-ponderar la semana siguiente (override abajo).**');
L.push('');
L.push(`## Temas calientes (últimas 2 semanas, ordenados por peso v3 × brecha; n ≥ ${N_MIN} por código)`);
L.push(calientes.length ? calientes.map((c) => `- **${c.codigo}**${c.esCrit ? ' ★' : ''} (área ${c.area} ${c.peso}%) · % ciego ${c.pct}% en ${c.n}Q · ${c.motivos.join(' · ')} · score ${c.score}`).join('\n') : `- ninguno (o sin datos suficientes: n ≥ ${N_MIN} por código)`);
L.push(`- Códigos con n ≥ ${N_MIN} en la ventana: ${override.codigos_con_n_min.join(' · ') || 'ninguno'} · críticos v3 con n ≥ ${N_MIN}: ${CRITICOS_V3.filter((c) => (S2.porCodigo[c] || {}).n >= N_MIN).length}/8`);
L.push('');
L.push(`## Override propuesto para la semana del ${lunesSig}`);
L.push(`- Rotación base (CICLO v3): ${slotsBase.map((x) => `${x.fecha.slice(5)} ${x.code}`).join(' · ') || '(fuera del ciclo sembrado)'}`);
L.push(`- Propuesta principal: **${principal.join(' · ')}**${cambios.length ? '' : ' (sin cambios)'}`);
if (cambios.length) L.push(cambios.map((c) => `  - ${c}`).join('\n'));
if (secundarios) L.push(`- Secundarios (cola larga con fallos): ${secundarios.join(' · ')}`);
L.push(`- Regla: máximo 2 sustituciones/semana · I-3 y V-2 nunca se ceden · un crítico solo se cede si ya está ≥85% con n ≥ ${N_MIN}.`);
L.push('');
L.push('## Cómo aplicar');
L.push('```');
if (lunesSig > F1_FIN) L.push(`# ⚠ v6.00: la semana del ${lunesSig} ya es F2 (intensiva + carril B congelado): este override NO cambia ninguna fila del mantenimiento (termina el ${F1_FIN}); el barrido se re-ordena con gen_encaps_intensivo_2027.js --pretest`);
L.push(`node DATA/_scripts/gen_encaps_mantenimiento_2027.js ${D1} --hasta ${F1_FIN} --override DATA/ENCAPS/TRACKING_ERRORES/SEMANAS/override_${lunesSig}.json`); // v6.00: --hasta explícito (§C3; antes sin él re-insertaba 61-92)
L.push('# → el generador lee SEMANAS/overrides_acumulado.json (todas las semanas anteriores) y AÑADE esta; revisar');
L.push('#   DATA/_scripts/_encaps_mantenimiento_2027.sql y aplicarlo por MCP execute_sql (proyecto qacynpqdrorpuegsmtcy);');
L.push('#   backup por defecto study_schedule_bk_<YYYYMMDD> (aborta si ya existe) · el DELETE solo toca modo=MANTENIMIENTO.');
L.push('```');
const informe = L.join('\n') + '\n';
fs.mkdirSync(SEMANAS_DIR, { recursive: true });
fs.writeFileSync(path.join(SEMANAS_DIR, `semana_${lunes}.md`), informe, 'utf8');
fs.writeFileSync(path.join(SEMANAS_DIR, `override_${lunesSig}.json`), JSON.stringify(override, null, 1) + '\n', 'utf8');
// acumulado: la semana siguiente se AÑADE (o se reemplaza a sí misma si se re-cierra la semana); las anteriores se conservan
{
  let ac = { _meta: {}, semanas: {} };
  if (fs.existsSync(ACUMULADO)) { try { ac = JSON.parse(fs.readFileSync(ACUMULADO, 'utf8')); } catch (e) { console.warn('⚠ overrides_acumulado.json ilegible: se reescribe'); } }
  ac._meta = { ...(ac._meta || {}), descripcion: 'Merge de TODOS los overrides semanales aplicados al ciclo ENCAPS MANTENIMIENTO 2027-I (clave = lunes ISO). gen_encaps_mantenimiento_2027.js lo lee por defecto: regenerar el SQL sin este fichero devolvería las semanas pasadas a la rotación base. Lo escriben gen_encaps_semana.js (cierre semanal) y gen_encaps_mantenimiento_2027.js (--override).', actualizado: hoyISO() };
  ac.semanas = { ...(ac.semanas || {}), [lunesSig]: override };
  fs.writeFileSync(ACUMULADO, JSON.stringify(ac, null, 1) + '\n', 'utf8');
  console.log(informe);
  console.log('→', path.join(SEMANAS_DIR, `semana_${lunes}.md`));
  console.log('→', path.join(SEMANAS_DIR, `override_${lunesSig}.json`));
  console.log('→', ACUMULADO, '·', Object.keys(ac.semanas).length, 'semana(s) acumuladas:', Object.keys(ac.semanas).sort().join(', '));
}
saveReg(j);
console.log('perfil →', generarPerfil(j));
if (has('--sql')) { fs.writeFileSync(SQL_OUT, sqlProgress(sem.filter((r) => !r._legacy)), 'utf8'); console.log('SQL →', SQL_OUT, '(rondas v3 de la semana; aplicar por MCP execute_sql)'); }
} // main()
