import { toApiTime, fromApiTime } from '../../../utils/apiFormat';

// Drugs Given screen <-> the old panel's record shape. The server merges only the top level,
// so each list and `IntraOperativerugGiven` is sent whole.

const SIZES = ['50', '100', '150', '200', '250', '300', '350', '500', '1000'];
const FLUIDS = ['RL', 'ISOMGP', 'NS', 'DNS', 'Plasmalite', 'Isomaliatic', 'Colloids'];
const PRODUCTS = ['PCV', 'PRC', 'FFP', 'CRYO'];
const SIMPLE_FLUIDS = ['RL', 'Plasmalite', 'NS', 'Isomaliatic', 'DNS', 'Colloids'];
const SIMPLE_SIZES = ['500', '1000'];

const pad4 = size => String(size).padStart(4, '0');

// Screen key -> [API group, API key] for every quantity box.
const QUANTITIES = [];
PRODUCTS.forEach(p =>
  SIZES.forEach(s =>
    QUANTITIES.push([`${p}${s}`, 'PCV_PRC_FFP', `${p}${pad4(s)}`]),
  ),
);
FLUIDS.forEach(f =>
  SIZES.forEach(s =>
    QUANTITIES.push([`IV_${f}${s}`, 'IV_Fluids', `${f}${pad4(s)}`]),
  ),
);
SIMPLE_FLUIDS.forEach(f =>
  SIMPLE_SIZES.forEach(s =>
    QUANTITIES.push([`IvFlaids_${f}${s}`, 'IvFlaids', `${f}${s}`]),
  ),
);

// Lists: screen key -> API key, and whether each row has a time (otherwise a frequency).
const LISTS = [
  ['antibiotic', 'Antibiotic', false],
  ['intraMeds', 'IntraoperativeMedicine', true],
  ['aneDrugs', 'AnaesthesiaDrugs', true],
  ['others', 'others', false],
];

// Transplant and cardiac times: [screen key, API time key, API meridiem key].
const TIMES = [
  ['IODG_Clamp_Start', 'IODG_Clamp_Start', 'IODG_Clamp_Start_Meridiem'],
  [
    'IODG_Clamp_Release_Time',
    'IODG_Clamp_Release_Time',
    'IODG_Clamp_Release_Meridiem',
  ],
  ['IODG_Cold_Ischamia', 'IODG_Cold_Ischamia', 'IODG_Cold_Ischamia_Meridiem'],
  [
    'IODG_Warm_Ischamia_Time',
    'IODG_Warm_Ischamia_Time',
    'IODG_Warm_Ischamia_Meridiem',
  ],
  [
    'IODG_CPB_Pump_On_Time',
    'IODG_CPB_Pump_On_Time',
    'IODG_CPB_Pump_On_Time_Meridiem',
  ],
  [
    'IODG_CPB_Pump_Off_Time',
    'IODG_CPB_Pump_Off_Time',
    'IODG_CPB_Pump_Off_Time_Meridiem',
  ],
];

const TEXT = [
  'IODG_TransplantCase',
  'IODG_CardiacSurgery',
  'IODG_Intraoperative_Event_Notes',
  'IODG_Intraoperative_Event_Notes_Treatment',
];

const has = value => value !== undefined && value !== null;
const isBlank = row =>
  !row.name && !row.Dosage && !row.unit && !row.Frequency && !row.time;

/** True when a drug row has details but no name (such a row must not be saved). */
export const missingName = row => !isBlank(row) && !String(row.name || '').trim();

export const hasUnnamedRow = data =>
  LISTS.some(([ui]) => (data[ui] || []).some(missingName));

function rowToApi(row, timed) {
  const out = { name: row.name || '', Dosage: row.Dosage || '', unit: row.unit || '' };
  if (timed) {
    const t = toApiTime(row.time);
    out.time = t.H ? `${t.H}:${t.M}` : '';
    out.End_Time_Meridiem = t.AMPM;
  } else {
    out.Frequency = row.Frequency || '';
  }
  return out;
}

function rowFromApi(row, timed) {
  const out = { name: row.name || '', Dosage: row.Dosage || '', unit: row.unit || '' };
  if (timed) {
    const [h, m] = String(row.time || '').split(':');
    out.time = fromApiTime(h, m, row.End_Time_Meridiem);
  } else {
    out.Frequency = row.Frequency || '';
  }
  return out;
}

/** Screen state -> API fields. */
export function toPayload(data) {
  const out = {};
  LISTS.forEach(([ui, api, timed]) => {
    out[api] = (data[ui] || []).filter(r => !isBlank(r)).map(r => rowToApi(r, timed));
  });
  const given = { IV_Fluids: {}, PCV_PRC_FFP: {}, IvFlaids: {} };
  QUANTITIES.forEach(([ui, group, key]) => {
    given[group][key] = data[ui] || '';
  });
  out.IntraOperativerugGiven = given;
  TEXT.forEach(key => {
    out[key] = data[key] || '';
  });
  TIMES.forEach(([ui, apiTime, apiMeridiem]) => {
    const t = toApiTime(data[ui]);
    out[apiTime] = t.H ? `${t.H}:${t.M}` : '';
    out[apiMeridiem] = t.AMPM;
  });
  return out;
}

/** API record -> the screen fields the record has. */
export function fromRecord(record = {}) {
  const out = {};
  LISTS.forEach(([ui, api, timed]) => {
    if (Array.isArray(record[api])) {
      const rows = record[api].filter(r => r && typeof r === 'object' && !isBlank(r));
      if (rows.length) out[ui] = rows.map(r => rowFromApi(r, timed));
    }
  });
  const given = record.IntraOperativerugGiven;
  if (given && typeof given === 'object') {
    QUANTITIES.forEach(([ui, group, key]) => {
      const value = given[group] && given[group][key];
      if (has(value) && value !== '') out[ui] = String(value);
    });
  }
  TEXT.forEach(key => {
    if (has(record[key])) out[key] = record[key];
  });
  TIMES.forEach(([ui, apiTime, apiMeridiem]) => {
    if (record[apiTime]) {
      const [h, m] = String(record[apiTime]).split(':');
      out[ui] = fromApiTime(h, m, record[apiMeridiem]);
    }
  });
  return out;
}

/** Total ml of one group of quantity boxes (PCV_PRC_FFP or IV_Fluids): bag size in the key times the count. */
const groupTotal = group =>
  Object.keys(group || {}).reduce((sum, key) => {
    const size = /(\d{4})$/.exec(key);
    return size ? sum + Number(size[1]) * (parseFloat(group[key]) || 0) : sum;
  }, 0);

/** { ivFluidsTotal, bloodTotal } in ml, from the saved Drugs Given quantities (as the old panel adds them). */
export function fluidTotals(record = {}) {
  const given = record.IntraOperativerugGiven || {};
  return {
    ivFluidsTotal: groupTotal(given.IV_Fluids),
    bloodTotal: groupTotal(given.PCV_PRC_FFP),
  };
}
