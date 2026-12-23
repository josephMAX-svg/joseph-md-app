/**
 * gen_mir_guia.js — genera src/lib/mirGuiaDatos.ts (DATOS de la guía MIR «qué · cuánto · cómo»; la LÓGICA vive en src/lib/mirGuia.ts).
 *   node DATA/MIR/guia_lectura/gen_mir_guia.js            → escribe src/lib/mirGuiaDatos.ts (aborta si un bloque no cuadra)
 *   node DATA/MIR/guia_lectura/gen_mir_guia.js --check    → regenera en memoria, compara con el fichero y valida la guía de TODOS los
 *                                                           días (D1-D78 del plan + TODAS las sesiones del banqueo —220 en v6.08 · 225 en la v6.07 final · 203 en v6.06 = v6.05—, también desplazadas
 *                                                           a los inicios de turno del SERUMS) con guia.validarGuia (exit 1 si falla)
 * Entradas (nada a mano en el .ts):
 *   · DATA/MIR/guia_lectura_semana1-2.json (E2, gen_guia_lectura.js: medición real ProMIR; v6.03: D1-D76) → MIR_GUIA_MEDIDA (bloque 60′ de
 *     cada día con la hora prefijada en cada paso + las preguntas exactas de cada paso: extra D1 · eval · cierre · pre-test · quiz);
 *   · src/lib/mirDailyPlan.ts (fechas, D#, capId: el JSON debe coincidir o se aborta) · src/lib/mirPreguntasOficiales.ts (nº de preguntas
 *     del pool oficial por capítulo del plan y por asignatura → MIR_POOL_POR_CAP / MIR_POOL_POR_ASIG, para la regla de los días sin medir).
 * Bitácora
 *  · v6.02c (18-oct-2026, E3): nuevo. No cambia fechas, D#, filas ni el pool: solo describe cada franja.
 *  · v6.03 (20-oct-2026 · corrimiento D1 = mié 21-oct + medición completa): MIR_GUIA_MEDIDA cubre D1-D76 (los 76 capítulos del plan medidos;
 *    D77 mini-MIR y D78 corrección siguen en mirGuia.ts porque no leen capítulo); se emite una línea compacta por día (el fichero pasa de 10 a
 *    76 días sin multiplicar su tamaño por 8) y MIR_CAP_MEDIDO (capId → minutos de lectura completa, palabras y las 3 secciones de más peso)
 *    para que el BANQUEO (mantenimiento · extensión · repuestas) también lleve el dato medido en la corrección Whole-Page. --check valida que
 *    TODOS los días-tema estén medidos.
 *  · v6.03b (20-oct-2026 · método RaviMedTest, DATA/MIR/METODO_RAVIMEDTEST.md): lee DATA/MIR/metodo_ravimedtest.json y emite MIR_METODO
 *    (mazo personal APEX::MIR + mazo base de Ravi suspendido que se desbloquea por asignatura · cuotas · repaso relacional por asignatura con su
 *    nota madre del vault y las carpetas de Ravi · vídeos públicos de su canal). La lógica que mete el método DENTRO de los pasos está en
 *    mirGuia.ts (metodoRavi; MIR_GUIA_MEDIDA sigue siendo la medición pura). --check comprueba además, día a día, que el método está en la
 *    guía real: repaso relacional ANTES el día que empieza cada asignatura (salvo D1) y AL TERMINAR el último día · Anki con el mazo personal
 *    primero y el de Ravi después · D1 importa el mazo Ravi suspendido · D77 con reloj y revisión formal · D78 con el orden de corrección.
 *    Las notas madre del vault se comprueban en disco si el vault está montado (si no, solo avisa).
 *  · v6.05 (24-oct-2026 · corrimiento D1 = lun 26-oct): sin cambios de lógica; las fechas salen de mirDailyPlan (D1 lun 26-oct → D78 lun 15-feb) y del
 *    JSON regenerado; el banqueo pasa a 203 sesiones con otra composición (58 mant. con el sáb 8-may + 141 ext. + 4 repuestas mar 26 → vie 29-oct-2027).
 *  · v6.06 (31-oct-2026 · corrimiento D1 = lun 2-nov): sin cambios de lógica; fechas de mirDailyPlan (D1 lun 2-nov → D78 lun 22-feb) y del JSON
 *    regenerado; banqueo = 203 sesiones (59 mant. con los sáb 8 y 15-may + 135 ext. + 9 repuestas mar 26-oct → vie 5-nov-2027).
 *  · v6.08 (14-nov-2026 · re-fecha D1 = lun 16-nov): sin cambios de lógica; fechas de mirDailyPlan (D1 lun 16-nov → D78 lun 8-mar) y del JSON
 *    regenerado; banqueo = 220 sesiones (61 mant. con los sáb 8, 15, 22 y 29-may + 159 ext. hasta el vie 3-dic-2027; sin repuestas).
 *  · v6.09 (16-nov-2026 · D1 = mar 17-nov; el jue 31-dic pasa a hábil): sin cambios de lógica; fechas de F1 de mirDailyPlan (D1 mar 17-nov → D32 jue
 *    31-dic; desde D33 lun 4-ene igual que la v6.08, D78 lun 8-mar) y del JSON regenerado; banqueo sin cambio (220 sesiones).
 *  · v6.10 · tanda C (17-nov-2026 · decidido con Joseph en el chat MIR): MIR_METODO lleva el estado real del mazo de Ravi («1º VUELTA», ya en Anki, 851
 *    tarjetas suspendidas) y las tarjetas por subtema contadas (raviPorCap); --check exige en D1-D76 las reglas A (la hora empieza con preguntas; Anki solo
 *    repasa), B (sin importar nada; reactivación POR SUBTEMA al terminarlo, al final del día) y D (el pre-test no muestra la sección antes de contestar).
 *  · v6.10 · base cero (18-nov-2026 · Joseph: «todos estamos partiendo de CERO … las preguntas tienen que ser REALES»): MIR_METODO.fases (metodo_ravimedtest.json:
 *    F1 BASE nivel 1 D1-D32 · F2 CONSOLIDACIÓN niveles 1-2 D33-D76 · F3 DISCRIMINATIVA nivel 3 D77-D78 + banqueo; puerta de avance medida en el log). --check
 *    exige en cada día su FASE (aviso), el quiz al nivel de su fase, el criterio APEX de su fase, en F1 la LECTURA DE BASE en orden y el pre-test como línea
 *    base, ninguna sección saltada por acertar el pre-test (1.ª vuelta) y ningún paso —plan ni banqueo— con preguntas que no sean MIR oficiales.
 *  · v6.10 · base cero · fix 18-nov (revisión de los frentes): --check exige además en F1 (D1-D32) la LECTURA DE BASE sin ninguna sección PARCIAL, secciones y
 *    reserva en el orden del capítulo, y al principio del «cómo» la cobertura del día (minutos leídos / lectura completa medida) con el destino del resto
 *    (2.ª vuelta con fecha). Antes solo buscaba /se saltan/ y el prefijo «LECTURA DE BASE».
 *  · v6.10e (18-nov-2026 · revisión adversarial): la cobertura de F1 se comprueba a 150 palabras/min y con la fecha de la 2.ª vuelta antes del carácter 100
 *    del «cómo» (el Calendar lo corta a 110; antes se buscaba en 260) · metodo_ravimedtest.json fases[2].avance ya no dice «oct-2027» y --check exige 0
 *    «oct-2027» en la guía D1-D78, en los avisos de fase y en las 220 sesiones del banqueo (mir-5).
 *  · v6.10r (19-nov-2026 · chat MIR, hallazgo 9): --check exige que ningún plan B (D1-D78 y el banqueo) remita al pool oficial de la app ni a la nota madre,
 *    que los ids que nombra sean los de su propio pre-test, que D1-D76 aplacen el quiz y que el banqueo diga que sus Q son las de hoy.
 *  · v6.07 (8-nov-2026 · corrimiento D1 = lun 9-nov): sin cambios de lógica; fechas de mirDailyPlan (D1 lun 9-nov → D78 lun 1-mar) y del JSON
 *    regenerado; banqueo = 203 sesiones (60 mant. con los sáb 8, 15 y 22-may + 129 ext. + 14 repuestas mar 26-oct → vie 12-nov-2027).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, cargarModuloTS } = require('../../_scripts/usmle/cargar_ts');

const CHECK = process.argv.includes('--check');
const OUT = path.join(ROOT, 'src', 'lib', 'mirGuiaDatos.ts');
const JSONF = path.join(ROOT, 'DATA', 'MIR', 'guia_lectura_semana1-2.json');
const aborta = (m) => { console.error('✗ ' + m + ' — ABORTO, no se escribe src/lib/mirGuiaDatos.ts'); process.exit(1); };

const cache = new Map();
const MD = cargarModuloTS(path.join('src', 'lib', 'mirDailyPlan.ts'), cache);
const POOL = cargarModuloTS(path.join('src', 'lib', 'mirPreguntasOficiales.ts'), cache);
const G = cargarModuloTS(path.join('src', 'lib', 'guia.ts'), cache);
const J = JSON.parse(fs.readFileSync(JSONF, 'utf8'));

// ── v6.03b: método RaviMedTest (DATA/MIR/metodo_ravimedtest.json → MIR_METODO) ──────────────────────────────────────────────────────
const METODOF = path.join(ROOT, 'DATA', 'MIR', 'metodo_ravimedtest.json');
const MJ = JSON.parse(fs.readFileSync(METODOF, 'utf8'));
const VAULT_DIR = 'D:/JOSEPH/Vault_Medicina MIR_Joseph';
const vaultMontado = fs.existsSync(VAULT_DIR);
const obsUrl = (file) => 'obsidian://open?vault=' + encodeURIComponent(MJ.relacional.vault) + '&file=' + encodeURIComponent(file);
const metodoAsig = {};
for (const b of MD.mirBloques()) {
  const a = MJ.asignaturas[String(b.num)];
  if (!a) aborta(`metodo_ravimedtest.json: falta la asignatura ${b.num} (${b.asignatura}) del plan`);
  if (a.asignatura !== b.asignatura) aborta(`metodo_ravimedtest.json: la asignatura ${b.num} se llama «${a.asignatura}» y en mirDailyPlan «${b.asignatura}»`);
  const file = `03_MIR/${a.vault}/00_introduccion_a_la_asignatura/_concepto_madre`;
  if (vaultMontado && !fs.existsSync(path.join(VAULT_DIR, file + '.md'))) aborta(`la nota madre «${file}.md» de ${b.asignatura} no existe en el vault`);
  metodoAsig[b.num] = { asignatura: b.asignatura, dIni: b.dIni, dFin: b.dFin, nota: obsUrl(file), ravi: a.ravi };
}
for (const u of [MJ.anki.mazoBaseBusca, MJ.relacional.raviBusca, ...Object.values(MJ.videos).map((v) => v.url)]) if (!/^https:\/\//.test(u)) aborta(`metodo_ravimedtest.json: URL no válida ${u}`);
if (!(MJ.relacional.min >= 1 && MJ.relacional.min1dia >= 1 && MJ.relacional.min * 2 <= 10 && MJ.relacional.min1dia * 2 <= 6)) aborta('metodo_ravimedtest.json: minutos del repaso relacional fuera de rango (salen del APEX de 10′)');
// v7.00 (corrector, 28-nov-2026): las FECHAS de las fases (tramo y avance) se DERIVAN del plan, no se escriben a mano en metodo_ravimedtest.json (las 72
//   guías del 30-nov al 11-mar decían «el lun 4-ene (D33)» y «el vie 5-mar-2027 (D77)», fechas de la v6.10-v6.12): {{D<n>}} = fecha real del D<n> en
//   mirDailyPlan («vie 15-ene») · {{D<n>a}} = con año · {{asig:D<n>}} = su asignatura (sin «y Nutrición») · {{banqueo}} = 1.er día del banqueo (mirMantenimiento,
//   con año) · {{handoff}} = último día del banqueo (MIR_MANT_META.fin, con año). Un token sin resolver o una fecha «… (D<n>» que no sea la del D<n>: ABORTA.
const MMf = cargarModuloTS(path.join('src', 'lib', 'mirMantenimiento.ts'), cache);
const DOWf = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MESf = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fdF = (iso, conAnio) => { const d = new Date(iso + 'T12:00:00Z'); return `${DOWf[d.getUTCDay()]} ${d.getUTCDate()}-${MESf[d.getUTCMonth()]}${conAnio ? `-${iso.slice(0, 4)}` : ''}`; };
const diaMir = (n) => { const x = MD.MIR_DIAS.find((y) => y.d === n); if (!x) aborta(`metodo_ravimedtest.json: una fase cita el D${n}, que no está en mirDailyPlan`); return x; };
const fasesTxt = (t) => {
  const out = String(t || '').replace(/\{\{(?:(asig):)?D(\d+)(a)?\}\}|\{\{(banqueo|handoff)\}\}/g, (m, asig, n, a, k) => {
    if (k === 'banqueo') return fdF(MMf.MIR_MANT_DIAS[0].fecha, true);
    if (k === 'handoff') return fdF(MMf.MIR_MANT_META.fin, true);
    const x = diaMir(Number(n));
    return asig ? x.asignatura.replace(/ y Nutrición$/, '') : fdF(x.fecha, !!a);
  });
  if (/\{\{/.test(out)) aborta(`metodo_ravimedtest.json: token de fecha sin resolver en «${out.slice(0, 120)}»`);
  for (const m of out.matchAll(/((?:dom|lun|mar|mié|jue|vie|sáb) \d{1,2}-[a-z]{3}(?:-\d{4})?) \(D(\d+)/g)) {
    const x = diaMir(Number(m[2])), f = m[1].replace(/-\d{4}$/, '');
    if (f !== fdF(x.fecha, false)) aborta(`metodo_ravimedtest.json: «${m[0]}» pero el D${m[2]} es el ${fdF(x.fecha, false)}`);
  }
  return out;
};
const metodo = {
  version: MJ._meta.version, doc: MJ._meta.doc,
  mazoPersonal: MJ.anki.mazoPersonal, mazoBase: MJ.anki.mazoBase, mazoBaseBusca: MJ.anki.mazoBaseBusca, presetBase: MJ.anki.presetBase,
  mazoBaseEstado: MJ.anki.mazoBaseEstado || '', raviPorCap: MJ.anki.raviPorCap || {}, // v6.10 · tanda C: el mazo «1º VUELTA» ya está en Anki · reactivación por subtema
  nuevasBase1V: MJ.anki.nuevasBase1V, nuevasBaseBanqueo: MJ.anki.nuevasBaseBanqueo, umbralVencidas: MJ.anki.umbralVencidas,
  relMin: MJ.relacional.min, relMin1dia: MJ.relacional.min1dia, raviCarpeta: MJ.relacional.raviCarpeta, raviBusca: MJ.relacional.raviBusca, seccionNota: MJ.relacional.seccionNota,
  videos: MJ.videos, asignaturas: metodoAsig,
  // v6.10 · base cero (18-nov-2026): fases de la 1.ª vuelta (nivel de aprovechamiento de cada pregunta + puerta de avance) → mirGuia.mirFaseDe
  fases: (MJ.fases || []).map((f) => ({ n: f.n, id: f.id, nombre: f.nombre, dDesde: f.dDesde, dHasta: f.dHasta, banqueo: !!f.banqueo, tramo: fasesTxt(f.tramo), pretest: f.pretest || '', lectura: f.lectura || '', quiz: f.quiz, apex: f.apex, avance: fasesTxt(f.avance) })),
};
// v6.10 · base cero: las fases cubren D1-D78 sin huecos ni solapes, en orden, y la última lleva el banqueo
{
  const F = metodo.fases; const nDias = MD.MIR_DIAS.length;
  if (!F.length) aborta('metodo_ravimedtest.json: faltan las fases de la 1.ª vuelta (v6.10 · base cero)');
  F.forEach((f, i) => {
    if (f.n !== i + 1) aborta(`metodo_ravimedtest.json: la fase ${i + 1} se numera ${f.n}`);
    if (f.dDesde !== (i ? F[i - 1].dHasta + 1 : 1)) aborta(`metodo_ravimedtest.json: la fase ${f.n} empieza en D${f.dDesde} (hueco o solape)`);
    if (!(f.dHasta >= f.dDesde) || !f.quiz || !f.apex || !f.avance) aborta(`metodo_ravimedtest.json: la fase ${f.n} está incompleta`);
  });
  if (F[F.length - 1].dHasta !== nDias || !F[F.length - 1].banqueo) aborta(`metodo_ravimedtest.json: la última fase debe acabar en D${nDias} y llevar el banqueo`);
}

// ── D1-D10 medidos ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const q = (x) => { const o = { id: x.promir, url: x.url }; if (x.seccion !== undefined) o.seccion = x.seccion; if (x.fuente === 'pool app' && x.id) o.pool = x.id; return o; };
const medida = {};
for (const m of J.mir) {
  const dia = MD.mirDiaN(m.d);
  if (!dia) aborta(`D${m.d} del JSON no existe en mirDailyPlan`);
  if (dia.fecha !== m.fecha || dia.capId !== m.capId) aborta(`D${m.d}: el JSON (${m.fecha} · ${m.capId}) no coincide con mirDailyPlan (${dia.fecha} · ${dia.capId}) → regenera el JSON con gen_guia_lectura.js`);
  const b = m.bloque;
  const pasos = b.pasos.map((p) => { const o = { min: p.min, que: p.hora ? `${p.hora} · ${p.que}` : p.que, como: p.como }; if (p.enlace) o.enlace = p.enlace; return o; });
  const bloque = { franja: b.franja, plan: 'mir', titulo: b.titulo, totalMin: b.totalMin, pasos, recursos: b.recursos, hecho: b.hecho };
  if (b.planB) bloque.planB = b.planB;
  if (b.aviso) bloque.aviso = b.aviso;
  const errs = G.validarGuia(bloque);
  if (errs.length) aborta(`D${m.d}: ${errs.join(' · ')}`);
  const p = m.preguntas;
  const preguntas = { pretest: (p.pretest || []).map(q), quiz: (p.quiz || []).map(q) };
  if (p.extraD1) preguntas.extra = p.extraD1.map(q);
  if (p.eval) preguntas.eval = p.eval.map((s) => ({ slot: s.slot, d: s.dia, tema: s.tema, qs: s.preguntas.map(q) }));
  if (p.cierre) preguntas.cierre = p.cierre.map(q);
  const l = m.lectura || {};
  medida[m.d] = {
    d: m.d, fecha: m.fecha, capId: m.capId, bloque, preguntas,
    lectura: { minUsados: l.minUsados ?? null, minCapitulo: m.capitulo ? m.capitulo.minLecturaCompleta : null, paraLa2aVuelta: l.paraElRepaso ? l.paraElRepaso.min ?? null : null },
  };
}

// ── pool oficial por capítulo del plan y por asignatura ─────────────────────────────────────────────────────────────────────────────
const porCap = {}; const porAsig = {};
for (const d of MD.MIR_DIAS) {
  if (d.d > MD.MIR_TEMAS_TOTAL) continue;
  porCap[d.capId] = POOL.preguntasDeCapitulo(d.capId).length;
  porAsig[d.num] = POOL.preguntasDeAsignatura(d.num).length;
}

// ── v6.03: índice compacto por capítulo para el banqueo (minutos de lectura completa + 3 secciones de más peso, medidos) ──────────────
const capMedido = {};
for (const m of J.mir) {
  const c = m.capitulo; if (!c) continue;
  const score = (u) => u.citasDesde2020 * 3 + (u.citasDesde2015 - u.citasDesde2020) * 2 + (u.citasMIR - u.citasDesde2015);
  const top = c.secciones.filter((u) => u.nivel !== 'H2' && score(u) > 0).map((u, i) => ({ u, i })).sort((a, b) => score(b.u) - score(a.u) || a.i - b.i).slice(0, 3).map(({ u }) => `${u.titulo} (${u.min}′)`);
  capMedido[m.capId] = { d: m.d, num: MD.mirDiaN(m.d).num, tema: m.tema, min: c.minLecturaCompleta, palabras: c.palabras + c.palabrasTabla, citasMIR: c.citasMIR, top };
}

// ── emisión ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const J2 = (o) => JSON.stringify(o, null, 1);
/** v6.03: una línea por clave (76 días) para que el fichero no crezca ×8 con la indentación. */
const J1L = (o) => '{\n' + Object.entries(o).map(([k, v]) => ` ${JSON.stringify(String(k))}: ${JSON.stringify(v)}`).join(',\n') + '\n}';
const _WD = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const _MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmtF = (iso) => `${_WD[new Date(iso + 'T12:00:00Z').getUTCDay()]} ${+iso.slice(8)}-${_MES[+iso.slice(5, 7) - 1]}-${iso.slice(0, 4)}`;
const dMed = Object.keys(medida).map(Number).sort((a, b) => a - b);
const rangoMedido = `D${dMed[0]}-D${dMed[dMed.length - 1]} medidos (${fmtF(medida[dMed[0]].fecha)} → ${fmtF(medida[dMed[dMed.length - 1]].fecha)})`;
const meta = {
  version: J._meta.version, generado: J._meta.generado, fuente: 'DATA/MIR/guia_lectura_semana1-2.json (E2 · medición ProMIR 18-oct + 20-oct-2026 + 12-dic-2026 —5 de la v7.02b—, los 76 capítulos del plan) + mirDailyPlan + mirPreguntasOficiales',
  medidos: Object.keys(medida).map(Number), ritmo: J._meta.metodo.ritmo, lectura15: J._meta.metodo.lectura15, preguntas: J._meta.metodo.preguntas,
  noVerificado: J._meta.metodo.noVerificado,
};
const out = `/**
 * mirGuiaDatos.ts — DATOS de la guía MIR «qué · cuánto · cómo» (la lógica, la regla de los días sin medir y el banqueo están en src/lib/mirGuia.ts).
 * GENERADO por DATA/MIR/guia_lectura/gen_mir_guia.js — NO editar a mano:
 *   node DATA/MIR/guia_lectura/gen_mir_guia.js            (escribe) · --check (compara + valida todos los días)
 * Fuente: DATA/MIR/guia_lectura_semana1-2.json (E2, medición real de cada capítulo ProMIR el 18-oct, el 20-oct y el 12-dic-2026 (5 de la v7.02b): palabras deduplicadas, secciones,
 * figuras, clips y preguntas MIR citadas) · nº de preguntas del pool oficial por capítulo/asignatura (mirPreguntasOficiales).
 * ${rangoMedido}. Las ids de pregunta son las de ProMIR (/pregunta/MIR/AAAA-NNN = «MIR AAAA-AAAA+1, Pnnn»);
 * \`pool\` = id del pool de la app (año del examen = ProMIR + 1) cuando la pregunta viene de ahí (manda la lista del pool de la app si difiere).
 * v6.02c (18-oct-2026, E3): nuevo.
 * v6.03 (20-oct-2026): los 76 capítulos del plan medidos → MIR_GUIA_MEDIDA = D1-D76 (una línea por día) + MIR_CAP_MEDIDO para el banqueo.
 * v6.03b (20-oct-2026): + MIR_METODO (método RaviMedTest, DATA/MIR/metodo_ravimedtest.json · doc DATA/MIR/METODO_RAVIMEDTEST.md). MIR_GUIA_MEDIDA
 *   sigue siendo la medición pura: mirGuia.metodoRavi mete el método en los pasos (Anki, APEX, repaso relacional) sin cambiar franjas ni los 60′.
 */
import type { GuiaBloque } from './guia';

export interface MirGuiaQ { id: string; url: string; seccion?: string | null; pool?: string }
export interface MirGuiaEvalSlot { slot: string; d: number; tema: string; qs: MirGuiaQ[] }
export interface MirGuiaPreguntas { extra?: MirGuiaQ[]; eval?: MirGuiaEvalSlot[]; cierre?: MirGuiaQ[]; pretest: MirGuiaQ[]; quiz: MirGuiaQ[] }
export interface MirGuiaMedida {
  d: number; fecha: string; capId: string; bloque: GuiaBloque; preguntas: MirGuiaPreguntas;
  /** minutos de la lectura 15′ usados · lectura completa del capítulo · lo que queda para la 2.ª vuelta (medido) */
  lectura: { minUsados: number | null; minCapitulo: number | null; paraLa2aVuelta: number | null };
}

export const MIR_GUIA_DATOS_META = ${J2(meta)};

export const MIR_GUIA_MEDIDA: Record<number, MirGuiaMedida> = ${J1L(medida)};

/** v6.03: dato MEDIDO por capítulo del plan (capId): día del plan, asignatura (num), minutos de la lectura completa a 180 ppm, palabras (texto +
 *  tablas), preguntas MIR citadas y las 3 secciones de más peso (citadas ponderadas por recencia) con sus minutos → corrección del banqueo. */
export interface MirCapMedido { d: number; num: number; tema: string; min: number; palabras: number; citasMIR: number; top: string[] }
export const MIR_CAP_MEDIDO: Record<string, MirCapMedido> = ${J1L(capMedido)};

/** Nº de preguntas del pool oficial (MIR 2022-2026, no anuladas) por capítulo del plan (capId) — regla del pre-test/quiz D11+. */
export const MIR_POOL_POR_CAP: Record<string, number> = ${JSON.stringify(porCap)};
/** Nº de preguntas del pool oficial por asignatura (num) — tests de cierre. */
export const MIR_POOL_POR_ASIG: Record<number, number> = ${JSON.stringify(porAsig)};

/** v6.03b: método RaviMedTest adaptado a la hora MIR (DATA/MIR/METODO_RAVIMEDTEST.md). \`asignaturas\` por num: días de inicio/fin del bloque en el plan,
 *  nota madre del vault (sección del repaso relacional) y carpetas de relacionales de Ravi en el Drive compartido (solo nombres: repo público).
 *  Los enlaces de Drive son búsquedas por nombre en el Drive de Joseph. Cuotas de nuevas = adaptación propia (Ravi no las da). */
export interface MirMetodoAsig { asignatura: string; dIni: number; dFin: number; nota: string; ravi: string[] }
export interface MirMetodo {
  version: string; doc: string; mazoPersonal: string; mazoBase: string; mazoBaseBusca: string; presetBase: string;
  /** v6.10 · tanda C: estado real del mazo de Ravi en Anki y tarjetas de «1º VUELTA» por capítulo (capId) contadas con Joseph (las que faltan se buscan por texto) */
  mazoBaseEstado: string; raviPorCap: Record<string, { n: number; tema: string; nota?: string }>;
  nuevasBase1V: number; nuevasBaseBanqueo: number; umbralVencidas: number;
  relMin: number; relMin1dia: number; raviCarpeta: string; raviBusca: string; seccionNota: string;
  videos: Record<string, { t: string; url: string }>; asignaturas: Record<number, MirMetodoAsig>;
  /** v6.10 · base cero (18-nov-2026): fases de la 1.ª vuelta (D1-D78 + banqueo): nivel de aprovechamiento de cada pregunta, criterio de APEX y puerta de avance */
  fases: MirFase[];
}
/** v6.10 · base cero: una fase de la 1.ª vuelta MIR (DATA/MIR/metodo_ravimedtest.json › fases · DATA/MIR/METODO_BASE_CERO.md). */
export interface MirFase {
  n: number; id: string; nombre: string; dDesde: number; dHasta: number; banqueo: boolean; tramo: string;
  pretest: string; lectura: string; quiz: string; apex: string; avance: string;
}
export const MIR_METODO: MirMetodo = ${J2(metodo)};
`;

// ── validación de TODOS los días con la lógica real (mirGuia.ts) ────────────────────────────────────────────────────────────────────
function validarTodo(tsDatos) {
  const tmp = path.join(ROOT, 'src', 'lib', 'mirGuiaDatos.ts');
  const prev = fs.existsSync(tmp) ? fs.readFileSync(tmp, 'utf8') : null;
  const errores = [];
  // la lógica importa ./mirGuiaDatos → se valida contra el texto recién generado sin tocar el disco (cache con el módulo en memoria)
  const c2 = new Map();
  const ts = require(path.join(ROOT, 'node_modules', 'typescript'));
  const mod = { exports: {} };
  c2.set(tmp, mod);
  const req = (spec) => cargarModuloTS(path.relative(ROOT, path.resolve(path.dirname(tmp), spec)) + '.ts', c2);
  new Function('exports', 'module', 'require', ts.transpileModule(tsDatos, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(mod.exports, mod, req);
  const MG = cargarModuloTS(path.join('src', 'lib', 'mirGuia.ts'), c2);
  const MM = cargarModuloTS(path.join('src', 'lib', 'mirMantenimiento.ts'), c2);
  const GG = cargarModuloTS(path.join('src', 'lib', 'guia.ts'), c2);
  const MDD = cargarModuloTS(path.join('src', 'lib', 'mirDailyPlan.ts'), c2);
  let n = 0;
  for (const d of MDD.MIR_DIAS) {
    const g = MG.mirGuiaDe(d.fecha, undefined, d.d);
    if (!g) { errores.push(`D${d.d} ${d.fecha}: sin guía`); continue; }
    const e = GG.validarGuia(g); if (e.length) errores.push(`D${d.d} ${d.fecha}: ${e.join(' · ')}`);
    if (d.d <= MDD.MIR_TEMAS_TOTAL && !MG.mirGuiaMedido(d.d)) errores.push(`D${d.d}: debería estar medido (v6.03 · v7.02b: los 76 capítulos del plan tienen medición; capítulo nuevo → analiza_cap.js → medicion_promir_*/)`);
    n++;
  }
  for (const m of MM.MIR_MANT_DIAS) {
    for (const ini of ['15:15', '16:00', '10:35', '04:05']) {
      const g = MG.mirGuiaMant(m, ini);
      const e = GG.validarGuia(g); if (e.length) errores.push(`M${m.d} ${m.fecha} @${ini}: ${e.join(' · ')}`);
      n++;
    }
    if (!MG.mirGuiaDe(m.fecha)) errores.push(`M${m.d} ${m.fecha}: mirGuiaDe sin guía`);
  }
  // un día medido desplazado a otro turno también cuadra
  // v7.02b: D1 · los 5 cierres de F1 (D4 · D5 · D13 · D20 · D28) · D36 (cierre de Gastro, ya en F2) · D76 (antes [1, 4, 10, 23, 31, 76], del orden v6.03)
  for (const d of [1, 4, 5, 13, 20, 28, 36, 76]) { const g = MG.mirGuiaPlan(MDD.mirDiaN(d), '16:00'); const e = GG.validarGuia(g); if (e.length) errores.push(`D${d}@16:00: ${e.join(' · ')}`); }
  // v6.03b: el método RaviMedTest está DENTRO de la guía real de cada día (no solo en el .md)
  const sinH = (q) => q.replace(/^\d{2}:\d{2}–\d{2}:\d{2} · /, '');
  const tiene = (g, re) => g.pasos.some((p) => re.test(sinH(p.que)));
  // v7.09: la 2.ª sesión MIR de un mismo día (D2 sáb 26-dic · D9 lun 4-ene) abre con DESCANSO: el Anki del día ya se hizo en la 1.ª; las preguntas van justo después
  const esSegunda = (d, g) => MDD.MIR_DIAS.some((x) => x.d === d.d - 1 && x.fecha === d.fecha) && /^DESCANSO/.test(sinH(g.pasos[0].que));
  let nRel = 0;
  for (const b of MDD.mirBloques()) {
    const gi = MG.mirGuiaDe(MDD.mirDiaN(b.dIni).fecha, undefined, b.dIni); const gf = MG.mirGuiaDe(MDD.mirDiaN(b.dFin).fecha, undefined, b.dFin);
    if (b.dIni > 1) { if (!tiene(gi, /^REPASO RELACIONAL · ANTES/)) errores.push(`D${b.dIni} (${b.asignatura}): falta el repaso relacional ANTES de empezar`); else nRel++; }
    if (!tiene(gf, /^REPASO RELACIONAL · AL TERMINAR/)) errores.push(`D${b.dFin} (${b.asignatura}): falta el repaso relacional AL TERMINAR`); else nRel++;
  }
  for (const d of MDD.MIR_DIAS) {
    if (d.d > MDD.MIR_TEMAS_TOTAL) continue;
    const g = MG.mirGuiaDe(d.fecha, undefined, d.d);
    const anki = g.pasos.find((p) => /^Anki /.test(sinH(p.que)));
    if (anki && !(anki.que.includes(metodo.mazoPersonal) && anki.que.includes(metodo.mazoBase))) errores.push(`D${d.d}: el paso Anki no lleva el mazo personal y el de Ravi`);
    // v7.01 (rev. chat de plan, sáb 5-dic · orden de Joseph: «siempre cada día debe haber uno de mantenimiento»): todo día del plan con capítulo (D1-D76) lleva su
    //   Anki FSRS de ≥ ANKI_MANT_MIN′ dentro de los 60′ (antes el D1 y los días de TEST DE CIERRE no lo tenían)
    if (!esSegunda(d, g) && (!anki || anki.min < MG.ANKI_MANT_MIN)) errores.push(`D${d.d}: sin mantenimiento mínimo (Anki FSRS ≥ ${MG.ANKI_MANT_MIN}′)`);
    // v6.10 · base cero: el criterio de tarjeta es el de la FASE del día (fase 1-2: solo fallos; los detalles de nivel 3-4/5 son de la fase 3)
    const fz = metodo.fases.find((f) => d.d >= f.dDesde && d.d <= f.dHasta);
    if (!g.pasos.some((p) => /APEX en /.test(p.que) && p.como.includes(`Criterio de la fase ${fz.n}`) && /nivel 3-4\/5/.test(p.como))) errores.push(`D${d.d}: el paso APEX no lleva el criterio de tarjeta de la fase ${fz.n} (Ravi)`);
  }
  // v6.10 · base cero (18-nov-2026 · Joseph: «todos estamos partiendo de CERO»; «las preguntas tienen que ser preguntas REALES»): cada día del plan dice su FASE,
  //   el quiz comenta al NIVEL de su fase, F1 (D1-D32) lee la base en orden sin saltar nada y su pre-test es línea base; en ningún día de la 1.ª vuelta se
  //   salta una sección por acertar el pre-test; ningún paso (plan + banqueo) pide preguntas que no sean MIR oficiales con su año-número
  const RX_INVENTADAS = /genera\w*\s+\d+\s*(preguntas|Q\b)|preguntas (propias|inventadas|generadas|de Claude)|proyecto claude|viñetas? (propias|de Claude|espejo)/i;
  let nFase = 0; let nCob = 0;
  for (const d of MDD.MIR_DIAS) {
    const g = MG.mirGuiaDe(d.fecha, undefined, d.d);
    const fz = metodo.fases.find((f) => d.d >= f.dDesde && d.d <= f.dHasta);
    if (!fz) { errores.push(`D${d.d}: sin fase`); continue; }
    if (!(g.aviso || '').includes(`FASE ${fz.n} de la 1.ª vuelta`)) errores.push(`D${d.d}: la guía no dice su fase (FASE ${fz.n} de la 1.ª vuelta)`); else nFase++;
    if (g.pasos.some((p) => RX_INVENTADAS.test(`${p.que} ${p.como}`))) errores.push(`D${d.d}: un paso pide preguntas que no son MIR oficiales`);
    if (d.d > MDD.MIR_TEMAS_TOTAL) continue;
    const quiz = g.pasos.find((p) => /Q comentadas \(máx\./.test(sinH(p.que)));
    const nivel = fz.n === 1 ? 'Nivel 1 (fase 1' : 'Niveles 1-2 (fase 2';
    if (!quiz || !quiz.como.includes(nivel)) errores.push(`D${d.d}: el quiz no comenta al nivel de su fase («${nivel}»)`);
    const lec = g.pasos.find((p) => /^LECTURA (DE BASE|DIRIGIDA)/.test(sinH(p.que)));
    if (!lec || /se saltan/.test(lec.como)) errores.push(`D${d.d}: la lectura salta secciones por acertar el pre-test (1.ª vuelta: no se recorta el temario)`);
    if (fz.n === 1) {
      if (!/^LECTURA DE BASE/.test(sinH(lec ? lec.que : ''))) errores.push(`D${d.d}: en la fase 1 la lectura es «LECTURA DE BASE» (en orden, entera)`);
      const pre = g.pasos.find((p) => /^PRE-TEST/.test(sinH(p.que)));
      if (!pre || !/línea base/.test(pre.que + ' ' + pre.como) || !/aunque adivines/.test(pre.como)) errores.push(`D${d.d}: el pre-test de la fase 1 no es línea base («contesta las 5 aunque adivines»)`);
      // v6.10 · base cero (fix 18-nov, revisión de los frentes): la LECTURA DE BASE de F1 no lee nada PARCIAL, va en el orden del capítulo (también la
      //   reserva) y declara al principio del «cómo» su cobertura (minutos leídos / lectura completa medida) y el destino del resto (2.ª vuelta con fecha)
      const jm = J.mir.find((m) => m.d === d.d);
      if (lec && jm) {
        const cob = jm.lectura.cobertura; const idx = (t) => jm.capitulo.secciones.findIndex((u) => u.titulo === t);
        const enOrden = (arr) => (arr || []).every((u, i) => i === 0 || idx(arr[i - 1].titulo) < idx(u.titulo));
        if (/PARCIAL/.test(`${lec.que} ${lec.como}`) || jm.lectura.secciones.some((u) => u.parcial)) errores.push(`D${d.d}: la lectura de base de la fase 1 lee una sección PARCIAL`);
        if (!enOrden(jm.lectura.secciones) || !enOrden(jm.lectura.reserva)) errores.push(`D${d.d}: secciones o reserva de la lectura de base fuera del orden del capítulo`);
        const dec = (n) => String(n).replace('.', ',');
        // v6.10e (revisión del 18-nov · mir-7, regresiones-3): cobertura a 150 palabras/min (la unidad del paso) y la fecha de la 2.ª vuelta antes del carácter 100
        //   (el Calendar corta el «cómo» a 110; antes se miraba en 260 y la fecha caía en el 146-181)
        const mD = /resto → 2\.ª vuelta MIR \(tras el [^ ]+ \d+-[a-z]+-\d{4}\)/.exec(lec.como);
        if (!cob || cob.a !== 150 || !lec.como.startsWith(`Hoy lees ${dec(cob.minLeidos)}′ `) || !mD || mD.index + mD[0].length > 100) errores.push(`D${d.d}: la lectura de base no empieza declarando su cobertura a 150 palabras/min y el destino del resto con fecha antes del carácter 100`);
        else nCob++;
      }
    }
  }
  // v6.10e (revisión del 18-nov · mir-5): la 2.ª vuelta va «tras el handoff del vie 3-dic-2027» en TODO (guía D1-D78, avisos de fase y las 220 sesiones del
  //   banqueo): ningún texto visible con «oct-2027» (fecha de la v6.00 que ya no es)
  const txtGuia = (g) => [g.titulo, g.aviso || '', g.hecho || '', g.planB || '', ...g.pasos.flatMap((p) => [p.que, p.como]), ...(g.recursos || []).map((r) => r.t)].join(' ');
  for (const d of MDD.MIR_DIAS) if (/oct-2027/.test(txtGuia(MG.mirGuiaDe(d.fecha, undefined, d.d)))) errores.push(`D${d.d}: la guía todavía dice «oct-2027» (la 2.ª vuelta va tras el handoff del vie 3-dic-2027)`);
  for (const m of MM.MIR_MANT_DIAS) if (/oct-2027/.test(txtGuia(MG.mirGuiaMant(m, '15:15')))) errores.push(`M${m.d}: el banqueo todavía dice «oct-2027» (la 2.ª vuelta va tras el handoff del vie 3-dic-2027)`);
  for (const m of MM.MIR_MANT_DIAS) {
    const g = MG.mirGuiaMant(m, '15:15');
    if (g.pasos.some((p) => RX_INVENTADAS.test(`${p.que} ${p.como}`))) errores.push(`M${m.d}: un paso pide preguntas que no son MIR oficiales`);
    const qz = g.pasos.find((p) => /Q reales MIR/.test(p.que));
    if (qz && !/solo MIR oficiales/.test(qz.como)) errores.push(`M${m.d}: el bloque de preguntas no limita el respaldo a MIR oficiales con su año-número`);
  }
  // v6.10r (19-nov-2026 · chat MIR, hallazgo 9): con ProMIR caído el plan B usa solo preguntas de HOY: en D1-D78 no remite al pool oficial de la app ni a la
  //   nota madre de Obsidian, los ids que nombra son los 5 de su propio pre-test (MIR_GUIA_MEDIDA) y en D1-D76 aplaza el quiz; en el banqueo, sus Q son «de hoy»
  for (const d of MDD.MIR_DIAS) {
    const pb = String(MG.mirGuiaDe(d.fecha, undefined, d.d).planB || ''); const ids = [...new Set(pb.match(/\b(?:19|20)\d{2}-\d{3}\b/g) || [])]; const pq = MG.mirGuiaPreguntas(d.d);
    if (/pool oficial de la app|nota madre|◆ Obsidian/i.test(pb)) errores.push(`D${d.d}: el plan B remite al pool oficial de la app o a la nota madre (sus preguntas son de otros días; la nota, vacía)`);
    if (ids.length && (!pq || JSON.stringify(ids) !== JSON.stringify(pq.pretest.map((q) => q.id)))) errores.push(`D${d.d}: el plan B nombra preguntas que no son las de su pre-test (${ids.join(' · ')})`);
    if (d.d <= MDD.MIR_TEMAS_TOTAL && (!/SUS MISMAS 5Q/.test(pb) || !/el quiz se aplaza hasta que ProMIR vuelva/.test(pb))) errores.push(`D${d.d}: el plan B no da el pre-test con sus mismas 5Q o no aplaza el quiz`);
  }
  for (const m of MM.MIR_MANT_DIAS) { const pb = String(MG.mirGuiaMant(m, '15:15').planB || ''); if (!/Q de hoy/.test(pb) || /pool oficial de la app|nota madre/i.test(pb)) errores.push(`M${m.d}: el plan B del banqueo no dice que sus preguntas son las de hoy`); }
  // v6.10 · tanda C (decidido con Joseph en el chat MIR, 17-nov): (A) la hora MIR empieza SIEMPRE con preguntas (cierre · eval · pre-test) y Anki solo
  //   repasa lo ya estudiado · (B) el mazo de Ravi ya está en Anki: nada de importar; se reactiva POR SUBTEMA al terminarlo (último paso del día-tema) ·
  //   (D) el pre-test no muestra la sección de la pregunta antes de contestarla
  const g1 = MG.mirGuiaDe(MDD.mirDiaN(1).fecha, undefined, 1);
  if (g1.pasos.some((p) => /import/i.test(p.que + ' ' + p.como) && p.que.includes(metodo.mazoBase))) errores.push('D1: el arranque todavía importa el mazo de Ravi (ya está en Anki)');
  for (const d of MDD.MIR_DIAS) {
    if (d.d > MDD.MIR_TEMAS_TOTAL) continue;
    const g = MG.mirGuiaDe(d.fecha, undefined, d.d);
    if (!/^(TEST DE CIERRE|EVAL ANCLADA|PRE-TEST)/.test(sinH(g.pasos[esSegunda(d, g) ? 1 : 0].que))) errores.push(`D${d.d}: la hora MIR no empieza con preguntas (regla A): «${sinH(g.pasos[0].que).slice(0, 50)}…»`);
    const iAnki = g.pasos.findIndex((p) => /^Anki /.test(sinH(p.que)));
    if (iAnki === 0) errores.push(`D${d.d}: el Anki va antes de las preguntas (regla A)`);
    const ult = g.pasos.slice(-2).map((p) => `${p.que} ${p.como}`).join(' ');
    if (!new RegExp(`[Rr]eactiva[^.]*«${metodo.mazoBase}»|«${metodo.mazoBase}»[^.]*[Rr]eactiva`).test(ult)) errores.push(`D${d.d}: no reactiva al final las tarjetas de Ravi de su subtema (regla B)`);
    if (g.pasos.some((p) => /reactivar el mazo Ravi de /.test(p.que))) errores.push(`D${d.d}: reactiva la asignatura entera al empezarla (regla B: por subtema, al terminarlo)`);
    const pre = g.pasos.find((p) => /^PRE-TEST/.test(sinH(p.que)));
    if (!pre || /la guía dice en qué sección/.test(pre.como) || !/DESPUÉS de contestar/.test(pre.como)) errores.push(`D${d.d}: el pre-test no avisa de que la sección se mira DESPUÉS de contestar (regla D)`);
  }
  const g77 = MG.mirGuiaDe(MDD.mirDiaN(77).fecha, undefined, 77); const g78 = MG.mirGuiaDe(MDD.mirDiaN(78).fecha, undefined, 78);
  if (!tiene(g77, /REVISIÓN FORMAL/) || !g77.pasos.some((p) => /reloj/i.test(p.como))) errores.push('D77: falta la técnica de simulacro (reloj + revisión formal)');
  if (!tiene(g78, /EN BLANCO/) || !tiene(g78, /FALLADAS/)) errores.push('D78: falta el orden de corrección de Ravi');
  // v7.01 (2.ª revisión · orden de Joseph «siempre cada día debe haber uno de mantenimiento»): también el D77 (mini-MIR, el Anki DESPUÉS del test) y el D78
  for (const [n, g] of [[77, g77], [78, g78]]) {
    const iA = g.pasos.findIndex((p) => /^Anki /.test(sinH(p.que))); const a = g.pasos[iA];
    if (!a || a.min < MG.ANKI_MANT_MIN || !(a.que.includes(metodo.mazoPersonal) && a.que.includes(metodo.mazoBase))) errores.push(`D${n}: sin mantenimiento mínimo (Anki FSRS ≥ ${MG.ANKI_MANT_MIN}′ con el mazo personal y el de Ravi)`);
    if (g.pasos.reduce((s, p) => s + p.min, 0) !== g.totalMin) errores.push(`D${n}: los pasos no suman ${g.totalMin}′`);
  }
  { const iA77 = g77.pasos.findIndex((p) => /^Anki /.test(sinH(p.que)));
    if (iA77 >= 0 && iA77 < g77.pasos.findIndex((p) => /^mini-MIR/.test(sinH(p.que)))) errores.push('D77: el Anki va antes del mini-MIR (un test cronometrado no se precede de repasos)'); }
  void prev;
  return { errores, n, nRel, nFase, nCob };
}

const actual = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
const v = validarTodo(out);
if (v.errores.length) { console.error(v.errores.slice(0, 30).join('\n')); aborta(`${v.errores.length} bloque(s) no cuadran`); }
if (CHECK) {
  if (actual !== out) { console.error('✗ src/lib/mirGuiaDatos.ts NO está al día → node DATA/MIR/guia_lectura/gen_mir_guia.js'); process.exit(1); }
  console.log(`✓ mirGuiaDatos.ts al día · ${v.n} bloques validados (D1-D78 + banqueo × 4 inicios) · ${rangoMedido} (${meta.medidos.length} días) · método RaviMedTest: ${v.nRel} repasos relacionales en la guía · base cero: ${v.nFase} días con su fase (${metodo.fases.map((f) => `F${f.n} D${f.dDesde}-D${f.dHasta}`).join(' · ')}), 0 preguntas no oficiales · lectura de base de F1 sin PARCIAL, en orden y con su cobertura declarada en ${v.nCob} días`);
} else {
  fs.writeFileSync(OUT, out);
  console.log(`✓ escrito src/lib/mirGuiaDatos.ts (${(out.length / 1024).toFixed(1)} KB) · ${v.n} bloques validados · ${rangoMedido} (${meta.medidos.length} días) · método RaviMedTest: ${v.nRel} repasos relacionales en la guía · base cero: ${v.nFase} días con su fase`);
}
if (!vaultMontado) console.warn('⚠ vault de Obsidian no montado: no se comprobó que las notas madre del repaso relacional existan');
