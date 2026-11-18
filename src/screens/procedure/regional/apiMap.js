import { toApiTime, fromApiTime } from '../../../utils/apiFormat';

// Regional Anesthesia: the screen keeps a list of blocks (each a flat object of RA_* keys).
// The old panel saves them as the `RegionalAnesthesia` array and keeps one start time per type at the
// top of the record. Same key names as the old panel, except these three (shared by every type there).
const TYPE_PART = {
  'Spinal Anesthesia': 'Spinal',
  'Epidural Anesthesia': 'Epidural',
  'Nerve Blocks': 'Nerve',
};
const PARTS = ['Spinal', 'Epidural', 'Nerve'];

// [screen key, API key]
const RENAMED = [
  ['RA_Type', 'RA_TypeofRegionalAnesthesia'],
  ['RA_Effect', 'RA_Spinal_Effect'],
  ['RA_RecursivePlan', 'RA_Spinal_RecursivePlanOfAnesthesia'],
];
const SCREEN_ONLY = ['RA_Start_Time', ...RENAMED.map(([ui]) => ui)];

const startKey = part => `RA_${part}_Start_Time`;

/** One screen block -> one API block. */
function blockToApi(block) {
  const out = {};
  Object.keys(block).forEach(key => {
    if (!SCREEN_ONLY.includes(key)) out[key] = block[key];
  });
  RENAMED.forEach(([ui, api]) => {
    out[api] = block[ui] || '';
  });
  const part = TYPE_PART[block.RA_Type];
  if (part && block.RA_Start_Time) {
    const t = toApiTime(block.RA_Start_Time);
    out[startKey(part)] = `${t.H}:${t.M}`;
    out[`${startKey(part)}_Meridiem`] = t.AMPM;
  }
  return out;
}

/** One API block -> one screen block. */
function blockFromApi(block) {
  const out = {};
  Object.keys(block).forEach(key => {
    if (!RENAMED.some(([, api]) => api === key)) out[key] = block[key];
  });
  RENAMED.forEach(([ui, api]) => {
    if (block[api]) out[ui] = block[api];
  });
  const part = TYPE_PART[out.RA_Type];
  if (part && block[startKey(part)]) {
    const [h, m] = String(block[startKey(part)]).split(':');
    out.RA_Start_Time = fromApiTime(h, m, block[`${startKey(part)}_Meridiem`]);
  }
  return out;
}

/** Screen state ({ blocks }) -> API fields. */
export function toPayload(data) {
  const blocks = (data.blocks || []).map(blockToApi);
  const out = { RegionalAnesthesia: blocks };
  // The old panel shows one start time per type from the top of the record: use the first block of each.
  PARTS.forEach(part => {
    const first = blocks.find(b => b[startKey(part)]);
    out[startKey(part)] = first ? first[startKey(part)] : '';
    out[`${startKey(part)}_Meridiem`] = first
      ? first[`${startKey(part)}_Meridiem`]
      : '';
  });
  return out;
}

/** API record -> the screen fields the record has. */
export function fromRecord(record = {}) {
  const list = record.RegionalAnesthesia;
  if (!Array.isArray(list) || !list.length) return {};
  return { blocks: list.map(blockFromApi) };
}
