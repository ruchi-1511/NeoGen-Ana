// Post-Op Complications screen <-> the nested `PostOperativeCompilationMonitorung` object
// (the old panel's name, typo included; sent whole on each save). Screen keys equal the inner keys.
const KEYS = [
  'RespiratoryComplication',
  'Spasm',
  'PulmonaryEdema',
  'RespiratoryOther',
  'Cardiovascular',
  'Arrythymus',
  'Hypertension',
  'Hypotension',
  'CentralNS',
  'DelayedRecovery',
  'Seizures',
  'NeurologicalDeficit',
  'Motabolic',
  'Hypothermia',
  'Hyperthermia',
  'Other',
  'TreatmentOfComplication',
  'Score',
  'Reason',
];

export function toPayload(data) {
  const inner = {};
  KEYS.forEach(key => {
    inner[key] = data[key] || '';
  });
  return { PostOperativeCompilationMonitorung: inner };
}

export function fromRecord(record = {}) {
  const inner = record.PostOperativeCompilationMonitorung;
  if (!inner || typeof inner !== 'object') return {};
  const out = {};
  KEYS.forEach(key => {
    if (inner[key] !== undefined && inner[key] !== null) out[key] = inner[key];
  });
  return out;
}
