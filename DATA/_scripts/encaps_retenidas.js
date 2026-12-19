// encaps_retenidas.js — v7.01l (lun 7-dic-2026, chat de plan; datos del chat ENCAPS): UNA sola lectura y validación de DATA/ENCAPS/_qx_f2_retenidas.json
//   para las dos guías que mandan a Joseph a bancos de academia: gen_encaps_manana.js (banqueos de la mañana) y gen_encaps_guia.js (16:15).
//   - retenidas: preguntas de un banco (Qx F2 «fichero» del disco o «banco» con su nombre del Drive: «DR LOPEZ PosTest N de <ÁREA>», «Qx <Área> N») que son
//     un ítem real de un runner ciego pendiente → «sáltate sin leerlas» hasta el día REAL de su runner inclusive (el banqueo va antes de las 16:15).
//     v7.02e (sáb 12-dic-2026): manda el estado REAL del runner (DATA/ENCAPS/_runners_estado.json, lector único encaps_guia_catalogo.ESTADO): pendiente = sin
//     fecha de fin (hasta que pase a «hechos») · hecho = hasta su día de fin real inclusive · anulado = liberada (anulado = no se hará: sus ítems quedan
//     consumidos (no vuelven al pool ciego: gen_encaps_minisim usadosPrevios) y, por eso, sus gemelos de academia, sus filas de cifras y su eval_dia se
//     liberan; si otro runner vivo tiene la misma pregunta, su entrada la sigue reteniendo) · fuera del fichero = por fecha (día real del alias).
//   - sin_auditar (ficheros del Qx F2 que nadie auditó) y reservados (Qx F2 enteros o un bloque que son un bloque real de examen): ninguna, sin fecha de fin.
//   - qx_f2_suspendido: el Qx F2 de esas áreas (o «todas») no se usa en ningún banqueo hasta que el chat ENCAPS lo cruce con los exámenes reservados.
//   - ya_vistos: fuentes que Joseph ya hizo el día «visto» → desde el día siguiente, si las repite, son REPASO (fuera del % ciego).
//     v7.02h (dom 13-dic, chat de plan · lote D adelantado): «visto» puede ser un día FUTURO, el de su uso; con «postests» (nº de PosTest de DR LOPEZ del área)
//     esos PosTest quedan RESERVADOS hasta entonces: «sáltate sin leerlas … enteros» en todo paso salvo el banqueo que los usa (enUso), y REPASO desde el día siguiente.
//   - qx_reservados_uso (v7.02h, dom 13-dic, chat de plan): un Qx F2 del disco ENTERO reservado para el banqueo de su día real «uso» (12_QX_Banqueo_INV_1 → el
//     banqueo 30Q de la mañana INV 1/21, sáb 26-dic): antes, «sáltate sin leerlas todas las del …»; ese día, también, salvo en el banqueo que lo usa (enUso);
//     desde el día siguiente, las que hiciste ese día son REPASO y el resto sigue a ciegas. Así lo que gasten los banqueos de antes (Qx F2 de INV) sale del otro fichero.
//   - theomed_retenidos: material del campus de Theomed que no se abre hasta el día «hasta» inclusive («aplica_a» = textos del plan que lo nombran).
//     v7.02e: o hasta que se hagan los runners de «hasta_runner» (los que deja a la vista; con «hasta» y «hasta_runner», lo último de los dos).
//   - app_banqueo_vetada: la App Banqueo de QX, vetada SIN fecha de fin (v7.01l): la entrada de un área con «visto» (REPASO) manda sobre la de «todas».
//   Aquí solo van nombres de bancos, números de pregunta e ids de ítems reales (ya en BANCO_PROPIO): nada de contenido de la academia ni enlaces.
'use strict';
const fs = require('fs'), path = require('path');
const AREAS = ['INV', 'SP', 'CI', 'GES', 'ET'];
const ISO = /^\d{4}-\d\d-\d\d$/;
const RE_BANCO = /^(?:DR LOPEZ PosTest (\d+) de (GES|ET|SP|CI|INV)|Qx (Gestión|Ética|Salud Pública|Cuidado Integral|Investigación) (\d+))$/;
const AREA_QX = { 'Gestión': 'GES', 'Ética': 'ET', 'Salud Pública': 'SP', 'Cuidado Integral': 'CI', 'Investigación': 'INV' };
const TIPOS_RUNNER = ['pretest', 'mini_sim', 'simulacro', 'eval_anclada', 'banco_dia'];
const crypto = require('crypto');
/** v7.02g (punto 7): huella de los ítems de un runner (sha1 de sus ids ordenados, 16 hex): la de «cruzados» y la que imprime gen_encaps_minisim --sustituir.
 *  Cambia con un --sustituir o un re-sorteo; no con un refresco de textos */
const huellaItems = (doc) => crypto.createHash('sha1').update((doc.items || []).map((it) => String(it.id)).sort().join('\n')).digest('hex').slice(0, 16);

/** cargar({ ROOT, F6, FUGA, aborta, corta }) → funciones de texto. `aborta(msg)` no vuelve. Las fechas son días REALES (AAAA-MM-DD). */
function cargar({ ROOT, F6, FUGA, aborta, corta }) {
  const fQ = path.join(ROOT, 'DATA', 'ENCAPS', '_qx_f2_retenidas.json'), BP = path.join(ROOT, 'DATA', 'ENCAPS', 'BANCO_PROPIO'), FR = require('./gen_fechas_v6');
  let j = null;
  try { j = JSON.parse(fs.readFileSync(fQ, 'utf8')); } catch (e) { return aborta(`DATA/ENCAPS/_qx_f2_retenidas.json ilegible (${e.message}): sin él, el banqueo mandaría abrir preguntas de un runner ciego pendiente`); }
  if (!AREAS.includes(j.area) || !Array.isArray(j.retenidas) || !j.retenidas.length) aborta(`_qx_f2_retenidas.json: «area» (la de por defecto) debe ser una de ${AREAS.join(' · ')} y «retenidas», una lista con algo`);
  const lista = (k) => { const l = j[k] || []; if (!Array.isArray(l)) aborta(`_qx_f2_retenidas.json: «${k}» debe ser una lista`); return l; };
  const sig = (iso) => new Date(Date.parse(iso + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
  // v7.02e: estado REAL de los runners (DATA/ENCAPS/_runners_estado.json; lector único CAT.ESTADO): manda sobre la fecha de plan + alias. Se lee y se valida aquí
  //   (si no vale, aborta el generador que llama)
  const CAT = require('./encaps_guia_catalogo'), EST = CAT.ESTADO;
  try { EST.pendientes(); } catch (e) { return aborta(e.message); }

  // ── retenidas ──
  const vistas = new Set(), runners = new Map();
  const RET = j.retenidas.map((r) => {
    const area = r.area || j.area;
    let fam, nombre, corto;
    if (r.fichero != null) { // v7.01i: Qx F2 del disco (NN_QX_Banqueo_<ÁREA>_N)
      const mF = /^\d+_QX_Banqueo_([A-Z]+)_\d+$/.exec(r.fichero || '');
      if (!mF || mF[1] !== area) aborta(`_qx_f2_retenidas.json: fichero «${r.fichero}» no válido (NN_QX_Banqueo_<ÁREA>_N con la misma área que la entrada)`);
      fam = 'qx'; nombre = r.fichero; corto = r.fichero;
    } else { // v7.01l: banco con su nombre del Drive
      const mB = RE_BANCO.exec(r.banco || '');
      if (!mB) aborta(`_qx_f2_retenidas.json: banco «${r.banco}» no válido («DR LOPEZ PosTest N de <ÁREA>» o «Qx <Área> N»)`);
      const aB = mB[2] || AREA_QX[mB[3]];
      if (aB !== area) aborta(`_qx_f2_retenidas.json: banco «${r.banco}» es de ${aB} y la entrada dice ${area}`);
      fam = mB[1] ? 'drl' : 'qx'; nombre = r.banco; corto = mB[1] ? `PosTest ${mB[1]}` : r.banco;
    }
    if (!AREAS.includes(area) || !Number.isInteger(r.q) || r.q < 1) aborta(`_qx_f2_retenidas.json: «${nombre}» / área «${area}» / pregunta «${r.q}» no válidos (Q ≥ 1)`);
    // v7.02f (revisión 4): + el ítem en la clave: dos ítems del mismo runner pueden ser gemelos de la misma pregunta (exacta + «mismo_caso»); si uno se
    //   sustituye, la otra entrada sigue reteniéndola (las listas «sáltate» ya juntan las Q repetidas)
    const k = `${nombre}#${r.q}#${r.runner}#${r.item}`;
    if (vistas.has(k)) aborta(`_qx_f2_retenidas.json: ${nombre} Q${r.q} con ${r.runner} (${r.item}) está dos veces`);
    vistas.add(k);
    if (!runners.has(r.runner)) {
      let x = null;
      try { x = JSON.parse(fs.readFileSync(path.join(BP, r.runner || ''), 'utf8')); } catch (e) { aborta(`_qx_f2_retenidas.json: el runner «${r.runner}» no está en BANCO_PROPIO o es ilegible (${e.message})`); }
      if (!TIPOS_RUNNER.includes(x.tipoRonda) || (x._meta && x._meta.sustituido_por) || !ISO.test(x.fecha || '') || !Array.isArray(x.items)) aborta(`_qx_f2_retenidas.json: «${r.runner}» no es un runner ciego vigente (${TIPOS_RUNNER.join(' · ')}, con fecha e items, sin sustituir)`);
      // v7.02e: pendiente = retenida SIN fecha de fin (hasta que pase a «hechos») · hecho = hasta su día de fin REAL inclusive · anulado = liberada (anulado = no
      //   se hará: sus ítems quedan consumidos (no vuelven al pool ciego: gen_encaps_minisim usadosPrevios) y, por eso, sus gemelos de academia, sus filas de
      //   cifras y su eval_dia se liberan; si otro runner vivo tiene la misma pregunta, su entrada la sigue reteniendo; la entrada se sigue validando) · fuera
      //   de _runners_estado.json = por fecha (alias)
      // v7.02f: «hasta_hecho» (mini-sims del 18 y del 29-dic) = como un pendiente para la retención (EST.retiene): su fecha pasada sin «hechos» no la libera
      const fin = EST.finReal(r.runner);
      runners.set(r.runner, { real: fin ? fin.real : FR.ordenRealDe(x.fecha, F6, 'encaps'), pend: EST.retiene(r.runner), anul: EST.anulado(r.runner), items: new Set(x.items.flatMap((it) => FUGA.itemsRealesDe(it.id))) });
    }
    const x = runners.get(r.runner), ids = FUGA.itemsRealesDe(r.item);
    if (ids.length !== 1 || !x.items.has(ids[0])) aborta(`_qx_f2_retenidas.json: ${nombre} Q${r.q} → «${r.item}» no es un ítem de ${r.runner} (¿se sustituyó? quita la entrada)`);
    return { fam, nombre, corto, q: r.q, real: x.real, pend: x.pend, anul: x.anul, area };
  });
  // ── cruzados (v7.02f, revisión 4): runners ciegos cuyos ítems ya se cruzaron con el mapa de gemelos de academia (bancos de academia vs los 7 exámenes; el
  //    helper es del chat ENCAPS y vive fuera del repo) y cuyas entradas ya están en «retenidas». Todo runner que retiene (pendiente u «hasta_hecho») o con
  //    fecha de plan desde CRUZ_DESDE sin estar hecho ni anulado tiene que estar aquí: si no, sus gemelos quedaban sueltos sin que nada avisara (la eval del
  //    mar 15-dic, que se arma el lun 14 tras el registro, no lo tenía en su cadena). Sin gemelos, también va aquí (cruzado y sin entradas)
  const CRUZ_DESDE = EST.HH_DESDE || '2026-12-14'; // v7.02g: una sola fuente (ESTADO)
  // v7.02g (punto 7): «cruzados» = { "<runner>.json": "<huella de sus ítems al cruzarlo>" }: la lista de nombres no veía un --sustituir ni un re-sorteo
  //   (el fichero seguía «cruzado» con ítems nuevos sin cruzar). Si la huella no cuadra, aborta hasta el re-cruce de lo que entró
  const c0 = j.cruzados == null ? {} : j.cruzados;
  if (Array.isArray(c0) || typeof c0 !== 'object') aborta('_qx_f2_retenidas.json: «cruzados» debe ser { "<runner>.json": "<huella de sus ítems>" } (v7.02g: la lista de nombres de la v7.02f no ve un --sustituir)');
  const CRUZ = new Map();
  for (const [f0, h] of Object.entries(c0)) {
    const f = EST.norm(f0);
    if (f !== f0 || !fs.existsSync(path.join(BP, f))) aborta(`_qx_f2_retenidas.json: cruzados «${f0}» no está en BANCO_PROPIO (clave = nombre exacto del fichero, con .json)`);
    if (!/^[0-9a-f]{16}$/.test(String(h))) aborta(`_qx_f2_retenidas.json: cruzados «${f}»: «${h}» no es una huella de ítems (16 hex)`);
    CRUZ.set(f, h);
  }
  for (const f of fs.readdirSync(BP).filter((x) => /^(banco|eval|minisim|pretest|sim100)_.*\.json$/.test(x))) {
    if (EST.anulado(f) || (EST.finReal(f) && !EST.retiene(f))) continue;
    let x = null; try { x = JSON.parse(fs.readFileSync(path.join(BP, f), 'utf8')); } catch (e) { continue; }
    if (!x || !TIPOS_RUNNER.includes(x.tipoRonda) || (x._meta && x._meta.sustituido_por)) continue;
    if (!EST.retiene(f) && !(ISO.test(x.fecha || '') && x.fecha >= CRUZ_DESDE)) continue;
    const h = huellaItems(x);
    if (!CRUZ.has(f)) aborta(`_qx_f2_retenidas.json: ${f} no está en «cruzados»: antes de publicarlo, el chat ENCAPS cruza sus ítems con el mapa de gemelos de academia, añade sus entradas a «retenidas» y pone en «cruzados» "${f}": "${h}" (sin gemelos, también)`);
    if (CRUZ.get(f) !== h) { const sz = ((x._meta || {}).sustituciones || []).map((z) => `${z.el}: ${z.fuera} → ${z.entra}`); aborta(`_qx_f2_retenidas.json: ${f} cambió de ítems desde su cruce (huella ${CRUZ.get(f)} → ${h}${sz.length ? `; sustituciones: ${sz.join(' · ')}` : ''}): el chat ENCAPS re-cruza los ítems que entraron con el mapa de gemelos de academia, añade sus entradas a «retenidas» y pone cruzados["${f}"] = "${h}"`); }
  }
  // ── reservadas_examen (v7.01l2): preguntas de un banco que están en un examen reservado → retenidas hasta su día inclusive (2026-II: pre-test · 2026-I: ensayo) ──
  const { RESERVA_FECHAS } = require('./encaps_guia_catalogo');
  const vistasEx = new Set();
  for (const r of lista('reservadas_examen')) {
    const mB = RE_BANCO.exec(r.banco || ''), aB = mB && (mB[2] || AREA_QX[mB[3]]);
    if (!mB || aB !== r.area || !Number.isInteger(r.q) || r.q < 1 || !['2026-II', '2026-I', '2026-I y 2026-II'].includes(r.examen)) aborta(`_qx_f2_retenidas.json: reservadas_examen «${JSON.stringify(r)}» no válida (banco de su área, Q ≥ 1, examen 2026-II · 2026-I · «2026-I y 2026-II»)`);
    const k = `${r.banco}#${r.q}`;
    if (vistasEx.has(k)) aborta(`_qx_f2_retenidas.json: reservadas_examen ${r.banco} Q${r.q} está dos veces`);
    vistasEx.add(k);
    const hasta = r.examen === '2026-II' ? RESERVA_FECHAS.pretest : RESERVA_FECHAS.ensayo;
    if (!ISO.test(hasta || '')) aborta('encaps_guia_catalogo.js: RESERVA_FECHAS sin pretest / ensayo');
    // v7.02e: si el runner de ese examen (pre-test 2026-II · ensayo general: su fecha de plan) está en _runners_estado.json, pendiente = sin fecha de fin y hecho
    //   = hasta su día de fin real; anulado NO libera antes de la fecha (la reserva es del examen, no del runner); si no está, la fecha
    const e = EST.dePlan(hasta, ['pretest', 'simulacro']);
    RET.push({ fam: mB[1] ? 'drl' : 'qx', nombre: r.banco, corto: mB[1] ? `PosTest ${mB[1]}` : r.banco, q: r.q, real: e && e.fin ? e.fin.real : hasta, pend: !!e && (e.estado === 'pendiente' || e.estado === 'hasta_hecho'), area: r.area, ex: true }); // v7.02f (revisión): «hasta_hecho» retiene como pendiente (igual que las retenidas de un runner)
  }
  // ── sin_auditar · reservados · qx_f2_suspendido ──
  const SIN_AUD = lista('sin_auditar').map((s) => {
    if (!AREAS.includes(s.area) || !Array.isArray(s.ficheros) || !s.ficheros.length || s.ficheros.some((f) => !new RegExp(`^${s.area}_\\d+$`).test(f))) aborta(`_qx_f2_retenidas.json: sin_auditar «${JSON.stringify(s)}» no válido (área de ${AREAS.join(' · ')} y ficheros <ÁREA>_N de esa área)`);
    return { area: s.area, ficheros: s.ficheros };
  });
  const RES = lista('reservados').map((s) => {
    const mB = RE_BANCO.exec(s.banco || '');
    if (!mB || mB[1] || AREA_QX[mB[3]] !== s.area || !s.motivo || /[.;()]/.test(s.motivo) || (s.desde_q != null) !== (s.hasta_q != null) || (s.desde_q != null && !(Number.isInteger(s.desde_q) && Number.isInteger(s.hasta_q) && s.desde_q >= 1 && s.hasta_q > s.desde_q))) aborta(`_qx_f2_retenidas.json: reservado «${JSON.stringify(s)}» no válido (banco «Qx <Área> N» de su área, motivo sin . ; ( ), y desde_q-hasta_q juntos o ninguno)`);
    return { area: s.area, banco: s.banco, rango: s.desde_q != null ? [s.desde_q, s.hasta_q] : null, motivo: s.motivo };
  });
  const QXU = lista('qx_reservados_uso').map((s) => { // v7.02h
    const mF = /^\d+_QX_Banqueo_([A-Z]+)_\d+$/.exec(s.fichero || '');
    if (!AREAS.includes(s.area) || !mF || mF[1] !== s.area || !ISO.test(s.uso || '') || !s.motivo || /[.;()]/.test(s.motivo)) aborta(`_qx_f2_retenidas.json: qx_reservados_uso «${JSON.stringify(s)}» no válido (área, fichero NN_QX_Banqueo_<ÁREA>_N de esa área, uso AAAA-MM-DD, motivo sin . ; ( ))`);
    return { area: s.area, fichero: s.fichero, uso: s.uso, motivo: s.motivo };
  });
  const SUSP = lista('qx_f2_suspendido').map((s) => {
    if (!(s.area === 'todas' || AREAS.includes(s.area)) || !ISO.test(s.desde || '') || !s.motivo || /[.;]/.test(s.motivo)) aborta(`_qx_f2_retenidas.json: qx_f2_suspendido «${JSON.stringify(s)}» no válido (área o «todas», desde AAAA-MM-DD, motivo sin . ;)`);
    return s;
  });
  // ── ya_vistos ──
  const YA = lista('ya_vistos').map((v) => {
    if (!AREAS.includes(v.area) || !ISO.test(v.visto || '') || !v.fuente || /[.:;()→]/.test(v.fuente) || (v.postests != null && (!Array.isArray(v.postests) || !v.postests.length || v.postests.some((x) => !Number.isInteger(x) || x < 1)))) aborta(`_qx_f2_retenidas.json: ya_vistos «${JSON.stringify(v)}» no válido (área de ${AREAS.join(' · ')}, «visto» AAAA-MM-DD, «fuente» sin . : ; ( ) → y «postests» opcional = nº de PosTest de DR LOPEZ del área)`);
    return { area: v.area, fuente: v.fuente, visto: v.visto, postests: v.postests ? [...new Set(v.postests)].sort((a, b) => a - b) : null };
  });
  // ── theomed_retenidos (v7.02e: «hasta_runner» = runner o lista de runners de BANCO_PROPIO cuyas respuestas deja a la vista; manda su estado real: pendiente =
  //    sin fecha de fin · hecho = hasta su día de fin real inclusive · anulado = no cuenta · sin estado = día real del alias. «hasta» (fecha) pasa a opcional; con
  //    los dos, lo último de los dos) ──
  const ROT = { banco_dia: 'el banco', eval_anclada: 'la eval anclada' }; // los demás, con el nombre de la pizarra (CAT.PIZARRA.nombre: «el pre-test 2/2»)
  const THEO = lista('theomed_retenidos').map((t) => {
    const hr = t.hasta_runner == null ? [] : [].concat(t.hasta_runner);
    // v7.02f (revisión 4): + «desde» (opcional): rige desde ese día real (lo auditado el sáb 12-dic no reescribe las guías de los días ya pasados)
    if (!t.nombre || (t.desde != null && !ISO.test(t.desde)) || (t.hasta != null && !ISO.test(t.hasta)) || (t.hasta == null && !hr.length) || hr.some((f) => typeof f !== 'string' || !f.trim()) || !t.motivo || /[.;]/.test(t.motivo) || !Array.isArray(t.aplica_a) || !t.aplica_a.length || t.aplica_a.some((x) => typeof x !== 'string' || x.length < 4) || (t.tramo != null && (!t.tramo || /[.;]/.test(t.tramo)))) aborta(`_qx_f2_retenidas.json: theomed_retenidos «${JSON.stringify(t)}» no válido (nombre; «hasta» AAAA-MM-DD y/o «hasta_runner» = runner o lista de runners de BANCO_PROPIO; motivo sin . ; aplica_a = textos del plan que lo nombran y tramo opcional sin . ;)`);
    const vistos = new Set();
    const rs = hr.map((f0) => {
      const f = EST.norm(f0);
      if (vistos.has(f)) aborta(`_qx_f2_retenidas.json: theomed_retenidos «${t.nombre}»: hasta_runner lleva ${f} dos veces`);
      vistos.add(f);
      let x = null;
      try { x = JSON.parse(fs.readFileSync(path.join(BP, f), 'utf8')); } catch (e) { aborta(`_qx_f2_retenidas.json: theomed_retenidos «${t.nombre}»: hasta_runner «${f0}» no está en BANCO_PROPIO o es ilegible (${e.message})`); }
      if (!x || !TIPOS_RUNNER.includes(x.tipoRonda) || (x._meta && x._meta.sustituido_por) || !ISO.test(x.fecha || '')) aborta(`_qx_f2_retenidas.json: theomed_retenidos «${t.nombre}»: «${f}» no es un runner ciego vigente (${TIPOS_RUNNER.join(' · ')}, con fecha, sin sustituir)`);
      const fin = EST.finReal(f);
      return { f, pend: EST.retiene(f), hh: EST.hastaHecho(f), anul: EST.anulado(f), plan: EST.diaProg(f, x.fecha), real: fin ? fin.real : FR.ordenRealDe(x.fecha, F6, 'encaps'), tipo: x.tipoRonda, // v7.02e (revisión 2): + tipo (theoRetDe cuenta los pendientes por tipo)
        rot0: ROT[x.tipoRonda] || `el ${CAT.PIZARRA.nombre({ tipo: x.tipoRonda, parte: CAT.PIZARRA.parteDe(x) })}` }; // v7.02e: «del <corta(plan)>» se pone al usarlo (gen_encaps_guia define corta después de cargar)
    }).filter((x) => !x.anul);
    return { ...t, rs };
  });
  // ── drl_postests (inventario: cuántos PosTest de DR LOPEZ hay por área) ──
  const DRL_N = j.drl_postests || {};
  if (typeof DRL_N !== 'object' || AREAS.some((a) => !Number.isInteger(DRL_N[a]) || DRL_N[a] < 1)) aborta(`_qx_f2_retenidas.json: «drl_postests» debe dar cuántos PosTest de DR LOPEZ hay en cada área (${AREAS.join(' · ')})`);
  for (const r of RET) if (r.fam === 'drl' && Number(/\d+/.exec(r.corto)[0]) > DRL_N[r.area]) aborta(`_qx_f2_retenidas.json: ${r.nombre} no existe según drl_postests (${r.area}: ${DRL_N[r.area]})`);
  for (const v of YA) if (v.postests && v.postests.some((x) => x > DRL_N[v.area])) aborta(`_qx_f2_retenidas.json: ya_vistos «${v.fuente}»: PosTest fuera de drl_postests (${v.area}: ${DRL_N[v.area]})`); // v7.02h
  // ── app_banqueo_vetada (v7.01l: sin «hasta»; «todas» + las de un área con «visto») ──
  const APP = lista('app_banqueo_vetada').map((v) => {
    if (!(v.area === 'todas' || AREAS.includes(v.area)) || ('hasta' in v && !ISO.test(v.hasta || '')) || (v.visto != null && !ISO.test(v.visto)) || !v.sustituto || !v.motivo || (v.area === 'todas' && v.visto)) aborta(`_qx_f2_retenidas.json: app_banqueo_vetada «${JSON.stringify(v)}» no válida (área o «todas»; «hasta» opcional = sin fecha de fin; «visto» solo en un área; sustituto y motivo)`);
    return v;
  });

  // revisión del lote A (reserva-4): la App vetada de un área y sus PosTest de DR LOPEZ reservados son la MISMA 1.ª pasada → el mismo «visto»
  for (const v of APP) { const y = v.visto && YA.find((x) => x.postests && x.area === v.area); if (y && y.visto !== v.visto) aborta(`_qx_f2_retenidas.json: app_banqueo_vetada ${v.area} (visto ${v.visto}) y ya_vistos «${y.fuente}» (visto ${y.visto}) no coinciden: es la misma 1.ª pasada`); }
  // «mezcla» / «mixto» = todas las áreas; «MCI» (modelo de cuidado integral) es de CI («GES + MCI» del mar 15-dic)
  const esTodas = (area) => /mezcla|mixto/.test(area);
  const deAreaF = (area) => { const todas = esTodas(area), a2 = String(area).replace(/\bMCI\b/g, 'CI'); return (a) => todas || new RegExp(`\\b${a}\\b`).test(a2); };
  // revisión del lote A (reserva-2): una entrada con «postests» (reservada hasta su banqueo) solo da REPASO lo que se hizo ese día: el resto sigue a ciegas
  const yaVistosDe = (area, real) => { const deArea = deAreaF(area); return YA.filter((v) => deArea(v.area) && real > v.visto).map((v) => v.postests ? ` ${v.fuente}: las que ya hiciste (desde el ${corta(v.visto)}) → si las repites, son REPASO (fuera del % ciego); solo las que nunca hiciste, a ciegas.` : ` ${v.fuente}: ya hechos el ${corta(v.visto)} → si los repites, son REPASO (fuera del % ciego).`).join(''); };
  const yo = (l) => (l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);
  /** v7.02h: entradas de ya_vistos con «postests» aún sin usar el día real `real`: reservadas antes de su «visto» y ese mismo día salvo en el banqueo que las
   *  usa (enUso = true: el de las 09:45). Desde el día siguiente, yaVistosDe las da como REPASO */
  const reservaDrl = (area, real, enUso = false) => { const deArea = deAreaF(area); return YA.filter((v) => v.postests && deArea(v.area) && (real < v.visto || (real === v.visto && !enUso))); };
  const qxSuspendido = (area, real) => { const deArea = deAreaF(area); return SUSP.find((s) => real >= s.desde && (s.area === 'todas' || deArea(s.area))) || null; };
  /** por qué se saltan: runner ciego pendiente · examen reservado (v7.01l2) · las dos */
  const porQue = (v) => { const ex = v.some((r) => r.ex), ru = v.some((r) => !r.ex), uno = v.length === 1;
    return ex && ru ? 'van en runners ciegos pendientes o en los exámenes reservados' : ex ? (uno ? 'va en un examen reservado' : 'van en los exámenes reservados') : (uno ? 'es de un runner ciego pendiente' : 'son de runners ciegos pendientes'); };
  /** v7.02e: ¿la retenida `r` sigue viva el día real `real`? de un runner anulado (ESTADO) = no (anulado = no se hará: sus ítems quedan consumidos (no vuelven
   *  al pool ciego: gen_encaps_minisim usadosPrevios) y, por eso, sus gemelos de academia, sus filas de cifras y su eval_dia se liberan) · pendiente = sí, sin
   *  fecha de fin · si no, hasta su día real inclusive */
  const viva = (r, real) => !r.anul && (r.pend || real <= r.real);
  /** «sáltate sin leerlas …» de una familia (qx | drl) para un banqueo de `area` el día real `real` ('' si no toca) */
  const saltaDe = (fam, area, real, extra) => {
    const deArea = deAreaF(area);
    const enteros = new Set([...RES.filter((x) => !x.rango).map((x) => x.banco), ...((extra && extra.enteros) || [])]); // un Qx F2 reservado entero ya dice «entero, ninguna»: sus preguntas no se listan (v7.02h: + qx_reservados_uso vivos)
    // v7.02h: un PosTest RESERVADO entero (extra.excl «ÁREA:n») no se lista pregunta a pregunta: ya va entero en extra.txt
    const vivas = RET.filter((r) => r.fam === fam && viva(r, real) && deArea(r.area) && !(fam === 'qx' && enteros.has(r.nombre)) && !(fam === 'drl' && extra && extra.excl && extra.excl.has(`${r.area}:${Number(/\d+/.exec(r.corto)[0])}`)));
    if (!vivas.length && !extra) return '';
    const areas = [...new Set([...vivas.map((r) => r.area), ...(extra ? extra.areas : [])])].join(' + ');
    const varias = new Set([...vivas.map((r) => r.area), ...(fam === 'drl' && extra ? extra.areas : [])]).size > 1;
    const ordB = (b) => { const r = vivas.find((x) => x.nombre === b); return [AREAS.indexOf(r.area), Number((/(\d+)\D*$/.exec(r.corto) || /(\d+)/.exec(r.nombre) || [0, 0])[1])]; };
    const bancos = [...new Set(vivas.map((r) => r.nombre))].sort((a, b) => { const [x1, y1] = ordB(a), [x2, y2] = ordB(b); return x1 - x2 || y1 - y2 || a.localeCompare(b, 'es', { numeric: true }); });
    const qsDe = (b) => [...new Set(vivas.filter((r) => r.nombre === b).map((r) => r.q))].sort((a, b2) => a - b2).map((q) => `Q${q}`).join(' · ');
    const nomDe = (b) => { const r = vivas.find((x) => x.nombre === b); return fam === 'drl' ? `del ${r.corto}${varias ? ` de ${r.area}` : ''}` : `de ${r.nombre}`; };
    const fil = vivas.length ? `sáltate sin leerlas ${bancos.map((b) => `${qsDe(b)} ${nomDe(b)}`).join(fam === 'drl' ? ', ' : ' y ')} (${porQue(vivas)}); el resto, sí` : '';
    const tail = [...((extra && extra.pre) || []), fil, ...(extra ? extra.txt : [])].filter(Boolean).join('; '); // v7.02h: extra.pre (qx_reservados_uso) delante
    return ` ${fam === 'drl' ? 'DR LOPEZ' : 'Qx F2'} de ${areas}: ${tail}.${vivas.length ? (fam === 'drl' ? ' Tapa esas preguntas (y su clave, si el PDF la trae) si comparten página.' : ' Usa la versión SIN claves y tapa esas preguntas si comparten página.') : ''}`;
  };
  /** v7.01i-l: la regla del Qx F2 (suspendido · retenidas · sin auditar · reservados) */
  const qxRetSolo = (area, real, enUso = false) => {
    const s = qxSuspendido(area, real);
    if (s) return ` Qx banqueo F2: hoy no (${s.motivo}).`;
    const deArea = deAreaF(area);
    const sa = SIN_AUD.filter((x) => deArea(x.area)), rs = RES.filter((x) => deArea(x.area));
    // v7.02h: qx_reservados_uso → reservado (antes de «uso» y ese día salvo enUso) o, desde el día siguiente, REPASO lo de ese día; delante (el Calendar corta) y empezando
    //   por «sáltate sin leerlas» (hayQueSaltar · RET_CORTA), sin fecha futura en el texto (check_rutina_guia 26h)
    const uR = QXU.filter((x) => deArea(x.area) && (real < x.uso || (real === x.uso && !enUso))), uP = QXU.filter((x) => deArea(x.area) && real > x.uso);
    const pre = [...uR.map((x) => `sáltate sin leerlas todas las del ${x.fichero} (reservado entero para ${x.motivo})`), ...uP.map((x) => `del ${x.fichero}, las que ya hiciste (desde el ${corta(x.uso)}) son REPASO (fuera del % ciego); solo las que nunca hiciste, a ciegas`)];
    const txt = [];
    if (sa.length) txt.push(`del ${yo(sa.flatMap((x) => x.ficheros)).replace(/, /g, ', el ').replace(/ y /, ' y el ')}, ninguna (sin auditar)`);
    for (const r of rs) txt.push(`${r.rango ? `Q${r.rango[0]}-Q${r.rango[1]} de ${r.banco}` : `${r.banco} entero`}, ninguna (reservado: ${r.motivo})`);
    return saltaDe('qx', area, real, txt.length || pre.length ? { areas: [...new Set([...uR, ...uP, ...sa, ...rs].map((x) => x.area))], txt, pre, enteros: uR.map((x) => x.fichero) } : null);
  };
  /** v7.01l: la regla de los PosTest de DR LOPEZ (retenidas). Un área: «sáltate sin leerlas Q… del PosTest N …». Mezcla o mixto: la lista de todas las áreas sería
   *  muy larga → «solo estos PosTest» = los que hoy no tienen ninguna retenida viva (inventario drl_postests). */
  const drlRetDe = (area, real, enUso = false) => {
    // v7.02h: + los PosTest RESERVADOS (reservaDrl): enteros, sin fecha en el texto (check_rutina_guia 26h) y empezando por «sáltate sin leerlas» (DRL_LISTA_RX · mL · hayQueSaltar)
    const rs = reservaDrl(area, real, enUso);
    if (!esTodas(area)) {
      const ars = [...new Set(rs.map((v) => v.area))], varias = new Set([...ars, ...RET.filter((r) => r.fam === 'drl' && viva(r, real) && deAreaF(area)(r.area)).map((r) => r.area)]).size > 1;
      const resTxt = rs.map((v) => `sáltate sin leerlas ${v.postests.length > 1 ? `los PosTest ${yo(v.postests.map(String))}` : `el PosTest ${v.postests[0]}`}${varias ? ` de ${v.area}` : ''} ${v.postests.length > 1 ? 'enteros' : 'entero'} (reservados: van a ciegas en su banqueo)`);
      return saltaDe('drl', area, real, rs.length ? { areas: ars, txt: resTxt, excl: new Set(rs.flatMap((v) => v.postests.map((x) => `${v.area}:${x}`))) } : null);
    }
    const vivas = RET.filter((r) => r.fam === 'drl' && viva(r, real));
    if (!vivas.length && !rs.length) return '';
    const tramos = (ns) => { const out = []; for (let i = 0; i < ns.length; i++) { let k = i; while (k + 1 < ns.length && ns[k + 1] === ns[k] + 1) k++; out.push(k - i >= 2 ? `${ns[i]}-${ns[k]}` : ns.slice(i, k + 1).join(', ')); i = k; } return out.join(', '); };
    const lim = AREAS.map((a) => {
      const sucios = new Set([...vivas.filter((r) => r.area === a).map((r) => Number(/\d+/.exec(r.corto)[0])), ...rs.filter((v) => v.area === a).flatMap((v) => v.postests)]); // v7.02h: + reservados
      const ok = Array.from({ length: DRL_N[a] }, (_, i) => i + 1).filter((n) => !sucios.has(n));
      // v7.02h (chat de plan 13-dic): un área sin ninguno por sus reservados → su sustituto ciego del mismo bloque, dicho aquí (el «sáltate» del Qx F2 va detrás)
      // revisión del lote A (reserva-2): el día de su banqueo (enUso), los reservados de esa área se nombran como lo primero (su 1.ª pasada a ciegas)
      const hoy = enUso ? YA.filter((v) => v.postests && v.area === a && v.visto === real).flatMap((v) => v.postests) : [];
      return ok.length ? `${a} ${tramos(ok)}${hoy.length ? ` (los PosTest ${yo(hoy.map(String))}, hoy su 1.ª pasada a ciegas: empieza por ellos)` : ''}` : rs.some((v) => v.area === a) && !qxSuspendido(a, real) && !qxSuspendido(area, real) ? `${a} ninguno (las de ${a}, del Qx F2, a ciegas)` : `${a} ninguno`; // reserva-5: + la suspensión del bloque
    });
    return ` DR LOPEZ: hoy solo estos PosTest (los demás tienen preguntas retenidas${rs.length ? ' o están reservados para su banqueo' : ''}): ${lim.join(' · ')}.`;
  };
  /** la regla completa de un paso de banqueo: fuentes ya hechas + DR LOPEZ + Qx F2 */
  const qxRetDe = (area, real, enUso = false) => yaVistosDe(area, real) + drlRetDe(area, real, enUso) + qxRetSolo(area, real, enUso); // v7.02h: + enUso (el banqueo que usa los reservados)
  /** v7.01l · v7.02e: aviso de Theomed para un paso cuyo texto nombra material retenido ('' si no toca). Con un runner suyo PENDIENTE: «⛔ Mientras no hagas …,
   *  no abras …» sin fecha de fin (≤ 2 se nombran; más, cuántos), o «⛔ Hasta el … inclusive, y después mientras no hagas …» si su último día aún no pasó · si no, «⛔ Hasta el …
   *  inclusive, no abras …» con el último día (su «hasta» o el día real de fin de sus runners) */
  const theoRetDe = (texto, real) => {
    const t = String(texto || '').toLowerCase();
    return THEO.filter((x) => (!x.desde || real >= x.desde) && x.aplica_a.some((a) => t.includes(a.toLowerCase()))).map((x) => {
      // v7.02f: un «hasta_hecho» (hh) cuyo día real aún no pasó cuenta POR SU FECHA (el texto de antes de su día no cambia, salvo este ⛔: «Hasta que hagas …», revisión 7); pasado sin «hechos», como pendiente
      const porFecha = (r) => !r.pend || (r.hh && real <= r.real);
      // v7.02f (revisión 6): + los «hasta_hecho» aún en su fecha: su día no los libera si pasa sin hacerse («Hasta el … inclusive, y después mientras no hagas …»)
      const pend = x.rs.filter((r) => !porFecha(r) || (r.hh && r.pend)).sort((a, b) => (a.plan < b.plan ? -1 : a.plan > b.plan ? 1 : 0));
      const ult = [x.hasta, ...x.rs.filter(porFecha).map((r) => r.real)].filter(Boolean).sort().pop() || null, tr = x.tramo ? `; ${x.tramo}` : '';
      // v7.02f (revisión 7): si solo lo retienen «hasta_hecho» aún en su fecha y ninguna otra fecha alarga el «hasta», «⛔ Hasta que hagas …» (corto: el Calendar
      //   corta el «cómo» a 110 y con «Hasta el … inclusive, y después mientras no hagas … del …» el objeto, «la página N …», quedaba fuera)
      const hhF = pend.filter((r) => r.hh && real <= r.real), hhMax = hhF.map((r) => r.real).sort().pop() || null;
      const otrosMax = [x.hasta, ...x.rs.filter((r) => porFecha(r) && !(r.hh && r.pend)).map((r) => r.real)].filter(Boolean).sort().pop() || null;
      if (pend.length && hhF.length === pend.length && (!otrosMax || otrosMax <= hhMax)) return `⛔ Hasta que hagas ${pend.length <= 2 ? yo(pend.map((r) => `${r.rot0} del ${corta(r.plan)}`)) : `sus ${pend.length} pruebas (la última, el ${corta(hhMax)})`}, no abras ${x.nombre} (${x.motivo})${tr}.`;
      if (pend.length) {
        // revisión v7.02e (check_rutina_guia 26h): la fecha va DELANTE (el Calendar corta el «cómo» a los 100): «Hasta el … inclusive y mientras …» · sin fecha
        //   de fin, «Mientras no hagas …» (≤ 2 runners con su fecha de plan; más, solo cuántos: sus fechas de plan, tras el corte, parecerían destinos)
        // v7.02e (revisión 2): con más de 2, «pruebas» y su composición por tipo (hasta_runner mezcla pre-tests, evals, bancos y mini-sims; «tests ciegos» es como
        //   la pizarra llama solo a los pre-tests, mini-sims y simulacros, y el mismo bloque daba dos cuentas con el mismo nombre): «sus 7 pruebas pendientes
        //   (2 pre-tests, 2 evals, 2 bancos, 1 mini-sim)», en el orden de su primera fecha de plan; todas de un tipo, «sus 3 pre-tests pendientes»
        const nomT = (tipo, n) => `${{ banco_dia: 'banco', eval_anclada: 'eval' }[tipo] || CAT.PIZARRA.nombre({ tipo })}${n === 1 ? '' : 's'}`;
        const porT = [...pend.reduce((m, r) => m.set(r.tipo, (m.get(r.tipo) || 0) + 1), new Map())];
        const quien = pend.length <= 2 ? yo(pend.map((r) => `${r.rot0} del ${corta(r.plan)}`))
          : porT.length === 1 ? `sus ${pend.length} ${nomT(porT[0][0], pend.length)} pendientes` : `sus ${pend.length} pruebas pendientes (${porT.map(([tp, n]) => `${n} ${nomT(tp, n)}`).join(', ')})`;
        // v7.02g (punto 6): el OBJETO delante de la composición: con «sus 4 pruebas pendientes (1 pre-test, 1 banco, 1 eval, 1 mini-sim)» delante, el corte de 110
        //   del «cómo» del Calendar dejaba «… no abras las páginas» sin cuáles (dom 20-dic 07:30 INV 3/4; jue 17 CI S6; dom 20 04:15 y lun 21 INV 2/4). Una fecha de
        //   plan FUTURA en «quien» (≤ 2 runners) sigue delante por la (26h) de check_rutina_guia: en ese caso, el orden de antes
        const qFut = pend.length <= 2 && pend.some((r) => r.plan > real);
        if (ult && real <= ult) return qFut ? `⛔ Hasta el ${corta(ult)} inclusive, y después mientras no hagas ${quien}, no abras ${x.nombre} (${x.motivo})${tr}.`
          : `⛔ Hasta el ${corta(ult)} inclusive, no abras ${x.nombre}; después, tampoco mientras no hagas ${quien} (${x.motivo})${tr}.`;
        return qFut ? `⛔ Mientras no hagas ${quien}, no abras ${x.nombre} (${x.motivo})${tr}.` : `⛔ No abras ${x.nombre} mientras no hagas ${quien} (${x.motivo})${tr}.`;
      }
      return ult && real <= ult ? `⛔ Hasta el ${corta(ult)} inclusive, no abras ${x.nombre} (${x.motivo})${tr}.` : '';
    }).filter(Boolean).join(' ');
  };
  /** v7.01l: veto de la App Banqueo de QX para un área el día real `real` → { area, sustituto, visto, motivo, repaso } o null */
  const vetoAppDe = (area, real) => {
    const ok = (v) => !v.hasta || real <= v.hasta;
    const v = APP.find((x) => x.area === area && ok(x)) || APP.find((x) => x.area === 'todas' && ok(x));
    if (!v) return null;
    return { area, sustituto: v.area === 'todas' ? v.sustituto.replace(/del área$/, `de ${area}`) : v.sustituto, visto: v.visto || null, motivo: v.motivo, repaso: !!(v.visto && real > v.visto), propia: v.area !== 'todas' };
  };
  // v7.02f (revisión 7): huella de lo que deciden las listas «sáltate» y los ⛔ (_qx_f2_retenidas.json + _runners_estado.json, por contenido): gen_encaps_manana.js
  //   la guarda en ENCAPS_MANANA_META.retenidasHuella y gen_encaps_guia.js avisa (✗, código 1) si cambió sin regenerar las mañanas
  const fE = path.join(ROOT, 'DATA', 'ENCAPS', '_runners_estado.json');
  //   (revisión 8: sin «cruzados» ni las claves «_…» (_doc, _meta): no cambian ninguna lista; un cruce sin gemelos ya no pide regenerar las mañanas)
  const util = (o, fuera = []) => JSON.stringify(Object.fromEntries(Object.entries(o || {}).filter(([k]) => !k.startsWith('_') && !fuera.includes(k))));
  let jE = ''; try { jE = util(JSON.parse(fs.readFileSync(fE, 'utf8'))); } catch (e) { jE = ''; }
  // v7.02g: + los «hasta_hecho» implícitos (un runner nuevo cambia lo que retiene sin cambiar _runners_estado.json) · sin ninguno, la huella de siempre
  const hhI = typeof EST.hhImplicitos === 'function' ? EST.hhImplicitos() : [];
  const huella = require('crypto').createHash('sha1').update(util(j, ['cruzados'])).update('\n').update(jE).update(hhI.length ? `\nhh:${hhI.join(',')}` : '').digest('hex').slice(0, 16);
  return { RET, SIN_AUD, RES, QXU, SUSP, YA, THEO, APP, DRL_N, qxRetDe, qxRetSolo, drlRetDe, yaVistosDe, reservaDrl, qxSuspendido, theoRetDe, vetoAppDe, sig, huella };
}
module.exports = { cargar, AREAS, RE_BANCO, huellaItems };
