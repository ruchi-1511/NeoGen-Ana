import { toApiTime, fromApiTime } from '../../../utils/apiFormat';

// Monitoring Graph screen <-> the record's `Monitor_*` lists (old key names; each list is sent whole,
// as the server replaces a list on save). An entry is { value, edit_time: 'hh:mm', edit_time_meridiem,
// notes, datecur }; the screen shows { value, time: 'hh:mm AM', raw } (raw keeps the saved entry as it was).

// Screen monitor key -> API key.
const API_KEY = {
  pulse: 'Monitor_Pulse',
  SPO2: 'Monitor_SPO2',
  NIBP: 'Monitor_NIBP',
  UrineOutput: 'Monitor_UrineOutput',
  Temperature: 'Monitor_Temperature',
  ETCO2: 'Monitor_ETCO2',
  Bloodloss: 'Monitor_Bloodloss',
  IBP: 'Monitor_IBP',
  PAP: 'Monitor_PAP',
  EvokeP: 'Monitor_Evoke_P',
  CVP: 'Monitor_CVP',
  RIS: 'Monitor_RIS',
  CO: 'Monitor_CO',
  N_Stimulator: 'Monitor_N_Stimulare',
  Warmer: 'Monitor_Warmer',
  Doppler: 'Monitor_Doppler',
  TEE: 'Monitor_TEE',
  Hotline: 'Monitor_Hotline',
  BIS_Monitoring: 'Monitor_BIS_Monitoring',
  Humidifier: 'Monitor_Humidifier',
  Level_1: 'Monitor_Level_1',
  Blood_Warmer: 'Monitor_Blood_Warmer',
  Blanketrol: 'Monitor_Blanketrol',
  RTAspiration: 'Monitor_RTAspiration',
  Other: 'Monitor_Other',
};

export const apiKeyOf = key => API_KEY[key];

/** The record's saved entries for one monitor, as they are stored (blank entries left out). */
export const savedEntries = (record, key) =>
  (Array.isArray(record[API_KEY[key]]) ? record[API_KEY[key]] : []).filter(
    e => e && e.value !== undefined && e.value !== '',
  );

const toReading = entry => {
  const [h, m] = String(entry.edit_time || '').split(':');
  return {
    value: String(entry.value),
    time: fromApiTime(h, m, entry.edit_time_meridiem),
    raw: entry,
  };
};

/** record -> { monitorKey: [reading] } for every monitor that has readings. */
export function fromRecord(record = {}) {
  const out = {};
  Object.keys(API_KEY).forEach(key => {
    const list = savedEntries(record, key);
    if (list.length) out[key] = list.map(toReading);
  });
  return out;
}

/** A new API entry for a reading added now (`time` is 'hh:mm AM'). */
export function newEntry(value, time) {
  const t = toApiTime(time);
  return {
    value,
    edit_time: t.H ? `${t.H}:${t.M}` : '',
    edit_time_meridiem: t.AMPM,
    notes: '',
    datecur: new Date().toISOString(),
  };
}

/** Fields to save after adding a reading: the monitor's whole list with the new entry last. */
export function toPayload(record, key, entry) {
  return { [API_KEY[key]]: [...savedEntries(record, key), entry] };
}
