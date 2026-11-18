import React from 'react';
import { View } from 'react-native';
import { HeartPulse, Droplets } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import OptionGroup from '../../../components/form/OptionGroup';
import TimeField from '../../../components/form/TimeField';
import InlineWarning from '../../../components/feedback/InlineWarning';
import { timeOrderWarning } from '../../../utils/timeMath';
import {
  Row,
  NoteField,
  Panel,
  YES_NO,
  bindText,
  bindOption,
} from '../common/formKit';

const TRANSPLANT_TIMES = [
  ['IODG_Clamp_Start', 'Clamp Start Time'],
  ['IODG_Clamp_Release_Time', 'Clamp Release Time'],
  ['IODG_Cold_Ischamia', 'Cold Ischamia Time'],
  ['IODG_Warm_Ischamia_Time', 'Warm Ischamia Time'],
];
// A later time should come after the one before it: [later key, earlier key].
const ORDERED = {
  IODG_Clamp_Release_Time: 'IODG_Clamp_Start',
  IODG_CPB_Pump_Off_Time: 'IODG_CPB_Pump_On_Time',
};
const CPB_TIMES = [
  ['IODG_CPB_Pump_On_Time', 'CPB Pump ON Time'],
  ['IODG_CPB_Pump_Off_Time', 'CPB Pump OFF Time'],
];

export default function EventsTab({ data, set }) {
  const t = bindText(data, set);
  const o = bindOption(data, set);
  const labels = Object.fromEntries([...TRANSPLANT_TIMES, ...CPB_TIMES]);
  // Note under a time that does not come after the time it follows (never blocks saving).
  const orderNote = key =>
    ORDERED[key] ? (
      <InlineWarning
        marginBottom={0}
        message={timeOrderWarning(
          data[key],
          data[ORDERED[key]],
          labels[key],
          labels[ORDERED[key]],
        )}
      />
    ) : null;

  return (
    <View>
      <FormHeading title="Transplant" />
      <Panel title="Transplant case" icon={Droplets} tone="warning">
        <OptionGroup
          options={YES_NO}
          marginBottom={data.IODG_TransplantCase === 'Yes' ? 12 : 0}
          {...o('IODG_TransplantCase')}
        />
        {data.IODG_TransplantCase === 'Yes'
          ? TRANSPLANT_TIMES.map(([key, label]) => (
              <View key={key} style={{ marginBottom: 10 }}>
                <TimeField
                  compact
                  label={label}
                  value={data[key] || ''}
                  onChange={v => set(key, v)}
                />
                {orderNote(key)}
              </View>
            ))
          : null}
      </Panel>

      <FormHeading title="Cardiac surgery" />
      <Panel title="Cardiac surgery" icon={HeartPulse} tone="info">
        <OptionGroup
          options={YES_NO}
          marginBottom={data.IODG_CardiacSurgery === 'Yes' ? 12 : 0}
          {...o('IODG_CardiacSurgery')}
        />
        {data.IODG_CardiacSurgery === 'Yes' ? (
          <View>
            {CPB_TIMES.map(([key, label]) => (
              <View key={key} style={{ marginBottom: 10 }}>
                <TimeField
                  compact
                  label={label}
                  value={data[key] || ''}
                  onChange={v => set(key, v)}
                />
                {orderNote(key)}
              </View>
            ))}
            <Row>
              <NoteField
                label="Intra Operative Event Notes"
                placeholder="Notes"
                {...t('IODG_Intraoperative_Event_Notes')}
              />
            </Row>
            <Row marginBottom={0}>
              <NoteField
                label="Treatment of Intra Operative Event Notes"
                placeholder="Treatment"
                {...t('IODG_Intraoperative_Event_Notes_Treatment')}
              />
            </Row>
          </View>
        ) : null}
      </Panel>
    </View>
  );
}
