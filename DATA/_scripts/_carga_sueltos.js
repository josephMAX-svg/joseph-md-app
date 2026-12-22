'use strict';
// v7.06: src/lib/bloquesSueltos.ts transpilado en memoria (módulo hoja: solo importa un tipo), para los controles
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), ts = require(path.join(ROOT, 'node_modules', 'typescript'));
const m = { exports: {} };
new Function('module', 'exports', 'require', ts.transpileModule(fs.readFileSync(path.join(ROOT, 'src/lib/bloquesSueltos.ts'), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports, require);
module.exports = m.exports;
