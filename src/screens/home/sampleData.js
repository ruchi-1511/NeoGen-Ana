export const USER_NAME = 'Suriya';
export const CREDITS = 997;
export const STATUS_FILTERS = ['All', 'Open', 'Closed'];

export const PROCEDURES_DATA = [
  {
    id: '01',
    patientName: 'Kavita Sharma',
    age: 38,
    gender: 'Female',
    procedure: 'Laparoscopic Cholecystectomy',
    hospital: 'Suriya Hospital',
    doctor: 'Dr. S. Mehta',
    date: '16 Oct 2026',
    status: 'Open',
  },
  {
    id: '02',
    patientName: 'Priya Sundaram',
    age: 34,
    gender: 'Female',
    procedure: 'Total Thyroidectomy',
    hospital: 'Main OT Complex',
    doctor: 'Dr. Suriya',
    date: '16 Oct 2026',
    status: 'Open',
  },
  {
    id: '03',
    patientName: 'Mohammed Al-Harbi',
    age: 61,
    gender: 'Male',
    procedure: 'Total Hip Arthroplasty',
    hospital: 'Suriya Hospital',
    doctor: 'Dr. Suriya',
    date: '15 Oct 2026',
    status: 'Closed',
  },
  {
    id: '04',
    patientName: 'Robert Brown',
    age: 42,
    gender: 'Male',
    procedure: 'Lumbar Spine Decompression',
    hospital: 'Apollo Specialty',
    doctor: 'Dr. Suriya',
    date: '14 Oct 2026',
    status: 'Closed',
  },
];

// `tone` maps to a StatusPill tone (theme role), so no colors live in the data.
export const UPCOMING_PROCEDURES = [
  {
    id: 'UP-01',
    time: '10:30 AM - 12:00 PM',
    patientName: 'Rahul Verma',
    procedure: 'Arthroscopic ACL Reconstruction',
    ot: 'OT-1',
    hospital: 'Suriya Hospital',
    surgeon: 'Dr. H. Patel',
    status: 'Scheduled',
    tone: 'secondary',
  },
  {
    id: 'UP-02',
    time: '01:15 PM - 02:30 PM',
    patientName: 'Anita Desai',
    procedure: 'Emergency Appendectomy',
    ot: 'OT-3',
    hospital: 'Main OT Complex',
    surgeon: 'Dr. R. Joshi',
    status: 'Pre-Op Ready',
    tone: 'warning',
  },
  {
    id: 'UP-03',
    time: '04:00 PM - 06:30 PM',
    patientName: 'Vikram Singhania',
    procedure: 'Coronary Artery Bypass (CABG)',
    ot: 'Cardiac OT',
    hospital: 'Apollo Specialty',
    surgeon: 'Dr. V. Shah',
    status: 'Scheduled',
    tone: 'secondary',
  },
];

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

export const SAMPLE_TODOS = [
  { id: 1, text: 'Review pre-op notes for tomorrow', done: false },
  { id: 2, text: 'Check anesthesia machine log', done: true },
];

export const matchesQuery = (query, fields) => {
  const q = query.trim().toLowerCase();
  return !q || fields.some(f => f.toLowerCase().includes(q));
};
