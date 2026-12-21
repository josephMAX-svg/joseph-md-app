/**
 * mirDailyPlan.ts — Plan DÍA A DÍA MIR (ProMIR), 1 tema atómico/día, 1ª vuelta.
 * v6.06 (31-oct-2026 · corrimiento D1 = lun 2-nov; la semana lun 26 → vie 30-oct no se estudió · Joseph: «todo comienza el 2 de noviembre … corre
 * nada más, corre también las fechas límite … para no perder materias, tan solamente corre»): D1 = lun 2026-11-02 → D78 lun 2027-02-22 (D76 jue 18-feb ·
 * D77 mini-MIR vie 19-feb) · mismos 78 temas en el mismo orden (+5 hábiles) · el mantenimiento arranca el mar 23-feb (mirMantenimiento.ts: 59 filas
 * mar 23-feb → mar 18-may —las mismas 47 lun-jue + 10 viernes + los sáb 8 y 15-may, ya en el SERUMS— + extensión mié 19-may → vie 22-oct, 135 filas +
 * 9 repuestas tras el examen Step 1, mar 26-oct → vie 5-nov-2027 = 203 sesiones, las mismas que la v6.05; ver la cabecera de mirMantenimiento.ts).
 * v6.05 (24-oct-2026 · corrimiento D1 = lun 26-oct; del 19 al 25-oct sin estudio · Joseph: «todo inicia el lunes 26 … no quites temas, solamente
 * corre lo que está faltando»): D1 = lun 2026-10-26 → D78 lun 2027-02-15 (D77 mini-MIR vie 12-feb) · mismos 78 temas en el mismo orden (+3 hábiles)
 * · el mantenimiento arranca el mar 16-feb (mirMantenimiento.ts: 58 filas mar 16-feb → mar 11-may —47 lun-jue + 10 viernes + el sáb 8-may— + extensión
 * mié 12-may → vie 22-oct, 141 filas + 4 repuestas tras el examen Step 1, mar 26 → vie 29-oct-2027 = 203 sesiones, las mismas que la v6.04).
 * v6.03 (20-oct-2026 · corrimiento D1 = mié 21-oct; no se estudió lun 19 ni mar 20-oct · Joseph: «simplemente corre, no modifiques ni comprimas
 * temas ni exámenes, alarga las fechas límite»): D1 = mié 2026-10-21 → D78 mié 2027-02-10 (D77 mini-MIR mar 9-feb) · mismos 78 temas en el mismo
 * orden (+2 hábiles) · el mantenimiento arranca el jue 11-feb (mirMantenimiento.ts: 57 filas jue 11-feb → jue 6-may + extensión vie 7-may → vie
 * 24-sep, 121 filas + 11 repuestas tras el examen Step 1, mar 28-sep → mar 12-oct-2027).
 * v6.02 (17-oct-2026 · corrimiento D1 = lun 19-oct; no se estudió lun 12 → vie 16-oct): D1 = lun 2026-10-19 → D78 lun 2027-02-08 (D77
 * mini-MIR vie 5-feb) · mismos 78 temas en el mismo orden · el mantenimiento arranca el mar 9-feb (mirMantenimiento.ts: 57 filas
 * mar 9-feb → mar 4-may + extensión mié 5-may → vie 24-sep, 123 filas).
 * v6.01 (10-oct-2026 · corrimiento D1 = lun 12-oct; no se estudió mié 7 → vie 9-oct): D1 = lun 2026-10-12 → D78 lun 2027-02-01 (D77
 * mini-MIR vie 29-ene) · mismos 78 temas en el mismo orden · el mantenimiento arranca el mar 2-feb (mirMantenimiento.ts: 57 filas
 * mar 2-feb → mar 27-abr + extensión mié 28-abr → vie 24-sep). v6.00 = v5.20 en fechas:
 * v5.20 · Palmerton v3 (6-oct-2026): D1 = mié 2026-10-07 → D78 mié 2027-01-27 (76 temas + D77
 * mini-MIR mar 26-ene (= día UWSA2) + D78 corrección), L-V, sáb+dom libres, salta 25-dic/31-dic/1-ene (cruza a enero: el
 * mantenimiento ene-abr arranca el hábil siguiente, jue 28-ene; mirSesionDe() prioriza el plan si solapan).
 * (v5.19: D1 mar 2026-10-06 → D78 mar 2027-01-26; mini-MIR lun 25-ene; mantenimiento desde el mié 27-ene · v5.18: D1 lun 2026-10-05 → D78 lun 2027-01-25; mini-MIR vie 22-ene; mantenimiento desde el mar 26-ene · v5.17: D1 jue 2026-10-01 → D78 jue 2027-01-21; mantenimiento desde el vie 22-ene · v5.16: D1 lun 2026-09-28 → D78 lun 2027-01-18; mantenimiento desde el mar 19-ene.)
 *
 *  · Selección de capítulos = top-N por Peso MIR (mirDetalleData) + núcleo rabi_94 forzado.
 *  · Orden de bloques (v7.02b, 12-dic-2026 · ENAM-primero: el MIR es también la vía para el ENAM, ASPEFAM):
 *    Epi/Bioética → Infecto → Pedia → Gine → Gastro → Cardio → Endo → Neumo → Hemato → Neuro → Nefro → Psiq → Reuma.
 *    Ya no se alinea con el Step 1 (mirUsmleBridge solo informa). Prioridad ENAM (gen_mir_daily.js › BLOQUES[].prioridad: esos capítulos
 *    abren el bloque en ese orden y sustituyen al de menor peso que no sea núcleo rabi_94 ni prioridad ni `protegidos`; el assert de
 *    cobertura ≥ 90 % sigue).
 *    gen_mir_daily.js no está versionado (STUDY_HUB/_scrape/ en .gitignore): para reproducir el plan, las prioridades son (12-dic-2026):
 *      Infecciosas (num 7, 8 días) = Infecciones tropicales → Tuberculosis → Infección por el virus de la inmunodeficiencia humana →
 *        Infecciones de transmisión sexual, con `protegidos: ['Sepsis. Infecciones nosocomiales']` (Sepsis/shock = ENAM Emergencias +
 *        SERUMS: ninguna prioridad la desplaza y conserva su sitio natural, D12) → la ITS sustituye a hongos (4,73), el no-núcleo de menor peso que no está
 *        protegido (Sepsis, 4,48, va en `protegidos`).
 *      Pediatría (num 24, 7) = Neonatología → Desarrollo y nutrición → Vacunación infantil → Patología del aparato respiratorio →
 *        Patología aparato digestivo → Patología infecciosa.
 *      GO (num 14, 8) = Control de la gestación → Complicaciones maternas de la gestación → Parto → Infecciones y embarazo →
 *        Hemorragia en la gestación → «Patología benigna y lesiones preinvasivas del cuello del útero. Infección por el virus» (título
 *        truncado tal como viene en promir_full_temario.json), con `prioridadDesplazaNucleo: true`. Parto ocupa el hueco que el top-8 daba
 *        a SOP. El cuello uterino entra por el TAMIZAJE (ENCAPS + ENAM): en ProMIR lo trata el cap. 14 (§3.2 vacunas · §3.3 cribado ·
 *        §3.4 tratamiento de CIN), no el 15 «Cáncer de cuello uterino» (invasor). Todo lo no obstétrico del top-8 es núcleo, así que
 *        desplaza al núcleo de menor peso, endometrio; el núcleo «Cáncer de cuello uterino» queda fuera por la prioridad.
 *      Reumatología (num 28, 3) = Artritis reumatoide → Lupus eritematoso sistémico. Síndrome antifosfolípido (+ Vasculitis por peso:
 *        con «Artropatías por cristales» de 3.º la cobertura caía al 68 %; regla del plan «AR + LES + el de más peso»).
 *    (Hasta la v7.02: cada asignatura precedía ~1 semana a su sistema Step 1: Epi/Bioética → Cardio → Neumo → Nefro → Gastro → Endo → Neuro → Hemato → Infecto → Gine → Reuma → Pedia → Psiq.)
 *  · Bloque Calendar (NO cambia): 15:15–15:30 Evaluación Anclada · 15:30–16:15 Deep Work Mini.
 *    Interior rebalanceado (Palmerton, preguntas > lectura): eval 4Q multi-temporal (2Q D-1 + 2 slots
 *    dinámicos: mirEvalLog.mirAnclasDinamicas prioriza temas 'caliente' del gate; sin log = D-3 + D-7) →
 *    Anki → log → pre-test 5Q ciegas (se registra) → lectura dirigida a los gaps (Whole Page Rule) →
 *    6Q comentadas (máx. 8) Rule-In→Rule-Out (se registran, kind 'quiz') → ≤4 APEX. 15-17 Q/día.
 *    (v6.09b: antes «8-10Q comentadas · 17-19 Q/día»; a 77 s + 30 s de comentario, 6Q ≈ 10,7′ caben en los 12′ de las 15:53.)
 *  · v3b (12-sep-2026): campo opcional `delta:true` en las filas con delta-España previsible (DELTA_CAPIDS
 *    del generador · DATA/MIR/DELTA_ESPANA.md) → chip 🇪🇸 en HOY. Solo se emite cuando es true.
 *  · Tiempo real por pregunta MIR: 210Q / 270 min ≈ 77 s (MIR_SEG_POR_Q).
 *  · Test de cierre: el 1er día de cada bloque, 15:15–15:30 = 10Q reales de la asignatura recién
 *    cerrada (≥70 % neto = consolidada · <55 % = entra a las anclas D-7). Se registra en mirEvalLog.
 *  · v6.06: del mar 23-feb al mar 18-may-2027 (59 días: 47 lun-jue + 10 viernes + los sáb 8 y 15-may, ya en el SERUMS) + extensión hasta el vie 22-oct + 9 repuestas hasta el vie 5-nov-2027 · v6.05: del mar 16-feb al mar 11-may-2027 (58 días: 47 lun-jue + 10 viernes + el sáb 8-may, ya en el SERUMS) + extensión hasta el vie 22-oct + 4 repuestas hasta el vie 29-oct-2027 · v6.03: del jue 11-feb al jue 6-may-2027 (57 días; los 4 últimos ya en el SERUMS) + extensión hasta el vie 24-sep + 11 repuestas hasta el mar 12-oct · v6.02: del mar 9-feb al mar 4-may-2027 (57 días; los 2 últimos ya en el SERUMS) + extensión hasta el vie 24-sep · v6.01: del mar 2-feb al mar 27-abr-2027 (57 días) + extensión hasta el vie 24-sep · v6.00: jue 28-ene → jue 22-abr (57) + extensión vie 23-abr → vie 24-sep · Del jue 28-ene al jue 22-abr-2027 (v5.20: 58 días; sin sesión los días protegidos lun 22-feb · mar 9 · mié 10-mar · v5.19: 27-ene → 15-abr · v5.18: 26-ene → 14-abr · v5.17: 22-ene → 13-abr; v5.16: 19-ene → 7-abr) el bloque sigue en modo banqueo: mirMantenimiento.ts (mirSesionDe hace el fallback).
 *
 * Parte GENERADA (META/DiaMIR/DIAS/COBERTURA) entre marcadores → STUDY_HUB/_scrape/gen_mir_daily.js;
 * el resto (franjas, helpers) se edita a mano. remap_inicio.js re-fecha MIR_DIAS por regex (fecha:"…").
 * Fuente de preguntas: test del capítulo ProMIR (verificado, logueado) o cuadernillos oficiales
 * (examenesmir.com). "AMIR Test" NO está verificado → no se prescribe.
 */
import { mirMantDiaDe, DiaMIRMant } from './mirMantenimiento';
export const capUrl = (id: string) => 'https://promir.medicapanamericana.com/capitulo/' + id;
/** Tiempo real por pregunta en el MIR: 210 preguntas / 270 min = 77 s (no 90-100 s). */
export const MIR_SEG_POR_Q = 77;
/** Minutos cronometrados para n preguntas a ritmo real (redondeo a 0,5 min). */
export const mirMinutos = (nQ: number): number => Math.round((nQ * MIR_SEG_POR_Q) / 30) / 2;

// ── GENERADO por STUDY_HUB/_scrape/gen_mir_daily.js (v3 · top-N por Peso MIR + núcleo rabi_94 + prioridad ENAM v7.02b) — NO editar a mano entre marcadores ──
export const MIR_DAILY_META = {
  inicio: '2026-12-22', fin: '2027-04-15', totalDias: 78, // D1=2026-12-22 · L-V (sáb+dom libres) · 76 temas + D77 mini-MIR + D78 corrección · v7.02b orden ENAM-primero (Infecciosas → Pediatría → GO → Gastro → Cardio → resto)
  bloque: '15:15–15:30 Evaluación Anclada D-1/D-3/D-7 · 15:30–16:15 Deep Work Mini (pre-test 5Q → lectura de base en orden, sin saltar → 6Q comentadas (máx. 8) al nivel de la fase → APEX)', // v6.10 · base cero (fases: mirGuia.mirFaseDe)
  coberturaPeso: 942.81, optimoTopN: 948.73, // suma de Peso MIR % de los 76 capítulos vs óptimo top-N puro (plan previo: 744,2)
};

export interface DiaMIR {
  d: number; fecha: string; asignatura: string; num: number; rent: string;
  tema: string; capId: string; peso: number | null; vuelta: number;
  /** duración del VÍDEO RESUMEN DE LA ASIGNATURA completa (no del capítulo); solo en el 1er día del bloque */
  resumenVid: string;
  /** sistema homólogo del Step 1 (usmleStep1Daily.system / bbCh) · '—' si no hay */
  usmleSystem: string;
  /** sub-bloque Tier S de arranque: 'epi' (Epidemiología) · 'bio' (Bioética) · null resto */
  sub: 'epi' | 'bio' | null;
  /** 🇪🇸 delta-España PREVISIBLE (legislación, guías de sociedad, calendario vacunal, cribados) → chip en HOY · base: DATA/MIR/DELTA_ESPANA.md */
  delta?: boolean;
}
export const MIR_DIAS: DiaMIR[] = [{d:1,fecha:"2026-12-22",asignatura:"Epidemiología",num:8,rent:"amarilla",tema:"Estudios experimentales: Ensayo clínico",capId:"570779c9f4d68bf008dbc7b1",peso:32.22,vuelta:1,resumenVid:"36:15",usmleSystem:"Biostats/Epi",sub:"epi"},{d:2,fecha:"2026-12-23",asignatura:"Epidemiología",num:8,rent:"amarilla",tema:"Clasificación de los estudios de investigación (Tipos de estudios epidemiológicos)",capId:"570779c9f4d68bf008dbc80d",peso:24.32,vuelta:1,resumenVid:"",usmleSystem:"Biostats/Epi",sub:"epi"},{d:3,fecha:"2026-12-24",asignatura:"Epidemiología",num:8,rent:"amarilla",tema:"Evaluación de pruebas diagnósticas",capId:"570779c9f4d68bf008dbc80f",peso:13.53,vuelta:1,resumenVid:"",usmleSystem:"Biostats/Epi",sub:"epi"},{d:4,fecha:"2026-12-28",asignatura:"Medicina Legal y Bioética",num:17,rent:"amarilla",tema:"Principios de bioética y relación médico-paciente",capId:"64a3be863f62ec1dbb3e665b",peso:39.84,vuelta:1,resumenVid:"49:55",usmleSystem:"Ethics/Behavioral",sub:"bio",delta:true},{d:5,fecha:"2026-12-29",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Infecciones tropicales",capId:"570779c8f4d68bf008dbc6ec",peso:12.56,vuelta:1,resumenVid:"1:13:00",usmleSystem:"Microbiology / ID",sub:null},{d:6,fecha:"2026-12-30",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Tuberculosis",capId:"570779c9f4d68bf008dbc765",peso:8.33,vuelta:1,resumenVid:"",usmleSystem:"Microbiology / ID",sub:null,delta:true},{d:7,fecha:"2026-12-31",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Infección por el virus de la inmunodeficiencia humana (VIH)",capId:"570779c9f4d68bf008dbc7c1",peso:10.82,vuelta:1,resumenVid:"",usmleSystem:"Microbiology / ID",sub:null,delta:true},{d:8,fecha:"2027-01-02",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Infecciones de transmisión sexual",capId:"570779c9f4d68bf008dbc7bf",peso:3.98,vuelta:1,resumenVid:"",usmleSystem:"Microbiology / ID",sub:null},{d:9,fecha:"2027-01-04",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Infecciones del tracto respiratorio inferior. Neumonía aguda",capId:"570779c8f4d68bf008dbc6e8",peso:7.84,vuelta:1,resumenVid:"",usmleSystem:"Microbiology / ID",sub:null},{d:10,fecha:"2027-01-05",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Antibacterianos",capId:"570779c8f4d68bf008dbc6e6",peso:7.09,vuelta:1,resumenVid:"",usmleSystem:"Microbiology / ID",sub:null,delta:true},{d:11,fecha:"2027-01-06",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Infecciones del sistema nervioso central. Meningitis",capId:"570779c9f4d68bf008dbc81b",peso:7.09,vuelta:1,resumenVid:"",usmleSystem:"Microbiology / ID",sub:null},{d:12,fecha:"2027-01-07",asignatura:"Enfermedades Infecciosas",num:7,rent:"amarilla",tema:"Sepsis. Infecciones nosocomiales",capId:"570779c9f4d68bf008dbc763",peso:4.48,vuelta:1,resumenVid:"",usmleSystem:"Microbiology / ID",sub:null},{d:13,fecha:"2027-01-08",asignatura:"Pediatría",num:24,rent:"roja",tema:"Neonatología",capId:"570779c9f4d68bf008dbc815",peso:17.49,vuelta:1,resumenVid:"2:00:06",usmleSystem:"—",sub:null,delta:true},{d:14,fecha:"2027-01-11",asignatura:"Pediatría",num:24,rent:"roja",tema:"Desarrollo y nutrición",capId:"570779c9f4d68bf008dbc84f",peso:15.4,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null},{d:15,fecha:"2027-01-12",asignatura:"Pediatría",num:24,rent:"roja",tema:"Vacunación infantil",capId:"570779c9f4d68bf008dbc817",peso:12.27,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null,delta:true},{d:16,fecha:"2027-01-13",asignatura:"Pediatría",num:24,rent:"roja",tema:"Patología del aparato respiratorio",capId:"570779c9f4d68bf008dbc75f",peso:10.97,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null},{d:17,fecha:"2027-01-14",asignatura:"Pediatría",num:24,rent:"roja",tema:"Patología aparato digestivo",capId:"570779c8f4d68bf008dbc6e2",peso:20.63,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null},{d:18,fecha:"2027-01-15",asignatura:"Pediatría",num:24,rent:"roja",tema:"Patología infecciosa",capId:"570779c9f4d68bf008dbc7b9",peso:12.27,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null},{d:19,fecha:"2027-01-18",asignatura:"Pediatría",num:24,rent:"roja",tema:"Patología nefrourológica infantil",capId:"570779c9f4d68bf008dbc851",peso:7.83,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null},{d:20,fecha:"2027-01-19",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Control de la gestación",capId:"570779c8f4d68bf008dbc6c6",peso:5.08,vuelta:1,resumenVid:"1:39:44",usmleSystem:"Reproductive",sub:null,delta:true},{d:21,fecha:"2027-01-20",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Complicaciones maternas de la gestación",capId:"570779c9f4d68bf008dbc743",peso:6.98,vuelta:1,resumenVid:"",usmleSystem:"Reproductive",sub:null},{d:22,fecha:"2027-01-21",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Parto",capId:"570779c9f4d68bf008dbc7ff",peso:3.49,vuelta:1,resumenVid:"",usmleSystem:"Reproductive",sub:null},{d:23,fecha:"2027-01-22",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Infecciones y embarazo",capId:"570779c9f4d68bf008dbc745",peso:5.4,vuelta:1,resumenVid:"",usmleSystem:"Reproductive",sub:null,delta:true},{d:24,fecha:"2027-01-25",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Hemorragia en la gestación",capId:"570779c8f4d68bf008dbc66a",peso:8.73,vuelta:1,resumenVid:"",usmleSystem:"Reproductive",sub:null},{d:25,fecha:"2027-01-26",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Patología benigna y lesiones preinvasivas del cuello del útero. Infección por el virus del papiloma humano",capId:"570779c9f4d68bf008dbc79b",peso:2.86,vuelta:1,resumenVid:"",usmleSystem:"Reproductive",sub:null,delta:true},{d:26,fecha:"2027-01-27",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Patología maligna de la mama. Cáncer de mama",capId:"570779c9f4d68bf008dbc73f",peso:15.71,vuelta:1,resumenVid:"",usmleSystem:"Reproductive",sub:null,delta:true},{d:27,fecha:"2027-01-28",asignatura:"Ginecología y Obstetricia",num:14,rent:"amarilla",tema:"Masas anexiales. Patología maligna del ovario",capId:"570779c9f4d68bf008dbc741",peso:4.76,vuelta:1,resumenVid:"",usmleSystem:"Reproductive",sub:null},{d:28,fecha:"2027-01-29",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Enfermedades del hígado",capId:"570779c9f4d68bf008dbc723",peso:22.13,vuelta:1,resumenVid:"3:21:17",usmleSystem:"Gastrointestinal",sub:null},{d:29,fecha:"2027-02-01",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Enfermedades del colon",capId:"570779c8f4d68bf008dbc64c",peso:19.02,vuelta:1,resumenVid:"",usmleSystem:"Gastrointestinal",sub:null,delta:true},{d:30,fecha:"2027-02-02",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Enfermedades del intestino delgado",capId:"570779c8f4d68bf008dbc6a6",peso:13.75,vuelta:1,resumenVid:"",usmleSystem:"Gastrointestinal",sub:null},{d:31,fecha:"2027-02-03",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Enfermedades del estómago",capId:"570779c8f4d68bf008dbc64a",peso:11.96,vuelta:1,resumenVid:"",usmleSystem:"Gastrointestinal",sub:null},{d:32,fecha:"2027-02-04",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Miscelánea de temas quirúrgicos",capId:"570779c8f4d68bf008dbc6a8",peso:10.45,vuelta:1,resumenVid:"",usmleSystem:"Gastrointestinal",sub:null},{d:33,fecha:"2027-02-05",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Enfermedades del páncreas",capId:"570779c8f4d68bf008dbc600",peso:9.32,vuelta:1,resumenVid:"",usmleSystem:"Gastrointestinal",sub:null},{d:34,fecha:"2027-02-08",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Enfermedades del esófago",capId:"570779c8f4d68bf008dbc5fe",peso:7.25,vuelta:1,resumenVid:"",usmleSystem:"Gastrointestinal",sub:null},{d:35,fecha:"2027-02-09",asignatura:"Gastroenterología",num:11,rent:"oculta",tema:"Enfermedades de la vía biliar",capId:"570779c9f4d68bf008dbc77f",peso:6.12,vuelta:1,resumenVid:"",usmleSystem:"Gastrointestinal",sub:null},{d:36,fecha:"2027-02-10",asignatura:"Cardiología",num:3,rent:"naranja",tema:"Cardiología básica",capId:"570779c9f4d68bf008dbc7e9",peso:19.13,vuelta:1,resumenVid:"2:27:38",usmleSystem:"Cardiovascular",sub:null},{d:37,fecha:"2027-02-11",asignatura:"Cardiología",num:3,rent:"naranja",tema:"Trastornos del ritmo",capId:"570779c9f4d68bf008dbc78d",peso:11.5,vuelta:1,resumenVid:"",usmleSystem:"Cardiovascular",sub:null},{d:38,fecha:"2027-02-12",asignatura:"Cardiología",num:3,rent:"naranja",tema:"Cardiopatía isquémica",capId:"570779c9f4d68bf008dbc731",peso:10.89,vuelta:1,resumenVid:"",usmleSystem:"Cardiovascular",sub:null},{d:39,fecha:"2027-02-15",asignatura:"Cardiología",num:3,rent:"naranja",tema:"Insuficiencia cardíaca",capId:"64588d5ef704295c924d9289",peso:10.07,vuelta:1,resumenVid:"",usmleSystem:"Cardiovascular",sub:null},{d:40,fecha:"2027-02-16",asignatura:"Cardiología",num:3,rent:"naranja",tema:"Valvulopatías",capId:"570779c8f4d68bf008dbc65a",peso:9.05,vuelta:1,resumenVid:"",usmleSystem:"Cardiovascular",sub:null},{d:41,fecha:"2027-02-17",asignatura:"Cardiología",num:3,rent:"naranja",tema:"Riesgo cardiovascular. Prevención de las ECVA a través del control de los FRCV",capId:"570779c8f4d68bf008dbc658",peso:6,vuelta:1,resumenVid:"",usmleSystem:"Cardiovascular",sub:null,delta:true},{d:42,fecha:"2027-02-18",asignatura:"Cardiología",num:3,rent:"naranja",tema:"Enfermedades del miocardio",capId:"570779c8f4d68bf008dbc6b6",peso:5.19,vuelta:1,resumenVid:"",usmleSystem:"Cardiovascular",sub:null},{d:43,fecha:"2027-02-19",asignatura:"Endocrinología y Nutrición",num:6,rent:"amarilla",tema:"Diabetes mellitus",capId:"570779c9f4d68bf008dbc737",peso:21.35,vuelta:1,resumenVid:"3:12:09",usmleSystem:"Endocrine",sub:null},{d:44,fecha:"2027-02-22",asignatura:"Endocrinología y Nutrición",num:6,rent:"amarilla",tema:"Glándula tiroides",capId:"570779c8f4d68bf008dbc65e",peso:17.5,vuelta:1,resumenVid:"",usmleSystem:"Endocrine",sub:null},{d:45,fecha:"2027-02-23",asignatura:"Endocrinología y Nutrición",num:6,rent:"amarilla",tema:"Hipotálamo e hipófisis",capId:"570779c9f4d68bf008dbc7ef",peso:11.72,vuelta:1,resumenVid:"",usmleSystem:"Endocrine",sub:null},{d:46,fecha:"2027-02-24",asignatura:"Endocrinología y Nutrición",num:6,rent:"amarilla",tema:"Glándulas suprarrenales",capId:"570779c8f4d68bf008dbc6ba",peso:10.75,vuelta:1,resumenVid:"",usmleSystem:"Endocrine",sub:null},{d:47,fecha:"2027-02-25",asignatura:"Endocrinología y Nutrición",num:6,rent:"amarilla",tema:"Nutrición y obesidad",capId:"570779c9f4d68bf008dbc793",peso:9.15,vuelta:1,resumenVid:"",usmleSystem:"Endocrine",sub:null},{d:48,fecha:"2027-02-26",asignatura:"Endocrinología y Nutrición",num:6,rent:"amarilla",tema:"Alteraciones del metabolismo lipídico",capId:"570779c9f4d68bf008dbc7f1",peso:7.54,vuelta:1,resumenVid:"",usmleSystem:"Endocrine",sub:null},{d:49,fecha:"2027-03-01",asignatura:"Neumología",num:19,rent:"verde",tema:"Fisiología y fisiopatología del aparato respiratorio",capId:"570779c9f4d68bf008dbc825",peso:11.97,vuelta:1,resumenVid:"",usmleSystem:"Respiratory",sub:null},{d:50,fecha:"2027-03-02",asignatura:"Neumología",num:19,rent:"verde",tema:"Cáncer de pulmón",capId:"570779c9f4d68bf008dbc861",peso:13.62,vuelta:1,resumenVid:"",usmleSystem:"Respiratory",sub:null},{d:51,fecha:"2027-03-03",asignatura:"Neumología",num:19,rent:"verde",tema:"Enfermedades de la pleura, mediastino y diafragma",capId:"570779c9f4d68bf008dbc773",peso:13.07,vuelta:1,resumenVid:"",usmleSystem:"Respiratory",sub:null},{d:52,fecha:"2027-03-04",asignatura:"Neumología",num:19,rent:"verde",tema:"EPOC",capId:"570779c9f4d68bf008dbc883",peso:11.42,vuelta:1,resumenVid:"",usmleSystem:"Respiratory",sub:null},{d:53,fecha:"2027-03-05",asignatura:"Neumología",num:19,rent:"verde",tema:"Enfermedades intersticiales",capId:"570779c9f4d68bf008dbc7cd",peso:11.14,vuelta:1,resumenVid:"",usmleSystem:"Respiratory",sub:null},{d:54,fecha:"2027-03-08",asignatura:"Hematología",num:15,rent:"verde",tema:"Alteraciones de la coagulación sanguínea",capId:"57ed1550e68c512d007426d1",peso:21.53,vuelta:1,resumenVid:"",usmleSystem:"Hematology & Oncology",sub:null},{d:55,fecha:"2027-03-09",asignatura:"Hematología",num:15,rent:"verde",tema:"Linfomas",capId:"570779c8f4d68bf008dbc6e0",peso:13.08,vuelta:1,resumenVid:"",usmleSystem:"Hematology & Oncology",sub:null},{d:56,fecha:"2027-03-10",asignatura:"Hematología",num:15,rent:"verde",tema:"Anemias hemolíticas",capId:"570779c9f4d68bf008dbc7b3",peso:11.47,vuelta:1,resumenVid:"",usmleSystem:"Hematology & Oncology",sub:null},{d:57,fecha:"2027-03-11",asignatura:"Hematología",num:15,rent:"verde",tema:"Anemias carenciales",capId:"570779c9f4d68bf008dbc759",peso:9.86,vuelta:1,resumenVid:"",usmleSystem:"Hematology & Oncology",sub:null},{d:58,fecha:"2027-03-16",asignatura:"Hematología",num:15,rent:"verde",tema:"Neoplasias mieloproliferativas crónicas",capId:"570779c9f4d68bf008dbc7b5",peso:9.05,vuelta:1,resumenVid:"",usmleSystem:"Hematology & Oncology",sub:null},{d:59,fecha:"2027-03-17",asignatura:"Neurología",num:20,rent:"amarilla",tema:"Semiología",capId:"570779c9f4d68bf008dbc871",peso:12.01,vuelta:1,resumenVid:"",usmleSystem:"Nervous System",sub:null},{d:60,fecha:"2027-03-18",asignatura:"Neurología",num:20,rent:"amarilla",tema:"Neurocirugía",capId:"570779c9f4d68bf008dbc895",peso:19.43,vuelta:1,resumenVid:"",usmleSystem:"Nervous System",sub:null},{d:61,fecha:"2027-03-19",asignatura:"Neurología",num:20,rent:"amarilla",tema:"Enfermedades cerebrovasculares",capId:"570779c9f4d68bf008dbc8a9",peso:11.47,vuelta:1,resumenVid:"",usmleSystem:"Nervous System",sub:null},{d:62,fecha:"2027-03-22",asignatura:"Neurología",num:20,rent:"amarilla",tema:"Trastornos del movimiento",capId:"570779c9f4d68bf008dbc873",peso:10.39,vuelta:1,resumenVid:"",usmleSystem:"Nervous System",sub:null},{d:63,fecha:"2027-03-23",asignatura:"Neurología",num:20,rent:"amarilla",tema:"Epilepsia",capId:"570779c9f4d68bf008dbc7dd",peso:8.23,vuelta:1,resumenVid:"",usmleSystem:"Nervous System",sub:null},{d:64,fecha:"2027-03-24",asignatura:"Neurología",num:20,rent:"amarilla",tema:"Demencias",capId:"570779c9f4d68bf008dbc897",peso:8.23,vuelta:1,resumenVid:"",usmleSystem:"Nervous System",sub:null},{d:65,fecha:"2027-03-29",asignatura:"Neurología",num:20,rent:"amarilla",tema:"Cefaleas",capId:"570779c9f4d68bf008dbc8ab",peso:6.88,vuelta:1,resumenVid:"",usmleSystem:"Nervous System",sub:null},{d:66,fecha:"2027-03-30",asignatura:"Nefrología",num:18,rent:"verde",tema:"Fisiología renal: función renal, alteraciones hidroelectrolíticas y equilibrio ácido-base",capId:"570779c8f4d68bf008dbc608",peso:22.15,vuelta:1,resumenVid:"",usmleSystem:"Renal",sub:null},{d:67,fecha:"2027-03-31",asignatura:"Nefrología",num:18,rent:"verde",tema:"Fracaso renal agudo",capId:"570779c8f4d68bf008dbc6b0",peso:13.46,vuelta:1,resumenVid:"",usmleSystem:"Renal",sub:null},{d:68,fecha:"2027-04-01",asignatura:"Nefrología",num:18,rent:"verde",tema:"Glomerulonefritis primarias",capId:"570779c9f4d68bf008dbc789",peso:13.46,vuelta:1,resumenVid:"",usmleSystem:"Renal",sub:null},{d:69,fecha:"2027-04-02",asignatura:"Nefrología",num:18,rent:"verde",tema:"Riñón y enfermedades sistémicas",capId:"570779c8f4d68bf008dbc60a",peso:11.39,vuelta:1,resumenVid:"",usmleSystem:"Renal",sub:null},{d:70,fecha:"2027-04-05",asignatura:"Nefrología",num:18,rent:"verde",tema:"Insuficiencia renal crónica",capId:"570779c9f4d68bf008dbc72d",peso:10.97,vuelta:1,resumenVid:"",usmleSystem:"Renal",sub:null},{d:71,fecha:"2027-04-06",asignatura:"Psiquiatría",num:26,rent:"oculta",tema:"Trastornos del estado de ánimo",capId:"570779c9f4d68bf008dbc889",peso:29.95,vuelta:1,resumenVid:"55:14",usmleSystem:"Psychiatry & Behavioral",sub:null},{d:72,fecha:"2027-04-07",asignatura:"Psiquiatría",num:26,rent:"oculta",tema:"Actualización de los trastornos neuróticos",capId:"570779c9f4d68bf008dbc865",peso:16.89,vuelta:1,resumenVid:"",usmleSystem:"Psychiatry & Behavioral",sub:null},{d:73,fecha:"2027-04-08",asignatura:"Psiquiatría",num:26,rent:"oculta",tema:"Trastornos psicóticos",capId:"570779c9f4d68bf008dbc777",peso:14.64,vuelta:1,resumenVid:"",usmleSystem:"Psychiatry & Behavioral",sub:null},{d:74,fecha:"2027-04-09",asignatura:"Reumatología",num:28,rent:"amarilla",tema:"Artritis reumatoide",capId:"570779c9f4d68bf008dbc7e3",peso:9.48,vuelta:1,resumenVid:"1:53:41",usmleSystem:"Musculoskeletal / Rheum",sub:null},{d:75,fecha:"2027-04-12",asignatura:"Reumatología",num:28,rent:"amarilla",tema:"Lupus eritematoso sistémico. Síndrome antifosfolípido",capId:"570779c9f4d68bf008dbc879",peso:8.41,vuelta:1,resumenVid:"",usmleSystem:"Musculoskeletal / Rheum",sub:null},{d:76,fecha:"2027-04-13",asignatura:"Reumatología",num:28,rent:"amarilla",tema:"Vasculitis",capId:"570779c9f4d68bf008dbc8af",peso:17.35,vuelta:1,resumenVid:"",usmleSystem:"Musculoskeletal / Rheum",sub:null},{d:77,fecha:"2027-04-14",asignatura:"Repaso integral",num:0,rent:"roja",tema:"COLCHÓN 1 · mini-MIR 40Q mixto cronometrado (51 min · 77 s/Q · opción en blanco) — preguntas oficiales de las 14 asignaturas",capId:"570779c9f4d68bf008dbc7b1",peso:null,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null},{d:78,fecha:"2027-04-15",asignatura:"Repaso integral",num:0,rent:"roja",tema:"COLCHÓN 2 · corrección Whole-Page + Shopping List + tabla de neto por asignatura (= baseline honesto para abr-2027)",capId:"570779c9f4d68bf008dbc7b1",peso:null,vuelta:1,resumenVid:"",usmleSystem:"—",sub:null}];

/** Cobertura de Peso MIR por bloque (suma de pesoPct de los capítulos elegidos vs óptimo top-N). */
export interface CoberturaMIR { num: number; asignatura: string; dIni: number; dFin: number; dias: number; cobertura: number; optimoTopN: number; pctOptimo: number; usmleSystem: string; }
export const MIR_COBERTURA: CoberturaMIR[] = [{num:8,asignatura:"Epidemiología",dIni:1,dFin:3,dias:3,cobertura:70.07,optimoTopN:70.07,pctOptimo:100,usmleSystem:"Biostats/Epi"},{num:17,asignatura:"Medicina Legal y Bioética",dIni:4,dFin:4,dias:1,cobertura:39.84,optimoTopN:39.84,pctOptimo:100,usmleSystem:"Ethics/Behavioral"},{num:7,asignatura:"Enfermedades Infecciosas",dIni:5,dFin:12,dias:8,cobertura:62.19,optimoTopN:62.94,pctOptimo:98.8,usmleSystem:"Microbiology / ID"},{num:24,asignatura:"Pediatría",dIni:13,dFin:19,dias:7,cobertura:96.86,optimoTopN:96.86,pctOptimo:100,usmleSystem:"—"},{num:14,asignatura:"Ginecología y Obstetricia",dIni:20,dFin:27,dias:8,cobertura:53.01,optimoTopN:54.6,pctOptimo:97.1,usmleSystem:"Reproductive"},{num:11,asignatura:"Gastroenterología",dIni:28,dFin:35,dias:8,cobertura:100,optimoTopN:100,pctOptimo:100,usmleSystem:"Gastrointestinal"},{num:3,asignatura:"Cardiología",dIni:36,dFin:42,dias:7,cobertura:71.83,optimoTopN:71.83,pctOptimo:100,usmleSystem:"Cardiovascular"},{num:6,asignatura:"Endocrinología y Nutrición",dIni:43,dFin:48,dias:6,cobertura:78.01,optimoTopN:78.01,pctOptimo:100,usmleSystem:"Endocrine"},{num:19,asignatura:"Neumología",dIni:49,dFin:53,dias:5,cobertura:61.22,optimoTopN:61.22,pctOptimo:100,usmleSystem:"Respiratory"},{num:15,asignatura:"Hematología",dIni:54,dFin:58,dias:5,cobertura:64.99,optimoTopN:64.99,pctOptimo:100,usmleSystem:"Hematology & Oncology"},{num:20,asignatura:"Neurología",dIni:59,dFin:65,dias:7,cobertura:76.64,optimoTopN:76.64,pctOptimo:100,usmleSystem:"Nervous System"},{num:18,asignatura:"Nefrología",dIni:66,dFin:70,dias:5,cobertura:71.43,optimoTopN:71.43,pctOptimo:100,usmleSystem:"Renal"},{num:26,asignatura:"Psiquiatría",dIni:71,dFin:73,dias:3,cobertura:61.48,optimoTopN:61.48,pctOptimo:100,usmleSystem:"Psychiatry & Behavioral"},{num:28,asignatura:"Reumatología",dIni:74,dFin:76,dias:3,cobertura:35.24,optimoTopN:38.82,pctOptimo:90.8,usmleSystem:"Musculoskeletal / Rheum"}];
// ── FIN GENERADO ──

export interface FranjaMIR { hora: string; fase: string; tipo: 'eval' | 'anki' | 'log' | 'pretest' | 'read' | 'quiz' | 'apex' | 'cierre' | 'simulacro' | 'correccion'; }

/**
 * Franjas del bloque 15:15–16:15 (Calendar intacto; solo se rebalancea el interior).
 * 4Q eval + 5Q pre-test + 6Q comentadas (máx. 8) = 15-17 Q/día (antes 7Q) con −40 % de lectura.
 * v6.09b: el quiz era «8-10Q» (14,3′ en 12′); a 77 s + 30 s de comentario caben 6Q (≈10,7′) y la 7.ª-8.ª solo si vas rápido (= mirGuia.ts).
 */
export const MIR_FRANJAS: FranjaMIR[] = [
  // v6.10 · base cero (18-nov-2026): solo preguntas MIR oficiales (pool de la app + MIR citadas en el capítulo ProMIR, con su año-número); la lectura no se
  //   recorta por el pre-test (1.ª vuelta) y en la fase 1 (F1, D1-D32) el pre-test es línea base y la lectura es LECTURA DE BASE (mirGuia.mirFaseDe)
  { hora: '15:15–15:22', fase: 'EVAL ANCLADA 4Q = 2Q tema D-1 + 1Q tema D-3 + 1Q tema D-7 (MIR oficiales citadas en ProMIR, con su año-número · 77 s/Q · opción en blanco)', tipo: 'eval' },
  { hora: '15:22–15:27', fase: 'Anki APEX::MIR (FSRS · Good/Again · retention 85 %)', tipo: 'anki' },
  { hora: '15:27–15:30', fase: 'Log de la eval: aciertos/4 · brecha knowledge / transfer / proceso · 🇪🇸 delta-España · fallo D-7 → cola D+14', tipo: 'log' },
  { hora: '15:30–15:38', fase: 'PRE-TEST: 5Q ciegas del capítulo NUEVO (pool oficial de la app → MIR citadas en ProMIR) · fase 1: línea base, contesta las 5 aunque adivines', tipo: 'pretest' },
  { hora: '15:38–15:53', fase: 'LECTURA DE BASE (fase 1) / DIRIGIDA (fase 2): las secciones con más preguntas MIR citadas, en el orden del capítulo y enteras, sin saltar ninguna por acertar el pre-test (Whole Page Rule · vídeo solo si el clip es ≤12 min verificado)', tipo: 'read' },
  { hora: '15:53–16:05', fase: '6Q comentadas (máx. 8) del capítulo (MIR oficiales: pool de la app + citadas en ProMIR) · 77 s + 30 s de comentario al nivel de la fase (1: literal · 2: + permutaciones) · Rule-In → Rule-Out · cover-the-options', tipo: 'quiz' },
  { hora: '16:05–16:15', fase: '≤4 APEX desde el Shopping List con el criterio de la fase (1-2: solo fallos; 3: + nivel 3-4/5) (SAQ + por qué + 🇪🇸 delta + tag sistema USMLE · 1 de cada 4 con imagen)', tipo: 'apex' },
];
/** 1er día de un bloque nuevo: la franja 15:15–15:30 es el TEST DE CIERRE de la asignatura anterior. */
export const MIR_FRANJA_CIERRE: FranjaMIR = { hora: '15:15–15:30', fase: 'TEST DE CIERRE: 10Q reales MIR de la asignatura recién cerrada (cronometrado 13 min · 77 s/Q · en blanco permitido) → neto = A − F/3 · ≥70 % consolidada · <55 % entra a las anclas D-7', tipo: 'cierre' };
export const MIR_FRANJAS_D77: FranjaMIR[] = [
  { hora: '15:15–16:06', fase: 'mini-MIR 40Q mixto cronometrado (51 min · 77 s/Q) con preguntas oficiales de las 14 asignaturas · opción en blanco', tipo: 'simulacro' },
  { hora: '16:06–16:15', fase: 'Plantilla + neto (A − F/3) al log (kind miniMIR) · sin corregir todavía', tipo: 'log' },
];
export const MIR_FRANJAS_D78: FranjaMIR[] = [
  { hora: '15:15–15:55', fase: 'Corrección Whole-Page de cada fallo del mini-MIR + Shopping List de APEX', tipo: 'correccion' },
  { hora: '15:55–16:15', fase: 'Tabla de neto por asignatura (= baseline honesto abr-2027) · asignaturas <55 % → anclas D-7 del mantenimiento', tipo: 'log' },
];

export const MIR_RENT: Record<string, { c: string; t: string }> = {
  roja: { c: '#E5484D', t: 'Máxima' }, naranja: { c: '#F5A623', t: 'Muy alta' }, amarilla: { c: '#E8C547', t: 'Alta' },
  verde: { c: '#4Fae6b', t: 'Media' }, verdeOsc: { c: '#2E7D46', t: 'Baja' }, oculta: { c: '#F5A623', t: 'Alta' },
};

export const MIR_TEMAS_TOTAL = 76;
export function mirDiaDe(fechaISO: string): DiaMIR | undefined { return MIR_DIAS.find((x) => x.fecha === fechaISO); }
export function mirDiaN(d: number): DiaMIR | undefined { return MIR_DIAS.find((x) => x.d === d); }
export function mirPrevio(d: DiaMIR): DiaMIR | undefined { return mirDiaN(d.d - 1); }
export function mir7d(fromD: number): DiaMIR[] { return MIR_DIAS.filter((x) => x.d >= fromD && x.d < fromD + 7); }

/** Sesión MIR del día con fallback al modo mantenimiento (ene-mar 2027). undefined = día libre / fuera de rango. */
export type MirSesion = { tipo: 'plan'; dia: DiaMIR } | { tipo: 'mantenimiento'; dia: DiaMIRMant };
export function mirSesionDe(fechaISO: string): MirSesion | undefined {
  const p = mirDiaDe(fechaISO); if (p) return { tipo: 'plan', dia: p };
  const m = mirMantDiaDe(fechaISO); return m ? { tipo: 'mantenimiento', dia: m } : undefined;
}

/**
 * Anclas multi-temporales FIJAS de la eval 15:15: D-1 (2Q), D-3 (1Q), D-7 (1Q). Solo temas (d ≤ 76).
 * Es el fallback sin log: la UI usa `mirEvalLog.mirAnclasDinamicas(d)` (D-1 fijo + 2 slots que priorizan
 * temas 'caliente' del gate Palmerton, luego cola D+14 vencida, luego D-3/D-7).
 */
export interface AnclasMIR { d1?: DiaMIR; d3?: DiaMIR; d7?: DiaMIR; }
export function mirAnclas(d: number): AnclasMIR {
  const tema = (k: number) => { const x = mirDiaN(d - k); return x && x.d <= MIR_TEMAS_TOTAL ? x : undefined; };
  return { d1: tema(1), d3: tema(3), d7: tema(7) };
}
export const MIR_ANCLAS_Q: Array<{ k: keyof AnclasMIR; nQ: number; label: string }> = [
  { k: 'd1', nQ: 2, label: 'D-1' }, { k: 'd3', nQ: 1, label: 'D-3' }, { k: 'd7', nQ: 1, label: 'D-7' },
];

/** Bloques (asignaturas consecutivas) del plan, en orden. */
export interface BloqueMIR { asignatura: string; num: number; dIni: number; dFin: number; usmleSystem: string; capIds: string[]; }
export function mirBloques(): BloqueMIR[] {
  const out: BloqueMIR[] = [];
  for (const x of MIR_DIAS) {
    if (x.d > MIR_TEMAS_TOTAL) break;
    const last = out[out.length - 1];
    if (last && last.num === x.num) { last.dFin = x.d; last.capIds.push(x.capId); }
    else out.push({ asignatura: x.asignatura, num: x.num, dIni: x.d, dFin: x.d, usmleSystem: x.usmleSystem, capIds: [x.capId] });
  }
  return out;
}
/** Si `d` es el 1er día de un bloque nuevo (o D77), devuelve la asignatura que se cierra ese día con el test de 10Q. */
export function mirCierreDe(d: number): BloqueMIR | null {
  const bl = mirBloques();
  const prev = bl.find((b) => b.dFin === d - 1);
  return prev && d <= MIR_TEMAS_TOTAL + 1 ? prev : null;
}
/** Franjas efectivas del día: cierre en el 1er día de bloque; D77/D78 tienen las suyas. */
export function mirFranjasDe(dia: DiaMIR): FranjaMIR[] {
  if (dia.d === 77) return MIR_FRANJAS_D77;
  if (dia.d === 78) return MIR_FRANJAS_D78;
  if (mirCierreDe(dia.d)) return [MIR_FRANJA_CIERRE, ...MIR_FRANJAS.slice(3)];
  return MIR_FRANJAS;
}
/** Asignaturas distintas del plan (14). */
export function mirAsignaturas(): Array<{ asignatura: string; num: number }> {
  return mirBloques().map((b) => ({ asignatura: b.asignatura, num: b.num }));
}
