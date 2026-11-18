import React from 'react';
import { View } from 'react-native';
import { Cigarette, Leaf, Wine } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_BAD } from '../../../utils/severity';
import {
  Row,
  Field,
  NoteField,
  Panel,
  YES_NO,
  bindText,
  bindOption,
} from '../common/formKit';

const SCHEDULES = ['Daily', 'Weekly', 'Monthly'];

const HABITS = [
  { key: 'PH_Smoking', label: 'Smoking', icon: Cigarette, tone: 'warning' },
  { key: 'PH_Tobacco', label: 'Tobacco', icon: Leaf, tone: 'info' },
  { key: 'PH_Alcohol', label: 'Alcohol', icon: Wine, tone: 'closed' },
];

export default function PersonalHistoryTab({ data, set }) {
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <View>
      <FormHeading title="Habits" />
      {HABITS.map(({ key, label, icon, tone }) => (
        <Panel key={key} title={label} icon={icon} tone={tone}>
          <OptionGroup
            severity={YES_BAD}
            options={YES_NO}
            marginBottom={data[key] === 'Yes' ? 12 : 0}
            {...o(key)}
          />
          {data[key] === 'Yes' ? (
            <View>
              <Row>
                <Field
                  kind="year"
                  label="Year"
                  placeholder="Years"
                  {...t(`${key}_Year`)}
                />
                <Field
                  kind="month"
                  label="Month"
                  placeholder="Months"
                  {...t(`${key}_Month`)}
                />
              </Row>
              <OptionGroup
                label="Schedule"
                options={SCHEDULES}
                {...o(`${key}_Schedule`)}
              />
              <Row marginBottom={0}>
                <Field
                  kind="int"
                  max={99}
                  label="Frequency"
                  placeholder="Times per schedule"
                  {...t(`${key}_Frequency`)}
                />
              </Row>
            </View>
          ) : null}
        </Panel>
      ))}

      <FormHeading title="Remarks" note="Optional" />
      <NoteField placeholder="Remarks" {...t('PH_Remarks')} />
    </View>
  );
}
