import { isCancelled } from '../../../utils/apiMappers';
import { signerName } from '../../../utils/names';
import {
  UserRound,
  FileClock,
  Scissors,
  ClipboardList,
  Stethoscope,
  HeartPulse,
  Microscope,
  FileCheck,
  ClipboardPen,
  CalendarCheck,
  MonitorCheck,
  Pill,
  Syringe,
  Wind,
  Droplets,
  Timer,
  TriangleAlert,
  Clock,
  ShieldAlert,
  Bandage,
  ClipboardCheck,
  TrendingUp,
  MessageSquare,
  Activity,
  FlaskConical,
  Heart,
  Blocks,
} from 'lucide-react-native';
import { fromApiDate, shownStamp } from '../../../utils/apiFormat';
import { fromRecord as intraop } from '../intraop/apiMap';
import { fromRecord as general } from '../general/apiMap';
import { fromRecord as regional } from '../regional/apiMap';
import { fromRecord as drugs, fluidTotals } from '../drugs/apiMap';
import { fromRecord as complication } from '../complication/apiMap';
import { fromRecord as duration } from '../duration/apiMap';
import { fromRecord as pain } from '../postOpPain/apiMap';
import { fromRecord as postOpComp } from '../postOpComplications/apiMap';
import { fromRecord as recovery, assessedTotal } from '../recovery/apiMap';
import { fromRecord as close } from '../commentClose/apiMap';
import { CRITERIA, MAX_SCORE } from '../recovery/criteria';

// The Preview report: one section per step of the case, built from the saved record (nothing is
// sample data). A section is `rows` or `groups` (`{ title, rows }`); a row is [label, text]; an empty
// value shows as a dash. Sections follow the old admin panel's Preview page.

const has = v => v !== undefined && v !== null && v !== '';
const text = v => (has(v) ? String(v) : '');
/** true / 'Yes' -> 'Yes', false / 'No' -> 'No', anything else -> ''. */
const yn = v => {
  if (v === true || v === 'true' || v === 'Yes') return 'Yes';
  if (v === false || v === 'false' || v === 'No') return 'No';
  return '';
};
const list = v => (Array.isArray(v) ? v.join(', ') : text(v));
const picked = (chosen, label) => (Array.isArray(chosen) ? (chosen.includes(label) ? 'Yes' : 'No') : '');

const ILLNESSES = [
  'HT',
  'DM',
  'CAD',
  'Hypothyroidism',
  'Hyperthyroidism',
  'Cardiomyopathy',
  'Asthma',
  'COPD',
  'CRF',
  'Tuberculosis',
];

const medicineText = rows =>
  (Array.isArray(rows) ? rows : [])
    .filter(m => m && m.name)
    .map(m =>
      [m.name, [m.Dosage, m.unit].filter(Boolean).join(' '), m.Frequency]
        .filter(Boolean)
        .join(' · '),
    )
    .join('; ');

/** "Yes · 5 y 2 m" style answer for an illness or habit. */
const withDuration = (answer, years, months) => {
  if (answer !== 'Yes') return answer;
  const span = [has(years) ? `${years} y` : '', has(months) ? `${months} m` : '']
    .filter(Boolean)
    .join(' ');
  return span ? `Yes · ${span}` : 'Yes';
};

const row = (label, value) => [label, text(value)];

// General Examination answers are stored in lowercase by the old panel ("consciousoriented", "pink"): shown with a capital.
const capital = value => {
  const s = text(value);
  if (s === 'consciousoriented') return 'Conscious Oriented';
  return s ? s[0].toUpperCase() + s.slice(1) : s;
};
const rowC = (label, value) => [label, capital(value)];

/** Every stage of the saved record, read the way each screen reads it. */
function stages(record) {
  return {
    pre: record,
    intra: intraop(record),
    ga: general(record),
    ra: regional(record),
    dg: drugs(record),
    ic: complication(record),
    du: duration(record),
    pp: pain(record),
    pc: postOpComp(record),
    rc: recovery(record),
    cc: close(record),
  };
}

const lastReading = (record, key, unit) => {
  const entries = (Array.isArray(record[key]) ? record[key] : []).filter(e => e && has(e.value));
  if (!entries.length) return '';
  const value = entries[entries.length - 1].value;
  return has(value) ? `${value}${unit ? ` ${unit}` : ''} (last)` : '';
};

/** { PATIENT, HIGHLIGHTS, SECTIONS, closed } for a saved record (an empty one gives dashes). */
export function buildPreview(record = {}, { users } = {}) {
  const s = stages(record);
  const { pre, intra, ga, ra, dg, ic, du, pp, pc, rc, cc } = s;
  const durationSaved = record.DurationOfAnesathesia || {};
  const totals = fluidTotals(record);

  const name = text(pre.PP_Name);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');
  const meta = [
    pre.PP_Age ? `${pre.PP_Age}\u00a0${text(pre.PP_Age_Unit)}`.trim() : '',
    text(pre.PP_Sex),
    pre.PP_Weight ? `${pre.PP_Weight}\u00a0kg` : '',
    pre.PP_Height ? `${pre.PP_Height}\u00a0cm` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const PATIENT = {
    name: name || 'New patient',
    initials: initials || '–',
    meta,
    place: [pre.PP_NameOfHospital, pre.PP_Dept, pre.PP_Ward].filter(Boolean).join(' · '),
    surgeon: text(pre.PP_Surgeon) || '—',
    anesthetist: text(pre.PP_Anesthesiologist) || '—',
  };

  // No score until every criterion was assessed (an unassessed case is shown as a dash).
  const recoveryTotal = assessedTotal(rc.scores);
  const HIGHLIGHTS = [
    { value: text(intra.POA_TypeofAnesthesia) || '—', label: 'Anesthesia', icon: Wind, tone: 'warning' },
    { value: text(durationSaved.AT_Duration) || '—', label: 'Duration', icon: Timer, tone: 'info' },
    { value: has(durationSaved.IU_Difference) ? String(durationSaved.IU_Difference) : '—', label: 'I/U ml', icon: Droplets, tone: 'secondary' },
    { value: recoveryTotal === null ? '—' : `${recoveryTotal}/${MAX_SCORE}`, label: 'Recovery', icon: ClipboardCheck, tone: 'closed' },
  ];

  const majorYes = pre.PMH_MajorMedicalIllness === 'Yes';
  const illnessRows = ILLNESSES.map(k => {
    const meds = Array.isArray(pre[`PMH_${k}_Medicine`]) && pre[`PMH_${k}_Medicine`].some(m => m && m.name);
    const answer = majorYes ? (meds || has(pre[`PMH_${k}_Year`]) || has(pre[`PMH_${k}_Month`]) ? 'Yes' : 'No') : '';
    return row(k, withDuration(answer, pre[`PMH_${k}_Year`], pre[`PMH_${k}_Month`]));
  });
  const otherIllness = majorYes ? (has(pre.PMH_mi_other) || medicineText(pre.PMH_Other_Medicine) ? 'Yes' : 'No') : '';
  const medicineRows = [...ILLNESSES, 'Other']
    .map(k => [`${k} medicines`, medicineText(pre[`PMH_${k}_Medicine`])])
    .filter(([, v]) => v);

  const habit = key => {
    const on = pre[key] === 'Yes';
    return [
      row(key.replace('PH_', ''), yn(pre[key])),
      row('Year', on ? pre[`${key}_Year`] : ''),
      row('Month', on ? pre[`${key}_Month`] : ''),
      row('Schedule', on ? pre[`${key}_Schedule`] : ''),
      row('Frequency', on ? pre[`${key}_Frequency`] : ''),
    ];
  };

  const pastOps = Array.isArray(pre.passHostoryData) ? pre.passHostoryData.filter(o => o && (o.DiagnosisName || o.DiagnosisNotes || o.DiagnosisDate)) : [];

  const blocks = (ra.blocks || []).filter(b => b.RA_Type);
  const blockGroups = blocks.map((b, i) => {
    const rows = [row('Type of regional anesthesia', b.RA_Type), row('Start Time', b.RA_Start_Time)];
    Object.keys(b)
      .filter(k => !['RA_Type', 'RA_Start_Time', 'RA_Effect', 'RA_RecursivePlan'].includes(k) && has(b[k]))
      .forEach(k => rows.push(row(k.replace(/^RA_/, '').replace(/_/g, ' '), b[k])));
    rows.push(row('Effect achieved', b.RA_Effect), row('If No, then plan of anesthesia', b.RA_RecursivePlan));
    return { title: `Block ${i + 1}`, rows };
  });

  const drugRows = (rowsList, prefix) =>
    (rowsList || []).map((r, i) => row(`${prefix} ${i + 1}`, [r.name, [r.Dosage, r.unit].filter(Boolean).join(' '), r.time || r.Frequency].filter(Boolean).join(' · ')));

  const quantities = (keys, prefix) =>
    keys.map(([label, key]) => {
      const entries = Object.keys(dg)
        .filter(k => k.startsWith(`${prefix}${key}`) && /\d+$/.test(k.slice(`${prefix}${key}`.length)) && dg[k])
        .map(k => `${dg[k]} × ${k.slice(`${prefix}${key}`.length)} ml`);
      return row(label, entries.join(', '));
    });

  const ga_ = ga;
  const agents = ga_.GA_Agents || [];

  const SECTIONS = [
    {
      title: 'Patient Profile',
      icon: UserRound,
      groups: [
        {
          title: 'Patient details',
          rows: [
            row('Name', pre.PP_Name),
            row('Age', pre.PP_Age),
            row('Age in', pre.PP_Age_Unit),
            row('Gender', pre.PP_Sex),
            row('Weight (KG)', pre.PP_Weight),
            row('Height (CM)', pre.PP_Height),
            row('Patient ID No', pre.PP_Id_No),
          ],
        },
        {
          title: 'Procedure details',
          rows: [
            row('Department', pre.PP_Dept),
            row('Ward', pre.PP_Ward),
            row('Anesthesiologist', pre.PP_Anesthesiologist),
            row('Surgeon', pre.PP_Surgeon),
            row('Diagnosis', pre.PP_Diagnosis),
            row('Name of Procedure', pre.PP_NameOfProcedure),
            row('Name of Hospital', pre.PP_NameOfHospital),
            row('Pre-Op Assessment by', pre.PP_pre_op_done_by),
            row('Date of Pre-op Assessment', fromApiDate(pre.PP_DateOfProcedure)),
          ],
        },
      ],
    },
    {
      title: 'Medical History',
      icon: FileClock,
      groups: [
        {
          title: 'Medical history',
          rows: [row('Present Condition', pre.PMH_PresentCondition), row('Past Medical History', pre.PMH_PastMedicalHistory)],
        },
        {
          title: 'Major Medical Illness',
          rows: [
            row('Major Medical Illness', yn(pre.PMH_MajorMedicalIllness)),
            ...illnessRows,
            row('Other', otherIllness),
            row('Notes', pre.PMH_mi_other),
            ...medicineRows,
          ],
        },
        {
          title: 'Allergies',
          rows: [row('Drug Allergy', pre.PMH_DrugAllergy), row('Drugs', pre.PMH_Drugs)],
        },
      ],
    },
    {
      title: 'Past History of Operation',
      icon: Scissors,
      groups: [
        { title: 'Past history', rows: [row('Hospitalisation / Operation', pre.PHO_PHHO)] },
        ...pastOps.map((o, i) => ({
          title: `Entry ${i + 1}`,
          rows: [row('Name', o.DiagnosisName), row('Date', fromApiDate(o.DiagnosisDate)), row('Special Notes', o.DiagnosisNotes)],
        })),
      ],
    },
    {
      title: 'Personal History',
      icon: ClipboardList,
      groups: [
        { title: 'Smoking', rows: habit('PH_Smoking') },
        { title: 'Tobacco', rows: habit('PH_Tobacco') },
        { title: 'Alcohol', rows: habit('PH_Alcohol') },
        { title: 'Remarks', rows: [row('Remarks', pre.PH_Remarks)] },
      ],
    },
    {
      title: 'General Examination',
      icon: Stethoscope,
      groups: [
        {
          title: 'General appearance',
          rows: [
            rowC('General Look', pre.GE_GL),
            rowC('Tongue', pre.GE_Tongue),
            rowC('Nail', pre.GE_Nail),
            rowC('Conjunctiva', pre.GE_Conjunctiva),
            rowC('Neck Veins', pre.GE_NeckVeins),
            rowC('Edema Feet', pre.GE_EdemaFeet),
            rowC('Obesity', pre.GE_Obesity),
            rowC('Temperature', pre.GE_Temperature),
            rowC('Spine', pre.GE_Spine),
            rowC('Sclera', pre.GE_Sciesa),
          ],
        },
        {
          title: 'Circulation',
          rows: [
            rowC('Peripheral Pulsation', pre.GE_Peripheral_Pulsation),
            rowC('Pulse Volume', pre.GE_Peripheral_Pulse),
            rowC("Allen's Test", pre.GE_Allens_Test),
          ],
        },
        { title: 'Eyes', rows: [rowC('Pupils', pre.GE_Berl), rowC('Lens', pre.GE_Lens), rowC('If Abnormal', pre.GE_Abnormal)] },
        {
          title: 'Vitals',
          rows: [
            rowC('GCS (/15)', pre.GE_GCS),
            rowC('Pulse (per min)', pre.GE_Pulse),
            rowC('BP', pre.GE_BP),
            rowC('SPO2 (%)', pre.GE_SPO2),
            rowC('Breath Holding Time (sec)', pre.GE_Breath_Holding_Time),
          ],
        },
        {
          title: 'Airway',
          rows: [
            rowC('Difficult Intubation', pre.GE_Intubation),
            rowC('Cause', pre.GE_Intubation_Cause),
            rowC('Neck Movement', pre.GE_NeckMovement),
            rowC('MPC Grade', pre.GE_MPCGrade),
          ],
        },
      ],
    },
    {
      title: 'Systemic Examination',
      icon: HeartPulse,
      groups: [
        { title: 'Cardio vascular system', rows: [row('CVS', pre.CVC_Cvs), row('Heart Sounds', pre.CVC_HeartSounds)] },
        {
          title: 'Respiratory system',
          rows: [
            row('Respiratory System', pre.RS_RespiratorySystem),
            row('Bilateral Air Entry Equal', pre.RS_Biletral_Air_Entry_equal),
            row('Ronchi', pre.RS_Ronchi),
            row('Creps', pre.RS_Creps),
            row('Reduced Air Entry', pre.RS_Reduced_Air_Entry),
            row('Abnormal', pre.RS_AbnormalText),
          ],
        },
        {
          title: 'GI system',
          rows: [
            row('Abdomen', pre.AS_Abdomen),
            row('GI System', pre.AS_GI_System),
            row('Liver Spleen', pre.AS_Normal_Liver_Spleen),
            row('Ascites', pre.AS_Normal_Ascites),
            row('Abnormal GI System', pre.AS_GI_AbnormalText),
          ],
        },
        {
          title: 'Central nervous system',
          rows: [row('CNS', pre.CNS_Cns), row('Weakness', pre.CNS_Weakness), row('Others', pre.CNS_Others)],
        },
      ],
    },
    {
      title: 'Investigation',
      icon: Microscope,
      groups: [
        {
          title: 'Blood counts',
          rows: [
            row('HB (gm%)', pre.AS_HB),
            row('TC (cmm)', pre.AS_Tc),
            row('Platelet Count (lakhs)', pre.AS_Platelet_Count),
            row('Blood Group', pre.AS_Blood_Group),
          ],
        },
        {
          title: 'Coagulation',
          rows: [
            row('PT C / sec', pre.AS_PT_C),
            row('PT T / sec', pre.AS_PT_T),
            row('APTT C / sec', pre.AS_APTT_C),
            row('APTT T / sec', pre.AS_APTT_T),
            row('INR', pre.AS_INR),
            row('BT (/min)', pre.AS_BT),
            row('CT (/min)', pre.AS_CT),
          ],
        },
        {
          title: 'Biochemistry',
          rows: [
            row('Blood Sugar (mg%)', pre.AS_Blood_Sugar),
            row('Blood Urea', pre.AS_Blood_Urea),
            row('S. Creatinine (mg%)', pre.AS_Creatinine),
            row('Hb1Ac', pre.AS_hb1ac),
            row('Cardiac Enzymes', pre.AS_Cardiac_Enzymes),
          ],
        },
        {
          title: 'S. Bilirubin',
          rows: [row('Total (mg%)', pre.AS_SBTotal), row('Direct (mg%)', pre.AS_SBDirect), row('Indirect', pre.AS_SBIndirect)],
        },
        {
          title: 'S. Proteins and enzymes',
          rows: [
            row('Albumin (gl%)', pre.AS_Albumin),
            row('Globulin (mg%)', pre.AS_Globulins),
            row('A/G Ratio', pre.AS_AGResio),
            row('SGPT (u/l)', pre.AS_SGPT),
            row('SGOT (u/l)', pre.AS_SGOT),
          ],
        },
        {
          title: 'Electrolytes',
          rows: [
            row('Na+ (mcq/l)', pre.AS_Na_Plus),
            row('K+ (mcq/l)', pre.AS_K),
            row('Cl- (mcq/l)', pre.AS_Cl),
            row('HCO3- (mcq/l)', pre.AS_HCO3),
          ],
        },
        {
          title: 'ECG and X-ray',
          rows: [
            row('ECG', pre.AS_ECG),
            row('ECG Notes', pre.PMH_ECG),
            row('X Ray Chest', pre.AS_X_Ray_Chest),
            row('X Ray Notes', pre.PMH_XRAY),
          ],
        },
        {
          title: 'Scans and other tests',
          rows: [
            row('Echocardiography', pre.AS_Echocardiography),
            row('CT Scan', pre.AS_CT_Scan),
            row('Coronary Angiography', pre.AS_Coronary_Angiography),
            row('MRI Scan', pre.AS_MRI_Scan),
            row('ABG', pre.AS_ABG),
            row('Doppler Study', pre.AS_Doppler_Study),
            row('TMT', pre.AS_TMT),
            row('Other', pre.AS_Other),
          ],
        },
      ],
    },
    {
      title: 'Pre-Operative Advice',
      icon: FileCheck,
      groups: [
        {
          title: 'Fasting and risk',
          rows: [
            row('NBM', pre.POA_NBM),
            row('NBM Notes', pre.POA_NBMText),
            row('ASA Grade', pre.POA_ASA_Grade),
            row('Case Type', pre.POA_ASA_Ememrgency),
          ],
        },
        {
          title: 'Consents',
          rows: [
            row('Procedure explained, risks explained, consent taken', pre.POA_Procedure_Consent),
            row('Blood transfusion consent taken', pre.POA_Blood_Transfusion_Consent),
            row('Name', pre.POA_Transfusion_Name),
            row('Relation', pre.POA_Transfusion_Relation),
            row('Anaesthesia risk consent taken', pre.POA_Anaesthesia_Risk_Consent),
          ],
        },
        { title: 'Pre-operative advice', rows: [row('Pre Operative Advice', pre.POA_PreOperativeAdvice)] },
      ],
    },
    {
      title: 'Immediate Pre-Operative Assessment',
      icon: ClipboardPen,
      groups: [
        {
          title: 'Immediate assessment',
          rows: [
            row('Medication Notes', intra.POA_Medication),
            row('Special Investigation', intra.POA_Special_Investigation),
            row('NBM Hrs', intra.POA_NRM_Hrs),
            row('Surgery Name', intra.POA_Surgery_Name),
          ],
        },
        { title: 'Vitals', rows: [row('BP', intra.POA_BP), row('Pulse (per min)', intra.POA_Pulse), row('SPO2 (%)', intra.POA_SPO2)] },
        { title: 'Systems', rows: [row('R/S', intra.POA_RS), row('CVS', intra.POA_CVS), row('Other', intra.POA_Other)] },
      ],
    },
    {
      title: 'Plan of Anesthesia',
      icon: CalendarCheck,
      rows: [
        row('Type of Anesthesia', intra.POA_TypeofAnesthesia),
        row('Date of Operation', intra.POA_DOO),
        row('OT In Time', intra.POA_OIT),
        row('Anesthesia In Time', intra.POA_AIT),
      ],
    },
    {
      title: 'Monitoring Selection',
      icon: MonitorCheck,
      groups: [
        {
          title: 'Routine monitors',
          rows: [
            row('ECG', yn(record.MS_ECG)),
            row('SPO₂', yn(record.MS_SPO2)),
            row('NIBP', yn(record.MS_NIBP)),
            row('Temperature', yn(record.MS_Temperature)),
            row('ETCO₂', yn(record.MS_ETCO2)),
            row('Urine Output', yn(record.MS_UrineOutput)),
            row('Blood Loss', yn(record.MS_Bloodloss)),
          ],
        },
        {
          title: 'Additional',
          rows: [
            row('Special monitors', list(intra.MS_special_monitors)),
            row('Equipment', list(intra.MS_equipment)),
            row('Support', list(intra.MS_support)),
            row('Other Notes', intra.MS_OtherRoutine),
          ],
        },
      ],
    },
    {
      title: 'Premedication',
      icon: Pill,
      groups: [
        {
          title: 'Anticholinergics',
          rows: [row('Atropine (mg)', intra.PM_Atorpine), row('Glycopyrrolate (mg)', intra.PM_Glycopyrrolate)],
        },
        {
          title: 'Acid control and antiemetics',
          rows: [
            row('Rantac (mg)', intra.PM_Rantac),
            row('Pantoprazole (mg)', intra.PM_Pantoprazole),
            row('Emeset (mg)', intra.PM_Emeset),
            row('Metoclopramide (mg)', intra.PM_Metoclopramide),
          ],
        },
        {
          title: 'Sedation and analgesia',
          rows: [
            row('Fentanyl (μg)', intra.PM_Fentanyl),
            row('Remifentanil (μg)', intra.PM_Remifentanil),
            row('Midazolam (mg)', intra.PM_Midazolam),
            row('Pentazocine (mg)', intra.PM_Pentazocine),
          ],
        },
        { title: 'Other drugs', rows: [row('Other drugs', intra.PM_others)] },
      ],
    },
    {
      title: 'Pre-Operative Procedure',
      icon: Syringe,
      groups: [
        {
          title: 'Intracath',
          rows: [
            row('Intracath (G)', intra.POP_Intracath),
            row('Intracath Notes', intra.POA_Intracath_Notes),
            row('Intracath 2 (G)', intra.POP_Intracath_2),
            row('Intracath 2 Notes', intra.POA_Intracath_Notes_2),
          ],
        },
        {
          title: 'Lines and catheters',
          rows: [
            row('Arterial Line', intra.POP_Arterial_Line),
            row('Arterial Place', intra.POP_ArterialSl_Place),
            row('Central Line', intra.POP_Central_Line),
            row('Central Place', intra.POP_Central_Place),
            row("Foley's Catheter", intra.POP_FoleysCatheter),
            row('Catheter Size', intra.POP_FoleysCatheter_Size),
            row("Ryle's Tube Size", intra.POP_Ryle_Tube),
          ],
        },
      ],
    },
    { title: 'Regional Anesthesia', icon: Blocks, groups: blockGroups },
    {
      title: 'General Anesthesia',
      icon: Wind,
      groups: [
        {
          title: 'Induction agents',
          rows: [
            row('Propofol', ga_.GA_Propofol),
            row('Thiopentone', ga_.GA_Thiopentone),
            row('Ketamine', ga_.GA_Ketamine),
            row('Etomidate', ga_.GA_Etomidate),
            row('Other', ga_.GA_InductionOther),
          ],
        },
        {
          title: 'Muscle relaxant',
          rows: [
            row('Atracurium', ga_.GA_Atracurium),
            row('Rocuronium', ga_.GA_Rocuronium),
            row('Suxamethonium', ga_.GA_Suxamethonium),
            row('Vecuronium', ga_.GA_Vecuronium),
          ],
        },
        {
          title: 'Laryngoscopy reflex attenuation',
          rows: [
            row('Lignocaine 10% Spray', picked(ga_.GA_ReflexDrugs, 'Lignocaine 10% Spray')),
            row('Lignocaine (Xylocard) 2%', picked(ga_.GA_ReflexDrugs, 'Lignocaine (Xylocard) 2%')),
          ],
        },
        {
          title: 'Airway',
          rows: [
            row('Airway device', ga_.GA_Device),
            row('Size', ga_.GA_Size),
            row('Kind', ga_.GA_Kind),
            row('OT/NT (Cm)', ga_.GA_Otnt),
            row('Cuff', ga_.GA_Cuff),
            row('Rapid Sequence', picked(ga_.GA_Flags, 'Rapid Seque')),
            row('Awake', picked(ga_.GA_Flags, 'Awake')),
            row('Difficult', picked(ga_.GA_Flags, 'Difficult')),
            row('Attempt', picked(ga_.GA_Flags, 'Attempt')),
            row('Oral Pack', picked(ga_.GA_Flags, 'Oral Pack')),
            row('Oralpack Before', ga_.GA_OralPackBefore),
            row('Oralpack After', ga_.GA_OralPackAfter),
            row('Note', ga_.GA_AirwayNote),
          ],
        },
        {
          title: 'Position',
          rows: [
            row('Position', ga_.GA_Position),
            row('Eye Protected', picked(ga_.GA_PositionChecks, 'Eye Protected')),
            row('Pressure Point Checked', picked(ga_.GA_PositionChecks, 'Pressure Point Checked')),
            row('Machine & Equipment Checked', picked(ga_.GA_PositionChecks, 'Machine & Equipment Checked')),
            row('Note', ga_.GA_PositionNote),
          ],
        },
        {
          title: 'Maintenance of anesthesia',
          rows: [
            row('O₂ ltr/min', ga_.GA_O2),
            row('Air ltr/min', ga_.GA_Air),
            row('N₂O ltr/min', ga_.GA_N2O),
            row('Sevoflurane %', agents.includes('Sevoflurane') ? ga_.GA_Sevoflurane : ''),
            row('Desflurane %', agents.includes('Desflurane') ? ga_.GA_Desflurane : ''),
            row('Isoflurane %', agents.includes('Isoflurane') ? ga_.GA_Isoflurane : ''),
            row('Halothane %', agents.includes('Halothane') ? ga_.GA_Halothane : ''),
            row('Propofol Infusion (ml/hr)', agents.includes('Propofol Infusion') ? ga_['GA_Propofol Infusion'] : ''),
            row('Other', agents.includes('Other') ? ga_.GA_Other : ''),
          ],
        },
        {
          title: 'Ventilation and circuit',
          rows: [row('Ventilation', ga_.GA_Ventilation), row('Circuit', list(ga_.GA_Circuit))],
        },
      ],
    },
    {
      title: 'Intra-Operative Drugs Given',
      icon: FlaskConical,
      groups: [
        { title: 'Intraoperative antibiotic', rows: drugRows(dg.antibiotic, 'Antibiotic') },
        { title: 'Intraoperative medicines', rows: drugRows(dg.intraMeds, 'Medicine') },
        { title: 'Anesthesia drugs entry', rows: drugRows(dg.aneDrugs, 'Drug') },
        { title: 'Other drugs', rows: drugRows(dg.others, 'Other drug') },
      ],
    },
    {
      title: 'Blood Products',
      icon: Droplets,
      groups: [
        {
          title: 'Quantity per bag size (ml)',
          rows: quantities(
            [
              ['PCV', 'PCV'],
              ['PRC', 'PRC'],
              ['FFP', 'FFP'],
              ['Cryo-precipitate', 'CRYO'],
            ],
            '',
          ),
        },
      ],
    },
    {
      title: 'IV Fluids & Drug',
      icon: Droplets,
      groups: [
        {
          title: 'IV fluids & drug (500 / 1000 ml)',
          rows: quantities(
            [
              ['RL', 'RL'],
              ['Plasmalite', 'Plasmalite'],
              ['NS', 'NS'],
              ['Iso-M/G/P', 'Isomaliatic'],
              ['DNS', 'DNS'],
              ['Colloids', 'Colloids'],
            ],
            'IvFlaids_',
          ),
        },
        {
          title: 'IV fluids (full range, ml)',
          rows: quantities(
            [
              ['RL', 'RL'],
              ['Iso-M/G/P', 'ISOMGP'],
              ['NS', 'NS'],
              ['DNS', 'DNS'],
              ['Plasmalite', 'Plasmalite'],
              ['Isomaliatic', 'Isomaliatic'],
              ['Colloids', 'Colloids'],
            ],
            'IV_',
          ),
        },
      ],
    },
    {
      title: 'Intra-Operative Events',
      icon: Heart,
      groups: [
        {
          title: 'Transplant',
          rows: [
            row('Transplant case', dg.IODG_TransplantCase),
            row('Clamp Start Time', dg.IODG_Clamp_Start),
            row('Clamp Release Time', dg.IODG_Clamp_Release_Time),
            row('Cold Ischamia Time', dg.IODG_Cold_Ischamia),
            row('Warm Ischamia Time', dg.IODG_Warm_Ischamia_Time),
          ],
        },
        {
          title: 'Cardiac surgery',
          rows: [
            row('Cardiac surgery', dg.IODG_CardiacSurgery),
            row('CPB Pump ON Time', dg.IODG_CPB_Pump_On_Time),
            row('CPB Pump OFF Time', dg.IODG_CPB_Pump_Off_Time),
          ],
        },
        {
          title: 'Event notes',
          rows: [
            row('Intra Operative Event Notes', dg.IODG_Intraoperative_Event_Notes),
            row('Treatment of Intra Operative Event Notes', dg.IODG_Intraoperative_Event_Notes_Treatment),
          ],
        },
      ],
    },
    {
      title: 'Intra-Operative Complication',
      icon: TriangleAlert,
      rows: [
        row('Intra Operative Complication', ic.IntraOperativeComplications),
        row('What happened', list(ic.IOC_Types)),
        row('Other', ic.IOC_OtherText),
        row('Complication', ic.Complication_Notes),
        row('Treatment', ic.Treatment_Notes),
      ],
    },
    {
      title: 'Duration of Anesthesia',
      icon: Clock,
      groups: [
        {
          title: 'Input',
          rows: [
            row('Total IV Fluids (ml)', has(durationSaved.ivFluidsTotal) ? durationSaved.ivFluidsTotal : totals.ivFluidsTotal),
            row('Blood Products (ml)', has(durationSaved.PCV_PRC_FFP_Total) ? durationSaved.PCV_PRC_FFP_Total : totals.bloodTotal),
            row('Total Input (ml)', durationSaved.Input_Total),
          ],
        },
        {
          title: 'Output',
          rows: [
            row('Urine Output (ml)', durationSaved.DOA_UrineOP),
            row('RT Aspiration (ml)', durationSaved.DOA_RtAspiration),
            row('Bloodloss (ml)', durationSaved.DOA_Bloodloss),
            row('I/U Difference (ml)', durationSaved.IU_Difference),
          ],
        },
        {
          title: 'Extubation',
          rows: [
            row('Plan to Extubate', du.DOA_PlanToExtubate),
            row('Elective Ventilation', du.DOA_ElectiveVentilation),
            row('Neostigmine (ml) + Glycopyrrolate (ml)', du.DOA_InNeostigmine),
            row('Other', du.DOA_Other),
          ],
        },
        {
          title: 'Duration',
          rows: [
            row('Anesthesia End Time', du.Anaesthesia_End_Time),
            row('OT End Time', du.OT_End_Time),
            row('Anesthesia (HH:MM)', durationSaved.AT_Duration),
            row('OT Duration (HH:MM)', durationSaved.OT_Duration),
          ],
        },
      ],
    },
    {
      title: 'Post-Op Complications',
      icon: ShieldAlert,
      groups: [
        {
          title: 'By system',
          rows: [
            row('Respiratory Complication', pc.RespiratoryComplication),
            row('Cardiovascular', pc.Cardiovascular),
            row('Central NS', pc.CentralNS),
            row('Metabolic', pc.Motabolic),
          ],
        },
        {
          title: 'Other',
          rows: [row('Other complication', pc.Other), row('Treatment Of Complication', pc.TreatmentOfComplication)],
        },
        { title: 'Outcome', rows: [row('Good Recovery?', pc.Score), row('Reason', pc.Reason)] },
      ],
    },
    {
      title: 'Post-Op Pain Management',
      icon: Bandage,
      groups: [
        {
          title: 'Analgesics',
          rows: [
            row('NSAID Drug', pp.Drug),
            row('NSAID Dose (IV/IM/PO)', pp.Dose),
            row('Paracetamol (ml) IV/IM/PO', pp.Parasetamol),
            row('Opioids Drug', pp.OpiodsDrug),
            row('Opioids Dose (mg/IM/IV)', pp.OpiodsDose),
          ],
        },
        {
          title: 'Epidural / infusion pump',
          rows: (pp.epidurals || []).length
            ? pp.epidurals.map((e, i) =>
                row(`Infusion ${i + 1}`, [e.EpiduralDrug, e.EpiduralDilution, [e.EpiduralRate, e.Unit].filter(Boolean).join(' ')].filter(Boolean).join(' · ')),
              )
            : [row('Infusion', '')],
        },
        { title: 'Other', rows: [row('Other drug and dose', pp.OtherDose)] },
      ],
    },
    {
      title: 'Recovery Criteria',
      icon: Activity,
      rows: [
        ...CRITERIA.map(({ field, title, options }) => {
          const score = rc.scores ? rc.scores[field] : undefined;
          const option = options.find(o => o.val === score);
          return row(title, option ? `${option.text} · ${score}` : '');
        }),
        row('Total Score', recoveryTotal === null ? '' : `${recoveryTotal} / ${MAX_SCORE}`),
      ],
    },
    {
      title: 'Graph Monitoring',
      icon: TrendingUp,
      rows: [
        row('Pulse', lastReading(record, 'Monitor_Pulse', 'bpm')),
        row('SPO₂', lastReading(record, 'Monitor_SPO2', '%')),
        row('NIBP', lastReading(record, 'Monitor_NIBP', '')),
        row('Urine Output', lastReading(record, 'Monitor_UrineOutput', 'ml')),
        row('Temperature', lastReading(record, 'Monitor_Temperature', '')),
        row('ETCO₂', lastReading(record, 'Monitor_ETCO2', 'mmHg')),
        row('Readings taken', ['Monitor_Pulse', 'Monitor_SPO2', 'Monitor_NIBP', 'Monitor_UrineOutput', 'Monitor_Temperature', 'Monitor_ETCO2'].reduce((n, k) => n + (Array.isArray(record[k]) ? record[k].filter(e => e && has(e.value)).length : 0), 0) || ''),
      ],
    },
    {
      title: 'Comment & Close',
      icon: MessageSquare,
      rows: [
        row('Comments', cc.comment),
        row('Signed By', signerName(record.Name, users)),
        row('Signed on', shownStamp(record.dateTime)),
        row('Comment History', (cc.comments || []).length ? `${cc.comments.length} comment${cc.comments.length === 1 ? '' : 's'}` : ''),
      ],
    },
  ];

  // Sections with nothing to list (no regional block, no past operations) still show, with a dash.
  SECTIONS.forEach(section => {
    if (section.groups && !section.groups.length) section.rows = [row('Details', '')];
    if (section.groups && !section.groups.length) delete section.groups;
  });

  return {
    PATIENT,
    HIGHLIGHTS,
    SECTIONS,
    closed: Boolean(record.procedureCompleted),
    cancelled: isCancelled(record.procedureCompleted),
    // The doctor's signature picture (for the printed report only).
    signature: typeof record.signatureField1 === 'string' ? record.signatureField1 : '',
  };
}
