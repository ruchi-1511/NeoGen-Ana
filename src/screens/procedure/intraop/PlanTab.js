import React from 'react';
import { View } from 'react-native';
import { Clock, Syringe } from 'lucide-react-native';
import OptionGroup from '../../../components/form/OptionGroup';
import TimeField from '../../../components/form/TimeField';
import DateField from '../../../components/form/DateField';
import { bindOption, Panel } from '../common/formKit';
import { useCase } from '../../../context/CaseContext';
import InlineWarning from '../../../components/feedback/InlineWarning';
import { anesthesiaStartWarning } from '../../../utils/timeMath';

const PLANS = ['GA', 'Regional', 'MAC'];

export default function PlanTab({ data, set, errors = {} }) {
  const o = bindOption(data, set);
  // The operation cannot be dated before the pre-op assessment (kept as YYYY-MM-DD in the record).
  const { record } = useCase();
  const assessed = String(record.PP_DateOfProcedure || '').slice(0, 10);

  return (
    <View>
      <Panel title="Plan of anesthesia" icon={Syringe} tone="warning" large>
        <OptionGroup
          label="Type of Anesthesia *"
          error={errors.POA_TypeofAnesthesia}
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
        <InlineWarning message={anesthesiaStartWarning(data.POA_AIT, data.POA_OIT)} />
        <DateField
          slash
          notFuture
          minKey={/^\d{4}-\d{2}-\d{2}$/.test(assessed) ? assessed : undefined}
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
