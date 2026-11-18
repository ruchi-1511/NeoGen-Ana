export const STATUS_FILTERS = ['All', 'Open', 'Closed'];

const MONTH_INDEX = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

// '16 Oct 2026' -> 'YYYY-MM-DD' so it can be compared with the date range keys ('' when unreadable).
export const dateToKey = text => {
  const [day, month, year] = String(text || '').split(' ');
  if (!(month in MONTH_INDEX) || !year) return '';
  return `${year}-${String(MONTH_INDEX[month] + 1).padStart(
    2,
    '0',
  )}-${day.padStart(2, '0')}`;
};

export const matchesQuery = (query, fields) => {
  const q = query.trim().toLowerCase();
  return !q || fields.some(f => f.toLowerCase().includes(q));
};

// Fixed height of the Dashboard lists (Start New Procedure, Upcoming Procedures): about four rows, then
// the list scrolls inside its card so a long list does not push the rest of the page down.
export const LIST_HEIGHT = 360;
