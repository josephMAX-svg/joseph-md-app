/**
 * encaps_fechas.js — v7.03 (sáb 19-dic-2026): las fechas de ENCAPS = las de _fechas_v6.json salvo lo que dice
 * DATA/ENCAPS/_encaps_manana_v607.json › _meta.fechas_encaps (la PRIMERA PASADA de ENCAPS dura 21 mañanas, lun 21-dic → vie 15-ene, y su
 * intensiva empieza el lun 18-ene; para los demás frentes F1 acaba el 30-dic y la plantilla F2 sigue desde el lun 4-ene).
 *   cargarF6E()  → copia de _fechas_v6.json (validada por gen_fechas_v6) con f1 · transicion · encaps.intensiva_desde de ENCAPS.
 *   compartidas() → _fechas_v6.json tal cual (la sesión USMLE de las 18:00 mar · jue depende de la F1 COMPARTIDA).
 * Lo usan gen_encaps_manana.js · gen_encaps_guia.js · gen_encaps_minisim.js · gen_encaps_semana.js · encaps_retenidas.js.
 * gen_encaps_intensivo_2027.js sigue con la compartida (su calendario base es el de la plantilla F2) y descarta las filas anteriores a intensiva_desde.
 */
'use strict';
const fs = require('fs'), path = require('path');
const V6 = require('./gen_fechas_v6');
const JSON_M = path.join(__dirname, '..', 'ENCAPS', '_encaps_manana_v607.json');
const compartidas = () => V6.cargarFechasV6();
function cargarF6E() {
  const F = JSON.parse(JSON.stringify(compartidas()));
  const X = (JSON.parse(fs.readFileSync(JSON_M, 'utf8'))._meta || {}).fechas_encaps;
  if (!X) return F;
  const ok = (s) => /^\d{4}-\d\d-\d\d$/.test(s || '');
  if (!X.f1 || !X.transicion || ![X.f1.inicio, X.f1.fin, X.transicion.desde, X.transicion.hasta, X.intensiva_desde].every(ok)) throw new Error('_meta.fechas_encaps: f1 { inicio, fin, dias }, transicion { desde, hasta } e intensiva_desde (AAAA-MM-DD)');
  const n = V6.habLV(X.f1.inicio, X.f1.fin, F.skip).length;
  if (n !== X.f1.dias) throw new Error(`_meta.fechas_encaps.f1: ${n} hábiles del ${X.f1.inicio} al ${X.f1.fin} ≠ dias ${X.f1.dias}`);
  if (X.f1.inicio !== F.f1.inicio) throw new Error(`_meta.fechas_encaps.f1.inicio ${X.f1.inicio} ≠ f1.inicio ${F.f1.inicio} de _fechas_v6.json`);
  if (!(X.f1.fin < X.transicion.desde && X.transicion.desde <= X.transicion.hasta && X.transicion.hasta < X.intensiva_desde && X.intensiva_desde < F.encaps.pretest)) throw new Error('_meta.fechas_encaps: f1 < transicion < intensiva_desde < encaps.pretest');
  F.f1 = { ...X.f1 }; F.transicion = { ...X.transicion }; F.encaps.intensiva_desde = X.intensiva_desde;
  return F;
}
module.exports = { cargarF6E, compartidas };
