import { CRITERIA, MAX_SCORE } from './criteria';

// Recovery Criteria screen <-> the nested `recoverycriteria` object (sent whole on each save).
// `scores` on the screen is { field: '2' | '1' | '0' }. A criterion the doctor has not chosen is
// missing, so nothing is recorded as assessed when it was not: the total and `Score` are only
// written once every criterion has an answer (an empty string until then).

/** How many criteria have an answer. */
export const answeredCount = scores =>
  CRITERIA.filter(({ field }) => ['0', '1', '2'].includes(String(scores[field]))).length;

/** True when every criterion has an answer. */
export const isComplete = scores => answeredCount(scores) === CRITERIA.length;

/** Sum of the criteria scores. */
export const totalOf = scores =>
  CRITERIA.reduce((sum, { field }) => sum + Number(scores[field] || 0), 0);

/** The total, or null until every criterion is answered (an unassessed case has no score). */
export const assessedTotal = scores =>
  scores && isComplete(scores) ? totalOf(scores) : null;

export function toPayload(data) {
  const scores = data.scores || {};
  const total = assessedTotal(scores);
  const inner = {};
  CRITERIA.forEach(({ field }) => {
    inner[field] = scores[field] === undefined ? '' : String(scores[field]);
  });
  inner.total = total === null ? '' : total;
  inner.Score = total === null ? '' : total === MAX_SCORE ? 'Yes' : 'No';
  return { recoverycriteria: inner };
}

export function fromRecord(record = {}) {
  const inner = record.recoverycriteria;
  if (!inner || typeof inner !== 'object') return {};
  // A criterion the record does not have (or has empty) stays unanswered.
  const scores = {};
  CRITERIA.forEach(({ field }) => {
    const value = inner[field];
    if (value !== undefined && value !== null && value !== '') scores[field] = String(value);
  });
  return { scores };
}
