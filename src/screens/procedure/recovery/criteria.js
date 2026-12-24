// Criteria and scores follow the old admin panel's Recovery Criteria table (2 = best).
export const CRITERIA = [
  {
    field: 'color',
    title: 'Color / Oxygenation',
    options: [
      { val: '2', text: 'Pink', note: 'SPO2 > 92% on room air' },
      { val: '1', text: 'Pale or dusky', note: 'SPO2 > 90% Oxygen' },
      { val: '0', text: 'Cyanotic', note: 'SPO2 > 90% Oxygen' },
    ],
  },
  {
    field: 'Respiration',
    title: 'Respiration',
    options: [
      {
        val: '2',
        text: 'Can breathe deeply and cough',
        note: 'Breathes deeply and coughs freely',
      },
      {
        val: '1',
        text: 'Shallow but adequate exchange',
        note: 'Dyspneic, shallow or limited breathing',
      },
      { val: '0', text: 'Apnea or obstruction', note: 'Apnea' },
    ],
  },
  {
    field: 'Circulation',
    title: 'Circulation',
    options: [
      {
        val: '2',
        text: 'Blood pressure within 20% of normal',
        note: 'BP +/- 20 mm Hg of normal',
      },
      {
        val: '1',
        text: 'Blood pressure within 20-25% of normal',
        note: 'BP +/- 20-25 mm Hg of normal',
      },
      {
        val: '0',
        text: 'Blood pressure deviating > 50% of normal',
        note: 'BP more than +/- 50 mm Hg of normal',
      },
    ],
  },
  {
    field: 'Consciousness',
    title: 'Consciousness',
    options: [
      { val: '2', text: 'Awake, alert and oriented', note: 'Fully awake' },
      {
        val: '1',
        text: 'Arousable but readily drifts back to sleep',
        note: 'Arousable on calling',
      },
      { val: '0', text: 'No movement', note: 'No response' },
    ],
  },
  {
    field: 'Activity',
    title: 'Activity',
    options: [
      { val: '2', text: 'Moves all extremities' },
      { val: '1', text: 'Moves two extremities' },
      { val: '0', text: 'No movement' },
    ],
  },
  {
    field: 'PainServeityAsPerVAS',
    title: 'Pain severity as per VAS',
    options: [
      { val: '2', text: '1 to 5' },
      { val: '1', text: '6 to 8' },
      { val: '0', text: '9 to 10' },
    ],
  },
  {
    field: 'AssociatedComplains',
    title: 'Associated complaints',
    options: [
      { val: '2', text: 'Mild' },
      { val: '1', text: 'Moderate' },
      { val: '0', text: 'Severe' },
    ],
  },
];

export const SCORE_TONE = { 2: 'success', 1: 'warning', 0: 'error' };
export const MAX_SCORE = CRITERIA.length * 2;
