import { resolveKind, checkBP } from '../../utils/inputFormat';

// Monitors follow the old Graph Monitoring page. Special monitors chosen in
// Monitoring Selection are added to this list once the screens share data.
// `kind` / `max` follow utils/inputFormat; NIBP is entered with `BpField`.
export const MONITORS = [
  { key: 'pulse', label: 'Pulse', placeholder: 'bpm', kind: 'pulse' },
  { key: 'SPO2', label: 'SPO₂', placeholder: '%', kind: 'spo2' },
  { key: 'NIBP', label: 'NIBP', bp: true },
  {
    key: 'UrineOutput',
    label: 'Urine Output',
    placeholder: 'ml',
    kind: 'decimal',
    max: 20000,
    cumulative: true,
  },
  {
    key: 'Temperature',
    label: 'Temperature',
    placeholder: '°F',
    kind: 'temperature',
  },
  {
    key: 'ETCO2',
    label: 'ETCO₂',
    placeholder: 'mmHg',
    kind: 'decimal',
    min: 0,
    max: 100,
  },
  {
    key: 'Bloodloss',
    label: 'Blood Loss',
    placeholder: 'ml',
    kind: 'decimal',
    max: 20000,
    cumulative: true,
  },
];

// The 18 optional monitors chosen in Monitoring Selection (same three groups). Until the screens share
// data they are all available under "More"; each is a plain number reading like the old panel.
export const OPTIONAL_GROUPS = [
  {
    title: 'Special monitors',
    items: [
      ['IBP', 'IBP'],
      ['PAP', 'PAP'],
      ['EvokeP', 'Evoke P'],
      ['CVP', 'CVP'],
      ['RIS', 'RIS'],
      ['CO', 'CO'],
      ['N_Stimulator', 'N. Stimulator'],
    ],
  },
  {
    title: 'Equipment',
    items: [
      ['Warmer', 'Warmer'],
      ['Doppler', 'Doppler'],
      ['TEE', 'TEE'],
      ['Hotline', 'Hotline'],
      ['BIS_Monitoring', 'BIS Monitoring'],
      ['Humidifier', 'Humidifier'],
      ['Level_1', 'Level1'],
    ],
  },
  {
    title: 'Support',
    items: [
      ['Blood_Warmer', 'Blood Warmer'],
      ['Blanketrol', 'Blanketrol'],
      ['RTAspiration', 'RT Aspiration'],
      ['Other', 'Other'],
    ],
  },
];

export const OPTIONAL = OPTIONAL_GROUPS.flatMap(group =>
  group.items.map(([key, label]) => ({
    key,
    label,
    placeholder: 'value',
    kind: 'decimal',
    min: 0,
    max: 100000,
  })),
);
export const ROUTINE = MONITORS.length;
MONITORS.push(...OPTIONAL);

// Sample readings so the chart has something to draw.
export const SEED = {
  pulse: [
    { value: '78', time: '09:00 AM' },
    { value: '82', time: '09:15 AM' },
    { value: '76', time: '09:30 AM' },
    { value: '88', time: '09:45 AM' },
  ],
  SPO2: [
    { value: '98', time: '09:00 AM' },
    { value: '99', time: '09:15 AM' },
    { value: '97', time: '09:30 AM' },
  ],
  NIBP: [
    { value: '120/80', time: '09:00 AM' },
    { value: '126/82', time: '09:15 AM' },
    { value: '118/76', time: '09:30 AM' },
  ],
};

// Chip that shows every monitor's graph at once.
export const ALL = 'all';

export const nowLabel = () => {
  const d = new Date();
  const hours = String(d.getHours() % 12 || 12).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};

export const numbers = list => list.map(item => parseFloat(item.value) || 0);

export function buildSeries(monitor, readings) {
  if (monitor.bp) {
    const parts = readings.map(item => String(item.value).split('/'));
    return [
      {
        label: 'Systolic',
        values: parts.map(p => parseFloat(p[0]) || 0),
        tone: 'primary',
      },
      {
        label: 'Diastolic',
        values: parts.map(p => parseFloat(p[1]) || 0),
        tone: 'error',
      },
    ];
  }
  const values = numbers(readings);
  if (monitor.cumulative) {
    let sum = 0;
    return [
      { label: monitor.label, values, tone: 'primary' },
      {
        label: `${monitor.label} (cumulative)`,
        values: values.map(v => (sum += v)),
        tone: 'error',
      },
    ];
  }
  return [{ label: monitor.label, values, tone: 'primary' }];
}

// Message for a reading that cannot be added ('' when fine).
export const problemWith = (item, value) => {
  if (!value) return 'Enter a reading';
  if (item.bp)
    return checkBP(value) || (value.includes('/') ? '' : 'Enter both values');
  const rule = resolveKind(item.kind, item);
  return Number.isNaN(parseFloat(value))
    ? 'Enter a number'
    : rule.validate(value, rule);
};
