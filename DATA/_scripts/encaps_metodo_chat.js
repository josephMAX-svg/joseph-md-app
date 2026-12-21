'use strict';
/**
 * encaps_metodo_chat.js — v7.05 (lun 21-dic-2026, a petición de Joseph en el chat ENCAPS, 07:45): MÉTODO «TODO EN EL CHAT ENCAPS».
 *   Desde el mar 22-dic (fecha de plan), los tests de ENCAPS (eval anclada, bancos, mini-sims, pre-tests) se hacen DENTRO del chat ENCAPS:
 *   el chat manda cada test como widget sin claves, Joseph responde ahí y envía el mensaje que se escribe solo; la corrección, en el chat.
 *   El chat guarda los fallos, deja los export.json con el formato del runner y corre el --registrar (Joseph no descarga nada), y saca él las
 *   tarjetas (APEX::ENCAPS / ENCAPS::Cifras) y las notas de Obsidian de los fallos. Los post-tests de Theomed siguen en Theomed: la nota, en
 *   captura al chat. El enlace del runner queda solo como PLAN B (si el chat no está). Los banqueos de 30Q de la mañana (DR LOPEZ PosTest /
 *   Qx F2) NO cambian aquí (pendiente de decidir con Joseph).
 * Lo usan gen_encaps_manana.js (encapsManana.ts) y gen_encaps_guia.js (encapsGuia.ts) como ÚLTIMA pasada sobre las guías ya armadas:
 *   reescribe frase a frase (REGLAS, en orden) y después valida que no quede ninguna instrucción del método viejo (VIEJO) en los textos
 *   que ve Joseph (las frases de operador con «node DATA/_scripts», para los chats, se quedan como están).
 */

const DESDE = '2026-12-22'; // fecha de plan: el lun 21-dic se hizo con el chat y su texto de la app no se toca

const PLAN_B = 'Plan B, si el chat no está: el enlace del runner (en la app), en cualquier navegador; el avance queda solo en ese navegador y, al terminar, «Descargar .json» y se lo pasas al chat ENCAPS cuando vuelva (él lo registra).';
const SALVO_B = ' (salvo con el plan B del runner: su .json, al chat)';

/** [regex, reemplazo] en orden; todas globales. Frases sacadas del catálogo de la app exportada (cal_v705/frases.txt, 21-dic). */
const REGLAS = [
  // ── 1 · cómo se hace el test (antes: abrir el runner en el navegador) ──
  [/^Arranque: abre (banco_\d{4}-\d\d-\d\d|minisim_\d{4}-\d\d-\d\d)/g, 'Arranque: pide al chat ENCAPS el test $1'],
  [/^Arranque: abre el banco del día/g, 'Arranque: pide al chat ENCAPS el banco del día'],
  [/Los runners abren en cualquier navegador \(también el del móvil\) y guardan el avance en ese navegador\./g,
    `El test te lo manda el chat ENCAPS como widget, sin claves: respondes ahí y, al terminar, envías el mensaje que se escribe solo; la corrección, en el chat. ${PLAN_B}`],
  [/Su runner sale tras registrar la sesión anterior \(el chat ENCAPS la genera de tus fallos y se despliega\): ábrelo aquí cuando esté\./g,
    'Sale tras registrar la sesión anterior (el chat ENCAPS la genera de tus fallos): te la manda en el chat cuando esté.'],
  [/Sin él, la eval no se hace \(nada de eval sin runner\) y estos (\d+)′ quedan libres\./g, 'Si no te llega, la eval no se hace y estos $1′ quedan libres.'],
  [/Eval sin runner: no se hace \(su runner sale tras registrar la sesión anterior\)\./g, 'Eval sin generar: no se hace (sale tras registrar la sesión anterior).'],
  [/El runner de la eval sale tras registrar la sesión anterior; sin él, la eval no se hace\./g, 'La eval sale tras registrar la sesión anterior; si no está registrada, no hay eval.'],
  [/La eval de ([^:]+): su runner sale tras registrar la sesión anterior y va igual, por PC; sin él, la eval no se hace\./g,
    'La eval de $1: sale tras registrar la sesión anterior y la registra igual el chat ENCAPS; si no está registrada, no hay eval.'],
  [/BLOQUEADA hasta que (banco_\d{4}-\d\d-\d\d) \(([^)]+)\) esté en «hechos» de DATA\/ENCAPS\/_runners_estado\.json \(re-testea (\d+) de sus preguntas\): no la abras ni mires su solución\./g,
    'BLOQUEADA hasta que $1 ($2) esté registrado y en «hechos» (re-testea $3 de sus preguntas): el chat ENCAPS no te la manda antes; no mires su solución.'],
  [/Sale aquí cuando ese runner esté registrado \(--registrar … --append\), en «hechos» y desplegado; si no se hizo, avisa al chat ENCAPS y estos (\d+)′ quedan libres\./g,
    'Te la manda el chat ENCAPS cuando ese banco esté registrado y en «hechos»; si no se hizo, díselo y estos $1′ quedan libres.'],
  [/^Pregunta a pregunta con corrección INMEDIATA \(≈90 s\/Q con la explicación\): primero respondes y marcas confianza, después lees la clave y la fuente y recalibras \(Palmerton\)\.$/g,
    'En el widget del chat, sin claves (≈90 s/Q contando la corrección): respondes y marcas la confianza en cada una; al enviar, el chat ENCAPS te corrige cada fallo y cada dudosa con su clave y su fuente, y recalibras (Palmerton). Con DR LOPEZ (plan B), la clave al momento.'],
  [/^(Las (?:5 )?últimas (?:preguntas )?del mismo (?:runner|test)\b.*?)mismo método \(corrección inmediata \+ confianza\)/g, '$1mismo método (confianza; la corrección, en el chat al enviar)'],
  [/^(PosTest del área → .*?)mismo método \(corrección inmediata \+ confianza\)\./g, '$1con confianza y la clave al momento (son de DR LOPEZ, no del chat).'],
  [/① reloj del runner cada/g, '① reloj cada'],
  [/ninguna sin responder \(el runner la cuenta como fallo\)/g, 'ninguna sin responder (cuenta como fallo)'],

  // ── 2 · registro (antes: «Descargar .json» → avisar en el chat → --registrar) ──
  [/(Solo por PC|Banco, solo por PC|Solo el banco \(eval BLOQUEADA\)): «Descargar \.json» (?:en cada|del) runner \(queda en Descargas\) → avisa en el chat ENCAPS; el --registrar lo corro yo \(el CIERRE de la app no separa el REPASO de cifras; [^)]*\)\./g,
    (m, a) => `${a === 'Solo por PC' ? 'El registro' : a === 'Banco, solo por PC' ? 'Banco: el registro' : 'Solo el banco (eval BLOQUEADA): el registro'} lo hace el chat ENCAPS con tus respuestas del chat (las guarda en TRACKING_ERRORES): tú no descargas nada${SALVO_B}. No uses el CIERRE de la app: no separa el REPASO de cifras.`],
  [/Mientras la eval siga BLOQUEADA, ni su JSON ni su CIERRE; si sale desbloqueada hoy, su JSON va igual, al chat ENCAPS\./g,
    'Mientras la eval siga BLOQUEADA, ni su registro ni su CIERRE; si sale desbloqueada hoy, la registra igual el chat ENCAPS.'],
  [/RONDA solo por PC: «Descargar \.json» del runner \(queda en Descargas\) → avisa en el chat ENCAPS; el --registrar lo corro yo \(node DATA\/_scripts\/gen_encaps_minisim\.js --registrar "<JSON>" --append; el CIERRE mini_sim del móvil, no: no guarda las preguntas\)\./g,
    `RONDA: la registra el chat ENCAPS con tus respuestas del chat; tú no descargas nada${SALVO_B}; el CIERRE mini_sim del móvil, no: no guarda las preguntas.`],
  [/Ronda con sus (\d+) preguntas: en el PC, «Descargar \.json» del runner → node DATA\/_scripts\/gen_encaps_minisim\.js --registrar "<ruta del JSON>" --append \(las guarda en TRACKING_ERRORES\)\./g,
    `Ronda con sus $1 preguntas: la registra el chat ENCAPS con tus respuestas del chat (las guarda en TRACKING_ERRORES)${SALVO_B}.`],
  [/\(a\) en el PC, «Descargar \.json» del runner \(queda en Descargas\) → avisa en el chat ENCAPS; el --registrar lo corro yo — la única con runner; o \(b\), solo sin runner \(plan B\),/g,
    '(a) el chat ENCAPS, con tus respuestas del chat (corre él el --registrar) — la vía normal; o (b), solo si el test no está generado (plan B),'],
  [/^DR LOPEZ: fallos → nota del código$/g, 'DR LOPEZ: sus fallos, al chat ENCAPS'],
  [/^\(a\) PC, la única con runner: «Descargar \.json» en cada runner \(queda en Descargas\) → avisa en el chat ENCAPS; el --registrar lo corro yo$/g,
    '(a) el chat ENCAPS, la vía normal: registra él cada test con tus respuestas del chat (corre él el --registrar)'],
  [/, solo por PC: \.json → chat ENCAPS/g, ': lo hace el chat ENCAPS'],
  [/ronda \(solo por PC: \.json → chat ENCAPS\)/g, 'ronda (la registra el chat ENCAPS)'],
  [/ronda en el registro \(\.json → chat ENCAPS\)/g, 'ronda registrada por el chat ENCAPS'],
  [/ronda en el registro \(--registrar\)/g, 'ronda registrada por el chat ENCAPS'],
  [/banco \(--registrar;$/g, 'banco (lo registra el chat ENCAPS;'], // la frase se corta en «; CIERRE solo sin runner)» (regla de abajo)
  [/\. --registrar guarda las preguntas en TRACKING_ERRORES; el --pull es el del cierre semanal\./g,
    '. Con (a), el --registrar lo corre el chat ENCAPS y guarda las preguntas en TRACKING_ERRORES; el --pull es el del cierre semanal.'],
  [/ \+ ronda por --registrar$/g, ' + ronda (la registra el chat ENCAPS)'],
  [/: a los códigos calientes les sumo preguntas\. --registrar guarda las (\d+) preguntas en TRACKING_ERRORES y reparte los fallos por código\./g,
    ': a los códigos calientes les sumo preguntas. El chat ENCAPS guarda las $1 preguntas en TRACKING_ERRORES y reparte los fallos por código.'],
  [/registrados \(--registrar(?:, por el chat ENCAPS)?\)/g, 'registrados por el chat ENCAPS'],
  [/^Eval: un CIERRE tipo «Eval anclada» por código fallado/g, 'Eval: con los números que te da el chat ENCAPS al corregirla, un CIERRE tipo «Eval anclada» por código fallado'],
  [/^Tu registro de errores: respóndelas otra vez a 72 s\/Q sin mirar la clave;/g, 'Te las manda el chat ENCAPS (de su registro) como widget, sin la clave: respóndelas otra vez a 72 s/Q;'],
  [/^¿Acabas antes\? Rehaz en blanco las preguntas que fallaste en el último banqueo \(tu registro\)\.$/g, '¿Acabas antes? Pídele al chat ENCAPS las preguntas que fallaste en el último banqueo y rehazlas en blanco.'],
  [/\(si salió su runner\)/g, '(si salió)'],
  [/su JSON no: el runner del simulacro ya está registrado con ese id \(--registrar no lo duplica\)/g, 'su .json no: el del simulacro ya está registrado con ese id (no se duplica)'],
  [/Las (\d+) de DR LOPEZ no están en el runner: anota sus fallos en la nota del código\./g,
    'Las $1 de DR LOPEZ no están en el test del chat: dile al chat ENCAPS cuáles fallaste (las anota en la nota del código).'],
  [/Lee solo el error en el registro y di la regla\./g, 'El chat ENCAPS te dice solo el error (de su registro); tú dices la regla.'],
  [/\+ regla de 1 línea en el registro\./g, '+ regla de 1 línea, dicha al chat ENCAPS (la guarda en el registro).'],
  [/cada fallo con su tipo y su regla de 1 línea en el registro;/g, 'cada fallo con su tipo y su regla de 1 línea, dichos al chat ENCAPS junto con el n, las seguras y el % ciego del banqueo;'],
  [/^(Nota del post-test, n|n) y % ciego del banqueo, errores nuevos: lo usa la revisión del ([^.]+)\.$/g,
    (m, a, r) => `Lo cierra el chat ENCAPS con lo que le dijiste hoy (${a === 'n' ? 'n' : 'nota del post-test, n'} y % ciego del banqueo, errores nuevos); tú lo repasas: lo usa la revisión del ${r}.`],
  [/^Nota del simulacro y errores repetidos \(misma regla\) en el registro: /g, 'Nota del simulacro y errores repetidos (misma regla), al chat ENCAPS para el registro: '],
  [/^nota y % por área en el registro; /g, 'nota y % por área, dichos al chat ENCAPS; '],

  // ── 3 · tarjetas (antes: las dictaba Joseph; «5-10 tarjetas» · «1-3 APEX») ──
  [/^5-10 tarjetas nuevas(?: de lo que fallaste)?$/g, 'Tarjetas de lo que fallaste: las saca el chat ENCAPS'],
  [/^Díctalas al chat ENCAPS con Anki abierto: las escribe en APEX::ENCAPS \(de aquí salen tus repasos\)\.$/g,
    'El chat ENCAPS las saca de tus fallos de hoy (los de los tests y lo que le dijiste que no salió en la teoría y la norma) y las escribe en APEX::ENCAPS (de aquí salen tus repasos); Anki abierto en el PC.'],
  [/^Solo cifra o definición textual de lo que fallaste; nada de lo que ya sabes\.$/g,
    'Tú revisas cada una: solo cifra o definición textual de lo que fallaste; nada de lo que ya sabes ni de lo que aún no has estudiado.'],
  [/^Solo cifra o definición textual\.$/g, 'El chat ENCAPS las saca de tus fallos y las escribe en APEX::ENCAPS; tú revisas que sean solo cifra o definición textual.'],
  [/^5-10 tarjetas creadas y el registro del día cerrado$/g, 'las tarjetas de tus fallos revisadas (las hace el chat ENCAPS) y el registro del día cerrado'],
  [/las 5-10 tarjetas dichas/g, 'las tarjetas dichas'],
  [/Las 5-10 tarjetas de las/g, 'Las tarjetas de las'],
  [/^tarjetas creadas y la nota en el registro$/g, 'las tarjetas de tus fallos revisadas (las hace el chat ENCAPS) y la nota, dicha al chat ENCAPS'],
  [/^1-3 APEX de los errores de CONOCIMIENTO \+ material SOLO de los códigos calientes · díctaselas al chat ENCAPS/g, 'APEX de los errores de CONOCIMIENTO + material SOLO de los códigos calientes · las saca el chat ENCAPS'],
  [/^1-3 APEX de los errores de CONOCIMIENTO$/g, 'APEX de los errores de CONOCIMIENTO (los saca el chat ENCAPS)'],
  [/^A la nota Obsidian del código \(([^)]+)\) y a Anki APEX::ENCAPS: la regla corregida \+ la cifra exacta, en una frase\.$/g,
    'El chat ENCAPS los saca de tus fallos: la regla corregida + la cifra exacta, en una frase, a la nota Obsidian del código ($1) y a Anki APEX::ENCAPS. Tú revisas que estén bien; nada de lo que aún no has estudiado.'],
  [/Díctaselas al chat ENCAPS, que las crea en Anki/g, 'Las saca el chat ENCAPS de tus fallos (nada de lo que aún no has estudiado: esos fallos solo se registran) y las crea en Anki'],
  [/1-3 APEX creados/g, 'las tarjetas de tus fallos, hechas por el chat ENCAPS'],
  [/y copia la cifra o la definición exacta a la nota Obsidian del código\./g, 'y dile al chat ENCAPS la cifra o la definición exacta (con su página): él la pone en la nota Obsidian del código.'],
  [/^Cada APEX a la nota Obsidian del código fallado \(cola larga: enlaces abajo\) y a Anki APEX::ENCAPS; si un código quedó caliente, abre su PDF \(recursos\) y copia la cifra exacta a la nota( \([^)]*\))?\.$/g,
    (m, p) => `Si un código quedó caliente, abre su PDF (recursos) y dile al chat ENCAPS la cifra exacta${p || ''}: él la pone en la nota Obsidian del código.`],
  // lo que no sale al leer (teoría y recall de la mañana) se lo dice al chat: la tarjeta la saca él (las de la norma de las 18:00, «→ tarjeta», son del chat ENCAPS: no se tocan)
  [/→ (★ y )?tarjeta a las 11:40\./g, '→ $1díselo al chat ENCAPS: la tarjeta la saca él a las 11:40.'],
  [/→ tarjeta al terminar este paso\./g, '→ díselo al chat ENCAPS al terminar este paso: la tarjeta la saca él.'],
  [/^10 cifras dichas; las falladas, anotadas$/g, '10 cifras dichas; las falladas, dichas al chat ENCAPS'],

  // ── 4 · post-tests de Theomed: la nota, en captura al chat ──
  [/La nota va al registro\./g, 'La nota: captura al chat ENCAPS.'],
  [/; la nota va al registro\./g, '; la nota, en captura al chat ENCAPS.'],
  [/^nota del primer intento en el registro$/g, 'nota del primer intento, en captura al chat ENCAPS'],
  [/con la nota en el registro/g, 'con la nota en captura al chat ENCAPS'],
  [/cada fallo, con su regla de 1 línea en el registro \(/g, 'cada fallo, con su regla de 1 línea, al chat ENCAPS ('],
  [/y los fallos en el registro$/g, 'y los fallos dichos al chat ENCAPS'],

  // ── el runner como NOMBRE del test (la fuente de las preguntas no cambia: el chat manda las del runner) ──
  [/(\d+) del runner\b/g, '$1 del test'],
  [/del principal del runner\b/g, 'del principal del test'],
  [/del mismo runner\b/g, 'del mismo test'],
  [/Si el runner (trae menos|se queda corto)/g, 'Si el test $1'],
  [/\(n = las del runner\)/g, '(n = las del test)'],
  [/— runner POR GENERAR/g, '— test POR GENERAR'],
  [/ · en su runner \(examen oficial con clave\)/g, ' · en su test del chat (examen oficial con clave)'],
  [/CIERRE solo sin runner\)/g, 'CIERRE solo si el test no está generado)'],
  [/\bSin runner( \(plan B\))?:/g, 'Si el test no está generado$1:'],
  [/de un runner ciego/g, 'de un test ciego'],
  [/de runners ciegos/g, 'de tests ciegos'],
  [/en runners ciegos/g, 'en tests ciegos'],
  [/los runners ciegos pendientes/g, 'los tests ciegos pendientes'],
];

/** Al final, solo en frases que ve Joseph (no en las de operador): el runner como nombre suelto del test que queda. */
const GENERICAS = [
  [/^Runner sin generar al empezar:/g, 'Test sin generar al empezar:'],
  [/\bEval del (\S+) sin runner:/g, 'Eval del $1 sin test generado:'],
  [/\bsin runner\b/g, 'sin test generado'],
  [/\bsu runner\b/g, 'su test'],
  [/\blas del runner\b/g, 'las del test'],
  [/\bel runner\b/g, 'el test'],
  [/\bun runner\b/g, 'un test'],
  [/\blos runners\b/g, 'los tests'],
];

/** Instrucciones del método viejo que no pueden quedar en un texto que ve Joseph. DURO: en ninguna frase; SUAVE: salvo en las frases de operador. */
const VIEJO_DURO = /Descargar \.json|\(--registrar;|ronda por --registrar|\. --registrar guarda|avisa (?:en|al) (?:el )?chat|«importa»|Díct|díct|5-10 tarjetas|1-3 APEX|va al registro|\.json → chat/;
const VIEJO = /«Terminar»|Ver soluciones|ismo navegador|ISMO navegador|«Empezar»|ábrel[oa] aquí|Arranque: abre|abren en cualquier navegador|\b[Rr]unners?\b|corrección INMEDIATA|corrección inmediata \+ confianza\)|copia la cifra|Cada APEX a la nota|Tu registro de errores|\(tu registro\)|→ (?:★ y )?tarjeta a las 11:40|→ tarjeta al terminar este paso|las falladas, anotadas|[Ss]in test del chat|la única con test del chat/;
const OPERADOR = /node DATA\/_scripts|_runners_estado\.json|gen_encaps_|sync_encaps_bp_web/; // frases para los chats (lo corren ellos)
const PERMITIDO = /el enlace del runner \(en la app\)|plan B del runner/; // el plan B (también puede decir «Descargar .json»)
const RUNNER_URL = /\/encaps\/bp\//; // enlaces a un runner: solo como plan B

const CAMPOS = ['titulo', 'que', 'como', 'hecho', 'aviso', 'planB'];
const frases = (s) => s.split(/(?<=[.;])\s+(?=[A-ZÁÉÍÓÚÑ«(¿⛔])|\s+·\s+(?=[A-ZÁÉÍÓÚÑ«(¿⛔])/);

const SEP = /((?<=[.;])\s+(?=[A-ZÁÉÍÓÚÑ«(¿⛔])|\s+·\s+(?=[A-ZÁÉÍÓÚÑ«(¿⛔]))/;
/** frase a frase (las reglas ancladas ^…$ valen para un texto de una sola frase); los separadores se conservan */
function reescribe(s) {
  if (typeof s !== 'string' || !s) return s;
  return s.split(SEP).map((x, i) => (i % 2 ? x : uno(x))).join('');
}
function uno(f) {
  let r = f;
  for (const [re, t] of REGLAS) { re.lastIndex = 0; r = r.replace(re, t); }
  if (!OPERADOR.test(r)) for (const [re, t] of GENERICAS) { re.lastIndex = 0; r = r.replace(re, t); }
  return r;
}

/** Recorre una guía (o lista / mapa de guías) y reescribe sus textos. Devuelve cuántos cambió. */
function aplica(o) {
  let n = 0;
  const vis = (x) => {
    if (Array.isArray(x)) { x.forEach(vis); return; }
    if (!x || typeof x !== 'object') return;
    for (const k of CAMPOS) if (typeof x[k] === 'string') { const r = reescribe(x[k]); if (r !== x[k]) { x[k] = r; n++; } }
    // enlace o recurso a un runner ({ t, url }): solo plan B → su etiqueta lo dice
    if (typeof x.t === 'string' && typeof x.url === 'string') { let r = reescribe(x.t); if (RUNNER_URL.test(x.url) && !/^Plan B/.test(r)) r = `Plan B · ${r}`; if (r !== x.t) { x.t = r; n++; } }
    // eval anclada del carril (re-test de los fallos de un test hecho en el chat): quién la manda
    if (typeof x.que === 'string' && typeof x.como === 'string' && /^EVAL ANCLADA · RE-TEST de 5 preguntas que fallaste/.test(x.que) && !/plataforma/.test(x.que) && /^De memoria y sin material/.test(x.como)) {
      x.como = `Te las manda el chat ENCAPS como widget, sin la clave; la corrección, en el chat. ${x.como}`; n++;
    }
    for (const v of Object.values(x)) if (v && typeof v === 'object') vis(v);
  };
  vis(o);
  return n;
}

/** Lo que quede del método viejo: [{ campo, frase }] */
function restos(o) {
  const out = [];
  const mal = (f) => !PERMITIDO.test(f) && (VIEJO_DURO.test(f) || (VIEJO.test(f) && !OPERADOR.test(f)));
  const vis = (x) => {
    if (Array.isArray(x)) { x.forEach(vis); return; }
    if (!x || typeof x !== 'object') return;
    for (const k of CAMPOS) if (typeof x[k] === 'string') for (const f of frases(x[k])) if (mal(f)) out.push({ campo: k, frase: f });
    if (typeof x.t === 'string' && typeof x.url === 'string' && RUNNER_URL.test(x.url) && !/^Plan B/.test(x.t)) out.push({ campo: 't', frase: `${x.t} (enlace a un runner sin «Plan B»)` });
    for (const v of Object.values(x)) if (v && typeof v === 'object') vis(v);
  };
  vis(o);
  return out;
}

module.exports = { DESDE, REGLAS, VIEJO, VIEJO_DURO, RUNNER_URL, aplica, restos, reescribe };
