import React from 'react';
import { View } from 'react-native';
import { Pipette } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import TimeField from '../../../components/form/TimeField';
import { Row, Field, NoteField, Panel } from '../common/formKit';
import DrugPanel from './DrugPanel';

const NERVE_DRUGS = [
  'Bensorcaine',
  'Lignocaine',
  'Ropiracaine',
  'Levobupivacaine',
];

/** Regional anesthesia: NerveBlock details and drugs. */
export default function NerveBlockSection({ data, set, t, o }) {
  return (
    <View>
      <Panel title="Nerve block details" icon={Pipette} tone="info" large>
        <View style={{ marginBottom: 10 }}>
          <TimeField
            compact
            label="Start Time"
            value={data.RA_Start_Time || ''}
            onChange={v => set('RA_Start_Time', v)}
          />
        </View>
        <Row>
          <Field
            label="Type Of Block"
            placeholder="Block"
            {...t('RA_Nerve_Type')}
          />
        </Row>
      </Panel>
      <FormHeading title="Drugs" />
      {NERVE_DRUGS.map((drug, index) => (
        <DrugPanel
          key={drug}
          label={drug}
          index={index}
          prefix="RA_Nerve"
          t={t}
        />
      ))}
      <Row>
        <Field
          label="Add On Drugs"
          placeholder="Drug"
          {...t('RA_Nerve_AddOnDrugs')}
        />
        <Field label="Dose" placeholder="Dose" {...t('RA_Nerve_Dose')} />
      </Row>
      <Row>
        <NoteField label="Other" placeholder="Other" {...t('RA_Nerve_Other')} />
      </Row>
    </View>
  );
}
