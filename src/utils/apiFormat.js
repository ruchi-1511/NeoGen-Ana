// Value shapes the screens use <-> the shapes the API stores.

const pad2 = n => String(n).padStart(2, '0');

/** 'DD/MM/YYYY' (date fields) -> 'YYYY-MM-DD'. Anything else passes through. */
export const toApiDate = text => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text || '');
  return m ? `${m[3]}-${m[2]}-${m[1]}` : text || '';
};

/** Today as 'DD/MM/YYYY' (the date fields' text). */
export const todayDate = () => {
  const d = new Date();
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
};

/** 'YYYY-MM-DD' (or an ISO date-time) -> 'DD/MM/YYYY'. */
export const fromApiDate = text => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text || '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : text || '';
};

/** 'hh:mm AM' (time fields) -> { H, M, AMPM } for keys such as POA_OT_Time_H / _M / _AMPM. */
export const toApiTime = text => {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(text || '');
  return m
    ? { H: pad2(m[1]), M: m[2], AMPM: m[3].toUpperCase() }
    : { H: '', M: '', AMPM: '' };
};

/** H, M, AMPM from the API -> 'hh:mm AM' ('' when the hour or minute is missing). */
export const fromApiTime = (h, m, ampm) =>
  h !== undefined && h !== '' && m !== undefined && m !== ''
    ? `${pad2(h)}:${pad2(m)} ${String(ampm || 'AM').toUpperCase()}`
    : '';

/** 'Yes' / 'No' answers <-> the API's booleans. */
export const yesNoToBool = value => value === 'Yes';
export const boolToYesNo = value => {
  if (value === true || value === 'true') return 'Yes';
  if (value === false || value === 'false') return 'No';
  return '';
};

/** A saved comment time (`2026-12-23 - 04:05 PM`) as shown: `23/12/2026 - 04:05 PM`. */
export const shownStamp = value =>
  String(value || '').replace(/^(\d{4})-(\d{2})-(\d{2})/, '$3/$2/$1');

/** The time saved with a comment or signature, on the phone's own clock: `2026-12-23 - 04:05 PM`. */
export const commentStamp = (now = new Date()) => {
  const two = n => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return `${date} - ${time}`;
};
