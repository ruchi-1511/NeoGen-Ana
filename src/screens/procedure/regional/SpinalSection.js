import React from 'react';
import { View } from 'react-native';
import { Pipette } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import OptionGroup from '../../../components/form/OptionGroup';
import TimeField from '../../../components/form/TimeField';
import { Row, Field, Panel } from '../common/formKit';

const LEVELS = ['L3-4', 'L4-5', 'L5-S1'];

/** Regional anesthesia: Spinal details and drugs. */
export default function SpinalSection({ data, set, t, o }) {
  return (
    <View>
      <Panel title="Spinal details" icon={Pipette} tone="info" large>
        <View style={{ marginBottom: 10 }}>
          <TimeField
            compact
            label="Start Time"
            value={data.RA_Start_Time || ''}
            onChange={v => set('RA_Start_Time', v)}
          />
        </View>
        <OptionGroup label="Level" options={LEVELS} {...o('RA_Spinal_Level')} />
        <Row>
          <Field
            kind="decimal"
            label="Size Of Needle"
            placeholder="Size"
            {...t('RA_Spinal_SizeOfNeedle')}
          />
        </Row>
      </Panel>
      <FormHeading title="Drugs" />
      <Row alignEnd>
        <Field
          kind="decimal"
          label="Bupivacaine Heavy 0.5% (ml)"
          placeholder="ml"
          {...t('RA_Spinal_Bupivacaine')}
        />
        <Field
          kind="decimal"
          label="Lignocaine Heavy 0.5% (ml)"
          placeholder="ml"
          {...t('RA_Spinal_Lignocaine')}
        />
      </Row>
      <Row>
        <Field
          label="Add On Drugs"
          placeholder="Drug"
          {...t('RA_Spinal_AddOnDrugs')}
        />
        <Field label="Dose" placeholder="Dose" {...t('RA_Spinal_Dose')} />
      </Row>
    </View>
  );
}
