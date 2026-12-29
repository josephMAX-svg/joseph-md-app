// sim_plantilla_dia.js — v6.07 (dom 8-nov-2026): SIMULA el Home de uno o varios días: plantillasV6.plantillaDelDia + las guías «qué · cuánto ·
// cómo» que TodayMission.contenidoBloque pinta debajo de cada bloque (réplica de sus consultas, sin React) y comprueba que cada guía cae dentro de
// su bloque (los bloques FLEXIBLES sin hora fija no se comprueban: su franja es solo un ejemplo). Patrón: DATA/_v600/cal/cal_bk/v606e/cal_v606e_blocks.js.
//   node DATA/_scripts/sim_plantilla_dia.js 2026-11-09 2026-11-10 2026-11-11            # días sueltos
//   node DATA/_scripts/sim_plantilla_dia.js --rango 2026-11-09 2026-12-30                 # todos los días del rango (resumen + errores)
//   node DATA/_scripts/sim_plantilla_dia.js --compacto 2026-11-09 2026-11-14               # una línea por bloque
// Solo lectura: no escribe nada. Sale con código 1 si alguna guía cae fuera de su bloque o un bloque de plan queda sin contenido.
// v6.09 (fix revisión 16-nov): + bloque encaps-rec (recuperación FIJA del domingo: encapsManana.guiaEncapsRecuperaDe) y dos aserciones nuevas:
//   (a) joseph 4 · todo «PPT … el dom X» (o «el domingo X») de las notas y guías de los días simulados tiene, en la guía de ESE domingo, un paso con el PPT
//       de cada clase citada en la frase (y, si la frase dice «a las HH:MM», esa guía empieza a esa hora);
//   (b) joseph 7 · la nota de un día SKIP dice que el 31-dic «es / fue día de plan» solo si ese 31-dic lo es de verdad (plantilla con mañana ENCAPS):
//       25-dic-2026 «sí es día de plan» · 1-ene-2027 «fue día de plan» · Jueves y Viernes Santo de 2027, el texto de la v6.08 (sin la frase).
// v6.09 (fix 2, 16-nov noche): + bloque encaps-am2 (2.º tramo de un domingo de plan en tramos; dom 27-dic) y las franjas de la mañana ENCAPS por bloque
//   (encapsManana.guiaEncapsMananaEnRango) · (c) RUTINA DE LA MAÑANA: ningún bloque con hora pisa 05:45-07:15 (caminata, ducha y desayuno; todos los días).
// v6.09 (mar 17-nov): (d) DOMINGO DE LLEGADA (encapsManana.encapsRecuperaDe(iso).llegada; dom 22-nov, sigue sin sesión en corrida_s1): solo la recuperación
//   fija (encaps-rec) y el Anki opcional (anki-dom), con hora, entre la llegada y las 17:00 (ningún plan secundario ese día; nada desde las 17:00).
// v6.09b (mar 17-nov · auditoría tiempo ↔ material): (d) el domingo de llegada lleva revisión semanal (la del sábado de la víspera) + encaps-rec + SYNAPSE de
//   recuperación, sin solaparse y sin Anki · (e) los repasos ENCAPS del Anki 05:00 van 05:20-05:45 (lun · mié · vie y jue 31-dic) o 05:30-05:45 (mar · jue).
// v6.10 (mar 17-nov): + bloque syn-rec (SYNAPSE de recuperación a hora fija: rutinaGuia.guiaSynapseRecDe) (v6.10b: los bloques usmle2 / usmle3 del D13 del
//   sáb 2-ene ya no existen: step1.f1_extra retirado) · (f) FINES DE SEMANA QUE RECUPERAN (corrida_s1.extra: sáb 28 y dom 29-nov, dom 6-dic): cada frente
//   pinta su bloque en su franja, dentro de las ventanas fijas del fin de semana, sin solaparse con otro bloque con hora. v6.10c (decisión de Joseph del 17-nov
//   17:20): los días extra son el sáb 2-ene (la última sesión de F1 de cada frente, en las ventanas del sábado) y el dom 3-ene 05:00 (SYNAPSE de recuperación);
//   el mismo control (f) los cubre (y el sáb 28, el dom 29-nov y el dom 6-dic ya no traen bloques de recuperación).
// v7.00d (mar 1-dic-2026): (i) TRAMOS de un bloque repartido (la mañana ENCAPS 4/21 entre el sáb 5 y el dom 6-dic, bloques encaps-am · encaps-am2 · encaps-am3 ·
//   encaps-am4): cubren entera la mañana de su fecha de plan (controlTramosGlobal) · las cifras de las 05:00 no se piden en un día SIN SESIÓN (mar 1-dic: su plan lo
//   hace el jue 3).
// v7.00b (lun 30-nov-2026): (f) un L-V de la semana corrida admite un bloque de corrida_s1.extra (mié 2-dic 13:30, LIVIANO del plan del mar 1) en VENTANA_LV_CORRIDA,
//   con la fecha de plan de la entrada · (h) HUECOS LIBRES (corrida_s1.alias_frente[fr].huecos): cada uno es un día-Research del R↔D con el Research en suspenso
//   y ningún bloque de ese frente lo hace ningún día.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const ts = require(path.join(ROOT, 'node_modules', 'typescript'));
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : k === '__esModule' ? true : stub()), apply: () => stub(), construct: () => stub() });
const mem = new Map(); global.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) }; global.window = { localStorage: global.localStorage };
const cache = new Map();
function cargar(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const m = { exports: {} }; cache.set(file, m);
  const req = (spec) => { if (!spec.startsWith('.')) return stub(); let d = path.resolve(path.dirname(file), spec); for (const e of ['', '.ts', '.tsx']) if (fs.existsSync(d + e) && fs.statSync(d + e).isFile()) { d += e; break; } return d.endsWith('.json') ? JSON.parse(fs.readFileSync(d, 'utf8')) : cargar(d); };
  new Function('exports', 'module', 'require', ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React, esModuleInterop: true } }).outputText)(m.exports, m, req);
  return m.exports;
}
const L = (n) => cargar(path.join(ROOT, 'src', 'lib', n + '.ts'));
const P = L('plantillasV6'), G = L('guia'), U = L('usmleGuia'), MG = L('mirGuia'), MD = L('mirDailyPlan'), EG = L('encapsGuia'), EM = L('encapsManana'),
  RD = L('researchDailyPlan'), RD2 = L('researchDailyPlan2027'), RG = L('researchGuia'), DC = L('dermaCiclo2'), DG = L('dermaGuia'), AU = L('aurumDailyPlan'), LV = L('livianoStudyPlan'),
  SY = L('synapseDailyPlan'), RT = L('rutinaGuia'), VB = L('vibecodingPlan'), F6 = L('fechasV6');
const hm = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const addDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const WD = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const argv = process.argv.slice(2);
let dias = argv.filter((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
const rango = argv.includes('--rango');
const compacto = argv.includes('--compacto'); // una línea por bloque (guías resumidas)
if (rango) { const [a, b] = dias; dias = []; for (let d = a; d <= b; d = addDias(d, 1)) dias.push(d); }
if (!dias.length) { console.error('uso: node DATA/_scripts/sim_plantilla_dia.js AAAA-MM-DD [...] | --rango AAAA-MM-DD AAAA-MM-DD'); process.exit(2); }

/** Guías del bloque (réplica de TodayMission.contenidoBloquePlan para las consultas) · null = SIN contenido. */
function guiasDe(b, p, iso) {
  switch (b.plan) {
    case 'vibecoding': { const g = b.id === 'pc' ? RT.guiaShipDe(iso) : b.id === 'feynman' ? RT.guiaFeynmanDe(iso) : VB.vibeDiaDe(iso) ? RT.guiaVibeDe(iso) : null; const gF = g && b.id === 'pc' && RT.feynmanDentroShipDe(iso) ? RT.guiaFeynmanDe(iso) : null; /* v7.01g: Feynman dentro del PC (dom 13 y 27-dic) */ return g ? (gF ? [g, gF] : [g]) : null; }
    case 'synapse': { const g = b.id === 'syn-2' ? L('bloquesSueltos').guiaFijaDe(iso, 'syn-2') /* v7.07 */ : b.id === 'syn-cola' ? RT.guiaSynapseColaDe(iso) /* v6.09b lote 1-ter: cola del SYNAPSE de F1 con franja real */ : b.id === 'syn-rec' || b.id === 'syn-rec2' ? RT.guiaSynapseRecDe(iso, b.ini) /* v6.10w: + syn-rec2 */ /* v6.10: recuperación del mar 17 (sáb 28-nov 07:15) */ : RT.guiaSynapseDe(iso); return g ? [g] : null; }
    case 'business': { const g = RT.guiaBusinessDe(iso); return g ? [g] : null; }
    case 'aurum': { const g = b.id === 'aurum-l' ? RT.guiaAurumSabadoDe(iso) /* v6.09b lote 1-bis S2: sábado 04:15 de F1 */ : AU.aurumDiaDe(iso) ? RT.guiaAurumDe(iso, F6.faseV6(iso) === 'F4' ? b.ini : undefined) : null; return g ? [g] : null; }
    case 'liviano': { const g = LV.livDiaDe(iso) ? RT.guiaLivianoDe(iso) : null; return g ? [g] : null; }
    case 'revision': { const g = RT.guiaRevisionDe(iso); return g ? [g] : null; }
    case 'mir': { if (!MD.mirSesionDe(iso)) return null; return MG.mirGuiasDe(iso, b.ini); /* v7.07: dos el sáb 26-dic */ }
    case 'encaps': {
      if (/^encaps-x\d$/.test(b.id)) { const g = L('bloquesSueltos').guiaSueltaDe(iso, b.id); return g ? [g] : null; } // v7.06: ENCAPS a hora exacta del 23 al 31-dic
      if (/^encaps-am\d*$/.test(b.id)) { const gs = EM.guiaEncapsMananaEnRango(iso, b.ini, b.fin); return gs.length ? gs : null; } // v6.09 (fix 2): domingo de plan en tramos = un bloque por tramo (como TodayMission)
      if (b.id === 'encaps-pm') { const g = EM.guiaEncapsTardeDe(iso); return g ? [g] : null; }
      if (b.id === 'theomed-prep') { const g = EM.guiaTheomedPrepDe(iso); return g ? [g] : null; }
      if (b.id === 'theomed-vivo') { const g = EM.guiaTheomedVivoDe(iso); return g ? [g] : null; }
      if (/^encaps-dom\d*$/.test(b.id)) { const g = EM.guiaEncapsDomingoDe(iso, b.ini); return g ? [g] : null; } // v7.01 (rev.): + los tramos del domingo a hora fija (la guía de la hora del bloque)
      if (b.id === 'encaps-rec') { const g = EM.guiaEncapsRecuperaDe(iso, b.ini); return g ? [g] : null; } // v6.09 (fix): recuperación fija del domingo · v6.10z-d: la de la hora del bloque (varios el mismo sábado)
      if (b.id === 'encaps-sab') { const g = EG.guiaEncapsSabadoDe(iso), sab = EG.encapsSabadoDe(iso); return g && sab ? [G.moverGuia(g, b.ini ? hm(b.ini) - hm(sab.ini) : 0)] : null; } // como TodayMission (desplazada si Business la empuja)
      // v6.09: + el día de plan de la transición (jue 31-dic, dia 32 del mantenimiento): su 16:15 es una sesión de encapsGuia, como en F1
      if (b.ini === '16:15' && (F6.faseV6(iso) === 'F1' || (F6.faseV6(iso) === 'TRANSICION' && b.id === 'encaps'))) { const g = EG.sesionEncapsDe(iso) ? EG.guiaEncapsDe(iso) : null; return g ? [g] : null; }
      return []; // F2: loop / carril B / eval → su contenido está en ENCAPS → Plan (Supabase)
    }
    case 'usmle': {
      if (b.frente === 'usmle-anki') {
        const gs = U.guiaUsmleEnRango(iso, b.ini || '05:00', b.fin || '05:45');
        // v6.07: los 15′ de repasos ENCAPS (05:30-05:45) van en el bloque Anki si la guía USMLE no ocupa ya esa franja
        // v6.09b (a1-11): su franja depende del día (05:20 lun · mié · vie y jue 31-dic · 05:30 mar · jue) → se compara con su inicio (como TodayMission)
        const gA = EM.guiaEncapsAnkiDe(iso);
        const iniA = gA ? (G.partesFranja(gA.franja) || {}).ini || '05:30' : '05:30';
        const ocupa = gs.some((g) => { const q = G.partesFranja(g.franja); return q && hm(q.fin) > hm(iniA); });
        const gs2 = gA && !ocupa ? [...gs, gA] : gs;
        // v7.00 (28-nov): mar · jue con la sesión USMLE a las 18:00 → las cifras ENCAPS (05:00-05:10) abren el bloque, delante, si ninguna guía USMLE la pisa (como TodayMission)
        const gC = EM.guiaEncapsCifrasAmDe(iso);
        const finC = gC ? (G.partesFranja(gC.franja) || {}).fin || '05:10' : '05:10';
        return gC && !gs.some((g) => { const q = G.partesFranja(g.franja); return q && hm(q.ini) < hm(finC); }) ? [gC, ...gs2] : gs2;
      }
      if (b.id === 'reentrada') return U.guiaUsmleEnRango(iso, b.ini || '16:15', b.fin || '17:15'); // F3 · 16:15 (como TodayMission)
      // v7.00 (corrector): mantenimiento del Step (mar·jue 18:00 en F1 · sáb 04:15 en F2) → su franja REAL, como TodayMission (antes de la rama
      // usmle-principal, que el sábado consultaba 07:00→05:45 y daba [] sin error); sin guía = SIN contenido
      if (b.id === 'usmle-mant' && L('bloquesSueltos').guiaFijaDe(iso, 'usmle-mant')) return [L('bloquesSueltos').guiaFijaDe(iso, 'usmle-mant')]; // v7.06
      if (b.id === 'usmle-mant') { const gs = U.guiaUsmleEnRango(iso, b.ini || '18:00', b.fin || '18:45'); return gs.length ? gs : null; }
      // v6.10b: sin mañanas de Step en sábado (step1.f1_extra retirado) → la guía del bloque USMLE principal, desde las 07:00 (como antes de la v6.10)
      if (b.frente === 'usmle-principal') return U.guiaUsmleEnRango(iso, '07:00', b.fin || '12:00');
      return U.guiaUsmleEnRango(iso, b.ini || '18:00', b.fin || '18:45');
    }
    case 'research-derma': {
      // réplica de TodayMission (v6.07 fix, 8-nov): 1) bloque con `detalle` (pausa de átomos) → solo la guía «RESEARCH · mínimo» si cuadra;
      // 2) átomo de Research de los DOS ciclos (antes solo el ciclo 1 → 67 falsos «SIN contenido» abr-dic 2027); en F4 la guía se mueve al
      // inicio del bloque del turno (moverGuia), como TodayMission; 3) Derma con 30′ en F4 y 45′ en el resto.
      if (b.detalle) return /RESEARCH · mínimo/.test(b.nombre) && b.ini && b.fin && hm(b.fin) - hm(b.ini) === RG.GUIA_RESEARCH_MINIMO.totalMin ? [{ ...RG.GUIA_RESEARCH_MINIMO, franja: `${b.ini}–${b.fin}` }] : [];
      const r = L('researchData').TIPO_RD_FORZADO[iso] === 'derma' ? undefined : [...RD.DIAS, ...RD2.DIAS_2027].find((x) => x.fecha === iso); // v7.06
      if (r) {
        const g0 = RG.guiaResearchDe(r), pR = G.partesFranja(g0.franja);
        return [F6.faseV6(iso) === 'F4' && b.ini && b.fin && pR && pR.ini !== b.ini ? G.moverGuia(g0, hm(b.ini) - hm(pR.ini)) : g0];
      }
      const dd = DC.dermaDiaDeConCiclo2(iso);
      if (dd && L('bloquesSueltos').guiaFijaDe(iso, 'derma')) return [L('bloquesSueltos').guiaFijaDe(iso, 'derma')]; // v7.14
      return dd ? [DG.dermaGuiaPar(dd, { ini: b.ini || '13:30', minutos: F6.faseV6(iso) === 'F4' ? 30 : 45 }).planB] : null;
    }
    default: return [];
  }
}
/** Guías de un bloque del día a la hora REAL (semana corrida: fecha y hora de plan → moverGuia), como TodayMission.contenidoBloque. */
function guiasReales(b, p, iso) {
  // v6.07a (lun 9-nov): semana corrida → como TodayMission.contenidoBloque: el contenido se consulta con la FECHA DE PLAN del bloque
  // (b.fechaPlan) y a la HORA DE PLAN (hora real − b.desfaseMin); después las guías se mueven a la hora real (moverGuia)
  const fP = b.fechaPlan || iso, dP = b.desfaseMin || 0;
  const aHM = (h) => (h && dP ? `${String(Math.floor((hm(h) - dP) / 60)).padStart(2, '0')}:${String((hm(h) - dP) % 60).padStart(2, '0')}` : h);
  const bPlan = dP ? { ...b, ini: aHM(b.ini), fin: aHM(b.fin) } : b;
  let gs = guiasDe(bPlan, p, fP); if (gs && dP) gs = gs.map((g) => G.moverGuia(g, dP));
  return gs;
}
// v6.09 (fix revisión 16-nov, joseph 4): «PPT … el dom X» → paso con el PPT de cada clase citada en la guía de ese domingo
const AREA_COD = { 'Salud Pública': 'SP', 'Cuidado Integral': 'CI', 'Gestión': 'GES', 'Investigación': 'INV', 'Ética e Interculturalidad': 'ET' };
const normClase = (t) => Object.entries(AREA_COD).reduce((a, [n, c]) => a.split(`${n} `).join(`${c} `), t);
const cacheDom = new Map();
function pasosDelDia(iso) {
  if (cacheDom.has(iso)) return cacheDom.get(iso);
  const p = P.plantillaDelDia(iso); const out = [];
  for (const b of p.bloques) { let gs = null; try { gs = guiasReales(b, p, iso); } catch (e) { gs = null; } for (const g of gs || []) out.push(g); }
  cacheDom.set(iso, out); return out;
}
const textosDe = (p, gsDia) => [...p.notas, ...p.bloques.flatMap((b) => [b.nombre, b.detalle || '']), ...gsDia.flatMap((g) => [g.titulo, g.aviso || '', g.planB || '', ...g.pasos.flatMap((x) => [x.que, x.como])])];
function controlPPT(iso, textos) {
  const errs = [];
  for (const t of textos) for (const seg of String(t).split(/(?<=\.)\s+|\s+·\s+/)) {
    const m = /\bPPT\b.*?\bel dom(?:ingo)? (\d{1,2})\b/.exec(seg);
    if (!m) continue;
    const clases = [...new Set((normClase(seg).match(/\b(?:SP|CI|GES|INV|ET) \d+\/\d+/g) || []))];
    const hora = (/\bel dom(?:ingo)? \d{1,2}(?:-[a-z]+)? a las (\d\d:\d\d)/.exec(seg) || [])[1] || null;
    let dom = null; for (let k = 0; k <= 60 && !dom; k++) { const d = addDias(iso, k); if (new Date(d + 'T12:00:00Z').getUTCDay() === 0 && Number(d.slice(8)) === Number(m[1])) dom = d; }
    if (!dom) { errs.push(`«${seg.slice(0, 90)}»: no hay un domingo ${m[1]} en los 60 días siguientes`); continue; }
    if (!clases.length) { errs.push(`«${seg.slice(0, 90)}»: remite un PPT al ${dom} sin nombrar la clase`); continue; }
    const gsDom = pasosDelDia(dom);
    for (const c of clases) {
      const g = gsDom.find((x) => x.pasos.some((y) => /\bPPT\b/.test(y.que) && normClase(y.que).includes(c)));
      if (!g) errs.push(`«${seg.slice(0, 90)}»: el ${dom} no tiene ningún paso con el PPT de ${c}`);
      else if (hora && (G.partesFranja(g.franja) || {}).ini !== hora) errs.push(`«${seg.slice(0, 90)}»: dice «a las ${hora}» y el PPT de ${c} del ${dom} va en ${g.franja}`);
    }
  }
  return errs;
}
// v6.09 (fix 2, 16-nov noche): RUTINA DE LA MAÑANA 05:45-07:15 (caminata, ducha y desayuno; todos los días hasta el SERUMS: F1 · transición · F2 · F3) →
//   ningún bloque con hora la pisa. Excepción conocida y anterior (solape informativo, lo decide Joseph): los HITOS USMLE de las 07:00 (NBME 25-28, «sustituye
//   al bloque de la mañana») pisan 07:00-07:15 del desayuno. En F4 (SERUMS) manda el turno (bloque A 04:05-05:55): no se comprueba.
const RUTINA_AM = ['05:45', '07:15'];
function controlRutina(iso, p) {
  if (!['F1', 'TRANSICION', 'F2', 'LIBRE_POST_ENCAPS', 'F3'].includes(F6.faseV6(iso))) return [];
  return p.bloques.filter((b) => b.ini && b.fin && b.ini !== b.fin && hm(b.ini) < hm(RUTINA_AM[1]) && hm(RUTINA_AM[0]) < hm(b.fin) && !(b.plan === 'usmle' && /HITO/.test(b.nombre) && b.ini === '07:00'))
    .map((b) => `${b.hora} ${b.id} pisa la rutina de la mañana (${RUTINA_AM.join('-')}: caminata, ducha y desayuno; no se toca)`);
}
// v6.09 (17-nov): DOMINGO DE LLEGADA → solo encaps-rec + anki-dom, con hora, entre la llegada y las 17:00
// v6.09b (17-nov · auditoría a2-12/a2-14): revisión semanal (la del sábado sin sesión de la víspera) + encaps-rec + SYNAPSE de recuperación, con hora, entre la
//   llegada y las 17:00, sin solaparse; sin Anki (anki-dom ya no cabe). La revisión es la S del sábado de la víspera y el SYNAPSE trae el A/B/C del día.
function controlLlegada(iso, p) {
  const rec = EM.encapsRecuperaDe(iso);
  if (!rec || !rec.llegada) return [];
  const e = [];
  if (!p.bloques.some((b) => b.id === 'encaps-rec')) e.push(`domingo de llegada sin la recuperación fija (encaps-rec ${rec.ini}-${rec.fin})`);
  const sab = RT.revisionSabadoDe(iso);
  if (sab === iso || !p.bloques.some((b) => b.id === 'revision')) e.push('domingo de llegada sin la revisión semanal del sábado sin sesión de la víspera');
  const syn = SY.synDiaDe(iso);
  if (syn && syn.bloques.some((b) => /^[ABC]$/.test(b.tag)) && !p.bloques.some((b) => b.id === 'syn')) e.push('domingo de llegada con A/B/C del SYNAPSE y sin su bloque');
  const conHora = p.bloques.filter((b) => b.ini && b.fin);
  for (const b of p.bloques) {
    if (!['revision', 'encaps-rec', 'syn'].includes(b.id)) e.push(`domingo de llegada con el bloque ${b.id} (${b.hora}): solo la revisión, la recuperación fija y el SYNAPSE de recuperación`);
    else if (!b.ini || !b.fin || hm(b.ini) < hm(rec.llegada) || hm(b.fin) > hm('17:00')) e.push(`domingo de llegada: ${b.id} ${b.hora} fuera de ${rec.llegada}-17:00`);
  }
  for (let i = 0; i < conHora.length; i++) for (let j = i + 1; j < conHora.length; j++) { const a = conHora[i], b = conHora[j]; if (hm(a.ini) < hm(b.fin) && hm(b.ini) < hm(a.fin)) e.push(`domingo de llegada: ${a.id} ${a.hora} ⟂ ${b.id} ${b.hora}`); }
  return e;
}
// v6.09b (a1-11): el Anki 05:00 de F1 reparte por tamaño de mazo → los repasos ENCAPS (encapsManana.guiaEncapsAnkiDe) empiezan a las 05:20 los lun · mié · vie
//   (y los L-V hábiles de la transición: jue 31-dic) y a las 05:30 los mar · jue (días de Step), y terminan a las 05:45
// v7.00a (lun 30-nov-2026 · semana corrida por alias + reparto): el Anki 05:00 de un día corrido es el de su FECHA DE PLAN (b.fechaPlan del bloque anki: mar 1 =
//   el del lun 30 · mié 2 = el del mar 1, con las cifras · dom 6 = el del vie 4); fuera de la corrida, el propio día (= antes)
const fechaPlanAnki = (iso, p) => ((p.corrida === 'alias' || p.corrida === 'reparto') && (p.bloques.find((b) => b.id === 'anki') || {}).fechaPlan) || iso;
function controlAnkiEncaps(iso0, p) {
  const iso = fechaPlanAnki(iso0, p);
  if (sinAnkiSuelto(iso0)) return []; // v7.11: mar 29-dic (05:00 = banco III-5)
  const g = EM.guiaEncapsAnkiDe(iso);
  if (!g) return [];
  const q = G.partesFranja(g.franja) || {};
  const step = F6.faseV6(iso) === 'F1' && F6.esDiaStepF1(iso);
  // v7.00 (D3, 28-nov-2026): con el Step 1 en PAUSA (step1.pausa_desde → reinicio: F1 sin mañanas de Step) la parte USMLE es 05:00-05:10 (≤ 10′; el D1, el preset
  //   «APEX USMLE») y los repasos ENCAPS van 05:10-05:45; con mañana de Step, el reparto de la v6.09b (05:30 los días de Step · 05:20 los demás)
  const pausa = F6.enPausaStep1(iso);
  // v7.00 (28-nov, decisión de Joseph): los mar · jue con la sesión USMLE a las 18:00 y mañana ENCAPS, cifras ENCAPS 05:00-05:10 + USMLE 05:10-05:13 → ENCAPS 05:13
  const cAm = pausa && !!EM.guiaEncapsCifrasAmDe(iso);
  const ini = pausa ? (cAm ? '05:13' : '05:10') : step ? '05:30' : '05:20';
  return q.ini === ini && q.fin === '05:45' ? [] : [`Anki 05:00: los repasos ENCAPS van ${g.franja} y tocan ${ini}–05:45 (${cAm ? 'mar · jue con USMLE a las 18:00: cifras 05:00-05:10 + USMLE 05:10-05:13' : pausa ? 'Step 1 en PAUSA: USMLE 05:00-05:10' : step ? 'mar · jue, día de Step' : 'lun · mié · vie o día de plan de la transición'})`];
}
// v7.00 (28-nov, decisión de Joseph): un mar · jue con la sesión USMLE de mantenimiento a las 18:00 y mañana ENCAPS (F1 + jue 31-dic) → el bloque Anki 05:00-05:45
//   lleva, en orden y sin huecos, las CIFRAS ENCAPS 05:00-05:10 (un paso, 40 filas), el Anki USMLE 05:10-05:13 y el Anki ENCAPS 05:13-05:45; sin bloque encaps-pm y
//   sin nada entre las 12:00 y las 12:30 (almuerzo entero; SYNAPSE 12:30). Lun · mié · vie: sin cifras a las 05:00.
/** v7.11: días sueltos (bloquesSueltos.ts) que quitan el Anki de las 05:00. */
function sinAnkiSuelto(iso) { const x = require('./_carga_sueltos').sueltosDe(iso); return !!x && (x.quitar || []).includes('anki'); }
function controlCifrasAm(iso0, p) {
  // v7.00d (mar 1-dic-2026): un día real SIN SESIÓN (corrida_s1.sin_sesion: el mar 1-dic, un martes con cifras a las 05:00 en su plan) no tiene bloques: su plan lo
  //   hace otro día real (el alias: jue 3), que es donde se comprueba. Antes ningún día sin sesión era un mar · jue con cifras (el lun 30 de la v7.00a no lo es)
  if (p.corrida === 'sin_sesion') return [];
  if (/^Día libre/.test(p.titulo) && !p.bloques.length) return []; // v7.09: mié 23 y jue 24-dic (bloquesSueltos.ts)
  const iso = fechaPlanAnki(iso0, p); // v7.00a: el de la fecha de plan del día corrido (mié 2 = mar 1: cifras 05:00 + USMLE 18:00)
  if (sinAnkiSuelto(iso0)) return []; // v7.11: las 05:00 de ese día son de un bloque suelto de ENCAPS
  const gC = EM.guiaEncapsCifrasAmDe(iso);
  const mant = p.bloques.some((b) => b.id === 'usmle-mant' && b.ini === '18:00'), am = p.bloques.some((b) => b.id === 'encaps-am');
  if (!gC) return mant && am && F6.enPausaStep1(iso) ? ['mar · jue con USMLE a las 18:00 y mañana ENCAPS sin las cifras de las 05:00 (encapsManana.guiaEncapsCifrasAmDe)'] : [];
  const e = [];
  if (!mant || !am) e.push('cifras ENCAPS a las 05:00 en un día sin usmle-mant 18:00 o sin mañana ENCAPS');
  const bA = p.bloques.find((b) => b.id === 'anki');
  const gs = bA ? guiasReales(bA, p, iso) || [] : [];
  const fr = gs.map((g) => g.franja).join(' + ');
  if (fr !== '05:00–05:10 + 05:10–05:13 + 05:13–05:45') e.push(`bloque Anki: ${fr || 'sin guías'} (esperado 05:00–05:10 cifras + 05:10–05:13 USMLE + 05:13–05:45 ENCAPS)`);
  // v7.01d (5-dic-2026): N filas (≤ 40: las retenidas por un test ciego guardan su hueco y no se leen) = las de cifrasAmFilasDe = las del nombre del bloque Anki
  const mC = gC.pasos.length === 1 ? /^Cifras y plazos de .* · (\d+) filas?/.exec(gC.pasos[0].que) : null;
  if (!mC || Number(mC[1]) < 1 || Number(mC[1]) > 40) e.push(`cifras de las 05:00 sin su paso de 1-40 filas («${(gC.pasos[0] || {}).que || ''}»)`);
  else if (EM.cifrasAmFilasDe(iso) !== Number(mC[1]) || !(bA && bA.nombre.includes(`(${mC[1]} ${mC[1] === '1' ? 'fila' : 'filas'} del anexo)`))) e.push(`cifras de las 05:00: ${mC[1]} filas en el paso, ${EM.cifrasAmFilasDe(iso)} en cifrasAmFilasDe y el bloque Anki dice «${bA ? bA.nombre : '—'}»`);
  if (p.bloques.some((b) => b.id === 'encaps-pm')) e.push('sigue un bloque encaps-pm (mar · jue: las 18:00 son USMLE y las cifras van a las 05:00)');
  const alm = p.bloques.filter((b) => b.ini && b.fin && hm(b.ini) < hm('12:30') && hm('12:00') < hm(b.fin));
  if (alm.length) e.push(`el almuerzo 12:00-12:30 no está entero (${alm.map((b) => `${b.id} ${b.hora}`).join(', ')})`);
  return e;
}
// v6.10 (17-nov-2026): (f) un día de corrida_s1.extra lleva, por cada frente, un bloque en su franja (hora real), dentro de las ventanas fijas del fin de
//   semana (F6 no exporta las ventanas: se repiten aquí, las de _fechas_v6.json › VENTANAS_FINDE de gen_fechas_v6.js) y sin solaparse con otro bloque con hora
const VENTANAS_FINDE = { 6: [['04:15', '05:45'], ['07:15', '08:25'], ['14:00', '17:00'], ['21:00', '22:00']], 0: [['05:00', '05:45'], ['07:15', '17:00']] };
// v6.10w: el lunes del RE-SCAN (encaps.intensiva_desde) admite corrida_s1.extra en su holgura (= gen_fechas_v6.VENTANA_RESCAN)
const VENTANA_RESCAN = [['09:45', '12:00']];
// v6.12 (mar 24-nov-2026): un SÁBADO HÁBIL (corrida_s1.sabado_habil: día de estudio completo, sin gimnasio ni baile) admite sus extras de 04:15 a 20:30
//   (= gen_fechas_v6.VENTANA_SABADO_HABIL)
const VENTANA_SABADO_HABIL = [['04:15', '20:30']];
// v7.00b (lun 30-nov-2026): un L-V de la SEMANA CORRIDA (día del alias global) admite un bloque extra a hora fija (mié 2-dic 13:30, LIVIANO del plan del mar 1)
//   (= gen_fechas_v6.VENTANA_LV_CORRIDA: sin la rutina 05:45-07:15 y nada después de las 20:30); el control de solapes de abajo es el que manda
const VENTANA_LV_CORRIDA = [['04:15', '05:45'], ['07:15', '20:30']];
// v7.05e (mar 22-dic-2026): un SÁBADO SIN GIMNASIO (corrida_s1.sin_gimnasio: sáb 26-dic) = gen_fechas_v6.VENTANA_SABADO_SIN_GYM
const VENTANA_SABADO_SIN_GYM = [['04:15', '05:45'], ['07:15', '17:00'], ['21:00', '22:00']];
const ID_EXTRA = { vibecoding: ['vibe'], synapse: ['syn-rec', 'syn-rec2', 'syn' /* v7.15: dom 3-ene */], business: ['biz'], 'research-derma': ['rd'], aurum: ['aurum'], mir: ['mir'], encaps: ['encaps'], liviano: ['liv'] };
function controlExtra(iso, p) {
  const xs = F6.extraCorridaDe(iso);
  if (!xs.length) return [];
  const e = [], w = new Date(iso + 'T12:00:00Z').getUTCDay();
  const lvCorr = w >= 1 && w <= 5 && iso !== F6.FECHAS_V6.encaps.intensiva_desde && !!(F6.FECHAS_V6.corrida_s1.alias || {})[iso]; // v7.00b
  for (const x of xs) {
    // v7.00b: + con la fecha de plan de la entrada (un L-V lleva además el bloque del mismo frente de su propia fecha de plan, a su hora)
    const b = p.bloques.find((y) => (ID_EXTRA[x.frente] || []).includes(y.id) && y.ini === x.ini && y.fin === x.fin && (!y.fechaPlan || y.fechaPlan === x.plan));
    if (!b && !(x.frente === 'business' && (L('bloquesSueltos').sueltosDe(iso)?.quitar ?? []).includes('biz')) /* v7.10: sáb 26-dic, día libre */) e.push(`corrida_s1.extra: sin bloque de ${x.frente} en ${x.ini}-${x.fin} (plan del ${x.plan})`);
    const ven = iso === F6.FECHAS_V6.encaps.intensiva_desde && w >= 1 && w <= 5 ? VENTANA_RESCAN : lvCorr ? VENTANA_LV_CORRIDA : F6.esSabadoHabil(iso) ? VENTANA_SABADO_HABIL : F6.esSabadoSinGimnasio(iso) ? VENTANA_SABADO_SIN_GYM : [...(VENTANAS_FINDE[w] || []), ...(iso === '2026-12-27' ? [['04:15', '05:45'], ...(x.frente === 'business' ? [['18:55', '20:30']] : [])] : []) /* v7.06: LIVIANO va detrás del ENCAPS de las 04:15 · v7.07: Business, en audio, en el viaje de vuelta */];
    if (!ven.some(([a, z]) => hm(x.ini) >= hm(a) && hm(x.fin) <= hm(z))) e.push(`corrida_s1.extra: ${x.frente} ${x.ini}-${x.fin} fuera de las ventanas fijas del fin de semana (o de la holgura del RE-SCAN, del sábado hábil o del L-V de la semana corrida)`);
  }
  const conHora = p.bloques.filter((b) => b.ini && b.fin && b.ini !== b.fin);
  for (let i = 0; i < conHora.length; i++) for (let j = i + 1; j < conHora.length; j++) { const a = conHora[i], b = conHora[j]; if (hm(a.ini) < hm(b.fin) && hm(b.ini) < hm(a.fin)) e.push(`día de corrida_s1.extra: ${a.id} ${a.hora} ⟂ ${b.id} ${b.hora}`); }
  return e;
}
// v7.00a (lun 30-nov-2026): (g) un día de REPARTO de fin de semana (corrida_s1.reparto: sáb 5 y dom 6-dic = el plan del vie 4 repartido + lo suyo) → cada bloque
//   con hora dentro de las ventanas fijas de ese día y sin solaparse con otro. Sábado: 04:15-05:45 · 07:15-08:25 · 14:00-17:00 (gimnasio 08:30-14:00, baile
//   17:00-20:00; sin la ventana de las 21:00: 0 pantallas desde las 20:30) · domingo: 04:15-05:45 si el sábado no tiene nada después de las 20:30 (si no, desde
//   las 05:00: 7 h de sueño) · 07:15-14:15 · 14:45-17:00 (el compromiso personal de las 14:15-14:45 de cada domingo; baile desde las 17:00). La rutina de la
//   mañana (05:45-07:15) ya la mira controlRutina.
const VENTANAS_REPARTO = { 6: [['04:15', '05:45'], ['07:15', '08:25'], ['14:00', '17:00']], 0: [['04:15', '05:45'], ['07:15', '14:15'], ['14:45', '17:00']] };
function controlReparto(iso, p) {
  if (p.corrida !== 'reparto') return [];
  const w = new Date(iso + 'T12:00:00Z').getUTCDay();
  let ven = VENTANAS_REPARTO[w];
  if (!ven) return [`día de reparto ${iso} que no es sábado ni domingo`];
  if (w === 0 && P.plantillaDelDia(addDias(iso, -1)).bloques.some((b) => b.fin && hm(b.fin) > hm('20:30'))) ven = ven.map(([a, z], i) => (i === 0 ? ['05:00', z] : [a, z]));
  const e = [], conHora = p.bloques.filter((b) => b.ini && b.fin && b.ini !== b.fin);
  for (const b of conHora) if (!ven.some(([a, z]) => hm(b.ini) >= hm(a) && hm(b.fin) <= hm(z))) e.push(`reparto: ${b.id} ${b.hora} fuera de las ventanas del ${w === 6 ? 'sábado' : 'domingo'} (${ven.map((x) => x.join('-')).join(' · ')})`);
  for (let i = 0; i < conHora.length; i++) for (let j = i + 1; j < conHora.length; j++) { const a = conHora[i], b = conHora[j]; if (hm(a.ini) < hm(b.fin) && hm(b.ini) < hm(a.fin)) e.push(`reparto: ${a.id} ${a.hora} ⟂ ${b.id} ${b.hora}`); }
  return e;
}
// v7.00b (lun 30-nov-2026): (h) HUECOS LIBRES que ceden su franja (_fechas_v6.json › corrida_s1.alias_frente[fr].huecos: el Research en suspenso del mar 1 y del jue
//   3-dic de plan) → (h1) una vez: cada uno es de verdad un hueco libre sin contenido = un día-Research del R↔D con el Research en suspenso (researchData:
//   diaEstudioTipo + researchSuspendidoEn, lo mismo que pinta plantillasV6 «RESEARCH EN SUSPENSO · hueco libre»); otro frente o un día con contenido no puede
//   quedarse sin día · (h2) cada día: ningún bloque de ese frente hace esa fecha de plan (no se pinta en ningún día real)
const RDdat = L('researchData');
function controlHuecosGlobal() {
  const e = [];
  for (const [fr, a] of Object.entries(F6.FECHAS_V6.corrida_s1.alias_frente || {})) for (const h of a.huecos || []) {
    const [y, m, d] = h.split('-').map(Number);
    if (fr !== 'research-derma' || !RDdat.researchSuspendidoEn(h) || RDdat.diaEstudioTipo(new Date(y, m - 1, d)) !== 'research') e.push(`corrida_s1.alias_frente.${fr}.huecos ${h}: no es un hueco libre (solo un día-Research del R↔D con el Research en suspenso puede quedarse sin día)`);
  }
  return e;
}
function controlHuecos(iso, p) {
  const e = [];
  for (const [fr, a] of Object.entries(F6.FECHAS_V6.corrida_s1.alias_frente || {})) for (const b of p.bloques) if (b.frente === fr && b.fechaPlan && (a.huecos || []).includes(b.fechaPlan)) e.push(`${b.hora} ${b.id}: hace la fecha de plan ${b.fechaPlan}, que es un hueco libre de ${fr} sin día (corrida_s1.alias_frente.${fr}.huecos)`);
  return e;
}
// v6.09 (fix revisión 16-nov, joseph 7): la nota de un día SKIP solo dice que el 31-dic «es / fue día de plan» si lo es de verdad
function controlSkip31(iso, p) {
  if (p.plantilla !== 'SKIP') return [];
  const d31 = iso.slice(5, 7) === '01' ? `${Number(iso.slice(0, 4)) - 1}-12-31` : `${iso.slice(0, 4)}-12-31`;
  const plan31 = P.plantillaDelDia(d31).bloques.some((b) => b.id === 'encaps-am');
  // v6.10d (18-nov-2026): con el alias de corrida_s1 el plan del 31-dic se hace el 1-ene y la nota lo dice con su día REAL («el vie 1-ene sí es día de plan»)
  const r31 = F6.fechaRealDe(d31), MESr = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const et31 = `${Number(r31.slice(8))}-${MESr[Number(r31.slice(5, 7)) - 1]}`;
  const dice = p.notas.some((n) => new RegExp(`${et31}[^.]*d[ií]a de plan`).test(n));
  if (dice !== plan31) return [`nota SKIP: ${dice ? 'dice' : 'no dice'} que el 31-dic (${d31}) es día de plan y ${plan31 ? 'sí' : 'no'} lo es`];
  if (plan31 && !p.notas.some((n) => (iso < d31 ? /sí es día de plan/ : /fue día de plan/).test(n))) return [`nota SKIP: el 31-dic (${d31}) ${iso < d31 ? 'debe decir «sí es día de plan»' : 'debe decir «fue día de plan»'}`];
  return [];
}
// v7.00d (mar 1-dic-2026): (i) TRAMOS de un bloque repartido (corrida_s1.reparto[r].partes[].bloques[id] = [{ desde, hasta, desfase }]: la mañana ENCAPS 4/21 entre el
//   sáb 5 y el dom 6-dic) → la mañana va ENTERA: sus tramos, juntos (gen_fechas_v6 ya comprueba que no tienen huecos ni solapes), cubren de la 1.ª a la última franja
//   de su guía en la fecha de plan (07:15-12:00); que cada guía caiga dentro de su tramo lo mira el bucle de los días
function controlTramosGlobal() {
  const e = [], vistos = new Set();
  for (const x of Object.values(F6.FECHAS_V6.corrida_s1.reparto || {})) for (const pt of x.partes || []) for (const [id, v] of Object.entries(pt.bloques || {})) {
    if (!Array.isArray(v) || vistos.has(`${pt.de}|${id}`)) continue;
    vistos.add(`${pt.de}|${id}`);
    const ts = F6.tramosRepartoDe(pt.de, id);
    if (!/^encaps-am$/.test(id)) { e.push(`corrida_s1.reparto: tramos del bloque «${id}» del ${pt.de}: sin control de cobertura (solo la mañana ENCAPS)`); continue; }
    const gs = EM.guiaEncapsMananaDe(pt.de).map((g) => G.partesFranja(g.franja)).filter(Boolean);
    if (!gs.length) { e.push(`corrida_s1.reparto: tramos de la mañana ENCAPS del ${pt.de}, que no tiene mañana`); continue; }
    if (ts[0].desde !== gs[0].ini || ts[ts.length - 1].hasta !== gs[gs.length - 1].fin) e.push(`corrida_s1.reparto: los tramos de la mañana ENCAPS del ${pt.de} cubren ${ts[0].desde}-${ts[ts.length - 1].hasta} y la mañana va ${gs[0].ini}-${gs[gs.length - 1].fin}`);
    for (const g of gs) if (!ts.some((t) => hm(g.ini) >= hm(t.desde) && hm(g.fin) <= hm(t.hasta))) e.push(`corrida_s1.reparto: la franja ${g.ini}-${g.fin} de la mañana ENCAPS del ${pt.de} no cae entera en ningún tramo (falta un corte en mananas[].cortes)`);
  }
  return e;
}
let errores = 0;
const resumen = [];
for (const e of controlHuecosGlobal()) { errores++; resumen.push(e); } // v7.00b (h1)
for (const e of controlTramosGlobal()) { errores++; resumen.push(e); } // v7.00d (i)
for (const iso of dias) {
  const p = P.plantillaDelDia(iso);
  if (!rango) console.log(`\n══ ${WD[new Date(iso + 'T12:00:00Z').getUTCDay()]} ${iso} · ${p.plantilla} · ${p.titulo}${p.usmle ? ` · Step D${p.usmle.d}` : ''}`);
  if (!rango) for (const n of p.notas) console.log(`   • ${n}`);
  const gsDia = [];
  for (const b of p.bloques) {
    let gs; try { gs = guiasReales(b, p, iso); } catch (e) { gs = null; console.log(`   ✗ ${b.id}: ${e.message}`); }
    for (const g of gs || []) gsDia.push(g);
    const flexible = !b.ini;
    const fuera = (gs || []).filter((g) => { const q = G.partesFranja(g.franja); return !flexible && (!q || hm(q.ini) < hm(b.ini) || hm(q.fin) > hm(b.fin) + (b.frente === 'usmle-principal' ? 60 : 0)); });
    const sinContenido = gs === null;
    if (fuera.length || sinContenido) { errores++; resumen.push(`${iso} ${b.hora} ${b.id}: ${sinContenido ? 'SIN contenido' : 'guía fuera del bloque ' + fuera.map((g) => g.franja).join(',')}`); }
    if (rango) continue;
    if (compacto) { console.log(`   ${b.hora.padEnd(15)} ${b.id.padEnd(12)} ${b.nombre.slice(0, 70)}${(gs || []).length ? ` → guía ${(gs || []).length > 2 ? `${gs.length} franjas ${G.partesFranja(gs[0].franja)?.ini}…${G.partesFranja(gs[gs.length - 1].franja)?.fin}` : gs.map((g) => (flexible ? `ej. ${g.franja}` : g.franja)).join(' + ')}` : ''}${fuera.length ? ' ⚠ FUERA' : ''}`); continue; }
    console.log(`   ${b.hora.padEnd(16)} ${b.id.padEnd(13)} ${b.nombre.slice(0, 92)}`);
    for (const g of gs || []) console.log(`   ${''.padEnd(16)} ${''.padEnd(13)}   ↳ ${flexible ? `(ejemplo ${g.franja})` : g.franja} ${g.titulo.slice(0, 96)}${fuera.includes(g) ? '  ⚠ FUERA DEL BLOQUE' : ''}`);
  }
  // v6.09 (fix revisión 16-nov): aserciones del día (PPT remitidos a un domingo · nota SKIP del 31-dic), tras recorrer sus bloques
  for (const e of [...controlPPT(iso, textosDe(p, gsDia)), ...controlSkip31(iso, p), ...controlRutina(iso, p), ...controlLlegada(iso, p), ...controlAnkiEncaps(iso, p), ...controlCifrasAm(iso, p), ...controlExtra(iso, p), ...controlReparto(iso, p), ...controlHuecos(iso, p)]) { errores++; resumen.push(`${iso} ${e}`); }
}
if (resumen.length) console.log(`\n✗ ${errores} problema(s):\n  ` + resumen.join('\n  '));
console.log(`\n${errores ? '✗' : '✓'} ${dias.length} día(s) simulados · guías fuera de su bloque o bloques sin contenido: ${errores}`);
process.exit(errores ? 1 : 0);
