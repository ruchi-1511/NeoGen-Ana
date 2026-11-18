// General Anesthesia screen fields <-> the old panel's record shape (the server stores any JSON, and
// it merges only the top level, so every nested object is sent whole on each save).

const truthy = value => value === true || value === 'true';
const nested = (record, key) =>
  record[key] && typeof record[key] === 'object' ? record[key] : null;

// Plain text fields: [screen key, nested object, key inside it].
const TEXT = [
  ['GA_Propofol', 'InductionAgents', 'Propofol'],
  ['GA_Thiopentone', 'InductionAgents', 'Thiopentone'],
  ['GA_Ketamine', 'InductionAgents', 'ketamine'],
  ['GA_Etomidate', 'InductionAgents', 'Etomidate'],
  ['GA_InductionOther', 'InductionAgents', 'Other'],
  ['GA_Atracurium', 'MuscleRelaxer', 'Atracurium'],
  ['GA_Rocuronium', 'MuscleRelaxer', 'Rocuronium'],
  ['GA_Suxamethonium', 'MuscleRelaxer', 'Suxamethonium'],
  ['GA_Vecuronium', 'MuscleRelaxer', 'Vecuronium'],
  ['GA_Device', 'LaryngoscopyReflaxAttenuation', 'Lma_Ett'],
  ['GA_AirwayNote', 'LaryngoscopyReflaxAttenuation', 'LMA_ETT_Note'],
  ['GA_Size', 'LaryngoscopyReflaxAttenuation', 'Size'],
  ['GA_Kind', 'LaryngoscopyReflaxAttenuation', 'Kind'],
  ['GA_Otnt', 'LaryngoscopyReflaxAttenuation', 'Otnt'],
  ['GA_Cuff', 'LaryngoscopyReflaxAttenuation', 'Cuff'],
  ['GA_OralPackBefore', 'LaryngoscopyReflaxAttenuation', 'OralPackBefore'],
  ['GA_OralPackAfter', 'LaryngoscopyReflaxAttenuation', 'OralPackAfterText'],
  ['GA_Position', 'Position', 'position1'],
  ['GA_PositionNote', 'Position', 'Note'],
  ['GA_O2', 'MaintenanceOfAnesthesia', 'O2'],
  ['GA_Air', 'MaintenanceOfAnesthesia', 'Air'],
  ['GA_N2O', 'MaintenanceOfAnesthesia', 'N2O'],
  ['GA_Sevoflurane', 'MaintenanceOfAnesthesia', 'SevofluraneinPercentage'],
  ['GA_Desflurane', 'MaintenanceOfAnesthesia', 'DesfluraneinPercentage'],
  ['GA_Isoflurane', 'MaintenanceOfAnesthesia', 'IsofluraneinPercentage'],
  ['GA_Halothane', 'MaintenanceOfAnesthesia', 'HalothaneinPercentage'],
  [
    'GA_Propofol Infusion',
    'MaintenanceOfAnesthesia',
    'PropofolInfactionPercentage',
  ],
  ['GA_Other', 'MaintenanceOfAnesthesia', 'Other'],
];

// Chip groups: [screen key, nested object, [chip label, boolean key]].
const CHIPS = [
  [
    'GA_ReflexDrugs',
    'LaryngoscopyReflaxAttenuation',
    [
      ['Lignocaine 10% Spray', 'LignocaineSpray'],
      ['Lignocaine (Xylocard) 2%', 'Lignocaine'],
    ],
  ],
  [
    'GA_Flags',
    'LaryngoscopyReflaxAttenuation',
    [
      ['Rapid Seque', 'RapidSeque'],
      ['Awake', 'Awake'],
      ['Difficult', 'Difficult'],
      ['Attempt', 'Attempt'],
      ['Oral Pack', 'OralPack'],
    ],
  ],
  [
    'GA_PositionChecks',
    'Position',
    [
      ['Eye Protected', 'EyeProtected'],
      ['Pressure Point Checked', 'PressurePointChecked'],
      ['Machine & Equipment Checked', 'MachineEquipmentChecked'],
    ],
  ],
  [
    'GA_Agents',
    'MaintenanceOfAnesthesia',
    [
      ['Sevoflurane', 'IsSevoflurane'],
      ['Desflurane', 'IsDesflurane'],
      ['Isoflurane', 'IsIsoflurane'],
      ['Halothane', 'IsHalothane'],
      ['Propofol Infusion', 'IsPropofolInfaction'],
      ['Other', 'MaintenanceOther'],
    ],
  ],
  [
    'GA_Circuit',
    'Circuit',
    [
      ['Bain', 'IsBain'],
      ['Circle Absorber', 'IsCircleAbsorber'],
      ['Jackson Rees', 'IsJacksonRees'],
    ],
  ],
];

const GROUPS = [
  'InductionAgents',
  'MuscleRelaxer',
  'LaryngoscopyReflaxAttenuation',
  'Position',
  'MaintenanceOfAnesthesia',
  'Circuit',
];

/** Screen state -> API fields (whole nested objects). */
export function toPayload(data) {
  const out = { Ventilation: data.GA_Ventilation || '' };
  GROUPS.forEach(group => {
    out[group] = {};
  });
  TEXT.forEach(([ui, group, key]) => {
    out[group][key] = data[ui] || '';
  });
  CHIPS.forEach(([ui, group, items]) => {
    const chosen = data[ui] || [];
    items.forEach(([label, key]) => {
      out[group][key] = chosen.includes(label);
    });
  });
  return out;
}

/** API record -> the screen fields the record has. */
export function fromRecord(record = {}) {
  const out = {};
  if (record.Ventilation) out.GA_Ventilation = record.Ventilation;
  TEXT.forEach(([ui, group, key]) => {
    const obj = nested(record, group);
    if (obj && obj[key] !== undefined && obj[key] !== null) out[ui] = obj[key];
  });
  CHIPS.forEach(([ui, group, items]) => {
    const obj = nested(record, group);
    if (obj) {
      out[ui] = items.filter(([, key]) => truthy(obj[key])).map(([l]) => l);
    }
  });
  return out;
}
