import React from 'react';
import { Pill } from 'lucide-react-native';
import { Row, Field, Panel, PANEL_TONES } from '../common/formKit';

/** Drug with percentage and volume, one Panel per drug. */
export default function DrugPanel({ label, index, prefix, t }) {
  return (
    <Panel
      title={label}
      icon={Pill}
      tone={PANEL_TONES[index % PANEL_TONES.length]}
    >
      <Row marginBottom={0}>
        <Field
          kind="percent"
          label="Percent (%)"
          placeholder="%"
          {...t(`${prefix}_${label}_Percent`)}
        />
        <Field
          kind="decimal"
          label="Volume (ml)"
          placeholder="ml"
          {...t(`${prefix}_${label}_Ml`)}
        />
      </Row>
    </Panel>
  );
}
