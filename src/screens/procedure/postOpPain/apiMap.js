// Post-Op Pain screen <-> record (same key names as the old panel, at the top of the record).
const TEXT = ['Drug', 'Dose', 'Parasetamol', 'OpiodsDrug', 'OpiodsDose', 'OtherDose'];
const blank = row =>
  !row.EpiduralDrug && !row.EpiduralDilution && !row.EpiduralRate && !row.Unit;

export function toPayload(data) {
  const out = {};
  TEXT.forEach(key => {
    out[key] = data[key] || '';
  });
  // The list is sent whole (the server replaces it); empty rows are left out.
  out.POPM_EpiduralFields = (data.epidurals || [])
    .filter(row => !blank(row))
    .map(row => ({
      EpiduralDrug: row.EpiduralDrug || '',
      EpiduralDilution: row.EpiduralDilution || '',
      EpiduralRate: row.EpiduralRate || '',
      Unit: row.Unit || '',
    }));
  return out;
}

export function fromRecord(record = {}) {
  const out = {};
  TEXT.forEach(key => {
    if (record[key] !== undefined && record[key] !== null) out[key] = record[key];
  });
  const list = record.POPM_EpiduralFields;
  if (Array.isArray(list)) {
    const rows = list.filter(row => row && typeof row === 'object' && !blank(row));
    if (rows.length) out.epidurals = rows;
  }
  return out;
}
