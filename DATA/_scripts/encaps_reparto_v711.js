/**
 * encaps_reparto_v711.js — v7.11 (dom 27-dic-2026, orden de Joseph: «todo inicia el día 28… considera el 31, el 1 y el 2 libres… ajusta más los temas»)
 * CAPA DE DÍAS sobre lo que genera gen_encaps_manana.js (tras la capa _reparto_v709.json y antes de escribir encapsManana.ts):
 *   · las mañanas 5 a 9 se corren (dom 27 → lun 28 · lun 28 → mar 29 · mar 29 → mié 30 · mié 30 → dom 3-ene · jue 31 → lun 4-ene)
 *   · del mar 5 al dom 10-ene, el 07:30-09:15 lleva lo que quedó sin día (listas de abajo); desde el lun 11-ene no cambia nada
 *   · quedan 19 mañanas (el dom 27 y el jue 31-dic ya no tienen) → «mañana N/19»
 * v7.12 (lun 28-dic): la SP S4, la norma del día y el Theoesencial de SP no caben el lun 28 → mar 29 (07:30, 11:19 y 17:15) y dom 3-ene (13:15).
 * v7.13 (lun 28-dic, 10:42, orden de Joseph: «Estructúralo para iniciar a las 12:30 hoy»): además, el re-test, el Theoesencial de CI y el banqueo de SP pasan al mié 30 (05:18, 05:28 y 17:15).
 * v7.14 (lun 28-dic, 16:44, orden de Joseph: «el día 29 se comienza… modificar lo menos posible»): el lun 28 no se avanzó → mar 29: mini-sim 1/3 (04:15), pre-test 2/2 y vacunas (05:00), SP S1-S4 y su banqueo por la mañana, SP S5-S7 a las 13:30 · mié 30: banco III-5 (04:15), banco I-4 (14:15) y el banqueo de SP S4-S7 (17:15). Desde el dom 3-ene, nada.
 * v7.15 (mar 29-dic, 11:50, orden de Joseph: «reprograma a partir de la 1 el día de hoy»): la mañana del mar 29 no se hizo. SP S1-S8 en texto ese día (13:45 y 17:15), pre-test 2/2 y
 *   vacunas a las 16:15 · mié 30: banco IV-1 (04:15) y CI S1 (05:10) · dom 3-ene: re-test y control 3a (07:20), banco III-5 (07:35, antes de leer Ética) y banco V-2 + V-6 + 5 de ET (09:45).
 * Aborta si un paso de origen no está, si una franja no suma o si queda un texto con un día que ya no existe. Sin enlaces privados (repo público).
 */
const clon = (x) => JSON.parse(JSON.stringify(x));
const DE = 19;
/** número viejo (de 21) → número nuevo (de 19) */
const N_NUEVO = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 13: 11, 14: 12, 15: 13, 16: 14, 17: 15, 18: 16, 19: 17, 20: 18, 21: 19 };
const N_DIA = { '2026-12-28': 5, '2026-12-29': 6, '2026-12-30': 7, '2027-01-03': 8, '2027-01-04': 9, '2027-01-05': 10, '2027-01-06': 11, '2027-01-07': 12, '2027-01-08': 13, '2027-01-10': 14, '2027-01-11': 15, '2027-01-12': 16, '2027-01-13': 17, '2027-01-14': 18, '2027-01-15': 19 };
const LIBRES = ['2026-12-27', '2026-12-31'];
const PIZ = 'Pizarra tapada entera hasta que termine el mini-sim 3/3 del vie 8-ene (16:15-17:15).';
const PAG = 'Páginas y enlaces exactos, en la página del día (su enlace, en el evento del Calendar).';
const TEO = '07:30–09:15', POST = '09:15–09:30', PAUSA = '09:30–09:45', BQ = '09:45–10:45', COR = '10:45–11:40', TAR = '11:40–12:00', ARR = '07:15–07:30';

function aplicaV711(cx) {
  const { GM, GT, GC, GA, GD, GDT, DOM, M, META, DOM_PLAN, ANEXO_N, AVISOS_THEO, avisoTheo, realDe, MC, G, aborta, L99 } = cx;
  const S = clon({ GM, GT, GC, GA, GD, DOM, M }), campus = L99;
  const sinTheo = (t) => { let r = String(t || ''); for (const a of AVISOS_THEO) r = r.split(`${a} `).join('').split(a).join(''); return r.trim(); };
  /** una franja de un día tal como estaba */
  const fr = (d, f) => { const g = (S.GM[d] || []).find((x) => x.franja === f); if (!g) aborta(`v7.11: el ${d} no tenía la franja ${f}`); return clon(g); };
  /** un paso de un día tal como estaba (por el comienzo de su «qué»), sin el aviso ⛔ de su día viejo */
  const paso = (fam, d, ini, cambios = {}) => {
    const gs = fam === 'GM' ? S.GM[d] : [S[fam][d]]; let p = null;
    for (const g of gs || []) p = p || (g && g.pasos.find((x) => x.que.startsWith(ini)));
    if (!p) aborta(`v7.11: el ${d} (${fam}) no tenía un paso que empiece por «${ini}»`);
    const q = clon(p); q.como = sinTheo(q.como);
    for (const [k, v] of Object.entries(cambios)) q[k] = typeof v === 'function' ? v(q[k]) : v;
    return q;
  };
  const nuevo = (min, que, como, enlace) => ({ min, que, como, ...(enlace ? { enlace } : {}) });
  const cam = (de, a) => (t) => { if (!String(t).includes(de)) aborta(`v7.11: «${String(t).slice(0, 90)}…» ya no dice «${de}»`); return String(t).split(de).join(a); };
  const tit = (d, t) => `ENCAPS · mañana ${N_DIA[d]}/${DE} · ${t}`;
  const arranque = (d, t8, t7, aviso, como8) => {
    const g = fr('2026-12-28', ARR); g.titulo = tit(d, 'ARRANQUE EN FRÍO'); g.aviso = aviso;
    g.pasos[0].que = t8; if (como8) g.pasos[0].como = como8; g.pasos[1].que = t7; return g;
  };
  /** cambia el título del día viejo por el del nuevo, sin tocar el resto */
  const re = (d, g) => { if (g.titulo !== 'Pausa') g.titulo = g.titulo.replace(/^ENCAPS · mañana \d+\/21 · /, `ENCAPS · mañana ${N_DIA[d]}/${DE} · `); for (const p of g.pasos) p.como = sinTheo(p.como); return g; };
  const de = (d, v, fs) => fs.map((f) => re(d, fr(v, f)));
  const M0 = (d, v, c) => { const m = clon(S.M[v]); for (const k of ['domingoPlan', 'domingoPlanHoras', 'diaExtra']) delete m[k]; return { ...m, fecha: d, n: N_DIA[d], de: DE, ...c }; };
  const T = (item, area, min, modo = 'texto', codigos) => ({ item, area, duracion: `${min}′`, modo, min, ...(codigos ? { codigos } : {}) });

  for (const f of LIBRES) for (const fam of [GM, GT, GC, GA, GD, M, ANEXO_N]) delete fam[f];
  delete DOM['2026-12-27'];

  // ── lun 28-dic · 5/19 (era la del dom 27) · v7.14: no se hizo ────────────────────────────────────────────────────────────────────────────
  {
    const d = '2026-12-28', v = '2026-12-27';
    const NO = 'El lun 28-dic no se avanzó: hoy, nada. Todo empieza el mar 29-dic a las 04:15 y está en su página del día.';
    const pasa = (g, titulo, que) => { g.titulo = titulo; g.aviso = NO; g.pasos = [nuevo(g.totalMin, que, NO)]; g.recursos = []; g.hecho = 'nada que hacer hoy'; delete g.planB; return g; };
    const t = fr(v, TEO), b = fr(v, BQ), c = fr(v, COR), a = fr(v, TAR), ar = fr('2026-12-28', ARR);
    GM[d] = [pasa(ar, tit(d, 'SIN SESIÓN → mar 29-dic'), 'Arranque en frío: el mar 29-dic, a las 07:15'), pasa(t, tit(d, 'TEORÍA · SP S1-S3 → mar 29-dic, 07:20'), 'SP S1, SP S2 y SP S3: el mar 29-dic, a las 07:20'),
      pasa(fr(v, POST), tit(d, 'POST-TEST de Theomed · SP S1-S3 → mar 29-dic'), 'Post-tests de SP S1 a S3: el mar 29-dic, a las 09:15'), fr(v, PAUSA), pasa(b, tit(d, 'BANQUEO 30Q SP → mar 29-dic, 09:45'), 'Banqueo 30Q de SP: el mar 29-dic, a las 09:45'),
      pasa(c, tit(d, 'CORRECCIÓN → mar 29-dic, 10:45'), 'Corrección y norma del día: el mar 29-dic, a las 10:45'), pasa(a, tit(d, 'TARJETAS → mar 29-dic, 11:40'), 'Tarjetas y registro: el mar 29-dic, a las 11:40')];
    M[d] = M0(d, v, { teoria: [{ ...clon(S.M[v].teoria[0]), item: 'SP S1-S3 → mar 29-dic', duracion: '2 h 15' }], extra: NO, resumen: 'Sin sesión: SP S1-S3 y su banqueo → mar 29-dic', norma: null, pendiente18: [] });
    GT[d] = pasa(clon(S.GT['2026-12-28']), 'ENCAPS · PRE-TEST 2/2 + EVAL DE VACUNAS → mar 29-dic, 05:00', 'Pre-test 2/2 y eval de vacunas: el mar 29-dic, a las 05:00');
    GA[d] = pasa(GA[d], 'ANKI · hoy no', 'Anki: el mié 30-dic, a las 05:00');
  }
  // ── mar 29-dic · 6/19 (v7.15: la mañana no se hizo; el día empieza a las 13:00) ─────────────────────────────────────────────────────────
  {
    const d = '2026-12-29', v = '2026-12-28', v27 = '2026-12-27';
    const NO = 'La mañana del mar 29-dic no se hizo: hoy empieza todo a las 13:00 y está en la página del día.';
    const pasa = (g, titulo, que) => { g.titulo = titulo; g.aviso = NO; g.pasos = [nuevo(g.totalMin, que, NO)]; g.recursos = []; g.hecho = 'nada que hacer en esta franja'; delete g.planB; return g; };
    GM[d] = [pasa(fr(v, ARR), tit(d, 'SIN MAÑANA → hoy, 13:00'), 'Arranque en frío: el mié 30-dic, a las 07:15'), pasa(fr(v27, TEO), tit(d, 'TEORÍA · SP S1-S7 en texto → hoy, 13:45'), 'SP S1 a S7 en texto: hoy, a las 13:45 (la SP S8, a las 17:15)'),
      pasa(fr(v27, POST), tit(d, 'POST-TEST de Theomed · SP S1-S7 → hoy, 17:27'), 'Post-tests de SP S1 a S7: hoy, a las 17:27'), fr(v, PAUSA), pasa(fr(v27, BQ), tit(d, 'BANQUEO 30Q SP → mié 30-dic, 17:15'), 'Banqueo 30Q de SP: el mié 30-dic, a las 17:15'),
      pasa(fr(v27, COR), tit(d, 'NORMA DEL DÍA (Directiva 046) → hoy, 17:05'), 'Directiva 046: hoy, a las 17:05'), pasa(fr(v27, TAR), tit(d, 'TARJETAS → mié 30-dic, 11:40'), 'Tarjetas y registro: el mié 30-dic, a las 11:40')];
    const x = '13:00 mini-sim 1/3 · 13:45 SP S1 a S7 en texto · 16:15 5 fallos del mini-sim, pre-test 2/2, eval de vacunas y Directiva 046 · 17:15 SP S8 en texto y post-tests de SP. El Theoesencial de SP, p. 3-24, va dentro.';
    M[d] = M0(d, v, { teoria: [{ ...clon(S.M[v].teoria[0]), item: 'SP S1-S8 en texto (13:45 y 17:15)', duracion: '1 h 36', codigos: [...new Set([...S.M[v27].teoria[0].codigos, ...S.M[v].teoria[0].codigos])] }], extra: x, resumen: 'Desde las 13:00: mini-sim 1/3 · SP S1-S8 en texto · pre-test 2/2 y vacunas', norma: null, pendiente18: [] });
    const ga = clon(S.GA[d]); ga.titulo = 'ANKI · hoy no: van los tests'; ga.pasos = [nuevo(ga.totalMin, 'Hoy no hay repasos', 'El ajuste del preset «APEX USMLE», a las 17:57 (3′). Los repasos, el mié 30-dic a las 05:00.')]; ga.hecho = 'nada que repasar hoy'; ga.aviso = 'El mié 30-dic, los repasos a las 05:00.'; GA[d] = ga;
    delete GC[d]; delete ANEXO_N[d]; // sin cifras ese día: las filas vuelven en los pasos siguientes
  }
  // ── mié 30-dic · 7/19 (era la del mar 29) ────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2026-12-30', v = '2026-12-29';
    const x = 'GES S1-S2 y S5-S7 en texto, el PDF del MCI y la 1.ª parte de la CI S6; a las 10:45, la guía CEPLAN. 04:15 banco IV-1 · 05:10 CI S1 y Theoesencial de CI · 13:00 CI S2 y su control · 14:15 banco I-4 · 16:15 eval y banco II-4 · 17:15 banqueo 30Q de SP (S1-S7) · 18:00 CI S3 y CI S4.';
    const t = re(d, fr(v, TEO));
    t.pasos = [paso('GM', v, 'GES S1 y S2', { como: cam('banco V-2 de mañana', 'banco V-2 del dom 3-ene') }), paso('GM', v, 'GES S5'), paso('GM', v, 'GES S6'), paso('GM', v, 'GES S7'), paso('GM', v, 'Modelo de Cuidado Integral'),
      paso('GM', v, 'CI S6', { que: cam('mié 6-ene', 'mar 5-ene') })];
    const c = re(d, fr(v, COR)); c.pasos = [paso('GM', v, 'Cada fallo'), paso('GM', v, 'Guía de planeamiento', { como: cam('banco V-2 de mañana', 'próximo banco V-2') })];
    const pt = re(d, fr(v, POST)); pt.pasos[0].como = `${pt.pasos[0].como} Si te sobra tiempo al final, el de la SP S8, que viste ayer a las 17:15.`;
    GM[d] = [arranque(d, 'Las tarjetas de los tests del mar 29-dic, de memoria', 'Reglas de los errores de ayer y del banco IV-1, sin mirar', `${PIZ} Del jue 31-dic al sáb 2-ene, libre. ${x}`), t, pt, ...de(d, v, [PAUSA, BQ]), c, re(d, fr(v, TAR))];
    M[d] = M0(d, v, { extra: x });
    const g = clon(S.GT[d]); g.titulo = 'ENCAPS · CUIDADO INTEGRAL S3 Y S4 EN TEXTO';
    g.pasos = [
      nuevo(22, 'CI S3 · en texto: adolescente, joven y salud mental → 22′', `Una pasada activa; notas solo en forma de pregunta. ${PAG}`, campus),
      nuevo(20, 'CI S4 · en texto: adulto, adulto mayor, diabetes e hipertensión → 20′', `Una pasada activa; notas solo en forma de pregunta. ${PAG}`, campus),
      nuevo(3, 'Cierre', 'Lo que no te salga, al chat ENCAPS: la tarjeta la hace él.'),
    ];
    g.hecho = 'los dos textos leídos'; g.aviso = 'Las tarjetas que hagas hoy → el Anki del lun 4-ene (05:10): el jue 31, el 1 y el 2-ene son libres. La pizarra sigue tapada.';
    GT[d] = g;
    const ga = clon(S.GA[d]); ga.franja = '05:05–05:10'; ga.totalMin = 5; ga.titulo = 'ANKI · repasos ENCAPS 5′ (después del USMLE, 5′ como mucho)';
    ga.pasos = [nuevo(2, 'ENCAPS::Cifras · vencidas', 'Responde en voz alta antes de girar. FSRS: Good / Again, nunca Hard ni Easy.'), nuevo(3, 'APEX::ENCAPS · vencidas → las nuevas del mar 29-dic', 'Las que no quepan esperan en la cola del mazo: el lun 4-ene a las 05:00.')];
    ga.hecho = 'las vencidas de ENCAPS::Cifras y APEX::ENCAPS, hasta las 05:10'; ga.aviso = 'A las 05:10, la CI S1 en texto; a las 05:28, el Theoesencial de CI, p. 71-78 y 83-88: van en la página del día.';
    GA[d] = ga;
  }
  // ── dom 3-ene · 8/19 (era la del mié 30) ─────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2027-01-03', v = '2026-12-30';
    const x = 'DOMINGO DE PLAN: 04:15 mini-sim 2/3 y CI S7 · 07:15 re-test, control 3a, banco III-5 y ET S1-S3 · 09:45 banco V-2, telesalud y 5 de Ética · 12:30 banco II-8.';
    const c = re(d, fr(v, COR)); c.pasos = [paso('GM', v, 'Cada fallo'), paso('GM', v, 'Norma del día: Directiva 261', { como: cam('banco III-5 del sáb 26-dic', 'banco III-5 de esta mañana') })];
    const t = re(d, fr(v, TEO)); t.planB = String(t.planB || '').replace('; el ENCAPS del dom 3-ene va lleno y a hora fija', '; el ENCAPS del dom 10-ene va lleno y a hora fija');
    const ar = arranque(d, 'Reglas de los errores del último día ENCAPS, mié 30-dic, sin mirar', '', `${PIZ} ${x}`, 'El jue 31, el vie 1 y el sáb 2 fueron libres. El chat ENCAPS te dice el error (en la página del día); tú dices la regla.');
    ar.franja = '07:15–07:35'; ar.totalMin = 20; ar.pasos = [{ ...ar.pasos[0], min: 5 }, nuevo(8, 'RE-TEST de la primera eval · 5 preguntas', 'A 72 s, con tu seguridad. No cuentan en el % ciego. El test está en la página del día.'), nuevo(7, 'CONTROL 3a · CI S1 · 7 preguntas cerradas', 'De la CI S1 que leíste el mié 30-dic. El test está en la página del día; el solucionario sale al final.')];
    ar.hecho = 'las reglas dichas en voz alta y los dos tests cortos terminados';
    t.franja = '07:35–09:15'; t.totalMin = 100; t.titulo = tit(d, 'BANCO III-5 + TEORÍA · ET S1-S3');
    t.pasos = [nuevo(30, 'BANCO III-5 · pertinencia cultural y tuberculosis · 25 preguntas a ciegas (banco_2026-12-23) → 30′, a 72 s/Q', 'Va ANTES de leer Ética: es lo que mide. 21 reales (5 son re-test) y 4 de DR LOPEZ. Con tu seguridad en cada una. El test está en la página del día; se guarda solo.', { t: 'Plan B · Banco III-5', url: 'https://joseph-md-app.vercel.app/encaps/bp/banco_2026-12-23.html' }),
      nuevo(22, 'Corrección del banco: cada fallo y cada dudosa → 22′', 'Primero los fallos que marcaste «segura». Cada uno, con su regla de una línea, al chat ENCAPS.'),
      paso('GM', v, 'ET S1'), paso('GM', v, 'ET S2'), paso('GM', v, 'ET S3')];
    t.hecho = 'el banco III-5 terminado y corregido, y ET S1-S3 leídas'; delete t.aviso;
    const bq = re(d, fr(v, BQ)); bq.titulo = tit(d, 'BANCO V-2 + TELESALUD + 5 DE ÉTICA');
    bq.pasos = [paso('GM', v, 'BANCO V-2'), paso('GM', v, 'V-6'), nuevo(6, 'ÉTICA · 5 preguntas de DR LOPEZ', 'De lo que acabas de leer, a 72 s. El test está en la página del día.'),
      nuevo(14, 'Theoesencial de CI, p. 113-114, 118-124 y 134-135 → 11′ + 3′ para tus dudosas', `Leishmaniasis, malaria, Carrión y sarampión: di en voz alta con qué se confirma cada una y cuándo se notifica. ${PAG}`, campus)];
    bq.hecho = 'los tres tests terminados y las páginas leídas'; bq.recursos = []; delete bq.planB; delete bq.aviso;
    c.titulo = tit(d, 'CORRECCIÓN Y REGLAS + NORMA'); c.pasos[0].que = c.pasos[0].que.replace('de las 30-40Q de hoy', 'del banco V-2, de telesalud y de Ética');
    GM[d] = [ar, t, ...de(d, v, [POST, PAUSA]), bq, c, re(d, fr(d, TAR))];
    M[d] = M0(d, v, { extra: x, domingoPlan: `v7.15: la mañana 8/${DE} (banco III-5 + ET S1-S3 + banco V-2) va este domingo, 07:15-12:00, en orden.`, domingoPlanHoras: clon(S.M[d].domingoPlanHoras), resumen: 'Banco III-5 + ET S1-S3 · banco V-2 + telesalud + 5 de Ética' });
    const g = clon(S.GT[d]); g.titulo = 'ENCAPS · BANCO II-8 · paquete ENT y tamizaje (HEARTS) + cola larga II-7';
    g.pasos = [
      nuevo(2, 'ARRANQUE', 'Móvil en silencio y nada de material abierto.'),
      nuevo(24, '20 PREGUNTAS a ciegas en un solo test (72 s cada una)', '15-16 de II-8 y 4-5 de II-7 (valoración del adulto mayor), con tu seguridad. El test está en la página del día (su enlace, en el evento del Calendar).'),
      nuevo(11, 'CORRECCIÓN', 'Cada fallo y cada dudosa, con su regla de una línea.'),
      nuevo(3, 'REGISTRO Y TARJETAS', 'Los hace el chat ENCAPS. Si fallaste 2 o más de II-8, te deja la página exacta que tienes que leer.'),
    ];
    g.franja = '12:30–13:10'; g.totalMin = 40;
    g.hecho = '20Q respondidas con su seguridad y los fallos con su regla'; g.aviso = 'Va siempre después del mini-sim 2/3 (04:15). La pizarra sigue tapada.';
    GT[d] = g;
    const q = clon(S.GD[d]), tema = 'MINI-SIM 2/3 + CI S7 en texto';
    q.franja = '04:15–05:42'; q.totalMin = 87; q.titulo = `ENCAPS · DOMINGO a hora fija · ${tema} (NO opcional)`;
    q.pasos = [
      nuevo(30, 'MINI-SIM 2/3 · 25 preguntas reales a ciegas', 'A 72 s, sin pausa, con tu seguridad en cada una. El test está en la página del día (su enlace, en el evento del Calendar); se guarda solo.', { t: 'Plan B · Mini-sim', url: 'https://joseph-md-app.vercel.app/encaps/bp/minisim_2026-12-31.html' }),
      nuevo(28, 'CORRECCIÓN del mini-sim', 'Primero los fallos que marcaste «segura»; después, las dudosas. Cada uno, con su regla de una línea.'),
      nuevo(2, 'De pie, agua', 'Sin pantalla.'),
      paso('GM', '2026-12-28', 'CI S7', { como: (t2) => t2.replace(/^En el sitio de la grabación de la SP 1\/11 \([^)]*\)\. /, '') }),
    ];
    q.hecho = 'el mini-sim 2/3 terminado y corregido, y la CI S7 leída'; q.aviso = `${PIZ} A hora fija y NO opcional. Si vas tarde, el mini-sim va primero y entero; la CI S7 pasa al mar 5-ene. Hoy no hay simulacro opcional.`; delete q.planB;
    GD[d] = q;
    DOM[d] = { ...clon(S.DOM[d]), nombre: `ENCAPS · domingo 04:15-05:42 (a hora fija): ${tema} (NO opcional)`, hora: '04:15–05:42', min: 87, sub: 'a hora fija · 87′ NO opcionales · hoy sin simulacro', etiqueta: 'ENCAPS · domingo a hora fija (87′ NO opcionales)', tema, fija: ['04:15', '05:42'], ppt: ['MINI-SIM 2/3', 'CI S7 en texto'], pptAviso: 'salvo sus primeros pasos (87′): el mini-sim 2/3 con su corrección (58′) y la CI S7 en texto (27′)' };
  }
  // ── lun 4-ene · 9/19 (era la del jue 31) ─────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2027-01-04', v = '2026-12-31';
    const x = 'INV S1-S3 a 2×. El Theoesencial de INV que no cabe (p. 28-48) → dom 10-ene 04:15. De la INV 1/4 y la 2/4, solo el PPT (mar 5 y jue 7-ene, 18:00). Hoy a las 18:00: CI S5 y el PPT de la CI 1/8 y la 2/8.';
    const t = re(d, fr(v, TEO)); t.planB = String(t.planB || '').replace('el ENCAPS del dom 3-ene va lleno', 'el ENCAPS del dom 10-ene va lleno');
    t.pasos = [paso('GM', v, 'INV S1'), paso('GM', v, 'INV S2'), paso('GM', v, 'INV S3'), paso('GM', v, 'Theoesencial de Investigación', { como: cam('dom 3-ene (04:15)', 'dom 10-ene (04:15)') })];
    GM[d] = [arranque(d, 'Las tarjetas de las 11:40 del dom 3-ene, de memoria', 'Reglas de los errores de ayer, sin mirar', `${PIZ} ${x}`), t, ...de(d, v, [POST, PAUSA, BQ, COR, TAR])];
    const m = M0(d, v, { extra: x }); for (const y of m.teoria) if (y.resto_a) y.resto_a = 'dom 10-ene (04:15)'; M[d] = m;
    const g = clon(S.GT[d]); g.titulo = 'ENCAPS · CI S5 EN TEXTO + PPT DE LA CI 1/8 Y LA 2/8';
    g.pasos = [
      nuevo(18, 'CI S5 · en texto → 18′', `Una pasada activa; notas solo en forma de pregunta. ${PAG}`, campus),
      nuevo(10, 'PPT de CI 1/8 (sáb 7-nov, en diferido)', 'Títulos y diapositivas de concepto; sin la grabación. Notas SOLO en forma de pregunta. Ruta: Campus › curso 99 › bloque Cuidado Integral › Sesiones sincrónicas.', campus),
      nuevo(10, 'PPT de CI 2/8 (sáb 14-nov, en diferido)', 'Igual: títulos y diapositivas de concepto; sin la grabación. Ruta: Campus › curso 99 › bloque Cuidado Integral › Sesiones sincrónicas.', campus),
      nuevo(7, 'Flashcards APEX::ENCAPS · vencidas → nuevas, hasta 7′', 'Primero las tuyas de hoy. Las que no quepan → el Anki del mar 5-ene (05:10).'),
    ];
    g.hecho = 'la CI S5 leída, los 2 PPT vistos y las flashcards del día hechas'; g.aviso = 'Hoy no hay cifras a esta hora: las siguientes, mañana a las 18:00. 20 flashcards nuevas → dom 17-ene (su ENCAPS, 17′). La pizarra sigue tapada.';
    GT[d] = g;
    GA[d].pasos[0].que = 'ENCAPS::Cifras · vencidas (y las ★ del dom 3-ene)';
    GA[d].pasos[1].que = 'APEX::ENCAPS · vencidas → las nuevas del mié 30-dic y del dom 3-ene, hasta 25′';
    GA[d].pasos[1].como = cam('las tuyas del jue 31-dic', 'las tuyas del mié 30-dic y del dom 3-ene')(GA[d].pasos[1].como);
  }
  // ── mar 5-ene · 10/19 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2027-01-05', n4 = '2027-01-04', j = '2026-12-24', w = '2027-01-06';
    const x = 'Normas de Cuidado Integral (vacunas 28′, anemia 21′, CRED 11′), la CI S8 y el final de la CI S6: hoy se cierra la teoría asíncrona de Cuidado Integral. A las 18:00, el PPT de la INV 1/4.';
    const t = re(d, fr(d, TEO)); t.titulo = tit(d, 'TEORÍA · Normas de CI: vacunas, anemia y CRED + CI S8 + CI S6, 2.ª parte');
    t.pasos = [paso('GM', n4, 'NTS 246-2026'), paso('GM', n4, 'NTS 213'), paso('GM', n4, 'Libreta CRED'), paso('GM', j, 'CI S8'), paso('GM', w, 'CI S6 · en texto, 2.ª parte')];
    t.hecho = 'las tres normas leídas por sus tablas, la CI S8 leída y la CI S6 terminada';
    const p = re(d, fr(j, POST)); p.planB = fr(j, POST).planB;
    const c = re(d, fr(d, COR)); c.pasos = [paso('GM', j, 'Cada fallo'), paso('GM', d, 'Verificación en la norma de cada regla nueva')];
    GM[d] = [arranque(d, 'Las tarjetas de las 11:40 del lun 4-ene, de memoria', 'Reglas de los errores de ayer, sin mirar', `${PIZ} ${x}`), t, p, fr(d, PAUSA), re(d, fr(j, BQ)), c, re(d, fr(d, TAR))];
    M[d] = M0(d, d, { extra: x, resumen: 'Normas de CI (vacunas, anemia, CRED) + CI S8 + CI S6, 2.ª parte · banqueo 30Q CI', banqueo: { area: 'CI', n: 30 }, norma: null, pendiente18: [],
      teoria: [T('Normas de Cuidado Integral: vacunas, anemia y CRED', 'CI', 60), T('CI S8 (en texto)', 'CI', 35, 'texto', ['I-4', 'II-10', 'II-13']), T('CI S6 (en texto, 2.ª parte)', 'CI', 10)] });
    piz(d, paso('GD', '2027-01-03', 'PPT de INV 1/4', { que: 'PPT de INV 1/4 (lun 9-nov, en diferido)', como: (q) => sinPie(q) }));
  }
  // ── mié 6-ene · 11/19 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2027-01-06', v = '2027-01-05';
    const x = 'GES S3-S4 en texto, los post-tests de GES S1-S4 y de la CI S5, y la INV 3/4.';
    const t = re(d, fr(v, TEO));
    GM[d] = [arranque(d, 'Las tarjetas de las 11:40 del mar 5-ene, de memoria', 'Reglas de los errores de ayer, sin mirar', `${PIZ} ${x}`), t, re(d, fr(v, POST)), ...de(d, d, [PAUSA, BQ, COR, TAR])];
    M[d] = M0(d, d, { extra: x, teoria: clon(S.M[v].teoria), resumen: 'GES S3-S4 + post-tests de GES S1-S4 y CI S5 + INV 3/4 · banqueo 40Q SP (I-3) + INV' });
  }
  // ── jue 7-ene · 12/19 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2027-01-07', D3 = '2027-01-03';
    const x = 'SP 3/11, las normas de ET e INV (consentimiento y ética de la investigación) y el PPT de la ET 1/3. A las 18:00, el PPT de la INV 2/4.';
    const t = re(d, fr(d, TEO)); t.titulo = tit(d, 'TEORÍA · SP 3/11 + normas de ET e INV + PPT de la ET 1/3');
    t.pasos = [paso('GM', d, 'SP 3/11'),
      paso('GM', D3, 'Normas de la semana (ET e INV)', { min: 44, que: 'Normas de la semana (ET e INV): consentimiento y ética de la investigación → 44′ = hasta 22 p a 2′/p', como: (q) => cam('Consentimiento y ética de la investigación, primero: lectura de VERIFICACIÓN acotada, hasta ≈10 p de cada una', 'Lectura de VERIFICACIÓN acotada, hasta ≈11 p de cada una')(cam('Lo no leído → DEEP PRIME 09:00: interculturalidad mié 20-ene (III-5). ', 'La interculturalidad no va hoy: mié 20-ene (III-5, DEEP PRIME 09:00). ')(q)) }),
      nuevo(15, 'PPT de ET 1/3 (vie 6-nov, en diferido) → 15′', 'Títulos y diapositivas de concepto; sin la grabación. Notas SOLO en forma de pregunta. Ruta: Campus › curso 99 › bloque Ética e Interculturalidad › Sesiones sincrónicas.', campus)];
    t.hecho = 'la SP 3/11 vista en los tramos que el PPT no explica, las dos normas leídas y el PPT de la ET 1/3 visto';
    GM[d] = [arranque(d, 'Las tarjetas de las 11:40 del mié 6-ene, de memoria', 'Reglas de los errores de ayer, sin mirar', `${PIZ} ${x}`), t, ...de(d, d, [POST, PAUSA, BQ, COR, TAR])];
    M[d] = M0(d, d, { extra: x, resumen: 'SP 3/11 + normas de ET e INV + PPT de la ET 1/3 · banqueo 40Q SP',
      teoria: [clon(S.M[d].teoria[1]), T('Normas de ET e INV: consentimiento y ética de la investigación', 'ET', 44), T('PPT de la ET 1/3 (vie 6-nov)', 'ET', 15)] });
    piz(d, paso('GD', D3, 'PPT de INV 2/4', { que: 'PPT de INV 2/4 (lun 16-nov, en diferido)', como: (q) => sinPie(q) }));
  }
  // ── vie 8-ene · 13/19 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2027-01-08';
    const x = 'GES 5/6, INV 4/4 y el PPT de la ET 2/3. La teoría de INV termina aquí. De la GES 1/6 y la 2/6, solo el PPT (dom 10-ene). GES 3/6 y GES 4/6 → dom 17-ene.';
    const t = re(d, fr(d, TEO)); t.titulo = tit(d, 'TEORÍA · GES 5/6 + INV 4/4 + PPT de la ET 2/3');
    t.pasos = [paso('GM', d, 'GES 5/6'), paso('GM', '2027-01-06', 'INV 4/4'),
      nuevo(15, 'PPT de ET 2/3 (sáb 21-nov, en diferido) → 15′', 'Títulos y diapositivas de concepto; sin la grabación. Notas SOLO en forma de pregunta. Ruta: Campus › curso 99 › bloque Ética e Interculturalidad › Sesiones sincrónicas.', campus)];
    const p = re(d, fr(d, POST)); p.titulo = tit(d, 'POST-TEST de Theomed · INV 4/4'); p.pasos[0].que = 'Post-test de INV 4/4 · 15′ = hasta 12 preguntas a 72 s/Q (la GES 5/6 no tiene post-test en el campus)';
    GM[d] = [arranque(d, 'Las tarjetas de las 11:40 del jue 7-ene, de memoria', 'Reglas de los errores de ayer, sin mirar', `${PIZ} ${x}`), t, p, ...de(d, d, [PAUSA, BQ, COR, TAR])];
    M[d] = M0(d, d, { extra: x, resumen: 'GES 5/6 + INV 4/4 + PPT de la ET 2/3 · banqueo 40Q GES',
      teoria: [clon(S.M[d].teoria[0]), clon(S.M['2027-01-06'].teoria[0]), T('PPT de la ET 2/3 (sáb 21-nov)', 'ET', 15)] });
  }
  // ── dom 10-ene · 14/19 ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  {
    const d = '2027-01-10', j = '2027-01-07';
    const x = 'DOMINGO DE PLAN: 04:15 PPT de la SP 2/11, Theoesencial de INV y tarjetas · 07:15 SP 4/11, los post-tests de la CI S1, S2 y S4 y el PPT de la GES 1/6 · 12:30 flashcards, cifras y el PPT de la GES 2/6.';
    // la grabación publicada de la SP 4/11 es la del lun 14-dic (la del vie 11-dic no está en el campus)
    const SP4 = (z) => z.replace('vie 11-dic', 'lun 14-dic');
    const PZ = S.GM[d][0].aviso.split(' DOMINGO DE PLAN:')[0], piz10 = /^Pizarra/.test(PZ) ? `${PZ} ` : '';
    const t = re(d, fr(d, TEO)); t.titulo = tit(d, 'TEORÍA · SP 4/11 + post-tests de CI S1, S2 y S4 + PPT de la GES 1/6');
    t.pasos = [paso('GM', d, 'SP 4/11', { que: SP4(S.GM[d].flatMap((g) => g.pasos).find((q) => q.que.startsWith('SP 4/11')).que) }), paso('GM', j, 'Post-test de CI S1'), paso('GM', j, 'Post-test de CI S2'), paso('GM', j, 'Post-test de CI S4'),
      nuevo(10, 'PPT de GES 1/6 (mié 18-nov, en diferido) → 10′', 'Títulos y diapositivas de concepto; sin la grabación. Ruta: Campus › curso 99 › bloque Gestión › Sesiones sincrónicas.', campus)];
    t.hecho = 'la SP 4/11 vista en los tramos que el PPT no explica, los 3 post-tests hechos a ciegas y el PPT de la GES 1/6 visto';
    const a = re(d, fr(d, ARR)); a.titulo = tit(d, 'ARRANQUE EN FRÍO'); a.aviso = `${piz10}${x}`;
    GM[d] = [a, t, ...de(d, d, [POST, PAUSA, BQ, COR, TAR])];
    M[d] = M0(d, d, { extra: x, resumen: 'SP 4/11 + post-tests de CI S1, S2 y S4 + PPT de la GES 1/6 · banqueo 40Q SP',
      teoria: [{ ...clon(S.M[d].teoria[1]), item: SP4(S.M[d].teoria[1].item) }, T('Post-tests de CI S1, S2 y S4', 'CI', 49, 'activo'), T('PPT de la GES 1/6 (mié 18-nov)', 'GES', 10)],
      domingoPlan: `v7.03: la mañana 14/${DE} (SP 4/11 + post-tests de CI) va este domingo, 07:15-12:00, en orden.`, domingoPlanHoras: clon(S.M[d].domingoPlanHoras) });
    piz(d, nuevo(10, 'PPT de GES 2/6 (vie 20-nov, en diferido)', 'Títulos y diapositivas de concepto; sin la grabación. Las diapositivas están en el curso 116 › banqueos generales · viernes. Las 18 a 23 son preguntas: sáltalas.', campus));
    const q = clon(S.GD[d]), ppt = ['PPT SP 2/11', 'Theoesencial INV', 'flashcards'], tema = ppt.join(' + ');
    q.titulo = `ENCAPS · DOMINGO a hora fija · ${tema} (NO opcional)`;
    q.pasos = [paso('GD', d, 'PPT de SP 2/11'),
      paso('GD', '2027-01-03', 'Theoesencial de Investigación', { que: cam('jue 31-dic', 'lun 4-ene'), como: (y) => cam('Va al bloque de las 04:15 del dom 3-ene.', '')(cam('No cupo en la mañana 9/21 (jue 31-dic)', 'No cupo el lun 4-ene')(y)).trim() }),
      paso('GD', d, 'Flashcards APEX::ENCAPS + ENCAPS::Cifras · 20 nuevas', { min: 21, que: 'Flashcards APEX::ENCAPS + ENCAPS::Cifras · 25 nuevas (las que esperan de esta semana) → 21′ · NO opcional' })];
    q.hecho = `los 52′ hechos (${tema})`;
    q.aviso = `${piz10}A hora fija y NO opcional (52′): el PPT de la SP 2/11 (10′), diferido de la clase del lun 23-nov · las p. 28-48 del Theoesencial de INV (21′), que no cupieron el lun 4-ene · 25 flashcards nuevas (21′). Hoy no hay simulacro opcional.`;
    GD[d] = q;
    DOM[d] = { ...clon(S.DOM[d]), nombre: `ENCAPS · domingo 04:15-05:07 (a hora fija): ${tema} (NO opcional)`, tema, ppt, pptAviso: 'salvo sus primeros pasos (52′): el PPT de la SP 2/11 (10′) · las p. 28-48 del Theoesencial de INV (21′) · 25 flashcards nuevas (21′)' };
  }
  function sinPie(q) { return q.replace(' La grabación (sus tramos útiles) va aparte, con su fecha.', ' Sin la grabación.').replace(' Aunque hoy descanses del simulacro, este PPT sí: es el diferido de su clase en vivo.', ''); }
  /** el paso «Pizarra: HOY NO» de las 18:00 (10′ libres) → otro paso de 10′ */
  function piz(d, p) {
    const g = clon(S.GT[d]), k = g.pasos.findIndex((y) => y.que.startsWith('Pizarra: HOY NO')); if (k < 0 || g.pasos[k].min !== p.min) aborta(`v7.11: las 18:00 del ${d} no tenían «Pizarra: HOY NO» de ${p.min}′`);
    g.pasos[k] = p; g.aviso = `${g.aviso ? `${g.aviso} ` : ''}La pizarra sigue tapada: su hueco lo usa el PPT.`; GT[d] = g;
  }

  for (const d of ['2026-12-28', '2026-12-29', '2026-12-30']) for (const g of GM[d]) for (const p of g.pasos) p.como = String(p.como || '').replace('lo usa la revisión del sábado 14:00', 'lo usa la próxima revisión semanal'); // el sáb 2-ene es libre
  // ── cifras de las 18:00: el anexo enlazado en la página del día trae menos filas que la lista de la app (las que faltan vuelven otro día) ──
  for (const [d, n] of Object.entries({ '2027-01-05': 29, '2027-01-06': 27, '2027-01-07': 24, '2027-01-08': 26, '2027-01-10': 22 })) {
    const p = GT[d].pasos.find((y) => / filas a 15 s = /.test(y.que)); if (!p) aborta(`v7.13: ${d} 18:00 sin cifras`);
    const s = n * 15, t = `${Math.floor(s / 60)}′${s % 60 ? `${s % 60}″` : ''}`;
    p.que = p.que.replace(/\d+ filas a 15 s = .*$/, `${n} filas a 15 s = ${t}`);
    p.como = `Las ${n} filas del anexo de cifras enlazado en la página del día (GoodNotes), NO desde la tabla CIFRAS_CRITICAS ni desde el Explorador de Anki. Tapa el valor y dilo, 15 s por fila; lo que sobre hasta los ${p.min}′, segunda vuelta a las que no salieron. Las que fallen dos veces → ★ para ${d === '2027-01-08' ? 'las flashcards del domingo a las 04:15' : 'el Anki de mañana a las 05:10'}. Las filas que no están en el anexo hoy no tocan.`;
    GT[d].hecho = String(GT[d].hecho || '').replace(/las \d+ filas del anexo/, `las ${n} filas del anexo`);
  }
  // ── numeración N/19 y frases que nombraban días que ya no tienen ENCAPS ─────────────────────────────────────────────────────────────────
  const CAMBIOS = [
    ['(desde el jue 31-dic)', '(desde el lun 4-ene)'],
    ['La GES 3/6 no cabe en la mañana del vie 8-ene (GES 5/6 + lo que va de GES 1/6 y GES 2/6 llenan los 105′)', 'La GES 3/6 no cabe en la mañana del vie 8-ene (la GES 5/6, la INV 4/4 y el PPT de la ET 2/3 llenan los 105′)'],
  ];
  const w = (o, f, vistos) => {
    if (!o || typeof o !== 'object' || vistos.has(o)) return; vistos.add(o);
    for (const [k, t0] of Object.entries(o)) {
      if (typeof t0 !== 'string') { w(t0, f, vistos); continue; }
      let t = t0;
      for (const [a, b] of CAMBIOS) t = t.split(a).join(b);
      t = f <= '2027-01-06' ? t.split('las que ya hiciste (desde el mar 5-ene)').join('las que ya hayas hecho') : t.split('(desde el mar 5-ene)').join('(desde el mié 6-ene)');
      t = t.replace(/([Mm]añana) (\d+)\/21\b/g, (x, m, n) => { if (!N_NUEVO[n]) aborta(`v7.11 · ${f}: «${x}» no tiene número nuevo`); return `${m} ${N_NUEVO[n]}/${DE}`; });
      if (t !== t0) o[k] = t;
    }
  };
  const FAMS = { GM, GT, GC, GA, GD, GDT, DOM, M };
  for (const [nom, fam] of Object.entries(FAMS)) for (const [f, x] of Object.entries(fam)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(f)) continue;
    w(x, f, new Set());
    if (f >= '2026-12-28' && f <= '2027-01-10' && nom !== 'M' && nom !== 'DOM') { avisoTheo(x, realDe(f)); MC.aplica(x); }
  }
  for (const [f, m] of Object.entries(M)) { m.de = DE; if (N_DIA[f]) m.n = N_DIA[f]; }
  // ── controles ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  const F = Object.keys(M).sort(), orden = Object.fromEntries(F.map((f) => [f, M[f]])), gm = Object.fromEntries(Object.keys(GM).sort().map((f) => [f, GM[f]]));
  for (const f of F) { delete M[f]; M[f] = orden[f]; } for (const f of Object.keys(gm)) { delete GM[f]; GM[f] = gm[f]; }
  if (F.length !== DE || F.some((f, i) => M[f].n !== i + 1)) aborta(`v7.11: ${F.length} mañanas o números que no siguen: ${F.map((f) => `${f}=${M[f].n}`).join(' ')}`);
  for (const [nom, fam] of Object.entries({ GM, GT, GC, GA, GD })) for (const [f, x] of Object.entries(fam)) {
    if (f < '2026-12-28' || f > '2027-01-10') continue;
    for (const g of [].concat(x)) {
      const e = G.validarGuia(g); if (e.length) aborta(`v7.11 ${nom} ${f} ${g.franja}: ${e.join(' · ')}`);
      const suma = g.pasos.reduce((a, p) => a + p.min, 0), m = (h) => +h.slice(0, 2) * 60 + +h.slice(3, 5), dur = m(g.franja.split('–')[1]) - m(g.franja.split('–')[0]);
      if (suma !== g.totalMin || dur !== g.totalMin) aborta(`v7.11 ${nom} ${f} ${g.franja}: pasos ${suma}′ · total ${g.totalMin}′ · franja ${dur}′`);
      if (/drive\.google|docs\.google|goodnotes\.com/.test(JSON.stringify(g))) aborta(`v7.11 ${nom} ${f}: enlace privado en un fichero público`);
      const r = MC.restos(g); if (r.length) aborta(`v7.11 ${nom} ${f}: queda el método viejo: ${r.map((y) => y.frase.slice(0, 100)).join(' · ')}`);
    }
  }
  const viejo = /(sáb 26-dic|dom 27-dic|\/21\b|Banqueo [1-9]\/19 \(|COLCHÓN)/;
  const busca = (o, donde) => { if (typeof o === 'string') { const h = viejo.exec(o); if (h) aborta(`v7.11 ${donde}: queda «${o.slice(Math.max(0, h.index - 60), h.index + 60)}»`); } else if (o && typeof o === 'object') for (const y of Object.values(o)) busca(y, donde); };
  for (const [nom, fam] of Object.entries({ GM, GT, GC, GA, GD, GDT, DOM, M })) for (const [f, x] of Object.entries(fam)) if (f >= '2026-12-28') busca(x, `${nom} ${f}`);

  META.version = 'v7.11'; META.decidido = '2026-12-27'; META.mananas = DE; META.domingosPlan = META.domingosPlan.filter((f) => f !== '2026-12-27');
  DOM_PLAN.delete('2026-12-27');
  return Object.keys(N_DIA).length;
}
module.exports = { aplicaV711 };
