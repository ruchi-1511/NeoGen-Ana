import React from 'react';
import { View } from 'react-native';
import { Pipette } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import TimeField from '../../../components/form/TimeField';
import { Row, Field, NoteField, Panel } from '../common/formKit';
import DrugPanel from './DrugPanel';

const EPIDURAL_DRUGS = [
  'Bupivacaine',
  'Lignocaine',
  'Ropiracaine',
  'Levobupivacaine',
];

/** Regional anesthesia: Epidural details and drugs. */
export default function EpiduralSection({ data, set, t, o }) {
  return (
    <View>
      <Panel title="Epidural details" icon={Pipette} tone="info" large>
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
            label="Injection Level"
            placeholder="Level"
            {...t('RA_Epidural_Level')}
          />
          <Field
            kind="decimal"
            label="Size Of Needle"
            placeholder="Size"
            {...t('RA_Epidural_SizeOfNeedle')}
          />
        </Row>
        <Row>
          <Field
            kind="decimal"
            label="LOR At (Cm)"
            placeholder="Cm"
            {...t('RA_Epidural_LOR')}
          />
          <Field
            kind="decimal"
            label="Catheter (Cm)"
            placeholder="Cm"
            {...t('RA_Epidural_Catheratorr')}
          />
        </Row>
        <Row>
          <Field
            label="Inside (Anesthesia Level)"
            placeholder="Level"
            {...t('RA_Epidural_ALevel')}
          />
        </Row>
      </Panel>
      <FormHeading title="Drugs" />
      {EPIDURAL_DRUGS.map((drug, index) => (
        <DrugPanel
          key={drug}
          label={drug}
          index={index}
          prefix="RA_Epidural"
          t={t}
        />
      ))}
      <Row>
        <Field
          label="Add On Drugs"
          placeholder="Drug"
          {...t('RA_Epidural_AddOnDrugs')}
        />
        <Field label="Dose" placeholder="Dose" {...t('RA_Epidural_Dose')} />
      </Row>
      <Row>
        <NoteField
          label="Other"
          placeholder="Other"
          {...t('RA_Epidural_Other')}
        />
      </Row>
    </View>
  );
}
