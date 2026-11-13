import React from 'react';
import { View } from 'react-native';
import { Clock, Syringe } from 'lucide-react-native';
import OptionGroup from '../../components/OptionGroup';
import TimeField from '../../components/TimeField';
import DateField from '../../components/DateField';
import { bindOption, Panel } from '../preop/shared';

const PLANS = ['GA', 'Regional', 'MAC'];

export default function PlanTab({ data, set }) {
  const o = bindOption(data, set);

  return (
    <View>
      <Panel title="Plan of anesthesia" icon={Syringe} tone="warning" large>
        <OptionGroup
          label="Type of Anesthesia"
          options={PLANS}
          {...o('POA_TypeofAnesthesia')}
        />
      </Panel>

      <Panel title="Timings" icon={Clock} tone="info" large>
        <TimeField
          plainLabel
          strongIcon
          iconTone="warning"
          label="OT In Time"
          value={data.POA_OIT || ''}
          onChange={value => set('POA_OIT', value)}
        />
        <TimeField
          plainLabel
          strongIcon
          iconTone="info"
          label="Anesthesia In Time"
          value={data.POA_AIT || ''}
          onChange={value => set('POA_AIT', value)}
        />
        <DateField
          slash
          label="Date of Operation"
          plainLabel
          strongIcon
          iconTone="success"
          marginBottom={10}
          placeholder="DD/MM/YYYY"
          value={data.POA_DOO || ''}
          onChange={value => set('POA_DOO', value)}
        />
      </Panel>
    </View>
  );
}
