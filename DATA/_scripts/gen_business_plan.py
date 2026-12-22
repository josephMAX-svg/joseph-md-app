# -*- coding: utf-8 -*-
# gen_business_plan.py — genera src/lib/businessStudyPlan.ts (plan "Estudio Pulso").
#
#   v3 L (5-sep-2026, Palmerton cero puntos ciegos · vacío 6):
#     python DATA/_scripts/gen_business_plan.py [YYYY-MM-DD]        (default 2026-11-30 = D1 v7.00, lun 30-nov → lun 5-abr-2027, 84 trabajo + 43 descansos · antes 2026-11-16 = D1 v6.08 —v6.07: 2026-11-09 · v6.06: 2026-11-02 · v6.05: 2026-10-26 · hasta v6.03: 2026-09-07 = D1 v5.6—; remap_inicio.js pasa siempre la fecha:
#                                                                    v5.20 = v6.00 = 2026-10-07 → 121 filas mié 7-oct → jue 4-feb-2027 ·
#                                                                    v6.01 (10-oct-2026, corrimiento) = 2026-10-12 → 121 filas lun 12-oct → mar 9-feb-2027:
#                                                                    84 de trabajo + 37 DESCANSO; el fin se amplía +3 hábiles, nada se recorta ·
#                                                                    v6.02 (17-oct-2026, corrimiento) = 2026-10-19 → 121 filas lun 19-oct → mar 16-feb-2027:
#                                                                    84 de trabajo + 37 DESCANSO; +5 hábiles, outputs en viernes 15/15, nada se recorta ·
#                                                                    v6.03 (20-oct-2026, corrimiento) = 2026-10-21 → 121 filas mié 21-oct → jue 18-feb-2027:
#                                                                    84 de trabajo + 37 DESCANSO; +2 hábiles, outputs en viernes 15/15 (+ S16 y «extra» al
#                                                                    final, mié 17 / jue 18-feb), nada se recorta. Con D1 en miércoles el OUTPUT S1 cae el
#                                                                    vie 23-oct tras 2 lecturas (Spark ×2) y las 2 de Pollan pasan al lun 26 / mar 27-oct ·
#                                                                    v6.05 (24-oct-2026, corrimiento; del 19 al 25-oct sin estudio) = 2026-10-26 → 121 filas
#                                                                    lun 26-oct → mar 23-feb-2027: 84 de trabajo + 37 DESCANSO; +3 hábiles sobre v6.03,
#                                                                    nada se recorta. Con D1 en lunes vuelve el patrón de v6.02: OUTPUT S1 vie 30-oct tras
#                                                                    las 4 lecturas de la semana (Spark ×2 lun 26 / mar 27 · Pollan ×2 mié 28 / jue 29-oct);
#                                                                    15 OUTPUT en viernes (vie 30-oct … vie 19-feb) + S16 lun 22-feb y «extra» mar 23-feb.
#                                                                    3 de esos viernes son día de NBME (vie 6-nov · vie 27-nov · vie 18-dic): la guía
#                                                                    (rutinaGuia.bizFranjaDe) pasa ese OUTPUT entero al sábado 07:45-08:25 ·
#                                                                    v6.06 (31-oct-2026, corrimiento; la semana del 26-oct tampoco se estudió) = 2026-11-02
#                                                                    → 121 filas lun 2-nov → mar 2-mar-2027: 84 de trabajo + 37 DESCANSO; +5 hábiles sobre
#                                                                    v6.05, nada se recorta: Spark ×2 lun 2 / mar 3 · Pollan ×2 mié 4 / jue 5-nov · OUTPUT
#                                                                    S1 vie 6-nov … 15 OUTPUT en viernes (vie 6-nov … vie 26-feb) + S16 lun 1-mar y «extra»
#                                                                    mar 2-mar. OUTPUT enteros al sábado: los 3 viernes de NBME (vie 13-nov · vie 4-dic ·
#                                                                    vie 18-dic → sáb 07:45-08:25) y el del SIM 100Q #7 de las 11:00 (vie 26-feb → sáb
#                                                                    27-feb 09:15-09:55, F2; rutinaGuia.bizFranjaDe)) ·
#                                                                    v6.07 (8-nov-2026, corrimiento; la semana del 2-nov tampoco se estudió) = 2026-11-09
#                                                                    → 121 filas lun 9-nov → mar 9-mar-2027: 84 de trabajo + 37 DESCANSO; +5 hábiles sobre
#                                                                    v6.06, nada se recorta: OUTPUT S1 vie 13-nov … 15 OUTPUT en viernes (vie 13-nov … vie
#                                                                    5-mar) + S16 lun 8-mar y «extra» mar 9-mar (antes del D-2 del ENCAPS). Desde la v6.07 el
#                                                                    CIERRE semanal (tracker + OUTPUT) va el SÁBADO 14:30 (rutinaGuia.bizFranjaDe, lote de
#                                                                    la rutina): este generador solo fecha las filas; la hora no vive aquí ·
#                                                                    v6.08 (14-nov-2026, corrimiento; la semana del 9-nov tampoco se estudió; Joseph: «todo
#                                                                    inicia el lunes 16 … alarga las fechas límite») = 2026-11-16 → con +5 hábiles el plan
#                                                                    acababa el mar 16-mar y ponía lectura / OUTPUT en el jue 11 (D-2 del ENCAPS), el vie 12 y
#                                                                    el lun 15-mar (PROTEGIDOS) → REGLA NUEVA: esos días (y los SKIP v6) son DESCANSO con su
#                                                                    motivo, como en LIVIANO; el fin se AMPLÍA, nada se recorta (ver el informe del generador) ·
#                                                                    v6.09 (16-nov-2026; Joseph: «hoy no avancé, todo empieza a partir de mañana; el sábado 21 y el
#                                                                    domingo 22 viajo») = 2026-11-16 IGUAL que la v6.08, pero el lun 16 es SIN SESIÓN (corrida_s1 de
#                                                                    _fechas_v6.json) → fila DESCANSO (D1) y el jue 31-dic ya no es SKIP → fila de trabajo. Así la
#                                                                    1.ª lectura va el mar 17 (D2), cada lectura de F1 corre un hábil y
#                                                                    desde el lun 4-ene TODO es idéntico a la v6.08: mismas fechas, mismo contenido y la MISMA
#                                                                    numeración D (los títulos «BUSINESS D<n>» del Calendar de 2027 no cambian). Con START = 17 la
#                                                                    D de 2027 sería una menos: por eso el START sigue siendo el lun 16 (sin sesión).
#                                                                    v6.09 (rev. joseph 5): en F1 el OUTPUT ya no va ANTES de la última lectura de su módulo: el
#                                                                    viernes lleva esa lectura y el OUTPUT va el lunes siguiente (vie 20 IDoF p3 · lun 23 OUTPUT
#                                                                    S1 … vie 18-dic HEAM 9-13 · lun 21-dic OUTPUT S5); el cierre del tracker, el sábado de esa
#                                                                    semana (rutinaGuia.bizCierreDe). Desde el 4-ene la regla no entra (fechas y D = v6.08).
#                                                                    v6.10 (17-nov-2026; Joseph: «todo inicia mañana, el 18 es el primer día; corre nomás un
#                                                                    día») = 2026-11-16 IGUAL (D y 2027 sin cambio): el mar 17 también es SIN SESIÓN (DESCANSO)
#                                                                    y el DOM 29-NOV 05:00-05:25 (corrida_s1.extra › business) es fila de TRABAJO: cada lectura
#                                                                    corre un hábil (Spark 1-3 mié 18 … IDoF 3 lun 23), el OUTPUT S1 va el MARTES 24 (tras su
#                                                                    última lectura; la regla del OUTPUT diferido admite martes) y la WWS p4 (D14) el dom 29;
#                                                                    desde el lun 30 (OUTPUT S2) todo idéntico a la v6.09. `--check` compara sin escribir.
#                                                                    v6.10c (17-nov 17:20, decisión de Joseph: corrimiento LITERAL): el hábil
#                                                                    extra pasa al SÁB 2-ENE 21:30-21:55 (corrida_s1.extra; el dom 29 vuelve a
#                                                                    DESCANSO) → cada lectura corre un hábil hasta el jue 31-dic, los OUTPUT S1-S5
#                                                                    van en MARTES (24-nov · 1 · 8 · 15 · 22-dic) y DtD cap 9-12 (D48) va el sáb
#                                                                    2-ene; desde el lun 4-ene (D50) todo idéntico (D por día natural).
#   v6.02c (18-oct-2026, E5): YT_OVERRIDE — enlaces del plan comprobados el 18-oct que NO servían (vídeo caído = oEmbed 404,
#     «no reproducible», subidas de 2 min «Full Audiobook Free») o que eran una BÚSQUEDA, sustituidos por una charla/entrevista
#     del PROPIO AUTOR en un canal oficial (título, canal y duración leídos de YouTube ese día). Mismo libro y mismo contenido del
#     plan: solo cambia el campo `yt` de esas filas (lectura/accion/fechas idénticas). La guía de cada día (src/lib/rutinaGuia.ts)
#     fija el TRAMO exacto (minutos) de la semana 1. bibliotecaNiveles.ts (Biblioteca del Fundador) conserva sus enlaces: se avisa aparte.
#     Fuente: DATA/BUSINESS/plan_pulso_v3_L.json — 84 filas de trabajo en formato "L"
#     (20-25 min/día en huecos, L-J) + OUTPUT el viernes. Se colocan en días HÁBILES L-V
#     saltando sáb/dom y los feriados fijos (25-dic, 31-dic, 1-ene); sáb/dom y feriados se
#     emiten como filas DESCANSO (misma forma de fila que reconstruye remap_inicio.js).
#     Links: audiolibro verificado de la Biblioteca del Fundador (bibliotecaNiveles.ts) o
#     búsqueda real de YouTube (libro + autor). No inventa lecturas: salen tal cual del JSON.
#
#   v2 legado (xlsx):
#     python DATA/_scripts/gen_business_plan.py --v2
#     Lee DATA/BUSINESS/_scrape/plan_pulso_v2.json (dump del xlsx, intacto) y emite el
#     calendario original de 96 días (formato A días 1-4 + formato B días 5-96).
#
# FORMATO DE FILA (no cambiar sin leer DATA/_scripts/remap_inicio.js, bloque 6 "Business"):
#   {d:N,fecha:"YYYY-MM-DD",wd:"Lun",materia:"…",lectura:"…",accion:"…",min:N,libroN:N|null,yt:"…"|null[,modo:"…"]}
#   · sin llaves dentro de los strings (remap parte las filas por '},{')
#   · las filas DESCANSO se detectan por materia:"DESCANSO" (remap las descarta y las regenera)
#   · la línea META debe casar con: inicio: 'YYYY-MM-DD', fin: '…', totalDias: N, // …
#   · `modo` es OPCIONAL (remap regenera los DESCANSO sin ese campo).
import json, re, sys, io, datetime as dt
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src' / 'lib' / 'businessStudyPlan.ts'
WD = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']  # weekday(): 0 = lunes
SKIP_FIJOS = set()  # v6.09 (16-nov-2026): antes {25-dic, 31-dic, 1-ene} a mano; el SKIP sale ya de _fechas_v6.json (SKIP_V6), donde el jue 31-dic dejó de ser SKIP

# v6.08 (14-nov-2026): el plan ya cruza la semana del ENCAPS (con START = lun 16-nov acababa el mar 16-mar y ponía lecturas / el OUTPUT el jue 11,
#   vie 12 y lun 15-mar) → igual que LIVIANO (gen_liviano_plan.js, v6.07) NO son días de plan los SKIP v6 (feriados + Semana Santa), los PROTEGIDOS
#   de _fechas_v6.json (vie 12 → lun 15-mar: D-1 hábil, D-1, examen y lunes libre) ni el D-2 del ENCAPS (jue 11-mar, dress rehearsal): salen como
#   filas DESCANSO con su motivo y la lectura / el OUTPUT corren al siguiente día hábil (nada se recorta). Con START ≤ 9-nov el plan terminaba antes
#   del jue 11-mar: las fechas de v6.00-v6.07 se reproducen igual. Fuente única de las fechas: _fechas_v6.json vía gen_fechas_v6.js (node); si node
#   no está, se derivan aquí con la misma regla (D-1 hábil = último L-V no SKIP antes del examen; D-2 = el anterior).
def _fechas_v6_extra():
    import subprocess
    js = ("const V6=require('./gen_fechas_v6');const F=V6.cargarFechasV6();const D1=V6.derivar(F).d1HabilEncaps;"
          "process.stdout.write(JSON.stringify({skip:F.skip,prot:F.protegidos,d2:V6.ultimoHabilAntes(D1,F.skip),sin:V6.sinSesionPlan(F),th:F.transicion.hasta,ex:Object.fromEntries([...V6.extraHabilesDe('business',F)].map(([f,h])=>[f,{business:h}])),co:[...V6.cortesDe('business',F)]}))")
    try:
        r = subprocess.run(['node', '-e', js], cwd=str(Path(__file__).resolve().parent), capture_output=True, text=True, encoding='utf-8', check=True)
        j = json.loads(r.stdout)
        return set(j['skip']), {p['fecha']: p['motivo'] for p in j['prot']}, j['d2'], set(j['sin']), j['th'], {f: x['business'] for f, x in j['ex'].items() if x.get('business')}, set(j['co'])
    except Exception:
        F = json.loads((Path(__file__).resolve().parent / '_fechas_v6.json').read_text(encoding='utf-8'))
        skip = set(F['skip'])
        def habil_antes(s):
            x = dt.date.fromisoformat(s) - dt.timedelta(days=1)
            while x.weekday() >= 5 or x.isoformat() in skip: x -= dt.timedelta(days=1)
            return x.isoformat()
        return skip, {p['fecha']: p['motivo'] for p in F['protegidos']}, habil_antes(habil_antes(F['encaps']['examen'])), set(F['corrida_s1']['sin_sesion']) - set((F['corrida_s1'].get('alias') or {}).values()) - {p['de'] for x in (F['corrida_s1'].get('reparto') or {}).values() for p in (x.get('partes') or [])}, F['transicion']['hasta'], {f: x['business'] for f, x in (F['corrida_s1'].get('extra') or {}).items() if x.get('business')}, {c['fecha'] for c in ((F.get('frentes') or {}).get('cortes') or []) if 'business' in (c.get('frentes') or [])}
# v6.09 (16-nov-2026): SIN_SESION_V6 = días sin sesión de corrida_s1 (lun 16-nov; sáb 21 y dom 22, viaje) → filas DESCANSO con su motivo ·
#   TRANS_HASTA = último día de la transición (dom 3-ene-2027): hasta ahí rige la regla «el OUTPUT nunca antes de su última lectura» (ver gen_v3)
# v6.10 (17-nov-2026): EXTRA_BIZ_V6 = días de FIN DE SEMANA con Business a hora fija (_fechas_v6.json › corrida_s1.extra[fecha].business = franja; dom
#   29-nov 05:00-05:25: recupera el mar 17, que pasa a SIN SESIÓN) → fila de TRABAJO (no DESCANSO); la lectura de ese día es la que toca en orden.
# v6.10d (18-nov-2026): SIN_SESION_V6 = gen_fechas_v6.sinSesionPlan → sin los días cuyo plan hace otro día real por ALIAS de corrida_s1 (mié 18-nov →
#   jue 19): no son DESCANSO del plan (las fechas de plan no cambian; la app pinta cada lectura en su día real)
# v7.05a (lun 21-dic-2026): CORTES_BIZ = días reales en que Business se CORTÓ (_fechas_v6.json › frentes.cortes, orden de corte del 📌) → fila DESCANSO;
#   su lectura pasa a la próxima sesión y el plan se corre una sesión (solo se alarga la fecha de fin, salvo que un corrida_s1.extra de fin de semana recupere
#   la sesión: sáb 26-dic 04:30 → desde el lun 28-dic, las fechas de siempre). El día protegido / D-2 del ENCAPS manda sobre el corte (rama anterior)
SKIP_V6, PROTEGIDOS_V6, D2_ENCAPS, SIN_SESION_V6, TRANS_HASTA, EXTRA_BIZ_V6, CORTES_BIZ = _fechas_v6_extra()
# v7.05d (lun 21-dic-2026): con DOS cortes (lun 21 y mar 22-dic) y dos días extra (sáb 26-dic 04:30 y sáb 2-ene 04:15), cada corte lo recupera el 1.er extra
#   posterior que no recupera ya otro (gemelo de fechasV6.cortesRecuperadosDe): 21-dic → sáb 26 · 22-dic → sáb 2-ene; sin extra = el plan se corre una sesión
# v7.06 (mar 22-dic-2026): + DOBLE_BIZ = días con DOS lecturas del mismo libro en una sesión (_fechas_v6.json › frentes.recuperaciones, modo «doble»: dom 27-dic,
#   «In Defense of Food» partes 1-3 en 25′): cuentan como un día extra más y dejan UNA fila de trabajo (las 84 lecturas y OUTPUT del plan, en 83 filas)
DOBLE_BIZ = {r['fecha'] for r in ((json.loads((Path(__file__).resolve().parent / '_fechas_v6.json').read_text(encoding='utf-8')).get('frentes') or {}).get('recuperaciones') or []) if r.get('frente') == 'business'}
def _pares_corte_extra(cortes, extras):
    cs = sorted(cortes); out = {}
    if not cs: return out
    xs = sorted(x for x in extras if x > cs[0])
    for c in cs:
        e = next((x for x in xs if x > c), None)
        if e: xs.remove(e)
        out[c] = e
    return out
REC_CORTE_BIZ = _pares_corte_extra(CORTES_BIZ, list(EXTRA_BIZ_V6) + list(DOBLE_BIZ))
# v7.05d: la regla que cortó cada día (frentes.cortes › por; = fechasV6.porCorteDe): sin «por», «orden de corte del 📌: el día no dio»
POR_CORTE = {c['fecha']: (c.get('porFrente') or {}).get('business') or c.get('por') for c in ((json.loads((Path(__file__).resolve().parent / '_fechas_v6.json').read_text(encoding='utf-8')).get('frentes') or {}).get('cortes') or [])}

def ts_str(s): return json.dumps(s, ensure_ascii=False)

def yt_search(q):
    return 'https://www.youtube.com/results?search_query=' + re.sub(r'\s+', '+', q.strip())

# ─── v6.02c (18-oct-2026): sustitutos verificados (libroN → url) — ver la bitácora de arriba ───
YT_OVERRIDE = {
    143: 'https://www.youtube.com/watch?v=Bmc0ERKfjP0',  # Spark: era una búsqueda → Talks at Google «In Spark | Dr. John Ratey» (49:12)
    4: 'https://www.youtube.com/watch?v=I-t-7lTw6mA',    # In Defense of Food: nHR8B8V2v9s CAÍDO → Talks at Google «In Defense of Food | Michael Pollan» (59:13)
    1: 'https://www.youtube.com/watch?v=YpllomiDMX0',    # The Obesity Code: RzeLu23_XjE CAÍDO → Jason Fung «The Obesity Code Lecture (Why do we get Fat?) Part 1» (58:50)
    2: 'https://www.youtube.com/watch?v=H8eBCOWQoio',    # Outlive: UbQvc8QrnJw CAÍDO → Talks at Google «Peter Attia | Outlive: The Science & Art of Longevity» (1:00:43)
    7: 'https://www.youtube.com/watch?v=H8eBCOWQoio',    # Outlive (capítulo hormonal): mismo sustituto
    9: 'https://www.youtube.com/watch?v=LJ9Ae_j_kjI',    # The Circadian Code: dhrQqaH_M6Q NO REPRODUCIBLE → Salk Institute «Satchin Panda – Circadian Theory of Health» (55:08)
    10: 'https://www.youtube.com/watch?v=H1T5uMeYv9Q',   # The Feeling Good Handbook: 5Bgufm9VwfU CAÍDO → TEDxReno «Feeling good | David Burns» (17:57)
    11: 'https://www.youtube.com/watch?v=MB5IX-np5fE',   # Lost Connections: hiDeEu9a_UA CAÍDO → TED «This could be why you're depressed or anxious | Johann Hari» (20:32)
    12: 'https://www.youtube.com/watch?v=0gks6ceq4eQ',   # How Emotions Are Made: era una búsqueda → TED «You aren't at the mercy of your emotions | Lisa Feldman Barrett» (18:29)
    16: 'https://www.youtube.com/watch?v=L-q-tSHo9Ho',   # Come As You Are: hd2oXclE15U CAÍDO → TED «The truth about unwanted arousal | Emily Nagoski» (15:17)
    17: 'https://www.youtube.com/watch?v=sa0RUmGTCYY',   # Mating in Captivity: JM3yjVTmUoY (2:09 «Full Audiobook Free») → TED «The secret to desire in a long-term relationship | Esther Perel» (19:10)
    18: 'https://www.youtube.com/watch?v=_Z88IZ6Vhl8',   # Attached: 3s65q2rTFRk (2:28 «Full Audiobook Free») → The Seekers Forum «How Attachment Works, With Amir Levine» (45:47)
}

# ─── audiolibros verificados de la Biblioteca del Fundador (n → url) ───
def audio_por_n():
    src = (ROOT / 'src' / 'lib' / 'bibliotecaNiveles.ts').read_text(encoding='utf-8')
    out = {}
    for m in re.finditer(r"\{ n: (\d+), titulo: '((?:[^'\\]|\\.)*)'.*?\}", src):
        n = int(m.group(1)); body = m.group(0)
        yt = re.search(r"audioYoutube: '([^']*)'", body)
        sp = re.search(r"audioSpotify: '([^']*)'", body)
        out[n] = (yt.group(1) if yt else None) or (sp.group(1) if sp else None)
    return out

def fila(d, fecha, wd, materia, lectura, accion, mn, libroN, yt, modo=None):
    r = '{d:%d,fecha:%s,wd:%s,materia:%s,lectura:%s,accion:%s,min:%d,libroN:%s,yt:%s' % (
        d, ts_str(fecha), ts_str(wd), ts_str(materia), ts_str(lectura), ts_str(accion), mn,
        'null' if libroN is None else libroN, 'null' if yt is None else ts_str(yt))
    if modo: r += ',modo:%s' % ts_str(modo)
    return r + '}'

for k in ('lectura', 'accion'):
    pass

# ═══════════════════════════════ v3 L ═══════════════════════════════
def gen_v3(start_iso):
    if not re.match(r'^20\d\d-\d\d-\d\d$', start_iso): raise SystemExit('START inválido (YYYY-MM-DD): ' + start_iso)
    plan = json.loads((ROOT / 'DATA' / 'BUSINESS' / 'plan_pulso_v3_L.json').read_text(encoding='utf-8'))
    work = plan['dias']
    for r in work:
        for k in ('lectura', 'accion'):
            if '{' in r[k] or '}' in r[k]: raise SystemExit('llaves dentro de un string (rompe remap_inicio.js): ' + r[k])
    assert len(work) == 84, 'v3 L espera 84 filas de trabajo (remap_inicio.js las exige), hay %d' % len(work)
    audio = audio_por_n()
    lect = [r for r in work if r['modo'] != 'OUTPUT']
    outs = [r for r in work if r['modo'] == 'OUTPUT']
    # v6.09 (16-nov-2026 · hallazgo joseph 5 de la revisión): cada OUTPUT exige las lecturas que lo preceden en el JSON (su módulo). Con el D1 en martes
    #   (lun 16 sin sesión) la 4.ª lectura de cada semana de F1 corría al lunes y el OUTPUT del viernes iba ANTES de ella (lectura → síntesis roto). REGLA:
    #   hasta TRANS_HASTA (F1 + transición), un viernes cuyo OUTPUT aún no tiene todas sus lecturas lleva la lectura que falta y el OUTPUT va el siguiente
    #   día hábil (lunes), en cuanto se cumple; desde el lun 4-ene la regla no entra (las fechas y la D de 2027 son las de la v6.08). Con un D1 en lunes
    #   (v6.00-v6.08) ningún viernes queda corto: se reproduce igual.
    req, nl = {}, 0
    for r in work:
        if r['modo'] == 'OUTPUT': req[id(r)] = nl
        else: nl += 1
    leidas, diferido = 0, False
    MIN = {'L': 25, 'CRITICA': 25, 'OUTPUT': 40}

    rows, d = [], 1
    cur = dt.date.fromisoformat(start_iso)
    DESC_FINDE = 'DÍA LIBRE TOTAL (fin de semana). Sin actividad — descanso real; el sueño/descanso consolida lo estudiado (Walker). Las notas se re-leen el lunes en 10 min.'
    while lect or outs:
        iso = cur.isoformat(); wd = WD[cur.weekday()]
        if cur.weekday() >= 5 and iso not in EXTRA_BIZ_V6:  # v6.10: salvo un día extra de fin de semana (corrida_s1.extra › business)
            rows.append(fila(d, iso, wd, 'DESCANSO', DESC_FINDE, '', 0, None, None, 'DESCANSO'))
        elif iso in SIN_SESION_V6:  # v6.09: día hábil SIN SESIÓN (lun 16-nov): DESCANSO; la lectura de ese día va al siguiente hábil
            rows.append(fila(d, iso, wd, 'DESCANSO', 'SIN SESIÓN (%s): hoy no hay Business (el plan arranca el siguiente día hábil). Sin lectura ni output.' % iso, '', 0, None, None, 'DESCANSO'))
        elif iso in SKIP_FIJOS or iso in SKIP_V6:
            rows.append(fila(d, iso, wd, 'DESCANSO', 'FERIADO (%s): día libre. Sin lectura ni output.' % iso, '', 0, None, None, 'DESCANSO'))
        elif iso in PROTEGIDOS_V6 or iso == D2_ENCAPS:  # v6.08: PROTEGIDOS y D-2 del ENCAPS (ver arriba)
            motivo = PROTEGIDOS_V6.get(iso) or 'D-2 del ENCAPS (dress rehearsal)'
            rows.append(fila(d, iso, wd, 'DESCANSO', 'DÍA PROTEGIDO (%s · %s): sin Business. Sin lectura ni output; el plan sigue el siguiente día hábil.' % (iso, motivo), '', 0, None, None, 'DESCANSO'))
        elif iso in CORTES_BIZ:  # v7.05a: corte del día (orden del 📌): DESCANSO; su lectura va a la próxima sesión
            _dc = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']; _mc = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
            _fc = lambda x: '%s %d-%s' % (_dc[dt.date.fromisoformat(x).weekday()], int(x[8:]), _mc[int(x[5:7]) - 1])
            _e = REC_CORTE_BIZ.get(iso)  # v7.05d: el día extra que recupera ESTE corte (antes, el 1.º posterior: con dos cortes, los dos decían sáb 26-dic)
            _rec = (' y la sesión que falta se recupera el %s a las %s' % (_fc(_e), EXTRA_BIZ_V6[_e].split('-')[0])) if _e else ' (sin día que la recupere: el plan se corre una sesión y su fin, un hábil)'
            rows.append(fila(d, iso, wd, 'DESCANSO', 'CORTADO hoy (%s): no hay Business; su lectura va en la próxima sesión%s. Sin lectura ni output.' % (POR_CORTE.get(iso) or 'orden de corte del 📌: el día no dio', _rec), '', 0, None, None, 'DESCANSO'))
        else:
            # viernes → OUTPUT (si quedan); L-J → lectura (si quedan); si una cola se agota, sigue la otra
            # v6.09: en F1 / transición el OUTPUT nunca antes de su última lectura (req): viernes corto → lectura y el OUTPUT al siguiente hábil
            listo = bool(outs) and leidas >= req[id(outs[0])]
            if cur.weekday() == 4 and outs and (listo or iso > TRANS_HASTA or not lect): r = outs.pop(0); diferido = False
            elif cur.weekday() != 4 and diferido and listo and iso <= TRANS_HASTA: r = outs.pop(0); diferido = False
            elif lect:
                if cur.weekday() == 4 and outs: diferido = True
                r = lect.pop(0); leidas += 1
            else: r = outs.pop(0)
            if iso in DOBLE_BIZ:  # v7.06: dos lecturas SEGUIDAS del mismo libro en los 25′ de hoy
                if not lect or r['modo'] != 'L' or lect[0]['modo'] != 'L' or lect[0].get('libroN') != r.get('libroN'): raise SystemExit('v7.06: el día doble %s no lleva dos lecturas seguidas del mismo libro' % iso)
                r2 = lect.pop(0); leidas += 1
                t1, t2 = r['lectura'].split(': ', 1), r2['lectura'].split(': ', 1)
                r = dict(r, lectura='%s + %s — las dos lecturas de hoy en una: %s · %s' % (t1[0], re.sub(r'^.*?(parte|cap)', r'\1', t2[0]), t1[1], t2[1]), accion='%s · %s' % (r['accion'], r2['accion']))
            n = r.get('libroN')
            yt = None
            if n is not None:
                yt = YT_OVERRIDE.get(n) or audio.get(n) or yt_search('%s %s resumen español' % (r.get('libro', ''), r.get('autor', '')))
            if iso in EXTRA_BIZ_V6:  # v6.10: el día extra de fin de semana lleva una fila con los minutos de su franja (lectura 25′; un OUTPUT no cabe ahí)
                a, b = EXTRA_BIZ_V6[iso].split('-'); mfr = (int(b[:2]) * 60 + int(b[3:])) - (int(a[:2]) * 60 + int(a[3:]))
                if r['modo'] == 'OUTPUT' or MIN[r['modo']] != mfr: raise SystemExit('v6.10: el día extra %s (%s, %d min) recibe %s de %d min' % (iso, EXTRA_BIZ_V6[iso], mfr, r['modo'], MIN[r['modo']]))
            rows.append(fila(d, iso, wd, r['materia'], r['lectura'], r['accion'], MIN[r['modo']], n, yt, r['modo']))
        d += 1; cur += dt.timedelta(days=1)
    total = len(rows); fin = rows[-1].split('fecha:"')[1].split('"')[0]
    n_work = sum(1 for x in rows if 'materia:"DESCANSO"' not in x)
    n_doble = sum(1 for f in DOBLE_BIZ if f >= start_iso)
    assert n_work == 84 - n_doble  # v7.06: cada día doble junta dos lecturas en una fila
    meta_comment = 'generado START=%s · SÁB y DOM LIBRES + feriados, protegidos y D-2 del ENCAPS fuera · 84 trabajo + %d descansos' % (start_iso, total - 84)
    ts = '''/**
 * businessStudyPlan.ts — Plan "Estudio Pulso" v3 L (%d filas = 84 de trabajo + %d DESCANSO sáb/dom/feriados).
 * GENERADO por DATA/_scripts/gen_business_plan.py desde DATA/BUSINESS/plan_pulso_v3_L.json — NO editar a mano.
 * Regenerar: python DATA/_scripts/gen_business_plan.py YYYY-MM-DD (re-fechado en corrimientos: remap_inicio.js, bloque Business).
 *
 * Formato L (5-sep-2026, Palmerton cero puntos ciegos): SIN franja en el horario v5.7. 20-25 min/día de
 * audiolibro/lectura en los huecos (L-J) + 1 OUTPUT pequeño el viernes (25-40 min). Solo lo que no cubren
 * AURUM (marketing/ventas) ni LIVIANO_ACADEMIA (obesidad/GLP-1): BIOLOGIA · SUEÑO · MENTAL · FOCO · PAREJA
 * + OUTPUT; PESO = Biblioteca del Fundador nivel 3-4 (Hungry Brain, Burn, Outlive) y PESO/HORMONAL en modo
 * CRITICA ("lectura crítica: contrastar con la Academia / CURVA_ACADEMIA"). Tracker semanal = Metricas_v2.
 * Links = audiolibro verificado de bibliotecaNiveles.ts o búsqueda real de YouTube (libro + autor).
 */
export type BizModo = 'L' | 'CRITICA' | 'OUTPUT' | 'DESCANSO';
export interface DiaBiz {
  d: number; fecha: string; wd: string; materia: string;
  lectura: string; accion: string; min: number;
  libroN: number | null; yt: string | null;
  modo?: BizModo; // L = lectura en huecos · CRITICA = contrastar con la Academia · OUTPUT = viernes · (ausente en DESCANSO regenerados por remap)
}

export const BIZ_META = {
  inicio: '%s', fin: '%s', totalDias: %d, // %s
  bloque: 'Formato L · 20-25 min/día en huecos (audiolibro/lectura, L-J) + 1 output el viernes · sin franja en el horario v5.7',
  minLectura: 25, minOutput: 40,
};

/** Micro-estructura del formato L (no es un bloque del Calendar: son tus huecos). */
export const BIZ_FRANJAS = [
  { hora: '0–2 min', fase: 'OBJETIVO: leer la lectura de hoy y la acción; abrir el audiolibro o el libro', tipo: 'prep' },
  { hora: '2–20 min', fase: 'ESCUCHAR / LEER en el hueco (coche, cola, gimnasio, comida) — un solo tramo del libro', tipo: 'read' },
  { hora: '20–25 min', fase: 'CERRAR: nota de 3 líneas en Obsidian o 1 tarjeta de mecanismo (¿por qué?), no datos sueltos', tipo: 'anki' },
  { hora: 'viernes 25–40 min', fase: 'OUTPUT: 1 entregable pequeño y TERMINADO (1 página, guion, tabla, tarjetas) + fila del tracker semanal', tipo: 'apply' },
];

/** Tracker semanal (hoja Metricas_v2 del xlsx original) — se llena el viernes junto al OUTPUT. */
export const BIZ_TRACKER = [
  { metrica: 'Sueño 7-8 h', meta: '≥ 6/7 días' },
  { metrica: 'Ejercicio (fuerza 2x + zona 2)', meta: '≥ 5/7 días' },
  { metrica: 'Comida real (Pollan)', meta: '≥ 6/7 días' },
  { metrica: 'Score biológico semanal', meta: '≥ 85%%' },
  { metrica: 'Lecturas L completadas', meta: '≥ 4/4' },
  { metrica: 'Output semanal terminado', meta: '1' },
  { metrica: 'Regla', meta: '< 80%% dos semanas seguidas → ajustar el plan (Metricas_v2)' },
];

export const BIZ_DIAS: DiaBiz[] = [%s];

export function bizDiaDe(fechaISO: string): DiaBiz | undefined { return BIZ_DIAS.find(x => x.fecha === fechaISO); }
export function bizPrevio(d: DiaBiz): DiaBiz | undefined { return BIZ_DIAS.find(x => x.d === d.d - 1); }
export function biz7d(fromD: number): DiaBiz[] { return BIZ_DIAS.filter(x => x.d >= fromD && x.d < fromD + 7); }
/** Modo efectivo de un día (los DESCANSO regenerados por remap no traen `modo`). */
export function bizModo(x: DiaBiz): BizModo { return x.modo || (x.materia === 'DESCANSO' ? 'DESCANSO' : x.materia === 'OUTPUT' ? 'OUTPUT' : 'L'); }

/** color por materia (paleta Pulso: oro + acentos) */
export const BIZ_MATERIA_COLOR: Record<string, string> = {
  MARKETING: '#D9BE8A', BIOLOGIA: '#3FB984', META: '#7BB1FF', PESO: '#3FB984',
  HORMONAL: '#E8A0BF', 'SUEÑO': '#8FB6E8', MENTAL: '#A78BFA', FOCO: '#F5A623',
  PAREJA: '#E5708A', SINTESIS: '#D9BE8A', OUTPUT: '#D9BE8A', DESCANSO: '#8F9097',
};
export const bizColor = (m: string) => BIZ_MATERIA_COLOR[m] || '#D9BE8A';
''' % (total, total - 84, start_iso, fin, total, meta_comment, ','.join(rows))
    if CHECK:  # v6.10: --check = compara con el .ts en disco sin escribir (CRLF/LF indiferente)
        disco = OUT.read_text(encoding='utf-8').replace(chr(13) + chr(10), chr(10))
        if disco != ts.replace(chr(13) + chr(10), chr(10)): raise SystemExit('✗ %s NO está al día: python DATA/_scripts/gen_business_plan.py %s' % (OUT.relative_to(ROOT), start_iso))
        print('✓ %s al día · %d filas · fin %s' % (OUT.relative_to(ROOT), total, fin)); return
    OUT.write_text(ts, encoding='utf-8')
    mats = {}
    for r in work: mats[r['materia']] = mats.get(r['materia'], 0) + 1
    vie_out = sum(1 for x in rows if 'wd:"Vie"' in x and 'materia:"OUTPUT"' in x)
    no_vie = [x.split('fecha:"')[1].split('"')[0] for x in rows if 'materia:"OUTPUT"' in x and 'wd:"Vie"' not in x and x.split('fecha:"')[1].split('"')[0] <= TRANS_HASTA]
    print('OK v3 L → %s' % OUT.relative_to(ROOT))
    print('  inicio %s · fin %s · total %d filas · 84 trabajo · %d descansos (finde + feriados)' % (start_iso, fin, total, total - 84))
    print('  outputs en viernes: %d/%d · materias: %s' % (vie_out, sum(1 for x in rows if 'materia:"OUTPUT"' in x), mats))
    if no_vie: print('  v6.09 · OUTPUT de F1 tras su última lectura (no en viernes): %s' % ', '.join(no_vie))
    prot = [x.split('fecha:"')[1].split('"')[0] for x in rows if 'DÍA PROTEGIDO (' in x]
    if prot: print('  v6.08 · días protegidos / D-2 del ENCAPS dentro del plan (DESCANSO): %s' % ', '.join(prot))

# ═══════════════════════════════ v2 legado (xlsx) ═══════════════════════════════
def gen_v2():
    d = json.load(open(ROOT / 'DATA/BUSINESS/_scrape/plan_pulso_v2.json', encoding='utf-8'))
    cal = d['Calendario']
    MES = {'ene':1,'feb':2,'mar':3,'abr':4,'may':5,'jun':6,'jul':7,'ago':8,'sep':9,'oct':10,'nov':11,'dic':12,
           'jan':1,'apr':4,'aug':8,'dec':12}
    def iso(f):
        m = re.match(r'(\d{1,2})-([a-z]+)-(\d{2})', f.strip().lower())
        if not m: return None
        dd, mes, yy = int(m.group(1)), MES.get(m.group(2)[:3]), 2000+int(m.group(3))
        return f'{yy}-{mes:02d}-{dd:02d}' if mes else None
    LIBROS = [
     (1,'obesity code'),(2,'outlive'),(3,'ozempic'),(4,'in defense of food'),(5,'hormone cure'),
     (6,'estrogen matters'),(8,'why we sleep'),(9,'circadian code'),(10,'feeling good'),
     (11,'lost connections'),(12,'how emotions are made'),(13,'adhd 2.0'),(14,'driven to distraction'),
     (15,'smart but scattered'),(16,'come as you are'),(17,'mating in captivity'),(18,'attached'),
     (19,'sex-starved'),(20,'$100m offers'),(21,'$100m leads'),(22,'$100m money models'),
     (23,'influence'),(24,'dotcom secrets'),(25,'expert secrets'),(26,'storybrand'),
     (27,'breakthrough advertising'),(28,'ultralearning'),
    ]
    AUTOR = {1:'Jason Fung',2:'Peter Attia',3:'Alexandra Sowa',4:'Michael Pollan',5:'Sara Gottfried',
     6:'Avrum Bluming',8:'Matthew Walker',9:'Satchin Panda',10:'David Burns',11:'Johann Hari',
     12:'Lisa Feldman Barrett',13:'Hallowell Ratey',14:'Hallowell Ratey',15:'Dawson Guare',
     16:'Emily Nagoski',17:'Esther Perel',18:'Levine Heller',19:'Weiner Davis',20:'Alex Hormozi',
     21:'Alex Hormozi',22:'Alex Hormozi',23:'Robert Cialdini',24:'Russell Brunson',25:'Russell Brunson',
     26:'Donald Miller',27:'Eugene Schwartz',28:'Scott Young'}
    TITULO = {n:t for n,t in LIBROS}
    def libro_de(lectura):
        low = lectura.lower()
        for n, kw in LIBROS:
            if kw in low: return n
        return None
    dias = []
    for r in cal:
        if r[0].strip().isdigit():
            dnum = int(r[0])
            if dnum > 4: continue
            fecha, wd, mat, lect, acc, mn = r[1], r[2], r[3], r[4], r[5], r[6]
        elif len(r) > 6 and r[1].strip().isdigit():
            dnum = int(r[1])
            fecha, wd, mat, lect, acc, mn = r[2], r[3], r[4], r[5], r[6], '120'
        else:
            continue
        f = iso(fecha)
        if not f: continue
        n = libro_de(lect)
        dias.append({'d': dnum, 'fecha': f, 'wd': wd.strip(), 'materia': mat.strip(), 'lectura': lect.strip(),
                     'accion': (acc or '').strip(),
                     'min': int(re.sub(r'\D','', mn) or 0) if str(mn).strip() else (0 if mat.strip()=='DESCANSO' else 120),
                     'libroN': n, 'yt': yt_search(f'{TITULO[n]} {AUTOR[n]} resumen español') if n else None})
    dias.sort(key=lambda x: x['d'])
    seen = set(); clean = []
    for x in dias:
        if x['d'] in seen: continue
        seen.add(x['d']); clean.append(x)
    assert clean[0]['d'] == 1 and clean[-1]['d'] == 96 and len(clean) == 96, f"calendario incompleto: {len(clean)}"
    rows = [fila(x['d'], x['fecha'], x['wd'], x['materia'], x['lectura'], x['accion'], x['min'], x['libroN'], x['yt']) for x in clean]
    ts = '''/**
 * businessStudyPlan.ts — Plan DÍA A DÍA "Estudio Pulso" (96 días · 28-may → 31-ago-2026) — LEGADO v2 (xlsx).
 * GENERADO por DATA/_scripts/gen_business_plan.py --v2 desde plan_estudio_pulso_v2_mejorado.xlsx. NO editar a mano.
 */
export type BizModo = 'L' | 'CRITICA' | 'OUTPUT' | 'DESCANSO';
export interface DiaBiz {
  d: number; fecha: string; wd: string; materia: string;
  lectura: string; accion: string; min: number;
  libroN: number | null; yt: string | null; modo?: BizModo;
}
export const BIZ_META = {
  inicio: '2026-05-28', fin: '2026-08-31', totalDias: 96, // legado v2 · bloque 2h/día
  bloque: '2h/día · prep → lectura activa → descanso → aplicación → Anki/Feynman',
  minLectura: 120, minOutput: 120,
};
export const BIZ_FRANJAS = [
  { hora: '0–5 min', fase: 'PREPARACIÓN: cerrar todo, modo avión, agua, lápiz + Obsidian + libro', tipo: 'prep' },
  { hora: '5–55 min', fase: 'SESIÓN 1 · LECTURA ACTIVA: highlighter + notas en tus palabras (Cornell)', tipo: 'read' },
  { hora: '55–65 min', fase: 'DESCANSO REAL: caminar 5 min, agua, sin celular (modo difuso · Oakley)', tipo: 'rest' },
  { hora: '65–110 min', fase: 'SESIÓN 2 · APLICACIÓN: producir el output operativo del día (protocolo/copy)', tipo: 'apply' },
  { hora: '110–120 min', fase: 'CIERRE: 3-5 cards Anki + auto-explicación oral (Feynman)', tipo: 'anki' },
];
export const BIZ_TRACKER: { metrica: string; meta: string }[] = [];
export const BIZ_DIAS: DiaBiz[] = [%s];
export function bizDiaDe(fechaISO: string): DiaBiz | undefined { return BIZ_DIAS.find(x => x.fecha === fechaISO); }
export function bizPrevio(d: DiaBiz): DiaBiz | undefined { return BIZ_DIAS.find(x => x.d === d.d - 1); }
export function biz7d(fromD: number): DiaBiz[] { return BIZ_DIAS.filter(x => x.d >= fromD && x.d < fromD + 7); }
export function bizModo(x: DiaBiz): BizModo { return x.modo || (x.materia === 'DESCANSO' ? 'DESCANSO' : x.materia === 'OUTPUT' ? 'OUTPUT' : 'L'); }
export const BIZ_MATERIA_COLOR: Record<string, string> = {
  MARKETING: '#D9BE8A', BIOLOGIA: '#3FB984', META: '#7BB1FF', PESO: '#3FB984',
  HORMONAL: '#E8A0BF', 'SUEÑO': '#8FB6E8', MENTAL: '#A78BFA', FOCO: '#F5A623',
  PAREJA: '#E5708A', SINTESIS: '#D9BE8A', OUTPUT: '#D9BE8A', DESCANSO: '#8F9097',
};
export const bizColor = (m: string) => BIZ_MATERIA_COLOR[m] || '#D9BE8A';
''' % (','.join(rows))
    OUT.write_text(ts, encoding='utf-8')
    print('OK v2 legado: 96 días')

CHECK = '--check' in sys.argv[1:]
if __name__ == '__main__':
    args = [a for a in sys.argv[1:]]
    if '--v2' in args: gen_v2()
    else: gen_v3(next((a for a in args if re.match(r'^20\d\d-\d\d-\d\d$', a)), '2026-12-21'))  # v7.03 (19-dic-2026, «reestructura o corre a partir del 21 todo… desde 0»; _fechas_v6.json › frentes.inicio): default = lun 21-dic · v7.02 (12-dic-2026, «todo inicia el 14»; _fechas_v6.json › frentes.inicio): default = lun 14-dic · v7.01 (5-dic-2026): default = lun 7-dic · v7.00 (28-nov-2026): default = lun 30-nov (reorganización final: todo arranca el D1; corrida_s1 vacía → sin filas SIN SESIÓN ni días extra) → 127 filas lun 30-nov → lun 5-abr-2027 · v6.09: default = lun 16-nov, SIN SESIÓN (fila DESCANSO: la numeración D y 2027 siguen iguales a la v6.08; 1.ª lectura mar 17) · v6.08: D1 lun 16-nov (v6.07: 2026-11-09 · v6.06: 2026-11-02 · v6.05: 2026-10-26 · antes 2026-09-07, v5.6)
