import { boolToYesNo } from '../../../utils/apiFormat';

// Intra-Operative Complication screen <-> record (the old panel keeps these at the top of the record).
const FLAGS = [
  ['Cyanosis', 'Cyanosis'],
  ['Spasm', 'Spasm'],
  ['Arrhythmias', 'Arrhythmias'],
  ['Hypertension', 'Hypertension'],
  ['Hypotension', 'Hypotension'],
  ['Other', 'Other'],
];

const truthy = value => value === true || value === 'true';

export function toPayload(data) {
  const chosen = data.IOC_Types || [];
  const out = {
    IntraOperativeComplications: data.IntraOperativeComplications || '',
    OtherText: chosen.includes('Other') ? data.IOC_OtherText || '' : '',
    Complication_Notes: data.Complication_Notes || '',
    Treatment_Notes: data.Treatment_Notes || '',
  };
  FLAGS.forEach(([label, key]) => {
    out[key] = chosen.includes(label);
  });
  return out;
}

export function fromRecord(record = {}) {
  const out = {};
  const answer = record.IntraOperativeComplications;
  if (answer === 'Yes' || answer === 'No') out.IntraOperativeComplications = answer;
  else if (typeof answer === 'boolean') {
    out.IntraOperativeComplications = boolToYesNo(answer);
  }
  if (FLAGS.some(([, key]) => record[key] !== undefined)) {
    out.IOC_Types = FLAGS.filter(([, key]) => truthy(record[key])).map(
      ([label]) => label,
    );
  }
  ['OtherText', 'Complication_Notes', 'Treatment_Notes'].forEach(key => {
    if (record[key] !== undefined && record[key] !== null) {
      out[key === 'OtherText' ? 'IOC_OtherText' : key] = record[key];
    }
  });
  return out;
}
