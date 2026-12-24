import React from 'react';
import { View } from 'react-native';
import {
  Pill,
  FlaskConical,
  Syringe,
  ClipboardList,
} from 'lucide-react-native';
import { Row, Field, Panel, PANEL_TONES, bindText } from '../common/formKit';

const GROUP_ICONS = [Pill, FlaskConical, Syringe];

// Drug fields follow the old panel (PM_<drug>); units are part of each label.
const GROUPS = [
  {
    title: 'Anticholinergics',
    fields: [
      ['Atropine (mg)', 'PM_Atorpine'],
      ['Glycopyrrolate (mg)', 'PM_Glycopyrrolate'],
    ],
  },
  {
    title: 'Acid control and antiemetics',
    fields: [
      ['Rantac (mg)', 'PM_Rantac'],
      ['Pantoprazole (mg)', 'PM_Pantoprazole'],
      ['Emeset (mg)', 'PM_Emeset'],
      ['Metoclopramide (mg)', 'PM_Metoclopramide'],
    ],
  },
  {
    title: 'Sedation and analgesia',
    fields: [
      ['Fentanyl (μg)', 'PM_Fentanyl'],
      ['Remifentanil (μg)', 'PM_Remifentanil'],
      ['Midazolam (mg)', 'PM_Midazolam'],
      ['Pentazocine (mg)', 'PM_Pentazocine'],
    ],
  },
];

const pairs = fields => {
  const rows = [];
  for (let i = 0; i < fields.length; i += 2) rows.push(fields.slice(i, i + 2));
  return rows;
};

export default function PremedicationTab({ data, set }) {
  const t = bindText(data, set);

  return (
    <View>
      {GROUPS.map((group, index) => (
        <Panel
          key={group.title}
          title={group.title}
          icon={GROUP_ICONS[index]}
          tone={PANEL_TONES[index % PANEL_TONES.length]}
          large
        >
          {pairs(group.fields).map((pair, rowIndex, rows) => (
            <Row
              key={pair[0][1]}
              marginBottom={rowIndex === rows.length - 1 ? 0 : 10}
            >
              {pair.map(([label, key]) => (
                <Field
                  kind="decimal"
                  key={key}
                  label={label}
                  placeholder={label.includes('(μg)') ? 'μg' : 'mg'}
                  {...t(key)}
                />
              ))}
            </Row>
          ))}
        </Panel>
      ))}

      <Panel
        title="Others"
        note="Optional"
        icon={ClipboardList}
        tone="warning"
        large
      >
        <Row marginBottom={0}>
          <Field
            label="Other drugs"
            placeholder="Name and dose"
            {...t('PM_others')}
          />
        </Row>
      </Panel>
    </View>
  );
}
