'use strict';
// v7.06: src/lib/bloquesSueltos.ts transpilado en memoria (módulo hoja; v8.0: + horarioFinal.ts, el horario definitivo), para los controles
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), ts = require(path.join(ROOT, 'node_modules', 'typescript'));
const cargar = (rel) => {
  const m = { exports: {} };
  const req = (id) => (id === './horarioFinal' ? cargar('src/lib/horarioFinal.ts') : require(id));
  new Function('module', 'exports', 'require', ts.transpileModule(fs.readFileSync(path.join(ROOT, rel), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports, req);
  return m.exports;
};
module.exports = cargar('src/lib/bloquesSueltos.ts');
