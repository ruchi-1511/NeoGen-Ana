import {
  toApiDate,
  fromApiDate,
  toApiTime,
  fromApiTime,
  yesNoToBool,
  boolToYesNo,
} from '../../../utils/apiFormat';

// Intra-Operative screen fields <-> API keys (names follow src/Reference/api/08_intraoperative.md;
// fields the doc does not list keep the old panel's key so nothing typed is lost).

// Same value, different key: [screen key, API key].
const RENAMED = [
  ['PM_Atorpine', 'PM_Atropine'],
  ['PM_Glycopyrrolate', 'PM_Glycopyrolate'],
  ['PM_Rantac', 'PM_Ranitidine'],
  ['PM_others', 'PM_Other'],
  ['POP_Intracath', 'POP_IntracathSize'],
  ['POP_Ryle_Tube', 'POP_RyleSize'],
  ['POP_FoleysCatheter_Size', 'POP_CatheterSize'],
];

// Same key on both sides.
const SAME = [
  'POA_Medication',
  'POA_Special_Investigation',
  'POA_NRM_Hrs',
  'POA_Surgery_Name',
  'POA_Pulse',
  'POA_BP',
  'POA_SPO2',
  'POA_RS',
  'POA_CVS',
  'POA_Other',
  'PM_Pantoprazole',
  'PM_Emeset',
  'PM_Remifentanil',
  'PM_Pentazocine',
  'PM_Fentanyl',
  'PM_Metoclopramide',
  'PM_Midazolam',
  'POA_Intracath_Notes',
  'POP_Intracath_2',
  'POA_Intracath_Notes_2',
  'POP_ArterialSl_Place',
  'POP_Central_Place',
  'MS_Routine',
];

// Yes / No on screen, true / false in the API.
const BOOLEANS = [
  ['POP_Arterial_Line', 'POP_ALine'],
  ['POP_Central_Line', 'POP_CVP'],
  ['POP_FoleysCatheter', 'POP_Catheter'],
];

// Time fields: screen key -> API key prefix (<prefix>_H, _M, _AMPM).
const TIMES = [
  ['POA_OIT', 'POA_OT_Time'],
  ['POA_AIT', 'POA_SurgeryStartTime'],
];

// Plan of anesthesia: screen value <-> API POA_Type.
const PLAN_TO_API = { GA: 'General', Regional: 'Regional', MAC: 'MAC' };
const PLAN_FROM_API = { General: 'GA', Regional: 'Regional', MAC: 'MAC' };

// Chosen monitors: screen group key -> [chip label, API boolean key].
const MONITORS = {
  MS_special_monitors: [
    ['IBP', 'MS_IBP'],
    ['PAP', 'MS_PAP'],
    ['Evoke P', 'MS_Evoke_P'],
    ['CVP', 'MS_CVP'],
    ['RIS', 'MS_RIS'],
    ['CO', 'MS_CO'],
    ['N. Stimulator', 'MS_N_Stimulator'],
  ],
  MS_equipment: [
    ['Warmer', 'MS_Warmer'],
    ['Doppler', 'MS_Doppler'],
    ['TEE', 'MS_TEE'],
    ['Hotline', 'MS_Hotline'],
    ['BIS Monitoring', 'MS_BIS'],
    ['Humidifier', 'MS_Humidifier'],
    ['Level1', 'MS_Level1'],
  ],
  MS_support: [
    ['Blood Warmer', 'MS_Blood_Warmer'],
    ['Blanketrol', 'MS_Blanketrol'],
    ['RT Aspiration', 'MS_RTAspiration'],
    ['Other', 'MS_Other_Selected'],
  ],
};

// Routine monitors are always on (the doc sends them as true).
const ROUTINE = [
  'MS_ECG',
  'MS_SPO2',
  'MS_NIBP',
  'MS_Bloodloss',
  'MS_Temperature',
  'MS_ETCO2',
  'MS_UrineOutput',
];

const has = (record, key) => record[key] !== undefined && record[key] !== null;

/** Screen state -> API fields. */
export function toPayload(data) {
  const out = {};
  SAME.forEach(key => {
    out[key] = data[key] || '';
  });
  RENAMED.forEach(([ui, api]) => {
    out[api] = data[ui] || '';
  });
  BOOLEANS.forEach(([ui, api]) => {
    out[api] = yesNoToBool(data[ui]);
  });
  TIMES.forEach(([ui, prefix]) => {
    const t = toApiTime(data[ui]);
    out[`${prefix}_H`] = t.H;
    out[`${prefix}_M`] = t.M;
    out[`${prefix}_AMPM`] = t.AMPM;
  });
  out.POA_Type = PLAN_TO_API[data.POA_TypeofAnesthesia] || '';
  out.POA_DOO = toApiDate(data.POA_DOO);
  ROUTINE.forEach(key => {
    out[key] = true;
  });
  Object.keys(MONITORS).forEach(group => {
    const chosen = data[group] || [];
    MONITORS[group].forEach(([label, api]) => {
      out[api] = chosen.includes(label);
    });
  });
  out.MS_Other = data.MS_OtherRoutine || '';
  return out;
}

/** API record -> the screen fields the record has. */
export function fromRecord(record = {}) {
  const out = {};
  SAME.forEach(key => {
    if (has(record, key)) out[key] = record[key];
  });
  RENAMED.forEach(([ui, api]) => {
    if (has(record, api)) out[ui] = record[api];
  });
  BOOLEANS.forEach(([ui, api]) => {
    if (has(record, api)) out[ui] = boolToYesNo(record[api]);
  });
  TIMES.forEach(([ui, prefix]) => {
    if (has(record, `${prefix}_H`)) {
      out[ui] = fromApiTime(
        record[`${prefix}_H`],
        record[`${prefix}_M`],
        record[`${prefix}_AMPM`],
      );
    }
  });
  if (has(record, 'POA_Type')) {
    out.POA_TypeofAnesthesia = PLAN_FROM_API[record.POA_Type] || '';
  }
  if (has(record, 'POA_DOO')) out.POA_DOO = fromApiDate(record.POA_DOO);
  if (has(record, 'MS_Other')) out.MS_OtherRoutine = record.MS_Other;
  Object.keys(MONITORS).forEach(group => {
    if (MONITORS[group].some(([, api]) => has(record, api))) {
      out[group] = MONITORS[group]
        .filter(([, api]) => record[api] === true || record[api] === 'true')
        .map(([label]) => label);
    }
  });
  return out;
}
