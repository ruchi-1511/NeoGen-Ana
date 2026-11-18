import { CRITERIA, MAX_SCORE } from './criteria';

// Recovery Criteria screen <-> the nested `recoverycriteria` object (sent whole on each save).
// `scores` on the screen is { field: '2' | '1' | '0' }.

/** Sum of the criteria scores. */
export const totalOf = scores =>
  CRITERIA.reduce((sum, { field }) => sum + Number(scores[field] || 0), 0);

export function toPayload(data) {
  const scores = data.scores || {};
  const total = totalOf(scores);
  const inner = {};
  CRITERIA.forEach(({ field }) => {
    inner[field] = String(scores[field] ?? '2');
  });
  inner.total = total;
  inner.Score = total === MAX_SCORE ? 'Yes' : 'No';
  return { recoverycriteria: inner };
}

export function fromRecord(record = {}) {
  const inner = record.recoverycriteria;
  if (!inner || typeof inner !== 'object') return {};
  // A criterion the record does not have keeps the best score (2), as on a new case.
  const scores = {};
  CRITERIA.forEach(({ field }) => {
    const value = inner[field];
    scores[field] = value !== undefined && value !== '' ? String(value) : '2';
  });
  return { scores };
}
